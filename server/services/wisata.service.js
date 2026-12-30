const wisata = require('../models/wisata.model');
const kategori = require('../models/kategori.model');
const foto = require('./foto.service');
const AppError = require('../utils/AppError');

async function ambil(id, terhapus = false) {
  const data = await wisata.byId(id);
  if (!data || Boolean(data.deleted_at) !== terhapus) throw new AppError(404, 'Tempat wisata tidak ditemukan.');
  return data;
}

async function pastikanKategoriAktif(id) {
  const data = await kategori.byId(id);
  if (!data || data.deleted_at) {
    throw new AppError(422, 'Periksa kembali data yang diisi.', { kategori_id: 'Kategori tidak tersedia.' });
  }
}

exports.daftar = (filter) => wisata.daftar(filter);
exports.ambil = ambil;

exports.buat = async (data, file) => {
  await pastikanKategoriAktif(data.kategori_id);
  const url = file ? await foto.simpan(file) : null;
  return ambil(await wisata.buat({ ...data, foto: url }));
};

exports.ubah = async (id, data, file) => {
  const lama = await ambil(id);
  await pastikanKategoriAktif(data.kategori_id);
  const url = file ? await foto.simpan(file) : lama.foto;
  await wisata.ubah(id, { ...data, foto: url });
  if (file) await foto.hapus(lama.foto);
  return ambil(id);
};

exports.hapus = async (id) => {
  await ambil(id);
  await wisata.hapus(id);
};

exports.pulihkan = async (id) => {
  const data = await ambil(id, true);
  const kat = await kategori.byId(data.kategori_id);
  if (kat.deleted_at) throw new AppError(409, `Pulihkan dulu kategori "${kat.nama_kategori}".`);
  await wisata.pulihkan(id);
};
