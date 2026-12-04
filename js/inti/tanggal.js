// =============================================================================
// inti/tanggal.js - Julian Day (JD) <-> kalender Gregorian dan Julian
// JD dipakai sebagai "mata uang" bersama oleh semua sistem kalender.
// Tidak bergantung pada berkas lain.
// =============================================================================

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

// Tanggal kalender Julian -> JD tengah malam
function julian2JD(year, month, day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day - 1524.5;
}

// Tanggal Masehi sejarah -> JD tengah malam: Julian sebelum 15-10-1582,
// Gregorian sesudahnya (pasangan bolak-balik jd2greg tanpa proleptik)
function masehi2JD(year, month, day) {
  const gregorian = year > 1582 || (year === 1582 && (month > 10 || (month === 10 && day >= 15)));
  return gregorian ? greg2JD(year, month, day) : julian2JD(year, month, day);
}

// JD -> {year, month, day, hour, minute, second}.
// Bawaan: kalender Julian sebelum 15-10-1582 dan Gregorian sesudahnya (tanggal
// sejarah). proleptik = true: selalu Gregorian, pasangan bolak-balik greg2JD.
function jd2greg(jd, proleptik = false) {
  const Z = Math.floor(jd + 0.5);
  const F = jd + 0.5 - Z;

  let A = Z;
  if (proleptik || Z >= 2299161) {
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

// Hari dalam pekan untuk sebuah JD: 0 = Ahad, 1 = Senin, ..., 6 = Sabtu.
// Sama dengan jd2w7(jd) - 1, tetapi tidak bergantung pada pawukon.
function jd2hariPekan(jd) {
  return ((Math.floor(jd + 1.5) % 7) + 7) % 7;
}

// JD tengah malam untuk tanggal sipil hari ini menurut jam komputer pengguna
// (bisa juga diberi objek Date lain)
function jdHariIni(tanggal = new Date()) {
  return greg2JD(tanggal.getFullYear(), tanggal.getMonth() + 1, tanggal.getDate());
}