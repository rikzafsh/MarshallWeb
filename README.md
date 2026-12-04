# Marshall — Kalender Jawa Mataraman Berbasis Web

Halaman statis (HTML + JavaScript biasa, tanpa build). Bisa dibuka langsung
dari disk (`file://`) maupun lewat server.

## Struktur

```
jawa.html                 halaman Kalender Jawa Mataraman
index.html                halaman statis lama (Juli 2025)
css/
  dasar.css               font, navbar & form, tipografi — semua halaman
  kalender.css            tabel periode, grid bulan, sel, blok koran
  kalender-jawa.css       khusus jawa.html
js/
  inti/                   tidak bergantung pada apa pun
    format.js             pad2, superscript, subscript, bernomor, formatGreg, namaArah, …
    tanggal.js            JD <-> Gregorian, jd2midnight, jd2hariPekan, huruf dominikal
  sistem/                 perhitungan kalender (tanpa DOM)
    pawukon.js            nomor pawukon, wuku, wara 1–10, pancasuda, rakam, neptu
    jawa.js               jawa2jd/jd2jawa, windu, kurup, jaman, siklus tahun, naga
    masa.js               måså wuku, pranåtå måṅså, saṅgråhå, pali, purwå måså
    hijriah.js            Hijriah dari tabel KHGT
  data/                   daftar nama dan teks (tanpa logika)
    nama-jawa.js          nama unsur kalender Jawa, wariga gĕmĕt, alamat
    nama-jyotisa.js       nama Jawa Kuno/jyotisa — belum dimuat (untuk modul astronomi)
  primbon/
    primbon.js            fungsi primbon + DAFTAR_PRIMBON
    hari-baik-aturan.js   FAKTOR dan ATURAN_KEGUNAAN
    hari-baik-mesin.js    penilaian hari baik (SAW)
    daftar-kegiatan.js    kegiatan yang ditampilkan
  ui/                     komponen tampilan umum
    halaman.js            isiElemen, pasangFormBulan
    grid-bulan.js         renderGridBulan, htmlKoran
    pas-teks.js           pasTeks, pasTinggi: sel berukuran tetap, teks dipersempit/dikecilkan
  halaman/
    jawa.js               penyusun jawa.html (hanya bagian khusus Jawa)
  vendor/
    khgt-browser.js       tabel KHGT (26-6-2025 s.d. 10-7-2317)
tests/                    uji Node tanpa dependensi
sengkalan/                aplikasi sengkalan (terpisah)
assets/                   logo, data sengkalan
```

### Aturan antarlapisan

Urutan muat: **inti → sistem → vendor → data → primbon → ui → halaman**.
Sebuah berkas hanya boleh memakai berkas yang dimuat sebelumnya, dan
kepala tiap berkas mencatat kebutuhannya (`// Butuh: …`).

- `sistem/` dan `primbon/` tidak menyentuh DOM, sehingga bisa diuji di Node.
- `ui/` tidak tahu sistem kalender apa pun; semua yang khusus kalender
  diberikan oleh berkas di `halaman/`.
- Semua tanggal dipertukarkan sebagai Julian Day (JD) tengah malam
  (berakhiran ,5).

## Menambah halaman kalender baru

Contoh: kalender Bali di `bali.html`.

1. **Perhitungan** → `js/sistem/bali.js`: konversi `bali2jd` / `jd2bali` dan
   unsur-unsurnya. Pakai ulang `sistem/pawukon.js` bila perlu.
2. **Nama** → `js/data/nama-bali.js`.
3. **Penyusun halaman** → `js/halaman/bali.js`:

   ```js
   "use strict";

   function htmlSelHari(jd) { /* isi satu sel */ }

   function renderKalender(bulan, tahun) {
       const jdAwal = bali2jd(1, bulan, tahun);
       const jumlahHari = /* … */;

       isiElemen("judul-periode", /* … */);

       renderGridBulan({
           thead: document.querySelector("#header-kalender"),
           tbody: document.querySelector("#outer-calendar tbody"),
           jdAwal, jumlahHari,
           judulHari: ["Redité", "Soma", "Anggara", "Buda", "Wraspati", "Sukra", "Saniscara"],
           htmlSel: htmlSelHari,
           kolomKiri: null,        // atau fungsi(jd) untuk kolom di kiri tiap baris
           blokInfo: [],           // HTML untuk sel kosong
       });
   }

   pasangFormBulan({
       render: renderKalender,
       awal: () => ({ bulan: /* bulan hari ini */, tahun: /* … */ }),   // dibuka saat dimuat
       tahunMin: 1,                  // batas bawah tahun
       jumlahBulan: tahun => 12,     // bila jumlah bulan per tahun bisa berbeda
   });
   ```

4. **Halaman** → `bali.html`: salin kerangka `jawa.html` (navbar, form,
   `#outer-calendar`), muat `css/dasar.css`, `css/kalender.css`, dan gaya
   khususnya. Muat hanya skrip yang dibutuhkan, dengan urutan di atas.
   Tombol turun/naik cukup diberi atribut `data-geser="bulan:-1"`,
   `"bulan:1"`, `"tahun:-1"`, atau `"tahun:1"`; tombol kembali ke bulan
   berjalan diberi `data-kini`. `pasangFormBulan` memasang semuanya.
5. **Uji** → tambahkan `"bali.html"` ke `HALAMAN` di `tests/uji-struktur.js`.

## Menambah fungsi primbon

Tulis fungsinya di `js/primbon/primbon.js` dengan kontrak
`fn(jd) → { result: boolean, data: [{ name, desc, source, trig }] }`, lalu
**daftarkan di `DAFTAR_PRIMBON`** di akhir berkas. Urutan daftar menentukan
urutan tampilnya. `tests/uji-struktur.js` gagal bila ada fungsi yang belum
terdaftar.

## Modul astronomi

Perhitungan astronomi (terbit/terbenam, gerhana, jyotisa) sudah dikeluarkan
dan akan diganti modul baru. Titik sambungnya:

- `js/halaman/jawa.js` → `htmlTabelHari`: dua petak kanan bawah tiap sel
  sengaja dikosongkan (dulu terbit/terbenam).
- `js/halaman/jawa.js` → `blokKeterangan`: dulu blok gerhana disisipkan
  sesudah logo; teks `alamat_gerhana` per bulan masih ada di
  `data/nama-jawa.js`.
- `js/data/nama-jyotisa.js`: daftar nama tithi, naksatra, yoga, karana, dll.
- Letakkan modulnya di `js/vendor/` (pustaka pihak ketiga) atau
  `js/sistem/` (milik sendiri), lalu muat sebelum `js/halaman/`.

## Hari baik

Metode penentuan hari baik (sumber data, faktor, bobot, pewarisan, rumus skor,
contoh perhitungan, dan keterbatasannya) dijelaskan di [docs/hari-baik.md](docs/hari-baik.md).

## Uji

```
node tests/uji-kalender-jawa.js   # konversi kalender Jawa & titik acuan
node tests/uji-struktur.js        # skrip termuat, DAFTAR_PRIMBON, global bocor, dll.
```

`tests/muat.js` membaca urutan `<script>` langsung dari HTML, jadi uji selalu
mengikuti halaman yang sebenarnya.
