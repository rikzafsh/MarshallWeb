"use strict";

// =============================================================================
// halaman/sunda-harian.js - adaptor kalender sobek dan almanak Sunda
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/sunda.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_SUNDA }).
// Kalender utama: Caka Sunda (candra), Saka Sunda (surya), atau Gregorian.
//
// Butuh fungsi dari halaman/sunda.js (dataHari, htmlTanggalCaka, namaTahunCaka,
// teksWindu, teksIndungPoe, teksCaka, teksSaka, teksNaktu).
// =============================================================================

function bulanCakaPanjang(jd) {
    const c = jd2cakaSunda(jd);
    return `${bernomor(daftar_bulanCakaSunda, c.bulanCakaSunda)} ${namaTahunCaka(c.tahunCakaSunda)}`;
}

function bulanSakaPanjang(jd) {
    const s = jd2sakaSunda(jd);
    return `${bernomor(daftar_bulanSakaSunda, s.bulanSakaSunda)} ${s.tahunSakaSunda}`;
}

// Pasaran sehari-hari (dipakai hitungan Kampung Kuta dan Baduy)
function poeSunda(jd) {
    return `${daftar_hariPekanSunda[jd2w7(jd)]} ${daftar_pancawaraSunda[jd2w5(jd)]}`;
}

function kutaSunda(jd) {
    const { jejem, numbuk } = jd2jejemKuta(jd);
    return `jejem ${jejem}, numbuk ${daftar_numbukKuta[numbuk]}, naptu ${jd2naptuKuta(jd)}`;
}

function paksaSunda(jd) {
    const { paksa, tanggalPaksa } = tanggalCakaSunda2paksa(jd2cakaSunda(jd).tanggalCakaSunda);
    return `${daftar_paksaCakaSunda[paksa]} ${tanggalPaksa}`;
}

const ADAPTOR_SUNDA = {
    nama: "Sunda",
    logo: "assets/marshall-web-sunda.png",
    hariMini: ["ra", "so", "aṅ", "bu", "rĕ", "su", "tu"],
    hariMiniPanjang: daftar_saptawaraSunda.slice(1),

    angka: (jd, utama) => utama === "saka" ? `${jd2sakaSunda(jd).tanggalSakaSunda}` : htmlTanggalCaka(jd2cakaSunda(jd).tanggalCakaSunda),
    judulBulan: (b, info) => info.utama === "saka" ? bulanSakaPanjang(b.jdAwal) : bulanCakaPanjang(b.jdAwal),
    bulanSistem: jd => {
        const c = jd2cakaSunda(jd);
        return `${daftar_bulanCakaSunda[c.bulanCakaSunda]} ${c.tahunCakaSunda}`;
    },
    namaHari: jd => `${daftar_saptawaraSunda[jd2w7(jd)]} ${daftar_pancawaraSunda[jd2w5Sunda(jd)]}`,
    sub: (jd, utama) => utama === "caka"
        ? `${paksaSunda(jd)} &middot; wuku ${bernomor(daftar_wukuSunda, jd2wukuSunda(jd))}`
        : `${teksCaka(jd2cakaSunda(jd))} &middot; wuku ${bernomor(daftar_wukuSunda, jd2wukuSunda(jd))}`,
    hariRaya: () => [],

    keteranganSobek(jd, utama) {
        const f = dataHari(jd, utama === "saka" ? "saka" : "caka");
        return [
            ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
            `${utama === "saka" ? teksCaka(jd2cakaSunda(jd)) : teksSaka(jd2sakaSunda(jd))} &middot; ${f.hijriah}`,
            `poé ${poeSunda(jd)} &middot; ${kutaSunda(jd)}`,
        ];
    },
    unsurSobek(jd) {
        const f = dataHari(jd);
        return [
            ["wara 1", f.ekawara], ["wara 2", f.dwiwara], ["wara 3", f.triwara], ["wara 4", f.caturwara],
            ["wara 5", f.pancawara], ["wara 6", f.sadwara], ["wara 8", f.astawara], ["wara 9", f.sangawara],
            ["wara 10", f.dasawara], ["wuku", bernomor(daftar_wukuSunda, jd2wukuSunda(jd))],
        ];
    },
    rincianSobek: jd => `<b>windu:</b> ${teksWindu(jd2cakaSunda(jd).tahunCakaSunda)}`,

    kolom(jd) {
        const f = dataHari(jd);
        const { jejem, numbuk } = jd2jejemKuta(jd);
        return [
            { judul: "wewaran", baris: [
                ["wara 1", f.ekawara], ["wara 2", f.dwiwara], ["wara 3", f.triwara], ["wara 4", f.caturwara],
                ["wara 5", f.pancawara], ["wara 6", f.sadwara], ["wara 7", daftar_saptawaraSunda[jd2w7(jd)]],
                ["wara 8", f.astawara], ["wara 9", f.sangawara], ["wara 10", f.dasawara]] },
            { judul: "poé", baris: [
                ["wuku", bernomor(daftar_wukuSunda, jd2wukuSunda(jd))],
                ["poé pasar", poeSunda(jd)],
                ["paksa", paksaSunda(jd)],
                ["jejem (Kuta)", jejem], ["numbuk", daftar_numbukKuta[numbuk]], ["naptu", jd2naptuKuta(jd)]] },
        ];
    },
    tabel(jd, utama) {
        const c = jd2cakaSunda(jd), s = jd2sakaSunda(jd);
        return { judul: "taṅgal", baris: [
            ["caka", `${htmlTanggalCaka(c.tanggalCakaSunda)} ${bulanCakaPanjang(jd)} (tĕmbĕy ${tahunCakaSunda2tembey(c.tahunCakaSunda)})`],
            ["saka", `${s.tanggalSakaSunda} ${bulanSakaPanjang(jd)} (tĕmbĕy ${tahunSakaSunda2tembey(s.tahunSakaSunda)})`],
            ["hijriah", dataHari(jd).hijriah],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: () => [],

    miniLain: (jd, utama) => [
        utama === "gregorian" ? htmlTanggalCaka(jd2cakaSunda(jd).tanggalCakaSunda) : tanggalGregPendek(jd),
        daftar_pancawaraSunda[jd2w5Sunda(jd)],
    ],
    kolomMini: jd => daftar_wukuSunda[jd2wukuSunda(jd)],
    subBulan: b => [`wuku ${rentangCetak(daftar_wukuSunda[jd2wukuSunda(b.jdAwal)], daftar_wukuSunda[jd2wukuSunda(b.jdAkhir)])}`],

    ringkasan(info) {
        const c = jd2cakaSunda(info.jdAwal).tahunCakaSunda, s = jd2sakaSunda(info.jdAwal).tahunSakaSunda;
        return [
            ["tahun Caka", rentangCetak(namaTahunCaka(c), namaTahunCaka(jd2cakaSunda(info.jdAkhir).tahunCakaSunda))],
            ["kala candra tĕmbĕy", rentangCetak(tahunCakaSunda2tembey(c), tahunCakaSunda2tembey(jd2cakaSunda(info.jdAkhir).tahunCakaSunda))],
            ["naktu taun", teksNaktu(naktuTaunCakaSunda(c))],
            ["windu", teksWindu(c)],
            ["induṅ poé", teksIndungPoe(c)],
            ["tahun Saka", `${rentangCetak(s, jd2sakaSunda(info.jdAkhir).tahunSakaSunda)} (${isKabisatSakaSunda(s) ? "kabisat" : "biasa"})`],
            ["kala surya tĕmbĕy", rentangCetak(tahunSakaSunda2tembey(s), tahunSakaSunda2tembey(jd2sakaSunda(info.jdAkhir).tahunSakaSunda))],
        ];
    },
    keterangan: [
        `<b>Taṅgal Caka.</b> 1s&ndash;15s: suklapaksa (paro terang); 1k&ndash;15k: krĕsnapaksa (paro gelap).
        Saka Sunda adalah kalender surya, Caka Sunda kalender candra.`,
        `<b>Poé.</b> Nama hari memakai saptawara dan pañcawara pawukon Sunda; "poé pasar" memakai pasaran
        sehari-hari, yang dipakai hitungan jejem, numbuk, dan naptu Kampung Kuta (Fendi Rizal dkk.).`,
        `<b>Hari raya.</b> Kalender Sunda di sini tidak memuat hari raya; hanya libur nasional pasti yang dicantumkan.`,
    ],
};