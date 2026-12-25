// Podaci igre: auti, staze, vozači, cijene.
const CARS=[
 {n:'Krpa 1100',top:325,acc:215,turn:2.75,hp:80,price:1200,d:'Mali gradski auto s velikim planovima.'},
 {n:'Bura',top:355,acc:235,turn:2.85,hp:92,price:3000,d:'Lagana, okretna i nervozna na limu.'},
 {n:'Vučjak',top:385,acc:255,turn:2.75,hp:125,price:8000,d:'Teški kamionet. Sporije skreće, dugo živi.'},
 {n:'Jastreb S',top:425,acc:285,turn:2.95,hp:112,price:18000,d:'Uravnotežen sportaš za srednju ligu.'},
 {n:'Oklopnik V8',top:455,acc:310,turn:2.9,hp:155,price:38000,d:'Mišići, čelik i vrlo malo manira.'},
 {n:'Munja R',top:500,acc:350,turn:3.15,hp:135,price:75000,d:'Najbrže što novac može kupiti.'}];
const UPS={
 e:{n:'Motor',d:'Veća brzina i ubrzanje',c:.2},
 t:{n:'Gume',d:'Bolje skretanje i prianjanje',c:.14},
 a:{n:'Oklop',d:'Više izdržljivosti',c:.16}};
const upCost=(car,k,lvl)=>Math.round(CARS[car].price*UPS[k].c*(1+lvl*.6)/10)*10+100;
const TIERS=[
 {n:'Predgrađe',prize:[800,400,150,0],pts:[4,2,1,0],kill:150,need:0,cars:[0,0,1],skill:[.80,.93],cash:50,laps:3},
 {n:'Gradska liga',prize:[2600,1300,500,0],pts:[10,5,2,0],kill:400,need:15,cars:[2,2,3],skill:[.86,.96],cash:150,laps:4},
 {n:'Smrtna liga',prize:[8500,4200,1600,0],pts:[24,12,5,0],kill:1200,need:70,cars:[4,4,5],skill:[.91,.99],cash:400,laps:4}];
// ai: brzina protivnika, corner: tempo u zavojima, aggr: koliko pucaju, dmg: šteta igraču, help: upravljivost igrača, ease: koliko te čekaju
const COPS={n:3,topx:[1,1.07,1.12],aggr:[.35,.8,1]},ARAGGR=[.5,.35,.42]; // patrole i arena po težini
const TAGGR=[.4,.7,1]; // u nižim ligama pucaju rjeđe
const ARENA_I=8,trackDef=i=>i===ARENA_I?{open:true,n:'Jama',th:'arena'}:TRACKS[i];
const PATS=[['Tvornički',0],['Bez uzorka',0],['Jedna pruga',1],['Dvije pruge',3],['Bočne trake',5],['Dijagonale',8],['Šahovnica',12],['Plamen',18]]; // naziv, potrebne pobjede
const DECS=[['Ništa',0],['Zvijezda',1],['Munja',3],['Lubanja',5],['Kruna',8],['Meta',11]]; // naziv, potrebna postignuća
const DIFF=[{n:'Lako',up:2,ai:.86,corner:.82,aggr:.4,dmg:.45,help:1.1,ease:1},{n:'Normalno',up:1,ai:.94,corner:.91,aggr:.75,dmg:.75,help:1.03,ease:.4},{n:'Teško',up:0,ai:1.04,corner:1,aggr:1,dmg:1.2,help:1,ease:0}];
// n: broj uporaba po utrci
const WEAPONS={
 rak:{n:3,t:'Rakete',s:'R',d:'Tri navođene rakete prema autu ispred.',c:'#ff6a3d'},
 ulje:{n:3,t:'Ulje',s:'U',d:'Tri mrlje iza auta. Tko naiđe, izgubi kontrolu.',c:'#8b6bd8'},
 dim:{n:2,t:'Dimna zavjesa',s:'D',d:'Protivnici iza tebe ne mogu ciljati i usporavaju.',c:'#b9c0c6'},
 stit:{n:2,t:'Štit',s:'Š',d:'Četiri sekunde bez ikakve štete.',c:'#4fc3ff'}};
const TRAITS={
 gura:{n:'Gurač',d:'traži sudar',w:'stit'},puca:{n:'Strijelac',d:'puca čim te vidi',w:'rak'},vreba:{n:'Vrebač',d:'napada u zadnjem krugu',w:'dim'},
 mine:{n:'Miner',d:'ostavlja iznenađenja',w:'ulje'},cist:{n:'Čistunac',d:'samo vozi, i to brzo',w:'dim'},lud:{n:'Luđak',d:'nepredvidiv, stalno na turbu',w:'rak'}};
const TYPES={
 utrka:{n:'Utrka',d:'Prvi kroz cilj.'},elim:{n:'Eliminacija',d:'Na kraju svakog kruga ispada zadnji.'},
 arena:{n:'Arena',d:'Bez krugova. Pobjeđuje zadnji koji ostane u pogonu.'},bijeg:{n:'Bijeg od policije',d:'Izdrži dva kruga dok te patrole love. Svaki krug stiže nova.'},
 duh:{n:'Protiv duha',d:'Sam na stazi, protiv svog najboljeg kruga.'}};
const MARKET=[
 {k:'mines',n:'Mine',d:'Šest komada za jednu utrku. Ostavljaš ih iza sebe.',c:[250,700,2000]},
 {k:'spikes',n:'Šiljci na braniku',d:'Prednji sudar protivniku radi trostruku štetu.',c:[200,600,1800]},
 {k:'nitro',n:'Raketno gorivo',d:'Turbo je puno jači, ali ti troši auto.',c:[200,550,1600]},
 {k:'sabo',n:'Sabotaža',d:'Najjači protivnik starta s pola oklopa.',c:[400,1200,3500]}];
const RIVALS=[
 ['Štef Kvačilo','#8d9b3a'],['Nona Turbina','#c77fd6'],['Mali Bepo','#5fb2e0'],['Iskra','#ff8a1f'],['Lola Karburator','#e85d9b'],
 ['Gluhi Joža','#a08a72'],['Doktor Rđa','#b5552b'],['Tonka Ručna','#3fb68b'],['Bager','#e3b81f'],['Zubar','#dfe5e8'],
 ['Sova','#7a68c9'],['Braco Benzin','#2f78d1'],['Vesna Volan','#d8434e'],['Kum','#4a5560'],['Mrzla Mara','#8fd6e8'],
 ['Pukovnik','#5c7044'],['Dina Mit','#f0603a'],['Tihi','#97a0a8'],['Kraljica Krivina','#b0189a']
].map((r,i)=>({id:i,n:r[0],col:r[1],tr:['gura','vreba','lud','puca','cist','gura','mine','vreba','gura','cist','vreba','lud','cist','puca','mine','puca','mine','vreba','cist'][i]}));
const BOSS={id:99,n:'Gospodin Nitko',col:'#18181c',tr:'puca'};
// Staze: kontrolne točke zatvorene krivulje u svijetu 3200x2300
const TRACKS=[
 {n:'Stara luka',th:'luka',sc:[300,375],jumps:1,pud:6,p:[[600,380],[1500,330],[2500,380],[2850,750],[2550,1120],[2000,1150],[1950,1500],[2450,1700],[2350,2000],[1500,1980],[700,1960],[380,1600],[700,1250],[1100,1050],[900,800],[420,750]]},
 {n:'Suha dolina',th:'pustinja',sc:[239,309],rail:760,jumps:2,p:[[500,1950],[380,1300],[420,600],[850,330],[1250,600],[1300,1150],[1650,1400],[2000,1050],[2000,520],[2400,320],[2830,650],[2800,1300],[2700,1850],[2200,1970],[1500,1950]]},
 {n:'Zeleni zavoj',th:'suma',sc:[105,198],jumps:1,pud:3,p:[[450,450],[1050,350],[1500,600],[2000,380],[2650,400],[2830,900],[2350,1100],[1700,1080],[1500,1400],[2100,1500],[2750,1520],[2700,1950],[1900,1980],[1000,1950],[420,1850],[380,1350],[620,1080],[390,790]]},
 {n:'Noćni centar',th:'grad',sc:[24,98],rail:2460,p:[[450,350],[1200,350],[1600,480],[1600,900],[2050,950],[2150,420],[2700,350],[2850,800],[2800,1400],[2350,1480],[1800,1400],[1700,1900],[1100,1980],[950,1500],[1150,1050],[850,780],[430,1000],[370,650]]},
 {n:'Ledenjak',th:'snijeg',sc:[226,302],pud:7,p:[[400,1100],[500,480],[1100,330],[1500,750],[2000,850],[2350,400],[2820,600],[2750,1200],[2250,1350],[2650,1750],[2300,2000],[1700,1750],[1250,1350],[1000,1850],[520,1880]]},
 {n:'Kamenolom',th:'kamen',sc:[55,121],rail:1700,jumps:2,p:[[650,1950],[380,1550],[700,1150],[1150,1300],[1550,1050],[1150,780],[550,800],[400,430],[1000,330],[1800,380],[2050,800],[2500,600],[2850,900],[2750,1400],[2250,1380],[2020,1720],[1500,1980]]},
 {n:'Močvara',th:'mocvara',sc:[374,471],pud:8,p:[[500,400],[1100,520],[1600,340],[2300,350],[2820,500],[2700,950],[2150,850],[1700,950],[1850,1350],[2500,1400],[2820,1750],[2400,1990],[1600,1900],[1250,1500],[1000,1100],[650,1350],[800,1900],[420,1850],[360,1000]]},
 {n:'Arena Olovo',th:'arena',sc:[180,255],jumps:2,p:[[500,1150],[600,500],[1200,340],[2100,340],[2700,500],[2820,1100],[2650,1750],[2100,1950],[1750,1600],[2150,1200],[1800,820],[1250,900],[1300,1400],[1100,1900],[600,1800]]}];
const THEMES={
 luka:{g:'#6f7f86',g2:'#66757c',sh:'#8b8f8a',road:'#3d4045',line:'#e8e6dc',grip:1,items:['kont','kont','hala','sanduk']},
 pustinja:{g:'#d9a35c',g2:'#cf964f',sh:'#c18a4a',road:'#57504a',line:'#f4e6c8',grip:.95,items:['stijena','kaktus','kaktus','stijena'],rc:'#b8743f',w:'dust'},
 suma:{g:'#4f7d3a',g2:'#477335',sh:'#7d7a4a',road:'#45474a',line:'#efefe4',grip:1,items:['drvo','drvo','drvo','kuca'],tc:'#2f6130'},
 grad:{g:'#5a6078',g2:'#51566c',sh:'#7d8294',road:'#565965',line:'#f2efe2',grip:1,items:['zgrada','zgrada','zgrada','zgrada'],night:.62},
 snijeg:{g:'#e6eef2',g2:'#d8e4ea',sh:'#c4d3db',road:'#6a757d',line:'#ffffff',grip:.72,items:['bor','bor','stijena','bor'],tc:'#3f6b5c',rc:'#97a7b1',w:'snow'},
 kamen:{g:'#a65b3e',g2:'#985238',sh:'#875040',road:'#4c4644',line:'#f0dfcb',grip:.92,items:['stijena','stijena','hala','stijena'],rc:'#7d4331'},
 mocvara:{g:'#46583f',g2:'#3d4f3a',sh:'#5d5f45',road:'#3b3f40',line:'#cfd4bd',grip:.84,items:['drvo','bara','drvo','bara'],tc:'#34502f',night:.34,w:'rain'},
 arena:{g:'#5c6a6e',g2:'#536064',sh:'#96918c',road:'#36363b',line:'#ffffff',grip:1.03,items:['tribina','tribina','sanduk','tribina']}};
if(typeof module!=='undefined')module.exports={CARS,UPS,upCost,TIERS,DIFF,MARKET,RIVALS,BOSS,TRACKS,THEMES};
