// ============================================================
// routes/auth.js - Route Autentikasi (Login & Register)
// ============================================================

const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const protect = require('../middleware/auth');

const router = express.Router();

// Fungsi helper untuk membuat JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },                        // Payload: data yang disimpan di token
    process.env.JWT_SECRET,        // Secret key untuk signing
    { expiresIn: '7d' }           // Token expired dalam 7 hari
  );
};

// ============================================================
// POST /api/auth/register - Daftar akun baru
// ============================================================
router.post('/register', async (req, res) => {
  try {
    const { nama, email, password } = req.body;
    
    // Validasi input tidak boleh kosong
    if (!nama || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Nama, email, dan password wajib diisi'
      });
    }
    
    // Cek apakah email sudah terdaftar
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Email sudah terdaftar. Gunakan email lain.'
      });
    }
    
    // Buat user baru (password otomatis di-hash oleh model)
    const user = await User.create({ nama, email, password });
    
    // Generate token untuk user baru
    const token = generateToken(user._id);
    
    res.status(201).json({
      status: 'success',
      message: 'Registrasi berhasil!',
      data: {
        token,
        user: {
          id: user._id,
          nama: user.nama,
          email: user.email
        }
      }
    });
    
  } catch (error) {
    // Handle error validasi Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        status: 'error',
        message: messages.join(', ')
      });
    }
    
    console.error('Register error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan server'
    });
  }
});

// ============================================================
// POST /api/auth/login - Login ke akun
// ============================================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validasi input
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Email dan password wajib diisi'
      });
    }
    
    // Cari user berdasarkan email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Email atau password salah'
      });
    }
    
    // Bandingkan password yang diinput dengan hash di database
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Email atau password salah'
      });
    }
    
    // Generate token
    const token = generateToken(user._id);
    
    res.json({
      status: 'success',
      message: `Selamat datang, ${user.nama}!`,
      data: {
        token,
        user: {
          id: user._id,
          nama: user.nama,
          email: user.email
        }
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan server'
    });
  }
});

// ============================================================
// GET /api/auth/me - Ambil data user yang sedang login
// (Route ini dilindungi, harus ada token)
// ============================================================
router.get('/me', protect, async (req, res) => {
  res.json({
    status: 'success',
    data: {
      user: {
        id: req.user._id,
        nama: req.user.nama,
        email: req.user.email,
        createdAt: req.user.createdAt
      }
    }
  });
});

module.exports = router;
