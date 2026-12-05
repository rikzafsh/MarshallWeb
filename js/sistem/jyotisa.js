// =============================================================================
// sistem/jyotisa.js - kalender Jawa Kuno (jyotiṣa): pañcāṅga dan bulan amānta
//
// Hari dimulai saat Matahari terbit di lokasi pengamat; unsur hari itu adalah
// unsur yang berlaku saat terbit (udaya):
//   tithi    1-30   elongasi Bulan / 12°          (1-15 šukla, 16-30 kr̥ṣṇa)
//   karaṇa   1-60   elongasi / 6°
//   nakṣatra 1-27   bujur sideris Bulan / 13°20′
//   yoga     1-27   (bujur sideris Matahari + Bulan) / 13°20′
// Tithi yang terlewat di antara dua terbit disebut kṣaya, tithi yang berlaku
// pada dua terbit berurutan disebut wr̥ddhi.
//
// Bulan (māsa) amānta: dari bulan baru ke bulan baru; hari pertamanya adalah
// hari yang terbitnya pertama sesudah bulan baru. Nama bulan = rāśi sideris
// Matahari saat bulan baru + 1 (rāśi mīna -> cꜽtꭉa). Bulan tanpa saṅkrānti
// disebut adhika (bernama sama dengan bulan sesudahnya), bulan dengan dua
// saṅkrānti disebut kṣaya.
//
// Tahun Šaka berganti pada hari pertama bulan cꜽtꭉa yang pertama (termasuk
// adhika cꜽtꭉa). Angka tahunnya adalah tahun yang sedang berjalan (tahun
// Masehi - 78 sesudah awal cꜽtꭉa), seperti yang dipakai prasasti meski
// disebut war̀ṣâtīta.
//
// Metode: hitungan astronomis modern (drik) dengan ayanāṃśa Lahiri, lihat
// sistem/astronomi.js; untuk prasasti tua hasilnya bisa berbeda dengan hitungan
// siddhānta, dan ketidakpastian ΔT membuat batas dekat terbit bisa bergeser.
//
// Butuh: inti/tanggal.js (greg2JD), sistem/astronomi.js
// Nama: data/nama-jyotisa.js
// =============================================================================

const _JYOTISA_LEBAR_27 = 40 / 3;   // 13°20′

const _kunciLokasi = l => `${l.lintang}|${l.bujur}|${l.elevasi}|${l.zona}`;

// Unsur pañcāṅga pada saat jdUT
function jdUT2pancanga(jdUT) {
  const elongasi = jd2elongasi(jdUT);
  const bulan = jd2bujurSiderisBulan(jdUT);
  const matahari = jd2bujurSiderisMatahari(jdUT);
  const tithi = Math.floor(elongasi / 12) + 1;
  return {
    tithi,
    paksa: tithi <= 15 ? 1 : 2,
    tithiPaksa: ((tithi - 1) % 15) + 1,
    karana: Math.floor(elongasi / 6) + 1,
    naksatra: Math.floor(bulan / _JYOTISA_LEBAR_27) + 1,
    yoga: Math.floor(((matahari + bulan) % 360) / _JYOTISA_LEBAR_27) + 1,
  };
}

const _jyotisaSimpananHari = new Map();

// Pañcāṅga hari (tanggal sipil) itu, diambil saat Matahari terbit:
//   { jdTerbit, tithi, paksa, tithiPaksa, karana, naksatra, yoga }
function jd2pancangaJawaKuno(jdTanggal, lokasi = LOKASI_BAWAAN) {
  const kunci = `${jd2midnight(jdTanggal)}|${_kunciLokasi(lokasi)}`;
  if (!_jyotisaSimpananHari.has(kunci)) {
    const jdTerbit = jdTerbitMatahari(jdTanggal, lokasi) ?? jdTengahMalamUT(jdTanggal, lokasi) + 0.25;
    _jyotisaSimpananHari.set(kunci, { jdTerbit, ...jdUT2pancanga(jdTerbit) });
  }
  return _jyotisaSimpananHari.get(kunci);
}

// Selisih tithi terhadap hari sebelumnya: 0 wr̥ddhi (tithi berulang),
// 1 biasa, 2 kṣaya (satu tithi terlewat)
function jd2lompatanTithi(jdTanggal, lokasi = LOKASI_BAWAAN) {
  const kini = jd2pancangaJawaKuno(jdTanggal, lokasi).tithi;
  const kemarin = jd2pancangaJawaKuno(jdTanggal - 1, lokasi).tithi;
  return ((kini - kemarin) % 30 + 30) % 30;
}

// Tanggal sipil pertama yang Matahari terbitnya sesudah saat jdUT
function jdHariSesudah(jdUT, lokasi = LOKASI_BAWAAN) {
  const tanggal = jdUT2tanggal(jdUT, lokasi);
  const terbit = jdTerbitMatahari(tanggal, lokasi) ?? jdTengahMalamUT(tanggal, lokasi) + 0.25;
  return terbit > jdUT ? tanggal : tanggal + 1;
}

// ---- Bulan amānta dalam satu tahun Šaka ----

const _jyotisaSimpananTahun = new Map();

// Bulan baru ke-k dan rāśi sideris Matahari saat itu (disimpan, tidak bergantung lokasi)
const _jyotisaSimpananBulanBaru = new Map();
function _bulanBaru(k) {
  if (!_jyotisaSimpananBulanBaru.has(k)) {
    const jd = jdBulanBaru(k);
    _jyotisaSimpananBulanBaru.set(k, { jd, rasi: Math.floor(jd2bujurSiderisMatahari(jd) / 30) });
  }
  return _jyotisaSimpananBulanBaru.get(k);
}

// Bulan lunar ke-k (bulan baru k sampai k + 1). Bulan kṣaya memuat dua saṅkrānti:
// namanya bulan, dan nama bulan sesudahnya (bulanHilang) terlewat.
function _bulanLunar(k, lokasi) {
  const { jd: awal, rasi: r1 } = _bulanBaru(k);
  const { jd: akhir, rasi: r2 } = _bulanBaru(k + 1);
  const lompat = (r2 - r1 + 12) % 12;
  const bulan = ((r1 + 1) % 12) + 1;        // 1 cꜽtꭉa … 12 ꝑalguṇa
  return {
    bulan,
    adhika: lompat === 0,
    ksaya: lompat === 2,
    bulanHilang: lompat === 2 ? (bulan % 12) + 1 : 0,
    jdBulanBaru: awal,
    jdHariAwal: jdHariSesudah(awal, lokasi),
    jdHariAkhir: jdHariSesudah(akhir, lokasi) - 1,
  };
}

// Daftar bulan tahun Šaka itu, mulai cꜽtꭉa pertama:
//   [{ bulan, adhika, ksaya, bulanHilang, jdBulanBaru, jdHariAwal, jdHariAkhir }]
//   (12; 13 bila ada adhika; 11 atau 12 bila ada kṣaya)
function bulanTahunSakaJawaKuno(tahun, lokasi = LOKASI_BAWAAN) {
  const kunci = `${tahun}|${_kunciLokasi(lokasi)}`;
  if (_jyotisaSimpananTahun.has(kunci)) return _jyotisaSimpananTahun.get(kunci);

  // cꜽtꭉa jatuh antara Februari dan April tahun Masehi (tahun + 78)
  let k = jd2nomorBulanBaru(greg2JD(tahun + 78, 1, 1));
  let bulan = _bulanLunar(k, lokasi);
  while (bulan.bulan !== 1) bulan = _bulanLunar(++k, lokasi);

  const daftar = [bulan];
  for (;;) {
    const berikut = _bulanLunar(++k, lokasi);
    if (berikut.bulan === 1 && daftar.length >= 9) break;    // cꜽtꭉa tahun berikutnya
    daftar.push(berikut);
  }
  _jyotisaSimpananTahun.set(kunci, daftar);
  return daftar;
}

// Tahun Šaka, urutan bulan dalam tahun (1..), dan data bulannya untuk tanggal sipil
function jd2bulanJawaKuno(jdTanggal, lokasi = LOKASI_BAWAAN) {
  const j = jd2midnight(jdTanggal);
  let tahun = jd2greg(j, true).year - 78;
  let daftar = bulanTahunSakaJawaKuno(tahun, lokasi);
  if (j < daftar[0].jdHariAwal) daftar = bulanTahunSakaJawaKuno(--tahun, lokasi);
  else if (j > daftar[daftar.length - 1].jdHariAkhir) daftar = bulanTahunSakaJawaKuno(++tahun, lokasi);
  let i = daftar.length - 1;
  while (i > 0 && daftar[i].jdHariAwal > j) i--;
  return { tahunSaka: tahun, urutan: i + 1, ...daftar[i] };
}

function jd2tahunSakaJawaKuno(jdTanggal, lokasi = LOKASI_BAWAAN) {
  return jd2bulanJawaKuno(jdTanggal, lokasi).tahunSaka;
}

// Tanggal sipil hari pertama bulan ke-urutan dalam tahun Šaka
function urutanBulanJawaKuno2jd(urutan, tahun, lokasi = LOKASI_BAWAAN) {
  return bulanTahunSakaJawaKuno(tahun, lokasi)[urutan - 1].jdHariAwal;
}