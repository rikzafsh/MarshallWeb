// =============================================================================
// sistem/sasak.js - kalender Rowot Sasak: tanggal Hijriah Sasak (windon),
// ngandaṅ rowot (pola 5-15-25), dan mangsĕ (kĕbalit/kĕtaun)
//
// Tanggal: susunan kalender Jawa Mataraman (windu 8 tahun, tahun panjang éhé,
// dal, jumahir, kurup 120 tahun) dengan angka tahun Hijriah:
//   tahun Sasak = tahun Jawa - 512   (1 Muharam 1355 = 1 Sura 1867 = 24-3-1936,
//   alif, kurup Asapon). Nama tahun windon sama dengan nomor tahun Jawa.
//
// Ngandaṅ rowot (terbitnya rowot/Pleiades, awal tahun mangsĕ): tanggal 5, 15,
// 25 bergiliran tiap tahun Masehi, dijangkarkan ke 2016 = 5 Sya'ban 1437; tiap 3
// tahun bulannya maju satu. Pola ini mundur ±1 hari per tahun terhadap Masehi,
// sehingga hanya jatuh di bulan Mei sekitar 1999-2027; di luar itu hasilnya
// ditandai (sesuaiPola = false).
//
// Mangsĕ: 12 mangsĕ dihitung dari ngandaṅ dengan umur tabel; sisa hari sampai
// ngandaṅ berikutnya masuk duĕ olas. Kĕtaun (penghujan) mulai mangsĕ ke-8
// (skema buku) atau ke-7 (skema tesis).
//
// Sumber: Awaludin, Astronomi Tradisi (2020); Awaludin, tesis UIN Walisongo
// (2017); Sado, Awaludin, Rivaldi, "Kalender Rowot Sasak". Rumus diadaptasi dari
// rowot-sasak.js (tests/rujukan/), yang dipakai sebagai pembanding uji.
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (jd2greg, jd2midnight),
//        sistem/jawa.js (jawa2jd, jd2jawa, tahunJawa2noTahunJawa)
// Nama: data/nama-sasak.js
// =============================================================================

const SASAK_SELISIH_JAWA = 512;   // tahun Jawa - tahun Hijriah Sasak

// ---- Tanggal ----

function sasak2jd(tanggal, bulan, tahun) {
  return jawa2jd(tanggal, bulan, tahun + SASAK_SELISIH_JAWA);
}

function jd2sasak(jd) {
  const { tanggalJawa, bulanJawa, tahunJawa } = jd2jawa(jd);
  return { tanggalSasak: tanggalJawa, bulanSasak: bulanJawa, tahunSasak: tahunJawa - SASAK_SELISIH_JAWA };
}

function jd2tanggalSasak(jd) {
  return jd2sasak(jd).tanggalSasak;
}

function jd2bulanSasak(jd) {
  return jd2sasak(jd).bulanSasak;
}

function jd2tahunSasak(jd) {
  return jd2sasak(jd).tahunSasak;
}

// Nomor tahun windon (1 alif … 8 jumahir)
function tahunSasak2windon(tahun) {
  return tahunJawa2noTahunJawa(tahun + SASAK_SELISIH_JAWA);
}

function panjangTahunSasak(tahun) {
  return sasak2jd(1, 1, tahun + 1) - sasak2jd(1, 1, tahun);
}

function panjangBulanSasak(bulan, tahun) {
  const awalBerikut = bulan === 12 ? sasak2jd(1, 1, tahun + 1) : sasak2jd(1, bulan + 1, tahun);
  return awalBerikut - sasak2jd(1, bulan, tahun);
}

// ---- Ngandaṅ rowot ----

const SASAK_POLA_NGANDANG = [5, 15, 25];
const SASAK_NGANDANG_ACUAN = { tahunMasehi: 2016, urutanBulan: 1437 * 12 + 7 };   // 5 Sya'ban 1437

// Ngandaṅ rowot tahun Masehi itu:
//   { jd, tanggalSasak (5/15/25), bulanSasak, tahunSasak, sesuaiPola }
// sesuaiPola = jatuh di bulan Mei tahun itu (jangkauan berlakunya pola)
function tahunMasehi2ngandangRowot(tahun) {
  const n = tahun - SASAK_NGANDANG_ACUAN.tahunMasehi;
  const tanggal = SASAK_POLA_NGANDANG[modulo(n, 3)];
  const urutan = SASAK_NGANDANG_ACUAN.urutanBulan + 12 * n + Math.floor(n / 3);
  const tahunSasak = Math.floor(urutan / 12);
  const bulanSasak = modulo(urutan, 12) + 1;
  const jd = sasak2jd(tanggal, bulanSasak, tahunSasak);
  const g = jd2greg(jd);
  return { jd, tanggalSasak: tanggal, bulanSasak, tahunSasak, sesuaiPola: g.month === 5 && g.year === tahun };
}

// ---- Mangsĕ ----

// Umur mangsĕ 1-12 (indeks = nomor): nilai terbesar (jumlah 360) dan terkecil (358)
const umur_mangseSasak = [0, 41, 24, 24, 25, 35, 33, 41, 26, 24, 24, 23, 40];
const umur_mangseSasakMin = [0, 40, 23, 24, 25, 35, 33, 41, 26, 24, 24, 23, 40];
// Mangsĕ pertama musim kĕtaun menurut skema
const SASAK_KETAUN_MULAI = { buku: 8, tesis: 7 };

// Mangsĕ tempat JD itu berada:
//   { mangse (1-12), hariMangse, musim (1 kĕbalit, 2 kĕtaun), tahunRowot (tahun
//     Masehi ngandaṅ), ngandang (hasil tahunMasehi2ngandangRowot), jdNgandangBerikut }
//   opsi: skema "buku" | "tesis", umur "max" | "min"
function jd2mangseSasak(jd, { skema = "buku", umur = "max" } = {}) {
  const j = jd2midnight(jd);
  const umurMangse = umur === "min" ? umur_mangseSasakMin : umur_mangseSasak;

  // ngandaṅ terakhir sebelum atau pada hari itu
  let tahunRowot = jd2greg(j).year;
  let ngandang = tahunMasehi2ngandangRowot(tahunRowot);
  while (ngandang.jd > j) ngandang = tahunMasehi2ngandangRowot(--tahunRowot);
  let berikut = tahunMasehi2ngandangRowot(tahunRowot + 1);
  while (berikut.jd <= j) {
    ngandang = berikut;
    berikut = tahunMasehi2ngandangRowot(++tahunRowot + 1);
  }

  let sisa = j - ngandang.jd, mangse = 1;
  while (mangse < 12 && sisa >= umurMangse[mangse]) sisa -= umurMangse[mangse++];

  return {
    mangse,
    hariMangse: sisa + 1,
    musim: mangse >= SASAK_KETAUN_MULAI[skema] ? 2 : 1,
    tahunRowot,
    ngandang,
    jdNgandangBerikut: berikut.jd,
  };
}