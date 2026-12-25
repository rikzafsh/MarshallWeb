"use strict";

// =============================================================================
// halaman/hijriah-harian.js - adaptor kalender sobek dan almanak Hijriah
//
// Isi lembar untuk ui/cetak-harian.js (tata letak umum). Dipasang di
// halaman/hijriah.js lewat pasangFormKalender({ cetakHarian: () => ADAPTOR_HIJRIAH }).
//
// Butuh fungsi dari halaman/hijriah.js (jd2hijriah, teksTanggalHijriah,
// hariBesarHijriah, merahHari, kalenderSel, …).
// =============================================================================

const ADAPTOR_HIJRIAH = {
    nama: "Hijriah",
    logo: "assets/marshall-web-hijriah.png",
    hariMini: ["ah", "sn", "sl", "rb", "km", "jm", "sb"],
    hariMiniPanjang: daftar_hariMasehi.slice(1),

    angka: (jd, utama) => {
        const d = jd2hijriah(utama, jd);
        return `<span class="${merahHari(jd, utama) ? "angka-merah" : jd2hariPekan(jd) === 5 ? "angka-jumat" : ""}">${d ? d.tanggal : "&ndash;"}</span>`;
    },
    judulBulan: (b, info) => `${b.nama} ${info.tahun} ${akhiranTahun(info.utama)}`,
    bulanSistem: jd => {
        const d = jd2hijriah("mabims", jd);
        return `${daftar_bulanHijriah[d.bulan]} ${d.tahun} H`;
    },
    namaHari: jd => `${daftar_hariMasehi[jd2hariPekan(jd) + 1]} <i>${daftar_hariArab[jd2hariPekan(jd) + 1]}</i>`,
    sub: (jd, utama) => utama === "syamsiah"
        ? `${teksTanggalHijriah("mabims", jd)} (Neo-MABIMS)`
        : `${teksTanggalHijriah("syamsiah", jd)} &middot; hari ke-${jd2hijriah(utama, jd)?.hariKe ?? "&ndash;"}`,
    // libur nasional pasti ditambahkan mesin; di sini hari besar kalender utama
    hariRaya: (jd, utama) => hariBesarHijriah(utama, jd).map(h => h.nama),

    keteranganSobek: (jd, utama) => [
        kalenderSel(utama).filter(k => k !== "gregorian").slice(0, 4)
            .map(k => `${singkat(k)} ${teksTanggalHijriah(k, jd, true)}`).join(" &middot; "),
        kalenderSel(utama).filter(k => k !== "gregorian").slice(4, 8)
            .map(k => `${singkat(k)} ${teksTanggalHijriah(k, jd, true)}`).join(" &middot; "),
    ],
    unsurSobek: () => [],
    rincianSobek: jd => {
        const d = jd2hijriah("II", jd);
        return `<b>daur 30:</b> tahun ke-${tahunDaurHijriah(d.tahun)} &middot;
            <b>daur 8:</b> tahun ${daftar_tahunSipariyama[tahunHijriahBugis2sipariyama(jd2tahunHijriahBugis(jd))]}`;
    },

    kolom(jd) {
        const w = jd2hariPekan(jd) + 1;
        return [
            { judul: "hari", baris: [["Indonesia", daftar_hariMasehi[w]], ["Arab", daftar_hariArab[w]], ["Persia", daftar_hariPersia[w]]] },
            { judul: "aritmetis", baris: [...KODE_ARITMETIS, "bugis"].map(k => [singkat(k), teksTanggalHijriah(k, jd)]) },
        ];
    },
    tabel(jd) {
        return { judul: "tanggal", baris: [
            ["gregorian", teksTanggalGreg(jd)],
            ...KODE_ASTRONOMIS.map(k => [daftar_kalenderHijriah[k].nama.toLowerCase(), teksTanggalHijriah(k, jd)]),
            ["hijriah syamsiah", teksTanggalHijriah("syamsiah", jd)],
        ] };
    },
    rincian: () => [],

    miniLain: (jd, utama) => [utama === "mabims" ? `KHGT ${teksTanggalHijriah("khgt", jd, true)}` : `M ${teksTanggalHijriah("mabims", jd, true)}`],
    kolomMini: () => "",
    subBulan: (b, info) => {
        const kode = KRITERIA_HILAL[info.utama] ? info.utama : null;
        if (!kode) return [];
        const h = hisabAwalBulan(kode, lunasiHijriah(info.tahun, b.nomor));
        const markaz = MARKAZ_HILAL[KRITERIA_HILAL[kode].markaz];
        return [`ijtimak ${teksTanggalGreg(h.hariIjtimak, true)} ${teksJam(h.ijtimak, markaz.zona)} ${markaz.singkatZona}`];
    },

    ringkasan(info) {
        if (info.utama === "syamsiah") {
            return [["Nowruz", teksTanggalGreg(jdNowruz(info.tahun))],
                    ["panjang tahun", `${kabisatHijriahSyamsiah(info.tahun) ? 366 : 365} hari`]];
        }
        const t = info.tahun;
        return [
            ["daur 30", `tahun ke-${tahunDaurHijriah(t)}; ${KODE_ARITMETIS.map(k => `${k} ${kabisatHijriahAritmetis(k, t) ? "kabisat" : "basitah"}`).join(", ")}`],
            ["daur 8 (Bugis)", `${daftar_tahunSipariyama[tahunHijriahBugis2sipariyama(t)]}, ${panjangTahunHijriah("bugis", t)} hari`],
            ...KODE_ASTRONOMIS.map(k => [daftar_kalenderHijriah[k].nama, panjangTahunHijriah(k, t) === null ? "&ndash;" : `${panjangTahunHijriah(k, t)} hari`]),
            ["1 Muharam", teksTanggalGreg(awalBulanHijriah(info.utama, t, 1))],
            ["Idulfitri", teksTanggalGreg(awalBulanHijriah(info.utama, t, 10))],
            ["Iduladha", teksTanggalGreg(awalBulanHijriah(info.utama, t, 12) + 9)],
        ];
    },
    keterangan: [
        `<b>Kalender aritmetis.</b> Daur 30 tahun dengan lima susunan tahun kabisat (I Kūšyār, II al-Ḵwārizmī,
        III Fāṭimī, IV Ḥabaš al-Ḥāsib, V Ibn Fattūḥ), epoch Jumat 16 Juli 622 Julian; daur 8 tahun mengikuti
        kalender Hijriah Bugis.`,
        `<b>Kalender astronomis.</b> Neo-MABIMS (tinggi ≥ 3°, elongasi ≥ 6,4°), MABIMS (2-3-8), dan wujudulhilal dihitung
        untuk titik-titik di Indonesia; Ummulqura untuk Makkah; KHGT dari tabel resmi Muhammadiyah. Penetapan
        resmi bisa berbeda dari hisab.`,
        `<b>Hijriah Syamsiah.</b> Tahun matahari Iran; Nowruz pada hari ekuinoks Maret (sebelum tengah hari waktu
        Iran) atau keesokan harinya.`,
    ],
};