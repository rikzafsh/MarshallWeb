// =============================================================================
// data/nama-bali.js - nama unsur kalender Bali
// Konvensi sama dengan nama-jawa.js: indeks 0 berisi nama siklusnya, sehingga
// nomor unsur = indeks larik. Hanya nama yang berbeda dari versi Jawa.
//
// Ejaan mengikuti nama-jawa.js (ĕ pĕpĕt, é/è taliṅ, ṅ, ñ, aksara retrofleks
// untuk kata Sanskerta), tetapi a pada suku kata terbuka hanya ditandai pada
// suku kata terakhir, sebagai ă (Jawa: kålå, Bali: kală).
// Sumber nama: balinese-date-js-lib (Apache 2.0), lihat sistem/saka-bali.js.
// =============================================================================

// ---- Pawukon ----
// Bulan tahun wuku (35 hari), dinamai menurut tumpĕk yang menutupnya; tahun dimulai
// sesudah tumpĕk kuniṅan (sistem/pawukon-bali.js jd2tahunWukuBali)
// Sasih kalender Tĕṅanan Pĕgriṅsiṅan (sistem/tenganan.js); kapat sep hanya pada
// tahun III; nomor_sasihTenganan = nomor sasih yang ditulis (0 = tanpa nomor)
const daftar_sasihTenganan = ["sasih",
  "kasă", "karo", "katigă", "kapat", "kapat sep", "kalimă", "kanĕm",
  "kapitu", "kawolu", "kasaṅă", "kadasă", "dĕṣṭă", "sadă"];
const nomor_sasihTenganan = [0, 1, 2, 3, 4, 0, 5, 6, 7, 8, 9, 10, 11, 12];
const daftar_jenisTahunTenganan = ["", "tahun I", "tahun II", "tahun III"];
const daftar_bulanWukuBali = ["tumpĕk",
  "tumpĕk krulut", "tumpĕk uyé", "tumpĕk wayaṅ", "tumpĕk landĕp", "tumpĕk warigă", "tumpĕk kuniṅan",
  "tumpĕk krulut", "tumpĕk uyé", "tumpĕk wayaṅ", "tumpĕk landĕp", "tumpĕk warigă", "tumpĕk kuniṅan"];
const daftar_wukuBali = ["wuku",
  "sintă", "landĕp", "ukir", "kulantir", "tolu", "gumbrĕg", "warigă", "warigadéan",
  "juluṅwaṅi", "suṅsaṅ", "duṅulan", "kuniṅan", "laṅkir", "mĕdaṅsiă", "pujut",
  "pahaṅ", "krulut", "mĕrakih", "tambir", "mĕdaṅkuṅan", "matal", "uyé", "mĕnail",
  "praṅbakat", "bală", "ugu", "wayaṅ", "klawu", "ḍukut", "watugunuṅ"];

// Urutan nomor sama dengan versi Jawa (jd2w1Bali, jd2w2Bali, jd2w3, jd2w4, …)
const daftar_ekawaraBali = ["ékawară", "luaṅ", ""];
const daftar_dwiwaraBali = ["dwiwară", "mĕṅă", "pĕpĕt"];
const daftar_triwaraBali = ["triwară", "pasah", "bĕtĕṅ", "kajĕṅ"];
const daftar_caturwaraBali = ["caturwară", "sri", "labă", "jayă", "mĕnală"];
const daftar_pancawaraBali = ["pañcawară", "umanis", "paiṅ", "pon", "wagé", "kliwon"];
const daftar_sadwaraBali = ["ṣaḍwară", "tuṅléh", "aryaṅ", "urukuṅ", "paniron", "was", "maulu"];
const daftar_saptawaraBali = ["saptawară", "rĕdité", "somă", "aṅgară", "budă", "wraspati", "sukră", "saniscară"];
const daftar_astawaraBali = ["aṣṭawară", "sri", "indră", "guru", "yamă", "ludră", "brahmă", "kală", "umă"];
const daftar_sangawaraBali = ["saṅawară", "daṅu", "jaṅur", "gigis", "nohan", "ogan", "ĕraṅan", "uruṅan", "tulus", "dadi"];
const daftar_dasawaraBali = ["dasawară", "paṇḍită", "pati", "sukă", "dukă", "sri", "manuh", "manusă", "rajă", "déwă", "raksasă"];

const daftar_ingkel = ["iṅkĕl", "woṅ", "sato", "mină", "manuk", "taru", "buku"];
const daftar_jejepan = ["jĕjĕpan", "mină", "taru", "sato", "patră", "woṅ", "paksi"];

// np2pancasudaPawukon, np2rakam, np2paarasan
const daftar_pancasudaBali = ["pañcasudă",
  "wisésă sĕgară", "tuṅgak sĕmi", "satria wibawă", "sumur sinabă", "satria wiraṅ", "bumi kapĕtak", "lĕbu katiub aṅin"];
const daftar_rakamBali = ["rakam",
  "kală tinantaṅ", "dĕmaṅ kanduruwan", "saṅgar wariṅin", "mantri sinarojă", "macan katawaṅ", "nuju pati"];
const daftar_paarasanBali = ["pararasan",
  "aras tudiṅ", "aras kĕmbaṅ", "laku bintaṅ", "laku bulan", "laku suryă",
  "laku air", "laku bumi", "laku api", "laku aṅin", "laku paṇḍită sakti"];

// Lintang wuku (ala-ayuning dewasa wuku, kalender Suartha), indeks = nomor wuku
const daftar_lintangWukuBali = ["lintaṅ wuku",
  "eraṅ-eraṅ", "tejă", "bade", "kukus", "lawean", "puwuh", "waraṅan", "margă", "aṅin", "salah ukur",
  "taṅis", "kukus", "uluku", "siaṅan", "dĕpat", "prahu pĕgat", "salah ukur", "kiriman", "gowaṅ", "kĕndi",
  "tambak", "waraṅan", "deliṅ", "kumbă", "kumbă", "pĕdati", "werayaṅ", "uluku", "kumbă", "bade"];
const daftar_lintangBali = ["lintaṅ",
  "gajah", "kiriman", "juṅ sarat", "atiwă-tiwă", "saṅkă tikĕl", "bubu boloṅ", "suṅĕṅé",
  "uluku", "pĕdati", "kudă", "gajah mină", "badé", "magĕlut", "pagĕlaṅan",
  "kală suṅsaṅ", "kukus", "asu", "kartikă", "nagă", "aṅsă aṅrĕm", "panah",
  "patrĕm", "lĕmbu", "dĕpat", "taṅis", "salah ukur", "pĕrahu pĕgat", "puwuh ataruṅ",
  "lawéan", "kĕlapă", "yuyu", "lumbuṅ", "kumbă", "udaṅ", "bĕgooṅ"];

const daftar_watekAlit = ["watĕk alit", "lintah", "ulĕr", "gajah", "lĕmbu"];
const daftar_watekMadya = ["watĕk madyă", "woṅ", "gajah", "watu", "bută", "suku"];

const daftar_ekaJalaRsi = ["éka jală rsi",
  "bagnă mapasah", "bahu putră", "buat astawă", "buat kiṅkiṅ", "buat lară", "buat mĕraṅ", "buat sĕbĕt",
  "buat sukă", "dahat kiṅkiṅ", "kamĕranan", "kamĕrtaan", "kasobagian", "kinasihan amĕrtă", "kinasihan jană",
  "laṅgĕṅ kayohanan", "luwih bagiă", "maṅgih bagiă", "maṅgih sukă", "patiniṅ amĕrtă", "rahayu", "sidă kasobagian",
  "subagiă", "sukă kapaṅgih", "sukă pinaṅgih", "sukă rahayu", "tiniṅgaliṅ sukă", "wĕrdi putră", "wĕrdi sarwă mulé"];

// ---- Saka Bali (sistem/saka-bali.js) ----
const daftar_sasihBali = ["sasih",
  "kasă", "karo", "katigă", "kapat", "kalimă", "kanĕm",
  "kapitu", "kawolu", "kasaṅă", "kadasă", "dĕṣṭă", "sadă"];
const daftar_sisipanSasihBali = ["", "mală", "nampih"];
const daftar_keteranganTanggalBali = ["", "pĕnaṅgal", "paṅĕloṅ", "purnamă", "tilĕm"];
// Saṅkĕr pengalihan (urutan ṅunaratri tiap 63 hari, wuku maju 9): éka suṅsaṅ,
// dwi tambir, tri klawu, catur warigă, pañca pahaṅ, sad bală, sapta kulantir,
// aṣṭa laṅkir, nawa uyé, daša sintă (sistem/saka-bali.js jd2pengalihanBali)
const daftar_sangkerBali = ["saṅkĕr", "éka", "dwi", "tri", "catur", "pañca", "sad", "sapta", "aṣṭa", "nawa", "daša"];

// Nama tiŧi (taṅgal 1-15) pĕnaṅgal dan paṅĕloṅ, urip taṅgal, dan nama hari menurut
// taṅgal (1-15 pĕnaṅgal, 16-30 paṅĕloṅ 1-15)
const daftar_tithiPenanggalBali = ["tiŧi pĕnaṅgal",
  "pratipadă", "dwityă", "tritiyă", "caturŧi", "pañcami", "sadwi", "saptami", "aṣṭami",
  "nawami", "dašami", "ékadaši", "dwidaši", "triyodaši", "caturdaši", "pañcadaši"];
const daftar_tithiPangelongBali = ["tiŧi paṅĕloṅ",
  "ékăkalpă", "dwiklikă", "trimukă", "caturtiñcă", "pañcănétră", "sadgaṇă", "saptăƀuwană", "aṣṭăgaṇă",
  "nawăđipă", "dašăƀujă", "ékădašăkală", "dwidašăkală", "tridašăguṇă", "caturdašănètri", "pañcădašăƀujă"];
const urip_tanggalBali = [0, 5, 1, 4, 6, 5, 8, 9, 3, 7, 1, 4, 6, 5, 8, 9];
const daftar_hariTanggalBali = ["hari",
  "kuda", "kidaṅ", "macan", "kuciṅ", "sampi", "kĕrbꜷ", "tikus", "dĕbu", "añjiṅ", "naga",
  "kambiṅ", "mayaṅ", "gajah", "siṅa", "ikan",
  "lilin", "uluṅ", "kĕlapa", "bantèṅ", "hantu", "arĕṅ", "uḍaṅ", "samudra", "paré", "madu",
  "kala", "ular", "paḍi", "ulat", "lidi"];
const daftar_pratithiSamutpada = ["pratithi samut padă",
  "trĕsnă", "upadană", "bhawă", "jati", "jaramarană", "awidyă",
  "saskară", "widnyană", "namarupă", "sadayatană", "sĕparsă", "wédană"];

// ---- Rahinan (primbon/rahinan-bali.js) ----
const daftar_rahinanBali = ["rahinan",
  "somă ribĕk", "sabuh ĕmas", "pagĕr wĕsi", "tumpĕk landĕp", "tumpĕk uduh",
  "sugihan jawă", "sugihan bali", "pĕñĕkĕban galuṅan", "pĕñajaan galuṅan", "pĕnampahan galuṅan",
  "galuṅan", "manis galuṅan", "pĕmaridan guru", "ulihan", "pĕmacĕkan aguṅ",
  "pĕnampahan kuniṅan", "kuniṅan", "pĕgat uwakan", "tumpĕk kandaṅ", "tumpĕk wayaṅ",
  "saraswati", "bañu pinaruh", "siwă ratri", "tawur aguṅ kasaṅă", "ñĕpi",
  "ṅĕmbak gĕni", "budă cĕmĕṅ", "aṅgară kasih", "kajĕṅ kliwon", "purnamă", "tilĕm"];

// Windu tahun Saka (lihat tahunSakaBali2rahTenggek)
const daftar_winduBali = ["windu", "adi", "kuṇṭară", "sĕṅară", "sañcayă"];

// Nama tahun putaran 10 (angka terakhir tahun Saka, 0 = 10) dan putaran 12 (rah pĕṅuñan)
const daftar_tahunDasaBali = ["tahun",
  "gajah", "tikus", "lĕmbu", "macan", "sasab", "sarpa", "ulă", "kudă", "mésă", "oré"];
const daftar_tahunRolasBali = ["tahun",
  "mésă", "wrisabă", "mintună", "rĕkată", "siṅă", "kanyă", "tulă", "mĕrcikă", "danuh", "ĕmpas", "kumbă", "mină"];