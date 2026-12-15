"use strict";

// =============================================================================
// sengkalan/halaman.js - penyusun sengkalan/index.html (pembuat dan pembaca)
// Logika ada di sengkalan.js; berkas ini hanya membaca form dan menulis hasil.
// =============================================================================

const kamusSengkalan = bangunKamus(DATA_SENGKALAN);

const SUMBER_KATA = { dasar: "kata dasar", turunan: "bentuk berimbuhan", berimbuhan: "daftar berimbuhan",
                      korpus: "korpus", tebakan: "tebakan (imbuhan dilucuti)" };

// Teks masukan pengguna selalu di-escape sebelum masuk ke HTML
function escapeHtml(teks) {
    return String(teks).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

const persen = p => `${Math.round(p * 100)}%`;

function tulis(id, html) {
    document.getElementById(id).innerHTML = html;
}


// ----------------------------------------------------------------------------
// Pembuat
// ----------------------------------------------------------------------------

function jumlahKataMin() {
    const tahun = document.getElementById("tahun").value.trim();
    return Math.max(tahun.length, 1);
}

// Pilihan pola menurut jumlah kata; pola yang tidak bisa diisi untuk tahun itu dinonaktifkan
function perbaruiPilihanPola() {
    const masukan = document.getElementById("jumlah-kata");
    const min = jumlahKataMin();
    masukan.min = min;
    if (Number(masukan.value) < min) masukan.value = min;
    const n = Number(masukan.value);

    const tahun = document.getElementById("tahun").value.trim();
    const digit = /^\d+$/.test(tahun) ? digitTerbalik(tahun, n) : null;
    const pilih = document.getElementById("pola");
    const lama = pilih.value;
    const pola = daftarPola(kamusSengkalan).filter(p => jumlahSlot(p.token) === n);
    pilih.innerHTML = `<option value="">acak (${pola.length} pola ${n} kata)</option>` + pola.map(p => {
        const bisa = !digit || polaBisaDipakai(p.token, digit, kamusSengkalan);
        return `<option value="${escapeHtml(p.teks)}"${bisa ? "" : " disabled"}>${escapeHtml(p.teks)}${bisa ? "" : " (tidak bisa)"}</option>`;
    }).join("");
    if ([...pilih.options].some(o => o.value === lama && !o.disabled)) pilih.value = lama;
}

function htmlKataHasil(k) {
    if (k.dasar === undefined) return `<span class="kata tanpa-nilai"><span>${escapeHtml(k.bentuk)}</span><span class="digit">&nbsp;</span></span>`;
    const judul = `${k.dasar} (${k.kelas}) = ${k.watak}${k.arti ? ": " + k.arti : ""}`;
    return `<span class="kata" title="${escapeHtml(judul)}"><span>${escapeHtml(k.bentuk)}</span><span class="digit">${k.watak}</span></span>`;
}

function htmlStatusBaca(h, digit) {
    if (h.cocok) return `<span class="cocok" title="Terbaca kembali sebagai tahun yang sama">✓</span>`;
    const lain = h.bacaan.slice(0, 3).map(b => `${b.digit} (${persen(b.peluang)})`).join(", ");
    return `<span class="tidak-cocok" title="Kata bernilai ganda: bacaan teratas berbeda">⚠ terbaca ${lain}; ${digit} kurang mungkin</span>`;
}

function prosesBuat() {
    const tahun = document.getElementById("tahun").value.trim();
    tulis("hasil-buat", "");
    tulis("tercatat", "");
    if (!/^\d+$/.test(tahun)) {
        tulis("pesan-buat", "Masukkan angka tahun berupa bilangan bulat tidak negatif.");
        return;
    }
    const jumlahKata = Number(document.getElementById("jumlah-kata").value);
    const hasil = buatSengkalan(tahun, kamusSengkalan, {
        jumlahKata,
        pola: document.getElementById("pola").value || null,
        jumlah: Math.min(Math.max(Number(document.getElementById("jumlah-opsi").value) || 10, 1), 50),
    });
    tulis("pesan-buat", hasil.pesan ? escapeHtml(hasil.pesan) : "");

    const tercatat = sengkalanTercatat(tahun, DATA_SENGKALAN);
    if (tercatat.length) {
        tulis("tercatat", `<b>Tercatat di korpus untuk tahun ${escapeHtml(tahun)}:</b>
            <ul class="mb-0">${tercatat.map(b => `<li><i>${escapeHtml(b.kalimat)}</i></li>`).join("")}</ul>`);
    }

    const digit = digitTerbalik(tahun, Math.max(jumlahKata, tahun.length)).reverse().join("");
    tulis("hasil-buat", hasil.hasil.map(h => `
        <li>
            <div class="kalimat">${h.kata.map(htmlKataHasil).join("")}</div>
            <div class="kecil">${htmlStatusBaca(h, digit)} <span class="lencana">${escapeHtml(h.pola)}</span></div>
        </li>`).join(""));
}


// ----------------------------------------------------------------------------
// Pembaca
// ----------------------------------------------------------------------------

function htmlCalonKata(k) {
    if (k.abaikan) return `<span class="text-muted">tanpa nilai</span>`;
    if (!k.calon.length) return `<span class="tidak-cocok">tidak dikenal (?)</span>`;
    return k.calon.map(c => {
        const s = c.contoh;
        const dasar = s.dasar && s.dasar !== k.kata ? `, dasar <i>${escapeHtml(s.dasar)}</i>` : "";
        return `<b>${c.watak}</b> <span class="text-muted">(${persen(c.peluang)}${dasar}; ${SUMBER_KATA[s.sumber]})</span>`;
    }).join("<br>");
}

function prosesBaca() {
    const kalimat = document.getElementById("kalimat").value.trim();
    if (!kalimat) {
        tulis("hasil-baca", `<div class="pesan">Masukkan kalimat sengkalan.</div>`);
        return;
    }
    const { kata, bacaan } = bacaSengkalan(kalimat, kamusSengkalan);
    if (!bacaan.length) {
        tulis("hasil-baca", `<div class="pesan">Tidak ada kata bernilai yang dikenali.</div>`);
        return;
    }
    const [utama, ...lain] = bacaan;
    const teksTahun = b => b.tahun === null ? b.digit : (b.digit.length > String(b.tahun).length ? `${b.tahun} (${b.digit})` : b.digit);
    const tercatat = utama.tahun !== null && sengkalanTercatat(utama.tahun, DATA_SENGKALAN)
        .some(b => kunciKata(b.kalimat) === kunciKata(kata.map(k => k.kata).join(" ")));

    tulis("hasil-baca", `
        <div>Tahun: <span class="tahun-utama">${escapeHtml(teksTahun(utama))}</span>
            <span class="text-muted">(${persen(utama.peluang)}${tercatat ? "; tercatat di korpus" : ""})</span></div>
        ${lain.length ? `<div class="kecil">Kemungkinan lain: ${lain.slice(0, 8)
            .map(b => `${escapeHtml(teksTahun(b))} (${persen(b.peluang)})`).join(", ")}${lain.length > 8 ? ", …" : ""}</div>` : ""}
        <table class="tabel-baca mt-2">
            <thead><tr><th>kata</th><th>watak (peluang; asal)</th></tr></thead>
            <tbody>${kata.map(k => `<tr><td class="${k.tebakan ? "tebakan" : ""}">${escapeHtml(k.kata)}</td>
                <td>${htmlCalonKata(k)}</td></tr>`).join("")}</tbody>
        </table>`);
}


document.addEventListener("DOMContentLoaded", () => {
    const d = DATA_SENGKALAN;
    tulis("ringkasan-kamus", `${d.dasar.length} kata dasar, ${d.bentuk.length} kata berimbuhan,
        ${d.korpus.length} sengkalan bertahun, ${d.pola.length} pola`);

    document.getElementById("tahun").addEventListener("input", perbaruiPilihanPola);
    document.getElementById("jumlah-kata").addEventListener("input", perbaruiPilihanPola);
    document.getElementById("form-buat").addEventListener("submit", prosesBuat);
    document.getElementById("form-baca").addEventListener("submit", prosesBaca);
    perbaruiPilihanPola();
});