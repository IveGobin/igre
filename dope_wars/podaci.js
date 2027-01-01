'use strict';
/* Podaci igre: ovdje se ugađa balans, pravila su u pravila.js. */
const POCETAK = { gotovina: 2000, dug: 5500, kaput: 0, mjesto: 'dubrava' };
const KAMATA_DUG = .10, KAMATA_BANKA = .02;
const NAJVECI_DUG = 10000;      // zelenaš posuđuje dok ukupan dug ne dođe do ovoga
const DUG_UTJERIVACI = 25000;   // iznad ovoga šalje utjerivače
const TRAJANJA = [15, 30, 60];

/* min i max su uobičajen raspon cijene; jeftin/skup su pridjevi za glasine.
   id-evi acid, kvaludi i pejotl stari su nazivi, zadržani zbog spremljenih partija */
const ROBA = [
  { id: 'acid', ime: 'Tripovi', min: 1000, max: 4400, jeftin: 'jeftini tripovi', skup: 'skupi tripovi' },
  { id: 'hasis', ime: 'Hašiš', min: 480, max: 1280, jeftin: 'jeftin hašiš', skup: 'skup hašiš' },
  { id: 'heroin', ime: 'Heroin', min: 5500, max: 13000, jeftin: 'jeftin heroin', skup: 'skup heroin' },
  { id: 'kokain', ime: 'Kokain', min: 15000, max: 29000, jeftin: 'jeftin kokain', skup: 'skup kokain' },
  { id: 'kvaludi', ime: 'Ekstazi', min: 11, max: 60, jeftin: 'jeftin ekstazi', skup: 'skup ekstazi' },
  { id: 'marihuana', ime: 'Marihuana', min: 315, max: 890, jeftin: 'jeftina marihuana', skup: 'skupa marihuana' },
  { id: 'pejotl', ime: 'Gljive', min: 220, max: 700, jeftin: 'jeftine gljive', skup: 'skupe gljive' },
  { id: 'spid', ime: 'Spid', min: 90, max: 250, jeftin: 'jeftin spid', skup: 'skup spid' },
];
/* rizik = vjerojatnost policije po dolasku; niza/visa = roba koja je ondje u prosjeku 15 % jeftinija/skuplja */
const MJESTA = [
  { id: 'dubrava', ime: 'Dubrava', gdje: 'u Dubravi', kamo: 'u Dubravu', rizik: .10, niza: ['spid', 'heroin'], visa: ['acid'], opis: 'Duga avenija, niske kuće i zadnja stanica tramvaja.', posebno: 'blizu je Maksimir, nedjeljom zna biti derbi' },
  { id: 'remiza', ime: 'Remiza', gdje: 'na Remizi', kamo: 'na Remizu', rizik: .12, niza: ['kvaludi', 'hasis'], visa: ['heroin'], opis: 'Ovdje tramvaji spavaju, a posao ne.', posebno: 'noćni tramvaj ponekad uštedi dan' },
  { id: 'tresnjevka', ime: 'Trešnjevka', gdje: 'na Trešnjevci', kamo: 'na Trešnjevku', rizik: .20, niza: ['acid'], visa: ['kokain', 'spid'], opis: 'Plac, gužva i najviše plavih svjetala.', posebno: 'cjenkanje na placu, Zaba' },
  { id: 'slobostina', ime: 'Sloboština', gdje: 'u Sloboštini', kamo: 'u Sloboštinu', rizik: .11, niza: ['kokain'], visa: ['marihuana', 'hasis'], opis: 'Neboderi, parkirališta i pogledi s balkona.', posebno: 'PBZ' },
  { id: 'jarun', ime: 'Jarun', gdje: 'na Jarunu', kamo: 'na Jarun', rizik: .07, niza: ['pejotl'], visa: ['kvaludi'], opis: 'Jezero, veslači i malo pitanja.', posebno: 'ljeti festival' },
  { id: 'travno', ime: 'Travno', gdje: 'u Travnom', kamo: 'u Travno', rizik: .15, niza: ['marihuana'], visa: ['pejotl'], opis: 'Mamutica, park i tisuću prozora koji gledaju.', posebno: 'Fina' },
];
const KAPUTI = [
  { ime: 'Trenirka', ik: 'trenirka', mjesta: 40, cijena: 0 },
  { ime: 'Šuškavac', ik: 'suskavac', mjesta: 60, cijena: 2500 },
  { ime: 'Kožnjak', ik: 'koznjak', mjesta: 100, cijena: 15000 },
  { ime: 'Kaput bez dna', ik: 'kaput', mjesta: 150, cijena: 90000 },
];
const ORUZJA = [
  { id: 'palica', ime: 'Palica', snaga: 1, cijena: 400 },
  { id: 'revolver', ime: 'Revolver', snaga: 3, cijena: 2500 },
  { id: 'pistolj', ime: 'Pištolj', snaga: 5, cijena: 12000 },
  { id: 'sacmarica', ime: 'Sačmarica', snaga: 8, cijena: 50000 },
];
/* stiti = dio štete koji zaustavi */
const ZASTITE = [
  { id: 'jakna', ime: 'Motoristička jakna', stiti: .25, cijena: 1000 },
  { id: 'prsluk', ime: 'Neprobojni prsluk', stiti: .5, cijena: 15000 },
];
/* Pljačka: treba = najmanja snaga oružja, sansa raste za 4 postotna boda po snazi, plijen raste s danima,
   prodje i padne = raspon štete kad uspije i kad propadne (prije zaštite) */
const BANKE = [
  { id: 'fina', ime: 'Fina', mjesto: 'travno', treba: 1, sansa: .46, plijen: [4000, 10000], prodje: [5, 15], padne: [20, 40] },
  { id: 'pbz', ime: 'PBZ', mjesto: 'slobostina', treba: 3, sansa: .36, plijen: [12000, 30000], prodje: [8, 20], padne: [30, 55] },
  { id: 'zaba', ime: 'Zaba', mjesto: 'tresnjevka', treba: 5, sansa: .26, plijen: [35000, 90000], prodje: [10, 30], padne: [45, 80] },
];
const BANKA_ODMOR = 7, POTJERA_DANA = 3, POTJERA_RIZIK = .15;
const NOCNI_TRAMVAJ = .25, CJENKANJE = { sansa: .6, popust: .12 };

/* Posebni dani. puta množi cijenu navedene robe (samo u mjestu ako je zadano), policija množi rizik,
   bijeg se zbraja sa šansom za bijeg, najava = zna se dan ranije */
const DANI = {
  spica: { ime: 'Subotnja špica', opis: 'Kokain i ekstazi danas su posvuda traženiji.', roba: ['kokain', 'kvaludi'], puta: 1.2, najava: true },
  derbi: { ime: 'Derbi na Maksimiru', opis: 'U Dubravi više policije, ali spid i marihuana idu skuplje.', mjesto: 'dubrava', roba: ['spid', 'marihuana'], puta: 1.35, policija: 1.8, najava: true },
  advent: { ime: 'Advent', opis: 'Turisti posvuda dižu cijenu marihuane, hašiša i gljiva.', roba: ['marihuana', 'hasis', 'pejotl'], puta: 1.2, najava: true },
  festival: { ime: 'Festival na Jarunu', opis: 'Ekstazi, spid i tripovi na Jarunu idu puno skuplje.', mjesto: 'jarun', roba: ['kvaludi', 'spid', 'acid'], puta: 1.4, najava: true },
  magla: { ime: 'Gusta magla', opis: 'Lakše je pobjeći.', bijeg: .15 },
  pljusak: { ime: 'Ljetni pljusak', opis: 'Nikome se ne trči, lakše je pobjeći.', bijeg: .15 },
};
const TJEDAN = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];
const TITULE = [
  [-Infinity, 'Dužnik na popisu', 'Štef zna gdje spavaš.'],
  [0, 'Klinac s okretišta', 'Preživljavanje je isto uspjeh.'],
  [25000, 'Faca s placa', 'Kumice te već pozdravljaju.'],
  [250000, 'Kvartovski igrač', 'Imaš svoj stol u birtiji.'],
  [1200000, 'Gazda Novog Zagreba', 'Telefon ti više ne zvoni, samo vibrira.'],
  [4000000, 'Barun podzemlja', 'Novine pišu o tebi, bez imena.'],
  [10000000, 'Kralj Zagreba', 'Grad spava, ti brojiš.'],
];
const SITNICE = [
  'Šestica opet kasni.', 'Inspektor Tvrdi vozi se tramvajem i gleda u džepove.', 'Netko u tramvaju svira harmoniku.',
  'Na uglu se prodaju prave lažne ure.', 'Prodavač kestena kaže da ništa nije vidio.', 'Golubovi su danas osobito samouvjereni.',
  'Na krovu lupa stara antena.', 'Taksist tvrdi da poznaje gradonačelnika.', 'Kiša najavljena, nitko joj ne vjeruje.',
];
