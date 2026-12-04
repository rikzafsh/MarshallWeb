// =============================================================================
// ATURAN HARI BAIK (struktur ringkas)
//
// Dua bagian:
//   1. FAKTOR           : cara menghitung tiap unsur kalender dari satu hari (JD). Ditulis SEKALI.
//   2. ATURAN_KEGUNAAN  : per kegiatan, daftar kriteria. Satu kriteria = satu baris.
//
// Menambah kriteria ke suatu kegiatan cukup satu baris di daftar 'kriteria':
//     { f: 'wuku', bobot: 6, nilai: { 26: 4, 12: -4 }, ket: 'KPBA 303' },
//
//   f       nama faktor di FAKTOR (wajib)
//   bobot   bobot angka (wajib; 0 = tidak berpengaruh)
//   nilai   { indeks: nilai }. Indeks yang tidak ditulis bernilai 0 (tidak ada aturan).
//           Untuk faktor ya/tidak (hasil 0/1) cukup satu angka: nilai: -4
//   ket     catatan sumber/keterangan (opsional, ikut tampil di rincian hasil)
//   larangan true = bila nilainya negatif, hari itu DIGUGURKAN dari hasil berapa pun
//           skornya (opsional, bawaan: tidak ada yang bersifat larangan keras)
//
// Pewarisan: kegiatan boleh diberi  induk: 'nama_kegiatan'  (di samping 'kriteria').
// Semua nilai NEGATIF induk (dan induk dari induknya) ikut dihitung untuk anak,
// dengan bobot BOBOT_WARISAN; nilai positif induk tidak diwariskan. Bila anak punya
// nilai sendiri untuk faktor dan indeks yang sama, nilai anak yang dipakai.
// Susunan saat ini: nenandur -> semua nandur_*; umum -> semua kegiatan tĕtanèn.
//
// Menambah faktor baru: tambahkan satu baris di FAKTOR, lalu pakai namanya di 'f'.
// Kesalahan penulisan (nama faktor salah, bobot hilang, dsb.) dilaporkan di console
// oleh validator di hari-baik-mesin.js, bukan menghasilkan skor yang salah secara diam-diam.
// Nilai mengikuti Sheet1 Wariga_Gemet.xlsx. Aturan bobot:
//   6 = wariga gĕmĕt (faktor np/wuku) atau kriteria yang semua nilainya negatif
//   4 = kriteria lainnya

const BOBOT_WARISAN = 6;   // nilai warisan induk selalu negatif -> bobot larangan
// =============================================================================

const FAKTOR = {
  np: jd => jd2np(jd),
  wuku: jd => jd2wuku(jd),
  w7: jd => jd2w7(jd),
  w6: jd => jd2w6(jd),
  neptu_mod4: jd => ((jd2neptu75w(jd)-1)%4)+1,
  neptu_mod5: jd => ((jd2neptu75w(jd)-1)%5)+1,
  ringkelWuku: jd => jd2ringkelWuku(jd),
  bulanJawa: jd => jd2bulanJawa(jd),
  bulanMangsa: jd => jd2pranataMangsa(jd).bulanMangsa,
  dinaTaliwangke: jd => dinaTaliwangke(jd).result ? 1 : 0,
  dinaAla: jd => dinaAla(jd).result ? 1 : 0,
  dinaTanpaTanggal: jd => dinaTanpaTanggal(jd).result ? 1 : 0,
  sasiRahayu: jd => sasiRahayu(jd).result ? 1 : 0,
  sasiSarju: jd => sasiSarju(jd).result ? 1 : 0,
  sangaringWarsa: jd => sangaringWarsa(jd).result ? 1 : 0,
  sangaringTanggal: jd => sangaringTanggal(jd).result ? 1 : 0,
  naasingParaNabi: jd => naasingParaNabi(jd).result ? 1 : 0,
  rakam: jd => jd2rakam(jd),
  w8: jd => jd2w8(jd),
  w9: jd => jd2w9(jd),
  tahunTetanen: (() => {
    const taunTetanen = [0, 6, 4, 7, 5, 1, 2, 3, 6];
    return jd => jd2w7(jd) == taunTetanen[jd2noTahunJawa(jd)] ? 1 : 0;
  })(),
  w5: jd => jd2w5(jd),
  pancasudaPawukon: jd => jd2pancasudaPawukon(jd),
  dinaSamparwangke: jd => dinaSamparwangke(jd).result ? 1 : 0,
  kunarpaningWarsa: jd => kunarpaningWarsa(jd).result ? 1 : 0,
  supitWarsa: jd => supitWarsa(jd).result ? 1 : 0,
  telasanWarsa: jd => telasanWarsa(jd).result ? 1 : 0,
  taliwangkeWarsa: jd => taliwangkeWarsa(jd).result ? 1 : 0,
  patiUripingSasi: jd => ({ "sasi kaṅ bĕcik": 1, "sasi kaṅ ålå": 2 }[patiUripingSasi(jd).data[0]?.name] || 0),
  sasiSunya: jd => sasiSunya(jd).result ? 1 : 0,
  laranganSasi: jd => laranganSasi(jd).result ? 1 : 0,
  dinaAla2: jd => dinaAla2(jd).result ? 1 : 0,
  sangaringSasi: jd => sangaringSasi(jd).result ? 1 : 0,
  naasingTanggal: jd => naasingTanggal(jd).result ? 1 : 0,
  sarikAgung: jd => sarikAgung(jd).result ? 1 : 0,
  bangasPadewan: jd => bangasPadewan(jd).result ? 1 : 0,
  taliwangkeSasi: jd => taliwangkeSasi(jd).result ? 1 : 0,
  pancaWuku: jd => jd2pancaWuku(jd),
  neptu_kurang6_mod6: jd => ((jd2neptu75w(jd)-1-6)%6)+1,
  neptu_kurang6_mod4: jd => modulo(jd2neptu75w(jd) - 1 - 6, 4) + 1,   // (neptu - 6) mod 4, KPBA 206
  tanggal_mod5: jd => ((jd2tanggalJawa(jd)-1)%5)+1,
  tanggal_mod7: jd => ((jd2tanggalJawa(jd)-1)%7)+1,
  tanggal: jd => jd2tanggalJawa(jd),
  tanggal_mod4: jd => ((jd2tanggalJawa(jd)-1)%4)+1,
  kertaaji_mod4: (() => {
    const kertaaji_w7 = [0, 6, 4, 3, 6, 5, 7, 8];
    const kertaaji_w5 = [0, 5, 9, 7, 4, 8];
    return jd => (((kertaaji_w7[jd2w7(jd)] + kertaaji_w5[jd2w5(jd)]) - 1) % 4) + 1;
  })(),
  neptu_mod6: jd => ((jd2neptu75w(jd)-1)%6)+1,
  neptu_mod3: jd => ((jd2neptu75w(jd)-1)%3)+1,   // DJG p. 171
  neptu_mod7: jd => ((jd2neptu75w(jd)-1)%7)+1,   // BP p. 6, DJG 17 (neptu 5437869 + 59748)
  neptu_kurang6_mod5: jd => modulo(jd2neptu75w(jd) - 1 - 6, 5) + 1,   // (neptu - 6) mod 5, DJG 19
  anggaraKasih: jd => anggaraKasih(jd).result ? 1 : 0,   // PPDP 27
  dhendhanKukudan: jd => dhendhanKukudan(jd).result ? 1 : 0,   // duṅulan, PPDP 27
  // Sĕṅkan turunan (PPDP 26), urutan seperti di Wariga_Gemet.xlsx:
  // 1-2 srigati, 3-4 asu ajag, 5-6 sapi gumaraṅ, 7-8 cèlèṅ dumaluṅ (tĕmbaluṅ), 9-10 kuṭilå pas;
  // nomor ganjil = tumurun, genap = sumĕṅkå
  sengkanTurunan: (() => {
    const urutan = ["srigati", "asu ajag", "sapi gumaraṅ", "cèlèṅ dumaluṅ", "kuṭilå pas"];
    return jd => {
      const nama = sengkanTurunan(jd).data[0]?.name;
      if (!nama) return 0;
      const i = urutan.findIndex(awal => nama.startsWith(awal));
      return i < 0 ? 0 : i * 2 + (nama.endsWith("tumurun") ? 1 : 2);
    };
  })(),
};

const ATURAN_KEGUNAAN = {

  mantu: {
    kriteria: [
      { f: 'bulanJawa', bobot: 4, nilai: { 1: -6, 2: -2, 3: -8, 4: -2, 5: -2, 6: 6, 7: 6, 8: 8, 9: -6, 10: -2, 11: -6, 12: 6 }, ket: 'KPBA 33' },
      { f: 'dinaTaliwangke', bobot: 6, nilai: -4, ket: 'taliwangke' },
      { f: 'dinaSamparwangke', bobot: 6, nilai: -4, ket: 'samparwangke' },
      { f: 'dinaAla', bobot: 6, nilai: -4, ket: 'dina ala' },
      { f: 'dinaTanpaTanggal', bobot: 6, nilai: -6, ket: 'dina tanpa tanggal' },
      { f: 'sasiRahayu', bobot: 4, nilai: 8, ket: 'sasi rahayu' },
      { f: 'sasiSarju', bobot: 4, nilai: 4, ket: 'sasi sarju' },
      { f: 'kunarpaningWarsa', bobot: 6, nilai: -4, ket: 'kunarpaning warsa' },
      { f: 'sangaringWarsa', bobot: 6, nilai: -4, ket: 'sangaring warsa' },
      { f: 'supitWarsa', bobot: 6, nilai: -4, ket: 'supit warsa' },
      { f: 'telasanWarsa', bobot: 6, nilai: -4, ket: 'telasan warsa' },
      { f: 'taliwangkeWarsa', bobot: 6, nilai: -4, ket: 'taliwangke warsa' },
      { f: 'patiUripingSasi', bobot: 4, nilai: { 1: 6, 2: -4 }, ket: 'pati uriping sasi' },
      { f: 'sasiSunya', bobot: 6, nilai: -6, ket: 'sasi sunya' },
      { f: 'laranganSasi', bobot: 6, nilai: -6, ket: 'larangan sasi' },
      { f: 'sangaringTanggal', bobot: 6, nilai: -4, ket: 'sangaring tanggal' },
      { f: 'dinaAla2', bobot: 6, nilai: -4, ket: 'dina ala 2' },
      { f: 'sangaringSasi', bobot: 6, nilai: -4, ket: 'sangaring sasi' },
      { f: 'naasingParaNabi', bobot: 6, nilai: -4, ket: 'naasing para nabi' },
      { f: 'naasingTanggal', bobot: 6, nilai: -4, ket: 'naasing tanggal' },
      { f: 'sarikAgung', bobot: 6, nilai: -4, ket: 'sarik agung' },
      { f: 'bangasPadewan', bobot: 6, nilai: -6, ket: 'bangas padewan' },
      { f: 'taliwangkeSasi', bobot: 6, nilai: -4, ket: 'taliwangke sasi' },
      { f: 'rakam', bobot: 4, nilai: { 3: 4, 4: 4 }, ket: 'rakam PPDP 16' },
      { f: 'np', bobot: 6, ket: 'wg d',
        nilai: {
          20: 4, 28: 4, 39: 6, 63: -6, 90: 6, 91: 6, 98: 6, 113: -6, 114: 6, 147: 6,
          155: -6, 173: 6, 181: 4, 201: 6,
        } },
      { f: 'wuku', bobot: 6, ket: 'wg w',
        nilai: {
          1: 4, 2: -4, 3: 4, 4: -4, 5: 4, 6: 4, 8: 4, 10: 4, 12: -4, 13: 4,
          14: 4, 20: 4, 21: 4, 26: 4, 28: 4, 30: 6,
        } },
      { f: 'w7', bobot: 4, nilai: { 6: 4 }, ket: 'KSP 33' },
      { f: 'w6', bobot: 6, nilai: { 2: -4 }, ket: 'w6 PPDP 9-10' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 3: 4 }, ket: 'psp PPDP 15' },
    ],
  },

  umum: {
    kriteria: [
      { f: 'np', bobot: 6, ket: 'wgd',
        nilai: {
          1: 8, 2: 8, 3: -4, 4: 8, 6: -4, 7: -4, 8: 10, 9: 8, 10: 8, 11: -4,
          12: -4, 13: 8, 14: -4, 15: 8, 16: 8, 17: 8, 18: 8, 19: 8, 20: 8, 21: -4,
          22: -4, 23: -4, 24: -4, 25: 10, 26: -4, 27: -4, 28: 8, 29: -4, 30: 8, 31: -4,
          32: 8, 33: 8, 34: 10, 35: 8, 36: -4, 37: -4, 38: -4, 39: 8, 40: 10, 41: 8,
          42: 8, 43: -4, 44: 8, 45: 8, 46: 8, 47: -4, 48: 8, 50: 8, 51: 8, 52: 8,
          53: 8, 54: -4, 55: 8, 56: 8, 57: -4, 58: 8, 59: -4, 61: 8, 62: 8, 63: -4,
          65: 4, 66: -4, 67: 8, 68: 8, 69: 8, 70: -6, 71: -4, 72: 8, 74: 8, 76: 6,
          78: 8, 79: 8, 80: 8, 82: -4, 83: -4, 84: 8, 85: 8, 86: 8, 87: 8, 88: 8,
          89: 8, 90: 8, 91: 8, 92: -4, 93: 8, 94: -4, 95: 8, 96: 8, 97: 8, 98: 6,
          99: 8, 100: 8, 101: 8, 102: 8, 103: -4, 104: -4, 105: 8, 106: -4, 107: -4, 108: -4,
          109: 8, 110: 8, 111: -6, 112: 8, 114: 8, 115: -4, 116: -4, 117: 8, 118: 8, 119: -4,
          120: 8, 121: 8, 122: -4, 123: 8, 124: 8, 126: 8, 127: -4, 128: 8, 129: 8, 130: -4,
          131: 8, 132: 8, 133: 8, 134: -4, 135: 8, 136: 4, 137: -4, 138: 8, 139: -4, 140: 4,
          141: -4, 143: -4, 144: 8, 145: 8, 146: -4, 147: 8, 148: 8, 149: -4, 150: 8, 151: 8,
          152: 8, 153: 10, 154: 8, 156: 8, 157: -4, 158: 8, 159: -4, 160: 8, 161: 8, 163: 8,
          164: -4, 166: -4, 167: -4, 168: 10, 169: 8, 170: 8, 172: 8, 173: 4, 174: -4, 175: 8,
          176: -4, 177: 8, 178: 8, 179: -6, 180: 4, 181: 8, 182: 8, 183: 4, 184: -4, 185: -8,
          186: 4, 187: 8, 188: -4, 189: -4, 190: 8, 191: 8, 192: -4, 193: -4, 194: -6, 195: 8,
          196: 8, 197: 8, 198: 8, 199: -4, 200: 8, 201: 8, 202: 8, 203: -4, 204: 8, 205: 10,
          206: -4, 207: -4, 208: 8, 209: 4, 210: 8,
        } },
    ],
  },

  samubarang_gawe: {
    kriteria: [
      { f: 'np', bobot: 6, ket: 'wgd',
        nilai: {
          1: 4, 7: -4, 8: 6, 9: 4, 11: -4, 12: -4, 16: 4, 17: 4, 18: 4, 19: 4,
          22: -4, 23: -4, 24: -4, 25: 4, 26: -4, 27: -4, 28: 8, 31: -4, 32: 4, 36: -4,
          40: 6, 41: 4, 42: 4, 46: 4, 50: 4, 53: 4, 55: 4, 57: -4, 63: -4, 67: 4,
          70: -6, 71: -4, 74: 4, 83: -4, 101: 6, 102: 4, 103: -4, 109: 4, 119: -4, 121: 4,
          133: 4, 137: -4, 138: 4, 145: 8, 161: 4, 173: 4, 183: 4, 186: 4, 187: 8, 189: -4,
          196: 8, 199: -4, 201: 4, 203: -4, 210: 4,
        } },
      { f: 'wuku', bobot: 6, nilai: { 6: -4, 9: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 1: 4, 2: -4, 3: -8, 4: 6, 5: 6, 6: 4, 7: -8 }, ket: 'KPBA 150' },
      { f: 'dhendhanKukudan', bobot: 6, nilai: -6, ket: 'PPDP 27 duṅulan (dĕndan kukudan)' },
    ],
  },

  wiwit_asesawah: {
    induk: 'umum',
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 109: 4 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 1: -4, 14: -4, 15: -4, 16: -4, 27: -4 }, ket: 'wgw' },
    ],
  },

  maluku_sawah: {
    induk: 'umum',
    kriteria: [
      { f: 'w6', bobot: 4, nilai: { 6: 4 }, ket: 'w6' },
      { f: 'w8', bobot: 4, nilai: { 6: 4 }, ket: 'w8' },
      { f: 'w9', bobot: 4, nilai: { 8: 4 }, ket: 'w9' },
      { f: 'tahunTetanen', bobot: 4, nilai: 4, ket: 'tahun, PDj p. 29' },
    ],
  },

  masang_welah: {
    induk: 'umum',
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 3: 4, 89: 6, 119: 4 }, ket: 'wgd' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 3: 4 }, ket: 'PDj p. 32 Sri-naga' },
    ],
  },

  nyebar_winih: {
    induk: 'umum',
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 131: 6, 178: 6, 202: 6, 205: 4 }, ket: 'wgd' },
      { f: 'w6', bobot: 6, nilai: { 6: -4 }, ket: 'w6' },
      { f: 'tahunTetanen', bobot: 4, nilai: 4, ket: 'tahun, PDj p. 29' },
    ],
  },

  ngunggah_pari: {
    induk: 'umum',
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 15: 4, 75: 4, 105: 6, 135: 6, 165: 6 }, ket: 'wgd' },
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'w7' },
    ],
  },

  nenandur: {
    induk: 'umum',
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 158: 6, 161: 6, 180: 6, 195: 4 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 1: -4, 4: -6, 5: 4, 8: 4, 9: 4, 10: 4, 12: -4, 13: 4, 16: 4, 18: 4, 22: 4, 30: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'w7' },
      { f: 'w6', bobot: 6, nilai: { 2: -4 }, ket: 'w6 PPDP 9-10' },
      { f: 'w9', bobot: 4, nilai: { 3: 4 }, ket: 'w9 PPDP 11' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 1: 4 }, ket: 'psp PPDP 15' },
      { f: 'sengkanTurunan', bobot: 6, nilai: { 8: -6 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  nandur_wit: {
    induk: 'nenandur',
    kriteria: [
      { f: 'neptu_mod4', bobot: 4, nilai: { 2: 4 }, ket: 'n mod 4' },
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'w7' },
    ],
  },

  nandur_godhong: {
    induk: 'nenandur',
    kriteria: [
      { f: 'neptu_mod4', bobot: 4, nilai: { 3: 4 }, ket: 'n mod 4' },
      { f: 'w7', bobot: 4, nilai: { 2: 4 }, ket: 'w7' },
      { f: 'pancaWuku', bobot: 4, nilai: { 16: 4, 30: 4 }, ket: 'pancawuku PDj p. 31' },
      { f: 'w6', bobot: 6, nilai: { 1: -4 }, ket: 'w6 PPDP 9-10' },
    ],
  },

  nandur_kembang: {
    induk: 'nenandur',
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 156: 6 }, ket: 'wgd' },
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'w7' },
    ],
  },

  nandur_pentil: {
    induk: 'nenandur',
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'w7' },
    ],
  },

  nandur_woh: {
    induk: 'nenandur',
    // CATATAN: data lama punya 10 bobot untuk 9 kriteria; bobot ke-10 (= 6) tidak punya kriteria dan tidak dipakai.
    kriteria: [
      { f: 'neptu_mod4', bobot: 4, nilai: { 4: 4 }, ket: 'KPBA 303' },
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'KPBA 304' },
      { f: 'w6', bobot: 6, nilai: { 6: -4 }, ket: 'w6 PPDP 9-10' },
      { f: 'w5', bobot: 4, nilai: { 1: 4 }, ket: 'PDj p. 31' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 1: 4 }, ket: 'PDj p. 32 Sri-naga' },
      { f: 'np', bobot: 6, nilai: { 60: 6, 85: 4, 129: 6, 202: 6, 205: 4 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 6: -4, 15: 4, 19: 4, 24: -4, 29: 4 }, ket: 'wgw' },
      { f: 'w9', bobot: 4, nilai: { 9: 4 }, ket: 'w9 PPDP 11' },
      { f: 'sengkanTurunan', bobot: 6, nilai: { 6: -6, 10: -6 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  nandur_oyod: {
    induk: 'nenandur',
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 29: 4, 30: 6, 90: 4, 120: 4, 150: 6, 210: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 26: 4 }, ket: 'wgw' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 1: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 6: 4 }, ket: 'KPBA 304' },
      { f: 'w5', bobot: 4, nilai: { 5: 4 }, ket: 'w5' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 4 }, ket: 'KPBA 303' },
    ],
  },

  nandur_dhangkel: {
    induk: 'nenandur',
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'w7' },
    ],
  },

  ngandhangake_sikil_papat: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 197: 4, 204: 6 }, ket: 'wgd' },
      { f: 'dinaTaliwangke', bobot: 6, nilai: -6, ket: 'dina taliwangke' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 1: -4, 2: -4, 3: -4, 4: 4, 5: 4 }, ket: 'KPBA 302, n mod 5' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: -6, 2: 6, 3: 6, 4: -6 }, ket: 'DJG p. 170' },
    ],
  },

  tuku_pitik_iwen: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 38: 4, 190: 4 }, ket: 'wgd' },
      { f: 'w6', bobot: 6, nilai: { 4: -4 }, ket: 'w6' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 4 }, ket: 'n mod 4 KSP 44' },
    ],
  },

  njamoni_sikil_papat: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'w7  KSP 33' },
      { f: 'wuku', bobot: 6, nilai: { 1: 4, 17: -4 }, ket: 'wgw' },
    ],
  },

  njamoni_sikil_loro: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'w7  KSP 33' },
      { f: 'wuku', bobot: 6, nilai: { 1: 4, 17: -4 }, ket: 'wgw' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 4 }, ket: 'n mod 4 KSP 44' },
      { f: 'ringkelWuku', bobot: 6, nilai: { 4: -4 }, ket: 'ringkel wuku' },
      { f: 'w6', bobot: 6, nilai: { 5: -4 }, ket: 'w6' },
    ],
  },

  golek_iwak: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 28: 4, 66: 6, 73: 6, 171: 4 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 2: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'w7' },
      { f: 'w6', bobot: 4, nilai: { 5: 4 }, ket: 'w6' },
      { f: 'ringkelWuku', bobot: 4, nilai: { 3: 4 }, ket: 'ringkel wuku' },
    ],
  },

  mikat_manuk: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 6: 6, 66: 6, 73: 6, 110: 6, 155: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 22: 4 }, ket: 'wgw' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 4 }, ket: 'n mod 4 KSP 44' },
      { f: 'w6', bobot: 4, nilai: { 4: 4 }, ket: 'w6' },
      { f: 'ringkelWuku', bobot: 4, nilai: { 4: 4 }, ket: 'ringkel wuku' },
    ],
  },

  ngebiri_jago: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'w7' },
    ],
  },

  gawe_kurungan_manuk: {
    kriteria: [
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 4 }, ket: 'n mod 4 KSP 44' },
      { f: 'w6', bobot: 6, nilai: { 4: -4 }, ket: 'w6 PPDP 9' },
      { f: 'ringkelWuku', bobot: 6, nilai: { 4: -4 }, ket: 'ringkel wuku' },
    ],
  },

  milala_ingon_ingon: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 8: -4, 15: 4 }, ket: 'wgw' },
    ],
  },

  masang_tarub: {
    kriteria: [
      { f: 'neptu_kurang6_mod6', bobot: 4, nilai: { 1: 4, 2: -4, 3: -4, 4: 4, 5: -4, 6: -6 }, ket: 'KPBA 39' },
      { f: 'tanggal_mod5', bobot: 4, nilai: { 1: -6, 2: -4, 3: -4, 4: 6, 5: -8 }, ket: 'KPBA 40' },
      { f: 'tanggal_mod7', bobot: 4, nilai: { 1: -6, 2: -4, 3: -4, 4: 8, 5: 8, 6: -8, 7: -8 }, ket: 'KPBA 41' },
    ],
  },

  lelungan: {
    kriteria: [
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: -4, 2: 6, 3: -4, 4: 6 }, ket: 'KPBA 138' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 1: -4, 2: -6, 3: 4, 4: -6, 5: 4 }, ket: 'KPBA 141' },
      { f: 'tanggal', bobot: 4, ket: 'KSP 47',
        nilai: {
          1: -4, 2: 6, 3: -4, 4: -6, 5: 6, 6: 2, 7: 8, 8: -6, 9: -8, 10: 8,
          11: 6, 12: -4, 13: -6, 14: 6, 15: 8, 16: -4, 17: 8, 18: 6, 19: 8, 20: -6,
          21: -6, 22: 6, 23: -4, 24: 4, 25: -4, 26: -8, 27: -4, 28: 6, 29: 6, 30: -6,
        } },
      { f: 'dinaAla', bobot: 6, nilai: -4, ket: 'dina ala' },
      { f: 'dinaTanpaTanggal', bobot: 6, nilai: -6, ket: 'dina tanpa tanggal' },
      { f: 'sasiRahayu', bobot: 4, nilai: 6, ket: 'sasi rahayu' },
      { f: 'sasiSarju', bobot: 4, nilai: 4, ket: 'sasi sarju' },
      { f: 'np', bobot: 6, ket: 'wariga gemet dina',
        nilai: {
          3: -6, 4: 4, 7: -6, 10: 6, 11: -6, 14: -6, 17: 6, 19: 6, 21: -8, 23: -6,
          24: -10, 26: -8, 27: -10, 29: -6, 31: -6, 36: -6, 37: -6, 40: 6, 41: 6, 47: -6,
          48: 4, 55: 6, 57: -4, 59: -8, 64: -6, 67: 4, 68: 6, 74: 4, 75: -6, 76: 6,
          86: 6, 87: 6, 92: -6, 101: 6, 103: -6, 104: -4, 106: -6, 107: -4, 108: -6, 111: -6,
          115: -6, 116: -4, 122: -6, 123: -6, 126: 6, 127: -6, 128: 6, 130: -6, 132: 6, 138: 6,
          141: -6, 143: -6, 145: -6, 146: -6, 149: -6, 152: 6, 156: 6, 157: -4, 159: -4, 160: 6,
          162: -6, 164: -6, 166: -6, 167: -6, 168: 6, 170: 8, 172: 6, 174: -6, 175: 6, 176: -6,
          177: 8, 181: 6, 182: 4, 184: -6, 185: -8, 186: -4, 188: -6, 192: -6, 193: -6, 196: 6,
          199: -6, 204: -4, 206: -6, 207: -6, 208: 6, 209: -6,
        } },
      { f: 'wuku', bobot: 6, ket: 'wariga gemet wuku',
        nilai: {
          5: -4, 6: -4, 7: -4, 8: -4, 9: -4, 10: -4, 11: -4, 13: 4, 14: -4, 16: -4,
          17: -4, 19: 4, 20: 4, 21: -4, 22: -4, 23: 4, 24: -4, 26: 4, 28: -4, 30: 4,
        } },
    ],
  },

  masang_tumbal: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 61: 4, 65: 6, 71: 4, 83: 6, 113: 4, 118: 4, 134: 4, 136: 4, 187: 4, 189: 4 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 1: 4, 3: -4, 18: 4 }, ket: 'wgw' },
      { f: 'w8', bobot: 4, nilai: { 3: 4 }, ket: 'w8 PPDP 10' },
    ],
  },

  sowan_wong_agung: {
    kriteria: [
      { f: 'tanggal_mod4', bobot: 4, nilai: { 1: 6, 2: 4, 3: -4, 4: -4 }, ket: 'KPBA 152' },
    ],
  },

  perang: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 98: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 7: -4, 10: -4, 19: -4, 27: -4 }, ket: 'wgw' },
      { f: 'neptu_kurang6_mod4', bobot: 4, nilai: { 1: -6, 2: -4, 3: 6, 4: -6 }, ket: 'KPBA 206' },
    ],
  },

  njumenengake_priyayi: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 11: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 2: 4, 5: 4 }, ket: 'w7 KSP 33' },
      { f: 'w9', bobot: 4, nilai: { 4: 4 }, ket: 'w9 PPDP 11' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 2: 4 }, ket: 'psp PPDP 15' },
    ],
  },

  niksa_priyayi: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'w7' },
    ],
  },

  njamoni_wong: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 35: 6, 112: 6, 124: 6, 190: 6, 191: 8 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 1: 4, 3: -4, 5: 4, 11: -4, 13: 4, 14: 4, 16: 4, 17: -4, 23: 4, 24: -4, 28: 4, 29: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 1: 4, 4: 4 }, ket: 'w7 KSP 33' },
      { f: 'w6', bobot: 6, nilai: { 2: -4 }, ket: 'w6' },
      { f: 'ringkelWuku', bobot: 6, nilai: { 1: -4 }, ket: 'ringkel' },
    ],
  },

  ngalih_omah: {
    kriteria: [
      { f: 'rakam', bobot: 4, nilai: { 1: 4, 2: -6, 3: 6, 4: 6, 5: -6, 6: -6 }, ket: 'KPBA 151' },
      { f: 'bulanMangsa', bobot: 4, nilai: { 1: 8, 2: -6, 3: -6, 4: 8, 5: -6, 6: -6, 7: 6, 8: 2, 9: -6, 10: 6, 11: -8, 12: -6 }, ket: 'KPBA 175' },
      { f: 'bulanJawa', bobot: 4, nilai: { 1: -6, 2: 4, 3: -8, 4: 6, 5: -6, 6: -6, 7: 6, 8: 6, 9: 6, 10: -8, 11: 2, 12: 6 }, ket: 'KPBA 174' },
      { f: 'kertaaji_mod4', bobot: 4, nilai: { 1: 8, 2: 6, 3: -6, 4: -6 }, ket: 'KPBA 176' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 4, 2: 6, 3: -6, 4: -4 }, ket: 'KPBA 179' },
      { f: 'np', bobot: 6, nilai: { 51: 4, 95: 4, 117: 4, 121: 4, 140: 8, 182: 4, 200: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 5: 4, 8: -4, 9: -4, 10: 4, 18: -4, 21: -4, 28: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'KPBA 181' },
      { f: 'w7', bobot: 4, nilai: { 2: 4 }, ket: 'KSP 33' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 4, 2: 6, 3: -6, 4: -6 }, ket: 'DJG p. 167' },
      { f: 'neptu_mod3', bobot: 4, nilai: { 1: 4, 2: -4, 3: -6 }, ket: 'DJG p. 171' },
    ],
  },

  ngadegake_omah: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 51: 4, 95: 4, 117: 4, 121: 4, 140: 8, 182: 4, 200: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 3: -4, 6: -4, 8: 4, 9: -4, 11: -4, 20: 4, 24: 4 }, ket: 'wgw' },
      { f: 'bulanJawa', bobot: 4, nilai: { 1: -6, 2: 2, 3: -8, 4: 10, 5: -6, 6: 2, 7: -2, 8: 2, 9: 6, 10: -6, 11: 6, 12: 8 }, ket: 'KPBA 174' },
      { f: 'bulanMangsa', bobot: 4, nilai: { 1: 4, 2: -4, 3: -8, 4: 6, 5: 4, 6: 4, 7: -4, 8: -4, 9: -4, 10: 4, 11: -8, 12: -4 }, ket: 'KPBA 175' },
      { f: 'kertaaji_mod4', bobot: 4, nilai: { 1: 8, 2: 6, 3: -6, 4: -6 }, ket: 'KPBA 176' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 1: 6, 2: 6, 3: 8, 4: -6, 5: -4 }, ket: 'KPBA 177' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 1: 4, 2: 6, 3: 6, 4: 4, 5: -6, 6: -8 }, ket: 'KPBA 178' },
      { f: 'w7', bobot: 4, nilai: { 1: 4, 2: 4 }, ket: 'KPBA 181, KSP 33' },
      { f: 'neptu_mod4', bobot: 4, nilai: { 1: 8, 2: -6, 3: -8, 4: -8 }, ket: 'KSP 41' },
      { f: 'naasingParaNabi', bobot: 6, nilai: -4, ket: 'naas nabi' },
      { f: 'sangaringWarsa', bobot: 6, nilai: -4, ket: 'sangar tahun' },
      { f: 'sangaringTanggal', bobot: 6, nilai: -4, ket: 'sangar tanggal' },
      { f: 'sangaringSasi', bobot: 6, nilai: -4, ket: 'sangar sasi' },
      { f: 'w6', bobot: 6, nilai: { 2: -4 }, ket: 'w6 PPDP 9-10' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 3: 4 }, ket: 'psp PPDP 15' },
      { f: 'ringkelWuku', bobot: 6, nilai: { 1: -4 }, ket: 'ringkel wuku' },
      { f: 'bulanMangsa', bobot: 4, nilai: { 1: 8, 2: -4, 3: -6, 4: 8, 5: -4, 6: -6, 7: 8, 8: 8, 9: -6, 10: 6, 11: -8, 12: 4 }, ket: 'PJ 41' },
      { f: 'bulanJawa', bobot: 4, nilai: { 1: -6, 2: -4, 3: -8, 4: 6, 5: -4, 6: 6, 7: -6, 8: 8, 9: -6, 10: -8, 11: 2, 12: 6 }, ket: 'PJ 7' },
      { f: 'sengkanTurunan', bobot: 4, nilai: { 5: 4 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  // ===========================================================================
  // Kegiatan berikut disusun otomatis dari Sheet1 Wariga_Gemet.xlsx
  // (satu kriteria per blok sumber; bobot 6 untuk wariga gĕmĕt/larangan, 4 lainnya)
  // ===========================================================================

  nandur_pari: {
    induk: 'nenandur',
    kriteria: [
      { f: 'w8', bobot: 4, nilai: { 1: 4 }, ket: 'w8 PPDP 10' },
      { f: 'sengkanTurunan', bobot: 4, nilai: { 1: 4, 4: -6 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  nandur_pring: {
    induk: 'nenandur',
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 11: -4 }, ket: 'wgw' },
    ],
  },

  ngundhuh_pala_kirna: {
    induk: 'umum',
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 5: -4 }, ket: 'wgw' },
    ],
  },

  negor_kitri: {
    induk: 'umum',
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 10: -4 }, ket: 'wgw' },
    ],
  },

  ngingu_iwak: {
    kriteria: [
      { f: 'w6', bobot: 6, nilai: { 5: -4 }, ket: 'w6 PPDP 9-10' },
    ],
  },

  nggunani_wong: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'KSP 33' },
    ],
  },

  nambani_mata_lara: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 5: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 3: -4, 5: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'KSP 33' },
    ],
  },

  nambani_wong_edan: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 38: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 3: -4, 5: 4 }, ket: 'wgw' },
    ],
  },

  gawe_keris: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 50: 4, 52: 4 }, ket: 'wgd' },
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'KSP 33' },
      { f: 'w9', bobot: 4, nilai: { 6: 4 }, ket: 'w9 PPDP 11' },
    ],
  },

  ngupakara_gegaman: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 50: 4, 52: 4, 136: 4 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 13: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'KSP 33' },
      { f: 'anggaraKasih', bobot: 4, nilai: 6, ket: 'PPDP 27 aṅgara kasih' },
    ],
  },

  gawe_praboting_prang: {
    kriteria: [
      { f: 'w9', bobot: 4, nilai: { 6: 4 }, ket: 'w9 PPDP 11' },
    ],
  },

  nganyari_barang_wesi: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'KSP 33' },
    ],
  },

  maguru_mulang_lare: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 44: 4 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 1: -4, 8: 4, 9: 4, 19: -4, 25: -4, 27: 4, 29: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 5: 4, 6: 4 }, ket: 'KSP 33' },
      { f: 'w8', bobot: 4, nilai: { 2: 4 }, ket: 'w8 PPDP 10' },
    ],
  },

  gawe_prau: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 6: 4 }, ket: 'KSP 33' },
    ],
  },

  gawe_upas_racun: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 139: 6, 153: 4 }, ket: 'wgd' },
      { f: 'w6', bobot: 4, nilai: { 2: 4 }, ket: 'w6 PPDP 9-10' },
      { f: 'dinaSamparwangke', bobot: 4, nilai: 4, ket: 'PPDP 27 samparwaṅké' },
    ],
  },

  mbeburu: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 2: 6, 9: 8, 13: 6, 23: 4, 43: 6, 66: 6, 72: 6, 73: 6 }, ket: 'wgd' },
      { f: 'w6', bobot: 4, nilai: { 3: 4 }, ket: 'w6 PPDP 9-10' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 7: 4 }, ket: 'psp PPDP 15' },
    ],
  },

  mbabad_alas: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 28: -4 }, ket: 'wgw' },
      { f: 'w6', bobot: 6, nilai: { 3: -4 }, ket: 'w6 PPDP 9-10' },
      { f: 'w8', bobot: 4, nilai: { 6: 4 }, ket: 'w8 PPDP 10' },
      { f: 'w9', bobot: 4, nilai: { 8: 4 }, ket: 'w9 PPDP 11' },
    ],
  },

  gawe_jaring: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 11: 4, 93: 4, 125: 4, 151: 4 }, ket: 'wgd' },
      { f: 'w6', bobot: 4, nilai: { 5: 4 }, ket: 'w6 PPDP 9-10' },
    ],
  },

  adagang: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 19: 4 }, ket: 'wgw' },
      { f: 'w8', bobot: 4, nilai: { 4: 4 }, ket: 'w8 PPDP 10' },
      { f: 'w9', bobot: 4, nilai: { 5: 4 }, ket: 'w9 PPDP 11' },
      { f: 'sengkanTurunan', bobot: 4, nilai: { 1: 4 }, ket: 'sĕṅkan turunan PPDP 26' },
      { f: 'neptu_kurang6_mod5', bobot: 4, nilai: { 1: 6, 2: -4, 3: -6, 4: -6, 5: 6 }, ket: 'DJG 19 p. 180' },
    ],
  },

  nagih_potang: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 62: 6, 80: 6, 84: 6 }, ket: 'wgd' },
      { f: 'neptu_kurang6_mod4', bobot: 4, nilai: { 1: -6, 2: -6, 3: 6, 4: -6 }, ket: 'KPBA 206' },
      { f: 'w9', bobot: 4, nilai: { 3: 4 }, ket: 'w9 PPDP 11' },
      { f: 'sengkanTurunan', bobot: 6, nilai: { 1: -6 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  utang: {
    kriteria: [
      { f: 'neptu_kurang6_mod4', bobot: 4, nilai: { 1: -6, 2: -6, 3: 6, 4: -6 }, ket: 'KPBA 206' },
      { f: 'w9', bobot: 4, nilai: { 3: 4 }, ket: 'w9 PPDP 11' },
      { f: 'sengkanTurunan', bobot: 6, nilai: { 1: -6 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  nyekel_wong_ala: {
    kriteria: [
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 5: 4 }, ket: 'psp PPDP 15' },
    ],
  },

  gawe_gamelan: {
    kriteria: [
      { f: 'sengkanTurunan', bobot: 4, nilai: { 3: 4 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  nglaras_gamelan: {
    kriteria: [
      { f: 'sengkanTurunan', bobot: 4, nilai: { 9: 5 }, ket: 'sĕṅkan turunan PPDP 26' },
    ],
  },

  gawe_tetali: {
    kriteria: [
      { f: 'dinaTaliwangke', bobot: 4, nilai: 6, ket: 'PPDP 27 taliwaṅké' },
    ],
  },

  suwita: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 5: 6, 56: 6 }, ket: 'wgd' },
    ],
  },

  ngupaya_wong_wadon: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 8: 6, 22: 6, 100: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 4: 6, 16: 4, 29: 4 }, ket: 'wgw' },
    ],
  },

  nglairake_bayi: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 19: 6, 21: 4, 69: 6, 78: 6, 86: 6, 87: 6, 148: 4, 163: 6, 198: 6, 208: 6, 209: -6 }, ket: 'wgd' },
    ],
  },

  ngupaya_sandang_pangan: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 25: 6, 42: 6, 79: 6, 158: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 10: 4, 14: -4, 15: 4, 16: -4, 19: 4, 20: 4, 22: 4, 24: -4, 26: 4, 27: 4, 29: -4 }, ket: 'wgw' },
    ],
  },

  anjaluk: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 33: 6, 44: 6, 51: 6, 95: 6, 96: 6, 124: 6, 140: 6 }, ket: 'wgd' },
    ],
  },

  memitran: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 99: 6, 193: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 3: 4, 4: -6, 14: 4, 25: 4, 26: -4, 28: 4, 30: 6 }, ket: 'wgw' },
    ],
  },

  memundhut: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 182: 4, 200: 6 }, ket: 'wgd' },
    ],
  },

  dandan_dandan: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 3: 4, 17: -4, 21: 4, 25: -4, 29: 4 }, ket: 'wgw' },
    ],
  },

  nglumpukake_wong: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 4: -6, 21: 4, 25: 4 }, ket: 'wgw' },
    ],
  },

  tindik: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'KSP 33' },
    ],
  },

  sunat: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'KSP 33' },
    ],
  },

  sacumbana: {
    kriteria: [
      { f: 'dinaSamparwangke', bobot: 6, nilai: -6, ket: 'PPDP 27 samparwaṅké' },
    ],
  },

  tepung_prasanakan: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 7: 4, 10: 4, 12: 4, 25: 4 }, ket: 'wgw' },
    ],
  },

  memule_leluhur: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 7: 4, 22: 4 }, ket: 'wgw' },
    ],
  },

  ambubak_lemah: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: 4 }, ket: 'wgw' },
    ],
  },

  memenek: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 10: -4 }, ket: 'wgw' },
    ],
  },

  mitulungi_wong: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 79: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 12: 4 }, ket: 'wgw' },
    ],
  },

  ngulat_wong_minggat: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 77: 6, 81: 6, 169: 6 }, ket: 'wgd' },
    ],
  },

  simpen_ngamal: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 117: 4 }, ket: 'wgd' },
    ],
  },

  ngrancang_omah: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 17: 4 }, ket: 'wgw' },
    ],
  },

  mayu_omah: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 3: 4, 18: 4, 26: 4 }, ket: 'wgw' },
      { f: 'bulanJawa', bobot: 4, nilai: { 1: -6, 2: 4, 3: -8, 4: 8, 5: 2, 6: -6, 7: -4, 8: 2, 9: 6, 10: -6, 11: -6, 12: 6 }, ket: 'KPBA 174' },
      { f: 'bulanMangsa', bobot: 4, nilai: { 1: 6, 2: -6, 3: -6, 4: 6, 5: 8, 6: 6, 7: 6, 8: -6, 9: -6, 10: 6, 11: -8, 12: -6 }, ket: 'KPBA 175' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 1: 6, 2: 6, 3: 8, 4: -6, 5: -4 }, ket: 'KPBA 177' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 1: 4, 2: 6, 3: 6, 4: 4, 5: -6, 6: -8 }, ket: 'KPBA 178' },
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'KPBA 181' },
      { f: 'bulanMangsa', bobot: 4, nilai: { 1: 6, 2: -6, 3: -6, 4: 6, 5: 6, 6: 6, 9: -6, 10: 6, 11: -8, 12: -6 }, ket: 'PJ 42' },
    ],
  },

  ambubrah_omah: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 44: 4 }, ket: 'wgd' },
    ],
  },

  gawe_sumur: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 9: 6, 10: 8, 12: 4, 16: -6, 45: 6, 50: 6, 53: 6, 173: 6, 181: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 14: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'KSP 33' },
      { f: 'w8', bobot: 4, nilai: { 5: 4 }, ket: 'w8 PPDP 10' },
      { f: 'w9', bobot: 4, nilai: { 7: 4 }, ket: 'w9 PPDP 11' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 4: 4 }, ket: 'psp PPDP 15' },
    ],
  },

  gawe_bango: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 1: 4 }, ket: 'KPBA 180' },
    ],
  },

  gawe_kandhang: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 2: 4 }, ket: 'KPBA 180' },
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'KPBA 181' },
      { f: 'w7', bobot: 4, nilai: { 2: 4, 7: 4 }, ket: 'KSP 33' },
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'BP p. 6' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 4: 4 }, ket: 'DJG p. 167 (n mod 5)' },
    ],
  },

  gawe_langgar: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 3: 4 }, ket: 'KPBA 180' },
      { f: 'w7', bobot: 4, nilai: { 6: 4 }, ket: 'KPBA 181' },
      { f: 'rakam', bobot: 4, nilai: { 3: 4 }, ket: 'rakam PPDP 16' },
    ],
  },

  gawe_omah_mburi: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 4: 4 }, ket: 'KPBA 180' },
      { f: 'rakam', bobot: 4, nilai: { 4: 4 }, ket: 'rakam PPDP 16' },
      { f: 'neptu_mod7', bobot: 4, nilai: { 4: 4 }, ket: 'BP p. 6, DJG 17 p.179' },
      { f: 'w7', bobot: 4, nilai: { 2: 4 }, ket: 'BP p. 6' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 2: 4 }, ket: 'DJG p. 167 (n mod 5)' },
    ],
  },

  gawe_omah_ngarep: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 5: 4 }, ket: 'KPBA 180' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 3: 4 }, ket: 'DJG p. 167 (n mod 5)' },
    ],
  },

  gawe_pager: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 2: -4, 30: -4 }, ket: 'wgw' },
      { f: 'neptu_mod6', bobot: 4, nilai: { 6: 4 }, ket: 'KPBA 180' },
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'KSP 33' },
      { f: 'w8', bobot: 4, nilai: { 8: 4 }, ket: 'w8 PPDP 10' },
      { f: 'w9', bobot: 4, nilai: { 2: 4 }, ket: 'w9 PPDP 11' },
      { f: 'rakam', bobot: 4, nilai: { 6: 4 }, ket: 'rakam PPDP 16' },
      { f: 'dinaTaliwangke', bobot: 4, nilai: 6, ket: 'PPDP 27 taliwaṅké' },
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'BP p. 6' },
    ],
  },

  gawe_pawon: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 2: 4 }, ket: 'KPBA 181' },
      { f: 'w7', bobot: 4, nilai: { 1: 4, 4: 4 }, ket: 'KSP 33' },
      { f: 'rakam', bobot: 4, nilai: { 1: 4, 2: 4 }, ket: 'rakam PPDP 16' },
      { f: 'neptu_mod7', bobot: 4, nilai: { 1: 4 }, ket: 'BP p. 6, DJG 17 p.179' },
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'BP p. 6' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 5: 4 }, ket: 'DJG p. 167 (n mod 5)' },
    ],
  },

  gawe_lesung: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'KPBA 181' },
    ],
  },

  gawe_pandhapa: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'KPBA 181' },
      { f: 'w7', bobot: 4, nilai: { 2: 4 }, ket: 'KSP 33' },
      { f: 'rakam', bobot: 4, nilai: { 5: 4 }, ket: 'rakam PPDP 16' },
      { f: 'neptu_mod7', bobot: 4, nilai: { 5: 4 }, ket: 'BP p. 6, DJG 17 p.179' },
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'BP p. 6' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 3: 4 }, ket: 'DJG p. 167 (n mod 5)' },
    ],
  },

  gawe_pringgitan: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'KPBA 181' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 1: 4 }, ket: 'DJG p. 167 (n mod 5)' },
    ],
  },

  gawe_lawang: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 4: 4, 6: 4 }, ket: 'KSP 33' },
      { f: 'neptu_mod7', bobot: 4, nilai: { 6: 4 }, ket: 'BP p. 6, DJG 17 p.179' },
      { f: 'w7', bobot: 4, nilai: { 3: 4 }, ket: 'BP p. 6' },
    ],
  },

  gawe_pepacak: {
    kriteria: [
      { f: 'w8', bobot: 4, nilai: { 7: 4 }, ket: 'w8 PPDP 10' },
    ],
  },

  gawe_tugu: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'w9', bobot: 4, nilai: { 1: 4 }, ket: 'w9 PPDP 11' },
    ],
  },

  gawe_jumbleng: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'KSP 33' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 6: 4 }, ket: 'psp PPDP 15' },
    ],
  },

  gawe_lumbung: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 9: -4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 5: 4, 7: 4 }, ket: 'KSP 33' },
      { f: 'neptu_mod7', bobot: 4, nilai: { 2: 4 }, ket: 'BP p. 6, DJG 17 p.179' },
      { f: 'w7', bobot: 4, nilai: { 6: 4 }, ket: 'BP p. 6' },
      { f: 'neptu_mod5', bobot: 4, nilai: { 4: 4 }, ket: 'DJG p. 167 (n mod 5)' },
    ],
  },

  adeging_cagak: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 19: 4 }, ket: 'wgw' },
      { f: 'pancasudaPawukon', bobot: 4, nilai: { 6: 4 }, ket: 'psp PPDP 15' },
    ],
  },

  masang_lawang_gandhok: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 4: 4 }, ket: 'KPBA 190' },
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'KSP 33' },
    ],
  },

  masang_lawang_regol: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 5: 4 }, ket: 'KPBA 190' },
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'KSP 33' },
      { f: 'w9', bobot: 4, nilai: { 2: 4 }, ket: 'w9 PPDP 11' },
      { f: 'rakam', bobot: 4, nilai: { 5: 4 }, ket: 'rakam PPDP 16' },
    ],
  },

  masang_lawang_omah: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 6: 4 }, ket: 'KPBA 190' },
    ],
  },

  masang_lawang_butulan: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'KPBA 190' },
      { f: 'w7', bobot: 4, nilai: { 7: 4 }, ket: 'KSP 33' },
    ],
  },

  ngobong_bata: {
    kriteria: [
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'KSP 33' },
    ],
  },

  ambendung_kali: {
    kriteria: [
      { f: 'np', bobot: 6, nilai: { 97: 6 }, ket: 'wgd' },
      { f: 'wuku', bobot: 6, nilai: { 23: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'KSP 33' },
    ],
  },

  ngilekake_susukan: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 7: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 1: 4 }, ket: 'KSP 33' },
      { f: 'w8', bobot: 4, nilai: { 5: 4 }, ket: 'w8 PPDP 10' },
      { f: 'w9', bobot: 4, nilai: { 7: 4 }, ket: 'w9 PPDP 11' },
    ],
  },

  nganyari_masjid: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 3: 4 }, ket: 'wgw' },
      { f: 'w7', bobot: 4, nilai: { 5: 4, 6: 4 }, ket: 'KSP 33' },
      { f: 'rakam', bobot: 4, nilai: { 3: 4 }, ket: 'rakam PPDP 16' },
    ],
  },

  bebakal_kuburan: {
    kriteria: [
      { f: 'wuku', bobot: 6, nilai: { 23: 4 }, ket: 'wgw' },
    ],
  },
};