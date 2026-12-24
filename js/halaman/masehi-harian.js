"use strict";

// =============================================================================
// halaman/masehi-harian.js - adaptor kalender sobek dan almanak Masehi
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/masehi.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_MASEHI }).
// utamaSendiri: kalender utama Gregorian di sini proleptik (sistem/masehi.js),
// bukan tanggal Masehi sejarah yang dipakai mesin untuk halaman lain.
//
// Butuh fungsi dari halaman/masehi.js (kalDasar, kalHuruf, kalLain,
// teksTanggalMasehi, teksRomawi, hariRayaHari, merahHari, teksAUC, teksEra).
// =============================================================================

// Bulan dan tahun menurut kalender utama ("Desember 2026", "Ianuarius MMDCCLXXX a.u.c.")
function bulanUtamaMasehi(jd, utama) {
    const d = jd2masehi(kalDasar(utama), jd);
    if (utama === "romawi") return `${bulanRomawi(d.bulan, d.tahun)} ${angkaRomawi(tahunAUC(d.tahun))} a.u.c.`;
    return `${daftar_bulanGreg[d.bulan]} ${teksTahunMasehi(d.tahun)}`;
}

const ADAPTOR_MASEHI = {
    nama: "Masehi",
    logo: "assets/marshall-web-masehi.png",
    utamaSendiri: true,
    hariMini: ["mg", "sn", "sl", "rb", "km", "jm", "sb"],
    hariMiniPanjang: daftar_hariMasehi.slice(1),

    angka: (jd, utama) => {
        const isi = utama === "romawi" ? teksRomawi(jd, true) : `${jd2masehi(utama, jd).tanggal}`;
        return `<span class="${merahHari(jd, utama) ? "angka-merah" : ""}">${isi}</span>`;
    },
    judulBulan: (b, info) => bulanUtamaMasehi(b.jdAwal, info.utama),
    bulanSistem: jd => `${daftar_bulanGreg[jd2masehi("julian", jd).bulan]} ${teksTahunMasehi(jd2masehi("julian", jd).tahun)} J`,
    // pendamping: Julian bila utama Gregorian/Julian Terevisi, Gregorian bila utama Julian/Romawi/Symmetry454
    pendamping: (jd, utama) => ["julian", "romawi", "symmetry454"].includes(utama)
        ? `${daftar_bulanGreg[jd2masehi("gregorian", jd).bulan]} ${teksTahunMasehi(jd2masehi("gregorian", jd).tahun)}`
        : ADAPTOR_MASEHI.bulanSistem(jd),
    namaHari: jd => `${daftar_hariMasehi[jd2hariPekan(jd) + 1]} <i>${daftar_hariLatin[jd2hariPekan(jd) + 1]}</i>`,
    sub: (jd, utama) => {
        const d = jd2masehi(kalHuruf(utama), jd);
        const huruf = hurufHariMasehi(kalHuruf(utama), d.tahun, d.bulan, d.tanggal).toLowerCase();
        return `${teksRomawi(jd)} &middot; huruf ${huruf}`;
    },
    // libur nasional ditambahkan mesin; di sini hanya hari raya komputus
    hariRaya: jd => hariRayaHari(jd).filter(h => !h.startsWith('<span class="libur">')),

    keteranganSobek: (jd, utama) => [
        kalLain(utama).map(k => `${daftar_kalenderMasehi[k].nama} ${teksTanggalMasehi(k, jd)}`).join(" &middot; "),
        `${daftar_hariGerejawi[jd2hariPekan(jd) + 1]} &middot; hari ke-${jd2masehi(kalDasar(utama), jd).hariKe}
            &middot; ISO ${teksISO(jd)}${utama === "symmetry454" ? "" : ` &middot; Symmetry454 ${teksTanggalMasehi("symmetry454", jd)}`}`,
        Object.values(teksEra(jd)).filter(Boolean).join(" &middot; "),
    ],
    unsurSobek: () => [],
    rincianSobek: jd => {
        const t = jd2masehi("gregorian", jd).tahun;
        return `<b>huruf dominikal ${teksTahunMasehi(t)}:</b> G ${hurufDominikal("gregorian", t)}, J ${hurufDominikal("julian", t)},
            JT ${hurufDominikal("julianTerevisi", t)} &middot; <b>bilangan emas:</b> ${bilanganEmas(t)}`;
    },

    kolom(jd) {
        const w = jd2hariPekan(jd) + 1;
        return [
            { judul: "hari", baris: [
                ["Indonesia", daftar_hariMasehi[w]], ["Latin", daftar_hariLatin[w]], ["gerejawi", daftar_hariGerejawi[w]],
                ["pekan ISO", teksISO(jd)]] },
            { judul: "huruf", baris: KAL_MASEHI.map(k => {
                const d = jd2masehi(k, jd);
                return [daftar_kalenderMasehi[k].nama, `${hurufHariMasehi(k, d.tahun, d.bulan, d.tanggal).toLowerCase()}
                    (tahun ${hurufDominikal(k, d.tahun)}), hari ke-${d.hariKe}`];
            }) },
        ];
    },
    tabel(jd) {
        const tJ = jd2masehi("julian", jd).tahun;
        return { judul: "tanggal", baris: [
            ...[...KAL_MASEHI, "symmetry454"].map(k => [daftar_kalenderMasehi[k].nama.toLowerCase(), teksTanggalMasehi(k, jd)]),
            ["romawi", `${teksRomawi(jd)} ${teksAUC(tJ)}`],
            ["era", Object.values(teksEra(jd)).filter(Boolean).join(", ")],
            ["julian day", `${jd + 0.5}`],
        ] };
    },
    rincian: () => [],

    miniLain: (jd, utama) => [
        ["julian", "romawi", "symmetry454"].includes(utama) ? `G ${teksTanggalMasehi("gregorian", jd, true)}` : `J ${teksTanggalMasehi("julian", jd, true)}`,
    ],
    kolomMini: jd => `pekan ${pekanISO(jd + 1).pekan}`,
    subBulan: (b, info) => {
        const kh = kalHuruf(info.utama);
        return [`huruf dominikal ${hurufDominikal(kh, jd2masehi(kh, b.jdAwal).tahun)}`];
    },

    ringkasan(info) {
        const t = jd2masehi(kalDasar(info.utama), info.jdAwal).tahun;
        const tG = jd2masehi("gregorian", info.jdAwal).tahun;
        return [
            ...KAL_MASEHI.map(k => [daftar_kalenderMasehi[k].nama,
                `${kabisatMasehi(k, t) ? "kabisat" : "biasa"}, huruf dominikal ${hurufDominikal(k, t)}`]),
            ["Symmetry454", `${kabisatMasehi("symmetry454", tG) ? "kabisat (371 hari)" : "biasa (364 hari)"}`],
            ["pekan ISO", `${jumlahPekanISO(tG)} pekan`],
            ["ab urbe condita", tahunAUC(jd2masehi("julian", info.jdAwal).tahun)],
            ["era", Object.values(teksEra(info.jdAwal)).filter(Boolean).join(", ")],
            ["bilangan emas", bilanganEmas(tG)],
            ["Paskah", `${teksTanggalMasehi("gregorian", jdPaskahGregorian(tG))} (Barat),
                ${teksTanggalMasehi("gregorian", jdPaskahJulian(tG))} (Ortodoks)`],
        ];
    },
    keterangan: [
        `<b>Kalender.</b> Gregorian, Julian, dan Julian Terevisi dihitung proleptik dengan tahun astronomis
        (0 = 1 SM). Tanggal Romawi memakai bulan Julian dengan tahun ab urbe condita (a.u.c.).`,
        `<b>Huruf hari.</b> Huruf a&ndash;g diberikan berurutan mulai 1 Januari; huruf hari Minggu adalah huruf
        dominikal tahun itu. Tahun kabisat mempunyai dua huruf dominikal; yang kedua berlaku mulai 25 Februari.`,
        `<b>Symmetry454 dan ISO.</b> Symmetry454 (Irv Bromberg) membagi tahun menjadi bulan 4-5-4 pekan yang
        selalu mulai Senin; tahun kabisatnya mendapat satu pekan di Desember. Tanggal pekan ISO 8601 ditulis
        tahun-W(pekan)-hari, hari 1 = Senin.`,
        `<b>Era.</b> Holosen (HE) = tahun + 10000; era Jepang sejak 1873; tahun takhta Britania dihitung dari
        ulang tahun naik takhta; Minguo sejak 1912; Buddha Thai (BE) = tahun + 543 sejak 1941.`,
        `<b>Hari raya.</b> Paskah Barat dengan komputus Gregorian, Paskah Ortodoks dengan komputus Julian.`,
    ],
};