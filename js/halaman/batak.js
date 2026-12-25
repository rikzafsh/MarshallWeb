"use strict";

// =============================================================================
// halaman/batak.js - penyusun halaman batak.html (Kalender Batak, Parhalaan)
//
// Berkas ini hanya berisi hal yang khusus kalender Batak. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/batak.js  perhitungan
//
// Kalender utama: Batak (satu bulan, termasuk lamadu) atau Gregorian. Sel hari
// berisi nomor dan nama hari Parhalaan, tanggal kalender yang lain, dan saat
// ijtimak atau purnama (WIB) bila jatuh pada hari itu.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (4 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

// Jam WIB "hh.mm" untuk saat jdUT
function jamWIB(jdUT) {
    const menit = Math.round(((jdUT + BATAK_ZONA / 24 + 0.5) % 1) * 1440) % 1440;
    return `${String(Math.floor(menit / 60)).padStart(2, "0")}.${String(menit % 60).padStart(2, "0")}`;
}

// Ijtimak dan purnama yang jatuh pada hari sipil (WIB) itu
function faseHari(jd) {
    const k = jd2nomorBulanBaruRingan(jd);
    const hasil = [];
    for (const kk of [k - 1, k, k + 1]) {
        for (const [jenis, saat] of [["ijtimak", jdBulanBaruRingan(kk)], ["purnama", jdPurnamaRingan(kk)]]) {
            if (Math.floor(saat + BATAK_ZONA / 24 + 0.5) - 0.5 === jd) hasil.push({ jenis, saat });
        }
    }
    return hasil;
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungGreg(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Kolom 2: bulan dan tahun Batak, tahun panjang atau pendek
function htmlKolomBatak(jdAwal, jdAkhir) {
    const bulan = jd => bernomor(daftar_bulanBatak, jd2batak(jd).bulan);
    const tAwal = jd2batak(jdAwal).tahun, tAkhir = jd2batak(jdAkhir).tahun;
    const judul = tAwal === tAkhir
        ? `${rentangNilai(bulan(jdAwal), bulan(jdAkhir))} ${tAkhir}`
        : `${bulan(jdAwal)} ${tAwal} &ndash; ${bulan(jdAkhir)} ${tAkhir}`;
    const jenis = t => tahunBatakPanjang(t) ? "taon panjang (13 bulan, lamadu)" : "taon 12 bulan";
    return `
        <span class="judul-batak bold">${judul}</span><br>
        ${rentangNilai(jenis(tAwal), jenis(tAkhir))}
    `;
}

// Kolom 3: ijtimak dan purnama dalam bulan tampilan
function htmlKolomFase(jdAwal, jdAkhir) {
    const baris = [];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        for (const f of faseHari(jd)) baris.push(`<b>${f.jenis}:</b> ${formatGreg(jd2greg(jd))} ${jamWIB(f.saat)} WIB`);
    }
    return baris.join("<br>") || "-";
}

// Kolom 4: pomersa (rasi Matahari) di awal dan akhir bulan
function htmlKolomPomersa(jdAwal, jdAkhir) {
    const p = jd => bernomor(daftar_pomersaBatak, jd2pomersaBatak(jd));
    return `<b>pomersa:</b> ${rentangNilai(p(jdAwal), p(jdAkhir))}`;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Tanggal Batak: "15 tula"
function teksTanggalBatak(b) {
    return `${b.hari} ${daftar_bulanBatak[b.bulan]} ${b.tahun}`;
}

// Hari 1-15 (bulan terang) merah, 16-30 hitam
const kelasHariBatak = b => b.hari <= 15 ? "hari-terang" : "hari-gelap";

// Tanggal menurut kalender utama untuk blok teks
function htmlTanggalUtama(jd, utama) {
    if (utama === "gregorian") return `${jd2greg(jd).day}`;
    const b = jd2batak(jd);
    return `<span class="${kelasHariBatak(b)}">${b.hari}</span>`;
}

// Semua nilai yang tampil di satu sel hari
function dataHari(jd, utama = "batak") {
    const utamaGreg = utama === "gregorian";
    const g = jd2greg(jd);
    const b = jd2batak(jd);
    const fase = faseHari(jd).map(f =>
        `<span class="${f.jenis === "ijtimak" ? "fase-ijtimak" : "fase-purnama"}">${f.jenis === "ijtimak" ? "●" : "○"}</span> ${f.jenis} ${jamWIB(f.saat)}`);
    return {
        num: utamaGreg ? g.day : `<span class="${kelasHariBatak(b)}">${b.hari}</span>`,
        bona: b.hari === 1,
        nama: `<b>${daftar_hariBatak[b.hari]}</b>`,
        keterangan: utamaGreg
            ? `<span class="${kelasHariBatak(b)}">${teksTanggalBatak(b)}</span>`
            : `<b>${formatGreg(g)}</b>`,
        fase: fase.join(" "),
    };
}

// Isi satu sel: angka besar, nama hari Parhalaan, tanggal lain, fase Bulan
function htmlTabelHari(f) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <tr><td class="angka-besar${f.bona === true ? " angka-rahinan" : ""}">${f.num}</td></tr>
        <tr><td>${p(f.nama)}</td></tr>
        <tr><td>${p(f.keterangan)}</td></tr>
        <tr><td>${p(f.fase)}</td></tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "batak") {
    return htmlTabelHari({
        num: "t", nama: "<b>ari parhalaan</b>",
        keterangan: utama === "gregorian" ? "tanggal Batak" : "grégorian", fase: "ijtimak/purnama (WIB)",
    });
}

// Kolom kiri tiap baris: pomersa (rasi Matahari) pada hari pertama baris, vertikal
function htmlKolomPomersaMinggu(jd, utama) {
    return `
            <div class="vertikal">
                ${htmlPekanUtama(jd, utama)}
                <span class="fw-bold text-dark">${bernomor(daftar_pomersaBatak, jd2pomersaBatak(jd))}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan({ tahun, utama }) {
    const daftar = bulanTahunBatak(tahun);
    const awal = daftar[0].jdAwal;
    const akhir = awal + daftar.reduce((n, s) => n + s.panjang, 0) - 1;
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-batak.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAON BATAK ${tahun}</b><br>
                <b>bona ni taon:</b> ${formatGreg(jd2greg(awal))},<br>
                <b>akhir:</b> ${formatGreg(jd2greg(akhir))},<br>
                <b>panjang:</b> ${daftar.length} bulan, ${akhir - awal + 1} hari,<br>
                <b>lamadu:</b> ${daftar.length === 13 ? "ada" : "-"}
            </div>
        </div>`,
    ];
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom: artia..samirsa (nama hari dari Sanskerta) dengan nama Indonesia
function judulHariBatak() {
    const indonesia = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    return Array.from({ length: 7 }, (_, i) =>
        `${superscript(i + 1)}${daftar_saptawaraBatak[i + 1]} <span class="fw-normal small">(${indonesia[i]})</span>`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Bulan-bulan tahun Batak yang tampil
function blokBulanTahun(tahun) {
    return [`<b>bulan taon ${tahun}</b>`,
        ...bulanTahunBatak(tahun).map(s =>
            `${bernomor(daftar_bulanBatak, s.bulan)}: ${formatGreg(jd2greg(s.jdAwal))}, ${s.panjang} ari`)];
}

// Nama jam Batak Toba
function blokJam() {
    return [`<b>jam Batak Toba</b>`,
        daftar_jamBatakToba.map(([nama, jam]) => `${String(jam).padStart(2, "0")}.00 ${nama}`).join("; ")];
}

// Desa na uwalu (delapan arah)
function blokDesaNaUwalu() {
    return [`<b>desa na uwalu</b>`,
        daftar_desaNaUwalu.slice(1).map((n, i) => `${n} (${arti_desaNaUwalu[i + 1]})`).join(", ")];
}

// Catatan sumber dan dugaan aturan
function blokCatatan() {
    return [{
        kelas: "lh-sm small",
        html: `<b>catatan</b><br>Nama bulan, hari, jam, pomersa, dan desa na uwalu menurut skripsi Fadly Rahmadi
            (2022). Bona ni bulan dihitung sehari sesudah ijtimak (WIB) dan bona ni taon pada bulan pertama
            yang ijtimaknya jatuh pada atau sesudah 15 Februari: dugaan dari Tahun Baru Batak 2008–2022
            (Tabel 4.1). Para datu menetapkannya dengan pengamatan Bulan dan rasi Skorpio/Orion, sehingga
            tanggal dapat berbeda satu-dua hari. Hari baru sebenarnya dimulai saat matahari terbenam.`,
    }];
}

function renderBlokTeks(ctx) {
    const { tahun } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran([
        ...blokBulanTahun(tahun),
        ...blokJam(),
        ...blokDesaNaUwalu(),
        ...blokCatatan(),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const tahun = jd2batak(jdAwal).tahun;
    const ctx = { utama, tahun, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js)
    isiTabelPeriodeUtama({
        utama, rumah: "batak",
        keping: {
            gregorian: { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                          ringkas: ringkasGregorian(jdAwal, jdAkhir, daftar_bulanGreg) },
            batak: kepingDariJudul("Kalender Batak", htmlKolomBatak(jdAwal, jdAkhir)),
            fase: { html: htmlKolomFase(jdAwal, jdAkhir) },
            pomersa: { html: htmlKolomPomersa(jdAwal, jdAkhir) },
        },
        sel: { "periode-kiri": ["gregorian"], "periode-utama": ["batak"], "fase-range": ["fase"], "pomersa-range": ["pomersa"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariBatak(),
        kolomKiri: jd => htmlKolomPomersaMinggu(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

const TAHUN_BATAK_MIN = 1;

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    batak: {
        nama: "Batak (Parhalaan)",
        label: "Batak",
        // 12 bulan, atau 13 dengan lamadu
        namaBulan: tahun => bulanTahunBatak(tahun).map(s => daftar_bulanBatak[s.bulan]),
        namaBernomor: false,
        awalBulan: (bulan, tahun) => bulanBatak2jd(bulan, tahun),
        jd2bulan: jd => {
            const b = jd2batak(jd);
            return { bulan: b.bulan, tahun: b.tahun };
        },
        // lamadu tidak ada di tahun pendek: pindah ke hurung
        pindahTahun: (bulan, tahunLama, tahunBaru) => Math.min(bulan, jumlahBulanTahunBatak(tahunBaru)),
        tahunMin: TAHUN_BATAK_MIN,
    },
    gregorian: {
        nama: "Gregorian",
        label: "Gregorian",
        namaBulan: daftar_bulanGreg.slice(1),
        awalBulan: (bulan, tahun) => masehi2JD(tahun, bulan, 1),   // Julian sebelum 15-10-1582
        jd2bulan: jd => {
            const g = jd2greg(jd);
            return { bulan: g.month, tahun: g.year };
        },
        tahunMin: TAHUN_BATAK_MIN + 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.batak.kalenderUtama",
    cetakHarian: () => ADAPTOR_BATAK,   // kalender sobek dan almanak (halaman/batak-harian.js)
});