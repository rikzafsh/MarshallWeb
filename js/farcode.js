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
  const w10 = np2w10(jd2np(jd));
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
  const ambalJawa = 2587;
  const kurupHijri = 3031;
  const kurupHijriHari = (((kurupHijri-1)/30)*10631)+1;
  const ambalWindu = (kurupHijri-1)/30;
  const ambalTahun = ambalJawa-427;
  const ambalKurup = ambalTahun/120;
  const ambalHari = (((ambalJawa-427)/120)*42524)+1;


function jd2jawa(jd) {
    // A: =INT(jd_midnight(jd)-1917963.5)
    // Asumsi fungsi jd2midnight(jd) sudah ada di farcode.js. Jika tidak, pakai: Math.floor(jd) + 0.5;
    const A = jd2midnight(jd) - 1917963.5; 
    
    // B: =INT(A33/ambalHari)
    const B = Math.floor(A / ambalHari);
    
    // C: =A33-(B33*ambalHari)
    const C = A - (B * ambalHari);
    
    // D: =INT(C33/42524) - INT(C33/42524/ambalKurup)
    const D = Math.floor(C / 42524) - Math.floor(C / 42524 / ambalKurup);
    
    // E: =C33-(D33*42524) ---> INI PERBAIKAN FATAL DARI KODE LAMA!
    const E = C - (D * 42524);
    
    // F: =INT(E33/2835)
    const F = Math.floor(E / 2835);
    
    // G: =E33-(2835*F33)
    const G = E - (2835 * F);
    
    // H: =INT(((G33-INT(G33/2834))/354.36667)+0.0013) ---> PERBAIKAN KONSTANTA 354.36667
    const H = Math.floor(((G - Math.floor(G / 2834)) / 354.36667) + 0.0013);
    
    // I: =G33-ROUND(H33*354.36667, 0) ---> PERBAIKAN KONSTANTA 354.36667
    const I = G - Math.round(H * 354.36667);
    
    // J: =INT((I33-INT(I33/354))/29.5)
    const J = Math.floor((I - Math.floor(I / 354)) / 29.5);
    
    // Tanggal (K33): =I33-ROUND(J33*29.5, 0)+1
    const tanggalJawa = I - Math.round(J * 29.5) + 1;
    
    // Bulan (L33): =J33+1
    const bulanJawa = J + 1;
    
    // Tahun (M33): =(B33*ambalTahun)+(D33*120)+(F33*8)+H33+427
    const tahunJawa = (B * ambalTahun) + (D * 120) + (F * 8) + H + 427;

    return {
        tahunJawa,
        bulanJawa,
        tanggalJawa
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
  const ambalhari = 765433;
  const ambalkrp = 18;
  const ambalthn = 2160;

  const A = Math.floor((tahun_jv - 427) / ambalthn);
  const B = Math.floor(((tahun_jv - 427) - (A * ambalthn)) / 120);
  const C = Math.floor(((tahun_jv - 427) - ((A * ambalthn) + (B * 120))) / 8);
  const D = (tahun_jv - 427) - (A * ambalthn) - (B * 120) - (C * 8);
  const E = bulan_jv - 1;

  const jd = 1917962.5
           + (A * ambalhari)
           + (B * 42524)
           + (C * 2835)
           + Math.round(D * 354.35)
           + Math.round(E * 29.5)
            + tanggal_jv;
  return jd;
}

function jd2noTahunJawa(jd){
  return tahunJawa2noTahunJawa(jd2jawa(jd).tahunJawa);
}

function jd2windu2Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 2) + 1;
}
function jd2windu3Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 3) + 1;
}
function jd2windu4Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 4) + 1;
}
function jd2windu5Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 2) % 5) + 1;
}
function jd2windu6Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 3) % 6) + 1;
}function jd2windu7Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 7) + 1;
}function jd2windu8Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 8) + 1;
}function jd2windu9Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return ((Math.floor((tahunJawa - 75) / 8) - 0) % 9) + 1;
}function jd2windu10Jawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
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
  tahunJawa = jd2jawa(jd).tahunJawa;
  return jawa2jd(1,1,tahunJawa+1) - 1;
}

function jd2hariAwalTahunJawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return jawa2jd(1,1,tahunJawa);
}

function jd2hariAwalWinduJawa(jd){
  return jawa2jd(1,1,jd2tahunAwalWinduJawa(jd));
}

function jd2hariAwalKurupJawa(jd){
  return jawa2jd(1,1,jd2tahunAwalKurupJawa(jd));
}

function jd2tahunAwalWinduJawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  noTahunJawa = tahunJawa2noTahunJawa(tahunJawa);
  return tahunJawa-noTahunJawa+1;
}

function jd2tahunAwalKurupJawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  return Math.floor((tahunJawa - 67) / 120) * 120 + 67;
}

function jd2urutanTahunDalamKurupJawa(jd){
  return jd2jawa(jd).tahunJawa - jd2tahunAwalKurupJawa(jd) + 1;
}

function jd2urutanWinduDalamKurupJawa(jd){
  return Math.floor((jd2tahunAwalWinduJawa(jd) - jd2tahunAwalKurupJawa(jd))/8) + 1;
}

function jd2kurupJawa(jd){
  jdAwalKurup = jd2hariAwalKurupJawa(jd);
  w7 = jd2w7(jdAwalKurup);
  w5 = jd2w5(jdAwalKurup);
  wuku = jd2wuku(jdAwalKurup);
  return {
    w7, w5, wuku
  };
}

function tahunJawa2siklus5(tahun){
  siklus5 = ( (tahun-3)%5 )+1
  return siklus5;
}

function tahunJawa2siklus7(tahun){
  siklus7 = ( (tahun-7)%7 )+1
  return siklus7;
}

function tahunJawa2siklus12(tahun){
  siklus12 = ( (tahun-7)%12 )+1
  return siklus12;
}

function tahunJawa2siklus20(tahun){
  siklus20 = ( (tahun-0)%20 )+1
  return siklus20;
}

function tahunJawa2siklus32(tahun){
  siklus32 = ( (tahun-11)%32 )+1
  return siklus32;
}

function tahunJawa2siklus60(tahun){
  siklus60 = ( (tahun-34)%60 )+1
  return siklus60;
}

function tahunJawa2siklus64(tahun){
  siklus64 = ( (tahun-51)%64 )+1
  return siklus64;
}

function tahunJawa2siklus120(tahun){
  siklus120 = ( (tahun-67)%120 )+1
  return siklus120;
}

function tahunJawa2kaliSengara(tahun){
  return tahun - 524;
}



function jd2hariAkhirBulanJawa(jd){
  tahunJawa = jd2jawa(jd).tahunJawa;
  bulanJawa = jd2jawa(jd).bulanJawa;
  if(bulanJawa == 12){
    bulanJawaBerikut = 1;
    tahunJawaBerikut = tahunJawa+1;
  } else {
    bulanJawaBerikut = bulanJawa+1;
    tahunJawaBerikut = tahunJawa;
  }
  return jawa2jd(1,bulanJawaBerikut,tahunJawaBerikut) - 1;
}

function jd2hariAwalBulanJawa(jd){
  bulanJawa = jd2jawa(jd).bulanJawa;
  tahunJawa = jd2jawa(jd).tahunJawa;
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

function cekPrimbon(jd) {

    return Object.values(window)
        .filter(fn =>
            typeof fn === "function" &&
            fn.name &&
            fn.name !== "cekPrimbon"
        )
        .map(fn => {

            try {
                return {
                    fungsi: fn.name,
                    hasil: fn(jd)
                };
            } catch {
                return null;
            }

        })
        .filter(item =>
            item &&
            item.hasil &&
            item.hasil.result === true
        )
        .flatMap(item =>
            item.hasil.data.map(data => ({
                fungsi: item.fungsi,
                ...data
            }))
        );
}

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
    // (Diasumsikan kamu sudah punya jd2greg, tapi kita bisa pakai objek Date JS 
    // atau rumus jika tidak ada. Di sini kita pakai jd2greg jika library farcode.js kamu punya)
    const greg = typeof jd2greg === "function" ? jd2greg(jd) : fallbackJdToGregorian(jd);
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
    const jd22Juni = typeof greg2jd === "function" ? greg2jd(22, 6, tahunAwal) : fallbackGregorianToJd(22, 6, tahunAwal);
    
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



// --- HELPER FUNCTIONS (JAGA-JAGA JIKA farcode.js TIDAK PUNYA FUNGSI INI) ---

function fallbackJdToGregorian(jd) {
    let z = Math.floor(jd + 0.5);
    let f = (jd + 0.5) - z;
    let alpha = Math.floor((z - 1867216.25) / 36524.25);
    let a = z + 1 + alpha - Math.floor(alpha / 4);
    let b = a + 1524;
    let c = Math.floor((b - 122.1) / 365.25);
    let d = Math.floor(365.25 * c);
    let e = Math.floor((b - d) / 30.6001);

    let day = b - d - Math.floor(30.6001 * e) + f;
    let month = e < 14 ? e - 1 : e - 13;
    let year = month > 2 ? c - 4716 : c - 4715;

    return { day: Math.floor(day), month, year };
}

function fallbackGregorianToJd(d, m, y) {
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    let a = Math.floor(y / 100);
    let b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}

function formatUTC7(date)
{
    return date.toLocaleTimeString(
        "en-GB",
        {
            timeZone: "Asia/Jakarta",
            hour12: false
        }
    );
}



//==================================
//===    KALENDER JAWA KUNO      ===
//==================================

const J2000 = 2451545.0; // Konstanta global

// ---------------------------------------------------------
// 1. FUNGSI ASTRONOMI DASAR (TIDAK BERUBAH)
// ---------------------------------------------------------
function getLahiriAyanamsa(jd, useTrueLahiri = true) {
  const T = (jd - 2451545.0) / 36525;
  let ayanamsa = 23.85678861 + (1.39662778 * T) + (0.00030833 * T * T);
  
  if (useTrueLahiri) {
    const omega = 125.04452 - (1934.136261 * T);
    const omegaRad = (omega * Math.PI) / 180;
    const deltaPsi = -17.201 * Math.sin(omegaRad);
    ayanamsa += deltaPsi / 3600;
  }
  return ayanamsa;
}

function getSiderealLongitude(body, time_obj, ayanamsa) {
    const vecJ2000 = Astronomy.GeoVector(body, time_obj, true);
    const jd = time_obj.ut;
    const T = (jd - 2451545.0) / 36525.0;

    const zeta = (2306.2181 * T + 0.30188 * T * T) * Math.PI / (180 * 3600);
    const z = (2306.2181 * T + 1.09468 * T * T) * Math.PI / (180 * 3600);
    const theta = (2004.3109 * T - 0.42665 * T * T) * Math.PI / (180 * 3600);

    const cx = Math.cos(zeta), sx = Math.sin(zeta);
    const cz = Math.cos(z), sz = Math.sin(z);
    const ct = Math.cos(theta), st = Math.sin(theta);

    const r11 = cx * ct * cz - sx * sz;
    const r12 = -sx * ct * cz - cx * sz;
    const r13 = -st * cz;
    const r21 = cx * ct * sz + sx * cz;
    const r22 = -sx * ct * sz + cx * cz;
    const r23 = -st * sz;
    const r31 = cx * st;
    const r32 = -sx * st;
    const r33 = ct;

    const x_date = r11 * vecJ2000.x + r12 * vecJ2000.y + r13 * vecJ2000.z;
    const y_date = r21 * vecJ2000.x + r22 * vecJ2000.y + r23 * vecJ2000.z;
    const z_date = r31 * vecJ2000.x + r32 * vecJ2000.y + r33 * vecJ2000.z;

    const omega = 125.04452 - 1934.136261 * T;
    const omegaRad = omega * Math.PI / 180;
    
    const deltaPsi = (-17.20 * Math.sin(omegaRad)) / 3600;
    const deltaEps = (9.20 * Math.cos(omegaRad)) / 3600; 

    const eps0 = 23.43929111 - 0.013004167 * T;
    const eps = (eps0 + deltaEps) * Math.PI / 180;

    const cosEps = Math.cos(eps);
    const sinEps = Math.sin(eps);

    const x_ecl = x_date;
    const y_ecl = y_date * cosEps + z_date * sinEps;

    let lonTropical = Math.atan2(y_ecl, x_ecl) * 180 / Math.PI;
    lonTropical += deltaPsi;

    let lonSidereal = (lonTropical - ayanamsa) % 360;
    if (lonSidereal < 0) lonSidereal += 360;

    return lonSidereal;
}

// ---------------------------------------------------------
// 2. FUNGSI UTILITAS BARU (PEMECAHAN REDUNDANSI)
// ---------------------------------------------------------

// A. Mencari Waktu Terbit Matahari (Hari ini & Esok)
function getSunriseDataHindu(jd, lat, long, elev) {
    const jsDate = new Date((jd - 2440587.5) * 86400000);
    const startJsDate = new Date(Date.UTC(
      jsDate.getUTCFullYear(), jsDate.getUTCMonth(), jsDate.getUTCDate() - 1, 12, 0, 0
    ));
    const observer = new Astronomy.Observer(lat, long, elev);
    
    // KRITERIA HINDU: Pusat Geometris = 0° (Tanpa Refraksi).
    // Karena Astronomy Engine memakai Apparent Altitude (dengan refraksi),
    // maka saat pusat geometris murni = 0, posisi tampak (apparent)-nya adalah +0.5667 derajat (34 arcminutes)
    const targetAltHindu = 34 / 60; // Hasilnya ~ 0.566667 derajat
    
    const calc_sunrise_obj = Astronomy.SearchAltitude(Astronomy.Body.Sun, observer, +1, startJsDate, 1, targetAltHindu);
    if (!calc_sunrise_obj) return null;
    
    const nextJsDate = new Date(startJsDate.getTime() + 86400000);
    const next_sunrise_obj = Astronomy.SearchAltitude(Astronomy.Body.Sun, observer, +1, nextJsDate, 1, targetAltHindu);
    
    return {
        calc_sunrise_obj,
        ut_sunrise: calc_sunrise_obj.ut,
        ut_sunrise_next: next_sunrise_obj ? next_sunrise_obj.ut : (calc_sunrise_obj.ut + 1.0)
    };
}

function getSunriseDataAstronomical(jd, lat, long, elev) {
    const jsDate = new Date((jd - 2440587.5) * 86400000);
    const startJsDate = new Date(Date.UTC(
      jsDate.getUTCFullYear(), jsDate.getUTCMonth(), jsDate.getUTCDate() - 1, 12, 0, 0
    ));
    const observer = new Astronomy.Observer(lat, long, elev);
    
    // SearchRiseSet otomatis menggunakan target elevasi ~ -0.833 derajat
    const calc_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startJsDate, 1);
    if (!calc_sunrise_obj) return null;
    
    const nextJsDate = new Date(startJsDate.getTime() + 86400000);
    const next_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, nextJsDate, 1);
    
    return {
        calc_sunrise_obj,
        ut_sunrise: calc_sunrise_obj.ut,
        ut_sunrise_next: next_sunrise_obj ? next_sunrise_obj.ut : (calc_sunrise_obj.ut + 1.0)
    };
}

// B. Menghitung Bujur Matahari, Bulan, Selisih, dan Jumlahnya
function getAstroPositions(time_val) {
    const time_obj = typeof time_val === 'number' ? new Astronomy.AstroTime(time_val) : time_val;
    const ayanamsa = getLahiriAyanamsa(time_obj.ut);
    const sun_long = getSiderealLongitude(Astronomy.Body.Sun, time_obj, ayanamsa);
    const moon_long = getSiderealLongitude(Astronomy.Body.Moon, time_obj, ayanamsa);
    
    let diff = (moon_long - sun_long) % 360;
    if (diff < 0) diff += 360;
    
    let sum = (sun_long + moon_long) % 360;
    if (sum < 0) sum += 360;

    return { ayanamsa, sun_long, moon_long, diff, sum };
}

// C. Iterasi Pencari Presisi Waktu (Menggantikan loop for 3x)
function findExactEndTime(ut_est, targetValue, mode, speed) {
    let ut_end = ut_est;
    for (let i = 0; i < 3; i++) {
        let pos = getAstroPositions(ut_end);
        let currentVal = mode === 'diff' ? pos.diff :
                         mode === 'moon' ? pos.moon_long :
                         mode === 'sum' ? pos.sum : 0;
        
        let error = targetValue - currentVal;
        if (error < -180) error += 360;
        if (error > 180) error -= 360;
        ut_end += (error / speed);
    }
    return ut_end;
}

// D. Generator Variabel Legacy (A, B, jd2, format timezone)
function getLegacyOutputs(jd, ut_sunrise, timezone) {
    const calc_sunrise = ut_sunrise + J2000;
    const jd2 = jd - 0.5;
    const A = jd2 - 2415018 + (timezone / 24);
    const B = calc_sunrise - (timezone / 24) - 2415018;
    return { calc_sunrise, jd2, A, B };
}

// ---------------------------------------------------------
// 3. FUNGSI UTAMA KALENDER (SUDAH DIREFACTOR)
// ---------------------------------------------------------

function jd2tithi(jd, lat, long, elev, timezone) {
    const sunrise = getSunriseDataHindu(jd, lat, long, elev);
    if (!sunrise) return null;
    
    const pos = getAstroPositions(sunrise.calc_sunrise_obj);
    const speed = 12.190749;

    const lunarDay1 = Math.floor(pos.diff / 12) + 1;
    const tithi1 = (lunarDay1 % 15 === 0) ? 15 : (lunarDay1 % 15);
    const paksa1 = lunarDay1 <= 15 ? 1 : 2;

    const targetDiff1 = lunarDay1 * 12; 
    let ut_end1_est = sunrise.ut_sunrise + ((targetDiff1 - pos.diff) / speed);
    let ut_end1 = findExactEndTime(ut_end1_est, targetDiff1, 'diff', speed);

    let tithi2 = null, paksa2 = null, ut_end2 = null;
    if (ut_end1 < sunrise.ut_sunrise_next) {
        let lunarDay2 = lunarDay1 + 1;
        if (lunarDay2 > 30) lunarDay2 -= 30;
        
        let targetDiff2 = lunarDay2 * 12;
        let ut_end2_est = ut_end1 + (12 / speed);
        let ut_end2_exact = findExactEndTime(ut_end2_est, targetDiff2, 'diff', speed);
        
        if (ut_end2_exact < sunrise.ut_sunrise_next) {
            tithi2 = (lunarDay2 % 15 === 0) ? 15 : (lunarDay2 % 15);
            paksa2 = lunarDay2 <= 15 ? 1 : 2;
            ut_end2 = ut_end2_exact;
        }
    }

    const legacy = getLegacyOutputs(jd, sunrise.ut_sunrise, timezone);
    const jd_sunrise_next = sunrise.ut_sunrise_next + J2000;
    
    return {
      sun_long: pos.sun_long, moon_long: pos.moon_long, ayanamsa: pos.ayanamsa, 
      calc_sunrise: legacy.calc_sunrise, jd2: legacy.jd2, A: legacy.A, B: legacy.B,
      tithi1, paksa1, tithi1_end: ut_end1 + J2000, 
      tithi1_end_str: format_end_jyotisa(ut_end1 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone),
      tithi2, paksa2, tithi2_end: ut_end2 ? ut_end2 + J2000 : null, 
      tithi2_end_str: ut_end2 ? format_end_jyotisa(ut_end2 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone) : ""
    };
}

function jd2naksatra(jd, lat, long, elev, timezone) {
    const sunrise = getSunriseDataHindu(jd, lat, long, elev);
    if (!sunrise) return null;
    
    const pos = getAstroPositions(sunrise.calc_sunrise_obj);
    const span = 360 / 27; // 13.333333
    const speed = 13.176358; 

    const naksatra1 = Math.floor(pos.moon_long / span) + 1;
    let sisaDerajat1 = (naksatra1 * span) - pos.moon_long; 
    if (sisaDerajat1 < 0) sisaDerajat1 += 360;
    
    let ut_end1_est = sunrise.ut_sunrise + (sisaDerajat1 / speed);
    let ut_end1 = findExactEndTime(ut_end1_est, naksatra1 * span, 'moon', speed);

    let naksatra2 = null, ut_end2 = null;
    if (ut_end1 < sunrise.ut_sunrise_next) {
        let naksatra2_idx = naksatra1 + 1 > 27 ? (naksatra1 + 1) - 27 : naksatra1 + 1;
        let ut_end2_est = ut_end1 + (span / speed);
        let ut_end2_exact = findExactEndTime(ut_end2_est, naksatra2_idx * span, 'moon', speed);
        
        if (ut_end2_exact < sunrise.ut_sunrise_next) {
            naksatra2 = naksatra2_idx;
            ut_end2 = ut_end2_exact;
        }
    }

    const legacy = getLegacyOutputs(jd, sunrise.ut_sunrise, timezone);
    const jd_sunrise_next = sunrise.ut_sunrise_next + J2000;

    return {
      moon_long: pos.moon_long, ayanamsa: pos.ayanamsa, 
      calc_sunrise: legacy.calc_sunrise, jd2: legacy.jd2, A: legacy.A, B: legacy.B,
      naksatra1, naksatra1_end: ut_end1 + J2000, 
      naksatra1_end_str: format_end_jyotisa(ut_end1 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone),
      naksatra2, naksatra2_end: ut_end2 ? ut_end2 + J2000 : null, 
      naksatra2_end_str: ut_end2 ? format_end_jyotisa(ut_end2 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone) : ""
    };
}

function jd2yoga(jd, lat, long, elev, timezone) {
    const sunrise = getSunriseDataHindu(jd, lat, long, elev);
    if (!sunrise) return null;
    
    const pos = getAstroPositions(sunrise.calc_sunrise_obj);
    const span = 360 / 27; 
    const speed = 14.167; 

    const yoga1 = Math.floor(pos.sum / span) + 1;
    let sisaDerajat1 = (yoga1 * span) - pos.sum; 
    if (sisaDerajat1 < 0) sisaDerajat1 += 360;
    
    let ut_end1_est = sunrise.ut_sunrise + (sisaDerajat1 / speed);
    let ut_end1 = findExactEndTime(ut_end1_est, yoga1 * span, 'sum', speed);

    let yoga2 = null, ut_end2 = null;
    if (ut_end1 < sunrise.ut_sunrise_next) {
        let yoga2_idx = yoga1 + 1 > 27 ? (yoga1 + 1) - 27 : yoga1 + 1;
        let ut_end2_est = ut_end1 + (span / speed);
        let ut_end2_exact = findExactEndTime(ut_end2_est, yoga2_idx * span, 'sum', speed);
        
        if (ut_end2_exact < sunrise.ut_sunrise_next) {
            yoga2 = yoga2_idx;
            ut_end2 = ut_end2_exact;
        }
    }

    const legacy = getLegacyOutputs(jd, sunrise.ut_sunrise, timezone);
    const jd_sunrise_next = sunrise.ut_sunrise_next + J2000;

    return {
      sun_long: pos.sun_long, moon_long: pos.moon_long, sumLong: pos.sum, ayanamsa: pos.ayanamsa, 
      calc_sunrise: legacy.calc_sunrise, jd2: legacy.jd2, A: legacy.A, B: legacy.B,
      yoga1, yoga1_end: ut_end1 + J2000, 
      yoga1_end_str: format_end_jyotisa(ut_end1 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone),
      yoga2, yoga2_end: ut_end2 ? ut_end2 + J2000 : null, 
      yoga2_end_str: ut_end2 ? format_end_jyotisa(ut_end2 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone) : ""
    };
}

function jd2karana(jd, lat, long, elev, timezone) {
    const sunrise = getSunriseDataHindu(jd, lat, long, elev);
    if (!sunrise) return null;
    
    const pos = getAstroPositions(sunrise.calc_sunrise_obj);
    const span = 6;    
    const speed = 12.190749; 

    const current_seq = Math.floor(pos.diff / span) + 1;
    
    // Karana 1
    const karana1 = ((current_seq - 1) % 60) + 1;
    let target1 = current_seq * span; 
    let ut_end1_est = sunrise.ut_sunrise + ((target1 - pos.diff) / speed);
    let ut_end1 = findExactEndTime(ut_end1_est, target1, 'diff', speed);

    // Karana 2
    let seq2 = current_seq + 1;
    const karana2 = ((seq2 - 1) % 60) + 1;
    let ut_end2_est = ut_end1 + (span / speed);
    let ut_end2 = findExactEndTime(ut_end2_est, seq2 * span, 'diff', speed);

    // Karana 3
    let karana3 = null, ut_end3 = null;
    if (ut_end2 < sunrise.ut_sunrise_next) {
        let seq3 = current_seq + 2;
        let ut_end3_est = ut_end2 + (span / speed);
        let ut_end3_exact = findExactEndTime(ut_end3_est, seq3 * span, 'diff', speed);
        
        if (ut_end3_exact < sunrise.ut_sunrise_next) {
            karana3 = ((seq3 - 1) % 60) + 1;
            ut_end3 = ut_end3_exact;
        }
    }

    const legacy = getLegacyOutputs(jd, sunrise.ut_sunrise, timezone);
    const jd_sunrise_next = sunrise.ut_sunrise_next + J2000;

    return {
      sun_long: pos.sun_long, moon_long: pos.moon_long, ayanamsa: pos.ayanamsa, 
      calc_sunrise: legacy.calc_sunrise, jd2: legacy.jd2, A: legacy.A, B: legacy.B,
      karana1, karana1_end: ut_end1 + J2000, 
      karana1_end_str: format_end_jyotisa(ut_end1 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone),
      karana2, karana2_end: ut_end2 + J2000, 
      karana2_end_str: format_end_jyotisa(ut_end2 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone),
      karana3, karana3_end: ut_end3 ? ut_end3 + J2000 : null, 
      karana3_end_str: ut_end3 ? format_end_jyotisa(ut_end3 + J2000, legacy.calc_sunrise, jd_sunrise_next, timezone) : ""
    };
}


function format_end_jyotisa(tithi_end, jd_sunrise, jd_sunrise_next, timezone) {
    if (!tithi_end) return "--:--";

    // 1. Jika tithi berakhir melebihi atau persis pada fajar esok hari
    if (tithi_end >= jd_sunrise_next) {
        return "-";
    }

    // 2. Cari batas Tengah Malam (00:00) lokal esok hari berdasarkan Sunrise hari ini
    const unixSunriseMs = (jd_sunrise - 2440587.5) * 86400000;
    const localSunriseDate = new Date(unixSunriseMs + (timezone * 3600000));
    
    const nextMidnightLocal = Date.UTC(
        localSunriseDate.getUTCFullYear(),
        localSunriseDate.getUTCMonth(),
        localSunriseDate.getUTCDate() + 1, // Masuk tanggal baru sipil
        0, 0, 0, 0                         // Jam 00:00:00
    );
    // Kembalikan batas tengah malam tersebut ke format Julian Date murni (UTC)
    const jd_midnight = (nextMidnightLocal / 86400000) + 2440587.5 - (timezone / 24);

    // 3. Konversi tithi_end ke format string Jam:Menit waktu lokal
    const unixEndMs = (tithi_end - 2440587.5) * 86400000;
    const localEndDate = new Date(unixEndMs + (timezone * 3600000));
    
    const hours = localEndDate.getUTCHours().toString().padStart(2, '0');
    const minutes = localEndDate.getUTCMinutes().toString().padStart(2, '0');
    let timeStr = `${hours}:${minutes}`;

    // 4. Jika tithi berakhir pasca-tengah malam sipil namun sebelum fajar esok hari
    if (tithi_end >= jd_midnight) {
        timeStr += "*";
    }

    return timeStr;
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