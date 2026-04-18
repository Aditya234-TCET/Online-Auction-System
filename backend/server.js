const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api/users',    require('./routes/users'));
app.use('/api/auctions', require('./routes/auctions'));
app.use('/api/bids',     require('./routes/bids'));
app.use('/api/products', require('./routes/products'));
app.use('/api/payments', require('./routes/payments'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Categories shortcut
app.get('/api/categories', async (req, res) => {
  try {
    const db = require('./db');
    const [rows] = await db.query('SELECT * FROM Category ORDER BY cate_name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stats endpoint
app.get('/api/stats', async (req, res) => {
  try {
    const db = require('./db');
    const [[{ total_auctions }]] = await db.query('SELECT COUNT(*) AS total_auctions FROM Auction');
    const [[{ active_auctions }]] = await db.query("SELECT COUNT(*) AS active_auctions FROM Auction WHERE auc_status = 'active'");
    const [[{ total_users }]] = await db.query('SELECT COUNT(*) AS total_users FROM User');
    const [[{ total_bids }]] = await db.query('SELECT COUNT(*) AS total_bids FROM Bid');
    const [[{ total_volume }]] = await db.query("SELECT COALESCE(SUM(pay_amount), 0) AS total_volume FROM Payment WHERE pay_status = 'completed'");
    res.json({ total_auctions, active_auctions, total_users, total_bids, total_volume });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 BidVault server running on http://localhost:${PORT}`);
  console.log(`📡 API ready at http://localhost:${PORT}/api\n`);
});
