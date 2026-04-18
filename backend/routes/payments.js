const express = require('express');
const router = express.Router();
const db = require('../db');

// Process payment
router.post('/', async (req, res) => {
  const { auc_id, user_id, pay_amount, pay_method } = req.body;
  try {
    const [existing] = await db.query(
      'SELECT pay_id FROM Payment WHERE auc_id = ? AND user_id = ?', [auc_id, user_id]
    );
    if (existing.length) return res.status(409).json({ error: 'Payment already made for this auction' });

    const [result] = await db.query(
      'INSERT INTO Payment (auc_id, user_id, pay_amount, pay_method, pay_status) VALUES (?,?,?,?,?)',
      [auc_id, user_id, pay_amount, pay_method, 'completed']
    );
    res.json({ message: 'Payment successful', pay_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get payments for a user
router.get('/user/:user_id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT py.*, p.prod_name, a.auc_end
      FROM Payment py
      JOIN Auction a ON py.auc_id = a.auc_id
      JOIN Product p ON a.prod_id = p.prod_id
      WHERE py.user_id = ?
      ORDER BY py.pay_time DESC
    `, [req.params.user_id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
