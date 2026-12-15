// =============================================================================
// sengkalan/alat/bangun-data.js - menyusun data-sengkalan.js dari berkas sumber/
//
//     node sengkalan/alat/bangun-data.js
//
// Sumber (satu-satunya tempat menyunting data):
//   sumber/kamus-dasar.json     [{ kata, kelas, watak: [..], arti }]
//                               kelas: N, V, ADJ, NUM, P, PRON, PART, ADV
//   sumber/kata-berimbuhan.json [{ kata, imbuhan, kelas, watak: [..], arti }]
//   sumber/korpus.tsv           tahun <tab> kalimat <tab> pola (boleh kosong)
//   sumber/pola.txt             satu pola per baris; # = komentar
//
// Hasilnya berkas JavaScript biasa (bukan JSON) agar halaman tetap bisa dibuka
// langsung dari disk (fetch tidak berjalan di file://).
// =============================================================================
"use strict";
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const baca = f => fs.readFileSync(path.join(AKAR, "sumber", f), "utf8").normalize("NFC");
const KELAS = new Set(["N", "V", "ADJ", "NUM", "P", "PRON", "PART", "ADV"]);

function periksaKata(e, berkas) {
    if (!e.kata || !Array.isArray(e.watak) || !e.watak.length || e.watak.some(w => !(w >= 0 && w <= 9)))
        throw new Error(`${berkas}: entri tidak sah ${JSON.stringify(e)}`);
}

function muatDasar() {
    const daftar = JSON.parse(baca("kamus-dasar.json"));
    const peta = new Map();
    for (const e of daftar) {
        periksaKata(e, "kamus-dasar.json");
        if (!KELAS.has(e.kelas)) throw new Error(`kamus-dasar.json: kelas "${e.kelas}" (${e.kata})`);
        const k = `${e.kata}|${e.kelas}`;
        const ada = peta.get(k);
        if (!ada) peta.set(k, { kata: e.kata, kelas: e.kelas, watak: [...e.watak].sort(), arti: e.arti ?? "" });
        else ada.watak = [...new Set([...ada.watak, ...e.watak])].sort();   // entri ganda digabung
    }
    return [...peta.values()];
}

function muatBerimbuhan() {
    const daftar = JSON.parse(baca("kata-berimbuhan.json"));
    daftar.forEach(e => periksaKata(e, "kata-berimbuhan.json"));
    return daftar.map(e => ({ kata: e.kata, imbuhan: e.imbuhan ?? "", kelas: e.kelas ?? "", watak: e.watak, arti: e.arti ?? "" }));
}

function muatKorpus() {
    return baca("korpus.tsv").split(/\r?\n/).filter(l => l.trim() && !l.startsWith("#")).map((l, i) => {
        const [tahun, kalimat, pola = ""] = l.split("\t");
        if (!/^\d+$/.test(tahun) || !kalimat) throw new Error(`korpus.tsv baris ${i + 2}: "${l}"`);
        return { tahun, kalimat: kalimat.trim().replace(/\s+/g, " "), pola: pola.trim() };
    });
}

function muatPola() {
    const hasil = [];
    for (const l of baca("pola.txt").split(/\r?\n/)) {
        const p = l.trim().replace(/\s+/g, " ");
        if (p && !p.startsWith("#") && !hasil.includes(p)) hasil.push(p);
    }
    return hasil;
}

const data = { dasar: muatDasar(), bentuk: muatBerimbuhan(), korpus: muatKorpus(), pola: muatPola() };
const baris = (nama, daftar) => `  ${nama}: [\n${daftar.map(e => "    " + JSON.stringify(e)).join(",\n")}\n  ]`;
const isi = `// DIBUAT OTOMATIS oleh alat/bangun-data.js dari berkas sumber/. Jangan disunting langsung.\r
const DATA_SENGKALAN = {\r
${[baris("dasar", data.dasar), baris("bentuk", data.bentuk), baris("korpus", data.korpus), baris("pola", data.pola)]
    .join(",\n").replace(/\n/g, "\r\n")}\r
};\r
`;
fs.writeFileSync(path.join(AKAR, "data-sengkalan.js"), isi);
console.log(`data-sengkalan.js: ${data.dasar.length} kata dasar, ${data.bentuk.length} kata berimbuhan, `
          + `${data.korpus.length} sengkalan korpus, ${data.pola.length} pola`);