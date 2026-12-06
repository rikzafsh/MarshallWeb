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