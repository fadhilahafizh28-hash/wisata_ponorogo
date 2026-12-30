const db = require('../config/db');

// Wisata yang sudah di-soft delete tetap ikut agar riwayat lama utuh
const PILIH = `
  SELECT p.*, w.nama AS nama_wisata, w.alamat AS alamat_wisata, c.nama AS nama_customer, c.email AS email_customer
  FROM pemesanan p
  JOIN wisata w ON w.id = p.wisata_id
  JOIN customer c ON c.id = p.customer_id`;

exports.buat = (d) =>
  db.execute(
    `INSERT INTO pemesanan (kode_pesanan, customer_id, wisata_id, nama_pemesan, no_hp, tanggal_kunjungan,
       jumlah_tiket, total_harga, metode_bayar, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [d.kode_pesanan, d.customer_id, d.wisata_id, d.nama_pemesan, d.no_hp, d.tanggal_kunjungan,
      d.jumlah_tiket, d.total_harga, d.metode_bayar, d.status],
  );

exports.milikCustomer = async (customerId) =>
  (await db.execute(`${PILIH} WHERE p.customer_id = ? ORDER BY p.id DESC`, [customerId]))[0];

exports.semua = async () => (await db.query(`${PILIH} ORDER BY p.id DESC`))[0];
exports.byKode = async (kode) => (await db.execute(`${PILIH} WHERE p.kode_pesanan = ?`, [kode]))[0][0];
exports.byId = async (id) => (await db.execute(`${PILIH} WHERE p.id = ?`, [id]))[0][0];
exports.ubahStatus = (id, status) => db.execute('UPDATE pemesanan SET status = ? WHERE id = ?', [status, id]);

// Syarat status di WHERE mencegah perubahan bila admin baru saja mengganti status pesanan
exports.ubah = async (id, statusLama, d) =>
  (await db.execute(
    `UPDATE pemesanan SET nama_pemesan = ?, no_hp = ?, tanggal_kunjungan = ?, jumlah_tiket = ?, total_harga = ?
     WHERE id = ? AND status = ?`,
    [d.nama_pemesan, d.no_hp, d.tanggal_kunjungan, d.jumlah_tiket, d.total_harga, id, statusLama],
  ))[0].affectedRows;
