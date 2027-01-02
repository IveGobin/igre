'use strict';
/* Prva crta: brojke igre. Domet je u poljima, brzina u poljima po sekundi, brzina paljbe u hicima po sekundi. */
/* grane: dvije završne nadogradnje. Množe štetu (s), paljbu (p) i krug (k), a domet (d) se zbraja; probija je najmanji dio štete na oklopu. */
const KULE={
mitraljez:{ime:'Mitraljez',cijena:60,hp:180,domet:3.2,steta:5,paljba:7,vrsta:'metak',cilj:'pjesaci',zrak:.8,opis:'Brza paljba. Odličan protiv pješaka, slab protiv oklopa. Gađa i avione.',
 grane:[{ime:'Teški mitraljez',opis:'Jače puca i uspori pješake.',s:1.5,d:.5,usporava:1},{ime:'Probojno streljivo',opis:'Ošteti i tenkove.',s:1.15,probija:.5}]},
snajper:{ime:'Snajperist',cijena:80,hp:110,domet:5.2,steta:62,paljba:.62,vrsta:'puska',cilj:'pjesaci',opis:'Jednim hicem obara pješaka iz daljine. Oklopu ne može ništa.',
 grane:[{ime:'Protutenkovska puška',opis:'Probija i oklop.',s:1.7,probija:.8},{ime:'Snajperski par',opis:'Puca dvostruko brže.',p:2.1,d:.4}]},
ptop:{ime:'Protutenkovski top',kratko:'PT top',cijena:100,hp:260,domet:4,steta:58,paljba:.7,vrsta:'granata',cilj:'oklop',opis:'Probija oklop. Spor je, pa ga pješaci lako zatrpaju.',
 grane:[{ime:'Dugocijevni top',opis:'Puno veća šteta i veći domet.',s:1.65,d:.8},{ime:'Uvježbana posada',opis:'Puni puno brže.',p:1.65}]},
minobacac:{ime:'Minobacač',cijena:130,hp:170,domet:6,min:1.7,steta:46,paljba:.36,vrsta:'mina',cilj:'skupina',krug:1.05,let:1,opis:'Gađa daleko i pogađa skupine. Najbolji kad neprijatelj stoji.',
 grane:[{ime:'Teški minobacač',opis:'Jača eksplozija na većem krugu.',s:1.45,k:1.45},{ime:'Zapaljive mine',opis:'Na cesti ostaje vatra.',s:1,vatra:1}]},
patop:{ime:'Protuavionski top',kratko:'PA top',cijena:120,hp:200,domet:2.8,nebo:5.6,steta:15,paljba:2.4,vrsta:'brza',cilj:'vozila',zrak:1.7,opis:'Skida avione izdaleka. Na zemlji gađa motocikle i laka vozila.',
 grane:[{ime:'Dvocijevni top',opis:'Dvostruka paljba.',p:2},{ime:'Zemaljska paljba',opis:'Veći domet i šteta po tlu.',s:1.9,d:1.2,probija:.6}]},
haubica:{ime:'Haubica',cijena:220,hp:240,domet:11,min:3.4,steta:105,paljba:.17,vrsta:'mina',cilj:'skupina',krug:1.5,let:1.6,opis:'Gađa gotovo cijelu mapu. Spora je i promašuje one koji se kreću.',
 grane:[{ime:'Razorne granate',opis:'Golema eksplozija.',s:1.5,k:1.4},{ime:'Brza bitnica',opis:'Puca dvostruko brže.',p:2}]}
};
const PREPREKE={
blato:{ime:'Blato',opis:'Uspori sve koji prolaze, tenkove najviše. Ne može se srušiti.'},
zica:{ime:'Bodljikava žica',kratko:'Žica',hp:110,opis:'Jako uspori pješake, a malo i motocikle. Tenkovi je pregaze.'},
mine:{ime:'Minsko polje',kratko:'Mine',naboji:4,opis:'Četiri mine. Prva četiri neprijatelja koja nagaze dignu se u zrak.'},
rov:{ime:'Rov',opis:'Na cesti uspori vozila. Uz cestu u njemu čuče tri strijelca, a oružja do njega trpe pola štete.'},
jez:{ime:'Ježevi',hp:230,opis:'Zaustave tenkove i motocikle dok ih ne sruše. Pješaci prolaze.'},
zid:{ime:'Zid od vreća',kratko:'Zid',hp:300,opis:'Zaustavi sve dok ga ne sruše.'}
};
/* led na rijeci i zgrade koje se daju srušiti */
const LED={hp:300,rupa:9,mir:10,pjesak:45},ZGRADA={cijena:40,krug:1.6,vozilo:420,pjesak:200,hp:360},OSTALO={rusevina:{ime:'Srušena zgrada',hp:360,opis:'Zatrpala je cestu i zaustavlja sve dok je ne raskrče.'}};
const MOST={ponton:22},MAGLA={vid:2.8,snajper:4.4,bljesak:1.6};      // koliko se sekundi gradi ponton; dokle se vidi kroz maglu
const MINA={vozilo:300,pjesak:130,krug:.7},STRIJELCI={domet:2.4,steta:9,paljba:2.2},VATRA={steta:26,krug:.95,traje:4};
/* oklop: koliki dio štete prolazi za pojedinu vrstu hica */
/* jedan, par, ime: oblici za 1, 2 do 4 i 5 ili više. gusj: gazi žicu. celo: prednji oklop upola smanjuje štetu. inz: uklanja prepreke. */
const NEP={
pjesak:{jedan:'pješak',par:'pješaka',ime:'pješaka',slab:'Slab na mitraljez',hp:42,brz:.8,nagrada:2,odnosi:1,rusi:5,sir:.3,prolaz:{metak:1,granata:.15,mina:1,puska:1,brza:.45},blato:.55},
inzenjer:{jedan:'inženjerac',par:'inženjerca',ime:'inženjeraca',slab:'Uklanja prepreke. Slab na snajperista',hp:62,brz:.74,nagrada:6,odnosi:1,rusi:42,sir:.3,inz:1,prolaz:{metak:.8,granata:.15,mina:1,puska:1.2,brza:.45},blato:.75},
motor:{jedan:'motocikl',par:'motocikla',ime:'motocikala',slab:'Slab na sve, ali brz',hp:95,brz:1.7,nagrada:5,odnosi:1,rusi:6,sir:.92,vozilo:1,mitr:{domet:2.2,steta:1.5,paljba:3},prolaz:{metak:.75,granata:.8,mina:.8,puska:.9,brza:1},blato:.4},
oklopni:{jedan:'oklopni automobil',par:'oklopna automobila',ime:'oklopnih automobila',slab:'Slab na protuavionski top',hp:185,brz:1.25,nagrada:9,odnosi:2,rusi:11,sir:1.05,vozilo:1,top:{domet:2.9,steta:2.6,puni:.8,brzi:1},prolaz:{metak:.3,granata:1,mina:.7,puska:.25,brza:1.1},blato:.38},
transporter:{jedan:'transporter',par:'transportera',ime:'transportera',slab:'Vozi šest pješaka. Uništi ga prije iskrcavanja',hp:300,brz:.95,nagrada:9,odnosi:2,rusi:13,sir:1.3,vozilo:1,gusj:1,putnici:6,mitr:{domet:2.3,steta:1.6,paljba:3},prolaz:{metak:.22,granata:1,mina:.75,puska:.15,brza:.8},blato:.5},
laki:{jedan:'laki tenk',par:'laka tenka',ime:'lakih tenkova',slab:'Slab na protutenkovski top',hp:300,brz:.85,nagrada:11,odnosi:3,rusi:20,sir:1.05,vozilo:1,gusj:1,top:{domet:2.7,steta:8,puni:3.8},prolaz:{metak:.14,granata:1,mina:.6,puska:.05,brza:.55},blato:.4},
srednji:{jedan:'srednji tenk',par:'srednja tenka',ime:'srednjih tenkova',slab:'Slab na protutenkovski top',hp:720,brz:.58,nagrada:22,odnosi:5,rusi:34,sir:1.25,vozilo:1,gusj:1,top:{domet:3.5,steta:15,puni:4.6},prolaz:{metak:.07,granata:1,mina:.5,puska:.03,brza:.25},blato:.32},
jurisni:{jedan:'jurišni top',par:'jurišna topa',ime:'jurišnih topova',slab:'Sprijeda jak. Gađaj ga sa strane',hp:600,brz:.6,nagrada:22,odnosi:4,rusi:32,sir:1.25,vozilo:1,gusj:1,celo:1,top:{domet:4.4,steta:24,puni:5.2,naprijed:1},prolaz:{metak:.06,granata:1,mina:.55,puska:.03,brza:.22},blato:.32},
teski:{jedan:'teški tenk',par:'teška tenka',ime:'teških tenkova',slab:'Zaustavi ga preprekom pred više topova',hp:1850,brz:.4,nagrada:60,odnosi:8,rusi:60,sir:1.5,vozilo:1,gusj:1,top:{domet:4.2,steta:32,puni:5.4},prolaz:{metak:.03,granata:.8,mina:.42,puska:.02,brza:.08},blato:.3},
avion:{jedan:'dvokrilac',par:'dvokrilca',ime:'dvokrilaca',hp:95,brz:5,nagrada:25,odnosi:0,zrak:1,bombe:3,bomba:{steta:80,krug:1.2},boja:'',uzbuna:'Dvokrilac nadlijeće! Sruše ga mitraljezi i protuavionski top.'},
stuka:{jedan:'Štuka',par:'Štuke',ime:'Štuka',hp:150,brz:6.5,nagrada:35,odnosi:0,zrak:1,bombe:1,bomba:{steta:190,krug:1.45},uzbuna:'Štuka se obrušava na tvoje najvrednije oružje!'},
kolibri:{jedan:'helikopter Kolibri',par:'helikoptera Kolibri',ime:'helikoptera Kolibri',hp:170,brz:3.4,nagrada:45,odnosi:0,zrak:1,bombe:0,izvid:5,bomba:{steta:62,krug:1},uzbuna:'Helikopter Kolibri navodi topništvo na tvoje položaje. Sruši ga!'},
arado:{jedan:'mlazni bombarder',par:'mlazna bombardera',ime:'mlaznih bombardera',hp:170,brz:9,nagrada:50,odnosi:0,zrak:1,mlaz:1,bombe:2,bomba:{steta:150,krug:1.35},uzbuna:'Mlazni bombarder! Vrlo je brz, gađaju ga samo topovi blizu cilja.'}
};
const DOMET_AVIONA=1.5,ISKRCAJ=.6;      // koliko dalje mitraljez dosegne avion; na kojem dijelu puta transporter iskrca pješake
/* val: [vrsta, koliko, razmak u sekundama, početak] */
const BITKE={
dunkirk:{mapa:'dunkirk',naslov:'Dunkirk',god:'1940.',uvod:'Dvadeset vojnika čeka brod na molu, a neprijatelj dolazi cestom.',pobjeda:['Plaža je obranjena','Ukrcano je vojnika: '],poraz:'Plaža je pala',novac:240,vojnici:20,zaliha:{blato:3,zica:2,mine:1,rov:2,jez:2,zid:2},jacanje:.25,valovi:[
[['pjesak',8,.9,0]],
[['pjesak',14,.7,0]],
[['pjesak',10,.7,0],['motor',3,1.6,5]],
[['laki',2,4,0],['pjesak',12,.6,3],['inzenjer',1,1,5]],
[['motor',5,1,0],['pjesak',18,.5,4],['avion',1,1,9]],
[['oklopni',2,3,0],['laki',3,3,5],['pjesak',16,.5,5],['inzenjer',2,2,6]],
[['srednji',1,1,0],['pjesak',16,.45,3],['transporter',2,5,8]],
[['motor',8,.7,0],['oklopni',3,2.2,6],['laki',3,2.4,13],['stuka',1,1,10]],
[['srednji',2,4.5,0],['jurisni',1,1,10],['pjesak',22,.4,4],['inzenjer',3,1.5,6],['transporter',1,1,16]],
[['laki',4,2,0],['srednji',3,3.6,8],['jurisni',2,4,19],['pjesak',30,.4,6],['inzenjer',2,2,9],['avion',2,8,9],['stuka',1,1,21]]]},
tobruk:{mapa:'tobruk',naslov:'Tobruk',god:'1941.',uvod:'Neprijatelj dolazi iz dva smjera, a pješčana oluja skraćuje domet svima.',savjet:'Ceste se spajaju pred utvrdom. Tamo jedna prepreka zaustavlja obje kolone.',pobjeda:['Tobruk se drži','Branitelja u utvrdi: '],poraz:'Tobruk je pao',novac:330,vojnici:20,zaliha:{blato:3,zica:3,mine:2,rov:3,jez:3,zid:2},jacanje:.16,valovi:[
[['pjesak',12,.8,0]],
[['motor',4,1.4,0,0],['pjesak',14,.6,3,1]],
[['laki',2,4,0,0],['laki',1,1,5,1],['pjesak',14,.6,3]],
[['oklopni',3,2.2,0,1],['pjesak',18,.5,3,0],['inzenjer',2,2,6,0]],
[['laki',4,3,0],['motor',6,1,6],['stuka',1,1,9]],
[['srednji',2,7,0],['pjesak',22,.45,3],['transporter',1,1,10,0]],
[['oklopni',4,2,0],['laki',4,2.6,7],['inzenjer',3,1.5,5],['pjesak',16,.5,8]],
[['srednji',3,4,0],['transporter',3,4,6],['avion',2,8,10]],
[['laki',6,2,0],['srednji',3,4,8],['pjesak',28,.4,4],['stuka',1,1,14]],
[['srednji',5,3.4,0],['laki',5,2,12],['oklopni',4,1.6,20],['pjesak',34,.4,5],['inzenjer',3,2,8],['stuka',2,9,12]]]},
moskva:{mapa:'moskva',naslov:'Moskva',god:'1941.',uvod:'Cesta dvaput prelazi zaleđenu rijeku. Minobacač i haubica mogu razbiti led pod tenkovima.',savjet:'Kad eksplozije razbiju led, vozila na njemu potonu. Zaustavi kolonu preprekom odmah iza leda.',pobjeda:['Moskva je obranjena','Branitelja na položaju: '],poraz:'Put prema Moskvi je otvoren',novac:330,vojnici:20,zaliha:{blato:2,zica:3,mine:2,rov:3,jez:3,zid:3},jacanje:.2,valovi:[
[['pjesak',14,.7,0]],
[['motor',4,1.3,0],['pjesak',14,.6,4]],
[['laki',3,3,0],['pjesak',16,.5,3]],
[['transporter',2,4,0],['laki',2,3,8],['inzenjer',2,2,4]],
[['srednji',2,4,0],['pjesak',22,.45,3],['avion',1,1,9]],
[['oklopni',4,2,0],['laki',4,2.4,8],['inzenjer',3,1.5,5]],
[['srednji',3,3.6,0],['jurisni',1,1,11],['pjesak',26,.4,4]],
[['laki',6,2,0],['transporter',3,3.5,10],['stuka',1,1,10],['motor',6,.9,20]],
[['srednji',4,3.2,0],['jurisni',2,3.5,13],['pjesak',28,.4,5],['inzenjer',3,2,8]],
[['srednji',5,3.2,0],['jurisni',2,4,18],['laki',4,2,27],['pjesak',40,.35,5],['stuka',2,9,12]]]},
staljingrad:{mapa:'staljingrad',naslov:'Staljingrad',god:'1942.',uvod:'Uske ulice i malo mjesta. Oružje u ruševinama gađa dalje i teže ga je uništiti, a tri zgrade možeš srušiti na cestu.',savjet:'Klikni visoku zgradu uz cestu pa je sruši kad neprijatelj prolazi ispod nje.',pobjeda:['Grad se ne predaje','Branitelja u tvornici: '],poraz:'Tvornica je pala',novac:340,vojnici:20,zaliha:{blato:2,zica:4,mine:2,rov:3,jez:3,zid:3},jacanje:.29,valovi:[
[['pjesak',18,.6,0]],
[['pjesak',22,.5,0],['inzenjer',2,2,4]],
[['transporter',2,4,0],['pjesak',18,.5,4]],
[['laki',3,3,0],['pjesak',22,.45,3],['stuka',1,1,8]],
[['jurisni',2,4,0],['inzenjer',4,1.4,3],['pjesak',20,.45,5]],
[['transporter',4,3,0],['pjesak',26,.4,5]],
[['srednji',3,3.5,0],['jurisni',1,1,11],['pjesak',26,.4,4],['stuka',1,1,12]],
[['oklopni',4,2,0],['transporter',3,3,7],['inzenjer',5,1.2,4],['pjesak',24,.4,8]],
[['srednji',4,3.2,0],['jurisni',3,3.5,10],['pjesak',34,.35,4]],
[['srednji',4,3,0],['jurisni',4,3.4,12],['transporter',3,3.5,24],['pjesak',46,.32,4],['inzenjer',5,2,7],['stuka',2,8,10]]]},
neretva:{mapa:'neretva',naslov:'Neretva',god:'1943.',uvod:'Planinska cesta vodi preko jednog mosta. Možeš ga jednom u bitci dignuti u zrak, zajedno sa svima na njemu.',savjet:'Most digni kad je na njemu najviše tenkova. Dok neprijatelj gradi ponton, kolona stoji pa je gađaj minobacačima.',pobjeda:['Ranjenici su spašeni','Ranjenika na sigurnom: '],poraz:'Zbjeg je opkoljen',novac:340,vojnici:20,zaliha:{blato:3,zica:3,mine:2,rov:4,jez:2,zid:4},jacanje:.22,valovi:[
[['pjesak',16,.7,0]],
[['motor',5,1.2,0],['pjesak',14,.6,4]],
[['oklopni',3,2.4,0],['pjesak',18,.5,3],['inzenjer',2,2,5]],
[['laki',3,3,0],['pjesak',20,.45,3],['avion',1,1,7]],
[['transporter',4,3,0],['inzenjer',3,1.5,4],['stuka',1,1,10]],
[['srednji',3,3.6,0],['pjesak',26,.4,4]],
[['jurisni',2,4,0],['motor',8,.8,6],['laki',3,2.4,12],['avion',2,6,6]],
[['oklopni',5,1.8,0],['srednji',3,3.4,8],['inzenjer',4,1.4,5],['stuka',1,1,14]],
[['transporter',4,2.6,0],['srednji',4,3.2,9],['jurisni',2,3.6,22],['pjesak',28,.4,4]],
[['srednji',5,3,0],['jurisni',3,3.5,14],['laki',5,2,24],['pjesak',44,.33,4],['inzenjer',4,2,7],['stuka',2,8,10]]]},
kursk:{mapa:'kursk',naslov:'Kursk',god:'1943.',uvod:'Najveća tenkovska bitka: oklop dolazi iz tri smjera. Dobio si puno mina i ježeva, rasporedi ih na sve ceste.',savjet:'Tri ceste spajaju se na raskrižju. Tamo drži protutenkovske topove, a prilaze zatvori minama.',pobjeda:['Oklopni napad je slomljen','Branitelja na položaju: '],poraz:'Obrana je probijena',novac:460,vojnici:20,zaliha:{blato:4,zica:2,mine:6,rov:4,jez:6,zid:3},jacanje:.1,valovi:[
[['laki',3,2.5,0],['pjesak',8,.8,3]],
[['motor',6,1,0],['laki',2,3,5]],
[['oklopni',5,1.8,0],['pjesak',15,.5,3]],
[['srednji',3,3.6,0],['inzenjer',3,1.5,4]],
[['laki',7,1.7,0],['pjesak',15,.5,4],['stuka',1,1,9]],
[['teski',1,1,0],['laki',4,2.2,4],['transporter',2,4,9]],
[['srednji',5,2.6,0],['jurisni',2,3.5,13],['avion',2,6,8]],
[['teski',1,1,0],['oklopni',6,1.4,3],['srednji',3,3,11],['inzenjer',4,1.4,5]],
[['jurisni',4,2.8,0],['srednji',4,2.8,8],['transporter',3,3,5],['stuka',2,7,9]],
[['teski',2,7,0],['srednji',6,2.4,4],['jurisni',2,3,18],['laki',5,1.8,22],['pjesak',24,.45,5],['stuka',2,8,11]]]},
ardeni:{mapa:'ardeni',naslov:'Ardeni',god:'1944.',uvod:'Gusta magla skriva neprijatelja dok ne priđe tvom oružju ili ne opali. Snajperist vidi najdalje. Helikopter navodi topništvo na tvoje položaje.',savjet:'Haubica i minobacač gađaju samo ono što netko vidi. Stavi snajperista ili rov naprijed da otkriju kolonu.',pobjeda:['Proboj je zaustavljen','Branitelja u šumi: '],poraz:'Crta je probijena',novac:360,vojnici:20,zaliha:{blato:3,zica:3,mine:4,rov:5,jez:3,zid:3},jacanje:.15,valovi:[
[['pjesak',18,.6,0]],
[['motor',6,1,0],['pjesak',14,.6,4]],
[['laki',3,3,0],['pjesak',20,.45,3],['kolibri',1,1,4]],
[['transporter',3,3.4,0],['inzenjer',3,1.5,4]],
[['srednji',3,3.6,0],['pjesak',24,.4,4]],
[['jurisni',3,3.6,0],['oklopni',4,1.8,10],['kolibri',1,1,5]],
[['transporter',4,2.8,0],['srednji',3,3.4,11],['inzenjer',4,1.4,6]],
[['teski',1,1,0],['pjesak',30,.38,4],['laki',5,2,7]],
[['srednji',4,3,0],['jurisni',3,3.4,12],['motor',8,.7,2],['kolibri',2,9,6]],
[['teski',2,8,0],['srednji',4,3,5],['jurisni',2,3.5,20],['transporter',3,3.2,27],['pjesak',40,.35,6],['inzenjer',4,2,9],['kolibri',1,1,10]]]},
remagen:{mapa:'remagen',naslov:'Remagen',god:'1945.',uvod:'Zauzeti most preko Rajne napadaju i s kopna i iz zraka. Ako ga bombe sruše, bitka je izgubljena, zato ga čuvaj protuavionskim topovima.',savjet:'Most trpi samo od aviona. Drži barem dva protuavionska topa uz obalu i pojačaj ih do kraja.',pobjeda:['Most je obranjen','Branitelja na mostobranu: '],poraz:'Most je izgubljen',most:1100,novac:420,vojnici:20,zaliha:{blato:3,zica:3,mine:3,rov:4,jez:4,zid:3},jacanje:.14,valovi:[
[['pjesak',18,.6,0]],
[['laki',2,4,0],['pjesak',16,.5,3],['avion',1,1,6]],
[['oklopni',4,2,0],['pjesak',18,.5,4],['stuka',1,1,8]],
[['transporter',3,3.4,0],['srednji',2,4,9],['arado',1,1,10]],
[['srednji',3,3.5,0],['inzenjer',4,1.4,4],['stuka',2,7,7]],
[['jurisni',3,3.5,0],['pjesak',28,.4,4],['kolibri',1,1,5],['arado',1,1,16]],
[['laki',6,1.9,0],['srednji',3,3.2,10],['avion',3,5,6]],
[['teski',1,1,0],['transporter',4,2.8,5],['arado',2,7,8],['inzenjer',4,1.4,6]],
[['srednji',5,2.8,0],['jurisni',3,3.4,13],['kolibri',1,1,6],['stuka',3,6,9]],
[['teski',2,8,0],['srednji',5,2.8,6],['jurisni',3,3.3,20],['oklopni',4,1.5,30],['pjesak',44,.33,5],['inzenjer',4,2,9],['arado',3,7,10],['kolibri',1,1,14]]]},
/* vježba sa svim neprijateljima, i onima iz kasnijih godina; rezultat se ne sprema */
poligon:{mapa:'dunkirk',naslov:'Poligon',god:'vježba',uvod:'Sedam kratkih valova sa svim neprijateljima. Rezultat se ne sprema.',pobjeda:['Vježba je gotova','Ostalo je vojnika: '],poraz:'Vježba nije uspjela',novac:1100,vojnici:20,zaliha:{blato:5,zica:5,mine:4,rov:5,jez:5,zid:5},jacanje:0,valovi:[
[['inzenjer',4,2,0],['pjesak',10,.6,4]],
[['oklopni',4,2.4,0]],
[['transporter',3,4.5,0]],
[['jurisni',2,6,0],['pjesak',10,.6,3]],
[['stuka',2,7,0],['avion',1,1,4],['motor',5,1,3],['kolibri',1,1,6],['arado',1,1,12]],
[['teski',1,1,0],['pjesak',12,.6,4]],
[['teski',2,8,0],['transporter',2,5,8],['oklopni',3,2,14],['inzenjer',4,1,5],['stuka',1,1,12]]]}
};
