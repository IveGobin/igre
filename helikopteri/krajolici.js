/* Helikopteri: teren i njegovo crtanje. Uspon prema gledatelju je ograničen pa tlo nikad ne zaklanja samo sebe. */
'use strict';
const N=144,RUB=28,RG=4,G=(N+2*RUB)*RG,KOM=512;
let svijet=null;
/* šum */
let PT=new Uint8Array(512);function posijaj(s){const q=slucaj(s),a=Array.from({length:256},(_,i)=>i);for(let i=255;i>0;i--){const j=floor(q()*(i+1));[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)PT[i]=a[i&255]}
function sum(x,y){const a=floor(x),b=floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const A=PT[a&255]+b,B=PT[a+1&255]+b,c=PT[A&255],d=PT[B&255],e=PT[A+1&255],f=PT[B+1&255];return(c+(d-c)*u+(e-c+(c-d-e+f)*u)*v)/255}
function fbm(x,y,o=4){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*sum(x,y);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/t}
/* ponovljiva tekstura sitnog šuma, 512×512 */
const TS=512,TK=new Float32Array(TS*TS);
function napraviTeksturu(){const sl=(p,se)=>{const q=slucaj(se),L=Array.from({length:p*p},()=>q());return(x,y)=>{x=x/TS*p;y=y/TS*p;const a=floor(x),b=floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const A=a%p,B=(a+1)%p,C=b%p*p,D=(b+1)%p*p;return lerp(lerp(L[C+A],L[C+B],u),lerp(L[D+A],L[D+B],u),v)}};
 const o=[sl(32,1),sl(64,2),sl(128,3),sl(256,4)];for(let y=0;y<TS;y++)for(let x=0;x<TS;x++)TK[y*TS+x]=(o[0](x,y)*.34+o[1](x,y)*.28+o[2](x,y)*.22+o[3](x,y)*.16)}
const tk=(x,y)=>TK[(floor(y)&511)*TS+(floor(x)&511)];

/* uzorak mreže, dvolinearno */
function uz(A,x,y){let u=(x+RUB)*RG,v=(y+RUB)*RG;u=u<0?0:u>G-1.01?G-1.01:u;v=v<0?0:v>G-1.01?G-1.01:v;const a=u|0,b=v|0,i=b*G+a;u-=a;v-=b;const p=A[i],q=A[i+1],r=A[i+G],s=A[i+G+1];return p+(q-p)*u+(r-p+(p-q-r+s)*u)*v}
const tlo=(x,y)=>max(0,uz(svijet.H,x,y)),jeVoda=(x,y)=>uz(svijet.H,x,y)<.02;

function krivulja(t){const o=[],n_=t.length,zk=t[0][0]===t[n_-1][0]&&t[0][1]===t[n_-1][1];for(let i=0;i<t.length-1;i++){const a=zk&&!i?t[n_-2]:t[max(0,i-1)],b=t[i],c=t[i+1],d=zk&&i===n_-2?t[1]:t[min(t.length-1,i+2)],n=ceil(hypot(c[0]-b[0],c[1]-b[1])*2);for(let k=0;k<n;k++){const u=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);o.push([f(0),f(1)])}}o.push(t[t.length-1].slice());return o}

function gradiSvijet(mi){const m=MISIJE[mi];posijaj(m.sjeme);if(!TK[0])napraviTeksturu();
 const H=new Float32Array(G*G),CD=new Float32Array(G*G).fill(9),CL=new Float32Array(G*G),CZ=new Float32Array(G*G),DI=new Float32Array(G*G),PL=new Uint8Array(G*G),SV=new Float32Array(G*G),NZ=new Float32Array(G*G),SU=new Float32Array(G*G);
 const LV=m.lava?new Float32Array(G*G).fill(9):null,S={LV,rijeke:[],mi,m,H,CD,CL,CZ,DI,PL,SV,NZ,SU,pred:[],ceste:[],bio:{...BIOM[m.vrsta||'otok'],...(m.snijegOd?{snijegOd:m.snijegOd}:{})}};svijet=S;
 const pol=(i)=>i/RG-RUB;
 /* oblik otoka i brda */
 for(let j=0,i=0;j<G;j++)for(let k=0;k<G;k++,i++){const x=pol(k),y=pol(j);let v=-1;for(const[a,b,r]of m.otoci){const d=hypot(x-a,y-b);if(d<r*1.7)v=max(v,1-d/r)}
  /* kopno: poluravnina [x, y, smjer prema unutra] */
  if(m.kopno){const[a,b,c,d]=m.kopno;v=max(v,clamp(((x-a)*c+(y-b)*d)/34,-1,.75))}for(const[a,b,r]of m.uvale||[]){const d=hypot(x-a,y-b);if(d<r*1.5)v=min(v,(d/r-1)*1.1)}
  const f=fbm(x*.055+3,y*.055+8,4);v=v<=-.7?-1:v+(f-.5)*.85;let h;if(v<0)h=max(-2.6,v*5);else{h=min(.34,v*3.2);const u=glat(v*5);h+=u*(fbm(x*.09+40,y*.09,3)-.3)*.55;for(const[a,b,r,z]of m.brda){const d=hypot(x-a,y-b)/r;if(d<1){const q=1-d;h+=u*z*q*sqrt(q)*(.55+.9*fbm(x*.13+70,y*.13+5,4))}}h=max(.05*min(1,v*40),h);
   /* stjenovite stepenice na brdima */
   if(h>.75){const e=1.15,b=(h-.75)/e,c=floor(b),t=b-c,st=.75+e*(c+t*.3+.7*glat((t-.62)/.2));h=lerp(h,st,clamp((fbm(x*.07+9,y*.07+31,2)-.34)*6,0,1)*min(1,(h-.75)*2))}}H[i]=h}
 /* rijeke: korito duž krivulje */
 const duz=(t,r,f)=>{for(let i=0;i<t.length;i++){const[a,b]=t[i];for(let j=max(0,floor((b-r+RUB)*RG));j<min(G,(b+r+RUB)*RG);j++)for(let k=max(0,floor((a-r+RUB)*RG));k<min(G,(a+r+RUB)*RG);k++)f(j*G+k,hypot(pol(k)-a,pol(j)-b),pol(k),pol(j))}};
 for(const[t0,w]of m.rijeke||[]){const t=krivulja(t0),D=new Float32Array(G*G).fill(99);duz(t,w*2.2,(i,d)=>{if(d<D[i])D[i]=d});for(let i=0;i<G*G;i++)if(D[i]<99){const x=pol(i%G),y=pol(floor(i/G)),q=D[i]/w+(fbm(x*.16+5,y*.16,2)-.5)*.35;if(q<1)H[i]=min(H[i],(q-1)*1.7);else if(q<2.1)H[i]=min(H[i],(q-1)*(q-1)*1.6+.06*min(1,(q-1)*8)+(q-1)*.3)}S.rijeke.push({t,z:t.map(()=>0),s:w})}
 /* krater: ravno dno s prstenom lave, kosi rub */
 if(m.krater){const[a,b,r,z,dep]=m.krater;for(let j=0,i=0;j<G;j++)for(let k=0;k<G;k++,i++){const d=hypot(pol(k)-a,pol(j)-b);if(d<r*1.45)H[i]=lerp(H[i],z-dep*(1-glat((d-r*.5)/(r*.5))),glat((r*1.45-d)/(r*.45)))}}
 /* zaravnati gradilišta */
 const ravno=(x,y,r,z)=>{const h=z??max(.36,uz(H,x,y));for(let j=max(0,floor((y-r*1.6+RUB)*RG));j<min(G,(y+r*1.6+RUB)*RG);j++)for(let k=max(0,floor((x-r*1.6+RUB)*RG));k<min(G,(x+r*1.6+RUB)*RG);k++){const d=hypot(pol(k)-x,pol(j)-y)/r,t=glat((1.6-d)/.6),i=j*G+k;if(t>0&&(H[i]>0||d<1))H[i]=lerp(H[i],h,t)}};
 const ravnaPloha=([x,y,w,d,a,,vis])=>{const V=vis?uz(H,x,y):.42,c=cos(a),s=sin(a),r=hypot(w,d)/2+3;for(let j=max(0,floor((y-r+RUB)*RG));j<min(G,(y+r+RUB)*RG);j++)for(let k=max(0,floor((x-r+RUB)*RG));k<min(G,(x+r+RUB)*RG);k++){const X=pol(k)-x,Y=pol(j)-y,e=max(abs(X*c+Y*s)-w/2,abs(Y*c-X*s)-d/2),i=j*G+k;if(e<.25)H[i]=V;else if(e<2&&(vis||H[i]>V))H[i]=lerp(V,H[i],glat(e/2))}};
 ravno(m.baza[0],m.baza[1],7.5,.5);for(const s of m.sela)ravno(s.x,s.y,s.r*.75);for(const p of m.betoni||[])p[6]||ravnaPloha(p);for(const p of m.posebno)if(!['teretnjak','zid','kula','bolnica'].includes(p[0]))ravno(p[1],p[2],2.6);for(const p of m.polozaji)ravno(p[0],p[1],p[2]*.85);for(const p of m.betoni||[])p[6]&&ravnaPloha(p);
 /* ceste: visina duž puta se izgladi, pa se teren prilagodi */
 for(const c of m.ceste){const t=krivulja(c.t);let z=t.map(p=>max(.3,uz(H,p[0],p[1])));for(let n=0;n<30;n++)z=z.map((v,i)=>(z[max(0,i-1)]+v*2+z[min(z.length-1,i+1)])/4);S.ceste.push({t,z,s:c.s,pruga:c.pruga});let L=0;
  const ZA=new Map();for(let i=0;i<t.length-1;i++){const[a,b]=t[i],dx=t[i+1][0]-a,dy=t[i+1][1]-b,l=hypot(dx,dy)||1e-6;for(let j=floor((min(b,b+dy)-2.2+RUB)*RG);j<=(max(b,b+dy)+2.2+RUB)*RG;j++)for(let k=floor((min(a,a+dx)-2.2+RUB)*RG);k<=(max(a,a+dx)+2.2+RUB)*RG;k++){if(j<0||k<0||j>=G||k>=G)continue;const x=pol(k)-a,y=pol(j)-b,u=clamp((x*dx+y*dy)/l/l,0,1),d=hypot(x-dx*u,y-dy*u),q=j*G+k,o=ZA.get(q);if(!o||d<o[0])ZA.set(q,[d,lerp(z[i],z[i+1],u),L+l*u])}L+=l}
  for(const[q,[d,h,l]]of ZA){const w=glat((2.1-d)/1.4);H[q]=lerp(H[q],h,w);const r=d/c.s;if(r<CD[q]){CD[q]=r;CL[q]=l;CZ[q]=c.pruga?2:c.zem?1:0}}}
 /* ograničenje uspona prema gledatelju */
 const ug=.33/RG;for(let j=1;j<G;j++)for(let k=1;k<G;k++){const i=j*G+k,a=max(0,H[i-1])+ug,b=max(0,H[i-G])+ug;if(H[i]>a)H[i]=a;if(H[i]>b)H[i]=b}
 if(LV){S.LT=[];for(const[t0,w]of m.lava){const t=t0.length>1?krivulja(t0):t0;duz(t,w+1,(i,d)=>{if(d/w<LV[i])LV[i]=d/w});t.forEach((p,i)=>i%5||S.LT.push([p[0],p[1],w*1.5]))}if(m.krater){const[a,b,r]=m.krater;for(let j=0,i=0;j<G;j++)for(let k=0;k<G;k++,i++){const d=abs(hypot(pol(k)-a,pol(j)-b)-r*.56)/(r*.13);if(d<LV[i])LV[i]=d}for(let i=0;i<12;i++)S.LT.push([a+cos(i*.5236)*r*.56,b+sin(i*.5236)*r*.56,1.7])}}
 /* svjetlo: normala i bačena sjena */
 const pad=SUNCE[2]/-SUNCE[0]/RG,kos=SUNCE[1]/-SUNCE[0];SU.set(H);
 for(let k=1;k<G;k++)for(let j=G-2;j>=0;j--){const i=j*G+k,q=lerp(SU[i-1],SU[i-1+G],kos)-pad;if(q>SU[i])SU[i]=q}
 for(let j=1;j<G-1;j++)for(let k=1;k<G-1;k++){const i=j*G+k,a=(max(0,H[i-1])-max(0,H[i+1]))*RG/2,b=(max(0,H[i-G])-max(0,H[i+G]))*RG/2,l=1/sqrt(a*a+b*b+1),d=max(0,(a*SUNCE[0]+b*SUNCE[1]+SUNCE[2])*l),s=clamp((SU[i]-max(0,H[i]))*5,0,1);NZ[i]=l;SV[i]=.46+.10*l+.66*d*(1-s*.75)}
 for(let j=0;j<G;j++)for(const k of[0,G-1]){SV[j*G+k]=1.06;NZ[j*G+k]=1;SV[k*G+j]=1.06;NZ[k*G+j]=1}
 /* ugažena zemlja u selima i oko građevina */
 const gazi=(x,y,r,j0)=>{for(let j=max(0,floor((y-r+RUB)*RG));j<min(G,(y+r+RUB)*RG);j++)for(let k=max(0,floor((x-r+RUB)*RG));k<min(G,(x+r+RUB)*RG);k++){const t=glat(1-hypot(pol(k)-x,pol(j)-y)/r)*j0;DI[j*G+k]=max(DI[j*G+k],t)}};
 for(const s of m.sela)gazi(s.x,s.y,s.r,.75);for(const p of m.posebno)gazi(p[1],p[2],3,1);gazi(m.baza[0],m.baza[1],10,.7);for(const p of m.polozaji)gazi(p[0],p[1],p[2]*1.25,1);
 /* plohe: polja i betonska stajanka */
 S.plohe=[...m.polja,...m.betoni||[]].map(([x,y,w,d,a,v])=>({x,y,w:w/2,d:d/2,c:cos(a),s:sin(a),v}));S.plohe.push({x:m.baza[0],y:m.baza[1],w:5.2,d:4.2,c:1,s:0,v:9});
 S.pad=[m.baza[0]+2,m.baza[1]+.6];
 S.plohe.forEach((p,n)=>{const r=hypot(p.w,p.d)+.4;for(let j=floor((p.y-r+RUB)*RG);j<(p.y+r+RUB)*RG;j++)for(let k=floor((p.x-r+RUB)*RG);k<(p.x+r+RUB)*RG;k++){const a=pol(k)-p.x,b=pol(j)-p.y;if(abs(a*p.c+b*p.s)<p.w+.3&&abs(b*p.c-a*p.s)<p.d+.3)PL[j*G+k]=n+1}});
 naseli(S);S.kom=new Map();S.mini=malaKarta(S);return S}

/* ---------- predmeti ---------- */
function naseli(S){const{m}=S,q=slucaj(m.sjeme*7+1),P=S.pred;
 const dodaj=(v,x,y,a=0,s=0,r=.5,z)=>{const p={v,x,y,a,s,r,z:z??tlo(x,y),k:v+'|'+s+'|'+a.toFixed(2)};P.push(p);if(r>.55)S.vel.push(p);return p};S.vel=[];S.dodaj=dodaj;
 const slob=(x,y,r)=>{for(const p of P)if(hypot(p.x-x,p.y-y)<p.r+r)return false;return true};
 const uPolju=(x,y,o=.3)=>S.plohe.some(p=>{const a=x-p.x,b=y-p.y;return abs(a*p.c+b*p.s)<p.w+o&&abs(b*p.c-a*p.s)<p.d+o});S.slob=slob;S.uPolju=uPolju;
 const[bx,by]=m.baza;dodaj('hangar',bx-2.9,by-2.1,0,0,1.7);dodaj('toranj',bx+1.6,by-3.2,0,0,1);dodaj('cisterna',bx-3.7,by+2.2,PI/2,0,1.2);dodaj('sanduci',bx-1.4,by+3.2,.2,1,.6);dodaj('sanduci',bx+4.3,by-2.4,1.3,2,.6);
 for(let i=0;i<5;i++){if(i!==2)dodaj('ograda',bx-4.4+i*2.1,by+4.7,0,0,.3);if(i<4)dodaj('ograda',bx+5.7,by-3.4+i*2.1,PI/2,0,.3)}
 for(const[v,x,y,a=0,s=0]of m.posebno)dodaj(v,x,y,a,s,{teretnjak:3.4,kontejneri:1.3,dizalica:1.1,bolnica:2.6,zid:1.2,kula:1.3}[v]||1.5);
 for(const[x0,y0,dx,dy]of m.molovi){let x=x0,y=y0,n=0;while(uz(S.H,x,y)>.03&&n++<400){x+=dx*.1;y+=dy*.1}const a=atan2(dy,dx);dodaj('mol',x-dx*.8,y-dy*.8,a,6,3,0);for(let i=0;i<4;i++){const u=1.5+i*1.25,s=i%2?1:-1,X=x+dx*u-dy*s*1.35,Y=y+dy*u+dx*s*1.35;if(uz(S.H,X,Y)<-.12)dodaj('brodica',X,Y,a+(q()-.5)*.5+(i>2?1.6:0),floor(q()*3),.6,0).plov=q()*6}}
 for(const s of m.sela){if(s.crkva&&bio().kuca==='kuca'){for(let n=0;n<60;n++){const a=q()*6.3,r=1.5+q()*3,x=s.x+cos(a)*r,y=s.y+sin(a)*r;if(uz(S.CD,x,y)>4.5&&slob(x,y,1.6)&&!uPolju(x,y,1)){dodaj('crkva',x,y,0,0,1.7);break}}}
  for(const c of S.ceste)for(let i=1;i<c.t.length-1;i++){const[x,y]=c.t[i],d=hypot(x-s.x,y-s.y);if(d>s.r||c.pruga)continue;const a=atan2(c.t[i+1][1]-y,c.t[i+1][0]-x);for(const e of[-1,1]){if(q()<.25)continue;const o=1.55+q()*.35+(q()<.25?1.9:0),X=x-sin(a)*o*e,Y=y+cos(a)*o*e;if(uz(S.CD,X,Y)>3&&uz(S.H,X,Y)>.15&&slob(X,Y,.95)&&!uPolju(X,Y,.8))dodaj(bio().kuca,X,Y,round((a+(e>0?PI:0))/.13)*.13,floor(q()*14),1)}}}
 naseliPosebno(S,dodaj,slob,q);
 /* raslinje: šumarci po šumu, čempresi uz kuće, grmlje uz obalu */
 const blizu=(x,y)=>{for(const s of m.sela)if(hypot(x-s.x,y-s.y)<s.r)return true;return false};
 /* bez drveća oko svega što ima zadano mjesto */
 const E=(m.etape||[]).flat(),cisto=[...m.zalihe.map(p=>[p[1],p[2],1.4]),...m.neprijatelji.filter(p=>typeof p[1]==='number').map(p=>[p[1],p[2],p[0]==='vojnici'?1.9:1.7]),...E.flatMap(z=>[...(z.ljudi||[]),...(z.t==='teret'?[z.od,z.do]:[]),...(z.valovi||[]).flatMap(v=>v[1]).filter(q=>typeof q[1]==='number').map(q=>[q[1],q[2]])]).map(p=>[p[0],p[1],2]),...E.filter(z=>z.sef==='bunker'||z.sef==='trg'||z.sef==='utvrda').flatMap(z=>[[z.x,z.y,z.sef==='bunker'?3.2:6],...SEFOVI[z.sef].d.slice(0,-1).map(d=>[z.x+d[1],z.y+d[2],1.7])])];
 const ru=m.kopno?RUB-3:6;for(let y=-ru;y<N+ru;y+=.82)for(let x=-ru;x<N+ru;x+=.82){const X=x+(q()-.5)*.75,Y=y+(q()-.5)*.75,h=uz(S.H,X,Y);if(h<.16)continue;const g=fbm(X*.085+20,Y*.085+60,3),t=q(),cd=uz(S.CD,X,Y)*.4;if(cd<.62||uPolju(X,Y)||hypot(X-bx,Y-by)<7.3||m.polozaji.some(p=>hypot(X-p[0],Y-p[1])<p[2])||cisto.some(p=>hypot(X-p[0],Y-p[1])<p[2]))continue;
  const nz=uz(S.NZ,X,Y),selo=blizu(X,Y),Bi=bio(),oz=(m.oaze||[]).some(o=>hypot(X-o[0],Y-o[1])<o[2]),gus=oz?.5:selo?.09*(Bi.drvo&&!Bi.bijelo?.8:1):g>.53?Bi.gus[0]:g>.47?Bi.gus[1]:Bi.gus[2];if(S.LV&&uz(S.LV,X,Y)<1.6||uGradu(m,X,Y))continue;if(m.vatre?.some(p=>hypot(p[0]-X,p[1]-Y)<1.6))continue;if(nz<.86){if(t<.1)dodaj(Bi.stijena||'stijena',X,Y,floor(q()*8)*PI/4,floor(q()*6),.4);continue}if(t>gus){if(t>.955&&!selo)dodaj(Bi.grm[q()<.75?0:1],X,Y,0,floor(q()*6),.25);continue}
  if(!slob2(S,X,Y))continue;const u=q();if(oz||Bi.drvo){const v=oz?(u<.75?'palma':'paprat'):Bi.drvo(h,u);if(v)dodaj(v,X,Y,0,floor(q()*6),.35);continue}dodaj(h<.3?(u<.4?'bor':'grm'):selo?(u<.5?'cempres':'hrast'):g>.56&&u<.1?'cempres':sum(X*.06,Y*.06+50)>.5?'bor':'hrast',X,Y,0,floor(q()*6),.35)}
 P.sort((a,b)=>a.x+a.y-b.x-b.y)}
/* drveće smije blizu drveća, ali ne u zgrade */
function slob2(S,x,y){for(const p of S.vel)if(hypot(p.x-x,p.y-y)<p.r+.35)return false;return true}
const SL=new Map(),MREZE=new Map();
/* kad se promijeni krajolik, iz memorije idu slike koje više ne trebaju; osnovni protivnici ostaju */
function ocisti(S){const tr=new Set();for(const p of S.pred){tr.add(p.k);tr.add('*'+p.k)}for(const k of SL.keys())if(!tr.has(k)&&!/^(vojnik|dzip|tenk|pz|raketni|radar|zaliha|teret|civ)/.test(k))SL.delete(k);OLUP.clear();MREZE.clear()}

function slika(p){const sn=svijet?.m.vrsta==='snijeg'&&NA_SNIJEGU.has(p.v),k=sn?'*'+p.k:p.k;let s=SL.get(k);if(!s){const mk=(sn?'*':'')+p.v+'|'+p.s;let M=MREZE.get(mk);if(!M){M=MODELI[p.v](p.s);if(sn)M=zasnijezi(M);MREZE.set(mk,M)}s=slicica(M,p.a);s.vis=M.h;SL.set(k,s)}return s}
/* visina prepreka po poljima, za let */
function prepreke(S){const T=new Float32Array((N+2*RUB)**2),w=N+2*RUB;for(let j=0;j<w;j++)for(let k=0;k<w;k++){let h=0;for(const a of[0,.5,1])for(const b of[0,.5,1])h=max(h,tlo(k-RUB+a,j-RUB+b));T[j*w+k]=h}
 for(const p of S.pred){const h=p.z+slika(p).vis,r=p.r>.55?p.r:.3;for(let j=floor(p.y-r);j<=p.y+r;j++)for(let k=floor(p.x-r);k<=p.x+r;k++){const i=(j+RUB)*w+k+RUB;if(i>=0&&i<T.length)T[i]=max(T[i],h)}}S.T=T}
const vrh=(x,y)=>{const w=N+2*RUB,k=floor(x)+RUB,j=floor(y)+RUB;return k<0||j<0||k>=w||j>=w?0:svijet.T[j*w+k]};

/* ---------- boja tla u jednom pikselu ---------- */
const TB=[0,0,0,255];
function bojaTla(S,x,y){const h=uz(S.H,x,y),t1=tk(x*37,y*37),t2=tk(x*9.1+200,y*9.1),t3=tk(x*1.7,y*1.7+90),Q=S.bio;let r,g,b,a=255;
 if(S.LV){const l=uz(S.LV,x,y)+(t2-.5)*.5;if(l<1){const k=clamp((t2*.6+t3*.5+l*.5-.55)*3.2,0,1),s=.9+t1*.2;TB[0]=lerp(255,92,k)*s;TB[1]=lerp(168-l*70,34,k)*s;TB[2]=lerp(52,24,k)*s;TB[3]=255;return}}
 if(h<.02&&Q.led){const d=clamp((.02-h)*1.2,0,1),c=abs(tk(x*5,y*5+30)-.5)<.012||abs(t3-.47)<.004?1:0;r=lerp(206,138,d)+(t2-.5)*26;g=lerp(220,168,d)+(t2-.5)*22;b=lerp(232,192,d)+(t2-.5)*18;if(c){r+=40;g+=36;b+=30}TB[0]=r;TB[1]=g;TB[2]=b;TB[3]=255;return}
 if(h<.02){/* more: prozirno, ispod se miču valovi */const d=.02-h,w=d+(t2-.5)*.12,p=exp(-max(0,d)*2.0),pj=clamp(1-(w-.005)*16,0,1);const gr=d<.9?max(0,t3-.52)*2.2*p:0;r=lerp(16,104,p)+(t3-.5)*10;g=lerp(70,176,p)+(t3-.5)*14;b=lerp(102,172,p)+(t3-.5)*12;r=lerp(r,58,gr);g=lerp(g,104,gr);b=lerp(b,96,gr);a=lerp(205,222,p);if(pj>0){r=lerp(r,238,pj*.85);g=lerp(g,244,pj*.85);b=lerp(b,240,pj*.85);a=lerp(a,255,pj)}
  if(Q.vo){const[D,P,A]=Q.vo;r=lerp(D[0],P[0],p)+(t3-.5)*12;g=lerp(D[1],P[1],p)+(t3-.5)*12;b=lerp(D[2],P[2],p)+(t3-.5)*8;a=A;if(pj>.2){const q=(pj-.2)*.4;r=lerp(r,200,q);g=lerp(g,196,q);b=lerp(b,160,q)}}
  TB[0]=r;TB[1]=g;TB[2]=b;TB[3]=a;return}
 const L=uz(S.SV,x,y),nz=uz(S.NZ,x,y),n=t3*.6+t2*.4;
 /* trava u tri tona */
 let k=clamp((n-.36)*3.6,0,1);r=lerp(Q.t1[0],Q.t2[0],k);g=lerp(Q.t1[1],Q.t2[1],k);b=lerp(Q.t1[2],Q.t2[2],k);k=clamp((tk(x*3.3+50,y*3.3)-.56)*5,0,1)*.7;r=lerp(r,Q.t3[0],k);g=lerp(g,Q.t3[1],k);b=lerp(b,Q.t3[2],k);if(S.m.trava){r*=S.m.trava[0];g*=S.m.trava[1];b*=S.m.trava[2]}let sit=Q.bijelo?.95+t1*.1:.86+t1*.28;if(Q.valovi)sit*=.96+.07*sin((x*1.1-y*.5)*5+t3*16+sin(y*.7)*1.5)*clamp((nz-.9)*12,0,1);
 for(const o of S.m.oaze||[]){const d=hypot(x-o[0],y-o[1])/o[2];if(d<1.15){k=clamp((1.1-d)*3+(t2-.5)*1.6,0,1);r=lerp(r,104,k);g=lerp(g,122,k);b=lerp(b,62,k)}}
 if(h>Q.hv){k=clamp((h-Q.hv)*.35+(t2-.5),0,1)*Q.jv;r=lerp(r,Q.vis[0],k);g=lerp(g,Q.vis[1],k);b=lerp(b,Q.vis[2],k)}
 /* stijena na strmini, s naslagama po visini */
 k=clamp((.90+(t2-.5)*.14-nz)*9,0,1);if(k>0){const s=tk(h*70+x*3,(x-y)*9+h*20),q=.70+.5*s+.1*t1;r=lerp(r,Q.st[0]*q,k);g=lerp(g,Q.st[1]*q,k);b=lerp(b,Q.st[2]*q,k)}
 if(Q.snijegOd&&h>Q.snijegOd-1){k=clamp((h-Q.snijegOd)*.9+(t2-.5)*1.6,0,1)*clamp((nz-.62)*6,0,1);r=lerp(r,232,k);g=lerp(g,238,k);b=lerp(b,244,k)}
 /* pijesak */
 k=clamp((.235+(t2-.5)*.16-h)*14,0,1);if(k>0&&nz>.8){r=lerp(r,Q.pi[0],k);g=lerp(g,Q.pi[1],k);b=lerp(b,Q.pi[2],k);if(h<.065){const q=.80+h*3;r*=q;g*=q;b*=q}sit=lerp(sit,.94+t1*.12,k)}
 k=uz(S.DI,x,y);if(k>0){k=clamp(k*1.9-t2*1.3,0,1)*.8;r=lerp(r,Q.ze[0],k);g=lerp(g,Q.ze[1],k);b=lerp(b,Q.ze[2],k)}
 /* polja i stajanka */
 const pi=S.PL[floor((y+RUB)*RG+.5)*G+floor((x+RUB)*RG+.5)];
 if(pi){const p=S.plohe[pi-1],u=(x-p.x)*p.c+(y-p.y)*p.s,v=(y-p.y)*p.c-(x-p.x)*p.s,e=min(p.w-abs(u),p.d-abs(v));
  if(p.v===8){if(e>0){const q=.9+t1*.12+(t2-.5)*.2;r=158*q;g=156*q;b=146*q;sit=1;if(((u+50)%1.6)<.035||((v+50.3)%1.6)<.035){r*=.82;g*=.82;b*=.82}if(t3>.62){r*=.9;g*=.88;b*=.86}}}
  else if(p.v===9){if(e>0){const q=.93+t1*.1+(t2-.5)*.16;r=166*q;g=166*q;b=158*q;sit=1;if(((u+50)%1.3)<.035||((v+50.3)%1.3)<.035){r*=.84;g*=.84;b*=.84}if(e<.16&&e>.08){r=208;g=170;b=62}
    const X=x-S.pad[0],Y=y-S.pad[1],o=hypot(X,Y);if(o<1.75){const q=.9+t1*.1;r=96*q;g=101*q;b=104*q;const A=(X-Y)*.7071,B=(X+Y)*.7071;if((o>1.5&&o<1.64)||(abs(abs(A)-.42)<.085&&abs(B)<.72)||(abs(B)<.085&&abs(A)<.42)){r=232;g=226;b=206}}}}
  else{e>0&&(k=clamp(e*8+(t2-.5)*1.5,0,1),sit=1);if(e>0){const br=sin(v*17),q=.9+t1*.2;let R,Gg,B;if(p.v===0){R=196+br*16;Gg=170+br*14;B=88+br*10}else if(p.v===1){R=126+br*22;Gg=96+br*18;B=64+br*12}else{const z=br>-.1;R=z?92:138;Gg=z?124:112;B=z?56:78}r=lerp(r,R*q,k);g=lerp(g,Gg*q,k);b=lerp(b,B*q,k)}}}
 /* ceste */
 const c=uz(S.CD,x,y);if(c<1.7&&pi!==S.plohe.length){const w=c+(t2-.5)*.25;if(S.CZ[floor((y+RUB)*RG+.5)*G+floor((x+RUB)*RG+.5)]>1.5){k=clamp((1.5-w)*4,0,1);const q=.85+t1*.3;r=lerp(r,128*q,k);g=lerp(g,122*q,k);b=lerp(b,118*q,k);if(c<.92&&uz(S.CL,x,y)%.42<.17){r=92;g=72;b=56}if(abs(c-.56)<.075){r=176;g=178;b=184}}else if(uz(S.CZ,x,y)>.5){k=clamp((1.15-w)*5,0,1);const q=.88+t1*.2-(abs(c-.5)<.18?.1:0);r=lerp(r,182*q,k);g=lerp(g,160*q,k);b=lerp(b,118*q,k)}else{k=clamp((1.6-w)*4,0,1)*.75;r=lerp(r,170,k);g=lerp(g,158,k);b=lerp(b,126,k);k=clamp((1-c)*16,0,1);const q=.92+t1*.14+(abs(c-.5)<.14?.05:0);r=lerp(r,98*q,k);g=lerp(g,99*q,k);b=lerp(b,98*q,k);if(c<.075&&uz(S.CL,x,y)%1.5<.75||(c>.8&&c<.89)){r=lerp(r,222,.8);g=lerp(g,218,.8);b=lerp(b,200,.8)}}}
 const q=L*sit;TB[0]=r*q*1.02;TB[1]=g*q;TB[2]=b*q*(1.08-.08*L);TB[3]=255}

/* komad tla 512×512, računa se po stupcima da ne zastane slika */
function noviKomad(S,cx,cy){const k={cx,cy,px:0,img:null,c:platno(KOM,KOM),gotov:false,t:0};k.g=k.c.getContext('2d');k.img=k.g.createImageData(KOM,KOM);S.kom.set(cx+','+cy,k);return k}
function racunaj(S,k,rok){if(k.gotov)return true;const D=k.img.data,X0=k.cx*KOM,Y0=k.cy*KOM;for(;k.px<KOM;){const u=(X0+k.px+.5)/PX;let s0=Y0/PY,F0,s1,F1;const F=s=>16*s-PZ*max(0,uz(S.H,(s+u)/2,(s-u)/2));F0=F(s0);s1=s0;F1=F0;
  for(let j=0,o=k.px*4;j<KOM;j++,o+=KOM*4){const Y=Y0+j+.5;let n=0;while(F1<Y&&n++<200){s0=s1;F0=F1;s1+=clamp((Y-F1)/20,.05,.6);F1=F(s1)}const t=F1>F0?clamp((Y-F0)/(F1-F0),0,1):1,s=s0+(s1-s0)*t;bojaTla(S,(s+u)/2,(s-u)/2);D[o]=TB[0];D[o+1]=TB[1];D[o+2]=TB[2];D[o+3]=TB[3]}
  k.px++;if((k.px&7)===0&&performance.now()>rok)break}
 if(k.px>=KOM){k.g.putImageData(k.img,0,0);k.img=null;k.gotov=true}return k.gotov}

/* ---------- more i oblaci ---------- */
let VAL,OBL;
function napraviMore(){const w=512,h=256;VAL=[1,2].map(z=>{const c=platno(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),q=slucaj(z*99),v=[];for(let i=0;i<16;i++){const a=round((q()-.5)*(i<6?10:22)),b=round((i<6?5:11)+q()*9);v.push([a,b,q()*6.3,1/(1+i*.12)])}
  for(let y=0,o=0;y<h;y++)for(let x=0;x<w;x++,o+=4){let s=0;for(const[a,b,f,k]of v)s+=k*sin(2*PI*(a*x/w+b*y/h)+f);s/=3.2;const t=max(0,s-.55);if(z===1){im.data[o]=34+s*16+t*190;im.data[o+1]=98+s*24+t*190;im.data[o+2]=128+s*24+t*180;im.data[o+3]=255}else{im.data[o]=im.data[o+1]=im.data[o+2]=255;im.data[o+3]=clamp(t*300,0,190)}}g.putImageData(im,0,0);return c});
 OBL=platno(512,256);const g=OBL.getContext('2d'),im=g.createImageData(512,256);for(let y=0,o=3;y<256;y++)for(let x=0;x<512;x++,o+=4){const n=TK[(y*2)*TS+x]*.3;let s=0;for(const[a,b,f]of[[1,1,0],[2,-1,2],[-1,2,4],[3,1,1],[1,3,5],[-3,2,3]])s+=sin(2*PI*(a*x/512+b*y/256)+f);im.data[o]=clamp((s*.2+n-.28)*190,0,62)}g.putImageData(im,0,0)}

/* mala karta: dijamant, gore je gore na ekranu */
function malaKarta(S){const k=.8,w=2*N*k,h=N*k,c=platno(w*2,h*2),g=c.getContext('2d'),im=g.createImageData(c.width,c.height);for(let j=0,o=0;j<c.height;j++)for(let i=0;i<c.width;i++,o+=4){const a=(i/2-w/2)/k,b=j/2/k*2,x=(a+b)/2,y=(b-a)/2;if(x<0||y<0||x>N||y>N)continue;const H=uz(S.H,x,y),L=uz(S.SV,x,y);let r,G_,B;if(H<.02){const p=exp(H*2);r=lerp(24,86,p);G_=lerp(66,140,p);B=lerp(92,148,p);if(S.bio.led){r=150;G_=178;B=200}else if(S.bio.vo){r=84;G_=108;B=84}}else{[r,G_,B]=S.bio.mapa.map(v=>v*L);if(S.LV&&uz(S.LV,x,y)<1){r=255;G_=120;B=40}if(uz(S.CD,x,y)<1.5){r=214;G_=206;B=180}}im.data[o]=r;im.data[o+1]=G_;im.data[o+2]=B;im.data[o+3]=255}g.putImageData(im,0,0);g.fillStyle='#7a3c2a';for(const p of S.pred)if(p.r>=.9&&p.v!=='mol')g.fillRect((w/2+(p.x-p.y)*k)*2-2,(p.x+p.y)*k-1.5,4,3);return{c,w,h,k}}
