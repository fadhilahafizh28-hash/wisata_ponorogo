const auth = require('../services/auth.service');
const env = require('../config/env');
const { validasiDaftar, validasiLogin } = require('../validators');

// httpOnly: token tidak bisa dibaca JavaScript. sameSite strict: mencegah CSRF.
const OPSI_COOKIE = { httpOnly: true, sameSite: 'strict', secure: env.produksi };

function kirimSesi(res, status, { token, pengguna }) {
  res.cookie('token', token, { ...OPSI_COOKIE, maxAge: 24 * 3600 * 1000 });
  res.status(status).json({ data: pengguna });
}

exports.daftar = async (req, res) => kirimSesi(res, 201, await auth.daftar(validasiDaftar(req.body)));
exports.login = async (req, res) => kirimSesi(res, 200, await auth.loginCustomer(validasiLogin(req.body, 'email')));
exports.loginAdmin = async (req, res) => kirimSesi(res, 200, await auth.loginAdmin(validasiLogin(req.body, 'username')));
exports.logout = (req, res) => res.clearCookie('token', OPSI_COOKIE).status(204).end();
exports.saya = (req, res) => res.json({ data: req.pengguna });
