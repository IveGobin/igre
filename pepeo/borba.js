'use strict';
/* Pepeo: pravila borbe. G je cijelo stanje misije i može se spremiti kao JSON.
   Svaka radnja odmah izračuna ishod, a ono što se vidi slaže u red događaja E koji ui.js redom prikazuje. */
let G=null,E=[];const VID=12,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ev=(t,o={})=>E.push({t,...o});
const rn=()=>{G.s=(G.s+0x6D2B79F5)|0;let t=Math.imul(G.s^G.s>>>15,1|G.s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=(a,b)=>a+Math.floor(rn()*(b-a+1));
const unu=(x,y)=>x>=0&&y>=0&&x<G.n&&y<G.n,ob=(x,y)=>{if(!unu(x,y))return null;const p=G.o[y*G.n+x];return p?p.ref!=null?G.o[p.ref]:p:null},obi=(x,y)=>{const i=y*G.n+x,p=G.o[i];return p?p.ref??i:-1};
const visok=(x,y)=>{const p=ob(x,y);return!!p&&!!PRED[p.k].v},stit=(x,y)=>{const p=ob(x,y);return p?PRED[p.k].z:0};
const zivi=str=>G.u.filter(u=>u.ziv&&(!str||u.str==str)),jed=(x,y)=>G.u.find(u=>u.ziv&&u.x==x&&u.y==y),po=id=>G.u.find(u=>u.id==id),dalj=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ima=(u,p)=>!!u.p&&u.p.includes(p);
const tip=u=>u.v?NEP[u.v]:null,oruzje=u=>u.oru?ORUZJA[u.oru]:null;

/* ---------- vidljivost ---------- */
function zraka(x0,y0,x1,y1){if(y0>y1||y0==y1&&x0>x1)[x0,y0,x1,y1]=[x1,y1,x0,y0];const dx=x1-x0,dy=y1-y0,k=Math.max(Math.abs(dx),Math.abs(dy))*3;let px=-1,py=-1;
 for(let i=1;i<k;i++){const x=Math.round(x0+dx*i/k),y=Math.round(y0+dy*i/k);if(x==px&&y==py)continue;px=x;py=y;if(x==x0&&y==y0||x==x1&&y==y1)continue;if(visok(x,y))return false}return true}
/* iza visokog zaklona borac viri sa strane, pa se računaju i susjedna slobodna polja */
function viri(x,y){const a=[[x,y]];for(const[dx,dy]of SM)if(visok(x+dx,y+dy))for(const s of[1,-1]){const X=x+dy*s,Y=y+dx*s;if(unu(X,Y)&&!ob(X,Y)&&!a.some(q=>q[0]==X&&q[1]==Y))a.push([X,Y])}return a}
function vidi(a,b){const dx=a.x-b.x,dy=a.y-b.y;if(dx*dx+dy*dy>VID*VID+1)return false;for(const[x,y]of viri(a.x,a.y))if(zraka(x,y,b.x,b.y))return true;for(const[x,y]of viri(b.x,b.y))if(zraka(a.x,a.y,x,y))return true;return false}
function osvjezi(){const n=G.n,v=G.vid;for(let i=0;i<v.length;i++)if(v[i]==2)v[i]=1;
 for(const u of zivi('mi'))for(const[a,b]of viri(u.x,u.y))for(let y=Math.max(0,u.y-VID);y<=Math.min(n-1,u.y+VID);y++)for(let x=Math.max(0,u.x-VID);x<=Math.min(n-1,u.x+VID);x++){const i=y*n+x;if(v[i]==2||(x-u.x)**2+(y-u.y)**2>VID*VID)continue;if(zraka(a,b,x,y))v[i]=2}
 for(const e of zivi('oni'))e.vis=zivi('mi').some(u=>vidi(u,e))}
const slikaVida=()=>({vid:G.vid.slice(),vn:zivi('oni').filter(e=>e.vis).map(e=>e.id)});

/* ---------- kretanje ---------- */
function dohvat(u,max=(u.kre+(ima(u,'brz')?1:0))/(u.spor?2:1)*2){const n=G.n,d=new Float32Array(n*n).fill(1e9),p=new Int16Array(n*n).fill(-1),zau=new Map;for(const w of zivi())if(w!=u)zau.set(w.y*n+w.x,w);const leti=tip(u)?.leti,s=u.y*n+u.x,Q=[s];d[s]=0;
 const pro=(x,y)=>{if(!unu(x,y))return false;const w=zau.get(y*n+x);if(w&&w.str!=u.str)return false;return leti?!visok(x,y):!ob(x,y)};
 for(let q=0;q<Q.length;q++){const i=Q[q],x=i%n,y=i/n|0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(!pro(X,Y))continue;if(dx&&dy&&(!pro(X,y)||!pro(x,Y)))continue;const c=d[i]+(dx&&dy?1.4:1),j=Y*n+X;if(c<=max+.01&&c<d[j]-.001){d[j]=c;p[j]=i;Q.push(j)}}}
 const staje=i=>d[i]<1e8&&!zau.has(i)&&!(leti&&G.o[i]);return{d,p,max,jedna:max/2,staje,put(i){const a=[];while(i!=s&&i>=0){a.unshift(i);i=p[i]}return a}}}
function hodaj(u,put){const n=G.n,mi=u.str=='mi',nove=new Set;u.kretao=true;
 for(const i of put){u.x=i%n;u.y=i/n|0;
  if(mi){osvjezi();ev('korak',{u:u.id,x:u.x,y:u.y,...slikaVida()});for(const e of zivi('oni'))if(e.vis&&!e.akt)nove.add(e.pod)}
  else{u.vis=zivi('mi').some(m=>vidi(m,u));ev('korak',{u:u.id,x:u.x,y:u.y,vis:u.vis});if(!u.akt&&u.vis){nove.add(u.pod)}}
  for(const w of zivi(mi?'oni':'mi'))if(w.straza>0&&u.ziv&&u.id>=0&&w.meci!==0&&vidi(w,u)){w.straza--;const s=sansa(w,u,{straza:1});if(s.p>=15)pucaj(w,u,{straza:1});else w.straza++}
  if(!u.ziv||nove.size&&!mi)break}
 for(const p of nove)uzbuna(p)}
function uzbuna(pod){const S=zivi('oni').filter(e=>e.pod==pod&&!e.akt);if(!S.length)return;for(const e of S)e.akt=true;
 ev('uzbuna',{ids:S.map(e=>e.id),vn:zivi('oni').filter(e=>e.vis).map(e=>e.id)});
 for(const e of S){if(!e.ziv||tip(e).boss||!zivi('mi').length)continue;const c=najbolje(e,dohvat(e),1,true);if(c&&c.i!=e.y*G.n+e.x)hodaj(e,c.put);e.ap=0}}

/* ---------- šanse i šteta ---------- */
function zaklon(x,y,ax,ay){let c=0;for(const[dx,dy]of SM){const z=stit(x+dx,y+dy);if(!z)continue;const p=(ax-x)*dx+(ay-y)*dy,q=Math.abs((ax-x)*dy)+Math.abs((ay-y)*dx);if(p>0&&p>=q*.45)c=Math.max(c,z)}return c}
const koristi=u=>u.str=='mi'||!!tip(u)?.z;
function sansa(a,b,o={}){const T=tip(a),W=oruzje(a),d=dalj(a,b),L=[];let p=a.nis,k=(W?W.krit:T.krit)||0,[lo,hi]=W?W.st:T.st;if(a.str=='mi'){lo+=a.dst||0;hi+=a.dst||0}
 const add=(n,v)=>{v=Math.round(v);if(v){p+=v;L.push([n,v])}};let z=0,bok=false;
 if(T?.nap=='ugriz'){if(b.stit)add('štit',-30);if(a.potisnut)add('potisnut',-30);return{p:cl(p,10,95),krit:0,lo,hi,z:0,bok,L}}
 add('udaljenost',W?W.dom(d):d>9?-(d-9)*4:0);
 if(ima(a,'oko'))add('oštro oko',8);if(o.straza&&!ima(a,'budan'))add('straža',-15);if(W==ORUZJA.snajper&&a.kretao&&!o.straza)add('kretanje',-15);if(a.potisnut)add('potisnut',-30);if(a.miran&&!o.straza){add('mirna ruka',25);k+=30}
 if(tip(b)?.ob)add('brza meta',-tip(b).ob);
 if(b.stit)z=2;else if(koristi(b)){z=zaklon(b.x,b.y,a.x,a.y);if(!z){bok=true;k+=30}}
 if(z)add(z==2?'puni zaklon':'pola zaklona',-(z*20+(ima(b,'ukop')?10:0)));
 if(G.dim[b.y*G.n+b.x]>0||G.dim[a.y*G.n+a.x]>0)add('dim',-25);
 if(ima(a,'krit'))k+=20;if((bok||!koristi(b))&&ima(a,'bok')){lo+=2;hi+=2}
 return{p:cl(Math.round(p),3,98),krit:cl(k,0,100),lo,hi,z,bok,L}}
function steta(u,d,o={}){if(!u.ziv)return;const ok=o.cisto?0:Math.max(0,(u.v=='jezgra'?2*G.o.filter(p=>p&&p.k=='pilon'&&p.ref==null).length:0)+(u.ok||0)-(o.src&&ima(o.src,'proboj')?2:0));d=Math.max(1,d-ok);
 if(u.str=='oni'&&!u.akt)G.budi.add?.(u.pod);u.hp-=d;
 if(u.hp<=0&&ima(u,'dah')&&!u.dahnuo){u.dahnuo=true;u.hp=1;ev('steta',{u:u.id,d,hp:1,krit:o.krit});ev('txt',{u:u.id,s:'Drugi dah',b:'#7fe08a'});return}
 u.hp=Math.max(0,u.hp);u.min=Math.min(u.min??99,u.hp);ev('steta',{u:u.id,d,hp:u.hp,krit:o.krit,ok});
 if(!u.hp){u.ziv=false;u.vis=false;ev('smrt',{u:u.id});if(u.str=='oni'){G.ubijeno++;if(o.src?.sol!=null)o.src.ub++;if(!NEP[u.v].mut&&(NEP[u.v].boss||rn()<.4)){G.jez+=NEP[u.v].boss?4:1;ev('txt',{x:u.x,y:u.y,s:'+ jezgra',b:'#c39bff'})}}else osvjeziEv()}}
function osvjeziEv(){osvjezi();ev('vid',slikaVida())}
function rusi(i,d){const p=G.o[i];if(!p||p.ref!=null||p.hp>900||p.gori)return;const P=PRED[p.k];p.hp-=d;if(p.hp>0)return;const x=i%G.n,y=i/G.n|0;
 if(P.gori){p.hp=1;p.gori=2;ev('gori',{i});return}
 makni(G.o,i);ev('rusi',{i,k:p.k});if(P.eks)eksplozija(x+(P.d&&!p.r?.5:0),y+(P.d&&p.r?.5:0),1.9,4);if(P.v)osvjeziEv()}
function eksplozija(x,y,r,d,src){ev('bum',{x,y,r});for(const u of zivi())if(Math.hypot(u.x-x,u.y-y)<=r+.1)steta(u,d,{src});
 const S=new Set;for(let Y=Math.floor(y-r);Y<=y+r;Y++)for(let X=Math.floor(x-r);X<=x+r;X++)if(Math.hypot(X-x,Y-y)<=r+.1){const i=unu(X,Y)?obi(X,Y):-1;if(i>=0)S.add(i)}for(const i of S)rusi(i,d*2)}
function pucaj(a,b,o={}){const T=tip(a),s=sansa(a,b,o),nap=T?.nap||a.oru;if(a.meci!=null)a.meci=Math.max(0,a.meci-(o.zapr?2:1));
 const pog=rn()*100<s.p,krit=pog&&rn()*100<s.krit;let d=ri(s.lo,s.hi);if(krit)d+=Math.ceil(s.hi*.5);
 ev('puc',{a:a.id,b:b.id,nap,pog,krit,straza:o.straza,x:b.x,y:b.y});if(!o.straza)a.miran=false;
 if(o.zapr){b.potisnut=2;b.spor=2;ev('txt',{u:b.id,s:'Potisnut',b:'#ffcf5a'})}
 if(pog){steta(b,d,{src:a,krit});if(b.ziv&&nap=='kiselina'){b.otrov=3;ev('txt',{u:b.id,s:'Otrov',b:'#b6e04a'})}if(T?.lom)for(const[dx,dy]of SM){const i=unu(b.x+dx,b.y+dy)?obi(b.x+dx,b.y+dy):-1;if(i>=0)rusi(i,5)}
  if(!b.ziv&&ima(a,'zamah')&&!a.zamahnuo&&!o.straza){a.zamahnuo=true;a.ap=1;ev('txt',{u:a.id,s:'Zamah: + akcija',b:'#ffcf5a'})}}
 if(s.z&&!b.stit&&(!pog||ima(a,'rusi')||o.zapr)&&nap!='ugriz'){let bi=-1,bp=-9;for(const[dx,dy]of SM)if(stit(b.x+dx,b.y+dy)){const q=(a.x-b.x)*dx+(a.y-b.y)*dy;if(q>bp){bp=q;bi=obi(b.x+dx,b.y+dy)}}if(bi>=0)rusi(bi,ima(a,'rusi')?6:a.oru=='sacmarica'||a.oru=='strojnica'?3:2)}
 if(!pog)G.stat.mimo++;}

/* ---------- radnje igrača ---------- */
const mete=u=>zivi('oni').filter(e=>e.vis&&vidi(u,e)).sort((a,b)=>sansa(u,b).p-sansa(u,a).p);
const RAD={
 kreni(u,i){const D=dohvat(u,undefined);const c=D.d[i];if(!D.staje(i)||c>D.jedna*u.ap+.01)return false;u.ap-=c>D.jedna+.01?2:1;hodaj(u,D.put(i));return true},
 napad(u,b){if(u.ap<1||u.meci<1||!vidi(u,b))return false;u.ap=0;pucaj(u,b);return true},
 zapr(u,b){if(u.ap<1||u.meci<2||u.hl||!vidi(u,b))return false;u.ap=0;u.hl=hl(u);pucaj(u,b,{zapr:1});return true},
 straza(u){if(u.ap<1||u.meci<1)return false;u.ap=0;u.straza=ima(u,'dvije')?2:1;ev('txt',{u:u.id,s:'Na straži',b:'#ffcf5a'});return true},
 puni(u){if(u.ap<1||u.meci>=u.mag)return false;u.ap--;u.meci=u.mag;ev('txt',{u:u.id,s:'Napunjeno',b:'#ffcf5a',z:'puni'});return true},
 granata(u,x,y){if(u.ap<1||u.gr<1||Math.hypot(x-u.x,y-u.y)>8.5)return false;u.gr--;u.ap=0;ev('baci',{a:u.id,x,y,k:'granata'});eksplozija(x,y,1.9,4+(G.teh.gra?2:0),u);return true},
 dim(u,x,y){if(u.ap<1||u.dm<1||Math.hypot(x-u.x,y-u.y)>8.5)return false;u.dm--;u.ap--;ev('baci',{a:u.id,x,y,k:'dim'});for(let Y=y-2;Y<=y+2;Y++)for(let X=x-2;X<=x+2;X++)if(unu(X,Y)&&Math.hypot(X-x,Y-y)<2.3)G.dim[Y*G.n+X]=3;ev('dim',{dim:G.dim.slice(),x,y});return true},
 zavoj(u,b){if(u.ap<1||u.zv<1||dalj(u,b)>(ima(u,'ruke')?4.1:1.5)||!(b.hp<b.max||b.otrov))return false;u.zv--;u.ap--;const d=Math.min(b.max-b.hp,4+(ima(u,'ruke')?3:0));b.hp+=d;b.otrov=0;ev('lijek',{a:u.id,u:b.id,d,hp:b.hp});return true},
 poticaj(u,b){if(u.ap<1||u.hl||b==u||b.str!='mi'||dalj(u,b)>6.1||!vidi(u,b))return false;u.ap--;u.hl=hl(u);b.ap=Math.min(2,b.ap+1);b.straza=0;ev('txt',{u:b.id,s:'+ akcija',b:'#6fd3ff',z:'vj'});return true},
 juris(u){if(u.hl||u.ap>1||u.ap<1&&!u.kretao&&u.straza)return false;u.hl=hl(u);u.ap++;u.straza=0;ev('txt',{u:u.id,s:'Juriš: + akcija',b:'#6fd3ff',z:'vj'});return true},
 stit(u){if(u.hl||u.ap<1)return false;u.hl=hl(u);u.ap--;u.stit=1;ev('txt',{u:u.id,s:'Štit gore',b:'#6fd3ff',z:'vj'});return true},
 miran(u){if(u.hl||u.ap<2)return false;u.hl=hl(u);u.ap--;u.miran=true;ev('txt',{u:u.id,s:'Mirna ruka',b:'#6fd3ff',z:'vj'});return true},
 uzmi(u){const i=uzPred(u);if(u.ap<1||i<0)return false;const p=G.o[i];u.ap--;
  if(p.k=='reaktor'||p.k=='pilon'){const x=i%G.n,y=i/G.n|0;makni(G.o,i);G.uzeto++;ev('rusi',{i,k:p.k});ev('bum',{x,y,r:1.2});for(const e of zivi('oni'))if(Math.hypot(e.x-x,e.y-y)<1.6)steta(e,4,{src:u});osvjeziEv()}
  else{makni(G.o,i);ev('rusi',{i,k:p.k,uzeto:1});if(p.k=='zaliha'){G.uzeto++;ev('txt',{u:u.id,s:'Zalihe uzete',b:'#7fe08a',z:'uzmi'})}else{const o=ri(12,22),j=rn()<.35?1:0;G.otp+=o;G.jez+=j;ev('txt',{u:u.id,s:`+${o} otpada${j?', + jezgra':''}`,b:'#7fe08a',z:'uzmi'})}}return true}};
const hl=u=>VJESTINE[u.vj].hl-(ima(u,'sabran')?1:0);
function uzPred(u){for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const p=ob(u.x+dx,u.y+dy);if(p&&PRED[p.k].int)return obi(u.x+dx,u.y+dy)}return-1}
function radi(k,u,...a){if(!u||!u.ziv||G.kraj||!RAD[k])return false;G.budi=new Set;const ok=RAD[k](u,...a);if(ok){for(const p of G.budi)uzbuna(p);spasi();provjeri()}G.budi=0;return ok}
/* preživjeli koje borac dosegne kreću s vama */
function spasi(){for(const c of G.u)if(c.str=='ceka'&&c.ziv&&zivi('mi').some(u=>!u.civ&&dalj(u,c)<1.6)){c.str='mi';c.ap=2;ev('txt',{u:c.id,s:'Idem s vama!',b:'#7fe08a',z:'uzmi'});osvjeziEv()}}
const uZoni=u=>G.zona&&Math.abs(u.x-G.zona.x)<=2&&Math.abs(u.y-G.zona.y)<=2;
function provjeri(kasno){if(G.kraj)return;const M=G.m,B=zivi('mi').filter(u=>!u.civ),kr=(p,s)=>{G.kraj={p,s};ev('kraj',{p,s})};
 if(!B.length)return kr(false,'Nitko nije ostao na nogama.');
 if(M.v=='spas'&&!G.u.some(c=>c.civ&&c.ziv))return kr(false,'Nitko od preživjelih nije spašen.');
 const ok={ciste:()=>!zivi('oni').length,vodja:()=>!G.u.some(e=>e.v==M.sef&&e.ziv),zalihe:()=>G.uzeto>=M.br,sabot:()=>G.uzeto>=M.br,obrana:()=>G.potez>M.br,proboj:()=>B.every(uZoni),spas:()=>G.u.filter(c=>c.civ&&c.ziv).every(uZoni)}[M.v]();
 if(ok)return kr(true,{ciste:'Područje je čisto.',vodja:'Vođa je mrtav.',zalihe:'Zalihe su naše.',sabot:'Ciljevi su dignuti u zrak.',obrana:'Izdržali ste.',proboj:'Svi su se probili.',spas:'Preživjeli su na sigurnom.'}[M.v]);
 if(kasno&&G.rok&&G.potez>G.rok)kr(false,'Vrijeme je isteklo.')}

/* ---------- protivnik ---------- */
function najbolje(e,D,akc,bijeg){const n=G.n,V=tip(e),P=e.str=='oni'?zivi('mi'):zivi('oni').filter(w=>w.vis),x0=e.x,y0=e.y,ug=V?.nap=='ugriz';let na=null;if(!P.length)return null;
 for(let i=0;i<n*n;i++){if(D.d[i]>D.jedna*akc+.01||!D.staje(i))continue;e.x=i%n;e.y=i/n|0;let s=-D.d[i]*.15,mn=99,naj=0;
  for(const p of P){const d=dalj(e,p);mn=Math.min(mn,d);if(!bijeg&&ug)continue;if(d>VID||!vidi(e,p))continue;const w=sansa(e,p);naj=Math.max(naj,w.p+(w.bok?22:0)+(p.hp<=w.hi?12:0));const z=koristi(e)?zaklon(e.x,e.y,p.x,p.y):1;s-=[26,11,3][z]*(bijeg?1.3:1)}
  if(ug)s-=bijeg?Math.abs(mn-6)*3:mn*8;else{s+=naj;if(!naj)s-=mn*4+20;if(mn<3)s-=18}
  if(G.dim[i]>0&&koristi(e))s+=10;if(!na||s>na.s)na={i,s}}
 e.x=x0;e.y=y0;if(na)na.put=D.put(na.i);return na}
function prema(e,x,y,akc=1){const D=dohvat(e),n=G.n;let b=-1,bd=1e9;const put=putDo(e,x,y);for(const i of put)if(D.d[i]<=D.jedna*akc+.01&&D.staje(i))b=i;if(b<0)for(let i=0;i<n*n;i++)if(D.d[i]<=D.jedna*akc+.01&&D.staje(i)){const q=Math.hypot(i%n-x,(i/n|0)-y)+D.d[i]*.01;if(q<bd){bd=q;b=i}}if(b>=0&&b!=e.y*n+e.x)hodaj(e,D.put(b))}
function putDo(e,x,y){const D=dohvat(e,99);let b=-1,bd=1e9;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!unu(x+dx,y+dy))continue;const j=(y+dy)*G.n+x+dx;if(D.d[j]<bd){bd=D.d[j];b=j}}return b<0?[]:D.put(b)}
function nap1(e){const V=tip(e),P=zivi('mi');
 if(V.nap=='ugriz'){for(let k=0;k<3&&e.ap>0&&e.ziv;k++){const bl=P.filter(p=>p.ziv&&dalj(p,e)<1.5).sort((a,b)=>a.hp-b.hp)[0];if(bl){e.ap=0;pucaj(e,bl);return}
   const D=dohvat(e);let c=null;for(const p of P)if(p.ziv)for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const x=p.x+dx,y=p.y+dy;if(!unu(x,y))continue;const i=y*G.n+x;if(!D.staje(i)||D.d[i]>D.jedna*e.ap)continue;const s=D.d[i]+(D.d[i]>D.jedna?6:0)+p.hp*.4+(p.stit?4:0);if(!c||s<c.s)c={i,s}}
   if(c){e.ap-=D.d[c.i]>D.jedna?2:1;hodaj(e,D.put(c.i))}else{const m=P.filter(p=>p.ziv).sort((a,b)=>dalj(a,e)-dalj(b,e))[0];if(!m)return;const a=e.ap;e.ap=0;prema(e,m.x,m.y,a)}}return}
 if(e.ap==2&&e.kre>0){const c=najbolje(e,dohvat(e),1);if(c){const V2=P.some(p=>{const q=[e.x,e.y];[e.x,e.y]=[c.i%G.n,c.i/G.n|0];const r=vidi(e,p);[e.x,e.y]=q;return r});e.ap=1;if(!V2){const m=P.sort((a,b)=>dalj(a,e)-dalj(b,e))[0];e.ap=0;prema(e,m.x,m.y,2);if(!e.ziv)return;if(V.z){e.straza=1}return}if(c.put.length)hodaj(e,c.put)}}
 if(!e.ziv||G.kraj)return;const M=P.filter(p=>p.ziv&&vidi(e,p)).map(p=>({p,s:sansa(e,p)})).sort((a,b)=>b.s.p+(b.p.hp<=b.s.hi?25:0)-a.s.p-(a.p.hp<=a.s.hi?25:0));e.ap=0;if(!M.length)return;const m=M[0];
 if(V.nap=='raketa'&&!e.hl){e.hl=2;e.cilja={x:m.p.x,y:m.p.y};ev('cilja',{a:e.id,x:m.p.x,y:m.p.y,vn:1});return}
 if(m.s.p<22&&V.z&&!V.boss){e.straza=1;return}pucaj(e,m.p);if(V.boss&&!G.kraj){const d=M.find(q=>q.p.ziv&&q!=m)||M.find(q=>q.p.ziv);if(d&&(e.v=='jezgra'||e.hp<e.max/2))pucaj(e,d.p)}}
function novi(v,x,y,akt=true,pod=G.pod++){const V=NEP[v],L=G.lvl,T=TEZINE[G.tez],hp=Math.max(2,V.hp+Math.floor(L/5)*(V.hp>9?2:1)+T.hp*(V.boss?4:1));
 const u={id:G.uid++,str:'oni',v,x,y,hp,max:hp,nis:V.nis+Math.min(12,L)+T.nji,kre:V.kre,ok:V.ok||0,ap:0,akt,pod,ziv:true,vis:false,straza:0,hl:0,sm:0};G.u.push(u);return u}
function slobodno(x,y,uv=()=>true){for(let r=0;r<G.n;r++)for(let Y=y-r;Y<=y+r;Y++)for(let X=x-r;X<=x+r;X++)if(Math.max(Math.abs(X-x),Math.abs(Y-y))==r&&unu(X,Y)&&!ob(X,Y)&&!jed(X,Y)&&uv(X,Y))return[X,Y];return null}
const dostupni=()=>Object.keys(NEP).filter(k=>!NEP[k].boss&&NEP[k].od<=G.lvl);
function skupina(bud){const a=[],D=dostupni();while(bud>1.5&&a.length<4){const m=D.filter(k=>NEP[k].c<=bud+.5);if(!m.length)break;const k=m[Math.floor(Math.sqrt(rn())*m.length)];a.push(k);bud-=NEP[k].c}return a}
function val(bud){const B=zivi('mi');let m=null;for(let k=0;k<60&&!m;k++){const s=ri(0,3),q=ri(1,G.n-2),x=s==0?0:s==1?G.n-1:q,y=s==2?0:s==3?G.n-1:q,d=Math.min(...B.map(u=>Math.hypot(u.x-x,u.y-y)));if(d>7&&d<19&&G.vid[y*G.n+x]!=2)m=[x,y]}if(!m)return;const ids=[];
 for(const v of skupina(bud)){const p=slobodno(m[0],m[1]);if(!p)break;const e=novi(v,...p);e.vis=zivi('mi').some(u=>vidi(u,e));ids.push(e.id);ev('rodi',{u:e.id,vis:e.vis})}if(ids.length)ev('natpis',{s:'Dolazi pojačanje',b:'#ff6a55'})}
function gorenje(){for(let i=0;i<G.o.length;i++){const p=G.o[i];if(p?.gori&&--p.gori<=0){p.gori=0;makni(G.o,i);ev('rusi',{i,k:p.k});eksplozija(i%G.n+(p.r?0:.5),(i/G.n|0)+(p.r?.5:0),2.2,5);osvjeziEv()}}}
function krajPoteza(){if(G.kraj)return;G.budi=new Set;for(const u of zivi('mi'))u.ap=0;ev('faza',{s:'oni'});gorenje();provjeri();
 for(const e of zivi('oni')){e.ap=2;e.straza=0;e.kretao=false;if(e.hl)e.hl--}
 for(const e of zivi('oni')){if(!e.ziv||G.kraj)continue;const V=tip(e);
  if(e.cilja){const c=e.cilja;e.cilja=null;ev('raketa',{a:e.id,x:c.x,y:c.y});eksplozija(c.x,c.y,1.9,V.boss?6:5);e.ap=1}
  if(!e.ziv)continue;
  if(e.akt&&V.boss&&!e.leze){e.leze=e.v=='jezgra'?3:2;const br=zivi('oni').length;if(br<9)for(let k=0;k<(G.lvl>5?2:1)+(e.v=='matica'?1:0);k++){const p=slobodno(e.x,e.y);if(p){const w=novi(e.v=='matica'?'pauk':rn()<.5?'dron':'izvidnik',...p);w.vis=zivi('mi').some(u=>vidi(u,w));ev('rodi',{u:w.id,vis:w.vis})}}}else if(e.leze)e.leze--;
  if(e.akt)nap1(e);else patrola(e);
  if(e.potisnut)e.potisnut--;if(e.spor)e.spor--;provjeri()}
 for(const p of G.budi)uzbuna(p);G.budi=0;
 if(!G.kraj){const M=G.m;if(M.v=='obrana'&&G.potez<M.br&&(G.potez%2==1||G.potez>5))val(4+G.lvl*.75);else if(G.rok&&G.potez>=G.rok-2&&G.potez<G.rok)val(3+G.lvl*.4)}
 G.potez++;for(let i=0;i<G.dim.length;i++)if(G.dim[i]>0)G.dim[i]--;ev('dim',{dim:G.dim.slice()});
 for(const u of zivi('mi')){u.ap=2;u.straza=0;u.stit=0;u.miran=false;u.kretao=false;u.zamahnuo=false;if(u.hl)u.hl--;if(u.potisnut)u.potisnut--;if(u.otrov){u.otrov--;steta(u,1,{cisto:1})}}
 spasi();provjeri(true);if(!G.kraj){osvjeziEv();ev('faza',{s:'mi',p:G.potez})}}
function patrola(e){const V=tip(e);if(V.boss)return;const kasno=G.potez>6||zivi('oni').length<4;if(kasno&&G.m.v!='vodja'){const B=zivi('mi').sort((a,b)=>dalj(a,e)-dalj(b,e))[0];prema(e,B.x,B.y);return}
 if(rn()<.5){const p=slobodno(cl(e.dx+ri(-3,3),0,G.n-1),cl(e.dy+ri(-3,3),0,G.n-1));if(p)prema(e,...p)}}

/* ---------- nova misija ---------- */
function vojnikU(v,teh){const K=KLASE[v.kl],W=ORUZJA[K.oru],P=v.per||[],z=(teh.ruk?1:0)+(P.includes('zaliha')?1:0),cin=v.cin||0;
 const hp=K.hp+Math.ceil(cin/2)+(teh.okl1?2:0)+(teh.okl2?2:0)+(P.includes('zilav')?3:0)+(v.odj=='ploca'?2+z:0),mag=W.mag+(P.includes('magazin')?2:0),kol=(k,b)=>{const m=(v.odj==k?1:0)+b;return m?m+z:0};
 return{sol:v.id,ime:v.ime,kl:v.kl,izg:v.izg,oru:K.oru,vj:K.vj,p:P,hp,max:hp,nis:K.nis+cin*2+(teh.opt?6:0),kre:K.kre,ok:teh.okl2?1:0,dst:(teh.oru1?1:0)+(teh.oru2?1:0),mag,meci:mag,gr:kol('granata',v.kl=='stroj'?1:0),zv:kol('zavoj',v.kl=='bol'?2:0),dm:kol('dim',0)}}
function novaMisija(M,ekipa,teh,tez,lvl,seme){const T=TEZINE[tez],K=napraviKartu(M.kr,M.n,seme),n=M.n,I=K.I,ugao=K.R(0,3),cx=ugao%2?n-4:3,cy=ugao>1?n-4:3;
 G={n,t:K.t,o:K.o,u:[],kr:M.kr,m:M,tez,teh,lvl,s:seme^0x5bd1e995,uid:0,pod:0,potez:1,rok:M.rok?M.rok+T.rok:0,uzeto:0,otp:0,jez:0,ubijeno:0,vid:new Array(n*n).fill(0),dim:new Array(n*n).fill(0),zona:null,kraj:null,budi:0,stat:{mimo:0}};E=[];
 const cisti=(x,y,r)=>{for(let Y=y-r;Y<=y+r;Y++)for(let X=x-r;X<=x+r;X++)if(unu(X,Y))makni(G.o,I(X,Y))},start=[cx,cy];
 if(M.v=='obrana'){start[0]=start[1]=n>>1}cisti(...start,1);const[sx,sy]=start,cilj=[],dal=(x,y)=>Math.hypot(x-sx,y-sy);
 if(M.v=='obrana')for(const[a,b,k]of[[-3,0,'vrece'],[3,0,'vrece'],[0,-3,'beton'],[0,3,'beton'],[-3,1,'vrece'],[3,-1,'vrece'],[1,-3,'beton'],[-1,3,'beton']]){makni(G.o,I(sx+a,sy+b));K.stavi(k,sx+a,sy+b)}
 const pos=sx<n/2?1:-1,poy=sy<n/2?1:-1;
 for(const v of ekipa){const p=slobodno(sx,sy);G.u.push({...vojnikU(v,teh),id:G.uid++,str:'mi',x:p[0],y:p[1],ziv:true,ap:2,straza:0,hl:0,ub:0,sm:0,nis:vojnikU(v,teh).nis+T.nas})}
 const mjesto=(min,raz)=>{for(let k=0;k<400;k++){const x=K.R(2,n-3),y=K.R(2,n-3);if(dal(x,y)<min-(k>200?5:0)||cilj.some(c=>Math.hypot(c[0]-x,c[1]-y)<raz-(k>100?3:0)))continue;return[x,y]}return[n>>1,n>>1]};
 const pred=(k,min,raz)=>{const[x,y]=mjesto(min,raz);cisti(x,y,0);K.stavi(k,x,y);cilj.push([x,y])};
 if(M.v=='proboj'||M.v=='spas'){const z=M.v=='proboj'?[pos>0?n-4:3,poy>0?n-4:3]:r2(K)<.5?[pos>0?n-4:3,sy]:[sx,poy>0?n-4:3];G.zona={x:z[0],y:z[1]};for(let Y=-2;Y<3;Y++)for(let X=-2;X<3;X++)if((X||Y)&&(Math.abs(X)<2&&Math.abs(Y)<2))makni(G.o,I(z[0]+X,z[1]+Y));cisti(...z,0);cilj.push(z)}
 if(M.v=='zalihe')for(let i=0;i<M.br;i++)pred('zaliha',n*.42,8);
 if(M.v=='sabot')for(let i=0;i<M.br;i++)pred('reaktor',n*.45,9);
 if(M.v=='spas')for(let i=0;i<M.br;i++){const[x,y]=mjesto(n*.4,7);cisti(x,y,0);cilj.push([x,y]);const zena=K.r()<.5?1:0;G.u.push({id:G.uid++,str:'ceka',civ:1,ime:['Goran','Ana','Pero','Lea','Miro','Sara'][i*2+zena],izg:{z:zena,ten:K.R(0,3),kosa:K.R(0,4)},x,y,hp:5,max:5,nis:0,kre:7,ok:0,ap:0,meci:0,mag:0,gr:0,zv:0,dm:0,p:[],straza:0,hl:0,ub:0,sm:0,ziv:true})}
 let bud=(11+lvl*2.5)*T.bud*(1+(ekipa.length-4)*.12);
 if(M.v=='vodja'){const c=[pos>0?n-6:5,poy>0?n-6:5];cisti(...c,1);cilj.push(c);const b=novi(M.sef,...c,false);b.dx=c[0];b.dy=c[1];bud*=.6;if(M.sef=='jezgra')for(const[a,d]of[[-4*pos,1],[1,-4*poy],[-3*pos,-4*poy]]){const x=c[0]+a,y=c[1]+d;cisti(x,y,1);K.stavi('pilon',x,y);cilj.push([x,y])}}
 if(M.v=='obrana')bud*=.45;
 for(let i=0;i<(M.n>26?3:2);i++)pred('skrinja',n*.25,6);
 const pods=[];while(bud>1.5&&pods.length<7){const b=Math.min(bud,4+lvl*.55+rn()*3),s=skupina(b);if(!s.length)break;bud-=s.reduce((a,k)=>a+NEP[k].c,0);pods.push(s)}
 const mj=[];for(const[i,s]of pods.entries()){let c=null;const uz=cilj.filter(q=>dal(...q)>11);if(i<uz.length&&K.r()<.7)c=uz[i];for(let k=0;k<300&&!c;k++){const x=K.R(1,n-2),y=K.R(1,n-2);if(dal(x,y)>=(M.v=='obrana'?9:11)-(k>150?2:0)&&!mj.some(q=>Math.hypot(q[0]-x,q[1]-y)<6-(k>80?3:0)))c=[x,y]}c=c||[n-3,n-3];mj.push(c);const pod=G.pod++;
  for(const v of s){const p=slobodno(...c,(x,y)=>dal(x,y)>8);if(p){const e=novi(v,...p,false,pod);e.dx=p[0];e.dy=p[1]}}}
 prokopaj(K,I(sx,sy),[...cilj.map(c=>I(...c)),...G.u.map(u=>I(u.x,u.y)),I(3,3),I(n-4,3),I(3,n-4),I(n-4,n-4)]);
 osvjezi();
 for(const e of zivi('oni'))if(e.vis&&!NEP[e.v].boss){const p=slobodno(e.x,e.y,(x,y)=>!zivi('mi').some(u=>vidi(u,{x,y})));if(p){e.x=e.dx=p[0];e.y=e.dy=p[1];e.vis=false}}
 return G}
const r2=K=>K.r();
