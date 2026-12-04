// =============================================================================
// sistem/bugis.js - kalender Bugis: daur 60 hari
//
//   bilaṅ duappulo  20 hari (poṅ … tumpakalé), diulang tiga putaran:
//                   juruwatta, banawa, bisaka  ->  daur 3 × 20 = 60 hari
//   bilaṅ tĕllu     3 hari; namanya bergantung pada putaran
//   bilaṅ ĕppa      4 hari
//   bilaṅ lima      5 hari
//
// Titik acuan: 24 April 1780 (Gregorian) = poṅ juruwatta = hari ke-1 daur 60.
// Pada hari acuan, semua siklus diandaikan berada di nomor 1 (tuoi, mappéaṅṅi,
// dan bilaṅ tĕllu pertama). Karena 4 dan 5 habis membagi 20, bilaṅ ĕppa dan
// bilaṅ lima selalu sejalan dengan bilaṅ duappulo.
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (greg2JD, jd2midnight)
// =============================================================================

const BUGIS_EPOCH_JD = greg2JD(1780, 4, 24);   // JD tengah malam, poṅ juruwatta

// Cara bilaṅ tĕllu berjalan (lihat jd2bugis):
//   "daur"    : berurutan terus sepanjang daur 60 hari (60 = 3 × 20)
//   "putaran" : mulai lagi dari nomor 1 pada awal tiap putaran 20 hari
const BILANG_TELLU_MULAI = "daur";

// Hari ke-berapa dalam daur 60 hari (1..60)
function jd2hariBugis(jd) {
  return modulo(jd2midnight(jd) - BUGIS_EPOCH_JD, 60) + 1;
}

// Semua unsur kalender Bugis untuk satu hari (nomor, bukan nama)
function jd2bugis(jd) {
  const hari = jd2hariBugis(jd);                     // 1..60
  const putaran = Math.floor((hari - 1) / 20) + 1;   // 1..3: juruwatta, banawa, bisaka
  const bilangDuappulo = ((hari - 1) % 20) + 1;      // 1..20
  const urutTellu = BILANG_TELLU_MULAI === "putaran" ? bilangDuappulo : hari;
  return {
    hari,
    putaran,
    bilangDuappulo,
    bilangTellu: ((urutTellu - 1) % 3) + 1,          // 1..3 (nama menurut putaran)
    bilangEppa: ((hari - 1) % 4) + 1,                // 1..4
    bilangLima: ((hari - 1) % 5) + 1,                // 1..5
  };
}

// Nama unsur-unsur kalender Bugis untuk satu hari
function jd2namaBugis(jd) {
  const b = jd2bugis(jd);
  return {
    bilangDuappulo: daftar_bilangDuappulo[b.bilangDuappulo],
    putaran: daftar_putaranBugis[b.putaran],
    bilangTellu: daftar_bilangTellu[b.putaran][b.bilangTellu],
    bilangEppa: daftar_bilangEppa[b.bilangEppa],
    bilangLima: daftar_bilangLima[b.bilangLima],
  };
}

// Kebalikan untuk siklus: JD pertama pada atau sesudah jdMulai yang jatuh pada
// hari ke-`hari` daur 60. Contoh: jdHariBugisBerikutnya(21, jd) = poṅ banawa berikutnya.
function jdHariBugisBerikutnya(hari, jdMulai) {
  const jd = jd2midnight(jdMulai);
  return jd + modulo(hari - jd2hariBugis(jd), 60);
}

// Nomor hari daur 60 dari putaran (1..3) dan bilaṅ duappulo (1..20)
function bugis2hari(putaran, bilangDuappulo) {
  return (putaran - 1) * 20 + bilangDuappulo;
}
