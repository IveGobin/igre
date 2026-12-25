// Pravila šaha, pretraga i razine protivnika. Funkcija ne smije ovisiti ni o čemu izvana:
// sučelje je zove izravno, a isti izvorni kod ide i u Worker preko Bloba (radi i s file://).
function SahEngine(){
'use strict';
// Ploča 0x88: polje = red*16+stupac. Figure: 1-6 = P S L T D K, crne +8.
const P=1,N=2,B=3,R=4,Q=5,K=6,START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const CAP=1,EP=2,CASTLE=4,DBL=8,INF=32000,MATE=30000;
const bd=new Uint8Array(128),kings=[0,0];let side=0,castle=0,ep=-1,half=0,full=1,lo=0,hi=0,n=0;
const U=4096,uCap=new Uint8Array(U),uCas=new Uint8Array(U),uEp=new Int16Array(U),uHalf=new Int16Array(U),uLo=new Int32Array(U),uHi=new Int32Array(U);
const ND=[33,31,18,14,-33,-31,-18,-14],BD=[17,15,-17,-15],RD=[16,1,-16,-1],KD=[...BD,...RD];
const cm=new Uint8Array(128).fill(15);cm[4]=12;cm[0]=13;cm[7]=14;cm[0x74]=3;cm[0x70]=7;cm[0x77]=11;

let seed=0x2545F491;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0};
const ZL=new Int32Array(16*128),ZH=new Int32Array(16*128),CL=new Int32Array(16),CH=new Int32Array(16),EL=new Int32Array(128),EH=new Int32Array(128);
for(let i=0;i<2048;i++){ZL[i]=rnd();ZH[i]=rnd()}for(let i=0;i<16;i++){CL[i]=rnd();CH[i]=rnd()}for(let i=0;i<128;i++){EL[i]=rnd();EH[i]=rnd()}
const SL=rnd(),SH=rnd();
const flip=(p,s)=>{const i=p*128+s;lo^=ZL[i];hi^=ZH[i]};

function load(fen){
  const [b,s,c,e,h,f]=(fen||START).split(' ');bd.fill(0);lo=hi=0;n=0;let r=7,x=0;
  for(const ch of b){if(ch=='/'){r--;x=0}else if(ch>'0'&&ch<'9')x+=+ch;else{const t='PNBRQK'.indexOf(ch.toUpperCase())+1,p=ch==ch.toUpperCase()?t:t+8,q=r*16+x++;bd[q]=p;flip(p,q);if(t==K)kings[p>>3]=q}}
  side=s=='b'?1:0;castle=0;for(const ch of c||''){const i='KQkq'.indexOf(ch);if(i>=0)castle|=1<<i}
  ep=e&&e!='-'?sq(e):-1;half=+h||0;full=+f||1;
  if(side){lo^=SL;hi^=SH}lo^=CL[castle];hi^=CH[castle];if(ep>=0){lo^=EL[ep];hi^=EH[ep]}
}
const sq=t=>(t.charCodeAt(1)-49)*16+t.charCodeAt(0)-97,nm=s=>String.fromCharCode(97+(s&7),49+(s>>4));
const uci=m=>nm(m&127)+nm(m>>7&127)+(m>>14&7?' nbrq'[(m>>14&7)-1]:'');

function attacked(s,by){
  const c=by<<3,d=by?16:-16;let t=s+d-1;
  if(!(t&136)&&bd[t]==(P|c))return true;t+=2;if(!(t&136)&&bd[t]==(P|c))return true;
  for(let i=0;i<8;i++){t=s+ND[i];if(!(t&136)&&bd[t]==(N|c))return true;t=s+KD[i];if(!(t&136)&&bd[t]==(K|c))return true}
  for(let i=0;i<8;i++){const d=KD[i],w=i<4?B|c:R|c;t=s+d;while(!(t&136)){const p=bd[t];if(p){if(p==w||p==(Q|c))return true;break}t+=d}}
  return false;
}
const inCheck=()=>attacked(kings[side],side^1);

function gen(capsOnly){
  const out=[],c=side<<3,up=side?-16:16,home=side?6:1,last=side?0:7;
  for(let s=0;s<120;s++){
    if(s&136){s+=7;continue}
    const p=bd[s];if(!p||(p>>3)!=side)continue;const t=p&7;
    if(t==P){
      const add=(to,f)=>{if((to>>4)==last){for(let q=Q;q>=N;q--)if(!capsOnly||q==Q)out.push(s|to<<7|q<<14|f<<17)}else out.push(s|to<<7|f<<17)};
      let to=s+up;
      if(!bd[to]){if(!capsOnly||(to>>4)==last)add(to,0);if(!capsOnly&&(s>>4)==home&&!bd[to+up])out.push(s|(to+up)<<7|DBL<<17)}
      for(let d=-1;d<2;d+=2){const x=to+d;if(x&136)continue;if(bd[x]){if((bd[x]>>3)!=side)add(x,CAP)}else if(x==ep)out.push(s|x<<7|(CAP|EP)<<17)}
    }else if(t==N||t==K){
      const D=t==N?ND:KD;for(let i=0;i<8;i++){const to=s+D[i];if(to&136)continue;const q=bd[to];if(!q){if(!capsOnly)out.push(s|to<<7)}else if((q>>3)!=side)out.push(s|to<<7|CAP<<17)}
      if(t==K&&!capsOnly&&castle>>(side*2)&3&&!inCheck()){
        const k=castle>>(side*2);
        if(k&1&&!bd[s+1]&&!bd[s+2]&&!attacked(s+1,side^1))out.push(s|(s+2)<<7|CASTLE<<17);
        if(k&2&&!bd[s-1]&&!bd[s-2]&&!bd[s-3]&&!attacked(s-1,side^1))out.push(s|(s-2)<<7|CASTLE<<17);
      }
    }else{
      for(let i=t==R?4:0,e=t==B?4:8;i<e;i++){const d=KD[i];let to=s+d;while(!(to&136)){const q=bd[to];if(q){if((q>>3)!=side)out.push(s|to<<7|CAP<<17);break}if(!capsOnly)out.push(s|to<<7);to+=d}}
    }
  }
  return out;
}

// Vraća false (i poništava potez) ako vlastiti kralj ostaje u šahu.
function make(m){
  const a=m&127,b=m>>7&127,pr=m>>14&7,f=m>>17,p=bd[a],c=side<<3;
  let cp=bd[b],cs=b;if(f&EP){cs=b+(side?16:-16);cp=bd[cs]}
  uCap[n]=cp;uCas[n]=castle;uEp[n]=ep;uHalf[n]=half;uLo[n]=lo;uHi[n]=hi;n++;
  if(ep>=0){lo^=EL[ep];hi^=EH[ep];ep=-1}
  if(cp){flip(cp,cs);bd[cs]=0}
  bd[a]=0;flip(p,a);const q=pr?pr|c:p;bd[b]=q;flip(q,b);
  if((p&7)==K)kings[side]=b;
  if(f&CASTLE){const ra=b>a?b+1:b-2,rb=b>a?b-1:b+1,r=R|c;bd[ra]=0;bd[rb]=r;flip(r,ra);flip(r,rb)}
  const nc=castle&cm[a]&cm[b];if(nc!=castle){lo^=CL[castle]^CL[nc];hi^=CH[castle]^CH[nc];castle=nc}
  if(f&DBL){const e=P|(c^8);if((!(b-1&136)&&bd[b-1]==e)||(!(b+1&136)&&bd[b+1]==e)){ep=(a+b)>>1;lo^=EL[ep];hi^=EH[ep]}}
  half=(p&7)==P||cp?0:half+1;if(side)full++;side^=1;lo^=SL;hi^=SH;
  if(attacked(kings[side^1],side)){unmake(m);return false}
  return true;
}
function unmake(m){
  const a=m&127,b=m>>7&127,pr=m>>14&7,f=m>>17;side^=1;if(side)full--;n--;
  const c=side<<3,cp=uCap[n];let p=bd[b];if(pr)p=P|c;bd[b]=0;bd[a]=p;if((p&7)==K)kings[side]=a;
  if(cp)bd[f&EP?b+(side?16:-16):b]=cp;
  if(f&CASTLE){const ra=b>a?b+1:b-2,rb=b>a?b-1:b+1;bd[rb]=0;bd[ra]=R|c}
  castle=uCas[n];ep=uEp[n];half=uHalf[n];lo=uLo[n];hi=uHi[n];
}
function nullMove(){uCas[n]=castle;uEp[n]=ep;uHalf[n]=half;uLo[n]=lo;uHi[n]=hi;n++;if(ep>=0){lo^=EL[ep];hi^=EH[ep];ep=-1}half=0;side^=1;lo^=SL;hi^=SH}
function unNull(){side^=1;n--;ep=uEp[n];half=uHalf[n];lo=uLo[n];hi=uHi[n]}

const legal=()=>gen().filter(m=>make(m)&&(unmake(m),true));
const reps=()=>{let k=1;for(let i=n-2,e=Math.max(0,n-half);i>=e;i-=2)if(uLo[i]==lo&&uHi[i]==hi)k++;return k};
function bare(){ // nedovoljno figura za mat
  let minor=0,bc=[0,0],kn=0;
  for(let s=0;s<120;s++){if(s&136){s+=7;continue}const t=bd[s]&7;if(!t||t==K)continue;if(t==P||t==R||t==Q)return false;minor++;if(t==N)kn++;else bc[(s>>4)+(s&7)&1]++}
  return minor<2||(!kn&&(!bc[0]||!bc[1]));
}
// Istek vremena: remi ako protivniku ostaje samo kralj.
const onlyKing=c=>{for(let s=0;s<120;s++)if(!(s&136)&&bd[s]&&bd[s]>>3==c&&(bd[s]&7)!=K)return false;return true};
function status(){
  if(!legal().length)return inCheck()?{over:'mat',win:side^1}:{over:'pat',win:-1};
  if(bare())return{over:'materijal',win:-1};
  if(reps()>2)return{over:'ponavljanje',win:-1};
  if(half>=100)return{over:'50',win:-1};
  return{over:''};
}
function find(u){return legal().find(m=>uci(m)==u)}
function setup(moves,fen){load(fen);for(const u of moves||[]){const m=find(u);if(!m)throw Error('Neispravan potez '+u);make(m)}}
function san(m,L='NBRQK'){
  const a=m&127,b=m>>7&127,t=bd[a]&7,f=m>>17;let r='';
  if(f&CASTLE)r=b>a?'O-O':'O-O-O';
  else{
    if(t==P){if(f&CAP)r=nm(a)[0]}
    else{r=L[t-2];const o=legal().filter(x=>x!=m&&(x>>7&127)==b&&bd[x&127]==bd[a]).map(x=>x&127);if(o.length)r+=o.every(x=>(x&7)!=(a&7))?nm(a)[0]:o.every(x=>x>>4!=a>>4)?nm(a)[1]:nm(a)}
    r+=(f&CAP?'x':'')+nm(b);if(m>>14&7)r+='='+L[(m>>14&7)-2];
  }
  make(m);if(inCheck())r+=legal().length?'+':'#';unmake(m);return r;
}

// ---------- Procjena ----------
const VM=[0,90,320,335,490,960,0],VE=[0,115,300,320,525,960,0],PH=[0,0,1,1,2,4,0],PASS=[0,4,8,22,48,90,145,0];
const TM=new Int16Array(16*128),TE=new Int16Array(16*128);
for(let t=1;t<7;t++)for(let r=0;r<8;r++)for(let f=0;f<8;f++){
  const cf=Math.min(f,7-f),c=cf+Math.min(r,7-r);let g=0,e=0;
  if(t==P){g=r*2+(cf==3?[0,-14,6,22,28,32,36,0][r]:cf==2?[0,-2,2,8,14,20,26,0][r]:r==1?6:0);e=[0,0,4,12,26,46,72,0][r]}
  if(t==N){g=c*9-32-(r?0:6);e=c*6-20}
  if(t==B){g=c*4-10-(r?0:9);e=c*3-8}
  if(t==R){g=r==6?18:!r&&cf>1?cf*3:0;e=r==6?10:0}
  if(t==Q){g=r>2?-4:c;e=c*5-15}
  if(t==K){g=!r?[14,28,20,-10,-4,-10,32,20][f]:r==1?-14-cf*4:-35-r*9;e=c*9-26}
  for(const[s,p]of[[r*16+f,t],[(7-r)*16+f,t+8]]){TM[p*128+s]=g+VM[t];TE[p*128+s]=e+VE[t]}
}
const pc=new Int8Array(20),wMin=new Int8Array(10),bMax=new Int8Array(10);
function evaluate(){
  let mg=0,eg=0,ph=0,pawns=0;const mat=[0,0],bish=[0,0];
  pc.fill(0);wMin.fill(9);bMax.fill(-1);
  for(let s=16;s<112;s++){if(s&136){s+=7;continue}const p=bd[s],f=(s&7)+1,r=s>>4;if(p==P){pc[f]++;if(r<wMin[f])wMin[f]=r;pawns++}else if(p==P+8){pc[f+10]++;if(r>bMax[f])bMax[f]=r;pawns++}}
  for(let s=0;s<120;s++){
    if(s&136){s+=7;continue}const p=bd[s];if(!p)continue;
    const t=p&7,c=p>>3,f=(s&7)+1,r=s>>4,o=c*10;let g=TM[p*128+s],e=TE[p*128+s];ph+=PH[t];if(t!=K)mat[c]+=VM[t];
    if(t==P){
      if(pc[o+f]>1){g-=8;e-=14}if(!pc[o+f-1]&&!pc[o+f+1]){g-=12;e-=12}
      if(c?wMin[f-1]>=r&&wMin[f]>=r&&wMin[f+1]>=r:bMax[f-1]<=r&&bMax[f]<=r&&bMax[f+1]<=r){const b=PASS[c?7-r:r];g+=b>>1;e+=b}
    }else if(t==K){
      const u=c?-16:16;let sh=0;for(let d=-1;d<2;d++){const x=s+u+d;if(!(x&136)){if(bd[x]==(P|c<<3))sh+=11;else if(!(x+u&136)&&bd[x+u]==(P|c<<3))sh+=6}}g+=sh;
    }else if(t!=Q){
      let k=0;if(t==N){for(let i=0;i<8;i++){const x=s+ND[i];if(!(x&136)&&(!bd[x]||bd[x]>>3!=c))k++}g+=k*3;e+=k*3}
      else{for(let i=t==R?4:0,z=i+4;i<z;i++){let x=s+KD[i];while(!(x&136)){if(bd[x]){if(bd[x]>>3!=c)k++;break}k++;x+=KD[i]}}g+=k*(t==B?4:2);e+=k*4}
      if(t==B)bish[c]++;if(t==R&&!pc[o+f]){g+=pc[10-o+f]?10:20;e+=8}
    }
    if(c){mg-=g;eg-=e}else{mg+=g;eg+=e}
  }
  if(bish[0]>1){mg+=25;eg+=40}if(bish[1]>1){mg-=25;eg-=40}
  if(ph>24)ph=24;let v=(mg*ph+eg*(24-ph))/24;
  if(!pawns){
    const d=mat[0]-mat[1];if(Math.abs(d)<400)v/=6;
    else if(!mat[0]||!mat[1]){ // tjeraj golog kralja na rub
      const w=d>0?0:1,k=kings[w^1],q=kings[w],x=k&7,y=k>>4,e=6-Math.min(x,7-x)-Math.min(y,7-y),z=14-Math.abs(x-(q&7))-Math.abs(y-(q>>4));
      v+=(w?-1:1)*(e*22+z*9);
    }
  }
  v=v|0;return(side?-v:v)+8;
}

// ---------- Pretraga ----------
const TS=1<<18;let tK,tM,tV,nodes=0,stopAt=0,stopped=false,rootBest=0;
const kill=new Int32Array(256),hist=new Int32Array(16*128);
function reset(ms){if(!tK){tK=new Int32Array(TS);tM=new Int32Array(TS);tV=new Int32Array(TS)}kill.fill(0);hist.fill(0);nodes=0;stopped=false;stopAt=ms?performance.now()+ms:0}
function order(ms,tm,ply){
  const k=ms.map(m=>{const a=bd[m&127],b=m>>7&127;if(m==tm)return 1e9;const cp=m>>17&CAP?VM[bd[b]&7]||90:0,pr=m>>14&7;
    if(cp||pr==Q)return 1e8+cp*16-(a&7)+(pr?9000:0);if(m==kill[ply*2])return 9e7;if(m==kill[ply*2+1])return 8e7;return hist[a*128+b]});
  for(let i=1;i<ms.length;i++){const m=ms[i],v=k[i];let j=i-1;while(j>=0&&k[j]<v){k[j+1]=k[j];ms[j+1]=ms[j];j--}k[j+1]=v;ms[j+1]=m}
  return ms;
}
const tick=()=>{if(!(++nodes&1023)&&stopAt&&performance.now()>stopAt)stopped=true};
function qs(al,be,ply){
  tick();if(stopped)return 0;const st=evaluate();if(st>=be||ply>90)return st;let best=st;if(st>al)al=st;
  for(const m of order(gen(true),0,ply)){
    if(!(m>>14&7)&&st+VM[bd[m>>7&127]&7||1]+180<al)continue;
    if(!make(m))continue;const v=-qs(-be,-al,ply+1);unmake(m);if(stopped)return 0;
    if(v>best){best=v;if(v>al)al=v;if(v>=be)break}
  }
  return best;
}
function search(d,al,be,ply,nul){
  tick();if(stopped)return 0;
  if(ply){if(half>=100||reps()>1||bare())return 0;if(ply>90)return evaluate()}
  const chk=inCheck();if(chk)d++;if(d<=0)return qs(al,be,ply);
  const i=lo&(TS-1);let tm=0;
  if(tK[i]==hi&&tV[i]){tm=tM[i];const w=tV[i],td=w>>2&63,fl=w&3;let v=(w>>8);if(v>MATE-200)v-=ply;else if(v<200-MATE)v+=ply;
    if(ply&&td>=d&&be-al<2&&(fl==3||(fl==1&&v>=be)||(fl==2&&v<=al)))return v}
  if(nul&&!chk&&d>=3&&be-al<2&&ply&&evaluate()>=be){let big=false;for(let s=0;s<120;s++)if(!(s&136)&&bd[s]&&bd[s]>>3==side&&(bd[s]&7)>1&&(bd[s]&7)<6){big=true;break}
    if(big){nullMove();const v=-search(d-3,-be,1-be,ply+1,false);unNull();if(stopped)return 0;if(v>=be)return v>MATE-200?be:v}}
  let best=-INF,bm=0,k=0;const a0=al;
  for(const m of order(gen(),tm,ply)){
    const q=!(m>>17&CAP)&&!(m>>14&7),pi=bd[m&127];if(!make(m))continue;k++;let v;
    if(k==1)v=-search(d-1,-be,-al,ply+1,true);
    else{const red=q&&!chk&&d>=3&&k>4?(k>12?2:1):0;v=-search(d-1-red,-al-1,-al,ply+1,true);if(v>al&&(red||v<be))v=-search(d-1,-be,-al,ply+1,true)}
    unmake(m);if(stopped)return 0;
    if(v>best){best=v;bm=m;if(!ply)rootBest=m;if(v>al)al=v;if(v>=be){if(q){if(kill[ply*2]!=m){kill[ply*2+1]=kill[ply*2];kill[ply*2]=m}hist[pi*128+(m>>7&127)]+=d*d}break}}
  }
  if(!k)return chk?ply-MATE:0;
  let sv=best;if(sv>MATE-200)sv+=ply;else if(sv<200-MATE)sv-=ply;
  tK[i]=hi;tM[i]=bm;tV[i]=sv<<8|Math.min(d,63)<<2|(best>=be?1:best<=a0?2:3);return best;
}
// Najbolji potez u zadanom vremenu; ocjena iz perspektive igrača na potezu.
function best(ms,maxD=40){
  const L=legal();if(!L.length)return{move:'',score:inCheck()?-MATE:0,depth:0};
  reset(ms);let mv=L[0],sc=0,dd=0;
  for(let d=1;d<=maxD;d++){rootBest=0;const v=search(d,-INF,INF,0,false);if(stopped){if(rootBest)mv=rootBest;break}mv=rootBest;sc=v;dd=d;if(Math.abs(v)>MATE-200&&MATE-Math.abs(v)<=d)break}
  return{move:uci(mv),score:sc,depth:dd};
}

// ---------- Razine ----------
// d: dubina (3.4 = 40 % poteza na dubini 4), s: šum procjene (stotinke pješaka), p: vjerojatnost previda, l: najveći gubitak pri previdu, b: polupotezi iz otvaranja
const LV={
  700:{d:2,s:92,p:.28,l:950,b:2},
  800:{d:2,s:80,p:.23,l:900,b:3},
  900:{d:2.15,s:69,p:.19,l:800,b:4},
  1000:{d:2.35,s:60,p:.155,l:700,b:4},
  1100:{d:2.55,s:51,p:.125,l:600,b:5},
  1200:{d:2.8,s:44,p:.1,l:520,b:6},
  1300:{d:3,s:37,p:.078,l:450,b:6},
  1400:{d:3.1,s:34,p:.066,l:380,b:8},
  1500:{d:3.35,s:28,p:.048,l:300,b:8},
  1600:{d:3.7,s:20,p:.025,l:250,b:10}};
const BOOK=`e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6
e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6
e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7
e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6
e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 b1c3 f8b4
e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d2d4 d6d5
e2e4 e7e5 b1c3 g8f6 f1c4 b8c6 d2d3 f8c5
e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6
e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 d7d6
e2e4 c7c5 b1c3 b8c6 g1f3 g7g6 d2d4 c5d4 f3d4 f8g7
e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7 e4e5 f6d7
e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6
e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6
e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5
e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5
d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8
d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5
d2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 b1d2 e7e6
d2d4 d7d5 g1f3 g8f6 c1f4 e7e6 e2e3 f8d6 f4g3 e8g8
d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8
d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8 f1d3 d7d5
c2c4 e7e5 b1c3 g8f6 g1f3 b8c6 g2g3 d7d5
g1f3 d7d5 g2g3 g8f6 f1g2 e7e6 e1g1 f8e7 d2d3 e8g8`.split('\n').map(l=>l.split(' '));
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2831853*Math.random());

function play(level,moves,par){
  const o=par||LV[level],L=legal();if(!L.length)return{move:''};
  if(moves&&moves.length<o.b){const c=BOOK.filter(l=>l.length>moves.length&&moves.every((m,i)=>l[i]==m));if(c.length)return{move:c[Math.random()*c.length|0][moves.length],book:true}}
  if(L.length==1)return{move:uci(L[0]),forced:true};
  reset(0);let ph=0;for(let s=0;s<120;s++)if(!(s&136))ph+=PH[bd[s]&7];
  const slip=Math.random()<o.p,dd=Math.floor(o.d+Math.random()),d=(slip?2:dd)+(ph<=2?2:ph<=8?1:0),margin=slip?o.l:o.s*4+10,sc=[];let top=-INF;
  for(const m of order(L,0,0)){make(m);const a=Math.max(-INF,top-margin);const v=-search(d-1,-INF,-a,1,true);unmake(m);if(v>a){sc.push({m,v});if(v>top)top=v}}
  let c=sc.filter(x=>x.v>=top-margin);
  if(slip){
    // Previd: potez se bira na prvi pogled, bez protivnikova odgovora (osim očitog uzimanja iste figure).
    for(const x of c){const a=bd[x.m&127]&7,g=x.m>>17&CAP?VM[bd[x.m>>7&127]&7]||90:0;make(x.m);x.w=-evaluate()+gauss()*o.s;if(a!=K&&VM[a]>g&&attacked(x.m>>7&127,side))x.w-=VM[a]-g;unmake(x.m)}
  }else for(const x of c)x.w=x.v+gauss()*o.s;
  c.sort((a,b)=>b.w-a.w);return{move:uci(c[0].m)};
}
function handle(q){setup(q.moves,q.fen);return q.type=='play'?play(q.level,q.moves):best(q.ms)}
function perft(d){if(!d)return 1;let k=0;for(const m of gen())if(make(m)){k+=perft(d-1);unmake(m)}return k}

return{load,setup,legal,find,make,unmake,san,uci,status,inCheck,onlyKing,best,play,handle,perft,evaluate,sq,nm,LV,MATE,
  board:()=>bd,get side(){return side},get king(){return kings[side]},get hash(){return[lo,hi]}};
}
