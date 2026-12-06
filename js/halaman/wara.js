"use strict";

// =============================================================================
// halaman/wara.js - penyusun wara.html (perbandingan wara antarkalender)
//
// 1. Satu hari: wara 1-10 dan wuku menurut versi Jawa, Bali, Sasak, Sunda, dan
//    Jawa Kuno, serta bilaṅ Bugis sejajar dengan wara yang sepanjang (bilaṅ
//    tĕllu = triwara, ĕppa = caturwara, lima = pancawara, aséra = sangawara;
//    bilaṅ duappulo dan putaran 60 hari di baris sendiri).
// 2. Satu siklus pawukon (210 hari): satu atau semua unsur, tiap versi satu
//    kolom, mulai dari sinta Jawa/Bali atau sinta Sunda.
//
// Setiap versi memberi NOMOR unsur dengan rumusnya sendiri; namanya diambil
// dari daftar nama versi itu. Petak yang nomornya berbeda dari versi Jawa
// diberi tanda (kelas .beda), karena di situ rumusnya memang berbeda. Bilaṅ
// Bugis bukan bagian pawukon, jadi tidak dibandingkan.
// Tanggal memakai Gregorian proleptik (sama dengan <input type="date">).
// =============================================================================

// Unsur yang dibandingkan, berurutan seperti baris tabel
const UNSUR_WARA = [
    { kunci: "w1", nama: "ekawara (wara 1)" },
    { kunci: "w2", nama: "dwiwara (wara 2)" },
    { kunci: "w3", nama: "triwara (wara 3)" },
    { kunci: "w4", nama: "caturwara (wara 4)" },
    { kunci: "w5", nama: "pancawara (wara 5)" },
    { kunci: "w6", nama: "sadwara (wara 6)" },
    { kunci: "w7", nama: "saptawara (wara 7)" },
    { kunci: "w8", nama: "astawara (wara 8)" },
    { kunci: "w9", nama: "sangawara (wara 9)" },
    { kunci: "w10", nama: "dasawara (wara 10)" },
    { kunci: "wuku", nama: "wuku" },
    { kunci: "w20", nama: "bilaṅ duappulo (20)" },
    { kunci: "w60", nama: "putaran bilaṅ (60)" },
];

const _w1Bali = np => isOdd(np2neptu75w(np)) ? 1 : 2;
const _w2Bali = np => isOdd(np2neptu75w(np)) ? 2 : 1;
const _sunda = f => np => f(npJawa2npSunda(np));

// Versi: nomor unsur dari np Jawa/Bali, dan daftar namanya. Unsur yang tidak
// dimiliki sebuah versi tidak dicantumkan. Versi dengan "unsur" memberi nomor
// dan nama langsung dari JD (bilaṅ Bugis, yang namanya bergantung pada putaran).
const VERSI_WARA = [
    {
        kode: "jawa", nama: "Jawa",
        nomor: { w1: () => 1, w2: np2w2Jawa, w3: np2w3, w4: np2w4, w5: np2w5, w6: np2w6, w7: np2w7,
                 w8: np2w8, w9: np2w9, w10: np2w10Jawa, wuku: np2wuku },
        daftar: { w1: daftar_ekawara, w2: daftar_dwiwara, w3: daftar_triwara, w4: daftar_caturwara,
                  w5: daftar_pancawara, w6: daftar_sadwara, w7: daftar_saptawara, w8: daftar_astawara,
                  w9: daftar_sangawara, w10: daftar_dasawara, wuku: daftar_wuku },
    },
    {
        kode: "bali", nama: "Bali",
        nomor: { w1: _w1Bali, w2: _w2Bali, w3: np2w3, w4: np2w4, w5: np2w5, w6: np2w6, w7: np2w7,
                 w8: np2w8Bali, w9: np2w9, w10: np2w10Bali, wuku: np2wuku },
        daftar: { w1: daftar_ekawaraBali, w2: daftar_dwiwaraBali, w3: daftar_triwaraBali, w4: daftar_caturwaraBali,
                  w5: daftar_pancawaraBali, w6: daftar_sadwaraBali, w7: daftar_saptawaraBali, w8: daftar_astawaraBali,
                  w9: daftar_sangawaraBali, w10: daftar_dasawaraBali, wuku: daftar_wukuBali },
    },
    {
        kode: "sasak", nama: "Sasak",
        nomor: { w1: () => 1, w2: np2w2Jawa, w3: np2w3, w4: np2w4, w5: np2w5, w6: np2w6, w7: np2w7,
                 w8: np2w8Bali, w9: np2w9, w10: np2paarasan, wuku: np2wuku },
        daftar: { w1: daftar_ekawaraSasak, w2: daftar_dwiwaraSasak, w3: daftar_triwaraSasak, w4: daftar_caturwaraSasak,
                  w5: daftar_pancawaraSasak, w6: daftar_sadwaraSasak, w7: daftar_hariSasak, w8: daftar_astawaraSasak,
                  w9: daftar_sangawaraSasak, w10: daftar_dasawaraSasak, wuku: daftar_wukuSasak },
    },
    {
        kode: "sunda", nama: "Sunda",
        nomor: { w1: _sunda(np2w1Sunda), w2: _sunda(np2w2Sunda), w3: _sunda(np2w3Sunda), w4: _sunda(np2w4Sunda),
                 w5: _sunda(np2w5Sunda), w6: _sunda(np2w6Sunda), w7: _sunda(np2w7Sunda), w8: _sunda(np2w8Sunda),
                 w9: _sunda(np2w9Sunda), w10: _sunda(np2w10Sunda), wuku: _sunda(np2wukuSunda) },
        daftar: { w1: daftar_ekawaraSunda, w2: daftar_dwiwaraSunda, w3: daftar_triwaraSunda, w4: daftar_caturwaraSunda,
                  w5: daftar_pancawaraSunda, w6: daftar_sadwaraSunda, w7: daftar_saptawaraSunda, w8: daftar_astawaraSunda,
                  w9: daftar_sangawaraSunda, w10: daftar_dasawaraSunda, wuku: daftar_wukuSunda },
    },
    {
        kode: "jawaKuno", nama: "Jawa Kuno",
        nomor: { w3: np2w3, w5: np2w5, w6: np2w6, w7: np2w7, wuku: np2wuku },
        daftar: { w3: daftar_triwaraJawaKuno, w5: daftar_pancawaraJawaKuno, w6: daftar_sadwaraJawaKuno, w7: daftar_saptawaraJawaKuno,
                  wuku: daftar_wukuJawaKuno },
    },
    {
        kode: "bugis", nama: "Bugis", tanpaBanding: true,
        unsur: {
            w3: jd => { const nb = jd2nb(jd); return { nomor: nb2bilangTellu(nb), nama: nb2namaBilangTellu(nb) }; },
            w4: jd => { const n = jd2bilangEppa(jd); return { nomor: n, nama: daftar_bilangEppa[n] }; },
            w5: jd => { const n = jd2bilangLima(jd); return { nomor: n, nama: daftar_bilangLima[n] }; },
            w7: jd => { const n = jd2w7(jd); return { nomor: n, nama: daftar_hariPekanBugis[n] }; },
            w9: jd => { const nb = jd2nb(jd); return { nomor: nb2bilangAsera(nb), nama: nb2namaBilangAsera(nb) }; },
            w20: jd => { const n = jd2bilangDuappulo(jd); return { nomor: n, nama: daftar_bilangDuappulo[n] }; },
            w60: jd => { const nb = jd2nb(jd); return { nomor: nb, nama: daftar_putaranBilang[nb2putaranBilang(nb)] }; },
        },
    },
];

const punyaUnsur = (versi, kunci) => Boolean(versi.unsur ? versi.unsur[kunci] : versi.nomor[kunci]);

// Nomor dan nama satu unsur menurut satu versi; null bila versi itu tidak memilikinya
function unsurVersi(versi, kunci, jd) {
    if (versi.unsur) return versi.unsur[kunci] ? versi.unsur[kunci](jd) : null;
    const f = versi.nomor[kunci];
    if (!f) return null;
    const nomor = f(jd2np(jd));
    return { nomor, nama: versi.daftar[kunci][nomor] ?? "" };
}

// Petak tabel: nomor kecil + nama; ditandai bila nomornya berbeda dari Jawa
function htmlPetak(versi, kunci, jd) {
    const u = unsurVersi(versi, kunci, jd);
    if (!u) return `<td class="kosong">&ndash;</td>`;
    const jawa = unsurVersi(VERSI_WARA[0], kunci, jd);
    const beda = !versi.tanpaBanding && versi.kode !== "jawa" && jawa && u.nomor !== jawa.nomor;
    return `<td class="${beda ? "beda" : ""}">${superscript(u.nomor)}${u.nama || "&ndash;"}</td>`;
}

const teksTanggal = jd => { const g = jd2greg(jd, true); return `${g.day} ${daftar_bulanGreg[g.month]} ${g.year}`; };
const isoTanggal = jd => {
    const g = jd2greg(jd, true);
    return `${String(g.year).padStart(4, "0")}-${pad2(g.month)}-${pad2(g.day)}`;
};


// ----------------------------------------------------------------------------
// 1. SATU HARI
// ----------------------------------------------------------------------------

function htmlTabelHari(jd) {
    const np = jd2np(jd);
    const kepala = VERSI_WARA.map(v => `<th>${v.nama}</th>`).join("");
    const baris = UNSUR_WARA.map(u =>
        `<tr><th class="nama-baris">${u.nama}</th>${VERSI_WARA.map(v => htmlPetak(v, u.kunci, jd)).join("")}</tr>`);
    const npSunda = npJawa2npSunda(np);
    baris.push(`<tr><th class="nama-baris">nomor pawukon</th>
        <td>${np}</td><td>${np}</td><td>${np}</td><td class="${npSunda !== np ? "beda" : ""}">${npSunda}</td><td>${np}</td>
        <td class="kosong">&ndash;</td></tr>`);
    return `
        <table class="tabel-wara">
            <thead><tr><th></th>${kepala}</tr></thead>
            <tbody>${baris.join("")}</tbody>
        </table>`;
}

function renderHari(jd) {
    isiElemen("judul-hari", `${teksTanggal(jd)}
        <span class="text-muted">&middot; ${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]}
        &middot; JD ${jd2midnight(jd) + 0.5}</span>`);
    isiElemen("tabel-hari", htmlTabelHari(jd));
}


// ----------------------------------------------------------------------------
// 2. SATU SIKLUS PAWUKON
// ----------------------------------------------------------------------------

// JD hari pertama siklus yang memuat jd: sinta Jawa/Bali (np 1) atau sinta Sunda
function jdAwalSiklus(jd, mulai) {
    const n = mulai === "sunda" ? npJawa2npSunda(jd2np(jd)) : jd2np(jd);
    return jd2midnight(jd) - (n - 1);
}

function htmlTabelSiklus(jd, pilihan, mulai) {
    const unsur = pilihan === "semua" ? UNSUR_WARA : UNSUR_WARA.filter(u => u.kunci === pilihan);
    const versiUnsur = u => VERSI_WARA.filter(v => punyaUnsur(v, u.kunci));
    const semua = unsur.length > 1;

    const kepala1 = semua
        ? `<tr><th rowspan="2">np</th><th rowspan="2">npS</th><th rowspan="2">tanggal</th>
            ${unsur.map(u => `<th colspan="${versiUnsur(u).length}" class="awal-grup">${u.nama}</th>`).join("")}</tr>`
        : "";
    const kepala2 = `<tr>${semua ? "" : `<th>np</th><th>npS</th><th>tanggal</th>`}
        ${unsur.map(u => versiUnsur(u).map((v, i) => `<th class="${i === 0 ? "awal-grup" : ""}">${v.nama}</th>`).join("")).join("")}</tr>`;

    const awal = jdAwalSiklus(jd, mulai), hariIni = jd2midnight(jd);
    const baris = [];
    for (let i = 0; i < 210; i++) {
        const j = awal + i, np = jd2np(j);
        const isi = unsur.map(u => versiUnsur(u).map((v, k) =>
            htmlPetak(v, u.kunci, j).replace("<td class=\"", `<td class="${k === 0 ? "awal-grup " : ""}`)).join("")).join("");
        baris.push(`<tr class="${j === hariIni ? "terpilih" : ""}${np2w7(np) === 1 ? " awal-wuku" : ""}">
            <td>${np}</td><td>${npJawa2npSunda(np)}</td><td class="tanggal">${formatGreg(jd2greg(j, true))}</td>${isi}</tr>`);
    }
    return `
        <table class="tabel-wara tabel-siklus">
            <thead>${kepala1}${kepala2}</thead>
            <tbody>${baris.join("")}</tbody>
        </table>`;
}

function renderSiklus(jd) {
    const pilihan = document.getElementById("pilih-unsur").value;
    const mulai = document.getElementById("pilih-mulai").value;
    const awal = jdAwalSiklus(jd, mulai);
    isiElemen("judul-siklus", `${teksTanggal(awal)} &ndash; ${teksTanggal(awal + 209)}`);
    isiElemen("tabel-siklus", htmlTabelSiklus(jd, pilihan, mulai));
}


// ----------------------------------------------------------------------------
// PENGENDALI
// ----------------------------------------------------------------------------

let jdTerpilih = jdHariIni();

function render() {
    document.getElementById("input-tanggal").value = isoTanggal(jdTerpilih);
    renderHari(jdTerpilih);
    renderSiklus(jdTerpilih);
}

document.addEventListener("DOMContentLoaded", () => {
    const pilihUnsur = document.getElementById("pilih-unsur");
    pilihUnsur.innerHTML = UNSUR_WARA.map(u => `<option value="${u.kunci}">${u.nama}</option>`).join("")
        + `<option value="semua">semua unsur</option>`;
    pilihUnsur.value = "w8";

    document.getElementById("input-tanggal").addEventListener("change", e => {
        const [y, m, d] = e.target.value.split("-").map(Number);
        if (!y || !m || !d) return;
        jdTerpilih = jd2midnight(greg2JD(y, m, d));
        render();
    });
    document.querySelectorAll("[data-geser-hari]").forEach(b => b.addEventListener("click", () => {
        jdTerpilih += Number(b.dataset.geserHari);
        render();
    }));
    document.querySelector("[data-kini]").addEventListener("click", () => {
        jdTerpilih = jdHariIni();
        render();
    });
    pilihUnsur.addEventListener("change", () => renderSiklus(jdTerpilih));
    document.getElementById("pilih-mulai").addEventListener("change", () => renderSiklus(jdTerpilih));

    render();
});