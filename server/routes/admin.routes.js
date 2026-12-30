// Semua rute di file ini sudah dijaga wajibPeran('admin') di routes/index.js
const { Router } = require('express');
const unggah = require('../middleware/unggah');
const wisata = require('../controllers/wisata.controller');
const kategori = require('../controllers/kategori.controller');
const pemesanan = require('../controllers/pemesanan.controller');

const router = Router();

router.get('/wisata', wisata.daftarAdmin);
router.post('/wisata', unggah, wisata.buat);
router.put('/wisata/:id', unggah, wisata.ubah);
router.delete('/wisata/:id', wisata.hapus); // soft delete
router.patch('/wisata/:id/pulihkan', wisata.pulihkan);

router.get('/kategori', kategori.daftarAdmin);
router.post('/kategori', kategori.buat);
router.put('/kategori/:id', kategori.ubah);
router.delete('/kategori/:id', kategori.hapus); // soft delete
router.patch('/kategori/:id/pulihkan', kategori.pulihkan);

router.get('/pemesanan', pemesanan.semua);
router.patch('/pemesanan/:id/status', pemesanan.ubahStatus);

module.exports = router;
