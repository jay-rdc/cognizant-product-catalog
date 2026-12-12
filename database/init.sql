CREATE TABLE IF NOT EXISTS products (
  id          UUID PRIMARY KEY DEFAULT uuidv7(),
  name        TEXT NOT NULL,
  price       NUMERIC(10, 2) NOT NULL DEFAULT 0,
  category    TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO products (name, price, category) VALUES
  ('Wooden Chair',     1499.00, 'Furniture'),
  ('Oak Dining Table', 8999.00, 'Furniture'),
  ('Bookshelf',        3250.00, 'Furniture'),
  ('Wireless Mouse',    799.00, 'Electronics'),
  ('USB-C Charger',    1150.00, 'Electronics'),
  ('Ground Coffee',     349.50, 'Groceries');
