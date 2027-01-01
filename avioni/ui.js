/* Avioni: izbornik, hangar, upravljanje i petlja */
const $=i=>document.getElementById(i),cv=$('c');g=cv.getContext('2d',{alpha:false});
const broj=n=>floor(n).toLocaleString('hr'),nov=n=>'$'+broj(n);
const brIg=()=>store.ig2?2:1,avIg=i=>i?store.ship2:store.ship; /* broj igrača i avion pojedinog igrača */
let kosara={orz:[null,null],op:new Set},snim=null,bira=0,sel=min(LV.length,store.un)-1;
const ekran=m=>{document.body.className=m;for(const i of['menu','hangar'])$(i).hidden=m!==i;fit()};
function dioSlike(c,n,k=1){const i=SP[n];c.width=i.c.width;c.height=i.c.height;c.getContext('2d').drawImage(i.c,0,0);c.style.width=i.w*k+'px'}

/* ---------- izbornik ---------- */
function menu(){mode='menu';pauza=false;setSong(-1);boss=null;shake=0;save();show(null);pickLv(min(sel,store.un-1));ekran('menu')}
function pickLv(i){sel=i;L=LV[i];sagradi(L);opts()}
function opts(){$('lname').textContent=`Misija ${sel+1}: ${LV[sel].n}`;$('rek').textContent=store.hi?'Rekord '+broj(store.hi):'';
 if(!store.ig2)bira=0;$('igr').innerHTML=['Jedan igrač','Dva igrača'].map((n,i)=>`<button data-g="${i}" aria-pressed="${store.ig2===!!i}">${n}</button>`).join('');
 $('tko').hidden=!store.ig2;$('tko').innerHTML=[0,1].map(i=>`<button data-t="${i}" aria-pressed="${bira===i}">${i+1}. igrač: ${AVIONI[avIg(i)].n}</button>`).join('');
 $('tipke').textContent=store.ig2?'Prvi igrač: WASD za let, razmak za posebno oružje. Drugi: strelice i Enter. Top puca sam. P: pauza. F: cijeli zaslon. Rade i gamepadi.':'Strelice ili WASD: let. Razmak: top. X ili Shift: posebno oružje. P: pauza. F: cijeli zaslon. Energija se troši letom i pogocima, a puni je oznaka E.';
 $('ships').innerHTML=AVIONI.map((s,i)=>{const z=s.kljuc&&!store.kraj;return`<button data-s="${i}" aria-pressed="${avIg(bira)===i}" ${z?'disabled':''}><canvas></canvas><b>${s.n}</b><em>${s.tip}</em><span>${z?'Otključa se kad završiš sve misije.':s.op}</span></button>`}).join('');$('ships').querySelectorAll('canvas').forEach((c,i)=>dioSlike(c,'A'+i+'0'));
 $('dif').innerHTML=TEZ.map((d,i)=>`<button data-d="${i}" aria-pressed="${store.dif===i}">${d.n}</button>`).join('');
 $('lvs').innerHTML=LV.map((l,i)=>`<button data-l="${i}" aria-label="Misija ${i+1}" aria-pressed="${sel===i}" ${i<store.un?'':'disabled'}>${i+1}</button>`).join('')}
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.s)bira?store.ship2=+d.s:store.ship=+d.s;if(d.g){store.ig2=d.g==='1';bira=0}if(d.t)bira=+d.t;if(d.d)store.dif=+d.d;if(d.l)pickLv(+d.l);if(b.id==='cijeli'){cijeli();return}if(b.id==='play'){audio();begin(sel);return}if(b.id==='all')return;save();opts();$('menu').querySelector(d.s?`[data-s="${d.s}"]`:d.d?`[data-d="${d.d}"]`:d.g?`[data-g="${d.g}"]`:d.t?`[data-t="${d.t}"]`:`[data-l="${d.l}"]`)?.focus()});

/* izbor pozadinskog zvuka odmah se čuje; tko bira zvuk, želi ga i čuti pa gasi utišanje */
$('zv').innerHTML=Object.entries(ZVUKOVI).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('zv').value=store.zv;
$('zv').addEventListener('change',e=>{store.zv=e.target.value;store.mute=false;save();mt();audio();ugodi();setSong(-1)});

/* klizači glasnoće: isti par u izborniku i u pauzi */
for(const m of document.querySelectorAll('.glas'))m.innerHTML=[['vp','Pozadina'],['ve','Efekti']].map(([k,n])=>`<label>${n}<input type="range" min="0" max="100" step="5" data-v="${k}" aria-label="Glasnoća: ${n}"></label>`).join('');
const klizaci=()=>document.querySelectorAll('[data-v]').forEach(i=>i.value=Math.round(store[i.dataset.v]*100));klizaci();
document.addEventListener('input',e=>{const k=e.target.dataset?.v;if(!k)return;glasnoca(k,e.target.value/100);klizaci();mt()});
document.addEventListener('change',e=>{const k=e.target.dataset?.v;if(!k)return;save();if(k==='ve')sfx('boom')});

/* ---------- hangar ---------- */
function begin(i){loop=0;run={score:0,lives:TEZ[store.dif].l+(store.ig2?2:0),zar:0,novac:POCETAK+i*800,top:min(5,1+floor(i*.5)),pow:0,nextLife:50000};hangar(i)}
function hangar(i){li=i;L=LV[i];sagradi(L);mode='hangar';pauza=false;kosara={orz:[null,null],op:new Set};snim={...run,li:i,loop};setSong(-1);show(null);$('hn').textContent=`${i+1}. ${L.n}`;$('hb').textContent=L.bf;$('hm').textContent=L.meta;dioSlike($('hp'),'zap',2);roba();ekran('hangar');$('hangar').scrollTop=0;$('fly').focus({preventScroll:true})}
const cijena=()=>kosara.orz.reduce((s,k)=>s+(k?ORUZJE[k].c:0),0)+[...kosara.op].reduce((s,k)=>s+OPREMA[k].c,0);
function roba(){const ost=run.novac-cijena(),red=(o,at,on,ne)=>`<button ${at} aria-pressed="${on}" ${ne?'disabled':''}><b>${o.ime}</b><i>${nov(o.c)}</i><span>${o.op}${o.n?` <u>${o.n} kom.</u>`:''}</span></button>`;
 for(const q of[0,1]){$('sek'+q).hidden=q>=brIg();if(q<brIg()){const im=AVIONI[avIg(q)],z=kosara.orz[q];$('oh'+q).textContent=store.ig2?`${q+1}. igrač, ${im.n}: oružje`:'Oružje, jedno po letu';$('oruz'+q).innerHTML=im.orz.map(k=>red(ORUZJE[k],`data-o="${k}" data-q="${q}"`,z===k,z!==k&&ORUZJE[k].c>ost+(z?ORUZJE[z].c:0))).join('')}}
 $('opr').innerHTML=Object.keys(OPREMA).map(k=>{const on=kosara.op.has(k);return red(OPREMA[k],`data-p="${k}"`,on,!on&&OPREMA[k].c>ost||k==='top'&&run.top>5||k==='streljivo'&&!kosara.orz.some(Boolean))}).join('');
 /* trajno se plaća samo novcem zarađenim u letu, da se početni novac ne može skupljati novim kampanjama */
 $('trj').innerHTML=Object.entries(TRAJNO).map(([k,o])=>{const l=nad(k),c=o.c[l];return`<button data-j="${k}" ${c===undefined||c>min(ost,run.zar)?'disabled':''}><b>${o.ime} <s>${'●'.repeat(l)+'○'.repeat(3-l)}</s></b><i>${c===undefined?'Gotovo':nov(c)}</i><span>${o.op}</span></button>`}).join('');
 $('tzar').textContent=run.zar?`Na raspolaganju ${nov(min(ost,run.zar))} zarađenih u letu. Kupnja vrijedi odmah i zauvijek.`:'Kupuje se samo novcem zarađenim u letu, dakle nakon prve misije.';
 $('hnov').textContent=nov(ost);$('hst').textContent=`${store.ig2?AVIONI[store.ship].n+' i '+AVIONI[store.ship2].n:AVIONI[store.ship].n}, top ${run.top}, ${run.lives} ${run.lives===1?'avion':'aviona'}`}
$('hangar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const{o,p,q,j}=b.dataset;if(b.id==='fly'){audio();uzlet();return}if(b.id==='odust'){menu();return}
 if(o){kosara.orz[q]=kosara.orz[q]===o?null:o;if(!kosara.orz.some(Boolean))kosara.op.delete('streljivo')}if(p)kosara.op.has(p)?kosara.op.delete(p):kosara.op.add(p);
 if(j){const c=TRAJNO[j].c[nad(j)];for(const r of[run,snim]){r.novac-=c;r.zar-=c}store.nad[j]=nad(j)+1;save();sfx('pow')}else sfx('cap');roba();$('hangar').querySelector(o?`[data-o="${o}"][data-q="${q}"]`:p?`[data-p="${p}"]`:`[data-j="${j}"]:not(:disabled)`)?.focus()});
function uzlet(){const kos=cijena();run.novac-=kos;run.zar=min(run.zar,run.novac);const k=kosara;lt=cam=evi=bossOn=clearT=shake=flash=0;boss=radio=null;foes=[];shots=[];eb=[];items=[];fx=[];txt=[];beams=[];vatre=[];odg=[];groups={};stat={ub:0,uk:0,zar:0};
 if(k.op.has('top'))run.top=min(6,run.top+1);run.lives=max(run.lives,brIg());
 IG=Array.from({length:brIg()},(_,i)=>{const p=novi(),z=k.orz[i];p.ig=i;p.ship=avIg(i);if(brIg()>1)p.y=i?165:85;if(k.op.has('spremnik'))p.mgor=p.gor=Math.round(p.mgor*1.33);if(k.op.has('stit'))p.stit=3;if(z){p.orz=z;p.mstr=ORUZJE[z].n;p.str=k.op.has('streljivo')?Math.round(p.mstr*1.5):p.mstr}return p});P=IG[0];
 for(const q in K)K[q]=0;K.dr=1;polet=1;song=null;mode='play';store.li=li;ekran('play')}

/* ---------- krajevi ---------- */
function levelDone(){mode='dlg';const post=stat.uk?min(100,Math.round(stat.ub/stat.uk*100)):0,gor=Math.round(max(...IG.map(p=>p.dead?0:p.gor/p.mgor))*100),n=post*6+gor*6;run.novac+=n;run.zar+=stat.zar+n;const zam=run.lives<TEZ[store.dif].l+(store.ig2?2:0),nl=li===LV.length-1&&!store.kraj;if(li===LV.length-1)store.kraj=true;if(zam)run.lives++;run.score+=n*5;store.hi=max(store.hi,run.score);save();
 const op=`Uništeno meta: ${post} %\nPreostala energija: ${gor} %\nPremija: ${nov(n)}\nZarada u letu: ${nov(stat.zar)}${zam&&li<LV.length-1?'\nNa palubi te čeka zamjenski avion.':''}`;
 if(li===LV.length-1)show('Crni val je slomljen',`${op}\nBodovi: ${broj(run.score)}\n\nMore je opet mirno, a na Palagruži večeras gori samo roštilj. Ako ti je premalo, isto more čeka i brže protivnike.${nl?'\n\nOtključan je novi avion: dvokrilac Lebić. Nađi ga u izborniku.':''}`,'Idući krug',()=>{loop++;hangar(0)},'Izbornik',menu);
 else show('Misija uspjela',op,'U hangar',()=>hangar(li+1),'Izbornik',menu)}
function gotovo(){mode='dlg';song=null;store.hi=max(store.hi,run.score);save();show('Nema više aviona',`Bodovi: ${broj(run.score)}\nRekord: ${broj(store.hi)}\n\nNastavak vraća na početak ove misije, s ${nov(1000)} više, ali bez bodova.`,'Nastavi',()=>{loop=snim.loop;run={...snim,score:0,nextLife:50000,lives:TEZ[store.dif].l+(store.ig2?2:0),novac:snim.novac+1000};hangar(snim.li)},'Izbornik',menu)}
function pause(){if(mode!=='play')return;pauza=!pauza;if(pauza)show('Pauza',`${store.ig2?'1. igrač: WASD i razmak za oružje. 2. igrač: strelice i Enter.':'Strelice: let. Razmak: top. X: posebno oružje.'}\nEnergija se troši letom i pogocima, a puni je oznaka E.\nP jača top, S je streljivo, $ je novac.\nRakete možeš srušiti, metke ne.\nOkrugle oznake daju štit, dodatne rakete ili pratioca.`,'Nastavi',pause,'Izbornik',menu);else{show(null);zadnje=0}for(const k in K)K[k]=0}
let a1,a2,shown=0;function show(t,p,b1,f1,b2,f2){shown=performance.now();$('dlg').hidden=!t;$('dg').hidden=!pauza;if(!t){document.activeElement?.blur?.();return}$('dt').textContent=t;$('dp').textContent=p;$('d1').textContent=b1;$('d2').textContent=b2;a1=f1;a2=f2;$('d1').focus()}
/* držana tipka za paljbu ne smije pritisnuti gumb u prozoru */
$('d1').onclick=e=>{if(e.detail||performance.now()-shown>500)a1()};$('d2').onclick=e=>{if(e.detail||performance.now()-shown>500)a2()};

/* ---------- cijeli zaslon ---------- */
function cijeli(){const d=document;d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.().catch(()=>{})}
document.addEventListener('fullscreenchange',()=>{const u=!!document.fullscreenElement;for(const i of['bf','cijeli'])$(i).textContent=u?'Izađi iz cijelog zaslona':'Cijeli zaslon';if(!u&&mode==='play'&&!pauza)pause()});
$('bf').onclick=e=>{cijeli();e.currentTarget.blur()};

/* ---------- upravljanje ---------- */
$('bp').onclick=pause;const mt=()=>{$('bm').textContent=store.mute?'Bez zvuka':'Zvuk'};mt();
$('bm').onclick=e=>{store.mute=!store.mute;save();mt();audio();if(ac)store.mute?ac.suspend():ac.resume();e.currentTarget.blur()};
addEventListener('keydown',e=>{if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault();if(e.ctrlKey||e.metaKey||e.altKey)return;if(mode==='play'&&!pauza){if(/^(Arrow|Space|Enter|NumpadEnter)/.test(e.code))e.preventDefault();if(!e.repeat)K[e.code]=1}
 if(!e.repeat&&(e.code==='KeyP'||e.code==='Escape')&&mode==='play')pause();if(e.code==='KeyF'&&!e.repeat)cijeli();if(e.code==='KeyM'&&!e.repeat&&mode==='play')$('bm').click()});
addEventListener('keyup',e=>{K[e.code]=0});
/* pokazivač nestane kad miš miruje tijekom leta */
let mis=0;addEventListener('mousemove',()=>{document.body.classList.remove('mir');clearTimeout(mis);mis=setTimeout(()=>document.body.classList.add('mir'),1500)});
const auto=()=>{if(mode==='play'&&!pauza)pause()};addEventListener('blur',auto);document.addEventListener('visibilitychange',()=>{if(document.hidden)auto()});

/* ---------- veličina i petlja: crta se izravno u razlučivosti zaslona ---------- */
let miran=0; /* u pauzi i iza prozora slika stoji, pa se crta samo jednom */
function fit(){miran=0;const m=mode!=='play'&&mode!=='dlg',aw=innerWidth,ah=innerHeight,om=aw/ah;const nw=m?640:Math.round(clamp(H*om,480,600)/2)*2;
 W=nw;const s=m?max(aw/W,ah/H):min(aw/W,ah/H),st=$('stage');st.style.width=W*s+'px';st.style.height=H*s+'px';
 const h=Math.round(clamp(H*s*(devicePixelRatio||1),270,1440)),w=Math.round(h*W/H);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
addEventListener('resize',fit);
function draw(){const q=cv.height/H;g.setTransform(q,0,0,q,0,0);if(shake>.5&&!calm&&!pauza)g.translate(rnd(-shake,shake)*.4,rnd(-shake,shake)*.3);
 if(mode==='menu'||mode==='hangar')crtajNaslovnicu();else if(polet)crtajPolet();else crtajIgru()}
let zadnje=0,zbir=0,padS=false;
/* Start na gamepadu otvara i zatvara pauzu */
function padPauza(){const s=[...navigator.getGamepads?.()||[]].some(p=>p?.buttons[9]?.pressed);if(s&&!padS&&mode==='play')pause();padS=s}
function frame(t){requestAnimationFrame(frame);if(window.avioni.manual)return;const d=zadnje?min(60,t-zadnje):16;zadnje=t;padPauza();if(!pauza&&mode!=='dlg'){zbir+=d;let n=0;/* kraj misije usred sličice ne smije se obraditi dvaput */while(zbir>=16.6&&n++<4&&!pauza&&mode!=='dlg'){tick();zbir-=16.667}if(zbir>50)zbir=0}
 if(pauza||mode==='dlg'){if(miran)return;miran=1}else miran=0;draw()}
/* mala ručka za konzolu i automatsko isprobavanje */
window.avioni={manual:0,begin,hangar,uzlet,tick,draw,K,skoci(s){polet=0;lt=s*60;cam=lt*L.sp;evi=L.list.findIndex(e=>e[0]>s);if(evi<0)evi=L.list.length}};
menu();requestAnimationFrame(frame);
