/* Nišan 2: miš, tipkovnica, zvuk i zasloni. Igra je samo za računalo. */
{
const $=i=>document.getElementById(i),app=$('app'),cv=$('cv'),g=cv.getContext('2d'),scr=$('scr'),ov=$('ov'),KEY='nisan2-1';
const st={raz:0,zv:[],naj:[],tez:1,op:{},snd:true,ziv:3};try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
let mode='meni',msgT=0;const tip={},BR=50;
efekti=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const racunalo=matchMedia('(any-pointer:fine)').matches;

/* ---------- zvuk ---------- */
let ac,nb,izl,zad={},takt=0,takT=0;
const sess=()=>{try{navigator.audioSession.type=st.snd?'playback':'auto'}catch{}};
function budi(){if(!st.snd)return;try{if(!ac){sess();ac=new(window.AudioContext||window.webkitAudioContext)();izl=ac.createDynamicsCompressor();izl.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%4==0)v=Math.random()*2-1;d[i]=v}}if(ac.state!='running')ac.resume()}catch{}}
function ton(t,f,f2,d,v,tp='square'){const o=ac.createOscillator(),a=ac.createGain();o.type=tp;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(izl);o.start(t);o.stop(t+d)}
function sum(t,d,v,f){const s=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type='lowpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(120,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(a).connect(izl);s.start(t,Math.random()*.3);s.stop(t+d)}
const Z={puska(t){sum(t,.07,.16,3800);ton(t,300,90,.05,.05)},sacma(t){sum(t,.2,.3,2600);ton(t,170,50,.12,.12)},npuska(t){sum(t,.06,.07,1800)},top(t){sum(t,.25,.2,900);ton(t,120,40,.2,.14,'triangle')},baci(t){ton(t,240,620,.13,.06,'triangle')},cin(t){ton(t,1500,900,.05,.05)},pad(t){ton(t,420,110,.13,.08)},buum(t,r){sum(t,.25+r*.018,.4,1500);ton(t,110,30,.3,.25,'triangle')},'ruši'(t){sum(t,.7,.3,700)},
 bol(t){ton(t,330,70,.35,.2,'sawtooth');sum(t,.15,.2,1200)},uzmi(t){[523,659,784,1047].forEach((f,i)=>ton(t+i*.055,f,f,.09,.09))},stani(){},fanfare(t){[[392,0],[392,.14],[392,.28],[523,.42],[659,.7],[523,.98],[659,1.12],[784,1.26]].forEach(([f,d],i)=>{ton(t+d,f,f,i==7?.6:.17,.1);ton(t+d,f/2,f/2,i==7?.6:.17,.08,'triangle')})},kraj(t){[392,349,311,262].forEach((f,i)=>ton(t+i*.2,f,f*.98,.24,.1))},klik(t){ton(t,620,820,.05,.05)}};
window.svir=(n,p)=>{if(!st.snd||!ac||ac.state!='running'||G?.demo&&n!='klik')return;const t=ac.currentTime;if(t-(zad[n]??-1)<.045)return;zad[n]=t;Z[n]?.(t,p)};
const BAS=[0,0,12,0,7,0,10,12],MEL=[12,-1,15,-1,19,-1,15,17,-1,12,-1,10,12,-1,-1,-1];
function glazba(){if(!st.snd||!ac||ac.state!='running'||mode!='igra'||G.st!='igra')return;const t=ac.currentTime;if(takT<t)takT=t+.03;while(takT<t+.12){const o=[110,98,104,92,82,117,110,87,78,87][G.a]*2**([0,0,3,-2][Math.floor(takt/16)%4]/12),b=G.sef?.125:G.zad=='vrijeme'?.135:.15;ton(takT,o/2*2**(BAS[takt%8]/12),o/2*2**(BAS[takt%8]/12),.12,.075,'triangle');const m=MEL[takt%16];if(m>=0&&takt%64>31)ton(takT,o*2**(m/12),o*2**(m/12),.1,.02);if(takt%4==2)sum(takT,.05,.05,5000);if(takt%8==0)ton(takT,120,45,.08,.1,'triangle');takt++;takT+=b}}
for(const n of['pointerdown','pointerup','keydown'])addEventListener(n,budi,{passive:true});

/* ---------- mjere ---------- */
const mjeri=()=>{const k=Math.min(innerWidth/W,innerHeight/H);scr.style.width=Math.floor(W*k)+'px';scr.style.height=Math.floor(H*k)+'px'};
addEventListener('resize',mjeri);

/* ---------- unos ---------- */
const ig=()=>mode=='igra'&&G.st=='igra';
function mis(e){if(!ig())return;const r=cv.getBoundingClientRect();G.cx=cl((e.clientX-r.left)/r.width*W,4,W-4);G.cy=cl((e.clientY-r.top)/r.height*H,6,by-26)}
addEventListener('pointermove',mis);
/* mousedown, a ne pointerdown: pointerdown ne javlja drugu tipku miša dok je prva pritisnuta */
addEventListener('mousedown',e=>{if(!ig()||e.target.closest('#pz'))return;e.preventDefault();mis(e);if(e.button==2)bomba();else if(e.button==0)G.puca=true});
addEventListener('mouseup',e=>{if(e.button==0&&G)G.puca=false});
addEventListener('contextmenu',e=>{if(mode=='igra')e.preventDefault()});
addEventListener('wheel',e=>{if(!ig()||!e.deltaY)return;const L=RED.filter(k=>k=='puska'||G.str[k]>0),i=L.indexOf(G.or);uzmiOruzje(L[(i+(e.deltaY>0?1:-1)+L.length)%L.length])},{passive:true});
$('pz').onclick=()=>pauza();
const smjer=()=>(tip.KeyD||tip.ArrowRight?1:0)-(tip.KeyA||tip.ArrowLeft?1:0);
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code=='KeyF'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()?.catch(()=>{});return}
 if(e.code=='KeyP'||e.code=='Escape'){if(mode=='igra')pauza();else if(ekr=='pauza')nastavi();return}
 if(e.code=='Enter'&&mode!='igra'&&!e.target.closest?.('button,a')){ov.querySelector('.go')?.click();return}
 if(mode!='igra')return;tip[e.code]=1;if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(e.code=='Space')kotrljaj(smjer());if(e.code=='KeyE'||e.code=='KeyG')bomba();if(/^Digit[1-4]$/.test(e.code)&&ig())uzmiOruzje(RED[e.code[5]-1])});
addEventListener('keyup',e=>{tip[e.code]=0});
const cisti=()=>{for(const k in tip)tip[k]=0;if(G)G.puca=false};
const auto=()=>{if(mode=='igra')pauza()};addEventListener('blur',auto);document.addEventListener('visibilitychange',()=>{if(document.hidden)auto();else zadT=0});

/* ---------- traka na vrhu ---------- */
let hud={};const set=(k,v,f)=>{if(hud[k]!==v){hud[k]=v;f(v)}};
function traka(){set('z',G.gotovo?0:st.ziv,v=>{$('ziv').innerHTML=Array.from({length:ZIV},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('');$('ziv').setAttribute('aria-label',`Životi: ${v} od ${ZIV}`)});
 set('s',G.srca+'/'+G.max,()=>{$('srca').innerHTML=Array.from({length:G.max},(_,i)=>`<i class="${i<G.srca?'on':''}"></i>`).join('');$('srca').setAttribute('aria-label',`Srca: ${G.srca} od ${G.max}`)});
 set('b',G.bod,v=>$('bod').textContent=v.toLocaleString('hr'));
 set('o',[G.or,G.bom,...RED.map(k=>G.str[k])].join(),()=>$('or').innerHTML=RED.map((k,i)=>`<div class="${k=='puska'||G.str[k]?'ima':''} ${k==G.or?'sel':''}"><small>${i+1}</small>${ORUZJE[k].ime}${k=='puska'?'':' '+G.str[k]}</div>`).join('')+`<div class="${G.bom?'ima':''}"><small>E</small>Bombe ${G.bom}</div>`);
 const p=cl(napredak(),0,1),o=Math.max(0,Math.ceil(G.cilj-G.t));set('p',Math.round(p*200)/2,v=>document.querySelector('#bar i').style.width=v+'%');
 set('c',G.sef?G.sef.B.ime:G.zad=='vrijeme'?`Izdrži još ${Math.floor(o/60)}:${String(o%60).padStart(2,'0')}`:G.zad=='zgrade'?`Mete ${G.gra.filter(b=>b.cil&&b.pad).length} / ${G.cilj}`:`Protivnici ${Math.min(G.ubi,G.cilj)} / ${G.cilj}`,v=>document.querySelector('#cil b').textContent=v)}
function poruka(s,t=2.6){document.querySelector('#msg span').textContent=s;$('msg').classList.add('on');msgT=t}

/* ---------- zasloni ---------- */
const ZIV=3,zivoti=()=>`<div class="ziv" role="img" aria-label="Životi: ${st.ziv} od ${ZIV}">${Array.from({length:ZIV},(_,i)=>`<i class="${i<st.ziv?'on':''}"></i>`).join('')}</div>`;
/* sva srca potrošena: jedan život manje, a bez života igra kreće od prve razine (zvjezdice i rekordi ostaju) */
function izgubiZivot(){G.odb=1;st.ziv--;G.gotovo=st.ziv<1;if(G.gotovo){G.dosao=G.i+1;st.raz=0;st.ziv=ZIV}save()}
const zv=n=>`<div class="zv" role="img" aria-label="${n} od 3 zvjezdice">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
const ukZv=()=>st.zv.reduce((a,b)=>a+(b||0),0),trosak=()=>Object.values(st.op).reduce((a,n)=>a+CIJENA.slice(0,n).reduce((p,q)=>p+q,0),0),slob=()=>ukZv()-trosak();
const izbor=(k,ime,op)=>`<div class="sg"><small>${ime}</small><div class="r">${op.map(([v,t])=>`<button data-k="${k}" data-v="${v}" class="${st[k]==v?'sel':''}" aria-pressed="${st[k]==v}">${t}</button>`).join('')}</div></div>`;
const uMapi=/\/nisan2\//.test(location.pathname),BOJE=['#357560','#2b5fa8','#5f6fa6','#b9562f','#4c7360','#8d4a78','#557c55','#77604f','#8c2f35','#6a3568'];
const TIPKE=[['A D','trči'],['Miš','nišani, lijeva tipka puca'],['E','baci bombu, ili desna tipka'],['Razmaknica','kotrljaj se'],['1 2 3 4','oružje, ili kotačić'],['P','pauza'],['F','cijeli zaslon']],tipke=()=>`<div id="tip">${TIPKE.map(([a,b])=>`<kbd>${a}</kbd><span>${b}</span>`).join('')}</div>`;
const oprGumb=()=>`<button data-a="oprema">Oprema${slob()?` (${slob()})`:''}</button>`;
let ekr='',natrag='glavni';
const E={
 glavni:()=>`<div id="nas"><h1>Nišan 2</h1>${racunalo?tipke():''}</div><div id="sh">${racunalo?`<button class="go" data-a="kreni">${st.raz?`Nastavi, razina ${Math.min(st.raz,BR-1)+1}`:'Kreni'}</button>${zivoti()}${izbor('tez','Težina',TEZ.map((t,i)=>[i,t.ime]))}<div class="r"><button data-a="razine">Razine</button>${oprGumb()}</div>`:`<h2>Samo za računalo</h2><p>Za ovu igru trebaju miš i tipkovnica. Na mobitelu zaigraj prvi Nišan.</p>${uMapi?'<a class="go" href="../nisan/index.html">Otvori Nišan</a>':''}`}<div class="r">${racunalo?`<button data-a="snd">Zvuk: ${st.snd?'da':'ne'}</button>`:''}${uMapi?'<a href="../index.html">Sve igre</a>':''}</div></div>`,
 razine:()=>`<div id="sh" class="sir"><h2>Razine</h2><div class="lv">${KRAJ.map((k,a)=>`<div style="--k:${BOJE[a]}">${k.ime}${[0,1,2,3,4].map(n=>{const i=a*5+n;return`<button data-i="${i}" ${i>st.raz?'disabled':''} aria-label="Razina ${i+1}">${i+1}${zv(st.zv[i]||0)}</button>`}).join('')}</div>`).join('')}</div><p>Skupljeno ${ukZv()} od 150 zvjezdica. Svaka peta razina čuva veliki stroj, a prva pobjeda nad njim vraća jedan život. Kad potrošiš tri života, krećeš od razine 1.</p><button data-a="natrag">Natrag</button></div>`,
 oprema:()=>`<div id="sh" class="sir"><h2>Oprema</h2><p>Slobodnih zvjezdica: ${slob()}. Dobivaš ih za svaku razinu, a opremu možeš vratiti kad god želiš.</p><div class="op">${Object.entries(OPREMA).map(([k,[ime,op]])=>{const n=st.op[k]||0,c=CIJENA[n];return`<button data-o="${k}" ${c==null||c>slob()?'disabled':''}>${ime}<small>${op}</small><em>${c==null?'Puno':c+' zvj.'}</em><s>${[0,1,2,3].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</s></button>`}).join('')}</div><div class="r"><button data-a="vrati" ${trosak()?'':'disabled'}>Vrati sve</button><button data-a="natrag">Natrag</button></div></div>`,
 pauza:()=>`<div id="nas">${tipke()}</div><div id="sh"><h2>Pauza</h2><p>Dok se kotrljaš, ništa te ne može pogoditi. Rakete, bombe i dronove možeš srušiti u letu. Štitonošu gađaj dok puca ili bombom.</p><button class="go" data-a="nastavi">Nastavi</button><div class="r"><button data-a="ispocetka">Iznova, −1 život</button><button data-a="snd">Zvuk: ${st.snd?'da':'ne'}</button><button data-a="izlaz">Izbornik</button></div></div>`,
 kraj:()=>`<div id="sh"><h2>${G.i==BR-1?'Tvrđava je pala! Prošao si svih 50 razina.':G.sef?G.sef.B.ime+': uništeno!':'Razina '+(G.i+1)+' je gotova!'}</h2>${zv(G.zvj)}${G.dobio?zivoti()+'<p>Dobio si jedan život natrag.</p>':''}<dl><dt>Bodovi</dt><dd>${G.bod.toLocaleString('hr')}</dd><dt>Najbolje</dt><dd>${st.naj[G.i].toLocaleString('hr')}</dd><dt>Izgubljena srca</dt><dd>${G.izg}</dd></dl>${G.i<BR-1?'<button class="go" data-a="dalje">Dalje</button>':'<button class="go" data-a="razine">Razine</button>'}<div class="r"><button data-a="iznova">Ponovi</button>${oprGumb()}<button data-a="izlaz">Izbornik</button></div></div>`,
 poraz:()=>G.gotovo?`<div id="sh"><h2>Kraj igre</h2><p>Potrošio si sva tri života. Stigao si do razine ${G.dosao}, a sad krećeš ispočetka.</p><button class="go" data-a="kreni">Od razine 1</button><div class="r">${oprGumb()}<button data-a="izlaz">Izbornik</button></div></div>`:`<div id="sh"><h2>Pao si</h2>${zivoti()}<p>Zadatak je bio gotov ${Math.floor(cl(napredak(),0,1)*100)} %. ${st.ziv==1?'Ostao ti je zadnji život.':'Preostala su ti '+st.ziv+' života.'}</p><button class="go" data-a="iznova">Pokušaj opet</button><div class="r">${G.tz?'<button data-a="lakse">Igraj lakše</button>':''}${oprGumb()}<button data-a="izlaz">Izbornik</button></div></div>`};
function pokazi(e){ekr=e;ov.hidden=!e;ov.innerHTML=e?E[e]():'';ov.scrollTop=0}
const glavni=e=>{natrag=e;pokazi(e)};
function demo(){let i=Math.min(st.raz,BR-1);if(jeSef(i))i--;nova(i,st.tez);G.demo=1;G.inv=1e9;app.className='meni';$('msg').classList.remove('on')}
function pocni(i){nova(i,st.tez,st.op);hud={};mode='igra';cisti();app.className='igra';pokazi('');document.activeElement?.blur?.();traka();takt=0;
 poruka(`Razina ${i+1}: ${KRAJ[G.a].ime}. `+(G.sef?'Uništi sve topove!':{ubi:`Sruši ${G.cilj} protivnika.`,zgrade:'Sruši označene zgrade.',vrijeme:`Izdrži ${G.cilj} sekundi.`}[G.zad]),3.4)}
function pauza(){if(!ig())return;mode='pauza';cisti();app.className='';glavni('pauza')}
function nastavi(){mode='igra';app.className='igra';pokazi('')}
const A={kreni:()=>pocni(Math.min(st.raz,BR-1)),dalje:()=>pocni(G.i+1),iznova:()=>pocni(G.i),ispocetka(b){if(!b.dataset.da){b.dataset.da=1;b.textContent=st.ziv==1?'Zadnji život! Sigurno?':'Sigurno?';return}izgubiZivot();if(G.gotovo){mode='poraz';app.className='';traka();svir('kraj');natrag='poraz';pokazi('poraz')}else pocni(G.i)},lakse(){st.tez=Math.max(0,G.tz-1);save();pocni(G.i)},razine:()=>pokazi('razine'),oprema:()=>pokazi('oprema'),natrag:()=>pokazi(natrag),vrati(){st.op={};save();pokazi('oprema')},nastavi,izlaz(){mode='meni';demo();glavni('glavni')},snd(){st.snd=!st.snd;save();sess();if(st.snd)budi();else ac?.suspend();pokazi(ekr)}};
ov.onclick=e=>{const b=e.target.closest('button');if(!b)return;budi();svir('klik');const d=b.dataset;if(d.k){st[d.k]=+d.v;save();pokazi(ekr)}else if(d.o){const n=st.op[d.o]||0;if(CIJENA[n]<=slob()){st.op[d.o]=n+1;save()}pokazi('oprema')}else if(d.i)pocni(+d.i);else A[d.a]?.(b)};

/* ---------- petlja ---------- */
let zadT=0,dT=0,dx=W/2;
function kadar(t){requestAnimationFrame(kadar);const dt=Math.min(.04,zadT?(t-zadT)/1000:0);zadT=t;if(!G||!poz)return;
 if(mode=='igra'){korak(dt,{x:smjer()});traka();glazba();if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('on');
  if(G.st=='poraz'&&!G.odb){izgubiZivot();traka()}
  if(G.st=='mars'&&G.stt>3.8){mode='kraj';app.className='';const i=G.i;G.zvj=G.izg==0?3:G.izg<3?2:1;for(let j=0;j<BR;j++){st.zv[j]??=0;st.naj[j]??=0}st.zv[i]=Math.max(st.zv[i],G.zvj);st.naj[i]=Math.max(st.naj[i],G.bod);/* veliki stroj vraća život, ali samo prvi put, da se laka razina ne ponavlja radi života */if(G.sef&&i==st.raz&&st.ziv<ZIV){st.ziv++;G.dobio=1}st.raz=Math.max(st.raz,Math.min(BR-1,i+1));if(i==BR-1)st.ziv=ZIV;save();glavni('kraj')}
  else if(G.st=='poraz'&&G.stt>1.1){mode='poraz';app.className='';svir('kraj');glavni('poraz')}}
 else if(mode=='meni'){/* pokazna igra iza izbornika */dT-=dt;const e=G.nep.find(e=>e.st!='mrtav'&&e.x>10&&e.x<W-10);if(e){const o=okvir(e)[2];G.cx+=(e.x-G.cx)*dt*5;G.cy+=(e.y-o-G.cy)*dt*5}G.puca=!!e;if(dT<0){dT=1.6;dx=rnd(W*.3,W*.62)}G.ubi=0;G.srca=9;korak(dt,{x:0,cilj:dx});if(G.st!='igra'||G.t>35)demo()}
 crtaj(g)}
demo();mjeri();glavni('glavni');requestAnimationFrame(kadar);
}
