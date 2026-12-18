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
// Saat kalender utama diganti, halaman pindah ke bulan kalender baru yang
// memuat hari ini (bila sedang tampil) atau pertengahan bulan yang tampil.
function pasangFormKalender({ kalender, render, kunciSimpan = null,
                              form = "form-filter", pilihKalender = "select-kalender",
                              pilihBulan = "select-bulan", isiTahun = "input-tahun",
                              labelBulan = "label-bulan", labelTahun = "label-tahun" }) {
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