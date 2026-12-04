// =============================================================================
// data/nama-bugis.js - nama unsur kalender Bugis
// Konvensi sama dengan nama-jawa.js: indeks 0 berisi nama siklusnya, sehingga
// nomor unsur = indeks larik.
// =============================================================================

// Bilaṅ duappulo: siklus 20 hari
const daftar_bilangDuappulo = ["bilaṅ duappulo",
  "poṅ", "paṅ", "lumawa", "wajiṅ", "wuṅa-wuṅa",
  "talĕttu", "aṅa", "wĕbbo", "wagé", "cĕmpa",
  "tulé", "ariéṅ", "béruku", "paniroṅ", "mauwa",
  "déttia", "soma", "aṅkara", "jéppati", "tumpakalé"];

// Tiga putaran bilaṅ duappulo dalam satu daur 60 hari
const daftar_putaranBilang = ["putaran", "juruwatta", "banawa", "bisaka"];

// Bilaṅ tĕllu: tiga hari, mulai lagi dari 1 setiap poṅ; namanya berbeda untuk tiap putaran.
// Pakai daftar_bilangTellu[putaran][nomor] atau nb2namaBilangTellu(nb).
const daftar_bilangTellu = ["bilaṅ tĕllu",
  ["juruwatta", "tasimara supai", "golla paérui", "pĕttu dallé'i"],
  ["banawa", "pĕttu rilaoni", "tassitĕmmaésai", "golla tĕtti busai"],
  ["bisaka", "golla paérui", "pĕttu polé summaṅĕ'i", "tasi polé bĕrĕ'i"]];

// Bilaṅ ĕppa: empat hari
const daftar_bilangEppa = ["bilaṅ ĕppa", "tuoi", "matéi", "ĕṅkai", "dé'i"];

// Bilaṅ lima: lima hari
const daftar_bilangLima = ["bilaṅ lima", "mappéaṅṅi", "palai", "rialai", "tĕttudaṅṅi", "masara ininnawa"];

// Bilaṅ aséra: sembilan hari, mulai lagi dari 1 setiap poṅ; namanya berbeda untuk tiap putaran.
// Pakai daftar_bilangAsera[putaran][nomor] atau nb2namaBilangAsera(nb).
const daftar_bilangAsera = ["bilaṅ aséra",
  ["juruwatta", "poṅ batu paonroṅ", "paténrĕ rukai", "goari latui", "tĕssisumpala timui",
    "maṅasĕtti kĕrai", "marummamĕṅ sibaui", "paniroṅ matujui", "palélé kéanui", "panorĕṅ mulliṅi"],
  ["banawa", "poṅ tosĕnrijawa", "paténrĕ pisésai", "goari kupui", "tĕssisumpala totoi",
    "maṅasĕtti punnai", "marummamĕṅ takaui", "paniroṅ mamalai", "palélé mutamai", "panorĕṅ uṅaé cawai"],
  ["bisaka", "poṅ alé karaja", "paténrĕ méwakabaṅi", "goari tĕnri oloi", "tĕssisumpala wajui",
    "maṅasĕtti pujai", "marummamĕṅ tunru bélai", "paniroṅ céṅai", "palélé tĕnri sui i", "panorĕṅ mattérui"]];

// Bulan Bugis (bilaṅ tauṅ), mulai sarawanai pada 16 Mei. Lihat sistem/bugis.js.
const daftar_bulanBugis = ["bulan",
  "sarawanai", "padawaranai", "sujiari", "paciṅkai", "pasiyai", "maṅasirai",
  "maṅaséttiwi", "maṅalompai", "nagai", "palagunai", "bĕsakai", "jĕttai"];

// Nama hari sepekan (saptawara), Ahad..Sabtu
const daftar_hariPekanBugis = ["hari", "aha'", "sénéṅ", "sĕlasa", "rabaṅ", "kammisi", "juma", "sattu"];

// Kalender Hijriah Bugis (sipariyama). Lihat sistem/hijriah-bugis.js.
// Nama tahun dalam daur 8 tahun; tahun panjang: ha, dalen riolo, wawu.
const daftar_tahunSipariyama = ["sipariyama",
  "alépu'", "ha", "jim", "zé", "dalen riolo", "ba", "wawu", "dalen rimonri"];

const daftar_bulanHijriahBugis = ["bulan",
  "muharraṅ", "saparĕṅ", "rabiulĕ awali", "rabiulĕ ahiri", "jumadilĕ awali", "jumadilĕ ahiri",
  "rajja'", "sabaṅ", "ramalaṅ", "sawwalĕṅ", "sulĕkaéda", "sulĕhajji"];

// Taqwīm (120 tahun), menurut hari 1 muharraṅ tahun alépu' (indeks = hari sepekan,
// 1 = aha'). Yang kosong belum diketahui namanya.
const daftar_taqwimHijriahBugis = ["taqwīm",
  "", "", "ṡalāṡiyyaḧ", "arbaʿiyyaḧ", "ḵamsiyyaḧ", "", ""];
