'use strict';
// Pravila i računalni protivnici. Sve je čisti račun bez prikaza, pa se može simulirati.
const N=25,CILJ=15,POC_CETA={3:24,4:20,5:17},rnd=n=>Math.floor(Math.random()*n);
const moj=(G,p)=>G.o.reduce((s,q)=>s+(q==p),0),cete=(G,p)=>G.a.reduce((s,n,i)=>s+(G.o[i]==p?n:0),0),drzi=(G,p,r)=>KRAJ.every(k=>k.p!=r||G.o[k.i]==p);
const prihod=(G,p)=>Math.max(3,Math.floor(moj(G,p)/3))+POKR.reduce((s,r,i)=>s+(drzi(G,p,i)?r.b:0),0);

// vjerojatnost da a četa napadača (sve osim jedne koja ostaje) pobijedi d obrambenih, i koliko ih u prosjeku preživi
const KOC={};for(let a=1;a<4;a++)for(let d=1;d<3;d++){const R={};let u=0;const f=(L,n)=>{if(!n){const A=L.slice(0,a).sort((x,y)=>y-x),D=L.slice(a).sort((x,y)=>y-x);let g=0;for(let i=0;i<Math.min(a,d);i++)if(A[i]<=D[i])g++;R[g]=(R[g]||0)+1;u++;return}for(let i=1;i<7;i++)f([...L,i],n-1)};f([],a+d);KOC[a+''+d]=[0,1,2].map(g=>(R[g]||0)/u)}
const MX=60,PP=[],PA=[],PD=[];for(let a=0;a<=MX;a++){PP.push([]);PA.push([]);PD.push([]);for(let d=0;d<=MX;d++){if(!d){PP[a][d]=1;PA[a][d]=a;PD[a][d]=0;continue}if(!a){PP[a][d]=0;PA[a][d]=0;PD[a][d]=d;continue}const x=Math.min(3,a),y=Math.min(2,d),m=Math.min(x,y);let p=0,q=0,r=0;KOC[x+''+y].forEach((w,g)=>{if(!w)return;const A=a-g,D=d-(m-g);p+=w*PP[A][D];q+=w*PA[A][D];r+=w*PD[A][D]});PP[a][d]=p;PA[a][d]=q;PD[a][d]=r}}
const uzak=(a,d)=>{const m=Math.max(a,d);if(m<=MX)return[Math.max(0,a),d];const f=MX/m;return[Math.floor(a*f),Math.ceil(d*f)]};
const izgled=(a,d)=>{const[x,y]=uzak(a,d);return PP[x][y]},prezivi=(a,d)=>{const[x,y]=uzak(a,d);return PP[x][y]?PA[x][y]/PP[x][y]*Math.max(1,a/Math.max(1,x)):0},ostane=(a,d)=>{const[x,y]=uzak(a,d);return PP[x][y]<1?PD[x][y]/(1-PP[x][y]):1};

// zadaci: [vrsta, podatak]. p: dvije pokrajine, i: izbaci igrača, r: krajevi s barem dvije čete
const ZAD=[['p',2,0],['p',2,3],['p',1,0],['p',1,3],['p',4,0],['p',4,2],['r',12]];
function stigao(G,p,z=G.z&&G.z[p]){if(moj(G,p)==N)return true;if(!z)return moj(G,p)>=CILJ;
 if(z[0]=='p')return drzi(G,p,z[1])&&drzi(G,p,z[2]);if(z[0]=='i')return!G.ziv[z[1]]&&G.ubio[z[1]]==p;return G.o.reduce((s,q,i)=>s+(q==p&&G.a[i]>1),0)>=z[1]}
const odmah=(G,p)=>stigao(G,p)&&(moj(G,p)==N||!!(G.z&&G.z[p]&&G.z[p][0]=='i'));
function napredak(G,p,z=G.z&&G.z[p]){if(!z)return moj(G,p)/CILJ;if(z[0]=='p'){let n=0,s=0;for(const k of KRAJ)if(k.p==z[1]||k.p==z[2]){n++;s+=G.o[k.i]==p}return s/n}if(z[0]=='i')return 1-Math.min(1,(moj(G,z[1])*2+cete(G,z[1])/2)/24);return G.o.reduce((s,q,i)=>s+(q==p?(G.a[i]>1?1:.6):0),0)/z[1]}

function novaIgra({n=4,tez=1,nac=0,tezine}){const G={n,nac,tez:Array.from({length:n},(_,i)=>tezine?tezine[i]:i?tez:-1),o:[],a:Array(N).fill(1),k:Array.from({length:n},()=>[]),ziv:Array(n).fill(true),ubio:{},f:0,osv:false,sel:null,kolo:1,kraj:null,z:null};
 G.prvi=G.t=rnd(n);const R=KRAJ.map(k=>k.i);for(let i=N-1;i>0;i--){const j=rnd(i+1);[R[i],R[j]]=[R[j],R[i]]}
 // zadnji u krugu dobivaju ostatak krajeva i četu više jer kasnije dolaze na red
 R.forEach((x,i)=>G.o[x]=(G.t+n-1-i%n)%n);
 for(let i=0;i<n;i++){const p=(G.t+i)%n,M=KRAJ.filter(k=>G.o[k.i]==p).map(k=>k.i);let m=POC_CETA[n]+i-M.length;while(m-->0)G.a[M[rnd(M.length)]]++}
 if(nac){const Z=ZAD.slice();for(let i=Z.length-1;i>0;i--){const j=rnd(i+1);[Z[i],Z[j]]=[Z[j],Z[i]]}G.z=Array.from({length:n},(_,p)=>Math.random()<.2?['i',(p+1+rnd(n-1))%n]:Z[p])}
 G.r=prihod(G,G.t);return G}

// karte: tri iste vrijede 6, tri različite 8
function trojka(K){const I=[0,1,2].map(v=>K.map((k,i)=>k==v?i:-1).filter(i=>i>=0));if(I.every(l=>l.length))return{i:I.map(l=>l[0]),v:8};const l=I.find(l=>l.length>2);return l?{i:l.slice(0,3),v:6}:null}
const povezani=(G,x)=>{const V=[x];for(const v of V)for(const s of SUS[v])if(G.o[s]==G.o[x]&&!V.includes(s))V.push(s);return V};

// jedan potez; vraća što se dogodilo da prikaz to može odigrati
function izvedi(G,k){const p=G.t;switch(k.t){
 case'karte':{const s=trojka(G.k[p]);if(!s||G.f)return null;G.k[p]=G.k[p].filter((_,i)=>!s.i.includes(i));G.r+=s.v;return{v:s.v}}
 case'poj':{const n=Math.min(k.n,G.r);if(G.f||n<1||G.o[k.x]!=p)return null;G.a[k.x]+=n;G.r-=n;if(!G.r)G.f=1;return{n}}
 case'nap':{const{x,y}=k;if(G.f!=1||G.sel||G.o[x]!=p||G.o[y]==p||G.a[x]<2||!SUS[x].includes(y))return null;const L=[],b=G.o[y];
  do{const A=Array.from({length:Math.min(3,G.a[x]-1)},()=>1+rnd(6)).sort((u,v)=>v-u),D=Array.from({length:Math.min(2,G.a[y])},()=>1+rnd(6)).sort((u,v)=>v-u);let g=0,h=0;for(let i=0;i<Math.min(A.length,D.length);i++)A[i]>D[i]?h++:g++;G.a[x]-=g;G.a[y]-=h;L.push({A,D,a:G.a[x],d:G.a[y]})}while(!k.krug&&G.a[y]&&G.a[x]>1);
  const e={L,b,pad:!G.a[y],izb:-1};if(e.pad){G.o[y]=p;G.a[x]--;G.a[y]=1;G.osv=true;if(!moj(G,b)){G.ziv[b]=false;G.ubio[b]=p;e.izb=b;G.k[p].push(...G.k[b]);G.k[b]=[]}if(odmah(G,p))G.kraj=p;else if(G.a[x]>1)G.sel={x,y}}
  // ako netko drugi izbaci tvoju metu, zadatak postaje 15 krajeva
  if(e.izb>=0&&G.z)G.z.forEach((z,q)=>{if(z&&z[0]=='i'&&z[1]==e.izb&&q!=p){G.z[q]=null}});
  return e}
 case'sel':{if(!G.sel)return null;const{x,y}=G.sel,n=Math.max(0,Math.min(k.n,G.a[x]-1));G.a[x]-=n;G.a[y]+=n;G.sel=null;if(odmah(G,p))G.kraj=p;return{x,y,n}}
 case'prem':{if(G.f<1||G.sel||G.o[k.x]!=p||!povezani(G,k.x).includes(k.y)||k.x==k.y)return null;const n=Math.max(0,Math.min(k.n,G.a[k.x]-1));if(!n)return null;G.a[k.x]-=n;G.a[k.y]+=n;const e={n};if(odmah(G,p))G.kraj=p;else kraj(G);return e}
 case'dalje':if(G.f!=1||G.sel)return null;G.f=2;return{};
 case'kraj':if(!G.f||G.sel)return null;if(odmah(G,p))G.kraj=p;else kraj(G);return{}}}
function kraj(G){if(G.osv&&G.k[G.t].length<5)G.k[G.t].push(rnd(3));G.osv=false;do{G.t=(G.t+1)%G.n;if(G.t==G.prvi)G.kolo++}while(!G.ziv[G.t]);if(stigao(G,G.t)){G.kraj=G.t;return}G.f=0;G.r=prihod(G,G.t);while(G.k[G.t].length>4){const s=trojka(G.k[G.t]);G.k[G.t]=G.k[G.t].filter((_,i)=>!s.i.includes(i));G.r+=s.v}}

// ---- računalo ----
// težine su podešene tisućama partija: strpljiviji protivnik (viši prag za napad) pobjeđuje češće
const TEZ=[null,{pri:0,kr:1,dr:1.1,ar:.3,ka:2.4,tu:.12,sm:0,ci:7,cz:7,po:20,st:12,prag:.8,dub:2,sir:2},{pri:0,kr:.2,dr:1.1,ar:.6,ka:4,tu:.12,sm:1,ci:3,cz:7,po:20,st:12,prag:4,dub:4,sir:3}];
// vrijednost stanja za igrača p na kraju njegova poteza
function vrijedi(G,p,jak){if(odmah(G,p))return 500;const W=TEZ[jak];let v=0;const H=Array(N).fill(1),inc=[];for(let q=0;q<G.n;q++)inc[q]=G.ziv[q]?prihod(G,q):0;
 for(let i=0;i<N;i++){if(G.o[i]!=p){v-=G.a[i]*W.tu;continue}let pr=0,sk=0;for(const s of SUS[i])if(G.o[s]!=p){const t=G.a[s]+inc[G.o[s]]*W.pri;if(t>pr)pr=t;sk+=G.a[s]}
  const h=pr?1-izgled(Math.round(pr)-1,G.a[i]):1;H[i]=h;v+=W.kr+h*W.dr+G.a[i]*W.ar-(sk?0:G.a[i]>1?(G.a[i]-1)*.16:0)}
 for(let r=0;r<POKR.length;r++){let n=0,m=0,h=1,w={};for(const k of KRAJ)if(k.p==r){n++;const q=G.o[k.i];if(q==p){m++;h*=H[k.i]}else w[q]=(w[q]||0)+1}const b=POKR[r].b;v+=m==n?b*(.8+2.2*h):b*1.5*(m/n)**2;if(W.sm)for(const q in w)if(w[q]==n)v-=b*W.sm}
 const c=Math.min(1,napredak(G,p));v+=(G.z&&G.z[p]?W.cz:W.ci)*c*c;
 // cilj je dostignut: koliko je izgledno da izdrži krug, s rezervom krajeva preko cilja
 if(stigao(G,p)){let h=0,g=1;for(let i=0;i<N;i++)if(G.o[i]==p){h+=1-H[i];g*=H[i]}v+=W.po*(G.z&&G.z[p]?g:Math.max(g,Math.min(1,Math.exp((moj(G,p)-CILJ-h)*.6))))}
 for(let q=0;q<G.n;q++)if(q!=p&&G.ziv[q])if(stigao(G,q))v-=W.st+(G.z&&G.z[q]?0:4*(moj(G,q)-CILJ));
 for(let q=0;q<G.n;q++)if(q!=p&&!G.ziv[q])v+=G.ubio[q]==p?4:1;
 return v+(G.osv?W.ka:0)}
const kopija=G=>({...G,o:G.o.slice(),a:G.a.slice(),ziv:G.ziv.slice(),ubio:{...G.ubio}});
function zauzmi(G,p,x,y,sa){const S=kopija(G),b=S.o[y],ps=Math.max(1,Math.round(prezivi(S.a[x]-1,S.a[y])));S.o[y]=p;S.a[x]=1;S.a[y]=ps;if(sa&&ps>2){const h=Math.floor(ps/2);S.a[x]+=h;S.a[y]-=h}S.osv=true;if(!moj(S,b)){S.ziv[b]=false;S.ubio[b]=p}return S}
// najbolji niz osvajanja iz kraja x: vrijednost = očekivanje, uz mogućnost stajanja nakon svakog koraka
function niz(G,p,x,dub,sir,jak){const v0=vrijedi(G,p,jak);if(!dub||G.a[x]<2)return{v:v0};const C=[];for(const y of SUS[x])if(G.o[y]!=p){const P=izgled(G.a[x]-1,G.a[y]);if(P<.3)continue;const L=kopija(G);L.a[x]=1;L.a[y]=Math.max(1,Math.round(ostane(G.a[x]-1,G.a[y])));const S=zauzmi(G,p,x,y),vs=Math.max(vrijedi(S,p,jak),vrijedi(zauzmi(G,p,x,y,1),p,jak)),vl=vrijedi(L,p,jak);C.push({y,P,S,vs,vl,v:P*vs+(1-P)*vl})}
 C.sort((a,b)=>b.v-a.v);let n={v:v0};for(const k of C.slice(0,sir)){const d=niz(k.S,p,k.y,dub-1,Math.max(1,sir-1),jak).v,v=k.P*Math.max(d,k.vs)+(1-k.P)*k.vl;if(v>n.v)n={v,y:k.y,P:k.P}}return n}

function aiKorak(G){const p=G.t,T=G.tez[p],M=[];for(let i=0;i<N;i++)if(G.o[i]==p)M.push(i);const rubni=i=>SUS[i].some(s=>G.o[s]!=p),R=M.filter(rubni),jak=T,{dub,sir,prag}=TEZ[T]||{};
 if(G.f==0){const s=trojka(G.k[p]);if(s&&(T<2||G.k[p].length>3||s.v>6||G.r<5))return{t:'karte'};
  if(!T)return{t:'poj',x:R[rnd(R.length)],n:Math.max(1,Math.ceil(G.r/2))};
  let naj=null;for(const x of R){const S=kopija(G);S.a[x]+=G.r;const v=niz(S,p,x,dub,sir,jak).v;if(!naj||v>naj.v)naj={x,v}}
  return{t:'poj',x:naj.x,n:G.r}}
 if(G.sel){const{x,y}=G.sel,m=G.a[x]-1;if(!T)return{t:'sel',n:rubni(y)?m:0};let naj=null;for(const n of new Set([m,Math.ceil(m/2),Math.floor(m/4),0])){const S=kopija(G);S.a[x]-=n;S.a[y]+=n;const v=Math.max(niz(S,p,y,dub-1,sir,jak).v,niz(S,p,x,dub-1,sir,jak).v);if(!naj||v>naj.v)naj={n,v}}return{t:'sel',n:naj.n}}
 if(G.f==1){if(!T){const C=[];for(const x of R)for(const y of SUS[x])if(G.o[y]!=p&&G.a[x]>G.a[y]+1)C.push([x,y]);if(C.length&&Math.random()<(G.osv?.6:.9)){const[x,y]=C.sort((u,v)=>G.a[v[0]]-G.a[v[1]]-G.a[u[0]]+G.a[u[1]])[rnd(Math.min(2,C.length))];return{t:'nap',x,y}}return{t:'dalje'}}
  const v0=vrijedi(G,p,jak);let naj=null;for(const x of R)if(G.a[x]>1){const n=niz(G,p,x,dub,sir,jak);if(n.y!=null&&n.v>v0+prag&&(!naj||n.v>naj.v))naj={x,y:n.y,v:n.v}}
  return naj?{t:'nap',x:naj.x,y:naj.y}:{t:'dalje'}}
 // premještaj
 if(!T){const u=M.filter(i=>!rubni(i)&&G.a[i]>1);if(u.length){const x=u[0],c=povezani(G,x).filter(rubni);if(c.length)return{t:'prem',x,y:c[rnd(c.length)],n:G.a[x]-1}}return{t:'kraj'}}
 let naj=null;const v0=vrijedi(G,p,jak);for(const x of M)if(G.a[x]>1)for(const y of povezani(G,x))if(y!=x&&rubni(y))for(const n of new Set([G.a[x]-1,Math.ceil((G.a[x]-1)/2)])){const S=kopija(G);S.a[x]-=n;S.a[y]+=n;const v=vrijedi(S,p,jak);if(v>v0+.1&&(!naj||v>naj.v))naj={t:'prem',x,y,n,v}}
 return naj||{t:'kraj'}}
