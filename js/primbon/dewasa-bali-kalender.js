// =============================================================================
// primbon/dewasa-bali-kalender.js - koreksi kegunaan dewasa Bali menurut kalender
//
// Data DEWASA_BALI (primbon/dewasa-bali.js) sebagian besar dari web; berkas ini
// menimpanya dengan kegunaan menurut kalender dan buku Bali yang dihimpun di
// alat/kegunaan-dewasa/ (Rawi, Suatjana, Marayana, Gina, Wisma), juga aturan
// Suartha (primbon/dewasa-bali-suartha.js). Kaidah:
//   - sumber kalender dan buku didahulukan daripada web;
//   - bila sumber tidak sepakat, dipilih yang disebut paling banyak (aturan
//     Suartha dihitung satu suara; daftar abjad Wisma satu suara dengan Rawi);
//   - larangan umum (umum -1) dengan kegunaan baik tertentu: yang baik menjadi
//     pengecualian (lihat nilaiDewasaBali).
//   - pantangan saḍwara (Wisma) tidak dipakai: siklus 6 hari dinilai lewat
//     jĕjĕpan saja (iṅkĕl dan jĕjĕpan patră di aturan Suartha), agar tidak ganda.
// Usulan dibuat oleh: node alat/banding-kegunaan-dewasa.js --usul, lalu
// disaring dari salah kenal kata kunci; sumber = sumber yang mendukung tiap
// perubahan (+id baik, -id buruk, +umum / -umum).
//
// KOREKSI_DEWASA_BALI: [{ nama, tambahBaik?, tambahBuruk?, hapusBaik?, hapusBuruk?, umum?, sumber }]
// KOREKSI_SUARTHA:     [{ untuk, nama, hapus (anjuran | hindari | waspada), alasan }]
// Butuh: primbon/dewasa-bali.js, primbon/dewasa-bali-suartha.js; dimuat sebelum
// primbon/dewasa-bali-mesin.js.
// =============================================================================

const KOREKSI_DEWASA_BALI = [
  {"nama":"agni aguṅ patră limutan","tambahBaik":["meracik_obat","kesaktian"],"sumber":{"+meracik_obat":"suatjana, marayana","+kesaktian":"marayana"}},
  {"nama":"amĕrtă bumi","tambahBaik":["manusa_yadnya","potong_gigi"],"sumber":{"+manusa_yadnya":"rawi, gina, wisma","+potong_gigi":"rawi, wisma"}},
  {"nama":"amĕrtă dantă","tambahBaik":["dewa_yadnya","manusa_yadnya","resi_yadnya"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi","+resi_yadnya":"marayana"}},
  {"nama":"amĕrtă déwă","tambahBaik":["simpan_padi"],"sumber":{"+simpan_padi":"suatjana, marayana, gina, wisma"}},
  {"nama":"amĕrtă déwă jayă","tambahBaik":["dewa_yadnya","manusa_yadnya"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi"}},
  {"nama":"amĕrtă gati","tambahBaik":["dewa_yadnya","manusa_yadnya","membangun_rumah"],"sumber":{"+dewa_yadnya":"rawi, wisma","+manusa_yadnya":"rawi, wisma","+membangun_rumah":"rawi, wisma"}},
  {"nama":"amĕrtă masă","tambahBaik":["manusa_yadnya","pertemuan"],"sumber":{"+manusa_yadnya":"rawi","+pertemuan":"suatjana, gina, wisma"}},
  {"nama":"amĕrtă murti","tambahBaik":["resi_yadnya"],"sumber":{"+resi_yadnya":"marayana"}},
  {"nama":"amĕrtă pagĕh","tambahBaik":["menanam_pohon","menanam","resi_yadnya"],"sumber":{"+menanam_pohon":"rawi","+menanam":"rawi","+resi_yadnya":"marayana"}},
  {"nama":"amĕrtă sari","tambahBaik":["menanam_bunga","usaha_dagang","manusa_yadnya"],"sumber":{"+menanam_bunga":"rawi, suatjana, gina","+usaha_dagang":"marayana","+manusa_yadnya":"wisma"}},
  {"nama":"amĕrtă wijă","tambahBaik":["menanam_umbi"],"sumber":{"+menanam_umbi":"suatjana"}},
  {"nama":"amĕrtayogă","tambahBaik":["manusa_yadnya"],"umum":1,"sumber":{"+manusa_yadnya":"suatjana, wisma","+umum":"wisma"}},
  {"nama":"asuajĕg muṅgah","tambahBaik":["pekerjaan_api","berburu","alat_tangkap_ikan","alat_bunyi"],"umum":-1,"sumber":{"+pekerjaan_api":"rawi","+berburu":"rawi, marayana, gina","+alat_tangkap_ikan":"rawi, gina","−umum":"rawi","+alat_bunyi":"marayana"}},
  {"nama":"asuajĕg turun","tambahBaik":["alat_bunyi","menanam_daun","berburu","menanam_merambat"],"sumber":{"+alat_bunyi":"rawi, gina","+menanam_daun":"rawi, marayana, gina","+berburu":"rawi, suatjana, gina","+menanam_merambat":"suatjana"}},
  {"nama":"ayu badră","tambahBaik":["dewa_yadnya","manusa_yadnya"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi"}},
  {"nama":"ayu dană","tambahBaik":["membangun_rumah","melukat"],"sumber":{"+membangun_rumah":"rawi","+melukat":"rawi"}},
  {"nama":"ayu nulus","tambahBaik":["manusa_yadnya","menanam","membangun_rumah"],"sumber":{"+manusa_yadnya":"rawi, marayana","+menanam":"rawi","+membangun_rumah":"rawi"}},
  {"nama":"bañu milir","tambahBaik":["bendungan","sadap_nira"],"sumber":{"+bendungan":"suatjana, gina","+sadap_nira":"suatjana, gina"}},
  {"nama":"bañu urug","tambahBuruk":["menanam_padi"],"sumber":{"−menanam_padi":"rawi"}},
  {"nama":"bojog turun","tambahBaik":["alat_bunyi"],"sumber":{"+alat_bunyi":"rawi, suatjana, marayana, gina"}},
  {"nama":"budă gajah","tambahBaik":["membangun_rumah","melukat"],"sumber":{"+membangun_rumah":"rawi","+melukat":"suatjana"}},
  {"nama":"budă irĕṅ","tambahBaik":["dewa_yadnya","manusa_yadnya"],"sumber":{"+dewa_yadnya":"marayana","+manusa_yadnya":"marayana"}},
  {"nama":"carik walaṅati","umum":-1,"sumber":{"−umum":"suatjana, marayana"}},
  {"nama":"corok kodoṅ","tambahBaik":["alat_tangkap_ikan"],"sumber":{"+alat_tangkap_ikan":"suatjana, marayana, gina"}},
  {"nama":"dadig krană","tambahBaik":["menanam_merambat"],"tambahBuruk":["dewa_yadnya","manusa_yadnya"],"umum":-1,"sumber":{"−dewa_yadnya":"rawi, suatjana, gina","−manusa_yadnya":"rawi, suatjana, gina","−umum":"rawi","+menanam_merambat":"suatjana"}},
  {"nama":"dasă gună","tambahBaik":["dewa_yadnya","manusa_yadnya","pelantikan","tempat_suci","awig_awig"],"umum":1,"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi","+umum":"rawi, wisma","+pelantikan":"rawi, suatjana, marayana, gina, wisma","+tempat_suci":"suatjana, gina","+awig_awig":"marayana"}},
  {"nama":"dauh ayu","tambahBaik":["manusa_yadnya","berlatih_tari","belajar"],"sumber":{"+manusa_yadnya":"rawi, marayana","+berlatih_tari":"rawi","+belajar":"rawi"}},
  {"nama":"dĕrman bagiă","tambahBaik":["dewa_yadnya","manusa_yadnya","berlatih_tari"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi","+berlatih_tari":"suatjana, gina"}},
  {"nama":"déwă ṅĕlayaṅ","tambahBaik":["manusa_yadnya"],"sumber":{"+manusa_yadnya":"rawi"}},
  {"nama":"déwasă mĕntas","tambahBaik":["melukat","belajar","menanam"],"sumber":{"+melukat":"rawi, suatjana, marayana, gina","+belajar":"rawi","+menanam":"rawi"}},
  {"nama":"déwasă ṅĕlayaṅ","tambahBaik":["dewa_yadnya","manusa_yadnya","menanam","perahu"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi","+menanam":"rawi","+perahu":"rawi, suatjana, gina"}},
  {"nama":"dină carik","tambahBuruk":["dewa_yadnya","manusa_yadnya"],"sumber":{"−dewa_yadnya":"marayana","−manusa_yadnya":"marayana"}},
  {"nama":"dină jayă","tambahBaik":["manusa_yadnya","berlatih_tari"],"sumber":{"+manusa_yadnya":"rawi","+berlatih_tari":"rawi, suatjana, gina"}},
  {"nama":"dină mandi","tambahBaik":["kesaktian","melukat","meracik_obat"],"sumber":{"+kesaktian":"rawi, suatjana, marayana, gina","+melukat":"rawi, suatjana, marayana, gina","+meracik_obat":"marayana"}},
  {"nama":"dirgayusă","tambahBaik":["dewa_yadnya"],"sumber":{"+dewa_yadnya":"suatjana"}},
  {"nama":"gĕhĕṅ mañiṅĕt","tambahBuruk":["dewa_yadnya","manusa_yadnya","menanam"],"sumber":{"−dewa_yadnya":"rawi","−manusa_yadnya":"rawi","−menanam":"marayana"}},
  {"nama":"gĕni murub","tambahBuruk":["dewa_yadnya","manusa_yadnya"],"sumber":{"−dewa_yadnya":"rawi","−manusa_yadnya":"rawi"}},
  {"nama":"gĕni rawană","tambahBaik":["lumbung_dapur","senjata_alat"],"umum":-1,"sumber":{"−umum":"rawi","+lumbung_dapur":"marayana","+senjata_alat":"gina"}},
  {"nama":"guntur umah/grahă","tambahBaik":["pindah_rumah"],"sumber":{"+pindah_rumah":"marayana, gina"}},
  {"nama":"kajĕṅ kipkipan","tambahBaik":["menganyam"],"sumber":{"+menganyam":"suatjana, marayana, gina"}},
  {"nama":"kajĕṅ lulunan","tambahBaik":["membangun_rumah"],"sumber":{"+membangun_rumah":"rawi"}},
  {"nama":"kajĕṅ susunan","tambahBaik":["menganyam"],"sumber":{"+menganyam":"rawi, suatjana, marayana, gina"}},
  {"nama":"kală atat","tambahBaik":["alat_tangkap_ikan","senjata_alat"],"sumber":{"+alat_tangkap_ikan":"rawi, suatjana, marayana, gina, wisma","+senjata_alat":"suatjana, wisma"}},
  {"nama":"kală awus","tambahBuruk":["menganyam"],"sumber":{"−menganyam":"wisma"}},
  {"nama":"kală bancaran","tambahBaik":["alat_tangkap_ikan"],"sumber":{"+alat_tangkap_ikan":"rawi"}},
  {"nama":"kală baṅkuṅ, kală naṅguṅ","tambahBuruk":["memindahkan_sakit","usaha_dagang","bepergian"],"umum":-1,"sumber":{"−ternak":"rawi, suatjana, marayana, gina, wisma","−memindahkan_sakit":"marayana","−usaha_dagang":"marayana","−bepergian":"marayana, gina","−umum":"gina"}},
  {"nama":"kală bĕsĕr","tambahBaik":["alat_tangkap_ikan"],"sumber":{"+alat_tangkap_ikan":"rawi"}},
  {"nama":"kală brahmă","tambahBaik":["lumbung_dapur","pekerjaan_api"],"tambahBuruk":["bepergian"],"sumber":{"−bepergian":"suatjana","+lumbung_dapur":"marayana","+pekerjaan_api":"marayana, wisma"}},
  {"nama":"kală brĕgală","tambahBuruk":["membangun_rumah"],"sumber":{"−membangun_rumah":"rawi"}},
  {"nama":"kală buiṅrau","tambahBaik":["alat_tangkap_ikan","pitra_yadnya","saluran_air"],"tambahBuruk":["belajar"],"sumber":{"+alat_tangkap_ikan":"rawi, suatjana","−belajar":"rawi","+pitra_yadnya":"marayana","+saluran_air":"marayana"}},
  {"nama":"kală cakră","tambahBaik":["alat_tangkap_ikan","senjata_alat"],"sumber":{"+alat_tangkap_ikan":"gina","+senjata_alat":"gina"}},
  {"nama":"kală capikă","tambahBaik":["alat_tangkap_ikan","senjata_alat"],"sumber":{"+alat_tangkap_ikan":"suatjana","+senjata_alat":"suatjana"}},
  {"nama":"kală caplokan","tambahBaik":["menangkap_ikan"],"sumber":{"+menangkap_ikan":"suatjana"}},
  {"nama":"kală daṅastră","tambahBaik":["pintu_gerbang"],"sumber":{"+pintu_gerbang":"suatjana, gina, wisma"}},
  {"nama":"kală gacokan","tambahBaik":["alat_tangkap_ikan"],"sumber":{"+alat_tangkap_ikan":"rawi"}},
  {"nama":"kală gĕgĕr","tambahBaik":["alat_tangkap_ikan","menangkap_ikan"],"sumber":{"+alat_tangkap_ikan":"rawi, suatjana, gina","+menangkap_ikan":"wisma"}},
  {"nama":"kală gotoṅan","tambahBaik":["pertemuan"],"sumber":{"+pertemuan":"marayana"}},
  {"nama":"kală grahă","umum":-1,"sumber":{"−umum":"rawi, gina"}},
  {"nama":"kală gumaraṅ turun","tambahBaik":["menanam","membangun_rumah"],"tambahBuruk":["menanam_padi"],"hapusBuruk":["menanam"],"sumber":{"+menanam":"suatjana, marayana, gina","+membangun_rumah":"marayana, gina","−menanam_padi":"suatjana, marayana, gina"}},
  {"nama":"kală guru","tambahBaik":["awig_awig"],"sumber":{"+awig_awig":"rawi, suatjana, gina, wisma"}},
  {"nama":"kală isinan","tambahBaik":["usaha_dagang"],"sumber":{"+usaha_dagang":"rawi, wisma"}},
  {"nama":"kală jĕṅkiṅ","tambahBaik":["berlatih_tari","menangkap_ikan","alat_bunyi","berburu"],"sumber":{"+berlatih_tari":"rawi, suatjana, marayana, gina, wisma","+menangkap_ikan":"suatjana","+alat_bunyi":"marayana","+berburu":"wisma"}},
  {"nama":"kală katĕmu","tambahBaik":["alat_tangkap_ikan","senjata_alat","menangkap_ikan"],"sumber":{"+alat_tangkap_ikan":"rawi, suatjana","+senjata_alat":"suatjana, marayana, gina","+menangkap_ikan":"gina"}},
  {"nama":"kală kiṅkiṅan","tambahBuruk":["usaha_dagang"],"sumber":{"−usaha_dagang":"marayana"}},
  {"nama":"kală kutilă","tambahBaik":["lumbung_dapur"],"sumber":{"+lumbung_dapur":"marayana"}},
  {"nama":"kală kutilă manik","tambahBaik":["menanam_padi","menanam","pintu_gerbang"],"sumber":{"+menanam_padi":"rawi","+menanam":"rawi","+pintu_gerbang":"suatjana"}},
  {"nama":"kală luaṅ","tambahBaik":["sumur"],"umum":-1,"sumber":{"+sumur":"rawi, suatjana, gina, wisma","−umum":"gina"}},
  {"nama":"kală macan","tambahBaik":["alat_tangkap_ikan","kesaktian","pintu_gerbang"],"sumber":{"+alat_tangkap_ikan":"rawi","+kesaktian":"marayana","+pintu_gerbang":"wisma"}},
  {"nama":"kală maṅap","tambahBuruk":["dewa_yadnya","manusa_yadnya"],"umum":-1,"sumber":{"−dewa_yadnya":"rawi","−manusa_yadnya":"rawi","−umum":"rawi, gina"}},
  {"nama":"kală maṅunĕb","tambahBaik":["senjata_alat"],"sumber":{"+senjata_alat":"suatjana, marayana, gina"}},
  {"nama":"kală matampak","tambahBaik":["menanam_pohon"],"sumber":{"+menanam_pohon":"wisma"}},
  {"nama":"kală mină","tambahBaik":["pelihara_ikan"],"sumber":{"+pelihara_ikan":"gina"}},
  {"nama":"kală mrĕtyu","umum":-1,"sumber":{"−dewa_yadnya":"gina","−umum":"wisma"}},
  {"nama":"kală muncar","tambahBaik":["bepergian"],"sumber":{"+bepergian":"gina"}},
  {"nama":"kală ṅuñă","tambahBaik":["bepergian","alat_tangkap_ikan"],"sumber":{"+bepergian":"rawi, suatjana, marayana, gina, wisma","+alat_tangkap_ikan":"rawi, suatjana, marayana, gina, wisma"}},
  {"nama":"kală pacĕkan","tambahBaik":["alat_tangkap_ikan"],"sumber":{"+alat_tangkap_ikan":"rawi"}},
  {"nama":"kală pati","tambahBaik":["membasmi_hama","senjata_alat","bendungan"],"sumber":{"+membasmi_hama":"rawi, marayana, gina","+senjata_alat":"suatjana","+bendungan":"wisma"}},
  {"nama":"kală pĕgat","tambahBaik":["sadap_nira"],"tambahBuruk":["bepergian"],"sumber":{"+sadap_nira":"rawi, suatjana, gina","−bepergian":"rawi, gina"}},
  {"nama":"kală rau","tambahBaik":["alat_tangkap_ikan"],"umum":-1,"sumber":{"+alat_tangkap_ikan":"rawi","−umum":"rawi, gina"}},
  {"nama":"kală rĕbutan","tambahBaik":["menangkap_ikan"],"sumber":{"+menangkap_ikan":"suatjana"}},
  {"nama":"kală rumpuh","tambahBuruk":["usaha_dagang"],"sumber":{"−usaha_dagang":"marayana"}},
  {"nama":"kală siyuṅ","tambahBuruk":["pertemuan"],"sumber":{"−pertemuan":"marayana"}},
  {"nama":"kală sor","tambahBuruk":["sumur","mengolah_tanah"],"sumber":{"−sumur":"rawi, gina, wisma","−mengolah_tanah":"rawi, gina, wisma"}},
  {"nama":"kală sudukan","tambahBaik":["alat_tangkap_ikan"],"tambahBuruk":["usaha_dagang","bepergian"],"umum":-1,"sumber":{"+alat_tangkap_ikan":"rawi","−umum":"rawi, gina","−usaha_dagang":"marayana","−bepergian":"marayana"}},
  {"nama":"kală suwuṅ","tambahBuruk":["bepergian"],"sumber":{"−bepergian":"rawi, gina"}},
  {"nama":"kală timpaṅ","tambahBaik":["meracik_obat"],"sumber":{"+meracik_obat":"marayana, gina"}},
  {"nama":"kală tukaran","tambahBaik":["alat_tangkap_ikan","berburu","melatih_hewan"],"sumber":{"+alat_tangkap_ikan":"gina, wisma","+berburu":"gina, wisma","+melatih_hewan":"gina, wisma"}},
  {"nama":"kală tumapĕl","tambahBaik":["menganyam","alat_tangkap_ikan"],"sumber":{"+menganyam":"rawi, marayana, gina, wisma","+alat_tangkap_ikan":"rawi, gina, wisma"}},
  {"nama":"kală wisésă","tambahBaik":["kesaktian"],"sumber":{"+kesaktian":"gina"}},
  {"nama":"kalĕburau","tambahBuruk":["pertemuan"],"sumber":{"−pertemuan":"gina"}},
  {"nama":"kamajayă","tambahBaik":["dewa_yadnya","manusa_yadnya","berlatih_tari"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi","+berlatih_tari":"rawi"}},
  {"nama":"karnasulă","tambahBaik":["alat_bunyi"],"tambahBuruk":["pawiwahan","ternak"],"hapusBaik":["ternak"],"sumber":{"+alat_bunyi":"rawi, suatjana, gina","−pawiwahan":"gina","−ternak":"gina"}},
  {"nama":"macĕkan aguṅ","umum":-1,"sumber":{"−umum":"suatjana"}},
  {"nama":"macĕkan lanaṅ","tambahBaik":["menangkap_ikan"],"tambahBuruk":["dewa_yadnya","manusa_yadnya"],"umum":-1,"sumber":{"+menangkap_ikan":"rawi","−dewa_yadnya":"rawi","−manusa_yadnya":"rawi","−umum":"rawi, suatjana"}},
  {"nama":"macĕkan wadon","tambahBaik":["menangkap_ikan"],"tambahBuruk":["dewa_yadnya","manusa_yadnya"],"umum":-1,"sumber":{"+menangkap_ikan":"rawi","−dewa_yadnya":"rawi","−manusa_yadnya":"rawi","−umum":"rawi, suatjana"}},
  {"nama":"pamacĕkan","tambahBaik":["alat_tangkap_ikan","pintu_gerbang"],"umum":-1,"sumber":{"+alat_tangkap_ikan":"gina","+pintu_gerbang":"gina","−umum":"gina"}},
  {"nama":"patră limutan","tambahBaik":["dewa_yadnya"],"sumber":{"+dewa_yadnya":"gina"}},
  {"nama":"pĕpĕdan","tambahBaik":["mengolah_tanah","panen"],"sumber":{"+mengolah_tanah":"rawi, gina","+panen":"rawi"}},
  {"nama":"prabu pĕndah","tambahBuruk":["pelantikan"],"sumber":{"−pelantikan":"rawi, suatjana, gina"}},
  {"nama":"praṅéwă","umum":-1,"sumber":{"−umum":"gina"}},
  {"nama":"purnamă dantă","tambahBaik":["tapa_semadi"],"sumber":{"+tapa_semadi":"gina"}},
  {"nama":"purnasukă","tambahBaik":["dewa_yadnya","manusa_yadnya"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi"}},
  {"nama":"ratu maṅuré","tambahBaik":["menanam_merambat"],"sumber":{"+menanam_merambat":"marayana"}},
  {"nama":"ratu mĕgambahan","umum":-1,"sumber":{"−umum":"rawi"}},
  {"nama":"ratu ṅĕmban putră","tambahBaik":["dewa_yadnya","manusa_yadnya","pelantikan"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi, suatjana","+pelantikan":"rawi, suatjana, gina"}},
  {"nama":"rĕkatadală ayudană","tambahBaik":["menanam_palawija"],"sumber":{"+menanam_palawija":"rawi, suatjana, gina"}},
  {"nama":"salah wadi","tambahBuruk":["tempat_suci"],"sumber":{"−tempat_suci":"gina"}},
  {"nama":"sampar waṅké","tambahBuruk":["bersenggama","pawiwahan"],"sumber":{"−bersenggama":"rawi, gina","−pawiwahan":"wisma"}},
  {"nama":"sarik kĕtah","tambahBaik":["pintu_gerbang","usaha_dagang","pertemuan"],"sumber":{"+pintu_gerbang":"suatjana, marayana, gina, rawi","+usaha_dagang":"marayana","+pertemuan":"rawi"}},
  {"nama":"sĕdană yogă","tambahBaik":["dewa_yadnya","manusa_yadnya"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi"}},
  {"nama":"sĕmut sĕdulur","tambahBaik":["pertemuan"],"sumber":{"+pertemuan":"rawi, suatjana, marayana, gina"}},
  {"nama":"siwă sampurnă","tambahBaik":["dewa_yadnya","manusa_yadnya","tempat_suci"],"sumber":{"+dewa_yadnya":"rawi, marayana, gina","+manusa_yadnya":"rawi, marayana, gina","+tempat_suci":"marayana"}},
  {"nama":"sri bagiă","tambahBaik":["usaha_dagang"],"sumber":{"+usaha_dagang":"marayana"}},
  {"nama":"sri tumpuk","tambahBaik":["usaha_dagang","berburu"],"sumber":{"+usaha_dagang":"marayana","+berburu":"gina"}},
  {"nama":"srigati muṅgah","tambahBaik":["simpan_padi","usaha_dagang"],"hapusBuruk":["usaha_dagang"],"sumber":{"+simpan_padi":"rawi, suatjana, marayana, gina","+usaha_dagang":"suatjana, marayana, gina"}},
  {"nama":"srigati turun","tambahBaik":["dewa_yadnya","manusa_yadnya"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi"}},
  {"nama":"subacară","tambahBaik":["manusa_yadnya","membangun_rumah","awig_awig","pelantikan"],"sumber":{"+manusa_yadnya":"rawi, marayana, gina","+membangun_rumah":"rawi","+awig_awig":"rawi, suatjana, marayana, gina","+pelantikan":"rawi, suatjana, marayana, gina"}},
  {"nama":"taliwaṅké","tambahBaik":["pintu_gerbang","senjata_alat"],"tambahBuruk":["membangun_rumah"],"hapusBaik":["membangun_rumah"],"umum":-1,"sumber":{"+pintu_gerbang":"rawi, suatjana, marayana, gina","+senjata_alat":"marayana","−membangun_rumah":"gina","−umum":"gina"}},
  {"nama":"titibuwuk","tambahBaik":["meracik_obat"],"sumber":{"+meracik_obat":"suatjana, marayana, gina"}},
  {"nama":"tunut masih","tambahBaik":["manusa_yadnya","pertemuan"],"sumber":{"+manusa_yadnya":"suatjana, marayana","+pertemuan":"suatjana, marayana, gina"}},
  {"nama":"uncal baluṅ","tambahBuruk":["pawiwahan"],"sumber":{"−pawiwahan":"marayana"}},
  {"nama":"upadană amĕrtă","tambahBaik":["dewa_yadnya","manusa_yadnya"],"sumber":{"+dewa_yadnya":"rawi","+manusa_yadnya":"rawi"}},
  {"nama":"sonă aṅsă","tambahBaik":["menanam"],"sumber":{"+menanam":"marayana, gina"}},
  {"nama":"sri kulă kuli","umum":1,"sumber":{"+umum":"gina"}},
  {"nama":"kală busah","tambahBaik":["melatih_hewan"],"sumber":{"+melatih_hewan":"gina"}},
  {"nama":"kală luṅluṅan","tambahBaik":["sumur"],"sumber":{"+sumur":"wisma"}},
  {"nama":"kală ṅarabin","tambahBaik":["lumbung_dapur"],"sumber":{"+lumbung_dapur":"marayana"}},
  {"nama":"kală siṅal","tambahBaik":["menanam"],"tambahBuruk":["bepergian"],"sumber":{"+menanam":"marayana, gina","−bepergian":"wisma"}},
  {"nama":"amĕrtă sĕdană","tambahBaik":["potong_gigi","manusa_yadnya"],"sumber":{"+potong_gigi":"rawi, wisma","+manusa_yadnya":"rawi, wisma"}},
  {"nama":"amĕrtă wibuh","tambahBaik":["manusa_yadnya","menanam"],"sumber":{"+manusa_yadnya":"rawi","+menanam":"rawi"}},
  {"nama":"pagĕrwĕsi","tambahBaik":["pintu_gerbang"],"sumber":{"+pintu_gerbang":"rawi, gina"}},
  {"nama":"pagĕh bumi","tambahBaik":["pelantikan"],"sumber":{"+pelantikan":"gina"}},
  {"nama":"kală andă","tambahBaik":["alat_tangkap_ikan","perahu"],"sumber":{"+alat_tangkap_ikan":"rawi, gina","+perahu":"rawi, wisma"}},
  {"nama":"pati pată","umum":-1,"sumber":{"−umum":"suatjana"}},
  {"nama":"waspaṅantĕn","tambahBaik":["pintu_gerbang"],"sumber":{"+pintu_gerbang":"suatjana, gina"}},
  {"nama":"wuku lanus","tambahBaik":["menanam"],"sumber":{"+menanam":"marayana, gina"}},
  {"nama":"basah gĕdé","tambahBuruk":["menanam"],"hapusBaik":["menanam_padi","menanam_palawija"],"sumber":{"−menanam":"marayana, gina"}},
  {"nama":"éhĕp","tambahBuruk":["menanam"],"sumber":{"−menanam":"marayana, gina"}},
];

const KOREKSI_SUARTHA = [
  {"untuk":"ternak","nama":"kală baṅkuṅ, kală naṅguṅ","hapus":"anjuran","alasan":"Rawi, Suatjana, Marayana, Gina, Wisma: buruk memelihara hewan"},
  {"untuk":"pondasi","nama":"kală ĕmpas turun","hapus":"anjuran","alasan":"Suatjana, Gina: tidak baik membangun"},
  {"untuk":"berlatih_tari","nama":"kală jĕṅkiṅ","hapus":"hindari","alasan":"semua sumber: baik belajar menari dan menabuh; hindari di foto Suartha dianggap salah"},
  {"untuk":"menanam_padi","nama":"basah gĕdé","hapus":"anjuran","alasan":"Marayana, Gina: basah gĕdé/éhĕp tidak baik mulai bercocok tanam"},
  {"untuk":"menanam_palawija","nama":"basah gĕdé","hapus":"anjuran","alasan":"Marayana, Gina: basah gĕdé/éhĕp tidak baik mulai bercocok tanam"},
];

(function terapkanKoreksiDewasaBali() {
  const indeks = new Map(DEWASA_BALI.map(d => [d.nama, d]));
  const tanpa = (daftar, buang = []) => daftar.filter(x => !buang.includes(x));
  for (const k of KOREKSI_DEWASA_BALI) {
    const d = indeks.get(k.nama);
    if (!d) continue;
    d.baik = tanpa(d.baik, k.hapusBaik);
    d.buruk = tanpa(d.buruk, k.hapusBuruk);
    for (const id of k.tambahBaik || []) if (!d.baik.includes(id)) d.baik.push(id);
    for (const id of k.tambahBuruk || []) if (!d.buruk.includes(id)) d.buruk.push(id);
    d.baik = tanpa(d.baik, d.buruk);
    if (k.umum !== undefined) d.umum = k.umum;
    // sifat mengikuti hasil koreksi
    const adaBaik = d.baik.length > 0 || d.umum > 0, adaBuruk = d.buruk.length > 0 || d.umum < 0;
    d.sifat = adaBaik && adaBuruk ? "campur" : adaBuruk ? "ala" : adaBaik ? "ayu" : d.sifat;
    d.koreksi = k.sumber;
  }
  if (typeof ATURAN_SUARTHA === "undefined") return;
  for (const k of KOREKSI_SUARTHA)
    for (const a of ATURAN_SUARTHA) if (a.untuk.includes(k.untuk) && (a[k.hapus] || []).includes(k.nama)) {
      if (a.untuk.length > 1) {                     // pisahkan kegiatan ini dari aturan bersama
        a.untuk = a.untuk.filter(u => u !== k.untuk);
        ATURAN_SUARTHA.push({ ...a, untuk: [k.untuk], [k.hapus]: a[k.hapus].filter(n => n !== k.nama) });
      } else a[k.hapus] = a[k.hapus].filter(n => n !== k.nama);
    }
})();