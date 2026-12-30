const kategori = require('../models/kategori.model');
const AppError = require('../utils/AppError');

async function ambil(id, terhapus) {
  const data = await kategori.byId(id);
  if (!data || Boolean(data.deleted_at) !== terhapus) throw new AppError(404, 'Kategori tidak ditemukan.');
  return data;
}

async function pastikanNamaUnik(nama, idSendiri) {
  const ada = await kategori.aktifByNama(nama);
  if (ada && ada.id !== idSendiri) {
    throw new AppError(409, 'Nama kategori sudah dipakai.', { nama_kategori: 'Nama kategori sudah dipakai.' });
  }
}

exports.daftar = (terhapus) => kategori.daftar(terhapus);

exports.buat = async (data) => {
  await pastikanNamaUnik(data.nama_kategori);
  return kategori.byId(await kategori.buat(data));
};

exports.ubah = async (id, data) => {
  await ambil(id, false);
  await pastikanNamaUnik(data.nama_kategori, id);
  await kategori.ubah(id, data);
  return kategori.byId(id);
};

exports.hapus = async (id) => {
  await ambil(id, false);
  const jumlah = await kategori.jumlahWisataAktif(id);
  if (jumlah) throw new AppError(409, `Kategori masih dipakai ${jumlah} wisata. Pindahkan dulu wisatanya ke kategori lain.`);
  await kategori.hapus(id);
};

exports.pulihkan = async (id) => {
  const data = await ambil(id, true);
  await pastikanNamaUnik(data.nama_kategori, id);
  await kategori.pulihkan(id);
};
