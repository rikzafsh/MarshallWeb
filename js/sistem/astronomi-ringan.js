// =============================================================================
// sistem/astronomi-ringan.js - fase Bulan dan bujur Matahari tanpa pustaka
// besar (vendor/persis), untuk halaman yang cukup dengan ketelitian beberapa
// detik sampai menit.
//
//   - Fase Bulan: Jean Meeus, Astronomical Algorithms (ed. 2, 1998), bab 49;
//     galat terhadap ELP/VSOP < 1 menit untuk 1900-2100 (tests/uji-batak.js).
//   - Bujur Matahari: Meeus bab 25 (ketelitian rendah, ±0,01°).
//   - ΔT: polinom Espenak & Meeus (2006), "Five Millennium Canon of Solar
//     Eclipses", NASA TP-2006-214141.
// Semua JD dalam UT kecuali disebut JDE (waktu dinamis).
//
// Butuh: tidak ada. Nama fungsi diberi akhiran "Ringan" agar tidak bertabrakan
// dengan sistem/astronomi.js.
// =============================================================================

const _AR_RAD = Math.PI / 180;
const _arSin = d => Math.sin(d * _AR_RAD);
const _arN360 = x => ((x % 360) + 360) % 360;

// ΔT (detik) untuk tahun desimal y (Espenak & Meeus 2006)
function deltaTRingan(y) {
  if (y < -500 || y >= 2150) { const u = (y - 1820) / 100; return -20 + 32 * u * u; }
  if (y < 500) { const u = y / 100;
    return 10583.6 - 1014.41 * u + 33.78311 * u ** 2 - 5.952053 * u ** 3 - 0.1798452 * u ** 4 + 0.022174192 * u ** 5 + 0.0090316521 * u ** 6; }
  if (y < 1600) { const u = (y - 1000) / 100;
    return 1574.2 - 556.01 * u + 71.23472 * u ** 2 + 0.319781 * u ** 3 - 0.8503463 * u ** 4 - 0.005050998 * u ** 5 + 0.0083572073 * u ** 6; }
  if (y < 1700) { const t = y - 1600; return 120 - 0.9808 * t - 0.01532 * t ** 2 + t ** 3 / 7129; }
  if (y < 1800) { const t = y - 1700; return 8.83 + 0.1603 * t - 0.0059285 * t ** 2 + 0.00013336 * t ** 3 - t ** 4 / 1174000; }
  if (y < 1860) { const t = y - 1800;
    return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3 - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7; }
  if (y < 1900) { const t = y - 1860; return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174; }
  if (y < 1920) { const t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
  if (y < 1941) { const t = y - 1920; return 21.20 + 0.84493 * t - 0.076100 * t ** 2 + 0.0020936 * t ** 3; }
  if (y < 1961) { const t = y - 1950; return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547; }
  if (y < 1986) { const t = y - 1975; return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718; }
  if (y < 2005) { const t = y - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
  if (y < 2050) { const t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t ** 2; }
  return -20 + 32 * ((y - 1820) / 100) ** 2 - 0.5628 * (2150 - y);
}

const _arTahun = jd => 2000 + (jd - 2451545.0) / 365.2425;
function jdeKeUTRingan(jde) { return jde - deltaTRingan(_arTahun(jde)) / 86400; }

// Nomor lunasi k (bulan baru k = 0: 6 Januari 2000) terdekat sebelum JD
function jd2nomorBulanBaruRingan(jd) { return Math.floor((jd - 2451550.09766) / 29.530588861); }

// Koreksi periodik bulan baru (fase 0) dan purnama (fase 0,5), Meeus tabel 49.A
const _AR_KOREKSI = {
  0:   [[-0.40720, 0, 0, 1, 0], [0.17241, 1, 1, 0, 0], [0.01608, 0, 0, 2, 0], [0.01039, 0, 0, 0, 2],
        [0.00739, 1, -1, 1, 0], [-0.00514, 1, 1, 1, 0], [0.00208, 2, 2, 0, 0]],
  0.5: [[-0.40614, 0, 0, 1, 0], [0.17302, 1, 1, 0, 0], [0.01614, 0, 0, 2, 0], [0.01043, 0, 0, 0, 2],
        [0.00734, 1, -1, 1, 0], [-0.00515, 1, 1, 1, 0], [0.00209, 2, 2, 0, 0]],
};
// [koefisien, pangkat E, M, M', F] yang sama untuk kedua fase
const _AR_KOREKSI_BERSAMA = [
  [-0.00111, 0, 0, 1, -2], [-0.00057, 0, 0, 1, 2], [0.00056, 1, 1, 2, 0], [-0.00042, 0, 0, 3, 0],
  [0.00042, 1, 1, 0, 2], [0.00038, 1, 1, 0, -2], [-0.00024, 1, -1, 2, 0], [-0.00007, 0, 2, 1, 0],
  [0.00004, 0, 0, 2, -2], [0.00004, 0, 3, 0, 0], [0.00003, 0, 1, 1, -2], [0.00003, 0, 0, 2, 2],
  [-0.00003, 0, 1, 1, 2], [0.00003, 0, -1, 1, 2], [-0.00002, 0, -1, 1, -2], [-0.00002, 0, 1, 3, 0],
  [0.00002, 0, 0, 4, 0],
];
const _AR_PLANET = [
  [0.000325, 299.77, 0.107408], [0.000165, 251.88, 0.016321], [0.000164, 251.83, 26.651886],
  [0.000126, 349.42, 36.412478], [0.000110, 84.66, 18.206239], [0.000062, 141.74, 53.303771],
  [0.000060, 207.14, 2.453732], [0.000056, 154.84, 7.306860], [0.000047, 34.52, 27.261239],
  [0.000042, 207.19, 0.121824], [0.000040, 291.34, 1.844379], [0.000037, 161.72, 24.198154],
  [0.000035, 239.56, 25.513099], [0.000023, 331.55, 3.592518],
];

// JD (UT) fase Bulan: fase 0 = bulan baru (ijtimak), 0,5 = purnama, untuk lunasi k
function _arFase(k, fase) {
  const kk = k + fase, T = kk / 1236.85;
  const jde = 2451550.09766 + 29.530588861 * kk + 0.00015437 * T ** 2 - 0.000000150 * T ** 3 + 0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T ** 2;
  const M = 2.5534 + 29.10535670 * kk - 0.0000014 * T ** 2 - 0.00000011 * T ** 3;
  const Mb = 201.5643 + 385.81693528 * kk + 0.0107582 * T ** 2 + 0.00001238 * T ** 3 - 0.000000058 * T ** 4;
  const F = 160.7108 + 390.67050284 * kk - 0.0016118 * T ** 2 - 0.00000227 * T ** 3 + 0.000000011 * T ** 4;
  const Om = 124.7746 - 1.56375588 * kk + 0.0020672 * T ** 2 + 0.00000215 * T ** 3;
  let koreksi = -0.00017 * _arSin(Om);
  for (const [c, e, m, mb, f] of [..._AR_KOREKSI[fase], ..._AR_KOREKSI_BERSAMA]) {
    koreksi += c * E ** e * _arSin(m * M + mb * Mb + f * F);
  }
  _AR_PLANET.forEach(([c, a, b], i) => { koreksi += c * _arSin(a + b * kk - (i === 0 ? 0.009173 * T ** 2 : 0)); });
  return jdeKeUTRingan(jde + koreksi);
}

function jdBulanBaruRingan(k) { return _arFase(k, 0); }
function jdPurnamaRingan(k) { return _arFase(k, 0.5); }

// Bujur ekliptika tampak Matahari (derajat), Meeus bab 25 ketelitian rendah
function bujurMatahariRingan(jdUT) {
  const jde = jdUT + deltaTRingan(_arTahun(jdUT)) / 86400;
  const T = (jde - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T ** 2;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T ** 2;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T ** 2) * _arSin(M)
    + (0.019993 - 0.000101 * T) * _arSin(2 * M) + 0.000289 * _arSin(3 * M);
  const om = 125.04 - 1934.136 * T;
  return _arN360(L0 + C - 0.00569 - 0.00478 * _arSin(om));
}