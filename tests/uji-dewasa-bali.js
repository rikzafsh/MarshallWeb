// Uji ala-ayuning dewasa Bali (primbon/dewasa-bali.js, dewasa-bali-mesin.js).
// Jalankan dari akar proyek:
//     node tests/uji-dewasa-bali.js
// Data dibangun ulang dengan: node alat/bangun-dewasa-bali.js <halaman.mhtml>
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/sistem/pawukon.js", "js/sistem/pawukon-bali.js",
                 "js/sistem/saka-bali.js", "js/data/nama-bali.js",
                 "js/primbon/dewasa-bali.js", "js/primbon/dewasa-bali-mesin.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;
const D = ambil("DEWASA_BALI"), K = ambil("DAFTAR_KEGIATAN_BALI");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

// 1. Data
{
    const BATAS = { w2: 2, w3: 3, w5: 5, w6: 6, w7: 7, w8: 8, w9: 9, w10: 10, wuku: 30, sasih: 12,
                    penanggal: 15, pangelong: 15, purnama: 1, tilem: 1, tanggalSasih: 1 };
    const salah = [];
    for (const d of D) for (const s of d.syarat) {
        if (!Object.keys(s).length) salah.push(`${d.nama}: syarat kosong`);
        for (const [k, v] of Object.entries(s)) {
            const min = k === "penanggal" || k === "pangelong" ? 0 : 1;       // 0 = sembarang taṅgal
            if (!(k in BATAS) || !(v >= min && v <= BATAS[k])) salah.push(`${d.nama}: ${k}=${v}`);
        }
    }
    cek(`${D.length} dewasa, semua syarat sah`, D.length === 220 && !salah.length, salah.slice(0, 5).join("; "));
    const id = new Set(K.flatMap(g => g.items.map(k => k.id)));
    const asing = D.flatMap(d => [...d.baik, ...d.buruk]).filter(x => !id.has(x));
    cek("semua kegiatan dewasa terdaftar di DAFTAR_KEGIATAN_BALI", !asing.length, asing.slice(0, 5).join());
    const ejaanLama = D.map(d => d.nama).filter(n => /[A-Z]|e|ng|ny|a(?!\p{L})/u.test(n));
    cek("nama dewasa berejaan Bali (huruf kecil, ĕ/é, ṅ, ñ, -ă)", !ejaanLama.length, ejaanLama.slice(0, 5).join("; "));
    cek("induk kegiatan terdaftar", K.flatMap(g => g.items).every(k => !k.induk || id.has(k.induk)));
    cek("sifat sesuai kegunaan (ala tanpa kegunaan baik, ayu tanpa kegunaan buruk)",
        D.every(d => (d.sifat !== "ala" || (!d.baik.length && d.umum <= 0)) && (d.sifat !== "ayu" || (!d.buruk.length && d.umum >= 0))));
}

// 2. Pencocokan syarat terhadap unsur kalender
{
    const ada = (jd, nama) => c.jd2dewasaBali(jd).some(d => d.nama === nama);
    let salah = 0, cocok = { "budă sukă": 0, "purnamă dantă": 0, "sri tumpuk": 0, "nagă naut": 0, "kală jaṅkut": 0 };
    for (let jd = c.greg2JD(2020, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const s = c.jd2sakaBali(jd);
        const budaKliwon = c.jd2w7(jd) === 4 && c.jd2w5(jd) === 5;
        const harap = {
            "budă sukă": budaKliwon && s.keteranganTanggal === 4,
            "purnamă dantă": budaKliwon && s.keteranganTanggal === 3,
            "sri tumpuk": c.jd2w8Bali(jd) === 1 && c.jd2w10Bali(jd) === 5,
            "nagă naut": s.tanggalSasih === s.sasih || s.tanggalNgunaratri === s.sasih,
            "kală jaṅkut": c.jd2w2Bali(jd) === 2 && c.jd2w3(jd) === 3,
        };
        for (const [nama, h] of Object.entries(harap)) {
            if (ada(jd, nama) !== h) salah++;
            if (h) cocok[nama]++;
        }
    }
    cek("budă sukă, purnamă dantă, sri tumpuk, nagă naut, kală jaṅkut tepat pada harinya 2020-2029",
        !salah && Object.values(cocok).every(n => n > 0), `${salah} ${JSON.stringify(cocok)}`);
    // amĕrtă bumi: soma wagé penanggal 1 atau buda pon penanggal 10
    let salahAB = 0;
    for (let jd = c.greg2JD(2024, 1, 1); jd < c.greg2JD(2027, 1, 1); jd++) {
        const s = c.jd2sakaBali(jd), pn = s.keteranganTanggal === 1 || s.keteranganTanggal === 3;
        const t = [s.tanggalSasih, s.tanggalNgunaratri];
        const h = pn && ((c.jd2w7(jd) === 2 && c.jd2w5(jd) === 4 && t.includes(1)) || (c.jd2w7(jd) === 4 && c.jd2w5(jd) === 3 && t.includes(10)));
        if (ada(jd, "amĕrtă bumi") !== h) salahAB++;
    }
    cek("amĕrtă bumi (saptawara + pañcawara + penanggal, termasuk ṅunaratri)", !salahAB, `(${salahAB})`);
}

// 3. Pemilihan dewasa ayu
{
    const a = c.greg2JD(2026, 1, 1), b = c.greg2JD(2026, 12, 31);
    let salah = 0, jumlah = 0;
    for (const g of K) for (const k of g.items) {
        const hari = c.cariDewasaAyu(k.id, a, b);
        jumlah += hari.length;
        for (let i = 0; i < hari.length; i++) {
            const n = c.nilaiDewasaBali(hari[i].jd, k.id);
            if (n.larangan.length || n.skor < 2 || (i && hari[i].skor > hari[i - 1].skor)) salah++;
        }
    }
    cek(`hari baik tanpa larangan, skor ≥ 2, terurut (${jumlah} hari-kegiatan dalam 2026)`, !salah && jumlah > 0, `(${salah})`);
    const padi = c.cariDewasaAyu("menanam_padi", a, b), umum = c.cariDewasaAyu("menanam", a, b);
    cek("kegiatan berinduk ikut dinilai dengan dewasa induknya (menanam → menanam padi)",
        padi.some(h => h.umum.length) && umum.length > 0);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);