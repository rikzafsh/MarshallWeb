// Uji kalender Batak (sistem/batak.js) dan fase Bulan ringan (sistem/astronomi-ringan.js).
// Jalankan dari akar proyek:
//     node tests/uji-batak.js
// Rujukan: skripsi Fadly Rahmadi (2022) Tabel 4.1 (Tahun Baru Batak 2008-2022),
// dan sistem/astronomi.js (vendor/persis, ELP/VSOP) sebagai pembanding fase Bulan.
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");
const { AKAR, muatHalaman } = require("./muat");

const { ctx: c, ambil } = muatHalaman("batak.html");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const jd = (y, m, d) => c.greg2JD(y, m, d);
const tgl = x => { const g = c.jd2greg(x); return `${g.day}/${g.month}/${g.year}`; };

// 1. Fase Bulan ringan (Meeus 49) dibandingkan dengan persis, 1800-2050 (sebelum perbaikan
//    ΔT persis 1800-1920 di vendor/persis/core/dynamical_time.js, selisihnya sampai berjam-jam)
{
    const { ctx: a } = muatHalaman("jawa-kuno.html");
    vm.runInContext(fs.readFileSync(path.join(AKAR, "js/sistem/astronomi-ringan.js"), "utf8"), a);
    let maks = 0, maksP = 0;
    for (let k = a.jd2nomorBulanBaru(jd(1800, 1, 15)); k < a.jd2nomorBulanBaru(jd(2050, 1, 1)); k++) {
        maks = Math.max(maks, Math.abs(a.jdBulanBaruRingan(k) - a.jdBulanBaru(k)));
        maksP = Math.max(maksP, Math.abs(a.jdPurnamaRingan(k) - a.jdPurnama(k)));
    }
    cek("ijtimak dan purnama 1800-2050 berselisih < 1 menit dari persis",
        maks * 1440 < 1 && maksP * 1440 < 1, `(${(maks * 1440).toFixed(2)}, ${(maksP * 1440).toFixed(2)} menit)`);
    let s = 0;
    for (let x = jd(1900, 1, 1); x < jd(2050, 1, 1); x += 41) {
        let d = Math.abs(a.bujurMatahariRingan(x) - a.jd2bujurMatahari(x));
        s = Math.max(s, d > 180 ? 360 - d : d);
    }
    cek("bujur Matahari 1900-2050 berselisih < 0,02°", s < 0.02, `(${s.toFixed(4)}°)`);
    // ΔT persis = Espenak-Meeus + koreksi percepatan pasang surut Bulan (-0,000012932 (y-1955)²)
    let dt = 0;
    for (let y = 1620; y < 2005; y += 1) {
        const p = a.jd2deltaT(jd(y, 7, 1)), r = a.deltaTRingan(y + 0.5) + (y < 1955 ? -0.000012932 * (y + 0.5 - 1955) ** 2 : 0);
        dt = Math.max(dt, Math.abs(p - r));
    }
    cek("ΔT persis 1620-2004 sama dengan rumus Espenak-Meeus (< 0,1 detik)", dt < 0.1, `(${dt.toFixed(2)} detik)`);
}

// 2. Tabel 4.1: Tahun Baru Batak 2008-2022
{
    const tabel = [[2008, 3, 9], [2009, 2, 26], [2010, 3, 17], [2011, 3, 6], [2012, 2, 23], [2013, 3, 13], [2014, 3, 2],
        [2015, 2, 19], [2016, 3, 9], [2017, 2, 26], [2018, 2, 15], [2019, 3, 7], [2020, 2, 24], [2021, 3, 14], [2022, 3, 3]];
    const selisih = tabel.map(([y, m, d]) => c.bulanTahunBatak(y)[0].jdAwal - jd(y, m, d));
    cek("bona ni taon 2008-2022: tahun yang sama untuk ke-15 data (selisih ≤ 2 hari)", selisih.every(d => Math.abs(d) <= 2), selisih.join());
    cek("bona ni taon tepat pada 10 dari 15 tahun", selisih.filter(d => d === 0).length === 10, selisih.join());
    // panjang tahun menurut tabel: 384/385 hari pada 2009, 2012, 2015, 2018, 2020
    const panjang = tabel.slice(0, -1).map(([y]) => c.tahunBatakPanjang(y) ? y : 0).filter(Boolean);
    cek("tahun panjang (lamadu) 2008-2021 = 2009, 2012, 2015, 2018, 2020", panjang.join() === "2009,2012,2015,2018,2020", panjang.join());
}

// 3. Struktur 1800-2200: bulan 29/30 hari, tahun 12/13 bulan, bersambung, ±7 lamadu per 19 tahun
{
    let salah = 0, panjang = 0;
    for (let y = 1800; y < 2200; y++) {
        const d = c.bulanTahunBatak(y), b = c.bulanTahunBatak(y + 1);
        if (d.length !== 12 && d.length !== 13) salah++;
        if (d.length === 13) panjang++;
        if (d[d.length - 1].jdAwal + d[d.length - 1].panjang !== b[0].jdAwal) salah++;
        const awal = c.jd2greg(d[0].jdAwal);
        if (awal.month * 100 + awal.day < 216 || awal.month * 100 + awal.day > 318) salah++;
        for (const s of d) {
            if (s.panjang !== 29 && s.panjang !== 30) salah++;
            const x = c.jd2batak(s.jdAwal), z = c.jd2batak(s.jdAwal + s.panjang - 1);
            if (x.tahun !== y || x.bulan !== s.bulan || x.hari !== 1 || z.hari !== s.panjang) salah++;
        }
    }
    cek("1800-2199: bulan 29/30 hari, tahun 12/13 bulan, bona ni taon 16/2-18/3, bersambung", !salah, `(${salah})`);
    cek(`lamadu ${panjang} kali dalam 400 tahun (siklus Meton: ${(400 * 7 / 19).toFixed(1)})`, Math.abs(panjang - 400 * 7 / 19) < 3);
}

// 4. Purnama jatuh dekat hari ke-15 (tula)
{
    const hari = {};
    for (let k = c.jd2nomorBulanBaruRingan(jd(2000, 1, 1)); k < c.jd2nomorBulanBaruRingan(jd(2030, 1, 1)); k++) {
        const p = Math.floor(c.jdPurnamaRingan(k) + 7 / 24 + 0.5) - 0.5;
        const h = c.jd2batak(p).hari;
        hari[h] = (hari[h] || 0) + 1;
    }
    cek("2000-2029: purnama jatuh pada hari ke-13 sampai 16, terbanyak 15 (tula)", Object.keys(hari).every(h => h >= 13 && h <= 16) && hari[15] === Math.max(...Object.values(hari)), JSON.stringify(hari));
    const N = ambil("daftar_hariBatak");
    cek("30 nama hari, hari ke-15 = tula", N.length === 31 && N[15] === "tula" && N[30] === "ringkar");
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);