'use strict';
// Pravila igre Radionica, bez DOM-a. Ploča ima W x H polja. Zupčanici stoje na mreži od pola polja,
// pa je njihovo središte u jedinicama od pola polja, a polumjer R je 1, 2 ili 3 (8, 16 ili 24 zuba).
// strane: 0 gore, 1 desno, 2 dolje, 3 lijevo
const DX=[0,1,0,-1],DY=[-1,0,1,0],OTPOR=6;
const EL='bzomGet',ZUP='gpcwmG';   // električni dijelovi (dva kraja) i dijelovi sa zupčanikom
const jeEl=i=>EL.includes(i.t),jeZup=i=>ZUP.includes(i.t);
const kraj=i=>[(3+(i.r||0))%4,(1+(i.r||0))%4]; // [minus, plus]
const sred=i=>i.t=='m'||i.t=='G'?[2*i.x+1,2*i.y+1,1]:[i.gx,i.gy,i.R];
const NOVI={b6:{t:'b',U:6},b12:{t:'b',U:12},z3:{t:'z',U:3},z6:{t:'z',U:6},o6:{t:'o',Om:6},o12:{t:'o',Om:12},m:{t:'m',U:6,n:60,M:20},G:{t:'G',U:6,min:60,M:10},g1:{t:'g',R:1},g2:{t:'g',R:2},g3:{t:'g',R:3},p:{t:'p',R:1,n:60,M:20},c:{t:'c',R:1,vr:'vent'},v:{t:'v'},u10:{t:'u',m:10},u20:{t:'u',m:20},u30:{t:'u',m:30}};
const prazno=()=>({k:[],w:{},rem:[],id:1});
const svi=(L,S)=>L.f.concat(S.k);
// polje na kojem dio stoji (zupčanici bez polja vraćaju null)
function polje(L,i){if(i.t=='v'){const g=L.g[i.b];return[g.x+i.s,g.y+1]}if(jeEl(i)||i.t=='#')return[i.x,i.y];return null}
const krugKv=(gx,gy,R,x0,y0,x1,y1)=>Math.hypot(gx-Math.max(x0,Math.min(gx,x1)),gy-Math.max(y0,Math.min(gy,y1)))<R-1e-6;
const uPloci=(L,x,y)=>x>=0&&y>=0&&x<L.W&&y<L.H;
const stalniOsl=L=>L.g.flatMap((g,b)=>g.p==null?[]:[{t:'v',b,s:g.p,id:'o'+b,st:1}]);
const zauzeto=(L,S,x,y)=>L.g.some(g=>y==g.y&&x>=g.x&&x<g.x+g.n)||svi(L,S).concat(stalniOsl(L)).some(i=>{const p=polje(L,i);return p&&p[0]==x&&p[1]==y});
const zica=(L,S,x,y)=>S.w[y*L.W+x]||0;
function zicaMoze(L,S,x,y){return uPloci(L,x,y)&&!zauzeto(L,S,x,y)&&!svi(L,S).some(i=>jeZup(i)&&krugKv(...sred(i),2*x+.5,2*y+.5,2*x+1.5,2*y+1.5))}
function moze(L,S,i){
 if(i.t=='v'){const g=L.g[i.b];if(!g||g.p!=null||i.s<0||i.s>=g.n||S.k.some(k=>k.t=='v'&&k.b==i.b))return false;const[x,y]=polje(L,i);return!zauzeto(L,S,x,y)&&!zica(L,S,x,y)}
 if(i.t=='u'){const g=L.g[i.b];return!!g&&i.s>=0&&i.s<g.n&&!g.ter.some(t=>t.s==i.s)&&!S.k.some(k=>k.t=='u'&&k.b==i.b&&k.s==i.s)}
 const A=svi(L,S);
 if(jeEl(i)){if(!uPloci(L,i.x,i.y)||zauzeto(L,S,i.x,i.y)||zica(L,S,i.x,i.y))return false;if(A.some(k=>jeZup(k)&&krugKv(...sred(k),2*i.x,2*i.y,2*i.x+2,2*i.y+2)))return false}
 if(jeZup(i)){const[a,b,R]=sred(i);if(a<R||b<R||a>2*L.W-R||b>2*L.H-R)return false;
  for(const k of A){if(jeZup(k)){const[c,d,Q]=sred(k);if(Math.hypot(a-c,b-d)<R+Q-1e-6)return false}const p=polje(L,k);if(p&&krugKv(a,b,R,2*p[0],2*p[1],2*p[0]+2,2*p[1]+2))return false}
  if(L.g.some(g=>krugKv(a,b,R,2*g.x,2*g.y,2*(g.x+g.n),2*g.y+4)))return false;
  for(const q in S.w){const x=q%L.W,y=Math.floor(q/L.W);if(krugKv(a,b,R,2*x+.5,2*y+.5,2*x+1.5,2*y+1.5))return false}}
 return true}

// STRUJA: svako polje sa žicom je čvor, a spojevi su mali otpori, pa svaka žica zna svoju struju
function struja(L,S,A,st){const cv=new Map,E=[],V=k=>{if(!cv.has(k))cv.set(k,cv.size);return cv.get(k)},na={};
 for(const i of A)if(jeEl(i))na[i.y*L.W+i.x]=i;
 const ulaz=(x,y,d)=>{if(!uPloci(L,x,y))return null;const q=y*L.W+x,i=na[q];if(i){const k=kraj(i).indexOf(d);return k<0?null:V(q+(k?'+':'-'))}return(S.w[q]||0)>>d&1?V(q+'w'):null};
 for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++)for(const d of[1,2]){const a=ulaz(x,y,d);if(a==null)continue;const b=ulaz(x+DX[d],y+DY[d],(d+2)%4);if(b!=null)E.push({a,b,g:1000,x,y,d})}
 for(const q in na){const i=na[q],a=V(q+'-'),b=V(q+'+');let g=0,I=0;if(i.t=='b'||i.t=='G'&&st.gen[i.id]){g=100;I=i.U*100}else if(i.t=='G')g=0;else if(i.t=='t')g=st.tip[i.id]?1000:0;else g=1/(i.Om||OTPOR);E.push({a,b,g,I,i})}
 const n=cv.size,M=Array.from({length:n},(_,k)=>{const r=new Float64Array(n+1);r[k]=1e-9;return r});
 for(const e of E){M[e.a][e.a]+=e.g;M[e.b][e.b]+=e.g;M[e.a][e.b]-=e.g;M[e.b][e.a]-=e.g;if(e.I){M[e.b][n]+=e.I;M[e.a][n]-=e.I}}
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];for(let r=c+1;r<n;r++){const f=M[r][c]/M[c][c];if(f)for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}
 const v=new Float64Array(n);for(let r=n-1;r>=0;r--){let s=M[r][n];for(let k=r+1;k<n;k++)s-=M[r][k]*v[k];v[r]=s/M[r][r]}
 const el={},vod=[];let kratki=null;for(const e of E){const u=v[e.b]-v[e.a];if(e.i){el[e.i.id]=u;if(e.I&&Math.abs(u*e.g-e.I)>15)kratki=e.i}else vod.push({x:e.x,y:e.y,d:e.d,i:-u*e.g})}
 return{el,vod,kratki}}

// VRTNJA: brzina je u okretajima u minuti, plus je udesno (u smjeru kazaljke)
const zahvat=(a,b)=>{const[x,y,R]=sred(a),[c,d,Q]=sred(b);return Math.abs(Math.hypot(x-c,y-d)-R-Q)<1e-6};
function vrtnja(L,S,A,izvor){const Z=A.filter(jeZup),n={},zag=[],slab=[],vid=new Set;
 for(const s of Z){if(vid.has(s.id)||!izvor(s))continue;const w={[s.id]:izvor(s)},Q=[s],sk=[];let lose=null;vid.add(s.id);
  while(Q.length){const a=Q.shift();sk.push(a);const iz=izvor(a);if(iz&&Math.abs(iz-w[a.id])>1e-6)lose=a;
   for(const b of Z){if(b==a)continue;const V=[];if(zahvat(a,b))V.push(-w[a.id]*sred(a)[2]/sred(b)[2]);if(S.rem.some(r=>r.includes(a.id)&&r.includes(b.id)))V.push(w[a.id]);
    for(const u of V)if(w[b.id]==null){w[b.id]=u;vid.add(b.id);Q.push(b)}else if(Math.abs(w[b.id]-u)>1e-6)lose=lose||b}}
  let P=0,T=0,naj=null;for(const a of sk){if(izvor(a))P+=a.M*Math.abs(w[a.id]);else if(a.M&&a.t!='m'){T+=a.M*Math.abs(w[a.id]);if(!naj||a.M>naj.M)naj=a}}
  if(lose){zag.push(lose);for(const a of sk)n[a.id]=0}else if(T>P+1e-6){slab.push({i:naj,ima:P/Math.abs(w[naj.id]),treba:T/Math.abs(w[naj.id])});for(const a of sk)n[a.id]=0}else for(const a of sk)n[a.id]=w[a.id]}
 return{n,zag,slab}}

const oslonac=(L,S,b)=>L.g[b].p??S.k.find(k=>k.t=='v'&&k.b==b)?.s;
function nagib(L,S,b,sile){const p=oslonac(L,S,b);if(p==null)return null;let m=0;for(const t of L.g[b].ter)m+=t.m*(t.s-p);for(const k of S.k)if(k.t=='u'&&k.b==b)m+=k.m*(k.s-p);for(const f of sile)if(f.b==b)m+=f.F*(f.s-p);return Math.sign(m)}
const dolje=(L,S,g,b,s)=>g[b]==null?0:Math.sign((s-oslonac(L,S,b))*g[b]); // 1 dolje, -1 gore

// Pokretanje: stanja se računaju jedno za drugim dok se stroj ne smiri.
function pokreni(L,S){const A=svi(L,S),faze=[];let st={gen:{},tip:{},sila:{},slob:{}},kljuc='',gr=null;
 for(let f=0;f<12;f++){const E=struja(L,S,A,st),ok=i=>Math.abs(E.el[i.id]||0)>=.9*i.U;
  const izvor=i=>i.t=='p'?(!i.koc||st.slob[i.id]?i.n:0):i.t=='m'&&ok(i)?i.n*Math.sign(E.el[i.id]):0;
  const V=vrtnja(L,S,A,izvor),sile=A.filter(i=>st.sila[i.id]),g=L.g.map((_,b)=>nagib(L,S,b,sile));
  faze.push({E,V,g,st});
  if(E.kratki){gr={v:'kratki',i:E.kratki};break}
  const izg=A.find(i=>'zme'.includes(i.t)&&Math.abs(E.el[i.id]||0)>1.1*i.U);if(izg){gr={v:'pregori',i:izg,u:Math.abs(E.el[izg.id])};break}
  if(V.zag.length){gr={v:'zaglavi',i:V.zag[0]};break}
  if(V.slab.length){gr={v:'slab',...V.slab[0]};break}
  const N={gen:{},tip:{},sila:{},slob:{}};
  for(const i of A){const n=V.n[i.id]||0;if(i.t=='G'&&Math.abs(n)>=i.min-1e-6)N.gen[i.id]=1;if(i.t=='t'&&dolje(L,S,g,i.b,i.s)>0)N.tip[i.id]=1;if(i.t=='w'&&n)N.sila[i.id]=1;if(i.t=='e'&&ok(i))N.sila[i.id]=1;if(i.koc&&dolje(L,S,g,i.koc.b,i.koc.s)<0)N.slob[i.id]=1}
  const k=JSON.stringify(N);if(k==JSON.stringify(st))break;st=N;if(f==11)gr={v:'titra'}}
 const Z=faze[faze.length-1];if(!gr)gr=manjka(L,S,Z);return{faze,gr,ok:!gr}}
// prvi neispunjeni cilj
function manjka(L,S,Z){const a=[];
 for(const i of L.f){if(i.t=='z'){const u=Math.abs(Z.E.el[i.id]||0);if(u<.9*i.U)a.push({v:'tamna',i,u})}
  if(i.t=='c'){const n=Z.V.n[i.id]||0;if(!n)a.push({v:'stoji',i});else if(i.n){if(Math.abs(Math.abs(n)-Math.abs(i.n))>1e-6)a.push({v:'brzina',i,n});else if(n*i.n<0)a.push({v:'smjer',i,n})}}}
 L.g.forEach((g,b)=>{if(!g.rav&&!g.ter.some(t=>t.gore))return;if(Z.g[b]==null)a.push({v:'oslonac',b});else if(g.rav){if(Z.g[b])a.push({v:'ravno',b})}else if(g.ter.some(t=>t.gore&&dolje(L,S,Z.g,b,t.s)>=0))a.push({v:'teret',b})});
 return a[0]||null}

// žica zadana početkom i smjerovima, npr. "2,3,RUUL"
function povuci(L,S,p){const[a,b,s]=p.split(',');let x=+a,y=+b;const ima=(x,y)=>L.f.concat(S.k).some(i=>jeEl(i)&&i.x==x&&i.y==y);for(const c of s){const d='URDL'.indexOf(c),q=y*L.W+x;if(!ima(x,y))S.w[q]=(S.w[q]||0)|1<<d;x+=DX[d];y+=DY[d];const r=y*L.W+x;if(!ima(x,y))S.w[r]=(S.w[r]||0)|1<<(d+2)%4}}
function slozi(L,r=L.r){const S=prazno();for(const[k,o]of r.k)S.k.push({...NOVI[k],k,...o,id:'k'+S.k.length});S.id=S.k.length;S.rem=(r.rem||[]).map(q=>q.slice());for(const p of r.w||[])povuci(L,S,p);return S}
const brojZica=S=>Object.keys(S.w).length,utrosak=S=>S.k.length+S.rem.length+brojZica(S);
