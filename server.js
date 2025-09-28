const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve your HTML/JS/CSS

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,        // from .env
  password: process.env.DB_PASSWORD, // corrected key
  database: process.env.DB_NAME
});

// Connect to MySQL
db.connect(err => {
  if (err) {
    console.error('❌ MySQL connection error:', err.message);
    process.exit(1); // stop server if DB fails
  }
  console.log('✅ Connected to MySQL!');
});

// ✅ Get all tasks
app.get('/api/tasks', (req, res) => {
  db.query('SELECT * FROM tasks', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ➕ Add a task
app.post('/api/tasks', (req, res) => {
  const { text } = req.body;
  db.query('INSERT INTO tasks (text) VALUES (?)', [text], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, text, isChecked: false });
  });
});

// ✅ Toggle task status
app.put('/api/tasks/:id', (req, res) => {
  const { isChecked } = req.body;
  db.query('UPDATE tasks SET isChecked = ? WHERE id = ?', [isChecked, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// 🗑 Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  db.query('DELETE FROM tasks WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(3000, () => console.log('✅ Server running on http://localhost:3000'));
