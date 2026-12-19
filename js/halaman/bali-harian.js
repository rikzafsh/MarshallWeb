"use strict";

// =============================================================================
// halaman/bali-harian.js - kalender sobek dan almanak tahunan Bali
//
// Dipanggil lewat tombol "Sobek" dan "Almanak A5" (ui/halaman.js, cetakHarian)
// dan dicetak oleh ui/cetak-buku.js. Tahun mengikuti kalender utama yang
// dipilih (Saka Bali: dari ñĕpi; Gregorian: Januari–Desember). Gaya lembar ada
// di css/cetak-buku.css (umum untuk semua sistem).
//
//   lembarSobekBali(info)    satu lembar A6 per hari (satu sisi)
//   lembarAlmanakBali(info)  buku A5: sampul, keterangan, daftar isi, ringkasan
//                            tahun, lalu per bulan: pembuka bulan + satu halaman
//                            per hari; diakhiri halaman catatan sampai kelipatan 4
//
// Butuh fungsi dari halaman/bali.js (dataHari, dewasaHariBali, namaSasihBali,
// htmlTanggalSasih, …) dan data/libur-nasional.js (jd2liburNasional).
// =============================================================================

const SINGKATAN_SAPTAWARA_BALI = ["", "rĕ", "so", "aṅ", "bu", "wr", "su", "sa"];
const MERK_BALI = "by Rikza F. Sh. | FAR Project &middot; &copy; 2026";

// --- bagian kecil ---------------------------------------------------------------

const _ul = teks => teks ? `<span>${teks}</span>` : "&ndash;";

function namaHariBali(jd) {
    return `${daftar_saptawaraBali[jd2w7(jd)]} ${daftar_pancawaraBali[jd2w5(jd)]}`;
}

function tanggalGregPanjang(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Hari merah: Minggu atau libur nasional (untuk angka Gregorian)
function merahGreg(jd) {
    return jd2w7(jd) === 1 || jd2liburNasional(jd).length > 0;
}

// Angka besar tanggal utama (Saka: taṅgal sasih berwarna paro; Gregorian: merah bila Minggu/libur)
function angkaUtamaBali(jd, utama) {
    if (utama === "gregorian") {
        return `<span class="${merahGreg(jd) ? "angka-merah" : ""}">${jd2greg(jd).day}</span>`;
    }
    return htmlTanggalSasih(jd2sakaBali(jd));
}

// Keterangan taṅgal: "pĕnaṅgal 5", "purnamă", "paṅĕloṅ 14/15"
function teksParoBali(jd) {
    const s = jd2sakaBali(jd);
    const nama = daftar_keteranganTanggalBali[s.keteranganTanggal];
    return s.keteranganTanggal >= 3 ? nama : `${nama} ${teksTanggalSasih(s)}`;
}

function sasihPanjangBali(jd) {
    const s = jd2sakaBali(jd);
    return `${superscript(jd2urutanSasihBali(jd))}${namaSasihBali(s.sasih, s.sisipan)}${subscript(urip_sasihBali[s.sasih])} ${s.tahunSaka}`;
}

function wukuPanjangBali(jd) {
    const w = jd2wuku(jd);
    return `${superscript(w)}${daftar_wukuBali[w]}${subscript(urip_wukuBali[w])}`;
}

// Rahinan dan libur nasional (libur ditulis lebih dulu)
function hariRayaBali(jd) {
    return {
        libur: jd2liburNasional(jd),
        rahinan: jd2rahinanBali(jd).map(n => daftar_rahinanBali[n]),
    };
}

function htmlHariRayaBali(jd, kelas) {
    const { libur, rahinan } = hariRayaBali(jd);
    const isi = [...libur.map(n => `<span class="libur">${n}</span>`), ...rahinan];
    return isi.length ? `<div class="${kelas}">${isi.join(" &middot; ")}</div>` : "";
}

// Kegiatan yang baik dilakukan hari itu (primbon/dewasa-bali-mesin.js), per kategori
function kegiatanBaikBali(jd) {
    const hasil = [];
    for (const grup of DAFTAR_KEGIATAN_BALI) {
        const baik = grup.items.filter(k => {
            const n = nilaiDewasaBali(jd, k.id);
            return !n.larangan.length && n.skor >= DEWASA_SKOR_MINIMAL;
        }).map(k => k.label);
        if (baik.length) hasil.push({ kategori: grup.kategori, baik });
    }
    return hasil;
}

// Bulan utama yang memuat jd (dari info.bulan)
function bulanInfo(info, jd) {
    return info.bulan.find(b => b.jdAwal <= jd && jd <= b.jdAkhir);
}

function judulBulanUtamaBali(info, b) {
    return info.utama === "gregorian"
        ? `${daftar_bulanGreg[jd2greg(b.jdAwal).month]} ${info.tahun}`
        : `${sasihPanjangBali(b.jdAwal)}`;
}

// Bulan pendamping: Gregorian (bila utama Saka) atau sasih (bila utama Gregorian)
function bulanPendampingBali(info, jd) {
    if (info.utama === "gregorian") {
        const s = jd2sakaBali(jd);
        return `${namaSasihBali(s.sasih, s.sisipan)} ${s.tahunSaka}`;
    }
    const g = jd2greg(jd);
    return `${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Kalender mini bulan utama; hari `sorot` ditandai. besar = sel berisi tanggal
// pendamping dan pañcawara (pembuka bulan almanak)
function htmlKalenderMini(info, b, sorot = null, besar = false) {
    const kosong = jd2hariPekan(b.jdAwal);
    const sel = [];
    for (let i = 0; i < kosong; i++) sel.push(`<td></td>`);
    for (let jd = b.jdAwal; jd <= b.jdAkhir; jd++) {
        const kelas = [jd === sorot ? "sorot" : "", (jd2liburNasional(jd).length || jd2rahinanBali(jd).length) ? "ada-hari-raya" : ""].join(" ").trim();
        let isi = angkaUtamaBali(jd, info.utama);
        if (besar) {
            const lain = info.utama === "gregorian" ? htmlTanggalSasih(jd2sakaBali(jd)) : `${jd2greg(jd).day}/${jd2greg(jd).month}`;
            isi = `<div class="mini-angka">${isi}</div><div class="mini-lain">${lain}</div><div class="mini-lain">${daftar_pancawaraBali[jd2w5(jd)]}</div>`;
        }
        sel.push(`<td class="${kelas}">${isi}</td>`);
    }
    while (sel.length % 7) sel.push(`<td></td>`);
    const baris = [];
    for (let i = 0; i < sel.length; i += 7) {
        const wuku = besar ? `<th class="mini-wuku">${daftar_wukuBali[jd2wuku(b.jdAwal - kosong + i)]}</th>` : "";
        baris.push(`<tr>${wuku}${sel.slice(i, i + 7).join("")}</tr>`);
    }
    const kepala = (besar ? `<th></th>` : "") + SINGKATAN_SAPTAWARA_BALI.slice(1).map(h => `<th>${besar ? daftar_saptawaraBali[SINGKATAN_SAPTAWARA_BALI.indexOf(h)] : h}</th>`).join("");
    return `<table class="kalender-mini${besar ? " mini-besar" : ""}"><tr>${kepala}</tr>${baris.join("")}</table>`;
}

// Baris-baris "label: nilai" dalam tabel dua kolom
function htmlDaftarNilai(pasangan) {
    return `<table class="daftar-nilai">${pasangan.map(([l, v]) => `<tr><th>${l}</th><td>${v || "&ndash;"}</td></tr>`).join("")}</table>`;
}

function wewaranBali(jd) {
    const f = dataHari(jd, "saka");
    return [
        ["ékawară", f.ekawara], ["dwiwară", f.dwiwara], ["triwară", f.triwara], ["caturwară", f.caturwara],
        ["pañcawară", f.pancawara], ["ṣaḍwară", f.sadwara], ["saptawară",
            `${daftar_saptawaraBali[jd2w7(jd)]}${subscript(neptu_saptawara[jd2w7(jd)])}`],
        ["aṣṭawară", f.astawara], ["saṅawară", f.sangawara], ["dasawară", f.dasawara],
    ];
}

function pawukonBali(jd) {
    const f = dataHari(jd, "saka");
    return [
        ["wuku", wukuPanjangBali(jd)], ["iṅkĕl", daftar_ingkel[jd2ingkel(jd)]],
        ["jĕjĕpan-iṅkĕl", f.jejepan], ["pañcasudă", f.pancasuda], ["rakam", f.rakam],
        ["pararasan", f.pararasan], ["lintaṅ", f.lintang], ["watĕk", f.watek],
        ["éka jală rsi", f.ekaJalaRsi], ["pratithi", f.pratithi],
    ];
}


// --- kalender sobek (A6) ----------------------------------------------------------

function lembarSobekBali(info) {
    const lembar = [];
    const jumlah = info.jdAkhir - info.jdAwal + 1;
    const judulKalender = info.utama === "gregorian" ? `Kalender Bali ${info.tahun}` : `Kalender Saka Bali ${info.tahun}`;
    for (let jd = info.jdAwal; jd <= info.jdAkhir; jd++) {
        const hariKe = jd - info.jdAwal + 1;
        lembar.push(() => sobekBali(info, jd, hariKe, jumlah, judulKalender));
    }
    return lembar;
}

function sobekBali(info, jd, hariKe, jumlah, judulKalender) {
    const b = bulanInfo(info, jd);
    const d = dewasaHariBali(jd);
    const f = dataHari(jd, "saka");
    const utamaGreg = info.utama === "gregorian";
    const lain = utamaGreg
        ? `${sasihPanjangBali(jd)}, ${teksParoBali(jd)}`
        : `${tanggalGregPanjang(jd)}`;
    const kecil = [
        ["triwară", f.triwara], ["caturwară", f.caturwara], ["ṣaḍwară", f.sadwara], ["aṣṭawară", f.astawara],
        ["saṅawară", f.sangawara], ["dasawară", f.dasawara], ["dwiwară", f.dwiwara], ["ékawară", f.ekawara],
        ["pañcasudă", f.pancasuda], ["rakam", f.rakam], ["pararasan", f.pararasan], ["lintaṅ", f.lintang],
        ["watĕk", f.watek], ["éka jală rsi", f.ekaJalaRsi], ["jĕjĕpan", f.jejepan], ["pratithi", f.pratithi],
    ];
    const pengalihan = jd2pengalihanBali(jd);
    return `
        <div class="sobek-pita"><span>${judulKalender}</span></div>
        <div class="sobek-kepala">
            <div class="pas-wadah"><span class="pas"><b>${judulBulanUtamaBali(info, b)}</b></span></div>
            <div class="pas-wadah kanan"><span class="pas">${bulanPendampingBali(info, jd)}</span></div>
        </div>
        <div class="sobek-angka">${angkaUtamaBali(jd, info.utama)}</div>
        <div class="sobek-hari">${namaHariBali(jd)}</div>
        <div class="sobek-sub pas-wadah"><span class="pas">${utamaGreg ? lain : teksParoBali(jd)} &middot; wuku ${wukuPanjangBali(jd)}</span></div>
        ${htmlHariRayaBali(jd, "sobek-hari-raya")}
        <div class="sobek-tanggal-lain">
            ${utamaGreg ? "" : `<div class="pas-wadah"><span class="pas"><b>${lain}</b></span></div>`}
            <div class="pas-wadah"><span class="pas">tĕṅanan ${htmlTanggalTenganan(jd)} &middot; pranată masă ${htmlTanggalMangsa(jd)}</span></div>
            <div class="pas-wadah"><span class="pas">${d.tithi}, hari ${d.hari} &middot; ${d.ngunya}${d.ratu ? ` &middot; ratu ${d.ratu}` : ""} &middot; rasi ${d.rasi}</span></div>
            ${pengalihan ? `<div class="pas-wadah"><span class="pas">ṅunaratri: saṅkĕr ${daftar_sangkerBali[pengalihan.sangker]}, bagian ${pengalihan.bagian}</span></div>` : ""}
        </div>
        <table class="sobek-wara">${Array.from({ length: kecil.length / 2 }, (_, i) =>
            `<tr><th>${kecil[2 * i][0]}</th><td class="pas-wadah"><span class="pas">${_ul(kecil[2 * i][1])}</span></td>
                 <th>${kecil[2 * i + 1][0]}</th><td class="pas-wadah"><span class="pas">${_ul(kecil[2 * i + 1][1])}</span></td></tr>`).join("")}
        </table>
        <div class="sobek-dewasa lentur"><b>dewasa:</b> ${d.dewasa.join(", ") || "&ndash;"}</div>
        <div class="sobek-kaki">
            ${htmlKalenderMini(info, b, jd)}
            <div class="sobek-hari-ke">hari ke-${hariKe}<br>dari ${jumlah}<div class="merk">${MERK_BALI}</div></div>
        </div>`;
}


// --- almanak (A5) -----------------------------------------------------------------

function lembarAlmanakBali(info) {
    const judulBuku = info.utama === "gregorian" ? `Almanak Bali ${info.tahun}` : `Almanak Saka Bali ${info.tahun}`;
    // nomor halaman pembuka tiap bulan: 4 halaman depan, lalu (1 + jumlah hari) per bulan
    const halamanBulan = [];
    let n = 5;
    for (const b of info.bulan) { halamanBulan.push(n); n += 1 + (b.jdAkhir - b.jdAwal + 1); }

    const lembar = [
        () => ({ kelas: "tanpa-nomor", html: almanakSampulBali(info, judulBuku) }),
        ({ nomor }) => almanakHalaman(judulBuku, "keterangan", nomor, almanakKeteranganBali()),
        ({ nomor }) => almanakHalaman(judulBuku, "daftar isi", nomor, almanakDaftarIsiBali(info, halamanBulan)),
        ({ nomor }) => almanakHalaman(judulBuku, "ringkasan tahun", nomor, almanakRingkasanBali(info)),
    ];
    info.bulan.forEach(b => {
        lembar.push(({ nomor }) => almanakHalaman(judulBuku, judulBulanUtamaBali(info, b), nomor, almanakPembukaBulanBali(info, b), "pembuka-bulan"));
        for (let jd = b.jdAwal; jd <= b.jdAkhir; jd++) {
            lembar.push(({ nomor }) => almanakHalaman(judulBuku, judulBulanUtamaBali(info, b), nomor, almanakHariBali(info, jd)));
        }
    });
    while (lembar.length % 4) {
        lembar.push(({ nomor }) => almanakHalaman(judulBuku, "catatan", nomor, `<div class="almanak-judul">catatan</div><div class="garis-catatan"></div>`));
    }
    return lembar;
}

// Bingkai halaman: kepala berjalan (judul buku di halaman kiri, bagian di halaman kanan) dan nomor halaman
function almanakHalaman(judulBuku, bagian, nomor, isi, kelas = "") {
    const kepala = nomor % 2 ? bagian : judulBuku;
    return {
        kelas,
        html: `<div class="almanak-kepala pas-wadah"><span class="pas">${kepala}</span></div>
               <div class="almanak-badan">${isi}</div>
               <div class="almanak-kaki">${nomor}</div>`,
    };
}

function almanakSampulBali(info, judulBuku) {
    return `
        <div class="sampul">
            <img src="assets/marshall-web-bali.png" class="sampul-logo" onerror="this.remove()">
            <div class="sampul-judul">${judulBuku}</div>
            <div class="sampul-sub">${tanggalGregPanjang(info.jdAwal)} &ndash; ${tanggalGregPanjang(info.jdAkhir)}</div>
            <div class="sampul-sub">${info.jdAkhir - info.jdAwal + 1} hari &middot; kalender utama: ${info.nama}</div>
            <div class="sampul-merk">${MERK_BALI}<br>Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i></div>
        </div>`;
}

function almanakKeteranganBali() {
    return `
        <div class="almanak-judul">keterangan</div>
        <div class="almanak-teks">
            <p><b>Susunan.</b> Setiap bulan dibuka dengan kalender bulan itu beserta rahinan dan libur nasionalnya,
            diikuti satu halaman untuk setiap hari.</p>
            <p><b>Taṅgal sasih.</b> Angka <span class="tanggal-penanggal">merah</span> adalah pĕnaṅgal (paro terang,
            sampai purnamă), angka <span class="tanggal-pangelong">hitam</span> adalah paṅĕloṅ (paro gelap, sampai tilĕm).
            Dua angka seperti 14/15 menandai ṅunaratri: dua taṅgal jatuh pada satu hari.</p>
            <p><b>Angka kecil.</b> Angka di bawah nama (mis. pasah<sub>9</sub>) adalah urip; angka di atas
            (mis. <sup>12</sup>wuku) adalah nomor urut.</p>
            <p><b>Wewaran.</b> Triwară merah: pasah atau kajĕṅ kliwon; pañcawară merah: kajĕṅ kliwon. Angka sesudah
            pañcawară adalah jumlah urip saptawară dan pañcawară.</p>
            <p><b>Dewasa.</b> <span class="dewasa-ayu">ayu</span>, <span class="dewasa-campur">campur</span>,
            <span class="dewasa-ala">ala</span>; tanpa warna: dewasa khas Wariga Krimping.
            "Baik untuk" dihitung dari dewasa hari itu (skor ${DEWASA_SKOR_MINIMAL} ke atas, tanpa larangan).</p>
            <p><b>Libur nasional.</b> Hanya libur yang tanggalnya pasti: 1 Januari, 1 Mei, 1 Juni, 17 Agustus,
            25 Desember, Jumat Agung, dan Kenaikan Yesus Kristus. Libur lain (Nyepi, Idulfitri, Iduladha, Imlek,
            Waisak, cuti bersama) mengikuti keputusan pemerintah tiap tahun dan tidak dicantumkan.</p>
        </div>`;
}

function almanakDaftarIsiBali(info, halamanBulan) {
    const baris = info.bulan.map((b, i) => `<tr><td>${judulBulanUtamaBali(info, b)}</td>
        <td class="kecil">${jd2greg(b.jdAwal).day}/${jd2greg(b.jdAwal).month} &ndash; ${jd2greg(b.jdAkhir).day}/${jd2greg(b.jdAkhir).month}</td>
        <td class="nomor">${halamanBulan[i]}</td></tr>`).join("");
    return `<div class="almanak-judul">daftar isi</div>
        <table class="daftar-isi">
            <tr><td>keterangan</td><td></td><td class="nomor">2</td></tr>
            <tr><td>ringkasan tahun</td><td></td><td class="nomor">4</td></tr>
            ${baris}
        </table>`;
}

function almanakRingkasanBali(info) {
    const tahunSaka = jd2tahunSakaBali(info.jdAwal), tahunSakaAkhir = jd2tahunSakaBali(info.jdAkhir);
    const rt = tahunSakaBali2rahTenggek(tahunSaka);
    const sasih = sasihTahunSakaBali(tahunSaka);
    const sisipan = sasih.filter(s => s.sisipan).map(s => namaSasihBali(s.sasih, s.sisipan));
    const tw = jd2tahunWukuBali(info.jdAwal);
    const baris = info.bulan.map(b => `<tr><td>${judulBulanUtamaBali(info, b)}</td>
        <td>${info.utama === "gregorian" ? rentangNilai(namaSasihBali(jd2sakaBali(b.jdAwal).sasih, jd2sakaBali(b.jdAwal).sisipan), namaSasihBali(jd2sakaBali(b.jdAkhir).sasih, jd2sakaBali(b.jdAkhir).sisipan))
                                          : `${tanggalGregPanjang(b.jdAwal)}`}</td>
        <td class="nomor">${b.jdAkhir - b.jdAwal + 1}</td></tr>`).join("");
    const libur = [];
    for (let jd = info.jdAwal; jd <= info.jdAkhir; jd++) {
        for (const nama of jd2liburNasional(jd)) libur.push(`<tr><td>${tanggalGregPanjang(jd)}</td><td>${nama}</td></tr>`);
    }
    return `<div class="almanak-judul">ringkasan tahun</div>
        ${htmlDaftarNilai([
            ["tahun", info.utama === "gregorian" ? `${info.tahun} Masehi (Saka ${rentangNilai(tahunSaka, tahunSakaAkhir)})` : `Saka ${info.tahun}`],
            ["awal", `${tanggalGregPanjang(info.jdAwal)} (${namaHariBali(info.jdAwal)})`],
            ["akhir", `${tanggalGregPanjang(info.jdAkhir)} (${namaHariBali(info.jdAkhir)})`],
            ["panjang", `${info.bulan.length} bulan, ${info.jdAkhir - info.jdAwal + 1} hari`],
            ["sasih sisipan", sisipan.join(", ") || "&ndash;"],
            ["rah, tĕṅgĕk", `${rt.rah}, ${rt.tenggek}`],
            ["windu", bernomor(daftar_winduBali, rt.windu)],
            ["tahun wuku", `${tw.tahun}`],
        ])}
        <div class="almanak-subjudul">${info.utama === "gregorian" ? "bulan dan sasih" : "sasih"}</div>
        <table class="daftar-isi"><tr><th>bulan</th><th>${info.utama === "gregorian" ? "sasih" : "awal"}</th><th class="nomor">hari</th></tr>${baris}</table>
        <div class="almanak-subjudul">libur nasional pasti</div>
        <table class="daftar-isi">${libur.join("") || "<tr><td>&ndash;</td></tr>"}</table>`;
}

function almanakPembukaBulanBali(info, b) {
    const hariRaya = [];
    for (let jd = b.jdAwal; jd <= b.jdAkhir; jd++) {
        const { libur, rahinan } = hariRayaBali(jd);
        if (!libur.length && !rahinan.length) continue;
        hariRaya.push(`<b>${angkaUtamaBali(jd, info.utama)}</b> (${jd2greg(jd).day}/${jd2greg(jd).month}): ${[...libur.map(n => `<span class="libur">${n}</span>`), ...rahinan].join(", ")}`);
    }
    return `
        <div class="almanak-judul">${judulBulanUtamaBali(info, b)}</div>
        <div class="almanak-sub">${tanggalGregPanjang(b.jdAwal)} &ndash; ${tanggalGregPanjang(b.jdAkhir)} &middot; ${b.jdAkhir - b.jdAwal + 1} hari</div>
        <div class="almanak-sub">${htmlNgunya(b.jdAwal, b.jdAkhir)} &middot; wuku ${rentangNilai(daftar_wukuBali[jd2wuku(b.jdAwal)], daftar_wukuBali[jd2wuku(b.jdAkhir)])}</div>
        ${htmlKalenderMini(info, b, null, true)}
        <div class="almanak-subjudul">rahinan dan libur</div>
        <div class="almanak-teks lentur">${hariRaya.join("<br>") || "&ndash;"}</div>
        <div class="almanak-sub kecil">${htmlTenganan(b.jdAwal, b.jdAkhir)} &middot; ${htmlPranataMasa(b.jdAwal, b.jdAkhir)}</div>`;
}

function almanakHariBali(info, jd) {
    const d = dewasaHariBali(jd);
    const utamaGreg = info.utama === "gregorian";
    const tw = jd2tahunWukuBali(jd);
    const pengalihan = jd2pengalihanBali(jd);
    const s = jd2sakaBali(jd);
    const baik = kegiatanBaikBali(jd);
    const t = jd2tenganan(jd);
    return `
        <div class="almanak-hari-kepala">
            <div class="almanak-angka">${angkaUtamaBali(jd, info.utama)}</div>
            <div class="almanak-hari-judul">
                <div class="besar">${namaHariBali(jd)}</div>
                <div>${utamaGreg ? `${sasihPanjangBali(jd)}, ${teksParoBali(jd)}` : `${teksParoBali(jd)} &middot; ${tanggalGregPanjang(jd)}`}</div>
                <div class="kecil">hari ke-${jd - info.jdAwal + 1} dari ${info.jdAkhir - info.jdAwal + 1}</div>
            </div>
        </div>
        ${htmlHariRayaBali(jd, "almanak-hari-raya")}
        <div class="almanak-dua-kolom">
            <div>
                <div class="almanak-subjudul">wewaran</div>
                ${htmlDaftarNilai(wewaranBali(jd))}
            </div>
            <div>
                <div class="almanak-subjudul">pawukon</div>
                ${htmlDaftarNilai(pawukonBali(jd))}
            </div>
        </div>
        <div class="almanak-subjudul">taṅgal dan masa</div>
        ${htmlDaftarNilai([
            ["sasih", `${sasihPanjangBali(jd)}, ṅuña ${daftar_sasihBali[sasihBali2ngunya(s.sasih, s.tahunSaka)]}`],
            ["tiŧi", `${d.tithi}, hari ${d.hari}`],
            ["wariga krimping", `${d.ngunya}${d.ratu ? `, ratu ${d.ratu}` : ""}, rasi ${d.rasi}`],
            ...(pengalihan ? [["ṅunaratri", `saṅkĕr ${superscript(pengalihan.sangker)}${daftar_sangkerBali[pengalihan.sangker]}, bagian ${pengalihan.bagian}`]] : []),
            ["tĕṅanan", `${htmlTanggalTenganan(jd)} ${t.tahun}`],
            ["pranată masă", `${htmlTanggalMangsa(jd)} ${jd2pranataMangsa(jd).tahunMangsa}`],
            ["tahun wuku", `${tw.tahun}, ${bernomor(daftar_bulanWukuBali, tw.bulan)}`],
            ...(utamaGreg ? [] : [["grégorian", tanggalGregPanjang(jd)]]),
        ])}
        <div class="almanak-subjudul">ala-ayuning dewasa</div>
        <div class="almanak-teks lentur">${d.dewasa.join(", ") || "&ndash;"}</div>
        <div class="almanak-subjudul">baik untuk</div>
        <div class="almanak-teks lentur">${baik.map(k => `<b>${k.kategori}:</b> ${k.baik.join(", ")}`).join("<br>") || "&ndash;"}</div>
        <div class="garis-catatan"></div>`;
}