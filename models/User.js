// ============================================================
// models/User.js - Model Database untuk User
// ============================================================
// Mendefinisikan struktur data user di MongoDB
// Schema = blueprint/cetakan dokumen di database
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Definisi schema (struktur) user
const userSchema = new mongoose.Schema({
  
  // Nama lengkap user
  nama: {
    type: String,
    required: [true, 'Nama wajib diisi'],
    trim: true,        // Hapus spasi di awal/akhir
    minlength: [2, 'Nama minimal 2 karakter'],
    maxlength: [50, 'Nama maksimal 50 karakter']
  },
  
  // Email untuk login (harus unik)
  email: {
    type: String,
    required: [true, 'Email wajib diisi'],
    unique: true,      // Tidak boleh ada email yang sama
    lowercase: true,   // Simpan dalam huruf kecil
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Format email tidak valid']
  },
  
  // Password (akan di-hash sebelum disimpan)
  password: {
    type: String,
    required: [true, 'Password wajib diisi'],
    minlength: [6, 'Password minimal 6 karakter']
  },
  
  // Tanggal akun dibuat (otomatis)
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ============================================================
// MIDDLEWARE: Hash password sebelum disimpan ke database
// 'pre save' = jalankan fungsi ini SEBELUM menyimpan ke DB
// ============================================================
userSchema.pre('save', async function(next) {
  // Hanya hash jika password baru atau diubah
  if (!this.isModified('password')) return next();
  
  // Hash password dengan salt rounds = 12
  // Semakin tinggi angka = semakin aman tapi lebih lambat
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ============================================================
// METHOD: Bandingkan password saat login
// ============================================================
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Export model agar bisa digunakan di file lain
module.exports = mongoose.model('User', userSchema);
