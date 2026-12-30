'use strict';
/* Brojke i karta. Balans se mijenja samo ovdje. */
const NASLOV = 'Banovina';

/* zaklon: koliko štete teren odbije jedinici koja na njemu stoji */
const TERENI = {
  trava: { ime: 'Trava', zaklon: 0 },
  suma: { ime: 'Šuma', zaklon: 3 },
  brdo: { ime: 'Brdo', zaklon: 2 },
  voda: { ime: 'Voda', zaklon: 0 },
};

/* cijena: koliko bodova kretanja (MP) stoji ulazak; teren kojeg nema na popisu je neprohodan */
const VRSTE = {
  konjanik: { ime: 'Konjanik', hp: 20, napad: 9, obrana: 3, mp: 5, cijena: { trava: 1, brdo: 2, suma: 3 } },
  ork: { ime: 'Ork', hp: 24, napad: 8, obrana: 2, mp: 4, cijena: { trava: 1, brdo: 2, suma: 2 } },
};

/* . trava, s šuma, b brdo, v voda, K konjanik, O ork (obojica stoje na travi) */
const ZNAKOVI = { '.': 'trava', s: 'suma', b: 'brdo', v: 'voda' };
const JEDINICE_NA_KARTI = { K: ['konjanik', 'mi'], O: ['ork', 'oni'] };
const KARTA = [
  '..ss..bbv.',
  '.sss..b.v.',
  '..s....vv.',
  '.....vvv.s',
  'b...v...ss',
  'bb..v...O.',
  'b......s..',
  '...v..ss.b',
  '.K.vv...bb',
  '...sv..s.b',
];
