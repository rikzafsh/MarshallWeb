"use strict";

// =============================================================================
// data/nama-masehi.js - nama untuk kalender Masehi dan penanggalan Romawi
// (indeks 0 kosong; bulan 1-12, hari 1 = Minggu sampai 7 = Sabtu)
// =============================================================================

// Nama bulan Latin dan singkatan bentuk akusatif/ablatif dalam tanggal Romawi
// ("Kal. Ian." = Kalendis Ianuariis, "a.d. III Non. Mart." = ante diem tertium Nonas Martias)
const daftar_bulanLatin = ["", "Ianuarius", "Februarius", "Martius", "Aprilis", "Maius", "Iunius",
    "Iulius", "Augustus", "September", "October", "November", "December"];
const singkatan_bulanLatin = ["", "Ian.", "Feb.", "Mart.", "Apr.", "Mai.", "Iun.",
    "Iul.", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];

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
    romawi: { nama: "Romawi", singkat: "R" },
};