const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /api/orders — create order, order_items, and payment in one transaction
router.post('/', async (req, res) => {
  const { items, paymentMethod } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'items array is required and must not be empty' });
  }
  if (!['cash', 'upi'].includes(paymentMethod)) {
    return res.status(400).json({ error: "paymentMethod must be 'cash' or 'upi'" });
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = parseFloat((subtotal * 0.05).toFixed(2));
  const total = parseFloat((subtotal + tax).toFixed(2));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Insert order
    const [orderResult] = await conn.query(
      'INSERT INTO orders (subtotal, tax, total, status) VALUES (?, ?, ?, ?)',
      [subtotal, tax, total, 'paid']
    );
    const orderId = orderResult.insertId;

    // Insert order items
    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, menu_item_id, name_snapshot, price_snapshot, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.id, item.name, item.price, item.quantity]
      );
    }

    // Insert payment
    await conn.query(
      'INSERT INTO payments (order_id, method, amount) VALUES (?, ?, ?)',
      [orderId, paymentMethod, total]
    );

    await conn.commit();

    // Return the full order details
    const [orders] = await conn.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    const [orderItems] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    const [payments] = await conn.query('SELECT * FROM payments WHERE order_id = ?', [orderId]);

    res.status(201).json({
      order: orders[0],
      items: orderItems,
      payment: payments[0],
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    conn.release();
  }
});

module.exports = router;
