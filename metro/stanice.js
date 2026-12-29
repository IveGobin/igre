'use strict';
/* Vrste polja i ručno crtane stanice.
   Karta je popis redaka, jedan znak je jedno polje. Brojke 1 do 4 su početna mjesta preživjelih na peronu, a P, V i G su neprijatelji.
   neprozirno zaustavlja pogled i metke; zaklon štiti onoga tko stoji uz polje. */

const POLJA = {
  '#': { ime: 'zid',          prolaz: false, neprozirno: true, zaklon: 'puni' },
  '=': { ime: 'tanka stijena', prolaz: false, neprozirno: true, zaklon: 'puni' },
  'o': { ime: 'stup',         prolaz: false, neprozirno: true, zaklon: 'puni' },
  'x': { ime: 'sanduk',       prolaz: false, zaklon: 'pola' },
  'b': { ime: 'barijera',     prolaz: false, zaklon: 'pola' },
  'v': { ime: 'bačva s vatrom', prolaz: false, zaklon: 'pola', svijetli: 'vatra' },
  'l': { ime: 'lampa',        prolaz: false, svijetli: 'lampa' },
  'm': { ime: 'razbijena lampa', prolaz: false },
  '+': { ime: 'zatvorena vrata', prolaz: false, neprozirno: true, zaklon: 'puni', vrata: true },
  '/': { ime: 'otvorena vrata',  prolaz: true,  vrata: true },
  'r': { ime: 'ruševina',     prolaz: true },
  '.': { ime: 'pod',          prolaz: true },
  ',': { ime: 'šljunak',      prolaz: true },
  ':': { ime: 'tračnica',     prolaz: true },   // gornja tračnica
  ';': { ime: 'tračnica',     prolaz: true },   // donja tračnica
};

/* Znakovi neprijatelja na karti */
const NEPRIJATELJ_NA_KARTI = { P: 'puzavac', V: 'vrebac', G: 'grmalj' };

const STANICE = {
  ciglana: {
    ime: 'Ciglana',
    rasvjeta: 0,                                 // svjetlo koje je svugdje, 0 je potpuni mrak
    natpisi: [7, 19, 32].map(x => ({ x, tekst: 'CIGLANA' })),      // na zidu iza pruge
    karta: [
      '########################################',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,===/======/====,,,,,,,xx,,,,#',
      '#::::::::::=......x......=:::::::::::::#',
      '#;;;;;;;;;;=..x..........=;;;;;;;;;;;;;#',
      '#,,,,,,,,,,===+======/====,,,,,,,,,,,,,#',
      '#.........................v..b.........#',
      '#..1.2...o......o......o.....bo.....x..#',
      '#..3.4....................P........xx..#',
      '#........o..x...o..bb..o...P..o........#',
      '#.v.........xx....l...v.............l..#',
      '#####+#######...########...######+######',
      '#.......#.l...x...##........#....v.....#',
      '#.x.....+.........##........+......xx..#',
      '#.xx....#....o......v...o...#......x...#',
      '#.......#...................#..........#',
      '#========....o....bb....o...======+====#',
      '#.......=...................=..........#',
      '#v......+.........xx........=..x.......#',
      '#..xx.P.=.V..o..........ol..+...G......#',
      '#.......=...................=.......xx.#',
      '####+##########+######+##########+######',
      '#........l.............................#',
      '#....x.........bb.v......P.....x....v..#',
      '#......................P..P.l..........#',
      '########################################',
    ],
  },
};
