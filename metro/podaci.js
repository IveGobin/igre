'use strict';
/* Podaci igre: naslov, brojevi za ravnotežu i preživjeli. Ovdje se podešava, logika je u drugim datotekama. */

/* Radni naslov. Mijenja se samo ovdje. */
const NASLOV = 'Mrtva pruga';

const BALANS = {
  ab: 10,               // akcijski bodovi po potezu
  cijena: {
    korak: 1,
    dijagonala: 1.5,
    vrata: 1,           // otvaranje ili zatvaranje
    brzi: 4,
    ciljani: 6,
    noz: 3,             // svaki udarac izbliza, i neprijateljski
    puni: 3,
    zavoj: 4,
    probijanje: 4,      // neprijatelj ruši tanku stijenu ili vrata
  },
  gadjanje: {
    ciljani: 25,        // dodatak ciljanog hica, u postocima
    najmanje: 5, najvise: 95,
    zaklon: { pola: 20, puni: 40 },
    smjerZaklona: .5,   // zaklon vrijedi ako je barem toliki dio smjera prema strijelcu na njegovoj strani (.5 je 60 stupnjeva)
  },
  svjetlo: {
    prag: .12,          // od ove jačine polje je osvijetljeno
    /* doseg je u poljima, jačina pada prema rubu */
    izvori: {
      svjetiljka: { doseg: 9.5, jacina: 1.3 },
      vatra:      { doseg: 5.5, jacina: 1.2 },
      lampa:      { doseg: 6.5, jacina: 1 },
    },
    mrak: -25,          // kazna za hitac u metu u mraku
    polumrak: -10,      // i u metu na slabom svjetlu
    granicaPolumraka: .4,
  },
  straza: {
    kazna: 20,          // hitac u tuđem potezu je lošiji
    kaznaStrijelca: 0,  // osim onome čija je snaga straža
    najmanje: 25,       // na manje izglede straža ne troši metak
  },
  buka: {               // radijus u poljima u kojem je neprijatelji čuju; hod i nož su tihi, a oružje ima svoju vrijednost
    proboj: 14,
    oznaka: 6,          // najveća udaljenost oznake nečega što se čuje, a ne vidi
  },
  krvarenje: 3,         // toliko poteza igrača ima vremena za zavoj
  zavoj: { lijeci: 3, bolnicarka: 6 },
  promasaj: {
    otklon: [3, 9],     // stupnjevi, lijevo ili desno
    let: 24,            // koliko polja metak najviše leti
    pogodiUsput: 50,    // vjerojatnost da pogodi nekoga na putanji
    staneUZaklonu: 35,  // vjerojatnost da ga zaustavi sanduk ili barijera
  },
};

/* bliz: do te udaljenosti nema kazne; pad: kazna po polju iza toga. Oružje izbliza ima sansa umjesto cilja. */
const ORUZJA = {
  pistolj:   { ime: 'pištolj',   steta: [2, 4], tocnost: 0,  domet: 12, bliz: 5, pad: 4,  spremnik: 8, buka: 12 },
  sacmarica: { ime: 'sačmarica', steta: [4, 7], tocnost: 15, domet: 7,  bliz: 3, pad: 10, spremnik: 4, buka: 17 },
  puska:     { ime: 'puška',     steta: [3, 6], tocnost: 5,  domet: 18, bliz: 9, pad: 3,  spremnik: 6, buka: 16 },
  noz:       { ime: 'nož',       steta: [3, 5], sansa: 80 },
  malj:      { ime: 'malj',      steta: [5, 8], sansa: 80 },
  pandze:    { ime: 'pandže',    steta: [1, 2], sansa: 70 },
  kose:      { ime: 'kose',      steta: [2, 4], sansa: 75 },
  sake:      { ime: 'šake',      steta: [4, 6], sansa: 65 },
};

/* vid: koliko polja daleko vidi u mraku, a koliko ono što je osvijetljeno
   sluh množi radijus buke; cujnost je udaljenost s koje ekipa čuje njegove korake
   probija: vrste polja koje ruši na putu; vreba: vidi odluciVrebac */
const NEPRIJATELJI = {
  puzavac: { ime: 'Puzavac', zdravlje: 7, ab: 14, vid: { mrak: 4, svjetlo: 10 }, sluh: 1.25, cujnost: 11, blisko: 'pandze' },
  vrebac:  { ime: 'Vrebač', zdravlje: 9, ab: 14, vid: { mrak: 9, svjetlo: 14 }, sluh: 1, cujnost: 6, blisko: 'kose',
    vreba: { samac: 4, udaraca: 2, odmakOdSamca: 5, odmakOdSkupine: 8, bjeziOdSvjetla: 4 } },
  grmalj:  { ime: 'Grmalj', zdravlje: 22, ab: 8, vid: { mrak: 4, svjetlo: 10 }, sluh: .9, cujnost: 16, blisko: 'sake', probija: '=+' },
};

/* snaga: mrak je dalji vid u mraku, straza hitac bez kazne, zavoj jače liječenje, razbijanje jači udarac */
const PREZIVJELI = [
  { id: 'kata', ime: 'Kata', rod: 'ž', uloga: 'Izviđačica', boja: '#9fc4a8', zdravlje: 8,  vid: { mrak: 6, svjetlo: 18 }, cilj: 65, snaga: 'mrak', oruzje: 'pistolj', blisko: 'noz', pricuva: 8, zavoja: 1 },
  { id: 'ive', ime: 'Ive', rod: 'm', uloga: 'Strijelac',  boja: '#d98f5f', zdravlje: 10, vid: { mrak: 3, svjetlo: 18 }, cilj: 70, snaga: 'straza', oruzje: 'puska', blisko: 'noz', pricuva: 6, zavoja: 1 },
  { id: 'moira', ime: 'Moira', rod: 'ž', uloga: 'Bolničarka', boja: '#e4dcc4', zdravlje: 9,  vid: { mrak: 3, svjetlo: 18 }, cilj: 60, snaga: 'zavoj', oruzje: 'pistolj', blisko: 'noz', pricuva: 8, zavoja: 3 },
  { id: 'ante', ime: 'Ante', rod: 'm', uloga: 'Razbijač',   boja: '#8ea3bd', zdravlje: 12, vid: { mrak: 3, svjetlo: 18 }, cilj: 55, snaga: 'razbijanje', oruzje: 'sacmarica', blisko: 'malj', pricuva: 4, zavoja: 1 },
];
