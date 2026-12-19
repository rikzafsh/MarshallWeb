"use strict";

// =============================================================================
// halaman/tengger-harian.js - adaptor kalender sobek dan almanak Tĕṅgĕr
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/tengger.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_TENGGER }).
//
// Butuh fungsi dari halaman/tengger.js (dataHari, namaSasihTengger,
// htmlTanggalTengger, teksTanggalTengger, teksSangkerTengger, htmlTanggalBali).
// =============================================================================

function sasihTenggerPanjang(jd) {
    const t = jd2tengger(jd);
    return `${superscript(t.urutan)}${namaSasihTengger(t.sasih, t.sisipan)} ${t.tahun}`;
}

// "pĕnaṅgal 5", "purnama", "mecak 14/15"
function teksParoTengger(jd) {
    const t = jd2tengger(jd);
    return t.keterangan >= 3 ? daftar_keteranganTanggalTengger[t.keterangan]
        : `${daftar_keteranganTanggalTengger[t.keterangan]} ${teksTanggalTengger(t)}`;
}

function mecakTengger(jd) {
    return daftarMecakTengger(jd, jd)[0] ?? null;
}

const ADAPTOR_TENGGER = {
    nama: "Tĕṅgĕr",
    logo: "assets/marshall-web-tengger.png",
    hariMini: ["ra", "so", "aṅ", "bu", "wr", "su", "sa"],
    hariMiniPanjang: daftar_saptawaraTengger.slice(1),

    angka: jd => {
        const t = jd2tengger(jd);
        return htmlTanggalTengger(t, t.tanggalMecak ? `<span class="pecahan">${teksTanggalTengger(t)}</span>` : teksTanggalTengger(t));
    },
    judulBulan: b => sasihTenggerPanjang(b.jdAwal),
    bulanSistem: jd => {
        const t = jd2tengger(jd);
        return `${namaSasihTengger(t.sasih, t.sisipan)} ${t.tahun}`;
    },
    namaHari: jd => `${daftar_saptawaraTengger[jd2w7(jd)]} ${daftar_pancawaraTengger[jd2w5(jd)]}`,
    sub: (jd, utama) => `${utama === "gregorian" ? `${sasihTenggerPanjang(jd)}, ` : ""}${teksParoTengger(jd)}
        &middot; wuku ${bernomor(daftar_wukuTengger, jd2wuku(jd))}`,
    hariRaya: jd => jd2hariRayaTengger(jd).map(n => daftar_hariRayaTengger[n]),

    keteranganSobek(jd, utama) {
        const f = dataHari(jd);
        const m = mecakTengger(jd);
        return [
            ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
            `${f.bali} &middot; ${f.neptu}`,
            ...(m ? [`<span class="titik-bahaya">●</span> mecak ${m.lingkar}-${m.sangker} ${teksSangkerTengger(m)}, ${daftar_lingkarTengger[m.lingkar]}`]
                  : jd2tengger(jd).keterangan === 4 ? [`<span class="titik-gaib">●</span> tilĕm`] : []),
        ];
    },
    unsurSobek(jd) {
        const f = dataHari(jd);
        return [
            ["pĕguron", f.astawara], ["tiga wĕniṅan", f.sadwara], ["balungan", f.balungan],
            ["taliwaṅké", f.taliwangke || "&ndash;"],
        ];
    },
    rincianSobek: () => "",

    kolom(jd) {
        const f = dataHari(jd);
        return [
            { judul: "wewaran", baris: [
                ["saptawara", `${daftar_saptawaraTengger[jd2w7(jd)]}${subscript(neptu_saptawara[jd2w7(jd)])}`],
                ["pasaran", `${daftar_pancawaraTengger[jd2w5(jd)]}${subscript(neptu_pancawara[jd2w5(jd)])}`],
                ["tiga wĕniṅan", f.sadwara], ["pĕguron", f.astawara], ["nĕptu", f.neptu.replace("nĕptu ", "")]] },
            { judul: "pawukon", baris: [
                ["wuku", bernomor(daftar_wukuTengger, jd2wuku(jd))], ["balungan", f.balungan],
                ["taliwaṅké", f.taliwangke || "&ndash;"]] },
        ];
    },
    tabel(jd, utama) {
        const t = jd2tengger(jd), m = mecakTengger(jd);
        return { judul: "taṅgal", baris: [
            ["tĕṅgĕr", `${htmlTanggalTengger(t)} ${sasihTenggerPanjang(jd)} (${teksParoTengger(jd)})`],
            ["windu", `tahun ke-${tahunTengger2winduKe(t.tahun)} dari 5${tahunTenggerLandung(t.tahun) ? " (landuṅ)" : ""}`],
            ...(m ? [["mecak", `${m.lingkar}-${m.sangker} ${teksSangkerTengger(m)}, ${daftar_lingkarTengger[m.lingkar]}`]] : []),
            ["saka Bali", htmlTanggalBali(jd)],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: () => [],

    miniLain: (jd, utama) => [
        utama === "gregorian" ? htmlTanggalTengger(jd2tengger(jd)) : tanggalGregPendek(jd),
        daftar_pancawaraTengger[jd2w5(jd)],
    ],
    kolomMini: jd => daftar_wukuTengger[jd2wuku(jd)],
    subBulan(b) {
        const mecak = daftarMecakTengger(b.jdAwal, b.jdAkhir).map(m => `${m.lingkar}-${m.sangker} (${tanggalGregPendek(m.jd)})`);
        return [`wuku ${rentangCetak(daftar_wukuTengger[jd2wuku(b.jdAwal)], daftar_wukuTengger[jd2wuku(b.jdAkhir)])}
            &middot; mecak ${mecak.join(", ") || "&ndash;"} &middot; nĕmu gĕlaṅ ${tanggalGregPanjang(nemuGelangTengger(b.jdAwal))}`];
    },

    ringkasan(info) {
        const a = jd2tengger(info.jdAwal).tahun, z = jd2tengger(info.jdAkhir).tahun;
        const landung = sasihTahunTengger(a).filter(s => s.sisipan).map(s => namaSasihTengger(s.sasih, s.sisipan));
        return [
            ["tahun Tĕṅgĕr", rentangCetak(a, z)],
            ["windu", `tahun ke-${tahunTengger2winduKe(a)} dari 5`],
            ["sasih landuṅ", landung.join(", ") || "&ndash;"],
        ];
    },
    keterangan: [
        `<b>Taṅgal.</b> Angka <span class="tanggal-penanggal">merah</span>: pĕnaṅgal (sampai purnama);
        <span class="tanggal-panglong">hitam</span>: paṅloṅ (sampai tilĕm). Dua angka (mis. 14/15) adalah
        mecak: dua taṅgal pada satu hari. <span class="titik-bahaya">●</span> mecak, <span class="titik-gaib">●</span> tilĕm,
        seperti kalender cetak Ngadas.`,
        `<b>Pĕguron dan tiga wĕniṅan.</b> Yang berwarna adalah hari yang dianggap buruk (pĕguron kala,
        tiga wĕniṅan aryaṅ), juga taliwaṅké; balungan berwarna adalah balungan baik.`,
        `<b>Sumber.</b> Mecak menurut Maftukhah Ihtiyati (2021); tahun landuṅ dan koreksi 2024 adalah dugaan
        dari tanggal Kasada dan Karo 2012&ndash;2026.`,
    ],
};