import { pasangCrud, tombolAksi } from '../admin-crud.js';
import { api } from '../api.js';
import { fotoWisata, hargaTiket, html, isi, siapkanHalaman } from '../ui.js';
import { validasiWisata } from '../validasi.js';

await siapkanHalaman({ peran: 'admin' });

const KOLOM_TEKS = ['nama', 'deskripsi', 'alamat', 'telepon', 'jam_buka', 'harga_tiket', 'link_maps', 'latitude', 'longitude'];

pasangCrud({
  url: '/admin/wisata',
  benda: 'wisata',
  namaData: (w) => w.nama,
  validasi: validasiWisata,
  isiForm: async (form, w) => {
    const kategori = await api.get('/kategori');
    isi(form.kategori_id, [
      html`<option value="">Pilih kategori</option>`,
      ...kategori.map((k) => html`<option value="${k.id}">${k.nama_kategori}</option>`),
    ]);
    if (!w) return;
    KOLOM_TEKS.forEach((k) => { form[k].value = w[k] ?? ''; });
    form.kategori_id.value = w.kategori_id;
    form.unggulan.checked = Boolean(w.unggulan);
  },
  // FormData (multipart) karena ada unggahan foto
  siapkanKirim: (form) => {
    const body = new FormData(form);
    if (!body.get('foto').size) body.delete('foto');
    return body;
  },
  tabel: (data, terhapus) => html`
    <table class="tabel">
      <thead><tr><th>Foto</th><th>Wisata</th><th>Kategori</th><th class="kanan">Harga tiket</th><th>Unggulan</th><th>Aksi</th></tr></thead>
      <tbody>
        ${data.map((w) => html`
          <tr>
            <td data-label="Foto"><img src="${fotoWisata(w)}" alt=""></td>
            <td data-label="Wisata"><div>${w.nama}<small>${w.alamat}</small></div></td>
            <td data-label="Kategori">${w.nama_kategori}</td>
            <td data-label="Harga tiket" class="kanan angka">${hargaTiket(w.harga_tiket)}</td>
            <td data-label="Unggulan">${w.unggulan ? 'Ya' : 'Tidak'}</td>
            <td data-label="Aksi">${tombolAksi(w.id, terhapus)}</td>
          </tr>`)}
      </tbody>
    </table>`,
});
