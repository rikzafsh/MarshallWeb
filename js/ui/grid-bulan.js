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
//   barisMaks      (opsional) jumlah pekan maksimum, bawaan 6
//
// Sehari sebelum dan sesudah bulan ditampilkan pudar (kelas .sel-pudar).
// Sel kosong lain diisi blokInfo. Pekan terakhir yang hanya berisi blokInfo
// tidak ditampilkan.
//
// Tata letak (tataLetakKalender, dipilih di form lewat ui/halaman.js):
//   "mendatar"  pekan = baris, hari = kolom; kolom kiri di kiri tiap baris
//   "menurun"   hari = baris (judul hari di kolom kiri), pekan = kolom;
//               isi kolom kiri menjadi judul tiap kolom pekan di atas
// Sel kosong diisi blokInfo menurut urutan baca tata letaknya.
// Butuh: inti/tanggal.js (jd2hariPekan)
// =============================================================================

const TATA_LETAK_KUNCI = "marshall.tataLetak";
const TATA_LETAK = { mendatar: "mendatar", menurun: "menurun" };

// Tata letak sementara (hanya untuk satu kali cetak dari alat cetak, tidak disimpan)
let tataLetakSementara = null;

function tataLetakKalender() {
    if (tataLetakSementara) return tataLetakSementara;
    try { return localStorage.getItem(TATA_LETAK_KUNCI) === "menurun" ? "menurun" : "mendatar"; }
    catch { return "mendatar"; }
}

function simpanTataLetakKalender(nilai) {
    try { localStorage.setItem(TATA_LETAK_KUNCI, nilai); } catch { /* abaikan */ }
}

function renderGridBulan({ thead, tbody, jdAwal, jumlahHari, judulHari, htmlSel,
                           kolomKiri = null, blokInfo = [], barisMaks = 6, tataLetak = tataLetakKalender() }) {
    const KOLOM = 7;
    thead.innerHTML = "";
    tbody.innerHTML = "";
    const tabel = thead.closest("table");
    tabel?.classList.toggle("grid-menurun", tataLetak === "menurun");

    const selKosongAwal = jd2hariPekan(jdAwal);               // sel kosong sebelum tanggal 1
    const nomorSelTerakhir = selKosongAwal + jumlahHari;      // nomor sel hari terakhir
    const jdSel = nomorSel => jdAwal - selKosongAwal + nomorSel - 1;

    // pekan[p] = { kiri, sel: [7 × { html } atau { info: true }] }
    const pekan = [];
    for (let baris = 1; baris <= barisMaks; baris++) {
        const selPertama = (baris - 1) * KOLOM + 1;
        if (baris === barisMaks && selPertama > nomorSelTerakhir + 1) continue;
        const sel = [];
        for (let kolom = 1; kolom <= KOLOM; kolom++) {
            const nomorSel = selPertama + kolom - 1;
            const bulanIni = nomorSel > selKosongAwal && nomorSel <= nomorSelTerakhir;
            const tepiBulan = nomorSel === selKosongAwal || nomorSel === nomorSelTerakhir + 1;
            if (bulanIni || tepiBulan) {
                const isi = htmlSel(jdSel(nomorSel));
                sel.push({ html: `<td class="kolom-harian p-0">${bulanIni ? isi : `<div class="sel-pudar">${isi}</div>`}</td>` });
            } else {
                sel.push({ info: true });
            }
        }
        pekan.push({ kiri: kolomKiri ? kolomKiri(jdSel(selPertama)) : null, sel });
    }

    // sel kosong diisi blokInfo menurut urutan tampilnya
    let urutInfo = 0;
    const htmlIsi = s => s.info
        ? `<td class="kolom-harian p-0 sel-info"><div class="sel-info-isi p-0">${blokInfo[urutInfo++] || ""}</div></td>`
        : s.html;

    if (tataLetak === "menurun") {
        const lebar = `${(100 - 7) / pekan.length}%`;
        const trHeader = document.createElement("tr");
        trHeader.className = "header-hari";
        trHeader.innerHTML = `<th class="kolom-judul-hari" style="width: 7%"></th>`
            + pekan.map(p => `<th class="kolom-mingguan" style="width: ${lebar}">${p.kiri ?? ""}</th>`).join("");
        thead.appendChild(trHeader);
        for (let kolom = 0; kolom < KOLOM; kolom++) {
            const tr = document.createElement("tr");
            tr.innerHTML = `<th class="kolom-judul-hari">${judulHari[kolom]}</th>`
                + pekan.map(p => htmlIsi(p.sel[kolom])).join("");
            tbody.appendChild(tr);
        }
        return;
    }

    const trHeader = document.createElement("tr");
    trHeader.className = "header-hari";
    trHeader.innerHTML = (kolomKiri ? `<th class="kolom-mingguan"></th>` : "")
        + judulHari.map(judul => `<th class="kolom-harian">${judul}</th>`).join("");
    thead.appendChild(trHeader);
    for (const p of pekan) {
        const tr = document.createElement("tr");
        tr.innerHTML = (kolomKiri ? `<td class="kolom-mingguan">${p.kiri}</td>` : "") + p.sel.map(htmlIsi).join("");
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