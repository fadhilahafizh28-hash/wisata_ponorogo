const multer = require('multer');
const AppError = require('../utils/AppError');
const { jelaskanErrorDb } = require('../utils/errorDb');

exports.tidakDitemukan = (req, res) => res.status(404).json({ pesan: 'Endpoint tidak ditemukan.' });

// eslint-disable-next-line no-unused-vars
exports.tanganiError = (err, req, res, next) => {
  if (err instanceof AppError) return res.status(err.status).json({ pesan: err.message, errors: err.errors });
  if (err instanceof multer.MulterError) {
    const foto = err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran foto maksimal 2 MB.' : 'Foto tidak bisa diunggah.';
    return res.status(422).json({ pesan: 'Periksa kembali data yang diisi.', errors: { foto } });
  }
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ pesan: 'Permintaan tidak valid.' });
  console.error(jelaskanErrorDb(err), err); // detail hanya di terminal, tidak dikirim ke browser
  return res.status(500).json({ pesan: 'Terjadi gangguan di server. Coba lagi beberapa saat.' });
};
