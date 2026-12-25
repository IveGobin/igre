// Sav zvuk nastaje u kodu: motor, oružje i glazba.
const MF=m=>440*2**((m-69)/12);
const MUSIC=[
 {k:'olovo',n:'Olovo',d:'Brza i oštra, za utrku',bpm:138},
 {k:'noc',n:'Noćna vožnja',d:'Topli sintesajzeri, lagan ritam',bpm:84},
 {k:'lofi',n:'Lo-fi garaža',d:'Mekani akordi i pucketanje ploče',bpm:74},
 {k:'obala',n:'Obala',d:'Valovi i rijetki, zvonki tonovi',bpm:60},
 {k:'kisa',n:'Kiša na limu',d:'Kiša i tihi klavir',bpm:56},
 {k:'nista',n:'Bez glazbe',d:'Samo motor i efekti',bpm:60}];
const AU={on:true,track:'olovo',vol:{mus:70,eng:60,fx:75},ctx:null,
 /* iPhone: "playback" is heard in silent mode too; a paused or interrupted context may only be resumed from a tap */
 sess(){try{navigator.audioSession.type=this.on?'playback':'auto'}catch{}},
 wake(){const c=AU.ctx;if(c&&AU.on&&c.state!=='running')c.resume()},
 init(){this.sess();if(this.ctx){this.ctx.resume?.();return}try{const A=new(window.AudioContext||window.webkitAudioContext)();this.build(A);setInterval(()=>this.seq(),60)}catch(e){this.ctx=null}},
 build(A){this.ctx=A;const G=(to,v=1)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g};
  const k=A.createDynamicsCompressor();k.connect(A.destination);this.out=G(k);this.fx=G(this.out);this.eb=G(this.out);this.mg=G(this.out);
  const b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;
  // jeka za mirne podloge
  this.wet=G(this.mg);const dl=A.createDelay(1),fb=G(dl,.42),lp=A.createBiquadFilter();dl.delayTime.value=.42;lp.type='lowpass';lp.frequency.value=2200;this.wet.connect(dl);dl.connect(lp);lp.connect(fb);lp.connect(G(this.mg,.5));
  this.eg=G(this.eb,0);this.ef=A.createBiquadFilter();this.ef.type='lowpass';this.ef.frequency.value=500;this.o1=A.createOscillator();this.o1.type='sawtooth';this.o2=A.createOscillator();this.o2.type='square';this.o1.connect(this.ef);this.o2.connect(G(this.ef,.4));this.ef.connect(this.eg);this.o1.start();this.o2.start();
  this.next=A.currentTime+.1;this.st=0;this.set();this.bed()},
 // trajna šumna podloga: valovi, kiša ili gramofonska ploča
 bed(){const A=this.ctx;if(!A)return;if(this.bd){const o=this.bd;this.bd=null;o.g.gain.setTargetAtTime(0,A.currentTime,.3);o.n.forEach(x=>x.stop(A.currentTime+2))}
  const c={obala:['lowpass',650,.34,.09,.26],kisa:['bandpass',2600,.2,.05,.03],lofi:['highpass',5200,.012,.3,.004]}[this.track];if(!c)return;
  const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();s.buffer=this.nb;s.loop=true;f.type=c[0];f.frequency.value=c[1];if(c[0]==='bandpass')f.Q.value=.4;g.gain.value=0;g.gain.setTargetAtTime(c[2],A.currentTime,.6);l.frequency.value=c[3];lg.gain.value=c[4];l.connect(lg).connect(g.gain);s.connect(f).connect(g).connect(this.mg);s.start();l.start();this.bd={g,n:[s,l]}},
 pickTrack(k){if(k===this.track)return;this.track=k;this.set();this.st=0;if(this.ctx)this.next=this.ctx.currentTime+.15;this.bed()},
 noise(t,l,f,v,to,type='lowpass'){const A=this.ctx,s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=this.nb;q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(Math.max(40,f*.2),t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(q).connect(g).connect(to||this.fx);s.start(t,Math.random()*.5,l)},
 tone(t,f,f2,l,v,type='square',to){const A=this.ctx,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(to||this.fx);o.start(t);o.stop(t+l)},
 // mekan ton s polaganim početkom i krajem
 pad(t,m,l,v,type='triangle',cut=900,at=.8,to){const A=this.ctx,g=A.createGain(),q=A.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(at,l*.4));g.gain.setValueAtTime(v,t+l*.7);g.gain.linearRampToValueAtTime(0,t+l*1.15);for(const d of[-5,5]){const o=A.createOscillator();o.type=type;o.frequency.value=MF(m);o.detune.value=d;o.connect(q);o.start(t);o.stop(t+l*1.15+.02)}q.connect(g).connect(to||this.mg)},
 // zaobljen udarac tipke
 key(t,m,l,v,to){const A=this.ctx,g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+l);for(const[r,w]of[[1,1],[2,.22],[3.01,.07]]){const o=A.createOscillator(),h=A.createGain();o.frequency.value=MF(m)*r;h.gain.value=w;o.connect(h).connect(g);o.start(t);o.stop(t+l)}g.connect(to||this.wet)},
 play(k,v=1){const A=AU.ctx;if(!A||!AU.on||v<.03)return;const t=A.currentTime;
  if(k==='shot'){if(t-(AU.ls||0)<.03)return;AU.ls=t;AU.noise(t,.09,3200,v*.5);AU.tone(t,190,60,.06,v*.3)}
  if(k==='hit'){if(t-(AU.lh||0)<.05)return;AU.lh=t;AU.noise(t,.05,5000,v*.4,null,'highpass')}
  if(k==='crash'){AU.noise(t,.22,1500,v*.7);AU.tone(t,130,50,.15,v*.4,'triangle')}
  if(k==='boom'){AU.noise(t,1,900,v);AU.tone(t,95,28,.6,v*.8,'sine')}
  if(k==='pick'){AU.tone(t,620,640,.08,v*.18);AU.tone(t+.07,930,950,.14,v*.18)}
  if(k==='drop')AU.tone(t,240,120,.12,v*.3,'triangle');
  if(k==='lap'){AU.tone(t,520,520,.1,v*.2);AU.tone(t+.1,780,780,.18,v*.2)}
  if(k==='rocket'){AU.noise(t,.5,2600,v*.6);AU.tone(t,260,90,.4,v*.25,'sawtooth')}
  if(k==='hiss')AU.noise(t,.8,5200,v*.35,null,'highpass');if(k==='splash')AU.noise(t,.25,2400,v*.5);
  if(k==='shield'){AU.tone(t,330,660,.3,v*.25,'triangle');AU.tone(t+.08,495,990,.35,v*.15,'triangle')}
  if(k==='jump')AU.tone(t,180,420,.28,v*.3,'triangle');if(k==='bell')AU.tone(t,740,720,.3,v*.3,'triangle');
  if(k==='siren')for(let i=0;i<4;i++)AU.tone(t+i*.28,i%2?620:820,i%2?600:800,.27,v*.2,'triangle');
  if(k==='beep')AU.tone(t,440,440,.16,v*.25);if(k==='go')AU.tone(t,880,880,.45,v*.25);
  if(k==='click')AU.tone(t,300,210,.05,v*.15);if(k==='buy'){AU.noise(t,.06,4000,v*.3,null,'highpass');AU.tone(t+.05,700,1050,.14,v*.16)}},
 engine(c){if(!this.ctx)return;const t=this.ctx.currentTime;if(!c||c.hp<=0){this.eg.gain.setTargetAtTime(0,t,.1);return}const r=Math.abs(c.vf)/c.top,gear=Math.min(4,Math.floor(r*5)),x=r*5-gear,f=46+gear*9+x*46+(c.on?22:0);this.o1.frequency.setTargetAtTime(f,t,.04);this.o2.frequency.setTargetAtTime(f*.5,t,.04);this.ef.frequency.setTargetAtTime(320+r*1100+(c.on?900:0),t,.05);this.eg.gain.setTargetAtTime(.2+r*.07,t,.1)},
 seq(){const A=this.ctx;if(!A)return;if(A.state!=='running'||!this.on){this.next=A.currentTime+.05;return}if(this.next<A.currentTime-.3)this.next=A.currentTime;this.fill(A.currentTime+.2)},
 fill(to){const T=MUSIC.find(m=>m.k===this.track)||MUSIC[0],S=60/T.bpm/4;while(this.next<to){const i=this.st++;this['m_'+T.k]?.(this.next,i%16,Math.floor(i/16),S);this.next+=S}},
 m_olovo(t,s,b,S){const m=this.mg,ch=[0,0,-4,-2,0,0,3,-2][b%8],rf=[0,-1,0,0,12,-1,0,3,-1,0,0,-1,10,-1,7,3][s];
  if(rf>=0){const f=55*2**((ch+rf)/12);this.tone(t,f,f,S*.95,.21,'sawtooth',m)}
  if(b%16>=4&&s%4===0){const n=[12,15,19,22,19,15,24,19][(b*4+s/4)%8]+ch,f=110*2**(n/12);this.tone(t,f,f*.998,S*3.4,.065,'square',m)}
  if(s%8===0||s===10&&b%2)this.tone(t,150,42,.14,.45,'sine',m);if(s%8===4)this.noise(t,.14,3800,.25,m);if(s%2===0)this.noise(t,.03,8000,s%4?.11:.065,m,'highpass')},
 m_noc(t,s,b,S){const C=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,64]][b%4],m=this.mg;
  if(s===0)for(const n of C)this.pad(t,n,S*16,.035,'sawtooth',700);if(s%4===0||s===14)this.pad(t,C[0]-24+(s===14?12:0),S*2.6,.15,'triangle',400,.03);
  if(b%8>=2&&s%2===0)this.key(t,C[[0,2,1,3,2,1,3,2][s/2]]+12,.7,.055);if(s%8===0)this.tone(t,110,40,.2,.32,'sine',m);if(s%8===4)this.noise(t,.18,1800,.08,m);if(s%4===2)this.noise(t,.05,7000,.03,m,'highpass')},
 m_lofi(t,s,b,S){const C=[[50,57,60,64,65],[43,53,59,64,69],[48,55,59,62,64],[45,55,60,64,71]][b%4],m=this.mg;if(s%2)t+=S*.3;
  if(s===0||s===7)C.slice(1).forEach((n,i)=>this.key(t+i*.018,n,s?1.3:2.6,s?.04:.075));if(s===0||s===10)this.pad(t,C[0]-12,S*5,.17,'sine',500,.02);
  if(s===0||s===7||s===10&&b%2)this.tone(t,95,42,.18,.34,'sine',m);if(s%8===4)this.noise(t,.12,2300,.11,m);if(s%2===0)this.noise(t,.035,7000,.028,m,'highpass');
  if(b%8>=4&&[3,6,11,14].includes(s)&&Math.random()<.55)this.key(t,[72,74,76,79,81][Math.floor(Math.random()*5)],1.2,.05);if(Math.random()<.18)this.noise(t+Math.random()*S,.008,6000,.07,m,'highpass')},
 m_obala(t,s,b,S){const C=[[48,55,64],[45,52,60],[53,60,69],[43,50,59]][Math.floor(b/2)%4];if(b%2===0&&s===0)for(const n of C)this.pad(t,n,S*32,.06,'triangle',800,2.5);
  if(s%2===0&&Math.random()<(s%8?.2:.55))this.key(t,[72,74,76,79,81,84,86][Math.floor(Math.random()*7)],2.4,.085)},
 m_kisa(t,s,b,S){const C=[[45,57,60,64,71],[41,53,60,64,67],[48,55,62,64,71],[43,55,59,62,69]][b%4];if(s===0){this.key(t,C[0],5,.16);this.pad(t,C[1],S*16,.045,'sine',600,1.5)}
  if([3,6,8,11,14].includes(s)&&Math.random()<.6)this.key(t,C[1+Math.floor(Math.random()*4)]+(Math.random()<.35?12:0),3.4,.095)},
 set(){if(!this.ctx)return;const t=this.ctx.currentTime,q=v=>(v/100)**2,s=(g,v)=>{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,.03)};s(this.out,this.on?.9:0);s(this.mg,q(this.vol.mus)*1.5*({olovo:1.6,noc:.75,lofi:.72}[this.track]||1));s(this.eb,q(this.vol.eng)*1.5);s(this.fx,q(this.vol.fx)*1.4)}
};
