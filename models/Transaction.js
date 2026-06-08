// ============================================================
// models/Transaction.js - Model Database untuk Transaksi
// ============================================================
// Mendefinisikan struktur data transaksi keuangan
// Setiap transaksi terhubung ke satu user melalui userId
// ============================================================

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  
  // Referensi ke user pemilik transaksi ini
  // ObjectId = ID unik yang dibuat MongoDB
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',       // Mereferensi ke model User
    required: true
  },
  
  // Jenis transaksi: pemasukan atau pengeluaran
  tipe: {
    type: String,
    enum: ['pemasukan', 'pengeluaran'],  // Hanya 2 nilai yang boleh
    required: [true, 'Tipe transaksi wajib diisi']
  },
  
  // Jumlah uang transaksi
  jumlah: {
    type: Number,
    required: [true, 'Jumlah wajib diisi'],
    min: [1, 'Jumlah minimal Rp 1']
  },
  
  // Deskripsi/keterangan transaksi
  deskripsi: {
    type: String,
    required: [true, 'Deskripsi wajib diisi'],
    trim: true,
    maxlength: [200, 'Deskripsi maksimal 200 karakter']
  },
  
  // Kategori transaksi
  kategori: {
    type: String,
    required: [true, 'Kategori wajib diisi'],
    enum: [
      // Kategori Pemasukan
      'Gaji', 'Freelance', 'Bisnis', 'Investasi', 'Hadiah', 'Lainnya Pemasukan',
      // Kategori Pengeluaran  
      'Makanan', 'Transportasi', 'Belanja', 'Tagihan', 'Hiburan', 
      'Kesehatan', 'Pendidikan', 'Lainnya Pengeluaran'
    ]
  },
  
  // Tanggal transaksi (default: hari ini)
  tanggal: {
    type: Date,
    required: [true, 'Tanggal wajib diisi'],
    default: Date.now
  },
  
  // Catatan tambahan (opsional)
  catatan: {
    type: String,
    maxlength: [500, 'Catatan maksimal 500 karakter'],
    default: ''
  },
  
  // Waktu data dibuat (otomatis)
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index untuk performa query yang lebih cepat
// Ketika query berdasarkan userId dan tanggal, akan lebih cepat
transactionSchema.index({ userId: 1, tanggal: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
