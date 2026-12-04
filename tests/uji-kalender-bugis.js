// Uji kalender Bugis. Jalankan dari akar proyek:
//     node tests/uji-kalender-bugis.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/data/nama-bugis.js", "js/sistem/bugis.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const { greg2JD, jd2hariBugis, jd2bugis, jd2namaBugis, jdHariBugisBerikutnya, bugis2hari } = ctx;

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

const acuan = greg2JD(1780, 4, 24);
const n = jd2namaBugis(acuan);

// 1. Titik acuan
cek("24-4-1780 = hari ke-1 daur 60", jd2hariBugis(acuan) === 1);
cek("24-4-1780 = poṅ juruwatta", n.bilangDuappulo === "poṅ" && n.putaran === "juruwatta", JSON.stringify(n));
cek("24-4-1780 = tuoi, mappéaṅṅi, tasimara supai",
    n.bilangEppa === "tuoi" && n.bilangLima === "mappéaṅṅi" && n.bilangTellu === "tasimara supai", JSON.stringify(n));

// 2. Pergantian putaran dan daur
const nama = jd => { const x = jd2namaBugis(jd); return `${x.bilangDuappulo} ${x.putaran}`; };
cek("hari ke-20 = tumpakalé juruwatta", nama(acuan + 19) === "tumpakalé juruwatta", nama(acuan + 19));
cek("hari ke-21 = poṅ banawa", nama(acuan + 20) === "poṅ banawa", nama(acuan + 20));
cek("hari ke-41 = poṅ bisaka", nama(acuan + 40) === "poṅ bisaka", nama(acuan + 40));
cek("hari ke-61 = poṅ juruwatta lagi", nama(acuan + 60) === "poṅ juruwatta", nama(acuan + 60));
cek("sehari sebelum acuan = tumpakalé bisaka", nama(acuan - 1) === "tumpakalé bisaka", nama(acuan - 1));

// 3. Kesinambungan dan rentang semua siklus (tahun 1-3000 M)
{
    let salah = 0;
    let sblm = jd2bugis(greg2JD(1, 1, 1) - 1);
    for (let jd = greg2JD(1, 1, 1); jd < greg2JD(3000, 1, 1); jd++) {
        const b = jd2bugis(jd);
        const lanjut = b.hari === sblm.hari % 60 + 1
            && b.bilangEppa === sblm.bilangEppa % 4 + 1
            && b.bilangLima === sblm.bilangLima % 5 + 1;
        const nm = jd2namaBugis(jd);
        if (!lanjut || Object.values(nm).some(v => typeof v !== "string" || v === "")) salah++;
        sblm = b;
    }
    cek("semua siklus bersambung dan bernama (1-3000 M)", salah === 0, `(${salah} hari)`);
}

// 4. Fungsi kebalikan
{
    let salah = 0;
    for (let jd = acuan - 500; jd < acuan + 500; jd++) {
        for (const h of [1, 21, 41, 60]) {
            const j = jdHariBugisBerikutnya(h, jd);
            if (jd2hariBugis(j) !== h || j < jd || j - jd >= 60) salah++;
        }
    }
    cek("jdHariBugisBerikutnya tepat dan < 60 hari", salah === 0, `(${salah})`);
    cek("bugis2hari(2, 1) = 21, bugis2hari(3, 20) = 60", bugis2hari(2, 1) === 21 && bugis2hari(3, 20) === 60);
}

// 5. Data nama
cek("bilaṅ duappulo 20 nama", ambil("daftar_bilangDuappulo").length === 21);
cek("bilaṅ tĕllu 3 putaran × 3 nama",
    ambil("daftar_bilangTellu").slice(1).every(p => p.length === 4));

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);
