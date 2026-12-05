-- Tienda virtual · Esquema de base de datos (PostgreSQL)
-- ATENCIÓN: este script BORRA las tablas existentes y las vuelve a crear.

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- para generar hashes de contraseñas en el seed

DROP TABLE IF EXISTS order_items, orders, products, categories, users CASCADE;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'cliente'
                CHECK (role IN ('admin', 'cliente')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE products (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  description TEXT         NOT NULL DEFAULT '',
  price       INTEGER      NOT NULL CHECK (price >= 0),
  stock       INTEGER      NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url   VARCHAR(300),
  category_id INTEGER      NOT NULL REFERENCES categories(id) ON DELETE RESTRICT
);

CREATE TABLE orders (
  id               SERIAL PRIMARY KEY,
  user_id          INTEGER      NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status           VARCHAR(20)  NOT NULL DEFAULT 'pendiente'
                   CHECK (status IN ('pendiente', 'enviado', 'entregado', 'cancelado')),
  shipping_name    VARCHAR(100) NOT NULL,
  shipping_address VARCHAR(200) NOT NULL,
  shipping_city    VARCHAR(80)  NOT NULL,
  shipping_phone   VARCHAR(20)  NOT NULL,
  total            INTEGER      NOT NULL CHECK (total >= 0),
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id           SERIAL PRIMARY KEY,
  order_id     INTEGER      NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   INTEGER      NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name VARCHAR(150) NOT NULL,   -- copia del nombre al momento de comprar
  quantity     INTEGER      NOT NULL CHECK (quantity > 0),
  unit_price   INTEGER      NOT NULL CHECK (unit_price >= 0)  -- precio vigente al comprar
);

-- Índices en las columnas que se consultan o se unen con frecuencia
CREATE INDEX idx_products_category  ON products(category_id);
CREATE INDEX idx_orders_user        ON orders(user_id);
CREATE INDEX idx_orders_status      ON orders(status);
CREATE INDEX idx_order_items_order  ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);