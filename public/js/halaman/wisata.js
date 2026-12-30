import { api } from '../api.js';
import { $, html, isi, kartuWisata, kosong, muat, param, siapkanHalaman } from '../ui.js';

siapkanHalaman();

const filter = { cari: param('cari') || '', kategori: param('kategori') || '' };
const form = $('#form-cari');
form.cari.value = filter.cari;
let kategori = [];

function tampilkanKategori() {
  isi($('#kategori'), [{ id: '', nama_kategori: 'Semua' }, ...kategori].map((k) => html`
    <button class="pil" type="button" data-id="${k.id}" aria-pressed="${String(k.id) === filter.kategori}">${k.nama_kategori}</button>`));
}

function tampilkanDaftar() {
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v));
  window.history.replaceState(null, '', query.size ? `?${query}` : window.location.pathname);
  // Wadah baru setiap pencarian, supaya jawaban lama yang terlambat tidak menimpa yang baru
  const wadah = $('#daftar').cloneNode(false);
  $('#daftar').replaceWith(wadah);
  muat(wadah, () => api.get(`/wisata?${query}`), (data) => (data.length
    ? data.map(kartuWisata)
    : kosong('Wisata tidak ditemukan', 'Coba kata kunci lain atau pilih kategori Semua.')));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  filter.cari = form.cari.value.trim();
  tampilkanDaftar();
});
$('#kategori').addEventListener('click', (e) => {
  const tombol = e.target.closest('button');
  if (!tombol) return;
  filter.kategori = tombol.dataset.id;
  tampilkanKategori();
  $(`#kategori [data-id="${filter.kategori}"]`).focus();
  tampilkanDaftar();
});

tampilkanDaftar();
api.get('/kategori').then((data) => { kategori = data; tampilkanKategori(); }).catch(() => {});
