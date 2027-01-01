// Pravila dame, pretraga i razine. Bez vanjskih ovisnosti: isti kod ide i u Worker preko Bloba.
function DamaEngine(){
'use strict';
// Ploča 64 polja, red 0 je gore. 1/2 = bijeli kamen/dama, -1/-2 = crni. Bijeli ide prema redu 0 i počinje.
const bd=new Int8Array(64),INF=32000,WIN=30000,DR=[-1,-1,1,1],DC=[-1,1,-1,1];
let side=1,fly=true,quiet=0,lo=0,hi=0,past=[];
let seed=0x1F123BB5;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0};
const ZL=new Int32Array(320),ZH=new Int32Array(320);for(let i=0;i<320;i++){ZL[i]=rnd();ZH[i]=rnd()}const SL=rnd(),SH=rnd();
const flip=(p,s)=>{const i=(p+2)*64+s;lo^=ZL[i];hi^=ZH[i]};
// Susjedno polje u smjeru d ili -1
const NB=[];for(let s=0;s<64;s++)for(let d=0;d<4;d++){const r=(s>>3)+DR[d],c=(s&7)+DC[d];NB.push(r<0||c<0||r>7||c>7?-1:r*8+c)}
const last=(s,c)=>s>>3==(c>0?0:7);

function init(f){if(f!=fly&&tK){tK.fill(0);tV.fill(0)}fly=f; // druga pravila: stare ocjene položaja ne vrijede
  bd.fill(0);side=1;quiet=0;lo=hi=0;past=[];for(let s=0;s<64;s++)if((s>>3)+(s&7)&1){const p=s<24?-1:s>39?1:0;if(p){bd[s]=p;flip(p,s)}}}

// Sva sljedeća uzimanja s polja s: [polje doskoka, uzeti kamen]. Već uzeti kameni ostaju na ploči do kraja poteza.
function hops(s,p,taken){
  const o=[],c=p>0?1:-1,k=p==2||p==-2;
  for(let d=0;d<4;d++){
    if(!k&&!fly&&DR[d]!=-c)continue;
    let x=NB[s*4+d];if(k&&fly)while(x>=0&&!bd[x])x=NB[x*4+d];
    if(x<0||bd[x]*c>=0||taken.includes(x))continue;
    let y=NB[x*4+d];while(y>=0&&!bd[y]){o.push([y,x]);if(!(k&&fly))break;y=NB[y*4+d]}
  }
  return o;
}
function chain(f,s,p,path,taken,out){
  const h=hops(s,p,taken);if(!h.length)return false;
  // Leteća dama mora stati ondje gdje može nastaviti uzimanje, ako takvo polje postoji.
  const nx=h.map(([y,x])=>{const t=[...taken,x],up=(p==1||p==-1)&&last(y,p),q=up?p*2:p;return{y,x,t,q,stop:up&&!fly,more:!(up&&!fly)&&hops(y,q,t).length>0}});
  for(const n of nx){
    if(n.more)chain(f,n.y,n.q,[...path,n.y],n.t,out);
    else if(!nx.some(m=>m.x==n.x&&m.more))out.push({path:[...path,n.y],c:n.t,p:0,q:n.q});
  }
  return true;
}
function gen(){
  const caps=[],mv=[];
  for(let s=0;s<64;s++){
    const p=bd[s];if(p*side<=0)continue;bd[s]=0;const n=caps.length;chain(s,s,p,[s],[],caps);bd[s]=p;for(let i=n;i<caps.length;i++)caps[i].p=p;
    if(caps.length)continue;const k=p==2||p==-2;
    for(let d=0;d<4;d++){if(!k&&DR[d]!=-side)continue;let x=NB[s*4+d];while(x>=0&&!bd[x]){mv.push({path:[s,x],c:[],p,q:!k&&last(x,p)?p*2:p});if(!(k&&fly))break;x=NB[x*4+d]}}
  }
  return caps.length?caps:mv;
}
function make(m){
  const f=m.path[0],t=m.path[m.path.length-1];past.push([lo,hi,quiet]);
  bd[f]=0;flip(m.p,f);m.k=m.c.map(x=>{const p=bd[x];bd[x]=0;flip(p,x);return p});bd[t]=m.q;flip(m.q,t);
  quiet=m.c.length||m.p==1||m.p==-1?0:quiet+1;side=-side;lo^=SL;hi^=SH;
}
function unmake(m){side=-side;bd[m.path[m.path.length-1]]=0;m.c.forEach((x,i)=>bd[x]=m.k[i]);bd[m.path[0]]=m.p;[lo,hi,quiet]=past.pop()}
const reps=()=>{let k=1;for(let i=past.length-2,e=past.length-quiet;i>=e&&i>=0;i-=2)if(past[i][0]==lo&&past[i][1]==hi)k++;return k};
const LIMIT=()=>fly?40:80; // polupotezi samo damama, bez uzimanja
function status(){if(!gen().length)return{over:bd.some(p=>p*side>0)?'blok':'sve',win:side>0?1:0};if(reps()>2)return{over:'ponavljanje',win:-1};if(quiet>=LIMIT())return{over:'dame',win:-1};return{over:''}}
const key=m=>m.path.join('-');
function setup(moves,f){init(f);for(const u of moves||[]){const m=gen().find(m=>key(m)==u);if(!m)throw Error('Neispravan potez '+u);make(m)}}

function evaluate(){
  let v=0,a=0,b=0,ka=0,kb=0;const K=fly?290:150;
  for(let s=0;s<64;s++){
    const p=bd[s];if(!p)continue;const r=s>>3,c=s&7,mid=Math.min(c,7-c)*2+Math.min(r,7-r);
    if(p==1){a++;v+=100+(7-r)*3+mid+(r==7?9:0)}else if(p==-1){b++;v-=100+r*3+mid+(r==0?9:0)}
    else if(p==2){a++;ka++;v+=K+mid*2}else{b++;kb++;v-=K+mid*2}
  }
  if(a!=b)v+=(a-b)*60/(a+b)*4; // u prednosti se isplati mijenjati
  if(ka&&kb&&a!=b&&!fly){ // jači prilazi slabijemu
    const w=a>b?2:-2;let d=0,n=0;for(let s=0;s<64;s++)if(bd[s]==w)for(let t=0;t<64;t++)if(bd[t]==-w){d+=Math.max(Math.abs((s>>3)-(t>>3)),Math.abs((s&7)-(t&7)));n++}v-=(w>0?1:-1)*d/n*5;
  }
  return(side>0?v:-v)|0;
}
const TS=1<<17;let tK,tV,tM,nodes,stopAt,stopped;
function search(d,al,be,ply){
  if(!(++nodes&511)&&stopAt&&performance.now()>stopAt)stopped=true;if(stopped)return 0;
  if(ply&&(reps()>1||quiet>=LIMIT()))return 0;
  const L=gen();if(!L.length)return ply-WIN;const cap=L[0].c.length;
  if(d<=0&&!cap||ply>60)return evaluate();if(L.length==1&&d>0&&ply<40)d++;
  const i=(lo&TS-1),hit=tK[i]==hi&&tV[i];
  if(hit){const w=tV[i],fl=w&3;let v=w>>8;if(v>WIN-200)v-=ply;else if(v<200-WIN)v+=ply;if(ply&&(w>>2&63)>=Math.max(d,0)&&(fl==3||fl==1&&v>=be||fl==2&&v<=al))return v}
  const tm=hit?tM[i]:-1,id=m=>m.path[0]|m.path[m.path.length-1]<<6;
  if(L.length>1)L.sort((a,b)=>(id(b)==tm)*1000+b.c.length*20+Math.abs(b.q-b.p)*9-((id(a)==tm)*1000+a.c.length*20+Math.abs(a.q-a.p)*9));
  let best=-INF,bm=-1;const a0=al;
  for(const m of L){make(m);const v=-search(d-1,-be,-al,ply+1);unmake(m);if(stopped)return 0;if(v>best){best=v;bm=id(m);if(v>al)al=v;if(v>=be)break}}
  let sv=best;if(sv>WIN-200)sv+=ply;else if(sv<200-WIN)sv-=ply;
  tK[i]=hi;tM[i]=bm;tV[i]=sv<<8|Math.max(0,Math.min(d,63))<<2|(best>=be?1:best<=a0?2:3);return best;
}
const ready=ms=>{if(!tK){tK=new Int32Array(TS);tV=new Int32Array(TS);tM=new Int32Array(TS)}nodes=0;stopped=false;stopAt=ms?performance.now()+ms:0};
function best(ms,maxD=30){
  const L=gen();if(!L.length)return{move:''};if(L.length==1)return{move:key(L[0]),forced:true};
  ready(ms);let top=L[0],dd=0,sc=0;
  for(let d=1;d<=maxD;d++){let b=-INF,bm=null;for(const m of L){make(m);const v=-search(d-1,-INF,-b,1);unmake(m);if(stopped)break;if(v>b){b=v;bm=m}}
    if(bm&&(!stopped||bm!=L[0]&&b>sc))top=bm;if(stopped)break;sc=b;dd=d;L.splice(L.indexOf(bm),1);L.unshift(bm);if(Math.abs(b)>WIN-200)break}
  return{move:key(top),score:sc,depth:dd};
}
// d dubina, s šum procjene, p vjerojatnost nasumičnog poteza
const LV={1:{d:1,s:55,p:.35},2:{d:2,s:38,p:.14},3:{d:3,s:24,p:.05},4:{d:5,s:14,p:0},5:{ms:500}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2831853*Math.random());
function play(l){
  const o=LV[l],L=gen();if(!L.length)return{move:''};if(L.length==1)return{move:key(L[0]),forced:true};
  if(o.ms&&past.length>3)return best(o.ms);
  if(Math.random()<o.p)return{move:key(L[Math.random()*L.length|0])};
  ready(0);let b=-INF,bm;const s=o.s||8,d=o.d||6;for(const m of L){make(m);const v=-search(d-1,-INF,INF,1)+gauss()*s;unmake(m);if(v>b){b=v;bm=m}}
  return{move:key(bm)};
}
const handle=q=>{setup(q.moves,q.fly);return q.type=='play'?play(q.level):best(q.ms)};
function perft(d){const L=gen();if(d==1)return L.length;let k=0;for(const m of L){make(m);k+=perft(d-1);unmake(m)}return k}
// Za testove: položaj iz popisa [polje, figura]
function put(list,sd,f){init(f);bd.fill(0);lo=hi=0;for(const[s,p]of list){bd[s]=p;flip(p,s)}side=sd}
return{init,setup,gen,make,unmake,status,key,best,play,handle,perft,put,bd,get side(){return side}};
}
