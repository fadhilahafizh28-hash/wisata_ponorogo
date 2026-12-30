import { api } from '../api.js';
import { $, pasangFormulir, siapkanHalaman, tujuanLanjut } from '../ui.js';
import { validasiDaftar } from '../validasi.js';

siapkanHalaman();
$('#ke-login').href += window.location.search;

pasangFormulir($('#form'), {
  validasi: validasiDaftar,
  teksProses: 'Membuat akun...',
  kirim: async ({ ulangi, ...data }) => {
    await api.post('/auth/daftar', data);
    window.location.assign(tujuanLanjut('/wisata.html'));
  },
});
