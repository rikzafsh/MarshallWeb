// =============================================================================
// data/nama-jyotisa.js - nama unsur kalender Jawa Kuno / jyotisa
// (bulan Jawa Kuno, tithi, naksatra, paksa, dewata, yoga, mandala, karana,
// wara dan wuku). Dipakai sistem/jyotisa.js dan halaman/jawa-kuno.js.
// Teks dalam bentuk Unicode NFC.
// =============================================================================

const daftar_bulanJawaKuno = ["", "cꜽtꭉa", "wꜽšāꝁa", "jỿéṣṭa", "äsađa", "šꭉawaṇa", "ƀadꭉawāda", "äsuji", "kar̀ttika", "mār̀ggašira", "puṣā", "māǥa", "ꝑalguṇa"];
const daftar_tithi = ["", "pꭉaŧama", "dwitīya", "tr̥tīya", "catur̀ŧī", "pañcamī", "ṣaṣṭī", "saptamī", "äṣṭamī", "nawamī", "dašamī", "ë́kādašī", "dwādašī", "tꭉayodašī", "catur̀dašī", "pañcadašī"]
const daftar_naksatra = ["", "äšwini", "ƀaraṇī", "kr̥ttikā", "rohiṇī", "mr̥gašīr̀ṣa", "ǟr̀dꭉā", "punar̀wasu", "puṣỿa", "ǟšléṣā", "maǥā", "pūr̀wwa⹝ꝑalguṇī", "üttara⹝ꝑalguṇī", "hasta", "citꭉā", "swāti", "wišāꝁā", "änurāđā", "jỿéṣŧ̣ā", "mūla", "pūr̀wwa⹝ǟṣāđ̣ā", "üttara⹝ǟṣāđ̣ā", "šꭉāwaṇa", "đaniṣŧ̣ā", "šataƀiṣā", "pūr̀wwa⹝ƀādꭉapada", "üttara⹝ƀādꭉapada", "réwatī"]
const daftar_paksa = ["", "šukla", "kr̥ṣṇa"]
const daftar_dewata = ["", "äšwini", "yama", "ägnī", "bꭉahmā", "candꭉa", "šiwa", "ǟditỿa", "br̥haspati", "nāga", "pitara", "ƀagā", "ǟr̀yỿamana", "ǟditỿa", "wiswakar̀mma", "wayu", "ïndrâgni", "mitꭉa", "ïndꭉa", "nꜽr̥̈̄ti", "jala", "wišwadéwā", "wiṣṇu", "äṣṭawasu", "warūṇa", "äjꜽkapāda", "ähir̀buđnỿa", "pūṣā"]
const daftar_yoga = ["", "wiṣkamƀa", "pꭉīti", "ǟyuṣmāna", "sꜷƀāgỿa", "šoƀana", "ätigaṇḍa", "sukar̀mmā", "đr̥ti", "šūla", "gaṇḍa", "wr̥dđi", "đꭉuwa", "wỿāǥāta", "har̀ṣaṇa", "wajꭉa", "sidđi", "wỿatipāta", "warīyas⸝", "pariǥa", "šiwa", "sidđa", "sāđỿa", "šuƀa", "šukla", "bꭉahma", "mahe̋ndꭉa", "wꜽđr̥ti"]
const daftar_mandala = ["", "bāyabỿa", "ǟgnéya", "ǟgnéya", "mahe̋ndꭉa", "bāyabỿa", "bāruṇỿa", "bāyabỿa", "ǟgnéya", "bāruṇỿa", "ǟgnéya", "ǟgnéya", "bāyabỿa", "bāyabỿa", "bāyabỿa", "bāyabỿa", "ǟgnéya", "mahe̋ndꭉa", "mahe̋ndꭉa", "bāruṇỿa", "bāruṇỿa", "mahe̋ndꭉa", "mahe̋ndꭉa", "mahe̋ndꭉa", "bāruṇỿa", "mahe̋ndꭉa", "bāruṇỿa", "bāruṇỿa"]
const daftar_karana = ["", "kimtuǥna", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "sakuni", "catuṣpāda", "nāga"]

// Pawukon versi Jawa Kuno (nomor sama dengan sistem/pawukon.js)
const daftar_saptawaraJawaKuno = ["saptawāra", "raditỿa", "soma", "äṅgara", "buđa", "wr̥haspati", "šukꭉa", "šanꜽšcara"];
// Triwāra (r̀ggas pasar⸝), rumus Bali (np2w3): wijaya⹝kꭉānta = pasah, wijaya⹝maṅgala = bĕtĕṅ,
// wijaya⹝pūra = kajĕṅ
const daftar_triwaraJawaKuno = ["triwāra", "wijaya⹝kꭉānta", "wijaya⹝maṅgala", "wijaya⹝pūra"];
const daftar_pancawaraJawaKuno = ["pañcawāra", "ümanis⸝", "pahiŋ", "pon", "wagꜽ", "kaliwwan⸝"];
const daftar_sadwaraJawaKuno = ["sadwāra", "tuŋlꜽ", "hariyaŋ", "wurukuŋ", "panir̀wwan⸝", "wās⸝", "mawulu"];
const daftar_wukuJawaKuno = ["wuku",
  "sinta", "landĕp⸝", "wukir⸝", "kurantil⸝", "tolu", "gumbr̥ᵉ̆g", "wariga", "warigadỿan⸝", "juluŋwaṅi", "suṅsaŋ", "duṅulan⸝", "kuniṅan⸝", "laṅkir⸝", "maḍasiha", "juluŋpujut⸝",
  "pahaŋ", "kuruwĕlut⸝", "marakiḥ", "tambir⸝", "maḍaŋkuṅan⸝", "mahatal⸝", "wuyꜽ", "manahil⸝", "praŋbakat⸝", "bala", "wugu", "wayaŋ", "kulawu", "ḍukut⸝", "watugunuŋ"];

// Suku kata pertama tiap nama wara (ditebalkan di halaman Jawa Kuno)
const sukuAwal_saptawaraJawaKuno = ["", "ra", "so", "äṅ", "bu", "wr̥", "šu", "ša"];
const sukuAwal_pancawaraJawaKuno = ["", "ü", "pa", "po", "wa", "ka"];
const sukuAwal_sadwaraJawaKuno = ["", "tuŋ", "ha", "wu", "pa", "wā", "ma"];

// Rāśi (sideris), indeks 1 = meša; lambang zodiak (dengan pemilih variasi teks)
const daftar_rasi = ["rāšī", "meša", "wr̥ṣaƀa", "miŧuna", "kar̀kka", "siṅha", "kanỿā", "tūla", "mr̥cꞓika", "đanuḥ", "makara", "kumƀa", "mīna"];
const simbol_rasi = ["", "♈\uFE0E", "♉\uFE0E", "♊\uFE0E", "♋\uFE0E", "♌\uFE0E", "♍\uFE0E",
  "♎\uFE0E", "♏\uFE0E", "♐\uFE0E", "♑\uFE0E", "♒\uFE0E", "♓\uFE0E"];

// Muhūr̀tta: 15 siang (1-15) dan 15 malam (16-30) dengan nama yang sama
// Par̀wwéṣa: penguasa par̀wwa (selang ±173 hari antara dua kemungkinan gerhana Bulan),
// bergiliran tujuh (Bṛhatsaṃhitā V.19-23, lihat jd2parwesaJawaKuno)
const daftar_parwesa = ["par̀wwéṣa", "bꭉahmā", "šaši", "ïndꭉa", "kuwéra", "baruṇa", "ägni", "yama"];

// R̥̈tu (musim), dua bulan amānta tiap r̥̈tu mulai cꜽtꭉa
const daftar_rtu = ["r̥̈tu", "wasanta", "gꭉīṣma", "war̀ṣā", "šarad", "hemanta", "šišira"];

// Äyana (lihat rasi2ayana) dan nama saṅkrānti
const daftar_ayana = ["äyana", "üttarâyana", "dakṣiṇâyana"];
const nama_sankranti = "saŋkꭉānti";

// Era tahun lain (lihat tahunSaka2eraJawaKuno)
const nama_eraJawaKuno = { sanjaya: "sañjaya", wikrama: "wikꭉama", kaliyuga: "kali⹝yuga" };

// Gerhana Bulan dan Matahari
const nama_gerhanaJawaKuno = { bulan: "candꭉa gꭉahaṇa", matahari: "sūr̀yỿa gꭉahaṇa" };

const daftar_muhurta = ["muhūr̀tta", "rꜷdꭉa", "šwéta", "mꜽtꭉa", "sāraƀaṭa", "sāwitꭉa", "wꜽrājỿa", "wišwāwasu", "äƀijit⸝", "rꜷhiṇa", "bala", "wijaya", "nꜽriti", "baruṇa", "somỿa", "bago"];