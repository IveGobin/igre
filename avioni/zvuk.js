/* Avioni: zvuk i glazba, sve iz oscilatora */
let ac,mg,sg,ag,nb,song=null,nextT=0,stepN=0,pauza=false;
let store={hi:0,un:1,ship:0,dif:1,mute:false,zv:'akcija',vp:.7,ve:.7,ig2:false,ship2:1,kraj:false,nad:{}};
/* zapis iz ranijeg izdanja s osam misija prepoznaje se po sadržaju i prenosi u novi raspored misija */
try{let z=JSON.parse(localStorage.getItem('avioni')||'null');if(!z)for(const k of Object.keys(localStorage)){let o;try{o=JSON.parse(localStorage[k])}catch(e){}if(o&&o.un&&o.zv&&'vp'in o&&'ship'in o){z=o;z.un=z.kraj?11:[1,2,4,5,6,8,10,11][z.un-1]||1;localStorage.setItem('avioni',JSON.stringify(z));localStorage.removeItem(k);break}}Object.assign(store,z)}catch(e){}
const save=()=>{try{localStorage.setItem('avioni',JSON.stringify(store))}catch(e){}};
function audio(){if(ac){if(ac.state!=='running'&&!store.mute)ac.resume();return}
 try{ac=new(self.AudioContext||self.webkitAudioContext)();const out=ac.createDynamicsCompressor();out.connect(ac.destination);mg=ac.createGain();mg.gain.value=.27*store.vp;mg.connect(out);sg=ac.createGain();sg.gain.value=.43*store.ve;sg.connect(out);ag=ac.createGain();ag.gain.value=0;ag.connect(out);
 nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;if(store.mute)ac.suspend();ugodi();setInterval(seq,60)}catch(e){ac=null}}
function osc(type,f0,f1,t,d,v,dst=sg){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(max(20,f1),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(dst);o.start(t);o.stop(t+d+.02)}
function nz(t,d,v,f,q='lowpass',dst=sg,do_){const s=ac.createBufferSource(),a=ac.createGain(),b=ac.createBiquadFilter();s.buffer=nb;s.loop=true;b.type=q;b.frequency.setValueAtTime(f,t);if(do_)b.frequency.exponentialRampToValueAtTime(do_,t+d);else if(q==='lowpass')b.frequency.exponentialRampToValueAtTime(max(60,f*.15),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(dst);s.start(t,random()*.5);s.stop(t+d+.02)}
const lastS={};
function sfx(n){if(!ac||ac.state!=='running')return;const t=ac.currentTime;if(t-(lastS[n]||0)<.045)return;lastS[n]=t;
 ({shot:()=>{nz(t,.05,.16,3200);osc('square',520,170,t,.05,.1)},laser:()=>osc('sawtooth',1500,240,t,.25,.16),miss:()=>nz(t,.3,.25,900,'bandpass',sg,3200),
 hit:()=>osc('square',240,160,t,.03,.12),tink:()=>osc('triangle',2200,1800,t,.04,.12),boom:()=>{nz(t,.3,.5,2000);osc('triangle',170,40,t,.24,.4)},big:()=>{nz(t,1,.9,1300);osc('sine',120,26,t,.9,.8)},
 cap:()=>{osc('square',660,660,t,.07,.2);osc('square',990,990,t+.07,.12,.2)},pow:()=>[523,659,784,1047].forEach((f,i)=>osc('square',f,f,t+i*.05,.12,.2)),nov:()=>{osc('square',1320,1320,t,.05,.15);osc('square',1760,1760,t+.05,.14,.15)},
 die:()=>{nz(t,1,.9,3000);osc('sawtooth',620,40,t,.9,.4)},warn:()=>{for(let i=0;i<3;i++)osc('sawtooth',440,300,t+i*.4,.3,.25)},alarm:()=>osc('square',880,700,t,.16,.16),life:()=>[784,988,1175,1568].forEach((f,i)=>osc('triangle',f,f,t+i*.09,.2,.4)),
 sh:()=>osc('triangle',500,120,t,.25,.5),au:()=>{osc('triangle',320,90,t,.18,.5);nz(t,.15,.3,1200)},grom:()=>nz(t,1.4,.8,900),mlaz:()=>{nz(t,2.4,.7,300,'bandpass',sg,2600)},ne:()=>osc('square',180,140,t,.14,.2),radio:()=>osc('square',1200,1200,t,.03,.06)})[n]?.()}
/* i = misija, boss = glazba velike mete; i < 0 = hangar */
function setSong(i,boss){let s=(i+1)*83+(boss?13:0)+5;const R=()=>hash(s++,77),L=LV[max(0,i)],prog=boss?[0,1,0,-2]:i<0?[0,-4,3,-2]:[[0,-4,-2,3],[0,3,-2,-5],[0,5,3,-2],[0,-2,-4,-2]][i%4],sc=boss?[0,2,3,5,7,8,11]:[0,2,3,5,7,8,10];
 const mot=()=>{let d=floor(R()*4)+3;return Array.from({length:16},(_,k)=>{if(R()>(k%4===0?.95:k%2?.3:.6))return null;d=clamp(d+floor(R()*5)-2,0,11);return d})};
 const A=mot(),B=mot(),C=mot();song={root:i<0?45:L.key,bpm:i<0?104:L.bpm*(boss?1.1:1),prog,sc,mel:[A,B,A,C],boss,mir:i<0};stepN=0;if(ac)nextT=ac.currentTime+.1}
const mf=n=>440*2**((n-69)/12);
function seq(){if(!ac||ac.state!=='running')return;ag.gain.setTargetAtTime(tiho()?0:store.vp/.7,ac.currentTime,.12);if(tiho())return;if(store.zv==='jazz'){jazz();return}if(store.zv!=='akcija'){priroda();return}if(!song)return;if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;
 while(nextT<ac.currentTime+.18){const s=stepN%16,b=floor(stepN/16),d=60/song.bpm/4,r=song.root+song.prog[b%4],t=nextT,part=floor(b/4)%4,mir=song.mir;
  if(mir?s%4===0:[0,2,3,6,8,10,11,14].includes(s)||song.boss)osc('sawtooth',mf(r+(s%8===6?12:0)),mf(r+(s%8===6?12:0)),t,d*1.7,.36,mg);
  if(!mir&&(s===0||s===6||s===12))for(const k of[0,7,12])osc('sawtooth',mf(r+24+k),mf(r+24+k),t,d*2.4,.07,mg);
  if(part&1||song.boss){const k=[0,7,12,15][s%4];osc('square',mf(r+24+k),mf(r+24+k),t,d*.8,.07,mg)}
  const m=song.mel[b%4][s];if(m!=null&&(part!==0||b%4>1)){const n=song.root+36+song.sc[m%7]+12*floor(m/7);osc('square',mf(n),mf(n),t,d*2.8,.17,mg);osc('sawtooth',mf(n+.07),mf(n+.07),t,d*2.8,.09,mg)}
  if(s%8===0||(song.boss&&s%4===0)||(!mir&&s===10))osc('sine',150,42,t,.13,.95,mg);if(s%8===4)nz(t,.14,mir?.25:.55,3500,'lowpass',mg);if(s%2===0)nz(t,.03,.18,7000,'highpass',mg);if(!mir&&b%4===3&&s>11)nz(t,.09,.4,1500+s*120,'lowpass',mg);
  nextT+=d;stepN++}}

/* ---------- pozadinski zvukovi po izboru ---------- */
const ZVUKOVI={akcija:'Akcijska glazba',jazz:'Lagani jazz',more:'Zvuk mora',oluja:'Oluja',kisa:'Kiša',noc:'Ljetna noć',tisina:'Bez pozadine'};
if(!ZVUKOVI[store.zv])store.zv='akcija';
let sum=[],iduci=0;
/* trajni šum kroz filtar; dva spora vala mu mijenjaju glasnoću pa ne zvuči kao petlja */
function sumi(vrsta,f,q,v,valovi=[],vf=0){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=dugi();s.loop=true;b.type=vrsta;b.frequency.value=f;b.Q.value=q;a.gain.value=v;s.connect(b);b.connect(a);a.connect(ag);s.start(0,random()*5);sum.push(s);
 for(const[hz,d]of valovi){const o=ac.createOscillator(),k=ac.createGain();o.frequency.value=hz;k.gain.value=v*d;o.connect(k);k.connect(a.gain);if(vf){const m=ac.createGain();m.gain.value=vf*d;o.connect(m);m.connect(b.frequency)}o.start();sum.push(o)}}
let db;function dugi(){if(db)return db;db=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate);const d=db.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){const w=random()*2-1;p=.97*p+.03*w;d[i]=w*.35+p*3}/* spoj petlje bez pucketanja */const n=2000;for(let i=0;i<n;i++)d[d.length-n+i]=d[d.length-n+i]*(1-i/n)+d[0]*(i/n);return db}
/* u pauzi je pozadina tiha, osim nakratko dok se namješta glasnoća */
let slusaj=0;const tiho=()=>pauza&&performance.now()>slusaj;
function glasnoca(k,v){store[k]=v;store.mute=false;audio();if(!ac)return;if(k==='vp'){mg.gain.value=.27*v;slusaj=performance.now()+2500}else{sg.gain.value=.43*v}}
function ugodi(){if(!ac)return;for(const s of sum)try{s.stop()}catch{}sum=[];iduci=ac.currentTime+1.5;jt=ac.currentTime+.1;jn=0;nextT=ac.currentTime+.1;const z=store.zv;
 if(z==='more'){sumi('lowpass',420,.3,.17,[[.11,.55],[.067,.35]],160);sumi('bandpass',1500,.4,.055,[[.11,.7],[.067,.3]],500)}
 if(z==='oluja'){sumi('bandpass',420,1.4,.24,[[.09,.5],[.23,.3]],190);sumi('highpass',2600,.2,.11,[[.05,.3]])}
 if(z==='kisa'){sumi('highpass',2200,.2,.12,[[.06,.2]]);sumi('bandpass',800,.4,.07,[[.04,.3]])}
 if(z==='noc')sumi('lowpass',300,.2,.09,[[.05,.4]])}
/* povremeni glasovi: galeb, grom, kapi, cvrčci */
function priroda(){const t=ac.currentTime,z=store.zv;if(t<iduci)return;
 if(z==='more'){const f=rnd(1050,1350);for(let i=0;i<2+random()*3;i++){osc('sine',f*1.25,f*.8,t+i*.34,.28,.05,ag);osc('triangle',f*1.27,f*.8,t+i*.34,.24,.02,ag)}iduci=t+rnd(9,20)}
 else if(z==='oluja'){const v=rnd(.3,.75);nz(t,.35,v*.6,2400,'lowpass',ag);nz(t+.08,rnd(2.4,3.8),v,420,'lowpass',ag);nz(t+rnd(.5,.9),2.2,v*.7,200,'lowpass',ag);iduci=t+rnd(7,17)}
 else if(z==='kisa'){const f=rnd(700,1900);osc('sine',f,f*1.5,t,.05,rnd(.015,.05),ag);iduci=t+rnd(.05,.4)}
 else if(z==='noc'){const f=[4100,4450,3800][floor(random()*3)],v=rnd(.012,.03);for(let i=0;i<5;i++)osc('sine',f,f,t+i*.055,.04,v,ag);iduci=t+rnd(.3,.75)}
 else iduci=t+9}
/* lagani jazz u triolama: hodajući bas, metlice, električni klavir i rijetka melodija */
let jt=0,jn=0,jm=7;const JA=[[38,[53,57,60,64]],[43,[53,57,59,64]],[36,[52,55,59,62]],[45,[49,55,58,64]],[41,[52,57,60,64]],[46,[50,56,60,65]],[40,[50,55,59,62]],[45,[49,55,59,66]]],JL=[60,62,64,67,69,71,72,74,76,79];
function klavir(n,t,d,v){osc('sine',mf(n),mf(n),t,d,v,mg);osc('sine',mf(n)*2,mf(n)*2,t,d*.5,v*.22,mg);osc('triangle',mf(n)*1.002,mf(n)*1.002,t,d*.7,v*.25,mg)}
function jazz(){if(jt<ac.currentTime-.3)jt=ac.currentTime+.05;const d=60/88/3;while(jt<ac.currentTime+.18){const s=jn%12,b=floor(jn/12),q=s/3,t=jt+rnd(0,.008),[r,ak]=JA[b%8],sl=JA[(b+1)%8][0];
 if(s%3===0){const n=[r,r+(b%2?4:7),r+(b%3?12:9),sl+(random()<.5?1:-1)][q];osc('triangle',mf(n),mf(n),t,.52,.62,mg);osc('sine',mf(n),mf(n),t,.6,.4,mg)}
 if(s%3===0||s===5||s===11)nz(t,s%3?.07:.13,s%3?.09:.13,6500,'highpass',mg);if(s===3||s===9)nz(t,.2,.13,2600,'bandpass',mg);
 if(s===0||(s===5&&b%2)||(s===8&&b%4===2))for(const n of ak)klavir(n,t+rnd(0,.02),s?.7:1.9,.15);
 if(b%8>1&&(s%3===0||s%3===2)&&random()<(s%3?.28:.36)){jm=clamp(jm+floor(random()*5)-2,0,9);klavir(JL[jm]+((b%8===3||b%8===7)&&JL[jm]===72?1:0),t,1.1,.24)}
 jt+=d;jn++}}
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(!store.mute)ac.resume().catch(()=>{})});
