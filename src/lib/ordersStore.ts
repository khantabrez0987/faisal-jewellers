import 'server-only';

import { getPostgresPool, getSqliteDb, isPostgresEnabled } from '@/lib/db';
import { Order, OrderItem } from '@/types';

interface OrderRow {
  id: string;
  order_number: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_email: string;
  customer_street_address: string;
  customer_city: string;
  customer_state: string;
  customer_postal_code: string;
  customer_country: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  payment_status: Order['paymentStatus'];
  fulfillment_status: Order['fulfillmentStatus'];
  created_at: string;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
}

interface OrderItemRow {
  order_id?: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

function mapOrderItems(rows: OrderItemRow[]): OrderItem[] {
  return rows.map((row) => ({
    productId: row.product_id,
    name: row.name,
    price: row.price,
    quantity: row.quantity,
    image: row.image,
  }));
}

function mapOrder(row: OrderRow, items: OrderItem[]): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customer: {
      firstName: row.customer_first_name,
      lastName: row.customer_last_name,
      email: row.customer_email,
      streetAddress: row.customer_street_address,
      city: row.customer_city,
      state: row.customer_state,
      postalCode: row.customer_postal_code,
      country: row.customer_country,
    },
    items,
    subtotal: row.subtotal,
    tax: row.tax,
    shipping: row.shipping,
    total: row.total,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    createdAt: row.created_at,
    stripeSessionId: row.stripe_session_id,
    stripePaymentIntentId: row.stripe_payment_intent_id,
  };
}

export async function getAllOrders() {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const orderResult = await pool.query<OrderRow>(`
      SELECT *
      FROM orders
      ORDER BY created_at DESC
    `);
    const itemResult = await pool.query<OrderItemRow>(`
      SELECT order_id, product_id, name, price, quantity, image
      FROM order_items
      ORDER BY id ASC
    `);

    return orderResult.rows.map((orderRow) => {
      const items = mapOrderItems(itemResult.rows.filter((itemRow) => itemRow.order_id === orderRow.id));
      return mapOrder(orderRow, items);
    });
  }

  const db = getSqliteDb();
  const orderRows = db.prepare(`
    SELECT *
    FROM orders
    ORDER BY datetime(created_at) DESC
  `).all() as OrderRow[];

  const itemRows = db.prepare(`
    SELECT order_id, product_id, name, price, quantity, image
    FROM order_items
    ORDER BY id ASC
  `).all() as OrderItemRow[];

  return orderRows.map((orderRow) => {
    const items = mapOrderItems(itemRows.filter((itemRow) => itemRow.order_id === orderRow.id));
    return mapOrder(orderRow, items);
  });
}

export async function createOrder(order: Order) {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query(
        `
          INSERT INTO orders (
            id, order_number, customer_first_name, customer_last_name, customer_email,
            customer_street_address, customer_city, customer_state, customer_postal_code,
            customer_country, subtotal, tax, shipping, total, payment_status,
            fulfillment_status, created_at, stripe_session_id, stripe_payment_intent_id
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11, $12, $13, $14, $15, $16, $17, $18, $19
          )
        `,
        [
          order.id,
          order.orderNumber,
          order.customer.firstName,
          order.customer.lastName,
          order.customer.email,
          order.customer.streetAddress,
          order.customer.city,
          order.customer.state,
          order.customer.postalCode,
          order.customer.country,
          order.subtotal,
          order.tax,
          order.shipping,
          order.total,
          order.paymentStatus,
          order.fulfillmentStatus,
          order.createdAt,
          order.stripeSessionId ?? null,
          order.stripePaymentIntentId ?? null,
        ]
      );

      for (const item of order.items) {
        await client.query(
          `
            INSERT INTO order_items (
              order_id, product_id, name, price, quantity, image
            ) VALUES ($1, $2, $3, $4, $5, $6)
          `,
          [order.id, item.productId, item.name, item.price, item.quantity, item.image]
        );
      }

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  const db = getSqliteDb();
  const transaction = db.transaction((nextOrder: Order) => {
    db.prepare(`
      INSERT INTO orders (
        id, order_number, customer_first_name, customer_last_name, customer_email,
        customer_street_address, customer_city, customer_state, customer_postal_code,
        customer_country, subtotal, tax, shipping, total, payment_status,
        fulfillment_status, created_at, stripe_session_id, stripe_payment_intent_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      nextOrder.id,
      nextOrder.orderNumber,
      nextOrder.customer.firstName,
      nextOrder.customer.lastName,
      nextOrder.customer.email,
      nextOrder.customer.streetAddress,
      nextOrder.customer.city,
      nextOrder.customer.state,
      nextOrder.customer.postalCode,
      nextOrder.customer.country,
      nextOrder.subtotal,
      nextOrder.tax,
      nextOrder.shipping,
      nextOrder.total,
      nextOrder.paymentStatus,
      nextOrder.fulfillmentStatus,
      nextOrder.createdAt,
      nextOrder.stripeSessionId ?? null,
      nextOrder.stripePaymentIntentId ?? null
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, name, price, quantity, image
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const item of nextOrder.items) {
      insertItem.run(
        nextOrder.id,
        item.productId,
        item.name,
        item.price,
        item.quantity,
        item.image
      );
    }
  });

  transaction(order);
  return order;
}

export async function getOrderById(id: string) {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const orderResult = await pool.query<OrderRow>(
      `
        SELECT *
        FROM orders
        WHERE id = $1
      `,
      [id]
    );

    if (!orderResult.rows[0]) {
      return null;
    }

    const itemResult = await pool.query<OrderItemRow>(
      `
        SELECT product_id, name, price, quantity, image
        FROM order_items
        WHERE order_id = $1
        ORDER BY id ASC
      `,
      [id]
    );

    return mapOrder(orderResult.rows[0], mapOrderItems(itemResult.rows));
  }

  const db = getSqliteDb();
  const row = db.prepare(`
    SELECT *
    FROM orders
    WHERE id = ?
  `).get(id) as OrderRow | undefined;

  if (!row) {
    return null;
  }

  const itemRows = db.prepare(`
    SELECT product_id, name, price, quantity, image
    FROM order_items
    WHERE order_id = ?
    ORDER BY id ASC
  `).all(id) as OrderItemRow[];

  return mapOrder(row, mapOrderItems(itemRows));
}

export async function getOrderByStripeSessionId(sessionId: string) {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const result = await pool.query<{ id: string }>(
      `
        SELECT id
        FROM orders
        WHERE stripe_session_id = $1
      `,
      [sessionId]
    );

    if (!result.rows[0]) {
      return null;
    }

    return getOrderById(result.rows[0].id);
  }

  const db = getSqliteDb();
  const row = db.prepare(`
    SELECT id
    FROM orders
    WHERE stripe_session_id = ?
  `).get(sessionId) as { id: string } | undefined;

  if (!row) {
    return null;
  }

  return getOrderById(row.id);
}

export async function setOrderStripeSessionId(orderId: string, sessionId: string) {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    await pool.query(
      `
        UPDATE orders
        SET stripe_session_id = $1
        WHERE id = $2
      `,
      [sessionId, orderId]
    );

    return getOrderById(orderId);
  }

  const db = getSqliteDb();
  db.prepare(`
    UPDATE orders
    SET stripe_session_id = ?
    WHERE id = ?
  `).run(sessionId, orderId);

  return getOrderById(orderId);
}

export async function markOrderPaid(orderId: string, details: {
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
}) {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    await pool.query(
      `
        UPDATE orders
        SET payment_status = 'paid',
            stripe_session_id = COALESCE($1, stripe_session_id),
            stripe_payment_intent_id = COALESCE($2, stripe_payment_intent_id)
        WHERE id = $3
      `,
      [details.stripeSessionId ?? null, details.stripePaymentIntentId ?? null, orderId]
    );

    return getOrderById(orderId);
  }

  const db = getSqliteDb();
  db.prepare(`
    UPDATE orders
    SET payment_status = 'paid',
        stripe_session_id = COALESCE(?, stripe_session_id),
        stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id)
    WHERE id = ?
  `).run(
    details.stripeSessionId ?? null,
    details.stripePaymentIntentId ?? null,
    orderId
  );

  return getOrderById(orderId);
}
