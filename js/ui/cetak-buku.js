"use strict";

// =============================================================================
// ui/cetak-buku.js - mesin cetak berhalaman tetap (kalender sobek, almanak)
//
// Berbeda dengan cetak setahun (ui/halaman.js, tampilan web yang diperkecil),
// di sini setiap lembar disusun khusus untuk kertasnya:
//
//   cetakBuku({ judul, kertas, kelas, lembar, kemajuan })  -> Promise
//     kertas    { lebar, tinggi } dalam mm (mis. A6 = 105 × 148)
//     kelas     kelas CSS wadah (mis. "buku-sobek"), untuk gaya khusus format
//     lembar    daftar fungsi; fungsi ke-i dipanggil dengan { nomor } (mulai 1)
//               dan mengembalikan { html, kelas } atau string html
//     kemajuan  (opsional) fungsi(selesai, jumlah) untuk menampilkan kemajuan
//
// Setiap lembar: <section class="lembar ganjil|genap"><div class="lembar-isi">.
// "ganjil" = halaman kanan (recto) bila dijilid seperti buku. Setelah disisipkan,
// isi lembar dipaskan:
//   1. teks satu baris ber-kelas .pas dipaskan ke lebar wadahnya (pasTeks);
//   2. bila isi masih lebih tinggi dari lembar, ukuran huruf bagian .lentur
//      (teks panjang yang jumlahnya berubah-ubah, mis. daftar dewasa) dikecilkan
//      bertahap sampai batas LENTUR_MIN;
//   3. bila tetap belum muat, seluruh isi lembar dikecilkan (font-size).
// Lembar dibuat bertahap (PER_TAHAP lembar sekali jalan) agar peramban tidak beku.
// Sesudah selesai, body.mode-cetak-buku hanya menampilkan wadah ini dan halaman
// kertas diatur lewat @page; wadah dibuang setelah dialog cetak ditutup.
//
// Butuh: ui/pas-teks.js (pasTeks), bila ada
// =============================================================================

const CETAK_BUKU_PER_TAHAP = 12;
const LENTUR_MIN = 0.6;
const ISI_MIN = 0.7;

function _muatLembar(isi) {
    return isi.scrollHeight <= isi.clientHeight + 0.5;
}

function pasLembar(lembar) {
    const isi = lembar.querySelector(".lembar-isi");
    if (!isi) return;
    if (typeof pasTeks === "function") pasTeks(isi);
    const lentur = [...isi.querySelectorAll(".lentur")];
    for (let s = 1; !_muatLembar(isi) && lentur.length && s > LENTUR_MIN; ) {
        s = Math.max(LENTUR_MIN, s - 0.05);
        for (const el of lentur) el.style.fontSize = `${s}em`;
    }
    for (let s = 1; !_muatLembar(isi) && s > ISI_MIN; ) {
        s = Math.max(ISI_MIN, s - 0.04);
        isi.style.fontSize = `${s}em`;
        if (typeof pasTeks === "function") pasTeks(isi);
    }
}

function cetakBuku({ judul = "", kertas, kelas = "", lembar, kemajuan = null }) {
    document.getElementById("cetak-buku")?.remove();
    const wadah = document.createElement("div");
    wadah.id = "cetak-buku";
    wadah.className = kelas;
    wadah.style.setProperty("--lebar-kertas", `${kertas.lebar}mm`);
    wadah.style.setProperty("--tinggi-kertas", `${kertas.tinggi}mm`);
    document.body.appendChild(wadah);

    const jumlah = lembar.length;
    let i = 0;
    return new Promise((selesai, gagal) => {
        const tahap = () => {
            try {
                const akhir = Math.min(jumlah, i + CETAK_BUKU_PER_TAHAP);
                const baru = [];
                for (; i < akhir; i++) {
                    const hasil = lembar[i]({ nomor: i + 1 });
                    const { html, kelas: kelasLembar = "" } = typeof hasil === "string" ? { html: hasil } : hasil;
                    const el = document.createElement("section");
                    el.className = `lembar ${(i + 1) % 2 ? "ganjil" : "genap"} ${kelasLembar}`.trim();
                    el.innerHTML = `<div class="lembar-isi">${html}</div>`;
                    wadah.appendChild(el);
                    baru.push(el);
                }
                baru.forEach(pasLembar);
                kemajuan?.(i, jumlah);
                if (i < jumlah) { setTimeout(tahap, 0); return; }
                siapCetak();
                selesai(wadah);
            } catch (e) {
                wadah.remove();
                gagal(e);
            }
        };
        setTimeout(tahap, 0);
    });

    function siapCetak() {
        const gayaKertas = document.createElement("style");
        gayaKertas.textContent = `@page { size: ${kertas.lebar}mm ${kertas.tinggi}mm; margin: 0; }`;
        document.head.appendChild(gayaKertas);
        document.body.classList.add("mode-cetak-buku");
        const judulLama = document.title;
        if (judul) document.title = judul;          // nama berkas PDF bawaan
        const bersihkan = () => {
            window.removeEventListener("afterprint", bersihkan);
            document.body.classList.remove("mode-cetak-buku");
            wadah.remove();
            gayaKertas.remove();
            document.title = judulLama;
        };
        window.addEventListener("afterprint", bersihkan);
    }
}