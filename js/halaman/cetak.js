"use strict";

// =============================================================================
// halaman/cetak.js - penyusun cetak.html (Alat Cetak)
//
// Memilih kalender, kalender utama, tahun, dan jenis cetakan, lalu membuka
// halaman kalender itu di tab baru dengan parameter alamat:
//   <halaman>.html?cetak=setahun|sobek|almanak&utama=<kode>&tahun=<n>&tata=…
// Halaman kalender yang menyiapkan dokumen dan membuka dialog cetak
// (ui/halaman.js pasangFormKalender). Kode dan nama kalender utama di bawah
// harus sama dengan KALENDER_UTAMA tiap halaman (diperiksa tests/uji-struktur.js).
// =============================================================================

const DAFTAR_KALENDER_CETAK = [
    { halaman: "jawa.html", nama: "Jawa Mataraman",
      utama: [["jawa", "Jawa Mataraman"], ["gregorian", "Gregorian"], ["pranataMangsa", "Pranåtåmåṅså"], ["masaWuku", "Måså Wuku"]] },
    { halaman: "bugis.html", nama: "Bugis", utama: [["bugis", "Bugis"], ["gregorian", "Gregorian"]] },
    { halaman: "bali.html", nama: "Bali", utama: [["saka", "Saka Bali"], ["gregorian", "Gregorian"]] },
    { halaman: "sasak.html", nama: "Rowot Sasak", utama: [["sasak", "Sasak"], ["gregorian", "Gregorian"]] },
    { halaman: "sunda.html", nama: "Sunda",
      utama: [["caka", "Caka Sunda"], ["saka", "Saka Sunda"], ["gregorian", "Gregorian"]] },
    { halaman: "tengger.html", nama: "Tĕṅgĕr", utama: [["tengger", "Tĕṅgĕr"], ["gregorian", "Gregorian"]] },
    { halaman: "batak.html", nama: "Batak (Parhalaan)", utama: [["batak", "Batak (Parhalaan)"], ["gregorian", "Gregorian"]] },
    { halaman: "jawa-kuno.html", nama: "Jawa Kuno", utama: [["jawaKuno", "Jawa Kuno"], ["gregorian", "Gregorian"]] },
];

const JENIS_CETAK = {
    setahun: "Cetak setahun",
    sobek: "Kalender sobek",
    almanak: "Almanak",
};

// Alamat halaman kalender untuk satu permintaan cetak
function alamatCetak({ halaman, jenis, utama, tahun = "", tata = "" }) {
    const p = new URLSearchParams({ cetak: jenis, utama });
    if (tahun !== "" && tahun != null) p.set("tahun", String(tahun));
    if (jenis === "setahun" && tata) p.set("tata", tata);
    return `${halaman}?${p}`;
}

document.addEventListener("DOMContentLoaded", () => {
    const elKalender = document.getElementById("cetak-kalender");
    const elUtama = document.getElementById("cetak-utama");
    const elTahun = document.getElementById("cetak-tahun");
    const elTata = document.getElementById("cetak-tata");
    const elRingkas = document.getElementById("cetak-ringkas");
    const jenis = () => document.querySelector("input[name=cetak-jenis]:checked").value;
    const kalender = () => DAFTAR_KALENDER_CETAK[Number(elKalender.value)];

    elKalender.innerHTML = DAFTAR_KALENDER_CETAK.map((k, i) => `<option value="${i}">${k.nama}</option>`).join("");
    const isiUtama = () => {
        elUtama.innerHTML = kalender().utama.map(([kode, nama]) => `<option value="${kode}">${nama}</option>`).join("");
    };
    const perbarui = () => {
        elTata.disabled = jenis() !== "setahun";
        const k = kalender(), utama = k.utama.find(([kode]) => kode === elUtama.value)[1];
        const tahun = elTahun.value || "tahun berjalan";
        elRingkas.textContent = `${JENIS_CETAK[jenis()]} ${k.nama}, kalender utama ${utama}, ${tahun}`;
    };
    isiUtama();
    perbarui();

    elKalender.addEventListener("change", () => { isiUtama(); perbarui(); });
    for (const el of [elUtama, elTahun, elTata]) el.addEventListener("input", perbarui);
    document.querySelectorAll("input[name=cetak-jenis]").forEach(el => el.addEventListener("change", perbarui));

    document.getElementById("form-cetak").addEventListener("submit", e => {
        e.preventDefault();
        window.open(alamatCetak({ halaman: kalender().halaman, jenis: jenis(), utama: elUtama.value,
                                  tahun: elTahun.value, tata: elTata.value }), "_blank");
    });
});