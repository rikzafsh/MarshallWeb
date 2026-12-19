// =============================================================================
// ui/halaman.js - pembantu DOM umum untuk halaman kalender
//
// Butuh: inti/tanggal.js (jdHariIni)
// =============================================================================

// Isi innerHTML elemen ber-id tertentu; diam saja bila elemen tidak ada
function isiElemen(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

// Pasang form pilihan kalender utama + bulan + tahun.
//
// Kalender utama menentukan satuan "bulan" yang digambar (bulan Jawa, bulan
// Gregorian, …). Tiap kalender didefinisikan oleh halaman:
//   kalender = {
//     kode: {
//       nama            teks pada pilihan kalender utama, mis. "Jawa Mataraman"
//       label           teks label form, mis. "Jawa" -> "Bulan Jawa:", "Tahun Jawa:"
//       labelTahun      (opsional) teks label tahun bila berbeda, mis. "Šaka" -> "Tahun Šaka:"
//       namaBulan       nama bulan ke-1..n untuk pilihan bulan, atau fungsi(tahun)
//                       bila banyak/nama bulannya berbeda tiap tahun (mis. sasih
//                       nampih dalam kalender Saka Bali)
//       namaBernomor    (opsional) true bila namaBulan sudah memuat nomornya sendiri;
//                       bawaan: pilihan diberi nomor urut "1. nama"
//       awalBulan(bulan, tahun) -> JD hari pertama bulan itu
//       jd2bulan(jd)    -> { bulan, tahun } tempat JD itu berada
//       tahunMin        (opsional) tahun terkecil, bawaan 1
//       pindahTahun(bulan, tahunLama, tahunBaru)   (opsional) nomor bulan padanannya di
//                       tahun lain untuk tombol tahun; bawaan: nomor yang sama
//     }, …
//   }
// Kalender pertama adalah bawaan. Pilihan terakhir pengguna diingat di
// localStorage (kunciSimpan) bila peramban mengizinkan.
//
//   render({ utama, bulan, tahun, jdAwal, jdAkhir })   menggambar halaman;
//     utama = kode kalender aktif, jdAwal..jdAkhir = hari-hari bulan itu
//
// Tombol di dalam form:
//   data-geser="bulan:-1" | "bulan:1" | "tahun:-1" | "tahun:1"   turun/naik
//   data-kini                                                     bulan yang sedang berjalan
// Pilihan tata letak grid (mendatar/menurun, ui/grid-bulan.js) disisipkan ke
// form sebelum tombol data-kini; pilihannya berlaku untuk semua halaman.
// Tombol "Cetak setahun" (juga hanya di halaman ber-grid) menggambar semua
// bulan tahun yang dipilih menurut kalender utama aktif, lalu membuka dialog
// cetak peramban (pilih "Simpan sebagai PDF"); lihat cetakSetahun di bawah.
//
//   cetakHarian (opsional): fungsi yang mengembalikan adaptor sistem untuk
//     ui/cetak-harian.js. Memunculkan tombol "Sobek" (kalender sobek A6, satu
//     lembar per hari) dan "Almanak A5" (buku, satu halaman per hari), dicetak
//     oleh cetakBuku (ui/cetak-buku.js). info untuk penyusun lembar = { utama,
//     nama, tahun, jdAwal, jdAkhir, bulan: [{ nomor, nama, jdAwal, jdAkhir }] }:
//     tahun kalender utama yang dipilih, dari hari pertama bulan ke-1 sampai
//     sehari sebelum tahun berikutnya.
// Saat kalender utama diganti, halaman pindah ke bulan kalender baru yang
// memuat hari ini (bila sedang tampil) atau pertengahan bulan yang tampil.
function pasangFormKalender({ kalender, render, kunciSimpan = null,
                              form = "form-filter", pilihKalender = "select-kalender",
                              pilihBulan = "select-bulan", isiTahun = "input-tahun",
                              labelBulan = "label-bulan", labelTahun = "label-tahun",
                              cetakHarian = null }) {
    document.addEventListener("DOMContentLoaded", () => {
        const elForm = document.getElementById(form);
        const elKalender = document.getElementById(pilihKalender);
        const elBulan = document.getElementById(pilihBulan);
        const elTahun = document.getElementById(isiTahun);
        const kodeKalender = Object.keys(kalender);

        const simpanan = {
            baca() { try { return kunciSimpan && localStorage.getItem(kunciSimpan); } catch { return null; } },
            tulis(kode) { try { if (kunciSimpan) localStorage.setItem(kunciSimpan, kode); } catch { /* abaikan */ } },
        };

        let aktif = kodeKalender.includes(simpanan.baca()) ? simpanan.baca() : kodeKalender[0];
        const def = () => kalender[aktif];
        const tahunMin = () => def().tahunMin ?? 1;
        const namaBulan = tahun => {
            const { namaBulan } = def();
            return typeof namaBulan === "function" ? namaBulan(tahun) : namaBulan;
        };
        const jumlahBulan = tahun => namaBulan(tahun).length;

        // pilihan bulan diisi ulang hanya bila daftarnya berubah (kalender atau tahun lain)
        let isiPilihan = "";
        const isiPilihanBulan = tahun => {
            const html = namaBulan(tahun).map((nama, i) => `<option value="${i + 1}">${def().namaBernomor ? "" : `${i + 1}. `}${nama}</option>`).join("");
            if (html !== isiPilihan) { elBulan.innerHTML = html; isiPilihan = html; }
        };

        const baca = () => [parseInt(elBulan.value), parseInt(elTahun.value)];
        const valid = (bulan, tahun) => Number.isInteger(bulan) && Number.isInteger(tahun)
            && tahun >= tahunMin() && bulan >= 1 && bulan <= jumlahBulan(tahun);
        const tulis = (bulan, tahun) => {
            isiPilihanBulan(tahun);
            elBulan.value = String(bulan);
            elTahun.value = String(tahun);
        };
        const jangkauan = (bulan, tahun) => {
            const { awalBulan } = def();
            const jdAwal = awalBulan(bulan, tahun);
            const jdBerikut = bulan < jumlahBulan(tahun) ? awalBulan(bulan + 1, tahun) : awalBulan(1, tahun + 1);
            return { jdAwal, jdAkhir: jdBerikut - 1 };
        };
        const gambar = (bulan, tahun) => render({ utama: aktif, bulan, tahun, ...jangkauan(bulan, tahun) });

        // isi label sesuai kalender aktif (pilihan bulan diisi oleh tulis)
        const siapkanForm = () => {
            const { label, labelTahun: teksTahun = label } = def();
            isiPilihan = "";
            isiElemen(labelBulan, `Bulan ${label}:`);
            isiElemen(labelTahun, `Tahun ${teksTahun}:`);
            elTahun.min = String(tahunMin());
        };
        const keJd = jd => {
            const { bulan, tahun } = def().jd2bulan(jd);
            tulis(bulan, Math.max(tahun, tahunMin()));
        };

        const tampilkan = () => {
            let [bulan, tahun] = baca();
            if (Number.isInteger(tahun) && tahun < tahunMin()) tahun = tahunMin();   // terlalu kecil: batas bawah
            if (Number.isInteger(bulan) && Number.isInteger(tahun)) {
                bulan = Math.min(bulan, jumlahBulan(tahun));   // tahun lain bisa punya bulan lebih sedikit
                tulis(bulan, tahun);
            }
            if (valid(bulan, tahun)) gambar(bulan, tahun);
        };

        // satuan "bulan" melewati batas tahun; satuan "tahun" mempertahankan bulan
        const geser = (satuan, arah) => {
            let [bulan, tahun] = baca();
            if (!Number.isInteger(bulan) || !Number.isInteger(tahun)) return;
            if (satuan === "tahun") {
                const { pindahTahun } = def();
                tahun += arah;
                if (tahun >= tahunMin()) {
                    bulan = pindahTahun ? pindahTahun(bulan, tahun - arah, tahun) : bulan;
                    bulan = Math.min(bulan, jumlahBulan(tahun));
                }
            } else {
                bulan += arah;
                if (bulan > jumlahBulan(tahun)) { bulan = 1; tahun += 1; }
                else if (bulan < 1) { tahun -= 1; if (tahun >= tahunMin()) bulan = jumlahBulan(tahun); }
            }
            if (!valid(bulan, tahun)) return;
            tulis(bulan, tahun);
            gambar(bulan, tahun);
        };

        const gantiKalender = kode => {
            const [bulan, tahun] = baca();
            // hari ini bila sedang tampil, selain itu pertengahan bulan yang tampil
            const kini = jdHariIni();
            let jdTengah = kini;
            if (valid(bulan, tahun)) {
                const { jdAwal, jdAkhir } = jangkauan(bulan, tahun);
                if (kini < jdAwal || kini > jdAkhir) jdTengah = Math.floor((jdAwal + jdAkhir) / 2) + 0.5;
            }
            aktif = kode;
            simpanan.tulis(kode);
            siapkanForm();
            keJd(jdTengah);
            tampilkan();
        };

        elKalender.innerHTML = kodeKalender
            .map(kode => `<option value="${kode}">${kalender[kode].nama}</option>`).join("");
        elKalender.value = aktif;
        siapkanForm();
        keJd(jdHariIni());
        tampilkan();

        // pilihan tata letak grid (hanya di halaman yang memuat ui/grid-bulan.js)
        if (typeof tataLetakKalender === "function") {
        const wadahTata = document.createElement("div");
        wadahTata.className = "d-flex align-items-center gap-2";
        wadahTata.innerHTML = `<label for="select-tata-letak" class="form-label text-nowrap mb-0">Tata letak:</label>
            <select id="select-tata-letak" class="form-select form-select-sm w-auto">
                <option value="mendatar">mendatar</option><option value="menurun">menurun</option>
            </select>`;
        elForm.insertBefore(wadahTata, elForm.querySelector("[data-kini]"));
        const elTata = wadahTata.querySelector("select");
        elTata.value = tataLetakKalender();
        elTata.addEventListener("change", () => { simpanTataLetakKalender(elTata.value); tampilkan(); });

        // tombol cetak: tombol dimatikan selama menyiapkan, lalu dialog cetak dibuka
        const pasangTombolCetak = (teks, keterangan, siapkan) => {
            const tombol = document.createElement("button");
            tombol.type = "button";
            tombol.className = "btn btn-sm btn-outline-secondary px-3";
            tombol.textContent = teks;
            tombol.title = `${keterangan} (pilih \u201cSimpan sebagai PDF\u201d)`;
            elForm.appendChild(tombol);
            tombol.addEventListener("click", () => {
                const [bulan, tahun] = baca();
                if (!valid(bulan, tahun) || tombol.disabled) return;
                tombol.disabled = true;
                tombol.textContent = "Menyiapkan\u2026";
                const kemajuan = (n, jumlah) => { tombol.textContent = `Menyiapkan ${n}/${jumlah}\u2026`; };
                const pulih = () => { tombol.disabled = false; tombol.textContent = teks; };
                setTimeout(async () => {      // beri kesempatan tombol berubah dulu
                    try {
                        await siapkan(bulan, tahun, kemajuan);
                        pulih();
                        window.print();
                    } catch (e) {
                        pulih();
                        console.error(e);
                    }
                }, 30);
            });
        };

        pasangTombolCetak("Cetak setahun", "Semua bulan tahun ini dalam satu dokumen", (bulan, tahun) => {
            try {
                const daftarBulan = Array.from({ length: jumlahBulan(tahun) }, (_, i) => i + 1);
                cetakSetahun(daftarBulan.map(b => () => gambar(b, tahun)), `${def().nama} ${tahun}`);
            } finally {
                gambar(bulan, tahun);       // kembalikan bulan yang sedang tampil
            }
        });

        if (cetakHarian && typeof cetakBuku === "function" && typeof lembarSobek === "function") {
            const infoTahun = tahun => {
                const bulan = namaBulan(tahun).map((nama, i) => ({ nomor: i + 1, nama, ...jangkauan(i + 1, tahun) }));
                return { utama: aktif, nama: def().nama, tahun, bulan,
                         jdAwal: bulan[0].jdAwal, jdAkhir: bulan[bulan.length - 1].jdAkhir };
            };
            const KERTAS = { sobek: { lebar: 105, tinggi: 148 }, almanak: { lebar: 148, tinggi: 210 } };
            const JUDUL = { sobek: "Kalender sobek", almanak: "Almanak" };
            const PENYUSUN = { sobek: lembarSobek, almanak: lembarAlmanak };
            for (const [jenis, teks, keterangan] of [
                ["sobek", "Sobek", "Kalender sobek A6, satu lembar per hari selama setahun"],
                ["almanak", "Almanak A5", "Almanak tahunan A5, satu halaman per hari"]]) {
                pasangTombolCetak(teks, keterangan, (bulan, tahun, kemajuan) => {
                    const info = infoTahun(tahun);
                    return cetakBuku({ judul: `${JUDUL[jenis]} ${def().nama} ${tahun}`, kertas: KERTAS[jenis],
                                       kelas: `buku-${jenis}`, lembar: PENYUSUN[jenis](cetakHarian(), info), kemajuan });
                });
            }
        }
        }

        elForm.addEventListener("submit", e => { e.preventDefault(); tampilkan(); });
        elKalender.addEventListener("change", () => gantiKalender(elKalender.value));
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
            tombol.addEventListener("click", () => { keJd(jdHariIni()); tampilkan(); });
        });
    });
}

// Cetak setahun: setiap fungsi di `gambarBulan` menggambar satu bulan ke elemen
// halaman yang biasa. Sesudah tiap bulan digambar (dan teksnya dipaskan),
// semua <div class="container"> halaman (kecuali yang d-print-none) disalin ke
// <div id="cetak-tahunan">, satu bulan satu "halaman-cetak". Salinan sengaja
// memakai id yang sama agar gaya CSS ber-id tetap berlaku; karena wadah ini
// diletakkan di akhir <body>, getElementById tetap menemukan elemen asli.
// Saat dicetak, body.mode-cetak-tahunan hanya menampilkan wadah ini.
// Setiap bulan disusun di dalam .halaman-isi, lalu diperkecil seragam
// (transform: scale; .halaman-cetak di luarnya diberi ukuran hasil skala) agar
// muat satu halaman A3 tegak (margin 10 mm). Lebar susunannya paling sedikit
// selebar tampilan web desktop (LEBAR_CETAK_PX); bila bulan itu terlalu tinggi
// untuk kertas, susunan dilebarkan (blok koran mendapat kolom lebih banyak)
// sampai perbandingan tinggi : lebarnya sama dengan kertas, supaya kertas
// terisi penuh ke dua arah:
// tata letak dan proporsinya sama dengan di web. Karena lebarnya tetap dalam
// px, hasil cetak tidak bergantung pada lebar jendela atau kertas, dan teks
// salinan cukup dipaskan sekali. Wadah dibuang setelah cetak selesai (afterprint).
const LEBAR_CETAK_PX = 1320;          // lebar .container Bootstrap terlebar (≥ 1400 px)

function cetakSetahun(gambarBulan, judul = "") {
    document.getElementById("cetak-tahunan")?.remove();
    const wadah = document.createElement("div");
    wadah.id = "cetak-tahunan";
    const sumber = () => [...document.body.children]
        .filter(el => el.matches("div.container") && !el.matches(".d-print-none") && el !== wadah);

    for (const gambar of gambarBulan) {
        gambar();
        const halaman = document.createElement("div");
        halaman.className = "halaman-cetak";
        const isi = document.createElement("div");
        isi.className = "halaman-isi";
        isi.style.width = `${LEBAR_CETAK_PX}px`;
        halaman.appendChild(isi);
        for (const el of sumber()) {
            const salinan = el.cloneNode(true);
            // nilai <select>/<input> tidak ikut tersalin oleh cloneNode
            const asli = el.querySelectorAll("select, input");
            salinan.querySelectorAll("select, input").forEach((s, i) => { s.value = asli[i].value; });
            isi.appendChild(salinan);
        }
        wadah.appendChild(halaman);
    }
    const gayaKertas = document.createElement("style");
    gayaKertas.textContent = "@page { size: A3 portrait; margin: 10mm; }";
    document.head.appendChild(gayaKertas);
    document.body.appendChild(wadah);
    document.body.classList.add("mode-cetak-tahunan");
    if (typeof pasGrid === "function") wadah.querySelectorAll(".outer-table").forEach(pasGrid);

    // ukuran isi kertas dalam px (A3 tegak 297 × 420 mm dikurangi margin 2 × 10 mm)
    const ukur = document.createElement("div");
    ukur.style.cssText = "position:absolute; visibility:hidden; width:277mm; height:400mm";
    document.body.appendChild(ukur);
    const lebarKertas = ukur.offsetWidth, tinggiKertas = ukur.offsetHeight;
    ukur.remove();
    const rasioKertas = tinggiKertas / lebarKertas;
    const paskan = isi => { if (typeof pasGrid === "function") isi.querySelectorAll(".outer-table").forEach(pasGrid); };
    const tinggiPada = (isi, lebar) => { isi.style.width = `${lebar}px`; return isi.offsetHeight; };
    for (const isi of wadah.querySelectorAll(".halaman-isi")) {
        // lebar terkecil (≥ LEBAR_CETAK_PX) yang tinggi/lebarnya tidak melebihi rasio kertas;
        // tinggi turun bila lebar bertambah, jadi cukup pencarian biner
        let lebar = LEBAR_CETAK_PX;
        if (tinggiPada(isi, lebar) / lebar > rasioKertas) {
            let bawah = lebar, atas = lebar * 4;
            while (atas - bawah > 8) {
                const tengah = Math.round((bawah + atas) / 2);
                if (tinggiPada(isi, tengah) / tengah > rasioKertas) bawah = tengah; else atas = tengah;
            }
            lebar = atas;
            tinggiPada(isi, lebar);
            paskan(isi);                    // pasang ulang teks sel untuk lebar baru
        }
        const tinggi = isi.offsetHeight;
        const skala = Math.floor(Math.min(lebarKertas / lebar, tinggiKertas / tinggi) * 0.995 * 1000) / 1000;
        isi.style.transform = `scale(${skala})`;
        isi.parentElement.style.width = `${lebar * skala}px`;
        isi.parentElement.style.height = `${tinggi * skala}px`;
    }

    const judulLama = document.title;
    if (judul) document.title = judul;          // nama berkas PDF bawaan
    const bersihkan = () => {
        window.removeEventListener("afterprint", bersihkan);
        document.body.classList.remove("mode-cetak-tahunan");
        wadah.remove();
        gayaKertas.remove();
        document.title = judulLama;
    };
    window.addEventListener("afterprint", bersihkan);
    return wadah;
}