// Tanggal hari ini di WIB dalam format YYYY-MM-DD, ditambah sejumlah hari
exports.tanggalWib = (tambahHari = 0) =>
  new Date(Date.now() + 7 * 3600e3 + tambahHari * 86400e3).toISOString().slice(0, 10);

exports.tanggalSah = (teks) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(teks)) return false;
  const d = new Date(`${teks}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === teks;
};
