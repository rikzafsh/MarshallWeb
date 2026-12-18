// =============================================================================
// ui/pas-teks.js - memaskan teks satu baris ke lebar wadahnya
//
// Setiap elemen yang cocok dengan pemilih (bawaan ".pas") harus berada di dalam
// wadah berlebar tetap yang tidak membungkus teks (white-space: nowrap). Bila
// teks lebih lebar dari wadahnya:
//   1. huruf dipersempit lewat font-stretch (sampai batas regangMin, bawaan 75%,
//      sesuai sumbu lebar font variabel Junicode); tinggi huruf tetap;
//   2. bila masih belum muat, ukuran font dikecilkan secukupnya
//      (sampai batas skalaMin dari ukuran semula).
//
// pasTeks(akar)                  memaskan teks satu baris ke lebar wadahnya
// pasTinggi(elemen, tinggiMaks)  mengecilkan blok (teks + gambar, lewat CSS zoom)
//                                sampai tingginya tidak melebihi tinggiMaks
// pasangPasTeks(jalankan)        menjalankan ulang fungsi pemas otomatis setelah
//                                font termuat, saat jendela diubah ukurannya, dan
//                                sebelum/sesudah cetak
// pasangPasGrid(idTabel)         pemas siap pakai untuk grid ui/grid-bulan.js
//
// Teks mengalir (boleh lebih dari satu baris) diberi kelas ".alir" di dalam
// wadah bertinggi tetap; bila lebih tinggi dari wadahnya, blok itu dikecilkan
// lewat pasTinggi, bukan dipersempit per baris.
// =============================================================================

function pasTeks(akar, { pemilih = ".pas", regangMin = 75, skalaMin = 0.5 } = {}) {
    if (!akar) return;
    const daftar = [...akar.querySelectorAll(pemilih)];

    // kembalikan ke ukuran asli dulu supaya pengukuran tidak terpengaruh hasil lama
    for (const el of daftar) {
        el.style.fontStretch = "";
        el.style.fontSize = "";
    }

    const lebarWadah = el => {
        const wadah = el.parentElement;
        const gaya = getComputedStyle(wadah);
        return wadah.clientWidth - parseFloat(gaya.paddingLeft) - parseFloat(gaya.paddingRight);
    };
    const ukur = () => daftar
        .map(el => ({ el, lebar: el.scrollWidth, muat: lebarWadah(el) }))
        .filter(u => u.muat > 0 && u.lebar > u.muat + 0.5);

    // tahap 1: persempit huruf. Lebar teks tidak sebanding lurus dengan
    // font-stretch (pada Junicode, regangan 75% ≈ 85% lebar), jadi kemiringannya
    // ditaksir dulu, lalu dikoreksi sekali dari hasil ukur yang sebenarnya.
    const KEMIRINGAN_AWAL = 0.6;          // perubahan lebar per perubahan regangan
    const regangUntuk = (rasio, kemiringan) =>
        Math.max(regangMin, Math.min(100, Math.floor(100 - (100 * (1 - rasio)) / kemiringan)));

    const lebih = ukur();
    for (const u of lebih) {
        u.regang = regangUntuk(u.muat / u.lebar, KEMIRINGAN_AWAL);
        u.el.style.fontStretch = `${u.regang}%`;
    }
    for (const u of lebih) {
        const lebarBaru = u.el.scrollWidth;
        if (lebarBaru <= u.muat + 0.5 || u.regang <= regangMin) continue;
        const kemiringan = (1 - lebarBaru / u.lebar) / (1 - u.regang / 100);
        if (kemiringan > 0) u.el.style.fontStretch = `${regangUntuk(u.muat / u.lebar, kemiringan)}%`;
    }

    // tahap 2: perkecil font bagi yang masih belum muat
    const masihLebih = ukur();
    for (const { el, lebar, muat } of masihLebih) {
        const ukuranAsli = parseFloat(getComputedStyle(el).fontSize);
        const skala = Math.max(skalaMin, (muat / lebar) * 0.98);
        el.style.fontSize = `${(ukuranAsli * skala).toFixed(2)}px`;
    }
}

function pasTinggi(daftar, tinggiMaks, { skalaMin = 0.5, langkah = 7 } = {}) {
    const elemen = [...daftar];
    for (const el of elemen) el.style.zoom = "";
    if (!(tinggiMaks > 0)) return;

    const tinggi = el => el.getBoundingClientRect().height;
    for (const el of elemen) {
        if (tinggi(el) <= tinggiMaks + 0.5) continue;
        // cari skala terbesar yang muat (pencarian biner)
        let bawah = skalaMin, atas = 1;
        for (let i = 0; i < langkah; i++) {
            const tengah = (bawah + atas) / 2;
            el.style.zoom = String(tengah);
            if (tinggi(el) <= tinggiMaks + 0.5) bawah = tengah; else atas = tengah;
        }
        el.style.zoom = String(bawah);
    }
}

function pasangPasTeks(jalankan) {
    let tunda = null;
    const jalankanNanti = () => {
        clearTimeout(tunda);
        tunda = setTimeout(jalankan, 150);
    };

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(jalankan);
    window.addEventListener("resize", jalankanNanti);
    window.addEventListener("beforeprint", jalankan);
    window.addEventListener("afterprint", jalankan);
    // saat beralih ke/dari tata letak cetak (lebar sel mengikuti kertas)
    const mediaCetak = window.matchMedia && window.matchMedia("print");
    if (mediaCetak && mediaCetak.addEventListener) mediaCetak.addEventListener("change", jalankan);
    return jalankan;
}

// Pemas untuk grid kalender buatan renderGridBulan (dijalankan ulang otomatis):
//   1. teks sel hari dipaskan ke lebar kolomnya;
//   2. blok keterangan di sel kosong dikecilkan bila lebih tinggi dari sel hari,
//      supaya tinggi baris kalender tidak bertambah;
//   3. teks mengalir (.alir) dikecilkan bila lebih tinggi dari wadahnya.
// Mengembalikan fungsi yang dipanggil halaman setiap selesai menggambar grid.
// Grid salinan untuk cetak setahun (#cetak-tahunan, ui/halaman.js) ikut dipaskan.
function pasGrid(kalender) {
    if (!kalender) return;
    pasTeks(kalender);
    const contohSel = kalender.querySelector("td.kolom-harian:not(.sel-info) .inner-table");
    const blok = kalender.querySelectorAll("td.sel-info .sel-info-isi > *");
    pasTinggi(blok, contohSel ? contohSel.getBoundingClientRect().height : 0);
    for (const el of kalender.querySelectorAll(".alir")) pasTinggi([el], el.parentElement.clientHeight);
}

function pasangPasGrid(idTabel) {
    return pasangPasTeks(() => {
        pasGrid(document.getElementById(idTabel));
        document.querySelectorAll("#cetak-tahunan .outer-table").forEach(pasGrid);
    });
}