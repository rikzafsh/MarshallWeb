"use strict";

// =============================================================================
// halaman/sasak-harian.js - adaptor kalender sobek dan almanak Rowot Sasak
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/sasak.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_SASAK }).
// Hari yang ditandai: ngandaṅ rowot (awal tahun rowot) dan awal tiap mangsĕ.
//
// Butuh fungsi dari halaman/sasak.js (dataHari, namaTahunSasak, teksMangse).
// =============================================================================

function bulanSasakPanjang(jd) {
    const s = jd2sasak(jd);
    return `${bernomor(daftar_bulanSasak, s.bulanSasak)} ${namaTahunSasak(s.tahunSasak)}`;
}

function wukuSasak(jd) {
    return bernomor(daftar_wukuSasak, jd2wuku(jd));
}

function neptuSasak(jd) {
    return neptu_saptawara[jd2w7(jd)] + neptu_pancawara[jd2w5(jd)];
}

const ADAPTOR_SASAK = {
    nama: "Sasak",
    logo: "assets/marshall-web-sasak.png",
    hariMini: ["ah", "sn", "sl", "rb", "km", "jm", "st"],
    hariMiniPanjang: daftar_hariSasak.slice(1),

    angka: jd => `${jd2sasak(jd).tanggalSasak}`,
    judulBulan: b => bulanSasakPanjang(b.jdAwal),
    bulanSistem: jd => {
        const s = jd2sasak(jd);
        return `${daftar_bulanSasak[s.bulanSasak]} ${s.tahunSasak}`;
    },
    namaHari: jd => `${daftar_hariSasak[jd2w7(jd)]} ${daftar_pancawaraSasak[jd2w5(jd)]}`,
    sub: (jd, utama) => {
        const awal = utama === "gregorian" ? `${jd2sasak(jd).tanggalSasak} ${bulanSasakPanjang(jd)} &middot; ` : "";
        return `${awal}wuku ${wukuSasak(jd)} &middot; nĕptu ${neptuSasak(jd)}`;
    },
    hariRaya(jd) {
        const m = jd2mangseSasak(jd);
        const hasil = [];
        if (m.ngandang.jd === jd) hasil.push(`ngandaṅ rowot (tahun rowot ${m.tahunRowot})`);
        if (m.hariMangse === 1) hasil.push(`awal mangsĕ ${daftar_mangseSasak[m.mangse]}`);
        return hasil;
    },

    keteranganSobek(jd, utama) {
        const f = dataHari(jd);
        const m = jd2mangseSasak(jd);
        return [
            ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
            `${f.hijriah} &middot; mangsĕ ${f.mangse} &middot; ${daftar_musimSasak[m.musim]}`,
        ];
    },
    unsurSobek(jd) {
        const f = dataHari(jd);
        return [
            ["wara 1", f.ekawara], ["wara 2", f.dwiwara], ["wara 3", f.triwara], ["wara 4", f.caturwara],
            ["wara 6", f.sadwara], ["wara 8", f.astawara], ["wara 9", f.sangawara], ["wara 10", f.dasawara],
            ["èṅkĕl", daftar_engkelSasak[jd2ringkelWuku(jd)]], ["mangsĕ", f.mangse],
        ];
    },
    rincianSobek: jd => `<b>tanda mangsĕ:</b> ${daftar_tandaMangseSasak[jd2mangseSasak(jd).mangse] || "&ndash;"}`,

    kolom(jd) {
        const f = dataHari(jd);
        return [
            { judul: "wewaran", baris: [
                ["wara 1", f.ekawara], ["wara 2", f.dwiwara], ["wara 3", f.triwara], ["wara 4", f.caturwara],
                ["wara 5", f.pancawara], ["wara 6", f.sadwara],
                ["wara 7", `${daftar_hariSasak[jd2w7(jd)]}${subscript(neptu_saptawara[jd2w7(jd)])}`],
                ["wara 8", f.astawara], ["wara 9", f.sangawara], ["wara 10", f.dasawara]] },
            { judul: "pawukon dan mangsĕ", baris: [
                ["wuku", wukuSasak(jd)], ["èṅkĕl", daftar_engkelSasak[jd2ringkelWuku(jd)]],
                ["nĕptu", neptuSasak(jd)], ["mangsĕ", f.mangse],
                ["musim", daftar_musimSasak[jd2mangseSasak(jd).musim]],
                ["tahun rowot", jd2mangseSasak(jd).tahunRowot]] },
        ];
    },
    tabel(jd, utama) {
        return { judul: "taṅgal", baris: [
            ["sasak", `${jd2sasak(jd).tanggalSasak} ${bulanSasakPanjang(jd)}`],
            ["hijriah", dataHari(jd).hijriah],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: jd => [
        { judul: "tanda mangsĕ", html: daftar_tandaMangseSasak[jd2mangseSasak(jd).mangse] },
    ],

    miniLain: (jd, utama) => [
        utama === "gregorian" ? `${jd2sasak(jd).tanggalSasak}/${jd2sasak(jd).bulanSasak}` : tanggalGregPendek(jd),
        daftar_pancawaraSasak[jd2w5(jd)],
    ],
    kolomMini: jd => daftar_wukuSasak[jd2wuku(jd)],
    subBulan: b => [`wuku ${rentangCetak(daftar_wukuSasak[jd2wuku(b.jdAwal)], daftar_wukuSasak[jd2wuku(b.jdAkhir)])}
        &middot; mangsĕ ${rentangCetak(teksMangse(jd2mangseSasak(b.jdAwal)), teksMangse(jd2mangseSasak(b.jdAkhir)))}`],

    ringkasan(info) {
        const a = jd2sasak(info.jdAwal).tahunSasak, z = jd2sasak(info.jdAkhir).tahunSasak;
        const ma = jd2mangseSasak(info.jdAwal), mz = jd2mangseSasak(info.jdAkhir);
        return [
            ["tahun Sasak", rentangCetak(namaTahunSasak(a), namaTahunSasak(z))],
            ["tahun rowot", rentangCetak(ma.tahunRowot, mz.tahunRowot)],
            ["ngandaṅ", rentangCetak(tanggalGregPanjang(ma.ngandang.jd), tanggalGregPanjang(mz.ngandang.jd))],
        ];
    },
    keterangan: [
        `<b>Taṅgal Sasak.</b> Tanggal Hijriah windon (pola delapan tahun) seperti di halaman Rowot Sasak.`,
        `<b>Mangsĕ.</b> Dua belas mangsĕ dihitung dari ngandaṅ rowot (terbitnya bintang rowot); hari
        ngandaṅ dan awal tiap mangsĕ ditandai sebagai hari penting.`,
        `<b>Angka kecil.</b> Angka di bawah nama adalah nĕptu; nĕptu hari = nĕptu hari pekan + nĕptu pasaran.`,
    ],
};