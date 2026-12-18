// =============================================================================
// sistem/saka-bali.js - kalender Saka Bali: tahun Saka, sasih (termasuk sasih
// sisipan mala/nampih), pĕnaṅgal/paṅĕloṅ, purnamă/tilĕm, ṅunaratri, dan
// pratitya samutpada (pratithi samut pada).
//
// Diadaptasi dari balinese-date-js-lib v0.4.3
// (https://github.com/peradnya/balinese-date-js-lib), Copyright 2018 Ida Bagus
// Putu Peradnya Dinata, Apache License 2.0
// (http://www.apache.org/licenses/LICENSE-2.0). Perubahan: memakai JD sebagai
// pengganti objek Date (bebas zona waktu dan berlaku juga untuk tahun 0-99),
// nomor sasih/keterangan mulai 1, dan keluaran berupa objek angka. Rumusnya
// sengaja dipertahankan sama; tests/uji-kalender-bali.js membandingkannya.
//
// Cara hitung (Ardhana 2005, "Pokok-Pokok Wariga"):
//   - dihitung dari titik acuan 27-1-1971 atau 18-1-2000 (1 pĕnaṅgal Kapitu);
//   - satu sasih = 30 taṅgal (15 pĕnaṅgal + 15 paṅĕloṅ); setiap 63 hari ada
//     ṅunaratri, yaitu satu hari yang memuat dua taṅgal;
//   - tahun Saka bertambah saat masuk sasih Kadasa (sehari sesudah Tilem Kasaṅa);
//   - sasih sisipan menurut tahun Saka mod 19, dengan aturan lain pada masa
//     Saka 1914-1924 ("SK" di pustaka asal) dan beberapa pengecualian.
//   - pangalihan masa depan (tambahan, bukan dari pustaka asal): sasih
//     pangalantaka (63/64 × 30 = 29,53125 hari) lebih panjang 0,00066 hari
//     daripada rata-rata bulan sinodis (29,530589 hari), sehingga taṅgal
//     tertinggal satu hari dari Bulan tiap ±122 tahun. Seperti pangalihan 2000
//     (Eka Suṅsaṅ ke Pon → ke Paiṅ), satu taṅgal dilompati pada hari tilĕm
//     (paṅĕloṅ 13 → tilĕm) dan sejak itu seluruh hitungan maju satu hari, sehingga
//     ṅunaratri jatuh sehari lebih awal dengan pasangan taṅgal yang sama.
//     Aturannya aritmetis, tanpa hitungan astronomi: pangalihan ke-k berlaku
//     mulai tilĕm pertama sesudah 709k selang ṅunaratri (709 × 63 hari ≈ 122,3
//     tahun) dari acuan 2000; yang pertama 2122. Hari sebelumnya tidak berubah.
// Aturan ini adalah aturan modern; hasil jauh sebelum/sesudah abad ke-20
// adalah perpanjangan aturan itu, belum tentu praktik pada masanya.
//
// Nomor sasih: 1 kasă … 10 kadasă, 11 dĕṣṭă, 12 sadă.
// Sisipan: 0 biasa, 1 mală (sebelum Saka 1914, hanya dĕṣṭă/sadă), 2 nampih.
// Keterangan taṅgal: 1 pĕnaṅgal, 2 paṅĕloṅ, 3 purnamă, 4 tilĕm.
//
// Butuh: inti/format.js (modulo), inti/tanggal.js (greg2JD, jd2midnight)
// Nama: data/nama-bali.js (daftar_sasihBali, daftar_sisipanSasihBali,
//       daftar_keteranganTanggalBali, daftar_pratithiSamutpada, daftar_tithiPenanggalBali,
//       daftar_tithiPangelongBali, urip_tanggalBali)
// =============================================================================

const _SB_HARI_NGUNARATRI = 63;

// Titik acuan: JD, nomor taṅgal (0-29), hari ṅunaratri, tahun Saka, sasih (0-11), nampih
const _SB_ACUAN_1971 = { jd: greg2JD(1971, 1, 27), tanggal: 0, ngunaratri: 0, saka: 1892, sasih: 6, nampih: false };
const _SB_ACUAN_2000 = { jd: greg2JD(2000, 1, 18), tanggal: 12, ngunaratri: 0, saka: 1921, sasih: 6, nampih: false };
const _SB_BATAS_ACUAN = greg2JD(2000, 1, 6);   // sebelum ini pakai acuan 1971

// Masa aturan sisipan khusus (Saka 1914-1924)
const _SB_SK_AWAL = greg2JD(1993, 1, 24);
const _SB_SK_AKHIR = greg2JD(2003, 1, 3);

// sasih internal (0-11), sama dengan pustaka asal
const _SB = { KASA: 0, KARO: 1, KATIGA: 2, KAPITU: 6, KAWOLU: 7, KASANGA: 8, KADASA: 9, DESTHA: 10, SADHA: 11 };

const _sbAcuan = jd => jd < _SB_BATAS_ACUAN ? _SB_ACUAN_1971 : _SB_ACUAN_2000;

// ---- Pangalihan masa depan ----
const _SB_SELANG_PANGALIHAN = 709;                // selang ṅunaratri antarpangalihan
const _sbAwalPangalihan = [];                     // [k] = JD mulai pangalihan ke-k (k ≥ 1)

// Hari tilĕm menurut hitungan dasar acuan 2000 (tanpa pangalihan)
function _sbTilemDasar(jd) {
  const [tanggal, pangelong, ngunaratri] = _sbInfoTanggal(_SB_ACUAN_2000, jd);
  return pangelong && (tanggal === 15 || (tanggal === 14 && ngunaratri === 1));
}
const _sbNgunaratriDasar = jd => _sbInfoTanggal(_SB_ACUAN_2000, jd)[2] === 1;

// JD hari pertama pangalihan ke-k: hari D pertama sesudah 709k selang ṅunaratri
// yang menurut hitungan baru (D + k) tilĕm, tanpa ṅunaratri di sekitarnya,
// sehingga hanya paṅĕloṅ 14 yang dilompati
function _sbMulaiPangalihan(k) {
  if (_sbAwalPangalihan[k] === undefined) {
    let d = _SB_ACUAN_2000.jd + _SB_HARI_NGUNARATRI * _SB_SELANG_PANGALIHAN * k;
    while (!(_sbTilemDasar(d + k) && !_sbNgunaratriDasar(d + k) &&
             !_sbNgunaratriDasar(d + k - 1) && !_sbNgunaratriDasar(d + k - 2))) d++;
    _sbAwalPangalihan[k] = d;
  }
  return _sbAwalPangalihan[k];
}

// Banyaknya pangalihan masa depan yang sudah berlaku pada JD itu (0 sebelum 2122)
function jd2pangalihanKeBali(jd) {
  const j = jd2midnight(jd);
  if (j < _SB_BATAS_ACUAN) return 0;
  let k = Math.max(0, Math.floor((j - _SB_ACUAN_2000.jd) / (_SB_HARI_NGUNARATRI * _SB_SELANG_PANGALIHAN)));
  while (k > 0 && _sbMulaiPangalihan(k) > j) k--;
  while (_sbMulaiPangalihan(k + 1) <= j) k++;
  return k;
}

// Hasil _sbHitungSasih hanya bergantung pada acuan, banyaknya sasih dari acuan,
// dan tanda selisih hari, sehingga semua hari dalam satu sasih berbagi hasil.
const _sbSimpananSasih = new Map();

// [tahun Saka, sasih 0-11, sisipan 0/1] untuk JD tengah malam
function _sbInfoSasih(acuan, jd) {
  const selisih = jd - acuan.jd;
  const lewati = Math.ceil(selisih / _SB_HARI_NGUNARATRI);
  const jumlahTanggal = acuan.tanggal + selisih + lewati;
  const geserAcuan = (acuan.tanggal === 0 && acuan.ngunaratri === 0) ? 0 : 1;
  const banyakSasih = Math.ceil(jumlahTanggal / 30) - geserAcuan;
  const kunci = `${acuan.saka}|${banyakSasih}|${selisih >= 0}|${jumlahTanggal >= 0}`;
  if (!_sbSimpananSasih.has(kunci)) {
    _sbSimpananSasih.set(kunci, _sbHitungSasih(acuan, banyakSasih, selisih >= 0, jumlahTanggal >= 0));
  }
  return _sbSimpananSasih.get(kunci);
}

// Menghitung sasih satu per satu dari acuan (rumus pustaka asal)
function _sbHitungSasih(acuan, banyakSasih, maju, tanggalPositif) {
  let sisaSasih = banyakSasih;
  let sasih = acuan.sasih;
  let saka = acuan.saka - (sasih === _SB.KADASA ? 1 : 0);
  let nampih = acuan.nampih ? 1 : 0;
  let masaSK = acuan.jd >= _SB_SK_AWAL && acuan.jd < _SB_SK_AKHIR;

  while (sisaSasih !== 0) {
    if (maju) {
      if (nampih === 0 || nampih === 2) {
        nampih = 0;
        sasih = modulo(sasih + 1, 12);
      }
      sisaSasih--;
      if (sasih === _SB.KADASA && nampih === 0) saka++;
      if (sasih === _SB.KAWOLU && saka === 1914) masaSK = true;
      else if (sasih === _SB.KAWOLU && saka === 1924) masaSK = false;
    } else {
      if (nampih === 0 || nampih === 2) {
        nampih = 0;
        sasih = modulo(sasih - 1, 12);
      }
      sisaSasih++;
      if (sasih === _SB.KASANGA && nampih === 0) saka--;
      if (sasih === _SB.KAPITU && saka === 1914) masaSK = false;
      else if (sasih === _SB.KAPITU && saka === 1924) masaSK = true;
    }

    switch (modulo(saka, 19)) {
      case 0: case 6: case 11:
        if (sasih === _SB.DESTHA && !masaSK && saka !== 1925) nampih++;
        break;
      case 3: case 8: case 14: case 16:
        if (sasih === _SB.SADHA && !masaSK) nampih++;
        break;
      case 2: case 10:
        if (sasih === _SB.DESTHA && masaSK) nampih++;
        break;
      case 4:
        if (sasih === _SB.KATIGA && masaSK) nampih++;
        break;
      case 7:
        if (sasih === _SB.KASA && masaSK) nampih++;
        break;
      case 13:
        if (sasih === _SB.KADASA && masaSK) nampih++;
        break;
      case 15:
        if (sasih === _SB.KARO && masaSK) nampih++;
        break;
      case 18:
        if (sasih === _SB.SADHA && masaSK) nampih++;
        break;
    }
  }

  const sisipan = tanggalPositif ? (nampih === 2 ? 1 : 0) : (nampih === 1 ? 1 : 0);
  return [saka, sasih, sisipan];
}

// [taṅgal 1-15, paṅĕloṅ 0/1, ṅunaratri 0/1] untuk JD tengah malam
function _sbInfoTanggal(acuan, jd) {
  const selisih = jd - acuan.jd;
  const lewati = Math.ceil(selisih / _SB_HARI_NGUNARATRI);
  const t30 = modulo(acuan.tanggal + selisih + lewati, 30);
  const pangelong = (t30 === 0 || t30 > 15) ? 1 : 0;
  const ngunaratri = modulo(selisih, _SB_HARI_NGUNARATRI) === 0 ? 1 : 0;
  const t15 = modulo(t30, 15);
  return [t15 === 0 ? 15 : t15, pangelong, ngunaratri];
}

// Tahun Saka, sasih, dan taṅgal Bali.
//   { tahunSaka, sasih (1-12), sisipan (0 biasa, 1 mală, 2 nampih),
//     tanggalSasih (1-15), tanggalNgunaratri (taṅgal kedua pada hari ṅunaratri, selain itu 0),
//     keteranganTanggal (1 pĕnaṅgal, 2 paṅĕloṅ, 3 purnamă, 4 tilĕm) }
function jd2sakaBali(jd) {
  const j0 = jd2midnight(jd);
  const acuan = _sbAcuan(j0);
  const j = j0 + jd2pangalihanKeBali(j0);      // hitungan maju satu hari tiap pangalihan
  const [saka, sasih0, adaSisipan] = _sbInfoSasih(acuan, j);
  const [tanggal, pangelong, ngunaratri] = _sbInfoTanggal(acuan, j);

  // sasih sisipan: dĕṣṭă dan sadă disebut mală sebelum Saka 1914, nampih sesudahnya;
  // sasih lain hanya bisa nampih bila termasuk daftar di bawah
  let sisipan = 0;
  if (adaSisipan) {
    if (sasih0 === _SB.DESTHA || sasih0 === _SB.SADHA) sisipan = saka < 1914 ? 1 : 2;
    else if ([_SB.KATIGA, _SB.KASA, _SB.KADASA, _SB.KARO].includes(sasih0)) sisipan = 2;
  }

  let keterangan;
  const ujung = tanggal === 15 || (tanggal === 14 && ngunaratri);
  if (pangelong) {
    const tilemKhusus = tanggal === 14 && sasih0 === _SB.KAPITU && sisipan === 0 && saka === 1921;
    keterangan = (ujung || tilemKhusus) ? 4 : 2;
  } else {
    keterangan = ujung ? 3 : 1;
  }

  return {
    tahunSaka: saka,
    sasih: sasih0 + 1,
    sisipan,
    tanggalSasih: tanggal,
    tanggalNgunaratri: ngunaratri ? (tanggal === 15 ? 1 : tanggal + 1) : 0,
    keteranganTanggal: keterangan,
  };
}

// Saṅkĕr dan bagian pengalihan untuk hari ṅunaratri (null bila bukan ṅunaratri).
// Ṅunaratri jatuh tiap 63 hari (= 9 wuku, 64 taṅgal); sepuluh saṅkĕr diberi nama
// menurut wukunya mulai éka suṅsaṅ (wuku 10), satu bagian = 10 saṅkĕr = 630 hari
// = 640 taṅgal, sehingga letak ṅunaratri éka suṅsaṅ maju 10 taṅgal tiap bagian:
// bagian 1 pĕnaṅgal 14/15 (purnamă, seperti tabel Pengalihan Pangalantaka),
// bagian 2 paṅĕloṅ 9/10, bagian 3 pĕnaṅgal 4/5; tiga bagian = 1890 hari.
// Pangalihan masa depan memajukan ṅunaratri satu hari dengan pasangan taṅgal
// yang sama: Aṅgară Paiṅ → Soma Umanis → Rĕdité Kliwon Suṅsaṅ, lalu Saniscară
// Wagé Juluṅwaṅi, sehingga sejak pangalihan ke-3 (±2366) éka jatuh pada
// juluṅwaṅi (dwi mĕrakih, tri wayaṅ, …); wuku éka mundur satu tiap 7 pangalihan.
// Butuh: sistem/pawukon.js (jd2wuku)
function jd2pengalihanBali(jd) {
  const s = jd2sakaBali(jd);
  if (!s.tanggalNgunaratri) return null;
  // Aṅgară Suṅsaṅ = hari ke-65 (mulai 0) pawukon, maju satu hari tiap pangalihan
  const wukuEka = Math.floor(modulo(65 - jd2pangalihanKeBali(jd), 210) / 7) + 1;
  const sangker = modulo((jd2wuku(jd) - wukuEka) * 9, 10) + 1;  // 9 × 9 ≡ 1 (mod 10)
  const paro = s.keteranganTanggal === 2 || s.keteranganTanggal === 4 ? 2 : 1;
  const t30 = (paro - 1) * 15 + s.tanggalSasih;                 // taṅgal pertama hari itu, 1-30
  const tEka = modulo(t30 - (sangker - 1) * 64, 30);            // taṅgal pada éka bagian ini
  const bagian = { 14: 1, 24: 2, 4: 3 }[tEka] ?? 0;
  return { sangker, bagian };
}

// Urip sasih (indeks = nomor sasih 1-12; sasih sisipan memakai urip sasih yang diulangnya)
const urip_sasihBali = [0, 4, 6, 6, 5, 8, 8, 9, 3, 3, 7, 1, 1];

// Taṅgal hari itu sebagai [{ paro: 1 pĕnaṅgal | 2 paṅĕloṅ, tanggal: 1-15 }]; dua taṅgal
// pada hari ṅunaratri (taṅgal kedua sesudah 15 masuk paro berikutnya)
function sakaBali2tanggalParo(s) {
  const paro = s.keteranganTanggal === 2 || s.keteranganTanggal === 4 ? 2 : 1;
  const hasil = [{ paro, tanggal: s.tanggalSasih }];
  if (s.tanggalNgunaratri) hasil.push({ paro: s.tanggalSasih === 15 ? 3 - paro : paro, tanggal: s.tanggalNgunaratri });
  return hasil;
}

// Tiŧi untuk satu taṅgal: { nama, urip, hari (1-30, daftar_hariTanggalBali) }
// Nama: data/nama-bali.js (daftar_tithiPenanggalBali, daftar_tithiPangelongBali, urip_tanggalBali)
function tanggalParo2tithi({ paro, tanggal }) {
  return {
    nama: (paro === 1 ? daftar_tithiPenanggalBali : daftar_tithiPangelongBali)[tanggal],
    urip: urip_tanggalBali[tanggal],
    hari: (paro - 1) * 15 + tanggal,
  };
}

function jd2tahunSakaBali(jd) {
  return jd2sakaBali(jd).tahunSaka;
}

function jd2sasihBali(jd) {
  return jd2sakaBali(jd).sasih;
}

// Pratitya samutpada (1-12): bergerak mundur dari nomor sasih menurut taṅgal
function jd2pratithiSamutpada(jd) {
  const j = jd2midnight(jd);
  const s = jd2sakaBali(j);
  const ngunaratri = s.tanggalNgunaratri > 0;
  const hari = ngunaratri ? s.tanggalNgunaratri : s.tanggalSasih;
  const penanggal = s.keteranganTanggal === 1 || s.keteranganTanggal === 3;

  let geser = 0;
  if (penanggal) {
    if (hari === 1 && ngunaratri) geser = 0;
    else if (hari >= 1 && hari <= 8) geser = hari - 1;
    else if (hari >= 9 && hari <= 13) geser = hari - 2;
    else if (hari === 14) geser = 11;
    else if (hari === 15) geser = 0;
  } else if (hari === 1 && ngunaratri) {
    if (jd2sasihBali(j + 1) !== s.sasih) geser = -1;
  } else {
    geser = hari >= 13 ? hari - 11 : hari - 1;
  }
  return modulo(s.sasih - 1 - geser, 12) + 1;
}

// ---- Rah, tĕṅgĕk, dan windu ----

// Rah, tĕṅgĕk, dan windu tahun Saka:
//   rah     = ((tahun - 1) mod 12) + 1                 putaran 12 tahun
//   tĕṅgĕk  = ((tahun div 12) + 8) mod 12 + 1          naik satu tiap 12 tahun (pada tahun
//           kelipatan 12, bukan pada rah 1), putaran 12 → 144 tahun; = angka "puluhan"
//           duodesimal dari (tahun - 36), 0 dibaca 12. Dicocokkan dengan kalender cetak:
//           1915 → 12, 1918 → 12, 1940 → 2, 1944 → 3, 1945 → 3, 1948 → 3
//           (1939 tertulis 1, dianggap salah cetak; batas 1943/1944 belum pasti)
//   windu   = MOD(INT((tahun + 9) / 8) - 1; 4) + 1     1 adi … 4 sañcayă
//   dasa    = angka terakhir tahun (0 = 10)             nama: daftar_tahunDasaBali
// Nama tahun putaran 12 (daftar_tahunRolasBali) mengikuti rah pĕṅuñan.
// mis. 1948 → rah 4, tĕṅgĕk 3, windu 4 (sañcayă).
function tahunSakaBali2rahTenggek(tahun) {
  return {
    rah: modulo(tahun - 1, 12) + 1,
    tenggek: modulo(Math.floor(tahun / 12) + 8, 12) + 1,
    windu: modulo(Math.floor((tahun + 9) / 8) - 1, 4) + 1,
    dasa: modulo(tahun - 1, 10) + 1,
  };
}

// ---- Ṅuña sasih ----

// Sasih yang di-ṅuña tiap sasih (baris: sasih 1 kasă … 12 sadă) menurut rah
// pĕṅuñan (kolom 1-12; = rah di atas, sisa Saka dibagi 12 dengan 12 untuk 0).
const _SB_NGUNYA = [
  null,
  [4, 5, 6, 7, 8, 9, 10, 11, 10, 1, 2, 3],
  [5, 4, 3, 6, 7, 8, 9, 12, 2, 12, 10, 11],
  [10, 3, 4, 5, 6, 7, 8, 1, 9, 2, 11, 12],
  [11, 5, 5, 4, 5, 6, 7, 2, 9, 3, 7, 12],
  [12, 4, 7, 4, 8, 5, 6, 3, 4, 9, 8, 2],
  [1, 8, 8, 3, 3, 4, 6, 4, 5, 5, 9, 3],
  [2, 1, 9, 2, 2, 3, 5, 5, 6, 6, 10, 4],
  [3, 9, 10, 12, 1, 2, 4, 6, 7, 7, 11, 5],
  [4, 2, 11, 11, 10, 2, 3, 7, 8, 8, 12, 6],
  [5, 4, 12, 10, 11, 2, 1, 8, 9, 9, 9, 7],
  [6, 6, 9, 1, 12, 3, 12, 9, 12, 10, 2, 8],
  [7, 3, 3, 2, 1, 4, 1, 10, 11, 12, 3, 9],
];

// Nomor sasih yang di-ṅuña sasih itu pada tahun Saka itu ("kasă ṅuña kapat");
// sasih sisipan ikut sasih yang diulangnya
function sasihBali2ngunya(sasih, tahun) {
  return _SB_NGUNYA[sasih][tahunSakaBali2rahTenggek(tahun).rah - 1];
}

// ---- Sasih dalam satu tahun Saka ----

const _sbSimpananTahun = new Map();

// Daftar sasih tahun Saka itu, berurutan mulai kadasă (awal tahun, sehari
// sesudah Tilem Kasaṅa): [{ sasih, sisipan, jdAwal, panjang }]. Biasanya 12,
// 13 bila ada sasih sisipan.
function sasihTahunSakaBali(tahun) {
  if (_sbSimpananTahun.has(tahun)) return _sbSimpananTahun.get(tahun);

  // hari pertama tahun: sekitar Maret tahun Masehi (tahun + 78)
  let jd = greg2JD(tahun + 78, 3, 1);
  while (jd2tahunSakaBali(jd) >= tahun) jd -= 30;
  while (jd2tahunSakaBali(jd) < tahun) jd++;

  const daftar = [];
  for (let s = jd2sakaBali(jd); s.tahunSaka === tahun; s = jd2sakaBali(++jd)) {
    const akhir = daftar[daftar.length - 1];
    if (!akhir || akhir.sasih !== s.sasih || akhir.sisipan !== s.sisipan) {
      daftar.push({ sasih: s.sasih, sisipan: s.sisipan, jdAwal: jd, panjang: 0 });
    }
    daftar[daftar.length - 1].panjang++;
  }
  _sbSimpananTahun.set(tahun, daftar);
  return daftar;
}

// Urutan sasih (1..12/13) dalam tahun Saka tempat JD itu berada
function jd2urutanSasihBali(jd) {
  const j = jd2midnight(jd);
  const daftar = sasihTahunSakaBali(jd2tahunSakaBali(j));
  let i = daftar.length - 1;
  while (i > 0 && daftar[i].jdAwal > j) i--;
  return i + 1;
}

// JD hari pertama sasih ke-urutan (1..12/13) dalam tahun Saka
function urutanSasihBali2jd(urutan, tahun) {
  return sasihTahunSakaBali(tahun)[urutan - 1].jdAwal;
}