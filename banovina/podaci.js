'use strict';
/* Brojke i karta. Balans se mijenja samo ovdje. */
const NASLOV = 'Banovina';

const TERENI = {
  trava: { ime: 'Trava' },
  suma: { ime: 'Šuma' },
  brdo: { ime: 'Brdo' },
  voda: { ime: 'Voda' },
};

/* cijena: koliko bodova kretanja (MP) stoji ulazak; teren kojeg nema na popisu je neprohodan */
const VRSTE = {
  konjanik: { ime: 'Konjanik', mp: 5, cijena: { trava: 1, brdo: 2, suma: 3 } },
};

/* . trava, s šuma, b brdo, v voda, K konjanik (stoji na travi) */
const ZNAKOVI = { '.': 'trava', s: 'suma', b: 'brdo', v: 'voda' };
const JEDINICE_NA_KARTI = { K: 'konjanik' };
const KARTA = [
  '..ss..bbv.',
  '.sss..b.v.',
  '..s....vv.',
  '.....vvv.s',
  'b...v...ss',
  'bb..v.....',
  'b......s..',
  '...v..ss.b',
  '.K.vv...bb',
  '...sv..s.b',
];
