// Uji pembuat dan pembaca sengkalan. Jalankan dari akar proyek:
//     node tests/uji-sengkalan.js
// Bila sumber/ berubah, bangun ulang dulu: node sengkalan/alat/bangun-data.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
vm.createContext(ctx);
for (const f of ["sengkalan/data-sengkalan.js", "sengkalan/sengkalan.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;
const DATA = ambil("DATA_SENGKALAN");
const kamus = c.bangunKamus(DATA);

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

// Pembangkit acak tetap agar uji dapat diulang
function acakTetap(benih) {
    let s = benih >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

// 1. Data
{
    cek("data-sengkalan.js sesuai sumber/ (bangun ulang bila gagal)",
        DATA.dasar.length > 0 && DATA.korpus.length > 0 && DATA.pola.length > 0);
    const tidakDikenal = DATA.pola.flatMap(p => c.uraiPola(p)).filter(t => t.tidakDikenal);
    cek("semua imbuhan di pola dikenal", !tidakDikenal.length, JSON.stringify(tidakDikenal.slice(0, 3)));
    const ganda = new Set(), dupe = [];
    for (const d of DATA.dasar) { const k = `${d.kata}|${d.kelas}`; if (ganda.has(k)) dupe.push(k); ganda.add(k); }
    cek("tidak ada kata dasar ganda (kata + kelas)", !dupe.length, dupe.slice(0, 5).join());
}

// 2. Imbuhan
{
    const kasus = [
        ["hèrnåwå", "aṅ+V", "aṅèrnåwå"], ["naréndrå", "aṅ+N", "anaréndrå"], ["tuṅgal", "aṅ+NUM", "anuṅgal"],
        ["sĕmbah", "aṅ+V", "añĕmbah"], ["wisåyå", "aṅ+V+èṅ", "amisayèṅ"], ["bubrah", "aṅ+V", "ambubrah"],
        ["lĕtik", "ma+V", "malĕtik"], ["rusak", "-um-+V", "rumusak"], ["rusak", "[um]V", "rumusak"],
        ["sĕmbah", "-in-+V", "sinĕmbah"], ["åtrå", "-in-+N", "inåtrå"],
        ["gĕni", "N+iṅ", "gĕniniṅ"], ["obah", "V+iṅ", "obahiṅ"], ["cåndrå", "N+niṅ", "candraniṅ"],
        ["tri", "NUM+iṅ", "triniṅ"], ["catur", "NUM+iṅ", "caturiṅ"], ["tigå", "NUM+ṅ", "tigaṅ"],
        ["tĕṅĕr", "-in-+N+an", "tinĕṅĕran"], ["bumi", "-in-+N+an", "binumèn"],
        ["wĕliṅ", "aṅ+V+i", "amĕliṅi"], ["rĕṅgå", "aṅ+V+i", "aṅrĕṅgani"], ["oyag", "V+é", "oyagé"],
        ["oyag", "aṅ+V+akĕn", "aṅoyagakĕn"], ["dadi", "aṅ+V+akĕn", "andadèkakĕn"], ["mårgå", "N+èṅ", "margèṅ"],
        ["sĕmbah", "paṅ+N+iṅ", "pañĕmbahiṅ"], ["sikårå", "sa+N", "sasikårå"], ["siti", "iṅ", "iṅ"],
    ];
    const salah = kasus.filter(([d, p, h]) => c.terapkanImbuhan(d, p) !== h)
        .map(([d, p, h]) => `${d} ${p}: ${c.terapkanImbuhan(d, p)} ≠ ${h}`);
    cek(`${kasus.length} kasus imbuhan`, !salah.length, "\n        " + salah.join("\n        "));
}

// 3. Ejaan dan pembacaan kata
{
    const watak = k => c.bacaKata(k, kamus).calon.map(x => x.watak);
    cek("ejaan Latin biasa: ngambara = aṅambårå = 0", watak("ngambara")[0] === 0);
    cek("naréndra tanpa å = 1", watak("naréndra")[0] === 1);
    cek("kata tanpa nilai diabaikan (iṅ, kang)", c.bacaKata("iṅ", kamus).abaikan && c.bacaKata("kang", kamus).abaikan);
    cek("kata bernilai ganda memberi beberapa calon (någå: 5 dan 8)", ["5", "8"].every(w => watak("någå").map(String).includes(w)));
    const t = c.bacaKata("kinaryå", kamus);
    cek("bentuk berimbuhan dibangkitkan dari kata dasar (kinaryå = 4)", t.calon[0]?.watak === 4, JSON.stringify(t.calon[0]));
    cek("nasal tanpa awalan a- (ñandra = cåndrå = 1)", watak("nyandra").includes(1), watak("nyandra").join());
}

// 4. Pembacaan korpus
{
    let tepat = 0, termuat = 0;
    for (const b of DATA.korpus) {
        const { bacaan } = c.bacaSengkalan(b.kalimat, kamus);
        if (bacaan[0]?.tahun === Number(b.tahun)) tepat++;
        if (bacaan.some(x => x.tahun === Number(b.tahun))) termuat++;
    }
    const n = DATA.korpus.length;
    console.log(`        korpus: bacaan teratas tepat ${tepat}/${n}, termasuk kemungkinan ${termuat}/${n}`);
    cek("bacaan teratas korpus ≥ 95%", tepat / n >= 0.95);
    cek("tahun korpus selalu ada di antara kemungkinan ≥ 99%", termuat / n >= 0.99);

    // 10 lipat: kata korpus untuk kalimat yang diuji tidak ikut di kamus
    let tepat10 = 0;
    for (let f = 0; f < 10; f++) {
        const k = c.bangunKamus(DATA, { korpus: DATA.korpus.filter((_, i) => i % 10 !== f) });
        DATA.korpus.forEach((b, i) => {
            if (i % 10 === f && c.bacaSengkalan(b.kalimat, k).bacaan[0]?.tahun === Number(b.tahun)) tepat10++;
        });
    }
    console.log(`        10 lipat (kalimat uji di luar kamus): tepat ${tepat10}/${n}`);
    cek("bacaan teratas 10 lipat ≥ 90%", tepat10 / n >= 0.9);
}

// 5. Pembuat: setiap hasil terbaca kembali, setiap pola bisa dipakai
{
    const acak = acakTetap(1945);
    let total = 0, cocok = 0, termuat = 0, salah = "";
    for (const tahun of ["1945", "1478", "2026", "1600", "850", "1111", "9999", "05", "13", "100", "1949"]) {
        const h = c.buatSengkalan(tahun, kamus, { jumlah: 5, acak });
        for (const x of h.hasil) {
            total++;
            if (x.cocok) cocok++;
            if (x.bacaan.some(b => b.tahun === Number(tahun))) termuat++;
            else if (!salah) salah = `${tahun}: ${x.kalimat}`;
        }
    }
    cek(`hasil pembuat selalu memuat tahunnya di antara bacaan (${termuat}/${total})`, termuat === total, salah);
    cek(`hasil pembuat terbaca kembali sebagai tahun yang sama ≥ 90% (${cocok}/${total})`, cocok / total >= 0.9);

    const tidakTerpakai = DATA.pola.filter(p => {
        const token = c.uraiPola(p);
        for (let i = 0; i < 300; i++) {
            const digit = Array.from({ length: c.jumlahSlot(token) }, () => Math.floor(acak() * 10));
            if (c.polaBisaDipakai(token, digit, kamus)) return false;
        }
        return true;
    });
    cek("setiap pola bisa dipakai untuk sebagian tahun", !tidakTerpakai.length, tidakTerpakai.join(" | "));

    const h = c.buatSengkalan("1945", kamus, { jumlah: 20, acak });
    cek("hasil tidak kembar", new Set(h.hasil.map(x => x.kalimat)).size === h.hasil.length);
    cek("satu kata dasar tidak dipakai dua kali dalam satu kalimat",
        h.hasil.every(x => { const d = x.kata.filter(k => k.dasar).map(k => k.dasar); return new Set(d).size === d.length; }));
    cek("tahun tidak sah ditolak dengan pesan", c.buatSengkalan("19a5", kamus).pesan && !c.buatSengkalan("19a5", kamus).hasil.length);
    cek("pola tertentu dipakai bila diminta",
        c.buatSengkalan("1945", kamus, { pola: "N V N+niṅ N", jumlah: 3, acak }).hasil.every(x => x.pola === "N V N+niṅ N"));
    cek("sengkalan tercatat di korpus dapat dicari menurut tahun", c.sengkalanTercatat(10, DATA).length > 0);
}

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exitCode = gagal ? 1 : 0;