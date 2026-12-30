import { api } from '../api.js';
import { $, pasangFormulir, siapkanHalaman, tujuanLanjut } from '../ui.js';
import { validasiLogin } from '../validasi.js';

siapkanHalaman();

pasangFormulir($('#form'), {
  validasi: validasiLogin('username', 'Username'),
  teksProses: 'Memeriksa akun...',
  kirim: async (data) => {
    await api.post('/auth/admin/login', data);
    window.location.assign(tujuanLanjut('/admin/wisata.html'));
  },
});
