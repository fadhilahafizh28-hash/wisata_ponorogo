const kategori = require('../services/kategori.service');
const { validasiKategori, validasiId } = require('../validators');

exports.daftar = async (req, res) => res.json({ data: await kategori.daftar(false) });

// Khusus admin
exports.daftarAdmin = async (req, res) => res.json({ data: await kategori.daftar(req.query.terhapus === '1') });
exports.buat = async (req, res) => res.status(201).json({ data: await kategori.buat(validasiKategori(req.body)) });
exports.ubah = async (req, res) =>
  res.json({ data: await kategori.ubah(validasiId(req.params.id), validasiKategori(req.body)) });
exports.hapus = async (req, res) => {
  await kategori.hapus(validasiId(req.params.id));
  res.status(204).end();
};
exports.pulihkan = async (req, res) => {
  await kategori.pulihkan(validasiId(req.params.id));
  res.status(204).end();
};
