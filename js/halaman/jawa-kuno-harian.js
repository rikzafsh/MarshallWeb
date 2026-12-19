"use strict";

// =============================================================================
// halaman/jawa-kuno-harian.js - adaptor kalender sobek dan almanak Jawa Kuno
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/jawa-kuno.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_JAWA_KUNO }).
// Pañcāṅga dihitung untuk lokasi yang dipilih di halaman (variabel `lokasi`).
// Hari yang ditandai: gerhana Bulan dan Matahari (puncak pada hari itu).
//
// Butuh fungsi dari halaman/jawa-kuno.js (dataHari, htmlTithi, namaBulanJawaKuno,
// nomorBulanJawaKuno, daftarGerhana, teksJam, htmlRtu, _berpasanganAdhika).
// =============================================================================

function bulanJawaKunoPanjang(jd) {
    const b = jd2bulanJawaKuno(jd, lokasi);
    return `${nomorBulanJawaKuno(b)}${namaBulanJawaKuno(b)} ${b.tahunSaka}`;
}

function paksaJawaKuno(jd) {
    const t = jd2pancangaJawaKuno(jd, lokasi).tithi;
    return `${t <= 15 ? "šuklapakṣa" : "kr̥ṣṇapakṣa"} ${((t - 1) % 15) + 1}`;
}

function wukuJawaKuno(jd) {
    return bernomor(daftar_wukuJawaKuno, jd2wuku(jd));
}

function lokasiJawaKuno() {
    return `${lokasi.nama || "-"} (UTC${lokasi.zona >= 0 ? "+" : "−"}${Math.abs(lokasi.zona)})`;
}

const ADAPTOR_JAWA_KUNO = {
    nama: "Jawa Kuno",
    logo: "assets/marshall-web-jawa-kuno.png",
    hariMini: ["ā", "so", "aṅ", "bu", "wr̥", "šu", "ša"],
    hariMiniPanjang: daftar_saptawaraJawaKuno.slice(1),

    angka: jd => htmlTithi(jd2pancangaJawaKuno(jd, lokasi).tithi),
    judulBulan: b => bulanJawaKunoPanjang(b.jdAwal),
    bulanSistem: jd => {
        const b = jd2bulanJawaKuno(jd, lokasi);
        return `${namaBulanJawaKuno(b)} ${b.tahunSaka}`;
    },
    namaHari: jd => {
        const np = jd2np(jd);
        return `${daftar_sadwaraJawaKuno[np2w6(np)]} ${daftar_pancawaraJawaKuno[np2w5(np)]} ${daftar_saptawaraJawaKuno[np2w7(np)]}`;
    },
    sub: (jd, utama) => `${utama === "gregorian" ? `${bulanJawaKunoPanjang(jd)}, ` : ""}${paksaJawaKuno(jd)} &middot; wuku ${wukuJawaKuno(jd)}`,
    hariRaya: jd => daftarGerhana(jd, jd),

    keteranganSobek(jd, utama) {
        const f = dataHari(jd);
        return [
            ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
            `r̀ggas pasar⸝ ${f.triwara} &middot; terbit ☼ terbenam ${f.matahari}`,
        ];
    },
    unsurSobek: () => [],
    rincianSobek: jd => dataHari(jd).unsur.join("<br>"),

    kolom(jd) {
        const f = dataHari(jd);
        return [
            { judul: "wāra", baris: [
                ["sadwāra", f.sadwara], ["pañcawāra", f.pancawara], ["saptawāra", f.saptawara],
                ["r̀ggas pasar⸝", f.triwara], ["wuku", wukuJawaKuno(jd)]] },
            { judul: "matahari", baris: [
                ["terbit ☼ terbenam", f.matahari], ["lokasi", lokasiJawaKuno()]] },
        ];
    },
    tabel(jd, utama) {
        return { judul: "taṅgal", baris: [
            ["šaka", `${htmlTithi(jd2pancangaJawaKuno(jd, lokasi).tithi)} ${bulanJawaKunoPanjang(jd)}`],
            ["r̥tu", htmlRtu(jd, jd).replace(/^<b>[^<]*<\/b>\s*/, "")],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: jd => [
        { judul: "pañcāṅga (terbit sampai terbit)", html: dataHari(jd).unsur.join("<br>") },
    ],

    miniLain: (jd, utama) => [
        utama === "gregorian" ? htmlTithi(jd2pancangaJawaKuno(jd, lokasi).tithi) : tanggalGregPendek(jd),
        daftar_pancawaraJawaKuno[jd2w5(jd)],
    ],
    kolomMini: jd => daftar_wukuJawaKuno[jd2wuku(jd)],
    subBulan: b => [htmlRtu(b.jdAwal, b.jdAkhir), `lokasi ${lokasiJawaKuno()}`],

    ringkasan(info) {
        const t = jd2bulanJawaKuno(info.jdAwal, lokasi).tahunSaka;
        const daftar = bulanTahunSakaJawaKuno(t, lokasi);
        const sisipan = daftar.filter(b => b.adhika || b.ksaya || _berpasanganAdhika(b, t))
            .map(b => `${nomorBulanJawaKuno(b, t)}${namaBulanJawaKuno(b, t)}`);
        const gerhana = daftarGerhana(info.jdAwal, info.jdAkhir);
        return [
            ["tahun Šaka", rentangCetak(t, jd2bulanJawaKuno(info.jdAkhir, lokasi).tahunSaka)],
            ["adhika/kṣaya", sisipan.join(", ") || "&ndash;"],
            ["lokasi", lokasiJawaKuno()],
            ["gerhana", gerhana.join("<br>") || "&ndash;"],
        ];
    },
    keterangan: [
        `<b>Tiŧī.</b> Angka besar adalah tiŧī saat matahari terbit dalam pakṣa: š šuklapakṣa (berwarna),
        k kr̥ṣṇapakṣa. Bulan amānta (dari bulan mati ke bulan mati).`,
        `<b>Pañcāṅga.</b> Rangkaian tiŧī, nakṣatꭉa (déwatā, maṇḍala), yoga, karaṇa, dan candꭉa⹝rāšī dari
        terbit ke terbit berikutnya, dengan jam berakhirnya; tanda * berarti sesudah tengah malam.
        Semua jam adalah jam setempat untuk lokasi yang tertulis.`,
        `<b>Gerhana.</b> Gerhana Matahari bersifat geosentris: terjadi di suatu tempat di Bumi, belum
        tentu tampak dari lokasi.`,
    ],
};