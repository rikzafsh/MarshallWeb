// Struktur Data Aturan Kegunaan (Tanpa perlu deklarasi jenis benefit/cost lagi)
const ATURAN_KEGUNAAN = {
    
    mantu: {
        bobot: [4, 4, 4, 4, 4, 4, 4, 4, 4, 1, 1, 1, 4, 4, 4, 2, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, -6, -2, -8, -2, -2, 6, 6, 8, -6, -2, -6, 6], //KPBA 33
        c2_nilai: [0, -4], // taliwangke
        c3_nilai: [0, -4], // samparwangke
        c4_nilai: [0, -4], // dina ala
        c5_nilai: [0, -6], // dina tanpa tanggal
        c6_nilai: [0, 8], // sasi rahayu
        c7_nilai: [0, 4], // sasi sarju
        c8_nilai: [0, -4], // kunarpaning warsa
        c9_nilai: [0, -4], // sangaring warsa
        c10_nilai: [0, -4], // supit warsa
        c11_nilai: [0, -4], // telasan warsa
        c12_nilai: [0, -4], // taliwangke warsa
        c13_nilai: [0, 6, -4], // pati uriping sasi
        c14_nilai: [0, -6], // sasi sunya
        c15_nilai: [0, -6], // larangan sasi
        c16_nilai: [0, -4], // sangaring tanggal
        c17_nilai: [0, -4], // dina ala 2
        c18_nilai: [0, -4], // sangaring sasi
        c19_nilai: [0, -4], // naasing para nabi
        c20_nilai: [0, -4], // naasing tanggal
        c21_nilai: [0, -4], // sarik agung
        c22_nilai: [0, -6], // bangas padewan
        c23_nilai: [0, -4], // taliwangke sasi
        c24_nilai: [0, 0, 0, 4, 4, 0, 0], //rakam PPDP 16
        c25_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -6, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wg d
        c26_nilai: [0, 4, -4, 4, -4, 4, 4, 0, 4, 0, 4, 0, -4, 4, 4, 0, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 4, 0, 4, 0, 6], // wg w

        hitungKriteria: function(jd) {
            const neptu = jd2neptu75w(jd); // Panggil fungsi neptu luar
            const tanggalJawa = jd2tanggalJawa(jd);
            const bulanJawa = jd2bulanJawa(jd);
            
            const crips_c1 = bulanJawa;
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = dinaTaliwangke(jd).result ? 1 : 0;
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = dinaSamparwangke(jd).result ? 1 : 0;
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = dinaAla(jd).result ? 1 : 0;
            const v4 = this.c4_nilai[crips_c4]; 

            const crips_c5 = dinaTanpaTanggal(jd).result ? 1 : 0;
            const v5 = this.c5_nilai[crips_c5]; 

            const crips_c6 = sasiRahayu(jd).result ? 1 : 0;
            const v6 = this.c6_nilai[crips_c6];

            const crips_c7 = sasiSarju(jd).result ? 1 : 0;
            const v7 = this.c7_nilai[crips_c7];

            const crips_c8 = kunarpaningWarsa(jd).result ? 1 : 0;
            const v8 = this.c8_nilai[crips_c8];

            const crips_c9 = sangaringWarsa(jd).result ? 1 : 0;
            const v9 = this.c9_nilai[crips_c9];

            const crips_c10 = supitWarsa(jd).result ? 1 : 0;
            const v10 = this.c10_nilai[crips_c10];

            const crips_c11 = telasanWarsa(jd).result ? 1 : 0;
            const v11 = this.c11_nilai[crips_c11];

            const crips_c12 = taliwangkeWarsa(jd).result ? 1 : 0;
            const v12 = this.c12_nilai[crips_c12];

            const crips_c13 = { "sasi kaṅ bĕcik": 1, "sasi kaṅ ålå": 2 }[patiUripingSasi(jd).data[0]?.name] || 0;
            const v13 = this.c13_nilai[crips_c13];

            const crips_c14 = sasiSunya(jd).result ? 1 : 0;
            const v14 = this.c14_nilai[crips_c14];

            const crips_c15 = laranganSasi(jd).result ? 1 : 0;
            const v15 = this.c15_nilai[crips_c15];

            const crips_c16 = sangaringTanggal(jd).result ? 1 : 0;
            const v16 = this.c16_nilai[crips_c16];

            const crips_c17 = dinaAla2(jd).result ? 1 : 0;
            const v17 = this.c17_nilai[crips_c17];

            const crips_c18 = sangaringSasi(jd).result ? 1 : 0;
            const v18 = this.c18_nilai[crips_c18];

            const crips_c19 = naasingParaNabi(jd).result ? 1 : 0;
            const v19 = this.c19_nilai[crips_c19];

            const crips_c20 = naasingTanggal(jd).result ? 1 : 0;
            const v20 = this.c20_nilai[crips_c20];

            const crips_c21 = sarikAgung(jd).result ? 1 : 0;
            const v21 = this.c21_nilai[crips_c21];

            const crips_c22 = bangasPadewan(jd).result ? 1 : 0;
            const v22 = this.c22_nilai[crips_c22];

            const crips_c23 = taliwangkeSasi(jd).result ? 1 : 0;
            const v23 = this.c23_nilai[crips_c23];

            const crips_c24 = jd2rakam(jd);
            const v24 = this.c24_nilai[crips_c24];

            const crips_c25 = jd2np(jd);
            const v25 = this.c25_nilai[crips_c25];

            const crips_c26 = jd2wuku(jd);
            const v26 = this.c26_nilai[crips_c26];

            return [v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20, v21, v22, v23, v24, v25, v26]; 
        }
    },

    umum: {
        bobot: [6], // Bobot untuk C1, C2
        c1_nilai: [0, 8, 8, -4, 8, 0, -4, -4, 10, 8, 8, -4, -4, 8, -4, 8, 8, 8, 8, 8, 8, -4, -4, -4, -4, 10, -4, -4, 8, -4, 8, -4, 8, 8, 10, 8, -4, -4, -4, 8, 10, 8, 8, -4, 8, 8, 8, -4, 8, 0, 8, 8, 8, 8, -4, 8, 8, -4, 8, -4, 0, 8, 8, -4, 0, 4, -4, 8, 8, 8, -6, -4, 8, 0, 8, 0, 6, 0, 8, 8, 8, 0, -4, -4, 8, 8, 8, 8, 8, 8, 8, 8, -4, 8, -4, 8, 8, 8, 6, 8, 8, 8, 8, -4, -4, 8, -4, -4, -4, 8, 8, -6, 8, 0, 8, -4, -4, 8, 8, -4, 8, 8, -4, 8, 8, 0, 8, -4, 8, 8, -4, 8, 8, 8, -4, 8, 4, -4, 8, -4, 4, -4, 0, -4, 8, 8, -4, 8, 8, -4, 8, 8, 8, 10, 8, 0, 8, -4, 8, -4, 8, 8, 0, 8, -4, 0, -4, -4, 10, 8, 8, 0, 8, 4, -4, 8, -4, 8, 8, -6, 4, 8, 8, 4, -4, -8, 4, 8, -4, -4, 8, 8, -4, -4, -6, 8, 8, 8, 8, -4, 8, 8, 8, -4, 8, 10, -4, -4, 8, 4, 8], // wgd
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];


            return [v1,]; 
        }
    },

    samubarang_gawe: {
        bobot: [6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 4, 0, 0, 0, 0, 0, -4, 6, 4, 0, -4, -4, 0, 0, 0, 4, 4, 4, 4, 0, 0, -4, -4, -4, 4, -4, -4, 8, 0, 0, -4, 4, 0, 0, 0, -4, 0, 0, 0, 6, 4, 4, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 4, 0, 4, 0, -4, 0, 0, 0, 0, 0, -4, 0, 0, 0, 4, 0, 0, -6, -4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 4, -4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, -4, 4, 0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 8, 0, -4, 0, 0, 0, 0, 0, 0, 8, 0, 0, -4, 0, 4, 0, -4, 0, 0, 0, 0, 0, 0, 4], // wgd
        c2_nilai: [0, 0, 0, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            return [v1, v2]; 
        }
    },

    wiwit_asesawah: {
        bobot: [6, 6, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, -4, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0], // wgw
        c3_nilai: [0, 0, 0, -4, 0, 0, -4, -4, 0, 0, 0, -4, -4, 0, -4, 0, 0, 0, 0, 0, 0, -4, -4, -4, -4, 0, -4, -4, 0, -4, 0, -4, 0, 0, 0, 0, -4, -4, -4, 0, 0, 0, 0, -4, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, -4, 0, 0, -4, 0, -4, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, -6, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, -4, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, -4, -4, 0, -4, -4, -4, 0, 0, -6, 0, 0, 0, -4, -4, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, -4, 0, 0, -4, 0, -4, 0, -4, 0, -4, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, 0, 0, -4, 0, -4, -4, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, -6, 0, 0, 0, 0, -4, -8, 0, 0, -4, -4, 0, 0, -4, -4, -6, 0, 0, 0, 0, -4, 0, 0, 0, -4, 0, 0, -4, -4, 0, 0, 0], // wgw umum <0
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2np(jd);
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    maluku_sawah: {
        bobot: [2, 2, 2, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 4], // w6
        c2_nilai: [0, 0, 0, 0, 0, 0, 4, 0, 0], // w8
        c3_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 4, 0], // w9
        c4_nilai: [0, 4], // tahun, PDj p. 29
        c5_nilai: [0, 0, 0, -4, 0, 0, -4, -4, 0, 0, 0, -4, -4, 0, -4, 0, 0, 0, 0, 0, 0, -4, -4, -4, -4, 0, -4, -4, 0, -4, 0, -4, 0, 0, 0, 0, -4, -4, -4, 0, 0, 0, 0, -4, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, -4, 0, 0, -4, 0, -4, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, -6, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, -4, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, -4, -4, 0, -4, -4, -4, 0, 0, -6, 0, 0, 0, -4, -4, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, -4, 0, 0, -4, 0, -4, 0, -4, 0, -4, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, 0, 0, -4, 0, -4, -4, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, -6, 0, 0, 0, 0, -4, -8, 0, 0, -4, -4, 0, 0, -4, -4, -6, 0, 0, 0, 0, -4, 0, 0, 0, -4, 0, 0, -4, -4, 0, 0, 0], // wgw umum <0
        hitungKriteria: function(jd) {
            const crips_c1 = jd2w6(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w8(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2w9(jd);
            const v3 = this.c3_nilai[crips_c3];

            const taunTetanen = [0, 6, 4, 7, 5, 1, 2, 3, 6];
            const crips_c4 = jd2w7(jd) == taunTetanen[jd2noTahunJawa(jd)] ? 1 : 0;
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = jd2np(jd);
            const v5 = this.c5_nilai[crips_c5];

            return [v1, v2, v3, v4, v5]; 
        }
    },

    masang_welah: {
        bobot: [6, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, 4, 0, 0], // PDj p. 32 Sri-naga
        c3_nilai: [0, 0, 0, -4, 0, 0, -4, -4, 0, 0, 0, -4, -4, 0, -4, 0, 0, 0, 0, 0, 0, -4, -4, -4, -4, 0, -4, -4, 0, -4, 0, -4, 0, 0, 0, 0, -4, -4, -4, 0, 0, 0, 0, -4, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, -4, 0, 0, -4, 0, -4, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, -6, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, -4, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, -4, -4, 0, -4, -4, -4, 0, 0, -6, 0, 0, 0, -4, -4, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, -4, 0, 0, -4, 0, -4, 0, -4, 0, -4, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, 0, 0, -4, 0, -4, -4, 0, 0, 0, 0, 0, 0, -4, 0, -4, 0, 0, -6, 0, 0, 0, 0, -4, -8, 0, 0, -4, -4, 0, 0, -4, -4, -6, 0, 0, 0, 0, -4, 0, 0, 0, -4, 0, 0, -4, -4, 0, 0, 0], // wgw umum <0
        
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = ((jd2neptu75w(jd)-1)%5)+1;
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2np(jd);
            const v3 = this.c3_nilai[crips_c3];

            return [v1,v2,v3]; 
        }
    },

    nyebar_winih: {
        bobot: [6, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 4, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, 0, 0, 0, -4], // w6
        c3_nilai: [0, 4], // tahun, PDj p. 29
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w6(jd);
            const v2 = this.c2_nilai[crips_c2];

            const taunTetanen = [0, 6, 4, 7, 5, 1, 2, 3, 6];
            const crips_c3 = jd2w7(jd) == taunTetanen[jd2noTahunJawa(jd)] ? 1 : 0;
            const v3 = this.c3_nilai[crips_c3];


            return [v1, v2, v3]; 
        }
    },

    ngunggah_pari: {
        bobot: [6, 2], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, 0, 0, 4, 0, 0], // w7
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w7(jd);
            const v2 = this.c2_nilai[crips_c2];

            return [v1, v2]; 
        }
    },

    nenandur: {
        bobot: [6, 6, 2], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, -4, 0, 0, -6, 4, 0, 0, 4, 4, 4, 0, -4, 4, 0, 0, 4, 0, 4, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4], // wgw
        c3_nilai: [0, 0, 0, 0, 4, 0, 0, 0], // w7
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2w7(jd);
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    nandur_wit: {
        bobot: [6, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 4, 0, 0], // n mod 4
        c2_nilai: [0, 4, 0, 0, 0, 0, 0, 0], // w7
        c3_nilai: [0, -4, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw <0
        c4_nilai: [0, 0, -4, 0, 0, 0, 0], // w6

        hitungKriteria: function(jd) {
            const crips_c1 = ((jd2neptu75w(jd)-1)%4)+1;
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w7(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2wuku(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w6(jd);
            const v4 = this.c4_nilai[crips_c4];

            return [v1, v2,v3,v4]; 
        }
    },

    nandur_godhong: {
        bobot: [6, 4, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 4, 0], // n mod 4
        c2_nilai: [0, 0, 4, 0, 0, 0, 0, 0], // w7
        c3_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0], // pancawuku PDj p. 31
        c4_nilai: [0, -4, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw <0
        c5_nilai: [0, 0, -4, 0, 0, 0, 0], // w6
        hitungKriteria: function(jd) {
            const crips_c1 = ((jd2neptu75w(jd)-1)%4)+1;
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w7(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2pancaWuku(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2wuku(jd);
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = jd2w6(jd);
            const v5 = this.c5_nilai[crips_c5];

            return [v1, v2, v3,v4,v5]; 
        }
    },

    nandur_kembang: {
        bobot: [6, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, 4, 0, 0, 0, 0], // w7
        c3_nilai: [0, -4, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw <0
        c4_nilai: [0, 0, -4, 0, 0, 0, 0], // w6
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w7(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2wuku(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w6(jd);
            const v4 = this.c4_nilai[crips_c4];

            return [v1, v2,v3,v4]; 
        }
    },

    nandur_pentil: {
        bobot: [4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 4, 0, 0, 0], // w7
        c3_nilai: [0, -4, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw <0
        c4_nilai: [0, 0, -4, 0, 0, 0, 0], // w6
        hitungKriteria: function(jd) {
            const crips_c1 = jd2w7(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c3 = jd2wuku(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w6(jd);
            const v4 = this.c4_nilai[crips_c4];

            return [v1,v3,v4]; 
        }
    },

    nandur_woh: {
        bobot: [6, 4, 4, 4, 4, 4, 6, 6, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 4], // KPBA 303
        c2_nilai: [0, 0, 0, 0, 0, 4, 0, 0], //KPBA 304
        c3_nilai: [0, 0, 0, 0, 0, 0, -4], // KPBA 174
        c4_nilai: [0, 4, 0, 0, 0, 0], // PDj p. 31
        c5_nilai: [0, 4, 0, 0, 0, 0], // PDj p. 32 Sri-naga
        c6_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 4, 0, 0, 0, 0, 0], // wgd
        c7_nilai: [0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 0, -4, 0, 0, 0, 0, 4, 0], // wgw
        c8_nilai: [0, -4, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw <0
        c9_nilai: [0, 0, -4, 0, 0, 0, 0], // w6
        hitungKriteria: function(jd) {
            const neptu = jd2neptu75w(jd); // Panggil fungsi neptu luar
            const tanggalJawa = jd2tanggalJawa(jd);
            const bulanJawa = jd2bulanJawa(jd);
            
            const crips_c1 = ((jd2neptu75w(jd)-1)%4)+1;
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w7(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2w6(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w5(jd);
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = ((jd2neptu75w(jd)-1)%5)+1;
            const v5 = this.c5_nilai[crips_c5];

            const crips_c6 = jd2np(jd);
            const v6 = this.c6_nilai[crips_c6];

            const crips_c7 = jd2wuku(jd);
            const v7 = this.c7_nilai[crips_c7];

            const crips_c8 = jd2wuku(jd);
            const v8 = this.c8_nilai[crips_c8];

            const crips_c9 = jd2w6(jd);
            const v9 = this.c9_nilai[crips_c9];


            return [v1, v2, v3, v4, v5, v6, v7, v8, v9]; 
        }
    },

    nandur_oyod: {
        bobot: [6, 6, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6], // wgd
        c2_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0], // wgw
        c3_nilai: [0, 4, 0, 0, 0], // wgw
        c4_nilai: [0, 0, 0, 0, 0, 0, 6, 0], // w7
        c5_nilai: [0, 0, 0, 0, 0, 4], // w5
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = ((jd2neptu75w(jd)-1)%5)+1;
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w7(jd);
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = jd2w5(jd);
            const v5 = this.c5_nilai[crips_c5];

            return [v1, v2, v3, v4, v5]; 
        }
    },

    nandur_dhangkel: {
        bobot: [4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 4], // w7
        hitungKriteria: function(jd) {
            const crips_c1 = jd2w7(jd);
            const v1 = this.c1_nilai[crips_c1];

            return [v1,]; 
        }
    },

    //TERNAK

    ngandhangake_sikil_papat: {
        bobot: [6, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, -6], // dina taliwangke
        c3_nilai: [0, -4, -4, -4, 4, 4], // KPBA 302, n mod 5
        
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = dinaTaliwangke(jd).result ? 1 : 0;
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = ((jd2neptu75w(jd)-1)%5)+1;
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    tuku_pitik_iwen: {
        bobot: [6, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, 0, -4, 0, 0], // w6
        c3_nilai: [0, 4, 0, 0, 0], // n mod 4 KSP 44
        
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w6(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = ((jd2neptu75w(jd)-1)%4)+1;
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    njamoni_sikil_papat: {
        bobot: [4, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 4, 0, 0, 0, 0, 0, 0], // w7  KSP 33
        c2_nilai: [0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        hitungKriteria: function(jd) {
            const crips_c1 = jd2w7(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            return [v1, v2]; 
        }
    },

    njamoni_sikil_loro: {
        bobot: [4, 6, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 4, 0, 0, 0, 0, 0, 0], // w7  KSP 33
        c2_nilai: [0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        c3_nilai: [0, 4, 0, 0, 0], // n mod 4 KSP 44
        c4_nilai: [0, 0, 0, 0, -4, 0, 0], // ringkel wuku
        c5_nilai: [0, 0, 0, 0, 0, -4, 0], // w6
        hitungKriteria: function(jd) {
            const crips_c1 = jd2w7(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = ((jd2neptu75w(jd)-1)%4)+1;
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2ringkelWuku(jd);
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = jd2w6(jd);
            const v5 = this.c5_nilai[crips_c5];

            return [v1, v2, v3, v4, v5]; 
        }
    },

    golek_iwak: {
        bobot: [6, 6, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        c3_nilai: [0, 0, 0, 0, 4, 0, 0, 0], // w7
        c4_nilai: [0, 0, 0, 0, 0, 4, 0], // w6
        c5_nilai: [0, 0, 0, 4, 0, 0, 0], // ringkel wuku
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2w7(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w6(jd);
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = jd2ringkelWuku(jd);
            const v5 = this.c5_nilai[crips_c5];

            return [v1, v2, v3, v4, v5]; 
        }
    },

    mikat_manuk: {
        bobot: [6, 6, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        c3_nilai: [0, 4, 0, 0, 0], // n mod 4 KSP 44
        c4_nilai: [0, 0, 0, 0, 4, 0, 0], // w6
        c5_nilai: [0, 0, 0, 0, 4, 0, 0], // ringkel wuku
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = ((jd2neptu75w(jd)-1)%4)+1;
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w6(jd);
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = jd2ringkelWuku(jd);
            const v5 = this.c5_nilai[crips_c5]; 

            return [v1, v2, v3, v4, v5]; 
        }
    },

    ngebiri_jago: {
        bobot: [4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 4, 0, 0, 0], // w7
        hitungKriteria: function(jd) {
            const crips_c1 = jd2w7(jd);
            const v1 = this.c1_nilai[crips_c1];

            return [v1, ]; 
        }
    },

    gawe_kurungan_manuk: {
        bobot: [4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 4, 0, 0, 0], // n mod 4 KSP 44
        c2_nilai: [0, 0, 0, 0, -4, 0, 0], // w6 PPDP 9
        c3_nilai: [0, 0, 0, 0, -4, 0, 0], // ringkel wuku
        hitungKriteria: function(jd) {
            const crips_c1 = ((jd2neptu75w(jd)-1)%4)+1;
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w6(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2ringkelWuku(jd);
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    milala_ingon_ingon: {
        bobot: [6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        hitungKriteria: function(jd) {
            const crips_c1 = jd2wuku(jd);
            const v1 = this.c1_nilai[crips_c1];

            return [v1, ]; 
        }
    },

    masang_tarub: {
        bobot: [4, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 4, -4, -4, 4, -4, -6], // KPBA 39
        c2_nilai: [0, -6, -4, -4, 6, -8], // KPBA 40
        c3_nilai: [0, -6, -4, -4, 8, 8, -8, -8], // KPBA 41
        hitungKriteria: function(jd) {
            const crips_c1 = ((jd2neptu75w(jd)-1-6)%6)+1;
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = ((jd2tanggalJawa(jd)-1)%5)+1;
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = ((jd2tanggalJawa(jd)-1)%7)+1;
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    lelungan: {
        bobot: [4, 4, 4, 4, 4, 3, 3, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, -4, 6, -4, 6], //KPBA 138
        c2_nilai: [0, -4, -6, 4, -6, 4], //KPBA 141
        c3_nilai: [0, -4, 6, -4, -6, 6, 2, 8, -6, -8, 8, 6, -4, -6, 6, 8, -4, 8, 6, 8, -6, -6, 6, -4, 4, -4, -8, -4, 6, 6, -6], //KSP 47
        c4_nilai: [0, -4], // dina ala
        c5_nilai: [0, -6], // dina tanpa tanggal
        c6_nilai: [0, 6], // sasi rahayu
        c7_nilai: [0, 4], // sasi sarju
        c8_nilai: [0, 0, 0, -6, 4, 0, 0, -6, 0, 0, 6, -6, 0, 0, -6, 0, 0, 6, 0, 6, 0, -8, 0, -6, -10, 0, -8, -10, 0, -6, 0, -6, 0, 0, 0, 0, -6, -6, 0, 0, 6, 6, 0, 0, 0, 0, 0, -6, 4, 0, 0, 0, 0, 0, 0, 6, 0, -4, 0, -8, 0, 0, 0, 0, -6, 0, 0, 4, 6, 0, 0, 0, 0, 0, 4, -6, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 0, 0, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, -6, -4, 0, -6, -4, -6, 0, 0, -6, 0, 0, 0, -6, -4, 0, 0, 0, 0, 0, -6, -6, 0, 0, 6, -6, 6, 0, -6, 0, 6, 0, 0, 0, 0, 0, 6, 0, 0, -6, 0, -6, 0, -6, -6, 0, 0, -6, 0, 0, 6, 0, 0, 0, 6, -4, 0, -4, 6, 0, -6, 0, -6, 0, -6, -6, 6, 0, 8, 0, 6, 0, -6, 6, -6, 8, 0, 0, 0, 6, 4, 0, -6, -8, -4, 0, -6, 0, 0, 0, -6, -6, 0, 0, 6, 0, 0, -6, 0, 0, 0, 0, -4, 0, -6, -6, 6, -6, 0], // wariga gemet dina
        c9_nilai: [0, 0, 0, 0, 0, -4, -4, -4, -4, -4, -4, -4, 0, 4, -4, 0, -4, -4, 0, 4, 4, -4, -4, 4, -4, 0, 4, 0, -4, 0, 4], // wariga gemet wuku
        hitungKriteria: function(jd) {
            const neptu = jd2neptu75w(jd); // Panggil fungsi neptu luar
            const tanggalJawa = jd2tanggalJawa(jd);
            const np = jd2np(jd);
            const wuku = jd2wuku(jd);
            
            const crips_c1 = ((neptu - 1) % 4) + 1;
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = ((neptu - 1) % 5) + 1;
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = tanggalJawa;
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = dinaAla(jd).result ? 1 : 0;
            const v4 = this.c4_nilai[crips_c4]; 

            const crips_c5 = dinaTanpaTanggal(jd).result ? 1 : 0;
            const v5 = this.c5_nilai[crips_c5]; 

            const crips_c6 = sasiRahayu(jd).result ? 1 : 0;
            const v6 = this.c6_nilai[crips_c6];

            const crips_c7 = sasiSarju(jd).result ? 1 : 0;
            const v7 = this.c7_nilai[crips_c7];

            const crips_c8 = np;
            const v8 = this.c8_nilai[crips_c8];

            const crips_c9 = wuku;
            const v9 = this.c9_nilai[crips_c9];

            return [v1, v2, v3, v4, v5, v6, v7, v8, v9]; 
        }
    },

    masang_tumbal: {
        bobot: [6, 6, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 6, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 4, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        c3_nilai: [0, 0, 0, 4, 0, 0, 0, 0, 0], // w8 PPDP 10
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2w8(jd);
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    sowan_wong_agung: {
        bobot: [4,], // Bobot untuk C1, C2
        c1_nilai: [0, 6, 4, -4, -4], // KPBA 39
        hitungKriteria: function(jd) {
            const crips_c1 = ((jd2tanggalJawa(jd)-1)%4)+1;
            const v1 = this.c1_nilai[crips_c1];


            return [v1, ]; 
        }
    },

    perang: {
        bobot: [6, 6, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, 0, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0], // wgw
        c3_nilai: [0, -6, -4, 6, -6], // KPBA 206
        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = ((jd2neptu75w(jd)-1)%4)+1;
            const v3 = this.c3_nilai[crips_c3];

            return [v1, v2, v3]; 
        }
    },

    njumenengake_priyayi: {
        bobot: [6, 4, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgw
        c2_nilai: [0, 0, 4, 0, 0, 4, 0, 0], // w7 KSP 33
        c3_nilai: [0, 0, 0, 0, 4, 0, 0, 0, 0, 0], // w9 PPDP 11
        c4_nilai: [0, 0, 0, 0, 0, 4, 0, 0], // psp PPDP 15

        hitungKriteria: function(jd) {
            const crips_c1 = jd2wuku(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2w7(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2w9(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2pancasudaPawukon(jd);
            const v4 = this.c4_nilai[crips_c4];

            return [v1, v2, v3, v4]; 
        }
    },

    niksa_priyayi: {
        bobot: [4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 4, 0, 0], // w7
        hitungKriteria: function(jd) {
            const crips_c1 = jd2w7(jd);
            const v1 = this.c1_nilai[crips_c1];

            return [v1, ]; 
        }
    },

    njamoni_wong: {
        bobot: [6, 6, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 4, 0, -4, 0, 4, 0, 0, 0, 0, 0, -4, 0, 4, 4, 0, 4, -4, 0, 0, 0, 0, 0, 4, -4, 0, 0, 0, 4, 4, 0], // wgw
        c3_nilai: [0, 4, 0, 0, 4, 0, 0, 0], // w7 KSP 33
        c4_nilai: [0, 0, -4, 0, 0, 0, 0], // w6
        c5_nilai: [0, -4, 0, 0, 0, 0, 0], // ringkel

        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2w7(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2w6(jd);
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = jd2ringkelWuku(jd);
            const v5 = this.c5_nilai[crips_c5];

            return [v1, v2, v3, v4, v5]; 
        }
    },

    // BANGUNAN

    ngalih_omah: {
        bobot: [4, 4, 4, 4, 4, 6, 6], // Bobot untuk C1, C2
        c1_nilai: [0, -4, -6, 6, 6, -6, -6], // KPBA 151
        c2_nilai: [0, 8, -6, -6, 8, -6, -6, 6, 2, -6, 6, -8, -6], //KPBA 175
        c3_nilai: [0, -6, 4, -8, 6, -6, -6, 6, 6, 6, -8, 2, 6], // KPBA 174
        c4_nilai: [0, 8, 6, -6, -6], //KPBA 176
        c5_nilai: [0, 4, 6, -6, -4], //KPBA 179
        c6_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c7_nilai: [0, 0, 0, 0, 0, 4, 0, 0, -4, -4, 4, 0, 0, 0, 0, 0, 0, 0, -4, 0, 0, -4, 0, 0, 0, 0, 0, 0, -4, 0, 0], // wgw
        hitungKriteria: function(jd) {
            const neptu = jd2neptu75w(jd); // Panggil fungsi neptu luar
            const tanggalJawa = jd2tanggalJawa(jd);
            const bulanJawa = jd2bulanJawa(jd);
            
            const crips_c1 = jd2rakam(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2pranataMangsa(jd).bulanMangsa;
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = bulanJawa;
            const v3 = this.c3_nilai[crips_c3];

            const nilai7w = [0, 6,4,3,6,5,7,8];
            const crips_c4 = ((nilai7w[jd2w7(jd)] + jd2neptu5w(jd)-1)%4)+1;
            const v4 = this.c4_nilai[crips_c4];

            const crips_c5 = ((jd2neptu75w(jd)-1)%4)+1;
            const v5 = this.c5_nilai[crips_c5];

            const crips_c6 = jd2np(jd);
            const v6 = this.c6_nilai[crips_c6];

            const crips_c7 = jd2wuku(jd);
            const v7 = this.c7_nilai[crips_c7];


            return [v1, v2, v3, v4, v5, v6, v7]; 
        }
    },

    ngadegake_omah: {
        bobot: [6, 6, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 4, 4, 4, 4, 4], // Bobot untuk C1, C2
        c1_nilai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // wgd
        c2_nilai: [0, 0, 0, -4, 0, 0, -4, 0, 4, -4, 0, -4, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0], // wgw
        c3_nilai: [0, -6, 2, -8, 10, -6, 2, -2, 2, 6, -6, 6, 8], // KPBA 174
        c4_nilai: [0, 4, -4, -8, 6, 4, 4, -4, -4, -4, 4, -8, -4], // KPBA 175
        c5_nilai: [0, 8, 6, -6, -6], // KPBA 176
        c6_nilai: [0, 6, 6, 8, -6, -4], // KPBA 177
        c7_nilai: [0, 4, 6, 6, 4, -6, -8], // KPBA 178
        c8_nilai: [0, 4, 4, 0, 0, 0, 0, 0], // KPBA 181, KSP 33
        c9_nilai: [0, 8, -6, -8, -8], // KSP 41
        c10_nilai: [0, -4], // naas nabi
        c11_nilai: [0, -4], // sangar tahun
        c12_nilai: [0, -4], // sangar sasi
        c13_nilai: [0, 0, -4, 0, 0, 0, 0], // w6 PPDP 9-10
        c14_nilai: [0, 0, 0, 4, 0, 0, 0, 0], // psp PPDP 15
        c15_nilai: [0, -4, 0, 0, 0, 0, 0], // ringkel wuku
        c16_nilai: [0, 8, -4, -6, 8, -4, -6, 8, 8, -6, 6, -8, 4], // PJ 41
        c17_nilai: [0,-6, -4, -8, 6, -4, 6, -6, 8, -6, -8, 2, 6], // PJ 7

        hitungKriteria: function(jd) {
            const crips_c1 = jd2np(jd);
            const v1 = this.c1_nilai[crips_c1];

            const crips_c2 = jd2wuku(jd);
            const v2 = this.c2_nilai[crips_c2];

            const crips_c3 = jd2bulanJawa(jd);
            const v3 = this.c3_nilai[crips_c3];

            const crips_c4 = jd2pranataMangsa(jd).bulanMangsa;
            const v4 = this.c4_nilai[crips_c4];

            const kertaaji_w7 = [0, 6, 4, 3, 6, 5, 7, 8];
            const kertaaji_w5 = [0, 5, 9, 7, 4, 8];
            const kertaaji_w75 = kertaaji_w7[jd2w7(jd)] + kertaaji_w5[jd2w5(jd)];
            const crips_c5 = ((kertaaji_w75-1)%4)+1;
            const v5 = this.c5_nilai[crips_c5];

            const crips_c6 = ((jd2neptu75w(jd)-1)%5)+1;
            const v6 = this.c6_nilai[crips_c6];

            const crips_c7 = ((jd2neptu75w(jd)-1)%6)+1;
            const v7 = this.c7_nilai[crips_c7];

            const crips_c8 = jd2w7(jd);
            const v8 = this.c8_nilai[crips_c8];

            const crips_c9 = ((jd2neptu75w(jd)-1)%4)+1;
            const v9 = this.c9_nilai[crips_c9];

            const crips_c10 = naasingParaNabi(jd).result ? 1 : 0;
            const v10 = this.c10_nilai[crips_c10];

            const crips_c11 = sangaringWarsa(jd).result ? 1 : 0;
            const v11 = this.c11_nilai[crips_c11];

            const crips_c12 = sangaringTanggal(jd).result ? 1 : 0;
            const v12 = this.c12_nilai[crips_c12];

            const crips_c13 = jd2w6(jd);
            const v13 = this.c13_nilai[crips_c13];

            const crips_c14 = jd2pancasudaPawukon(jd);
            const v14 = this.c14_nilai[crips_c14];

            const crips_c15 = jd2ringkelWuku(jd);
            const v15 = this.c15_nilai[crips_c15];

            const crips_c16 = jd2pranataMangsa(jd).bulanMangsa;
            const v16 = this.c16_nilai[crips_c16];

            const crips_c17 = jd2bulanJawa(jd);
            const v17 = this.c17_nilai[crips_c17];

            return [v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17]; 
        }
    },


    // Anda bisa menambah kegunaan lain di sini dengan format yang sama
};
