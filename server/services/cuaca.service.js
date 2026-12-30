// External API: prakiraan cuaca dari Open-Meteo (https://open-meteo.com)
const env = require('../config/env');
const AppError = require('../utils/AppError');

const PUSAT_PONOROGO = { latitude: -7.8714, longitude: 111.4626 };
const UMUR_CACHE = 30 * 60 * 1000;
const cache = new Map();

// Kode cuaca WMO
function keterangan(kode) {
  if (kode === 0) return 'Cerah';
  if (kode <= 2) return 'Cerah berawan';
  if (kode === 3) return 'Berawan';
  if (kode <= 48) return 'Berkabut';
  if (kode <= 57) return 'Gerimis';
  if (kode <= 67) return 'Hujan';
  if (kode <= 77) return 'Salju';
  if (kode <= 82) return 'Hujan lokal';
  if (kode <= 86) return 'Salju';
  return 'Hujan petir';
}

exports.prakiraan = async (wisata) => {
  const latitude = wisata.latitude ?? PUSAT_PONOROGO.latitude;
  const longitude = wisata.longitude ?? PUSAT_PONOROGO.longitude;
  const kunci = `${latitude},${longitude}`;
  const tersimpan = cache.get(kunci);
  if (tersimpan && Date.now() - tersimpan.waktu < UMUR_CACHE) return tersimpan.data;

  const url = new URL(env.cuacaApiUrl);
  url.search = new URLSearchParams({
    latitude,
    longitude,
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'Asia/Jakarta',
    forecast_days: 5,
  });

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Open-Meteo menjawab ${res.status}`);
    const { daily } = await res.json();
    const data = daily.time.map((tanggal, i) => ({
      tanggal,
      keterangan: keterangan(daily.weather_code[i]),
      suhu_maks: Math.round(daily.temperature_2m_max[i]),
      suhu_min: Math.round(daily.temperature_2m_min[i]),
      peluang_hujan: daily.precipitation_probability_max[i],
    }));
    cache.set(kunci, { waktu: Date.now(), data });
    return data;
  } catch (err) {
    console.error('Gagal mengambil cuaca:', err.message);
    throw new AppError(502, 'Prakiraan cuaca sedang tidak tersedia.');
  }
};
