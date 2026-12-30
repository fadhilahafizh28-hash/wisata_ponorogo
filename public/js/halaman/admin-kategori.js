import { pasangCrud, tombolAksi } from '../admin-crud.js';
import { html, siapkanHalaman } from '../ui.js';
import { validasiKategori } from '../validasi.js';

await siapkanHalaman({ peran: 'admin' });

pasangCrud({
  url: '/admin/kategori',
  benda: 'kategori',
  namaData: (k) => k.nama_kategori,
  validasi: validasiKategori,
  isiForm: (form, k) => { form.nama_kategori.value = k?.nama_kategori ?? ''; },
  siapkanKirim: (form, data) => data,
  tabel: (data, terhapus) => html`
    <table class="tabel">
      <thead><tr><th>Nama kategori</th><th>Jumlah wisata</th><th>Aksi</th></tr></thead>
      <tbody>
        ${data.map((k) => html`
          <tr>
            <td data-label="Nama kategori">${k.nama_kategori}</td>
            <td data-label="Jumlah wisata">${k.jumlah_wisata}</td>
            <td data-label="Aksi">${tombolAksi(k.id, terhapus)}</td>
          </tr>`)}
      </tbody>
    </table>`,
});
