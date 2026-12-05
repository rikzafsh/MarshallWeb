/**
 * rowot-sasak.js
 * Konversi Julian Day (JD) -> Masehi, Hijriah urfi, unsur Kalender Rowot Sasak
 * (tahun windon, hari, pasaran), ngandang rowot (pola 5-15-25), dan mangse/musim.
 *
 * Dasar:
 *  - Awaludin, Astronomi Tradisi (2020)            -> [B]
 *  - Awaludin, Tesis UIN Walisongo (2017)          -> [T]
 *  - Sado, Awaludin, Rivaldi, "Kalender Rowot Sasak" -> [J]
 *
 * Catatan penting (asumsi yang TIDAK dinyatakan eksplisit di sumber):
 *  1. Hijriah default = windon 8 tahun ala Jawa (tahun panjang Ehe, Dal, Jumakhir; [J]),
 *     dijangkarkan ke kurup Asapon: 1 Muharram 1355 H = Selasa Pon, 24 Maret 1936
 *     (= tahun Alip). Nama tahun windon hasilnya cocok dengan [B]: 2015 Ehe, 2016 Jimawal,
 *     2017 Se. Koreksi kurup (1 hari / 120 tahun) diterapkan seperti kalender Jawa;
 *     sumber Sasak tidak membahasnya.
 *  2. Alternatif: tabular 30 tahun, kabisat varian 15 ([B],[T]) atau 16 ("Kuwaiti").
 *  3. Pola 5-15-25 dijangkarkan ke 2016 = 5 Sya'ban 1437 ([B] Tabel 4.3, [T] Tabel 3.10).
 *  4. Umur mangse default = nilai maksimum tabel [B]/[T] (total 360 hari; [T] cat. 78:
 *     "secara umum digunakan 360 hari"). Sisa hari sampai ngandang berikutnya
 *     dimasukkan ke Due Olas.
 *  5. Batas kebalit/ketaun: skema 'buku' (ketaun mulai mangse ke-8, Baluq) atau
 *     'tesis' (ketaun mulai mangse ke-7, Pituq).
 *  6. Wuku/engkel TIDAK dihitung secara default karena sumber tidak memberi titik awal
 *     siklus 210 hari. Isi opsi wukuAnchorJD (JD hari pertama wuku Jayengrana) bila tahu.
 *
 * Penggunaan:
 *   const RS = require('./rowot-sasak.js');
 *   RS.info(2461379.5)                          // JD (tengah malam = .5)
 *   RS.info(RS.gregorianToJD(2026, 12, 5))
 *   RS.ngandangRowot(2027)
 *   node rowot-sasak.js 2026-12-05
 *   node rowot-sasak.js 2461379.5 --hijri=tabular15 --musim=tesis
 */
(function (root) {
  'use strict';

  // ---------- util ----------
  const mod = (a, n) => ((a % n) + n) % n;
  const jdn = (jd) => Math.floor(jd + 0.5); // nomor hari (tengah hari) dari JD

  // ---------- Masehi <-> JD (Meeus; Julian sebelum 15-10-1582) ----------
  function gregorianToJD(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    let B = 0;
    const isGreg = (y > 1582) || (y === 1582 && (m > 10 || (m === 10 && d >= 15)));
    if (isGreg) { const A = Math.floor(y / 100); B = 2 - A + Math.floor(A / 4); }
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function jdToGregorian(jd) {
    const Z = Math.floor(jd + 0.5), F = jd + 0.5 - Z;
    let A = Z;
    if (Z >= 2299161) { const a = Math.floor((Z - 1867216.25) / 36524.25); A = Z + 1 + a - Math.floor(a / 4); }
    const B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C);
    const E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E) + F;
    const month = E < 14 ? E - 1 : E - 13;
    const year = month > 2 ? C - 4716 : C - 4715;
    return { year, month, day: Math.floor(day), fraction: day - Math.floor(day) };
  }

  // ---------- Nama-nama ----------
  const BULAN_HIJRIAH = ['Muharram', "Safar", "Rabi'ul Awal", "Rabi'ul Akhir", 'Jumadil Awal', 'Jumadil Akhir',
    'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'];
  const BULAN_SASAK = ['Bubur Puteq', 'Bubur Beaq', 'Mulud', 'Suwung Penembeq', 'Suwung Penengaq', 'Suwung Penutuq',
    "Mi'rat", 'Rowah', 'Puase', 'Lebaran Nine', 'Lalang', 'Lebaran Mame'];
  const BULAN_MASEHI = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus',
    'September', 'Oktober', 'November', 'Desember'];
  const HARI_SASAK = ['Ahad', 'Senen', 'Selase', 'Rebo', 'Kemis', 'Jumat', 'Sabtu'];
  const HARI_ID = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
  const PASARAN = ['Manis', 'Paing', 'Pon', 'Wage', 'Kliwon']; // Manis = Legi (Jawa)
  const WINDON = ['Alif', 'Ehe', 'Jimawal', 'Se', 'Dal', 'Be', 'Wau', 'Jumakhir'];
  const WUKU = ['Jayengrana', 'Umarmaya', 'Kadimdawu', 'Umarmadi', 'Atas Angin', 'Selandir', 'Sadatsatil',
    'Jagatpati', 'Ismayawati', 'Baktak', 'Bardangin', 'Repatmaja', 'Sekardiu', 'Gagaksui', 'Kobat Sareyat',
    'Gagakwilis', 'Banteng Jamal', 'Betal Jemur', 'Patih Alkas', 'Tamtanus', 'Maktal', 'Sinaksil', 'Bardanas',
    'Nursiwan', 'Guritwesi', 'Datu Pandite', 'Rengganis', 'Kalisahak', 'Dewi Kuraisin', 'Munigarim'];
  const ENGKEL = ['Wong (orang)', 'Sato (binatang)', 'Mine (ikan)', 'Paksi (burung)', 'Taru (pohon)', 'Buku (ruas)'];

  const MANGSE = [
    { nama: 'Saq', umur: [40, 41], tanda: 'Ngandang Rowot: kemunculan Rowot (Pleiades)' },
    { nama: 'Due', umur: [23, 24], tanda: 'Kembang boroq / kembang komaq' },
    { nama: 'Telu', umur: [24, 24], tanda: 'Adal minyak (embun perusak tanaman)' },
    { nama: 'Empat', umur: [25, 25], tanda: 'Kembang randu & boroq, guntur kapat' },
    { nama: 'Lime', umur: [35, 35], tanda: 'Taeq aik kayuk (mata air surut)' },
    { nama: 'Enem', umur: [33, 33], tanda: 'Romot bageq & tumbuq (matahari tegak lurus)' },
    { nama: 'Pituq', umur: [41, 41], tanda: 'Ngempok waras (bambu pecah), tembeoq' },
    { nama: 'Baluq', umur: [26, 26], tanda: 'Tiwoq rembaong, hujan permulaan cukup' },
    { nama: 'Siwaq', umur: [24, 24], tanda: 'Tiwoq tengkong (jamur)' },
    { nama: 'Sepulu', umur: [24, 24], tanda: 'Nyale tunggak' },
    { nama: 'Solas', umur: [23, 23], tanda: 'Nyale poto (tgl 20 bulan solas)' },
    { nama: 'Due Olas', umur: [40, 40], tanda: 'Tenggale (Orion) tampak tanpa Rowot; bulan suwung' },
  ];

  // ---------- Hijriah: windon 8 tahun (Jawa, kurup) ----------
  const WINDON_ANCHOR_H = 1355;          // 1 Muharram 1355 = 24 Mar 1936 (Alip, Selasa Pon)
  const WINDON_ANCHOR_JDN = 2428252;
  const WINDON_LEN = [354, 355, 354, 354, 355, 354, 354, 355];
  const WINDON_PREFIX = [0, 354, 709, 1063, 1417, 1772, 2126, 2480]; // satu windu = 2835 hari
  const KURUP_DAYS = 15 * 2835 - 1;     // 120 tahun = 42524 hari

  const windon = {
    yearLength(H) {
      const y = H - WINDON_ANCHOR_H;
      let len = WINDON_LEN[mod(y, 8)];
      if (mod(y, 120) === 119) len = 354; // tahun terakhir kurup dipendekkan
      return len;
    },
    yearStartJDN(H) {
      const y = H - WINDON_ANCHOR_H;
      const k = Math.floor(y / 120), r = y - 120 * k;
      const w = Math.floor(r / 8), s = r - 8 * w;
      return WINDON_ANCHOR_JDN + k * KURUP_DAYS + w * 2835 + WINDON_PREFIX[s];
    },
  };

  // ---------- Hijriah: tabular 30 tahun ----------
  function makeTabular(leapYears) {
    const set = new Set(leapYears);
    const prefix = [0];
    for (let i = 1; i <= 30; i++) prefix.push(prefix[i - 1] + (set.has(i) ? 355 : 354));
    const EPOCH_JDN = 1948440; // 1 Muharram 1 H = Jumat 16 Juli 622 (Julian), epoch sipil
    return {
      yearLength(H) { return set.has(mod(H - 1, 30) + 1) ? 355 : 354; },
      yearStartJDN(H) {
        const y = H - 1, c = Math.floor(y / 30), r = y - 30 * c;
        return EPOCH_JDN + c * prefix[30] + prefix[r];
      },
    };
  }
  const SYSTEMS = {
    windon,
    tabular15: makeTabular([2, 5, 7, 10, 13, 15, 18, 21, 24, 26, 29]),
    tabular16: makeTabular([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]), // "Kuwaiti"
  };

  function monthLength(sys, H, m) { // m = 1..12
    if (m % 2 === 1) return 30;
    if (m === 12) return sys.yearLength(H) === 355 ? 30 : 29;
    return 29;
  }

  function hijriToJDN(H, m, d, system = 'windon') {
    const sys = SYSTEMS[system];
    if (!sys) throw new Error('Sistem hijriah tidak dikenal: ' + system);
    let n = sys.yearStartJDN(H);
    for (let i = 1; i < m; i++) n += monthLength(sys, H, i);
    return n + d - 1;
  }
  const hijriToJD = (H, m, d, system) => hijriToJDN(H, m, d, system) - 0.5;

  function jdToHijri(jd, system = 'windon') {
    const sys = SYSTEMS[system];
    if (!sys) throw new Error('Sistem hijriah tidak dikenal: ' + system);
    const n = jdn(jd);
    let H = Math.floor((n - 1948440) / 354.367) + 1;
    while (sys.yearStartJDN(H) > n) H--;
    while (sys.yearStartJDN(H + 1) <= n) H++;
    let rem = n - sys.yearStartJDN(H), m = 1;
    while (rem >= monthLength(sys, H, m)) { rem -= monthLength(sys, H, m); m++; }
    return { year: H, month: m, day: rem + 1 };
  }

  // ---------- Hari, pasaran, windon, wuku ----------
  const weekday = (jd) => mod(jdn(jd) + 1, 7);   // 0 = Ahad
  const pasaran = (jd) => mod(jdn(jd), 5);       // 0 = Manis (17-08-1945 = Jumat Manis/Legi)
  const windonIndex = (H) => mod(H - WINDON_ANCHOR_H, 8);

  function wuku(jd, anchorJD) {
    if (anchorJD == null) return null;
    const k = mod(jdn(jd) - jdn(anchorJD), 210);
    const w = Math.floor(k / 7);
    return { index: w + 1, nama: WUKU[w], hariKe: (k % 7) + 1, engkel: ENGKEL[w % 6] };
  }

  // ---------- Ngandang rowot: pola 5-15-25 ----------
  const POLA = [5, 15, 25];
  const BASE_YEAR = 2016, BASE_MONTH_INDEX = 1437 * 12 + 7; // 5 Sya'ban 1437 (bulan ke-8 -> indeks 7)

  /** Ngandang rowot untuk tahun Masehi Y menurut pola tradisi. */
  function ngandangRowot(Y, system = 'windon') {
    const n = Y - BASE_YEAR;
    const tgl = POLA[mod(n, 3)];
    const mi = BASE_MONTH_INDEX + 12 * n + Math.floor(n / 3);
    const H = Math.floor(mi / 12), m = mod(mi, 12) + 1;
    const jd = hijriToJD(H, m, tgl, system);
    const g = jdToGregorian(jd);
    const warn = [];
    if (g.month !== 5) warn.push(`Hasil pola jatuh di ${BULAN_MASEHI[g.month - 1]}, bukan Mei: pola 5-15-25 bergeser ±1 hari/tahun terhadap Masehi.`);
    if (g.year !== Y) warn.push('Tahun Masehi hasil berbeda dari tahun yang diminta.');
    return {
      tahunMasehi: Y, pola: tgl, jd,
      hijriah: { year: H, month: m, day: tgl, bulan: BULAN_HIJRIAH[m - 1], bulanSasak: BULAN_SASAK[m - 1] },
      masehi: g, tahunWindon: WINDON[windonIndex(H)], hari: HARI_SASAK[weekday(jd)], warnings: warn,
    };
  }

  // ---------- Mangse ----------
  function mangseFor(jd, opts = {}) {
    const system = opts.hijri || 'windon';
    const skema = opts.musim || 'buku';
    const pakai = opts.umur || 'max'; // 'max' (total 360) atau 'min' (total 358)
    const umur = MANGSE.map((x) => (pakai === 'min' ? x.umur[0] : x.umur[1]));
    const n = jdn(jd);
    let Y = jdToGregorian(jd).year;
    let start = opts.awalMusimJD != null ? jdn(opts.awalMusimJD) : jdn(ngandangRowot(Y, system).jd);
    if (opts.awalMusimJD == null && n < start) { Y -= 1; start = jdn(ngandangRowot(Y, system).jd); }
    const next = jdn(ngandangRowot(Y + 1, system).jd);
    let k = n - start, i = 0;
    while (i < 11 && k >= umur[i]) { k -= umur[i]; i++; }
    const batasKetaun = skema === 'tesis' ? 6 : 7; // indeks 0-based: Pituq=6, Baluq=7
    const musim = i < batasKetaun ? 'Kebalit (kemarau)' : 'Ketaun (penghujan)';
    const hariKe = k + 1;
    const res = {
      ke: i + 1, nama: MANGSE[i].nama, hariKe, umurTabel: MANGSE[i].umur, tanda: MANGSE[i].tanda, musim,
      skemaMusim: skema, awalSiklusJD: start - 0.5, ngandangBerikutJD: next - 0.5,
      panjangSiklus: next - start, notes: [],
    };
    if (i === 11 && hariKe > umur[11]) res.notes.push(`Hari ke-${hariKe} melebihi umur tabel Due Olas (${umur[11]}); sisa hari menuju ngandang berikutnya.`);
    return res;
  }

  // ---------- Ringkasan lengkap ----------
  function info(jd, opts = {}) {
    const system = opts.hijri || 'windon';
    const g = jdToGregorian(jd);
    const h = jdToHijri(jd, system);
    const wd = weekday(jd), ps = pasaran(jd);
    const out = {
      jd,
      masehi: { ...g, teks: `${g.day} ${BULAN_MASEHI[g.month - 1]} ${g.year}` },
      hijriah: { ...h, sistem: system, bulan: BULAN_HIJRIAH[h.month - 1], teks: `${h.day} ${BULAN_HIJRIAH[h.month - 1]} ${h.year} H` },
      rowot: {
        tanggal: h.day, bulanSasak: BULAN_SASAK[h.month - 1],
        tahunWindon: WINDON[windonIndex(h.year)], windonKe: windonIndex(h.year) + 1,
        hari: HARI_SASAK[wd], hariID: HARI_ID[wd], pasaran: PASARAN[ps],
        teks: `${HARI_SASAK[wd]} ${PASARAN[ps]}, ${h.day} ${BULAN_SASAK[h.month - 1]} (tahun Hijriah ${WINDON[windonIndex(h.year)]})`,
      },
      wuku: wuku(jd, opts.wukuAnchorJD),
      mangse: mangseFor(jd, opts),
      warnings: [],
    };
    const y = h.year;
    if (system === 'windon' && (y < 1235 || y > 1594)) out.warnings.push('Windon dengan koreksi kurup hanya teruji untuk 1235–1594 H (kurup Aboge s.d. Anenhing).');
    if (!opts.wukuAnchorJD) out.warnings.push('Wuku/engkel tidak dihitung: sumber tidak memberi titik awal siklus 210 hari (isi opsi wukuAnchorJD).');
    const ng = ngandangRowot(jdToGregorian(out.mangse.awalSiklusJD).year, system);
    out.mangse.ngandangTahunIni = ng;
    // Tahun Rowot = siklus ngandang ke ngandang; dinamai menurut windon tahun Hijriah tempat
    // ngandang jatuh (cocok dengan label kalender cetak, mis. "2016/1437-1438 H" = Jimawal).
    out.rowot.tahunRowot = ng.tahunWindon;
    out.rowot.tahunRowotMasehi = ng.masehi.year;
    return out;
  }

  const api = {
    gregorianToJD, jdToGregorian, hijriToJD, hijriToJDN, jdToHijri,
    weekday, pasaran, wuku, ngandangRowot, mangseFor, info,
    NAMES: { BULAN_HIJRIAH, BULAN_SASAK, HARI_SASAK, PASARAN, WINDON, WUKU, ENGKEL, MANGSE },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RowotSasak = api;

  // ---------- CLI ----------
  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    const args = process.argv.slice(2);
    const opts = {};
    let input = null;
    for (const a of args) {
      if (a.startsWith('--hijri=')) opts.hijri = a.slice(8);
      else if (a.startsWith('--musim=')) opts.musim = a.slice(8);
      else if (a.startsWith('--umur=')) opts.umur = a.slice(7);
      else if (a.startsWith('--wuku=')) opts.wukuAnchorJD = Number(a.slice(7));
      else input = a;
    }
    let jd;
    if (!input) { const t = new Date(); jd = gregorianToJD(t.getFullYear(), t.getMonth() + 1, t.getDate()); }
    else if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(input)) { const [y, m, d] = input.split('-').map(Number); jd = gregorianToJD(y, m, d); }
    else jd = Number(input);
    const r = info(jd, opts);
    const n = r.mangse.ngandangTahunIni;
    console.log(`JD ${r.jd}`);
    console.log(`Masehi   : ${r.rowot.hariID}, ${r.masehi.teks}`);
    console.log(`Hijriah  : ${r.hijriah.teks} [${r.hijriah.sistem}]`);
    console.log(`Rowot    : ${r.rowot.teks}`);
    console.log(`Th. Rowot: ${r.rowot.tahunRowot} (siklus ngandang ${r.rowot.tahunRowotMasehi})`);
    if (r.wuku) console.log(`Wuku     : ${r.wuku.nama} (hari ke-${r.wuku.hariKe}), engkel ${r.wuku.engkel}`);
    console.log(`Ngandang : ${n.hijriah.day} ${n.hijriah.bulan} ${n.hijriah.year} H = ${n.masehi.day} ${BULAN_MASEHI[n.masehi.month - 1]} ${n.masehi.year} (pola ${n.pola})`);
    console.log(`Mangse   : ${r.mangse.ke}. ${r.mangse.nama}, hari ke-${r.mangse.hariKe} — ${r.mangse.musim} [skema ${r.mangse.skemaMusim}]`);
    console.log(`Tanda    : ${r.mangse.tanda}`);
    [...r.warnings, ...n.warnings, ...r.mangse.notes].forEach((w) => console.log('Catatan  : ' + w));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);