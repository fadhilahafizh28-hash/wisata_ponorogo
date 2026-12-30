const mysql = require('mysql2/promise');
const env = require('./env');

const pool = mysql.createPool({
  ...env.db,
  charset: 'utf8mb4',
  connectionLimit: 10,
  dateStrings: true, // tanggal dikirim sebagai teks, jadi tidak bergeser karena zona waktu
});

// Semua waktu disimpan dan dibaca dalam WIB
pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+07:00'"));

module.exports = pool;
