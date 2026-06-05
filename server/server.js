// Simple Express backend for MySQL
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection config
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // Thay bằng user của bạn
  password: '100725', // Thay bằng password của bạn
  database: 'mydb' // Đúng tên database của bạn
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err);
    return;
  }
  console.log('Connected to MySQL');
});

// Sample API: Get all products

// API: Lấy danh sách sản phẩm
app.get('/api/products', (req, res) => {
  db.query('SELECT * FROM products', (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// API: Đăng ký
app.post('/api/register', (req, res) => {
  const { username, password, email, sdt, fullname, diachi } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Thiếu username hoặc password' });
  }
  db.query('SELECT * FROM user WHERE username = ?', [username], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) {
      return res.status(409).json({ error: 'Username đã tồn tại' });
    }
    db.query('INSERT INTO user (username, password, email, sdt, fullname, diachi) VALUES (?, ?, ?, ?, ?, ?)', [username, password, email, sdt, fullname, diachi], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Đăng ký thành công' });
    });
  });
});

// API: Đăng nhập
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Thiếu username hoặc password' });
  }
  db.query('SELECT id, username, email, sdt, fullname, diachi FROM user WHERE username = ? AND password = ?', [username, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) {
      return res.status(401).json({ error: 'Sai username hoặc password' });
    }
    res.json({ message: 'Đăng nhập thành công', user: results[0] });
  });
});

// Start server
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
