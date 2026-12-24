"use strict";

// =============================================================================
// halaman/beranda.js - penyusun index.html (halaman pilihan kalender)
//
// Hanya menulis tanggal hari ini (menurut tanggal sipil di komputer pengguna)
// pada bilah atas dan pada setiap kartu kalender.
// Butuh: ui/halaman.js (isiElemen)
// =============================================================================

// Jawa Mataraman: tanggal, bulan, tahun, hari pasaran, wuku
function kiniJawa(jd) {
    const { tanggalJawa, bulanJawa, tahunJawa } = jd2jawa(jd);
    return `${tanggalJawa} ${daftar_bulanJawa[bulanJawa]} ${tahunJawa},
        ${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]},
        wuku ${daftar_wuku[jd2wuku(jd)]}`;
}

// Bugis: tanggal bilaṅ tauṅ, Hijriah Bugis, bilaṅ duappulo dan putaran
function kiniBugis(jd) {
    const { tanggalBugis, bulanBugis, tahunBugis } = jd2bugis(jd);
    const h = jd2hijriahBugis(jd);
    return `${tanggalBugis} ${daftar_bulanBugis[bulanBugis]} ${tahunBugis};
        ${h.tanggalHijriahBugis} ${daftar_bulanHijriahBugis[h.bulanHijriahBugis]} ${h.tahunHijriahBugis};
        ${daftar_bilangDuappulo[jd2bilangDuappulo(jd)]} ${daftar_putaranBilang[jd2putaranBilang(jd)]}`;
}

// Bali: taṅgal sasih, tahun Saka, hari, wuku, rahinan
function kiniBali(jd) {
    const s = jd2sakaBali(jd);
    const ket = daftar_keteranganTanggalBali[s.keteranganTanggal];
    const tanggal = s.keteranganTanggal >= 3 ? ket : `${ket} ${s.tanggalSasih}`;
    const sisipan = daftar_sisipanSasihBali[s.sisipan];
    const rahinan = jd2rahinanBali(jd).map(n => daftar_rahinanBali[n]);
    return `${tanggal}, sasih ${sisipan ? sisipan + " " : ""}${daftar_sasihBali[s.sasih]}, Saka ${s.tahunSaka};
        ${daftar_saptawaraBali[jd2w7(jd)]} ${daftar_pancawaraBali[jd2w5(jd)]},
        wuku ${daftar_wukuBali[jd2wuku(jd)]}${rahinan.length ? `; <b>${rahinan.join(", ")}</b>` : ""}`;
}

// Sasak: tanggal, bulan, tahun (windon), hari pasaran, mangsĕ
function kiniSasak(jd) {
    const { tanggalSasak, bulanSasak, tahunSasak } = jd2sasak(jd);
    const m = jd2mangseSasak(jd);
    return `${tanggalSasak} ${daftar_bulanSasak[bulanSasak]} ${daftar_tahunSasak[tahunSasak2windon(tahunSasak)]} ${tahunSasak},
        ${daftar_hariSasak[jd2w7(jd)]} ${daftar_pancawaraSasak[jd2w5(jd)]},
        mangsĕ ${daftar_mangseSasak[m.mangse]} (${daftar_musimSasak[m.musim]})`;
}

// Sunda: tanggal Caka (1s … 15k, taun), tanggal Saka, hari pancawara, wuku Sunda
function kiniSunda(jd) {
    const c = jd2cakaSunda(jd), s = jd2sakaSunda(jd);
    const { paksa, tanggalPaksa } = tanggalCakaSunda2paksa(c.tanggalCakaSunda);
    return `${tanggalPaksa}${singkatan_paksaCakaSunda[paksa]} ${daftar_bulanCakaSunda[c.bulanCakaSunda]}
        ${daftar_tahunCakaSunda[tahunCakaSunda2taun(c.tahunCakaSunda)]} ${c.tahunCakaSunda} C;
        ${s.tanggalSakaSunda} ${daftar_bulanSakaSunda[s.bulanSakaSunda]} ${s.tahunSakaSunda} S;
        ${daftar_saptawaraSunda[jd2w7Sunda(jd)]} ${daftar_pancawaraSunda[jd2w5Sunda(jd)]},
        wuku ${daftar_wukuSunda[jd2wukuSunda(jd)]}`;
}

// Tengger: taṅgal, sasih, tahun, hari pasaran, wuku, hari raya
function kiniTengger(jd) {
    const t = jd2tengger(jd);
    const ket = daftar_keteranganTanggalTengger[t.keterangan];
    const tanggal = t.keterangan >= 3 ? ket : `${ket} ${t.tanggalMecak ? `${t.tanggal}/${t.tanggalMecak}` : t.tanggal}`;
    const sisipan = daftar_sisipanSasihTengger[t.sisipan];
    const hari = hariRayaUtamaTengger(jd).map(n => daftar_hariRayaTengger[n]);
    return `${tanggal}, sasih ${daftar_sasihTengger[t.sasih]}${sisipan ? " " + sisipan : ""} ${t.tahun};
        ${daftar_saptawaraTengger[jd2w7(jd)]} ${daftar_pancawaraTengger[jd2w5(jd)]},
        wuku ${daftar_wukuTengger[jd2wuku(jd)]}${hari.length ? `; <b>${hari.join(", ")}</b>` : ""}`;
}

// Batak: hari dan nama hari Parhalaan, bulan, tahun (tahun Masehi awalnya)
function kiniBatak(jd) {
    const b = jd2batak(jd);
    return `${b.hari} ${daftar_hariBatak[b.hari]}, bulan ${daftar_bulanBatak[b.bulan]}, taon ${b.tahun};
        pomersa ${daftar_pomersaBatak[jd2pomersaBatak(jd)]}`;
}

// Masehi: tanggal Julian dan Romawi, huruf hari dan huruf dominikal Gregorian
function kiniMasehi(jd) {
    const j = jd2masehi("julian", jd), g = jd2masehi("gregorian", jd);
    const r = teksTanggalRomawi(tanggalRomawi(j.tahun, j.bulan, j.tanggal));
    return `Julian ${j.tanggal} ${daftar_bulanGreg[j.bulan]} ${j.tahun}; ${r} ${angkaRomawi(tahunAUC(j.tahun))} a.u.c.;
        huruf ${hurufHariMasehi("gregorian", g.tahun, g.bulan, g.tanggal).toLowerCase()},
        huruf dominikal ${hurufDominikal("gregorian", g.tahun)}`;
}

// Hijriah: aritmetis II, daur 8 tahun (Bugis), dan KHGT (tabel); hisab hilal
// dan Syamsiah hanya di hijriah.html karena memerlukan data astronomi besar
function kiniHijriah(jd) {
    const a = jd2hijriahAritmetis("II", jd), b = jd2hijriahBugis(jd), k = jd2hijriahKhgt(jd);
    const teks = (t, bl, th) => `${t} ${daftar_bulanHijriah[bl]} ${th}`;
    return `Aritmetis II ${teks(a.tanggal, a.bulan, a.tahun)} H; 8 tahunan ${teks(b.tanggalHijriahBugis, b.bulanHijriahBugis, b.tahunHijriahBugis)} H`
        + (k ? `; KHGT ${teks(k.day, k.month, k.year)} H` : "");
}

document.addEventListener("DOMContentLoaded", () => {
    const jd = jdHariIni();
    const g = jd2greg(jd);
    isiElemen("hari-ini", `Hari ini: <b>${g.day} ${daftar_bulanGreg[g.month]} ${g.year}</b>`);

    // satu kartu yang gagal tidak menghentikan kartu lain
    for (const [id, fn] of [["kini-jawa", kiniJawa], ["kini-bugis", kiniBugis], ["kini-bali", kiniBali], ["kini-sasak", kiniSasak],
                           ["kini-sunda", kiniSunda], ["kini-tengger", kiniTengger],
                           ["kini-batak", kiniBatak], ["kini-masehi", kiniMasehi], ["kini-hijriah", kiniHijriah]]) {
        try { isiElemen(id, fn(jd)); } catch { /* biarkan kosong */ }
    }
});