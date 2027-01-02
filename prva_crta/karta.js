'use strict';
/* Geometrija mape. Točke su [u,v]: u je stupac na ekranu, v red, zbroj je paran. Polje: c=(u+v)/2, r=(v-u)/2. */
const T=48,TV=24,SIR=1280,VIS=640,BX=250,BY=210;
const iso=(x,y,z=0)=>[(x-y)*T,(x+y)*TV-z],uCR=([u,v])=>[(u+v)/2,(v-u)/2],kljuc=(c,r)=>c+','+r;
const uMapi=(c,r)=>Math.abs(c-r)<=12&&c+r>=2&&c+r<=25;
function sjeme(n){let a=n*2654435761>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const DUNKIRK={ime:'Dunkirk 1940.',tema:'ljeto',put:[[18,2],[9,11],[3,5],[-5,13],[1,19],[-2,22],[-10,14]],
 obala:v=>-11.3+.5*Math.sin(v*.45)+.25*Math.sin(v*1.2+1),pijesak:v=>-7.2+.7*Math.sin(v*.38+2)+.3*Math.sin(v*.9),
 // polja usjeva: [c0,r0,širina,dubina,vrsta]
 usjevi:[[7.5,-5.5,5,4,0],[2.5,-3.5,4,4,1],[-.5,1.5,3,3,2],[12.5,2.5,5,5,0],[12.5,8.5,4,4,1],[17.5,2.5,4,5,2],[6.5,4.5,3,4,2],[9.5,10.5,2,5,0],[13.5,-5.5,4,4,2],[14.5,13.5,5,4,2],[1.5,4.5,2,2,1]],
 rucno:[['mlin',4,2,2],['crkva',11,19,2],['kuca',8,20,2],['kuca',6,24,2],['kuca',-2,4,2],['kamion',-7,9,1],['sanduci',-8,18,1],['sanduci',-10,18,1],['camac',-10,8,1],['camac',-9,25,1],['kola',9,17,1],['bunar',4,26,1],['rublje',0,2,1],['putokaz',7,11,1],['olupina',-1,11,1],['olupina',9,5,1],...[-8,-5,-2,1,4,7,10,13].map(r=>['stup',12-r,12+r,1]),['sator',-9,20,2],['sator',-8.0,6,2]]};
function komad(t){
  const p=t.map(uCR),L=[p[0]];
  for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[i-1],p[i],p[i+1]],q=.9,A=Math.hypot(b[0]-a[0],b[1]-a[1]),C=Math.hypot(c[0]-b[0],c[1]-b[1]),P=[b[0]-(b[0]-a[0])/A*q,b[1]-(b[1]-a[1])/A*q],Q=[b[0]+(c[0]-b[0])/C*q,b[1]+(c[1]-b[1])/C*q];
    for(let k=0;k<=10;k++){const s=k/10,z=1-s;L.push([z*z*P[0]+2*z*s*b[0]+s*s*Q[0],z*z*P[1]+2*z*s*b[1]+s*s*Q[1]])}}
  L.push(p.at(-1));const d=[0];for(let i=1;i<L.length;i++)d.push(d[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));
  return{p,L,d,duz:d.at(-1)};
}
function naStazi(K,s){s=Math.max(0,Math.min(s,K.duz));let a=0,b=K.d.length-1;while(b-a>1){const m=a+b>>1;K.d[m]<=s?a=m:b=m}
  const P=K.L[a],Q=K.L[b],n=K.d[b]-K.d[a]||1,t=(s-K.d[a])/n;return{x:P[0]+(Q[0]-P[0])*t,y:P[1]+(Q[1]-P[1])*t,dx:(Q[0]-P[0])/n,dy:(Q[1]-P[1])/n}}
/* vel: koliko polja zauzima, vis: visina, tez: učestalost */
const RAZNO=[['drvo',1,58,5],['grm',1,20,4],['bala',1,20,1.6],['ograda',1,18,1.2],['zivica',1,22,1.8],['zidic',1,18,1.2],['kola',1,34,.4],['kuca',2,74,1.2],['gaj',2,66,3]];
/* M.put je jedna cesta, M.putevi više njih koje se spoje na kraju; ss je udaljenost polja po svakoj cesti */
function slozi(M){
  const staze=(M.putevi||[M.put]).map(komad),S=staze[0],put=new Map(),rekv=[],zauz=new Set(),R=sjeme(M.sjeme||40),RZN=M.razno||RAZNO;
  staze.forEach((S,st)=>{for(let i=1;i<S.p.length;i++){const[a,b]=[S.p[i-1],S.p[i]],n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));for(let j=0;j<=n;j++){const c=a[0]+(b[0]-a[0])*j/n,r=a[1]+(b[1]-a[1])*j/n,kl=kljuc(c,r);let P=put.get(kl);if(P&&P.ss[st]!=null)continue;
    let naj=9,q=0;for(let s=0;s<S.duz;s+=.1){const p=naStazi(S,s),d=Math.hypot(p.x-c,p.y-r);if(d<naj)naj=d,q=s}if(!P)put.set(kl,P={c,r,s:q,st,ss:[]});P.ss[st]=q}}});
  /* zajednički kraj svih cesta, mjeren od cilja */
  let trup=0;if(staze.length>1)for(const p of put.values())if(staze.every((S,i)=>p.ss[i]!=null))trup=Math.max(trup,S.duz-p.ss[0]);
  const rijeka=M.rijeka||(()=>false),led=[];if(M.rijeka)staze.forEach((S,st)=>{let o=null;for(let s=0;s<S.duz;s+=.1){const p=naStazi(S,s),n=rijeka(p.x,p.y);if(n){if(!o)led.push(o={st,s0:s,s1:s});o.s1=s}else o=null}});for(const o of led){const p=naStazi(staze[o.st],(o.s0+o.s1)/2);o.x=p.x;o.y=p.y;o.dx=p.dx;o.dy=p.dy}
  const most=M.most?led.splice(0)[0]:null;                 // ista rijeka, ali preko mosta umjesto leda
  const cilj=S.p.at(-1),pl=[...put.values()];
  const udalj=(c,r)=>Math.min(...pl.map(p=>Math.max(Math.abs(p.c-c),Math.abs(p.r-r))));
  const more=(c,r)=>M.obala?c-r<M.obala(c+r)+1:false,pij=(c,r)=>M.pijesak?c-r<M.pijesak(c+r):false;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)zauz.add(kljuc(cilj[0]+a,cilj[1]+b));if(M.tabor)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)zauz.add(kljuc(cilj[0]+M.tabor[0]+a,cilj[1]+M.tabor[1]+b));
  const moze=(c,r)=>!put.has(kljuc(c,r))&&!zauz.has(kljuc(c,r))&&!more(c,r)&&!rijeka(c,r);
  const stavi=(t,c,r,v,i)=>{rekv.push({t,c:c+(v-1)/2,r:r+(v-1)/2,v,i});for(let a=0;a<v;a++)for(let b=0;b<v;b++)zauz.add(kljuc(c+a,r+b))};
  for(const[t,u,v,w]of M.rucno){const c=Math.round((u+v)/2),r=Math.round((v-u)/2);stavi(t,c,r,w,Math.abs(u+v)%4)}
  /* zgrade koje igrač može srušiti: [u,v zgrade, u,v polja ceste] */
  const zgrade=(M.zgrade||[]).map(([u,v,a,b])=>{const[c,r]=uCR([u,v]),[x,y]=uCR([a,b]);for(const q of[0,1])for(const w of[0,1])zauz.add(kljuc(c+q,r+w));return{c:c+.5,r:r+.5,x,y}});
  /* ruševine uz cestu: zakloni za oružje, a dio polja je zatrpan */
  const rus=new Set();if(M.rusevine)for(const p of pl)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=p.c+a,r=p.r+b,kl=kljuc(c,r);if(!moze(c,r)||!uMapi(c,r)||rus.has(kl))continue;const h=((c*7+r*13)%10+10)%10;if(h<3)rus.add(kl);else if(h>6)stavi('hrpa',c,r,1,h%4)}
  const slob=(c,r,w)=>{for(let h=1;h<=7;h++)for(let d=-w;d<=w;d++){const u=c-r+d,v=c+r-h;if(!((u+v)&1)&&put.has(kljuc(...uCR([u,v]))))return(h-1)*TV+8}return 200};
  for(const w of[2,1])for(let v=-8;v<=35;v++)for(let u=-18;u<=18;u++){if((u+v)&1)continue;const[c,r]=uCR([u,v]),q=w>1?[[c,r],[c+1,r],[c,r+1],[c+1,r+1]]:[[c,r]];if(!q.every(p=>moze(...p)&&!pij(...p)))continue;
    const rub=!uMapi(c,r),d=Math.min(...q.map(p=>udalj(...p)));if(w>1&&d<3)continue;if(R()>(M.gust||[.42,.1,.04,.08,.16])[rub?0:w>1?1:d<2?2:d<3?3:4])continue;
    if(rus.has(kljuc(c,r)))continue;const l=RZN.filter(p=>p[1]==w&&p[2]<=slob(c,r,w));let z=l.reduce((a,p)=>a+p[3],0)*R();const p=l.find(p=>(z-=p[3])<=0);if(p)stavi(p[0],c,r,w,Math.floor(R()*4))}
  const polja=new Map();for(let v=2;v<=25;v++)for(let u=-12;u<=12;u++){if((u+v)&1)continue;const[c,r]=uCR([u,v]);if(moze(c,r))polja.set(kljuc(c,r),{c,r,rus:rus.has(kljuc(c,r))})}
  return{M,S,staze,trup,led,most,zgrade,rus,rijeka,put,rekv,polja,cilj,udalj,pij};
}
