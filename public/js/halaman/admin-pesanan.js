import { api } from '../api.js';
import { $, METODE, STATUS, html, kosong, muat, rupiah, siapkanHalaman, tanggalPanjang, toast, waktu } from '../ui.js';

await siapkanHalaman({ peran: 'admin' });
const wadah = $('#daftar');

muat(wadah, () => api.get('/admin/pemesanan'), (data) => (data.length
  ? html`
    <table class="tabel">
      <thead><tr><th>Pesanan</th><th>Customer</th><th>Wisata</th><th>Tiket</th><th class="kanan">Total</th><th>Status</th></tr></thead>
      <tbody>
        ${data.map((p) => html`
          <tr>
            <td data-label="Pesanan"><div><a href="/struk.html?kode=${p.kode_pesanan}">${p.kode_pesanan}</a><small>${waktu(p.waktu_pesan)}</small></div></td>
            <td data-label="Customer"><div>${p.nama_customer}<small>${p.email_customer}</small><small>${p.no_hp}</small></div></td>
            <td data-label="Wisata"><div>${p.nama_wisata}<small>Kunjungan ${tanggalPanjang(p.tanggal_kunjungan)}</small></div></td>
            <td data-label="Tiket">${p.jumlah_tiket}</td>
            <td data-label="Total" class="kanan angka"><div>${rupiah(p.total_harga)}<small>${METODE[p.metode_bayar]}</small></div></td>
            <td data-label="Status">
              <select class="pilih-status" data-id="${p.id}" data-semula="${p.status}" aria-label="Status ${p.kode_pesanan}">
                ${Object.entries(STATUS).map(([kode, nama]) => html`<option value="${kode}"${kode === p.status && html` selected`}>${nama}</option>`)}
              </select>
            </td>
          </tr>`)}
      </tbody>
    </table>`
  : kosong('Belum ada pesanan', 'Pesanan dari customer akan muncul di sini.')));

wadah.addEventListener('change', async (e) => {
  const pilihan = e.target;
  pilihan.disabled = true;
  try {
    await api.patch(`/admin/pemesanan/${pilihan.dataset.id}/status`, { status: pilihan.value });
    pilihan.dataset.semula = pilihan.value;
    toast('Status pesanan disimpan.');
  } catch (err) {
    pilihan.value = pilihan.dataset.semula;
    toast(err.message, true);
  } finally {
    pilihan.disabled = false;
  }
});
