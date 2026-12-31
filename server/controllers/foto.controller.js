const foto = require('../services/foto.service');

// Nama foto selalu unik, jadi browser boleh menyimpannya lama
exports.tampilkan = async (req, res) => {
  const { tipe, isi } = await foto.ambil(req.params.nama);
  res.set('Cache-Control', 'public, max-age=31536000, immutable').type(tipe).send(isi);
};
