// =============================================================================
// data/nama-sasak.js - nama unsur kalender Sasak
// Konvensi sama dengan nama-jawa.js: indeks 0 berisi nama siklusnya, sehingga
// nomor unsur = indeks larik. Perhitungan: sistem/sasak.js (tanggal, ngandaṅ
// rowot, mangsĕ) dan sistem/pawukon.js (wuku, wara); lihat halaman/sasak.js.
// =============================================================================

const daftar_bulanSasak = ["bulan",
  "bubur putĕq", "bubur béaq", "mulud", "suwuṅ pĕnĕmbĕq", "suwuṅ pĕnĕṅaq", "suwuṅ pĕnutuq",
  "mi'rat", "rowah", "puasĕ", "lĕbaran ninĕ", "lalaṅ", "lĕbaran mamĕ"];

// Daur 8 tahun (windon), nomor = tahunSasak2windon
const daftar_tahunSasak = ["tahun",
  "alif", "éhé", "jimawal", "sé", "dal", "bé", "wau", "jumahir"];

const daftar_hariSasak = ["hari", "ahad", "sĕnèn", "sĕlasé", "rĕbo", "kĕmis", "jumat", "sabtu"];

const daftar_wukuSasak = ["wuku",
  "jayèṅrana", "umarmaya", "kadimdawu", "umarmadi", "atas aṅin", "sĕlandir",
  "sadatsatil", "jagatpati", "ismayawati", "baktak", "bardaṅin", "rĕpatmaja",
  "sĕkardiu", "gagaksui", "kobatsaréyat", "gagakwilis", "bantèṅ jamal", "bétal jĕmur",
  "patih alkas", "tamtanus", "maktal", "sinaksil", "bardanas", "nursiwan",
  "guritwĕsi", "datu panditĕ", "rĕṅganis", "kalisahak", "dèwi kuraisin", "munigarim"];

const daftar_engkelSasak = ["èṅkĕl", "woṅ", "sato", "minĕ", "kĕmanukan", "taru", "buku"];

// Wara. Nomor: ekawara dan dwiwara menurut aturan Jawa (jd2w1Jawa, jd2w2Jawa);
// dasawara menurut rumus paarasan (np2paarasan); yang lain sementara menurut
// aturan Bali (jd2w3, jd2w4, np2w5, np2w6, np2w8Bali, np2w9).
const daftar_ekawaraSasak = ["wara 1", "wujud"];
const daftar_dwiwaraSasak = ["wara 2", "mĕṅĕ", "pĕpĕt"];
const daftar_triwaraSasak = ["wara 3", "wisĕ", "batĕṅ", "kajĕṅ"];
const daftar_caturwaraSasak = ["wara 4", "sri", "labĕ", "jayĕ", "mĕnalĕ"];
const daftar_pancawaraSasak = ["wara 5", "manis", "paiṅ", "pon", "wagé", "kliwon"];
const daftar_sadwaraSasak = ["wara 6", "toṅlèh", "ariyaṅ", "worokuṅ", "ponĕroṅ", "owas", "maulu"];
const daftar_astawaraSasak = ["wara 8", "sri", "indrĕ", "guru", "yamĕ", "ludrĕ", "brahmĕ", "kalĕ", "umĕ"];
const daftar_sangawaraSasak = ["wara 9", "daṅu", "jaṅur", "gigis", "noṅan", "ogan", "orĕṅan", "oroṅan", "tulus", "dadi"];
// Dasawara sejajar dengan paarasan Jawa menurut nomor: ariyaṅ = aras tudiṅ,
// aras = aras kĕmbaṅ, wulan = laku lintaṅ, lintaṅ = laku bulan, sriṅĕṅé = laku
// suryå, bañu = laku bañu, gĕni = laku bumi, bumi = laku gĕni, aṅin = laku aṅin,
// tutup = aras pĕpĕt.
const daftar_dasawaraSasak = ["wara 10", "ariyaṅ", "aras", "wulan", "lintaṅ", "sriṅĕṅé", "bañu", "gĕni", "bumi", "aṅin", "tutup"];

// Mangsĕ (sistem/sasak.js: jd2mangseSasak) dan tandanya. Ejaan tanda mengikuti
// sumber (Awaludin); e yang belum pasti pĕpĕt atau taliṅ dibiarkan tanpa tanda.
const daftar_mangseSasak = ["mangsĕ",
  "saq", "duĕ", "tĕlu", "ĕmpat", "limĕ", "ĕnĕm",
  "pituq", "baluq", "siwaq", "sĕpulu", "solas", "duĕ olas"];
const daftar_tandaMangseSasak = ["tanda",
  "ngandaṅ rowot: rowot (Pleiades) muncul",
  "kĕmbaṅ boroq, kĕmbaṅ komaq",
  "adal miñak (embun perusak tanaman)",
  "kĕmbaṅ randu dan boroq, guntur kapat",
  "taeq aik kayuk (mata air surut)",
  "romot bageq dan tumbuq (matahari tegak lurus)",
  "ṅempok waras (bambu pecah), tembeoq",
  "tiwoq rembaoṅ, hujan permulaan cukup",
  "tiwoq teṅkoṅ (jamur)",
  "ñalé tuṅgak",
  "ñalé poto (tanggal 20 bulan solas)",
  "teṅgale (Orion) tampak tanpa rowot; bulan suwuṅ"];
const daftar_musimSasak = ["musim", "kĕbalit", "kĕtaun"];