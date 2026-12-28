'use strict';
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d'),KEY='kljucar';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// zv: osvojene zvjezdice kao bitovi (1 izlaz, 2 svi dragulji, 4 brzina), nov: najviše novčića po sobi
const st=Object.assign({snd:true,zv:[],vr:[],nov:[],kes:0,zal:{f:0,s:0,z:0}},(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{}})()||{});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const brZ=m=>(m&1)+(m>>1&1)+(m>>2&1),zvj=m=>[1,2,4].map(b=>m&b?'★':'<s>★</s>').join('');
const oblik=(n,f)=>n%10==1&&n%100!=11?f[0]:n%10>1&&n%10<5&&(n%100<12||n%100>14)?f[1]:f[2];
const vrijeme=i=>Math.max(75,Math.ceil(BRZO[i]*2.5/5)*5),otvoreno=i=>i<=st.gr;
// ziv: životi, najviše tri i po jedan za svaki prijeđeni kat; gr: zadnja otvorena soba (kraj igre vraća je na odmorište)
const maxZiv=()=>3+[9,19,29,39,49].filter(i=>st.zv[i]>0).length;
if(!Number.isInteger(st.gr)){const i=RAZINE.findIndex((_,j)=>!st.zv[j]);st.gr=i<0?49:i}if(!(st.ziv>0))st.ziv=maxZiv();
// odmorišta su prva i svaka deseta soba
const odmor=i=>Math.max(0,Math.floor((i+1)/10)*10-1);
function izgubiZivot(){if(--st.ziv<1){G.kraj=true;st.gr=odmor(st.gr);st.ziv=maxZiv()}save()}

// ---------- zvuk ----------
// iPhone: "playback" se čuje i u tihom načinu, a zaustavljen kontekst smije se pokrenuti samo iz dodira
let ac,nb;const sess=()=>{try{navigator.audioSession.type=st.snd?'playback':'auto'}catch{}};
function wake(){if(!st.snd)return;try{if(!ac){sess();ac=new(window.AudioContext||window.webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!='running')ac.resume().catch(()=>{})}catch{}}
for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
function ton(f,f2,t,d,v,type='triangle'){const n=ac.currentTime+t,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)}
function sum(t,d,v,f,f2){const n=ac.currentTime+t,s=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type='lowpass';q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);s.connect(q).connect(a).connect(ac.destination);s.start(n);s.stop(n+d)}
const niz=(f,k,v=.09,type)=>f.forEach((x,i)=>ton(x,x*1.003,i*k,.22,v,type));
const ZV={skok:()=>ton(230,480,0,.13,.07),blok:()=>{ton(520,1040,0,.16,.08,'sine');ton(780,1560,.04,.14,.04,'sine')},razbij:()=>{sum(0,.16,.16,3000,300);ton(300,120,0,.12,.07)},pukni:()=>sum(0,.08,.16,1600,400),glava:()=>ton(140,90,0,.07,.08),nista:()=>ton(180,150,0,.08,.05,'square'),
 c:()=>niz([1318,1760],.06,.06,'sine'),g:()=>niz([880,1175,1568],.07,.07,'sine'),k:()=>niz([659,784,988,1318],.08,.09),f:()=>niz([440,660],.07),h:()=>niz([990,740,990],.07,.06,'sine'),vrata:()=>niz([392,523,659,784],.1,.08,'sine'),vatra:()=>{sum(0,.25,.2,2500,300);ton(500,160,0,.2,.05,'sawtooth')},pljun:()=>sum(0,.15,.08,1200,300),
 kill:()=>{ton(700,120,0,.25,.1,'square');sum(0,.12,.08,2000,400)},stit:()=>{ton(900,300,0,.4,.1);sum(0,.2,.12,5000,900)},smrt:()=>niz([494,415,349,262],.12,.1),win:()=>niz([523,659,784,1047,1319],.09,.1),pad:()=>sum(0,.15,.1,800,200),srce:()=>{ton(420,170,0,.22,.12);sum(0,.12,.12,1500,250)},stvor:()=>ton(120,400,0,.4,.06,'sawtooth'),sat:()=>niz([660,880,660,880],.1),kupi:()=>niz([784,1175],.08)};
const sfx=k=>{if(st.snd&&ac&&ac.state=='running')ZV[k]?.()};
function zvukGumb(){for(const b of document.querySelectorAll('.snd')){b.setAttribute('aria-pressed',!st.snd);b.querySelector('.s1').style.display=st.snd?'':'none';b.querySelector('.s0').style.display=st.snd?'none':''}}
for(const b of document.querySelectorAll('.snd'))b.onclick=()=>{st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();zvukGumb()};

// ---------- prozori ----------
function dlg(html,btn,zatvori){const d=$('dlg'),f=$('df');f.innerHTML=html+btn.map(([t,,g],i)=>`<button value="${i}" class="${g?'go':''}">${t}</button>`).join('');for(const c of f.querySelectorAll('canvas'))slicica(c,c.dataset.c,G?.kat??0);
 d.onclose=()=>{const v=d.returnValue;d.returnValue='';pusti();if(v!==''&&btn[+v])btn[+v][1]?.();else zatvori?.()};if(!d.open)d.showModal();d.scrollTop=0;d.focus()}
const NOVO=[['a','a','<b>Puž</b> hoda tamo-amo i okreće se na rubu.'],['s','s','<b>Iskra</b> obilazi zidove i blokove.'],['f','f','<b>Plamen</b> leti ravno i uništi prvog protivnika.'],['d','d','<b>Duh</b> leti ravno, a blok na putu probije.'],['Q','Q','<b>Blok koji svjetluca</b> nešto skriva.'],['e','e','<b>Duh</b> može letjeti i gore-dolje.'],['^','^','<b>Trnje</b> je smrtonosno.'],['b','b','<b>Kuštravac</b> juri kad te vidi u svom redu.'],['u','u','<b>Trula daska</b> pukne pod nogama.'],['h','h','<b>Pješčani sat</b> daje 20 sekundi.'],['<>','<','<b>Kamena glava</b> pljuje. Hitac te promaši kad čučneš.'],['~','~','<b>Rune</b> gase čaroliju.'],['m','m','<b>Zrcalo</b> stvara kuštravce.']];
const novoU=i=>{const ima=(j,z)=>RAZINE[j].r.some(r=>[...z].some(x=>r.includes(x)));return NOVO.filter(([z])=>ima(i,z)&&!RAZINE.slice(0,i).some((_,j)=>ima(j,z)))};
const kartica=(c,t)=>`<div class="nov"><canvas width="216" height="216" data-c="${c}"></canvas><p>${t}</p></div>`;
// gumbi na zaslonu za dodir, popis tipki za tipkovnicu; prebacuje se prema onome što igrač zaista koristi
const nacin=k=>document.documentElement.classList.toggle('tipke',k);nacin(!(navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches));
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')nacin(false)},true);
function pomoc(z){dlg(`<h2>Kako se igra</h2>${kartica('k','Pokupi sve ključeve u sobi i vrata će se otvoriti.')}${kartica('o','<b>Čaraj</b> stvara blok ispred tebe, a ako je blok već ondje, razbije ga.')}${kartica('P',!document.documentElement.classList.contains('tipke')?'Drži <b>dolje</b> dok čaraš i blok nastaje korak niže. Možeš i dodirnuti polje kraj sebe.':'Drži <b>↓</b> dok čaraš i blok nastaje korak niže. Možeš i kliknuti polje kraj sebe.')}${kartica('g','Tri zvjezdice: izlaz, svi dragulji i brzina. Ne moraš ih osvojiti odjednom.')}${kartica('c','Novčiće trošiš u trgovini.')}<p>U svakoj sobi imaš tri srca. Kad ih izgubiš, ode jedan život i soba kreće ispočetka. Svaki prvi put prijeđen kat donosi život više. Svaka deseta soba je odmorište: kad ostaneš bez života, nastavljaš od zadnjeg do kojeg si stigao.</p>`,[['Jasno',z,1]],z)}
const ROBA={f:['f','Plamen',3,'Jedan hitac, vrijedi u svakoj sobi.'],z:['h','Pješčani sat',4,'Kad vrijeme istekne, daje još 30 sekundi.'],s:['stit','Štit',6,'Primi jedan udarac i sačuva srce.']};
function trgovina(z){dlg(`<h2>Trgovina</h2><p>Imaš ${st.kes} ${oblik(st.kes,['novčić','novčića','novčića'])}.</p>${Object.entries(ROBA).map(([k,[c,n,p,o]])=>`<div class="duc"><canvas width="168" height="168" data-c="${c}"></canvas><div><b>${n}</b>, imaš ${st.zal[k]}<br>${o}</div><button type="button" data-k="${k}" ${st.kes<p?'disabled':''} aria-label="Kupi: ${n}, cijena ${p}">${p}</button></div>`).join('')}`,[['Gotovo',z,1]],z);
 for(const b of $('df').querySelectorAll('.duc button'))b.onclick=()=>{const k=b.dataset.k;if(st.kes<ROBA[k][2])return;st.kes-=ROBA[k][2];st.zal[k]++;save();sfx('kupi');trgovina(z)}}

// ---------- izbornik ----------
function izbornik(){const sad=st.gr==49&&st.zv[49]?-1:st.gr,uk=st.zv.reduce((a,m)=>a+brZ(m||0),0);
 $('start').textContent=sad<0?'Cijela je kula tvoja':sad?`Dalje: ${RAZINE[sad].n}`:'Uđi u kulu';$('start').onclick=()=>kreni(sad<0?49:sad);$('uk').innerHTML=`<span aria-label="Životi: ${st.ziv} od ${maxZiv()}"><i class="src"></i> ${st.ziv}/${maxZiv()}</span> &nbsp;<i>★</i> ${uk}/150`;$('tb').textContent=`Trgovina (${st.kes})`;
 $('kula').innerHTML=KATOVI.map((k,c)=>{const T=TEME[c];return`<section class="kat" style="--a:${T.neb[0]};--b:${T.neb[1]};--k:${T.kam[1]};--s:${T.kam[2]};--tx:${c==2||c==4?'#2f1a38':'#fff4e0'}"><h2>${k.n}</h2><p>${k.o}</p><ol>${RAZINE.slice(c*10,c*10+10).map((l,j)=>{const i=c*10+j,z=st.zv[i]||0;return`<li><button data-r="${i}" class="${z?'on':i==sad?'sad':''}" ${otvoreno(i)?'':'disabled'} aria-label="Soba ${i+1}, ${l.n}, ${brZ(z)} od 3 zvjezdice"><b>${i+1}</b>${j==9?'<svg class="zas" viewBox="0 0 24 24" role="img" aria-label="Odmorište"><path d="M6 22V3l13 5-13 5" fill="currentColor"/></svg>':''}${z?`<span class="zv">${zvj(z)}</span>`:''}</button></li>`}).join('')}</ol></section>`}).reverse().join('')}
$('kula').onclick=e=>{const b=e.target.closest('button');if(b)kreni(+b.dataset.r)};$('hb').onclick=()=>pomoc();$('tb').onclick=()=>trgovina(izbornik);
const hc=$('hc');function naslov(t){const w=hc.clientWidth,h=hc.clientHeight,dp=Math.min(2,devicePixelRatio||1);if(!w)return;if(hc.width!=Math.round(w*dp)||hc.height!=Math.round(h*dp)){hc.width=Math.round(w*dp);hc.height=Math.round(h*dp)}
 const c=hc.getContext('2d'),u=h/7;c.setTransform(dp*u,0,0,dp*u,0,0);const w1=w/u,T=TEME[4],g=c.createLinearGradient(0,0,0,7);g.addColorStop(0,'#ffd79a');g.addColorStop(1,'#ee7a80');c.fillStyle=g;c.fillRect(0,0,w1,7);
 const X=Math.min(w1-2.1,w1/2+(w>760?380/u-2.1:9));krug(c,X-1.4,2.2,1.7,'#fff3c850');krug(c,X-1.4,2.2,1.2,'#fff3c8b0');
 for(let i=0;i<7;i++){const x=((i*2.9+t*(.06+i%3*.03))%(w1+4))-2,y=.7+(i*1.37%3.4),s=.4+i%3*.2;for(const[a,b,r]of[[0,0,.6],[.7,.1,.5],[-.7,.12,.45],[.2,-.35,.5]])krug(c,x+a*s,y+b*s,r*s,'#fff2e055')}
 const br=(y,a,f)=>{const p=[[0,7]];for(let x=0;x<=w1+.5;x+=.5)p.push([x,y+Math.sin(x*1.1+a)*.35+Math.sin(x*.47+a*2)*.4]);p.push([w1+.5,7]);put(c,p,f)};br(4.9,1,'#d8658a70');br(5.7,3,'#a8507a80');
 // vrh kule s vratima i junakom
 c.save();c.translate(X,0);c.fillStyle=T.kam[1];c.fillRect(-1.6,4.3,3.2,3);c.fillStyle=T.kam[2]+'80';c.fillRect(.7,4.3,.9,3);for(let i=0;i<9;i++)obli(c,-1.45+slu(i,1)*2.4,4.75+i*.25,.45,.17,.05,i%2?T.kam[2]+'70':T.kam[0]+'60');
 obli(c,-1.95,3.95,3.9,.5,.1,T.kam[1]);obli(c,-1.95,3.95,3.9,.14,.07,T.rub);
 c.save();c.translate(.35,2.97);vrata(c,0,0,true,t,T);c.restore();blok(c,-1.95,2.95,T,0,0,t);const z=t%4;if(z>.6)blok(c,-2.95,1.95,T,0,0,t,Math.min(1,(z-.6)*5));
 junak(c,-1.45,2.95+(calm?0:-Math.max(0,Math.sin((z-1.2)*4)*(z>1.2&&z<1.98?1:0)*.5)),{dir:-1,cast:z>.4&&z<.62?.62-z:0,hod:0,gr:true,vy:0,t});c.restore();neman(c,'d',X-3.6+Math.sin(t*.5)*.9,.95+Math.sin(t*1.7)*.12,{dx:Math.cos(t*.5),dy:0},t);
 const f=c.createLinearGradient(0,6,0,7);f.addColorStop(0,'#46264c00');f.addColorStop(1,'#46264c');c.fillStyle=f;c.fillRect(0,6,w1,1)}

// ---------- igra ----------
let G=null,bg=null,px=0,sad=0,fx=[],nov={},t=0,lt=0,acc=0,kr=0,tres=0,gotovo=false;
const ul={l:false,r:false,d:false,j:false,c:false,f:false},tip={};
const pusti=()=>{for(const k in ul)ul[k]=false;for(const k in tip)delete tip[k];prsti.clear();oznaci()};
function kreni(i,opet){sad=i;G=novaIgra(RAZINE[i],st.zal,vrijeme(i));G.kat=Math.floor(i/10);bg=null;fx=[];nov={};acc=kr=tres=0;gotovo=false;const T=TEME[G.kat];$('play').style.setProperty('--b',T.str);
 $('menu').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';velicina();hud();if(!opet){const n=novoU(i),o=RAZINE[i].o;
  if(i==0&&!st.zv[0])pomoc();else if(o||n.length)dlg(`<h2>${RAZINE[i].n}</h2>${o?`<p>${o}</p>`:''}${n.map(([,c,t])=>kartica(c,t)).join('')}`,[['Kreni',null,1]])}}
function uKulu(){G=null;$('play').hidden=true;$('menu').hidden=false;document.body.style.overflow='';izbornik();document.querySelector('.sad')?.scrollIntoView({block:'center'})}
function stanka(){if(!G||G.over||$('dlg').open)return;dlg(`<h2>${RAZINE[sad].n}</h2><p>Soba ${sad+1} od 50, ${KATOVI[G.kat].n.toLowerCase()}. Zvjezdica za brzinu: ${BRZO[sad]} s.</p>`,[['Nastavi',null,1],['Ispočetka',()=>prekini(()=>kreni(sad,true))],['Kako se igra',()=>pomoc(stanka)],[st.snd?'Isključi zvuk':'Uključi zvuk',()=>{document.querySelector('.snd').click();stanka()}],['Izađi u kulu',()=>prekini(uKulu)]])}
// bez izgubljenog srca novi pokušaj je besplatan, da se rješenja mogu slobodno isprobavati
function prekini(f){if(G.srca==SRCA)return f();dlg(`<h2>Potrošiti život?</h2><p>U ovoj sobi već nedostaje srce, pa prekid stoji jedan život. ${st.ziv==1?`Ovo ti je zadnji! Vratio bi se na sobu ${odmor(st.gr)+1}.`:`Imaš ih ${st.ziv}.`}</p>`,[['Igraj dalje',null,1],['Potroši život',()=>{izgubiZivot();G.kraj?krajIgre():f()}]])}
function krajIgre(){sfx('smrt');dlg(`<h2>Kraj igre</h2><p>Nema više života, pa nastavljaš od odmorišta u sobi ${st.gr+1}. Zvjezdice, novčići i kupljene stvari ostaju.</p><p>Opet imaš ${st.ziv} ${oblik(st.ziv,['život','života','života'])}.</p>`,[[`Soba ${st.gr+1}: ${RAZINE[st.gr].n}`,()=>kreni(st.gr),1],['U kulu',uKulu]],uKulu)}
$('back').onclick=stanka;$('izn').onclick=()=>{if(G&&!$('dlg').open&&!G.over)prekini(()=>kreni(sad,true))};
function pobjeda(){const mz=maxZiv(),i=sad,vt=G.t,m=1|(G.dr==G.ndr?2:0)|(vt<=BRZO[i]?4:0),n=G.nov,vis=Math.max(0,n-(st.nov[i]||0)),prvi=i==49&&!st.zv[49];st.kes+=vis;st.nov[i]=Math.max(st.nov[i]||0,n);st.zv[i]=(st.zv[i]||0)|m;for(let j=0;j<i;j++)st.zv[j]??=0;st.gr=Math.max(st.gr,Math.min(49,i+1));const dobio=maxZiv()>mz;if(dobio)st.ziv++;st.vr[i]=Math.min(st.vr[i]||999,vt);save();
 const kat=i%10==9&&i<49?`<p>Penješ se na kat ${KATOVI[G.kat+1].n.toLowerCase()}.</p>`:'';
 dlg(`<h2>${prvi?'Kula je otključana!':'Soba je riješena'}</h2><div class="velz" role="img" aria-label="${brZ(m)} od 3 zvjezdice">${zvj(m)}</div><ul class="cilj"><li class="on">Izlaz</li><li class="${m&2?'on':''}">Dragulji ${G.dr}/${G.ndr}</li><li class="${m&4?'on':''}">${Math.ceil(vt)} s, za zvjezdicu ${BRZO[i]} s</li></ul>${vis?`<p>Novčići: +${vis}, sada ih imaš ${st.kes}.</p>`:''}${dobio?`<p><b>Život više!</b> Sada ih imaš ${st.ziv}.</p>`:''}${kat}`,
  [...(i<49?[[`Dalje: ${RAZINE[i+1].n}`,()=>kreni(i+1),1]]:[['U kulu',uKulu,1]]),['Ponovi sobu',()=>kreni(i,true)],...(i<49?[['Trgovina',()=>trgovina(()=>kreni(i+1))],['U kulu',uKulu]]:[])],uKulu)}

function velicina(){if(!G)return;const r=$('wr').getBoundingClientRect(),w=Math.floor(Math.min(r.width,r.height*W/H)),dp=Math.min(2.5,devicePixelRatio||1);if(w<20)return;cv.style.width=w+'px';cv.style.height=Math.floor(w*H/W)+'px';const n=Math.round(w*dp);if(n!=px||!bg){px=n;cv.width=px;cv.height=Math.round(px*H/W);bg=podloga(novaIgra(RAZINE[sad]),G.kat,px)}}
addEventListener('resize',velicina);const pratiVel=new ResizeObserver(velicina);pratiVel.observe($('wr'));
const tx=(id,v)=>{const e=$(id);if(e.textContent!==String(v))e.textContent=v};
const srca=(n,od)=>Array.from({length:od},(_,i)=>`<span class="src${i<n?'':' ne'}"></span>`).join('');
let srcaSad=-1;function hud(){if(!G)return;tx('vr',Math.ceil(G.time)+' s');$('vr').classList.toggle('malo',G.time<15);if(G.srca!=srcaSad){srcaSad=G.srca;$('hs').innerHTML=srca(G.srca,SRCA);$('hs').setAttribute('aria-label',`Srca: ${G.srca} od ${SRCA}`)}tx('hz',G.kraj?0:st.ziv);tx('hk',`${G.nk-G.keys}/${G.nk}`);tx('hg',`${G.dr}/${G.ndr}`);const f=G.vatra+G.zal.f;tx('hf',f?`Plamen × ${f}`:'Nema plamena');$('bf').disabled=!f}

// učinci
const dodaj=(T,d)=>{if(fx.length<90)fx.push({t:0,T,d})};
function iskre(x,y,n,b,v=1.3,g=1.5){const p=Array.from({length:calm?3:n},()=>[Math.random()*TAU,.3+Math.random()*.8,.05+Math.random()*.08]);dodaj(.55,(c,u)=>{c.globalAlpha=1-u*u;for(const[a,k,r]of p)krug(c,x+Math.cos(a)*k*u*v,y+Math.sin(a)*k*u*v+g*u*u*.5,r*(1-u*.6),b)})}
const natpis=(x,y,s,b)=>dodaj(.9,(c,u)=>{c.globalAlpha=1-u*u;c.font='800 .42px "Alegreya Sans",sans-serif';c.textAlign='center';c.lineWidth=.1;c.lineJoin='round';c.strokeStyle='#2b1236';x=Math.max(1,Math.min(W-1,x));c.strokeText(s,x,y-u*.7);c.fillStyle=b;c.fillText(s,x,y-u*.7)});
function dogadaji(){const T=TEME[G.kat];for(const e of G.ev){const x=e.x+.5,y=e.y+.5;switch(e.e){
 case'blok':sfx('blok');nov[ix(e.x,e.y)]=.01;iskre(x,y,7,T.blok[0],.9,0);break;
 case'razbij':sfx('razbij');iskre(x,y,12,T.blok[1]);if(e.it=='k')natpis(x,y,'Ključ!','#ffe07a');break;
 case'pukni':sfx('pukni');iskre(x,e.y+1,5,T.blok[0],.7);break;
 case'nista':sfx('nista');if(e.x>=0&&e.x<W&&e.y>=0&&e.y<H)dodaj(.25,c=>{c.globalAlpha=.8;put(c,[[x-.16,y-.16],[x+.16,y+.16]],null,'#fff',.08);put(c,[[x+.16,y-.16],[x-.16,y+.16]],null,'#fff',.08)});break;
 case'uzmi':sfx(e.k);iskre(x,y,e.k=='c'?6:12,BOJE[e.k],1,0);if(e.k=='h')natpis(x,y,'+20 s','#bff6ff');break;
 case'vrata':sfx('vrata');for(let i=0;i<3;i++)iskre(x,y,10,'#fff0b0',1.8,-.6);natpis(x,y-.4,'Otvoreno!','#fff0b0');break;
 case'kill':sfx('kill');iskre(e.x,e.y,16,'#fff');natpis(e.x,e.y,e.kako=='pad'?'Tres!':'Puf!','#fff');break;
 case'stit':sfx('stit');iskre(e.x,e.y-.4,18,'#9ff0ff',2,0);tres=.5;break;
 case'zaliha':st.zal={...G.zal};save();break;
 case'srce':sfx('srce');tres=.7;iskre(e.x,e.y-.4,12,'#ff7a90',1.6);natpis(e.x,e.y-1,e.uzrok=='vrijeme'?'Joj! Još 30 s':'Joj!','#ffb0be');break;
 case'smrt':izgubiZivot();sfx('smrt');tres=1;iskre(e.x,e.y-.4,14,'#ffb0a0');natpis(e.x,e.y-1,{vrijeme:'Vrijeme je isteklo',trn:'Trnje!',strijela:'Pogodak!'}[e.uzrok]||'Uhvaćen!','#ffd0c0');break;
 case'win':sfx('win');iskre(e.x,e.y-.4,24,'#ffe28a',2.4,-.5);break;
 case'doskok':iskre(e.x,e.y-.04,4,'#ffffff90',.6,-.2);break;
 case'pljas':iskre(e.x,e.y,6,e.moj?'#ffe07a':'#ff8a4a',.7,0);break;
 case'pad':sfx('pad');iskre(x,y,8,'#c98d52');break;
 case'sat':sfx('sat');natpis(G.p.x,G.p.y-1,'+30 s','#bff6ff');break;
 default:sfx(e.e)}}G.ev.length=0}

// ---------- upravljanje ----------
const TK={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowDown:'d',s:'d',ArrowUp:'j',w:'j',' ':'j',x:'c',j:'c',Enter:'c',c:'f',k:'f'};
const prsti=new Map();function smjer(){let l=0,r=0,d=0;for(const p of prsti.values()){l|=p.l;r|=p.r;d|=p.d}ul.l=!!(l||tip.l);ul.r=!!(r||tip.r);ul.d=!!(d||tip.d);oznaci()}
function oznaci(){const i=$('pad').children;[ul.l,ul.r,ul.d].forEach((v,k)=>i[k].classList.toggle('on',v))}
const tipka=e=>TK[e.key]||TK[e.key.toLowerCase()];
addEventListener('keydown',e=>{if(!G||$('dlg').open||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.closest?.('button')&&(e.key==' '||e.key=='Enter'))return;const k=tipka(e);if(k){e.preventDefault();if(e.repeat)return;nacin(true);if('lrd'.includes(k)){tip[k]=true;smjer()}else ul[k]=true}else if(e.repeat)return;else if(e.key=='Escape'||e.key.toLowerCase()=='p'){e.preventDefault();stanka()}else if(e.key.toLowerCase()=='r')$('izn').onclick()});
addEventListener('keyup',e=>{const k=tipka(e);if(k&&'lrd'.includes(k)){delete tip[k];smjer()}});
const pad=$('pad');function zona(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,d=y>.62,l=d?x<.25:x<.5,D=d?x>.75:x>=.5;prsti.set(e.pointerId,{l:l?1:0,r:D?1:0,d:d?1:0});smjer()}
pad.addEventListener('pointerdown',e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch{}zona(e)});pad.addEventListener('pointermove',e=>{if(prsti.has(e.pointerId))zona(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{prsti.delete(e.pointerId);smjer()});
for(const[id,k]of[['bs','j'],['bc','c'],['bf','f']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();if(b.disabled)return;ul[k]=true;b.classList.add('on')});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>b.classList.remove('on'));b.onclick=e=>{if(!e.detail)ul[k]=true}}
// dodir polja kraj junaka čara baš ondje
cv.addEventListener('pointerdown',e=>{if(!G||G.over||$('dlg').open)return;const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H),dx=x-Math.floor(G.p.x),dy=y-Math.floor(G.p.y-.41);if(dx&&Math.abs(dx)<=2&&dy>=0&&dy<=1)caraj(G,Math.sign(dx),dy==1)});
document.addEventListener('touchstart',e=>{if(G&&e.cancelable&&!e.target.closest('#hud button,dialog'))e.preventDefault()},{passive:false});for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>{if(G)e.preventDefault()},{passive:false});
addEventListener('blur',pusti);document.addEventListener('visibilitychange',()=>{if(document.hidden){pusti();stanka();ac?.suspend()}else if(st.snd&&ac)ac.resume().catch(()=>{})});

// ---------- petlja ----------
let hudT=0;
function petlja(now){requestAnimationFrame(petlja);const dt=Math.min(.05,(now-(lt||now))/1000);lt=now;t+=dt;if(!G){if(scrollY<500)naslov(calm?2:now/1000);return}
 const stoji=$('dlg').open;if(!stoji){if(!G.over){acc+=dt;while(acc>=DT&&!G.over){acc-=DT;korak(G,ul);ul.j=ul.c=ul.f=false}}
  if(G.ev.length)dogadaji();if(G.over){kr+=dt;ul.j=ul.c=ul.f=false;if(!gotovo&&kr>(G.over=='win'?.9:1.15)){gotovo=true;if(G.over=='win')pobjeda();else if(G.kraj)krajIgre();else kreni(sad,true)}}
  for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.T);for(const k in nov)if((nov[k]+=dt*7)>=1)delete nov[k];tres=Math.max(0,tres-dt*2.5)}
 if(bg)scena(cx,G,bg,{px,t,kat:G.kat,fx,nov,kr,cilj:true,tres:calm?0:tres});if((hudT+=dt)>.08){hudT=0;hud()}}
for(const c of document.querySelectorAll('#play canvas[data-c]'))slicica(c,c.dataset.c);
zvukGumb();izbornik();requestAnimationFrame(petlja);
