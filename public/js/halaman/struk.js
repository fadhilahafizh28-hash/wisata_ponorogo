import { api } from '../api.js';
import {
  $, METODE, STATUS, hargaTiket, html, muat, param, rupiah, siapkanHalaman, tanggalPanjang, waktu, keLogin,
} from '../ui.js';

const pengguna = await siapkanHalaman();
if (!pengguna) keLogin();

const baris = (label, nilai) => html`<div class="baris"><dt>${label}</dt><dd>${nilai}</dd></div>`;
const KEPALA = { lunas: 'Tiket siap dipakai', menunggu: 'Bayar di loket', dibatalkan: 'Pesanan dibatalkan' };

$('#struk').addEventListener('click', (e) => { if (e.target.id === 'cetak') window.print(); });

if (pengguna) {
  muat($('#struk'), () => api.get(`/pemesanan/${encodeURIComponent(param('kode') || '-')}`), (p) => {
    document.title = `Struk ${p.kode_pesanan}`; // menjadi nama file saat disimpan sebagai PDF
    return html`
      <article class="karcis">
        <div class="karcis-atas"><h1>${KEPALA[p.status]}</h1><p class="kode">${p.kode_pesanan}</p></div>
        <div class="karcis-isi">
          <dl>
            ${baris('Wisata', p.nama_wisata)}
            ${baris('Alamat', p.alamat_wisata)}
            ${baris('Tanggal kunjungan', tanggalPanjang(p.tanggal_kunjungan))}
            ${baris('Nama pemesan', p.nama_pemesan)}
            ${baris('Nomor HP', p.no_hp)}
            ${baris('Harga per tiket', hargaTiket(p.total_harga / p.jumlah_tiket))}
            ${baris('Jumlah tiket', p.jumlah_tiket)}
            ${baris('Metode pembayaran', METODE[p.metode_bayar])}
            ${baris('Status', STATUS[p.status])}
            ${baris('Waktu pesan', waktu(p.waktu_pesan))}
            <div class="baris baris-total"><dt>Total</dt><dd>${rupiah(p.total_harga)}</dd></div>
          </dl>
          <p class="petunjuk">Struk simulasi, tidak ada uang yang ditarik.</p>
        </div>
      </article>
      <div class="aksi jangan-cetak">
        <button class="tombol" type="button" id="cetak">Cetak atau simpan PDF</button>
        <a class="tombol garis" href="${pengguna.peran === 'admin' ? '/admin/pesanan.html' : '/riwayat.html'}">Lihat riwayat pesanan</a>
      </div>`;
  });
}
