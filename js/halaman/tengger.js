"use strict";

// =============================================================================
// halaman/tengger.js - penyusun halaman tengger.html (Kalender Tengger)
//
// Berkas ini hanya berisi hal yang khusus kalender Tengger. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/tengger.js  perhitungan
//
// Kalender utama: Tengger (satu sasih, termasuk sasih landuṅ) atau Gregorian.
// Sel hari mengikuti kalender cetak Tengger (skripsi Ihtiyati 2021, Gambar 3.1):
// taṅgal, pĕguron (astawara), tiga wĕniṅan (sadwara), pasaran, dan balungan,
// ditambah tanggal Masehi dan taṅgal Saka Bali sebagai pembanding.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (4 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nama sasih lengkap dengan sisipan, mis. "kasĕpuluh landuṅ"
function namaSasihTengger(sasih, sisipan) {
    const akhiran = daftar_sisipanSasihTengger[sisipan];
    return `${daftar_sasihTengger[sasih]}${akhiran ? " " + akhiran : ""}`;
}

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

// Saṅkĕr mecak dengan lingkarannya: "¹éka₁ ¹⁰suṅsaṅ"
function teksSangkerTengger(m) {
    const wuku = wuku_sangkerTengger[m.sangker];
    return `${superscript(m.sangker)}${daftar_sangkerTengger[m.sangker]}${subscript(m.lingkar)} ${superscript(wuku)}${daftar_wukuTengger[wuku]}`;
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungGreg(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Kolom 2: sasih dan tahun Tengger, tahun ke berapa dalam windu
function htmlKolomTengger(jdAwal, jdAkhir) {
    const sasih = jd => {
        const t = jd2tengger(jd);
        return `${superscript(t.urutan)}${namaSasihTengger(t.sasih, t.sisipan)}`;
    };
    const tAwal = jd2tahunTengger(jdAwal), tAkhir = jd2tahunTengger(jdAkhir);
    const judul = tAwal === tAkhir
        ? `${rentangNilai(sasih(jdAwal), sasih(jdAkhir))} ${tAkhir}`
        : `${sasih(jdAwal)} ${tAwal} &ndash; ${sasih(jdAkhir)} ${tAkhir}`;
    const windu = t => `${tahunTengger2winduKe(t)}/5${tahunTenggerLandung(t) ? " (landuṅ)" : ""}`;
    return `
        <span class="judul-tengger bold">${judul}</span><br>
        <b>windu Tĕṅgĕr:</b> tahun ke-${rentangNilai(windu(tAwal), windu(tAkhir))}
    `;
}

// Kolom 3: mecak dalam bulan tampilan dan nĕmu gĕlaṅ berikutnya
function htmlKolomMecak(jdAwal, jdAkhir) {
    const mecak = daftarMecakTengger(jdAwal, jdAkhir).map(m =>
        `${teksSangkerTengger(m)}: ${formatGreg(jd2greg(m.jd))}, ${m.tanggal}/${m.tanggal + 1}`);
    const nemu = nemuGelangTengger(jdAwal);
    return `
        <b>mecak:</b> ${mecak.join("; ") || "-"}<br>
        <b>nĕmu gĕlaṅ:</b> ${formatGreg(jd2greg(nemu))}
    `;
}

// Kolom 4: wuku di awal dan akhir bulan
function htmlKolomPawukon(jdAwal, jdAkhir) {
    const wuku = jd => bernomor(daftar_wukuTengger, jd2wuku(jd));
    return `<b>wuku:</b> ${rentangNilai(wuku(jdAwal), wuku(jdAkhir))}`;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Taṅgal berwarna: pĕnaṅgal (dan purnama) merah, paṅloṅ (dan tilĕm) hitam
function kelasTanggalTengger(t) {
    return t.paro === 2 ? "tanggal-panglong" : "tanggal-penanggal";
}
function teksTanggalTengger(t) {
    return t.tanggalMecak ? `${t.tanggal}/${t.tanggalMecak}` : `${t.tanggal}`;
}
function htmlTanggalTengger(t, isi = teksTanggalTengger(t)) {
    return `<span class="${kelasTanggalTengger(t)}">${isi}</span>`;
}

// Tanggal menurut kalender utama untuk blok teks
function htmlTanggalUtama(jd, utama) {
    return utama === "gregorian" ? `${jd2greg(jd).day}` : htmlTanggalTengger(jd2tengger(jd));
}

// Taṅgal Saka Bali pembanding: "14 sadă", "4/5 kasă" (ṅunaratri)
function htmlTanggalBali(jd) {
    const s = jd2sakaBali(jd);
    const kelas = s.keteranganTanggal === 2 || s.keteranganTanggal === 4 ? "tanggal-panglong" : "tanggal-penanggal";
    const t = s.tanggalNgunaratri ? `${s.tanggalSasih}/${s.tanggalNgunaratri}` : s.tanggalSasih;
    return `<span class="${kelas}">${t} ${daftar_sasihBali[s.sasih]}</span>`;
}

// Semua nilai yang tampil di satu sel hari
function dataHari(jd, utama = "tengger") {
    const utamaGreg = utama === "gregorian";
    const g = jd2greg(jd);
    const t = jd2tengger(jd);
    const np = jd2np(jd);
    const w5 = np2w5(np), w7 = np2w7(np), w6 = np2w6(np), w8 = np2w8Bali(np);
    const balungan = jd2balunganTengger(jd);
    // yang dianggap buruk dan dicantumkan (skripsi hlm. 84-85): pĕguron kala, tiga wĕniṅan aryaṅ
    const ala = (isi, ya) => ya ? `<span class="tengger-ala">${isi}</span>` : isi;

    return {
        num: utamaGreg ? g.day
            : htmlTanggalTengger(t, t.tanggalMecak ? `<span class="pecahan">${teksTanggalTengger(t)}</span>` : teksTanggalTengger(t)),
        hariRaya: hariRayaUtamaTengger(jd).length > 0,
        astawara: ala(daftar_astawaraTengger[w8], w8 === 7),
        sadwara: ala(daftar_sadwaraTengger[w6], w6 === 2),
        taliwangke: jd2taliwangkeTengger(jd) ? `<span class="tengger-ala">taliwaṅké</span>` : "",
        balungan: balunganBaikTengger(balungan)
            ? `<span class="balungan-baik">${daftar_balunganTengger[balungan]}</span>`
            : daftar_balunganTengger[balungan],
        neptu: `nĕptu ${neptu_saptawara[w7] + neptu_pancawara[w5]}`,
        // seperti kalender cetak Ngadas (Hasanah 2023, Gambar 3.2): mecak ditulis
        // lingkaran-urutan saṅkĕr ("mecak 3-3") dengan titik merah (tanda bahaya),
        // tilĕm diberi titik hitam (berkaitan dengan gaib)
        mecak: t.mecak ? `<span class="titik-bahaya">●</span> mecak ${t.mecak.lingkar}-${t.mecak.sangker}`
            : t.keterangan === 4 ? `<span class="titik-gaib">●</span> tilĕm` : "",
        pancawara: `<b>${daftar_pancawaraTengger[w5]}</b>`,
        keterangan: utamaGreg
            ? `<b>${htmlTanggalTengger(t, `${t.keterangan >= 3 ? daftar_keteranganTanggalTengger[t.keterangan] : teksTanggalTengger(t)} ${namaSasihTengger(t.sasih, t.sisipan)} ${t.tahun}`)}</b>`
            : `<b>${formatGreg(g)}</b>`,
        bali: `Bali ${htmlTanggalBali(jd)}`,
    };
}

// Isi satu sel: tabel 3 kolom; teks dipaskan oleh ui/pas-teks.js.
//   kiri  : pĕguron, tiga wĕniṅan, taliwaṅké      tengah: taṅgal
//   kanan : balungan, nĕptu, mecak                 bawah : pasaran, tanggal lain, Bali
function htmlTabelHari(f) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-tengah"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.astawara)}</td>
            <td rowspan="3" class="angka-besar${f.hariRaya === true ? " angka-rahinan" : ""}">${f.num}</td>
            <td class="kolom-kanan">${p(f.balungan)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sadwara)}</td>
            <td class="kolom-kanan">${p(f.neptu)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.taliwangke)}</td>
            <td class="kolom-kanan">${p(f.mecak)}</td>
        </tr>
        <tr><td colspan="3">${p(f.pancawara)}</td></tr>
        <tr><td colspan="3">${p(f.keterangan)}</td></tr>
        <tr><td colspan="3">${p(f.bali)}</td></tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "tengger") {
    return htmlTabelHari({
        num: "t", astawara: "pĕguron", sadwara: "tiga wĕniṅan", taliwangke: "taliwaṅké",
        balungan: "balungan", neptu: "nĕptu", mecak: "mecak",
        pancawara: "pasaran", keterangan: utama === "gregorian" ? "taṅgal Tĕṅgĕr" : "grégorian",
        bali: "taṅgal Saka Bali",
    });
}

// Kolom wuku di kiri tiap baris: nama wuku, ditulis vertikal; pada minggu yang
// memuat mecak, saṅkĕr dan lingkarannya ditulis di depan: "¹éka₁ ¹⁰suṅsaṅ"
function htmlKolomWuku(jd, utama) {
    const wuku = jd2wuku(jd);
    const mecak = daftarMecakTengger(jd, jd + 6)[0];
    const sangker = mecak ? `${superscript(mecak.sangker)}${daftar_sangkerTengger[mecak.sangker]}${subscript(mecak.lingkar)} ` : "";
    return `
            <div class="vertikal">
                ${htmlPekanUtama(jd, utama)}
                <span class="fw-bold text-dark">${sangker}${superscript(wuku)}${daftar_wukuTengger[wuku]}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan({ tahun, utama }) {
    const daftar = sasihTahunTengger(tahun);
    const awal = daftar[0].jdAwal;
    const akhir = awal + daftar.reduce((n, s) => n + s.panjang, 0) - 1;
    const landung = daftar.filter(s => s.sisipan).map(s => namaSasihTengger(s.sasih, s.sisipan));
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-tengger.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN TĔṄGĔR ${tahun}</b><br>
                <b>awal (kasa):</b> ${formatGreg(jd2greg(awal))},<br>
                <b>akhir:</b> ${formatGreg(jd2greg(akhir))},<br>
                <b>panjang:</b> ${daftar.length} sasih, ${akhir - awal + 1} hari,<br>
                <b>windu:</b> tahun ke-${tahunTengger2winduKe(tahun)} dari 5,<br>
                <b>sasih landuṅ:</b> ${landung.join(", ") || "-"}
            </div>
        </div>`,
    ];
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom: radité..saniscara dengan nomor dan nĕptu
function judulHariTengger() {
    return Array.from({ length: 7 }, (_, i) =>
        `${superscript(i + 1)}${daftar_saptawaraTengger[i + 1]}${subscript(neptu_saptawara[i + 1])}`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Hari raya dalam bulan tampilan; tanggal menurut kalender utama
function blokHariRaya(jdAwal, jdAkhir, utama) {
    const blok = [`<b>hari raya</b>`];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const hari = jd2hariRayaTengger(jd);
        if (hari.length === 0) continue;
        blok.push(`<b>${htmlTanggalUtama(jd, utama)}</b> (${formatGreg(jd2greg(jd))}): ${hari.map(n => daftar_hariRayaTengger[n]).join(", ")}`);
    }
    return blok;
}

// Mecak: saṅkĕr, lingkaran, hari, pasaran, taṅgal
function blokMecak(jdAwal, jdAkhir, utama) {
    const blok = [`<b>mecak</b>`];
    for (const m of daftarMecakTengger(jdAwal, jdAkhir)) {
        const np = jd2np(m.jd);
        blok.push(`<b>${htmlTanggalUtama(m.jd, utama)}</b> (${formatGreg(jd2greg(m.jd))}): ${m.lingkar}-${m.sangker} ${teksSangkerTengger(m)},
            ${daftar_lingkarTengger[m.lingkar]}, ${daftar_saptawaraTengger[np2w7(np)]} ${daftar_pancawaraTengger[np2w5(np)]}`);
    }
    if (blok.length === 1) blok.push("tidak ada mecak bulan ini");
    return blok;
}

// Balungan baik (mantri sinorojo, macan kĕtawaṅ, putri kinuruṅ) dan taliwaṅké
function blokBalungan(jdAwal, jdAkhir, utama) {
    const baik = {}, tali = [];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const b = jd2balunganTengger(jd);
        if (balunganBaikTengger(b)) (baik[b] ??= []).push(htmlTanggalUtama(jd, utama));
        if (jd2taliwangkeTengger(jd)) tali.push(htmlTanggalUtama(jd, utama));
    }
    return [
        `<b>balungan</b>`,
        ...[9, 4, 5].map(b => `${daftar_balunganTengger[b]}: ${(baik[b] ?? []).join(", ") || "-"}`),
        `<span class="tengger-ala">taliwaṅké</span>: ${tali.join(", ") || "-"}`,
    ];
}

// Catatan sumber dan dugaan aturan
function blokCatatan() {
    return [{
        kelas: "lh-sm small",
        html: `<b>catatan</b><br>Mecak menurut Tabel 3.7–3.9 skripsi Maftukhah Ihtiyati (2021); awal sasih
            1943 cocok dengan Tabel 3.10. Tahun landuṅ (tiap 5 tahun, kasĕpuluh dua kali) dan koreksi satu
            taṅgal pada 2024 adalah dugaan dari tanggal Kasada 2012–2026 dan Karo 2014–2026;
            tanggal di luar masa itu adalah perpanjangan aturan.`,
    }];
}

function renderBlokTeks(ctx) {
    const { utama, jdAwal, jdAkhir } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran([
        ...blokHariRaya(jdAwal, jdAkhir, utama),
        ...blokMecak(jdAwal, jdAkhir, utama),
        ...blokBalungan(jdAwal, jdAkhir, utama),
        ...blokCatatan(),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const tahun = jd2tahunTengger(jdAwal);
    const ctx = { utama, tahun, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js)
    isiTabelPeriodeUtama({
        utama, rumah: "tengger",
        keping: {
            gregorian: { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                          ringkas: ringkasGregorian(jdAwal, jdAkhir, daftar_bulanGreg) },
            tengger: kepingDariJudul("Kalender Tĕṅgĕr", htmlKolomTengger(jdAwal, jdAkhir)),
            mecak: { html: htmlKolomMecak(jdAwal, jdAkhir) },
            pawukon: { html: htmlKolomPawukon(jdAwal, jdAkhir) },
        },
        sel: { "periode-kiri": ["gregorian"], "periode-utama": ["tengger"], "mecak-range": ["mecak"], "pawukon-range": ["pawukon"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariTengger(),
        kolomKiri: jd => htmlKolomWuku(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

const TAHUN_TENGGER_MIN = 1;

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    tengger: {
        nama: "Tĕṅgĕr",
        label: "Tĕṅgĕr",
        // sasih tahun itu menurut urutannya (12, atau 13 pada tahun landuṅ)
        namaBulan: tahun => sasihTahunTengger(tahun).map(s => namaSasihTengger(s.sasih, s.sisipan)),
        awalBulan: (urutan, tahun) => urutanSasihTengger2jd(urutan, tahun),
        jd2bulan: jd => {
            const t = jd2tengger(jd);
            return { bulan: t.urutan, tahun: t.tahun };
        },
        // windu: 5 tahun, diakhiri tahun landuṅ (cetak per windu, ui/halaman.js)
        windu: tahun => {
            const awal = tahun - tahunTengger2winduKe(tahun) + 1;
            return { awal, akhir: awal + 4 };
        },
        // tombol tahun mempertahankan sasih yang sama (urutannya bergeser pada tahun landuṅ)
        pindahTahun: (urutan, tahunLama, tahunBaru) => {
            const lama = sasihTahunTengger(tahunLama)[urutan - 1];
            const i = sasihTahunTengger(tahunBaru).findIndex(s => s.sasih === lama.sasih);
            return i + 1;
        },
        tahunMin: TAHUN_TENGGER_MIN,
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
        tahunMin: jd2greg(urutanSasihTengger2jd(1, TAHUN_TENGGER_MIN)).year + 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.tengger.kalenderUtama",
    cetakHarian: () => ADAPTOR_TENGGER,   // kalender sobek dan almanak (halaman/tengger-harian.js)
});