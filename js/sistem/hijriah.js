// =============================================================================
// sistem/hijriah.js - tanggal Hijriah dari tabel KHGT (Kalender Hijriah
// Global Tunggal). Tabel mencakup 26-6-2025 s.d. 10-7-2317; di luar itu
// hasilnya null.
// Butuh: inti/format.js (pad2), inti/tanggal.js (jd2greg), vendor/khgt-browser.js
// =============================================================================

// Hijriah KHGT untuk satu tanggal Gregorian {day, month, year}; null bila tidak ada
function hijriahKhgt(greg) {
    const hasil = KHGT.getKhgtHijriByGregorian(`${greg.year}-${pad2(greg.month)}-${pad2(greg.day)}`);
    return hasil && hasil.hijriKhgt ? hasil.hijriKhgt : null;
}

// Hijriah KHGT untuk sebuah JD; null bila di luar jangkauan atau gagal
function jd2hijriahKhgt(jd) {
    try {
        return hijriahKhgt(jd2greg(jd));
    } catch {
        return null;
    }
}
