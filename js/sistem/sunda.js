// =============================================================================
// sistem/sunda.js - kalender Sunda: Saka Sunda (surya) dan Caka Sunda (candra),
// induṅ poé, dan pancawara Sunda
//
// Keduanya aritmetis dan dihitung dari hitungan hari sejak tahun 1:
//
// Saka Sunda (Kala Surya)
//   bulan    kasa 30, karo 31, katiga 30, … berselang-seling; hapit kayu 30,
//            atau 31 pada tahun panjang (jumlah 365/366)
//   kabisat  tahun habis dibagi 4, kecuali yang habis dibagi 128
//            (128 tahun = 46751 hari, rata-rata 365,2421875 hari)
//   awal     1 kasa 1 = 24-12-78 Julian; 1 kasa jatuh sekitar 22 Desember
//
// Caka Sunda (Kala Candra)
//   bulan    kartika 30, margasira 29, … berselang-seling; asuji 29, atau 30
//            pada tahun panjang
//   windu    8 tahun = 2835 hari; tahun panjang (355 hari) tahun ke-2, 5, 8
//   induṅ poé  120 tahun = 15 windu kurang 1 hari: tahun ke-120 selalu pendek
//            (42524 hari, rata-rata bulan 29,530556 hari)
//   awal     1 kartika 1 = 27-10-122 Julian (sĕnin manis)
//
// Titik awal keduanya diturunkan dari contoh konversi sumber: dari 1-3-2012
// (hari ke-734565 sejak 1-1-1 Julian) dikurangi 28481 hari (Saka) atau 44494
// hari (Caka), hasilnya 10 katiga 1934 S dan 1 palguna 1948 C.
//
// Induṅ poé dinamai menurut hari dan pancawara Sunda 1 kartika tahun pertama
// tiap 120 tahun: 1-120 sĕnin manis, 121-240 ahad kaliwon, dst. (tiap 120 tahun
// mundur satu hari sepekan dan satu pancawara).
//
// Pancawara Sunda bergeser dua dari Jawa: lĕgi Jawa = pon Sunda, …, wagé Jawa =
// manis Sunda.
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (jd2midnight, jd2hariPekan),
//        sistem/pawukon.js (np2w5, jd2np)
// Nama: data/nama-sunda.js
// =============================================================================

// ---- Saka Sunda ----

const SAKA_SUNDA_EPOCH_JD = 1749903.5;   // JD sehari sebelum 1 kasa 1 (24-12-78 J)
const SAKA_SUNDA_HARI_128 = 46751;

function isKabisatSakaSunda(tahun) {
  return modulo(tahun, 4) === 0 && modulo(tahun, 128) !== 0;
}

// Hari sebelum 1 kasa tahun itu, dihitung dari 1 kasa 1
const _sakaSundaAwalTahun = tahun => {
  const t = tahun - 1;
  return 365 * t + Math.floor(t / 4) - Math.floor(t / 128);
};
// Hari sebelum bulan ke-(E+1) dalam setahun: 30, 31 berselang-seling
const _sakaSundaAwalBulan = E => 30 * E + Math.floor(E / 2);

function sakaSunda2jd(tanggal, bulan, tahun) {
  return SAKA_SUNDA_EPOCH_JD + _sakaSundaAwalTahun(tahun) + _sakaSundaAwalBulan(bulan - 1) + tanggal;
}

function jd2sakaSunda(jd) {
  const n = jd2midnight(jd) - (SAKA_SUNDA_EPOCH_JD + 1);   // 0 = 1 kasa 1
  let tahun = Math.floor(n * 128 / SAKA_SUNDA_HARI_128) + 1;
  while (_sakaSundaAwalTahun(tahun) > n) tahun--;
  while (_sakaSundaAwalTahun(tahun + 1) <= n) tahun++;
  let sisa = n - _sakaSundaAwalTahun(tahun);

  let E = 11;
  while (E > 0 && _sakaSundaAwalBulan(E) > sisa) E--;
  sisa -= _sakaSundaAwalBulan(E);

  return { tanggalSakaSunda: sisa + 1, bulanSakaSunda: E + 1, tahunSakaSunda: tahun };
}

function jd2tanggalSakaSunda(jd) {
  return jd2sakaSunda(jd).tanggalSakaSunda;
}

function jd2bulanSakaSunda(jd) {
  return jd2sakaSunda(jd).bulanSakaSunda;
}

function jd2tahunSakaSunda(jd) {
  return jd2sakaSunda(jd).tahunSakaSunda;
}

function panjangTahunSakaSunda(tahun) {
  return isKabisatSakaSunda(tahun) ? 366 : 365;
}

function panjangBulanSakaSunda(bulan, tahun) {
  if (bulan === 12) return isKabisatSakaSunda(tahun) ? 31 : 30;
  return bulan % 2 === 0 ? 31 : 30;
}

function jd2hariAwalBulanSakaSunda(jd) {
  const { bulanSakaSunda, tahunSakaSunda } = jd2sakaSunda(jd);
  return sakaSunda2jd(1, bulanSakaSunda, tahunSakaSunda);
}

function jd2hariAwalTahunSakaSunda(jd) {
  return sakaSunda2jd(1, 1, jd2tahunSakaSunda(jd));
}

// ---- Caka Sunda ----

const CAKA_SUNDA_EPOCH_JD = 1765916.5;   // JD sehari sebelum 1 kartika 1 (27-10-122 J)
const CAKA_SUNDA_HARI_INDUNG = 42524;
const CAKA_SUNDA_HARI_WINDU = 2835;

// Hari pertama tiap tahun dalam windu (D = 0..7); tahun panjang ke-2, 5, 8
const _CS_AWAL_TAHUN = [0, 354, 709, 1063, 1417, 1772, 2126, 2480];
const _csAwalBulan = E => Math.round(E * 29.5);

function _csPecahTahun(tahun) {
  const t = tahun - 1;
  const A = Math.floor(t / 120);
  const B = Math.floor((t - A * 120) / 8);
  const D = t - A * 120 - B * 8;
  return { A, B, D };
}

function cakaSunda2jd(tanggal, bulan, tahun) {
  const { A, B, D } = _csPecahTahun(tahun);
  return CAKA_SUNDA_EPOCH_JD
       + A * CAKA_SUNDA_HARI_INDUNG
       + B * CAKA_SUNDA_HARI_WINDU
       + _CS_AWAL_TAHUN[D]
       + _csAwalBulan(bulan - 1)
       + tanggal;
}

function jd2cakaSunda(jd) {
  const n = jd2midnight(jd) - (CAKA_SUNDA_EPOCH_JD + 1);   // 0 = 1 kartika 1

  const A = Math.floor(n / CAKA_SUNDA_HARI_INDUNG);
  let sisa = n - A * CAKA_SUNDA_HARI_INDUNG;

  // windu terakhir induṅ poé kurang sehari, sisanya tetap di windu ke-15
  const B = Math.min(Math.floor(sisa / CAKA_SUNDA_HARI_WINDU), 14);
  sisa -= B * CAKA_SUNDA_HARI_WINDU;

  let D = 7;
  while (D > 0 && _CS_AWAL_TAHUN[D] > sisa) D--;
  sisa -= _CS_AWAL_TAHUN[D];

  let E = 11;
  while (E > 0 && _csAwalBulan(E) > sisa) E--;
  sisa -= _csAwalBulan(E);

  return { tanggalCakaSunda: sisa + 1, bulanCakaSunda: E + 1, tahunCakaSunda: A * 120 + B * 8 + D + 1 };
}

function jd2tanggalCakaSunda(jd) {
  return jd2cakaSunda(jd).tanggalCakaSunda;
}

function jd2bulanCakaSunda(jd) {
  return jd2cakaSunda(jd).bulanCakaSunda;
}

function jd2tahunCakaSunda(jd) {
  return jd2cakaSunda(jd).tahunCakaSunda;
}

// Nomor tahun dalam windu (1 kĕbo … 8); nama: daftar_tahunCakaSunda
function tahunCakaSunda2windu(tahun) {
  return modulo(tahun - 1, 8) + 1;
}

function jd2tahunWinduCakaSunda(jd) {
  return tahunCakaSunda2windu(jd2tahunCakaSunda(jd));
}

// Tahun panjang: ke-2, 5, 8 windu, kecuali tahun ke-120 induṅ poé
function isPanjangCakaSunda(tahun) {
  return [2, 5, 8].includes(tahunCakaSunda2windu(tahun)) && modulo(tahun, 120) !== 0;
}

function panjangTahunCakaSunda(tahun) {
  return isPanjangCakaSunda(tahun) ? 355 : 354;
}

function panjangBulanCakaSunda(bulan, tahun) {
  if (bulan === 12) return isPanjangCakaSunda(tahun) ? 30 : 29;
  return bulan % 2 === 1 ? 30 : 29;
}

function jd2hariAwalBulanCakaSunda(jd) {
  const { bulanCakaSunda, tahunCakaSunda } = jd2cakaSunda(jd);
  return cakaSunda2jd(1, bulanCakaSunda, tahunCakaSunda);
}

function jd2hariAwalTahunCakaSunda(jd) {
  return cakaSunda2jd(1, 1, jd2tahunCakaSunda(jd));
}

// ---- Pancawara Sunda dan induṅ poé ----

// Pancawara Sunda (1 manis … 5 kaliwon) = pancawara Jawa digeser dua
function np2w5Sunda(np) {
  return modulo(np2w5(np) + 1, 5) + 1;
}

function jd2w5Sunda(jd) {
  return np2w5Sunda(jd2np(jd));
}

// Tahun pertama induṅ poé tempat tahun itu berada (1, 121, 241, …)
function tahunCakaSunda2awalIndungPoe(tahun) {
  return Math.floor((tahun - 1) / 120) * 120 + 1;
}

// Induṅ poé tahun itu: hari dan pancawara Sunda 1 kartika tahun pertamanya
//   { hariPekan (1 ahad … 7 saptu), pancawara (1 manis … 5 kaliwon), tahunAwal, jd }
// nama: daftar_hariPekanSunda[hariPekan] + daftar_pancawaraSunda[pancawara]
function tahunCakaSunda2indungPoe(tahun) {
  const tahunAwal = tahunCakaSunda2awalIndungPoe(tahun);
  const jd = cakaSunda2jd(1, 1, tahunAwal);
  return { hariPekan: jd2hariPekan(jd) + 1, pancawara: jd2w5Sunda(jd), tahunAwal, jd };
}

function jd2indungPoeCakaSunda(jd) {
  return tahunCakaSunda2indungPoe(jd2tahunCakaSunda(jd));
}