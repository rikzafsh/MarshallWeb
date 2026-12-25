// Uji libur nasional pasti (data/libur-nasional.js) dan susunan lembar kalender
// sobek / almanak (ui/cetak-harian.js) untuk adaptor semua halaman (halaman/*-harian.js). Jalankan dari akar proyek:
//     node tests/uji-cetak-harian.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");
const { AKAR, muatHalaman } = require("./muat");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

// Memuat halaman beserta skrip js/halaman/-nya, dengan DOM tiruan secukupnya
// (form dan panel tidak dipasang)
function muatPenuh(html) {
    const { ctx, ambil } = muatHalaman(html);
    ctx.document = { addEventListener() {}, getElementById() { return null; }, fonts: null };
    ctx.addEventListener = () => {};
    ctx.localStorage = { getItem() { return null; }, setItem() {} };
    const halaman = [...fs.readFileSync(path.join(AKAR, html), "utf8").matchAll(/<script\s+src="(js\/halaman\/[^"]+)"/g)].map(m => m[1]);
    for (const f of halaman) vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
    return { ctx, ambil };
}
const { ctx, ambil } = muatPenuh("bali.html");
const jd = (y, m, d) => ctx.greg2JD(y, m, d);
const libur = (y, m, d) => ctx.jd2liburNasional(jd(y, m, d));

// 1. Libur nasional pasti
console.log("libur nasional");
{
    const paskah = { 2000: [4, 23], 2019: [4, 21], 2024: [3, 31], 2025: [4, 20], 2026: [4, 5], 2027: [3, 28] };
    for (const [t, [m, d]] of Object.entries(paskah)) {
        cek(`Paskah ${t} = ${d}/${m}`, ctx.jdPaskah(Number(t)) === jd(Number(t), m, d));
    }
    cek("Jumat Agung 2026 = 3/4", libur(2026, 4, 3).some(n => /Jumat Agung/.test(n)));
    cek("Kenaikan 2026 = 14/5", libur(2026, 5, 14).some(n => /Kenaikan/.test(n)));
    cek("Kenaikan 2024 = 9/5", libur(2024, 5, 9).some(n => /Kenaikan/.test(n)));
    cek("17 Agustus 2026", libur(2026, 8, 17).length === 1);
    cek("1 Juni 2016 belum libur, 2017 libur", libur(2016, 6, 1).length === 0 && libur(2017, 6, 1).length === 1);
    cek("1 Mei 2013 belum libur, 2014 libur", libur(2013, 5, 1).length === 0 && libur(2014, 5, 1).length === 1);
    cek("1 Januari 1940 (sebelum 1946) kosong", libur(1940, 1, 1).length === 0);
    cek("2 Januari 2026 bukan libur", libur(2026, 1, 2).length === 0);
    let n = 0;
    for (let j = jd(2026, 1, 1); j <= jd(2026, 12, 31); j++) n += ctx.jd2liburNasional(j).length;
    cek("2026: 7 libur pasti", n === 7, `(${n})`);
}

// 2. Susunan lembar
const infoTahun = (ambil, utama, tahun) => {
    const K = ambil("KALENDER_UTAMA")[utama];
    const nama = typeof K.namaBulan === "function" ? K.namaBulan(tahun) : K.namaBulan;
    const awal = i => i < nama.length ? K.awalBulan(i + 1, tahun) : K.awalBulan(1, tahun + 1);
    const bulan = nama.map((n, i) => ({ nomor: i + 1, nama: n, jdAwal: awal(i), jdAkhir: awal(i + 1) - 1 }));
    return { utama, nama: K.nama, tahun, bulan, jdAwal: bulan[0].jdAwal, jdAkhir: bulan[bulan.length - 1].jdAkhir };
};
const teks = hasil => typeof hasil === "string" ? hasil : hasil.html;

const DAFTAR = [
    ["bali.html", "ADAPTOR_BALI", [["saka", 1948], ["saka", 1946], ["gregorian", 2026]]],
    ["jawa.html", "ADAPTOR_JAWA", [["jawa", 1960], ["gregorian", 2026], ["pranataMangsa", 172], ["masaWuku", 5853]]],
    ["sunda.html", "ADAPTOR_SUNDA", [["caka", 1963], ["saka", 1948], ["gregorian", 2026]]],
    ["sasak.html", "ADAPTOR_SASAK", [["sasak", 1448]]],
    ["bugis.html", "ADAPTOR_BUGIS", [["bugis", 1948]]],
    ["tengger.html", "ADAPTOR_TENGGER", [["tengger", 1948], ["gregorian", 2026]]],
    ["batak.html", "ADAPTOR_BATAK", [["batak", 2026]]],
    ["jawa-kuno.html", "ADAPTOR_JAWA_KUNO", [["jawaKuno", 1948]]],
    ["masehi.html", "ADAPTOR_MASEHI", [["gregorian", 2026], ["julian", 1500], ["julianTerevisi", 2800], ["symmetry454", 2026], ["romawi", 2779]]],
    ["hijriah.html", "ADAPTOR_HIJRIAH", [["mabims", 1448], ["khgt", 1448], ["II", 1448], ["bugis", 1448], ["syamsiah", 1405]]],
];
// Daftar kalender di Alat Cetak (halaman/cetak.js)
const ctxAlat = vm.createContext({ document: { addEventListener() {} }, URLSearchParams });
vm.runInContext(fs.readFileSync(path.join(AKAR, "js/halaman/cetak.js"), "utf8"), ctxAlat);
const DAFTAR_ALAT = vm.runInContext("DAFTAR_KALENDER_CETAK", ctxAlat);
const alamatCetak = vm.runInContext("alamatCetak", ctxAlat);
console.log("\nalat cetak");
cek("alat cetak memuat semua halaman kalender",
    DAFTAR.every(([html]) => DAFTAR_ALAT.some(k => k.halaman === html)) && DAFTAR_ALAT.length === DAFTAR.length);
cek("alamat cetak", alamatCetak({ halaman: "bali.html", jenis: "bulanan", utama: "saka", tahun: "1948", tata: "menurun" })
    === "bali.html?cetak=bulanan&utama=saka&tahun=1948&tata=menurun"
    && alamatCetak({ halaman: "jawa.html", jenis: "sobek", utama: "jawa", tahun: "", tata: "menurun" })
    === "jawa.html?cetak=sobek&utama=jawa"
    && alamatCetak({ halaman: "jawa.html", jenis: "bulanan", utama: "jawa", tahun: "1960", tata: "mendatar",
                     cakupan: "rentangBulan", bulan: "3", tahunAkhir: "1961", bulanAkhir: "2" })
    === "jawa.html?cetak=bulanan&utama=jawa&tahun=1960&cakupan=rentangBulan&bulan=3&tahunAkhir=1961&bulanAkhir=2&tata=mendatar"
    && alamatCetak({ halaman: "bali.html", jenis: "bulanan", utama: "saka", tahun: "1948", cakupan: "windu", bulan: "5" })
    === "bali.html?cetak=bulanan&utama=saka&tahun=1948&cakupan=windu");

for (const [html, namaAdaptor, kasus] of DAFTAR) {
    const muat = html === "bali.html" ? { ctx, ambil } : muatPenuh(html);
    const adaptor = muat.ambil(namaAdaptor);
    const K = muat.ambil("KALENDER_UTAMA");
    const alat = DAFTAR_ALAT.find(k => k.halaman === html);
    cek(`${html}: kalender utama di alat cetak sama dengan KALENDER_UTAMA`,
        JSON.stringify(alat.utama) === JSON.stringify(Object.entries(K).map(([kode, k]) => [kode, k.nama])));
    // windu: panjang di alat cetak = panjang windu KALENDER_UTAMA; windu berurutan tanpa celah
    let winduCocok = true;
    for (const [kode, k] of Object.entries(K)) {
        if (!k.windu) { winduCocok &&= !(kode in alat.windu); continue; }
        const tahunUji = k.jd2bulan(muat.ctx.greg2JD(2026, 6, 1)).tahun;
        let w = k.windu(tahunUji);
        for (let i = 0; i < 30; i++) {
            const berikut = k.windu(w.akhir + 1);
            winduCocok &&= w.awal <= tahunUji + 8 * i && w.akhir - w.awal + 1 === alat.windu[kode]
                && berikut.awal === w.akhir + 1 && k.windu(w.awal).awal === w.awal && k.windu(w.akhir).akhir === w.akhir;
            w = berikut;
        }
    }
    cek(`${html}: windu sama dengan alat cetak dan berurutan`, winduCocok);
    for (const [utama, tahun] of kasus) {
        console.log(`\n${html} ${utama} ${tahun}`);
        const info = infoTahun(muat.ambil, utama, tahun);
        const hari = info.jdAkhir - info.jdAwal + 1;

        const sobek = muat.ctx.lembarSobek(adaptor, info);
        cek(`sobek: ${sobek.length} lembar = jumlah hari`, sobek.length === hari);
        let galat = null;
        const isiSobek = sobek.map((f, i) => { try { return teks(f({ nomor: i + 1 })); } catch (e) { galat ??= e; return ""; } });
        cek("sobek: semua lembar tersusun tanpa galat", !galat, galat ? galat.message : "");
        cek("sobek: lembar pertama memuat hari ke-1", isiSobek[0].includes(`hari ke-1<br>dari ${hari}`));

        const almanak = muat.ctx.lembarAlmanak(adaptor, info);
        cek(`almanak: ${almanak.length} halaman, kelipatan 4`, almanak.length % 4 === 0);
        cek("almanak: 4 + bulan + hari ≤ jumlah halaman < +4",
            almanak.length >= 4 + info.bulan.length + hari && almanak.length < 8 + info.bulan.length + hari);
        galat = null;
        const isi = almanak.map((f, i) => { try { return f({ nomor: i + 1 }); } catch (e) { galat ??= e; return { html: "" }; } });
        cek("almanak: semua halaman tersusun tanpa galat", !galat, galat ? galat.message : "");
        // nomor di daftar isi menunjuk halaman pembuka bulan
        const nomor = [...teks(isi[2]).matchAll(/<td class="nomor">(\d+)<\/td>/g)].map(m => Number(m[1])).slice(2);
        cek("daftar isi: satu nomor per bulan", nomor.length === info.bulan.length);
        cek("daftar isi: nomor menunjuk pembuka bulan", nomor.every(n => isi[n - 1].kelas === "pembuka-bulan"));
        cek("halaman hari pertama memuat hari ke-1", teks(isi[nomor[0]]).includes(`hari ke-1 dari ${hari}`));
    }
}

// Pekan ke-n menurut tahun kalender utama (ui/halaman.js pekanTahunKalender):
// baris yang memuat hari pertama tahun = pekan 1, nomor naik satu tiap baris
console.log("\npekan menurut tahun kalender utama");
for (const [html, utama] of [["jawa.html", "jawa"], ["bali.html", "saka"], ["bali.html", "gregorian"], ["sunda.html", "caka"],
                             ["batak.html", "batak"], ["masehi.html", "romawi"], ["hijriah.html", "syamsiah"]]) {
    const m = muatPenuh(html);
    const kal = m.ambil("KALENDER_UTAMA")[utama], pekan = m.ambil("pekanTahunKalender"), awalTahun = m.ambil("awalTahunKalender");
    const tahun = kal.jd2bulan(m.ctx.greg2JD(2026, 7, 1)).tahun;
    const awal = awalTahun(kal, tahun), akhir = awalTahun(kal, tahun + 1) - 1;
    const ahad = jd => jd - m.ctx.jd2hariPekan(jd);
    let benar = kal.jd2bulan(awal).tahun === tahun && kal.jd2bulan(awal - 1).tahun === tahun - 1;
    for (let r = ahad(awal), n = 1; r + 6 <= akhir; r += 7, n++) benar &&= pekan(r, kal) === n;
    cek(`${html} ${utama} ${tahun}: awal tahun tepat, pekan 1 sampai ${Math.floor((ahad(akhir) - ahad(awal)) / 7)} berurutan`, benar);
}

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exit(gagal ? 1 : 0);