/* Nišan: dodir, tipkovnica, zvuk i zasloni */
{
const $=i=>document.getElementById(i),app=$('app'),cv=$('cv'),g=cv.getContext('2d'),scr=$('scr'),ov=$('ov'),KEY='nisan-1';
const st={raz:0,zv:[],naj:[],tez:1,nac:2,ruka:0,brz:1,snd:true,ziv:3};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');/* stari zapisi: Lagano je bilo zadano, sad je Normalno */if(!s.v&&s.tez===0)s.tez=1;
 /* do verzije 3 bilo je 5 krajeva po 4 razine: stare razine sele se na svoja nova mjesta, Tvrđava na kraj */
 if((s.v||0)<3&&s.raz!=null){const nov=i=>{const a=i>>2,n=i%4;return(a==4?9:a)*5+(n==3?4:n)};for(const k of['zv','naj']){const l=s[k]||[];s[k]=Array(50).fill(0);l.forEach((x,i)=>{if(i<20)s[k][nov(i)]=x||0})}s.raz=s.raz>15?20:(s.raz>>2)*5+s.raz%4}
 Object.assign(st,s)}catch{}st.v=3;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
let mode='meni',sk=2,msgT=0;const u={x:0,cilj:null},tip={};
efekti=!matchMedia('(prefers-reduced-motion:reduce)').matches;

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
function glazba(){if(!st.snd||!ac||ac.state!='running'||mode!='igra'||G.st!='igra')return;const t=ac.currentTime;if(takT<t)takT=t+.03;while(takT<t+.12){const o=[110,98,104,92,82,117,110,87,78,87][G.a]*2**([0,0,3,-2][Math.floor(takt/16)%4]/12),b=G.sef?.125:.15;ton(takT,o/2*2**(BAS[takt%8]/12),o/2*2**(BAS[takt%8]/12),.12,.075,'triangle');const m=MEL[takt%16];if(m>=0&&takt%64>31)ton(takT,o*2**(m/12),o*2**(m/12),.1,.02);if(takt%4==2)sum(takT,.05,.05,5000);if(takt%8==0)ton(takT,120,45,.08,.1,'triangle');takt++;takT+=b}}
for(const n of['touchend','pointerup','keydown'])addEventListener(n,budi,{passive:true});

/* ---------- mjere ---------- */
function mjeri(){const r=scr.getBoundingClientRect(),lan=innerWidth>innerHeight,mis=matchMedia('(hover:hover) and (pointer:fine)').matches;let w=lan?(mis?r.width:Math.max(240,innerWidth-300)):r.width,h=r.height;if(h<80)return;sk=Math.min(w/W,h/(lan?236:225));const hh=Math.max(225,Math.min(370,Math.round(h/sk)));cv.width=W;cv.height=hh;cv.style.width=W*sk+'px';cv.style.height=hh*sk+'px';if(hh!=H||!poz)mjere(hh)}
new ResizeObserver(mjeri).observe(scr);addEventListener('resize',mjeri);

/* ---------- unos ---------- */
const uk=()=>{app.classList.toggle('jedan',st.nac==1);app.classList.toggle('lijevi',!!st.ruka);document.querySelector('#pa span').textContent=st.nac==1?'Vuci: nišani, pucaj i trči':'Nišani i pucaj'};
const ig=()=>mode=='igra'&&G.st=='igra';
let mid=null,mx0=0,aid=null,ax=0,ay=0,tapT=0;const kn=$('kn'),pm=$('pm'),pa=$('pa');
/* iOS katkad ne javi da je prst podignut, zato novi dodir uvijek preuzima polje, a kad na ekranu nema prstiju sve se pušta */
const hvataj=(el,id)=>{try{el.setPointerCapture(id)}catch{}};
const knob=()=>kn.style.transform=`translateX(${u.x*42}px)`;
pm.onpointerdown=e=>{e.preventDefault();mid=e.pointerId;hvataj(pm,mid);const r=pm.getBoundingClientRect(),s=(e.clientX-r.left)/r.width-.5;mx0=e.clientX-Math.sign(s)*Math.min(1,Math.abs(s)*3)*30;pomak(e);if(e.timeStamp-tapT<260&&ig())kotrljaj(Math.sign(s));tapT=e.timeStamp};
const pomak=e=>{let d=(e.clientX-mx0)/30;if(Math.abs(d)>1.25)mx0=e.clientX-Math.sign(d)*37;u.x=Math.abs(d)<.18?0:cl(d,-1,1);knob()};
pm.onpointermove=e=>{if(e.pointerId==mid)pomak(e)};pm.onpointerup=pm.onpointercancel=e=>{if(e.pointerId==mid){mid=null;u.x=0;knob()}};
/* nišan se vuče relativno, pa palac nikad ne pokriva metu; uz metu se malo uspori */
for(const el of[pa,scr]){
 el.onpointerdown=e=>{if(!ig())return;e.preventDefault();if(e.pointerType=='mouse'){mis(e);if(e.button==2)bomba();else if(!e.button)G.puca=true;return}aid=e.pointerId;hvataj(el,aid);ax=e.clientX;ay=e.clientY;G.puca=true;pa.classList.add('on')};
 el.onpointermove=e=>{if(e.pointerType=='mouse'){/* druga tipka uz već pritisnutu javlja se kao pomak */if(ig()){mis(e);if(e.button==2&&e.buttons&2)bomba();G.puca=!!(e.buttons&1)||!!tip.KeyF}return}if(e.pointerId!=aid||!ig())return;const dx=e.clientX-ax,dy=e.clientY-ay;ax=e.clientX;ay=e.clientY;const m=meta(G.cx,G.cy,G.T.pom),k=[1.15,1.6,2.15][st.brz]/sk*(m&&!m.b?.7:1)*(1+Math.min(.6,Math.hypot(dx,dy)/30));G.cx=cl(G.cx+dx*k,4,W-4);G.cy=cl(G.cy+dy*k,8,by-34)};
 el.onpointerup=el.onpointercancel=e=>{if(e.pointerType=='mouse')G.puca=!!tip.KeyF;else if(e.pointerId==aid)pusti()}}
for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(e.touches.length)return;if(mid!=null){mid=null;u.x=0;knob()}if(aid!=null)pusti()},{passive:true});
const pusti=()=>{aid=null;if(G)G.puca=!!tip.KeyF;pa.classList.remove('on')};
function mis(e){const r=cv.getBoundingClientRect();G.cx=cl((e.clientX-r.left)/sk,4,W-4);G.cy=cl((e.clientY-r.top)/sk,8,by-34)}
scr.oncontextmenu=e=>e.preventDefault();
for(const[b,f]of[['bk',()=>kotrljaj()],['bb',bomba]]){const el=$(b);el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('on');if(ig())f()};el.onpointerup=el.onpointercancel=()=>el.classList.remove('on')}
$('pz').onclick=()=>pauza();
const KP={KeyA:1,KeyD:1,ArrowLeft:1,ArrowRight:1};const tipke=()=>{u.x=(tip.KeyD||tip.ArrowRight?1:0)-(tip.KeyA||tip.ArrowLeft?1:0)};
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code=='KeyP'||e.code=='Escape'){if(mode=='igra')pauza();else if(mode=='pauza')nastavi();return}if(mode!='igra')return;tip[e.code]=1;if(KP[e.code])tipke();if(e.code=='Space'){e.preventDefault();kotrljaj()}if(e.code=='KeyG'||e.code=='KeyE')bomba();if(e.code=='KeyF')G.puca=true});
addEventListener('keyup',e=>{if(!tip[e.code])return;tip[e.code]=0;if(KP[e.code])tipke();if(e.code=='KeyF')G.puca=false});
const cisti=()=>{for(const k in tip)tip[k]=0;mid=null;u.x=0;knob();pusti()};
const auto=()=>{if(mode=='igra')pauza()};addEventListener('blur',auto);document.addEventListener('visibilitychange',()=>{if(document.hidden)auto();else zadT=0});
document.addEventListener('touchstart',e=>{if(e.cancelable&&!e.target.closest?.('#ov,#pz'))e.preventDefault()},{passive:false});
for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});

/* ---------- traka na vrhu ---------- */
let hud={};const set=(k,v,f)=>{if(hud[k]!==v){hud[k]=v;f(v)}};
window.uiSrca=()=>{};
const BR=50;
function traka(){set('z',G.gotovo?0:st.ziv,v=>{$('ziv').innerHTML=Array.from({length:ZIV},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('');$('ziv').setAttribute('aria-label',`Životi: ${v} od ${ZIV}`)});
 set('s',G.srca+'/'+G.T.srca,()=>{$('srca').innerHTML=Array.from({length:G.T.srca},(_,i)=>`<i class="${i<G.srca?'on':''}"></i>`).join('');$('srca').setAttribute('aria-label',`Srca: ${G.srca} od ${G.T.srca}`)});
 set('b',G.bod,v=>$('bod').textContent=v.toLocaleString('hr'));set('n',G.bom,v=>{$('bn').textContent=v;$('bb').classList.toggle('no',!v)});
 const p=napredak(),o=Math.max(0,Math.ceil(G.cilj-G.t));set('c',G.sef?'':G.zad=='vrijeme'?`${Math.floor(o/60)}:${String(o%60).padStart(2,'0')}`:G.zad=='zgrade'?`${G.gra.filter(b=>b.cil&&b.pad).length}/${G.cilj}`:`${Math.min(G.ubi,G.cilj)}/${G.cilj}`,v=>$('cil').textContent=v);set('p',Math.round(cl(p,0,1)*100),v=>document.querySelector('#bar i').style.width=v+'%')}
function poruka(s,t=2.4){document.querySelector('#msg span').textContent=s;$('msg').classList.add('on');msgT=t}

/* ---------- zasloni ---------- */
const ZIV=3,zivoti=()=>`<div class="ziv" role="img" aria-label="Životi: ${st.ziv} od ${ZIV}">${Array.from({length:ZIV},(_,i)=>`<i class="${i<st.ziv?'on':''}"></i>`).join('')}</div>`;
/* sva srca potrošena: jedan život manje, a bez života igra kreće od prve razine (zvjezdice i rekordi ostaju) */
function izgubiZivot(){G.odb=1;st.ziv--;G.gotovo=st.ziv<1;if(G.gotovo){G.dosao=G.i+1;st.raz=0;st.ziv=ZIV}save()}
const zv=(n,k=3)=>`<div class="zv" role="img" aria-label="${n} od ${k} zvjezdice">${Array.from({length:k},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
const izbor=(k,ime,op)=>`<div class="sg"><small>${ime}</small><div class="r">${op.map(([v,t])=>`<button data-k="${k}" data-v="${v}" class="${st[k]==v?'sel':''}" aria-pressed="${st[k]==v}">${t}</button>`).join('')}</div></div>`;
const uMapi=/\/nisan\//.test(location.pathname);
let ekr='',natrag='glavni';
const E={
 glavni:()=>`<h1>Nišan</h1><div id="sh"><button class="go" data-a="kreni">${st.raz?`Nastavi, razina ${Math.min(st.raz,BR-1)+1}`:'Kreni'}</button>${zivoti()}${izbor('nac','Upravljanje',[[2,'Dva palca'],[1,'Jedan palac']])}${izbor('tez','Težina',TEZ.map((t,i)=>[i,t.ime]))}<div class="r"><button data-a="razine">Razine</button><button data-a="opc">Postavke</button>${uMapi?'<a href="../index.html">Sve igre</a>':''}</div></div>`,
 razine:()=>`<div id="sh"><h2>Razine</h2><div class="lv">${KRAJ.map((k,a)=>`<div style="--k:${['#357560','#2b5fa8','#5f6fa6','#b9562f','#4c7360','#8d4a78','#557c55','#77604f','#8c2f35','#6a3568'][a]}">${k.ime}${[0,1,2,3,4].map(n=>{const i=a*5+n;return`<button data-i="${i}" ${i>st.raz?'disabled':''} aria-label="Razina ${i+1}">${i+1}${zv(st.zv[i]||0)}</button>`}).join('')}</div>`).join('')}</div><p>Zvjezdica: ${st.zv.reduce((a,b)=>a+(b||0),0)} od 150. Svaka peta razina čuva veliki stroj, a prva pobjeda nad njim vraća jedan život. Kad potrošiš tri života, krećeš od razine 1.</p><button data-a="glavni">Natrag</button></div>`,
 opc:()=>`<div id="sh"><h2>Postavke</h2>${izbor('nac','Upravljanje',[[2,'Dva palca'],[1,'Jedan palac']])}${izbor('brz','Brzina nišana',[[0,'Sporo'],[1,'Srednje'],[2,'Brzo']])}${izbor('ruka','Nišanim palcem',[[0,'Desnim'],[1,'Lijevim']])}<div class="r"><button data-a="snd">Zvuk: ${st.snd?'da':'ne'}</button><button data-a="natrag">Natrag</button></div></div>`,
 pauza:()=>`<div id="sh"><h2>Pauza</h2><p>${st.nac==1?'Vuci palcem: vojnik trči za nišanom i sam puca.':'Lijevi palac trči, desni nišani i puca. Dvaput dodirni lijevo polje za kotrljanje.'} Dok se kotrljaš, ništa te ne može pogoditi. Rakete, bombe i dronove možeš srušiti u letu. Štitonošu gađaj dok puca ili bombom.</p><button class="go" data-a="nastavi">Nastavi</button><div class="r"><button data-a="ispocetka">Iznova, −1 život</button><button data-a="opc">Postavke</button><button data-a="izlaz">Izbornik</button></div></div>`,
 kraj:()=>{const n=G.zvj;return`<div id="sh"><h2>${G.i==BR-1?'Tvrđava je pala! Prošao si svih 50 razina.':G.sef?G.sef.B.ime+': uništeno!':'Razina '+(G.i+1)+' je gotova!'}</h2>${zv(n)}${G.dobio?zivoti()+'<p>Dobio si jedan život natrag.</p>':''}<dl><dt>Bodovi</dt><dd>${G.bod.toLocaleString('hr')}</dd><dt>Najbolje</dt><dd>${st.naj[G.i].toLocaleString('hr')}</dd><dt>Izgubljena srca</dt><dd>${G.izg}</dd></dl>${G.i<BR-1?'<button class="go" data-a="dalje">Dalje</button>':'<button class="go" data-a="razine">Razine</button>'}<div class="r"><button data-a="iznova">Ponovi</button><button data-a="izlaz">Izbornik</button></div></div>`},
 poraz:()=>{if(G.gotovo)return`<div id="sh"><h2>Kraj igre</h2><p>Potrošio si sva tri života. Stigao si do razine ${G.dosao}, a sad krećeš ispočetka.</p><button class="go" data-a="kreni">Od razine 1</button><button data-a="izlaz">Izbornik</button></div>`;const o=G.sef?'Stroj je izgubio '+(hud.p||0)+' % snage.':G.zad=='ubi'?`Srušeno ${G.ubi} od ${G.cilj} protivnika.`:`Zadatak je bio gotov ${hud.p||0} %.`;return`<div id="sh"><h2>Pao si</h2>${zivoti()}<p>${o} ${st.ziv==1?'Ostao ti je zadnji život.':'Preostala su ti '+st.ziv+' života.'}</p><button class="go" data-a="iznova">Pokušaj opet</button><div class="r">${G.tz?'<button data-a="lakse">Igraj lakše</button>':''}<button data-a="izlaz">Izbornik</button></div></div>`}};
function pokazi(e){ekr=e;ov.hidden=!e;ov.innerHTML=e?E[e]():'';ov.scrollTop=0}
function demo(){const i=Math.min(st.raz,BR-1);nova(i-(jeSef(i)?1:0),st.tez);G.demo=1;G.inv=1e9;app.classList.add('meni');$('msg').classList.remove('on')}
function pocni(i){nova(i,st.tez);hud={};mode='igra';cisti();app.classList.remove('meni');uk();pokazi('');traka();takt=0;poruka(G.sef?G.sef.B.ime:`Razina ${i+1}: ${KRAJ[G.a].ime}`);
 if(G.sef)setTimeout(()=>{if(mode=='igra'&&G.sef)poruka('Uništi sve topove',2.2)},2600);else if(G.zad!='ubi')setTimeout(()=>{if(mode=='igra'&&G.i==i)poruka(G.zad=='zgrade'?'Sruši označene zgrade':`Izdrži ${G.cilj} sekundi`,2.6)},2000);else if(i==0)setTimeout(()=>{if(mode=='igra'&&G.i==0)poruka('Crvene kuglice su meci, bježi!',3)},2700)}
function pauza(){if(mode!='igra'||!ig())return;mode='pauza';cisti();natrag='pauza';pokazi('pauza')}
function nastavi(){mode='igra';uk();pokazi('')}
const A={kreni:()=>pocni(Math.min(st.raz,BR-1)),dalje:()=>pocni(G.i+1),iznova:()=>pocni(G.i),ispocetka(b){if(!b.dataset.da){b.dataset.da=1;b.textContent=st.ziv==1?'Zadnji život! Sigurno?':'Sigurno?';return}izgubiZivot();if(G.gotovo){mode='poraz';traka();svir('kraj');natrag='poraz';pokazi('poraz')}else pocni(G.i)},lakse(){st.tez=Math.max(0,G.tz-1);save();pocni(G.i)},razine(){pokazi('razine')},glavni(){natrag='glavni';pokazi('glavni')},opc:()=>pokazi('opc'),natrag:()=>pokazi(natrag),nastavi,izlaz(){mode='meni';natrag='glavni';demo();pokazi('glavni')},snd(){st.snd=!st.snd;save();sess();if(st.snd)budi();else ac?.suspend();pokazi('opc')}};
ov.onclick=e=>{const b=e.target.closest('button');if(!b)return;budi();svir('klik');if(b.dataset.k){st[b.dataset.k]=+b.dataset.v;save();uk();pokazi(ekr)}else if(b.dataset.i)pocni(+b.dataset.i);else A[b.dataset.a]?.(b)};

/* ---------- petlja ---------- */
let zadT=0,dT=0,dx=W/2;
function kadar(t){requestAnimationFrame(kadar);const dt=Math.min(.04,zadT?(t-zadT)/1000:0);zadT=t;if(!G||!poz)return;
 if(mode=='igra'){u.cilj=st.nac==1&&aid!=null?14+G.cx/W*(W-28):null;korak(dt,u);traka();glazba();if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('on');
  if(G.st=='poraz'&&!G.odb){izgubiZivot();traka()}
  if(G.st=='mars'&&G.stt>3.8){mode='kraj';const i=G.i;G.zvj=G.izg==0?3:G.izg<3?2:1;st.zv[i]=Math.max(st.zv[i]||0,G.zvj);st.naj[i]=Math.max(st.naj[i]||0,G.bod);/* veliki stroj vraća život, ali samo prvi put, da se laka razina ne ponavlja radi života */if(G.sef&&i==st.raz&&st.ziv<ZIV){st.ziv++;G.dobio=1}st.raz=Math.max(st.raz,Math.min(BR-1,i+1));if(i==BR-1)st.ziv=ZIV;for(let j=0;j<BR;j++){st.zv[j]??=0;st.naj[j]??=0}save();pokazi('kraj')}
  else if(G.st=='poraz'&&G.stt>1.1){mode='poraz';svir('kraj');pokazi('poraz')}}
 else if(mode=='meni'){/* pokazna igra iza izbornika */dT-=dt;const e=G.nep.find(e=>e.st!='mrtav'&&e.x>10&&e.x<W-10);if(e){const o=okvir(e)[2];G.cx+=(e.x-G.cx)*dt*5;G.cy+=(e.y-o-G.cy)*dt*5}G.puca=!!e;if(dT<0){dT=1.4;dx=rnd(30,W-30)}G.ubi=0;G.srca=9;korak(dt,{x:0,cilj:dx});if(G.gra.length&&G.gra.every(b=>b.pad)&&G.t>20)demo()}
 crtaj(g)}
uk();demo();mjeri();pokazi('glavni');requestAnimationFrame(kadar);
}
