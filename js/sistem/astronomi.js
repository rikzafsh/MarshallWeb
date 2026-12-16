// =============================================================================
// sistem/astronomi.js - pintu proyek ke perhitungan astronomi presisi
//
// Membungkus vendor/persis (PERSIS TIMES JS, MIT: VSOP87D untuk Matahari,
// ELPMPP02 untuk Bulan, nutasi, ΔT) menjadi fungsi bergaya proyek. Halaman dan
// sistem lain hanya memakai fungsi di sini, tidak langsung kelas vendor.
//
// Konvensi waktu:
//   - jdUT        saat astronomis dalam Waktu Universal (JD pecahan);
//   - jdTanggal   tanggal sipil proyek (JD berakhiran .5, lihat inti/tanggal.js);
//   tengah malam setempat = jdTanggal - zona/24 (UT).
// Lokasi: { nama, lintang, bujur, elevasi (m), zona (jam dari UT) }.
//
// Butuh: inti/tanggal.js (jd2midnight), vendor/persis (data, core, services/astro_events)
// =============================================================================

const LOKASI_BAWAAN = Object.freeze({ nama: "Yogyakarta", lintang: -7.7956, bujur: 110.3695, elevasi: 100, zona: 7 });

const _ASTRO_RAD = Math.PI / 180;
const _ASTRO_EPOCH_BULAN_BARU = 2451550.09766;   // bulan baru k = 0 (6 Januari 2000)
const _ASTRO_BULAN_SINODIS = 29.530588861;

let _astroEvents = null;
const _astro = () => (_astroEvents ??= new AstroEvents());
const _n360 = x => ((x % 360) + 360) % 360;
const _n180 = x => { x = _n360(x); return x > 180 ? x - 360 : x; };

// ---- Waktu ----

function jd2deltaT(jdUT) {
  return _astro().dt.deltaT(jdUT);
}

// JD UT tengah malam setempat untuk tanggal sipil
function jdTengahMalamUT(jdTanggal, lokasi = LOKASI_BAWAAN) {
  return jd2midnight(jdTanggal) - lokasi.zona / 24;
}

// Jam setempat (pecahan jam sejak tengah malam tanggal sipilnya)
function jd2jamLokal(jdUT, lokasi = LOKASI_BAWAAN) {
  const lokal = jdUT + lokasi.zona / 24 + 0.5;
  return (lokal - Math.floor(lokal)) * 24;
}

// Tanggal sipil setempat (JD .5) tempat saat jdUT jatuh
function jdUT2tanggal(jdUT, lokasi = LOKASI_BAWAAN) {
  return Math.floor(jdUT + lokasi.zona / 24 - 0.5) + 0.5;
}

// ---- Matahari dan Bulan (bujur ekliptika tampak, derajat) ----

function jd2bujurMatahari(jdUT) {
  return _astro().sunLon(jdUT);
}

function jd2bujurBulan(jdUT) {
  return _astro().moonLon(jdUT);
}

// Elongasi Bulan dari Matahari 0-360 (0 bulan baru, 180 purnama)
function jd2elongasi(jdUT) {
  return _astro().elongation(jdUT);
}

// Nomor bulan baru (k) terdekat sebelum jdUT, perkiraan rata-rata
function jd2nomorBulanBaru(jdUT) {
  return Math.floor((jdUT - _ASTRO_EPOCH_BULAN_BARU) / _ASTRO_BULAN_SINODIS);
}

// Saat bulan baru (ijtimak geosentris) ke-k, JD UT
function jdBulanBaru(k) {
  return _astro().newMoon(k);
}

// Saat purnama sesudah bulan baru ke-k, JD UT
function jdPurnama(k) {
  return _astro().moonPhase(k + 0.5).jd;
}

// ---- Gerhana Bulan (Meeus, Astronomical Algorithms, bab 54) ----
//
// Unsur rata-rata fase ke-x sejak 6-1-2000 (x bulat = bulan baru, x + 0,5 = purnama;
// Meeus 49.1 dst.). F adalah argumen lintang Bulan: F ≡ 0 atau 180 berarti Bulan
// di simpul.
function _unsurFase(x) {
  const T = x / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  return {
    x, T,
    jde: 2451550.09766 + 29.530588861 * x + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4,
    M: 2.5534 + 29.1053567 * x - 0.0000014 * T2 - 0.00000011 * T3,
    Mp: 201.5643 + 385.81693528 * x + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4,
    F: 160.7108 + 390.67050284 * x - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4,
    Om: 124.7746 - 1.56375588 * x + 0.0020672 * T2 + 0.00000215 * T3,
    E: 1 - 0.002516 * T - 0.0000074 * T2,
  };
}

// Jarak rata-rata Matahari dari simpul naik Bulan (derajat, tanpa mod) pada purnama
// sesudah bulan baru ke-k: argumen lintang Bulan F dikurangi 180° (Bulan berseberangan
// dengan Matahari) dan 360° tiap bulan sinodis. Bertambah ±30,67° per bulan; kelipatan
// 180° = Matahari di simpul (musim gerhana).
function jarakSimpulPurnama(k) {
  const u = _unsurFase(k + 0.5);
  return u.F - 180 - 360 * u.x;
}

// Inti Meeus bab 54 untuk fase ke-x (bulan baru: gerhana Matahari, purnama: gerhana
// Bulan): saat puncak (JD UT), gamma, u. null bila Bulan terlalu jauh dari simpul.
function _gerhanaInti(x, matahari) {
  const u0 = _unsurFase(x), r = _ASTRO_RAD, E = u0.E;
  const F = u0.F * r;
  if (Math.abs(Math.sin(F)) > 0.36) return null;
  const M = u0.M * r, Mp = u0.Mp * r, Om = u0.Om * r;
  const F1 = F - 0.02665 * r * Math.sin(Om);
  const A1 = (299.77 + 0.107408 * x - 0.009173 * u0.T * u0.T) * r;
  const sin = Math.sin, cos = Math.cos;

  const jde = u0.jde + (matahari ? -0.4075 * sin(Mp) + 0.1721 * E * sin(M) : -0.4065 * sin(Mp) + 0.1727 * E * sin(M))
    + 0.0161 * sin(2 * Mp) - 0.0097 * sin(2 * F1)
    + 0.0073 * E * sin(Mp - M) - 0.0050 * E * sin(Mp + M) - 0.0023 * sin(Mp - 2 * F1) + 0.0021 * E * sin(2 * M)
    + 0.0012 * sin(Mp + 2 * F1) + 0.0006 * E * sin(2 * Mp + M) - 0.0004 * sin(3 * Mp) - 0.0003 * E * sin(M + 2 * F1)
    + 0.0003 * sin(A1) - 0.0002 * E * sin(M - 2 * F1) - 0.0002 * E * sin(2 * Mp - M) - 0.0002 * sin(Om);

  const P = 0.2070 * E * sin(M) + 0.0024 * E * sin(2 * M) - 0.0392 * sin(Mp) + 0.0116 * sin(2 * Mp)
    - 0.0073 * E * sin(Mp + M) + 0.0067 * E * sin(Mp - M) + 0.0118 * sin(2 * F1);
  const Q = 5.2207 - 0.0048 * E * cos(M) + 0.0020 * E * cos(2 * M) - 0.3299 * cos(Mp)
    - 0.0060 * E * cos(Mp + M) + 0.0041 * E * cos(Mp - M);
  const W = Math.abs(cos(F1));
  const gamma = (P * cos(F1) + Q * sin(F1)) * (1 - 0.0048 * W);
  const u = 0.0059 + 0.0046 * E * cos(M) - 0.0182 * cos(Mp) + 0.0004 * cos(2 * Mp) - 0.0005 * cos(M + Mp);

  // jde dalam TT; ΔT (detik) dihitung pada perkiraan UT
  return { jdUT: jde - jd2deltaT(jde) / 86400, gamma, u, Mp };
}

// Gerhana Bulan pada purnama sesudah bulan baru ke-k, atau null bila tidak ada.
//   { jdUT (puncak), jenis ("total" | "sebagian" | "penumbra"), magnitudoUmbra,
//     magnitudoPenumbra, gamma (jarak terdekat poros bayangan, jari-jari Bumi),
//     setengahDurasi: { penumbra, sebagian, total } (menit; 0 bila tidak ada) }
// Ketelitian saat puncak beberapa menit, magnitudo ±0,005.
function gerhanaBulan(k) {
  const g0 = _gerhanaInti(k + 0.5, false);
  if (!g0) return null;
  const { jdUT, gamma, u, Mp } = g0;
  const g = Math.abs(gamma);
  const magnitudoPenumbra = (1.5573 + u - g) / 0.5450;
  const magnitudoUmbra = (1.0128 - u - g) / 0.5450;
  if (magnitudoPenumbra <= 0) return null;

  const n = 0.5458 + 0.0400 * Math.cos(Mp * _ASTRO_RAD);
  const durasi = a => (a > g ? 60 / n * Math.sqrt(a * a - g * g) : 0);
  return {
    jdUT,
    jenis: magnitudoUmbra >= 1 ? "total" : magnitudoUmbra > 0 ? "sebagian" : "penumbra",
    magnitudoUmbra, magnitudoPenumbra, gamma,
    setengahDurasi: { penumbra: durasi(1.5573 + u), sebagian: durasi(1.0128 - u), total: durasi(0.4678 - u) },
  };
}

// Gerhana Matahari pada bulan baru ke-k (geosentris: ada di suatu tempat di Bumi),
// atau null.
//   { jdUT (puncak), jenis ("total" | "cincin" | "hibrida" | "sebagian"),
//     sentral (poros bayangan mengenai Bumi), magnitudo (hanya gerhana sebagian), gamma }
function gerhanaMatahari(k) {
  const g0 = _gerhanaInti(k, true);
  if (!g0) return null;
  const { jdUT, gamma, u } = g0;
  const g = Math.abs(gamma);
  if (g > 1.5433 + u) return null;
  let jenis, magnitudo = null;
  if (g > 0.9972 + Math.abs(u)) {
    jenis = "sebagian";
    magnitudo = (1.5433 + u - g) / (0.5461 + 2 * u);
  } else if (u < 0) {
    jenis = "total";
  } else if (u > 0.0047) {
    jenis = "cincin";
  } else {
    jenis = u < 0.00464 * Math.sqrt(1 - gamma * gamma) ? "hibrida" : "cincin";
  }
  return { jdUT, jenis, sentral: g < 0.9972, magnitudo, gamma };
}

// ---- Zodiak sideris (ayanāṃśa Lahiri) ----

// Ayanāṃśa Lahiri rata-rata (derajat): 23°15′00,658″ pada 22-9-1956 + presesi umum
function jd2ayanamsa(jdUT) {
  const presesi = T => (5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T * T * T) / 3600;
  const T = (jdUT + jd2deltaT(jdUT) / 86400 - 2451545) / 36525;
  const T0 = (2435553.5 - 2451545) / 36525;
  return 23.245524743 + presesi(T) - presesi(T0);
}

// Bujur tampak dikurangi nutasi supaya sebanding dengan ayanāṃśa rata-rata
const _nutasiBujur = jdUT => _astro().sn.nt.nutationInLongitude(jdUT, jd2deltaT(jdUT));

function jd2bujurSiderisMatahari(jdUT) {
  return _n360(jd2bujurMatahari(jdUT) - _nutasiBujur(jdUT) - jd2ayanamsa(jdUT));
}

// Saat bujur sideris Matahari mencapai sudut (derajat) terdekat sesudah jdUT, JD UT
function saatBujurSiderisMatahari(sudut, jdUT) {
  let jd = jdUT + _n360(sudut - jd2bujurSiderisMatahari(jdUT)) / 0.9856;
  for (let i = 0; i < 4; i++) jd += _n180(sudut - jd2bujurSiderisMatahari(jd)) / 0.9856;
  return jd;
}

function jd2bujurSiderisBulan(jdUT) {
  return _n360(jd2bujurBulan(jdUT) - _nutasiBujur(jdUT) - jd2ayanamsa(jdUT));
}

// ---- Waktu sideris dan asenden (lagna) ----

const _ASTRO_LAJU_SIDERIS = 360.98564736629;   // derajat waktu sideris per hari

// Waktu sideris tampak setempat (derajat)
function jd2waktuSiderisLokal(jdUT, lokasi = LOKASI_BAWAAN) {
  return _astro().sn.localApparentSiderialTime(jdUT, jd2deltaT(jdUT), lokasi.bujur);
}

// Kemiringan ekliptika sejati (derajat)
function jd2kemiringanEkliptika(jdUT) {
  return _astro().sn.nt.trueObliquityOfEcliptic(jdUT, jd2deltaT(jdUT));
}

// Bujur asenden (titik ekliptika di ufuk timur) sideris, derajat
function jd2bujurAsendenSideris(jdUT, lokasi = LOKASI_BAWAAN) {
  const th = jd2waktuSiderisLokal(jdUT, lokasi) * _ASTRO_RAD;
  const eps = jd2kemiringanEkliptika(jdUT) * _ASTRO_RAD;
  const phi = lokasi.lintang * _ASTRO_RAD;
  const asc = Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / _ASTRO_RAD;
  return _n360(asc - _nutasiBujur(jdUT) - jd2ayanamsa(jdUT));
}

// Saat-saat asenden sideris mencapai bujur-bujur target (derajat) dalam satu
// putaran sideris mulai jdAcuan (target pertama boleh sebelum jdAcuan bila
// mundur = true). Dihitung langsung: waktu sideris saat titik ekliptika
// bujur λ terbit adalah α(λ) - arccos(-tan φ tan δ(λ)); kemiringan,
// ayanāṃśa, dan nutasi dianggap tetap sepanjang hari.
function saatAsendenSideris(targets, jdAcuan, lokasi = LOKASI_BAWAAN, mundur = false) {
  const lst0 = jd2waktuSiderisLokal(jdAcuan, lokasi);
  const eps = jd2kemiringanEkliptika(jdAcuan) * _ASTRO_RAD;
  const geserBujur = _nutasiBujur(jdAcuan) + jd2ayanamsa(jdAcuan);
  const tanPhi = Math.tan(lokasi.lintang * _ASTRO_RAD);
  return targets.map((target, i) => {
    const lam = (target + geserBujur) * _ASTRO_RAD;
    const ra = Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) / _ASTRO_RAD;
    const x = -tanPhi * Math.tan(Math.asin(Math.sin(eps) * Math.sin(lam)));
    if (Math.abs(x) > 1) return null;   // titik itu tidak terbit (lintang tinggi)
    const theta = ra - Math.acos(x) / _ASTRO_RAD;
    const maju = _n360(theta - lst0);
    const selisih = (mundur && i === 0) ? maju - 360 : maju;
    return jdAcuan + selisih / _ASTRO_LAJU_SIDERIS;
  });
}

// ---- Matahari terbit dan terbenam ----

// Saat tepi atas Matahari di cakrawala (refraksi 34′, semidiameter 16′,
// kerendahan ufuk menurut elevasi) pada tanggal sipil setempat; arah -1 terbit,
// +1 terbenam. null bila Matahari tidak terbit/terbenam (wilayah kutub).
function _jdMatahariDiUfuk(jdTanggal, lokasi, arah) {
  const sn = _astro().sn;
  const h0 = (-0.8333 - 0.0353 * Math.sqrt(Math.max(0, lokasi.elevasi))) * _ASTRO_RAD;
  const lintang = lokasi.lintang * _ASTRO_RAD;
  let jd = jdTengahMalamUT(jdTanggal, lokasi) + 0.5 + arah * 0.25;   // perkiraan awal 06.00/18.00
  for (let i = 0; i < 6; i++) {
    const dT = jd2deltaT(jd);
    const ra = sn.sunGeocentricRightAscension(jd, dT);
    const dek = sn.sunGeocentricDeclination(jd, dT) * _ASTRO_RAD;
    const cosH0 = (Math.sin(h0) - Math.sin(lintang) * Math.sin(dek)) / (Math.cos(lintang) * Math.cos(dek));
    if (Math.abs(cosH0) > 1) return null;
    const H0 = Math.acos(cosH0) / _ASTRO_RAD;
    const sudutJam = _n180(sn.localApparentSiderialTime(jd, dT, lokasi.bujur) - ra);
    const geser = _n180(arah * H0 - sudutJam) / 360.98564736629;
    jd += geser;
    if (Math.abs(geser) < 1e-6) break;
  }
  return jd;
}

function jdTerbitMatahari(jdTanggal, lokasi = LOKASI_BAWAAN) {
  return _jdMatahariDiUfuk(jdTanggal, lokasi, -1);
}

function jdTerbenamMatahari(jdTanggal, lokasi = LOKASI_BAWAAN) {
  return _jdMatahariDiUfuk(jdTanggal, lokasi, 1);
}