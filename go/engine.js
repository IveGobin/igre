// Pravila igre go i Monte Carlo pretraga (MCTS + RAVE). Bez vanjskih ovisnosti: isti kod ide i u Worker preko Bloba.
function GoEngine(){
'use strict';
// Ploča ima rub: polje = (y+1)*w + x+1. Boje: 0 prazno, 1 crni, 2 bijeli, 3 rub. Prema van polja su 0..n*n-1, a -1 je "dalje".
const M=15*15;let n=9,w=11,D=[],G8=[],turn=1,ko=0,last=0,ec=0,cap=[0,0,0],seen=new Set(),count=0;
const A={col:new Uint8Array(M),head:new Int16Array(M),next:new Int16Array(M),sz:new Int16Array(M),pl:new Int16Array(M),sm:new Int32Array(M),sq:new Int32Array(M),em:new Int16Array(M),ps:new Int16Array(M)};
const{col,head,next,sz,pl,sm,sq,em,ps}=A,keys=Object.keys(A),snap=()=>{const s={ko,last,ec,turn};for(const k of keys)s[k]=A[k].slice();return s},back=s=>{for(const k of keys)A[k].set(s[k]);ko=s.ko;last=s.last;ec=s.ec;turn=s.turn};
let r32=(Math.random()*2**31)|1;const R=k=>{r32^=r32<<13;r32^=r32>>>17;r32^=r32<<5;return(r32>>>0)%k};
const I=e=>e<0?0:((e/n|0)+1)*w+e%n+1,X=p=>p?((p/w|0)-1)*n+p%w-1:-1;

function init(size){n=size;w=n+2;D=[-w,-1,1,w];G8=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];col.fill(3);ec=0;for(let y=1;y<=n;y++)for(let x=1;x<=n;x++){const p=y*w+x;col[p]=0;ps[p]=ec;em[ec++]=p}turn=1;ko=last=count=0;cap=[0,0,0];seen=new Set([shot()])}
const shot=()=>col.slice(0,w*w).join('');

// Slobode se broje po susjedstvu (jedna sloboda može se brojiti više puta); skupina je u atariju kad su sve iste.
const atari=h=>pl[h]*sq[h]===sm[h]*sm[h],lib=h=>sm[h]/pl[h];
function join(a,b){if(sz[a]<sz[b]){const t=a;a=b;b=t}let s=b;do{head[s]=a;s=next[s]}while(s!=b);const t=next[a];next[a]=next[b];next[b]=t;sz[a]+=sz[b];pl[a]+=pl[b];sm[a]+=sm[b];sq[a]+=sq[b]}
function lift(h){
  let s=h,k=0;do{col[s]=0;ps[s]=ec;em[ec++]=s;k++;s=next[s]}while(s!=h);
  do{for(let i=0;i<4;i++){const q=s+D[i],x=col[q];if(x==1||x==2){const g=head[q];pl[g]++;sm[g]+=s;sq[g]+=s*s}}s=next[s]}while(s!=h);return k;
}
function put(p,c){
  const o=3-c;let k=0,kp=0,a=0,b=0,s=0;const e=em[--ec];em[ps[p]]=e;ps[e]=ps[p];
  col[p]=c;head[p]=next[p]=p;sz[p]=1;
  for(let i=0;i<4;i++){const q=p+D[i],x=col[q];if(!x){a++;b+=q;s+=q*q}else if(x<3){const h=head[q];pl[h]--;sm[h]-=p;sq[h]-=p*p}}
  pl[p]=a;sm[p]=b;sq[p]=s;
  for(let i=0;i<4;i++){const q=p+D[i];if(col[q]==c&&head[q]!=head[p])join(head[q],head[p])}
  for(let i=0;i<4;i++){const q=p+D[i];if(col[q]==o&&!pl[head[q]]){k+=lift(head[q]);kp=q}}
  ko=k==1&&sz[head[p]]==1&&pl[p]==1?kp:0;last=p;return k;
}
function legal(p,c){
  if(col[p]||p==ko)return false;
  for(let i=0;i<4;i++){const q=p+D[i],x=col[q];if(!x)return true;if(x<3&&(x==c)!=atari(head[q]))return true}return false;
}
function eye(p,c){
  for(let i=0;i<4;i++){const x=col[p+D[i]];if(x!=c&&x!=3)return false}
  let b=0,e=0;for(let i=0;i<8;i++)if(i==0||i==2||i==5||i==7){const x=col[p+G8[i]];if(x==3)e=1;else if(x==3-c)b++}return b+e<2;
}
function bad(p,c){let e=0;for(let i=0;i<4;i++){const q=p+D[i],x=col[q];if(!x)e++;else if(x==c){const h=head[q];if(!atari(h)){if(pl[h]>3)return false;e++}}else if(x<3&&atari(head[q]))return false}return e<2}

// Lokalni oblici 3 × 3 (hane, rez, rub) oko zadnjeg poteza
const PAT=new Uint8Array(65536);{
  const S=['XOX...???','XO....?.?','XO?X..x.?','.O.X.....','XO?O.o?o?','XO?O.X???','?X?O.Oooo','OX?o.O???','X.?O.?###','OX?X.O###','?X?x.O###','?XOx.x###','?OXX.O###'];
  const T={'.':[0],X:[1],O:[2],x:[0,2],o:[0,1],'?':[0,1,2,3],'#':[3]},rot=s=>[6,3,0,7,4,1,8,5,2].map(i=>s[i]).join(''),mir=s=>[2,1,0,5,4,3,8,7,6].map(i=>s[i]).join(''),sw=s=>s.replace(/[XOxo]/g,c=>({X:'O',O:'X',x:'o',o:'x'})[c]);
  for(const s0 of S)for(const s1 of[s0,sw(s0)])for(let s of[s1,mir(s1)])for(let r=0;r<4;r++,s=rot(s)){let L=[0];[0,1,2,3,5,6,7,8].forEach((i,k)=>{L=L.flatMap(v=>T[s[i]].map(t=>v|t<<2*k))});for(const v of L)PAT[v]=1}
}
const pat=p=>{let v=0;for(let i=0;i<8;i++)v|=col[p+G8[i]]<<2*i;return PAT[v]};

const cd=new Int16Array(16);
function pick(c){
  if(last){
    let k=0;const h=head[last];if(col[last]==3-c&&atari(h)){const p=lib(h);if(legal(p,c)&&R(10))return p}
    for(let i=0;i<4;i++){const q=last+D[i];if(col[q]==c&&atari(head[q])){const p=lib(head[q]);if(legal(p,c)&&!bad(p,c))cd[k++]=p}}
    if(k&&R(10))return cd[R(k)];k=0;
    for(let i=0;i<8;i++){const p=last+G8[i];if(!col[p]&&pat(p)&&legal(p,c)&&!bad(p,c))cd[k++]=p}
    if(k&&R(10))return cd[R(k)];
  }
  if(!ec)return 0;let i=R(ec);for(let j=0;j<ec;j++){const p=em[i];if(legal(p,c)&&!eye(p,c)&&!(bad(p,c)&&R(8)))return p;if(++i==ec)i=0}return 0;
}
const am=new Uint8Array(M);
function playout(c){let ps=0;for(let k=0,m=n*n*3;k<m&&ps<2;k++){const p=pick(c);if(p){put(p,c);if(!am[p])am[p]=c;ps=0}else{ko=0;last=0;ps++}c=3-c}}
const owner=p=>{const x=col[p];if(x)return x==1?1:-1;let b=0,a=0;for(let i=0;i<4;i++){const y=col[p+D[i]];if(y==1)b=1;else if(y==2)a=1}return b-a};
function area(){let s=0;for(let y=1;y<=n;y++)for(let x=1;x<=n;x++)s+=owner(y*w+x);return s}

// ---------- Stablo ----------
function node(c,root,komi){
  const mv=[],pw=[],pv=[];
  for(let i=0;i<ec;i++){
    const p=em[i];if(!legal(p,c)||eye(p,c))continue;if(root&&!allowed(p,c))continue;let a=5,v=10;
    let near=false;for(let j=0;j<4;j++){const q=p+D[j],x=col[q];if(x&&x<3){near=true;if(atari(head[q])){const k=Math.min(12,6+sz[head[q]]*2);if(x!=c||!bad(p,c)){a+=k;v+=k}}}}
    for(let j=0;j<8&&!near;j++){const x=col[p+G8[j]];if(x==1||x==2)near=true}
    if(bad(p,c))v+=10;if(near&&pat(p)){a+=5;v+=5}
    if(last){const d=Math.abs((p/w|0)-(last/w|0))+Math.abs(p%w-last%w);if(d<4){a+=4-d;v+=4-d}}
    if(!near){const y=p/w|0,x=p%w,l=Math.min(y,x,n+1-y,n+1-x);if(l==1)v+=12;else if(l==2)v+=5;else if(l<5){a+=6;v+=6}}
    mv.push(p);pw.push(a);pv.push(v);
  }
  if(!mv.length||ec<n*n*.45){mv.push(0);pw.push(4);pv.push(10)}
  const L=mv.length;return{mv,pw,pv,v:new Float64Array(L),w:new Float64Array(L),rv:new Float64Array(L),rw:new Float64Array(L),k:new Array(L),c};
}
function think(ms,sims,komi){
  const S=snap(),root=node(turn,true),end=ms?performance.now()+ms:0;let t=0;
  for(;t<sims;t++){
    if(ms&&!(t&31)&&performance.now()>end)break;
    back(S);am.fill(0);let nd=root,c=turn;const pt=[],pi=[];let ps=0;
    for(;;){
      let b=-1,bi=0;const L=nd.mv.length;
      for(let i=0;i<L;i++){const v=nd.v[i],rv=nd.rv[i],q=(nd.w[i]+nd.pw[i])/(v+nd.pv[i]);let x=q;if(rv){const be=rv/(rv+v+nd.pv[i]+rv*v/2500);x=q*(1-be)+be*nd.rw[i]/rv}if(x>b){b=x;bi=i}}
      const p=nd.mv[bi];pt.push(nd);pi.push(bi);
      if(p){if(nd!=root&&!legal(p,c))break;put(p,c);ps=0}else{ko=0;last=0;if(++ps>1)break}
      c=3-c;if(!nd.k[bi]){if(nd.v[bi]>=3&&pt.length<60)nd.k[bi]=node(c);else break}nd=nd.k[bi];
    }
    if(ps<2)playout(c);const s=area()-komi,rb=.93*(s>0?1:0)+.07*(.5+s/(2*n*n));
    for(let d=pt.length-1;d>=0;d--){const a=pt[d],i=pi[d],r=a.c==1?rb:1-rb;am[a.mv[i]]=a.c;a.v[i]++;a.w[i]+=r;for(let j=0;j<a.mv.length;j++)if(a.mv[j]&&am[a.mv[j]]==a.c){a.rv[j]++;a.rw[j]+=r}}
  }
  back(S);let bi=0;for(let i=1;i<root.mv.length;i++)if(root.v[i]>root.v[bi])bi=i;
  return{p:root.mv[bi],win:root.v[bi]?root.w[bi]/root.v[bi]:.5,sims:t};
}
function own(k){const S=snap(),o=new Float64Array(n*n);for(let i=0;i<k;i++){back(S);playout(turn);for(let e=0;e<n*n;e++)o[e]+=owner(I(e))}back(S);return Array.from(o,x=>x/k)}

// ---------- Prava partija ----------
// Položaj se ne smije ponoviti (superko)
function allowed(p,c){if(!legal(p,c))return false;let t=cap[1]+cap[2]>0;for(let i=0;i<4&&!t;i++)if(col[p+D[i]]==3-c&&atari(head[p+D[i]]))t=true;if(!t)return true;const S=snap();put(p,c);const ok=!seen.has(shot());back(S);return ok}
function why(e){const p=I(e);if(col[p])return'zauzeto';if(allowed(p,turn))return'';return p==ko||legal(p,turn)?'ko':'zabranjeno'}
function move(e){if(e<0){ko=0;last=0;turn=3-turn;count++;return 0}const p=I(e);if(!allowed(p,turn))return-1;const k=put(p,turn);cap[turn]+=k;turn=3-turn;count++;seen.add(shot());return k}
const HAND={9:[[6,2],[2,6],[6,6],[2,2],[4,4]],13:[[9,3],[3,9],[9,9],[3,3],[6,6]]};
function setup(g){init(g.n);if(g.rows){g.rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!='.')put(I(y*n+x),c=='X'?1:2)}));ko=last=0;turn=g.turn||1;seen=new Set([shot()])}
  if(g.hand){for(const[x,y]of HAND[n].slice(0,g.hand))put(I(y*n+x),1);last=0;turn=2;seen=new Set([shot()])}for(const e of g.mv||[])if(move(e)<0)throw Error('Neispravan potez '+e)}
function group(e){const p=I(e);if(!col[p])return null;const s=[],L=new Set();let q=p;do{s.push(X(q));for(const d of D)if(!col[q+d])L.add(X(q+d));q=next[q]}while(q!=p);return{c:col[p],s,l:[...L]}}
function dead(o){const d=[],f=new Set();for(let e=0;e<n*n;e++){if(f.has(e))continue;const g=group(e);if(!g)continue;let v=0;for(const s of g.s){f.add(s);v+=o[s]}v/=g.s.length;if((g.c==1?v:-v)<-.35)d.push(...g.s)}return d}
// Bodovanje po površini: kameni na ploči + okružena prazna polja
function score(dd,komi){
  const D0=new Set(dd),at=e=>D0.has(e)?0:col[I(e)],t=new Int8Array(n*n),done=new Uint8Array(n*n);let b=0,a=0,tb=0,ta=0;
  for(let e=0;e<n*n;e++){const c=at(e);if(c){c==1?b++:a++;continue}if(done[e])continue;const st=[e],r=[];let m=0;done[e]=1;while(st.length){const q=st.pop();r.push(q);const x=q%n,y=q/n|0;for(const[u,v]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(u<0||v<0||u>=n||v>=n)continue;const z=v*n+u,k=at(z);if(k)m|=k;else if(!done[z]){done[z]=1;st.push(z)}}}if(m==1||m==2){for(const q of r)t[q]=m;m==1?tb+=r.length:ta+=r.length}}
  return{t:[...t],sb:b,sw:a,tb,tw:ta,b:b+tb,w:a+ta+komi,komi};
}
const LV={1:{s:20,p:.5},2:{s:120,p:.2},3:{s:600,p:.05},4:{s:2500,p:0},5:{ms:3000,s:60000,p:0}};
function play(q){
  const o=LV[q.level],K=q.komi;let u=null;
  if(ec<n*n*.62||q.passed){ // završnica: "dalje" kad je sve riješeno
    u=own(300);if(q.passed){const s=score(dead(u),K);if((s.b>s.w)==(turn==1)||!u.some(v=>Math.abs(v)<.55))return{move:-1}}
    if(!u.some((v,e)=>Math.abs(v)<.8&&!col[I(e)]&&allowed(I(e),turn)&&!eye(I(e),turn)))return{move:-1};
  }
  if(Math.random()<o.p){const L=[];for(let i=0;i<ec;i++){const p=em[i];if(allowed(p,turn)&&!eye(p,turn)&&!bad(p,turn)&&(!u||Math.abs(u[X(p)])<.8)&&(count>8||Math.min(p%w,p/w|0,n+1-p%w,n+1-(p/w|0))>1))L.push(p)}if(L.length)return{move:X(L[R(L.length)])}}
  const r=think(o.ms||0,o.s,K);if(u&&r.p&&Math.abs(u[X(r.p)])>.93)return{move:-1};return{move:X(r.p),win:r.win,sims:r.sims};
}
function handle(q){setup(q);if(q.type=='play')return play(q);if(q.type=='own'){const o=own(q.k||600);return{own:o,dead:dead(o)}}
  const u=own(300);if(ec<n*n*.62&&!u.some((v,e)=>Math.abs(v)<.8&&!col[I(e)]&&allowed(I(e),turn)&&!eye(I(e),turn)))return{move:-1};const r=think(q.ms,60000,q.komi);return{move:X(r.p),win:r.win,sims:r.sims}}
return{init,setup,move,why,group,score,own,dead,handle,HAND,at:e=>col[I(e)],get turn(){return turn},get cap(){return cap},get n(){return n},get koAt(){return X(ko)},atariOf:e=>atari(head[I(e)])};
}
