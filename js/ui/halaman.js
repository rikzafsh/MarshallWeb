// =============================================================================
// ui/halaman.js - pembantu DOM umum untuk halaman kalender
// =============================================================================

// Isi innerHTML elemen ber-id tertentu; diam saja bila elemen tidak ada
function isiElemen(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

// Pasang form pilihan bulan + tahun.
//   opsi = {
//     render(bulan, tahun)  wajib: menggambar halaman
//     awal()                (opsional) -> { bulan, tahun } yang dibuka saat halaman
//                           dimuat dan saat tombol [data-kini] ditekan
//     jumlahBulan(tahun)    (opsional) banyak bulan dalam setahun, bawaan 12
//     tahunMin              (opsional) tahun terkecil yang boleh, bawaan 1
//     form, pilihBulan, isiTahun   id elemen, bawaan form-filter/select-bulan/input-tahun
//   }
// Tombol di dalam form:
//   data-geser="bulan:-1" | "bulan:1" | "tahun:-1" | "tahun:1"   turun/naik
//   data-kini                                                     kembali ke awal()
// Halaman digambar ulang setiap kali bulan/tahun berubah.
function pasangFormBulan({ render, awal = null, jumlahBulan = () => 12, tahunMin = 1,
                           form = "form-filter", pilihBulan = "select-bulan", isiTahun = "input-tahun" }) {
    document.addEventListener("DOMContentLoaded", () => {
        const elForm = document.getElementById(form);
        const elBulan = document.getElementById(pilihBulan);
        const elTahun = document.getElementById(isiTahun);

        const baca = () => [parseInt(elBulan.value), parseInt(elTahun.value)];
        const valid = (bulan, tahun) => Number.isInteger(bulan) && Number.isInteger(tahun)
            && tahun >= tahunMin && bulan >= 1 && bulan <= jumlahBulan(tahun);
        const tulis = (bulan, tahun) => {
            elBulan.value = String(bulan);
            elTahun.value = String(tahun);
        };
        const tampilkan = () => {
            let [bulan, tahun] = baca();
            if (Number.isInteger(tahun) && tahun < tahunMin) {   // tahun terlalu kecil: pakai batas bawah
                tahun = tahunMin;
                tulis(bulan, tahun);
            }
            if (valid(bulan, tahun)) render(bulan, tahun);
        };
        const keAwal = () => {
            if (!awal) return;
            const { bulan, tahun } = awal();
            tulis(bulan, Math.max(tahun, tahunMin));
        };

        // satuan "bulan" melewati batas tahun; satuan "tahun" mempertahankan bulan
        const geser = (satuan, arah) => {
            let [bulan, tahun] = baca();
            if (!Number.isInteger(bulan) || !Number.isInteger(tahun)) return;
            if (satuan === "tahun") {
                tahun += arah;
            } else {
                bulan += arah;
                if (bulan > jumlahBulan(tahun)) { bulan = 1; tahun += 1; }
                else if (bulan < 1) { tahun -= 1; bulan = jumlahBulan(tahun); }
            }
            bulan = Math.min(bulan, jumlahBulan(tahun));
            if (!valid(bulan, tahun)) return;
            tulis(bulan, tahun);
            render(bulan, tahun);
        };

        elTahun.min = String(tahunMin);
        keAwal();
        tampilkan();

        elForm.addEventListener("submit", e => { e.preventDefault(); tampilkan(); });
        elBulan.addEventListener("change", tampilkan);
        elTahun.addEventListener("change", tampilkan);
        elTahun.addEventListener("keydown", e => {
            if (e.key === "Enter") { e.preventDefault(); tampilkan(); }
        });
        elForm.querySelectorAll("[data-geser]").forEach(tombol => {
            const [satuan, arah] = tombol.dataset.geser.split(":");
            tombol.addEventListener("click", () => geser(satuan, Number(arah)));
        });
        elForm.querySelectorAll("[data-kini]").forEach(tombol => {
            tombol.addEventListener("click", () => { keAwal(); tampilkan(); });
        });
    });
}
