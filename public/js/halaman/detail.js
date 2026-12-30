import { api } from '../api.js';
import { $, altFoto, fotoWisata, hargaTiket, html, muat, param, siapkanHalaman, tanggalHari } from '../ui.js';

siapkanHalaman();

const id = encodeURIComponent(param('id') || '0');

const tampilan = (w) => html`
  <div class="judul-detail"><h1>${w.nama}</h1><span class="label">${w.nama_kategori}</span></div>
  <div class="detail">
    <img class="detail-foto" src="${fotoWisata(w)}" alt="${altFoto(w)}" width="945" height="633">
    <aside class="panel">
      <h2>Informasi pengunjung</h2>
      <dl class="info">
        <dt>Alamat</dt><dd>${w.alamat}</dd>
        <dt>Telepon</dt><dd>${w.telepon ? html`<a href="tel:${w.telepon}">${w.telepon}</a>` : 'Belum tersedia'}</dd>
        <dt>Jam buka</dt><dd>${w.jam_buka}</dd>
        <dt>Harga tiket</dt><dd class="harga">${hargaTiket(w.harga_tiket)}</dd>
      </dl>
      <div class="aksi">
        <a class="tombol" href="/pesan.html?wisata=${w.id}">Pesan tiket</a>
        <a class="tombol garis" href="${w.link_maps}" target="_blank" rel="noopener">Buka di Google Maps</a>
      </div>
    </aside>
  </div>
  <section class="bagian"><h2>Tentang tempat ini</h2><p class="paragraf">${w.deskripsi}</p></section>
  <section class="bagian"><h2>Prakiraan cuaca</h2><div id="cuaca"></div></section>`;

const tampilanCuaca = (hari) => html`
  <ul class="cuaca">
    ${hari.map((h) => html`
      <li>
        <span>${tanggalHari(h.tanggal)}</span>
        <strong>${h.suhu_min}-${h.suhu_maks}°C</strong>
        <span>${h.keterangan}</span>
        ${h.peluang_hujan !== null && html`<span class="hujan redup">Peluang hujan ${h.peluang_hujan}%</span>`}
      </li>`)}
  </ul>
  <p class="petunjuk">Data cuaca dari <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>.</p>`;

// `muat` bisa berhasil belakangan lewat tombol "Coba lagi", jadi cuaca dimuat saat wadahnya muncul
new MutationObserver(() => {
  const wadah = $('#cuaca');
  if (wadah && !wadah.hasChildNodes()) muat(wadah, () => api.get(`/wisata/${id}/cuaca`), tampilanCuaca);
}).observe($('#detail'), { childList: true });

muat($('#detail'), () => api.get(`/wisata/${id}`), (w) => {
  document.title = `${w.nama} | Wisata Ponorogo`;
  return tampilan(w);
});
