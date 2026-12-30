const pemesanan = require('../services/pemesanan.service');
const { validasiPemesanan, validasiUbahPesanan, validasiStatus, validasiId } = require('../validators');

exports.buat = async (req, res) =>
  res.status(201).json({ data: await pemesanan.buat(req.pengguna.id, validasiPemesanan(req.body)) });
exports.riwayatSaya = async (req, res) => res.json({ data: await pemesanan.milikCustomer(req.pengguna.id) });
exports.struk = async (req, res) => res.json({ data: await pemesanan.struk(req.params.kode, req.pengguna) });
exports.ubah = async (req, res) =>
  res.json({ data: await pemesanan.ubah(req.params.kode, req.pengguna.id, validasiUbahPesanan(req.body)) });
exports.batalkan = async (req, res) =>
  res.json({ data: await pemesanan.batalkan(req.params.kode, req.pengguna.id) });

// Khusus admin
exports.semua = async (req, res) => res.json({ data: await pemesanan.semua() });
exports.ubahStatus = async (req, res) =>
  res.json({ data: await pemesanan.ubahStatus(validasiId(req.params.id), validasiStatus(req.body)) });
