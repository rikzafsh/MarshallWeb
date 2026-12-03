// =============================================================================
// sistem/jawa.js - kalender Jawa (Sultan Agung): konversi tanggal, windu,
// kurup, jaman, siklus tahun, dan arah naga.
// Butuh: inti/format.js (modulo), inti/tanggal.js (jd2midnight), sistem/pawukon.js
// =============================================================================

// Neptu dan kurup bulan/tahun/windu Jawa
const neptu_bulanJawa = [0, 7, 2, 3, 5, 6, 1, 2, 4, 5, 7, 1, 3];
const kurup_bulanJawa = [0, 5, 5, 9, 9, 3, 3, 7, 7, 1, 1, 5, 5];
const neptu_tahunJawa = [0, 1, 5, 3, 7, 4, 2, 6, 3];
const kurup_tahunJawa = [0, 5, 9, 4, 3, 2, 7, 1, 5];
const neptu_windu4Jawa = [0, 3, 12, 19, 16]; //sumber: Bauwarna 2: 1064

//KALENDER JAWA
// Satu set konstanta dipakai bersama oleh jawa2jd() dan jd2jawa() supaya keduanya
// selalu saling membalik (round-trip). Struktur siklus:
//   ambal  = 2160 tahun = 18 kurup + 1 hari  = 765433 hari
//   kurup  =  120 tahun = 15 windu − 1 hari  =  42524 hari
//   windu  =    8 tahun                      =   2835 hari
//   tahun  : awal tahun ke-D dalam windu = round(D × 354,35)
//            → tahun wuntu (355 hari): Ehe, Dal, Jimakir
//   bulan  : awal bulan ke-E dalam tahun = round(E × 29,5)
//            → Sura 30, Sapar 29, ..., Besar 29 (30 pada tahun wuntu)
// Titik acuan: 1 Sura 427 = JD 1917963,5.


const JAWA_EPOCH_JD = 1917962.5;   // JD sehari sebelum 1 Sura 427
const JAWA_TAHUN_AWAL = 427;
const JAWA_TAHUN_AMBAL = 2160;
const JAWA_HARI_AMBAL = 765433;
const JAWA_HARI_KURUP = 42524;
const JAWA_HARI_WINDU = 2835;
const JAWA_RATA_TAHUN = 354.35;
const JAWA_RATA_BULAN = 29.5;

// Hari ke-n (dimulai 0) sejak awal satuan, untuk urutan ke-i (dimulai 0)
const _awalTahunDalamWindu = D => Math.round(D * JAWA_RATA_TAHUN);
const _awalBulanDalamTahun = E => Math.round(E * JAWA_RATA_BULAN);

function jd2jawa(jd) {
    // jumlah hari sejak 1 Sura 427 (0 = 1 Sura 427)
    const n = jd2midnight(jd) - (JAWA_EPOCH_JD + 1);

    const A = Math.floor(n / JAWA_HARI_AMBAL);
    let sisa = n - A * JAWA_HARI_AMBAL;

    // hari tambahan di ujung ambal masuk ke kurup terakhir (B maks 17)
    const B = Math.min(Math.floor(sisa / JAWA_HARI_KURUP), JAWA_TAHUN_AMBAL / 120 - 1);
    sisa -= B * JAWA_HARI_KURUP;

    // kurup kurang sehari dari 15 windu, jadi C tidak pernah melebihi 14
    const C = Math.min(Math.floor(sisa / JAWA_HARI_WINDU), 14);
    sisa -= C * JAWA_HARI_WINDU;

    let D = 7;
    while (D > 0 && _awalTahunDalamWindu(D) > sisa) D--;
    sisa -= _awalTahunDalamWindu(D);

    let E = 11;
    while (E > 0 && _awalBulanDalamTahun(E) > sisa) E--;
    sisa -= _awalBulanDalamTahun(E);

    return {
        tahunJawa: JAWA_TAHUN_AWAL + A * JAWA_TAHUN_AMBAL + B * 120 + C * 8 + D,
        bulanJawa: E + 1,
        tanggalJawa: sisa + 1,
    };
}

function jd2tanggalJawa(jd){
  return jd2jawa(jd).tanggalJawa;
}

function jd2bulanJawa(jd){
  return jd2jawa(jd).bulanJawa;
}

function jd2tahunJawa(jd){
  return jd2jawa(jd).tahunJawa;
}

function tahunJawa2noTahunJawa(tahunJawa){
  const noTahunJawa = modulo(tahunJawa - 3, 8) + 1;
  return noTahunJawa;
}

function jawa2jd(tanggal_jv, bulan_jv, tahun_jv) {
  const t = tahun_jv - JAWA_TAHUN_AWAL;
  const A = Math.floor(t / JAWA_TAHUN_AMBAL);
  const B = Math.floor((t - A * JAWA_TAHUN_AMBAL) / 120);
  const C = Math.floor((t - A * JAWA_TAHUN_AMBAL - B * 120) / 8);
  const D = t - A * JAWA_TAHUN_AMBAL - B * 120 - C * 8;
  const E = bulan_jv - 1;

  return JAWA_EPOCH_JD
       + A * JAWA_HARI_AMBAL
       + B * JAWA_HARI_KURUP
       + C * JAWA_HARI_WINDU
       + _awalTahunDalamWindu(D)
       + _awalBulanDalamTahun(E)
       + tanggal_jv;
}

function jd2noTahunJawa(jd){
  return tahunJawa2noTahunJawa(jd2jawa(jd).tahunJawa);
}

function jd2windu2Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 0, 2) + 1;
}
function jd2windu3Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 0, 3) + 1;
}
function jd2windu4Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 0, 4) + 1;
}
function jd2windu5Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 2, 5) + 1;
}
function jd2windu6Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 3, 6) + 1;
}function jd2windu7Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 0, 7) + 1;
}function jd2windu8Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 0, 8) + 1;
}function jd2windu9Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 0, 9) + 1;
}function jd2windu10Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return modulo(Math.floor((tahunJawa - 75) / 8) - 2, 10) + 1;
}

function jd2jamanWindu10Jawa(jd) {
    const tahunJawa = jd2tahunJawa(jd);

    let siklus100 = (tahunJawa - 1) % 100;
    if (siklus100 < 0) siklus100 += 100; // Mencegah hasil negatif jika tahun Jawa di bawah 1

    const windu = Math.floor(siklus100 / 10) + 1;
    const tahun = (siklus100 % 10) + 1;
    return { tahun, windu };
}

function jd2jamanSakur4Jawa(jd) {
    const tahunJawa = jd2tahunJawa(jd);

    let siklus400 = (tahunJawa - 1) % 400;
    if (siklus400 < 0) siklus400 += 400; // Mencegah hasil negatif jika tahun < 1

    const sakur = Math.floor(siklus400 / 100) + 1;
    const tahun = (siklus400 % 100) + 1;

    return { tahun, sakur };
}

function jd2jamanYoga4Jawa(jd) {
    const tahunJawa = jd2tahunJawa(jd);

    let siklus4000 = (tahunJawa - 1) % 4000;
    if (siklus4000 < 0) siklus4000 += 4000; // Mencegah hasil negatif jika tahun < 1

    const yoga = Math.floor(siklus4000 / 1000) + 1;
    const tahun = (siklus4000 % 1000) + 1;

    return { tahun, yoga };
}

function jd2jamanKala6Jawa(jd) {
    const tahunJawa = jd2tahunJawa(jd);

    let siklus6000 = (tahunJawa - 1) % 6000;
    if (siklus6000 < 0) siklus6000 += 6000; // Mencegah hasil negatif jika tahun < 1

    const kala = Math.floor(siklus6000 / 1000) + 1;
    const tahun = (siklus6000 % 1000) + 1;

    return { tahun, kala };
}

function jd2jamanKali3Jawa(jd) {
    const tahunJawa = jd2tahunJawa(jd);

    let siklus300k = (tahunJawa - 1) % 300000;
    if (siklus300k < 0) siklus300k += 300000; // Mencegah hasil negatif jika tahun < 1

    const kali = Math.floor(siklus300k / 100000) + 1;
    const tahun = (siklus300k % 100000) + 1;

    return { tahun, kali };
}

function jd2jaman100Jawa(jd) {
    const tahunJawa = jd2tahunJawa(jd);
    const offset = tahunJawa - 1;
    const jaman = Math.floor(offset / 100) + 1;
    const tahun = ((offset % 100) + 100) % 100 + 1;
    return { tahun, jaman };
}

function jd2hariAkhirTahunJawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return jawa2jd(1,1,tahunJawa+1) - 1;
}

function jd2hariAwalTahunJawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return jawa2jd(1,1,tahunJawa);
}

function jd2hariAwalWinduJawa(jd){
  return jawa2jd(1,1,jd2tahunAwalWinduJawa(jd));
}

function jd2hariAwalKurupJawa(jd){
  return jawa2jd(1,1,jd2tahunAwalKurupJawa(jd));
}

function jd2tahunAwalWinduJawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  const noTahunJawa = tahunJawa2noTahunJawa(tahunJawa);
  return tahunJawa-noTahunJawa+1;
}

function jd2tahunAwalKurupJawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return Math.floor((tahunJawa - 67) / 120) * 120 + 67;
}

function jd2urutanTahunDalamKurupJawa(jd){
  return jd2jawa(jd).tahunJawa - jd2tahunAwalKurupJawa(jd) + 1;
}

function jd2urutanWinduDalamKurupJawa(jd){
  return Math.floor((jd2tahunAwalWinduJawa(jd) - jd2tahunAwalKurupJawa(jd))/8) + 1;
}

function jd2kurupJawa(jd){
  const jdAwalKurup = jd2hariAwalKurupJawa(jd);
  const w7 = jd2w7(jdAwalKurup);
  const w5 = jd2w5(jdAwalKurup);
  const wuku = jd2wuku(jdAwalKurup);
  return {
    w7, w5, wuku
  };
}

function tahunJawa2siklus5(tahun){
  const siklus5 = modulo(tahun - 3, 5) + 1;
  return siklus5;
}

function tahunJawa2siklus7(tahun){
  const siklus7 = modulo(tahun - 7, 7) + 1;
  return siklus7;
}

function tahunJawa2siklus12(tahun){
  const siklus12 = modulo(tahun - 7, 12) + 1;
  return siklus12;
}

function tahunJawa2siklus20(tahun){
  const siklus20 = modulo(tahun - 0, 20) + 1;
  return siklus20;
}

function tahunJawa2siklus32(tahun){
  const siklus32 = modulo(tahun - 11, 32) + 1;
  return siklus32;
}

function tahunJawa2siklus60(tahun){
  const siklus60 = modulo(tahun - 34, 60) + 1;
  return siklus60;
}

function tahunJawa2siklus64(tahun){
  const siklus64 = modulo(tahun - 51, 64) + 1;
  return siklus64;
}

function tahunJawa2siklus120(tahun){
  const siklus120 = modulo(tahun - 67, 120) + 1;
  return siklus120;
}

function tahunJawa2kaliSengara(tahun){
  return tahun - 524;
}



function jd2hariAkhirBulanJawa(jd){
  const { tahunJawa, bulanJawa } = jd2jawa(jd);
  const bulanJawaBerikut = bulanJawa === 12 ? 1 : bulanJawa + 1;
  const tahunJawaBerikut = bulanJawa === 12 ? tahunJawa + 1 : tahunJawa;
  return jawa2jd(1,bulanJawaBerikut,tahunJawaBerikut) - 1;
}

function jd2hariAwalBulanJawa(jd){
  const { tahunJawa, bulanJawa } = jd2jawa(jd);
  return jawa2jd(1,bulanJawa,tahunJawa);
}

const naga_sasi = ["", "W", "W", "N", "N", "N", "E", "E", "E", "S", "S", "S", "W"];
const naga_tahun = ["", "N", "N", "E", "E", "E", "S", "S", "S", "W", "W", "W", "N"];
const naga_jatingarang = ["", "E", "E", "E", "S", "S", "S", "W", "W", "W", "N", "N", "N"];
const sirah_naga = ["", "E", "E", "E", "N", "N", "N", "W", "W", "W", "S", "S", "S"];
const buntut_naga = ["", "W", "W", "W", "S", "S", "S", "E", "E", "E", "N", "N", "N"];
const geger_naga = ["", "N", "N", "N", "W", "W", "W", "S", "S", "S", "E", "E", "E"];
const weteng_naga = ["", "S", "S", "S", "E", "E", "E", "N", "N", "N", "W", "W", "W"];
const naga_dina = ["", "S", "SW", "W", "NW", "N", "E", "SE"]
const naga_rijalolah = ["", "S", "SE", "E", "NE", "N", "W", "SW"]
const naga_pasaran = ["", "E", "S", "W", "N", "C"]
const naga_neptu = ["", "NE", "NW", "SW", "SE", "E", "NE", "NW", "SW", "SE", "E", "NE", "E"]
const masalah_rijalullah = ["", "U", "D", "W", "SW", "S", "W", "E", "NE", "N", "NW"]
const kala_neptu = ["", "SW", "SW", "NW", "NE", "E", "SE", "SW", "NW", "E", "E", "SE", "SW"]
