// Uji kalender Masehi (sistem/masehi.js): Gregorian, Julian, Julian Terevisi,
// tanggal Romawi, huruf dominikal, dan komputus. Jalankan dari akar proyek:
//     node tests/uji-masehi.js
"use strict";
const { muatHalaman } = require("./muat");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

const { ctx } = muatHalaman("masehi.html");
const { masehi2jd, jd2masehi, kabisatMasehi, panjangBulanMasehi, hurufDominikal, hurufHariMasehi,
        hurufDominikalTanggal, tanggalRomawi, teksTanggalRomawi, tahunAUC, angkaRomawi,
        jdPaskahGregorian, jdPaskahJulian, bilanganEmas, siklusMatahari, indiksi, pekanISO,
        jd2hariPekan, greg2JD, julian2JD, jd2greg, teksISO, jumlahPekanISO, jdAwalTahunMasehi,
        panjangTahunMasehi, eraJepang, tahunTakhtaBritania, tahunHolosen, tahunMinguo, tahunBuddhaThai } = ctx;
const KAL = ["gregorian", "julian", "julianTerevisi"];
const sama = (d, t, b, h) => d.tahun === t && d.bulan === b && d.tanggal === h;

console.log("konversi");
{
    let salah = 0;
    for (let jd = 0.5; jd < 2.9e6; jd += 997) {
        for (const k of KAL) {
            const d = jd2masehi(k, jd);
            if (masehi2jd(k, d.tahun, d.bulan, d.tanggal) !== jd) salah++;
        }
    }
    cek("bolak-balik ketiga kalender (JD 0 sampai 2,9 juta)", salah === 0, `(${salah})`);
    salah = 0;
    for (let jd = 1721425.5; jd < 2.9e6; jd += 101) {
        const g = jd2greg(jd, true), d = jd2masehi("gregorian", jd);
        if (!sama(d, g.year, g.month, g.day)) salah++;
        const j = jd2masehi("julian", jd);
        if (julian2JD(j.tahun, j.bulan, j.tanggal) !== jd) salah++;
    }
    cek("sama dengan greg2JD/jd2greg proleptik dan julian2JD", salah === 0, `(${salah})`);
    cek("5 Oktober 1582 Julian = 15 Oktober 1582 Gregorian = JD 2299160,5",
        masehi2jd("julian", 1582, 10, 5) === 2299160.5 && masehi2jd("gregorian", 1582, 10, 15) === 2299160.5);
    cek("JD 0 = 1 Januari 4713 SM Julian", sama(jd2masehi("julian", 0), -4712, 1, 1));
    cek("selisih Julian 2026: 13 hari", masehi2jd("julian", 2026, 12, 9) === masehi2jd("gregorian", 2026, 12, 22));
}

console.log("\nJulian Terevisi");
{
    let beda = 0;
    for (let jd = masehi2jd("gregorian", 1600, 3, 1); jd <= masehi2jd("gregorian", 2800, 2, 28); jd += 3) {
        const a = jd2masehi("gregorian", jd), b = jd2masehi("julianTerevisi", jd);
        if (!sama(b, a.tahun, a.bulan, a.tanggal)) beda++;
    }
    cek("sama dengan Gregorian 1 Maret 1600 sampai 28 Februari 2800", beda === 0, `(${beda})`);
    cek("29 Februari 1600 G = 28 Februari 1600 JT", sama(jd2masehi("julianTerevisi", masehi2jd("gregorian", 1600, 2, 29)), 1600, 2, 28));
    cek("29 Februari 2800 G = 1 Maret 2800 JT", sama(jd2masehi("julianTerevisi", masehi2jd("gregorian", 2800, 2, 29)), 2800, 3, 1));
    const kab = [2000, 2100, 2400, 2800, 2900, 3300].map(t => kabisatMasehi("julianTerevisi", t));
    cek("kabisat JT: 2000 ya, 2100 tidak, 2400 ya, 2800 tidak, 2900 ya, 3300 ya",
        JSON.stringify(kab) === JSON.stringify([true, false, true, false, true, true]));
    cek("Februari 1900: G 28, J 29 hari", panjangBulanMasehi("gregorian", 1900, 2) === 28 && panjangBulanMasehi("julian", 1900, 2) === 29);
}

console.log("\nhuruf dominikal");
{
    const g = [1900, 2000, 2023, 2024, 2025, 2026].map(t => hurufDominikal("gregorian", t)).join(" ");
    cek("Gregorian 1900 G, 2000 BA, 2023 A, 2024 GF, 2025 E, 2026 D", g === "G BA A GF E D", g);
    cek("Julian 2026 E, 1500 ED (1 Januari 1500 Rabu)", hurufDominikal("julian", 2026) === "E" && hurufDominikal("julian", 1500) === "ED");
    let salah = 0;
    for (const k of KAL) {
        for (let t = 1580; t < 1610; t++) {
            for (let b = 1; b <= 12; b++) {
                for (let h = 1; h <= panjangBulanMasehi(k, t, b); h++) {
                    const minggu = jd2hariPekan(masehi2jd(k, t, b, h)) === 0;
                    if (minggu !== (hurufHariMasehi(k, t, b, h) === hurufDominikalTanggal(k, t, b, h))) salah++;
                }
            }
        }
    }
    cek("hari Minggu ⇔ huruf hari = huruf dominikal yang berlaku (1580-1609)", salah === 0, `(${salah})`);
    cek("tahun kabisat: 24 dan 25 Februari sama-sama f",
        hurufHariMasehi("gregorian", 2024, 2, 24) === "F" && hurufHariMasehi("gregorian", 2024, 2, 25) === "F");
}

console.log("\nRomawi");
{
    const r = (t, b, h) => teksTanggalRomawi(tanggalRomawi(t, b, h));
    const kasus = [
        [[2026, 1, 1], "Kal. Ianuariis"], [[2026, 1, 3], "a.d. III Non. Ianuarias"], [[2026, 1, 4], "prid. Non. Ianuarias"],
        [[2026, 1, 5], "Non. Ianuariis"], [[2026, 1, 13], "Id. Ianuariis"], [[2026, 1, 14], "a.d. XIX Kal. Februarias"],
        [[2026, 3, 7], "Non. Martiis"], [[2026, 3, 15], "Id. Martiis"], [[2026, 12, 25], "a.d. VIII Kal. Ianuarias"],
        [[2025, 2, 14], "a.d. XVI Kal. Martias"], [[2024, 2, 23], "a.d. VII Kal. Martias"],
        [[2024, 2, 24], "a.d. bis VI Kal. Martias"], [[2024, 2, 25], "a.d. VI Kal. Martias"],
        [[2024, 2, 29], "prid. Kal. Martias"], [[-50, 7, 20], "a.d. XIII Kal. Sextiles"], [[-44, 7, 1], "Kal. Quinctilibus"],
        [[-43, 7, 1], "Kal. Iuliis"], [[-8, 7, 20], "a.d. XIII Kal. Sextiles"], [[-7, 7, 20], "a.d. XIII Kal. Augustas"],
        [[2026, 4, 13], "Id. Aprilibus"], [[2026, 9, 4], "prid. Non. Septembres"], [[2026, 11, 1], "Kal. Novembribus"],
    ];
    for (const [[t, b, h], harap] of kasus) cek(`${h}/${b}/${t} = ${harap}`, r(t, b, h) === harap, r(t, b, h));
    cek("1 M = 754 a.u.c., 753 SM = 1 a.u.c.", tahunAUC(1) === 754 && tahunAUC(-752) === 1);
    cek("angka Romawi 2779 = MMDCCLXXIX, 1948 = MCMXLVIII", angkaRomawi(2779) === "MMDCCLXXIX" && angkaRomawi(1948) === "MCMXLVIII");
}

console.log("\nkomputus");
{
    const g = t => jd2masehi("gregorian", jdPaskahGregorian(t)), o = t => jd2masehi("gregorian", jdPaskahJulian(t));
    cek("Paskah Barat 2024 31/3, 2025 20/4, 2026 5/4", sama(g(2024), 2024, 3, 31) && sama(g(2025), 2025, 4, 20) && sama(g(2026), 2026, 4, 5));
    cek("Paskah Ortodoks 2024 5/5, 2025 20/4, 2026 12/4", sama(o(2024), 2024, 5, 5) && sama(o(2025), 2025, 4, 20) && sama(o(2026), 2026, 4, 12));
    cek("Paskah selalu hari Minggu (1583-2600)", (() => {
        for (let t = 1583; t <= 2600; t++) if (jd2hariPekan(jdPaskahGregorian(t)) !== 0 || jd2hariPekan(jdPaskahJulian(t)) !== 0) return false;
        return true;
    })());
    cek("2026: bilangan emas 13, siklus matahari 19, indiksi 4", bilanganEmas(2026) === 13 && siklusMatahari(2026) === 19 && indiksi(2026) === 4);
    const p1 = pekanISO(masehi2jd("gregorian", 2027, 1, 1)), p2 = pekanISO(masehi2jd("gregorian", 2025, 12, 29));
    cek("pekan ISO: 1/1/2027 = pekan 53 2026, 29/12/2025 = pekan 1 2026",
        p1.tahun === 2026 && p1.pekan === 53 && p2.tahun === 2026 && p2.pekan === 1);
}

console.log("\nISO dan Symmetry454");
{
    const g = (t, b, h) => masehi2jd("gregorian", t, b, h);
    cek("teksISO 23/12/2026 = 2026-W52-3, 3/1/2027 = 2026-W53-7, 1/1/2024 = 2024-W01-1",
        teksISO(g(2026, 12, 23)) === "2026-W52-3" && teksISO(g(2027, 1, 3)) === "2026-W53-7" && teksISO(g(2024, 1, 1)) === "2024-W01-1");
    cek("jumlah pekan ISO 2026 = 53, 2027 = 52, 2020 = 53",
        jumlahPekanISO(2026) === 53 && jumlahPekanISO(2027) === 52 && jumlahPekanISO(2020) === 53);
    let salah = 0, kabisat = 0, mn = 0, mx = 0;
    for (let t = 1; t <= 3000; t++) {
        const a = jdAwalTahunMasehi("symmetry454", t), selisih = a - g(t, 1, 1);
        if (jd2hariPekan(a) !== 1) salah++;
        if (jdAwalTahunMasehi("symmetry454", t + 1) - a !== panjangTahunMasehi("symmetry454", t)) salah++;
        mn = Math.min(mn, selisih); mx = Math.max(mx, selisih);
    }
    for (let t = 1; t <= 293; t++) if (kabisatMasehi("symmetry454", t)) kabisat++;
    cek("S454: tiap tahun mulai Senin dan panjangnya cocok (1-3000)", salah === 0, `(${salah})`);
    cek("S454: 52 tahun kabisat per 293 tahun", kabisat === 52, `(${kabisat})`);
    cek("S454: 1 Januari berjarak paling jauh 4 hari dari 1 Januari Gregorian", mn >= -4 && mx <= 4, `(${mn}..${mx})`);
    cek("S454: 1/1/1 = 1/1/1 G, 1/1/2005 = 3/1/2005 G, 1/1/2026 = 29/12/2025 G",
        jdAwalTahunMasehi("symmetry454", 1) === g(1, 1, 1) && jdAwalTahunMasehi("symmetry454", 2005) === g(2005, 1, 3)
        && jdAwalTahunMasehi("symmetry454", 2026) === g(2025, 12, 29));
    cek("S454: kabisat 2021, 2026, 2032; bukan 2024, 2027",
        [2021, 2026, 2032].every(t => kabisatMasehi("symmetry454", t)) && ![2024, 2027].some(t => kabisatMasehi("symmetry454", t)));
    cek("S454: bulan 28-35-28 hari, Desember kabisat 35",
        panjangBulanMasehi("symmetry454", 2027, 2) === 35 && panjangBulanMasehi("symmetry454", 2027, 12) === 28
        && panjangBulanMasehi("symmetry454", 2026, 12) === 35);
    let bolak = 0;
    for (let jd = 1721425.5; jd < 2900000; jd += 37) {
        const d = jd2masehi("symmetry454", jd);
        if (masehi2jd("symmetry454", d.tahun, d.bulan, d.tanggal) !== jd) bolak++;
    }
    cek("S454: konversi bolak-balik", bolak === 0, `(${bolak})`);
}

console.log("\nera");
{
    const g = (t, b, h) => masehi2jd("gregorian", t, b, h);
    const jp = (t, b, h) => { const e = eraJepang(g(t, b, h)); return e ? `${e.nama} ${e.tahun}` : null; };
    const br = (t, b, h) => { const e = tahunTakhtaBritania(g(t, b, h)); return e ? `${e.tahun} ${e.nama}` : null; };
    cek("Jepang: 30/4/2019 Heisei 31, 1/5/2019 Reiwa 1, 2026 Reiwa 8",
        jp(2019, 4, 30) === "Heisei 31" && jp(2019, 5, 1) === "Reiwa 1" && jp(2026, 12, 23) === "Reiwa 8");
    cek("Jepang: 7/1/1989 Shōwa 64, 8/1/1989 Heisei 1, 1/1/1873 Meiji 6, 1872 tidak ada",
        jp(1989, 1, 7) === "Shōwa 64" && jp(1989, 1, 8) === "Heisei 1" && jp(1873, 1, 1) === "Meiji 6" && jp(1872, 12, 31) === null);
    cek("Jepang: 29/7/1912 Meiji 45, 30/7/1912 Taishō 1, 25/12/1926 Shōwa 1",
        jp(1912, 7, 29) === "Meiji 45" && jp(1912, 7, 30) === "Taishō 1" && jp(1926, 12, 25) === "Shōwa 1");
    cek("Britania: 7/9/2022 71 Elizabeth II, 8/9/2022 1 Charles III, 7/9/2023 1, 8/9/2023 2",
        br(2022, 9, 7) === "71 Elizabeth II" && br(2022, 9, 8) === "1 Charles III"
        && br(2023, 9, 7) === "1 Charles III" && br(2023, 9, 8) === "2 Charles III");
    cek("Britania: 11/12/1936 1 George VI, 6/2/1952 1 Elizabeth II, sebelum 25/10/1760 tidak ada",
        br(1936, 12, 11) === "1 George VI" && br(1952, 2, 6) === "1 Elizabeth II" && br(1760, 10, 24) === null);
    cek("Holosen 2026 = 12026, Minguo 115, Buddha Thai 2569",
        tahunHolosen(2026) === 12026 && tahunMinguo(2026) === 115 && tahunBuddhaThai(2026) === 2569);
    cek("Minguo sebelum 1912 dan Buddha Thai sebelum 1941 tidak ada", tahunMinguo(1911) === null && tahunBuddhaThai(1940) === null);
}

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exit(gagal ? 1 : 0);