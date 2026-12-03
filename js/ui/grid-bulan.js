// =============================================================================
// ui/grid-bulan.js - grid satu bulan: (kolom kiri opsional) + 7 kolom hari
//
// Tidak tahu apa-apa tentang sistem kalendernya. Halaman memberi:
//   thead, tbody   elemen <thead>/<tbody> tujuan
//   jdAwal         JD tanggal 1
//   jumlahHari     panjang bulan
//   judulHari      7 HTML judul kolom, Ahad..Sabtu
//   htmlSel(jd)    isi sel untuk satu hari
//   kolomKiri(jd)  (opsional) isi kolom kiri tiap baris; jd = hari pertama baris
//   blokInfo       (opsional) larik HTML untuk mengisi sel kosong, berurutan
//   barisMaks      (opsional) jumlah baris maksimum, bawaan 6
//
// Sehari sebelum dan sesudah bulan ditampilkan pudar (kelas .sel-pudar).
// Sel kosong lain diisi blokInfo. Baris terakhir yang hanya berisi blokInfo
// tidak ditampilkan.
// Butuh: inti/tanggal.js (jd2hariPekan)
// =============================================================================

function renderGridBulan({ thead, tbody, jdAwal, jumlahHari, judulHari, htmlSel,
                           kolomKiri = null, blokInfo = [], barisMaks = 6 }) {
    const KOLOM = 7;
    thead.innerHTML = "";
    tbody.innerHTML = "";

    const trHeader = document.createElement("tr");
    trHeader.className = "header-hari";
    trHeader.innerHTML = (kolomKiri ? `<th class="kolom-mingguan"></th>` : "")
        + judulHari.map(judul => `<th class="kolom-harian">${judul}</th>`).join("");
    thead.appendChild(trHeader);

    const selKosongAwal = jd2hariPekan(jdAwal);               // sel kosong sebelum tanggal 1
    const nomorSelTerakhir = selKosongAwal + jumlahHari;      // nomor sel hari terakhir
    const jdSel = nomorSel => jdAwal - selKosongAwal + nomorSel - 1;
    let urutInfo = 0;

    for (let baris = 1; baris <= barisMaks; baris++) {
        const selPertama = (baris - 1) * KOLOM + 1;
        if (baris === barisMaks && selPertama > nomorSelTerakhir + 1) continue;

        const tr = document.createElement("tr");
        let html = kolomKiri ? `<td class="kolom-mingguan">${kolomKiri(jdSel(selPertama))}</td>` : "";

        for (let kolom = 1; kolom <= KOLOM; kolom++) {
            const nomorSel = selPertama + kolom - 1;
            const bulanIni = nomorSel > selKosongAwal && nomorSel <= nomorSelTerakhir;
            const tepiBulan = nomorSel === selKosongAwal || nomorSel === nomorSelTerakhir + 1;

            if (bulanIni || tepiBulan) {
                const sel = htmlSel(jdSel(nomorSel));
                html += `<td class="kolom-harian p-0">${bulanIni ? sel : `<div class="sel-pudar">${sel}</div>`}</td>`;
            } else {
                html += `<td class="kolom-harian p-0 sel-info"><div class="sel-info-isi p-0">${blokInfo[urutInfo++] || ""}</div></td>`;
            }
        }
        tr.innerHTML = html;
        tbody.appendChild(tr);
    }
}

// Blok teks bergaya koran (beberapa kolom; satu blok tidak terbelah)
//   blok: larik HTML; kelas tambahan per blok bisa diberikan sebagai {html, kelas}
function htmlKoran(blok) {
    return `<div class="koran">${blok.map(b => typeof b === "string"
        ? `<div class="koran-blok lh-sm">${b}</div>`
        : `<div class="koran-blok ${b.kelas ?? "lh-sm"}">${b.html}</div>`).join("")}</div>`;
}
