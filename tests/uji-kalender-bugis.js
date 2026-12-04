// Uji siklus hari Bugis (bilaṅ). Jalankan dari akar proyek:
//     node tests/uji-kalender-bugis.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/data/nama-bugis.js", "js/sistem/bilang-bugis.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;
const D20 = ambil("daftar_bilangDuappulo"), PUT = ambil("daftar_putaranBilang");
const EPPA = ambil("daftar_bilangEppa"), LIMA = ambil("daftar_bilangLima");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const nama = jd => `${D20[c.jd2bilangDuappulo(jd)]} ${PUT[c.jd2putaranBilang(jd)]}`;
const acuan = c.greg2JD(1780, 4, 24);

// 1. Titik acuan
cek("24-4-1780 = nb 1", c.jd2nb(acuan) === 1);
cek("24-4-1780 = poṅ juruwatta", nama(acuan) === "poṅ juruwatta", nama(acuan));
cek("24-4-1780 = tasimara supai, tuoi, mappéaṅṅi",
    c.nb2namaBilangTellu(1) === "tasimara supai" && EPPA[c.jd2bilangEppa(acuan)] === "tuoi"
    && LIMA[c.jd2bilangLima(acuan)] === "mappéaṅṅi");

// 2. Pergantian putaran dan daur
cek("nb 20 = tumpakalé juruwatta", nama(acuan + 19) === "tumpakalé juruwatta", nama(acuan + 19));
cek("nb 21 = poṅ banawa", nama(acuan + 20) === "poṅ banawa", nama(acuan + 20));
cek("nb 41 = poṅ bisaka", nama(acuan + 40) === "poṅ bisaka", nama(acuan + 40));
cek("nb 61 = poṅ juruwatta lagi", nama(acuan + 60) === "poṅ juruwatta", nama(acuan + 60));
cek("sehari sebelum acuan = tumpakalé bisaka", nama(acuan - 1) === "tumpakalé bisaka", nama(acuan - 1));

// 3. Bilaṅ tĕllu kembali ke 1 pada setiap poṅ
{
    const urut = Array.from({ length: 60 }, (_, i) => c.nb2bilangTellu(i + 1));
    const tiapPong = [1, 21, 41].every(nb => urut[nb - 1] === 1);
    const ujung = [20, 40, 60].every(nb => urut[nb - 1] === 2);   // 20 = 3·6 + 2
    cek("bilaṅ tĕllu = 1 pada setiap poṅ, 2 pada tumpakalé", tiapPong && ujung, urut.join(""));
    cek("poṅ banawa = pĕttu rilaoni, poṅ bisaka = golla paérui",
        c.nb2namaBilangTellu(21) === "pĕttu rilaoni" && c.nb2namaBilangTellu(41) === "golla paérui");
}

// 3b. Bilaṅ aséra kembali ke 1 pada setiap poṅ
{
    const urut = Array.from({ length: 60 }, (_, i) => c.nb2bilangAsera(i + 1));
    const tiapPong = [1, 21, 41].every(nb => urut[nb - 1] === 1);
    const ujung = [20, 40, 60].every(nb => urut[nb - 1] === 2);   // 20 = 9·2 + 2
    cek("bilaṅ aséra = 1 pada setiap poṅ, 2 pada tumpakalé", tiapPong && ujung, urut.join(""));
    cek("bilaṅ aséra: poṅ batu paonroṅ, poṅ tosĕnrijawa, poṅ alé karaja; nb 9 = panorĕṅ mulliṅi",
        c.nb2namaBilangAsera(1) === "poṅ batu paonroṅ" && c.nb2namaBilangAsera(21) === "poṅ tosĕnrijawa"
        && c.nb2namaBilangAsera(41) === "poṅ alé karaja" && c.nb2namaBilangAsera(9) === "panorĕṅ mulliṅi");
    cek("bilaṅ aséra 3 putaran × 9 nama", ambil("daftar_bilangAsera").slice(1).every(p => p.length === 10));
}

// 4. Kesinambungan dan rentang (tahun 1-3000 M)
{
    let salah = 0;
    let sblm = c.jd2nb(c.greg2JD(1, 1, 1) - 1);
    for (let jd = c.greg2JD(1, 1, 1); jd < c.greg2JD(3000, 1, 1); jd++) {
        const nb = c.jd2nb(jd);
        const ok = nb === sblm % 60 + 1
            && D20[c.nb2bilangDuappulo(nb)] && PUT[c.nb2putaranBilang(nb)]
            && c.nb2namaBilangTellu(nb) && c.nb2namaBilangAsera(nb)
            && EPPA[c.nb2bilangEppa(nb)] && LIMA[c.nb2bilangLima(nb)]
            && c.jd2bilangDuappulo(jd) === c.nb2bilangDuappulo(nb);
        if (!ok) salah++;
        sblm = nb;
    }
    cek("nomor bilaṅ bersambung dan semua siklus bernama (1-3000 M)", salah === 0, `(${salah} hari)`);
}

// 5. Kebalikan
{
    let salah = 0;
    for (let jd = acuan - 500; jd < acuan + 500; jd++) {
        for (const nb of [1, 21, 41, 60]) {
            const j = c.jdNbBerikutnya(nb, jd);
            if (c.jd2nb(j) !== nb || j < jd || j - jd >= 60) salah++;
        }
    }
    cek("jdNbBerikutnya tepat dan < 60 hari", salah === 0, `(${salah})`);
    let bolak = 0;
    for (let nb = 1; nb <= 60; nb++) {
        if (c.putaranBilang2nb(c.nb2putaranBilang(nb), c.nb2bilangDuappulo(nb)) !== nb) bolak++;
    }
    cek("putaranBilang2nb kebalikan nb2putaranBilang/nb2bilangDuappulo", bolak === 0);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);
