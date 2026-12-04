// =============================================================================
// sistem/bilang-bugis.js - siklus hari Bugis (bilaṅ), daur 60 hari
//
// Seperti pawukon di sistem/pawukon.js: satu nomor dasar untuk daur 60 hari
// (nb, "nomor bilaṅ"), lalu setiap siklus dihitung sendiri dari nomor itu.
//
//   nb               1..60   nomor hari dalam daur
//   putaranBilang    1..3    juruwatta, banawa, bisaka (masing-masing 20 hari)
//   bilangDuappulo   1..20   poṅ … tumpakalé
//   bilangTellu      1..3    mulai lagi dari 1 setiap poṅ; namanya menurut putaran
//   bilangAsera      1..9    mulai lagi dari 1 setiap poṅ; namanya menurut putaran
//   bilangEppa       1..4    tuoi, matéi, ĕṅkai, dé'i
//   bilangLima       1..5    mappéaṅṅi, palai, rialai, tĕttudaṅṅi, masara ininnawa
//
// Titik acuan: 24 April 1780 (Gregorian) = poṅ juruwatta = nb 1; pada hari itu
// semua siklus berada di nomor 1. Karena 4 dan 5 habis membagi 20, bilaṅ ĕppa
// dan bilaṅ lima selalu sejalan dengan bilaṅ duappulo.
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (greg2JD, jd2midnight)
// Nama: data/nama-bugis.js
// =============================================================================

const BILANG_EPOCH_JD = greg2JD(1780, 4, 24);   // JD tengah malam, poṅ juruwatta (nb 1)

// Nomor bilaṅ (1..60) untuk sebuah JD
function jd2nb(jd) {
  return modulo(jd2midnight(jd) - BILANG_EPOCH_JD, 60) + 1;
}

// --- dari nomor bilaṅ -------------------------------------------------------
function nb2putaranBilang(nb) {
  return Math.floor((nb - 1) / 20) + 1;
}
function nb2bilangDuappulo(nb) {
  return ((nb - 1) % 20) + 1;
}
// Siklus n hari yang tidak habis dalam 20 hari: kembali ke 1 pada setiap poṅ
function _bilangSetiapPong(nb, n) {
  return ((nb2bilangDuappulo(nb) - 1) % n) + 1;
}
function nb2bilangTellu(nb) {
  return _bilangSetiapPong(nb, 3);   // ... tumpakalé = 2
}
function nb2bilangAsera(nb) {
  return _bilangSetiapPong(nb, 9);   // ... tumpakalé = 2
}
function nb2bilangEppa(nb) {
  return ((nb - 1) % 4) + 1;
}
function nb2bilangLima(nb) {
  return ((nb - 1) % 5) + 1;
}

// --- dari JD ----------------------------------------------------------------
function jd2putaranBilang(jd) { return nb2putaranBilang(jd2nb(jd)); }
function jd2bilangDuappulo(jd) { return nb2bilangDuappulo(jd2nb(jd)); }
function jd2bilangTellu(jd)    { return nb2bilangTellu(jd2nb(jd)); }
function jd2bilangAsera(jd)    { return nb2bilangAsera(jd2nb(jd)); }
function jd2bilangEppa(jd)     { return nb2bilangEppa(jd2nb(jd)); }
function jd2bilangLima(jd)     { return nb2bilangLima(jd2nb(jd)); }

// Nama bilaṅ tĕllu dan bilaṅ aséra bergantung pada putaran, jadi disediakan pembantu khusus
function nb2namaBilangTellu(nb) {
  return daftar_bilangTellu[nb2putaranBilang(nb)][nb2bilangTellu(nb)];
}
function nb2namaBilangAsera(nb) {
  return daftar_bilangAsera[nb2putaranBilang(nb)][nb2bilangAsera(nb)];
}

// --- kebalikan --------------------------------------------------------------
// Nomor bilaṅ dari putaran (1..3) dan bilaṅ duappulo (1..20)
function putaranBilang2nb(putaran, bilangDuappulo) {
  return (putaran - 1) * 20 + bilangDuappulo;
}

// JD pertama pada atau sesudah jdMulai yang jatuh pada nomor bilaṅ `nb`
// Contoh: jdNbBerikutnya(21, jd) = poṅ banawa berikutnya.
function jdNbBerikutnya(nb, jdMulai) {
  const jd = jd2midnight(jdMulai);
  return jd + modulo(nb - jd2nb(jd), 60);
}
