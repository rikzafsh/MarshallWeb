// =============================================================================
// sistem/tengger.js - kalender Tengger (masyarakat Hindu Tengger, kawasan
// Bromo: Probolinggo, Pasuruan, Malang, Lumajang).
//
// Sumber utama: Maftukhah Ihtiyati (2021), "Sistem Penanggalan Kalender Tengger
// dalam Perspektif Astronomi", skripsi UIN Walisongo, dari wawancara dengan
// tokoh adat Misjono dan Giono; Ani Uswatun Hasanah (2023), skripsi UIN
// Walisongo tentang kalender Tengger Desa Gubugklakah (Malang), dengan tabel
// mecak 2023 (Tabel 3.13) dan kalender cetak Ngadas Mei 2023 (Gambar 3.2),
// yang cocok hari demi hari. Data upacara (Kasada, Karo, Unan-unan) dari
// pemberitaan 2012-2026 (lihat tests/uji-tengger.js).
//
// 1. Taṅgal dan mecak. Satu sasih = 30 taṅgal (pĕnaṅgal 1-15, paṅloṅ 1-15).
//    Mecak = satu hari yang memuat dua taṅgal. Urutan mecak (Tabel 3.7-3.9)
//    memakai saṅkĕr Bali (éka suṅsaṅ, dwi tambir, … daša sinta) dalam tiga
//    lingkaran; 30 mecak dalam 1890 hari (= 1920 taṅgal = 64 sasih). Pasangan
//    taṅgal mecak selalu 4/5, 9/10, 14/15, 19/20, 24/25 atau 29/30, sehingga
//    selangnya 64, 64, 64, 59, 64, 64, 64, 64, 59, 64 hari; dua selang 59 hari
//    menghasilkan ṅĕmplĕk (dua mecak berturut-turut bertaṅgal sama).
//    Éka suṅsaṅ lingkaran 1 jatuh pada Budă Pon Suṅsaṅ taṅgal 14/15 (purnama),
//    yaitu nĕmu gĕlaṅ. Acuan: 17/7/2019 (purnama Kasada 1940). Hasilnya sama
//    dengan ṅunaratri Bali aturan "Eka Suṅsaṅ ke Pon" (1970-1999) yang digeser
//    0, +1, +2, +3, -1 hari; sampai 2023 Tengger tidak mengikuti pangalihan
//    Bali 2000. Cocok dengan awal sasih tahun 1943 (Tabel 3.10), Kasada
//    2012-2023, dan Karo 2014, 2022, 2023.
//    KOREKSI 2024 (DUGAAN dari data): Kasada 2024-2026 dan Karo 2024, 2026
//    jatuh satu taṅgal lebih lanjut daripada aturan di atas. Seperti pangalihan
//    Bali 2000, satu taṅgal dilompati (paṅloṅ 14) dan sejak itu hitungan maju
//    satu hari: mecak jatuh sehari lebih awal dengan pasangan taṅgal yang sama,
//    sehingga éka suṅsaṅ menjadi Aṅgara Pahiṅ (= aturan Bali "ke Paiṅ").
//    Koreksi terjadi antara Karo 1945 (2/8/2023) dan Kasada 1945 (21/6/2024);
//    di sini dipasang pada tilĕm kasĕpuluh 1945 (8/4/2024), menjelang sasih
//    landuṅ dan Unan-unan. Letak persisnya belum diketahui.
// 2. Tahun = tahun Saka saat kasa dimulai (sekitar Juli; Tabel 3.10: kasa 1943
//    = 11/7/2021, Karo 2023 = Karo 1945). Satu windu Tengger = 5 tahun = 61
//    sasih: empat tahun 12 sasih dan satu tahun landuṅ 13 sasih. DUGAAN dari
//    tanggal Kasada 2012-2026: tahun landuṅ = tahun habis dibagi 5 (1935, 1940,
//    1945), dengan sasih kasĕpuluh dua kali ("kadĕsta dén kasĕpuluhakĕn",
//    skripsi hlm. 96; Unan-unan 23-25/4/2024 jatuh pada sasih itu). Skripsi
//    juga menyebut sisipan karo (kasa dua kali) dan kalima (kapat dua kali)
//    yang aturannya belum diketahui; Hasanah (2023) juga menyebut sasih 30 hari
//    yang disisipkan pada karo, kalima, atau dĕsta tiap 5 tahun. Aturan ini
//    membuat Kasada maju ±5 hari tiap tahun Masehi (Agustus 2012 → Juni 2026),
//    sesuai data.
// 3. Wuku, saptawara, pañcawara, sadwara, astawara: pawukon Bali/Jawa
//    (sistem/pawukon.js). Balungan = nilai hari (Jumat 1 … Kamis 7) + nilai
//    pasaran (Kliwon 1 … Wage 5).
// Hasil jauh di luar 2012-2026 adalah perpanjangan aturan, bukan catatan.
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (greg2JD, jd2midnight),
//        sistem/pawukon.js (jd2np, np2wuku, np2w5, np2w7)
// Nama: data/nama-tengger.js
// =============================================================================

const TENGGER_EPOCH_JD = greg2JD(2019, 7, 17);   // nĕmu gĕlaṅ: mecak éka suṅsaṅ lingkaran 1, 14/15
const TENGGER_EPOCH_BULAN = 0;                   // sasih acuan (kasada 1940) = sasih ke-0
const _TGR_SIKLUS = 1890;                        // 3 lingkaran mecak = 9 pawukon
const _TGR_SELANG = [64, 64, 64, 59, 64, 64, 64, 64, 59, 64];
// taṅgal pertama mecak (1-30) per lingkaran dan saṅkĕr (Tabel 3.7, 3.8, 3.9)
const _TGR_TANGGAL_MECAK = [
  [14, 19, 24, 29, 29,  4,  9, 14, 19, 19],
  [24, 29,  4,  9,  9, 14, 19, 24, 29, 29],
  [ 4,  9, 14, 19, 19, 24, 29,  4,  9,  9],
];

// 30 mecak dalam satu siklus: { hari (0-1889 dari acuan), lingkar 1-3, sangker 1-10, tanggal 1-30 }
const _TGR_MECAK = (() => {
  const daftar = [];
  let hari = 0;
  for (let l = 0; l < 3; l++) {
    for (let s = 0; s < 10; s++) {
      daftar.push({ hari, lingkar: l + 1, sangker: s + 1, tanggal: _TGR_TANGGAL_MECAK[l][s] });
      hari += _TGR_SELANG[s];
    }
  }
  return daftar;
})();

// Windu dan tahun landuṅ
const TENGGER_TAHUN_AWAL_WINDU = 1941;   // tahun pertama windu sesudah landuṅ 1940
const _TGR_SASIH_WINDU = 61;
const TENGGER_SASIH_LANDUNG = 10;        // sasih yang diulang pada tahun landuṅ (kasĕpuluh)

// Koreksi: mulai JD itu hitungan maju satu hari lagi (satu taṅgal dilompati)
const TENGGER_KOREKSI = [greg2JD(2024, 4, 8)];
const _tgrGeser = j => TENGGER_KOREKSI.filter(k => j >= k).length;

// Nomor taṅgal mutlak (taṅgal pertama hari itu) dan mecak.
//   { taṅgal: nomor mutlak (0 = pĕnaṅgal 1 kasada 1940 … ), mecak: entri _TGR_MECAK atau null }
function _tgrTanggalMutlak(jd) {
  const j = jd2midnight(jd);
  const d = j - TENGGER_EPOCH_JD + _tgrGeser(j);
  const siklus = Math.floor(d / _TGR_SIKLUS);
  const sisa = d - siklus * _TGR_SIKLUS;
  let k = 0;
  while (k < _TGR_MECAK.length && _TGR_MECAK[k].hari < sisa) k++;
  const mecak = k < _TGR_MECAK.length && _TGR_MECAK[k].hari === sisa ? _TGR_MECAK[k] : null;
  // taṅgal 14 (indeks 13) pada acuan; tiap mecak sebelumnya menambah satu taṅgal
  return { tanggal: 13 + d + 30 * siklus + k, mecak };
}

// Sasih ke-b (dari sasih acuan) → { tahun, sasih 1-12, sisipan 0/1, urutan 1-13 }
function _tgrBulan2sasih(b) {
  const n = b - TENGGER_EPOCH_BULAN - 1;                // sasih sejak kasa 1941
  const windu = Math.floor(n / _TGR_SASIH_WINDU);
  const r = n - windu * _TGR_SASIH_WINDU;
  const tahunKe = r < 48 ? Math.floor(r / 12) : 4;      // 0-4; tahun ke-5 landuṅ
  const urutan = (r < 48 ? r % 12 : r - 48) + 1;
  const tahun = TENGGER_TAHUN_AWAL_WINDU + 5 * windu + tahunKe;
  let sasih = urutan, sisipan = 0;
  if (tahunKe === 4 && urutan > TENGGER_SASIH_LANDUNG) {
    sasih = urutan - 1;
    sisipan = urutan === TENGGER_SASIH_LANDUNG + 1 ? 1 : 0;
  }
  return { tahun, sasih, sisipan, urutan };
}

// Tahun ke-berapa dalam windu (1-5; 5 = landuṅ)
function tahunTengger2winduKe(tahun) {
  return modulo(tahun - TENGGER_TAHUN_AWAL_WINDU, 5) + 1;
}
const tahunTenggerLandung = tahun => tahunTengger2winduKe(tahun) === 5;
const jumlahSasihTahunTengger = tahun => tahunTenggerLandung(tahun) ? 13 : 12;

// Nomor sasih mutlak untuk sasih ke-urutan (1-13) tahun itu
function _tgrSasih2bulan(urutan, tahun) {
  const t = tahun - TENGGER_TAHUN_AWAL_WINDU;
  const windu = Math.floor(t / 5);
  return TENGGER_EPOCH_BULAN + 1 + windu * _TGR_SASIH_WINDU + modulo(t, 5) * 12 + urutan - 1;
}

// JD hari pertama sasih mutlak b (pĕnaṅgal 1 tidak pernah termasuk mecak)
function _tgrAwalBulan(b) {
  const target = 30 * b;
  let jd = TENGGER_EPOCH_JD + Math.round((target - 13) * _TGR_SIKLUS / 1920);
  while (_tgrTanggalMutlak(jd).tanggal > target) jd--;
  while (_tgrTanggalMutlak(jd).tanggal < target) jd++;
  return jd;
}

// Taṅgal Tengger:
//   { tahun, sasih 1-12, sisipan 0/1 (1 = sasih landuṅ), urutan 1-13,
//     paro 1 pĕnaṅgal | 2 paṅloṅ, tanggal 1-15, tanggalMecak (taṅgal kedua bila mecak, selain itu 0),
//     tanggal30 1-30, keterangan 1 pĕnaṅgal | 2 paṅloṅ | 3 purnama | 4 tilĕm,
//     mecak { lingkar 1-3, sangker 1-10 } atau null }
function jd2tengger(jd) {
  const { tanggal, mecak } = _tgrTanggalMutlak(jd);
  const b = Math.floor(tanggal / 30);
  const i = tanggal - 30 * b;                             // 0-29
  const paro = i < 15 ? 1 : 2;
  const t = i - (paro - 1) * 15 + 1;
  const ujung = t === 15 || (t === 14 && mecak);
  return {
    ..._tgrBulan2sasih(b),
    paro,
    tanggal: t,
    tanggalMecak: mecak ? t + 1 : 0,
    tanggal30: i + 1,
    keterangan: ujung ? paro + 2 : paro,
    mecak: mecak ? { lingkar: mecak.lingkar, sangker: mecak.sangker } : null,
  };
}

const jd2tahunTengger = jd => jd2tengger(jd).tahun;

// JD pĕnaṅgal 1 sasih ke-urutan (1-12/13) tahun itu
function urutanSasihTengger2jd(urutan, tahun) {
  return _tgrAwalBulan(_tgrSasih2bulan(urutan, tahun));
}

// Daftar sasih satu tahun: [{ sasih, sisipan, urutan, jdAwal, panjang }]
function sasihTahunTengger(tahun) {
  const n = jumlahSasihTahunTengger(tahun);
  const awal = Array.from({ length: n + 1 }, (_, i) => _tgrAwalBulan(_tgrSasih2bulan(i + 1, tahun)));
  return Array.from({ length: n }, (_, i) => {
    const s = _tgrBulan2sasih(_tgrSasih2bulan(i + 1, tahun));
    return { sasih: s.sasih, sisipan: s.sisipan, urutan: i + 1, jdAwal: awal[i], panjang: awal[i + 1] - awal[i] };
  });
}

// Mecak dalam rentang JD: [{ jd, lingkar, sangker, tanggal 1-30 }]
function daftarMecakTengger(jdAwal, jdAkhir) {
  const hasil = [];
  for (let jd = jd2midnight(jdAwal); jd <= jdAkhir; jd++) {
    const { tanggal, mecak } = _tgrTanggalMutlak(jd);
    if (mecak) hasil.push({ jd, lingkar: mecak.lingkar, sangker: mecak.sangker, tanggal: modulo(tanggal, 30) + 1 });
  }
  return hasil;
}

// Nĕmu gĕlaṅ (mecak éka suṅsaṅ lingkaran 1) pertama pada atau sesudah JD
function nemuGelangTengger(jd) {
  const j = jd2midnight(jd);
  let k = Math.floor((j - TENGGER_EPOCH_JD) / _TGR_SIKLUS) - 1;
  const hari = k => { const x = TENGGER_EPOCH_JD + k * _TGR_SIKLUS; return x - _tgrGeser(x - 1); };
  while (hari(k) < j) k++;
  return hari(k);
}

// ---- Balungan dan taliwaṅké ----
// Nilai hari mulai Jumat dan pasaran mulai Kliwon (skripsi hlm. 78-79);
// indeks = nomor saptawara (1 rĕdité) dan pañcawara (1 lĕgi)
const _TGR_NILAI_HARI = [0, 3, 4, 5, 6, 7, 1, 2];
const _TGR_NILAI_PASARAN = [0, 2, 3, 4, 5, 1];

// Nilai balungan 2-12 (nama: daftar_balunganTengger)
function jd2balunganTengger(jd) {
  const np = jd2np(jd);
  return _TGR_NILAI_HARI[np2w7(np)] + _TGR_NILAI_PASARAN[np2w5(np)];
}

// Taliwaṅké: Soma Uyé, Aṅgara Wayaṅ, Buda Landĕp, Waraspati Wariga, Sukra Kuniṅan
// (Ihtiyati). Hasanah menulisnya sebagai Senin Kliwon, Selasa Lĕgi, Rabu Pahiṅ,
// Kamis Pon, Jumat Wagé, yaitu pasaran kelima hari itu tanpa wukunya; kalender
// cetak Mei 2023 hanya menandai TW pada Rabu Pahiṅ Landĕp (31/5), sesuai versi wuku.
const _TGR_TALIWANGKE = { 2: 22, 3: 27, 4: 2, 5: 7, 6: 12 };   // saptawara: wuku
function jd2taliwangkeTengger(jd) {
  const np = jd2np(jd);
  return _TGR_TALIWANGKE[np2w7(np)] === np2wuku(np);
}

// ---- Hari raya ----
// Nomor = indeks daftar_hariRayaTengger. Yang berdasarkan sasih:
//   karo (purnama karo, taṅgal 15), kasada (malam purnama kasada, "taṅgal 15
//   malam 16"; puncak larung dini hari berikutnya, cocok dengan 2012-2026),
//   pujan kapitu (pĕnaṅgal 1 kapitu, awal masa pantangan sebulan), siwaratri
//   (tilĕm kapitu, Ihtiyati hlm. 110), pujan kasaṅa atau pujan mubĕṅ (sore
//   paṅloṅ 9 kasaṅa; Hasanah hlm. 63 hanya menyebut "paṅloṅ kasaṅa"),
//   purnama dan tilĕm. Yang berdasarkan pawukon (skripsi hlm. 105-108):
//   galuṅan (Buda Kliwon Duṅulan), kuniṅan (Saniscara Kliwon Kuniṅan),
//   pagĕrwĕsi (Buda Kliwon Sinta), saraswati (Saniscara Lĕgi Watugunuṅ).
function jd2hariRayaTengger(jd) {
  const t = jd2tengger(jd);
  const np = jd2np(jd), wuku = np2wuku(np), w5 = np2w5(np), w7 = np2w7(np);
  const ada = (t1, t2) => t.paro === t2 && (t.tanggal === t1 || t.tanggalMecak === t1);
  const hasil = [];
  if (t.sasih === 2 && !t.sisipan && ada(15, 1)) hasil.push(1);
  if (t.sasih === 12 && ada(15, 1)) hasil.push(2);
  if (t.sasih === 7 && t.tanggal30 === 1) hasil.push(3);
  if (t.sasih === 7 && t.keterangan === 4) hasil.push(4);
  if (w7 === 4 && w5 === 5 && wuku === 11) hasil.push(5);
  if (w7 === 7 && w5 === 5 && wuku === 12) hasil.push(6);
  if (w7 === 4 && w5 === 5 && wuku === 1) hasil.push(7);
  if (w7 === 7 && w5 === 1 && wuku === 30) hasil.push(8);
  if (t.sasih === 9 && ada(9, 2)) hasil.push(11);
  if (t.keterangan === 3) hasil.push(9);
  if (t.keterangan === 4) hasil.push(10);
  return hasil;
}

// Hari raya yang bukan sekadar purnama atau tilĕm
const hariRayaUtamaTengger = jd => jd2hariRayaTengger(jd).filter(n => n !== 9 && n !== 10);