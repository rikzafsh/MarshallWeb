// Uji struktur proyek. Jalankan dari akar proyek:
//     node tests/uji-struktur.js
// GAGAL     : kesalahan yang pasti merusak halaman.
// PERINGATAN: hal yang perlu keputusan isi (primbon/aturan), tidak menggagalkan uji.
"use strict";
const fs = require("fs");
const path = require("path");
const { AKAR, daftarSkrip, muatHalaman } = require("./muat");

const HALAMAN = ["index.html", "jawa.html", "bugis.html", "bali.html", "sasak.html", "sunda.html", "tengger.html", "batak.html", "jawa-kuno.html", "masehi.html", "hijriah.html", "wara.html", "cetak.html"];

let gagal = 0;
const cek = (nama, ok, info = "") => {
    console.log(`  ${ok ? "ok   " : "GAGAL"} ${nama}${ok || !info ? "" : " " + info}`);
    if (!ok) gagal++;
};
const peringatan = teks => console.log(`  PERINGATAN ${teks}`);

for (const halaman of HALAMAN) {
    console.log(`\n${halaman}`);

    // 1. Semua skrip lokal ada dan termuat tanpa error
    const skrip = daftarSkrip(halaman);
    const hilang = skrip.filter(s => !fs.existsSync(path.join(AKAR, s)));
    cek("semua <script src> lokal ada", hilang.length === 0, hilang.join(", "));
    let muat;
    try {
        muat = muatHalaman(halaman);
        cek(`${muat.dimuat.length} skrip termuat tanpa error`, true);
    } catch (e) {
        cek("skrip termuat tanpa error", false, e.message);
        continue;
    }
    const { ctx, ambil } = muat;
    if (typeof ctx.greg2JD !== "function") continue;     // halaman alat tanpa skrip kalender

    // 2. Tidak ada variabel global yang bocor saat fungsi kalender dipanggil
    const sebelum = new Set(Object.keys(ctx));
    const jdUji = ctx.greg2JD(2026, 8, 17);
    for (const nama of sebelum) {
        if (typeof ctx[nama] !== "function" || !/^(jd2|np2|nb2|tahunJawa2|wuku2)/.test(nama)) continue;
        try { ctx[nama](jdUji); } catch { /* yang butuh argumen lain dilewati */ }
    }
    const bocor = Object.keys(ctx).filter(k => !sebelum.has(k));
    cek("tidak ada variabel global yang bocor", bocor.length === 0, bocor.join(", "));

    // 3-5 hanya untuk halaman yang memuat primbon Jawa
    if (!ctx.DAFTAR_PRIMBON && !/primbon\.js/.test(skrip.join(" "))) continue;

    // 3. DAFTAR_PRIMBON memuat semua fungsi di primbon.js, dan hanya itu
    const sumberPrimbon = fs.readFileSync(path.join(AKAR, "js/primbon/primbon.js"), "utf8");
    const dideklarasi = [...sumberPrimbon.matchAll(/^function\s+(\w+)/gm)].map(m => m[1]);
    const daftar = ambil("DAFTAR_PRIMBON");
    const terdaftar = new Set(daftar.map(fn => fn.name));
    const belum = [...new Set(dideklarasi)].filter(n => !terdaftar.has(n));
    cek(`DAFTAR_PRIMBON lengkap (${terdaftar.size} fungsi)`, belum.length === 0, `belum terdaftar: ${belum.join(", ")}`);
    cek("DAFTAR_PRIMBON tanpa entri ganda", terdaftar.size === daftar.length);
    const ganda = dideklarasi.filter((n, i) => dideklarasi.indexOf(n) !== i);
    if (ganda.length) peringatan(`fungsi dideklarasikan lebih dari sekali di primbon.js (hanya yang terakhir berlaku): ${ganda.join(", ")}`);

    // 4. Setiap fungsi primbon mengembalikan bentuk { result, data[] } selama satu tahun
    const salahBentuk = new Set();
    const awal = ctx.jawa2jd(1, 1, 1960);
    for (let jd = awal; jd < awal + 355; jd++) {
        for (const fn of daftar) {
            let h;
            try { h = fn(jd); } catch (e) { salahBentuk.add(`${fn.name} (error: ${e.message})`); continue; }
            const ok = h && typeof h.result === "boolean" && Array.isArray(h.data)
                && h.data.every(d => typeof d.name === "string");
            if (!ok) salahBentuk.add(fn.name);
        }
    }
    cek("semua fungsi primbon mengembalikan { result, data[] }", salahBentuk.size === 0, [...salahBentuk].join(", "));

    // 5. Kegiatan hari baik dan aturannya saling cocok
    const kegiatan = ambil("DAFTAR_KEGIATAN").flatMap(g => g.items.map(i => i.id));
    const aturan = Object.keys(ambil("ATURAN_KEGUNAAN"));
    const tanpaAturan = kegiatan.filter(id => !aturan.includes(id));
    const tanpaKegiatan = aturan.filter(id => !kegiatan.includes(id));
    if (tanpaAturan.length) peringatan(`kegiatan tanpa aturan (tidak akan tampil): ${tanpaAturan.join(", ")}`);
    if (tanpaKegiatan.length) peringatan(`aturan yang tidak ada di daftar kegiatan: ${tanpaKegiatan.join(", ")}`);
}

// 6. Berkas js/ yang tidak dimuat halaman mana pun
const semuaDimuat = new Set(HALAMAN.flatMap(daftarSkrip));
const semuaJs = [];
(function telusur(dir) {
    for (const f of fs.readdirSync(path.join(AKAR, dir), { withFileTypes: true })) {
        const rel = `${dir}/${f.name}`;
        if (f.isDirectory()) telusur(rel);
        else if (f.name.endsWith(".js")) semuaJs.push(rel);
    }
})("js");
const yatim = semuaJs.filter(f => !semuaDimuat.has(f));
console.log(`\nberkas js/ yang tidak dimuat halaman mana pun: ${yatim.length ? yatim.join(", ") : "-"}`);

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);