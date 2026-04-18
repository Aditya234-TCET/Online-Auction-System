const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all bids (for a user)
router.get('/user/:user_id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, p.prod_name, a.auc_end, a.auc_status,
             (SELECT MAX(bid_amount) FROM Bid WHERE auc_id = b.auc_id) AS current_highest
      FROM Bid b
      JOIN Auction a ON b.auc_id = a.auc_id
      JOIN Product p ON a.prod_id = p.prod_id
      WHERE b.user_id = ?
      ORDER BY b.bid_time DESC
    `, [req.params.user_id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get bid history for an auction
router.get('/auction/:auc_id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.bid_id, b.bid_amount, b.bid_time, u.user_name
      FROM Bid b
      JOIN User u ON b.user_id = u.user_id
      WHERE b.auc_id = ?
      ORDER BY b.bid_amount DESC
    `, [req.params.auc_id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
