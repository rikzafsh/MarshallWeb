"use strict";

// =============================================================================
// KALENDER JAWA MATARAM - penyusun halaman jawa.html
//
// Urutan berkas:  renderKalender(bulan, tahun)
//   1. tabel periode (5 kolom di atas)   -> htmlKolom*()
//   2. grid kalender 7 kolom + wuku      -> dataHari() / htmlTabelHari()
//   3. blok teks 4 kolom (primbon, hari baik)
// Tampilan diatur di css/style.css, tidak ada gaya sebaris di sini.
// =============================================================================

// ----------------------------------------------------------------------------
// Konfigurasi
// ----------------------------------------------------------------------------
const LOKASI = { lat: -7.770734277952403, long: 110.3872430854764, elev: 98 };   // Yogyakarta

const TAMPILKAN_SKOR_HARI_BAIK = false;   // true: tampilkan skor di samping tanggal (untuk uji)
const J2000_OFFSET = 2451545.0;           // JD -> format J2000.0 milik Astronomy
const BARIS_GRID = 6;
const KOLOM_GRID = 7;


// ----------------------------------------------------------------------------
// Utilitas kecil (pad2 tersedia dari farcode.js)
// ----------------------------------------------------------------------------
const formatGreg = g => `${g.day}/${g.month}/${g.year}`;
const formatHijri = h => (h ? `${h.day}/${h.month}/${h.year}` : "");

// "²sadånå": nomor di atas baris, lalu nama dari daftar
const bernomor = (daftar, nomor) => `${superscript(nomor)}${daftar[nomor]}`;

function isiElemen(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

// Hijriah KHGT untuk satu tanggal Gregorian; null bila tidak ditemukan
function hijriahKhgt(greg) {
    const hasil = KHGT.getKhgtHijriByGregorian(`${greg.year}-${pad2(greg.month)}-${pad2(greg.day)}`);
    return hasil && hasil.hijriKhgt ? hasil.hijriKhgt : null;
}

// Mengumpulkan hasil semua fungsi primbon untuk satu hari.
// FUNGSI_PRIMBON disusun di jawa.html (semua fungsi global baru setelah primbon.js dimuat).
function kumpulkanPrimbon(jd) {
    return FUNGSI_PRIMBON.flatMap(fn => {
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
// 1. TABEL PERIODE (5 kolom di atas grid)
// ----------------------------------------------------------------------------

// Kolom 1a: rentang Hijriah
function ujungHijriah(jd) {
    try {
        const h = hijriahKhgt(jd2greg(jd));
        if (h) {
            const nama = (typeof daftar_bulanHijriah !== "undefined" && daftar_bulanHijriah[h.month])
                ? daftar_bulanHijriah[h.month] : h.month;
            return { teks: `${h.day} ${superscript(h.month)}${nama} ${h.year}`, tahunWindu: (h.year - 17) % 30 + 1 };
        }
    } catch { /* jatuh ke nilai kosong */ }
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
        const nama = (typeof daftar_bulanGreg !== "undefined" && daftar_bulanGreg[g.month]) ? daftar_bulanGreg[g.month] : g.month;
        return `${g.day} ${superscript(g.month)}${nama} ${g.year}${superscript(jd2dominicalLetter(jd).hurufTahun)}`;
    } catch {
        return "-";
    }
}

// Kolom 2: bulan dan tahun Jawa
function htmlKolomJawa(bulanJawa, tahunJawa) {
    const noTahun = tahunJawa2noTahunJawa(tahunJawa);
    return `
        <span class="judul-jawa bold">
          ${superscript(bulanJawa)}${daftar_bulanJawa[bulanJawa]}${subscript(neptu_bulanJawa[bulanJawa])}₍${subscript(kurup_bulanJawa[bulanJawa])}₎<br>
          ${superscript(noTahun)}${daftar_tahunJawa[noTahun]}${subscript(neptu_tahunJawa[noTahun])}₍${subscript(kurup_tahunJawa[noTahun])}₎
          ${tahunJawa} ${tahunJawa >= 1555 ? "₍" + subscript(tahunJawa - 1554) + "₎" : ``}
          <br>
        </span>
      `;
}

// Kolom 3: windu, lambang, sirah, jaman, kurup
function htmlKolomWindu(jd) {
    // satu windu bernomor: [fungsi hitung, daftar nama, (opsional) fungsi penambah]
    const windu = (fn, daftar, tambahan = () => "") => {
        const v = fn(jd);
        return `${bernomor(daftar, v)}${tambahan(v)}`;
    };

    const sirahWindu = String(jd2tahunAwalWinduJawa(jd)).slice(-1);
    const urutanJaman = jd2urutanWinduDalamKurupJawa(jd);
    const kurup = jd2kurupJawa(jd);
    const awalKurup = jd2hariAwalKurupJawa(jd);

    const butir = [
        ["windu 2:", windu(jd2windu2Jawa, daftar_windu2)],
        ["3:",       windu(jd2windu3Jawa, daftar_windu3)],
        ["4:",       windu(jd2windu4Jawa, daftar_windu4, v => subscript(neptu_windu4Jawa[v]))],
        ["5:",       windu(jd2windu5Jawa, daftar_windu5)],
        ["6:",       windu(jd2windu6Jawa, daftar_windu6)],
        ["7:",       windu(jd2windu7Jawa, daftar_windu7)],
        ["8:",       windu(jd2windu8Jawa, daftar_windu8)],
        ["10:",      windu(jd2windu10Jawa, daftar_windu10)],
        ["lambaṅ:",  daftar_wuku[jd2wuku(jd2hariAwalWinduJawa(jd))]],
        ["sirah:",   bernomor(daftar_winduSirah, sirahWindu)],
        ["jaman:",   !daftar_jaman[urutanJaman] ? urutanJaman : bernomor(daftar_jaman, urutanJaman)],
        ["kurup:",   `alip ${daftar_saptawara_kurup_lengkap[kurup.w7]} ${daftar_pancawara[kurup.w5]}
          (a${daftar_saptawara_kurup[kurup.w7]}${daftar_pancawara_kurup[kurup.w5]}
          ${daftar_sadwara[jd2w6(awalKurup)]}
          ${daftar_windu4[jd2windu4Jawa(awalKurup)]}
          ${daftar_wuku[kurup.wuku]})`],
    ];
    return "\n" + butir.map(([label, isi]) => `<b>${label}</b> ${isi}`).join(",\n\n");
}

// Kolom 4: måså wuku dan pranåtå måṅså
function htmlKolomMasaWuku(jdAwal, jdAkhir) {
    const masaWuku = m =>
        `${m.tanggalMasaWuku} ${bernomor(daftar_masaWuku, m.masaWuku)} (${daftar_wuku[m.wukuMasa]}) ${bernomor(daftar_paliWarsa, m.tahunMasaWuku)}`;
    const mangsa = m =>
        `${m.tanggalMangsa} ${bernomor(daftar_masaWuku, m.bulanMangsa)} (${daftar_mangsaUtama[m.mangsaUtama]}-${daftar_mangsaPendek[m.mangsaPendek]}) ${m.tahunMangsa}`;

    return `
        <b>måså wuku:</b> ${masaWuku(jd2masaWuku(jdAwal))}
        &ndash;
        ${masaWuku(jd2masaWuku(jdAkhir))}
        <br>

        <b>pranåtå måṅså:</b> ${mangsa(jd2pranataMangsa(jdAwal))}
        &ndash;
        ${mangsa(jd2pranataMangsa(jdAkhir))}
    `;
}

// Kolom 5: saṅgråhå, pali, dan purwå måså
function htmlKolomMasa(jdAwal, jdAkhir) {
    // nomorSiklus / indeksNama: tahun di-modulo-kan secara terpisah untuk angka dan nama
    const masa = (m, daftarBulan, daftarSiklus, modAngka, modNama) => `${m.tanggal}
        ${bernomor(daftarBulan, m.bulan)}
        ${superscript((m.tahun - 1) % modAngka + 1)}${daftarSiklus[(m.tahun - 1) % modNama + 1]}
        ${m.tahun}`;

    const rentang = (judul, fn, daftarBulan, daftarSiklus, modAngka, modNama) => `<b>${judul}</b> ${
        masa(fn(jdAwal), daftarBulan, daftarSiklus, modAngka, modNama)}
        &ndash;
        ${masa(fn(jdAkhir), daftarBulan, daftarSiklus, modAngka, modNama)},
`;

    // CATATAN: untuk pali, angka siklus memakai %60 tetapi nama memakai %12, padahal
    // daftar_paliWarsa berisi 60 nama. Perilaku lama dipertahankan; periksa apakah
    // seharusnya %60 di keduanya.
    return `
        ${rentang("saṅgråhå måså:", jd2sanggrahaMasa, daftar_sanggrahaMasa, daftar_prawaWarsa, 12, 12)}
        ${rentang("pali måså:",     jd2paliMasa,      daftar_paliMasa,      daftar_paliWarsa,  60, 12)}
        ${rentang("purwå måså:",    jd2purwaMasa,     daftar_paliMasa,      daftar_purwaWarsa, 12, 12)}
    `;
}


// ----------------------------------------------------------------------------
// Gerhana dalam satu bulan (teks, dipakai di salah satu sel kosong grid)
// ----------------------------------------------------------------------------
function teksGerhana(jdAwal, jumlahHari, bulanJawa) {
    const awal = new Astronomy.AstroTime(jdAwal - J2000_OFFSET);
    const akhir = new Astronomy.AstroTime(jdAwal + jumlahHari - J2000_OFFSET);
    const alamat = (typeof alamat_gerhana !== "undefined" && alamat_gerhana[bulanJawa])
        ? `<b>ṅalamaté:</b> ${alamat_gerhana[bulanJawa]}` : "";

    const JENIS_MATAHARI = { 1: "sĕparo", 2: "cincin", 3: "total", 4: "hibriḍa" };
    const JENIS_BULAN = { 0: "pĕnumbral", 1: "sĕparo", 2: "total" };

    let teks = "";
    const kumpulkan = (cari, namaGerhana, jenisPerKind) => {
        let waktu = awal;
        while (true) {
            const gerhana = cari(waktu);
            if (!gerhana || gerhana.peak.ut > akhir.ut) break;

            const jenis = jenisPerKind[gerhana.kind] ?? "";
            const jdPuncak = gerhana.peak.ut + J2000_OFFSET;
            const jawa = jd2jawa(jdPuncak);
            const tglJawa = `${jawa.tanggalJawa} ${daftar_bulanJawa[jawa.bulanJawa]}`;
            const tglGreg = formatGreg(jd2greg(jdPuncak));
            const jam = formatUTC7(gerhana.peak.date);

            teks += `<b>grahånå ${namaGerhana} ${jenis}</b> ${tglJawa} (${tglGreg}), puñcak jam ${jam} WIB, ${alamat}. `;

            // lompat 5 hari agar gerhana yang sama tidak terpindai lagi
            waktu = new Astronomy.AstroTime(gerhana.peak.ut + 5);
        }
    };

    kumpulkan(Astronomy.SearchGlobalSolarEclipse, "srĕṅéṅé", JENIS_MATAHARI);
    kumpulkan(Astronomy.SearchLunarEclipse, "rĕmbulan", JENIS_BULAN);
    return teks;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Semua nilai yang tampil di satu sel hari.
function dataHari(jd, pengamat) {
    const greg = jd2greg(jd);
    const tanggalJawa = jd2jawa(jd).tanggalJawa;
    const w5 = jd2w5(jd);
    const neptu75 = jd2neptu75w(jd);
    const masaWuku = jd2masaWuku(jd);
    const mangsa = jd2pranataMangsa(jd);

    let hijriah;
    try {
        hijriah = formatHijri(hijriahKhgt(greg));
    } catch {
        hijriah = "-";
    }

    const mulai = new Astronomy.AstroTime(jd).date;
    const terbit = Astronomy.SearchRiseSet(Astronomy.Body.Sun, pengamat, +1, mulai, 1);
    const terbenam = Astronomy.SearchRiseSet(Astronomy.Body.Sun, pengamat, -1, mulai, 1);

    return {
        num: tanggalJawa,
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
        masaWuku: `${masaWuku.tanggalMasaWuku} ${daftar_masaWuku[masaWuku.masaWuku]}`,
        pranataMangsa: `${mangsa.tanggalMangsa} ${daftar_masaWuku[mangsa.bulanMangsa]}`,
        greg: formatGreg(greg),
        hijriah,
        terbit: terbit ? formatUTC7(terbit.date) : "-",
        terbenam: terbenam ? formatUTC7(terbenam.date) : "-",
    };
}

// Isi satu sel: tabel dalam 3 kolom x 8 baris.
//   f : nilai tiap petak.  k : kelas tambahan per petak (kondensasi font untuk teks panjang)
function htmlTabelHari(f, k = {}, gregTebal = true) {
    const kls = nama => k[nama] || "";
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <tr>
            <td class="kolom-kiri">${f.ekawara}</td>
            <td rowspan="3" class="angka-besar">${f.num}</td>
            <td class="kolom-kanan ${kls("kanan1")}">${f.pancasudaAsli}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${f.dwiwara}</td>
            <td class="kolom-kanan ${kls("kanan2")}">${f.pancasudaPawukon}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${f.triwara}</td>
            <td class="kolom-kanan ${kls("kanan3")}">${f.rakam}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${f.caturwara}</td>
            <td>${f.pancawara}</td>
            <td class="kolom-kanan">${f.paarasan}</td>
        </tr>
        <tr>
            <td class="kolom-kiri ${kls("kiri5")}">${f.sadwara}</td>
            <td>${f.hijriah}</td>
            <td class="kolom-kanan">${f.masaWuku}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${f.astawara}</td>
            <td>${gregTebal ? `<b>${f.greg}</b>` : f.greg}</td>
            <td class="kolom-kanan ${kls("kanan6")}">${f.pranataMangsa}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${f.sangawara}</td>
            <td>${f.lintang}</td>
            <td class="kolom-kanan">${f.terbit}</td>
        </tr>
        <tr>
            <td class="kolom-kiri ${kls("kiri8")}">${f.dasawara}</td>
            <td class="${kls("tengah8")}">${f.watakTanggal}</td>
            <td class="kolom-kanan">${f.terbenam}</td>
        </tr>
    </table>
    `;
}

// Teks panjang dikondensasi agar muat di kolomnya
function kelasKondensasi(d) {
    return {
        kanan1: d.pancasudaAsli.length > 9 ? "cond" : "",
        kanan2: d.pancasudaPawukon.length > 9 ? "cond" : "",
        kanan3: d.rakam.length > 9 ? "smcond" : "",
        kiri5: d.sadwara.length > 5 ? "smcond" : "",
        tengah8: d.watakTanggal.length > 9 ? "smcond" : "",
    };
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda() {
    const nama = {
        ekawara: "ékåwårå", dwiwara: "dwiwårå", triwara: "triwårå", caturwara: "caturwårå",
        sadwara: "pariṅkĕlan", astawara: "padéwan", sangawara: "padaṅon", dasawara: "dåsåwårå",
        num: "t", pancasudaAsli: "påñcåsudå asli", pancasudaPawukon: "p.s. pawukon", rakam: "rakam",
        pancawara: "pasaran", paarasan: "paarasan", hijriah: "hijriah", masaWuku: "måså wuku",
        greg: "grégorian", pranataMangsa: "pranåtåmåṅså", lintang: "lintaṅ", terbit: "tĕrbit",
        watakTanggal: "w. taṅgal", terbenam: "tĕrbĕnam",
    };
    const kelas = { kanan1: "cond", kanan2: "smcond", kanan6: "cond", kiri8: "cond", tengah8: "cond" };
    return htmlTabelHari(nama, kelas, false);
}

// Kolom wuku di kiri tiap baris: nama wuku + ringkel, ditulis vertikal
function htmlKolomWuku(jd) {
    let wuku = "-", ringkel = "-";
    try {
        wuku = `${superscript(jd2wuku(jd))}${daftar_wuku[jd2wuku(jd)]}` || "-";
        ringkel = daftar_ringkelWuku[jd2ringkelWuku(jd)] || "-";
    } catch { /* biarkan "-" */ }

    return `
            <div class="vertikal">
                <span class="fw-bold text-dark">${wuku}</span>
                <span class="text-muted fst-italic ms-1">${ringkel}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan(ctx) {
    const { bulanJawa, tahunJawa, jdAwal, jumlahHari } = ctx;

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
            <img src="assets/Marshall_JawaMataramanWeb.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,

        // legenda
        htmlLegenda(),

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
            <b>PӖRABOT TAHUN</b><br>
            <b>lambang:</b> ${daftar_lambangTahun[jd2w7(awalTahun)]},<br>
            <b>guru:</b> ${daftar_guruTahun[jd2w5(awalTahun)]} ${daftar_pancawara[jd2w5(awalTahun)]},<br>
            <b>pariṅkĕlan tahun:</b> ${daftar_sadwara[jd2w6(awalTahun)]},<br>
            <b>wuku tahun:</b> ${bernomor(daftar_wuku, jd2wuku(awalTahun))},<br>
            <b>sirah:</b> ${bernomor(daftar_tahunSirah, tahunStr.slice(-1))},
            <b>tĕṅgak:</b> ${tahunStr.slice(-2, -1)},<br>
            <b>tusan/wĕtĕṅ:</b> ${tahunStr.slice(-3, -2)},<br>
            <b>pèwon/sikil:</b> ${tahunStr.slice(-4, -3)}
        </div>`,

        // perabot jaman
        `<div class="blok-info">
            <b>PӖRABOT JAMAN</b><br>
            <b>windu 10:</b> tahun ${windu10.tahun} ${bernomor(daftar_jaman_windu10, windu10.windu)},<br>
            <b>sakur 4:</b> tahun ${sakur4.tahun} ${bernomor(daftar_jaman_sakur4, sakur4.sakur)},<br>
            <b>yoga 4:</b> tahun ${yoga4.tahun} ${bernomor(daftar_jaman_sakur4, yoga4.yoga)},<br>
            <b>kala 6:</b> tahun ${kala6.tahun} ${bernomor(daftar_jaman_kala6, kala6.kala)},<br>
            <b>kali 3:</b> tahun ${kali3.tahun} ${bernomor(daftar_jaman_kala6, kali3.kali)},<br>
            <b>jaman:</b> tahun ${jaman100.tahun} ${jaman100.jaman > 21 ? `jaman ${jaman100.jaman}` : bernomor(daftar_jaman100, jaman100.jaman)},<br>
            <b>tahun kali-sĕṅårå:</b> ${tahunJawa2kaliSengara(tahunJawa)}
        </div>`,
    ];

    // keterangan gerhana (bila ada) disisipkan sesudah logo
    const gerhana = teksGerhana(jdAwal, jumlahHari, bulanJawa);
    if (gerhana !== "") {
        blok.splice(1, 0, `<div class="blok-info blok-info-tengah"><div>${gerhana}</div></div>`);
    }
    return blok;
}

function renderGrid(ctx) {
    const { jdAwal, jumlahHari } = ctx;
    const header = document.querySelector("#header-kalender");
    const isi = document.querySelector("#outer-calendar tbody");
    const pengamat = new Astronomy.Observer(LOKASI.lat, LOKASI.long, LOKASI.elev);

    header.innerHTML = "";
    isi.innerHTML = "";

    // Baris nama hari: kolom kosong untuk wuku, lalu Ahad..Sabtu
    const trHeader = document.createElement("tr");
    trHeader.className = "header-hari";
    trHeader.innerHTML = `<th class="kolom-mingguan"></th>` + Array.from({ length: 7 }, (_, i) =>
        `<th class="kolom-harian">${superscript(i + 1)}${daftar_saptawara[i + 1]}${subscript(neptu_saptawara[i + 1])}</th>`
    ).join("");
    header.appendChild(trHeader);

    const selKosongAwal = jd2w7(jdAwal) - 1;                      // sel kosong sebelum tanggal 1
    const nomorSelTerakhir = selKosongAwal + jumlahHari;          // nomor sel hari terakhir bulan ini
    const keterangan = blokKeterangan(ctx);
    let urutKeterangan = 0;

    for (let baris = 1; baris <= BARIS_GRID; baris++) {
        const selPertama = (baris - 1) * KOLOM_GRID + 1;

        // baris ke-6 yang hanya berisi keterangan tidak ditampilkan
        if (baris === BARIS_GRID && selPertama > nomorSelTerakhir + 1) continue;

        const tr = document.createElement("tr");
        let html = `<td class="kolom-mingguan">${htmlKolomWuku(jdAwal - selKosongAwal + selPertama - 1)}</td>`;

        for (let kolom = 1; kolom <= KOLOM_GRID; kolom++) {
            const nomorSel = (baris - 1) * KOLOM_GRID + kolom;
            const bulanIni = nomorSel > selKosongAwal && nomorSel <= nomorSelTerakhir;
            const tepiBulan = nomorSel === selKosongAwal || nomorSel === nomorSelTerakhir + 1;   // sehari sebelum / sesudah

            if (bulanIni || tepiBulan) {
                const d = dataHari(jdAwal - selKosongAwal + nomorSel - 1, pengamat);
                const sel = htmlTabelHari(d, kelasKondensasi(d));
                html += `<td class="kolom-harian p-0">${bulanIni ? sel : `<div class="sel-pudar">${sel}</div>`}</td>`;
            } else {
                html += `<td class="kolom-harian p-0 sel-info"><div class="sel-info-isi p-0">${keterangan[urutKeterangan++] || ""}</div></td>`;
            }
        }
        tr.innerHTML = html;
        isi.appendChild(tr);
    }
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

// Hari baik tiap kegiatan (daftar di daftarKegiatan.js, aturan di hariBaik.js)
function htmlHariBaik(jdAwal, jdAkhir) {
    let baris = "";

    for (const grup of DAFTAR_KEGIATAN) {
        let isiGrup = "";
        for (const kegiatan of grup.items) {
            const hari = cariHariBaik_SAW(kegiatan.id, jdAwal, jdAkhir, kegiatan.batas ?? BATAS_HARI_BAIK_DEFAULT);
            const teks = hari
                .map(([jd, skor]) => TAMPILKAN_SKOR_HARI_BAIK ? `${jd2tanggalJawa(jd)} (${skor})` : jd2tanggalJawa(jd))
                .join(", ");
            if (teks !== "") isiGrup += `${kegiatan.label}: ${teks}.\n`;
        }
        // judul kategori hanya dicetak bila ada minimal satu kegiatan berhari baik
        if (isiGrup !== "") baris += `<div><b>${grup.kategori}</b></div>\n${isiGrup}`;
    }

    return `
            <div class="koran-blok lh-sm">
                <div class="koran-judul">
                    <b>pamilihan dinå kaṅ bĕcik kaṅgo samubaraṅ gawé</b>
                </div>

                ${baris}

            </div>
            `;
}

function renderBlokTeks(ctx) {
    const { jdAwal, jdAkhir, jumlahHari } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;

    const butir = ringkasanPrimbonHarian(jdAwal, jumlahHari);
    if (butir.length === 0) {
        wadah.innerHTML = "<div class='text-muted fst-italic'>Tidak ada data primbon pada bulan ini.</div>";
        return;
    }

    const bulanJawaAwal = jd2jawa(jdAwal).bulanJawa;
    const daftarButir = butir.map((teks, i) => `
                <div class="koran-blok lh-sm">
                    ${i + 1}. ${teks}
                </div>
                `).join("");

    wadah.innerHTML = `<div class="koran">
                <div class="koran-blok lh-sm">${htmlNagaSasi(bulanJawaAwal)}</div>
                <div class="koran-blok lh-sm">
            ${htmlWarigaWuku(jdAwal, jdAkhir)}
                </div>
                <div class="koran-blok koran-tengah">
                    <b>wawalĕr sĕṅkĕr, wariga gĕmĕt (ᴡɢ), lsp. sabĕn taṅgal</b>
                </div>
            ${daftarButir}${htmlHariBaik(jdAwal, jdAkhir)}</div>`;
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender(bulanJawa, tahunJawa) {
    const bulanBerikut = bulanJawa === 12 ? 1 : bulanJawa + 1;
    const tahunBerikut = bulanJawa === 12 ? tahunJawa + 1 : tahunJawa;
    const jdAwal = jawa2jd(1, bulanJawa, tahunJawa);
    const jdAkhir = jawa2jd(1, bulanBerikut, tahunBerikut) - 1;
    const ctx = { bulanJawa, tahunJawa, jdAwal, jdAkhir, jumlahHari: jdAkhir - jdAwal + 1 };

    // Tabel periode
    isiElemen("jawa-range", htmlKolomJawa(bulanJawa, tahunJawa));
    isiElemen("kolom3-range", htmlKolomWindu(jdAwal));
    isiElemen("kolom4-range", htmlKolomMasaWuku(jdAwal, jdAkhir));
    isiElemen("kolom5-range", htmlKolomMasa(jdAwal, jdAkhir));
    isiElemen("hijriah-range", htmlKolomHijriah(jdAwal, jdAkhir));
    isiElemen("greg-range", `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`);

    renderGrid(ctx);
    renderBlokTeks(ctx);
}


// ----------------------------------------------------------------------------
// Form pilihan bulan dan tahun
// ----------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-filter");
    const pilihBulan = document.getElementById("select-bulan");
    const isiTahun = document.getElementById("input-tahun");

    renderKalender(parseInt(pilihBulan.value), parseInt(isiTahun.value));

    form.addEventListener("submit", e => {
        e.preventDefault();
        const bulan = parseInt(pilihBulan.value);
        const tahun = parseInt(isiTahun.value);
        if (bulan && tahun) renderKalender(bulan, tahun);
    });
});