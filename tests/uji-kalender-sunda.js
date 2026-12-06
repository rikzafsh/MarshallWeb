// Uji kalender Sunda: Saka Sunda, Caka Sunda, induṅ poé, pancawara Sunda. Jalankan dari akar proyek:
//     node tests/uji-kalender-sunda.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/data/nama-jawa.js", "js/data/nama-sunda.js",
                 "js/sistem/pawukon.js", "js/sistem/sunda.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;
const BS = ambil("daftar_bulanSakaSunda"), BC = ambil("daftar_bulanCakaSunda"), TC = ambil("daftar_tahunCakaSunda");
const HS = ambil("daftar_hariPekanSunda"), PS = ambil("daftar_pancawaraSunda"), PJ = ambil("daftar_pancawara");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const teksSaka = jd => { const s = c.jd2sakaSunda(jd); return `${s.tanggalSakaSunda} ${BS[s.bulanSakaSunda]} ${s.tahunSakaSunda}`; };
const teksCaka = jd => { const s = c.jd2cakaSunda(jd); return `${s.tanggalCakaSunda} ${BC[s.bulanCakaSunda]} ${s.tahunCakaSunda}`; };
const teksGreg = jd => { const g = c.jd2greg(jd); return `${g.day}-${g.month}-${g.year}`; };
const teksIndung = t => { const i = c.tahunCakaSunda2indungPoe(t); return `${HS[i.hariPekan]} ${PS[i.pancawara]}`; };

// 1. Contoh konversi sumber
const jd2012 = c.greg2JD(2012, 3, 1);
cek("1-3-2012 = 10 katiga 1934 Saka", teksSaka(jd2012) === "10 katiga 1934", teksSaka(jd2012));
cek("1-3-2012 = 1 palguna 1948 Caka", teksCaka(jd2012) === "1 palguna 1948", teksCaka(jd2012));
cek("hitungan hari sumber: 734565 - 28481 dan - 44494",
    jd2012 - ambil("SAKA_SUNDA_EPOCH_JD") === 734565 - 28481 && jd2012 - ambil("CAKA_SUNDA_EPOCH_JD") === 734565 - 44494);

// 2. Titik awal
cek("1 kasa 1 = 24-12-78", teksGreg(c.sakaSunda2jd(1, 1, 1)) === "24-12-78", teksGreg(c.sakaSunda2jd(1, 1, 1)));
cek("1 kartika 1 = 27-10-122", teksGreg(c.cakaSunda2jd(1, 1, 1)) === "27-10-122", teksGreg(c.cakaSunda2jd(1, 1, 1)));

// 3. Induṅ poé
cek("induṅ poé 1-120 = sĕnin manis", teksIndung(1) === "sĕnin manis" && teksIndung(120) === "sĕnin manis", teksIndung(1));
cek("induṅ poé 121-240 = ahad kaliwon", teksIndung(121) === "ahad kaliwon" && teksIndung(240) === "ahad kaliwon", teksIndung(121));
{
    // tiap induṅ poé mundur satu hari dan satu pancawara
    let ok = true;
    for (let k = 1; k < 40; k++) {
        const a = c.tahunCakaSunda2indungPoe(120 * (k - 1) + 1), b = c.tahunCakaSunda2indungPoe(120 * k + 1);
        ok &&= (a.hariPekan + 5) % 7 + 1 === b.hariPekan && (a.pancawara + 3) % 5 + 1 === b.pancawara;
    }
    cek("induṅ poé mundur satu hari dan satu pancawara tiap 120 tahun", ok);
}

// 4. Pancawara Sunda = pancawara Jawa digeser dua
{
    let ok = true;
    for (let jd = jd2012 - 20; jd < jd2012 + 20; jd++) {
        const j = PJ[c.jd2w5(jd)], s = PS[c.jd2w5Sunda(jd)];
        const pasangan = { "lĕgi": "pon", "pahiṅ": "wagé", "pòn": "kaliwon", "wagé": "manis", "kliwòn": "pahiṅ" };
        ok &&= pasangan[j] === s;
    }
    cek("lĕgi→pon, pahiṅ→wagé, pòn→kaliwon, wagé→manis, kliwòn→pahiṅ", ok);
}

// 5. Panjang tahun, bulan, dan daur
cek("128 tahun Saka = 46751 hari", c.sakaSunda2jd(1, 1, 129) - c.sakaSunda2jd(1, 1, 1) === 46751);
cek("Saka kabisat: 1936 ya, 1934 tidak, 1920 (15×128) tidak",
    c.isKabisatSakaSunda(1936) && !c.isKabisatSakaSunda(1934) && !c.isKabisatSakaSunda(1920));
cek("120 tahun Caka = 42524 hari", c.cakaSunda2jd(1, 1, 121) - c.cakaSunda2jd(1, 1, 1) === 42524);
cek("windu Caka = 2835 hari", c.cakaSunda2jd(1, 1, 9) - c.cakaSunda2jd(1, 1, 1) === 2835);
cek("tahun panjang Caka: moñèt, ĕmbé, huraṅ tĕmbĕy; tahun 120 pendek",
    [1, 2, 3, 4, 5, 6, 7, 8].map(c.panjangTahunCakaSunda).join() === "354,355,354,354,355,354,354,355"
    && c.panjangTahunCakaSunda(120) === 354 && c.panjangTahunCakaSunda(240) === 354);
cek("1948 Caka = kalabaṅ", TC[c.tahunCakaSunda2windu(1948)] === "kalabaṅ");
{
    let ok = true;
    for (const t of [1, 120, 1933, 1936, 1920, 2048]) {
        let jml = 0;
        for (let b = 1; b <= 12; b++) jml += c.panjangBulanSakaSunda(b, t);
        ok &&= jml === c.panjangTahunSakaSunda(t) && c.sakaSunda2jd(1, 1, t + 1) - c.sakaSunda2jd(1, 1, t) === jml;
        jml = 0;
        for (let b = 1; b <= 12; b++) jml += c.panjangBulanCakaSunda(b, t);
        ok &&= jml === c.panjangTahunCakaSunda(t) && c.cakaSunda2jd(1, 1, t + 1) - c.cakaSunda2jd(1, 1, t) === jml;
    }
    cek("jumlah panjang bulan = panjang tahun = selisih awal tahun", ok);
}

// 6. Bolak-balik harian dan kesinambungan
{
    let ok = true, info = "";
    let lalu = c.jd2sakaSunda(c.greg2JD(-200, 1, 1) - 1), laluC = c.jd2cakaSunda(c.greg2JD(-200, 1, 1) - 1);
    for (let jd = c.greg2JD(-200, 1, 1); jd < c.greg2JD(2400, 1, 1); jd++) {
        const s = c.jd2sakaSunda(jd), k = c.jd2cakaSunda(jd);
        const balik = c.sakaSunda2jd(s.tanggalSakaSunda, s.bulanSakaSunda, s.tahunSakaSunda) === jd
                   && c.cakaSunda2jd(k.tanggalCakaSunda, k.bulanCakaSunda, k.tahunCakaSunda) === jd;
        const lanjutS = s.tanggalSakaSunda === lalu.tanggalSakaSunda + 1
                     || (s.tanggalSakaSunda === 1 && lalu.tanggalSakaSunda === c.panjangBulanSakaSunda(lalu.bulanSakaSunda, lalu.tahunSakaSunda));
        const lanjutC = k.tanggalCakaSunda === laluC.tanggalCakaSunda + 1
                     || (k.tanggalCakaSunda === 1 && laluC.tanggalCakaSunda === c.panjangBulanCakaSunda(laluC.bulanCakaSunda, laluC.tahunCakaSunda));
        if (!(balik && lanjutS && lanjutC)) { ok = false; info = teksGreg(jd); break; }
        lalu = s; laluC = k;
    }
    cek("bolak-balik dan kesinambungan harian -200 s.d. 2400", ok, info);
}

// 7. 1 kasa tetap di sekitar titik balik Desember
{
    const tahun = [1700, 1800, 1900, 1950, 2000];
    const tgl = tahun.map(t => teksGreg(c.sakaSunda2jd(1, 1, t)));
    cek("1 kasa 1700-2000 Saka jatuh 21-23 Desember",
        tahun.every(t => { const g = c.jd2greg(c.sakaSunda2jd(1, 1, t)); return g.month === 12 && g.day >= 21 && g.day <= 23; }),
        tgl.join(", "));
}

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exitCode = gagal ? 1 : 0;