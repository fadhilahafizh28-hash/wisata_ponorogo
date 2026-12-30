// Satu pintu untuk semua permintaan ke server
export class ApiError extends Error {
  constructor(pesan, status = 0, errors = {}) {
    super(pesan);
    this.status = status;
    this.errors = errors;
  }
}

async function minta(method, url, body) {
  const opsi = { method, signal: AbortSignal.timeout(15000) };
  if (body instanceof FormData) {
    opsi.body = body;
  } else if (body) {
    opsi.headers = { 'Content-Type': 'application/json' };
    opsi.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`/api${url}`, opsi);
  } catch (err) {
    throw new ApiError(err.name === 'TimeoutError'
      ? 'Server terlalu lama menjawab. Coba lagi.'
      : 'Tidak bisa terhubung ke server. Periksa koneksi internet, lalu coba lagi.');
  }
  if (res.status === 204) return null;
  const isi = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(isi.pesan || 'Terjadi gangguan di server. Coba lagi.', res.status, isi.errors);
  return isi.data;
}

export const api = {
  get: (url) => minta('GET', url),
  post: (url, body) => minta('POST', url, body),
  put: (url, body) => minta('PUT', url, body),
  patch: (url, body) => minta('PATCH', url, body),
  hapus: (url) => minta('DELETE', url),
};
