// Validasi sisi server. Setiap fungsi mengembalikan data bersih atau melempar AppError 422.
const AppError = require('../utils/AppError');
const { tanggalWib, tanggalSah } = require('../utils/tanggal');

const METODE_BAYAR = ['qris', 'transfer', 'ewallet', 'cash'];
const STATUS_PESANAN = ['menunggu', 'lunas', 'dibatalkan'];
const MAKS_TIKET = 50;

const teks = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');
const bersihkanHp = (v) => teks(v).replace(/[\s-]/g, '');
const hpSah = (v) => /^(\+62|62|0)8\d{7,11}$/.test(v);
const bilanganBulat = (v) => (/^\d{1,9}$/.test(teks(v)) ? Number(teks(v)) : NaN);

function pastikanSah(errors) {
  if (Object.keys(errors).length) throw new AppError(422, 'Periksa kembali data yang diisi.', errors);
}

function cekPanjang(errors, field, nilai, label, min, maks) {
  if (!nilai) errors[field] = `${label} wajib diisi.`;
  else if (nilai.length < min) errors[field] = `${label} minimal ${min} karakter.`;
  else if (nilai.length > maks) errors[field] = `${label} maksimal ${maks} karakter.`;
}

exports.validasiDaftar = (body = {}) => {
  const errors = {};
  const data = {
    nama: teks(body.nama),
    email: teks(body.email).toLowerCase(),
    no_hp: bersihkanHp(body.no_hp),
    password: typeof body.password === 'string' ? body.password : '',
  };
  cekPanjang(errors, 'nama', data.nama, 'Nama', 3, 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 150) errors.email = 'Masukkan alamat email yang benar.';
  if (!hpSah(data.no_hp)) errors.no_hp = 'Masukkan nomor HP yang benar, contoh 081234567890.';
  if (data.password.length < 8) errors.password = 'Password minimal 8 karakter.';
  else if (Buffer.byteLength(data.password) > 72) errors.password = 'Password terlalu panjang (maksimal 72 karakter).';
  pastikanSah(errors);
  return data;
};

exports.validasiLogin = (body = {}, field) => {
  const errors = {};
  const identitas = teks(body[field]);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!identitas) errors[field] = `${field === 'email' ? 'Email' : 'Username'} wajib diisi.`;
  if (!password) errors.password = 'Password wajib diisi.';
  pastikanSah(errors);
  return { identitas, password };
};

// Data yang diisi saat memesan dan juga saat mengubah pesanan
function dataKunjungan(errors, body) {
  const data = {
    nama_pemesan: teks(body.nama_pemesan),
    no_hp: bersihkanHp(body.no_hp),
    tanggal_kunjungan: teks(body.tanggal_kunjungan),
    jumlah_tiket: bilanganBulat(body.jumlah_tiket),
  };
  cekPanjang(errors, 'nama_pemesan', data.nama_pemesan, 'Nama pemesan', 3, 100);
  if (!hpSah(data.no_hp)) errors.no_hp = 'Masukkan nomor HP yang benar, contoh 081234567890.';
  if (!tanggalSah(data.tanggal_kunjungan)) errors.tanggal_kunjungan = 'Pilih tanggal kunjungan.';
  else if (data.tanggal_kunjungan < tanggalWib()) errors.tanggal_kunjungan = 'Tanggal kunjungan sudah lewat.';
  else if (data.tanggal_kunjungan > tanggalWib(365)) errors.tanggal_kunjungan = 'Tanggal kunjungan maksimal satu tahun dari sekarang.';
  if (!(data.jumlah_tiket >= 1 && data.jumlah_tiket <= MAKS_TIKET)) errors.jumlah_tiket = `Jumlah tiket 1 sampai ${MAKS_TIKET}.`;
  return data;
}

exports.validasiPemesanan = (body = {}) => {
  const errors = {};
  const data = {
    ...dataKunjungan(errors, body),
    wisata_id: bilanganBulat(body.wisata_id),
    metode_bayar: teks(body.metode_bayar),
  };
  if (!data.wisata_id) errors.wisata_id = 'Pilih tempat wisata.';
  if (!METODE_BAYAR.includes(data.metode_bayar)) errors.metode_bayar = 'Pilih metode pembayaran.';
  pastikanSah(errors);
  return data;
};

exports.validasiUbahPesanan = (body = {}) => {
  const errors = {};
  const data = dataKunjungan(errors, body);
  pastikanSah(errors);
  return data;
};

exports.validasiStatus = (body = {}) => {
  if (!STATUS_PESANAN.includes(body.status)) throw new AppError(422, 'Status pesanan tidak dikenal.');
  return body.status;
};

exports.validasiKategori = (body = {}) => {
  const errors = {};
  const nama_kategori = teks(body.nama_kategori);
  cekPanjang(errors, 'nama_kategori', nama_kategori, 'Nama kategori', 3, 50);
  pastikanSah(errors);
  return { nama_kategori };
};

function linkMapsSah(nilai) {
  try {
    const url = new URL(nilai);
    if (url.protocol !== 'https:' || nilai.length > 500) return false;
    if (['maps.app.goo.gl', 'goo.gl'].includes(url.hostname)) return true;
    return /^(www\.|maps\.)?google\.(com|co\.id)$/.test(url.hostname)
      && (url.hostname.startsWith('maps.') || url.pathname.startsWith('/maps'));
  } catch {
    return false;
  }
}

// Koordinat boleh kosong; prakiraan cuaca akan memakai titik pusat Ponorogo
function koordinat(errors, body) {
  const lat = teks(body.latitude);
  const lng = teks(body.longitude);
  if (!lat && !lng) return { latitude: null, longitude: null };
  const angka = /^-?\d+(\.\d+)?$/;
  if (!angka.test(lat) || Math.abs(lat) > 90) errors.latitude = 'Latitude harus angka, contoh -7.798.';
  if (!angka.test(lng) || Math.abs(lng) > 180) errors.longitude = 'Longitude harus angka, contoh 111.632.';
  return { latitude: Number(lat), longitude: Number(lng) };
}

exports.validasiWisata = (body = {}) => {
  const errors = {};
  const data = {
    nama: teks(body.nama),
    kategori_id: bilanganBulat(body.kategori_id),
    deskripsi: teks(body.deskripsi),
    alamat: teks(body.alamat),
    telepon: teks(body.telepon).replace(/[\s-]/g, '') || null,
    jam_buka: teks(body.jam_buka),
    harga_tiket: bilanganBulat(body.harga_tiket),
    link_maps: teks(body.link_maps),
    unggulan: ['1', 'true', 'on'].includes(String(body.unggulan)) ? 1 : 0,
    ...koordinat(errors, body),
  };
  cekPanjang(errors, 'nama', data.nama, 'Nama wisata', 3, 120);
  if (!data.kategori_id) errors.kategori_id = 'Pilih kategori.';
  cekPanjang(errors, 'deskripsi', data.deskripsi, 'Deskripsi', 20, 5000);
  cekPanjang(errors, 'alamat', data.alamat, 'Alamat', 5, 255);
  if (data.telepon && !/^\+?\d{6,15}$/.test(data.telepon)) errors.telepon = 'Nomor telepon hanya boleh berisi angka.';
  cekPanjang(errors, 'jam_buka', data.jam_buka, 'Jam buka', 3, 100);
  if (!(data.harga_tiket >= 0 && data.harga_tiket <= 10000000)) errors.harga_tiket = 'Harga tiket harus angka 0 sampai 10.000.000.';
  if (!linkMapsSah(data.link_maps)) errors.link_maps = 'Masukkan tautan Google Maps yang diawali https://.';
  pastikanSah(errors);
  return data;
};

exports.validasiId = (nilai) => {
  const id = bilanganBulat(nilai);
  if (!id) throw new AppError(404, 'Data tidak ditemukan.');
  return id;
};
