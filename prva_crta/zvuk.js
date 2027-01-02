'use strict';
/* Zvukovi i glazba slažu se u pregledniku, bez datoteka: šum kroz filtar i jednostavni tonovi.
   Način: 2 sve, 1 bez glazbe, 0 isključeno. Preglednik pušta zvuk tek nakon prvog klika ili tipke. */
const Zvuk=(()=>{
  let c=null,van,efekti,glazba,sum,motor,zrak,okolis,nacin=2,tema='',zad={},korak_=0,kad=0,stanje='naslov';
  try{const q=JSON.parse(localStorage.getItem('pcrta-zvuk'));if(q===0||q===1||q===2)nacin=q}catch{}
  const G=(v,na)=>{const g=c.createGain();g.gain.value=v;g.connect(na);return g};
  /* stalni zvuk: šum i tonovi iza filtra; glasnoća se mijenja poslije */
  function stalan(f,tonovi,sumG){const g=G(0,efekti),q=c.createBiquadFilter(),n=c.createBufferSource(),ng=G(sumG,q);q.type='lowpass';q.frequency.value=f;q.connect(g);n.buffer=sum;n.loop=true;n.connect(ng);n.start();const o=tonovi.map(([t,f])=>{const o=c.createOscillator();o.type=t;o.frequency.value=f;o.connect(q);o.start();return o});return{g,q,o,ng}}
  function slozi(ctx){c=ctx;van=c.createDynamicsCompressor();van.threshold.value=-17;van.ratio.value=6;const glavni=G(.9,c.destination);van.connect(glavni);efekti=G(1,van);glazba=G(.55,van);
    sum=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=sum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    motor=stalan(210,[['sawtooth',38],['square',27.5]],.5);zrak=stalan(620,[['sawtooth',92],['sawtooth',95.5]],.12);okolis=stalan(420,[],1);kad=c.currentTime+.1}
  function probudi(){if(!nacin||document.hidden)return false;try{if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;slozi(new A())}if(c.state!='running')c.resume()}catch{return false}return true}
  const spremno=()=>nacin&&c&&c.state=='running';
  /* mjesto: pan i udaljenost; l: glasnoća */
  function izlaz(t,traje,v,napad,pan,na){const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+napad);g.gain.exponentialRampToValueAtTime(.0001,t+traje);if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(na||efekti)}else g.connect(na||efekti);return g}
  function S(t,traje,f0,f1,v,o={}){const n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=sum;n.loop=true;f.type=o.v||'lowpass';if(o.q)f.Q.value=o.q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+traje);n.connect(f);f.connect(izlaz(t,traje,v,o.n??.003,o.pan,o.na));n.start(t,Math.random()*1.5);n.stop(t+traje+.02)}
  function O(t,traje,f0,f1,v,o={}){const n=c.createOscillator();n.type=o.v||'sine';n.frequency.setValueAtTime(f0,t);n.frequency.exponentialRampToValueAtTime(f1,t+traje);n.connect(izlaz(t,traje,v,o.n??.004,o.pan,o.na));n.start(t);n.stop(t+traje+.02)}
  /* ime: [najmanji razmak u sekundama, sviranje(t, glasnoća, pan)] */
  const Z={
    metak:[.045,(t,v,pan)=>{const r=.85+Math.random()*.3;S(t,.075,3400*r,500,.2*v,{pan});O(t,.05,210*r,80,.12*v,{pan})}],
    puska:[.1,(t,v,pan)=>{S(t,.16,4200,260,.32*v,{pan});O(t,.09,260,70,.2*v,{pan});S(t+.13,.3,900,300,.05*v,{pan})}],
    flak:[.07,(t,v,pan)=>{S(t,.13,2300,240,.3*v,{pan});O(t,.1,190,62,.28*v,{pan});S(t+.14,.12,900,200,.07*v,{pan})}],
    top:[.07,(t,v,pan)=>{S(t,.34,2600,130,.5*v,{pan});O(t,.26,160,42,.5*v,{pan});O(t,.12,1300,500,.05*v,{pan,v:'triangle'})}],
    minobacac:[.08,(t,v,pan)=>{O(t,.17,330,95,.34*v,{pan});S(t,.13,800,200,.22*v,{pan})}],
    haubica:[.12,(t,v,pan)=>{S(t,.6,1500,70,.6*v,{pan});O(t,.45,110,31,.62*v,{pan})}],
    prasak:[.06,(t,v,pan)=>{S(t,.5,1700,75,.46*v,{pan});O(t,.3,98,34,.36*v,{pan});S(t+.1,.55,2600,900,.03*v,{pan,v:'highpass'})}],
    veliki:[.12,(t,v,pan)=>{S(t,1.25,1500,45,.75*v,{pan});O(t,.8,82,24,.7*v,{pan});S(t+.18,.9,700,90,.25*v,{pan})}],
    lom:[.08,(t,v,pan)=>{for(let i=0;i<5;i++)S(t+i*.045+Math.random()*.02,.1,1800-i*220,300,.18*v,{pan,v:'bandpass'})}],
    led:[.1,(t,v,pan)=>{for(let i=0;i<6;i++){O(t+i*.05,.13,2600-i*260+Math.random()*300,900,.06*v,{pan,v:'triangle'});S(t+i*.05,.08,5200,1600,.11*v,{pan,v:'bandpass'})}}],
    voda:[.2,(t,v,pan)=>{S(t,.9,700,1900,.28*v,{pan,v:'bandpass',n:.07});S(t+.3,.9,1800,350,.17*v,{pan,v:'bandpass',n:.1})}],
    vatra:[.13,(t,v,pan)=>S(t,.32,500,1500,.24*v,{pan,v:'bandpass',n:.05})],
    dim:[.5,(t,v,pan)=>S(t,1.3,2600,500,.16*v,{pan,v:'bandpass',n:.15})],
    zvizduk:[.25,(t,v,pan)=>O(t,.7,1750,520,.06*v,{pan})],
    sirena:[1.5,(t,v,pan)=>{O(t,1.5,280,820,.07*v,{pan,v:'sawtooth',n:.5});O(t+1.1,1,820,560,.05*v,{pan,v:'sawtooth',n:.1})}],
    novac:[.12,(t,v)=>{O(t,.07,1240,1240,.03*v,{v:'triangle'});O(t+.05,.12,1660,1660,.03*v,{v:'triangle'})}],
    klik:[.03,t=>O(t,.05,640,430,.11,{v:'triangle'})],
    gradi:[.05,t=>{S(t,.09,900,260,.3);O(t,.1,170,80,.25);S(t+.11,.07,1300,400,.16)}],
    ne:[.1,t=>{O(t,.11,190,170,.11,{v:'square'});O(t+.12,.14,150,140,.11,{v:'square'})}],
    nadogradi:[.1,t=>[523,659,784].forEach((f,i)=>O(t+i*.07,.2,f,f,.1,{v:'triangle'}))],
    proboj:[.3,t=>{O(t,.5,330,150,.17,{v:'sawtooth'});O(t,.5,236,110,.12,{v:'sawtooth'})}],
    val:[.5,t=>{for(const[i,f,d]of[[0,392,.14],[.17,392,.14],[.34,523,.5]])for(const q of[1,2,1.5])O(t+i,d,f*q,f*q,.055/q,{v:'sawtooth',n:.03})}],
    mir:[.5,t=>[523,659,784,1047].forEach((f,i)=>O(t+i*.09,.3,f,f,.08,{v:'triangle',n:.01}))],
    sef:[1,t=>{for(let i=0;i<3;i++){O(t+i*.5,.45,98,92,.24,{v:'sawtooth',n:.05});O(t+i*.5,.45,146,138,.16,{v:'sawtooth',n:.05});O(t+i*.5,.4,60,40,.4)}}],
    pobjeda:[1,t=>[[0,392,.2],[.2,523,.2],[.4,659,.2],[.6,784,.42],[1.05,659,.2],[1.25,784,1.1]].forEach(([i,f,d])=>{for(const q of[1,1.26,.5])O(t+i,d,f*q,f*q,.075,{v:'sawtooth',n:.025})})],
    poraz:[1,t=>[[0,330],[.42,311],[.84,262],[1.26,196]].forEach(([i,f])=>{O(t+i,.7,f,f*.985,.14,{v:'triangle',n:.04});O(t+i,.7,f/2,f/2,.12,{v:'sawtooth',n:.06})})]
  };
  function sviraj(ime,v=1,pan=0){if(!spremno()||v<.04)return;const t=c.currentTime;if(t-(zad[ime]??-9)<Z[ime][0])return;zad[ime]=t;try{Z[ime][1](t,v,Math.max(-.8,Math.min(.8,pan)))}catch{}}
  /* događaj iz pravila.js; gdje(x,y) vraća glasnoću i pan prema kameri */
  function dogadaj(f,gdje){if(!spremno())return;const[v,p]=f.x==null?[1,0]:gdje(f.x,f.y),s=(i,k=1)=>sviraj(i,v*k,p);
    switch(f.t){case'metak':s(f.jak?'puska':'metak');break;case'flak':s('flak');break;case'granata':case'top':s('top',f.t=='top'?.6:1);break;case'ispaljeno':s(f.tes?'haubica':'minobacac');break;
      case'eksplozija':s(f.v?'veliki':'prasak',f.v>1?1.2:1);break;case'pad':if(NEP[f.v].sef){sviraj('veliki',1.5,p)}else if(NEP[f.v].vozilo)s('prasak',1.1);break;case'razbijeno':s('prasak');s('lom');break;case'rusenje':s('lom');break;case'avionpad':s('prasak');break;
      case'most':case'zgrada':sviraj('veliki',1.4,p);sviraj('lom',1,p);break;case'led':s('led');s('voda');break;case'ledpuca':s('led',.6);break;case'potop':s('voda');break;case'plamen':s('vatra');break;case'zavjesa':s('dim');break;
      case'navodi':s('zvizduk');break;case'uzbuna':sviraj(f.v=='stuka'?'sirena':'zvizduk',1);break;case'proboj':sviraj('proboj');break;case'sef':sviraj('sef');break}}
  /* razine motora, aviona i okoliša; zove se nekoliko puta u sekundi */
  const OKOLIS={ljeto:[380,.05],pustinja:[520,.06],zima:[680,.065],grad:[300,.045],krs:[480,.06],stepa:[420,.04],ardeni:[560,.05],rajna:[340,.05]};
  function razine(vozila,avioni,oluja,mir){if(!spremno())return;const t=c.currentTime,P=(a,v)=>a.setTargetAtTime(v,t,.25),o=OKOLIS[tema]||OKOLIS.ljeto;P(motor.g.gain,mir?0:Math.min(.13,Math.sqrt(vozila)*.036));P(motor.o[0].frequency,36+Math.min(9,vozila)*1.5);P(zrak.g.gain,mir?0:Math.min(.1,avioni*.045));P(okolis.g.gain,(o[1]+oluja*.3)*(.85+.3*Math.sin(t*.37)*Math.sin(t*.13)));P(okolis.q.frequency,o[0]+oluja*900+Math.sin(t*.23)*90)}
  /* ---- glazba: koračnica s dobošem; naslov je polagan, borba brža, šef najnapetiji ---- */
  const AKORDI=[[57,60,64],[53,57,60],[55,59,62],[52,56,59],[57,60,64],[50,53,57],[52,56,59],[57,60,64]],MEL=[69,0,72,71,69,0,67,0, 65,0,69,67,65,0,64,0, 67,0,71,69,67,0,62,0, 64,0,68,0,71,0,76,0, 76,0,74,72,71,0,69,0, 74,0,72,69,65,0,62,0, 64,0,68,71,72,0,71,0, 69,0,0,64,69,0,0,0];
  const hz=m=>440*2**((m-69)/12);
  function nota(t,i,q){const a=AKORDI[(i>>3)%8],k=i%8,na=glazba,D=(t,v)=>S(t,.09,2600,1300,v,{v:'bandpass',na,q:.7}),B=(t,v)=>O(t,.22,92,44,v,{na});
    if(stanje=='mir'){if(k==0)for(const m of a)O(t,q*7.6,hz(m-12),hz(m-12),.035,{v:'triangle',n:.5,na});if(k==0||k==6)O(t,q*2,hz(a[0]-24),hz(a[0]-24),.09,{v:'triangle',n:.02,na});return}
    if(k%4==0)B(t,stanje=='naslov'?.3:.42);D(t,k%4==2?.14:k%2?.045:.075);if(k==7)for(let j=1;j<4;j++)D(t+q*j/4,.05+.02*j);
    if(k%2==0)O(t,q*1.7,hz(a[k%4?2:0]-24),hz(a[k%4?2:0]-24),.13,{v:'triangle',n:.01,na});
    if(stanje=='sef'){if(k%2==0)for(const m of a)O(t,q*.9,hz(m-12),hz(m-12),.05,{v:'sawtooth',n:.01,na});if(k==0)O(t,q*6,hz(a[0]-12)*1.06,hz(a[0]-12),.05,{v:'sawtooth',n:.05,na})}
    const m=MEL[i%64];if(m&&(stanje!='val'||(i>>6)%2==0)){O(t,q*1.6,hz(m-(stanje=='naslov'?0:12)),hz(m-(stanje=='naslov'?0:12)),.05,{v:stanje=='naslov'?'triangle':'sawtooth',n:.03,na});O(t,q*1.6,hz(m-12),hz(m-12),.045,{v:'triangle',n:.03,na})}}
  function sviraGlazbu(){if(!spremno()||nacin<2)return;const q=({naslov:.34,mir:.42,val:.27,sef:.215})[stanje];if(!q)return;if(kad<c.currentTime-.3)kad=c.currentTime+.05;while(kad<c.currentTime+.5){nota(kad,korak_++,q);kad+=q}}
  setInterval(()=>{try{sviraGlazbu()}catch{}},160);
  for(const n of['pointerup','click','keydown'])addEventListener(n,probudi,true);
  document.addEventListener('visibilitychange',()=>{if(!c)return;document.hidden?c.suspend():nacin&&c.resume()});
  return{sviraj,dogadaj,razine,probudi,get nacin(){return nacin},get ime(){return['Zvuk isključen','Bez glazbe','Zvuk uključen'][nacin]},
    /* st: naslov, mir, val, sef ili prazno za tišinu */
    glazba(st,tm){if(tm)tema=tm;if(st!=stanje){stanje=st;korak_=0}},
    dalje(){nacin=(nacin+2)%3;try{localStorage.setItem('pcrta-zvuk',JSON.stringify(nacin))}catch{}if(nacin){probudi();sviraj('klik')}else c?.suspend()},
    /* za provjeru glasnoće bez zvučnika */
    async proba(ime,s=2){const o=new OfflineAudioContext(1,44100*s,44100),st=c&&[c,van,efekti,glazba,sum,motor,zrak,okolis,kad];slozi(o);const gl=ime.startsWith('g:');if(!gl)Z[ime][1](0.01,1,0);else{ime=ime.slice(2);const p=stanje;stanje=ime;const q=({naslov:.34,mir:.42,val:.27,sef:.215})[ime];for(let i=0;i*q<s;i++)nota(.01+i*q,i,q);stanje=p}const d=(await o.startRendering()).getChannelData(0);if(st)[c,van,efekti,glazba,sum,motor,zrak,okolis,kad]=st;else c=null;let m=0,r=0;for(const x of d){m=Math.max(m,Math.abs(x));r+=x*x}return[ime,+m.toFixed(3),+Math.sqrt(r/d.length).toFixed(4)]},imena:Object.keys(Z)}
})();
