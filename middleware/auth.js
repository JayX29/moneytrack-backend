// ============================================================
// middleware/auth.js - Middleware Autentikasi JWT
// ============================================================
// Fungsi ini memverifikasi token JWT sebelum mengakses route
// yang memerlukan login. Seperti "penjaga pintu" API.
// ============================================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;
    
    // Cek apakah token ada di header Authorization
    // Format: "Bearer eyJhbGciOiJIUzI1NiIs..."
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]; // Ambil token setelah "Bearer "
    }
    
    // Jika tidak ada token, tolak akses
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Akses ditolak. Silakan login terlebih dahulu.'
      });
    }
    
    // Verifikasi token menggunakan JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Cari user berdasarkan ID yang ada di token
    const user = await User.findById(decoded.id).select('-password'); // Exclude password
    
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Token tidak valid. User tidak ditemukan.'
      });
    }
    
    // Simpan data user ke req agar bisa diakses di route handler
    req.user = user;
    
    // Lanjut ke route handler berikutnya
    next();
    
  } catch (error) {
    // Token expired atau tidak valid
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'error',
        message: 'Token tidak valid.'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Sesi telah berakhir. Silakan login kembali.'
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan server.'
    });
  }
};

module.exports = protect;
