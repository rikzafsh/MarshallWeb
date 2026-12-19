// Uji regresi konversi kalender Jawa. Jalankan dari akar proyek:
//     node tests/uji-kalender-jawa.js
// Tidak butuh dependensi; berkas js/ dimuat ke sandbox seperti di browser.
"use strict";
const { muatHalaman } = require("./muat");

const { ctx } = muatHalaman("jawa.html");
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

// 4. Tahun-tahun awal: nomor tahun windu dan siklus tidak boleh negatif
{
    const { tahunJawa2noTahunJawa, tahunJawa2siklus5, tahunJawa2siklus60, jd2windu10Jawa } = ctx;
    let salah = [];
    for (let t = -100; t <= 3000; t++) {
        const n8 = tahunJawa2noTahunJawa(t), s5 = tahunJawa2siklus5(t), s60 = tahunJawa2siklus60(t);
        const w10 = jd2windu10Jawa(jawa2jd(1, 1, t));
        if (!(n8 >= 1 && n8 <= 8 && s5 >= 1 && s5 <= 5 && s60 >= 1 && s60 <= 60 && w10 >= 1 && w10 <= 10)) salah.push(t);
    }
    cek("nomor tahun windu & siklus dalam rentang (-100..3000 J)", salah.length === 0, salah.slice(0, 5).join());
    cek("tahun 427 = Alip, 1959 = Dal", tahunJawa2noTahunJawa(427) === 1 && tahunJawa2noTahunJawa(1959) === 5);
}

// 5. Pranåtå måṅså bersambung dan 1 Kasa selalu 22 Juni, juga sebelum 1582
{
    const { jd2pranataMangsa } = ctx;
    let janggal = 0;
    let sblm = jd2pranataMangsa(greg2JD(100, 1, 1) - 1);
    for (let jd = greg2JD(100, 1, 1); jd < greg2JD(2500, 1, 1); jd++) {
        const m = jd2pranataMangsa(jd);
        const lanjut = (m.bulanMangsa === sblm.bulanMangsa && m.tanggalMangsa === sblm.tanggalMangsa + 1)
            || (m.tanggalMangsa === 1 && m.bulanMangsa === sblm.bulanMangsa % 12 + 1);
        if (!lanjut || m.bulanMangsa < 1 || m.bulanMangsa > 12) janggal++;
        sblm = m;
    }
    cek("pranåtå måṅså bersambung (100..2500 M)", janggal === 0, `(${janggal} hari)`);
    let bukanKasa = 0;
    for (let y = 100; y < 2500; y++) {
        const m = jd2pranataMangsa(greg2JD(y, 6, 22));
        if (m.bulanMangsa !== 1 || m.tanggalMangsa !== 1) bukanKasa++;
    }
    cek("22 Juni = 1 Kasa (100..2500 M)", bukanKasa === 0, `(${bukanKasa} tahun)`);
}

// 6. Gregorian <-> JD
{
    const g = jd2greg(greg2JD(2026, 12, 3));
    cek("greg2JD/jd2greg 3-12-2026", g.year === 2026 && g.month === 12 && g.day === 3);
    let selisih = 0;
    for (let jd = greg2JD(1, 1, 1); jd < greg2JD(3000, 1, 1); jd += 7) {
        const p = jd2greg(jd, true);
        if (greg2JD(p.year, p.month, p.day) !== jd) selisih++;
    }
    cek("jd2greg(jd, true) kebalikan greg2JD (1..3000 M)", selisih === 0, `(${selisih})`);
    const j = jd2greg(greg2JD(1582, 10, 15) - 1);
    cek("sehari sebelum 15-10-1582 Gregorian = 4-10-1582 Julian", j.year === 1582 && j.month === 10 && j.day === 4);
}

// masehi2JD: pasangan jd2greg (Julian sebelum 15-10-1582)
{
    const { masehi2JD, julian2JD } = ctx;
    let salah = 0;
    for (let jd = greg2JD(-500, 1, 1); jd < greg2JD(2500, 1, 1); jd++) {
        const g = jd2greg(jd);
        if (masehi2JD(g.year, g.month, g.day) !== jd) salah++;
    }
    cek("masehi2JD kebalikan jd2greg (-500..2500)", salah === 0, `(${salah})`);
    cek("4-10-1582 Julian + 1 hari = 15-10-1582 Gregorian", masehi2JD(1582, 10, 4) + 1 === masehi2JD(1582, 10, 15)
        && julian2JD(1582, 10, 5) === greg2JD(1582, 10, 15));
}

// Pranåtåmåṅså dan måså wuku sebagai kalender utama: kebalikan tanggal -> JD
{
    const { jd2masaWuku, masaWuku2jd, jd2tahunMutlakMasaWuku, jd2pranataMangsa, pranataMangsa2jd } = ctx;
    let salah = 0;
    for (let jd = greg2JD(1700, 1, 1); jd < greg2JD(2300, 1, 1); jd++) {
        const m = jd2masaWuku(jd), y = jd2tahunMutlakMasaWuku(jd), p = jd2pranataMangsa(jd);
        if (masaWuku2jd(m.tanggalMasaWuku, m.masaWuku, y) !== jd) salah++;
        if ((y - 1) % 60 + 1 !== m.tahunMasaWuku) salah++;
        if (pranataMangsa2jd(p.tanggalMangsa, p.bulanMangsa, p.tahunMangsa) !== jd) salah++;
    }
    cek("måså wuku dan pranåtåmåṅså bolak-balik 1700-2300", salah === 0, `(${salah})`);
    cek("1 kaså 1 pranåtåmåṅså = 22 Juni 1855", pranataMangsa2jd(1, 1, 1) === greg2JD(1855, 6, 22));
    cek("tahun måså wuku 5853 mulai 1 kaså", jd2masaWuku(masaWuku2jd(1, 1, 5853)).nomorMasaWuku === 1);
}

// Sĕṅkan turunan: 70 hari dalam 210 hari pawukon, semuanya dengan paṅgonan;
// sumĕṅkå 15 hari sesudah tumurun; contoh dari sengkan-turunan.xlsx
{
    const { sengkanTurunan, jd2np } = ctx;
    const jdNp = {};
    for (let j = greg2JD(2026, 1, 1); j < greg2JD(2026, 1, 1) + 210; j++) jdNp[jd2np(j)] = j;
    const st = np => sengkanTurunan(jdNp[np]).data[0];
    let jumlah = 0, tanpaTempat = 0, salahPola = 0;
    for (let np = 1; np <= 210; np++) {
        const d = st(np);
        if (!d) continue;
        jumlah++;
        if (!/ iṅ /.test(d.name)) tanpaTempat++;
        if (d.nomor % 2 === 1 && st((np + 14) % 210 + 1)?.nomor !== d.nomor + 1) salahPola++;
    }
    cek("sĕṅkan turunan: 70 hari, semua berpaṅgonan", jumlah === 70 && tanpaTempat === 0, `(${jumlah}, ${tanpaTempat})`);
    cek("sĕṅkan turunan: sumĕṅkå 15 hari sesudah tumurun", salahPola === 0, `(${salahPola})`);
    cek("NP 120 srigati tumurun iṅ désa kalimarga ñjujug taman", st(120).name === "srigati tumurun iṅ désa kalimarga ñjujug taman");
    cek("NP 149 kuṭilå pas sumĕṅkå iṅ sĕṇḍaṅ", st(149).name === "kuṭilå pas sumĕṅkå iṅ sĕṇḍaṅ" && st(149).nomor === 10);
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);