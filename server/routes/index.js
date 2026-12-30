const { Router } = require('express');
const { kenaliPengguna, wajibLogin, wajibPeran } = require('../middleware/auth');
const { tidakDitemukan } = require('../middleware/error');
const auth = require('../controllers/auth.controller');
const wisata = require('../controllers/wisata.controller');
const kategori = require('../controllers/kategori.controller');
const pemesanan = require('../controllers/pemesanan.controller');

const router = Router();
router.use(kenaliPengguna);

// Akun
router.post('/auth/daftar', auth.daftar);
router.post('/auth/login', auth.login);
router.post('/auth/admin/login', auth.loginAdmin);
router.post('/auth/logout', auth.logout);
router.get('/auth/saya', auth.saya);

// Publik
router.get('/kategori', kategori.daftar);
router.get('/wisata', wisata.daftar);
router.get('/wisata/:id', wisata.detail);
router.get('/wisata/:id/cuaca', wisata.cuaca);

// Customer
router.post('/pemesanan', wajibPeran('customer'), pemesanan.buat);
router.get('/pemesanan', wajibPeran('customer'), pemesanan.riwayatSaya);
router.put('/pemesanan/:kode', wajibPeran('customer'), pemesanan.ubah);
router.patch('/pemesanan/:kode/batalkan', wajibPeran('customer'), pemesanan.batalkan);
router.get('/pemesanan/:kode', wajibLogin, pemesanan.struk);

// Admin
router.use('/admin', wajibPeran('admin'), require('./admin.routes'));

router.use(tidakDitemukan);
module.exports = router;
