'use strict';
/* Prebačaj: zadaci u kampanji (silos, bunker, kamion, trajekt) i posebni potezi šefova. Učitava se iza igra.js */

/* ---------- zadaci ---------- */
// objekt je jedinica bez vlastitog poteza (t.obj); v: vrsta, e: čiji je, s: veličina
const OBJEKTI={silos:{n:'Silos',e:0,s:1.7},trajekt:{n:'Trajekt',e:0,s:1.7},kamion:{n:'Kamion',e:0,s:1.15},bunker:{n:'Bunker',e:1,s:1.2}};
const zadatak=P=>P.cfg.cilj?.v,borci=(P,e)=>ziviE(P,e).filter(t=>!t.obj);
const KAM_CILJ=W-230,KAM_PUT=230,POJACANJA=3;
function noviTenk(P,e,ime,x,y,o={}){const t={e,pj:0,ime,x,y,vx:0,vy:0,zrak:false,hp:100,max:100,sm:x<W/2?1:-1,el:40,nag:0,gorivo:P.ekipe[e].gor,stit:0,ziv:true,umire:0,s:1,snaga:0,...o};P.tenkovi.push(t);return t}
function postaviObjekt(P,r){const c=P.cfg.cilj;if(!c)return;const o=OBJEKTI[c.v],uk=P.tenkovi.length;let x,y;
 if(c.v=='silos')[x,y]=smjesti(P,190+(W-380)/uk,r);
 else if(c.v=='kamion')[x,y]=smjesti(P,165,r);
 else if(c.v=='trajekt'){let naj=-1e9;for(let X=200;X<W*.5;X+=10){if(P.tenkovi.some(t=>Math.abs(t.x-X)<112))continue;let s=0;for(let d=-60;d<=60;d+=10)s+=Math.min(60,tlo(P,X+d,0)-P.voda);if(s>naj){naj=s;x=X}}x??=W*.3|0;y=P.voda+4;for(let X=x-90;X<=x+90;X++){const v=Math.abs(X-x)<=64?P.voda+16:P.voda+16-(Math.abs(X-x)-64)*5;for(let Y=0;Y<v;Y++)P.T[Y*W+X]=P.S[Y*W+X]=0}} // uvala, iskopana koliko treba
 else{ // bunker: komora 115 ispod najvišeg brda na njihovoj strani
  let naj=1e9;for(let X=W*.56|0;X<W-230;X+=10){let q=0;for(let d=-60;d<=60;d+=20)q=Math.max(q,povrsina(P,X+d));if(q<naj&&P.tenkovi.every(t=>Math.abs(t.x-X)>75)){naj=q;x=X}}
  x??=W*.75|0;y=Math.min(povrsina(P,x)+118,H-75);for(let i=-80;i<=80;i++){const g=povrsina(P,x+i);for(let Y=g;Y<y+45&&Y<H;Y++)P.T[Y*W+x+i]=1}
  for(let i=-36;i<=36;i++)for(let Y=Math.round(y-20-26*Math.sqrt(1-(i/37)**2));Y<y;Y++){P.T[Y*W+x+i]=0;P.S[Y*W+x+i]=1}}
 P.objekt=noviTenk(P,o.e,o.n,x,y,{obj:c.v,hp:c.hp,max:c.hp,s:o.s,plovi:c.v=='trajekt',el:0,sm:1});P.poj=0}
// null dok bitka traje; inače pobjednik, uz P.razlog za završni zaslon
function ishod(P){const a=borci(P,0).length,b=borci(P,1).length,v=zadatak(P),o=P.objekt,k=(p,t)=>{P.razlog=t;return p};
 if(!v)return a&&b?null:a?0:b?1:-1;
 if(v=='bunker')return!a?k(1,o.ziv?'Bunker je ostao čitav.':'Bunker je pao, ali nitko naš nije ostao.'):!o.ziv?k(0,'Bunker je uništen.'):null;
 if(!o.ziv)return k(1,`${o.ime} je izgubljen.`);if(P.stigao)return k(0,'Kamion je stigao na cilj.');if(!a)return k(1,'Nitko nije ostao u obrani.');if(!b)return k(0,`${o.ime} je siguran.`);
 return P.cfg.cilj.krugova&&P.potezi>=P.cfg.cilj.krugova*2?k(0,`${o.ime} je obranjen.`):null}
// pojačanje iz bunkera: svaki četvrti krug, ili odmah kad ostane bez tenkova
function pojacanje(P){if(P.poj>=POJACANJA)return;const b=P.objekt,n=borci(P,1).length;if(n&&(P.krug%4||n>3))return;
 const t={x:0,y:0,s:1};for(let i=0;i<60;i++){const m=mjestoTele(P,t,{x:b.x+(Math.random()-.5)*(300+i*20),y:0});if(!m)continue;P.poj++;noviTenk(P,1,['Kata','Mijo','Roko'][P.poj-1],m.x,m.y,{nag:m.nag,sm:-1,hp:P.cfg.ekipe[1].hp||100,max:P.cfg.ekipe[1].hp||100});P.ev.push({t:'tele',x:b.x,y:b.y,nx:m.x,ny:m.y},{t:'pojacanje'});return}}
// kamion vozi nakon svakog poteza crvenih; kad zapne, vozač si prokopa put
function korakKonvoj(P){const o=P.objekt,k=P.konvoj;k.n++;P.kamVozi=false;const kraj=()=>{P.konvoj=null;P.faza='let';P.t=0};
 if(!o.ziv||o.umire||k.n>700||k.put<=0)return kraj();if(o.zrak)return;if(o.x>=KAM_CILJ){P.stigao=1;return kraj()}
 if(k.kopa>0){k.kopa--;return}o.gorivo=9;if(vozi(P,o,1)){k.put-=1.3;P.kamVozi=true}else{k.put-=26;k.kopa=18;kopaj(P,o.x+18,o.y-25,24,1)}}

/* ---------- šefovi ---------- */
const SEFOVI={Kombajn:{n:'Košnja',o:'Juri naprijed i gazi sve pred sobom.',v:'juris',put:300,d:24,odb:2.4},
 Bager:{n:'Rov',o:'Iskopa duboku rupu ispod tvog tenka.',v:'rov',domet:750,d:14},
 Ralica:{n:'Čišćenje',o:'Zaleti se i tenkove odgurne daleko.',v:'juris',put:380,d:12,odb:5.5},
 Deva:{n:'Skok',o:'Skoči na tvoj tenk i potrese tlo.',v:'skok',domet:800,d:32},
 Krstarica:{n:'Plotun',o:'Ispali pet granata zaredom.',v:'plotun'}};
// vožnja jurišem na probnoj kopiji: koliko naših bi pogodio
function probaJuris(P,t,dir,put){const k={...t,zrak:false},vid=new Set;let p=0;while(p<put){k.gorivo=9;const y=k.y;if(!vozi(P,k,dir))break;const g=podloga(P,k,k.x,k.y);if(!g||g.y>y+34||g.y>P.voda-22)break;k.y=g.y;k.nag=g.nag;p+=1.3;for(const q of borci(P,1-t.e))if(dodir(k,q))vid.add(q)}return{n:vid.size,p}}
const dodir=(t,q)=>Math.abs(q.x-t.x)<17*(t.s+q.s)&&Math.abs(q.y-t.y)<40;
// vraća true ako je poseban potez krenuo; prvi potez šefa uvijek je običan hitac
function sefKreni(P,t){const o=SEFOVI[t.sef];if(!o||t.brP<2)return false;const cilj=borci(P,1-t.e).sort((a,b)=>Math.abs(a.x-t.x)-Math.abs(b.x-t.x)),s={v:o.v,o,t,n:0};
 if(o.v=='juris'){const[d,l]=[1,-1].map(d=>probaJuris(P,t,d,o.put));if(!d.n&&!l.n)return false;const b=d.n>l.n||d.n==l.n&&d.p<l.p?[1,d]:[-1,l];Object.assign(s,{dir:b[0],put:Math.min(o.put,b[1].p),bio:new Set})}
 else if(o.v=='rov'){const q=cilj.find(q=>Math.abs(q.x-t.x)<o.domet&&Math.abs(q.x-t.x)>110);if(!q)return false;s.x=q.x;s.y=q.y}
 else if(o.v=='skok'){const vy=-8.5;for(const q of cilj){const dx=q.x-t.x,k=vy*vy+2*G*(q.y-t.y);if(Math.abs(dx)>o.domet||k<0)continue;const T=(-vy+Math.sqrt(k))/G;s.vy=vy;s.vx=dx*.005/(1-.995**T);break}if(s.vx==null)return false}
 else{const e=P.ekipe[t.e],z=e.zal;e.zal=z.map((_,i)=>i?0:99);const b=najbolji(P,{...t,_:t},false);e.zal=z;if(b.sm==null||b.s<4)return false;Object.assign(s,{b,k:5});t.sm=b.sm}
 P.sef=s;P.faza='let';P.t=0;P.puni=false;P.ev.push({t:'sef',tk:t,n:o.n});return true}
function korakSef(P){const s=P.sef,{t,o}=s;s.n++;if(!t.ziv||t.umire||s.n>900){P.sef=null;return}if(s.n<50)return;
 if(s.v=='juris'){for(let i=0;i<3;i++){if(t.zrak)break;t.gorivo=9;if(s.put<=0||!vozi(P,t,s.dir)){P.sef=null;return}s.put-=1.3;P.vozi=true;const g=podloga(P,t,t.x,t.y);if(g&&g.y<=t.y+9){t.y=g.y;t.nag=g.nag}
   for(const b of P.bacve)if(Math.abs(b.x-t.x)<26&&Math.abs(b.y-t.y)<30)zapali(b);
   for(const q of P.tenkovi)if(q.ziv&&q.e!=t.e&&!s.bio.has(q)&&dodir(t,q)){s.bio.add(q);rani(P,q,o.d);if(!q.obj){q.vx=s.dir*o.odb;q.vy=-2.8;q.zrak=true}P.ev.push({t:'sudar',x:(q.x+t.x)/2,y:q.y-12})}}}
 else if(s.v=='rov'){if(s.n<90)return;kopaj(P,s.x,s.y+30,58);P.ev.push({t:'potres',x:s.x,y:s.y});for(const q of P.tenkovi)if(q.ziv&&q.e!=t.e&&Math.abs(q.x-s.x)<50&&Math.abs(q.y-s.y)<50)rani(P,q,o.d);P.sef=null}
 else if(s.v=='skok'){if(!s.let){s.let=s.n;t.vx=s.vx;t.vy=s.vy;t.zrak=true;t.sm=Math.sign(s.vx)||1;return}if(t.zrak)return;
  P.ev.push({t:'potres',x:t.x,y:t.y},{t:'sudar',x:t.x,y:t.y-6});for(const b of P.bacve)if(Math.hypot(b.x-t.x,b.y-t.y)<90)zapali(b);
  for(const q of P.tenkovi)if(q.ziv&&q!=t){const dx=Math.abs(q.x-t.x);if(dx<115&&Math.abs(q.y-t.y)<75&&q.e!=t.e){rani(P,q,o.d*(1-.6*dx/115));if(!q.obj){q.vx+=(q.x<t.x?-1:1)*2.2;q.vy-=2.4;q.zrak=true}}}P.sef=null}
 else{const d=s.b.el-t.el;if(Math.abs(d)>1.2){t.el+=Math.sign(d)*1.2;return}if(s.n%20)return;if(!s.k--){P.sef=null;return}
  const c=cijev({...t,el:s.b.el+gauss()*1.7}),v=VMAX*cl(s.b.sn+gauss()*2.4,8,100)/100;P.prj.push({o:0,x:c.x,y:c.y,vx:c.dx*v,vy:c.dy*v,dob:0,moj:t,r:32,d:22});P.ev.push({t:'pucanj',x:c.x,y:c.y,dx:c.dx,dy:c.dy,tk:t})}}
