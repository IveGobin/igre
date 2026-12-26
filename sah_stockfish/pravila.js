// Pravila šaha i kratka knjiga otvaranja. Poteze računa Stockfish (vidi ui.js).
function SahPravila(){
'use strict';
// Ploča 0x88: polje = red*16+stupac. Figure: 1-6 = P S L T D K, crne +8.
const P=1,N=2,B=3,R=4,Q=5,K=6,START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const CAP=1,EP=2,CASTLE=4,DBL=8,MATE=30000;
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

// ---------- Otvaranja ----------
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
function book(moves){const c=BOOK.filter(l=>l.length>moves.length&&moves.every((m,i)=>l[i]==m));return c.length?c[Math.random()*c.length|0][moves.length]:''}
function perft(d){if(!d)return 1;let k=0;for(const m of gen())if(make(m)){k+=perft(d-1);unmake(m)}return k}

return{load,setup,legal,find,make,unmake,san,uci,status,inCheck,onlyKing,book,perft,sq,nm,MATE,
  board:()=>bd,get king(){return kings[side]}};
}
