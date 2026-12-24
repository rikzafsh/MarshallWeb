// Uji kalender Hijriah (sistem/hijriah-*.js): aritmetis daur 30 tahun (versi I-V),
// daur 8 tahun (Bugis), hisab hilal (MABIMS, 2-3-8, wujudulhilal, Ummulqura),
// KHGT, dan Hijriah Syamsiah. Jalankan dari akar proyek:
//     node tests/uji-hijriah.js
"use strict";
const { muatHalaman } = require("./muat");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

const { ctx, ambil } = muatHalaman("hijriah.html");
const { greg2JD, jd2greg, hijriahAritmetis2jd, jd2hijriahAritmetis, kabisatHijriahAritmetis, tahunDaurHijriah,
        awalBulanHijriahAstronomis, jd2hijriahAstronomis, hisabAwalBulan, jdNowruz, jd2hijriahSyamsiah,
        hijriahSyamsiah2jd, kabisatHijriahSyamsiah, hijriahBugis2jd } = ctx;
const lunasiHijriah = ambil("lunasiHijriah");
const g = (t, b, h) => greg2JD(t, b, h);
const tg = jd => { const x = jd2greg(jd); return `${x.day}/${x.month}/${x.year}`; };

console.log("aritmetis daur 30");
{
    // Dershowitz & Reingold, Calendrical Calculations: susunan II, epoch Jumat
    const cc = (t, b, h) => 1948439.5 - 1 + (t - 1) * 354 + Math.floor((3 + 11 * t) / 30) + 29 * (b - 1) + Math.floor(b / 2) + h;
    let salah = 0;
    for (let t = -60; t < 2000; t += 7) for (let b = 1; b <= 12; b++) if (hijriahAritmetis2jd("II", t, b, 1) !== cc(t, b, 1)) salah++;
    cek("II sama dengan rumus Calendrical Calculations", salah === 0, `(${salah})`);
    cek("1 Muharam 1 H = 16 Juli 622 Julian (JD 1948439,5), epoch Kamis sehari sebelumnya",
        hijriahAritmetis2jd("II", 1, 1, 1) === 1948439.5 && hijriahAritmetis2jd("II", 1, 1, 1, "astronomis") === 1948438.5);
    const KABISAT = { I: [2, 5, 7, 10, 13, 15, 18, 21, 24, 26, 29], II: [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29],
                      III: [2, 5, 8, 10, 13, 16, 19, 21, 24, 27, 29], IV: [2, 5, 8, 11, 13, 16, 19, 21, 24, 27, 30],
                      V: [2, 5, 8, 10, 13, 16, 18, 21, 24, 26, 29] };
    for (const [v, daftar] of Object.entries(KABISAT)) {
        const kab = [];
        for (let t = 1441; t <= 1470; t++) if (kabisatHijriahAritmetis(v, t)) kab.push(tahunDaurHijriah(t));
        let bolak = 0;
        for (let jd = 1900000.5; jd < 2600000; jd += 37) {
            const d = jd2hijriahAritmetis(v, jd);
            if (hijriahAritmetis2jd(v, d.tahun, d.bulan, d.tanggal) !== jd) bolak++;
        }
        const panjangDaur = hijriahAritmetis2jd(v, 1471, 1, 1) - hijriahAritmetis2jd(v, 1441, 1, 1);
        cek(`${v}: kabisat ${daftar.join(" ")}, daur 10631 hari, bolak-balik`,
            kab.sort((a, b) => a - b).join() === daftar.join() && panjangDaur === 10631 && bolak === 0, `(${kab}; ${panjangDaur}; ${bolak})`);
    }
    cek("1 Muharam 1448: I/II 17/6/2026, III/IV/V 16/6/2026",
        ["I", "II"].every(v => tg(hijriahAritmetis2jd(v, 1448, 1, 1)) === "17/6/2026")
        && ["III", "IV", "V"].every(v => tg(hijriahAritmetis2jd(v, 1448, 1, 1)) === "16/6/2026"));
}

console.log("\nhisab hilal (penetapan resmi Indonesia)");
{
    const aw = (k, t, b) => tg(awalBulanHijriahAstronomis(k, t, b));
    // pemerintah (MABIMS) dan Muhammadiyah (wujudulhilal sampai 1446 H, KHGT sejak 1447 H)
    const kasus = [
        ["1 Syawal 1444", 1444, 10, "22/4/2023", "21/4/2023"],
        ["1 Ramadan 1445", 1445, 9, "12/3/2024", "11/3/2024"],
        ["1 Ramadan 1446", 1446, 9, "1/3/2025", "1/3/2025"],
        ["1 Syawal 1446", 1446, 10, "31/3/2025", "31/3/2025"],
        ["1 Zulhijah 1446", 1446, 12, "28/5/2025", "28/5/2025"],
    ];
    for (const [nama, t, b, pem, muh] of kasus) {
        cek(`${nama}: MABIMS ${pem}, wujudulhilal ${muh}`, aw("mabims", t, b) === pem && aw("wujudulHilal", t, b) === muh,
            `(${aw("mabims", t, b)}, ${aw("wujudulHilal", t, b)})`);
    }
    cek("1 Muharam 1447: MABIMS 27/6/2025, KHGT 26/6/2025", aw("mabims", 1447, 1) === "27/6/2025" && aw("khgt", 1447, 1) === "26/6/2025");
    cek("1 Ramadan 1447: MABIMS 19/2/2026, KHGT 18/2/2026", aw("mabims", 1447, 9) === "19/2/2026" && aw("khgt", 1447, 9) === "18/2/2026");
    cek("1 Syawal 1447: MABIMS 21/3/2026, KHGT 20/3/2026", aw("mabims", 1447, 10) === "21/3/2026" && aw("khgt", 1447, 10) === "20/3/2026");
    // Kemenag (seminar sidang isbat Syawal 1447): tinggi 0,91°-3,13°, elongasi 4,54°-6,10°
    const p = hisabAwalBulan("mabims", lunasiHijriah(1447, 10)).petang[0];
    const data = ambil("dataHilalMarkaz")("indonesia", p.tanggal, lunasiHijriah(1447, 10));
    const tinggi = data.map(d => d.tinggi), elong = data.map(d => d.elongasi);
    cek("29 Ramadan 1447: tinggi maks ≈ 3,13°, elongasi 4,54°-6,10° (±0,25°)",
        Math.abs(Math.max(...tinggi) - 3.13) < 0.25 && Math.abs(Math.min(...elong) - 4.54) < 0.25 && Math.abs(Math.max(...elong) - 6.10) < 0.25,
        `(${Math.max(...tinggi).toFixed(2)}, ${Math.min(...elong).toFixed(2)}-${Math.max(...elong).toFixed(2)})`);
    cek("29 Ramadan 1447 tidak memenuhi MABIMS, memenuhi 2-3-8", !p.memenuhi
        && tg(awalBulanHijriahAstronomis("mabimsLama", 1447, 10)) === "20/3/2026");
}

console.log("\nUmmulqura (tabel resmi 1423-1500 H, contoh tiap 6 bulan)");
{
    const RESMI = [
    [1423, 1, 2002, 3, 15], [1423, 7, 2002, 9, 8], [1424, 1, 2003, 3, 4], [1424, 7, 2003, 8, 29],
    [1425, 1, 2004, 2, 21], [1425, 7, 2004, 8, 17], [1426, 1, 2005, 2, 10], [1426, 7, 2005, 8, 6],
    [1427, 1, 2006, 1, 31], [1427, 7, 2006, 7, 26], [1428, 1, 2007, 1, 20], [1428, 7, 2007, 7, 15],
    [1429, 1, 2008, 1, 10], [1429, 7, 2008, 7, 4], [1430, 1, 2008, 12, 29], [1430, 7, 2009, 6, 24],
    [1431, 1, 2009, 12, 18], [1431, 7, 2010, 6, 13], [1432, 1, 2010, 12, 7], [1432, 7, 2011, 6, 3],
    [1433, 1, 2011, 11, 26], [1433, 7, 2012, 5, 22], [1434, 1, 2012, 11, 15], [1434, 7, 2013, 5, 11],
    [1435, 1, 2013, 11, 4], [1435, 7, 2014, 4, 30], [1436, 1, 2014, 10, 25], [1436, 7, 2015, 4, 20],
    [1437, 1, 2015, 10, 14], [1437, 7, 2016, 4, 8], [1438, 1, 2016, 10, 2], [1438, 7, 2017, 3, 29],
    [1439, 1, 2017, 9, 21], [1439, 7, 2018, 3, 18], [1440, 1, 2018, 9, 11], [1440, 7, 2019, 3, 8],
    [1441, 1, 2019, 8, 31], [1441, 7, 2020, 2, 25], [1442, 1, 2020, 8, 20], [1442, 7, 2021, 2, 13],
    [1443, 1, 2021, 8, 9], [1443, 7, 2022, 2, 2], [1444, 1, 2022, 7, 30], [1444, 7, 2023, 1, 23],
    [1445, 1, 2023, 7, 19], [1445, 7, 2024, 1, 13], [1446, 1, 2024, 7, 7], [1446, 7, 2025, 1, 1],
    [1447, 1, 2025, 6, 26], [1447, 7, 2025, 12, 21], [1448, 1, 2026, 6, 16], [1448, 7, 2026, 12, 10],
    [1449, 1, 2027, 6, 6], [1449, 7, 2027, 11, 29], [1450, 1, 2028, 5, 25], [1450, 7, 2028, 11, 18],
    [1451, 1, 2029, 5, 14], [1451, 7, 2029, 11, 7], [1452, 1, 2030, 5, 3], [1452, 7, 2030, 10, 28],
    [1453, 1, 2031, 4, 23], [1453, 7, 2031, 10, 17], [1454, 1, 2032, 4, 11], [1454, 7, 2032, 10, 6],
    [1455, 1, 2033, 4, 1], [1455, 7, 2033, 9, 25], [1456, 1, 2034, 3, 21], [1456, 7, 2034, 9, 14],
    [1457, 1, 2035, 3, 11], [1457, 7, 2035, 9, 3], [1458, 1, 2036, 2, 28], [1458, 7, 2036, 8, 23],
    [1459, 1, 2037, 2, 16], [1459, 7, 2037, 8, 12], [1460, 1, 2038, 2, 5], [1460, 7, 2038, 8, 2],
    [1461, 1, 2039, 1, 26], [1461, 7, 2039, 7, 22], [1462, 1, 2040, 1, 15], [1462, 7, 2040, 7, 10],
    [1463, 1, 2041, 1, 4], [1463, 7, 2041, 6, 29], [1464, 1, 2041, 12, 24], [1464, 7, 2042, 6, 19],
    [1465, 1, 2042, 12, 14], [1465, 7, 2043, 6, 8], [1466, 1, 2043, 12, 3], [1466, 7, 2044, 5, 28],
    [1467, 1, 2044, 11, 21], [1467, 7, 2045, 5, 18], [1468, 1, 2045, 11, 10], [1468, 7, 2046, 5, 7],
    [1469, 1, 2046, 10, 31], [1469, 7, 2047, 4, 26], [1470, 1, 2047, 10, 20], [1470, 7, 2048, 4, 14],
    [1471, 1, 2048, 10, 9], [1471, 7, 2049, 4, 3], [1472, 1, 2049, 9, 28], [1472, 7, 2050, 3, 24],
    [1473, 1, 2050, 9, 17], [1473, 7, 2051, 3, 14], [1474, 1, 2051, 9, 6], [1474, 7, 2052, 3, 2],
    [1475, 1, 2052, 8, 26], [1475, 7, 2053, 2, 20], [1476, 1, 2053, 8, 15], [1476, 7, 2054, 2, 9],
    [1477, 1, 2054, 8, 5], [1477, 7, 2055, 1, 29], [1478, 1, 2055, 7, 25], [1478, 7, 2056, 1, 18],
    [1479, 1, 2056, 7, 14], [1479, 7, 2057, 1, 6], [1480, 1, 2057, 7, 3], [1480, 7, 2057, 12, 27],
    [1481, 1, 2058, 6, 22], [1481, 7, 2058, 12, 17], [1482, 1, 2059, 6, 11], [1482, 7, 2059, 12, 6],
    [1483, 1, 2060, 5, 31], [1483, 7, 2060, 11, 24], [1484, 1, 2061, 5, 20], [1484, 7, 2061, 11, 13],
    [1485, 1, 2062, 5, 10], [1485, 7, 2062, 11, 3], [1486, 1, 2063, 4, 30], [1486, 7, 2063, 10, 23],
    [1487, 1, 2064, 4, 18], [1487, 7, 2064, 10, 12], [1488, 1, 2065, 4, 7], [1488, 7, 2065, 10, 1],
    [1489, 1, 2066, 3, 27], [1489, 7, 2066, 9, 21], [1490, 1, 2067, 3, 16], [1490, 7, 2067, 9, 10],
    [1491, 1, 2068, 3, 5], [1491, 7, 2068, 8, 29], [1492, 1, 2069, 2, 23], [1492, 7, 2069, 8, 18],
    [1493, 1, 2070, 2, 12], [1493, 7, 2070, 8, 8], [1494, 1, 2071, 2, 1], [1494, 7, 2071, 7, 28],
    [1495, 1, 2072, 1, 21], [1495, 7, 2072, 7, 17], [1496, 1, 2073, 1, 9], [1496, 7, 2073, 7, 6],
    [1497, 1, 2073, 12, 30], [1497, 7, 2074, 6, 26], [1498, 1, 2074, 12, 19], [1498, 7, 2075, 6, 15],
    [1499, 1, 2075, 12, 9], [1499, 7, 2076, 6, 3], [1500, 1, 2076, 11, 27], [1500, 7, 2077, 5, 23],
    ];
    const KECUALI = ["6/1427", "6/1446", "10/1485"];      // hisab berbeda sehari dari tabel resmi
    const beda = [];
    for (const [t, b, gt, gb, gh] of RESMI) {
        if (KECUALI.includes(`${b}/${t}`)) continue;
        if (awalBulanHijriahAstronomis("ummulQura", t, b) !== g(gt, gb, gh)) beda.push(`${b}/${t}`);
    }
    cek(`${RESMI.length} awal bulan sama dengan tabel resmi`, beda.length === 0, beda.join(", "));
}

console.log("\nKHGT dan konversi");
{
    const jd = g(2026, 12, 23);
    const k = jd2hijriahAstronomis("khgt", jd), m = jd2hijriahAstronomis("mabims", jd);
    cek("23/12/2026: KHGT 14 Rajab 1448, MABIMS 13 Rajab 1448",
        k.tahun === 1448 && k.bulan === 7 && k.tanggal === 14 && m.tahun === 1448 && m.bulan === 7 && m.tanggal === 13);
    cek("KHGT di luar tabel: null", awalBulanHijriahAstronomis("khgt", 1446, 1) === null && jd2hijriahAstronomis("khgt", g(2024, 1, 1)) === null);
    cek("KHGT 1747 H tersedia sampai akhir tabel", awalBulanHijriahAstronomis("khgt", 1748, 1) !== null);
    let salah = 0, panjang = new Set();
    for (let t = 1440; t <= 1450; t++) for (let b = 1; b <= 12; b++) {
        const a = awalBulanHijriahAstronomis("mabims", t, b);
        const z = b === 12 ? awalBulanHijriahAstronomis("mabims", t + 1, 1) : awalBulanHijriahAstronomis("mabims", t, b + 1);
        panjang.add(z - a);
        const d = jd2hijriahAstronomis("mabims", a + 10);
        if (d.tahun !== t || d.bulan !== b || d.tanggal !== 11) salah++;
    }
    cek("MABIMS 1440-1450: panjang bulan 29/30, konversi balik", salah === 0 && [...panjang].every(p => p === 29 || p === 30), `(${[...panjang]}, ${salah})`);
}

console.log("\nHijriah Syamsiah");
{
    const nowruz = { 1393: "21/3/2014", 1395: "20/3/2016", 1396: "21/3/2017", 1399: "20/3/2020", 1403: "20/3/2024",
                     1404: "21/3/2025", 1405: "21/3/2026", 1407: "20/3/2028" };
    const salahNowruz = Object.entries(nowruz).filter(([t, h]) => tg(jdNowruz(Number(t))) !== h);
    cek("Nowruz 1393-1407 sesuai kalender resmi Iran", salahNowruz.length === 0, salahNowruz.map(([t]) => `${t}: ${tg(jdNowruz(Number(t)))}`).join(", "));
    cek("1399 dan 1403 kabisat, 1404 bukan", kabisatHijriahSyamsiah(1399) && kabisatHijriahSyamsiah(1403) && !kabisatHijriahSyamsiah(1404));
    const d = jd2hijriahSyamsiah(g(2026, 12, 23));
    cek("23/12/2026 = 2 Dey 1405", d.tahun === 1405 && d.bulan === 10 && d.tanggal === 2);
    let salah = 0;
    for (let jd = g(1950, 1, 1); jd < g(2050, 1, 1); jd += 5) {
        const x = jd2hijriahSyamsiah(jd);
        if (hijriahSyamsiah2jd(x.tahun, x.bulan, x.tanggal) !== jd) salah++;
    }
    cek("konversi bolak-balik 1950-2050", salah === 0, `(${salah})`);
}

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exit(gagal ? 1 : 0);