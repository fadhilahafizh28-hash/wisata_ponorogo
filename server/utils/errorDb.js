const PESAN = {
  ECONNREFUSED: 'MySQL tidak bisa dihubungi. Pastikan MySQL sudah menyala dan DB_HOST/DB_PORT di .env benar.',
  ER_ACCESS_DENIED_ERROR: 'Username atau password MySQL salah. Cek DB_USER dan DB_PASSWORD di .env.',
  ER_BAD_DB_ERROR: 'Database belum ada. Jalankan dulu: npm run db:setup',
  ER_NO_SUCH_TABLE: 'Tabel belum ada. Jalankan dulu: npm run db:setup',
};

exports.jelaskanErrorDb = (err) => PESAN[err.code] || err.message || err.code;
