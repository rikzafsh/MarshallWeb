"use strict";

// =============================================================================
// halaman/cetak.js - penyusun cetak.html (Alat Cetak)
//
// Memilih kalender, kalender utama, tahun, jenis cetakan, dan (untuk cetak
// bulanan) cakupannya, lalu membuka halaman kalender itu di tab baru dengan
// parameter alamat:
//   <halaman>.html?cetak=bulanan|sobek|almanak&utama=<kode>&tahun=<n>
//                  [&cakupan=…&bulan=…&tahunAkhir=…&bulanAkhir=…&tata=…]
// Halaman kalender yang menyiapkan dokumen dan membuka dialog cetak
// (ui/halaman.js pasangFormKalender). Kode dan nama kalender utama, serta
// panjang windunya, harus sama dengan KALENDER_UTAMA tiap halaman (diperiksa
// tests/uji-cetak-harian.js).
// =============================================================================

// windu: { kode kalender utama: panjang windu dalam tahun }
const DAFTAR_KALENDER_CETAK = [
    { halaman: "jawa.html", nama: "Jawa Mataraman", windu: { jawa: 8 },
      utama: [["jawa", "Jawa Mataraman"], ["gregorian", "Gregorian"], ["pranataMangsa", "Pranåtåmåṅså"], ["masaWuku", "Måså Wuku"]] },
    { halaman: "bugis.html", nama: "Bugis", windu: {}, utama: [["bugis", "Bugis"], ["gregorian", "Gregorian"]] },
    { halaman: "bali.html", nama: "Bali", windu: { saka: 8 }, utama: [["saka", "Saka Bali"], ["gregorian", "Gregorian"]] },
    { halaman: "sasak.html", nama: "Rowot Sasak", windu: { sasak: 8 }, utama: [["sasak", "Sasak"], ["gregorian", "Gregorian"]] },
    { halaman: "sunda.html", nama: "Sunda", windu: { caka: 8 },
      utama: [["caka", "Caka Sunda"], ["saka", "Saka Sunda"], ["gregorian", "Gregorian"]] },
    { halaman: "tengger.html", nama: "Tĕṅgĕr", windu: { tengger: 5 }, utama: [["tengger", "Tĕṅgĕr"], ["gregorian", "Gregorian"]] },
    { halaman: "batak.html", nama: "Batak (Parhalaan)", windu: {}, utama: [["batak", "Batak (Parhalaan)"], ["gregorian", "Gregorian"]] },
    { halaman: "jawa-kuno.html", nama: "Jawa Kuno", windu: {}, utama: [["jawaKuno", "Jawa Kuno"], ["gregorian", "Gregorian"]] },
    { halaman: "masehi.html", nama: "Masehi", windu: {},
      utama: [["gregorian", "Gregorian"], ["julian", "Julian"], ["julianTerevisi", "Julian Terevisi"], ["symmetry454", "Symmetry454"], ["romawi", "Romawi"]] },
    { halaman: "hijriah.html", nama: "Hijriah", windu: { bugis: 8 },
      utama: [["mabims", "MABIMS"], ["mabimsLama", "MABIMS 2-3-8"], ["wujudulHilal", "Wujudulhilal"], ["ummulQura", "Ummulqura"],
              ["khgt", "KHGT"], ["I", "Aritmetis I (Kūšyār)"], ["II", "Aritmetis II (al-Ḵwārizmī)"], ["III", "Aritmetis III (Fāṭimī)"],
              ["IV", "Aritmetis IV (Ḥabaš al-Ḥāsib)"], ["V", "Aritmetis V (Ibn Fattūḥ)"], ["bugis", "Aritmetis 8 tahunan (Bugis)"],
              ["syamsiah", "Hijriah Syamsiah"]] },
];

const JENIS_CETAK = {
    bulanan: "Cetak bulanan",
    sobek: "Kalender sobek",
    almanak: "Almanak",
};

// Alamat halaman kalender untuk satu permintaan cetak
function alamatCetak({ halaman, jenis, utama, tahun = "", tata = "", cakupan = "tahun",
                       bulan = "", tahunAkhir = "", bulanAkhir = "" }) {
    const p = new URLSearchParams({ cetak: jenis, utama });
    const isi = (nama, nilai) => { if (nilai !== "" && nilai != null) p.set(nama, String(nilai)); };
    isi("tahun", tahun);
    if (jenis === "bulanan") {
        if (cakupan !== "tahun") p.set("cakupan", cakupan);
        if (cakupan === "bulan" || cakupan === "rentangBulan") isi("bulan", bulan);
        if (cakupan === "rentangBulan" || cakupan === "rentangTahun") isi("tahunAkhir", tahunAkhir);
        if (cakupan === "rentangBulan") isi("bulanAkhir", bulanAkhir);
        isi("tata", tata);
    }
    return `${halaman}?${p}`;
}

document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);
    const elKalender = $("cetak-kalender"), elUtama = $("cetak-utama"), elTahun = $("cetak-tahun");
    const elTata = $("cetak-tata"), elRingkas = $("cetak-ringkas"), elCakupan = $("cetak-cakupan");
    const elBulan = $("cetak-bulan"), elTahunAkhir = $("cetak-tahun-akhir"), elBulanAkhir = $("cetak-bulan-akhir");
    const jenis = () => document.querySelector("input[name=cetak-jenis]:checked").value;
    const kalender = () => DAFTAR_KALENDER_CETAK[Number(elKalender.value)];
    const panjangWindu = () => kalender().windu[elUtama.value];

    elKalender.innerHTML = DAFTAR_KALENDER_CETAK.map((k, i) => `<option value="${i}">${k.nama}</option>`).join("");
    const isiUtama = () => {
        elUtama.innerHTML = kalender().utama.map(([kode, nama]) => `<option value="${kode}">${nama}</option>`).join("");
    };

    const perbarui = () => {
        const bulanan = jenis() === "bulanan";
        elTata.disabled = !bulanan;
        $("cetak-cakupan-wadah").hidden = !bulanan;

        // windu hanya untuk kalender utama yang mempunyai windu
        const opsiWindu = elCakupan.querySelector("option[value=windu]");
        const w = panjangWindu();
        opsiWindu.disabled = !w;
        opsiWindu.textContent = w ? `satu windu (${w} tahun)` : "satu windu (tidak ada)";
        if (!w && elCakupan.value === "windu") elCakupan.value = "tahun";
        const cakupan = elCakupan.value;
        document.querySelectorAll("[data-cakupan]").forEach(el => {
            el.hidden = !el.dataset.cakupan.split(" ").includes(cakupan);
        });
        $("cetak-cakupan-ket").textContent = {
            tahun: "Semua bulan tahun yang diisi di atas.",
            bulan: "Satu bulan dari tahun yang diisi di atas.",
            rentangBulan: "Dari bulan ke- pada tahun di atas sampai bulan ke- pada tahun akhir.",
            rentangTahun: "Semua bulan dari tahun di atas sampai tahun akhir.",
            windu: "Windu yang memuat tahun di atas, dari tahun pertama sampai terakhirnya.",
        }[cakupan];

        const k = kalender(), utama = k.utama.find(([kode]) => kode === elUtama.value)[1];
        const tahun = elTahun.value || "tahun berjalan";
        let isi = `${tahun}`;
        if (bulanan) {
            isi = {
                tahun: `${tahun}`,
                bulan: `bulan ke-${elBulan.value || "?"} ${tahun}`,
                rentangBulan: `bulan ke-${elBulan.value || "?"} ${tahun} sampai bulan ke-${elBulanAkhir.value || "?"} ${elTahunAkhir.value || "?"}`,
                rentangTahun: `${tahun}\u2013${elTahunAkhir.value || "?"}`,
                windu: `windu yang memuat ${tahun}`,
            }[cakupan];
        }
        elRingkas.textContent = `${JENIS_CETAK[jenis()]} ${k.nama}, kalender utama ${utama}, ${isi}`;
    };
    isiUtama();
    perbarui();

    elKalender.addEventListener("change", () => { isiUtama(); perbarui(); });
    for (const el of [elUtama, elTahun, elTata, elCakupan, elBulan, elTahunAkhir, elBulanAkhir]) {
        el.addEventListener("input", perbarui);
        el.addEventListener("change", perbarui);
    }
    document.querySelectorAll("input[name=cetak-jenis]").forEach(el => el.addEventListener("change", perbarui));

    $("form-cetak").addEventListener("submit", e => {
        e.preventDefault();
        window.open(alamatCetak({
            halaman: kalender().halaman, jenis: jenis(), utama: elUtama.value, tahun: elTahun.value,
            tata: elTata.value, cakupan: elCakupan.value, bulan: elBulan.value,
            tahunAkhir: elTahunAkhir.value, bulanAkhir: elBulanAkhir.value,
        }), "_blank");
    });
});