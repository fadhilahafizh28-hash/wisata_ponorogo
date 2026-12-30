// Membuat database, tabel, data awal, dan akun admin pertama.
// Jalankan: npm run db:setup (aman diulang, data lama tidak dihapus)
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const env = require('../server/config/env');
const { jelaskanErrorDb } = require('../server/utils/errorDb');

async function setup() {
  const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env;
  if (!username || !password || password.length < 8) {
    throw new Error('Isi ADMIN_USERNAME dan ADMIN_PASSWORD (minimal 8 karakter) di file .env.');
  }

  const { database, ...koneksi } = env.db;
  const conn = await mysql.createConnection({ ...koneksi, multipleStatements: true, charset: 'utf8mb4' });
  try {
    await conn.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [database]);
    await conn.query('USE ??', [database]);
    for (const file of ['schema.sql', 'seed.sql']) {
      await conn.query(fs.readFileSync(path.join(__dirname, file), 'utf8'));
      console.log(`✔ ${file} selesai`);
    }

    const [ada] = await conn.execute('SELECT id FROM admin WHERE username = ?', [username]);
    if (ada.length) {
      console.log(`✔ Admin "${username}" sudah ada, password tidak diubah`);
    } else {
      await conn.execute('INSERT INTO admin (username, password) VALUES (?, ?)', [username, await bcrypt.hash(password, 10)]);
      console.log(`✔ Admin "${username}" dibuat`);
    }
    console.log(`Database "${database}" siap. Lanjutkan dengan: npm run dev`);
  } finally {
    await conn.end();
  }
}

setup().catch((err) => {
  console.error('✖ Setup gagal:', jelaskanErrorDb(err));
  process.exit(1);
});
