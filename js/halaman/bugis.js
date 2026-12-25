"use strict";

// =============================================================================
// halaman/bugis.js - penyusun halaman bugis.html (Kalender Bugis)
//
// Berkas ini hanya berisi hal yang khusus kalender Bugis. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/*       perhitungan kalender
//
// Kalender utama (dasar grid) dapat dipilih: Bugis atau Gregorian
// (KALENDER_UTAMA di akhir berkas).
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (5 kolom di atas)   -> htmlKolom*()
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

// Kolom 2: bulan dan tahun Bugis (sebagai rentang bila bulan tampilan melintasi
// dua bulan Bugis, yaitu saat kalender utamanya Gregorian)
function htmlKolomBugis(jdAwal, jdAkhir) {
    const a = jd2bugis(jdAwal), b = jd2bugis(jdAkhir);
    const bulan = x => bernomor(daftar_bulanBugis, x.bulanBugis);
    const panjangTahun = t => `${panjangTahunBugis(t)} hari${isKabisatBugis(t) ? " (kabisat)" : ""}`;

    if (a.bulanBugis === b.bulanBugis && a.tahunBugis === b.tahunBugis) {
        return `
        <span class="judul-bugis bold">${bulan(a)} ${a.tahunBugis}</span><br>
        ${panjangBulanBugis(a.bulanBugis, a.tahunBugis)} hari;
        tahun ${panjangTahun(a.tahunBugis)}
    `;
    }
    const judul = a.tahunBugis === b.tahunBugis
        ? `${bulan(a)} &ndash; ${bulan(b)} ${a.tahunBugis}`
        : `${bulan(a)} ${a.tahunBugis} &ndash; ${bulan(b)} ${b.tahunBugis}`;
    const tahun = a.tahunBugis === b.tahunBugis
        ? `tahun ${panjangTahun(a.tahunBugis)}`
        : `tahun ${a.tahunBugis}: ${panjangTahun(a.tahunBugis)}; ${b.tahunBugis}: ${panjangTahun(b.tahunBugis)}`;
    return `
        <span class="judul-bugis bold">${judul}</span><br>
        ${tahun}
    `;
}

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

// Kolom 3: Hijriah Bugis (sipariyama): rentang tanggal, nama tahun, taqwīm
function htmlKolomHijriahBugis(jdAwal, jdAkhir) {
    const ujung = jd => {
        const h = jd2hijriahBugis(jd);
        return `${h.tanggalHijriahBugis} ${bernomor(daftar_bulanHijriahBugis, h.bulanHijriahBugis)} ${h.tahunHijriahBugis}`;
    };
    const namaTahun = jd => {
        const t = jd2tahunHijriahBugis(jd);
        return `${bernomor(daftar_tahunSipariyama, tahunHijriahBugis2sipariyama(t))} (${panjangTahunHijriahBugis(t)} hari)`;
    };
    const taqwim = jd => {
        const no = jd2taqwimHijriahBugis(jd);
        return daftar_taqwimHijriahBugis[no] || `taqwīm ${daftar_hariPekanBugis[no]}`;
    };
    return `
        ${ujung(jdAwal)} &ndash; ${ujung(jdAkhir)}<br>
        <b>tahun:</b> ${rentangNilai(namaTahun(jdAwal), namaTahun(jdAkhir))}<br>
        <b>taqwīm:</b> ${rentangNilai(taqwim(jdAwal), taqwim(jdAkhir))}
    `;
}

// Kolom 4: Jawa Mataraman: rentang tanggal, nama tahun, kurup
function htmlKolomJawa(jdAwal, jdAkhir) {
    const namaTahun = jd => {
        const t = jd2tahunJawa(jd);
        return `${bernomor(daftar_tahunJawa, tahunJawa2noTahunJawa(t))} (${jawa2jd(1, 1, t + 1) - jawa2jd(1, 1, t)} hari)`;
    };
    const kurup = jd => {
        const { w7, w5 } = jd2kurupJawa(jd);
        return `alip ${daftar_saptawara_kurup_lengkap[w7]} ${daftar_pancawara[w5]}
            (a${daftar_saptawara_kurup[w7]}${daftar_pancawara_kurup[w5]})`;
    };
    return `
        ${ujungJawa(jdAwal)} &ndash; ${ujungJawa(jdAkhir)}<br>
        <b>tahun:</b> ${rentangNilai(namaTahun(jdAwal), namaTahun(jdAkhir))}<br>
        <b>kurup:</b> ${rentangNilai(kurup(jdAwal), kurup(jdAkhir))}
    `;
}

// Kolom 5: daur bilaṅ (60 hari) di awal dan akhir bulan, dan tanggal awal tiap
// putaran (tanggal menurut kalender utama)
function htmlKolomBilang(jdAwal, jdAkhir, utama) {
    const tanggal = jd => utama === "gregorian" ? gregBugis(jd).day : jd2tanggalBugis(jd);
    const namaHari = jd => `${daftar_bilangDuappulo[jd2bilangDuappulo(jd)]} ${daftar_putaranBilang[jd2putaranBilang(jd)]}`;
    const awalPutaran = [];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        if (jd2bilangDuappulo(jd) === 1) awalPutaran.push(`${daftar_putaranBilang[jd2putaranBilang(jd)]} ${tanggal(jd)}`);
    }
    return `
        <b>bilaṅ:</b> ${namaHari(jdAwal)} &ndash; ${namaHari(jdAkhir)}<br>
        <b>poṅ:</b> ${awalPutaran.join(", ") || "-"}
    `;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Semua nilai yang tampil di satu sel hari. Angka besar adalah tanggal kalender
// utama; petak "lain" berisi tanggal kalender yang satunya (Gregorian atau Bugis).
function dataHari(jd, utama = "bugis") {
    const utamaGreg = utama === "gregorian";
    const g = gregBugis(jd);
    const bugis = jd2bugis(jd);
    const nb = jd2nb(jd);
    const d20 = nb2bilangDuappulo(nb);
    const { tanggalJawa, bulanJawa } = jd2jawa(jd);
    const hb = jd2hijriahBugis(jd);
    const h = jd2hijriahKhgt(jd);
    return {
        num: utamaGreg ? g.day : bugis.tanggalBugis,
        duappulo: `<b>${bernomor(daftar_bilangDuappulo, d20)}</b>`,
        putaran: daftar_putaranBilang[nb2putaranBilang(nb)],
        eppa: daftar_bilangEppa[nb2bilangEppa(nb)],
        lima: daftar_bilangLima[nb2bilangLima(nb)],
        nb: `${nb}/60`,
        tellu: nb2namaBilangTellu(nb),
        asera: nb2namaBilangAsera(nb),
        jawa: `${tanggalJawa} ${daftar_bulanJawa[bulanJawa]}`,
        pasaran: `${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]}`,
        lain: utamaGreg ? `${bugis.tanggalBugis}/${bugis.bulanBugis}/${bugis.tahunBugis}` : formatGreg(g),
        hijriah: h ? formatHijri(h) : "-",
        hijriahBugis: `${hb.tanggalHijriahBugis} ${daftar_bulanHijriahBugis[hb.bulanHijriahBugis]}`,
    };
}

// Isi satu sel: tabel 3 kolom x 5 baris; teks dipaskan oleh ui/pas-teks.js.
//   kiri  : siklus bilaṅ yang pendek      tengah: tanggal utama, tanggal lain, Hijriah
//   kanan : bilaṅ tĕllu, bilaṅ aséra, tanggal Jawa, hari + pasaran, tanggal Hijriah Bugis
function htmlTabelHari(f, lainTebal = true) {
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
            <td>${p(lainTebal ? `<b>${f.lain}</b>` : f.lain)}</td>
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
function htmlLegenda(utama = "bugis") {
    return htmlTabelHari({
        duappulo: "bilaṅ duappulo", putaran: "putaran", eppa: "bilaṅ ĕppa", lima: "bilaṅ lima",
        nb: "daur 60", num: "t", tellu: "bilaṅ tĕllu", asera: "bilaṅ aséra",
        jawa: "taṅgal Jawa", pasaran: "dinå pasaran", lain: utama === "gregorian" ? "bugis" : "grégorian", hijriah: "hijriah", hijriahBugis: "hijriah Bugis",
    }, false);
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan({ tahun, utama }) {
    const awalTahun = bugis2jd(1, 1, tahun);
    const akhirTahun = bugis2jd(1, 1, tahun + 1) - 1;
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-bugis.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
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

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom Ahad..Sabtu
function judulHariBugis() {
    return Array.from({ length: 7 }, (_, i) => `${superscript(i + 1)}${daftar_hariPekanBugis[i + 1]}`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Dua belas bulan dalam tahun ini beserta awal Masehi dan panjangnya; bulan
// yang tampil di grid (bulanAktif: daftar nomor) ditebalkan.
// (satu blok per bulan supaya bisa mengalir ke semua kolom)
function blokDaftarBulan(tahun, bulanAktif) {
    const blok = [`<b>bilaṅ tauṅ ${tahun}</b>`];
    for (let b = 1; b <= 12; b++) {
        const teks = `${bernomor(daftar_bulanBugis, b)}: ${formatGreg(gregBugis(bugis2jd(1, b, tahun)))}, ${panjangBulanBugis(b, tahun)} hari`;
        blok.push(bulanAktif.includes(b) ? `<b>${teks}</b>` : teks);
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
    const { bulanAktif, tahun, jdAwal, jdAkhir } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran([
        ...blokDaftarBulan(tahun, bulanAktif),
        ...blokPutaranBulan(jdAwal, jdAkhir),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const tahun = jd2tahunBugis(jdAwal);
    // bulan-bulan Bugis tahun itu yang tampil di grid
    const bulanAktif = [];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const b = jd2bugis(jd);
        if (b.tahunBugis === tahun && !bulanAktif.includes(b.bulanBugis)) bulanAktif.push(b.bulanBugis);
    }
    const ctx = { utama, tahun, bulanAktif, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js)
    isiTabelPeriodeUtama({
        utama, rumah: "bugis",
        keping: {
            hijriah: { judul: "Kalender Hijriah", isi: `${ujungHijriah(jdAwal)} &ndash; ${ujungHijriah(jdAkhir)}` },
            gregorian: { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                         ringkas: ringkasGregorian(jdAwal, jdAkhir, daftar_bulanGreg, gregBugis) },
            bugis: kepingDariJudul("Kalender Bugis", htmlKolomBugis(jdAwal, jdAkhir)),
            hijriahBugis: { judul: "Kalender Hijriah Bugis", isi: htmlKolomHijriahBugis(jdAwal, jdAkhir) },
            jawa: { judul: "Kalender Jawa Mataraman", isi: htmlKolomJawa(jdAwal, jdAkhir) },
            bilang: { html: htmlKolomBilang(jdAwal, jdAkhir, utama) },
        },
        sel: { "periode-kiri": ["hijriah", "gregorian"], "periode-utama": ["bugis"], "periode-hijriah-bugis": ["hijriahBugis"],
               "periode-jawa": ["jawa"], "bilang-range": ["bilang"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariBugis(),
        // kolom kiri: pekan ke-n dalam tahun kalender utama
        kolomKiri: jd => `<div class="vertikal">${htmlPekanUtama(jd, utama)}</div>`,
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

const TAHUN_BUGIS_MIN = 1;

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    bugis: {
        nama: "Bugis",
        label: "Bugis",
        namaBulan: daftar_bulanBugis.slice(1),
        awalBulan: (bulan, tahun) => bugis2jd(1, bulan, tahun),
        jd2bulan: jd => {
            const { bulanBugis, tahunBugis } = jd2bugis(jd);
            return { bulan: bulanBugis, tahun: tahunBugis };
        },
        tahunMin: TAHUN_BUGIS_MIN,
    },
    gregorian: {
        nama: "Gregorian",
        label: "Gregorian",
        namaBulan: daftar_bulanGreg.slice(1),
        awalBulan: (bulan, tahun) => greg2JD(tahun, bulan, 1),   // proleptik, seperti seluruh halaman ini
        jd2bulan: jd => {
            const g = gregBugis(jd);
            return { bulan: g.month, tahun: g.year };
        },
        // tahun Gregorian penuh pertama sesudah awal tahun Bugis terkecil
        tahunMin: gregBugis(bugis2jd(1, 1, TAHUN_BUGIS_MIN)).year + 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.bugis.kalenderUtama",
    cetakHarian: () => ADAPTOR_BUGIS,   // kalender sobek dan almanak (halaman/bugis-harian.js)
});