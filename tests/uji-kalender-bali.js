// Uji kalender Bali: turunan pawukon Bali, Saka Bali (sasih), dan rahinan.
// Hasilnya dibandingkan hari demi hari dengan pustaka asal
// (tests/rujukan/balinese-date.js, balinese-date-js-lib v0.4.3, Apache 2.0).
// Jalankan dari akar proyek:
//     node tests/uji-kalender-bali.js
"use strict";
process.env.TZ = process.env.TZ || "Asia/Jakarta";
const vm = require("vm");
const fs = require("fs");
const path = require("path");
const BD = require("./rujukan/balinese-date.js");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/sistem/pawukon.js", "js/sistem/pawukon-bali.js",
                 "js/sistem/saka-bali.js", "js/data/nama-bali.js", "js/primbon/rahinan-bali.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

// Nilai pustaka asal dalam konvensi proyek (nomor mulai 1)
function rujukan(y, m, d) {
    const b = new BD.BalineseDate(new Date(y, m - 1, d));
    const s = b.sasih;
    return {
        w8Bali: b.astaWara.id + 1,
        jejepan: b.jejepan.id + 1,
        ingkel: b.ingkel.id + 1,
        lintang: b.lintang.id + 1,
        watekAlit: b.watekAlit.id + 1,
        watekMadya: b.watekMadya.id + 1,
        ekaJalaRsi: b.ekaJalaRsi.id + 1,
        uripWuku: b.wuku.urip,
        tahunSaka: b.saka,
        sasih: s.refId + 1,
        sisipan: s.id < 12 ? 0 : s.name.startsWith("Mala") ? 1 : 2,
        tanggalSasih: b.sasihDay[0],
        tanggalNgunaratri: b.sasihDay[1] ?? 0,
        keteranganTanggal: b.sasihDayInfo.id + 1,
        pratithi: b.pratithiSamutPada.id + 1,
        rahinan: BD.BalineseDateUtil.getRahinan(b).map(r => r.id + 1).join(","),
    };
}

function proyek(jd) {
    const s = c.jd2sakaBali(jd);
    return {
        w8Bali: c.jd2w8Bali(jd),
        jejepan: c.jd2jejepan(jd),
        ingkel: c.jd2ingkel(jd),
        lintang: c.jd2lintangBali(jd),
        watekAlit: c.jd2watekAlit(jd),
        watekMadya: c.jd2watekMadya(jd),
        ekaJalaRsi: c.jd2ekaJalaRsi(jd),
        uripWuku: c.jd2uripWuku(jd),
        tahunSaka: s.tahunSaka,
        sasih: s.sasih,
        sisipan: s.sisipan,
        tanggalSasih: s.tanggalSasih,
        tanggalNgunaratri: s.tanggalNgunaratri,
        keteranganTanggal: s.keteranganTanggal,
        pratithi: c.jd2pratithiSamutpada(jd),
        rahinan: c.jd2rahinanBali(jd).join(","),
    };
}

// 1. Sama dengan pustaka asal: setiap hari 1950-2050 (termasuk masa aturan khusus
//    Saka 1914-1924), setiap 7 hari 1700-1950 dan 2050-2300
{
    const beda = {};
    let hari = 0;
    const banding = jd => {
        const g = c.jd2greg(jd, true);
        const a = rujukan(g.year, g.month, g.day), b = proyek(jd);
        hari++;
        for (const k in a) if (a[k] !== b[k]) (beda[k] ??= []).push(`${g.day}-${g.month}-${g.year}: ${a[k]} / ${b[k]}`);
    };
    for (let jd = c.greg2JD(1950, 1, 1); jd < c.greg2JD(2050, 1, 1); jd++) banding(jd);
    for (let jd = c.greg2JD(1700, 1, 1); jd < c.greg2JD(1950, 1, 1); jd += 7) banding(jd);
    for (let jd = c.greg2JD(2050, 1, 1); jd < c.greg2JD(2300, 1, 1); jd += 7) banding(jd);
    for (const k of Object.keys(proyek(c.greg2JD(2000, 1, 1)))) {
        const n = beda[k]?.length ?? 0;
        cek(`${k} sama dengan pustaka asal (${hari} hari)`, n === 0, `(${n} beda, mis. ${(beda[k] ?? []).slice(0, 3).join("; ")})`);
    }
}

// 2. Tanggal acuan
{
    const RAH = ambil("daftar_rahinanBali"), SASIH = ambil("daftar_sasihBali"), KET = ambil("daftar_keteranganTanggalBali");
    const nyepi = (y, m, d) => c.jd2rahinanBali(c.greg2JD(y, m, d)).map(n => RAH[n]).includes("ñĕpi");
    cek("ñĕpi 11-3-2024, 29-3-2025, 19-3-2026", nyepi(2024, 3, 11) && nyepi(2025, 3, 29) && nyepi(2026, 3, 19));
    const s = c.jd2sakaBali(c.greg2JD(2026, 12, 5));
    const teks = `${KET[s.keteranganTanggal]} ${s.tanggalSasih}, sasih ${SASIH[s.sasih]}, Saka ${s.tahunSaka}`;
    cek("5-12-2026 = paṅĕloṅ 11, sasih kanĕm, Saka 1948", teks === "paṅĕloṅ 11, sasih kanĕm, Saka 1948", teks);
    let jdGalungan = c.greg2JD(2026, 6, 1);   // galuṅan pertama sesudahnya
    while (!c.jd2rahinanBali(jdGalungan).includes(11)) jdGalungan++;
    const kuningan = c.jd2rahinanBali(jdGalungan + 10).includes(17);
    cek("kuniṅan 10 hari sesudah galuṅan", kuningan);
}

// 3. Astawara Bali: bersambung dan genap 26 kali per nama
{
    const frek = {};
    let lompat = 0;
    for (let np = 1; np <= 210; np++) {
        const w = c.np2w8Bali(np), berikut = c.np2w8Bali(np === 210 ? 1 : np + 1);
        frek[w] = (frek[w] ?? 0) + 1;
        if (berikut !== w && berikut !== (w % 8) + 1) lompat++;
    }
    cek("np2w8Bali bersambung, 26 kali per nama (kală 28)", lompat === 0
        && Object.entries(frek).every(([w, n]) => n === (w === "7" ? 28 : 26)), JSON.stringify(frek));
}

// 4. Tahun awal Masehi (pustaka asal salah untuk tahun 0-99 karena objek Date)
{
    let salah = 0, sblm = c.jd2sakaBali(c.greg2JD(30, 1, 1) - 1);
    for (let jd = c.greg2JD(30, 1, 1); jd < c.greg2JD(130, 1, 1); jd += 29) {
        const s = c.jd2sakaBali(jd);
        const ok = Number.isInteger(s.tahunSaka) && s.sasih >= 1 && s.sasih <= 12
            && s.tahunSaka - sblm.tahunSaka >= 0 && s.tahunSaka - sblm.tahunSaka <= 1;
        if (!ok) salah++;
        sblm = s;
    }
    cek("jd2sakaBali tahun 30-130 M bernilai wajar dan tahun Saka tidak mundur", salah === 0, `(${salah})`);
}

// 5. Sasih dalam tahun Saka
{
    let salah = 0;
    for (let t = 1; t < 2500; t += 31) {
        const daftar = c.sasihTahunSakaBali(t);
        const awalBerikut = c.sasihTahunSakaBali(t + 1)[0].jdAwal;
        const akhir = daftar[daftar.length - 1];
        const hari = daftar.reduce((n, s) => n + s.panjang, 0);
        if (daftar.length < 12 || daftar.length > 13 || daftar[0].sasih !== 10 || daftar[0].sisipan !== 0
            || akhir.jdAwal + akhir.panjang !== awalBerikut || (daftar.length === 12) !== (hari < 370)) salah++;
        daftar.forEach((s, i) => {
            if (c.jd2urutanSasihBali(s.jdAwal) !== i + 1 || c.urutanSasihBali2jd(i + 1, t) !== s.jdAwal
                || c.jd2tahunSakaBali(s.jdAwal) !== t || c.jd2tahunSakaBali(s.jdAwal - 1) !== (i === 0 ? t - 1 : t)) salah++;
        });
    }
    cek("sasihTahunSakaBali: mulai kadasă, 12/13 sasih, bersambung, urutan bolak-balik (Saka 1-2500)", salah === 0, `(${salah})`);
    const SASIH = ambil("daftar_sasihBali"), SIS = ambil("daftar_sisipanSasihBali");
    const nama = t => c.sasihTahunSakaBali(t).map(s => (s.sisipan ? SIS[s.sisipan] + " " : "") + SASIH[s.sasih]).join(",");
    cek("Saka 1946 berisi nampih sadă, 1949 nampih dĕṣṭă",
        nama(1946).includes("nampih sadă") && nama(1949).includes("nampih dĕṣṭă") && c.sasihTahunSakaBali(1948).length === 12);
}

{
    const rt = t => { const x = c.tahunSakaBali2rahTenggek(t); return `${x.rah}/${x.tenggek}/${x.windu}`; };
    // kalender cetak: rah, tĕṅgĕk, windu (3 sĕṅară, 4 sañcayă)
    const cetak = { 1915: "7/12/4", 1918: "10/12/4", 1940: "8/2/3", 1944: "12/3/4", 1945: "1/3/4", 1948: "4/3/4" };
    cek("rah/tĕṅgĕk/windu sesuai kalender cetak 1915, 1918, 1940, 1944, 1945, 1948",
        Object.entries(cetak).every(([t, v]) => rt(+t) === v), Object.keys(cetak).map(t => `${t}:${rt(+t)}`).join(" "));
    let salah = 0;
    for (let t = 1800; t < 2100; t++) {
        const a = c.tahunSakaBali2rahTenggek(t), b = c.tahunSakaBali2rahTenggek(t + 1);
        if (b.tenggek !== ((t + 1) % 12 === 0 ? (a.tenggek % 12) + 1 : a.tenggek)) salah++;
    }
    cek("tĕṅgĕk naik satu tiap tahun kelipatan 12, putaran 12", !salah);
}

{
    // tabel ṅuña: rah 1 kasă → kapat; rah 12 sadă → kasaṅă; 1948 (rah 4) kapitu → karo
    const nt = t => { const x = c.tahunSakaBali2rahTenggek(t);
        return `${ambil("daftar_tahunDasaBali")[x.dasa]}-${ambil("daftar_tahunRolasBali")[x.rah]}`; };
    cek("nama tahun: 1948 kudă-rĕkată, 1950 oré-kanyă, 1944 macan-mină",
        nt(1948) === "kudă-rĕkată" && nt(1950) === "oré-kanyă" && nt(1944) === "macan-mină", [1948, 1950, 1944].map(nt).join(" "));
    cek("ṅuña sasih menurut tabel rah pĕṅuñan",
        c.sasihBali2ngunya(1, 1945) === 4 && c.sasihBali2ngunya(12, 1944) === 9 && c.sasihBali2ngunya(7, 1948) === 2);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);