const daftar_ekawara = ["ékåwårå", "luwaṅ", ""];
const daftar_dwiwara = ["dwiwårå", "mĕṅå", "pĕpĕt"];
const daftar_triwara = ["triwårå", "dorå", "wåyå", "byantårå"];
const daftar_triwara_bali = ["triwårå", "pasah", "bètèṅ", "kajĕṅ"];
const daftar_caturwara = ["caturwårå", "sri", "låbå", "jåyå", "mĕnålå"];
const daftar_pancawara = ["påñcåwårå", "lĕgi", "pahiṅ", "pòn", "wagé", "kliwòn"];
const daftar_sadwara = ["sadwårå", "tuṅlé", "ariyaṅ", "wurukuṅ", "paniṅron", "uwas", "mawulu"];
const daftar_saptawara = ["saptåwårå", "akad", "sĕnèn", "slåså", "rĕbo", "kĕmis", "jĕmuwah", "sĕtu"];
const daftar_astawara = ["aṣṭåwåra", "sri", "éndrå", "guru", "yåmå", "rudrå", "bråmå", "kålå", "umå"]
const daftar_sangawara = ["såṅåwårå", "daṅu", "jagur", "gigis", "kéraṅan", "nohan", "wogan", "tulus", "wuruṅ", "dadi"]
const daftar_dasawara = ["dåsåwårå", "paṇḍitå", "pati", "sukå", "dukå", "sri", "manuh", "manuså", "råjå", "déwå", "rasékså"]
const daftar_pancasudaAsli = ["pañcåsudå asli", "waséså sĕgårå", "tuṅgak sĕmi", "satriyå wibåwå", "satriyå wiraṅ", "bumi kapĕṭak", "lĕbu katiyub aṅin"];
const daftar_pancasudaPawukon = ["pañcåsudå pawukon", "waséså sĕgårå", "tuṅgak sĕmi", "satriyå wibåwå", "sumur sinåbå", "satriyå wiraṅ", "bumi kapĕṭak", "lĕbu katiyub aṅin"];
const daftar_rakam = ["rakam", "nuju padu", "kålå tinantaṅ", "saṅgar wariṅin", "mantri sinarojå", "macan kĕtawaṅ", "nuju pati"];
const daftar_paarasan = ["paarasan", "aras tudiṅ", "aras kĕmbaṅ", "laku lintaṅ", "laku bulan", "laku suryå", "laku bañu", "laku bumi", "laku gĕni", "laku aṅin", "aras pĕpĕt"];
const daftar_wuku = ["", "sintå", "landĕp", "wukir", "kuraṇṭil", "tolu", "gumbrĕg", "warigalit", "warigaguṅ", "juluṅwaṅi", "suṅsaṅ", "galuṅan", "kuniṅan", "laṅkir", "måndåsiya", "juluṅpujut", "pahaṅ", "kuruwelut", "marakèh", "tambir", "mĕdaṅkuṅan", "maktal", "wuyé", "manahil", "praṅbakat", "bålå", "wugu", "wayaṅ", "kulawu", "ḍukut", "watugunuṅ"]
const daftar_ringkelWuku = ["", "jalmå", "sato", "mina", "paksi", "taru", "buku"];




const daftar_bulanJawa = ["", "surå", "sapar", "mulud", "bakdåmulud", "jumadilawal", "jumadilakir", "rĕjĕb", "ruwah", "påså", "sawal", "sĕlå", "bĕsar"];
const daftar_tahunJawa = ["", "alip", "éhé", "jimawal", "jé", "dal", "bé", "wawu", "jimakir"]
const daftar_watakTanggal = ["", "kudå", "kidaṅ", "macan", "kuciṅ", "sapi", "kĕbo", "tikus", "lĕmbuwånå", "asu", "någå", "wĕḍus", "mayaṅ", "gajah", "siṅå", "iwak", "malam", "huluṅ", "cèlèṅ", "baṇṭèṅ", "antu", "arĕṅ", "uraṅ", "ulĕr sĕgårå", "paré", "paṇḍé", "kålå", "hĕlaṅ", "pari", "ulĕr", "sådå"]
const daftar_masaWuku = ["", "kaså", "karo", "katigå", "kapat", "kalimå", "kanĕm", "kapitu", "kawolu", "kasåṅå", "kadåså", "dĕṣṭå", "sådå"];
const daftar_sanggrahaMasa = ["", "sumbul", "wakul", "lumbuṅ", "wuluh", "kukusan", "piji", "waluku", "garu", "wusu", "uṅkĕr", "pusuh", "likasan"]
const daftar_paliMasa = ["", "kartikå", "puså", "maṅgasri", "sitrå", "måṅgåkålå", "nåyå", "palgunå", "wisåkå", "jitå", "srawånå", "pådråwånå", "asuji"]
const daftar_paliWarsa = ["", "sambråmå", "biswåwisu", "kålåyudi", "kålåkåṇḍå", "rahutri", "dumdumi", "triyoḍari", "tisimukå", "dinåkårå", "sujarhå", "såḍåmukå", "saḍaksåḍå", "jågålogĕnå", "kilåkå", "prapåwå", "iwå", "cukilå", "bråmådudå", "prasutpati", "aṅgilå", "istrimukå", "påwå", "ipå", "tadu", "iswårå", "wakdaniyå", "pramadi", "wikråmå", "wilå", "sitrapanu", "supanu", "tarunå", "partipå", "wiyå", "sarwåsiti", "sarwådari", "wirodi", "wikuraḍi", "karĕhå", "nantĕnå", "wijåyå", "jåyåhå", "manmåtå", "tunmuki", "wiyolambi", "wulambi", "wikari", "sarwari", "pilåpåwå", "subåkarti", "såbåkarti", "awiyå", "anåndå", "rakcåhå", "piṅgålå", "kålå", "pilåwaṅgå", "sahumiyå", "saḍarunå", "rudrakså"];
const daftar_prawaWarsa = ["", "kanikå", "yåmå", "pratiwi", "suman", "brahmå", "umå", "éndrå", "sri", "iswårå", "pramånå", "wiséså", "ĕså"];
const daftar_purwaWarsa = ["", "pratiwi", "prayånå", "brahmå", "gåṅgå", "bayu", "umå", "sri", "kålå", "margå", "garurå", "barurå", "kirånå"];
const daftar_lambangTahun = ["", "dité kalåbå", "somå wĕrcitå", "aṅgårå rĕkåṭå", "budå wisébå", "rĕspati mintunå", "sukrå minåṅkårå", "tumpak méndå"];
const daftar_guruTahun = ["", "narådå", "bråmå", "kåmåjåyå", "wisnu", "guru"];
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
const daftar_tahun7 = ["", "maṅkårå", "méndå", "klabaṅ", "wicitrå", "mintunå", "was", "maiså"]
const daftar_tahun8 = ["", "purwånå", "karyånå", "anåmå", "lalånå", "ṅawånå", "pawåkå", "wasånå", "swasånå"]
const daftar_tahun12 = ["", "méså", "mriså", "mitunå", "kålåkåtå", "siṅå", "kanyå", "culå", "wricåkå", "danu", "makårå", "kumbå", "minå"]
const daftar_saptawara_kurup_lengkap = ["saptåwårå kurup", "akadiyah", "isnèniyah", "salasiyah", "arbaṅiyah", "kamsiyah", "jamiṅiyah", "sabtiyah"];
const daftar_saptawara_kurup = ["saptåwårå kurup", "kad", "nèn", "sa", "bo", "mis", "jĕm", "tu"];
const daftar_pancawara_kurup = ["påñcåwårå kurup", "gi", "hiṅ", "pòn", "gé", "wòn"];
const daftar_tahunJawa_singkat = ["", "a", "hé", "wal", "jé", "dal", "bé", "wa", "kir"]
const daftar_jaman = ["", "", "", "", "", "murkå", "hérucåkrå", "kutilå", "", "", "", "", "", "", "", ""]
const daftar_jaman_windu10 = ["", "dwårå", "sambåwå", "sakårå", "sambådå", "kawåndå", "wahånå", "murkå", "wakyå", "byatårå", "sétå"];
const daftar_jaman_sakur4 = ["", "adi", "kuṇṭårå", "sĕṅårå", "sañcåyå"];
const daftar_jaman_yoga4 = ["", "tirtå", "kartå", "bråtå", "dwåpårå"];
const daftar_jaman_kala6 = ["", "karti", "tåtå", "pranilå", "praniti", "maṅgådå", "maṅgålå"];
const daftar_jaman100 = ["", "kukilå", "budå", "bråwå", "tirtå", "rĕbårå", "rĕbåwå", "purwå", "wahyå", "kartåyogå", "dyå", "tĕkå", "andĕrpati", "kålåwiséså", "kålåwisåyå", "kålåjåṅgå", "kålåsĕkti", "kuṭilå", "wartå", "kuṭårå", "dråtå", "sĕṅårå"];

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



const data_wariga_gemet = [
    { id: 0, teks: "wariga gĕmĕt"},
    { id: 1, teks: "rahayu, samubaraṅ gawé bĕcik."},
    { id: 2, teks: "rahayu ambĕbĕḍaga, ambĕburua: olèh sato."},
    { id: 3, teks: "ala, aja luṅa kawĕlèh iṅ paran, lola kélaṅan guru, kaṅ bĕcik masaṅ wĕlah iṅ sawah."},
    { id: 4, teks: "rahayu, lĕluṅana slamĕt."},
    { id: 5, teks: "ala bĕcik, nambanana mata lara: gĕlis waras, yèn suwita bisa kandĕl sarta kinasihan."},
    { id: 6, teks: "ala, naṅiṅ yèn mĕmikat olèhan."},
    { id: 7, teks: "ala samubaraṅ gawé, alĕluṅan kataḍahan."},
    { id: 8, teks: "rahayu tĕmĕn, ṅupayaa woṅ wadon gĕlis antuk."},
    { id: 9, teks: "rahayu, samubaraṅ gawé bĕcik, ambĕbĕḍaga olèhan tur gampaṅ, yèn gawé sumur akèh bañuné."},
    { id: 10, teks: "rahayu, alĕluṅana nĕmu rijĕki, ana iṅ dalan ora suwé, yèn gawé sumur dĕrĕs iliniṅ bañuné."},
    { id: 11, teks: "ala samubaraṅ gawé, aja lĕluṅan, anaṅiṅ ana kaṅ sayoga, agawéa jala, sèsèk, utawa bronjoṅ."},
    { id: 12, teks: "ala samubaraṅ gawé, muṅ yèn gawé sumur bañuné bĕcik."},
    { id: 13, teks: "rahayu, masaṅa pĕlantih piluwaṅ gĕlis olèh buron."},
    { id: 14, teks: "ala: aja lĕluṅan."},
    { id: 15, teks: "rahayu, aṅuṅgahna pari iṅ lumbuṅ, bĕcik."},
    { id: 16, teks: "rahayu, samubaraṅ gawé bĕcik, naṅiṅ yèn gawé sumur bĕbĕg bañuné."},
    { id: 17, teks: "rahayu samubaraṅ gawé bĕcik, lĕluṅana nĕmu rijĕki, ana iṅ dalan ora suwé."},
    { id: 18, teks: "rahayu samubaraṅ gawé bĕcik."},
    { id: 19, teks: "rahayu, lĕluṅana katĕmu kĕkasihé, jabaṅ bayi lair antuk sanḍaṅ paṅan iṅ tĕmbé."},
    { id: 20, teks: "rahayu, amĕmaraṅi: bĕcik, tégésé: mémaraṅi mikir arĕp bĕbésanan."},
    { id: 21, teks: "ala aja lĕluṅan kataḍahan iṅ kala, lan nĕmu kurda-kurda, naṅiṅ bayi lair: bĕcik."},
    { id: 22, teks: "ala samubaraṅ gawé, naṅiṅ ṅupaya woṅ wadon gĕlis antuk."},
    { id: 23, teks: "ala samubaraṅ gawé, yèn lĕluṅan ora tĕkan iṅ paran, naṅiṅ yèn ambĕbĕḍag: bĕcik"},
    { id: 24, teks: "ala samubaraṅ gawé, aja lĕluṅan, katrapan iṅ lĕlara gĕḍé, lan sabaraṅ karĕpé tumiba iṅ luput."},
    { id: 25, teks: "rahayu tĕmĕn, samubaraṅ gawé bĕcik, ṅupaya sanḍaṅ paṅan gĕlis antuk."},
    { id: 26, teks: "ala samubaraṅ gawé, paṅaḍaṅiṅ satru, nrajaṅ pati, aja lĕluṅan"},
    { id: 27, teks: "ala sumbaraṅ gawé, aja lĕluṅan, yèn tinĕrak yĕkti nĕmu papa lan kalaran ana iṅ saba paran"},
    { id: 28, teks: "rahayu samubaraṅ gawé amĕmaraṅana lan amisayaa iwak: bĕcik."},
    { id: 29, teks: "ala, aja lĕluṅan, nandura pala bruṅkah: bĕcik."},
    { id: 30, teks: "rahayu nandura pala bruṅkah dadi wohé."},
    { id: 31, teks: "ala samubaraṅ gawé, tumuruniṅ tuju tĕluh taragñana paḍa ṅaḍaṅ, aja lĕluṅan."},
    { id: 32, teks: "rahayu, samubaraṅ gawé bĕcik."},
    { id: 33, teks: "rahayu, anjaluka paḍa lilané lan slamĕt iṅ dalan."},
    { id: 34, teks: "rahayu tĕmĕn mĕtu kaṅ urip."},
    { id: 35, teks: "rahayu, nambanana woṅ lara bisa waras."},
    { id: 36, teks: "ala samubaraṅ gawé, aja lĕluṅan kasĕṅkala iṅ paran."},
    { id: 37, teks: "ala: riṅkĕl gulu sasigar, aja lĕluṅan kĕlaran iṅ paran."},
    { id: 38, teks: "ala, naṅiṅ tuku pitik iwèn: bĕcik, lan nambani woṅ édan: bisa waras."},
    { id: 39, teks: "rahayu, mĕmaraṅana paḍa suka lan sugih sanak."},
    { id: 40, teks: "rahayu tĕmĕn, samubaraṅ gawé sida, yèn lĕluṅan slamĕt iṅ paran."},
    { id: 41, teks: "rahayu samubaraṅ gawé bĕcik, lĕluṅana antuk suka ana iṅ paran."},
    { id: 42, teks: "rahayu samubaraṅ gawé bĕcik, antuk kamurahan akèh, rijĕki bĕras pari, sanḍaṅ paṅan tĕka wuwuh-wuwuh."},
    { id: 43, teks: "ala, naṅiṅ yèn ambĕbĕḍag antuk sato."},
    { id: 44, teks: "rahayu, anjĕjaluka manasuka, ambubrah omah, lan amèt guru omah: maguru: bĕcik."},
    { id: 45, teks: "rahayu, gawéa sumur bañuné kĕbak."},
    { id: 46, teks: "rahayu, samubaraṅ gawé bĕcik, anabĕta tĕka paḍa suka."},
    { id: 47, teks: "alapa paṅaḍaṅiṅ satru, aja lĕluṅan lan aja léna."},
    { id: 48, teks: "rahayu, slamĕt, katĕmu urip, lĕluṅana: bĕcik."},
    { id: 49, teks: "ala ayu, naṅiṅ lĕkas satarak antuk cahya, lan sabaraṅ karĕpé yĕkti antuk."},
    { id: 50, teks: "rahayu samubaraṅ gawé bĕcik, añuwuk, anumbali ama, agawé sumur aya satumbak kĕris: prayoga."},
    { id: 51, teks: "rahayu, anjĕjaluka paḍa sukané, ana iṅ saba paran lĕstaria guntur: omah bĕcik."},
    { id: 52, teks: "rahayu, masaṅ sĕsĕrĕpiṅ wisalan sĕsirĕpiṅ maliṅ: dadi tawar, kaya satumbak kĕris: prayoga."},
    { id: 53, teks: "rahayu samubaraṅ gawé bĕcik, gawé sumur akèh bañuné."},
    { id: 54, teks: "ala paṅaḍaṅiṅ satru, dèn prayitna aja léna."},
    { id: 55, teks: "rahayu samubaraṅ gawé bĕcik, lĕluṅana paḍa suka iṅ paran."},
    { id: 56, teks: "rahayu, suwitaa iṅ woṅ gĕḍé antuk kawiryan."},
    { id: 57, teks: "samubaraṅ gawé ala, aja lĕluṅan."},
    { id: 58, teks: "rahayu, andundum madonña, pahalané kinèḍĕpan."},
    { id: 59, teks: "ala aja lĕluṅan, kasĕṅkala gĕriṅ ana iṅ paran sabaraṅ kaṅ mawa ñawa dadi saṅkala kabèh."},
    { id: 60, teks: "nandura palakirna utawa gĕḍaṅ gĕlis awoh, woṅ raṅkat slamĕt."},
    { id: 61, teks: "rahayu, masaṅ tumbal, utawa tumbal wuruṅan tuwin gawé wĕlah: bĕcik."},
    { id: 62, teks: "payu tĕmĕn, luṅa nagih potaṅ: olèh tan suwé sarta maḍa sukané."},
    { id: 63, teks: "samubaraṅ gawé ala, upas paṅantan."},
    { id: 64, teks: "ala aja lĕluṅan, kalaran lan aṅĕmu wiraṅ ana iṅ dĕdalan, utawa ana iṅ paran."},
    { id: 65, teks: "bĕcik, masaṅ tumbal omah lan tumbal sawah: prayoga, kaṅ sĕdya ala tan tumĕka."},
    { id: 66, teks: "ala, riṅkĕl bĕburon, naṅiṅ anjĕjariṅ lan ambĕbĕḍil, akèh antuké."},
    { id: 67, teks: "rahayu samubaraṅ gawé bĕcik, lĕluṅana suka iṅ paran"},
    { id: 68, teks: "rahayu, kapracaya iṅ sanaké kabèh, woṅ raṅkat: slamĕta."},
    { id: 69, teks: "rahayu, jaba bayi lair lan rijĕkiné"},
    { id: 70, teks: "luwih ala mubaraṅ gawé."},
    { id: 71, teks: "samubaraṅ gawé ala naṅiṅ masaṅ tumbal wuruṅiṅ sĕsirĕp: bĕcik."},
    { id: 72, teks: "rahayu, ambĕburua olèh sato akèh."},
    { id: 73, teks: "riṅkĕl baburon, anjajariṅa lan ambĕbĕḍila antuk manuk akèh."},
    { id: 74, teks: "rahayu samubaraṅ gawé bĕcik, lĕluṅana suka iṅ paran."},
    { id: 75, teks: "ala bĕcik lĕluṅan: ala, kasĕṅkala iṅ paran, ṅuṅgahaké pari iṅ lumbuṅ: bĕcik."},
    { id: 76, teks: "luwih saka bĕcik lĕluṅana suka iṅ paran, sabaraṅ karĕpé: antuk."},
    { id: 77, teks: "aṅgolèki woṅ miṅgat bisa katĕmu tan suwé."},
    { id: 78, teks: "rahayu udan mas, bayi lair iṅ tĕmbé antuk kasugihan, lan wĕruh maraṅ kadaṅ."},
    { id: 79, teks: "rahayu: ñaratana woṅ élik bisa atut, tĕtuluṅ woṅ apĕs dadi kuwat, golèk sanḍaṅ paṅan gaṅsar."},
    { id: 80, teks: "rahayu sugih nagiha potaṅ: antuk tan asuwé."},
    { id: 81, teks: "aṅupaya woṅ miṅgat bisa katĕmu tan asuwé."},
    { id: 82, teks: "ala dèn prayitna."},
    { id: 83, teks: "ala samubaraṅ gawé: naṅiṅ masaṅ tumbal wuruṅan cacab, gawé tĕtulak katarima."},
    { id: 84, teks: "rahayu nagih potaṅ olèh tur paḍa sukané."},
    { id: 85, teks: "rahayu, nĕnandura maṅan wohé."},
    { id: 86, teks: "rahayu, lĕluṅana antuk rijĕki, bayi lair ana bĕgjané."},
    { id: 87, teks: "rahayu, lĕluṅana rijĕkiné ṅanti, bayi lair ana bĕgjané."},
    { id: 88, teks: "rahayu, lĕkasa tarak brata antuk cahya lan antuk idi katarima."},
    { id: 89, teks: "rahayu, lĕkasa ṅurid wiji bĕcik dadi tulus."},
    { id: 90, teks: "rahayu, maraṅana antuk gawé, nandur pala bruṅkah bĕcik."},
    { id: 91, teks: "rahayu, maraṅana paḍa sukané."},
    { id: 92, teks: "ala aja lĕluṅan, paṅaḍaṅiṅ satru kabèh."},
    { id: 93, teks: "rahayu, gawéa wisaya jala, jariṅ, sunḍit, sĕrĕpan"},
    { id: 94, teks: "ala paṅaḍaṅiṅ satru, dèn prayitna aja léna."},
    { id: 95, teks: "rahayu, anjĕjaluka paḍa sukané, guntur omah bĕcik"},
    { id: 96, teks: "rahayu anjĕjaluka paḍa sukané."},
    { id: 97, teks: "rahayu, gawéa bĕnduṅan bisa pĕpĕt, kapupuran sari sĕsanjan baḍik."},
    { id: 98, teks: "luwih bĕcik kukuh, kinériṅan, maraṅana paḍa sukané, yèn pĕraṅ muṅsuhé tintrim."},
    { id: 99, teks: "rahayu, mĕmitrana, bĕcik, tur asih aṅgawa bĕgja."},
    { id: 100, teks: "rahayu, ṅupayaa woṅ wadon gĕlis olèh."},
    { id: 101, teks: "rahayu, lĕluṅana antuk rijĕki paḍaṅ tur paḍa sukané, samubaraṅ gawé olèh paṅan."},
    { id: 102, teks: "rahayu, samubaraṅ gawé bĕcik."},
    { id: 103, teks: "ala samubaraṅ gawé yèn lĕluṅan nĕmoni kala."},
    { id: 104, teks: "ala baraṅ kaṅ sinĕdya dadi kala aja lĕluṅan."},
    { id: 105, teks: "rahayu aṅuṅgahna pari maraṅ lumbuṅ: brĕkat."},
    { id: 106, teks: "ala, aja lĕluṅan,asriṅ katiban taṅan."},
    { id: 107, teks: "ala, aja lĕluṅan."},
    { id: 108, teks: "ala aja lĕluṅan, kalaran iṅ dalan, ambruk iṅ paran."},
    { id: 109, teks: "rahayu samubaraṅ gawé bĕcik, wiwita asĕsawah: bĕcik."},
    { id: 110, teks: "rahayu, ṅupayaa manuk gaṅsar."},
    { id: 111, teks: "luwih ala aja lĕluṅan, katĕluhana iṅ dalan, naṅiṅ guntur omah, bĕcik."},
    { id: 112, teks: "rahayu. nambanana woṅ dadi waras."},
    { id: 113, teks: "upas paṅantèn, naṅiṅ amasaṅa tumbal wuruṅan bilai: bécik."},
    { id: 114, teks: "rahayu, amĕmaraṅana: bĕcik, mĕtu doña palané."},
    { id: 115, teks: "ala aja lĕluṅan kalaran gĕḍé."},
    { id: 116, teks: "ala aja lĕluṅan sadina mĕṅko."},
    { id: 117, teks: "rahayu: simpĕn ṅamal lan guntur omah: bĕcik."},
    { id: 118, teks: "rahayu, amasaṅa tumbal wuruṅan: bĕcik, tan tumĕka kaṅ duwé sédya ala."},
    { id: 119, teks: "ala samubaraṅ gawé, muṅ gawé wĕlah: bĕcik, banjur pinasaṅa."},
    { id: 120, teks: "rahayu, nandura pala kabruṅkah."},
    { id: 121, teks: "rahayu samubaraṅ gawé bĕcik, guntur omah prayoga."},
    { id: 122, teks: "ala, aja lĕluṅan kalaran iṅ paran."},
    { id: 123, teks: "rahayu naṅiṅ yèn lĕluṅan cĕpak hawa nĕpsuné muriṅ-muriṅ ana iṅ paran"},
    { id: 124, teks: "rahayu, anjĕjaluka paḍa sukané anĕnambanana woṅ lara: gĕlis waras"},
    { id: 125, teks: "amĕmasaṅa baraṅ piranti: bĕcik, kayata: rajĕg, luwaṅ, jala, sèsèr sapanuṅgalané"},
    { id: 126, teks: "rahayu, lĕluṅana nĕmu slamĕt."},
    { id: 127, teks: "ala aja lĕluṅan, nĕmu kala watĕké."},
    { id: 128, teks: "rahayu, lĕluṅana nĕmu bĕgja sadina mĕṅko."},
    { id: 129, teks: "rahayu, nĕnandura pala gumantuṅ: dadi."},
    { id: 130, teks: "ala aja lĕluṅan tinut wuri iṅ lara gĕḍé."},
    { id: 131, teks: "rahayu lĕkasa ṅurit wiji: bĕcik."},
    { id: 132, teks: "rahayu lĕluṅana sinuṅ cĕpak rijĕkiné."},
    { id: 133, teks: "rahayu purnamasiḍi samubaraṅ paṅgawé bĕcik."},
    { id: 134, teks: "ala amasaṅa tumbal wuruṅan lan sĕsirĕs,[55] kaṅ sĕdya ala ora tumama."},
    { id: 135, teks: "rahayu, aṅuṅgahna pari iṅ lumbuṅ brĕkat."},
    { id: 136, teks: "bĕcik, amasaṅ tumbal sarta aṅĕtrap tumbak, prayoga."},
    { id: 137, teks: "ala samubaraṅ gawé, pitĕnah tĕka, béka saka ujar tinuturaké."},
    { id: 138, teks: "rahayu samubaraṅ gawé bĕcik, yèn lĕluṅan antuk boga iṅ dalan."},
    { id: 139, teks: "ala, aṅadonana upas bisa mandi."},
    { id: 140, teks: "bĕcik, anjĕjaluka paḍa sukané, apèk guntur omah rahayu."},
    { id: 141, teks: "ala aja lĕluṅan, kapapag iṅ lara lumpuh"},
    { id: 142, teks: "ala bĕcik, tĕgĕsé sĕḍĕṅan."},
    { id: 143, teks: "ala aja lĕluṅan, paṅaḍaṅiṅ sato galak"},
    { id: 144, teks: "rahayu amaraṅana paḍa sukané akèh pahalané."},
    { id: 145, teks: "rahayu samubaraṅ gawé naṅiṅ yèn lĕluṅan wĕkasané nĕmu ala anèṅ paran"},
    { id: 146, teks: "ala aja lĕluṅan, tukaran anèṅ marga"},
    { id: 147, teks: "rahayu amaraṅana paḍa sukané."},
    { id: 148, teks: "rahayu paḍa sukané, bocah lair prayoga."},
    { id: 149, teks: "ala aja lĕluṅan nĕmu wiraṅ iṅ paran."},
    { id: 150, teks: "rahayu samubaraṅ gawé bĕcik, nĕnandura pala kapĕnḍĕm gĕlis maṅan wohé."},
    { id: 151, teks: "rahayu, gawéa sèsèr jala sĕrĕpan."},
    { id: 152, teks: "rahayu, lĕluṅana ana rijĕkiné."},
    { id: 153, teks: "rahayu tĕmĕn ṅadonana upas: bĕcik."},
    { id: 154, teks: "rahayu, gawéa ragi manis kaduluran."},
    { id: 155, teks: "upas paṅantèn, naṅiṅ anjariṅa manuk gĕlis olèh."},
    { id: 156, teks: "rahayu, lĕluṅana ĕndi kaṅ pinaran bĕcik patrapé, nandur kĕmbaṅ pulu tulus."},
    { id: 157, teks: "ala aja lĕluṅan."},
    { id: 158, teks: "rahayu saka sugih siṅgih nandura cikal tulus, golèk sanḍaṅ paṅan gaṅsar."},
    { id: 159, teks: "ala aja lĕluṅan."},
    { id: 160, teks: "rahayu, lĕluṅana ana rijĕkiné, anèṅ marga tan suwé."},
    { id: 161, teks: "rahayu samubaraṅ gawé bĕcik, nĕnandura tulus."},
    { id: 162, teks: "aja lĕluṅan, satĕmah sira anĕmu gĕriṅ."},
    { id: 163, teks: "rahayu tĕka rĕjĕkinĕ, bocah lair sugihan."},
    { id: 164, teks: "ala aja lĕluṅan, kanḍĕg iṅ dalan kĕnèṅ gĕgĕriṅ, naṅiṅ lĕlunḍuh bĕcik."},
    { id: 165, teks: "ṅuṅgahna pari mriṅ lumbuṅ: brĕkat."},
    { id: 166, teks: "ala aja lĕluṅan, paṅaḍaṅiṅ satru dèn prayitna."},
    { id: 167, teks: "ala aja lĕluṅan, kalaran nèṅ paran."},
    { id: 168, teks: "rahayu ana bĕgja gĕḍĕ tĕka tur suci, lĕluṅana kĕtĕmu kaṅ pinaran."},
    { id: 169, teks: "rahmat tĕka tur rahayu, ṅulatana woṅ miṅgat gĕlis kĕtĕmu."},
    { id: 170, teks: "rahayu lĕluṅana antuk bĕgja tur gĕlis tĕka."},
    { id: 171, teks: "agawĕa sabaraṅ wisaya: bĕcik."},
    { id: 172, teks: "rahayu, lĕluṅana ana ṅaḍaṅ dalan."},
    { id: 173, teks: "samubaraṅ karya bĕcik, gawé sumur slamĕt, maraṅana paḍa sukané."},
    { id: 174, teks: "ala aja lĕluṅan, paṅaḍaṅiṅ satru."},
    { id: 175, teks: "rahayu, lĕluṅana slamĕt iṅ paran."},
    { id: 176, teks: "ala aja lĕluṅan, katĕkan pitĕnah sarta nĕmu gĕriṅ nèṅ paran."},
    { id: 177, teks: "rahayu, lĕluṅana ana bĕgja ṅaḍaṅ dalan, tur gĕlis tĕkané."},
    { id: 178, teks: "rahayu lĕkasa ṅurit wiji gĕlis maṅan."},
    { id: 179, teks: "ala paṅaḍaṅiṅ satru kĕna iṅ pamalĕs."},
    { id: 180, teks: "bĕcik, anĕnandura: tulus."},
    { id: 181, teks: "rahayu: amaraṅana bĕcik, gawé sumur kĕbak bañuné, lĕluṅan slamĕt."},
    { id: 182, teks: "rahayu amĕmunḍuta, guntur omah, lĕluṅan bĕcik kabèh."},
    { id: 183, teks: "bĕcik samubaraṅ gawé, yèn woṅ dora cara: ala."},
    { id: 184, teks: "ala aja lĕluṅan, gĕriṅan ana iṅ paran lan ana kala ṅaḍaṅ dalan"},
    { id: 185, teks: "ala baṅĕt yèn lĕluṅan katiwasan nèṅ paran."},
    { id: 186, teks: "samubaraṅ gawé: bĕcik, naṅiṅ yèn lĕluṅan: ala."},
    { id: 187, teks: "rahayu samubaraṅ karya, masaṅ tumbal: bĕcik"},
    { id: 188, teks: "ala aja lĕluṅan, kalaran nèṅ paran."},
    { id: 189, teks: "ala samubaraṅ gawé, naṅiṅ masaṅ tumbal: bĕcik."},
    { id: 190, teks: "rahayu, tukua pitik iwèn: bĕcik, nambanana woṅ lara: dadi waras."},
    { id: 191, teks: "rahayu, nambanana woṅ lara dadi waras sarta istijab."},
    { id: 192, teks: "ala aja lĕluṅan, katĕkan kala sarta lara."},
    { id: 193, teks: "ala aja lĕluṅan paṅaḍaṅiṅ satru, naṅiṅ amèta pawoṅ mitra suka sugih."},
    { id: 194, teks: "ala paṅaḍaṅiṅ satru, kĕna tanpa bisa malĕs."},
    { id: 195, teks: "rahayu, nĕnandura: bĕcik."},
    { id: 196, teks: "rahayu samubaraṅ karya lĕluṅana nĕmu slamĕt."},
    { id: 197, teks: "rahayu tĕtukua kĕbo sapi bĕcik."},
    { id: 198, teks: "rahayu, luṅguh rijĕkiné, bayi lair ana bĕgjané."},
    { id: 199, teks: "ala aja lĕluṅan, poma dèn prayitna."},
    { id: 200, teks: "rahayu amĕmunḍuta paḍa sukané, guntur omah slamĕt."},
    { id: 201, teks: "rahayu samubaraṅ karya bĕcik, maraṅana paḍa sukané."},
    { id: 202, teks: "rahayu woṅ ani-ani woṅ ṅurit wiji bĕcik, antuk pari akèh."},
    { id: 203, teks: "ala samubaraṅ karya, aja lĕluṅan."},
    { id: 204, teks: "rahayu tĕtukua baṅsaniṅ suku pat: bĕcik, lan dadi kabĕnĕran."},
    { id: 205, teks: "rahayu tĕmĕn, lĕkasa ṅurit wiji: bĕcik."},
    { id: 206, teks: "ala aja lĕluṅan, gĕriṅ nèṅ paran."},
    { id: 207, teks: "ala aja lĕluṅan katiban taṅan sira, karana bumi pĕpitu arané"},
    { id: 208, teks: "rahayu lĕluṅan slamĕt, bocah lair tan kĕḍat sanḍaṅ paṅané."},
    { id: 209, teks: "ala aja lĕluṅan, gĕriṅ anèṅ paran, bocah lair iya gĕriṅan sarta suṅkanan."},
    { id: 210, teks: "rahayu samubaraṅ karya bĕcik, nandura pala bruṅkah: mĕtu."},
];

const data_wariga_gemet_wuku = [
    { id: 0, teks: "wariga gĕmĕt sajroniṅ wuku"},
    { id: 1, teks: "kaṅ bĕcik: ṅusadani, nĕnumbali, gawé sarat supaya murah udan, mĕmantu, masaṅ paṅasihan. kaṅ ala: ulah kawruh, nĕnandur, ṅadan-adani, bĕbakal pakaraṅan."},
    { id: 2, teks: "kaṅ bĕcik: anjabuṅ pĕḍaṅ, nalèni pagĕr, gawé wisaya iwak sapanuṅgalané. kaṅ ala: ṅalih paṅgonan, mĕmantu barusahan, gawé kori."},
    { id: 3, teks: "kaṅ bĕcik: mĕmantu, dandan-dandan samubaraṅ rusak, mĕmitran tulus. kaṅ ala: tĕtirah, nĕnambani lĕlara, nĕnumbali, ṅadĕgaké omah sapanuṅgalané."},
    { id: 4, teks: "kaṅ bĕcik: golèk pawèstri gĕlis olèh. kaṅ ala: mĕmantu, ṅlumpukaké woṅ ora bisa kumpul, mĕmitran sulaya iṅ tĕmbé, nĕnandur ora tuwuh."},
    { id: 5, teks: "kaṅ bĕcik: luṅa golèk paṅupajiwa nambani woṅ lara, nĕnandur, ṅalih paṅgonan, duwé gawé mantu sapanuṅgalané. kaṅ ala: ñidra, lĕluṅan, ṅabotohan, ṅĕṅunḍuh sabaraṅ palakirna."},
    { id: 6, teks: "kaṅ bĕcik: bĕbésanan, aṅgaota kauntuṅan. kaṅ ala: nĕnandur kitri, ṅadĕgaké omah, ṅadan-adani samubaraṅ, lĕluṅan. kala ana iṅ kidul bĕnĕr marĕp maṅalor bĕnĕr, sajroné pituṅ dina aja marani ĕṅgoniṅ kala."},
    { id: 7, teks: "kaṅ bĕcik: tĕpuṅ prasanakan, mĕmulé maraṅ lĕluhur, ṅilèkaké bañu, luṅa sanja. kaṅ ala: pagawéan laku silib, lĕluṅan adoh, maṅsah praṅ."},
    { id: 8, teks: "kaṅ bĕcik: ṅadĕgaké omah, nĕnandur, bĕbésanan, aṅgĕguru paṅawikan. kaṅ ala: lĕluṅan, laku anĕnamur, ṅalih paṅgonan, amilala iṅon-iṅon."},
    { id: 9, teks: "kaṅ bĕcik: luṅa tirakat olèh wahyu, ambubak lĕmah, nĕnandur, aṅĕlar kawruh ginugu. kaṅ ala: lĕluṅan adoh, ṅalih paṅgonan, duwé gawé, ṅadĕgaké samubaraṅ, aṅgaota paṅupajiwa, nambani anak."},
    { id: 10, teks: "kaṅ bĕcik: golèk paṅupajiwa, ṅalih paṅgonan, gawé prasanakan, bĕbésanan, ambĕbara, nĕnandur. kaṅ ala: mĕmènèk, nĕgor kitri, lĕluṅan adoh, suka-suka, ramé-ramé, maṅsah praṅ, iku ala kabèh."},
    { id: 11, teks: "kaṅ bĕcik: luṅa tirakat, sĕsanja ora adoh, aṅgĕguru paṅawikan. kaṅ ala: nandur priṅ, lĕluṅan adoh, nambani woṅ lara, mĕmantu, dadi priyayi, ṅadĕgaké omah."},
    { id: 12, teks: "kaṅ bĕcik: golèk sanak, aṅgaota, mituluṅi uwoṅ. kaṅ ala: nĕnandur, mayu omah, duwé gawé mantu lan sapanuṅgalané."},
    { id: 13, teks: "kaṅ bĕcik: nĕnandur, lĕluṅan, bĕbésanan, maraṅi gĕgaman, nambani lĕlara. kaṅ ala: ñidra, nandukaké prakara, pancakara, lan sapanuṅgalané."},
    { id: 14, teks: "kaṅ bĕcik: amĕmitran, nambani lĕlara, duwé gawé mantu sapanuṅgalané. kaṅ ala: lĕluṅan, golèk paṅupajiwa, gawé sumur, bĕbakal pakaraṅan."},
    { id: 15, teks: "kaṅ bĕcik: golèk paṅupajiwa, amilala rajakaya, nandur pala kirna. kaṅ ala: ṅadan-adani, sĕsanja."},
    { id: 16, teks: "kaṅ bĕcik: nambani lĕlara, nandur sabaraṅ, ṅarah pawèstri. kaṅ ala: lĕluṅan adoh, golèk paṅupajiwa, ṅadan-adani."},
    { id: 17, teks: "kaṅ bĕcik: nontoni, ṅrancaṅ bakal omah. kaṅ ala: lĕluṅan, dandan-dandan, nambani lĕlara, nandur jujutan."},
    { id: 18, teks: "kaṅ bĕcik: nĕnandur, masaṅ tumbal, andandani omah, maṅun pakaraṅan. kaṅ ala: aṅgaota, asih-asihan, alih-alihan."},
    { id: 19, teks: "kaṅ bĕcik: luṅa dagaṅ, golèk paṅupajiwa, nandur pala kirna, nancĕbaké turus. kaṅ ala: luṅa tirakat, aṅgĕguru paṅawikan, maṅsah praṅ."},
    { id: 20, teks: "kaṅ bĕcik: alakirabi, saha ṅadĕkaké omah, lĕluṅan, golèk sarana. kaṅ ala: nandukaké parapadu, añidra."},
    { id: 21, teks: "kaṅ bĕcik: duwé gawé amĕmantu, nĕkakaké woṅ sambatan dandan-dandan amuja katarima. kaṅ ala: lĕluṅan, ṅalih paṅgonan, amantokaké."},
    { id: 22, teks: "kaṅ bĕcik: golèk manuk, nĕnandur, mĕmulé kaduluran, luṅaa golèk rĕjĕki. kaṅ ala: lĕluṅan adoh, aṅapus-apusi."},
    { id: 23, teks: "kaṅ bĕcik: luṅa golèk tamba utawa sarat, gawé bĕnduṅan, bĕbakal kuburan, nindakaké parapadu. kaṅ ala: nibakaké wiji, apèk wiji, mĕmantu, aṅgaota."},
    { id: 24, teks: "kaṅ bĕcik: aṅgaota samaran, rawat iṅ pasimpĕnan, mĕminta padagaṅan, matrap paukuman. kaṅ ala: lĕluṅan, ṅadĕgaké omah, nandur kitri, golèk pagawéan, nambani woṅ lara."},
    { id: 25, teks: "kaṅ bécik: tilik misan mitra, amèt saraya mirukunaké pawoṅ, rĕrĕmbugan sabiyantu. kaṅ ala: mĕḍaraké paṅawikan, ambabar paṅajaran, dandan-dandan."},
    { id: 26, teks: "kaṅ bĕcik: dandan-dandan omah, duwé gawé mantu, luṅa golèk rĕjĕki, nandur pala kĕpĕnḍĕm. kaṅ ala: amĕmitran sulaya iṅ tĕmbé, arĕrukunan golèk paṅan."},
    { id: 27, teks: "kaṅ bĕcik: golèk rĕjĕki aṅgĕguru paṅawikan, ulah kawigñan. kaṅ ala: luṅa tilik woṅ lara, ṅadan-adani, maṅsah praṅ."},
    { id: 28, teks: "kaṅ bĕcik: nambani woṅ lara, palakrama wĕwayuhan, amĕmitran rĕrukunan. kaṅ ala: lĕluṅan adoh, alih-alihan, ambukak alas."},
    { id: 29, teks: "kaṅ bĕcik: dandan-dandan, mĕmaṅun kitri, karaṅ kirna golèk pawèstri, gawé tamba lan sarat. kaṅ ala: luṅa golèk paṅupajiwa, aṅgĕguru paṅawikan."},
    { id: 30, teks: "kaṅ bĕcik: luṅa golèk tamba, nandur sabaraṅ, mĕmitran bĕbésanan dadi. kaṅ ala: gawé pagĕr pakaraṅan, sĕsimpĕn iṅ parawatan."},
]
const alamat_gerhana = ["ṅalamaté grahånå", "akèh rĕrĕtu, woṅ påḍå muṅkir maraṅ Allah", "akèh aṅin påñcåwårå, laraṅ udan, laraṅ bĕras pari", "akèh udan aṅin siṇḍuṅ riwut, tatanduran akèh rusak iṅ padésan, katrajaṅ pagĕblug, akèh woṅ mati, woṅ aguṅ prihatin", "akèh rurusuh, woṅ sugih susah, woṅ miskin akèh ṅalih paṅgonan", "akèh kilat tatit liliwĕran, bañjir baṇḍaṅ, akèh dahuru", "nĕmu harjå, tan ånå sakårå-kårå", "ånå papraṅan, akèh durjånå pacĕklik", "ratu lan wadyåbålå sulåyå, sudå rijĕkiné", "woṅ påḍå buṅah-buṅah naṅiṅ bañjur ånå pagĕblug", "akèh barat gĕḍé, paṅgĕḍé påḍå tukaran, akèh lĕlårå lan pĕpati", "akèh prahårå siṇḍuṅ riwut, akèh pitĕnah, pårå prajurit påḍå kĕrĕṅan lan rowaṅ", "Allah pariṅ rahmat, murah saṇḍaṅ paṅan"];
const alamat_gempabumi_siang = ["ṅalamaté liṇḍu wayah awan", "akèh lĕlara lan prihatin", "akèh woṅ påḍå ṅalih paṅgonan", "akèh woṅ pitĕnahan", "akèh woṅ pasulayan lan papati", "woṅ padésan akèh pasulayan, pitĕnah lan kadurjanan", "akèh maksiyat, katigå dåwå", "pagĕbluk råjå kåyå", "akèh lĕlara lan laraṅ paṅan", "woṅ padésan akèh påḍå tukaran", "woṅ padésan påḍå prihatin", "akèh supatané woṅ tuwå, woṅ aguṅ påḍå sulåyå, woṅ padésan akèh påḍå lali mariṅ woṅ tuwané", "ånå pagĕblug, akèh dukåciptå"];
const alamat_gempabumi_malam = ["ṅalamaté liṇḍu wayah bĕṅi", "laraṅ paṅan", "woṅ påḍå kapénak, kéwan ora kuraṅ rarambanan", "akèh udan aṅin", "akèh prahårå, udan aṅin, woṅ akèh nikmat", "pålå gumantuṅ påḍå gogrog, katigå dåwå, panas baṅĕt", "woṅ påḍå tĕntrĕm atiné", "iṅ padésan akèh durjånå, bañjur påḍå ṅalih paṅgonan", "akèh woṅ sĕnĕṅ lan murah saṇḍaṅ paṅan", "woṅ padésan akèh påḍå ṅalih paṅgonan", "woṅ padésan påḍå tukaran, akèh kaṅ mbaṅkaṅ préntah", "akèh woṅ mati lan ṅalih nagårå", "akèh udan sartå nĕmu raharjå, sukå slamĕt sakabèhé"];
const rijalullah_amanggung = ["", "gĕlap", "någå", "macan", "lĕmbu", "kuldi", "warak", "gajah", "gĕni", "gĕni", "aṅin"]

function namaArah(arah) {
    const petaArah = {
        'E': 'wétan',
        'SE': 'kidul wétan',
        'S': 'kidul',
        'SW': 'kidul kulon',
        'W': 'kulon',
        'NW': 'lor kulon',
        'N': 'lor',
        'NE': 'lor wétan',
        'C': 'tĕṅah',
        'U': 'laṅit',
        'D': 'bumi'
    };
    return petaArah[arah] || arah;
}
function capFirst(str) {
  if (!str) return ""; // Handle empty strings safely
  return str.charAt(0).toUpperCase() + str.slice(1);
}