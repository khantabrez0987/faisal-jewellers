import 'server-only';

import { getPostgresPool, getSqliteDb, isPostgresEnabled } from '@/lib/db';
import { Product } from '@/types';

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  inStock: boolean;
  rating: number;
  reviews: number;
  isListed: boolean;
}

interface ProductRow {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  in_stock: boolean | number;
  rating: number;
  reviews: number;
  is_listed: boolean | number;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    image: row.image,
    category: row.category,
    inStock: Boolean(row.in_stock),
    rating: row.rating,
    reviews: row.reviews,
    isListed: Boolean(row.is_listed),
  };
}

export async function getAllProducts() {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const result = await pool.query<ProductRow>(`
      SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
      FROM products
      ORDER BY name ASC
    `);

    return result.rows.map(mapProduct);
  }

  const db = getSqliteDb();
  const rows = db.prepare(`
    SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
    FROM products
    ORDER BY name ASC
  `).all() as ProductRow[];

  return rows.map(mapProduct);
}

export async function getListedProducts() {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const result = await pool.query<ProductRow>(`
      SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
      FROM products
      WHERE is_listed = TRUE
      ORDER BY name ASC
    `);

    return result.rows.map(mapProduct);
  }

  const db = getSqliteDb();
  const rows = db.prepare(`
    SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
    FROM products
    WHERE is_listed = 1
    ORDER BY name ASC
  `).all() as ProductRow[];

  return rows.map(mapProduct);
}

export async function getProductById(id: string, includeUnlisted = false) {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const result = includeUnlisted
      ? await pool.query<ProductRow>(
          `
            SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
            FROM products
            WHERE id = $1
          `,
          [id]
        )
      : await pool.query<ProductRow>(
          `
            SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
            FROM products
            WHERE id = $1 AND is_listed = TRUE
          `,
          [id]
        );

    return result.rows[0] ? mapProduct(result.rows[0]) : null;
  }

  const db = getSqliteDb();
  const query = includeUnlisted
    ? `
      SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
      FROM products
      WHERE id = ?
    `
    : `
      SELECT id, name, description, price, image, category, in_stock, rating, reviews, is_listed
      FROM products
      WHERE id = ? AND is_listed = 1
    `;

  const row = db.prepare(query).get(id) as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export async function createProduct(input: ProductInput) {
  const product: Product = {
    id: crypto.randomUUID(),
    ...input,
  };

  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    await pool.query(
      `
        INSERT INTO products (
          id, name, description, price, image, category, in_stock, rating, reviews, is_listed
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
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

    return product;
  }

  const db = getSqliteDb();
  db.prepare(`
    INSERT INTO products (
      id, name, description, price, image, category, in_stock, rating, reviews, is_listed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    product.id,
    product.name,
    product.description,
    product.price,
    product.image,
    product.category,
    product.inStock ? 1 : 0,
    product.rating,
    product.reviews,
    product.isListed ? 1 : 0
  );

  return product;
}

export async function updateProduct(id: string, updates: Partial<ProductInput>) {
  const existing = await getProductById(id, true);

  if (!existing) {
    return null;
  }

  const nextProduct: Product = {
    ...existing,
    ...updates,
  };

  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    await pool.query(
      `
        UPDATE products
        SET name = $1, description = $2, price = $3, image = $4, category = $5, in_stock = $6, rating = $7, reviews = $8, is_listed = $9
        WHERE id = $10
      `,
      [
        nextProduct.name,
        nextProduct.description,
        nextProduct.price,
        nextProduct.image,
        nextProduct.category,
        nextProduct.inStock,
        nextProduct.rating,
        nextProduct.reviews,
        nextProduct.isListed,
        id,
      ]
    );

    return nextProduct;
  }

  const db = getSqliteDb();
  db.prepare(`
    UPDATE products
    SET name = ?, description = ?, price = ?, image = ?, category = ?, in_stock = ?, rating = ?, reviews = ?, is_listed = ?
    WHERE id = ?
  `).run(
    nextProduct.name,
    nextProduct.description,
    nextProduct.price,
    nextProduct.image,
    nextProduct.category,
    nextProduct.inStock ? 1 : 0,
    nextProduct.rating,
    nextProduct.reviews,
    nextProduct.isListed ? 1 : 0,
    id
  );

  return nextProduct;
}

export async function deleteProduct(id: string) {
  if (isPostgresEnabled()) {
    const pool = await getPostgresPool();
    const result = await pool.query('DELETE FROM products WHERE id = $1', [id]);
    return result.rowCount > 0;
  }

  const db = getSqliteDb();
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return result.changes > 0;
}

export async function toggleProductListing(id: string) {
  const product = await getProductById(id, true);

  if (!product) {
    return null;
  }

  return updateProduct(id, { isListed: !product.isListed });
}
