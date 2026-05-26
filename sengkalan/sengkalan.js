const mapKelasKata = {
    'N': 'Nomina', 'V': 'Verba', 'ADJ': 'Adjektiva', 
    'NUM': 'Numeralia', 'P': 'Preposisi', 'PRON': 'Pronomina'
};

let polaDikelompokkan = {};

// 1. Inisialisasi
function init() {
    // Pastikan polaData dari pola.js berhasil terbaca
    if (typeof polaData === 'undefined') {
        alert("Gagal memuat pola.js! Pastikan variabel polaData ada di file tersebut.");
        return;
    }

    polaData.forEach(pola => {
        let jumlahDigit = pola.split(' ').filter(token => /[A-Z]/.test(token)).length;
        if (!polaDikelompokkan[jumlahDigit]) polaDikelompokkan[jumlahDigit] = [];
        polaDikelompokkan[jumlahDigit].push(pola);
    });

    // Event Listener Generator
    document.getElementById('tahun').addEventListener('input', perbaruiUI);
    document.getElementById('jumlahKata').addEventListener('input', perbaruiUI);
    document.getElementById('btnSubmit').addEventListener('click', generateSengkalanUI);

    // Event Listener Dekoder
    if(document.getElementById('btnDekode')) {
        document.getElementById('btnDekode').addEventListener('click', prosesDekodeSengkalan);
    }

    perbaruiUI();
}

function perbaruiUI() {
    const tahunInput = document.getElementById('tahun').value.trim();
    const tahunLength = tahunInput.length > 0 ? tahunInput.length : 1;
    const jumlahKataInput = document.getElementById('jumlahKata');
    
    jumlahKataInput.min = tahunLength;
    if (parseInt(jumlahKataInput.value) < tahunLength) {
        jumlahKataInput.value = tahunLength;
    }

    const currentLen = parseInt(jumlahKataInput.value);
    const polaSelect = document.getElementById('pola');
    
    polaSelect.innerHTML = '<option value="RANDOM">-- Acak (Pilih Pola Bermacam-macam) --</option>';
    
    const polaTersedia = polaDikelompokkan[currentLen] || [];
    polaTersedia.forEach(pola => {
        const opt = document.createElement('option');
        opt.value = pola;
        opt.textContent = pola;
        polaSelect.appendChild(opt);
    });

    if (polaTersedia.length === 0) {
        const opt = document.createElement('option');
        opt.value = "";
        opt.textContent = "[Tidak ada pola untuk " + currentLen + " digit]";
        opt.disabled = true;
        polaSelect.appendChild(opt);
    }
}

function ekstrakKelasKata(polaToken) {
    const match = polaToken.match(/[A-Z]+/);
    const coreTag = match ? match[0] : 'N';
    return mapKelasKata[coreTag] || 'Nomina';
}

function cekPolaBisaDiterapkan(digitReverse, polaString) {
    let polaTokens = polaString.split(' ');
    let digitIndex = 0;

    for (let i = 0; i < polaTokens.length; i++) {
        let tokenPola = polaTokens[i];
        
        if (/[A-Z]/.test(tokenPola)) {
            if (digitIndex >= digitReverse.length) return false;
            
            let targetKelas = ekstrakKelasKata(tokenPola);
            let kamus = kamusData[`nilai${digitReverse[digitIndex]}`];
            
            if (!kamus || !kamus.some(k => k.kelas_kata === targetKelas)) {
                return false;
            }
            digitIndex++;
        }
    }
    return digitIndex === digitReverse.length; 
}

// Helper Asimilasi Nasal
function applyNasal(prefixType, word) {
    let h = word.charAt(0).toLowerCase();
    let res = word;
    if (h === 't') res = 'n' + word.slice(1);
    else if (h === 'm') res = 'm' + word.slice(1);
    else if (h === 'k') res = 'ṅ' + word.slice(1);
    else if (h === 'w') res = 'm' + word.slice(1);
    else if (h === 'j') res = 'ñ' + word;
    else if (h === 'p') res = 'm' + word.slice(1);
    else if (h === 's') res = 'ñ' + word.slice(1);
    else if (h === 'd') res = 'n' + word;
    else if (h === 'b') res = 'm' + word;
    else if (h === 'c') {
        if (word === 'candrå' || word === 'cåndrå') res = 'ñåndrå';
        else res = 'ñ' + word.slice(1);
    } 
    else res = 'ṅ' + word;
    
    return prefixType + res;
}

function terapkanImbuhan(kataDasar, polaToken) {
    let hasil = kataDasar;

    if (polaToken.includes('aṅ+')) hasil = applyNasal('a', hasil);
    if (polaToken.includes('paṅ+')) hasil = applyNasal('pa', hasil);

    if (polaToken.includes('ka+')) hasil = 'ka' + hasil;
    if (polaToken.includes('sa+')) hasil = 'sa' + hasil;
    if (polaToken.includes('ma+')) hasil = 'ma' + hasil;
    if (polaToken.includes('rin+')) hasil = 'rin' + hasil;
    if (polaToken.includes('sin+')) hasil = 'sin' + hasil;
    
    if (polaToken.includes('in+') || polaToken.includes('-in-+')) {
        if (/^[aiueoåéèĕ]/i.test(hasil)) hasil = 'in' + hasil; 
        else hasil = hasil.charAt(0) + 'in' + hasil.slice(1); 
    }

    if (polaToken.includes('[um]') || polaToken.includes('-um-+')) {
        if (/^[aiueoåéèĕ]/i.test(hasil)) hasil = 'um' + hasil;
        else hasil = hasil.charAt(0) + 'um' + hasil.slice(1);
    }

    let hasSuffix = polaToken.includes('+niṅ') || polaToken.includes('+akĕn') || polaToken.includes('+èṅ') || polaToken.includes('+iṅ');
    
    if (hasSuffix && hasil.endsWith('å')) {
        hasil = hasil.replace(/å/g, 'a');
    }

    if (polaToken.includes('+niṅ')) {
        let isKonsonan = /[^aiueoåéèĕ]$/i.test(hasil);
        if (isKonsonan) hasil = hasil + 'iṅ'; 
        else hasil = hasil + 'niṅ'; 
    }

    if (polaToken.includes('+akĕn')) {
        if (hasil.endsWith('i')) hasil = hasil.slice(0, -1) + 'èkakĕn'; 
        else hasil = hasil + 'akĕn'; 
    }

    if (polaToken.includes('+èṅ')) {
        if (hasil.endsWith('a')) hasil = hasil.slice(0, -1) + 'èṅ'; 
        else hasil = hasil + 'èṅ';
    }
    
    if (polaToken.includes('+iṅ') && !polaToken.includes('+niṅ')) { 
        if (hasil.endsWith('a')) hasil = hasil.slice(0, -1) + 'èṅ';
        else hasil = hasil + 'iṅ';
    }

    return hasil;
}

function buatSengkalanSatuKalimat(digitReverse, polaString) {
    let polaTokens = polaString.split(' ');
    let kalimatAkhir = [];
    let digitIndex = 0;

    for (let i = 0; i < polaTokens.length; i++) {
        let tokenPola = polaTokens[i];
        
        if (/[A-Z]/.test(tokenPola)) {
            let digit = digitReverse[digitIndex];
            let targetKelasKata = ekstrakKelasKata(tokenPola);
            let kandidatKata = kamusData[`nilai${digit}`];
            
            let kataSesuaiPola = kandidatKata.filter(k => k.kelas_kata === targetKelasKata);
            let kataTerpilih = kataSesuaiPola[Math.floor(Math.random() * kataSesuaiPola.length)];
            let kataBerimbuhan = terapkanImbuhan(kataTerpilih.kata_dasar, tokenPola);
            
            kalimatAkhir.push(kataBerimbuhan);
            digitIndex++;
        } else {
            kalimatAkhir.push(tokenPola);
        }
    }

    return { hasil: kalimatAkhir.join(' '), polaAsli: polaString };
}

function generateSengkalanUI() {
    const tahun = document.getElementById('tahun').value;
    const jumlahKataInput = parseInt(document.getElementById('jumlahKata').value);
    const polaSelected = document.getElementById('pola').value;
    const jumlahOpsi = parseInt(document.getElementById('opsi').value) || 1;
    
    const resultContainer = document.getElementById('resultContainer');
    const resultList = document.getElementById('resultList');
    
    resultList.innerHTML = '';

    if(!tahun) {
        alert("Harap masukkan angka tahun.");
        return;
    }

    let tahunStr = tahun.toString().padStart(jumlahKataInput, '0');
    let digitReverse = tahunStr.split('').reverse().map(Number).slice(0, jumlahKataInput);

    const polaTersedia = polaDikelompokkan[jumlahKataInput] || [];
    const polaValid = polaTersedia.filter(pola => cekPolaBisaDiterapkan(digitReverse, pola));

    if (polaSelected === 'RANDOM') {
        if (polaValid.length === 0) {
            alert(`Kamus tidak memiliki kombinasi kelas kata yang cukup untuk membentuk sengkalan ${jumlahKataInput} digit dari tahun ${tahun}.`);
            return;
        }
    } else {
        if (!cekPolaBisaDiterapkan(digitReverse, polaSelected)) {
            alert(`Pola [${polaSelected}] gagal. Kelas kata tidak tersedia di kamus untuk digit tahun ${tahun}.`);
            return;
        }
    }

    for(let i = 0; i < jumlahOpsi; i++) {
        let currentPola = polaSelected;
        if (polaSelected === 'RANDOM') {
            currentPola = polaValid[Math.floor(Math.random() * polaValid.length)];
        }

        let sengkalan = buatSengkalanSatuKalimat(digitReverse, currentPola);
        
        const li = document.createElement('li');
        li.innerHTML = `${sengkalan.hasil} <span class="pattern-badge">[${sengkalan.polaAsli}]</span>`;
        resultList.appendChild(li);
    }

    resultContainer.style.display = 'block';
}

// =========================================================================
// DEKODER SENGKALAN
// =========================================================================

// Heuristic Stemmer untuk menebak nilai & kata dasar dari kata yang dimasukkan
function tebakNilaiKata(kataInput) {
    // 1. Abaikan kata hubung/sandang murni yang tidak memiliki nilai
    if (/^(iṅ|ing|kaṅ|kang|lan|ya|iku|punika|riṅ|ring|i|mriṅ|mring)$/i.test(kataInput)) return null;

    // Normalisasi: kecilkan huruf, samakan å/a dan é/è/ĕ/e untuk mempermudah pencarian
    let normalInput = kataInput.toLowerCase().replace(/å/g, 'a').replace(/[éèĕ]/g, 'e');
    
    let bestMatch = { nilai: "?", kata_dasar: "?" };
    let bestLength = 0;

    // 2. Cek Persis (Exact Match)
    for (let i = 0; i <= 9; i++) {
        if (!kamusData[`nilai${i}`]) continue;
        for (let obj of kamusData[`nilai${i}`]) {
            let dasar = obj.kata_dasar.toLowerCase().replace(/å/g, 'a').replace(/[éèĕ]/g, 'e');
            if (dasar === normalInput) {
                return { nilai: i, kata_dasar: obj.kata_dasar };
            }
        }
    }

    // 3. Lucuti Akhiran (Suffix Stripping)
    let stripped = normalInput
            .replace(/niṅ$/, '').replace(/ning$/, '')
            .replace(/ekakĕn$/, 'i').replace(/ekaken$/, 'i')
            .replace(/aakĕn$/, 'a').replace(/aaken$/, 'a')
            .replace(/akĕn$/, '').replace(/aken$/, '')
            .replace(/èṅ$/, 'a').replace(/eṅ$/, 'a').replace(/eng$/, 'a')
            .replace(/aniṅ$/, 'a').replace(/aning$/, 'a')
            .replace(/iṅ$/, '').replace(/ing$/, '');

    // 4. Lucuti Awalan Non-Nasal & Seselan
    let dePrefixed = stripped.replace(/^(ka|sa|ma|rin|sin|in|um)/, '');
    let deInfixed = dePrefixed.replace(/^([b-df-hj-np-tv-z])(in|um)([a-z]+)/, '$1$3');

    // Identifikasi apakah kata memiliki awalan Nasal (a / pa)
    let nasalPrefixRemoved = stripped;
    let hasNasalPrefix = false;
    if (stripped.startsWith('a')) { nasalPrefixRemoved = stripped.substring(1); hasNasalPrefix = true; }
    else if (stripped.startsWith('pa')) { nasalPrefixRemoved = stripped.substring(2); hasNasalPrefix = true; }

    // 5. Pencocokan Heuristik Tingkat Lanjut
    for (let i = 0; i <= 9; i++) {
        if (!kamusData[`nilai${i}`]) continue;

        for (let obj of kamusData[`nilai${i}`]) {
            let dasar = obj.kata_dasar.toLowerCase().replace(/å/g, 'a').replace(/[éèĕ]/g, 'e');
            
            // Jika setelah dilucuti biasa, kata dasar ketemu secara persis
            if (dasar === stripped || dasar === dePrefixed || dasar === deInfixed) {
                return { nilai: i, kata_dasar: obj.kata_dasar };
            }

            // Fallback (Substring Match)
            if (normalInput.includes(dasar) && dasar.length > bestLength) {
                bestLength = dasar.length;
                bestMatch = { nilai: i, kata_dasar: obj.kata_dasar };
            }

            // 6. Pencocokan Khusus Aturan Asimilasi Nasal (Sandhi Wyanjana)
            if (hasNasalPrefix && nasalPrefixRemoved.length > 0) {
                let firstNasal = nasalPrefixRemoved.charAt(0);
                let isNg = nasalPrefixRemoved.startsWith('ng');
                let restAfterNasal = isNg ? nasalPrefixRemoved.substring(2) : nasalPrefixRemoved.substring(1);
                
                let firstCharDasar = dasar.charAt(0);
                let restDasar = dasar.substring(1);

                let isValidNasal = false;

                // KASUS 1: Huruf Luluh (k, t, s, c, p, w)
                // Huruf depan kata dasar hilang digantikan huruf nasal
                if (restAfterNasal === restDasar) {
                    if (firstNasal === 'ṅ' || isNg) { if (firstCharDasar === 'k') isValidNasal = true; }
                    else if (firstNasal === 'n') { if (firstCharDasar === 't') isValidNasal = true; }
                    else if (firstNasal === 'ñ') { if (['s', 'c'].includes(firstCharDasar)) isValidNasal = true; }
                    else if (firstNasal === 'm') { if (['p', 'w'].includes(firstCharDasar)) isValidNasal = true; }
                }
                
                // KASUS 2: Huruf Tetap (g, d, j, b, m) atau Berawalan Vokal
                // Huruf dasar tidak hilang, melainkan sekadar ditempeli nasal di depannya
                if (restAfterNasal === dasar) {
                    if (firstNasal === 'ṅ' || isNg) { if (['g', 'a', 'i', 'u', 'e', 'o', 'å', 'é', 'è', 'ĕ'].includes(firstCharDasar)) isValidNasal = true; }
                    else if (firstNasal === 'n') { if (firstCharDasar === 'd') isValidNasal = true; }
                    else if (firstNasal === 'ñ') { if (firstCharDasar === 'j') isValidNasal = true; }
                    else if (firstNasal === 'm') { if (['b', 'm'].includes(firstCharDasar)) isValidNasal = true; }
                }

                if (isValidNasal && dasar.length > bestLength) {
                    bestLength = dasar.length;
                    bestMatch = { nilai: i, kata_dasar: obj.kata_dasar };
                }
            }
        }
    }
    
    return bestMatch;
}

function prosesDekodeSengkalan() {
    const inputTeks = document.getElementById('inputSengkalan').value.trim();
    const divHasil = document.getElementById('hasilDekode');
    
    if (!inputTeks) {
        alert("Harap masukkan kalimat sengkalan terlebih dahulu.");
        return;
    }

    let tokens = inputTeks.replace(/[.,]/g, '').split(/\s+/);
    let hasilDigitArray = [];
    let rincianKata = [];

    tokens.forEach(token => {
        let hasilTebak = tebakNilaiKata(token);
        
        if (hasilTebak !== null) { 
            let nilai = hasilTebak.nilai;
            let dasar = hasilTebak.kata_dasar;

            if (nilai !== "?") {
                hasilDigitArray.push(nilai);
                rincianKata.push(`• <strong>${token}</strong> ➔ dasar: <em>${dasar}</em> = <strong>[${nilai}]</strong>`);
            } else {
                hasilDigitArray.push("?");
                rincianKata.push(`• <strong style="color:red;">${token}</strong> ➔ dasar: <em>?</em> = <strong>[?]</strong>`);
            }
        } else {
            rincianKata.push(`• <span style="color:#7f8c8d;">${token} ➔ [Diabaikan/Kata Hubung]</span>`);
        }
    });

    if (hasilDigitArray.length === 0) {
        divHasil.innerHTML = `<span style="color:red;">Tidak ada kata bernilai sengkalan yang dikenali.</span>`;
        return;
    }

    let angkaTahun = hasilDigitArray.reverse().join('');
    
    divHasil.innerHTML = `
        Tahun: <strong style="font-size: 1.5em; color: #d35400;">${angkaTahun}</strong><br>
        <div style="margin-top: 15px; font-size: 0.85em; color: #333; background: #fff; padding: 10px; border-radius: 4px; border: 1px solid #ccc;">
            <strong style="display:block; margin-bottom: 5px;">Rincian Penguraian Kata:</strong>
            ${rincianKata.join('<br>')}
        </div>
    `;
}

// ----------------------------------------------------
// BARIS INI YANG PALING PENTING AGAR APLIKASINYA JALAN
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', init);