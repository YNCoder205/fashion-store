require('dotenv').config(); 
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

// Cấu hình Pool nhận diện SSL linh hoạt hơn cho server Singapore Render
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && (process.env.DATABASE_URL.includes("localhost") || process.env.DATABASE_URL.includes("127.0.0.1"))
    ? false
    : { rejectUnauthorized: false },
});

app.get("/", (req, res) => {
  res.send("Fashion Store API is running");
});

app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/register", async (req, res) => {
  try {
    const { username, password, email, sdt, fullname, diachi } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Thiếu username hoặc password" });
    }

    const check = await pool.query(
      "SELECT * FROM users WHERE username = $1",
      [username]
    );

    if (check.rows.length > 0) {
      return res.status(409).json({ error: "Username đã tồn tại" });
    }

    await pool.query(
      `INSERT INTO users 
      (username, password, email, phone, fullname, address) 
      VALUES ($1, $2, $3, $4, $5, $6)`,
      [username, password, email, sdt, fullname, diachi]
    );

    res.json({ message: "Đăng ký thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Thiếu username hoặc password" });
    }

    const result = await pool.query(
      `SELECT id, username, email, phone, fullname, address, avatar 
       FROM users 
       WHERE username = $1 AND password = $2`,
      [username, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Sai username hoặc password" });
    }

    res.json({
      message: "Đăng nhập thành công",
      user: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route Init DB dự phòng chạy trên môi trường Cloud (Vercel/Render)
app.get("/api/init-db", async (req, res) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10,0) NOT NULL,
        image VARCHAR(255),
        category VARCHAR(100) NOT NULL,
        gender VARCHAR(20) DEFAULT 'unisex'
      );

      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        fullname VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20),
        address VARCHAR(255),
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        avatar VARCHAR(255)
      );

      INSERT INTO users (id, fullname, email, phone, address, username, password, avatar)
      VALUES
      (8, 'Nguyễn Ý', 'ynguyen1@gmail.com', '0123456', 'Đà Nẵng', 'y1', '1', 'uploads/1766125413_cau-song-han-1024x661.jpeg'),
      (9, 'nguyenA', 'Anguyen1@gmail.com', '0456789', 'Đà Nẵng', 'A1', '1', 'uploads/1766129789_lui.jpg')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO products (id, name, price, image, category, gender)
      VALUES
      (1, 'Áo thun basic', 150000, 'aothun1.jpg', 'Áo thun', 'nam'),
      (2, 'Áo sơ mi trắng', 250000, 'aosomi.jpg', 'Áo sơ mi', 'nữ'),
      (3, 'Áo khoác jean', 350000, 'aokhoatjean.jpg', 'Áo khoác', 'nam'),
      (4, 'Váy ngắn xinh', 300000, 'vayngan.jpg', 'Váy ngắn', 'nữ'),
      (5, 'Váy dài maxi', 400000, 'vaydaimaxi.jpg', 'Váy dài', 'nữ'),
      (6, 'Quần jeans slim fit', 350000, 'quanslp1.jpg', 'Quần jeans', 'nam'),
      (7, 'Quần short nam', 200000, 'quanshort1.jpg', 'Quần short', 'nam'),
      (8, 'Giày chạy bộ', 500000, 'giaychaybo.jpg', 'Phụ kiện thể thao', 'nam')
      ON CONFLICT (id) DO NOTHING;

      SELECT setval('products_id_seq', COALESCE((SELECT MAX(id) FROM products), 1));
      SELECT setval('users_id_seq', COALESCE((SELECT MAX(id) FROM users), 1));
    `);
    res.json({ message: "Database initialized successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});