// =============================================================================
// data/nama-sunda.js - nama unsur kalender Sunda
// Konvensi sama dengan nama-jawa.js: indeks 0 berisi nama siklusnya, sehingga
// nomor unsur = indeks larik. Lihat sistem/sunda.js.
// =============================================================================

// Saka Sunda (Kala Surya), mulai 1 kasa sekitar 22 Desember
const daftar_bulanSakaSunda = ["bulan",
  "kasa", "karo", "katiga", "kapat", "kalima", "kanĕm",
  "kapitu", "kawalu", "kasaṅa", "kadasa", "hapit lĕmah", "hapit kayu"];

// Caka Sunda (Kala Candra)
const daftar_bulanCakaSunda = ["bulan",
  "kartika", "margasira", "posya", "maga", "palguna", "sétra",
  "wésaka", "yésta", "asada", "srawana", "badra", "asuji"];

// Nama taun dalam windu Caka Sunda; tahun panjang: ke-2, 5, 8
const daftar_tahunCakaSunda = ["taun",
  "kĕbo", "moñèt", "huraṅ tĕmbĕy", "kalabaṅ", "ĕmbé", "kŏyŏp", "caciṅ", "huraṅ tutug"];

// Nama windu dalam induṅ poé, bergiliran
const daftar_winduCakaSunda = ["windu", "adi", "kuntara", "sĕṅara", "sañcaya"];

// Paksa tanggal Caka Sunda dan singkatannya (1s … 15s, 1k … 15k)
const daftar_paksaCakaSunda = ["paksa", "suklapaksa", "krĕsnapaksa"];
const singkatan_paksaCakaSunda = ["", "s", "k"];

// Nama hari sepekan (saptawara), radité..tumpĕk
const daftar_saptawaraSunda = ["saptawara", "radité", "soma", "aṅgara", "buda", "rĕspati", "sukra", "tumpĕk"];

// Nama hari sepekan versi Arab, ahad..saptu
const daftar_hariPekanSunda = ["poé", "ahad", "sĕnin", "salasa", "rĕbo", "kĕmis", "jumaʿah", "saptu"];

// ---- Pawukon dan wewaran Sunda ----
// Urutan nama mengikuti nomor Jawa/Bali (lihat bagian pawukon di sistem/sunda.js),
// bukan urutan kemunculannya mulai sinta Sunda.

const daftar_wukuSunda = ["wuku",
  "sinta", "landĕp", "wukir", "kurantil", "tolu", "gumbrĕg",
  "warigalit", "warigaguṅ", "juluṅwaṅi", "suṅsaṅ", "galuṅan", "kuniṅan",
  "laṅkir", "mandasiya", "juluṅpujut", "pahaṅ", "kuruwĕlut", "marakĕh",
  "tambir", "mĕdaṅkuṅan", "maktal", "wuyé", "manahil", "praṅbakat",
  "bala", "wugu", "wayaṅ", "kulawu", "dukut", "watugunuṅ"];

const daftar_ekawaraSunda = ["ekawara", "luwaṅ"];
const daftar_dwiwaraSunda = ["dwiwara", "mĕṅa", "pĕpĕt"];
const daftar_triwaraSunda = ["triwara", "dora", "way", "jantara"];
const daftar_caturwaraSunda = ["caturwara", "sri", "laba", "jaya", "mĕnala"];
// Pancawara Sunda (bergeser dua dari pancawara Jawa)
const daftar_pancawaraSunda = ["pancawara", "manis", "paiṅ", "pon", "wagé", "kaliwon"];
const daftar_sadwaraSunda = ["sadwara", "tuṅlĕh", "aryaṅ", "urukuṅ", "paniron", "was", "maulu"];
const daftar_astawaraSunda = ["astawara", "sri", "éndra", "guru", "yama", "rudra", "brama", "kala", "uma"];
const daftar_sangawaraSunda = ["sangawara",
  "daṅu", "jagur", "gigis", "kĕraṅan", "nohan", "wogan", "tulus", "wuruṅ", "dadi"];
const daftar_dasawaraSunda = ["dasawara",
  "pĕndita", "pati", "suka", "duka", "sri", "manuh", "manusa", "raja", "déwa", "rasĕksa"];