// =============================================================================
// data/nama-tengger.js - nama unsur kalender Tengger (sistem/tengger.js)
// Konvensi sama dengan nama-jawa.js: indeks 0 berisi nama siklusnya, sehingga
// nomor unsur = indeks larik.
//
// Nama dari skripsi Ihtiyati (2021), Tabel 3.1-3.5 dan hlm. 72-80, ditulis
// dengan ĕ pĕpĕt dan ṅ seperti berkas nama lain; Tengger mempertahankan a
// (kasa, kalima, kasada), tidak menjadi å seperti Jawa Mataraman.
// =============================================================================

const daftar_sasihTengger = ["sasih",
  "kasa", "karo", "katiga", "kapat", "kalima", "kanĕm",
  "kapitu", "kawolu", "kasaṅa", "kasĕpuluh", "dĕsta", "kasada"];
const daftar_sisipanSasihTengger = ["", "landuṅ"];
const daftar_keteranganTanggalTengger = ["", "pĕnaṅgal", "paṅloṅ", "purnama", "tilĕm"];
const singkatan_paroTengger = ["", "", "pl"];

// Tabel 3.4
const daftar_wukuTengger = ["wuku",
  "sinta", "landĕp", "ukir", "kulantir", "tolu", "gumbrĕg", "wariga", "warigadian",
  "juluṅwaṅi", "suṅsaṅ", "duṅulan", "kuniṅan", "laṅkir", "mĕdaṅsia", "pujut",
  "pahaṅ", "kĕlurut", "mĕrakih", "tambir", "mĕdaṅkuṅan", "matal", "uyé", "mĕnail",
  "paraṅbakat", "bala", "ugu", "wayaṅ", "kulawu", "dukut", "watugunuṅ"];

// Tabel 3.2, 3.3 (neptu sama dengan Jawa: neptu_saptawara, neptu_pancawara)
const daftar_saptawaraTengger = ["saptawara", "radité", "soma", "aṅgara", "buda", "waraspati", "sukra", "saniscara"];
const daftar_pancawaraTengger = ["pasaran", "lĕgi", "pahiṅ", "pon", "wagé", "kliwon"];
// hlm. 72-73: tiga wĕniṅan (sadwara) dan pĕguron (astawara)
const daftar_sadwaraTengger = ["tiga wĕniṅan", "tuṅlé", "aryaṅ", "urukuṅ", "paniron", "was", "maulu"];
const daftar_astawaraTengger = ["pĕguron", "sri", "indra", "guru", "yama", "ludra", "brahma", "kala", "uma"];
const singkatan_sadwaraTengger = ["", "T", "A", "U", "P", "W", "M"];
const singkatan_astawaraTengger = ["", "S", "I", "G", "Y", "L", "B", "K", "U"];

// Saṅkĕr mecak (Tabel 3.7-3.9): nomor urut dan wuku tempat mecak jatuh
const daftar_sangkerTengger = ["saṅkĕr", "éka", "dwi", "tri", "catur", "pañca", "sad", "sapta", "aṣṭa", "nawa", "dasa"];
const wuku_sangkerTengger = [0, 10, 19, 28, 7, 16, 25, 4, 13, 22, 1];
const daftar_lingkarTengger = ["lingkaran", "lingkaran pertama", "lingkaran kedua", "lingkaran ketiga"];

// Balungan (Tabel 3.5, hlm. 78-80), indeks = nilai 2-12; singkatan seperti pada kalender cetak
const daftar_balunganTengger = ["", "",
  "suwuṅ", "saṅar wariṅin", "mantri sinorojo", "macan kĕtawaṅ", "pati",
  "padu", "kĕnduruan", "putri kinuruṅ", "kinatawaṅ", "pati", "pati"];
const singkatan_balunganTengger = ["", "", "S", "Sw", "Ms", "Mk", "Pt", "Pd", "Ke", "Pk", "Ki", "Pt", "Pt"];
// Balungan yang dicantumkan sebagai hari baik (hlm. 84): mantri sinorojo, macan kĕtawaṅ, putri kinuruṅ
const balunganBaikTengger = n => n === 4 || n === 5 || n === 9;

// Hari raya (sistem/tengger.js jd2hariRayaTengger)
const daftar_hariRayaTengger = ["",
  "hari raya karo", "yadnya kasada (malam; larung dini hari)", "pujan kapitu (awal wulan kapitu)", "siwaratri",
  "galuṅan", "kuniṅan", "pagĕrwĕsi", "saraswati", "purnama", "tilĕm", "pujan kasaṅa (pujan mubĕṅ)"];