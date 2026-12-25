"use strict";

// =============================================================================
// halaman/sunda.js - penyusun halaman sunda.html (Kalender Sunda)
//
// Dua kalender Sunda (sistem/sunda.js): Caka Sunda (candra, dengan windu dan
// induṅ poé) dan Saka Sunda (surya). Wuku dan wara memakai pawukon Sunda
// (sinta Sunda = np Jawa 141; lihat bagian pawukon di sistem/sunda.js).
//
// Kalender utama (dasar grid) dapat dipilih: Caka Sunda, Saka Sunda, atau
// Gregorian (KALENDER_UTAMA di akhir berkas). Gregorian di halaman ini adalah
// tanggal Masehi sejarah: Julian sebelum 15-10-1582.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (4 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

// Tahun Caka: nama taun dan angkanya, mis. "⁸huraṅ tutug 1952"
function namaTahunCaka(tahun) {
    return `${bernomor(daftar_tahunCakaSunda, tahunCakaSunda2taun(tahun))} ${tahun}`;
}

// Windu dan tuṅgul windu, mis. "⁴sañcaya, tuṅgul windu ka-1"
function teksWindu(tahun) {
    const w = tahunCakaSunda2windu(tahun);
    return `${bernomor(daftar_winduCakaSunda, w.windu)}, tuṅgul windu ka-${w.tunggulWindu}`;
}

// Induṅ poé dan tuṅgul poé, mis. "tumpĕk kaliwon, tuṅgul poé ka-17 (1921–2040)"
function teksIndungPoe(tahun) {
    const i = tahunCakaSunda2indungPoe(tahun);
    return `${daftar_saptawaraSunda[i.hariPekan]} ${daftar_pancawaraSunda[i.pancawara]},
        tuṅgul poé ka-${tahunCakaSunda2windu(tahun).tunggulPoe} (${i.tahunAwal}&ndash;${i.tahunAwal + 119})`;
}

// Tanggal Caka dengan paksa: 1s … 15s, 1k … 15k (html: huruf paksa kecil)
function teksTanggalCaka(tanggal) {
    const { paksa, tanggalPaksa } = tanggalCakaSunda2paksa(tanggal);
    return `${tanggalPaksa}${singkatan_paksaCakaSunda[paksa]}`;
}

function htmlTanggalCaka(tanggal) {
    const { paksa, tanggalPaksa } = tanggalCakaSunda2paksa(tanggal);
    return `${tanggalPaksa}<span class="huruf-paksa">${singkatan_paksaCakaSunda[paksa]}</span>`;
}

// Naktu hari/pasar, mis. "7/5"
const teksNaktu = n => `${n.hari}/${n.pasar}`;

// Tanggal ringkas untuk petak "lain": 10/3/1934 S, 1/5/1948 C
const teksCaka = c => `${teksTanggalCaka(c.tanggalCakaSunda)}/${c.bulanCakaSunda}/${c.tahunCakaSunda} C`;
const teksSaka = s => `${s.tanggalSakaSunda}/${s.bulanSakaSunda}/${s.tahunSakaSunda} S`;


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungHijriah(jd) {
    const h = jd2hijriahKhgt(jd);
    return h ? `${h.day} ${superscript(h.month)}${daftar_bulanHijriah[h.month] ?? h.month} ${h.year}` : "-";
}

function ujungGreg(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Judul bulan-tahun dari awal sampai akhir tampilan (rentang bila melintasi bulan/tahun)
function judulRentang(a, b, namaBulan, namaTahun) {
    return a.tahun === b.tahun
        ? `${rentangNilai(namaBulan(a.bulan), namaBulan(b.bulan))} ${namaTahun(b.tahun)}`
        : `${namaBulan(a.bulan)} ${namaTahun(a.tahun)} &ndash; ${namaBulan(b.bulan)} ${namaTahun(b.tahun)}`;
}

// Kolom 2: bulan dan tahun Caka, panjang tahun, windu, induṅ poé
function htmlKolomCaka(jdAwal, jdAkhir) {
    const a = jd2cakaSunda(jdAwal), b = jd2cakaSunda(jdAkhir);
    const judul = judulRentang(
        { bulan: a.bulanCakaSunda, tahun: a.tahunCakaSunda }, { bulan: b.bulanCakaSunda, tahun: b.tahunCakaSunda },
        x => bernomor(daftar_bulanCakaSunda, x), namaTahunCaka);
    const panjang = t => `${panjangTahunCakaSunda(t)} hari`;
    return `
        <span class="judul-sunda bold">${judul}</span><br>
        <b>tanggal:</b> ${teksTanggalCaka(a.tanggalCakaSunda)} &ndash; ${teksTanggalCaka(b.tanggalCakaSunda)};
        <b>tahun:</b> ${rentangNilai(panjang(a.tahunCakaSunda), panjang(b.tahunCakaSunda))};
        <b>tĕmbĕy:</b> ${rentangNilai(tahunCakaSunda2tembey(a.tahunCakaSunda), tahunCakaSunda2tembey(b.tahunCakaSunda))}<br>
        <b>windu:</b> ${rentangNilai(teksWindu(a.tahunCakaSunda), teksWindu(b.tahunCakaSunda))}<br>
        <b>induṅ poé:</b> ${rentangNilai(teksIndungPoe(a.tahunCakaSunda), teksIndungPoe(b.tahunCakaSunda))}
    `;
}

// Kolom 3: bulan dan tahun Saka, panjang tahun
function htmlKolomSaka(jdAwal, jdAkhir) {
    const a = jd2sakaSunda(jdAwal), b = jd2sakaSunda(jdAkhir);
    const judul = judulRentang(
        { bulan: a.bulanSakaSunda, tahun: a.tahunSakaSunda }, { bulan: b.bulanSakaSunda, tahun: b.tahunSakaSunda },
        x => bernomor(daftar_bulanSakaSunda, x), t => t);
    const panjang = t => `${panjangTahunSakaSunda(t)} hari`;
    return `
        <span class="judul-sunda bold">${judul}</span><br>
        <b>tanggal:</b> ${a.tanggalSakaSunda} &ndash; ${b.tanggalSakaSunda};
        <b>tahun:</b> ${rentangNilai(panjang(a.tahunSakaSunda), panjang(b.tahunSakaSunda))};
        <b>tĕmbĕy:</b> ${rentangNilai(tahunSakaSunda2tembey(a.tahunSakaSunda), tahunSakaSunda2tembey(b.tahunSakaSunda))}
    `;
}

// Kolom 4: wuku Sunda di awal dan akhir bulan
function htmlKolomPawukon(jdAwal, jdAkhir) {
    const wuku = jd => bernomor(daftar_wukuSunda, jd2wukuSunda(jd));
    return `<b>wuku:</b> ${rentangNilai(wuku(jdAwal), wuku(jdAkhir))}`;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Semua nilai yang tampil di satu sel hari. Angka besar adalah tanggal kalender
// utama; dua petak "lain" berisi tanggal dua kalender yang lain.
function dataHari(jd, utama = "caka") {
    const g = jd2greg(jd);
    const c = jd2cakaSunda(jd), s = jd2sakaSunda(jd);
    const npS = jd2npSunda(jd);
    const h = jd2hijriahKhgt(jd);
    const tanggal = { caka: htmlTanggalCaka(c.tanggalCakaSunda), saka: s.tanggalSakaSunda, gregorian: g.day };
    const lain = {
        caka: [teksSaka(s), formatGreg(g)],
        saka: [teksCaka(c), formatGreg(g)],
        gregorian: [teksCaka(c), teksSaka(s)],
    };
    return {
        num: tanggal[utama],
        ekawara: daftar_ekawaraSunda[np2w1Sunda(npS)],
        dwiwara: daftar_dwiwaraSunda[np2w2Sunda(npS)],
        triwara: daftar_triwaraSunda[np2w3Sunda(npS)],
        caturwara: daftar_caturwaraSunda[np2w4Sunda(npS)],
        sadwara: daftar_sadwaraSunda[np2w6Sunda(npS)],
        astawara: daftar_astawaraSunda[np2w8Sunda(npS)],
        sangawara: daftar_sangawaraSunda[np2w9Sunda(npS)],
        dasawara: daftar_dasawaraSunda[np2w10Sunda(npS)],
        pancawara: `<b>${daftar_pancawaraSunda[np2w5Sunda(npS)]}</b>`,
        lain1: lain[utama][0],
        lain2: lain[utama][1],
        hijriah: h ? formatHijri(h) : "-",
    };
}

// Isi satu sel: tabel 2 kolom x 8 baris; teks dipaskan oleh ui/pas-teks.js.
//   kiri : wara 1, 2, 3, 4, 6, 8, 9, 10
//   kanan: tanggal (4 baris), wara 5, dua tanggal lain, Hijriah
function htmlTabelHari(f, lainTebal = true) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.ekawara)}</td>
            <td rowspan="4" class="angka-besar">${f.num}</td>
        </tr>
        <tr><td class="kolom-kiri">${p(f.dwiwara)}</td></tr>
        <tr><td class="kolom-kiri">${p(f.triwara)}</td></tr>
        <tr><td class="kolom-kiri">${p(f.caturwara)}</td></tr>
        <tr>
            <td class="kolom-kiri">${p(f.sadwara)}</td>
            <td>${p(f.pancawara)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.astawara)}</td>
            <td>${p(lainTebal ? `<b>${f.lain1}</b>` : f.lain1)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sangawara)}</td>
            <td>${p(f.lain2)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.dasawara)}</td>
            <td>${p(f.hijriah)}</td>
        </tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "caka") {
    const lain = { caka: ["saka", "grégorian"], saka: ["caka", "grégorian"], gregorian: ["caka", "saka"] }[utama];
    return htmlTabelHari({
        num: "t", ekawara: "wara 1", dwiwara: "wara 2", triwara: "wara 3", caturwara: "wara 4",
        sadwara: "wara 6", astawara: "wara 8", sangawara: "wara 9", dasawara: "wara 10",
        pancawara: "wara 5", lain1: lain[0], lain2: lain[1], hijriah: "hijriah",
    }, false);
}

// Kolom wuku di kiri tiap baris: nama wuku Sunda, ditulis vertikal
function htmlKolomWuku(jd, utama) {
    const wuku = jd2wukuSunda(jd);
    return `
            <div class="vertikal">
                ${htmlPekanUtama(jd, utama)}
                <span class="fw-bold text-dark">${superscript(wuku)}${daftar_wukuSunda[wuku]}</span>
            </div>
        `;
}

// Ringkasan tahun Caka dan Saka tempat awal tampilan berada
function blokTahunCaka(tahun) {
    const awal = cakaSunda2jd(1, 1, tahun), akhir = cakaSunda2jd(1, 1, tahun + 1) - 1;
    return `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN CAKA ${namaTahunCaka(tahun).toUpperCase()}</b><br>
                <b>awal:</b> ${formatGreg(jd2greg(awal))},<br>
                <b>akhir:</b> ${formatGreg(jd2greg(akhir))},<br>
                <b>panjang:</b> ${akhir - awal + 1} hari,<br>
                <b>kala candra Sunda tĕmbĕy:</b> ${tahunCakaSunda2tembey(tahun)},<br>
                <b>naktu taun:</b> ${teksNaktu(naktuTaunCakaSunda(tahun))},<br>
                <b>windu:</b> ${teksWindu(tahun)},<br>
                <b>induṅ poé:</b> ${teksIndungPoe(tahun)}
            </div>
        </div>`;
}

function blokTahunSaka(tahun) {
    const awal = sakaSunda2jd(1, 1, tahun), akhir = sakaSunda2jd(1, 1, tahun + 1) - 1;
    return `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN SAKA ${tahun}</b><br>
                <b>awal:</b> ${formatGreg(jd2greg(awal))},<br>
                <b>akhir:</b> ${formatGreg(jd2greg(akhir))},<br>
                <b>panjang:</b> ${akhir - awal + 1} hari
                (${isKabisatSakaSunda(tahun) ? "kabisat" : "biasa"}),<br>
                <b>kala surya Sunda tĕmbĕy:</b> ${tahunSakaSunda2tembey(tahun)}
            </div>
        </div>`;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
// Tahun kalender utama didahulukan.
function blokKeterangan({ tahunCaka, tahunSaka, utama }) {
    const tahunBlok = utama === "saka"
        ? [blokTahunSaka(tahunSaka), blokTahunCaka(tahunCaka)]
        : [blokTahunCaka(tahunCaka), blokTahunSaka(tahunSaka)];
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-sunda.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        ...tahunBlok,
    ];
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Judul kolom: radité..tumpĕk dengan nomor
function judulHariSunda() {
    return Array.from({ length: 7 }, (_, i) => `${superscript(i + 1)}${daftar_saptawaraSunda[i + 1]}`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Bulan-bulan satu tahun dengan awal Masehi dan panjangnya; judul satu blok dengan
// bulan pertama agar tidak terpisah di ujung kolom; yang tampil ditebalkan
//   tambahan(b): teks sesudah panjang bulan (boleh kosong)
function blokDaftarBulan(judul, daftarNama, awalBulan, panjangBulan, jdAwal, jdAkhir, tambahan = () => "") {
    const baris = [`<b>${judul}</b>`];
    for (let b = 1; b <= 12; b++) {
        const awal = awalBulan(b), panjang = panjangBulan(b);
        const teks = `${bernomor(daftarNama, b)}: ${formatGreg(jd2greg(awal))}, ${panjang} hari${tambahan(b)}`;
        baris.push(awal <= jdAkhir && awal + panjang - 1 >= jdAwal ? `<b>${teks}</b>` : teks);
    }
    return [`${baris[0]}<br>${baris[1]}`, ...baris.slice(2)];
}

// Hitungan poé Kampung Kuta tiap hari: jejem dan numbuk, naptu (sistem/sunda.js)
function blokPoeKuta(jdAwal, jdAkhir, utama) {
    const blok = [`<b>jejem jeung naptu (Kampung Kuta)</b>`];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const { jejem, numbuk } = jd2jejemKuta(jd);
        const nama = `${daftar_hariPekanSunda[jd2w7(jd)]} ${daftar_pancawaraSunda[jd2w5(jd)]}`;
        const tumbuk = numbuk === 2 ? `<b>${daftar_numbukKuta[numbuk]}</b>` : daftar_numbukKuta[numbuk];
        blok.push(`<b>${htmlTanggalUtamaSunda(jd, utama)}</b> ${nama}: jejem ${jejem} numbuk ${tumbuk}, naptu ${jd2naptuKuta(jd)}`);
    }
    return blok;
}

// Kolenjer indit-inditan Baduy: pilih weton, lalu hasil tiap hari bulan tampilan.
// Isi daftar diisi ulang oleh pasangKolenjer() saat weton diganti.
function blokKolenjer() {
    const pilihan = (id, nama, banyak, terpilih) => `<select id="${id}" class="form-select form-select-sm d-inline-block w-auto">
        ${Array.from({ length: banyak }, (_, i) => `<option value="${i + 1}"${i + 1 === terpilih ? " selected" : ""}>${nama[i + 1]}</option>`).join("")}</select>`;
    return [{
        kelas: "lh-sm",
        html: `<b>kolenjer indit-inditan (Baduy)</b><br>weton:
            ${pilihan("kolenjer-hari", daftar_hariPekanSunda, 7, 5)} ${pilihan("kolenjer-pasaran", daftar_pancawaraSunda, 5, 4)}
            <div id="kolenjer-isi" class="mt-1"></div>`,
    }];
}

function isiKolenjer({ jdAwal, jdAkhir, utama }) {
    const hari = parseInt(document.getElementById("kolenjer-hari").value);
    const pasaran = parseInt(document.getElementById("kolenjer-pasaran").value);
    const kelompok = {};
    for (let jd = jdAwal; jd <= jdAkhir; jd++) (kelompok[kolenjerInditBaduy(hari, pasaran, jd)] ??= []).push(htmlTanggalUtamaSunda(jd, utama));
    isiElemen("kolenjer-isi", `nilai weton ${nilaiKolenjerBaduy(hari, pasaran)}; ` + [1, 2, 3, 4, 5].map(n =>
        `<span class="${n >= 4 ? "kolenjer-ala" : ""}">${daftar_kolenjerBaduy[n]}</span> (${arti_kolenjerBaduy[n]}): ${(kelompok[n] ?? []).join(", ") || "-"}`).join("; "));
}

function pasangKolenjer(ctx) {
    for (const id of ["kolenjer-hari", "kolenjer-pasaran"]) {
        const el = document.getElementById(id);
        if (el) el.addEventListener("change", () => { isiKolenjer(ctx); pasSelKalender(); });
    }
    if (document.getElementById("kolenjer-isi")) isiKolenjer(ctx);
}

// Nama bulan Kampung Kuta dan Baduy (dicatat sumber, tidak dihitung)
function blokNamaLain() {
    return [{
        kelas: "lh-sm small",
        html: `<b>catatan</b><br><b>bulan bilangan peteuy (Kampung Kuta):</b> ${daftar_bulanPeteuy.slice(1).join(", ")}.
            <b>Bulan Baduy:</b> ${daftar_bulanBaduy.slice(1).join(", ")}; <b>taun:</b> ${daftar_tahunBaduy.slice(1).join(", ")}.
            Tanggalnya tidak dihitung: awal tahun Baduy ditandai bĕntaṅ kidaṅ dan kartika, dan kelebihan hari
            diwagékĕun menurut musyawarah adat. Jejem, numbuk, dan naptu menurut Fendi Rizal dkk.; kolenjer menurut
            Maulida Inayah. Hari dan pasaran yang dipakai adalah pasaran sehari-hari, bukan pañcawara pawukon Sunda.`,
    }];
}

// Tanggal menurut kalender utama untuk blok teks
function htmlTanggalUtamaSunda(jd, utama) {
    if (utama === "saka") return `${jd2sakaSunda(jd).tanggalSakaSunda}`;
    if (utama === "gregorian") return `${jd2greg(jd).day}`;
    return htmlTanggalCaka(jd2cakaSunda(jd).tanggalCakaSunda);
}

function renderBlokTeks(ctx) {
    const { tahunCaka, tahunSaka, jdAwal, jdAkhir, utama } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran([
        ...blokDaftarBulan(`bulan tahun Caka ${namaTahunCaka(tahunCaka)} (naktu taun ${teksNaktu(naktuTaunCakaSunda(tahunCaka))})`,
            daftar_bulanCakaSunda, b => cakaSunda2jd(1, b, tahunCaka), b => panjangBulanCakaSunda(b, tahunCaka),
            jdAwal, jdAkhir, b => `, naktu ${teksNaktu(naktuBulanCakaSunda(b))}`),
        ...blokDaftarBulan(`bulan tahun Saka ${tahunSaka}`, daftar_bulanSakaSunda,
            b => sakaSunda2jd(1, b, tahunSaka), b => panjangBulanSakaSunda(b, tahunSaka), jdAwal, jdAkhir),
        ...blokKolenjer(),
        ...blokPoeKuta(jdAwal, jdAkhir, utama),
        ...blokNamaLain(),
    ]);
    pasangKolenjer(ctx);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const ctx = {
        utama, jdAwal, jdAkhir, jumlahHari,
        tahunCaka: jd2tahunCakaSunda(jdAwal),
        tahunSaka: jd2tahunSakaSunda(jdAwal),
    };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js)
    isiTabelPeriodeUtama({
        utama, rumah: "caka",
        keping: {
            hijriah: { judul: "Kalender Hijriah", isi: `${ujungHijriah(jdAwal)} &ndash; ${ujungHijriah(jdAkhir)}` },
            gregorian: { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                          ringkas: ringkasGregorian(jdAwal, jdAkhir, daftar_bulanGreg) },
            caka: kepingDariJudul("Caka Sunda", htmlKolomCaka(jdAwal, jdAkhir)),
            saka: kepingDariJudul("Saka Sunda", htmlKolomSaka(jdAwal, jdAkhir)),
            pawukon: { html: htmlKolomPawukon(jdAwal, jdAkhir) },
        },
        sel: { "periode-kiri": ["hijriah", "gregorian"], "periode-utama": ["caka"], "periode-saka": ["saka"], "pawukon-range": ["pawukon"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariSunda(),
        kolomKiri: jd => htmlKolomWuku(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

const TAHUN_SUNDA_MIN = 1;

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    caka: {
        nama: "Caka Sunda",
        label: "Caka",
        namaBulan: daftar_bulanCakaSunda.slice(1),
        awalBulan: (bulan, tahun) => cakaSunda2jd(1, bulan, tahun),
        jd2bulan: jd => {
            const { bulanCakaSunda, tahunCakaSunda } = jd2cakaSunda(jd);
            return { bulan: bulanCakaSunda, tahun: tahunCakaSunda };
        },
        tahunMin: TAHUN_SUNDA_MIN,
        // windu: tahun-tahun dengan winduKe dan induṅ poé yang sama (8 tahun;
        // cetak per windu, ui/halaman.js)
        windu: tahun => {
            const kunci = t => { const w = tahunCakaSunda2windu(t); return `${w.tunggulPoe}.${w.winduKe}`; };
            const k = kunci(tahun);
            let awal = tahun, akhir = tahun;
            while (kunci(awal - 1) === k) awal--;
            while (kunci(akhir + 1) === k) akhir++;
            return { awal, akhir };
        },
    },
    saka: {
        nama: "Saka Sunda",
        label: "Saka",
        namaBulan: daftar_bulanSakaSunda.slice(1),
        awalBulan: (bulan, tahun) => sakaSunda2jd(1, bulan, tahun),
        jd2bulan: jd => {
            const { bulanSakaSunda, tahunSakaSunda } = jd2sakaSunda(jd);
            return { bulan: bulanSakaSunda, tahun: tahunSakaSunda };
        },
        tahunMin: TAHUN_SUNDA_MIN,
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
        // tahun Masehi penuh pertama sesudah awal Caka 1 (yang lebih akhir dari Saka 1)
        tahunMin: jd2greg(cakaSunda2jd(1, 1, TAHUN_SUNDA_MIN)).year + 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.sunda.kalenderUtama",
    cetakHarian: () => ADAPTOR_SUNDA,   // kalender sobek dan almanak (halaman/sunda-harian.js)
});