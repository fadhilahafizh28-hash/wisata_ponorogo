const crypto = require('crypto');
const pemesanan = require('../models/pemesanan.model');
const wisataService = require('./wisata.service');
const AppError = require('../utils/AppError');
const { tanggalWib } = require('../utils/tanggal');

const buatKode = () => `WPO-${tanggalWib().replaceAll('-', '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

exports.buat = async (customerId, data) => {
  const wisata = await wisataService.ambil(data.wisata_id);
  const pesanan = {
    ...data,
    customer_id: customerId,
    // Total selalu dihitung server dari harga di database, bukan dari angka kiriman browser
    total_harga: wisata.harga_tiket * data.jumlah_tiket,
    // Simulasi: cash dibayar di loket, metode lain langsung dianggap lunas
    status: data.metode_bayar === 'cash' ? 'menunggu' : 'lunas',
  };
  for (let percobaan = 1; ; percobaan += 1) {
    pesanan.kode_pesanan = buatKode();
    try {
      await pemesanan.buat(pesanan);
      return pemesanan.byKode(pesanan.kode_pesanan);
    } catch (err) {
      if (err.code !== 'ER_DUP_ENTRY' || percobaan === 5) throw err; // kode kembar: coba kode lain
    }
  }
};

// Customer boleh mengubah atau membatalkan sampai sehari sebelum tanggal kunjungan
const bisaDiubah = (p) => p.status !== 'dibatalkan' && p.tanggal_kunjungan > tanggalWib();

exports.milikCustomer = async (customerId) =>
  (await pemesanan.milikCustomer(customerId)).map((p) => ({ ...p, bisa_diubah: bisaDiubah(p) }));

async function ambilUntukDiubah(kode, customerId) {
  const data = await pemesanan.byKode(kode);
  if (!data || data.customer_id !== customerId) throw new AppError(404, 'Pesanan tidak ditemukan.');
  if (data.status === 'dibatalkan') throw new AppError(409, 'Pesanan ini sudah dibatalkan.');
  if (!bisaDiubah(data)) throw new AppError(409, 'Pesanan hanya bisa diubah atau dibatalkan sampai sehari sebelum kunjungan.');
  return data;
}

exports.ubah = async (kode, customerId, data) => {
  const lama = await ambilUntukDiubah(kode, customerId);
  if (lama.status === 'lunas' && data.jumlah_tiket !== lama.jumlah_tiket) {
    throw new AppError(422, 'Periksa kembali data yang diisi.', {
      jumlah_tiket: 'Pesanan sudah lunas, jumlah tiket tidak bisa diubah.',
    });
  }
  // Harga per tiket mengikuti harga saat memesan, walau admin sudah menggantinya
  const hargaTiket = lama.total_harga / lama.jumlah_tiket;
  const berubah = await pemesanan.ubah(lama.id, lama.status, { ...data, total_harga: hargaTiket * data.jumlah_tiket });
  if (!berubah) throw new AppError(409, 'Status pesanan baru saja berubah. Muat ulang halaman, lalu coba lagi.');
  return pemesanan.byKode(kode);
};

exports.batalkan = async (kode, customerId) => {
  const data = await ambilUntukDiubah(kode, customerId);
  await pemesanan.ubahStatus(data.id, 'dibatalkan');
  return pemesanan.byKode(kode);
};

exports.semua = () => pemesanan.semua();

exports.struk = async (kode, pengguna) => {
  const data = await pemesanan.byKode(kode);
  // Pesanan orang lain dijawab "tidak ditemukan", sama seperti kode yang memang tidak ada
  if (!data || (pengguna.peran !== 'admin' && data.customer_id !== pengguna.id)) {
    throw new AppError(404, 'Pesanan tidak ditemukan.');
  }
  return data;
};

exports.ubahStatus = async (id, status) => {
  if (!(await pemesanan.byId(id))) throw new AppError(404, 'Pesanan tidak ditemukan.');
  await pemesanan.ubahStatus(id, status);
  return pemesanan.byId(id);
};
