'use strict';
/* Brojke i karta. Balans se mijenja samo ovdje. */
const NASLOV = 'Banovina';

/* zaklon: koliko štete teren odbije jedinici koja na njemu stoji
   zaklanja: visina kojom zaklanja pogled; oko: s koje visine gleda tko na njemu stoji; vid: dodatak vidu
   prihod: zlato po potezu za vlasnika; takvo se polje zauzima dolaskom na njega */
const TERENI = {
  trava: { ime: 'Trava', zaklon: 0 },
  suma: { ime: 'Šuma', zaklon: 3, zaklanja: 1 },
  brdo: { ime: 'Brdo', zaklon: 2, zaklanja: 1, oko: 1 },
  voda: { ime: 'Voda', zaklon: 0 },
  stijena: { ime: 'Stijena', zaklon: 0, zaklanja: 2 },
  mocvara: { ime: 'Močvara', zaklon: 0 },
  vidikovac: { ime: 'Vidikovac', zaklon: 1, oko: 2, vid: 3 },
  grad: { ime: 'Grad', zaklon: 3, prihod: 5 },
  rudnik: { ime: 'Rudnik', zaklon: 1, prihod: 3 },
  kolci: { ime: 'Kolci', zaklon: 2 },
};

/* cijena: koliko bodova kretanja (MP) stoji ulazak; teren kojeg nema na popisu je neprohodan */
/* vid: koliko daleko vidi; vreba: u močvari i vodi vidi se tek sa susjednog polja
   zlato: cijena novačenja; domet: na koliko polja napada; klasa određuje prednost u borbi */
const VRSTE = {
  konjanik: { zlato: 16, ime: 'Konjanik', klasa: 'konjica', vid: 4, domet: 1, hp: 20, napad: 9, obrana: 3, mp: 5, cijena: { trava: 1, brdo: 2, suma: 3, mocvara: 4, vidikovac: 2, grad: 1, rudnik: 1 } },
  ork: { zlato: 13, ime: 'Ork', klasa: 'pjesastvo', vid: 2, domet: 1, hp: 24, napad: 8, obrana: 2, mp: 4, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2, mocvara: 2, vidikovac: 1, grad: 1, rudnik: 1 } },
  pjesak: { zlato: 10, ime: 'Pješak', klasa: 'pjesastvo', vid: 2, domet: 1, hp: 22, napad: 7, obrana: 4, mp: 3, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2, mocvara: 3, vidikovac: 1, grad: 1, rudnik: 1 } },
  strijelac: { zlato: 12, ime: 'Strijelac', klasa: 'strijelci', vid: 3, domet: 2, hp: 14, napad: 7, obrana: 1, mp: 4, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2, mocvara: 3, vidikovac: 1, grad: 1, rudnik: 1 } },
  goblin: { zlato: 10, ime: 'Goblin', klasa: 'strijelci', vid: 3, domet: 2, hp: 12, napad: 6, obrana: 1, mp: 4, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2, mocvara: 2, vidikovac: 1, grad: 1, rudnik: 1 } },
  krokodil: { ime: 'Krokodil', klasa: 'neman', vreba: true, vid: 2, domet: 1, hp: 14, napad: 8, obrana: 2, mp: 2, cijena: { mocvara: 1, voda: 1 } },
};
/* klasa -> klasa protiv koje ima prednost, i koliko ona dodaje napadu */
const JACI_OD = { konjica: 'strijelci', strijelci: 'pjesastvo', pjesastvo: 'konjica' };
const PREDNOST = 2;
const POCETNO_ZLATO = 8;
/* koga koja strana novači u gradu */
const NOVACI = { mi: ['pjesak', 'strijelac', 'konjanik'], oni: ['goblin', 'ork'] };

/* . trava, s šuma, b brdo, v voda, x stijena, k kolci, m močvara, t vidikovac, g grad, r rudnik; velika slova su jedinice i stoje na travi, a krokodil u močvari */
const ZNAKOVI = { '.': 'trava', s: 'suma', b: 'brdo', v: 'voda', x: 'stijena', k: 'kolci', m: 'mocvara', t: 'vidikovac', g: 'grad', r: 'rudnik' };
const JEDINICE_NA_KARTI = { K: ['konjanik', 'mi'], P: ['pjesak', 'mi'], S: ['strijelac', 'mi'], O: ['ork', 'oni'], G: ['goblin', 'oni'], C: ['krokodil', 'neman', 'mocvara'] };
const KARTA = [
  '..ss..bbv.',
  '.sss.xb.v.',
  '..s..r.vv.',
  '....tv.v.O',
  'br..vC..ss',
  'bb..vmx.G.',
  'b...kg.sO.',
  '..Pv.mss.r',
  'SK.vvCmObb',
  '...svmms.b',
];
