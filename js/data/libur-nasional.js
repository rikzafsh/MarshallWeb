"use strict";

// =============================================================================
// data/libur-nasional.js - hari libur nasional Indonesia yang tanggalnya pasti
//
// Hanya libur yang dapat dihitung tanpa keputusan pemerintah tahunan:
//   - tanggal Masehi tetap (1 Januari, 1 Mei, 1 Juni, 17 Agustus, 25 Desember);
//   - libur yang mengikuti Paskah Gregorian (Jumat Agung, Kenaikan Yesus Kristus).
// Libur Islam (menunggu sidang isbat), Imlek, Nyepi, Waisak, dan cuti bersama
// ditetapkan lewat SKB tiap tahun, jadi tidak dimuat di sini.
// Kolom sejak/sampai: tahun pertama/terakhir berlaku (kosong = tanpa batas).
//
// Butuh: inti/tanggal.js (jd2greg, greg2JD)
// =============================================================================

const LIBUR_NASIONAL_TETAP = [
    { bulan: 1, tanggal: 1, nama: "Tahun Baru Masehi" },
    { bulan: 5, tanggal: 1, nama: "Hari Buruh Internasional", sejak: 2014 },
    { bulan: 6, tanggal: 1, nama: "Hari Lahir Pancasila", sejak: 2017 },
    { bulan: 8, tanggal: 17, nama: "Hari Kemerdekaan Republik Indonesia" },
    { bulan: 12, tanggal: 25, nama: "Hari Raya Natal" },
];

// selisih hari dari Minggu Paskah
const LIBUR_NASIONAL_PASKAH = [
    { selisih: -2, nama: "Wafat Yesus Kristus (Jumat Agung)" },
    { selisih: 39, nama: "Kenaikan Yesus Kristus" },
];

// Minggu Paskah Gregorian (algoritme anonim, Meeus bab 8) -> JD tengah malam
function jdPaskah(tahun) {
    const a = tahun % 19, b = Math.floor(tahun / 100), c = tahun % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const bulan = Math.floor((h + l - 7 * m + 114) / 31), tanggal = (h + l - 7 * m + 114) % 31 + 1;
    return greg2JD(tahun, bulan, tanggal);
}

// Nama libur nasional pasti pada JD itu (daftar kosong bila bukan libur).
// Berlaku untuk tahun 1946 ke atas (sesudah proklamasi); sebelumnya kosong.
function jd2liburNasional(jd) {
    const g = jd2greg(jd);
    if (g.year < 1946) return [];
    const berlaku = l => (l.sejak ?? 0) <= g.year && g.year <= (l.sampai ?? Infinity);
    const hasil = LIBUR_NASIONAL_TETAP
        .filter(l => berlaku(l) && l.bulan === g.month && l.tanggal === g.day)
        .map(l => l.nama);
    const selisih = Math.round(jd - jdPaskah(g.year));
    for (const l of LIBUR_NASIONAL_PASKAH) if (l.selisih === selisih) hasil.push(l.nama);
    return hasil;
}