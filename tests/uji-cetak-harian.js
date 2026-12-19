// Uji libur nasional pasti (data/libur-nasional.js) dan susunan lembar kalender
// sobek / almanak Bali (halaman/bali-harian.js). Jalankan dari akar proyek:
//     node tests/uji-cetak-harian.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");
const { AKAR, muatHalaman } = require("./muat");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

const { ctx, ambil } = muatHalaman("bali.html");
// DOM tiruan secukupnya agar halaman/bali.js dapat dimuat (form tidak dipasang)
ctx.document = { addEventListener() {}, fonts: null };
ctx.addEventListener = () => {};
for (const f of ["js/halaman/bali.js", "js/halaman/bali-harian.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const jd = (y, m, d) => ctx.greg2JD(y, m, d);
const libur = (y, m, d) => ctx.jd2liburNasional(jd(y, m, d));

// 1. Libur nasional pasti
console.log("libur nasional");
{
    const paskah = { 2000: [4, 23], 2019: [4, 21], 2024: [3, 31], 2025: [4, 20], 2026: [4, 5], 2027: [3, 28] };
    for (const [t, [m, d]] of Object.entries(paskah)) {
        cek(`Paskah ${t} = ${d}/${m}`, ctx.jdPaskah(Number(t)) === jd(Number(t), m, d));
    }
    cek("Jumat Agung 2026 = 3/4", libur(2026, 4, 3).some(n => /Jumat Agung/.test(n)));
    cek("Kenaikan 2026 = 14/5", libur(2026, 5, 14).some(n => /Kenaikan/.test(n)));
    cek("Kenaikan 2024 = 9/5", libur(2024, 5, 9).some(n => /Kenaikan/.test(n)));
    cek("17 Agustus 2026", libur(2026, 8, 17).length === 1);
    cek("1 Juni 2016 belum libur, 2017 libur", libur(2016, 6, 1).length === 0 && libur(2017, 6, 1).length === 1);
    cek("1 Mei 2013 belum libur, 2014 libur", libur(2013, 5, 1).length === 0 && libur(2014, 5, 1).length === 1);
    cek("1 Januari 1940 (sebelum 1946) kosong", libur(1940, 1, 1).length === 0);
    cek("2 Januari 2026 bukan libur", libur(2026, 1, 2).length === 0);
    let n = 0;
    for (let j = jd(2026, 1, 1); j <= jd(2026, 12, 31); j++) n += ctx.jd2liburNasional(j).length;
    cek("2026: 7 libur pasti", n === 7, `(${n})`);
}

// 2. Susunan lembar
const infoTahun = (utama, tahun) => {
    const K = ambil("KALENDER_UTAMA")[utama];
    const nama = typeof K.namaBulan === "function" ? K.namaBulan(tahun) : K.namaBulan;
    const awal = i => i < nama.length ? K.awalBulan(i + 1, tahun) : K.awalBulan(1, tahun + 1);
    const bulan = nama.map((n, i) => ({ nomor: i + 1, nama: n, jdAwal: awal(i), jdAkhir: awal(i + 1) - 1 }));
    return { utama, nama: K.nama, tahun, bulan, jdAwal: bulan[0].jdAwal, jdAkhir: bulan[bulan.length - 1].jdAkhir };
};
const teks = hasil => typeof hasil === "string" ? hasil : hasil.html;

for (const [utama, tahun] of [["saka", 1948], ["saka", 1946], ["gregorian", 2026]]) {
    console.log(`\n${utama} ${tahun}`);
    const info = infoTahun(utama, tahun);
    const hari = info.jdAkhir - info.jdAwal + 1;

    const sobek = ctx.lembarSobekBali(info);
    cek(`sobek: ${sobek.length} lembar = jumlah hari`, sobek.length === hari);
    const s1 = teks(sobek[0]({ nomor: 1 }));
    cek("sobek: lembar pertama memuat hari ke-1", s1.includes(`hari ke-1<br>dari ${hari}`));

    const almanak = ctx.lembarAlmanakBali(info);
    cek(`almanak: ${almanak.length} halaman, kelipatan 4`, almanak.length % 4 === 0);
    cek("almanak: 4 + bulan + hari ≤ jumlah halaman < +4",
        almanak.length >= 4 + info.bulan.length + hari && almanak.length < 8 + info.bulan.length + hari);
    // nomor di daftar isi menunjuk halaman pembuka bulan
    const daftarIsi = teks(almanak[2]({ nomor: 3 }));
    const nomor = [...daftarIsi.matchAll(/<td class="nomor">(\d+)<\/td>/g)].map(m => Number(m[1])).slice(2);
    cek("daftar isi: satu nomor per bulan", nomor.length === info.bulan.length);
    cek("daftar isi: nomor menunjuk pembuka bulan",
        nomor.every(n => almanak[n - 1]({ nomor: n }).kelas === "pembuka-bulan"));
    // halaman sesudah pembuka bulan pertama adalah hari pertama tahun
    const h1 = teks(almanak[nomor[0]]({ nomor: nomor[0] + 1 }));
    cek("halaman hari pertama memuat hari ke-1", h1.includes(`hari ke-1 dari ${hari}`));
}

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exit(gagal ? 1 : 0);