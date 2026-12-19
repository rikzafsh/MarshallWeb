"use strict";

// =============================================================================
// halaman/jawa-harian.js - adaptor kalender sobek dan almanak Jawa Mataraman
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/jawa.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_JAWA }).
//
// Hari raya Jawa yang dicantumkan (tanggal tetap dalam kalender Jawa):
// 1 Surå (tahun baru), Garĕbĕg Mulud (12 Mulud), Garĕbĕg Påså (1 Sawal),
// Garĕbĕg Bĕsar (10 Bĕsar).
//
// Butuh fungsi dari halaman/jawa.js (dataHari, kumpulkanPrimbon, htmlNagaSasi).
// =============================================================================

const HARI_RAYA_JAWA = [
    { bulan: 1, tanggal: 1, nama: "1 Surå (tahun baru Jawa)" },
    { bulan: 3, tanggal: 12, nama: "Garĕbĕg Mulud" },
    { bulan: 10, tanggal: 1, nama: "Garĕbĕg Påså" },
    { bulan: 12, tanggal: 10, nama: "Garĕbĕg Bĕsar" },
];

function bulanJawaPanjang(jd) {
    const { bulanJawa: m, tahunJawa: t } = jd2jawa(jd);
    const no = tahunJawa2noTahunJawa(t);
    return `${superscript(m)}${daftar_bulanJawa[m]}${subscript(neptu_bulanJawa[m])} ${daftar_tahunJawa[no]} ${t}`;
}

function wukuPanjangJawa(jd) {
    return `${superscript(jd2wuku(jd))}${daftar_wuku[jd2wuku(jd)]}`;
}

function neptuHariJawa(jd) {
    return neptu_saptawara[jd2w7(jd)] + neptu_pancawara[jd2w5(jd)];
}

// Hari baik per kegiatan dihitung per bulan Jawa (seperti di halaman), lalu
// dibalik menjadi daftar kegiatan per hari. Disimpan per awal bulan.
const _hariBaikJawa = new Map();
function kegiatanBaikJawa(jd) {
    const { bulanJawa, tahunJawa } = jd2jawa(jd);
    const awal = jawa2jd(1, bulanJawa, tahunJawa);
    if (!_hariBaikJawa.has(awal)) {
        const akhir = bulanJawa === 12 ? jawa2jd(1, 1, tahunJawa + 1) - 1 : jawa2jd(1, bulanJawa + 1, tahunJawa) - 1;
        const perHari = new Map();
        for (const grup of DAFTAR_KEGIATAN) {
            for (const k of grup.items) {
                for (const [j] of cariHariBaik_SAW(k.id, awal, akhir, k.batas ?? BATAS_HARI_BAIK_DEFAULT)) {
                    if (!perHari.has(j)) perHari.set(j, new Map());
                    const g = perHari.get(j);
                    if (!g.has(grup.kategori)) g.set(grup.kategori, []);
                    g.get(grup.kategori).push(k.label);
                }
            }
        }
        _hariBaikJawa.set(awal, perHari);
    }
    const hari = _hariBaikJawa.get(awal).get(jd);
    return hari ? [...hari].map(([kategori, label]) => `<b>${kategori}:</b> ${label.join(", ")}`) : [];
}

const ADAPTOR_JAWA = {
    nama: "Jawa",
    logo: "assets/marshall-web-jawa-mataraman.png",
    hariMini: ["ak", "sn", "sl", "rb", "km", "jm", "st"],
    hariMiniPanjang: daftar_saptawara.slice(1),

    angka: (jd, utama) => `${tanggalUtamaJawa(jd, utama)}`,
    judulBulan: (b, info) => {
        if (info.utama === "pranataMangsa") {
            const m = jd2pranataMangsa(b.jdAwal);
            return `${bernomor(daftar_masaWuku, m.bulanMangsa)} ${m.tahunMangsa}`;
        }
        if (info.utama === "masaWuku") {
            const m = jd2masaWuku(b.jdAwal);
            return `${bernomor(daftar_masaWuku, m.masaWuku)} ${jd2tahunMutlakMasaWuku(b.jdAwal)} ${daftar_paliWarsa[m.tahunMasaWuku]}`;
        }
        return bulanJawaPanjang(b.jdAwal);
    },
    bulanSistem: jd => {
        const { bulanJawa, tahunJawa } = jd2jawa(jd);
        return `${daftar_bulanJawa[bulanJawa]} ${tahunJawa}`;
    },
    namaHari: jd => `${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]}`,
    sub: (jd, utama) => {
        const awal = utama !== "jawa" ? `${jd2tanggalJawa(jd)} ${bulanJawaPanjang(jd)} &middot; ` : "";
        return `${awal}wuku ${wukuPanjangJawa(jd)} &middot; nĕptu ${neptuHariJawa(jd)}`;
    },
    hariRaya: jd => {
        const { tanggalJawa, bulanJawa } = jd2jawa(jd);
        return HARI_RAYA_JAWA.filter(h => h.bulan === bulanJawa && h.tanggal === tanggalJawa).map(h => h.nama);
    },

    keteranganSobek(jd, utama) {
        const f = dataHari(jd, "jawa");
        return [
            ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
            `${f.hijriah} &middot; watak taṅgal ${f.watakTanggal}`,
            `måså wuku ${f.masaWuku} &middot; pranåtåmåṅså ${f.pranataMangsa}`,
            `ramal nabi ${capFirst(daftar_ramalNabi[jd2neptu75w(jd) - 6])} &middot; lintaṅ ${f.lintang}`,
        ];
    },
    unsurSobek(jd) {
        const f = dataHari(jd, "jawa");
        return [
            ["ékåwårå", f.ekawara], ["dwiwårå", f.dwiwara], ["triwårå", f.triwara], ["caturwårå", f.caturwara],
            ["pariṅkĕlan", f.sadwara], ["padéwan", f.astawara], ["padaṅon", f.sangawara], ["dåsåwårå", f.dasawara],
            ["påñcåsudå", f.pancasudaAsli], ["p.s. pawukon", f.pancasudaPawukon], ["rakam", f.rakam],
            ["paarasan", f.paarasan], ["riṅkĕl", daftar_ringkelWuku[jd2ringkelWuku(jd)]],
        ];
    },
    rincianSobek(jd) {
        const primbon = kumpulkanPrimbon(jd).map(v => v.name);
        return `<b>primbon:</b> ${primbon.join(", ") || "&ndash;"}. <b>ᴡɢ:</b> ${data_wariga_gemet[jd2np(jd)]?.teks || "&ndash;"}`;
    },

    kolom(jd) {
        const f = dataHari(jd, "jawa");
        return [
            { judul: "wewaran", baris: [
                ["ékåwårå", f.ekawara], ["dwiwårå", f.dwiwara], ["triwårå", f.triwara], ["caturwårå", f.caturwara],
                ["pasaran", f.pancawara], ["pariṅkĕlan", f.sadwara],
                ["saptåwårå", `${daftar_saptawara[jd2w7(jd)]}${subscript(neptu_saptawara[jd2w7(jd)])}`],
                ["padéwan", f.astawara], ["padaṅon", f.sangawara], ["dåsåwårå", f.dasawara]] },
            { judul: "pawukon", baris: [
                ["wuku", wukuPanjangJawa(jd)], ["riṅkĕl", daftar_ringkelWuku[jd2ringkelWuku(jd)]],
                ["påñcåsudå asli", f.pancasudaAsli], ["p.s. pawukon", f.pancasudaPawukon], ["rakam", f.rakam],
                ["paarasan", f.paarasan], ["lintaṅ", f.lintang], ["watak taṅgal", f.watakTanggal],
                ["nĕptu", neptuHariJawa(jd)], ["ramal nabi", capFirst(daftar_ramalNabi[jd2neptu75w(jd) - 6])]] },
        ];
    },
    tabel(jd, utama) {
        const f = dataHari(jd, "jawa");
        return { judul: "taṅgal dan måså", baris: [
            ["jåwå", `${jd2tanggalJawa(jd)} ${bulanJawaPanjang(jd)}`],
            ["hijriah", f.hijriah],
            ["måså wuku", f.masaWuku],
            ["pranåtåmåṅså", f.pranataMangsa],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: jd => [
        { judul: "primbon", html: kumpulkanPrimbon(jd).map(v => v.name).join(", ") },
        { judul: "wariga gĕmĕt", html: `${data_wariga_gemet[jd2np(jd)]?.teks || ""}
            <br><b>wuku ${daftar_wuku[jd2wuku(jd)]}:</b> ${data_wariga_gemet_wuku[jd2wuku(jd)]?.teks || "&ndash;"}` },
        { judul: "dinå bĕcik kaṅgo", html: kegiatanBaikJawa(jd).join("<br>") },
    ],

    miniLain: (jd, utama) => [
        utama === "gregorian" ? `${jd2tanggalJawa(jd)}/${jd2jawa(jd).bulanJawa}` : tanggalGregPendek(jd),
        daftar_pancawara[jd2w5(jd)],
    ],
    kolomMini: jd => daftar_wuku[jd2wuku(jd)],
    subBulan: b => [`wuku ${rentangCetak(daftar_wuku[jd2wuku(b.jdAwal)], daftar_wuku[jd2wuku(b.jdAkhir)])}`],
    catatanBulan: b => htmlNagaSasi(jd2jawa(b.jdAwal).bulanJawa),

    ringkasan(info) {
        const a = jd2jawa(info.jdAwal).tahunJawa, z = jd2jawa(info.jdAkhir).tahunJawa;
        const nama = t => `${daftar_tahunJawa[tahunJawa2noTahunJawa(t)]} ${t}`;
        const awalTahun = jd2hariAwalTahunJawa(info.jdAwal);
        return [
            ["tahun Jawa", rentangCetak(nama(a), nama(z))],
            ["windu", bernomor(daftar_windu4, jd2windu4Jawa(info.jdAwal))],
            ["lambang tahun", daftar_lambangTahun[jd2w7(awalTahun)]],
            ["wuku tahun", bernomor(daftar_wuku, jd2wuku(awalTahun))],
            ["kurup", (() => { const k = jd2kurupJawa(info.jdAwal);
                return `alip ${daftar_saptawara_kurup_lengkap[k.w7]} ${daftar_pancawara[k.w5]}`; })()],
        ];
    },
    keterangan: [
        `<b>Angka kecil.</b> Angka di bawah nama (mis. lĕgi<sub>5</sub>) adalah nĕptu; angka di atas
        (mis. <sup>3</sup>mulud) adalah nomor urut. Nĕptu hari = nĕptu saptåwårå + nĕptu pasaran.`,
        `<b>Hari raya.</b> Yang dicantumkan: 1 Surå, Garĕbĕg Mulud (12 Mulud), Garĕbĕg Påså (1 Sawal),
        dan Garĕbĕg Bĕsar (10 Bĕsar) menurut kalender Jawa Mataraman ini.`,
        `<b>Primbon dan dinå bĕcik.</b> Primbon dan wariga gĕmĕt (ᴡɢ) seperti di halaman web. "Dinå bĕcik kaṅgo"
        adalah kegiatan yang hari ini termasuk hari terbaiknya dalam bulan Jawa itu.`,
    ],
};