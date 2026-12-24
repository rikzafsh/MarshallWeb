"use strict";

// =============================================================================
// ui/cetak-harian.js - tata letak kalender sobek (A6) dan almanak (A5)
//
// Tata letak sama untuk semua sistem; isinya diberikan "adaptor" sistem
// (mis. halaman/bali-harian.js, halaman/jawa-harian.js). Dicetak oleh
// ui/cetak-buku.js; gaya di css/cetak-buku.css.
//
//   lembarSobek(adaptor, info)    satu lembar A6 per hari (satu sisi)
//   lembarAlmanak(adaptor, info)  buku A5: sampul, keterangan, daftar isi,
//                                 ringkasan tahun, lalu per bulan: pembuka bulan
//                                 + satu halaman per hari; diakhiri halaman
//                                 catatan sampai kelipatan 4
//
// info (ui/halaman.js) = { utama, nama, tahun, jdAwal, jdAkhir,
//                          bulan: [{ nomor, nama, jdAwal, jdAkhir }] }
//
// Adaptor (yang bertanda ? boleh tidak ada):
//   nama              nama sistem untuk judul ("Bali", "Jawa")
//   utamaSendiri?     true: kalender utama "gregorian" juga ditangani adaptor
//                     (angka, judulBulan, pendamping), bukan tanggal Masehi sejarah
//   pendamping(jd, utama)?  bulan pendamping (bawaan: Gregorian, atau bulanSistem
//                     bila utama Gregorian)
//   logo?             berkas logo sampul
//   angka(jd, utama)  angka besar bila kalender utama bukan Gregorian
//   judulBulan(b, info)?  judul bulan utama (bawaan: "nama tahun")
//   bulanSistem(jd)   nama bulan sistem untuk jd (pendamping bila utama Gregorian)
//   namaHari(jd)      nama hari ("rĕdité umanis")
//   sub(jd, utama)    satu baris di bawah nama hari
//   hariRaya(jd, utama)  daftar hari raya sistem (libur nasional ditambahkan mesin)
//   keteranganSobek(jd, utama)  baris-baris kecil di bawah hari raya (sobek)
//   unsurSobek(jd)    pasangan [label, nilai] untuk tabel sobek (dua per baris)
//   rincianSobek(jd)  teks panjang sobek (dikecilkan bila tidak muat)
//   kolom(jd)         [{ judul, baris: [[label, nilai]] }] dua kolom berdampingan (almanak)
//   tabel(jd, utama)  { judul, baris } satu tabel selebar halaman (almanak)
//   rincian(jd)       [{ judul, html }] teks panjang almanak
//   hariMini          7 singkatan nama hari (Minggu dulu) untuk kalender mini
//   hariMiniPanjang?  7 nama hari untuk kalender pembuka bulan
//   miniLain(jd, utama)?  baris kecil di sel kalender pembuka bulan
//   kolomMini(jd)?    judul baris (mis. wuku) di kalender pembuka bulan
//   subBulan(b, info)?    baris keterangan di bawah judul pembuka bulan
//   catatanBulan(b, info)?  catatan kecil di akhir pembuka bulan
//   ringkasan(info)   pasangan [label, nilai] ringkasan tahun
//   keterangan        paragraf-paragraf (html) khusus sistem untuk halaman keterangan
//
// Butuh: data/libur-nasional.js (jd2liburNasional), inti (jd2greg, jd2hariPekan, …)
// =============================================================================

const MERK_CETAK = "by Rikza F. Sh. | FAR Project &middot; &copy; 2026";

// --- bagian umum --------------------------------------------------------------

// "a – b", atau satu nilai bila sama
function rentangCetak(a, b) {
    return a === b ? `${a}` : `${a} &ndash; ${b}`;
}

function tanggalGregPanjang(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${daftar_bulanGreg[g.month]} ${g.year}`;
}

function tanggalGregPendek(jd) {
    const g = jd2greg(jd);
    return `${g.day}/${g.month}`;
}

// Hari merah untuk angka Gregorian: Minggu atau libur nasional
function merahGreg(jd) {
    return jd2hariPekan(jd) === 0 || jd2liburNasional(jd).length > 0;
}

// Kalender utama Gregorian yang ditangani mesin (tanggal Masehi sejarah)
const utamaGregUmum = (a, utama) => utama === "gregorian" && !a.utamaSendiri;

function angkaUtama(a, jd, utama) {
    if (utamaGregUmum(a, utama)) return `<span class="${merahGreg(jd) ? "angka-merah" : ""}">${jd2greg(jd).day}</span>`;
    return a.angka(jd, utama);
}

function judulBulanUtama(a, info, b) {
    if (utamaGregUmum(a, info.utama)) return `${daftar_bulanGreg[jd2greg(b.jdAwal).month]} ${jd2greg(b.jdAwal).year}`;
    return a.judulBulan ? a.judulBulan(b, info) : `${b.nama} ${info.tahun}`;
}

function bulanPendamping(a, info, jd) {
    if (a.pendamping) return a.pendamping(jd, info.utama);
    if (info.utama === "gregorian") return a.bulanSistem(jd);
    const g = jd2greg(jd);
    return `${daftar_bulanGreg[g.month]} ${g.year}`;
}

function judulKalender(a, info, jenis) {
    const nama = utamaGregUmum(a, info.utama) ? a.nama : info.nama;
    return `${jenis} ${nama} ${info.tahun}`;
}

function bulanInfo(info, jd) {
    return info.bulan.find(b => b.jdAwal <= jd && jd <= b.jdAkhir);
}

// Libur nasional (merah) lalu hari raya sistem
function daftarHariRaya(a, jd, utama) {
    return [...jd2liburNasional(jd).map(n => `<span class="libur">${n}</span>`), ...a.hariRaya(jd, utama)];
}

function htmlHariRaya(a, jd, kelas, utama) {
    const isi = daftarHariRaya(a, jd, utama);
    return isi.length ? `<div class="${kelas}">${isi.join(" &middot; ")}</div>` : "";
}

function htmlDaftarNilai(pasangan) {
    return `<table class="daftar-nilai">${pasangan.map(([l, v]) =>
        `<tr><th>${l}</th><td>${v === "" || v == null ? "&ndash;" : v}</td></tr>`).join("")}</table>`;
}

// Kalender mini bulan utama; `sorot` ditandai. besar: sel berisi baris miniLain
// dan judul baris kolomMini (pembuka bulan almanak)
function htmlKalenderMini(a, info, b, sorot = null, besar = false) {
    const kosong = jd2hariPekan(b.jdAwal);
    const sel = [];
    for (let i = 0; i < kosong; i++) sel.push(`<td></td>`);
    for (let jd = b.jdAwal; jd <= b.jdAkhir; jd++) {
        const kelas = [jd === sorot ? "sorot" : "", daftarHariRaya(a, jd, info.utama).length ? "ada-hari-raya" : ""].join(" ").trim();
        let isi = angkaUtama(a, jd, info.utama);
        if (besar) {
            const lain = a.miniLain ? a.miniLain(jd, info.utama) : [tanggalGregPendek(jd)];
            isi = `<div class="mini-angka">${isi}</div>${lain.map(l => `<div class="mini-lain">${l}</div>`).join("")}`;
        }
        sel.push(`<td class="${kelas}">${isi}</td>`);
    }
    while (sel.length % 7) sel.push(`<td></td>`);
    const kiri = besar && a.kolomMini;
    const baris = [];
    for (let i = 0; i < sel.length; i += 7) {
        baris.push(`<tr>${kiri ? `<th class="mini-wuku">${a.kolomMini(b.jdAwal - kosong + i)}</th>` : ""}${sel.slice(i, i + 7).join("")}</tr>`);
    }
    const judul = besar ? (a.hariMiniPanjang ?? a.hariMini) : a.hariMini;
    const kepala = (kiri ? `<th></th>` : "") + judul.map(h => `<th>${h}</th>`).join("");
    return `<table class="kalender-mini${besar ? " mini-besar" : ""}"><tr>${kepala}</tr>${baris.join("")}</table>`;
}


// --- kalender sobek (A6) -------------------------------------------------------

function lembarSobek(a, info) {
    const jumlah = info.jdAkhir - info.jdAwal + 1;
    const judul = judulKalender(a, info, "Kalender");
    return Array.from({ length: jumlah }, (_, i) => () => sobekHari(a, info, info.jdAwal + i, i + 1, jumlah, judul));
}

function sobekHari(a, info, jd, hariKe, jumlah, judul) {
    const b = bulanInfo(info, jd);
    const pas = isi => `<div class="pas-wadah"><span class="pas">${isi}</span></div>`;
    const unsur = a.unsurSobek(jd);
    if (unsur.length % 2) unsur.push(["", ""]);
    const sel = v => `<td class="pas-wadah"><span class="pas">${v === "" || v == null ? "&ndash;" : v}</span></td>`;
    const baris = [];
    for (let i = 0; i < unsur.length; i += 2) {
        baris.push(`<tr><th>${unsur[i][0]}</th>${sel(unsur[i][1])}<th>${unsur[i + 1][0]}</th>${unsur[i + 1][0] ? sel(unsur[i + 1][1]) : "<td></td>"}</tr>`);
    }
    return `
        <div class="sobek-pita"><span>${judul}</span></div>
        <div class="sobek-kepala">
            ${pas(`<b>${judulBulanUtama(a, info, b)}</b>`)}
            <div class="pas-wadah kanan"><span class="pas">${bulanPendamping(a, info, jd)}</span></div>
        </div>
        <div class="sobek-angka">${angkaUtama(a, jd, info.utama)}</div>
        <div class="sobek-hari">${a.namaHari(jd)}</div>
        <div class="sobek-sub">${pas(a.sub(jd, info.utama))}</div>
        ${htmlHariRaya(a, jd, "sobek-hari-raya", info.utama)}
        <div class="sobek-tanggal-lain">${a.keteranganSobek(jd, info.utama).map(pas).join("")}</div>
        ${baris.length ? `<table class="sobek-wara">${baris.join("")}</table>` : ""}
        <div class="sobek-dewasa lentur">${a.rincianSobek(jd) || ""}</div>
        <div class="sobek-kaki">
            ${htmlKalenderMini(a, info, b, jd)}
            <div class="sobek-hari-ke">hari ke-${hariKe}<br>dari ${jumlah}<div class="merk">${MERK_CETAK}</div></div>
        </div>`;
}


// --- almanak (A5) --------------------------------------------------------------

function lembarAlmanak(a, info) {
    const judulBuku = judulKalender(a, info, "Almanak");
    // nomor halaman pembuka tiap bulan: 4 halaman depan, lalu (1 + jumlah hari) per bulan
    const halamanBulan = [];
    let n = 5;
    for (const b of info.bulan) { halamanBulan.push(n); n += 1 + (b.jdAkhir - b.jdAwal + 1); }

    const lembar = [
        () => ({ kelas: "tanpa-nomor", html: almanakSampul(a, info, judulBuku) }),
        ({ nomor }) => almanakHalaman(judulBuku, "keterangan", nomor, almanakKeterangan(a)),
        ({ nomor }) => almanakHalaman(judulBuku, "daftar isi", nomor, almanakDaftarIsi(a, info, halamanBulan)),
        ({ nomor }) => almanakHalaman(judulBuku, "ringkasan tahun", nomor, almanakRingkasan(a, info)),
    ];
    for (const b of info.bulan) {
        const judulBulan = judulBulanUtama(a, info, b);
        lembar.push(({ nomor }) => almanakHalaman(judulBuku, judulBulan, nomor, almanakPembukaBulan(a, info, b), "pembuka-bulan"));
        for (let jd = b.jdAwal; jd <= b.jdAkhir; jd++) {
            lembar.push(({ nomor }) => almanakHalaman(judulBuku, judulBulan, nomor, almanakHari(a, info, jd)));
        }
    }
    while (lembar.length % 4) {
        lembar.push(({ nomor }) => almanakHalaman(judulBuku, "catatan", nomor,
            `<div class="almanak-judul">catatan</div><div class="garis-catatan"></div>`));
    }
    return lembar;
}

// Bingkai halaman: kepala berjalan (judul buku di halaman kiri, bagian di halaman kanan) dan nomor halaman
function almanakHalaman(judulBuku, bagian, nomor, isi, kelas = "") {
    return {
        kelas,
        html: `<div class="almanak-kepala pas-wadah"><span class="pas">${nomor % 2 ? bagian : judulBuku}</span></div>
               <div class="almanak-badan">${isi}</div>
               <div class="almanak-kaki">${nomor}</div>`,
    };
}

function almanakSampul(a, info, judulBuku) {
    return `
        <div class="sampul">
            ${a.logo ? `<img src="${a.logo}" class="sampul-logo" onerror="this.remove()">` : ""}
            <div class="sampul-judul">${judulBuku}</div>
            <div class="sampul-sub">${tanggalGregPanjang(info.jdAwal)} &ndash; ${tanggalGregPanjang(info.jdAkhir)}</div>
            <div class="sampul-sub">${info.jdAkhir - info.jdAwal + 1} hari &middot; kalender utama: ${info.nama}</div>
            <div class="sampul-merk">${MERK_CETAK}<br>Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i></div>
        </div>`;
}

function almanakKeterangan(a) {
    return `
        <div class="almanak-judul">keterangan</div>
        <div class="almanak-teks">
            <p><b>Susunan.</b> Setiap bulan dibuka dengan kalender bulan itu beserta hari raya dan libur
            nasionalnya, diikuti satu halaman untuk setiap hari. Angka Gregorian merah: hari Minggu atau
            libur nasional.</p>
            ${a.keterangan.map(p => `<p>${p}</p>`).join("")}
            <p><b>Libur nasional.</b> Hanya libur yang tanggalnya pasti: 1 Januari, 1 Mei, 1 Juni, 17 Agustus,
            25 Desember, Jumat Agung, dan Kenaikan Yesus Kristus. Libur lain (Nyepi, Idulfitri, Iduladha, Imlek,
            Waisak, cuti bersama) mengikuti keputusan pemerintah tiap tahun dan tidak dicantumkan.</p>
        </div>`;
}

function almanakDaftarIsi(a, info, halamanBulan) {
    const baris = info.bulan.map((b, i) => `<tr><td>${judulBulanUtama(a, info, b)}</td>
        <td class="kecil">${tanggalGregPendek(b.jdAwal)} &ndash; ${tanggalGregPendek(b.jdAkhir)}</td>
        <td class="nomor">${halamanBulan[i]}</td></tr>`).join("");
    return `<div class="almanak-judul">daftar isi</div>
        <table class="daftar-isi">
            <tr><td>keterangan</td><td></td><td class="nomor">2</td></tr>
            <tr><td>ringkasan tahun</td><td></td><td class="nomor">4</td></tr>
            ${baris}
        </table>`;
}

function almanakRingkasan(a, info) {
    const utamaGreg = utamaGregUmum(a, info.utama);
    const baris = info.bulan.map(b => `<tr><td>${judulBulanUtama(a, info, b)}</td>
        <td>${utamaGreg ? rentangCetak(a.bulanSistem(b.jdAwal), a.bulanSistem(b.jdAkhir)) : tanggalGregPanjang(b.jdAwal)}</td>
        <td class="nomor">${b.jdAkhir - b.jdAwal + 1}</td></tr>`).join("");
    const libur = [];
    for (let jd = info.jdAwal; jd <= info.jdAkhir; jd++) {
        for (const nama of jd2liburNasional(jd)) libur.push(`<tr><td>${tanggalGregPanjang(jd)}</td><td>${nama}</td></tr>`);
    }
    return `<div class="almanak-judul">ringkasan tahun</div>
        ${htmlDaftarNilai([
            ["awal", `${tanggalGregPanjang(info.jdAwal)} (${a.namaHari(info.jdAwal)})`],
            ["akhir", `${tanggalGregPanjang(info.jdAkhir)} (${a.namaHari(info.jdAkhir)})`],
            ["panjang", `${info.bulan.length} bulan, ${info.jdAkhir - info.jdAwal + 1} hari`],
            ...a.ringkasan(info),
        ])}
        <div class="almanak-subjudul">bulan</div>
        <table class="daftar-isi"><tr><th>bulan</th><th>${utamaGreg ? a.nama : "awal"}</th><th class="nomor">hari</th></tr>${baris}</table>
        <div class="almanak-subjudul">libur nasional pasti</div>
        <table class="daftar-isi">${libur.join("") || "<tr><td>&ndash;</td></tr>"}</table>`;
}

function almanakPembukaBulan(a, info, b) {
    const hariRaya = [];
    for (let jd = b.jdAwal; jd <= b.jdAkhir; jd++) {
        const isi = daftarHariRaya(a, jd, info.utama);
        if (isi.length) hariRaya.push(`<b>${angkaUtama(a, jd, info.utama)}</b> (${tanggalGregPendek(jd)}): ${isi.join(", ")}`);
    }
    return `
        <div class="almanak-judul">${judulBulanUtama(a, info, b)}</div>
        <div class="almanak-sub">${tanggalGregPanjang(b.jdAwal)} &ndash; ${tanggalGregPanjang(b.jdAkhir)} &middot; ${b.jdAkhir - b.jdAwal + 1} hari</div>
        ${(a.subBulan ? a.subBulan(b, info) : []).map(l => `<div class="almanak-sub">${l}</div>`).join("")}
        ${htmlKalenderMini(a, info, b, null, true)}
        <div class="almanak-subjudul">hari raya dan libur</div>
        <div class="almanak-teks lentur">${hariRaya.join("<br>") || "&ndash;"}</div>
        ${a.catatanBulan ? `<div class="almanak-sub kecil">${a.catatanBulan(b, info)}</div>` : ""}`;
}

function almanakHari(a, info, jd) {
    const kolom = a.kolom(jd);
    const tabel = a.tabel(jd, info.utama);
    // tanggal Gregorian ditambahkan kecuali utamanya Gregorian atau adaptor menanganinya sendiri
    const utamaGreg = info.utama === "gregorian" || a.utamaSendiri;
    return `
        <div class="almanak-hari-kepala">
            <div class="almanak-angka">${angkaUtama(a, jd, info.utama)}</div>
            <div class="almanak-hari-judul">
                <div class="besar">${a.namaHari(jd)}</div>
                <div>${a.sub(jd, info.utama)}${utamaGreg ? "" : ` &middot; ${tanggalGregPanjang(jd)}`}</div>
                <div class="kecil">hari ke-${jd - info.jdAwal + 1} dari ${info.jdAkhir - info.jdAwal + 1}</div>
            </div>
        </div>
        ${htmlHariRaya(a, jd, "almanak-hari-raya", info.utama)}
        <div class="almanak-dua-kolom">
            ${kolom.map(k => `<div><div class="almanak-subjudul">${k.judul}</div>${htmlDaftarNilai(k.baris)}</div>`).join("")}
        </div>
        <div class="almanak-subjudul">${tabel.judul}</div>
        ${htmlDaftarNilai(tabel.baris)}
        ${a.rincian(jd).map(r => `<div class="almanak-subjudul">${r.judul}</div>
            <div class="almanak-teks lentur">${r.html || "&ndash;"}</div>`).join("")}
        <div class="garis-catatan"></div>`;
}