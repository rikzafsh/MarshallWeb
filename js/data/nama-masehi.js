"use strict";

// =============================================================================
// data/nama-masehi.js - nama untuk kalender Masehi dan penanggalan Romawi
// (indeks 0 kosong; bulan 1-12, hari 1 = Minggu sampai 7 = Sabtu)
// =============================================================================

// Nama bulan Latin: nominatif (nama bulan), ablatif (pada hari Kalendae, Nonae,
// Idus itu sendiri: "Kal. Ianuariis" = Kalendis Ianuariis), dan akusatif (hitungan
// mundur dan pridie: "a.d. III Non. Martias" = ante diem tertium Nonas Martias).
// Indeks 13 dan 14: Quinctilis dan Sextilis, nama bulan VII dan VIII sebelum diganti.
const daftar_bulanLatin = ["", "Ianuarius", "Februarius", "Martius", "Aprilis", "Maius", "Iunius",
    "Iulius", "Augustus", "September", "October", "November", "December", "Quinctilis", "Sextilis"];
const daftar_bulanLatinAblatif = ["", "Ianuariis", "Februariis", "Martiis", "Aprilibus", "Maiis", "Iuniis",
    "Iuliis", "Augustis", "Septembribus", "Octobribus", "Novembribus", "Decembribus", "Quinctilibus", "Sextilibus"];
const daftar_bulanLatinAkusatif = ["", "Ianuarias", "Februarias", "Martias", "Apriles", "Maias", "Iunias",
    "Iulias", "Augustas", "Septembres", "Octobres", "Novembres", "Decembres", "Quinctiles", "Sextiles"];

// Nama hari: Indonesia, Latin (planet), dan gerejawi (feria)
const daftar_hariMasehi = ["", "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const daftar_hariLatin = ["", "dies Solis", "dies Lunae", "dies Martis", "dies Mercurii",
    "dies Iovis", "dies Veneris", "dies Saturni"];
const daftar_hariGerejawi = ["", "Dominica", "feria II", "feria III", "feria IV",
    "feria V", "feria VI", "Sabbatum"];

// Nama dan singkatan kalender untuk sel dan tabel
const daftar_kalenderMasehi = {
    gregorian: { nama: "Gregorian", singkat: "G" },
    julian: { nama: "Julian", singkat: "J" },
    julianTerevisi: { nama: "Julian Terevisi", singkat: "JT" },
    symmetry454: { nama: "Symmetry454", singkat: "S454" },
    romawi: { nama: "Romawi", singkat: "R" },
};

// Era Jepang (nengō) sejak kalender Gregorian dipakai di Jepang (1 Januari 1873 =
// Meiji 6). Tahun era dihitung per tahun Gregorian: tahun pertama = tahun mulainya.
const daftar_eraJepang = [
    { nama: "Meiji", kanji: "明治", mulai: [1873, 1, 1], tahunPertama: 1868 },
    { nama: "Taishō", kanji: "大正", mulai: [1912, 7, 30], tahunPertama: 1912 },
    { nama: "Shōwa", kanji: "昭和", mulai: [1926, 12, 25], tahunPertama: 1926 },
    { nama: "Heisei", kanji: "平成", mulai: [1989, 1, 8], tahunPertama: 1989 },
    { nama: "Reiwa", kanji: "令和", mulai: [2019, 5, 1], tahunPertama: 2019 },
];

// Penguasa Britania sejak 1760 (Britania memakai Gregorian sejak 14 September
// 1752); tahun takhta ke-n dimulai pada ulang tahun naik takhta.
const daftar_takhtaBritania = [
    { nama: "George III", mulai: [1760, 10, 25] },
    { nama: "George IV", mulai: [1820, 1, 29] },
    { nama: "William IV", mulai: [1830, 6, 26] },
    { nama: "Victoria", mulai: [1837, 6, 20] },
    { nama: "Edward VII", mulai: [1901, 1, 22] },
    { nama: "George V", mulai: [1910, 5, 6] },
    { nama: "Edward VIII", mulai: [1936, 1, 20] },
    { nama: "George VI", mulai: [1936, 12, 11] },
    { nama: "Elizabeth II", mulai: [1952, 2, 6] },
    { nama: "Charles III", mulai: [2022, 9, 8] },
];