const db = require('../config/db');

exports.customerByEmail = async (email) =>
  (await db.execute('SELECT * FROM customer WHERE email = ?', [email]))[0][0];

exports.customerById = async (id) =>
  (await db.execute('SELECT id, nama, email, no_hp FROM customer WHERE id = ?', [id]))[0][0];

exports.buatCustomer = async ({ nama, email, no_hp, password }) => {
  const [hasil] = await db.execute(
    'INSERT INTO customer (nama, email, no_hp, password) VALUES (?, ?, ?, ?)',
    [nama, email, no_hp, password],
  );
  return hasil.insertId;
};

exports.adminByUsername = async (username) =>
  (await db.execute('SELECT * FROM admin WHERE username = ?', [username]))[0][0];

exports.adminById = async (id) =>
  (await db.execute('SELECT id, username FROM admin WHERE id = ?', [id]))[0][0];
