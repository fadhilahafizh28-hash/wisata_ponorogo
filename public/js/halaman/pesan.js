import { api } from '../api.js';
import {
  $, METODE, denganTombol, html, muat, param, rupiah, siapkanHalaman, tampilkanGalat, tanggalPanjang,
} from '../ui.js';
import { MAKS_TIKET, tanggalWib, validasiPesanan } from '../validasi.js';

const pengguna = await siapkanHalaman({ peran: 'customer' });
const wadah = $('#pesan');
let wisata;

const KETERANGAN = {
  qris: 'Simulasi, langsung dianggap lunas.',
  transfer: 'Simulasi, langsung dianggap lunas.',
  ewallet: 'Simulasi, langsung dianggap lunas.',
  cash: 'Bayar saat tiba di loket.',
};

const tampilan = () => html`
  <form class="formulir" id="form" novalidate>
    <p class="pesan-form" role="alert"></p>
    <fieldset class="formulir" id="langkah-data">
      <div class="isian">
        <label for="tempat">Tempat wisata</label>
        <input id="tempat" value="${wisata.nama}" readonly>
      </div>
      <div class="isian">
        <label for="nama_pemesan">Nama pemesan</label>
        <input id="nama_pemesan" name="nama_pemesan" value="${pengguna.nama}" maxlength="100" autocomplete="name">
        <span class="galat" data-galat="nama_pemesan"></span>
      </div>
      <div class="isian">
        <label for="no_hp">Nomor HP</label>
        <input id="no_hp" name="no_hp" type="tel" value="${pengguna.no_hp}" maxlength="20" autocomplete="tel">
        <span class="galat" data-galat="no_hp"></span>
      </div>
      <div class="isian">
        <label for="tanggal_kunjungan">Tanggal kunjungan</label>
        <input id="tanggal_kunjungan" name="tanggal_kunjungan" type="date" min="${tanggalWib()}" max="${tanggalWib(365)}">
        <span class="petunjuk">Jam buka: ${wisata.jam_buka}</span>
        <span class="galat" data-galat="tanggal_kunjungan"></span>
      </div>
      <div class="isian">
        <label for="jumlah_tiket">Jumlah tiket</label>
        <input id="jumlah_tiket" name="jumlah_tiket" type="number" min="1" max="${MAKS_TIKET}" value="1" inputmode="numeric">
        <span class="galat" data-galat="jumlah_tiket"></span>
      </div>
      <p class="total">Total: <strong data-total></strong></p>
      <button class="tombol" type="submit">Lanjut ke pembayaran</button>
    </fieldset>

    <fieldset class="formulir" id="langkah-bayar" hidden>
      <p id="ringkasan"></p>
      <p class="total">Total: <strong data-total></strong></p>
      <div class="isian">
        <h2 id="judul-metode" tabindex="-1">Metode pembayaran</h2>
        <div class="metode" role="radiogroup" aria-labelledby="judul-metode">
          ${Object.entries(METODE).map(([kode, nama]) => html`
            <label><input type="radio" name="metode_bayar" value="${kode}"><span>${nama}</span><small>${KETERANGAN[kode]}</small></label>`)}
        </div>
        <span class="galat" data-galat="metode_bayar"></span>
      </div>
      <div class="aksi">
        <button class="tombol" type="submit" id="bayar">Buat pesanan</button>
        <button class="tombol garis" type="button" id="kembali">Ubah data</button>
      </div>
    </fieldset>
  </form>`;

function pasang() {
  const form = $('#form');
  const langkahData = $('#langkah-data');
  const langkahBayar = $('#langkah-bayar');
  const pindah = (keBayar) => {
    langkahData.hidden = keBayar;
    langkahBayar.hidden = !keBayar;
  };
  const hitungTotal = () => {
    const jumlah = Math.min(Math.max(Math.trunc(Number(form.jumlah_tiket.value)) || 0, 0), MAKS_TIKET);
    form.querySelectorAll('[data-total]').forEach((el) => { el.textContent = rupiah(jumlah * wisata.harga_tiket); });
  };
  hitungTotal();
  form.jumlah_tiket.addEventListener('input', hitungTotal);
  $('#kembali').addEventListener('click', () => { tampilkanGalat(form); pindah(false); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const errors = validasiPesanan(data);
    tampilkanGalat(form, errors);
    if (Object.keys(errors).length) return;

    if (langkahBayar.hidden) {
      $('#ringkasan').textContent = `${data.jumlah_tiket} tiket ${wisata.nama} untuk ${tanggalPanjang(data.tanggal_kunjungan)}, atas nama ${data.nama_pemesan}.`;
      pindah(true);
      $('#judul-metode').focus();
      return;
    }
    if (!data.metode_bayar) {
      tampilkanGalat(form, { metode_bayar: 'Pilih metode pembayaran.' });
      return;
    }
    try {
      const pesanan = await denganTombol($('#bayar'), 'Memproses pesanan...', () =>
        api.post('/pemesanan', { ...data, wisata_id: wisata.id }));
      window.location.replace(`/struk.html?kode=${pesanan.kode_pesanan}`);
    } catch (err) {
      if (Object.keys(err.errors).some((k) => k !== 'metode_bayar')) pindah(false);
      tampilkanGalat(form, err.errors, err.message);
    }
  });
}

new MutationObserver(() => { if ($('#form')) pasang(); }).observe(wadah, { childList: true });
muat(wadah, async () => { wisata = await api.get(`/wisata/${encodeURIComponent(param('wisata') || '0')}`); }, tampilan);
