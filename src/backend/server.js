import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Kết nối MySQL (XAMPP)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',      // để trống nếu bạn không đặt mật khẩu
  database: 'mydb',    // tên database bạn tạo
});

// Kiểm tra kết nối
db.connect((err) => {
  if (err) console.log('❌ Lỗi kết nối MySQL:', err);
  else console.log('✅ Đã kết nối MySQL!');
});

// Đăng ký
app.post('/register', (req, res) => {
  const { fullname, email, phone, address, username, password } = req.body;

  const sql = 'INSERT INTO users (fullname, email, phone, address, username, password) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [fullname, email, phone, address, username, password], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Đăng ký thành công!' });
  });
});

// Đăng nhập
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
  db.query(sql, [username, password], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length > 0) res.json(result[0]);
    else res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu!' });
  });
});

app.listen(5000, () => console.log('🚀 Server chạy tại http://localhost:5000'));
