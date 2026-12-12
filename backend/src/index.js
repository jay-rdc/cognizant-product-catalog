import express from 'express';
import { pool } from './db.js';

const app = express();
app.use(express.json());

app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok' });
});

app.get('/api/products', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, name, price::float8 AS price, category, created_at
     FROM products
     ORDER BY created_at`
  );
  res.json(rows);
});

const port = process.env.PORT ?? 3000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
