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
        jd2hariPekan, greg2JD, julian2JD, jd2greg } = ctx;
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
        [[2026, 1, 1], "Kal. Ian."], [[2026, 1, 3], "a.d. III Non. Ian."], [[2026, 1, 4], "prid. Non. Ian."],
        [[2026, 1, 5], "Non. Ian."], [[2026, 1, 13], "Id. Ian."], [[2026, 1, 14], "a.d. XIX Kal. Feb."],
        [[2026, 3, 7], "Non. Mart."], [[2026, 3, 15], "Id. Mart."], [[2026, 12, 25], "a.d. VIII Kal. Ian."],
        [[2025, 2, 14], "a.d. XVI Kal. Mart."], [[2024, 2, 23], "a.d. VII Kal. Mart."],
        [[2024, 2, 24], "a.d. bis VI Kal. Mart."], [[2024, 2, 25], "a.d. VI Kal. Mart."],
        [[2024, 2, 29], "prid. Kal. Mart."], [[-50, 7, 20], "a.d. XIII Kal. Sext."], [[-44, 7, 1], "Kal. Quinct."],
        [[-43, 7, 1], "Kal. Iul."], [[-8, 7, 20], "a.d. XIII Kal. Sext."], [[-7, 7, 20], "a.d. XIII Kal. Aug."],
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

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exit(gagal ? 1 : 0);