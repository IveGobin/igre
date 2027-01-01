/* Helikopteri: borba. Oružje, protivnici, zalihe, eksplozije i šteta. Stanje je u B; u probnom letu B ne postoji. */
'use strict';
let B=null;
const SM=32,kutI=a=>((round(a/(2*PI)*SM)%SM)+SM)%SM,sprite=(v,a,s=0)=>{const i=kutI(a);return slika({v,s,a:i*2*PI/SM,k:v+'|'+s+'|k'+i})};
/* slike protivnika pripremaju se malo po malo već u izborniku */
const CEKA=[];for(const v of['vojnik0','vojnik1','dzip','dzipKupola','tenk','tenkKupola','pzKupola','raketniBaza','raketniKupola','radarBaza','radarKupola'])for(let i=0;i<SM;i++)CEKA.push([v.replace(/\d/,''),i*2*PI/SM,v==='vojnik1'?1:0]);
function pripremi(ms){const t=performance.now();while(CEKA.length&&performance.now()-t<ms){const q=sprite(...CEKA.pop());X.drawImage(q.c,-999,-999);X.drawImage(q.s,-999,-999)}}
const DIJ={vojnici:[],dzip:['dzip','dzipKupola'],tenk:['tenk','tenkKupola'],pz:['pzBaza','pzKupola'],raketni:['raketniBaza','raketniKupola'],radar:['radarBaza','radarKupola']};
const kutR=(a,b)=>{const d=b-a;return atan2(sin(d),cos(d))};

function novaBorba(){const S=svijet,T={...TEZINE[zapis.tezina]};T.zivot*=S.m.jac||1;T.steta*=1+((S.m.jac||1)-1)*.6;B={T,n:[],m:[],r:[],f:[],e:[],zal:[],trag:[],mete:null,lok:null,tocka:[0,0,0],cijev:0,tTop:0,tRak:0,lans:1,zivoti:T.helija,izg:0,uni:0,puc:0,pog:0,bod:0,t:0,trz:0,crv:0,smrt:0,kraj:null,nap:0,uzb:0,gUp:0,rekao:{}};napuni();
 for(const q of S.m.neprijatelji)noviNep(...q);
 for(const[v,x,y]of S.m.zalihe)B.zal.push({v,x,y,z:tlo(x,y),u:0,ok:false});noviZadaci()}
const napuni=()=>Object.assign(B,{oklop:HELI.oklop,gorivo:HELI.gorivo,top:HELI.top,rakete:HELI.rakete,vodene:HELI.vodene,mamci:HELI.mamci});

/* ---------- čestice ---------- */
const MEKO={};function meko(r,g,b){const k=r+','+g+','+b;let c=MEKO[k];if(!c){c=MEKO[k]=platno(64,64);const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,`rgba(${k},1)`);q.addColorStop(.4,`rgba(${k},.62)`);q.addColorStop(1,`rgba(${k},0)`);x.fillStyle=q;x.fillRect(0,0,64,64)}return c}
/* v: dim, vatra, iskra; r0→r1 polumjer u poljima */
const cest=(v,x,y,z,o)=>{if(B.e.length<700)B.e.push({v,x,y,z,vx:0,vy:0,vz:0,t:0,d:1,r0:.2,r1:.6,al:1,...o})};
function prasina(x,y,z){if(jeVoda(x,y)){cestice.push({v:'krug',x,y,z:0,t:0,d:.7});cest('dim',x,y,.1,{b:[232,246,248],vz:2.2,d:.35,r0:.06,r1:.2,al:.8})}else for(let i=0;i<2;i++)cest('dim',x,y,z+.05,{b:[196,178,138],vx:rnd(-.5,.5),vy:rnd(-.5,.5),vz:rnd(.8,1.8),d:rnd(.25,.5),r0:.07,r1:.26,al:.7})}
/* j = jačina: 1 mala, 2 vozilo, 3 velika */
function eksplozija(x,y,z,j=1){const voda=jeVoda(x,y)&&z<.4,n=5+j*6;cest('vatra',x,y,z+.2,{b:[255,246,210],d:.14+j*.04,r0:.5*j,r1:1.15*j});
 for(let i=0;i<n;i++){const a=rnd(0,6.3),s=rnd(.3,1.5)*j;cest('vatra',x,y,z+.15,{b:i%3?[255,128,30]:[255,200,90],vx:cos(a)*s,vy:sin(a)*s,vz:rnd(.5,2.4)*sqrt(j),d:rnd(.25,.6)+j*.06,r0:.18*j,r1:.42*j,al:.95})}
 for(let i=0;i<n;i++){const a=rnd(0,6.3),s=rnd(.2,.9)*j;cest('dim',x,y,z+.2,{b:voda?[225,240,242]:[46+i%3*16,43+i%3*15,40+i%3*14],vx:cos(a)*s,vy:sin(a)*s,vz:rnd(.6,1.8),d:rnd(.8,1.5)+j*.35,r0:.2*j,r1:.62*j,al:.62,od:.07})}
 for(let i=0;i<5+j*5;i++){const a=rnd(0,6.3),s=rnd(2,6)*sqrt(j);cest('iskra',x,y,z+.2,{vx:cos(a)*s,vy:sin(a)*s,vz:rnd(2,6.5),tz:11,d:rnd(.4,.9)})}
 if(!voda){B.trag.push({x,y,r:.55*j+.25,a:rnd(0,6)});if(B.trag.length>70)B.trag.shift()}
 const d=hypot(x-heli.x,y-heli.y);B.trz=max(B.trz,j*5/(1+d*.25));pucanj(j>1?'velika':'mala',d)}

/* ---------- oružje igrača ---------- */
/* najmanja udaljenost točke od odsječka */
function odOds(p,a,b){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2||1e-9,t=clamp(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/l,0,1);return hypot(a[0]+d[0]*t-p[0],a[1]+d[1]*t-p[1],a[2]+d[2]*t-p[2])}
const naEkranu=(x,y,z)=>{const e=ek(x,y,z);return[(e[0]-kam.x)*kam.z+W/2,(e[1]-kam.y)*kam.z+Hh/2]};
function naciljaj(){const h=heli,[mx,my]=ekranUSvijet(mis.x,mis.y),[tx,ty]=naTlo(mx,my);let d=(gp.da?72:34)*max(1,kam.z),l=gp.da?240:190,m=null,k=null;for(const e of B.n){if(!e.ziv)continue;const[x,y]=naEkranu(e.x,e.y,e.z+.35),q=hypot(x-mis.x,y-mis.y);if(q<d){d=q;m=e}if(q<l&&e.w!=='vojnici'&&hypot(e.x-h.x,e.y-h.y)<16){l=q;k=e}}B.meta=m;if(k!==B.lok&&k&&B.vodene>=1)pucanj('lovi');B.lok=k;B.tocka=m?[m.x,m.y,m.z+.3]:[tx,ty,tlo(tx,ty)]}
function ispali(v,iz,na,brz,ras,o){const d=jed([na[0]-iz[0]+0,na[1]-iz[1],na[2]-iz[2]]).map(a=>a+rnd(-ras,ras));const p={v,x:iz[0],y:iz[1],z:iz[2],vx:d[0]*brz,vy:d[1]*brz,vz:d[2]*brz,t:0,d:1.2,...o};B.m.push(p);return p}
function oruzje(dt){const h=heli;B.tTop-=dt;B.tRak-=dt;B.tVod=max(0,(B.tVod||0)-dt);if(h.st!=='let'&&h.st!=='slijeće')return;const R=okret(h.a,h.nos,h.bok),u=(x,y,z)=>{const p=primijeni(R,x,y,z);return[h.x+p[0],h.y+p[1],h.z+p[2]]},dx=B.tocka[0]-h.x,dy=B.tocka[1]-h.y,kut=abs(kutR(h.a,atan2(dy,dx))),blizu=hypot(dx,dy)<1.2;
 /* predvidi gdje će meta biti */
 const na=b=>{const e=B.meta;if(!e||!e.vx&&!e.vy)return B.tocka;const t=hypot(e.x-h.x,e.y-h.y)/b;return[e.x+e.vx*t,e.y+e.vy*t,e.z+.3]};
 if((gp.top||tipke.has('Mouse0'))&&B.tTop<=0&&(kut<1.5||blizu)){B.tTop=.085;if(B.top>=1){B.top--;B.puc++;const iz=u(...HELI.cijev);ispali('top',iz,na(34),34,.014,{nas:1,s:HELI.topS,d:.42});cest('vatra',...iz,{b:[255,226,140],d:.05,r0:.17,r1:.08,g:1});pucanj('top')}else{B.tTop=.45;pucanj('prazno');jednom('top','Top je prazan. Streljivo je u bazi i na paletama.',6)}}
 if((gp.rak||tipke.has('Mouse2'))&&B.tRak<=0&&(kut<.7||blizu)){B.tRak=.4;if(B.rakete>=1){B.rakete--;B.lans=-B.lans;const[lx,ly,lz]=HELI.lans,iz=u(lx,B.lans*ly,lz);ispali('raketa',iz,na(15),9,.018,{nas:1,s:HELI.rakS,r:1.35,ub:24,mb:20,d:1.5});pucanj('raketa')}else{B.tRak=.6;pucanj('prazno');jednom('rak','Nema više raketa.',6)}}
 /* strijelci na vratima sami biraju najbližeg protivnika na svojoj strani */
 if(HELI.str&&(B.tStr=(B.tStr||0)-dt)<=0){B.tStr=.13;let e=null,m=8.5;for(const q of B.n)if(q.ziv&&!(q.V.trup&&q.sef.stit<.5)){const d=hypot(q.x-h.x,q.y-h.y);if(d<m){m=d;e=q}}if(e){const s=-(e.x-h.x)*sin(h.a)+(e.y-h.y)*cos(h.a)>0?1:-1,iz=u(.95,s*.75,.44),t=m/30;ispali('top',iz,[e.x+(e.vx||0)*t,e.y+(e.vy||0)*t,e.z+.3],30,.03,{nas:1,s:HELI.str,d:.4});cest('vatra',...iz,{b:[255,226,140],d:.05,r0:.13,r1:.06,g:1});pucanj('mitraljez',3)}else B.tStr=.3}}
function vodena(){const h=heli;if(!B||h.st!=='let'||B.tVod>0)return;if(B.vodene<1){pucanj('prazno');jednom('vod','Nema više vođenih raketa.',5);return}if(!B.lok){reci('Nišan prinesi vozilu ili položaju za navođenje.',2);pucanj('prazno');return}B.vodene--;B.tVod=.9;B.lans=-B.lans;const R=okret(h.a,h.nos,h.bok),p=primijeni(R,.2,B.lans*HELI.lans[1],HELI.lans[2]);B.r.push({nas:1,x:h.x+p[0],y:h.y+p[1],z:h.z+p[2],a:h.a,vz:0,b:4,mb:14,ok:7,cilj:B.lok,t:0,d:4,s:HELI.vodS,r:1.2});pucanj('vodena')}
function pustiMamce(){const h=heli;if(!B||h.st!=='let')return;if(B.mamci<1){pucanj('prazno');jednom('mam','Nema više mamaca.',5);return}B.mamci--;pucanj('mamci');for(let i=0;i<6;i++){const a=h.a+PI+(i-2.5)*.42;B.f.push({x:h.x,y:h.y,z:h.z+.2,vx:h.vx*.4+cos(a)*5.6,vy:h.vy*.4+sin(a)*5.6,vz:rnd(.6,2),t:-i*.05,d:2.3})}for(const r of B.r)if(!r.nas&&r.cilj===h)r.cilj=B.f[B.f.length-1-floor(random()*6)]}
function jednom(k,t,p=1e9){if((B.rekao[k]??-1e9)+p>vrijeme)return;B.rekao[k]=vrijeme;reci(t,3)}

/* ---------- šteta ---------- */
function pogodi(e,s,top){if(!e.ziv)return;if(e.V.trup){sefSteta(e.sef,s*(top?.75:1));return}e.h-=s*(top?e.V.top:1);e.bl=.09;e.uoc=max(e.uoc,1);if(e.h>0)return;e.ziv=false;e.mt=0;B.uni++;B.bod+=e.V.bod;if(e.v==='vojnici'){for(let i=0;i<4;i++)cest('dim',e.x,e.y,e.z+.2,{b:[150,130,98],vx:rnd(-.6,.6),vy:rnd(-.6,.6),vz:rnd(.2,1),d:.5,r0:.1,r1:.3,al:.6});return}
 eksplozija(e.x,e.y,e.z+.2,e.w==='dzip'?1.5:2.2);if(e.sef)reci(e.V.ime+' je uništen.',2);else if(e.v==='radar'&&!B.n.some(q=>q.ziv&&q.v==='radar'))jednom('bezradara','Nema više radara. Raketni položaji sada vide samo izbliza.')}
function prskanje(x,y,z,s,r,nas){let tr=false;for(const e of B.n){if(!e.ziv||!nas)continue;const d=hypot(e.x-x,e.y-y)-e.V.r*.5;if(d<r&&!(e.V.trup&&tr)&&(tr=tr||!!e.V.trup,true))pogodi(e,s*clamp(1.15-max(0,d)/r,.25,1))}}
function stetaHeli(s){const h=heli;if(h.st==='pada'||h.mrtav||B.kraj)return;B.oklop-=s*B.T.steta;B.crv=min(1,B.crv+s*.035);B.trz=max(B.trz,2+s*.25);pucanj('udar');gpTrzaj(min(1,.25+s*.03),120);for(let i=0;i<3;i++)cest('iskra',h.x,h.y,h.z+.4,{vx:rnd(-3,3),vy:rnd(-3,3),vz:rnd(0,3),tz:9,d:.35,g:1});if(B.oklop<=0){B.oklop=0;padni()}else if(B.oklop<30)jednom('okl','Oklop je slab. Popravak je u bazi.',25)}
function padni(){const h=heli;if(h.st==='pada')return;h.st='pada';h.vz=min(h.vz,.5);B.smrt=0;h.vrt=random()<.5?-1:1;gpTrzaj(1,500);eksplozija(h.x,h.y,h.z,1)}
function pad(dt){const h=heli;B.smrt+=dt;if(!h.mrtav){h.va=lerp(h.va,h.vrt*7.5,1-exp(-dt*2));h.a+=h.va*dt;h.vz-=dt*3.6;h.vx*=exp(-dt*.7);h.vy*=exp(-dt*.7);h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;h.nos=lerp(h.nos,.35,dt*2);h.bok=lerp(h.bok,h.vrt*.4,dt*2);if(random()<dt*30)cest('dim',h.x,h.y,h.z+.5,{b:[40,38,36],vz:.8,d:1.3,r0:.2,r1:.6,al:.6});
  if(h.z<=tlo(h.x,h.y)+.1){h.mrtav=true;B.smrt=0;eksplozija(h.x,h.y,tlo(h.x,h.y),2.6);B.zivoti--;B.izg++;h.vx=h.vy=h.vz=0;h.ok=0;B.r=B.r.filter(r=>r.nas);zadaciPad()}return}
 if(B.smrt>2.5&&!B.kraj){if(B.zivoti<=0){B.kraj='poraz';B.razlog='Izgubljeni su svi helikopteri.';B.kt=9;return}const[x,y]=svijet.pad;Object.assign(h,{x,y,z:tlo(x,y),vx:0,vy:0,vz:0,va:0,a:-.9,nos:0,bok:0,ok:0,st:'tlo',mrtav:false});napuni();B.m=[];B.r=[];reci(B.zivoti===1?'Ovo je posljednji helikopter.':'Novi helikopter je spreman. Preostalo ih je '+B.zivoti+'.',3.5)}}

/* ---------- protivnici ---------- */
function naPut(e,dt,brz){const p=e.put,t=p.c.t,z=p.c.z,br=brz??(e.stoj?0:e.v==='tenk'?(e.juri?1.5:.9):e.juri?3.2:e.V?.brz||2.3);p.i+=p.s*br*dt*2;if(p.i>p.b){p.i=p.b;p.s=-1}if(p.i<p.a){p.i=p.a;p.s=1}const i=clamp(floor(p.i),0,t.length-2),f=p.i-i,A=t[i],C=t[i+1],s=atan2((C[1]-A[1])*p.s,(C[0]-A[0])*p.s),o=.17;e.x=lerp(A[0],C[0],f)-sin(s)*o;e.y=lerp(A[1],C[1],f)+cos(s)*o;e.z=tlo(e.x,e.y);if(!dt)e.a=s;e.a+=kutR(e.a,s)*min(1,dt*4);e.vx=cos(s)*br;e.vy=sin(s)*br}
function raketaNa(p,k,ok){const h=heli;B.r.push({...p,a:k,vz:2.5,b:3,mb:9.4,ok:ok*(.8+.2*B.T.cilj),cilj:h,t:0,d:6.5,s:30,r:.9});pucanj('vodena',hypot(p.x-h.x,p.y-h.y));jednom('mamci','Raketa prema tebi. Pusti mamce tipkom '+tipka('Q')+'.',40)}
function protivnici(dt){const h=heli,zivH=h.st!=='pada'&&!h.mrtav&&h.st!=='tlo'&&h.z-tlo(h.x,h.y)>.5,T=B.T,radar=B.n.some(e=>e.ziv&&e.v==='radar');let prijeti=0;
 for(const e of B.n){e.bl=max(0,e.bl-dt);if(!e.ziv){e.mt+=dt;if(e.v!=='vojnici'&&random()<dt*(e.mt<14?9:2.2))cest('dim',e.x+rnd(-.2,.2),e.y+rnd(-.2,.2),e.z+.4,{b:[42,40,38],vx:.35,vy:-.1,vz:rnd(.9,1.5),d:rnd(1.4,2.4),r0:.16,r1:.62,al:.5});if(e.mt<6&&e.v!=='vojnici'&&random()<dt*9)cest('vatra',e.x+rnd(-.25,.25),e.y+rnd(-.25,.25),e.z+.3,{b:[255,130,40],vz:1,d:.4,r0:.18,r1:.05});continue}
  if(e.V.trup)continue;const V=e.V,dom=e.w==='raketni'&&(radar||e.sef)?V.dR:V.d;let M=zivH?h:null,dm=M?hypot(h.x-e.x,h.y-e.y):1e9;if(e.w!=='raketni')for(const f of B.pr)if(f.ziv){const q=hypot(f.x-e.x,f.y-e.y)*(f.v==='zgrada'?1:1.1);if(q<dm){dm=q;M=f}}const dx=M?M.x-e.x:0,dy=M?M.y-e.y:0,d=M?hypot(dx,dy):99,vidi=!!M&&d<dom*(M===h?HELI.vid:1);e.stoj=vidi&&(e.v==='tenk'||e.juri&&d<V.d*.75);if(d<12&&M===h)prijeti=max(prijeti,e.v==='vojnici'?.35:.75);
  if(e.sef);else if(e.put)naPut(e,dt);else if(e.v==='vojnici'){const r=hypot(e.cx-e.x,e.cy-e.y);if(r>.1&&!(vidi&&e.raf)){const b=vidi?1.5:.7;e.a+=kutR(e.a,atan2(e.cy-e.y,e.cx-e.x))*min(1,dt*8);e.x+=(e.cx-e.x)/r*b*dt;e.y+=(e.cy-e.y)/r*b*dt;e.z=tlo(e.x,e.y);e.hod+=b*dt*3.2}else if(random()<dt*(vidi?1.2:.35)){const a=rnd(0,6.3),q=rnd(.4,1.7);e.cx=e.x0+cos(a)*q;e.cy=e.y0+sin(a)*q}}
  if(!V.n){e.k+=dt*1.5;continue}
  e.uoc=vidi?e.uoc+dt:max(0,e.uoc-dt*.4);
  if(!vidi){if(V.kup)e.k+=kutR(e.k,e.a+sin(vrijeme*.4+e.x)*.8)*min(1,dt);e.raf=0;e.tp=max(e.tp,.7);continue}
  const mz=M===h?h.z+.4:M.z+.4,c=atan2(dy,dx),raz=kutR(e.k,c);e.k+=clamp(raz,-dt*2.4,dt*2.4);if(e.v==='vojnici'&&e.raf)e.a=c;
  e.tp-=dt;e.rt-=dt;if(e.tp<=0&&abs(raz)<.3&&e.uoc>.6){e.raf=V.n;e.tp=V.t*T.tempo*rnd(.85,1.25);e.rt=0;
   if(e.w==='raketni'){e.raf=0;if(B.r.filter(r=>!r.nas).length>=2){e.tp=1.5;continue}raketaNa({x:e.x+cos(e.k)*.5,y:e.y+sin(e.k)*.5,z:e.z+1.2},e.k,1.75);continue}}
  if(e.raf>0&&e.rt<=0){e.raf--;e.rt=e.v==='rTop'?.5:e.w==='pz'?.13:.12;const t=d/V.v*T.cilj,vis=e.sef?.5:e.w==='vojnici'?.4:e.w==='pz'?.95:.75,dl=V.dl||(e.w==='tenk'?1.35:e.w==='pz'?.9:.3),iz=[e.x+cos(c)*dl,e.y+sin(c)*dl,e.z+vis],na=[M.x+M.vx*t,M.y+M.vy*t,mz+(M.vz||0)*t*.5];ispali(e.w,iz,na,V.v,.035+.05*(1-T.cilj),{s:V.s,d:dom/V.v*1.35});cest('vatra',...iz,{b:[255,200,110],d:.07,r0:e.w==='tenk'?.5:.18,r1:.06});pucanj(e.w==='tenk'?'tenk':e.w==='pz'?'flak':'mitraljez',hypot(e.x-h.x,e.y-h.y))}}
 B.nap=prijeti}

/* ---------- projektili ---------- */
function projektili(dt){const h=heli,H=[h.x,h.y,h.z+.42],ranj=h.st!=='pada'&&!h.mrtav;
 for(let i=B.m.length-1;i>=0;i--){const p=B.m[i],a=[p.x,p.y,p.z];p.t+=dt;if(p.ub){const v=hypot(p.vx,p.vy,p.vz),k=min(p.mb,v+p.ub*dt)/v;p.vx*=k;p.vy*=k;p.vz*=k;if(random()<dt*55)cest('dim',p.x,p.y,p.z,{b:[206,204,198],d:rnd(.35,.7),r0:.06,r1:.2,al:.55})}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const b=[p.x,p.y,p.z];let gotov=p.t>p.d;
  if(p.nas){for(const e of B.n)if(e.ziv&&odOds([e.x,e.y,e.z+.35],a,b)<e.V.r*.72){gotov=true;if(p.r){eksplozija(p.x,p.y,e.z+.2,.9);prskanje(e.x,e.y,e.z,p.s,p.r,1)}else{B.pog++;pogodi(e,p.s,1);cest('iskra',p.x,p.y,p.z,{vx:rnd(-2,2),vy:rnd(-2,2),vz:rnd(1,3),tz:9,d:.25});if(e.v!=='vojnici')pucanj('zvek',4)}break}
   const z=tlo(p.x,p.y);if(!gotov&&p.z<=z+.02){gotov=true;if(p.r){eksplozija(p.x,p.y,z,.9);prskanje(p.x,p.y,z,p.s,p.r,1)}else{prasina(p.x,p.y,z);for(const e of B.n)if(e.ziv&&e.v==='vojnici'&&hypot(e.x-p.x,e.y-p.y)<.5)pogodi(e,p.s*.7,1)}}else if(gotov&&p.r)eksplozija(p.x,p.y,p.z,.8)}
  else if(B.pr.some(f=>{if(!f.ziv||odOds([f.x,f.y,f.z+.4],a,b)>f.r)return false;f.h-=p.s*B.T.steta*.8;cest('iskra',p.x,p.y,p.z,{vx:rnd(-2,2),vy:rnd(-2,2),vz:rnd(1,3),tz:9,d:.3});return true}))gotov=true;
  else if(ranj&&odOds(H,a,b)<HELI.tijelo){gotov=true;stetaHeli(p.s);if(p.v==='tenk')eksplozija(p.x,p.y,p.z,.6)}
  if(gotov)B.m.splice(i,1)}
 /* navođene rakete */
 let prema=null;for(let i=B.r.length-1;i>=0;i--){const r=B.r[i];if(!r)continue;const c=r.cilj;r.t+=dt;r.b=min(r.mb,r.b+dt*11);const cz=c===h?h.z+.4:c.V?c.z+.3:c.z;let d=9;
  if(c&&(c.V?c.ziv:c===h?ranj:c.t<c.d)){const dx=c.x-r.x,dy=c.y-r.y;d=hypot(dx,dy,cz-r.z);if(r.t>.25)r.a+=clamp(kutR(r.a,atan2(dy,dx)),-r.ok*dt,r.ok*dt);const t=max(.15,hypot(dx,dy)/r.b);r.vz+=((cz-r.z)/t-r.vz)*min(1,dt*5)}else r.cilj={x:r.x+cos(r.a)*30,y:r.y+sin(r.a)*30,z:0,t:0,d:9};
  r.x+=cos(r.a)*r.b*dt;r.y+=sin(r.a)*r.b*dt;r.z+=clamp(r.vz,-9,7)*dt;if(random()<dt*70)cest('dim',r.x-cos(r.a)*.3,r.y-sin(r.a)*.3,r.z,{b:[226,224,218],d:rnd(.7,1.3),r0:.08,r1:.3,al:.6});
  const z=tlo(r.x,r.y);if(d<.65||r.z<z+.02||r.t>r.d){eksplozija(r.x,r.y,r.z,1.1);if(r.nas)prskanje(r.x,r.y,r.z,r.s,r.r,1);else if(ranj&&hypot(r.x-h.x,r.y-h.y,r.z-h.z-.4)<(r.cilj===h?1.05:.5))stetaHeli(r.s);const k=B.r.indexOf(r);k>=0&&B.r.splice(k,1);continue}
  if(!r.nas&&r.cilj===h){const k=hypot(r.x-h.x,r.y-h.y);if(!prema||k<prema.k)prema={r,k}}}
 B.prema=prema;if(prema&&(B.uzb-=dt)<=0){pucanj('uzbuna');B.uzb=clamp(prema.k*.09,.28,.9)}
 for(let i=B.f.length-1;i>=0;i--){const f=B.f[i];f.t+=dt;if(f.t<0)continue;f.vz-=dt*2.6;f.vx*=exp(-dt*.9);f.vy*=exp(-dt*.9);f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(random()<dt*40)cest('dim',f.x,f.y,f.z,{b:[230,228,222],d:.9,r0:.05,r1:.22,al:.45});if(f.t>f.d||f.z<tlo(f.x,f.y))B.f.splice(i,1)}
 for(let i=B.e.length-1;i>=0;i--){const c=B.e[i];c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;if(c.tz){c.vz-=c.tz*dt;const z=tlo(c.x,c.y);if(c.z<z){c.z=z;c.vz*=-.3;c.vx*=.5;c.vy*=.5}}else{const k=exp(-dt*1.6);c.vx*=k;c.vy*=k;c.vz*=k}if(c.t>c.d)B.e.splice(i,1)}}

/* ---------- zalihe i baza ---------- */
const PUNI={G:['gorivo','Gorivo',b=>b.gorivo=min(HELI.gorivo,b.gorivo+HELI.gorivo*.5)],S:['streljivo','Streljivo',b=>{b.top=min(HELI.top,b.top+ceil(HELI.top*.5));b.rakete=min(HELI.rakete,b.rakete+ceil(HELI.rakete*.5));b.vodene=min(HELI.vodene,b.vodene+ceil(HELI.vodene*.5));b.mamci=min(HELI.mamci,b.mamci+ceil(HELI.mamci*.5))}],O:['oklop','Popravak',b=>b.oklop=min(HELI.oklop,b.oklop+HELI.oklop*.4)]};
function opskrba(dt){const h=heli,leti=h.st==='let'||h.st==='slijeće',v=hypot(h.vx,h.vy);B.vitlo=null;
 if(leti){B.gorivo-=dt*.56*HELI.trosi*B.T.gorivo*(.8+.35*v/8.7);if(B.gorivo<=0){B.gorivo=0;reci('Nestalo je goriva.');padni();return}if(B.gorivo<25&&(B.gUp-=dt)<=0){B.gUp=2.6;pucanj('gorivo');jednom('gor','Malo goriva. Potraži crvene bačve ili sleti u bazu.',30)}
  for(const z of B.zal){if(z.ok){z.t+=dt;continue}const d=hypot(z.x-h.x,z.y-h.y);if(d<1.5+HELI.doh&&h.st==='let'){if(v<3.4){B.vitlo=z;z.u+=dt/.85*HELI.vitlo;if(z.u>=1){z.ok=true;z.t=0;PUNI[z.v][2](B);pucanj('uzmi');reci(PUNI[z.v][1]+' je u helikopteru.',2);B.vitlo=null}}else jednom('vit','Uspori iznad palete da je vitlo podigne.',20)}else z.u=max(0,z.u-dt*2)}}
 else for(const z of B.zal)if(z.ok)z.t+=dt;
 B.puni=false;if(h.st==='tlo'&&!h.mrtav&&uBazi()){const s=HELI,p=(k,b)=>{if(B[k]<s[k]){B.puni=true;B[k]=min(s[k],B[k]+b*s[k]*dt)}};p('gorivo',.26);p('oklop',.16);p('top',.275);p('rakete',.25);p('vodene',.27);p('mamci',.3);if(B.puni)B.puno=false;else if(!B.puno){B.puno=true;if(B.t>5&&!B.sve){pucanj('uzmi');reci('Helikopter je pun i popravljen.',2.2)}}}}
const uBazi=()=>hypot(heli.x-svijet.pad[0],heli.y-svijet.pad[1])<3.4;

function borbaKorak(dt){B.t+=dt;B.trz*=exp(-dt*5);B.crv=max(0,B.crv-dt*1.3);if(!heli.mrtav)naciljaj();oruzje(dt);if(!B.kraj||B.kraj==='poraz')protivnici(dt);sefKorak(dt);zoneKorak(dt);bombe(dt);vatre(dt);projektili(dt);zadaciKorak(dt);if(heli.st==='pada')pad(dt);else opskrba(dt);napetost=B.kraj?0:B.prema?1:max(B.nap,B.crv,B.sef&&!B.sef.mrt?.8:0);
 /* izvještaj dolazi po vremenu igre, pa ga pauza ne može preskočiti */if(B.kraj&&!B.izv&&stanje==='let'&&(B.kt=(B.kt||0)+dt)>1.5){B.izv=true;krajBorbe(B.kraj==='pobjeda')}}

/* ---------- crtanje ---------- */
function tragovi(){for(const t of B.trag){const e=ek(t.x,t.y,tlo(t.x,t.y)),r=t.r*45;X.globalAlpha=.62;X.drawImage(meko(28,25,22),e[0]-r,e[1]-r/2,r*2,r)}X.globalAlpha=1}
const OLUP=new Map();function olupina(s){let c=OLUP.get(s);if(!c){c=platno(s.c.width,s.c.height);const g=c.getContext('2d');g.filter='brightness(.26) saturate(.5)';g.drawImage(s.c,0,0);OLUP.set(s,c)}return c}
/* pokretni predmeti za uvrštavanje među kuće i drveće, po dubini */
function pokretni(x0,x1,y0,y1){const o=[],vid=(x,y,z)=>{const e=ek(x,y,z);return e[0]>x0-90&&e[0]<x1+90&&e[1]>y0-90&&e[1]<y1+90};
 const sj=sjn;
 zadaciPokretni(o,vid);sefPokretni(o,vid);
 for(const e of B.n){if(e.sef||!vid(e.x,e.y,e.z))continue;const t=ek(e.x,e.y,e.z);if(e.v==='vojnici'){if(!e.ziv)continue;const q=sprite('vojnik',e.a,floor(e.hod)%2);o.push({x:e.x,y:e.y,sjena:()=>sj(q,t),crtaj:()=>slk(q,t)});continue}
  const[b,k]=DIJ[e.v],q=sprite(b,e.v==='pz'||e.v==='depo'?0:e.a);if(!e.ziv&&e.V.voda){if(e.mt>2.5)continue;t[1]+=e.mt*9}if(!e.ziv){o.push({x:e.x,y:e.y,sjena:()=>sj(q,t),crtaj:()=>slk(q,t,olupina(q))});continue}const w=sprite(k,e.k);o.push({x:e.x,y:e.y,sjena:()=>{sj(q,t);sj(w,t)},crtaj:()=>{slk(q,t);slk(w,t);if(e.bl>0){X.globalCompositeOperation='lighter';X.globalAlpha=.4;slk(q,t);slk(w,t);X.globalAlpha=1;X.globalCompositeOperation='source-over'}}})}
 for(const z of B.zal){if(z.ok&&z.t>.6||!vid(z.x,z.y,z.z))continue;const q=slika({v:'zaliha'+z.v,s:0,a:.5,k:'zal'+z.v}),p=z.ok?1:z.u*.8,zz=z.z+p*max(0,heli.z-z.z-.5),t=ek(lerp(z.x,heli.x,p),lerp(z.y,heli.y,p),zz);o.push({x:z.x,y:z.y,sjena:()=>sj(q,ek(z.x,z.y,z.z)),crtaj:()=>{if(z.ok)X.globalAlpha=max(0,1-z.t/.3);if(z.u>0){const h=ek(heli.x,heli.y,heli.z+.1);X.strokeStyle='#20272a';X.lineWidth=1.6;X.beginPath();X.moveTo(...h);X.lineTo(t[0],t[1]-24);X.stroke()}slk(q,t);X.globalAlpha=1}})}
 return o}
function crtajCestice(g){const sv=[];for(const c of B.e){if(!!c.g!==g)continue;if(c.v!=='dim'){sv.push(c);continue}const t=c.t/c.d,e=ek(c.x,c.y,c.z),r=lerp(c.r0,c.r1,sqrt(t))*45;if(c.od&&c.t<c.od)continue;X.globalAlpha=c.al*(1-t);X.drawImage(meko(...c.b),e[0]-r,e[1]-r,r*2,r*2)}
 X.globalCompositeOperation='lighter';for(const c of sv){const t=c.t/c.d,e=ek(c.x,c.y,c.z);if(c.v==='iskra'){X.globalAlpha=1-t;X.strokeStyle='#ffc070';X.lineWidth=1.8;const b=ek(c.x-c.vx*.035,c.y-c.vy*.035,c.z-c.vz*.035);X.beginPath();X.moveTo(...e);X.lineTo(...b);X.stroke()}else{const r=lerp(c.r0,c.r1,t)*52;X.globalAlpha=c.al*(1-t*t);X.drawImage(meko(...c.b),e[0]-r,e[1]-r,r*2,r*2)}}X.globalAlpha=1;X.globalCompositeOperation='source-over'}
function crtajProjektile(){const crta=(p,l,c,w)=>{const a=ek(p.x,p.y,p.z),b=ek(p.x-p.vx*l,p.y-p.vy*l,p.z-p.vz*l);X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(...b);X.lineTo(...a);X.stroke()};X.lineCap='round';
 for(const p of B.m){if(p.v==='raketa'){crta(p,.34/hypot(p.vx,p.vy,p.vz),'#e9e4d4',3.6);X.globalCompositeOperation='lighter';const e=ek(p.x-p.vx*.02,p.y-p.vy*.02,p.z-p.vz*.02);X.drawImage(meko(255,170,70),e[0]-11,e[1]-11,22,22);X.globalCompositeOperation='source-over'}
  else if(p.nas)crta(p,.022,'rgba(255,238,160,.95)',2.4);else{const T=p.v==='tenk';crta(p,T?.06:.05,'rgba(255,70,30,.45)',T?9:6.5);crta(p,T?.05:.035,'#ffe0b0',T?4.5:2.8)}}
 for(const r of B.r){const v=clamp(r.vz,-9,7)/max(3,r.b),d=.55,a=ek(r.x,r.y,r.z),b=ek(r.x-cos(r.a)*d,r.y-sin(r.a)*d,r.z-v*d);X.strokeStyle=r.nas?'#f2eee0':'#fff';X.lineWidth=5;X.beginPath();X.moveTo(...b);X.lineTo(...a);X.stroke();if(!r.nas){const k=ek(r.x-cos(r.a)*.15,r.y-sin(r.a)*.15,r.z-v*.15);X.strokeStyle='#d8321c';X.beginPath();X.moveTo(...k);X.lineTo(...a);X.stroke()}X.globalCompositeOperation='lighter';X.drawImage(meko(255,160,60),b[0]-19,b[1]-19,38,38);X.globalCompositeOperation='source-over'}
 X.globalCompositeOperation='lighter';for(const f of B.f)if(f.t>0){const e=ek(f.x,f.y,f.z),r=(1-f.t/f.d*.6)*(24+random()*9);X.drawImage(meko(255,214,150),e[0]-r,e[1]-r,r*2,r*2);X.drawImage(meko(255,255,255),e[0]-r*.3,e[1]-r*.3,r*.6,r*.6)}X.globalCompositeOperation='source-over';X.lineCap='butt'}
/* život oštećenih meta, oznake zaliha, nišan navođenja */
function oznakeBorbe(){zadaciOznake();for(const e of B.n)if(e.ziv&&jeCilj(e)){const[a,b]=ek(e.x,e.y,e.z+(e.sef?1.1:1.75)),y=b+sin(vrijeme*2.4+e.x)*2.5;X.fillStyle='#ff4a30';X.strokeStyle='rgba(20,24,26,.85)';X.lineWidth=2.5;X.beginPath();X.moveTo(a,y+8);X.lineTo(a-9,y-6);X.lineTo(a+9,y-6);X.closePath();X.stroke();X.fill()}
 for(const e of B.n)if(e.ziv&&e.h<e.mh&&e.v!=='vojnici'&&!e.V.trup){const[a,b]=ek(e.x,e.y,e.z+1.35),w=46;X.fillStyle='rgba(12,20,24,.75)';X.fillRect(a-w/2-1.5,b-1.5,w+3,7);X.fillStyle=e.h>e.mh*.4?'#f3f1e6':'#ff6a45';X.fillRect(a-w/2,b,w*e.h/e.mh,4)}
 for(const z of B.zal)if(!z.ok&&!z.u){const[a,b]=ek(z.x,z.y,z.z+1.25),y=b+sin(vrijeme*2.4+z.x)*3;ikona(z.v,a,y,11)}}
function ikona(v,x,y,r){X.fillStyle='rgba(12,20,24,.8)';X.beginPath();X.arc(x,y,r+2,0,7);X.fill();X.fillStyle={G:'#ff7a50',S:'#ffc53d',O:'#5fe08f'}[v];X.beginPath();
 if(v==='G'){X.moveTo(x,y-r*.72);X.bezierCurveTo(x+r*.95,y+r*.25,x+r*.45,y+r*.72,x,y+r*.72);X.bezierCurveTo(x-r*.45,y+r*.72,x-r*.95,y+r*.25,x,y-r*.72)}else if(v==='S')for(const k of[-.44,0,.44]){X.rect(x+r*k-r*.14,y-r*.2,r*.28,r*.75);X.moveTo(x+r*k+r*.14,y-r*.3);X.arc(x+r*k,y-r*.3,r*.14,0,PI,true)}else{X.rect(x-r*.17,y-r*.62,r*.34,r*1.24);X.rect(x-r*.62,y-r*.17,r*1.24,r*.34)}X.fill()}
function traka(t,x,y,v,m,c){const w=168;tekst(t,x,y+4,18,'#cfd6cf');X.fillStyle='rgba(12,20,24,.72)';X.fillRect(x+62,y-10,w,15);X.fillStyle=v<m*.25&&vrijeme%.6<.3?'#fff':c;X.fillRect(x+64,y-8,(w-4)*clamp(v/m,0,1),11)}
function suceljeBorbe(){const h=heli;if(B.crv>0){const g=X.createRadialGradient(W/2,Hh/2,Hh*.42,W/2,Hh/2,Hh*.95);g.addColorStop(0,'rgba(200,30,10,0)');g.addColorStop(1,'rgba(200,30,10,'+.55*B.crv+')');X.fillStyle=g;X.fillRect(0,0,W,Hh)}
 traka('Oklop',28,Hh-122,B.oklop,HELI.oklop,B.oklop<30?'#ff5a3c':'#5fe08f');traka('Gorivo',28,Hh-96,B.gorivo,HELI.gorivo,B.gorivo<25?'#ff5a3c':'#ffb04a');
 [['Top',tipka('top'),'top'],['Rakete',tipka('rak'),'rakete'],['Vođene',tipka('vod'),'vodene'],['Mamci',tipka('mam'),'mamci']].forEach(([t,g,k],i)=>{const x=322+i*96,n=floor(B[k]+.001);tekst(n,x,Hh-64,34,n?(n<=HELI[k]*.2?'#ffb04a':'#f3f1e6'):'#ff6a45','center',700);tekst(t,x,Hh-42,19,'#f3f1e6','center');tekst(g,x,Hh-22,15,'#b9c4c0','center',500)});
 sefTraka();
 if(B.puni)tekst('Punjenje i popravak',W/2,Hh*.72,26,'#5fe08f','center');
 if(B.prema&&!h.mrtav){const r=B.prema.r,[x,y]=naEkranu(h.x,h.y,h.z+.4),[a,b]=naEkranu(r.x,r.y,r.z),k=atan2(b-y,a-x);if(vrijeme%.3<.2)tekst('Raketa!',x,y-96*kam.z,30,'#ff5a3c','center',800);X.save();X.translate(x+cos(k)*92*kam.z,y+sin(k)*74*kam.z);X.rotate(k);X.fillStyle='#ff5a3c';X.strokeStyle='#1b2529';X.lineWidth=3;X.beginPath();X.moveTo(15,0);X.lineTo(-8,10);X.lineTo(-3,0);X.lineTo(-8,-10);X.closePath();X.stroke();X.fill();X.restore()}
 if(B.lok&&B.vodene>=1&&!h.mrtav&&h.st==='let'){const[x,y]=naEkranu(B.lok.x,B.lok.y,B.lok.z+.4),r=34*kam.z;for(const[w,c]of[[4.5,'rgba(12,20,24,.6)'],[2,'#ff7a50']]){X.lineWidth=w;X.strokeStyle=c;X.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){X.moveTo(x+a*r,y+b*r*.5);X.lineTo(x+a*r,y+b*r);X.lineTo(x+a*r*.5,y+b*r)}X.stroke()}}}
