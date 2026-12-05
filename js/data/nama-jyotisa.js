// =============================================================================
// data/nama-jyotisa.js - nama unsur kalender Jawa Kuno / jyotisa
// (bulan Jawa Kuno, tithi, naksatra, paksa, dewata, yoga, mandala, karana,
// wara dan wuku). Dipakai sistem/jyotisa.js dan halaman/jawa-kuno.js.
// Teks dalam bentuk Unicode NFC.
// =============================================================================

const daftar_bulanJawaKuno = ["", "cꜽtꭉa", "wꜽšāꝁa", "jỿéṣṭa", "äsađa", "šꭉawaṇa", "ƀadꭉawāda", "äsuji", "kar̀t͟tika", "mār̀g͟gašira", "puṣā", "māǥa", "ꝑalguṇa"];
const daftar_tithi = ["", "pꭉaŧama", "dwitīya", "tr̥tīya", "catur̀ŧī", "pañcamī", "ṣaṣṭī", "saptamī", "äṣṭamī", "nawamī", "dašamī", "ë́kādašī", "dwādašī", "tꭉayodašī", "catur̀dašī", "pañcadašī"]
const daftar_naksatra = ["", "äšwini", "ƀaraṇī", "kr̥t͟tikā", "rohiṇī", "mr̥gašīr̀ṣa", "ǟr̀dꭉā", "punar̀wasu", "puṣỿa", "ǟšléṣā", "maǥā", "pūr̀w͟wa⹝ꝑalguṇī", "üttara⹝ꝑalguṇī", "hasta", "citꭉā", "swāti", "wišāꝁā", "änurāđā", "jỿéṣŧ̣ā", "mūla", "pūr̀w͟wa⹝ǟṣāđ̣ā", "üttara⹝ǟṣāđ̣ā", "šꭉāwaṇa", "đaniṣŧ̣ā", "šataƀiṣā", "pūr̀w͟wa⹝ƀādꭉapada", "üttara⹝ƀādꭉapada", "réwatī"]
const daftar_paksa = ["", "šukla", "kr̥ṣṇa"]
const daftar_dewata = ["", "äšwini", "yama", "ägnī", "bꭉahmā", "candꭉa", "šiwa", "ǟditỿa", "br̥haspati", "nāga", "pitara", "ƀagā", "ǟr̀y⃭ỿamana", "ǟditỿa", "wiswakaṙmma", "wayu", "ïndrâgni", "mitꭉa", "ïndꭉa", "nꜽr̥̈̄ti", "jala", "wišwadéwā", "wiṣṇu", "äṣṭawasu", "warūṇa", "äjꜽkapāda", "ähir̀buđnỿa", "pūṣā"]
const daftar_yoga = ["", "wiṣkamƀa", "pꭉīti", "ǟyuṣmāna", "sꜷƀāgỿa", "šoƀana", "ätigaṇḍa", "sukar̀m͟mā", "đr̥ti", "šūla", "gaṇḍa", "wr̥dđi", "đꭉuwa", "wỿāǥāta", "har̀ṣaṇa", "wajꭉa", "sidđi", "wỿatipāta", "warīyas⸝", "pariǥa", "šiwa", "sidđa", "sāđỿa", "šuƀa", "šukla", "bꭉahma", "mahe̋ndꭉa", "wꜽđr̥ti"]
const daftar_mandala = ["", "bāyabỿa", "ǟgnéya", "ǟgnéya", "mahe̋ndꭉa", "bāyabỿa", "bāruṇỿa", "bāyabỿa", "ǟgnéya", "bāruṇỿa", "ǟgnéya", "ǟgnéya", "bāyabỿa", "bāyabỿa", "bāyabỿa", "bāyabỿa", "ǟgnéya", "mahe̋ndꭉa", "mahe̋ndꭉa", "bāruṇỿa", "bāruṇỿa", "mahe̋ndꭉa", "mahe̋ndꭉa", "mahe̋ndꭉa", "bāruṇỿa", "mahe̋ndꭉa", "bāruṇỿa", "bāruṇỿa"]
const daftar_karana = ["", "kimtuǥna", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "sakuni", "catuṣpāda", "nāga"]

// Pawukon versi Jawa Kuno (nomor sama dengan sistem/pawukon.js)
const daftar_saptawaraJawaKuno = ["saptawāra", "raditỿa", "soma", "äṅgara", "buđa", "wr̥haspati", "šukꭉa", "šanꜽšcara"];
const daftar_pancawaraJawaKuno = ["pañcawāra", "ümanis⸝", "pahiŋ", "pon", "wagꜽ", "kaliww̭ͧan⸝"];
const daftar_sadwaraJawaKuno = ["sadwāra", "tuŋlꜽ", "hariyaŋ", "wurukuŋ", "panir̀w͟wan⸝", "wās⸝", "mawulu"];
const daftar_wukuJawaKuno = ["wuku",
  "sinta", "landĕp⸝", "wukir⸝", "kurantil⸝", "tolu", "gumbr̥ᵉ̆g", "wariga", "warigadỿan⸝", "juluŋwaṅi", "suṅsaŋ", "duṅulan⸝", "kuniṅan⸝", "laṅkir⸝", "maḍasiha", "juluŋpujut⸝",
  "pahaŋ", "kuruwĕlut⸝", "marakiḥ", "tambir⸝", "maḍaŋkuṅan⸝", "mahatal⸝", "wuyꜽ", "manahil⸝", "praŋbakat⸝", "bala", "wugu", "wayaŋ", "kulawu", "ḍukut⸝", "watugunuŋ"];