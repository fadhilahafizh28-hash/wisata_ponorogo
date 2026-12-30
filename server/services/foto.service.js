const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const AppError = require('../utils/AppError');

const FOLDER = path.join(__dirname, '../../public/uploads');

// Jenis file dikenali dari isi file, bukan dari nama atau tipe yang dikirim browser
function ekstensi(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'png';
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

exports.simpan = async (file) => {
  const ext = ekstensi(file.buffer);
  if (!ext) throw new AppError(422, 'Periksa kembali data yang diisi.', { foto: 'Foto harus berupa JPG, PNG, atau WebP.' });
  const nama = `${crypto.randomUUID()}.${ext}`;
  await fs.mkdir(FOLDER, { recursive: true });
  await fs.writeFile(path.join(FOLDER, nama), file.buffer);
  return `/uploads/${nama}`;
};

// Hanya menghapus file unggahan, foto bawaan di /img dibiarkan
exports.hapus = async (url) => {
  if (url?.startsWith('/uploads/')) await fs.rm(path.join(FOLDER, path.basename(url)), { force: true });
};
