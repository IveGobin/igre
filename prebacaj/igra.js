'use strict';
/* Prebačaj: pravila, teren, let granata i računalni protivnik. Bez crtanja; sve što se vidi i čuje javlja se kroz P.ev */
const W=2200,H=1000,G=.16,VMAX=17.5,VJ=.0025,GOR=260,POTEZ=45*60,TAU=Math.PI*2,RAD=Math.PI/180;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lin=(a,b,k)=>a+(b-a)*k;
const slucaj=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(TAU*Math.random());

// kol: komada po ekipi (99 = bez ograničenja); r: polumjer; d: šteta; ai: koliko računalo škrtari
const ORUZJA=[
 {id:'granata',n:'Granata',o:'Pouzdana i bez ograničenja.',kol:99,r:42,d:45,ai:0},
 {id:'teska',n:'Teška granata',o:'Velik krater i velika šteta.',kol:2,r:72,d:70,ai:14},
 {id:'kasetna',n:'Kasetna',o:'Na vrhu leta raspadne se na pet manjih.',kol:2,r:27,d:21,ai:9},
 {id:'odbojna',n:'Odbojna',o:'Odbija se od tla i puca nakon tri sekunde.',kol:3,r:50,d:52,ai:0},
 {id:'busilica',n:'Bušilica',o:'Prokopa se kroz brdo pa eksplodira.',kol:2,r:50,d:55,ai:6},
 {id:'napalm',n:'Napalm',o:'Vatra teče nizbrdo i peče sve u udubini.',kol:2,r:18,d:8,ai:10},
 {id:'mina',n:'Mina',o:'Baci je blizu. Čeka tenk koji naiđe.',kol:2,r:46,d:48,ai:0},
 {id:'stit',n:'Štit',o:'Upije 50 štete. Ne troši potez.',kol:1,r:0,d:0,ai:0},
 {id:'zracni',n:'Zračni napad',o:'Klikni metu. Strelice gore i dolje mijenjaju smjer aviona.',kol:2,r:38,d:32,ai:16}];
const OI=Object.fromEntries(ORUZJA.map((o,i)=>[o.id,i]));
const IMENA=[['Jura','Barica','Štef','Mate'],['Luce','Ante','Fran','Kata']];

/* ---------- teren ---------- */
const cvrsto=(P,x,y)=>{x|=0;y|=0;return x>=0&&x<W&&y>=0&&y<H?P.T[y*W+x]:0};
function tlo(P,x,y){x|=0;if(x<0||x>=W)return H+300;for(y=Math.max(0,y|0);y<H;y++)if(P.T[y*W+x])return y;return H+300}

function teren(P,tema,r){
 const T=P.T,o=TEREN[tema],h=new Float32Array(W),f=[];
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
// cfg: tema, seme, zrak, vjetar (najjači), potop (krug kad voda krene rasti), strane, ekipe:[{ime,ai:null|0..2,n,hp,div}]
function novaPartija(cfg){
 const P={cfg,T:new Uint8Array(W*H),S:new Uint8Array(W*H),ev:[],tenkovi:[],prj:[],vatra:[],mine:[],sand:[],avion:null,voda:H-55,vodaC:H-55,krug:0,potezi:0,vjetar:0,faza:'smiri',t:30,akt:null,nab:0,puni:false,oruzje:0,cilj:null,avSm:1,ulaz:{},pobjednik:null},r=slucaj(cfg.seme);
 teren(P,cfg.tema,r);
 P.ekipe=cfg.ekipe.map((e,i)=>({ime:e.ime,ai:e.ai,i,zal:ORUZJA.map(o=>o.id=='zracni'?cfg.zrak:o.kol),zadnji:-1,oruzje:0,steta:0,hitaca:0}));
 const uk=cfg.ekipe[0].n+cfg.ekipe[1].n,ost=[cfg.ekipe[0].n,cfg.ekipe[1].n],naz=[0,0];let na=cfg.strane?0:r()<.5?0:1;
 for(let i=0;i<uk;i++){if(!ost[na])na=1-na;const c=cfg.ekipe[na],k=naz[na]++;ost[na]--;const div=c.div&&k==0,s=div?1.45:1;
  const[x,y]=smjesti(P,uk<3?(i?W-420:420)+(r()-.5)*160:190+(W-380)*(i+.5)/uk+(r()-.5)*50,r);
  P.tenkovi.push({e:na,ime:div?c.div:(c.imena||IMENA[na])[k%4],x,y,vx:0,vy:0,zrak:false,hp:div?c.divHp||200:c.hp||100,max:div?c.divHp||200:c.hp||100,sm:x<W/2?1:-1,el:40,nag:0,gorivo:GOR,stit:0,ziv:true,umire:0,s,snaga:0});
  if(!cfg.strane)na=1-na;else if(!ost[na])na=1-na}
 for(const t of P.tenkovi){const g=podloga(P,t,t.x,t.y);if(g){t.y=g.y;t.nag=g.nag}}
 P.red=cfg.prvi??(r()<.5?0:1);P.red=1-P.red;return P}

function podloga(P,t,x,y){const d=11*t.s,p=k=>cvrsto(P,x+k,y-20)?null:tlo(P,x+k,y-20),c=p(0);if(c==null)return null;const a=p(-d),b=p(d);let yy=c;
 if(a!=null&&b!=null&&Math.abs(a-b)<26)yy=Math.min(c,(a+b)/2);
 return{y:yy,nag:Math.atan2(cl((b??yy)-yy,-20,20)-cl((a??yy)-yy,-20,20),2*d)}}
const ziviE=(P,e)=>P.tenkovi.filter(t=>t.e==e&&t.ziv);
const cijev=t=>{const a=t.el*RAD,x=t.x+Math.sin(t.nag)*17*t.s,y=t.y-Math.cos(t.nag)*17*t.s,l=25*t.s;return{x:x+t.sm*Math.cos(a)*l,y:y-Math.sin(a)*l,dx:t.sm*Math.cos(a),dy:-Math.sin(a)}};

function vozi(P,t,dir){ // jedan korak vožnje; false ako ne može dalje
 t.sm=dir;if(t.gorivo<=0||t.zrak)return false;const nx=t.x+dir*1.3;if(nx<8||nx>W-8)return false;
 const n=podloga(P,t,t.x+dir*12,t.y),g=podloga(P,t,nx,t.y);if(!n||!g||t.y-n.y>18)return false;
 t.x=nx;t.gorivo=Math.max(0,t.gorivo-1.3);if(g.y<=t.y+2.6){t.y=g.y;t.nag=g.nag}return true}

function kopaj(P,x,y,r,mali){x=Math.round(x);y=Math.round(y);const T=P.T,R=mali?r:Math.ceil(r*1.22+12);
 for(let j=-r;j<=r;j++){const yy=y+j;if(yy<0||yy>=H)continue;const q=Math.sqrt(r*r-j*j),w=mali||j<-14?q:Math.max(q,Math.min(R,r*.6+(r*.8-j)/1.3));for(let i=-Math.floor(w);i<=w;i++){const xx=x+i;if(xx>=0&&xx<W)T[yy*W+xx]=0}}
 P.ev.push({t:'rupa',x,y,r,mali})}

function rani(P,t,d,izv){if(!t.ziv||t.umire||d<=0)return;if(t.stit>0){const u=Math.min(t.stit,d);t.stit-=u;d-=u;P.ev.push({t:'stitUdar',tk:t});if(d<=0)return}
 d=Math.min(d,t.hp);t.hp-=d;if(P.akt&&P.akt.e!=t.e)P.ekipe[P.akt.e].steta+=d;P.ev.push({t:'steta',tk:t,d,vatra:izv=='vatra'});if(t.hp<=.01){t.hp=0;t.umire=45}}

const stetaU=(t,x,y,r,d)=>{const q=Math.max(0,Math.hypot(t.x-x,t.y-10*t.s-y)-12*t.s),R=r*1.35;return q<R?d*Math.min(1,(1-q/R)*1.3):0};
function buum(P,x,y,r,d){
 kopaj(P,x,y,r);P.ev.push({t:'buum',x,y,r});
 for(const t of P.tenkovi)if(t.ziv){const s=stetaU(t,x,y,r,d);if(s>0){rani(P,t,s);const k=s/d*r/50/t.s,a=Math.atan2(t.y-14*t.s-y,t.x-x);t.vx+=Math.cos(a)*3.2*k;t.vy+=Math.sin(a)*2.6*k-2.2*k;t.zrak=true}}
 for(const m of P.mine)if(!m.pali&&Math.hypot(m.x-x,m.y-y)<r*1.3)m.pali=14;
 P.sand=P.sand.filter(s=>{const z=Math.hypot(s.x-x,s.y-8-y)<r;if(z)P.ev.push({t:'razbij',x:s.x,y:s.y});return!z})}

/* ---------- let ---------- */
const pogodak=(P,x,y,moj,dob)=>{for(const t of P.tenkovi)if(t.ziv&&(t!=moj||dob>14)){const a=t.x-x,b=t.y-11*t.s-y,r=17*t.s;if(a*a+b*b<r*r)return t}return null};
function normala(P,x,y){let a=0,b=0;for(let j=-7;j<=7;j+=2)for(let i=-7;i<=7;i+=2)if(cvrsto(P,x+i,y+j)){a-=i;b-=j}const l=Math.hypot(a,b)||1;return a||b?[a/l,b/l]:[0,-1]}

function korakPrj(P,p){
 p.dob++;const o=ORUZJA[p.o];
 if(p.kopa){ // bušilica u zemlji
  for(let i=0;i<5;i++){p.x+=p.kx;p.y+=p.ky;p.put--;if(pogodak(P,p.x,p.y,p.moj,p.dob)||p.put<=0||p.y>P.voda){p.gotov=1;buum(P,p.x,p.y,o.r,o.d);return}}
  kopaj(P,p.x,p.y,8,1);if(!cvrsto(P,p.x+p.kx*11,p.y+p.ky*11)&&!cvrsto(P,p.x+p.kx*14,p.y+p.ky*14)){p.kopa=0;p.vx=p.kx*6;p.vy=p.ky*6}return}
 if(p.miruje){if(!cvrsto(P,p.x,p.y+5))p.miruje=0}
 if(!p.miruje){p.vy+=G;if(p.o!=8)p.vx+=P.vjetar*VJ;const n=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vy)/4));
  for(let i=0;i<n;i++){const sx=p.x,sy=p.y;p.x+=p.vx/n;p.y+=p.vy/n;
   if(p.y>P.voda||p.x<-400||p.x>W+400){p.gotov=1;if(p.y>P.voda)P.ev.push({t:'pljus',x:p.x,y:P.voda,r:16});return}
   const tk=pogodak(P,p.x,p.y,p.moj,p.dob),z=cvrsto(P,p.x,p.y);if(!tk&&!z)continue;
   if(o.id=='odbojna'||o.id=='mina'){
    if(o.id=='mina'&&tk&&!z)continue;
    if(tk&&!z){p.gotov=1;buum(P,p.x,p.y,o.r,o.d);return}
    const[a,b]=normala(P,p.x,p.y),q=p.vx*a+p.vy*b,od=o.id=='mina'?1.12:1.62;p.x=sx;p.y=sy;if(q<0){p.vx-=od*q*a;p.vy-=od*q*b;const f=o.id=='mina'?.45:.86;p.vx*=f;p.vy*=f;if(q<-1.2)P.ev.push({t:'odbij',x:p.x,y:p.y})}else{p.x+=a;p.y+=b}
    if(Math.hypot(p.vx,p.vy)<.7&&b<-.6){p.miruje=1;p.vx=p.vy=0;if(o.id=='mina'){p.gotov=1;P.mine.push({x:p.x,y:p.y+3,vy:0,arm:90,blizu:null,pali:0,e:p.moj.e});return}}
    break}
   if(o.id=='busilica'&&!tk&&!p.kopao){const l=Math.hypot(p.vx,p.vy)||1;p.kopa=p.kopao=1;p.put=150;p.kx=p.vx/l;p.ky=p.vy/l;P.ev.push({t:'busi',x:p.x,y:p.y});return}
   p.gotov=1;
   if(o.id=='kasetna'&&!p.dijete){buum(P,p.x,p.y,40,38);return}
   buum(P,p.x,p.y,o.r,o.d);
   if(o.id=='napalm'){P.ev.push({t:'plamen',x:p.x,y:p.y});for(let k=0;k<26;k++){const a=-Math.PI*(.12+.76*Math.random()),v=1+Math.random()*2.6;P.vatra.push({x:p.x,y:p.y-4,vx:Math.cos(a)*v+p.vx*.08,vy:Math.sin(a)*v,z:200+Math.random()*90})}}
   return}}
 if(o.id=='odbojna'&&p.dob>=180){p.gotov=1;buum(P,p.x,p.y,o.r,o.d);return}
 if(o.id=='mina'&&p.dob>420){p.gotov=1;P.mine.push({x:p.x,y:p.y+3,vy:0,arm:60,blizu:null,pali:0,e:p.moj.e});return}
 if(o.id=='kasetna'&&!p.dijete&&p.dob>22&&p.vy>.4){p.gotov=1;P.ev.push({t:'raspad',x:p.x,y:p.y});for(let i=-2;i<=2;i++)P.prj.push({o:p.o,x:p.x,y:p.y,vx:p.vx+i*.55,vy:p.vy-Math.abs(i)*.2,dob:15,moj:p.moj,dijete:1})}}

function korakVatra(P,f){f.z--;f.vy+=G;const nx=f.x+f.vx;if(cvrsto(P,nx,f.y-3)){f.vx*=-.2}else f.x=nx;
 for(let i=Math.ceil(Math.abs(f.vy));i>0;i--){const s=Math.sign(f.vy);if(s>0&&cvrsto(P,f.x,f.y+1)){f.vy=0;f.vx*=.7;const l=!cvrsto(P,f.x-3,f.y+1),d=!cvrsto(P,f.x+3,f.y+1);if(l!=d)f.vx+=d?.22:-.22;break}f.y+=s}
 if(f.y>P.voda)f.z=0;
 for(const t of P.tenkovi)if(t.ziv&&!t.umire&&(t.opek||0)<46&&Math.abs(t.x-f.x)<19*t.s&&f.y>t.y-24*t.s&&f.y<t.y+9){const d=.05;t.opek=(t.opek||0)+d;t.zar=(t.zar||0)+d}
 if(f.z<=0&&Math.random()<.4)kopaj(P,f.x,f.y+2,4,1)}

function korakTenk(P,t){
 if(!t.ziv)return;
 if(t.zar>4||(t.zar&&!P.vatra.length)){rani(P,t,t.zar,'vatra');t.zar=0}
 if(t.umire&&--t.umire==0){t.ziv=false;P.ev.push({t:'smrt',tk:t});buum(P,t.x,t.y-8,36*t.s,22);return}
 if(t.zrak){t.vy+=G;const nx=t.x+t.vx;if(cvrsto(P,nx,t.y-8)||cvrsto(P,nx,t.y-20))t.vx*=-.25;else t.x=nx;t.vx*=.995;
  const g=podloga(P,t,t.x,t.y);if(!g){t.y-=2;t.vy=0}
  else if(t.vy>=0&&g.y<=t.y+t.vy){const pad=t.vy*t.vy/2/G;t.y=g.y;t.nag=g.nag;t.vx=t.vy=0;t.zrak=false;if(pad>75)rani(P,t,Math.min(30,(pad-75)*.2));if(pad>12)P.ev.push({t:'pad',x:t.x,y:t.y,pad})}
  else{t.y+=t.vy;t.nag*=.96}
 }else{const g=podloga(P,t,t.x,t.y);if(g){if(g.y>t.y+2.7){t.zrak=true;t.vy=0;t.vx=0}else{t.y=g.y;t.nag=g.nag}}}
 if(t.y-6>P.voda){t.ziv=false;t.hp=0;t.umire=0;t.zar=0;P.ev.push({t:'pljus',x:t.x,y:P.voda,r:40},{t:'utopljen',tk:t})}}

/* ---------- potezi ---------- */
const stoji=P=>!P.prj.length&&!P.vatra.length&&!P.avion&&P.voda<=P.vodaC+.5&&!P.mine.some(m=>m.pali||m.vy>.5)&&!P.tenkovi.some(t=>t.ziv&&(t.zrak||t.umire||t.zar));
function sljedeci(P){
 const z=[ziviE(P,0).length,ziviE(P,1).length];P.akt=null;
 if(!z[0]||!z[1]){P.faza='kraj';P.pobjednik=z[0]?0:z[1]?1:-1;P.ev.push({t:'kraj'});return}
 P.potezi++;P.krug=Math.ceil(P.potezi/2);const pot=P.cfg.potop||13;
 if(P.krug>=pot&&P.potezi%2&&!P.digo){P.digo=1;P.potezi--;P.vodaC-=P.cfg.potop?22:32;P.faza='voda';P.ev.push({t:'voda',prvi:P.krug==pot});return}P.digo=0;
 P.red=1-P.red;const e=P.ekipe[P.red],svi=P.tenkovi.filter(t=>t.e==P.red);let i=e.zadnji;do i=(i+1)%svi.length;while(!svi[i].ziv);e.zadnji=i;
 const t=P.akt=svi[i];t.gorivo=GOR;for(const q of P.tenkovi)q.opek=0;
 const vm=P.cfg.vjetar??8;P.vjetar=Math.round((Math.random()*2-1)*vm);P.faza='potez';P.t=POTEZ;P.nab=0;P.puni=false;P.um=null;P.cilj=null;P.svjez=0;P.ulaz={};P.oruzje=e.zal[e.oruzje]>0&&![OI.zracni,OI.stit].includes(e.oruzje)?e.oruzje:0;P.avSm=t.x<W/2?1:-1;
 if(P.potezi>2&&P.sand.length<3&&Math.random()<.34){for(let k=0;k<12;k++){const x=150+Math.random()*(W-300),y=tlo(P,x,0);if(y>P.voda-25||P.tenkovi.some(q=>q.ziv&&Math.abs(q.x-x)<70))continue;const s={x,y:-30,pada:1,k:Math.random()<.5?'zdr':'mun'};P.sand.push(s);P.ev.push({t:'sand',s});break}}
 P.ev.push({t:'potez',tk:t})}

function pucaj(P,sn){const t=P.akt,e=P.ekipe[t.e],o=ORUZJA[P.oruzje];if(P.faza!='potez'||e.zal[P.oruzje]<=0||t.zrak)return false;
 if(o.id=='stit'){if(t.stit>0)return false;t.stit=50;e.zal[P.oruzje]--;P.oruzje=0;P.nab=0;P.puni=false;P.ev.push({t:'stit',tk:t});return true}
 if(o.id=='zracni'&&P.cilj==null)return false;
 if(e.zal[P.oruzje]<99)e.zal[P.oruzje]--;e.oruzje=P.oruzje;e.hitaca++;P.nab=0;P.puni=false;P.faza='let';P.t=0;
 if(o.id=='zracni'){const ty=Math.min(tlo(P,P.cilj,0),P.voda),T=Math.sqrt(2*(ty+40)/G),s=P.avSm;P.avion={x:s>0?-500:W+500,y:-40,sm:s,i:0,mj:[-2,-1,0,1,2].map(k=>P.cilj+k*38*s-s*4*T),moj:t};P.ev.push({t:'avion'});return true}
 const c=cijev(t),v=VMAX*sn/100*(o.id=='mina'?.5:1);t.snaga=sn;P.prj.push({o:P.oruzje,x:c.x,y:c.y,vx:c.dx*v,vy:c.dy*v,dob:0,moj:t});P.ev.push({t:'pucanj',x:c.x,y:c.y,dx:c.dx,dy:c.dy,tk:t});return true}

function korak(P){ // 1/60 sekunde
 const t=P.akt,u=P.ulaz;P.vozi=false;
 if(P.faza=='potez'){P.svjez++;if(!t.ziv||t.umire){P.faza='let';P.puni=false}else{
  if(P.ekipe[t.e].ai!=null)umKorak(P,t);
  else{const zr=P.oruzje==OI.zracni;
   if(!P.puni&&(u.lijevo||u.desno)){const d=u.desno?1:-1;if(zr&&u.tipk&&P.cilj!=null)P.cilj=cl(P.cilj+d*(u.fino?1:5),20,W-20);else P.vozi=vozi(P,t,d)}
   if(!zr&&(u.gore||u.dolje)){u.dug=(u.dug||0)+1;t.el=cl(t.el+(u.gore?1:-1)*(u.fino?.08:Math.min(1,.18+u.dug*.02)),-35,90)}else u.dug=0;
   if(P.puni){P.nab=Math.min(100,P.nab+1.05);if(P.nab>=100)pucaj(P,100)}}
  if(P.faza=='potez'&&--P.t<=0){if(P.puni&&!t.zrak)pucaj(P,Math.max(3,P.nab));else{P.faza='let';P.puni=false;P.ev.push({t:'istek'})}}}}
 for(const p of[...P.prj])if(!p.gotov)korakPrj(P,p);P.prj=P.prj.filter(p=>!p.gotov);
 for(const f of P.vatra)korakVatra(P,f);P.vatra=P.vatra.filter(f=>f.z>0);
 for(const q of P.tenkovi)korakTenk(P,q);
 const a=P.avion;if(a){a.x+=9*a.sm;while(a.i<5&&(a.x-a.mj[a.i])*a.sm>=0){P.prj.push({o:OI.zracni,x:a.mj[a.i],y:a.y+10,vx:4*a.sm,vy:0,dob:20,moj:a.moj});P.ev.push({t:'bomba'});a.i++}if(a.i>4&&(a.x<-500||a.x>W+500))P.avion=null}
 for(const m of P.mine){if(m.pali){if(--m.pali<=0){m.gotov=1;buum(P,m.x,m.y-3,ORUZJA[OI.mina].r,ORUZJA[OI.mina].d)}continue}
  if(!cvrsto(P,m.x,m.y+1)){m.vy+=G;m.y+=m.vy;if(m.y>P.voda)m.gotov=1}else m.vy=0;
  const bl=P.tenkovi.filter(q=>q.ziv&&Math.hypot(q.x-m.x,q.y-m.y)<34*q.s);if(m.arm>0){m.arm--;if(!m.arm)m.blizu=bl;continue}
  m.blizu=m.blizu.filter(q=>bl.includes(q));if(bl.some(q=>!m.blizu.includes(q))){m.pali=32;P.ev.push({t:'klik',x:m.x,y:m.y})}}
 P.mine=P.mine.filter(m=>!m.gotov);
 P.sand=P.sand.filter(s=>{if(s.pada){s.y+=2.2;if(cvrsto(P,s.x,s.y+1))s.pada=0}else if(!cvrsto(P,s.x,s.y+2))s.y+=2;if(s.y>P.voda)return false;
  const q=P.tenkovi.find(q=>q.ziv&&!q.umire&&Math.abs(q.x-s.x)<24*q.s&&Math.abs(q.y-s.y)<30);if(!q)return true;
  let txt;if(s.k=='zdr'){q.hp=Math.min(q.max+50,q.hp+30);txt='+30'}else{const i=[1,2,3,4,5,6][Math.random()*6|0];P.ekipe[q.e].zal[i]++;txt='+1 '+ORUZJA[i].n}P.ev.push({t:'pokupi',tk:q,txt,k:s.k});return false});
 if(P.voda>P.vodaC)P.voda=Math.max(P.vodaC,P.voda-.5);
 if(P.faza=='let'||P.faza=='voda'){if(stoji(P)&&!P.sand.some(s=>s.pada)){P.faza='smiri';P.t=P.potezi?45:20}}
 else if(P.faza=='smiri'&&--P.t<=0){if(stoji(P))sljedeci(P);else P.faza='let'}}

/* ---------- računalo ---------- */
function let_(P,t,sm,el,sn){ // isti let kao u korakPrj, bez posljedica
 const o={...t,sm,el},c=cijev(o),v=VMAX*sn/100;let x=c.x,y=c.y,vx=c.dx*v,vy=c.dy*v;const w=P.vjetar*VJ;
 for(let d=1;d<420;d++){vy+=G;vx+=w;const n=Math.max(1,Math.ceil(Math.hypot(vx,vy)/4));for(let i=0;i<n;i++){x+=vx/n;y+=vy/n;if(y>P.voda||x<-400||x>W+400)return null;
  if(cvrsto(P,x,y))return{x,y,vx,vy,d};
  for(const q of P.tenkovi)if(q.ziv&&(q!=t._||d>14)){const a=(q==t._?t.x:q.x)-x,b=(q==t._?t.y:q.y)-11*q.s-y,r=17*q.s;if(a*a+b*b<r*r)return{x,y,vx,vy,d,tk:q}}}}return null}
function ocijeni(P,t,x,y,r,d){let s=0;for(const q of P.tenkovi)if(q.ziv){const m=q==t._?t:q;let k=stetaU({x:m.x,y:m.y,s:q.s},x,y,r,d);if(k<=0)continue;k=Math.min(k,q.hp+q.stit);const u=k+(k>=q.hp+q.stit?24:0);s+=q.e==t.e?-1.7*u:u}return s}
function najbolji(P,t,brzo){ // t je zamišljeni tenk na nekom mjestu, t._ pravi
 const e=P.ekipe[t.e],tez=e.ai,b={s:-1e9},nep=ziviE(P,1-t.e);
 const probaj=(sm,el,sn)=>{const h=let_(P,t,sm,el,sn);if(!h)return;let bl=1e9;for(const q of nep)bl=Math.min(bl,Math.hypot(q.x-h.x,q.y-11-h.y));const os=-bl*.004;
  const uzmi=(o,s)=>{if(s>b.s){b.s=s;b.o=o;b.sm=sm;b.el=el;b.sn=sn}};
  const G0=ocijeni(P,t,h.x,h.y,42,45);uzmi(0,G0+os);if(brzo||bl>220)return;
  for(const i of[OI.teska,OI.kasetna,OI.busilica,OI.napalm]){if(e.zal[i]<=0)continue;const o=ORUZJA[i];let s;
   if(o.id=='teska')s=ocijeni(P,t,h.x,h.y,o.r,o.d);
   else if(o.id=='kasetna'){if(h.vy<1||h.d<40)continue;s=0;for(let k=-2;k<=2;k++)s+=ocijeni(P,t,h.x+k*32,h.y,o.r,o.d)*.55}
   else if(o.id=='napalm'){s=0;for(const q of P.tenkovi)if(q.ziv){const m=q==t._?t:q,a=Math.abs(m.x-h.x);if(a<60&&Math.abs(m.y-h.y)<50)s+=(q.e==t.e?-1.7:1)*Math.min(q.hp,38*(1-a/75))}}
   else{if(h.tk)continue;const l=Math.hypot(h.vx,h.vy);let x=h.x,y=h.y;for(let k=0;k<150;k++){x+=h.vx/l;y+=h.vy/l;if(pogodak(P,x,y,null,99))break}s=ocijeni(P,t,x,y,o.r,o.d)}
   uzmi(i,s-o.ai+os)}};
 for(const sm of[1,-1])for(let el=-22;el<=88;el+=brzo?5:3.5)for(let sn=22;sn<=100;sn+=brzo?5:3.5)probaj(sm,el,sn);
 if(!brzo&&b.sm){const c={...b};for(let a=-2.4;a<=2.4;a+=.6)for(let q=-2.4;q<=2.4;q+=.6)probaj(c.sm,cl(c.el+a,-35,90),cl(c.sn+q,8,100))}
 if(!brzo&&e.zal[OI.zracni]>0&&P.krug>1&&tez>.4)for(let x=80;x<W-80;x+=16){let s=0;for(let k=-2;k<=2;k++){const X=x+k*38;s+=ocijeni(P,t,X,tlo(P,X,0),38,32)*.8}s-=ORUZJA[OI.zracni].ai;if(s>b.s){b.s=s;b.o=OI.zracni;b.cilj=x;b.sm=t.sm}}
 return b}
function smisli(P,t){const kopija=o=>({...t,_:t,...o});let n=najbolji(P,kopija({}),true);const pl={dir:0,px:0};let naj=n.s+(n.s>8?14:0);const tez=P.ekipe[t.e].ai;
 for(const dir of[1,-1]){const k=kopija({});let px=0;for(const cilj of[70,140,220]){let stao=0;while(px<cilj){const y=k.y;if(!vozi(P,k,dir)){stao=1;break}px+=1.3;const g=podloga(P,k,k.x,k.y);if(!g||g.y>k.y+30||g.y>P.voda-30||P.mine.some(m=>Math.hypot(m.x-k.x,m.y-k.y)<48)){stao=2;break}k.y=g.y;k.nag=g.nag}
   if(stao==2)break;if(px<25)break;let s=najbolji(P,k,true).s;for(const q of P.sand)if(!q.pada&&Math.abs(q.x-t.x)<px+15&&(q.x-t.x)*dir>0&&Math.abs(q.y-k.y)<120)s+=15;if(tez<.7)s-=8;if(s>naj){naj=s;pl.dir=dir;pl.px=px}if(stao)break}}
 return pl}
function umKorak(P,t){const e=P.ekipe[t.e],tez=e.ai;let u=P.um;if(!u)u=P.um={t:0,f:0};u.t++;
 if(u.f==0){if(u.t<50||t.zrak)return;if(e.zal[OI.stit]>0&&!t.stit&&P.krug>1&&(t.hp<65||Math.random()<.12)){P.oruzje=OI.stit;pucaj(P,0)}u.pl=smisli(P,t);u.f=1;u.t=0;u.put=0;return}
 if(u.f==1){if(u.pl.dir&&u.put<u.pl.px&&!t.zrak&&vozi(P,t,u.pl.dir)&&u.t<400){u.put+=1.3;P.vozi=true;return}if(t.zrak&&u.t<500)return;if(u.t<20)return;
  const b=najbolji(P,{...t,_:t},false);u.b=b;
  if(b.sm==null){b.o=0;b.sm=t.sm;b.el=50;b.sn=60}
  const gr=2-tez;b.el=cl((b.el??t.el)+gauss()*(.6+gr*2.1),-35,90);b.sn=cl((b.sn??50)+gauss()*(.9+gr*2.9),6,100);
  P.oruzje=b.o;t.sm=b.sm;if(b.o==OI.zracni){P.cilj=cl(b.cilj+gauss()*gr*22,40,W-40)}u.f=2;u.t=0;return}
 if(u.f==2){const d=u.b.el-t.el;if(P.oruzje==OI.zracni){if(u.t>70)pucaj(P,0);return}if(Math.abs(d)>.9){t.el+=Math.sign(d)*.9;return}t.el=u.b.el;if(u.t<35)return;u.f=3;P.puni=true;P.nab=0;return}
 if(u.f==3){P.nab+=1.4;if(P.nab>=u.b.sn)pucaj(P,u.b.sn)}}

/* ---------- kampanja: ime, uvod, tema, mojih, njihovih, vještina 0-2, posebno ---------- */
const BITKE=[
 ['Kukuruzište','Susjedi su krivo parkirali dva tenka u naš kukuruz. Objasni im.',0,3,2,0],
 ['Stara ciglana','Sad su došla trojica. Čuvaj se vlastitog kratera.',0,3,3,.1],
 ['Most na Bosutu','Vjetar s ravnice nosi granate. Gledaj strelicu na vrhu.',0,3,3,.3,{vjetar:10}],
 ['Kombajn','Oklopili su kombajn. Spor je, ali puno podnese.',0,3,2,.4,{div:'Kombajn',divHp:180}],
 ['Suhozid','Krš je pun šupljina. Bušilica voli krš.',1,3,3,.5],
 ['Čempresi','Lebdeće stijene su dobar zaklon, i za njih.',1,3,3,.6],
 ['Kamenolom','Njih je četvero, nas troje. Gađaj hrpu.',1,3,4,.6],
 ['Bager','Bager iz kamenoloma dobio je top.',1,3,3,.75,{div:'Bager',divHp:200}],
 ['Prvi snijeg','Na Velebitu su padine strme. Visinski hitac ide preko vrha.',2,3,3,.85],
 ['Bura','Danas puše onako kako samo tu zna.',2,3,3,.9,{vjetar:15}],
 ['Ledena uvala','Voda raste od petog kruga. Drži se visine.',2,3,3,1,{potop:5}],
 ['Ralica','Ralica čisti cestu, a mi smo na cesti.',2,3,3,1.05,{div:'Ralica',divHp:220}],
 ['Dine','Đurđevački pijesci. Dolina između dina je zamka za napalm.',3,3,3,1.15],
 ['Karavana','Četiri tenka u koloni. Zračni napad to voli.',3,3,4,1.15,{strane:1}],
 ['Pješčana oluja','Jak vjetar i vješti topnici.',3,3,4,1.25,{vjetar:14}],
 ['Deva','Tko god je tenk nazvao Deva, znao je što radi.',3,3,3,1.35,{div:'Deva',divHp:240}],
 ['Otočići','Malo kopna, puno mora. Dobar pogodak baca u vodu.',4,3,3,1.45],
 ['Plima','More se diže od četvrtog kruga.',4,3,4,1.5,{potop:4}],
 ['Zadnji trajekt','Njihovi najbolji topnici, i svi ciljaju tebe.',4,3,4,1.75,{vjetar:11}],
 ['Krstarica','Tenk velik kao brod. Iza njega više nema nikoga.',4,4,4,1.8,{div:'Krstarica',divHp:300}]];
const bitkaCfg=i=>{const[,,tema,n,m,ai,o={}]=BITKE[i];return{tema,seme:7100+i*97,zrak:2,vjetar:o.vjetar??6+Math.floor(i/5),potop:o.potop,strane:o.strane,prvi:0,bitka:i,ekipe:[{ime:'Crveni',ai:null,n},{ime:'Plavi',ai,n:m,div:o.div,divHp:o.divHp}]}};
