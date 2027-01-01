/* Helikopteri: zvuk iz oscilatora i šuma. Rotor, borba, znakovi i dvije skladbe koje se sviraju uživo iz nota. */
'use strict';
let zapis={rotor:.5,efekti:.7,glazba:.5,pjesma:'akcija',tezina:1,nacin:'borba',tih:false,zum:1,rekord:0};
try{Object.assign(zapis,JSON.parse(localStorage.getItem('helikopteri')||'{}'))}catch{}
const spremi=()=>{try{localStorage.setItem('helikopteri',JSON.stringify(zapis))}catch{}};
let ac=null,izlaz,grR,grE,grG,jeka,rot=null,sumB;
function zvukKreni(){if(ac){if(ac.state!=='running'&&!zapis.tih)ac.resume();return}
 try{ac=new(self.AudioContext||self.webkitAudioContext)();izlaz=ac.createDynamicsCompressor();izlaz.connect(ac.destination);grR=ac.createGain();grE=ac.createGain();grR.connect(izlaz);grE.connect(izlaz);grG=ac.createGain();grG.connect(izlaz);
  {const n=ac.sampleRate*2.4,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(random()*2-1)*(1-i/n)**3}jeka=ac.createConvolver();jeka.buffer=b;const g=ac.createGain();g.gain.value=.5;jeka.connect(g);g.connect(grG)}
  sumB=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=sumB.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){const w=random()*2-1;p=.96*p+.04*w;d[i]=w*.4+p*2.6}for(let i=0;i<2000;i++)d[i]=lerp(d[d.length-2000+i],d[i],i/2000);
  /* udar lopatica: šum i duboki ton koje otvara pilasti val, uz fijuk turbine i vjetar */
  const sum=(t,f,q)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=sumB;s.loop=true;b.type=t;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);g.connect(grR);s.start(0,random()*3);return{b,g}};
  const lop=sum('lowpass',420,.7),vj=sum('bandpass',700,.5);lop.g.gain.value=0;vj.g.gain.value=0;const lfo=ac.createOscillator(),dub=ac.createGain();lfo.type='sawtooth';lfo.frequency.value=10;const obl=ac.createWaveShaper(),kr=new Float32Array(257);for(let i=0;i<257;i++){const x=i/256;kr[i]=x<.06?x/.06:exp(-(x-.06)*5)}obl.curve=kr;lfo.connect(obl);obl.connect(dub);dub.gain.value=0;dub.connect(lop.g.gain);
  const bas=ac.createOscillator(),bg=ac.createGain(),bd=ac.createGain();bas.type='triangle';bas.frequency.value=58;bg.gain.value=0;obl.connect(bd);bd.gain.value=0;bd.connect(bg.gain);bas.connect(bg);bg.connect(grR);
  const tur=ac.createOscillator(),tg=ac.createGain();tur.type='sine';tur.frequency.value=900;tg.gain.value=0;tur.connect(tg);tg.connect(grR);lfo.start();bas.start();tur.start();rot={bas,lfo,dub,bd,tur,tg,vj,lop};
  jacina();if(zapis.tih)ac.suspend();setInterval(sviraj,70)}catch{ac=null}}
function jacina(){if(!ac)return;grR.gain.value=zapis.rotor**1.5*.9;grE.gain.value=zapis.efekti**1.5*.8;grG.gain.value=zapis.glazba**1.5*.75}
function zvukRotora(ok,brzina,teret,tiho){if(!rot||ac.state!=='running')return;const t=ac.currentTime,s=(p,v)=>p.setTargetAtTime(v,t,.08),k=tiho?0:ok;s(rot.lfo.frequency,2+ok*14*HELI.ton);s(rot.bas.frequency,58*HELI.ton);s(rot.dub.gain,k*(.75+teret*.35));s(rot.bd.gain,k*(.34+teret*.2));s(rot.tur.frequency,(250+ok*1150+teret*60)*HELI.ton);s(rot.tg.gain,k*.018);s(rot.vj.g.gain,k*min(1,brzina/8.5)**2*.3);s(rot.vj.b.frequency,500+brzina*70)}
function ton(v,f0,f1,t,d,g){const o=ac.createOscillator(),a=ac.createGain();o.type=v;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(grE);o.start(t);o.stop(t+d+.02)}
function znak(n){if(!ac||ac.state!=='running')return;const t=ac.currentTime;if(n==='oznaka')[587,880].forEach((f,i)=>ton('triangle',f,f,t+i*.11,.35,.35));else if(n==='kraj')[440,554,659,880].forEach((f,i)=>ton('triangle',f,f,t+i*.14,.6,.32));else if(n==='ne')ton('square',190,150,t,.18,.12);else if(n==='tlo')ton('sine',95,45,t,.16,.6)}
/* šum s filtrom koji se zatvara: pucnji i eksplozije */
function prasak(t,d,g,f0,f1,v='lowpass',q=.7,na=grE){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=sumB;s.loop=true;b.type=v;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(na);s.start(t,random()*3);s.stop(t+d+.02)}
const zadnjiZ={};
/* d = udaljenost u poljima, tiše što je dalje */
function pucanj(n,d=0){if(!ac||ac.state!=='running')return;const t=ac.currentTime;if(t-(zadnjiZ[n]||0)<.04)return;zadnjiZ[n]=t;const k=1/(1+d*d*.012);
 ({top:()=>{prasak(t,.07,.55*k,3400,500);ton('square',210,70,t,.05,.14*k)},raketa:()=>{prasak(t,.55,.6*k,600,2600,'bandpass',.8);prasak(t,.12,.5*k,1800,300)},vodena:()=>{prasak(t,.9,.7*k,400,3200,'bandpass',.9);ton('sawtooth',120,300,t,.4,.1*k)},
 mitraljez:()=>prasak(t,.06,.34*k,2200,400),flak:()=>{prasak(t,.11,.55*k,1500,220);ton('triangle',150,55,t,.09,.25*k)},tenk:()=>{prasak(t,.4,.9*k,1100,90);ton('sine',110,34,t,.3,.6*k)},
 mala:()=>{prasak(t,.5,.9*k,1500,90);ton('sine',120,36,t,.32,.5*k)},velika:()=>{prasak(t,1.5,1.5*k,1300,50);prasak(t+.06,.9,.6*k,3200,200);ton('sine',95,24,t,1,1*k)},udar:()=>{prasak(t,.08,.5,2600,700,'bandpass',2);ton('square',320,120,t,.07,.16)},zvek:()=>ton('triangle',rnd(1500,2300),900,t,.05,.10*k),
 mamci:()=>{for(let i=0;i<4;i++)prasak(t+i*.07,.2,.35,5200,1400,'highpass')},uzbuna:()=>{ton('square',1180,1180,t,.09,.16);ton('square',1180,1180,t+.14,.09,.16)},gorivo:()=>{ton('triangle',520,520,t,.14,.3);ton('triangle',392,392,t+.18,.2,.3)},
 uzmi:()=>[440,587,740].forEach((f,i)=>ton('triangle',f,f,t+i*.07,.2,.3)),lovi:()=>ton('sine',1500,1500,t,.05,.1),prazno:()=>ton('square',140,120,t,.06,.12)})[n]?.()}

/* ---------- glazba ---------- */
const PJESME={akcija:'Akcijska',mirna:'Mirna ambijentalna',nema:'Bez glazbe'};if(!PJESME[zapis.pjesma])zapis.pjesma='akcija';
let napetost=0,nap=0,gKor=0,gT=0,gSvira='',gTiho=false;
const hz=n=>440*2**((n-69)/12);
/* nota s filtrom: a nalet, lp otvor filtra, j udio jeke */
function nota(v,n,t,d,g,{a=.01,lp=2000,j=0,raz=0}={}){const o=ac.createOscillator(),b=ac.createBiquadFilter(),k=ac.createGain();o.type=v;o.frequency.value=hz(n);o.detune.value=raz;b.type='lowpass';b.frequency.setValueAtTime(lp,t);b.frequency.exponentialRampToValueAtTime(max(80,lp*.45),t+d);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(g,t+a);k.gain.setValueAtTime(g,max(t+a,t+d*.6));k.gain.linearRampToValueAtTime(.0001,t+d);o.connect(b);b.connect(k);k.connect(grG);if(j){const e=ac.createGain();e.gain.value=j;k.connect(e);e.connect(jeka)}o.start(t);o.stop(t+d+.03)}
/* teme: [korak od 16, nota, trajanje u koracima] po taktu */
const TEMA=[[[0,62,6],[6,65,2],[8,69,8]],[[0,70,6],[6,69,2],[8,65,8]],[[0,65,6],[6,67,2],[8,69,4],[12,72,4]],[[0,67,10],[12,64,4]],[[0,62,6],[6,65,2],[8,74,8]],[[0,72,4],[4,70,4],[8,69,8]],[[0,69,6],[6,67,2],[8,65,8]],[[0,64,8],[8,61,8]]];
const AKORDI=[[38,[50,57,62,65]],[34,[50,53,58,62]],[41,[53,57,60,65]],[36,[52,55,60,64]],[38,[50,57,62,65]],[34,[53,58,62,65]],[31,[50,55,58,62]],[33,[49,52,57,64]]];
const MIRNI=[[33,[57,60,64,71]],[41,[57,60,65,67]],[36,[55,60,62,64]],[40,[55,59,62,66]]];
function sviraj(){if(!ac||ac.state!=='running'||zapis.pjesma==='nema'||zapis.glazba<=0)return;const t0=ac.currentTime;if(gSvira!==zapis.pjesma){gSvira=zapis.pjesma;gKor=0;gT=t0+.1}if(gT<t0-.4)gT=t0+.05;nap+=(napetost-nap)*.03;if(gTiho)return;
 while(gT<t0+.26){if(gSvira==='akcija'){const k=60/114/4,s=gKor%16,b=floor(gKor/16)%8,dio=floor(gKor/128)%2,[r,A]=AKORDI[b],t=gT,J=nap>.25,Jj=nap>.6;
   if(s===0)for(const n of A){nota('sawtooth',n,t,k*17,.045,{a:.35,lp:700+nap*900,j:.5,raz:-7});nota('sawtooth',n,t,k*17,.045,{a:.35,lp:700+nap*900,raz:7})}
   if(s%2===0)nota('sawtooth',r+(s===6||s===14?12:0),t,k*1.7,.20,{lp:280+nap*420});if(s===0||s===8)nota('sine',r,t,k*5,.28,{lp:400});
   if(s===0||s===8||(J&&s===10)||(Jj&&s===3)){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);g.gain.setValueAtTime(.55+nap*.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(grG);o.start(t);o.stop(t+.22)}
   if(J&&(s===4||s===12)){prasak(t,.17,.34+nap*.16,3600,900,'bandpass',.6,grG);prasak(t,.1,.2,1400,300,'lowpass',.7,grG)}if(J?s%2===0:s%4===2)prasak(t,s%4===2?.07:.035,.10+nap*.06,8500,6500,'highpass',.7,grG);if(Jj&&b%4===3&&s>11)prasak(t,.11,.36,500+s*60,160,'lowpass',1,grG);
   if(Jj&&s%2===1)nota('square',A[(s>>1)%4]+12,t,k*.9,.028,{lp:1800,j:.3});
   if(dio||nap>.4)for(const[q,n,d]of TEMA[b])if(q===s){nota('sawtooth',n,t,k*d,.085,{a:.04,lp:1500+nap*700,j:.5});nota('triangle',n-12,t,k*d,.10,{a:.03,lp:1200,j:.3})}
   gT+=k}
  else{const k=60/60/4,s=gKor%32,b=floor(gKor/32)%4,[r,A]=MIRNI[b],t=gT;if(s===0){nota('sine',r,t,k*33,.22,{a:1.6,lp:300});A.forEach((n,i)=>{nota('triangle',n,t+i*.25,k*33,.085,{a:2,lp:900,j:.8,raz:-5});nota('sine',n+12,t+i*.25,k*30,.03,{a:3,lp:2200,j:.8,raz:5})})}
   if(s%4===0&&random()<.42){const n=[69,71,72,74,76,79,81][floor(random()*7)];nota('sine',n,t,2.2,.085,{a:.01,lp:3500,j:1});nota('sine',n+12,t,1.2,.022,{a:.01,lp:5000,j:1})}if(s===16&&random()<.5)nota('triangle',A[1]-12,t,k*14,.09,{a:.8,lp:700,j:.6});gT+=k}
  gKor++}}
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(!zapis.tih)ac.resume().catch(()=>{})});
