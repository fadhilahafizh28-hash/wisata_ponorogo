// Validasi sisi client: memberi umpan balik cepat.
// Aturan yang sama diperiksa ulang di server (server/validators/index.js).
const hpSah = (v) => /^(\+62|62|0)8\d{7,11}$/.test(v.replace(/[\s-]/g, ''));
const emailSah = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export const MAKS_TIKET = 50;
// Tanggal hari ini (WIB), format YYYY-MM-DD
export const tanggalWib = (tambahHari = 0) =>
  new Date(Date.now() + 7 * 3600e3 + tambahHari * 86400e3).toISOString().slice(0, 10);

// Membuang entri yang tidak bermasalah
const saring = (errors) => Object.fromEntries(Object.entries(errors).filter(([, pesan]) => pesan));

export const validasiDaftar = (d) => saring({
  nama: d.nama.trim().length < 3 && 'Nama minimal 3 karakter.',
  email: !emailSah(d.email) && 'Masukkan alamat email yang benar.',
  no_hp: !hpSah(d.no_hp) && 'Masukkan nomor HP yang benar, contoh 081234567890.',
  password: d.password.length < 8 && 'Password minimal 8 karakter.',
  ulangi: d.ulangi !== d.password && 'Password tidak sama.',
});

export const validasiLogin = (field, label) => (d) => saring({
  [field]: !d[field].trim() && `${label} wajib diisi.`,
  password: !d.password && 'Password wajib diisi.',
});

export const validasiPesanan = (d) => saring({
  nama_pemesan: d.nama_pemesan.trim().length < 3 && 'Nama pemesan minimal 3 karakter.',
  no_hp: !hpSah(d.no_hp) && 'Masukkan nomor HP yang benar, contoh 081234567890.',
  tanggal_kunjungan: (!d.tanggal_kunjungan && 'Pilih tanggal kunjungan.')
    || (d.tanggal_kunjungan < tanggalWib() && 'Tanggal kunjungan sudah lewat.')
    || (d.tanggal_kunjungan > tanggalWib(365) && 'Tanggal kunjungan maksimal satu tahun dari sekarang.'),
  jumlah_tiket: !(/^\d+$/.test(d.jumlah_tiket) && d.jumlah_tiket >= 1 && d.jumlah_tiket <= MAKS_TIKET)
    && `Jumlah tiket 1 sampai ${MAKS_TIKET}.`,
});

export const validasiKategori = (d) => saring({
  nama_kategori: d.nama_kategori.trim().length < 3 && 'Nama kategori minimal 3 karakter.',
});

export const validasiWisata = (d) => saring({
  nama: d.nama.trim().length < 3 && 'Nama wisata minimal 3 karakter.',
  kategori_id: !d.kategori_id && 'Pilih kategori.',
  deskripsi: d.deskripsi.trim().length < 20 && 'Deskripsi minimal 20 karakter.',
  alamat: d.alamat.trim().length < 5 && 'Alamat minimal 5 karakter.',
  telepon: d.telepon.trim() && !/^\+?\d{6,15}$/.test(d.telepon.replace(/[\s-]/g, '')) && 'Nomor telepon hanya boleh berisi angka.',
  jam_buka: d.jam_buka.trim().length < 3 && 'Jam buka wajib diisi.',
  harga_tiket: !/^\d+$/.test(d.harga_tiket.trim()) && 'Harga tiket harus angka. Isi 0 bila gratis.',
  link_maps: !d.link_maps.trim().startsWith('https://') && 'Masukkan tautan Google Maps yang diawali https://.',
  foto: (d.foto.size > 2 * 1024 * 1024 && 'Ukuran foto maksimal 2 MB.')
    || (d.foto.size > 0 && !['image/jpeg', 'image/png', 'image/webp'].includes(d.foto.type) && 'Foto harus berupa JPG, PNG, atau WebP.'),
});
