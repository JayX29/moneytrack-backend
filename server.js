const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

// ============================================================
// server.js - Entry Point Aplikasi MoneyTrack Backend
// ============================================================
// File ini adalah titik awal server Express.js
// Mengatur koneksi database, middleware, dan routing
// ============================================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');

// Inisialisasi aplikasi Express
const app = express();
const PORT = process.env.PORT || 5000;

// ============================================================
// MIDDLEWARE
// Middleware adalah fungsi yang dijalankan sebelum route handler
// ============================================================

// CORS - mengizinkan frontend mengakses backend dari domain berbeda
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:5500',  // Live Server VS Code
    'http://127.0.0.1:5500',
    /\.vercel\.app$/          // Semua subdomain Vercel
  ],
  credentials: true
}));

// Parse JSON - mengizinkan menerima data JSON dari request
app.use(express.json());

// ============================================================
// DATABASE CONNECTION - MongoDB Atlas
// ============================================================
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB Atlas berhasil terhubung!');
    console.log(`   Database: ${mongoose.connection.name}`);
  })
  .catch((error) => {
    console.error('❌ Gagal koneksi MongoDB:', error.message);
    process.exit(1); // Hentikan server jika DB gagal konek
  });

// ============================================================
// ROUTES
// Mendefinisikan endpoint API yang tersedia
// ============================================================

// Health check - untuk mengecek apakah server berjalan
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: '🚀 MoneyTrack API berjalan dengan baik!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      transactions: '/api/transactions'
    }
  });
});

// Route untuk autentikasi (login & register)
app.use('/api/auth', authRoutes);

// Route untuk transaksi keuangan
app.use('/api/transactions', transactionRoutes);

// Handler untuk route yang tidak ditemukan
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} tidak ditemukan`
  });
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`\n🟢 Server MoneyTrack berjalan di port ${PORT}`);
  console.log(`   Local: http://localhost:${PORT}`);
  console.log(`   Mode: ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
