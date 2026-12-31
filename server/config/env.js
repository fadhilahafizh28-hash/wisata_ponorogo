const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });

const wajib = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];
const kosong = wajib.filter((nama) => !process.env[nama]);
if (kosong.length) {
  console.error(`✖ Isi dulu di file .env: ${kosong.join(', ')}`);
  console.error('  Belum punya .env? Salin .env.example menjadi .env lalu lengkapi nilainya.');
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  produksi: process.env.NODE_ENV === 'production',
  jwtSecret: process.env.JWT_SECRET,
  cuacaApiUrl: process.env.CUACA_API_URL || 'https://api.open-meteo.com/v1/forecast',
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    // Dibutuhkan login MySQL 8. Hanya aman untuk MySQL di komputer sendiri
    // atau di jaringan privat Railway, tidak untuk koneksi lewat internet terbuka.
    allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST)
      || process.env.DB_HOST.endsWith('.railway.internal'),
  },
};
