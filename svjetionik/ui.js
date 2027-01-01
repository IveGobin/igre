'use strict';
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d'),KEY='svjetionik';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const st=Object.assign({snd:true,dif:1,zv:[],rad:{},end:{},run:null,help:false},(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{}})()||{});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const oblik=(n,f)=>n%10==1&&n%100!=11?f[0]:n%10>1&&n%10<5&&(n%100<12||n%100>14)?f[1]:f[2];
const zvj=n=>'★'.repeat(n)+(n<3?`<s>${'★'.repeat(3-n)}</s>`:'');

// ---------- zvuk ----------
// iPhone: "playback" se čuje i u tihom načinu, a zaustavljen kontekst smije se pokrenuti samo iz dodira
let ac,nb,more;const sess=()=>{try{navigator.audioSession.type=st.snd?'playback':'auto'}catch{}};
function wake(){if(!st.snd)return;try{if(!ac){sess();ac=new(window.AudioContext||window.webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=ac.createBufferSource(),q=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain();more=ac.createGain();more.gain.value=.028;s.buffer=nb;s.loop=true;q.type='lowpass';q.frequency.value=420;l.frequency.value=.11;lg.gain.value=.016;l.connect(lg).connect(more.gain);s.connect(q).connect(more).connect(ac.destination);s.start();l.start()}if(ac.state!=='running')ac.resume()}catch{}}
for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
function osc(f,f2,t,d,v,type='triangle'){const n=ac.currentTime+t,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)}
function sum(t,d,v,f,f2){const n=ac.currentTime+t,s=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type='lowpass';q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(q).connect(a).connect(ac.destination);s.start(n,Math.random());s.stop(n+d)}
const ZV={harpun:()=>{sum(0,.07,.12,4000,900);osc(520,240,0,.07,.05)},top:()=>{sum(0,.3,.3,900,80);osc(120,45,0,.25,.22)},mreza:()=>sum(0,.18,.12,900,3000),zvono:()=>{for(const[f,v]of[[523,.09],[1318,.04],[784,.05]])osc(f,f*.995,0,1.1,v,'sine')},die:()=>{sum(0,.22,.13,500,1800);osc(300,80,0,.18,.07)},leak:()=>{osc(180,70,0,.5,.3,'sawtooth');sum(0,.5,.3,800,90)},build:()=>{osc(330,495,0,.09,.13);sum(0,.08,.12,2500,500)},val:()=>{osc(98,96,0,1.3,.2,'sawtooth');osc(147,145,.05,1.2,.09,'sawtooth')},clear:()=>{osc(523,523,0,.18,.12);osc(784,784,.13,.3,.12)},raketa:()=>sum(0,.7,.22,600,5000),bljesak:()=>{osc(900,2400,0,.18,.12,'sine');sum(0,.3,.2,6000,600)},grom:()=>sum(.15,1.7,.4,420,50),oluja:()=>{sum(0,.1,.4,7000,900);sum(.08,2,.5,500,45)},ink:()=>sum(0,.35,.2,1600,160),dive:()=>sum(0,.8,.25,1500,120),no:()=>osc(170,150,0,.12,.13),win:()=>[392,523,659,784].forEach((f,i)=>osc(f,f,i*.14,.45,.16)),lose:()=>[294,262,220,147].forEach((f,i)=>osc(f,f*.98,i*.24,.5,.18))};
const zadnji={};function sfx(k){if(!st.snd||!ac||ac.state!=='running'||!ZV[k])return;const n=performance.now();if(n-(zadnji[k]||0)<({harpun:70,die:60,top:90}[k]||40))return;zadnji[k]=n;ZV[k]()}
function zvukGumb(){for(const b of document.querySelectorAll('.snd')){b.setAttribute('aria-pressed',!st.snd);b.querySelector('.s1').style.display=st.snd?'':'none';b.querySelector('.s0').style.display=st.snd?'none':'';b.style.background='';b.setAttribute('aria-label',st.snd?'Isključi zvuk':'Uključi zvuk');b.removeAttribute('aria-pressed')}}
for(const b of document.querySelectorAll('.snd'))b.onclick=()=>{st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();zvukGumb()};

// ---------- izbornik ----------
const otvoreno=i=>i==0||st.zv[i-1]>0,ukupno=()=>st.zv.reduce((a,b)=>a+(b||0),0),potroseno=()=>Object.values(st.rad).reduce((a,l)=>a+l*(l+1)/2,0);
function izbornik(){const sad=RAZINE.findIndex((_,i)=>!st.zv[i]&&otvoreno(i)),r=st.run;
 $('start').textContent=r?`Nastavi: ${r.endless?'beskrajna noć':RAZINE[r.i].n}, val ${r.w+1}`:sad<0?'Igraj zadnju razinu':sad?`Dalje: ${RAZINE[sad].n}`:'Počni';
 $('start').onclick=()=>r?nastavi():kreni(sad<0?19:sad);
 const s=ukupno()-potroseno();$('rb').textContent=s?`Radionica (${s} ★)`:'Radionica';
 $('tez').innerHTML=TEZ.map((t,i)=>`<button data-i="${i}" aria-pressed="${i==st.dif}">${t.n}</button>`).join('');
 $('pog').innerHTML=POGLAVLJA.map((p,c)=>{const e=c*5,kraj=st.zv[19]>0;return`<section><h2>${p.n}</h2><p>${p.o}</p><ol>${RAZINE.slice(e,e+5).map((l,j)=>{const i=e+j,o=otvoreno(i);return`<li><button data-r="${i}" class="${st.zv[i]?'on':i==sad?'sad':''}" ${o?'':'disabled'}><i>${i+1}</i>${l.n}<span class="zv" aria-label="${st.zv[i]||0} od 3 zvjezdice">${o?zvj(st.zv[i]||0):''}</span></button></li>`}).join('')}</ol>${kraj?`<div class="row" style="margin-top:12px"><button data-e="${e+4}">Beskrajna noć</button><span>${st.end[c]?`Rekord: ${st.end[c]} ${oblik(st.end[c],['val','vala','valova'])}`:'Izdrži što više valova.'}</span></div>`:''}</section>`}).join('')}
$('tez').onclick=e=>{const b=e.target.closest('button');if(b){st.dif=+b.dataset.i;save();izbornik()}};
$('pog').onclick=e=>{const b=e.target.closest('button');if(!b)return;const go=()=>b.dataset.e?kreni(+b.dataset.e,true):kreni(+b.dataset.r);
 if(st.run)pitaj('Započeti novu razinu?','Spremljena igra koju si prekinuo će se izbrisati.',[['Započni novu',go,1],['Natrag']]);else go()};
$('rb').onclick=radionica;$('hb').onclick=()=>pomoc();
function dlg(html,btn,zatvori){const d=$('dlg'),f=$('df');f.innerHTML=html+btn.map(([t,,g],i)=>`<button value="${i}" class="${g?'go':''}">${t}</button>`).join('');d.onclose=()=>{const v=d.returnValue;d.returnValue='';if(v!==''&&btn[+v])btn[+v][1]?.();else zatvori?.()};if(!d.open){d.returnValue='';d.showModal()}d.scrollTop=0}
const pitaj=(h,p,b,z)=>dlg(`<h2>${h}</h2><p>${p}</p>`,b,z);
function pomoc(z){dlg(`<h2>Kako se igra</h2><ul><li>Noć je i tornjevi gađaju samo osvijetljene nemani. U mraku im vidiš samo oči.</li><li>Snop prati miša ili prst. Ciljaš li daleko, uzak je i dug, a ciljaš li blizu, širok je i kratak.</li><li>Odaberi oruđe, pa dodirni označeno mjesto na kopnu. Dodirni izgrađeno oruđe za nadogradnju ili prodaju.</li><li>Svjetiljke stalno svijetle, pa ti snop ostaje slobodan za druga mjesta.</li><li>Pauziraj kad god želiš i gradi u miru.</li><li>Izgubiš li najviše dva života, dobivaš tri zvjezdice. Troši ih u radionici.</li></ul><p>Tipkovnica: strelice okreću snop, razmaknica pauzira, 1 do 6 biraju oruđe, Q, W i E moći, Enter pušta val. Desni klik zadrži snop na mjestu dok ga ne ponoviš.</p>`,[['U redu',z,1]],z)}
function radionica(){const s=ukupno()-potroseno();
 dlg(`<h2>Radionica</h2><p>${s?`Imaš ${s} ${oblik(s,['slobodnu zvjezdicu','slobodne zvjezdice','slobodnih zvjezdica'])}.`:'Nemaš slobodnih zvjezdica. Osvajaš ih u razinama.'}</p><div>${Object.entries(RAD).map(([k,r])=>{const l=st.rad[k]||0;return`<div class="rad"><b>${r.n} <span aria-label="razina ${l} od 3">${'●'.repeat(l)}<s>${'●'.repeat(3-l)}</s></span></b><p>${r.txt}</p><button type="button" data-k="${k}" ${l>2||s<=l?'disabled':''}>${l>2?'Puno':`${l+1} ★`}</button></div>`}).join('')}</div>`,[['Gotovo',null,1],['Vrati sve zvjezdice',()=>{st.rad={};save();izbornik();radionica()}]]);
 for(const b of $('df').querySelectorAll('.rad button'))b.onclick=()=>{const k=b.dataset.k;st.rad[k]=(st.rad[k]||0)+1;save();izbornik();sfx('build');const y=$('dlg').scrollTop;radionica();$('dlg').scrollTop=y}}

// ---------- naslovna slika ----------
const hc=$('hc');function naslov(t){const w=hc.clientWidth,h=hc.clientHeight,dp=Math.min(2,devicePixelRatio||1);if(!w)return;if(hc.width!=Math.round(w*dp)||hc.height!=Math.round(h*dp)){hc.width=Math.round(w*dp);hc.height=Math.round(h*dp)}
 const q=hc.getContext('2d');q.setTransform(dp,0,0,dp,0,0);const hor=h*.6,X=w>760?w*.72:w*.76,Y=hor-h*.27,g=q.createLinearGradient(0,0,0,hor);g.addColorStop(0,'#070d20');g.addColorStop(1,'#1f3a63');q.fillStyle=g;q.fillRect(0,0,w,hor+1);
 for(let i=0;i<90;i++){q.globalAlpha=.25+.55*Math.abs(Math.sin(i*7.3+t*.5));disc(q,(i*137.5)%w,(i*61.7)%(hor*.85),i%9?.8:1.5,'#fff')}q.globalAlpha=1;
 const s=q.createLinearGradient(0,hor,0,h);s.addColorStop(0,'#16365a');s.addColorStop(1,'#0a1226');q.fillStyle=s;q.fillRect(0,hor,w,h-hor);
 const a=Math.PI-.2+Math.sin(t*.28)*.2,L=w*1.1;q.globalCompositeOperation='lighter';for(const[k,o]of[[.1,.13],[.055,.17]]){const g2=q.createRadialGradient(X,Y,4,X,Y,L);g2.addColorStop(0,`rgba(255,226,160,${o*3})`);g2.addColorStop(.4,`rgba(255,214,140,${o})`);g2.addColorStop(1,'rgba(255,214,140,0)');q.fillStyle=g2;q.beginPath();q.moveTo(X,Y);q.arc(X,Y,L,a-k,a+k);q.fill()}q.globalCompositeOperation='source-over';
 for(let i=0;i<70;i++){const y=hor+4+((i*37.7)%(h-hor)),z=(y-hor)/(h-hor),x=((i*173.3+t*(6+z*14))%(w+80))-40;q.globalAlpha=.1+.22*Math.abs(Math.sin(t+i));line(q,[[x,y],[x+10+z*34,y]],1+z*1.5,'#a9d3e6')}
 const oci=[[.12,.72,1],[.3,.82,1.5],[.47,.7,.9],[.93,.84,1.3],[.62,.9,1.2]];q.globalAlpha=1;oci.forEach(([x,y,k],i)=>{const X2=x*w+Math.sin(t*.4+i*2)*8,Y2=y*h+Math.sin(t*1.1+i)*2,b=Math.sin(t*.9+i*2.3)>-.95;for(const s of[-1,1])if(b)oval(q,X2+s*6*k,Y2,2.6*k,1.9*k,['#ffe066','#ff8a5a','#9ff0e0','#ff8ae0','#ffe066'][i],s*.3)});
 const u=h*.2;q.save();q.translate(X,Y);poly(q,[[-u*1.7,u*1.62],[-u*1.05,u*1.16],[-u*.5,u*.98],[u*.6,u*.95],[u*1.2,u*1.25],[u*2,u*1.62]],'#0d1a2e');oval(q,0,u*1.6,u*1.95,u*.13,'#0d1a2e');q.scale(u*1.05,u*1.05);svjetionik(q,0,t);q.restore();
 const m=q.createRadialGradient(X,Y,0,X,Y,h*.3);m.addColorStop(0,'rgba(255,236,180,.75)');m.addColorStop(.25,'rgba(255,214,140,.22)');m.addColorStop(1,'rgba(255,214,140,0)');q.fillStyle=m;q.fillRect(X-h*.3,Y-h*.3,h*.6,h*.6);
 const f=q.createLinearGradient(0,h*.82,0,h);f.addColorStop(0,'#0a122600');f.addColorStop(1,'#0a1226');q.fillStyle=f;q.fillRect(0,h*.8,w,h*.2)}

// ---------- igra ----------
let G=null,bg=null,pick=null,sel=null,hov=null,arm=null,paused=false,speed=1,fx=[],clock=0,acc=0,lt=0,px=0,dan=.6,poruka='',porukaT=0,pin=false,zadnjaInfo='',ulozi=0,keys={};
function pripremi(g){G=g;bg=teren(G.m);pick=sel=hov=arm=null;fx=[];acc=0;pin=false;paused=false;poruka='';porukaT=0;dan=.55;zadnjaInfo='';lt=0;
 $('menu').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';scrollTo(0,0);velicina();ducan();hud()}
function kreni(i,endless=false){const p=st.run;if(p?.endless){const c=Math.floor(p.i/5);st.end[c]=Math.max(st.end[c]||0,p.w)}st.run=null;save();pripremi(novaIgra(i,st.dif,st.rad,endless));zapamti();uvod()}
function nastavi(){pripremi(raspakiraj(st.run))}
function zapamti(){if(G&&!G.over&&mirno(G)){st.run=spakiraj(G);save()}}
function uKrug(){G=null;$('play').hidden=true;$('menu').hidden=false;document.body.style.overflow='';izbornik()}
function uvod(){const l=G.lv,i=G.i,k=[];if(G.endless){pitaj('Beskrajna noć','Sve nemani, sva oruđa i nijedno jutro. Svaki deseti val dolazi velika neman.',[['Kreni',null,1]]);return}
 for(const n of l.u||[])k.push([`o:${n}`,T[n].n,T[n].txt]);for(const n of[...(l.novi||[]),...(l.boss?[l.boss]:[])])k.push([`n:${n}`,F[n].n,F[n].txt]);for(const n of l.m||[])k.push([`m:${n}`,MOCI[n].n,`Nova moć. ${MOCI[n].txt}`]);
 dlg(`<h2>${l.n}</h2>${i==0?'<p>Miš ili prst usmjerava snop. Drži nemani na svjetlu dok ih harpuni gađaju, a svjetiljkom osvijetli mjesto koje ne stigneš pratiti.</p>':''}${k.map(([a,n,t])=>`<div class="nov"><canvas width="152" height="152" data-c="${a}"></canvas><div><b>${n}</b><p>${t}</p></div></div>`).join('')}${k.length||i==0?'':`<p>${G.m.paths.length>1?'Nemani dolaze s više strana. Strelice pokazuju odakle stiže sljedeći val.':'Prouči put prije prvog vala. Imaš vremena koliko želiš.'}</p>`}`,[['Kreni',null,1]]);
 for(const c of $('df').querySelectorAll('canvas'))slicica(c,c.dataset.c)}
function slicica(c,kod){const q=c.getContext('2d'),[a,n]=kod.split(':'),w=c.width;q.clearRect(0,0,w,w);q.save();q.translate(w/2,w/2);if(a=='o'){q.translate(0,w*.13);q.scale(w*.86,w*.86);orude(q,n,0,-.6,0)}else if(a=='n'){const s=w*.36/(F[n].r*1.25);q.translate(w*.07,0);q.scale(s,s);neman(q,n,.4)}
 else{q.scale(w/76,w/76);q.lineCap='round';if(n=='raketa'){line(q,[[-14,26],[4,-6]],3,'#ffb27a88');for(let i=0;i<10;i++){const b=i*TAU/10;line(q,[[6+Math.cos(b)*7,-10+Math.sin(b)*7],[6+Math.cos(b)*17,-10+Math.sin(b)*17]],3,i%2?'#ff7a5a':'#ffe0a0')}disc(q,6,-10,6,'#fff')}if(n=='bljesak'){poly(q,[[-26,0],[24,-22],[24,22]],'#ffe0a0');poly(q,[[-26,0],[24,-9],[24,9]],'#fff')}if(n=='oluja')poly(q,[[6,-28],[-14,4],[-2,4],[-8,28],[14,-6],[2,-6]],'#ffe9a0')}q.restore()}
function velicina(){if(!G)return;const r=$('wr').getBoundingClientRect(),w=Math.floor(Math.min(r.width,r.height*W/H)),dp=Math.min(2,devicePixelRatio||1);if(w<20)return;cv.style.width=w+'px';cv.style.height=Math.floor(w*H/W)+'px';px=Math.round(w*dp);cv.width=px;cv.height=Math.round(px*H/W)}
addEventListener('resize',()=>velicina());new ResizeObserver(()=>velicina()).observe($('wr'));

function ducan(){$('shop').innerHTML=TK.map((k,i)=>{const o=G.oru.includes(k);return`<button data-k="${k}" ${o?'':'disabled'} aria-label="${T[k].n}, ${o?`cijena ${T[k].cost[0]}`:'još nije otključano'}"><canvas width="112" height="112"></canvas><em>${T[k].n}</em>${o?T[k].cost[0]:'<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M6 10V8a6 6 0 0 1 12 0v2h1v11H5V10zm3 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</button>`}).join('');
 for(const b of $('shop').children)slicica(b.firstChild,'o:'+b.dataset.k);for(const b of document.querySelectorAll('#act .m')){const k=b.dataset.m;b.hidden=false;b.style.visibility=G.moci.includes(k)?'':'hidden';b.firstChild.textContent=MOCI[k].n}}
const reci=(s,t=2.6)=>{poruka=s;porukaT=t};
function odaberi(k){if(!G||!G.oru.includes(k))return;if(G.oil<T[k].cost[0]&&pick!=k){reci(`<span class="no">Za ${T[k].n.toLowerCase()} trebaš ${T[k].cost[0]} ulja.</span> ${T[k].txt}`,4);pick=null;sfx('no');hud();return}pick=pick==k?null:k;sel=arm=hov=null;poruka='';hud()}
$('shop').onclick=e=>{const b=e.target.closest('button');if(b)odaberi(b.dataset.k)};
function upotrijebi(k){if(!G||!G.moci.includes(k)||G.over)return;if(G.cd[k]>0){reci(`${MOCI[k].n} se još puni: ${Math.ceil(G.cd[k])} s.`);return}if(k=='raketa'){arm=arm?null:k;pick=sel=null;poruka='';hud();return}if(mirno(G)){reci('Sačuvaj to za val.');return}moc(G,k,G.m.sx,G.m.sy);dogadaji();hud()}
$('act').onclick=e=>{const b=e.target.closest('.m');if(b)upotrijebi(b.dataset.m)};
function pusti(){if(!G||!mozeVal(G))return;const b=pustiVal(G);pick=sel=null;st.run=st.run;if(paused)pauza();if(b)reci(`Val je pušten ranije: +${b} ulja.`);dogadaji();hud()}
$('val').onclick=pusti;
function pauza(){if(!G||G.over)return;paused=!paused;hud()}
$('pau').onclick=pauza;$('spd').onclick=()=>{speed=speed%3+1;hud()};
$('back').onclick=()=>{const p=paused;paused=true;const val=!mirno(G);pitaj('Izaći u izbornik?',val?'Nastavit ćeš od početka ovog vala.':'Igra je spremljena i možeš nastaviti kad god želiš.',[['Izađi',()=>{zapamti();uKrug()}],['Igraj dalje',()=>{paused=p;hud()},1]],()=>{paused=p;hud()})};

function pregled(){const g=valOf(G.i,G.w+1,G.endless),s={};for(const x of g)s[x.k]=(s[x.k]||0)+x.c;return Object.entries(s).map(([k,n])=>F[k].boss?`<b>${F[k].n}</b>`:`${n} ${oblik(n,F[k].f)}`).join(', ')}
function info(){if(porukaT>0)return poruka;if(arm)return MOCI.raketa.txt;
 if(sel){const t=sel,q=T[t.k],c=cijena(t),d=l=>[q.dmg?`${t.k=='zrcalo'?'šteta u sekundi':'šteta'} ${Math.round(steta(G,t.k,l))}${t.k=='zrcalo'&&l==2?' na dvije nemani':''}`:'',`domet ${domet(G,t.k,l).toFixed(1).replace('.',',')}`,q.slow?`usporava ${Math.round(q.slow[l]*100)} %`:t.k=='lampa'&&l==2?'usporava 15 %':''].filter(Boolean).join(', ');
  return`<div><b>${q.n}, razina ${t.l+1}</b>: ${d(t.l)}${c?`<br><span class="soft">Sljedeća: ${d(t.l+1)}</span>`:''}</div><div class="row">${c?`<button data-a="up" class="go" ${G.oil<c?'disabled':''}>Nadogradi ${c}</button>`:''}<button data-a="sell">Prodaj +${vrijedi(t)}</button>${q.dmg&&t.k!='zvono'?`<button data-a="m">Cilj: ${['prvi','najjači','najbliži'][t.m]}</button>`:''}</div>`}
 if(pick)return`<div><b>${T[pick].n}</b>. ${T[pick].txt}</div><div class="soft">Dodirni označeno mjesto na kopnu.</div>`;
 if(paused)return'<b>Pauza.</b> I sada možeš graditi, nadograđivati i prodavati.';
 if(mozeVal(G)&&mirno(G))return`<div><span class="soft">Sljedeći val:</span> ${pregled()}</div>`+(G.w==0&&G.i==0&&!G.tw.length?'<div class="soft">Najprije sagradi harpun uz put označen strelicama.</div>':'');
 const b=G.en.find(e=>F[e.k].boss);if(b)return`<div><b>${F[b.k].n}</b>. ${F[b.k].txt}</div>`;
 const n=G.en.length+G.q.length;return`<div>Preostalo: ${n} ${oblik(n,['neman','nemani','nemani'])}.${pin?' Snop je zaključan.':''}</div>`+(mozeVal(G)?`<div class="soft">Pustiš li idući val odmah, dobivaš 12 ulja.</div>`:'')}
$('info').onclick=e=>{const b=e.target.closest('button');if(!b||!sel)return;const a=b.dataset.a;if(a=='up'&&!nadogradi(G,sel))sfx('no');if(a=='sell'){prodaj(G,sel);sel=null}if(a=='m')sel.m=(sel.m+1)%3;dogadaji();zapamti();hud()};
const tx=(id,v)=>{const e=$(id);if(e.textContent!==String(v))e.textContent=v};
function hud(){if(!G)return;tx('hl',G.lives);tx('ho',Math.floor(G.oil));tx('hw',G.endless?`Val ${G.w}`:`Val ${G.w}/${G.N}`);tx('spd',speed+'×');$('pp').setAttribute('d',paused?'M8 5l11 7-11 7z':'M8 5v14M16 5v14');$('pau').setAttribute('aria-label',paused?'Nastavi':'Pauza');
 const s=info();if(s!==zadnjaInfo){zadnjaInfo=s;$('info').innerHTML=s}
 for(const b of $('shop').children){const k=b.dataset.k;b.setAttribute('aria-pressed',pick==k);b.style.opacity=G.oru.includes(k)&&G.oil<T[k].cost[0]?.5:''}
 for(const b of document.querySelectorAll('#act .m')){const k=b.dataset.m;b.style.setProperty('--c',G.cd[k]/MOCI[k].cd);b.setAttribute('aria-pressed',arm==k)}
 const v=$('val');v.disabled=!mozeVal(G);tx('val',G.w>=G.N?'Zadnji val':G.q.length?'Val stiže':`Pusti val ${G.w+1}`)}

// učinci
const dodaj=(T,x,y,d,gl)=>{if(fx.length<150)fx.push({t:0,T,x,y,d,gl})};
const slovo=(c,s,x,y,z,f)=>{c.font=`800 ${z}px "Alegreya Sans",sans-serif`;c.textAlign='center';c.lineWidth=z*.2;c.strokeStyle='#0a0e18d0';c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)};
function prskanje(x,y,n,col,v=1){const p=Array.from({length:calm?3:n},()=>[Math.random()*TAU,.3+Math.random()*.8]);dodaj(.55,x,y,(c,u)=>{for(const[a,k]of p){c.globalAlpha=1-u;disc(c,x+Math.cos(a)*k*u*v,y+Math.sin(a)*k*u*v-u*.2,.07*(1-u*.5),col)}c.globalAlpha=1})}
const munja=(x,y)=>{const p=[[x+(Math.random()-.5)*2,-.5]];while(p[p.length-1][1]<y-.6){const l=p[p.length-1];p.push([l[0]+(x-l[0])*.3+(Math.random()-.5)*.9,l[1]+.7])}p.push([x,y]);dodaj(.45,x,y,(c,u)=>{c.globalAlpha=1-u;c.lineJoin='round';line(c,p,.16,'#a9c8ff88');line(c,p,.06,'#fff');c.globalAlpha=1},3)};
function dogadaji(){for(const e of G.ev){const{x,y}=e;switch(e.e){
 case'fire':sfx(e.k);if(e.k=='zvono')dodaj(.6,x,y,(c,u)=>{c.globalAlpha=1-u;ring(c,x,y,e.r*u,.07,'#ffe0a0');ring(c,x,y,e.r*u*.7,.04,'#ffe0a0');c.globalAlpha=1});if(e.k=='top')dodaj(.16,x,y,()=>{},1.6);break;
 case'hit':if(e.k=='top'){dodaj(.4,x,y,(c,u)=>{c.globalAlpha=1-u;disc(c,x,y,e.r*(.35+u*.65),'#ff9a4a66');disc(c,x,y,e.r*.5*(1-u),'#fff0c0');c.globalAlpha=1},2.2);prskanje(x,y,7,'#cfeaf2')}else if(e.k=='mreza')dodaj(.4,x,y,(c,u)=>{c.globalAlpha=1-u;for(let i=0;i<4;i++){const a=i*Math.PI/4;line(c,[[x-Math.cos(a)*e.r,y-Math.sin(a)*e.r],[x+Math.cos(a)*e.r,y+Math.sin(a)*e.r]],.03,'#f2e6c4')}ring(c,x,y,e.r,.04,'#f2e6c4');ring(c,x,y,e.r*.55,.03,'#f2e6c4');c.globalAlpha=1});else prskanje(x,y,3,'#eaf6fa',.6);break;
 case'die':sfx('die');prskanje(x,y,F[e.k].boss?24:9,OKO[e.k]||'#e0b8ff',F[e.k].boss?3:1);if(e.pay>2)dodaj(.9,x,y,(c,u)=>{c.globalAlpha=1-u*u;slovo(c,'+'+e.pay,x,y-.2-u*.6,.42,'#ffd27a');c.globalAlpha=1});break;
 case'leak':sfx('leak');dodaj(1,x,y,(c,u)=>{c.globalAlpha=1-u;slovo(c,'−'+e.n,x,y-.3-u*.7,.6,'#ff8c70');c.globalAlpha=1});dodaj(.35,0,0,(c,u)=>{c.globalAlpha=.28*(1-u);c.fillStyle='#ff3a20';c.fillRect(0,0,W,H);c.globalAlpha=1});break;
 case'ink':sfx('ink');dodaj(.7,x,y,(c,u)=>{const k=Math.min(1,u*2);disc(c,x+(e.tx-x)*k,y+(e.ty-y)*k,.14+(u>.5?(u-.5)*.7:0),u>.5?'#1a0f2e99':'#1a0f2e')});break;
 case'strike':munja(x,y);break;
 case'bljesak':sfx('bljesak');{const a=G.bm.a,L=G.bm.L,h=half(G)*1.1;dodaj(.45,x,y,(c,u)=>{c.globalAlpha=.8*(1-u);c.fillStyle='#fff8dc';snopPut(c,G.m,G.m.sx,G.m.sy,a,h,L);c.fill();c.globalAlpha=1})}break;
 case'build':sfx('build');dodaj(.35,x,y,(c,u)=>{c.globalAlpha=1-u;ring(c,x,y,.4+u*.4,.06,'#ffe9b0');c.globalAlpha=1},1.6);break;
 case'clear':sfx('clear');zapamti();if(!G.endless||G.w)reci(`Val je odbijen: +${e.n} ulja.`,1.8);break;
 default:sfx(e.e)}}G.ev.length=0}
function kraj(){const w=G.over=='win',z=zvjezdice(G),i=G.i,e=G.endless,g=G;st.run=null;if(w){st.zv[i]=Math.max(st.zv[i]||0,z);for(let j=0;j<i;j++)st.zv[j]??=0}const c=Math.floor(i/5),val=g.w-1,rek=e&&val>(st.end[c]||0);if(rek)st.end[c]=val;save();sfx(w?'win':'lose');
 const izb=['Izbornik',uKrug],opet=()=>kreni(i,e);
 setTimeout(()=>{if(G!==g)return;if(e)pitaj(rek?'Novi rekord!':'Svjetlo se ugasilo',`Izdržano: ${val} ${oblik(val,['val','vala','valova'])}. Rekord je ${st.end[c]||0}.`,[['Pokušaj opet',opet,1],izb],uKrug);
 else if(w)dlg(`<h2>${i==19?'Svanulo je!':'More je mirno'}</h2><div class="velz" role="img" aria-label="${z} od 3 zvjezdice">${zvj(z)}</div><p>${i==19?'Mrak je poražen i svjetionik još sjaji. U izborniku te čeka beskrajna noć.':z==3?'Svjetionik je gotovo netaknut.':`Preostalo života: ${g.lives} od ${g.max}. Za tri zvjezdice izgubi najviše dva.`}</p>`,[...(i<19?[['Sljedeća razina',()=>kreni(i+1),1]]:[]),...(z<3?[['Ponovi razinu',opet]]:[]),['Radionica',()=>{uKrug();radionica()}],izb],uKrug);
 else pitaj('Svjetlo se ugasilo',`Nemani su stigle do svjetionika u ${g.w}. valu od ${g.N}.${ukupno()>potroseno()?' U radionici imaš slobodnih zvjezdica.':''}`,[['Pokušaj opet',opet,1],['Radionica',()=>{uKrug();radionica()}],izb],uKrug)},w?1100:700)}

// ---------- upravljanje ----------
const mjesto=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
const polje=(x,y,d=.85)=>{let b=null,m=d;for(const c of G.m.cells)if(slobodno(G,c)){const k=hy(c.x-x,c.y-y);if(k<m){m=k;b=c}}return b};
const orudeNa=(x,y)=>{let b=null,m=.62;for(const t of G.tw){const k=hy(t.x-x,t.y-y);if(k<m){m=k;b=t}}return b};
let prst=null;
function dodir(x,y,mis){if(G.over)return;if(arm){moc(G,arm,x,y);arm=null;dogadaji();hud();return}
 const t=orudeNa(x,y);if(t){sel=sel==t?null:t;pick=null;poruka='';porukaT=0;hud();return}
 if(pick){const c=polje(x,y);if(c){if(gradi(G,pick,c)){if(G.oil<T[pick].cost[0])pick=null;zapamti()}else{sfx('no');pick=null}hov=null;dogadaji();hud();return}pick=null}
 else if(!sel&&!mis&&polje(x,y,.4)&&mirno(G))reci('Najprije odaberi oruđe, pa mjesto na kopnu.');
 sel=null;if(!pin||!mis)ciljaj(G,x,y);hud()}
cv.addEventListener('pointerdown',e=>{if(!G)return;const[x,y]=mjesto(e);if(e.button==2){pin=!pin;if(!pin)ciljaj(G,x,y);hud();return}if(e.button||prst&&e.pointerId!=prst.id)return;try{cv.setPointerCapture(e.pointerId)}catch{}prst={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),vuce:false,mis:e.pointerType=='mouse'}});
cv.addEventListener('pointermove',e=>{if(!G)return;const[x,y]=mjesto(e),mis=e.pointerType=='mouse';if(prst&&prst.id==e.pointerId&&!prst.vuce&&(hy(e.clientX-prst.x,e.clientY-prst.y)>10||performance.now()-prst.t>260))prst.vuce=true;
 if(mis?!pin:prst?.vuce&&prst.id==e.pointerId){ciljaj(G,x,y);if(!mis)pin=false}if(pick)hov=mis?polje(x,y):null});
cv.addEventListener('pointerup',e=>{if(!G||!prst||prst.id!=e.pointerId)return;const p=prst;prst=null;const[x,y]=mjesto(e);if(!p.vuce||p.mis&&hy(e.clientX-p.x,e.clientY-p.y)<12)dodir(x,y,p.mis)});
cv.addEventListener('pointercancel',()=>prst=null);cv.addEventListener('pointerleave',()=>hov=null);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!G||$('dlg').open||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k.startsWith('Arrow')){keys[k]=true;e.preventDefault();return}
 if(e.repeat)return;if(k==' '){e.preventDefault();pauza()}else if(k>='1'&&k<='6')odaberi(TK[k-1]);else if('qwe'.includes(k.toLowerCase()))upotrijebi(Object.keys(MOCI)['qwe'.indexOf(k.toLowerCase())]);else if(k=='Escape'){pick=sel=arm=null;hud()}else if(k=='Enter'&&!e.target.closest('button,a'))pusti()});
addEventListener('keyup',e=>{keys[e.key]=false;if(e.key==' '&&G)e.preventDefault()});addEventListener('blur',()=>keys={});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G&&!mirno(G)&&!paused)pauza();ac?.suspend()}else if(st.snd&&ac)ac.resume().catch(()=>{})});
document.addEventListener('touchstart',e=>{if(G&&e.cancelable&&!e.target.closest('button,a,dialog,#side'))e.preventDefault()},{passive:false});for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});

// ---------- petlja ----------
let voda=null,vodaM=null;
function petlja(now){requestAnimationFrame(petlja);const dt=Math.min(.05,(now-(lt||now))/1000);lt=now;if(!G){if(scrollY<500)naslov(calm?1:now/1000);return}
 const stoji=paused||$('dlg').open||G.over;
 if(keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown){const m=G.m;let a=Math.atan2(G.bm.ty-m.sy,G.bm.tx-m.sx),d=cl(hy(G.bm.tx-m.sx,G.bm.ty-m.sy),1.6,9);a+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*2.4*dt;d=cl(d+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*6*dt,1.6,9);ciljaj(G,m.sx+Math.cos(a)*d,m.sy+Math.sin(a)*d)}
 if(!stoji){acc+=dt*speed;while(acc>=1/60&&!G.over){korak(G,1/60);acc-=1/60}clock+=dt;if(G.ev.length)dogadaji();if(G.over)kraj()}
 for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.T);if(porukaT>0)porukaT-=dt;
 const cd=mirno(G)?.52:.8;dan+=(cd-dan)*Math.min(1,dt*2.2);if(sel&&!G.tw.includes(sel))sel=null;
 if(vodaM!=G.m){vodaM=G.m;const s=new Map;voda=(x,y)=>{const k=(x*4|0)*100+(y*4|0);if(!s.has(k))s.set(k,vodaM.land(x,y)>-.12);return s.get(k)}}
 const ul=mirno(G)&&mozeVal(G)?(()=>{const g=valOf(G.i,G.w+1,G.endless);return g.some(x=>x.p<0)?G.m.paths.map((_,i)=>i):[...new Set(g.map(x=>x.p))]})():null;
 scena(cx,G,bg,{px,t:clock,dan,pick,sel,hov,fx,calm,voda,ulazi:ul,next:true});if((ulozi+=dt)>.1){ulozi=0;hud()}}
zvukGumb();izbornik();requestAnimationFrame(petlja);
