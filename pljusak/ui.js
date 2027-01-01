'use strict';
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d'),KEY='pljusak',BR=RAZINE.length;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// zv: osvojene zvjezdice kao bitovi (1 prolaz, 2 bez udarca, 4 brzina), pad: porazi zaredom, ziv: životi, gr: zadnja otvorena razina
const st=Object.assign({snd:true,glz:true,tez:'norm',upr:'gumbi',zv:[],pad:[],naj:[],bez:0,vid:0},(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{}})()||{});if(!TEZINE[st.tez])st.tez='norm';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const brZ=m=>(m&1)+(m>>1&1)+(m>>2&1),zvj=m=>[1,2,4].map(b=>m&b?'★':'<s>★</s>').join(''),otvoreno=i=>i<=st.gr;
// najviše tri života i po jedan za svako prijeđeno mjesto; odmorišta su prva i svaka deseta razina
const maxZiv=()=>3+MJESTA.filter((_,m)=>st.zv[m*10+9]>0).length,odmor=i=>Math.max(0,Math.floor((i+1)/10)*10-1);
if(!Number.isInteger(st.gr)){const i=RAZINE.findIndex((_,j)=>!st.zv[j]&&!st.pr?.[j]);st.gr=i<0?BR-1:i}delete st.pr;if(!(st.ziv>0))st.ziv=maxZiv();
function izgubiZivot(){if(--st.ziv<1){G.kraj=true;st.gr=odmor(st.gr);st.ziv=maxZiv()}save()}

// ---------- zvuk ----------
// iPhone: "playback" se čuje i u tihom načinu, a zaustavljen kontekst smije se pokrenuti samo iz dodira
let ac,nb,gl;const sess=()=>{try{navigator.audioSession.type=st.snd?'playback':'auto'}catch{}};
function wake(){if(!st.snd)return;try{if(!ac){sess();ac=new(window.AudioContext||window.webkitAudioContext)();gl=ac.createGain();gl.gain.value=.5;gl.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!='running')ac.resume().catch(()=>{})}catch{}}
for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
function ton(f,f2,t,d,v,type='triangle',kamo=ac.destination){const n=Math.max(ac.currentTime,0)+t,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);o.connect(a).connect(kamo);o.start(n);o.stop(n+d)}
function sum(t,d,v,f,f2){const n=ac.currentTime+t,s=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type='lowpass';q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);s.connect(q).connect(a).connect(ac.destination);s.start(n);s.stop(n+d)}
const niz=(f,k,v=.09,type)=>f.forEach((x,i)=>ton(x,x*1.003,i*k,.22,v,type));
const ZV={pali:()=>{sum(0,.1,.09,4000,1200);ton(340,760,0,.09,.05)},kost:()=>ton(900,500,0,.05,.035,'square'),pop:e=>{const f=[0,900,700,520,380][e.s]||700;ton(f*.6,f*1.5,0,.1,.13,'sine');sum(.02,.16,.17,2600,400);if(e.niz>1)ton(660*1.122**(e.niz*2),670*1.122**(e.niz*2),.07,.16,.05)},tvrdo:()=>{ton(240,130,0,.1,.14,'square');sum(0,.08,.12,3000,900)},gajba:()=>{sum(0,.17,.2,1800,300);ton(190,90,0,.1,.08,'square')},tink:()=>ton(1500,1300,0,.05,.025,'sine'),dar:()=>niz([659,880,1175],.06,.09),osa:()=>ton(700,150,0,.2,.08,'square'),zuj:()=>ton(210,260,0,.5,.03,'sawtooth'),ubod:()=>ton(500,180,0,.3,.09,'sawtooth'),tup:()=>ton(95,48,0,.18,.22,'sine'),kap:()=>{ton(1250,900,0,.4,.1);ton(1870,1500,0,.3,.05)},au:()=>{ton(520,200,0,.28,.12);sum(0,.14,.16,1200,200)},kraj:()=>niz([392,349,294,220],.15,.1),win:()=>niz([523,587,784,880,1175],.09,.1)};
const sfx=(k,e)=>{if(st.snd&&ac&&ac.state=='running')ZV[k]?.(e)};
// glazba nastaje iz slučajnog niza, za svako mjesto drugi ključ i tempo
let sviraj=null;
function glazba(m){const r=slucaj(4100+m*37),lj=[0,2,4,7,9,12,14,16],mol=[0,3,5,7,10,12,15,17],S=m==4||m==5?mol:lj,ak=[[0,5,3,4],[0,3,4,0],[0,4,5,3],[0,0,3,4],[0,5,6,4],[0,6,5,4]][m];let q=3;const mot=Array.from({length:16},()=>{q=Math.max(0,Math.min(7,q+Math.floor(r()*5)-2));return r()<.62?q:-1});
 sviraj={i:0,n:0,k:[262,294,330,247,220,233][m],s:60/[116,108,124,132,112,128][m]/2,S,ak,mot,m}}
function sviranje(){if(!sviraj||!st.snd||!st.glz||!ac||ac.state!='running')return;const M=sviraj,sad=ac.currentTime;if(M.n<sad)M.n=sad+.05;while(M.n<sad+.2){const i=M.i%64,tk=i>>4,d=M.n-sad,st2=[0,2,M.S[1]==3?3:4,5,7,M.S[1]==3?8:9,10][M.ak[tk]],h=s=>M.k*2**(s/12);
  if(i%4==0)ton(h(st2)/2,h(st2)/2.01,d,M.s*1.7,.11,'triangle',gl);if(i%4==2)for(const a of[0,7])ton(h(st2+a),h(st2+a),d,.1,.03,'square',gl);
  const n=M.mot[(i+(tk==3?5:0))%16];if(n>=0&&(M.i%128<96||i%2==0))ton(h(M.S[n]+(tk==2?5:0)),h(M.S[n]+(tk==2?5:0)),d,M.s*1.5,.055,'triangle',gl);M.i++;M.n+=M.s}}
function zvukGumb(){const b=$('snd');b.setAttribute('aria-pressed',!!st.snd);b.querySelector('.s1').style.display=st.snd?'':'none';b.querySelector('.s0').style.display=st.snd?'none':''}
function zvuk(){st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();zvukGumb()}$('snd').onclick=zvuk;

// ---------- prozori ----------
function dlg(html,btn,zatvori){const d=$('dlg'),f=$('df');f.innerHTML=html+btn.map(([t,,g],i)=>`<button value="${i}" class="${g?'go':''}">${t}</button>`).join('');for(const c of f.querySelectorAll('canvas'))ikona(c);
 d.onclose=()=>{const v=d.returnValue;d.returnValue='';pusti();if(v!==''&&btn[+v])btn[+v][1]?.();else zatvori?.()};if(!d.open)d.showModal();d.scrollTop=0;d.focus()}
function ikona(k){const c=k.getContext('2d'),[a,s]=k.dataset.c.split(':');k.width=k.height=156;c.scale(156,156);if(a=='dar')darSl(c,s,.5,.5,1.15);else if(a=='luce'){c.scale(.6,.6);luce(c,.8,1.6)}else{c.translate(.5,.5);c.scale(.45,.45);crtajPlod(c,a,+s,Math.floor(Math.max(0,sad)/10))}}
const red=(c,t)=>`<div class="red"><canvas data-c="${c}"></canvas><p>${t}</p></div>`;
const NOVO=[[l=>l.f.some(f=>f[0]=='G'),'G:2','<b>Grozd</b> lebdi ukoso i odbija se od svega.'],[l=>l.f.some(f=>f[0]=='K'),'K:2','<b>Kokos</b> tek drugi pogodak otvori.'],[l=>l.f.some(f=>f[0]=='F'),'F:1','<b>Feferon</b> je brz, ali nestane od jednog pogotka.'],[l=>l.f.some(f=>f[0]=='B'),'B:9','<b>Veliki plod</b> traži mnogo pogodaka, a svaki izbaci malo voća.'],[l=>l.v,'','<b>Vjetar</b> mijenja smjer. Prati bijele crte.'],[l=>l.t,'','<b>Traka</b> te vuče dok stojiš.'],[l=>l.i,'','<b>Led</b>: kreni i stani malo ranije.'],[l=>l.o,'','<b>Osa</b> te samo ošamuti. Pogodi je i ispustit će dar.']];
const pomoc=z=>dlg(`<h2>Kako se igra</h2>${red('luce:0','Hodaj lijevo i desno i gađaj uvis. Cijela uzica ražnjića bode, ne samo vrh.')}${red('L:4','Pogođeno voće se cijepa na dva manja. Najmanje nestaje.')}${red('dar:d','Skupljaj darove. Oružja traju neko vrijeme.')}<p>Kad ostaneš bez srca ili vremena, ode jedan život. Svako prvi put prijeđeno mjesto donosi život više. Svaka deseta razina je odmorište: kad potrošiš živote, nastavljaš od zadnjeg do kojeg si stigao.</p><p>Tri zvjezdice: prolaz, bez ijednog udarca i brzina.</p>`,[['Kreni',z,1]],z);
const darovi=z=>dlg(`<h2>Darovi</h2>${[['d','Dva ražnjića odjednom'],['m','Ražnjić se zalijepi i čeka voće'],['k','Brza paljba košticama'],['p','Čuva od jednog udarca'],['l','Zamrzne voće 4 sekunde'],['s','Uspori voće 8 sekundi'],['t','Još 15 sekundi'],['h','Vraća srce'],['z','Rascijepi sve voće odjednom']].map(([k,o])=>red('dar:'+k,`<b>${DAR[k]}</b><br>${o}`)).join('')}`,[['Gotovo',z,1]],z);
function postavke(z){const I=(k,n,v)=>`<b>${n}</b><div class="izb">${v.map(([a,t])=>`<button type="button" data-k="${k}" data-v="${a}" aria-pressed="${String(st[k])==a}">${t}</button>`).join('')}</div>`;
 dlg(`<h2>Postavke</h2>${I('upr','Upravljanje na dodir',[['gumbi','Gumbi'],['prst','Jedan prst']])}<p>Jedan prst: vuci Luce lijevo i desno, ona gađa sama.</p>${I('tez','Težina',Object.entries(TEZINE).map(([k,t])=>[k,t.n]))}<p>Lako: sporije voće i pet srca. Vrijedi od sljedeće razine.</p>${I('glz','Glazba',[['true','Svira'],['false','Tiho']])}`,[['Gotovo',z,1],['Popis darova',()=>darovi(()=>postavke(z))]],z);
 for(const b of $('df').querySelectorAll('.izb button'))b.onclick=()=>{const{k,v}=b.dataset;st[k]=k=='glz'?v=='true':v;save();nacinP();for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x==b)}}
const klasa=document.documentElement.classList,nacin=k=>klasa.toggle('tipke',k),nacinP=()=>klasa.toggle('prst',st.upr=='prst');nacinP();nacin(!(navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches));
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')nacin(false)},true);

// ---------- izbornik ----------
function izbornik(){sviraj=null;const s=st.gr==BR-1&&st.zv[BR-1]?-1:st.gr,dalje=s<0?0:s,uk=st.zv.reduce((a,m)=>a+brZ(m||0),0);
 $('start').textContent=s<0?'Igraj ispočetka':s?`${s+1}. ${RAZINE[s].n}`:'Igraj';$('start').onclick=()=>kreni(dalje);$('uk').innerHTML=`<span aria-label="Životi: ${st.ziv} od ${maxZiv()}"><i class="src"></i> ${st.ziv}/${maxZiv()}</span><span><i>★</i> ${uk}/${BR*3}</span><span>Bez kraja: ${st.bez}</span>`;
 $('mjesta').innerHTML=MJESTA.map((k,c)=>{const T=TEME[c];return`<section class="mj" style="--a:${T.neb[0]};--b:${T.neb[1]};--p:${T.pod[0]};--tx:${c==5?'#fff6e6':'#4a1220'}"><h2>${k.n}</h2><p>${k.o}</p><ol>${RAZINE.slice(c*10,c*10+10).map((l,j)=>{const i=c*10+j,z=st.zv[i]||0;return`<li><button data-r="${i}" class="${i==s?'sad':''}" ${otvoreno(i)?'':'disabled'} aria-label="Razina ${i+1}, ${l.n}, ${brZ(z)} od 3 zvjezdice"><b>${i+1}</b>${j==9?'<svg class="zas" viewBox="0 0 24 24" role="img" aria-label="Odmorište"><path d="M6 22V3l13 5-13 5" fill="currentColor"/></svg>':''}${z?`<span class="zv">${zvj(z)}</span>`:''}</button></li>`}).join('')}</ol></section>`}).join('')}
$('mjesta').onclick=e=>{const b=e.target.closest('button');if(b)kreni(+b.dataset.r)};$('bez').onclick=()=>kreni(-1);$('pos').onclick=()=>postavke();
const hc=$('hc');let hbg=null;
function naslov(t){const w=hc.clientWidth,h=hc.clientHeight,dp=Math.min(2,devicePixelRatio||1);if(!w)return;if(hc.width!=Math.round(w*dp)||hc.height!=Math.round(h*dp)){hc.width=Math.round(w*dp);hc.height=Math.round(h*dp);hbg=null}
 const c=hc.getContext('2d'),u=h/8,w1=w/u;if(!hbg){hbg=platno(hc.width,hc.height);const b=hbg.getContext('2d');b.scale(dp*u,dp*u);const g=b.createLinearGradient(0,0,0,8);g.addColorStop(0,'#ffc93a');g.addColorStop(1,'#ffe9a8');b.fillStyle=g;b.fillRect(0,0,w1,8);const sx=w1-2.4;for(let i=0;i<18;i++){const a=i*TAU/18;put(b,[[sx,4.6],[sx+Math.cos(a)*30,4.6+Math.sin(a)*30],[sx+Math.cos(a+.17)*30,4.6+Math.sin(a+.17)*30]],'#fff3c060')}
  for(let i=0;i*1.1<w1+1;i++)obli(b,i*1.1,-.2,1.1,1,[0,0,.55,.55],i%2?'#fff8e6':'#e8354f');b.fillStyle='#2c8a3c';b.fillRect(0,7.2,w1,1);b.fillStyle='#d5efa8';b.fillRect(0,7.2,w1,.12);b.fillStyle='#7a1533';b.fillRect(0,7.85,w1,.3)}
 c.setTransform(1,0,0,1,0,0);c.drawImage(hbg,0,0);c.setTransform(dp*u,0,0,dp*u,0,0);
 const X=Math.min(w1-1.5,w1/2+(w>760?380/u-1.5:9)),V=[['L',4,1.05,-2.9,3.4,.2],['L',3,.72,-4.6,2,.6],['L',2,.46,-2.1,4.3,.62],['G',2,.5,-1.3,1.6,.1],['L',1,.3,-3.7,1.3,.85],['F',1,.36,-5.1,3.2,.35]];
 c.save();c.translate(X,7.25);c.scale(1.75,1.75);luce(c,0,0,{t,dir:-1,pali:t%2.4<.2?.1:0});c.restore();
 for(const[k,s,r,dx,vis,f]of V){const p=((t*.42+f)%1)*2-1;c.save();c.translate(X+dx,7.2-r-vis*(1-p*p));c.rotate(Math.sin(t+f*9)*.5);c.scale(r,r);crtajPlod(c,k,s);c.restore()}}

// ---------- igra ----------
let G=null,bg=null,px=0,sad=0,fx=[],t=0,lt=0,acc=0,kr=0,tres=0,gotovo=false,vjx=0,zastoj=0,hudT=0;
const ul={l:false,r:false,f:false,cilj:null},tip={},prsti=new Map();let vuk=null,dirGadaj=0;
function pusti(){ul.l=ul.r=ul.f=false;ul.cilj=null;vuk=null;dirGadaj=0;for(const k in tip)delete tip[k];prsti.clear();$('bf').classList.remove('on');$('klz').classList.remove('on');oznaci()}
const mjesto=()=>sad<0?Math.floor(G.t/40)%6:Math.floor(sad/10);let bgm=-1;
function kreni(i,opet){sad=i;G=novaIgra(i<0?BESKRAJ:RAZINE[i],st.tez,Math.floor(Math.random()*1e6));fx=[];acc=kr=tres=zastoj=0;gotovo=false;bgm=-1;pusti();
 $('menu').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';if(!sviraj||sviraj.m!=mjesto())glazba(mjesto());velicina();hud();
 if(!opet){if(!st.vid){st.vid=1;save();return pomoc()}const n=i<0?[]:NOVO.filter(([f])=>f(RAZINE[i])&&!RAZINE.slice(0,i).some(f));if(n.length&&!st.zv[i])dlg(`<h2>${RAZINE[i].n}</h2>${n.map(([,c,o])=>c?red(c,o):`<p>${o}</p>`).join('')}`,[['Kreni',null,1]])}}
function izadi(){G=null;$('play').hidden=true;$('menu').hidden=false;document.body.style.overflow='';izbornik();document.querySelector('.sad')?.scrollIntoView({block:'center'})}
const ime=()=>sad<0?BESKRAJ.n:`${sad+1}. ${RAZINE[sad].n}`;
function stanka(){if(!G||G.over||$('dlg').open)return;dlg(`<h2>${ime()}</h2>${sad<0?'':`<p>Zvjezdica za brzinu: ${RAZINE[sad].brzo} s.</p>`}`,[['Nastavi',null,1],['Ispočetka',()=>prekini(()=>kreni(sad,true))],['Postavke',()=>postavke(stanka)],['Kako se igra',()=>pomoc(stanka)],[st.snd?'Isključi zvuk':'Uključi zvuk',()=>{zvuk();stanka()}],['Izađi',()=>prekini(izadi)]])}
// prekid je besplatan dok nema udarca
function prekini(f){if(sad<0&&G.bod>st.bez){st.bez=G.bod;save()}if(sad<0||!G.uda)return f();dlg(`<h2>Potrošiti život?</h2><p>Luce je već primila udarac, pa prekid stoji jedan život. ${st.ziv==1?`Ovo ti je zadnji! Vratio bi se na razinu ${odmor(st.gr)+1}.`:`Imaš ih ${st.ziv}.`}</p>`,[['Igraj dalje',null,1],['Potroši život',()=>{izgubiZivot();G.kraj?krajIgre():f()}]])}
function krajIgre(){dlg(`<h2>Kraj igre</h2><p>Nema više života, pa nastavljaš od odmorišta na razini ${st.gr+1}. Zvjezdice ostaju.</p><p>Životi su opet puni: ${st.ziv}.</p>`,[[`${st.gr+1}. ${RAZINE[st.gr].n}`,()=>kreni(st.gr),1],['Postavke',()=>postavke(krajIgre)],['Izađi',izadi]],izadi)}
$('back').onclick=stanka;
function kraj(){const i=sad;if(i<0){const nov=G.bod>st.bez;st.bez=Math.max(st.bez,G.bod);save();return dlg(`<h2>${nov?'Novi rekord!':'Pljusak je prošao'}</h2><p>${G.bod} bodova, ${G.pop} plodova, ${Math.floor(G.t)} s. Rekord: ${st.bez}.</p>`,[['Još jednom',()=>kreni(-1,true),1],['Izađi',izadi]],izadi)}
 if(G.over!='win'){st.pad[i]=(st.pad[i]||0)+1;save();if(G.kraj)return krajIgre();return dlg(`<h2>${G.over=='vrijeme'?'Vrijeme je isteklo':'Pokisla si, Luce'}</h2><p>${st.tez!='lako'&&st.pad[i]>=2?'U postavkama možeš prebaciti na laku težinu.':'Najprije se riješi malog voća, pa tek onda cijepaj sljedeće veliko.'}</p><p>${st.ziv==1?'Ostao ti je zadnji život.':`Preostali životi: ${st.ziv}.`}</p>`,[['Pokušaj ponovno',()=>kreni(i,true),1],['Postavke',()=>postavke(()=>kreni(i,true))],['Izađi',izadi]],izadi)}
 const mz=maxZiv(),vt=G.t-1.3,m=1|(G.uda?0:2)|(vt<=RAZINE[i].brzo?4:0),prvi=i==BR-1&&!st.zv[i];st.zv[i]=(st.zv[i]||0)|m;st.pad[i]=0;for(let j=0;j<i;j++)st.zv[j]??=0;st.gr=Math.max(st.gr,Math.min(BR-1,i+1));const dobio=maxZiv()>mz;if(dobio)st.ziv++;st.naj[i]=Math.max(st.naj[i]||0,G.bod);save();
 dlg(`<h2>${prvi?'Pljusak je pobijeđen!':i%10==9?`${MJESTA[Math.floor(i/10)].n}: gotovo!`:'Čisto nebo!'}</h2><div class="velz" role="img" aria-label="${brZ(m)} od 3 zvjezdice">${zvj(m)}</div><ul class="cilj"><li class="on">Prolaz</li><li class="${m&2?'on':''}">Bez udarca</li><li class="${m&4?'on':''}">${Math.ceil(vt)} s, za zvjezdicu ${RAZINE[i].brzo} s</li></ul><p>${G.bod} bodova, najviše ${st.naj[i]}.</p>${dobio?`<p><b>Život više!</b> Sada ih imaš ${st.ziv}.</p>`:''}`,[i<BR-1?[`Dalje: ${RAZINE[i+1].n}`,()=>kreni(i+1),1]:['Izađi',izadi,1],['Ponovi',()=>kreni(i,true)],...(i<BR-1?[['Izađi',izadi]]:[])],izadi)}

function pozadina(){const m=mjesto();if(m!=bgm||!bg||bg.width!=px){bg=podloga(m,px);bgm=m;$('play').style.setProperty('--b',['#a83a2c','#3f6b2c','#1c6f96','#8a4636','#3a78ac','#281448'][m]);if(sviraj?.m!=m)glazba(m)}}
function velicina(){if(!G)return;const r=$('wr').getBoundingClientRect(),w=Math.floor(Math.min(r.width,r.height*W/VH)),dp=Math.min(2.5,devicePixelRatio||1);if(w<20)return;cv.style.width=w+'px';cv.style.height=Math.floor(w*VH/W)+'px';const n=Math.round(w*dp);if(n!=px){px=n;cv.width=px;cv.height=Math.round(px*VH/W);SL.clear()}pozadina()}
addEventListener('resize',velicina);const pratiVel=new ResizeObserver(velicina);pratiVel.observe($('wr'));
const srca=(n,od)=>Array.from({length:od},(_,i)=>`<span class="src${i<n?'':' ne'}"></span>`).join('');
let drz='',srcaSad='';function hud(){if(!G)return;const hk=G.srca+'/'+G.T.s;if(hk!=srcaSad){srcaSad=hk;$('hs').innerHTML=srca(G.srca,G.T.s);$('hs').setAttribute('aria-label',`Srca: ${G.srca} od ${G.T.s}`)}$('hb').textContent=G.bod;$('zi').hidden=sad<0;$('hz').textContent=G.kraj?0:st.ziv;const v=sad<0?G.t:G.time;$('vr').textContent=Math.ceil(v)+' s';$('vr').classList.toggle('malo',sad>=0&&v<15);
 const kl=G.oruzje+Math.ceil(G.ot);if(kl!=drz){drz=kl;const c=$('dr').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,102,102);if(G.oruzje){c.scale(102,102);darSl(c,G.oruzje,.5,.5,1.05);c.strokeStyle='#ffd43a';c.lineWidth=.08;c.beginPath();c.arc(.5,.5,.45,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,G.ot/(G.oruzje=='k'?9:24)));c.stroke()}}}

// učinci
const dodaj=(T,d)=>{if(fx.length<70)fx.push({t:0,T,d})};
function kapi(x,y,n,b,v=1.5){const p=Array.from({length:calm?3:n},()=>[Math.random()*TAU,.3+Math.random()*.9,.06+Math.random()*.11]);dodaj(.6,(c,u)=>{c.globalAlpha=1-u*u;for(const[a,k,r]of p)krug(c,x+Math.cos(a)*k*u*v,y+Math.sin(a)*k*u*v+2.2*u*u,r*(1-u*.5),b)})}
const natpis=(x,y,s,b,v=.5)=>dodaj(.9,(c,u)=>{c.globalAlpha=1-u*u;c.font=`${v}px "Titan One",sans-serif`;c.textAlign='center';c.lineWidth=.13;c.lineJoin='round';c.strokeStyle=OBR;x=Math.max(1.4,Math.min(W-1.4,x));y=Math.max(1,y);c.strokeText(s,x,y-u*.8);c.fillStyle=b;c.fillText(s,x,y-u*.8)});
const sok=e=>e.k=='G'?'#8c4bd0':e.k=='K'?'#fff8ea':e.k=='F'?'#ff4a30':e.k=='B'?VELIKI[bgm]?.[0]||'#ff5c70':['','#5a6ae0','#ffe0a0','#ffa62e','#ff4a63'][e.s];
function dogadaji(){for(const e of G.ev){sfx(e.e,e);const{x,y}=e;switch(e.e){
 case'kraj':if(sad>=0)izgubiZivot();break;
 case'pop':kapi(x,y,8+e.s*3,sok(e),1+e.r*1.3);dodaj(.22,(c,u)=>{c.globalAlpha=1-u;c.strokeStyle='#fff';c.lineWidth=.14*(1-u);c.beginPath();c.arc(x,y,e.r*(1+u*.7),0,TAU);c.stroke()});if(e.niz>1)natpis(x,y,`×${e.niz}`,'#ffe04a',.45+e.niz*.06);if(e.k=='B'){tres=1;kapi(x,y,30,sok(e),4)}zastoj=calm?0:.03;break;
 case'tvrdo':kapi(x,y,8,sok(e),1.6);break;case'gajba':kapi(x,y,10,'#d89a55');break;case'tink':kapi(x,y,3,'#fff',.5);break;
 case'dar':natpis(x,y-.4,DAR[e.k],'#fff');break;case'osa':kapi(x,y,9,'#ffc928');break;case'ubod':natpis(x,y-.4,'Bzz!','#ffe04a');break;
 case'kap':natpis(x,y-.4,'Klang!','#dff1fa');tres=.5;break;case'au':natpis(x,y-.4,'Joj!','#ffb0a0',.6);kapi(x,y,14,'#ff5c70');tres=1;zastoj=.09;try{navigator.vibrate?.(60)}catch{}break;
 case'tup':tres=Math.max(tres,.25);break;case'win':for(let i=0;i<4;i++)kapi(1.5+i*2.3,4+i%2,14,['#ffa62e','#ff4a63','#8ad04a','#8c4bd0'][i],3);natpis(5,6,'Čisto nebo!','#ffe04a',.95)}}G.ev.length=0}

// ---------- upravljanje ----------
function smjer(){let l=0,r=0;for(const s of prsti.values())s<0?l=1:r=1;ul.l=!!(l||tip.l);ul.r=!!(r||tip.r);oznaci()}
function oznaci(){const i=$('pad').children;i[0].classList.toggle('on',ul.l);i[1].classList.toggle('on',ul.r)}
const TK={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'f',x:'f',ArrowUp:'f',w:'f'},tipka=e=>TK[e.key]||TK[e.key.toLowerCase()];
addEventListener('keydown',e=>{if(!G||$('dlg').open||e.ctrlKey||e.metaKey||e.altKey)return;const k=tipka(e);if(k){if(k=='f'&&e.key==' '&&e.target.closest?.('#back'))return;e.preventDefault();if(e.repeat)return;nacin(true);tip[k]=true;smjer()}else if(e.repeat)return;else if(e.key=='Escape'||e.key.toLowerCase()=='p'){e.preventDefault();stanka()}else if(e.key.toLowerCase()=='r'&&!G.over)prekini(()=>kreni(sad,true))});
addEventListener('keyup',e=>{const k=tipka(e);if(k){delete tip[k];smjer()}});
const pad=$('pad'),zona=e=>{const r=pad.getBoundingClientRect();prsti.set(e.pointerId,e.clientX<r.left+r.width/2?-1:1);smjer()};
const hvataj=(el,dolje,mice,gore)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}dolje(e)});if(mice)el.addEventListener('pointermove',mice);for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,gore)};
hvataj(pad,zona,e=>{if(prsti.has(e.pointerId))zona(e)},e=>{prsti.delete(e.pointerId);smjer()});
// kratak dodir vrijedi barem jedan pokušaj, i kad prst ode prije sljedeće slike
let hitac=false;const gf=v=>{dirGadaj=v;if(v)hitac=true;$('bf').classList.toggle('on',!!v)};hvataj($('bf'),()=>gf(1),null,()=>gf(0));$('bf').onclick=e=>{if(!e.detail)hitac=true};
// jedan prst: pomak prsta pomiče cilj, pa ruka ne zaklanja Luce
const vuciD=e=>{if(!G)return;vuk={id:e.pointerId,x:e.clientX,c:G.p.x};ul.cilj=G.p.x;$('klz').classList.add('on')},vuciM=e=>{if(!vuk||vuk.id!=e.pointerId||!G)return;const s=1.25*W/cv.clientWidth;vuk.c+=(e.clientX-vuk.x)*s;vuk.x=e.clientX;vuk.c=Math.max(.42,Math.min(W-.42,vuk.c));ul.cilj=vuk.c},vuciG=e=>{if(vuk?.id==e.pointerId){vuk=null;ul.cilj=null;$('klz').classList.remove('on')}};
hvataj($('klz'),vuciD,vuciM,vuciG);hvataj(cv,e=>{if(st.upr=='prst'&&e.pointerType!='mouse')vuciD(e);else gf(1)},vuciM,e=>{vuciG(e);if(dirGadaj)gf(0)});
document.addEventListener('touchstart',e=>{if(G&&e.cancelable&&!e.target.closest('#hud button,dialog'))e.preventDefault()},{passive:false});for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>{if(G)e.preventDefault()},{passive:false});
addEventListener('blur',pusti);document.addEventListener('visibilitychange',()=>{if(document.hidden){pusti();stanka();ac?.suspend()}else if(st.snd&&ac)ac.resume().catch(()=>{})});

// ---------- petlja ----------
function petlja(now){requestAnimationFrame(petlja);const dt=Math.min(.05,(now-(lt||now))/1000);lt=now;t+=dt;if(!G){if(scrollY<520)naslov(calm?1.1:now/1000);return}
 if(!$('dlg').open){if(!G.over)sviranje();if(zastoj>0)zastoj-=dt;else if(!G.over){acc+=dt;ul.f=!!(tip.f||dirGadaj||vuk||hitac);while(acc>=DT&&!G.over){acc-=DT;korak(G,ul)}if(G.spreman<=0)hitac=false}
  if(G.ev.length)dogadaji();if(G.over&&!gotovo&&(kr+=dt)>1.2){gotovo=true;kraj()}
  for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.T);tres=Math.max(0,tres-dt*3);vjx+=G.vj*dt*2.5}
 if(!G)return;if(sad<0&&!G.over&&mjesto()!=bgm)pozadina();if(bg)scena(cx,G,bg,{px,t,m:bgm,fx,tres:calm?0:tres,vjx});if((hudT+=dt)>.08){hudT=0;hud()}}
{const c=$('zl').getContext('2d');c.scale(44,44);luce(c,.45,1.62,{})}
zvukGumb();izbornik();requestAnimationFrame(petlja);
