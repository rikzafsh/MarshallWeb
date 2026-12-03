// Pemuat bersama untuk uji: membaca <script src> lokal dari sebuah halaman HTML
// lalu menjalankannya berurutan di satu sandbox, seperti di browser.
// Skrip di js/halaman/ dilewati karena menyentuh DOM.
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");

function daftarSkrip(halaman) {
    const html = fs.readFileSync(path.join(AKAR, halaman), "utf8");
    return [...html.matchAll(/<script\s+src="([^"]+)"/g)]
        .map(m => m[1])
        .filter(src => !/^https?:/.test(src));
}

function muatHalaman(halaman, { lewati = /^js\/halaman\// } = {}) {
    const ctx = { console };
    ctx.window = ctx;
    ctx.globalThis = ctx;
    vm.createContext(ctx);
    const dimuat = [];
    for (const src of daftarSkrip(halaman)) {
        if (lewati && lewati.test(src)) continue;
        vm.runInContext(fs.readFileSync(path.join(AKAR, src), "utf8"), ctx, { filename: src });
        dimuat.push(src);
    }
    // const/let tingkat atas tidak menjadi properti sandbox; ambil lewat evaluasi
    const ambil = nama => vm.runInContext(nama, ctx);
    return { ctx, ambil, dimuat };
}

module.exports = { AKAR, daftarSkrip, muatHalaman };
