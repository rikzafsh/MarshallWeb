// Uji kalender Sunda: Saka Sunda, Caka Sunda, induṅ poé, pancawara Sunda. Jalankan dari akar proyek:
//     node tests/uji-kalender-sunda.js
"use strict";
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/inti/format.js", "js/inti/tanggal.js", "js/data/nama-jawa.js", "js/data/nama-sunda.js",
                 "js/sistem/pawukon.js", "js/sistem/sunda.js"]) {
    vm.runInContext(fs.readFileSync(path.join(AKAR, f), "utf8"), ctx, { filename: f });
}
const ambil = nama => vm.runInContext(nama, ctx);
const c = ctx;
const BS = ambil("daftar_bulanSakaSunda"), BC = ambil("daftar_bulanCakaSunda"), TC = ambil("daftar_tahunCakaSunda");
const HS = ambil("daftar_saptawaraSunda"), PS = ambil("daftar_pancawaraSunda"), PJ = ambil("daftar_pancawara");

let gagal = 0;
function cek(nama, kondisi, info = "") {
    if (kondisi) console.log(`  ok    ${nama}`);
    else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const teksSaka = jd => { const s = c.jd2sakaSunda(jd); return `${s.tanggalSakaSunda} ${BS[s.bulanSakaSunda]} ${s.tahunSakaSunda}`; };
const teksCaka = jd => { const s = c.jd2cakaSunda(jd); return `${s.tanggalCakaSunda} ${BC[s.bulanCakaSunda]} ${s.tahunCakaSunda}`; };
const teksGreg = jd => { const g = c.jd2greg(jd); return `${g.day}-${g.month}-${g.year}`; };
const teksIndung = t => { const i = c.tahunCakaSunda2indungPoe(t); return `${HS[i.hariPekan]} ${PS[i.pancawara]}`; };

// 1. Contoh konversi sumber
const jd2012 = c.greg2JD(2012, 3, 1);
cek("1-3-2012 = 10 katiga 1934 Saka", teksSaka(jd2012) === "10 katiga 1934", teksSaka(jd2012));
cek("1-3-2012 = 1 palguna 1948 Caka", teksCaka(jd2012) === "1 palguna 1948", teksCaka(jd2012));
cek("hitungan hari sumber: 734565 - 28481 dan - 44494",
    jd2012 - ambil("SAKA_SUNDA_EPOCH_JD") === 734565 - 28481 && jd2012 - ambil("CAKA_SUNDA_EPOCH_JD") === 734565 - 44494);

// 2. Titik awal
cek("1 kasa 1 = 24-12-78", teksGreg(c.sakaSunda2jd(1, 1, 1)) === "24-12-78", teksGreg(c.sakaSunda2jd(1, 1, 1)));
cek("1 kartika 1 = 27-10-122", teksGreg(c.cakaSunda2jd(1, 1, 1)) === "27-10-122", teksGreg(c.cakaSunda2jd(1, 1, 1)));

// 3. Induṅ poé
cek("induṅ poé 1-120 = soma (sĕnin) manis", teksIndung(1) === "soma manis" && teksIndung(120) === "soma manis", teksIndung(1));
cek("induṅ poé 121-240 = radité (ahad) kaliwon", teksIndung(121) === "radité kaliwon" && teksIndung(240) === "radité kaliwon", teksIndung(121));
cek("induṅ poé 1921-2040 = tumpĕk kaliwon", teksIndung(1952) === "tumpĕk kaliwon", teksIndung(1952));
{
    // tiap induṅ poé mundur satu hari dan satu pancawara
    let ok = true;
    for (let k = 1; k < 40; k++) {
        const a = c.tahunCakaSunda2indungPoe(120 * (k - 1) + 1), b = c.tahunCakaSunda2indungPoe(120 * k + 1);
        ok &&= (a.hariPekan + 5) % 7 + 1 === b.hariPekan && (a.pancawara + 3) % 5 + 1 === b.pancawara;
    }
    cek("induṅ poé mundur satu hari dan satu pancawara tiap 120 tahun", ok);
}

// 4. Pancawara Sunda = pancawara Jawa digeser dua
{
    let ok = true;
    for (let jd = jd2012 - 20; jd < jd2012 + 20; jd++) {
        const j = PJ[c.jd2w5(jd)], s = PS[c.jd2w5Sunda(jd)];
        const pasangan = { "lĕgi": "pon", "pahiṅ": "wagé", "pòn": "kaliwon", "wagé": "manis", "kliwòn": "paiṅ" };
        ok &&= pasangan[j] === s;
    }
    cek("lĕgi→pon, pahiṅ→wagé, pòn→kaliwon, wagé→manis, kliwòn→paiṅ", ok);
}

// 5. Pawukon dan wewaran Sunda terhadap tabel rujukan (tests/rujukan/wewaran-sunda.csv)
{
    const baris = fs.readFileSync(path.join(AKAR, "tests/rujukan/wewaran-sunda.csv"), "utf8").trim().split(/\r?\n/).slice(1)
        .map(l => l.split(";"));
    // nama dalam tabel (ASCII) menurut urutan nomor Jawa/Bali, sejajar dengan data/nama-sunda.js
    const TABEL = {
        wuku: ["Sinta", "Landhep", "Wukir", "Kuranthil", "Tolu", "Gumbreg", "Warigalit", "Warigagung", "Julungwangi",
               "Sungsang", "Galungan", "Kuningan", "Langkir", "Mandasiya", "Julungpujut", "Pahang", "Kuruwelut",
               "Marakeh", "Tambir", "Medhangkungan", "Maktal", "Wuye", "Manahil", "Prangbakat", "Bala", "Wugu",
               "Wayang", "Kulawu", "Dhukut", "Watugunung"],
        1: ["Luwang"], 2: ["Menga", "Pepet"], 3: ["Dora", "Way", "Jantara"], 4: ["Sri", "Laba", "Jaya", "Menala"],
        5: ["Manis", "Paing", "Pon", "Wage", "Kaliwon"], 6: ["Tungleh", "Aryang", "Urukung", "Paniron", "Was", "Maulu"],
        7: ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
        8: ["Sri", "Endra", "Guru", "Yama", "Rudra", "Brama", "Kala", "Uma"],
        9: ["Dangu", "Jagur", "Gigis", "Kerangan", "Nohan", "Wogan", "Tulus", "Wurung", "Dadi"],
        10: ["Pendhita", "Pati", "Suka", "Dhuka", "Sri", "Manuh", "Manusa", "Raja", "Dewa", "Raseksa"],
    };
    const FUNGSI = { wuku: "np2wukuSunda" };
    for (let k = 1; k <= 10; k++) FUNGSI[k] = `np2w${k}Sunda`;
    const kolom = ["wuku", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    for (const k of kolom) {
        const salah = [];
        for (const b of baris) {
            const npS = c.npJawa2npSunda(+b[0]);
            const nyata = c[FUNGSI[k]](npS), harap = TABEL[k].indexOf(b[k === "wuku" ? 1 : k + 1]) + 1;
            if (nyata !== harap) salah.push(b[0]);
        }
        cek(`${k === "wuku" ? "wuku" : "wara " + k} Sunda cocok dengan tabel (210 hari)`, !salah.length, `np Jawa ${salah.slice(0, 5)}`);
    }
    cek("sinta Sunda = np Jawa 141, galuṅan Sunda = sinta Jawa",
        c.npJawa2npSunda(141) === 1 && c.npSunda2npJawa(1) === 141 && c.np2wukuSunda(c.npJawa2npSunda(1)) === 11);
    const jd = c.greg2JD(2026, 12, 6);
    cek("jd2*Sunda = np2*Sunda(jd2npSunda)", c.jd2w8Sunda(jd) === c.np2w8Sunda(c.jd2npSunda(jd))
        && c.jd2w9Sunda(jd) === c.np2w9Sunda(c.jd2npSunda(jd)) && c.jd2wukuSunda(jd) === c.np2wukuSunda(c.jd2npSunda(jd)));
    const D = ["Sunda", "wukuSunda", "ekawaraSunda", "dwiwaraSunda", "triwaraSunda", "caturwaraSunda", "pancawaraSunda",
               "sadwaraSunda", "astawaraSunda", "sangawaraSunda", "dasawaraSunda"].slice(1).map(n => ambil(`daftar_${n}`));
    cek("panjang daftar nama wuku dan wara Sunda", D.map(d => d.length - 1).join() === "30,1,2,3,4,5,6,8,9,10");
}

// 6. Panjang tahun, bulan, dan daur
cek("128 tahun Saka = 46751 hari", c.sakaSunda2jd(1, 1, 129) - c.sakaSunda2jd(1, 1, 1) === 46751);
cek("Saka kabisat: 1936 ya, 1934 tidak, 1920 (15×128) tidak",
    c.isKabisatSakaSunda(1936) && !c.isKabisatSakaSunda(1934) && !c.isKabisatSakaSunda(1920));
cek("120 tahun Caka = 42524 hari", c.cakaSunda2jd(1, 1, 121) - c.cakaSunda2jd(1, 1, 1) === 42524);
cek("windu Caka = 2835 hari", c.cakaSunda2jd(1, 1, 9) - c.cakaSunda2jd(1, 1, 1) === 2835);
cek("tahun panjang Caka: moñèt, ĕmbé, huraṅ tutug; tahun 120 pendek",
    [1, 2, 3, 4, 5, 6, 7, 8].map(c.panjangTahunCakaSunda).join() === "354,355,354,354,355,354,354,355"
    && c.panjangTahunCakaSunda(120) === 354 && c.panjangTahunCakaSunda(240) === 354);
cek("1948 Caka = kalabaṅ", TC[c.tahunCakaSunda2taun(1948)] === "kalabaṅ");
{
    // 1952: taun ⁸huraṅ tutug, windu ⁴sañcaya, tuṅgul windu ka-1, tuṅgul poé ka-17
    const w = c.tahunCakaSunda2windu(1952), W = ambil("daftar_winduCakaSunda");
    cek("1952 = ⁸huraṅ tutug", c.tahunCakaSunda2taun(1952) === 8 && TC[8] === "huraṅ tutug");
    cek("1952 = windu ⁴sañcaya, tuṅgul windu ka-1, tuṅgul poé ka-17",
        w.windu === 4 && W[4] === "sañcaya" && w.tunggulWindu === 1 && w.tunggulPoe === 17, JSON.stringify(w));
    const w15 = c.tahunCakaSunda2windu(2040);
    cek("windu ke-15 induṅ poé = sĕṅara, tuṅgul windu ka-4", w15.winduKe === 15 && w15.windu === 3 && w15.tunggulWindu === 4);
}
{
    const p = [1, 15, 16, 30].map(t => c.tanggalCakaSunda2paksa(t)).map(x => `${x.tanggalPaksa}${"_sk"[x.paksa]}`);
    cek("tanggal 1, 15, 16, 30 = 1s, 15s, 1k, 15k", p.join() === "1s,15s,1k,15k", p.join());
}
{
    // naktu dari induṅ poé = hari dan pancawara hasil JD, semua tanggal 1-2400 Caka (sampel tahun)
    let ok = true, info = "";
    for (let t = 1; t <= 2400 && ok; t += 7) for (let b = 1; b <= 12 && ok; b++) for (const d of [1, 13, 29]) {
        const jd = c.cakaSunda2jd(d, b, t), n = c.cakaSunda2poeNaktu(d, b, t);
        if (n.hari !== c.jd2hariPekan(jd) + 1 || n.pancawara !== c.jd2w5Sunda(jd)) { ok = false; info = `${d}/${b}/${t}`; break; }
    }
    cek("hitungan naktu taun + bulan = hari dan pancawara sebenarnya", ok, info);
}
{
    let ok = true;
    for (const t of [1, 120, 1933, 1936, 1920, 2048]) {
        let jml = 0;
        for (let b = 1; b <= 12; b++) jml += c.panjangBulanSakaSunda(b, t);
        ok &&= jml === c.panjangTahunSakaSunda(t) && c.sakaSunda2jd(1, 1, t + 1) - c.sakaSunda2jd(1, 1, t) === jml;
        jml = 0;
        for (let b = 1; b <= 12; b++) jml += c.panjangBulanCakaSunda(b, t);
        ok &&= jml === c.panjangTahunCakaSunda(t) && c.cakaSunda2jd(1, 1, t + 1) - c.cakaSunda2jd(1, 1, t) === jml;
    }
    cek("jumlah panjang bulan = panjang tahun = selisih awal tahun", ok);
}

// 7. Bolak-balik harian dan kesinambungan
{
    let ok = true, info = "";
    let lalu = c.jd2sakaSunda(c.greg2JD(-200, 1, 1) - 1), laluC = c.jd2cakaSunda(c.greg2JD(-200, 1, 1) - 1);
    for (let jd = c.greg2JD(-200, 1, 1); jd < c.greg2JD(2400, 1, 1); jd++) {
        const s = c.jd2sakaSunda(jd), k = c.jd2cakaSunda(jd);
        const balik = c.sakaSunda2jd(s.tanggalSakaSunda, s.bulanSakaSunda, s.tahunSakaSunda) === jd
                   && c.cakaSunda2jd(k.tanggalCakaSunda, k.bulanCakaSunda, k.tahunCakaSunda) === jd;
        const lanjutS = s.tanggalSakaSunda === lalu.tanggalSakaSunda + 1
                     || (s.tanggalSakaSunda === 1 && lalu.tanggalSakaSunda === c.panjangBulanSakaSunda(lalu.bulanSakaSunda, lalu.tahunSakaSunda));
        const lanjutC = k.tanggalCakaSunda === laluC.tanggalCakaSunda + 1
                     || (k.tanggalCakaSunda === 1 && laluC.tanggalCakaSunda === c.panjangBulanCakaSunda(laluC.bulanCakaSunda, laluC.tahunCakaSunda));
        if (!(balik && lanjutS && lanjutC)) { ok = false; info = teksGreg(jd); break; }
        lalu = s; laluC = k;
    }
    cek("bolak-balik dan kesinambungan harian -200 s.d. 2400", ok, info);
}

// 8. 1 kasa tetap di sekitar titik balik Desember
{
    const tahun = [1700, 1800, 1900, 1950, 2000];
    const tgl = tahun.map(t => teksGreg(c.sakaSunda2jd(1, 1, t)));
    cek("1 kasa 1700-2000 Saka jatuh 21-23 Desember",
        tahun.every(t => { const g = c.jd2greg(c.sakaSunda2jd(1, 1, t)); return g.month === 12 && g.day >= 21 && g.day <= 23; }),
        tgl.join(", "));
}

// Hitungan poé Kampung Kuta (Fendi Rizal dkk.) dan kolenjer Baduy (Maulida Inayah)
{
    const N = ambil("daftar_numbukKuta"), K = ambil("daftar_kolenjerBaduy");
    // cari hari dengan saptawara (1 ahad … 7 saptu) dan pasaran (1 manis … 5 kaliwon) tertentu
    const cari = (w7, w5) => { let x = c.greg2JD(2026, 12, 1); while (c.jd2w7(x) !== w7 || c.jd2w5(x) !== w5) x++; return x; };
    const senenPon = c.jd2jejemKuta(cari(2, 3)), saptuPahing = c.jd2jejemKuta(cari(7, 2));
    cek("jejem sĕnin pon = 11, saptu paiṅ = 18 numbuk aki", senenPon.jejem === 11 && saptuPahing.jejem === 18 && N[saptuPahing.numbuk] === "aki",
        `${senenPon.jejem} ${saptuPahing.jejem} ${N[saptuPahing.numbuk]}`);
    cek("naptu sĕnin paiṅ = 7", c.jd2naptuKuta(cari(2, 2)) === 7, c.jd2naptuKuta(cari(2, 2)));
    // lahir kĕmis wagé (8 + 7), bepergian ahad kaliwon (5 + 9): 29, sisa 4 = lara
    cek("kolenjer: weton kĕmis wagé bepergian ahad kaliwon = lara", K[c.kolenjerInditBaduy(5, 4, cari(1, 5))] === "lara",
        K[c.kolenjerInditBaduy(5, 4, cari(1, 5))]);
}

// Kala Sunda tĕmbĕy
cek("1963 Caka = 17682 kala candra Sunda tĕmbĕy", c.tahunCakaSunda2tembey(1963) === 17682);
cek("1948 Saka = 17264 kala surya Sunda tĕmbĕy", c.tahunSakaSunda2tembey(1948) === 17264);

console.log(gagal ? `\n${gagal} uji gagal.` : "\nSemua uji lulus.");
process.exitCode = gagal ? 1 : 0;