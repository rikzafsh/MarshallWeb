// =============================================================================
// data/nama-hijriah.js - nama untuk kalender Hijriah (halaman hijriah.html)
//
// Nama bulan Hijriah bahasa Indonesia: daftar_bulanHijriah (data/nama-jawa.js).
// Alih aksara Arab: ث ṡ, ح ḥ, خ ḵ, ذ ż, ش š, ص ṣ, ض ḍ, ط ṭ, ظ ẓ, ع ʿ, غ ǥ, ة ḧ,
// vokal panjang ā ī ū.
// (indeks 0 kosong; bulan 1-12, hari 1 = Ahad sampai 7 = Sabtu)
// =============================================================================

const daftar_bulanHijriahArab = ["", "muḥarram", "ṣafar", "rabīʿ al-awwal", "rabīʿ aṡ-ṡānī",
    "jumādā al-ūlā", "jumādā al-āḵiraḧ", "rajab", "šaʿbān", "ramaḍān", "šawwāl", "żū al-qaʿdaḧ", "żū al-ḥijjaḧ"];

const daftar_hariArab = ["", "al-aḥad", "al-iṡnayn", "aṡ-ṡulāṡāʾ", "al-arbiʿāʾ", "al-ḵamīs", "al-jumuʿaḧ", "as-sabt"];

// Hijriah Syamsiah: nama bulan Iran (Persia) dan Afganistan (Dari, nama zodiak)
const daftar_bulanSyamsiah = ["", "Farvardin", "Ordibehesyt", "Khordad", "Tir", "Mordad", "Syahrivar",
    "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"];
const daftar_bulanSyamsiahPersia = ["", "farvardīn", "ordībehešt", "ḵordād", "tīr", "mordād", "šahrīvar",
    "mehr", "ābān", "āżar", "dey", "bahman", "esfand"];
const daftar_bulanSyamsiahAfganistan = ["", "ḥamal", "ṡawr", "jawzā", "saraṭān", "asad", "sunbulaḧ",
    "mīzān", "ʿaqrab", "qaws", "jadī", "dalw", "ḥūt"];
const daftar_hariPersia = ["", "yekšanbe", "došanbe", "sešanbe", "čahāršanbe", "panjšanbe", "jomʿe", "šanbe"];

// Kalender di halaman Hijriah: nama lengkap dan singkatan untuk sel dan tabel
const daftar_kalenderHijriah = {
    I: { nama: "Aritmetis I (Kūšyār)", singkat: "A-I" },
    II: { nama: "Aritmetis II (al-Ḵwārizmī)", singkat: "A-II" },
    III: { nama: "Aritmetis III (Fāṭimī)", singkat: "A-III" },
    IV: { nama: "Aritmetis IV (Ḥabaš al-Ḥāsib)", singkat: "A-IV" },
    V: { nama: "Aritmetis V (Ibn Fattūḥ)", singkat: "A-V" },
    bugis: { nama: "Aritmetis 8 tahunan (Bugis)", singkat: "A-8" },
    mabims: { nama: "MABIMS", singkat: "MABIMS" },
    mabimsLama: { nama: "MABIMS 2-3-8", singkat: "2-3-8" },
    wujudulHilal: { nama: "Wujudulhilal", singkat: "WH" },
    ummulQura: { nama: "Ummulqura", singkat: "UQ" },
    khgt: { nama: "KHGT", singkat: "KHGT" },
    syamsiah: { nama: "Hijriah Syamsiah", singkat: "HS" },
    gregorian: { nama: "Gregorian", singkat: "G" },
};

// Hari besar Islam: [bulan, tanggal, nama, libur nasional Indonesia]
const daftar_hariBesarHijriah = [
    [1, 1, "Tahun Baru Hijriah", true],
    [1, 10, "Asyura", false],
    [3, 12, "Maulid Nabi", true],
    [7, 27, "Isra Mikraj", true],
    [8, 15, "Nisfu Syakban", false],
    [9, 1, "Awal Ramadan", false],
    [9, 17, "Nuzululquran", false],
    [10, 1, "Idulfitri", true],
    [10, 2, "Idulfitri hari kedua", true],
    [12, 9, "Hari Arafah", false],
    [12, 10, "Iduladha", true],
    [12, 11, "Hari Tasyrik", false],
    [12, 12, "Hari Tasyrik", false],
    [12, 13, "Hari Tasyrik", false],
];

// Hari besar Hijriah Syamsiah (Iran): [bulan, tanggal, nama]
const daftar_hariBesarSyamsiah = [
    [1, 1, "Nowruz"], [1, 2, "Nowruz"], [1, 3, "Nowruz"], [1, 4, "Nowruz"],
    [1, 13, "Sizdah Bedar"], [4, 13, "Tirgan"], [7, 16, "Mehregan"], [9, 30, "Malam Yalda"],
];