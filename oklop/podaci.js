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
  tvornica: { ime: 'Tvornica', zaklon: { meko: 3, oklop: -3 }, zaklanja: 1 },
  aerodrom: { ime: 'Aerodrom', zaklon: { meko: 0, oklop: 0 } },
  rov: { ime: 'Rov', zaklon: { meko: 3, oklop: 0 } },
  zica: { ime: 'Bodljikava žica', zaklon: { meko: 0, oklop: 0 } },
  mine: { ime: 'Minsko polje', zaklon: { meko: 0, oklop: 0 } },
  uporiste: { ime: 'Uporište', zaklon: { meko: 3, oklop: 0 } },
  planina: { ime: 'Planina', zaklon: { meko: 0, oklop: 0 }, zaklanja: 2 },
};

/* zgrade koje se zauzimaju i njihov prihod po potezu; ponuda: što se u kojoj kupuje */
const PRIHOD = { grad: 10, tvornica: 10, aerodrom: 0, uporiste: 0 };
const PONUDA = { tvornica: ['pjesadija', 'protuzracna', 'topnistvo', 'tenk'], aerodrom: ['lovac', 'bombarder'] };

/* klasa: što je jedinica kao meta; napad: snaga protiv svake klase; domet: [najbliže, najdalje]
   neizravno: gađa i bez čiste linije, ali metu mora vidjeti netko s njegove strane; mirno: ne može gađati u potezu u kojem se kretao
   klasa zrak leti preko svega i troši zalihu (broj napada do slijetanja); koga nema u popisu napada, toga jedinica ne može gađati
   stiti: uzvraća svakom avionu u dometu koji napadne nekoga njegova
   cisti: vrsta zapreke koju ulaskom trajno ukloni (tenk žicu, pješadija mine)
   trosak: koliko novca stoji; zauzima: smije zauzeti zgradu
   cijena: koliko bodova kretanja (MP) stoji ulazak; teren kojeg nema na popisu je neprohodan */
const LET = Object.fromEntries(Object.keys(TERENI).map(t => [t, 1])), POPRAVAK = 5;      // POPRAVAK: HP po potezu na aerodromu
const VRSTE = {
  tenk: { ime: 'Tenk', trosak: 100, klasa: 'oklop', hp: 20, napad: { meko: 9, oklop: 9 }, obrana: 4, domet: [1, 1], cisti: 'zica', vid: 3, mp: 8,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 2, grad: 2, tvornica: 2, zica: 1, rov: 3, suma: 4, brdo: 4 } },
  mark4: { ime: 'Mark IV', klasa: 'oklop', hp: 20, napad: { meko: 9, oklop: 8 }, obrana: 4, domet: [1, 1], cisti: 'zica', vid: 2, mp: 4,
    cijena: { cesta: 1, most: 1, polje: 1, grad: 2, zica: 1, rov: 2, suma: 3, brdo: 3 } },
  a7v: { ime: 'A7V', klasa: 'oklop', hp: 24, napad: { meko: 9, oklop: 9 }, obrana: 5, domet: [1, 1], cisti: 'zica', vid: 2, mp: 4,
    cijena: { cesta: 1, most: 1, polje: 1, grad: 2, zica: 1, suma: 4, brdo: 3 } },
  pjesadija: { ime: 'Pješadija', trosak: 40, zauzima: true, cisti: 'mine', klasa: 'meko', hp: 20, napad: { meko: 6, oklop: 6, zrak: 4 }, obrana: 2, domet: [1, 1], vid: 3, mp: 4,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 1, grad: 1, tvornica: 1, jezevi: 1, rov: 1, mine: 4, suma: 2, brdo: 2, rijeka: 4 } },
  topnistvo: { ime: 'Topništvo', trosak: 70, klasa: 'meko', hp: 12, napad: { meko: 9, oklop: 7 }, obrana: 1, domet: [2, 3], neizravno: true, mirno: true, vid: 1, mp: 6,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 2, grad: 2, tvornica: 2, suma: 4, brdo: 4 } },
  protuzracna: { ime: 'PZO', trosak: 60, klasa: 'meko', hp: 12, napad: { zrak: 10 }, obrana: 1, domet: [1, 2], stiti: true, vid: 2, mp: 6,
    cijena: { cesta: 1, most: 1, aerodrom: 1, polje: 2, grad: 2, tvornica: 2, suma: 4, brdo: 4 } },
  lovac: { ime: 'Lovac', trosak: 100, klasa: 'zrak', hp: 14, napad: { meko: 4, oklop: 5, zrak: 8 }, obrana: 3, domet: [1, 1], zaliha: 3, vid: 4, mp: 12, cijena: LET },
  bombarder: { ime: 'Bombarder', trosak: 120, klasa: 'zrak', hp: 14, napad: { meko: 8, oklop: 12 }, obrana: 2, domet: [1, 1], zaliha: 2, vid: 4, mp: 9, cijena: LET },
};

/* vozila povijesnih bitaka; čega nema, isto je kao kod običnog tenka */
Object.assign(VRSTE, {
  matilda: { ...VRSTE.tenk, ime: 'Matilda', napad: { meko: 7, oklop: 8 }, obrana: 6, mp: 5 },
  panzer38: { ...VRSTE.tenk, ime: 'Panzer 38(t)', napad: { meko: 8, oklop: 7 }, obrana: 3 },
  panzer4: { ...VRSTE.tenk, ime: 'Panzer IV' },
  sherman: { ...VRSTE.tenk, ime: 'Sherman' },
  t34: { ...VRSTE.tenk, ime: 'T-34', mp: 9 },
  tigar: { ...VRSTE.tenk, ime: 'Tigar', hp: 24, napad: { meko: 9, oklop: 12 }, obrana: 6, mp: 5 },
  teski: { ...VRSTE.tenk, ime: 'Teški tenk', hp: 24, napad: { meko: 9, oklop: 11 }, obrana: 6, mp: 5 },
  flak88: { ...VRSTE.topnistvo, ime: 'Flak 88', napad: { meko: 5, oklop: 12, zrak: 10 }, domet: [1, 3], neizravno: false, stiti: true, vid: 3, mp: 4 },
  ptop: { ...VRSTE.topnistvo, ime: 'PT top', napad: { meko: 5, oklop: 11 }, domet: [1, 3], neizravno: false, vid: 3, mp: 4 },
});
for (const v of Object.values(VRSTE)) if (v.klasa !== 'zrak') v.cijena.uporiste = v.zauzima ? 1 : 2;

const ZNAKOVI = { '.': 'polje', c: 'cesta', m: 'most', s: 'suma', b: 'brdo', g: 'grad', v: 'rijeka', z: 'jezevi', p: 'planina', e: 'aerodrom', f: 'tvornica', r: 'rov', x: 'zica', n: 'mine', u: 'uporiste' };
/* jedinice u malim kartama za testove; stoje na polju */
const JEDINICE_NA_KARTI = { T: ['tenk', 'mi'], P: ['pjesadija', 'mi'], A: ['topnistvo', 'mi'], X: ['tenk', 'oni'], Y: ['pjesadija', 'oni'], Z: ['topnistvo', 'oni'],
  O: ['protuzracna', 'mi'], L: ['lovac', 'mi'], B: ['bombarder', 'mi'], N: ['protuzracna', 'oni'], K: ['lovac', 'oni'], M: ['bombarder', 'oni'] };

/* jedinice: vrsta, strana, x, y, čuva li svoje mjesto */
const BITKA = {
  karta: [
    '..ss..v.gbb...',
    '.sss..v...b.s.',
    'ccccgcmcccgccc',
    'c.b...v.s....c',
    'c.bb..v.ss.z.c',
    'f..s..vv..zz.f',
    'c.ss...v.....c',
    'gcccgccmccgccg',
    'e.s..s.v..s..e',
    '.ss..p.v.ss.p.',
    '..bb.p.v.p.bb.',
    '.sb..g.v....s.',
    '..s..s.v..ss..',
  ],
  /* čije je što na početku; ostalo je ničije */
  vlasnik: { mi: [[0, 7], [4, 7], [0, 5], [0, 8]], oni: [[13, 7], [10, 7], [10, 2], [13, 5], [13, 8]] },
  novac: { mi: 60, oni: 100 },
  jedinice: [
    ['tenk', 'mi', 2, 7], ['tenk', 'mi', 1, 2], ['pjesadija', 'mi', 3, 8], ['pjesadija', 'mi', 3, 6], ['pjesadija', 'mi', 2, 1], ['pjesadija', 'mi', 4, 7], ['topnistvo', 'mi', 1, 7],
    ['protuzracna', 'mi', 2, 6], ['lovac', 'mi', 1, 9], ['bombarder', 'mi', 0, 8],
    ['tenk', 'oni', 12, 7], ['tenk', 'oni', 12, 2], ['tenk', 'oni', 12, 5], ['pjesadija', 'oni', 9, 5], ['pjesadija', 'oni', 10, 7, true], ['pjesadija', 'oni', 10, 2, true], ['topnistvo', 'oni', 12, 6],
    ['protuzracna', 'oni', 11, 6, true], ['lovac', 'oni', 12, 9], ['bombarder', 'oni', 13, 8],
  ],
};
