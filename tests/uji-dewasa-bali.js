// Uji ala-ayuning dewasa Bali (primbon/dewasa-bali.js, dewasa-bali-suartha.js, dewasa-bali-mesin.js).
// Jalankan dari akar proyek:
//     node tests/uji-dewasa-bali.js
// Data dibangun ulang dengan: node alat/bangun-dewasa-bali.js <halaman.mhtml>
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/sistem/pawukon.js", "js/sistem/pawukon-bali.js",
                 "js/sistem/saka-bali.js", "js/data/nama-bali.js",
                 "js/primbon/rahinan-bali.js", "js/primbon/dewasa-bali.js", "js/primbon/dewasa-bali-suartha.js", "js/primbon/dewasa-bali-kalender.js",
                 "js/primbon/dewasa-bali-mesin.js", "js/primbon/wariga-krimping.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;
const D = ambil("DEWASA_BALI"), K = ambil("DAFTAR_KEGIATAN_BALI");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}

// 1. Data
{
    const BATAS = { w2: 2, w3: 3, w4: 4, w5: 5, w6: 6, w7: 7, w8: 8, w9: 9, w10: 10, wuku: 30, sasih: 12,
                    penanggal: 15, pangelong: 15, purnama: 1, tilem: 1, tanggalSasih: 1 };
    const salah = [];
    for (const d of D) for (const s of d.syarat) {
        if (!Object.keys(s).length) salah.push(`${d.nama}: syarat kosong`);
        for (const [k, v] of Object.entries(s)) {
            const min = k === "penanggal" || k === "pangelong" ? 0 : 1;       // 0 = sembarang taṅgal
            if (!(k in BATAS) || !(v >= min && v <= BATAS[k])) salah.push(`${d.nama}: ${k}=${v}`);
        }
    }
    const web = D.filter(d => !d.sumber).length, buku = D.filter(d => d.sumber).length;
    cek(`${web} dewasa dari web + ${buku} dari buku, semua syarat sah`, web === 220 && buku === 35 && !salah.length, salah.slice(0, 5).join("; "));
    cek("nama dewasa tidak kembar", new Set(D.map(d => d.nama)).size === D.length);
    const id = new Set(K.flatMap(g => g.items.map(k => k.id)));
    const asing = D.flatMap(d => [...d.baik, ...d.buruk]).filter(x => !id.has(x));
    cek("semua kegiatan dewasa terdaftar di DAFTAR_KEGIATAN_BALI", !asing.length, asing.slice(0, 5).join());
    const ejaanLama = D.map(d => d.nama).filter(n => /[A-Z]|e|ng|ny|a(?!\p{L})/u.test(n));
    cek("nama dewasa berejaan Bali (huruf kecil, ĕ/é, ṅ, ñ, -ă)", !ejaanLama.length, ejaanLama.slice(0, 5).join("; "));
    cek("induk kegiatan terdaftar", K.flatMap(g => g.items).every(k => !k.induk || id.has(k.induk)));
    cek("sifat sesuai kegunaan (ala tanpa kegunaan baik, ayu tanpa kegunaan buruk)",
        D.every(d => (d.sifat !== "ala" || (!d.baik.length && d.umum <= 0)) && (d.sifat !== "ayu" || (!d.buruk.length && d.umum >= 0))));
}

// 2. Pencocokan syarat terhadap unsur kalender
{
    const ada = (jd, nama) => c.jd2dewasaBali(jd).some(d => d.nama === nama);
    let salah = 0, cocok = { "budă sukă": 0, "purnamă dantă": 0, "sri tumpuk": 0, "nagă naut": 0, "kală jaṅkut": 0 };
    for (let jd = c.greg2JD(2020, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const s = c.jd2sakaBali(jd);
        const budaKliwon = c.jd2w7(jd) === 4 && c.jd2w5(jd) === 5;
        const harap = {
            "budă sukă": budaKliwon && s.keteranganTanggal === 4,
            "purnamă dantă": budaKliwon && s.keteranganTanggal === 3,
            "sri tumpuk": c.jd2w8Bali(jd) === 1 && c.jd2w4(jd) === 1,        // Sri caturwara + Sri aṣṭawara
            "nagă naut": s.tanggalSasih === s.sasih || s.tanggalNgunaratri === s.sasih,
            "kală jaṅkut": c.jd2w2Bali(jd) === 2 && c.jd2w3(jd) === 3,
        };
        for (const [nama, h] of Object.entries(harap)) {
            if (ada(jd, nama) !== h) salah++;
            if (h) cocok[nama]++;
        }
    }
    cek("budă sukă, purnamă dantă, sri tumpuk, nagă naut, kală jaṅkut tepat pada harinya 2020-2029",
        !salah && Object.values(cocok).every(n => n > 0), `${salah} ${JSON.stringify(cocok)}`);
    // amĕrtă bumi: soma wagé penanggal 1 atau buda pon penanggal 10
    let salahAB = 0;
    for (let jd = c.greg2JD(2024, 1, 1); jd < c.greg2JD(2027, 1, 1); jd++) {
        const s = c.jd2sakaBali(jd), pn = s.keteranganTanggal === 1 || s.keteranganTanggal === 3;
        const t = [s.tanggalSasih, s.tanggalNgunaratri];
        const h = pn && ((c.jd2w7(jd) === 2 && c.jd2w5(jd) === 4 && t.includes(1)) || (c.jd2w7(jd) === 4 && c.jd2w5(jd) === 3 && t.includes(10)));
        if (ada(jd, "amĕrtă bumi") !== h) salahAB++;
    }
    cek("amĕrtă bumi (saptawara + pañcawara + penanggal, termasuk ṅunaratri)", !salahAB, `(${salahAB})`);
}

// 2b. Koreksi syarat gabungan dan dewasa dari buku
{
    const ada = (jd, nama) => c.jd2dewasaBali(jd).some(d => d.nama === nama);
    let salah = 0, n = 0;
    for (let jd = c.greg2JD(2020, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const s = c.jd2sakaBali(jd), w7 = c.jd2w7(jd), pur = s.keteranganTanggal === 3, til = s.keteranganTanggal === 4;
        const harap = {
            "amĕrtă papagĕran": w7 === 7 && c.jd2w8Bali(jd) === 4 && pur,
            "agni aguṅ doyan basmi": w7 === 3 && c.jd2w8Bali(jd) === 6 && pur,
            "amĕrtă dadi": w7 === 2 && pur && c.jd2w3(jd) !== 1,
            // tiap baris wuku Kalĕburau dari web tetap; Soma Bĕtĕṅ hanya bila tilĕm
            "kalĕburau (soma bĕtĕṅ)": w7 === 2 && c.jd2w3(jd) === 2 && !til ? false : null,
        };
        for (const [nama, h] of Object.entries(harap)) {
            if (h === null) continue;
            const nm = nama.replace(/ \(.*/, "");
            if (nama.startsWith("kalĕburau")) {
                // Soma Bĕtĕṅ bukan tilĕm: kalĕburau hanya boleh muncul karena baris wukunya
                if (ada(jd, nm) && !D.find(d => d.nama === nm).syarat.some(x => x.wuku && c._dewasaCocok(x, c._dewasaUnsur(jd)))) salah++;
                continue;
            }
            if (ada(jd, nm) !== h) salah++;
            if (h) n++;
        }
    }
    cek("syarat gabungan (amĕrtă papagĕran, agni aguṅ doyan basmi, amĕrtă dadi, kalĕburau) tidak terpecah", !salah && n > 0, `(${salah})`);
    const kp = D.find(d => d.nama === "kală pati"), sw = D.find(d => d.nama === "salah wadi"), tw = D.find(d => d.nama === "taliwaṅké");
    cek("kegunaan: salah wadi buruk untuk pitra yadnya, kală pati ala-umum, taliwaṅké tanpa menanam padi",
        sw.buruk.includes("pitra_yadnya") && !sw.baik.includes("pitra_yadnya") && kp.umum === -1 && !tw.baik.includes("menanam_padi"));
    // dewasa buku: prok tawok = tumpek/aṅgară kasih tertentu pada sasih tertentu
    let salahPT = 0, nPT = 0;
    const PT = { 1: [12, 14], 7: [12, 14], 2: [17, 19], 8: [17, 19], 3: [22, 24], 9: [22, 24], 4: [27, 29], 10: [27, 29], 5: [2, 4], 11: [2, 4], 6: [7, 9], 12: [7, 9] };
    for (let jd = c.greg2JD(2000, 1, 1); jd < c.greg2JD(2040, 1, 1); jd++) {
        const s = c.jd2sakaBali(jd), w = c.jd2wuku(jd), w7 = c.jd2w7(jd), kl = c.jd2w5(jd) === 5;
        const h = kl && ((w7 === 7 && w === PT[s.sasih][0]) || (w7 === 3 && w === PT[s.sasih][1]));
        if (ada(jd, "prok tawok") !== h) salahPT++;
        if (h) nPT++;
    }
    cek(`prok tawok (buku) tepat pada harinya (${nPT} hari 2000-2039)`, !salahPT && nPT > 0, `(${salahPT})`);
    cek("dewasa buku bertanda sumber", D.filter(d => d.sumber).every(d => /WARIGA|Wariga Siddhi|Suartha|Marayana/.test(d.sumber)));
    // sĕdină: neptu (urip saptawara + pañcawara) sama dengan sĕmut sĕdulur (13) atau kală gotoṅan (14),
    // di luar tiga hari berturut-turutnya; Januari 2021 menurut kalender Marayana
    const URIP7 = [0, 5, 4, 3, 7, 8, 6, 9], URIP5 = [0, 5, 9, 7, 4, 8];
    let salahSedina = 0;
    for (let jd = c.greg2JD(2000, 1, 1); jd < c.greg2JD(2001, 1, 1); jd++) {
        const n = URIP7[c.jd2w7(jd)] + URIP5[c.jd2w5(jd)];
        const s13 = ada(jd, "sĕmut sĕdulur"), s14 = ada(jd, "kală gotoṅan");
        if (ada(jd, "sĕmut sĕdulur sĕdină") !== (n === 13 && !s13) || ada(jd, "kală gotoṅan sĕdină") !== (n === 14 && !s14)) salahSedina++;
        if ((n === 13) !== (s13 || ada(jd, "sĕmut sĕdulur sĕdină")) || (n === 14) !== (s14 || ada(jd, "kală gotoṅan sĕdină"))) salahSedina++;
    }
    const jan = t => c.greg2JD(2021, 1, t);
    cek("sĕmut sĕdulur dan kală gotoṅan sĕdină: neptu 13/14 di luar tiga hari berturut-turut (2000; 11 dan 27 Januari 2021)",
        !salahSedina && ada(jan(11), "sĕmut sĕdulur sĕdină") && ada(jan(27), "kală gotoṅan sĕdină")
        && [22, 23, 24].every(t => ada(jan(t), "sĕmut sĕdulur")) && [29, 30, 31].every(t => ada(jan(t), "kală gotoṅan")), `(${salahSedina})`);
}

// 2d. Aturan dewasa ayu per kegiatan (Suartha)
{
    const A = ambil("ATURAN_SUARTHA"), S = ambil("SYARAT_SUARTHA"), KL = ambil("KELOMPOK_SUARTHA"), BD = ambil("BELUM_DIKETAHUI_SUARTHA");
    const id = new Set(K.flatMap(g => g.items.map(k => k.id))), nama = new Set(D.map(d => d.nama));
    const asingId = A.flatMap(a => a.untuk).filter(x => !id.has(x));
    cek("kegiatan aturan Suartha terdaftar; kegiatan baru disisipkan", !asingId.length && id.has("ngaben") && id.has("menanam_umbi") && id.size === 65,
        `${asingId.join()} (${id.size})`);
    const semua = A.flatMap(a => [...(a.anjuran ?? []), ...(a.hindari ?? []), ...(a.waspada ?? [])]);
    const asing = [...new Set(semua.filter(n => !nama.has(n) && !S[n] && !KL[n] && !BD.includes(n)))];
    cek("semua nama dalam aturan Suartha dikenal (atau tercatat belum diketahui)", !asing.length, asing.join("; "));
    const kosong = Object.keys(KL).filter(k => !KL[k]().length);
    cek("kelompok tidak kosong (semua dewasa geni berisi gĕni rawană dan brahmă)", !kosong.length
        && KL["semua dewasa geni"]().includes("gĕni rawană") && KL["semua dewasa geni"]().includes("brahmă"), kosong.join());
    cek("tidak ada nama yang sekaligus dianjurkan dan dihindari untuk kegiatan yang sama",
        A.every(a => !(a.anjuran ?? []).some(n => (a.hindari ?? []).includes(n))));
    const S2 = ambil("_dewasaSuartha");
    cek("pawiwahan: 25 dari 27 hindari terurai (suduk ragă, suduk rabi belum diketahui)", S2.pawiwahan.hindari.length === 25, `(${S2.pawiwahan.hindari.length})`);

    // penilaian
    let salahWr = 0, nWr = 0, salahKK = 0, salahTampak = 0, nTampak = 0, salahUrug = 0, nUrug = 0;
    for (let jd = c.greg2JD(2024, 1, 1); jd < c.greg2JD(2028, 1, 1); jd++) {
        const nPadi = c.nilaiDewasaBali(jd, "menanam_padi");
        if (c.jd2w7(jd) === 5) { nWr++; if (!nPadi.baik.includes("wraspati")) salahWr++; }
        if (c.jd2w3(jd) === 3 && c.jd2w5(jd) === 5 && !c.nilaiDewasaBali(jd, "bersenggama").larangan.includes("kajĕṅ kliwon")) salahKK++;
        const dw = c.jd2dewasaBali(jd).map(d => d.nama);
        if (dw.includes("kală tampak")) {
            nTampak++;
            // kală tampak (ala-umum di DEWASA_BALI) dianjurkan Suartha untuk menanam umbi
            const n = c.nilaiDewasaBali(jd, "menanam_umbi");
            if (!n.baik.includes("kală tampak") || n.ala.includes("kală tampak")) salahTampak++;
        }
        if (dw.includes("bañu urug")) {
            nUrug++;
            // bañu urug buruk untuk pengairan, tetapi dianjurkan untuk bendungan
            if (!c.nilaiDewasaBali(jd, "bendungan").baik.includes("bañu urug") || !c.nilaiDewasaBali(jd, "pengairan").larangan.includes("bañu urug")) salahUrug++;
        }
    }
    cek("wraspati dianjurkan untuk menanam padi (bobot wewaran)", !salahWr && nWr > 0, `(${salahWr})`);
    cek("kajĕṅ kliwon dihindari untuk bersenggama", !salahKK, `(${salahKK})`);
    cek(`sebutan Suartha mendahului kegunaan umum: kală tampak (${nTampak} hari), bañu urug (${nUrug} hari)`,
        !salahTampak && !salahUrug && nTampak > 0 && nUrug > 0, `(${salahTampak}, ${salahUrug})`);
    // uncal baluṅ (= uncal walung Suartha, untal galuṅ Wariga Siddhi): rĕdité duṅulan sampai budă pahaṅ
    let salahUW = 0;
    for (let jd = c.greg2JD(2026, 1, 1); jd < c.greg2JD(2027, 1, 1); jd++) {
        const w = c.jd2wuku(jd), w7 = c.jd2w7(jd);
        const h = (w >= 11 && w <= 15) || (w === 16 && w7 <= 4);
        const dw = c.jd2dewasaBali(jd).map(d => d.nama);
        if (dw.includes("uncal baluṅ") !== h || dw.includes("untal galuṅ")) salahUW++;
        if (c.nilaiDewasaBali(jd, "pawiwahan").larangan.includes("uncal baluṅ") !== h) salahUW++;
        if (c.nilaiDewasaBali(jd, "ngaben").larangan.includes("uncal baluṅ") !== h) salahUW++;
    }
    // dewasa wuku Suartha
    const W = { "basah gĕdé": [1, 9, 20, 21, 26, 27, 30], "basah cĕnik": [2, 4, 5, 6, 7, 8, 13, 14, 15, 19, 25],
                "éhĕp": [1, 4, 9, 20, 26, 27, 30], "wuku kală pati": [5, 11, 23, 28, 29],
                "wuku lanus": [3, 10, 11, 12, 16, 17, 18, 22, 23, 24, 28, 29] };
    let salahW = 0;
    for (let jd = c.greg2JD(2026, 1, 1); jd < c.greg2JD(2026, 1, 1) + 210; jd++) {
        const dw = c.jd2dewasaBali(jd).map(d => d.nama);
        for (const [n, w] of Object.entries(W)) if (dw.includes(n) !== w.includes(c.jd2wuku(jd))) salahW++;
    }
    cek("basah gĕdé, basah cĕnik, éhĕp, wuku kală pati, wuku lanus (dengan pahaṅ) menurut wuku", !salahW, `(${salahW})`);
    const LW = ambil("daftar_lintangWukuBali");
    cek("lintang wuku 30 nama", LW.length === 31 && LW[1] === "eraṅ-eraṅ" && LW[30] === "bade");
    cek("uncal baluṅ (satu dewasa dengan untal galuṅ dan uncal walung) menggugurkan pawiwahan dan ngaben dari rĕdité duṅulan sampai budă pahaṅ",
        !salahUW, `(${salahUW})`);
    // iṅkĕl mină: wuku, jĕjĕpan mină, atau iṅkĕl dină mină; kală tigă duṅulan; ṅunaratri 14/15
    let salahIM = 0, nKT = 0, salahKT = 0, nNR = 0, salahNR = 0;
    for (let jd = c.greg2JD(2020, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const jj = c.jd2jejepan(jd), h = c.jd2ingkel(jd) === 3 || jj === 1 || jj === 3;
        if (c.nilaiDewasaBali(jd, "pelihara_ikan").larangan.includes("iṅkĕl mină") !== h) salahIM++;
        const kt = c.jd2wuku(jd) === 11 && c.jd2w7(jd) <= 3;
        if (kt) nKT++;
        if (c.nilaiDewasaBali(jd, "alat_tangkap_ikan").baik.includes("kală tigă duṅulan") !== kt) salahKT++;
        const s = c.jd2sakaBali(jd), nr = s.tanggalNgunaratri > 0 && (s.tanggalSasih === 14 || s.tanggalSasih === 15);
        if (nr) nNR++;
        if (c.nilaiDewasaBali(jd, "pondasi").larangan.includes("sasih anglawéan / matĕras bută") !== nr) salahNR++;
    }
    cek("iṅkĕl mină dari wuku, jĕjĕpan, dan iṅkĕl dină", !salahIM, `(${salahIM})`);
    cek(`kală tigă duṅulan = rĕdité-aṅgară duṅulan (${nKT} hari)`, !salahKT && nKT > 0, `(${salahKT})`);
    cek(`sasih anglawéan = ṅunaratri 14/15 dan 15/1 (${nNR} hari 2020-2029)`, !salahNR && nNR > 0, `(${salahNR})`);
    const hari = c.cariDewasaAyu("pawiwahan", c.greg2JD(2027, 1, 1), c.greg2JD(2027, 12, 31));
    cek(`cariDewasaAyu pawiwahan 2027: ${hari.length} hari, semuanya pĕnaṅgal`, hari.length > 0
        && hari.every(h => !c.nilaiDewasaBali(h.jd, "pawiwahan").larangan.length && !c._dewasaUnsur(h.jd).pangelong));
}

// 2c. Wariga Krimping
{
    const WK = ambil("_WARIGA_KRIMPING"), R = ambil("daftar_rasiHarianBali");
    cek("wariga krimpiṅ: 210 hari, rasi 1-12", WK.length === 210 && WK.every(([, r]) => r >= 1 && r <= 12) && R.length === 13);
    // ngunya dina: sintă rĕdité..saniscară = budă, aṅgară, saniscară, wraspati, rĕdité, sukră, somă; landĕp rĕdité = sukră
    const harap = [4, 3, 7, 5, 1, 6, 2, 6], ok = harap.every((n, i) => c.np2ngunyaDina(i + 1) === n) && c.np2ngunyaDina(210) === c.np2ngunyaDina(2);
    cek("ngunya dina berputar 8 hari menurut nomor pawukon", ok);
    const jd = c.greg2JD(2026, 1, 1); let j = jd; while (c.jd2np(j) !== 1) j++;
    const w = c.jd2warigaKrimping(j);
    cek("rĕdité sintă: ratu mĕndĕm raré, rasi kumbă, mrĕtă punjă", w.ratu === "mĕndĕm raré" && R[w.rasi] === "kumbă" && w.dewasa.includes("mrĕtă punjă"));
    const namaProgram = new Set(D.map(d => d.nama));
    const semua = WK.flatMap(([ratu, , dw]) => [ratu, ...dw]).filter(Boolean);
    cek("nama wariga krimpiṅ huruf kecil, tidak mengulang dewasa program", semua.every(n => n === n.toLowerCase() && !/\s{2}/.test(n)) && !WK.some(([, , dw]) => dw.some(n => namaProgram.has(n))));
}

// 2d. Tiŧi, urip taṅgal, nama hari menurut taṅgal
{
    const P = ambil("daftar_tithiPenanggalBali"), G = ambil("daftar_tithiPangelongBali"), U = ambil("urip_tanggalBali"), H = ambil("daftar_hariTanggalBali");
    cek("daftar tiŧi, urip, dan nama hari lengkap", P.length === 16 && G.length === 16 && U.length === 16 && H.length === 31);
    const URIP = { 1: 5, 5: 5, 13: 5, 6: 8, 14: 8, 7: 9, 15: 9, 8: 3, 9: 7, 2: 1, 10: 1, 3: 4, 11: 4, 4: 6, 12: 6 };
    cek("urip taṅgal", Object.entries(URIP).every(([t, u]) => U[t] === u));
    const t1 = c.tanggalParo2tithi({ paro: 1, tanggal: 1 }), t30 = c.tanggalParo2tithi({ paro: 2, tanggal: 15 });
    cek("pĕnaṅgal 1 = pratipadă₅ hari kuda, paṅĕloṅ 15 = pañcădašăƀujă hari lidi",
        t1.nama === "pratipadă" && t1.urip === 5 && H[t1.hari] === "kuda" && t30.nama === "pañcădašăƀujă" && H[t30.hari] === "lidi");
    let salah = 0, ngun = 0;
    for (let jd = c.greg2JD(2020, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const s = c.jd2sakaBali(jd), tp = c.sakaBali2tanggalParo(s);
        if (tp.length !== (s.tanggalNgunaratri ? 2 : 1)) salah++;
        if (tp.length === 2) {
            ngun++;
            // taṅgal kedua ṅunaratri: 15 → 1 berpindah paro, selain itu paro sama dan taṅgal berurutan
            if (tp[0].tanggal === 15 ? !(tp[1].tanggal === 1 && tp[1].paro !== tp[0].paro) : !(tp[1].paro === tp[0].paro && tp[1].tanggal === tp[0].tanggal + 1)) salah++;
        }
        if (tp[0].paro !== ((s.keteranganTanggal === 2 || s.keteranganTanggal === 4) ? 2 : 1)) salah++;
    }
    cek(`taṅgal dan paro tiap hari, termasuk ${ngun} hari ṅunaratri 2020-2029`, !salah && ngun > 0, `(${salah})`);
}

// 2e. Tahun dan bulan wuku
{
    const tw = (y, m, d) => c.jd2tahunWukuBali(c.greg2JD(y, m, d));
    const sama = (x, t, b, h) => x.tahun === t && x.bulan === b && x.hari === h;
    cek("tahun wuku Chatterjee: Februari 1997 = 4433, September 1997 = 4434",
        sama(tw(1997, 2, 15), 4433, 6, 21) && sama(tw(1997, 9, 27), 4433, 12, 35) && sama(tw(1997, 9, 28), 4434, 1, 1));
    cek("awal hitungan: Rĕdité Laṅkir sebelum awal Kaliyuga (Sukra Pahaṅ)",
        c.jd2np(588439.5) === 85 && c.jd2np(588465.5) === 111 && c.jd2tahunWukuBali(588465.5).tahun === 0);
    const B = ambil("daftar_bulanWukuBali"), WK = ambil("daftar_wukuBali");
    let salah = 0;
    for (let jd = c.greg2JD(2000, 1, 1); jd < c.greg2JD(2030, 1, 1); jd++) {
        const t = c.jd2tahunWukuBali(jd);
        if (t.hari === 1 && c.jd2w7(jd) !== 1) salah++;
        if (t.hari === 35 && !(c.jd2w7(jd) === 7 && c.jd2w5(jd) === 5 && B[t.bulan] === "tumpĕk " + WK[c.jd2wuku(jd)])) salah++;
        if (c.jd2awalBulanWukuBali(jd) !== jd - t.hari + 1) salah++;
    }
    cek("bulan wuku mulai Rĕdité dan berakhir pada tumpĕk yang menamainya", !salah && B.length === 13, `(${salah})`);
}

// 2f. Saṅkĕr dan bagian pengalihan
{
    const p = (y, m, d) => JSON.stringify(c.jd2pengalihanBali(c.greg2JD(y, m, d)));
    cek("éka suṅsaṅ: 17/9/2024 bagian 1 (14/15), 9/6/2026 bagian 2 (9/10), 27/12/2022 bagian 3 (4/5)",
        p(2024, 9, 17) === '{"sangker":1,"bagian":1}' && p(2026, 6, 9) === '{"sangker":1,"bagian":2}' && p(2022, 12, 27) === '{"sangker":1,"bagian":3}');
    let salah = 0, n = 0, lalu = null;
    for (let jd = c.greg2JD(1975, 1, 1); jd < c.greg2JD(2040, 1, 1); jd++) {
        const x = c.jd2pengalihanBali(jd);
        if (!x) continue;
        n++;
        if (!x.bagian || c.jd2wuku(jd) !== ((10 + 9 * (x.sangker - 1) - 1) % 30) + 1) salah++;
        // saṅkĕr maju satu tiap ṅunaratri; bagian maju sesudah daša
        if (lalu && jd - lalu.jd === 63) {
            const harapS = lalu.sangker % 10 + 1, harapB = lalu.sangker === 10 ? lalu.bagian % 3 + 1 : lalu.bagian;
            if (x.sangker !== harapS || x.bagian !== harapB) salah++;
        }
        lalu = { jd, ...x };
    }
    cek(`saṅkĕr dan bagian berurutan untuk ${n} ṅunaratri 1975-2039`, !salah && n > 300, `(${salah})`);
}

// 3. Pemilihan dewasa ayu
{
    const a = c.greg2JD(2026, 1, 1), b = c.greg2JD(2026, 12, 31);
    let salah = 0, jumlah = 0;
    for (const g of K) for (const k of g.items) {
        const hari = c.cariDewasaAyu(k.id, a, b);
        jumlah += hari.length;
        for (let i = 0; i < hari.length; i++) {
            const n = c.nilaiDewasaBali(hari[i].jd, k.id);
            if (n.larangan.length || n.skor < 2 || (i && hari[i].skor > hari[i - 1].skor)) salah++;
        }
    }
    cek(`hari baik tanpa larangan, skor ≥ 2, terurut (${jumlah} hari-kegiatan dalam 2026)`, !salah && jumlah > 0, `(${salah})`);
    const padi = c.cariDewasaAyu("menanam_padi", a, b), umum = c.cariDewasaAyu("menanam", a, b);
    cek("kegiatan berinduk ikut dinilai dengan dewasa induknya (menanam → menanam padi)",
        padi.some(h => h.umum.length) && umum.length > 0);
}

// 4. Koreksi menurut kalender (primbon/dewasa-bali-kalender.js)
{
    const KD = ambil("KOREKSI_DEWASA_BALI"), KS = ambil("KOREKSI_SUARTHA"), A = ambil("ATURAN_SUARTHA");
    const nama = new Set(D.map(d => d.nama)), id = new Set(K.flatMap(g => g.items.map(k => k.id)));
    const salah = [];
    for (const k of KD) {
        if (!nama.has(k.nama)) salah.push(k.nama);
        for (const f of ["tambahBaik", "tambahBuruk", "hapusBaik", "hapusBuruk"]) for (const i of k[f] || []) if (!id.has(i)) salah.push(`${k.nama}: ${i}`);
    }
    cek(`koreksi merujuk dewasa dan kegiatan yang ada (${KD.length} dewasa)`, !salah.length, salah.join("; "));
    const d = n => D.find(x => x.nama === n);
    const disebut = (untuk, jenis, n) => A.some(a => a.untuk.includes(untuk) && (a[jenis] || []).includes(n));
    cek("koreksi Suartha terhapus dari aturannya",
        KS.every(k => !disebut(k.untuk, k.hapus, k.nama)) && disebut("menanam_padi", "anjuran", "wraspati") && disebut("menanam_palawija", "anjuran", "wraspati"));
    cek("kală baṅkuṅ buruk untuk ternak (bukan anjuran Suartha)",
        d("kală baṅkuṅ, kală naṅguṅ").buruk.includes("ternak") && !disebut("ternak", "anjuran", "kală baṅkuṅ, kală naṅguṅ"));
    cek("kală jĕṅkiṅ tidak lagi dihindari untuk berlatih tari", !disebut("berlatih_tari", "hindari", "kală jĕṅkiṅ"));
    cek("basah gĕdé dan éhĕp buruk untuk menanam", d("basah gĕdé").buruk.includes("menanam") && !d("basah gĕdé").baik.includes("menanam_padi")
        && d("éhĕp").buruk.includes("menanam"));
    const gt = d("kală gumaraṅ turun");
    cek("kală gumaraṅ turun: larangan menanam dipersempit ke padi/pembibitan", !gt.buruk.includes("menanam") && gt.buruk.includes("menanam_padi"));
    cek("larangan umum dengan pengecualian baik (kală grahă: umum -1, baik membangun)",
        d("kală grahă").umum === -1 && d("kală grahă").baik.includes("membangun_rumah") && d("kală grahă").sifat === "campur");
    cek("taliwaṅké tidak lagi baik untuk membangun rumah", d("taliwaṅké").buruk.includes("membangun_rumah") && !d("taliwaṅké").baik.includes("membangun_rumah"));
}

console.log(gagal === 0 ? "\nSemua uji lulus." : `\n${gagal} uji gagal.`);
process.exit(gagal === 0 ? 0 : 1);