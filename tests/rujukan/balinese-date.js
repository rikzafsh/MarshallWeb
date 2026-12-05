/**
 * balinese-date.js — Kalender Saka Bali dalam satu fail untuk peramban.
 *
 * Diadaptasi dari balinese-date-js-lib v0.4.3
 * https://github.com/peradnya/balinese-date-js-lib
 * Copyright 2018 Ida Bagus Putu Peradnya Dinata
 * Dilisensikan di bawah Apache License, Version 2.0
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Perubahan dari aslinya: semua modul TypeScript digabung dan ditranspilasi
 * ke JavaScript (ES2015), dependensi date-fns diganti fungsi internal kecil,
 * dan ditambahkan pembantu formatBalineseDate().
 *
 * Pemakaian:
 *   <script src="balinese-date.js"></script>
 *   const bd = new BalineseDate.BalineseDate(new Date());
 *   bd.wuku.name, bd.saptaWara.name, bd.pancaWara.name, bd.sasih.name, bd.saka ...
 *   BalineseDate.BalineseDateUtil.getRahinan(bd)   // daftar hari raya
 *
 * Namespace global sama dengan build UMD aslinya: window.BalineseDate.
 */
(function (root, factory) {
    if (typeof define === "function" && define.amd) {
        define([], factory);
    } else if (typeof module === "object" && module.exports) {
        module.exports = factory();
    } else {
        root.BalineseDate = factory();
    }
})(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    // ---- Pengganti date-fns (perilaku sama dengan date-fns v1) ----
    const MS_PER_DAY = 86400000;
    const startOfDay = (d) => { const r = new Date(d); r.setHours(0, 0, 0, 0); return r; };
    /** date-fns/add_days */
    const dateAdd = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
    /** date-fns/compare_asc */
    const dateCompare = (a, b) => {
        const x = new Date(a).getTime(), y = new Date(b).getTime();
        return x < y ? -1 : (x > y ? 1 : 0);
    };
    /** date-fns/difference_in_calendar_days (aman terhadap DST) */
    const dateDiff = (a, b) => {
        const sa = startOfDay(a), sb = startOfDay(b);
        const ta = sa.getTime() - sa.getTimezoneOffset() * 60000;
        const tb = sb.getTime() - sb.getTimezoneOffset() * 60000;
        return Math.round((ta - tb) / MS_PER_DAY);
    };

    // ---- Sasih ----
    const Sasih = (function () {
        /**
         * Enum that represent Sasih in Balinese Saka Calendar. The details of Sasih
         * available at: <u>Ardhana, I.B.S. (2005). "Pokok-Pokok Wariga".
         * Surabaya : Paramita.</u>
         */
        class Sasih {
            /** Return the list of Sasih */
            static get values() { return _C_VAL; }
            /** Id: 0, Normal Sasih, Reference: KASA */
            static get KASA() { return _C_VAL[0]; }
            /** Id: 1, Normal Sasih, Reference: KARO */
            static get KARO() { return _C_VAL[1]; }
            /** Id: 2, Normal Sasih, Reference: KATIGA */
            static get KATIGA() { return _C_VAL[2]; }
            /** Id: 3, Normal Sasih, Reference: KAPAT */
            static get KAPAT() { return _C_VAL[3]; }
            /** Id: 4, Normal Sasih, Reference: KALIMA */
            static get KALIMA() { return _C_VAL[4]; }
            /** Id: 5, Normal Sasih, Reference: KANEM */
            static get KANEM() { return _C_VAL[5]; }
            /** Id: 6, Normal Sasih, Reference: KAPITU */
            static get KAPITU() { return _C_VAL[6]; }
            /** Id: 7, Normal Sasih, Reference: KAWOLU */
            static get KAWOLU() { return _C_VAL[7]; }
            /** Id: 8, Normal Sasih, Reference: KASANGA */
            static get KASANGA() { return _C_VAL[8]; }
            /** Id: 9, Normal Sasih, Reference: KADASA */
            static get KADASA() { return _C_VAL[9]; }
            /** Id: 10, Normal Sasih, Reference: DESTHA */
            static get DESTHA() { return _C_VAL[10]; }
            /** Id: 11, Normal Sasih, Reference: SADHA */
            static get SADHA() { return _C_VAL[11]; }
            /** Id: 12, Mala Sasih, Reference: DESTHA */
            static get MALA_DESTHA() { return _C_VAL[12]; }
            /** Id: 13, Mala Sasih, Reference: SADHA */
            static get MALA_SADHA() { return _C_VAL[13]; }
            /** Id: 14, Mala Sasih, Reference: DESTHA */
            static get NAMPIH_DESTHA() { return _C_VAL[14]; }
            /** Id: 15, Nampih Sasih, Reference: KATIGA */
            static get NAMPIH_KATIGA() { return _C_VAL[15]; }
            /** Id: 16, Nampih Sasih, Reference: KASA */
            static get NAMPIH_KASA() { return _C_VAL[16]; }
            /** Id: 17, Nampih Sasih, Reference: KADASA */
            static get NAMPIH_KADASA() { return _C_VAL[17]; }
            /** Id: 18, Nampih Sasih, Reference: KARO */
            static get NAMPIH_KARO() { return _C_VAL[18]; }
            /** Id: 19, Nampih Sasih, Reference: SADHA */
            static get NAMPIH_SADHA() { return _C_VAL[19]; }
            constructor(id, refId, name) {
                this.id = id;
                this.refId = refId;
                this.name = name;
                Object.freeze(this);
            }
            /**
             * Returns the reference of Sasih. This method is useful to get the normal Sasih
             * from Mala/Nampih Sasih.
             */
            get reference() { return _C_VAL[this.refId]; }
        }
        /** @hidden */
        const _C_VAL = [
            new Sasih(0, 0, "Kasa"),
            new Sasih(1, 1, "Karo"),
            new Sasih(2, 2, "Katiga"),
            new Sasih(3, 3, "Kapat"),
            new Sasih(4, 4, "Kalima"),
            new Sasih(5, 5, "Kanem"),
            new Sasih(6, 6, "Kapitu"),
            new Sasih(7, 7, "Kawolu"),
            new Sasih(8, 8, "Kasanga"),
            new Sasih(9, 9, "Kadasa"),
            new Sasih(10, 10, "Destha"),
            new Sasih(11, 11, "Sadha"),
            new Sasih(12, 10, "Mala Destha"),
            new Sasih(13, 11, "Mala Sadha"),
            new Sasih(14, 10, "Nampih Destha"),
            new Sasih(15, 2, "Nampih Katiga"),
            new Sasih(16, 0, "Nampih Kasa"),
            new Sasih(17, 9, "Nampih Kadasa"),
            new Sasih(18, 1, "Nampih Karo"),
            new Sasih(19, 11, "Nampih Sadha"),
        ];
        Object.freeze(_C_VAL);
        return Sasih;
    })();

    // ---- SasihDayInfo ----
    const SasihDayInfo = (function () {
        /**
         * Enum that represent SasihDayInfo in Balinese Saka Calendar. The details of SasihDayInfo
         * available at: <u>Ardhana, I.B.S. (2005). "Pokok-Pokok Wariga".
         * Surabaya : Paramita.</u>
         */
        class SasihDayInfo {
            /** Return the list of SasihDayInfo */
            static get values() { return _C_VAL; }
            /** Id: 0, Penanggal: 1-14, Reference: PENANGGAL */
            static get PENANGGAL() { return _C_VAL[0]; }
            /** Id: 1, Pangelong: 1-14, Reference: PANGELONG */
            static get PANGELONG() { return _C_VAL[1]; }
            /** Id: 2, Penanggal: 15, Reference: PENANGGAL */
            static get PURNAMA() { return _C_VAL[2]; }
            /** Id: 3, Pangelong: 15, Reference: PANGELONG */
            static get TILEM() { return _C_VAL[3]; }
            constructor(id, refId, name) {
                this.id = id;
                this.refId = refId;
                this.name = name;
                Object.freeze(this);
            }
            /**
             * Returns the reference of SasihDayInfo. this method is useful to get reference
             * of PURNAMA and TILEM.
             */
            get reference() { return _C_VAL[this.refId]; }
        }
        /** @hidden */
        const _C_VAL = [
            new SasihDayInfo(0, 0, "Penanggal"),
            new SasihDayInfo(1, 1, "Pangelong"),
            new SasihDayInfo(2, 0, "Purnama"),
            new SasihDayInfo(3, 1, "Tilem"),
        ];
        Object.freeze(_C_VAL);
        return SasihDayInfo;
    })();

    // ---- Wuku ----
    const Wuku = (function () {
        /**
         * Enum that represent Wuku in Balinese Saka Calendar. The details of Wuku
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/wuku.htm'>Wuku at
         * babadbali.com</a>.
         */
        class Wuku {
            /** Return the list of Wuku */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 7 */
            static get SINTA() { return _C_VAL[0]; }
            /** Id: 1, Urip: 1 */
            static get LANDEP() { return _C_VAL[1]; }
            /** Id: 2, Urip: 4 */
            static get UKIR() { return _C_VAL[2]; }
            /** Id: 3, Urip: 6 */
            static get KULANTIR() { return _C_VAL[3]; }
            /** Id: 4, Urip: 5 */
            static get TOLU() { return _C_VAL[4]; }
            /** Id: 5, Urip: 8 */
            static get GUMBREG() { return _C_VAL[5]; }
            /** Id: 6, Urip: 9 */
            static get WARIGA() { return _C_VAL[6]; }
            /** Id: 7, Urip: 3 */
            static get WARIGADEAN() { return _C_VAL[7]; }
            /** Id: 8, Urip: 7 */
            static get JULUNGWANGI() { return _C_VAL[8]; }
            /** Id: 9, Urip: 1 */
            static get SUNGSANG() { return _C_VAL[9]; }
            /** Id: 10, Urip: 4 */
            static get DUNGULAN() { return _C_VAL[10]; }
            /** Id: 11, Urip: 6 */
            static get KUNINGAN() { return _C_VAL[11]; }
            /** Id: 12, Urip: 5 */
            static get LANGKIR() { return _C_VAL[12]; }
            /** Id: 13, Urip: 8 */
            static get MEDANGSIA() { return _C_VAL[13]; }
            /** Id: 14, Urip: 9 */
            static get PUJUT() { return _C_VAL[14]; }
            /** Id: 15, Urip: 3 */
            static get PAHANG() { return _C_VAL[15]; }
            /** Id: 16, Urip: 7 */
            static get KRULUT() { return _C_VAL[16]; }
            /** Id: 17, Urip: 1 */
            static get MERAKIH() { return _C_VAL[17]; }
            /** Id: 18, Urip: 4 */
            static get TAMBIR() { return _C_VAL[18]; }
            /** Id: 19, Urip: 6 */
            static get MEDANGKUNGAN() { return _C_VAL[19]; }
            /** Id: 20, Urip: 5 */
            static get MATAL() { return _C_VAL[20]; }
            /** Id: 21, Urip: 8 */
            static get UYE() { return _C_VAL[21]; }
            /** Id: 22, Urip: 9 */
            static get MENAIL() { return _C_VAL[22]; }
            /** Id: 23, Urip: 3 */
            static get PRANGBAKAT() { return _C_VAL[23]; }
            /** Id: 24, Urip: 7 */
            static get BALA() { return _C_VAL[24]; }
            /** Id: 25, Urip: 1 */
            static get UGU() { return _C_VAL[25]; }
            /** Id: 26, Urip: 4 */
            static get WAYANG() { return _C_VAL[26]; }
            /** Id: 27, Urip: 6 */
            static get KLAWU() { return _C_VAL[27]; }
            /** Id: 28, Urip: 5 */
            static get DUKUT() { return _C_VAL[28]; }
            /** Id: 29, Urip: 8 */
            static get WATUGUNUNG() { return _C_VAL[29]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Wuku(0, 7, "Sinta"),
            new Wuku(1, 1, "Landep"),
            new Wuku(2, 4, "Ukir"),
            new Wuku(3, 6, "Kulantir"),
            new Wuku(4, 5, "Tolu"),
            new Wuku(5, 8, "Gumbreg"),
            new Wuku(6, 9, "Wariga"),
            new Wuku(7, 3, "Warigadean"),
            new Wuku(8, 7, "Julungwangi"),
            new Wuku(9, 1, "Sungsang"),
            new Wuku(10, 4, "Dungulan"),
            new Wuku(11, 6, "Kuningan"),
            new Wuku(12, 5, "Langkir"),
            new Wuku(13, 8, "Medangsia"),
            new Wuku(14, 9, "Pujut"),
            new Wuku(15, 3, "Pahang"),
            new Wuku(16, 7, "Krulut"),
            new Wuku(17, 1, "Merakih"),
            new Wuku(18, 4, "Tambir"),
            new Wuku(19, 6, "Medangkungan"),
            new Wuku(20, 5, "Matal"),
            new Wuku(21, 8, "Uye"),
            new Wuku(22, 9, "Menail"),
            new Wuku(23, 3, "Prangbakat"),
            new Wuku(24, 7, "Bala"),
            new Wuku(25, 1, "Ugu"),
            new Wuku(26, 4, "Wayang"),
            new Wuku(27, 6, "Klawu"),
            new Wuku(28, 5, "Dukut"),
            new Wuku(29, 8, "Watugunung"),
        ];
        Object.freeze(_C_VAL);
        return Wuku;
    })();

    // ---- EkaWara ----
    const EkaWara = (function () {
        /**
         * Enum that represent EkaWara in Balinese Saka Calendar. The details of EkaWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/ekawara.htm'>EkaWara at
         * babadbali.com</a>.
         */
        class EkaWara {
            /** Return the list of EkaWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 0 */
            static get VOID() { return _C_VAL[0]; }
            /** Id: 1, Urip: 1 */
            static get LUANG() { return _C_VAL[1]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new EkaWara(0, 0, ""),
            new EkaWara(1, 1, "Luang"),
        ];
        Object.freeze(_C_VAL);
        return EkaWara;
    })();

    // ---- DwiWara ----
    const DwiWara = (function () {
        /**
         * Enum that represent DwiWara in Balinese Saka Calendar. The details of DwiWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/dwiwara.htm'>DwiWara at
         * babadbali.com</a>.
         */
        class DwiWara {
            /** Return the list of DwiWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 5 */
            static get MENGA() { return _C_VAL[0]; }
            /** Id: 1, Urip: 4 */
            static get PEPET() { return _C_VAL[1]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new DwiWara(0, 5, "Menga"),
            new DwiWara(1, 4, "Pepet"),
        ];
        Object.freeze(_C_VAL);
        return DwiWara;
    })();

    // ---- TriWara ----
    const TriWara = (function () {
        /**
         * Enum that represent TriWara in Balinese Saka Calendar. The details of TriWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/triwara.htm'>TriWara at
         * babadbali.com</a>.
         */
        class TriWara {
            /** Return the list of TriWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 9 */
            static get PASAH() { return _C_VAL[0]; }
            /** Id: 1, Urip: 4 */
            static get BETENG() { return _C_VAL[1]; }
            /** Id: 2, Urip: 7 */
            static get KAJENG() { return _C_VAL[2]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new TriWara(0, 9, "Pasah"),
            new TriWara(1, 4, "Beteng"),
            new TriWara(2, 7, "Kajeng"),
        ];
        Object.freeze(_C_VAL);
        return TriWara;
    })();

    // ---- CaturWara ----
    const CaturWara = (function () {
        /**
         * Enum that represent CaturWara in Balinese Saka Calendar. The details of CaturWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/caturwara.htm'>CaturWara at
         * babadbali.com</a>.
         */
        class CaturWara {
            /** Return the list of CaturWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 6 */
            static get SRI() { return _C_VAL[0]; }
            /** Id: 1, Urip: 5 */
            static get LABA() { return _C_VAL[1]; }
            /** Id: 2, Urip: 1 */
            static get JAYA() { return _C_VAL[2]; }
            /** Id: 3, Urip: 8 */
            static get MENALA() { return _C_VAL[3]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new CaturWara(0, 6, "Sri"),
            new CaturWara(1, 5, "Laba"),
            new CaturWara(2, 1, "Jaya"),
            new CaturWara(3, 8, "Menala"),
        ];
        Object.freeze(_C_VAL);
        return CaturWara;
    })();

    // ---- PancaWara ----
    const PancaWara = (function () {
        /**
         * Enum that represent PancaWara in Balinese Saka Calendar. The details of PancaWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/pancawara.htm'>PancaWara at
         * babadbali.com</a>.
         */
        class PancaWara {
            /** Return the list of PancaWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 9, Kupih: 3 */
            static get PAING() { return _C_VAL[0]; }
            /** Id: 1, Urip: 7, Kupih: 4 */
            static get PON() { return _C_VAL[1]; }
            /** Id: 2, Urip: 4, Kupih: 5 */
            static get WAGE() { return _C_VAL[2]; }
            /** Id: 3, Urip: 8, Kupih: 1 */
            static get KLIWON() { return _C_VAL[3]; }
            /** Id: 4, Urip: 5, Kupih: 2 */
            static get UMANIS() { return _C_VAL[4]; }
            constructor(id, urip, kupih, name) {
                this.id = id;
                this.urip = urip;
                this.kupih = kupih;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new PancaWara(0, 9, 3, "Paing"),
            new PancaWara(1, 7, 4, "Pon"),
            new PancaWara(2, 4, 5, "Wage"),
            new PancaWara(3, 8, 1, "Kliwon"),
            new PancaWara(4, 5, 2, "Umanis"),
        ];
        Object.freeze(_C_VAL);
        return PancaWara;
    })();

    // ---- SadWara ----
    const SadWara = (function () {
        /**
         * Enum that represent SadWara in Balinese Saka Calendar. The details of SadWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/sadwara.htm'>SadWara at
         * babadbali.com</a>.
         */
        class SadWara {
            /** Return the list of SadWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 7 */
            static get TUNGLEH() { return _C_VAL[0]; }
            /** Id: 1, Urip: 6 */
            static get ARYANG() { return _C_VAL[1]; }
            /** Id: 2, Urip: 5 */
            static get URUKUNG() { return _C_VAL[2]; }
            /** Id: 3, Urip: 8 */
            static get PANIRON() { return _C_VAL[3]; }
            /** Id: 4, Urip: 9 */
            static get WAS() { return _C_VAL[4]; }
            /** Id: 5, Urip: 3 */
            static get MAULU() { return _C_VAL[5]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new SadWara(0, 7, "Tungleh"),
            new SadWara(1, 6, "Aryang"),
            new SadWara(2, 5, "Urukung"),
            new SadWara(3, 8, "Paniron"),
            new SadWara(4, 9, "Was"),
            new SadWara(5, 3, "Maulu"),
        ];
        Object.freeze(_C_VAL);
        return SadWara;
    })();

    // ---- SaptaWara ----
    const SaptaWara = (function () {
        /**
         * Enum that represent SaptaWara in Balinese Saka Calendar. The details of SaptaWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/saptawara.htm'>SaptaWara at
         * babadbali.com</a>.
         */
        class SaptaWara {
            /** Return the list of SaptaWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 5, KertaAji: 6, Kupih: 3 */
            static get REDITE() { return _C_VAL[0]; }
            /** Id: 1, Urip: 4, KertaAji: 4, Kupih: 4 */
            static get SOMA() { return _C_VAL[1]; }
            /** Id: 2, Urip: 3, KertaAji: 3, Kupih: 5 */
            static get ANGGARA() { return _C_VAL[2]; }
            /** Id: 3, Urip: 7, KertaAji: 6, Kupih: 6 */
            static get BUDA() { return _C_VAL[3]; }
            /** Id: 4, Urip: 8, KertaAji: 5, Kupih: 7 */
            static get WRASPATI() { return _C_VAL[4]; }
            /** Id: 5, Urip: 6, KertaAji: 7, Kupih: 1 */
            static get SUKRA() { return _C_VAL[5]; }
            /** Id: 6, Urip: 9, KertaAji: 8, Kupih: 2 */
            static get SANISCARA() { return _C_VAL[6]; }
            constructor(id, urip, kertaAji, kupih, name) {
                this.id = id;
                this.urip = urip;
                this.kertaAji = kertaAji;
                this.kupih = kupih;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new SaptaWara(0, 5, 6, 3, "Redite"),
            new SaptaWara(1, 4, 4, 4, "Soma"),
            new SaptaWara(2, 3, 3, 5, "Anggara"),
            new SaptaWara(3, 7, 6, 6, "Buda"),
            new SaptaWara(4, 8, 5, 7, "Wraspati"),
            new SaptaWara(5, 6, 7, 1, "Sukra"),
            new SaptaWara(6, 9, 8, 2, "Saniscara"),
        ];
        Object.freeze(_C_VAL);
        return SaptaWara;
    })();

    // ---- AstaWara ----
    const AstaWara = (function () {
        /**
         * Enum that represent AstaWara in Balinese Saka Calendar. The details of AstaWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/astawara.htm'>AstaWara at
         * babadbali.com</a>.
         */
        class AstaWara {
            /** Return the list of CaturWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 6 */
            static get SRI() { return _C_VAL[0]; }
            /** Id: 1, Urip: 5 */
            static get INDRA() { return _C_VAL[1]; }
            /** Id: 2, Urip: 8 */
            static get GURU() { return _C_VAL[2]; }
            /** Id: 3, Urip: 9 */
            static get YAMA() { return _C_VAL[3]; }
            /** Id: 4, Urip: 3 */
            static get LUDRA() { return _C_VAL[4]; }
            /** Id: 5, Urip: 7 */
            static get BRAHMA() { return _C_VAL[5]; }
            /** Id: 6, Urip: 1 */
            static get KALA() { return _C_VAL[6]; }
            /** Id: 7, Urip: 4 */
            static get UMA() { return _C_VAL[7]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new AstaWara(0, 6, "Sri"),
            new AstaWara(1, 5, "Indra"),
            new AstaWara(2, 8, "Guru"),
            new AstaWara(3, 9, "Yama"),
            new AstaWara(4, 3, "Ludra"),
            new AstaWara(5, 7, "Brahma"),
            new AstaWara(6, 1, "Kala"),
            new AstaWara(7, 4, "Uma"),
        ];
        Object.freeze(_C_VAL);
        return AstaWara;
    })();

    // ---- SangaWara ----
    const SangaWara = (function () {
        /**
         * Enum that represent SangaWara in Balinese Saka Calendar. The details of SangaWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/sangawara.htm'>SangaWara at
         * babadbali.com</a>.
         */
        class SangaWara {
            /** Return the list of SangaWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 5 */
            static get DANGU() { return _C_VAL[0]; }
            /** Id: 1, Urip: 8 */
            static get JANGUR() { return _C_VAL[1]; }
            /** Id: 2, Urip: 9 */
            static get GIGIS() { return _C_VAL[2]; }
            /** Id: 3, Urip: 3 */
            static get NOHAN() { return _C_VAL[3]; }
            /** Id: 4, Urip: 7 */
            static get OGAN() { return _C_VAL[4]; }
            /** Id: 5, Urip: 1 */
            static get ERANGAN() { return _C_VAL[5]; }
            /** Id: 6, Urip: 4 */
            static get URUNGAN() { return _C_VAL[6]; }
            /** Id: 7, Urip: 6 */
            static get TULUS() { return _C_VAL[7]; }
            /** Id: 8, Urip: 8 */
            static get DADI() { return _C_VAL[8]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new SangaWara(0, 5, "Dangu"),
            new SangaWara(1, 8, "Jangur"),
            new SangaWara(2, 9, "Gigis"),
            new SangaWara(3, 3, "Nohan"),
            new SangaWara(4, 7, "Ogan"),
            new SangaWara(5, 1, "Erangan"),
            new SangaWara(6, 4, "Urungan"),
            new SangaWara(7, 6, "Tulus"),
            new SangaWara(8, 8, "Dadi"),
        ];
        Object.freeze(_C_VAL);
        return SangaWara;
    })();

    // ---- DasaWara ----
    const DasaWara = (function () {
        /**
         * Enum that represent DasaWara in Balinese Saka Calendar. The details of DasaWara
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/dasawara.htm'>DasaWara at
         * babadbali.com</a>.
         */
        class DasaWara {
            /** Return the list of DasaWara */
            static get values() { return _C_VAL; }
            /** Id: 0, Urip: 5 */
            static get PANDITA() { return _C_VAL[0]; }
            /** Id: 1, Urip: 7 */
            static get PATI() { return _C_VAL[1]; }
            /** Id: 2, Urip: 10 */
            static get SUKA() { return _C_VAL[2]; }
            /** Id: 3, Urip: 4 */
            static get DUKA() { return _C_VAL[3]; }
            /** Id: 4, Urip: 6 */
            static get SRI() { return _C_VAL[4]; }
            /** Id: 5, Urip: 2 */
            static get MANUH() { return _C_VAL[5]; }
            /** Id: 6, Urip: 3 */
            static get MANUSA() { return _C_VAL[6]; }
            /** Id: 7, Urip: 8 */
            static get RAJA() { return _C_VAL[7]; }
            /** Id: 8, Urip: 9 */
            static get DEWA() { return _C_VAL[8]; }
            /** Id: 9, Urip: 1 */
            static get RAKSASA() { return _C_VAL[9]; }
            constructor(id, urip, name) {
                this.id = id;
                this.urip = urip;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new DasaWara(0, 5, "Pandita"),
            new DasaWara(1, 7, "Pati"),
            new DasaWara(2, 10, "Suka"),
            new DasaWara(3, 4, "Duka"),
            new DasaWara(4, 6, "Sri"),
            new DasaWara(5, 2, "Manuh"),
            new DasaWara(6, 3, "Manusa"),
            new DasaWara(7, 8, "Raja"),
            new DasaWara(8, 9, "Dewa"),
            new DasaWara(9, 1, "Raksasa"),
        ];
        Object.freeze(_C_VAL);
        return DasaWara;
    })();

    // ---- Ingkel ----
    const Ingkel = (function () {
        /**
         * Enum that represent Ingkel in Balinese Saka Calendar. The details of Ingkel
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/ingkel.htm'>Ingkel at babadbali.com</a>.
         */
        class Ingkel {
            /** Return the list of Ingkel */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get WONG() { return _C_VAL[0]; }
            /** Id: 1 */
            static get SATO() { return _C_VAL[1]; }
            /** Id: 2 */
            static get MINA() { return _C_VAL[2]; }
            /** Id: 3 */
            static get MANUK() { return _C_VAL[3]; }
            /** Id: 4 */
            static get TARU() { return _C_VAL[4]; }
            /** Id: 5 */
            static get BUKU() { return _C_VAL[5]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Ingkel(0, "Wong"),
            new Ingkel(1, "Sato"),
            new Ingkel(2, "Mina"),
            new Ingkel(3, "Manuk"),
            new Ingkel(4, "Taru"),
            new Ingkel(5, "Buku"),
        ];
        Object.freeze(_C_VAL);
        return Ingkel;
    })();

    // ---- Jejepan ----
    const Jejepan = (function () {
        /**
         * Enum that represent Jejepan in Balinese Saka Calendar. The details of Jejepan
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/jejepan.htm'>Jejepan at babadbali.com</a>.
         */
        class Jejepan {
            /** Return the list of Jejepan */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get MINA() { return _C_VAL[0]; }
            /** Id: 1 */
            static get TARU() { return _C_VAL[1]; }
            /** Id: 2 */
            static get SATO() { return _C_VAL[2]; }
            /** Id: 3 */
            static get PATRA() { return _C_VAL[3]; }
            /** Id: 4 */
            static get WONG() { return _C_VAL[4]; }
            /** Id: 5 */
            static get PAKSI() { return _C_VAL[5]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Jejepan(0, "Mina"),
            new Jejepan(1, "Taru"),
            new Jejepan(2, "Sato"),
            new Jejepan(3, "Patra"),
            new Jejepan(4, "Wong"),
            new Jejepan(5, "Paksi"),
        ];
        Object.freeze(_C_VAL);
        return Jejepan;
    })();

    // ---- Lintang ----
    const Lintang = (function () {
        /**
         * Enum that represent Lintang in Balinese Saka Calendar. The details of Lintang
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/lintang.htm'>Lintang at babadbali.com</a>.
         */
        class Lintang {
            /** Return the list of Lintang */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get GAJAH() { return _C_VAL[0]; }
            /** Id: 1 */
            static get KIRIMAN() { return _C_VAL[1]; }
            /** Id: 2 */
            static get JUNG_SARAT() { return _C_VAL[2]; }
            /** Id: 3 */
            static get ATIWA_TIWA() { return _C_VAL[3]; }
            /** Id: 4 */
            static get SANGKA_TIKEL() { return _C_VAL[4]; }
            /** Id: 5 */
            static get BUBU_BOLONG() { return _C_VAL[5]; }
            /** Id: 6 */
            static get SUNGENGE() { return _C_VAL[6]; }
            /** Id: 7 */
            static get ULUKU() { return _C_VAL[7]; }
            /** Id: 8 */
            static get PEDATI() { return _C_VAL[8]; }
            /** Id: 9 */
            static get KUDA() { return _C_VAL[9]; }
            /** Id: 10 */
            static get GAJAH_MINA() { return _C_VAL[10]; }
            /** Id: 11 */
            static get BADE() { return _C_VAL[11]; }
            /** Id: 12 */
            static get MAGELUT() { return _C_VAL[12]; }
            /** Id: 13 */
            static get PAGELANGAN() { return _C_VAL[13]; }
            /** Id: 14 */
            static get KALA_SUNGSANG() { return _C_VAL[14]; }
            /** Id: 15 */
            static get KUKUS() { return _C_VAL[15]; }
            /** Id: 16 */
            static get ASU() { return _C_VAL[16]; }
            /** Id: 17 */
            static get KARTIKA() { return _C_VAL[17]; }
            /** Id: 18 */
            static get NAGA() { return _C_VAL[18]; }
            /** Id: 19 */
            static get ANGSA_ANGREM() { return _C_VAL[19]; }
            /** Id: 20 */
            static get PANAH() { return _C_VAL[20]; }
            /** Id: 21 */
            static get PATREM() { return _C_VAL[21]; }
            /** Id: 22 */
            static get LEMBU() { return _C_VAL[22]; }
            /** Id: 23 */
            static get DEPAT() { return _C_VAL[23]; }
            /** Id: 24 */
            static get TANGIS() { return _C_VAL[24]; }
            /** Id: 25 */
            static get SALAH_UKUR() { return _C_VAL[25]; }
            /** Id: 26 */
            static get PERAHU_PEGAT() { return _C_VAL[26]; }
            /** Id: 27 */
            static get PUWUH_ATARUNG() { return _C_VAL[27]; }
            /** Id: 28 */
            static get LAWEAN() { return _C_VAL[28]; }
            /** Id: 29 */
            static get KELAPA() { return _C_VAL[29]; }
            /** Id: 30 */
            static get YUYU() { return _C_VAL[30]; }
            /** Id: 31 */
            static get LUMBUNG() { return _C_VAL[31]; }
            /** Id: 32 */
            static get KUMBA() { return _C_VAL[32]; }
            /** Id: 33 */
            static get UDANG() { return _C_VAL[33]; }
            /** Id: 34 */
            static get BEGOONG() { return _C_VAL[34]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Lintang(0, "Gajah"),
            new Lintang(1, "Kiriman"),
            new Lintang(2, "Jung Sarat"),
            new Lintang(3, "Atiwa Tiwa"),
            new Lintang(4, "Sangka Tikel"),
            new Lintang(5, "Bubu Bolong"),
            new Lintang(6, "Sungenge"),
            new Lintang(7, "Uluku"),
            new Lintang(8, "Pedati"),
            new Lintang(9, "Kuda"),
            new Lintang(10, "Gajah Mina"),
            new Lintang(11, "Bade"),
            new Lintang(12, "Magelut"),
            new Lintang(13, "Pagelangan"),
            new Lintang(14, "Kala Sungsang"),
            new Lintang(15, "Kukus"),
            new Lintang(16, "Asu"),
            new Lintang(17, "Kartika"),
            new Lintang(18, "Naga"),
            new Lintang(19, "Angsa Angrem"),
            new Lintang(20, "Panah"),
            new Lintang(21, "Patrem"),
            new Lintang(22, "Lembu"),
            new Lintang(23, "Depat"),
            new Lintang(24, "Tangis"),
            new Lintang(25, "Salah Ukur"),
            new Lintang(26, "Perahu Pegat"),
            new Lintang(27, "Puwuh Atarung"),
            new Lintang(28, "Lawean"),
            new Lintang(29, "Kelapa"),
            new Lintang(30, "Yuyu"),
            new Lintang(31, "Lumbung"),
            new Lintang(32, "Kumba"),
            new Lintang(33, "Udang"),
            new Lintang(34, "Begoong"),
        ];
        Object.freeze(_C_VAL);
        return Lintang;
    })();

    // ---- PancaSuda ----
    const PancaSuda = (function () {
        /**
         * Enum that represent PancaSuda in Balinese Saka Calendar. The details of PancaSuda
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/pancasuda.htm'>PancaSuda at babadbali.com</a>.
         */
        class PancaSuda {
            /** Return the list of PancaSuda */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get LEBU_KATIUB_ANGIN() { return _C_VAL[0]; }
            /** Id: 1 */
            static get WISESA_SEGARA() { return _C_VAL[1]; }
            /** Id: 2 */
            static get TUNGGAK_SEMI() { return _C_VAL[2]; }
            /** Id: 3 */
            static get SATRIA_WIBAWA() { return _C_VAL[3]; }
            /** Id: 4 */
            static get SUMUR_SINABA() { return _C_VAL[4]; }
            /** Id: 5 */
            static get SATRIA_WIRANG() { return _C_VAL[5]; }
            /** Id: 6 */
            static get BUMI_KAPETAK() { return _C_VAL[6]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new PancaSuda(0, "Lebu Katiup Angin"),
            new PancaSuda(1, "Wisesa Segara"),
            new PancaSuda(2, "Tunggak Semi"),
            new PancaSuda(3, "Satria Wibawa"),
            new PancaSuda(4, "Sumur Sinaba"),
            new PancaSuda(5, "Satria Wirang"),
            new PancaSuda(6, "Bumi Kapetak"),
        ];
        Object.freeze(_C_VAL);
        return PancaSuda;
    })();

    // ---- Pararasan ----
    const Pararasan = (function () {
        /**
         * Enum that represent Pararasan in Balinese Saka Calendar. The details of Pararasan
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/paarasan.htm'>Pararasan at babadbali.com</a>.
         */
        class Pararasan {
            /** Return the list of Pararasan */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get LAKU_PANDITA_SAKTI() { return _C_VAL[0]; }
            /** Id: 1 */
            static get ARAS_TUDING() { return _C_VAL[1]; }
            /** Id: 2 */
            static get ARAS_KEMBANG() { return _C_VAL[2]; }
            /** Id: 3 */
            static get LAKU_BINTANG() { return _C_VAL[3]; }
            /** Id: 4 */
            static get LAKU_BULAN() { return _C_VAL[4]; }
            /** Id: 5 */
            static get LAKU_SURYA() { return _C_VAL[5]; }
            /** Id: 6 */
            static get LAKU_AIR() { return _C_VAL[6]; }
            /** Id: 7 */
            static get LAKU_BUMI() { return _C_VAL[7]; }
            /** Id: 8 */
            static get LAKU_API() { return _C_VAL[8]; }
            /** Id: 9 */
            static get LAKU_ANGIN() { return _C_VAL[9]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Pararasan(0, "Laku Pandita Sakti"),
            new Pararasan(1, "Aras Tuding"),
            new Pararasan(2, "Aras Kembang"),
            new Pararasan(3, "Laku Bintang"),
            new Pararasan(4, "Laku Bulan"),
            new Pararasan(5, "Laku Surya"),
            new Pararasan(6, "Laku Air"),
            new Pararasan(7, "Laku Bumi"),
            new Pararasan(8, "Laku Api"),
            new Pararasan(9, "Laku Angin"),
        ];
        Object.freeze(_C_VAL);
        return Pararasan;
    })();

    // ---- Rakam ----
    const Rakam = (function () {
        /**
         * Enum that represent Rakam in Balinese Saka Calendar. The details of Rakam
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/rakam.htm'>Rakam at babadbali.com</a>.
         */
        class Rakam {
            /** Return the list of Rakam */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get NUJU_PATI() { return _C_VAL[0]; }
            /** Id: 1 */
            static get KALA_TINANTANG() { return _C_VAL[1]; }
            /** Id: 2 */
            static get DEMANG_KANDHURUWAN() { return _C_VAL[2]; }
            /** Id: 3 */
            static get SANGGAR_WARINGIN() { return _C_VAL[3]; }
            /** Id: 4 */
            static get MANTRI_SINAROJA() { return _C_VAL[4]; }
            /** Id: 5 */
            static get MACAN_KATAWAN() { return _C_VAL[5]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Rakam(0, "Nuju Pati"),
            new Rakam(1, "Kala Tinantang"),
            new Rakam(2, "Demang Kandhuruwan"),
            new Rakam(3, "Sanggar Waringin"),
            new Rakam(4, "Mantri Sinaroja"),
            new Rakam(5, "Macan Katawan"),
        ];
        Object.freeze(_C_VAL);
        return Rakam;
    })();

    // ---- WatekAlit ----
    const WatekAlit = (function () {
        /**
         * Enum that represent WatekAlit in Balinese Saka Calendar. The details of WatekAlit
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/watek.htm'>WatekAlit at babadbali.com</a>.
         */
        class WatekAlit {
            /** Return the list of WatekAlit */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get LINTAH() { return _C_VAL[0]; }
            /** Id: 1 */
            static get ULER() { return _C_VAL[1]; }
            /** Id: 2 */
            static get GAJAH() { return _C_VAL[2]; }
            /** Id: 3 */
            static get LEMBU() { return _C_VAL[3]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new WatekAlit(0, "Lintah"),
            new WatekAlit(1, "Uler"),
            new WatekAlit(2, "Gajah"),
            new WatekAlit(3, "Lembu"),
        ];
        Object.freeze(_C_VAL);
        return WatekAlit;
    })();

    // ---- WatekMadya ----
    const WatekMadya = (function () {
        /**
         * Enum that represent WatekMadya in Balinese Saka Calendar. The details of WatekMadya
         * available at: <a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/watek.htm'>WatekMadya at babadbali.com</a>.
         */
        class WatekMadya {
            /** Return the list of WatekMadya */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get WONG() { return _C_VAL[0]; }
            /** Id: 1 */
            static get GAJAH() { return _C_VAL[1]; }
            /** Id: 2 */
            static get WATU() { return _C_VAL[2]; }
            /** Id: 3 */
            static get BUTA() { return _C_VAL[3]; }
            /** Id: 4 */
            static get SUKU() { return _C_VAL[4]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new WatekMadya(0, "Wong"),
            new WatekMadya(1, "Gajah"),
            new WatekMadya(2, "Watu"),
            new WatekMadya(3, "Buta"),
            new WatekMadya(4, "Suku"),
        ];
        Object.freeze(_C_VAL);
        return WatekMadya;
    })();

    // ---- EkaJalaRsi ----
    const EkaJalaRsi = (function () {
        /**
         * Enum that represent EkaJalaRsi in Balinese Saka Calendar. The details of EkaJalaRsi
         * available at: <u>Ardhana, I.B.S. (2005). "Pokok-Pokok Wariga".
         * Surabaya : Paramita.</u>
         */
        class EkaJalaRsi {
            /** Return the list of EkaJalaRsi */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get BAGNA_MAPASAH() { return _C_VAL[0]; }
            /** Id: 1 */
            static get BAHU_PUTRA() { return _C_VAL[1]; }
            /** Id: 2 */
            static get BUAT_ASTAWA() { return _C_VAL[2]; }
            /** Id: 3 */
            static get BUAT_KINGKING() { return _C_VAL[3]; }
            /** Id: 4 */
            static get BUAT_LARA() { return _C_VAL[4]; }
            /** Id: 5 */
            static get BUAT_MERANG() { return _C_VAL[5]; }
            /** Id: 6 */
            static get BUAT_SEBET() { return _C_VAL[6]; }
            /** Id: 7 */
            static get BUAT_SUKA() { return _C_VAL[7]; }
            /** Id: 8 */
            static get DAHAT_KINGKING() { return _C_VAL[8]; }
            /** Id: 9 */
            static get KAMERANAN() { return _C_VAL[9]; }
            /** Id: 10 */
            static get KAMERTAAN() { return _C_VAL[10]; }
            /** Id: 11 */
            static get KASOBAGIAN() { return _C_VAL[11]; }
            /** Id: 12 */
            static get KINASIHAN_AMERTA() { return _C_VAL[12]; }
            /** Id: 13 */
            static get KINASIHAN_JANA() { return _C_VAL[13]; }
            /** Id: 14 */
            static get LANGGENG_KAYOHANAAN() { return _C_VAL[14]; }
            /** Id: 15 */
            static get LUWIH_BAGIA() { return _C_VAL[15]; }
            /** Id: 16 */
            static get MANGGIH_BAGIA() { return _C_VAL[16]; }
            /** Id: 17 */
            static get MANGGIH_SUKA() { return _C_VAL[17]; }
            /** Id: 18 */
            static get PATINING_AMERTA() { return _C_VAL[18]; }
            /** Id: 19 */
            static get RAHAYU() { return _C_VAL[19]; }
            /** Id: 20 */
            static get SIDHA_KASOBAGIAN() { return _C_VAL[20]; }
            /** Id: 21 */
            static get SUBAGIA() { return _C_VAL[21]; }
            /** Id: 22 */
            static get SUKA_KAPANGGIH() { return _C_VAL[22]; }
            /** Id: 23 */
            static get SUKA_PINANGGIH() { return _C_VAL[23]; }
            /** Id: 24 */
            static get SUKA_RAHAYU() { return _C_VAL[24]; }
            /** Id: 25 */
            static get TININGGALING_SUKA() { return _C_VAL[25]; }
            /** Id: 26 */
            static get WERDHI_PUTRA() { return _C_VAL[26]; }
            /** Id: 27 */
            static get WERDHI_SARWA_MULE() { return _C_VAL[27]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new EkaJalaRsi(0, "Bagna Mapasah"),
            new EkaJalaRsi(1, "Bahu Putra"),
            new EkaJalaRsi(2, "Bahu Astawa"),
            new EkaJalaRsi(3, "Buat Kingking"),
            new EkaJalaRsi(4, "Buat Lara"),
            new EkaJalaRsi(5, "Buat Merang"),
            new EkaJalaRsi(6, "Buat Sebet"),
            new EkaJalaRsi(7, "Buat Suka"),
            new EkaJalaRsi(8, "Dahat Kingking"),
            new EkaJalaRsi(9, "Kameranan"),
            new EkaJalaRsi(10, "Kamertaan"),
            new EkaJalaRsi(11, "Kasobagian"),
            new EkaJalaRsi(12, "Kinasihan Amerta"),
            new EkaJalaRsi(13, "Kinasihan Jana"),
            new EkaJalaRsi(14, "Langgeng Kayohanaan"),
            new EkaJalaRsi(15, "Luwih Bagia"),
            new EkaJalaRsi(16, "Manggih Bagia"),
            new EkaJalaRsi(17, "Manggih Suka"),
            new EkaJalaRsi(18, "Patining Amerta"),
            new EkaJalaRsi(19, "Rahayu"),
            new EkaJalaRsi(20, "Sidha Kasobagian"),
            new EkaJalaRsi(21, "Subagia"),
            new EkaJalaRsi(22, "Suka Kapanggih"),
            new EkaJalaRsi(23, "Suka Pinanggih"),
            new EkaJalaRsi(24, "Suka Rahayu"),
            new EkaJalaRsi(25, "Tininggaling Suka"),
            new EkaJalaRsi(26, "Werdhi Putra"),
            new EkaJalaRsi(27, "Werdhi Sarwa Mule"),
        ];
        Object.freeze(_C_VAL);
        return EkaJalaRsi;
    })();

    // ---- PratithiSamutPada ----
    const PratithiSamutPada = (function () {
        /**
         * Enum that represent PratithiSamutPada in Balinese Saka Calendar. The details of PratithiSamutPada
         * available at: <u>Ardhana, I.B.S. (2005). "Pokok-Pokok Wariga".
         * Surabaya : Paramita.</u>
         */
        class PratithiSamutPada {
            /** Return the list of PratithiSamutPada */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get TRESNA() { return _C_VAL[0]; }
            /** Id: 1 */
            static get UPADANA() { return _C_VAL[1]; }
            /** Id: 2 */
            static get BHAWA() { return _C_VAL[2]; }
            /** Id: 3 */
            static get JATI() { return _C_VAL[3]; }
            /** Id: 4 */
            static get JARAMARANA() { return _C_VAL[4]; }
            /** Id: 5 */
            static get AWIDYA() { return _C_VAL[5]; }
            /** Id: 6 */
            static get SASKARA() { return _C_VAL[6]; }
            /** Id: 7 */
            static get WIDNYANA() { return _C_VAL[7]; }
            /** Id: 8 */
            static get NAMARUPA() { return _C_VAL[8]; }
            /** Id: 9 */
            static get SADAYATANA() { return _C_VAL[9]; }
            /** Id: 10 */
            static get SEPARSA() { return _C_VAL[10]; }
            /** Id: 11 */
            static get WEDANA() { return _C_VAL[11]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new PratithiSamutPada(0, "Tresna"),
            new PratithiSamutPada(1, "Upadana"),
            new PratithiSamutPada(2, "Bhawa"),
            new PratithiSamutPada(3, "Jati"),
            new PratithiSamutPada(4, "Jaramarana"),
            new PratithiSamutPada(5, "Awidya"),
            new PratithiSamutPada(6, "Saskara"),
            new PratithiSamutPada(7, "Widnyana"),
            new PratithiSamutPada(8, "Namarupa"),
            new PratithiSamutPada(9, "Sadayatana"),
            new PratithiSamutPada(10, "Separsa"),
            new PratithiSamutPada(11, "Wedana"),
        ];
        Object.freeze(_C_VAL);
        return PratithiSamutPada;
    })();

    // ---- Rahinan ----
    const Rahinan = (function () {
        /**
         * Enum that represent Rahinan in Balinese Saka Calendar. The details of Rahinan
         * available at: <u>Ardhana, I.B.S. (2005). "Pokok-Pokok Wariga".
         * Surabaya : Paramita.</u>
         */
        class Rahinan {
            /** Return the list of Rahinan */
            static get values() { return _C_VAL; }
            /** Id: 0 */
            static get SOMA_RIBEK() { return _C_VAL[0]; }
            /** Id: 1 */
            static get SABUH_EMAS() { return _C_VAL[1]; }
            /** Id: 2 */
            static get PAGER_WESI() { return _C_VAL[2]; }
            /** Id: 3 */
            static get TUMPEK_LANDEP() { return _C_VAL[3]; }
            /** Id: 4 */
            static get TUMPEK_UDUH() { return _C_VAL[4]; }
            /** Id: 5 */
            static get SUGIHAN_JAWA() { return _C_VAL[5]; }
            /** Id: 6 */
            static get SUGIHAN_BALI() { return _C_VAL[6]; }
            /** Id: 7 */
            static get PENYEKEBAN_GALUNGAN() { return _C_VAL[7]; }
            /** Id: 8 */
            static get PENYAJAN_GALUNGAN() { return _C_VAL[8]; }
            /** Id: 9 */
            static get PENAMPAHAN_GALUNGAN() { return _C_VAL[9]; }
            /** Id: 10 */
            static get GALUNGAN() { return _C_VAL[10]; }
            /** Id: 11 */
            static get MANIS_GALUNGAN() { return _C_VAL[11]; }
            /** Id: 12 */
            static get PEMARIDAN_GURU() { return _C_VAL[12]; }
            /** Id: 13 */
            static get ULIHAN() { return _C_VAL[13]; }
            /** Id: 14 */
            static get PEMACEKAN_AGUNG() { return _C_VAL[14]; }
            /** Id: 15 */
            static get PENAMPAHAN_KUNINGAN() { return _C_VAL[15]; }
            /** Id: 16 */
            static get KUNINGAN() { return _C_VAL[16]; }
            /** Id: 17 */
            static get PEGAT_UWAKAN() { return _C_VAL[17]; }
            /** Id: 18 */
            static get TUMPEK_KANDANG() { return _C_VAL[18]; }
            /** Id: 19 */
            static get TUMPEK_WAYANG() { return _C_VAL[19]; }
            /** Id: 20 */
            static get SARASWATI() { return _C_VAL[20]; }
            /** Id: 21 */
            static get BANYU_PINARUH() { return _C_VAL[21]; }
            /** Id: 22 */
            static get SIWA_RATRI() { return _C_VAL[22]; }
            /** Id: 23 */
            static get TAWUR_AGUNG_KASANGA() { return _C_VAL[23]; }
            /** Id: 24 */
            static get NYEPI() { return _C_VAL[24]; }
            /** Id: 25 */
            static get NGEMBAK_GENI() { return _C_VAL[25]; }
            /** Id: 26 */
            static get BUDA_CEMENG() { return _C_VAL[26]; }
            /** Id: 27 */
            static get ANGGARA_KASIH() { return _C_VAL[27]; }
            /** Id: 28 */
            static get KAJENG_KLIWON() { return _C_VAL[28]; }
            /** Id: 29 */
            static get PURNAMA() { return _C_VAL[29]; }
            /** Id: 30 */
            static get TILEM() { return _C_VAL[30]; }
            constructor(id, name) {
                this.id = id;
                this.name = name;
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Rahinan(0, "Soma Ribek"),
            new Rahinan(1, "Sabuh Emas"),
            new Rahinan(2, "Pager Wesi"),
            new Rahinan(3, "Tumpek Landep"),
            new Rahinan(4, "Tumpek Uduh"),
            new Rahinan(5, "Sugihan Jawa"),
            new Rahinan(6, "Sugihan Bali"),
            new Rahinan(7, "Penyekeban Galungan"),
            new Rahinan(8, "Penyajan Galungan"),
            new Rahinan(9, "Penampahan Galungan"),
            new Rahinan(10, "Galungan"),
            new Rahinan(11, "Manis Galungan"),
            new Rahinan(12, "Pemaridan Guru"),
            new Rahinan(13, "Ulihan"),
            new Rahinan(14, "Pemacekan Agung"),
            new Rahinan(15, "Penampahan Kuningan"),
            new Rahinan(16, "Kuningan"),
            new Rahinan(17, "Pegat Uwakan"),
            new Rahinan(18, "Tumpek Kandang"),
            new Rahinan(19, "Tumpek Wayang"),
            new Rahinan(20, "Saraswati"),
            new Rahinan(21, "Banyu Pinaruh"),
            new Rahinan(22, "Siwa Ratri"),
            new Rahinan(23, "Tawur Agung Kasanga"),
            new Rahinan(24, "Nyepi"),
            new Rahinan(25, "Ngembak Geni"),
            new Rahinan(26, "Buda Cemeng"),
            new Rahinan(27, "Anggara Kasih"),
            new Rahinan(28, "Kajeng Kliwon"),
            new Rahinan(29, "Purnama"),
            new Rahinan(30, "Tilem"),
        ];
        Object.freeze(_C_VAL);
        return Rahinan;
    })();

    // ---- Pivot ----
    const Pivot = (function () {
        /** @hidden */
        class Pivot {
            static get PIVOT_1971() { return _C_VAL[0]; }
            static get PIVOT_2000() { return _C_VAL[1]; }
            constructor(year, month, dayOfMonth, pawukonDay, sasihDay, ngunaRatriDay, saka, sasih, isNampihSasih) {
                this.pawukonDay = pawukonDay;
                this.sasihDay = sasihDay;
                this.ngunaRatriDay = ngunaRatriDay;
                this.saka = saka;
                this.sasih = sasih;
                this.isNampihSasih = isNampihSasih;
                this.date = new Date(year, month, dayOfMonth);
                Object.freeze(this.date);
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_VAL = [
            new Pivot(1971, 0, 27, 3, 0, 0, 1892, Sasih.KAPITU, false),
            new Pivot(2000, 0, 18, 86, 12, 0, 1921, Sasih.KAPITU, false),
        ];
        Object.freeze(_C_VAL);
        return Pivot;
    })();

    // ---- Filter ----
    const Filter = (function () {
        /**
         * Filter class to use by static method inside BalineseDateUtil.
         */
        class Filter {
            constructor() {
                this.ekaWara = undefined;
                this.dwiWara = undefined;
                this.triWara = undefined;
                this.caturWara = undefined;
                this.pancaWara = undefined;
                this.sadWara = undefined;
                this.saptaWara = undefined;
                this.astaWara = undefined;
                this.sangaWara = undefined;
                this.dasaWara = undefined;
                this.ingkel = undefined;
                this.jejepan = undefined;
                this.lintang = undefined;
                this.pancaSuda = undefined;
                this.pararasan = undefined;
                this.watekAlit = undefined;
                this.watekMadya = undefined;
                this.rakam = undefined;
                this.ekaJalaRsi = undefined;
                this.wuku = undefined;
                this.sasih = undefined;
                this.sasihDayInfo = undefined;
                this.sasihDay = undefined;
                this.saka = undefined;
                this.pratithiSamutPada = undefined;
                Object.seal(this);
            }
        }
        return Filter;
    })();

    // ---- BalineseDate ----
    const BalineseDate = (function () {
        /**
         * BalineseDate provide the implementation of Balinese Saka Calendar.
         * <p>
         * BalineseDate is designed to be <u>immutable</u>.
         * BalineseDate have several balinese calendar features like:
         * <ul>
         * <li><a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/kalender-pawukon.htm'>Pawukon</a></li>
         * <li><a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/pawewaran.htm'>Pawewaran</a></li>
         * <li><a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/paringkelan.htm'>Paringkelan</a></li>
         * <li>Eka Jala Rsi</li>
         * <li>Pratithi Samut Pada</li>
         * <li>Dewasa</li>
         * <li>Sasih</li>
         * <li><a target='_blank' href=
         * 'http://www.babadbali.com/pewarigaan/kalender-saka.htm'>Saka</a></li>
         * </ul>
         * <p>
         * <b>References</b> used by BalineseDate:
         * <ul>
         * <li><a target='_blank' href='http://www.babadbali.com/'>Babadbali.com
         * (Yayasan Bali Galang).</a></li>
         * <li>Ardhana, I.B.S. (2005). "Pokok-Pokok Wariga". Surabaya : Paramita.</li>
         * <li>Pendit, Nyoman. (2001). "Nyepi: kebangkitan, toleransi, dan kerukunan".
         * Jakarta : Gramedia.</li>
         * </ul>
         *
         * @author Ida Bagus Putu Peradnya Dinata
         */
        class BalineseDate {
            constructor(date = new Date()) {
                this.date = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                Object.freeze(this.date);
                const pivot = _F_BEST_PIVOT(this.date);
                const pawukonDay = _F_PAWUKON_DAY(pivot, this.date);
                this.wuku = Wuku.values[Math.floor(pawukonDay / 7)];
                this.triWara = TriWara.values[pawukonDay % 3];
                this.pancaWara = PancaWara.values[pawukonDay % 5];
                this.sadWara = SadWara.values[pawukonDay % 6];
                this.saptaWara = SaptaWara.values[pawukonDay % 7];
                this.jejepan = Jejepan.values[pawukonDay % 6];
                this.lintang = Lintang.values[pawukonDay % 35];
                this.pancaSuda = PancaSuda.values[(this.saptaWara.kertaAji + this.pancaWara.urip) % 7];
                this.rakam = Rakam.values[(this.saptaWara.kupih + this.pancaWara.kupih) % 6];
                this.ekaJalaRsi = EkaJalaRsi.values[_C_EJR_MAP[pawukonDay]];
                this.ingkel = Ingkel.values[this.wuku.id % 6];
                const urip = this.pancaWara.urip + this.saptaWara.urip;
                this.ekaWara = EkaWara.values[urip % 2];
                this.dwiWara = DwiWara.values[urip % 2];
                this.dasaWara = DasaWara.values[urip % 10];
                this.watekAlit = WatekAlit.values[urip % 4];
                this.watekMadya = WatekMadya.values[urip % 5];
                this.pararasan = Pararasan.values[urip % 10];
                this.caturWara = _F_CALC_CATURWARA(pawukonDay);
                this.astaWara = _F_CALC_ASTAWARA(pawukonDay);
                this.sangaWara = _F_CALC_SANGAWARA(pawukonDay);
                const resSasih = _F_CALC_SASIH_INFO(pivot, this.date);
                const resSasihDay = _F_CALC_SASIH_DAY(pivot, this.date);
                this.saka = resSasih[0];
                this.sasih = _F_CALC_SASIH(resSasih);
                this.sasihDayInfo = _F_CALC_SASIH_DAY_INFO(resSasihDay, this.sasih, this.saka);
                if (resSasihDay[2] === 1) {
                    this.sasihDay = [resSasihDay[0], ((resSasihDay[0] === 15) ? 1 : resSasihDay[0] + 1)];
                }
                else {
                    this.sasihDay = [resSasihDay[0]];
                }
                Object.freeze(this.sasihDay);
                this.pratithiSamutPada = _F_CALC_PRATITHI_S_P(this.sasihDay, this.sasihDayInfo, this.sasih, this.date);
                Object.freeze(this);
            }
        }
        /** @hidden */
        const _C_DAY_PAWUKON = 210;
        /** @hidden */
        const _C_DAY_NGUNARATRI = 63;
        /** @hidden */
        const _C_PANGALANTAKA_PAING = new Date(2000, 0, 6);
        Object.freeze(_C_PANGALANTAKA_PAING);
        /** @hidden */
        const _C_SK_START = new Date(1993, 0, 24);
        Object.freeze(_C_SK_START);
        /** @hidden */
        const _C_SK_END = new Date(2003, 0, 3);
        Object.freeze(_C_SK_END);
        /** @hidden */
        const _C_EJR_MAP = Object.freeze([23, 7, 17, 7, 23, 23, 17, 9, 7, 13, 26, 24, 23, 20, 13, 7, 13, 25, 19, 6, 2,
            14, 26, 17, 20, 25, 22, 0, 10, 6, 15, 23, 7, 17, 23, 17, 25, 5, 23, 2, 2, 2, 12, 12, 5, 14, 12, 26, 26, 1,
            23, 23, 15, 25, 15, 6, 9, 25, 18, 25, 11, 15, 21, 25, 25, 12, 0, 17, 13, 0, 15, 23, 12, 7, 16, 25, 18, 24,
            12, 12, 6, 7, 6, 26, 7, 6, 12, 7, 25, 2, 12, 25, 25, 14, 15, 26, 7, 12, 20, 7, 6, 25, 25, 6, 13, 25, 17, 13,
            23, 6, 26, 20, 25, 25, 23, 7, 18, 18, 17, 7, 17, 7, 5, 26, 17, 6, 9, 12, 12, 13, 25, 18, 18, 6, 2, 25, 25,
            2, 25, 17, 20, 14, 27, 23, 17, 8, 25, 17, 6, 17, 7, 3, 15, 18, 25, 2, 7, 13, 25, 20, 7, 15, 15, 23, 7, 8,
            24, 2, 12, 9, 24, 24, 17, 24, 20, 7, 12, 12, 14, 18, 25, 20, 5, 18, 5, 20, 26, 12, 23, 18, 17, 17, 25, 15,
            2, 24, 4, 2, 23, 25, 18, 25, 20, 14, 4, 2, 25, 7, 25, 17]);
        /** @hidden */
        const _F_MOD = (a, b) => ((a % b) + b) % b;
        /** @hidden */
        const _F_DELTA_D = (a, b) => dateDiff(b, a);
        /** @hidden */
        const _F_BEST_PIVOT = (date) => {
            return dateCompare(date, _C_PANGALANTAKA_PAING) < 0 ? Pivot.PIVOT_1971 : Pivot.PIVOT_2000;
        };
        /** @hidden */
        const _F_PAWUKON_DAY = (pivot, date) => {
            return _F_MOD(pivot.pawukonDay + _F_DELTA_D(pivot.date, date), _C_DAY_PAWUKON);
        };
        /** @hidden */
        const _F_CALC_CATURWARA = (pawukonDay) => {
            if (pawukonDay < 71) {
                return CaturWara.values[pawukonDay % 4];
            }
            else if (pawukonDay > 72) {
                return CaturWara.values[(pawukonDay - 2) % 4];
            }
            else {
                return CaturWara.JAYA;
            }
        };
        /** @hidden */
        const _F_CALC_ASTAWARA = (pawukonDay) => {
            if (pawukonDay < 71) {
                return AstaWara.values[pawukonDay % 8];
            }
            else if (pawukonDay > 72) {
                return AstaWara.values[(pawukonDay - 2) % 8];
            }
            else {
                return AstaWara.KALA;
            }
        };
        /** @hidden */
        const _F_CALC_SANGAWARA = (pawukonDay) => {
            if (pawukonDay > 3) {
                return SangaWara.values[(pawukonDay - 3) % 9];
            }
            else {
                return SangaWara.DANGU;
            }
        };
        /** @hidden */
        const _F_CALC_SASIH_INFO = (pivot, date) => {
            const res = new Array(3);
            const ptime = pivot.date;
            const dayDiff = _F_DELTA_D(ptime, date);
            const daySkip = Math.ceil(dayDiff / _C_DAY_NGUNARATRI);
            const dayTotal = pivot.sasihDay + dayDiff + daySkip;
            const pivotOffset = (pivot.sasihDay === 0 && pivot.ngunaRatriDay === 0) ? 0 : 1;
            let totalSasih = Math.ceil(dayTotal / 30) - pivotOffset;
            let currentSasih = pivot.sasih.id;
            let currentSaka = pivot.saka - (currentSasih === Sasih.KADASA.id ? 1 : 0);
            let nampihCount = pivot.isNampihSasih ? 1 : 0;
            let inSK = false;
            if (dateCompare(ptime, _C_SK_START) >= 0 && dateCompare(ptime, _C_SK_END) < 0) {
                inSK = true;
            }
            while (totalSasih !== 0) {
                if (dayDiff >= 0) {
                    if (nampihCount === 0 || nampihCount === 2) {
                        nampihCount = 0;
                        currentSasih = _F_MOD(currentSasih + 1, 12);
                    }
                    totalSasih = totalSasih - 1;
                    if (currentSasih === Sasih.KADASA.id && nampihCount === 0) {
                        currentSaka = currentSaka + 1;
                    }
                    if (currentSasih === Sasih.KAWOLU.id && currentSaka === 1914) {
                        inSK = true;
                    }
                    else if (currentSasih === Sasih.KAWOLU.id && currentSaka === 1924) {
                        inSK = false;
                    }
                }
                else if (dayDiff < 0) {
                    if (nampihCount === 0 || nampihCount === 2) {
                        nampihCount = 0;
                        currentSasih = _F_MOD(currentSasih - 1, 12);
                    }
                    totalSasih = totalSasih + 1;
                    if (currentSasih === Sasih.KASANGA.id && nampihCount === 0) {
                        currentSaka = currentSaka - 1;
                    }
                    if (currentSasih === Sasih.KAPITU.id && currentSaka === 1914) {
                        inSK = false;
                    }
                    else if (currentSasih === Sasih.KAPITU.id && currentSaka === 1924) {
                        inSK = true;
                    }
                }
                switch (currentSaka % 19) {
                    case 0:
                    case 6:
                    case 11:
                        if (currentSasih === Sasih.DESTHA.id && !inSK) {
                            if (currentSaka !== 1925) {
                                nampihCount++;
                            }
                        }
                        break;
                    case 3:
                    case 8:
                    case 14:
                    case 16:
                        if (currentSasih === Sasih.SADHA.id && !inSK) {
                            nampihCount++;
                        }
                        break;
                    case 2:
                    case 10:
                        if (currentSasih === Sasih.DESTHA.id && inSK) {
                            nampihCount++;
                        }
                        break;
                    case 4:
                        if (currentSasih === Sasih.KATIGA.id && inSK) {
                            nampihCount++;
                        }
                        break;
                    case 7:
                        if (currentSasih === Sasih.KASA.id && inSK) {
                            nampihCount++;
                        }
                        break;
                    case 13:
                        if (currentSasih === Sasih.KADASA.id && inSK) {
                            nampihCount++;
                        }
                        break;
                    case 15:
                        if (currentSasih === Sasih.KARO.id && inSK) {
                            nampihCount++;
                        }
                        break;
                    case 18:
                        if (currentSasih === Sasih.SADHA.id && inSK) {
                            nampihCount++;
                        }
                        break;
                    default:
                        break;
                }
            }
            res[0] = currentSaka;
            res[1] = currentSasih;
            if (dayTotal >= 0) {
                res[2] = nampihCount === 2 ? 1 : 0;
            }
            else {
                res[2] = nampihCount === 1 ? 1 : 0;
            }
            return res;
        };
        /** @hidden */
        const _F_CALC_SASIH_DAY = (pivot, date) => {
            const res = new Array(3);
            const ptime = pivot.date;
            const dayDiff = _F_DELTA_D(ptime, date);
            const daySkip = Math.ceil(dayDiff / _C_DAY_NGUNARATRI);
            const dayTotal = pivot.sasihDay + dayDiff + daySkip;
            res[0] = _F_MOD(dayTotal, 30);
            res[1] = (res[0] === 0 || res[0] > 15) ? 1 : 0;
            res[2] = (_F_MOD(dayDiff, _C_DAY_NGUNARATRI) === 0) ? 1 : 0;
            res[0] = _F_MOD(res[0], 15);
            res[0] = (res[0] === 0) ? 15 : res[0];
            return res;
        };
        /** @hidden */
        const _F_CALC_SASIH = (resSasih) => {
            const saka = resSasih[0];
            const sasih = resSasih[1];
            let res = Sasih.values[sasih];
            if (resSasih[2] === 1) {
                if (res === Sasih.DESTHA) {
                    res = (saka < 1914) ? Sasih.MALA_DESTHA : Sasih.NAMPIH_DESTHA;
                }
                else if (res === Sasih.KATIGA) {
                    res = Sasih.NAMPIH_KATIGA;
                }
                else if (res === Sasih.KASA) {
                    res = Sasih.NAMPIH_KASA;
                }
                else if (res === Sasih.KADASA) {
                    res = Sasih.NAMPIH_KADASA;
                }
                else if (res === Sasih.KARO) {
                    res = Sasih.NAMPIH_KARO;
                }
                else if (res === Sasih.SADHA) {
                    res = (saka < 1914) ? Sasih.MALA_SADHA : Sasih.NAMPIH_SADHA;
                }
            }
            return res;
        };
        /** @hidden */
        const _F_CALC_SASIH_DAY_INFO = (resSasihDay, sasih, saka) => {
            const date = resSasihDay[0];
            const isPangelong = resSasihDay[1] === 1;
            const isNgunaRatri = resSasihDay[2] === 1;
            if (isPangelong) {
                if (date === 15 || (date === 14 && isNgunaRatri)) {
                    return SasihDayInfo.TILEM;
                }
                else if (date === 14 && sasih === Sasih.KAPITU && saka === 1921) {
                    return SasihDayInfo.TILEM;
                }
                else {
                    return SasihDayInfo.PANGELONG;
                }
            }
            else {
                if (date === 15 || (date === 14 && isNgunaRatri)) {
                    return SasihDayInfo.PURNAMA;
                }
                else {
                    return SasihDayInfo.PENANGGAL;
                }
            }
        };
        /** @hidden */
        const _F_CALC_PRATITHI_S_P = (sasihDay, sasihDayInfo, sasih, date) => {
            let move = 0;
            const isNG = sasihDay.length > 1;
            const day = isNG ? sasihDay[1] : sasihDay[0];
            if (sasihDayInfo.reference === SasihDayInfo.PENANGGAL) {
                if (day === 1 && isNG) {
                    move = 0;
                }
                else {
                    if (day >= 1 && day <= 8) {
                        move = day - 1;
                    }
                    else if (day >= 9 && day <= 13) {
                        move = day - 2;
                    }
                    else if (day === 14) {
                        move = 11;
                    }
                    else if (day === 15) {
                        move = 0;
                    }
                }
            }
            else {
                if (day === 1 && isNG) {
                    const temp = dateAdd(date, 1);
                    const nextDay = new BalineseDate(temp);
                    if (nextDay.sasih.reference !== sasih.reference) {
                        move = -1;
                    }
                }
                else {
                    move = (day >= 13) ? day - 11 : day - 1;
                }
            }
            const start = PratithiSamutPada.values[sasih.reference.id];
            const newID = _F_MOD(start.id - move, 12);
            return PratithiSamutPada.values[newID];
        };
        return BalineseDate;
    })();

    // ---- BalineseDateUtil ----
    const BalineseDateUtil = (function () {
        /**
         * Utility class to support BalineseDate.
         */
        class BalineseDateUtil {
            /**
             * Returns the list of BalineseDate that match with selected filter, Start Date
             * (inclusive), and End Date (inclusive).
             * <p>
             * <b>Note:</b> This static method is <u>not thread-safe</u>.
             *
             * @param start  the Start Date of the search. Undefined is not allowed.
             * @param end    the End Date of the search. Undefined is not allowed.
             * @param filter the Filter to be match. Undefined for unfiltered result.
             *
             * @return the list of BalineseDate that match with selected filter, Start Date,
             *         and End Date
             */
            static filterByDateRange(start, end, filter) {
                const result = [];
                let now = dateAdd(start, 0);
                for (; dateDiff(end, now) >= 0; now = dateAdd(now, 1)) {
                    const x = new BalineseDate(now);
                    if (this.filterByItem(x, filter)) {
                        result.push(x);
                    }
                }
                return result;
            }
            /**
             * Returns the list of BalineseDate that match with selected filter.
             * <p>
             * <b>Note:</b> This static method is <u>not thread-safe</u>.
             *
             * @param list   the list of BalineseDate to be search. Undefined is not allowed.
             * @param filter the Filter to be match. Undefined for unfiltered result.
             *
             * @return the list of BalineseDate that match with selected filter
             */
            static filterByList(list, filter) {
                const result = [];
                for (const item of list) {
                    if (this.filterByItem(item, filter)) {
                        result.push(item);
                    }
                }
                return result;
            }
            /**
             * Returns the BalineseDate item that match with selected filter.
             * <p>
             * <b>Note:</b> This static method is <u>not thread-safe</u>.
             *
             * @param item   the BalineseDate to be search. Undefined is not allowed.
             * @param filter the Filter to be match. Undefined for unfiltered result.
             *
             * @return the boolean if item match with selected filter.
             */
            static filterByItem(item, filter) {
                if (filter !== undefined) {
                    if (!_F_CHECK(filter.wuku, item.wuku)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.ekaWara, item.ekaWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.dwiWara, item.dwiWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.triWara, item.triWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.caturWara, item.caturWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.pancaWara, item.pancaWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.sadWara, item.sadWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.saptaWara, item.saptaWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.astaWara, item.astaWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.sangaWara, item.sangaWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.dasaWara, item.dasaWara)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.ingkel, item.ingkel)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.jejepan, item.jejepan)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.watekAlit, item.watekAlit)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.watekMadya, item.watekMadya)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.lintang, item.lintang)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.pancaSuda, item.pancaSuda)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.pararasan, item.pararasan)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.rakam, item.rakam)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.ekaJalaRsi, item.ekaJalaRsi)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.saka, item.saka)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.sasih, item.sasih)) {
                        return false;
                    }
                    if (!_F_CHECK(filter.pratithiSamutPada, item.pratithiSamutPada)) {
                        return false;
                    }
                    if (!_F_CHECK_SASIH_D(filter.sasihDay, item.sasihDay)) {
                        return false;
                    }
                    if (!_F_CHECK_SASIH_D_I(filter.sasihDayInfo, item.sasihDayInfo)) {
                        return false;
                    }
                }
                return true;
            }
            /**
             * Returns the list of rahinan for given date.
             *
             * @param date the BalineseDate that want to check.
             *
             * @return the list of rahinan for given date.
             */
            static getRahinan(date) {
                return _F_CALC_RAHINAN(date);
            }
        }
        /** @hidden */
        const _F_ARRAY_CHECK = (a, b) => {
            if (a.length === b.length) {
                for (let i = 0; i < a.length; i++) {
                    if (a[i] !== b[i]) {
                        return false;
                    }
                }
                return true;
            }
            return false;
        };
        /** @hidden */
        const _F_CHECK = (expectation, reality) => {
            return (expectation !== undefined) ? (expectation === reality) : true;
        };
        /** @hidden */
        const _F_CHECK_SASIH_D = (expectation, reality) => {
            if (expectation !== undefined) {
                switch (expectation.length) {
                    case 1:
                        if (reality.length === 1) {
                            return (expectation[0] === reality[0]);
                        }
                        else if (reality.length === 2) {
                            return (expectation[0] === reality[0]) || (expectation[0] === reality[1]);
                        }
                        return false;
                    case 2:
                        return (reality.length === 2) ? _F_ARRAY_CHECK(expectation, reality) : false;
                    default:
                        return false;
                }
            }
            return true;
        };
        /** @hidden */
        const _F_CHECK_SASIH_D_I = (expectation, reality) => {
            if (expectation !== undefined) {
                if (expectation === SasihDayInfo.PURNAMA || expectation === SasihDayInfo.TILEM) {
                    return expectation === reality;
                }
                else {
                    return expectation === reality.reference;
                }
            }
            return true;
        };
        /** @hidden */
        const _F_CALC_RAHINAN = (date) => {
            const arr = new Array();
            if (date !== undefined) {
                if (date.triWara === TriWara.KAJENG && date.pancaWara === PancaWara.KLIWON) {
                    arr.push(Rahinan.KAJENG_KLIWON);
                }
                if (date.saptaWara === SaptaWara.ANGGARA && date.pancaWara === PancaWara.KLIWON) {
                    arr.push(Rahinan.ANGGARA_KASIH);
                }
                else if (date.saptaWara === SaptaWara.BUDA && date.pancaWara === PancaWara.WAGE) {
                    arr.push(Rahinan.BUDA_CEMENG);
                }
                if (date.wuku === Wuku.SINTA) {
                    if (date.saptaWara === SaptaWara.REDITE) {
                        arr.push(Rahinan.BANYU_PINARUH);
                    }
                    else if (date.saptaWara === SaptaWara.SOMA) {
                        arr.push(Rahinan.SOMA_RIBEK);
                    }
                    else if (date.saptaWara === SaptaWara.ANGGARA) {
                        arr.push(Rahinan.SABUH_EMAS);
                    }
                    else if (date.saptaWara === SaptaWara.BUDA) {
                        arr.push(Rahinan.PAGER_WESI);
                    }
                }
                else if (date.wuku === Wuku.LANDEP) {
                    if (date.saptaWara === SaptaWara.SANISCARA) {
                        arr.push(Rahinan.TUMPEK_LANDEP);
                    }
                }
                else if (date.wuku === Wuku.WARIGA) {
                    if (date.saptaWara === SaptaWara.SANISCARA) {
                        arr.push(Rahinan.TUMPEK_UDUH);
                    }
                }
                else if (date.wuku === Wuku.SUNGSANG) {
                    if (date.saptaWara === SaptaWara.WRASPATI) {
                        arr.push(Rahinan.SUGIHAN_JAWA);
                    }
                    else if (date.saptaWara === SaptaWara.SUKRA) {
                        arr.push(Rahinan.SUGIHAN_BALI);
                    }
                }
                else if (date.wuku === Wuku.DUNGULAN) {
                    if (date.saptaWara === SaptaWara.REDITE) {
                        arr.push(Rahinan.PENYEKEBAN_GALUNGAN);
                    }
                    else if (date.saptaWara === SaptaWara.SOMA) {
                        arr.push(Rahinan.PENYAJAN_GALUNGAN);
                    }
                    else if (date.saptaWara === SaptaWara.ANGGARA) {
                        arr.push(Rahinan.PENAMPAHAN_GALUNGAN);
                    }
                    else if (date.saptaWara === SaptaWara.BUDA) {
                        arr.push(Rahinan.GALUNGAN);
                    }
                    else if (date.saptaWara === SaptaWara.WRASPATI) {
                        arr.push(Rahinan.MANIS_GALUNGAN);
                    }
                    else if (date.saptaWara === SaptaWara.SANISCARA) {
                        arr.push(Rahinan.PEMARIDAN_GURU);
                    }
                }
                else if (date.wuku === Wuku.KUNINGAN) {
                    if (date.saptaWara === SaptaWara.REDITE) {
                        arr.push(Rahinan.ULIHAN);
                    }
                    else if (date.saptaWara === SaptaWara.SOMA) {
                        arr.push(Rahinan.PEMACEKAN_AGUNG);
                    }
                    else if (date.saptaWara === SaptaWara.SUKRA) {
                        arr.push(Rahinan.PENAMPAHAN_KUNINGAN);
                    }
                    else if (date.saptaWara === SaptaWara.SANISCARA) {
                        arr.push(Rahinan.KUNINGAN);
                    }
                }
                else if (date.wuku === Wuku.PAHANG) {
                    if (date.saptaWara === SaptaWara.BUDA) {
                        arr.push(Rahinan.PEGAT_UWAKAN);
                    }
                }
                else if (date.wuku === Wuku.UYE) {
                    if (date.saptaWara === SaptaWara.SANISCARA) {
                        arr.push(Rahinan.TUMPEK_KANDANG);
                    }
                }
                else if (date.wuku === Wuku.WAYANG) {
                    if (date.saptaWara === SaptaWara.SANISCARA) {
                        arr.push(Rahinan.TUMPEK_WAYANG);
                    }
                }
                else if (date.wuku === Wuku.WATUGUNUNG) {
                    if (date.saptaWara === SaptaWara.SANISCARA) {
                        arr.push(Rahinan.SARASWATI);
                    }
                }
                const temp = date.date;
                const n1Day = new BalineseDate(dateAdd(temp, 1));
                const b1Day = new BalineseDate(dateAdd(temp, -1));
                const b2Day = new BalineseDate(dateAdd(temp, -2));
                if (n1Day.sasih === Sasih.KAPITU && n1Day.sasihDayInfo === SasihDayInfo.TILEM) {
                    arr.push(Rahinan.SIWA_RATRI);
                }
                else if (date.saka < n1Day.saka) {
                    arr.push(Rahinan.TAWUR_AGUNG_KASANGA);
                }
                else if (b1Day.saka < date.saka) {
                    arr.push(Rahinan.NYEPI);
                }
                else if (b2Day.saka < date.saka && b1Day.saka === date.saka) {
                    arr.push(Rahinan.NGEMBAK_GENI);
                }
                if (date.sasihDayInfo === SasihDayInfo.PURNAMA) {
                    arr.push(Rahinan.PURNAMA);
                }
                else if (date.sasihDayInfo === SasihDayInfo.TILEM) {
                    arr.push(Rahinan.TILEM);
                }
            }
            Object.freeze(arr);
            return arr;
        };
        return BalineseDateUtil;
    })();

    // ---- Pembantu tambahan (bukan bagian dari pustaka asli) ----
    /**
     * Ringkasan teks sebuah tanggal Bali, mis.
     * "Sukra Pon Wuku Wariga, Penanggal 5, Sasih Kanem, Saka 1948".
     */
    function formatBalineseDate(bd) {
        if (!(bd instanceof BalineseDate)) { bd = new BalineseDate(bd); }
        const day = bd.sasihDay.join("/");
        const info = bd.sasihDayInfo;
        const dayText = (info === SasihDayInfo.PURNAMA || info === SasihDayInfo.TILEM)
            ? info.name
            : info.name + " " + day;
        return bd.saptaWara.name + " " + bd.pancaWara.name + " Wuku " + bd.wuku.name +
            ", " + dayText + ", Sasih " + bd.sasih.name + ", Saka " + bd.saka;
    }

    return Object.freeze({
        Sasih,
        SasihDayInfo,
        Wuku,
        EkaWara,
        DwiWara,
        TriWara,
        CaturWara,
        PancaWara,
        SadWara,
        SaptaWara,
        AstaWara,
        SangaWara,
        DasaWara,
        Ingkel,
        Jejepan,
        Lintang,
        PancaSuda,
        Pararasan,
        Rakam,
        WatekAlit,
        WatekMadya,
        EkaJalaRsi,
        PratithiSamutPada,
        Rahinan,
        Filter,
        BalineseDate,
        BalineseDateUtil,
        formatBalineseDate,
    });
});