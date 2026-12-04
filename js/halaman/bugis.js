"use strict";

// =============================================================================
// halaman/bugis.js - penyusun halaman bugis.html (Kalender Bugis)
//
// Berkas ini hanya berisi hal yang khusus kalender Bugis. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/*       perhitungan kalender
//
// Alur: renderKalender(bulan, tahun)
//   1. tabel periode (4 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
//
// Tanggal Masehi di halaman ini selalu Gregorian (proleptik sebelum 1582),
// sama dengan dasar perhitungan kalender Bugis di sistem/bugis.js.
// =============================================================================

const gregBugis = jd => jd2greg(jd, true);


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungHijriah(jd) {
    const h = jd2hijriahKhgt(jd);
    return h ? `${h.day} ${superscript(h.month)}${daftar_bulanHijriah[h.month] ?? h.month} ${h.year}` : "-";
}

function ujungGreg(jd) {
    const g = gregBugis(jd);
    return `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

function ujungJawa(jd) {
    const { tanggalJawa, bulanJawa, tahunJawa } = jd2jawa(jd);
    return `${tanggalJawa} ${superscript(bulanJawa)}${daftar_bulanJawa[bulanJawa]} ${tahunJawa}`;
}

// Kolom 2: bulan dan tahun Bugis
function htmlKolomBugis(bulan, tahun) {
    const panjangTahun = panjangTahunBugis(tahun);
    return `
        <span class="judul-bugis bold">${bernomor(daftar_bulanBugis, bulan)} ${tahun}</span><br>
        ${panjangBulanBugis(bulan, tahun)} hari;
        tahun ${panjangTahun} hari${isKabisatBugis(tahun) ? " (kabisat)" : ""}
    `;
}

// Kolom 3: Hijriah Bugis (sipariyama): rentang tanggal, nama tahun, kurup
function htmlKolomHijriahBugis(jdAwal, jdAkhir) {
    const ujung = jd => {
        const h = jd2hijriahBugis(jd);
        return `${h.tanggalHijriahBugis} ${bernomor(daftar_bulanHijriahBugis, h.bulanHijriahBugis)} ${h.tahunHijriahBugis}`;
    };
    const tahunAwal = jd2tahunHijriahBugis(jdAwal), tahunAkhir = jd2tahunHijriahBugis(jdAkhir);
    const namaTahun = t => `${bernomor(daftar_tahunSipariyama, tahunHijriahBugis2sipariyama(t))} (${panjangTahunHijriahBugis(t)} hari)`;
    const kurup = tahunHijriahBugis2awalKurup(tahunAkhir);
    return `
        ${ujung(jdAwal)} &ndash; ${ujung(jdAkhir)}<br>
        <b>tahun:</b> ${tahunAwal === tahunAkhir ? namaTahun(tahunAkhir) : `${namaTahun(tahunAwal)} &ndash; ${namaTahun(tahunAkhir)}`}<br>
        <b>kurup:</b> ${kurup}&ndash;${kurup + 119}
    `;
}

// Kolom 5: daur bilaṅ (60 hari) di awal dan akhir bulan, dan tanggal awal tiap putaran
function htmlKolomBilang(jdAwal, jdAkhir) {
    const namaHari = jd => `${daftar_bilangDuappulo[jd2bilangDuappulo(jd)]} ${daftar_putaranBilang[jd2putaranBilang(jd)]}`;
    const awalPutaran = [];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        if (jd2bilangDuappulo(jd) === 1) awalPutaran.push(`${daftar_putaranBilang[jd2putaranBilang(jd)]} ${jd2tanggalBugis(jd)}`);
    }
    return `
        <b>bilaṅ:</b> ${namaHari(jdAwal)} &ndash; ${namaHari(jdAkhir)}<br>
        <b>poṅ:</b> ${awalPutaran.join(", ") || "-"}
    `;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Semua nilai yang tampil di satu sel hari.
function dataHari(jd) {
    const nb = jd2nb(jd);
    const d20 = nb2bilangDuappulo(nb);
    const { tanggalJawa, bulanJawa } = jd2jawa(jd);
    const hb = jd2hijriahBugis(jd);
    const h = jd2hijriahKhgt(jd);
    return {
        num: jd2tanggalBugis(jd),
        duappulo: `<b>${bernomor(daftar_bilangDuappulo, d20)}</b>`,
        putaran: daftar_putaranBilang[nb2putaranBilang(nb)],
        eppa: daftar_bilangEppa[nb2bilangEppa(nb)],
        lima: daftar_bilangLima[nb2bilangLima(nb)],
        nb: `${nb}/60`,
        tellu: nb2namaBilangTellu(nb),
        asera: nb2namaBilangAsera(nb),
        jawa: `${tanggalJawa} ${daftar_bulanJawa[bulanJawa]}`,
        pasaran: `${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]}`,
        greg: formatGreg(gregBugis(jd)),
        hijriah: h ? formatHijri(h) : "-",
        hijriahBugis: `${hb.tanggalHijriahBugis} ${daftar_bulanHijriahBugis[hb.bulanHijriahBugis]}`,
    };
}

// Isi satu sel: tabel 3 kolom x 5 baris; teks dipaskan oleh ui/pas-teks.js.
//   kiri  : siklus bilaṅ yang pendek      tengah: tanggal Bugis, Masehi, Hijriah
//   kanan : bilaṅ tĕllu, bilaṅ aséra, tanggal Jawa, hari + pasaran, tanggal Hijriah Bugis
function htmlTabelHari(f, gregTebal = true) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-tengah"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.duappulo)}</td>
            <td rowspan="3" class="angka-besar">${f.num}</td>
            <td class="kolom-kanan">${p(f.tellu)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.putaran)}</td>
            <td class="kolom-kanan">${p(f.asera)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.eppa)}</td>
            <td class="kolom-kanan">${p(f.jawa)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.lima)}</td>
            <td>${p(gregTebal ? `<b>${f.greg}</b>` : f.greg)}</td>
            <td class="kolom-kanan">${p(f.pasaran)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.nb)}</td>
            <td>${p(f.hijriah)}</td>
            <td class="kolom-kanan">${p(f.hijriahBugis)}</td>
        </tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda() {
    return htmlTabelHari({
        duappulo: "bilaṅ duappulo", putaran: "putaran", eppa: "bilaṅ ĕppa", lima: "bilaṅ lima",
        nb: "daur 60", num: "t", tellu: "bilaṅ tĕllu", asera: "bilaṅ aséra",
        jawa: "taṅgal Jawa", pasaran: "dinå pasaran", greg: "grégorian", hijriah: "hijriah", hijriahBugis: "hijriah Bugis",
    }, false);
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan({ tahun }) {
    const awalTahun = bugis2jd(1, 1, tahun);
    const akhirTahun = bugis2jd(1, 1, tahun + 1) - 1;
    return [
        `<div class="text-center w-100">
            <img src="assets/Marshall_JawaMataramanWeb.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN BUGIS ${tahun}</b><br>
                <b>awal:</b> ${formatGreg(gregBugis(awalTahun))},<br>
                <b>akhir:</b> ${formatGreg(gregBugis(akhirTahun))},<br>
                <b>panjang:</b> ${panjangTahunBugis(tahun)} hari${isKabisatBugis(tahun) ? " (kabisat)" : ""},<br>
                <b>angka tahun:</b> Masehi &minus; ${BUGIS_SELISIH_TAHUN}
                sejak 1 sarawanai
            </div>
        </div>`,
    ];
}

function htmlSelHari(jd) {
    return htmlTabelHari(dataHari(jd));
}

// Judul kolom Ahad..Sabtu
function judulHariBugis() {
    return Array.from({ length: 7 }, (_, i) => `${superscript(i + 1)}${daftar_hariPekanBugis[i + 1]}`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Dua belas bulan dalam tahun ini beserta awal Masehi dan panjangnya
// (satu blok per bulan supaya bisa mengalir ke semua kolom)
function blokDaftarBulan(tahun, bulanAktif) {
    const blok = [`<b>bilaṅ tauṅ ${tahun}</b>`];
    for (let b = 1; b <= 12; b++) {
        const teks = `${bernomor(daftar_bulanBugis, b)}: ${formatGreg(gregBugis(bugis2jd(1, b, tahun)))}, ${panjangBulanBugis(b, tahun)} hari`;
        blok.push(b === bulanAktif ? `<b>${teks}</b>` : teks);
    }
    return blok;
}

// Tanggal awal tiap putaran bilaṅ yang jatuh di bulan ini
function blokPutaranBulan(jdAwal, jdAkhir) {
    const blok = [`<b>awal putaran bilaṅ</b>`];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        if (jd2bilangDuappulo(jd) !== 1) continue;
        blok.push(`poṅ ${daftar_putaranBilang[jd2putaranBilang(jd)]}: ${jd2tanggalBugis(jd)} ${daftar_bulanBugis[jd2bulanBugis(jd)]}
            (${formatGreg(gregBugis(jd))})`);
    }
    return blok;
}

function renderBlokTeks(ctx) {
    const { bulan, tahun, jdAwal, jdAkhir } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran([
        ...blokDaftarBulan(tahun, bulan),
        ...blokPutaranBulan(jdAwal, jdAkhir),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender(bulan, tahun) {
    const jdAwal = bugis2jd(1, bulan, tahun);
    const jumlahHari = panjangBulanBugis(bulan, tahun);
    const jdAkhir = jdAwal + jumlahHari - 1;
    const ctx = { bulan, tahun, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    isiElemen("hijriah-range", `${ujungHijriah(jdAwal)} &ndash; ${ujungHijriah(jdAkhir)}`);
    isiElemen("greg-range", `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`);
    isiElemen("bugis-range", htmlKolomBugis(bulan, tahun));
    isiElemen("hijriah-bugis-range", htmlKolomHijriahBugis(jdAwal, jdAkhir));
    isiElemen("jawa-range", `${ujungJawa(jdAwal)} &ndash; ${ujungJawa(jdAkhir)}`);
    isiElemen("bilang-range", htmlKolomBilang(jdAwal, jdAkhir));

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariBugis(),
        htmlSel: htmlSelHari,
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

// Bulan Bugis yang sedang berjalan (menurut tanggal sipil di komputer pengguna)
function bulanBugisHariIni() {
    const { bulanBugis, tahunBugis } = jd2bugis(jdHariIni());
    return { bulan: bulanBugis, tahun: tahunBugis };
}

const TAHUN_BUGIS_MIN = 1;

pasangFormBulan({ render: renderKalender, awal: bulanBugisHariIni, tahunMin: TAHUN_BUGIS_MIN });
