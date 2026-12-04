# Pamilihan dinå kaṅ bĕcik: metode penentuan hari baik

Dokumen ini menjelaskan cara program memilih hari baik untuk berbagai kegiatan:
sumber datanya, model matematisnya, alasan di balik setiap pilihan rancangan,
contoh perhitungan, dan keterbatasannya. Rujukan kode:

| Berkas | Isi |
|---|---|
| `js/primbon/hari-baik-aturan.js` | `FAKTOR` (unsur kalender per hari), `ATURAN_KEGUNAAN` (kriteria per kegiatan), `BOBOT_WARISAN` |
| `js/primbon/hari-baik-mesin.js` | validasi, pewarisan, perhitungan skor, `NORMALISASI_SAW` |
| `js/primbon/daftar-kegiatan.js` | kegiatan yang ditampilkan, kategori, ambang skor |
| `Wariga_Gemet.xlsx`, Sheet1 | data acuan nilai (di luar repositori) |

Di dalam kode, kegiatan disebut *kegunaan*.

---

## 1. Ringkasan

Setiap hari diberi **poin**, yaitu jumlah dari nilai baik atau buruk menurut
sejumlah kriteria primbon, masing-masing dikalikan bobotnya. Poin itu kemudian
dinormalkan menjadi **skor 0–1**:

- 0,5 berarti netral;
- di atas 0,5 berarti condong baik;
- di bawah 0,5 berarti condong buruk.

Hari dengan skor ≥ 0,6 (ambang bawaan) ditampilkan sebagai hari baik. Metodenya
termasuk keluarga *Simple Additive Weighting* (SAW). Ada tiga penyesuaian:

1. **Bobot baku:** 6 untuk wariga gĕmĕt dan larangan, 4 untuk kriteria lainnya.
2. **Pewarisan larangan** dari kegiatan induk ke kegiatan anak.
3. **Normalisasi terpisah** untuk poin positif dan negatif, supaya larangan tidak
   menghukum hari yang tidak terkena larangan itu.

---

## 2. Sumber data

### 2.1 Struktur Sheet1 `Wariga_Gemet.xlsx`

Sheet1 adalah matriks **blok faktor × kegiatan**:

- **Baris 3, kolom J–DS:** 112 nama kegiatan. Kolom yang kosong menjadi pemisah
  kelompok: tĕtanèn dan tĕrnak | samubaraṅ gawé | baṅunan.
- **Baris 4–213:** *wariga gĕmĕt dina*, satu baris untuk tiap hari pawukon
  (1–210). Kolom H berisi teks asli dan kolom I transliterasinya. Teks ini juga
  menjadi sumber `nama-jawa.js`, dan isinya identik.
- **Baris 216–245:** *wariga gĕmĕt wuku*, satu baris untuk tiap wuku (1–30).
- **Baris 247–686:** 48 blok faktor lain. Setiap blok punya baris kepala: kolom G
  berisi rumus faktornya (mis. `n mod 4`, `w7`, `sasi`) dan kolom H berisi
  sumbernya (mis. `KPBA 33`, `PPDP 15`, `DJG p. 167`; angka saja seperti `174`
  berarti halaman KPBA). Di bawahnya ada satu baris untuk setiap nilai faktor.
- **Isi sel:** nilai bagi kegiatan pada kolom itu. Sel kosong berarti 0, yaitu
  tidak ada ketentuan.

Singkatan sumber (KPBA, KPQA, KSP, PPDP, PJ, PDj, BP, DJG) dipakai apa adanya
seperti di Excel dan di keterangan (`ket`) setiap kriteria. Kepanjangan judul
pustakanya belum dicatat di dokumen ini dan sebaiknya dilengkapi penyusun.

### 2.2 Skala nilai

Skala ordinal dari sel I3 Sheet1:

| Nilai | Makna |
|---|---|
| −10 | paling buruk |
| −8 | sangat buruk *(yèn ditĕrak bakal mati)* |
| −6 | lebih buruk, *luwih ala* *(yèn ditĕrak bakal nĕmu kasusahan)* |
| −4 | buruk, *ala* *(aja …)* |
| −2 | sedikit buruk |
| 0 | netral, *ala ayu* |
| 2 | sedikit baik |
| 4 | baik, *bĕcik* *(gawéya, ṅupayaa, …)* |
| 6 | lebih baik, *luwih bĕcik* *(nĕmu rĕjĕki, gĕlis antuk)* |
| 8 | sangat baik, *rahayu* |
| 10 | paling baik, *rahayu tĕmĕn* |

Skalanya ordinal (urutan yang bermakna), tetapi diperlakukan sebagai selang
(interval) agar bisa dijumlahkan. Ini asumsi pemodelan yang dibahas di §8.

### 2.3 Dari Excel ke kode

Setiap **blok sumber** yang berisi nilai untuk sebuah kegiatan menjadi **satu
kriteria** di `ATURAN_KEGUNAAN[kegiatan].kriteria`:

```js
{ f: 'w7', bobot: 4, nilai: { 1: 4, 2: -4, 3: -8, 4: 6, 5: 6, 6: 4, 7: -8 }, ket: 'KPBA 150' }
```

- `f` adalah nama faktor di `FAKTOR`;
- `nilai` memetakan nilai faktor ke nilai skala; indeks yang tidak ditulis bernilai 0;
- untuk faktor ya/tidak, `nilai` cukup berupa satu angka;
- `ket` mencatat sumbernya.

Ada pula kriteria yang hanya ada di kode dan tidak berasal dari Excel: faktor
ya/tidak dari fungsi primbon (dina ålå, sasi rahayu, dll.) dan sumber PDj.

Untuk setiap kegiatan yang punya aturan, seluruh isian Sheet1 sudah tercakup di
kode. Hal ini diperiksa dengan membandingkan setiap pasangan (blok, nilai faktor,
kegiatan) di Excel dengan kriteria di kode.

---

## 3. Model formal

### 3.1 Notasi

| Lambang | Arti |
|---|---|
| *d* | satu hari, dinyatakan sebagai Julian Day (JD) tengah malam |
| *k* | satu kegiatan |
| *K(k)* | himpunan kriteria efektif kegiatan *k* (sendiri + warisan, §3.4) |
| *fᵢ(d)* | nilai faktor kriteria *i* pada hari *d* (bilangan bulat) |
| *vᵢ(x)* | nilai skala kriteria *i* untuk nilai faktor *x*; 0 bila tidak ditentukan |
| *wᵢ* | bobot kriteria *i* |

### 3.2 Faktor

Faktor adalah fungsi deterministik dari hari ke bilangan bulat (lengkapnya di
Lampiran A). Ada empat kelompok:

1. **Pawukon (siklus 210 hari).**
   - Nomor pawukon: `np = ((JD_tengah_malam + 64,5) mod 210) + 1`. Hari np = 1
     adalah Akad Pahiṅ, wuku Sintå.
   - Turunannya: `wuku = ⌊(np−1)/7⌋+1`, saptawara `w7`, pancawara `w5`,
     sadwara `w6`, astawara `w8`, sangawara `w9`, pañcasuda, rakam, ringkel, dll.
2. **Neptu.**
   - `n = neptu saptawara + neptu pancawara`, dengan saptawara
     Akad…Sĕtu = 5, 4, 3, 7, 8, 6, 9 dan pancawara Lĕgi…Kliwòn = 5, 9, 7, 4, 8,
     sehingga 7 ≤ n ≤ 18.
   - Darinya dibentuk `n mod 3…7` dan `(n − 6) mod 4, 5, 6`.
3. **Kalender Jawa dan musim.** Bulan Jawa, tanggal Jawa (dan modulonya), serta
   bulan pranåtå måṅså.
4. **Faktor ya/tidak dari fungsi primbon.** Bernilai 1 kalau fungsi primbonnya
   menyatakan hari itu termasuk (taliwaṅké, sasi rahayu, sĕṅkan turunan, dll.),
   dan 0 kalau tidak.

### 3.3 Konvensi indeks

- **"x mod m"** di Excel berarti `((x − 1) mod m) + 1`. Hasilnya 1…m, dan nilai
  kelipatan m menjadi m, bukan 0.
- **"x − 6 mod m"** berarti `((x − 6 − 1) mod m) + 1`. Untuk m = 6, rumus ini
  sama dengan `n mod 6`. Untuk m = 4 dan 5 hasilnya berbeda (bergeser 2 dan 1).
  Karena itu tersedia faktor tersendiri `neptu_kurang6_mod4` dan
  `neptu_kurang6_mod5`.
- **PPDP 15 (pañcasuda).** Excel memakai jumlah mentah 7–13. Padanannya di kode
  adalah `((jumlah − 1) mod 7) + 1`. Contoh: 7 = lĕbu katiyub aṅin (nomor 7),
  9 = tuṅgak sĕmi (nomor 2).
- **PPDP 16 (kamarrokam).** Baris Excel tidak bernomor dan dimulai dari rakam
  ke-2 (kala tinantaṅ). Urutan barisnya 2, 3, 4, 5, 6, 1 menurut nomor rakam
  di kode.
- **PPDP 26 (sĕṅkan turunan).** Nomor 1–10 berurutan: srigati, asu ajag, sapi
  gumaraṅ, cèlèṅ dumaluṅ (tĕmbaluṅ), kuṭilå pas. Nomor ganjil = *tumurun*,
  nomor genap = *sumĕṅkå*.

### 3.4 Pewarisan larangan

Kegiatan boleh punya induk (`induk: '…'`). Susunannya saat ini:

```
umum ─┬─ wiwit_asesawah, maluku_sawah, masang_welah, nyebar_winih, ngunggah_pari,
      │  ngundhuh_pala_kirna, negor_kitri
      └─ nenandur ── nandur_wit, nandur_godhong, nandur_kembang, nandur_pentil,
                     nandur_woh, nandur_oyod, nandur_dhangkel, nandur_pari, nandur_pring
```

Aturan pewarisannya:

- **Hanya larangan yang diwariskan.** Kriteria efektif anak = kriteria sendiri +
  semua entri **negatif** milik induk, induk dari induk, dan seterusnya. Entri
  positif induk tidak diwariskan.
- **Yang lebih dekat menang.** Telusuri leluhur mulai dari yang terdekat. Sebuah
  entri (faktor *f*, indeks *x*) hanya diwariskan kalau pasangan (*f*, *x*) itu
  belum ditentukan oleh anak sendiri maupun oleh leluhur yang lebih dekat.
- **Bobotnya tetap.** Entri warisan berbobot `BOBOT_WARISAN = 6`, sesuai aturan
  bobot untuk larangan (§3.5).

Alasannya: larangan umum ("aja …") berlaku untuk semua kegiatan sejenis. Anjuran
positif induk tidak otomatis berlaku untuk setiap anak; misalnya hari baik untuk
menanam secara umum belum tentu baik untuk menanam umbi. Mesin melaporkan rantai
induk yang berputar dan induk yang tidak ada.

### 3.5 Bobot

```
wᵢ = 6  bila fᵢ ∈ {np, wuku}            (wariga gĕmĕt dina/wuku)
       atau semua nilai vᵢ(·) < 0       (kriteria larangan)
wᵢ = 4  selainnya
```

Wariga gĕmĕt diberi bobot lebih besar karena merupakan ketentuan per hari atau
per wuku yang paling spesifik untuk setiap kegiatan. Larangan diberi bobot sama
besar karena akibat yang disebut sumber ("yèn ditĕrak…") dianggap lebih berat
daripada keuntungan anjuran biasa.

### 3.6 Poin dan skor

**Poin** hari *d* untuk kegiatan *k*:

```
S(d) = Σ_{i ∈ K(k)}  wᵢ · vᵢ( fᵢ(d) )
```

**Potensi positif** dan **potensi negatif**:

```
P = Σᵢ wᵢ · max(0, maxₓ vᵢ(x))        N = Σᵢ wᵢ · max(0, maxₓ −vᵢ(x))
```

*P* adalah poin tertinggi yang mungkin, yaitu kalau setiap kriteria memberi nilai
terbaiknya sekaligus. *N* adalah kebalikannya untuk sisi buruk.

**Skor** (normalisasi terpisah, bawaan `NORMALISASI_SAW = "terpisah"`):

```
          ⎧ 0,5 + S / (2P)   bila S ≥ 0
skor(d) = ⎨
          ⎩ 0,5 + S / (2N)   bila S < 0
```

lalu dibatasi ke rentang [0, 1]. Kalau *P* (atau *N*) bernilai 0, skornya 0,5.

**Kriteria lolos.** Hari *d* tampil kalau skor(*d*) ≥ τ, dengan τ = 0,6 secara
bawaan (`BATAS_HARI_BAIK_DEFAULT`). Ambang ini bisa diubah per kegiatan lewat
`batas`. Untuk τ > 0,5, syarat ini setara dengan:

```
S(d) ≥ (2τ − 1) · P          (τ = 0,6  ⇒  S ≥ 0,2·P)
```

Artinya, hari itu harus meraih **minimal 20% potensi poin baik** kegiatannya.
Hari yang lolos diurutkan dari skor tertinggi.

Selain itu, sebuah kriteria boleh diberi `larangan: true`. Kalau nilainya negatif
pada hari itu, hari tersebut langsung digugurkan berapa pun skornya. Opsi ini
belum dipakai di data saat ini.

### 3.7 Sifat normalisasi terpisah

1. **Netral di nol.** S = 0 memberi skor tepat 0,5.
2. **Monoton.** Skor naik seiring S, sehingga urutan hari menurut poin tidak
   berubah.
3. **Tak terpengaruh larangan yang tidak terkena.** Menambah kriteria larangan
   hanya mengubah *N*. Hari yang tidak terkena larangan baru itu (S tetap ≥ 0)
   mempertahankan skornya. Sifat ini yang tidak dimiliki normalisasi
   sebelumnya (§5).
4. **Tak bergantung pada skala bobot.** Mengalikan semua bobot dengan konstanta
   yang sama tidak mengubah skor.
5. **Sepadan di kedua sisi.** Skor 1 berarti semua potensi baik tercapai tanpa
   larangan. Skor 0 berarti semua potensi buruk terjadi tanpa nilai baik.
6. **Akibat yang disengaja.** Menambah kriteria **positif** menaikkan *P*,
   sehingga hari yang tidak memenuhi kriteria baru itu menjadi lebih sulit lolos.
   Skor mengukur seberapa besar bagian dari kebaikan yang mungkin, bukan jumlah
   mutlak.

---

## 4. Contoh perhitungan

**Kegiatan:** *nandur kaṅ pinurih wité* (`nandur_wit`); induknya `nenandur`, yang
berinduk `umum`.

| # | Kriteria | Asal | Bobot | Nilai terbaik | Nilai terburuk |
|---|---|---|---|---|---|
| 1 | `neptu_mod4` = 2 → +4 | sendiri | 4 | +4 | – |
| 2 | `w7` = 1 (Akad) → +4 | sendiri | 4 | +4 | – |
| 3 | `wuku` 1, 4, 12 → −4, −6, −4 | warisan nenandur | 6 | – | −6 |
| 4 | `w6` ariyaṅ → −4 | warisan nenandur | 6 | – | −4 |
| 5 | sĕṅkan turunan cèlèṅ sumĕṅkå → −6 | warisan nenandur | 6 | – | −6 |
| 6 | `np`, 68 hari → −4…−8 | warisan umum | 6 | – | −8 |

Potensinya: *P* = 4·4 + 4·4 = **32**, dan *N* = 6·6 + 6·4 + 6·6 + 6·8 = **144**.

**26 Sawal 1960 (4 April 2027).** Hari ini memenuhi kriteria 1 dan 2, tanpa satu
pun larangan.

- S = 16 + 16 = 32
- skor = 0,5 + 32/64 = **1,000** → lolos

**12 Sawal 1960.** Kriteria 1 dan 2 terpenuhi, tetapi wariga gĕmĕt umum memberi
−4 (warisan, bobot 6).

- S = 16 + 16 − 24 = 8
- skor = 0,5 + 8/64 = **0,625** → lolos

Dengan normalisasi lama, skornya adalah 0,5 + S/(2·144). Tanggal 26 hanya
mendapat 0,611, dan tanggal 12 mendapat 0,528 sehingga tidak lolos.

---

## 5. Mengapa normalisasi terpisah

Normalisasi sebelumnya ("dinamis") memakai satu pembagi untuk kedua sisi:

```
skor = 0,5 + S / (2 · max(P, N))
```

Dengan rumus ini, setiap larangan baru menaikkan *N*. Kalau *N* > *P*, pembagi
untuk **semua** hari ikut membesar, termasuk hari yang tidak terkena larangan apa
pun. Setelah pewarisan menambahkan larangan induk ke setiap kegiatan tanam,
akibatnya terlihat jelas:

| Kegiatan | P | N | Lolos (dinamis) | Lolos (terpisah) |
|---|---|---|---|---|
| nenandur | 108 | 144 | 11,0% | 22,0% |
| nandur_wit | 32 | 144 | 2,4% | 19,0% |
| nandur_godhong | 48 | 168 | 0,0% | 14,8% |
| nandur_kembang | 52 | 144 | 0,5% | 5,7% |
| nandur_pentil | 16 | 144 | **0,0%** (16 < 0,2·144, mustahil) | 7,6% |
| nandur_woh | 140 | 228 | 2,9% | 14,8% |
| nandur_dhangkel | 16 | 144 | **0,0%** (mustahil) | 7,1% |
| mantu | 224 | 636 | 0,2% | 16,1% |
| lelungan | 184 | 216 | 16,1% | 18,8% |

*"Lolos" = persentase hari dengan skor ≥ 0,6 selama 10 tahun Jawa (1955–1964 J).*

Ada dua alternatif lain yang juga diuji:

- **Mengecualikan warisan dari *N*.** Cara ini memulihkan kegiatan tanam, tetapi
  `mantu` tetap 0,2%, karena 21 larangannya adalah milik `mantu` sendiri.
- **Rumus lama** `(S + 4Σw) / (8Σw)`. Hasilnya sama buruknya dengan rumus
  dinamis untuk kegiatan yang punya banyak larangan.

---

## 6. Statistik hasil saat ini

Ada 108 kegiatan beraturan, dengan 342 kriteria sendiri dan 17 kegiatan berinduk.
Persentase hari lolos selama 10 tahun:

| Minimum | Kuartil 1 | Median | Kuartil 3 | Maksimum |
|---|---|---|---|---|
| 0,0% | 7,1% | 14,3% | 24,7% | 72,0% (`gawe_omah_mburi`) |

Kegiatan yang **tidak pernah lolos**, dan sebabnya:

- **Hanya punya nilai negatif di Excel:** `nandur_pring`, `ngundhuh_pala_kirna`,
  `negor_kitri`, `ngingu_iwak`, `sacumbana`, `memenek`.
- **Datanya saling bertentangan:** `wiwit_asesawah`. Satu-satunya nilai positifnya
  ada di hari pawukon 109 (*"wiwita asĕsawah: bĕcik"*, +4 × 6). Hari itu jatuh di
  wuku 16, yang oleh wariga gĕmĕt wuku diberi −4 × 6 untuk kegiatan yang sama.
  Akibatnya S tidak pernah melebihi 0.

Rincian per kegiatan ada di Lampiran B.

---

## 7. Validasi dan keterulangan

- **Validator di mesin.** Saat sebuah kegiatan pertama kali dihitung, mesin
  memeriksa: faktor yang tidak dikenal, bobot yang hilang atau bernilai 0 padahal
  ada nilainya, nilai yang tidak sah, kegiatan tanpa kriteria, dan rantai induk
  yang bermasalah. Kesalahan dilaporkan di console, dan kegiatan yang datanya
  rusak tidak dipakai, sehingga tidak ada skor salah yang lolos diam-diam.
- **Uji otomatis** (`node tests/uji-struktur.js`). Uji ini memeriksa bahwa semua
  skrip termuat, tidak ada variabel global yang bocor, dan bentuk keluaran
  primbon benar. Uji juga memberi peringatan untuk kegiatan tanpa aturan dan
  aturan tanpa kegiatan.
- **Kecocokan dengan Excel** diperiksa per entri (blok, nilai faktor, kegiatan),
  dengan memakai konvensi indeks di §3.3.
- **Hasilnya pasti sama setiap kali.** Semua faktor hanya bergantung pada JD,
  tanpa unsur acak atau waktu sistem. Nilai faktor disimpan sementara per
  (hari, faktor). Menghitung semua kegiatan untuk satu bulan memakan sekitar
  16 ms.

---

## 8. Keterbatasan dan catatan

1. **Skala ordinal dijumlahkan.** Menjumlahkan nilai −10…10 mengandaikan jarak
   antartingkat sama (misalnya "baik" + "baik" setara "sangat baik"). Ini
   penyederhanaan yang lazim dalam SAW, tetapi tidak dijamin oleh sumbernya.
2. **Kriteria tidak saling bebas.** Banyak faktor ditentukan oleh nomor pawukon:
   wuku, w5, w6, w7, w8, w9, pañcasuda, rakam, neptu. Kriteria-kriteria itu
   saling berkorelasi, sehingga model penjumlahan bisa menghitung pengaruh
   serupa lebih dari sekali. Kasus `wiwit_asesawah` (§6) adalah contoh ekstrem
   ketika dua kriteria yang berkorelasi saling meniadakan.
3. **Bobot bersifat heuristik.** Angka 6 dan 4 adalah keputusan penyusun, bukan
   hasil kalibrasi terhadap data hasil.
4. **Ambang 0,6 bersifat konvensi.** Ambang ini bisa diatur per kegiatan, tetapi
   belum ada dasar empiris untuk nilai tertentu.
5. **Ada kriteria di luar Excel.** Faktor ya/tidak primbon untuk `mantu`,
   `lelungan`, dan `ngadegake_omah`, serta sumber PDj, belum tercatat di Sheet1.
6. **Kejanggalan data Excel.**
   - `nglaras_gamelan` bernilai 5, padahal nilai lain selalu genap.
   - Beberapa blok masih kosong (PPDP 9, PJ 8, DJG 24, DJG 26, DJG p. 188).
   - Kolom `nandur_kitri_agung`, `anumbali_ama`, `pasang_tenung`, dan `ndonga`
     belum berisi nilai.
7. **Tampilan.** Tanggal hari baik ditampilkan berurutan menurut skor, bukan
   menurut tanggal.

---

## 9. Mengubah aturan

- **Menambah atau mengubah nilai.** Ubah `nilai` pada kriteria yang sesuai, lalu
  pastikan bobotnya tetap mengikuti §3.5.
- **Menambah kriteria.** Tambahkan satu baris kriteria untuk setiap blok sumber,
  dengan `ket` berisi sumbernya.
- **Faktor baru.** Tambahkan satu baris di `FAKTOR`. Faktor ya/tidak cukup
  ditulis `jd => fungsiPrimbon(jd).result ? 1 : 0`.
- **Kegiatan baru.** Tambahkan aturannya di `ATURAN_KEGUNAAN` (beserta `induk`
  bila perlu) dan satu baris di `daftar-kegiatan.js`.
- **Pewarisan.** Ubah susunan induk lewat properti `induk`. Bobot warisan diatur
  oleh `BOBOT_WARISAN`.
- **Normalisasi.** `NORMALISASI_SAW` bisa diisi `"terpisah"` (bawaan),
  `"dinamis"`, atau `"lama"`.

---

## Lampiran A. Faktor

Yang dimaksud *n* = neptu saptawara + neptu pancawara. Notasi `x mod m` mengikuti §3.3.

| Faktor | Nilai | Definisi |
|---|---|---|
| `np` | 1–210 | nomor hari pawukon |
| `wuku` | 1–30 | ⌊(np−1)/7⌋ + 1 |
| `pancaWuku` | 1–35 | (np−1) mod 35 + 1 (siklus 35 hari) |
| `w5` | 1–5 | pancawara: lĕgi, pahiṅ, pòn, wagé, kliwòn |
| `w6` | 1–6 | sadwara (pariṅkĕlan): tuṅlé, ariyaṅ, wurukuṅ, paniṅron, uwas, mawulu |
| `w7` | 1–7 | saptawara: akad … sĕtu |
| `w8` | 1–8 | astawara: sri, éndrå, guru, yåmå, rudrå, bråmå, kålå, umå (np 71–73 = 7) |
| `w9` | 1–9 | sangawara: daṅu, jagur, gigis, kéraṅan, nohan, wogan, tulus, wuruṅ, dadi |
| `ringkelWuku` | 1–6 | ringkel menurut wuku |
| `pancasudaPawukon` | 1–7 | (nilai w7 [6,4,3,6,5,7,8] + nilai w5 [5,9,7,4,8] − 1) mod 7 + 1 |
| `rakam` | 1–6 | (urutan w7 mulai Jumat = 1 + urutan w5 mulai Kliwon = 1 − 1) mod 6 + 1 |
| `kertaaji_mod4` | 1–4 | (nilai w7 [6,4,3,6,5,7,8] + nilai w5 [5,9,7,4,8] − 1) mod 4 + 1 (KPBA 176) |
| `neptu_mod3` … `neptu_mod7` | 1–m | n mod m |
| `neptu_kurang6_mod4/5/6` | 1–m | (n − 6) mod m |
| `bulanJawa` | 1–12 | bulan Jawa (Sura … Besar) |
| `tanggal`, `tanggal_mod4/5/7` | | tanggal Jawa dan modulonya |
| `bulanMangsa` | 1–12 | bulan pranåtå måṅså (1 Kasa = 22 Juni Gregorian) |
| `tahunTetanen` | 0/1 | w7 cocok dengan hari tĕtanèn untuk tahun windu (PDj p. 29) |
| `patiUripingSasi` | 0/1/2 | 1 = sasi kaṅ bĕcik, 2 = sasi kaṅ ålå |
| `sengkanTurunan` | 0–10 | §3.3 (PPDP 26) |
| faktor ya/tidak primbon | 0/1 | `dinaAla`, `dinaAla2`, `dinaTanpaTanggal`, `dinaTaliwangke`, `dinaSamparwangke`, `dhendhanKukudan`, `anggaraKasih`, `sarikAgung`, `bangasPadewan`, `naasingParaNabi`, `naasingTanggal`, `sasiRahayu`, `sasiSarju`, `sasiSunya`, `laranganSasi`, `sangaringSasi`, `sangaringTanggal`, `sangaringWarsa`, `supitWarsa`, `telasanWarsa`, `taliwangkeWarsa`, `taliwangkeSasi`, `kunarpaningWarsa` |

## Lampiran B. Kegiatan

*P* = potensi positif, *N* = potensi negatif (termasuk warisan). Kolom
"hari lolos\*" adalah persentase hari dengan skor ≥ 0,6 selama 1955–1964 J,
memakai normalisasi terpisah. Tabel ini dihasilkan dari kode pada saat dokumen
ditulis.

**tĕtanèn**

| id | label | induk | kriteria sendiri / warisan | P | N | hari lolos* |
|---|---|---|---|---|---|---|
| `wiwit_asesawah` | wiwit asĕsawah | `umum` | 2 / 1 | 24 | 72 | 0,0% |
| `maluku_sawah` | maluku sawah | `umum` | 4 / 1 | 64 | 48 | 29,0% |
| `masang_welah` | masaṅ wĕlah | `umum` | 2 / 1 | 52 | 48 | 19,6% |
| `nyebar_winih` | ñĕbar winih | `umum` | 3 / 1 | 52 | 72 | 9,9% |
| `ngunggah_pari` | ṅuṅgah pari iṅ lumbuṅ | `umum` | 2 / 1 | 52 | 48 | 11,9% |
| `nenandur` | nĕnandur | `umum` | 7 / 1 | 108 | 144 | 22,0% |
| `nandur_wit` | nandur kaṅ pinurih wité | `nenandur` | 2 / 4 | 32 | 144 | 19,0% |
| `nandur_godhong` | nandur kaṅ pinurih goḍoṅé | `nenandur` | 4 / 4 | 48 | 168 | 14,8% |
| `nandur_kembang` | nandur kaṅ pinurih kĕmbaṅé | `nenandur` | 2 / 4 | 52 | 144 | 5,7% |
| `nandur_pentil` | nandur kaṅ pinurih pĕntilé | `nenandur` | 1 / 4 | 16 | 144 | 7,6% |
| `nandur_woh` | nandur kaṅ pinurih wohé | `nenandur` | 9 / 4 | 140 | 228 | 14,8% |
| `nandur_oyod` | nandur kaṅ pinurih oyodé | `nenandur` | 6 / 4 | 124 | 144 | 13,3% |
| `nandur_dhangkel` | nandur kaṅ pinurih ḍaṅkèlé | `nenandur` | 1 / 4 | 16 | 144 | 7,1% |
| `nandur_pari` | nandur pari | `nenandur` | 2 / 4 | 32 | 168 | 12,4% |
| `nandur_pring` | nandur priṅ | `nenandur` | 1 / 4 | 0 | 168 | 0,0% |
| `ngundhuh_pala_kirna` | ṅuṇḍuh pala kirnå | `umum` | 1 / 1 | 0 | 72 | 0,0% |
| `negor_kitri` | nĕgor kitri | `umum` | 1 / 1 | 0 | 72 | 0,0% |

**tĕrnak**

| id | label | induk | kriteria sendiri / warisan | P | N | hari lolos* |
|---|---|---|---|---|---|---|
| `ngandhangake_sikil_papat` | ṅaṇḍaṅaké kéwan sikil papat | – | 4 / 0 | 76 | 76 | 27,6% |
| `tuku_pitik_iwen` | tuku pitik iwèn | – | 3 / 0 | 40 | 24 | 21,8% |
| `njamoni_sikil_papat` | ñjamoni kéwan sikil papat | – | 2 / 0 | 40 | 24 | 16,7% |
| `njamoni_sikil_loro` | ñjamoni kéwan sikil loro | – | 5 / 0 | 56 | 72 | 26,6% |
| `golek_iwak` | golèk iwak | – | 5 / 0 | 84 | 24 | 8,5% |
| `mikat_manuk` | mikat manuk | – | 5 / 0 | 108 | 0 | 13,8% |
| `gawe_kurungan_manuk` | gawé kuruṅan manuk | – | 3 / 0 | 16 | 48 | 19,0% |
| `ngebiri_jago` | ṅĕbiri jago | – | 1 / 0 | 16 | 0 | 14,3% |
| `ngingu_iwak` | ṅiṅu iwak | – | 1 / 0 | 0 | 24 | 0,0% |
| `milala_ingon_ingon` | milala iṅon-iṅon | – | 1 / 0 | 24 | 24 | 3,4% |

**samubaraṅ gawé**

| id | label | induk | kriteria sendiri / warisan | P | N | hari lolos* |
|---|---|---|---|---|---|---|
| `umum` | umum | – | 1 / 0 | 60 | 48 | 60,5% |
| `samubarang_gawe` | samubaraṅ gawé | – | 4 / 0 | 72 | 128 | 50,9% |
| `mantu` | mantu | – | 29 / 0 | 224 | 636 | 16,1% |
| `masang_tarub` | masaṅ tarub | – | 3 / 0 | 72 | 88 | 17,9% |
| `lelungan` | lĕluṅan | – | 9 / 0 | 184 | 216 | 18,8% |
| `masang_tumbal` | masaṅ tumbal | – | 3 / 0 | 76 | 24 | 21,5% |
| `masang_tenung` | masaṅ tĕnuṅ | – | belum ada aturan | – | – | – |
| `ndonga` | ndoṅa | – | belum ada aturan | – | – | – |
| `sowan_wong_agung` | sowan woṅ aguṅ | – | 1 / 0 | 24 | 16 | 52,6% |
| `perang` | pĕraṅ | – | 3 / 0 | 60 | 48 | 21,4% |
| `njumenengake_priyayi` | ñjumĕnĕṅaké priyayi | – | 4 / 0 | 48 | 24 | 40,4% |
| `niksa_priyayi` | nikså priyayi | – | 1 / 0 | 16 | 0 | 14,3% |
| `njamoni_wong` | ñjamoni woṅ | – | 5 / 0 | 88 | 72 | 17,2% |
| `nggunani_wong` | ṅgunani woṅ | – | 1 / 0 | 16 | 0 | 14,3% |
| `nambani_mata_lara` | nambani måtå lårå | – | 3 / 0 | 76 | 24 | 17,2% |
| `nambani_wong_edan` | nambani woṅ édan | – | 2 / 0 | 60 | 24 | 3,8% |
| `gawe_keris` | gawé kĕris | – | 3 / 0 | 56 | 0 | 24,3% |
| `ngupakara_gegaman` | ṅupakårå gĕgaman | – | 4 / 0 | 88 | 0 | 7,7% |
| `gawe_praboting_prang` | gawé prabotiṅ praṅ | – | 1 / 0 | 16 | 0 | 10,9% |
| `nganyari_barang_wesi` | ṅañari baraṅ wĕsi | – | 1 / 0 | 16 | 0 | 14,3% |
| `maguru_mulang_lare` | maguru, mulaṅ laré | – | 4 / 0 | 80 | 24 | 38,5% |
| `gawe_prau` | gawé prau | – | 1 / 0 | 16 | 0 | 14,3% |
| `gawe_upas_racun` | gawé upas racun | – | 3 / 0 | 68 | 0 | 17,6% |
| `mbeburu` | mbĕburu | – | 3 / 0 | 80 | 0 | 31,4% |
| `mbabad_alas` | mbabad alas | – | 4 / 0 | 32 | 48 | 21,0% |
| `gawe_jaring` | gawé jariṅ | – | 2 / 0 | 40 | 0 | 17,6% |
| `adagang` | adagaṅ | – | 5 / 0 | 96 | 24 | 43,4% |
| `nagih_potang` | nagih potaṅ | – | 4 / 0 | 76 | 60 | 24,7% |
| `utang` | utaṅ | – | 3 / 0 | 40 | 60 | 24,7% |
| `nyekel_wong_ala` | ñĕkĕl woṅ ålå | – | 1 / 0 | 16 | 0 | 14,3% |
| `gawe_gamelan` | gawé gamĕlan | – | 1 / 0 | 16 | 0 | 3,3% |
| `nglaras_gamelan` | ṅlaras gamĕlan | – | 1 / 0 | 20 | 0 | 3,4% |
| `gawe_tetali` | gawé tĕtali | – | 1 / 0 | 24 | 0 | 2,8% |
| `suwita` | suwitå | – | 1 / 0 | 36 | 0 | 1,0% |
| `ngupaya_wong_wadon` | ṅupåyå woṅ wadon | – | 2 / 0 | 72 | 0 | 11,0% |
| `nglairake_bayi` | ṅlairaké bayi | – | 1 / 0 | 36 | 36 | 4,8% |
| `ngupaya_sandang_pangan` | ṅupåyå saṇḍaṅ paṅan | – | 2 / 0 | 60 | 24 | 25,0% |
| `anjaluk` | anjaluk | – | 1 / 0 | 36 | 0 | 3,4% |
| `memitran` | mĕmitran | – | 2 / 0 | 72 | 36 | 17,0% |
| `memundhut` | mĕmuṇḍut | – | 1 / 0 | 36 | 0 | 0,9% |
| `dandan_dandan` | dandan-dandan | – | 1 / 0 | 24 | 24 | 10,1% |
| `nglumpukake_wong` | ṅlumpukaké woṅ | – | 1 / 0 | 24 | 36 | 6,5% |
| `tindik` | tindik | – | 1 / 0 | 16 | 0 | 14,3% |
| `sunat` | sunat | – | 1 / 0 | 16 | 0 | 14,3% |
| `sacumbana` | sacumbånå | – | 1 / 0 | 0 | 36 | 0,0% |
| `tepung_prasanakan` | tĕpuṅ prasanakan | – | 1 / 0 | 24 | 0 | 13,2% |
| `memule_leluhur` | mĕmulé lĕluhur | – | 1 / 0 | 24 | 0 | 6,7% |
| `ambubak_lemah` | ambubak lĕmah | – | 1 / 0 | 24 | 0 | 3,4% |
| `memenek` | mĕmènèk | – | 1 / 0 | 0 | 24 | 0,0% |
| `mitulungi_wong` | mituluṅi woṅ | – | 2 / 0 | 60 | 0 | 3,4% |
| `ngulat_wong_minggat` | ṅulat woṅ miṅgat | – | 1 / 0 | 36 | 0 | 1,4% |
| `simpen_ngamal` | simpĕn ṅamal | – | 1 / 0 | 24 | 0 | 0,5% |

**baṅunan**

| id | label | induk | kriteria sendiri / warisan | P | N | hari lolos* |
|---|---|---|---|---|---|---|
| `ngadegake_omah` | ṅadĕgaké omah | – | 19 / 0 | 368 | 408 | 15,4% |
| `mayu_omah` | mayu omah | – | 7 / 0 | 184 | 152 | 40,8% |
| `ngalih_omah` | ṅalih omah | – | 11 / 0 | 280 | 208 | 22,8% |
| `ambubrah_omah` | ambubrah omah | – | 1 / 0 | 24 | 0 | 0,5% |
| `ngrancang_omah` | ṅrancaṅ omah | – | 1 / 0 | 24 | 0 | 3,4% |
| `gawe_sumur` | gawé sumur | – | 6 / 0 | 112 | 60 | 10,9% |
| `gawe_bango` | gawé baṅo | – | 2 / 0 | 16 | 24 | 16,1% |
| `gawe_kandhang` | gawé kaṇḍaṅ | – | 6 / 0 | 80 | 24 | 60,9% |
| `gawe_langgar` | gawé laṅgar | – | 4 / 0 | 48 | 24 | 39,0% |
| `gawe_omah_mburi` | gawé omah mburi | – | 6 / 0 | 80 | 24 | 72,0% |
| `gawe_omah_ngarep` | gawé omah ṅarĕp | – | 3 / 0 | 32 | 24 | 37,6% |
| `gawe_pager` | gawé pagĕr | – | 8 / 0 | 120 | 24 | 17,6% |
| `gawe_pawon` | gawé pawon | – | 7 / 0 | 96 | 24 | 32,4% |
| `gawe_lesung` | gawé lĕsuṅ | – | 1 / 0 | 16 | 0 | 14,3% |
| `gawe_pandhapa` | gawé paṇḍåpå | – | 7 / 0 | 96 | 24 | 27,2% |
| `gawe_pringgitan` | gawé priṅgitan | – | 2 / 0 | 32 | 0 | 31,5% |
| `gawe_lawang` | gawé lawaṅ | – | 3 / 0 | 48 | 0 | 54,3% |
| `gawe_pepacak` | gawé pĕpacak | – | 1 / 0 | 16 | 0 | 13,3% |
| `gawe_tugu` | gawé tugu | – | 2 / 0 | 16 | 24 | 11,9% |
| `gawe_jumbleng` | gawé jumblĕṅ | – | 3 / 0 | 32 | 24 | 24,8% |
| `gawe_lumbung` | gawé lumbuṅ | – | 5 / 0 | 64 | 24 | 55,6% |
| `adeging_cagak` | adĕgiṅ cagak | – | 2 / 0 | 40 | 0 | 17,2% |
| `masang_lawang_gandhok` | masaṅ lawaṅ gaṇḍok | – | 2 / 0 | 32 | 0 | 28,6% |
| `masang_lawang_regol` | masaṅ lawaṅ rĕgol | – | 4 / 0 | 64 | 0 | 45,2% |
| `masang_lawang_omah` | masaṅ lawaṅ omah | – | 1 / 0 | 16 | 0 | 14,3% |
| `masang_lawang_butulan` | masaṅ lawaṅ butulan | – | 2 / 0 | 32 | 0 | 14,3% |
| `ngobong_bata` | ṅoboṅ bata | – | 1 / 0 | 16 | 0 | 14,3% |
| `ambendung_kali` | ambĕnduṅ kali | – | 3 / 0 | 76 | 0 | 17,6% |
| `ngilekake_susukan` | ṅilèkaké susukan | – | 4 / 0 | 72 | 0 | 34,8% |
| `nganyari_masjid` | ṅañari masjid | – | 3 / 0 | 56 | 0 | 41,9% |
| `bebakal_kuburan` | bĕbakal kuburan | – | 1 / 0 | 24 | 0 | 3,4% |
