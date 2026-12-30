import { api } from '../api.js';
import { $, html, isi, kartuWisata, kosong, muat, siapkanHalaman } from '../ui.js';

siapkanHalaman();

muat($('#unggulan'), () => api.get('/wisata?unggulan=1'), (data) => (data.length
  ? data.map(kartuWisata)
  : kosong('Belum ada wisata unggulan', 'Lihat semua tempat wisata yang tersedia.', html`<a class="tombol" href="/wisata.html">Lihat semua wisata</a>`)));

// Tombol kategori hanya pelengkap: bila gagal dimuat, pencarian tetap bisa dipakai
api.get('/kategori')
  .then((data) => isi($('#kategori'), data.map((k) => html`<a class="pil" href="/wisata.html?kategori=${k.id}">${k.nama_kategori}</a>`)))
  .catch(() => {});
