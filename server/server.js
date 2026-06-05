const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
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

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});