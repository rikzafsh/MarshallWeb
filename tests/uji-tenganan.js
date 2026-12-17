// Uji kalender Tenganan Pegringsingan (sistem/tenganan.js).
// Jalankan dari akar proyek:
//     node tests/uji-tenganan.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/sistem/tenganan.js", "js/data/nama-bali.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const c = ctx;
const ambil = nama => vm.runInContext(nama, ctx);
const S = ambil("daftar_sasihTenganan");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const tg = (y, m, d) => c.jd2tenganan(c.greg2JD(y, m, d));

// 1. Struktur tahun
{
    const tahun = [1, 2, 3].map(j => ambil("_TG_UMUR")[j].reduce((a, b) => a + b));
    cek("panjang tahun I, II, III = 360, 352, 383; putaran 1095 hari", tahun.join() === "360,352,383");
    cek("jenis tahun dari sisa ÷ 3 (1936 → I, 1937 → II, 1938 → III)",
        c.jenisTahunTenganan(1936) === 1 && c.jenisTahunTenganan(1937) === 2 && c.jenisTahunTenganan(1938) === 3);
    let salah = 0;
    for (let t = 1800; t < 2100; t++) {
        const n = c.awalTahunTenganan(t + 1) - c.awalTahunTenganan(t);
        if (n !== ambil("_TG_PANJANG")[c.jenisTahunTenganan(t)]) salah++;
        const a = c.jd2tenganan(c.awalTahunTenganan(t));
        if (a.tahun !== t || a.sasih !== 1 || a.hari !== 1) salah++;
    }
    cek("awal tahun 1800-2099 berurutan dan jatuh pada kasă hari 1", !salah, `(${salah})`);
    // kapat sep hanya pada tahun III
    let ks = 0, salahKs = 0;
    for (let jd = c.greg2JD(2000, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const t = c.jd2tenganan(jd);
        if (t.sasih === 5) { ks++; if (t.jenisTahun !== 3) salahKs++; }
        if (t.hari > t.umurSasih) salahKs++;
    }
    cek(`kapat sep hanya pada tahun III (${ks} hari 2000-2029)`, ks > 0 && !salahKs);
}

// 2. Gambar 4 makalah: Agustus 2014
{
    const harap = [[1, 1, 13, 8], [3, 1, 15, 8], [4, 2, 1, 8], [18, 2, 15, 8], [19, 1, 1, 9], [31, 1, 13, 9]];
    const ok = harap.every(([d, paro, tanggal, sasih]) => {
        const t = tg(2014, 8, d);
        return t.tahun === 1936 && t.paro === paro && t.tanggal === tanggal && t.sasih === sasih;
    });
    cek("Agustus 2014: 1/8 pang 13 kapitu, 4/8 hud 1, 19/8 pang 1 kawolu 1936", ok);
    cek("3/8/2014 purnamă (upacara Purnama)", tg(2014, 8, 3).keterangan === 3);
}

// 3. Perang pandan (mekare-kare) di akhir sasih kalimă
{
    const tanggal = [[2022, 6, 23], [2024, 6, 5], [2025, 6, 23], [2026, 6, 10]];
    const ok = tanggal.every(d => { const t = tg(...d); return S[t.sasih] === "kalimă" && t.hari >= 20; });
    cek("perang pandan 23/6/2022, 5/6/2024, 23/6/2025, 10/6/2026 di akhir sasih kalimă", ok,
        tanggal.map(d => { const t = tg(...d); return `${S[t.sasih]} ${t.hari}`; }).join("; "));
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);