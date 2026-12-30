const authService = require('../services/auth.service');
const AppError = require('../utils/AppError');

// Mengisi req.pengguna (null bila belum login)
exports.kenaliPengguna = async (req, res, next) => {
  req.pengguna = await authService.penggunaDariToken(req.cookies.token);
  next();
};

exports.wajibLogin = (req, res, next) => {
  if (!req.pengguna) throw new AppError(401, 'Silakan masuk terlebih dahulu.');
  next();
};

exports.wajibPeran = (peran) => (req, res, next) => {
  if (!req.pengguna) throw new AppError(401, 'Silakan masuk terlebih dahulu.');
  if (req.pengguna.peran !== peran) throw new AppError(403, `Halaman ini khusus ${peran}.`);
  next();
};
