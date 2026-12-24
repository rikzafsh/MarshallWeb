// =============================================================================
// sistem/hijriah-syamsiah.js - kalender Hijriah Syamsiah (Hijri Syamsi; Iran
// dan Afganistan)
//
// Tahun matahari yang dimulai pada Nowruz (1 Farvardin / Ḥamal): hari ekuinoks
// Maret bila ekuinoks terjadi sebelum tengah hari waktu Iran (UTC+3.30,
// meridian 52,5° BT), selain itu keesokan harinya. Bulan 1-6 31 hari, bulan
// 7-11 30 hari, bulan 12 29 hari (30 pada tahun kabisat). Tahun 1 dimulai
// pada ekuinoks Maret 622 M; tahun H.S. = tahun Masehi - 621 (sesudah Nowruz).
//
// Ekuinoks dihitung dengan VSOP87D (vendor/persis lewat sistem/astronomi.js).
//
// Butuh: inti/tanggal.js, sistem/astronomi.js
// =============================================================================

const HS_ZONA_IRAN = 3.5;
const _hsNowruz = new Map();

// JD (.5) 1 Farvardin tahun Hijriah Syamsiah
function jdNowruz(tahun) {
    if (!_hsNowruz.has(tahun)) {
        const ekuinoks = _astro().seasons(tahun + 621)[0].jd;          // UT
        const lokal = ekuinoks + HS_ZONA_IRAN / 24;
        const hari = Math.floor(lokal + 0.5) - 0.5;                   // tanggal sipil Iran
        const sebelumTengahHari = lokal - hari < 0.5;
        _hsNowruz.set(tahun, sebelumTengahHari ? hari : hari + 1);
    }
    return _hsNowruz.get(tahun);
}

// Saat ekuinoks Maret (JD UT) yang menentukan tahun itu
function jdEkuinoksSyamsiah(tahun) {
    return _astro().seasons(tahun + 621)[0].jd;
}

const _hsHariSebelumBulan = bulan => bulan <= 7 ? 31 * (bulan - 1) : 186 + 30 * (bulan - 7);

function kabisatHijriahSyamsiah(tahun) {
    return jdNowruz(tahun + 1) - jdNowruz(tahun) === 366;
}

function panjangBulanHijriahSyamsiah(tahun, bulan) {
    if (bulan <= 6) return 31;
    if (bulan <= 11) return 30;
    return kabisatHijriahSyamsiah(tahun) ? 30 : 29;
}

function hijriahSyamsiah2jd(tahun, bulan, tanggal) {
    return jdNowruz(tahun) + _hsHariSebelumBulan(bulan) + tanggal - 1;
}

// JD -> { tahun, bulan, tanggal, hariKe }
function jd2hijriahSyamsiah(jd) {
    jd = jd2midnight(jd);
    let tahun = jd2greg(jd).year - 621;
    if (jd < jdNowruz(tahun)) tahun--;
    else if (jd >= jdNowruz(tahun + 1)) tahun++;
    const hariKe = jd - jdNowruz(tahun) + 1;
    let bulan = 12;
    while (bulan > 1 && _hsHariSebelumBulan(bulan) >= hariKe) bulan--;
    return { tahun, bulan, tanggal: hariKe - _hsHariSebelumBulan(bulan), hariKe };
}