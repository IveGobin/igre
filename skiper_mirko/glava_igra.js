'use strict';
/* Skiper Mirko: Hladna glava. Pravila na poteze, rješavač.
   Smjer: 0 gore, 1 desno, 2 dolje, 3 lijevo. Karta: . more, # hrid, g greben, * mina, ^>v< struja, k kašeta, B brod, L luka */
const DX=[0,1,0,-1],DY=[-1,0,1,0],KOR=4,TER=3,STR='^>v<';
// razina iz zapisa: polja, i do kojeg polja svaki val u svojoj traci stiže prije hridi
function pripremi(z,N={}){const L={...z,W:z.m[0].length,H:z.m.length,mine:[],kas:[],trup:3+(N.korito||0),gas:(z.gas||0)+(N.motor||0),sid:z.sid||0,kor:N.kormilo||0,vidik:2+(N.radar||0),kuka:N.kuka||0,v:z.v||[],koc:z.koc||[]};
 L.p=z.p||12;L.m.forEach((r,y)=>[...r].forEach((c,x)=>{const i=y*L.W+x;if(c=='B')L.st=[x,y];if(c=='L')L.lu=[x,y];if(c=='*')L.mine.push(i);if(c=='k')L.kas.push(i)}));
 L.dos=L.v.map(v=>Array.from({length:v.n},(_,j)=>{const M=v.d%2?L.W:L.H;let c=0;for(;c<M;c++){const[x,y]=valXY(L,v,j,c);if(L.m[y][x]=='#'||L.m[y][x]=='L')break}return c}));
 let T=L.v.length?L.p:1;const n=(a,b)=>b?n(b,a%b):a;for(const k of L.koc)T=T*2*k.l/n(T,2*k.l);L.T=T;return L}
const valXY=(L,v,j,c)=>v.d==0?[v.a+j,L.H-1-c]:v.d==1?[c,v.a+j]:v.d==2?[v.a+j,c]:[L.W-1-c,v.a+j],valC=(L,v,t)=>(((t+v.s)%L.p)+L.p)%L.p-1;
const polje=(L,x,y)=>x<0||y<0||x>=L.W||y>=L.H?null:L.m[y][x];
// je li na polju x,y u trenutku t brijeg vala; vraća smjer ili -1
function valNa(L,x,y,t){for(let i=0;i<L.v.length;i++){const v=L.v[i],c=valC(L,v,t);if(c<0)continue;const j=(v.d%2?y:x)-v.a;if(j<0||j>=v.n||c>=L.dos[i][j])continue;const q=v.d==0?L.H-1-y:v.d==1?x:v.d==2?y:L.W-1-x;if(q==c)return v.d}return-1}
const kocNa=(k,t)=>{const f=(t+k.s)%(2*k.l),i=f<=k.l?f:2*k.l-f;return[k.x+DX[k.d]*i,k.y+DY[k.d]*i,f<k.l?k.d:(k.d+2)%4]};
const pocetak=L=>({x:L.st[0],y:L.st[1],h:0,t:0,trup:L.trup,ter:TER,gas:L.gas,sid:L.sid,kor:L.kor,mi:0,sk:0,zao:0,tg:Array.from({length:L.tegl||0},(_,i)=>({x:L.st[0],y:L.st[1]+i+1,h:0})),us:0,over:null});
const sTegl=(S,x,y)=>S.tg.some(b=>b.x==x&&b.y==y);
function pomakni(S,x,y){for(let i=S.tg.length-1;i>=0;i--){const n=i?S.tg[i-1]:S,b=S.tg[i],d=[0,1,2,3].find(d=>b.x+DX[d]==n.x&&b.y+DY[d]==n.y);S.tg[i]={x:n.x,y:n.y,h:d??b.h}}S.x=x;S.y=y}
const manje=(S,n,ev,e)=>{S.trup-=n;ev.push({e,n,x:S.x,y:S.y});if(S.trup<=0&&!S.over)S.over='potop'},prosuto=(S,ev,e,x=S.x,y=S.y)=>{S.ter--;ev.push({e,x,y});if(S.ter<=0&&!S.over)S.over='prazan'};
function ulaz(L,S,ev){const i=S.y*L.W+S.x,c=L.m[S.y][S.x];if(c=='*'){const q=1<<L.mine.indexOf(i);if(!(S.mi&q)){S.mi|=q;manje(S,2,ev,'mina')}}else if(c=='g')manje(S,1,ev,'greben');else if(c=='L'&&!S.over){S.over='luka';ev.push({e:'luka',x:S.x,y:S.y})}
 L.kas.forEach((k,j)=>{const q=1<<j;if(S.sk&q)return;const a=Math.abs(k%L.W-S.x),b=Math.abs(Math.floor(k/L.W)-S.y);if(!a&&!b||L.kuka&&(L.kuka==1?a+b<2:L.kuka==2?Math.max(a,b)<2:a+b<3)){S.sk|=q;ev.push({e:'kaseta',x:k%L.W,y:Math.floor(k/L.W)})}})}
// guranje za jedno polje; tvrdo znači da hrid ošteti trup
function guraj(L,S,d,ev,put,tvrdo){const x=S.x+DX[d],y=S.y+DY[d],c=polje(L,x,y);if(c===null||sTegl(S,x,y))return false;if(c=='#'){if(tvrdo)manje(S,1,ev,'hrid');return false}pomakni(S,x,y);put.push([x,y]);ulaz(L,S,ev);return true}
const kopija=S=>({...S,tg:S.tg.map(b=>({...b}))});
// jedan korak: a.d je smjer ili -1 za sidro, a.g je gas (dva polja). Vraća null ako se ne može
function korak(L,S0,a){const S=kopija(S0),ev=[],put=[[S.x,S.y]];if(S.over)return null;S.us=0;
 if(a.d<0){if(S.sid<1)return null;S.sid--;S.us=1;S.zao=0;ev.push({e:'sidro',x:S.x,y:S.y})}
 else{if((a.d+2)%4==S.h&&!(S.t==0&&!S.tg.length))return null;const n=a.g?2:1;if(a.g&&S.gas<1)return null;for(let i=1;i<=n;i++){const x=S.x+DX[a.d]*i,y=S.y+DY[a.d]*i,c=polje(L,x,y);if(c===null||c=='#'||sTegl(S,x,y))return null;if(c=='L'&&i<n)return null}
  if(a.g)S.gas--;const z=a.d!=S.h;if(z&&S.zao&&L.nes){if(S.kor>0){S.kor--;ev.push({e:'kormilo',x:S.x,y:S.y})}else prosuto(S,ev,'nagib')}S.zao=z?1:0;S.h=a.d;for(let i=0;i<n&&!S.over;i++){pomakni(S,S.x+DX[a.d],S.y+DY[a.d]);put.push([S.x,S.y]);ulaz(L,S,ev)}
  if(!S.over){const s=STR.indexOf(L.m[S.y][S.x]);if(s>=0){ev.push({e:'struja',x:S.x,y:S.y,d:s});guraj(L,S,s,ev,put,false)}}}
 const t=++S.t;if(!S.over){const w=valNa(L,S.x,S.y,t);
  if(w>=0){if(S.us)ev.push({e:'drzi',x:S.x,y:S.y});else if(w==(S.h+2)%4)ev.push({e:'pramac',x:S.x,y:S.y});else if(w==S.h){ev.push({e:'surf',x:S.x,y:S.y,d:w});guraj(L,S,w,ev,put,false)}else{prosuto(S,ev,'bok');if(!S.over)guraj(L,S,w,ev,put,true)}}
  for(const b of S.tg){const q=valNa(L,b.x,b.y,t);if(q>=0&&q%2!=b.h%2&&!S.us&&!S.over)prosuto(S,ev,'tbok',b.x,b.y)}
  for(const k of L.koc){const[x,y]=kocNa(k,t),[x0,y0]=kocNa(k,t-1);if(S.over)break;if(x==S.x&&y==S.y||x0==S.x&&y0==S.y&&x==put[0][0]&&y==put[0][1])manje(S,2,ev,'koca');else if(S.tg.some(b=>b.x==x&&b.y==y))prosuto(S,ev,'tkoca',x,y)}}
 return{S,ev,put}}
const zavjetrina=(L,S)=>polje(L,S.x-DX[L.bura],S.y-DY[L.bura])=='#';
// kraj poteza: bura gurne brod ako nije usidren ili u zavjetrini
function krajPoteza(L,S0){const S=kopija(S0),ev=[],put=[[S.x,S.y]];if(L.bura==null||S.over)return{S,ev,put};if(S.us)ev.push({e:'drzi',x:S.x,y:S.y});else if(zavjetrina(L,S))ev.push({e:'zavjet',x:S.x,y:S.y});else{ev.push({e:'bura',x:S.x,y:S.y,d:L.bura});guraj(L,S,L.bura,ev,put,true)}S.us=0;return{S,ev,put}}
// najmanji broj poteza do luke bez ijedne štete i sa svim kašetama; vraća {n, put} ili null
const kljuc=(L,S)=>[S.x,S.y,S.h,S.t%L.T,S.sk,L.nes?S.zao:0,S.t?1:0,...S.tg.map(b=>b.y*9+b.x)].join();
function rijesi(L,maxP=12,cisto=true,granica=60000){const sve=(1<<L.kas.length)-1,ok=S=>S.trup==L.trup&&S.ter==TER;let R=[{S:pocetak(L),put:null}],n=0;const V=new Map(),losije=(M,k,S)=>{const q=M.get(k);if(q&&q.some(([g,s])=>g>=S.gas&&s>=S.sid))return true;q?q.push([S.gas,S.sid]):M.set(k,[[S.gas,S.sid]]);return false};losije(V,kljuc(L,R[0].S),R[0].S);
 for(let p=1;p<=maxP;p++){const N=[];for(const r of R){let sl=[r];for(let k=0;k<KOR;k++){const dal=[];for(const c of sl)for(let q=-1;q<4;q++){const A=[{d:q}];if(q>=0&&c.S.gas)A.push({d:q,g:1});for(const x of A){const o=korak(L,c.S,x);if(!o||cisto&&!ok(o.S))continue;const e={S:o.S,put:{a:x,pr:c.put,p}};if(o.S.over=='luka'){if(!cisto||o.S.sk==sve){const P=[];for(let z=e.put;z;z=z.pr)P.unshift(z);return{n:p,put:P}}continue}if(o.S.over)continue;if(++n>granica)return null;const kk='u'+k+'|'+kljuc(L,o.S);if(losije(r.vid=r.vid||new Map(),kk,o.S))continue;dal.push(e);const z=krajPoteza(L,o.S);if(z.S.over&&z.S.over!='luka'||cisto&&!ok(z.S))continue;if(z.S.over=='luka'){if(!cisto||z.S.sk==sve){const P=[];for(let y=e.put;y;y=y.pr)P.unshift(y);return{n:p,put:P}}continue}if(losije(V,kljuc(L,z.S),z.S))continue;N.push({S:z.S,put:e.put})}}sl=dal}r.vid=null}R=N;if(!R.length)return null}return null}
// zrcalna karta, lijevo je desno
const zrcalo=z=>{const W=z.m[0].length,o=d=>d%2?4-d:d;return{...z,m:z.m.map(r=>[...r].reverse().map(c=>c=='<'?'>':c=='>'?'<':c).join('')),v:(z.v||[]).map(v=>({...v,d:o(v.d),a:v.d%2?v.a:W-v.a-v.n})),koc:(z.koc||[]).map(k=>({...k,x:W-1-k.x,d:o(k.d)})),bura:z.bura==null?undefined:o(z.bura)}};
