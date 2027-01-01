'use strict';
// Pogon igre, bez crtanja. Mjera je jedno polje, y raste prema dolje. Igrač: x sredina, y stopala.
const W=9,H=11,DT=1/60;
const ZRAK=0,KAMEN=1,BLOK=2,TRN=3,RUNA=4,DASKA=5,GARL=6,GARD=7,ZRC=8;
const SRCA=3,HOD=4,SKOK=12.75,TEZA=38,POL=.29,VIS=.82,VISC=.46;
const ZNAK={'#':KAMEN,o:BLOK,'^':TRN,'~':RUNA,u:DASKA,'<':GARL,'>':GARD,m:ZRC};
const PRED={K:'k',c:'c',g:'g',f:'f',h:'h'},SKRIV={Q:'k',C:'c',G:'g',F:'f'};
const tvrdo=t=>t==KAMEN||t==BLOK||t==DASKA||t==GARL||t==GARD;
const ix=(x,y)=>y*W+x;
const polje=(G,x,y)=>x<0||x>=W||y<0||y>=H?KAMEN:G.g[y*W+x];
const cvrst=(G,x,y)=>tvrdo(polje(G,x,y));

function novaIgra(L,zal={f:0,s:0,z:0},vr=120){
 const G={t:0,srca:SRCA,time:vr,ukupno:vr,g:new Uint8Array(W*H),c:new Uint8Array(W*H),dt:new Float32Array(W*H),it:new Array(W*H).fill(0),
  p:null,en:[],sh:[],gar:[],zrc:[],keys:0,nk:0,dr:0,ndr:0,nov:0,vatra:0,zal:{...zal},over:null,ev:[],vx:0,vy:0,kills:0};
 L.r.forEach((r,y)=>[...r].forEach((z,x)=>{const i=ix(x,y);
  if(ZNAK[z])G.g[i]=ZNAK[z];
  if(PRED[z])G.it[i]=PRED[z];
  if(SKRIV[z]){G.g[i]=BLOK;G.it[i]=SKRIV[z]}
  if(z=='P')G.p={x:x+.5,y:y+1,vx:0,vy:0,dir:x<W/2?1:-1,cr:false,gr:true,cast:0,cd:0,coy:0,buf:0,inv:0,hod:0,meta:null};
  if(z=='D'){G.vx=x;G.vy=y}
  if(z=='<'||z=='>')G.gar.push({x,y,d:z=='<'?-1:1,t:1.6});
  if(z=='m')G.zrc.push({x,y,t:2.5});
  if('absSde'.includes(z))G.en.push(novi(z,x,y))}));
 for(const v of G.it){if(v=='k')G.keys++;if(v=='g')G.ndr++}G.nk=G.keys;
 return G}
function novi(k,x,y){const e={k,x:x+.5,y:y+.5,cx:x,cy:y,tx:x,ty:y,q:1,sp:1,w:.7,d:1,dx:1,dy:0,pad:0,raz:0,lov:0};
 if(k=='e'){e.dx=0;e.dy=1}return e}

function kopija(G){const n={...G,g:G.g.slice(),c:G.c.slice(),dt:G.dt.slice(),it:G.it.slice(),p:{...G.p},en:G.en.map(e=>({...e})),sh:G.sh.map(s=>({...s})),gar:G.gar.map(s=>({...s})),zrc:G.zrc.map(s=>({...s})),zal:{...G.zal},ev:[]};return n}

// ---------- čarolija ----------
const zauzeto=(G,x,y)=>G.en.some(e=>e.cx==x&&e.cy==y||e.tx==x&&e.ty==y);
function smije(G,x,y){if(x<0||x>=W||y<0||y>=H)return 0;const i=ix(x,y),t=G.g[i];
 if(t==BLOK)return 2;if(t!=ZRAK||G.it[i]||x==G.vx&&y==G.vy||zauzeto(G,x,y))return 0;return 1}
function meta(G,dir=G.p.dir,dolje=G.p.cr){const p=G.p;return[Math.floor(p.x)+dir,Math.floor(p.y-.41)+(dolje?1:0)]}
function razbij(G,x,y,tko){const i=ix(x,y);G.g[i]=ZRAK;G.c[i]=0;G.ev.push({e:'razbij',x,y,tko,it:G.it[i]})}
function caraj(G,dir,dolje){const p=G.p;if(G.over||p.cd>0)return false;p.dir=dir;const[x,y]=meta(G,dir,dolje),m=smije(G,x,y);p.cast=.22;p.cd=.14;p.meta=dolje;
 if(!m){G.ev.push({e:'nista',x,y});return false}
 if(m==2)razbij(G,x,y,'car');
 else{G.g[ix(x,y)]=BLOK;G.c[ix(x,y)]=0;G.ev.push({e:'blok',x,y});const c=Math.floor(p.x);p.x=Math.max(c+POL,Math.min(c+1-POL,p.x))}
 return true}
function pali(G){const p=G.p;if(G.over||G.vatra+G.zal.f<1||p.cd>0)return false;if(G.vatra)G.vatra--;else{G.zal.f--;G.ev.push({e:'zaliha'})}
 p.cast=.22;p.cd=.25;G.sh.push({x:p.x+p.dir*.3,y:p.y-.5,d:p.dir,v:8,moj:true});G.ev.push({e:'vatra',x:p.x,y:p.y});return true}

function udarac(G,uzrok){const p=G.p;if(G.over||p.inv>0)return;
 if(G.zal.s>0){G.zal.s--;p.inv=1.6;G.ev.push({e:'stit',x:p.x,y:p.y},{e:'zaliha'});return}
 if(--G.srca>0){p.inv=1.5;if(uzrok=='trn'){p.vy=-9;p.gr=false}G.ev.push({e:'srce',x:p.x,y:p.y,uzrok});return}
 G.over='smrt';G.uzrok=uzrok;G.ev.push({e:'smrt',x:p.x,y:p.y,uzrok})}

// ---------- igrač ----------
// u: {l,r,d} drži se, {j,c,f} pritisak u ovom koraku
function igrac(G,u){const p=G.p;
 p.cast=Math.max(0,p.cast-DT);p.cd=Math.max(0,p.cd-DT);p.inv=Math.max(0,p.inv-DT);
 const s=(u.r?1:0)-(u.l?1:0);if(s)p.dir=s;p.cr=!!u.d;
 if(u.c)caraj(G,p.dir,p.cr);if(u.f)pali(G);
 const cilj=p.cr&&p.gr?0:s*HOD,k=DT*(p.gr?55:42);p.vx+=Math.max(-k,Math.min(k,cilj-p.vx));
 // vodoravno
 let nx=p.x+p.vx*DT;const y0=Math.floor(p.y-VIS),y1=Math.floor(p.y-.001);
 if(p.vx){const sm=Math.sign(p.vx),c=Math.floor(nx+sm*POL);let z=false;for(let y=y0;y<=y1;y++)if(cvrst(G,c,y))z=true;if(z){nx=sm>0?c-POL-.0001:c+1+POL+.0001;p.vx=0}}
 p.hod+=Math.abs(nx-p.x);p.x=nx;
 // skok
 p.buf=u.j?.12:Math.max(0,p.buf-DT);p.coy=p.gr?.09:Math.max(0,p.coy-DT);
 if(p.buf>0&&p.coy>0){p.vy=-SKOK;p.gr=false;p.buf=p.coy=0;G.ev.push({e:'skok',x:p.x,y:p.y})}
 // okomito
 p.vy=Math.min(13,p.vy+TEZA*DT);let ny=p.y+p.vy*DT;const a=Math.floor(p.x-POL+.01),b=Math.floor(p.x+POL-.01),bio=p.gr;p.gr=false;
 if(p.vy>0){const r=Math.floor(ny);if(r>Math.floor(p.y-.0001))for(let c=a;c<=b;c++)if(cvrst(G,c,r)){ny=r;p.gr=true;const i=ix(c,r);if(r<H&&G.g[i]==DASKA&&!G.dt[i]){G.dt[i]=.55;G.ev.push({e:'daska',x:c,y:r})}}
  if(p.gr){if(!bio&&p.vy>5)G.ev.push({e:'doskok',x:p.x,y:ny});p.vy=0}}
 else{const r=Math.floor(ny-VIS);if(cvrst(G,a,r)||cvrst(G,b,r)){const c=Math.floor(p.x);
   if(!cvrst(G,c,r)){ // glava je samo okrznula rub: skliznuti uza nj
    p.x=cvrst(G,a,r)&&a!=c?c+POL:c+1-POL}
   else{ny=r+1+VIS;p.vy=0;if(polje(G,c,r)==BLOK){const i=ix(c,r);if(++G.c[i]>1)razbij(G,c,r,'glava');else G.ev.push({e:'pukni',x:c,y:r})}else G.ev.push({e:'glava',x:p.x,y:r+1})}}}
 p.y=ny;
 // predmeti, trnje, vrata
 const cx=Math.floor(p.x),cy=Math.floor(p.y-.41),i=ix(cx,cy);
 if(cy>=0&&cy<H){const t=G.it[i];if(t&&G.g[i]!=BLOK){G.it[i]=0;G.ev.push({e:'uzmi',k:t,x:cx,y:cy});
   if(t=='k'&&!--G.keys)G.ev.push({e:'vrata',x:G.vx,y:G.vy});if(t=='g')G.dr++;if(t=='c')G.nov++;if(t=='f')G.vatra++;if(t=='h')G.time+=20}
  for(const x of[Math.floor(p.x-.2),Math.floor(p.x+.2)]){const y=Math.floor(p.y-.02);if(polje(G,x,y)==TRN&&p.y-y>.62)udarac(G,'trn')}
  if(cx==G.vx&&cy==G.vy&&!G.keys&&p.gr&&!G.over){G.over='win';G.ev.push({e:'win',x:p.x,y:p.y})}}}

// ---------- protivnici ----------
function ubij(G,e,kako){e.mrtav=true;G.kills++;G.ev.push({e:'kill',k:e.k,x:e.x,y:e.y,kako})}
const prohod=(G,x,y)=>!cvrst(G,x,y)&&polje(G,x,y)!=TRN;
function idi(e,x,y,sp){e.tx=x;e.ty=y;e.q=0;e.sp=sp}
function odluci(G,e){const p=G.p,{cx,cy}=e;
 if(e.k=='a'||e.k=='b'){
  if(polje(G,cx,cy)==TRN)return ubij(G,e,'trn');
  if(!cvrst(G,cx,cy+1)){e.pad++;return idi(e,cx,cy+1,Math.min(10,4+e.pad*2.5))}
  if(e.pad){const n=e.pad;e.pad=0;if(n>=3)return ubij(G,e,'pad');e.w=.25;return}
  let sp=1.15;e.lov=0;
  if(e.k=='b'){sp=1.5;const py=Math.floor(p.y-.41),px=Math.floor(p.x);if(py==cy&&px!=cx){const s=Math.sign(px-cx);let vidi=true;for(let x=cx+s;x!=px;x+=s){const t=polje(G,x,cy);if(tvrdo(t)&&t!=BLOK)vidi=false}if(vidi){e.dx=s;sp=2.7;e.lov=1}}}
  const nx=cx+e.dx;
  if(!prohod(G,nx,cy)){if(e.lov&&polje(G,nx,cy)==BLOK){if((e.raz+=.2)>.9){razbij(G,nx,cy,'b');e.raz=0}e.w=.2;return}
   e.raz=0;e.dx=-e.dx;e.w=.2;return}
  if(e.k=='a'&&!cvrst(G,nx,cy+1)){if(!prohod(G,cx-e.dx,cy)||!cvrst(G,cx-e.dx,cy+1)){e.w=.3;e.dx=-e.dx;return}e.dx=-e.dx;e.w=.2;return}
  return idi(e,nx,cy,sp)}
 if(e.k=='d'||e.k=='e'){const nx=cx+e.dx,ny=cy+e.dy;
  if(cvrst(G,nx,ny)){if(polje(G,nx,ny)==BLOK){if(!e.raz){e.raz=1;e.w=.45;G.ev.push({e:'grebe',x:nx,y:ny});return}razbij(G,nx,ny,'d')}
   e.raz=0;e.dx=-e.dx;e.dy=-e.dy;e.w=.12;return}
  e.raz=0;return idi(e,nx,ny,2)}
 // iskra klizi uza zid: s ga drži zdesna, S slijeva
 const h=e.k=='s'?1:-1;let{dx,dy}=e;const des=(x,y,k)=>k>0?[-y,x]:[y,-x];
 let[rx,ry]=des(dx,dy,h);const slob=(x,y)=>!cvrst(G,cx+x,cy+y);
 if(e.zid&&slob(rx,ry)){dx=rx;dy=ry}
 else for(let i=0;i<4&&!slob(dx,dy);i++)[dx,dy]=des(dx,dy,-h);
 if(!slob(dx,dy)){e.w=.2;return}
 e.dx=dx;e.dy=dy;[rx,ry]=des(dx,dy,h);const nx=cx+dx,ny=cy+dy;e.zid=cvrst(G,cx+rx,cy+ry)||cvrst(G,nx+rx,ny+ry);
 idi(e,nx,ny,2.3)}
function protivnik(G,e){const p=G.p;
 if(e.q<1){e.q=Math.min(1,e.q+e.sp*DT);e.x=e.cx+.5+(e.tx-e.cx)*e.q;e.y=e.cy+.5+(e.ty-e.cy)*e.q;if(e.q==1){e.cx=e.tx;e.cy=e.ty}}
 else if(e.w>0)e.w-=DT;
 if(e.q>=1&&e.w<=0){e.w=0;odluci(G,e)}
 if(!e.mrtav&&Math.abs(e.x-p.x)<.5&&Math.abs(e.y-(p.y-(p.cr&&p.gr?.23:.41)))<.56)udarac(G,e.k)}

function korak(G,u){if(G.over)return;G.t+=DT;
 G.time-=DT;if(G.time<=0){if(G.zal.z>0){G.zal.z--;G.time=30;G.ev.push({e:'sat'},{e:'zaliha'})}else{G.time=0;if(G.p.inv<=0){udarac(G,'vrijeme');if(!G.over)G.time=30;return}}}
 igrac(G,u);
 for(let i=0;i<G.dt.length;i++)if(G.dt[i]>0&&(G.dt[i]-=DT)<=0){G.dt[i]=0;if(G.g[i]==DASKA){G.g[i]=ZRAK;G.ev.push({e:'pad',x:i%W,y:i/W|0})}}
 for(const g of G.gar)if((g.t-=DT)<=0){g.t=2.8;G.sh.push({x:g.x+.5+g.d*.55,y:g.y+.36,d:g.d,v:3.6,moj:false});G.ev.push({e:'pljun',x:g.x,y:g.y})}
 for(const z of G.zrc)if((z.t-=DT)<=0){if(G.en.filter(e=>e.zr==z.x+z.y*W).length<2){const e=novi('b',z.x,z.y);e.zr=z.x+z.y*W;e.dx=G.p.x<z.x+.5?-1:1;G.en.push(e);G.ev.push({e:'stvor',x:z.x,y:z.y});z.t=6.5}else z.t=1.5}
 for(const e of G.en)if(!e.mrtav)protivnik(G,e);
 for(const s of G.sh){s.x+=s.d*s.v*DT;const cx=Math.floor(s.x+s.d*.12),cy=Math.floor(s.y);if(cvrst(G,cx,cy)){s.van=true;G.ev.push({e:'pljas',x:s.x,y:s.y,moj:s.moj})}
  else if(s.moj){for(const e of G.en)if(!e.mrtav&&!s.van&&Math.abs(e.x-s.x)<.6&&Math.abs(e.y-s.y)<.6){ubij(G,e,'vatra');s.van=true}}
  else{const p=G.p,v=p.cr&&p.gr?VISC:VIS;if(Math.abs(s.x-p.x)<.33&&s.y>p.y-v&&s.y<p.y){s.van=true;udarac(G,'strijela')}}}
 if(G.sh.some(s=>s.van))G.sh=G.sh.filter(s=>!s.van);
 if(G.en.some(e=>e.mrtav))G.en=G.en.filter(e=>!e.mrtav)}
if(typeof module!='undefined')Object.assign(globalThis,{W,H,DT,novaIgra,kopija,korak,caraj,smije,meta,cvrst,ix,tvrdo,BLOK,KAMEN,ZRAK,TRN,RUNA,DASKA});
