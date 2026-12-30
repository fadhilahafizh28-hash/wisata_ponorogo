import { api } from '../api.js';
import { $, pasangFormulir, siapkanHalaman, tujuanLanjut } from '../ui.js';
import { validasiLogin } from '../validasi.js';

siapkanHalaman();
$('#ke-daftar').href += window.location.search;

pasangFormulir($('#form'), {
  validasi: validasiLogin('email', 'Email'),
  teksProses: 'Memeriksa akun...',
  kirim: async (data) => {
    await api.post('/auth/login', data);
    window.location.assign(tujuanLanjut('/wisata.html'));
  },
});
