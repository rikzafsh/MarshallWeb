// =============================================================================
// ui/halaman.js - pembantu DOM umum untuk halaman kalender
//
// Butuh: inti/tanggal.js (jdHariIni, jd2greg, jd2hariPekan), inti/format.js (superscript)
// =============================================================================

// Isi innerHTML elemen ber-id tertentu; diam saja bila elemen tidak ada
function isiElemen(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

// ---------------------------------------------------------------------------
// Tabel periode menurut kalender utama
//
// Keterangan rentang tiap kalender ditulis sebagai keping:
//   keping = { kode: { judul, isi, ringkas?, catatan? } | { html } }
//     judul    nama kalender (huruf kapital di tampilan); boleh kosong
//     isi      rentang tanggal/bulan/tahun
//     ringkas  (opsional) isi singkat untuk sel utama, mis. bulan dan tahun saja
//     catatan  (opsional) teks kecil di bawahnya, hanya di sel utama
//     html     keping tetap (tidak ikut ditukar), ditulis apa adanya
//   sel = { idElemen: [kode, ...] }; sel "periode-utama" berisi kalender rumah
//   halaman (mis. jawa). Bila kalender utama yang dipilih lain, kepingnya
//   bertukar tempat dengan keping rumah. Kode utama yang tidak punya keping
//   diabaikan (sel utama tetap berisi rumah).
// ---------------------------------------------------------------------------
function isiTabelPeriodeUtama({ utama, rumah, keping, sel }) {
    const pakai = keping[utama] && !keping[utama].html ? utama : rumah;
    const tukar = k => k === pakai ? rumah : k === rumah ? pakai : k;
    const kecil = k => {
        const x = keping[k];
        if (!x) return "";
        if (x.html !== undefined) return x.html;
        return `${x.judul ? `<span class="fw-bold text-uppercase d-block">${x.judul}</span>` : ""}
            <span class="d-block mb-1">${x.isi}</span>`;
    };
    const besar = k => {
        const x = keping[k];
        return `${x.judul ? `<span class="fw-bold text-uppercase d-block mb-1">${x.judul}</span>` : ""}
            <span class="judul-utama">${x.ringkas || x.isi}</span>
            ${x.catatan ? `<span class="d-block catatan-utama">${x.catatan}</span>` : ""}`;
    };
    for (const [id, kode] of Object.entries(sel)) {
        isiElemen(id, id === "periode-utama" ? besar(pakai) : kode.map(tukar).map(kecil).join(""));
    }
}

// Keping dari keluaran htmlKolom* halaman yang berbentuk
// `<span class="judul-…">judul</span><br>rincian`: judul menjadi isi ringkas sel
// utama, rincian menjadi catatannya
function kepingDariJudul(judul, html) {
    const m = html.match(/<span class="judul-[^"]*">([\s\S]*?)<\/span>\s*<br>([\s\S]*)/);
    if (!m) return { judul, isi: html };
    const rincian = m[2].trim();
    return { judul, isi: rincian ? `${m[1]}<br>${rincian}` : m[1], ringkas: m[1], catatan: rincian || undefined };
}

// Bulan dan tahun Gregorian saja bila awal dan akhir tampilan di bulan yang sama
// (untuk keping.ringkas); namaBulan[1..12]
function ringkasGregorian(jdAwal, jdAkhir, namaBulan, keGreg = jd2greg) {
    const a = keGreg(jdAwal), b = keGreg(jdAkhir);
    if (a.month !== b.month || a.year !== b.year) return null;
    let dom = "";                        // huruf dominikal bila halaman memuat fungsinya
    try { dom = superscript(jd2dominicalLetter(jdAwal).hurufTahun); } catch { /* tanpa huruf dominikal */ }
    return `${superscript(a.month)}${namaBulan[a.month]}<br>${a.year}${dom}`;
}

// ---------------------------------------------------------------------------
// Nomor pekan menurut tahun kalender utama
//
// Pekan 1 = pekan (Ahad-Sabtu) yang memuat hari pertama tahun. jd = Ahad awal
// baris grid; tahunnya diambil dari Sabtu akhir baris. Hari pertama tahun dicari
// dari awal tiap bulan tahun itu, jadi berlaku juga bila tahun tidak mulai di
// bulan ke-1 (mis. Saka Bali mulai sasih kadasa). kal = KALENDER_UTAMA[kode].
// ---------------------------------------------------------------------------
const _awalTahunKalender = new Map();
function awalTahunKalender(kal, tahun) {
    if (!_awalTahunKalender.has(kal)) _awalTahunKalender.set(kal, new Map());
    const simpan = _awalTahunKalender.get(kal);
    if (simpan.has(tahun)) return simpan.get(tahun);
    const banyak = (typeof kal.namaBulan === "function" ? kal.namaBulan(tahun) : kal.namaBulan).length;
    let awal = Infinity;
    for (let b = 1; b <= banyak; b++) {
        try {
            const jd = kal.awalBulan(b, tahun);
            if (Number.isFinite(jd) && kal.jd2bulan(jd).tahun === tahun) awal = Math.min(awal, jd);
        } catch { /* bulan tidak ada pada tahun itu */ }
    }
    simpan.set(tahun, awal);
    return awal;
}

function pekanTahunKalender(jd, kal) {
    try {
        const awal = awalTahunKalender(kal, kal.jd2bulan(jd + 6).tahun);
        if (!Number.isFinite(awal)) return null;
        return Math.round((jd2midnight(jd) - (awal - jd2hariPekan(awal))) / 7) + 1;
    } catch {
        return null;
    }
}

// Baris "pekan n" untuk kolom kiri grid (di dalam .vertikal), menurut kalender
// utama halaman (KALENDER_UTAMA[utama])
function htmlPekanUtama(jd, utama) {
    const kal = typeof KALENDER_UTAMA !== "undefined" ? KALENDER_UTAMA[utama] : null;
    const n = kal ? pekanTahunKalender(jd, kal) : null;
    return n ? `<span class="d-block text-muted pekan-utama">pekan ${n}</span>` : "";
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
//       tahunMaks       (opsional) tahun terbesar (kalender bertabel), bawaan tanpa batas
//       windu(tahun)    (opsional) -> { awal, akhir }: tahun pertama dan terakhir
//                       windu yang memuat tahun itu (cetak bulanan per windu)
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
//
// Cetak (dipicu alat cetak, cetak.html, lewat alamat halaman):
//   ?cetak=bulanan|sobek|almanak&utama=<kode>&tahun=<n>&tata=mendatar|menurun
//   bulanan  satu bulan satu halaman A3 (cetakBulanan di bawah); cakupan=
//            tahun (bawaan) | bulan (&bulan=) | rentangBulan (&bulan=&tahunAkhir=
//            &bulanAkhir=) | rentangTahun (&tahunAkhir=) | windu (def().windu);
//            cetak=setahun sama dengan bulanan cakupan tahun
//   sobek    kalender sobek A6, satu lembar per hari (ui/cetak-harian.js lembarSobek)
//   almanak  almanak A5, satu halaman per hari (lembarAlmanak)
// utama dan tata tidak disimpan sebagai pilihan pengguna; tahun kosong = tahun
// berjalan. Selama menyiapkan, layar kemajuan menutupi halaman; sesudahnya
// dialog cetak peramban dibuka (pilih "Simpan sebagai PDF").
//
//   cetakHarian (opsional): fungsi yang mengembalikan adaptor sistem untuk
//     ui/cetak-harian.js (dibutuhkan sobek dan almanak). info untuk penyusun
//     lembar = { utama, nama, tahun, jdAwal, jdAkhir, bulan: [{ nomor, nama,
//     jdAwal, jdAkhir }] }: tahun kalender utama yang dipilih, dari hari pertama
//     bulan ke-1 sampai sehari sebelum tahun berikutnya.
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
        const tahunMaks = () => def().tahunMaks ?? Infinity;
        const batasiTahun = tahun => Math.min(Math.max(tahun, tahunMin()), tahunMaks());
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
            && tahun >= tahunMin() && tahun <= tahunMaks() && bulan >= 1 && bulan <= jumlahBulan(tahun);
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
            elTahun.max = Number.isFinite(tahunMaks()) ? String(tahunMaks()) : "";
        };
        const keJd = jd => {
            const { bulan, tahun } = def().jd2bulan(jd);
            tulis(bulan, batasiTahun(tahun));
        };

        const tampilkan = () => {
            let [bulan, tahun] = baca();
            if (Number.isInteger(tahun)) tahun = batasiTahun(tahun);   // di luar batas: batas bawah/atas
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
                if (tahun >= tahunMin() && tahun <= tahunMaks()) {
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

        // Daftar [bulan, tahun] untuk cetak bulanan menurut cakupan:
        //   tahun         semua bulan tahun itu
        //   bulan         satu bulan (bulan)
        //   rentangBulan  bulan tahun .. bulanAkhir tahunAkhir
        //   rentangTahun  semua bulan tahun .. tahunAkhir
        //   windu         semua bulan windu yang memuat tahun itu (def().windu)
        const cakupanBulanan = (cakupan, tahun, angka) => {
            const { nama, label } = def();
            const namaBulanKe = (b, t) => namaBulan(t)[b - 1];
            const cekBulan = (b, t) => {
                if (!Number.isInteger(b) || b < 1 || b > jumlahBulan(t)) {
                    throw new Error(`Tahun ${label} ${t} hanya punya bulan ke-1 sampai ke-${jumlahBulan(t)}.`);
                }
            };
            const semuaBulan = (t1, t2) => {
                const hasil = [];
                for (let t = t1; t <= t2; t++) for (let b = 1; b <= jumlahBulan(t); b++) hasil.push([b, t]);
                return hasil;
            };
            let daftar, keterangan;
            if (cakupan === "tahun") {
                daftar = semuaBulan(tahun, tahun);
                keterangan = `${tahun}`;
            } else if (cakupan === "bulan") {
                const b = angka("bulan");
                cekBulan(b, tahun);
                daftar = [[b, tahun]];
                keterangan = `${namaBulanKe(b, tahun)} ${tahun}`;
            } else if (cakupan === "rentangBulan" || cakupan === "rentangTahun") {
                const t2 = angka("tahunAkhir");
                if (!Number.isInteger(t2) || t2 < tahun) throw new Error("Tahun akhir harus diisi dan tidak lebih kecil dari tahun awal.");
                if (t2 > tahunMaks()) throw new Error(`Tahun terbesar untuk ${def().nama} adalah ${tahunMaks()}.`);
                if (cakupan === "rentangTahun") {
                    daftar = semuaBulan(tahun, t2);
                    keterangan = `${tahun}\u2013${t2}`;
                } else {
                    const b1 = angka("bulan"), b2 = angka("bulanAkhir");
                    cekBulan(b1, tahun);
                    cekBulan(b2, t2);
                    if (t2 === tahun && b2 < b1) throw new Error("Bulan akhir tidak boleh sebelum bulan awal.");
                    daftar = semuaBulan(tahun, t2).filter(([b, t]) => (t > tahun || b >= b1) && (t < t2 || b <= b2));
                    keterangan = `${namaBulanKe(b1, tahun)} ${tahun} \u2013 ${namaBulanKe(b2, t2)} ${t2}`;
                }
            } else if (cakupan === "windu") {
                if (!def().windu) throw new Error(`Kalender ${nama} tidak mempunyai windu.`);
                const { awal, akhir } = def().windu(tahun);
                daftar = semuaBulan(Math.max(awal, tahunMin()), akhir);
                keterangan = `windu ${awal}\u2013${akhir}`;
            } else {
                throw new Error(`Cakupan "${cakupan}" tidak dikenal.`);
            }
            if (daftar.length > CETAK_BULANAN_MAKS) {
                throw new Error(`Terlalu banyak bulan (${daftar.length}); paling banyak ${CETAK_BULANAN_MAKS} bulan sekali cetak.`);
            }
            return { daftar, keterangan };
        };

        // --- cetak atas permintaan alat cetak (parameter alamat) ---
        const minta = new URLSearchParams(location.search);
        const jenisCetak = minta.get("cetak");
        if (jenisCetak) {
            const layar = layarCetak();
            setTimeout(async () => {
                try {
                    const kode = minta.get("utama");
                    if (kode && kodeKalender.includes(kode)) {
                        aktif = kode;
                        elKalender.value = kode;
                        siapkanForm();
                    }
                    const tata = minta.get("tata");
                    if ((tata === "mendatar" || tata === "menurun") && typeof tataLetakKalender === "function") {
                        tataLetakSementara = tata;
                    }
                    const angka = nama => parseInt(minta.get(nama));
                    const tahun = Number.isInteger(angka("tahun")) ? angka("tahun") : def().jd2bulan(jdHariIni()).tahun;
                    if (tahun < tahunMin()) throw new Error(`Tahun terkecil untuk ${def().nama} adalah ${tahunMin()}.`);
                    if (tahun > tahunMaks()) throw new Error(`Tahun terbesar untuk ${def().nama} adalah ${tahunMaks()}.`);
                    tulis(1, tahun);
                    tampilkan();
                    const judul = { bulanan: "Kalender", setahun: "Kalender", sobek: "Kalender sobek", almanak: "Almanak" }[jenisCetak];
                    if (!judul) throw new Error(`Jenis cetak "${jenisCetak}" tidak dikenal.`);

                    if (jenisCetak === "bulanan" || jenisCetak === "setahun") {
                        const { daftar, keterangan } = cakupanBulanan(minta.get("cakupan") || "tahun", tahun, angka);
                        const teks = `kalender ${def().nama} ${keterangan}`;
                        layar.tulis(`Menyiapkan ${teks}\u2026`);
                        await new Promise(r => setTimeout(r, 30));
                        await cetakBulanan(daftar.map(([b, t]) => () => gambar(b, t)), `${def().nama} ${keterangan}`,
                                           (n, jumlah) => layar.tulis(`Menyiapkan ${teks}: ${n}/${jumlah} bulan\u2026`));
                        tulis(...daftar[0]);
                        gambar(...daftar[0]);
                    } else {
                        layar.tulis(`Menyiapkan ${judul.toLowerCase()} ${def().nama} ${tahun}\u2026`);
                        if (!cetakHarian || typeof cetakBuku !== "function" || typeof lembarSobek !== "function") {
                            throw new Error("Halaman ini belum mendukung kalender sobek dan almanak.");
                        }
                        const bulan = namaBulan(tahun).map((nama, i) => ({ nomor: i + 1, nama, ...jangkauan(i + 1, tahun) }));
                        const info = { utama: aktif, nama: def().nama, tahun, bulan,
                                       jdAwal: bulan[0].jdAwal, jdAkhir: bulan[bulan.length - 1].jdAkhir };
                        const KERTAS = { sobek: { lebar: 105, tinggi: 148 }, almanak: { lebar: 148, tinggi: 210 } };
                        const PENYUSUN = { sobek: lembarSobek, almanak: lembarAlmanak };
                        await cetakBuku({ judul: `${judul} ${def().nama} ${tahun}`, kertas: KERTAS[jenisCetak],
                                          kelas: `buku-${jenisCetak}`, lembar: PENYUSUN[jenisCetak](cetakHarian(), info),
                                          kemajuan: (n, jumlah) => layar.tulis(`Menyiapkan ${judul.toLowerCase()} ${def().nama} ${tahun}: ${n}/${jumlah}\u2026`) });
                    }
                    layar.selesai();
                    window.print();
                } catch (e) {
                    console.error(e);
                    layar.gagal(e.message);
                }
            }, 30);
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

// Cetak bulanan (satu bulan sampai beberapa tahun): setiap fungsi di
// `gambarBulan` menggambar satu bulan ke elemen halaman yang biasa. Sesudah tiap
// bulan digambar (dan teksnya dipaskan), semua <div class="container"> halaman
// (kecuali yang d-print-none) disalin ke <div id="cetak-tahunan">, satu bulan satu
// "halaman-cetak". Salinan sengaja memakai id yang sama agar gaya CSS ber-id tetap
// berlaku; karena wadah ini diletakkan di akhir <body>, getElementById tetap
// menemukan elemen asli. Saat dicetak, body.mode-cetak-tahunan hanya menampilkan
// wadah ini.
// Setiap bulan disusun di dalam .halaman-isi, lalu diperkecil seragam
// (transform: scale; .halaman-cetak di luarnya diberi ukuran hasil skala) agar
// muat satu halaman A3 tegak (margin 10 mm). Lebar susunannya paling sedikit
// selebar tampilan web desktop (LEBAR_CETAK_PX); bila bulan itu terlalu tinggi
// untuk kertas, susunan dilebarkan (blok koran mendapat kolom lebih banyak)
// sampai perbandingan tinggi : lebarnya sama dengan kertas, supaya kertas
// terisi penuh ke dua arah. Karena lebarnya tetap dalam px, hasil cetak tidak
// bergantung pada lebar jendela atau kertas. Bulan dibuat satu per satu
// (kemajuan(selesai, jumlah)) agar peramban tidak beku; wadah dibuang setelah
// cetak selesai (afterprint).
const LEBAR_CETAK_PX = 1320;          // lebar .container Bootstrap terlebar (≥ 1400 px)
const CETAK_BULANAN_MAKS = 120;       // batas jumlah bulan sekali cetak (10 tahun)

async function cetakBulanan(gambarBulan, judul = "", kemajuan = null) {
    document.getElementById("cetak-tahunan")?.remove();
    const wadah = document.createElement("div");
    wadah.id = "cetak-tahunan";
    document.body.appendChild(wadah);
    const sumber = () => [...document.body.children]
        .filter(el => el.matches("div.container") && !el.matches(".d-print-none") && el !== wadah);

    // ukuran isi kertas dalam px (A3 tegak 297 × 420 mm dikurangi margin 2 × 10 mm)
    const ukur = document.createElement("div");
    ukur.style.cssText = "position:absolute; visibility:hidden; width:277mm; height:400mm";
    document.body.appendChild(ukur);
    const lebarKertas = ukur.offsetWidth, tinggiKertas = ukur.offsetHeight;
    ukur.remove();
    const rasioKertas = tinggiKertas / lebarKertas;
    const paskan = isi => { if (typeof pasGrid === "function") isi.querySelectorAll(".outer-table").forEach(pasGrid); };
    const tinggiPada = (isi, lebar) => { isi.style.width = `${lebar}px`; return isi.offsetHeight; };

    try {
        for (let n = 0; n < gambarBulan.length; n++) {
            gambarBulan[n]();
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
            paskan(isi);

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
            halaman.style.width = `${lebar * skala}px`;
            halaman.style.height = `${tinggi * skala}px`;

            kemajuan?.(n + 1, gambarBulan.length);
            await new Promise(r => setTimeout(r, 0));
        }
    } catch (e) {
        wadah.remove();
        throw e;
    }

    const gayaKertas = document.createElement("style");
    gayaKertas.textContent = "@page { size: A3 portrait; margin: 10mm; }";
    document.head.appendChild(gayaKertas);
    document.body.classList.add("mode-cetak-tahunan");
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

// Layar kemajuan untuk cetak dari alat cetak (tidak ikut tercetak). Sesudah
// dialog cetak dibuka, layar berganti menjadi bilah kecil dengan tombol
// "Cetak lagi" dan "Kembali ke Alat Cetak".
function layarCetak() {
    const el = document.createElement("div");
    el.id = "layar-cetak";
    el.className = "d-print-none";
    el.innerHTML = `<div class="layar-cetak-kotak"><div class="spinner-border text-primary mb-3" role="status"></div>
        <div class="layar-cetak-teks">Menyiapkan\u2026</div></div>`;
    document.body.appendChild(el);
    const teks = () => el.querySelector(".layar-cetak-teks");
    const tombol = `<a class="btn btn-sm btn-primary bg-royalBlue" href="cetak.html">Kembali ke Alat Cetak</a>`;
    return {
        tulis(isi) { teks().textContent = isi; },
        selesai() {
            el.className = "d-print-none layar-cetak-bilah";
            el.innerHTML = `<span>Dokumen sudah dikirim ke dialog cetak (pilih \u201cSimpan sebagai PDF\u201d untuk berkas PDF).</span>
                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="window.print()">Cetak lagi</button>${tombol}
                <button type="button" class="btn-close" aria-label="Tutup" onclick="this.parentElement.remove()"></button>`;
        },
        gagal(pesan) {
            el.querySelector(".spinner-border")?.remove();
            teks().innerHTML = `<b>Gagal menyiapkan cetakan.</b><br>${pesan}<div class="mt-3">${tombol}</div>`;
        },
    };
}