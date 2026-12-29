'use strict';
/* Pepeo: svi brojevi i tekstovi igre (klase, oružje, neprijatelji, vještine, radionica, misije) */
const TEZINE={
 laka:{ime:'Lakša',opis:'Tko padne, vraća se ranjen. Više poteza i slabiji neprijatelji.',nas:10,nji:-10,hp:-1,rok:3,bud:.85,smrt:false},
 norm:{ime:'Srednja',opis:'Smrt je trajna. Pravi omjer snaga.',nas:0,nji:0,hp:0,rok:0,bud:1,smrt:true},
 teska:{ime:'Teška',opis:'Smrt je trajna, neprijatelja je više i bolje gađaju.',nas:0,nji:7,hp:1,rok:-1,bud:1.25,smrt:true}};

/* dom: dodatak na šansu prema udaljenosti */
const ORUZJA={
 puska:{ime:'Puška',st:[3,5],krit:10,mag:4,dom:d=>d<=4?8:d>9?-(d-9)*4:0},
 sacmarica:{ime:'Sačmarica',st:[4,7],krit:20,mag:3,dom:d=>d<=3?22:d<=5?8:-(d-5)*9},
 snajper:{ime:'Snajper',st:[4,7],krit:25,mag:3,dom:d=>d<5?-(5-d)*9:4},
 kratka:{ime:'Kratka strojnica',st:[2,4],krit:12,mag:5,dom:d=>d<=5?15:d>8?-(d-8)*6:0},
 strojnica:{ime:'Strojnica',st:[3,6],krit:5,mag:4,dom:d=>d>10?-(d-10)*5:0}};

const KLASE={
 jur:{ime:'Juriš',hp:7,nis:70,kre:7,oru:'puska',vj:'juris',per:[['brz','oko'],['bok','zilav'],['zamah','magazin'],['dah','krit']]},
 stit:{ime:'Štit',hp:9,nis:66,kre:6,oru:'sacmarica',vj:'stit',per:[['zilav','brz'],['ukop','bok'],['dah','rusi'],['zamah','sabran']]},
 snaj:{ime:'Snajper',hp:5,nis:74,kre:6,oru:'snajper',vj:'miran',per:[['oko','krit'],['budan','magazin'],['proboj','zilav'],['zamah','sabran']]},
 bol:{ime:'Pomoć',hp:6,nis:67,kre:7,oru:'kratka',vj:'poticaj',per:[['ruke','brz'],['zaliha','ukop'],['zilav','sabran'],['dah','budan']]},
 stroj:{ime:'Strojnica',hp:7,nis:64,kre:6,oru:'strojnica',vj:'zapr',per:[['magazin','zilav'],['proboj','rusi'],['zaliha','oko'],['dvije','sabran']]}};

const VJESTINE={ // hl: koliko poteza se čeka do nove uporabe
 juris:{ime:'Juriš',hl:4,opis:'Jedna akcija više u ovom potezu.'},
 stit:{ime:'Digni štit',hl:3,opis:'Puni zaklon sa svih strana do sljedećeg poteza. Troši jednu akciju.'},
 miran:{ime:'Mirna ruka',hl:2,opis:'Sljedeći hitac u ovom potezu: +25 % za pogodak i +30 % za kritični. Troši jednu akciju.'},
 poticaj:{ime:'Poticaj',hl:3,opis:'Suborac na vidiku, do 6 polja daleko, dobiva jednu akciju. Troši jednu akciju.'},
 zapr:{ime:'Zaprečna',hl:2,opis:'Meta gađa 30 % slabije i kreće se upola manje, i kad promašiš. Troši dva metka.'}};

const PERKOVI={
 brz:['Brze noge','Kretanje +1 polje po akciji.'],oko:['Oštro oko','Šansa za pogodak +8 %.'],bok:['Bočni udar','+2 štete meti bez zaklona.'],
 zilav:['Žilavost','+3 zdravlja.'],zamah:['Zamah','Jednom u potezu, ubojstvo hicem vraća jednu akciju.'],magazin:['Veći spremnik','+2 metka u oružju.'],
 dah:['Drugi dah','Jednom u misiji, smrtonosni udarac ostavlja 1 zdravlje.'],krit:['Slaba točka','Kritični pogodak +20 %.'],ukop:['Dobro ukopan','Zaklon štiti 10 % više.'],
 rusi:['Rušilac','Hici teško oštećuju zaklon mete.'],budan:['Budnost','Na straži nema kazne na pogodak.'],proboj:['Probojna zrna','Hici zanemaruju 2 oklopa.'],
 ruke:['Dobre ruke','Zavoj liječi 3 više i doseže 4 polja.'],zaliha:['Puni džepovi','Po jedan komad više od svake opreme.'],sabran:['Sabranost','Vještina je spremna jedan potez ranije.'],
 dvije:['Dvostruka straža','Na straži pucaš dvaput.']};

const CINOVI=['Novak','Borac','Vodnik','Narednik','Kapetan'],XP=[0,5,14,27,44];

const OPREMA={
 granata:{ime:'Granata',opis:'Šteta u krugu i rušenje zaklona.'},
 zavoj:{ime:'Zavoj',opis:'Vraća 4 zdravlja sebi ili suborcu do sebe i skida otrov.'},
 ploca:{ime:'Zaštitna ploča',opis:'+2 zdravlja u misiji.'},
 dim:{ime:'Dimna bomba',opis:'U dimu je sve 25 % teže pogoditi, dva poteza.',teh:'dim'}};

/* nap: metak, ugriz, kiselina, raketa; z: zna li koristiti zaklon; c: cijena pri slaganju skupine; ok: oklop; ob: teže ga je pogoditi */
const NEP={
 pauk:{ime:'Grabež',opis:'Brz i gladan. Grize izbliza, zaklon mu ne smeta.',mut:1,hp:4,nis:78,kre:7,st:[2,3],nap:'ugriz',c:2,od:0},
 izvidnik:{ime:'Izvidnik',opis:'Mali stroj s laserom. Ne traži zaklon.',hp:4,nis:58,kre:6,st:[2,3],krit:5,nap:'metak',c:2,od:0},
 pljuvac:{ime:'Pljuvač',opis:'Kiselina truje: 1 šteta na početku svakog poteza dok ga zavoj ne izliječi, najviše tri puta.',mut:1,hp:5,nis:62,kre:6,st:[2,3],krit:0,nap:'kiselina',z:1,c:3,od:1},
 dron:{ime:'Obad',opis:'Leti preko zapreka i teško ga je pogoditi.',hp:4,nis:62,kre:9,st:[2,4],krit:10,nap:'metak',ob:15,leti:1,c:3,od:3},
 lovac:{ime:'Lovac',opis:'Stroj u ljudskom obliku. Koristi zaklon i stražu.',hp:7,nis:66,kre:6,st:[3,4],krit:15,nap:'metak',z:1,c:4,od:4},
 grmalj:{ime:'Grmalj',opis:'Spor, ali njegov udarac lomi kosti i zidove.',mut:1,hp:13,nis:82,kre:6,st:[4,6],nap:'ugriz',lom:1,c:6,od:5},
 rusitelj:{ime:'Rušitelj',opis:'Oklopljeni hodač. Označi mjesto, a raketa pada u njegovu sljedećem potezu.',hp:14,ok:2,nis:62,kre:5,st:[3,5],krit:0,nap:'raketa',c:9,od:8},
 matica:{ime:'Matica',opis:'Leže grabeže i pljuje kiselinu.',mut:1,hp:24,ok:1,nis:66,kre:4,st:[3,5],krit:0,nap:'kiselina',boss:1},
 kovac:{ime:'Kovač',opis:'Stroj koji gradi strojeve. Rakete i obadi.',hp:30,ok:1,nis:66,kre:4,st:[4,5],krit:0,nap:'raketa',boss:1},
 jezgra:{ime:'Jezgra',opis:'Um svih strojeva. Svaki pilon daje joj 2 oklopa.',hp:44,ok:0,nis:74,kre:0,st:[4,6],krit:10,nap:'metak',boss:1}};

/* predmeti na mapi. z: 1 pola zaklona, 2 puni; v: zaklanja pogled; d: zauzima dva polja; eks: eksplodira */
const PRED={zid:{z:2,v:1,hp:7},zidic:{z:1,hp:4},beton:{z:1,hp:5},bar:{z:1,hp:3},vrece:{z:1,hp:4},auto:{z:1,hp:4,d:1,eks:1,gori:1},kont:{z:2,v:1,hp:16,d:1},sanduk:{z:1,hp:3},
 bure:{z:1,hp:1,eks:1},kamen:{z:1,hp:7},stijena:{z:2,v:1,hp:14},stablo:{z:2,hp:5},lampa:{z:1,hp:3},kanta:{z:1,hp:4},stroj:{z:1,hp:4},stupac:{z:2,v:1,hp:10},cisterna:{z:2,v:1,hp:6,eks:1},
 zaliha:{z:1,hp:999,int:'Uzmi zalihe'},skrinja:{z:1,hp:999,int:'Otvori sanduk'},reaktor:{z:2,hp:999,int:'Postavi naboj'},pilon:{z:2,hp:10,int:'Postavi naboj'}};

const RADIONICA=[
 {k:'ses',ime:'Peti ležaj',opis:'U misiju ide pet boraca.',o:40,j:0},
 {k:'oru1',ime:'Kaljene cijevi',opis:'Svo oružje: +1 šteta.',o:70,j:0},
 {k:'okl1',ime:'Ojačani prsluci',opis:'Svi borci: +2 zdravlja.',o:60,j:0},
 {k:'dim',ime:'Dimne bombe',opis:'Nova oprema za borce.',o:30,j:1},
 {k:'amb',ime:'Ambulanta',opis:'Rane zacjeljuju jednu misiju brže.',o:55,j:1},
 {k:'gra',ime:'Jače punjenje',opis:'Granate: +2 štete.',o:60,j:2},
 {k:'opt',ime:'Bolji ciljnici',opis:'Svi borci: +6 % za pogodak.',o:80,j:3},
 {k:'obu',ime:'Vježbalište',opis:'Novi ljudi dolaze s jednim činom više.',o:70,j:2},
 {k:'sest',ime:'Šesti ležaj',opis:'U misiju ide šest boraca.',o:110,j:4,treba:'ses'},
 {k:'oru2',ime:'Laserska zrna',opis:'Svo oružje: još +1 šteta.',o:140,j:7,treba:'oru1'},
 {k:'okl2',ime:'Oklop od strojeva',opis:'Svi borci: još +2 zdravlja i 1 oklop.',o:150,j:8,treba:'okl1'},
 {k:'ruk',ime:'Veći ruksaci',opis:'Po jedan komad više od svake opreme.',o:110,j:5}];

const KRAJEVI=[{ime:'Mrtvi grad',b:'#e0a34e'},{ime:'Željezna luka',b:'#6fb7c9'},{ime:'Pustoš',b:'#a9b85a'},{ime:'Ispod svega',b:'#e0604e'}];
const VRSTE={ciste:'Čišćenje',zalihe:'Zalihe',spas:'Spašavanje',sabot:'Sabotaža',obrana:'Obrana',proboj:'Proboj',vodja:'Vođa'};
/* n: veličina mape, rok: broj poteza, br: koliko zaliha, ljudi, reaktora ili poteza obrane */
const MISIJE=[
 {kr:0,v:'ciste',n:22,ime:'Prvi izlazak',tx:'Grabeži se skupljaju pred samim ulazom u sklonište. Očistite ulicu.'},
 {kr:0,v:'zalihe',n:26,rok:12,br:2,ime:'Ljekarna na uglu',tx:'U ruševinama su još dva sanduka lijekova. Vjetar nosi otrovni pepeo, pa nemate cijeli dan.'},
 {kr:0,v:'spas',n:28,br:2,ime:'Glas s radija',tx:'Dvoje ljudi javlja se iz ruševina. Nađite ih i dovedite do izlaza.'},
 {kr:0,v:'vodja',n:28,sef:'matica',ime:'Gnijezdo u tramvaju',tx:'Matica leže grabeže pod starom remizom. Dok je ona živa, grad nije naš.'},
 {kr:1,v:'proboj',n:30,rok:13,ime:'Kroz dokove',tx:'Put prema luci čuvaju strojevi. Prođite svi do druge strane prije nego što stigne pojačanje.'},
 {kr:1,v:'ciste',n:30,ime:'Skladište broj devet',tx:'Obadi nadlijeću skladište koje nam treba. Očistite ga.'},
 {kr:1,v:'obrana',n:26,br:8,ime:'Dizalica',tx:'Treba nam osam poteza da spustimo teret. Strojevi dolaze sa svih strana.'},
 {kr:1,v:'vodja',n:30,sef:'kovac',ime:'Kovačnica',tx:'Kovač ovdje sastavlja nove strojeve od starih brodova. Ugasite ga.'},
 {kr:2,v:'spas',n:32,br:3,ime:'Karavana',tx:'Karavana je zapela na cesti kroz pustoš. Troje ljudi čeka pomoć.'},
 {kr:2,v:'zalihe',n:32,rok:14,br:3,ime:'Sjeme',tx:'Na staroj farmi leže tri sanduka sjemena. Oluja pepela stiže za četrnaest poteza.'},
 {kr:2,v:'sabot',n:32,rok:13,br:2,ime:'Odašiljači',tx:'Dva odašiljača navode strojeve na naše ljude. Dignite ih u zrak.'},
 {kr:2,v:'ciste',n:32,ime:'Lovište',tx:'Grmalji i rušitelji love po istoj dolini. Neka dolina ostane prazna.'},
 {kr:3,v:'proboj',n:32,rok:14,ime:'Silazak',tx:'Našli smo ulaz u postrojenje iz kojeg je sve krenulo. Spustite se do dizala.'},
 {kr:3,v:'sabot',n:32,rok:14,br:3,ime:'Tri reaktora',tx:'Bez reaktora Jezgra nema struje za cijelu vojsku. Ugasite sva tri.'},
 {kr:3,v:'obrana',n:28,br:9,ime:'Zadnja vrata',tx:'Bušilica probija vrata Jezgre. Izdržite devet poteza.'},
 {kr:3,v:'vodja',n:32,sef:'jezgra',ime:'Jezgra',tx:'Tri pilona štite Jezgru oklopom. Srušite pilone, pa nju. Tada pepeo prestaje padati.'}];
const SPOREDNE=['Napuštena škola','Stara tržnica','Benzinska postaja','Servisni tunel','Srušeni most','Vodotoranj','Autobusni kolodvor','Radionica na rubu'];

const IMENA=[['Mare',1],['Vito',0],['Luce',1],['Grga',0],['Iva',1],['Bartol',0],['Nika',1],['Šime',0],['Dora',1],['Roko',0],['Jana',1],['Ante',0],['Tena',1],['Mislav',0],['Klara',1],['Tin',0],['Zora',1],['Lovre',0],['Petra',1],['Borna',0],['Rina',1],['Duje',0],['Ema',1],['Jakov',0]];
const NADIMCI=['Iskra','Čavao','Vrana','Gavran','Žica','Kremen','Bura','Mačak','Osa','Čelik','Sjena','Pepeljuga','Klin','Vuk','Mraz','Kopriva','Trn','Šišmiš','Munja','Granit'];
