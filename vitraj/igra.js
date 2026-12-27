'use strict';
// Pravila igre Vitraj, bez DOM-a.
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const BOJA=5,MAXI=3;
// oblici prozora: # je mjesto za staklo
const PROZORI={
 kvadrat:Array(8).fill('########'),
 osmerokut:['..####..','.######.','########','########','########','########','.######.','..####..'],
 luk:['...##...','..####..','.######.','########','########','########','########','########'],
 krizno:['..####..','..####..','########','########','########','########','..####..','..####..'],
 okno:['########','########','########','###..###','###..###','########','########','########'],
 rozeta:['..#####..','.#######.','#########','#########','####.####','#########','#########','.#######.','..#####..'],
 dvokrilni:['####.####','####.####','####.####','#########','#########','####.####','####.####','####.####'],
 stube:['#####...','######..','#######.','########','########','.#######','..######','...#####'],
 vrata:['..#####..','.#######.','#########','#########','###...###','###...###','###...###','###...###'],
 klepsidra:['########','########','.######.','..####..','..####..','.######.','########','########'],
 cetiri:['####.####','####.####','####.####','####.####','.........','####.####','####.####','####.####','####.####'],
 leptir:['###...###','####.####','#########','#########','.#######.','#########','#########','####.####','###...###']};
const DIJELOVI=[{n:'Radionica',o:'Nauči slagati staklo i puniti redove.',p:['kvadrat','osmerokut','luk']},{n:'Kapelica',o:'Prozori s uglovima i stare olovne spojnice.',p:['krizno','okno','luk','osmerokut']},{n:'Knjižnica',o:'Više dragulja i kraći redovi.',p:['stube','dvokrilni','rozeta','kvadrat']},{n:'Dvorana',o:'Veliki komadi i puno olova.',p:['vrata','klepsidra','okno','rozeta']},{n:'Katedrala',o:'Najteži prozori, za prave majstore.',p:['leptir','cetiri','dvokrilni','klepsidra','stube']}];
const oblik=s=>{const a=[];s.split('/').forEach((r,y)=>[...r].forEach((c,x)=>c=='#'&&a.push([x,y])));return a};
// [oblik, učestalost na početku, učestalost na kraju]
const KOMADI=[['#',3,2],['##',6,3],['###',7,5],['####',4,5],['#####',1.500,3.500],['##/##',7,5],['###/###',3,5],['###/###/###',.6,3],['#./##',7,5],['#../###',5,5],['..#/###',5,5],['.#./###',4,5],['.##/##.',3,4],['##./.##',3,4],['#../#../###',1.500,4],['.#./###/.#.',.5,2],['#./.#',1,2]].map(([s,a,b])=>({o:oblik(s),a,b}));
const okreni=o=>{const h=Math.max(...o.map(c=>c[1]));return o.map(([x,y])=>[h-y,x])};
const mjere=o=>[Math.max(...o.map(c=>c[0]))+1,Math.max(...o.map(c=>c[1]))+1];
// nizovi: neprekinuti dijelovi reda ili stupca, najmanje tri polja
const nizCache={};function nizovi(p){if(nizCache[p])return nizCache[p];const M=PROZORI[p],h=M.length,w=M[0].length,N=[];const go=(n,m,f)=>{for(let i=0;i<n;i++){let r=[];for(let j=0;j<=m;j++){const[x,y]=f(i,j);if(j<m&&M[y][x]=='#')r.push(y*w+x);else{if(r.length>2)N.push(r);r=[]}}}};go(h,w,(i,j)=>[j,i]);go(w,h,(i,j)=>[i,j]);return nizCache[p]=N}
// PAR (broj komada) i popust težine izmjereni su simulacijom, u razine.js
function razina(n){const d=Math.floor(n/20),j=n%20,R=rng(n*7919+13),P=DIJELOVI[d].p,t=n/99,p=n<3?'kvadrat':P[j%P.length],k=1-(typeof POPUST=='undefined'?0:POPUST[n]||0),v=n<3?0:n<5?1:j%5==4?3:j%3;
 const c={lin:0,gem:0,olo:0};if(v==0||v==3)c.lin=Math.round((v?.6:1)*(6+j*.55+d*3)*k);if(v==1||v==3)c.gem=Math.max(2,Math.round((v?.6:1)*(5+j*.4+d*2.4)*k));if(v==2||v==3)c.olo=Math.max(2,Math.round((v?.6:1)*(5+j*.35+d*2.2)*k));
 return{n,p,c,t,staklo:Math.round((n<2?0:4+t*9)*k),R}}
function novaIgra(n){const r=n<0?{p:'kvadrat',c:{lin:0,gem:0,olo:0},t:.15,staklo:0,R:Math.random}:razina(n),M=PROZORI[r.p],w=M[0].length,h=M.length,G={n,p:r.p,w,h,t:r.t,cilj:r.c,ima:{lin:0,gem:0,olo:0},cell:Array(w*h).fill(null),mask:M.join('').split('').map(c=>c=='#'),tray:[],iskre:1,komada:0,bod:0,niz:0,over:null};
 const free=[...G.mask.keys()].filter(i=>G.mask[i]&&nizovi(r.p).some(a=>a.includes(i))),stavi=o=>{const i=free.splice(Math.floor(r.R()*free.length),1)[0];if(i!=null)G.cell[i]={c:Math.floor(r.R()*BOJA),...o}};
 for(let i=0;i<r.c.olo;i++)stavi({l:1});for(let i=0;i<Math.ceil(r.c.gem/3);i++)stavi({g:1});for(let i=0;i<r.staklo;i++)stavi({});
 podijeli(G);return G}
const stane=(G,o,x,y,C=G.cell)=>o.every(([a,b])=>{const X=x+a,Y=y+b,i=Y*G.w+X;return X>=0&&Y>=0&&X<G.w&&Y<G.h&&G.mask[i]&&!C[i]});
function mjesta(G,o,C){const a=[];for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++)if(stane(G,o,x,y,C))a.push([x,y]);return a}
const puni=(G,C)=>nizovi(G.p).filter(r=>r.every(i=>C[i]));
function probaj(G,C,o,x,y){const D=C.slice();for(const[a,b]of o)D[(y+b)*G.w+x+a]={c:0};for(const i of new Set(puni(G,D).flat()))D[i]=D[i].l?{c:D[i].c}:null;return D}
// postoji li redoslijed kojim svi komadi stanu
function rjesivo(G,L){let b=260;const go=(C,L)=>{if(!L.length)return true;for(let i=0;i<L.length;i++){const M=mjesta(G,L[i],C),s=Math.max(1,M.length>>3);for(let k=0;k<M.length;k+=s){if(b--<0)return false;if(go(probaj(G,C,L[i],...M[k]),L.filter((_,j)=>j!=i)))return true}}return false};return go(G.cell,L)}
function komad(G,mali){const t=G.n<0?Math.min(1,.15+G.komada/220):G.t,W=KOMADI.map(k=>mali&&k.o.length>3?0:k.a+(k.b-k.a)*t);let q=Math.random()*W.reduce((a,b)=>a+b),i=0;while((q-=W[i])>0&&i<W.length-1)i++;let o=KOMADI[i].o;for(let r=Math.floor(Math.random()*4);r--;)o=okreni(o);return{o,c:Math.floor(Math.random()*BOJA),r:0,g:-1}}
function podijeli(G){let T;for(let k=0;k<24;k++){T=[0,1,2].map(()=>komad(G,k>15));if(rjesivo(G,T.map(k=>k.o)))break}
 let g=G.cilj.gem-G.ima.gem-G.cell.filter(c=>c&&c.g).length;for(const k of T)if(g>0&&Math.random()<.6){k.g=Math.floor(Math.random()*k.o.length);g--}G.tray=T}
const okrenut=(k,r)=>{let o=k.o;for(;r--;)o=okreni(o);return o};
const trenutni=k=>okrenut(k,k.r);
// okretanje se plaća iskrom tek kad se okrenuti komad postavi
const simetrican=k=>{const f=o=>o.map(String).sort().join();return f(trenutni(k))==f(k.o)};
const platiti=k=>k.r&&!simetrican(k)?1:0;
const imaPoteza=G=>G.tray.some(k=>k&&[0,1,2,3].some(r=>(!r||G.iskre>0)&&mjesta(G,okrenut(k,r)).length));
function postavi(G,i,x,y){const k=G.tray[i],o=k&&trenutni(k);if(!k||G.over||!stane(G,o,x,y)||platiti(k)>G.iskre)return null;G.iskre-=platiti(k);const nova=[];
 o.forEach(([a,b],j)=>{const q=(y+b)*G.w+x+a;G.cell[q]={c:k.c,...(j==k.g?{g:1}:{})};nova.push(q)});G.tray[i]=null;G.komada++;G.bod+=o.length;
 const L=puni(G,G.cell),skup=new Set(L.flat()),nestalo=[],puklo=[];let iskra=0;
 for(const r of L){const n=Array(BOJA).fill(0);for(const q of r)n[G.cell[q].c]++;if(Math.max(...n)*2>r.length)iskra++}
 for(const q of skup){const c=G.cell[q];if(c.l){puklo.push(q);G.ima.olo++;G.cell[q]={c:c.c}}else{nestalo.push([q,c]);if(c.g)G.ima.gem++;G.cell[q]=null}}
 if(L.length){G.niz++;G.ima.lin+=L.length;G.bod+=10*L.length*L.length*G.niz}else G.niz=0;const prije=G.iskre;G.iskre=Math.min(MAXI,G.iskre+iskra);
 const c=G.cilj;if(G.n>=0&&['lin','gem','olo'].every(z=>G.ima[z]>=c[z]))G.over='win';else{if(G.tray.every(k=>!k))podijeli(G);if(!imaPoteza(G))G.over='lose'}
 return{nova,L,nestalo,puklo,iskra:G.iskre-prije}}
const zvjezdice=(n,k)=>k<=PAR[n]?3:k<=PAR[n]*1.5?2:1;
