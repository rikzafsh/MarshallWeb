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

function dinaAlaBanget(jd, mode = "") {

    const info = {
        name: "dinå ålå baṅĕt",
        desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
        source: "KPBA 4"
    };

    if (mode === "info") {
        return info;
    }

    const w7 = jd2w7(jd);
    const w5 = jd2w5(jd);

    const data = [
        [4, 1, "rĕbo lĕgi"],
        [1, 2, "akad pahiṅ"],
        [5, 3, "kĕmis pon"],
        [3, 4, "slåså wagĕ"],
        [7, 5, "sĕtu kliwon"]
    ];

    const trig = data
        .filter(([a, b]) => w7 === a && w5 === b)
        .map(([, , nama]) => nama);

    return {
        result: trig.length > 0,
        trig: trig,
        ...info
    };
}

function dinaAlaBanget(jd, mode = "") {

    const w7 = jd2w7(jd);
    const w5 = jd2w5(jd);

    const data = [
        {
            w7: 4,
            w5: 1,
            trig: "rĕbo lĕgi",
            name: "dinå ålå baṅĕt",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 4"
        },
        {
            w7: 1,
            w5: 2,
            trig: "akad pahiṅ",
            name: "dinå ålå baṅĕt",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 4"
        },
        {
            w7: 5,
            w5: 3,
            trig: "kĕmis pon",
            name: "dinå ålå baṅĕt",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 4"
        },
        {
            w7: 3,
            w5: 4,
            trig: "slåså wagĕ",
            name: "dinå ålå baṅĕt",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 4"
        },
        {
            w7: 7,
            w5: 5,
            trig: "sĕtu kliwon",
            name: "dinå ålå baṅĕt",
            desc: "ora kĕna kaṅgo lĕluṅan lan liya-liyané",
            source: "KPBA 4"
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

    const noTahunJawa = jd2noTahunJawa(jd);
    const jdPungkasanTahun = jd2hariAkhirTahunJawa(jd);

    const data = [
        {
            noTahunJawa: 1,
            trig: "dinå puṅkasan tahun alip",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        },
        {
            noTahunJawa: 2,
            trig: "dinå puṅkasan tahun éhé",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        },
        {
            noTahunJawa: 3,
            trig: "dinå puṅkasan tahun jimawal",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        },
        {
            noTahunJawa: 4,
            trig: "dinå puṅkasan tahun jé",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        },
        {
            noTahunJawa: 5,
            trig: "dinå puṅkasan tahun dal",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        },
        {
            noTahunJawa: 6,
            trig: "dinå puṅkasan tahun bé",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        },
        {
            noTahunJawa: 7,
            trig: "dinå puṅkasan tahun wawu",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        },
        {
            noTahunJawa: 8,
            trig: "dinå puṅkasan tahun jimakir",
            name: "kunarpaniṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 7"
        }
        
    ];

    const hasil = data.filter(
        item => item.noTahunJawa === noTahunJawa && jd === jdPungkasanTahun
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

function sangaringWarsa(jd, mode = "") {

    const noTahunJawa = jd2noTahunJawa(jd);
    const jdSura3 = jd2hariAwalTahunJawa(jd) + 2;

    const data = [
        {
            noTahunJawa: 1,
            trig: "3 surå alip",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
        {
            noTahunJawa: 2,
            trig: "3 surå éhé",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
        {
            noTahunJawa: 3,
            trig: "3 surå jimawal",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
        {
            noTahunJawa: 4,
            trig: "3 surå jé",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
        {
            noTahunJawa: 5,
            trig: "3 surå dal",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
        {
            noTahunJawa: 5,
            trig: "3 surå bé",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
        {
            noTahunJawa: 6,
            trig: "3 surå wawu",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
        {
            noTahunJawa: 7,
            trig: "3 surå jimakir",
            name: "saṅariṅ warså",
            desc: "ora kĕna kaṅgo mantu lan sapaḍané",
            source: "KPBA 8"
        },
    ];

    const hasil = data.filter(
        item => item.noTahunJawa === noTahunJawa && jd === jdSura3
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

    const bulanJawa = jd2jawa(jd).bulanJawa;
    const noTahunJawa = jd2noTahunJawa(jd);

    const data = [
        {
            noTahunJawa: 1,
            bulanJawa: 1,
            trig: "surå alip",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 1,
            bulanJawa: 9,
            trig: "påså alip",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 1,
            bulanJawa: 11,
            trig: "sĕlå alip",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 1,
            trig: "surå éhé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 2,
            trig: "sapar éhé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 3,
            trig: "mulud éhé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 6,
            trig: "jumadilakir éhé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 7,
            trig: "rĕjĕb éhé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 8,
            trig: "ruwah éhé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 10,
            trig: "sawal éhé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 4,
            trig: "bakdåmulud éhé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 9,
            trig: "påså éhé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 11,
            trig: "sĕlå éhé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 2,
            bulanJawa: 12,
            trig: "bĕsar éhé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 7,
            trig: "rĕjĕb jimawal",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 8,
            trig: "ruwah jimawal",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 10,
            trig: "sawal jimawal",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 1,
            trig: "surå jimawal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 2,
            trig: "sapar jimawal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 3,
            trig: "mulud jimawal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 5,
            trig: "jumadilakir jimawal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 3,
            bulanJawa: 12,
            trig: "bĕsar jimawal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 4,
            trig: "bakdåmulud jé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 5,
            trig: "jumadilawal jé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 6,
            trig: "jumadilakir jé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 7,
            trig: "rĕjĕb jé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 8,
            trig: "ruwah jé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 9,
            trig: "påså jé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 12,
            trig: "bĕsar jé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 1,
            trig: "surå jé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 2,
            trig: "sapar jé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 3,
            trig: "mulud jé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 10,
            trig: "sawal jé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 4,
            bulanJawa: 11,
            trig: "sĕlå jé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 6,
            trig: "jumadilakir dal",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 7,
            trig: "rĕjĕb dal",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 9,
            trig: "påså dal",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 10,
            trig: "sawal dal",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 2,
            trig: "sapar dal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 3,
            trig: "mulud dal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 8,
            trig: "ruwah dal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 5,
            bulanJawa: 11,
            trig: "sĕlå dal",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 6,
            bulanJawa: 6,
            trig: "jumadilakir bé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 6,
            bulanJawa: 12,
            trig: "bĕsar bé",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 6,
            bulanJawa: 1,
            trig: "surå bé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 6,
            bulanJawa: 2,
            trig: "sapar bé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 6,
            bulanJawa: 7,
            trig: "rĕjĕb bé",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 2,
            trig: "sapar wawu",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 3,
            trig: "mulud wawu",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 4,
            trig: "bakdåmulud wawu",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 5,
            trig: "jumadilawal wawu",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 9,
            trig: "påså wawu",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 1,
            trig: "surå wawu",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 10,
            trig: "sawal wawu",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 11,
            trig: "sĕlå wawu",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 7,
            bulanJawa: 12,
            trig: "bĕsar wawu",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 3,
            trig: "mulud jimakir",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 5,
            trig: "jumadilawal jimakir",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 7,
            trig: "rĕjĕb jimakir",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 8,
            trig: "ruwah jimakir",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 10,
            trig: "sawal jimakir",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 12,
            trig: "bĕsar jimakir",
            name: "sasi kaṅ bĕcik",
            desc: "bĕcik kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 1,
            trig: "surå jimakir",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
        },
        {
            noTahunJawa: 8,
            bulanJawa: 11,
            trig: "sĕlå jimakir",
            name: "sasi kaṅ ålå",
            desc: "ålå kaṅgo duwé gawé mantu lan sapaḍané",
            source: "KPBA 11"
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

function sangaringTanggal(jd, mode = "") {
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

function dinaSangaringSasi(jd, mode = "") {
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
        name: "dinå saṅariṅ sasi",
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
            symb: "nabi ibrahim kaoboṅ råjå namrud"
        },
        {
            bulan: 3,
            tanggal: [3],
            symb: "nabi adam katurunaké iṅ doñå"
        },
        {
            bulan: 4,
            tanggal: [16],
            symb: "nabi yusup kacĕmpluṅaké sumur"
        },
        {
            bulan: 5,
            tanggal: [5],
            symb: "nabi nuh kinĕlĕm"
        },
        {
            bulan: 9,
            tanggal: [12, 21],
            symb: "nabi musa pĕraṅ lan råjå firaun"
        },
        {
            bulan: 11,
            tanggal: [24],
            symb: "nabi yunus diuntal iwak nus"
        },
        {
            bulan: 12,
            tanggal: [25],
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
        name: "naasiṅ pårå nabi",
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
        item.bulan.includes(tanggalJawa) && 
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

function sengkanTurunan(jd, mode = "") {
    const w5 = jd2w5(jd);
    const w6 = jd2w6(jd);

    const masterRules = [
        {
            w5: 2,
            w6: 6,
            name: "asu ajag sumĕṅkå"
        },
        {
            w5: 2,
            w6: 3,
            name: "asu ajag tumurun"
        },
        {
            w5: 3,
            w6: 4,
            name: "sapi gumaraṅ sumĕṅkå"
        },
        {
            w5: 3,
            w6: 1,
            name: "sapi gumaraṅ tumurun"
        },
        {
            w5: 4,
            w6: 1,
            name: "cèlèṅ dumaluṅ sumĕṅkå"
        },
        {
            w5: 4,
            w6: 4,
            name: "cèlèṅ dumaluṅ tumurun"
        },
        {
            w5: 5,
            w6: 4,
            name: "kuṭilå pas sumĕṅkå"
        },
        {
            w5: 5,
            w6: 2,
            name: "kuṭilå pas tumurun"
        },
        {
            w5: 1,
            w6: 3,
            name: "srigati sumĕṅkå"
        },
        {
            w5: 1,
            w6: 6,
            name: "srigati tumurun"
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
        name: match.name,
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
    if ((wuku % 6) + 1 === 1) {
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