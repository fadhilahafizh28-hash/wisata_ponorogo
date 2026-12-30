const db = require('../config/db');

const PILIH = `SELECT w.*, k.nama_kategori FROM wisata w JOIN kategori k ON k.id = w.kategori_id`;
const KOLOM = ['nama', 'kategori_id', 'deskripsi', 'alamat', 'telepon', 'jam_buka', 'harga_tiket',
  'link_maps', 'foto', 'latitude', 'longitude', 'unggulan'];

exports.daftar = async ({ cari, kategoriId, unggulan, terhapus = false } = {}) => {
  const syarat = [`w.deleted_at IS ${terhapus ? 'NOT NULL' : 'NULL'}`];
  const nilai = [];
  if (cari) {
    syarat.push('(w.nama LIKE ? OR w.alamat LIKE ?)');
    const pola = `%${cari.replace(/[\\%_]/g, '\\$&')}%`;
    nilai.push(pola, pola);
  }
  if (kategoriId) {
    syarat.push('w.kategori_id = ?');
    nilai.push(kategoriId);
  }
  if (unggulan) syarat.push('w.unggulan = 1');
  return (await db.execute(`${PILIH} WHERE ${syarat.join(' AND ')} ORDER BY w.unggulan DESC, w.nama`, nilai))[0];
};

// Mengembalikan data walau sudah dihapus; service yang menentukan boleh tidaknya ditampilkan
exports.byId = async (id) => (await db.execute(`${PILIH} WHERE w.id = ?`, [id]))[0][0];

exports.buat = async (data) =>
  (await db.execute(
    `INSERT INTO wisata (${KOLOM.join(', ')}) VALUES (${KOLOM.map(() => '?').join(', ')})`,
    KOLOM.map((k) => data[k]),
  ))[0].insertId;

exports.ubah = (id, data) =>
  db.execute(`UPDATE wisata SET ${KOLOM.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...KOLOM.map((k) => data[k]), id]);

// Soft delete: baris tetap ada sehingga riwayat pesanan lama tidak rusak
exports.hapus = (id) => db.execute('UPDATE wisata SET deleted_at = NOW() WHERE id = ?', [id]);
exports.pulihkan = (id) => db.execute('UPDATE wisata SET deleted_at = NULL WHERE id = ?', [id]);
