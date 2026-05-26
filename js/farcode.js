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
  return (np === 71 || np === 72 || np === 73) ? 7 : (np % 8) + 1;
}

function np2w9(np){
  return (np < 4) ? 1 : ((np - 4) % 9) + 1;
}

function np2w10(np){
  return (np2neptu75w(np) % 10) + 1;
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

function jd2w10(jd){
  const w10 = np2w10(jd2np(jd));
  return w10;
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

function jd2w1(jd){
  const w1 = isOdd(jd2neptu75w(jd)) ? 1 : 2;
  return w1;
}

function jd2w2(jd){
  const w2 = isOdd(jd2neptu75w(jd)) ? 1 : 2;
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

function getLahiriAyanamsa(jd, useTrueLahiri = true) {
  // T adalah abad Julian dari epoch J2000.0 (JD 2451545.0)
  const T = (jd - 2451545.0) / 36525;
  
  // 1. Hitung Mean Lahiri Ayanamsa Standar Resmi N.C. Lahiri
  let ayanamsa = 23.85678861 + (1.39662778 * T) + (0.00030833 * T * T);
  
  // 2. Tambahkan koreksi Nutasi untuk mendapatkan True Lahiri
  if (useTrueLahiri) {
    // Hitung bujur rata-rata Moon's Ascending Node (Omega)
    const omega = 125.04452 - (1934.136261 * T);
    const omegaRad = (omega * Math.PI) / 180;
    
    // Komponen utama Nutation in Longitude dalam detik busur (arcseconds)
    const deltaPsi = -17.201 * Math.sin(omegaRad);
    
    // Konversi detik busur ke derajat lalu tambahkan ke ayanamsa
    ayanamsa += deltaPsi / 3600;
  }
  
  return ayanamsa;
}

function getSiderealLongitude(body, time_obj, ayanamsa) {
    // 1. Dapatkan vektor geosentris di frame J2000 Equatorial
    const vecJ2000 = Astronomy.GeoVector(body, time_obj, true);
    const jd = time_obj.ut;
    
    // Julian centuries sejak epoch J2000.0
    const T = (jd - 2451545.0) / 36525.0;

    // --- PRECESION: J2000 ke Equatorial of Date (IAU 2000) ---
    const zeta = (2306.2181 * T + 0.30188 * T * T) * Math.PI / (180 * 3600);
    const z = (2306.2181 * T + 1.09468 * T * T) * Math.PI / (180 * 3600);
    const theta = (2004.3109 * T - 0.42665 * T * T) * Math.PI / (180 * 3600);

    const cx = Math.cos(zeta), sx = Math.sin(zeta);
    const cz = Math.cos(z), sz = Math.sin(z);
    const ct = Math.cos(theta), st = Math.sin(theta);

    // Elemen Matriks Rotasi Presesi
    const r11 = cx * ct * cz - sx * sz;
    const r12 = -sx * ct * cz - cx * sz;
    const r13 = -st * cz;
    const r21 = cx * ct * sz + sx * cz;
    const r22 = -sx * ct * sz + cx * cz;
    const r23 = -st * sz;
    const r31 = cx * st;
    const r32 = -sx * st;
    const r33 = ct;

    // Vektor Equatorial of Date
    const x_date = r11 * vecJ2000.x + r12 * vecJ2000.y + r13 * vecJ2000.z;
    const y_date = r21 * vecJ2000.x + r22 * vecJ2000.y + r23 * vecJ2000.z;
    const z_date = r31 * vecJ2000.x + r32 * vecJ2000.y + r33 * vecJ2000.z;

    // --- NUTASI & KEMIRINGAN EKLIPTIKA ---
    const omega = 125.04452 - 1934.136261 * T;
    const omegaRad = omega * Math.PI / 180;
    
    const deltaPsi = (-17.20 * Math.sin(omegaRad)) / 3600; // Nutasi bujur (derajat)
    const deltaEps = (9.20 * Math.cos(omegaRad)) / 3600;   // Nutasi kemiringan (derajat)

    // Obliquity (Kemiringan Ekliptika) Sesungguhnya
    const eps0 = 23.43929111 - 0.013004167 * T;
    const eps = (eps0 + deltaEps) * Math.PI / 180;

    const cosEps = Math.cos(eps);
    const sinEps = Math.sin(eps);

    // Putar ke bidang Ekliptika (Ecliptic of Date)
    const x_ecl = x_date;
    const y_ecl = y_date * cosEps + z_date * sinEps;

    // 2. Hitung Bujur Tropis (Sayana) dalam derajat
    let lonTropical = Math.atan2(y_ecl, x_ecl) * 180 / Math.PI;
    
    // Tambahkan koreksi Nutasi untuk mendapatkan True Tropical Longitude
    lonTropical += deltaPsi;

    // 3. Konversi ke Bujur Sidereal (Nirayana) dengan mengurangi Ayanamsa
    let lonSidereal = (lonTropical - ayanamsa) % 360;
    if (lonSidereal < 0) lonSidereal += 360;

    return lonSidereal;
}

function jd2tithi(jd, lat, long, elev, timezone){
    const J2000 = 2451545.0; // Konstanta konversi ke Julian Date Penuh
    const jsDate = new Date((jd - 2440587.5) * 86400000);
    
    const startJsDate = new Date(Date.UTC(
      jsDate.getUTCFullYear(), 
      jsDate.getUTCMonth(), 
      jsDate.getUTCDate() - 1, 
      12, 0, 0
    ));
    
    const observer = new Astronomy.Observer(lat, long, elev);
    
    // 1. Matahari terbit hari ini (Gunakan awalan 'ut_' untuk menandakan J2000 Days)
    const calc_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startJsDate, 1);
    if (!calc_sunrise_obj) {
      console.error("Matahari terbit tidak ditemukan.");
      return null;
    }
    const ut_sunrise = calc_sunrise_obj.ut; // KEMBALI SEPERTI GAMBAR 1 (9722.44)
    
    // 2. Matahari terbit esok hari (J2000 Days)
    const nextJsDate = new Date(startJsDate.getTime() + 86400000);
    const next_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, nextJsDate, 1);
    const ut_sunrise_next = next_sunrise_obj ? next_sunrise_obj.ut : (ut_sunrise + 1.0);
  
    // 3. Hitung Ayanamsa & Bujur Sidereal (Nilai kembali normal & akurat!)
    const ayanamsa = getLahiriAyanamsa(ut_sunrise); 
    const sun_long = getSiderealLongitude(Astronomy.Body.Sun, calc_sunrise_obj, ayanamsa);
    const moon_long = getSiderealLongitude(Astronomy.Body.Moon, calc_sunrise_obj, ayanamsa);
    
    let diff = moon_long - sun_long;
    while (diff < 0) { diff += 360; }
    diff = diff % 360;
    
    // --- HITUNG TITHI 1 ---
    const lunarDay1 = Math.floor(diff / 12) + 1;
    const tithi1 = (lunarDay1 % 15 === 0) ? 15 : (lunarDay1 % 15);
    const paksa1 = lunarDay1 <= 15 ? 1 : 2;
  
    // --- HITUNG WAKTU BERAKHIRNYA TITHI 1 (Internal loop memakai J2000 Days)
    const targetDiff1 = lunarDay1 * 12; 
    let sisaDerajat1 = targetDiff1 - diff; 
    let ut_end1 = ut_sunrise + (sisaDerajat1 / 12.190749);
    
    for (let i = 0; i < 3; i++) {
        let timeEnd = new Astronomy.AstroTime(ut_end1); // AstroTime menerima J2000 Days murni
        let sunE = getSiderealLongitude(Astronomy.Body.Sun, timeEnd, getLahiriAyanamsa(ut_end1));
        let moonE = getSiderealLongitude(Astronomy.Body.Moon, timeEnd, getLahiriAyanamsa(ut_end1));
        let diffE = (moonE - sunE) % 360;
        if (diffE < 0) diffE += 360;
        let errorDerajat = targetDiff1 - diffE;
        if (errorDerajat < -180) errorDerajat += 360;
        if (errorDerajat > 180) errorDerajat -= 360;
        ut_end1 += (errorDerajat / 12.190749);
    }

    // --- DETEKSI & HITUNG TITHI 2 (KSAYA TITHI) ---
    let tithi2 = null;
    let paksa2 = null;
    let ut_end2 = null;
    
    if (ut_end1 < ut_sunrise_next) {
        let lunarDay2 = lunarDay1 + 1;
        if (lunarDay2 > 30) lunarDay2 -= 30;
        
        let targetDiff2 = lunarDay2 * 12;
        let ut_end2_est = ut_end1 + (12 / 12.190749);
        
        for (let i = 0; i < 3; i++) {
            let timeEnd2 = new Astronomy.AstroTime(ut_end2_est);
            let sunE2 = getSiderealLongitude(Astronomy.Body.Sun, timeEnd2, getLahiriAyanamsa(ut_end2_est));
            let moonE2 = getSiderealLongitude(Astronomy.Body.Moon, timeEnd2, getLahiriAyanamsa(ut_end2_est));
            let diffE2 = (moonE2 - sunE2) % 360;
            if (diffE2 < 0) diffE2 += 360;
            let errorDerajat2 = targetDiff2 - diffE2;
            if (errorDerajat2 < -180) errorDerajat2 += 360;
            if (errorDerajat2 > 180) errorDerajat2 -= 360;
            ut_end2_est += (errorDerajat2 / 12.190749);
        }
        
        if (ut_end2_est < ut_sunrise_next) {
            tithi2 = (lunarDay2 % 15 === 0) ? 15 : (lunarDay2 % 15);
            paksa2 = lunarDay2 <= 15 ? 1 : 2;
            ut_end2 = ut_end2_est;
        }
    }
  
    // ====================================================================
    // KONVERSI KE FULL JULIAN DATE KHAS UNTUK OUTPUT (2461267.xxxx)
    // ====================================================================
    const calc_sunrise = ut_sunrise + J2000; 
    const tithi1_end = ut_end1 + J2000;
    const tithi2_end = ut_end2 ? (ut_end2 + J2000) : null;
    const jd_sunrise_next = ut_sunrise_next + J2000;

    // Pemformatan string memanfaatkan nilai Full JD yang sudah rapi
    const tithi1_end_str = format_end_jyotisa(tithi1_end, calc_sunrise, jd_sunrise_next, timezone);
    const tithi2_end_str = ut_end2 ? format_end_jyotisa(tithi2_end, calc_sunrise, jd_sunrise_next, timezone) : "";

    // Rumusan bawaan kalender lama Anda aman & berjalan normal kembali
    let jd2 = jd - 0.5;
    let A = jd2 - 2415018 + (timezone / 24);
    const B = calc_sunrise - (timezone / 24) - 2415018; 
  
    return {
      sun_long, moon_long, ayanamsa, calc_sunrise, jd2, A, B,
      tithi1, paksa1, tithi1_end, tithi1_end_str,
      tithi2, paksa2, tithi2_end, tithi2_end_str
    };
}

function jd2naksatra(jd, lat, long, elev, timezone){
    const J2000 = 2451545.0; // Konstanta konversi ke Julian Date Penuh
    const nakshatraSpan = 360 / 27; // 13.333333 derajat per Nakshatra
    const moonSpeed = 13.176358;   // Rata-rata kecepatan gerak Bulan per hari
    
    const jsDate = new Date((jd - 2440587.5) * 86400000);
    const startJsDate = new Date(Date.UTC(
      jsDate.getUTCFullYear(), 
      jsDate.getUTCMonth(), 
      jsDate.getUTCDate() - 1, 
      12, 0, 0
    ));
    
    const observer = new Astronomy.Observer(lat, long, elev);
    
    // 1. Matahari terbit hari ini (J2000 Days)
    const calc_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startJsDate, 1);
    if (!calc_sunrise_obj) {
      console.error("Matahari terbit tidak ditemukan.");
      return null;
    }
    const ut_sunrise = calc_sunrise_obj.ut; 
    
    // 2. Matahari terbit esok hari (J2000 Days)
    const nextJsDate = new Date(startJsDate.getTime() + 86400000);
    const next_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, nextJsDate, 1);
    const ut_sunrise_next = next_sunrise_obj ? next_sunrise_obj.ut : (ut_sunrise + 1.0);
  
    // 3. Hitung Ayanamsa & Bujur Sidereal Bulan saat Sunrise
    const ayanamsa = getLahiriAyanamsa(ut_sunrise); 
    const moon_long = getSiderealLongitude(Astronomy.Body.Moon, calc_sunrise_obj, ayanamsa);
    
    // --- HITUNG NAKSHATRA 1 ---
    const naksatra1 = Math.floor(moon_long / nakshatraSpan) + 1;
  
    // --- HITUNG WAKTU BERAKHIRNYA NAKSHATRA 1 ---
    const targetLong1 = naksatra1 * nakshatraSpan; 
    let sisaDerajat1 = targetLong1 - moon_long; 
    if (sisaDerajat1 < 0) sisaDerajat1 += 360;
    
    let ut_end1 = ut_sunrise + (sisaDerajat1 / moonSpeed);
    
    for (let i = 0; i < 3; i++) {
        let timeEnd = new Astronomy.AstroTime(ut_end1);
        let moonE = getSiderealLongitude(Astronomy.Body.Moon, timeEnd, getLahiriAyanamsa(ut_end1));
        let errorDerajat = targetLong1 - moonE;
        if (errorDerajat < -180) errorDerajat += 360;
        if (errorDerajat > 180) errorDerajat -= 360;
        ut_end1 += (errorDerajat / moonSpeed);
    }

    // --- DETEKSI & HITUNG NAKSHATRA 2 (KSAYA NAKSHATRA) ---
    let naksatra2 = null;
    let ut_end2 = null;
    
    if (ut_end1 < ut_sunrise_next) {
        let naksatra2_idx = naksatra1 + 1;
        if (naksatra2_idx > 27) naksatra2_idx -= 27;
        
        let targetLong2 = naksatra2_idx * nakshatraSpan;
        let ut_end2_est = ut_end1 + (nakshatraSpan / moonSpeed);
        
        for (let i = 0; i < 3; i++) {
            let timeEnd2 = new Astronomy.AstroTime(ut_end2_est);
            let moonE2 = getSiderealLongitude(Astronomy.Body.Moon, timeEnd2, getLahiriAyanamsa(ut_end2_est));
            let errorDerajat2 = targetLong2 - moonE2;
            if (errorDerajat2 < -180) errorDerajat2 += 360;
            if (errorDerajat2 > 180) errorDerajat2 -= 360;
            ut_end2_est += (errorDerajat2 / moonSpeed);
        }
        
        // Logika Ksaya: Jika Nakshatra kedua juga berakhir SEBELUM matahari terbit esok hari
        if (ut_end2_est < ut_sunrise_next) {
            naksatra2 = naksatra2_idx;
            ut_end2 = ut_end2_est;
        }
    }
  
    // ====================================================================
    // KONVERSI KE FULL JULIAN DATE UNTUK OUTPUT (2461267.xxxx)
    // ====================================================================
    const calc_sunrise = ut_sunrise + J2000; 
    const naksatra1_end = ut_end1 + J2000;
    const naksatra2_end = ut_end2 ? (ut_end2 + J2000) : null;
    const jd_sunrise_next = ut_sunrise_next + J2000;

    // Pemformatan jam menggunakan fungsi format_end_jyotisa yang sama
    const naksatra1_end_str = format_end_jyotisa(naksatra1_end, calc_sunrise, jd_sunrise_next, timezone);
    const naksatra2_end_str = ut_end2 ? format_end_jyotisa(naksatra2_end, calc_sunrise, jd_sunrise_next, timezone) : "";

    // Rumusan penyeimbang variabel legacy kalender Anda
    let jd2 = jd - 0.5;
    let A = jd2 - 2415018 + (timezone / 24);
    const B = calc_sunrise - (timezone / 24) - 2415018; 
  
    return {
      moon_long, ayanamsa, calc_sunrise, jd2, A, B,
      // Data Nakshatra Utama
      naksatra1, naksatra1_end, naksatra1_end_str,
      // Data Nakshatra Kedua (Hanya terisi jika terjadi Ksaya Nakshatra)
      naksatra2, naksatra2_end, naksatra2_end_str
    };
}

function jd2yoga(jd, lat, long, elev, timezone){
    const J2000 = 2451545.0; // Konstanta konversi ke Julian Date Penuh
    const yogaSpan = 360 / 27; // 13.333333 derajat per Yoga
    const yogaSpeed = 14.167; // Estimasi kecepatan gabungan Matahari + Bulan per hari
    
    const jsDate = new Date((jd - 2440587.5) * 86400000);
    const startJsDate = new Date(Date.UTC(
      jsDate.getUTCFullYear(), 
      jsDate.getUTCMonth(), 
      jsDate.getUTCDate() - 1, 
      12, 0, 0
    ));
    
    const observer = new Astronomy.Observer(lat, long, elev);
    
    // 1. Matahari terbit hari ini (J2000 Days)
    const calc_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startJsDate, 1);
    if (!calc_sunrise_obj) {
      console.error("Matahari terbit tidak ditemukan.");
      return null;
    }
    const ut_sunrise = calc_sunrise_obj.ut; 
    
    // 2. Matahari terbit esok hari (J2000 Days)
    const nextJsDate = new Date(startJsDate.getTime() + 86400000);
    const next_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, nextJsDate, 1);
    const ut_sunrise_next = next_sunrise_obj ? next_sunrise_obj.ut : (ut_sunrise + 1.0);
  
    // 3. Hitung Ayanamsa & Bujur Sidereal Matahari dan Bulan saat Sunrise
    const ayanamsa = getLahiriAyanamsa(ut_sunrise); 
    const sun_long = getSiderealLongitude(Astronomy.Body.Sun, calc_sunrise_obj, ayanamsa);
    const moon_long = getSiderealLongitude(Astronomy.Body.Moon, calc_sunrise_obj, ayanamsa);
    
    // Menghitung titik awal Yoga
    let sumLong = (sun_long + moon_long) % 360;
    
    // --- HITUNG YOGA 1 ---
    const yoga1 = Math.floor(sumLong / yogaSpan) + 1;
  
    // --- HITUNG WAKTU BERAKHIRNYA YOGA 1 ---
    const targetLong1 = yoga1 * yogaSpan; 
    let sisaDerajat1 = targetLong1 - sumLong; 
    if (sisaDerajat1 < 0) sisaDerajat1 += 360;
    
    let ut_end1 = ut_sunrise + (sisaDerajat1 / yogaSpeed);
    
    for (let i = 0; i < 3; i++) {
        let timeEnd = new Astronomy.AstroTime(ut_end1);
        let currentAyanamsa = getLahiriAyanamsa(ut_end1);
        let sunE = getSiderealLongitude(Astronomy.Body.Sun, timeEnd, currentAyanamsa);
        let moonE = getSiderealLongitude(Astronomy.Body.Moon, timeEnd, currentAyanamsa);
        
        let sumE = (sunE + moonE) % 360;
        let errorDerajat = targetLong1 - sumE;
        
        // Koreksi batas putaran 360 derajat
        if (errorDerajat < -180) errorDerajat += 360;
        if (errorDerajat > 180) errorDerajat -= 360;
        
        ut_end1 += (errorDerajat / yogaSpeed);
    }

    // --- DETEKSI & HITUNG YOGA 2 (KSAYA YOGA) ---
    let yoga2 = null;
    let ut_end2 = null;
    
    // Jika Yoga 1 berakhir SEBELUM fajar esok hari, potensi ada Yoga 2
    if (ut_end1 < ut_sunrise_next) {
        let yoga2_idx = yoga1 + 1;
        if (yoga2_idx > 27) yoga2_idx -= 27;
        
        let targetLong2 = yoga2_idx * yogaSpan;
        let ut_end2_est = ut_end1 + (yogaSpan / yogaSpeed);
        
        for (let i = 0; i < 3; i++) {
            let timeEnd2 = new Astronomy.AstroTime(ut_end2_est);
            let currentAyanamsa2 = getLahiriAyanamsa(ut_end2_est);
            let sunE2 = getSiderealLongitude(Astronomy.Body.Sun, timeEnd2, currentAyanamsa2);
            let moonE2 = getSiderealLongitude(Astronomy.Body.Moon, timeEnd2, currentAyanamsa2);
            
            let sumE2 = (sunE2 + moonE2) % 360;
            let errorDerajat2 = targetLong2 - sumE2;
            
            if (errorDerajat2 < -180) errorDerajat2 += 360;
            if (errorDerajat2 > 180) errorDerajat2 -= 360;
            
            ut_end2_est += (errorDerajat2 / yogaSpeed);
        }
        
        // Logika Ksaya: Jika Yoga kedua juga berakhir SEBELUM matahari terbit esok hari
        if (ut_end2_est < ut_sunrise_next) {
            yoga2 = yoga2_idx;
            ut_end2 = ut_end2_est;
        }
    }
  
    // ====================================================================
    // KONVERSI KE FULL JULIAN DATE UNTUK OUTPUT (2461267.xxxx)
    // ====================================================================
    const calc_sunrise = ut_sunrise + J2000; 
    const yoga1_end = ut_end1 + J2000;
    const yoga2_end = ut_end2 ? (ut_end2 + J2000) : null;
    const jd_sunrise_next = ut_sunrise_next + J2000;

    // Gunakan fungsi format_end_jyotisa yang sama
    const yoga1_end_str = format_end_jyotisa(yoga1_end, calc_sunrise, jd_sunrise_next, timezone);
    const yoga2_end_str = ut_end2 ? format_end_jyotisa(yoga2_end, calc_sunrise, jd_sunrise_next, timezone) : "";

    // Rumus bawaan lama (kalau masih butuh)
    let jd2 = jd - 0.5;
    let A = jd2 - 2415018 + (timezone / 24);
    const B = calc_sunrise - (timezone / 24) - 2415018; 
  
    return {
      sun_long, moon_long, sumLong, ayanamsa, calc_sunrise, jd2, A, B,
      // Data Yoga Utama
      yoga1, yoga1_end, yoga1_end_str,
      // Data Yoga Kedua (Ksaya Yoga)
      yoga2, yoga2_end, yoga2_end_str
    };
}

function jd2karana(jd, lat, long, elev, timezone){
    const J2000 = 2451545.0; 
    const karanaSpan = 6;    
    const moonSpeed = 12.190749; 
    
    const jsDate = new Date((jd - 2440587.5) * 86400000);
    const startJsDate = new Date(Date.UTC(
      jsDate.getUTCFullYear(), 
      jsDate.getUTCMonth(), 
      jsDate.getUTCDate() - 1, 
      12, 0, 0
    ));
    
    const observer = new Astronomy.Observer(lat, long, elev);
    
    // 1 & 2. Sunrise
    const calc_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startJsDate, 1);
    if (!calc_sunrise_obj) return null;
    const ut_sunrise = calc_sunrise_obj.ut; 
    
    const nextJsDate = new Date(startJsDate.getTime() + 86400000);
    const next_sunrise_obj = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, nextJsDate, 1);
    const ut_sunrise_next = next_sunrise_obj ? next_sunrise_obj.ut : (ut_sunrise + 1.0);
  
    // 3. Ayanamsa & Posisi
    const ayanamsa = getLahiriAyanamsa(ut_sunrise); 
    const sun_long = getSiderealLongitude(Astronomy.Body.Sun, calc_sunrise_obj, ayanamsa);
    const moon_long = getSiderealLongitude(Astronomy.Body.Moon, calc_sunrise_obj, ayanamsa);
    
    let diff = moon_long - sun_long;
    while (diff < 0) { diff += 360; }
    diff = diff % 360;
    
    const current_karana_seq = Math.floor(diff / karanaSpan) + 1;
    
    // ====================================================================
    // --- HITUNG KARANA 1 ---
    // ====================================================================
    const karana1 = ((current_karana_seq - 1) % 60) + 1;
    let targetDiff1 = current_karana_seq * karanaSpan; 
    let sisaDerajat1 = targetDiff1 - diff; 
    let ut_end1 = ut_sunrise + (sisaDerajat1 / moonSpeed);
    
    for (let i = 0; i < 3; i++) {
        let timeEnd = new Astronomy.AstroTime(ut_end1);
        let sunE = getSiderealLongitude(Astronomy.Body.Sun, timeEnd, getLahiriAyanamsa(ut_end1));
        let moonE = getSiderealLongitude(Astronomy.Body.Moon, timeEnd, getLahiriAyanamsa(ut_end1));
        let diffE = (moonE - sunE) % 360;
        if (diffE < 0) diffE += 360;
        let errorDerajat = targetDiff1 - diffE;
        if (errorDerajat < -180) errorDerajat += 360;
        if (errorDerajat > 180) errorDerajat -= 360;
        ut_end1 += (errorDerajat / moonSpeed);
    }

    // ====================================================================
    // --- HITUNG KARANA 2 ---
    // ====================================================================
    let seq2 = current_karana_seq + 1;
    const karana2 = ((seq2 - 1) % 60) + 1;
    let targetDiff2 = seq2 * karanaSpan;
    let ut_end2 = ut_end1 + (karanaSpan / moonSpeed);
    
    for (let i = 0; i < 3; i++) {
        let timeEnd2 = new Astronomy.AstroTime(ut_end2);
        let sunE2 = getSiderealLongitude(Astronomy.Body.Sun, timeEnd2, getLahiriAyanamsa(ut_end2));
        let moonE2 = getSiderealLongitude(Astronomy.Body.Moon, timeEnd2, getLahiriAyanamsa(ut_end2));
        let diffE2 = (moonE2 - sunE2) % 360;
        if (diffE2 < 0) diffE2 += 360;
        let errorDerajat2 = targetDiff2 - diffE2;
        if (errorDerajat2 < -180) errorDerajat2 += 360;
        if (errorDerajat2 > 180) errorDerajat2 -= 360;
        ut_end2 += (errorDerajat2 / moonSpeed);
    }

    // ====================================================================
    // --- HITUNG KARANA 3 ---
    // ====================================================================
    let karana3 = null;
    let ut_end3 = null;
    
    // Syarat awal: Karana 2 harus selesai sebelum fajar esok hari
    if (ut_end2 < ut_sunrise_next) {
        let seq3 = current_karana_seq + 2;
        let targetDiff3 = seq3 * karanaSpan;
        let ut_end3_est = ut_end2 + (karanaSpan / moonSpeed);
        
        for (let i = 0; i < 3; i++) {
            let timeEnd3 = new Astronomy.AstroTime(ut_end3_est);
            let sunE3 = getSiderealLongitude(Astronomy.Body.Sun, timeEnd3, getLahiriAyanamsa(ut_end3_est));
            let moonE3 = getSiderealLongitude(Astronomy.Body.Moon, timeEnd3, getLahiriAyanamsa(ut_end3_est));
            let diffE3 = (moonE3 - sunE3) % 360;
            if (diffE3 < 0) diffE3 += 360;
            let errorDerajat3 = targetDiff3 - diffE3;
            if (errorDerajat3 < -180) errorDerajat3 += 360;
            if (errorDerajat3 > 180) errorDerajat3 -= 360;
            ut_end3_est += (errorDerajat3 / moonSpeed);
        }
        
        // REVISI DI SINI:
        // Karana 3 HANYA diakui jika berakhir SEBELUM fajar esok hari.
        // Jika melewati fajar, ia akan menjadi Karana 1 di esok hari.
        if (ut_end3_est < ut_sunrise_next) {
            karana3 = ((seq3 - 1) % 60) + 1;
            ut_end3 = ut_end3_est;
        }
    }
  
    // ====================================================================
    // KONVERSI KE FULL JULIAN DATE
    // ====================================================================
    const calc_sunrise = ut_sunrise + J2000; 
    const jd_sunrise_next = ut_sunrise_next + J2000;
    
    const karana1_end = ut_end1 + J2000;
    const karana2_end = ut_end2 + J2000;
    const karana3_end = ut_end3 ? (ut_end3 + J2000) : null;

    const karana1_end_str = format_end_jyotisa(karana1_end, calc_sunrise, jd_sunrise_next, timezone);
    const karana2_end_str = format_end_jyotisa(karana2_end, calc_sunrise, jd_sunrise_next, timezone);
    const karana3_end_str = ut_end3 ? format_end_jyotisa(karana3_end, calc_sunrise, jd_sunrise_next, timezone) : "";

    let jd2 = jd - 0.5;
    let A = jd2 - 2415018 + (timezone / 24);
    const B = calc_sunrise - (timezone / 24) - 2415018; 
  
    return {
      sun_long, moon_long, ayanamsa, calc_sunrise, jd2, A, B,
      karana1, karana1_end, karana1_end_str,
      karana2, karana2_end, karana2_end_str,
      karana3, karana3_end, karana3_end_str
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