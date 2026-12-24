// =============================================================================
// sistem/hijriah-astronomis.js - kalender Hijriah berdasarkan hisab hilal
//
// Awal bulan = hari sesudah petang (saat Matahari terbenam) pertama, mulai
// tanggal ijtimak, ketika posisi hilal memenuhi kriteria di salah satu titik
// markaz. Bila pada petang hari ijtimak dan sehari sesudahnya kriteria belum
// terpenuhi, bulan dimulai dua hari sesudah hari ijtimak.
//
// Kriteria (KRITERIA_HILAL):
//   mabims       MABIMS baru (berlaku di Indonesia sejak 2022): tinggi hilal
//                ≥ 3° dan elongasi ≥ 6,4°
//   mabimsLama   MABIMS 1992 ("2-3-8"): tinggi ≥ 2° dan (elongasi ≥ 3° atau
//                umur Bulan ≥ 8 jam)
//   wujudulHilal ijtimak sebelum Matahari terbenam dan piringan atas Bulan masih
//                di atas ufuk saat Matahari terbenam (Muhammadiyah sampai 1446 H)
//   ummulQura    syarat wujudulhilal di Makkah (aturan Umm al-Qura sejak 1423 H)
// Markaz Indonesia (wilayatul hukmi): beberapa titik di ujung-ujung Indonesia;
// kriteria terpenuhi bila terpenuhi di salah satu titik. Tanggal petang dihitung
// menurut WIB (Indonesia) atau waktu Makkah (UTC+3).
//
// Besaran saat Matahari terbenam (vendor/persis lewat sistem/astronomi.js):
//   tinggi    tinggi tampak toposentrik pusat Bulan (dengan refraksi), seperti
//             yang dilaporkan Kemenag (mis. 29 Ramadan 1447: 0,91°-3,13°)
//   elongasi  elongasi geosentrik Bulan-Matahari
//   umur      jam sejak ijtimak geosentrik
//   wujud     tinggi tampak piringan atas Bulan (dengan refraksi) > 0
//
// KHGT (Kalender Hijriah Global Tunggal, Muhammadiyah sejak 1447 H): dari tabel
// resmi vendor/khgt-browser.js (1447-1747 H); di luar itu null.
//
// Nomor lunasi k: k = 0 bulan baru 6 Januari 2000; 1 Muharam 1447 H = k 315.
//
// Butuh: inti/tanggal.js, sistem/astronomi.js (vendor/persis), vendor/khgt-browser.js
// =============================================================================

const HIJRIAH_K_1447 = 315;           // lunasi awal Muharam 1447 H

const MARKAZ_HILAL = {
    indonesia: {
        nama: "Indonesia", zona: 7, singkatZona: "WIB",
        titik: [
            { nama: "Sabang", lintang: 5.894, bujur: 95.316, elevasi: 0, zona: 7 },
            { nama: "Padang", lintang: -0.950, bujur: 100.354, elevasi: 0, zona: 7 },
            { nama: "Pelabuhan Ratu", lintang: -7.023, bujur: 106.548, elevasi: 0, zona: 7 },
            { nama: "Jakarta", lintang: -6.175, bujur: 106.827, elevasi: 0, zona: 7 },
            { nama: "Makassar", lintang: -5.147, bujur: 119.432, elevasi: 0, zona: 8 },
            { nama: "Kupang", lintang: -10.178, bujur: 123.607, elevasi: 0, zona: 8 },
            { nama: "Merauke", lintang: -8.493, bujur: 140.401, elevasi: 0, zona: 9 },
        ],
    },
    makkah: {
        nama: "Makkah", zona: 3, singkatZona: "WAS",
        titik: [{ nama: "Makkah", lintang: 21.4225, bujur: 39.8262, elevasi: 0, zona: 3 }],
    },
};

const KRITERIA_HILAL = {
    mabims: {
        nama: "MABIMS", markaz: "indonesia",
        syarat: d => d.umur > 0 && d.tinggi >= 3 && d.elongasi >= 6.4,
        aturan: "tinggi ≥ 3°, elongasi ≥ 6,4°",
    },
    mabimsLama: {
        nama: "MABIMS 2-3-8", markaz: "indonesia",
        syarat: d => d.umur > 0 && d.tinggi >= 2 && (d.elongasi >= 3 || d.umur >= 8),
        aturan: "tinggi ≥ 2°, elongasi ≥ 3° atau umur ≥ 8 jam",
    },
    wujudulHilal: {
        nama: "Wujudulhilal", markaz: "indonesia",
        syarat: d => d.umur > 0 && d.wujud,
        aturan: "ijtimak sebelum gurub, Bulan terbenam sesudah Matahari",
    },
    ummulQura: {
        nama: "Ummulqura", markaz: "makkah",
        syarat: d => d.umur > 0 && d.wujud,
        aturan: "ijtimak sebelum gurub, Bulan terbenam sesudah Matahari di Makkah",
    },
};

// ---- Lunasi dan tahun/bulan Hijriah ----

const lunasiHijriah = (tahun, bulan) => 12 * (tahun - 1447) + (bulan - 1) + HIJRIAH_K_1447;

function hijriahLunasi(k) {
    const n = k - HIJRIAH_K_1447;
    const t = Math.floor(n / 12);
    return { tahun: 1447 + t, bulan: n - 12 * t + 1 };
}

const _haIjtimak = new Map();
// Ijtimak (bulan baru geosentrik, JD UT) lunasi k
function jdIjtimak(k) {
    if (!_haIjtimak.has(k)) _haIjtimak.set(k, _astro().newMoon(k));
    return _haIjtimak.get(k);
}

// Posisi hilal pada petang tanggal sipil jdTanggal di satu titik
function dataHilal(jdTanggal, titik, jdI) {
    const gurub = jdTerbenamMatahari(jdTanggal, titik);
    if (gurub === null) return null;
    const a = _astro(), dT = jd2deltaT(gurub);
    const tinggi = a.mn.moonTopocentricAltitude(gurub, dT, titik.bujur, titik.lintang, titik.elevasi, 1010, 10, "htac");
    const atas = a.mn.moonTopocentricAltitude(gurub, dT, titik.bujur, titik.lintang, titik.elevasi, 1010, 10, "htau");
    const elongasi = a.mn.moonSunGeocentricElongation(gurub, dT);
    return { titik: titik.nama, gurub, tinggi, elongasi, umur: (gurub - jdI) * 24, wujud: atas > 0 };
}

const _haAwal = new Map();

// Hasil hisab awal bulan untuk lunasi k: { jd (awal bulan), ijtimak, petang:
// [{ tanggal, memenuhi, data: [dataHilal per titik] }] }
function hisabAwalBulan(kode, k) {
    const kunci = `${kode}:${k}`;
    if (_haAwal.has(kunci)) return _haAwal.get(kunci);
    const kr = KRITERIA_HILAL[kode], markaz = MARKAZ_HILAL[kr.markaz];
    const jdI = jdIjtimak(k);
    const hariIjtimak = jdUT2tanggal(jdI, markaz);
    const petang = [];
    let jd = hariIjtimak + 2;
    for (let i = 0; i < 2; i++) {
        const tanggal = hariIjtimak + i;
        // titik dihitung berurutan dan berhenti pada titik pertama yang memenuhi
        // (data lengkap semua titik: dataHilalMarkaz)
        const data = [];
        let memenuhi = false;
        for (const t of markaz.titik) {
            const d = dataHilal(tanggal, t, jdI);
            if (!d) continue;
            data.push(d);
            if (kr.syarat(d)) { memenuhi = true; break; }
        }
        petang.push({ tanggal, memenuhi, data });
        if (memenuhi) { jd = tanggal + 1; break; }
    }
    const hasil = { jd, ijtimak: jdI, hariIjtimak, petang };
    _haAwal.set(kunci, hasil);
    return hasil;
}

// Posisi hilal di semua titik markaz pada petang tanggal sipil jdTanggal (lunasi k)
function dataHilalMarkaz(markaz, jdTanggal, k) {
    const jdI = jdIjtimak(k);
    return MARKAZ_HILAL[markaz].titik.map(t => dataHilal(jdTanggal, t, jdI)).filter(Boolean);
}

// ---- KHGT dari tabel ----

let _khgtAwal = null;
function _khgtIndeks() {
    if (!_khgtAwal) {
        _khgtAwal = new Map();
        if (typeof KHGT !== "undefined") {
            for (const [t, b, jd] of KHGT.data) _khgtAwal.set(`${t}-${b}`, jd);
            const [t, b, jd, panjang] = KHGT.data[KHGT.data.length - 1];     // awal bulan sesudah tabel
            _khgtAwal.set(b === 12 ? `${t + 1}-1` : `${t}-${b + 1}`, jd + panjang);
        }
    }
    return _khgtAwal;
}
const KHGT_TAHUN_MIN = 1447;
const KHGT_TAHUN_MAKS = 1747;

// ---- Antarmuka umum: kode = mabims | mabimsLama | wujudulHilal | ummulQura | khgt ----

const KODE_HIJRIAH_ASTRONOMIS = ["mabims", "mabimsLama", "wujudulHilal", "ummulQura", "khgt"];

// JD 1 hari bulan (tahun, bulan); null bila tidak tersedia (KHGT di luar tabel)
function awalBulanHijriahAstronomis(kode, tahun, bulan) {
    if (kode === "khgt") return _khgtIndeks().get(`${tahun}-${bulan}`) ?? null;
    return hisabAwalBulan(kode, lunasiHijriah(tahun, bulan)).jd;
}

function hijriahAstronomis2jd(kode, tahun, bulan, tanggal) {
    const awal = awalBulanHijriahAstronomis(kode, tahun, bulan);
    return awal === null ? null : awal + tanggal - 1;
}

function panjangBulanHijriahAstronomis(kode, tahun, bulan) {
    const a = awalBulanHijriahAstronomis(kode, tahun, bulan);
    const b = bulan === 12 ? awalBulanHijriahAstronomis(kode, tahun + 1, 1) : awalBulanHijriahAstronomis(kode, tahun, bulan + 1);
    return a === null || b === null ? null : b - a;
}

// JD -> { tahun, bulan, tanggal, hariKe } atau null
function jd2hijriahAstronomis(kode, jd) {
    jd = jd2midnight(jd);
    const k0 = Math.floor((jd - 2451550.09766) / 29.530588861);
    for (let k = k0 + 1; k >= k0 - 2; k--) {
        const { tahun, bulan } = hijriahLunasi(k);
        const awal = awalBulanHijriahAstronomis(kode, tahun, bulan);
        if (awal === null) continue;
        if (awal <= jd) {
            const awalTahun = awalBulanHijriahAstronomis(kode, tahun, 1);
            return { tahun, bulan, tanggal: jd - awal + 1, hariKe: awalTahun === null ? null : jd - awalTahun + 1 };
        }
    }
    return null;
}