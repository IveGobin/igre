/* Helikopteri: podaci o misijama, protivnicima i težinama. */
'use strict';
const MISIJE=[
{ime:'Prvi let',mjesto:'Lutansko otočje',par:240,sjeme:12,
 opis:['Postrojbe generala Kordasa noćas su zauzele Lutansko otočje. Radar na vrhu glavnog otoka navodi njihove rakete, pa nitko drugi ne može prići.','Uništi radar i njegovu obranu. Na dva otočića čekaju ribari kojima je brod potopljen. Ukrcaj ih vitlom i dovedi u bazu.'],
 etape:[[{t:'unisti',g:'R',ime:'Radarski položaj na vrhu',kad:'Položaj na vrhu je uništen.'},{t:'spasi',ime:'Spasi ribare',ljudi:[[61,129.5,3],[128,88,3]]}],[{t:'sef',sef:'patrolni',ime:'Uništi patrolni brod',najava:'Patrolni brod ide prema bazi. Zaustavi ga južno od otoka.',x:100,y:122,r:12.6,q:-2.6}]],
 dodatno:[{t:'unisti',g:'I',ime:'Raketni položaj na istočnom otoku'}],
 otoci:[[74,70,41],[28,110,19],[119,30,21],[22,40,12],[62,131,10],[127,88,11],[100,122,8]],
 brda:[[72,68,19,4.6],[62,56,12,2.6],[86,74,11,2.2],[119,27,12,3.2],[27,111,11,1.9],[22,39,8,1.6]],
 baza:[92,92],
 sela:[{x:66,y:95,r:8,crkva:1},{x:47,y:73,r:7},{x:90,y:45,r:7,crkva:1},{x:118,y:36,r:5}],
 ceste:[{t:[[88,92],[78,97],[66,95],[54,88],[47,73],[50,58],[62,45],[76,42],[90,45],[101,56],[104,70],[100,84],[92,90]],s:.42},
  {t:[[66,95],[67,102],[64,108]],s:.3,zem:1},{t:[[47,73],[40,72],[33,71]],s:.34},{t:[[110,36],[118,36],[125,32]],s:.3,zem:1},{t:[[28,118],[30,110],[26,104]],s:.26,zem:1},{t:[[90,45],[92,38],[90,31]],s:.3,zem:1}],
 polja:[[78,89,5,3.4,.15,0],[72,86,4.5,3.2,.1,1],[80,102.5,5,3,-.2,2],[97,48,4,3,.8,1],[96,41.5,4.6,3,.6,0],[83,49.5,4,2.8,.2,2],[55,80,4,2.8,1.1,1],[58,95,3.6,2.6,.5,0],[113,41,3.4,2.4,.2,2]],
 molovi:[[33.5,71,-1,.0],[66,95,.0,1],[125,32,1,.0]],
 posebno:[['svjetionik',30,112],['skladiste',44,67,.4,1],['skladiste',41,69.5,.4,0]],
 oznake:[[60,104,'Južna uvala'],[28,111,'Svjetionik'],[40,72,'Luka'],[67,63,'Vrh otoka'],[118,33,'Istočni otok'],[101,58,'Obalna cesta']],
 /* gola, utabana mjesta u šumi: x, y, polumjer */
 polozaji:[[60,105,3.2],[41.5,76.5,3],[67,63,3.4],[93,50,2.8],[115,30,3.2],[32,107,2.8],[106,76,3],[53,52,2.8],[78,52,2.6],[72,110,2.2],[61,129.5,2.4],[128,88,2.4]],
 /* vrsta, x, y; patrole: vrsta, 'c'+cesta, početni udio puta, dosega udjela */
 neprijatelji:[['radar',66,61.6,{g:'R'}],['raketni',68.4,64,{g:'R'}],['pz',65.2,64.6,{g:'R'}],['raketni',114.2,29,{g:'I'}],['radar',116.4,31.2,{g:'I'}],['dzip',116.5,27.8],['pz',60,106],['pz',93.6,50.6],['tenk',42,77],['tenk',105.6,76.4],['dzip','c0',.25,.12],['dzip','c0',.55,.10],['dzip',61.8,103.6],
  ['vojnici',58.5,104],['vojnici',41.6,75.8],['vojnici',92,48.8],['vojnici',107,74.6],['vojnici',117.5,37.6],['vojnici',78,52]],
 zalihe:[['G',72,110],['G',79.3,52.4],['G',121,35.5],['G',25.5,113.5],['S',54.3,51],['S',106.8,77.8],['S',100,121],['G',125,92],['O',40.4,77.8],['O',113.4,31.4],['O',76.6,51.4]]},
{ime:'Slijepi radar',mjesto:'Zapadna obala',par:420,sjeme:31,
 opis:['Kordas drži obalu s tri radara: dva su na brdima, treći na otoku. Dok rade, naši kamioni s lijekovima ne mogu iz baze.','Uništi sva tri radara, zatim prati konvoj cestom do gradića Borik na zapadu. Cesta je puna zasjeda.'],
 etape:[[{t:'unisti',g:'R',ime:'Uništi radare',kad:'Obala je slijepa. Konvoj kreće iz baze.'}],[{t:'prati',ime:'Prati konvoj',c:0,od:[124,67.2],do:[20,62],valovi:[[.14,[['dzip','ispred',46],['dzip','ispred',52]]],[.36,[['vojnici',66,62.6],['dzip','ispred',44]]],[.55,[['tenk','ispred',40],['dzip','iza',34]]],[.76,[['dzip','ispred',40],['dzip','ispred',45],['vojnici',26,69]]]]}],[{t:'sef',sef:'baterija',ime:'Uništi raketnu bateriju',najava:'Kordas šalje pokretnu raketnu bateriju. Na unutarnjoj je cesti.',c:1,od:.16,do:.86}]],
 dodatno:[{t:'unisti',g:'T',ime:'Tenkovi na unutarnjoj cesti'}],trava:[1.10,1.0,.86],kopno:[72,84,.12,-1],
 otoci:[[58,120,13],[104,116,9],[20,112,8]],brda:[[66,38,17,4.4],[104,34,14,3.6],[28,40,13,3.4],[132,30,14,4],[58,120,8,1.3],[6,20,16,4]],
 baza:[120,62],sela:[{x:84,y:62,r:8,crkva:1},{x:50,y:64,r:7},{x:16,y:60,r:8,crkva:1},{x:88,y:22,r:6}],
 ceste:[{t:[[172,58],[140,60],[127,66],[112,68],[98,62],[84,62],[70,66],[50,64],[34,68],[16,60],[-4,56],[-28,50]],s:.42},{t:[[84,62],[86,48],[84,34],[88,22],[74,14],[54,16],[44,26],[46,44],[50,64]],s:.36},{t:[[88,22],[106,16],[126,14],[172,10]],s:.32},{t:[[54,121],[60,119],[64,114]],s:.26,zem:1},{t:[[44,26],[30,22],[18,28],[16,44],[16,60]],s:.3,zem:1}],
 polja:[[92,54,5,3.4,.1,0],[78,55,4.5,3.2,.1,1],[76,70.5,4.5,3,.1,2],[58,57,5,3.2,.1,0],[43,58,4,3,.2,1],[24,54,4.5,3,0,0],[22,66,4,3,.2,2],[96,27,4,3,.3,0],[81,26,3.6,3,0,1],[106,57,4.4,3,0,2]],
 molovi:[[50,64,0,1],[16,60,0,1]],posebno:[['skladiste',90,68,.2,1],['cisterna',55,70,0,0]],oznake:[],
 polozaji:[[66,38.5,4.2],[28,41,4.2],[58,119,4.2],[100,30,2.6],[40,38,2.4]],
 neprijatelji:[['radar',66,37,{g:'R'}],['raketni',68.6,40],['pz',63.4,40.4],['vojnici',66,41],['radar',28,39.4,{g:'R'}],['raketni',30.4,42.4],['pz',25.6,42.6],['vojnici',28.4,43.4],['radar',57,117,{g:'R'}],['pz',61,121.6],['pz',55,121],['vojnici',58.6,119.4],
  ['tenk','c1',.30,.06,{g:'T'}],['tenk','c1',.62,.07,{g:'T'}],['dzip','c1',.15,.10],['dzip','c1',.48,.12],['dzip','c4',.35,.15],['dzip','c0',.62,.08],['vojnici',100,30],['vojnici',40,38],['pz',101.6,31],['vojnici',86,26]],
 zalihe:[['G',96,67],['G',40,61.4],['G',64,122.5],['G',74,18],['S',70,71],['S',31,62],['S',55,117.2],['O',54,71.5],['O',90.6,32]]},
{ime:'Zarobljena luka',mjesto:'Luka Zaljev',par:420,sjeme:47,
 opis:['Luka je u neprijateljskim rukama, a u skladištu na obali zatvoreni su radnici. Mještani iz sela na sjeveru spremni su ih osloboditi, ali im treba oprema.','Dostavi teret mještanima i razbij obranu luke. Kad krenu u napad, čuvaj skladište, a zatim izvuci ranjene.'],
 etape:[[{t:'teret',ime:'Dostavi opremu mještanima',od:[116.5,113.4],do:[30.5,40.5]},{t:'unisti',g:'L',ime:'Razbij obranu luke',kad:'Obrana luke je razbijena.'}],[{t:'brani',ime:'Čuvaj skladište',sto:'Skladište',x:57,y:66,h:1000,d:75,valovi:[[9,[['dzip','c0',52,100,-1],['dzip','c0',53,50,1]]],[22,[['dzip','c1',36,66,-1],['vojnici',50,60]]],[36,[['tenk','c0',51,94,-1],['dzip','c1',30,62,-1]]],[52,[['dzip','c0',50,98,-1],['dzip','c0',53,50,1],['vojnici',55,76]]]]}],[{t:'spasi',ime:'Izvuci ranjene radnike',ljudi:[[59.6,72.8,6]]}],[{t:'sef',sef:'razarac',ime:'Potopi razarač',najava:'Razarač Orlov ulazi u zaljev. Ne daj mu da priđe luci.',x:81,y0:58,y1:100,ulaz:136}]],
 dodatno:[{t:'unisti',g:'O',ime:'Radar na sjevernom otoku'}],trava:[.92,1,.98],kopno:[60,70,-1,.06],uvale:[[66,40,9]],
 otoci:[[112,112,19],[118,40,12],[96,12,8],[130,76,7]],brda:[[18,62,15,4],[22,112,14,3.6],[30,16,13,3.4],[112,122,8,1.5],[118,40,7,1.6]],
 baza:[111,110],sela:[{x:36,y:66,r:9,crkva:1},{x:38,y:92,r:8},{x:26,y:34,r:7,crkva:1},{x:119,y:42,r:4}],
 ceste:[{t:[[53,48],[52,60],[52,72],[52,86],[50,98],[46,112],[44,130],[46,172]],s:.44},{t:[[52,72],[44,68],[36,66],[26,60],[10,56],[-28,52]],s:.38},{t:[[36,66],[32,50],[26,34],[24,18],[20,-28]],s:.34},{t:[[52,86],[38,92],[24,92],[8,96],[-28,100]],s:.34},{t:[[114,44],[119,42],[122,36]],s:.26,zem:1}],
 polja:[[44,56,4.4,3.4,0,1],[20,42,5,3.4,.2,0],[34,28,4.4,3,.1,2],[28,76,5,3.4,0,0],[30,100,4.6,3.2,.1,1],[38,116,5,3.2,0,0],[14,82,5,3.4,.1,2]],
 betoni:[[59,73,10,38,0,8]],molovi:[[63,62,1,0],[63,84,1,0]],
 posebno:[['skladiste',57,60,PI/2,0],['skladiste',57,66,PI/2,2],['skladiste',57,80,PI/2,1],['kontejneri',61,69,0,1],['kontejneri',61,76,0,2],['kontejneri',58,88,PI/2,3],['kontejneri',61.4,56.5,0,4],['dizalica',62.6,66,0,0],['dizalica',62.6,80,0,0],['cisterna',56,54.5,0,0],['teretnjak',67.4,73,PI/2,0]],oznake:[],
 polozaji:[[30.5,40.5,2.6],[40,79,3],[46,104,2.6],[120,38,3.4],[116.5,113.4,1.5],[70,20,1]],
 neprijatelji:[['pz',59.4,62.6,{g:'L'}],['pz',59.6,84.6,{g:'L'}],['raketni',59.4,72.6,{g:'L'}],['raketni',40,79,{g:'L'}],['tenk','c0',.20,.05,{g:'L'}],['tenk','c0',.05,.03,{g:'L'}],['dzip','c0',.3,.1],['dzip','c1',.15,.10],['dzip','c3',.2,.12],['vojnici',56.4,70.6],['vojnici',60,88.6],['vojnici',42,80.6],['vojnici',46,104],['pz',45,105.6],
  ['radar',119,37,{g:'O'}],['raketni',121.6,39.4,{g:'O'}],['vojnici',120,41]],
 zalihe:[['G',48,54],['G',46.5,95],['G',114,46],['G',98,14],['S',48.4,76.6],['S',55.6,91],['S',105,119],['O',47.6,90.4],['O',55.6,52],['O',116,118]]}
];
const TEZINE=[{ime:'Lako',steta:.6,zivot:.85,tempo:1.35,gorivo:.75,helija:4,cilj:.6},{ime:'Srednje',steta:1,zivot:1,tempo:1,gorivo:1,helija:3,cilj:.85},{ime:'Teško',steta:1.4,zivot:1.2,tempo:.8,gorivo:1.15,helija:2,cilj:1}];
/* ž život, r polumjer, d domet, tempo između paljbi, n metaka u rafalu, š šteta, v brzina metka; top = koliko mu šteti obični top */
const VRSTE={vojnici:{ime:'Pješaci',z:10,r:.5,d:7.5,t:2,n:3,s:2,v:15,top:1,bod:50},dzip:{ime:'Džip',z:44,r:.7,d:9,t:1.8,n:5,s:3,v:17,top:1,bod:100,kup:1},tenk:{ime:'Tenk',z:260,r:.95,d:9.5,t:2.6,n:1,s:16,v:16,top:.35,bod:300,kup:1,cilj:1},
 pz:{ime:'Protuzračni top',z:130,r:.9,d:11.5,t:2.1,n:6,s:5,v:20,top:.8,bod:250,kup:1,cilj:1},raketni:{ime:'Raketni položaj',z:170,r:1,d:10,dR:16,t:6,n:1,s:30,v:9.4,top:.7,bod:400,kup:1,cilj:1},radar:{ime:'Radar',z:150,r:.95,d:0,t:9,n:0,s:0,v:0,top:.8,bod:400,kup:1,cilj:1}};
/* dijelovi bossova */
Object.assign(VRSTE,{trup:{ime:'Trup',trup:1,z:1,r:1.25,d:0,t:9,n:0,s:0,v:0,top:1,bod:0},bTop:{ime:'Dvocijevni top',kao:'pz',z:170,r:.6,d:12,t:2.2,n:6,s:4.5,v:20,top:.8,bod:250,kup:1,dl:.9},bMit:{ime:'Mitraljez',kao:'dzip',z:80,r:.5,d:10,t:2,n:5,s:2.6,v:18,top:1,bod:120,kup:1,dl:.6},
 rTop:{ime:'Veliki top',kao:'tenk',z:360,r:.85,d:14,t:3.2,n:2,s:14,v:17,top:.5,bod:500,kup:1,dl:1.7},rLans:{ime:'Lanser raketa',kao:'raketni',z:240,r:.75,d:15,dR:17,t:6.5,n:1,s:30,v:9.4,top:.7,bod:400,kup:1}});
/* oprema izviđača Vjetruše */
const HELI={ime:'Vjetruša',oklop:100,gorivo:100,top:400,rakete:24,vodene:6,mamci:8,mjesta:6};
