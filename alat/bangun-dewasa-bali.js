// =============================================================================
// alat/bangun-dewasa-bali.js - menyusun js/primbon/dewasa-bali.js dari halaman
// "Wewaran Penyusun Ala-Ayuning Dewasa" Kalender Bali Digital (kalenderbali.org)
//
//     node alat/bangun-dewasa-bali.js <halaman.mhtml|halaman.html> [--periksa]
//
// Halaman sumber disimpan dari peramban (Ctrl+S); tidak ikut repositori.
// Yang diambil hanya data aturannya:
//   - nama dewasa;
//   - wewaran penyusun, diurai menjadi syarat bernomor (lihat KATA di bawah);
//   - kegunaan: penjelasan halaman dicocokkan dengan kata kunci tiap kegiatan
//     (KEGIATAN) dan dipilah menjadi baik/buruk menurut kalimatnya. Teks
//     penjelasannya sendiri tidak disalin.
// Dewasa yang tidak ada di halaman itu ditambahkan dari alat/dewasa-bali-tambahan.json
// (buku WARIGA dan Wariga Siddhi; diberi kolom sumber). Bila berbeda, halaman web
// didahulukan.
// --periksa  menampilkan entri yang tidak punya kegiatan maupun sifat umum,
//            dan kata penyusun yang tidak dikenal.
// =============================================================================
"use strict";
const fs = require("fs");
const path = require("path");

// ---- Membaca halaman ----

function bacaHtml(berkas) {
    const isi = fs.readFileSync(berkas, "latin1");
    if (!/^From:|^MIME-Version/m.test(isi.slice(0, 2000))) return fs.readFileSync(berkas, "utf8");
    // MHTML: ambil bagian text/html, buka quoted-printable, lalu UTF-8
    const awal = isi.indexOf("Content-Type: text/html");
    const badan = isi.indexOf("\r\n\r\n", awal) >= 0 ? isi.indexOf("\r\n\r\n", awal) + 4 : isi.indexOf("\n\n", awal) + 2;
    const batas = isi.indexOf("\n------MultipartBoundary", badan);
    const qp = isi.slice(badan, batas < 0 ? undefined : batas).replace(/=\r?\n/g, "");
    const bita = [];
    for (let i = 0; i < qp.length; i++) {
        if (qp[i] === "=" && /^[0-9A-F]{2}$/.test(qp.substr(i + 1, 2))) { bita.push(parseInt(qp.substr(i + 1, 2), 16)); i += 2; }
        else bita.push(qp.charCodeAt(i) & 0xff);
    }
    return Buffer.from(bita).toString("utf8");
}

const bersih = s => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/[\uFFFD\u00A0\u00C2]/g, " ").replace(/\s+/g, " ").trim();

function uraiTabel(html) {
    const baris = [...html.matchAll(/<tr class="daftar[^"]*">\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/g)];
    return baris.map(([, a, b, c]) => ({
        nama: bersih(a), ket: bersih(b),
        syarat: bersih(c).split(".").map(s => s.trim()).filter(Boolean),
    }));
}

// ---- Kata penyusun -> syarat bernomor ----
// w2 dwiwara Bali, w3 triwara, w4 caturwara, w5 pañcawara, w6 ṣaḍwara, w7 saptawara, w8 aṣṭawara Bali,
// w9 saṅawara, w10 dasawara Bali, wuku, sasih; penanggal/pangelong (1-15),
// purnama/tilem (1), tanggalSasih (1: nomor taṅgal = nomor sasih)
const daftar = (kunci, nama) => Object.fromEntries(nama.map((n, i) => [n, [kunci, i + 1]]));
const KATA = {
    ...daftar("w7", ["redite", "soma", "anggara", "buda", "wraspati", "sukra", "saniscara"]),
    ...daftar("w5", ["umanis", "paing", "pon", "wage", "keliwon"]),
    ...daftar("w3", ["pasah", "beteng", "kajeng"]),
    laba: ["w4", 2], jaya: ["w4", 3], menala: ["w4", 4],
    ...daftar("w6", ["tungleh", "aryang", "urukung", "paniron", "was", "maulu"]),
    ...daftar("w8", ["sri", "indra", "guru", "yama", "ludra", "brahma", "kala", "uma"]),
    ...daftar("w9", ["dangu", "jangur", "gigis", "nohan", "ogan", "erangan", "urungan", "tulus", "dadi"]),
    ...daftar("wuku", ["sinta", "landep", "ukir", "kulantir", "tolu", "gumbreg", "wariga", "warigadean",
                       "julungwangi", "sungsang", "dunggulan", "kuningan", "langkir", "medangsia", "pujut",
                       "pahang", "krulut", "merakih", "tambir", "medangkungan", "matal", "uye", "menail",
                       "prangbakat", "bala", "ugu", "wayang", "kulawu", "dukut", "watugunung"]),
    ...daftar("sasih", ["kasa", "karo", "katiga", "kapat", "kalima", "kanem", "kapitu", "kawolu",
                        "kasanga", "kedasa", "desta", "sadha"]),
    pepet: ["w2", 2], menga: ["w2", 1],
    pandita: ["w10", 1], pati: ["w10", 2], suka: ["w10", 3], duka: ["w10", 4], manuh: ["w10", 6],
    manusa: ["w10", 7], raja: ["w10", 8], dewa: ["w10", 9], raksasa: ["w10", 10],
    purnama: ["purnama", 1], tilem: ["tilem", 1],
};

function uraiSyarat(teks, tidakDikenal) {
    if (/penanggal,\s*pengelong\s*=\s*sasih/i.test(teks)) return { tanggalSasih: 1 };
    const s = {};
    const kata = teks.toLowerCase().split(/\s+/);
    for (let i = 0; i < kata.length; i++) {
        const k = kata[i];
        // "penanggal"/"pangelong" tanpa angka: sembarang taṅgal pada paro itu (0)
        if (k === "penanggal" || k === "pangelong") { s[k] = /^\d+$/.test(kata[i + 1] ?? "") ? Number(kata[++i]) : 0; continue; }
        // "sri" kedua dalam satu syarat (Sri Tumpuk: sri sri) adalah caturwara
        // (buku WARIGA dan Wariga Siddhi: Sri caturwara + Sri aṣṭawara)
        if (k === "sri" && s.w8) { s.w4 = 1; continue; }
        const m = KATA[k];
        if (!m) { tidakDikenal.add(`${k} (${teks})`); continue; }
        s[m[0]] = m[1];
    }
    return s;
}

// ---- Kegiatan dan kata kuncinya ----
// [id, label, kata kunci, induk]. Kegiatan berinduk ikut dinilai dengan dewasa
// induknya (lihat primbon/dewasa-bali-mesin.js).
const KEGIATAN = [
    ["upacara yadnya", [
        ["dewa_yadnya", "Dewa Yadnya, piodalan", /dewa yadnya|piodalan|odalan|memuja (dewa|ida|tuhan)|pemujaan (terhadap )?(dewa|tuhan)|ngenteg|melaspas|pemlaspasan|ngodalin|upacara di (pura|merajan|sanggah)/],
        ["pitra_yadnya", "Pitra Yadnya, ngaben", /pitra yadnya|leluhur|ngaben|atiwa|mayat|kematian|jenazah|nyekah|memukur|ngeroras|ngelungah/],
        ["manusa_yadnya", "Manusa Yadnya (otonan, potong rambut, dll.)", /manusa yadnya|otonan|potong rambut|mecukur|mencukur|bercukur|tiga bulanan|nelubulanin|kepus|nyambutin|metatah|potong gigi/],
        ["potong_gigi", "potong gigi (mapandes)", /potong gigi|pandes|metatah|mesangih|masangih|mepandes/, "manusa_yadnya"],
        ["pawiwahan", "pawiwahan (perkawinan)", /nikah|kawin|wiwaha|perkawinan|meminang|melamar|pawiwahan/, "manusa_yadnya"],
        ["resi_yadnya", "Resi Yadnya, dwijati, pawintenan", /resi yadnya|rsi yadnya|dwijati|mabersih|madiksa|mediksa|diksa|pawintenan|mewinten|mawinten|ekajati|mapeningan|biseka/],
        ["bhuta_yadnya", "Bhuta Yadnya, caru", /bhuta yadnya|buta yadnya|caru|tawur|mecaru|bhuta kala|butakala/],
    ]],
    ["pertanian", [
        ["menanam", "menanam (umum)", /menanam|bercocok tanam|tanam|bibit|benih|bertani|perkebunan|pertanian|berkebun/],
        ["menanam_padi", "menanam padi", /(?<!pengikat )padi|nandur|ngurit/, "menanam"],
        ["menanam_palawija", "menanam palawija, umbi, tebu", /palawija|kacang|jagung|ketela|umbi|ubi|tebu|mentimun|ketimun|labu|semangka/, "menanam"],
        ["menanam_pohon", "menanam pohon, kelapa, pisang, bunga", /pohon|kelapa|pisang|buah|bunga|kayu|bambu|kepaya|pepaya/, "menanam"],
        ["panen", "panen, memetik hasil", /panen|memotong padi|memetik|menuai|mengetam|memungut hasil|nyangket|menyadap|ngirisin/],
    ]],
    ["peternakan dan perikanan", [
        ["ternak", "memelihara ternak, membuat kandang", /ternak|kandang|sapi|babi|ayam|itik|bebek|kerbau|kambing|unggas|memelihara binatang|binatang peliharaan/],
        ["menangkap", "menangkap ikan, berburu, mepikat", /ikan|memancing|menangkap|berburu|mepikat|burung|meboros|jaring|pencar|bubu|perangkap|jerat/],
    ]],
    ["peralatan dan senjata", [
        ["senjata_alat", "membuat senjata, perkakas, alat", /senjata|keris|tombak|perkakas|peralatan|alat|pisau|tajak|bajak|jaring|pencar|bubu|sesirep|lelakut|orang-orangan/],
        ["kerajinan", "kerajinan: anyaman, topeng, barong", /anyam|\bsok\b|barong|topeng|tapel|ukiran|kungkungan|tepis|sabang/],
        ["gamelan", "gamelan dan tari", /gamelan|gambelan|\bgong\b|gender|angklung|alat musik|bunyi-bunyian|tabuh|kesenian|menari|\btari\b/],
        ["pekerjaan_api", "pekerjaan dengan api (membakar bata, gerabah)", /\bapi\b|membakar bata|genteng|gerabah|keramik|tembikar/],
    ]],
    ["pembangunan", [
        ["membangun_rumah", "membangun rumah, mengatapi", /membangun|rumah|bangunan|mengatapi|atap|pondasi|nasarin|ngeruwak|meratakan tanah|tembok|pagar|penyimpanan harta/],
        ["pindah_rumah", "pindah atau memasuki rumah baru", /pindah rumah|memasuki rumah|menempati rumah|pindah/],
        ["tempat_suci", "membangun tempat suci, pelinggih", /tempat suci|tempat-tempat suci|pura\b|pelinggih|sanggah|merajan|tempat ibadah|kahyangan/, "membangun_rumah"],
        ["lumbung_dapur", "membuat lumbung, dapur", /lumbung|dapur|jineng|klumpu/, "membangun_rumah"],
        ["pengairan", "membuat sumur, kolam, bendungan, saluran air", /sumur|kolam|bendungan|empelan|saluran|irigasi|telaga|parit|telabah|tambak|pancuran/],
    ]],
    ["aneka kegiatan", [
        ["usaha_dagang", "memulai usaha, berdagang", /usaha|dagang|berjualan|jualan|perusahaan|menjual|membeli|berbelanja|belanja|nafkah|pengupa|rezeki|pasar\b/],
        ["bepergian", "bepergian", /bepergian|berpergian|perjalanan|merantau|lelungan|berangkat/],
        ["belajar", "belajar, menuntut ilmu", /belajar|sekolah|ilmu|menuntut|berguru|mengajar/],
        ["pengobatan", "pengobatan, membuat obat", /obat|pengobatan|berobat|menyembuhkan|tamba|usada|penyakit|orang sakit/],
        ["tapa_semadi", "tapa, brata, semadi, penyucian diri", /tapa|brata|yoga|semadi|samadi|meditasi|penyucian|menyucikan|melukat|panglukatan|pebersihan/],
        ["pertemuan", "rapat, peraturan, persahabatan", /rapat|pertemuan|musyawarah|sangkep|perdamaian|berdamai|perjanjian|bersekutu|peraturan|awig|rencana|pejabat|petugas|persahabatan/],
        ["kesaktian", "sesikepan, sesirep, guna-guna", /gaib|sesikepan|guna-guna|pengasih|sesirep|kekebalan|kesaktian/],
    ]],
];

// Kalimat "umum": berlaku untuk semua kegiatan
const UMUM = /dewasa ayu|karya ayu|dipakai dewasa|untuk dewasa|keunggulan|segala (macam )?(pekerjaan|kegiatan|kerja|usaha|sesuatu|upacara|yadnya)|semua (jenis )?(pekerjaan|perkerjaan|kegiatan|upacara|yadnya)|segala jenis|panca yadnya|pekerjaan (yang dianggap )?penting|dianggap penting|pekerjaan yang lain/;
const UPACARA = /segala (macam )?(upacara|yadnya)|semua (macam |jenis )?(upacara|yadnya)|panca yadnya|(ayu|atau|dan) yadnya$/;
const NEGATIF = /tidka baik|kepanasan|kesakitan|mengecewakan|diwaspadai|waspada|buas|perombakan|terbalik|bertentangan|tidak baik|kurang baik|jangan|pantang|dihindari|tidak boleh|hindari|tidak bagus|tidak cocok|berbahaya|sial|celaka|buruk|tidak dapat|kurang bagus/;

// Pecah penjelasan menjadi klausa, tiap klausa diberi tanda positif/negatif
function klausa(ket) {
    const hasil = [];
    // "dll." bukan akhir kalimat (Salah Wadi: "... potong rambut dll.) Pitra Yadnya ...")
    for (const kal of ket.toLowerCase().replace(/\b(dll|dsb|dst)\./g, "$1").split(/[.;]|\btetapi\b|\bnamun\b|\bsedangkan\b|,\s*(?=(?:tidak|kurang|jangan)\b)|,\s*(?=baik\b)/)) {
        const t = kal.trim();
        if (!t) continue;
        hasil.push({ teks: t, negatif: NEGATIF.test(t) });
    }
    return hasil;
}

function kegunaan(ket) {
    const baik = new Set(), buruk = new Set();
    let umum = 0;
    for (const k of klausa(ket)) {
        const sasaran = k.negatif ? buruk : baik;
        for (const [, items] of KEGIATAN) for (const [id, , pola] of items) if (pola.test(k.teks)) sasaran.add(id);
        if (/\bapi\b/.test(k.teks)) continue;                       // "segala pekerjaan yang mempergunakan api"
        if (UPACARA.test(k.teks)) for (const id of KEGIATAN[0][1].map(x => x[0])) sasaran.add(id);
        // sifat umum dari sisa klausa (frasa "segala upacara" sudah dihitung di atas)
        if (UMUM.test(k.teks.replace(new RegExp(UPACARA.source, "g"), ""))) umum = k.negatif ? -1 : (umum || 1);
    }
    // kegiatan yang disebut baik dan buruk sekaligus dianggap buruk
    for (const id of buruk) if (baik.has(id)) baik.delete(id);
    // klausa negatif tanpa kegiatan (mis. "mengandung arti kepanasan") pada dewasa
    // yang tidak punya kegunaan baik: buruk untuk semua kegiatan
    if (!umum && !baik.size && !buruk.size && klausa(ket).some(k => k.negatif)) umum = -1;
    return { baik: [...baik], buruk: [...buruk], umum };
}

// ---- Menulis berkas ----

// ---- Koreksi syarat ----
// Di halaman web beberapa syarat gabungan tertulis sebagai baris terpisah sehingga
// terbaca sebagai pilihan. Buku WARIGA menuliskannya sebagai satu syarat.
const KOREKSI_SYARAT = {
    "Kaleburau": d => ["Soma Beteng Tilem", ...d.filter(s => !/^Soma (Tilem|Beteng)$/.test(s))],   // Soma Bĕtĕṅ nuju Tilĕm
    "Amerta Papageran": () => ["Saniscara Yama Purnama"],
    "Agni Agung Doyan Basmi": () => ["Anggara Brahma Purnama"],
    "Amerta Dadi": () => ["Soma Beteng Purnama", "Soma Kajeng Purnama"],   // web: Soma Bĕtĕṅ / Purnama Kajĕṅ; buku: Soma nuju Purnama
};

// ---- Dewasa tambahan (buku) ----
const KEGIATAN_YADNYA = () => KEGIATAN[0][1].map(x => x[0]);
function bacaTambahan(tidakDikenal) {
    const sumber = JSON.parse(fs.readFileSync(path.join(__dirname, "dewasa-bali-tambahan.json"), "utf8"));
    const id = new Set(KEGIATAN.flatMap(([, it]) => it.map(([i]) => i)));
    const urai = daftarId => [...new Set((daftarId ?? []).flatMap(x => x === "*yadnya" ? KEGIATAN_YADNYA() : [x]))]
        .map(x => { if (!id.has(x)) throw new Error(`kegiatan tidak dikenal: ${x}`); return x; });
    return sumber.dewasa.map(e => ({
        nama: e.nama, sumber: e.sumber, syarat: e.syarat.map(s => uraiSyarat(s, tidakDikenal)),
        baik: urai(e.baik), buruk: urai(e.buruk), umum: e.umum ?? 0, sifat: e.sifat,
    }));
}
const sifatDari = g => {
    const buruk = g.buruk.length || g.umum < 0, baik = g.baik.length || g.umum > 0;
    return baik && buruk ? "campur" : buruk ? "ala" : "ayu";
};

// ---- Ejaan nama dewasa ----
// Gaya data/nama-bali.js: huruf kecil, ĕ pĕpĕt, é taliṅ, ṅ, ñ, retrofleks untuk
// kata Sanskerta, a terbuka pada suku kata terakhir ditulis ă. Kata yang memuat e
// (pĕpĕt atau taliṅ tidak bisa ditebak) dan kata khusus ditulis lengkap di sini;
// kata lain diubah dengan aturan ng → ṅ, ny → ñ, -a → -ă.
const EJAAN = {
    amerta: "amĕrtă", amertayoga: "amĕrtayogă", asuajeg: "asuajĕg", beser: "bĕsĕr", bregala: "brĕgală",
    cepitan: "cĕpitan", demit: "dĕmit", derman: "dĕrman", dewa: "déwă", dewasa: "déwasă", dewata: "déwată",
    empas: "ĕmpas", enyitan: "ĕñitan", garuda: "garuḍă", geger: "gĕgĕr", geheng: "gĕhĕṅ", geni: "gĕni",
    ingkel: "iṅkĕl", ireng: "irĕṅ", jejepan: "jĕjĕpan", jenek: "jĕnĕk", jengkang: "jĕṅkaṅ", jengking: "jĕṅkiṅ",
    kajeng: "kajĕṅ", kaleburau: "kalĕburau", katemu: "katĕmu", keciran: "kĕciran", ketah: "kĕtah",
    kundalini: "kuṇḍalini", lebur: "lĕbur", macekan: "macĕkan", magelung: "magĕluṅ", magelut: "magĕlut",
    manguneb: "maṅunĕb", mangure: "maṅuré", manyinget: "mañiṅĕt", megambahan: "mĕgambahan",
    megandong: "mĕgandoṅ", menganti: "mĕṅanti", menge: "mĕṅĕ", mentas: "mĕntas", mereng: "mĕrĕṅ",
    miled: "milĕd", mreta: "mrĕtă", mretyu: "mrĕtyu", ngadeg: "ṅadĕg", ngelayang: "ṅĕlayaṅ", ngemban: "ṅĕmban",
    pacekan: "pacĕkan", pageh: "pagĕh", pagelangan: "pagĕlaṅan", pager: "pagĕr", pamacekan: "pamacĕkan",
    panca: "pañcă", panyeneng: "pañĕnĕṅ", papageran: "papagĕran", paten: "patĕn", pegat: "pĕgat",
    pendah: "pĕndah", pepedan: "pĕpĕdan", prangewa: "praṅéwă", rangkep: "raṅkĕp", rebutan: "rĕbutan",
    rekatadala: "rĕkatadală", rendetan: "rĕndĕtan", sedana: "sĕdană", sedulur: "sĕdulur", semut: "sĕmut",
    taliwangke: "taliwaṅké", temah: "tĕmah", tumapel: "tumapĕl", wangke: "waṅké", werdi: "wĕrdi",
    wisesa: "wisésă", wredhi: "wrĕdi",
    // dewasa tambahan (buku)
    kekeran: "kĕkĕran", pamelastali: "pamĕlastali", werdibakti: "wĕrdibakti", pagerwesi: "pagĕrwĕsi",
    setra: "sĕtră", waspanganten: "waspaṅantĕn", angsa: "aṅsă", gede: "gĕdé", cenik: "cĕnik", ehep: "éhĕp", sedina: "sĕdină",
};
const ejaKata = k => EJAAN[k] ?? k.replace(/ng/g, "ṅ").replace(/ny/g, "ñ").replace(/a$/, "ă");
const ejaNama = nama => nama.toLowerCase().split(/([\s,/-]+)/).map((k, i) => i % 2 ? k : ejaKata(k)).join("");

function main() {
    const [berkas, ...opsi] = process.argv.slice(2);
    if (!berkas) { console.error("pakai: node alat/bangun-dewasa-bali.js <halaman.mhtml>"); process.exit(1); }
    const tabel = uraiTabel(bacaHtml(berkas));
    const tidakDikenal = new Set();
    const data = tabel.map(e => {
        const g = kegunaan(e.ket);
        const syarat = (KOREKSI_SYARAT[e.nama] ? KOREKSI_SYARAT[e.nama](e.syarat) : e.syarat).map(s => uraiSyarat(s, tidakDikenal));
        return { nama: ejaNama(e.nama), sifat: sifatDari(g), syarat, ...g };
    });
    const adaKoreksi = Object.keys(KOREKSI_SYARAT).filter(n => !tabel.some(e => e.nama === n));
    if (adaKoreksi.length) throw new Error(`KOREKSI_SYARAT untuk nama yang tidak ada: ${adaKoreksi}`);
    const namaWeb = new Set(data.map(e => e.nama));
    for (const e of bacaTambahan(tidakDikenal)) {
        const nama = ejaNama(e.nama);
        if (namaWeb.has(nama)) continue;                              // web didahulukan
        data.push({ nama, sumber: e.sumber, sifat: e.sifat ?? sifatDari(e), syarat: e.syarat, baik: e.baik, buruk: e.buruk, umum: e.umum });
    }

    if (opsi.includes("--periksa")) {
        const sisaE = new Set(data.flatMap(e => e.nama.split(/[\s,/-]+/)).filter(k => /e/.test(k)));
        console.log("nama dengan e yang belum dieja:", [...sisaE]);
        console.log("kata tidak dikenal:", [...tidakDikenal]);
        for (const [i, e] of data.entries()) if (!e.baik.length && !e.buruk.length && !e.umum)
            console.log("TANPA KEGUNAAN:", e.nama, "|", tabel[i].ket);
        const n = Object.fromEntries(KEGIATAN.flatMap(([, it]) => it.map(([id]) => [id, [0, 0]])));
        for (const e of data) { e.baik.forEach(id => n[id][0]++); e.buruk.forEach(id => n[id][1]++); }
        console.log("baik/buruk per kegiatan:", n);
        console.log("umum +:", data.filter(e => e.umum > 0).length, "umum -:", data.filter(e => e.umum < 0).length);
    }

    const N = "\r\n";
    const baris = data.map(e => `  ${JSON.stringify(e)}`).join("," + N);
    const kegiatan = KEGIATAN.map(([kat, items]) =>
        `  { kategori: ${JSON.stringify(kat)}, items: [${N}${items.map(([id, label, , induk]) =>
            `      { id: ${JSON.stringify(id)}, label: ${JSON.stringify(label)}${induk ? `, induk: ${JSON.stringify(induk)}` : ""} }`).join("," + N)},${N}  ] }`).join("," + N);
    const isi = [
        "// =============================================================================",
        "// primbon/dewasa-bali.js - ala-ayuning dewasa Bali (DIBUAT OTOMATIS)",
        "//",
        "// Dibuat oleh alat/bangun-dewasa-bali.js dari tabel \"Wewaran Penyusun Ala-Ayuning",
        "// Dewasa\" Kalender Bali Digital (kalenderbali.org/referensialaayu.php), ditambah",
        "// dewasa dari buku WARIGA, Wariga Siddhi, kalender Suartha dan Marayana (alat/dewasa-bali-tambahan.json; kolom",
        "// sumber). Jangan disunting langsung; perbaiki alat itu lalu bangun ulang.",
        "//",
        "// DEWASA_BALI: [{ nama, sumber?, sifat (ayu | ala | campur), syarat: [alternatif], baik: [id],",
        "//                buruk: [id], umum (1 baik untuk semua kegiatan, -1 buruk untuk semua) }]",
        "//   Satu alternatif syarat terpenuhi bila semua unsurnya cocok: w2 dwiwara, w3",
        "//   triwara, w4 caturwara, w5 pañcawara, w6 ṣaḍwara, w7 saptawara, w8 aṣṭawara, w9 saṅawara, w10",
        "//   dasawara (nomor Bali), wuku, sasih, penanggal/pangelong (taṅgal 1-15; 0 = sembarang",
        "//   taṅgal pada paro itu), purnama,",
        "//   tilem, tanggalSasih (nomor taṅgal sama dengan nomor sasih).",
        "// DAFTAR_KEGIATAN_BALI: kategori dan kegiatan untuk pemilihan dewasa ayu; induk =",
        "//   kegiatan yang lebih umum (mis. menanam padi → menanam).",
        "// Lihat primbon/dewasa-bali-mesin.js.",
        "// =============================================================================",
        "",
        `const DEWASA_BALI = [${N}${baris}${N}];`,
        "",
        `const DAFTAR_KEGIATAN_BALI = [${N}${kegiatan}${N}];`,
        "",
    ].join(N);
    fs.writeFileSync(path.join(__dirname, "..", "js", "primbon", "dewasa-bali.js"), isi);
    console.log(`js/primbon/dewasa-bali.js: ${data.length} dewasa, ${data.reduce((n, e) => n + e.syarat.length, 0)} syarat`);
}

main();