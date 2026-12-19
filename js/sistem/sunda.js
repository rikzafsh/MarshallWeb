// =============================================================================
// sistem/sunda.js - kalender Sunda: Saka Sunda (surya) dan Caka Sunda (candra),
// induṅ poé, pawukon dan wewaran Sunda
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
//            (42524 hari, rata-rata bulan 29,530556 hari); tuṅgul poé = nomor
//            induṅ poé (1-120 ke-1, …, 1921-2040 ke-17)
//   windu    dalam satu induṅ poé dinamai adi, kuntara, sĕṅara, sañcaya
//            bergiliran; tiap empat windu satu tuṅgul windu (ke-1 … ke-4,
//            yang terakhir hanya tiga windu)
//   tanggal  1-15 suklapaksa (1s … 15s), 16-30 krĕsnapaksa (1k … 15k)
//   naktu    nilai hari dan pasar untuk tiap taun dan bulan: hari dan
//            pancawara tanggal 1 bulan = induṅ poé + (naktu taun - 1) +
//            naktu bulan (naktu bulan 7/5 berarti 0)
//   awal     1 kartika 1 = 27-10-122 Julian (sĕnin manis)
//
// Titik awal keduanya diturunkan dari contoh konversi sumber: dari 1-3-2012
// (hari ke-734565 sejak 1-1-1 Julian) dikurangi 28481 hari (Saka) atau 44494
// hari (Caka), hasilnya 10 katiga 1934 S dan 1 palguna 1948 C.
//
// Induṅ poé dinamai menurut hari dan pancawara Sunda 1 kartika tahun pertama
// tiap 120 tahun: 1-120 soma (sĕnin) manis, 121-240 radité (ahad) kaliwon, …,
// 1921-2040 tumpĕk kaliwon, dst. (tiap 120 tahun
// mundur satu hari sepekan dan satu pancawara).
//
// Kala Sunda tĕmbĕy: angka tahun panjang, yaitu tahun Caka/Saka ditambah selisih
// tetap (1963 Caka = 17682 kala candra Sunda tĕmbĕy, 1948 Saka = 17264 kala surya
// Sunda tĕmbĕy); bergantinya bersama tahun Caka/Saka.
//
// Pawukon Sunda: wuku dan wara 1-10 (lihat bagian pawukon di bawah).
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (jd2midnight, jd2hariPekan),
//        sistem/pawukon.js (jd2np, np2wuku, np2w2Jawa … np2w10Jawa)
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

// Nomor taun dalam windu (1 kĕbo … 8 huraṅ tutug); nama: daftar_tahunCakaSunda
function tahunCakaSunda2taun(tahun) {
  return modulo(tahun - 1, 8) + 1;
}

function jd2taunCakaSunda(jd) {
  return tahunCakaSunda2taun(jd2tahunCakaSunda(jd));
}

// Windu dan tuṅgul tempat tahun itu berada:
//   { winduKe (1..15 dalam induṅ poé), windu (1 adi … 4 sañcaya; nama:
//     daftar_winduCakaSunda), tunggulWindu (1..4), tunggulPoe (nomor induṅ poé) }
function tahunCakaSunda2windu(tahun) {
  const { A, B } = _csPecahTahun(tahun);
  return { winduKe: B + 1, windu: B % 4 + 1, tunggulWindu: Math.floor(B / 4) + 1, tunggulPoe: A + 1 };
}

function jd2winduCakaSunda(jd) {
  return tahunCakaSunda2windu(jd2tahunCakaSunda(jd));
}

// Suklapaksa (1) atau krĕsnapaksa (2) dan tanggal dalam paksa (1..15)
function tanggalCakaSunda2paksa(tanggal) {
  return tanggal <= 15 ? { paksa: 1, tanggalPaksa: tanggal } : { paksa: 2, tanggalPaksa: tanggal - 15 };
}

// Tahun panjang: ke-2, 5, 8 windu, kecuali tahun ke-120 induṅ poé
function isPanjangCakaSunda(tahun) {
  return [2, 5, 8].includes(tahunCakaSunda2taun(tahun)) && modulo(tahun, 120) !== 0;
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

// ---- Kala Sunda tĕmbĕy ----

const SELISIH_TEMBEY_CAKA_SUNDA = 17682 - 1963;   // 15719: kala candra Sunda tĕmbĕy
const SELISIH_TEMBEY_SAKA_SUNDA = 17264 - 1948;   // 15316: kala surya Sunda tĕmbĕy

function tahunCakaSunda2tembey(tahun) {
    return tahun + SELISIH_TEMBEY_CAKA_SUNDA;
}

function tahunSakaSunda2tembey(tahun) {
    return tahun + SELISIH_TEMBEY_SAKA_SUNDA;
}

// ---- Naktu ----

// Naktu taun (indeks = nomor taun dalam windu) dan naktu bulan (indeks = bulan)
const naktu_taunCakaSunda = { hari: [0, 1, 5, 3, 7, 4, 2, 6, 3], pasar: [0, 1, 5, 5, 4, 3, 3, 2, 1] };
const naktu_bulanCakaSunda = {
  hari:  [0, 7, 2, 3, 5, 6, 1, 2, 4, 5, 7, 1, 3],
  pasar: [0, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 5, 5],
};

function naktuTaunCakaSunda(tahun) {
  const n = tahunCakaSunda2taun(tahun);
  return { hari: naktu_taunCakaSunda.hari[n], pasar: naktu_taunCakaSunda.pasar[n] };
}

function naktuBulanCakaSunda(bulan) {
  return { hari: naktu_bulanCakaSunda.hari[bulan], pasar: naktu_bulanCakaSunda.pasar[bulan] };
}

// Hari (1 radité … 7 tumpĕk) dan pancawara Sunda (1 manis … 5 kaliwon) sebuah
// tanggal Caka menurut hitungan naktu dari induṅ poé (sama dengan hasil JD)
function cakaSunda2poeNaktu(tanggal, bulan, tahun) {
  const i = tahunCakaSunda2indungPoe(tahun);
  const nt = naktuTaunCakaSunda(tahun), nb = naktuBulanCakaSunda(bulan);
  return {
    hari: modulo(i.hariPekan - 1 + nt.hari - 1 + nb.hari + tanggal - 1, 7) + 1,
    pancawara: modulo(i.pancawara - 1 + nt.pasar - 1 + nb.pasar + tanggal - 1, 5) + 1,
  };
}

// ---- Pawukon dan wewaran Sunda ----
//
// Nomor pawukon Sunda (npS) dimulai dari wuku sinta Sunda, yang jatuh 140 hari
// sesudah sinta Jawa/Bali: nama wuku Sunda bergeser 10 wuku (sinta Jawa =
// galuṅan Sunda), urutan namanya sama.
//
// Dibandingkan dengan rumus Jawa/Bali di sistem/pawukon.js, pada hari yang sama:
//   ekawara    luwaṅ setiap hari (Jawa; bukan neptu seperti Bali)
//   saptawara  sama
//   lainnya    rumus Jawa/Bali yang dikenakan pada npS + 1 (u) atau npS + 7 (t):
//              dwiwara, triwara, sadwara, caturwara, astawara  → u
//              (caturwara dan astawara versi Bali: jaya/kala tiga kali pada
//              npS 70-72 = sabtu suṅsaṅ, ahad dan sĕnin galuṅan, lalu urutan
//              bergeser 2)
//              pancawara, sangawara, dasawara                   → t
//              (daṅu empat kali pada npS 204-207 = ahad-rĕbo watugunuṅ;
//              dasawara berurutan biasa seperti np2w10Jawa)
//   t = u + 6, sehingga dwiwara, triwara, dan sadwara juga cocok dengan t;
//   yang benar-benar terikat ke u hanya letak jaya/kala tiga kali.
// Hasilnya sama dengan pancawara Jawa digeser dua, sadwara dan triwara digeser
// satu ke belakang, dwiwara terbalik, dasawara digeser tiga ke belakang.
//
// Urutan nama di data/nama-sunda.js mengikuti urutan nomor Jawa/Bali, sehingga
// nomor yang dihasilkan langsung menjadi indeks daftar Sunda.

const SUNDA_GESER_PAWUKON = 140;   // sinta Sunda = np Jawa 141

function npJawa2npSunda(np) {
  return modulo(np - 1 - SUNDA_GESER_PAWUKON, 210) + 1;
}

function npSunda2npJawa(npS) {
  return modulo(npS - 1 + SUNDA_GESER_PAWUKON, 210) + 1;
}

function jd2npSunda(jd) {
  return npJawa2npSunda(jd2np(jd));
}

const _npSundaU = npS => modulo(npS, 210) + 1;       // npS + 1
const _npSundaT = npS => modulo(npS + 6, 210) + 1;   // npS + 7

function np2wukuSunda(npS)  { return np2wuku(npS); }
function np2w1Sunda(npS)    { return 1; }
function np2w2Sunda(npS)    { return np2w2Jawa(_npSundaU(npS)); }
function np2w3Sunda(npS)    { return np2w3(_npSundaU(npS)); }
function np2w4Sunda(npS)    { return np2w4(_npSundaU(npS)); }
function np2w5Sunda(npS)    { return np2w5(_npSundaT(npS)); }
function np2w6Sunda(npS)    { return np2w6(_npSundaU(npS)); }
function np2w7Sunda(npS)    { return np2w7(npS); }
function np2w8Sunda(npS)    { return np2w8Bali(_npSundaU(npS)); }
function np2w9Sunda(npS)    { return np2w9(_npSundaT(npS)); }
function np2w10Sunda(npS)   { return np2w10Jawa(_npSundaT(npS)); }

function jd2wukuSunda(jd)   { return np2wukuSunda(jd2npSunda(jd)); }
function jd2w1Sunda(jd)     { return np2w1Sunda(jd2npSunda(jd)); }
function jd2w2Sunda(jd)     { return np2w2Sunda(jd2npSunda(jd)); }
function jd2w3Sunda(jd)     { return np2w3Sunda(jd2npSunda(jd)); }
function jd2w4Sunda(jd)     { return np2w4Sunda(jd2npSunda(jd)); }
function jd2w5Sunda(jd)     { return np2w5Sunda(jd2npSunda(jd)); }
function jd2w6Sunda(jd)     { return np2w6Sunda(jd2npSunda(jd)); }
function jd2w7Sunda(jd)     { return np2w7Sunda(jd2npSunda(jd)); }
function jd2w8Sunda(jd)     { return np2w8Sunda(jd2npSunda(jd)); }
function jd2w9Sunda(jd)     { return np2w9Sunda(jd2npSunda(jd)); }
function jd2w10Sunda(jd)    { return np2w10Sunda(jd2npSunda(jd)); }

// ---- Induṅ poé ----

// Tahun pertama induṅ poé tempat tahun itu berada (1, 121, 241, …)
function tahunCakaSunda2awalIndungPoe(tahun) {
  return Math.floor((tahun - 1) / 120) * 120 + 1;
}

// Induṅ poé tahun itu: hari dan pancawara Sunda 1 kartika tahun pertamanya
//   { hariPekan (1 radité … 7 tumpĕk), pancawara (1 manis … 5 kaliwon), tahunAwal, jd }
// nama: daftar_saptawaraSunda[hariPekan] + daftar_pancawaraSunda[pancawara]
function tahunCakaSunda2indungPoe(tahun) {
  const tahunAwal = tahunCakaSunda2awalIndungPoe(tahun);
  const jd = cakaSunda2jd(1, 1, tahunAwal);
  return { hariPekan: jd2hariPekan(jd) + 1, pancawara: jd2w5Sunda(jd), tahunAwal, jd };
}

function jd2indungPoeCakaSunda(jd) {
  return tahunCakaSunda2indungPoe(jd2tahunCakaSunda(jd));
}

// ---- Hitungan poé Kampung Kuta (Ciamis) dan Baduy (Kanekes) ----
// Memakai hari sepekan dan pasaran sehari-hari (sama dengan pasaran Jawa,
// jd2w7/jd2w5 di sistem/pawukon.js), bukan pañcawara pawukon Sunda.
//
// Kampung Kuta, kalender bilangan peteuy (Fendi Rizal dkk., "Study
// Ethnomathematics: Eksplorasi Sistem Penanggalan pada Kalender Bilangan
// Peteuy", Jurnal Unsil, dari wawancara dengan Aki Warja):
//   jejem  = nilai hari (ahad 5, sĕnin 4, salasa 3, rĕbo 7, kĕmis 8, jumaʿah 6,
//            saptu 9) + nilai pasaran (manis 5, paiṅ 9, pon 7, wagé 4,
//            kaliwon 8); numbuk = jejem mod 4: 1 nini, 2 aki, 3 indung, 0 bapak
//   naptu  = urutan hari mulai jumaʿah (1 … kĕmis 7) + urutan pasaran mulai
//            kaliwon (1 … wagé 5)
// Baduy, kolenjer indit-inditan (Maulida Inayah, tesis UIN Walisongo, dari
// Sucipto & Limbeng 2007): nilai hari sama dengan di atas, nilai pasaran
// paiṅ 8, pon 4, wagé 7, kaliwon 9, manis 5. Untuk bepergian: nilai weton orang
// + nilai hari tujuan, sisa bagi 5 (0 dihitung 5): 1 sri, 2 luṅguh, 3 gĕdoṅ,
// 4 lara, 5 pati.

// Indeks = jd2w7 (1 ahad … 7 saptu) dan jd2w5 (1 manis … 5 kaliwon)
const nilai_hariKuta = [0, 5, 4, 3, 7, 8, 6, 9];
const nilai_pasaranKuta = [0, 5, 9, 7, 4, 8];
const nilai_pasaranBaduy = [0, 5, 8, 4, 7, 9];
const _NAPTU_HARI_KUTA = [0, 3, 4, 5, 6, 7, 1, 2];
const _NAPTU_PASARAN_KUTA = [0, 2, 3, 4, 5, 1];

// Jejem dan numbuk (1 nini, 2 aki, 3 indung, 4 bapak) hari itu
function jd2jejemKuta(jd) {
  const jejem = nilai_hariKuta[jd2w7(jd)] + nilai_pasaranKuta[jd2w5(jd)];
  return { jejem, numbuk: modulo(jejem - 1, 4) + 1 };
}

// Naptu Kampung Kuta (2-12)
function jd2naptuKuta(jd) {
  return _NAPTU_HARI_KUTA[jd2w7(jd)] + _NAPTU_PASARAN_KUTA[jd2w5(jd)];
}

// Nilai kolenjer Baduy untuk hari (1-7) dan pasaran (1-5)
const nilaiKolenjerBaduy = (hari, pasaran) => nilai_hariKuta[hari] + nilai_pasaranBaduy[pasaran];

// Kolenjer indit-inditan: weton orang (hari, pasaran) bepergian pada JD itu
//   → 1 sri, 2 luṅguh, 3 gĕdoṅ, 4 lara, 5 pati
function kolenjerInditBaduy(hariWeton, pasaranWeton, jd) {
  const jumlah = nilaiKolenjerBaduy(hariWeton, pasaranWeton) + nilaiKolenjerBaduy(jd2w7(jd), jd2w5(jd));
  return modulo(jumlah - 1, 5) + 1;
}