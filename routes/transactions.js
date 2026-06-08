// ============================================================
// routes/transactions.js - Route Transaksi Keuangan
// ============================================================
// Semua route ini dilindungi (harus login dulu)
// ============================================================

const express = require('express');
const Transaction = require('../models/Transaction');
const protect = require('../middleware/auth');

const router = express.Router();

// Semua route di bawah ini memerlukan autentikasi
router.use(protect);

// ============================================================
// GET /api/transactions - Ambil semua transaksi user
// ============================================================
router.get('/', async (req, res) => {
  try {
    // Ambil semua transaksi milik user yang sedang login
    // Diurutkan dari yang terbaru (tanggal DESC)
    const transactions = await Transaction.find({ userId: req.user._id })
      .sort({ tanggal: -1, createdAt: -1 });
    
    // Hitung ringkasan keuangan
    let totalPemasukan = 0;
    let totalPengeluaran = 0;
    
    transactions.forEach(t => {
      if (t.tipe === 'pemasukan') totalPemasukan += t.jumlah;
      else totalPengeluaran += t.jumlah;
    });
    
    const saldo = totalPemasukan - totalPengeluaran;
    
    res.json({
      status: 'success',
      data: {
        transactions,
        ringkasan: {
          totalPemasukan,
          totalPengeluaran,
          saldo
        }
      }
    });
    
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ status: 'error', message: 'Gagal mengambil data transaksi' });
  }
});

// ============================================================
// POST /api/transactions - Tambah transaksi baru
// ============================================================
router.post('/', async (req, res) => {
  try {
    const { tipe, jumlah, deskripsi, kategori, tanggal, catatan } = req.body;
    
    // Validasi wajib
    if (!tipe || !jumlah || !deskripsi || !kategori) {
      return res.status(400).json({
        status: 'error',
        message: 'Tipe, jumlah, deskripsi, dan kategori wajib diisi'
      });
    }
    
    // Buat transaksi baru, otomatis terhubung ke user yang login
    const transaction = await Transaction.create({
      userId: req.user._id,
      tipe,
      jumlah: Number(jumlah),
      deskripsi,
      kategori,
      tanggal: tanggal ? new Date(tanggal) : new Date(),
      catatan: catatan || ''
    });
    
    res.status(201).json({
      status: 'success',
      message: 'Transaksi berhasil ditambahkan!',
      data: { transaction }
    });
    
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ status: 'error', message: messages.join(', ') });
    }
    console.error('Add transaction error:', error);
    res.status(500).json({ status: 'error', message: 'Gagal menambahkan transaksi' });
  }
});

// ============================================================
// DELETE /api/transactions/:id - Hapus transaksi
// ============================================================
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id  // Pastikan hanya bisa hapus milik sendiri
    });
    
    if (!transaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaksi tidak ditemukan'
      });
    }
    
    await Transaction.findByIdAndDelete(req.params.id);
    
    res.json({
      status: 'success',
      message: 'Transaksi berhasil dihapus'
    });
    
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ status: 'error', message: 'Gagal menghapus transaksi' });
  }
});

// ============================================================
// GET /api/transactions/stats - Statistik per bulan
// ============================================================
router.get('/stats/monthly', async (req, res) => {
  try {
    const stats = await Transaction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: {
            tahun: { $year: '$tanggal' },
            bulan: { $month: '$tanggal' },
            tipe: '$tipe'
          },
          total: { $sum: '$jumlah' }
        }
      },
      { $sort: { '_id.tahun': -1, '_id.bulan': -1 } }
    ]);
    
    res.json({ status: 'success', data: { stats } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Gagal mengambil statistik' });
  }
});

module.exports = router;
