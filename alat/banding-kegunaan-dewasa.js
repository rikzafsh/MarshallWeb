// =============================================================================
// alat/banding-kegunaan-dewasa.js - perbandingan kegunaan dewasa Bali antarsumber
//
// Membaca himpunan alat/kegunaan-dewasa/*.json lalu membandingkannya dengan data
// program (primbon/dewasa-bali.js dan aturan Suartha). Hasilnya ditulis ke
// alat/kegunaan-dewasa/perbandingan.md:
//   1. daftar ketidakcocokan per (dewasa, kegiatan): program vs suara sumber
//   2. rincian per dewasa: data program dan teks tiap sumber
//   3. dewasa dari sumber yang belum ada di program
//
// Kegiatan pada teks sumber dikenali dengan kata kunci (KATA_KUNCI di bawah),
// jadi daftar 1 hanya penyaring; keputusan tetap dari teks aslinya (bagian 2).
//
// Jalankan dari akar proyek:  node alat/banding-kegunaan-dewasa.js
// =============================================================================
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const MAP = path.join(AKAR, "alat", "kegunaan-dewasa");
const SUMBER = ["rawi", "suatjana", "marayana", "gina", "wisma"];

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/sistem/pawukon.js", "js/sistem/pawukon-bali.js",
                 "js/sistem/saka-bali.js", "js/data/nama-bali.js", "js/primbon/rahinan-bali.js",
                 "js/primbon/dewasa-bali.js", "js/primbon/dewasa-bali-suartha.js",
                 "js/primbon/dewasa-bali-kalender.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = n => vm.runInContext(n, ctx);
const DEWASA = ambil("DEWASA_BALI"), KEGIATAN = ambil("DAFTAR_KEGIATAN_BALI"), ATURAN = ambil("ATURAN_SUARTHA");

const LABEL = {}, INDUK = {}, ANAK = {};
for (const g of KEGIATAN) for (const k of g.items) {
    LABEL[k.id] = k.label;
    if (k.induk) { INDUK[k.id] = k.induk; (ANAK[k.induk] = ANAK[k.induk] || []).push(k.id); }
}
LABEL.umum = "dewasa ayu (umum)";

// Kata kunci → kegiatan. Urutan penting: yang khusus dulu; satu frasa boleh
// mengenai beberapa kegiatan.
const KATA_KUNCI = [
    [/potong gigi|matatah|memapar gigi|mapandes/, ["potong_gigi"]],
    [/nikah|kawin|pawiwah|meminang|melamar|wiwaha/, ["pawiwahan"]],
    [/manusa yadnya|mahayu sarira|potong rambut|mahayu rare|melas rare|meras/, ["manusa_yadnya"]],
    [/pitra yadnya|atiwa|mayat|jenazah|ngaben|narpana/, ["pitra_yadnya"]],
    [/bh?ut?h?a yadnya|macaru|\bcaru/, ["bhuta_yadnya"]],
    [/dwijati|pawintenan/, ["resi_yadnya"]],
    [/dewa yadnya|memuja(?! pitra)|piodalan|sanggar|pamerajan|pemerajan|merajan|hyang widhi/, ["dewa_yadnya"]],
    [/panca yadnya|semua yadnya|segala (jenis )?upacara|upacara yadnya|segala acara/, ["dewa_yadnya", "manusa_yadnya"]],
    [/dewasa ayu|padewasaan|dipakai dewasa|segala (pekerjaan|kegiatan|karya)|semua (pekerjaan|karya|kegiatan)|karya ayu|pekerjaan penting|sarwa ayu/, ["umum"]],
    [/(?<!(menyimpan|mantenin|mengikat|pengikat) )padi|jagung|persemaian|membibit|mawinih|maewinih|membuat bibit/, ["menanam_padi"]],
    [/umbi|ketela|bungkah/, ["menanam_umbi"]],
    [/(menanam|menandur)[^,;]*(daun|sayur|sirih|tembakau)|penghasil daun/, ["menanam_daun"]],
    [/(menanam|menandur)[^,;]*bunga/, ["menanam_bunga"]],
    [/(menanam|menandur)[^,;]*(pohon|kelapa|buah|berbatu|turus)|tanam kelapa/, ["menanam_pohon"]],
    [/melilit|merambat|kacang|mentimun|pala gantung|magandong/, ["menanam_merambat"]],
    [/beruas|berbuku|(menanam|menandur)[^,;]*bambu|tebu|sarwa buku/, ["menanam_palawija"]],
    [/menanam|menandur|bercocok tanam|tinandur|tanaman|bertani|(?<!(alat|hama) )pertanian|tandur/, ["menanam"]],
    [/memetik|panen/, ["panen"]],
    [/lumbung|menyimpan padi|mantenin/, ["simpan_padi"]],
    [/nira|menyadap|\bngiris/, ["sadap_nira"]],
    [/(?<!kerbau )membajak|menggaru|mengolah tanah|membuka (tanah|hutan)|mengerjakan sawah/, ["mengolah_tanah"]],
    [/hama/, ["membasmi_hama"]],
    [/(memelihara|mengambil|pelihara)[^,;]*(hewan|ternak|binatang|itik|ayam|sapi|babi|berkaki)|kandang|beternak/, ["ternak"]],
    [/memelihara ikan|memindahkan[^,;]*ikan|tambak ikan/, ["pelihara_ikan"]],
    [/melatih|mengajar[^,;]*(hewan|burung|sapi)|nlusukin|melubangi hidung/, ["melatih_hewan"]],
    [/berburu|mepikat|mapikat|menangkap ayam|mencari burung/, ["berburu"]],
    [/menangkap ikan|mencari ikan|mencari dan mulai menangkap/, ["menangkap_ikan"]],
    [/\bjala\b|sawu|seser|tapis|tepis|bubu|lukah|jaring|pancing|\bkail\b|kungkungan|kukungan|penangkap ikan|pencar|macek/, ["alat_tangkap_ikan"]],
    [/jukung|perahu|janggolan|sampan/, ["perahu"]],
    [/senjata|keris|tombak|taji|ranjau|runcing|pengiris|panah|pisau|alat pertanian|\bgaru\b|tulud|lampit|benda tajam|mengasah|pahat|perangkap|jerat|lembing/, ["senjata_alat"]],
    [/anyam|topeng|tapel|barong|\bsok\b|keben|kawun|dungki/, ["menganyam"]],
    [/gamb?elan|kentongan|genta|bajra|kendang|bunyi|kulkul|tabuh|kroncongan|keroncongan|cagcag/, ["alat_bunyi"]],
    [/menari\b|menabuh/, ["berlatih_tari"]],
    [/\bapi\b|genteng|\bbata\b/, ["pekerjaan_api"]],
    [/mengatapi|atap/, ["rangka_atap"]],
    [/pura|pelinggih|kh?ayangan|bangunan suci|parhyangan|pamedal|kori/, ["tempat_suci"]],
    [/dapur/, ["lumbung_dapur"]],
    [/tembok|pagar|penyengker|pintu gerbang|pintu keluar|batas pekarangan|patok/, ["pintu_gerbang"]],
    [/membangun|mendirikan rumah|membuat rumah(?! burung)|pembangunan|pawangun|pewangun|mewangun|ngewangun|mapewangun|bangunan|perumahan|membangun rumah/, ["membangun_rumah"]],
    [/memasuki rumah|pindah rumah|menempati rumah|memindahkan rumah|pindah tempat/, ["pindah_rumah"]],
    [/sumur|terowongan/, ["sumur"]],
    [/bendungan|empangan|mengempang|belumbang|kolam/, ["bendungan"]],
    [/saluran|jalan air|membuka jalan air/, ["saluran_air"]],
    [/dagang|berjualan|jualan|usaha|perusahaan|rezeki|nafkah/, ["usaha_dagang"]],
    [/bepergian|perjalanan|berkunjung|kunjung/, ["bepergian"]],
    [/belajar|pelajaran|pengetahuan|ilmu|sekolah|perguruan|berlatih/, ["belajar"]],
    [/\bobat|penyakit|sadek/, ["meracik_obat"]],
    [/orang sakit/, ["memindahkan_sakit"]],
    [/tapa|brata|semadi|yoga|upawasa|berpuasa/, ["tapa_semadi"]],
    [/penyucian|pembersihan|bersuci|melukat|panglukatan|pamerasitaan|lukat/, ["melukat"]],
    [/pelantikan|melantik|mengangkat (petugas|pejabat|sentana)|penobatan|mabiseka|penugasan|pengangkatan/, ["pelantikan"]],
    [/awig|peraturan|undang|tata tertib/, ["awig_awig"]],
    [/rapat|pertemuan|perkumpulan|persahabatan|perjanjian|ubaya|organisasi|sekaa|kerja sama|berunding|perundingan/, ["pertemuan"]],
    [/jimat|guna-guna|sesirep|ilmu hitam|gaib|kadyatmikan|bertuah|mantra/, ["kesaktian"]],
    [/senggama/, ["bersenggama"]],
];

function kenali(teks) {
    const hasil = new Set();
    if (!teks) return hasil;
    for (const bagian of teks.toLowerCase().split(/[,;]|\bdan\b|\batau\b/)) {
        for (const [re, ids] of KATA_KUNCI) if (re.test(bagian)) ids.forEach(i => hasil.add(i));
    }
    return hasil;
}

// Aturan Suartha per kegiatan: nama dewasa → anjuran | hindari | waspada
const SUARTHA = {};
for (const a of ATURAN) for (const id of a.untuk) {
    SUARTHA[id] = SUARTHA[id] || {};
    for (const jenis of ["anjuran", "hindari", "waspada"]) for (const n of a[jenis] || []) SUARTHA[id][n] = jenis;
}

// Penilaian program untuk (dewasa, kegiatan); meniru nilaiDewasaBali.
function nilaiProgram(d, id) {
    if (id === "umum") return d.umum > 0 ? "+" : d.umum < 0 ? "−" : d.sifat === "ala" ? "−?" : d.sifat === "ayu" ? "+?" : "";
    const s = SUARTHA[id] && SUARTHA[id][d.nama];
    if (s) return { anjuran: "S+", hindari: "S−", waspada: "S~" }[s];
    const induk = INDUK[id];
    if (d.buruk.includes(id) || (induk && d.buruk.includes(induk) && !d.baik.includes(id))) return "−";
    if (d.baik.includes(id)) return "+";
    if (d.umum > 0 || (induk && d.baik.includes(induk))) return "+u";
    if (d.umum < 0) return "−u";
    return "";
}

// Muat himpunan
const entri = [];            // { sumber, e }
const judul = {};
for (const s of SUMBER) {
    const j = JSON.parse(fs.readFileSync(path.join(MAP, s + ".json"), "utf8"));
    judul[s] = j.sumber.penyusun;
    for (const e of j.dewasa) entri.push({ sumber: s, e });
}
const perProgram = new Map();
for (const x of entri) for (const p of (x.e.program || "").split("; ").filter(Boolean)) {
    if (!perProgram.has(p)) perProgram.set(p, []);
    perProgram.get(p).push(x);
}

// Daftar abjad Wisma hampir sama isinya dengan Rawi (keduanya keluarga Bangbang Gde),
// jadi dihitung satu suara dengan Rawi; daftar bernomornya dihitung sendiri.
const suara1 = (sumber, e) => sumber === "wisma" && e.bagian === "abjad" ? "rawi" : sumber;

// 1. Ketidakcocokan
const temuan = [];
for (const d of DEWASA) {
    const xs = perProgram.get(d.nama);
    if (!xs) continue;
    const suara = {};                 // id → { "+": Set(sumber), "−": Set(sumber) }
    for (const { sumber: asal, e } of xs) {
        if (e.tentatif) continue;
        const sumber = suara1(asal, e);
        for (const [arah, teks] of [["+", e.baik], ["−", e.buruk]]) for (const id of kenali(teks)) {
            suara[id] = suara[id] || { "+": new Set(), "−": new Set() };
            suara[id][arah].add(sumber);
        }
    }
    for (const [id, v] of Object.entries(suara)) {
        let p = nilaiProgram(d, id);
        const plus = v["+"].size, min = v["−"].size;
        // sumber menyebut kegiatan umum (mis. bercocok tanam) padahal program menilai kegiatan anaknya
        const anak = (ANAK[id] || []).map(a => [a, nilaiProgram(d, a)]).filter(([, n]) => n && n !== "+u" && n !== "−u");
        const lawan = anak.find(([, n]) => min > plus ? /\+/.test(n) : plus > min && /−/.test(n));
        if (lawan && !/[+−]/.test(p.replace(/u|\?/g, ""))) p = `${lawan[1]} (${LABEL[lawan[0]]})`;
        let jenis = null;
        if (/\+/.test(p) && min > plus) jenis = "program baik, sumber buruk";
        else if (/−/.test(p) && plus > min) jenis = "program buruk, sumber baik";
        else if ((p === "" || p === "+u" || p === "−u" || p === "+?" || p === "−?") && Math.abs(plus - min) >= 2)
            jenis = plus > min ? "belum tercatat baik" : "belum tercatat buruk";
        if (jenis) temuan.push({ d, id, p, plus: [...v["+"]], min: [...v["−"]], jenis });
    }
}

// --usul: usulan koreksi menurut suara terbanyak (aturan Suartha = satu suara)
if (process.argv.includes("--usul")) {
    const usul = [];
    for (const d of DEWASA) {
        const xs = perProgram.get(d.nama);
        if (!xs) continue;
        const suara = {};
        for (const { sumber: asal, e } of xs) {
            if (e.tentatif) continue;
            const sumber = suara1(asal, e);
            for (const [arah, teks] of [["+", e.baik], ["−", e.buruk]]) for (const id of kenali(teks)) {
                suara[id] = suara[id] || { "+": new Set(), "−": new Set() };
                suara[id][arah].add(sumber);
            }
        }
        for (const [id, v] of Object.entries(suara)) {
            const s = SUARTHA[id] && SUARTHA[id][d.nama];
            if (s === "anjuran") v["+"].add("suartha"); else if (s === "hindari") v["−"].add("suartha");
            const plus = v["+"].size, min = v["−"].size;
            if (plus === min) continue;
            const arah = plus > min ? "+" : "−";
            const p = nilaiProgram(d, id);
            const sudah = arah === "+" ? (p === "+" || p === "S+" || (id === "umum" && d.umum > 0))
                                       : (p === "−" || p === "S−" || (id === "umum" && d.umum < 0));
            const anakLawan = (ANAK[id] || []).filter(a => arah === "−" ? /\+/.test(nilaiProgram(d, a).replace("+u", "")) : false);
            if (sudah && !anakLawan.length) continue;
            usul.push({ nama: d.nama, id, arah, p, anakLawan, plus: [...v["+"]], min: [...v["−"]],
                teks: xs.map(({ sumber, e }) => `${sumber}: ${e.baik ? "+" + e.baik : ""} ${e.buruk ? "−" + e.buruk : ""}`) });
        }
    }
    console.log(JSON.stringify(usul, null, 1));
    process.exit(0);
}

const baris = [];
const tulis = s => baris.push(s);
tulis("# Perbandingan kegunaan dewasa Bali antarsumber");
tulis("");
tulis("Dibuat oleh `node alat/banding-kegunaan-dewasa.js`; jangan disunting langsung.");
tulis("");
tulis("Sumber: " + SUMBER.map(s => `**${s}** (${judul[s]})`).join(", ") + ". Program = `js/primbon/dewasa-bali.js` " +
      "(web lama + tambahan); S = aturan Suartha (`dewasa-bali-suartha.js`).");
tulis("");
tulis("Kode program: `+` baik, `−` buruk (larangan), `+u`/`−u` baik/buruk umum, `+?`/`−?` hanya dari sifat ayu/ala, " +
      "`S+` anjuran, `S−` hindari, `S~` waspada, kosong = tidak disebut. Kegiatan pada teks sumber dikenali dengan kata kunci, " +
      "dan entri tentatif tidak dihitung; periksa teks aslinya di bagian 2. Daftar abjad Wisma hampir sama dengan Rawi, " +
      "jadi suaranya digabung dengan Rawi (ditulis rawi); daftar bernomor Wisma dihitung sendiri.");
tulis("");
for (const jenis of ["program baik, sumber buruk", "program buruk, sumber baik", "belum tercatat buruk", "belum tercatat baik"]) {
    const t = temuan.filter(x => x.jenis === jenis);
    tulis(`## 1. ${jenis[0].toUpperCase() + jenis.slice(1)} (${t.length})`);
    tulis("");
    tulis("| dewasa | kegiatan | program | sumber baik | sumber buruk |");
    tulis("|---|---|---|---|---|");
    for (const x of t) tulis(`| ${x.d.nama} | ${LABEL[x.id] || x.id} | ${x.p || "·"} | ${x.plus.join(", ")} | ${x.min.join(", ")} |`);
    tulis("");
}

// 2. Rincian per dewasa
tulis("## 2. Rincian per dewasa");
tulis("");
const lbl = ids => ids.map(i => LABEL[i] || i).join(", ");
for (const d of DEWASA) {
    const xs = perProgram.get(d.nama);
    const sua = Object.entries(SUARTHA).filter(([, m]) => m[d.nama]).map(([id, m]) => `${m[d.nama]} ${LABEL[id] || id}`);
    tulis(`### ${d.nama}`);
    tulis("");
    tulis(`- **program** (${d.sifat}${d.umum ? ", umum " + d.umum : ""}${d.sumber ? ", " + d.sumber : ""}): ` +
          `baik: ${lbl(d.baik) || "–"}; buruk: ${lbl(d.buruk) || "–"}${sua.length ? "; Suartha: " + sua.join(", ") : ""}`);
    for (const { sumber, e } of xs || []) {
        const isi = [e.baik && "baik: " + e.baik, e.buruk && "buruk: " + e.buruk, e.catatan && "catatan: " + e.catatan].filter(Boolean);
        tulis(`- **${sumber}**${e.tentatif ? " (tentatif)" : ""} ${e.nama}: ${isi.join("; ") || "–"}`);
    }
    if (!xs) tulis("- (tidak ada di sumber mana pun)");
    tulis("");
}

// 3. Belum ada di program
tulis("## 3. Dewasa dari sumber yang belum ada di program");
tulis("");
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/th/g, "t").replace(/dh/g, "d")
    .replace(/[^a-z]/g, "").replace(/ngg/g, "ng").replace(/ng/g, "n").replace(/ny/g, "n").replace(/uu/g, "u");
const sisa = new Map();
for (const x of entri) if (!x.e.program && !x.e.syaratProgram) {
    const k = norm(x.e.nama);
    if (!sisa.has(k)) sisa.set(k, []);
    sisa.get(k).push(x);
}
for (const xs of [...sisa.values()].sort((a, b) => b.length - a.length || a[0].e.nama.localeCompare(b[0].e.nama))) {
    tulis(`- **${xs[0].e.nama}** (${[...new Set(xs.map(x => x.sumber))].join(", ")}): ` +
          xs.map(({ sumber, e }) => `${sumber}: ${[e.baik && "baik " + e.baik, e.buruk && "buruk " + e.buruk, e.catatan].filter(Boolean).join("; ") || "–"}`).join(" / "));
}
tulis("");

fs.writeFileSync(path.join(MAP, "perbandingan.md"), baris.join("\r\n") + "\r\n");
console.log(`perbandingan.md: ${temuan.length} temuan, ${perProgram.size} dewasa program bersumber, ${sisa.size} nama di luar program`);
for (const j of ["program baik, sumber buruk", "program buruk, sumber baik", "belum tercatat buruk", "belum tercatat baik"])
    console.log(`  ${j}: ${temuan.filter(x => x.jenis === j).length}`);