// =============================================================================
// sistem/masa.js - måså wuku, pranåtå måṅså, saṅgråhå måså, pali måså,
// dan purwå måså. Kebalikan (tanggal -> JD) untuk måså wuku dan pranåtåmåṅså
// supaya keduanya bisa menjadi kalender utama halaman Jawa.
// Butuh: inti/tanggal.js (jd2greg, greg2JD)
// =============================================================================

// Måså wuku: 12 måså × 35 hari = 420 hari setahun. Tahun dalam siklus 60
// (pali warsa) = tahunMasaWuku; tahun mutlak (untuk memilih tahun sebagai
// kalender utama) dihitung dari awal rumus: tahun 1 mulai JD 3178,5.
const MASA_WUKU_EPOCH_JD = 3178.5;

function jd2tahunMutlakMasaWuku(jd) {
  return Math.floor((jd - MASA_WUKU_EPOCH_JD) / 420) + 1;
}

// JD tanggal måså wuku (tanggal 1-35, måså 1-12, tahun mutlak)
function masaWuku2jd(tanggal, masa, tahun) {
  return MASA_WUKU_EPOCH_JD + (tahun - 1) * 420 + (masa - 1) * 35 + (tanggal - 1);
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

// Umur tiap måṅså (indeks 0 = kaså); kawolu menyerap kabisat Februari
function umurMangsaPranata(kabisat) {
    return [41, 23, 24, 25, 27, 43, 43, kabisat ? 27 : 26, 25, 24, 23, 41];
}

// JD tanggal pranåtå måṅså (tanggal, måṅså 1-12, tahun; tahun 1 = 22 Juni 1855)
function pranataMangsa2jd(tanggal, mangsa, tahun) {
    const tahunAwal = tahun + 1854;
    const t = tahunAwal + 1;     // Februari yang dilalui tahun måṅså ini
    const kabisat = (t % 4 === 0 && t % 100 !== 0) || t % 400 === 0;
    const umur = umurMangsaPranata(kabisat);
    let jd = greg2JD(tahunAwal, 6, 22);
    for (let i = 0; i < mangsa - 1; i++) jd += umur[i];
    return jd + tanggal - 1;
}

function jd2pranataMangsa(jd) {
    // 1. Ekstraksi ke Gregorian proleptik (juga sebelum 1582), supaya sejalan
    //    dengan greg2JD di langkah 6 dan dengan aturan kabisat Gregorian di langkah 4
    const greg = jd2greg(jd, true);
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
    const umurMangsa = umurMangsaPranata(isKabisat);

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