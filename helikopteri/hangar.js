/* Helikopteri: četiri helikoptera, njihovi modeli, nadogradnje i novac */
'use strict';
/* kamuflaža i zajednički dijelovi */
const kamu=(T,S,D,k=1.1)=>(x,y,z)=>{const q=mrlja(x*k,y*k,z*k),c=q>.75?S:q<-.85?D:T;BO[0]=c[0];BO[1]=c[1];BO[2]=c[2]},uzSpoj=(v,a)=>abs(v-a)<.009;
const staklo_=(x,z)=>{const o=.5+.5*sin((x+z*1.4)*7);boja(24+34*o,46+44*o,58+48*o,1.1)};
const LANS=mat('#59656b',.3,(x,y,z)=>{if(floor(x*40)%9===0)puta(.75)});
/* bacač raketa: crni otvori sprijeda */
function bacac(M,x,y,z,r,l){M.trup([[x+l,z,.001,.001,.001,y],[x+l-.002,z,r,r,r,y],[x-l,z,r*1.06,r*1.06,r*1.06,y],[x-l-.1,z,r*.6,r*.6,r*.6,y],[x-l-.1,z,.001,.001,.001,y]],LANS,14);for(let i=0;i<7;i++){const a=i*PI/3,q=i?r*.62:0,Y=y+cos(a)*q,Z=z+sin(a)*q;M.cijev([x+l-.02,Y,Z],[x+l+.004,Y,Z],r*.24,M_.guma,8)}}
function vodenaM(M,x,y,z){M.cijev([x-.28,y,z],[x+.24,y,z],.034,M_.bijelo,8).cijev([x+.24,y,z],[x+.33,y,z],.034,M_.tamno,8,.008);for(const q of[-1,1])M.kvadar(x-.2,y+q*.045,z-.005,.1,.07,.012,M_.tamno)}
function kotacS(M,x,y,r,z=r){M.cijev([x,y-.045,z],[x,y+.045,z],r,M_.guma,14).cijev([x,y-.05,z],[x,y+.05,z],r*.5,M_.celik,10)}
/* ploča repa s debljinom; točke [x,y,z] */
function peraja(M,a,b,c,d,m,t=.022,os=1){const p=(q,s)=>{const r=[...q];r[os]+=s*t;return r},A=[a,b,c,d];M.plocica(...A.map(q=>p(q,1)),m).plocica(...A.map(q=>p(q,-1)),m);for(let i=0;i<4;i++){const u=A[i],v=A[(i+1)%4];M.plocica(p(u,-1),p(v,-1),p(v,1),p(u,1),m)}}
function glavaR(M,x,z0,z){M.tokar(x,0,[[.1,z0],[.065,z0+.07],[.038,z0+.09],[.038,z]],M_.tamno,12).tokar(x,0,[[.001,z+.07],[.08,z+.05],[.1,z+.01],[.06,z-.03]],M_.celik,12)}

/* jurišni Grom: uska dvostruka kabina, krila s četiri bacača */
function srsen(T=[88,98,70],S_=[122,124,86],D_=[56,66,50]){const M=new Mreza(),lim=kamu(T,S_,D_);
 const trup=mat(T,.26,(x,y,z)=>{lim(x,y,z);const Y=abs(y),pr=x>.72&&x<1.2&&z>.50-.12*(x-.9),st=x>.16&&x<=.66&&z>.63&&z<.86;if(pr||st){const ok=(pr&&(Y<.014||abs(x-.95)<.013||x<.745||z<.525-.12*(x-.9)))||(st&&(x<.185||x>.635||abs(x-.41)<.013||z<.65||z>.84));ok?boja(40,46,38,.2):staklo_(x,z);return}if(uzSpoj(x,.12)||uzSpoj(x,-.3)||uzSpoj(x,-.62)||(x<.7&&x>-.6&&uzSpoj(z,.38)))puta(.64);if(z<.24)puta(.82)});
 M.trup([[1.44,.36,.001,.001,.001],[1.42,.36,.08,.06,.06],[1.3,.37,.15,.11,.12],[1.15,.385,.19,.16,.15],[.95,.40,.215,.27,.17],[.72,.41,.235,.34,.19],[.6,.42,.245,.36,.20],[.42,.43,.26,.46,.21],[.1,.45,.28,.49,.22],[-.25,.47,.28,.46,.22],[-.55,.50,.23,.34,.19],[-.85,.535,.15,.20,.14],[-1.02,.55,.115,.14,.11]],trup,28,.8);
 const rep=mat(T,.26,(x,y,z)=>{lim(x,y,z);if(x<-1.5&&x>-1.6)boja(214,92,40,.2);else if(uzSpoj(x,-1.25)||uzSpoj(x,-1.9))puta(.62)});M.trup([[-.98,.55,.12,.145,.115],[-1.4,.58,.09,.10,.085],[-1.9,.62,.065,.075,.065],[-2.12,.65,.05,.06,.05],[-2.14,.65,.001,.001,.001]],rep,14);
 const mot=mat(T,.26,(x,y,z)=>{lim(x,y,z);if(x>.22)boja(18,20,20,.1);else if(x<-.15&&x>-.4&&floor(x*44)%2===0)puta(.5)});
 for(const q of[-1,1]){M.trup([[.3,.80,.001,.001,.001,q*.25],[.29,.80,.10,.09,.09,q*.25],[.1,.80,.135,.12,.12,q*.25],[-.45,.79,.125,.11,.11,q*.25],[-.62,.77,.08,.07,.07,q*.27]],mot,14,.8);M.cijev([-.58,q*.27,.77],[-.8,q*.36,.79],.075,M_.celik,10,.082,false).cijev([-.74,q*.335,.785],[-.8,q*.36,.79],.062,M_.guma,10,.062)}
 M.trup([[.2,.88,.10,.10,.1],[-.1,.9,.14,.12,.1],[-.5,.86,.09,.08,.1]],mot,14);glavaR(M,0,1.0,1.2);
 const kr=mat(T,.22,(x,y,z)=>{lim(x,y,z);if(x>.12)puta(.7)});M.trup([[.2,.46,.001,.001,.001],[.17,.46,.95,.026,.022],[0,.465,.95,.045,.026],[-.2,.46,.95,.008,.008]],kr,16,.35);
 for(const q of[-1,1]){bacac(M,.06,q*.52,.30,.10,.28);bacac(M,.04,q*.80,.31,.085,.24);for(const y of[.52,.80])M.kvadar(0,q*y,.38,.2,.03,.07,M_.tamno);vodenaM(M,.06,q*.955,.47)}
 M.gruda(1.3,0,.24,.095,.085,M_.staklo,0,1,12);M.tokar(.98,0,[[.1,.24],[.1,.14],[.001,.13]],M_.tamno,12).cijev([1.0,0,.17],[1.62,0,.13],.026,M_.celik,8).cijev([1.5,0,.137],[1.64,0,.128],.038,M_.tamno,8);
 for(const q of[-1,1]){M.cijev([.5,q*.24,.3],[.42,q*.42,.13],.03,M_.tamno,7);kotacS(M,.42,q*.46,.12)}kotacS(M,-1.75,0,.075,.3);M.cijev([-1.7,0,.56],[-1.75,0,.3],.025,M_.tamno,7);
 const per=mat([68,78,56],.2,(x,y,z)=>{if(z>1.18)boja(214,92,40,.2);else if(uzSpoj(z,.9))puta(.6)});peraja(M,[-1.78,0,.66],[-2.12,0,.66],[-2.38,0,1.28],[-2.14,0,1.28],per);peraja(M,[-1.95,-.5,.66],[-2.16,-.5,.66],[-2.16,.5,.66],[-1.95,.5,.66],per,.014,2);M.cijev([-2.12,0,.98],[-2.12,.12,.98],.035,M_.celik,8);
 M.zavrsi();M.rotori=[[0,0,1.21,1.52,4,1]];M.repni=[-2.12,.135,.98];M.repR=.31;M.svj=[.97,.47,[-2.34,0,1.3]];M.plat=228;return M}

/* transportni Debeljko: dva velika rotora, široki trup, strijelci na vratima */
function bura(T=[112,112,92],S_=[142,136,106],D_=[80,84,70]){const M=new Mreza(),lim=kamu(T,S_,D_,.8);
 const trup=mat(T,.2,(x,y,z)=>{lim(x,y,z);const Y=abs(y),pr=x>1.42&&z>.47&&z<.80,bo=x>1.12&&x<=1.40&&z>.52&&z<.74&&Y>.25,pz=z>.55&&z<.68&&Y>.3&&x<.45&&x>-1.1&&hypot(((x+10)%.34)-.17,z-.615)<.062,vr=x>.62&&x<.98&&z>.3&&z<.74&&Y>.28;if(pr||bo||pz){const ok=(pr&&(Y<.014||abs(Y-.2)<.012||z<.49||z>.78))||(bo&&(x<1.14||z<.54||z>.72));ok?boja(48,50,42,.1):staklo_(x,z);return}if(vr){boja(26,28,26,0);if(x<.64||x>.96||z>.72)boja(70,72,58);return}if(x<-1.18&&x>-1.3)boja(226,172,44,.2);else if(uzSpoj(x,1.05)||uzSpoj(x,.55)||uzSpoj(x,-.3)||uzSpoj(x,-1.15)||(Y>.25&&uzSpoj(z,.28)))puta(.64);if(z<.2)puta(.82)});
 M.trup([[1.86,.42,.001,.001,.001],[1.84,.42,.14,.1,.1],[1.74,.44,.25,.19,.17],[1.56,.46,.33,.28,.22],[1.3,.48,.385,.33,.26],[.9,.49,.40,.34,.28],[-.9,.49,.40,.34,.28],[-1.35,.52,.38,.33,.24],[-1.75,.60,.31,.27,.16],[-1.98,.66,.25,.2,.09],[-2.0,.66,.001,.001,.001]],trup,28,.55);
 const st=mat(T,.2,(x,y,z)=>{lim(x,y,z);if(uzSpoj(z,1.0))puta(.6)});
 const stup_=(x,d,z0,z1,s)=>{const r=[];for(let i=0;i<=5;i++){const t=i/5,z=lerp(z0,z1,t),w=lerp(.34*s,.17,t),q=lerp(.27,.12,t);r.push(Array.from({length:16},(_,j)=>{const a=j/16*2*PI;return[x+d*t+cos(a)*w*(cos(a)<0?1.5:1),sin(a)*q,z]}))}M.ploha(r,st);M.ploha([r[5],r[5].map(p=>[x+d,0,z1+.02])],st)};
 stup_(1.28,.02,.74,1.06,.9);stup_(-1.45,-.02,.72,1.36,1.15);glavaR(M,1.3,1.04,1.2);glavaR(M,-1.47,1.34,1.5);
 const mot=mat(T,.22,(x,y,z)=>{lim(x,y,z);if(x>-.94)boja(18,20,20,.1);else if(uzSpoj(x,-1.2))puta(.6)});for(const q of[-1,1]){M.trup([[-.9,1.0,.001,.001,.001,q*.33],[-.91,1.0,.11,.11,.11,q*.33],[-1.1,1.0,.135,.135,.135,q*.33],[-1.6,1.0,.12,.12,.12,q*.33],[-1.75,1.0,.085,.085,.085,q*.34]],mot,14);M.cijev([-1.72,q*.34,1.0],[-1.92,q*.37,1.02],.088,M_.celik,10,.095,false).cijev([-1.86,q*.36,1.01],[-1.92,q*.37,1.02],.072,M_.guma,10)}
 M.kvadar(-.15,0,.82,1.9,.16,.05,st);
 for(const q of[-1,1]){const y=q*.47;M.trup([[.55,.3,.001,.001,.001,y],[.53,.3,.09,.09,.09,y],[.3,.3,.14,.15,.13,y],[-.95,.3,.14,.15,.13,y],[-1.2,.3,.06,.07,.06,y],[-1.22,.3,.001,.001,.001,y]],st,14,.75);bacac(M,.1,q*.72,.24,.085,.22);M.kvadar(.06,q*.63,.3,.18,.18,.03,M_.tamno);
  kotacS(M,.95,q*.42,.11);kotacS(M,-1.0,q*.46,.12);M.cijev([.95,q*.36,.25],[.95,q*.36,.11],.025,M_.tamno,7);
  M.cijev([.8,q*.38,.42],[.8,q*.44,.5],.03,M_.tamno,7).cijev([.78,q*.42,.5],[.98,q*.78,.44],.02,M_.celik,7).cijev([.93,q*.69,.455],[.99,q*.80,.437],.03,M_.tamno,7)}
 M.zavrsi();M.rotori=[[1.3,0,1.21,1.48,3,1],[-1.47,0,1.51,1.48,3,-1]];M.repni=null;M.svj=[.5,.55,[-1.98,0,.86]];M.plat=330;return M}

/* pokusna Munja: tamni plohasti trup, dva suprotna rotora i potisna elisa */
function munja(){const M=new Mreza(),T=[62,68,78],lim=(x,y,z)=>{const q=sum3(floor((x+z*.6)*6),floor(y*5+50),floor((z-x*.3)*7));const k=.9+.22*q;BO[0]=T[0]*k;BO[1]=T[1]*k;BO[2]=T[2]*k};
 const trup=mat(T,.5,(x,y,z)=>{lim(x,y,z);const Y=abs(y);if(x>.42&&x<1.12&&z>.50-.1*(x-.7)){if(abs(x-.62)<.011||z<.515-.1*(x-.7))boja(30,32,38,.3);else{const o=.5+.5*sin((x+z*1.4)*6);boja(120+70*o,74+46*o,22+18*o,1.2)}return}if(uzSpoj(z,.42)&&x<1.1)boja(255,150,46,0);else if(uzSpoj(x,.3)||uzSpoj(x,-.35)||uzSpoj(x,-.85))puta(.55)});
 M.trup([[1.5,.36,.001,.001,.001],[1.45,.36,.05,.035,.03],[1.2,.38,.17,.10,.10],[.9,.40,.28,.22,.16],[.6,.41,.35,.33,.19],[.25,.42,.39,.37,.20],[-.2,.43,.38,.36,.20],[-.6,.46,.30,.28,.17],[-1.0,.50,.19,.18,.13],[-1.5,.54,.11,.10,.08],[-1.78,.56,.07,.07,.06]],trup,20,1.22);
 const t2=mat(T,.45,(x,y,z)=>{lim(x,y,z);if(x>.2)boja(14,15,18,.1)});for(const q of[-1,1])M.trup([[.26,.62,.001,.001,.001,q*.24],[.25,.62,.09,.07,.06,q*.24],[0,.64,.13,.1,.08,q*.24],[-.5,.62,.12,.09,.08,q*.23],[-.85,.58,.06,.04,.05,q*.18]],t2,12,1.1);
 M.trup([[.28,.76,.001,.001,.001],[.2,.76,.09,.09,.05],[0,.78,.12,.13,.08],[-.35,.76,.07,.08,.06],[-.4,.76,.001,.001,.001]],t2,14,1.1);M.tokar(0,0,[[.07,.86],[.045,.95],[.045,1.34]],M_.tamno,12).tokar(0,0,[[.001,1.06],[.1,1.05],[.1,.99],[.05,.98]],M_.celik,12).tokar(0,0,[[.001,1.39],[.06,1.38],[.1,1.33],[.1,1.27],[.05,1.26]],M_.celik,12);
 const kr=mat(T,.4,(x,y,z)=>{lim(x,y,z);if(abs(y)>.70)boja(255,150,46,0)});for(const q of[-1,1]){peraja(M,[.22,q*.3,.40],[-.35,q*.3,.40],[-.45,q*.74,.34],[-.18,q*.74,.34],kr,.02,2);bacac(M,-.12,q*.55,.28,.075,.22);vodenaM(M,-.12,q*.70,.30);peraja(M,[-1.25,q*.06,.56],[-1.68,q*.06,.56],[-1.92,q*.42,1.02],[-1.66,q*.42,1.02],kr,.016,1);
  M.cijev([.45,q*.2,.3],[.45,q*.3,.06],.022,M_.tamno,7);kotacS(M,.45,q*.31,.07);M.cijev([-.5,q*.2,.34],[-.5,q*.3,.06],.022,M_.tamno,7);kotacS(M,-.5,q*.31,.07)}
 M.gruda(1.16,0,.27,.06,.055,M_.staklo,0,1,10).cijev([.9,0,.2],[1.42,0,.19],.024,M_.celik,8).cijev([1.3,0,.192],[1.44,0,.189],.034,M_.tamno,8).cijev([-1.74,0,.56],[-1.92,0,.56],.06,M_.tamno,10,.02);
 M.zavrsi();M.rotori=[[0,0,1.03,1.28,3,1],[0,0,1.30,1.28,3,-1]];M.repni=[-1.86,0,.56];M.repR=.34;M.repOs='x';M.svj=[.74,.34,[-1.82,0,1.0]];M.plat=200;return M}

/* k ključ svojstva koje raste po razini; zajedničko: dodaj broj ili množi */
const NAD={motor:{ime:'Motor',opis:'+5 % brzine',f:(h)=>{h.brz*=1.05}},
 oklop:{ime:'Oklop',opis:h=>'+'+h.nOk+' oklopa',f:h=>{h.oklop+=h.nOk}},
 top:{ime:'Top',opis:'+15 % štete i +60 metaka',f:h=>{h.topS*=1.15;h.top+=60}},
 rakete:{ime:'Bacači raketa',opis:'+6 raketa i +10 % štete',f:h=>{h.rakete+=6;h.rakS*=1.1}},
 vodene:{ime:'Vođene rakete',opis:'+2 rakete i +8 % štete',f:h=>{h.vodene+=2;h.vodS*=1.08}},
 mamci:{ime:'Mamci',opis:'+3 mamca',f:h=>{h.mamci+=3}},
 spremnik:{ime:'Spremnik goriva',opis:'+20 goriva',f:h=>{h.gorivo+=20}},
 vitlo:{ime:'Vitlo',opis:'30 % brže i dohvaća dalje',f:h=>{h.vitlo*=1.3;h.doh+=.25}},
 strijelac:{ime:'Strijelci na vratima',opis:'+35 % štete',f:h=>{h.str*=1.35}},
 prikriv:{ime:'Prikrivenost',opis:'protivnici te vide s 6 % manje udaljenosti',f:h=>{h.vid-=.06}}};
const CIJENE=[300,600,1000];
const HELIKOPTERI=[
 {ime:'Lasta',uloga:'Laki izviđač',opis:'Okretan i štedljiv. Nadogradnje su najjeftinije.',mod:()=>{const M=vjetrusa();M.rotori=[[0,0,1.13,1.32,4,1]];M.svj=[.62,.44,[-1.86,0,1.04]];M.plat=196;return M},nakon:0,cj:.8,oklop:100,gorivo:100,top:400,rakete:24,vodene:6,mamci:8,mjesta:6,brz:1,nosi:.72,topS:4,rakS:36,vodS:200,trosi:.85,vid:1,vitlo:1,doh:0,str:0,tijelo:.58,lans:[.35,.52,.285],cijev:[.95,0,.1],ton:1,nOk:15,nad:['motor','oklop','top','vodene','mamci']},
 {ime:'Grom',uloga:'Jurišni helikopter',opis:'Jak oklop, teži top i najviše raketa. Nešto je sporiji.',mod:()=>srsen(),nakon:2,cj:1,oklop:150,gorivo:100,top:500,rakete:38,vodene:8,mamci:8,mjesta:2,brz:.92,nosi:.68,topS:5.2,rakS:42,vodS:220,trosi:1,vid:1,vitlo:1,doh:0,str:0,tijelo:.62,lans:[.35,.66,.3],cijev:[1.6,0,.13],ton:.88,nOk:25,nad:['oklop','top','rakete','vodene','spremnik']},
 {ime:'Debeljko',uloga:'Transportni helikopter',opis:'Prima 14 ljudi, teret ga gotovo ne usporava, a strijelci na vratima sami gađaju protivnike.',mod:()=>bura(),nakon:3,cj:1,oklop:200,gorivo:150,top:300,rakete:14,vodene:4,mamci:14,mjesta:14,brz:.88,nosi:.93,topS:4,rakS:36,vodS:200,trosi:1.15,vid:1,vitlo:1.6,doh:.4,str:3.2,tijelo:.85,lans:[.3,.72,.24],cijev:[1.8,0,.3],ton:.7,nOk:30,nad:['oklop','strijelac','vitlo','rakete','mamci']},
 {ime:'Munja',uloga:'Pokusni helikopter',opis:'Najbrži i teško uočljiv: protivnici ga vide tek iz blizine.',mod:munja,nakon:8,cj:1.3,oklop:120,gorivo:110,top:450,rakete:28,vodene:10,mamci:10,mjesta:4,brz:1.14,nosi:.75,topS:5,rakS:40,vodS:240,trosi:1,vid:.76,vitlo:1.2,doh:.1,str:0,tijelo:.55,lans:[.15,.55,.28],cijev:[1.42,0,.19],ton:1.25,nOk:18,nad:['motor','prikriv','oklop','top','vodene']}];

/* ---------- stanje ---------- */
const gotova=mi=>[0,1,2].some(t=>zapis.misije?.[mi+'-'+t]),slobodan=i=>!HELIKOPTERI[i].nakon||gotova(HELIKOPTERI[i].nakon-1),razina=(i,k)=>zapis.nad?.[i+k]||0;
/* stari zapis iz treće faze: nagrade za već završene misije */
if(zapis.novac===undefined){zapis.novac=0;zapis.placeno={};MISIJE.forEach((m,i)=>{if(gotova(i)){zapis.novac+=m.nagrada;zapis.placeno[i]=1}})}
function oprema(i,prob=false){const H={...HELIKOPTERI[i]};if(!prob||slobodan(i))for(const k of H.nad)for(let n=razina(i,k);n>0;n--)NAD[k].f(H);H.oklop=round(H.oklop);H.i=i;return H}
const izabran=()=>zapis.nacin==='borba'?(slobodan(zapis.heli||0)?zapis.heli||0:0):zapis.helip??(zapis.heli||0);
let HELI=oprema(0);const MODH=[];
function opremi(i=izabran()){HELI=oprema(i);MOD=MODH[i]||(MODH[i]=HELI.mod())}
const cijena=(i,k)=>{const n=razina(i,k);return n<3?round(CIJENE[n]*HELIKOPTERI[i].cj/10)*10:0};
/* zarada na kraju misije; ponovljena misija plaća 40 % nagrade */
function zarada(ok,mi){const r=[],m=MISIJE[mi];if(ok)r.push(zapis.placeno[mi]?['Nagrada za ponovljenu misiju',round(m.nagrada*.04)*10]:['Nagrada za misiju',m.nagrada]);const d=ok?B.dod.filter(z=>z.gotov).length:0;if(d)r.push(['Dodatni zadatak',d*300]);if(B.uni)r.push(['Uništeni protivnici',B.uni*12]);if(B.spaseno)r.push(['Spašeni ljudi',B.spaseno*40]);if(ok&&!B.izg)r.push(['Helikopter bez gubitka',200]);if(ok)zapis.placeno[mi]=1;zapis.novac+=r.reduce((a,x)=>a+x[1],0);return r}

/* ---------- zaslon hangara ---------- */
let uH_=false,hI=0;
function uHangar(){uH_=true;hI=izabran();crtajHangar();prikazi('hangar')}
function izHangara(){uH_=false;const iz=$('hangar').dataset.iz,b=iz==='brifing';opremi();if(iz==='iduca')iduca();else if(b)brifing();else uIzbornik()}
const kn=n=>n.toLocaleString('hr-HR')+' €';
function crtajHangar(){opremi(hI);heli.kut=.4;const H=oprema(hI),D=HELIKOPTERI[hI],sl=slobodan(hI),prob=zapis.nacin!=='borba';
 $('hn').textContent=kn(zapis.novac);$('hl').innerHTML=HELIKOPTERI.map((h,i)=>`<button data-h="${i}" aria-pressed="${i===hI}"><b>${h.ime}</b><small>${slobodan(i)?(i===izabran()?'Odabran':'Otključan'):'Zaključan'}</small></button>`).join('');
 $('ho').textContent=D.uloga+'. '+D.opis+(sl?'':` Otključava se nakon ${D.nakon}. misije.`+(prob?' U probnom letu možeš ga isprobati.':' Isprobaj ga u probnom letu.'));
 const vm=h=>(h.topS*10+h.rakS*h.rakete*.05+h.vodS*h.vodene*.03+h.str*7),st=[['Oklop',h=>h.oklop,290],['Brzina',h=>h.brz*252,335,' km/h'],['Vatrena moć',vm,260],['Gorivo',h=>h.gorivo/h.trosi,160],['Mjesta',h=>h.mjesta,14]];
 $('hs').innerHTML=st.map(([t,f,m,j=''])=>{const a=f(D),b=f(H);return`<span>${t}</span><i><u style="width:${min(100,a/m*100)}%"></u><u class="p" style="width:${max(0,min(100,b/m*100)-min(100,a/m*100))}%"></u></i><b>${round(b)}${j}</b>`}).join('');
 $('hu').innerHTML=D.nad.map(k=>{const n=razina(hI,k),c=cijena(hI,k),N_=NAD[k];return`<li><div><b>${N_.ime}</b><small>${typeof N_.opis==='function'?N_.opis(D):N_.opis}</small></div><em aria-label="razina ${n} od 3">${[0,1,2].map(i=>`<i${i<n?' class="d"':''}></i>`).join('')}</em>${n>2?'<span>Najviša razina</span>':`<button data-u="${k}"${!sl||zapis.novac<c?' disabled':''}>${kn(c)}</button>`}</li>`}).join('')}
document.addEventListener('click',e=>{const d=e.target.closest?.('[data-h],[data-u]')?.dataset;if(!d)return;
 if(d.h){hI=+d.h;if(zapis.nacin!=='borba')zapis.helip=hI;else if(slobodan(hI))zapis.heli=hI;znak('tlo')}
 else{const c=cijena(hI,d.u);if(!slobodan(hI)||!c||zapis.novac<c)return;zapis.novac-=c;(zapis.nad||={})[hI+d.u]=razina(hI,d.u)+1;znak('oznaka')}
 spremi();crtajHangar();document.querySelector(d.h?`[data-h="${d.h}"]`:`[data-u="${d.u}"]:not(:disabled)`)?.focus()});
