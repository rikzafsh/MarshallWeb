// =============================================================================
// ui/halaman.js - pembantu DOM umum untuk halaman kalender
// =============================================================================

// Isi innerHTML elemen ber-id tertentu; diam saja bila elemen tidak ada
function isiElemen(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

// Pasang form pilihan bulan + tahun: render sekali saat halaman siap, lalu
// setiap kali form disubmit.
//   opsi = { form, pilihBulan, isiTahun, render(bulan, tahun) }   (id elemen)
function pasangFormBulan({ form = "form-filter", pilihBulan = "select-bulan", isiTahun = "input-tahun", render }) {
    document.addEventListener("DOMContentLoaded", () => {
        const elForm = document.getElementById(form);
        const elBulan = document.getElementById(pilihBulan);
        const elTahun = document.getElementById(isiTahun);
        const baca = () => [parseInt(elBulan.value), parseInt(elTahun.value)];

        render(...baca());

        elForm.addEventListener("submit", e => {
            e.preventDefault();
            const [bulan, tahun] = baca();
            if (bulan && tahun) render(bulan, tahun);
        });
    });
}
