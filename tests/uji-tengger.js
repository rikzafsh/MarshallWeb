// Uji kalender Tengger (sistem/tengger.js).
// Jalankan dari akar proyek:
//     node tests/uji-tengger.js
// Rujukan: skripsi Ihtiyati (2021) Tabel 3.7-3.10 dan hlm. 79, serta tanggal
// upacara yang diberitakan (Kasada 2012-2026, Karo 2014-2026, Unan-unan 2024).
"use strict";
const { muatHalaman } = require("./muat");

const { ctx: c, ambil } = muatHalaman("tengger.html");
const S = ambil("daftar_sasihTengger");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const jd = (y, m, d) => c.greg2JD(y, m, d);
const tg = (y, m, d) => c.jd2tengger(jd(y, m, d));
const teks = t => `${t.paro === 2 ? "pl" : "pn"}${t.tanggal}${t.tanggalMecak ? "/" + t.tanggalMecak : ""} ${S[t.sasih]}${t.sisipan ? " landuṅ" : ""} ${t.tahun}`;
const tgl = x => { const g = c.jd2greg(x); return `${g.day}/${g.month}/${g.year}`; };

// 1. Tabel 3.7-3.9: tiga lingkaran mecak (wuku, hari, pasaran, taṅgal) sebelum koreksi 2024
{
    const W7 = [4, 5, 6, 7, 3], W5 = [3, 2, 1, 5, 4];   // buda pon, waraspati pahiṅ, sukra lĕgi, tumpĕk (saniscara kliwon), aṅgara wagé
    const TANGGAL = ambil("_TGR_TANGGAL_MECAK"), WUKU = ambil("wuku_sangkerTengger");
    const daftar = c.daftarMecakTengger(jd(2019, 7, 17), jd(2024, 7, 16));
    let salah = 0;
    // sesudah koreksi 8/4/2024 (dua mecak terakhir) mecak jatuh sehari lebih awal: hari dan pasaran mundur satu
    daftar.forEach((m, i) => {
        const l = Math.floor(i / 10), s = i % 10, geser = i >= 28 ? 1 : 0;
        if (m.lingkar !== l + 1 || m.sangker !== s + 1 || m.tanggal !== TANGGAL[l][s] || c.jd2wuku(m.jd + geser) !== WUKU[s + 1]
            || c.jd2w7(m.jd + geser) !== W7[s % 5] || c.jd2w5(m.jd + geser) !== W5[s % 5]) salah++;
    });
    cek("30 mecak 17/7/2019-16/7/2024 sama dengan Tabel 3.7-3.9 (2 terakhir sehari lebih awal)", daftar.length === 30 && !salah, `(${daftar.length} mecak, ${salah} beda)`);
    cek("ṅĕmplĕk: catur-pañca dan nawa-dasa bertaṅgal sama", daftar[3].tanggal === daftar[4].tanggal && daftar[8].tanggal === daftar[9].tanggal);
    const n = c.nemuGelangTengger(jd(2024, 1, 1));
    cek("nĕmu gĕlaṅ 17/9/2024 jatuh pada Aṅgara Pahiṅ Suṅsaṅ (sesudah koreksi)",
        tgl(n) === "17/9/2024" && c.jd2w7(n) === 3 && c.jd2w5(n) === 2 && c.jd2wuku(n) === 10, tgl(n));
}

// 2. Tabel 3.10: awal sasih tahun 1943
{
    const harap = ["11/7/2021", "10/8/2021", "8/9/2021", "8/10/2021", "6/11/2021", "6/12/2021",
        "4/1/2022", "3/2/2022", "4/3/2022", "3/4/2022", "2/5/2022", "1/6/2022"];
    const hasil = c.sasihTahunTengger(1943).map(s => tgl(s.jdAwal));
    cek("awal 12 sasih tahun 1943 sama dengan Tabel 3.10", hasil.join() === harap.join(), hasil.join(" "));
}

// 3. Upacara yang diberitakan
{
    // puncak Kasada (larung dini hari); malam sebelumnya = purnama kasada
    const kasada = [[2012, 8, 4], [2013, 7, 24], [2014, 8, 12], [2015, 8, 1], [2016, 7, 21], [2017, 7, 10], [2018, 6, 30],
        [2019, 7, 18], [2020, 7, 7], [2021, 6, 26], [2022, 6, 16], [2023, 6, 5], [2024, 6, 22], [2025, 6, 11], [2026, 6, 1]];
    const salah = kasada.filter(([y, m, d]) => !c.jd2hariRayaTengger(jd(y, m, d) - 1).includes(2));
    cek("Kasada 2012-2026: malam sebelum larung = purnama kasada (15 tahun)", !salah.length,
        salah.map(([y, m, d]) => `${d}/${m}/${y}: ${teks(c.jd2tengger(jd(y, m, d) - 1))}`).join("; "));
    const karo = [[2014, 10, 9], [2022, 8, 13], [2023, 8, 2], [2024, 8, 19], [2026, 7, 29]];
    const salahKaro = karo.filter(([y, m, d]) => !c.jd2hariRayaTengger(jd(y, m, d)).includes(1));
    cek("Karo (taṅgal 15 karo) 9/10/2014, 13/8/2022, 2/8/2023, 19/8/2024, 29/7/2026", !salahKaro.length,
        salahKaro.map(([y, m, d]) => `${d}/${m}/${y}: ${teks(tg(y, m, d))}`).join("; "));
    cek("Karo 2023 = tahun 1945, Kasada 2022 = tahun 1943", tg(2023, 8, 2).tahun === 1945 && tg(2022, 6, 15).tahun === 1943);
    const u = tg(2024, 4, 23);
    cek("Unan-unan 23/4/2024 pada purnama kasĕpuluh landuṅ 1945", u.sisipan === 1 && u.sasih === 10 && u.keterangan === 3, teks(u));
}

// 3b. Skripsi Hasanah (2023): kalender cetak Ngadas Mei 2023 (Gambar 3.2) dan mecak 2023 (Tabel 3.13)
{
    const P = ambil("daftar_pancawaraTengger"), W = ambil("daftar_wukuTengger");
    const gambar = [["pahiṅ", "10"], ["pon", "11"], ["wagé", "12"], ["kliwon", "13"], ["lĕgi", "14/15"], ["pahiṅ", "16"],
        ["pon", "17"], ["wagé", "18"], ["kliwon", "19"], ["lĕgi", "20"], ["pahiṅ", "21"], ["pon", "22"], ["wagé", "23"],
        ["kliwon", "24"], ["lĕgi", "25"], ["pahiṅ", "26"], ["pon", "27"], ["wagé", "28"], ["kliwon", "29"], ["lĕgi", "30"],
        ["pahiṅ", "1"], ["pon", "2"], ["wagé", "3"], ["kliwon", "4"], ["lĕgi", "5"], ["pahiṅ", "6"], ["pon", "7"],
        ["wagé", "8"], ["kliwon", "9"], ["lĕgi", "10"], ["pahiṅ", "11"]];
    const beda = gambar.filter(([p, t], i) => {
        const x = jd(2023, 5, i + 1), h = c.jd2tengger(x);
        const tt = h.tanggalMecak ? `${h.tanggal30}/${h.tanggal30 + 1}` : `${h.tanggal30}`;
        return P[c.jd2w5(x)] !== p || tt !== t;
    }).length;
    cek("kalender cetak Mei 2023: pasaran dan taṅgal 31 hari sama (mecak 14/15 pada 5/5, kasada mulai 21/5)", !beda, `(${beda} beda)`);
    const m = c.jd2tengger(jd(2023, 5, 5)).mecak;
    cek("mecak 5/5/2023 = 3-3 (lingkaran 3, tri kulawu)", m && m.lingkar === 3 && m.sangker === 3);
    // Tabel 3.13; "pujut" pada mecak ke-4 dibaca pahaṅ (Tabel 3.10, sengker pañca)
    const harap = ["2/3 tambir 9", "5/5 kulawu 14", "8/7 wariga 19", "5/9 pahaṅ 19", "8/11 bala 24"];
    const hasil = c.daftarMecakTengger(jd(2023, 1, 1), jd(2023, 12, 31))
        .map(x => { const g = c.jd2greg(x.jd); return `${g.day}/${g.month} ${W[c.jd2wuku(x.jd)]} ${x.tanggal}`; });
    cek("mecak 2023 sama dengan Tabel 3.13 (5 mecak)", hasil.join() === harap.join(), hasil.join("; "));
    const tw = Array.from({ length: 31 }, (_, i) => i + 1).filter(d => c.jd2taliwangkeTengger(jd(2023, 5, d)));
    cek("taliwaṅké Mei 2023 hanya 31/5 (TW pada kalender cetak)", tw.join() === "31", tw.join());
    let pk = jd(2026, 1, 1); while (!c.jd2hariRayaTengger(pk).includes(11)) pk++;
    const t = c.jd2tengger(pk);
    cek("pujan kasaṅa pada paṅloṅ 9 kasaṅa", t.sasih === 9 && t.paro === 2 && (t.tanggal === 9 || t.tanggalMecak === 9), teks(t));
}

// 4. Struktur: taṅgal bersambung, sasih 29/30 hari, tahun 12/13 sasih, windu 61 sasih
{
    let salah = 0, lompat = 0, lalu = c._tgrTanggalMutlak(jd(1900, 1, 1));
    for (let x = jd(1900, 1, 2); x < jd(2200, 1, 1); x++) {
        const t = c._tgrTanggalMutlak(x), d = t.tanggal - lalu.tanggal;
        if (d !== (lalu.mecak ? 2 : 1)) { if (d === (lalu.mecak ? 3 : 2)) lompat++; else salah++; }
        lalu = t;
    }
    cek("1900-2199: taṅgal bersambung, satu lompatan (koreksi 2024)", !salah && lompat === 1, `salah ${salah}, lompat ${lompat}`);
    let salahTahun = 0;
    for (let t = 1850; t < 2150; t++) {
        const d = c.sasihTahunTengger(t), b = c.sasihTahunTengger(t + 1);
        if (d.length !== (t % 5 === 0 ? 13 : 12)) salahTahun++;
        if (d[d.length - 1].jdAwal + d[d.length - 1].panjang !== b[0].jdAwal) salahTahun++;
        for (const s of d) {
            if (s.panjang < 28 || s.panjang > 30) salahTahun++;
            const a = c.jd2tengger(s.jdAwal);
            if (a.tahun !== t || a.urutan !== s.urutan || a.tanggal30 !== 1) salahTahun++;
        }
    }
    cek("tahun 1850-2149: 12 sasih (13 bila habis dibagi 5), sasih 29/30 hari, bersambung", !salahTahun, `(${salahTahun})`);
}

// 5. Balungan (hlm. 79) dan taliwaṅké (hlm. 85)
{
    const B = ambil("daftar_balunganTengger");
    // Selasa Pon = 5 + 4 = 9 putri kinuruṅ; Senin Pon (Soma Pon Sinta) = 4 + 4 = 8 kĕnduruan
    let selasaPon = jd(2026, 12, 1); while (!(c.jd2w7(selasaPon) === 3 && c.jd2w5(selasaPon) === 3)) selasaPon++;
    let somaPon = jd(2026, 12, 1); while (!(c.jd2w7(somaPon) === 2 && c.jd2w5(somaPon) === 3)) somaPon++;
    cek("balungan Selasa Pon = putri kinuruṅ, Senin Pon = kĕnduruan",
        B[c.jd2balunganTengger(selasaPon)] === "putri kinuruṅ" && B[c.jd2balunganTengger(somaPon)] === "kĕnduruan");
    let n = 0;
    for (let x = jd(2026, 1, 1); x < jd(2026, 1, 1) + 210; x++) if (c.jd2taliwangkeTengger(x)) n++;
    cek("taliwaṅké 5 hari tiap pawukon", n === 5, `(${n})`);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);