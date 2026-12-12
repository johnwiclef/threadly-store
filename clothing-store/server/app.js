require('express-async-errors');
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((s) => s.trim().replace(/\/$/, '')) : true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // local dev only

// Reuse one MongoDB connection across serverless invocations
let conn;
app.use(async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 0) conn = null;
    if (mongoose.connection.readyState !== 1) {
      conn = conn || mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
      await conn;
    }
    next();
  } catch (e) { conn = null; next(e); }
});

app.get('/', (req, res) => res.json({ ok: true, name: 'Threadly API' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 400).json({ message: err.message || 'Server error' });
});

module.exports = app;
