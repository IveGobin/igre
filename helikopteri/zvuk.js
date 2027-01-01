/* Helikopteri: zvuk iz oscilatora i šuma. Rotor, borba i znakovi; glazba je u glazba.js. */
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

document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(!zapis.tih)ac.resume().catch(()=>{})});
