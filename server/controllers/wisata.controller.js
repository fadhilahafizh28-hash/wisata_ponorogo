const wisata = require('../services/wisata.service');
const cuaca = require('../services/cuaca.service');
const { validasiWisata, validasiId } = require('../validators');

exports.daftar = async (req, res) => {
  const { cari, kategori, unggulan } = req.query;
  res.json({
    data: await wisata.daftar({
      cari: typeof cari === 'string' ? cari.trim().slice(0, 100) : '',
      kategoriId: Number.parseInt(kategori, 10) || null,
      unggulan: unggulan === '1',
    }),
  });
};
exports.detail = async (req, res) => res.json({ data: await wisata.ambil(validasiId(req.params.id)) });
exports.cuaca = async (req, res) =>
  res.json({ data: await cuaca.prakiraan(await wisata.ambil(validasiId(req.params.id))) });

// Khusus admin
exports.daftarAdmin = async (req, res) => res.json({ data: await wisata.daftar({ terhapus: req.query.terhapus === '1' }) });
exports.buat = async (req, res) => res.status(201).json({ data: await wisata.buat(validasiWisata(req.body), req.file) });
exports.ubah = async (req, res) =>
  res.json({ data: await wisata.ubah(validasiId(req.params.id), validasiWisata(req.body), req.file) });
exports.hapus = async (req, res) => {
  await wisata.hapus(validasiId(req.params.id));
  res.status(204).end();
};
exports.pulihkan = async (req, res) => {
  await wisata.pulihkan(validasiId(req.params.id));
  res.status(204).end();
};
