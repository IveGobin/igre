'use strict';
/* Prebačaj: pravila, teren, let granata i računalni protivnik. Bez crtanja; sve što se vidi i čuje javlja se kroz P.ev */
const W=2200,H=1000,G=.16,VMAX=17.5,VJ=.0025,GOR=260,POTEZ=45*60,TAU=Math.PI*2,RAD=Math.PI/180;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lin=(a,b,k)=>a+(b-a)*k;
const slucaj=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(TAU*Math.random());

// k: tipka; pom: pomagalo, u traci stoji zasebno; tocka: bira se mjesto na karti; pj: oružje vojnika; odmah: puca bez skupljanja snage; brz: dio pune brzine izbačaja; domet: za metke
// kol: komada po ekipi (99 = bez ograničenja); r: polumjer; d: šteta; ai: koliko računalo škrtari (manje od nule za precizna oružja, jer obični hici često promaše)
const ORUZJA=[
 {id:'granata',k:'1',n:'Granata',o:'Pouzdana i bez ograničenja.',kol:99,r:42,d:45,ai:0},
 {id:'teska',k:'2',n:'Teška granata',o:'Velik krater i velika šteta.',kol:2,r:72,d:70,ai:14},
 {id:'kasetna',k:'3',n:'Kasetna',o:'Na vrhu leta raspadne se na pet manjih.',kol:2,r:27,d:21,ai:9},
 {id:'odbojna',k:'4',n:'Odbojna',o:'Odbija se od tla i puca nakon tri sekunde.',kol:3,r:50,d:52,ai:0},
 {id:'busilica',k:'5',n:'Bušilica',o:'Prokopa se kroz brdo pa eksplodira.',kol:2,r:50,d:55,ai:6},
 {id:'napalm',k:'6',n:'Napalm',o:'Vatra teče nizbrdo i peče sve u udubini.',kol:2,r:18,d:8,ai:10,vatre:26},
 {id:'mina',k:'7',n:'Mina',o:'Baci je blizu. Čeka tenk koji naiđe.',kol:2,r:46,d:48,ai:0,brz:.5},
 {id:'stit',k:'8',n:'Štit',o:'Upije 50 štete. Ne troši potez.',kol:1,r:0,d:0,ai:0,odmah:1,pom:1},
 {id:'zracni',k:'9',n:'Zračni napad',o:'Klikni metu. Strelice gore i dolje mijenjaju smjer aviona.',kol:2,r:38,d:32,ai:16,odmah:1},
 {id:'vodena',k:'0',n:'Vođena raketa',o:'Nakon ispaljivanja skreće prema mišu ili kamo pokazuju strelice.',kol:1,r:42,d:45,ai:-6,odmah:1},
 {id:'laser',k:'R',n:'Laserska raketa',o:'Klikni neprijatelja i odaberi kut luka. Snaga se izračuna sama.',kol:2,r:38,d:40,ai:-10,odmah:1},
 {id:'mitraljez',k:'T',n:'Mitraljez',o:'Rafal ravno naprijed. Samo za blizu.',kol:3,r:0,d:2.2,ai:-14,odmah:1,domet:420,metaka:20,raz:3,sirina:.035},
 {id:'puska',k:'1',n:'Puška',o:'Tri metka ravno naprijed, bez ograničenja.',kol:99,r:0,d:7,ai:0,odmah:1,pj:1,domet:700,metaka:3,raz:13,sirina:.01},
 {id:'bomba',k:'2',n:'Ručna bomba',o:'Odbija se od tla i puca nakon tri sekunde.',kol:4,r:38,d:40,ai:2,pj:1,brz:.62},
 {id:'molotov',k:'3',n:'Molotovljev koktel',o:'Razbije se i zapali tlo.',kol:2,r:12,d:5,ai:6,pj:1,brz:.62,vatre:15},
 {id:'dinamit',k:'4',n:'Dinamit',o:'Spustiš ga do nogu i bježiš. Puca nakon četiri sekunde.',kol:1,r:78,d:75,ai:8,pj:1,odmah:1},
 {id:'potres',k:'F',n:'Potres',o:'Spusti tlo oko mete i odgurne sve u blizini. Opasan uz vodu.',kol:2,r:170,d:14,ai:0},
 {id:'railgun',k:'G',n:'Railgun',o:'Ravno preko cijele karte, i kroz tanje brdo. Uzak pogodak, bez vjetra.',kol:2,r:0,d:45,ai:-2,odmah:1},
 {id:'nasip',k:'H',n:'Nasip',o:'Klikni blizu sebe. Strelice gore i dolje biraju rampu ili zid.',kol:2,r:0,d:0,ai:0,odmah:1,pom:1,tocka:1},
 {id:'teleport',k:'J',n:'Teleporter',o:'Klikni mjesto na karti i odmah si ondje.',kol:1,r:0,d:0,ai:0,odmah:1,pom:1,tocka:1},
 {id:'jet',k:'5',n:'Jet-pack',o:'Leti strelicama dok ima goriva. Ne troši potez.',kol:1,r:0,d:0,ai:0,odmah:1,pom:1,pj:1}];
const OI=Object.fromEntries(ORUZJA.map((o,i)=>[o.id,i]));
// koja oružja ima tenk, a koja vojnik
const oruzjaZa=t=>ORUZJA.map((o,i)=>i).filter(i=>!!ORUZJA[i].pj==!!t.pj).sort((a,b)=>!!ORUZJA[a].pom-!!ORUZJA[b].pom||a-b);
const VOJNICI=[['Pero','Joso'],['Ivo','Duje']],VOJ_HP=50;
const IMENA=[['Jura','Barica','Štef','Mate','Dora'],['Luce','Ante','Fran','Kata']];

/* ---------- teren ---------- */
const cvrsto=(P,x,y)=>{x|=0;y|=0;return x>=0&&x<W&&y>=0&&y<H?P.T[y*W+x]:0};
function tlo(P,x,y){x|=0;if(x<0||x>=W)return H+300;for(y=Math.max(0,y|0);y<H;y++)if(P.T[y*W+x])return y;return H+300}

function teren(P,tema,r){
 const T=P.T,o=P.cfg?.ravno?{...TEREN[tema],amp:TEREN[tema].amp*.6,jaz:0,spilje:0,lebdi:0}:TEREN[tema],h=new Float32Array(W),f=[];
 for(let i=0;i<5;i++)f.push([o.val*(1+i*.9)*(.8+r()*.4),r()*TAU,1/(1+i*1.1)]);
 for(let x=0;x<W;x++){let s=0,n=0;for(const[k,p,a]of f){let v=Math.sin(x/W*TAU*k+p);if(o.ostro)v=1-2*Math.abs(v);if(o.dina)v=Math.sin(x/W*TAU*k+p+.7*Math.sin(x/W*TAU*k+p));s+=v*a;n+=a}
  h[x]=o.baza+o.amp*s/n*1.5}
 for(let i=0;i<o.jaz;i++){const g=W*(i+1)/(o.jaz+1)+(r()-.5)*120,w=55+r()*45;for(let x=0;x<W;x++){const d=Math.abs(x-g);if(d<w+90)h[x]=lin(-60,h[x],cl((d-w)/90,0,1)**.6)}}
 for(let x=0;x<W;x++){const d=Math.min(x,W-1-x)-34;h[x]=lin(-60,h[x],cl(d/95,0,1)**.55);const y0=Math.round(H-95-cl(h[x],-80,600));for(let y=Math.max(60,y0);y<H;y++)T[y*W+x]=1}
 const elipsa=(cx,cy,a,b,v)=>{for(let y=Math.max(0,cy-b|0);y<Math.min(H,cy+b);y++)for(let x=Math.max(0,cx-a|0);x<Math.min(W,cx+a);x++){const q=((x-cx)/a)**2+((y-cy)/b)**2+.12*Math.sin(x*.09+cy)+.1*Math.sin(y*.13+cx);if(q<.88){if(!v&&P.S&&T[y*W+x])P.S[y*W+x]=1;T[y*W+x]=v}}};
 for(let i=0;i<o.spilje;i++){const x=220+r()*(W-440),t=tlo(P,x,0);if(t<H-230)elipsa(x,t+90+r()*60,70+r()*70,24+r()*20,0)}
 for(let i=0;i<o.lebdi;i++){const x=W*(i+1)/(o.lebdi+1)+(r()-.5)*200,t=Math.min(tlo(P,x,0),H-150);elipsa(x,Math.max(150,t-190-r()*60),60+r()*55,18+r()*10,1)}
}
const TEREN=[
 {val:1.1,amp:120,baza:210,jaz:0,spilje:2,lebdi:0},
 {val:1.7,amp:190,baza:270,jaz:0,spilje:6,lebdi:2},
 {val:1.05,amp:240,baza:300,jaz:0,spilje:2,lebdi:0,ostro:1},
 {val:1.9,amp:150,baza:220,jaz:1,spilje:0,lebdi:1,dina:1},
 {val:1.5,amp:130,baza:200,jaz:3,spilje:1,lebdi:2}];

// prvo pravo tlo odozgo: tanke lebdeće stijene se preskaču
function povrsina(P,x){let y=tlo(P,x,0);for(let k=0;k<4&&y<H;k++){let d=0;while(d<56&&cvrsto(P,x,y+d))d++;if(d>=56||y+d>=H)break;y=tlo(P,x,y+d+1)}return y}
function smjesti(P,x0,r){ // nađi ravno mjesto blizu x0, a ako ga nema, poravnaj plato
 for(let k=0;k<24;k++){const x=x0+(k%2?-1:1)*Math.ceil(k/2)*9,y=povrsina(P,x);
  if(x<150||x>W-150||y>H-120)continue;let ok=1;for(const d of[-40,-28,-14,14,28,40])if(Math.abs(tlo(P,x+d,y-44)-y)>Math.abs(d)*.75+4)ok=0;
  if(ok)return[x,y]}
 const x=cl(x0,150,W-150)|0,y=Math.min(povrsina(P,x),H-170);
 for(let i=-46;i<=46;i++)for(let yy=Math.max(0,y-70);yy<H;yy++){const rub=Math.max(0,Math.abs(i)-34);if(yy>=y+rub*1.2)P.T[yy*W+x+i]=1;else if(yy>=y-60+rub*3)P.T[yy*W+x+i]=0}
 return[x,y]}

/* ---------- partija ---------- */
// cfg: tema, seme, zrak, vjetar (najjači), potop (krug kad voda krene rasti), strane, ekipe:[{ime,ai:null|0..2,n,pj,hp,div,dop,vise,gor,nisan}]; pj: koliko vojnika uz tenkove; dop: dopuštena oružja (inače sva); vise: dodatni komadi po oružju; gor: množitelj goriva; nisan: koliko koraka putanje se vidi
function novaPartija(cfg){
 const P={cfg,T:new Uint8Array(W*H),S:new Uint8Array(W*H),ev:[],tenkovi:[],prj:[],vatra:[],mine:[],bacve:[],sand:[],avion:null,voda:H-55,vodaC:H-55,krug:0,potezi:0,vjetar:0,faza:'smiri',t:30,akt:null,nab:0,puni:false,oruzje:0,cilj:null,avSm:1,ulaz:{},pobjednik:null},r=slucaj(cfg.seme);
 teren(P,cfg.tema,r);
 P.ekipe=cfg.ekipe.map((e,i)=>({ime:e.ime,ai:e.ai,i,dop:e.dop||null,gor:GOR*(e.gor||1),nisan:e.nisan||0,zal:ORUZJA.map(o=>e.dop&&!e.dop.includes(o.id)?0:(o.id=='zracni'?cfg.zrak:o.kol)+(e.vise?.[o.id]||0)),zadnji:-1,oruzje:0,oruzjeV:OI.puska,steta:0,hitaca:0}));
 // vojnici se izmiješaju među tenkove; bez njih se r() ne troši, pa bitke iz kampanje ostaju iste
 const red=cfg.ekipe.map(c=>{const l=[...Array(c.n).fill(0),...Array(c.pj||0).fill(1)];if(c.pj)for(let i=l.length;i-->1;){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l});
 const ost=red.map(l=>l.length),uk=ost[0]+ost[1],naz=[0,0],nazV=[0,0];let na=cfg.strane?0:r()<.5?0:1;
 for(let i=0;i<uk;i++){if(!ost[na])na=1-na;const c=cfg.ekipe[na],pj=red[na].shift(),k=pj?nazV[na]++:naz[na]++;ost[na]--;const div=!pj&&c.div&&k==0,s=pj?.62:div?1.45:1,hp=pj?VOJ_HP:div?c.divHp||200:c.hp||100;
  const[x,y]=smjesti(P,uk<3?(i?W-420:420)+(r()-.5)*160:190+(W-380)*(i+.5)/uk+(r()-.5)*50,r);
  P.tenkovi.push({e:na,pj,ime:pj?VOJNICI[na][k%2]:div?c.div:(c.imena||IMENA[na])[k%(c.imena||IMENA[na]).length],x,y,vx:0,vy:0,zrak:false,hp,max:hp,sef:div&&SEFOVI[c.div]?c.div:null,brP:0,sm:x<W/2?1:-1,el:40,nag:0,gorivo:P.ekipe[na].gor,stit:0,ziv:true,umire:0,s,snaga:0});
  if(!cfg.strane)na=1-na;else if(!ost[na])na=1-na}
 postaviObjekt(P,r);
 for(const t of P.tenkovi){const g=!t.plovi&&podloga(P,t,t.x,t.y);if(g){t.y=g.y;t.nag=g.nag}}
 postaviBacve(P);
 P.red=cfg.prvi??(r()<.5?0:1);P.red=1-P.red;return P}

/* bačve s gorivom: vlastiti niz slučajnih brojeva, pa teren i raspored tenkova ostaju isti; b.pali: koliko još do praska */
const BACVA={r:46,d:38};
function postaviBacve(P){const r=slucaj(P.cfg.seme+77),dobro=x=>{const y=tlo(P,x,0);return x>90&&x<W-90&&y<P.voda-40&&Math.abs(tlo(P,x-9,0)-y)<9&&Math.abs(tlo(P,x+9,0)-y)<9&&P.tenkovi.every(t=>Math.abs(t.x-x)>105)&&P.bacve.every(b=>Math.abs(b.x-x)>=21)};
 for(let k=0,n=0;k<140&&n<6;k++){const x=Math.round(90+r()*(W-180)),kol=r()<.3?3:r()<.6?2:1;if(!dobro(x)||P.bacve.some(b=>Math.abs(b.x-x)<140))continue;n++;for(let i=0,X=x;i<kol;i++,X+=22)if(dobro(X))P.bacve.push({x:X,y:tlo(P,X,0),vy:0,pali:0})}}
const bacvaNa=(P,x,y,uz=13)=>{for(const b of P.bacve){const a=b.x-x,c=b.y-11-y;if(a*a+c*c<uz*uz)return b}return null};
const zapali=(b,n=10)=>{if(!b.pali)b.pali=n};

function podloga(P,t,x,y){const d=11*t.s,p=k=>cvrsto(P,x+k,y-20)?null:tlo(P,x+k,y-20),c=p(0);if(c==null)return null;const a=p(-d),b=p(d);let yy=c;
 if(a!=null&&b!=null&&Math.abs(a-b)<26)yy=Math.min(c,(a+b)/2);
 return{y:yy,nag:Math.atan2(cl((b??yy)-yy,-20,20)-cl((a??yy)-yy,-20,20),2*d)}}
const ziviE=(P,e)=>P.tenkovi.filter(t=>t.e==e&&t.ziv);
const cijev=t=>{const a=t.el*RAD,x=t.x+Math.sin(t.nag)*17*t.s,y=t.y-Math.cos(t.nag)*17*t.s,l=25*t.s;return{x:x+t.sm*Math.cos(a)*l,y:y-Math.sin(a)*l,dx:t.sm*Math.cos(a),dy:-Math.sin(a)}};

function vozi(P,t,dir){ // jedan korak vožnje; false ako ne može dalje
 t.sm=dir;if(t.gorivo<=0||t.zrak)return false;const nx=t.x+dir*1.3;if(nx<8||nx>W-8)return false;
 const n=podloga(P,t,t.x+dir*(t.pj?6:12),t.y),g=podloga(P,t,nx,t.y);if(!n||!g||t.y-n.y>18)return false; // vojnik gleda bliže, pa se penje strmije
 t.x=nx;t.gorivo=Math.max(0,t.gorivo-1.3);if(g.y<=t.y+2.6){t.y=g.y;t.nag=g.nag}return true}

function kopaj(P,x,y,r,mali){x=Math.round(x);y=Math.round(y);const T=P.T,R=mali?r:Math.ceil(r*1.22+12);
 for(let j=-r;j<=r;j++){const yy=y+j;if(yy<0||yy>=H)continue;const q=Math.sqrt(r*r-j*j),w=mali||j<-14?q:Math.max(q,Math.min(R,r*.6+(r*.8-j)/1.3));for(let i=-Math.floor(w);i<=w;i++){const xx=x+i;if(xx>=0&&xx<W)T[yy*W+xx]=0}}
 P.ev.push({t:'rupa',x,y,r,mali})}

function rani(P,t,d,izv){if(!t.ziv||t.umire||d<=0)return;if(t.stit>0){const u=Math.min(t.stit,d);t.stit-=u;d-=u;P.ev.push({t:'stitUdar',tk:t});if(d<=0)return}
 d=Math.min(d,t.hp);t.hp-=d;if(P.akt&&P.akt.e!=t.e)P.ekipe[P.akt.e].steta+=d;P.ev.push({t:'steta',tk:t,d,vatra:izv=='vatra'});if(t.hp<=.01){t.hp=0;t.umire=45}}

const stetaU=(t,x,y,r,d)=>{const q=Math.max(0,Math.hypot(t.x-x,t.y-10*t.s-y)-12*t.s),R=r*1.35;return q<R?d*Math.min(1,(1-q/R)*1.3):0};
function buum(P,x,y,r,d){
 kopaj(P,x,y,r);P.ev.push({t:'buum',x,y,r});
 for(const t of P.tenkovi)if(t.ziv){const s=stetaU(t,x,y,r,d);if(s>0){rani(P,t,s);if(t.obj)continue;const k=s/d*r/50/t.s,a=Math.atan2(t.y-14*t.s-y,t.x-x);t.vx+=Math.cos(a)*3.2*k;t.vy+=Math.sin(a)*2.6*k-2.2*k;t.zrak=true}}
 for(const m of P.mine)if(!m.pali&&Math.hypot(m.x-x,m.y-y)<r*1.3)m.pali=14;
 for(const b of P.bacve)if(Math.hypot(b.x-x,b.y-11-y)<r*1.3)zapali(b);
 P.sand=P.sand.filter(s=>{const z=Math.hypot(s.x-x,s.y-8-y)<r;if(z)P.ev.push({t:'razbij',x:s.x,y:s.y});return!z})}

/* ---------- let ---------- */
const pogodak=(P,x,y,moj,dob,uz=17)=>{for(const t of P.tenkovi)if(t.ziv&&(t!=moj||dob>14)){const a=t.x-x,b=t.y-11*t.s-y,r=uz*t.s;if(a*a+b*b<r*r)return t}return null};
function normala(P,x,y){let a=0,b=0;for(let j=-7;j<=7;j+=2)for(let i=-7;i<=7;i+=2)if(cvrsto(P,x+i,y+j)){a-=i;b-=j}const l=Math.hypot(a,b)||1;return a||b?[a/l,b/l]:[0,-1]}

// metak: ravno, bez vjetra i pada, dok ne potroši domet
function korakMetak(P,p,o){for(let i=0;i<5;i++){p.x+=p.vx/5;p.y+=p.vy/5;p.put-=4;if(p.put<=0||p.y>P.voda){p.gotov=1;return}
  const m=P.mine.find(m=>!m.pali&&Math.hypot(m.x-p.x,m.y-p.y)<9);if(m)m.pali=8;
  const tk=pogodak(P,p.x,p.y,p.moj,0),bc=!tk&&bacvaNa(P,p.x,p.y),z=!tk&&!bc&&cvrsto(P,p.x,p.y);if(bc)zapali(bc,6);if(tk)rani(P,tk,o.d);if(z)kopaj(P,p.x,p.y,4,1);if(tk||bc||z||m){p.gotov=1;P.ev.push({t:'udarMetka',x:p.x,y:p.y,tk});return}}}
/* vođena raketa: igrač daje smjer tipkama (P.ulaz) ili točkom (P.navod), računalo kursom */
const cisto=(P,x0,y0,x1,y1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/8);for(let i=1;i<n;i++)if(cvrsto(P,lin(x0,x1,i/n),lin(y0,y1,i/n)))return false;return true};
function kurs(P,p){const{x,y}=p.meta,s=Math.sign(x-p.x)||1;if(cisto(P,p.x,p.y,x,y))return Math.atan2(y-p.y,x-p.x);
 let vrh=H;for(let d=0;d<=320&&(x-p.x-s*d)*s>=0;d+=32)vrh=Math.min(vrh,tlo(P,p.x+s*d,0));return Math.atan2(vrh-90-p.y,s*cl(Math.abs(x-p.x),60,260))}
const VOD_GORIVO=280;
function skreni(p,k){if(k!=null){const d=k-p.kut;p.kut+=cl(Math.atan2(Math.sin(d),Math.cos(d)),-.06,.06)}p.br=Math.min(6.4,p.br+.12);p.vx=Math.cos(p.kut)*p.br;p.vy=Math.sin(p.kut)*p.br;p.gor--}
function navodi(P,p){let k=null;if(p.meta)k=kurs(P,p);else{const u=P.ulaz,x=!!u.desno-!!u.lijevo,y=!!u.dolje-!!u.gore,n=P.navod;if(x||y)k=Math.atan2(y,x);else if(n&&Math.hypot(n.x-p.x,n.y-p.y)>14)k=Math.atan2(n.y-p.y,n.x-p.x)}
 skreni(p,k);if(p.gor<=0){p.vod=0;P.ev.push({t:'bezGoriva',x:p.x,y:p.y})}}
/* potres: stupci tla oko x polako klize prema dolje, najviše u sredini */
const DUBINA=60,spust=(dx,R)=>Math.abs(dx)<R?DUBINA*(1-(dx/R)**2)**1.5:0;
function potres(P,x,y,o){P.potres={x:Math.round(x),n:0,R:o.r};P.ev.push({t:'potres',x,y});
 for(const t of P.tenkovi)if(t.ziv&&Math.abs(t.x-x)<o.r&&Math.abs(t.y-y)<260){const k=1-Math.abs(t.x-x)/o.r;rani(P,t,o.d*(.3+.7*k));if(t.obj)continue;t.vx+=(t.x<x?-1:1)*(.7+1.3*k);t.vy-=1.6+k;t.zrak=true}}
function korakPotres(P){const q=P.potres;q.n++;if(q.n%4)return;const i=q.n/4,k=[];for(let dx=-q.R;dx<=q.R;dx++){const x=q.x+dx,u=spust(dx,q.R),d=x<0||x>=W?0:Math.round(u*i/12)-Math.round(u*(i-1)/12);k.push(d);
  if(d)for(let y=H-1;y>=0;y--)P.T[y*W+x]=y>=d?P.T[(y-d)*W+x]:0}
 P.ev.push({t:'slijegni',x:q.x-q.R,k});if(i>=12)P.potres=null}
/* railgun: vraća kraj zrake i pogođenoga; prolazi kroz najviše 60 piksela zemlje */
const RAIL_ZEMLJA=60;
function zraka(P,t,moj){const c=cijev(t);let x=c.x,y=c.y,z=0;while(x>-300&&x<W+300&&y>-600&&y<P.voda){const tk=pogodak(P,x,y,moj,0,12);if(tk)return{c,x,y,tk};if(cvrsto(P,x,y)&&(z+=2)>RAIL_ZEMLJA)break;x+=c.dx*2;y+=c.dy*2}return{c,x,y,tk:null}}
/* nasip i teleporter: površina najbliža točki, pa provjera mjesta */
function tloKod(P,x,y){x|=0;y=cl(y|0,0,H-1);if(!cvrsto(P,x,y))return tlo(P,x,y);while(y>0&&cvrsto(P,x,y-1))y--;return y}
function nasipOblik(P,t){const x=Math.round(P.tocka.x),y=tloKod(P,x,P.tocka.y),zid=P.oblik,h=zid?13:65,s=Math.sign(x-t.x)||t.sm,st=[];
 for(let i=-h;i<=h;i++){const X=x+i;if(X<0||X>=W)continue;const v=Math.round(y-(zid?92:78*(i*s+h)/(2*h)));let d=v;while(d<y+70&&!cvrsto(P,X,d))d++;if(d>v)st.push([X,v,d])}
 const ok=st.length>0&&y<P.voda-4&&Math.hypot(x-t.x,y-t.y)<=280&&!P.tenkovi.some(q=>q.ziv&&Math.abs(q.x-x)<h+20*q.s&&q.y>y-100&&q.y-26*q.s<y+70);return{ok,st,x,y}}
function mjestoTele(P,t,p){const x=Math.round(cl(p.x,20,W-20)),y=tloKod(P,x,p.y),g=y>30&&y<P.voda-14&&!cvrsto(P,x,y-32*t.s)?podloga(P,t,x,y):null;
 return !g||P.tenkovi.some(q=>q.ziv&&q!=t&&Math.abs(q.x-x)<22*(t.s+q.s)&&Math.abs(q.y-y)<44)?null:{x,y:g.y,nag:g.nag}}
/* jet-pack: potisak se zbraja s padom iz korakTenk; let završava slijetanjem */
const JET=190;
function korakJet(P,t,u){const j=P.jet;if(P.faza!='potez'||!t.ziv||t.umire||(!t.zrak&&j.n>5)){P.jet=null;return}j.n++;j.radi=false;
 if(j.gor>0){if(u.gore){t.vy=Math.max(-3,t.vy-.36);j.gor--;j.radi=true}const d=!!u.desno-!!u.lijevo;if(d){t.sm=d;t.vx=cl(t.vx+d*.1,-2.6,2.6);if(!u.gore)j.gor-=.4;j.radi=true}}
 for(let k=0;k<=5-Math.min(0,t.vy);k++)if(cvrsto(P,t.x,t.y-21-k)){t.vy=Math.max(0,t.vy);break}
 if(t.y<50)t.vy=Math.max(0,t.vy);if(t.x+t.vx<12||t.x+t.vx>W-12)t.vx=0}
/* laserska raketa: snaga s kojom luk pod zadanim kutom prolazi kroz metu; ok je false ako je predaleko */
function laserSnaga(P,t,q){const c=cijev(t),X=q.x,Y=q.y-11*q.s,s=Math.sign(X-c.x),w=P.vjetar*VJ;if(c.dx*s<=.01)return{sn:100,ok:false};
 const iznad=sn=>{const v=VMAX*sn/100;let x=c.x,y=c.y,vx=c.dx*v,vy=c.dy*v;for(let i=0;i<600;i++){vy+=G;vx+=w;const px=x,py=y;x+=vx;y+=vy;if((x-X)*s>=0)return lin(py,y,(X-px)/(x-px||1))<Y;if(vy>0&&y>Y+700)return false}return false};
 if(!iznad(100))return{sn:100,ok:false};let a=2,b=100;for(let i=0;i<18;i++){const m=(a+b)/2;iznad(m)?b=m:a=m}return{sn:b,ok:true}}
const najblizi=(P,t)=>ziviE(P,1-t.e).sort((a,b)=>Math.abs(a.x-t.x)-Math.abs(b.x-t.x))[0];

function korakPrj(P,p){
 p.dob++;if(p.trag&&!p.miruje&&p.dob%2)p.trag.push([p.x,p.y]);const o=ORUZJA[p.o];if(p.met)return korakMetak(P,p,o);
 if(p.kopa){ // bušilica u zemlji
  for(let i=0;i<5;i++){p.x+=p.kx;p.y+=p.ky;p.put--;if(pogodak(P,p.x,p.y,p.moj,p.dob)||p.put<=0||p.y>P.voda){p.gotov=1;buum(P,p.x,p.y,o.r,o.d);return}}
  kopaj(P,p.x,p.y,8,1);if(!cvrsto(P,p.x+p.kx*11,p.y+p.ky*11)&&!cvrsto(P,p.x+p.kx*14,p.y+p.ky*14)){p.kopa=0;p.vx=p.kx*6;p.vy=p.ky*6}return}
 if(p.miruje){if(!cvrsto(P,p.x,p.y+5))p.miruje=0}
 if(!p.miruje){if(p.vod)navodi(P,p);else{p.vy+=G;if(p.o!=OI.zracni)p.vx+=P.vjetar*VJ}const n=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vy)/4));
  for(let i=0;i<n;i++){const sx=p.x,sy=p.y;p.x+=p.vx/n;p.y+=p.vy/n;
   if(p.y>P.voda||p.x<-400||p.x>W+400){p.gotov=1;if(p.y>P.voda)P.ev.push({t:'pljus',x:p.x,y:P.voda,r:16});return}
   const tk=pogodak(P,p.x,p.y,p.moj,p.dob),z=cvrsto(P,p.x,p.y),bc=p.dob>2&&o.id!='mina'&&o.id!='dinamit'?bacvaNa(P,p.x,p.y):null;if(!tk&&!z&&!bc)continue;if(bc)zapali(bc);if(p.trag&&(tk||bc||o.id!='odbojna'&&o.id!='bomba'))p.trag.push([p.x,p.y]);
   if(o.id=='odbojna'||o.id=='mina'||o.id=='bomba'||o.id=='dinamit'){
    const lezi=o.id=='mina'||o.id=='dinamit';if(lezi&&tk&&!z)continue;
    if(bc||tk&&!z){p.gotov=1;buum(P,p.x,p.y,o.r,o.d);return}
    const[a,b]=normala(P,p.x,p.y),q=p.vx*a+p.vy*b,od=lezi?1.12:1.62;p.x=sx;p.y=sy;if(q<0){p.vx-=od*q*a;p.vy-=od*q*b;const f=lezi?.45:o.id=='bomba'?.72:.86;p.vx*=f;p.vy*=f;if(q<-1.2)P.ev.push({t:'odbij',x:p.x,y:p.y})}else{p.x+=a;p.y+=b}
    if(Math.hypot(p.vx,p.vy)<.7&&b<-.6){p.miruje=1;p.vx=p.vy=0;if(o.id=='mina'){p.gotov=1;P.mine.push({x:p.x,y:p.y+3,vy:0,arm:90,blizu:null,pali:0,e:p.moj.e});return}}
    break}
   if(o.id=='busilica'&&!tk&&!bc&&!p.kopao){const l=Math.hypot(p.vx,p.vy)||1;p.kopa=p.kopao=1;p.put=150;p.kx=p.vx/l;p.ky=p.vy/l;P.ev.push({t:'busi',x:p.x,y:p.y});return}
   p.gotov=1;if(o.id=='potres'){potres(P,p.x,p.y,o);return}
   if(o.id=='kasetna'&&!p.dijete){buum(P,p.x,p.y,40,38);return}
   buum(P,p.x,p.y,p.r||o.r,p.d||o.d);
   if(o.vatre){P.ev.push({t:'plamen',x:p.x,y:p.y});for(let k=0;k<o.vatre;k++){const a=-Math.PI*(.12+.76*Math.random()),v=1+Math.random()*2.6;P.vatra.push({x:p.x,y:p.y-4,vx:Math.cos(a)*v+p.vx*.08,vy:Math.sin(a)*v,z:200+Math.random()*90})}}
   return}}
 if((o.id=='odbojna'||o.id=='bomba')&&p.dob>=180||o.id=='dinamit'&&p.dob>=240){p.gotov=1;buum(P,p.x,p.y,o.r,o.d);return}
 if(o.id=='mina'&&p.dob>420){p.gotov=1;P.mine.push({x:p.x,y:p.y+3,vy:0,arm:60,blizu:null,pali:0,e:p.moj.e});return}
 if(o.id=='kasetna'&&!p.dijete&&p.dob>22&&p.vy>.4){p.gotov=1;P.ev.push({t:'raspad',x:p.x,y:p.y});for(let i=-2;i<=2;i++)P.prj.push({o:p.o,x:p.x,y:p.y,vx:p.vx+i*.55,vy:p.vy-Math.abs(i)*.2,dob:15,moj:p.moj,dijete:1})}}

function korakVatra(P,f){f.z--;f.vy+=G;const nx=f.x+f.vx;if(cvrsto(P,nx,f.y-3)){f.vx*=-.2}else f.x=nx;
 for(let i=Math.ceil(Math.abs(f.vy));i>0;i--){const s=Math.sign(f.vy);if(s>0&&cvrsto(P,f.x,f.y+1)){f.vy=0;f.vx*=.7;const l=!cvrsto(P,f.x-3,f.y+1),d=!cvrsto(P,f.x+3,f.y+1);if(l!=d)f.vx+=d?.22:-.22;break}f.y+=s}
 if(f.y>P.voda)f.z=0;for(const b of P.bacve)if(Math.abs(b.x-f.x)<14&&f.y>b.y-26&&f.y<b.y+8)zapali(b,25);
 for(const t of P.tenkovi)if(t.ziv&&!t.umire&&(t.opek||0)<46&&Math.abs(t.x-f.x)<19*t.s&&f.y>t.y-24*t.s&&f.y<t.y+9){const d=.05;t.opek=(t.opek||0)+d;t.zar=(t.zar||0)+d}
 if(f.z<=0&&Math.random()<.4)kopaj(P,f.x,f.y+2,4,1)}

function korakTenk(P,t){
 if(!t.ziv)return;
 if(t.zar>4||(t.zar&&!P.vatra.length)){rani(P,t,t.zar,'vatra');t.zar=0}
 if(t.umire&&--t.umire==0){t.ziv=false;P.ev.push({t:'smrt',tk:t});if(!t.pj)buum(P,t.x,t.y-8,36*t.s,22);return}
 if(t.plovi){t.y=P.voda+4;t.nag=0;return}
 if(t.zrak){t.vy+=G;const nx=t.x+t.vx;if(cvrsto(P,nx,t.y-8)||cvrsto(P,nx,t.y-20))t.vx*=-.25;else t.x=nx;t.vx*=.995;
  const g=podloga(P,t,t.x,t.y);if(!g){t.y-=2;t.vy=0;t.stis=(t.stis||0)+1;if(t.stis>60){t.stis=0;kopaj(P,t.x,t.y-24,16,1)}} // stisnut između stropa i tla: raskrči

  else if(t.vy>=0&&g.y<=t.y+t.vy){const pad=t.vy*t.vy/2/G;t.y=g.y;t.nag=g.nag;t.vx=t.vy=0;t.zrak=false;if(pad>75&&!(t==P.akt&&P.jet?.gor>0)&&P.sef?.t!=t)rani(P,t,Math.min(30,(pad-75)*.2));if(pad>12)P.ev.push({t:'pad',x:t.x,y:t.y,pad})}
  else{t.y+=t.vy;t.nag*=.96}
 }else{const g=podloga(P,t,t.x,t.y);if(g){if(g.y>t.y+2.7){t.zrak=true;t.vy=0;t.vx=0}else{t.y=g.y;t.nag=g.nag}}}
 if(t.y-6>P.voda){t.ziv=false;t.hp=0;t.umire=0;t.zar=0;P.ev.push({t:'pljus',x:t.x,y:P.voda,r:40},{t:'utopljen',tk:t})}}

/* ---------- potezi ---------- */
const stoji=P=>!P.prj.length&&!P.rafal&&!P.sef&&!P.potres&&!P.vatra.length&&!P.avion&&P.voda<=P.vodaC+.5&&!P.mine.some(m=>m.pali||m.vy>.5)&&!P.bacve.some(b=>b.pali||b.vy>.5)&&!P.tenkovi.some(t=>t.ziv&&(t.zrak||t.umire||t.zar));
function sljedeci(P){
 const kr=ishod(P);P.akt=null;
 if(kr!=null){P.faza='kraj';P.pobjednik=kr;P.ev.push({t:'kraj'});return}
 if(zadatak(P)=='kamion'&&P.red==0&&P.potezi&&!P.vozio){P.vozio=1;P.konvoj={n:0,put:KAM_PUT,kopa:0};P.faza='konvoj';return}
 P.potezi++;P.krug=Math.ceil(P.potezi/2);const pot=P.cfg.potop||13;
 if(P.krug>=pot&&P.potezi%2&&!P.digo){P.digo=1;P.potezi--;P.vodaC-=P.cfg.potop?22:32;P.faza='voda';P.ev.push({t:'voda',prvi:P.krug==pot});return}P.digo=0;
 P.red=1-P.red;P.vozio=0;if(P.red&&zadatak(P)=='bunker')pojacanje(P);if(!borci(P,P.red).length)P.red=1-P.red;
 const e=P.ekipe[P.red],svi=P.tenkovi.filter(t=>t.e==P.red&&!t.obj);let i=e.zadnji;do i=(i+1)%svi.length;while(!svi[i].ziv);e.zadnji=i;
 const t=P.akt=svi[i];t.brP=(t.brP||0)+1;t.gorivo=e.gor;for(const q of P.tenkovi)q.opek=q.stis=0;
 const vm=P.cfg.vjetar??8;P.vjetar=Math.round((Math.random()*2-1)*vm);P.faza='potez';P.t=POTEZ;P.nab=0;P.puni=false;P.jet=P.tocka=P.potres=null;P.oblik=0;P.um=P.meta=P.navod=P.rafal=null;P.bijeg=0;P.cilj=null;P.svjez=0;P.ulaz={};const pr=t.pj?e.oruzjeV:e.oruzje;P.oruzje=e.zal[pr]>0&&!ORUZJA[pr].pom&&pr!=OI.zracni?pr:t.pj?OI.puska:0;P.avSm=t.x<W/2?1:-1;
 if(P.potezi>2&&P.sand.length<3&&Math.random()<.34){for(let k=0;k<12;k++){const x=150+Math.random()*(W-300),y=tlo(P,x,0);if(y>P.voda-25||P.tenkovi.some(q=>q.ziv&&Math.abs(q.x-x)<70))continue;const s={x,y:-30,pada:1,k:Math.random()<.5?'zdr':'mun'};P.sand.push(s);P.ev.push({t:'sand',s});break}}
 P.ev.push({t:'potez',tk:t})}

function pucaj(P,sn){const t=P.akt,e=P.ekipe[t.e],o=ORUZJA[P.oruzje];if(P.faza!='potez'||e.zal[P.oruzje]<=0||t.zrak||!!o.pj!=!!t.pj)return false;
 if(o.id=='stit'){if(t.stit>0)return false;t.stit=50;e.zal[P.oruzje]--;P.oruzje=0;P.nab=0;P.puni=false;P.ev.push({t:'stit',tk:t});return true}
 if(o.id=='jet'){if(P.jet)return false;e.zal[P.oruzje]--;P.jet={gor:JET,n:0};t.zrak=true;t.vx=0;t.vy=-3;P.oruzje=OI.puska;P.ulaz={};P.ev.push({t:'jet',tk:t});return true}
 if(o.id=='zracni'&&P.cilj==null||o.tocka&&!P.tocka)return false;
 const nas=o.id=='nasip'&&nasipOblik(P,t),tele=o.id=='teleport'&&mjestoTele(P,t,P.tocka);if(o.tocka&&!nas.ok&&!tele)return false;
 if(e.zal[P.oruzje]<99)e.zal[P.oruzje]--;if(t.pj)e.oruzjeV=P.oruzje;else e.oruzje=P.oruzje;if(!o.pom)e.hitaca++;P.nab=0;P.puni=false;P.faza='let';P.t=0;
 if(o.id=='zracni'){const ty=Math.min(tlo(P,P.cilj,0),P.voda),T=Math.sqrt(2*(ty+40)/G),s=P.avSm;P.avion={x:s>0?-500:W+500,y:-40,sm:s,i:0,mj:[-2,-1,0,1,2].map(k=>P.cilj+k*38*s-s*4*T),moj:t};P.ev.push({t:'avion'});return true}
 const c=cijev(t),ai=e.ai!=null;
 if(nas){for(const[x,a,b]of nas.st)for(let y=Math.max(0,a);y<b;y++)P.T[y*W+x]=1;for(const q of P.bacve){const s=nas.st.find(s=>s[0]==q.x);if(s&&q.y>=s[1]&&q.y<=s[2]+2)q.y=s[1]}P.ev.push({t:'nasip',...nas});return true}
 if(tele){P.ev.push({t:'tele',x:t.x,y:t.y,nx:tele.x,ny:tele.y});Object.assign(t,tele);return true}
 if(o.id=='railgun'){const z=zraka(P,t,t);P.ev.push({t:'zraka',tk:t,x:c.x,y:c.y,nx:z.x,ny:z.y,meta:z.tk});const dl=Math.hypot(z.x-c.x,z.y-c.y);for(const b of P.bacve){const k=cl((b.x-c.x)*c.dx+(b.y-11-c.y)*c.dy,0,dl);if(Math.hypot(c.x+c.dx*k-b.x,c.y+c.dy*k-b.y+11)<13)zapali(b)}if(z.tk)rani(P,z.tk,o.d);return true}
 if(o.metaka){P.rafal={o:P.oruzje,n:o.metaka,t:0,tk:t};return true}
 if(o.id=='dinamit'){P.prj.push({o:P.oruzje,x:t.x,y:t.y-5,vx:0,vy:0,dob:0,moj:t});P.bijeg=225;t.gorivo=Math.max(t.gorivo,220);P.ulaz={};P.ev.push({t:'fitilj',tk:t});return true}
 if(o.id=='vodena'){P.navod=null;P.ulaz={};P.prj.push({o:P.oruzje,x:c.x,y:c.y,vx:0,vy:0,kut:Math.atan2(c.dy,c.dx),br:2.5,gor:VOD_GORIVO,vod:1,dob:0,moj:t,meta:ai?P.meta:null});P.ev.push({t:'raketa',x:c.x,y:c.y,dx:c.dx,dy:c.dy,tk:t});return true}
 if(o.id=='laser'){if(!P.meta?.ziv)P.meta=najblizi(P,t);sn=laserSnaga(P,t,P.meta).sn}
 const v=VMAX*sn/100*(o.brz||1);let trag;if(!o.odmah){t.snaga=sn;trag=t.trag=[[c.x,c.y]];t.tragV=P.vjetar}P.prj.push({o:P.oruzje,x:c.x,y:c.y,vx:c.dx*v,vy:c.dy*v,dob:0,moj:t,trag});P.ev.push({t:'pucanj',x:c.x,y:c.y,dx:c.dx,dy:c.dy,tk:t});return true}

function korak(P){ // 1/60 sekunde
 const t=P.akt,u=P.ulaz;P.vozi=false;
 if(P.faza=='potez'){P.svjez++;if(!t.ziv||t.umire){P.faza='let';P.puni=false}else{
  if(P.ekipe[t.e].ai!=null)umKorak(P,t);
  else if(!P.jet){const zr=P.oruzje==OI.zracni,tc=ORUZJA[P.oruzje].tocka;
   if(!P.puni&&(u.lijevo||u.desno)){const d=u.desno?1:-1;if(zr&&u.tipk&&P.cilj!=null)P.cilj=cl(P.cilj+d*(u.fino?1:5),20,W-20);else if(tc&&P.tocka){const x=cl(P.tocka.x+d*(u.fino?1:5),20,W-20);P.tocka={x,y:tc&&P.oruzje==OI.nasip?tloKod(P,x,P.tocka.y-12):tlo(P,x,0)}}else P.vozi=vozi(P,t,d)}
   if(!zr&&!tc&&(u.gore||u.dolje)){u.dug=(u.dug||0)+1;t.el=cl(t.el+(u.gore?1:-1)*(u.fino?.08:Math.min(1,.18+u.dug*.02)),-35,90)}else u.dug=0;
   if(P.puni){P.nab=Math.min(100,P.nab+1.05);if(P.nab>=100)pucaj(P,100)}}
  if(P.faza=='potez'&&--P.t<=0){if(P.puni&&!t.zrak)pucaj(P,Math.max(3,P.nab));else{P.faza='let';P.puni=false;P.ev.push({t:'istek'})}}}}
 const R=P.rafal;if(R&&--R.t<=0){const o=ORUZJA[R.o],k=R.tk;if(R.n--<=0||!k.ziv||k.umire)P.rafal=null;else{R.t=o.raz;const c=cijev(k),a=Math.atan2(c.dy,c.dx)+gauss()*o.sirina;P.prj.push({o:R.o,x:c.x,y:c.y,vx:Math.cos(a)*20,vy:Math.sin(a)*20,put:o.domet,met:1,dob:0,moj:k});P.ev.push({t:'metak',x:c.x,y:c.y,dx:c.dx,dy:c.dy,tk:k})}}
 if(P.bijeg>0&&--P.bijeg&&t?.ziv&&!t.umire){const d=P.ekipe[t.e].ai!=null?bjezi(P,t):!!u.desno-!!u.lijevo;if(d)P.vozi=vozi(P,t,d)}
 if(P.konvoj)korakKonvoj(P);if(P.sef)korakSef(P);
 if(P.jet)korakJet(P,t,u);if(P.potres)korakPotres(P);
 for(const p of[...P.prj])if(!p.gotov)korakPrj(P,p);P.prj=P.prj.filter(p=>!p.gotov);
 for(const f of P.vatra)korakVatra(P,f);P.vatra=P.vatra.filter(f=>f.z>0);
 for(const q of P.tenkovi)korakTenk(P,q);
 const a=P.avion;if(a){a.x+=9*a.sm;while(a.i<5&&(a.x-a.mj[a.i])*a.sm>=0){P.prj.push({o:OI.zracni,x:a.mj[a.i],y:a.y+10,vx:4*a.sm,vy:0,dob:20,moj:a.moj});P.ev.push({t:'bomba'});a.i++}if(a.i>4&&(a.x<-500||a.x>W+500))P.avion=null}
 for(const m of P.mine){if(m.pali){if(--m.pali<=0){m.gotov=1;buum(P,m.x,m.y-3,ORUZJA[OI.mina].r,ORUZJA[OI.mina].d)}continue}
  if(!cvrsto(P,m.x,m.y+1)){m.vy+=G;m.y+=m.vy;if(m.y>P.voda)m.gotov=1}else m.vy=0;
  const bl=P.tenkovi.filter(q=>q.ziv&&Math.hypot(q.x-m.x,q.y-m.y)<34*q.s);if(m.arm>0){m.arm--;if(!m.arm)m.blizu=bl;continue}
  m.blizu=m.blizu.filter(q=>bl.includes(q));if(bl.some(q=>!m.blizu.includes(q))){m.pali=32;P.ev.push({t:'klik',x:m.x,y:m.y})}}
 P.mine=P.mine.filter(m=>!m.gotov);
 for(const b of P.bacve){if(b.pali&&--b.pali<=0){b.gotov=1;buum(P,b.x,b.y-11,BACVA.r,BACVA.d);continue}
  if(!cvrsto(P,b.x,b.y+1)){b.vy+=G;for(let i=Math.ceil(b.vy);i>0&&!cvrsto(P,b.x,b.y+1);i--)b.y++;if(b.y-8>P.voda){b.gotov=1;P.ev.push({t:'pljus',x:b.x,y:P.voda,r:18})}}else b.vy=0}
 P.bacve=P.bacve.filter(b=>!b.gotov);
 P.sand=P.sand.filter(s=>{if(s.pada){s.y+=2.2;if(cvrsto(P,s.x,s.y+1))s.pada=0}else if(!cvrsto(P,s.x,s.y+2))s.y+=2;if(s.y>P.voda)return false;
  const q=P.tenkovi.find(q=>q.ziv&&!q.umire&&Math.abs(q.x-s.x)<24*q.s&&Math.abs(q.y-s.y)<30);if(!q)return true;
  let txt;if(s.k=='zdr'){q.hp=Math.min(q.max+50,q.hp+30);txt='+30'}else{const l=q.pj?[OI.bomba,OI.molotov,OI.dinamit,OI.jet]:[1,2,3,4,5,6,OI.vodena,OI.laser,OI.mitraljez,OI.potres,OI.railgun,OI.nasip].filter(i=>!P.ekipe[q.e].dop||P.ekipe[q.e].dop.includes(ORUZJA[i].id)),i=l[Math.random()*l.length|0];P.ekipe[q.e].zal[i]++;txt='+1 '+ORUZJA[i].n}P.ev.push({t:'pokupi',tk:q,txt,k:s.k});return false});
 if(P.voda>P.vodaC)P.voda=Math.max(P.vodaC,P.voda-.5);
 if(P.faza=='let'||P.faza=='voda'){if(stoji(P)&&!P.sand.some(s=>s.pada)){P.faza='smiri';P.t=P.potezi?45:20}}
 else if(P.faza=='smiri'&&--P.t<=0){if(stoji(P))sljedeci(P);else P.faza='let'}}

/* ---------- računalo ---------- */
function let_(P,t,sm,el,sn,brz=1){ // isti let kao u korakPrj, bez posljedica
 const o={...t,sm,el},c=cijev(o),v=VMAX*sn/100*brz;let x=c.x,y=c.y,vx=c.dx*v,vy=c.dy*v;const w=P.vjetar*VJ;
 for(let d=1;d<420;d++){vy+=G;vx+=w;const n=Math.max(1,Math.ceil(Math.hypot(vx,vy)/4));for(let i=0;i<n;i++){x+=vx/n;y+=vy/n;if(y>P.voda||x<-400||x>W+400)return null;
  if(cvrsto(P,x,y)||d>2&&bacvaNa(P,x,y))return{x,y,vx,vy,d};
  for(const q of P.tenkovi)if(q.ziv&&(q!=t._||d>14)){const a=(q==t._?t.x:q.x)-x,b=(q==t._?t.y:q.y)-11*q.s-y,r=17*q.s;if(a*a+b*b<r*r)return{x,y,vx,vy,d,tk:q}}}}return null}
// šteta eksplozije zajedno s bačvama koje bi pritom planule
function ocijeni(P,t,x,y,r,d,bezSebe){let s=ocijeniJednu(P,t,x,y,r,d,bezSebe);if(!P.bacve.length)return s;const l=[[x,y,r]],bilo=new Set;
 for(const[a,b,c]of l)for(const q of P.bacve)if(!bilo.has(q)&&Math.hypot(q.x-a,q.y-11-b)<c*1.3){bilo.add(q);l.push([q.x,q.y-11,BACVA.r]);s+=.9*ocijeniJednu(P,t,q.x,q.y-11,BACVA.r,BACVA.d,bezSebe)}return s}
function ocijeniJednu(P,t,x,y,r,d,bezSebe){let s=0;for(const q of P.tenkovi)if(q.ziv&&!(bezSebe&&q==t._)){const m=q==t._?t:q;let k=stetaU({x:m.x,y:m.y,s:q.s},x,y,r,d);if(k<=0)continue;k=Math.min(k,q.hp+q.stit);const u=k+(k>=q.hp+q.stit?24:0);s+=q.e==t.e?-1.7*u:u}return s}
// koliko bi vatra oko točke opekla, najviše m po tenku
function ocijeniVatru(P,t,h,m){let s=0;for(const q of P.tenkovi)if(q.ziv){const k=q==t._?t:q,a=Math.abs(k.x-h.x);if(a<60&&Math.abs(k.y-h.y)<50)s+=(q.e==t.e?-1.7:1)*Math.min(q.hp,m*(1-a/75))}return s}
// ravni hitac u q: smjer i kut, ili null ako nešto ili netko stoji na putu
function ravno(P,t,q,domet){const bx=t.x+Math.sin(t.nag)*17*t.s,by=t.y-Math.cos(t.nag)*17*t.s,X=q.x,Y=q.y-11*q.s,sm=X>bx?1:-1,el=Math.atan2(by-Y,Math.abs(X-bx))/RAD,c=cijev({...t,sm,el}),d=Math.hypot(X-c.x,Y-c.y);
 if(el<-35||el>90||d>domet)return null;for(let i=0;i<d;i+=6){const x=lin(c.x,X,i/d),y=lin(c.y,Y,i/d);if(cvrsto(P,x,y)||bacvaNa(P,x,y))return null;const k=pogodak(P,x,y,t._,0);if(k)return k==q?{sm,el,d}:null}return{sm,el,d}}
// probni let vođene rakete do točke m; vraća mjesto udara ili null
function probaVod(P,t,sm,el,m){const c=cijev({...t,sm,el}),p={x:c.x,y:c.y,kut:Math.atan2(c.dy,c.dx),br:2.5,gor:VOD_GORIVO,meta:m};let k=null;for(let d=1;p.gor>0;d++){if(d%4==1)k=kurs(P,p);skreni(p,k);p.x+=p.vx;p.y+=p.vy;if(p.y>P.voda)return null;if(cvrsto(P,p.x,p.y)||bacvaNa(P,p.x,p.y)||pogodak(P,p.x,p.y,t._,d))return p}return null}
const bjezi=(P,t)=>{if(!P.smjerBijega||P.smjerBijega.t!=t||P.bijeg>=223){const d=dir=>{const k={...t};let n=0;while(n<150){const y=k.y;if(!vozi(P,k,dir))break;const g=podloga(P,k,k.x,k.y);if(!g||g.y>y+40||g.y>P.voda-20)break;k.y=g.y;k.nag=g.nag;n++}return n};P.smjerBijega={t,dir:d(1)>d(-1)?1:-1}}return P.smjerBijega.dir};
/* vojnik: puška ako vidi metu, inače baca; dinamit samo iz blizine. pas: nema što gađati */
function najboljiPj(P,t,brzo){const e=P.ekipe[t.e],nep=ziviE(P,1-t.e),dm=Math.min(...nep.map(q=>Math.hypot(q.x-t.x,q.y-t.y))),b={s:-dm*.05,pas:1};
 const uzmi=(o,s,x)=>{if(s>b.s&&s>0){Object.assign(b,x,{o,s,pas:0})}};
 for(const q of nep){const r=ravno(P,t,q,ORUZJA[OI.puska].domet);if(r){const d=Math.min(q.hp+q.stit,21*(1-r.d/1800))+6;uzmi(OI.puska,d+(d-6>=q.hp+q.stit?24:0),{sm:r.sm,el:r.el})}
  if(e.zal[OI.dinamit]>0&&Math.abs(q.x-t.x)<60&&Math.abs(q.y-t.y)<45)uzmi(OI.dinamit,ocijeni(P,t,t.x,t.y-5,78,75,1)-ORUZJA[OI.dinamit].ai,{sm:t.sm,el:t.el})}
 if(dm<760&&(e.zal[OI.bomba]>0||e.zal[OI.molotov]>0))for(const sm of[1,-1])for(let el=10;el<=80;el+=brzo?10:5)for(let sn=25;sn<=100;sn+=brzo?8:4){const h=let_(P,t,sm,el,sn,.62);if(!h)continue;
  if(e.zal[OI.bomba]>0)uzmi(OI.bomba,ocijeni(P,t,h.x,h.y,38,40)*(h.tk?1:.55)-2,{sm,el,sn});if(e.zal[OI.molotov]>0)uzmi(OI.molotov,ocijeniVatru(P,t,h,24)-6,{sm,el,sn})}
 return b}
function najbolji(P,t,brzo){if(t.pj)return najboljiPj(P,t,brzo); // t je zamišljeni tenk na nekom mjestu, t._ pravi
 const e=P.ekipe[t.e],tez=e.ai,b={s:-1e9},nep=ziviE(P,1-t.e);
 const probaj=(sm,el,sn)=>{const h=let_(P,t,sm,el,sn);if(!h)return;let bl=1e9;for(const q of nep)bl=Math.min(bl,Math.hypot(q.x-h.x,q.y-11-h.y));const os=-bl*.004;
  const uzmi=(o,s)=>{if(s>b.s){b.s=s;b.o=o;b.sm=sm;b.el=el;b.sn=sn}};
  const G0=ocijeni(P,t,h.x,h.y,42,45);uzmi(0,G0+os);if(brzo||bl>220)return;
  if(e.zal[OI.potres]>0){let s=0;for(const q of P.tenkovi)if(q.ziv){const m=q==t._?t:q,dx=Math.abs(m.x-h.x),R=ORUZJA[OI.potres].r;if(dx>=R||Math.abs(m.y-h.y)>260)continue;const k=m.y+spust(dx,R)*.9-6>P.voda?q.hp+24:14*(1-.7*dx/R);s+=q.e==t.e?-1.7*k:k}uzmi(OI.potres,s+os)}
  for(const i of[OI.teska,OI.kasetna,OI.busilica,OI.napalm]){if(e.zal[i]<=0)continue;const o=ORUZJA[i];let s;
   if(o.id=='teska')s=ocijeni(P,t,h.x,h.y,o.r,o.d);
   else if(o.id=='kasetna'){if(h.vy<1||h.d<40)continue;s=0;for(let k=-2;k<=2;k++)s+=ocijeni(P,t,h.x+k*32,h.y,o.r,o.d)*.55}
   else if(o.id=='napalm')s=ocijeniVatru(P,t,h,38);
   else{if(h.tk)continue;const l=Math.hypot(h.vx,h.vy);let x=h.x,y=h.y;for(let k=0;k<150;k++){x+=h.vx/l;y+=h.vy/l;if(pogodak(P,x,y,null,99))break}s=ocijeni(P,t,x,y,o.r,o.d)}
   uzmi(i,s-o.ai+os)}};
 for(const sm of[1,-1])for(let el=-22;el<=88;el+=brzo?5:3.5)for(let sn=22;sn<=100;sn+=brzo?5:3.5)probaj(sm,el,sn);
 if(!brzo&&b.sm){const c={...b};for(let a=-2.4;a<=2.4;a+=.6)for(let q=-2.4;q<=2.4;q+=.6)probaj(c.sm,cl(c.el+a,-35,90),cl(c.sn+q,8,100))}
 if(!brzo&&e.zal[OI.zracni]>0&&P.krug>1&&tez>.4)for(let x=80;x<W-80;x+=16){let s=0;for(let k=-2;k<=2;k++){const X=x+k*38;s+=ocijeni(P,t,X,tlo(P,X,0),38,32)*.8}s-=ORUZJA[OI.zracni].ai;if(s>b.s){b.s=s;b.o=OI.zracni;b.cilj=x;b.sm=t.sm}}
 if(!brzo)for(const q of nep){const uzmi=(i,s,x)=>{s-=ORUZJA[i].ai;if(s>b.s)Object.assign(b,{s,o:i,sn:100,meta:null,...x})},cijena=(2-tez)*4;
  if(e.zal[OI.mitraljez]>0){const r=ravno(P,t,q,380);if(r){const d=Math.min(q.hp+q.stit,36*(1-r.d/900));uzmi(OI.mitraljez,d+(d>=q.hp+q.stit?24:0),{sm:r.sm,el:r.el})}}
  if(e.zal[OI.railgun]>0){const X=q.x,Y=q.y-11*q.s,bx=t.x+Math.sin(t.nag)*17*t.s,by=t.y-Math.cos(t.nag)*17*t.s,sm=X>bx?1:-1,el=Math.atan2(by-Y,Math.abs(X-bx))/RAD;if(el>=-35&&zraka(P,{...t,sm,el},t._).tk==q){const d=Math.min(q.hp+q.stit,45);uzmi(OI.railgun,d+(d>=q.hp+q.stit?24:0)-cijena,{sm,el})}}
  if(e.zal[OI.laser]>0)for(let el=5;el<=85;el+=4){const sm=q.x>t.x?1:-1,l=laserSnaga(P,{...t,sm,el},q),h=l.ok&&let_(P,t,sm,el,l.sn);if(h)uzmi(OI.laser,ocijeni(P,t,h.x,h.y,38,40)-cijena,{sm,el,meta:q})}
  if(e.zal[OI.vodena]>0&&P.krug>1)for(const el of[35,75]){const sm=q.x>t.x?1:-1,m={x:q.x,y:q.y-11*q.s},h=probaVod(P,t,sm,el,m);if(h)uzmi(OI.vodena,ocijeni(P,t,h.x,h.y,42,45)-cijena,{sm,el,meta:m})}}
 return b}
function smisli(P,t){const kopija=o=>({...t,_:t,...o});let n=najbolji(P,kopija({}),true);const pl={dir:0,px:0};const uzBacvu=q=>P.bacve.some(b=>Math.hypot(b.x-q.x,b.y-q.y)<75)?12:0;let naj=n.s+(n.s>8?14:0)-uzBacvu(t);const tez=P.ekipe[t.e].ai;
 for(const dir of[1,-1]){const k=kopija({});let px=0;for(const cilj of[70,140,220]){let stao=0;while(px<cilj){const y=k.y;if(!vozi(P,k,dir)){stao=1;break}px+=1.3;const g=podloga(P,k,k.x,k.y);if(!g||g.y>k.y+30||g.y>P.voda-30||P.mine.some(m=>Math.hypot(m.x-k.x,m.y-k.y)<48)){stao=2;break}k.y=g.y;k.nag=g.nag}
   if(stao==2)break;if(px<25)break;let s=najbolji(P,k,true).s-uzBacvu(k);for(const q of P.sand)if(!q.pada&&Math.abs(q.x-t.x)<px+15&&(q.x-t.x)*dir>0&&Math.abs(q.y-k.y)<120)s+=15;if(tez<.7)s-=8;if(s>naj){naj=s;pl.dir=dir;pl.px=px}if(stao)break}}
 return pl}
// bijeg teleporterom: tenku prijeti voda, ili je zakopan i nema što gađati
function trebaTele(P,t,b){if(t.pj||P.ekipe[t.e].zal[OI.teleport]<=0)return null;const mokro=P.krug>=(P.cfg.potop||13)-1&&t.y>P.voda-75;
 if(!mokro){if(b.s>5)return null;for(const d of[1,-1]){const k={...t};let n=0;while(n<15&&vozi(P,k,d))n++;if(n>=15)return null}}
 let naj=null;for(let i=0;i<60;i++){const x=60+Math.random()*(W-120),m=mjestoTele(P,t,{x,y:0});if(m&&m.y<P.voda-160&&ziviE(P,1-t.e).every(q=>Math.abs(q.x-m.x)>150)&&(!naj||m.y<naj.y))naj=m}return naj}
function umKorak(P,t){const e=P.ekipe[t.e],tez=e.ai;let u=P.um;if(!u)u=P.um={t:0,f:0};u.t++;
 if(u.f==0){if(u.t<50||t.zrak)return;if(t.sef&&sefKreni(P,t))return;if(!t.pj&&e.zal[OI.stit]>0&&!t.stit&&P.krug>1&&(t.hp<65||Math.random()<.12)){P.oruzje=OI.stit;pucaj(P,0)}u.pl=smisli(P,t);u.f=1;u.t=0;u.put=0;return}
 if(u.f==1){if(u.pl.dir&&u.put<u.pl.px&&!t.zrak&&vozi(P,t,u.pl.dir)&&u.t<400){u.put+=1.3;P.vozi=true;return}if(t.zrak&&u.t<500)return;if(u.t<20)return;
  const b=najbolji(P,{...t,_:t},false);u.b=b;const bj=trebaTele(P,t,b);if(bj){P.oruzje=OI.teleport;P.tocka={x:bj.x,y:bj.y-4};if(pucaj(P,0))return}if(b.pas){P.faza='let';P.t=0;return}
  if(b.sm==null){b.o=0;b.sm=t.sm;b.el=50;b.sn=60}
  const gr=2-tez,tocno=b.o==OI.laser||b.o==OI.vodena;P.meta=b.meta||null;if(b.o==OI.vodena)P.meta={x:b.meta.x+gauss()*gr*14,y:b.meta.y+gauss()*gr*8};
  b.el=cl((b.el??t.el)+(tocno?0:gauss()*(ORUZJA[b.o].metaka||b.o==OI.railgun?.4+gr*1.3:.6+gr*2.1)),-35,90);b.sn=cl((b.sn??50)+gauss()*(.9+gr*2.9),6,100);
  P.oruzje=b.o;t.sm=b.sm;if(b.o==OI.zracni){P.cilj=cl(b.cilj+gauss()*gr*22,40,W-40)}u.f=2;u.t=0;return}
 if(u.f==2){const d=u.b.el-t.el;if(P.oruzje==OI.zracni){if(u.t>70)pucaj(P,0);return}if(Math.abs(d)>.9){t.el+=Math.sign(d)*.9;return}t.el=u.b.el;if(u.t<35)return;if(ORUZJA[P.oruzje].odmah){pucaj(P,0);return}u.f=3;P.puni=true;P.nab=0;return}
 if(u.f==3){P.nab+=1.4;if(P.nab>=u.b.sn)pucaj(P,u.b.sn)}}

/* ---------- kampanja: ime, uvod, tema, mojih, njihovih, vještina 0-2, posebno ---------- */
const BITKE=[
 ['Kukuruzište','Susjedi su krivo parkirali dva tenka u naš kukuruz. Objasni im.',0,3,2,0],
 ['Stara ciglana','Sad su došla trojica. Čuvaj se vlastitog kratera.',0,3,3,.1],
 ['Silos na Bosutu','U silosu je sav urod, a oni to znaju. Vjetar nosi granate, gledaj strelicu na vrhu.',0,3,3,.3,{vjetar:10,strane:1,cilj:{v:'silos',hp:140,krugova:7}}],
 ['Kombajn','Oklopili su kombajn. Spor je, ali puno podnese.',0,3,2,.4,{div:'Kombajn',divHp:180}],
 ['Suhozid','U brdu je njihov bunker i šalje im pojačanja. Bušilica voli krš.',1,3,3,.5,{strane:1,potop:18,cilj:{v:'bunker',hp:130}}],
 ['Čempresi','Lebdeće stijene su dobar zaklon, i za njih.',1,3,3,.6],
 ['Kamenolom','Njih je četvero, nas troje. Gađaj hrpu.',1,3,4,.6],
 ['Bager','Bager iz kamenoloma dobio je top.',1,3,3,.75,{div:'Bager',divHp:200}],
 ['Prvi snijeg','Na Velebitu su padine strme. Visinski hitac ide preko vrha.',2,3,3,.85],
 ['Bura','Danas puše onako kako samo tu zna.',2,3,3,.9,{vjetar:15}],
 ['Ledena uvala','Voda raste od petog kruga. Drži se visine.',2,3,3,1,{potop:5}],
 ['Ralica','Ralica čisti cestu, a mi smo na cesti.',2,3,3,1.05,{div:'Ralica',divHp:220}],
 ['Dine','Đurđevački pijesci. Dolina između dina je zamka za napalm.',3,3,3,1.15],
 ['Karavana','Naš kamion mora preko pijeska. Vozi sam nakon svakog tvog poteza, a oni ga čekaju.',3,3,3,1.15,{strane:1,ravno:1,potop:20,cilj:{v:'kamion',hp:260}}],
 ['Pješčana oluja','Jak vjetar i vješti topnici.',3,3,4,1.25,{vjetar:14}],
 ['Deva','Tko god je tenk nazvao Deva, znao je što radi.',3,3,3,1.35,{div:'Deva',divHp:240}],
 ['Otočići','Malo kopna, puno mora. Dobar pogodak baca u vodu.',4,3,3,1.45],
 ['Plima','More se diže od četvrtog kruga.',4,3,4,1.5,{potop:4}],
 ['Zadnji trajekt','Trajekt čeka zadnje putnike, a njihovi najbolji topnici čekaju trajekt.',4,3,4,1.75,{vjetar:11,strane:1,cilj:{v:'trajekt',hp:150,krugova:10}}],
 ['Krstarica','Tenk velik kao brod. Iza njega više nema nikoga.',4,4,4,1.8,{div:'Krstarica',divHp:300}]];
/* otključavanje: oružje stiže u bitki s tim rednim brojem (od nule); protivnik ga ima od iste bitke */
const DOLAZI={granata:0,teska:0,stit:0,odbojna:1,kasetna:2,mina:3,busilica:4,laser:5,zracni:6,mitraljez:7,nasip:8,railgun:9,teleport:10,vodena:11,napalm:12,potres:16};
const dostupna=i=>Object.keys(DOLAZI).filter(k=>DOLAZI[k]<=i),novoU=i=>i?Object.keys(DOLAZI).find(k=>DOLAZI[k]==i):null;
/* radionica: c su cijene razina u zvjezdicama */
const RADIONICA=[
 {id:'oklop',n:'Deblji oklop',o:'Svaki tenk dobije još 10 energije.',c:[2,3,4]},
 {id:'motor',n:'Jači motor',o:'Petina goriva više u svakom potezu.',c:[1,2,3]},
 {id:'mun',n:'Puniji bunker',o:'Komad više teške, odbojne, kasetne, bušilice i napalma.',c:[2,3,4]},
 {id:'nisan',n:'Bolji nišan',o:'Točkice pokazuju početak putanje, s vjetrom.',c:[3,4]},
 {id:'stit',n:'Rezervni štit',o:'Jedan štit više po bitki.',c:[3,4]},
 {id:'tenk',n:'Još jedan tenk',o:'U svaku bitku ide i pojačanje.',c:[10]}];
const potroseno=rad=>RADIONICA.reduce((a,x)=>a+x.c.slice(0,rad[x.id]||0).reduce((p,q)=>p+q,0),0);
// dokle: najdalja otključana bitka, pa se i u ranije može vratiti s novim oružjem
// tezina kampanje: množitelj energije svih protivnika, i šefa, i bunkera, i pojačanja
const TEZINE=[.8,1,1.2];
const bitkaCfg=(i,rad={},dokle=i,tz=1)=>{const f=TEZINE[tz]??1;const[,,tema,n0,m,ai,o={}]=BITKE[i],R=k=>rad[k]||0,n=n0+R('tenk'),v=R('mun'),moje={dop:dostupna(Math.max(i,dokle)),hp:100+10*R('oklop'),gor:1+.2*R('motor'),nisan:[0,26,48][R('nisan')],vise:{teska:v,odbojna:v,kasetna:v,busilica:v,napalm:v,stit:R('stit')}};return{tema,seme:7100+i*97,zrak:2,vjetar:o.vjetar??6+Math.floor(i/5),potop:o.potop,strane:o.strane,ravno:o.ravno,cilj:o.cilj?.v=='bunker'?{...o.cilj,hp:Math.round(o.cilj.hp*f)}:o.cilj,prvi:0,bitka:i,ekipe:[{ime:'Crveni',ai:null,n,...moje},{ime:'Plavi',ai,n:m,hp:Math.round(100*f),dop:dostupna(i),div:o.div,divHp:o.divHp&&Math.round(o.divHp*f)}]}};
