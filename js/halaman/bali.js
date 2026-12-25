"use strict";

// =============================================================================
// halaman/bali.js - penyusun halaman bali.html (Kalender Bali)
//
// Berkas ini hanya berisi hal yang khusus kalender Bali. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap             sistem/*       perhitungan kalender
//
// Kalender utama (dasar grid) dapat dipilih: Saka Bali (satu sasih, termasuk
// sasih nampih) atau Gregorian (KALENDER_UTAMA di akhir berkas). Gregorian di
// halaman ini adalah tanggal Masehi sejarah: Julian sebelum 15-10-1582.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (4 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

// Nama sasih lengkap dengan sisipan, mis. "nampih dĕṣṭă"
function namaSasihBali(sasih, sisipan) {
    const awalan = daftar_sisipanSasihBali[sisipan];
    return `${awalan ? awalan + " " : ""}${daftar_sasihBali[sasih]}`;
}

// Nilai yang sama di awal dan akhir bulan ditulis sekali, selain itu sebagai rentang
const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

function ujungGreg(jd) {
    const g = jd2greg(jd);
    return `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Ṅuña sasih pada bulan tampilan: "kasă ṅuña kapat" (dua sasih bila melintasi sasih)
function htmlNgunya(jdAwal, jdAkhir) {
    const teks = jd => {
        const s = jd2sakaBali(jd);
        return `${namaSasihBali(s.sasih, s.sisipan)} ṅuña ${daftar_sasihBali[sasihBali2ngunya(s.sasih, s.tahunSaka)]}`;
    };
    return rentangNilai(teks(jdAwal), teks(jdAkhir));
}

// Rah, tĕṅgĕk, windu, dan nama tahun putaran 10–12 tahun Saka; rentang bila bulan tampilan melintasi tahun
function htmlRahTenggek(tAwal, tAkhir) {
    const a = tahunSakaBali2rahTenggek(tAwal), b = tahunSakaBali2rahTenggek(tAkhir);
    const windu = x => bernomor(daftar_winduBali, x.windu);
    const tahun = x => `${bernomor(daftar_tahunDasaBali, x.dasa)}&ndash;${bernomor(daftar_tahunRolasBali, x.rah)}`;
    return `<b>rah pĕṅuñan:</b> ${rentangNilai(a.rah, b.rah)}, <b>tĕṅgĕk:</b> ${rentangNilai(a.tenggek, b.tenggek)}<br>
        <b>tahun:</b> ${rentangNilai(tahun(a), tahun(b))}, <b>windu:</b> ${rentangNilai(windu(a), windu(b))}`;
}

// Kolom 3: tahun dan bulan wuku; bila bulan tampilan melintasi pergantian bulan wuku,
// tanggal pergantiannya ditulis: "4459, ⁵tumpĕk warigă (4/1/2027) → ⁶tumpĕk kuniṅan"
function htmlTahunWuku(jdAwal, jdAkhir) {
    const a = jd2tahunWukuBali(jdAwal), b = jd2tahunWukuBali(jdAkhir);
    let bulan = bernomor(daftar_bulanWukuBali, a.bulan);
    if (a.bulan !== b.bulan) {
        bulan += ` (${formatGreg(jd2greg(jd2awalBulanWukuBali(jdAkhir)))}) &rarr; ${bernomor(daftar_bulanWukuBali, b.bulan)}`;
    }
    return `<b>tahun wuku:</b> ${rentangNilai(a.tahun, b.tahun)}, ${bulan}`;
}

// Sasih Tĕṅanan Pĕgriṅsiṅan (sistem/tenganan.js) di awal dan akhir bulan tampilan
function htmlTenganan(jdAwal, jdAkhir) {
    const a = jd2tenganan(jdAwal), b = jd2tenganan(jdAkhir);
    const sasih = x => `${superscript(nomor_sasihTenganan[x.sasih] || "")}${daftar_sasihTenganan[x.sasih]} ${x.tahun}`;
    let teks = sasih(a);
    if (a.sasih !== b.sasih || a.tahun !== b.tahun) teks += ` &rarr; ${sasih(b)}`;
    return `<b>tĕṅanan:</b> ${teks}, ${daftar_jenisTahunTenganan[b.jenisTahun]}`;
}

// Kolom 2: sasih dan tahun Saka (rentang bila bulan tampilan melintasi dua sasih)
function htmlKolomSaka(jdAwal, jdAkhir) {
    const sasih = jd => {
        const s = jd2sakaBali(jd);
        return `${superscript(jd2urutanSasihBali(jd))}${namaSasihBali(s.sasih, s.sisipan)}${subscript(urip_sasihBali[s.sasih])}`;
    };
    const tahun = jd => jd2tahunSakaBali(jd);
    const tAwal = tahun(jdAwal), tAkhir = tahun(jdAkhir);
    const judul = tAwal === tAkhir
        ? `${rentangNilai(sasih(jdAwal), sasih(jdAkhir))} ${tAkhir}`
        : `${sasih(jdAwal)} ${tAwal} &ndash; ${sasih(jdAkhir)} ${tAkhir}`;
    return `
        <span class="judul-bali bold">${judul}</span><br>
        ${htmlNgunya(jdAwal, jdAkhir)}<br>
        ${htmlRahTenggek(tAwal, tAkhir)}
    `;
}

// Kolom 4: wuku dan ingkel di awal dan akhir bulan
function htmlKolomPawukon(jdAwal, jdAkhir) {
    const wuku = jd => bernomor(daftar_wukuBali, jd2wuku(jd));
    const ingkel = jd => daftar_ingkel[jd2ingkel(jd)];
    return `
        <b>wuku:</b> ${rentangNilai(wuku(jdAwal), wuku(jdAkhir))}<br>
        <b>iṅkĕl:</b> ${rentangNilai(ingkel(jdAwal), ingkel(jdAkhir))}
    `;
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Teks taṅgal sasih: "5", "5/6" (ṅunaratri)
function teksTanggalSasih(s) {
    return s.tanggalNgunaratri ? `${s.tanggalSasih}/${s.tanggalNgunaratri}` : `${s.tanggalSasih}`;
}

// Taṅgal sasih berwarna: pĕnaṅgal (dan purnamă) merah, paṅĕloṅ (dan tilĕm) hitam
function kelasTanggalSasih(s) {
    return s.keteranganTanggal === 2 || s.keteranganTanggal === 4 ? "tanggal-pangelong" : "tanggal-penanggal";
}
function htmlTanggalSasih(s, isi = teksTanggalSasihWarna(s)) {
    return `<span class="${kelasTanggalSasih(s)}">${isi}</span>`;
}

// Teks taṅgal; pada ṅunaratri yang melintasi paro (paṅĕloṅ 15/pĕnaṅgal 1, atau
// pĕnaṅgal 15/paṅĕloṅ 1) taṅgal kedua diberi warna paronya sendiri
function teksTanggalSasihWarna(s) {
    const tp = sakaBali2tanggalParo(s);
    if (tp.length < 2 || tp[0].paro === tp[1].paro) return teksTanggalSasih(s);
    const kelas = tp[1].paro === 2 ? "tanggal-pangelong" : "tanggal-penanggal";
    return `${tp[0].tanggal}/<span class="${kelas}">${tp[1].tanggal}</span>`;
}

// Tanggal Tĕṅanan untuk sel: "13 dĕṣṭă", pĕnaṅgal merah, paṅĕloṅ hitam
function htmlTanggalTenganan(jd) {
    const t = jd2tenganan(jd);
    const kelas = t.paro === 2 ? "tanggal-pangelong" : "tanggal-penanggal";
    return `<span class="${kelas}">${t.tanggal} ${daftar_sasihTenganan[t.sasih]}</span>`;
}

// Tanggal pranată masă untuk sel: "21 kanĕm" (sistem/masa.js; nama sasih Bali)
function htmlTanggalMangsa(jd) {
    const m = jd2pranataMangsa(jd);
    return `${m.tanggalMangsa} ${daftar_sasihBali[m.bulanMangsa]}`;
}

// Pranată masă di awal dan akhir bulan tampilan: "⁶kanĕm 172 → ⁷kapitu 172"
function htmlPranataMasa(jdAwal, jdAkhir) {
    const a = jd2pranataMangsa(jdAwal), b = jd2pranataMangsa(jdAkhir);
    const teks = m => `${bernomor(daftar_sasihBali, m.bulanMangsa)} ${m.tahunMangsa}`;
    const awal = teks(a), akhir = teks(b);
    return `<b>pranată masă:</b> ${awal === akhir ? awal : `${awal} &rarr; ${akhir}`}`;
}

// Tanggal menurut kalender utama untuk blok teks
function htmlTanggalUtama(jd, utama) {
    return utama === "gregorian" ? `${jd2greg(jd).day}` : htmlTanggalSasih(jd2sakaBali(jd));
}

// Semua nilai yang tampil di satu sel hari. Angka besar adalah tanggal kalender
// utama; petak "keterangan" dan "lain" melengkapi kalender yang satunya.
function dataHari(jd, utama = "saka") {
    const utamaGreg = utama === "gregorian";
    const g = jd2greg(jd);
    const s = jd2sakaBali(jd);
    const np = jd2np(jd);
    const w5 = np2w5(np), w7 = np2w7(np);
    const ket = daftar_keteranganTanggalBali[s.keteranganTanggal];
    const rahinan = jd2rahinanBali(jd);
    const w1 = jd2w1Bali(jd), w3 = jd2w3(jd), kajengKliwon = w3 === 3 && w5 === 5;
    const wara = (daftar, urip, n) => `${daftar[n]}${subscript(urip[n])}`;
    const merah = (isi, ya) => ya ? `<span class="wara-merah">${isi}</span>` : isi;

    return {
        // taṅgal ṅunaratri ditulis sebagai pecahan OpenType (frac) agar muat: ¹⁴⁄₁₅
        num: utamaGreg ? g.day
            : htmlTanggalSasih(s, s.tanggalNgunaratri ? `<span class="pecahan">${teksTanggalSasihWarna(s)}</span>` : teksTanggalSasih(s)),
        rahinan: utamaGreg && rahinan.length > 0,
        ekawara: daftar_ekawaraBali[w1] ? wara(daftar_ekawaraBali, urip_ekawaraBali, w1) : "",
        dwiwara: wara(daftar_dwiwaraBali, urip_dwiwaraBali, jd2w2Bali(jd)),
        // triwara merah bila pasah atau kajĕṅ kliwon; pañcawara merah bila kajĕṅ kliwon
        triwara: merah(wara(daftar_triwaraBali, urip_triwaraBali, w3), w3 === 1 || kajengKliwon),
        caturwara: wara(daftar_caturwaraBali, urip_caturwaraBali, jd2w4(jd)),
        sadwara: wara(daftar_sadwaraBali, urip_sadwaraBali, np2w6(np)),
        astawara: wara(daftar_astawaraBali, urip_astawaraBali, np2w8Bali(np)),
        sangawara: wara(daftar_sangawaraBali, urip_sangawaraBali, np2w9(np)),
        dasawara: wara(daftar_dasawaraBali, urip_dasawaraBali, np2w10Bali(np)),
        // pañcawara dengan urip-nya, lalu urip saptawara + pañcawara
        pancawara: `${merah(`<b>${daftar_pancawaraBali[w5]}</b>${subscript(neptu_pancawara[w5])}`, kajengKliwon)} ${neptu_saptawara[w7] + neptu_pancawara[w5]}`,
        // baris 5: tanggal kalender yang bukan utama; baris 6: tanggal Tĕṅanan
        keterangan: utamaGreg
            ? `<b>${htmlTanggalSasih(s, `${s.keteranganTanggal >= 3 ? ket : teksTanggalSasih(s)} ${namaSasihBali(s.sasih, s.sisipan)} ${s.tahunSaka}`)}</b>`
            : `<b>${formatGreg(g)}</b>`,
        lain: htmlTanggalTenganan(jd),
        pratithi: daftar_pratithiSamutpada[jd2pratithiSamutpada(jd)],
        urip: "",
        pancasuda: daftar_pancasudaBali[np2pancasudaPawukon(np)],
        rakam: daftar_rakamBali[np2rakam(np)],
        pararasan: daftar_paarasanBali[np2paarasan(np)],
        // jĕjĕpan dan iṅkĕl adină (siklus 6 hari yang sama, urutan woṅ, sato, mină, manuk, taru, buku)
        jejepan: `${daftar_jejepan[np2jejepan(np)]}-${daftar_ingkel[np2jejepan(np)]}`,
        lintang: daftar_lintangBali[np2lintangBali(np)],
        watek: `${daftar_watekAlit[np2watekAlit(np)]}-${daftar_watekMadya[np2watekMadya(np)]}`,
        mangsa: htmlTanggalMangsa(jd),
        ekaJalaRsi: daftar_ekaJalaRsi[np2ekaJalaRsi(np)],
    };
}

// Isi satu sel: tabel 3 kolom x 8 baris; teks dipaskan oleh ui/pas-teks.js.
//   kiri  : wara 1-4, 6, 8, 9, 10 + urip  tengah: tanggal, pañcawara + urip hari, tanggal lain, tanggal Tĕṅanan, …
//   kanan : pañcasudă, rakam, pararasan, jĕjĕpan, lintaṅ, watĕk alit-madyă,
//           tanggal pranată masă, éka jală rsi
function htmlTabelHari(f, lainTebal = true) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-tengah"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(f.ekawara)}</td>
            <td rowspan="3" class="angka-besar${f.rahinan === true ? " angka-rahinan" : ""}">${f.num}</td>
            <td class="kolom-kanan">${p(f.pancasuda)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.dwiwara)}</td>
            <td class="kolom-kanan">${p(f.rakam)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.triwara)}</td>
            <td class="kolom-kanan">${p(f.pararasan)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.caturwara)}</td>
            <td>${p(f.pancawara)}</td>
            <td class="kolom-kanan">${p(f.jejepan)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sadwara)}</td>
            <td>${p(f.keterangan)}</td>
            <td class="kolom-kanan">${p(f.lintang)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.astawara)}</td>
            <td>${p(lainTebal ? `<b>${f.lain}</b>` : f.lain)}</td>
            <td class="kolom-kanan">${p(f.watek)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.sangawara)}</td>
            <td>${p(f.pratithi)}</td>
            <td class="kolom-kanan">${p(f.mangsa)}</td>
        </tr>
        <tr>
            <td class="kolom-kiri">${p(f.dasawara)}</td>
            <td>${p(f.urip)}</td>
            <td class="kolom-kanan">${p(f.ekaJalaRsi)}</td>
        </tr>
    </table>
    `;
}

// Legenda: contoh sel yang memberi nama tiap petak
function htmlLegenda(utama = "saka") {
    const utamaGreg = utama === "gregorian";
    return htmlTabelHari({
        num: "t", ekawara: "ékawară", dwiwara: "dwiwară", triwara: "triwară", caturwara: "caturwară",
        sadwara: "ṣaḍwară", astawara: "aṣṭawară", sangawara: "saṅawară", dasawara: "dasawară",
        pancawara: "pañcawară", keterangan: utamaGreg ? "taṅgal sasih" : "grégorian",
        lain: "tĕṅanan", pratithi: "pratithi", urip: "",
        pancasuda: "pañcasudă", rakam: "rakam", pararasan: "pararasan", jejepan: "jĕjĕpan-iṅkĕl",
        lintang: "lintaṅ", watek: "watĕk", mangsa: "pranată masă", ekaJalaRsi: "éka jală rsi",
    }, false);
}

// Kolom wuku di kiri tiap baris: nama wuku + iṅkĕl, di bawahnya lintang wuku,
// ditulis vertikal; pada minggu
// yang memuat ṅunaratri, saṅkĕr dan bagian pengalihannya ditulis di depan: "¹éka₃ ¹⁰suṅsaṅ₁"
function htmlKolomWuku(jd, utama) {
    const wuku = jd2wuku(jd);
    let sangker = "";
    for (let i = 0; i < 7; i++) {
        const p = jd2pengalihanBali(jd + i);
        if (p) sangker = `${superscript(p.sangker)}${daftar_sangkerBali[p.sangker]}${subscript(p.bagian)} `;
    }
    return `
            <div class="vertikal">
                ${htmlPekanUtama(jd, utama)}
                <span class="fw-bold text-dark">${sangker}${superscript(wuku)}${daftar_wukuBali[wuku]}${subscript(urip_wukuBali[wuku])}</span>
                <span class="text-muted fst-italic ms-1">${daftar_ingkel[jd2ingkel(jd)]}</span>
                <span class="d-block text-muted small">lintaṅ ${daftar_lintangWukuBali[wuku]}</span>
            </div>
        `;
}

// Blok keterangan yang mengisi sel-sel di luar bulan, berurutan dari sel kosong pertama.
function blokKeterangan({ tahunSaka, utama }) {
    const daftar = sasihTahunSakaBali(tahunSaka);
    const awal = daftar[0].jdAwal;
    const akhir = awal + daftar.reduce((n, s) => n + s.panjang, 0) - 1;
    const sisipan = daftar.filter(s => s.sisipan).map(s => namaSasihBali(s.sasih, s.sisipan));
    return [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-bali.png" class="logo-kalender mb-2">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN SAKA ${tahunSaka}</b><br>
                <b>awal (ñĕpi):</b> ${formatGreg(jd2greg(awal))},<br>
                <b>akhir:</b> ${formatGreg(jd2greg(akhir))},<br>
                <b>panjang:</b> ${daftar.length} sasih, ${akhir - awal + 1} hari,<br>
                <b>sasih sisipan:</b> ${sisipan.join(", ") || "-"}
            </div>
        </div>`,
    ];
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama), false);
}

// Judul kolom: rĕdité..saniscară dengan nomor dan urip
function judulHariBali() {
    return Array.from({ length: 7 }, (_, i) =>
        `${superscript(i + 1)}${daftar_saptawaraBali[i + 1]}${subscript(neptu_saptawara[i + 1])}`);
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

// Rahinan dalam bulan tampilan; tanggal menurut kalender utama
function blokRahinan(jdAwal, jdAkhir, utama) {
    const blok = [`<b>rahinan</b>`];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const rahinan = jd2rahinanBali(jd);
        if (rahinan.length === 0) continue;
        const tanggal = htmlTanggalUtama(jd, utama);
        blok.push(`<b>${tanggal}</b> (${formatGreg(jd2greg(jd))}): ${rahinan.map(n => daftar_rahinanBali[n]).join(", ")}`);
    }
    return blok;
}

// Ala-ayuning dewasa satu hari (dipakai blok koran dan cetak harian, halaman/bali-harian.js):
//   tithi    tiŧi dengan urip ("…/…" pada ṅunaratri)
//   hari     nama hari menurut taṅgal
//   ngunya   saptawara dan ṅuñă dină; ratu, rasi harian (primbon/wariga-krimping.js)
//   dewasa   gaya kalender Suartha (css/kalender-bali.css): tebal untuk nagă naut
//            (hitam), sĕmut sĕdulur dan kală gotoṅan (juga yang sĕdină; merah); miring untuk dewasa
//            karena taṅgal (merah pĕnaṅgal, hitam paṅĕloṅ); lalu dewasa lain dan
//            dewasa khas Wariga Krimping. Sifat (ayu, campur, ala) di tooltip.
const DEWASA_TEBAL_BALI = { "nagă naut": "dewasa-tebal", "sĕmut sĕdulur": "dewasa-tebal-merah", "kală gotoṅan": "dewasa-tebal-merah",
    "sĕmut sĕdulur sĕdină": "dewasa-tebal-merah", "kală gotoṅan sĕdină": "dewasa-tebal-merah" };
function dewasaHariBali(jd) {
    const wk = jd2warigaKrimping(jd), tanggal = dewasaTanggalBali(jd);
    const tithi = sakaBali2tanggalParo(jd2sakaBali(jd)).map(tanggalParo2tithi);
    const kelas = d => DEWASA_TEBAL_BALI[d.nama] || (tanggal.has(d.nama) ? "dewasa-" + tanggal.get(d.nama) : "dewasa-lain");
    const urutan = { "dewasa-tebal": 0, "dewasa-tebal-merah": 0, "dewasa-penanggal": 1, "dewasa-pangelong": 1, "dewasa-lain": 2 };
    const dewasa = jd2dewasaBali(jd).map(d => ({ d, k: kelas(d) })).sort((a, b) => urutan[a.k] - urutan[b.k]);
    const html = ({ d, k }) => `<span class="${k}" title="${d.sifat}">${d.nama}</span>`;
    return {
        tithi: tithi.map(t => t.nama + subscript(t.urip)).join("/"),
        hari: tithi.map(t => daftar_hariTanggalBali[t.hari]).join("/"),
        ngunya: `${daftar_saptawaraBali[jd2w7(jd)]} ṅuñă ${daftar_saptawaraBali[wk.ngunya]}`,
        ratu: wk.ratu || "",
        rasi: daftar_rasiHarianBali[wk.rasi],
        dewasa: [...dewasa.map(html), ...wk.dewasa],
    };
}

// Ala-ayuning dewasa tiap hari dalam blok koran
function blokDewasaHarian(jdAwal, jdAkhir, utama) {
    const blok = [`<b>ala-ayuning dewasa</b>`];
    for (let jd = jdAwal; jd <= jdAkhir; jd++) {
        const g = jd2greg(jd), d = dewasaHariBali(jd);
        const isi = [d.tithi, `hari ${d.hari}`, d.ngunya];
        if (d.ratu) isi.push(`ratu ${d.ratu}`);
        isi.push(`rasi ${d.rasi}`, ...d.dewasa);
        blok.push(`<b>${htmlTanggalUtama(jd, utama)}</b> (${g.day}/${g.month}): ${isi.join(", ")}`);
    }
    return blok;
}

// Pemilihan dewasa ayu: hari baik tiap kegiatan (primbon/dewasa-bali-mesin.js),
// tanggal menurut kalender utama, diurutkan dari skor terbesar; kategori tanpa
// hari baik tidak ditulis
function blokDewasaAyu(jdAwal, jdAkhir, utama) {
    const blok = [];
    for (const grup of DAFTAR_KEGIATAN_BALI) {
        const isi = [];
        for (const k of grup.items) {
            const hari = cariDewasaAyu(k.id, jdAwal, jdAkhir);
            if (hari.length) isi.push(`${k.label}: ${hari.map(h => htmlTanggalUtama(h.jd, utama)).join(", ")}.`);
        }
        if (isi.length) blok.push(`<b>${grup.kategori}</b>`, ...isi);
    }
    return blok.length ? [`<div class="koran-judul"><b>pemilihan dewasa ayu</b></div>`, ...blok] : [];
}

function renderBlokTeks(ctx) {
    const { utama, jdAwal, jdAkhir } = ctx;
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    wadah.innerHTML = htmlKoran([
        ...blokRahinan(jdAwal, jdAkhir, utama),
        ...blokDewasaHarian(jdAwal, jdAkhir, utama),
        ...blokDewasaAyu(jdAwal, jdAkhir, utama),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
function renderKalender({ utama, jdAwal, jdAkhir }) {
    const jumlahHari = jdAkhir - jdAwal + 1;
    const tahunSaka = jd2tahunSakaBali(jdAwal);
    const ctx = { utama, tahunSaka, jdAwal, jdAkhir, jumlahHari };

    // 1. Tabel periode
    // tabel periode menurut kalender utama (ui/halaman.js)
    isiTabelPeriodeUtama({
        utama, rumah: "saka",
        keping: {
            gregorian: { judul: "Kalender Gregorian", isi: `${ujungGreg(jdAwal)} &ndash; ${ujungGreg(jdAkhir)}`,
                          ringkas: ringkasGregorian(jdAwal, jdAkhir, daftar_bulanGreg) },
            saka: kepingDariJudul("Kalender Saka Bali", htmlKolomSaka(jdAwal, jdAkhir)),
            wuku: { html: `${htmlTahunWuku(jdAwal, jdAkhir)}<br>${htmlTenganan(jdAwal, jdAkhir)}<br>${htmlPranataMasa(jdAwal, jdAkhir)}` },
            pawukon: { html: htmlKolomPawukon(jdAwal, jdAkhir) },
        },
        sel: { "periode-kiri": ["gregorian"], "periode-utama": ["saka"], "wuku-range": ["wuku"], "pawukon-range": ["pawukon"] },
    });

    // 2. Grid
    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHariBali(),
        kolomKiri: jd => htmlKolomWuku(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    // 3. Blok teks
    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

const TAHUN_SAKA_MIN = 1;

// Kalender utama yang bisa dipilih (lihat pasangFormKalender di ui/halaman.js)
const KALENDER_UTAMA = {
    saka: {
        nama: "Saka Bali",
        label: "Saka",
        // sasih tahun itu menurut urutannya (12 atau 13 dengan sasih sisipan)
        namaBulan: tahun => sasihTahunSakaBali(tahun).map(s => namaSasihBali(s.sasih, s.sisipan)),
        awalBulan: (urutan, tahun) => urutanSasihBali2jd(urutan, tahun),
        jd2bulan: jd => ({ bulan: jd2urutanSasihBali(jd), tahun: jd2tahunSakaBali(jd) }),
        // windu: 8 tahun menurut rumus windu tahun Saka (sistem/saka-bali.js
        // tahunSakaBali2rahTenggek); cetak per windu, ui/halaman.js
        windu: tahun => {
            const awal = 8 * Math.floor((tahun + 9) / 8) - 9;
            return { awal, akhir: awal + 7 };
        },
        // tombol tahun mempertahankan sasih yang sama (urutannya bergeser bila ada sasih sisipan)
        pindahTahun: (urutan, tahunLama, tahunBaru) => {
            const lama = sasihTahunSakaBali(tahunLama)[urutan - 1];
            const baru = sasihTahunSakaBali(tahunBaru);
            const i = baru.findIndex(s => s.sasih === lama.sasih && s.sisipan === lama.sisipan);
            const j = baru.findIndex(s => s.sasih === lama.sasih);
            return (i >= 0 ? i : j) + 1;
        },
        tahunMin: TAHUN_SAKA_MIN,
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
        // tahun Masehi penuh pertama sesudah awal tahun Saka terkecil
        tahunMin: jd2greg(urutanSasihBali2jd(1, TAHUN_SAKA_MIN)).year + 1,
    },
};

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.bali.kalenderUtama",
    // kalender sobek dan almanak (halaman/bali-harian.js)
    cetakHarian: () => ADAPTOR_BALI,
});