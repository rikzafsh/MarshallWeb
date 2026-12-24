"use strict";

// =============================================================================
// sistem/masehi.js - kalender Masehi: Gregorian, Julian, Julian Terevisi,
// penanggalan Romawi, huruf dominikal, dan komputus Paskah
//
// Ketiga kalender dihitung proleptik (aturannya dipakai juga untuk masa sebelum
// berlakunya) dengan tahun astronomis: 0 = 1 SM, -1 = 2 SM, …
//   gregorian       kabisat tiap 4 tahun, kecuali tahun abad yang tidak habis
//                   dibagi 400 (berlaku sejak 15 Oktober 1582)
//   julian          kabisat tiap 4 tahun (sejak 45 SM; proleptik di sini)
//   julianTerevisi  usulan Milutin Milanković (1923): tahun abad kabisat hanya
//                   bila sisa bagi 900 adalah 200 atau 600; tanggalnya sama dengan
//                   Gregorian dari 1 Maret 1600 sampai 28 Februari 2800
//
// Penanggalan Romawi memakai bulan dan hari kalender Julian: Kalendae (tgl 1),
// Nonae (tgl 5, atau 7 pada Maret, Mei, Juli, Oktober), Idus (tgl 13 atau 15),
// hari lain dihitung mundur secara inklusif ke titik berikutnya (ante diem …,
// pridie). Pada tahun kabisat hari sisipan adalah 24 Februari, "ante diem bis
// sextum Kalendas Martias"; 25 Februari tetap a.d. VI Kal. Martias. Tahun: ab urbe
// condita (AUC) = tahun Julian + 753.
//
// Symmetry454 (Irv Bromberg): 12 bulan berpola 4-5-4 pekan (28, 35, 28 hari),
// setiap bulan dan tahun mulai hari Senin; tahun kabisat (52 dari tiap 293 tahun,
// (52 × tahun + 146) mod 293 < 52) mendapat satu pekan tambahan di Desember.
//
// Tanggal pekan ISO 8601: tahun ISO, pekan 1-53, hari 1 (Senin) - 7 (Minggu).
//
// Era berbasis Gregorian: Holosen (tahun + 10000), Jepang (nengō sejak 1873),
// tahun takhta Britania (sejak George III), Minguo (Republik Tiongkok, sejak 1912),
// dan Buddha Thai (tahun + 543, sejak tahun baru 1 Januari 1941).
//
// Huruf dominikal: huruf A-G diberikan berurutan pada tanggal tahun biasa
// (1 Januari = A); huruf hari Minggu adalah huruf dominikal tahun itu. Tahun
// kabisat mempunyai dua huruf: yang kedua berlaku mulai 25 Februari, karena
// 24 dan 25 Februari memakai huruf yang sama (f), seperti Calendarium 1582.
//
// Butuh: inti/tanggal.js (jd2hariPekan)
// =============================================================================

const _msMod = (a, n) => ((a % n) + n) % n;
const _msFloor = Math.floor;

// Jumlah tahun kabisat sebelum tahun y (selisihnya antartahun yang penting),
// dan JD 1 Januari 2000 tiap kalender sebagai patokan
const KALENDER_MASEHI = {
    gregorian: {
        kabisat: y => _msMod(y, 4) === 0 && (_msMod(y, 100) !== 0 || _msMod(y, 400) === 0),
        kabisatSebelum: y => _msFloor((y - 1) / 4) - _msFloor((y - 1) / 100) + _msFloor((y - 1) / 400),
        jd2000: 2451544.5,
    },
    julian: {
        kabisat: y => _msMod(y, 4) === 0,
        kabisatSebelum: y => _msFloor((y - 1) / 4),
        jd2000: 2451557.5,
    },
    julianTerevisi: {
        kabisat: y => _msMod(y, 4) === 0 && (_msMod(y, 100) !== 0 || [200, 600].includes(_msMod(y, 900))),
        kabisatSebelum: y => _msFloor((y - 1) / 4) - _msFloor((y - 1) / 100)
            + _msFloor((y - 1 - 200) / 900) + _msFloor((y - 1 - 600) / 900),
        jd2000: 2451544.5,
    },
};

const _MS_AWAL_BULAN = [0, 0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const _MS_PANJANG_BULAN = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// Symmetry454: panjang bulan dan pekan kabisat
const _S454_PANJANG_BULAN = [0, 28, 35, 28, 28, 35, 28, 28, 35, 28, 28, 35, 28];
const kabisatSymmetry454 = tahun => _msMod(52 * tahun + 146, 293) < 52;

function kabisatMasehi(kal, tahun) {
    if (kal === "symmetry454") return kabisatSymmetry454(tahun);
    return KALENDER_MASEHI[kal].kabisat(tahun);
}

function panjangBulanMasehi(kal, tahun, bulan) {
    if (kal === "symmetry454") return _S454_PANJANG_BULAN[bulan] + (bulan === 12 && kabisatSymmetry454(tahun) ? 7 : 0);
    return _MS_PANJANG_BULAN[bulan] + (bulan === 2 && kabisatMasehi(kal, tahun) ? 1 : 0);
}

function panjangTahunMasehi(kal, tahun) {
    if (kal === "symmetry454") return kabisatSymmetry454(tahun) ? 371 : 364;
    return kabisatMasehi(kal, tahun) ? 366 : 365;
}

// JD tengah malam 1 Januari tahun itu
function jdAwalTahunMasehi(kal, tahun) {
    if (kal === "symmetry454") {
        // hari tetap 1 = Senin 1 Januari 1 M Gregorian = JD 1721425,5 (Bromberg)
        return 1721425.5 + 364 * (tahun - 1) + 7 * _msFloor((52 * (tahun - 1) + 146) / 293);
    }
    const k = KALENDER_MASEHI[kal];
    return k.jd2000 + 365 * (tahun - 2000) + k.kabisatSebelum(tahun) - k.kabisatSebelum(2000);
}

// Hari ke-n dalam tahun (1 Januari = 1)
function hariKeMasehi(kal, tahun, bulan, tanggal) {
    if (kal === "symmetry454") {
        let n = tanggal;
        for (let b = 1; b < bulan; b++) n += _S454_PANJANG_BULAN[b];
        return n;
    }
    return _MS_AWAL_BULAN[bulan] + tanggal + (bulan > 2 && kabisatMasehi(kal, tahun) ? 1 : 0);
}

// Tanggal -> JD tengah malam
function masehi2jd(kal, tahun, bulan, tanggal) {
    return jdAwalTahunMasehi(kal, tahun) + hariKeMasehi(kal, tahun, bulan, tanggal) - 1;
}

// JD -> { tahun, bulan, tanggal, hariKe }
function jd2masehi(kal, jd) {
    const j = _msFloor(jd + 0.5) - 0.5;
    let tahun = 2000 + _msFloor((j - 2451544.5) / 365.25);
    while (jdAwalTahunMasehi(kal, tahun + 1) <= j) tahun++;
    while (jdAwalTahunMasehi(kal, tahun) > j) tahun--;
    const hariKe = j - jdAwalTahunMasehi(kal, tahun) + 1;
    if (kal === "symmetry454") {
        let bulan = 1, sisa = hariKe;
        while (bulan < 12 && sisa > _S454_PANJANG_BULAN[bulan]) { sisa -= _S454_PANJANG_BULAN[bulan]; bulan++; }
        return { tahun, bulan, tanggal: sisa, hariKe };
    }
    let bulan = 12;
    while (bulan > 1 && hariKeMasehi(kal, tahun, bulan, 1) > hariKe) bulan--;
    return { tahun, bulan, tanggal: hariKe - hariKeMasehi(kal, tahun, bulan, 1) + 1, hariKe };
}

// Tahun astronomis -> teks ("2026", "44 SM")
function teksTahunMasehi(tahun) {
    return tahun > 0 ? `${tahun}` : `${1 - tahun} SM`;
}


// ---- Huruf dominikal ----

const HURUF_DOMINIKAL = "ABCDEFG";

// Huruf dominikal tahun: satu huruf, atau dua pada tahun kabisat ("GF")
function hurufDominikal(kal, tahun) {
    const w = jd2hariPekan(jdAwalTahunMasehi(kal, tahun));        // 0 = Minggu
    const pertama = _msMod(7 - w, 7);                               // indeks huruf Minggu pertama
    return kabisatMasehi(kal, tahun)
        ? HURUF_DOMINIKAL[pertama] + HURUF_DOMINIKAL[_msMod(pertama - 1, 7)]
        : HURUF_DOMINIKAL[pertama];
}

// Huruf hari sebuah tanggal; pada tahun kabisat 24 dan 25 Februari sama-sama f
function hurufHariMasehi(kal, tahun, bulan, tanggal) {
    let n = hariKeMasehi(kal, tahun, bulan, tanggal);
    if (kabisatMasehi(kal, tahun) && (bulan > 2 || (bulan === 2 && tanggal >= 25))) n--;
    return HURUF_DOMINIKAL[_msMod(n - 1, 7)];
}

// Huruf dominikal yang berlaku pada tanggal itu (huruf kedua mulai 25 Februari)
function hurufDominikalTanggal(kal, tahun, bulan, tanggal) {
    const h = hurufDominikal(kal, tahun);
    return h.length === 2 && (bulan > 2 || (bulan === 2 && tanggal >= 25)) ? h[1] : h[0];
}


// ---- Penanggalan Romawi ----

const ANGKA_ROMAWI = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
                      [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];

function angkaRomawi(n) {
    if (n <= 0) return `${n}`;
    let teks = "";
    for (const [nilai, huruf] of ANGKA_ROMAWI) {
        while (n >= nilai) { teks += huruf; n -= nilai; }
    }
    return teks;
}

// Tanggal Nonae dan Idus sebuah bulan
function nonaeIdus(bulan) {
    const panjang = [3, 5, 7, 10].includes(bulan);
    return { nonae: panjang ? 7 : 5, idus: panjang ? 15 : 13 };
}

// Tanggal Romawi untuk tanggal kalender Julian.
// -> { jenis: "kalendae"|"nonae"|"idus"|"ante"|"pridie", angka, bulanAcuan, tahunAcuan, bis }
//    angka: hitungan inklusif (ante diem); bulanAcuan: bulan titik yang dituju
function tanggalRomawi(tahun, bulan, tanggal) {
    const { nonae, idus } = nonaeIdus(bulan);
    const kabisat = kabisatMasehi("julian", tahun);
    if (tanggal === 1) return { jenis: "kalendae", angka: 0, bulanAcuan: bulan, tahunAcuan: tahun, bis: false };
    if (tanggal <= nonae) {
        const n = nonae - tanggal + 1;
        return { jenis: n === 1 ? "nonae" : n === 2 ? "pridie" : "ante", angka: n, bulanAcuan: bulan, titik: "nonae", tahunAcuan: tahun, bis: false };
    }
    if (tanggal <= idus) {
        const n = idus - tanggal + 1;
        return { jenis: n === 1 ? "idus" : n === 2 ? "pridie" : "ante", angka: n, bulanAcuan: bulan, titik: "idus", tahunAcuan: tahun, bis: false };
    }
    // sesudah Idus: menuju Kalendae bulan berikutnya; Februari kabisat dihitung
    // seperti Februari biasa, dengan 24 Februari sebagai hari "bis sextum"
    const bulanAcuan = bulan === 12 ? 1 : bulan + 1;
    const tahunAcuan = bulan === 12 ? tahun + 1 : tahun;
    let panjang = _MS_PANJANG_BULAN[bulan], t = tanggal, bis = false;
    if (bulan === 2 && kabisat) {
        if (tanggal === 24) bis = true;
        else if (tanggal > 24) t = tanggal - 1;
    }
    const n = panjang + 2 - t;
    return { jenis: n === 2 ? "pridie" : "ante", angka: n, bulanAcuan, titik: "kalendae", tahunAcuan, bis };
}

// Nama bulan Romawi dalam bentuk nominatif, ablatif, atau akusatif; bulan VII
// bernama Quinctilis sampai 45 SM dan VIII Sextilis sampai 9 SM (tahun Julian astronomis)
function bulanRomawi(bulan, tahun, bentuk = "nominatif") {
    const daftar = { nominatif: daftar_bulanLatin, ablatif: daftar_bulanLatinAblatif, akusatif: daftar_bulanLatinAkusatif }[bentuk];
    if (bulan === 7 && tahun < -43) return daftar[13];
    if (bulan === 8 && tahun < -7) return daftar[14];
    return daftar[bulan];
}

// Teks tanggal Romawi dengan nama bulan lengkap: "Kal. Ianuariis" (Kalendis
// Ianuariis), "a.d. VIII Kal. Ianuarias" (ante diem octavum Kalendas Ianuarias),
// "prid. Non. Martias"; atau singkat untuk angka besar sel ("VIII", "Kal.")
function teksTanggalRomawi(r, singkat = false) {
    const titikHari = r.jenis === "kalendae" || r.jenis === "nonae" || r.jenis === "idus";
    const b = bulanRomawi(r.bulanAcuan, r.tahunAcuan, titikHari ? "ablatif" : "akusatif");
    const titik = { kalendae: "Kal.", nonae: "Non.", idus: "Id." }[r.titik ?? r.jenis];
    if (singkat) {
        if (r.jenis === "kalendae" || r.jenis === "nonae" || r.jenis === "idus") return titik;
        if (r.jenis === "pridie") return "prid.";
        return `${r.bis ? "bis " : ""}${angkaRomawi(r.angka)}`;
    }
    if (r.jenis === "kalendae" || r.jenis === "nonae" || r.jenis === "idus") return `${titik} ${b}`;
    if (r.jenis === "pridie") return `prid. ${titik} ${b}`;
    return `a.d. ${r.bis ? "bis " : ""}${angkaRomawi(r.angka)} ${titik} ${b}`;
}

// Tahun ab urbe condita dari tahun Julian astronomis (1 M = 754 AUC)
function tahunAUC(tahun) {
    return tahun + 753;
}


// ---- Komputus ----

// Paskah Gregorian (Barat): Minggu Paskah sebagai tanggal Gregorian
function paskahGregorian(tahun) {
    const a = _msMod(tahun, 19), b = _msFloor(tahun / 100), c = _msMod(tahun, 100);
    const d = _msFloor(b / 4), e = _msMod(b, 4), f = _msFloor((b + 8) / 25);
    const g = _msFloor((b - f + 1) / 3), h = _msMod(19 * a + b - d - g + 15, 30);
    const i = _msFloor(c / 4), k = _msMod(c, 4), l = _msMod(32 + 2 * e + 2 * i - h - k, 7);
    const m = _msFloor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return { bulan: _msFloor(n / 31), tanggal: _msMod(n, 31) + 1 };
}

// Paskah Julian (Ortodoks): Minggu Paskah sebagai tanggal Julian (Meeus bab 8)
function paskahJulian(tahun) {
    const a = _msMod(tahun, 4), b = _msMod(tahun, 7), c = _msMod(tahun, 19);
    const d = _msMod(19 * c + 15, 30), e = _msMod(2 * a + 4 * b - d + 34, 7);
    const n = d + e + 114;
    return { bulan: _msFloor(n / 31), tanggal: _msMod(n, 31) + 1 };
}

function jdPaskahGregorian(tahun) {
    const p = paskahGregorian(tahun);
    return masehi2jd("gregorian", tahun, p.bulan, p.tanggal);
}

function jdPaskahJulian(tahun) {
    const p = paskahJulian(tahun);
    return masehi2jd("julian", tahun, p.bulan, p.tanggal);
}

// Bilangan emas (siklus Meton 19 tahun), siklus matahari (28 tahun Julian), indiksi (15 tahun)
function bilanganEmas(tahun) { return _msMod(tahun, 19) + 1; }
function siklusMatahari(tahun) { return _msMod(tahun + 8, 28) + 1; }
function indiksi(tahun) { return _msMod(tahun + 2, 15) + 1; }

// Hari raya bergerak dari Paskah (selisih hari)
const HARI_RAYA_PASKAH = [
    { selisih: -46, nama: "Rabu Abu" },
    { selisih: -7, nama: "Minggu Palma" },
    { selisih: -2, nama: "Jumat Agung" },
    { selisih: 0, nama: "Paskah" },
    { selisih: 39, nama: "Kenaikan" },
    { selisih: 49, nama: "Pentakosta" },
];

// Hari raya pada JD itu menurut komputus Gregorian (Barat) dan Julian (Ortodoks)
// -> [{ nama, komputus: "gregorian"|"julian" }]
function jd2hariRayaMasehi(jd) {
    const hasil = [];
    const tahun = jd2masehi("gregorian", jd).tahun;
    for (const [komputus, jdP] of [["gregorian", jdPaskahGregorian(tahun)], ["julian", jdPaskahJulian(tahun)]]) {
        for (const h of HARI_RAYA_PASKAH) {
            if (komputus === "julian" && h.nama === "Rabu Abu") continue;   // Ortodoks: tanpa Rabu Abu
            if (jd === jdP + h.selisih) hasil.push({ nama: h.nama, komputus });
        }
    }
    const g = jd2masehi("gregorian", jd), j = jd2masehi("julian", jd);
    if (g.bulan === 12 && g.tanggal === 25) hasil.push({ nama: "Natal", komputus: "gregorian" });
    if (j.bulan === 12 && j.tanggal === 25) hasil.push({ nama: "Natal", komputus: "julian" });
    return hasil;
}

// Pekan ISO 8601 (kalender Gregorian): pekan dimulai Senin; pekan 1 memuat Kamis pertama
// -> { tahun, pekan, hari (1 = Senin … 7 = Minggu) }
function pekanISO(jd) {
    const senin0 = _msMod(jd2hariPekan(jd) - 1, 7);        // 0 = Senin
    const kamis = jd - senin0 + 3;
    const tahun = jd2masehi("gregorian", kamis).tahun;
    return { tahun, pekan: _msFloor((kamis - jdAwalTahunMasehi("gregorian", tahun)) / 7) + 1, hari: senin0 + 1 };
}

// "2026-W52-2"
function teksISO(jd) {
    const p = pekanISO(jd);
    return `${p.tahun}-W${String(p.pekan).padStart(2, "0")}-${p.hari}`;
}

// Jumlah pekan tahun ISO (52 atau 53)
function jumlahPekanISO(tahun) {
    return pekanISO(masehi2jd("gregorian", tahun, 12, 28)).pekan;
}


// ---- Era berbasis Gregorian ----

function tahunHolosen(tahun) {
    return tahun + 10000;
}

// Era Jepang -> { nama, kanji, tahun } atau null (sebelum 1873)
function eraJepang(jd) {
    const g = jd2masehi("gregorian", jd);
    let era = null;
    for (const e of daftar_eraJepang) if (masehi2jd("gregorian", ...e.mulai) <= jd) era = e;
    return era ? { nama: era.nama, kanji: era.kanji, tahun: g.tahun - era.tahunPertama + 1 } : null;
}

// Tahun takhta Britania -> { nama, tahun } atau null (sebelum George III)
function tahunTakhtaBritania(jd) {
    let p = null;
    for (const t of daftar_takhtaBritania) if (masehi2jd("gregorian", ...t.mulai) <= jd) p = t;
    if (!p) return null;
    const g = jd2masehi("gregorian", jd);
    const [tA, bA, hA] = p.mulai;
    const sudahUlangTahun = g.bulan > bA || (g.bulan === bA && g.tanggal >= hA);
    return { nama: p.nama, tahun: g.tahun - tA + (sudahUlangTahun ? 1 : 0) };
}

// Minguo (Republik Tiongkok, 1912 = Minguo 1) dan Buddha Thai (tahun + 543,
// tahun baru 1 Januari sejak 1941); null di luar masa berlakunya
function tahunMinguo(tahun) {
    return tahun >= 1912 ? tahun - 1911 : null;
}

function tahunBuddhaThai(tahun) {
    return tahun >= 1941 ? tahun + 543 : null;
}