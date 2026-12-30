'use strict';
/* Brojke i karta. Balans se mijenja samo ovdje. */
const NASLOV = 'Banovina';

/* zaklon: koliko štete teren odbije jedinici koja na njemu stoji */
const TERENI = {
  trava: { ime: 'Trava', zaklon: 0 },
  suma: { ime: 'Šuma', zaklon: 3 },
  brdo: { ime: 'Brdo', zaklon: 2 },
  voda: { ime: 'Voda', zaklon: 0 },
  stijena: { ime: 'Stijena', zaklon: 0 },
  kolci: { ime: 'Kolci', zaklon: 2 },
};

/* cijena: koliko bodova kretanja (MP) stoji ulazak; teren kojeg nema na popisu je neprohodan */
/* domet: na koliko polja napada; klasa određuje prednost u borbi */
const VRSTE = {
  konjanik: { ime: 'Konjanik', klasa: 'konjica', domet: 1, hp: 20, napad: 9, obrana: 3, mp: 5, cijena: { trava: 1, brdo: 2, suma: 3 } },
  ork: { ime: 'Ork', klasa: 'pjesastvo', domet: 1, hp: 24, napad: 8, obrana: 2, mp: 4, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2 } },
  pjesak: { ime: 'Pješak', klasa: 'pjesastvo', domet: 1, hp: 22, napad: 7, obrana: 4, mp: 3, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2 } },
  strijelac: { ime: 'Strijelac', klasa: 'strijelci', domet: 2, hp: 14, napad: 7, obrana: 1, mp: 4, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2 } },
  goblin: { ime: 'Goblin', klasa: 'strijelci', domet: 2, hp: 12, napad: 6, obrana: 1, mp: 4, cijena: { trava: 1, brdo: 2, suma: 2, kolci: 2 } },
};
/* klasa -> klasa protiv koje ima prednost, i koliko ona dodaje napadu */
const JACI_OD = { konjica: 'strijelci', strijelci: 'pjesastvo', pjesastvo: 'konjica' };
const PREDNOST = 2;

/* . trava, s šuma, b brdo, v voda, x stijena, k kolci; velika slova su jedinice i stoje na travi */
const ZNAKOVI = { '.': 'trava', s: 'suma', b: 'brdo', v: 'voda', x: 'stijena', k: 'kolci' };
const JEDINICE_NA_KARTI = { K: ['konjanik', 'mi'], P: ['pjesak', 'mi'], S: ['strijelac', 'mi'], O: ['ork', 'oni'], G: ['goblin', 'oni'] };
const KARTA = [
  '..ss..bbv.',
  '.sss.xb.v.',
  '..s....vv.',
  '.....v.v.s',
  'b...v...ss',
  'bb..v.x.G.',
  'b...k..sO.',
  '..Pv..ss.b',
  'SK.vv..Obb',
  '...sv..s.b',
];
