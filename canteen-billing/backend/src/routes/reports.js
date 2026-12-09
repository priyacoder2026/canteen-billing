const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/reports/daily?date=YYYY-MM-DD
router.get('/daily', async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);

  try {
    const [orders] = await pool.query(
      `SELECT
        o.id,
        o.created_at,
        o.subtotal,
        o.tax,
        o.total,
        o.status,
        p.method AS payment_method,
        COUNT(oi.id) AS item_count
      FROM orders o
      LEFT JOIN payments p ON p.order_id = o.id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE o.status = 'paid'
        AND DATE(o.created_at) = ?
      GROUP BY o.id, p.method
      ORDER BY o.created_at ASC`,
      [date]
    );

    const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total), 0);
    const totalOrders = orders.length;
    const cashTotal = orders
      .filter((o) => o.payment_method === 'cash')
      .reduce((sum, o) => sum + parseFloat(o.total), 0);
    const upiTotal = orders
      .filter((o) => o.payment_method === 'upi')
      .reduce((sum, o) => sum + parseFloat(o.total), 0);

    res.json({
      date,
      orders,
      summary: {
        totalOrders,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        cashTotal: parseFloat(cashTotal.toFixed(2)),
        upiTotal: parseFloat(upiTotal.toFixed(2)),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch daily report' });
  }
});

module.exports = router;
