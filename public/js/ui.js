// Fungsi tampilan yang dipakai bersama oleh semua halaman
import { api } from './api.js';

/* ---------- Template HTML yang aman dari XSS ---------- */
class Html {
  constructor(teks) { this.teks = teks; }
  toString() { return this.teks; }
}
const KARAKTER = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function keHtml(nilai) {
  if (nilai instanceof Html) return nilai.teks;
  if (Array.isArray(nilai)) return nilai.map(keHtml).join('');
  if (nilai === null || nilai === undefined || nilai === false) return '';
  return String(nilai).replace(/[&<>"']/g, (k) => KARAKTER[k]);
}
// Pemakaian: html`<p>${data}</p>`. Semua ${...} otomatis di-escape.
export const html = (potongan, ...nilai) =>
  new Html(potongan.reduce((hasil, p, i) => hasil + p + (i < nilai.length ? keHtml(nilai[i]) : ''), ''));

export const $ = (selektor, induk = document) => induk.querySelector(selektor);
export const isi = (el, konten) => { el.innerHTML = keHtml(konten); };

/* ---------- Format ---------- */
export const rupiah = (n) => `Rp${Number(n).toLocaleString('id-ID')}`;
export const hargaTiket = (n) => (Number(n) === 0 ? 'Gratis' : rupiah(n));
const keTanggal = (teks) => new Date(`${teks.slice(0, 10)}T00:00:00`);
export const tanggalPanjang = (teks) =>
  keTanggal(teks).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
export const tanggalHari = (teks) =>
  keTanggal(teks).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
export const waktu = (teks) => `${tanggalPanjang(teks)}, ${teks.slice(11, 16).replace(':', '.')} WIB`;

export const METODE = { qris: 'QRIS', transfer: 'Transfer bank', ewallet: 'E-wallet', cash: 'Cash di loket' };
export const STATUS = { menunggu: 'Menunggu pembayaran', lunas: 'Lunas', dibatalkan: 'Dibatalkan' };
export const teksStatus = (s) => html`<span class="status status-${s}">${STATUS[s]}</span>`;

export function fotoWisata(w) {
  if (w.foto) return w.foto;
  const bawaan = { alam: 'alam', budaya: 'budaya', buatan: 'buatan' }[w.nama_kategori?.toLowerCase()] || 'alam';
  return `/img/${bawaan}.svg`;
}
export const altFoto = (w) => (w.foto ? w.nama : `Ilustrasi, foto ${w.nama} belum tersedia`);

export const kartuWisata = (w) => html`
  <article class="kartu">
    <img src="${fotoWisata(w)}" alt="${altFoto(w)}" loading="lazy" width="600" height="400">
    <h3><a href="/detail.html?id=${w.id}">${w.nama}</a></h3>
    <p class="redup">${w.alamat}</p>
    <p class="kartu-bawah"><span>${w.nama_kategori}</span><span class="harga">${hargaTiket(w.harga_tiket)}</span></p>
  </article>`;

/* ---------- Keadaan memuat, kosong, dan gagal ---------- */
export const kosong = (judul, teks, tombol) => html`
  <div class="keadaan"><h3>${judul}</h3><p>${teks}</p>${tombol}</div>`;

// Menampilkan "memuat", lalu hasil render, atau pesan gagal dengan tombol coba lagi
export async function muat(wadah, ambil, render) {
  isi(wadah, html`<div class="memuat" role="status">Memuat data...</div>`);
  try {
    isi(wadah, render(await ambil()));
    return true;
  } catch (err) {
    const bisaDiulang = !err.status || err.status >= 500;
    isi(wadah, html`
      <div class="keadaan gagal" role="alert">
        <h3>${bisaDiulang ? 'Data gagal dimuat' : 'Tidak bisa ditampilkan'}</h3>
        <p>${err.message}</p>
        ${bisaDiulang && html`<button class="tombol garis" type="button" data-ulang>Coba lagi</button>`}
      </div>`);
    $('[data-ulang]', wadah)?.addEventListener('click', () => muat(wadah, ambil, render));
    return false;
  }
}

let penghitungToast;
export function toast(pesan, gagal = false) {
  $('.toast')?.remove();
  clearTimeout(penghitungToast);
  const el = document.createElement('div');
  el.className = `toast${gagal ? ' gagal' : ''}`;
  el.setAttribute('role', gagal ? 'alert' : 'status');
  el.textContent = pesan;
  document.body.append(el);
  penghitungToast = setTimeout(() => el.remove(), 4000);
}

// Dialog konfirmasi. Menghasilkan true bila pengguna menyetujui.
export function konfirmasi(judul, teks, labelYa, labelTidak = 'Batal') {
  const dialog = document.createElement('dialog');
  dialog.className = 'kecil';
  isi(dialog, html`
    <h2>${judul}</h2><p>${teks}</p>
    <form method="dialog" class="aksi">
      <button class="tombol" value="ya">${labelYa}</button>
      <button class="tombol garis" value="batal">${labelTidak}</button>
    </form>`);
  document.body.append(dialog);
  dialog.showModal();
  return new Promise((selesai) => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      selesai(dialog.returnValue === 'ya');
    });
  });
}

/* ---------- Formulir ---------- */
export function tampilkanGalat(form, errors = {}, pesan = '') {
  form.querySelectorAll('[data-galat]').forEach((el) => {
    const nama = el.dataset.galat;
    el.textContent = errors[nama] || '';
    form.querySelectorAll(`[name="${nama}"]`).forEach((input) => input.setAttribute('aria-invalid', String(Boolean(errors[nama]))));
  });
  const kotak = $('.pesan-form', form);
  if (kotak) kotak.textContent = pesan;
  $('[aria-invalid="true"]', form)?.focus();
}

// Mengunci tombol dan mengganti teksnya selama proses berjalan
export async function denganTombol(tombol, teksProses, proses) {
  const semula = tombol.textContent;
  tombol.disabled = true;
  tombol.textContent = teksProses;
  try {
    return await proses();
  } finally {
    tombol.disabled = false;
    tombol.textContent = semula;
  }
}

// Alur umum formulir: validasi client -> kirim -> tampilkan error dari server
export function pasangFormulir(form, { validasi, kirim, teksProses = 'Memproses...' }) {
  form.noValidate = true;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const errors = validasi(data);
    tampilkanGalat(form, errors);
    if (Object.keys(errors).length) return;
    try {
      await denganTombol($('[type="submit"]', form), teksProses, () => kirim(data));
    } catch (err) {
      tampilkanGalat(form, err.errors, err.message);
    }
  });
}

/* ---------- Sesi, header, dan footer ---------- */
export const param = (nama) => new URLSearchParams(window.location.search).get(nama);

// Tujuan setelah login. Hanya alamat di situs ini yang diterima.
export function tujuanLanjut(bawaan) {
  const url = new URL(param('lanjut') || bawaan, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : bawaan;
}

export function keLogin(admin = false) {
  const lanjut = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.replace(`${admin ? '/admin/login.html' : '/login.html'}?lanjut=${lanjut}`);
}

const MENU_UMUM = [['/', 'Beranda'], ['/wisata.html', 'Wisata'], ['/tentang.html', 'Tentang']];
const MENU_ADMIN = [['/admin/wisata.html', 'Kelola wisata'], ['/admin/kategori.html', 'Kategori'], ['/admin/pesanan.html', 'Pesanan']];

function pasangHeader(pengguna) {
  const adminArea = window.location.pathname.startsWith('/admin/');
  let menu = adminArea && pengguna?.peran === 'admin' ? [...MENU_ADMIN, ['/', 'Lihat situs']] : [...MENU_UMUM];
  if (!adminArea) {
    if (!pengguna) menu.push(['/login.html', 'Masuk'], ['/daftar.html', 'Daftar']);
    else if (pengguna.peran === 'admin') menu.push(['/admin/wisata.html', 'Halaman admin']);
    else menu.push(['/riwayat.html', 'Riwayat pesanan']);
  }
  const kini = window.location.pathname === '/index.html' ? '/' : window.location.pathname;
  const header = $('#header');
  isi(header, html`
    <div class="wadah">
      <a class="merek" href="/"><img src="/img/logo.svg" alt="">Wisata Ponorogo</a>
      <button class="tombol-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
      <nav class="menu" id="menu" aria-label="Menu utama">
        ${menu.map(([url, nama]) => html`<a href="${url}"${kini === url && html` aria-current="page"`}>${nama}</a>`)}
        ${pengguna && html`<button type="button" id="keluar">Keluar</button>`}
      </nav>
    </div>`);

  const tombolMenu = $('.tombol-menu', header);
  tombolMenu.addEventListener('click', () => {
    tombolMenu.setAttribute('aria-expanded', String($('#menu').classList.toggle('buka')));
  });
  $('#keluar')?.addEventListener('click', async () => {
    try {
      await api.post('/auth/logout');
      window.location.assign(pengguna.peran === 'admin' ? '/admin/login.html' : '/');
    } catch (err) {
      toast(err.message, true);
    }
  });
}

// Dipanggil sekali di setiap halaman. `peran` membatasi siapa yang boleh membuka halaman.
export async function siapkanHalaman({ peran } = {}) {
  isi($('#footer'), html`<div class="wadah">Wisata Ponorogo. Pembayaran di situs ini hanya simulasi.</div>`);
  let pengguna = null;
  let galat;
  try {
    pengguna = await api.get('/auth/saya');
  } catch (err) {
    galat = err;
  }
  pasangHeader(pengguna);
  if (!peran || pengguna?.peran === peran) return pengguna;

  if (galat || pengguna) {
    // Server bermasalah, atau login dengan peran yang berbeda
    isi($('main'), html`<div class="wadah halaman">${galat
      ? kosong('Halaman gagal dimuat', galat.message, html`<a class="tombol" href="">Coba lagi</a>`)
      : kosong(`Halaman ini khusus ${peran}`, `Keluar dulu, lalu masuk dengan akun ${peran}.`)}</div>`);
  } else {
    keLogin(peran === 'admin');
  }
  return new Promise(() => {}); // menghentikan skrip halaman
}
