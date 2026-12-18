// =============================================================================
// sistem/batak.js - kalender Batak (Parhalaan, Batak Toba)
//
// Sumber: Fadly Rahmadi (2022), "Sistem Penanggalan Parhalaan Suku Batak dalam
// Perspektif Astronomi", skripsi UIN Walisongo; yang mengutip Uli Kozok, Surat
// Batak (2009), Pelawi dkk., Parhalaan dalam Masyarakat Batak (1992), dan
// Lubis dkk., Kalender Peramalan Batak.
//
//   - Satu bulan = 29 atau 30 hari bernama (artia … hurung, ringkar); bulan
//     dimulai bona ni bulan, "hari pertama atau malahan hari kedua sesudah
//     bulan baru astronomis" (Kozok). Di sini: sehari sesudah tanggal ijtimak
//     (WIB). Bulan 29 hari tidak memiliki hari ke-30 (ringkar) (DUGAAN).
//   - Satu tahun = sipaha sada … sipaha sampulu, li, hurung, ditambah bulan
//     ke-13 lamadu (lobi-lobi) pada tahun panjang, 3 kali dalam 8 tahun.
//     Tahun baru (bona ni taon) ditandai sabit pertama sesudah rasi Skorpio
//     (sihala poriama) terbit dan Orion (sihala suṅsaṅ) terbenam; lamadu
//     ditambahkan bila Orion masih tinggi pada bulan hurung.
//   - Aturan aritmetis yang dipakai (DUGAAN dari Tabel 4.1, Tahun Baru Batak
//     2008-2022 di Samosir): tahun dimulai pada bulan pertama yang ijtimaknya
//     jatuh pada atau sesudah 15 Februari (WIB). Pemilihan tahun cocok untuk
//     ke-15 data; harinya tepat pada 10 data dan berselisih 1 hari pada 5 data.
//     Tahun tidak bernomor; di sini dinamai menurut tahun Masehi awalnya.
//   - Hari baru sebenarnya dimulai saat matahari terbenam; di sini tanggal
//     ditulis per hari sipil.
//
// Butuh: inti/tanggal.js (greg2JD, jd2greg, jd2midnight),
//        sistem/astronomi-ringan.js (jdBulanBaruRingan, jd2nomorBulanBaruRingan)
// Nama: data/nama-batak.js
// =============================================================================

const BATAK_ZONA = 7;            // WIB
const BATAK_AWAL_TAHUN = [2, 15]; // ijtimak pada/sesudah 15 Februari memulai tahun

const _btkSimpanan = new Map();

// JD tengah malam hari sipil (WIB) yang memuat saat jdUT
const _btkHariSipil = jdUT => Math.floor(jdUT + BATAK_ZONA / 24 + 0.5) - 0.5;

// Bona ni bulan untuk lunasi k: sehari sesudah tanggal ijtimak
function bonaNiBulanBatak(k) {
  if (!_btkSimpanan.has(k)) _btkSimpanan.set(k, _btkHariSipil(jdBulanBaruRingan(k)) + 1);
  return _btkSimpanan.get(k);
}

// Lunasi pertama tahun Batak yang dimulai pada tahun Masehi y
function _btkLunasiAwalTahun(y) {
  const batas = greg2JD(y, BATAK_AWAL_TAHUN[0], BATAK_AWAL_TAHUN[1]);
  let k = jd2nomorBulanBaruRingan(batas) - 1;
  while (_btkHariSipil(jdBulanBaruRingan(k)) < batas) k++;
  return k;
}

// Daftar bulan satu tahun Batak (y = tahun Masehi awalnya):
//   [{ bulan 1-13, k, jdAwal, panjang }]; 13 = lamadu
function bulanTahunBatak(y) {
  const k0 = _btkLunasiAwalTahun(y), k1 = _btkLunasiAwalTahun(y + 1);
  return Array.from({ length: k1 - k0 }, (_, i) => ({
    bulan: i + 1,
    k: k0 + i,
    jdAwal: bonaNiBulanBatak(k0 + i),
    panjang: bonaNiBulanBatak(k0 + i + 1) - bonaNiBulanBatak(k0 + i),
  }));
}

function jumlahBulanTahunBatak(y) { return _btkLunasiAwalTahun(y + 1) - _btkLunasiAwalTahun(y); }
function tahunBatakPanjang(y) { return jumlahBulanTahunBatak(y) === 13; }

// Tanggal Batak: { tahun (tahun Masehi awal), bulan 1-13, hari 1-30, panjang 29/30 }
function jd2batak(jd) {
  const j = jd2midnight(jd);
  let k = jd2nomorBulanBaruRingan(j);
  while (bonaNiBulanBatak(k) > j) k--;
  while (bonaNiBulanBatak(k + 1) <= j) k++;
  let y = jd2greg(j).year;
  if (_btkLunasiAwalTahun(y) > k) y--;
  return {
    tahun: y,
    bulan: k - _btkLunasiAwalTahun(y) + 1,
    hari: j - bonaNiBulanBatak(k) + 1,
    panjang: bonaNiBulanBatak(k + 1) - bonaNiBulanBatak(k),
  };
}

// JD bona ni bulan untuk bulan ke-n (1-13) tahun Batak y
function bulanBatak2jd(bulan, y) {
  return bonaNiBulanBatak(_btkLunasiAwalTahun(y) + bulan - 1);
}

// Pomersa (rasi zodiak Matahari, 1 mesa … 12 mena), menurut bujur tropis Matahari
function jd2pomersaBatak(jd) {
  return Math.floor(bujurMatahariRingan(jd2midnight(jd) + 0.5 - BATAK_ZONA / 24) / 30) + 1;
}