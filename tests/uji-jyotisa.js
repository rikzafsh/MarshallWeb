// Uji astronomi (vendor/persis lewat sistem/astronomi.js) dan kalender Jawa Kuno
// (sistem/jyotisa.js). Jalankan dari akar proyek:
//     node tests/uji-jyotisa.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const V = "js/vendor/persis/";
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of [V + "data/sun_vsop87d.js", V + "data/moon_elp_longitude.js", V + "data/moon_elp_latitude.js",
                 V + "data/moon_elp_distance.js", V + "data/data_shim.js", V + "core/safe_math.js", V + "core/math_utils.js",
                 V + "core/julian_day.js", V + "core/dynamical_time.js", V + "core/nutation.js", V + "core/sun.js",
                 V + "core/moon_longitude.js", V + "core/moon_latitude.js", V + "core/moon_distance.js", V + "core/moon.js",
                 V + "services/astro_events_service.js",
                 "js/inti/format.js", "js/inti/tanggal.js", "js/sistem/pawukon.js", "js/sistem/astronomi.js",
                 "js/sistem/jyotisa.js", "js/data/nama-jyotisa.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const detik = (jd, y, m, d, h, mi, s) => Math.abs(jd - (c.greg2JD(y, m, d) + (h + mi / 60 + s / 3600) / 24)) * 86400;

// 1. Astronomi: dibandingkan dengan USNO
{
    const ekuinoks = ambil("_astro()").seasons(2026)[0].jd;
    cek("ekuinoks Maret 2026 = 20-3 14:45:53 UT (±60 detik)", detik(ekuinoks, 2026, 3, 20, 14, 45, 53) < 60);
    const bulanBaru = c.jdBulanBaru(c.jd2nomorBulanBaru(c.greg2JD(2026, 3, 25)));
    cek("bulan baru 19-3-2026 01:23:25 UT (±60 detik)", detik(bulanBaru, 2026, 3, 19, 1, 23, 25) < 60);
    const terbit = c.jd2jamLokal(c.jdTerbitMatahari(c.greg2JD(2026, 12, 5)));
    cek("Matahari terbit Yogyakarta 5-12-2026 sekitar 05.10 WIB", Math.abs(terbit - (5 + 10.8 / 60)) < 2 / 60, terbit.toFixed(3));
}

// 2. Tahun Šaka dan bulan amānta
{
    const BLN = ambil("daftar_bulanJawaKuno");
    const nama = b => (b.adhika ? "adhika " : "") + BLN[b.bulan];
    const t1948 = c.bulanTahunSakaJawaKuno(1948);
    cek("Šaka 1948 mulai 20-3-2026 (Yogyakarta), 13 bulan, ke-3 adhika jỿéṣṭa",
        t1948[0].jdHariAwal === c.greg2JD(2026, 3, 20) && t1948.length === 13 && nama(t1948[2]) === "adhika " + BLN[3]);
    cek("Šaka 1947 berisi 12 bulan dan berakhir sehari sebelum Šaka 1948",
        c.bulanTahunSakaJawaKuno(1947).length === 12 && c.bulanTahunSakaJawaKuno(1947)[11].jdHariAkhir === t1948[0].jdHariAwal - 1);

    // adhika māsa 2001-2026 (daftar validasi PERSIS TIMES JS)
    const harap = { 2001: 7, 2004: 5, 2007: 3, 2010: 2, 2012: 6, 2015: 4, 2018: 3, 2020: 7, 2023: 5, 2026: 3 };
    const temu = [];
    for (let t = 2000 - 78; t <= 2026 - 78; t++) {
        for (const b of c.bulanTahunSakaJawaKuno(t)) if (b.adhika) temu.push(`${c.jd2greg(b.jdHariAwal).year}:${b.bulan}`);
    }
    const teksHarap = Object.entries(harap).map(([y, b]) => `${y}:${b}`).join(",");
    cek("adhika māsa 2001-2026 sesuai daftar", temu.join(",") === teksHarap, `${temu.join(",")} / ${teksHarap}`);
    const ksaya = c.bulanTahunSakaJawaKuno(1963 - 78).concat(c.bulanTahunSakaJawaKuno(1964 - 78)).filter(b => b.ksaya);
    cek("kṣaya māsa 1963: kar̀ttika-mār̀ggašira (mār̀ggašira terlewat)", ksaya.length === 1 && ksaya[0].bulan === 8
        && ksaya[0].bulanHilang === 9, JSON.stringify(ksaya.map(b => [b.bulan, b.bulanHilang])));
}

// 3. Pañcāṅga harian: tithi bersambung, hari pertama bulan bertithi 1 (atau 2 bila 1 kṣaya)
{
    let salah = 0;
    for (let jd = c.greg2JD(2025, 1, 1); jd < c.greg2JD(2027, 1, 1); jd++) {
        if (![0, 1, 2].includes(c.jd2lompatanTithi(jd))) salah++;
    }
    cek("selisih tithi antarhari 0, 1, atau 2 (2025-2026)", salah === 0, `(${salah})`);
    let awal = 0;
    for (const t of [1946, 1947, 1948]) {
        for (const b of c.bulanTahunSakaJawaKuno(t)) {
            if (![1, 2].includes(c.jd2pancangaJawaKuno(b.jdHariAwal).tithi)) awal++;
        }
    }
    cek("hari pertama setiap bulan bertithi pꭉaŧama (atau dwitīya)", awal === 0, `(${awal})`);
    const b = c.jd2bulanJawaKuno(c.greg2JD(2026, 12, 5));
    const p = c.jd2pancangaJawaKuno(c.greg2JD(2026, 12, 5));
    cek("5-12-2026 = tithi 12 kr̥ṣṇa, kar̀ttika 1948", p.tithiPaksa === 12 && p.paksa === 2 && b.bulan === 8 && b.tahunSaka === 1948);
}

// 4. Rangkaian unsur dalam sehari: bersambung antarhari, batas di antara dua terbit,
//    dan saat batas sesuai sudut presisi (±5 detik)
{
    const sudut = { tithi: [jd => c.jd2elongasi(jd), 12], karana: [jd => c.jd2elongasi(jd), 6],
                    naksatra: [jd => c.jd2bujurSiderisBulan(jd), 40 / 3],
                    rasiBulan: [jd => c.jd2bujurSiderisBulan(jd), 30],
                    yoga: [jd => (c.jd2bujurSiderisMatahari(jd) + c.jd2bujurSiderisBulan(jd)) % 360, 40 / 3] };
    const n180 = x => { x = ((x % 360) + 360) % 360; return x > 180 ? x - 360 : x; };
    let salah = 0, batas = 0, selisihMaks = 0;
    for (let jd = c.greg2JD(2026, 1, 1); jd < c.greg2JD(2026, 2, 15); jd++) {
        const a = c.jd2rangkaianJawaKuno(jd), b = c.jd2rangkaianJawaKuno(jd + 1);
        for (const [nama, [f, lebar]] of Object.entries(sudut)) {
            if (a[nama][a[nama].length - 1].nomor !== b[nama][0].nomor) salah++;
            for (const e of a[nama]) {
                if (e.jdAkhir === null) continue;
                if (e.jdAkhir <= a.jdTerbit || e.jdAkhir >= a.jdTerbitBerikut) salah++;
                const target = (e.nomor * lebar) % 360;
                let t = e.jdAkhir;
                for (let i = 0; i < 8; i++) t -= n180(f(t) - target) / 12;
                selisihMaks = Math.max(selisihMaks, Math.abs(t - e.jdAkhir) * 86400);
                batas++;
            }
        }
    }
    cek(`rangkaian unsur bersambung dan dalam rentang hari (${batas} batas)`, salah === 0, `(${salah})`);
    cek("saat batas unsur sesuai hitungan presisi (±5 detik)", selisihMaks < 5, selisihMaks.toFixed(2));
}

// 5. Lagna dan muhūr̀tta
{
    const n180 = x => { x = ((x % 360) + 360) % 360; return x > 180 ? x - 360 : x; };
    let salah = 0, selisihMaks = 0;
    for (let jd = c.greg2JD(2027, 1, 1); jd < c.greg2JD(2027, 2, 1); jd++) {
        const lagna = c.jd2akhirLagnaJawaKuno(jd, 9);
        if (lagna.filter(l => l.terbit).length !== 1) salah++;
        for (let i = 0; i < 12; i++) {
            const l = lagna[i];
            if (i > 0 && !(l.jdAkhir > lagna[i - 1].jdAkhir)) salah++;
            selisihMaks = Math.max(selisihMaks, Math.abs(n180(c.jd2bujurAsendenSideris(l.jdAkhir) - l.rasi * 30)));
        }
        const terbit = c.jd2pancangaJawaKuno(jd).jdTerbit;
        const t = lagna.find(l => l.terbit);
        const i = lagna.indexOf(t);
        if (!(t.jdAkhir > terbit && (i === 0 || lagna[i - 1].jdAkhir <= terbit))) salah++;
        const m = c.jd2muhurtaJawaKuno(jd);
        if (m.siang.length !== 15 || m.malam.length !== 15 || m.siang[0] !== terbit
            || m.malam[0] <= m.siang[14] || m.malam[14] >= c.jd2pancangaJawaKuno(jd + 1).jdTerbit) salah++;
        if (m.akhirSiang[14] !== m.malam[0] || m.akhirMalam[14] !== c.jd2pancangaJawaKuno(jd + 1).jdTerbit
            || m.akhirSiang.some((t, k) => k < 14 && t !== m.siang[k + 1])
            || m.akhirMalam.some((t, k) => k < 14 && t !== m.malam[k + 1])) salah++;
    }
    cek("akhir lagna berurutan, satu lagna memuat terbit, muhūr̀tta 15 + 15 (Januari 2027)", salah === 0, `(${salah})`);
    cek("akhir lagna tepat di batas rāśi asenden (±0,01°)", selisihMaks < 0.01, selisihMaks.toFixed(4));
}

// 6. Tahun awal (abad ke-1 dan ke-8): daftar bulan bersambung
{
    let salah = 0;
    for (const t of [1, 2, 700, 701]) {
        const d = c.bulanTahunSakaJawaKuno(t);
        if (d.length < 12 || d.length > 13 || d[0].bulan !== 1) salah++;
        for (let i = 1; i < d.length; i++) if (d[i].jdHariAwal !== d[i - 1].jdHariAkhir + 1) salah++;
        if (c.bulanTahunSakaJawaKuno(t + 1)[0].jdHariAwal !== d[d.length - 1].jdHariAkhir + 1) salah++;
    }
    cek("Šaka 1, 2, 700, 701: 12/13 bulan mulai cꜽtꭉa dan bersambung", salah === 0, `(${salah})`);
}

// 7. Par̀wwéṣa (Khaṇḍakhādyaka)
{
    const ep = c.julian2JD(665, 3, 23);
    const p0 = c.jd2parwesaJawaKuno(ep);
    cek("ahargaṇa 0 pada 23-3-665 J (Minggu)", p0.ahargana === 0 && c.jd2hariPekan(ep) === 0);
    cek("awal: S = 1063 → par̀wwa 5, lewat 163, par̀wwéṣa ägni", p0.parwa === 5 && p0.lewat === 163 && p0.parwesa === 6);
    // gerhana Bulan nyata (NASA) jatuh di akhir par̀wwa. Gerak rata-rata Khaṇḍakhādyaka
    // tertinggal ±10° sejak 665, jadi sebagian gerhana kini jatuh pada sisa 15-22
    // (mis. 14-3-2025 sisa 15, 12-1-2028 sisa 22) dan tidak terdeteksi kaidah ini.
    const gerhana = [[2025, 9, 7], [2026, 3, 3], [2026, 8, 28], [2028, 12, 31], [2029, 6, 26], [2029, 12, 20]];
    const tidak = gerhana.filter(([y, m, d]) => !c.jd2parwesaJawaKuno(c.greg2JD(y, m, d)).grahana);
    cek("gerhana Bulan 2025-2029 jatuh pada sisa par̀wwa < 15", !tidak.length, JSON.stringify(tidak));
    const sisaGerhana = [[2025, 3, 14], [2028, 1, 12], [2028, 7, 6]].map(([y, m, d]) => c.jd2parwesaJawaKuno(c.greg2JD(y, m, d)).sisa);
    cek("gerhana lain tetap di akhir par̀wwa (sisa < 25)", sisaGerhana.every(x => x < 25), sisaGerhana.join());
    // par̀wwa ±173,3 hari; par̀wwéṣa naik satu tiap par̀wwa
    let salah = 0, lalu = null, mulai = null;
    const panjang = [];
    for (let jd = c.greg2JD(2020, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const p = c.jd2parwesaJawaKuno(jd);
        if (lalu && p.parwa !== lalu.parwa) {
            if (p.parwa !== lalu.parwa + 1 || p.parwesa !== lalu.parwesa % 7 + 1) salah++;
            if (mulai !== null) panjang.push(jd - mulai);
            mulai = jd;
        }
        lalu = p;
    }
    let salahRentang = 0;
    for (let k = 2860; k < 2890; k++) {
        const r = c.parwaJawaKuno2rentang(k);
        const p = jd => c.jd2parwesaJawaKuno(jd);
        if (p(r.jdAwal).parwa !== k || p(r.jdAwal - 1).parwa !== k - 1 || p(r.jdAkhir).parwa !== k
            || p(r.jdAkhir + 1).parwa !== k + 1 || !p(r.jdGrahana).grahana || p(r.jdGrahana - 1).grahana) salahRentang++;
    }
    cek("rentang par̀wwa dan awal masa gerhana sesuai jd2parwesaJawaKuno", !salahRentang, `(${salahRentang})`);
    cek("par̀wwa bersambung, par̀wwéṣa bergiliran 1-7, panjang 173/174 hari",
        !salah && panjang.every(n => n === 173 || n === 174), `${salah} ${[...new Set(panjang)]}`);
}

// 8. Gerhana Bulan (Meeus 54) dan par̀wwa astronomis
{
    // [tanggal UT, jenis, magnitudo umbra, puncak UT (jam pecahan)] menurut katalog NASA (Espenak)
    const NASA = [
        [[1997, 9, 16], "total", 1.187, 18 + 47 / 60], [[2025, 3, 14], "total", 1.178, 6 + 59 / 60],
        [[2025, 9, 7], "total", 1.362, 18 + 12 / 60], [[2026, 3, 3], "total", 1.151, 11 + 33 / 60],
        [[2026, 8, 28], "sebagian", 0.930, 4 + 13 / 60], [[2028, 1, 12], "sebagian", 0.066, 4 + 13 / 60],
        [[2028, 7, 6], "sebagian", 0.389, 18 + 20 / 60], [[2028, 12, 31], "total", 1.246, 16 + 52 / 60],
        [[2027, 2, 20], "penumbra", null, 23 + 13 / 60],
    ];
    const salah = [];
    for (const [[y, m, d], jenis, mag, jam] of NASA) {
        const jd = c.greg2JD(y, m, d) + jam / 24;
        const g = c.gerhanaBulan(c.jd2nomorBulanBaru(jd - 10));
        if (!g || g.jenis !== jenis || Math.abs(g.jdUT - jd) * 1440 > 5 || (mag !== null && Math.abs(g.magnitudoUmbra - mag) > 0.01))
            salah.push(`${y}-${m}-${d}: ${g ? `${g.jenis} ${g.magnitudoUmbra.toFixed(3)} ${((g.jdUT - jd) * 1440).toFixed(1)} mnt` : "tidak ada"}`);
    }
    cek("gerhana Bulan: jenis, magnitudo (±0,01), puncak (±5 menit) sesuai NASA", !salah.length, salah.join("; "));
    // gerhana Matahari: [tanggal UT, jenis, puncak UT (jam pecahan), gamma] menurut NASA
    const NASA_M = [
        [[2023, 4, 20], "hibrida", 4 + 17 / 60, -0.3952], [[2024, 4, 8], "total", 18 + 17 / 60, 0.3431],
        [[2024, 10, 2], "cincin", 18 + 45 / 60, -0.3509], [[2025, 3, 29], "sebagian", 10 + 48 / 60, 1.0405],
        [[2025, 9, 21], "sebagian", 19 + 42 / 60, -1.0651], [[2026, 2, 17], "cincin", 12 + 12 / 60, -0.9743],
        [[2026, 8, 12], "total", 17 + 47 / 60, 0.8977], [[2027, 2, 6], "cincin", 16 + 0 / 60, -0.2952],
        [[2027, 8, 2], "total", 10 + 7 / 60, 0.1421], [[2028, 7, 22], "total", 2 + 56 / 60, -0.6056],
    ];
    const salahM = [];
    for (const [[y, m, d], jenis, jam, gamma] of NASA_M) {
        const jd = c.greg2JD(y, m, d) + jam / 24;
        const g = c.gerhanaMatahari(Math.round(c.jd2nomorBulanBaru(jd + 15) - 0.5));
        if (!g || g.jenis !== jenis || Math.abs(g.jdUT - jd) * 1440 > 5 || Math.abs(g.gamma - gamma) > 0.005)
            salahM.push(`${y}-${m}-${d}: ${g ? `${g.jenis} ${g.gamma.toFixed(4)} ${((g.jdUT - jd) * 1440).toFixed(1)} mnt` : "tidak ada"}`);
    }
    cek("gerhana Matahari: jenis, gamma (±0,005), puncak (±5 menit) sesuai NASA", !salahM.length, salahM.join("; "));
    cek("magnitudo gerhana Matahari sebagian 29-3-2025 = 0,938 (±0,01)",
        Math.abs(c.gerhanaMatahari(c.jd2nomorBulanBaru(c.greg2JD(2025, 4, 10))).magnitudo - 0.938) < 0.01);
    cek("purnama 24-12-2026 tanpa gerhana", c.gerhanaBulan(c.jd2nomorBulanBaru(c.greg2JD(2026, 12, 14))) === null);

    // par̀wwa astronomis 1950-2050: bersambung, 5/6 bulan, dekat par̀wwa Khaṇḍakhādyaka,
    // setiap gerhana umbra menutup par̀wwanya
    let salahP = 0, umbraBukanPenutup = 0, info = "";
    const p0 = c.jd2parwaAstronomis(c.greg2JD(1950, 1, 1)).parwa;
    let lalu = c.parwaAstronomis(p0);
    for (let p = p0 + 1; c.parwaAstronomis(p).jdAwal < c.greg2JD(2050, 1, 1); p++) {
        const a = c.parwaAstronomis(p);
        const bulan = Math.round((a.jdAkhir - a.jdAwal) / 29.530589);
        const kk = c.parwaJawaKuno2rentang(p).jdAkhir;
        if (a.jdAwal !== lalu.jdAkhir || (bulan !== 5 && bulan !== 6) || Math.abs(a.jdAkhir - kk) > 40
            || a.parwesa !== lalu.parwesa % 7 + 1) { salahP++; info ||= `par̀wwa ${p}`; }
        for (const g of a.gerhana) if (g.magnitudoUmbra > 0 && !g.penutup) umbraBukanPenutup++;
        lalu = a;
    }
    cek("par̀wwa astronomis 1950-2050 bersambung, 5/6 bulan, dekat Khaṇḍakhādyaka", !salahP, info);
    cek("setiap gerhana Bulan umbra menutup par̀wwanya", !umbraBukanPenutup, `(${umbraBukanPenutup})`);
    const t = c.greg2JD(2026, 12, 15);
    const pa = c.jd2parwaAstronomis(t);
    cek("jd2parwaAstronomis: 15-12-2026 = ägni ke-2875, di dalam rentangnya",
        pa.parwa === 2875 && pa.parwesa === 6 && pa.jdAwal < t && t <= pa.jdAkhir);
    // masa prasasti: pemasangan nomor tetap rapi
    let lompat = 0;
    for (let p = c.jd2parwaAstronomis(c.julian2JD(700, 1, 1)).parwa, n = 0; n < 200; p++, n++)
        if (c.parwaAstronomis(p + 1).jdAwal !== c.parwaAstronomis(p).jdAkhir) lompat++;
    cek("par̀wwa astronomis abad VIII bersambung", !lompat, `(${lompat})`);
}

// 9. Era tahun dan r̥̈tu
{
    const e = c.tahunSaka2eraJawaKuno(1948);
    cek("Šaka 1948 = sañjaya 1310, wikꭉama 2083, kali⹝yuga 5128", e.sanjaya === 1310 && e.wikrama === 2083 && e.kaliyuga === 5128);
    cek("r̥̈tu: cꜽtꭉa, wꜽšākha = wasanta; mār̀ggašira = hemanta; phalguna = šišira",
        [1, 2, 9, 12].map(c.bulanJawaKuno2rtu).join() === "1,1,5,6");
}

// 10. Saṅkrānti dan äyana
{
    const s = c.saatSankranti(c.greg2JD(2026, 1, 1), c.greg2JD(2027, 1, 1));
    const urut = s.every((x, i) => i === 0 || x.rasi === s[i - 1].rasi % 12 + 1);
    const tepat = s.every(x => { const d = ((c.jd2bujurSiderisMatahari(x.jdUT) - (x.rasi - 1) * 30) % 360 + 540) % 360 - 180; return Math.abs(d) < 1e-5; });
    cek("12 saṅkrānti dalam 2026, berurutan, tepat di batas rāśi", s.length === 12 && urut && tepat);
    const makara = s.find(x => x.rasi === 10), g = c.jd2greg(makara.jdUT);
    cek("makara saṅkrānti 2026 jatuh 14-1-2026 (Lahiri)", g.year === 2026 && g.month === 1 && g.day === 14,
        `${g.day}/${g.month}`);
    cek("äyana: makara-miŧuna üttarâyana, kar̀kka-đanuḥ dakṣiṇâyana",
        [10, 12, 3, 4, 9].map(c.rasi2ayana).join() === "1,1,1,2,2");
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);