/* Helikopteri: zvuk iz oscilatora i šuma. Zasad rotor, vjetar i znakovi; glazba dolazi u fazi 2. */
'use strict';
let zapis={rotor:.6,efekti:.7,tih:false,zum:1,rekord:0};
try{Object.assign(zapis,JSON.parse(localStorage.getItem('helikopteri')||'{}'))}catch{}
const spremi=()=>{try{localStorage.setItem('helikopteri',JSON.stringify(zapis))}catch{}};
let ac=null,izlaz,grR,grE,rot=null,sumB;
function zvukKreni(){if(ac){if(ac.state!=='running'&&!zapis.tih)ac.resume();return}
 try{ac=new(self.AudioContext||self.webkitAudioContext)();izlaz=ac.createDynamicsCompressor();izlaz.connect(ac.destination);grR=ac.createGain();grE=ac.createGain();grR.connect(izlaz);grE.connect(izlaz);
  sumB=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=sumB.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){const w=random()*2-1;p=.96*p+.04*w;d[i]=w*.4+p*2.6}for(let i=0;i<2000;i++)d[i]=lerp(d[d.length-2000+i],d[i],i/2000);
  /* udar lopatica: šum i duboki ton koje otvara pilasti val, uz fijuk turbine i vjetar */
  const sum=(t,f,q)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=sumB;s.loop=true;b.type=t;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);g.connect(grR);s.start(0,random()*3);return{b,g}};
  const lop=sum('lowpass',420,.7),vj=sum('bandpass',700,.5);lop.g.gain.value=0;vj.g.gain.value=0;const lfo=ac.createOscillator(),dub=ac.createGain();lfo.type='sawtooth';lfo.frequency.value=10;const obl=ac.createWaveShaper(),kr=new Float32Array(257);for(let i=0;i<257;i++){const x=i/256;kr[i]=x<.06?x/.06:exp(-(x-.06)*5)}obl.curve=kr;lfo.connect(obl);obl.connect(dub);dub.gain.value=0;dub.connect(lop.g.gain);
  const bas=ac.createOscillator(),bg=ac.createGain(),bd=ac.createGain();bas.type='triangle';bas.frequency.value=58;bg.gain.value=0;obl.connect(bd);bd.gain.value=0;bd.connect(bg.gain);bas.connect(bg);bg.connect(grR);
  const tur=ac.createOscillator(),tg=ac.createGain();tur.type='sine';tur.frequency.value=900;tg.gain.value=0;tur.connect(tg);tg.connect(grR);lfo.start();bas.start();tur.start();rot={lfo,dub,bd,tur,tg,vj,lop};
  jacina();if(zapis.tih)ac.suspend()}catch{ac=null}}
function jacina(){if(!ac)return;grR.gain.value=zapis.rotor**1.5*.9;grE.gain.value=zapis.efekti**1.5*.8}
function zvukRotora(ok,brzina,teret,tiho){if(!rot||ac.state!=='running')return;const t=ac.currentTime,s=(p,v)=>p.setTargetAtTime(v,t,.08),k=tiho?0:ok;s(rot.lfo.frequency,2+ok*14);s(rot.dub.gain,k*(.75+teret*.35));s(rot.bd.gain,k*(.34+teret*.2));s(rot.tur.frequency,250+ok*1150+teret*60);s(rot.tg.gain,k*.018);s(rot.vj.g.gain,k*min(1,brzina/8.5)**2*.3);s(rot.vj.b.frequency,500+brzina*70)}
function ton(v,f0,f1,t,d,g){const o=ac.createOscillator(),a=ac.createGain();o.type=v;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(grE);o.start(t);o.stop(t+d+.02)}
function znak(n){if(!ac||ac.state!=='running')return;const t=ac.currentTime;if(n==='oznaka')[587,880].forEach((f,i)=>ton('triangle',f,f,t+i*.11,.35,.35));else if(n==='kraj')[440,554,659,880].forEach((f,i)=>ton('triangle',f,f,t+i*.14,.6,.32));else if(n==='ne')ton('square',190,150,t,.18,.12);else if(n==='tlo')ton('sine',95,45,t,.16,.6)}
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(!zapis.tih)ac.resume().catch(()=>{})});
