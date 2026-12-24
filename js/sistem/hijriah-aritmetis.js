// =============================================================================
// sistem/hijriah-aritmetis.js - kalender Hijriah aritmetis (tabular) daur 30 tahun
//
// Bulan ganjil 30 hari, bulan genap 29 hari; pada tahun kabisat (355 hari)
// Zulhijah 30 hari. Dalam daur 30 tahun ada 11 tahun kabisat (10631 hari).
// Lima susunan tahun kabisat (R. H. van Gent, "The arithmetical or tabular
// Islamic calendar"):
//   I    2 5 7 10 13 15 18 21 24 26 29   Kūšyār ibn Labbān, Ulugh Beg
//   II   2 5 7 10 13 16 18 21 24 26 29   al-Fazārī, al-Ḵwārizmī, al-Battānī,
//                                        tabel Toledo dan Alfonso, "algoritme Kuwait"
//   III  2 5 8 10 13 16 19 21 24 27 29   Fāṭimiyyaḧ / Ismāʿīliyyaḧ / Bohra, Ibn al-Ajdābī
//   IV   2 5 8 11 13 16 19 21 24 27 30   Ḥabaš al-Ḥāsib, al-Bīrūnī, Elias dari Nisibis
//   V    2 5 8 10 13 16 18 21 24 26 29   astrolab Ibn Fattūḥ (Sevilla, 1212/13)
//
// Epoch: sipil ("hari Jumat", 16 Juli 622 Julian, JD 1948439,5) atau astronomis
// ("hari Kamis", 15 Juli 622 Julian), sehari lebih awal.
//
// Tahun memakai angka tahun Hijriah (tahun 0 dan negatif = sebelum Hijrah,
// dihitung proleptik dengan daur yang sama).
//
// Butuh: inti/tanggal.js (jd2midnight)
// =============================================================================

const HIJRIAH_ARITMETIS = {
    I:   { nama: "I (Kūšyār)", kabisat: [2, 5, 7, 10, 13, 15, 18, 21, 24, 26, 29] },
    II:  { nama: "II (al-Ḵwārizmī)", kabisat: [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29] },
    III: { nama: "III (Fāṭimī)", kabisat: [2, 5, 8, 10, 13, 16, 19, 21, 24, 27, 29] },
    IV:  { nama: "IV (Ḥabaš al-Ḥāsib)", kabisat: [2, 5, 8, 11, 13, 16, 19, 21, 24, 27, 30] },
    V:   { nama: "V (Ibn Fattūḥ)", kabisat: [2, 5, 8, 10, 13, 16, 18, 21, 24, 26, 29] },
};

const HA_EPOCH = { sipil: 1948439.5, astronomis: 1948438.5 };   // JD 1 Muharam 1 H
const HA_HARI_DAUR = 10631;

const _haMod = (a, b) => ((a % b) + b) % b;

// Jumlah tahun kabisat di antara tahun ke-1 .. ke-n dalam daur (n = 0..30)
function _haKabisatSampai(versi, n) {
    return HIJRIAH_ARITMETIS[versi].kabisat.filter(t => t <= n).length;
}

// Tahun ke-berapa dalam daur 30 (1..30)
function tahunDaurHijriah(tahun) {
    return _haMod(tahun - 1, 30) + 1;
}

function kabisatHijriahAritmetis(versi, tahun) {
    return HIJRIAH_ARITMETIS[versi].kabisat.includes(tahunDaurHijriah(tahun));
}

// Hari sejak 1 Muharam 1 H sampai 1 Muharam tahun itu
function _haHariSebelumTahun(versi, tahun) {
    const daur = Math.floor((tahun - 1) / 30);
    const dalam = tahun - 1 - daur * 30;
    return daur * HA_HARI_DAUR + dalam * 354 + _haKabisatSampai(versi, dalam);
}

// Hari sejak awal tahun sampai awal bulan (bulan 1..12)
const _haHariSebelumBulan = bulan => 29 * (bulan - 1) + Math.floor(bulan / 2);

function panjangBulanHijriahAritmetis(versi, tahun, bulan) {
    if (bulan === 12) return kabisatHijriahAritmetis(versi, tahun) ? 30 : 29;
    return bulan % 2 === 1 ? 30 : 29;
}

// JD (tengah malam, .5) untuk tanggal Hijriah aritmetis
function hijriahAritmetis2jd(versi, tahun, bulan, tanggal, epoch = "sipil") {
    return HA_EPOCH[epoch] + _haHariSebelumTahun(versi, tahun) + _haHariSebelumBulan(bulan) + tanggal - 1;
}

// JD -> { tahun, bulan, tanggal, hariKe }
function jd2hijriahAritmetis(versi, jd, epoch = "sipil") {
    const n = jd2midnight(jd) - HA_EPOCH[epoch];            // 0 = 1 Muharam 1 H
    const daur = Math.floor(n / HA_HARI_DAUR);
    let sisa = n - daur * HA_HARI_DAUR;
    let dalam = 0;
    while (dalam < 29) {
        const panjang = 354 + (HIJRIAH_ARITMETIS[versi].kabisat.includes(dalam + 1) ? 1 : 0);
        if (sisa < panjang) break;
        sisa -= panjang;
        dalam++;
    }
    const tahun = daur * 30 + dalam + 1;
    let bulan = 1;
    while (bulan < 12 && sisa >= _haHariSebelumBulan(bulan + 1)) bulan++;
    return { tahun, bulan, tanggal: sisa - _haHariSebelumBulan(bulan) + 1, hariKe: sisa + 1 };
}