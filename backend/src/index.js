import express from "express";
import { pool } from "./db.js";

const app = express();
app.use(express.json());

app.get("/api/health", async (req, res) => {
  await pool.query("SELECT 1");
  res.json({ status: "ok" });
});

app.get("/api/products", async (req, res) => {
  const category =
    typeof req.query.category === "string" && req.query.category !== ""
      ? req.query.category
      : null;

  const { rows } = await pool.query(
    `SELECT id, name, price::float8 AS price, category, created_at
     FROM products
     WHERE $1::text IS NULL OR category = $1
     ORDER BY created_at`,
    [category],
  );
  res.json(rows);
});

app.get("/api/categories", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT DISTINCT category FROM products ORDER BY category",
  );
  res.json(rows.map((row) => row.category));
});

function validateProduct(body) {
  const { name, price, category } = body ?? {};

  const errors = [];
  if (typeof name !== "string" || !name.trim()) {
    errors.push("name is required");
  }

  if (typeof category !== "string" || !category.trim()) {
    errors.push("category is required");
  }

  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0 ||
    price >= 1e8
  ) {
    errors.push("price must be a number between 0 and 99999999.99");
  }

  return {
    errors,
    product: { name: name?.trim(), price, category: category?.trim() },
  };
}

app.post("/api/products", async (req, res) => {
  const { errors, product } = validateProduct(req.body);
  if (errors.length) {
    return res.status(400).json({ errors });
  }

  const { rows } = await pool.query(
    `INSERT INTO products (name, price, category)
     VALUES ($1, $2, $3)
     RETURNING id, name, price::float8 AS price, category, created_at`,
    [product.name, product.price, product.category],
  );

  res.status(201).location(`/api/products/${rows[0].id}`).json(rows[0]);
});

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
app.param("id", (req, res, next, id) => {
  if (!UUID_REGEX.test(id)) {
    return res.status(404).json({ error: "Product not found" });
  }

  next();
});

app.get("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  const { rows } = await pool.query(
    `SELECT id, name, price::float8 AS price, category, created_at
     FROM products
     WHERE id = $1`,
    [id],
  );

  if (rows.length === 0) {
    return res.status(404).json({ error: "Product not found" });
  }

  res.json(rows[0]);
});

app.put("/api/products/:id", async (req, res) => {
  const { errors, product } = validateProduct(req.body);
  if (errors.length) {
    return res.status(400).json({ errors });
  }

  const { rows } = await pool.query(
    `UPDATE products
     SET name = $1, price = $2, category = $3
     WHERE id = $4
     RETURNING id, name, price::float8 AS price, category, created_at`,
    [product.name, product.price, product.category, req.params.id],
  );

  if (rows.length === 0) {
    return res.status(404).json({ error: "Product not found" });
  }

  res.json(rows[0]);
});

app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  const { rowCount } = await pool.query("DELETE FROM products WHERE id = $1", [
    id,
  ]);

  if (rowCount === 0)
    return res.status(404).json({ error: "Product not found" });
  res.status(204).end();
});

const port = process.env.PORT ?? 3000;
app.listen(port, () =>
  console.log(`API listening on http://localhost:${port}`),
);
