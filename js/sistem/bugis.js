// =============================================================================
// sistem/bugis.js - kalender Bugis (bilaṅ tauṅ): tahun, bulan, tanggal
//
// Kalender matahari yang terpaku pada kalender Masehi: setiap bulan selalu
// mulai pada tanggal Masehi yang sama.
//
//    1 sarawanai     16 Mei        7 maṅaséttiwi   16 November
//    2 padawaranai   15 Juni       8 maṅalompai    16 Desember
//    3 sujiari       15 Juli       9 nagai         16 Januari
//    4 paciṅkai      14 Agustus   10 palagunai     15 Februari
//    5 pasiyai       14 September 11 bĕsakai       17 Maret
//    6 maṅasirai     15 Oktober   12 jĕttai        16 April
//
// Panjang bulan 30, 30, 30, 31, 31, 32, 30, 31, 30, 30/31, 30, 30 = 365 hari.
// Palagunai berisi 29 Februari, sehingga 31 hari bila tahun Masehi tempat
// Februari itu jatuh adalah tahun kabisat Gregorian.
//
// Angka tahun tidak ada dalam naskah. Di sini dipakai hitungan seperti era
// Saka: tahun Bugis N mulai 1 sarawanai = 16 Mei (N + 78) M, jadi
//   tahun Bugis = tahun Masehi - 78   sejak 16 Mei
//               = tahun Masehi - 79   sebelum 16 Mei.
// Ubah BUGIS_SELISIH_TAHUN untuk memakai titik awal lain (misalnya 1668 bila
// 1 sarawanai tahun 1 = 16 Mei 1669, seperti dalam sebagian kajian falak).
//
// Tanggal Masehi dihitung Gregorian proleptik di semua zaman.
//
// Butuh: inti/tanggal.js (greg2JD, jd2greg, jd2midnight)
// Nama: data/nama-bugis.js (daftar_bulanBugis)
// =============================================================================

const BUGIS_SELISIH_TAHUN = 78;   // 1 sarawanai tahun N = 16 Mei (N + 78) M

// [bulan Masehi, tanggal Masehi] awal setiap bulan Bugis (indeks 1..12)
const BUGIS_AWAL_BULAN = [null,
  [5, 16], [6, 15], [7, 15], [8, 14], [9, 14], [10, 15],
  [11, 16], [12, 16], [1, 16], [2, 15], [3, 17], [4, 16]];

// Tahun Masehi tempat bulan Bugis itu mulai (nagai..jĕttai jatuh di tahun berikutnya)
function _tahunMasehiBulanBugis(tahunBugis, bulanBugis) {
  return tahunBugis + BUGIS_SELISIH_TAHUN + (bulanBugis >= 9 ? 1 : 0);
}

// JD tengah malam untuk tanggal Bugis
function bugis2jd(tanggalBugis, bulanBugis, tahunBugis) {
  const [bln, tgl] = BUGIS_AWAL_BULAN[bulanBugis];
  return greg2JD(_tahunMasehiBulanBugis(tahunBugis, bulanBugis), bln, tgl) + tanggalBugis - 1;
}

function jd2bugis(jd) {
  const j = jd2midnight(jd);
  const g = jd2greg(j, true);
  const sebelumSarawanai = g.month < 5 || (g.month === 5 && g.day < 16);
  const tahunBugis = g.year - BUGIS_SELISIH_TAHUN - (sebelumSarawanai ? 1 : 0);

  let bulanBugis = 12;
  while (bulanBugis > 1 && bugis2jd(1, bulanBugis, tahunBugis) > j) bulanBugis--;

  return {
    tahunBugis,
    bulanBugis,
    tanggalBugis: j - bugis2jd(1, bulanBugis, tahunBugis) + 1,
  };
}

function jd2tanggalBugis(jd) {
  return jd2bugis(jd).tanggalBugis;
}

function jd2bulanBugis(jd) {
  return jd2bugis(jd).bulanBugis;
}

function jd2tahunBugis(jd) {
  return jd2bugis(jd).tahunBugis;
}

// Tahun Bugis panjang (366 hari): palagunai mendapat 29 Februari
function isKabisatBugis(tahunBugis) {
  const t = tahunBugis + BUGIS_SELISIH_TAHUN + 1;
  return (t % 4 === 0 && t % 100 !== 0) || t % 400 === 0;
}

function panjangBulanBugis(bulanBugis, tahunBugis) {
  const awalBerikut = bulanBugis === 12
    ? bugis2jd(1, 1, tahunBugis + 1)
    : bugis2jd(1, bulanBugis + 1, tahunBugis);
  return awalBerikut - bugis2jd(1, bulanBugis, tahunBugis);
}

function panjangTahunBugis(tahunBugis) {
  return bugis2jd(1, 1, tahunBugis + 1) - bugis2jd(1, 1, tahunBugis);
}

function jd2hariAwalBulanBugis(jd) {
  const { bulanBugis, tahunBugis } = jd2bugis(jd);
  return bugis2jd(1, bulanBugis, tahunBugis);
}

function jd2hariAwalTahunBugis(jd) {
  return bugis2jd(1, 1, jd2tahunBugis(jd));
}
