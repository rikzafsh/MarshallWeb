"use strict";

// =============================================================================
// halaman/sasak.js - penyusun halaman sasak.html (Kalender Sasak)
//
// Perhitungan kalender Sasak sama dengan kalender Jawa Mataraman (sistem/jawa.js:
// tahun, bulan, tanggal, daur 8 tahun) dan pawukon (sistem/pawukon.js); yang
// berbeda hanya nama-namanya (data/nama-sasak.js). Wara 1 dan 2 memakai aturan
// Jawa, wara 10 memakai rumus paarasan, wara lain sementara memakai aturan Bali
// (lihat dataHari).
//
// Kalender utama (dasar grid) dapat dipilih: Sasak atau Gregorian
// (KALENDER_UTAMA di akhir berkas). Gregorian di halaman ini adalah tanggal
// Masehi sejarah: Julian sebelum 15-10-1582.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (3 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

// Tahun Sasak: angka dan nama daur 8 tahun, mis. "⁶bé 1960"
function namaTahunSasak(tahun) {
    return `${bernomor(daftar_tahunSasak, tahunJawa2noTahunJawa(tahun))} ${tahun}`;
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungHijriah(jd) {
    const h = jd2hijriahKhgt(jd);
    return h ? `${h.day} ${superscript(h.month)}${daftar_bulanHijriah[h.month] ?? h.month} ${h.year}` : "-";
}

function ujungGreg(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Kolom 2: bulan dan tahun Sasak (rentang bila bulan tampilan melintasi dua bulan)
function htmlKolomSasak(jdAwal, jdAkhir) {
    const a = jd2jawa(jdAwal), b = jd2jawa(jdAkhir);
    const bulan = x => bernomor(daftar_bulanSasak, x.bulanJawa);
    const judul = a.tahunJawa === b.tahunJawa
        ? `${rentangNilai(bulan(a), bulan(b))} ${namaTahunSasak(b.tahunJawa)}`
        : `${bulan(a)} ${namaTahunSasak(a.tahunJawa)} &ndash; ${bulan(b)} ${namaTahunSasak(b.tahunJawa)}`;
    const panjangTahun = t => `${jawa2jd(1, 1, t + 1) - jawa2jd(1, 1, t)} hari`;
    return `
        <span class="judul-sasak bold">${judul}</span><br>
        <b>tanggal:</b> ${a.tanggalJawa} &ndash; ${b.tanggalJawa};
        <b>tahun:</b> ${rentangNilai(panjangTahun(a.tahunJawa), panjangTahun(b.tahunJawa))}
    `;
}

// Kolom 3: wuku dan èṅkĕl di awal dan akhir bulan
function htmlKolomPawukon(jdAwal, jdAkhir) {
    const wuku = jd => bernomor(daftar_wukuSasak, jd2wuku(jd));
    const engkel = jd => daftar_engkelSasak[jd2ringkelWuku(jd)];
    return `
        <b>wuku:</b> ${rentangNilai(wuku(jdAwal), wuku(jdAkhir))}<br>
        <b>èṅkĕl:</b> ${rentangNilai(engkel(jdAwal), engkel(jdAkhir))}
    `;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Semua nilai yang tampil di satu sel hari. Angka besar adalah tanggal kalender
// utama; petak "lain" berisi tanggal kalender yang satunya.
function dataHari(jd, utama = "sasak") {
    const utamaGreg = utama === "gregorian";
    const g = jd2greg(jd);
    const { tanggalJawa, bulanJawa, tahunJawa } = jd2jawa(jd);
    const np = jd2np(jd);
    const w5 = np2w5(np), w7 = np2w7(np);
    const h = jd2hijriahKhgt(jd);
    return {
        num: utamaGreg ? g.day : tanggalJawa,
        ekawara: daftar_ekawaraSasak[jd2w1Jawa(jd)],      // aturan Jawa
        dwiwara: daftar_dwiwaraSasak[jd2w2Jawa(jd)],      // aturan Jawa
        triwara: daftar_triwaraSasak[jd2w3(jd)],
        caturwara: daftar_caturwaraSasak[jd2w4(jd)],
        sadwara: daftar_sadwaraSasak[np2w6(np)],
        astawara: daftar_astawaraSasak[np2w8Bali(np)],   // aturan Bali
        sangawara: daftar_sangawaraSasak[np2w9(np)],
        dasawara: daftar_dasawaraSasak[np2paarasan(np)], // rumus paarasan Jawa
        pancawara: `<b>${daftar_pancawaraSasak[w5]}</b>${subscript(neptu_pancawara[w5])}`,
        lain: utamaGreg ? `${tanggalJawa}/${bulanJawa}/${tahunJawa}` : formatGreg(g),
        hijriah: h ? formatHijri(h) : "-",
        neptu: `nĕptu ${neptu_saptawara[w7] + neptu_pancawara[w5]}`,
    };
}

// Isi satu sel: tabel 2 kolom x 8 baris; teks dipaskan oleh ui/pas-teks.js.
//   kiri : wara 1, 2, 3, 4, 6, 8, 9, 10
//   kanan: tanggal, wara 5, tanggal lain, Hijriah, nĕptu
function htmlTabelHari(f, lainTebal = true) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.ekawara)}</td>
            <td rowspan="3" class="angka-besar">${f.num}</td>
        </tr>
        <tr><td class="kolom-kiri">${p(f.dwiwara)}</td></tr>
        <tr><td class="kolom-kiri">${p(f.triwara)}</td></tr>
        <tr>
            <td class="kolom-kiri">${p(f.caturwara)}</td>
            <td>${p(f.pancawara)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sadwara)}</td>
            <td>${p(lainTebal ? `<b>${f.lain}</b>` : f.lain)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.astawara)}</td>
            <td>${p(f.hijriah)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sangawara)}</td>
            <td>${p(f.neptu)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.dasawara)}</td>
            <td></td>
        </tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "sasak") {
    return htmlTabelHari({
        num: "t", ekawara: "wara 1", dwiwara: "wara 2", triwara: "wara 3", caturwara: "wara 4",
        sadwara: "wara 6", astawara: "wara 8", sangawara: "wara 9", dasawara: "wara 10",
        pancawara: "wara 5", lain: utama === "gregorian" ? "sasak" : "grégorian",
        hijriah: "hijriah", neptu: "nĕptu",
    }, false);
}

// Kolom wuku di kiri tiap baris: nama wuku + èṅkĕl, ditulis vertikal
function htmlKolomWuku(jd) {
    const wuku = jd2wuku(jd);
    return `
            <div class="vertikal">
                <span class="fw-bold text-dark">${superscript(wuku)}${daftar_wukuSasak[wuku]}</span>
                <span class="text-muted fst-italic ms-1">${daftar_engkelSasak[jd2ringkelWuku(jd)]}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan({ tahun, utama }) {
    const awal = jawa2jd(1, 1, tahun);
    const akhir = jawa2jd(1, 1, tahun + 1) - 1;
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-sasak.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN ${namaTahunSasak(tahun).toUpperCase()}</b><br>
                <b>awal:</b> ${formatGreg(jd2greg(awal))},<br>
                <b>akhir:</b> ${formatGreg(jd2greg(akhir))},<br>
                <b>panjang:</b> ${akhir - awal + 1} hari
            </div>
        </div>`,
    ];
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom: ahad..sabtu dengan nomor dan nĕptu
function judulHariSasak() {
    return Array.from({ length: 7 }, (_, i) =>
        `${superscript(i + 1)}${daftar_hariSasak[i + 1]}${subscript(neptu_saptawara[i + 1])}`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Bulan-bulan tahun itu dengan awal Masehi dan panjangnya; yang tampil ditebalkan
function blokDaftarBulan(tahun, jdAwal, jdAkhir) {
    const blok = [`<b>bulan tahun ${namaTahunSasak(tahun)}</b>`];
    for (let b = 1; b <= 12; b++) {
        const awal = jawa2jd(1, b, tahun);
        const akhir = (b < 12 ? jawa2jd(1, b + 1, tahun) : jawa2jd(1, 1, tahun + 1)) - 1;
        const teks = `${bernomor(daftar_bulanSasak, b)}: ${formatGreg(jd2greg(awal))}, ${akhir - awal + 1} hari`;
        blok.push(awal <= jdAkhir && akhir >= jdAwal ? `<b>${teks}</b>` : teks);
    }
    return blok;
}

function renderBlokTeks(ctx) {
    const { tahun, jdAwal, jdAkhir } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran(blokDaftarBulan(tahun, jdAwal, jdAkhir));
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const tahun = jd2tahunJawa(jdAwal);
    const ctx = { utama, tahun, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    isiElemen("hijriah-range", `${ujungHijriah(jdAwal)} &ndash; ${ujungHijriah(jdAkhir)}`);
    isiElemen("greg-range", `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`);
    isiElemen("sasak-range", htmlKolomSasak(jdAwal, jdAkhir));
    isiElemen("pawukon-range", htmlKolomPawukon(jdAwal, jdAkhir));

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariSasak(),
        kolomKiri: htmlKolomWuku,
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

const TAHUN_SASAK_MIN = 1;

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    sasak: {
        nama: "Sasak",
        label: "Sasak",
        namaBulan: daftar_bulanSasak.slice(1),
        awalBulan: (bulan, tahun) => jawa2jd(1, bulan, tahun),
        jd2bulan: jd => {
            const { bulanJawa, tahunJawa } = jd2jawa(jd);
            return { bulan: bulanJawa, tahun: tahunJawa };
        },
        tahunMin: TAHUN_SASAK_MIN,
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
        // tahun Masehi penuh pertama sesudah awal tahun Sasak terkecil
        tahunMin: jd2greg(jawa2jd(1, 1, TAHUN_SASAK_MIN)).year + 1,
    },
};

pasangFormKalender({ kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.sasak.kalenderUtama" });