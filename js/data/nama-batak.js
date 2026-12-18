// =============================================================================
// data/nama-batak.js - nama unsur kalender Batak Toba (sistem/batak.js)
// Konvensi sama dengan nama-jawa.js: indeks 0 berisi nama siklusnya, sehingga
// nomor unsur = indeks larik. Ejaan Batak Toba tanpa tanda diakritik, menurut
// skripsi Rahmadi (2022) Tabel 3.1, 3.6, 3.7 dan hlm. 85-86, 110-111.
// =============================================================================

// Tabel 3.6; bulan ke-13 lamadu (lobi-lobi)
const daftar_bulanBatak = ["bulan",
  "sipaha sada", "sipaha dua", "sipaha tolu", "sipaha opat", "sipaha lima", "sipaha onom",
  "sipaha pitu", "sipaha walu", "sipaha sia", "sipaha sampulu", "li", "hurung", "lamadu"];

// 30 hari dalam satu bulan (hlm. 85-86)
const daftar_hariBatak = ["ari",
  "artia", "suma", "anggara", "muda", "boraspati", "sikkora", "samirsa",
  "antian ni aek", "suma ni mangadop", "anggara sampulu", "muda ni mangadop", "boraspati ni takkup",
  "sikkora purnama", "samirsa purnama", "tula",
  "suma ni holom", "anggara ni holom", "muda ni holom", "boraspati ni holom", "sikkora mora turun",
  "samirsa mora turun", "antian ni angga", "suma ni mate", "anggara ni begu", "muda ni mate",
  "boraspati na gok", "sikkora duduk", "samirsa bulan mate", "hurung", "ringkar"];

// Nama tujuh hari (dari bahasa Sanskerta, Kozok) untuk judul kolom Minggu … Sabtu
const daftar_saptawaraBatak = ["ari", "artia", "suma", "anggara", "muda", "boraspati", "sikkora", "samirsa"];

// Pomersa na sampuludua (zodiak), Tabel 3.7
const daftar_pomersaBatak = ["pomersa",
  "mesa", "marsoba", "nituna", "harahata", "babiat", "hania",
  "tola", "martiha", "dano", "mahara", "marhumba", "mena"];

// Desa na uwalu (delapan arah), hlm. 110-111
const daftar_desaNaUwalu = ["desa na uwalu",
  "purba", "anggoni", "nangsina", "nariti", "pastima", "manabia", "utara", "irisanna"];
const arti_desaNaUwalu = ["", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut", "utara", "timur laut"];

// Jam Batak Toba (Tabel 3.1): [nama, jam mulai]
const daftar_jamBatakToba = [
  ["binsar mata ni ari", 6], ["pangului", 7], ["turba", 8], ["panguit raja", 9], ["sagang ari", 10],
  ["huma na hos", 11], ["hos (tonga ari)", 12], ["guling", 13], ["guling dao", 14], ["tolu gala", 15],
  ["dua gala", 16], ["sagala", 17], ["mate mata ni ari (sundut)", 18], ["samon", 19], ["hatiha mangan", 20],
  ["tungkap hudon", 21], ["sampe modom", 22], ["sampe modom na bagas", 23], ["tonga borngin", 0],
  ["haroro ni panangko", 1], ["tahuak manuk sahali", 2], ["tahuak manuk dua hali", 3],
  ["buha-buha ijuk", 4], ["andos torang", 5]];