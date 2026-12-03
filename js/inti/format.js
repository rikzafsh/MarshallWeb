// =============================================================================
// inti/format.js - utilitas teks dan angka yang dipakai semua halaman
// Tidak bergantung pada berkas lain.
// =============================================================================

function pad2(n) {
    return String(n).padStart(2, "0");
}


function isOdd(number) {
  return number % 2 !== 0;
}

// Sisa bagi yang selalu 0..n-1, juga untuk bilangan negatif
// (operator % JavaScript memberi -3 % 8 = -3; modulo(-3, 8) = 5)
function modulo(a, n) {
  return ((a % n) + n) % n;
}


function superscript(text)
{
    text = String(text);
    const map = {
        "0":"⁰", "1":"¹", "2":"²", "3":"³", "4":"⁴",
        "5":"⁵", "6":"⁶", "7":"⁷", "8":"⁸", "9":"⁹",

        "a":"ᵃ", "b":"ᵇ", "c":"ᶜ", "d":"ᵈ", "e":"ᵉ",
        "f":"ᶠ", "g":"ᵍ", "h":"ʰ", "i":"ⁱ", "j":"ʲ",
        "k":"ᵏ", "l":"ˡ", "m":"ᵐ", "n":"ⁿ", "o":"ᵒ",
        "p":"ᵖ", "q":"𐞥", "r":"ʳ", "s":"ˢ", "t":"ᵗ",
        "u":"ᵘ", "v":"ᵛ", "w":"ʷ", "x":"ˣ", "y":"ʸ",
        "z":"ᶻ",

        "A":"ᴬ", "B":"ᴮ", "C":"ꟲ", "D":"ᴰ", "E":"ᴱ",
        "F":"ꟳ", "G":"ᴳ", "H":"ᴴ", "I":"ᴵ", "J":"ᴶ",
        "K":"ᴷ", "L":"ᴸ", "M":"ᴹ", "N":"ᴺ", "O":"ᴼ",
        "P":"ᴾ", "Q":"ꟴ", "R":"ᴿ", "S":"ˢ", "T":"ᵀ",
        "U":"ᵁ", "V":"ⱽ", "W":"ᵂ", "X":"ˣ", "Y":"ʸ",
        "Z":"ᶻ",

        "+":"⁺", "-":"⁻", "=":"⁼", "(":"⁽", ")":"⁾"
    };

    return [...text]
        .map(char => map[char] || char)
        .join("");
}


function subscript(text)
{
    text = String(text);
    const map = {
        "0":"₀", "1":"₁", "2":"₂", "3":"₃", "4":"₄",
        "5":"₅", "6":"₆", "7":"₇", "8":"₈", "9":"₉",

        "a":"ₐ", "e":"ₑ", "h":"ₕ", "i":"ᵢ", "j":"ⱼ",
        "k":"ₖ", "l":"ₗ", "m":"ₘ", "n":"ₙ", "o":"ₒ",
        "p":"ₚ", "r":"ᵣ", "s":"ₛ", "t":"ₜ", "u":"ᵤ",
        "v":"ᵥ", "x":"ₓ",

        "+":"₊", "-":"₋", "=":"₌", "(":"₍", ")":"₎"
    };

    return [...text]
        .map(char => map[char] || char)
        .join("");
}


function namaArah(arah) {
    const petaArah = {
        'E': 'wétan',
        'SE': 'kidul wétan',
        'S': 'kidul',
        'SW': 'kidul kulon',
        'W': 'kulon',
        'NW': 'lor kulon',
        'N': 'lor',
        'NE': 'lor wétan',
        'C': 'tĕṅah',
        'U': 'laṅit',
        'D': 'bumi'
    };
    return petaArah[arah] || arah;
}
function capFirst(str) {
  if (!str) return ""; // Handle empty strings safely
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Tanggal {day, month, year} -> "d/m/y"; null/undefined -> ""
const formatGreg = g => `${g.day}/${g.month}/${g.year}`;
const formatHijri = h => (h ? `${h.day}/${h.month}/${h.year}` : "");

// "²sadånå": nomor kecil di atas, lalu nama dari daftar
const bernomor = (daftar, nomor) => `${superscript(nomor)}${daftar[nomor]}`;
