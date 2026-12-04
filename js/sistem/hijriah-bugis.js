// =============================================================================
// sistem/hijriah-bugis.js - kalender Hijriah Bugis (sipariyama)
//
// Tahun memakai angka tahun Hijriah. Susunannya seperti kalender Jawa
// Mataraman (aritmetis, bukan rukyat):
//   bulan    30 dan 29 hari berselang-seling; bulan ke-12 30 hari pada tahun panjang
//   windu    8 tahun = 2835 hari; tahun panjang (355 hari) pada tahun ke-2, 5, 7
//            (ha, dalen riolo, wawu), bukan 2, 5, 8 seperti kalender Jawa
//   taqwīm   120 tahun = 15 windu kurang 1 hari: pada windu terakhir taqwīm,
//            wawu hanya 354 hari
//   ambal    18 taqwīm + 1 hari: taqwīm terakhir ambal tidak dikurangi
//
// Nama tahun (sipariyama, daur 8): nomor = (tahun Hijriah - 2) mod 8, sisa 0 =
// tahun ke-8. Dengan selisih 512 tahun dari tahun Jawa (512 habis dibagi 8),
// nama tahunnya sejajar: alépu' = alip, ha = éhé, …, dalen rimonri = jimakir.
//
// Taqwīm dinamai menurut hari 1 muharraṅ tahun alépu' (sama untuk semua
// windu dalam satu taqwīm): sĕlasa ṡalāṡiyyaḧ, rabaṅ arbaʿiyyaḧ, kammisi
// ḵamsiyyaḧ (daftar_taqwimHijriahBugis).
//
// Pergantian taqwīm belum diketahui dari sumber Bugis. Untuk sementara
// disamakan dengan kurup kalender Jawa Mataraman: taqwīm mulai pada tahun
// Jawa 427 + 120k, yaitu tahun Hijriah -85 + 120k (… 1235, 1355, 1475 …), dan
// hari-harinya berimpit dengan kalender Jawa kecuali pada tahun ke-7 dan ke-8
// windu (selisih paling banyak 1 hari).
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (jd2midnight, jd2hariPekan)
// Nama: data/nama-bugis.js (daftar_tahunSipariyama, daftar_bulanHijriahBugis,
//       daftar_taqwimHijriahBugis)
// =============================================================================

const HB_EPOCH_JD = 1917962.5;    // JD sehari sebelum 1 muharraṅ -85 (= 1 Sura 427 J)
const HB_TAHUN_AWAL = -85;        // tahun pertama sebuah ambal (awal taqwīm)
const HB_TAHUN_AMBAL = 2160;
const HB_HARI_AMBAL = 765433;
const HB_HARI_TAQWIM = 42524;
const HB_HARI_WINDU = 2835;
const HB_TAQWIM_PER_AMBAL = HB_TAHUN_AMBAL / 120;   // 18

// Hari pertama tiap tahun dalam windu (D = 0..7); tahun panjang ke-2, 5, 7.
// Windu pendek (terakhir dalam taqwīm): wawu 354 hari, tahun ke-8 mulai sehari lebih awal.
const _HB_AWAL_TAHUN = [0, 354, 709, 1063, 1417, 1772, 2126, 2481];
const _hbAwalTahunDalamWindu = (D, winduPendek) => _HB_AWAL_TAHUN[D] - (winduPendek && D === 7 ? 1 : 0);
const _hbAwalBulanDalamTahun = E => Math.round(E * 29.5);

// Apakah windu C (0..14) dalam taqwīm B (0..17) kekurangan satu hari
const _hbWinduPendek = (B, C) => C === 14 && B < HB_TAQWIM_PER_AMBAL - 1;

function _hbPecahTahun(tahun) {
  const t = tahun - HB_TAHUN_AWAL;
  const A = Math.floor(t / HB_TAHUN_AMBAL);
  const B = Math.floor((t - A * HB_TAHUN_AMBAL) / 120);
  const C = Math.floor((t - A * HB_TAHUN_AMBAL - B * 120) / 8);
  const D = t - A * HB_TAHUN_AMBAL - B * 120 - C * 8;
  return { A, B, C, D };
}

// JD tengah malam untuk tanggal Hijriah Bugis
function hijriahBugis2jd(tanggal, bulan, tahun) {
  const { A, B, C, D } = _hbPecahTahun(tahun);
  return HB_EPOCH_JD
       + A * HB_HARI_AMBAL
       + B * HB_HARI_TAQWIM
       + C * HB_HARI_WINDU
       + _hbAwalTahunDalamWindu(D, _hbWinduPendek(B, C))
       + _hbAwalBulanDalamTahun(bulan - 1)
       + tanggal;
}

function jd2hijriahBugis(jd) {
  const n = jd2midnight(jd) - (HB_EPOCH_JD + 1);   // 0 = 1 muharraṅ -85

  const A = Math.floor(n / HB_HARI_AMBAL);
  let sisa = n - A * HB_HARI_AMBAL;

  // hari tambahan di ujung ambal masuk ke taqwīm terakhir
  const B = Math.min(Math.floor(sisa / HB_HARI_TAQWIM), HB_TAQWIM_PER_AMBAL - 1);
  sisa -= B * HB_HARI_TAQWIM;

  const C = Math.min(Math.floor(sisa / HB_HARI_WINDU), 14);
  sisa -= C * HB_HARI_WINDU;

  const pendek = _hbWinduPendek(B, C);
  let D = 7;
  while (D > 0 && _hbAwalTahunDalamWindu(D, pendek) > sisa) D--;
  sisa -= _hbAwalTahunDalamWindu(D, pendek);

  let E = 11;
  while (E > 0 && _hbAwalBulanDalamTahun(E) > sisa) E--;
  sisa -= _hbAwalBulanDalamTahun(E);

  return {
    tahunHijriahBugis: HB_TAHUN_AWAL + A * HB_TAHUN_AMBAL + B * 120 + C * 8 + D,
    bulanHijriahBugis: E + 1,
    tanggalHijriahBugis: sisa + 1,
  };
}

function jd2tanggalHijriahBugis(jd) {
  return jd2hijriahBugis(jd).tanggalHijriahBugis;
}

function jd2bulanHijriahBugis(jd) {
  return jd2hijriahBugis(jd).bulanHijriahBugis;
}

function jd2tahunHijriahBugis(jd) {
  return jd2hijriahBugis(jd).tahunHijriahBugis;
}

// Nomor tahun sipariyama (1..8): (tahun - 2) mod 8, sisa 0 = 8
function tahunHijriahBugis2sipariyama(tahun) {
  return modulo(tahun - 3, 8) + 1;
}

function jd2sipariyama(jd) {
  return tahunHijriahBugis2sipariyama(jd2tahunHijriahBugis(jd));
}

function panjangTahunHijriahBugis(tahun) {
  return hijriahBugis2jd(1, 1, tahun + 1) - hijriahBugis2jd(1, 1, tahun);
}

function panjangBulanHijriahBugis(bulan, tahun) {
  const awalBerikut = bulan === 12 ? hijriahBugis2jd(1, 1, tahun + 1) : hijriahBugis2jd(1, bulan + 1, tahun);
  return awalBerikut - hijriahBugis2jd(1, bulan, tahun);
}

// Tahun pertama taqwīm tempat tahun itu berada
function tahunHijriahBugis2awalTaqwim(tahun) {
  return HB_TAHUN_AWAL + Math.floor((tahun - HB_TAHUN_AWAL) / 120) * 120;
}

function jd2hariAwalTahunHijriahBugis(jd) {
  return hijriahBugis2jd(1, 1, jd2tahunHijriahBugis(jd));
}

function jd2hariAwalTaqwimHijriahBugis(jd) {
  return hijriahBugis2jd(1, 1, tahunHijriahBugis2awalTaqwim(jd2tahunHijriahBugis(jd)));
}

// Taqwīm tempat tahun itu berada, sebagai nomor hari sepekan (1 = aha' … 7 = sattu)
// dari 1 muharraṅ tahun alépu'-nya; nama: daftar_taqwimHijriahBugis
function tahunHijriahBugis2taqwim(tahun) {
  return jd2hariPekan(hijriahBugis2jd(1, 1, tahunHijriahBugis2awalTaqwim(tahun))) + 1;
}

function jd2taqwimHijriahBugis(jd) {
  return tahunHijriahBugis2taqwim(jd2tahunHijriahBugis(jd));
}
