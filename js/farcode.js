//FARCODE

function pad2(n) {
    return String(n).padStart(2, "0");
}

function greg2JD(year, month, day, hour = 0, minute = 0, second = 0) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }

  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);

  const fractionOfDay = (hour + (minute / 60) + (second / 3600)) / 24;

  const jd = Math.floor(365.25 * (year + 4716)) +
            Math.floor(30.6001 * (month + 1)) +
            day + B - 1524.5 + fractionOfDay;

  return jd;
}

function jd2greg(jd) {
  const Z = Math.floor(jd + 0.5);
  const F = jd + 0.5 - Z;

  let A = Z;
  if (Z >= 2299161) {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A += 1 + alpha - Math.floor(alpha / 4);
  }

  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);

  const dayFloat = B - D - Math.floor(30.6001 * E) + F;
  const day = Math.floor(dayFloat);
  const fraction = dayFloat - day;

  const totalSeconds = Math.round(fraction * 86400); // 24×60×60
  const hour = Math.floor(totalSeconds / 3600);
  const minute = Math.floor((totalSeconds % 3600) / 60);
  const second = totalSeconds % 60;

  const month = (E < 14) ? E - 1 : E - 13;
  const year = (month > 2) ? C - 4716 : C - 4715;

  return {
    year,
    month,
    day,
    hour,
    minute,
    second
  };
}

/**
 * Mengonversi Julian Date (JD) ke Dominical Letter menggunakan fungsi helper
 * @param {number} jd - Julian Date
 * @returns {object} { tahun, hurufTahun, hurufHarian }
 */
function jd2dominicalLetter(jd) {
    // 1. Dapatkan komponen tahun, bulan, dan hari Gregorian
    const greg = jd2greg(jd);
    const y = greg.year;
    const m = greg.month;
    const d = greg.day;

    // 2. Cek apakah tahun Gregorian tersebut kabisat
    const isLeap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);

    // 3. Hitung Day of Year (hari ke-berapa dalam tahun ini)
    const daysInMonth = [0, 31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let dayOfYear = d;
    for (let i = 1; i < m; i++) {
        dayOfYear += daysInMonth[i];
    }

    // 4. Cari JD untuk 1 Januari di tahun tersebut
    const jdJan1 = jd - dayOfYear + 1;

    // 5. Cari hari pada 1 Januari menggunakan jd2w7() 
    // Output jd2w7: 1=Ahad, 2=Senin, 3=Selasa, 4=Rabu, 5=Kamis, 6=Jumat, 7=Sabtu
    const w7Jan1 = jd2w7(jdJan1);

    // Peta Huruf Dominikal (Jika 1 Jan = Ahad -> A, bergeser mundur untuk hari berikutnya)
    const dominicalMap = {
        1: 'A', // 1 Jan = Ahad
        2: 'G', // 1 Jan = Senin
        3: 'F', // 1 Jan = Selasa
        4: 'E', // 1 Jan = Rabu
        5: 'D', // 1 Jan = Kamis
        6: 'C', // 1 Jan = Jumat
        7: 'B'  // 1 Jan = Sabtu
    };

    let hurufTahun = dominicalMap[w7Jan1];

    // Jika kabisat, ada dua huruf. Huruf kedua bergeser 1 hari ke depan dalam siklus mingguan (mundur secara alfabet)
    if (isLeap) {
        const w7Next = (w7Jan1 % 7) + 1;
        hurufTahun += dominicalMap[w7Next];
    }

    // 6. Menentukan Huruf Harian (1 Jan = A, 2 Jan = B, dst)
    const dailyLettersMap = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const hurufHarian = dailyLettersMap[(dayOfYear - 1) % 7];

    return {
        tahun: y,
        hurufTahun: hurufTahun,
        hurufHarian: hurufHarian
    };
}

//Mengonversi JD ke JD pada waktu tengah malam
function jd2midnight(jd) {
  return Math.floor(jd + 0.5) - 0.5;
}

//Mengonversi JD ke Nomor Pawukon (NP)
function jd2np(jd){
  jd = jd2midnight(jd)+64.5;
  const np = (jd%210)+1;
  return np;
}

//Mengonversi NP ke nomor wuku
function np2wuku(np){
  const wuku = Math.floor((np-1)/7)+1;
  return wuku;
}

//Mengonversi JD ke nomor wuku
function jd2wuku(jd){
  const wuku = np2wuku(jd2np(jd));
  return wuku;
}

//Mengonversi NP ke nomor saptawara (w7)
function np2w7(np){
  const w7 = ((np-1)%7)+1;
  return w7;
}

//Mengonversi NP ke nomor pancawara (w5)
function np2w5(np){
  const w5 = (np%5)+1;
  return w5;
}

//Mengonversi NP ke nomor sadwara (w6)
function np2w6(np){
  const w6 = ((np-1)%6)+1;
  return w6;
}

function np2w8(np){
  return (np === 71 || np === 72 || np === 73) ? 7 : ((np-1) % 8) + 1;
}

function np2w9(np){
  return (np < 4) ? 1 : ((np - 4) % 9) + 1;
}

function np2w10Bali(np){
  return (np2neptu75w(np) % 10) + 1;
}

function np2w10Jawa(np){
  return ((np-1)%10)+1;
}

function np2pancasudaAsli(np){
  const kertaaji_w7 = [0, 5, 4, 3, 7, 8, 6, 9];
  const kertaaji_w5 = [0, 5, 9, 7, 4, 8];
  const kertaaji_jumlah = kertaaji_w7[np2w7(np)] + kertaaji_w5[np2w5(np)];
  return ((kertaaji_jumlah-1)%6)+1;
}

function np2pancasudaPawukon (np){
  const kertaaji_w7 = [0, 6, 4, 3, 6, 5, 7, 8];
  const kertaaji_w5 = [0, 5, 9, 7, 4, 8];
  const kertaaji_jumlah = kertaaji_w7[np2w7(np)] + kertaaji_w5[np2w5(np)];
  return ((kertaaji_jumlah-1)%7)+1;
}

function np2rakam(np){
  const kertaaji_w7 = [0, 3, 4, 5, 6, 7, 1, 2];
  const kertaaji_w5 = [0, 2, 3, 4, 5, 1];
  const kertaaji_jumlah = kertaaji_w7[np2w7(np)] + kertaaji_w5[np2w5(np)];
  return ((kertaaji_jumlah-1)%6)+1;
}

function np2paarasan(np){
  return ((np2neptu75w(np)-1) % 10) + 1;
}

//Mengonversi JD ke nomor saptawara (w7)
function jd2w7(jd){
  const w7 = np2w7(jd2np(jd));
  return w7;
}

function jd2w5(jd){
  const w5 = np2w5(jd2np(jd));
  return w5;
}

function jd2w6(jd){
  const w6 = np2w6(jd2np(jd));
  return w6;
}

function jd2w8(jd){
  const w8 = np2w8(jd2np(jd));
  return w8;
}

function jd2w9(jd){
  const w9 = np2w9(jd2np(jd));
  return w9;
}

function jd2w10Bali(jd){
  const w10 = np2w10Bali(jd2np(jd));
  return w10;
}

function jd2w10Jawa(jd){
  const np = jd2np(jd);
  const w10 = ((np-1)%10)+1;
  return w10;
}

function jd2pancaWuku(jd){
  const np = jd2np(jd);
  return ((np-1)%35)+1;
}

function jd2pancasudaAsli(jd){
  return np2pancasudaAsli(jd2np(jd));
}

function jd2pancasudaPawukon(jd){
  return np2pancasudaPawukon(jd2np(jd));
}

function jd2rakam(jd){
  return np2rakam(jd2np(jd));
}

function jd2paarasan(jd){
  return np2paarasan(jd2np(jd));
}


function wuku2ringkelWuku(wuku){
  const ringkelWuku = ((wuku-1)%6)+1;
  return ringkelWuku;
}

function np2ringkelWuku(np){
  const ringkelWuku = wuku2ringkelWuku(np2wuku(np));
  return ringkelWuku;
}

function jd2ringkelWuku(jd){
  const ringkelWuku = np2ringkelWuku(jd2np(jd));
  return ringkelWuku;
}

const neptu_pancawara = [0, 5, 9, 7, 4, 8];
const neptu_saptawara = [0, 5, 4, 3, 7, 8, 6, 9];
const neptu_bulanJawa = [0, 7, 2, 3, 5, 6, 1, 2, 4, 5, 7, 1, 3];
const kurup_bulanJawa = [0, 5, 5, 9, 9, 3, 3, 7, 7, 1, 1, 5, 5];
const neptu_tahunJawa = [0, 1, 5, 3, 7, 4, 2, 6, 3];
const kurup_tahunJawa = [0, 5, 9, 4, 3, 2, 7, 1, 5];
const neptu_windu4Jawa = [0, 3, 12, 19, 16]; //sumber: Bauwarna 2: 1064

function jd2neptu7w(jd){
  const neptu7w = neptu_saptawara[jd2w7(jd)];
  return neptu7w;
}
function jd2neptu5w(jd){
  const neptu5w = neptu_pancawara[jd2w5(jd)];
  return neptu5w;
}
function jd2neptu75w(jd){  
  return jd2neptu7w(jd) + jd2neptu5w(jd);
}

function np2neptu7w(np){
  const neptu7w = neptu_saptawara[np2w7(np)];
  return neptu7w;
}
function np2neptu5w(np){
  const neptu5w = neptu_pancawara[np2w5(np)];
  return neptu5w;
}
function np2neptu75w(np){  
  return np2neptu7w(np) + np2neptu5w(np);
}

function isOdd(number) {
  return number % 2 !== 0;
}

function jd2w1Jawa(jd){
  const w1 = jd/jd;
  return w1;
}

function jd2w1Bali(jd){
  const w1 = isOdd(jd2neptu75w(jd)) ? 1 : 2;
  return w1;
}

function jd2w2Jawa(jd){
  const np = jd2np(jd);
  const w2 = ((np-1)%2)+1;
  return w2;
}

function jd2w2Bali(jd){
  const w2 = isOdd(jd2neptu75w(jd)) ? 2 : 1;
  return w2;
}

function jd2w3(jd){
  const np = jd2np(jd);
  const w3 = ((np-1)%3)+1;
  return w3;
}

function jd2w4(jd){
  const np = jd2np(jd);
  const w4 = (np<71) ? ((np-1)%4)+1 : (np >= 71 && np <= 73) ? 3 : ((np-3)%4)+1;
  return w4;
}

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
  const noTahunJawa = ((tahunJawa-3)%8)+1;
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
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 2) + 1;
}
function jd2windu3Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 3) + 1;
}
function jd2windu4Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 4) + 1;
}
function jd2windu5Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 2) % 5) + 1;
}
function jd2windu6Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 3) % 6) + 1;
}function jd2windu7Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 7) + 1;
}function jd2windu8Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 8) + 1;
}function jd2windu9Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 9) + 1;
}function jd2windu10Jawa(jd){
  const tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 2) % 10) + 1;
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
  const siklus5 = ( (tahun-3)%5 )+1
  return siklus5;
}

function tahunJawa2siklus7(tahun){
  const siklus7 = ( (tahun-7)%7 )+1
  return siklus7;
}

function tahunJawa2siklus12(tahun){
  const siklus12 = ( (tahun-7)%12 )+1
  return siklus12;
}

function tahunJawa2siklus20(tahun){
  const siklus20 = ( (tahun-0)%20 )+1
  return siklus20;
}

function tahunJawa2siklus32(tahun){
  const siklus32 = ( (tahun-11)%32 )+1
  return siklus32;
}

function tahunJawa2siklus60(tahun){
  const siklus60 = ( (tahun-34)%60 )+1
  return siklus60;
}

function tahunJawa2siklus64(tahun){
  const siklus64 = ( (tahun-51)%64 )+1
  return siklus64;
}

function tahunJawa2siklus120(tahun){
  const siklus120 = ( (tahun-67)%120 )+1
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


function jd2masaWuku(jd){
  const nomorMasaWuku = ((jd-238.5)%420)+1;
  const masaWuku = Math.floor((nomorMasaWuku-1)/35)+1;
  const tanggalMasaWuku = ((nomorMasaWuku-1)%35) + 1;
  const tahunMasaWuku = (Math.floor((jd-3178.5)/420)%60)+1;
  const wukuMasa = ((masaWuku+12)%30)+1;

  return{
    tanggalMasaWuku, masaWuku, tahunMasaWuku, nomorMasaWuku, wukuMasa
  }
}

function jd2pranataMangsa(jd) {
    // 1. Ekstraksi ke Gregorian
    const greg = jd2greg(jd);
    const tg = greg.day;
    const bl = greg.month;
    const th = greg.year;

    // 2. Penentuan Siklus Tahun Awal (Mulai 22 Juni)
    let tahunAwal = th;
    if (bl < 6 || (bl === 6 && tg < 22)) {
        tahunAwal = th - 1;
    }

    // 3. Tahun Pranata Mangsa
    // 22 Juni 1855 adalah 1 Kasa Tahun 1 Pranata Mangsa
    const tahunMangsa = tahunAwal - 1854;

    // 4. Deteksi Kabisat Gregorian (berlaku untuk bulan Februari di tahun berikutnya)
    const tahunCekKabisat = tahunAwal + 1;
    const isKabisat = (tahunCekKabisat % 4 === 0 && tahunCekKabisat % 100 !== 0) || (tahunCekKabisat % 400 === 0);

    // 5. Susun Umur Hari Tiap Mangsa (Kawolu di indeks ke-7)
    const umurMangsa = [
        41, // 1. Kasa
        23, // 2. Karo
        24, // 3. Katelu
        25, // 4. Kapat
        27, // 5. Kalima
        43, // 6. Kanem
        43, // 7. Kapitu
        isKabisat ? 27 : 26, // 8. Kawolu (Menyerap kabisat Februari)
        25, // 9. Kasanga
        24, // 10. Kadasa
        23, // 11. Desta
        41  // 12. Sada
    ];

    // 6. Hitung Jarak Hari
    // Dapatkan JD persis pada 22 Juni `tahunAwal`
    const jd22Juni = greg2JD(tahunAwal, 6, 22);
    
    // Total hari sejak 1 Kasa (ditambah 1 agar indeks dimulai dari hari ke-1)
    let sisaHari = Math.floor(jd) - Math.floor(jd22Juni) + 1;

    // 7. Iterasi untuk mencari Bulan dan Tanggal
    let bulanMangsa = 1;
    for (let i = 0; i < 12; i++) {
        let usiaBatas = umurMangsa[i];
        if (sisaHari <= usiaBatas) {
            break;
        }
        sisaHari -= usiaBatas;
        bulanMangsa++;
    }

    const tanggalMangsa = sisaHari;
    const daftar_mangsaPendek = [0, 1, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 1];

    return {
        tanggalMangsa: tanggalMangsa,
        bulanMangsa: bulanMangsa,
        tahunMangsa: tahunMangsa,
        mangsaPendek: daftar_mangsaPendek[bulanMangsa],
        mangsaUtama: (Math.floor((bulanMangsa-1)/3)+1)
    };
}


function jd2sanggrahaMasa(jd) {
    // Membulatkan JD ke Julian Day Number (JDN) terdekat
    // Ditambah 0.5 karena pergantian hari JD dimulai pada tengah hari (12:00 UT)
    const jdn = Math.floor(jd + 0.5);

    // Epoch: 14 Maret 78 M (Gregorian Proleptik) = JDN 1749622
    const EPOCH_JDN = 1749622;

    // Estimasi tahun Sanggraha (Rata-rata panjang tahun Gregorian adalah 365.2425 hari)
    let tahun = Math.floor((jdn - EPOCH_JDN) / 365.2425) + 1;

    // Fungsi internal untuk mendapatkan JDN pada hari pertama di tahun ke-Y
    // Rumus ini secara otomatis menerapkan aturan kabisat Gregorian pada angka Tahun Sanggraha
    function startJDN(y) {
        const elapsedYears = y - 1;
        const leapDays = Math.floor(elapsedYears / 4) - Math.floor(elapsedYears / 100) + Math.floor(elapsedYears / 400);
        return EPOCH_JDN + (365 * elapsedYears) + leapDays;
    }

    // Mengkalibrasi ulang jika estimasi tahun meleset akibat pembulatan/tahun kabisat
    while (startJDN(tahun + 1) <= jdn) {
        tahun++;
    }
    while (startJDN(tahun) > jdn) {
        tahun--;
    }

    // Menentukan tahun kabisat berdasarkan aturan Gregorian proleptik
    // Catatan: Logika ini menerapkan aturan kabisat ke *angka Tahun Sanggraha*.
    // Jika maksud Anda adalah mengikuti kabisat Tahun Masehi-nya, Anda bisa menggantinya menjadi:
    // const isLeap = ((tahun + 77) % 4 === 0 && (tahun + 77) % 100 !== 0) || ((tahun + 77) % 400 === 0);
    const isLeap = (tahun % 4 === 0 && tahun % 100 !== 0) || (tahun % 400 === 0);

    // Definisi umur bulan (1 sampai 12)
    const umurBulan = [30, 30, isLeap ? 33 : 32, 31, 30, 30, 30, 30, 31, 31, 30, 30];

    // Menghitung sisa hari di tahun yang bersangkutan (0-indexed)
    let sisaHari = jdn - startJDN(tahun);
    let bulan = 1;

    // Iterasi untuk mencari bulan dan tanggal yang tepat
    for (let i = 0; i < 12; i++) {
        if (sisaHari < umurBulan[i]) {
            bulan = i + 1;
            break;
        }
        sisaHari -= umurBulan[i];
    }

    // Sisa hari ditambah 1 agar menjadi tanggal berbasis 1
    const tanggal = sisaHari + 1;

    return {
        tanggal: tanggal,
        bulan: bulan,
        tahun: tahun
    };
}

function jd2paliMasa(jd) {
    // Membulatkan JD ke Julian Day Number (JDN) terdekat
    // Ditambah 0.5 karena pergantian hari JD dimulai pada tengah hari (12:00 UT)
    const jdn = Math.floor(jd + 0.5);

    // Epoch: 22 Juni 78 M (Gregorian Proleptik) = JDN 1749722
    const EPOCH_JDN = 1749722;

    // Estimasi tahun Pali Masa (Rata-rata panjang tahun Gregorian adalah 365.2425 hari)
    let tahun = Math.floor((jdn - EPOCH_JDN) / 365.2425) + 1;

    // Fungsi internal untuk mendapatkan JDN pada hari pertama di tahun ke-Y
    // Rumus ini secara otomatis menerapkan aturan kabisat Gregorian pada angka Tahun Pali Masa
    function startJDN(y) {
        const elapsedYears = y - 1;
        const leapDays = Math.floor(elapsedYears / 4) - Math.floor(elapsedYears / 100) + Math.floor(elapsedYears / 400);
        return EPOCH_JDN + (365 * elapsedYears) + leapDays;
    }

    // Mengkalibrasi ulang jika estimasi tahun meleset akibat pembulatan/tahun kabisat
    while (startJDN(tahun + 1) <= jdn) {
        tahun++;
    }
    while (startJDN(tahun) > jdn) {
        tahun--;
    }

    // Menentukan tahun kabisat berdasarkan aturan Gregorian proleptik (berdasarkan angka tahun Pali Masa)
    const isLeap = (tahun % 4 === 0 && tahun % 100 !== 0) || (tahun % 400 === 0);

    // Definisi umur bulan (1 sampai 12)
    // Sesuai dengan spesifikasi: [31, 30, 30, 30, 30, 31, 31, 30, 30, 30, 30, 32/33]
    const umurBulan = [31, 30, 30, 30, 30, 31, 31, 30, 30, 30, 30, isLeap ? 33 : 32];

    // Menghitung sisa hari di tahun yang bersangkutan (0-indexed)
    let sisaHari = jdn - startJDN(tahun);
    let bulan = 1;

    // Iterasi untuk mencari bulan dan tanggal yang tepat
    for (let i = 0; i < 12; i++) {
        if (sisaHari < umurBulan[i]) {
            bulan = i + 1;
            break;
        }
        sisaHari -= umurBulan[i];
    }

    // Sisa hari ditambah 1 agar menjadi tanggal berbasis 1
    const tanggal = sisaHari + 1;

    return {
        tanggal: tanggal,
        bulan: bulan,
        tahun: tahun
    };
}


function jd2purwaMasa(jd) {
    // Membulatkan JD ke Julian Day Number (JDN) terdekat
    // Ditambah 0.5 karena pergantian hari JD dimulai pada tengah hari (12:00 UT)
    const jdn = Math.floor(jd + 0.5);

    // Epoch: 22 Juni 78 M (Gregorian Proleptik) = JDN 1749722
    const EPOCH_JDN = 1749722;

    // Estimasi tahun Purwa Masa (Rata-rata panjang tahun Gregorian adalah 365.2425 hari)
    let tahun = Math.floor((jdn - EPOCH_JDN) / 365.2425) + 1;

    // Fungsi internal untuk mendapatkan JDN pada hari pertama di tahun ke-Y
    // Rumus ini secara otomatis menerapkan aturan kabisat Gregorian pada angka Tahun Purwa Masa
    function startJDN(y) {
        const elapsedYears = y - 1;
        const leapDays = Math.floor(elapsedYears / 4) - Math.floor(elapsedYears / 100) + Math.floor(elapsedYears / 400);
        return EPOCH_JDN + (365 * elapsedYears) + leapDays;
    }

    // Mengkalibrasi ulang jika estimasi tahun meleset akibat pembulatan/tahun kabisat
    while (startJDN(tahun + 1) <= jdn) {
        tahun++;
    }
    while (startJDN(tahun) > jdn) {
        tahun--;
    }

    // Menentukan tahun kabisat berdasarkan aturan Gregorian proleptik (berdasarkan angka tahun Purwa Masa)
    const isLeap = (tahun % 4 === 0 && tahun % 100 !== 0) || (tahun % 400 === 0);

    // Definisi umur bulan (1 sampai 12)
    // Sesuai dengan spesifikasi: [31, 30, 30, 31, 30, 31, 31, 30, 30, 30, 30, 30/31]
    const umurBulan = [31, 30, 30, 31, 30, 31, 31, 30, 30, 30, 30, isLeap ? 31 : 30];

    // Menghitung sisa hari di tahun yang bersangkutan (0-indexed)
    let sisaHari = jdn - startJDN(tahun);
    let bulan = 1;

    // Iterasi untuk mencari bulan dan tanggal yang tepat
    for (let i = 0; i < 12; i++) {
        if (sisaHari < umurBulan[i]) {
            bulan = i + 1;
            break;
        }
        sisaHari -= umurBulan[i];
    }

    // Sisa hari ditambah 1 agar menjadi tanggal berbasis 1
    const tanggal = sisaHari + 1;

    return {
        tanggal: tanggal,
        bulan: bulan,
        tahun: tahun
    };
}



//////////////////////////////////////////////////////////
///////// UTILITIES
//////////////////////////////////////////////////////////

function superscript(text)
{
    text = String(text);
    const map = {
        "0":"⁰", "1":"¹", "2":"²", "3":"³", "4":"⁴",
        "5":"⁵", "6":"⁶", "7":"⁷", "8":"⁸", "9":"⁹",

        "a":"ᵃ", "b":"ᵇ", "c":"ᶜ", "d":"ᵈ", "e":"ᵉ",
        "f":"ᶠ", "g":"ᵍ", "h":"ʰ", "i":"ⁱ", "j":"ʲ",
        "k":"ᵏ", "l":"ˡ", "m":"ᵐ", "n":"ⁿ", "o":"ᵒ",
        "p":"ᵖ", "q":"𐞥", "r":"ʳ", "s":"ˢ", "t":"ᵗ",
        "u":"ᵘ", "v":"ᵛ", "w":"ʷ", "x":"ˣ", "y":"ʸ",
        "z":"ᶻ",

        "A":"ᴬ", "B":"ᴮ", "C":"ꟲ", "D":"ᴰ", "E":"ᴱ",
        "F":"ꟳ", "G":"ᴳ", "H":"ᴴ", "I":"ᴵ", "J":"ᴶ",
        "K":"ᴷ", "L":"ᴸ", "M":"ᴹ", "N":"ᴺ", "O":"ᴼ",
        "P":"ᴾ", "Q":"ꟴ", "R":"ᴿ", "S":"ˢ", "T":"ᵀ",
        "U":"ᵁ", "V":"ⱽ", "W":"ᵂ", "X":"ˣ", "Y":"ʸ",
        "Z":"ᶻ",

        "+":"⁺", "-":"⁻", "=":"⁼", "(":"⁽", ")":"⁾"
    };

    return [...text]
        .map(char => map[char] || char)
        .join("");
}


function subscript(text)
{
    text = String(text);
    const map = {
        "0":"₀", "1":"₁", "2":"₂", "3":"₃", "4":"₄",
        "5":"₅", "6":"₆", "7":"₇", "8":"₈", "9":"₉",

        "a":"ₐ", "e":"ₑ", "h":"ₕ", "i":"ᵢ", "j":"ⱼ",
        "k":"ₖ", "l":"ₗ", "m":"ₘ", "n":"ₙ", "o":"ₒ",
        "p":"ₚ", "r":"ᵣ", "s":"ₛ", "t":"ₜ", "u":"ᵤ",
        "v":"ᵥ", "x":"ₓ",

        "+":"₊", "-":"₋", "=":"₌", "(":"₍", ")":"₎"
    };

    return [...text]
        .map(char => map[char] || char)
        .join("");
}


// ============================================================================
// PENCARIAN HARI BAIK DENGAN METODE SAW
// Data aturan: FAKTOR dan ATURAN_KEGUNAAN di hariBaik.js (format dijelaskan di sana).
// ============================================================================

// "dinamis" : skor = 0,5 + poin / (2 × M)
//             M = potensi poin terbesar (sisi positif atau negatif) tiap kegunaan,
//             dihitung dari data aturan. Tidak ada nilai yang terpotong dan 0,5
//             tetap berarti netral.
// "lama"    : skor = (poin + 4×Σbobot) / (8×Σbobot), dipotong ke 0..1.
//             Perilaku sebelumnya, mengandaikan nilai terbesar hanya 4.
const NORMALISASI_SAW = "dinamis";

const _saw_cacheFaktor = new Map();   // jd -> { namaFaktor: nilai }
const _saw_cacheAturan = {};          // kegunaan -> aturan yang sudah divalidasi, atau null
const _saw_peringatan = new Set();

function _saw_lapor(kunci, tingkat, pesan) {
    if (_saw_peringatan.has(kunci)) return;
    _saw_peringatan.add(kunci);
    console[tingkat](pesan);
}

// Nilai satu faktor pada satu hari. Dihitung sekali per (hari, faktor) lalu dipakai
// bersama oleh semua kegunaan. Faktor kalender hanya bergantung pada JD.
function _saw_nilaiFaktor(jd, nama) {
    let hari = _saw_cacheFaktor.get(jd);
    if (!hari) {
        if (_saw_cacheFaktor.size >= 4000) _saw_cacheFaktor.clear();
        hari = {};
        _saw_cacheFaktor.set(jd, hari);
    }
    if (!(nama in hari)) {
        const v = FAKTOR[nama](jd);
        hari[nama] = typeof v === "boolean" ? (v ? 1 : 0) : v;
    }
    return hari[nama];
}

function bersihkanCacheFaktor() {
    _saw_cacheFaktor.clear();
}

// Memeriksa satu kegunaan dan menyiapkan bentuk siap-hitung.
// Mengembalikan null (dan melapor sekali di console) bila ada kesalahan yang membuat
// hasil tidak bisa dipercaya.
function _saw_siapkan(kegunaan) {
    if (kegunaan in _saw_cacheAturan) return _saw_cacheAturan[kegunaan];

    const sumber = ATURAN_KEGUNAAN[kegunaan];
    if (!sumber) {
        _saw_lapor("tidak-ada:" + kegunaan, "warn",
            `[SAW] Kegunaan "${kegunaan}" belum terdaftar di ATURAN_KEGUNAAN; tidak ada hasil.`);
        return (_saw_cacheAturan[kegunaan] = null);
    }
    if (!Array.isArray(sumber.kriteria) || sumber.kriteria.length === 0) {
        _saw_lapor("kosong:" + kegunaan, "error",
            `[SAW] "${kegunaan}": 'kriteria' harus berupa daftar yang tidak kosong.`);
        return (_saw_cacheAturan[kegunaan] = null);
    }

    const masalah = [];
    const kriteria = sumber.kriteria.map((k, i) => {
        const no = i + 1;
        if (typeof k.f !== "string" || typeof FAKTOR[k.f] !== "function")
            masalah.push(`kriteria ke-${no}: faktor '${k.f}' tidak ada di FAKTOR`);
        if (typeof k.bobot !== "number" || !Number.isFinite(k.bobot))
            masalah.push(`kriteria ke-${no} (${k.f}): bobot belum diisi atau bukan angka`);

        // nilai skalar = nilai saat faktor bernilai 1 (faktor ya/tidak)
        const tabel = typeof k.nilai === "number" ? { 1: k.nilai } : (k.nilai || {});
        for (const [idx, v] of Object.entries(tabel)) {
            if (!Number.isInteger(Number(idx)) || typeof v !== "number" || !Number.isFinite(v))
                masalah.push(`kriteria ke-${no} (${k.f}): nilai '${idx}: ${v}' tidak valid`);
        }
        if (k.bobot === 0 && Object.values(tabel).some(v => v !== 0))
            _saw_lapor(`bobot0:${kegunaan}:${no}`, "warn",
                `[SAW] "${kegunaan}" kriteria ke-${no} (${k.f}) berbobot 0, jadi tidak berpengaruh. Periksa apakah bobotnya belum diisi.`);
        return { f: k.f, bobot: k.bobot, tabel, ket: k.ket || "", larangan: !!k.larangan };
    });

    if (masalah.length) {
        _saw_lapor("salah:" + kegunaan, "error",
            `[SAW] "${kegunaan}" tidak dipakai karena data aturan bermasalah:\n  - ` + masalah.join("\n  - "));
        return (_saw_cacheAturan[kegunaan] = null);
    }

    let positif = 0, negatif = 0, totalBobot = 0;
    for (const k of kriteria) {
        const nilai = Object.values(k.tabel);
        positif += k.bobot * Math.max(0, ...nilai);
        negatif += k.bobot * Math.max(0, ...nilai.map(v => -v));
        totalBobot += k.bobot;
    }
    return (_saw_cacheAturan[kegunaan] = {
        kriteria,
        batasDinamis: Math.max(positif, negatif),
        poinMaksimalLama: 4 * totalBobot
    });
}

/**
 * @param {string} kegunaan     kunci di ATURAN_KEGUNAAN
 * @param {number} JD_awal
 * @param {number} JD_akhir
 * @param {number} batas_nilai  ambang skor minimal (0..1)
 * @returns {Array} [jd, skor, peringkat, rincian]
 *   rincian = daftar [nomorKriteria, nilai, bobot, poin, faktor, ket] untuk kriteria yang
 *   bernilai ≠ 0 pada hari itu. Elemen ke-4 dan seterusnya bersifat tambahan; kode yang
 *   hanya memakai 3 elemen pertama tetap berjalan.
 */
function cariHariBaik_SAW(kegunaan, JD_awal, JD_akhir, batas_nilai) {
    const aturan = _saw_siapkan(kegunaan);
    if (!aturan) return [];

    const totalHari = Math.abs(JD_akhir - JD_awal) + 1;
    const hasil_SAW = [];

    for (let i = 0; i < totalHari; i++) {
        const jd_sekarang = JD_awal + i;

        let total_poin = 0;
        let terlarang = false;
        const rincian = [];

        for (let n = 0; n < aturan.kriteria.length; n++) {
            const k = aturan.kriteria[n];
            const nilai = k.tabel[_saw_nilaiFaktor(jd_sekarang, k.f)] ?? 0;   // tidak ada aturan = 0
            if (nilai === 0) continue;

            if (k.larangan && nilai < 0) { terlarang = true; break; }

            const poin = nilai * k.bobot;
            total_poin += poin;
            rincian.push([n + 1, nilai, k.bobot, poin, k.f, k.ket]);
        }
        if (terlarang) continue;

        let nilai_akhir;
        if (NORMALISASI_SAW === "lama") {
            nilai_akhir = aturan.poinMaksimalLama > 0
                ? (total_poin + aturan.poinMaksimalLama) / (2 * aturan.poinMaksimalLama)
                : 0.5;
        } else {
            nilai_akhir = aturan.batasDinamis > 0
                ? 0.5 + total_poin / (2 * aturan.batasDinamis)
                : 0.5;   // semua nilai 0: tidak ada informasi
        }
        nilai_akhir = Math.max(0, Math.min(1, nilai_akhir));

        if (nilai_akhir >= batas_nilai) {
            hasil_SAW.push({
                jd: jd_sekarang,
                total: parseFloat(nilai_akhir.toFixed(3)),
                rincian
            });
        }
    }

    hasil_SAW.sort((a, b) => b.total - a.total);

    return hasil_SAW.map((item, index) => [item.jd, item.total, index + 1, item.rincian]);
}