const db = require('../config/db');

exports.daftar = async (terhapus = false) =>
  (await db.query(
    `SELECT k.id, k.nama_kategori, k.deleted_at, COUNT(w.id) AS jumlah_wisata
     FROM kategori k
     LEFT JOIN wisata w ON w.kategori_id = k.id AND w.deleted_at IS NULL
     WHERE k.deleted_at IS ${terhapus ? 'NOT NULL' : 'NULL'}
     GROUP BY k.id, k.nama_kategori, k.deleted_at
     ORDER BY k.id`,
  ))[0];

exports.byId = async (id) => (await db.execute('SELECT * FROM kategori WHERE id = ?', [id]))[0][0];

exports.aktifByNama = async (nama) =>
  (await db.execute('SELECT * FROM kategori WHERE nama_kategori = ? AND deleted_at IS NULL', [nama]))[0][0];

exports.jumlahWisataAktif = async (id) =>
  (await db.execute('SELECT COUNT(*) AS n FROM wisata WHERE kategori_id = ? AND deleted_at IS NULL', [id]))[0][0].n;

exports.buat = async ({ nama_kategori }) =>
  (await db.execute('INSERT INTO kategori (nama_kategori) VALUES (?)', [nama_kategori]))[0].insertId;

exports.ubah = (id, { nama_kategori }) =>
  db.execute('UPDATE kategori SET nama_kategori = ? WHERE id = ?', [nama_kategori, id]);

exports.hapus = (id) => db.execute('UPDATE kategori SET deleted_at = NOW() WHERE id = ?', [id]);
exports.pulihkan = (id) => db.execute('UPDATE kategori SET deleted_at = NULL WHERE id = ?', [id]);
