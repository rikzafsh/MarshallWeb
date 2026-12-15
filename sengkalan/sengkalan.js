"use strict";

// =============================================================================
// sengkalan/sengkalan.js - logika pembuat dan pembaca sengkalan (tanpa DOM)
//
// Data: DATA_SENGKALAN (data-sengkalan.js, dibuat oleh alat/bangun-data.js dari
// berkas di sumber/): kata dasar bernilai, kata berimbuhan, korpus sengkalan
// bertahun, dan pola kalimat.
//
// Alur
//   bangunKamus(data)        indeks bentuk kata -> calon watak beserta skornya.
//                            Bentuk kata diambil dari kata dasar, semua bentuk
//                            berimbuhan yang bisa dibuat pola (dibangkitkan dengan
//                            terapkanImbuhan), daftar kata berimbuhan, dan kata
//                            yang muncul di korpus (skor terbesar, per kemunculan).
//   bacaSengkalan(kalimat)   tiap kata -> calon watak; semua gabungan calon menjadi
//                            kemungkinan angka tahun, diurutkan menurut peluang.
//   buatSengkalan(tahun)     pilih pola yang bisa diisi, isi tiap slot dengan kata
//                            dasar acak berwatak digit itu, beri imbuhan, lalu baca
//                            ulang; hasil yang terbaca kembali sebagai tahun itu
//                            didahulukan.
//
// Angka tahun dibaca dari belakang: kata pertama = satuan.
// =============================================================================

// Kata tanpa nilai (kata hubung, kata depan murni)
const KATA_TANPA_NILAI = new Set([
    "iṅ", "kaṅ", "lan", "ya", "iku", "punika", "riṅ", "i", "mriṅ", "saka", "sakiṅ", "kaliyan",
].map(k => kunciKata(k)));

const KELAS_SLOT = new Set(["N", "V", "ADJ", "NUM", "P", "PRON"]);
const AWALAN = new Set(["aṅ", "paṅ", "ka", "sa", "ma"]);
const SISIPAN = new Set(["-in-", "-um-"]);
const AKHIRAN = new Set(["niṅ", "iṅ", "èṅ", "akĕn", "an", "i", "é", "ṅ"]);

const BOBOT = { dasar: 1, turunan: 1, berimbuhan: 2, korpus: 3 };

// ----------------------------------------------------------------------------
// Ejaan
// ----------------------------------------------------------------------------

// Kunci pencarian: huruf kecil, ejaan Latin biasa disamakan dengan ejaan proyek
// (ng -> ṅ, ny -> ñ, dh -> ḍ, th -> ṭ), lalu tanda diakritik vokal dan huruf
// retrofleks dilebur (å = a, é = è = ĕ = e, ḍ = d, …), tanda ulang dibuang.
function kunciKata(kata) {
    return kata.normalize("NFC").toLowerCase()
        .replace(/[⹝\-'’]/g, "")
        .replace(/ŋ/g, "ṅ").replace(/ng/g, "ṅ").replace(/ny/g, "ñ").replace(/dh/g, "ḍ").replace(/th/g, "ṭ")
        .replace(/[åâā]/g, "a").replace(/[éèêĕë]/g, "e").replace(/[òô]/g, "o")
        .replace(/ḍ/g, "d").replace(/ṭ/g, "t").replace(/ṣ/g, "s").replace(/ṇ/g, "n").replace(/ṛ|r̥/g, "r");
}

const _VOKAL_AWAL = /^[aiueoåéèĕò]/;
const _VOKAL_AKHIR = /[aiueoåéèĕò]$/;

// Vokal å berubah menjadi a bila kata mendapat akhiran (suku kata menjadi terbuka/bertambah)
const _bukaA = kata => kata.replace(/å/g, "a");

// ----------------------------------------------------------------------------
// Pola
// ----------------------------------------------------------------------------

// Satu token pola: "aṅ+V+akĕn", "-in-+N+an", "NUM+ṅ", atau kata biasa ("iṅ").
//   -> { kelas, awalan[], sisipan, akhiran[] } atau { literal }
function uraiToken(token) {
    const bagian = token.replace(/^\[um\]/, "-um-+").split("+");
    const iKelas = bagian.findIndex(b => /^[A-Z]+$/.test(b));
    if (iKelas < 0) return { literal: token };
    const hasil = { kelas: bagian[iKelas], awalan: [], sisipan: null, akhiran: [] };
    for (const b of bagian.slice(0, iKelas)) {
        if (SISIPAN.has(b)) hasil.sisipan = b;
        else if (b === "in") hasil.sisipan = "-in-";          // anotasi korpus lama
        else if (b === "rin" || b === "sin") hasil.sisipan = "-in-";
        else if (AWALAN.has(b)) hasil.awalan.push(b);
        else hasil.tidakDikenal = b;
    }
    for (const b of bagian.slice(iKelas + 1)) {
        if (AKHIRAN.has(b)) hasil.akhiran.push(b);
        else hasil.tidakDikenal = b;
    }
    return hasil;
}

function uraiPola(pola) {
    return pola.trim().split(/\s+/).map(uraiToken);
}

function jumlahSlot(token) {
    return token.filter(t => !t.literal).length;
}

// ----------------------------------------------------------------------------
// Imbuhan
// ----------------------------------------------------------------------------

// Awalan nasal (aṅ-/paṅ-): awal = "a" atau "pa"
function imbuhNasal(awal, kata) {
    const h = kata.charAt(0), sisa = kata.slice(1);
    let hasil;
    if (h === "k") hasil = "ṅ" + sisa;
    else if (h === "t" || h === "ṭ") hasil = "n" + sisa;
    else if (h === "s" || h === "c") hasil = "ñ" + sisa;
    else if (h === "p" || h === "w") hasil = "m" + sisa;
    else if (h === "b") hasil = "m" + kata;
    else if (h === "d" || h === "ḍ") hasil = "n" + kata;
    else if (h === "j") hasil = "ñ" + kata;
    else if (h === "h") hasil = "ṅ" + sisa;
    else if ("mnñṅ".includes(h)) hasil = kata;               // sudah nasal
    else hasil = "ṅ" + kata;                                  // g, vokal, r, l, y
    return awal + hasil;
}

function imbuhSisipan(kata, sisipan) {
    const s = sisipan.replace(/-/g, "");
    return _VOKAL_AWAL.test(kata) ? s + kata : kata.charAt(0) + s + kata.slice(1);
}

function imbuhAkhiran(kata, akhiran) {
    const vokal = _VOKAL_AKHIR.test(kata);
    const dasar = _bukaA(kata);
    const akhir = dasar.slice(-1), tanpaAkhir = dasar.slice(0, -1);
    switch (akhiran) {
        case "niṅ":
        case "iṅ":  return dasar + (vokal ? "niṅ" : "iṅ");
        case "èṅ":  return akhir === "a" ? tanpaAkhir + "èṅ" : dasar + (vokal ? "nèṅ" : "èṅ");
        case "akĕn":
            if (akhir === "i") return tanpaAkhir + "èkakĕn";
            if (akhir === "a") return dasar + "kĕn";
            return dasar + (vokal ? "nakĕn" : "akĕn");
        case "an":
            if (akhir === "a") return dasar + "n";
            if (akhir === "i") return tanpaAkhir + "èn";
            if (akhir === "u") return tanpaAkhir + "on";
            return dasar + (vokal ? "nan" : "an");
        case "i":   return dasar + (vokal ? "ni" : "i");
        case "é":   return dasar + (vokal ? "né" : "é");
        case "ṅ":   return dasar + (vokal ? "ṅ" : "iṅ");
    }
    return kata;
}

// Bentuk berimbuhan dari kata dasar menurut satu token pola (atau uraiannya)
function terapkanImbuhan(kata, token) {
    const t = typeof token === "string" ? uraiToken(token) : token;
    if (t.literal) return t.literal;
    let hasil = kata;
    if (t.sisipan) hasil = imbuhSisipan(hasil, t.sisipan);
    for (const a of t.awalan) {
        if (a === "aṅ") hasil = imbuhNasal("a", hasil);
        else if (a === "paṅ") hasil = imbuhNasal("pa", hasil);
        else hasil = a + hasil;
    }
    for (const a of t.akhiran) hasil = imbuhAkhiran(hasil, a);
    return hasil;
}

// ----------------------------------------------------------------------------
// Kamus
// ----------------------------------------------------------------------------

// Kata bernilai sebuah kalimat korpus dipasangkan dengan digit tahunnya (dibalik,
// diberi nol bila katanya lebih banyak). null bila jumlah kata kurang dari digit.
function pasanganKorpus(baris) {
    const kata = baris.kalimat.split(/\s+/).filter(k => !KATA_TANPA_NILAI.has(kunciKata(k)));
    const digit = [...String(baris.tahun)].reverse();
    if (kata.length < digit.length) return null;
    while (digit.length < kata.length) digit.push("0");
    return kata.map((k, i) => ({ kata: k, watak: Number(digit[i]) }));
}

// Indeks: kunci -> Map(watak -> { skor, contoh: {bentuk, dasar, sumber} })
function bangunKamus(data, { korpus = data.korpus } = {}) {
    const indeks = new Map();
    const tambah = (bentuk, watak, sumber, dasar, bobot = BOBOT[sumber]) => {
        const k = kunciKata(bentuk);
        if (!indeks.has(k)) indeks.set(k, new Map());
        const m = indeks.get(k);
        const e = m.get(watak);
        if (!e) m.set(watak, { skor: bobot, contoh: { bentuk, dasar, sumber } });
        else {
            e.skor += bobot;
            if (BOBOT[sumber] > BOBOT[e.contoh.sumber]) e.contoh = { bentuk, dasar, sumber };
        }
    };

    // bentuk imbuhan yang dipakai pola (tanpa kelasnya)
    const templat = new Map();
    for (const p of data.pola) for (const t of uraiPola(p)) {
        if (t.literal || t.tidakDikenal) continue;
        const kunci = `${t.awalan.join()}|${t.sisipan}|${t.akhiran.join()}`;
        if (kunci !== "||") templat.set(kunci, t);
    }

    const turunan = new Set();
    for (const d of data.dasar) {
        for (const w of d.watak) tambah(d.kata, w, "dasar", d.kata);
        for (const t of templat.values()) {
            const bentuk = terapkanImbuhan(d.kata, t);
            for (const w of d.watak) {
                const id = `${kunciKata(bentuk)}|${w}`;
                if (turunan.has(id) || bentuk === d.kata) continue;
                turunan.add(id);
                tambah(bentuk, w, "turunan", d.kata);
            }
        }
    }
    for (const b of data.bentuk) for (const w of b.watak) tambah(b.kata, w, "berimbuhan", b.imbuhan);
    for (const baris of korpus) {
        const pasangan = pasanganKorpus(baris);
        if (pasangan) for (const p of pasangan) tambah(p.kata, p.watak, "korpus", null);
    }

    // kunci kata dasar, untuk tebakan bila bentuknya tidak dikenal
    const indeksDasar = new Map();
    for (const d of data.dasar) {
        const k = kunciKata(d.kata);
        if (!indeksDasar.has(k)) indeksDasar.set(k, []);
        indeksDasar.get(k).push(d);
    }

    const perWatak = Array.from({ length: 10 }, () => ({}));
    for (const d of data.dasar) for (const w of d.watak) (perWatak[w][d.kelas] ??= []).push(d);

    return { data, indeks, indeksDasar, perWatak };
}

// ----------------------------------------------------------------------------
// Pembaca
// ----------------------------------------------------------------------------

// Bentuk dasar yang mungkin dari kata tak dikenal: lucuti akhiran, awalan, sisipan,
// dan kembalikan nasal. Hanya kunci (ejaan dilebur).
function _calonDasar(k) {
    const hasil = new Set();
    const akhiran = [k];
    for (const [pola, ganti] of [[/niṅ$/, ""], [/iṅ$/, ""], [/eṅ$/, "a"], [/ekaken$/, "i"], [/aken$/, ""],
                                 [/kaken$/, ""], [/an$/, ""], [/en$/, "i"], [/on$/, "u"], [/ni$/, ""], [/i$/, ""],
                                 [/ne$/, ""], [/e$/, ""], [/ṅ$/, ""]]) {
        if (pola.test(k)) akhiran.push(k.replace(pola, ganti));
    }
    for (const a of akhiran) {
        hasil.add(a);
        for (const p of ["ka", "sa", "ma"]) if (a.startsWith(p)) hasil.add(a.slice(p.length));
        const sisip = a.match(/^([^aiueo])(in|um)(.+)$/);
        if (sisip) hasil.add(sisip[1] + sisip[3]);
        if (/^(in|um)/.test(a)) hasil.add(a.slice(2));
        // nasal dengan atau tanpa awalan a-/pa- (aṅuni, nĕmbah, ñandra)
        const nasal = a.match(/^(?:p?a)?(ṅ|n|ñ|m)(.*)$/);
        if (nasal) {
            const [, n, sisa] = nasal;
            const awal = { "ṅ": ["k", "", "h"], "n": ["t", "s", ""], "ñ": ["s", "c", ""], "m": ["p", "w", ""] }[n];
            for (const h of awal) hasil.add(h + sisa);
        }
    }
    hasil.delete(k);
    return [...hasil].filter(x => x.length >= 2);
}

// Calon watak satu kata: [{ watak, peluang, skor, contoh }], urut dari yang terbesar.
// abaikan: true untuk kata tanpa nilai; tebakan: true bila hanya dari pelucutan imbuhan.
function bacaKata(kata, kamus) {
    const k = kunciKata(kata);
    if (KATA_TANPA_NILAI.has(k)) return { kata, abaikan: true, calon: [] };

    let m = kamus.indeks.get(k), tebakan = false;
    if (!m) {
        m = new Map();
        for (const c of _calonDasar(k)) for (const d of kamus.indeksDasar.get(c) ?? []) {
            for (const w of d.watak) if (!m.has(w)) m.set(w, { skor: 1, contoh: { bentuk: d.kata, dasar: d.kata, sumber: "tebakan" } });
        }
        tebakan = m.size > 0;
    }
    const jumlah = [...m.values()].reduce((s, e) => s + e.skor, 0);
    const calon = [...m.entries()]
        .map(([watak, e]) => ({ watak, skor: e.skor, peluang: e.skor / jumlah, contoh: e.contoh }))
        .sort((a, b) => b.skor - a.skor || a.watak - b.watak);
    return { kata, abaikan: false, tebakan, calon };
}

// Semua kemungkinan angka tahun sebuah kalimat sengkalan.
//   -> { kata: [hasil bacaKata], bacaan: [{ digit ("0005"), tahun (5), peluang }] }
// Kata tak dikenal menjadi digit "?".
function bacaSengkalan(kalimat, kamus, { maksGabungan = 4096 } = {}) {
    const kata = kalimat.normalize("NFC").replace(/[.,;:!?"“”]/g, " ").trim().split(/\s+/).filter(Boolean)
        .map(k => bacaKata(k, kamus));
    let pilihan = kata.filter(k => !k.abaikan)
        .map(k => k.calon.length ? k.calon.map(c => ({ d: String(c.watak), p: c.peluang })) : [{ d: "?", p: 1 }]);
    if (!pilihan.length) return { kata, bacaan: [] };

    // batasi ledakan gabungan: pangkas calon tiap kata dari yang paling kecil peluangnya
    const banyak = () => pilihan.reduce((n, c) => n * c.length, 1);
    for (let maks = 3; banyak() > maksGabungan && maks >= 1; maks--) pilihan = pilihan.map(c => c.slice(0, maks));

    let gabungan = [{ digit: "", p: 1 }];
    for (const c of pilihan) gabungan = gabungan.flatMap(g => c.map(x => ({ digit: x.d + g.digit, p: g.p * x.p })));

    const perDigit = new Map();
    for (const g of gabungan) perDigit.set(g.digit, (perDigit.get(g.digit) ?? 0) + g.p);
    const bacaan = [...perDigit.entries()]
        .map(([digit, peluang]) => ({ digit, tahun: digit.includes("?") ? null : Number(digit), peluang }))
        .sort((a, b) => b.peluang - a.peluang);
    return { kata, bacaan };
}

// ----------------------------------------------------------------------------
// Pembuat
// ----------------------------------------------------------------------------

// Digit tahun dari belakang, diberi nol di depan sampai sepanjang jumlah kata
function digitTerbalik(tahun, jumlahKata) {
    return String(tahun).padStart(jumlahKata, "0").split("").reverse().map(Number);
}

// Pola yang setiap slotnya punya kata dasar dengan kelas dan watak yang diminta
function polaBisaDipakai(token, digit, kamus) {
    if (jumlahSlot(token) !== digit.length) return false;
    let i = 0;
    for (const t of token) {
        if (t.literal) continue;
        if (t.tidakDikenal || !kamus.perWatak[digit[i]][t.kelas]?.length) return false;
        i++;
    }
    return true;
}

function daftarPola(kamus) {
    return kamus.data.pola.map(teks => ({ teks, token: uraiPola(teks) }));
}

// Sengkalan tercatat di korpus untuk tahun itu
function sengkalanTercatat(tahun, data) {
    return data.korpus.filter(b => Number(b.tahun) === Number(tahun));
}

// Buat sejumlah sengkalan untuk tahun itu.
//   opsi: { jumlahKata, pola (teks; null = acak dari yang bisa), jumlah, acak }
//   -> { hasil: [{ kalimat, pola, kata: [{bentuk, dasar, watak, kelas, arti} | {bentuk}], cocok, bacaan }],
//        polaBisa (banyaknya pola yang bisa dipakai), pesan (bila gagal) }
// cocok: bacaan teratas kalimat itu sama dengan tahun yang diminta.
function buatSengkalan(tahun, kamus, { jumlahKata, pola = null, jumlah = 10, acak = Math.random } = {}) {
    const teksTahun = String(tahun);
    if (!/^\d+$/.test(teksTahun)) return { hasil: [], polaBisa: 0, pesan: "Angka tahun harus bilangan bulat tidak negatif." };
    jumlahKata = Math.max(jumlahKata || teksTahun.length, teksTahun.length);
    const digit = digitTerbalik(teksTahun, jumlahKata);
    const ambil = daftar => daftar[Math.floor(acak() * daftar.length)];

    const semua = daftarPola(kamus);
    const bisa = (pola ? semua.filter(p => p.teks === pola) : semua).filter(p => polaBisaDipakai(p.token, digit, kamus));
    if (!bisa.length) {
        return {
            hasil: [], polaBisa: 0,
            pesan: pola
                ? `Pola "${pola}" tidak bisa diisi: kamus tidak punya kata dengan kelas dan watak yang diminta untuk tahun ${teksTahun}.`
                : `Tidak ada pola ${jumlahKata} kata yang bisa diisi untuk tahun ${teksTahun}. Coba ubah jumlah kata.`,
        };
    }

    const cocok = [], tidakCocok = [], terpakai = new Set();
    for (let coba = 0; coba < jumlah * 40 && cocok.length < jumlah; coba++) {
        const p = ambil(bisa);
        const dipakai = new Set(), kata = [];
        let i = 0, gagal = false;
        for (const t of p.token) {
            if (t.literal) { kata.push({ bentuk: t.literal }); continue; }
            const calon = kamus.perWatak[digit[i]][t.kelas].filter(d => !dipakai.has(d.kata));
            if (!calon.length) { gagal = true; break; }
            const d = ambil(calon);
            dipakai.add(d.kata);
            kata.push({ bentuk: terapkanImbuhan(d.kata, t), dasar: d.kata, watak: digit[i], kelas: d.kelas, arti: d.arti });
            i++;
        }
        if (gagal) continue;
        const kalimat = kata.map(k => k.bentuk).join(" ");
        if (terpakai.has(kalimat)) continue;
        terpakai.add(kalimat);

        const bacaan = bacaSengkalan(kalimat, kamus).bacaan;
        const hasil = { kalimat, pola: p.teks, kata, bacaan, cocok: bacaan[0]?.digit === digit.slice().reverse().join("") };
        (hasil.cocok ? cocok : tidakCocok).push(hasil);
    }
    return { hasil: [...cocok, ...tidakCocok].slice(0, jumlah), polaBisa: bisa.length };
}