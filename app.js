// app.js
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

app.get('/', (req, res) => res.json({message: 'API is running'}));

// Create item
app.post('/items', async (req, res) => {
  const {name, qty} = req.body;
  if(!name) return res.status(400).json({error:'name required'});
  try {
    const [result] = await pool.query('INSERT INTO items (name, qty) VALUES (?, ?)', [name, qty||0]);
    res.json({id: result.insertId});
  } catch (err) { res.status(500).json({error: err.message}); }
});

// List items
app.get('/items', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM items ORDER BY id DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({error: err.message}); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
