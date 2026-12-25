"use strict";

// =============================================================================
// halaman/jawa-kuno.js - penyusun halaman jawa-kuno.html (Kalender Jawa Kuno)
//
// Berkas ini hanya berisi hal yang khusus kalender Jawa Kuno. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/*       perhitungan kalender
//
// Perhitungan: sistem/jyotisa.js (bulan amānta, tahun Šaka, pañcāṅga saat
// Matahari terbit) di atas sistem/astronomi.js, dan pawukon (sistem/pawukon.js).
// Lokasi pengamat menentukan saat terbit; dapat diubah lewat tombol "Lokasi"
// dan disimpan di peramban.
//
// Kalender utama (dasar grid) dapat dipilih: Jawa Kuno (satu bulan amānta,
// termasuk adhika) atau Gregorian (KALENDER_UTAMA di akhir berkas). Gregorian
// di halaman ini adalah tanggal Masehi sejarah: Julian sebelum 15-10-1582.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (4 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. tabel rāšī-lagna dan muhūr̀tta     -> renderTabelJyotisa()
// =============================================================================

// ----------------------------------------------------------------------------
// LOKASI PENGAMAT
// ----------------------------------------------------------------------------

const KUNCI_LOKASI = "marshall.jawaKuno.lokasi";

function bacaLokasi() {
    try {
        const l = JSON.parse(localStorage.getItem(KUNCI_LOKASI));
        if (l && [l.lintang, l.bujur, l.elevasi, l.zona].every(Number.isFinite)) return l;
    } catch { /* pakai bawaan */ }
    return { ...LOKASI_BAWAAN };
}

function simpanLokasi(l) {
    try { localStorage.setItem(KUNCI_LOKASI, JSON.stringify(l)); } catch { /* abaikan */ }
}

let lokasi = bacaLokasi();

// Panel lokasi: isi, simpan, kembali ke bawaan; menggambar ulang lewat form utama
function pasangPanelLokasi() {
    const panel = document.getElementById("panel-lokasi");
    const tombol = document.getElementById("tombol-lokasi");
    const form = document.getElementById("form-lokasi");
    const isian = { nama: "lokasi-nama", lintang: "lokasi-lintang", bujur: "lokasi-bujur",
                    elevasi: "lokasi-elevasi", zona: "lokasi-zona" };
    const el = k => document.getElementById(isian[k]);
    const isi = l => Object.keys(isian).forEach(k => { el(k).value = l[k]; });
    const gambarUlang = () => document.getElementById("form-filter").requestSubmit();
    const tulisTombol = () => { tombol.textContent = `Lokasi: ${lokasi.nama || "tanpa nama"}`; };

    tombol.addEventListener("click", () => {
        panel.hidden = !panel.hidden;
        tombol.setAttribute("aria-expanded", String(!panel.hidden));
        if (!panel.hidden) isi(lokasi);
    });
    form.addEventListener("submit", e => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        lokasi = { nama: el("nama").value.trim(), lintang: Number(el("lintang").value), bujur: Number(el("bujur").value),
                   elevasi: Number(el("elevasi").value), zona: Number(el("zona").value) };
        simpanLokasi(lokasi);
        tulisTombol();
        gambarUlang();
    });
    document.getElementById("lokasi-bawaan").addEventListener("click", () => {
        lokasi = { ...LOKASI_BAWAAN };
        simpanLokasi(lokasi);
        isi(lokasi);
        tulisTombol();
        gambarUlang();
    });
    tulisTombol();
}

document.addEventListener("DOMContentLoaded", pasangPanelLokasi);


// ----------------------------------------------------------------------------
// PEMBANTU NAMA
// ----------------------------------------------------------------------------

// Bulan tambahan: bulan yang pertama (adhika) bernama biasa, bulan kedua dengan
// nama yang sama diberi awalan "punaḥ"; nomornya tetap nomor bulan, dengan kode
// a dan b: ³ᵃjỿéṣṭa, ³ᵇpunaḥ jỿéṣṭa. Bulan kṣaya membawa dua nama.
// (nama kedua adalah bulan yang terlewat)
// b: bulan dari jd2bulanJawaKuno (memuat tahunSaka) atau dari bulanTahunSakaJawaKuno
// (tahunSaka diberikan sebagai argumen kedua)
const _berpasanganAdhika = (b, tahunSaka = b.tahunSaka) => !b.adhika
    && bulanTahunSakaJawaKuno(tahunSaka, lokasi).some(x => x.adhika && x.bulan === b.bulan);

function namaBulanJawaKuno(b, tahunSaka = b.tahunSaka) {
    if (b.ksaya) return `${daftar_bulanJawaKuno[b.bulan]}-${daftar_bulanJawaKuno[b.bulanHilang]} (kṣaya)`;
    return `${_berpasanganAdhika(b, tahunSaka) ? "punaḥ " : ""}${daftar_bulanJawaKuno[b.bulan]}`;
}

// Nomor bulan (superskrip) dengan kode a/b untuk pasangan bulan tambahan
function nomorBulanJawaKuno(b, tahunSaka = b.tahunSaka) {
    const kode = b.adhika ? "\u1D43" : _berpasanganAdhika(b, tahunSaka) ? "\u1D47" : "";
    return `${superscript(b.bulan)}${kode}`;
}

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

// Jam setempat hh:mm
function teksJam(jdUT) {
    const jam = jd2jamLokal(jdUT, lokasi);
    const menit = Math.round(jam * 60);
    return `${pad2(Math.floor(menit / 60) % 24)}:${pad2(menit % 60)}`;
}

// Nama wara dengan suku kata pertamanya ditebalkan
function tebalSukuAwal(nama, suku) {
    return suku && nama.startsWith(suku) ? `<b>${suku}</b>${nama.slice(suku.length)}` : nama;
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungGreg(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Kolom 2: bulan dan tahun Šaka (rentang bila bulan tampilan melintasi dua bulan)
function htmlKolomJawaKuno(jdAwal, jdAkhir) {
    const a = jd2bulanJawaKuno(jdAwal, lokasi), b = jd2bulanJawaKuno(jdAkhir, lokasi);
    const bulan = x => `${nomorBulanJawaKuno(x)}${namaBulanJawaKuno(x)}`;
    const judul = a.tahunSaka === b.tahunSaka
        ? `${rentangNilai(bulan(a), bulan(b))} ${b.tahunSaka}`
        : `${bulan(a)} ${a.tahunSaka} &ndash; ${bulan(b)} ${b.tahunSaka}`;
    const ea = tahunSaka2eraJawaKuno(a.tahunSaka), eb = tahunSaka2eraJawaKuno(b.tahunSaka);
    const era = ["sanjaya", "wikrama", "kaliyuga"]
        .map(k => `<b>${nama_eraJawaKuno[k]}:</b> ${rentangNilai(ea[k], eb[k])}`).join("; ");
    return `
        <span class="judul-jawa-kuno bold">${judul}</span><br>
        ${era}
    `;
}

// Kolom 3: par̀wwéṣa astronomis (par̀wwa dari pūrṇimā gerhana ke pūrṇimā gerhana),
// r̥̈tu, äyana, dan saŋkꭉānti pada bulan tampilan, masing-masing satu baris:
//   "<b>par̀wwéṣa:</b> ⁶ägni" atau, bila berganti, "⁷yama (17/8/2027 14:29) → ¹bꭉahmā"
function htmlKolomParwesa(jdAwal, jdAkhir) {
    const mulai = jdTengahMalamUT(jdAwal, lokasi), selesai = jdTengahMalamUT(jdAkhir + 1, lokasi);
    const baris = (label, teks) => `<b>${label}:</b> ${teks}`;

    const parwa = [];
    for (let p = jd2parwaAstronomis(mulai); p.jdAwal < selesai; p = parwaAstronomis(p.parwa + 1)) {
        const nama = bernomor(daftar_parwesa, p.parwesa);
        parwa.push(p.jdAkhir < selesai ? `${nama} (${saatLokal(p.jdAkhir)})` : nama);
    }

    // saŋkꭉānti dan äyana: keadaan di awal bulan, lalu tiap pergantian
    const rasi = r => `${simbol_rasi[r]} ${bernomor(daftar_rasi, r)}`;     // "♐︎ ⁹đanuḥ"
    const sankranti = saatSankranti(mulai, selesai);
    const teksRasi = [rasi(jd2rasiMatahari(mulai))];
    sankranti.forEach(x => teksRasi.push(`(${saatLokal(x.jdUT)}) &rarr; ${rasi(x.rasi)}`));
    let ayana = rasi2ayana(jd2rasiMatahari(mulai));
    const teksAyana = [daftar_ayana[ayana]];
    for (const x of sankranti) {
        if (rasi2ayana(x.rasi) === ayana) continue;
        ayana = rasi2ayana(x.rasi);
        teksAyana.push(`(${saatLokal(x.jdUT)}) &rarr; ${daftar_ayana[ayana]}`);
    }

    return [
        baris(daftar_parwesa[0], parwa.join(" &rarr; ")),
        htmlRtu(jdAwal, jdAkhir),
        baris(daftar_ayana[0], teksAyana.join(" ")),
        baris(nama_sankranti, teksRasi.join(" ")),
    ].join("<br>");
}

// R̥̈tu bulan-bulan amānta pada bulan tampilan (bulan kṣaya membawa r̥̈tu bulan
// yang hilang juga): "<b>r̥̈tu:</b> šarad" atau "šarad → hemanta"
function htmlRtu(jdAwal, jdAkhir) {
    const rtu = [];
    const tambah = b => { const r = bulanJawaKuno2rtu(b); if (rtu[rtu.length - 1] !== r) rtu.push(r); };
    for (const x of [jd2bulanJawaKuno(jdAwal, lokasi), jd2bulanJawaKuno(jdAkhir, lokasi)]) {
        tambah(x.bulan);
        if (x.bulanHilang) tambah(x.bulanHilang);
    }
    return `<b>${daftar_rtu[0]}:</b> ${rtu.map(r => daftar_rtu[r]).join(" &rarr; ")}`;
}

// Tanggal dan jam setempat sebuah saat: "17/8/2027 14:29"
function saatLokal(jdUT) {
    const g = jd2greg(jdUT2tanggal(jdUT, lokasi));
    return `${g.day}/${g.month}/${g.year} ${teksJam(jdUT)}`;
}

// Gerhana Bulan dan Matahari yang puncaknya jatuh pada bulan tampilan, berurutan:
//   "candꭉa gꭉahaṇa (penumbra) 17/8/2027 14:14 (magnitudo 0,54)"
// Magnitudo gerhana Bulan: umbra, atau penumbra bila gerhana penumbra; gerhana
// Matahari hanya untuk gerhana sebagian. Gerhana Matahari bersifat geosentris
// (terjadi di suatu tempat di Bumi, belum tentu tampak dari lokasi).
function daftarGerhana(jdAwal, jdAkhir) {
    const mulai = jdTengahMalamUT(jdAwal, lokasi), selesai = jdTengahMalamUT(jdAkhir + 1, lokasi);
    const hasil = [];
    for (let k = jd2nomorBulanBaru(mulai) - 1; k <= jd2nomorBulanBaru(selesai) + 1; k++) {
        const m = gerhanaMatahari(k), b = gerhanaBulan(k);
        if (m) hasil.push({ jdUT: m.jdUT, nama: nama_gerhanaJawaKuno.matahari, jenis: m.jenis, magnitudo: m.magnitudo });
        if (b) hasil.push({ jdUT: b.jdUT, nama: nama_gerhanaJawaKuno.bulan, jenis: b.jenis,
                            magnitudo: b.jenis === "penumbra" ? b.magnitudoPenumbra : b.magnitudoUmbra });
    }
    return hasil.filter(g => g.jdUT >= mulai && g.jdUT < selesai).sort((a, b) => a.jdUT - b.jdUT)
        .map(g => `<i>${g.nama}</i> (${g.jenis}) ${saatLokal(g.jdUT)}`
                + (g.magnitudo === null ? "" : ` (magnitudo ${g.magnitudo.toFixed(2).replace(".", ",")})`));
}

// Kolom 4: lokasi pengamat
function htmlKolomLokasi() {
    const arah = (x, pos, neg) => `${Math.abs(x).toFixed(4).replace(".", ",")}° ${x < 0 ? neg : pos}`;
    return `
        <b>lokasi:</b> ${lokasi.nama || "-"}<br>
        ${arah(lokasi.lintang, "LU", "LS")}, ${arah(lokasi.bujur, "BT", "BB")}<br>
        ${lokasi.elevasi} mdpl, UTC${lokasi.zona >= 0 ? "+" : "−"}${Math.abs(lokasi.zona)}
    `;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Tithi dalam pakṣa dengan huruf pakṣa kecil, mis. "12k" (š šukla, k kr̥ṣṇa);
// tithi šukla berwarna. hurufKecil = huruf pakṣa diperkecil (untuk angka besar)
const HURUF_PAKSA = ["", "š", "k"];
function htmlTithi(tithi, hurufKecil = true) {
    const paksa = tithi <= 15 ? 1 : 2;
    const kelas = paksa === 1 ? ` class="tithi-sukla"` : "";
    const huruf = hurufKecil ? `<span class="huruf-paksa">${HURUF_PAKSA[paksa]}</span>` : `<b>${HURUF_PAKSA[paksa]}</b>`;
    return `<span${kelas}>${((tithi - 1) % 15) + 1}${huruf}</span>`;
}

// Jam berakhirnya unsur; sesudah tengah malam (sebelum terbit berikutnya) diberi * dan berwarna
function teksAkhir(jdUT, jdTanggal) {
    return jdUT2tanggal(jdUT, lokasi) > jd2midnight(jdTanggal)
        ? `<span class="lewat-tengah-malam">${teksJam(jdUT)}*</span>` : teksJam(jdUT);
}

// Rangkaian unsur sepanjang hari: "¹⁰dašamī (10.19) → ¹¹ë́kādašī"
function teksRangkaian(daftar, nama, jdTanggal) {
    return daftar.map(e => e.jdAkhir === null ? nama(e.nomor)
        : `${nama(e.nomor)} <span class="jam-akhir">(${teksAkhir(e.jdAkhir, jdTanggal)})</span>`).join(" &rarr; ");
}

// Huruf berbingkai (U+1F130-U+1F149) penanda unsur
const LABEL_UNSUR = { T: "\u{1F143}", N: "\u{1F13D}", D: "\u{1F133}", M: "\u{1F13C}", Y: "\u{1F148}", K: "\u{1F13A}" };
const labelUnsur = huruf => `<span class="label-unsur">${LABEL_UNSUR[huruf]}</span>`;
// Penanda candꭉa⹝rāšī (rāśi sideris Bulan)
const TANDA_RASI_BULAN = "☾\uFE0E";

// Semua nilai yang tampil di satu sel hari. Angka besar adalah tanggal kalender
// utama (tithi dalam pakṣa, atau tanggal Gregorian); petak "lain" berisi yang satunya.
function dataHari(jd, utama = "jawaKuno") {
    const utamaGreg = utama === "gregorian";
    const g = jd2greg(jd);
    const p = jd2pancangaJawaKuno(jd, lokasi);
    const r = jd2rangkaianJawaKuno(jd, lokasi);
    const np = jd2np(jd);
    const terbenam = jdTerbenamMatahari(jd, lokasi);
    const tithi = n => {
        const nama = `${superscript(((n - 1) % 15) + 1)}${daftar_tithi[((n - 1) % 15) + 1]}`;
        return n <= 15 ? `<span class="tithi-sukla">${nama}</span>` : nama;   // šukla berwarna
    };
    // spasi tak terputus supaya label tidak terpisah dari namanya di ujung baris
    const naksatra = n => `${superscript(n)}${daftar_naksatra[n]}&nbsp;${labelUnsur("N")}, `
        + `${daftar_dewata[n]}&nbsp;${labelUnsur("D")}, ${daftar_mandala[n]}&nbsp;${labelUnsur("M")}`;
    const rasiBulan = n => `${simbol_rasi[n]} ${bernomor(daftar_rasi, n)}`;   // "♏ ⁸mr̥cꞓika"
    return {
        num: utamaGreg ? g.day : htmlTithi(p.tithi),
        sadwara: tebalSukuAwal(daftar_sadwaraJawaKuno[np2w6(np)], sukuAwal_sadwaraJawaKuno[np2w6(np)]),
        pancawara: tebalSukuAwal(daftar_pancawaraJawaKuno[np2w5(np)], sukuAwal_pancawaraJawaKuno[np2w5(np)]),
        saptawara: tebalSukuAwal(daftar_saptawaraJawaKuno[np2w7(np)], sukuAwal_saptawaraJawaKuno[np2w7(np)]),
        lain: utamaGreg ? `${htmlTithi(p.tithi, false)} ${namaBulanJawaKuno(jd2bulanJawaKuno(jd, lokasi))}` : formatGreg(g),
        triwara: daftar_triwaraJawaKuno[np2w3(np)],
        matahari: `${teksJam(p.jdTerbit)} ☼ ${terbenam === null ? "-" : teksJam(terbenam)}`,
        unsur: [
            `${labelUnsur("T")} ${teksRangkaian(r.tithi, tithi, jd)}`,
            teksRangkaian(r.naksatra, naksatra, jd),
            `${labelUnsur("Y")} ${teksRangkaian(r.yoga, n => `${superscript(n)}${daftar_yoga[n]}`, jd)}`,
            `${labelUnsur("K")} ${teksRangkaian(r.karana, n => `${superscript(n)}${daftar_karana[n]}`, jd)}`,
            `${TANDA_RASI_BULAN} ${teksRangkaian(r.rasiBulan, rasiBulan, jd)}`,
        ],
    };
}

// Isi satu sel: tabel 3 kolom; teks dipaskan oleh ui/pas-teks.js.
//   atas  : sadwāra, pañcawāra, saptawāra | tanggal | tanggal lain, r̀ggas pasar⸝, terbit ☼ terbenam
//   bawah : teks mengalir berisi rangkaian tiŧī, nakṣatꭉa (déwatā, maṇḍala), yoga, karaṇa,
//           dan candꭉa⹝rāšī
//           dari terbit ke terbit berikutnya, dengan jam berakhirnya; ukuran huruf tetap,
//           tinggi baris kalender mengikuti isi terpanjang
function htmlTabelHari(f, lainTebal = true) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-tengah"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.sadwara)}</td>
            <td rowspan="3" class="angka-besar">${f.num}</td>
            <td class="kolom-kanan">${p(lainTebal ? `<b>${f.lain}</b>` : f.lain)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.pancawara)}</td>
            <td class="kolom-kanan">${p(f.triwara)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.saptawara)}</td>
            <td class="kolom-kanan">${p(f.matahari)}</td>
        </tr>
        <tr>
            <td colspan="3" class="sel-unsur">
                <div class="rangkaian-unsur">${f.unsur.map(u => `<div>${u}</div>`).join("")}</div>
            </td>
        </tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "jawaKuno") {
    const utamaGreg = utama === "gregorian";
    return htmlTabelHari({
        num: utamaGreg ? "t" : `<span class="tithi-sukla">t</span><span class="huruf-paksa">p</span>`,
        sadwara: "sadwāra", pancawara: "pañcawāra", saptawara: "saptawāra",
        lain: utamaGreg ? "tiŧī, māsa" : "grégorian", triwara: "r̀ggas pasar⸝", matahari: "terbit ☼ terbenam",
        unsur: [
            `${labelUnsur("T")} tiŧī (berakhir) &rarr; berikutnya`,
            `nakṣatꭉa&nbsp;${labelUnsur("N")}, déwatā&nbsp;${labelUnsur("D")}, maṇḍala&nbsp;${labelUnsur("M")} (berakhir) &rarr; berikutnya`,
            `${labelUnsur("Y")} yoga (berakhir) &rarr; berikutnya`,
            `${labelUnsur("K")} karaṇa (berakhir) &rarr; berikutnya`,
            `${TANDA_RASI_BULAN} candꭉa⹝rāšī (berakhir) &rarr; berikutnya`,
        ],
    }, false);
}

// Kolom wuku di kiri tiap baris, ditulis vertikal
function htmlKolomWuku(jd, utama) {
    const wuku = jd2wuku(jd);
    return `
            <div class="vertikal">
                ${htmlPekanUtama(jd, utama)}
                <span class="fw-bold text-dark">${superscript(wuku)}${daftar_wukuJawaKuno[wuku]}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama:
// logo, legenda, gerhana pada bulan itu (bila ada), ringkasan tahun Šaka.
function blokKeterangan({ tahunSaka, utama, jdAwal, jdAkhir }) {
    const gerhana = daftarGerhana(jdAwal, jdAkhir);
    const daftar = bulanTahunSakaJawaKuno(tahunSaka, lokasi);
    const awal = daftar[0].jdHariAwal, akhir = daftar[daftar.length - 1].jdHariAkhir;
    const sisipan = daftar.filter(b => b.adhika || b.ksaya || _berpasanganAdhika(b, tahunSaka))
        .map(b => `${nomorBulanJawaKuno(b, tahunSaka)}${namaBulanJawaKuno(b, tahunSaka)}`);
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-jawa-kuno.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        ...(gerhana.length ? [`<div class="blok-info blok-info-tengah"><div>${gerhana.join("<br>")}</div></div>`] : []),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN ŠAKA ${tahunSaka}</b><br>
                <b>awal:</b> ${formatGreg(jd2greg(awal))},<br>
                <b>akhir:</b> ${formatGreg(jd2greg(akhir))},<br>
                <b>panjang:</b> ${daftar.length} bulan, ${akhir - awal + 1} hari,<br>
                <b>adhika/kṣaya:</b> ${sisipan.join(", ") || "-"}
            </div>
        </div>`,
    ];
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom: saptawāra dengan nomor
function judulHariJawaKuno() {
    return Array.from({ length: 7 }, (_, i) => `${superscript(i + 1)}${daftar_saptawaraJawaKuno[i + 1]}`);
}


// ----------------------------------------------------------------------------
// 3. TABEL RĀŠĪ-LAGNA DAN MUHŪR̀TTA
// ----------------------------------------------------------------------------

// Kelas warna jam: merah untuk yang memuat/menandai Matahari terbit, biru untuk
// sesudah tengah malam (masih sebelum terbit berikutnya)
function kelasJam(jdUT, jdTanggal, merah = false) {
    if (merah) return "jam-terbit";
    return jdUT2tanggal(jdUT, lokasi) > jd2midnight(jdTanggal) ? "lewat-tengah-malam" : "";
}

// Selisih dua jam hh:mm dalam menit (melewati tengah malam dihitung benar)
function selisihMenit(a, b) {
    const menit = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
    const d = Math.abs(menit(a) - menit(b));
    return Math.min(d, 1440 - d);
}

// Tabel jam dengan baris tanggal dan kolom unsur. Baris dilewati bila kolom
// pertamanya (terbit/terbenam/lagna pertama) sama dan kolom lain hanya berselisih
// paling banyak satu menit dari baris terakhir yang ditulis.
//   kolom: [html kepala kolom]; isi(jd) -> [{ jdUT, kelas }]
function htmlTabelJam(judul, keterangan, kolom, jdAwal, jdAkhir, isi) {
    let terakhir = null;
    const baris = [];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const sel = isi(jd).map(x => ({ ...x, jam: x.jdUT === null ? "-" : teksJam(x.jdUT) }));
        const jam = sel.map(x => x.jam);
        const mirip = terakhir && jam[0] === terakhir[0]
            && jam.every((t, i) => t === terakhir[i] || (t !== "-" && terakhir[i] !== "-" && selisihMenit(t, terakhir[i]) <= 1));
        if (mirip && jd !== jdAkhir) continue;
        terakhir = jam;
        const g = jd2greg(jd);
        baris.push(`<tr><th class="nama-baris">${g.day} ${daftar_bulanGreg[g.month].slice(0, 3)}</th>`
            + sel.map(x => `<td class="${x.kelas}">${x.jam}</td>`).join("") + "</tr>");
    }
    const kepala = kolom.map(k => `<th class="nama-kolom"><span>${k}</span></th>`).join("");
    return `
    <table class="tabel-jyotisa">
        <caption>${judul} <small>(${keterangan})</small></caption>
        <thead><tr><th class="nama-baris">Tanggal<br>Masehi &darr;</th>${kepala}</tr></thead>
        <tbody>${baris.join("")}</tbody>
    </table>`;
}

// rāšī-lagna: kolom 12 rāśi mulai lagna saat terbit hari pertama; isi jam berakhirnya
function htmlTabelLagna(jdAwal, jdAkhir) {
    const rasiPertama = jd2lagnaTerbitJawaKuno(jdAwal, lokasi);
    const kolom = Array.from({ length: 12 }, (_, i) => {
        const r = ((rasiPertama - 1 + i) % 12) + 1;
        return `<span class="simbol-rasi">${simbol_rasi[r]}</span>${superscript(r)}${daftar_rasi[r]}`;
    });
    return htmlTabelJam("rāšī⹝lagna", "jam berakhirnya lagna", kolom, jdAwal, jdAkhir,
        jd => jd2akhirLagnaJawaKuno(jd, rasiPertama, lokasi)
            .map(l => ({ jdUT: l.jdAkhir, kelas: l.jdAkhir === null ? "" : kelasJam(l.jdAkhir, jd, l.terbit) })));
}

// muhūr̀tta siang (1-15) atau malam (16-30); isi jam mulainya
function htmlTabelMuhurta(jdAwal, jdAkhir, bagian) {
    const awalNomor = bagian === "siang" ? 1 : 16;
    const kolom = daftar_muhurta.slice(1).map((nama, i) => `${superscript(awalNomor + i)}${nama}`);
    // jam berakhirnya, seperti tabel lagna; muhūr̀tta terakhir malam berakhir saat terbit (merah)
    return htmlTabelJam(`muhūr̀tta ${bagian} hari`, "jam berakhirnya", kolom, jdAwal, jdAkhir,
        jd => jd2muhurtaJawaKuno(jd, lokasi)[bagian === "siang" ? "akhirSiang" : "akhirMalam"]
            .map((t, i) => ({ jdUT: t, kelas: kelasJam(t, jd, bagian === "malam" && i === 14) })));
}

// Tabel lagna di kiri, muhūr̀tta siang dan malam bertumpuk di kanan, selebar grid
// kalender (kolom kanan turun ke bawah bila tidak muat)
function renderTabelJyotisa({ jdAwal, jdAkhir }) {
    const wadah = document.getElementById("tabel-jyotisa");
    if (!wadah) return;
    wadah.innerHTML = `
        <div class="jajar-tabel">
            <div class="tabel-lagna">${htmlTabelLagna(jdAwal, jdAkhir)}</div>
            <div class="tabel-muhurta">
                ${htmlTabelMuhurta(jdAwal, jdAkhir, "siang")}
                ${htmlTabelMuhurta(jdAwal, jdAkhir, "malam")}
            </div>
        </div>`;
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const tahunSaka = jd2tahunSakaJawaKuno(jdAwal, lokasi);
    const ctx = { utama, tahunSaka, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js)
    isiTabelPeriodeUtama({
        utama, rumah: "jawaKuno",
        keping: {
            gregorian: { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                          ringkas: ringkasGregorian(jdAwal, jdAkhir, daftar_bulanGreg) },
            jawaKuno: kepingDariJudul("Kalender Jawa Kuno", htmlKolomJawaKuno(jdAwal, jdAkhir)),
            parwesa: { html: htmlKolomParwesa(jdAwal, jdAkhir) },
            lokasi: { html: htmlKolomLokasi() },
        },
        sel: { "periode-kiri": ["gregorian"], "periode-utama": ["jawaKuno"], "parwesa-range": ["parwesa"], "lokasi-range": ["lokasi"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariJawaKuno(),
        kolomKiri: jd => htmlKolomWuku(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Tabel rāšī-lagna dan muhūr̀tta
    renderTabelJyotisa(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

const TAHUN_SAKA_MIN = 1;

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    jawaKuno: {
        nama: "Jawa Kuno",
        label: "Jawa Kuno",
        labelTahun: "Šaka",
        // bulan tahun Šaka itu menurut urutannya (12, atau 13 dengan adhika), sudah bernomor (³ᵃ, ³ᵇ)
        namaBulan: tahun => bulanTahunSakaJawaKuno(tahun, lokasi)
            .map(b => `${nomorBulanJawaKuno(b, tahun)}${namaBulanJawaKuno(b, tahun)}`),
        namaBernomor: true,
        awalBulan: (urutan, tahun) => urutanBulanJawaKuno2jd(urutan, tahun, lokasi),
        jd2bulan: jd => {
            const b = jd2bulanJawaKuno(jd, lokasi);
            return { bulan: b.urutan, tahun: b.tahunSaka };
        },
        // tombol tahun mempertahankan nama bulan (urutannya bergeser bila ada adhika)
        pindahTahun: (urutan, tahunLama, tahunBaru) => {
            const lama = bulanTahunSakaJawaKuno(tahunLama, lokasi)[urutan - 1];
            const baru = bulanTahunSakaJawaKuno(tahunBaru, lokasi);
            const i = baru.findIndex(b => b.bulan === lama.bulan && b.adhika === lama.adhika);
            const j = baru.findIndex(b => b.bulan === lama.bulan);
            return (i >= 0 ? i : j >= 0 ? j : urutan - 1) + 1;
        },
        tahunMin: TAHUN_SAKA_MIN,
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
        tahunMin: 80,   // tahun Masehi penuh pertama sesudah awal Šaka 1
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.jawaKuno.kalenderUtama",
    cetakHarian: () => ADAPTOR_JAWA_KUNO,   // kalender sobek dan almanak (halaman/jawa-kuno-harian.js)
});