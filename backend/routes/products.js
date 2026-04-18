const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all products
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.cate_name, u.user_name AS seller_name
      FROM Product p
      JOIN Category c ON p.prod_category = c.cate_id
      JOIN User u ON p.prod_seller = u.user_id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create product + auction together
router.post('/', async (req, res) => {
  const { prod_name, prod_category, prod_desc, prod_seller, auc_start, auc_min_bid, auc_end } = req.body;
  const conn = await require('../db').getConnection();
  try {
    await conn.beginTransaction();
    const [prodResult] = await conn.query(
      'INSERT INTO Product (prod_name, prod_category, prod_desc, prod_seller) VALUES (?,?,?,?)',
      [prod_name, prod_category, prod_desc, prod_seller]
    );
    const prod_id = prodResult.insertId;
    const start = auc_start || new Date().toISOString().slice(0, 19).replace('T', ' ');
    const status = new Date(start) <= new Date() ? 'active' : 'upcoming';
    await conn.query(
      'INSERT INTO Auction (prod_id, auc_start, auc_min_bid, auc_end, auc_status) VALUES (?,?,?,?,?)',
      [prod_id, start, auc_min_bid, auc_end, status]
    );
    await conn.commit();
    res.json({ message: 'Product listed and auction created', prod_id });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Get categories
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Category ORDER BY cate_name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
