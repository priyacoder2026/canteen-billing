const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/menu — list all items (optionally filter by available=true)
router.get('/', async (req, res) => {
  try {
    const availableOnly = req.query.available === 'true';
    const sql = availableOnly
      ? 'SELECT * FROM menu_items WHERE available = 1 ORDER BY category, name'
      : 'SELECT * FROM menu_items ORDER BY category, name';
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch menu items' });
  }
});

// POST /api/menu — add a new item
router.post('/', async (req, res) => {
  const { name, category, price } = req.body;
  if (!name || !category || price === undefined) {
    return res.status(400).json({ error: 'name, category, and price are required' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO menu_items (name, category, price) VALUES (?, ?, ?)',
      [name.trim(), category.trim(), parseFloat(price)]
    );
    const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add menu item' });
  }
});

// PUT /api/menu/:id — update an item
router.put('/:id', async (req, res) => {
  const { name, category, price, available } = req.body;
  try {
    await pool.query(
      'UPDATE menu_items SET name = ?, category = ?, price = ?, available = ? WHERE id = ?',
      [
        name.trim(),
        category.trim(),
        parseFloat(price),
        available ? 1 : 0,
        req.params.id,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Item not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update menu item' });
  }
});

// DELETE /api/menu/:id — delete an item
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not found' });
    res.json({ message: 'Item deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
});

module.exports = router;
