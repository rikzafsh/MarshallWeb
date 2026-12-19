"use strict";

// =============================================================================
// halaman/batak-harian.js - adaptor kalender sobek dan almanak Batak (Parhalaan)
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/batak.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_BATAK }).
// Hari yang ditandai: bona ni taon (tahun baru) dan bona ni bulan.
//
// Butuh fungsi dari halaman/batak.js (faseHari, jamWIB, kelasHariBatak).
// =============================================================================

function bulanBatakPanjang(jd) {
    const b = jd2batak(jd);
    return `${bernomor(daftar_bulanBatak, b.bulan)} ${b.tahun}`;
}

function faseBatak(jd) {
    return faseHari(jd).map(f =>
        `<span class="${f.jenis === "ijtimak" ? "fase-ijtimak" : "fase-purnama"}">${f.jenis === "ijtimak" ? "●" : "○"}</span> ${f.jenis} ${jamWIB(f.saat)} WIB`);
}

const ADAPTOR_BATAK = {
    nama: "Batak",
    logo: "assets/marshall-web-batak.png",
    hariMini: ["ar", "su", "an", "mu", "bo", "si", "sa"],
    hariMiniPanjang: daftar_saptawaraBatak.slice(1),

    angka: jd => {
        const b = jd2batak(jd);
        return `<span class="${kelasHariBatak(b)}">${b.hari}</span>`;
    },
    judulBulan: b => bulanBatakPanjang(b.jdAwal),
    bulanSistem: jd => {
        const b = jd2batak(jd);
        return `${daftar_bulanBatak[b.bulan]} ${b.tahun}`;
    },
    namaHari: jd => `${daftar_saptawaraBatak[(jd2hariPekan(jd) + 1)]} &middot; ${daftar_hariBatak[jd2batak(jd).hari]}`,
    sub: (jd, utama) => {
        const awal = utama === "gregorian" ? `${jd2batak(jd).hari} ${bulanBatakPanjang(jd)} &middot; ` : "";
        return `${awal}pomersa ${bernomor(daftar_pomersaBatak, jd2pomersaBatak(jd))}`;
    },
    hariRaya(jd) {
        const b = jd2batak(jd);
        if (b.hari !== 1) return [];
        return [b.bulan === 1 ? "bona ni taon (Tahun Baru Batak)" : `bona ni bulan ${daftar_bulanBatak[b.bulan]}`];
    },

    keteranganSobek: (jd, utama) => [
        ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
        ...faseBatak(jd),
    ],
    unsurSobek: () => [],
    rincianSobek: () => "",

    kolom(jd) {
        const b = jd2batak(jd);
        return [
            { judul: "ari", baris: [
                ["ari parhalaan", `${superscript(b.hari)}${daftar_hariBatak[b.hari]}`],
                ["ari pekan", daftar_saptawaraBatak[(jd2hariPekan(jd) + 1)]],
                ["bulan", b.hari <= 15 ? "terang" : "gelap"]] },
            { judul: "langit", baris: [
                ["pomersa", bernomor(daftar_pomersaBatak, jd2pomersaBatak(jd))],
                ["fase", faseBatak(jd).join("<br>") || "&ndash;"]] },
        ];
    },
    tabel(jd, utama) {
        return { judul: "tanggal", baris: [
            ["batak", `${ADAPTOR_BATAK.angka(jd)} ${bulanBatakPanjang(jd)}`],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: () => [],

    miniLain: (jd, utama) => [utama === "gregorian" ? ADAPTOR_BATAK.angka(jd) : tanggalGregPendek(jd)],
    kolomMini: jd => daftar_pomersaBatak[jd2pomersaBatak(jd)],
    subBulan(b) {
        const fase = [];
        for (let jd = b.jdAwal; jd <= b.jdAkhir; jd++) {
            for (const f of faseHari(jd)) fase.push(`${f.jenis} ${tanggalGregPendek(jd)} ${jamWIB(f.saat)}`);
        }
        return [`${fase.join(" &middot; ") || "&ndash;"} (WIB)`];
    },

    ringkasan(info) {
        const a = jd2batak(info.jdAwal).tahun, z = jd2batak(info.jdAkhir).tahun;
        return [
            ["taon Batak", rentangCetak(a, z)],
            ["jenis", tahunBatakPanjang(a) ? "taon panjang (13 bulan, lamadu)" : "taon 12 bulan"],
            ["jam Batak Toba", daftar_jamBatakToba.map(([nama, jam]) => `${String(jam).padStart(2, "0")}.00 ${nama}`).join("; ")],
        ];
    },
    keterangan: [
        `<b>Ari.</b> Angka <span class="hari-terang">merah</span>: hari 1&ndash;15 (bulan terang);
        <span class="hari-gelap">hitam</span>: 16&ndash;30 (bulan gelap). Bona ni bulan sehari sesudah ijtimak (WIB).`,
        `<b>Sumber.</b> Nama bulan, hari, jam, dan pomersa menurut Fadly Rahmadi (2022). Bona ni taon adalah
        bulan pertama yang ijtimaknya pada atau sesudah 15 Februari (dugaan dari Tahun Baru Batak 2008&ndash;2022);
        para datu menetapkannya dengan pengamatan, sehingga tanggal dapat berbeda satu-dua hari.`,
    ],
};