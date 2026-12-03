// Uji regresi konversi kalender Jawa. Jalankan dari akar proyek:
//     node tests/uji-kalender-jawa.js
// Tidak butuh dependensi; berkas js/ dimuat ke sandbox seperti di browser.
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/farcode.js", "js/namaUnsurKalender.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const { jawa2jd, jd2jawa, jd2greg, greg2JD, jd2w5, jd2w7 } = ctx;

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

// 1. Round-trip dan kesinambungan tanggal, tahun -1000 s.d. 4000 J
{
    let rt = 0, urut = 0;
    const awal = jawa2jd(1, 1, -1000), akhir = jawa2jd(1, 1, 4000);
    let sblm = jd2jawa(awal - 1);
    for (let jd = awal; jd < akhir; jd++) {
        const j = jd2jawa(jd);
        if (jawa2jd(j.tanggalJawa, j.bulanJawa, j.tahunJawa) !== jd) rt++;
        const lanjut = (j.bulanJawa === sblm.bulanJawa && j.tanggalJawa === sblm.tanggalJawa + 1)
            || (j.tanggalJawa === 1 && sblm.tanggalJawa >= 29 && j.bulanJawa === sblm.bulanJawa % 12 + 1);
        if (!lanjut) urut++;
        sblm = j;
    }
    cek("round-trip jawa2jd <-> jd2jawa", rt === 0, `(${rt} hari)`);
    cek("tanggal berurutan tanpa lompatan", urut === 0, `(${urut} hari)`);
}

// 2. Tahun wuntu (355 hari) dalam windu: Ehe, Dal, Jimakir
{
    const panjang = [];
    for (let t = 1955; t < 1963; t++) panjang.push(jawa2jd(1, 1, t + 1) - jawa2jd(1, 1, t));
    cek("pola panjang tahun Alip..Jimakir", panjang.join() === "354,355,354,354,355,354,354,355", panjang.join());
}

// 3. Titik acuan yang diketahui (kalender Kemenag/BI)
{
    const PASARAN = ["", "legi", "pahing", "pon", "wage", "kliwon"];
    const HARI = ["", "ahad", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
    const acuan = [
        // [tgl, bln, thn Gregorian, tgl, bln, thn Jawa, hari, pasaran]
        [27, 6, 2025, 1, 1, 1959, "jumat", "kliwon"],
        [26, 6, 2025, 29, 12, 1958, "kamis", "wage"],
        [17, 8, 1945, null, null, null, "jumat", "legi"],
    ];
    for (const [d, m, y, tj, bj, thj, hari, pasaran] of acuan) {
        const jd = greg2JD(y, m, d);
        const j = jd2jawa(jd);
        const label = `${d}-${m}-${y}`;
        if (tj !== null) {
            cek(`${label} = ${tj}/${bj}/${thj} J`,
                j.tanggalJawa === tj && j.bulanJawa === bj && j.tahunJawa === thj, JSON.stringify(j));
        }
        cek(`${label} = ${hari} ${pasaran}`,
            HARI[jd2w7(jd)] === hari && PASARAN[jd2w5(jd)] === pasaran,
            `${HARI[jd2w7(jd)]} ${PASARAN[jd2w5(jd)]}`);
    }
}

// 4. Gregorian <-> JD
{
    const g = jd2greg(greg2JD(2026, 12, 3));
    cek("greg2JD/jd2greg 3-12-2026", g.year === 2026 && g.month === 12 && g.day === 3);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);
