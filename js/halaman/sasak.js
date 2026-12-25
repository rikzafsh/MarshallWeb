"use strict";

// =============================================================================
// halaman/sasak.js - penyusun halaman sasak.html (Kalender Sasak)
//
// Kalender Rowot Sasak (sistem/sasak.js): tanggal berangka tahun Hijriah dengan
// susunan kalender Jawa Mataraman (windon 8 tahun), ngandaṅ rowot, dan mangsĕ.
// Wuku dan wara memakai pawukon (sistem/pawukon.js): wara 1 dan 2 aturan Jawa,
// wara 10 rumus paarasan, wara lain sementara aturan Bali (lihat dataHari).
//
// Kalender utama (dasar grid) dapat dipilih: Sasak atau Gregorian
// (KALENDER_UTAMA di akhir berkas). Gregorian di halaman ini adalah tanggal
// Masehi sejarah: Julian sebelum 15-10-1582.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (4 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

// Tahun Sasak: nama windon dan angka tahun Hijriah, mis. "⁶bé 1448"
function namaTahunSasak(tahun) {
    return `${bernomor(daftar_tahunSasak, tahunSasak2windon(tahun))} ${tahun}`;
}

// Mangsĕ dengan harinya, mis. "pituq 36"
function teksMangse(m) {
    return `${daftar_mangseSasak[m.mangse]} ${m.hariMangse}`;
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
    const a = jd2sasak(jdAwal), b = jd2sasak(jdAkhir);
    const bulan = x => bernomor(daftar_bulanSasak, x.bulanSasak);
    const judul = a.tahunSasak === b.tahunSasak
        ? `${rentangNilai(bulan(a), bulan(b))} ${namaTahunSasak(b.tahunSasak)}`
        : `${bulan(a)} ${namaTahunSasak(a.tahunSasak)} &ndash; ${bulan(b)} ${namaTahunSasak(b.tahunSasak)}`;
    const panjangTahun = t => `${panjangTahunSasak(t)} hari`;
    return `
        <span class="judul-sasak bold">${judul}</span><br>
        <b>tanggal:</b> ${a.tanggalSasak} &ndash; ${b.tanggalSasak};
        <b>tahun:</b> ${rentangNilai(panjangTahun(a.tahunSasak), panjangTahun(b.tahunSasak))}
    `;
}

// Ngandaṅ rowot: tanggal Sasak dan Masehi, dengan peringatan bila di luar pola
function teksNgandang(n) {
    const peringatan = n.sesuaiPola ? "" : ` <i class="text-danger">(di luar jangkauan pola)</i>`;
    return `${n.tanggalSasak} ${daftar_bulanSasak[n.bulanSasak]} ${n.tahunSasak}
        (${formatGreg(jd2greg(n.jd))})${peringatan}`;
}

// Kolom 3: tahun rowot, ngandaṅ, mangsĕ dan musim di awal dan akhir bulan
function htmlKolomRowot(jdAwal, jdAkhir) {
    const a = jd2mangseSasak(jdAwal), b = jd2mangseSasak(jdAkhir);
    const tahunRowot = m => `${daftar_tahunSasak[tahunSasak2windon(m.ngandang.tahunSasak)]} ${m.tahunRowot}`;
    return `
        <b>tahun rowot:</b> ${rentangNilai(tahunRowot(a), tahunRowot(b))}<br>
        <b>ngandaṅ:</b> ${rentangNilai(teksNgandang(a.ngandang), teksNgandang(b.ngandang))}<br>
        <b>mangsĕ:</b> ${teksMangse(a)} &ndash; ${teksMangse(b)}<br>
        <b>musim:</b> ${rentangNilai(daftar_musimSasak[a.musim], daftar_musimSasak[b.musim])}
    `;
}

// Kolom 4: wuku dan èṅkĕl di awal dan akhir bulan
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
    const { tanggalSasak, bulanSasak, tahunSasak } = jd2sasak(jd);
    const np = jd2np(jd);
    const w5 = np2w5(np), w7 = np2w7(np);
    const h = jd2hijriahKhgt(jd);
    return {
        num: utamaGreg ? g.day : tanggalSasak,
        ekawara: daftar_ekawaraSasak[jd2w1Jawa(jd)],      // aturan Jawa
        dwiwara: daftar_dwiwaraSasak[jd2w2Jawa(jd)],      // aturan Jawa
        triwara: daftar_triwaraSasak[jd2w3(jd)],
        caturwara: daftar_caturwaraSasak[jd2w4(jd)],
        sadwara: daftar_sadwaraSasak[np2w6(np)],
        astawara: daftar_astawaraSasak[np2w8Bali(np)],   // aturan Bali
        sangawara: daftar_sangawaraSasak[np2w9(np)],
        dasawara: daftar_dasawaraSasak[np2paarasan(np)], // rumus paarasan Jawa
        pancawara: `<b>${daftar_pancawaraSasak[w5]}</b>${subscript(neptu_pancawara[w5])}`,
        lain: utamaGreg ? `${tanggalSasak}/${bulanSasak}/${tahunSasak}` : formatGreg(g),
        hijriah: h ? formatHijri(h) : "-",
        neptu: `nĕptu ${neptu_saptawara[w7] + neptu_pancawara[w5]}`,
        mangse: teksMangse(jd2mangseSasak(jd)),
    };
}

// Isi satu sel: tabel 2 kolom x 8 baris; teks dipaskan oleh ui/pas-teks.js.
//   kiri : wara 1, 2, 3, 4, 6, 8, 9, 10
//   kanan: tanggal, wara 5, tanggal lain, Hijriah, nĕptu, mangsĕ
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
            <td>${p(f.mangse)}</td>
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
        hijriah: "hijriah", neptu: "nĕptu", mangse: "mangsĕ",
    }, false);
}

// Kolom wuku di kiri tiap baris: nama wuku + èṅkĕl, ditulis vertikal
function htmlKolomWuku(jd, utama) {
    const wuku = jd2wuku(jd);
    return `
            <div class="vertikal">
                ${htmlPekanUtama(jd, utama)}
                <span class="fw-bold text-dark">${superscript(wuku)}${daftar_wukuSasak[wuku]}</span>
                <span class="text-muted fst-italic ms-1">${daftar_engkelSasak[jd2ringkelWuku(jd)]}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan({ tahun, utama }) {
    const awal = sasak2jd(1, 1, tahun);
    const akhir = sasak2jd(1, 1, tahun + 1) - 1;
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
        const awal = sasak2jd(1, b, tahun);
        const panjang = panjangBulanSasak(b, tahun);
        const teks = `${bernomor(daftar_bulanSasak, b)}: ${formatGreg(jd2greg(awal))}, ${panjang} hari`;
        blok.push(awal <= jdAkhir && awal + panjang - 1 >= jdAwal ? `<b>${teks}</b>` : teks);
    }
    return blok;
}

// Mangsĕ satu tahun rowot (dari ngandaṅ sebelum atau pada jdAwal) dengan awal,
// umur, musim, dan tandanya; mangsĕ yang tampil di grid ditebalkan
function blokMangse(jdAwal, jdAkhir) {
    const m = jd2mangseSasak(jdAwal);
    const blok = [`<b>mangsĕ tahun rowot ${m.tahunRowot}</b>, ngandaṅ ${teksNgandang(m.ngandang)}`];
    let awal = m.ngandang.jd;
    for (let i = 1; i <= 12; i++) {
        const umur = i < 12 ? umur_mangseSasak[i] : m.jdNgandangBerikut - awal;
        const musim = daftar_musimSasak[i >= SASAK_KETAUN_MULAI.buku ? 2 : 1];
        const teks = `${bernomor(daftar_mangseSasak, i)}: ${formatGreg(jd2greg(awal))}, ${umur} hari, ${musim};
            ${daftar_tandaMangseSasak[i]}`;
        blok.push(awal <= jdAkhir && awal + umur - 1 >= jdAwal ? `<b>${teks}</b>` : teks);
        awal += umur;
    }
    return blok;
}

function renderBlokTeks(ctx) {
    const { tahun, jdAwal, jdAkhir } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran([
        ...blokDaftarBulan(tahun, jdAwal, jdAkhir),
        ...blokMangse(jdAwal, jdAkhir),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const tahun = jd2tahunSasak(jdAwal);
    const ctx = { utama, tahun, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js)
    isiTabelPeriodeUtama({
        utama, rumah: "sasak",
        keping: {
            hijriah: { judul: "Kalender Hijriah", isi: `${ujungHijriah(jdAwal)} &ndash; ${ujungHijriah(jdAkhir)}` },
            gregorian: { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                          ringkas: ringkasGregorian(jdAwal, jdAkhir, daftar_bulanGreg) },
            sasak: kepingDariJudul("Kalender Sasak", htmlKolomSasak(jdAwal, jdAkhir)),
            rowot: { html: htmlKolomRowot(jdAwal, jdAkhir) },
            pawukon: { html: htmlKolomPawukon(jdAwal, jdAkhir) },
        },
        sel: { "periode-kiri": ["hijriah", "gregorian"], "periode-utama": ["sasak"], "rowot-range": ["rowot"], "pawukon-range": ["pawukon"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariSasak(),
        kolomKiri: jd => htmlKolomWuku(jd, utama),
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
        awalBulan: (bulan, tahun) => sasak2jd(1, bulan, tahun),
        jd2bulan: jd => {
            const { bulanSasak, tahunSasak } = jd2sasak(jd);
            return { bulan: bulanSasak, tahun: tahunSasak };
        },
        tahunMin: TAHUN_SASAK_MIN,
        // windon: 8 tahun, alif sampai jumahir (cetak per windu, ui/halaman.js)
        windu: tahun => {
            const awal = tahun - tahunSasak2windon(tahun) + 1;
            return { awal, akhir: awal + 7 };
        },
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
        tahunMin: jd2greg(sasak2jd(1, 1, TAHUN_SASAK_MIN)).year + 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.sasak.kalenderUtama",
    cetakHarian: () => ADAPTOR_SASAK,   // kalender sobek dan almanak (halaman/sasak-harian.js)
});