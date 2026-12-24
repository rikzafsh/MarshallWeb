// =============================================================================
// primbon/dewasa-bali-mesin.js - ala-ayuning dewasa Bali dan pemilihan dewasa ayu
//
// jd2dewasaBali(jd)          dewasa yang berlaku pada hari itu
// cariDewasaAyu(id, a, b)    hari-hari baik untuk satu kegiatan dalam rentang JD
//
// Penilaian satu hari untuk kegiatan k (induk = kegiatan yang lebih umum, mis.
// menanam untuk menanam padi; lihat DAFTAR_KEGIATAN_BALI):
//   - dewasa yang menyebut k atau induknya sebagai kegiatan buruk menggugurkan hari
//     itu (larangan);
//   - selain itu skor = 2 × (dewasa yang menyebut k baik) + 1 × (dewasa yang menyebut
//     induk k baik, atau ayu-umum) − 1 × (dewasa ala-umum yang tidak menyebut k baik);
//   - hari dengan skor ≥ DEWASA_SKOR_MINIMAL ditampilkan, diurutkan dari skor terbesar.
// Bila kegiatan punya aturan Suartha (primbon/dewasa-bali-suartha.js), sebutan
// sumber itu mendahului kegunaan umum dewasa yang sama: anjuran +2 (unsur wewaran
// seperti hari atau sasih +1), waspada −1, hindari menggugurkan hari itu.
//
// Butuh: inti/tanggal.js, sistem/pawukon.js, sistem/pawukon-bali.js, sistem/saka-bali.js,
//        primbon/rahinan-bali.js, primbon/dewasa-bali.js (DEWASA_BALI, DAFTAR_KEGIATAN_BALI),
//        primbon/dewasa-bali-suartha.js (opsional)
// =============================================================================

const DEWASA_SKOR_MINIMAL = 2;

// Unsur kalender Bali satu hari yang dipakai syarat dewasa
function _dewasaUnsur(jd) {
  const s = jd2sakaBali(jd);
  const pangelong = s.keteranganTanggal === 2 || s.keteranganTanggal === 4;
  return {
    w2: jd2w2Bali(jd), w3: jd2w3(jd), w4: jd2w4(jd), w5: jd2w5(jd), w6: jd2w6(jd), w7: jd2w7(jd),
    w8: jd2w8Bali(jd), w9: jd2w9(jd), w10: jd2w10Bali(jd), wuku: jd2wuku(jd),
    ingkel: jd2ingkel(jd), jejepan: jd2jejepan(jd), watekMadya: jd2watekMadya(jd), jd,
    sasih: s.sasih, pangelong,
    // pada hari ṅunaratri satu hari memuat dua taṅgal
    tanggal: [s.tanggalSasih, s.tanggalNgunaratri].filter(Boolean),
    purnama: s.keteranganTanggal === 3, tilem: s.keteranganTanggal === 4,
  };
}

function _dewasaCocok(syarat, u) {
  for (const [kunci, nilai] of Object.entries(syarat)) {
    switch (kunci) {
      // nilai 0: sembarang taṅgal pada paro itu
      case "penanggal": if (u.pangelong || (nilai && !u.tanggal.includes(nilai))) return false; break;
      case "pangelong": if (!u.pangelong || (nilai && !u.tanggal.includes(nilai))) return false; break;
      case "purnama":   if (!u.purnama) return false; break;
      case "tilem":     if (!u.tilem) return false; break;
      case "tanggalSasih": if (!u.tanggal.includes(u.sasih)) return false; break;
      case "ngunaratri15": if (u.tanggal.length < 2 || !u.tanggal.includes(15)) return false; break;
      case "rahinan":   if (!jd2rahinanBali(u.jd).length) return false; break;
      default:          if (u[kunci] !== nilai) return false;
    }
  }
  return true;
}

const _dewasaSimpanan = new Map();

// Dewasa (entri DEWASA_BALI) yang berlaku pada hari itu, berurutan seperti daftarnya
function jd2dewasaBali(jd) {
  const j = jd2midnight(jd);
  if (_dewasaSimpanan.has(j)) return _dewasaSimpanan.get(j);
  if (_dewasaSimpanan.size > 2000) _dewasaSimpanan.clear();
  const u = _dewasaUnsur(j);
  const hasil = DEWASA_BALI.filter(d => d.syarat.some(s => _dewasaCocok(s, u)));
  _dewasaSimpanan.set(j, hasil);
  return hasil;
}

// Dewasa hari itu yang jatuh karena taṅgal: Map nama → "penanggal" | "pangelong"
// (alternatif syarat yang cocok memuat penanggal/purnama atau pangelong/tilem).
function dewasaTanggalBali(jd) {
  const u = _dewasaUnsur(jd2midnight(jd)), hasil = new Map();
  for (const d of jd2dewasaBali(jd)) {
    const cocok = d.syarat.filter(s => _dewasaCocok(s, u));
    if (cocok.some(s => "penanggal" in s || s.purnama)) hasil.set(d.nama, "penanggal");
    else if (cocok.some(s => "pangelong" in s || s.tilem)) hasil.set(d.nama, "pangelong");
  }
  return hasil;
}

// Penilaian satu hari untuk satu kegiatan:
//   { skor, baik: [nama dewasa], umum: [ayu-umum], ala: [ala-umum], larangan: [nama dewasa] }
const _dewasaInduk = (() => {
  const induk = {};
  for (const g of DAFTAR_KEGIATAN_BALI) for (const k of g.items) if (k.induk) induk[k.id] = k.induk;
  return id => induk[id] ?? null;
})();

// Aturan Suartha per kegiatan: { id: { anjuran: [{ nama, bobot, cek }], hindari, waspada } }
const _dewasaSuartha = (() => {
  const hasil = {};
  if (typeof ATURAN_SUARTHA === "undefined") return hasil;
  const namaDewasa = new Set(DEWASA_BALI.map(d => d.nama));
  const urai = nama => {
    if (KELOMPOK_SUARTHA[nama]) return KELOMPOK_SUARTHA[nama]().flatMap(urai);
    if (namaDewasa.has(nama)) return [{ nama, bobot: 2, cek: (jd, aktif) => aktif.has(nama) }];
    const s = SYARAT_SUARTHA[nama];
    if (s) return [{ nama, bobot: s.jenis === "wewaran" ? 1 : 2, cek: jd => s.syarat.some(x => _dewasaCocok(x, _dewasaUnsur(jd))) }];
    return [];                                    // BELUM_DIKETAHUI_SUARTHA
  };
  for (const a of ATURAN_SUARTHA) for (const id of a.untuk) {
    const h = hasil[id] ??= { anjuran: [], hindari: [], waspada: [] };
    for (const jenis of ["anjuran", "hindari", "waspada"]) {
      for (const n of (a[jenis] ?? []).flatMap(urai)) if (!h[jenis].some(x => x.nama === n.nama)) h[jenis].push(n);
    }
  }
  return hasil;
})();

function nilaiDewasaBali(jd, id) {
  const hasil = { skor: 0, baik: [], umum: [], ala: [], larangan: [] };
  const induk = _dewasaInduk(id);
  const dewasa = jd2dewasaBali(jd);
  const aturan = _dewasaSuartha[id];
  const disebut = new Set();
  if (aturan) {
    const aktif = new Set(dewasa.map(d => d.nama));
    for (const a of aturan.anjuran) if (a.cek(jd, aktif)) { hasil.baik.push(a.nama); hasil.skor += a.bobot; }
    for (const a of aturan.waspada) if (a.cek(jd, aktif)) { hasil.ala.push(a.nama); hasil.skor -= 1; }
    for (const a of aturan.hindari) if (a.cek(jd, aktif)) hasil.larangan.push(a.nama);
    for (const jenis of ["anjuran", "hindari", "waspada"]) for (const a of aturan[jenis]) disebut.add(a.nama);
  }
  for (const d of dewasa) {
    if (disebut.has(d.nama)) continue;           // sudah dinilai menurut aturan Suartha
    if (d.buruk.includes(id) || (induk && d.buruk.includes(induk) && !d.baik.includes(id))) hasil.larangan.push(d.nama);
    else if (d.baik.includes(id)) { hasil.baik.push(d.nama); hasil.skor += 2; }
    else if (d.umum > 0 || (induk && d.baik.includes(induk))) { hasil.umum.push(d.nama); hasil.skor += 1; }
    else if (d.umum < 0) { hasil.ala.push(d.nama); hasil.skor -= 1; }
  }
  return hasil;
}

// Hari baik untuk kegiatan id dalam [jdAwal, jdAkhir]:
//   [{ jd, skor, baik, umum, ala }] diurutkan dari skor terbesar (lalu tanggal)
function cariDewasaAyu(id, jdAwal, jdAkhir, skorMinimal = DEWASA_SKOR_MINIMAL) {
  const hasil = [];
  for (let jd = jdAwal; jd <= jdAkhir; jd++) {
    const n = nilaiDewasaBali(jd, id);
    if (n.larangan.length || n.skor < skorMinimal) continue;
    hasil.push({ jd, skor: n.skor, baik: n.baik, umum: n.umum, ala: n.ala });
  }
  return hasil.sort((a, b) => b.skor - a.skor || a.jd - b.jd);
}