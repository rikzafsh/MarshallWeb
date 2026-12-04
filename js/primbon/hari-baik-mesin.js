// =============================================================================
// primbon/hari-baik-mesin.js - mesin penilaian hari baik (metode SAW)
// Butuh: primbon/hari-baik-aturan.js (FAKTOR, ATURAN_KEGUNAAN)
// =============================================================================

// ============================================================================
// PENCARIAN HARI BAIK DENGAN METODE SAW
// Data aturan: FAKTOR dan ATURAN_KEGUNAAN di hari-baik-aturan.js (format dijelaskan di sana).
// ============================================================================

// Cara menormalkan poin menjadi skor 0..1 (0,5 = netral). P = potensi poin positif
// terbesar (semua kriteria positif terpenuhi sekaligus), N = potensi poin negatif
// terbesar. Penjelasan lengkap: docs/hari-baik.md.
//
// "terpisah" : poin > 0 -> skor = 0,5 + poin / (2 × P)
//              poin < 0 -> skor = 0,5 + poin / (2 × N)
//              Larangan menurunkan skor hari yang terkena, tetapi tidak mengecilkan
//              skor hari yang bersih. Skor 0,6 = meraih 20% potensi poin baik.
// "dinamis"  : skor = 0,5 + poin / (2 × max(P, N)). Menambah kriteria larangan ikut
//              menurunkan skor semua hari (dipakai sampai Desember 2026).
// "lama"     : skor = (poin + 4×Σbobot) / (8×Σbobot), dipotong ke 0..1.
const NORMALISASI_SAW = "terpisah";

const _saw_cacheFaktor = new Map();   // jd -> { namaFaktor: nilai }
const _saw_cacheAturan = {};          // kegunaan -> aturan yang sudah divalidasi, atau null
const _saw_peringatan = new Set();

function _saw_lapor(kunci, tingkat, pesan) {
    if (_saw_peringatan.has(kunci)) return;
    _saw_peringatan.add(kunci);
    console[tingkat](pesan);
}

// Nilai satu faktor pada satu hari. Dihitung sekali per (hari, faktor) lalu dipakai
// bersama oleh semua kegunaan. Faktor kalender hanya bergantung pada JD.
function _saw_nilaiFaktor(jd, nama) {
    let hari = _saw_cacheFaktor.get(jd);
    if (!hari) {
        if (_saw_cacheFaktor.size >= 4000) _saw_cacheFaktor.clear();
        hari = {};
        _saw_cacheFaktor.set(jd, hari);
    }
    if (!(nama in hari)) {
        const v = FAKTOR[nama](jd);
        hari[nama] = typeof v === "boolean" ? (v ? 1 : 0) : v;
    }
    return hari[nama];
}

function bersihkanCacheFaktor() {
    _saw_cacheFaktor.clear();
}

// Kriteria warisan: semua nilai negatif dari induk, induk dari induk, dst.
// Indeks yang sudah ditentukan oleh anak sendiri (atau leluhur yang lebih dekat)
// tidak diwariskan lagi. Bobotnya BOBOT_WARISAN.
function _saw_warisanNegatif(kegunaan, kriteriaSendiri) {
    const sudah = new Set();   // "faktor|indeks" yang sudah ditentukan
    const tandai = k => {
        const tabel = typeof k.nilai === "number" ? { 1: k.nilai } : (k.nilai || {});
        for (const idx of Object.keys(tabel)) sudah.add(`${k.f}|${idx}`);
    };
    kriteriaSendiri.forEach(tandai);

    const hasil = [];
    const dilihat = new Set([kegunaan]);
    let induk = ATURAN_KEGUNAAN[kegunaan]?.induk;
    while (induk) {
        if (dilihat.has(induk)) {
            _saw_lapor("siklus:" + kegunaan, "error", `[SAW] "${kegunaan}": rantai induk berputar di "${induk}".`);
            break;
        }
        dilihat.add(induk);
        const aturanInduk = ATURAN_KEGUNAAN[induk];
        if (!aturanInduk) {
            _saw_lapor("induk:" + kegunaan, "error", `[SAW] "${kegunaan}": induk "${induk}" tidak ada di ATURAN_KEGUNAAN.`);
            break;
        }
        const baru = [];
        for (const k of aturanInduk.kriteria || []) {
            const tabel = typeof k.nilai === "number" ? { 1: k.nilai } : (k.nilai || {});
            const negatif = Object.fromEntries(Object.entries(tabel)
                .filter(([idx, v]) => v < 0 && !sudah.has(`${k.f}|${idx}`)));
            if (Object.keys(negatif).length === 0) continue;
            baru.push({
                f: k.f,
                bobot: BOBOT_WARISAN,
                nilai: typeof k.nilai === "number" ? k.nilai : negatif,
                ket: `${k.ket || k.f} (warisan ${induk})`,
            });
        }
        baru.forEach(tandai);
        hasil.push(...baru);
        induk = aturanInduk.induk;
    }
    return hasil;
}

// Memeriksa satu kegunaan dan menyiapkan bentuk siap-hitung.
// Mengembalikan null (dan melapor sekali di console) bila ada kesalahan yang membuat
// hasil tidak bisa dipercaya.
function _saw_siapkan(kegunaan) {
    if (kegunaan in _saw_cacheAturan) return _saw_cacheAturan[kegunaan];

    const sumber = ATURAN_KEGUNAAN[kegunaan];
    if (!sumber) {
        _saw_lapor("tidak-ada:" + kegunaan, "warn",
            `[SAW] Kegunaan "${kegunaan}" belum terdaftar di ATURAN_KEGUNAAN; tidak ada hasil.`);
        return (_saw_cacheAturan[kegunaan] = null);
    }
    const sendiri = Array.isArray(sumber.kriteria) ? sumber.kriteria : [];
    const semua = [...sendiri, ..._saw_warisanNegatif(kegunaan, sendiri)];
    if (semua.length === 0) {
        _saw_lapor("kosong:" + kegunaan, "error",
            `[SAW] "${kegunaan}": tidak punya kriteria sendiri maupun warisan induk.`);
        return (_saw_cacheAturan[kegunaan] = null);
    }

    const masalah = [];
    const kriteria = semua.map((k, i) => {
        const no = i + 1;
        if (typeof k.f !== "string" || typeof FAKTOR[k.f] !== "function")
            masalah.push(`kriteria ke-${no}: faktor '${k.f}' tidak ada di FAKTOR`);
        if (typeof k.bobot !== "number" || !Number.isFinite(k.bobot))
            masalah.push(`kriteria ke-${no} (${k.f}): bobot belum diisi atau bukan angka`);

        // nilai skalar = nilai saat faktor bernilai 1 (faktor ya/tidak)
        const tabel = typeof k.nilai === "number" ? { 1: k.nilai } : (k.nilai || {});
        for (const [idx, v] of Object.entries(tabel)) {
            if (!Number.isInteger(Number(idx)) || typeof v !== "number" || !Number.isFinite(v))
                masalah.push(`kriteria ke-${no} (${k.f}): nilai '${idx}: ${v}' tidak valid`);
        }
        if (k.bobot === 0 && Object.values(tabel).some(v => v !== 0))
            _saw_lapor(`bobot0:${kegunaan}:${no}`, "warn",
                `[SAW] "${kegunaan}" kriteria ke-${no} (${k.f}) berbobot 0, jadi tidak berpengaruh. Periksa apakah bobotnya belum diisi.`);
        return { f: k.f, bobot: k.bobot, tabel, ket: k.ket || "", larangan: !!k.larangan };
    });

    if (masalah.length) {
        _saw_lapor("salah:" + kegunaan, "error",
            `[SAW] "${kegunaan}" tidak dipakai karena data aturan bermasalah:\n  - ` + masalah.join("\n  - "));
        return (_saw_cacheAturan[kegunaan] = null);
    }

    let positif = 0, negatif = 0, totalBobot = 0;
    for (const k of kriteria) {
        const nilai = Object.values(k.tabel);
        positif += k.bobot * Math.max(0, ...nilai);
        negatif += k.bobot * Math.max(0, ...nilai.map(v => -v));
        totalBobot += k.bobot;
    }
    return (_saw_cacheAturan[kegunaan] = {
        kriteria,
        potensiPositif: positif,
        potensiNegatif: negatif,
        batasDinamis: Math.max(positif, negatif),
        poinMaksimalLama: 4 * totalBobot
    });
}

/**
 * @param {string} kegunaan     kunci di ATURAN_KEGUNAAN
 * @param {number} JD_awal
 * @param {number} JD_akhir
 * @param {number} batas_nilai  ambang skor minimal (0..1)
 * @returns {Array} [jd, skor, peringkat, rincian]
 *   rincian = daftar [nomorKriteria, nilai, bobot, poin, faktor, ket] untuk kriteria yang
 *   bernilai ≠ 0 pada hari itu. Elemen ke-4 dan seterusnya bersifat tambahan; kode yang
 *   hanya memakai 3 elemen pertama tetap berjalan.
 */
function cariHariBaik_SAW(kegunaan, JD_awal, JD_akhir, batas_nilai) {
    const aturan = _saw_siapkan(kegunaan);
    if (!aturan) return [];

    const totalHari = Math.abs(JD_akhir - JD_awal) + 1;
    const hasil_SAW = [];

    for (let i = 0; i < totalHari; i++) {
        const jd_sekarang = JD_awal + i;

        let total_poin = 0;
        let terlarang = false;
        const rincian = [];

        for (let n = 0; n < aturan.kriteria.length; n++) {
            const k = aturan.kriteria[n];
            const nilai = k.tabel[_saw_nilaiFaktor(jd_sekarang, k.f)] ?? 0;   // tidak ada aturan = 0
            if (nilai === 0) continue;

            if (k.larangan && nilai < 0) { terlarang = true; break; }

            const poin = nilai * k.bobot;
            total_poin += poin;
            rincian.push([n + 1, nilai, k.bobot, poin, k.f, k.ket]);
        }
        if (terlarang) continue;

        let nilai_akhir;
        if (NORMALISASI_SAW === "lama") {
            nilai_akhir = aturan.poinMaksimalLama > 0
                ? (total_poin + aturan.poinMaksimalLama) / (2 * aturan.poinMaksimalLama)
                : 0.5;
        } else if (NORMALISASI_SAW === "terpisah") {
            const pembagi = total_poin >= 0 ? aturan.potensiPositif : aturan.potensiNegatif;
            nilai_akhir = pembagi > 0 ? 0.5 + total_poin / (2 * pembagi) : 0.5;
        } else {
            nilai_akhir = aturan.batasDinamis > 0
                ? 0.5 + total_poin / (2 * aturan.batasDinamis)
                : 0.5;   // semua nilai 0: tidak ada informasi
        }
        nilai_akhir = Math.max(0, Math.min(1, nilai_akhir));

        if (nilai_akhir >= batas_nilai) {
            hasil_SAW.push({
                jd: jd_sekarang,
                total: parseFloat(nilai_akhir.toFixed(3)),
                rincian
            });
        }
    }

    hasil_SAW.sort((a, b) => b.total - a.total);

    return hasil_SAW.map((item, index) => [item.jd, item.total, index + 1, item.rincian]);
}
