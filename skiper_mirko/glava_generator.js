'use strict';
/* Alat, igra ga ne učitava: slaže karte za glava_razine.js. Učitaj mirko.js, glava_igra.js i ovo, pa zovi nadji(sjeme, postavke, od, do). */
// put koji ne gleda valove, koćarice ni buru: ako i on prođe čist, karta je prelagana
function lakomisleno(z){const A=pripremi({...z,v:[],koc:[],bura:null,gas:0,sid:0}),r=rijesi(A,14);if(!r)return null;const L=pripremi(z);let S=pocetak(L),i=0;for(const q of r.put){const o=korak(L,S,q.a);if(!o)return{los:true,n:r.n};S=o.S;if(++i%KOR==0)S=krajPoteza(L,S).S;if(S.over)break}return{los:S.over!='luka'||S.trup<L.trup||S.ter<TER,n:r.n}}
function sagradi(sj,o){const R=slucaj(sj),W=7,H=o.H||11,ri=n=>Math.floor(R()*n),m=Array.from({length:H},()=>Array(W).fill('.')),tg=o.tegl||0,bx=1+ri(W-2),by=H-1-tg,lx=ri(W);m[by][bx]='B';m[0][lx]='L';const pr=(x,y)=>m[y]?.[x]=='.'&&!(Math.abs(x-bx)<2&&y>=by-1)&&!(Math.abs(x-lx)<2&&y<2);
 const stavi=(c,n,f)=>{for(let i=0,q=0;q<n&&i<90;i++){const x=ri(W),y=ri(H);if(pr(x,y)&&(!f||f(x,y))){m[y][x]=typeof c=='function'?c():c;q++}}};
 for(let i=0;i<(o.ot||0);i++){let x=ri(W),y=1+ri(H-3);const d=ri(2);for(let j=0;j<2+ri(2);j++){if(pr(x,y))m[y][x]='#';d?x++:y++}}
 stavi('#',o.hr||0);stavi('g',o.gr||0);stavi('*',o.mi||0);if(o.st)for(let i=0;i<o.st;i++){const d=ri(4),x=ri(W),y=2+ri(H-4);for(let j=0;j<3;j++){const a=x+DX[d]*j,b=y+DY[d]*j;if(pr(a,b))m[b][a]=STR[d]}}
 stavi('k',o.ka||0,(x,y)=>y>0&&y<H-1);const z={k:o.k,m:m.map(r=>r.join('')),p:12,v:[],koc:[]};
 for(let i=0;i<(o.va||0);i++){const d=(o.sm||[1,3,2,0])[ri((o.sm||[0,0,0,0]).length)],M=d%2?H:W,n=Math.min(M,d%2?3+ri(4):3+ri(3)),a=ri(M-n+1);z.v.push({d,a,n,s:Math.round(i*12/o.va+ri(2))%12})}
 for(let i=0,q=0;q<(o.ko||0)&&i<60;i++){const y=2+ri(H-4),x=ri(3),l=[3,4,6][ri(3)];if(x+l>=W)continue;let ok=true;for(let j=0;j<=l;j++)if('#Lk'.includes(m[y][x+j]))ok=false;if(!ok||z.koc.some(k=>k.y==y))continue;z.koc.push({x,y,d:1,l,s:ri(2*l)});q++}
 if(o.bu)z.bura=[1,3,1,3,0,2][ri(6)];for(const k of['magla','nes','tegl','gas','sid','rak'])if(o[k])z[k]=o[k];return z}
// traži kartu zadane težine; za rutu dana i kaos radi i u igri
function nadji(sj,o,od=3,doo=8,pok=60){let naj=null;for(let i=0;i<pok;i++){const z=sagradi(sj*1000+i,o),l=lakomisleno(z);if(!l||(o.va||o.ko||o.bu)&&!l.los)continue;const r=rijesi(pripremi(z),doo+1,true,o.granica||30000);if(!r)continue;z.par=r.n+(z.magla?2:1);z.opt=r.n;if(r.n>=od&&r.n<=doo)return z;naj=naj||z}return naj}
