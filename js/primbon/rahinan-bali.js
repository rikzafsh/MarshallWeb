// =============================================================================
// primbon/rahinan-bali.js - rahinan (hari raya dan hari suci) Bali
//
// Diadaptasi dari balinese-date-js-lib v0.4.3 (BalineseDateUtil.getRahinan),
// Copyright 2018 Ida Bagus Putu Peradnya Dinata, Apache License 2.0. Perubahan:
// berbasis JD dan nomor dari sistem/pawukon.js dan sistem/saka-bali.js.
//
// Butuh: inti/tanggal.js (jd2midnight), sistem/pawukon.js (jd2wuku, jd2w3, jd2w5, jd2w7),
//        sistem/saka-bali.js (jd2sakaBali)
// Nama: data/nama-bali.js (daftar_rahinanBali)
// =============================================================================

// Rahinan menurut wuku dan saptawara: { wuku: { w7: nomor rahinan } }
// (saptawara 1 rĕdité … 7 saniscară)
const _RAHINAN_WUKU = {
   1: { 1: 22, 2: 1, 3: 2, 4: 3 },              // sintă: bañu pinaruh, somă ribĕk, sabuh ĕmas, pagĕr wĕsi
   2: { 7: 4 },                                 // landĕp: tumpĕk landĕp
   7: { 7: 5 },                                 // warigă: tumpĕk uduh
  10: { 5: 6, 6: 7 },                           // suṅsaṅ: sugihan jawă, sugihan bali
  11: { 1: 8, 2: 9, 3: 10, 4: 11, 5: 12, 7: 13 }, // duṅulan: rangkaian galuṅan
  12: { 1: 14, 2: 15, 6: 16, 7: 17 },          // kuniṅan: rangkaian kuniṅan
  16: { 4: 18 },                                // pahaṅ: pĕgat uwakan
  22: { 7: 19 },                                // uyé: tumpĕk kandaṅ
  27: { 7: 20 },                                // wayaṅ: tumpĕk wayaṅ
  30: { 7: 21 },                                // watugunuṅ: saraswati
};

// Daftar nomor rahinan (lihat daftar_rahinanBali) pada hari itu, berurutan
function jd2rahinanBali(jd) {
  const j = jd2midnight(jd);
  const w3 = jd2w3(j), w5 = jd2w5(j), w7 = jd2w7(j);
  const hasil = [];

  if (w3 === 3 && w5 === 5) hasil.push(29);                 // kajĕṅ kliwon
  if (w7 === 3 && w5 === 5) hasil.push(28);                 // aṅgară kasih
  else if (w7 === 4 && w5 === 4) hasil.push(27);            // budă cĕmĕṅ

  const menurutWuku = _RAHINAN_WUKU[jd2wuku(j)]?.[w7];
  if (menurutWuku) hasil.push(menurutWuku);

  const kini = jd2sakaBali(j);
  const besok = jd2sakaBali(j + 1);
  const kemarin = jd2sakaBali(j - 1);
  const lusaLalu = jd2sakaBali(j - 2);
  if (besok.sasih === 7 && besok.sisipan === 0 && besok.keteranganTanggal === 4) hasil.push(23);  // siwă ratri
  else if (kini.tahunSaka < besok.tahunSaka) hasil.push(24);                                       // tawur aguṅ kasaṅă
  else if (kemarin.tahunSaka < kini.tahunSaka) hasil.push(25);                                     // ñĕpi
  else if (lusaLalu.tahunSaka < kini.tahunSaka && kemarin.tahunSaka === kini.tahunSaka) hasil.push(26); // ṅĕmbak gĕni

  if (kini.keteranganTanggal === 3) hasil.push(30);         // purnamă
  else if (kini.keteranganTanggal === 4) hasil.push(31);    // tilĕm

  return hasil;
}