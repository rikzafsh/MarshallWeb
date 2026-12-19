function dinaAla(jd, mode = "") {

    const w7 = jd2w7(jd);
    const w5 = jd2w5(jd);

    const data = [
        {
            w7: 1,
            w5: 2,
            trig: "ahad paiṅ",
            name: "dinå ålå",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 3"
        },
        {
            w7: 7,
            w5: 3,
            trig: "sĕtu pon",
            name: "dinå ålå",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 3"
        },
        {
            w7: 6,
            w5: 4,
            trig: "jĕmuwah wagé",
            name: "dinå ålå",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 3"
        },
        {
            w7: 3,
            w5: 5,
            trig: "slåså kliwon",
            name: "dinå ålå",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 3"
        },
        {
            w7: 2,
            w5: 1,
            trig: "sĕnèn lĕgi",
            name: "dinå ålå",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 3"
        },
        {
            w7: 5,
            w5: 4,
            trig: "kĕmis wagé",
            name: "dinå ålå",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 3"
        }
    ];

    const hasil = data.filter(
        item => item.w7 === w7 && item.w5 === w5
    );

    if (mode === "info") {
        return hasil.map(({ name, desc, source, trig }) => ({
            trig,
            name,
            desc,
            source
        }));
    }

    return {
        result: hasil.length > 0,
        data: hasil
    };
}

// SEPERTINYA INI HANYA BERLAKU PADA KURUP ABOGE. VERSI DIPERBAIKI GUNAKAN FUNGSI dinaTanpaTanggal()
// function dinaAlaBanget(jd, mode = "") {

//     const info = {
//         name: "dinå ålå baṅĕt",
//         desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
//         source: "KPBA 4"
//     };

//     if (mode === "info") {
//         return info;
//     }

//     const w7 = jd2w7(jd);
//     const w5 = jd2w5(jd);

//     const data = [
//         [4, 1, "rĕbo lĕgi"],
//         [1, 2, "akad pahiṅ"],
//         [5, 3, "kĕmis pon"],
//         [3, 4, "slåså wagĕ"],
//         [7, 5, "sĕtu kliwon"]
//     ];

//     const trig = data
//         .filter(([a, b]) => w7 === a && w5 === b)
//         .map(([, , nama]) => nama);

//     return {
//         result: trig.length > 0,
//         trig: trig,
//         ...info
//     };
// }

function dinaTanpaTanggal(jd, mode = "") {
    // 1. Cari 1 Sura Alip di kurup/windu ini
    let jdAlip = jd;
    while (jd2noTahunJawa(jdAlip) !== 1) {
        jdAlip -= 354; // Mundur mencari tahun ke-1
    }
    const jd1SuraAlip = jd2hariAwalTahunJawa(jdAlip);

    // 2. Jarak tetap (offset) Dina Tanpa Tanggal dari 1 Sura Alip
    const offsetTanpaTanggal = [7, 18, 20, 29, 31];

    // 3. Cek apakah jarak weton hari ini cocok dengan salah satu offset
    const wetonAwal = jd1SuraAlip % 35;
    const wetonHariIni = jd % 35;

    // Cek apakah weton hari ini merupakan hasil dari weton awal + offset
    const isTanpaTanggal = offsetTanpaTanggal.some(
        offset => (wetonAwal + offset) % 35 === wetonHariIni
    );

    if (!isTanpaTanggal) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const kurup = `a${daftar_saptawara_kurup[jd2w7(jd2hariAwalKurupJawa(jd))]}${daftar_pancawara_kurup[jd2w5(jd2hariAwalKurupJawa(jd))]}`;
    const w7 = daftar_saptawara[jd2w7(jd)];
    const w5 = daftar_pancawara[jd2w5(jd)];
    const trigOtomatis = `${w7} ${w5} kurup ${kurup}`;

    // 4. Output jika terdeteksi sebagai Dina Tanpa Tanggal
    const hasilData = [{
        trig: trigOtomatis,
        name: "dinå tanpå taṅgal",
        desc: "dinå ålå baṅĕt, ora kĕna kaṅgo lĕluṅan lan liya-liyané",
        source: ""
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}


function dinaTaliwangke(jd, mode = "") {

    const np = jd2np(jd);

    const data = [
        {
            np: 149,
            trig: "sĕnèn kliwon wuyé",
            name: "taliwaṅké somayé",
            symb: "pasaṅan manuk",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 5"
        },
        {
            np: 185,
            trig: "slåså lĕgi wayaṅ",
            name: "taliwaṅké aṅgarayaṅ",
            symb: "tĕjå lumaku patiné andåkå wånå",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 5"
        },
        {
            np: 11,
            trig: "rĕbo pahiṅ landĕp",
            name: "taliwaṅké bodanĕp",
            symb: "iwak priṅgå mati",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 5"
        },
        {
            np: 47,
            trig: "kĕmis pon warigalit",
            name: "taliwaṅké warigamis",
            symb: "jalmå mati",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 5"
        },
        {
            np: 83,
            trig: "jĕmuwah wagé kuniṅan",
            name: "taliwaṅké sukråhiṅan",
            symb: "tuwuhan gagar",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 5"
        },
        {
            np: 119,
            trig: "sĕtu kliwon kuruwĕlut",
            name: "taliwaṅké tumpakloté",
            symb: "kapas agriṅ",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 5"
        },
    ];

    const hasil = data.filter(
        item => item.np === np
    );

    if (mode === "info") {
        return hasil.map(({ name, desc, source, trig, symb }) => ({
            trig,
            name,
            symb,
            desc,
            source
        }));
    }

    return {
        result: hasil.length > 0,
        data: hasil
    };
}

function dinaSamparwangke(jd, mode = "") {

    const np = jd2np(jd);

    const data = [
        {
            np: 44,
            trig: "sĕnèn kliwon warigalit",
            name: "samparwaṅké",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 6"
        },
        {
            np: 170,
            trig: "sĕnèn lĕgi bålå",
            name: "samparwaṅké",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 6"
        },
        {
            np: 86,
            trig: "sĕnèn pahiṅ laṅkir",
            name: "samparwaṅké",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 6"
        },
        {
            np: 2,
            trig: "sĕnèn pon sintå",
            name: "samparwaṅké",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 6"
        },
        {
            np: 128,
            trig: "sĕnèn wagé tambir",
            name: "samparwaṅké",
            desc: "prayogå disirik iṅ samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 6"
        },

    ];

    const hasil = data.filter(
        item => item.np === np
    );

    if (mode === "info") {
        return hasil.map(({ name, desc, source, trig }) => ({
            trig,
            name,
            desc,
            source
        }));
    }

    return {
        result: hasil.length > 0,
        data: hasil
    };
}

function kunarpaningWarsa(jd, mode = "") {
    const jdPungkasanTahun = jd2hariAkhirTahunJawa(jd);

    // 1. Cek kesamaan weton (w7 dan w5) menggunakan modulo 35
    // Jika sisa bagi 35-nya berbeda, berarti hari dan pasarannya tidak sama (Early Exit)
    if ((jd % 35) !== (jdPungkasanTahun % 35)) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    // 2. Jika sama, ambil nomor tahun dan petakan ke nama tahunnya
    const noTahunJawa = jd2noTahunJawa(jd);

    const hasilData = [{
        noTahunJawa,
        trig: `dinå pasarané påḍå kaliyan puṅkasan tahun ${daftar_tahunJawa[noTahunJawa]}`,
        name: "kunarpaniṅ warṣå",
        desc: "ora kĕna kaṅgo mantu lan sapaḍané",
        source: "KPBA 7"
    }];

    // 3. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function sangaringWarsa(jd, mode = "") {
    const jd3Sura = jd2hariAwalTahunJawa(jd) + 2;

    // 1. Cek kesamaan weton (w7 dan w5) menggunakan modulo 35
    // Jika sisa bagi 35-nya berbeda, berarti hari dan pasarannya tidak sama (Early Exit)
    if ((jd % 35) !== (jd3Sura % 35)) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    // 2. Jika sama, ambil nomor tahun dan petakan ke nama tahunnya
    const noTahunJawa = jd2noTahunJawa(jd);

    const hasilData = [{
        noTahunJawa,
        trig: `dinå pasarané påḍå kaliyan nalikå 3 surå ${daftar_tahunJawa[noTahunJawa]}`,
        name: "saṅariṅ warṣå",
        desc: "ora kĕna kaṅgo mantu lan sapaḍané",
        source: "KPBA 8"
    }];

    // 3. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function supitWarsa(jd, mode = "") {
    const jdHariSebelumWarsa = jd2hariAwalTahunJawa(jd) - 1;

    // 1. Cek kesamaan weton (w7 dan w5) menggunakan modulo 35
    // Jika sisa bagi 35-nya berbeda, berarti hari dan pasarannya tidak sama (Early Exit)
    if ((jd % 35) !== (jdHariSebelumWarsa % 35)) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    // 2. Jika sama, ambil nomor tahun dan petakan ke nama tahunnya
    const noTahunJawa = jd2noTahunJawa(jd);

    const hasilData = [{
        noTahunJawa,
        trig: `dinå pasarané påḍå kaliyan dina saduruṅé 1 surå ${daftar_tahunJawa[noTahunJawa]}`,
        name: "supit warṣå",
        desc: "ora kĕna kaṅgo mantu lan sapaḍané",
        source: "https://www.youtube.com/watch?v=KQs1jZErs8E"
    }];

    // 3. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function telasanWarsa(jd, mode = "") {
    const n75wAwalTahun = jd2neptu75w(jd2hariAwalTahunJawa(jd));
    const jdTelasan = jd2hariAwalTahunJawa(jd) + n75wAwalTahun -1;

    // 1. Cek kesamaan weton (w7 dan w5) menggunakan modulo 35
    // Jika sisa bagi 35-nya berbeda, berarti hari dan pasarannya tidak sama (Early Exit)
    if ((jd % 35) !== (jdTelasan % 35)) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    // 2. Jika sama, ambil nomor tahun dan petakan ke nama tahunnya
    const noTahunJawa = jd2noTahunJawa(jd);

    const hasilData = [{
        noTahunJawa,
        trig: `dinå pasarané påḍå kaliyan tĕlasan`,
        name: "tĕlasan warṣå",
        desc: "ora kĕna kaṅgo mantu lan sapaḍané",
        source: "https://www.youtube.com/watch?v=KQs1jZErs8E"
    }];

    // 3. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function taliwangkeWarsa(jd, mode = "") {
    // 1. Dapatkan JD untuk 1 Sura pada tahun berjalan
    const jd1Sura = jd2hariAwalTahunJawa(jd);
    const wetonHariIni = jd % 35;

    // 2. Daftar target tanggal di bulan Sura beserta offset-nya dari tanggal 1
    const targetTanggal = [
        { tgl: 1, offset: 0 },
        { tgl: 3, offset: 2 },
        { tgl: 5, offset: 4 },
        { tgl: 7, offset: 6 },
        { tgl: 15, offset: 14 }
    ];

    let matchedTanggal = null;

    // 3. Cek apakah weton hari ini sama dengan salah satu target
    for (const target of targetTanggal) {
        const wetonTarget = (jd1Sura + target.offset) % 35;
        if (wetonHariIni === wetonTarget) {
            matchedTanggal = target.tgl;
            break; // Jika ketemu, hentikan pencarian
        }
    }

    // 4. Early Exit: Jika tidak ada yang cocok, kembalikan kosong
    if (!matchedTanggal) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    // 5. Susun data hasil
    const hasilData = [{
        trig: `dinå pasarané påḍå kaliyan nalika taṅgal ${matchedTanggal} surå`,
        name: "taliwaṅké warṣå",
        desc: "", // Kosongkan sementara, bisa diisi nanti
        source: "" 
    }];

    // 6. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}


function purwaningWarsa(jd, mode = "") {
    const jd1Sura = jd2hariAwalTahunJawa(jd) + 2;

    // 1. Cek kesamaan weton (w7 dan w5) menggunakan modulo 35
    // Jika sisa bagi 35-nya berbeda, berarti hari dan pasarannya tidak sama (Early Exit)
    if ((jd % 35) !== (jd1Sura % 35)) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    // 2. Jika sama, ambil nomor tahun dan petakan ke nama tahunnya
    const noTahunJawa = jd2noTahunJawa(jd);

    const hasilData = [{
        noTahunJawa,
        trig: `dinå pasarané påḍå kaliyan 1 surå ${daftar_tahunJawa[noTahunJawa]}`,
        name: "purwaniṅ warṣå",
        desc: "",
        source: ""
    }];

    // 3. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function sasiRahayu(jd, mode = "") {

    const bulanJawa = jd2jawa(jd).bulanJawa;
    const w7 = jd2w7(jd);

    const data = [
        {
            bulanJawa: 12,
            w7: 4,
            trig: "rĕbo sasi bĕsar",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 12,
            w7: 5,
            trig: "kĕmis sasi bĕsar",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 1,
            w7: 4,
            trig: "rĕbo sasi surå",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 1,
            w7: 5,
            trig: "kĕmis sasi surå",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 2,
            w7: 4,
            trig: "rĕbo sasi sapar",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 2,
            w7: 5,
            trig: "kĕmis sasi sapar",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 3,
            w7: 6,
            trig: "jĕmuwah sasi mulud",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 4,
            w7: 6,
            trig: "jĕmuwah sasi bakdåmulud",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 5,
            w7: 6,
            trig: "jĕmuwah sasi jumadilawal",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 6,
            w7: 7,
            trig: "sĕtu sasi jumadilakir",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 6,
            w7: 1,
            trig: "akad sasi jumadilakir",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 7,
            w7: 7,
            trig: "sĕtu sasi rĕjĕb",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 7,
            w7: 1,
            trig: "akad sasi rĕjĕb",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 8,
            w7: 7,
            trig: "sĕtu sasi ruwah",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 8,
            w7: 1,
            trig: "akad sasi ruwah",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 9,
            w7: 2,
            trig: "sĕnèn sasi påså",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 9,
            w7: 3,
            trig: "slåså sasi påså",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 10,
            w7: 2,
            trig: "sĕnèn sasi sawal",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 10,
            w7: 3,
            trig: "slåså sasi sawal",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 11,
            w7: 2,
            trig: "sĕnèn sasi sĕlå",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        },
        {
            bulanJawa: 12,
            w7: 3,
            trig: "slåså sasi sĕlå",
            name: "sasi rahayu",
            desc: "bĕcik kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 9"
        }
    ];

    const hasil = data.filter(
        item => item.bulanJawa === bulanJawa && item.w7 === w7
    );

    if (mode === "info") {
        return hasil.map(({ name, desc, source, trig }) => ({
            trig,
            name,
            desc,
            source
        }));
    }

    return {
        result: hasil.length > 0,
        data: hasil
    };
}

function sasiSarju(jd, mode = "") {

    const bulanJawa = jd2jawa(jd).bulanJawa;
    const w7 = jd2w7(jd);

    const data = [
        {
            bulanJawa: 12,
            w7: 6,
            trig: "jĕmuwah sasi bĕsar",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 1,
            w7: 6,
            trig: "jĕmuwah sasi surå",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 2,
            w7: 6,
            trig: "jĕmuwah sasi sapar",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 3,
            w7: 7,
            trig: "sĕtu sasi mulud",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 3,
            w7: 1,
            trig: "akad sasi mulud",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 4,
            w7: 7,
            trig: "sĕtu sasi bakdåmulud",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 4,
            w7: 1,
            trig: "akad sasi bakdåmulud",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 5,
            w7: 7,
            trig: "sĕtu sasi jumadilawal",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 5,
            w7: 1,
            trig: "akad sasi jumadilawal",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 6,
            w7: 2,
            trig: "sĕnèn sasi jumadilakir",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 6,
            w7: 3,
            trig: "slåså sasi jumadilakir",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 7,
            w7: 2,
            trig: "sĕnèn sasi rĕjĕb",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 7,
            w7: 3,
            trig: "slåså sasi rĕjĕb",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 8,
            w7: 2,
            trig: "sĕnèn sasi ruwah",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 8,
            w7: 3,
            trig: "slåså sasi ruwah",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 9,
            w7: 4,
            trig: "rĕbo sasi påså",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 9,
            w7: 5,
            trig: "kĕmis sasi påså",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 10,
            w7: 4,
            trig: "rĕbo sasi sawal",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 10,
            w7: 5,
            trig: "kĕmis sasi sawal",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 11,
            w7: 4,
            trig: "rĕbo sasi sĕlå",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
        {
            bulanJawa: 11,
            w7: 5,
            trig: "kĕmis sasi sĕlå",
            name: "sasi sarju",
            desc: "sĕḍĕṅ kaṅgo samubaraṅ gawé kaṅ pĕrlu",
            source: "KPBA 10"
        },
    ];

    const hasil = data.filter(
        item => item.bulanJawa === bulanJawa && item.w7 === w7
    );

    if (mode === "info") {
        return hasil.map(({ name, desc, source, trig }) => ({
            trig,
            name,
            desc,
            source
        }));
    }

    return {
        result: hasil.length > 0,
        data: hasil
    };
}

function patiUripingSasi(jd, mode = "") {
    // 1. Ambil data bulan dan tahun
    const bulanJawa = jd2jawa(jd).bulanJawa;
    const noTahunJawa = jd2noTahunJawa(jd);

    // 2. Peta kategori bulan becik dan ala per nomor tahun (1=Alip, ..., 8=Jimakir)
    const petaPatiUrip = {
        1: { becik: [1], ala: [9, 11] },
        2: { becik: [1, 2, 3, 6, 7, 8, 10], ala: [4, 9, 11, 12] },
        3: { becik: [7, 8, 10], ala: [1, 2, 3, 5, 12] },
        4: { becik: [4, 5, 6, 7, 8, 9, 12], ala: [1, 2, 3, 10, 11] },
        5: { becik: [6, 7, 9, 10], ala: [2, 3, 8, 11] },
        6: { becik: [6, 12], ala: [1, 2, 7] },
        7: { becik: [2, 3, 4, 5, 9], ala: [1, 10, 11, 12] },
        8: { becik: [3, 5, 7, 8, 10, 12], ala: [1, 11] }
    };

    const tahunData = petaPatiUrip[noTahunJawa];

    // Early Exit: Jika data tahun tidak valid, kembalikan kosong
    if (!tahunData) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    let name = "";
    let desc = "";

    // 3. Cek apakah bulan ini termasuk becik atau ala di tahun tersebut
    if (tahunData.becik.includes(bulanJawa)) {
        name = "sasi kaṅ bĕcik";
        desc = "bĕcik kaṅgo duwé gawé mantu lan sapaḍané";
    } else if (tahunData.ala.includes(bulanJawa)) {
        name = "sasi kaṅ ålå";
        desc = "ålå kaṅgo duwé gawé mantu lan sapaḍané";
    } else {
        // Early Exit: Jika tidak termasuk keduanya (netral), kembalikan kosong
        return mode === "info" ? [] : { result: false, data: [] };
    }

    // 4. Susun hasil data
    // Menggunakan array daftar_bulanJawa dan daftar_tahunJawa yang sudah ada di environment Anda
    const hasilData = [{
        trig: `${daftar_bulanJawa[bulanJawa]} ${daftar_tahunJawa[noTahunJawa]}`,
        name: name,
        desc: desc,
        source: "KPBA 11"
    }];

    // 5. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}



function sasiSunya(jd, mode = "") {

    // 1. Ambil penanggalan Jawa dari JD saat ini
    const jv = jd2jawa(jd);    
    const bulanJawa = jv.bulanJawa;
    const tanggalJawa = jv.tanggalJawa; 
    
    // 2. Tarik mundur JD hari ini ke JD Tanggal 1 secara presisi
    const awalBulanJd = jd - (tanggalJawa - 1);
    
    // 3. Ambil weton dari hari pertama (tanggal 1) bulan tersebut
    const w7 = jd2w7(awalBulanJd);
    const w5 = jd2w5(awalBulanJd);

    let sunya = false;

    // 4. Logika matematika penentu Sasi Sunya
    if (
        (w7 == 4 && w5 == 1) || // Rabu Legi
        (w7 == 5 && w5 == 2) || // Kamis Pahing
        (w7 == 6 && w5 == 3) || // Jumat Pon
        (w7 == 7 && w5 == 4) || // Sabtu Wage
        (w7 == 1 && w5 == 5)    // Ahad Kliwon
    ) {
        sunya = true;
    } else if (w7 == 2 && w5 == 1 && bulanJawa % 2 === 0) { // Senin Legi & Bulan Genap
        sunya = true;
    } else {
        sunya = false;
    }

    // ====== BLOK DEBUG UNTUK tesSunya.html ======
    const debugInfo = {
        jd_input: jd,
        tgl_jawa_aktif: tanggalJawa,
        bulan_jawa_aktif: bulanJawa,
        awalBulanJd: awalBulanJd,
        w7: w7,
        w5: w5
    };

    // Jika mode test, kembalikan objek khusus berisi variabel debug
    if (mode === "test") {
        return {
            result: sunya,
            debug: debugInfo
        };
    }
    // ============================================

    const data = [
        {
            trig: "sasi tanpå slåså kliwon",
            name: "sasi sunyå",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané",
            source: "KPBA 12, Kalender Pawukon v2.4.3"
        }
    ];

    const hasil = sunya ? data : [];

    if (mode === "info") {
        return hasil.map(({ name, desc, source, trig }) => ({
            trig,
            name,
            desc,
            source
        }));
    }

    return {
        result: hasil.length > 0,
        data: hasil
    };
}

function laranganSasi(jd, mode = "") {

    const bulanJawa = jd2jawa(jd).bulanJawa;
    const noTahunJawa = jd2noTahunJawa(jd);

    const data = [
        {
            noTahunJawa: 1,
            bulanJawa: 6,
            trig: "jumadilakir alip",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå klĕbon wiså",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 1,
            bulanJawa: 11,
            trig: "sĕlå alip",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå klĕbon wiså",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 3,
            trig: "mulud éhé",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå bĕbaluṅ",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 9,
            trig: "påså éhé",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå bĕbaluṅ",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 3,
            trig: "mulud jimawal",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu bilal kèli iṅ kali",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 12,
            trig: "bĕsar jimawal",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu bilal kèli iṅ kali",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 1,
            trig: "surå jé",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå barah",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 10,
            trig: "sawal jé",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå barah",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 8,
            trig: "ruwah dal",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå rumab",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 6,
            bulanJawa: 2,
            trig: "sapar bé",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu kĕnå prakårå gĕḍé",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 6,
            bulanJawa: 7,
            trig: "rĕjĕb bé",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu kĕnå prakårå gĕḍé",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 5,
            trig: "jumadilawal wawu",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå sirah",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 1,
            trig: "surå jimakir",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå édan",
            source: "KPBA 13"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 11,
            trig: "sĕlå jimakir",
            name: "laraṅan sasi",
            desc: "ora kĕnå kaṅgo ṅijabaké pĕṅantèn lan liya-liyané, bakal nĕmu sinuṅ lårå édan",
            source: "KPBA 13"
        },
        
    ];

    const hasil = data.filter(
        item => item.bulanJawa === bulanJawa && item.noTahunJawa === noTahunJawa
    );

    if (mode === "info") {
        return hasil.map(({ name, desc, source, trig }) => ({
            trig,
            name,
            desc,
            source
        }));
    }

    return {
        result: hasil.length > 0,
        data: hasil
    };
}

// Saṅariṅ taṅgal menurut KPBA 14: tanggal, hari, dan pasaran harus cocok sekaligus.
// (Versi KPBA 30 ada di bawah dengan nama sangaringTanggal.)
function sangaringTanggal2(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const tanggalJawa = infoJawa.tanggalJawa;
    const w7 = jd2w7(jd);
    const w5 = jd2w5(jd);

    const masterRules = [
        {
            bulan: 1,
            tanggal: [17, 27, 11, 14],
            w7: 4, w5: 2,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané luwih gĕḍé rubédané"
        },
        {
            bulan: 2,
            tanggal: [12, 22, 1, 20],
            w7: 5, w5: 3,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané sinuṅ lårå kĕsanduṅ"
        },
        {
            bulan: 3,
            tanggal: [13, 23, 10, 15],
            w7: 6, w5: 4,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané sinuṅ lårå wĕtĕṅ"
        },
        {
            bulan: 4,
            tanggal: [15, 25, 10, 20],
            w7: 7, w5: 4,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané larané luṅå tĕkå"
        },
        {
            bulan: 5,
            tanggal: [16, 26, 10, 11],
            w7: 2, w5: 4,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané sinuṅ lårå bĕbaluṅ"
        },
        {
            bulan: 6,
            tanggal: [11, 21, 3, 14],
            w7: 3, w5: 1,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané sinuṅ lårå owah"
        },
        {
            bulan: 7,
            tanggal: [2, 22, 11, 12],
            w7: 4, w5: 2,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané sinuṅ klĕbon wiså"
        },
        {
            bulan: 8,
            tanggal: [14, 24, 19, 28],
            w7: 5, w5: 3,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané kĕnå wisané ḍéwé"
        },
        {
            bulan: 9,
            tanggal: [15, 25, 10, 20],
            w7: 6, w5: 4,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané sinuṅ lårå måtå"
        },
        {
            bulan: 10,
            tanggal: [17, 27, 2, 20],
            w7: 7, w5: 5,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané guṅ kĕnå pĕrkårå"
        },
        {
            bulan: 11,
            tanggal: [11, 21, 6, 12],
            w7: 2, w5: 5,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané sinuṅ griṅ kapit"
        },
        {
            bulan: 12,
            tanggal: [13, 23, 1, 20],
            w7: 3, w5: 1,
            desc: "prayogå disirik samubaraṅ gawé kaṅ pĕrlu, kadadéyané guṅ kasusahan"
        }
    ];

    
    const match = masterRules.find(item => 
        item.bulan === bulanJawa && 
        item.tanggal.includes(tanggalJawa) && // Cek apakah tanggal Jawa ada di dalam list array
        item.w7 === w7 && 
        item.w5 === w5
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${daftar_saptawara[w7]} ${daftar_pancawara[w5]} ${tanggalJawa} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        tanggalJawa,
        w7,
        w5,
        trig: trigOtomatis,
        name: "saṅariṅ taṅgal",
        desc: match.desc,
        source: "KPBA 14"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function dinaAla2(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const w7 = jd2w7(jd);

    const masterRules = [
        {
            bulan: [6, 7, 8],
            w7: [6],
        },
        {
            bulan: [9, 10, 11],
            w7: [7, 1],
        },
        {
            bulan: [12, 1, 2],
            w7: [2, 3],
        },{
            bulan: [3, 4, 5],
            w7: [4, 5],
        },
    ];

    
    const match = masterRules.find(item => 
        item.bulan.includes(bulanJawa) && 
        item.w7.includes(w7)
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${daftar_saptawara[w7]} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        w7,
        trig: trigOtomatis,
        name: "dinå ålå",
        desc: "ora kĕnå kaṅgo mantu lan sapaḍané",
        source: "KPBA 26"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function sangaringSasi(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const w7 = jd2w7(jd);

    const masterRules = [
        {
            bulan: [9, 10, 11],
            w7: [6],
        },
        {
            bulan: [12, 1, 2],
            w7: [7, 1],
        },
        {
            bulan: [3, 4, 5],
            w7: [2, 3],
        },{
            bulan: [6, 7, 8],
            w7: [4, 5],
        },
    ];

    
    const match = masterRules.find(item => 
        item.bulan.includes(bulanJawa) && 
        item.w7.includes(w7)
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${daftar_saptawara[w7]} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        w7,
        trig: trigOtomatis,
        name: "saṅariṅ sasi",
        desc: "ora kĕnå kaṅgo mantu lan sapaḍané",
        source: "KPBA 27"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function naasingParaNabi(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const tanggalJawa = infoJawa.tanggalJawa;

    const masterRules = [
        {
            bulan: 1,
            tanggal: [13],
            name: "naasiṅ nabi Ibrahim",
            symb: "nabi ibrahim kaoboṅ råjå namrud"
        },
        {
            bulan: 3,
            tanggal: [3],
            name: "naasiṅ nabi Adam",
            symb: "nabi adam katurunaké iṅ doñå"
        },
        {
            bulan: 4,
            tanggal: [16],
            name: "naasiṅ nabi Yusuf",
            symb: "nabi Yusuf kacĕmpluṅaké sumur"
        },
        {
            bulan: 5,
            tanggal: [5],
            name: "naasiṅ nabi Nuh",
            symb: "nabi nuh kinĕlĕm"
        },
        {
            bulan: 9,
            tanggal: [12, 21],
            name: "naasiṅ nabi Musa",
            symb: "nabi musa pĕraṅ lan råjå firaun"
        },
        {
            bulan: 11,
            tanggal: [24],
            name: "naasiṅ nabi Yunus",
            symb: "nabi yunus diuntal iwak nus"
        },
        {
            bulan: 12,
            tanggal: [25],
            name: "naasiṅ nabi Muhammad",
            symb: "nabi muhammad lumĕbu guwå"
        },
        
    ];

    
    const match = masterRules.find(item => 
        item.bulan === bulanJawa && 
        item.tanggal.includes(tanggalJawa)
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${tanggalJawa} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        tanggalJawa,
        trig: trigOtomatis,
        name: match.name,
        desc: "ora kĕnå kaṅgo mantu lan sapaḍané",
        symb: match.symb,
        source: "KPBA 28"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            symb: hasilData[0].symb,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function naasingTanggal(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const tanggalJawa = infoJawa.tanggalJawa;

    const masterRules = [
        {
            bulan: 1,
            tanggal: [11, 6],
        },
        {
            bulan: 2,
            tanggal: [1, 20],
        },
        {
            bulan: 3,
            tanggal: [10,20],
        },
        {
            bulan: 4,
            tanggal: [10,20],
        },
        {
            bulan: 5,
            tanggal: [1, 11],
        },
        {
            bulan: 6,
            tanggal: [10, 14],
        },
        {
            bulan: 7,
            tanggal: [2, 14],
        },
        {
            bulan: 8,
            tanggal: [12, 13],
        },
        {
            bulan: 9,
            tanggal: [9, 20],
        },
        {
            bulan: 10,
            tanggal: [10, 20],
        },
        {
            bulan: 11,
            tanggal: [9, 13],
        },
        {
            bulan: 12,
            tanggal: [12, 10],
        },
    ];

    
    const match = masterRules.find(item => 
        item.bulan === bulanJawa && 
        item.tanggal.includes(tanggalJawa)
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${tanggalJawa} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        tanggalJawa,
        trig: trigOtomatis,
        name: "naasiṅ taṅgal",
        desc: "ora kĕnå kaṅgo mantu lan sapaḍané",
        source: "KPBA 29"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

// Saṅariṅ taṅgal menurut KPBA 30: hanya tanggal (dipakai juga oleh faktor hari baik).
function sangaringTanggal(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const tanggalJawa = infoJawa.tanggalJawa;

    const masterRules = [
        {
            bulan: 1,
            tanggal: [18],
        },
        {
            bulan: 2,
            tanggal: [10],
        },
        {
            bulan: 3,
            tanggal: [8],
        },
        {
            bulan: 4,
            tanggal: [28],
        },
        {
            bulan: 5,
            tanggal: [28],
        },
        {
            bulan: 6,
            tanggal: [18],
        },
        {
            bulan: 7,
            tanggal: [18],
        },
        {
            bulan: 8,
            tanggal: [26],
        },
        {
            bulan: 9,
            tanggal: [24],
        },
        {
            bulan: 10,
            tanggal: [2],
        },
        {
            bulan: 11,
            tanggal: [28],
        }
    ];

    
    const match = masterRules.find(item => 
        item.bulan === bulanJawa && 
        item.tanggal.includes(tanggalJawa)
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${tanggalJawa} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        tanggalJawa,
        trig: trigOtomatis,
        name: "saṅariṅ taṅgal",
        desc: "ora kĕnå kaṅgo mantu lan sapaḍané",
        source: "KPBA 30"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function bangasPadewan(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const tanggalJawa = infoJawa.tanggalJawa;

    const masterRules = [
        {
            bulan: 1,
            tanggal: [11],
        },
        {
            bulan: 2,
            tanggal: [20],
        },
        {
            bulan: 3,
            tanggal: [1, 15],
        },
        {
            bulan: 4,
            tanggal: [10, 20],
        },
        {
            bulan: 5,
            tanggal: [10, 11],
        },
        {
            bulan: 6,
            tanggal: [10, 14],
        },
        {
            bulan: 7,
            tanggal: [13, 27],
        },
        {
            bulan: 8,
            tanggal: [4, 28],
        },
        {
            bulan: 9,
            tanggal: [7, 9, 20],
        },
        {
            bulan: 10,
            tanggal: [10],
        },
        {
            bulan: 11,
            tanggal: [2, 22],
        },
        {
            bulan: 12,
            tanggal: [6, 20],
        }
    ];

    
    const match = masterRules.find(item => 
        item.bulan === bulanJawa && 
        item.tanggal.includes(tanggalJawa)
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${tanggalJawa} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        tanggalJawa,
        trig: trigOtomatis,
        name: "baṅas padéwan",
        desc: "ora kĕnå kaṅgo mantu lan sapapaḍané. yèn tinĕrak ampuh baṅĕt, bakal nĕmu kĕsusahan",
        source: "KPBA 31"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function taliwangkeSasi(jd, mode = "") {
    const infoJawa = jd2jawa(jd);
    const bulanJawa = infoJawa.bulanJawa;
    const w7 = jd2w7(jd);
    const w5 = jd2w5(jd);

    const masterRules = [
        {
            bulan: [11, 5],
            w7: 2,
            w5: 5,
        },
        {
            bulan: [12, 6],
            w7: 3,
            w5: 1,
        },
        {
            bulan: [1, 7],
            w7: 4,
            w5: 2,
        },
        {
            bulan: [2, 8],
            w7: 5,
            w5: 3,
        },
        {
            bulan: [3, 9],
            w7: 6,
            w5: 4,
        },
        {
            bulan: [4, 10],
            w7: 7,
            w5: 5,
        },
        
    ];

    
    const match = masterRules.find(item => 
        item.bulan.includes(bulanJawa) && 
        item.w7 === w7 &&
        item.w5 === w5
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${daftar_saptawara[w7]} ${daftar_pancawara[w5]} ${daftar_bulanJawa[bulanJawa]}`;

    // Susun struktur data hasil
    const hasilData = [{
        bulanJawa,
        w7,
        w5,
        trig: trigOtomatis,
        name: "taliwaṅké",
        desc: "ora kĕnå kaṅgo mantu lan sapapaḍané",
        source: "KPBA 32"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function sarikAgung(jd, mode = "") {
    const np = jd2np(jd);
    const masterRules = [
        {np: [25, 74, 123, 172]}
    ];
    const match = masterRules.find(item => 
        item.np.includes(np) 
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const trigOtomatis = `${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]} ${daftar_wuku[jd2wuku(jd)]}`;
    const hasilData = [{
        np,
        trig: trigOtomatis,
        name: "sarik aguṅ",
        desc: "",
        source: "KPQA p. 48"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function kalaDite(jd, mode = "") {
    const np = jd2np(jd);
    const masterRules = [
        {np: [50, 113, 197]}
    ];
    const match = masterRules.find(item => 
        item.np.includes(np) 
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const trigOtomatis = `${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]} ${daftar_wuku[jd2wuku(jd)]}`;
    const hasilData = [{
        np,
        trig: trigOtomatis,
        name: "kålå dité",
        desc: "",
        source: "KPQA p. 48"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

// Sĕṅkan turunan: pasaran + pariṅkĕlan; sumĕṅkå selalu 15 hari sesudah tumurun
// (pariṅkĕlan +3). nomor: urutan untuk FAKTOR (primbon/hari-baik-aturan.js).
// Nama diberi paṅgonan menurut NP (data/nama-jawa.js panggon_sengkanTurunan).
function sengkanTurunan(jd, mode = "") {
    const w5 = jd2w5(jd);
    const w6 = jd2w6(jd);

    const masterRules = [
        {
            w5: 2,
            w6: 6,
            name: "asu ajag sumĕṅkå",
            nomor: 4
        },
        {
            w5: 2,
            w6: 3,
            name: "asu ajag tumurun",
            nomor: 3
        },
        {
            w5: 3,
            w6: 4,
            name: "sapi gumaraṅ sumĕṅkå",
            nomor: 6
        },
        {
            w5: 3,
            w6: 1,
            name: "sapi gumaraṅ tumurun",
            nomor: 5
        },
        {
            w5: 4,
            w6: 1,
            name: "cèlèṅ dumaluṅ sumĕṅkå",
            nomor: 8
        },
        {
            w5: 4,
            w6: 4,
            name: "cèlèṅ dumaluṅ tumurun",
            nomor: 7
        },
        {
            w5: 5,
            w6: 5,      // dulu 4 (paniṅron); 15 hari sesudah tumurun seperti sĕṅkan lain
            name: "kuṭilå pas sumĕṅkå",
            nomor: 10
        },
        {
            w5: 5,
            w6: 2,
            name: "kuṭilå pas tumurun",
            nomor: 9
        },
        {
            w5: 1,
            w6: 3,
            name: "srigati sumĕṅkå",
            nomor: 2
        },
        {
            w5: 1,
            w6: 6,
            name: "srigati tumurun",
            nomor: 1
        },
        
    ];

    
    const match = masterRules.find(item => 
        item.w5 === w5 && 
        item.w6 === w6 
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }


    const trigOtomatis = `${daftar_pancawara[w5]} ${daftar_sadwara[w6]}`;

    // Susun struktur data hasil
    const hasilData = [{
        w5,
        w6,
        trig: trigOtomatis,
        name: `${match.name} ${panggon_sengkanTurunan[jd2np(jd)] ?? ""}`.trim(),
        nomor: match.nomor,
        desc: "",
        source: "KPQA pp. 48--49"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            symb: hasilData[0].symb,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function dhendhanKukudan(jd, mode = "") {
    const np = jd2np(jd);
    const masterRules = [
        {np: [71, 72, 73]}
    ];
    const match = masterRules.find(item => 
        item.np.includes(np) 
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const trigOtomatis = `${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]} ${daftar_wuku[jd2wuku(jd)]}`;
    const hasilData = [{
        np,
        trig: trigOtomatis,
        name: "ḍĕṇḍan kukudan",
        desc: "",
        source: "KPQA p. 49"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function ringkelJalma(jd, mode = "") {
    // 1. Simpan informasi statis cukup sekali di sini
    const baseInfo = {
        name: "riṅkĕl jalmå",
        desc: "",
        source: "Kalender Nusantara Candrasengkala"
    };

    // 2. Gunakan ...baseInfo untuk menyalin otomatis isi objek di atas
    if (mode === "info") {
        return [
            { trig: "ariyaṅ", ...baseInfo },
            { trig: "riṅkĕl jalmå", ...baseInfo }
        ];
    }

    const w6 = jd2w6(jd);
    const wuku = jd2wuku(jd);
    const hasilData = [];

    // Kondisi 1: Sadwara Aryang (w6 == 2)
    if (w6 === 2) {
        hasilData.push({
            w6,
            trig: "ariyaṅ",
            ...baseInfo
        });
    }

    // Kondisi 2: Perhitungan modulus Wuku
    if (((wuku-1) % 6) + 1 === 1) {
        hasilData.push({
            wuku,
            trig: "riṅkĕl jalmå",
            ...baseInfo
        });
    }

    return {
        result: hasilData.length > 0,
        data: hasilData
    };
}

function tangiseDewiSinta(jd, mode = "") {
    const np = jd2np(jd);
    const masterRules = [
        {np: [1, 2, 3, 4]}
    ];
    const match = masterRules.find(item => 
        item.np.includes(np) 
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const trigOtomatis = `${daftar_saptawara[jd2w7(jd)]} ${daftar_pancawara[jd2w5(jd)]} ${daftar_wuku[jd2wuku(jd)]}`;
    const hasilData = [{
        np,
        trig: trigOtomatis,
        name: "taṅisé dèwi sintå",
        desc: "",
        source: "Kalender Pawukon v2.4.3, Pawukon Pasemon Dalah Perdikane p. 12"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function anggaraKasih(jd, mode = "") {
    const w7 = jd2w7(jd);
    const w5 = jd2w5(jd);
    const masterRules = [
        {w7: 3, w5: 5
        }
    ];
    const match = masterRules.find(item => 
        item.w7 === w7 && item.w5 === w5
    );

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const hasilData = [{
        w7, w5,
        trig: "slåså kliwon",
        name: "aṅgårå kasih",
        desc: "",
        source: "Kalender Pawukon v2.4.3"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function dinaGotong(jd, mode = ""){
    // 1. Hitung neptu hari sebelum dan hari sesudah (masing-masing cukup panggil 1 kali)
    const n75before = jd2neptu75w(jd - 1);
    const n75after = jd2neptu75w(jd + 1);
    
    // 2. Cek apakah hari ini diapit oleh neptu yang sama
    const match = n75before === n75after;

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const trigOtomatis = `dina kaapit nĕptu ${n75before}`;
    const hasilData = [{
        n75before,
        trig: trigOtomatis,
        name: "dina gotoṅ",
        desc: "kurang bĕcik kaṅgo hajatan, ṅadĕgaké omah, lan liyané",
        source: ""
    }];

    // 3. Output sesuai mode yang dipilih
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function dinaRenteng(jd, mode = "") {
    // 1. Ambil nilai neptu untuk rentang 5 hari (H-2 sampai H+2)
    const n_m2 = jd2neptu75w(jd - 2);
    const n_m1 = jd2neptu75w(jd - 1);
    const n_0  = jd2neptu75w(jd);
    const n_p1 = jd2neptu75w(jd + 1);
    const n_p2 = jd2neptu75w(jd + 2);

    // 2. Cek apakah hari ini (n_0) termasuk dalam deret 3 hari berturut-turut
    // Ada 3 kemungkinan posisi hari ini dalam deret tersebut:
    const diAkhir  = (n_m2 === n_m1 && n_m1 === n_0); // Selumbari, kemarin, dan hari ini
    const diTengah = (n_m1 === n_0 && n_0 === n_p1);  // Kemarin, hari ini, dan besok
    const diAwal   = (n_0 === n_p1 && n_p1 === n_p2); // Hari ini, besok, dan lusa

    const match = diAkhir || diTengah || diAwal;

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const trigOtomatis = `nĕptu ${n_0} rèntèṅ tĕluṅ dina`;
    const hasilData = [{
        neptu: n_0,
        trig: trigOtomatis,
        name: "dina rèntèṅ",
        desc: "kurang bĕcik kaṅgo hajatan, ṅadĕgaké omah, lan liyané",
        source: ""
    }];

    // 3. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function dinaKubur(jd, mode = "") {
    const npValue = jd2np(jd);
    
    const hitungan = ((npValue - 1) % 8) + 1;
    
    const match = hitungan === 7;

    if (!match) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const trigOtomatis = `dina kubur`;
    const hasilData = [{
        npValue,
        trig: trigOtomatis,
        name: "dina kubur",
        desc: "kurang bĕcik kaṅgo hajatan, mbaṅun omah lan piṇḍah omah",
        source: ""
    }];

    // 4. Output sesuai mode
    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function rembulanPurnama(jd, mode = "") {
    const tanggal = jd2tanggalJawa(jd);

    if (tanggal !== 13 && tanggal !== 14 && tanggal !== 15) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const hasilData = [{
        trig: `taṅgal ${tanggal}`,
        name: "rĕmbulan purṇåmå",
        desc: "",
        source: "PDj p. 61"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function rembulanPeteng(jd, mode = "") {
    const tanggal = jd2tanggalJawa(jd);

    const isTanggal1Setelah29 = (tanggal === 1) && (jd2tanggalJawa(jd - 1) === 29);

    if (tanggal !== 28 && tanggal !== 29 && tanggal !== 30 && !isTanggal1Setelah29) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const hasilData = [{
        trig: `taṅgal ${tanggal}`,
        name: "rĕmbulan pĕtĕṅ",
        desc: "",
        source: "PDj p. 60"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function dinaIjabah(jd, mode = "") {
    const bulan = jd2bulanJawa(jd);
    const tanggal = jd2tanggalJawa(jd);

    const targetIjabah = {
        1: [9, 10],
        3: [12],
        7: [27],
        8: [15],
        9: [21, 23, 25, 27, 29],
        10: [8, 9]
    };

    if (!targetIjabah[bulan] || !targetIjabah[bulan].includes(tanggal)) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const hasilData = [{
        trig: `taṅgal ${tanggal} bulan ${daftar_bulanJawa[bulan]}`,
        name: "dinå ijabah",
        desc: "",
        source: "PDj p. 61"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function laelatulkadri(jd, mode = "") {
    const bulan = jd2bulanJawa(jd);
    const tanggal = jd2tanggalJawa(jd);

    if (bulan !== 9) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const jd1Pasa = jd - (tanggal - 1);
    
    const w7Tanggal1 = jd2w7(jd1Pasa);

    const targetLaelatulkadri = {
        0: 27, // Ahad (1)
        1: 29, // Senen (2)
        2: 25, // Slasa (3)
        3: 27, // Rabu (4)
        4: 23, // Kemis (5)
        5: 29, // Jemuwah (6)
        6: 29  // Setu (7)
    };

    const tanggalTarget = targetLaelatulkadri[w7Tanggal1];
    
    if (tanggal !== tanggalTarget) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const hasilData = [{
        trig: `taṅgal 1 påså marĕṅi dinå ${daftar_saptawara[w7Tanggal1]}`,
        name: "laélatulkadri tumurun",
        desc: "",
        source: "PDj p.62"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

function reboWekasan(jd, mode = "") {
    const bulan = jd2bulanJawa(jd);

    if (bulan !== 2 || jd2w7(jd) !== 4) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    if (jd2bulanJawa(jd + 7) === 2) {
        return mode === "info" ? [] : { result: false, data: [] };
    }

    const hasilData = [{
        trig: "dinå rĕbo wĕkasan sasi sapar",
        name: "rĕbo wĕkasan",
        desc: "",
        source: "PDj, p. 57"
    }];

    if (mode === "info") {
        return [{
            trig: hasilData[0].trig,
            name: hasilData[0].name,
            desc: hasilData[0].desc,
            source: hasilData[0].source
        }];
    }

    return {
        result: true,
        data: hasilData
    };
}

// =============================================================================
// DAFTAR PRIMBON
// Semua fungsi primbon yang dijalankan halaman, sesuai urutan tampilnya.
// Setiap fungsi dipanggil fn(jd) dan mengembalikan
//   { result: boolean, data: [{ name, desc, source, trig }] }.
// Fungsi baru harus ditambahkan di sini supaya ikut tampil.
// =============================================================================
const DAFTAR_PRIMBON = [
    dinaAla, dinaTanpaTanggal, dinaTaliwangke, dinaSamparwangke, kunarpaningWarsa,
    sangaringWarsa, supitWarsa, telasanWarsa, taliwangkeWarsa, purwaningWarsa, sasiRahayu,
    sasiSarju, patiUripingSasi, sasiSunya, laranganSasi, sangaringTanggal, sangaringTanggal2, dinaAla2,
    sangaringSasi, naasingParaNabi, naasingTanggal, bangasPadewan, taliwangkeSasi, sarikAgung,
    kalaDite, sengkanTurunan, dhendhanKukudan, ringkelJalma, tangiseDewiSinta, anggaraKasih,
    dinaGotong, dinaRenteng, dinaKubur, rembulanPurnama, rembulanPeteng, dinaIjabah,
    laelatulkadri, reboWekasan
];