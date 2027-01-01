/* Helikopteri: let, kamera i crtanje scene; borba je u borba.js */
'use strict';
const pl=document.getElementById('c'),X=pl.getContext('2d',{alpha:false});
const VIS=900;let W=1600,Hh=900,MJ=1; /* logička širina i visina, piksela po logičkom */
const kam={x:0,y:0,z:1};let heli=null,stanje='izbornik',vrijeme=0,cestice=[],poruka=null,let_=null,MOD=null,hp=null;
const mis={x:800,y:450,ima:false},tipke=new Set();
const ek=(x,y,z=0)=>[(x-y)*PX,(x+y)*PY-z*PZ];
/* točka tla ispod točke ekrana; hod niz zraku kao pri crtanju tla */
function naTlo(sx,sy){const u=sx/PX;let s=sy/PY,n=0;while(n++<600){const h=tlo((s+u)/2,(s-u)/2),F=16*s-PZ*h;if(F>=sy-.3)break;s+=max(.02,(sy-F)/20)}return[(s+u)/2,(s-u)/2]}
const ekranUSvijet=(x,y)=>[(x-W/2)/kam.z+kam.x,(y-Hh/2)/kam.z+kam.y];

function noviLet(mi=0){const novo=svijet?.mi!==mi;if(!svijet||svijet.mi!==mi){gradiSvijet(mi);prepreke(svijet);ocisti(svijet)}if(!VAL)napraviMore();opremi();
 const[x,y]=svijet.pad;heli={x,y,z:tlo(x,y),vx:0,vy:0,vz:0,a:-.9,va:0,nos:0,bok:0,kut:0,ok:0,st:'tlo',px:0,py:0};cestice=[];vrijeme=0;poruka=null;
 let_={oz:svijet.m.oznake.map(([x,y,ime])=>({x,y,ime,ok:false,t:0})),t:0,krenuo:false,gotovo:false};if(svijet.m.etape&&zapis.nacin==='borba')novaBorba();else B=null;const e=ek(x,y,heli.z);kam.x=e[0];kam.y=e[1];/* pogled iz izbornika gotov je prije nego što nestane natpis */if(novo){const x=e[0]-W*.19,y=e[1]-60,a=W/2.5+60,b=Hh/2.5+30;komadi(svijet,x-a,y-b,x+a,y+b,true)}}
const reci=(t,d=3)=>{poruka={t,d,u:0}};

/* ---------- let ---------- */
const UBR=13.2,OTP=1.5,VISL=2.45;
function smijeSletjeti(x,y){let lo=9,hi=-9;for(const[a,b]of[[0,0],[.7,0],[-.7,0],[0,.5],[0,-.5]]){const h=uz(svijet.H,x+a,y+b);if(h<.04)return false;lo=min(lo,h);hi=max(hi,h)}if(hi-lo>.3)return false;for(const p of svijet.pred)if(abs(p.x-x)<3&&abs(p.y-y)<3&&hypot(p.x-x,p.y-y)<p.r*.8+.75)return false;return true}
function slijetanje(){const h=heli;/* smjer koji se već drži ne prekida slijetanje */h.drzi=h.st==='let'?smjer().map(round).join():null;if(h.st==='tlo')h.st='diže';else if(h.st==='slijeće')h.st='let';else if(h.st==='let'){if(smijeSletjeti(h.x+h.vx*.45,h.y+h.vy*.45))h.st='slijeće';else{reci(jeVoda(h.x,h.y)?'Ispod je voda. Sleti na ravno tlo ili u bazu.':'Ovdje nema mjesta za slijetanje.');znak('ne')}}}
const smjer=()=>[gp.x+(tipke.has('KeyD')||tipke.has('ArrowRight'))-(tipke.has('KeyA')||tipke.has('ArrowLeft')),gp.y+(tipke.has('KeyS')||tipke.has('ArrowDown'))-(tipke.has('KeyW')||tipke.has('ArrowUp'))];
function korak(dt){vrijeme+=dt;const h=heli,igra=stanje==='let';if(!h)return;if(h.st==='pada'){borbaKorak(dt);ostalo(dt,igra);zvukRotora(h.mrtav?0:.7,3,1,!igra);kamera(dt);return}
 let ix=0,iy=0;if(igra){[ix,iy]=smjer();if(h.drzi){if(smjer().map(round).join()===h.drzi)ix=iy=0;else h.drzi=null}}
 let ax=(ix+iy)*.7071,ay=(iy-ix)*.7071;const l=hypot(ax,ay);if(l>1){ax/=l;ay/=l}
 if(l&&h.st==='tlo')h.st='diže';if(l&&h.st==='slijeće')h.st='let';
 h.ok=clamp(h.ok+(h.st==='tlo'?-dt*.35:dt*.75),0,1);h.kut+=h.ok*h.ok*dt*23;
 const dno=tlo(h.x,h.y);
 if(h.st==='diže'&&h.ok>.92){h.st='let';if(!let_.krenuo&&igra){let_.krenuo=true}}
 const leti=h.st==='let'||h.st==='slijeće',C=cos(h.a),S=sin(h.a);
 if(leti){const visi=clamp((h.z-dno)/.8,0,1);if(h.st==='slijeće'){ax=ay=0;const px=svijet.pad[0]-h.x,py=svijet.pad[1]-h.y;if(hypot(px,py)<3.4){ax=clamp(px*.5,-.5,.5);ay=clamp(py*.5,-.5,.5)}}const ub=UBR*HELI.brz*(B?.visi?HELI.nosi:1);ax*=ub*visi;ay*=ub*visi;
  /* unatrag i bočno je nešto sporije nego naprijed */
  const fw=(ax*C+ay*S);if(fw<0){ax-=fw*C*.25;ay-=fw*S*.25}const k=h.st==='slijeće'?3.2:l?OTP:1.9;ax-=h.vx*k;ay-=h.vy*k;
  /* rub mape: meko vraćanje */
  const van=(v,o)=>v<2?(2-v)*6:v>o-2?-(v-o+2)*6:0,bx=van(h.x,N),by=van(h.y,N);if(bx||by){ax+=bx;ay+=by;if(igra&&!poruka)reci('Napuštaš područje leta. Vrati se.',1.5)}
  h.vx+=ax*dt;h.vy+=ay*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;
  let cilj;if(h.st==='slijeće')cilj=hypot(h.vx,h.vy)<.5?dno-.2:max(dno+1,h.z-1);else{cilj=dno;for(const t of[0,.3,.6,.95])for(const[a,b]of[[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9]])cilj=max(cilj,vrh(h.x+h.vx*t+a,h.y+h.vy*t+b)*(t>.5?.97:1)-(a||b?.35:0));cilj=max(cilj-dno>1.3?cilj+1.25:0,dno+VISL)+sin(vrijeme*1.7)*.035}
  const az=clamp((cilj-h.z)*7,h.st==='slijeće'?-5:-9,14)-h.vz*4.2;h.vz+=az*dt;if(h.st==='slijeće')h.vz=max(h.vz,-max(.35,(h.z-dno)*1.5));h.z+=h.vz*dt;
  if(h.z<=dno+.06&&h.st==='slijeće'){h.z=dno;h.st='tlo';h.vx=h.vy=h.vz=0;znak('tlo');sletio()}else if(h.z<dno+.05){h.z=dno+.05;h.vz=max(0,h.vz)}
  const sm=clamp((h.z-dno)/1.2,0,1),afw=ax*C+ay*S,abk=-ax*S+ay*C,vf=h.vx*C+h.vy*S,vb=-h.vx*S+h.vy*C,K=1-exp(-dt*5.5);
  h.nos+=(clamp(vf*.026+afw*.020,-.34,.40)*sm-h.nos)*K;h.bok+=(clamp(-(vb*.030+abk*.024)-h.va*.035*clamp(vf/6,-1,1),-.5,.5)*sm-h.bok)*K;
  /* nos prati nišan */
  if(igra&&mis.ima&&h.z-dno>.5){const[mx,my]=ekranUSvijet(mis.x,mis.y),[tx,ty]=naTlo(mx,my),dx=tx-h.x,dy=ty-h.y;if(hypot(dx,dy)>1){let d=atan2(dy,dx)-h.a;d=atan2(sin(d),cos(d));h.va+=(clamp(d*7,-4.6,4.6)-h.va)*(1-exp(-dt*11))}else h.va*=exp(-dt*6)}else h.va*=exp(-dt*5);h.a+=h.va*dt;
  /* zrak od rotora: krugovi na vodi, prašina na tlu */
  const vis=h.z-dno;if(vis<3.1&&random()<dt*(jeVoda(h.x,h.y)?5:vis<1.6?34:0)){if(jeVoda(h.x,h.y))cestice.push({v:'krug',x:h.x,y:h.y,z:0,t:0,d:1.5});else{const a=random()*6.3;cestice.push({v:'prah',x:h.x+cos(a)*.8,y:h.y+sin(a)*.8,z:dno+.06,vx:cos(a)*3,vy:sin(a)*3,t:0,d:rnd(.7,1.3),r:rnd(.25,.5)})}}
 }else{h.nos*=exp(-dt*6);h.bok*=exp(-dt*6);h.va=0;if(h.st==='diže'&&random()<dt*30*h.ok){const a=random()*6.3;cestice.push({v:'prah',x:h.x+cos(a),y:h.y+sin(a),z:dno+.05,vx:cos(a)*2.6,vy:sin(a)*2.6,t:0,d:rnd(.6,1.1),r:rnd(.2,.4)})}}
 ostalo(dt,igra);if(B&&igra)borbaKorak(dt);else napetost=0;
 /* probni let */
 if(igra&&!B&&let_.krenuo&&!let_.gotovo){let_.t+=dt;for(const o of let_.oz){if(o.ok)o.t+=dt;else if(hypot(o.x-h.x,o.y-h.y)<1.9){o.ok=true;znak('oznaka');const n=let_.oz.filter(q=>!q.ok).length;reci(n?o.ime+' pregledana točka. Još '+n+'.':'Sve točke su pregledane. Vrati se u bazu i sleti.',3.4)}}}
 if(igra&&!B&&let_.gotovo&&(let_.kt+=dt)>1.3)krajLeta(let_.t,let_.rek);
 zvukRotora(h.ok,hypot(h.vx,h.vy),clamp(abs(h.vz)*.3+hypot(h.nos,h.bok),0,1),!igra);
 kamera(dt)}
function ostalo(dt,igra){
 for(let i=cestice.length-1;i>=0;i--){const c=cestice[i];c.t+=dt;if(c.vx){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=exp(-dt*2);c.vy*=exp(-dt*2);c.z+=dt*.25}if(c.t>c.d)cestice.splice(i,1)}
 if(poruka&&(poruka.u+=dt)>poruka.d)poruka=null;}
function sletio(){if(stanje!=='let'||let_.gotovo||!let_.krenuo)return;if(B){if(B.sve&&!uBazi())reci('Za kraj misije sleti na oznaku H u bazi.');return}const kodKuce=uBazi();if(let_.oz.every(o=>o.ok)){if(kodKuce){let_.gotovo=true;const t=let_.t,r=!zapis.rekord||t<zapis.rekord;if(r){zapis.rekord=t;spremi()}znak('kraj');let_.kt=0;let_.rek=r}else reci('Za kraj leta sleti na oznaku H u bazi.')}}
function kamera(dt){const h=heli;let t;if(uH_){h.a+=dt*.3;const e=ek(h.x,h.y,h.z+.6);t=[e[0]-W*.20/1.9,e[1]];kam.z+=(1.9-kam.z)*(1-exp(-dt*3))}
 else if(stanje==='izbornik'){const e=ek(h.x,h.y,h.z);t=[e[0]-W*.19+sin(vrijeme*.11)*60,e[1]-60+cos(vrijeme*.09)*30];kam.z+=(1.25-kam.z)*(1-exp(-dt*2))}
 else if(h.mrtav)t=[kam.x,kam.y];
 else{const e=ek(h.x,h.y,lerp(h.z,tlo(h.x,h.y),.45));const v=ek(h.vx*.38,h.vy*.38);t=[e[0]+v[0]+(mis.ima?(mis.x-W/2)*.2/kam.z:0),e[1]+v[1]+(mis.ima?(mis.y-Hh/2)*.24/kam.z:0)];kam.z+=(zapis.zum-kam.z)*(1-exp(-dt*9))}
 const k=1-exp(-dt*(stanje==='izbornik'?2:4.5));kam.x+=(t[0]-kam.x)*k;kam.y+=(t[1]-kam.y)*k}

/* ---------- crtanje ---------- */
function komadi(S,x0,y0,x1,y1,sve){const a=floor(x0/KOM),b=floor(y0/KOM),c=floor(x1/KOM),d=floor(y1/KOM),sad=performance.now(),rok=sad+(sve?1e9:5);let fali=null;
 const red=[];for(let j=b-1;j<=d+1;j++)for(let i=a-1;i<=c+1;i++){const vid=i>=a&&i<=c&&j>=b&&j<=d;let k=S.kom.get(i+','+j);if(k)k.t=sad;if(!k||!k.gotov)red.push([vid?0:1,i,j,k])}
 red.sort((p,q)=>p[0]-q[0]);for(const[v,i,j,k]of red){if(sve&&v)break;const q=k||noviKomad(S,i,j);q.t=sad;/* vidljivo ima prednost, okolina se računa u manjim obrocima */racunaj(S,q,v?rok-2.5:rok+5);if(performance.now()>(v?rok-2.5:rok))break}
 if(S.kom.size>90){const st=[...S.kom.entries()].sort((p,q)=>p[1].t-q[1].t);for(let i=0;i<20;i++)S.kom.delete(st[i][0])}
 return red.some(r=>!r[0]&&!S.kom.get(r[1]+','+r[2])?.gotov)}
function scena(){const S=svijet,h=heli;if(!S||!h)return;const tr=B&&stanje==='let'?B.trz:0,s=kam.z*MJ,ox=round(pl.width/2-kam.x*s+sin(vrijeme*71)*tr*MJ),oy=round(pl.height/2-kam.y*s+cos(vrijeme*83)*tr*MJ),x0=-ox/s,y0=-oy/s,x1=x0+pl.width/s,y1=y0+pl.height/s;
 const plocica=(c,m,dx,dy)=>{const p=c.uz||(c.uz=X.createPattern(c,'repeat'));p.setTransform(new DOMMatrix([m,0,0,m,dx,dy]));X.fillStyle=p;X.fillRect(x0,y0,x1-x0,y1-y0)};
 X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.imageSmoothingEnabled=true;X.imageSmoothingQuality='medium';X.setTransform(s,0,0,s,ox,oy);
 plocica(VAL[0],1,vrijeme*7,vrijeme*4);X.globalAlpha=.6;plocica(VAL[1],.8,-vrijeme*9,vrijeme*3);X.globalAlpha=1;
 komadi(S,x0,y0,x1,y1);X.setTransform(1,0,0,1,0,0);
 for(let j=floor(y0/KOM);j*KOM<y1;j++)for(let i=floor(x0/KOM);i*KOM<x1;i++){const k=S.kom.get(i+','+j);if(!k?.gotov)continue;const a=round(i*KOM*s),b=round(j*KOM*s);X.drawImage(k.c,ox+a,oy+b,round((i+1)*KOM*s)-a,round((j+1)*KOM*s)-b)}
 X.setTransform(s,0,0,s,ox,oy);
 zarLave();if(B){tragovi();if(stanje!=='izbornik')zadaciTlo()}
 /* predmeti u vidnom polju; popis je već poredan po dubini */
 const P=S.pred,g0=y0/PY-6,g1=(y1+6*PZ)/PY+4;let a=0,b=P.length;while(a<b){const m=a+b>>1;if(P[m].x+P[m].y<g0)a=m+1;else b=m}
 const V=[];for(let i=a;i<P.length;i++){const p=P[i];if(p.x+p.y>g1)break;const e=(p.x-p.y)*PX;if(e<x0-260||e>x1+200)continue;V.push(p)}
 if(B){V.push(...pokretni(x0,x1,y0,y1));V.sort((a,b)=>a.x+a.y-b.x-b.y)}
 X.globalAlpha=.34;for(const p of V){if(p.sjena){p.sjena();continue}const q=slika(p),e=ek(p.x,p.y,p.z);X.drawImage(q.s,e[0]-q.sx,e[1]-q.sy)}X.globalAlpha=1;
 for(const c of cestice)if(c.v==='krug'){const e=ek(c.x,c.y,0),r=(.3+c.t*1.5)*45;X.strokeStyle='rgba(235,248,246,'+.32*(1-c.t/c.d)+')';X.lineWidth=1.6;X.beginPath();X.ellipse(e[0],e[1],r,r/2,0,0,7);X.stroke()}
 if(stanje!=='izbornik'&&!B)for(const o of let_.oz)if(!o.ok||o.t<1)krugTla(o);
 for(const p of V){if(p.crtaj){p.crtaj();continue}const q=slika(p);let z=p.z;if(p.plov!==undefined)z+=sin(vrijeme*1.3+p.plov)*.025;const e=ek(p.x,p.y,z);/* zgrada je prozirna kad skriva protivnika */const pr=B&&p.v==='zgradaG'&&skriva(p);if(pr)X.globalAlpha=.42;X.drawImage(q.c,e[0]-q.x,e[1]-q.y,q.w,q.h);if(pr)X.globalAlpha=1}
 for(const c of cestice)if(c.v==='prah'){const e=ek(c.x,c.y,c.z),r=(c.r+c.t*.7)*30,t=c.t/c.d;X.fillStyle='rgba(206,194,160,'+.22*(1-t)+')';X.beginPath();X.ellipse(e[0],e[1],r,r*.6,0,0,7);X.fill()}
 X.globalAlpha=.8;plocica(OBL,3.4,vrijeme*13,vrijeme*5);X.globalAlpha=1;
 if(B){crtajCestice(false);crtajProjektile();crtajZone();if(B.sef?.zrak!==2)crtajLetece();crtajTeret()}if(!h.mrtav)crtajHeli(s);if(B?.sef?.zrak===2)crtajLetece();if(B){crtajCestice(true)}noc();oborine();X.setTransform(s,0,0,s,ox,oy);if(B&&stanje!=='izbornik')oznakeBorbe();if(stanje!=='izbornik'&&!B)for(const o of let_.oz)if(!o.ok||o.t<1)stup(o);}
function skriva(p){const d=p.x+p.y,u=p.x-p.y;for(const e of B.n)if(e.ziv&&e.v!=='vojnici'){const a=d-e.x-e.y,b=abs(u-e.x+e.y);if(a>0&&a<8&&b<3)return true}return false}
function krugTla(o){const z=tlo(o.x,o.y),e=ek(o.x,o.y,z),t=o.ok?o.t:0,r=(1.5+t*2.5)*45+sin(vrijeme*3)*2;X.globalAlpha=1-t;X.lineWidth=4;X.strokeStyle='rgba(20,30,34,.45)';X.beginPath();X.ellipse(e[0],e[1]+2,r,r/2,0,0,7);X.stroke();X.lineWidth=3;X.strokeStyle='#ffc53d';X.beginPath();X.ellipse(e[0],e[1],r,r/2,0,0,7);X.stroke();X.globalAlpha=1}
function stup(o){const z=tlo(o.x,o.y),e=ek(o.x,o.y,z+2.9),t=o.ok?o.t:0,y=e[1]+sin(vrijeme*2.4)*5-t*40;X.globalAlpha=1-t;X.fillStyle='#ffc53d';X.strokeStyle='#1b2529';X.lineWidth=2.5;X.beginPath();X.moveTo(e[0],y+15);X.lineTo(e[0]-12,y-4);X.lineTo(e[0]-5,y-4);X.lineTo(e[0]-5,y-18);X.lineTo(e[0]+5,y-18);X.lineTo(e[0]+5,y-4);X.lineTo(e[0]+12,y-4);X.closePath();X.stroke();X.fill();X.globalAlpha=1}

/* helikopter se svaki put iznova iscrta u 3D */
function crtajHeli(s){const h=heli,R=okret(h.a,h.nos,h.bok),M=MOD,sk=min(uH_?3.2:2.6,max(1.6,s*1.55)),vel=ceil(M.plat*sk/8)*8;if(!hp||hp.width!==vel)hp=platno(vel,vel);
 const dno=tlo(h.x,h.y),v=h.z-dno,kx=SUNCE[0]/SUNCE[2],ky=SUNCE[1]/SUNCE[2];
 /* sjena na tlu, s tankim krugom rotora */
 const dz=dno-tlo(h.x-kx*v,h.y-ky*v),e0=ek(h.x,h.y,dno);e0[1]+=dz*PZ;X.globalAlpha=.36-.03*min(4,v);X.fillStyle='#06120f';sjenaPut(X,M,R,1,e0[0],e0[1],v);
 for(const[rx,ry,rz,K,n,sm]of M.rotori){const gl=primijeni(R,rx,ry,rz),c=ek(h.x+gl[0]-kx*(v+gl[2]),h.y+gl[1]-ky*(v+gl[2]),dno);c[1]+=dz*PZ;X.globalAlpha=.10*h.ok;X.beginPath();X.ellipse(c[0],c[1],K*45,K*22.6,0,0,7);X.fill();
 X.globalAlpha=.3*(1-h.ok*.55);X.strokeStyle='#06120f';X.lineWidth=4;for(let i=0;i<n;i++){const a=h.kut*sm+i*2*PI/n,q=ek(cos(a)*K,sin(a)*K);X.beginPath();X.moveTo(c[0],c[1]);X.lineTo(c[0]+q[0],c[1]+q[1]);X.stroke()}}X.globalAlpha=1;
 crtaj3d(hp,M,R,sk,vel/2,vel*.62);const e=ek(h.x,h.y,h.z);
 const tocka=(x,y,z)=>{const q=primijeni(R,x,y,z),t=ek(q[0],q[1],q[2]);return[e[0]+t[0],e[1]+t[1]]};
 const repni=()=>{if(!M.repni)return;const[x,y,z]=M.repni,r=M.repR,a=h.kut*3.1,kr=q=>M.repOs==='x'?tocka(x,y+cos(q)*r,z+sin(q)*r):tocka(x+cos(q)*r,y,z+sin(q)*r);X.beginPath();for(let i=0;i<=20;i++){const q=i/20*2*PI,t=kr(q);i?X.lineTo(...t):X.moveTo(...t)}X.fillStyle='rgba(30,36,40,'+.22*h.ok+')';X.fill();X.lineWidth=2.6;for(let k=0;k<3;k++){X.strokeStyle='rgba(28,32,35,'+(k?.28*h.ok:1-.4*h.ok)+')';for(let i=0;i<2;i++){const q=a+i*PI-k*.5;X.beginPath();X.moveTo(...tocka(x,y,z));X.lineTo(...kr(q));X.stroke()}}};
 const bl=R[1]*.612+R[4]*.612+R[7]*.5>0,ispred=M.repOs==='x'?-(R[0]+R[3])*.612-R[6]*.5>0:bl;if(!ispred)repni();X.drawImage(hp,e[0]-vel/2/sk,e[1]-vel*.62/sk,vel/sk,vel/sk);if(ispred)repni();
 /* glavni rotor: krug, trag i lopatice */
 for(const[gx,gy,gz,K,broj,smj]of M.rotori){X.beginPath();for(let i=0;i<=40;i++){const q=i/40*2*PI,t=tocka(gx+cos(q)*K,gy+sin(q)*K,gz+.05);i?X.lineTo(...t):X.moveTo(...t)}X.fillStyle='rgba(24,30,34,'+.10*h.ok+')';X.fill();X.lineWidth=1;X.strokeStyle='rgba(236,240,232,'+.16*h.ok+')';X.stroke();
 const lop=(a,al,sir)=>{const C=cos(a),S=sin(a),p=(r,w,z)=>tocka(gx+C*r-S*w,gy+S*r+C*w,gz+z),sv=h.ok*.09;X.beginPath();X.moveTo(...p(.08,-sir*.5,0));X.lineTo(...p(K*.55,-sir,-.03+sv*.4));X.lineTo(...p(K,-sir,-.09+sv*1.6));X.lineTo(...p(K,sir,-.09+sv*1.6));X.lineTo(...p(K*.55,sir,-.03+sv*.4));X.lineTo(...p(.08,sir*.5,0));X.closePath();X.fillStyle='rgba(34,39,43,'+al+')';X.fill();return p};
 for(let i=0;i<broj;i++){const a=h.kut*smj+i*2*PI/broj;if(h.ok>.2)for(let k=5;k>0;k--)lop(a-k*.075*h.ok*smj,.13*h.ok,.055);const p=lop(a,1-.22*h.ok,.046);X.strokeStyle='rgba(226,172,44,'+(1-.2*h.ok)+')';X.lineWidth=3.4;X.beginPath();X.moveTo(...p(K*.93,0,-.08+h.ok*.13));X.lineTo(...p(K*.99,0,-.09+h.ok*.14));X.stroke()}
 const t=tocka(gx,gy,gz+.03);X.fillStyle='#4a5157';X.beginPath();X.ellipse(t[0],t[1],4.2,3.2,0,0,7);X.fill()}
 /* svjetla: lijevo crveno, desno zeleno, bljesak na repu */
 if(h.ok>.15){const sv=(p,c,r)=>{const[x,y]=tocka(...p),g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.globalCompositeOperation='source-over'};const[sy,sz,srep]=M.svj;sv([0,bl?sy:-sy,sz],bl?'rgba(60,255,120,.8)':'rgba(255,60,40,.9)',8);if(vrijeme%1.1<.09)sv(srep,'#fff',18)}}

/* ---------- prikaz podataka ---------- */
const PIS='"Saira Condensed","Arial Narrow",sans-serif';
function tekst(t,x,y,v,c='#f3f1e6',p='left',d=600){X.font=d+' '+v+'px '+PIS;X.textAlign=p;X.lineJoin='round';X.lineWidth=v*.2;X.strokeStyle='rgba(12,20,24,.72)';X.strokeText(t,x,y);X.fillStyle=c;X.fillText(t,x,y)}
const sat=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
function sucelje(){const h=heli,S=svijet;X.setTransform(MJ,0,0,MJ,0,0);if(stanje==='izbornik')return;
 const pre=B?oznakeZad():let_.oz.filter(o=>!o.ok),dod=B?oznakeDod():[];
 if(B){tekst(S.m.ime,28,46,25,'#ffc53d');let y=74;const redovi=let_.gotovo?[['Misija je završena','#f3f1e6']]:B.sve?[['Vrati se u bazu i sleti na oznaku H ('+tipka('E')+')','#f3f1e6']]:[...B.zad.map(z=>[ZAD[z.t].red(z),z.gotov?'#5fe08f':'#f3f1e6']),...B.dod.map(z=>['Dodatno: '+ZAD[z.t].red(z),z.gotov?'#5fe08f':'#b9c4c0'])];for(const[t,c]of redovi){tekst(t,28,y,c==='#b9c4c0'?19:22,c);y+=27}tekst(sat(B.t)+'     Helikopteri: '+B.zivoti,28,y+2,19,'#cfd6cf');suceljeBorbe()}
 else{const n=let_.oz.length-pre.length;tekst('Probni let',28,46,25,'#ffc53d');tekst(let_.gotovo?'Let je završen':!let_.krenuo?gp.da?'Kreni lijevom palicom':'Kreni tipkama W, A, S, D':pre.length?'Preleti označene točke: '+n+' od '+let_.oz.length:'Sleti na oznaku H u bazi (tipka '+tipka('E')+')',28,74,22);if(let_.krenuo)tekst(sat(let_.t),28,102,22,'#cfd6cf')}
 /* brzina i visina */
 const v=round(hypot(h.vx,h.vy)*29),z=max(0,round((h.z-tlo(h.x,h.y))*16));tekst(v,92,Hh-32,44,'#f3f1e6','right',700);tekst('km/h',99,Hh-32,20,'#cfd6cf');tekst(z,206,Hh-32,44,'#f3f1e6','right',700);tekst('m',213,Hh-32,20,'#cfd6cf');
 /* mala karta */
 const k=S.mini,mx=W-k.w-18,my=Hh-k.h-16,tk_=(x,y)=>[mx+k.w/2+(x-y)*k.k,my+(x+y)*k.k/2];X.beginPath();[[0,0],[N,0],[N,N],[0,N]].forEach((p,i)=>i?X.lineTo(...tk_(...p)):X.moveTo(...tk_(...p)));X.closePath();X.lineWidth=5;X.strokeStyle='rgba(12,20,24,.75)';X.stroke();X.globalAlpha=.9;X.drawImage(k.c,mx,my,k.w,k.h);X.globalAlpha=1;
 const b=tk_(...S.pad);X.fillStyle='#fff';X.fillRect(b[0]-4,b[1]-4,8,8);X.fillStyle='#1b2529';X.font='700 8px '+PIS;X.textAlign='center';X.fillText('H',b[0],b[1]+3);
 if(B){for(const e of B.n)if(e.ziv&&!e.sef&&e.v!=='vojnici'&&!jeCilj(e)){const p=tk_(e.x,e.y);X.fillStyle='#ff7a50';X.fillRect(p[0]-1.8,p[1]-1.8,3.6,3.6)}for(const z of B.zal)if(!z.ok)ikona(z.v,...tk_(z.x,z.y),5)}
 if(B)for(const f of B.pr)if(f.ziv){const p=tk_(f.x,f.y);X.fillStyle='#6cc4ff';X.fillRect(p[0]-2.5,p[1]-2.5,5,5)}
 for(const o of[...dod,...pre]){const p=tk_(o.x,o.y);X.fillStyle=o.c||'#ffc53d';X.strokeStyle='#1b2529';X.lineWidth=1.5;X.beginPath();X.arc(p[0],p[1],4.5,0,7);X.fill();X.stroke()}
 const p=tk_(clamp(h.x,0,N),clamp(h.y,0,N)),d=ek(cos(h.a),sin(h.a)),a=atan2(d[1],d[0]);X.save();X.translate(...p);X.rotate(a);X.fillStyle='#fff';X.strokeStyle='#1b2529';X.lineWidth=2;X.beginPath();X.moveTo(9,0);X.lineTo(-6,5.5);X.lineTo(-3,0);X.lineTo(-6,-5.5);X.closePath();X.stroke();X.fill();X.restore();
 /* strelice prema ciljevima izvan slike; najbliži ima i ime */
 const cilj=pre.length?pre:let_.gotovo||B&&!B.sve?[]:[{x:S.pad[0],y:S.pad[1],ime:'Baza'}];let naj=null;for(const o of cilj){o.d=hypot(o.x-h.x,o.y-h.y);if(!naj||o.d<naj.d)naj=o}
 if(B){/* teret, ljudi i konvoj imaju prednost pred ciljevima za uništavanje */const p=q=>(q.o||q).c===C_.unisti?1:0;cilj.sort((a,b)=>p(a)-p(b)||a.d-b.d);if(cilj.length>4)cilj.length=4;naj=cilj[0]}if(B&&B.gorivo<25&&!B.sve)cilj.push({x:S.pad[0],y:S.pad[1],ime:'Baza',d:0});
 for(const o of cilj){const e=ek(o.x,o.y,tlo(o.x,o.y)),sx=(e[0]-kam.x)*kam.z+W/2,sy=(e[1]-kam.y)*kam.z+Hh/2;if(sx>40&&sx<W-40&&sy>40&&sy<Hh-40)continue;const dx=sx-W/2,dy=sy-Hh/2,q=min((W/2-56)/max(1e-6,abs(dx)),(Hh/2-60)/max(1e-6,abs(dy)));let ax=W/2+dx*q,ay=Hh/2+dy*q;if(ax>mx-30&&ay>my-30)ay=my-36;if(ax<(B?700:270)&&ay>Hh-150)ay=B?Hh-160:Hh-104;if(ax<480&&ay<(B?210:130))ay=B?214:136;if(B?.sef&&abs(ax-W/2)<340&&ay<110)ay=112;X.save();X.translate(ax,ay);X.rotate(atan2(dy,dx));X.globalAlpha=o===naj?1:.6;X.fillStyle=o.c||'#ffc53d';X.strokeStyle='#1b2529';X.lineWidth=3;X.beginPath();X.moveTo(17,0);X.lineTo(-9,12);X.lineTo(-4,0);X.lineTo(-9,-12);X.closePath();X.stroke();X.fill();X.restore();X.globalAlpha=1;
  if(o===naj){const des=ax>W*.7;tekst(o.ime+', '+(o.d*.016).toFixed(1).replace('.',',')+' km',ax+(des?-24:24),ay+(ay<100?28:-16),19,'#f3f1e6',des?'right':'left')}}
 if(poruka){const u=min(1,poruka.u*5,(poruka.d-poruka.u)*3);X.globalAlpha=max(0,u);tekst(poruka.t,W/2,Hh*.2,30,'#fff','center');X.globalAlpha=1}
 if(h.st==='tlo'&&!let_.krenuo)tekst(gp.da?'Lijeva palica  let      Desna palica  nišan      A  slijetanje      Križić  zum':B?'W A S D  let      Miš  cilja      E  slijetanje      Kotačić  zum':'W A S D  let      Miš  smjer nosa      E  slijetanje      Kotačić  zum',W/2,B?Hh*.8:Hh-36,22,'#f3f1e6','center');
 if(mis.ima&&stanje==='let'){const{x,y}=mis;for(const[w,c]of[[5,'rgba(12,20,24,.6)'],[2.2,B?.meta?'#ff5a3c':'#fff']]){X.lineWidth=w;X.strokeStyle=c;X.beginPath();X.arc(x,y,13,0,7);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){X.moveTo(x+a*9,y+b*9);X.lineTo(x+a*19,y+b*19)}X.stroke()}X.fillStyle='#fff';X.fillRect(x-1.2,y-1.2,2.4,2.4)}}
