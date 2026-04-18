const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all auctions with product + category info
router.get('/', async (req, res) => {
  try {
    const { status, search, category } = req.query;
    let query = `
      SELECT a.*, p.prod_name, p.prod_desc, p.prod_image, c.cate_name, c.cate_id,
             u.user_name AS seller_name,
             (SELECT MAX(bid_amount) FROM Bid WHERE auc_id = a.auc_id) AS current_bid,
             (SELECT COUNT(*) FROM Bid WHERE auc_id = a.auc_id) AS bid_count
      FROM Auction a
      JOIN Product p ON a.prod_id = p.prod_id
      JOIN Category c ON p.prod_category = c.cate_id
      JOIN User u ON p.prod_seller = u.user_id
      WHERE 1=1
    `;
    const params = [];
    if (status && status !== 'all') {
      query += ' AND a.auc_status = ?';
      params.push(status);
    }
    if (search) {
      query += ' AND (p.prod_name LIKE ? OR p.prod_desc LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      query += ' AND c.cate_id = ?';
      params.push(category);
    }
    query += ' ORDER BY a.auc_end ASC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single auction
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*, p.prod_name, p.prod_desc, p.prod_image, c.cate_name,
             u.user_name AS seller_name,
             (SELECT MAX(bid_amount) FROM Bid WHERE auc_id = a.auc_id) AS current_bid,
             (SELECT COUNT(*) FROM Bid WHERE auc_id = a.auc_id) AS bid_count
      FROM Auction a
      JOIN Product p ON a.prod_id = p.prod_id
      JOIN Category c ON p.prod_category = c.cate_id
      JOIN User u ON p.prod_seller = u.user_id
      WHERE a.auc_id = ?
    `, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Auction not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create auction (seller only)
router.post('/', async (req, res) => {
  const { prod_id, auc_start, auc_min_bid, auc_end } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Auction (prod_id, auc_start, auc_min_bid, auc_end, auc_status) VALUES (?,?,?,?,?)',
      [prod_id, auc_start, auc_min_bid, auc_end, 'upcoming']
    );
    res.json({ message: 'Auction created', auc_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Place a bid
router.post('/:id/bid', async (req, res) => {
  const { user_id, bid_amount } = req.body;
  const auc_id = req.params.id;
  try {
    const [auctions] = await db.query(
      'SELECT auc_min_bid, auc_status, auc_end FROM Auction WHERE auc_id = ?', [auc_id]
    );
    if (!auctions.length) return res.status(404).json({ error: 'Auction not found' });
    const auction = auctions[0];
    if (auction.auc_status !== 'active') return res.status(400).json({ error: 'Auction is not active' });
    if (new Date() > new Date(auction.auc_end)) return res.status(400).json({ error: 'Auction has ended' });

    // Check against current highest bid
    const [maxBid] = await db.query('SELECT MAX(bid_amount) AS max_bid FROM Bid WHERE auc_id = ?', [auc_id]);
    const minRequired = Math.max(auction.auc_min_bid, (maxBid[0].max_bid || 0) + 1);
    if (bid_amount < minRequired) {
      return res.status(400).json({ error: `Bid must be at least $${minRequired.toFixed(2)}` });
    }

    await db.query(
      'INSERT INTO Bid (auc_id, user_id, bid_amount) VALUES (?, ?, ?)',
      [auc_id, user_id, bid_amount]
    );
    res.json({ message: 'Bid placed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get bids for an auction
router.get('/:id/bids', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, u.user_name
      FROM Bid b
      JOIN User u ON b.user_id = u.user_id
      WHERE b.auc_id = ?
      ORDER BY b.bid_amount DESC
    `, [req.params.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
