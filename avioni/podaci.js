/* Avioni: avioni, oružje, oprema i misije. Težina i cijene ugađaju se ovdje. */
const AVIONI=[
{n:'Levant',tip:'Višenamjenski lovac',op:'Uravnotežen. Top se širi u lepezu.',v:2.35,okl:1,orz:['bombe','rakete','harpun','gromobran']},
{n:'Jugo',tip:'Teški jurišnik',op:'Spor i tvrd. Uz top sam ispušta male bombe.',v:1.95,okl:.72,orz:['bombe','napalm','grozd','harpun','gromobran']},
{n:'Maestral',tip:'Presretač',op:'Najbrži i najkrhkiji. Kasnije puca i unatrag.',v:2.85,okl:1.1,orz:['bombe','rakete','grozd','harpun','gromobran']},
{n:'Lebić',tip:'Dvokrilac',op:'Spor naprijed, ali okretan i teško ga je pogoditi.',v:1.55,vy:2.7,hb:.6,okl:1.05,orz:['bombe','rakete','grozd','gromobran'],kljuc:1}];
/* c = cijena, n = komada, cd = razmak između dva ispaljivanja */
const ORUZJE={
bombe:{ime:'Bombe',c:800,n:36,cd:16,op:'Padaju u luku. Za brodove i tenkove.'},
napalm:{ime:'Napalm',c:1500,n:18,cd:26,op:'Vatra se razlije po tlu i nastavi gorjeti.'},
rakete:{ime:'Navođene',c:1800,n:26,cd:18,op:'Po dvije odjednom, same traže metu.'},
grozd:{ime:'Grozd',c:2200,n:16,cd:28,op:'Rasprsne se pred metom na osam komada.'},
harpun:{ime:'Harpun',c:2600,n:14,cd:30,op:'Teška raketa za velike mete.'},
gromobran:{ime:'Gromobran',c:3600,n:5,cd:70,op:'Briše metke s neba i pogađa sve na zaslonu.'}};
const OPREMA={
stit:{ime:'Štit',c:1200,op:'Upija prva tri pogotka.'},
spremnik:{ime:'Dodatni spremnik',c:1000,op:'Trećina energije više.'},
streljivo:{ime:'Više streljiva',c:700,op:'Pola oružja više.'},
top:{ime:'Pojačan top',c:2800,op:'Top odmah jači za razinu.'}};
const ZARADA=.42; /* umnožak novca za oborene */
const TRAJE={nav:600,roj:540,rad:900}; /* trajanje pokupljenih raketa, 60 = sekunda */
const PAUZA=1.8; /* koliko se rjeđe puca na tebe; veće = manje metaka */
const METAKA=li=>9+floor(li*.36); /* najviše neprijateljskih raketa u zraku, uz veliku metu još 4 */
const HPMETE=1.45; /* izdržljivost velikih meta */
/* trajna poboljšanja: vrijede za sve avione i ostaju i nakon kampanje; c = cijena po razinama */
const TRAJNO={
motor:{ime:'Jači motor',c:[1500,3000,5000],op:'Avion je 6 % brži po razini.'},
oklop:{ime:'Deblji oklop',c:[1500,3000,5000],op:'Pogoci bole 10 % manje po razini.'},
tank:{ime:'Veći spremnik',c:[1200,2500,4000],op:'Deset posto energije više po razini.'},
cijev:{ime:'Bolji top',c:[2000,3500,6000],op:'Hici topa 8 % jači po razini.'}};
const POW=[4,6,8,11,14]; /* koliko oznaka P treba za iduću razinu topa */
const TEZ=[{n:'Lako',k:.72,l:4},{n:'Normalno',k:1,l:3},{n:'Teško',k:1.35,l:2}];
const TROSAK=.62; /* energije u sekundi */
const POCETAK=1500;

/* ev: "vrijeme[xbroj/razmak] vrsta argumenti"; r = slučajna visina ili (na kraju) nosi oznaku P */
const LV=[
{n:'Otvoreno more',meta:'Raketna krstarica Morski vuk',T:66,sp:1.3,kind:'more',key:45,bpm:132,
 bf:'Crni val zatvorio je pomorske putove. Njihova krstarica drži cijeli zaljev na nišanu. Probij pratnju i pošalji je na dno.',
 ev:`2 lov 70 5 s;5 lov 180 5 s;8 cam;10 lov 60 5 d;12x2/2 cam;14 heli 90 r;17 lov 200 5 u;19x4/.6 pres r;22 tra 70;24x3/1.6 cam;26 heli 70;27 heli 140 r;30 bom 90;34 lov 130 6 s;36x3/1.4 cam;38 sus 60;39 sus 180;42 tra 90;44 heli 110 r;46 lov 60 5 d;47 lov 200 5 u;50x5/.5 pres r;53x3/1.2 cam;55 bom 120;59 heli 80;60 heli 150 r;62 tra 60`},
{n:'Oluja nad tjesnacem',meta:'Bombarder Crni galeb',T:68,sp:1.4,kind:'oluja',key:43,bpm:136,
 bf:'Kroz oluju prema obali leti bombarder veličine nogometnog igrališta. Čuvaj se munja: prije udara nebo zatitra.',
 ev:`2 lov 100 6 s;5x3/2 mun;7 pres 80;8 pres 180;11x3/1.5 cam;13 lov 190 5 u r;15 mun;17 heli 80;18 heli 150 r;21 tra 100;22x4/1.2 mun;26 bom 80;30x5/.5 dron r;33 sus 80;34 sus 160;37 lov 60 6 d;39x3/1.1 mun;41 tra 70;43x2/2 cam;44 heli 120 r;47 bom 140;50x4/.9 mun;52x6/.45 pres r;56 lov 130 7 s;58 sus 130;60x6/.5 dron r;63 tra 90;64x2/1 mun`},
{n:'Koraljni otoci',meta:'Leteći čamac Albatros',T:70,sp:1.4,kind:'tropi',key:48,bpm:134,
 bf:'Palme, laguna i leteći čamac pun raketa. Albatros slijeće na vodu da napuni spremnike i opet uzlijeće. Gađaj mu nos.',
 ev:`2 klip 80 5;5 lov 180 5 s;8 cam;11 dvo 100;14x4/.6 pres r;17 heli 80 r;19x2/1.6 cam;22 tra 80;25 klip 150 6;28 bal 90;29 bal 140 r;32 sus 60;33 sus 180;36 dvo 140;39x3/1.3 cam;42 lov 60 6 d;45 bom 100;49 heli 70;50 heli 150 r;53 tra 110;56 klip 100 6;59x5/.5 dron r;62x2/1.2 cam;65 dvo 90`},
{n:'Naftna polja',meta:'Kopneni tenk Behemot',T:70,sp:1.4,kind:'pustinja',key:40,bpm:128,
 bf:'Zauzeli su naftna polja i izgradili tenk koji ne stane ni u jednu garažu. Tlo vrvi oklopom, ponesi nešto što pada.',
 ev:`2 lov 80 5 d;4x3/1.4 tenk;8 pvo;9 tor;11 tenk;12 lov 60 5 s;14 rak;16 tra 80;18x3/1 pvo;20 heli 90 r;22 tor;23x3/1.2 tenk;26 kamion;28 bom 70;31 rak;32 pvo;33 tor;35x4/.6 pres r;38 bunk;42 tra 60;44x3/1 tenk;46 kamion;47 heli 70;48 heli 130 r;50 tor;51 rak;53x3/.9 pvo;56 lov 120 7 s;58 bunk;61 tra 90;63x3/1 tenk;65 rak`},
{n:'Zelena delta',meta:'Teški helikopter Stršljen',T:70,sp:1.5,kind:'delta',key:38,bpm:126,
 bf:'U delti im je skrivena baza helikoptera. Najveći se zove Stršljen i ne voli goste. Rušit će se na tebe, budi uvijek u pokretu.',
 ev:`2 heli 70;3 heli 150 r;6x3/1 pvo;9 lov 60 6 d;12 rak;13x3/1.3 heli r;17 bal 120;18 bal 80;20 tra 100;22x5/.5 dron r;25 kamion;26x3/.9 pvo;29 bom 90;33 bunk;35 sus 70;36 sus 190;38x3/1.4 heli r;42 tra 70;44 rak;45 rak;47x3/.9 bal r;50 lov 180 6 u;52 kamion;53x4/.8 tenk;57 heli 60;58 heli 160 r;60 bom 120;63 tra 80;64x6/.45 dron r`},
{n:'Ledeni fjord',meta:'Podmornica Narval',T:72,sp:1.5,kind:'fjord',key:50,bpm:122,
 bf:'Podmornica Narval vreba ispod leda s punim silosima. Na površinu izlazi samo da puca. Tada je tvoja.',
 ev:`2 lov 140 6 s;5x3/1.2 pro;8x2/1.6 cam;10 bal 90 r;12x5/.5 pres r;15x3/.9 pro;18 tra 90;20 heli 80;21 heli 150 r;24 bom 80;27x4/.8 pro;30x3/1.3 cam;33 sus 60;34 sus 130;35 sus 200;38 lov 60 7 d;41 tra 120;43x4/.7 bal r;47x5/.7 pro;49 heli 100 r;52 bom 60;53 bom 160;58x3/1 cam;60 lov 200 7 u;62 tra 80;64x6/.45 pres r;68x3/.7 pro`},
{n:'Dolina faraona',meta:'Cepelin Faraon',T:72,sp:1.5,kind:'egipat',key:41,bpm:130,
 bf:'Iznad piramida visi cepelin dug kao tri nogometna igrališta. Sfinga ga gleda već tjednima i nije oduševljena. Gađaj gondolu.',
 ev:`2 lov 90 6 s;5x3/1.3 tenk;9 pvo;10 rak;13 klip 80 5;16 kamion;17x2/1 pvo;20 tra 90;22 bunk;25 dvo 120;28 sus 70;29 sus 180;32x3/1.1 tenk;35x5/.5 pres r;38 heli 70;39 heli 150 r;42 rak;43 kamion;45 bom 80;49 tra 110;51x3/.9 pvo;54 dvo 90;57 lov 130 7 s;60 bunk;61x3/1 tenk;64 klip 120 5;67 rak`},
{n:'Grad bez svjetla',meta:'Oklopni vlak Grom',T:72,sp:1.7,kind:'grad',key:41,bpm:140,
 bf:'Kroz okupirani grad noću vozi vlak s tračničkim topom. Crvena crta pokazuje kamo će opaliti. Nemoj biti ondje.',
 ev:`2 lov 80 6 s;4x3/1 pvo;7x4/.6 dron r;10 kamion;11 heli 80 r;13 rak;14 bunk;17x3/.9 pvo;19 tra 90;21x5/.45 pres r;24 bom 100;27x3/.9 tenk;30 sus 80;31 sus 180;33 lov 60 7 d;35 rak;36 rak;38 kamion;40 tra 70;42 bunk;44x4/.9 heli r;49x4/.7 pvo;52x8/.4 dron r;56 bom 80;58 rak;60 lov 130 8 s;62 tra 110;64x3/.8 tenk;66 sus 100;67x4/.5 pres r`},
{n:'Izgubljeni grad',meta:'Hodač Tarantula',T:72,sp:1.5,kind:'prasuma',key:39,bpm:124,
 bf:'U ruševinama starog grada nešto hoda na šest nogu i ruši hramove. Zraka iz oka reže i kamen. Kad se crta upali, makni se.',
 ev:`2 heli 80;3 heli 150 r;6x3/1 pvo;9 klip 70 5;12 bunk;14x4/.7 dron r;18 tra 90;20 rak;21 kamion;23x3/1.3 heli r;27 dvo 110;30x3/1 tenk;34 bal 90;35 bal 140 r;38 lov 60 6 d;41 bunk;43 sus 60;44 sus 180;47 bom 90;51 tra 70;53x2/1 rak;56 klip 140 6;59x6/.45 dron r;62 dvo 90;64x3/1 pvo;67 heli 120 r`},
{n:'Rub neba',meta:'Nevidljivi lovac Sjena',T:66,sp:2.6,kind:'strato',key:47,bpm:154,
 bf:'Na dvadeset tisuća metara čeka njihov najbolji pilot u lovcu koji radar ne vidi. Ovo je dvoboj. Kad nestane, slušaj crvenu crtu.',
 ev:`2 lov 135 7 s;5x5/.5 pres r;8 sus 70;9 sus 190;11x4/.8 pro;14 lov 50 7 d;15 lov 210 7 u;18 tra 100;20 bom 80;21 bom 180;26x8/.35 pres r;30x4/.6 bal r;33 sus 60;34 sus 130;35 sus 200;38 tra 140;40x6/.6 pro;43 lov 130 8 s;46x8/.4 dron r;50 bom 120;53 sus 90;54 sus 170;56 tra 80;58x10/.3 pres r;62 lov 60 7 d;63 lov 200 7 u`},
{n:'Srce Crnog vala',meta:'Nebeska tvrđava',T:78,sp:1.6,kind:'tvrdjava',key:42,bpm:146,
 bf:'Njihova baza i u njoj leteća tvrđava, spremna za uzlet. Ako poleti, gotovo je. Sve što imamo ide s tobom. Vrati se.',
 ev:`2 lov 80 6 s;3 lov 180 6 s;5x4/.7 pvo;8 bunk;9 bunk;12 rak;13 rak;15x5/.4 pres r;18 tra 90;20 bom 70;21x4/.8 tenk;25x3/1 heli r;28x4/.7 pro;31 sus 70;32 sus 190;34 bunk;35x5/.6 pvo;39 tra 110;41 bom 60;42 bom 150;46x8/.4 dron r;50 lov 130 8 s;52x4/.8 rak;56x3/.9 heli r;59 tra 80;61x5/.6 pro;64 sus 60;65 sus 130;66 sus 200;68x5/.6 tenk;70 bom 90;73 tra 100;74x8/.35 pres r`}];
/* stari avioni po misijama: dvokrilac (dvo) uvijek nosi štit ili rakete */
['20 dvo 110;40 klip 90 4;57 dvo 160','12 klip 110 4;29 dvo 130;45 dvo 90','','25 dvo 80;41 klip 110 5;60 dvo 130','16 klip 80 4;31 dvo 110;56 klip 150 5','23 dvo 110;40 klip 90 5;59 dvo 120','','16 dvo 90;34 dvo 150;53 klip 100 5','','24 dvo 120;48 klip 100 5','17 dvo 100;36 klip 120 6;55 dvo 110'].forEach((e,i)=>{if(e)LV[i].ev+=';'+e});
for(const l of LV)l.list=l.ev.split(';').flatMap(s=>{const[a,n,...r]=s.trim().split(/\s+/),m=a.match(/^([\d.]+)(?:x(\d+)\/([\d.]+))?$/),o=[];for(let i=0;i<(+m[2]||1);i++)o.push([+m[1]+i*(+m[3]||0),n,r]);return o}).sort((a,b)=>a[0]-b[0]);
