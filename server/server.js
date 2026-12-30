const env = require('./config/env');
const db = require('./config/db');
const app = require('./app');
const { jelaskanErrorDb } = require('./utils/errorDb');

async function mulai() {
  try {
    await db.query('SELECT 1 FROM wisata LIMIT 1');
  } catch (err) {
    console.error('✖ Database belum siap:', jelaskanErrorDb(err));
    process.exit(1);
  }
  app.listen(env.port, (err) => {
    if (err) {
      console.error(err.code === 'EADDRINUSE' ? `✖ Port ${env.port} sedang dipakai. Ganti PORT di .env.` : err);
      process.exit(1);
    }
    console.log('✔ Terhubung ke MySQL');
    console.log(`✔ Buka http://localhost:${env.port}`);
  });
}
mulai();
