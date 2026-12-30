const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const akun = require('../models/akun.model');
const AppError = require('../utils/AppError');

// Dibandingkan saat akun tidak ada, supaya waktu respons tidak membocorkan email terdaftar
const HASH_PALSU = bcrypt.hashSync('akun-tidak-ada', 10);

const buatToken = (id, peran) => jwt.sign({ id, peran }, env.jwtSecret, { expiresIn: '1d' });

const profilCustomer = ({ id, nama, email, no_hp }) => ({ id, peran: 'customer', nama, email, no_hp });
const profilAdmin = ({ id, username }) => ({ id, peran: 'admin', nama: username });

exports.daftar = async (data) => {
  const emailDipakai = () => new AppError(409, 'Email sudah terdaftar.', { email: 'Email sudah terdaftar. Silakan masuk.' });
  if (await akun.customerByEmail(data.email)) throw emailDipakai();
  try {
    const id = await akun.buatCustomer({ ...data, password: await bcrypt.hash(data.password, 10) });
    return { token: buatToken(id, 'customer'), pengguna: profilCustomer({ ...data, id }) };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw emailDipakai();
    throw err;
  }
};

exports.loginCustomer = async ({ identitas, password }) => {
  const customer = await akun.customerByEmail(identitas.toLowerCase());
  const cocok = await bcrypt.compare(password, customer?.password ?? HASH_PALSU);
  if (!customer || !cocok) throw new AppError(401, 'Email atau password salah.');
  return { token: buatToken(customer.id, 'customer'), pengguna: profilCustomer(customer) };
};

exports.loginAdmin = async ({ identitas, password }) => {
  const admin = await akun.adminByUsername(identitas);
  const cocok = await bcrypt.compare(password, admin?.password ?? HASH_PALSU);
  if (!admin || !cocok) throw new AppError(401, 'Username atau password salah.');
  return { token: buatToken(admin.id, 'admin'), pengguna: profilAdmin(admin) };
};

// Mengembalikan pengguna dari token, atau null bila token tidak sah / akun sudah tidak ada
exports.penggunaDariToken = async (token) => {
  if (!token) return null;
  let isi;
  try {
    isi = jwt.verify(token, env.jwtSecret);
  } catch {
    return null;
  }
  if (isi.peran === 'admin') {
    const admin = await akun.adminById(isi.id);
    return admin ? profilAdmin(admin) : null;
  }
  const customer = await akun.customerById(isi.id);
  return customer ? profilCustomer(customer) : null;
};
