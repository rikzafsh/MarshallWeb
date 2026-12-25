# Marshall — Kalender Jawa Mataraman Berbasis Web

Halaman statis (HTML + JavaScript biasa, tanpa build). Bisa dibuka langsung
dari disk (`file://`) maupun lewat server.

## Struktur

```
jawa.html                 halaman Kalender Jawa Mataraman
bugis.html                halaman Kalender Bugis
bali.html                 halaman Kalender Bali
sasak.html                halaman Kalender Sasak
sunda.html                halaman Kalender Sunda
tengger.html              halaman Kalender Tengger
batak.html                halaman Kalender Batak (Parhalaan)
masehi.html               halaman Kalender Masehi (Gregorian, Julian, Julian Terevisi, Symmetry454, Romawi)
hijriah.html              halaman Kalender Hijriah (aritmetis daur 30 dan 8, hisab hilal, KHGT, Syamsiah)
jawa-kuno.html            halaman Kalender Jawa Kuno (jyotiṣa)
wara.html                 perbandingan wara, wuku, dan bilaṅ antarkalender
cetak.html                alat cetak: cetak bulanan (A3; bulan, rentang, tahun, windu), sobek (A6), almanak (A5)
index.html                halaman pilihan kalender (beranda)
css/
  dasar.css               font, navbar & form, tipografi — semua halaman
  beranda.css             khusus index.html
  kalender.css            tabel periode, grid bulan, sel, blok koran, cetak setahun
  cetak-buku.css          lembar kalender sobek (A6) dan almanak (A5)
  kalender-jawa.css       khusus jawa.html
  kalender-bugis.css      khusus bugis.html
  kalender-bali.css       khusus bali.html
  kalender-sasak.css      khusus sasak.html
  kalender-sunda.css      khusus sunda.html
  kalender-tengger.css    khusus tengger.html
  kalender-batak.css      khusus batak.html
  kalender-masehi.css     khusus masehi.html
  kalender-hijriah.css    khusus hijriah.html
  kalender-jawa-kuno.css  khusus jawa-kuno.html
  wara.css                khusus wara.html
  alat-cetak.css          khusus cetak.html
js/
  inti/                   tidak bergantung pada apa pun
    format.js             pad2, superscript, subscript, bernomor, formatGreg, namaArah, …
    tanggal.js            JD <-> Gregorian/Julian (masehi2JD), jd2midnight, jd2hariPekan, huruf dominikal
  sistem/                 perhitungan kalender (tanpa DOM)
    pawukon.js            nomor pawukon, wuku, wara 1–10 (Jawa dan Bali), pancasuda, rakam, neptu
    pawukon-bali.js       jejepan, ingkel, lintang Bali, watek, eka jala rsi, urip Bali
    saka-bali.js          kalender Saka Bali: sasih, mala/nampih, pĕnaṅgal/paṅĕloṅ, pratithi,
                          sasih dalam satu tahun Saka
                          pangalihan masa depan (aritmetis, tiap 709 selang ṅunaratri ≈ 122 tahun)
    tenganan.js           kalender Tenganan Pegringsingan: tahun I/II/III, kapat sep
    jawa.js               jawa2jd/jd2jawa, windu, kurup, jaman, siklus tahun, naga
    masa.js               måså wuku, pranåtå måṅså, saṅgråhå, pali, purwå måså; kebalikan
                          måså wuku dan pranåtå måṅså (kalender utama halaman Jawa)
    hijriah.js            Hijriah dari tabel KHGT
    bilang-bugis.js       siklus hari Bugis (bilaṅ 3, 4, 5, 9, 20, 60)
    bugis.js              kalender Bugis (bilaṅ tauṅ): bugis2jd/jd2bugis
    hijriah-bugis.js      kalender Hijriah Bugis (sipariyama, taqwīm)
    hijriah-aritmetis.js  Hijriah aritmetis daur 30 tahun, lima susunan kabisat (I-V), epoch Jumat/Kamis
    hijriah-astronomis.js Hijriah hisab hilal: Neo-MABIMS, MABIMS (2-3-8), wujudulhilal (markaz Indonesia),
                          Ummulqura (Makkah), KHGT (tabel)
    hijriah-syamsiah.js   Hijriah Syamsiah (Iran/Afganistan): Nowruz dari ekuinoks Maret
    sasak.js              kalender Rowot Sasak: tanggal Hijriah windon, ngandaṅ rowot, mangsĕ
    sunda.js              kalender Sunda: Saka Sunda (surya), Caka Sunda (candra), induṅ poé,
                          kala Sunda tĕmbĕy,
                          pawukon dan wewaran Sunda
    tengger.js            kalender Tengger: mecak tiga lingkaran (nĕmu gĕlaṅ), sasih, tahun
                          landuṅ tiap 5 tahun, koreksi 2024, balungan, taliwaṅké, hari raya
    batak.js              kalender Batak (Parhalaan): bona ni bulan dan bona ni taon dari ijtimak,
                          lamadu, pomersa
    masehi.js             kalender Masehi: Gregorian, Julian, Julian Terevisi (proleptik), Symmetry454,
                          tanggal Romawi (Kalendae/Nonae/Idus, a.u.c.), huruf dominikal, komputus
                          Paskah, pekan ISO 8601, era (Holosen, Jepang, takhta Britania, Minguo, BE)
    astronomi-ringan.js   fase Bulan (Meeus 49), bujur Matahari (Meeus 25), ΔT Espenak-Meeus,
                          tanpa vendor/persis
    astronomi.js          pintu ke vendor/persis: bujur Matahari/Bulan, bulan baru, ΔT,
                          ayanāṃśa, Matahari terbit, purnama, gerhana Bulan (Meeus 54);
                          LOKASI_BAWAAN (Yogyakarta)
    jyotisa.js            kalender Jawa Kuno: pañcāṅga saat terbit, bulan amānta, tahun Šaka
                          par̀wwa/par̀wwéṣa (Khaṇḍakhādyaka dan astronomis)
  data/                   daftar nama dan teks (tanpa logika)
    nama-jawa.js          nama unsur kalender Jawa, wariga gĕmĕt, alamat, paṅgonan sĕṅkan turunan
    nama-bugis.js         nama unsur kalender Bugis
    nama-bali.js          nama unsur kalender Bali (yang berbeda dari versi Jawa)
    nama-sasak.js         nama unsur kalender Sasak
    nama-sunda.js         nama unsur kalender Sunda
    nama-tengger.js       nama unsur kalender Tengger
    nama-batak.js         nama unsur kalender Batak (bulan, 30 hari, pomersa, jam, desa na uwalu)
    nama-hijriah.js       nama bulan Hijriah (alih aksara Arab), bulan Syamsiah Iran/Afganistan, nama
                          hari Arab/Persia, hari besar Islam
    nama-masehi.js        nama bulan Latin (nominatif, ablatif, akusatif), nama hari Indonesia/Latin/gerejawi,
                          era Jepang, penguasa Britania
    nama-jyotisa.js       nama Jawa Kuno/jyotisa (bulan, tithi, nakṣatra, yoga, karaṇa, wara, wuku)
    libur-nasional.js     libur nasional yang tanggalnya pasti (Masehi tetap dan ikut Paskah)
  primbon/
    primbon.js            fungsi primbon + DAFTAR_PRIMBON
    hari-baik-aturan.js   FAKTOR dan ATURAN_KEGUNAAN
    hari-baik-mesin.js    penilaian hari baik (SAW)
    daftar-kegiatan.js    kegiatan yang ditampilkan
    rahinan-bali.js       rahinan (hari raya) Bali
    dewasa-bali.js        ala-ayuning dewasa Bali + DAFTAR_KEGIATAN_BALI (DIBUAT oleh
                          alat/bangun-dewasa-bali.js)
    dewasa-bali-suartha.js  aturan dewasa ayu per kegiatan dari kalender I Gusti Nyoman Suartha:
                          kegiatan rinci, anjuran, hindari, waspada
    dewasa-bali-kalender.js  koreksi kegunaan dewasa menurut kalender dan buku (alat/kegunaan-dewasa):
                          didahulukan daripada web, suara terbanyak bila sumber tak sepakat
    dewasa-bali-mesin.js  jd2dewasaBali, pemilihan dewasa ayu (cariDewasaAyu)
    wariga-krimping.js    ngunya dina, ratu, rasi harian, dewasa khas lontar Wariga
                          Krimping tiap hari pawukon
  ui/                     komponen tampilan umum
    halaman.js            isiElemen, pasangFormKalender, isiTabelPeriodeUtama (sel kalender utama di tabel periode,
                          bertukar tempat dengan kalender rumah), pekanTahunKalender (pekan ke-n tahun
                          kalender utama di kolom kiri grid)
    grid-bulan.js         renderGridBulan, htmlKoran
    pas-teks.js           pasTeks, pasTinggi, pasangPasGrid: sel berukuran tetap, teks dipersempit/dikecilkan
    cetak-buku.js         cetakBuku: lembar cetak berukuran tetap (sobek, almanak), dibuat bertahap
    cetak-harian.js       tata letak kalender sobek A6 dan almanak A5 (lembarSobek, lembarAlmanak);
                          isinya dari adaptor tiap sistem (halaman/*-harian.js)
  halaman/
    jawa.js               penyusun jawa.html (hanya bagian khusus Jawa)
    bugis.js              penyusun bugis.html (hanya bagian khusus Bugis)
    bali.js               penyusun bali.html (hanya bagian khusus Bali)
    *-harian.js           adaptor sobek/almanak tiap halaman (bali, jawa, sunda, sasak, bugis,
                          tengger, batak, jawa-kuno, masehi, hijriah): isi satu hari untuk ui/cetak-harian.js
    sasak.js              penyusun sasak.html (hanya bagian khusus Sasak)
    sunda.js              penyusun sunda.html (hanya bagian khusus Sunda)
    tengger.js            penyusun tengger.html (hanya bagian khusus Tengger)
    batak.js              penyusun batak.html (hanya bagian khusus Batak)
    masehi.js             penyusun masehi.html (hanya bagian khusus Masehi)
    hijriah.js            penyusun hijriah.html (hanya bagian khusus Hijriah)
    jawa-kuno.js          penyusun jawa-kuno.html (hanya bagian khusus Jawa Kuno)
    wara.js               penyusun wara.html (perbandingan wara satu hari dan satu siklus)
    cetak.js              penyusun cetak.html: membuka halaman kalender dengan ?cetak=…
    beranda.js            tanggal hari ini di kartu-kartu index.html
  vendor/
    khgt-browser.js       tabel KHGT (26-6-2025 s.d. 10-7-2317)
    persis/               PERSIS TIMES JS (Abu Sabda, MIT): VSOP87D, ELPMPP02, ΔT, nutasi,
                          fase Bulan; hanya dimuat halaman yang memerlukan (4,3 MB)
alat/                     skrip penyusun data
  bangun-dewasa-bali.js   node alat/bangun-dewasa-bali.js <halaman.mhtml>: dari tabel
                          "Wewaran Penyusun Ala-Ayuning Dewasa" kalenderbali.org
  dewasa-bali-tambahan.json  dewasa dari buku WARIGA, Wariga Siddhi, dan kalender Suartha yang tidak ada
                          di web (ikut dibangun; bila berbeda, web didahulukan, lalu dikoreksi
                          oleh primbon/dewasa-bali-kalender.js)
  kegunaan-dewasa/        himpunan kegunaan (baik/buruk) dewasa per sumber kalender, untuk
                          dibandingkan: rawi.json (I Kt. Bangbang Gde Rawi), suatjana.json
                          (Made Suatjana), marayana.json (I Gede Marayana: dewasa wewaran,
                          pawukon, taṅgal-paṅĕloṅ, tabel sasih, iṅkĕl, dawuh),
                          gina.json (Wayan Gina, termasuk kegunaan iṅkĕl dan watĕk), wisma.json
                          (I Kt. Bangbang Gde Wisma: dewasa, kegunaan wewaran, tabel taṅgal Catur
                          Labha dan pawiwahan); perbandingan.md dibuat oleh banding-kegunaan-dewasa.js;
                          wisma-2027-harian.json (dewasa harian kalender Wisma Jan-Agu 2027) dan
                          analisis-wisma-2027.md (pola dewasa yang belum ada di program)
  banding-kegunaan-dewasa.js  bandingkan himpunan kegunaan dengan data program (dewasa-bali.js dan
                          aturan Suartha); node alat/banding-kegunaan-dewasa.js
tests/                    uji Node tanpa dependensi
  rujukan/                kode pembanding uji (balinese-date-js-lib, rowot-sasak.js,
                          wewaran-sunda.csv)
sengkalan/                pembuat dan pembaca sengkalan (berdiri sendiri)
  index.html, halaman.js   halaman dan penyusunnya (DOM)
  sengkalan.js            imbuhan, kamus, pembaca, pembuat (tanpa DOM)
  sengkalan.css           gaya halaman
  data-sengkalan.js       DIBUAT dari sumber/ oleh alat/bangun-data.js
  sumber/                 satu-satunya tempat menyunting data: kamus-dasar.json,
                          kata-berimbuhan.json, korpus.tsv (tahun, kalimat, pola), pola.txt
  alat/bangun-data.js     node sengkalan/alat/bangun-data.js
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

   // utama: kode kalender utama yang dipilih ("bali" atau "gregorian")
   function htmlSelHari(jd, utama) { /* isi satu sel; angka besar = tanggal kalender utama */ }

   // Semua bagian halaman dihitung dari rentang hari jdAwal..jdAkhir, karena
   // bulan yang tampil bisa bulan Bali atau bulan Gregorian.
   function renderKalender({ utama, jdAwal, jdAkhir }) {
       isiElemen("judul-periode", /* … */);

       renderGridBulan({
           thead: document.querySelector("#header-kalender"),
           tbody: document.querySelector("#outer-calendar tbody"),
           jdAwal, jumlahHari: jdAkhir - jdAwal + 1,
           judulHari: ["Redité", "Soma", "Anggara", "Buda", "Wraspati", "Sukra", "Saniscara"],
           htmlSel: jd => htmlSelHari(jd, utama),
           kolomKiri: null,        // atau fungsi(jd) untuk kolom di kiri tiap baris
           blokInfo: [],           // HTML untuk sel kosong
       });
   }

   // Kalender utama yang bisa dipilih; yang pertama adalah bawaan.
   pasangFormKalender({
       kalender: {
           bali: {
               nama: "Bali", label: "Bali",
               namaBulan: [/* 12 nama bulan */],
               awalBulan: (bulan, tahun) => bali2jd(1, bulan, tahun),
               jd2bulan: jd => ({ bulan: /* … */, tahun: /* … */ }),
               tahunMin: 1,            // tahunMaks: batas atas untuk kalender bertabel (mis. KHGT)
           },
           gregorian: {
               nama: "Gregorian", label: "Gregorian",
               namaBulan: daftar_bulanGreg.slice(1),
               awalBulan: (bulan, tahun) => masehi2JD(tahun, bulan, 1),
               jd2bulan: jd => { const g = jd2greg(jd); return { bulan: g.month, tahun: g.year }; },
           },
       },
       render: renderKalender,
       kunciSimpan: "marshall.bali.kalenderUtama",   // pilihan terakhir diingat di localStorage
   });
   ```

4. **Halaman** → `bali.html`: salin kerangka `jawa.html` (navbar, form
   dengan `#select-kalender`, `#label-bulan`, `#select-bulan` kosong,
   `#label-tahun`, `#input-tahun`, dan `#outer-calendar`), muat `css/dasar.css`, `css/kalender.css`, dan gaya
   khususnya. Muat hanya skrip yang dibutuhkan, dengan urutan di atas.
   Tombol turun/naik cukup diberi atribut `data-geser="bulan:-1"`,
   `"bulan:1"`, `"tahun:-1"`, atau `"tahun:1"`; tombol kembali ke bulan
   berjalan diberi `data-kini`. `pasangFormKalender` memasang semuanya.
5. **Uji** → tambahkan `"bali.html"` ke `HALAMAN` di `tests/uji-struktur.js`.

## Menambah fungsi primbon

Tulis fungsinya di `js/primbon/primbon.js` dengan kontrak
`fn(jd) → { result: boolean, data: [{ name, desc, source, trig }] }`, lalu
**daftarkan di `DAFTAR_PRIMBON`** di akhir berkas. Urutan daftar menentukan
urutan tampilnya. `tests/uji-struktur.js` gagal bila ada fungsi yang belum
terdaftar.

## Modul astronomi

Perhitungan astronomi memakai PERSIS TIMES JS di `js/vendor/persis/` (MIT),
yang hanya diakses lewat `js/sistem/astronomi.js`. Fail vendor dibiarkan apa
adanya; `core/kalender_jawa.js` dari paket aslinya sengaja tidak disalin karena
memuat rumus jd2jawa lama dengan nama yang sama. Halaman yang memerlukannya
memuat data vendor sebelum `js/inti/` (lihat `jawa-kuno.html`).

Titik sambung yang masih kosong di kalender Jawa Mataraman:

- `js/halaman/jawa.js` → `htmlTabelHari`: dua petak kanan bawah tiap sel
  sengaja dikosongkan (dulu terbit/terbenam).
- `js/halaman/jawa.js` → `blokKeterangan`: dulu blok gerhana disisipkan
  sesudah logo; teks `alamat_gerhana` per bulan masih ada di
  `data/nama-jawa.js`.

## Hari baik

Metode penentuan hari baik (sumber data, faktor, bobot, pewarisan, rumus skor,
contoh perhitungan, dan keterbatasannya) dijelaskan di [docs/hari-baik.md](docs/hari-baik.md).

## Uji

```
node tests/uji-kalender-jawa.js   # konversi kalender Jawa & titik acuan
node tests/uji-struktur.js        # skrip termuat, DAFTAR_PRIMBON, global bocor, dll.
node tests/uji-sengkalan.js       # imbuhan, ketepatan pembaca pada korpus, pembuat
node tests/uji-dewasa-bali.js     # syarat ala-ayuning dewasa Bali, pemilihan dewasa ayu, aturan Suartha
node tests/uji-tenganan.js        # kalender Tenganan: panjang tahun, Agustus 2014, perang pandan
node tests/uji-tengger.js         # kalender Tengger: tabel mecak, Tabel 3.10, Kasada 2012-2026, Karo
node tests/uji-batak.js           # kalender Batak: Tahun Baru 2008-2022, fase Bulan ringan vs persis
node tests/uji-masehi.js          # Gregorian/Julian/JT/Symmetry454, tanggal Romawi, huruf dominikal, Paskah, ISO, era
node tests/uji-hijriah.js         # Hijriah aritmetis I-V, hisab hilal vs penetapan resmi, Ummulqura, KHGT, Syamsiah
node tests/uji-cetak-harian.js    # libur nasional pasti, susunan lembar sobek/almanak semua halaman
```

`tests/muat.js` membaca urutan `<script>` langsung dari HTML, jadi uji selalu
mengikuti halaman yang sebenarnya.