const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
router.post('/register', async (req, res) => {
  const { user_name, user_role, user_phone_number, user_email, password } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO User (user_name, user_role, user_phone_number, user_email, user_password) VALUES (?,?,?,?,?)',
      [user_name, user_role || 'buyer', user_phone_number, user_email, hashed]
    );
    const token = jwt.sign(
      { user_id: result.insertId, user_name, user_role: user_role || 'buyer', user_email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ message: 'User registered successfully', token, user: { user_id: result.insertId, user_name, user_role: user_role || 'buyer', user_email } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { user_email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM User WHERE user_email = ?', [user_email]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });

    const valid = await bcrypt.compare(password, rows[0].user_password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const token = jwt.sign(
      { user_id: user.user_id, user_name: user.user_name, user_role: user.user_role, user_email: user.user_email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ message: 'Login successful', token, user: { user_id: user.user_id, user_name: user.user_name, user_role: user.user_role, user_email: user.user_email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all users (admin)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT user_id, user_name, user_role, user_email, user_phone_number, created_at FROM User');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT user_id, user_name, user_role, user_email, user_phone_number, created_at FROM User WHERE user_id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
