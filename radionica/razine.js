'use strict';
// Svaka razina: naslov, zadatak, širina, visina, zadani dijelovi f, grede g, zaliha d i jedno rješenje r.
const B=(x,y,U,r=0)=>({t:'b',x,y,U,r}),Z=(x,y,U,r=0)=>({t:'z',x,y,U,r}),X=(...a)=>a.map(([x,y])=>({t:'#',x,y})),P=(gx,gy,R,n,M=20,o)=>({t:'p',gx,gy,R,n,M,...o}),C=(gx,gy,R,n,vr='vent',M=0)=>({t:'c',gx,gy,R,n,vr,M});
const Mo=(x,y,r=0)=>({t:'m',x,y,r,U:6,n:60,M:20}),Ge=(x,y,r=0)=>({t:'G',x,y,r,U:6,min:60,M:10}),Ti=(b,s,x,y)=>({t:'t',b,s,x,y,r:0}),Em=(b,s,x,y,F)=>({t:'e',b,s,x,y,r:0,U:6,F}),Vi=(b,s,gx,gy,F,M)=>({t:'w',b,s,gx,gy,R:1,F,M});
const Gr=(x,y,n,p,ter,rav)=>({x,y,n,p,ter:ter.map(([s,m,gore])=>({s,m,gore})),rav});
const T=(ime,o,W,H,f,g,d,r)=>({ime,o,W,H,f,g,d,r});
const v=(b,s)=>['v',{b,s}],u=(m,b,s)=>['u'+m,{b,s}],z=(R,gx,gy)=>['g'+R,{gx,gy}];
const DIJELOVI=[
{ime:'Struja',o:'Spoji baterije i žarulje, a da ništa ne pregori.',r:[
T('Prvo svjetlo','Spoji oba kraja baterije sa žaruljom.',6,5,[B(2,3,6),Z(2,1,6)],[],{zica:8},{k:[],w:['2,3,RUUL','2,3,LUUR']}),
T('Zaobilaznica','Žica ne prolazi kroz zid. Provedi je oko njega.',7,5,[B(1,2,6,1),Z(5,2,6,1),...X([3,1],[3,2],[3,3])],[],{zica:16},{k:[],w:['1,2,UURRRRDD','1,2,DDRRRRUU']}),
T('Svakoj svoje','Obje žarulje trebaju puni napon baterije. Daj svakoj njezin put.',6,5,[B(2,4,6),Z(2,2,6),Z(2,0,6)],[],{zica:12},{k:[],w:['2,4,RUUL','3,2,UUL','2,4,LUUR','1,2,UUR']}),
T('Jedna za drugom','Baterija je prejaka za jednu malu žarulju. Spoji ih u niz da podijele napon.',6,4,[B(2,3,6),Z(1,1,3),Z(4,1,3)],[],{zica:12},{k:[],w:['2,3,LLUUR','1,1,RRR','4,1,RDDLLL']}),
T('Kočnica za struju','Otpornik preuzima dio napona. Umetni ga da žarulja preživi.',6,5,[B(2,3,6),Z(2,1,3)],[],{zica:8,o6:1},{k:[['o6',{x:3,y:2,r:1}]],w:['2,3,RU','3,2,UL','2,3,LUUR']}),
T('Koji otpornik?','Baterija je još jača. Izaberi pravi otpornik.',6,5,[B(4,4,9),Z(1,0,3),...X([2,2],[3,2])],[],{zica:18,o6:1,o12:1},{k:[['o12',{x:3,y:0,r:0}]],w:['4,4,RUUUULL','3,0,LL','4,4,LLLLUUUUR']}),
T('Dvije baterije','Jedna baterija nije dovoljna. Spoji ih plus na minus.',6,4,[B(1,3,6),Z(2,1,12)],[],{zica:10,b6:1},{k:[['b6',{x:2,y:3,r:0}]],w:['2,3,RUUL','1,3,LUURR']}),
T('Velika i dvije male','Velika žarulja treba puni napon, a dvije male mogu ga podijeliti.',7,5,[B(3,4,12),Z(3,2,12),Z(2,0,6),Z(4,0,6)],[],{zica:15},{k:[],w:['3,4,RUUL','3,4,LUUR','4,2,RUUL','2,2,LUUR','2,0,RR']}),
T('Raskrižje','Struja kroz veliku žarulju mora se razdijeliti na dvije male.',7,5,[B(3,4,9),Z(5,2,6,1),Z(3,0,3),Z(3,2,3)],[],{zica:14},{k:[],w:['3,4,RRUU','5,2,UL','4,1,UL','4,1,DL','3,0,LDDDDR','2,2,R']}),
T('Majstorski spoj','Kao raskrižje, ali s jačom baterijom. Dva otpornika u paraleli imaju upola manji otpor.',7,6,[B(3,5,12),Z(5,3,6,1),Z(3,1,3),Z(3,3,3)],[],{zica:16,o6:2},{k:[['o6',{x:2,y:4,r:1}],['o6',{x:1,y:4,r:1}]],w:['3,5,RRUU','5,3,UL','4,2,UL','4,2,DL','3,1,LDD','2,3,R','2,3,D','2,3,LD','2,4,DR','2,5,LU']})]},
{ime:'Zupčanici',o:'Prenesi vrtnju pravom brzinom i u pravom smjeru.',r:[
T('Preko sredine','Ručica se već vrti. Zupčanikom prenesi vrtnju do ventilatora.',6,5,[P(3,5,1,60),C(9,5,1,60)],[],{g2:1},{k:[z(2,6,5)]}),
T('Na drugu stranu','Svaki zupčanik u nizu okreće smjer. Ventilator se mora vrtjeti ulijevo.',6,5,[P(3,5,1,60),C(9,5,1,-60)],[],{g1:2,g2:1},{k:[z(1,5,5),z(1,7,5)]}),
T('Spori mlin','Mali zupčanik na velikom vrti sporije. Pazi i na smjer.',7,5,[P(2,5,1,60),C(10,5,3,20,'mlin')],[],{g1:2,g2:1},{k:[z(2,5,5)]}),
T('Iza ugla','Veliki kotač vrti polako, a ventilator treba brzinu.',5,5,[P(3,3,3,20),C(6,8,1,60)],[],{g1:2,g2:1},{k:[z(2,3,8)]}),
T('Preko zida','Remen spaja dvije udaljene osi. Obje se vrte jednako brzo i u istom smjeru.',7,5,[P(2,2,1,60),C(12,8,1,-60),...X([3,0],[3,1],[3,2],[3,3],[3,4])],[],{g1:1,r:1},{k:[z(1,10,8)],rem:[['f0','k0']]}),
T('Šest puta sporije','Uspori jednom, prebaci remenom, pa uspori još jednom.',7,6,[P(1,3,1,60),C(10,9,2,10,'mlin')],[],{g1:1,g2:1,g3:1,r:1},{k:[z(3,5,3),z(1,7,9)],rem:[['k0','k1']]}),
T('Teški teret','Dizalo treba snagu. Što se sporije vrti, to jače vuče.',7,6,[P(2,7,1,60),C(12,3,1,0,'diz',60)],[],{g1:1,g2:1,g3:1,r:1},{k:[z(3,6,7)],rem:[['k0','f1']]}),
T('Dva posla','Jedna ručica pokreće mlin i ventilator, svaki na svoju stranu.',7,6,[P(7,6,1,60),C(2,6,2,30,'mlin'),C(11,6,1,-60)],[],{g1:3,r:1},{k:[z(1,5,6)],rem:[['k0','f2']]}),
T('Veliki kotači','Dug je put do ventilatora, a malih zupčanika nema dovoljno.',7,6,[P(1,3,1,60),C(11,9,1,60),...X([5,1],[5,2])],[],{g1:2,g3:2},{k:[z(3,5,3),z(3,5,9),z(1,9,9)]}),
T('Stari sat','Ventilator dvaput sporije, mlin šest puta sporije od ručice.',7,6,[P(1,3,1,60),C(12,2,1,-30),C(11,9,3,10,'mlin')],[],{g1:2,g2:1,g3:1,r:2},{k:[z(2,4,3),z(1,7,9)],rem:[['k0','f1'],['k0','k1']]})]},
{ime:'Poluge',o:'Podigni teško laganim utegom na pravom mjestu.',r:[
T('Klackalica','Podigni sanduk. Uteg dalje od oslonca vuče jače.',7,4,[],[Gr(0,1,7,3,[[1,20,1]])],{u20:1},{k:[u(20,0,6)]}),
T('Lagan protiv teškog','Uteg je puno lakši od sanduka. Pronađi mu mjesto.',7,4,[],[Gr(0,1,7,3,[[2,50,1]])],{u20:1},{k:[u(20,0,6)]}),
T('Gdje je oslonac?','Sada ti biraš gdje će stajati oslonac.',7,4,[],[Gr(0,1,7,null,[[0,60,1]])],{v:1,u20:1},{k:[v(0,1),u(20,0,6)]}),
T('Ravnoteža','Greda mora ostati vodoravna.',7,4,[],[Gr(0,1,7,3,[[1,40]],1)],{u10:1,u20:1},{k:[u(20,0,6),u(10,0,5)]}),
T('Vaga','Postavi oslonac i uteg tako da greda stoji ravno.',7,4,[],[Gr(0,1,7,null,[[0,10],[6,30]],1)],{v:1,u20:1},{k:[v(0,4),u(20,0,3)]}),
T('Dva sanduka','Oba sanduka moraju gore.',7,4,[],[Gr(0,1,7,null,[[0,30,1],[1,30,1]])],{v:1,u20:2},{k:[v(0,2),u(20,0,6),u(20,0,5)]}),
T('Podijeli utege','Dvije grede, a utega malo. Rasporedi ih.',7,6,[],[Gr(0,1,7,2,[[0,40,1]]),Gr(0,4,7,3,[[1,20,1]])],{u10:1,u20:1,u30:1},{k:[u(30,0,6),u(20,1,6)]}),
T('Fina vaga','Dva su tereta na istoj strani. Izjednači ih s dva utega.',7,4,[],[Gr(0,1,7,2,[[0,50],[1,10]],1)],{u10:1,u20:1,u30:1},{k:[u(30,0,5),u(20,0,3)]}),
T('Za dlaku','Utezi su lagani, a sanduci teški. Svako mjesto je važno.',7,4,[],[Gr(0,1,7,null,[[0,20,1],[1,60,1]])],{v:1,u10:1,u20:1},{k:[v(0,2),u(20,0,6),u(10,0,5)]}),
T('Vaga i dizalo','Gornja greda mora biti ravna, a donja mora podići sanduk.',7,6,[],[Gr(0,1,7,null,[[0,30],[6,10]],1),Gr(0,4,7,null,[[0,50,1]])],{v:2,u10:1,u20:1},{k:[v(0,2),u(10,0,4),v(1,1),u(20,1,6)]})]},
{ime:'Strojevi',o:'Struja, zupčanici i poluge rade zajedno.',r:[
T('Motor','Kad dobije struju, motor vrti svoj zupčanik. Pokreni ventilator.',7,5,[B(3,4,6),Mo(3,3),C(7,3,1,60)],[],{zica:6,g1:1},{k:[z(1,7,5)],w:['3,4,RUL','3,4,LUR']}),
T('Obrnuta struja','Ako zamijeniš plus i minus, motor se vrti na drugu stranu.',7,6,[B(3,4,6),Mo(3,2),C(7,1,1,-60)],[],{zica:16,g1:1},{k:[z(1,7,3)],w:['3,4,LURRUL','3,4,RDLLLUUURR']}),
T('Dinamo','Dinamo daje struju tek kad se vrti dovoljno brzo.',7,6,[P(3,9,3,20,60),Ge(5,4,1),Z(5,1,6,1)],[],{zica:12,g1:1,g2:1},{k:[z(2,8,9)],w:['5,4,UUU','5,1,URDDDDDLU']}),
T('Tipkalo','Greda koja se spusti pritisne tipkalo i zatvori strujni krug.',7,6,[Ti(0,5,5,2),B(3,5,6),Z(2,3,6)],[Gr(0,1,7,3,[[1,20]])],{zica:15,u20:1},{k:[u(20,0,6)],w:['5,2,RDDDLLL','5,2,LDLL','2,3,LDDRR']}),
T('Vitlo','Vitlo povuče gredu dolje, ali treba snagu za to.',7,7,[P(2,9,1,60),Vi(0,6,13,9,60,60)],[Gr(0,1,7,3,[[1,80,1]])],{g1:1,g2:1,g3:1,r:1},{k:[z(3,6,9)],rem:[['k0','f1']]}),
T('Elektromagnet','Magnet vuče gredu kad dobije pravi napon. Pazi, baterija je prejaka.',7,6,[Em(0,5,5,2,40),B(2,5,12)],[Gr(0,1,7,null,[[0,100,1]])],{zica:15,o6:1,v:1},{k:[['o6',{x:5,y:5,r:0}],v(0,1)],w:['5,2,RDDDL','5,5,LLL','2,5,LURRRUUR']}),
T('Kočnica','Uže drži kotač. Podigni sanduk i kotač će krenuti.',7,7,[P(3,9,3,20,60,{koc:{b:0,s:0}}),C(11,9,1,-60)],[Gr(0,1,7,null,[[0,60,1]])],{v:1,u20:1,g1:2,g2:1},{k:[v(0,1),u(20,0,6),z(1,7,9),z(1,9,9)]}),
T('Lančana reakcija','Uteg spusti gredu, greda pritisne tipkalo, a motor pokrene ventilator.',7,8,[Ti(0,5,5,2),Mo(2,4),B(4,6,6),C(5,13,1,60)],[Gr(0,1,7,3,[[1,20]])],{zica:19,u20:1,g1:1},{k:[u(20,0,6),z(1,5,11)],w:['4,6,RRUUUUL','5,2,LDDLL','2,4,LDDDRRUR']}),
T('Rampa','Motor preko vitla spusti gredu, a ona upali svjetlo. Motor sam nema dovoljno snage.',7,8,[Vi(0,0,1,9,50,60),Ti(0,2,2,1),Mo(3,6),B(3,7,6),Z(5,4,6,1)],[Gr(0,0,7,4,[[6,60,1]])],{zica:19,g1:1,g3:1,r:1},{k:[z(3,7,9)],rem:[['k0','f0']],w:['3,7,RUL','3,7,LUR','4,6,RUU','5,4,UULLUL','2,1,LDDDDDR']}),
T('Veliki stroj','Kotač, dinamo, magnet, greda, uže i ventilator. Sve ovisi o svemu.',7,8,[P(3,3,3,20,60),Ge(5,1,1),Em(0,4,4,5,40),P(1,13,1,60,20,{koc:{b:0,s:0}}),C(5,15,1,-60)],[Gr(0,4,5,null,[[0,60,1]])],{zica:18,v:1,g1:3,g2:1},{k:[z(2,8,3),v(0,1),z(1,1,15),z(1,3,15)],w:['5,1,DDDDL','5,1,URDDDDDDLLLUR']})]}];
const RAZINE=DIJELOVI.flatMap(d=>d.r);
const SLOBODNO=T('Slobodna radionica','',7,8,[Ti(0,3,3,7)],[Gr(0,6,5,null,[[0,40]])],{zica:40,b6:4,z3:4,z6:4,o6:4,m:2,G:2,p:2,c:3,g1:6,g2:4,g3:3,r:4,v:1,u10:2,u20:2,u30:2},null);
for(const L of[...RAZINE,SLOBODNO]){L.f.forEach((i,k)=>i.id='f'+k);if(L.r){const R=slozi(L);L.par=utrosak(R);
 // žice ima i za duže puteve, a štednju nagrađuju zvjezdice
 if(L.d.zica)L.d.zica=brojZica(R)+12}}
