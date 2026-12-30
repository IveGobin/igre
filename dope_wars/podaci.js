'use strict';
/* Podaci igre: ovdje se ugađa balans, pravila su u pravila.js. */
const POCETAK = { gotovina: 2000, dug: 5500, kaput: 0, mjesto: 'bronx' };
const KAMATA_DUG = .10, KAMATA_BANKA = .02;
const NAJVECI_DUG = 10000;      // zelenaš posuđuje dok ukupan dug ne dođe do ovoga
const DUG_UTJERIVACI = 25000;   // iznad ovoga šalje utjerivače
const TRAJANJA = [15, 30, 60];

/* min i max su uobičajen raspon cijene; jeftin/skup su pridjevi za glasine */
const ROBA = [
  { id: 'acid', ime: 'Acid', min: 1000, max: 4400, jeftin: 'jeftin acid', skup: 'skup acid' },
  { id: 'hasis', ime: 'Hašiš', min: 480, max: 1280, jeftin: 'jeftin hašiš', skup: 'skup hašiš' },
  { id: 'heroin', ime: 'Heroin', min: 5500, max: 13000, jeftin: 'jeftin heroin', skup: 'skup heroin' },
  { id: 'kokain', ime: 'Kokain', min: 15000, max: 29000, jeftin: 'jeftin kokain', skup: 'skup kokain' },
  { id: 'kvaludi', ime: 'Kvaludi', min: 11, max: 60, jeftin: 'jeftini kvaludi', skup: 'skupi kvaludi' },
  { id: 'marihuana', ime: 'Marihuana', min: 315, max: 890, jeftin: 'jeftina marihuana', skup: 'skupa marihuana' },
  { id: 'pejotl', ime: 'Pejotl', min: 220, max: 700, jeftin: 'jeftin pejotl', skup: 'skup pejotl' },
  { id: 'spid', ime: 'Spid', min: 90, max: 250, jeftin: 'jeftin spid', skup: 'skup spid' },
];
/* rizik = vjerojatnost policije po dolasku; niza/visa = roba koja je ondje u prosjeku 15 % jeftinija/skuplja */
const MJESTA = [
  { id: 'bronx', ime: 'Bronx', gdje: 'u Bronxu', kamo: 'u Bronx', rizik: .10, niza: ['spid', 'heroin'], visa: ['acid'], opis: 'Cigla, stubišta i nadzemna željeznica.' },
  { id: 'brooklyn', ime: 'Brooklyn', gdje: 'u Brooklynu', kamo: 'u Brooklyn', rizik: .12, niza: ['kvaludi', 'hasis'], visa: ['heroin'], opis: 'Skladišta uz rijeku, pod velikim mostom.' },
  { id: 'manhattan', ime: 'Manhattan', gdje: 'na Manhattanu', kamo: 'na Manhattan', rizik: .20, niza: ['acid'], visa: ['kokain', 'spid'], opis: 'Najviše novca i najviše plavih svjetala.' },
  { id: 'queens', ime: 'Queens', gdje: 'u Queensu', kamo: 'u Queens', rizik: .11, niza: ['kokain'], visa: ['marihuana', 'hasis'], opis: 'Zračna luka i roba iz cijelog svijeta.' },
  { id: 'staten', ime: 'Staten Island', gdje: 'na Staten Islandu', kamo: 'na Staten Island', rizik: .07, niza: ['pejotl'], visa: ['kvaludi'], opis: 'Trajekt, magla i malo pitanja.' },
  { id: 'park', ime: 'Central Park', gdje: 'u Central Parku', kamo: 'u Central Park', rizik: .15, niza: ['marihuana'], visa: ['pejotl'], opis: 'Klupe, jezero i patrole na konjima.' },
];
const KAPUTI = [
  { ime: 'Stari baloner', mjesta: 40, cijena: 0 },
  { ime: 'Baloner s podstavom', mjesta: 60, cijena: 2500 },
  { ime: 'Krojeni kaput', mjesta: 100, cijena: 15000 },
  { ime: 'Kaput bez dna', mjesta: 150, cijena: 90000 },
];
const ORUZJA = [
  { id: 'palica', ime: 'Palica', snaga: 1, cijena: 400 },
  { id: 'revolver', ime: 'Revolver', snaga: 3, cijena: 2500 },
  { id: 'pistolj', ime: 'Pištolj', snaga: 5, cijena: 12000 },
  { id: 'sacmarica', ime: 'Sačmarica', snaga: 8, cijena: 50000 },
];
/* stiti = dio štete koji zaustavi */
const ZASTITE = [
  { id: 'jakna', ime: 'Kožna jakna', stiti: .25, cijena: 1000 },
  { id: 'prsluk', ime: 'Neprobojni prsluk', stiti: .5, cijena: 15000 },
];
const TITULE = [
  [-Infinity, 'Dužnik na popisu', 'Zelenaš zna gdje spavaš.'],
  [0, 'Sitna riba', 'Preživljavanje je isto uspjeh.'],
  [25000, 'Ulični trgovac', 'U kvartu te već pozdravljaju.'],
  [250000, 'Kvartovski igrač', 'Imaš svoj stol u restoranu.'],
  [1200000, 'Gradski šef', 'Telefon ti više ne zvoni, samo vibrira.'],
  [4000000, 'Barun podzemlja', 'Novine pišu o tebi, bez imena.'],
  [10000000, 'Kralj New Yorka', 'Grad spava, ti brojiš.'],
];
const SITNICE = [
  'Linija 6 opet kasni.', 'Inspektor Tvrdi patrolira podzemnom.', 'Netko u vagonu svira saksofon.',
  'Na uglu se prodaju prave lažne ure.', 'Prodavač hot doga kaže da ništa nije vidio.', 'Golubovi su danas osobito samouvjereni.',
  'Na krovu lupa stara antena.', 'Taksist tvrdi da poznaje gradonačelnika.', 'Kiša najavljena, nitko joj ne vjeruje.',
];
