const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "100725",
  database: process.env.DB_NAME || "mydb",
});

db.connect((err) => {
  if (err) {
    console.error("MySQL connection error:", err);
    return;
  }
  console.log("Connected to MySQL");
});

app.get("/", (req, res) => {
  res.send("Fashion Store API is running");
});

app.get("/api/products", (req, res) => {
  db.query("SELECT * FROM products", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post("/api/register", (req, res) => {
  const { username, password, email, sdt, fullname, diachi } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Thiếu username hoặc password" });
  }

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      if (results.length > 0) {
        return res.status(409).json({ error: "Username đã tồn tại" });
      }

      db.query(
        "INSERT INTO users (username, password, email, phone, fullname, address) VALUES (?, ?, ?, ?, ?, ?)",
        [username, password, email, sdt, fullname, diachi],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ message: "Đăng ký thành công" });
        }
      );
    }
  );
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Thiếu username hoặc password" });
  }

  db.query(
    "SELECT id, username, email, phone, fullname, address, avatar FROM users WHERE username = ? AND password = ?",
    [username, password],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      if (results.length === 0) {
        return res.status(401).json({ error: "Sai username hoặc password" });
      }

      res.json({
        message: "Đăng nhập thành công",
        user: results[0],
      });
    }
  );
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});