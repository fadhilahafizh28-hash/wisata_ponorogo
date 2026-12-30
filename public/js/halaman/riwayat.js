import { api } from '../api.js';
import {
  $, METODE, html, konfirmasi, kosong, muat, pasangFormulir, rupiah, siapkanHalaman, tampilkanGalat,
  tanggalPanjang, teksStatus, toast, waktu,
} from '../ui.js';
import { MAKS_TIKET, tanggalWib, validasiPesanan } from '../validasi.js';

await siapkanHalaman({ peran: 'customer' });

const wadah = $('#riwayat');
const dialog = $('#dialog');
const form = $('#form');
let daftar = [];
let dipilih; // pesanan yang sedang diubah

const tabel = (data) => html`
  <table class="tabel">
    <thead><tr><th>Pesanan</th><th>Wisata</th><th>Kunjungan</th><th>Tiket</th><th class="kanan">Total</th><th>Status</th><th>Aksi</th></tr></thead>
    <tbody>
      ${data.map((p) => html`
        <tr>
          <td data-label="Pesanan"><div><a href="/struk.html?kode=${p.kode_pesanan}">${p.kode_pesanan}</a><small>${waktu(p.waktu_pesan)}</small></div></td>
          <td data-label="Wisata">${p.nama_wisata}</td>
          <td data-label="Kunjungan">${tanggalPanjang(p.tanggal_kunjungan)}</td>
          <td data-label="Tiket">${p.jumlah_tiket}</td>
          <td data-label="Total" class="kanan angka">${rupiah(p.total_harga)}</td>
          <td data-label="Status"><div>${teksStatus(p.status)}<small>${METODE[p.metode_bayar]}</small></div></td>
          <td data-label="Aksi">
            <div class="aksi">
              <a class="tombol kecil garis" href="/struk.html?kode=${p.kode_pesanan}">Struk</a>
              ${p.bisa_diubah && html`
                <button class="tombol kecil garis" type="button" data-aksi="ubah" data-kode="${p.kode_pesanan}">Ubah</button>
                <button class="tombol kecil garis" type="button" data-aksi="batalkan" data-kode="${p.kode_pesanan}">Batalkan</button>`}
            </div>
          </td>
        </tr>`)}
    </tbody>
  </table>
  <p class="petunjuk">Pesanan bisa diubah atau dibatalkan sampai sehari sebelum tanggal kunjungan.</p>`;

const segarkan = () => muat(wadah, () => api.get('/pemesanan'), (data) => {
  daftar = data;
  return data.length
    ? tabel(data)
    : kosong('Belum ada pesanan', 'Pilih tempat wisata, lalu pesan tiket pertamamu.', html`<a class="tombol" href="/wisata.html">Cari wisata</a>`);
});

function hitungTotal() {
  const jumlah = Math.min(Math.max(Math.trunc(Number(form.jumlah_tiket.value)) || 0, 0), MAKS_TIKET);
  $('#total').textContent = rupiah(jumlah * (dipilih.total_harga / dipilih.jumlah_tiket));
}

function bukaForm(pesanan) {
  dipilih = pesanan;
  tampilkanGalat(form);
  ['nama_pemesan', 'no_hp', 'tanggal_kunjungan', 'jumlah_tiket'].forEach((k) => { form[k].value = pesanan[k]; });
  form.tanggal_kunjungan.min = tanggalWib();
  form.tanggal_kunjungan.max = tanggalWib(365);
  const lunas = pesanan.status === 'lunas';
  form.jumlah_tiket.readOnly = lunas;
  $('#petunjuk-jumlah').hidden = !lunas;
  hitungTotal();
  dialog.showModal();
}

async function batalkan(pesanan) {
  const setuju = await konfirmasi(
    'Batalkan pesanan ini?',
    `${pesanan.jumlah_tiket} tiket ${pesanan.nama_wisata} untuk ${tanggalPanjang(pesanan.tanggal_kunjungan)}. Pesanan yang dibatalkan tidak bisa diaktifkan lagi.`,
    'Batalkan pesanan',
    'Kembali',
  );
  if (!setuju) return;
  try {
    await api.patch(`/pemesanan/${pesanan.kode_pesanan}/batalkan`);
    toast('Pesanan dibatalkan.');
  } catch (err) {
    toast(err.message, true);
  }
  segarkan();
}

wadah.addEventListener('click', (e) => {
  const tombol = e.target.closest('[data-aksi]');
  if (!tombol) return;
  const pesanan = daftar.find((p) => p.kode_pesanan === tombol.dataset.kode);
  if (tombol.dataset.aksi === 'ubah') bukaForm(pesanan);
  else batalkan(pesanan);
});
form.jumlah_tiket.addEventListener('input', hitungTotal);
$('#tutup').addEventListener('click', () => dialog.close());

pasangFormulir(form, {
  validasi: validasiPesanan,
  teksProses: 'Menyimpan...',
  kirim: async (data) => {
    await api.put(`/pemesanan/${dipilih.kode_pesanan}`, data);
    dialog.close();
    toast('Perubahan pesanan disimpan.');
    segarkan();
  },
});

segarkan();
