// Uji kalender Bugis: siklus hari (bilaṅ), tanggal (bilaṅ tauṅ), dan Hijriah Bugis (sipariyama). Jalankan dari akar proyek:
//     node tests/uji-kalender-bugis.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/data/nama-bugis.js", "js/sistem/bilang-bugis.js", "js/sistem/bugis.js", "js/sistem/pawukon.js", "js/sistem/jawa.js", "js/sistem/hijriah-bugis.js"]) {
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

// 6. Kalender Bugis: tahun, bulan, tanggal
{
    const BLN = ambil("daftar_bulanBugis");
    const tgl = (d, m, y) => { const b = c.jd2bugis(c.greg2JD(y, m, d)); return `${b.tanggalBugis} ${BLN[b.bulanBugis]} ${b.tahunBugis}`; };
    const awal = [[5, 16], [6, 15], [7, 15], [8, 14], [9, 14], [10, 15], [11, 16], [12, 16], [1, 16], [2, 15], [3, 17], [4, 16]];
    let salahAwal = 0;
    for (let th = 1900; th <= 2100; th++) {
        awal.forEach(([m, d], i) => {
            const y = th + (i >= 8 ? 1 : 0);
            const b = c.jd2bugis(c.greg2JD(y, m, d));
            if (b.bulanBugis !== i + 1 || b.tanggalBugis !== 1 || b.tahunBugis !== th - 78) salahAwal++;
        });
    }
    cek("awal bulan Bugis pada tanggal Masehi yang tetap (1900-2100)", salahAwal === 0, `(${salahAwal})`);
    cek("16-5-2026 = 1 sarawanai 1948", tgl(16, 5, 2026) === "1 sarawanai 1948", tgl(16, 5, 2026));
    cek("15-5-2026 = 30 jĕttai 1947", tgl(15, 5, 2026) === "30 jĕttai 1947", tgl(15, 5, 2026));
    cek("4-12-2026 = 19 maṅaséttiwi 1948", tgl(4, 12, 2026) === "19 maṅaséttiwi 1948", tgl(4, 12, 2026));
    cek("24-4-1780 = 9 jĕttai 1701", tgl(24, 4, 1780) === "9 jĕttai 1701", tgl(24, 4, 1780));
    cek("16-5-79 = 1 sarawanai 1", tgl(16, 5, 79) === "1 sarawanai 1", tgl(16, 5, 79));

    const panjang = Array.from({ length: 12 }, (_, i) => c.panjangBulanBugis(i + 1, 1946)).join(",");
    cek("panjang bulan 1946 (palagunai Feb 2025)", panjang === "30,30,30,31,31,32,30,31,30,30,30,30", panjang);
    cek("palagunai 1947 (Feb 2026) = 30, palagunai 1949 (Feb 2028) = 31",
        c.panjangBulanBugis(10, 1947) === 30 && c.panjangBulanBugis(10, 1949) === 31);
    cek("29-2-2028 = 15 palagunai 1949", tgl(29, 2, 2028) === "15 palagunai 1949", tgl(29, 2, 2028));
    cek("palagunai 2021 (Feb 2100, bukan kabisat) = 30", c.panjangBulanBugis(10, 2021) === 30 && !c.isKabisatBugis(2021));
    cek("palagunai 1921 (Feb 2000, kabisat) = 31", c.panjangBulanBugis(10, 1921) === 31 && c.isKabisatBugis(1921));

    let salah = 0;
    for (let th = -200; th <= 3000; th++) {
        const pj = c.panjangTahunBugis(th);
        if (pj !== (c.isKabisatBugis(th) ? 366 : 365)) salah++;
    }
    cek("panjang tahun = 365/366 sesuai isKabisatBugis", salah === 0, `(${salah})`);

    let bolak = 0, sblm = c.jd2bugis(c.greg2JD(1, 1, 1) - 1);
    for (let jd = c.greg2JD(1, 1, 1); jd < c.greg2JD(3000, 1, 1); jd++) {
        const b = c.jd2bugis(jd);
        if (c.bugis2jd(b.tanggalBugis, b.bulanBugis, b.tahunBugis) !== jd) bolak++;
        const lanjut = (b.tanggalBugis === sblm.tanggalBugis + 1 && b.bulanBugis === sblm.bulanBugis && b.tahunBugis === sblm.tahunBugis)
            || (b.tanggalBugis === 1 && sblm.tanggalBugis === c.panjangBulanBugis(sblm.bulanBugis, sblm.tahunBugis)
                && (b.bulanBugis === sblm.bulanBugis + 1 ? b.tahunBugis === sblm.tahunBugis
                    : b.bulanBugis === 1 && sblm.bulanBugis === 12 && b.tahunBugis === sblm.tahunBugis + 1));
        if (!lanjut) bolak++;
        sblm = b;
    }
    cek("bugis2jd kebalikan jd2bugis dan tanggal bersambung (1-3000 M)", bolak === 0, `(${bolak})`);
}

// 7. Kalender Hijriah Bugis (sipariyama)
{
    const THN = ambil("daftar_tahunSipariyama"), BLN = ambil("daftar_bulanHijriahBugis");
    const hb = jd => { const h = c.jd2hijriahBugis(jd); return `${h.tanggalHijriahBugis} ${BLN[h.bulanHijriahBugis]} ${h.tahunHijriahBugis}`; };
    cek("4-12-2026 = 23 jumadilĕ ahiri 1448", hb(c.greg2JD(2026, 12, 4)) === "23 jumadilĕ ahiri 1448", hb(c.greg2JD(2026, 12, 4)));
    cek("1 muharraṅ 1355 = 1 Sura 1867 J (awal taqwīm)", c.hijriahBugis2jd(1, 1, 1355) === c.jawa2jd(1, 1, 1867));
    cek("nama tahun = (H - 2) mod 8: 1447 dalen riolo, 1448 ba, 1450 dalen rimonri, 1451 alépu'",
        [1447, 1448, 1450, 1451].map(t => THN[c.tahunHijriahBugis2sipariyama(t)]).join("|") === "dalen riolo|ba|dalen rimonri|alépu'");
    cek("awal taqwīm 1355 dan 1475 = alépu'", c.tahunHijriahBugis2sipariyama(1355) === 1 && c.tahunHijriahBugis2sipariyama(1475) === 1);

    // panjang tahun: panjang pada ha, dalen riolo, wawu; wawu windu terakhir taqwīm 354
    let salah = 0;
    for (let t = -85; t < -85 + 2160 * 2; t++) {
        const no = c.tahunHijriahBugis2sipariyama(t);
        const posTaqwim = c.modulo(t + 85, 120), taqwimKe = c.modulo(Math.floor((t + 85) / 120), 18);
        const pendek = no === 7 && posTaqwim >= 112 && taqwimKe < 17;
        const harap = [2, 5, 7].includes(no) && !pendek ? 355 : 354;
        if (c.panjangTahunHijriahBugis(t) !== harap) salah++;
        const pjBulan = Array.from({ length: 12 }, (_, i) => c.panjangBulanHijriahBugis(i + 1, t));
        if (pjBulan.slice(0, 11).some((p, i) => p !== (i % 2 ? 29 : 30)) || pjBulan[11] !== harap - 325) salah++;
    }
    cek("tahun panjang ke-2, 5, 7; wawu windu terakhir taqwīm 354; bulan 30/29", salah === 0, `(${salah})`);
    cek("windu 2835, taqwīm 42524, ambal 765433 hari",
        c.hijriahBugis2jd(1, 1, 1363) - c.hijriahBugis2jd(1, 1, 1355) === 2835
        && c.hijriahBugis2jd(1, 1, 1475) - c.hijriahBugis2jd(1, 1, 1355) === 42524
        && c.hijriahBugis2jd(1, 1, 2075) - c.hijriahBugis2jd(1, 1, -85) === 765433);
    const TQ = ambil("daftar_taqwimHijriahBugis");
    const tq = t => TQ[c.tahunHijriahBugis2taqwim(t)];
    cek("taqwīm 1115 ḵamsiyyaḧ, 1235 arbaʿiyyaḧ, 1355 dan 1448 ṡalāṡiyyaḧ",
        tq(1115) === "ḵamsiyyaḧ" && tq(1235) === "arbaʿiyyaḧ" && tq(1355) === "ṡalāṡiyyaḧ" && tq(1448) === "ṡalāṡiyyaḧ",
        [1115, 1235, 1355, 1448].map(tq).join("|"));
    let hariAlepu = 0;
    for (let t = -85; t < 3000; t++) {
        if (c.tahunHijriahBugis2sipariyama(t) === 1
            && c.jd2hariPekan(c.hijriahBugis2jd(1, 1, t)) + 1 !== c.tahunHijriahBugis2taqwim(t)) hariAlepu++;
    }
    cek("1 muharraṅ setiap alépu' dalam satu taqwīm jatuh pada hari yang sama", hariAlepu === 0, `(${hariAlepu})`);

    // sama dengan kalender Jawa (tahun + 512) kecuali tahun ke-7 dan ke-8 windu
    let beda = 0, selisihMaks = 0;
    for (let jd = c.greg2JD(1600, 1, 1); jd < c.greg2JD(2400, 1, 1); jd++) {
        const h = c.jd2hijriahBugis(jd), j = c.jd2jawa(jd);
        if (c.tahunHijriahBugis2sipariyama(h.tahunHijriahBugis) <= 6) {
            if (h.tahunHijriahBugis + 512 !== j.tahunJawa || h.bulanHijriahBugis !== j.bulanJawa
                || h.tanggalHijriahBugis !== j.tanggalJawa) beda++;
        }
        const jdJawaSama = c.jawa2jd(h.tanggalHijriahBugis, h.bulanHijriahBugis, h.tahunHijriahBugis + 512);
        selisihMaks = Math.max(selisihMaks, Math.abs(jdJawaSama - jd));
    }
    cek("tahun ke-1..6 windu berimpit dengan kalender Jawa; selisih lain ≤ 1 hari (1600-2400 M)",
        beda === 0 && selisihMaks <= 1, `(beda ${beda}, selisih maks ${selisihMaks})`);

    let bolak = 0, sblm = c.jd2hijriahBugis(c.greg2JD(1, 1, 1) - 1);
    for (let jd = c.greg2JD(1, 1, 1); jd < c.greg2JD(3000, 1, 1); jd++) {
        const h = c.jd2hijriahBugis(jd);
        if (c.hijriahBugis2jd(h.tanggalHijriahBugis, h.bulanHijriahBugis, h.tahunHijriahBugis) !== jd) bolak++;
        const lanjut = h.tanggalHijriahBugis === sblm.tanggalHijriahBugis + 1
            || (h.tanggalHijriahBugis === 1 && (h.bulanHijriahBugis === sblm.bulanHijriahBugis + 1
                || (h.bulanHijriahBugis === 1 && sblm.bulanHijriahBugis === 12 && h.tahunHijriahBugis === sblm.tahunHijriahBugis + 1)));
        if (!lanjut) bolak++;
        sblm = h;
    }
    cek("hijriahBugis2jd kebalikan jd2hijriahBugis dan tanggal bersambung (1-3000 M)", bolak === 0, `(${bolak})`);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);
