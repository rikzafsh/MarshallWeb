// =============================================================================
// sistem/tenganan.js - kalender Tenganan Pegringsingan (desa Bali Aga,
// Karangasem).
//
// Sumber: Rusjayanthi & Aryani (2014), "Aplikasi Kalender Tenganan
// Pegringsingan Berbasis Web", Jurnal Sistem dan Informatika 9(1), yang
// mengacu pada Yoshimoto & Sugita (1979), Calendar of Tenganan 1900-1910 (Saka).
//   - Angka tahun = tahun Saka; nama sasih kasă … sadă.
//   - Jenis tahun dari sisa tahun ÷ 3: sisa 1 = tahun I, sisa 2 = tahun II,
//     habis = tahun III (sambah muran).
//   - Umur sasih 30 hari, kecuali dĕṣṭă dan sadă: 30 (I), 26 (II), 28 (III);
//     tahun III menyisipkan kapat sep (27 hari) antara kapat dan kalimă.
//     Panjang tahun 360, 352, 383 hari; satu putaran 3 tahun = 1095 hari.
//   - Titik acuan dari gambar 4 makalah itu (Agustus 2014): 1/8/2014 = pang 13
//     kapitu 1936, 4/8/2014 = hud 1 kapitu, 19/8/2014 = pang 1 kawolu. "Pang"
//     dibaca pĕnaṅgal (pang 15 = purnamă, sesuai upacara Purnama 3/8/2014) dan
//     "hud" paṅĕloṅ; sasih dimulai pĕnaṅgal 1. Maka kasă 1936 mulai 21/1/2014.
//     Hasilnya cocok dengan perang pandan (akhir sasih kalimă): 23/6/2022,
//     5/6/2024, 23/6/2025.
//   - DUGAAN: pada sasih yang kurang dari 30 hari, pĕnaṅgal tetap 1-15 dan
//     paṅĕloṅ dipotong (26 hari: paṅĕloṅ 1-11). Makalah tidak menjelaskannya.
//
// Butuh: inti/tanggal.js (jd2midnight)
// Nama: data/nama-bali.js (daftar_sasihTenganan, nomor_sasihTenganan)
// =============================================================================

const TENGANAN_EPOCH_JD = 2456678.5;   // kasă pĕnaṅgal 1 tahun 1936 (tahun I) = 21/1/2014
const TENGANAN_EPOCH_TAHUN = 1936;

// Umur sasih per jenis tahun; indeks 1-13 = daftar_sasihTenganan (5 = kapat sep)
const _TG_UMUR = {
  1: [0, 30, 30, 30, 30, 0, 30, 30, 30, 30, 30, 30, 30, 30],
  2: [0, 30, 30, 30, 30, 0, 30, 30, 30, 30, 30, 30, 26, 26],
  3: [0, 30, 30, 30, 30, 27, 30, 30, 30, 30, 30, 30, 28, 28],
};
const _TG_PANJANG = { 1: 360, 2: 352, 3: 383 };

// Jenis tahun 1-3 (3 = tahun sambah muran)
function jenisTahunTenganan(tahun) {
  const r = ((tahun % 3) + 3) % 3;
  return r === 0 ? 3 : r;
}

// JD awal tahun (kasă pĕnaṅgal 1)
function awalTahunTenganan(tahun) {
  const selisih = tahun - TENGANAN_EPOCH_TAHUN;            // epoch = tahun I
  const putaran = Math.floor(selisih / 3);
  let jd = TENGANAN_EPOCH_JD + putaran * 1095;
  for (let j = 1; j <= selisih - putaran * 3; j++) jd += _TG_PANJANG[j];
  return jd;
}

// Umur sasih (0 bila sasih itu tidak ada pada tahun itu)
function umurSasihTenganan(sasih, tahun) {
  return _TG_UMUR[jenisTahunTenganan(tahun)][sasih];
}

// { tahun, jenisTahun, sasih (1-13), umurSasih, hari (1-30, hari ke- dalam sasih),
//   paro (1 pĕnaṅgal, 2 paṅĕloṅ), tanggal (1-15), keterangan (0, 3 purnamă, 4 tilĕm) }
function jd2tenganan(jd) {
  const t = jd2midnight(jd);
  let tahun = TENGANAN_EPOCH_TAHUN + 3 * Math.floor((t - TENGANAN_EPOCH_JD) / 1095);
  while (awalTahunTenganan(tahun + 1) <= t) tahun++;
  const jenisTahun = jenisTahunTenganan(tahun);
  let sisa = t - awalTahunTenganan(tahun), sasih = 1;
  while (sisa >= _TG_UMUR[jenisTahun][sasih]) { sisa -= _TG_UMUR[jenisTahun][sasih]; sasih++; }
  const umurSasih = _TG_UMUR[jenisTahun][sasih], hari = sisa + 1;
  const paro = hari <= 15 ? 1 : 2, tanggal = paro === 1 ? hari : hari - 15;
  const keterangan = paro === 1 && tanggal === 15 ? 3 : (paro === 2 && tanggal === 15 ? 4 : 0);
  return { tahun, jenisTahun, sasih, umurSasih, hari, paro, tanggal, keterangan };
}

// JD awal sasih yang memuat jd
function jd2awalSasihTenganan(jd) {
  return jd2midnight(jd) - (jd2tenganan(jd).hari - 1);
}