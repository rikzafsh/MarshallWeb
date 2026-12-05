// Uji kalender Rowot Sasak: tanggal Hijriah Sasak (windon), ngandaṅ rowot, dan
// mangsĕ. Dibandingkan dengan tests/rujukan/rowot-sasak.js. Jalankan dari akar proyek:
//     node tests/uji-kalender-sasak.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");
const RS = require("./rujukan/rowot-sasak.js");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/sistem/pawukon.js", "js/sistem/jawa.js",
                 "js/sistem/sasak.js", "js/data/nama-sasak.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

// 1. Tanggal: sama dengan windon rujukan untuk 1 sampai 2073 H (sesudahnya rujukan
//    tidak memakai hari tambahan ambal kalender Jawa)
{
    let beda = 0, hari = 0;
    for (let jd = c.sasak2jd(1, 1, 1); jd < c.sasak2jd(1, 1, 2074); jd++) {
        const s = c.jd2sasak(jd), h = RS.jdToHijri(jd);
        if (s.tahunSasak !== h.year || s.bulanSasak !== h.month || s.tanggalSasak !== h.day) beda++;
        hari++;
    }
    cek(`jd2sasak sama dengan windon rujukan (1-2073 H, ${hari} hari)`, beda === 0, `(${beda})`);
    const W = ambil("daftar_tahunSasak");
    const nama = t => W[c.tahunSasak2windon(t)];
    cek("1355 alif; 1436 éhé (2015), 1437 jimawal, 1438 sé", nama(1355) === "alif" && nama(1436) === "éhé"
        && nama(1437) === "jimawal" && nama(1438) === "sé");
    cek("1 Muharam 1355 = 24-3-1936", c.sasak2jd(1, 1, 1355) === c.greg2JD(1936, 3, 24));
    const s = c.jd2sasak(c.greg2JD(2026, 12, 5));
    cek("5-12-2026 = 24-6-1448", s.tanggalSasak === 24 && s.bulanSasak === 6 && s.tahunSasak === 1448);
}

// 2. Ngandaṅ rowot: sama dengan rujukan 1700-2300
{
    let beda = 0;
    for (let y = 1700; y <= 2300; y++) {
        const a = RS.ngandangRowot(y), b = c.tahunMasehi2ngandangRowot(y);
        if (a.jd !== b.jd || a.pola !== b.tanggalSasak || (a.warnings.length === 0) !== b.sesuaiPola) beda++;
    }
    cek("tahunMasehi2ngandangRowot sama dengan rujukan (1700-2300)", beda === 0, `(${beda})`);
    const n = c.tahunMasehi2ngandangRowot(2016);
    cek("ngandaṅ 2016 = 5 Sya'ban 1437", n.tanggalSasak === 5 && n.bulanSasak === 8 && n.tahunSasak === 1437 && n.sesuaiPola);
}

// 3. Mangsĕ: sama dengan rujukan setiap hari 1950-2050, kedua skema dan umur
{
    let beda = 0, hari = 0;
    for (let jd = c.greg2JD(1950, 1, 1); jd < c.greg2JD(2051, 1, 1); jd++) {
        for (const skema of ["buku", "tesis"]) for (const umur of ["max", "min"]) {
            const a = RS.mangseFor(jd, { musim: skema, umur }), b = c.jd2mangseSasak(jd, { skema, umur });
            const musimA = a.musim.startsWith("Ketaun") ? 2 : 1;
            if (a.ke !== b.mangse || a.hariKe !== b.hariMangse || musimA !== b.musim
                || a.awalSiklusJD !== b.ngandang.jd || a.ngandangBerikutJD !== b.jdNgandangBerikut) beda++;
        }
        hari++;
    }
    cek(`jd2mangseSasak sama dengan rujukan (1950-2050, ${hari} hari x 4 pilihan)`, beda === 0, `(${beda})`);
}

// 4. Mangsĕ bersambung juga di luar jangkauan pola (ngandaṅ bergeser jauh dari Mei)
{
    let salah = 0;
    let sblm = c.jd2mangseSasak(c.greg2JD(1600, 1, 1) - 1);
    for (let jd = c.greg2JD(1600, 1, 1); jd < c.greg2JD(2400, 1, 1); jd += 1) {
        const m = c.jd2mangseSasak(jd);
        const lanjut = (m.mangse === sblm.mangse && m.hariMangse === sblm.hariMangse + 1)
            || (m.mangse === sblm.mangse + 1 && m.hariMangse === 1)
            || (m.mangse === 1 && m.hariMangse === 1 && sblm.mangse === 12);
        if (!lanjut || m.ngandang.jd > jd || m.jdNgandangBerikut <= jd) salah++;
        sblm = m;
    }
    cek("mangsĕ bersambung dan ngandaṅ mengapit hari itu (1600-2400)", salah === 0, `(${salah})`);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);