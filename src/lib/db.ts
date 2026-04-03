import 'server-only';

import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { Pool } from 'pg';
import { Order, Product } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const DB_PATH = path.join(DATA_DIR, 'store.db');
const PRODUCTS_JSON_PATH = path.join(DATA_DIR, 'products.json');
const ORDERS_JSON_PATH = path.join(DATA_DIR, 'orders.json');

declare global {
  var __faisalDb: Database.Database | undefined;
  var __faisalPgPool: Pool | undefined;
  var __faisalPgInitPromise: Promise<Pool> | undefined;
}

function getSeedProducts() {
  if (!fs.existsSync(PRODUCTS_JSON_PATH)) {
    return [];
  }

  return JSON.parse(fs.readFileSync(PRODUCTS_JSON_PATH, 'utf8')) as Product[];
}

function getSeedOrders() {
  if (!fs.existsSync(ORDERS_JSON_PATH)) {
    return [];
  }

  return JSON.parse(fs.readFileSync(ORDERS_JSON_PATH, 'utf8')) as Order[];
}

function createSqliteTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT NOT NULL,
      category TEXT NOT NULL,
      in_stock INTEGER NOT NULL,
      rating REAL NOT NULL,
      reviews INTEGER NOT NULL,
      is_listed INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_first_name TEXT NOT NULL,
      customer_last_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_street_address TEXT NOT NULL,
      customer_city TEXT NOT NULL,
      customer_state TEXT NOT NULL,
      customer_postal_code TEXT NOT NULL,
      customer_country TEXT NOT NULL,
      subtotal REAL NOT NULL,
      tax REAL NOT NULL,
      shipping REAL NOT NULL,
      total REAL NOT NULL,
      payment_status TEXT NOT NULL,
      fulfillment_status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      stripe_session_id TEXT,
      stripe_payment_intent_id TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      image TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);
}

function hasSqliteColumn(db: Database.Database, tableName: string, columnName: string) {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  return columns.some((column) => column.name === columnName);
}

function migrateSqliteTables(db: Database.Database) {
  if (!hasSqliteColumn(db, 'orders', 'stripe_session_id')) {
    db.exec('ALTER TABLE orders ADD COLUMN stripe_session_id TEXT');
  }

  if (!hasSqliteColumn(db, 'orders', 'stripe_payment_intent_id')) {
    db.exec('ALTER TABLE orders ADD COLUMN stripe_payment_intent_id TEXT');
  }
}

function seedSqliteProducts(db: Database.Database) {
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };

  if (productCount.count > 0) {
    return;
  }

  const products = getSeedProducts();

  if (!products.length) {
    return;
  }

  const insert = db.prepare(`
    INSERT INTO products (
      id, name, description, price, image, category, in_stock, rating, reviews, is_listed
    ) VALUES (
      @id, @name, @description, @price, @image, @category, @in_stock, @rating, @reviews, @is_listed
    )
  `);

  const transaction = db.transaction((rows: Product[]) => {
    for (const product of rows) {
      insert.run({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        image: product.image,
        category: product.category,
        in_stock: product.inStock ? 1 : 0,
        rating: product.rating,
        reviews: product.reviews,
        is_listed: product.isListed ? 1 : 0,
      });
    }
  });

  transaction(products);
}

function seedSqliteOrders(db: Database.Database) {
  const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number };

  if (orderCount.count > 0) {
    return;
  }

  const orders = getSeedOrders();

  if (!orders.length) {
    return;
  }

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      id, order_number, customer_first_name, customer_last_name, customer_email,
      customer_street_address, customer_city, customer_state, customer_postal_code,
      customer_country, subtotal, tax, shipping, total, payment_status,
      fulfillment_status, created_at, stripe_session_id, stripe_payment_intent_id
    ) VALUES (
      @id, @order_number, @customer_first_name, @customer_last_name, @customer_email,
      @customer_street_address, @customer_city, @customer_state, @customer_postal_code,
      @customer_country, @subtotal, @tax, @shipping, @total, @payment_status,
      @fulfillment_status, @created_at, @stripe_session_id, @stripe_payment_intent_id
    )
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, name, price, quantity, image
    ) VALUES (
      @order_id, @product_id, @name, @price, @quantity, @image
    )
  `);

  const transaction = db.transaction((rows: Order[]) => {
    for (const order of rows) {
      insertOrder.run({
        id: order.id,
        order_number: order.orderNumber,
        customer_first_name: order.customer.firstName,
        customer_last_name: order.customer.lastName,
        customer_email: order.customer.email,
        customer_street_address: order.customer.streetAddress,
        customer_city: order.customer.city,
        customer_state: order.customer.state,
        customer_postal_code: order.customer.postalCode,
        customer_country: order.customer.country,
        subtotal: order.subtotal,
        tax: order.tax,
        shipping: order.shipping,
        total: order.total,
        payment_status: order.paymentStatus,
        fulfillment_status: order.fulfillmentStatus,
        created_at: order.createdAt,
        stripe_session_id: order.stripeSessionId ?? null,
        stripe_payment_intent_id: order.stripePaymentIntentId ?? null,
      });

      for (const item of order.items) {
        insertItem.run({
          order_id: order.id,
          product_id: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        });
      }
    }
  });

  transaction(orders);
}

function initSqliteDatabase() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  createSqliteTables(db);
  migrateSqliteTables(db);
  seedSqliteProducts(db);
  seedSqliteOrders(db);
  return db;
}

function getPostgresSslConfig() {
  const databaseUrl = process.env.DATABASE_URL ?? '';

  if (!databaseUrl || databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')) {
    return undefined;
  }

  return { rejectUnauthorized: false };
}

async function createPostgresTables(pool: Pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price DOUBLE PRECISION NOT NULL,
      image TEXT NOT NULL,
      category TEXT NOT NULL,
      in_stock BOOLEAN NOT NULL,
      rating DOUBLE PRECISION NOT NULL,
      reviews INTEGER NOT NULL,
      is_listed BOOLEAN NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_first_name TEXT NOT NULL,
      customer_last_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_street_address TEXT NOT NULL,
      customer_city TEXT NOT NULL,
      customer_state TEXT NOT NULL,
      customer_postal_code TEXT NOT NULL,
      customer_country TEXT NOT NULL,
      subtotal DOUBLE PRECISION NOT NULL,
      tax DOUBLE PRECISION NOT NULL,
      shipping DOUBLE PRECISION NOT NULL,
      total DOUBLE PRECISION NOT NULL,
      payment_status TEXT NOT NULL,
      fulfillment_status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      stripe_session_id TEXT,
      stripe_payment_intent_id TEXT
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      name TEXT NOT NULL,
      price DOUBLE PRECISION NOT NULL,
      quantity INTEGER NOT NULL,
      image TEXT NOT NULL
    );
  `);
}

async function migratePostgresTables(pool: Pool) {
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_session_id TEXT');
  await pool.query('ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT');
}

async function seedPostgresProducts(pool: Pool) {
  const result = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM products');

  if (Number(result.rows[0]?.count ?? 0) > 0) {
    return;
  }

  const products = getSeedProducts();

  for (const product of products) {
    await pool.query(
      `
        INSERT INTO products (
          id, name, description, price, image, category, in_stock, rating, reviews, is_listed
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (id) DO NOTHING
      `,
      [
        product.id,
        product.name,
        product.description,
        product.price,
        product.image,
        product.category,
        product.inStock,
        product.rating,
        product.reviews,
        product.isListed,
      ]
    );
  }
}

async function seedPostgresOrders(pool: Pool) {
  const result = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM orders');

  if (Number(result.rows[0]?.count ?? 0) > 0) {
    return;
  }

  const orders = getSeedOrders();

  for (const order of orders) {
    await pool.query(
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
        ON CONFLICT (id) DO NOTHING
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
      await pool.query(
        `
          INSERT INTO order_items (
            order_id, product_id, name, price, quantity, image
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [order.id, item.productId, item.name, item.price, item.quantity, item.image]
      );
    }
  }
}

async function initPostgresPool() {
  if (global.__faisalPgPool) {
    return global.__faisalPgPool;
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('Missing DATABASE_URL');
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: getPostgresSslConfig(),
  });

  await createPostgresTables(pool);
  await migratePostgresTables(pool);
  await seedPostgresProducts(pool);
  await seedPostgresOrders(pool);

  global.__faisalPgPool = pool;
  return pool;
}

export function isPostgresEnabled() {
  return Boolean(process.env.DATABASE_URL);
}

export async function getPostgresPool() {
  if (!global.__faisalPgInitPromise) {
    global.__faisalPgInitPromise = initPostgresPool();
  }

  return global.__faisalPgInitPromise;
}

export function getSqliteDb() {
  if (!global.__faisalDb) {
    global.__faisalDb = initSqliteDatabase();
  }

  return global.__faisalDb;
}
