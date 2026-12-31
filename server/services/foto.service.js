// Foto disimpan di MySQL, bukan di folder, karena folder di hosting dikosongkan setiap deploy
const crypto = require('crypto');
const foto = require('../models/foto.model');
const AppError = require('../utils/AppError');

// Jenis file dikenali dari isi file, bukan dari nama atau tipe yang dikirim browser
function jenis(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { ext: 'jpg', tipe: 'image/jpeg' };
  if (buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return { ext: 'png', tipe: 'image/png' };
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return { ext: 'webp', tipe: 'image/webp' };
  return null;
}

exports.simpan = async (file) => {
  const hasil = jenis(file.buffer);
  if (!hasil) throw new AppError(422, 'Periksa kembali data yang diisi.', { foto: 'Foto harus berupa JPG, PNG, atau WebP.' });
  const nama = `${crypto.randomUUID()}.${hasil.ext}`;
  await foto.buat({ nama, tipe: hasil.tipe, isi: file.buffer });
  return `/foto/${nama}`;
};

exports.ambil = async (nama) => {
  const data = await foto.byNama(nama);
  if (!data) throw new AppError(404, 'Foto tidak ditemukan.');
  return data;
};

// Hanya menghapus foto unggahan, foto bawaan di /img dibiarkan
exports.hapus = async (url) => {
  if (url?.startsWith('/foto/')) await foto.hapus(url.slice('/foto/'.length));
};
