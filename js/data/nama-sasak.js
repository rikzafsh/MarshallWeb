// =============================================================================
// data/nama-sasak.js - nama unsur kalender Sasak
// Konvensi sama dengan nama-jawa.js: indeks 0 berisi nama siklusnya, sehingga
// nomor unsur = indeks larik. Perhitungannya memakai kalender Jawa Mataraman
// (sistem/jawa.js) dan pawukon (sistem/pawukon.js); lihat halaman/sasak.js.
// =============================================================================

const daftar_bulanSasak = ["bulan",
  "bubur putĕq", "bubur béaq", "mulud", "suwuṅ pĕnĕmbĕq", "suwuṅ pĕnĕṅaq", "suwuṅ pĕnutuq",
  "mi'rat", "rowah", "puasĕ", "lĕbaran ninĕ", "lalaṅ", "lĕbaran mamĕ"];

// Daur 8 tahun (windu), nomor = tahunJawa2noTahunJawa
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