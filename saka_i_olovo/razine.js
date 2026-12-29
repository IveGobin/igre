'use strict';
/* Šaka i olovo: gradovi, razine, junaci i protivnici. Ovdje su samo podaci. */
const TEZINE={
 lako:{n:'Lagano',hp:.8,d:.6,tok:1,ziv:4,cek:1.5,brz:.85},
 norm:{n:'Normalno',hp:1,d:1,tok:2,ziv:3,cek:1,brz:1},
 tesko:{n:'Teško',hp:1.2,d:1.35,tok:3,ziv:2,cek:.65,brz:1.15}};
/* br: brzina, sn: snaga udarca, puc: snaga metka, skok: visina skoka, kraj: završni udarac u nizu */
const JUNACI={
 vito:{n:'Vito',o:'Boksač. U svemu dobar.',br:98,sn:1,hp:100,puc:1,skok:1,kraj:'aperkat'},
 mare:{n:'Mare',o:'Brza, jača s oružjem, nježnija.',br:116,sn:.85,hp:85,puc:1.35,skok:1.12,kraj:'noga'},
 grga:{n:'Grga',o:'Spor, ali baca i najteže.',br:84,sn:1.35,hp:130,puc:.85,skok:.92,kraj:'malj',jak:1}};
/* r: razmak između hitaca, d: šteta, n: naboji */
const ORUZJA={
 P:{n:'Pištolj',r:.2,d:4,n0:30,v:420,b:'#ffe9a8'},
 B:{n:'Brzometka',r:.085,d:4,n0:90,v:470,b:'#ffd23f'},
 S:{n:'Sačmarica',r:.42,d:6,n0:26,v:400,b:'#ff9a3d'},
 L:{n:'Laser',r:.3,d:13,n0:26,v:760,b:'#5dffc8'},
 O:{n:'Plamen',r:.05,d:2.4,n0:120,v:230,b:'#ff6a2a'},
 R:{n:'Rakete',r:.62,d:24,n0:12,v:290,b:'#ff5a5a'}};

/* tez: 0 pada od svega, 1 teži, 2 ne pada; ai: način borbe; w,h,dy: veličina za pogodak */
const VRSTE={
 m:{n:'Mangup',hp:34,br:62,d:7,ai:'blizu',nap:'saka',doseg:34,naj:.42,cek:1.5,tez:0,b:100},
 n:{n:'Nožar',hp:28,br:82,d:9,ai:'blizu',nap:'noz',doseg:66,naj:.45,cek:1.9,tez:0,b:150},
 p:{n:'Strijelac',hp:28,br:58,d:9,ai:'daleko',nap:'metak',doseg:260,naj:.65,cek:2.2,tez:0,b:150},
 b:{n:'Bombaš',hp:32,br:60,d:14,ai:'daleko',nap:'bomba',doseg:240,naj:.55,cek:2.8,tez:0,b:200},
 d:{n:'Bačva',hp:96,br:44,d:15,ai:'blizu',nap:'juris',doseg:190,naj:.75,cek:2.6,tez:1,b:300,sir:1.5,vel:1.1},
 s:{n:'Štitonoša',hp:40,br:54,d:9,ai:'blizu',nap:'saka',doseg:36,naj:.5,cek:1.8,tez:0,b:250,stit:26},
 k:{n:'Mačka',hp:34,br:96,d:10,ai:'blizu',nap:'skok',doseg:135,naj:.38,cek:2,tez:0,b:250},
 r:{n:'Limeni',hp:84,br:42,d:15,ai:'blizu',nap:'zraka',doseg:200,naj:.8,cek:2.4,tez:2,b:400,rob:1,vel:1.12},
 l:{n:'Dron',hp:16,br:84,d:9,ai:'zrak',nap:'dron',doseg:80,naj:.6,cek:2.3,tez:0,b:150,rob:1,w:13,h:18,zrak:1},
 t:{n:'Kupola',hp:46,br:0,d:9,ai:'stoji',nap:'tri',doseg:400,naj:.7,cek:2.3,tez:2,b:250,rob:1,w:17,h:34},
 c:{n:'Pošiljka',hp:1,br:92,d:0,ai:'posiljka',tez:0,b:50,rob:1,w:16,h:18,zrak:1,ne:1},
 K:{n:'Kran',hp:760,boss:1,ai:'kran',d:17,tez:3,b:5000,rob:1,w:50,h:120,dy:60},
 T:{n:'Torpedo',hp:900,boss:1,ai:'torpedo',d:15,tez:3,b:6000,rob:1,w:56,h:60,dy:24},
 J:{n:'Jastreb',hp:820,boss:1,ai:'jastreb',d:14,tez:3,b:7000,rob:1,w:50,h:42,dy:26,zrak:1},
 X:{n:'Luka',hp:540,boss:1,ai:'luka',br:58,d:16,tez:3,b:4000,rob:1,w:17,h:98,vel:1.38,sir:1.25,naj:.5,doseg:46},
 U:{n:'Kuka',hp:470,boss:1,ai:'kuka',br:70,d:14,tez:3,b:4000,rob:1,w:15,h:98,vel:1.38,naj:.5,doseg:46},
 Z:{n:'Čelični Knez',hp:980,boss:1,ai:'oklop',br:34,d:18,tez:3,b:8000,rob:1,w:32,h:150,dy:28,vel:2.05,sir:1.3},
 Y:{n:'Knez',hp:560,boss:1,ai:'knez',br:96,d:14,tez:3,b:9000,w:12,h:76,vel:1.06}};

const GRADOVI=[
 {n:'Pula',o:'Banda Čelik preuzela je škver. Tvoj je brat unutra.',hr:'Fuži',b:'#5dffa0',b2:'#ffb23d',ui:'#17473f'},
 {n:'Rijeka',o:'Brod s oružjem otišao je u luku. Za njim.',hr:'Palačinke',b:'#48d8ff',b2:'#ff7a3d',ui:'#5b2f26'},
 {n:'Zagreb',o:'Novac bande vodi u neboder iznad tračnica.',hr:'Štrukli',b:'#ffd23f',b2:'#4f9dff',ui:'#1f3c70'},
 {n:'Split',o:'Riva svijetli, a na njoj čekaju dva brata od čelika.',hr:'Soparnik',b:'#ff5f9e',b2:'#3fe0d0',ui:'#6d2748'},
 {n:'Dubrovnik',o:'Knez je iza zidina. Nema više kamo.',hr:'Rozata',b:'#ff5436',b2:'#ffcf6b',ui:'#70241c'}];

/* v: vrsta kulise, kul: redoslijed kulisa, pod: tlo, neb: nebo, val: [mjesto, skupine], or: oružja iz pošiljki, kom: niz udaraca za zvjezdicu
   haz: [vrsta, mjesto, dubina] - para i struja rade u ritmu, auto prolazi ulicom */
const RAZINE=[
 {g:0,n:'Pod Arenom',kul:'arena kuca arena kafic kuca',pod:'kamen',neb:['#0c1a35','#28406b','#e07a4a'],or:'B',kom:15,
  val:[[330,'mm/m'],[725,'mm/mm'],[1120,'mp/m/m'],[1515,'mm/pm'],[1910,'mmp/mm/p']]},
 {g:0,n:'Uske ulice',kul:'kuca kafic kuca mural kuca',pod:'kamen',neb:['#0a1430','#1e2f5c','#5a4a7a'],or:'SB',kom:18,kisa:1,
  val:[[330,'mn/m'],[725,'nm/p/m'],[1120,'nn/mm/p'],[1515,'mm/nm'],[1910,'pp/nm/n'],[2305,'mnp/nm/pn']]},
 {g:0,n:'Vrata škvera',kul:'hala dizalica kont hala dizalica',pod:'beton',neb:['#0a1a2c','#17405a','#3f8a7a'],or:'BS',kom:21,
  val:[[330,'mmn/m'],[725,'d/mm'],[1120,'pm/nm/p'],[1515,'dn/mm'],[1910,'dp/m/nn'],[2305,'mnm/dn/pp']]},
 {g:0,n:'Kran',kul:'dizalica kont dizalica',pod:'beton',neb:['#081426','#123a4c','#2f7a6a'],or:'BSB',kom:24,sef:1,
  val:[[330,'mnm/pm'],[725,'dm/np/m'],[1120,'K']]},

 {g:1,n:'Kontejneri',kul:'kont dizalica kont hala kont',pod:'beton',neb:['#1a1226','#5a2c3c','#ff8a4a'],or:'SO',kom:21,haz:[['auto',900,40],['auto',1600,30]],
  val:[[330,'mb/m'],[725,'mm/bn/p'],[1120,'dn/p/mm'],[1515,'bb/nm/n'],[1910,'bbm/mn/d'],[2305,'dpb/nm/bp']]},
 {g:1,n:'Tvornica torpeda',kul:'hala cijevi hala cijevi',pod:'resetka',neb:['#20120f','#4a241c','#8a4428'],or:'OB',kom:24,unutra:1,haz:[['para',520,22],['para',610,56],['para',980,40],['para',1340,18],['para',1420,60],['para',1760,40]],
  val:[[330,'sm/m'],[725,'ns/m/p'],[1120,'sb/nn/m'],[1515,'ds/pn'],[1910,'dsm/p/bn'],[2305,'ss/dbn/sp']]},
 {g:1,n:'Teretni vlak',kul:'brda kont brda hala dizalica',pod:'vagon',neb:['#12142e','#3a2a55','#d8684a'],or:'SRB',kom:27,voz:210,
  val:[[0,'nm/m'],[0,'pnm/s'],[0,'bn/mm/p'],[0,'ds/n/bm'],[0,'sp/nn/d'],[0,'nnp/dbm/sb']]},
 {g:1,n:'Torpedo',kul:'dizalica more dizalica',pod:'beton',neb:['#150f24','#4d2536','#ff6f3d'],or:'RSB',kom:27,sef:1,
  val:[[330,'snm/bp'],[725,'db/sn/pp'],[1120,'T']]},

 {g:2,n:'Kolodvor',kul:'kolodvor zgrada izlog zgrada blok',pod:'asfalt',neb:['#0b1530','#22386e','#6a78b0'],or:'BL',kom:24,kisa:1,haz:[['auto',820,50],['auto',1500,30]],
  val:[[330,'km/m'],[725,'kn/mp/k'],[1120,'kk/sm/p'],[1515,'db/km'],[1910,'bkd/ns'],[2305,'kkm/pnd/sk']]},
 {g:2,n:'Pothodnik',kul:'plocice izlog plocice plocice',pod:'plocice',neb:['#10141c','#1c2836','#3a5068'],or:'SO',kom:27,unutra:1,haz:[['struja',560,24],['struja',960,54],['struja',1040,20],['struja',1700,40],['struja',1780,60]],
  val:[[330,'nnk/m'],[725,'lm/lk/n'],[1120,'sd/n/kl'],[1515,'kp/lb'],[1910,'llp/km/s'],[2305,'dkb/lns/kk']]},
 {g:2,n:'Krov trinaestice',kul:'zgrada blok izlog zgrada blok',pod:'tramvaj',neb:['#0a1026','#1c2c60','#b06a5a'],or:'LBR',kom:30,voz:190,kisa:1,
  val:[[0,'km/n'],[0,'llk/m'],[0,'npk/m/l'],[0,'dl/kb/n'],[0,'sk/ln/p'],[0,'kkn/lsd/kp']]},
 {g:2,n:'Jastreb',kul:'krov krov',pod:'krov',neb:['#0a0f2a','#232a66','#8a5a90'],or:'RLB',kom:30,sef:1,kisa:1,
  val:[[330,'klk/pd'],[725,'sl/kb/nn'],[1120,'J']]},

 {g:3,n:'Riva',kul:'palme kafic palaca palme palaca',pod:'kamen',neb:['#2a1240','#a03a68','#ffb26b'],or:'SL',kom:27,
  val:[[330,'kr/m'],[725,'mnp/r/k'],[1120,'bkk/m/s'],[1515,'rl/nn'],[1910,'rs/ln/kp'],[2305,'drk/pmn/sl']]},
 {g:3,n:'Podrumi palače',kul:'svod svod stupovi svod',pod:'kamen',neb:['#1c1018','#3a2028','#6a3a34'],or:'OS',kom:30,unutra:1,haz:[['struja',540,40],['para',900,20],['para',980,58],['struja',1360,24],['struja',1740,54]],
  val:[[330,'tn/m'],[725,'ssk/n/b'],[1120,'rt/kb/n'],[1515,'dk/ss'],[1910,'ddn/k/tp'],[2305,'trs/knb/ds']]},
 {g:3,n:'Trajekt',kul:'more more otok more',pod:'paluba',neb:['#1c1244','#7a2f6a','#ff9a5c'],or:'LRB',kom:33,voz:60,
  val:[[0,'pkm/n'],[0,'llr/k'],[0,'nnk/sb/l'],[0,'rd/l/kp'],[0,'tk/nn/r'],[0,'rkk/pdl/sb']]},
 {g:3,n:'Luka i Kuka',kul:'stupovi palaca stupovi',pod:'kamen',neb:['#200e38','#702a5c','#f0705a'],or:'BLSR',kom:33,sef:1,
  val:[[330,'rkn/sp'],[725,'ds/kk/r'],[1120,'XU']]},

 {g:4,n:'Vrata od Pila',kul:'bedem kuca bedem stradun kuca',pod:'kamen',neb:['#160a1e','#5a1c2c','#ff6a3a'],or:'BR',kom:30,
  val:[[330,'rkm/n'],[725,'tss/n/k'],[1120,'dkk/pl/r'],[1515,'bs/rn/l'],[1910,'rbn/rm/kk'],[2305,'dds/kkp/r']]},
 {g:4,n:'Stradun',kul:'stradun kafic stradun kuca stradun',pod:'kamen',neb:['#120a24','#3a1a44','#a03a4a'],or:'LOS',kom:33,kisa:1,haz:[['auto',960,40],['auto',1700,24]],
  val:[[330,'kkn/m'],[725,'rrl/m/k'],[1120,'dbk/tp/n'],[1515,'kk/sl/p'],[1910,'ssr/nk/b'],[2305,'rdl/kbk/s'],[2700,'rrk/dnp/tk']]},
 {g:4,n:'Na zidinama',kul:'zidine zidine bedem zidine',pod:'kamen',neb:['#1a0a18','#7a2028','#ff8a40'],or:'RLB',kom:36,haz:[['para',1000,30],['struja',1400,50],['para',2100,40]],
  val:[[330,'tkr/n'],[725,'lll/dk/s'],[1120,'rst/bn/k'],[1515,'dd/kp/l'],[1910,'ddr/kk/p'],[2305,'trk/lbs/n'],[2700,'rrd/kkn/sp']]},
 {g:4,n:'Knez',kul:'bedem zidine bedem',pod:'kamen',neb:['#14060f','#6a1420','#ff5a30'],or:'RSLB',kom:36,sef:1,
  val:[[330,'rkd/st'],[725,'rr/kl/sb'],[1120,'Z']]}];
