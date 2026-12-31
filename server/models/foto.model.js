const db = require('../config/db');

exports.buat = ({ nama, tipe, isi }) =>
  db.execute('INSERT INTO foto (nama, tipe, isi) VALUES (?, ?, ?)', [nama, tipe, isi]);

exports.byNama = async (nama) =>
  (await db.execute('SELECT tipe, isi FROM foto WHERE nama = ?', [nama]))[0][0];

exports.hapus = (nama) => db.execute('DELETE FROM foto WHERE nama = ?', [nama]);
