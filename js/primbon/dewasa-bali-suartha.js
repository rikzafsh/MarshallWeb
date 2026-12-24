// =============================================================================
// primbon/dewasa-bali-suartha.js - aturan dewasa ayu per kegiatan dari kalender
// Bali karya Drs. I Gusti Nyoman Suartha (bagian "Dewasa Ayu Memulai …")
//
// Sumber menyebut, untuk tiap kegiatan, dewasa yang dianjurkan, yang harus
// dihindari, dan (untuk Dewa Yadnya) yang perlu diwaspadai. Di sini:
//   KEGIATAN_SUARTHA   kegiatan baru yang lebih rinci, disisipkan ke
//                      DAFTAR_KEGIATAN_BALI (induk = kegiatan umum yang sudah ada)
//   SYARAT_SUARTHA     unsur yang disebut sumber tetapi bukan entri DEWASA_BALI:
//                      hari (saptawara, saptawara + pañcawara), triwara, saṅawara,
//                      sasih, paro bulan, iṅkĕl (wuku, jĕjĕpan, iṅkĕl dină), watĕk
//                      madyă, kală tigă duṅulan, ṅunaratri 14/15, rahinan; jenis
//                      "wewaran" berbobot 1, jenis "dewasa" berbobot 2
//   KELOMPOK_SUARTHA   sebutan kelompok ("semua dewasa geni", …)
//   ATURAN_SUARTHA     [{ untuk: [id kegiatan], anjuran, hindari, waspada }]
//                      dengan nama entri DEWASA_BALI, SYARAT_SUARTHA, atau
//                      KELOMPOK_SUARTHA
//   BELUM_DIKETAHUI_SUARTHA  nama dewasa dari sumber yang syaratnya belum
//                      diketahui; dicatat di aturan, dilewati mesin
//
// Penilaian (primbon/dewasa-bali-mesin.js): untuk kegiatan yang punya aturan,
// sebutan sumber mendahului kegunaan umum dewasa itu di DEWASA_BALI.
// Penyesuaian nama dari sumber: Kl. = kală; Banyu urung = bañu urug; Brahma =
// aṣṭawara brahmă; Prawani = pañcă prawani; Karna sula = karnă sulă; Wuku Mina =
// iṅkĕl mină; Ingkel wuku = iṅkĕl buku; jejepan = gni rawană jĕjĕpan; Tutut masih
// = tunut masih; Kl. Gumarang dan Kl. Empas tanpa muṅgah/turun = keduanya;
// patra (hindari belajar) = jĕjĕpan patră; "Kl. Upa" dan "Kl. Rebutan" yang
// tercetak sekaligus sebagai anjuran dan hindari hanya dipakai sebagai anjuran.
//
// Butuh: primbon/dewasa-bali.js (DEWASA_BALI, DAFTAR_KEGIATAN_BALI)
// =============================================================================

// ---- Kegiatan baru ----
const KEGIATAN_SUARTHA = {
  "upacara yadnya": [
    { id: "ngaben", label: "palebon, ngaben", induk: "pitra_yadnya" },
    { id: "melukat", label: "melukat, penyucian diri", induk: "tapa_semadi" },
  ],
  "pertanian": [
    { id: "mengolah_tanah", label: "mengolah tanah, mengerjakan sawah dan kebun" },
    { id: "membasmi_hama", label: "membasmi hama, ilalang" },
    { id: "menanam_umbi", label: "menanam umbi-umbian", induk: "menanam" },
    { id: "menanam_daun", label: "menanam tumbuhan penghasil daun", induk: "menanam" },
    { id: "menanam_bunga", label: "menanam tanaman hias, bunga", induk: "menanam" },
    { id: "menanam_merambat", label: "menanam tumbuhan merambat", induk: "menanam" },
    { id: "simpan_padi", label: "menyimpan padi di lumbung", induk: "panen" },
    { id: "mantenin_padi", label: "mantenin padi di lumbung", induk: "panen" },
    { id: "sadap_nira", label: "menyadap nira, tuak", induk: "panen" },
  ],
  "peternakan dan perikanan": [
    { id: "melatih_hewan", label: "menelusuk hidung ternak, melatih hewan", induk: "ternak" },
    { id: "pelihara_unggas", label: "memelihara unggas", induk: "ternak" },
    { id: "pelihara_ikan", label: "memelihara ikan", induk: "ternak" },
    { id: "berburu", label: "berburu binatang", induk: "menangkap" },
    { id: "berburu_unggas", label: "berburu unggas", induk: "menangkap" },
    { id: "menangkap_ikan", label: "menangkap ikan", induk: "menangkap" },
  ],
  "peralatan dan senjata": [
    { id: "alat_tangkap_ikan", label: "membuat alat tangkap ikan", induk: "senjata_alat" },
    { id: "perahu", label: "membuat sampan, perahu, kapal, jaring", induk: "senjata_alat" },
    { id: "alat_bunyi", label: "membuat alat bunyi-bunyian", induk: "gamelan" },
    { id: "berlatih_tari", label: "berlatih tari, tabuh, bela diri", induk: "gamelan" },
    { id: "menganyam", label: "menganyam", induk: "kerajinan" },
  ],
  "pembangunan": [
    { id: "pondasi", label: "membuat fondasi bangunan (ngĕruak)", induk: "membangun_rumah" },
    { id: "pintu_gerbang", label: "membuat pintu gerbang, tembok", induk: "membangun_rumah" },
    { id: "rangka_atap", label: "memasang rangka atap (mamakuh)", induk: "membangun_rumah" },
    { id: "sumur", label: "menggali sumur, membuat terowongan", induk: "pengairan" },
    { id: "bendungan", label: "membuat bendungan, dam, tambak, kolam", induk: "pengairan" },
    { id: "saluran_air", label: "membuat saluran air", induk: "pengairan" },
  ],
  "aneka kegiatan": [
    { id: "pelantikan", label: "pelantikan pejabat, pengurus", induk: "pertemuan" },
    { id: "awig_awig", label: "mengesahkan peraturan, awig-awig", induk: "pertemuan" },
    { id: "berobat", label: "berobat ke dukun", induk: "pengobatan" },
    { id: "meracik_obat", label: "meracik obat, membuat jimat", induk: "pengobatan" },
    { id: "menyapih", label: "menyapih bayi" },
    { id: "memindahkan_sakit", label: "memindahkan orang sakit" },
    { id: "bersenggama", label: "bersenggama (suami istri)" },
  ],
};

// ---- Unsur yang bukan entri DEWASA_BALI ----
const _suarthaTanggal = (tanggal, kecualiW7 = 0) => [1, 2, 3, 4, 5, 6, 7].filter(w => w !== kecualiW7)
  .flatMap(w7 => [{ w7, penanggal: tanggal }, { w7, pangelong: tanggal }]);

const SYARAT_SUARTHA = {
  // saptawara
  "somă": { jenis: "wewaran", syarat: [{ w7: 2 }] },
  "aṅgară": { jenis: "wewaran", syarat: [{ w7: 3 }] },
  "budă": { jenis: "wewaran", syarat: [{ w7: 4 }] },
  "wraspati": { jenis: "wewaran", syarat: [{ w7: 5 }] },
  "sukră": { jenis: "wewaran", syarat: [{ w7: 6 }] },
  "saniscară": { jenis: "wewaran", syarat: [{ w7: 7 }] },
  // saptawara + pañcawara
  "rĕdité wagé": { jenis: "wewaran", syarat: [{ w7: 1, w5: 4 }] },
  "somă umanis": { jenis: "wewaran", syarat: [{ w7: 2, w5: 1 }] },
  "aṅgară paiṅ": { jenis: "wewaran", syarat: [{ w7: 3, w5: 2 }] },
  "aṅgară wagé": { jenis: "wewaran", syarat: [{ w7: 3, w5: 4 }] },
  "budă kliwon": { jenis: "wewaran", syarat: [{ w7: 4, w5: 5 }] },
  "wraspati paiṅ": { jenis: "wewaran", syarat: [{ w7: 5, w5: 2 }] },
  "sukră pon": { jenis: "wewaran", syarat: [{ w7: 6, w5: 3 }] },
  "saniscară kliwon": { jenis: "wewaran", syarat: [{ w7: 7, w5: 5 }] },
  // triwara, ṣaḍwara, aṣṭawara, saṅawara
  "pasah": { jenis: "wewaran", syarat: [{ w3: 1 }] },
  "bĕtĕṅ": { jenis: "wewaran", syarat: [{ w3: 2 }] },
  "kajĕṅ": { jenis: "wewaran", syarat: [{ w3: 3 }] },
  "kajĕṅ kliwon": { jenis: "dewasa", syarat: [{ w3: 3, w5: 5 }] },
  "kajĕṅ kliwon uwudan": { jenis: "dewasa", syarat: [{ w3: 3, w5: 5, pangelong: 0 }] },
  "bĕtĕṅ was": { jenis: "dewasa", syarat: [{ w3: 2, w6: 5 }] },
  "aryaṅ nĕmu brahmă": { jenis: "dewasa", syarat: [{ w6: 2, w8: 6 }] },
  "brahmă": { jenis: "wewaran", syarat: [{ w8: 6 }] },
  "tulus": { jenis: "wewaran", syarat: [{ w9: 8 }] },
  "dadi": { jenis: "wewaran", syarat: [{ w9: 9 }] },
  // paro bulan
  "pĕnaṅgal": { jenis: "wewaran", syarat: [{ penanggal: 0 }] },
  "paṅĕloṅ": { jenis: "wewaran", syarat: [{ pangelong: 0 }] },
  "pĕnaṅgal 1": { jenis: "wewaran", syarat: [{ penanggal: 1 }] },
  "pĕnaṅgal 11": { jenis: "wewaran", syarat: [{ penanggal: 11 }] },
  "purnamă": { jenis: "wewaran", syarat: [{ purnama: 1 }] },
  "tilĕm": { jenis: "wewaran", syarat: [{ tilem: 1 }] },
  "taṅgal 5, 6 (bukan saniscară), 7 (bukan wraspati)": { jenis: "wewaran",
    syarat: [..._suarthaTanggal(5), ..._suarthaTanggal(6, 7), ..._suarthaTanggal(7, 5)] },
  // sasih
  "sasih katigă": { jenis: "wewaran", syarat: [{ sasih: 3 }] },
  "sasih kapat": { jenis: "wewaran", syarat: [{ sasih: 4 }] },
  "sasih kalimă": { jenis: "wewaran", syarat: [{ sasih: 5 }] },
  "sasih kanĕm": { jenis: "wewaran", syarat: [{ sasih: 6 }] },
  "sasih kapitu": { jenis: "wewaran", syarat: [{ sasih: 7 }] },
  "sasih kawolu": { jenis: "wewaran", syarat: [{ sasih: 8 }] },
  "sasih kasaṅă": { jenis: "wewaran", syarat: [{ sasih: 9 }] },
  "sasih kadasă": { jenis: "wewaran", syarat: [{ sasih: 10 }] },
  "sasih dĕṣṭă": { jenis: "wewaran", syarat: [{ sasih: 11 }] },
  "sasih sadă": { jenis: "wewaran", syarat: [{ sasih: 12 }] },
  // iṅkĕl: berlaku bila iṅkĕl wuku, iṅkĕl dină (urutan iṅkĕl menurut nomor
  // jĕjĕpan), atau jĕjĕpan yang sepadan (paksi = manuk; buku tanpa padanan jĕjĕpan)
  "iṅkĕl woṅ": { jenis: "dewasa", syarat: [{ ingkel: 1 }, { jejepan: 1 }, { jejepan: 5 }] },
  "iṅkĕl sato": { jenis: "dewasa", syarat: [{ ingkel: 2 }, { jejepan: 2 }, { jejepan: 3 }] },
  "iṅkĕl mină": { jenis: "dewasa", syarat: [{ ingkel: 3 }, { jejepan: 3 }, { jejepan: 1 }] },
  "iṅkĕl manuk": { jenis: "dewasa", syarat: [{ ingkel: 4 }, { jejepan: 4 }, { jejepan: 6 }] },
  "iṅkĕl taru": { jenis: "dewasa", syarat: [{ ingkel: 5 }, { jejepan: 5 }, { jejepan: 2 }] },
  "iṅkĕl buku": { jenis: "dewasa", syarat: [{ ingkel: 6 }, { jejepan: 6 }] },
  "jĕjĕpan patră": { jenis: "dewasa", syarat: [{ jejepan: 4 }] },
  // kală tigă: aṣṭawara kală tiga hari berturut-turut (rĕdité-aṅgară duṅulan)
  "kală tigă duṅulan": { jenis: "dewasa", syarat: [{ wuku: 11, w8: 7 }] },
  // sasih anglawéan / matĕras bută: ṅunaratri 14/15 (pĕnaṅgal 14 + purnamă, atau
  // tilĕm hilang menjadi pĕnaṅgal 1)
  "sasih anglawéan / matĕras bută": { jenis: "dewasa", syarat: [{ ngunaratri15: 1 }] },
  "watĕk woṅ": { jenis: "dewasa", syarat: [{ watekMadya: 1 }] },
  "watĕk gajah": { jenis: "dewasa", syarat: [{ watekMadya: 2 }] },
  "watĕk watu": { jenis: "dewasa", syarat: [{ watekMadya: 3 }] },
  "watĕk bută": { jenis: "dewasa", syarat: [{ watekMadya: 4 }] },
  "watĕk suku": { jenis: "dewasa", syarat: [{ watekMadya: 5 }] },
  // uncal walung/galung: aṅgară duṅulan (wuku 11) sampai budă pahaṅ (wuku 16, pĕgat uwakan)
  "uncal walung (aṅgară duṅulan - budă pahaṅ)": { jenis: "dewasa", syarat: [
    ...[3, 4, 5, 6, 7].map(w7 => ({ wuku: 11, w7 })), { wuku: 12 }, { wuku: 13 }, { wuku: 14 }, { wuku: 15 },
    ...[1, 2, 3, 4].map(w7 => ({ wuku: 16, w7 }))] },
  "rahinan, pujawali": { jenis: "dewasa", syarat: [{ rahinan: 1 }] },
};

// ---- Kelompok ----
const KELOMPOK_SUARTHA = {
  "semua dewasa geni": () => [...DEWASA_BALI.filter(d => /^(a?gni|gĕni) /.test(d.nama)).map(d => d.nama), "brahmă"],
  "semua dewasa Dewa Yadnya": () => DEWASA_BALI.filter(d => d.sifat !== "ala" && d.baik.includes("dewa_yadnya")).map(d => d.nama),
  "semua dewasa Dewa, Manusa, dan Pitra Yadnya": () => DEWASA_BALI
    .filter(d => d.sifat !== "ala" && ["dewa_yadnya", "manusa_yadnya", "pitra_yadnya"].some(k => d.baik.includes(k))).map(d => d.nama),
  "dewasa amĕrtă": () => DEWASA_BALI.filter(d => d.sifat === "ayu" && /^amĕrtă/.test(d.nama)).map(d => d.nama),
};

const BELUM_DIKETAHUI_SUARTHA = ["basah cĕnik", "basah gĕdé", "kală kutilă muṅgah", "kală kutilă turun", "kală mapas",
  "suduk ragă", "suduk rabi"];

// ---- Aturan per kegiatan ----
const ATURAN_SUARTHA = [
  // pertanian
  { untuk: ["mengolah_tanah"], anjuran: ["wuku lanus", "basah cĕnik", "pamacĕkan", "kală tampak"], hindari: ["kală mĕrĕṅ", "kală olih"] },
  { untuk: ["membasmi_hama"], anjuran: ["pĕpĕdan", "kală bĕsĕr", "kală buiṅrau"] },
  { untuk: ["simpan_padi"], anjuran: ["srigati", "srigati jĕnĕk", "srigati turun", "sri murti"] },
  { untuk: ["mantenin_padi"], anjuran: ["srigati jĕnĕk"] },
  { untuk: ["sadap_nira"], anjuran: ["kală bĕsĕr", "kală kĕciran", "iṅkĕl taru"] },
  { untuk: ["menanam_umbi"], anjuran: ["somă", "asuajĕg turun", "kală ĕmpas muṅgah", "kală ĕmpas turun", "kală luaṅ", "kală tampak", "kală olih"] },
  { untuk: ["menanam_daun"], anjuran: ["aṅgară", "kală gumaraṅ turun", "kală tampak"],
    hindari: ["kală gumaraṅ muṅgah", "kală mĕrĕṅ", "kală muas", "kală sor"] },
  { untuk: ["menanam_bunga"], anjuran: ["budă", "kală tampak"], hindari: ["kală mĕrĕṅ", "kală muas"] },
  { untuk: ["menanam_padi", "menanam_palawija"],
    anjuran: ["wraspati", "basah gĕdé", "dewasa amĕrtă", "amĕrtă masă", "ayu nulus", "srigati muṅgah", "kală tampak"],
    hindari: ["asuajĕg muṅgah", "kală muas", "kală mĕrĕṅ", "kală sor"] },
  { untuk: ["menanam_pohon"], anjuran: ["sukră", "kajĕṅ rĕndĕtan", "kală tampak"],
    hindari: ["iṅkĕl taru", "paṅĕloṅ", "kală olih", "kală mĕrĕṅ", "kală muas", "kală sor"] },
  { untuk: ["menanam_merambat"], anjuran: ["saniscară", "kală tampak"], hindari: ["iṅkĕl buku", "kală mĕrĕṅ"] },

  // peternakan dan perikanan
  { untuk: ["ternak"], anjuran: ["kală baṅkuṅ, kală naṅguṅ", "kală upă", "watĕk gajah"], hindari: ["iṅkĕl sato", "kală rumpuh"] },
  { untuk: ["berburu"], anjuran: ["iṅkĕl sato", "kală katĕmu", "kală kutilă muṅgah"], hindari: ["kală lutuṅ magĕlut"] },
  { untuk: ["melatih_hewan"], anjuran: ["iṅkĕl sato", "tunut masih", "kală aṅin", "kală was", "watĕk suku"] },
  { untuk: ["pelihara_unggas"], hindari: ["iṅkĕl manuk", "paṅĕloṅ", "kală rumpuh"] },
  { untuk: ["berburu_unggas"], anjuran: ["iṅkĕl manuk", "kală katĕmu", "kală tukaran", "kală kutilă muṅgah"], hindari: ["kală lutuṅ magĕlut"] },
  { untuk: ["pelihara_ikan"], hindari: ["iṅkĕl mină", "paṅĕloṅ", "kală suwuṅ"] },
  { untuk: ["menangkap_ikan"], anjuran: ["iṅkĕl mină", "kală mină", "kală andă", "kală jaṅkut", "kală susulan", "kală jĕṅkaṅ", "asuajĕg muṅgah"],
    hindari: ["kală suwuṅ"] },

  // pembangunan
  { untuk: ["pondasi"], anjuran: ["budă kliwon", "kală ĕmpas muṅgah", "kală ĕmpas turun", "kală gumaraṅ muṅgah", "kală gumaraṅ turun",
      "guntur umah/grahă", "watĕk watu"],
    hindari: ["sasih katigă", "sasih kawolu", "sasih kasaṅă", "sasih dĕṣṭă", "sasih sadă", "karnă sulă", "kală brĕgală", "kală buiṅrau",
      "kală sapuhau", "sasih anglawéan / matĕras bută"] },
  { untuk: ["pintu_gerbang"], anjuran: ["kală cĕpitan", "kală ṅadĕg", "kală dĕmit", "kală pagĕr", "kală sor", "kală pañĕnĕṅ", "kală kutilă turun",
      "kală timpaṅ", "watĕk woṅ"] },
  { untuk: ["rangka_atap"], anjuran: ["taṅgal 5, 6 (bukan saniscară), 7 (bukan wraspati)"],
    hindari: ["gĕni rawană", "brahmă", "kală rumpuh", "kală rau", "kală sor", "semua dewasa geni", "gni rawană jĕjĕpan"] },
  { untuk: ["tempat_suci", "lumbung_dapur"], anjuran: ["déwă ṅĕlayaṅ", "amĕrtă déwă", "tulus", "dadi", "semua dewasa Dewa Yadnya"] },
  { untuk: ["sumur"], anjuran: ["kală kĕciran", "bañu milir"], hindari: ["kală olih"] },
  { untuk: ["bendungan"], anjuran: ["kală ṅadĕg", "kală pagĕr", "kală pañĕnĕṅ", "bañu urug"], hindari: ["kală luaṅ", "kală mină", "kală bĕsĕr", "kală sor"] },
  { untuk: ["saluran_air"], anjuran: ["kală bĕsĕr", "kală kĕciran", "kală luaṅ", "bañu milir"] },

  // peralatan
  { untuk: ["alat_tangkap_ikan"], anjuran: ["kală daṅastră", "kală jĕṅkiṅ", "kală jĕṅkaṅ", "kală caplokan", "kală jaṅkut", "kală tigă duṅulan",
      "kală maṅunĕb", "kală mină", "kală ṅamut", "kală mapas", "kală rĕbutan", "kală susulan"] },
  { untuk: ["perahu"], anjuran: ["corok kodoṅ", "déwă ṅĕlayaṅ", "kală rĕbutan", "kală muas", "kală sor"] },
  { untuk: ["senjata_alat"], anjuran: ["kală timpaṅ", "pamacĕkan", "kală pacĕkan", "aryaṅ nĕmu brahmă", "kală awus", "kală bancaran", "kală bĕsĕr",
      "kală caplokan", "kală jaṅkut", "kală daṅastră", "kală gacokan", "kală kĕciran", "kală muncar", "kală muncrat", "kală rau",
      "kală kutilă turun", "kală macan", "kală pati jĕṅkaṅ", "kală baṅkuṅ, kală naṅguṅ", "kală sapuhau", "kală sudukan", "kală wikalpă"] },
  { untuk: ["alat_bunyi"], anjuran: ["kală gĕgĕr"] },
  { untuk: ["menganyam"], anjuran: ["kală kilaṅ-kiluṅ", "kală atat"] },
  { untuk: ["pekerjaan_api"], anjuran: ["semua dewasa geni"] },
  { untuk: ["berlatih_tari"], anjuran: ["subacară"], hindari: ["iṅkĕl woṅ", "kală jĕṅkiṅ", "tanpaguru"] },

  // aneka kegiatan
  { untuk: ["usaha_dagang"], anjuran: ["purnasukă", "sĕdană yogă", "amĕrtă gati", "amĕrtayogă", "ayu nulus", "dauh ayu", "kală cakră",
      "kală gotoṅan", "kală rĕbutan", "kală rajă", "tulus", "dadi"],
    hindari: ["taliwaṅké", "kală maṅap", "kală daṅastră", "kală pati jĕṅkaṅ", "kală luaṅ", "kală ṅrudă", "kală pĕgat"] },
  { untuk: ["pindah_rumah"], anjuran: ["budă kliwon", "pĕnaṅgal", "tulus", "dadi"],
    hindari: ["sasih kasaṅă", "sasih dĕṣṭă", "sasih sadă", "pasah", "paṅĕloṅ", "kală daṅu"] },
  { untuk: ["pelantikan"], anjuran: ["kală rajă", "kală wisésă", "kală pañĕnĕṅ"], hindari: ["sasih kasaṅă", "kală pĕgat", "kală suwuṅ", "paṅĕloṅ"] },
  { untuk: ["awig_awig"], anjuran: ["dauh ayu", "ayu nulus", "kală pañĕnĕṅ"] },
  { untuk: ["pertemuan"], anjuran: ["kală katĕmu", "kală ṅuñă", "kală pañĕnĕṅ"],
    hindari: ["kală pacĕkan", "kală pĕgat", "kală macan", "kală rau", "kală sudukan", "kală suwuṅ", "titibuwuk"] },
  { untuk: ["berobat"], anjuran: ["bĕtĕṅ", "kajĕṅ", "agni aguṅ patră limutan"], hindari: ["pasah", "kală pati"] },
  { untuk: ["meracik_obat"], anjuran: ["kajĕṅ kliwon ĕñitan", "purwani", "purnamă", "kală milĕd", "kală lutuṅ magĕlut", "kală rau"] },
  { untuk: ["kesaktian"], anjuran: ["kală jaṅkut", "kală ṅrudă", "kală pati", "kală maṅunĕb", "kală mapas", "kală timpaṅ", "patră limutan",
      "kajĕṅ kliwon uwudan", "tilĕm"] },
  { untuk: ["belajar"], anjuran: ["somă", "budă", "wraspati", "pĕnaṅgal 1", "tutur mandi", "tunut masih", "dirgahayu", "subacară",
      "déwă ṅĕlayaṅ", "kală olih", "kală isinan"],
    hindari: ["tanpaguru", "kală mrĕtyu", "jĕjĕpan patră"] },
  { untuk: ["menyapih"], anjuran: ["bĕtĕṅ was", "kală pĕgat"] },
  { untuk: ["memindahkan_sakit"], hindari: ["kală sudukan"] },
  { untuk: ["bersenggama"], hindari: ["kală mrĕtyu", "kală ṅrudă", "kală pati", "kală pĕgat", "kajĕṅ kliwon", "purnamă", "tilĕm",
      "aṅgară paiṅ", "rĕdité wagé", "somă umanis", "aṅgară wagé", "budă kliwon", "wraspati paiṅ", "sukră pon", "saniscară kliwon",
      "dadig krană", "pati pată", "pati patĕn"] },

  // upacara yadnya
  { untuk: ["dewa_yadnya", "resi_yadnya"],
    anjuran: ["purwani", "purnamă", "dauh ayu", "ayu nulus", "déwă stată", "déwasă mĕntas", "déwă ṅĕlayaṅ", "déwă wĕrdi", "amĕrtă déwă",
      "amĕrtă masă", "amĕrtă dadi", "amĕrtă akasă", "subacară", "sĕdană tibă", "kală wisésă"],
    waspada: ["kală maṅap", "kală mrĕtyu", "kală pati", "kală rau", "kală sudukan", "kală tĕmah"] },
  { untuk: ["bhuta_yadnya"], anjuran: ["kajĕṅ kliwon", "pañcă prawani", "tilĕm", "purwani", "purnamă", "déwasă mĕntas", "patră limutan",
      "kală gumaraṅ muṅgah", "watĕk bută", "semua dewasa Dewa, Manusa, dan Pitra Yadnya"] },
  { untuk: ["pawiwahan"],
    anjuran: ["somă", "budă", "wraspati", "sukră", "sasih kapat", "sasih kalimă", "sasih kanĕm", "sasih kapitu", "sasih kadasă",
      "amĕrtayogă", "dirgayusă"],
    hindari: ["paṅĕloṅ", "iṅkĕl woṅ", "watĕk woṅ", "kală woṅ", "kală tampak", "kală jĕṅkiṅ", "kală maṅap", "kală mrĕtyu", "kală daṅastră",
      "kală ṅrudă", "kală pati", "kală rau", "kală pĕgat", "kală sudukan", "kală suwuṅ", "kală tĕmah", "kală tigapasah", "mrĕtă sulă",
      "karnă sulă", "dadig krană", "raṅdă tigă", "raruṅ pagĕlaṅan", "taliwaṅké", "suduk ragă", "suduk rabi", "nagă naut",
      "uncal walung (aṅgară duṅulan - budă pahaṅ)"] },
  { untuk: ["melukat"], anjuran: ["kală wisésă", "amĕrtă murti", "amĕrtă dantă", "pañcă amĕrtă", "dasă amĕrtă", "purwani", "purnamă",
      "kajĕṅ kliwon ĕñitan"] },
  { untuk: ["tapa_semadi"], anjuran: ["pĕnaṅgal 11", "amĕrtă dantă", "kală lutuṅ magĕlut"] },
  { untuk: ["pitra_yadnya", "ngaben"], anjuran: ["swargă mĕṅĕ", "amĕrtă akasă", "amĕrtă buwană", "déwă ṅĕlayaṅ", "sĕdană tibă", "tulus", "dadi"],
    hindari: ["kală mrĕtyu", "kală maṅap", "kală sudukan", "kală suwuṅ", "kală tĕmah", "kală gotoṅan", "sĕmut sĕdulur", "gagak anuṅsaṅ pati",
      "raruṅ pagĕlaṅan", "purwani", "purnamă", "pañcă prawani", "tilĕm", "pasah", "rahinan, pujawali", "waspaṅantĕn", "nagă naut"] },
  { untuk: ["ngaben"], hindari: ["sasih kasaṅă", "sasih kadasă", "sasih sadă", "uncal walung (aṅgară duṅulan - budă pahaṅ)"] },
];

// Sisipkan kegiatan baru ke kategorinya
for (const [kategori, items] of Object.entries(KEGIATAN_SUARTHA)) {
  const grup = DAFTAR_KEGIATAN_BALI.find(g => g.kategori === kategori);
  for (const k of items) if (!grup.items.some(x => x.id === k.id)) grup.items.push(k);
}