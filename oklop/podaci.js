'use strict';
/* Brojke i karta. Balans se mijenja samo ovdje. */
const NASLOV = 'Oklop';

/* zaklon: koliko štete teren odbije pješadiji i topništvu (meko) ili tenku (oklop); minus znači da je tu ranjiviji
   zaklanja: visina kojom zaklanja pogled; oko: s koje visine gleda tko na njemu stoji */
const TERENI = {
  polje: { ime: 'Polje', zaklon: { meko: 0, oklop: 0 } },
  cesta: { ime: 'Cesta', zaklon: { meko: 0, oklop: 0 } },
  most: { ime: 'Most', zaklon: { meko: 0, oklop: 0 } },
  suma: { ime: 'Šuma', zaklon: { meko: 2, oklop: -2 }, zaklanja: 1 },
  brdo: { ime: 'Brdo', zaklon: { meko: 2, oklop: 1 }, zaklanja: 1, oko: 1 },
  grad: { ime: 'Grad', zaklon: { meko: 3, oklop: -3 }, zaklanja: 1 },
  rijeka: { ime: 'Rijeka', zaklon: { meko: -2, oklop: 0 } },
  jezevi: { ime: 'Ježevi', zaklon: { meko: 1, oklop: 0 } },
  aerodrom: { ime: 'Aerodrom', zaklon: { meko: 0, oklop: 0 } },
  planina: { ime: 'Planina', zaklon: { meko: 0, oklop: 0 }, zaklanja: 2 },
};

/* klasa: što je jedinica kao meta; napad: snaga protiv svake klase; domet: [najbliže, najdalje]
   neizravno: gađa i bez čiste linije, ali metu mora vidjeti netko s njegove strane; mirno: ne može gađati u potezu u kojem se kretao
   klasa zrak leti preko svega i troši zalihu (broj napada do slijetanja); koga nema u popisu napada, toga jedinica ne može gađati
   stiti: uzvraća svakom avionu u dometu koji napadne nekoga njegova
   cijena: koliko bodova kretanja (MP) stoji ulazak; teren kojeg nema na popisu je neprohodan */
const LET = Object.fromEntries(Object.keys(TERENI).map(t => [t, 1])), POPRAVAK = 5;      // POPRAVAK: HP po potezu na aerodromu
const VRSTE = {
  tenk: { ime: 'Tenk', klasa: 'oklop', hp: 20, napad: { meko: 9, oklop: 9 }, obrana: 4, domet: [1, 1], vid: 3, mp: 8,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 2, grad: 2, suma: 4, brdo: 4 } },
  pjesadija: { ime: 'Pješadija', klasa: 'meko', hp: 20, napad: { meko: 6, oklop: 6, zrak: 4 }, obrana: 2, domet: [1, 1], vid: 3, mp: 4,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 1, grad: 1, jezevi: 1, suma: 2, brdo: 2, rijeka: 4 } },
  topnistvo: { ime: 'Topništvo', klasa: 'meko', hp: 12, napad: { meko: 9, oklop: 7 }, obrana: 1, domet: [2, 3], neizravno: true, mirno: true, vid: 1, mp: 6,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 2, grad: 2, suma: 4, brdo: 4 } },
  protuzracna: { ime: 'Protuzračni top', klasa: 'meko', hp: 12, napad: { zrak: 10 }, obrana: 1, domet: [1, 2], stiti: true, vid: 2, mp: 6,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 2, grad: 2, suma: 4, brdo: 4 } },
  lovac: { ime: 'Lovac', klasa: 'zrak', hp: 14, napad: { meko: 4, oklop: 5, zrak: 8 }, obrana: 3, domet: [1, 1], zaliha: 3, vid: 4, mp: 12, cijena: LET },
  bombarder: { ime: 'Bombarder', klasa: 'zrak', hp: 14, napad: { meko: 8, oklop: 12 }, obrana: 2, domet: [1, 1], zaliha: 2, vid: 4, mp: 9, cijena: LET },
};

const ZNAKOVI = { '.': 'polje', c: 'cesta', m: 'most', s: 'suma', b: 'brdo', g: 'grad', v: 'rijeka', z: 'jezevi', p: 'planina', e: 'aerodrom' };
/* jedinice u malim kartama za testove; stoje na polju */
const JEDINICE_NA_KARTI = { T: ['tenk', 'mi'], P: ['pjesadija', 'mi'], A: ['topnistvo', 'mi'], X: ['tenk', 'oni'], Y: ['pjesadija', 'oni'], Z: ['topnistvo', 'oni'],
  O: ['protuzracna', 'mi'], L: ['lovac', 'mi'], B: ['bombarder', 'mi'], N: ['protuzracna', 'oni'], K: ['lovac', 'oni'], M: ['bombarder', 'oni'] };

/* jedinice: vrsta, strana, x, y, čuva li svoje mjesto */
const BITKA = {
  karta: [
    '..ss..v..bb...',
    '.sss..v...b.s.',
    'ccccgcmcccgccc',
    'c.b...v.s....c',
    'c.bb..v.ss.z.c',
    'c..s..vv..zz.c',
    'c.ss...v.....c',
    'gcccgccmccgccg',
    'e.s..s.v..s..e',
    '.ss..p.v.ss.p.',
    '..bb.p.v.p.bb.',
    '.sb....v....s.',
    '..s..s.v..ss..',
  ],
  jedinice: [
    ['tenk', 'mi', 2, 7], ['tenk', 'mi', 1, 2], ['pjesadija', 'mi', 3, 8], ['pjesadija', 'mi', 3, 6], ['pjesadija', 'mi', 2, 1], ['pjesadija', 'mi', 4, 7], ['topnistvo', 'mi', 1, 7],
    ['protuzracna', 'mi', 2, 6], ['lovac', 'mi', 1, 9], ['bombarder', 'mi', 0, 8],
    ['tenk', 'oni', 12, 7], ['tenk', 'oni', 12, 2, true], ['pjesadija', 'oni', 10, 7, true], ['pjesadija', 'oni', 10, 2, true], ['topnistvo', 'oni', 12, 6],
    ['protuzracna', 'oni', 11, 6, true], ['lovac', 'oni', 12, 9], ['bombarder', 'oni', 13, 8],
  ],
};
