/**
 * PostgreSQL database setup and schema.
 * Uses pg (node-postgres) Pool for async connection pooling.
 */
const { Pool } = require("pg");
const config = require("../config");

const pool = new Pool({
  connectionString: config.databaseUrl,
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      full_name     TEXT NOT NULL,
      email         TEXT UNIQUE NOT NULL,
      phone         TEXT,
      college       TEXT,
      password_hash TEXT,
      role          TEXT NOT NULL DEFAULT 'user',
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));

    CREATE TABLE IF NOT EXISTS orders (
      id                  TEXT PRIMARY KEY,
      user_id             TEXT NOT NULL REFERENCES users(id),
      status              TEXT NOT NULL DEFAULT 'placed',
      payment_method      TEXT NOT NULL,
      payment_status      TEXT NOT NULL DEFAULT 'pending',
      razorpay_order_id   TEXT,
      razorpay_payment_id TEXT,
      total               INTEGER NOT NULL,
      items_total         INTEGER NOT NULL,
      delivery_fee        INTEGER NOT NULL DEFAULT 0,
      platform_fee        INTEGER NOT NULL DEFAULT 0,
      full_name           TEXT NOT NULL,
      phone               TEXT NOT NULL,
      address_line        TEXT NOT NULL,
      landmark            TEXT,
      location_type       TEXT NOT NULL,
      pincode             TEXT NOT NULL,
      instructions        TEXT,
      lat                 DOUBLE PRECISION NOT NULL,
      lng                 DOUBLE PRECISION NOT NULL,
      estimated_delivery  TIMESTAMPTZ,
      created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id           SERIAL PRIMARY KEY,
      order_id     TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      file_name    TEXT NOT NULL,
      file_kind    TEXT NOT NULL,
      file_path    TEXT,
      pages        INTEGER NOT NULL DEFAULT 0,
      options_json TEXT NOT NULL,
      price        INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id         SERIAL PRIMARY KEY,
      order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status     TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_status_history_order_id ON order_status_history(order_id);
  `);
}

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  initDb,
};
