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
// Par̀wwéṣa (penguasa par̀wwa) dihitung dengan kaidah Khaṇḍakhādyaka yang dikutip
// al-Bīrūnī (India, bab LX), lihat jd2parwesaJawaKuno, dan secara astronomis
// (batas pada pūrṇimā gerhana, gerhana Bulan menurut Meeus), lihat parwaAstronomis.
//
// Butuh: inti/tanggal.js (greg2JD, julian2JD), sistem/astronomi.js
// Nama: data/nama-jyotisa.js
// =============================================================================

const _JYOTISA_LEBAR_27 = 40 / 3;   // 13°20′

const _kunciLokasi = l => `${l.lintang}|${l.bujur}|${l.elevasi}|${l.zona}`;

// Unsur pañcāṅga pada saat jdUT (beserta sudut mentahnya, untuk interpolasi)
function jdUT2pancanga(jdUT) {
  const elongasi = jd2elongasi(jdUT);
  const bulan = jd2bujurSiderisBulan(jdUT);
  const matahari = jd2bujurSiderisMatahari(jdUT);
  const yoga = (matahari + bulan) % 360;
  const tithi = Math.floor(elongasi / 12) + 1;
  return {
    tithi,
    paksa: tithi <= 15 ? 1 : 2,
    tithiPaksa: ((tithi - 1) % 15) + 1,
    karana: Math.floor(elongasi / 6) + 1,
    naksatra: Math.floor(bulan / _JYOTISA_LEBAR_27) + 1,
    rasiBulan: Math.floor(bulan / 30) + 1,
    yoga: Math.floor(yoga / _JYOTISA_LEBAR_27) + 1,
    sudut: { elongasi, bulan, yoga },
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

// ---- Rangkaian unsur dalam satu hari (terbit sampai terbit berikutnya) ----

// Sudut penentu tiap unsur (tithi dan karaṇa sama-sama elongasi) dan lebar satu unsur
const _SUDUT_JYOTISA = {
  elongasi: jd => jd2elongasi(jd),
  bulan: jd => jd2bujurSiderisBulan(jd),
  yoga: jd => (jd2bujurSiderisMatahari(jd) + jd2bujurSiderisBulan(jd)) % 360,
};
const _UNSUR_JYOTISA = {
  tithi:    { sudut: "elongasi", lebar: 12, jumlah: 30 },
  karana:   { sudut: "elongasi", lebar: 6, jumlah: 60 },
  naksatra: { sudut: "bulan", lebar: _JYOTISA_LEBAR_27, jumlah: 27 },
  rasiBulan: { sudut: "bulan", lebar: 30, jumlah: 12 },       // candꭉa⹝rāšī
  yoga:     { sudut: "yoga", lebar: _JYOTISA_LEBAR_27, jumlah: 27 },
};

// Polinomial Lagrange melalui titik (x[i], y[i]) beserta turunannya di x
function _lagrange(x, y, t) {
  let nilai = 0, turunan = 0;
  for (let i = 0; i < x.length; i++) {
    let li = 1, dli = 0;
    for (let j = 0; j < x.length; j++) {
      if (j === i) continue;
      let hasil = 1 / (x[i] - x[j]);
      for (let m = 0; m < x.length; m++) if (m !== i && m !== j) hasil *= (t - x[m]) / (x[i] - x[m]);
      dli += hasil;
      li *= (t - x[j]) / (x[i] - x[j]);
    }
    nilai += y[i] * li;
    turunan += y[i] * dli;
  }
  return [nilai, turunan];
}

const _jyotisaSimpananRangkaian = new Map();

// Unsur-unsur yang berlaku dari Matahari terbit hari itu sampai terbit berikutnya:
//   { jdTerbit, jdTerbitBerikut, tithi: [{ nomor, jdAkhir }], naksatra: […], rasiBulan: […],
//     yoga: […], karana: […] }
// jdAkhir null untuk unsur yang masih berlaku saat terbit berikutnya.
// Saat batas diperkirakan dari interpolasi kubik sudut pada empat terbit
// berurutan, lalu dikoreksi sekali dengan sudut presisi (ketelitian beberapa detik).
function jd2rangkaianJawaKuno(jdTanggal, lokasi = LOKASI_BAWAAN) {
  const kunci = `${jd2midnight(jdTanggal)}|${_kunciLokasi(lokasi)}`;
  if (_jyotisaSimpananRangkaian.has(kunci)) return _jyotisaSimpananRangkaian.get(kunci);

  const titik = [-1, 0, 1, 2].map(i => jd2pancangaJawaKuno(jdTanggal + i, lokasi));
  const waktu = titik.map(p => p.jdTerbit);
  const hasil = { jdTerbit: waktu[1], jdTerbitBerikut: waktu[2] };

  for (const [nama, u] of Object.entries(_UNSUR_JYOTISA)) {
    // sudut dibuat bersambung (tidak kembali ke 0 sesudah 360)
    const sudut = titik.map(p => p.sudut[u.sudut]);
    for (let i = 1; i < 4; i++) while (sudut[i] < sudut[i - 1]) sudut[i] += 360;

    const daftar = [];
    let n = titik[1][nama];
    let target = (Math.floor(sudut[1] / u.lebar) + 1) * u.lebar;
    for (; target <= sudut[2]; target += u.lebar) {
      // perkiraan dari polinomial (Newton), lalu satu koreksi dengan sudut presisi
      let jd = waktu[1] + (target - sudut[1]) / (sudut[2] - sudut[1]) * (waktu[2] - waktu[1]);
      let laju = 0;
      for (let i = 0; i < 6; i++) {
        const [nilai, turunan] = _lagrange(waktu, sudut, jd);
        laju = turunan;
        jd -= (nilai - target) / turunan;
      }
      jd -= _n180(_SUDUT_JYOTISA[u.sudut](jd) - (target % 360)) / laju;
      daftar.push({ nomor: n, jdAkhir: jd });
      n = (n % u.jumlah) + 1;
    }
    daftar.push({ nomor: n, jdAkhir: null });
    hasil[nama] = daftar;
  }
  _jyotisaSimpananRangkaian.set(kunci, hasil);
  return hasil;
}

// ---- Lagna dan muhūrta ----

// Rāśi (1 meša … 12 mīna) lagna yang sedang terbit saat Matahari terbit
function jd2lagnaTerbitJawaKuno(jdTanggal, lokasi = LOKASI_BAWAAN) {
  const terbit = jd2pancangaJawaKuno(jdTanggal, lokasi).jdTerbit;
  return Math.floor(jd2bujurAsendenSideris(terbit, lokasi) / 30) + 1;
}

// Akhir ke-12 lagna (rāśi asenden) hari itu, berurutan mulai rasiPertama; akhir
// rasiPertama yang dipakai adalah yang paling dekat dengan Matahari terbit
// (boleh sebelum terbit). terbit = true untuk lagna yang memuat saat terbit.
//   [{ rasi, jdAkhir, terbit }]
function jd2akhirLagnaJawaKuno(jdTanggal, rasiPertama, lokasi = LOKASI_BAWAAN) {
  const jdTerbit = jd2pancangaJawaKuno(jdTanggal, lokasi).jdTerbit;
  const rasi = Array.from({ length: 12 }, (_, i) => ((rasiPertama - 1 + i) % 12) + 1);
  // akhir rāśi r = asenden mencapai r × 30° (awal rāśi berikutnya)
  const [maju] = saatAsendenSideris([rasiPertama * 30 % 360], jdTerbit, lokasi);
  const hariSideris = 360 / 360.98564736629;
  const pertama = maju - jdTerbit > hariSideris / 2 ? maju - hariSideris : maju;
  const saat = saatAsendenSideris(rasi.map(r => r * 30 % 360), pertama - 1 / 1440, lokasi);
  const hasil = rasi.map((r, i) => ({ rasi: r, jdAkhir: saat[i], terbit: false }));
  const memuatTerbit = hasil.find(l => l.jdAkhir > jdTerbit);
  if (memuatTerbit) memuatTerbit.terbit = true;
  return hasil;
}

// 15 muhūrta siang (terbit sampai terbenam) dan 15 muhūrta malam (terbenam
// sampai terbit berikutnya): saat mulai { siang, malam } dan saat berakhirnya
// { akhirSiang, akhirMalam }, masing-masing [jd × 15]. akhirSiang[14] =
// terbenam, akhirMalam[14] = terbit berikutnya.
function jd2muhurtaJawaKuno(jdTanggal, lokasi = LOKASI_BAWAAN) {
  const terbit = jd2pancangaJawaKuno(jdTanggal, lokasi).jdTerbit;
  const terbitBerikut = jd2pancangaJawaKuno(jdTanggal + 1, lokasi).jdTerbit;
  const terbenam = jdTerbenamMatahari(jdTanggal, lokasi) ?? (terbit + terbitBerikut) / 2;
  const bagi = (a, b, geser = 0) => Array.from({ length: 15 }, (_, i) => a + (b - a) * (i + geser) / 15);
  return {
    siang: bagi(terbit, terbenam), malam: bagi(terbenam, terbitBerikut),
    akhirSiang: bagi(terbit, terbenam, 1), akhirMalam: bagi(terbenam, terbitBerikut, 1),
  };
}

// Tanggal sipil pertama yang Matahari terbitnya sesudah saat jdUT
function jdHariSesudah(jdUT, lokasi = LOKASI_BAWAAN) {
  const tanggal = jdUT2tanggal(jdUT, lokasi);
  const terbit = jdTerbitMatahari(tanggal, lokasi) ?? jdTengahMalamUT(tanggal, lokasi) + 0.25;
  return terbit > jdUT ? tanggal : tanggal + 1;
}

// ---- Era tahun dan r̥̈tu ----

// Angka tahun era lain dari tahun Šaka (berjalan): sañjaya = Šaka - 638,
// wikꭉama = Šaka + 135, kali⹝yuga = Šaka + 3180
function tahunSaka2eraJawaKuno(tahunSaka) {
  return { sanjaya: tahunSaka - 638, wikrama: tahunSaka + 135, kaliyuga: tahunSaka + 3180 };
}

// R̥̈tu bulan amānta ke-bulan (1 cꜽtꭉa … 12 phalguna): dua bulan tiap r̥̈tu
// (1 wasanta … 6 šišira); bulan adhika ikut bulan yang diulangnya
function bulanJawaKuno2rtu(bulan) {
  return Math.ceil(bulan / 2);
}

// ---- Saṅkrānti dan äyana ----

// Rāśi sideris Matahari (1 meša … 12 mīna) pada saat jdUT
function jd2rasiMatahari(jdUT) {
  return Math.floor(jd2bujurSiderisMatahari(jdUT) / 30) + 1;
}

// Saṅkrānti (Matahari masuk rāśi baru) dalam [jdAwal, jdAkhir), JD UT:
//   [{ rasi (rāśi yang dimasuki), jdUT }]
function saatSankranti(jdAwal, jdAkhir) {
  const hasil = [];
  let rasi = jd2rasiMatahari(jdAwal), jd = jdAwal;
  for (;;) {
    const masuk = rasi % 12 + 1;
    jd = saatBujurSiderisMatahari((masuk - 1) * 30, jd);
    if (jd >= jdAkhir) return hasil;
    hasil.push({ rasi: masuk, jdUT: jd });
    rasi = masuk;
  }
}

// Äyana menurut rāśi sideris Matahari: 1 üttarâyana (makara … miŧuna, mulai makara
// saṅkrānti), 2 dakṣiṇâyana (kar̀kka … đanuḥ, mulai kar̀kka saṅkrānti)
function rasi2ayana(rasi) {
  return rasi >= 4 && rasi <= 9 ? 2 : 1;
}

// ---- Par̀wwa dan par̀wwéṣa (Khaṇḍakhādyaka) ----
//
// Kaidah Khaṇḍakhādyaka menurut al-Bīrūnī (India, bab LX):
//   tulis ahargaṇa A di dua tempat; kalikan yang satu dengan 50, bagi 1296
//   (pecahan ≥ ½ dibulatkan ke atas), tambah 1063, tambah A yang kedua, bagi 180.
//   Hasil bagi = banyaknya par̀wwa yang telah lewat; hasil bagi mod 7 = jarak
//   par̀wwa ini dari par̀wwa bꭉahmā. Sisa bagi (0-179) = bagian par̀wwa yang telah
//   lewat; bila 180 - sisa < 15, gerhana Bulan mungkin terjadi.
// Bilangan S = A + 50A/1296 + 1063 bertambah 1,03858 per hari: itu gerak
// Matahari terhadap simpul Bulan (rāhu) dalam derajat, sehingga satu par̀wwa
// (180) = 173,31 hari, setengah tahun gerhana. Pada awal 665 S mod 360 = 343°,
// sama dengan selisih bujur rata-rata Matahari dan simpul saat itu (342,8°).
//
// Ahargaṇa Khaṇḍakhādyaka dihitung dari tengah malam rata-rata 22/23 Maret 665
// Julian (Ujjayinī), hari Minggu, Šaka 587.

const KHANDAKHADYAKA_EPOCH_JD = julian2JD(665, 3, 23);

// Ahargaṇa Khaṇḍakhādyaka: hari sipil sejak 23-3-665 J (hari itu 0)
function jd2aharganaKhandakhadyaka(jd) {
  return jd2midnight(jd) - KHANDAKHADYAKA_EPOCH_JD;
}

// Par̀wwa tempat tanggal itu berada:
//   { ahargana, parwa (banyaknya par̀wwa yang telah lewat), parwesa (1 bꭉahmā …
//     7 yama; nama: daftar_parwesa), lewat (0-179), sisa (180 - lewat),
//     grahana (sisa < 15: gerhana Bulan mungkin) }
function jd2parwesaJawaKuno(jd) {
  const A = jd2aharganaKhandakhadyaka(jd);
  const S = A + Math.floor(A * 50 / 1296 + 0.5) + 1063;
  const parwa = Math.floor(S / 180);
  const lewat = S - parwa * 180;
  return { ahargana: A, parwa, parwesa: modulo(parwa, 7) + 1, lewat, sisa: 180 - lewat, grahana: 180 - lewat < 15 };
}

// Rentang hari sebuah par̀wwa: { jdAwal, jdAkhir, jdGrahana (hari pertama dengan
// sisa < 15, sampai jdAkhir) }
function parwaJawaKuno2rentang(parwa) {
  const S = A => A + Math.floor(A * 50 / 1296 + 0.5) + 1063;
  // hari pertama yang S-nya mencapai batas b (S naik 1 atau 2 per hari)
  const hariPertama = b => {
    let A = Math.floor((b - 1063) * 1296 / 1346);
    while (S(A) < b) A++;
    while (S(A - 1) >= b) A--;
    return KHANDAKHADYAKA_EPOCH_JD + A;
  };
  const jdAwal = hariPertama(parwa * 180), jdAkhir = hariPertama((parwa + 1) * 180) - 1;
  return { jdAwal, jdAkhir, jdGrahana: hariPertama(parwa * 180 + 166) };
}

// ---- Par̀wwa astronomis ----
//
// Padanan modern par̀wwa adalah setengah tahun gerhana (173,31 hari): Matahari
// berpindah dari satu simpul Bulan ke simpul lainnya, dan di sekitar tiap
// lintasan simpul ada musim gerhana. Mengikuti definisi al-Bīrūnī (par̀wwa = selang
// yang di awal dan akhirnya terjadi gerhana Bulan), batas par̀wwa astronomis adalah
// saat PŪRṆIMĀ GERHANA tiap musim, yaitu purnama yang paling dekat dengan simpul
// (jarak Matahari dari simpul paling dekat 0/180°), baik gerhananya terjadi maupun
// tidak. Gerhana pada purnama itu menutup par̀wwa yang berakhir di situ, seperti
// "sisa < 15" Khaṇḍakhādyaka; gerhana lain dalam musim yang sama (purnama
// sebelum/sesudahnya, jarang, selalu penumbra) ikut par̀wwa tempat ia jatuh.
//
// Nomor par̀wwa (dan par̀wwéṣa) diambil dari par̀wwa Khaṇḍakhādyaka yang batasnya
// paling dekat dengan pūrṇimā gerhana itu, sehingga giliran bꭉahmā … yama sama.
// Panjang par̀wwa astronomis 5 atau 6 bulan sinodis.

// Purnama penutup musim gerhana ke-m (jarak simpul / 180 dibulatkan):
// nomor bulan baru k (purnama sesudahnya) dan saatnya
const _musimGerhana = new Map();
function _purnamaMusim(m) {
  if (_musimGerhana.has(m)) return _musimGerhana.get(m);
  const laju = 390.67050284 - 360;                         // derajat per bulan sinodis
  let k = Math.round((180 * m - jarakSimpulPurnama(0)) / laju);
  const jarak = j => Math.abs(jarakSimpulPurnama(j) - 180 * m);
  while (jarak(k - 1) < jarak(k)) k--;
  while (jarak(k + 1) < jarak(k)) k++;
  const hasil = { k, jdUT: jdPurnama(k) };
  _musimGerhana.set(m, hasil);
  return hasil;
}

// Nomor par̀wwa Khaṇḍakhādyaka yang batas akhirnya paling dekat dengan saat jdUT
function _parwaKhandakhadyakaTerdekat(jdUT) {
  const p = jd2parwesaJawaKuno(jdUT);
  return Math.round((p.parwa * 180 + p.lewat) / 180) - 1;
}

// Musim gerhana tempat par̀wwa ke-parwa berakhir
function _musimParwa(parwa) {
  const kk = parwaJawaKuno2rentang(parwa).jdAkhir;
  let m = Math.round(jarakSimpulPurnama(jd2nomorBulanBaru(kk)) / 180);
  while (_parwaKhandakhadyakaTerdekat(_purnamaMusim(m).jdUT) > parwa) m--;
  while (_parwaKhandakhadyakaTerdekat(_purnamaMusim(m).jdUT) < parwa) m++;
  return m;
}

// Par̀wwa astronomis ke-parwa:
//   { parwa, parwesa (1 bꭉahmā … 7 yama), jdAwal, jdAkhir (saat pūrṇimā gerhana
//     pembuka dan penutup, JD UT), gerhana: [hasil gerhanaBulan + { k }] dalam
//     (jdAwal, jdAkhir] berurutan; yang terakhir, bila jdUT-nya penutup, adalah
//     gerhana penutup par̀wwa }
function parwaAstronomis(parwa) {
  const m = _musimParwa(parwa);
  const awal = _purnamaMusim(m - 1), akhir = _purnamaMusim(m);
  const gerhana = [];
  for (let k = awal.k + 1; k <= akhir.k; k++) {
    const g = gerhanaBulan(k);
    if (g) gerhana.push({ ...g, k, penutup: k === akhir.k });
  }
  return { parwa, parwesa: modulo(parwa, 7) + 1, jdAwal: awal.jdUT, jdAkhir: akhir.jdUT, gerhana };
}

// Par̀wwa astronomis yang berlaku pada saat jdUT (par̀wwa = (pūrṇimā pembuka, pūrṇimā penutup])
function jd2parwaAstronomis(jdUT) {
  let p = _parwaKhandakhadyakaTerdekat(jdUT) + 1;
  while (parwaAstronomis(p - 1).jdAkhir >= jdUT) p--;
  while (parwaAstronomis(p).jdAkhir < jdUT) p++;
  return parwaAstronomis(p);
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