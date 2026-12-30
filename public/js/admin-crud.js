// Alur bersama halaman admin: tab aktif/terhapus, tambah, ubah, hapus, pulihkan
import { api } from './api.js';
import { $, html, konfirmasi, kosong, muat, pasangFormulir, tampilkanGalat, toast } from './ui.js';

export const tombolAksi = (id, terhapus) => html`
  <div class="aksi">
    ${terhapus
      ? html`<button class="tombol kecil garis" type="button" data-aksi="pulihkan" data-id="${id}">Pulihkan</button>`
      : html`<button class="tombol kecil garis" type="button" data-aksi="ubah" data-id="${id}">Ubah</button>
             <button class="tombol kecil garis" type="button" data-aksi="hapus" data-id="${id}">Hapus</button>`}
  </div>`;

/**
 * @param {string} url        alamat API, contoh '/admin/wisata'
 * @param {string} benda      nama data untuk pesan, contoh 'wisata'
 * @param {Function} namaData mengambil nama dari satu data
 * @param {Function} tabel    merender tabel: (data, terhapus) => html
 * @param {Function} isiForm  mengisi formulir; data null berarti tambah baru
 * @param {Function} validasi validasi client
 * @param {Function} siapkanKirim mengubah isi form menjadi body permintaan
 */
export function pasangCrud({ url, benda, namaData, tabel, isiForm, validasi, siapkanKirim }) {
  const dialog = $('#dialog');
  const form = $('#form');
  let daftar = [];
  let terhapus = false;
  let idUbah = null;

  function segarkan() {
    // Wadah baru setiap kali, supaya jawaban tab lama yang terlambat tidak menimpa tab baru
    const wadah = $('#daftar').cloneNode(false);
    $('#daftar').replaceWith(wadah);
    wadah.addEventListener('click', tanganiAksi);
    const dariTabTerhapus = terhapus;
    return muat(wadah, () => api.get(`${url}?terhapus=${dariTabTerhapus ? 1 : 0}`), (data) => {
      if (wadah.isConnected) daftar = data;
      if (data.length) return tabel(data, dariTabTerhapus);
      return dariTabTerhapus
        ? kosong('Tidak ada data terhapus', `Data ${benda} yang dihapus akan muncul di sini dan bisa dipulihkan.`)
        : kosong(`Belum ada ${benda}`, `Tekan tombol Tambah ${benda} untuk mengisi data pertama.`);
    });
  }

  async function bukaForm(data) {
    form.reset();
    tampilkanGalat(form);
    try {
      await isiForm(form, data);
    } catch (err) {
      toast(err.message, true);
      return;
    }
    idUbah = data?.id ?? null;
    $('#judul-dialog').textContent = data ? `Ubah ${benda}` : `Tambah ${benda}`;
    dialog.showModal();
  }

  async function tanganiAksi(e) {
    const tombol = e.target.closest('[data-aksi]');
    if (!tombol) return;
    const data = daftar.find((d) => d.id === Number(tombol.dataset.id));
    const nama = namaData(data);
    try {
      if (tombol.dataset.aksi === 'ubah') {
        await bukaForm(data);
      } else if (tombol.dataset.aksi === 'hapus') {
        const setuju = await konfirmasi(`Hapus ${nama}?`, 'Data tidak lagi tampil untuk pengunjung. Kamu bisa memulihkannya dari tab Terhapus.', 'Hapus');
        if (!setuju) return;
        await api.hapus(`${url}/${data.id}`);
        toast(`${nama} dihapus.`);
        segarkan();
      } else {
        await api.patch(`${url}/${data.id}/pulihkan`);
        toast(`${nama} dipulihkan.`);
        segarkan();
      }
    } catch (err) {
      toast(err.message, true);
    }
  }

  pasangFormulir(form, {
    validasi,
    teksProses: 'Menyimpan...',
    kirim: async (data) => {
      const body = siapkanKirim(form, data);
      await (idUbah ? api.put(`${url}/${idUbah}`, body) : api.post(url, body));
      dialog.close();
      toast(`Data ${benda} disimpan.`);
      segarkan();
    },
  });

  $('#tambah').addEventListener('click', () => bukaForm(null));
  $('#batal').addEventListener('click', () => dialog.close());
  $('#tab').addEventListener('click', (e) => {
    const tombol = e.target.closest('button');
    if (!tombol) return;
    terhapus = tombol.dataset.terhapus === '1';
    $('#tab').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === tombol)));
    segarkan();
  });
  segarkan();
}
