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
    bacanje: 4,
    zalihe: 2,          // otvaranje kutije sa zalihama
    oslobodi: 3,
    generator: 4,
    sklopka: 2,
    eksploziv: 4,       // postavljanje eksploziva na zatrpan prolaz
    voda: 1,            // dodatak za svaki korak u vodi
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
      baklja:     { doseg: 6.5, jacina: 1.3 },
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
    udarac: 9,          // malj ili nož po zidu, sanduku ili vratima
    voda: 6,            // gacanje
    lom: 13,            // kad se nešto sruši
    oznaka: 6,          // najveća udaljenost oznake nečega što se čuje, a ne vidi
  },
  krvarenje: 3,         // toliko poteza igrača ima vremena za zavoj
  zavoj: { lijeci: 3, bolnicarka: 6 },
  rusenje: {
    velikaMeta: 40,     // sanduk ili zid lakše je pogoditi nego neprijatelja
    razbijac: 1.5,      // toliko puta više štete predmetima radi onaj čija je snaga razbijanje
  },
  bacanje: { domet: 8 },
  granata: {
    steta: [6, 9], puna: 1.5, radijus: 2.3,   // do udaljenosti puna je cijela šteta, do ruba radijusa pola
    predmetima: 2,      // množi štetu zidovima i sanducima
    buka: 24,
  },
  baklja: { traje: 4 }, // poteza
  /* struja u vodi: jedan udar prži sve što u njoj stoji, pa osigurač izbaci na nekoliko poteza */
  struja: { steta: [11, 15], ljudima: [5, 8], osigurac: 3 },
  mina: { steta: [6, 9], puna: 2, radijus: 3.2, predmetima: 2, buka: 40 },          // eksploziv na zatrpanom prolazu
  smetnja: 15,          // šišmiš oko glave kvari ciljanje do kraja poteza
  bukaRadnje: { zalihe: 0, oslobodi: 16, generator: 45, sklopka: 12, eksploziv: 0 },   // provaljivanje ćelije i generator privlače neprijatelje
  najviseNeprijatelja: 12,                                  // dok ih je toliko živih, novi ne dolaze
  kamp: {
    lijek: 5,           // toliko zdravlja vraća jedan lijek
    pocetnoLijekova: 1,
    ide: 4,             // koliko ih ide u misiju, ostali se odmaraju
    oporavak: 4,        // zdravlja nakon svake misije
    odmor: 7,           // i toliko onome tko je ostao u kampu
    /* nakon poraza: svatko ima barem ovoliki dio zdravlja, toliko punih spremnika i zavoj */
    pomoc: { zdravlje: .75, spremnika: 2, zavoja: 1 },
    najvise: { metaka: { pistolj: 24, puska: 18, sacmarica: 12 }, zavoja: 3, granata: 2, baklji: 3 },   // koliko tko može nositi
  },
  promasaj: {
    otklon: [3, 9],     // stupnjevi, lijevo ili desno
    let: 24,            // koliko polja metak najviše leti
    pogodiUsput: 50,    // vjerojatnost da pogodi nekoga na putanji
    staneUZaklonu: 35,  // vjerojatnost da ga zaustavi sanduk ili barijera
  },
};

/* lomi: množi štetu zidovima, vratima i sanducima.
   bliz: do te udaljenosti nema kazne; pad: kazna po polju iza toga. Oružje izbliza ima sansa umjesto cilja. */
const ORUZJA = {
  pistolj:   { ime: 'pištolj',   steta: [2, 4], tocnost: 0,  domet: 12, bliz: 5, pad: 4,  spremnik: 8, buka: 12, lomi: .5 },
  sacmarica: { ime: 'sačmarica', steta: [4, 7], tocnost: 15, domet: 7,  bliz: 3, pad: 10, spremnik: 4, buka: 17, lomi: 1 },
  puska:     { ime: 'puška',     steta: [3, 6], tocnost: 5,  domet: 18, bliz: 9, pad: 3,  spremnik: 6, buka: 16, lomi: .75 },
  noz:       { ime: 'nož',       steta: [3, 5], sansa: 80, lomi: .5 },
  malj:      { ime: 'malj',      steta: [5, 8], sansa: 80, lomi: 1.5 },
  pandze:    { ime: 'pandže',    steta: [1, 2], sansa: 70 },
  kose:      { ime: 'kose',      steta: [2, 4], sansa: 75 },
  sake:      { ime: 'šake',      steta: [4, 6], sansa: 65 },
  zubici:    { ime: 'zubi',      steta: [1, 1], sansa: 60 },
  ticala:    { ime: 'ticala',    steta: [1, 2], sansa: 75 },
  celjust:   { ime: 'čeljust',   steta: [3, 5], sansa: 70 },
  kiselina:  { ime: 'kiselina',  steta: [2, 3], tocnost: 0, domet: 9, bliz: 5, pad: 4, buka: 0, lomi: .5 },
};

/* vid: koliko polja daleko vidi u mraku, a koliko ono što je osvijetljeno
   sluh množi radijus buke; cujnost je udaljenost s koje ekipa čuje njegove korake
   probija: vrste polja koje ruši na putu; vreba: vidi odluciVrebac
   napada: najviše napada po potezu; izmice: koliko ga je teže pogoditi; leti: preko prepreka i vode
   skriva: vidi se tek s te udaljenosti; drzi: pogođeni se ne može micati; smeta: pogođeni lošije cilja
   pljuje, vristi, puca (eksplodira kad umre) i leglo (rađa štakore): vidi neprijatelji.js */
const NEPRIJATELJI = {
  puzavac: { ime: 'Puzavac', zdravlje: 7, ab: 14, vid: { mrak: 4, svjetlo: 10 }, sluh: 1.25, cujnost: 11, blisko: 'pandze' },
  vrebac:  { ime: 'Vrebač', zdravlje: 9, ab: 14, vid: { mrak: 9, svjetlo: 14 }, sluh: 1, cujnost: 6, blisko: 'kose',
    vreba: { samac: 4, udaraca: 2, odmakOdSamca: 5, odmakOdSkupine: 8, bjeziOdSvjetla: 4 } },
  grmalj:  { ime: 'Grmalj', zdravlje: 22, ab: 8, vid: { mrak: 4, svjetlo: 10 }, sluh: .9, cujnost: 16, blisko: 'sake', probija: '=+' },
  stakor:   { ime: 'Štakor', zdravlje: 2, ab: 13, vid: { mrak: 4, svjetlo: 7 }, sluh: 1.1, cujnost: 8, blisko: 'zubici', napada: 1, izmice: 10 },
  sismis:   { ime: 'Šišmiš', zdravlje: 1, ab: 15, vid: { mrak: 2, svjetlo: 13 }, sluh: .7, cujnost: 9, blisko: 'zubici', napada: 1, izmice: 20, leti: true, smeta: true },
  pijavica: { ime: 'Pijavica', zdravlje: 4, ab: 8, vid: { mrak: 4, svjetlo: 4 }, sluh: 0, cujnost: 3, blisko: 'ticala', napada: 1, skriva: 2.9, drzi: true },
  pljuvac:  { ime: 'Pljuvač', zdravlje: 6, ab: 10, vid: { mrak: 6, svjetlo: 13 }, sluh: 1, cujnost: 9, blisko: 'pandze', oruzje: 'kiselina', cilj: 65, napada: 1, pljuje: { najblize: 4 } },
  vristac:  { ime: 'Vrištač', zdravlje: 5, ab: 10, vid: { mrak: 6, svjetlo: 13 }, sluh: 1.2, cujnost: 8, blisko: 'pandze', napada: 1, vristi: { radijus: 20, pauza: 4, bjezi: 8 } },
  nadutak:  { ime: 'Nadutak', zdravlje: 9, ab: 7, vid: { mrak: 4, svjetlo: 10 }, sluh: 1, cujnost: 13, blisko: 'pandze', napada: 1,
    puca: { steta: [4, 6], puna: 1.1, radijus: 1.8, predmetima: 1.5, buka: 14 } },
  matica:   { ime: 'Matica', zdravlje: 34, ab: 8, vid: { mrak: 7, svjetlo: 12 }, sluh: 1, cujnost: 18, blisko: 'celjust', napada: 2, leglo: { vrsta: 'stakor', najvise: 4, svakih: 2 } },
};

/* snaga: mrak je dalji vid u mraku, straza hitac bez kazne, zavoj jače liječenje, razbijanje jači udarac */
const PREZIVJELI = [
  { id: 'kata', ime: 'Kata', rod: 'ž', uloga: 'Izviđačica', boja: '#9fc4a8', zdravlje: 8,  vid: { mrak: 6, svjetlo: 18 }, cilj: 65, snaga: 'mrak', oruzje: 'pistolj', blisko: 'noz', pricuva: 4, zavoja: 1, granata: 0, baklji: 2 },
  { id: 'ive', ime: 'Ive', rod: 'm', uloga: 'Strijelac',  boja: '#d98f5f', zdravlje: 10, vid: { mrak: 3, svjetlo: 18 }, cilj: 70, snaga: 'straza', oruzje: 'puska', blisko: 'noz', pricuva: 4, zavoja: 1, granata: 1, baklji: 1 },
  { id: 'moira', ime: 'Moira', rod: 'ž', uloga: 'Bolničarka', boja: '#e4dcc4', zdravlje: 9,  vid: { mrak: 3, svjetlo: 18 }, cilj: 60, snaga: 'zavoj', oruzje: 'pistolj', blisko: 'noz', pricuva: 4, zavoja: 2, granata: 0, baklji: 1 },
  { id: 'ante', ime: 'Ante', rod: 'm', uloga: 'Razbijač',   boja: '#8ea3bd', zdravlje: 12, vid: { mrak: 3, svjetlo: 18 }, cilj: 55, snaga: 'razbijanje', oruzje: 'sacmarica', blisko: 'malj', pricuva: 3, zavoja: 1, granata: 2, baklji: 1 },
];

/* Zarobljenik iz druge misije. Kad ga ekipa oslobodi, vodi ga igrač; ako pogine, misija je izgubljena. */
const GOST = { id: 'vid', ime: 'Vid', rod: 'm', uloga: 'Električar', boja: '#b9a26a', zdravlje: 7, vid: { mrak: 3, svjetlo: 18 }, cilj: 50, snaga: '', oruzje: 'pistolj', blisko: 'noz', gost: true, metaka: 4, pricuva: 0, zavoja: 0, granata: 0, baklji: 0 };
/* Preživjeli koji se pridruže putem: tko ih oslobodi i izvede, ima ih u ekipi do kraja */
const NOVI = [
  { id: 'petra', ime: 'Petra', rod: 'ž', uloga: 'Lovkinja', boja: '#c58fb0', zdravlje: 9, vid: { mrak: 4, svjetlo: 18 }, cilj: 72, snaga: 'straza', oruzje: 'puska', blisko: 'noz', pricuva: 4, zavoja: 0, granata: 0, baklji: 1 },
  { id: 'luka', ime: 'Luka', rod: 'm', uloga: 'Vatrogasac', boja: '#d0b13f', zdravlje: 12, vid: { mrak: 3, svjetlo: 18 }, cilj: 55, snaga: 'razbijanje', oruzje: 'sacmarica', blisko: 'malj', pricuva: 3, zavoja: 1, granata: 1, baklji: 1 },
];
/* Dođu u kamp kad ekipa spadne ispod četvero, po jedan nakon misije */
const DOBROVOLJCI = [
  { id: 'nina', ime: 'Nina', rod: 'ž', uloga: 'Dobrovoljka', boja: '#7fb5b0', zdravlje: 9, vid: { mrak: 3, svjetlo: 18 }, cilj: 60, snaga: 'zavoj', oruzje: 'pistolj', blisko: 'noz', pricuva: 6, zavoja: 1, granata: 0, baklji: 1 },
  { id: 'josip', ime: 'Josip', rod: 'm', uloga: 'Dobrovoljac', boja: '#b98d6b', zdravlje: 11, vid: { mrak: 3, svjetlo: 18 }, cilj: 60, snaga: '', oruzje: 'puska', blisko: 'noz', pricuva: 4, zavoja: 1, granata: 0, baklji: 1 },
  { id: 'marta', ime: 'Marta', rod: 'ž', uloga: 'Dobrovoljka', boja: '#a58fc9', zdravlje: 10, vid: { mrak: 4, svjetlo: 18 }, cilj: 60, snaga: 'razbijanje', oruzje: 'sacmarica', blisko: 'malj', pricuva: 3, zavoja: 1, granata: 0, baklji: 1 },
];
const OSOBE = [...PREZIVJELI, GOST, ...NOVI, ...DOBROVOLJCI];

/* Misije redom. cilj i pojedinosti stanice su u stanice.js. */
const MISIJE = [
  { stanica: 'ciglana', ime: 'Zalihe', opis: 'U kampu nema više ničega. Na Ciglani su ostale tri kutije sa zalihama. Pronađi ih i vrati cijelu ekipu na ulaz.' },
  { stanica: 'tresnjevka', ime: 'Bez svjetla', opis: 'Put prema sjeveru vodi kroz Trešnjevku, a tamo ne gori ni jedna lampa. Prijeđi na drugi kraj stanice. Šišmiše privlači svjetiljka.' },
  { stanica: 'mlinovi', ime: 'Električar', opis: 'Vid zna pokrenuti stari generator, ali zatvoren je u ćeliji na dnu stanice Mlinovi. Oslobodi ga i dovedi živog na ulaz. Provala ćelije je bučna.' },
  { stanica: 'arsenal', ime: 'Oružarnica', opis: 'Ispod Arsenala je vojni magazin. Uzmi dvije kutije i vrati se na ulaz. Netko lupa iz ćelije u stražnjoj sobi, možda ima još živih.' },
  { stanica: 'tvornica', ime: 'Zatrpano', opis: 'Tunel iza Tvornice je zatrpan. Postavi eksploziv na ruševinu, odmakni se dok ne digne prolaz u zrak i izvedi ekipu kroz njega.' },
  { stanica: 'izvor', ime: 'Poplava', opis: 'Izvor je pod vodom, a u vodi su žice pod naponom. Isključi struju na sklopki da možeš proći. Poslije je možeš uključiti kad u vodi stoji netko drugi.' },
  { stanica: 'kolodvor', ime: 'Tišina', opis: 'Na Kolodvoru treba skupiti tri kutije s dijelovima za generator. Vrištači zovu sve oko sebe čim te vide, pa ih makni prve. U ćeliji je možda još netko živ.' },
  { stanica: 'kolektor', ime: 'Bijeg', opis: 'Nešto nas je pratilo do Kolektora i ne prestaje dolaziti. Ne čekaj, samo prijeđi na drugi kraj. Nadutke ne ubijaj izbliza.' },
  { stanica: 'klaonica', ime: 'Gnijezdo', opis: 'Štakori dolaze iz Klaonice, gdje je leglo. Ubij Maticu i vrati se na ulaz. Dok je živa, neće ih prestati biti.' },
  { stanica: 'remiza', ime: 'Svjetlo', opis: 'Vrata prema površini otvara samo struja. Pokreni generator u Remizi, izdrži dok se vrata ne otvore i izvedi ekipu van.' },
];
