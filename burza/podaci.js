'use strict';
/* Podaci igre: ovdje se ugađa balans, pravila su u pravila.js. */
const POCETNI_KAPITAL = 50000, TRAJANJA = [52, 104, 156], PRVI_PETAK = Date.UTC(2027, 0, 8);
const KAMATA_ZAJAM = .065, KAMATA_GOTOVINA = .025; // godišnje, obračun svaki tjedan
const NAKNADA = 1;                 // $ po nalogu za dionice, odnosno po opcijskom ugovoru
const NAKNADA_KRIPTO = .004;       // udio iznosa
const RASPON = .03;                // opcije prodaješ toliko ispod, a otkupljuješ iznad poštene cijene
const POCETNA_MARZA = .5;          // udio vlastitog novca pri kupnji dionica
const KAZNA_LIKVIDACIJE = .02;     // broker zatvara po lošijoj cijeni
const RACUN_ZATVOREN = 500;        // ispod ovoga je partija gotova
const ISTECI = [1, 2, 4];
const VIX0 = 16.82, SPX0 = 7331.44;

/* beta: koliko prati tržište; vol: vlastita godišnja kolebljivost; m: marža održavanja;
   s: sektori (prvi određuje zajedničko kretanje); kr: koliko prati kripto; lot: najmanja količina */
const PAPIRI = [
  ['NFLX', 'Netflix', 62.28, 1, .26, .3, 'mega'], ['TEM', 'Tempus AI', 64.75, 1.6, .58, .5, 'zdravlje'], ['VRT', 'Vertiv', 180.58, 1.6, .4, .4, 'ai'],
  ['PH', 'Parker-Hannifin', 950.96, 1.1, .17, .3, 'ostalo'], ['MOD', 'Modine', 253.54, 1.5, .43, .4, 'ai'], ['ETN', 'Eaton', 331.14, 1.15, .2, .3, 'ai'],
  ['FN', 'Fabrinet', 335.39, 1.4, .4, .4, 'ai'], ['HIMS', 'Hims & Hers', 12.29, 1.6, .7, .6, 'zdravlje'], ['CCJ', 'Cameco', 65.48, 1.2, .36, .35, 'energija'],
  ['TTD', 'The Trade Desk', 14.23, 1.4, .48, .4, 'ostalo'], ['CLS', 'Celestica', 225.45, 1.6, .43, .4, 'ai'], ['NVT', 'nVent', 118.37, 1.3, .27, .3, 'ai'],
  ['DFDV', 'DeFi Development', 1.75, 1.2, .7, 1, 'kripto', 1.1], ['FIX', 'Comfort Systems', 1174.53, 1.4, .34, .35, 'ai'], ['VUAA', 'Vanguard S&P 500 ETF', 141.7, 1, 0, .25, 'ostalo'],
  ['GOOG', 'Alphabet', 282.05, 1.05, .2, .3, 'mega'], ['AMZN', 'Amazon', 271.84, 1.15, .2, .3, 'mega'], ['AAPL', 'Apple', 339.98, 1, .18, .3, 'mega'],
  ['META', 'Meta', 705.19, 1.2, .24, .3, 'mega'], ['TSLA', 'Tesla', 387.54, 1.7, .42, .4, 'mega'], ['NVDA', 'Nvidia', 136.67, 1.6, .26, .3, 'cipovi mega'],
  ['ASML', 'ASML', 1367.67, 1.3, .23, .3, 'cipovi'], ['ARM', 'Arm', 175.4, 1.6, .4, .4, 'cipovi'], ['TSM', 'TSMC', 341.38, 1.2, .2, .3, 'cipovi'],
  ['SIVE', 'Sivers Semiconductors', 13.55, 1.2, .75, 1, 'cipovi'], ['ALAB', 'Astera Labs', 195.03, 1.8, .58, .5, 'cipovi'], ['MRVL', 'Marvell', 157.96, 1.6, .38, .4, 'cipovi'],
  ['PLTR', 'Palantir', 212.92, 1.7, .43, .4, 'obrana'], ['AMD', 'AMD', 473.05, 1.6, .36, .35, 'cipovi'], ['AVGO', 'Broadcom', 393.69, 1.4, .26, .3, 'cipovi'],
  ['OXY', 'Occidental', 52.84, .7, .22, .3, 'energija'], ['UNH', 'UnitedHealth', 349.5, .5, .28, .3, 'zdravlje'], ['D', 'Dominion Energy', 66.26, .4, .13, .3, 'energija'],
  ['ISRG', 'Intuitive Surgical', 429.76, 1, .21, .3, 'zdravlje'], ['ENPH', 'Enphase', 21.63, 1.3, .5, .45, 'energija'], ['CRCL', 'Circle', 43.38, 1.4, .6, .6, 'kripto', .5],
  ['SKHY', 'SK Hynix', 116.08, 1.4, .36, .4, 'cipovi'], ['SPCX', 'SpaceX', 151, 1.2, .35, .4, 'obrana'], ['CRDO', 'Credo', 88.23, 1.8, .53, .5, 'cipovi ai'],
  ['UMAC', 'Unusual Machines', 11.54, 1.5, .85, 1, 'obrana'], ['LRCX', 'Lam Research', 175.84, 1.5, .27, .3, 'cipovi'], ['INTC', 'Intel', 56.57, 1.2, .4, .4, 'cipovi'],
  ['CBRS', 'Cerebras', 114.18, 1.7, .6, .6, 'cipovi ai'], ['BIDU', 'Baidu', 58.11, .9, .35, .35, 'kina'], ['EOSE', 'Eos Energy', 1.67, 1.6, .8, 1, 'energija'],
  ['BTC', 'Bitcoin', 51067.02, .9, .08, 1, 'kripto', 1, .01], ['SOL', 'Solana', 60.83, 1, .35, 1, 'kripto', 1.3, .1], ['ZEC', 'Zcash', 1042.1, .7, .7, 1, 'kripto', .9, .01],
].map(([id, ime, cijena, beta, vol, m, s, kr = 0, lot = 1]) => ({ id, ime, cijena, beta, vol, m: +m, s: s.split(' '), kr, lot, kripto: lot < 1, opcije: lot === 1 && id !== 'VUAA' && id !== 'SIVE' }));
const SEKTORI = { mega: 'Mega', cipovi: 'Čipovi', ai: 'AI oprema', energija: 'Energija', zdravlje: 'Zdravlje', obrana: 'Obrana', kripto: 'Kripto', kina: 'Kina', ostalo: 'Ostalo' };
const VOL_SEKTORA = { mega: .08, cipovi: .17, ai: .16, energija: .15, zdravlje: .1, obrana: .14, kripto: .1, kina: .18, ostalo: .06 }, VOL_KRIPTA = .45;

/* Veliki događaji. t: potres cijelog tržišta (množi se s betom), u: dodatak po sektoru ili papiru,
   tez: koliko je čest u odnosu na druge, jednom: najviše jednom u partiji,
   nakon: moguć samo poslije tog događaja, prag: glasina tjedan prije */
const DOGADJAJI = [
  { id: 'tajvan', b: 1, tez: 2, jednom: 1, t: -.13, u: { cipovi: -.09, TSM: -.2, BIDU: -.2, INTC: .22, OXY: .16, UMAC: .4, PLTR: .16 }, ime: 'Kina napala Tajvan', opis: 'Tvornice čipova stoje, brodovi zaobilaze tjesnac.', prag: 'Satelitske snimke: neobično mnogo brodova okuplja se nasuprot Tajvanu.' },
  { id: 'pandemija', b: 1, tez: 2, jednom: 1, t: -.12, u: { OXY: -.18, NFLX: .16, AMZN: .08, zdravlje: .05 }, ime: 'Novi virus zatvara granice', opis: 'Zračne luke su prazne, a svi opet peku kruh.', prag: 'Nekoliko bolnica prijavljuje neobičnu upalu pluća.' },
  { id: 'banka', b: 1, tez: 3, jednom: 1, t: -.1, u: { kripto: -.05, D: .04, ostalo: -.03 }, ime: 'Propala velika banka', opis: 'U petak su tvrdili da je sve u redu. U nedjelju više nije bilo banke.', prag: 'Velika banka treći put ovaj mjesec uvjerava da nema problema.' },
  { id: 'hormuz', b: 1, tez: 3, jednom: 1, t: -.085, u: { OXY: .28, CCJ: .12, ENPH: .12, UMAC: .15, D: .03 }, ime: 'Iran zatvorio Hormuški tjesnac', opis: 'Nafta skače, a tankeri čekaju.', prag: 'Osiguravatelji naglo dižu cijenu za tankere u Perzijskom zaljevu.' },
  { id: 'balon', b: 1, tez: 3, jednom: 1, t: -.09, u: { cipovi: -.1, ai: -.12, PLTR: -.12, D: .06, UNH: .05 }, ime: 'Pukao AI balon', opis: 'Najveći kupci režu narudžbe čipova i podatkovnih centara.', prag: 'Jedan velik kupac navodno preprodaje višak grafičkih kartica.' },
  { id: 'kiber', b: 1, tez: 2, jednom: 1, t: -.075, u: { kripto: -.08, PLTR: .15, AMZN: -.04 }, ime: 'Kibernetički napad na platni promet', opis: 'Kartice ne rade dva dana, a bankomati su prazni.', prag: 'Banke su bez objašnjenja pomaknule noćno održavanje.' },
  { id: 'obveznice', b: 1, tez: 2, jednom: 1, t: -.09, u: { ENPH: -.1, D: -.05, BTC: .06 }, ime: 'Nitko ne želi američke obveznice', opis: 'Dražba je propala i prinosi lete u nebo.', prag: 'Potražnja na dražbama obveznica slabi treći tjedan zaredom.' },
  { id: 'stabilna', b: 1, tez: 2, jednom: 1, t: -.035, u: { kripto: -.28, CRCL: -.1 }, ime: 'Raspao se veliki stablecoin', opis: 'Bio je stabilan sve do četvrtka.', prag: 'Na jednoj kriptoburzi isplate kasne „zbog tehničkih razloga”.' },
  { id: 'carine', b: 1, tez: 4, t: -.1, u: { AAPL: -.06, cipovi: -.04, BIDU: -.12, AMZN: -.04 }, ime: 'Trump nabio carine cijelom svijetu', opis: 'Na popisu su i otoci na kojima žive samo pingvini.', prag: 'Iz Bijele kuće najavljuju „veliku i lijepu” objavu o trgovini.' },
  { id: 'carineVan', tez: 9, nakon: 'carine', t: .075, u: { AAPL: .05, cipovi: .04, BIDU: .1 }, ime: 'Trump povukao carine', opis: 'Odgoda od 90 dana, a tržište slavi kao da je Nova godina.', prag: 'Pregovarači o carinama prvi put izlaze sa sastanka nasmijani.' },
  { id: 'ukrajina', tez: 4, jednom: 1, t: .05, u: { OXY: -.16, UMAC: -.28, PLTR: -.08, ASML: .03, PH: .03 }, ime: 'Prestao rat u Ukrajini', opis: 'Nafta pada, a dionice skaču.', prag: 'Izaslanici su treći put u mjesec dana na istom aerodromu.' },
  { id: 'iranMir', tez: 3, jednom: 1, t: .032, u: { OXY: -.17, ENPH: .03 }, ime: 'Potpisan sporazum s Iranom', opis: 'Sankcije popuštaju i nafta pojeftinjuje.', prag: 'U Ženevi su sobe za pregovarače produžene još tjedan dana.' },
  { id: 'iranNapad', tez: 3, t: -.04, u: { OXY: .15, UMAC: .15, PLTR: .06 }, ime: 'Izrael i Iran razmjenjuju udare', opis: 'Nafta raste, a ulagači bježe u gotovinu.', prag: 'Zračne tvrtke preusmjeravaju letove iznad Bliskog istoka.' },
  { id: 'rez', tez: 3, t: .045, u: { kripto: .07, ENPH: .08 }, ime: 'Fed iznenada srezao kamate', opis: 'Pola boda manje, bez najave.', prag: 'Čelnik Feda prvi put spominje „usporavanje”.' },
  { id: 'diz', tez: 3, t: -.05, u: { kripto: -.06, ENPH: -.08, BTC: -.02 }, ime: 'Fed iznenada digao kamate', opis: 'Tko je kupovao na posudbu, sad računa.', prag: 'Dva člana Feda kažu da posao s inflacijom nije gotov.' },
  { id: 'inflacija', tez: 3, t: -.042, u: { mega: -.01, OXY: .06 }, ime: 'Inflacija puno iznad očekivanja', opis: 'Poskupjelo je sve osim tvojih dionica.', prag: 'Cijene u skladištima rastu brže nego što se očekivalo.' },
  { id: 'zabrana', tez: 3, t: -.025, u: { cipovi: -.08, BIDU: -.08, INTC: .05 }, ime: 'SAD zabranio izvoz čipova u Kinu', opis: 'Proizvođači čipova preko noći gube velikog kupca.', prag: 'Izvršni direktori proizvođača čipova hitno su u Washingtonu.' },
  { id: 'proboj', tez: 3, t: .035, u: { cipovi: .06, ai: .08, PLTR: .08 }, ime: 'Novi AI model oduševio svijet', opis: 'Svi opet naručuju podatkovne centre.', prag: 'Isporuke opreme za podatkovne centre naglo su ubrzane.' },
  { id: 'jeftinAi', tez: 2, jednom: 1, t: -.02, u: { cipovi: -.08, ai: -.1, NVDA: -.05, BIDU: .22, AAPL: .04 }, ime: 'Kineski AI radi na starim čipovima', opis: 'Tržište se pita čemu onda sve te kartice.', prag: 'Na forumima se dijeli nepoznat i sumnjivo brz kineski model.' },
  { id: 'vlada', tez: 3, t: -.03, u: { PLTR: -.06, SPCX: -.05 }, ime: 'Američka vlada u blokadi', opis: 'Proračun nije izglasan, uredi su zatvoreni.', prag: 'Pregovori o proračunu prekinuti su usred noći.' },
  { id: 'rezerva', tez: 2, jednom: 1, t: .012, u: { kripto: .2, DFDV: .1 }, ime: 'Velika država kupuje bitcoin', opis: 'Tvoj susjed opet objašnjava blockchain.', prag: 'Netko danima kupuje bitcoin u velikim komadima.' },
  { id: 'opec', tez: 2, t: .012, u: { OXY: -.18, EOSE: -.05 }, ime: 'Svađa u OPEC-u, nafta u padu', opis: 'Svatko crpi koliko stigne.', prag: 'Ministri OPEC-a sa sastanka izlaze na različita vrata.' },
  { id: 'lijekovi', tez: 2, t: -.012, u: { zdravlje: -.1, UNH: -.1 }, ime: 'Novi zakon ruši cijene u zdravstvu', opis: 'Osiguravatelji i liječnici na nogama.', prag: 'U Senatu kruži nacrt zakona o zdravstvu.' },
  { id: 'nuklearke', tez: 2, jednom: 1, t: .012, u: { CCJ: .24, ETN: .08, D: .06, NVT: .07, EOSE: .1 }, ime: 'SAD gradi deset nuklearki', opis: 'Uran je opet u modi.', prag: 'Ministarstvo energetike traži mnogo betona.' },
  { id: 'jen', tez: 2, t: -.055, u: { kripto: -.06, cipovi: -.02 }, ime: 'Jen naglo ojačao', opis: 'Fondovi vraćaju jeftine japanske zajmove i prodaju sve redom.', prag: 'Banka Japana sazvala je izvanrednu sjednicu.' },
];
const SITNICE = [
  'Analitičar podigao cilj na cijenu koju je dionica već prošla.', 'Taksist zna koja će dionica eksplodirati.', 'Stručnjak na televiziji predviđa rast, pad ili stagnaciju.',
  'Na forumu tvrde da je ovaj put drukčije.', 'Fond je prodao na dnu i to nazvao upravljanjem rizikom.', 'Tehnička analiza vidi glavu, ramena i jedno koljeno.',
  'Volumen je slab, svi su na kavi.', 'Rođak te pita je li kasno za ulazak.', 'Izvršni direktor prodao dionice „zbog obiteljskih razloga”.', 'Dionica porasla jer je pala manje nego što se očekivalo.',
  'Analitičari su iznenađeni, kao i svaki tjedan.', 'Netko je opet nacrtao trokut na grafu.', 'Vikend je blizu, a burzovni savjetnici bliže.', 'Influencer prodaje tečaj o tome kako ne kupovati tečajeve.',
];

/* Likovi: zauzet su propušteni petci (najava: zna se tjedan prije), troskovi i prihodi po godini.
   Trošak je udio ovogodišnje zarade, ali barem min. */
const LIKOVI = [
  { id: 'mario', ime: 'Mario', s: 'Marija', opis: 'Ima psa koji ne mari za burzu.',
    crte: ['2 petka godišnje vodi psa na šišanje ili veterinaru', 'Najviše 2 puta godišnje plaća operaciju psa ili popravak auta'],
    zauzet: [[1, 1, [['Vodiš psa na šišanje. Pas je uvrijeđen, a burza zatvorena.', 'Idući petak pas ima dogovoreno šišanje, nećeš moći trgovati.']]], [1, 1, [['Pas je pojeo čarapu. Cijeli petak ste kod veterinara.', ''], ['Pas šepa, hitno ste kod veterinara.', '']]]],
    trosak: [[0, 2, .09, 1000, ['Pas je operiran i dobro je', 'Auto se pokvario, novi mjenjač', 'Pas je pojeo daljinski, operacija', 'Auto je stao usred raskrižja, popravak']]], prihod: [] },
  { id: 'luka', ime: 'Luka', s: 'Luku', opis: 'Vodi IT firmu, a srce mu kuca na DFDV.',
    crte: ['2 do 3 petka godišnje zove posao', 'Jednom godišnje mora na skijanje ili svjetsko prvenstvo', 'Kad na DFDV zaradi više od $10.000, kupuje Omegu Speedmaster'],
    zauzet: [[1, 2, [['Klijentu je pao server. Cijeli petak gasiš požar.', ''], ['Zaposlenik je u petak pustio novu verziju. Ti sad vraćaš staru.', '']]], [1, 1, [['Rok za veliki projekt je danas, nema trgovanja.', 'Idući petak je rok za veliki projekt, nećeš moći trgovati.']]]],
    trosak: [[1, 1, .08, 1000, ['Skijanje u Dolomitima: skipass, smještaj i kuhano vino', 'Svjetsko prvenstvo u rukometu: ulaznice, put i dres', 'Svjetsko prvenstvo u nogometu: ulaznice, put i promukao glas', 'Svjetsko prvenstvo u pikadu: ulaznice, put i kostim banane']]], prihod: [] },
  { id: 'ive', ime: 'Ive', s: 'Ivu', opis: 'Programira igre do jutra i trguje na tri sata sna.',
    crte: ['2 do 3 petka godišnje prespava jer je do jutra slagao igru', 'Jednom ili dvaput godišnje plaća opremu, a jednom mu igra nešto zaradi', 'Kad u godini na NVDA zaradi više od $6.000, kupuje novu grafičku'],
    zauzet: [[1, 2, [['Do šest ujutro tražio si jedan bug. Petak si prespavao.', ''], ['„Samo još jedna sitnica” trajala je do svitanja. Burza je već zatvorena.', '']]], [1, 1, [['Nova igra izlazi danas, nemaš vremena za burzu.', 'Idući petak objavljuješ novu igru, nećeš moći trgovati.']]]],
    trosak: [[1, 2, .08, 1000, ['Kava je pala na laptop, kupuješ novi', 'Crkao je monitor, a bez tri se ne može', 'Računi za servere i AI pretplate']]], prihod: [[1, 1, 200, 600, ['Igra je završila na naslovnici portala, zarada od oglasa', 'Netko je platio licencu za tvoju igru']]] },
];
const SAT = { papir: 'DFDV', prag: 10000, cijena: 7800 }, GRAFICKA = { papir: 'NVDA', prag: 6000, cijena: 2600 };
/* prednost pred SPX-om na kraju, u udjelu */
const TITULE = [
  [-9, 'Donator Wall Streeta', 'Market makeri ti šalju čestitku za Božić.'], [-.35, 'Kupio na vrhu', 'Prodao na dnu, i to na posudbu.'], [-.12, 'Skupi hobi', 'ETF bi prošao bolje, i to bez živaca.'],
  [-.02, 'Gotovo indeks', 'Puno posla za isti rezultat.'], [.02, 'Bolji od indeksa', 'Većina profesionalaca ovo ne može reći.'], [.15, 'Prodavač premija', 'Vrijeme radi za tebe.'], [.4, 'Vuk iz susjedstva', 'Rođaci te opet zovu za savjet.'], [1, 'Legenda petka', 'Fondovi prate tvoje naloge.'],
];
