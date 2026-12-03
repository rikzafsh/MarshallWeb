// =============================================================================
// DAFTAR KEGIATAN UNTUK "PAMILIHAN DINÅ KAṄ BĔCIK"
//
// Dipakai jawa.js untuk menampilkan hari baik per kegiatan. Aturan penilaiannya
// ada di hari-baik-aturan.js (ATURAN_KEGUNAAN); `id` di sini harus sama dengan kuncinya.
//
// Menambah kegiatan: tambahkan satu baris { id, label } pada kategori yang sesuai.
// Ambang skor bawaan 0,6 dapat diubah per kegiatan dengan menambah  batas: 0.7
// Kategori tanpa satu pun hari baik pada bulan itu tidak ditampilkan.
// =============================================================================

const BATAS_HARI_BAIK_DEFAULT = 0.6;

const DAFTAR_KEGIATAN = [
    {
        kategori: "tĕtanèn",
        items: [
            { id: "wiwit_asesawah",  label: "wiwit asĕsawah" },
            { id: "maluku_sawah",    label: "maluku sawah" },
            { id: "masang_welah",    label: "masaṅ wĕlah" },
            { id: "nyebar_winih",    label: "ñĕbar winih" },
            { id: "ngunggah_pari",   label: "ṅuṅgah pari iṅ lumbuṅ" },
            { id: "nenandur",        label: "nĕnandur" },
            { id: "nandur_wit",      label: "nandur kaṅ pinurih wité" },
            { id: "nandur_godhong",  label: "nandur kaṅ pinurih goḍoṅé" },
            { id: "nandur_kembang",  label: "nandur kaṅ pinurih kĕmbaṅé" },
            { id: "nandur_pentil",   label: "nandur kaṅ pinurih pĕntilé" },
            { id: "nandur_woh",      label: "nandur kaṅ pinurih wohé" },
            { id: "nandur_oyod",     label: "nandur kaṅ pinurih oyodé" },
            { id: "nandur_dhangkel", label: "nandur kaṅ pinurih ḍaṅkèlé" },
        ],
    },
    {
        kategori: "tĕrnak",
        items: [
            { id: "ngandhangake_sikil_papat", label: "ṅaṇḍaṅaké kéwan sikil papat" },
            { id: "tuku_pitik_iwen",          label: "tuku pitik iwèn" },
            { id: "njamoni_sikil_papat",      label: "ñjamoni kéwan sikil papat" },
            { id: "njamoni_sikil_loro",       label: "ñjamoni kéwan sikil loro" },
            { id: "golek_iwak",               label: "golèk iwak" },
            { id: "mikat_manuk",              label: "mikat manuk" },
            { id: "gawe_kurungan_manuk",      label: "gawé kuruṅan manuk" },
            { id: "ngebiri_jago",             label: "ṅĕbiri jago" },
        ],
    },
    {
        kategori: "samubaraṅ gawé",
        items: [
            { id: "umum",                 label: "umum" },
            { id: "samubarang_gawe",      label: "samubaraṅ gawé" },
            { id: "mantu",                label: "mantu" },
            { id: "masang_tarub",         label: "masaṅ tarub" },
            { id: "lelungan",             label: "lĕluṅan" },
            { id: "masang_tumbal",        label: "masaṅ tumbal" },
            { id: "masang_tenung",        label: "masaṅ tĕnuṅ" },
            { id: "ndonga",               label: "ndoṅa" },
            { id: "sowan_wong_agung",     label: "sowan woṅ aguṅ" },
            { id: "perang",               label: "pĕraṅ" },
            { id: "njumenengake_priyayi", label: "ñjumĕnĕṅaké priyayi" },
            { id: "niksa_priyayi",        label: "nikså priyayi" },
            { id: "njamoni_wong",         label: "ñjamoni woṅ" },
        ],
    },
    {
        kategori: "baṅunan",
        items: [
            { id: "ngadegake_omah",  label: "ṅadĕgaké omah" },
            { id: "mayu_omah",       label: "mayu omah" },
            { id: "ngalih_omah",     label: "ṅalih omah" },
            { id: "ambubrah_omah",   label: "ambubrah omah" },
        ],
    },
];