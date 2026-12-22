"use strict";

// =============================================================================
// halaman/masehi.js - penyusun halaman masehi.html (Kalender Masehi)
//
// Berkas ini hanya berisi hal yang khusus kalender Masehi. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/masehi.js  perhitungan
//
// Kalender utama: Gregorian, Julian, Julian Terevisi (semuanya proleptik,
// tahun astronomis: 0 = 1 SM), atau Romawi (bulan Julian, tahun ab urbe
// condita). Sel hari berisi tanggal utama, nama hari, huruf hari dan hari ke-n,
// tanggal kalender lain, tanggal Romawi, serta hari raya dan libur nasional.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (5 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

const KAL_MASEHI = ["gregorian", "julian", "julianTerevisi"];

// Kalender (aritmetika) di balik kalender utama: Romawi memakai Julian
const kalDasar = utama => utama === "romawi" ? "julian" : utama;

// "22 Desember 2026" menurut kalender kal
function teksTanggalMasehi(kal, jd, pendek = false) {
    const d = jd2masehi(kal, jd);
    return pendek ? `${d.tanggal}/${d.bulan}` : `${d.tanggal} ${superscript(d.bulan)}${daftar_bulanGreg[d.bulan]} ${teksTahunMasehi(d.tahun)}`;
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

const hariKe7 = jd => jd2hariPekan(jd) + 1;          // 1 = Minggu … 7 = Sabtu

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

// Angka merah: Minggu, libur nasional, atau hari raya komputus kalender utama
function merahHari(jd, utama) {
    const komputus = ["julian", "romawi"].includes(utama) ? "julian" : "gregorian";
    return jd2hariPekan(jd) === 0 || jd2liburNasional(jd).length > 0
        || jd2hariRayaMasehi(jd).some(h => h.komputus === komputus);
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungMasehi(kal, jd) {
    return teksTanggalMasehi(kal, jd);
}

// Kolom kalender aritmetika: rentang tanggal, jenis tahun, huruf dominikal
function htmlKolomKal(kal, jdAwal, jdAkhir) {
    const tA = jd2masehi(kal, jdAwal).tahun, tZ = jd2masehi(kal, jdAkhir).tahun;
    const jenis = t => `${teksTahunMasehi(t)}: ${kabisatMasehi(kal, t) ? "kabisat" : "biasa"}, huruf ${hurufDominikal(kal, t)}`;
    let tambahan = "";
    if (kal === "julian") {
        const selisih = jdAwal - masehi2jd("gregorian", jd2masehi("julian", jdAwal).tahun,
            jd2masehi("julian", jdAwal).bulan, jd2masehi("julian", jdAwal).tanggal);
        tambahan = `<br><b>selisih dari Gregorian:</b> ${selisih} hari`;
    }
    if (kal === "julianTerevisi") {
        const sama = jd2masehi("gregorian", jdAwal).tanggal === jd2masehi(kal, jdAwal).tanggal
            && jd2masehi("gregorian", jdAkhir).tanggal === jd2masehi(kal, jdAkhir).tanggal;
        tambahan = `<br>${sama ? "sama dengan Gregorian" : "<b>berbeda dari Gregorian</b>"}`;
    }
    return `${ujungMasehi(kal, jdAwal)} &ndash; ${ujungMasehi(kal, jdAkhir)}<br>
        ${rentangNilai(jenis(tA), jenis(tZ))}${tambahan}`;
}

// Kolom Romawi: tanggal Romawi di ujung bulan dan tahun AUC
function htmlKolomRomawi(jdAwal, jdAkhir) {
    const t = jd => jd2masehi("julian", jd).tahun;
    return `${teksRomawi(jdAwal)} &ndash; ${teksRomawi(jdAkhir)}<br>
        ${rentangNilai(teksAUC(t(jdAwal)), teksAUC(t(jdAkhir)))}`;
}

// Kolom komputus: Paskah Barat dan Ortodoks tahun Gregorian yang tampil
function htmlKolomKomputus(jdAwal, jdAkhir) {
    const tA = jd2masehi("gregorian", jdAwal).tahun, tZ = jd2masehi("gregorian", jdAkhir).tahun;
    const baris = [];
    for (let t = tA; t <= tZ; t++) {
        baris.push(`<b>Paskah ${teksTahunMasehi(t)}:</b> ${teksTanggalMasehi("gregorian", jdPaskahGregorian(t), true)} (Barat),
            ${teksTanggalMasehi("gregorian", jdPaskahJulian(t), true)} (Ortodoks)`);
    }
    baris.push(`<b>bilangan emas:</b> ${rentangNilai(bilanganEmas(tA), bilanganEmas(tZ))}`);
    return baris.join("<br>");
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Tanggal menurut kalender utama untuk blok teks
function htmlTanggalUtama(jd, utama) {
    if (utama === "romawi") return teksRomawi(jd, true);
    return `${jd2masehi(utama, jd).tanggal}`;
}

// Semua nilai yang tampil di satu sel hari
function dataHari(jd, utama = "gregorian") {
    const kal = kalDasar(utama);
    const d = jd2masehi(kal, jd);
    const w = hariKe7(jd);
    const huruf = hurufHariMasehi(kal, d.tahun, d.bulan, d.tanggal);
    const lain = KAL_MASEHI.filter(k => k !== utama)
        .map(k => `${daftar_kalenderMasehi[k].singkat} ${teksTanggalMasehi(k, jd, true)}`);
    const r = tanggalRomawi(jd2masehi("julian", jd).tahun, jd2masehi("julian", jd).bulan, jd2masehi("julian", jd).tanggal);
    const titik = ["kalendae", "nonae", "idus"].includes(r.jenis);
    return {
        num: utama === "romawi" ? teksTanggalRomawi(r, true) : d.tanggal,
        merah: merahHari(jd, utama),
        titik: utama === "romawi" && titik,
        hari: `<b>${daftar_hariMasehi[w]}</b> <i>${daftar_hariLatin[w]}</i>`,
        huruf: `huruf <b class="${w === 1 ? "huruf-dominikal" : ""}">${huruf.toLowerCase()}</b> &middot; hari ke-${d.hariKe}`,
        lain: lain.join(" &middot; "),
        romawi: utama === "romawi" ? `<b>${teksTanggalRomawi(r)}</b>` : teksTanggalRomawi(r),
        raya: hariRayaHari(jd).join(", "),
    };
}

// Isi satu sel: angka besar, hari, huruf, tanggal lain, tanggal Romawi, hari raya
function htmlTabelHari(f) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    const kelas = ["angka-besar", f.merah === true ? "angka-merah" : "", f.titik === true ? "angka-titik" : ""].join(" ").trim();
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <tr><td class="${kelas}">${f.num}</td></tr>
        <tr><td>${p(f.hari)}</td></tr>
        <tr><td>${p(f.huruf)}</td></tr>
        <tr><td>${p(f.lain)}</td></tr>
        <tr><td>${p(f.romawi)}</td></tr>
        <tr><td class="hari-raya">${p(f.raya)}</td></tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "gregorian") {
    return htmlTabelHari({
        num: utama === "romawi" ? "a.d." : "t", hari: "<b>hari</b> <i>dies</i>",
        huruf: "huruf hari &middot; hari ke-n",
        lain: KAL_MASEHI.filter(k => k !== utama).map(k => daftar_kalenderMasehi[k].nama.toLowerCase()).join(" &middot; "),
        romawi: "tanggal Romawi", raya: "hari raya &middot; libur",
    });
}

// Kolom kiri tiap baris: pekan ISO 8601 hari pertama baris, vertikal
function htmlKolomPekan(jd) {
    const p = pekanISO(jd + 1);           // Senin baris itu
    return `
            <div class="vertikal">
                <span class="fw-bold text-dark">pekan ${p.pekan}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama
function blokKeterangan({ tahun, utama }) {
    const kal = kalDasar(utama);
    const tahunJulian = utama === "romawi" ? tahun - 753 : tahun;
    const tg = kal === "gregorian" || kal === "julianTerevisi" ? tahun : tahunJulian;
    const baris = KAL_MASEHI.map(k =>
        `<b>${daftar_kalenderMasehi[k].nama}:</b> ${kabisatMasehi(k, tg) ? "kabisat" : "biasa"}, huruf ${hurufDominikal(k, tg)}`);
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
                <b>ab urbe condita:</b> ${tahunAUC(tahunJulian)}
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
    baris.push(`ab urbe condita: ${teksAUC(tahun)}`,
        `bilangan emas ${bilanganEmas(tahun)}, siklus matahari ${siklusMatahari(tahun)}, indiksi ${indiksi(tahun)}`);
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
            hari sisipan adalah 24 Februari (a.d. bis VI Kal. Mart.); huruf hari f dipakai dua kali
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
    isiElemen("greg-range", htmlKolomKal("gregorian", jdAwal, jdAkhir));
    isiElemen("julian-range", htmlKolomKal("julian", jdAwal, jdAkhir));
    isiElemen("jt-range", htmlKolomKal("julianTerevisi", jdAwal, jdAkhir));
    isiElemen("romawi-range", htmlKolomRomawi(jdAwal, jdAkhir));
    isiElemen("komputus-range", htmlKolomKomputus(jdAwal, jdAkhir));

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariMasehi(),
        kolomKiri: htmlKolomPekan,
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