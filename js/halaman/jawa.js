"use strict";

// =============================================================================
// halaman/jawa.js - penyusun halaman jawa.html (Kalender Jawa Mataraman)
//
// Berkas ini hanya berisi hal yang khusus kalender Jawa. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   sistem/*          perhitungan kalender         primbon/*      primbon & hari baik
//
// Kalender utama (dasar grid) dapat dipilih: Jawa Mataraman atau Gregorian
// (KALENDER_UTAMA di akhir berkas). Gregorian di halaman ini adalah tanggal
// Masehi sejarah: Julian sebelum 15-10-1582.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (4 sel di atas)     -> isiTabelPeriode()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// Tampilan diatur di css/, tidak ada gaya sebaris di sini.
// =============================================================================

// ----------------------------------------------------------------------------
// Konfigurasi
// ----------------------------------------------------------------------------
const TAMPILKAN_SKOR_HARI_BAIK = false;   // true: tampilkan skor di samping tanggal (untuk uji)


// Mengumpulkan hasil semua fungsi primbon (DAFTAR_PRIMBON) untuk satu hari.
function kumpulkanPrimbon(jd) {
    return DAFTAR_PRIMBON.flatMap(fn => {
        try {
            const hasil = fn(jd);
            if (!hasil || typeof hasil !== "object") return [];
            if (!hasil.result || !Array.isArray(hasil.data)) return [];
            return hasil.data.map(item => ({ fungsi: fn.name, ...item }));
        } catch {
            return [];
        }
    });
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE (4 sel di atas grid; sel kalender utama selebar dua kolom)
// ----------------------------------------------------------------------------

// Kolom 1a: rentang Hijriah
function ujungHijriah(jd) {
    const h = jd2hijriahKhgt(jd);
    if (h) {
        const nama = daftar_bulanHijriah[h.month] ?? h.month;
        return { teks: `${h.day} ${superscript(h.month)}${nama} ${h.year}`, tahunWindu: (h.year - 17) % 30 + 1 };
    }
    return { teks: "-", tahunWindu: "-" };
}

function htmlKolomHijriah(jdAwal, jdAkhir) {
    const a = ujungHijriah(jdAwal);
    const b = ujungHijriah(jdAkhir);
    const rentang = `${a.teks} &ndash; ${b.teks}`;

    // di luar jangkauan data KHGT kedua ujung bernilai "-": tidak ada tahun sawindu untuk ditampilkan
    if (a.tahunWindu === "-" && b.tahunWindu === "-") return rentang;

    const tahunWindu = a.tahunWindu === b.tahunWindu ? b.tahunWindu : `${a.tahunWindu} &ndash; ${b.tahunWindu}`;
    return `
          ${rentang} <br>
          tahun
          ${tahunWindu}
          iṅ dalĕm sawindu
        `;
}

// Kolom 1b: rentang Gregorian (dengan huruf dominikal)
function ujungGreg(jd) {
    try {
        const g = jd2greg(jd);
        const nama = daftar_bulanGreg[g.month] ?? g.month;
        return `${g.day} ${superscript(g.month)}${nama} ${g.year}${superscript(jd2dominicalLetter(jd).hurufTahun)}`;
    } catch {
        return "-";
    }
}

// Kolom 2: bulan dan tahun Jawa (sebagai rentang bila bulan tampilan melintasi
// lebih dari satu bulan/tahun Jawa, yaitu saat kalender utamanya bukan Jawa)
function htmlKolomJawa(jdAwal, jdAkhir) {
    const a = jd2jawa(jdAwal), b = jd2jawa(jdAkhir);
    const bulan = m =>
        `${superscript(m)}${daftar_bulanJawa[m]}${subscript(neptu_bulanJawa[m])}₍${subscript(kurup_bulanJawa[m])}₎`;
    const tahun = t => {
        const no = tahunJawa2noTahunJawa(t);
        return `${superscript(no)}${daftar_tahunJawa[no]}${subscript(neptu_tahunJawa[no])}₍${subscript(kurup_tahunJawa[no])}₎
          ${t} ${t >= 1555 ? "₍" + subscript(t - 1554) + "₎" : ``}`;
    };
    const rentang = (x, y) => x === y ? x : `${x} &ndash; ${y}`;
    return `${rentang(bulan(a.bulanJawa), bulan(b.bulanJawa))}<br>
          ${rentang(tahun(a.tahunJawa), tahun(b.tahunJawa))}`;
}

// Dua blok di sel kosong grid: windu 2-10, lalu lambaṅ, sirah, jaman, kurup.
// Nama lengkap kurup: alip, dinå, pasaran, pariṅkĕlan, windu, wuku, måså wuku,
// dan tahun måså wuku pada awal kurup, mis. "alip slåså pòn wurukuṅ adi laṅkir sådå kilåkå"
function blokWindu(jd) {
    const windu = (fn, daftar, tambahan = () => "") => {
        const v = fn(jd);
        return `${bernomor(daftar, v)}${tambahan(v)}`;
    };
    const baris = (butir, pemisah = "<br>") =>
        `<div class="blok-info">${butir.map(([l, isi]) => `<b>${l}:</b> ${isi}`).join(pemisah)}</div>`;

    const sirahWindu = String(jd2tahunAwalWinduJawa(jd)).slice(-1);
    const urutanJaman = jd2urutanWinduDalamKurupJawa(jd);
    const kurup = jd2kurupJawa(jd);
    const awalKurup = jd2hariAwalKurupJawa(jd);
    const tahunKurup = jd2jawa(awalKurup).tahunJawa;
    const masaKurup = jd2masaWuku(awalKurup);   // måså wuku dan tahunnya (pali warsa) pada awal kurup

    return [
        baris([
            ["windu loro",    windu(jd2windu2Jawa, daftar_windu2)],
            ["windu tĕtĕlu",  windu(jd2windu3Jawa, daftar_windu3)],
            ["windu papat",   windu(jd2windu4Jawa, daftar_windu4, v => subscript(neptu_windu4Jawa[v]))],
            ["windu lĕlima",  windu(jd2windu5Jawa, daftar_windu5)],
            ["windu nĕnĕm",   windu(jd2windu6Jawa, daftar_windu6)],
            ["windu pĕpitu",  windu(jd2windu7Jawa, daftar_windu7)],
            ["windu wĕwolu",  windu(jd2windu8Jawa, daftar_windu8)],
            ["windu sapuluh", windu(jd2windu10Jawa, daftar_windu10)],
        ]),
        baris([
            ["lambaṅ windu",     daftar_wuku[jd2wuku(jd2hariAwalWinduJawa(jd))]],
            ["sirah windu",      bernomor(daftar_winduSirah, sirahWindu)],
            ["jaman (windu 15)", !daftar_jaman[urutanJaman] ? urutanJaman : bernomor(daftar_jaman, urutanJaman)],
            ["kurup", `${daftar_saptawara_kurup_lengkap[kurup.w7]}/a${daftar_saptawara_kurup[kurup.w7]}${daftar_pancawara_kurup[kurup.w5]}<br>
                (alip ${daftar_saptawara[kurup.w7]} ${daftar_pancawara[kurup.w5]} ${daftar_sadwara[jd2w6(awalKurup)]}
                ${daftar_windu4[jd2windu4Jawa(awalKurup)]} ${daftar_wuku[kurup.wuku]}
                ${daftar_masaWuku[masaKurup.masaWuku]} ${daftar_paliWarsa[masaKurup.tahunMasaWuku]})<br>
                ${tahunKurup}&ndash;${tahunKurup + 119} AJ`],
        ], ",<br>"),
    ];
}

// Keterangan rentang tiap kalender untuk tabel periode: { judul, isi, ringkas }.
// ringkas (opsional): bulan dan tahun saja, dipakai di sel kalender utama bila
// awal dan akhir tampilan ada di bulan yang sama.
function kepingPeriode(jdAwal, jdAkhir) {
    const g1 = jd2greg(jdAwal), g2 = jd2greg(jdAkhir);
    const m1 = jd2pranataMangsa(jdAwal), m2 = jd2pranataMangsa(jdAkhir);
    const w1 = jd2masaWuku(jdAwal), w2 = jd2masaWuku(jdAkhir);
    const masaWuku = m =>
        `${m.tanggalMasaWuku} ${bernomor(daftar_masaWuku, m.masaWuku)} (${daftar_wuku[m.wukuMasa]}) ${bernomor(daftar_paliWarsa, m.tahunMasaWuku)}`;
    const mangsa = m =>
        `${m.tanggalMangsa} ${bernomor(daftar_masaWuku, m.bulanMangsa)} (${daftar_mangsaUtama[m.mangsaUtama]}-${daftar_mangsaPendek[m.mangsaPendek]}) ${m.tahunMangsa}`;
    return {
        hijriah:       { judul: "Kalender Hijriah", isi: htmlKolomHijriah(jdAwal, jdAkhir) },
        gregorian:     { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                         ringkas: g1.month === g2.month && g1.year === g2.year &&
                             `${superscript(g1.month)}${daftar_bulanGreg[g1.month]}<br>${g1.year}${superscript(jd2dominicalLetter(jdAwal).hurufTahun)}` },
        jawa:          { judul: "Kalender Jawa Mataraman", isi: htmlKolomJawa(jdAwal, jdAkhir),
                         catatan: ringkasWinduJawa(jdAwal) },
        masaWuku:      { judul: "Måså Wuku", isi: `${masaWuku(w1)} &ndash; ${masaWuku(w2)}`,
                         ringkas: w1.masaWuku === w2.masaWuku && w1.tahunMasaWuku === w2.tahunMasaWuku &&
                             `${bernomor(daftar_masaWuku, w1.masaWuku)}<br>${bernomor(daftar_paliWarsa, w1.tahunMasaWuku)}` },
        pranataMangsa: { judul: "Pranåtå Måṅså", isi: `${mangsa(m1)} &ndash; ${mangsa(m2)}`,
                         ringkas: m1.bulanMangsa === m2.bulanMangsa && m1.tahunMangsa === m2.tahunMangsa &&
                             `${bernomor(daftar_masaWuku, m1.bulanMangsa)} (${daftar_mangsaUtama[m1.mangsaUtama]}-${daftar_mangsaPendek[m1.mangsaPendek]})<br>${m1.tahunMangsa}` },
    };
}

// Keterangan kecil di bawah tahun Jawa (sel utama): windu 4, lambaṅ windu, kurup
// ringkas, mis. "⁴sañcåyå₁₆ kulawu asapòn"
function ringkasWinduJawa(jd) {
    const w4 = jd2windu4Jawa(jd), kurup = jd2kurupJawa(jd);
    return `${bernomor(daftar_windu4, w4)}${subscript(neptu_windu4Jawa[w4])}
        ${daftar_wuku[jd2wuku(jd2hariAwalWinduJawa(jd))]}
        a${daftar_saptawara_kurup[kurup.w7]}${daftar_pancawara_kurup[kurup.w5]}`;
}

// Tabel periode: sel kiri (Hijriah, Gregorian), sel utama yang lebar (Jawa),
// sel måså (måså wuku, pranåtå måṅså), lalu saṅgråhå/pali/purwå måså. Bila
// kalender utamanya bukan Jawa, keterangannya bertukar tempat dengan Jawa.
function isiTabelPeriode(utama, jdAwal, jdAkhir) {
    const keping = kepingPeriode(jdAwal, jdAkhir);
    const tukar = k => k === utama ? "jawa" : k === "jawa" ? utama : k;
    const kecil = k => `<span class="fw-bold text-uppercase d-block">${keping[k].judul}</span>
        <span class="d-block mb-1">${keping[k].isi}</span>`;
    isiElemen("periode-kiri", ["hijriah", "gregorian"].map(tukar).map(kecil).join(""));
    isiElemen("periode-masa", ["masaWuku", "pranataMangsa"].map(tukar).map(kecil).join(""));
    isiElemen("periode-utama", `<span class="fw-bold text-uppercase d-block mb-1">${keping[utama].judul}</span>
        <span class="judul-utama">${keping[utama].ringkas || keping[utama].isi}</span>
        ${keping[utama].catatan ? `<span class="d-block catatan-utama">${keping[utama].catatan}</span>` : ""}`);
    isiElemen("kolom5-range", htmlKolomMasa(jdAwal, jdAkhir));
}

// Nomor pekan menurut tahun kalender utama: pekan 1 = pekan (Ahad-Sabtu) yang
// memuat hari pertama tahun; jd = Ahad awal baris, tahunnya dari Sabtu akhir baris
function pekanTahunUtama(jd, utama) {
    const k = KALENDER_UTAMA[utama];
    const awal = k.awalBulan(1, k.jd2bulan(jd + 6).tahun);
    return Math.round((jd - (awal - jd2hariPekan(awal))) / 7) + 1;
}

// Kolom 5: saṅgråhå, pali, dan purwå måså
function htmlKolomMasa(jdAwal, jdAkhir) {
    // siklus: panjang siklus nama tahun (= jumlah nama di daftarSiklus)
    const masa = (m, daftarBulan, daftarSiklus, siklus) => `${m.tanggal}
        ${bernomor(daftarBulan, m.bulan)}
        ${bernomor(daftarSiklus, modulo(m.tahun - 1, siklus) + 1)}
        ${m.tahun}`;

    const rentang = (judul, fn, daftarBulan, daftarSiklus, siklus) => `<b>${judul}</b> ${
        masa(fn(jdAwal), daftarBulan, daftarSiklus, siklus)}
        &ndash;
        ${masa(fn(jdAkhir), daftarBulan, daftarSiklus, siklus)},
`;

    return `
        ${rentang("saṅgråhå måså:", jd2sanggrahaMasa, daftar_sanggrahaMasa, daftar_prawaWarsa, 12)}
        ${rentang("pali måså:",     jd2paliMasa,      daftar_paliMasa,      daftar_paliWarsa,  60)}
        ${rentang("purwå måså:",    jd2purwaMasa,     daftar_paliMasa,      daftar_purwaWarsa, 12)}
    `;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Tanggal (angka) menurut kalender utama: Jawa, Gregorian, pranåtåmåṅså, måså wuku
function tanggalUtamaJawa(jd, utama) {
    if (utama === "gregorian") return jd2greg(jd).day;
    if (utama === "pranataMangsa") return jd2pranataMangsa(jd).tanggalMangsa;
    if (utama === "masaWuku") return jd2masaWuku(jd).tanggalMasaWuku;
    return jd2tanggalJawa(jd);
}

// Semua nilai yang tampil di satu sel hari. Angka besar adalah tanggal kalender
// utama; petak "lain" berisi tanggal Gregorian (utama Jawa) atau Jawa (utama
// lain). Bila utamanya pranåtåmåṅså atau måså wuku, petak kalender itu sendiri
// berisi tanggal Gregorian (angka besar sudah menunjukkan tanggalnya).
function dataHari(jd, utama = "jawa") {
    const greg = jd2greg(jd);
    const { tanggalJawa, bulanJawa, tahunJawa } = jd2jawa(jd);
    const utamaGreg = utama === "gregorian";
    const w5 = jd2w5(jd);
    const neptu75 = jd2neptu75w(jd);
    const masaWuku = jd2masaWuku(jd);
    const mangsa = jd2pranataMangsa(jd);

    const h = jd2hijriahKhgt(jd);
    const hijriah = h ? formatHijri(h) : "-";    // "-" di luar jangkauan tabel KHGT

    return {
        num: tanggalUtamaJawa(jd, utama),
        ekawara: daftar_ekawara[jd2w1Jawa(jd)] || "",
        dwiwara: daftar_dwiwara[jd2w2Jawa(jd)] || "",
        triwara: daftar_triwara[jd2w3(jd)] || "",
        caturwara: daftar_caturwara[jd2w4(jd)] || "",
        pancawara: `<b>${daftar_pancawara[w5]}</b>${subscript(neptu_pancawara[w5])}`,
        sadwara: daftar_sadwara[jd2w6(jd)] || "",
        astawara: daftar_astawara[jd2w8(jd)] || "",
        sangawara: daftar_sangawara[jd2w9(jd)] || "",
        dasawara: daftar_dasawara[jd2w10Jawa(jd)] || "",
        watakTanggal: daftar_watakTanggal[tanggalJawa] || "",
        pancasudaAsli: daftar_pancasudaAsli[jd2pancasudaAsli(jd)] || "",
        pancasudaPawukon: daftar_pancasudaPawukon[jd2pancasudaPawukon(jd)] || "",
        rakam: daftar_rakam[jd2rakam(jd)] || "",
        paarasan: daftar_paarasan[jd2paarasan(jd)] || "",
        lintang: `${superscript(neptu75)}${daftar_lintang[neptu75 - 6]}`,
        masaWuku: utama === "masaWuku" ? formatGreg(greg) : `${masaWuku.tanggalMasaWuku} ${daftar_masaWuku[masaWuku.masaWuku]}`,
        pranataMangsa: utama === "pranataMangsa" ? formatGreg(greg) : `${mangsa.tanggalMangsa} ${daftar_masaWuku[mangsa.bulanMangsa]}`,
        lain: utama === "jawa" ? formatGreg(greg) : `${tanggalJawa}/${bulanJawa}/${tahunJawa}`,
        hijriah,
    };
}

// Isi satu sel: tabel dalam 3 kolom x 8 baris.
//   f : nilai tiap petak.  k : kelas tambahan per petak (kondensasi font untuk teks panjang)
function htmlTabelHari(f, lainTebal = true) {
    // Lebar kolom tetap (colgroup + table-layout: fixed) dan tiap baris satu
    // baris saja; teks yang terlalu panjang dipaskan oleh ui/pas-teks.js.
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-tengah"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.ekawara)}</td>
            <td rowspan="3" class="angka-besar">${f.num}</td>
            <td class="kolom-kanan">${p(f.pancasudaAsli)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.dwiwara)}</td>
            <td class="kolom-kanan">${p(f.pancasudaPawukon)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.triwara)}</td>
            <td class="kolom-kanan">${p(f.rakam)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.caturwara)}</td>
            <td>${p(f.pancawara)}</td>
            <td class="kolom-kanan">${p(f.paarasan)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sadwara)}</td>
            <td>${p(f.hijriah)}</td>
            <td class="kolom-kanan">${p(f.masaWuku)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.astawara)}</td>
            <td>${p(lainTebal ? `<b>${f.lain}</b>` : f.lain)}</td>
            <td class="kolom-kanan">${p(f.pranataMangsa)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sangawara)}</td>
            <td>${p(f.lintang)}</td>
            <td class="kolom-kanan"></td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.dasawara)}</td>
            <td>${p(f.watakTanggal)}</td>
            <td class="kolom-kanan"></td>
        </tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "jawa") {
    const nama = {
        ekawara: "ékåwårå", dwiwara: "dwiwårå", triwara: "triwårå", caturwara: "caturwårå",
        sadwara: "pariṅkĕlan", astawara: "padéwan", sangawara: "padaṅon", dasawara: "dåsåwårå",
        num: "t", pancasudaAsli: "påñcåsudå asli", pancasudaPawukon: "p.s. pawukon", rakam: "rakam",
        pancawara: "pasaran", paarasan: "paarasan", hijriah: "hijriah",
        masaWuku: utama === "masaWuku" ? "grégorian" : "måså wuku",
        lain: utama === "jawa" ? "grégorian" : "jåwå",
        pranataMangsa: utama === "pranataMangsa" ? "grégorian" : "pranåtåmåṅså", lintang: "lintaṅ",
        watakTanggal: "w. taṅgal",
    };
    return htmlTabelHari(nama, false);
}

// Kolom wuku di kiri tiap baris: pekan ke-n (tahun kalender utama), lalu nama
// wuku + ringkel, ditulis vertikal
function htmlKolomWuku(jd, utama = "jawa") {
    let wuku = "-", ringkel = "-";
    try {
        wuku = `${superscript(jd2wuku(jd))}${daftar_wuku[jd2wuku(jd)]}` || "-";
        ringkel = daftar_ringkelWuku[jd2ringkelWuku(jd)] || "-";
    } catch { /* biarkan "-" */ }

    return `
            <div class="vertikal">
                <span class="d-block text-muted pekan-utama">pekan ${pekanTahunUtama(jd, utama)}</span>
                <span class="fw-bold text-dark">${wuku}</span>
                <span class="text-muted fst-italic ms-1">${ringkel}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan(ctx) {
    const { tahunJawa, jdAwal, utama } = ctx;

    // siklus tahun
    const s5 = tahunJawa2siklus5(tahunJawa);
    const s7 = tahunJawa2siklus7(tahunJawa);
    const s8 = tahunJawa2noTahunJawa(tahunJawa);
    const s12 = tahunJawa2siklus12(tahunJawa);
    const s20 = tahunJawa2siklus20(tahunJawa);
    const s32 = tahunJawa2siklus32(tahunJawa);
    const s60 = tahunJawa2siklus60(tahunJawa);
    const s64 = tahunJawa2siklus64(tahunJawa);
    const s120 = tahunJawa2siklus120(tahunJawa);

    // perabot tahun
    const awalTahun = jd2hariAwalTahunJawa(jdAwal);
    const tahunStr = String(tahunJawa);

    // perabot jaman
    const windu10 = jd2jamanWindu10Jawa(jdAwal);
    const sakur4 = jd2jamanSakur4Jawa(jdAwal);
    const yoga4 = jd2jamanYoga4Jawa(jdAwal);
    const kala6 = jd2jamanKala6Jawa(jdAwal);
    const kali3 = jd2jamanKali3Jawa(jdAwal);
    const jaman100 = jd2jaman100Jawa(jdAwal);

    const blok = [
        // logo dan kredit
        `<div class="text-center w-100">
            <img src="assets/marshall-web-jawa-mataraman.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,

        // legenda
        htmlLegenda(utama),

        // siklus tahun
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>SIKLUS TAHUN</b><br>
                <b>tahun 5:</b> ${bernomor(daftar_pancawara, s5)},<br>
                <b>tahun 7:</b> ${bernomor(daftar_tahun7, s7)},<br>
                <b>tahun 8:</b> ${bernomor(daftar_tahun8, s8)},<br>
                <b>tahun 12:</b> ${bernomor(daftar_tahun12, s12)},<br>
                <b>tahun 20:</b> ${s20}, <b>tahun 32:</b> ${s32},<br>
                <b>tahun 60:</b> ${bernomor(daftar_paliWarsa, s60)},<br>
                <b>tahun 64:</b> ${s64}, <b>tahun 120:</b> ${s120}
            </div>
        </div>`,

        // perabot tahun
        `<div class="blok-info">
            <b>PĔRABOT TAHUN</b><br>
            <b>lambang:</b> ${daftar_lambangTahun[jd2w7(awalTahun)]},<br>
            <b>guru:</b> ${daftar_guruTahun[jd2w5(awalTahun)]} ${daftar_pancawara[jd2w5(awalTahun)]},<br>
            <b>pariṅkĕlan tahun:</b> ${daftar_sadwara[jd2w6(awalTahun)]},<br>
            <b>wuku tahun:</b> ${bernomor(daftar_wuku, jd2wuku(awalTahun))},<br>
            <b>sirah:</b> ${bernomor(daftar_tahunSirah, tahunStr.slice(-1))},
            <b>tĕṅgak:</b> ${tahunStr.slice(-2, -1)},<br>
            <b>tusan/wĕtĕṅ:</b> ${tahunStr.slice(-3, -2)},<br>
            <b>pèwon/sikil:</b> ${tahunStr.slice(-4, -3)}
        </div>`,

        // windu (dua blok)
        ...blokWindu(jdAwal),

        // perabot jaman
        `<div class="blok-info">
            <b>PĔRABOT JAMAN</b><br>
            <b>windu 10:</b> tahun ${windu10.tahun} ${bernomor(daftar_jaman_windu10, windu10.windu)},<br>
            <b>sakur 4:</b> tahun ${sakur4.tahun} ${bernomor(daftar_jaman_sakur4, sakur4.sakur)},<br>
            <b>yoga 4:</b> tahun ${yoga4.tahun} ${bernomor(daftar_jaman_sakur4, yoga4.yoga)},<br>
            <b>kala 6:</b> tahun ${kala6.tahun} ${bernomor(daftar_jaman_kala6, kala6.kala)},<br>
            <b>kali 3:</b> tahun ${kali3.tahun} ${bernomor(daftar_jaman_kala6, kali3.kali)},<br>
            <b>jaman:</b> tahun ${jaman100.tahun} ${jaman100.jaman > 21 ? `jaman ${jaman100.jaman}` : bernomor(daftar_jaman100, jaman100.jaman)},<br>
            <b>tahun kali-sĕṅårå:</b> ${tahunJawa2kaliSengara(tahunJawa)}
        </div>`,
    ];

    return blok;
}

// Isi satu sel hari (dipanggil oleh renderGridBulan)
function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom: Ahad..Sabtu dengan nomor dan neptu
function judulHariJawa() {
    return Array.from({ length: 7 }, (_, i) =>
        `${superscript(i + 1)}${daftar_saptawara[i + 1]}${subscript(neptu_saptawara[i + 1])}`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS 4 KOLOM
// ----------------------------------------------------------------------------

// Naga, sirah, dan alamat gempa untuk bulan Jawa itu
function htmlNagaSasi(bulanJawa) {
    const b = bulanJawa;
    return `
                    <b>sasi ${daftar_bulanJawa[b]}</b>
                    någå sasi ånå ${namaArah(naga_sasi[b])},
                    någå tahun ånå ${namaArah(naga_tahun[b])},
                    sirah ånå ${namaArah(sirah_naga[b])},
                    buntut ånå ${namaArah(buntut_naga[b])},
                    gĕgĕr ånå ${namaArah(geger_naga[b])},
                    wĕtĕṅ ånå ${namaArah(weteng_naga[b])},
                    någå jatiṅaraṅ ånå ${namaArah(naga_jatingarang[b])}.

                    yèn ånå liṇḍu wayah awan ṅalamaté ${alamat_gempabumi_siang[b]};
                    yèn wayah bĕṅi ṅalamaté ${alamat_gempabumi_malam[b]}.
    `;
}

// Wariga gĕmĕt per wuku (satu butir tiap minggu)
function htmlWarigaWuku(jdAwal, jdAkhir) {
    let html = "";
    for (let jd = jdAwal - jd2w7(jdAwal) + 1; jd <= jdAkhir; jd += 7) {
        html += `
                        <b>wuku ${daftar_wuku[jd2wuku(jd)]}</b>
                        ${data_wariga_gemet_wuku[jd2wuku(jd)]?.teks || "-"}
                        `;
    }
    return html;
}

// Ringkasan primbon tiap hari yang punya hasil; satu butir per tanggal
function ringkasanPrimbonHarian(jdAwal, jumlahHari) {
    const butir = [];
    for (let jd = jdAwal; jd < jdAwal + jumlahHari; jd++) {
        const hasil = kumpulkanPrimbon(jd);
        if (hasil.length === 0) continue;

        const nama = hasil.map(v => v.name).join(", ");
        const ramalNabi = capFirst(daftar_ramalNabi[jd2neptu75w(jd) - 6]);
        const wariga = data_wariga_gemet[jd2np(jd)]?.teks || "-";
        butir.push(`<strong>${formatGreg(jd2greg(jd))}</strong>: ${nama},

            ramal Nabi ${ramalNabi},
            <b>ᴡɢ</b>: ${wariga}

            `);
    }
    return butir;
}

// Hari baik tiap kegiatan (daftar di primbon/daftar-kegiatan.js, aturan di primbon/hari-baik-aturan.js)
// Hari baik per kegiatan sebagai larik blok koran: judul, judul kategori, lalu
// satu blok per kegiatan, supaya daftar yang panjang bisa mengalir ke semua kolom.
// tanggal(jd): angka tanggal yang ditulis (bawaan tanggal Jawa).
function blokHariBaik(jdAwal, jdAkhir, tanggal = jd2tanggalJawa) {
    const blok = [];

    for (const grup of DAFTAR_KEGIATAN) {
        const isiGrup = [];
        for (const kegiatan of grup.items) {
            const hari = cariHariBaik_SAW(kegiatan.id, jdAwal, jdAkhir, kegiatan.batas ?? BATAS_HARI_BAIK_DEFAULT);
            const teks = hari
                .map(([jd, skor]) => TAMPILKAN_SKOR_HARI_BAIK ? `${tanggal(jd)} (${skor})` : tanggal(jd))
                .join(", ");
            if (teks !== "") isiGrup.push(`${kegiatan.label}: ${teks}.`);
        }
        // judul kategori hanya dicetak bila ada minimal satu kegiatan berhari baik
        if (isiGrup.length) blok.push(`<b>${grup.kategori}</b>`, ...isiGrup);
    }

    if (blok.length === 0) return [];
    return [`<div class="koran-judul"><b>pamilihan dinå kaṅ bĕcik kaṅgo samubaraṅ gawé</b></div>`, ...blok];
}

function renderBlokTeks(ctx) {
    const { utama, jdAwal, jdAkhir, jumlahHari } = ctx;
    // tanggal yang ditulis di daftar hari baik mengikuti kalender utama
    const tanggal = jd => tanggalUtamaJawa(jd, utama);
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;

    const butir = ringkasanPrimbonHarian(jdAwal, jumlahHari);
    if (butir.length === 0) {
        wadah.innerHTML = "<div class='text-muted fst-italic'>Tidak ada data primbon pada bulan ini.</div>";
        return;
    }

    wadah.innerHTML = htmlKoran([
        ...bulanJawaDalam(jdAwal, jdAkhir).map(htmlNagaSasi),
        htmlWarigaWuku(jdAwal, jdAkhir),
        { kelas: "koran-tengah", html: "<b>wawalĕr sĕṅkĕr, wariga gĕmĕt (ᴡɢ), lsp. sabĕn taṅgal</b>" },
        ...butir.map((teks, i) => `${i + 1}. ${teks}`),
        ...blokHariBaik(jdAwal, jdAkhir, tanggal),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
// Bulan-bulan Jawa (nomor) yang dilalui rentang hari, berurutan tanpa ulang
function bulanJawaDalam(jdAwal, jdAkhir) {
    const daftar = [];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const b = jd2jawa(jd).bulanJawa;
        if (daftar[daftar.length - 1] !== b) daftar.push(b);
    }
    return daftar;
}

function renderKalender({ utama, jdAwal, jdAkhir }) {
    const tahunJawa = jd2jawa(jdAwal).tahunJawa;
    const ctx = { utama, tahunJawa, jdAwal, jdAkhir, jumlahHari: jdAkhir - jdAwal + 1 };

    // 1. Tabel periode
    isiTabelPeriode(utama, jdAwal, jdAkhir);

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal: ctx.jdAwal,
        jumlahHari: ctx.jumlahHari,
        judulHari: judulHariJawa(),
        kolomKiri: jd => htmlKolomWuku(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
        // måṅså kanĕm/kapitu 43 hari bisa butuh 7 baris
        barisMaks: Math.max(6, Math.ceil((jd2hariPekan(ctx.jdAwal) + ctx.jumlahHari) / 7)),
    });

    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

// Ukuran sel kalender tetap (lihat ui/pas-teks.js)
const pasSelKalender = pasangPasGrid("outer-calendar");

// Tahun terkecil yang bisa dipilih. Kalender Jawa Sultan Agung baru berlaku sejak
// 1 Sura 1555 J (8 Juli 1633 M); tahun sebelumnya dihitung mundur (proleptik).
const TAHUN_JAWA_MIN = 1;

// Nama bulan pranåtåmåṅså dan måså wuku untuk pilihan bulan
const NAMA_BULAN_MASA = ["Kasa", "Karo", "Katiga", "Kapat", "Kalima", "Kanem",
                         "Kapitu", "Kawolu", "Kasanga", "Kadasa", "Desta", "Sada"];

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    jawa: {
        nama: "Jawa Mataraman",
        label: "Jawa",
        namaBulan: ["Sura", "Sapar", "Mulud", "Bakdamulud", "Jumadilawal", "Jumadilakhir",
                    "Rajab", "Ruwah", "Pasa", "Sawal", "Sela", "Besar"],
        awalBulan: (bulan, tahun) => jawa2jd(1, bulan, tahun),
        jd2bulan: jd => {
            const { bulanJawa, tahunJawa } = jd2jawa(jd);
            return { bulan: bulanJawa, tahun: tahunJawa };
        },
        tahunMin: TAHUN_JAWA_MIN,
        // windu: 8 tahun, alip sampai jimakir (cetak per windu, ui/halaman.js)
        windu: tahun => {
            const awal = tahun - tahunJawa2noTahunJawa(tahun) + 1;
            return { awal, akhir: awal + 7 };
        },
    },
    gregorian: {
        nama: "Gregorian",
        label: "Gregorian",
        namaBulan: daftar_bulanGreg.slice(1),
        awalBulan: (bulan, tahun) => masehi2JD(tahun, bulan, 1),   // Julian sebelum 15-10-1582
        jd2bulan: jd => {
            const g = jd2greg(jd);
            return { bulan: g.month, tahun: g.year };
        },
        // tahun Masehi penuh pertama sesudah 1 Sura tahun Jawa terkecil
        tahunMin: jd2greg(jawa2jd(1, 1, TAHUN_JAWA_MIN)).year + 1,
    },
    // pranåtåmåṅså: tahun 1 mulai 1 kaså = 22 Juni 1855 (sistem/masa.js)
    pranataMangsa: {
        nama: "Pranåtåmåṅså",
        label: "Pranata mangsa",
        namaBulan: NAMA_BULAN_MASA,
        awalBulan: (bulan, tahun) => pranataMangsa2jd(1, bulan, tahun),
        jd2bulan: jd => {
            const m = jd2pranataMangsa(jd);
            return { bulan: m.bulanMangsa, tahun: m.tahunMangsa };
        },
        tahunMin: 1,
    },
    // måså wuku: 12 × 35 hari; tahun mutlak dari awal rumus (sistem/masa.js),
    // namanya menurut siklus 60 tahun pali warsa
    masaWuku: {
        nama: "Måså Wuku",
        label: "Masa wuku",
        namaBulan: NAMA_BULAN_MASA,
        awalBulan: (bulan, tahun) => masaWuku2jd(1, bulan, tahun),
        jd2bulan: jd => ({ bulan: jd2masaWuku(jd).masaWuku, tahun: jd2tahunMutlakMasaWuku(jd) }),
        // tahun måså wuku penuh pertama sesudah 1 Sura tahun Jawa terkecil
        tahunMin: jd2tahunMutlakMasaWuku(jawa2jd(1, 1, TAHUN_JAWA_MIN)) + 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.jawa.kalenderUtama",
    cetakHarian: () => ADAPTOR_JAWA,   // kalender sobek dan almanak (halaman/jawa-harian.js)
});