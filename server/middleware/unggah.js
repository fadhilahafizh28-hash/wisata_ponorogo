const multer = require('multer');

// Foto ditahan di memori dulu, baru disimpan ke disk setelah semua data lolos validasi
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
}).single('foto');
