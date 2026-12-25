"use strict";

// =============================================================================
// halaman/hijriah.js - penyusun halaman hijriah.html (Kalender Hijriah)
//
// Berkas ini hanya berisi hal yang khusus kalender Hijriah. Bagian umum ada di:
//   ui/grid-bulan.js  grid bulan + blok koran     ui/halaman.js  form & DOM
//   ui/pas-teks.js    ukuran sel tetap
// Perhitungan: sistem/hijriah-aritmetis.js (daur 30 tahun, versi I-V),
// sistem/hijriah-bugis.js (daur 8 tahun), sistem/hijriah-astronomis.js (MABIMS,
// MABIMS 2-3-8, wujudulhilal, Ummulqura, KHGT), sistem/hijriah-syamsiah.js.
//
// Sel hari bertata letak seperti kalender Jawa: angka besar tanggal kalender
// utama; di kiri dan kanannya tanggal (tanggal/bulan) delapan kalender lain;
// hari besar di baris bawah.
//
// Alur: renderKalender({ utama, jdAwal, jdAkhir })
//   1. tabel periode (6 kolom di atas)   -> htmlKolom*()
//   2. grid kalender                     -> renderGridBulan() + htmlSelHari()
//   3. blok teks bergaya koran           -> renderBlokTeks()
// =============================================================================

const rentangNilai = (a, b) => a === b ? a : `${a} &ndash; ${b}`;

const KODE_ARITMETIS = ["I", "II", "III", "IV", "V"];
const KODE_ASTRONOMIS = KODE_HIJRIAH_ASTRONOMIS;          // mabims … khgt
const KODE_HIJRIAH = [...KODE_ASTRONOMIS, ...KODE_ARITMETIS, "bugis", "syamsiah"];
const jenisHijriah = kode => KODE_ARITMETIS.includes(kode) ? "aritmetis"
    : kode === "bugis" ? "bugis" : kode === "syamsiah" ? "syamsiah" : "astronomis";

// ---- Pintu umum ke semua kalender ----

// JD hari pertama bulan; null bila tidak tersedia (KHGT di luar tabel)
function awalBulanHijriah(kode, tahun, bulan) {
    switch (jenisHijriah(kode)) {
        case "aritmetis": return hijriahAritmetis2jd(kode, tahun, bulan, 1);
        case "bugis": return hijriahBugis2jd(1, bulan, tahun);
        case "syamsiah": return hijriahSyamsiah2jd(tahun, bulan, 1);
        default: return awalBulanHijriahAstronomis(kode, tahun, bulan);
    }
}

// JD -> { tahun, bulan, tanggal, hariKe } atau null
function jd2hijriah(kode, jd) {
    switch (jenisHijriah(kode)) {
        case "aritmetis": return jd2hijriahAritmetis(kode, jd);
        case "bugis": {
            const b = jd2hijriahBugis(jd);
            return { tahun: b.tahunHijriahBugis, bulan: b.bulanHijriahBugis, tanggal: b.tanggalHijriahBugis,
                     hariKe: jd2midnight(jd) - hijriahBugis2jd(1, 1, b.tahunHijriahBugis) + 1 };
        }
        case "syamsiah": return jd2hijriahSyamsiah(jd);
        default: return jd2hijriahAstronomis(kode, jd);
    }
}

function panjangTahunHijriah(kode, tahun) {
    const a = awalBulanHijriah(kode, tahun, 1), b = awalBulanHijriah(kode, tahun + 1, 1);
    return a === null || b === null ? null : b - a;
}

const namaBulanKode = (kode, bulan) => kode === "syamsiah" ? daftar_bulanSyamsiah[bulan] : daftar_bulanHijriah[bulan];
const akhiranTahun = kode => kode === "syamsiah" ? "HS" : "H";

// "13 ⁷Rajab 1448 H"; pendek: "13/7"
function teksTanggalHijriah(kode, jd, pendek = false) {
    const d = jd2hijriah(kode, jd);
    if (!d) return "&ndash;";
    if (pendek) return `${d.tanggal}/${d.bulan}`;
    return `${d.tanggal} ${superscript(d.bulan)}${namaBulanKode(kode, d.bulan)} ${d.tahun} ${akhiranTahun(kode)}`;
}

function teksTanggalGreg(jd, pendek = false) {
    const g = jd2greg(jd);
    return pendek ? `${g.day}/${g.month}` : `${g.day} ${superscript(g.month)}${daftar_bulanGreg[g.month]} ${g.year}`;
}

// Rentang ringkas: "1–29 ⁷Rajab 1448 H", "12 ⁶… – 10 ⁷… 1448 H", lintas tahun penuh
function rentangHijriah(kode, jdAwal, jdAkhir) {
    const a = jd2hijriah(kode, jdAwal), z = jd2hijriah(kode, jdAkhir);
    if (!a || !z) return "&ndash;";
    const bln = b => `${superscript(b)}${namaBulanKode(kode, b)}`, th = t => `${t} ${akhiranTahun(kode)}`;
    if (a.tahun !== z.tahun) return `${a.tanggal} ${bln(a.bulan)} ${th(a.tahun)} &ndash; ${z.tanggal} ${bln(z.bulan)} ${th(z.tahun)}`;
    if (a.bulan !== z.bulan) return `${a.tanggal} ${bln(a.bulan)} &ndash; ${z.tanggal} ${bln(z.bulan)} ${th(a.tahun)}`;
    return `${a.tanggal}&ndash;${z.tanggal} ${bln(a.bulan)} ${th(a.tahun)}`;
}

function rentangGreg(jdAwal, jdAkhir) {
    const a = jd2greg(jdAwal), z = jd2greg(jdAkhir);
    const bln = b => `${superscript(b)}${daftar_bulanGreg[b]}`;
    if (a.year !== z.year) return `${a.day} ${bln(a.month)} ${a.year} &ndash; ${z.day} ${bln(z.month)} ${z.year}`;
    if (a.month !== z.month) return `${a.day} ${bln(a.month)} &ndash; ${z.day} ${bln(z.month)} ${a.year}`;
    return `${a.day}&ndash;${z.day} ${bln(a.month)} ${a.year}`;
}

// Jam setempat "07.24" untuk saat jdUT dan zona (jam)
function teksJam(jdUT, zona) {
    const menit = Math.round(((jdUT + zona / 24 + 0.5) % 1 + 1) % 1 * 1440) % 1440;
    return `${String(Math.floor(menit / 60)).padStart(2, "0")}.${String(menit % 60).padStart(2, "0")}`;
}

const derajat = x => `${x.toFixed(2).replace(".", ",")}°`;

// Kelompokkan kode yang hasilnya sama: [[teks, [kode…]]]
function kelompokkan(daftarKode, fn) {
    const peta = new Map();
    for (const k of daftarKode) {
        const teks = fn(k);
        if (!peta.has(teks)) peta.set(teks, []);
        peta.get(teks).push(k);
    }
    return [...peta];
}

const singkat = kode => daftar_kalenderHijriah[kode].singkat;

// ---- Hari besar ----

// Hari besar kalender kode pada jd: [{ nama, libur }]
function hariBesarHijriah(kode, jd) {
    const d = jd2hijriah(kode, jd);
    if (!d) return [];
    if (kode === "syamsiah") {
        return daftar_hariBesarSyamsiah.filter(([b, t]) => b === d.bulan && t === d.tanggal)
            .map(([, , nama]) => ({ nama, libur: nama === "Nowruz" }));
    }
    return daftar_hariBesarHijriah.filter(([b, t]) => b === d.bulan && t === d.tanggal)
        .map(([, , nama, libur]) => ({ nama, libur }));
}

// ---- Hukum puasa (seperti persis-times-js, tab Hijriah & Hilal) ----
// Prioritas: haram > wajib > makruh Syaban (16 s.d. akhir, termasuk hari syak) >
// sunah (Senin, Kamis, Ayyamulbid 13-15, Tasua, Asyura, Syawal 2-7, Zulhijah 1-9)
// > Jumat (makruh bila tidak bertepatan puasa sunah). Haram: 1 Syawal, 10-13
// Zulhijah. Sunah dengan lebih dari satu sebab diberi hijau lebih pekat.
const WARNA_PUASA = { wajib: ["#3b82d6", "#fff"], makruh: ["#f2c744", "#222"], haram: ["#d9534f", "#fff"] };
const WARNA_PUASA_SUNAH = [["#8fd3a6", "#10381f"], ["#2f9e5a", "#fff"], ["#14703a", "#fff"]];   // 1, 2, ≥3 sebab
const OPSI_PUASA = { seninKamis: true, ayyamulbid: true };          // diatur dari formulir (lihat bawah)

// { k: "wajib" | "sunah" | "makruh" | "haram", n: banyak sebab sunah, t: keterangan } atau null
function hukumPuasa(kode, jd) {
    if (kode === "syamsiah") return null;                 // tahun matahari: tidak dipakai untuk puasa
    const x = jd2hijriah(kode, jd);
    if (!x) return null;
    const d = x.tanggal, m = x.bulan, hari = jd2hariPekan(jd), sunah = [], haram = [];
    if (m === 10 && d === 1) haram.push("Idulfitri");
    if (m === 12 && d === 10) haram.push("Iduladha");
    if (m === 12 && d >= 11 && d <= 13) haram.push("hari tasyrik");
    if (haram.length) return { k: "haram", t: `haram: ${haram.join(", ")}` };
    if (m === 9) return { k: "wajib", t: "puasa wajib Ramadan" };
    if (m === 8 && d >= 16) {
        const a = awalBulanHijriah(kode, x.tahun, 8), b = awalBulanHijriah(kode, x.tahun, 9);
        const syak = a !== null && b !== null && d === b - a;
        return { k: "makruh", t: syak ? "makruh: hari syak (akhir Syaban)" : "makruh: puasa sesudah pertengahan Syaban" };
    }
    if (OPSI_PUASA.seninKamis) { if (hari === 1) sunah.push("Senin"); if (hari === 4) sunah.push("Kamis"); }
    if (OPSI_PUASA.ayyamulbid && d >= 13 && d <= 15) sunah.push("Ayyamulbid");
    if (m === 1 && d === 9) sunah.push("Tasua");
    if (m === 1 && d === 10) sunah.push("Asyura");
    if (m === 10 && d >= 2 && d <= 7) sunah.push("Syawal");
    if (m === 12 && d >= 1 && d <= 7) sunah.push("awal Zulhijah");
    if (m === 12 && d === 8) sunah.push("Tarwiah");
    if (m === 12 && d === 9) sunah.push("Arafah");
    if (sunah.length) return { k: "sunah", n: sunah.length, t: `sunah${sunah.length > 1 ? ` (${sunah.length} sebab)` : ""}: ${sunah.join(", ")}` };
    if (hari === 5) return { k: "makruh", t: "makruh: Jumat" };
    return null;
}

// Warna angka tanggal untuk hukum puasa (warna persis-times-js), atau null
function warnaPuasa(h) {
    if (!h) return null;
    return (h.k === "sunah" ? WARNA_PUASA_SUNAH[Math.min(h.n, 3) - 1] : WARNA_PUASA[h.k])[0];
}

// Teks dengan warna dan tooltip hukum puasa (tanpa perubahan bila tidak ada hukumnya)
function warnaiPuasa(teks, h) {
    const w = warnaPuasa(h);
    return w ? `<span class="angka-puasa" style="--warna-puasa:${w}" title="${h.t}">${teks}</span>` : teks;
}

// Angka merah: Ahad, libur nasional pasti, atau hari besar libur kalender utama
function merahHari(jd, utama) {
    return jd2hariPekan(jd) === 0 || jd2liburNasional(jd).length > 0 || hariBesarHijriah(utama, jd).some(h => h.libur);
}


// ----------------------------------------------------------------------------
// 1. TABEL PERIODE
// ----------------------------------------------------------------------------

// Kolom berisi beberapa kalender: rentang yang sama dikelompokkan
function htmlKolomKelompok(daftarKode, jdAwal, jdAkhir) {
    return kelompokkan(daftarKode, k => rentangHijriah(k, jdAwal, jdAkhir))
        .map(([teks, kode]) => `<b>${kode.map(singkat).join(", ")}</b> ${teks}`).join("<br>");
}

function htmlKolomAritmetis(jdAwal, jdAkhir) {
    const d = jd2hijriahAritmetis("II", jdAwal);
    return kelompokkan(KODE_ARITMETIS, k => rentangHijriah(k, jdAwal, jdAkhir))
        .map(([teks, kode]) => `<b>${kode.join(", ")}</b> ${teks}`).join("<br>")
        + `<br><span class="small">tahun ke-${tahunDaurHijriah(d.tahun)} daur 30</span>`;
}

function htmlKolomBugis(jdAwal, jdAkhir) {
    const t = jd2tahunHijriahBugis(jdAwal);
    const taqwim = daftar_taqwimHijriahBugis[tahunHijriahBugis2taqwim(t)];
    return `${rentangHijriah("bugis", jdAwal, jdAkhir)}<br>
        <span class="small">tahun ${daftar_tahunSipariyama[tahunHijriahBugis2sipariyama(t)]}${taqwim ? `, taqwīm ${taqwim}` : ""}</span>`;
}

function htmlKolomSyamsiah(jdAwal, jdAkhir) {
    const d = jd2hijriahSyamsiah(jdAwal);
    return `${rentangHijriah("syamsiah", jdAwal, jdAkhir)}<br>
        <span class="small">${kabisatHijriahSyamsiah(d.tahun) ? "tahun kabisat" : "tahun biasa"}</span>`;
}

// Ijtimak menjelang awal bulan tampil (sampai 3 hari sebelumnya) dan dalam bulan itu, waktu WIB
function daftarIjtimak(jdAwal, jdAkhir) {
    const hasil = [];
    const k0 = Math.floor((jdAwal - 2451550.09766) / 29.530588861) - 1;
    for (let k = k0; k <= k0 + 3; k++) {
        const jd = jdIjtimak(k);
        const tanggal = jdUT2tanggal(jd, { zona: 7 });
        if (tanggal >= jdAwal - 3 && tanggal <= jdAkhir + 1) hasil.push({ k, jd, tanggal });
    }
    return hasil;
}

function htmlKolomIjtimak(jdAwal, jdAkhir) {
    return daftarIjtimak(jdAwal, jdAkhir).map(({ k, jd, tanggal }) => {
        const { tahun, bulan } = hijriahLunasi(k);
        return `${teksTanggalGreg(tanggal)} ${teksJam(jd, 7)} WIB<br>
            <span class="small">menjelang ${superscript(bulan)}${daftar_bulanHijriah[bulan]} ${tahun} H</span>`;
    }).join("<br>") || "&ndash;";
}


// ----------------------------------------------------------------------------
// 2. GRID KALENDER
// ----------------------------------------------------------------------------

// Delapan kalender pendamping di sel (kiri 4, kanan 4), tanpa kalender utama
function kalenderSel(utama) {
    const urut = ["gregorian", "syamsiah", "II", "bugis", "mabims", "wujudulHilal", "ummulQura", "khgt", "mabimsLama", "I"];
    return urut.filter(k => k !== utama).slice(0, 8);
}

// Tanggal pendek kalender pendamping; tanggal Hijriah kamariah diwarnai menurut
// hukum puasa pada kalender itu sendiri
function tanggalPendekKode(kode, jd) {
    if (kode === "gregorian") return teksTanggalGreg(jd, true);
    return warnaiPuasa(teksTanggalHijriah(kode, jd, true), hukumPuasa(kode, jd));
}

function dataHari(jd, utama) {
    const d = jd2hijriah(utama, jd);
    const lain = kalenderSel(utama).map(k => tanggalPendekKode(k, jd));
    const besar = hariBesarHijriah(utama, jd);
    const libur = jd2liburNasional(jd);
    const w = jd2hariPekan(jd);
    return {
        num: d ? d.tanggal : "&ndash;",
        puasa: hukumPuasa(utama, jd),
        merah: merahHari(jd, utama),
        jumat: w === 5,
        lain,
        raya: [...libur.map(l => `<span class="libur">${l}</span>`),
               ...besar.map(h => h.libur ? `<span class="libur">${h.nama}</span>` : h.nama)].join(", "),
    };
}

function htmlTabelHari(f) {
    const p = isi => `<span class="pas">${isi ?? ""}</span>`;
    const kelas = ["angka-besar", f.merah === true ? "angka-merah" : f.jumat === true ? "angka-jumat" : ""].join(" ").trim();
    // hukum puasa: warna angka (warna persis-times-js), keterangan di tooltip
    const num = f.puasa ? warnaiPuasa(f.num, f.puasa) : f.num;
    const kiri = f.lain.slice(0, 4), kanan = f.lain.slice(4, 8);
    return `
    <table class="inner-table text-center align-middle table-borderless m-0 w-100 h-100">
        <colgroup><col class="kol-kiri"><col class="kol-tengah"><col class="kol-kanan"></colgroup>
        <tr>
            <td class="kolom-kiri">${p(kiri[0])}</td>
            <td rowspan="4" class="${kelas}">${p(num)}</td>
            <td class="kolom-kanan">${p(kanan[0])}</td>
        </tr>
        <tr><td class="kolom-kiri">${p(kiri[1])}</td><td class="kolom-kanan">${p(kanan[1])}</td></tr>
        <tr><td class="kolom-kiri">${p(kiri[2])}</td><td class="kolom-kanan">${p(kanan[2])}</td></tr>
        <tr><td class="kolom-kiri">${p(kiri[3])}</td><td class="kolom-kanan">${p(kanan[3])}</td></tr>
        <tr><td colspan="3" class="hari-raya">${p(f.raya)}</td></tr>
    </table>
    `;
}

function htmlLegenda(utama) {
    return htmlTabelHari({
        num: "t", lain: kalenderSel(utama).map(singkat),
        raya: "hari besar &middot; libur",
    });
}

function htmlSelHari(jd, utama) {
    return htmlTabelHari(dataHari(jd, utama));
}

// Kolom kiri tiap baris: pekan ke-n tahun kalender utama
function htmlKolomPekan(jd, utama) {
    const d = jd2hijriah(utama, jd + 6) ?? jd2hijriah(utama, jd);
    let isi = "";
    if (d && d.hariKe !== null) {
        const awalTahun = jd2midnight(jd + 6) - d.hariKe + 1;
        isi = `pekan ${Math.floor((jd2midnight(jd + 6) - (awalTahun - jd2hariPekan(awalTahun))) / 7) + 1}`;
    }
    return `<div class="vertikal"><span class="fw-bold text-dark">${isi}</span></div>`;
}

// Sel tabel periode yang memuat kalender utama dibesarkan (gaya .sel-periode-utama):
// nama kalender utama, bulan dan tahunnya dengan huruf besar, lalu isi kelompoknya
function tandaiSelUtama(utama, jdAwal) {
    const id = KODE_ARITMETIS.includes(utama) ? "aritmetis-range"
        : KODE_ASTRONOMIS.includes(utama) ? "astronomis-range"
        : utama === "bugis" ? "bugis-range" : "syamsiah-range";
    document.querySelectorAll("#tabel-periode .sel-periode-utama").forEach(td => td.classList.remove("sel-periode-utama"));
    const el = document.getElementById(id);
    if (!el) return;
    el.closest("td").classList.add("sel-periode-utama");
    const kal = KALENDER_UTAMA[utama], b = kal.jd2bulan(jdAwal);
    el.innerHTML = `<span class="fw-bold d-block">${kal.nama}</span>
        <span class="judul-utama d-block mb-1">${superscript(b.bulan)}${kal.namaBulan[b.bulan - 1]}<br>${b.tahun}</span>
        ${el.innerHTML}`;
}

function judulHari(utama) {
    const lain = utama === "syamsiah" ? daftar_hariPersia : daftar_hariArab;
    return Array.from({ length: 7 }, (_, i) =>
        `${superscript(i + 1)}${daftar_hariMasehi[i + 1]} <span class="fw-normal small">(${lain[i + 1]})</span>`);
}

// Blok keterangan di sel kosong
function blokKeterangan({ utama, tahun, jdAwal, jdAkhir }) {
    const kabisat = KODE_ARITMETIS.filter(k => kabisatHijriahAritmetis(k, utama === "syamsiah" ? jd2hijriahAritmetis("II", jdAwal).tahun : tahun));
    const tH = utama === "syamsiah" ? jd2hijriahAritmetis("II", jdAwal).tahun : tahun;
    const blok = [
        `<div class="text-center w-100">
            <img src="assets/marshall-web-hijriah.png" class="logo-kalender mb-2" onerror="this.remove()">
            <div class="teks-info">
                <b>by Rikza F. Sh. | FAR Project</b><br>&copy; 2026<br>
                Donasi untuk pengembangan: <i>karyakarsa.com/rikzafsh</i> atau hubungi <i>rikzafsh@gmail.com</i>
            </div>
        </div>`,
        htmlLegenda(utama),
        `<div class="blok-info blok-info-tengah">
            <div>
                <b>TAHUN ${tH} H</b><br>
                <b>daur 30:</b> tahun ke-${tahunDaurHijriah(tH)}, kabisat menurut ${kabisat.length ? kabisat.join(", ") : "tidak ada versi"},<br>
                <b>daur 8:</b> ${daftar_tahunSipariyama[tahunHijriahBugis2sipariyama(tH)]} (${panjangTahunHijriah("bugis", tH)} hari),<br>
                <b>MABIMS:</b> ${panjangTahunHijriah("mabims", tH)} hari
            </div>
        </div>`,
    ];
    if (utama !== "syamsiah") blok.push(htmlLegendaPuasa());
    const hisab = htmlHisabRingkas(utama, jdAkhir);
    if (hisab) blok.push(`<div class="blok-info blok-info-tengah"><div>${hisab}</div></div>`);
    return blok;
}

// Legenda warna hukum puasa (blok di sel kosong grid)
function htmlLegendaPuasa() {
    const kotak = ([latar], teks) =>
        `<span class="d-inline-block align-middle me-1 kotak-puasa" style="background:${latar}"></span>${teks}`;
    return `<div class="blok-info blok-info-tengah"><div>
        <b>HUKUM PUASA</b> (warna angka)<br>
        ${kotak(WARNA_PUASA.wajib, "wajib (Ramadan)")}<br>
        ${kotak(WARNA_PUASA_SUNAH[0], "sunah")}, ${kotak(WARNA_PUASA_SUNAH[1], "2 sebab")}, ${kotak(WARNA_PUASA_SUNAH[2], "≥ 3 sebab")}<br>
        ${kotak(WARNA_PUASA.makruh, "makruh")}, ${kotak(WARNA_PUASA.haram, "haram")}
    </div></div>`;
}

// Ringkasan hisab awal bulan berikutnya (kriteria astronomis kalender utama,
// atau MABIMS bila kalender utama bukan astronomis)
function htmlHisabRingkas(utama, jdAkhir) {
    const kode = KRITERIA_HILAL[utama] ? utama : "mabims";
    const d = jd2hijriah(kode, jdAkhir + 1);
    if (!d) return "";
    const h = hisabAwalBulan(kode, lunasiHijriah(d.tahun, d.bulan));
    const markaz = MARKAZ_HILAL[KRITERIA_HILAL[kode].markaz];
    const p = h.petang[0], t = p.data[0];
    if (!t) return "";
    return `<b>HISAB ${daftar_bulanHijriah[d.bulan].toUpperCase()} ${d.tahun}</b><br>
        <b>ijtimak:</b> ${teksTanggalGreg(h.hariIjtimak, true)} ${teksJam(h.ijtimak, markaz.zona)} ${markaz.singkatZona},<br>
        <b>${t.titik}:</b> tinggi ${derajat(t.tinggi)}, elongasi ${derajat(t.elongasi)},<br>
        <b>${KRITERIA_HILAL[kode].nama}:</b> 1 ${daftar_bulanHijriah[d.bulan]} = ${teksTanggalGreg(h.jd, true)}`;
}


// ----------------------------------------------------------------------------
// 3. BLOK TEKS
// ----------------------------------------------------------------------------

const KODE_RINGKAS = ["mabims", "mabimsLama", "wujudulHilal", "ummulQura", "khgt", ...KODE_ARITMETIS, "bugis"];

// Awal tiap bulan setahun menurut semua kalender Hijriah, dikelompokkan
function blokAwalBulan(tahun) {
    const baris = [`<b>awal bulan ${tahun} H</b> (tanggal Gregorian)`];
    for (let b = 1; b <= 12; b++) {
        const isi = kelompokkan(KODE_RINGKAS, k => {
            const jd = awalBulanHijriah(k, tahun, b);
            return jd === null ? null : teksTanggalGreg(jd, true);
        }).filter(([teks]) => teks !== null).map(([teks, kode]) => `${teks} (${kode.map(singkat).join(", ")})`);
        baris.push(`${superscript(b)}${daftar_bulanHijriah[b]}: ${isi.join("; ")}`);
    }
    return baris;
}

// Hari besar setahun menurut kriteria astronomis dan aritmetis II
function blokHariBesar(tahun) {
    const baris = [`<b>hari besar ${tahun} H</b>`];
    const kode = ["mabims", "wujudulHilal", "ummulQura", "khgt", "II"];
    const sudah = new Set();
    for (const [b, t, nama] of daftar_hariBesarHijriah) {
        if (sudah.has(nama)) continue;
        sudah.add(nama);
        const isi = kelompokkan(kode, k => {
            const awal = awalBulanHijriah(k, tahun, b);
            return awal === null ? null : teksTanggalGreg(awal + t - 1, true);
        }).filter(([teks]) => teks !== null).map(([teks, kk]) => `${teks} (${kk.map(singkat).join(", ")})`);
        baris.push(`${nama} (${t}/${b}): ${isi.join("; ")}`);
    }
    return baris;
}

// Tahun: kabisat menurut tiap kalender
function blokTahun(tahun) {
    const baris = [`<b>tahun ${tahun} H</b>`,
        `daur 30: tahun ke-${tahunDaurHijriah(tahun)}; ${KODE_ARITMETIS.map(k => `${k} ${kabisatHijriahAritmetis(k, tahun) ? "kabisat" : "basitah"}`).join(", ")}`,
        `daur 8 (Bugis): tahun ${daftar_tahunSipariyama[tahunHijriahBugis2sipariyama(tahun)]}, ${panjangTahunHijriah("bugis", tahun)} hari`];
    for (const k of KODE_ASTRONOMIS) {
        const p = panjangTahunHijriah(k, tahun);
        if (p !== null) baris.push(`${daftar_kalenderHijriah[k].nama}: ${p} hari`);
    }
    const awalG = awalBulanHijriah("mabims", tahun, 1);
    const hs = jd2hijriahSyamsiah(awalG);
    baris.push(`1 Muharam (MABIMS) = ${teksTanggalGreg(awalG)} = ${teksTanggalHijriah("syamsiah", awalG)}`,
        `Nowruz ${hs.tahun + 1} HS: ${teksTanggalGreg(jdNowruz(hs.tahun + 1))}`);
    return baris;
}

// Data hilal di semua titik markaz pada petang penentuan awal bulan berikutnya
function blokHisab(jdAkhir) {
    const baris = [];
    for (const kode of ["mabims", "ummulQura"]) {
        const d = jd2hijriah(kode, jdAkhir + 1);
        if (!d) continue;
        const k = lunasiHijriah(d.tahun, d.bulan);
        const h = hisabAwalBulan(kode, k);
        const kr = KRITERIA_HILAL[kode], markaz = MARKAZ_HILAL[kr.markaz];
        baris.push(`<b>hisab ${daftar_bulanHijriah[d.bulan]} ${d.tahun} H, markaz ${markaz.nama}</b>`,
            `ijtimak ${teksTanggalGreg(h.hariIjtimak, true)} ${teksJam(h.ijtimak, markaz.zona)} ${markaz.singkatZona}; petang ${teksTanggalGreg(h.hariIjtimak, true)}:`);
        for (const t of dataHilalMarkaz(kr.markaz, h.hariIjtimak, k)) {
            baris.push(`${t.titik}: gurub ${teksJam(t.gurub, MARKAZ_HILAL[kr.markaz].titik.find(x => x.nama === t.titik).zona)},
                tinggi ${derajat(t.tinggi)}, elongasi ${derajat(t.elongasi)}, umur ${t.umur.toFixed(1).replace(".", ",")} jam${t.wujud ? "" : ", belum wujud"}`);
        }
        baris.push(`${kr.nama} (${kr.aturan}): 1 ${daftar_bulanHijriah[d.bulan]} = ${teksTanggalGreg(h.jd)}`);
    }
    return baris;
}

function blokAturan() {
    return [{
        kelas: "lh-sm small",
        html: `<b>aritmetis</b><br>Bulan ganjil 30 hari, genap 29 hari; Zulhijah tahun kabisat 30 hari.
            Daur 30 tahun (11 kabisat, epoch Jumat 16 Juli 622 J): I (Kūšyār) 2 5 7 10 13 15 18 21 24 26 29;
            II (al-Ḵwārizmī, "algoritme Kuwait") 2 5 7 10 13 16 18 21 24 26 29; III (Fāṭimī/Bohra)
            2 5 8 10 13 16 19 21 24 27 29; IV (Ḥabaš al-Ḥāsib) 2 5 8 11 13 16 19 21 24 27 30;
            V (Ibn Fattūḥ) 2 5 8 10 13 16 18 21 24 26 29. Dengan epoch astronomis (Kamis) semua tanggal
            mundur sehari. Daur 8 tahun (Bugis): tahun panjang ke-2, 5, 7; taqwīm 120 tahun kurang sehari.`,
    }, {
        kelas: "lh-sm small",
        html: `<b>astronomis</b><br>Awal bulan = sehari sesudah petang (hari ijtimak atau sesudahnya)
            yang memenuhi kriteria. <b>MABIMS</b>: tinggi ≥ 3°, elongasi ≥ 6,4°; <b>2-3-8</b>: tinggi ≥ 2° dan
            elongasi ≥ 3° atau umur ≥ 8 jam; <b>wujudulhilal</b>: ijtimak sebelum gurub dan Bulan terbenam
            sesudah Matahari, di salah satu titik Indonesia (Sabang sampai Merauke). <b>Ummulqura</b>: syarat
            wujudulhilal di Makkah (aturan sejak 1423 H). <b>KHGT</b>: tabel resmi Muhammadiyah (1447&ndash;1747 H).
            Tinggi: tinggi tampak toposentrik pusat Bulan; elongasi geosentrik.`,
    }, {
        kelas: "lh-sm small",
        html: `<b>Hijriah Syamsiah</b><br>Tahun matahari Iran dan Afganistan; 1 Farvardin (Nowruz) jatuh pada
            hari ekuinoks Maret bila ekuinoks sebelum tengah hari waktu Iran (UTC+3.30), selain itu keesokan
            harinya. Farvardin&ndash;Syahrivar 31 hari, Mehr&ndash;Bahman 30 hari, Esfand 29 atau 30 hari.
            Nama bulan Afganistan: ${daftar_bulanSyamsiahAfganistan.slice(1).join(", ")}.`,
    }, {
        kelas: "lh-sm small",
        html: `<b>hukum puasa</b><br>Warna angka tanggal (seperti persis-times-js): angka besar menurut kalender
            utama, tanggal kecil menurut kalender Hijriah kamariah masing-masing.
            Prioritas: haram &gt; wajib &gt; makruh Syaban (16 s.d. akhir, termasuk hari syak) &gt; sunah (Senin,
            Kamis, Ayyamulbid 13&ndash;15, Tasua, Asyura, Syawal 2&ndash;7, Zulhijah 1&ndash;9) &gt; Jumat (makruh bila
            tidak bertepatan puasa sunah). Haram: 1 Syawal, 10&ndash;13 Zulhijah. Sunah yang bertemu lebih dari satu
            sebab diberi hijau lebih pekat; makruh tidak ditumpuk. Senin&ndash;Kamis dan Ayyamulbid dapat dimatikan
            di formulir. Tidak dipakai bila kalender utamanya Hijriah Syamsiah.`,
    }, {
        kelas: "lh-sm small",
        html: `<b>catatan</b><br>Hasil hisab hanyalah perkiraan; penetapan resmi (sidang isbat, Majelis Tarjih,
            Majelis Tertinggi Arab Saudi) dapat berbeda, terutama bila hilal tepat di batas kriteria.
            Ummulqura hasil hisab cocok dengan tabel resmi 1423&ndash;1500 H kecuali tiga bulan
            (Jumadilakhir 1427 dan 1446, Syawal 1485). Hari besar mengikuti kalender utama; libur hari
            besar Islam di Indonesia ditetapkan pemerintah.`,
    }];
}

function renderBlokTeks(ctx) {
    const wadah = document.getElementById("primbon-flow-container");
    if (!wadah) return;
    const tH = ctx.utama === "syamsiah" ? jd2hijriahAritmetis("II", ctx.jdAwal).tahun : ctx.tahun;
    wadah.innerHTML = htmlKoran([
        ...blokTahun(tH),
        ...blokAwalBulan(tH),
        ...blokHariBesar(tH),
        ...blokHisab(ctx.jdAkhir),
        ...blokAturan(),
    ]);
}


// ----------------------------------------------------------------------------
// RENDER UTAMA
// ----------------------------------------------------------------------------
let _konteksTerakhir = null;     // untuk menggambar ulang saat pilihan puasa diubah
function renderKalender({ utama, tahun, jdAwal, jdAkhir }) {
    _konteksTerakhir = { utama, tahun, jdAwal, jdAkhir };
    const jumlahHari = jdAkhir - jdAwal + 1;
    const ctx = { utama, tahun, jdAwal, jdAkhir, jumlahHari };

    isiElemen("greg-range", rentangGreg(jdAwal, jdAkhir));
    isiElemen("aritmetis-range", htmlKolomAritmetis(jdAwal, jdAkhir));
    isiElemen("bugis-range", htmlKolomBugis(jdAwal, jdAkhir));
    isiElemen("astronomis-range", htmlKolomKelompok(KODE_ASTRONOMIS, jdAwal, jdAkhir));
    isiElemen("syamsiah-range", htmlKolomSyamsiah(jdAwal, jdAkhir));
    isiElemen("ijtimak-range", htmlKolomIjtimak(jdAwal, jdAkhir));
    tandaiSelUtama(utama, jdAwal);

    renderGridBulan({
        thead: document.querySelector("#header-kalender"),
        tbody: document.querySelector("#outer-calendar tbody"),
        jdAwal,
        jumlahHari,
        judulHari: judulHari(utama),
        kolomKiri: jd => htmlKolomPekan(jd, utama),
        htmlSel: jd => htmlSelHari(jd, utama),
        blokInfo: blokKeterangan(ctx),
    });
    pasSelKalender();

    renderBlokTeks(ctx);
}

const pasSelKalender = pasangPasGrid("outer-calendar");

// Kalender utama Hijriah kamariah (nama bulan Indonesia)
const kalenderUtamaHijriah = (kode, tambahan = {}) => ({
    nama: daftar_kalenderHijriah[kode].nama,
    label: "Hijriah",
    namaBulan: daftar_bulanHijriah.slice(1),
    awalBulan: (bulan, tahun) => awalBulanHijriah(kode, tahun, bulan),
    jd2bulan: jd => {
        const d = jd2hijriah(kode, jd);
        return d ? { bulan: d.bulan, tahun: d.tahun } : { bulan: 1, tahun: kode === "khgt" ? KHGT_TAHUN_MIN : 1 };
    },
    tahunMin: 1,
    ...tambahan,
});

const KALENDER_UTAMA = {
    mabims: kalenderUtamaHijriah("mabims"),
    mabimsLama: kalenderUtamaHijriah("mabimsLama"),
    wujudulHilal: kalenderUtamaHijriah("wujudulHilal"),
    ummulQura: kalenderUtamaHijriah("ummulQura"),
    khgt: kalenderUtamaHijriah("khgt", { tahunMin: KHGT_TAHUN_MIN, tahunMaks: KHGT_TAHUN_MAKS }),
    ...Object.fromEntries(KODE_ARITMETIS.map(k => [k, kalenderUtamaHijriah(k)])),
    // daur 8 tahun: cetak per windu
    bugis: kalenderUtamaHijriah("bugis", {
        windu: tahun => {
            const awal = tahun - modulo(tahun - HB_TAHUN_AWAL, 8);
            return { awal, akhir: awal + 7 };
        },
    }),
    syamsiah: {
        nama: daftar_kalenderHijriah.syamsiah.nama,
        label: "Syamsiah",
        namaBulan: daftar_bulanSyamsiah.slice(1),
        awalBulan: (bulan, tahun) => hijriahSyamsiah2jd(tahun, bulan, 1),
        jd2bulan: jd => {
            const d = jd2hijriahSyamsiah(jd);
            return { bulan: d.bulan, tahun: d.tahun };
        },
        tahunMin: 1,
    },
};

// Pilihan puasa sunah Senin-Kamis dan Ayyamulbid (disimpan di localStorage)
document.addEventListener("DOMContentLoaded", () => {
    for (const [id, kunci] of [["cek-senin-kamis", "seninKamis"], ["cek-ayyamulbid", "ayyamulbid"]]) {
        const el = document.getElementById(id);
        if (!el) continue;
        try { const v = localStorage.getItem(`marshall.hijriah.puasa.${kunci}`); if (v !== null) OPSI_PUASA[kunci] = v === "1"; } catch { /* tanpa penyimpanan */ }
        el.checked = OPSI_PUASA[kunci];
        el.addEventListener("change", () => {
            OPSI_PUASA[kunci] = el.checked;
            try { localStorage.setItem(`marshall.hijriah.puasa.${kunci}`, el.checked ? "1" : "0"); } catch { /* tanpa penyimpanan */ }
            if (_konteksTerakhir) renderKalender(_konteksTerakhir);
        });
    }
});

pasangFormKalender({
    kalender: KALENDER_UTAMA, render: renderKalender, kunciSimpan: "marshall.hijriah.kalenderUtama",
    cetakHarian: () => ADAPTOR_HIJRIAH,   // kalender sobek dan almanak (halaman/hijriah-harian.js)
});