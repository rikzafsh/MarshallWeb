// =============================================================================
// sistem/pawukon-bali.js - turunan pawukon yang khusus tradisi Bali:
// jejepan, ingkel, lintang (35), watek alit, watek madya, eka jala rsi, dan
// urip (neptu) Bali untuk wuku dan wara.
//
// Nomor wara yang sama dengan Jawa memakai sistem/pawukon.js (np2w3, np2w5,
// np2w10Bali, np2w8Bali, …); di sini hanya unsur yang tidak ada di sana.
//
// Diadaptasi dari balinese-date-js-lib v0.4.3
// (https://github.com/peradnya/balinese-date-js-lib), Copyright 2018 Ida Bagus
// Putu Peradnya Dinata, Apache License 2.0
// (http://www.apache.org/licenses/LICENSE-2.0). Perubahan: ditulis ulang
// sebagai fungsi np2…/jd2… berbasis JD dengan nomor mulai 1.
//
// Butuh: inti/tanggal.js (jd2midnight), sistem/pawukon.js (jd2np, np2wuku, np2neptu75w, np2ringkelWuku)
// Nama: data/nama-bali.js
// =============================================================================

// Urip (neptu Bali) tiap wara, indeks = nomor wara. Urip pañcawara dan
// saptawara sama dengan neptu Jawa (neptu_pancawara, neptu_saptawara).
const urip_ekawaraBali  = [0, 1, 0];
const urip_dwiwaraBali  = [0, 5, 4];
const urip_triwaraBali  = [0, 9, 4, 7];
const urip_caturwaraBali = [0, 6, 5, 1, 8];
const urip_sadwaraBali  = [0, 7, 6, 5, 8, 9, 3];
const urip_astawaraBali = [0, 6, 5, 8, 9, 3, 7, 1, 4];
const urip_sangawaraBali = [0, 5, 8, 9, 3, 7, 1, 4, 6, 8];
const urip_dasawaraBali = [0, 5, 7, 10, 4, 6, 2, 3, 8, 9, 1];
const urip_wukuBali = [0,
  7, 1, 4, 6, 5, 8, 9, 3, 7, 1, 4, 6, 5, 8, 9,
  3, 7, 1, 4, 6, 5, 8, 9, 3, 7, 1, 4, 6, 5, 8];

// Eka jala rsi: nomor (1-28) untuk np 1-210
const _EKA_JALA_RSI = [
  24,  8, 18,  8, 24, 24, 18, 10,  8, 14, 27, 25, 24, 21, 14,   // np 1-15
   8, 14, 26, 20,  7,  3, 15, 27, 18, 21, 26, 23,  1, 11,  7,   // np 16-30
  16, 24,  8, 18, 24, 18, 26,  6, 24,  3,  3,  3, 13, 13,  6,   // np 31-45
  15, 13, 27, 27,  2, 24, 24, 16, 26, 16,  7, 10, 26, 19, 26,   // np 46-60
  12, 16, 22, 26, 26, 13,  1, 18, 14,  1, 16, 24, 13,  8, 17,   // np 61-75
  26, 19, 25, 13, 13,  7,  8,  7, 27,  8,  7, 13,  8, 26,  3,   // np 76-90
  13, 26, 26, 15, 16, 27,  8, 13, 21,  8,  7, 26, 26,  7, 14,   // np 91-105
  26, 18, 14, 24,  7, 27, 21, 26, 26, 24,  8, 19, 19, 18,  8,   // np 106-120
  18,  8,  6, 27, 18,  7, 10, 13, 13, 14, 26, 19, 19,  7,  3,   // np 121-135
  26, 26,  3, 26, 18, 21, 15, 28, 24, 18,  9, 26, 18,  7, 18,   // np 136-150
   8,  4, 16, 19, 26,  3,  8, 14, 26, 21,  8, 16, 16, 24,  8,   // np 151-165
   9, 25,  3, 13, 10, 25, 25, 18, 25, 21,  8, 13, 13, 15, 19,   // np 166-180
  26, 21,  6, 19,  6, 21, 27, 13, 24, 19, 18, 18, 26, 16,  3,   // np 181-195
  25,  5,  3, 24, 26, 19, 26, 21, 15,  5,  3, 26,  8, 26, 18,   // np 196-210
];

// Jejepan: siklus 6 hari, nomornya sama dengan sadwara (np2w6)
function np2jejepan(np){
  return ((np-1) % 6) + 1;
}

// Ingkel: siklus 6 wuku, sama dengan ringkel Jawa (np2ringkelWuku)
function np2ingkel(np){
  return np2ringkelWuku(np);
}

// Lintang Bali: siklus 35 hari, nomornya sama dengan pancawuku (jd2pancaWuku)
function np2lintangBali(np){
  return ((np-1) % 35) + 1;
}

// Watek alit (4) dan watek madya (5) dari urip pañcawara + saptawara
function np2watekAlit(np){
  return (np2neptu75w(np) % 4) + 1;
}

function np2watekMadya(np){
  return (np2neptu75w(np) % 5) + 1;
}

function np2ekaJalaRsi(np){
  return _EKA_JALA_RSI[np-1];
}

function np2uripWuku(np){
  return urip_wukuBali[np2wuku(np)];
}

function jd2jejepan(jd){
  return np2jejepan(jd2np(jd));
}

function jd2ingkel(jd){
  return np2ingkel(jd2np(jd));
}

function jd2lintangBali(jd){
  return np2lintangBali(jd2np(jd));
}

function jd2watekAlit(jd){
  return np2watekAlit(jd2np(jd));
}

function jd2watekMadya(jd){
  return np2watekMadya(jd2np(jd));
}

function jd2ekaJalaRsi(jd){
  return np2ekaJalaRsi(jd2np(jd));
}

function jd2uripWuku(jd){
  return np2uripWuku(jd2np(jd));
}

// ---- Tahun dan bulan wuku ----
// Rekonstruksi dari Chatterjee (1997, Indian Journal of History of Science 32(4)):
// tahun wuku = 60 wuku = 420 hari, Februari 1997 = 4433, September 1997 = 4434;
// dan Ramadhani (Ilmu Falak Multi Dimensi, hlm. 163): 12 bulan × 35 hari, bulan
// disebut tumpĕk. Tahun dihitung (tahun lewat) dari bulan tumpĕk yang memuat awal
// Kaliyuga (Sukra Pahaṅ, 18 Februari 3102 SM Julian, JD 588465,5): bulan itu mulai
// Rĕdité Laṅkir 26 hari sebelumnya. Bulan berjalan dari Rĕdité sesudah tumpĕk sampai
// tumpĕk berikutnya; tahun baru jatuh sehari sesudah tumpĕk kuniṅan
// (mis. 28/9/1997 → 4434).
const TAHUN_WUKU_EPOCH_JD = 588439.5;

// { tahun, bulan (1-12, daftar_bulanWukuBali), hari (1-35) }
function jd2tahunWukuBali(jd) {
  const d = jd2midnight(jd) - TAHUN_WUKU_EPOCH_JD;
  const tahun = Math.floor(d / 420);
  const sisa = d - tahun * 420;
  return { tahun, bulan: Math.floor(sisa / 35) + 1, hari: (sisa % 35) + 1 };
}

// JD awal bulan wuku yang memuat jd
function jd2awalBulanWukuBali(jd) {
  return jd2midnight(jd) - (jd2tahunWukuBali(jd).hari - 1);
}