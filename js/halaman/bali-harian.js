"use strict";

// =============================================================================
// halaman/bali-harian.js - adaptor kalender sobek dan almanak Bali
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/bali.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_BALI }).
//
// Butuh fungsi dari halaman/bali.js (dataHari, dewasaHariBali, namaSasihBali,
// htmlTanggalSasih, htmlTanggalTenganan, …).
// =============================================================================

function sasihPanjangBali(jd) {
    const s = jd2sakaBali(jd);
    return `${superscript(jd2urutanSasihBali(jd))}${namaSasihBali(s.sasih, s.sisipan)}${subscript(urip_sasihBali[s.sasih])} ${s.tahunSaka}`;
}

// Keterangan taṅgal: "pĕnaṅgal 5", "purnamă", "paṅĕloṅ 14/15"
function teksParoBali(jd) {
    const s = jd2sakaBali(jd);
    const nama = daftar_keteranganTanggalBali[s.keteranganTanggal];
    return s.keteranganTanggal >= 3 ? nama : `${nama} ${teksTanggalSasih(s)}`;
}

function wukuPanjangBali(jd) {
    const w = jd2wuku(jd);
    return `${superscript(w)}${daftar_wukuBali[w]}${subscript(urip_wukuBali[w])}`;
}

// Kegiatan yang baik dilakukan hari itu (primbon/dewasa-bali-mesin.js), per kategori
function kegiatanBaikBali(jd) {
    const hasil = [];
    for (const grup of DAFTAR_KEGIATAN_BALI) {
        const baik = grup.items.filter(k => {
            const n = nilaiDewasaBali(jd, k.id);
            return !n.larangan.length && n.skor >= DEWASA_SKOR_MINIMAL;
        }).map(k => k.label);
        if (baik.length) hasil.push(`<b>${grup.kategori}:</b> ${baik.join(", ")}`);
    }
    return hasil;
}

const ADAPTOR_BALI = {
    nama: "Bali",
    logo: "assets/marshall-web-bali.png",
    hariMini: ["rĕ", "so", "aṅ", "bu", "wr", "su", "sa"],
    hariMiniPanjang: daftar_saptawaraBali.slice(1),

    angka: jd => htmlTanggalSasih(jd2sakaBali(jd)),
    judulBulan: b => sasihPanjangBali(b.jdAwal),
    bulanSistem: jd => {
        const s = jd2sakaBali(jd);
        return `${namaSasihBali(s.sasih, s.sisipan)} ${s.tahunSaka}`;
    },
    namaHari: jd => `${daftar_saptawaraBali[jd2w7(jd)]} ${daftar_pancawaraBali[jd2w5(jd)]}`,
    sub: (jd, utama) => utama === "gregorian"
        ? `${sasihPanjangBali(jd)}, ${teksParoBali(jd)} &middot; wuku ${wukuPanjangBali(jd)}`
        : `${teksParoBali(jd)} &middot; wuku ${wukuPanjangBali(jd)}`,
    hariRaya: jd => jd2rahinanBali(jd).map(n => daftar_rahinanBali[n]),

    keteranganSobek(jd, utama) {
        const d = dewasaHariBali(jd), p = jd2pengalihanBali(jd);
        return [
            ...(utama === "gregorian" ? [] : [`<b>${tanggalGregPanjang(jd)}</b>`]),
            `tĕṅanan ${htmlTanggalTenganan(jd)} &middot; pranată masă ${htmlTanggalMangsa(jd)}`,
            `${d.tithi}, hari ${d.hari} &middot; ${d.ngunya}${d.ratu ? ` &middot; ratu ${d.ratu}` : ""} &middot; rasi ${d.rasi}`,
            ...(p ? [`ṅunaratri: saṅkĕr ${daftar_sangkerBali[p.sangker]}, bagian ${p.bagian}`] : []),
        ];
    },
    unsurSobek(jd) {
        const f = dataHari(jd, "saka");
        return [
            ["triwară", f.triwara], ["caturwară", f.caturwara], ["ṣaḍwară", f.sadwara], ["aṣṭawară", f.astawara],
            ["saṅawară", f.sangawara], ["dasawară", f.dasawara], ["dwiwară", f.dwiwara], ["ékawară", f.ekawara],
            ["pañcasudă", f.pancasuda], ["rakam", f.rakam], ["pararasan", f.pararasan], ["lintaṅ", f.lintang],
            ["watĕk", f.watek], ["éka jală rsi", f.ekaJalaRsi], ["jĕjĕpan", f.jejepan], ["pratithi", f.pratithi],
        ];
    },
    rincianSobek: jd => `<b>dewasa:</b> ${dewasaHariBali(jd).dewasa.join(", ") || "&ndash;"}`,

    kolom(jd) {
        const f = dataHari(jd, "saka");
        return [
            { judul: "wewaran", baris: [
                ["ékawară", f.ekawara], ["dwiwară", f.dwiwara], ["triwară", f.triwara], ["caturwară", f.caturwara],
                ["pañcawară", f.pancawara], ["ṣaḍwară", f.sadwara],
                ["saptawară", `${daftar_saptawaraBali[jd2w7(jd)]}${subscript(neptu_saptawara[jd2w7(jd)])}`],
                ["aṣṭawară", f.astawara], ["saṅawară", f.sangawara], ["dasawară", f.dasawara]] },
            { judul: "pawukon", baris: [
                ["wuku", wukuPanjangBali(jd)], ["lintaṅ wuku", daftar_lintangWukuBali[jd2wuku(jd)]], ["iṅkĕl", daftar_ingkel[jd2ingkel(jd)]],
                ["jĕjĕpan-iṅkĕl", f.jejepan], ["pañcasudă", f.pancasuda], ["rakam", f.rakam],
                ["pararasan", f.pararasan], ["lintaṅ", f.lintang], ["watĕk", f.watek],
                ["éka jală rsi", f.ekaJalaRsi], ["pratithi", f.pratithi]] },
        ];
    },
    tabel(jd, utama) {
        const d = dewasaHariBali(jd), s = jd2sakaBali(jd), tw = jd2tahunWukuBali(jd), p = jd2pengalihanBali(jd);
        return { judul: "taṅgal dan masa", baris: [
            ["sasih", `${sasihPanjangBali(jd)}, ṅuña ${daftar_sasihBali[sasihBali2ngunya(s.sasih, s.tahunSaka)]}`],
            ["tiŧi", `${d.tithi}, hari ${d.hari}`],
            ["wariga krimping", `${d.ngunya}${d.ratu ? `, ratu ${d.ratu}` : ""}, rasi ${d.rasi}`],
            ...(p ? [["ṅunaratri", `saṅkĕr ${superscript(p.sangker)}${daftar_sangkerBali[p.sangker]}, bagian ${p.bagian}`]] : []),
            ["tĕṅanan", `${htmlTanggalTenganan(jd)} ${jd2tenganan(jd).tahun}`],
            ["pranată masă", `${htmlTanggalMangsa(jd)} ${jd2pranataMangsa(jd).tahunMangsa}`],
            ["tahun wuku", `${tw.tahun}, ${bernomor(daftar_bulanWukuBali, tw.bulan)}`],
            ...(utama === "gregorian" ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ] };
    },
    rincian: jd => [
        { judul: "ala-ayuning dewasa", html: dewasaHariBali(jd).dewasa.join(", ") },
        { judul: "baik untuk", html: kegiatanBaikBali(jd).join("<br>") },
    ],

    miniLain: (jd, utama) => [
        utama === "gregorian" ? htmlTanggalSasih(jd2sakaBali(jd)) : tanggalGregPendek(jd),
        daftar_pancawaraBali[jd2w5(jd)],
    ],
    kolomMini: jd => daftar_wukuBali[jd2wuku(jd)],
    subBulan: b => [`${htmlNgunya(b.jdAwal, b.jdAkhir)} &middot; wuku ${rentangCetak(daftar_wukuBali[jd2wuku(b.jdAwal)], daftar_wukuBali[jd2wuku(b.jdAkhir)])}`],
    catatanBulan: b => `${htmlTenganan(b.jdAwal, b.jdAkhir)} &middot; ${htmlPranataMasa(b.jdAwal, b.jdAkhir)}`,

    ringkasan(info) {
        const tahunSaka = jd2tahunSakaBali(info.jdAwal), tahunSakaAkhir = jd2tahunSakaBali(info.jdAkhir);
        const rt = tahunSakaBali2rahTenggek(tahunSaka);
        const sisipan = sasihTahunSakaBali(tahunSaka).filter(s => s.sisipan).map(s => namaSasihBali(s.sasih, s.sisipan));
        return [
            ["tahun Saka", rentangCetak(tahunSaka, tahunSakaAkhir)],
            ["sasih sisipan", sisipan.join(", ") || "&ndash;"],
            ["rah, tĕṅgĕk", `${rt.rah}, ${rt.tenggek}`],
            ["windu", bernomor(daftar_winduBali, rt.windu)],
            ["tahun wuku", rentangCetak(jd2tahunWukuBali(info.jdAwal).tahun, jd2tahunWukuBali(info.jdAkhir).tahun)],
        ];
    },
    keterangan: [
        `<b>Taṅgal sasih.</b> Angka <span class="tanggal-penanggal">merah</span> adalah pĕnaṅgal (paro terang,
        sampai purnamă), angka <span class="tanggal-pangelong">hitam</span> adalah paṅĕloṅ (paro gelap, sampai tilĕm).
        Dua angka seperti 14/15 menandai ṅunaratri: dua taṅgal jatuh pada satu hari.`,
        `<b>Angka kecil.</b> Angka di bawah nama (mis. pasah<sub>9</sub>) adalah urip; angka di atas
        (mis. <sup>12</sup>wuku) adalah nomor urut. Angka sesudah pañcawară adalah jumlah urip saptawară
        dan pañcawară.`,
        `<b>Wewaran.</b> Triwară merah: pasah atau kajĕṅ kliwon; pañcawară merah: kajĕṅ kliwon.`,
        `<b>Dewasa</b> (gaya kalender Suartha). <span class="dewasa-tebal">tebal hitam</span>: nagă naut;
        <span class="dewasa-tebal-merah">tebal merah</span>: sĕmut sĕdulur, kală gotoṅan (juga yang sĕdină); miring: dewasa karena taṅgal,
        <span class="dewasa-penanggal">merah</span> pĕnaṅgal dan <span class="dewasa-pangelong">hitam</span> paṅĕloṅ;
        tegak: dewasa lain, lalu dewasa khas Wariga Krimping. Sifat (ayu, campur, ala) tampil saat penunjuk diarahkan.
        "Baik untuk" dihitung dari dewasa hari itu (skor ${DEWASA_SKOR_MINIMAL} ke atas, tanpa larangan).`,
    ],
};