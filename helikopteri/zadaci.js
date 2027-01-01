/* Helikopteri: zadaci misije. Etape idu redom, zadaci unutar etape mogu se rješavati istodobno.
   Vrste: unisti, spasi, prati, brani, teret, sef */
'use strict';
const C_={unisti:'#ff3d28',spasi:'#5fe08f',prati:'#6cc4ff',brani:'#6cc4ff',teret:'#ffc53d',sef:'#ff3d28',baza:'#ffffff'};
const putnika=()=>B.putnici.length;
/* novi protivnik; x može biti oznaka ceste 'c0' pa je y udio puta, a d dosega patrole */
function noviNep(v,x,y,d,o){if(typeof d==='object'){o=d;d=0}const S=svijet,V=VRSTE[v],T=B.T,h=V.z*T.zivot,nove=[];
 const dodaj=(x,y,p={})=>{const e={v,w:V.kao||v,V,x,y,z:tlo(x,y),x0:x,y0:y,a:random()*6.3,k:random()*6.3,h,mh:h,tp:V.t*(.3+random()),raf:0,rt:0,uoc:0,hod:0,cx:x,cy:y,vx:0,vy:0,ziv:true,bl:0,...o,...p};B.n.push(e);nove.push(e);return e};
 if(typeof x==='string'){const c=(x[0]==='r'?S.rijeke:S.ceste)[+x.slice(1)],L=c.t.length-1,e=dodaj(0,0,{put:{c,i:clamp(y*L,1,L-1),a:max(1,(y-(d||.05))*L),b:min(L-1,(y+(d||.05))*L),s:1}});naPut(e,0)}
 else if(v==='vojnici')for(let i=0;i<4;i++)dodaj(x+cos(i*1.6)*.9,y+sin(i*1.6)*.9,{x0:x,y0:y});else dodaj(x,y);return nove}
/* napad cestom: pojavi se na cesti c na indeksu i, juri u smjeru s dok ne dođe do mete */
function cestom(v,c,i,s){const e=noviNep(v,'c'+c,.5)[0],L=e.put.c.t.length-1;Object.assign(e.put,{i:clamp(i,1,L-1),a:1,b:L-1,s});e.juri=true;naPut(e,0);e.a=atan2(e.vy,e.vx);return e}
function prijatelj(v,x,y,h,o={}){const f={v,x,y,z:tlo(x,y),a:0,h,mh:h,r:.8,vx:0,vy:0,ziv:true,pr:true,...o};B.pr.push(f);return f}
const cestaBlizu=(c,x,y)=>{let n=0,m=1e9;c.t.forEach((p,i)=>{const d=hypot(p[0]-x,p[1]-y);if(d<m){m=d;n=i}});return n};

const ZAD={
unisti:{poc(z){z.uk=B.n.filter(e=>e.g===z.g).length},korak(z){if(!B.n.some(e=>e.g===z.g&&e.ziv))z.gotov=true},oz:z=>B.n.filter(e=>e.g===z.g&&e.ziv).map(e=>({x:e.x,y:e.y,ime:e.V.ime,c:C_.unisti})),red:z=>z.ime+': '+(z.uk-B.n.filter(e=>e.g===z.g&&e.ziv).length)+' od '+z.uk},
spasi:{poc(z){z.L=z.ljudi.map(([x,y,n])=>({x,y,z:tlo(x,y),n,ost:n,u:0}));z.uk=z.L.reduce((a,l)=>a+l.n,0);z.sp=0},
 korak(z,dt){const h=heli,v=hypot(h.vx,h.vy);z.vitlo=null;for(const l of z.L){if(!l.ost)continue;const d=hypot(l.x-h.x,l.y-h.y);if(random()<dt*9)cest('dim',l.x+1,l.y-.6,l.z+.1,{b:[240,130,50],vx:.5,vy:-.1,vz:rnd(1,1.7),d:2.1,r0:.1,r1:.55,al:.5});
   if(d<1.9+HELI.doh&&h.st==='let'&&B.visi)jednom('uze','Uže je zauzeto. Prvo isporuči teret.',8);
   if(d<1.9+HELI.doh&&h.st==='let'&&!B.visi){if(putnika()>=HELI.mjesta){jednom('pun','Kabina je puna. Odvedi ljude u bazu.',12);continue}if(v<3){z.vitlo=l;l.u+=dt/.95*HELI.vitlo;if(l.u>=1){l.u=0;l.ost--;l.zad=z;B.putnici.push(l);pucanj('uzmi');if(!l.ost)reci(z.L.some(q=>q.ost)?'Svi su s ovog mjesta ukrcani.':'Svi su ukrcani. Odvedi ih u bazu.',2.6)}}else jednom('spo','Uspori iznad ljudi da ih vitlo podigne.',15)}else l.u=max(0,l.u-dt*2)}
  if(h.st==='tlo'&&uBazi()&&putnika()){for(const l of B.putnici)l.zad.sp++;B.spaseno+=putnika();B.bod+=putnika()*150;reci('Na sigurnom: '+putnika()+(putnika()===1?' osoba.':' ljudi.'),2.5);B.putnici=[];znak('oznaka')}
  if(z.sp>=z.uk)z.gotov=true},
 pad(z){if(putnika()){for(const l of B.putnici)l.ost++;B.putnici=[];reci('Putnici su iskočili i vratili se na mjesto ukrcaja.',3.5)}},
 oz(z){const o=z.L.filter(l=>l.ost&&!B.visi).map(l=>({x:l.x,y:l.y,ime:'Ljudi: '+l.ost,c:C_.spasi}));if(putnika()&&(!o.length||putnika()>=HELI.mjesta))o.push({x:svijet.pad[0],y:svijet.pad[1],ime:'Baza, iskrcaj',c:C_.spasi});return o},
 red:z=>z.ime+': '+z.sp+' od '+z.uk+(putnika()?', u kabini '+putnika()+' od '+HELI.mjesta:'')},
prati:{poc(z){const c=svijet.ceste[z.c],i=cestaBlizu(c,...z.od),k=cestaBlizu(c,...z.do);z.i0=i;z.i1=k;z.s=Math.sign(k-i);z.K=[0,1,2].map(n=>{const f=prijatelj('kamion',0,0,110,{ime:'Kamion'});f.put={c,i:i-z.s*n*4.2,s:z.s,a:-1e9,b:1e9};naPut(f,0,1);return f});z.val=0;z.p=0;z.ceka=true},
 korak(z,dt){const Z=z.K.filter(f=>f.ziv);if(!Z.length){poraz('Konvoj je uništen.');return}const prvi=Z[0];if(z.ceka){for(const f of Z)naPut(f,0,0);if(heli.st!=='let'||hypot(heli.x-prvi.x,heli.y-prvi.y)>11)return;z.ceka=false;reci('Konvoj je krenuo. Ostani uz njega.',3.5)}z.p=(prvi.put.i-z.i0)/(z.i1-z.i0);const zapr=B.n.some(e=>e.ziv&&e.w!=='raketni'&&e.v!=='radar'&&hypot(e.x-prvi.x,e.y-prvi.y)<8.5);
  Z.forEach((f,n)=>{f.br=lerp(f.br||0,f.dos?0:zapr?.35:1.9,min(1,dt*1.5));const pred=Z[n-1];if(pred&&abs(pred.put.i-f.put.i)<3.4)f.br=0;naPut(f,dt,f.br);if((f.put.i-z.i1)*z.s>-(1+n*4.2))f.dos=true});
  while(z.val<z.valovi.length&&z.p>=z.valovi[z.val][0]){for(const[v,a,b]of z.valovi[z.val][1]){if(a==='ispred')cestom(v,z.c,prvi.put.i+z.s*b,-z.s);else if(a==='iza')cestom(v,z.c,prvi.put.i-z.s*b,z.s);else noviNep(v,a,b)}z.val++;reci('Zasjeda na cesti!',2.2);pucanj('uzbuna')}
  if(Z.every(f=>f.dos)){z.gotov=true;B.bod+=Z.length*200;reci('Konvoj je stigao. Spašeno kamiona: '+Z.length+'.',3)}},
 oz:z=>{const f=z.K.find(f=>f.ziv);return f?[{x:f.x,y:f.y,ime:'Konvoj',c:C_.prati}]:[]},red:z=>z.ceka?z.ime+': konvoj te čeka kod baze':z.ime+': '+round(clamp(z.p,0,1)*100)+' %, kamiona '+z.K.filter(f=>f.ziv).length},
brani:{poc(z){z.f=prijatelj('zgrada',z.x,z.y,z.h,{ime:z.sto,r:1.5});z.vr=0;z.val=0;reci(z.sto+' je pod napadom. Izdrži '+z.d+' sekundi.',3.5)},
 korak(z,dt){if(!z.f.ziv){poraz(z.sto+': položaj je izgubljen.');return}z.vr+=dt;while(z.val<z.valovi.length&&z.vr>=z.valovi[z.val][0]){for(const[v,c,x,y,s]of z.valovi[z.val][1])typeof c==='string'?cestom(v,c.slice(1),cestaBlizu(svijet.ceste[+c.slice(1)],x,y),s):noviNep(v,c,x);z.val++;pucanj('uzbuna')}if(z.vr>=z.d){z.gotov=true;z.f.pr=false;B.pr=B.pr.filter(f=>f!==z.f);B.bod+=400}},
 oz:z=>[{x:z.x,y:z.y,ime:z.sto,c:C_.brani}],red:z=>z.ime+': '+sat(max(0,ceil(z.d-z.vr)))},
teret:{poc(z){z.gotov=false;z.x=z.od[0];z.y=z.od[1];z.u=0;z.nosi=false},
 korak(z,dt){const h=heli,v=hypot(h.vx,h.vy);if(!z.nosi){const d=hypot(z.x-h.x,z.y-h.y);if(d<1.6&&h.st==='let'&&v<3){z.u+=dt/.8*HELI.vitlo;if(z.u>=1){z.nosi=true;z.u=0;B.visi=z;pucanj('uzmi');reci('Teret visi na užetu. Helikopter je sporiji.',3)}}else z.u=max(0,z.u-dt*2)}
  else{const d=hypot(z.do[0]-h.x,z.do[1]-h.y);if(d<1.7&&v<2.6&&h.st==='let'){z.u+=dt/.8;if(z.u>=1){z.nosi=false;B.visi=null;z.x=h.x;z.y=h.y;z.gotov=true;B.bod+=400;znak('oznaka');if(z.rusi){reci('Eksploziv je postavljen. Odmakni se!',2.4);z.fit=1.9}else reci('Teret je isporučen.',2.6)}}else z.u=max(0,z.u-dt*2)}},
 pad(z){if(z.nosi){z.nosi=false;B.visi=null;z.x=z.od[0];z.y=z.od[1];z.u=0;reci('Teret je izgubljen. Novi te čeka na istom mjestu.',3.5)}},
 oz:z=>[z.nosi?{x:z.do[0],y:z.do[1],ime:'Isporuka',c:C_.teret}:{x:z.x,y:z.y,ime:'Teret',c:C_.teret}],red:z=>z.ime+(z.nosi?': nosiš teret':': podigni teret')},
sef:{poc(z){noviSef(z)},korak(z){if(B.sef&&B.sef.gotov)z.gotov=true},oz:()=>{const s=B.sef;if(!s||s.mrt)return[];/* dok štit drži, strelica vodi na dijelove koje treba uništiti */const k=s.v==='utvrda'?[['gener'],['divTop'],[]][s.faza||0]:s.v==='trg'?['rTop','bTop','rLans']:[],d=s.dij.filter(e=>e.ziv&&k.includes(e.v));return d.length?d.map(e=>({x:e.x,y:e.y,ime:e.V.ime,c:C_.sef})):[{x:B.sef.x,y:B.sef.y,ime:B.sef.ime,c:C_.sef}]},red:z=>z.ime}};

function noviZadaci(){Object.assign(B,{et:-1,zad:[],dod:[],pr:[],putnici:[],spaseno:0,visi:null,sef:null,zone:[],sve:false,razlog:''});for(const z of svijet.m.dodatno||[]){const q={...z,gotov:false};ZAD[q.t].poc(q);B.dod.push(q)}iducaEtapa()}
function iducaEtapa(){B.et++;const E=svijet.m.etape[B.et];if(!E){B.zad=[];B.sve=true;reci('Misija je obavljena. Vrati se u bazu i sleti.',5);znak('oznaka');return}B.zad=E.map(z=>({...z,gotov:false}));for(const z of B.zad)ZAD[z.t].poc(z)}
function zadaciKorak(dt){if(B.kraj)return;for(const z of B.zad)if(z.fit>0&&(z.fit-=dt)<=0){eksplozija(z.x,z.y,tlo(z.x,z.y)+.3,3);B.trz=12;for(const e of B.n)if(e.g===z.rusi&&e.ziv)pogodi(e,9999)}
 for(const z of[...B.zad,...B.dod])if(!z.gotov){ZAD[z.t].korak(z,dt);if(B.kraj)return;if(z.gotov){if(B.dod.includes(z)){B.bod+=500;reci('Dodatni zadatak je obavljen.',2.5);znak('oznaka')}else if(z.t==='unisti'){reci(z.kad||'Zadatak je obavljen.',3);znak('oznaka')}}}
 /* kraj misije: u bazi, nakon što su iskrcani i zadnji spašeni ljudi */
 if(B.sve&&heli.st==='tlo'&&!heli.mrtav&&uBazi()){let_.gotovo=true;B.kraj='pobjeda';znak('kraj');return}
 if(!B.sve&&B.zad.every(z=>z.gotov)){B.cek=(B.cek||0)+dt;if(B.cek>2.2){B.cek=0;iducaEtapa()}}
 for(const f of B.pr)if(f.ziv&&f.h<=0){f.ziv=false;f.mt=0;eksplozija(f.x,f.y,f.z+.3,2)}else if(!f.ziv&&f.v==='kamion'){f.mt+=dt;if(f.mt<14&&random()<dt*8)cest('dim',f.x,f.y,f.z+.5,{b:[42,40,38],vz:1.2,vx:.3,d:1.8,r0:.16,r1:.6,al:.5})}}
function zadaciPad(){for(const z of[...B.zad,...B.dod])if(!z.gotov)ZAD[z.t].pad?.(z)}
function poraz(t){if(B.kraj)return;B.kraj='poraz';B.razlog=t;reci(t,3)}
/* točke za kartu i strelice */
function oznakeZad(){if(B.sve)return[{x:svijet.pad[0],y:svijet.pad[1],ime:'Baza',c:C_.baza}];const o=[];for(const z of B.zad)if(!z.gotov)o.push(...ZAD[z.t].oz(z));return o}
const oznakeDod=()=>B.dod.filter(z=>!z.gotov).flatMap(z=>ZAD[z.t].oz(z));
const jeCilj=e=>e.sef?!e.V.trup:[...B.zad,...B.dod].some(z=>!z.gotov&&z.t==='unisti'&&z.g===e.g);

/* ---------- crtanje ---------- */
const slk=(q,e,c=q.c)=>X.drawImage(c,e[0]-q.x,e[1]-q.y,q.w,q.h),sjn=(q,e)=>X.drawImage(q.s,e[0]-q.sx,e[1]-q.sy);
const uze=(t)=>{const h=ek(heli.x,heli.y,heli.z+.1);X.strokeStyle='#20272a';X.lineWidth=1.6;X.beginPath();X.moveTo(...h);X.lineTo(...t);X.stroke()};
function zadaciPokretni(o,vid){for(const f of B.pr){if(f.v!=='kamion'||!vid(f.x,f.y,f.z))continue;const q=sprite('kamion',f.a),t=ek(f.x,f.y,f.z);o.push({x:f.x,y:f.y,sjena:()=>sjn(q,t),crtaj:()=>slk(q,t,f.ziv?q.c:olupina(q))})}
 for(const z of[...B.zad,...B.dod]){if(z.gotov)continue;if(z.t==='spasi')for(const l of z.L){if(!vid(l.x,l.y,l.z))continue;for(let i=0;i<l.ost;i++){const a=i*2.3,x=l.x+cos(a)*.34*sqrt(i+.3),y=l.y+sin(a)*.34*sqrt(i+.3),q=slika({v:'civil',s:i%4+(floor(vrijeme*2.4+i*.7)%2?4:0),a:.8+i,k:'civ'+(i%4)+'|'+i+'|'+(floor(vrijeme*2.4+i*.7)%2)}),p=i===l.ost-1?l.u:0,t=ek(lerp(x,heli.x,p),lerp(y,heli.y,p),lerp(l.z,heli.z-.2,p));o.push({x,y,sjena:()=>sjn(q,ek(x,y,l.z)),crtaj:()=>{if(p>0)uze([t[0],t[1]-22]);slk(q,t)}})}}
  if(z.t==='teret'&&!z.nosi){const q=slika({v:'teret',s:0,a:.4,k:'teret'}),p=z.u*.7,zt=tlo(z.x,z.y),t=ek(lerp(z.x,heli.x,p),lerp(z.y,heli.y,p),zt+p*(heli.z-zt-1.5));o.push({x:z.x,y:z.y,sjena:()=>sjn(q,ek(z.x,z.y,zt)),crtaj:()=>{if(p>0)uze([t[0],t[1]-22]);slk(q,t)}})}}}
/* ciljni krugovi na tlu */
function zadaciTlo(){const krug=(x,y,r,c)=>{const e=ek(x,y,tlo(x,y)),R=r*45+sin(vrijeme*3)*2;X.lineWidth=4;X.strokeStyle='rgba(20,30,34,.45)';X.beginPath();X.ellipse(e[0],e[1]+2,R,R/2,0,0,7);X.stroke();X.lineWidth=2.6;X.strokeStyle=c;X.beginPath();X.ellipse(e[0],e[1],R,R/2,0,0,7);X.stroke()};
 for(const z of[...B.zad,...B.dod]){if(z.gotov)continue;if(z.t==='spasi')for(const l of z.L)l.ost&&krug(l.x,l.y,1.9,C_.spasi);if(z.t==='teret')z.nosi?krug(z.do[0],z.do[1],1.7,C_.teret):krug(z.x,z.y,1.6,C_.teret);if(z.t==='brani')krug(z.x,z.y,2.6,C_.brani)}}
function crtajTeret(){const z=B.visi;if(!z)return;const h=heli,zt=tlo(h.x,h.y),q=slika({v:'teret',s:0,a:.4,k:'teret'}),L=1.75;z.nx=lerp(z.nx??h.x,h.x-h.vx*.07,.12);z.ny=lerp(z.ny??h.y,h.y-h.vy*.07,.12);const t=ek(z.nx,z.ny,max(zt,h.z-L));X.globalAlpha=.3;sjn(q,ek(z.nx,z.ny,zt));X.globalAlpha=1;uze([t[0],t[1]-22]);slk(q,t)}
function zadaciOznake(){for(const f of B.pr)if(f.ziv){const[a,b]=ek(f.x,f.y,f.z+(f.v==='kamion'?1.35:2.1)),w=f.v==='kamion'?46:96;X.fillStyle='rgba(12,20,24,.75)';X.fillRect(a-w/2-1.5,b-1.5,w+3,8);X.fillStyle='#6cc4ff';X.fillRect(a-w/2,b,w*max(0,f.h/f.mh),5)}}
