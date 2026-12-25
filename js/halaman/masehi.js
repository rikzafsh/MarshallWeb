"use strict";

// =============================================================================
// halaman/masehi.js - penyusun halaman masehi.html (Kalender Masehi)
//
// Berkas ini hanya berisi hal yang khusus kalender Masehi. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/masehi.js  perhitungan
//
// Kalender utama: Gregorian, Julian, Julian Terevisi (semuanya proleptik,
// tahun astronomis: 0 = 1 SM), Symmetry454, atau Romawi (bulan Julian, tahun ab
// urbe condita). Sel hari berisi tanggal utama, huruf hari dan hari ke-n,
// tanggal kalender lain, tanggal pekan ISO dan Symmetry454, tanggal Romawi, serta
// hari raya dan libur nasional (nama hari sudah ada di judul kolom).
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (6 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

const KAL_MASEHI = ["gregorian", "julian", "julianTerevisi"];

// Kalender (aritmetika) di balik kalender utama: Romawi memakai Julian
const kalDasar = utama => utama === "romawi" ? "julian" : utama;

// Kalender untuk huruf hari: Symmetry454 tidak mempunyai huruf dominikal
// (setiap tahunnya mulai Senin), jadi memakai Gregorian
const kalHuruf = utama => utama === "symmetry454" ? "gregorian" : kalDasar(utama);

// Tahun dengan huruf dominikal sebagai superskrip: "2026<sup>D</sup>"
function tahunHuruf(kal, tahun) {
    return `${teksTahunMasehi(tahun)}<sup class="huruf-sup">${hurufDominikal(kal, tahun)}</sup>`;
}

// Rentang tanggal ringkas sebuah kalender: "1–31 Desember 2026ᴰ",
// "14 November – 13 Desember 2026ᴰ", "14 Desember 2026ᴰ – 13 Januari 2027ᶜ"
function rentangKal(kal, jdAwal, jdAkhir, huruf = kal !== "symmetry454") {
    const a = jd2masehi(kal, jdAwal), z = jd2masehi(kal, jdAkhir);
    const th = t => huruf ? tahunHuruf(kal, t) : teksTahunMasehi(t);
    const bln = b => `${superscript(b)}${daftar_bulanGreg[b]}`;
    if (a.tahun !== z.tahun) return `${a.tanggal} ${bln(a.bulan)} ${th(a.tahun)} &ndash; ${z.tanggal} ${bln(z.bulan)} ${th(z.tahun)}`;
    if (a.bulan !== z.bulan) return `${a.tanggal} ${bln(a.bulan)} &ndash; ${z.tanggal} ${bln(z.bulan)} ${th(a.tahun)}`;
    return `${a.tanggal}&ndash;${z.tanggal} ${bln(a.bulan)} ${th(a.tahun)}`;
}

// "22 Desember 2026" menurut kalender kal
function teksTanggalMasehi(kal, jd, pendek = false) {
    const d = jd2masehi(kal, jd);
    return pendek ? `${d.tanggal}/${d.bulan}` : `${d.tanggal} ${daftar_bulanGreg[d.bulan]} ${teksTahunMasehi(d.tahun)}`;
}

function teksRomawi(jd, singkat = false) {
    const d = jd2masehi("julian", jd);
    return teksTanggalRomawi(tanggalRomawi(d.tahun, d.bulan, d.tanggal), singkat);
}

// Tahun AUC dalam angka Romawi dan Arab
function teksAUC(tahunJulian) {
    const auc = tahunAUC(tahunJulian);
    return auc > 0 ? `${angkaRomawi(auc)} a.u.c. (${auc})` : `${auc} a.u.c.`;
}

const hariKe7 = jd => jd2hariPekan(jd) + 1;          // 1 = Ahad … 7 = Sabtu

// Hari raya pada jd: libur nasional pasti, lalu hari raya komputus; hari raya
// yang sama pada kedua komputus ditulis sekali
function hariRayaHari(jd) {
    const raya = jd2hariRayaMasehi(jd);
    const nama = raya.map(h => {
        const dua = raya.filter(x => x.nama === h.nama).length === 2;
        if (dua) return h.komputus === "gregorian" ? `${h.nama} (Barat dan Ortodoks)` : null;
        return h.komputus === "julian" ? `${h.nama} Ortodoks` : h.nama;
    }).filter(Boolean);
    const libur = jd2liburNasional(jd).filter(l => !nama.some(n => l.includes(n)));
    return [...libur.map(l => `<span class="libur">${l}</span>`), ...nama];
}

// Angka merah: Ahad, libur nasional, atau hari raya komputus kalender utama
function merahHari(jd, utama) {
    const komputus = ["julian", "romawi"].includes(utama) ? "julian" : "gregorian";
    return jd2hariPekan(jd) === 0 || jd2liburNasional(jd).length > 0
        || jd2hariRayaMasehi(jd).some(h => h.komputus === komputus);
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

// Kolom Gregorian, Julian, Julian Terevisi: rentang ringkas; Julian dengan
// selisihnya dari Gregorian, Julian Terevisi bila berbeda dari Gregorian
function htmlKolomKal(kal, jdAwal, jdAkhir) {
    let tambahan = "";
    if (kal === "julian") {
        const j = jd2masehi("julian", jdAwal);
        tambahan = `<br><span class="small">selisih ${jdAwal - masehi2jd("gregorian", j.tahun, j.bulan, j.tanggal)} hari</span>`;
    }
    if (kal === "julianTerevisi") {
        const beda = [jdAwal, jdAkhir].some(jd => {
            const g = jd2masehi("gregorian", jd), t = jd2masehi(kal, jd);
            return g.tanggal !== t.tanggal || g.bulan !== t.bulan;
        });
        tambahan = `<br><span class="small">${beda ? "<b>berbeda dari Gregorian</b>" : "sama dengan Gregorian"}</span>`;
    }
    return rentangKal(kal, jdAwal, jdAkhir) + tambahan;
}

// Kolom Romawi: tanggal Romawi di ujung bulan dan tahun AUC
function htmlKolomRomawi(jdAwal, jdAkhir) {
    const t = jd => jd2masehi("julian", jd).tahun;
    // nomor bulan acuan sebagai superskrip sebelum nama bulan Latin
    const bernomorRomawi = jd => {
        const j = jd2masehi("julian", jd), r = tanggalRomawi(j.tahun, j.bulan, j.tanggal);
        const t = teksTanggalRomawi(r), i = t.lastIndexOf(" ") + 1;
        return `${t.slice(0, i)}${superscript(r.bulanAcuan)}${t.slice(i)}`;
    };
    return `${bernomorRomawi(jdAwal)} &ndash; ${bernomorRomawi(jdAkhir)}<br>
        ${rentangNilai(teksAUC(t(jdAwal)), teksAUC(t(jdAkhir)))}`;
}

// Rentang pekan ISO 8601
function htmlKolomISO(jdAwal, jdAkhir) {
    const a = pekanISO(jdAwal), z = pekanISO(jdAkhir);
    return a.tahun === z.tahun ? `${a.tahun}-W${a.pekan}&ndash;W${z.pekan}` : `${a.tahun}-W${a.pekan} &ndash; ${z.tahun}-W${z.pekan}`;
}

// Rentang Symmetry454 (dengan tanda kabisat)
function htmlKolomS454(jdAwal, jdAkhir) {
    const t = jd2masehi("symmetry454", jdAwal).tahun;
    return `${rentangKal("symmetry454", jdAwal, jdAkhir)}${kabisatMasehi("symmetry454", t) ? " (kabisat)" : ""}`;
}

// Bulan dan tahun saja (sel kalender utama) bila awal dan akhir tampilan di bulan yang sama
function ringkasMasehi(kal, jdAwal, jdAkhir) {
    const a = jd2masehi(kal === "romawi" ? "julian" : kal, jdAwal), b = jd2masehi(kal === "romawi" ? "julian" : kal, jdAkhir);
    if (a.bulan !== b.bulan || a.tahun !== b.tahun) return null;
    if (kal === "romawi") return `${superscript(a.bulan)}${bulanRomawi(a.bulan, a.tahun)}<br>${teksAUC(a.tahun)}`;
    return `${superscript(a.bulan)}${daftar_bulanGreg[a.bulan]}<br>${teksTahunMasehi(a.tahun)}`;
}

// Era berbasis Gregorian pada awal dan akhir bulan
function teksEra(jd) {
    const t = jd2masehi("gregorian", jd).tahun;
    const jp = eraJepang(jd), br = tahunTakhtaBritania(jd);
    const mg = tahunMinguo(t), th = tahunBuddhaThai(t);
    return {
        holosen: `${tahunHolosen(t)} HE`,
        jepang: jp ? `${jp.nama} ${jp.tahun}` : null,
        britania: br ? `${br.tahun} ${br.nama}` : null,
        minguo: mg ? `Minguo ${mg}` : null,
        thai: th ? `BE ${th}` : null,
    };
}

// Rentang era ringkas: "Reiwa 8–9", "12026–12027 HE", "71 Elizabeth II – 1 Charles III"
function rentangEra(a, z) {
    if (!a || !z) return rentangNilai(a ?? "&ndash;", z ?? "&ndash;");
    if (a === z) return a;
    const pa = a.match(/^(\D*?)(\d+)(\D*)$/), pz = z.match(/^(\D*?)(\d+)(\D*)$/);
    if (pa && pz && pa[1] === pz[1] && pa[3] === pz[3]) return `${pa[1]}${pa[2]}&ndash;${pz[2]}${pa[3]}`;
    return rentangNilai(a, z);
}

function htmlKolomEra(jdAwal, jdAkhir) {
    const a = teksEra(jdAwal), z = teksEra(jdAkhir);
    const bagian = ["holosen", "jepang", "britania", "minguo", "thai"]
        .filter(k => a[k] || z[k])
        .map(k => rentangEra(a[k], z[k]));
    return bagian.join(" &middot; ");
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Tanggal menurut kalender utama untuk blok teks
function htmlTanggalUtama(jd, utama) {
    if (utama === "romawi") return teksRomawi(jd, true);
    return `${jd2masehi(utama, jd).tanggal}`;
}

// Kalender lain (selain utama) untuk baris "lain": Gregorian, Julian, Julian Terevisi
function kalLain(utama) {
    return KAL_MASEHI.filter(k => k !== utama);
}

// Semua nilai yang tampil di satu sel hari
function dataHari(jd, utama = "gregorian") {
    const kal = kalDasar(utama), kh = kalHuruf(utama);
    const d = jd2masehi(kal, jd), dh = jd2masehi(kh, jd);
    const huruf = hurufHariMasehi(kh, dh.tahun, dh.bulan, dh.tanggal);
    const j = jd2masehi("julian", jd);
    const r = tanggalRomawi(j.tahun, j.bulan, j.tanggal);
    const titik = ["kalendae", "nonae", "idus"].includes(r.jenis);
    const num = utama === "romawi" ? teksTanggalRomawi(r, true) : d.tanggal;
    // kalender lain: Romawi (basis Julian) menampilkan Gregorian dan Julian Terevisi
    const lain = (utama === "romawi" ? ["gregorian", "julianTerevisi"] : kalLain(utama))
        .map(k => teksTanggalMasehi(k, jd, true));
    const p = pekanISO(jd);
    // Romawi: tanpa nama bulan ("a.d. XIV Kal."); bila Romawi kalender utama,
    // sisanya setelah angka besar ("Kal. Decembres") sehingga keduanya terbaca utuh
    const penuh = teksTanggalRomawi(r);
    const romawi = utama === "romawi"
        ? penuh.slice(penuh.indexOf(num) + num.length).trim()
        : penuh.slice(0, penuh.lastIndexOf(" "));
    return {
        num, merah: merahHari(jd, utama), titik: utama === "romawi" && titik,
        huruf: `<b class="${jd2hariPekan(jd) === 0 ? "huruf-dominikal" : ""}">${huruf}</b>`,
        hariKe: d.hariKe,
        lain1: lain[0], lain2: lain[1],
        iso: `${p.pekan}-${p.hari}`,
        // Symmetry454, atau kalender lain ketiga bila utamanya Symmetry454
        s454: utama === "symmetry454" ? lain[2] : teksTanggalMasehi("symmetry454", jd, true),
        romawi,
        raya: hariRayaHari(jd).join(", "),
    };
}

// Isi satu sel, bertata letak seperti kalender Jawa: angka besar di tengah,
// di kirinya huruf hari, hari ke-n, dan dua kalender lain; di kanannya tanggal
// pekan ISO, Symmetry454, dan tanggal Romawi; hari raya di baris bawah
function htmlTabelHari(f) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    const kelas = ["angka-besar", f.merah === true ? "angka-merah" : "", f.titik === true ? "angka-titik" : ""].join(" ").trim();
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-tengah"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.huruf)}</td>
            <td rowspan="4" class="${kelas}">${p(f.num)}</td>
            <td class="kolom-kanan">${p(f.iso)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.hariKe)}</td>
            <td class="kolom-kanan">${p(f.s454)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.lain1)}</td>
            <td class="kolom-kanan">${p(f.romawi)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.lain2)}</td>
            <td class="kolom-kanan"></td>
        </tr>
        <tr><td colspan="3" class="hari-raya">${p(f.raya)}</td></tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "gregorian") {
    const lain = (utama === "romawi" ? ["gregorian", "julianTerevisi"] : kalLain(utama))
        .map(k => daftar_kalenderMasehi[k].nama.toLowerCase());
    return htmlTabelHari({
        num: utama === "romawi" ? "a.d." : "t",
        huruf: "huruf", hariKe: "hari ke-n", lain1: lain[0], lain2: lain[1],
        iso: "pekan-hari ISO", s454: utama === "symmetry454" ? lain[2] : "symmetry454",
        romawi: utama === "romawi" ? "acuan Romawi" : "tanggal Romawi", raya: "hari raya &middot; libur",
    });
}

// Kolom kiri tiap baris: pekan ke-n dalam tahun kalender utama, lalu pekan
// ISO 8601 Senin baris itu, vertikal
function htmlKolomPekan(jd, utama) {
    const p = pekanISO(jd + 1);           // Senin baris itu
    return `
            <div class="vertikal">
                ${htmlPekanUtama(jd, utama)}
                <span class="fw-bold text-dark">ISO ${p.pekan}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama
function blokKeterangan({ tahun, utama }) {
    const tahunJulian = utama === "romawi" ? tahun - 753 : tahun;
    const tg = tahunJulian;
    const baris = KAL_MASEHI.map(k =>
        `<b>${daftar_kalenderMasehi[k].nama}:</b> ${tahunHuruf(k, tg)}${kabisatMasehi(k, tg) ? " kabisat" : ""}`);
    const era = teksEra(masehi2jd("gregorian", tg, 7, 1));
    const judul = utama === "romawi" ? `ANNO ${angkaRomawi(tahun)} A.U.C.` : `TAHUN ${teksTahunMasehi(tahun)}`;
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-masehi.png" class="logo-kalender mb-2" onerror="this.remove()">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>${judul}</b><br>
                ${baris.join(",<br>")},<br>
                <b>ab urbe condita:</b> ${tahunAUC(tahunJulian)},<br>
                <b>era:</b> ${[era.holosen, era.jepang, era.minguo, era.thai].filter(Boolean).join(", ")}
            </div>
        </div>`,
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>KOMPUTUS ${teksTahunMasehi(tg)}</b><br>
                <b>bilangan emas:</b> ${bilanganEmas(tg)},<br>
                <b>siklus matahari:</b> ${siklusMatahari(tg)},<br>
                <b>indiksi:</b> ${indiksi(tg)},<br>
                <b>Paskah Barat:</b> ${teksTanggalMasehi("gregorian", jdPaskahGregorian(tg))},<br>
                <b>Paskah Ortodoks:</b> ${teksTanggalMasehi("gregorian", jdPaskahJulian(tg))}
                (${teksTanggalMasehi("julian", jdPaskahJulian(tg), true)} J)
            </div>
        </div>`,
    ];
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom: nama hari Indonesia dengan nama Latin
function judulHariMasehi() {
    return Array.from({ length: 7 }, (_, i) =>
        `${superscript(i + 1)}${daftar_hariMasehi[i + 1]} <span class="fw-normal small">(${daftar_hariLatin[i + 1]})</span>`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Hari raya bergerak dan tetap setahun (Gregorian), menurut kedua komputus
function blokHariRaya(tahun) {
    const baris = [`<b>hari raya ${teksTahunMasehi(tahun)}</b>`];
    const pG = jdPaskahGregorian(tahun), pJ = jdPaskahJulian(tahun);
    for (const h of HARI_RAYA_PASKAH) {
        const barat = teksTanggalMasehi("gregorian", pG + h.selisih, true);
        const ortodoks = h.nama === "Rabu Abu" ? "-" : teksTanggalMasehi("gregorian", pJ + h.selisih, true);
        baris.push(`${h.nama}: ${barat} (Barat), ${ortodoks} (Ortodoks)`);
    }
    baris.push(`Natal: 25/12 (Barat), ${teksTanggalMasehi("gregorian", masehi2jd("julian", tahun, 12, 25), true)} (Ortodoks, 25/12 J)`);
    const libur = [];
    for (let jd = jdAwalTahunMasehi("gregorian", tahun); jd < jdAwalTahunMasehi("gregorian", tahun + 1); jd++) {
        for (const nama of jd2liburNasional(jd)) libur.push(`${teksTanggalMasehi("gregorian", jd, true)} ${nama}`);
    }
    if (libur.length) baris.push(`<b>libur nasional pasti:</b> ${libur.join("; ")}`);
    return baris;
}

// Ringkasan tahun (juga di blok info grid, yang tidak selalu mendapat sel kosong)
function blokTahun(tahun) {
    const baris = [`<b>tahun ${teksTahunMasehi(tahun)}</b>`];
    for (const k of KAL_MASEHI) {
        baris.push(`${daftar_kalenderMasehi[k].nama}: ${kabisatMasehi(k, tahun) ? "kabisat (366 hari)" : "biasa (365 hari)"},
            huruf dominikal ${hurufDominikal(k, tahun)}`);
    }
    baris.push(`Symmetry454: ${kabisatMasehi("symmetry454", tahun) ? "kabisat (371 hari, Desember 35 hari)" : "biasa (364 hari)"},
            mulai ${teksTanggalMasehi("gregorian", jdAwalTahunMasehi("symmetry454", tahun))}`,
        `pekan ISO: ${jumlahPekanISO(tahun)} pekan, mulai ${teksTanggalMasehi("gregorian", masehi2jd("gregorian", tahun, 1, 4) - ((jd2hariPekan(masehi2jd("gregorian", tahun, 1, 4)) + 6) % 7))}`,
        `ab urbe condita: ${teksAUC(tahun)}`,
        `bilangan emas ${bilanganEmas(tahun)}, siklus matahari ${siklusMatahari(tahun)}, indiksi ${indiksi(tahun)}`);
    // era: nilai pada awal tahun dan, bila berganti, pada akhir tahun
    const a = teksEra(jdAwalTahunMasehi("gregorian", tahun)), z = teksEra(jdAwalTahunMasehi("gregorian", tahun + 1) - 1);
    const era = [["Holosen", "holosen"], ["Jepang", "jepang"], ["takhta Britania", "britania"], ["Minguo", "minguo"], ["Buddha Thai", "thai"]]
        .filter(([, k]) => a[k] || z[k]).map(([n, k]) => `${n}: ${rentangEra(a[k], z[k])}`);
    baris.push(`<b>era</b> ${era.join("; ")}`);
    return baris;
}

// Huruf dominikal tahun-tahun di sekitar tahun tampilan
function blokHurufDominikal(tahun) {
    const baris = [`<b>huruf dominikal</b> (G / J / JT)`];
    for (let t = tahun - 4; t <= tahun + 7; t++) {
        const isi = KAL_MASEHI.map(k => hurufDominikal(k, t)).join(" / ");
        baris.push(t === tahun ? `<b>${teksTahunMasehi(t)}: ${isi}</b>` : `${teksTahunMasehi(t)}: ${isi}`);
    }
    return baris;
}

// Kalendae, Nonae, Idus bulan-bulan Julian yang tampil, dengan tanggal Gregoriannya
function blokRomawi(jdAwal, jdAkhir) {
    const baris = [`<b>Kalendae, Nonae, Idus</b>`];
    const awal = jd2masehi("julian", jdAwal), akhir = jd2masehi("julian", jdAkhir);
    let t = awal.tahun, b = awal.bulan;
    for (let i = 0; i < 3; i++) {
        const { nonae, idus } = nonaeIdus(b);
        const g = n => teksTanggalMasehi("gregorian", masehi2jd("julian", t, b, n), true);
        baris.push(`${bulanRomawi(b, t)} ${teksAUC(t)}: Kal. 1 (G ${g(1)}), Non. ${nonae} (G ${g(nonae)}),
            Id. ${idus} (G ${g(idus)})`);
        if (t === akhir.tahun && b === akhir.bulan) break;
        b = b === 12 ? 1 : b + 1;
        if (b === 1) t++;
    }
    return baris;
}

// Aturan kabisat dan perbedaan Julian Terevisi
function blokAturan(tahun) {
    const beda = [];
    for (let t = Math.ceil((tahun + 1) / 100) * 100; beda.length < 3; t += 100) {
        if (kabisatMasehi("gregorian", t) !== kabisatMasehi("julianTerevisi", t)) {
            beda.push(`${teksTahunMasehi(t)} (${kabisatMasehi("gregorian", t) ? "kabisat G" : "kabisat JT"})`);
        }
    }
    return [{
        kelas: "lh-sm small",
        html: `<b>aturan kabisat</b><br><b>Julian:</b> tiap 4 tahun (rata-rata 365,25 hari).
            <b>Gregorian:</b> tahun abad hanya kabisat bila habis dibagi 400 (365,2425 hari).
            <b>Julian Terevisi</b> (Milanković): tahun abad kabisat bila sisa bagi 900 adalah 200 atau
            600 (365,242222 hari); sama dengan Gregorian dari 1 Maret 1600 sampai 28 Februari 2800.
            Tahun abad berikutnya yang berbeda: ${beda.join(", ")}.`,
    }];
}

function blokCatatan() {
    return [{
        kelas: "lh-sm small",
        html: `<b>catatan</b><br>Semua kalender dihitung proleptik dengan tahun astronomis (0 = 1 SM).
            Gregorian berlaku sejak 15 Oktober 1582 (= 5 Oktober 1582 Julian); Julian sejak 45 SM.
            Tanggal Romawi memakai bulan Julian; sebelum 45 SM kalender Romawi sebenarnya berbeda
            (tahun 355 hari dengan bulan sisipan), sehingga tanggal sebelum itu hanya perkiraan. Kabisat
            Julian pada 45 SM&ndash;8 M diterapkan keliru (tiap 3 tahun) lalu dihentikan sementara, sehingga
            tanggal Julian sejarah masa itu bisa berbeda satu-dua hari dari hitungan proleptik.
            Bulan VII bernama Quinctilis sampai 45 SM dan VIII Sextilis sampai 9 SM. Pada tahun kabisat
            hari sisipan adalah 24 Februari (a.d. bis VI Kal. Martias); huruf hari f dipakai dua kali
            (24 dan 25 Februari), sehingga huruf dominikal kedua berlaku mulai 25 Februari.
            Paskah Barat dengan komputus Gregorian, Paskah Ortodoks dengan komputus Julian; untuk tahun
            sebelum abad ke-4 (Konsili Nicea, 325) hari raya ini hanya hitungan proleptik.`,
    }];
}

function renderBlokTeks(ctx) {
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    const tahunG = jd2masehi("gregorian", ctx.jdAwal).tahun;
    wadah.innerHTML = htmlKoran([
        ...blokTahun(tahunG),
        ...blokHariRaya(tahunG),
        ...blokHurufDominikal(tahunG),
        ...blokRomawi(ctx.jdAwal, ctx.jdAkhir),
        ...blokAturan(tahunG),
        ...blokCatatan(),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const kal = kalDasar(utama);
    const tahunKal = jd2masehi(kal, jdAwal).tahun;
    const tahun = utama === "romawi" ? tahunAUC(tahunKal) : tahunKal;
    const ctx = { utama, tahun, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js); rumah: Gregorian
    const kepingKal = (kal, judul, isi) => ({ judul, isi, ringkas: ringkasMasehi(kal, jdAwal, jdAkhir) });
    isiTabelPeriodeUtama({
        utama, rumah: "gregorian",
        keping: {
            gregorian: kepingKal("gregorian", "Kalender Gregorian", htmlKolomKal("gregorian", jdAwal, jdAkhir)),
            julian: kepingKal("julian", "Kalender Julian", htmlKolomKal("julian", jdAwal, jdAkhir)),
            julianTerevisi: kepingKal("julianTerevisi", "Julian Terevisi", htmlKolomKal("julianTerevisi", jdAwal, jdAkhir)),
            romawi: kepingKal("romawi", "Kalender Romawi", htmlKolomRomawi(jdAwal, jdAkhir)),
            iso: { judul: "ISO 8601", isi: htmlKolomISO(jdAwal, jdAkhir) },
            symmetry454: kepingKal("symmetry454", "Symmetry454", htmlKolomS454(jdAwal, jdAkhir)),
            era: { judul: "Era", isi: htmlKolomEra(jdAwal, jdAkhir) },
        },
        sel: { "periode-utama": ["gregorian"], "periode-julian": ["julian"], "periode-jt": ["julianTerevisi"],
               "periode-romawi": ["romawi"], "periode-iso": ["iso", "symmetry454"], "era-range": ["era"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariMasehi(),
        kolomKiri: jd => htmlKolomPekan(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

// JD 0 = 1 Januari 4713 SM Julian (tahun astronomis -4712)
const TAHUN_MASEHI_MIN = -4712;

// Kalender aritmetika sebagai kalender utama
const kalenderUtamaMasehi = (kal, nama) => ({
    nama,
    label: nama,
    namaBulan: daftar_bulanGreg.slice(1),
    awalBulan: (bulan, tahun) => masehi2jd(kal, tahun, bulan, 1),
    jd2bulan: jd => {
        const d = jd2masehi(kal, jd);
        return { bulan: d.bulan, tahun: d.tahun };
    },
    tahunMin: TAHUN_MASEHI_MIN,
});

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    gregorian: kalenderUtamaMasehi("gregorian", "Gregorian"),
    julian: kalenderUtamaMasehi("julian", "Julian"),
    julianTerevisi: kalenderUtamaMasehi("julianTerevisi", "Julian Terevisi"),
    // Symmetry454 (Bromberg): 4-5-4 pekan, tahun dan bulan mulai Senin
    symmetry454: { ...kalenderUtamaMasehi("symmetry454", "Symmetry454"), tahunMin: 1 },
    // bulan Julian, tahun ab urbe condita (1 a.u.c. = 753 SM)
    romawi: {
        nama: "Romawi",
        label: "Romawi (a.u.c.)",
        namaBulan: auc => Array.from({ length: 12 }, (_, i) => bulanRomawi(i + 1, auc - 753)),
        namaBernomor: false,
        awalBulan: (bulan, auc) => masehi2jd("julian", auc - 753, bulan, 1),
        jd2bulan: jd => {
            const d = jd2masehi("julian", jd);
            return { bulan: d.bulan, tahun: tahunAUC(d.tahun) };
        },
        tahunMin: 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.masehi.kalenderUtama",
    cetakHarian: () => ADAPTOR_MASEHI,   // kalender sobek dan almanak (halaman/masehi-harian.js)
});