// Error yang pesannya aman ditampilkan ke pengguna
class AppError extends Error {
  constructor(status, pesan, errors) {
    super(pesan);
    this.status = status;
    this.errors = errors; // { namaField: 'pesan' }, khusus error validasi
  }
}
module.exports = AppError;
