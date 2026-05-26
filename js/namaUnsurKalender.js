const daftar_ekawara = ["ékåwårå", "luwaṅ", ""];
const daftar_dwiwara = ["dwiwårå", "pĕpĕt", "mĕṅå"];
const daftar_triwara = ["triwårå", "pasah", "bètèṅ", "kajĕṅ"];
const daftar_caturwara = ["caturwårå", "sri", "låbå", "jåyå", "mĕnålå"];
const daftar_pancawara = ["påñcåwårå", "lĕgi", "pahiṅ", "pòn", "wagé", "kliwòn"];
const daftar_sadwara = ["sadwårå", "tuṅlé", "ariyaṅ", "wurukuṅ", "paniṅron", "uwas", "mawulu"];
const daftar_saptawara = ["saptåwårå", "akad", "sĕnèn", "slåså", "rĕbo", "kĕmis", "jĕmuwah", "sĕtu"];
const daftar_astawara = ["aṣṭåwåra", "sri", "éndrå", "guru", "yåmå", "rudrå", "bråmå", "kålå", "umå"]
const daftar_sangawara = ["såṅåwårå", "daṅu", "jagur", "gigis", "kéraṅan", "nohan", "wogan", "tulus", "wuruṅ", "dadi"]
const daftar_dasawara = ["dåsåwårå", "paṇḍitå", "pati", "sukå", "dukå", "sri", "manuh", "manuså", "råjå", "déwå", "rasékså"]
const daftar_pancasudaAsli = ["pañcåsudå asli", "waséså sĕgårå", "tuṅgak sĕmi", "satriyå wibåwå", "satriyå wiraṅ", "bumi kapĕṭak", "lĕbu katiyub aṅin"];
const daftar_pancasudaPawukon = ["pañcåsudå pawukon", "waséså sĕgårå", "tuṅgak sĕmi", "satriyå wibåwå", "sumur sinåbå", "satriyå wiraṅ", "bumi kapĕṭak", "lĕbu katiyub aṅin"];
const daftar_rakam = ["rakam", "nuju padu", "kålå tinantaṅ", "saṅgar wariṅin", "mantri sinarojå", "macan kĕtawaṅ", "nuju pati"];
const daftar_paarasan = ["paarasan", "aras tudiṅ", "aras kĕmbaṅ", "laku lintaṅ", "laku bulan", "laku suryå", "laku bañu", "laku bumi", "laku gĕni", "laku aṅin", "aras pĕpĕt"];
const daftar_wuku = ["", "sintå", "landĕp", "wukir", "kuraṇṭil", "tolu", "gumbrĕg", "warigalit", "warigaguṅ", "juluṅwaṅi", "suṅsaṅ", "galuṅan", "kuniṅan", "laṅkir", "måndåsiya", "juluṅpujut", "pahaṅ", "kuruwelut", "marakèh", "tambir", "mĕdaṅkuṅan", "maktal", "wuyé", "manahil", "praṅbakat", "bålå", "wugu", "wayaṅ", "kulawu", "ḍukut", "watugunuṅ"]
const daftar_ringkelWuku = ["", "jalmå", "sato", "mina", "paksi", "taru", "buku"];




const daftar_bulanJawa = ["", "surå", "sapar", "mulud", "bakdåmulud", "jumadilawal", "jumadilakir", "rĕjĕb", "ruwah", "påså", "sawal", "sĕlå", "bĕsar"];
const daftar_tahunJawa = ["", "alip", "éhé", "jimawal", "jé", "dal", "bé", "wawu", "jimakir"]
const daftar_watakTanggal = ["", "kudå", "kidang", "macan", "kuciṅ", "sapi", "kĕbo", "tikus", "lĕmbuwånå", "asu", "någå", "wĕḍus", "mayaṅ", "gajah", "siṅå", "iwak", "malam", "huluṅ", "cèlèṅ", "baṇṭèṅ", "antu", "arĕṅ", "uraṅ", "ulĕr sĕgårå", "paré", "paṇḍé", "kålå", "hĕlaṅ", "pari", "ulĕr", "sådå"]
const daftar_masaWuku = ["", "kaså", "karo", "katigå", "kapat", "kalimå", "kanĕm", "kapitu", "kawolu", "kasåṅå", "kadåså", "dĕṣṭå", "sådå"];
const daftar_sanggrahaMasa = ["", "sumbul", "wakul", "lumbuṅ", "wuluh", "kukusan", "piji", "waluku", "garu", "wusu", "uṅkĕr", "pusuh", "likasan"]
const daftar_paliMasa = ["", "kartikå", "puså", "maṅgasri", "sitrå", "måṅgåkålå", "nåyå", "palgunå", "wisåkå", "jitå", "srawånå", "pådråwånå", "asuji"]
const daftar_paliWarsa = ["", "sambråmå", "biswåwisu", "kålåyudi", "kålåkåṇḍå", "rahutri", "dumdumi", "triyoḍari", "tisimukå", "dinåkårå", "sujarhå", "såḍåmukå", "saḍaksåḍå", "jågålogĕnå", "kilåkå", "prapåwå", "iwå", "cukilå", "bråmådudå", "prasutpati", "aṅgilå", "istrimukå", "påwå", "ipå", "tadu", "iswårå", "wakdaniyå", "pramadi", "wikråmå", "wilå", "sitrapanu", "supanu", "tarunå", "partipå", "wiyå", "sarwåsiti", "sarwådari", "wirodi", "wikuraḍi", "karĕhå", "nantĕnå", "wijåyå", "jåyåhå", "manmåtå", "tunmuki", "wiyolambi", "wulambi", "wikari", "sarwari", "pilåpåwå", "subåkarti", "såbåkarti", "awiyå", "anåndå", "rakcåhå", "piṅgålå", "kålå", "pilåwaṅgå", "sahumiyå", "saḍarunå", "rudrakså"];
const daftar_prawaWarsa = ["", "kanikå", "yåmå", "pratiwi", "suman", "brahmå", "umå", "éndrå", "sri", "iswårå", "pramånå", "wiséså", "ĕså"];
const daftar_purwaWarsa = ["", "pratiwi", "prayånå", "brahmå", "gåṅgå", "bayu", "umå", "sri", "kålå", "margå", "garurå", "barurå", "kirånå"];
const daftar_lambangTahun = ["", "dité kalåbå", "somå wĕrcitå", "aṅgårå rĕkåṭå", "budå wisébå", "rĕspati mintunå", "sukrå minåṅkårå", "tumpak méndå"]
const daftar_tahunSirah = ["dåså råjå", "ékå bumi", "dwi sawah", "tri gunuṅ", "catur sĕgårå", "pañcå tawaṅ", "sad paṅgonan", "sapta apraṅ", "aṣṭå kayaṅan", "nåwå dahånå", "dåså råjå"]
const daftar_windu2 = ["", "sri", "sadånå"]
const daftar_windu3 = ["", "tirtå", "sétå", "båyå"]
const daftar_windu4 = ["", "adi", "kuṇṭårå", "sĕṅårå", "sañcåyå"]
const daftar_windu5 = ["", "guru", "bayu", "gåṅgå", "pratiwi", "bråmå"]
const daftar_windu6 = ["", "karårå", "haṅkårå", "sétrå", "kartå", "praniti", "pranilå"]
const daftar_windu7 = ["", "hantårå", "mĕnilå", "sĕṅårå", "murkå", "maṅkårå", "maṅgådå", "kuwåndå"]
const daftar_windu8 = ["", "pranåtå", "karti", "sĕmbåwå", "sĕmbådå", "hanålå", "sabårå", "prabåwå", "pramånå"]
const daftar_windu10 = ["", "hantårå", "manilå", "saṅårå", "murkå", "maṅkårå", "maṅgådå", "kuwåndå", "tirtå", "sétå", "båyå"];
const daftar_winduSirah = ["", "aṅkårå", "manilå", "sĕṅårå", "murkå", "maṅkårå", "maṅgådå", "kawandå", "tirtå", "sétå", "båyå"];
const daftar_saptawara_kurup = ["saptåwårå kurup", "kad", "nèn", "sa", "bo", "mis", "jĕm", "tu"];
const daftar_pancawara_kurup = ["påñcåwårå kurup", "gi", "hiṅ", "pòn", "gé", "wòn"];
const daftar_tahunJawa_singkat = ["", "a", "hé", "wal", "jé", "dal", "bé", "wa", "kir"]
const daftar_jaman = ["", "", "", "", "", "murkå", "hérucåkrå", "kutilå", "", "", "", "", "", "", "", ""]
const daftar_ramalNabi = ["", "yunus", "ayub", "musa", "nuh", "idris", "ibrahim", "adam", "suléman", "dawud", "ṅisa", "muhammad", "yusup"];
const daftar_lintang = ["", "mijan", "arab", "kukus", "jadi", "dalu", "kudå", "asmå", "sur", "jun", "surtan", "sådå", "sumbul"];
const daftar_mangsaUtama = ["", "katigå", "labuh", "rĕṇḍĕṅ", "udan"]
const daftar_mangsaPendek = ["", "tĕraṅ", "pacĕklik", "sĕmplah", "udan", "paṅarĕp-arĕp", "panèn"]

const daftar_bulanHijriah = ["", "Muharam", "Safar", "Rabiulawal", "Rabiulakhir", "Jumadilawal", "Jumadilakhir", "Rajab", "Syakban", "Ramadan", "Syawal", "Zulkaidah", "Zulhijah"]
const daftar_bulanGreg = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]


const daftar_bulanJawaKuno = ["", "cꜽtꭉa", "wꜽšāꝁa", "jỿéṣṭa", "äsađa", "šꭉawaṇa", "ƀadꭉawāda", "äsuji", "kar̀t͟tika", "mār̀g͟gašira", "puṣā", "māǥa", "ꝑalguṇa"];
const daftar_tithi = ["", "pꭉaŧama", "dwitīya", "tr̥tīya", "catur̀ŧī", "pañcamī", "ṣaṣṭī", "saptamī", "äṣṭamī", "nawamī", "dašamī", "ë́kādašī", "dwādašī", "tꭉayodašī", "catur̀dašī", "pañcadašī"]
const daftar_naksatra = ["", "äšwini", "ƀaraṇī", "kr̥t͟tikā", "rohiṇī", "mr̥gašīr̀ṣa", "ǟr̀dꭉā", "punar̀wasu", "puṣỿa", "ǟšléṣā", "maǥā", "pūr̀w͟wa⹝ꝑalguṇī", "üttara⹝ꝑalguṇī", "hasta", "citꭉā", "swāti", "wišāꝁā", "änurāđā", "jỿéṣŧ̣ā", "mūla", "pūr̀w͟wa⹝ǟṣāđ̣ā", "üttara⹝ǟṣāđ̣ā", "šꭉāwaṇa", "đaniṣŧ̣ā", "šataƀiṣā", "pūr̀w͟wa⹝ƀādꭉapada", "üttara⹝ƀādꭉapada", "réwatī"]
const daftar_paksa = ["", "šukla", "kr̥ṣṇa"]
const daftar_dewata = ["", "äšwini", "yama", "ägnī", "bꭉahmā", "candꭉa", "šiwa", "ǟditỿa", "br̥haspati", "nāga", "pitara", "ƀagā", "ǟr̀y⃭ỿamana", "ǟditỿa", "wiswakaṙmma", "wayu", "ïndrâgni", "mitꭉa", "ïndꭉa", "nꜽr̥̈̄ti", "jala", "wišwadéwā", "wiṣṇu", "äṣṭawasu", "warūṇa", "äjꜽkapāda", "ähir̀buđnỿa", "pūṣā"]
const daftar_yoga = ["", "wiṣkamƀa", "pꭉīti", "ǟyuṣmāna", "sꜷƀāgỿa", "šoƀana", "ätigaṇḍa ", "sukar̀m͟mā ", "đr̥ti ", "šūla ", "gaṇḍa ", "wr̥dđi ", "đꭉuwa ", "wỿāǥāta", "har̀ṣaṇa", "wajꭉa", "sidđi", "wỿatipāta", "warīyas⸝", "pariǥa", "šiwa", "sidđa", "sāđỿa", "šuƀa", "šukla", "bꭉahma", "mahe̋ndꭉa", "wꜽđr̥ti"]
const daftar_mandala = ["", "bāyabỿa", "ǟgnéya", "ǟgnéya", "mahe̋ndꭉa", "bāyabỿa", "bāruṇỿa", "bāyabỿa", "ǟgnéya", "bāruṇỿa", "ǟgnéya", "ǟgnéya", "bāyabỿa", "bāyabỿa", "bāyabỿa", "bāyabỿa", "ǟgnéya", "mahe̋ndꭉa", "mahe̋ndꭉa", "bāruṇỿa", "bāruṇỿa", "mahe̋ndꭉa", "mahe̋ndꭉa", "mahe̋ndꭉa", "bāruṇỿa", "mahe̋ndꭉa", "bāruṇỿa", "bāruṇỿa"]
const daftar_karana = ["", "kimtuǥna", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "wawa", "walawa", "kolawa", "tꜽŧila", "garadi", "waṇija", "wiṣṭi", "sakuni", "catuṣpāda"]