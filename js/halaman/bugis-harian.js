"use strict";

// =============================================================================
// halaman/bugis-harian.js - adaptor kalender sobek dan almanak Bugis (bilaṅ tauṅ)
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/bugis.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_BUGIS }).
// Hari yang ditandai: awal tiap putaran bilaṅ (bilaṅ duappulo ke-1).
//
// Butuh fungsi dari halaman/bugis.js (dataHari).
// =============================================================================

function bulanBugisPanjang(jd) {
    const b = jd2bugis(jd);
    return `${bernomor(daftar_bulanBugis, b.bulanBugis)} ${b.tahunBugis}`;
}

const ADAPTOR_BUGIS = {
    nama: "Bugis",
    logo: "assets/marshall-web-bugis.png",
    hariMini: daftar_hariPekanBugis.slice(1).map(h => h.slice(0, 2)),
    hariMiniPanjang: daftar_hariPekanBugis.slice(1),

    angka: jd => `${jd2bugis(jd).tanggalBugis}`,
    judulBulan: b => bulanBugisPanjang(b.jdAwal),
    bulanSistem: jd => {
        const b = jd2bugis(jd);
        return `${daftar_bulanBugis[b.bulanBugis]} ${b.tahunBugis}`;
    },
    namaHari: jd => `${daftar_hariPekanBugis[jd2w7(jd)]} ${daftar_bilangDuappulo[jd2bilangDuappulo(jd)]}`,
    sub: (jd, utama) => {
        const nb = jd2nb(jd);
        const awal = utama === "gregorian" ? `${jd2bugis(jd).tanggalBugis} ${bulanBugisPanjang(jd)} &middot; ` : "";
        return `${awal}poṅ ${daftar_putaranBilang[nb2putaranBilang(nb)]} &middot; daur ${nb}/60`;
    },
    hariRaya: jd => jd2bilangDuappulo(jd) === 1 ? [`awal putaran ${daftar_putaranBilang[jd2putaranBilang(jd)]}`] : [],

    keteranganSobek(jd, utama) {
        const f = dataHari(jd);
        return [
            ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
            `${f.hijriah} &middot; hijriah Bugis ${f.hijriahBugis}`,
            `jåwå ${f.jawa} &middot; ${f.pasaran}`,
        ];
    },
    unsurSobek(jd) {
        const f = dataHari(jd);
        return [
            ["bilaṅ duappulo", f.duappulo], ["putaran", f.putaran], ["bilaṅ tĕllu", f.tellu], ["bilaṅ ĕppa", f.eppa],
            ["bilaṅ lima", f.lima], ["bilaṅ aséra", f.asera], ["daur 60", f.nb], ["hijriah Bugis", f.hijriahBugis],
        ];
    },
    rincianSobek: () => "",

    kolom(jd) {
        const f = dataHari(jd);
        return [
            { judul: "bilaṅ", baris: [
                ["bilaṅ tĕllu", f.tellu], ["bilaṅ ĕppa", f.eppa], ["bilaṅ lima", f.lima],
                ["bilaṅ aséra", f.asera], ["bilaṅ duappulo", f.duappulo], ["putaran", f.putaran], ["daur 60", f.nb]] },
            { judul: "hari", baris: [
                ["hari pekan", daftar_hariPekanBugis[jd2w7(jd)]], ["dinå pasaran", f.pasaran], ["taṅgal Jawa", f.jawa]] },
        ];
    },
    tabel(jd, utama) {
        const f = dataHari(jd);
        return { judul: "taṅgal", baris: [
            ["bugis", `${jd2bugis(jd).tanggalBugis} ${bulanBugisPanjang(jd)}`],
            ["hijriah Bugis", f.hijriahBugis],
            ["hijriah", f.hijriah],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: () => [],

    miniLain: (jd, utama) => [
        utama === "gregorian" ? `${jd2bugis(jd).tanggalBugis}/${jd2bugis(jd).bulanBugis}` : tanggalGregPendek(jd),
        daftar_bilangDuappulo[jd2bilangDuappulo(jd)],
    ],
    subBulan: (b, info) => [`${b.jdAkhir - b.jdAwal + 1} hari &middot; tahun ${panjangTahunBugis(jd2bugis(b.jdAwal).tahunBugis)} hari`],

    ringkasan(info) {
        const a = jd2bugis(info.jdAwal).tahunBugis, z = jd2bugis(info.jdAkhir).tahunBugis;
        const panjang = t => `${t}: ${panjangTahunBugis(t)} hari${isKabisatBugis(t) ? " (kabisat)" : ""}`;
        return [
            ["tahun Bugis", rentangCetak(panjang(a), panjang(z))],
            ["angka tahun", `Masehi &minus; ${BUGIS_SELISIH_TAHUN}, sejak 1 sarawanai`],
        ];
    },
    keterangan: [
        `<b>Bilaṅ tauṅ.</b> Tahun surya Bugis dengan angka tahun Masehi &minus; ${BUGIS_SELISIH_TAHUN}, dimulai 1 sarawanai.`,
        `<b>Bilaṅ.</b> Siklus hari Bugis: bilaṅ tĕllu, ĕppa, lima, aséra, duappulo (20 hari, dalam tiga putaran
        menjadi daur 60). Awal tiap putaran ditandai sebagai hari penting.`,
    ],
};