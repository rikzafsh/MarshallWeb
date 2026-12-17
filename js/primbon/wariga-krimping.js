// =============================================================================
// primbon/wariga-krimping.js - ngunya dina, ratu (pararaton), rasi harian, dan
// dewasa khas lontar Wariga Krimping untuk tiap hari pawukon
//
// Sumber: Wariga Krimping, lontar Gedong Kirtya No. 168, alih aksara dalam
// "Wariga Krimping" (Suwidja dkk., Depdikbud 1990, Bab II), dilengkapi dan
// dicocokkan dengan salinan lontar No. Ltr. 22 Krp. 47 (.doc). Bila keduanya
// berbeda, edisi 1990 didahulukan. Yang dicatat hanya nama; arti dan kegunaan
// tiap dewasa tidak disalin.
// Ejaan mengikuti nama-bali.js (ĕ pĕpĕt, é taliṅ, ṅ, ñ, -ă); kata yang tidak
// dikenal dibiarkan seperti alih aksaranya.
// Hari 70, 75, 88, dan 182 tidak ada di edisi 1990 (diambil dari salinan .doc);
// ratu hari 80, 116, 148, dan 167 tidak disebut di kedua sumber.
//
// Butuh: sistem/pawukon.js (jd2np), data/nama-bali.js (daftar_saptawaraBali)
// =============================================================================

// Ngunya dina berputar 8 hari menurut nomor pawukon (np 1 = rĕdité sintă ngunya budă),
// tanpa pengulangan kală seperti aṣṭawara Bali; berisi nomor saptawara.
const _NGUNYA_DINA = [4, 3, 7, 5, 1, 6, 2, 6];

// Rasi harian (urutan rasi 1 mésă … 12 mină)
const daftar_rasiHarianBali = ["rasi", "mésă", "wrĕsabă", "mintună", "rĕkată", "siṅă", "kanyă", "tulă", "mĕrcikă", "danuh", "makară", "kumbă", "mină"];

// [ratu, rasi, [dewasa khas]] untuk np 1-210 (dewasa yang sudah ada di
// primbon/dewasa-bali.js tidak diulang)
const _WARIGA_KRIMPING = [
  // 1. sintă
  ["mĕndĕm raré", 11, ["mrĕtă punjă"]],   // 1
  ["makakasihan", 12, ["sri maṅĕbĕk"]],   // 2
  ["makĕramas", 1, ["sri manaruh", "sagară muncar", "kajĕṅ panadi"]],   // 3
  ["maṅasih", 2, ["upamési", "pasah liah"]],   // 4
  ["makakantĕnan", 10, ["istri utamă", "dină macan"]],   // 5
  ["maṅrĕntĕṅ", 10, ["kundaṅ kasih"]],   // 6
  ["maṅrĕjaṅ", 5, []],   // 7
  // 2. landĕp
  ["sumuṅkĕm", 6, []],   // 8
  ["maṅrĕbut putri", 7, ["krĕtayogă"]],   // 9
  ["añapuh rară", 8, ["ér nadi"]],   // 10
  ["mapayas", 9, ["sasuk samar"]],   // 11
  ["ajujaṅkară", 10, []],   // 12
  ["ṅawă brană", 6, ["kală putĕkiṅ ati", "carik pandakan", "pasah liah"]],   // 13
  ["mapayas", 12, ["ér asiṅ"]],   // 14
  // 3. ukir
  ["ṅarĕbut istri", 1, ["suṅsaṅ pati", "kală sahit", "tumurun saṅ sri sih", "paṅasih asih luwih"]],   // 15
  ["makrabéyan", 2, ["além", "asih maṅidĕp"]],   // 16
  ["maṅampin", 3, []],   // 17
  ["amĕndĕm brană", 4, []],   // 18
  ["nabdabaṅ gĕluṅ", 5, []],   // 19
  ["nabdab payas", 6, ["kamasulă", "putĕk ati"]],   // 20
  ["kabranaṅ", 7, ["asih korasih"]],   // 21
  // 4. kulantir
  ["mapadik", 8, ["sri wrĕdi", "bañu waṅsul", "katiban carik"]],   // 22
  ["istri luwih", 9, ["opayogă", "kală mală-mală nagan", "kamasulă", "santi luh-luh"]],   // 23
  ["atukar", 10, ["maṅundaṅ", "rasmin budi", "sri tumĕkan"]],   // 24
  ["makiré", 2, ["sri mabawă"]],   // 25
  ["marĕbut nagară", 12, ["asih waṅké"]],   // 26
  ["mă gamparan", 12, ["bañu putră", "bawu gună"]],   // 27
  ["marambéan", 2, ["asiṅ saṅgih", "samintuhu putră wrĕdi", "sriasukă", "asih manuṅguh"]],   // 28
  // 5. tolu
  ["maṅrĕbut nagară", 12, ["kadaṅ lanaṅ"]],   // 29
  ["istri sumuṅkĕm", 10, ["sri mĕdal"]],   // 30
  ["aṅrapuh", 5, ["maṅasih istri"]],   // 31
  ["aṅrĕbut payas", 6, []],   // 32
  ["naṅguṅ brană", 7, ["sri panaruh"]],   // 33
  ["magambahan", 8, ["sukră pandakan", "bañu pĕpĕt", "asih duniă"]],   // 34
  ["istri mapayas", 10, ["salah paksă", "mamĕndĕm wĕsi"]],   // 35
  // 6. gumbrĕg
  ["ṅagĕm payas", 10, ["sri maṅrĕm"]],   // 36
  ["manaṅkil", 11, ["karaṅ susun", "bañu tuli"]],   // 37
  ["mawikară", 12, ["asih kiliṅ"]],   // 38
  ["makakuruṅan", 1, ["bawu putră"]],   // 39
  ["mañiṅal", 2, ["asih kidĕp"]],   // 40
  ["magĕluṅ", 3, ["kadgă ĕniṅ"]],   // 41
  ["mapayas", 4, ["kundaṅ kasih", "sri kulik-kulik"]],   // 42
  // 7. warigă
  ["matulusaṅ", 5, ["turunan hyaṅ nagă sakti"]],   // 43
  ["masaṅkĕpan", 6, ["sukă purnă", "waṅ atrĕs", "suruh runuh"]],   // 44
  ["masasabukan", 1, ["asih mandi", "sukă sidi"]],   // 45
  ["maṅuṅgahin", 8, ["uruṅ asih", "mapasah ayu luwih"]],   // 46
  ["mapayas", 9, ["asih tukar", "dină macan", "kală madalam"]],   // 47
  ["magamparan", 10, ["katampuhiṅ sukă"]],   // 48
  ["matataṅanan", 11, ["woṅ asih", "pasah liah", "dină macan"]],   // 49
  // 8. warigadéan
  ["mapadu", 12, ["asih kasakitan", "puṅpaṅan"]],   // 50
  ["magambahan", 1, ["rakasuniă", "turun saṅ kală ṅadaṅ"]],   // 51
  ["kapikul", 2, ["sabită", "sri maṅrudă"]],   // 52
  ["sĕmbadan", 10, ["asih manaruh", "wé ṅĕbĕk"]],   // 53
  ["mabayu anulus", 4, ["asih kĕraṅan", "sĕk riṅkusan"]],   // 54
  ["putri maṅrĕbut rakă", 10, ["sri tĕkă"]],   // 55
  ["maṅlamar", 5, []],   // 56
  // 9. juluṅwaṅi
  ["maṅrĕbut karaṅ", 7, ["tuntuniṅ wil"]],   // 57
  ["mapayas", 8, ["bañu uruṅ aguṅ"]],   // 58
  ["istri lwih", 9, ["salah paksă", "tumurun hyaṅ umă déwi", "guru wisésă"]],   // 59
  ["makasihan", 4, ["asih dukă"]],   // 60
  ["mĕndĕm raré", 11, ["lakwaniṅ woṅ wiku"]],   // 61
  ["naṅun payas", 5, ["siaṅuhan", "tukar caṅgih"]],   // 62
  ["ṅĕdum brană", 7, ["sri panaruh"]],   // 63
  // 10. suṅsaṅ
  ["mawikară", 2, ["sri namu-namu", "turun hyaṅ nagă komară"]],   // 64
  ["ṅajum payas", 3, ["kapalasadă"]],   // 65
  ["maṅrusak payas", 9, ["cakcak basă", "suṅgă unuh", "sagară muncar"]],   // 66
  ["maṅrabrab payas", 5, ["asih manabanin"]],   // 67
  ["maṅrĕbut nagară", 6, ["sugih manék"]],   // 68
  ["maṅroncoṅ", 1, ["sri wrĕdi"]],   // 69
  ["maṅrĕjaṅ", 2, ["padudă", "sri tirtă riṅ sor"]],   // 70
  // 11. duṅulan
  ["istri macrĕmi", 6, ["wéyambu", "kală kuncaṅ-kanciṅ"]],   // 71
  ["majagă", 10, ["katukĕl"]],   // 72
  ["nampi brană", 11, ["ikă paumahaniṅ bută"]],   // 73
  ["maṅajum", 12, ["bañu wawinraṅan", "kală kacuman"]],   // 74
  ["matĕmu", 1, []],   // 75
  ["maĕndĕm raré", 2, ["kandĕl", "tukar kasih"]],   // 76
  ["maṅrĕbut payas", 3, ["sri kulik-kulik", "guru kapi layu"]],   // 77
  // 12. kuniṅan
  ["macaṅkramă", 4, ["sabuh mas", "wală payi"]],   // 78
  ["makakaraṅ", 5, []],   // 79
  ["", 6, ["masasuwuk sĕmĕr"]],   // 80
  ["kalimburan", 7, ["si namu-namu"]],   // 81
  ["maṅrĕntĕṅ", 8, ["tumurun bhatari umă", "asih maṅidĕp"]],   // 82
  ["maṅasih", 3, ["wikĕt gulu panalĕṅan"]],   // 83
  ["mapĕraṅ", 4, ["dugal tuhu sri kinrapan"]],   // 84
  // 13. laṅkir
  ["maṅrumpuk", 11, ["asih tukupan", "uncal tuhu"]],   // 85
  ["kacadaṅ", 10, ["sidadă saṅ kală kraṅan"]],   // 86
  ["mapahuman", 1, ["sri tan lĕtĕh"]],   // 87
  ["ṅraṅsuk payas", 2, ["wadwan amĕtĕṅ lanaṅ"]],   // 88
  ["maṅrĕbut putri", 3, ["putĕk ati", "suṅgă unuh"]],   // 89
  ["maṅroncoṅ", 4, ["sabită", "mĕnĕk sugih rĕndah"]],   // 90
  ["maṅrĕjaṅ", 5, ["mamandé wĕsi"]],   // 91
  // 14. mĕdaṅsiă
  ["macrĕmi", 6, ["turunan bhatari durgă", "tigă rată", "salah paksă panagară"]],   // 92
  ["ṅĕmban laré", 7, ["dinalih ală"]],   // 93
  ["maṅrabun", 8, ["suṅgă unuh", "sukă sidi", "carik aguṅ", "wé uruṅ aguṅ"]],   // 94
  ["mahiyasan", 1, ["sukă sidi"]],   // 95
  ["maṅrĕntĕṅ", 10, ["rajă asih"]],   // 96
  ["matamiu", 11, []],   // 97
  ["makrambéyan", 3, ["sabită", "asih kĕpwan", "supuniṅ ati"]],   // 98
  // 15. pujut
  ["marĕbut kasukan", 1, ["bahu gună", "turunan hyaṅ iswară", "sĕk riṅkusan"]],   // 99
  ["mĕras ṅampin", 2, ["asih paṅidĕp", "asih manuṅkul"]],   // 100
  ["makakantĕnan", 3, ["suṅsuṅ wédiă", "labă putră"]],   // 101
  ["naṅun payas", 4, ["asih duniă"]],   // 102
  ["mamĕdĕm-madĕman raré", 5, ["adñană sapati", "pasah liah"]],   // 103
  ["ṅamaduaṅ", 6, ["asih wĕlas", "tukar kasih"]],   // 104
  ["naṅguṅ brană", 7, ["asih asri"]],   // 105
  // 16. pahaṅ
  ["nuṅkulaṅ raré", 8, ["woṅ lulut", "sasuruk padi"]],   // 106
  ["matĕmuaṅ raré", 9, ["sukă sanjayă"]],   // 107
  ["macaṅkĕm", 11, ["asih wruh"]],   // 108
  ["maṅrĕrĕsik", 5, ["asih macă"]],   // 109
  ["mikul brană", 3, ["sadu wali salah sĕmua", "kală papasan"]],   // 110
  ["mukti kasukan", 1, ["maṅasih duniă"]],   // 111
  ["maṅraṅsuk payas", 2, ["kuli-kuli", "kasukan wrĕdi", "pasah liah"]],   // 112
  // 17. krulut
  ["mapayas", 3, ["ér asih"]],   // 113
  ["tună brană", 2, []],   // 114
  ["kabranaṅ", 5, ["asih wrĕdi"]],   // 115
  ["", 7, []],   // 116
  ["maṅrĕntĕṅ", 8, ["sukă sayă"]],   // 117
  ["makrambéan", 9, ["siṅ paksă", "wuruṅ aguṅ", "wé mili"]],   // 118
  ["aṅrĕbut brană", 11, []],   // 119
  // 18. mĕrakih
  ["maṅrĕjaṅ", 6, []],   // 120
  ["maṅrĕjaṅ", 10, ["sinohan rapah", "wé uruṅ aguṅ", "pasah liah"]],   // 121
  ["mapahuman", 1, ["siṅ kanduhan"]],   // 122
  ["amandĕm brană", 2, ["sri manaruh", "uruṅ aguṅ"]],   // 123
  ["matukar", 3, ["sarwă sidi"]],   // 124
  ["manabdab payas", 4, ["suṅgă unuh"]],   // 125
  ["maṅlukar gĕluṅ", 5, []],   // 126
  // 19. tambir
  ["mawikară", 7, ["simanuṅguliṅ"]],   // 127
  ["amĕndĕm brană", 8, ["sinohan"]],   // 128
  ["akakaraṅ", 9, []],   // 129
  ["maṅampin", 11, ["pasah liah", "wé uruṅ"]],   // 130
  ["mañiṅal", 6, ["sri tĕkă"]],   // 131
  ["maṅuré", 10, ["siṅ kadalĕman", "sukă labă"]],   // 132
  ["maṅrĕgĕp payas", 1, ["siṅ tumpĕk wagé"]],   // 133
  // 20. mĕdaṅkuṅan
  ["maṅrĕbut karaṅ", 2, []],   // 134
  ["marĕk rakă", 3, ["wé uruṅ aguṅ"]],   // 135
  ["ṅrusak brană", 4, ["dugal tunjuṅ"]],   // 136
  ["amikul brană", 5, ["siṅ salah paksă"]],   // 137
  ["masuwah", 7, ["wară sidi"]],   // 138
  ["magamparan", 8, []],   // 139
  ["makrambén", 9, ["asih maṅasih"]],   // 140
  // 21. matal
  ["mamujaṅkară", 11, ["suṅsaṅ pati"]],   // 141
  ["mañapuh", 6, ["bagiă", "purwă udan labă"]],   // 142
  ["ṅampin", 10, []],   // 143
  ["maṅrĕntĕṅ", 1, []],   // 144
  ["mañiṅĕt", 2, []],   // 145
  ["mañapuh brană", 3, ["siṅ marah"]],   // 146
  ["makramas", 4, ["mamĕndĕm wĕsi"]],   // 147
  // 22. uyé
  ["", 5, ["wé uruṅ"]],   // 148
  ["maṅrab payas", 7, ["sipĕtaṅ rat"]],   // 149
  ["mañimpan", 8, ["tahiniṅ uyé"]],   // 150
  ["ṅĕmban raré", 9, ["sri wrĕdi"]],   // 151
  ["mañiṅal", 11, []],   // 152
  ["magambahan", 6, ["siṅ maṅasih", "bawu putră"]],   // 153
  ["mapadik", 10, ["wé mili", "sihiṅ dalĕm"]],   // 154
  // 23. mĕnail
  ["mawikară", 1, []],   // 155
  ["ṅagĕm payas", 2, []],   // 156
  ["maṅampin", 3, ["sali makaranjală", "pasah liah"]],   // 157
  ["magĕluṅ", 4, ["katiban carik"]],   // 158
  ["mikul brană", 5, ["bawu putră"]],   // 159
  ["mañiṅhak", 7, ["mrĕti bogă"]],   // 160
  ["maṅrĕntĕṅ", 8, []],   // 161
  // 24. praṅbakat
  ["mamadu", 9, ["ér asih"]],   // 162
  ["masasabukan", 11, ["siṅ gigil"]],   // 163
  ["maṅampin", 6, ["katiban carik"]],   // 164
  ["makakuruṅan", 10, []],   // 165
  ["magambahan", 1, ["wé siṅ sambut"]],   // 166
  ["", 2, ["siṅ kiṅkiṅ"]],   // 167
  ["marĕbut rakă", 3, ["srigati luwur"]],   // 168
  // 25. bală
  ["maṅruṅus", 4, ["suṅgă"]],   // 169
  ["mĕṅrĕjaṅ", 5, ["siṅă kasă"]],   // 170
  ["ṅĕdum brană", 7, ["ulun sabă"]],   // 171
  ["ṅuṅgahiṅ", 8, ["wé mili", "carik aguṅ"]],   // 172
  ["maṅĕdum karaṅ", 9, ["paṅurip"]],   // 173
  ["maṅroncoṅ", 11, ["siṅ kadalĕman"]],   // 174
  ["kalimburan", 6, ["ér asih", "wé uruṅ"]],   // 175
  // 26. ugu
  ["macaṅkramă", 10, ["siṅ ogan"]],   // 176
  ["magĕluṅ", 1, []],   // 177
  ["maṅampin", 2, ["siṅ manaruh"]],   // 178
  ["maṅajum payas", 3, ["siṅ kĕponan"]],   // 179
  ["marĕbut istri", 1, []],   // 180
  ["masaṅkĕpan", 5, ["wé mili"]],   // 181
  ["masaṅkĕpan", 5, []],   // 182
  // 27. wayaṅ
  ["mawikară", 7, ["suṅsaṅ pati"]],   // 183
  ["majagă", 8, []],   // 184
  ["makakaraṅ", 9, ["sri wrĕdi"]],   // 185
  ["nabdab payas", 11, ["kajĕṅ isinan"]],   // 186
  ["mañaṅkil", 6, []],   // 187
  ["macrĕmi", 10, ["siṅ salah paksă", "katiban carik"]],   // 188
  ["maṅampin", 1, ["sri tirtă"]],   // 189
  // 28. klawu
  ["maṅrĕbut nagară", 2, ["katiban carik", "bawu payas"]],   // 190
  ["mapahuman", 3, ["sri kandĕl"]],   // 191
  ["maṅampin", 4, ["salah paksă"]],   // 192
  ["mĕndĕm brană", 5, ["sri wrĕdi", "pasah liah"]],   // 193
  ["ṅĕdum", 7, ["asih karaṅan"]],   // 194
  ["maṅrĕntĕṅ", 8, []],   // 195
  ["aṅrĕbut payas", 9, ["siṅ kandĕhan"]],   // 196
  // 29. dukut
  ["maṅrumpuk", 11, ["patiniṅ mină", "katiban carik"]],   // 197
  ["matĕmu", 6, []],   // 198
  ["mañapuh rară", 10, ["simanaruh"]],   // 199
  ["makĕramas", 1, []],   // 200
  ["mĕndĕm brană", 2, ["asih nohan"]],   // 201
  ["mĕnĕpak araṅ", 3, ["siṅ maṅrudă", "pasah liah", "wé uruṅ", "hañuruṅ", "kasiasih"]],   // 202
  ["ṅajum payas", 4, ["lidah umalad-alad", "mamĕndĕm wĕsi"]],   // 203
  // 30. watugunuṅ
  ["marĕbut karaṅ", 5, ["wéhiṅ dalĕm"]],   // 204
  ["kalimburan", 7, ["asih kiṅkiṅ", "katiban carik", "sanduṅ wataṅ"]],   // 205
  ["maṅampin", 8, []],   // 206
  ["amujaṅkară", 9, ["siṅ lĕndĕṅ"]],   // 207
  ["magĕluṅ", 11, ["siwaṅun urip"]],   // 208
  ["magamparan", 6, ["dinalih tuhu", "bañu panaruh"]],   // 209
  ["ṅamaduaṅ", 5, []],   // 210
];

// Nomor saptawara ngunya dina untuk nomor pawukon
function np2ngunyaDina(np) {
    return _NGUNYA_DINA[(np - 1) % 8];
}

// { ngunya: nomor saptawara, ratu: teks ("" bila tidak disebut), rasi: 1-12, dewasa: [nama] }
function jd2warigaKrimping(jd) {
    const np = jd2np(jd);
    const [ratu, rasi, dewasa] = _WARIGA_KRIMPING[np - 1];
    return { ngunya: np2ngunyaDina(np), ratu, rasi, dewasa };
}