{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length;i-->1;){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const LS={get(k){try{return JSON.parse(localStorage.getItem('okrsaj-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('okrsaj-'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('okrsaj-'+k)}catch{}}};

// Redoslijed područja odgovara prvom broju u svakom retku datoteke pitanja.js
const CAT=[
['Sport','#f59a3c','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.500 5.500c4 4 4 9 0 13M18.500 5.500c-4 4-4 9 0 13"/>'],
['Povijest','#c08259','<path d="M4 21h16M5 18h14M7 18V8M12 18V8M17 18V8M4 8h16L12 3z"/>'],
['Zemljopis','#4c9be8','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/>'],
['Priroda','#5cb963','<path d="M4 20C4 9 10 4 20 4c0 11-5 16-13 14M4 20c3-6 6-9 11-11"/>'],
['Glazba','#a77be8','<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'],
['Opće znanje','#f0d043','<path d="M8 8.500C8 2.500 17 3 16.500 8.500c-.3 3.500-4.500 3-4.500 7M12 20v.5"/>'],
['Umjetnost','#ef7fb3','<path d="M12 3a9 9 0 1 0 0 18c3 0 1-3 2.500-4.500S21 16 21 11c0-5-4-8-9-8z"/><path d="M7.500 11v.1M11 7v.1M16 9v.1"/>'],
['Znanost','#3cc4c6','<path d="M9 3h6M10 3v6L4 19c-.6 1.200.3 2 1.300 2h13.400c1 0 1.900-.8 1.300-2L14 9V3M7 15h10"/>'],
['Bilo koje','#f4eeee','<path d="M12 3l2.700 6 6.300.6-4.800 4.300 1.500 6.400L12 17l-5.700 3.300 1.500-6.400L3 9.600 9.300 9z"/>']];
const ico=c=>`<svg viewBox="0 0 24 24" fill="none" stroke="#2a0a18" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CAT[c][2]}</svg>`;
const COL=[['#d02233','#8a1020'],['#2458c9','#143680'],['#16803f','#0b4f26'],['#3a3440','#17131a']],BOJA=['Crveni','Plavi','Zeleni','Crni'];
const CIN=['','Kmet','Vojnik','Vitez'];
const AI=[null,['Računalo, lako',.45],['Računalo, srednje',.62],['Računalo, teško',.8]];

// ---- crteži figura ----
const face='<circle cx="32" cy="25" r="9" fill="#f6c9a0"/><path d="M32 16a9 9 0 0 1 0 18z" fill="#dfa377"/>';
const SP=[null,
p=>`<path d="M49 12v44" stroke="#7a4a22" stroke-width="3.500"/><path d="M44 10v7q0 4 5 4t5-4v-7M49 8v12" fill="none" stroke="#6d7680" stroke-width="2.600"/>
<path d="M16 56q0-22 16-22t16 22z" fill="${p[0]}"/><path d="M32 34q16 0 16 22H32z" fill="${p[1]}"/><path d="M17 47h30v4H16z" fill="#f1d08a"/>${face}
<ellipse cx="32" cy="19" rx="17" ry="4.500" fill="#e2b04a"/><path d="M22 18q1-11 10-11t10 11z" fill="#f3cd6d"/><path d="M22.500 15h19l.5 3h-20z" fill="${p[0]}"/>`,
p=>`<path d="M50 6v50" stroke="#7a4a22" stroke-width="3"/><path d="M50 2l5 10h-10z" fill="#b9c1c9"/>
<path d="M17 57q0-23 15-23t15 23z" fill="#a9b2bb"/><path d="M32 34q15 0 15 23H32z" fill="#7d8791"/>${face}
<path d="M21 25q0-15 11-15t11 15h-4v-3H25v3z" fill="#c5ccd3"/><path d="M32 10q11 0 11 15h-4v-3h-7z" fill="#929ca6"/><path d="M30.500 14h3v14h-3z" fill="#c5ccd3"/>
<path d="M11 35q10-1 13-4 3 3 13 4 0 17-13 23-13-6-13-23z" fill="#fff"/><path d="M13.500 37q8-1 10.500-3.500Q26.500 36 34.500 37q0 14-10.500 18.500Q13.500 51 13.500 37z" fill="${p[0]}"/><path d="M24 33.500Q26.500 36 34.500 37q0 14-10.500 18.500z" fill="${p[1]}"/>`,
p=>`<path d="M14 58q-1-14 7-22l-3-12q8-3 12 1l3-6 4 7q10 5 14 16l3 7q-2 6-8 4l-8-5q-3 4 2 10z" fill="#f3ece6"/><path d="M37 26q10 5 14 16l3 7q-2 6-8 4l-8-5q-3 4 2 10H27q-1-14 6-20z" fill="#d5c8c1"/>
<path d="M14 58q-1-14 7-22l-2-8q6 1 10-1-6 12-5 31z" fill="${p[1]}"/><circle cx="41" cy="35" r="2.200" fill="#2a0a18"/><path d="M28 43l22 5M37 30l-3 15" stroke="${p[0]}" stroke-width="3" fill="none"/>
<path d="M12 27q0-15 11-15t11 13q-4 6-11 6T12 27z" fill="#c5ccd3"/><path d="M23 12q11 0 11 13-4 6-11 6z" fill="#929ca6"/><path d="M17 21h17v3.500H17z" fill="#2a0a18"/><path d="M22 13Q15 1 4 7q7 1 7 7t11 1z" fill="${p[0]}"/><path d="M22 13Q17 6 8 8q8 2 8 7z" fill="${p[1]}"/>
<path d="M13 58h31v-4H13z" fill="${p[0]}"/>`];
const unit=(k,r,pts,need)=>{const p=COL[k];let b='';if(r<3&&need)for(let i=0;i<need;i++){const w=36/need;b+=`<rect x="${14+i*w}" y="58" width="${w-1.500}" height="5" rx="1" fill="${i<pts?'#ffd23e':'#0007'}"/>`}
return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="30" fill="#0005"/><circle cx="32" cy="32" r="30" fill="${p[0]}"/><circle cx="32" cy="32" r="25.500" fill="#fff6ef"/><g>${SP[r](p)}</g>${b}</svg>`};
const flag=(k,lost)=>{const p=COL[k];return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 62V34h7v5h7v-5h7v5h7v-5h7v5h2v-5h7v28z" fill="#eee7e4"/><path d="M36 62V39h2v-5h7v5h2v-5h7v28z" fill="#bdb1b0"/><path d="M26 62V52q6-8 12 0v10z" fill="#33071a"/>${lost?'':`<path d="M31 36V2" stroke="#33071a" stroke-width="3"/><path d="M32 3q9-3 14 2t14 1l-3 9 3 9q-8 3-14-1t-14 1z" fill="#fff"/><path d="M32 5q8-3 13 2t12 1l-2 7 2 7q-6 2-12-1t-13 1z" fill="${p[0]}"/>`}</svg>`};

// ---- naslovna slika ----
{let s='<path d="M0 0h900v380H0z" fill="#f08a62"/><circle cx="640" cy="150" r="88" fill="#ffd9a8"/><path d="M0 215q130-70 260-25t250-20 390 20v190H0z" fill="#c9506a"/><path d="M0 262q200-50 420-14t480-20v152H0z" fill="#8f2a4e"/>';
s+='<g transform="translate(560 74) scale(3.100)">'+flag(1).replace(/<\/?svg[^>]*>/g,'')+'</g><path d="M0 298h900v82H0z" fill="#4b4348"/>';
for(let r=0;r<2;r++)for(let i=-1;i<13;i++){const y=300+r*36,h=r?46:32,a=450+(i-6)*(78+r*14),b=a+74+r*14,x=(i-6)*9;s+=`<path d="M${a} ${y}h${74+r*14}l${x+10} ${h}h-${88+r*14}z" fill="${CAT[(i+9+r*4)%9][1]}"/>`}
[[1,0,118,150,3],[2,0,252,118,3.500],[3,0,392,82,4.200]].forEach(([r,k,x,y,z])=>{s+=`<ellipse cx="${x+32*z}" cy="${y+58*z}" rx="${24*z}" ry="${4*z}" fill="#0005"/><g transform="translate(${x} ${y}) scale(${z})">${SP[r](COL[k])}</g>`});
$('scene').innerHTML=s}

// ---- stanje ----
let Q=[],by=[],G=null,busy=false,gen=0,snd=LS.get('zvuk')!==false,used=new Set(LS.get('vidjena')||[]);
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const save=()=>{if(G&&!G.kraj)LS.set('partija',G);else LS.del('partija')};
/* iPhone: "playback" is heard in silent mode too; a paused or interrupted context may only be resumed from a tap */
let ac;const wake=()=>{if(!snd)return;try{if(!ac){try{navigator.audioSession.type=snd?'playback':'auto'}catch{}ac=new(window.AudioContext||window.webkitAudioContext)()}if(ac.state!='running')ac.resume()}catch{}};
for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
const tone=(...f)=>{if(!snd)return;try{wake();f.forEach((x,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type='triangle';o.frequency.value=x;g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22)})}catch{}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const setup=LS.get('igraci')||[['Igrač 1','0'],['Računalo','2'],['','x'],['','x']];
$('pls').innerHTML=COL.map((c,i)=>`<div class="pl">${unit(i,i==0?3:i==1?2:1)}<input id="n${i}" maxlength="14" aria-label="Ime, ${BOJA[i]}" placeholder="${BOJA[i]}" value="${esc(setup[i][0])}"><select id="v${i}" aria-label="Vrsta igrača, ${BOJA[i]}"><option value="0">Čovjek</option><option value="1">Računalo, lako</option><option value="2">Računalo, srednje</option><option value="3">Računalo, teško</option><option value="x">Ne igra</option></select></div>`).join('');
setup.forEach((s,i)=>$('v'+i).value=s[1]);
const ops=LS.get('opcije');if(ops)for(const k in ops)if($(k))$(k).value=ops[k];
$('key').innerHTML=CAT.map((c,i)=>`<span><i style="background:${c[1]}">${ico(i)}</i>${c[0]}</span>`).join('');
$('rk').innerHTML=[1,2,3].map(r=>`<div>${unit(0,r)}<br><b>${CIN[r]}</b><br>${['','1 korak','2 koraka','3 koraka'][r]}</div>`).join('');

const need=()=>G.tempo=='b'?3:5;
function novi(){
 const pl=[];for(let i=0;i<4;i++){const v=$('v'+i).value;if(v!='x')pl.push({k:i,ime:$('n'+i).value.trim()||BOJA[i],ai:+v,ziv:true,j50:2,jn:2,t:0,u:0,kat:{}})}
 if(pl.length<2){$('info').textContent='Za igru trebaju barem dva igrača. Uključi još jednoga.';return}
 LS.set('igraci',[0,1,2,3].map(i=>[$('n'+i).value,$('v'+i).value]));
 const o={};['o-size','o-tempo','o-tez','o-time'].forEach(k=>o[k]=$(k).value);LS.set('opcije',o);
 const n=+o['o-size'],K=pl.length==2?[[n-1,0],[0,n-1]]:[[n-1,0],[0,n-1],[0,0],[n-1,n-1]];
 // ravnomjerna raspodjela područja, bez istih susjeda kad je moguće
 const board=[];let bag=[];
 for(let i=0;i<n*n;i++){if(bag.length<9)bag=bag.concat(shuf([0,1,2,3,4,5,6,7,8]));let j=bag.findIndex(c=>c!=board[i-n]&&(i%n==0||c!=board[i-1]));if(j<0)j=0;board.push(bag.splice(j,1)[0])}
 const units=[];pl.forEach((p,i)=>{p.f=K[i];const[r,c]=p.f,a=r?-1:1,b=c?-1:1;
  (n==6?[[1,1],[0,1],[1,0]]:[[1,1],[0,1],[1,0],[0,2],[2,0]]).forEach(([x,y])=>units.push({id:units.length,p:i,r:r+a*x,c:c+b*y,cin:1,b:0,mp:0}))});
 G={v:1,n,tempo:o['o-tempo'],tez:+o['o-tez'],time:+o['o-time'],pl,board,units,turn:-1,act:null,log:[],kolo:0,kraj:false};
 otvori();sljedeci()}
function otvori(){gen++;busy=false;sel=null;$('start').hidden=true;$('game').hidden=false;scrollTo(0,0);
 $('board').style.setProperty('--n',G.n);$('chips').style.setProperty('--np',G.pl.length);
 $('board').innerHTML=G.board.map((c,i)=>`<button class="t" data-i="${i}" style="background:${CAT[c][1]}">${ico(c)}</button>`).join('')+G.pl.map((p,i)=>`<div class="f" id="f${i}"></div>`).join('')+G.units.map(u=>`<div class="u" id="u${u.id}"></div>`).join('');crtaj()}

let sel=null;
const at=(r,c)=>G.units.find(u=>u.r==r&&u.c==c),fl=(r,c)=>G.pl.findIndex(p=>p.ziv&&p.f[0]==r&&p.f[1]==c);
const can=u=>u.p==G.turn&&u.mp>0&&(G.tempo=='k'||G.act==null||G.act==u.id)&&cilj(u).length>0;
function cilj(u){const o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const r=u.r+a,c=u.c+b;if(!a&&!b||r<0||c<0||r>=G.n||c>=G.n)continue;const x=at(r,c),f=fl(r,c);if(x&&x.p==u.p||f==u.p)continue;o.push({r,c,tko:x,f})}return o}
const say=(t,l=1)=>{$('mt').textContent=t;if(l){G.log.unshift(t);G.log.length=Math.min(G.log.length,5);$('log').innerHTML=G.log.slice(1).map(x=>`<li>${esc(x)}</li>`).join('')}};
function crtaj(){
 const P=G.pl[G.turn]||G.pl[0],lj=G.turn>=0&&!P.ai&&!busy&&!G.kraj;
 $('chips').innerHTML=G.pl.map((p,i)=>`<div class="chip ${i==G.turn?'on':''} ${p.ziv?'':'out'}"><b><i style="background:${COL[p.k][0]}"></i>${esc(p.ime)}</b><small>${G.units.filter(u=>u.p==i).length} fig. · ${p.t}/${p.u}</small></div>`).join('');
 G.pl.forEach((p,i)=>{const e=$('f'+i);e.innerHTML=flag(p.k,!p.ziv);e.style.transform=`translate(${p.f[1]*100}%,${p.f[0]*100}%)`;e.style.opacity=p.ziv?1:.35});
 document.querySelectorAll('.u').forEach(e=>{const u=G.units.find(x=>'u'+x.id==e.id);if(!u){e.style.opacity=0;return}
  const kl=u.cin+'-'+u.b;if(e.dataset.k!=kl){e.innerHTML=unit(G.pl[u.p].k,u.cin,u.b,need());e.dataset.k=kl}
  e.style.transform=`translate(${u.c*100}%,${u.r*100}%)`;e.className='u'+(lj&&can(u)&&sel!=u.id?' can':'')+(sel==u.id?' sel':'')});
 const s=sel!=null&&G.units.find(u=>u.id==sel),g=s?cilj(s):[];
 document.querySelectorAll('.t').forEach((t,i)=>{const r=Math.floor(i/G.n),c=i%G.n,x=g.find(z=>z.r==r&&z.c==c),u=at(r,c),f=fl(r,c);
  t.className='t'+(x&&lj?(x.tko||x.f>=0?' go hit':' go'):'');
  t.setAttribute('aria-label',`${CAT[G.board[i]][0]}, red ${r+1}, stupac ${c+1}`+(u?`, ${CIN[u.cin]}, ${G.pl[u.p].ime}`:'')+(f>=0?`, zastava, ${G.pl[f].ime}`:''))});
 $('b-end').hidden=!lj}

// ---- pitanja ----
function uzmi(cat){
 const c=cat==8?rnd(8):cat,sve=by[c];let P=sve;
 if(G.tez==1)P=sve.filter(q=>q[1]==1);if(G.tez==2)P=sve.filter(q=>q[1]>1);
 let s=P.filter(q=>!used.has(q.h));if(!s.length){P.forEach(q=>used.delete(q.h));s=P}
 const q=s[rnd(s.length)];used.add(q.h);LS.set('vidjena',[...used]);return q}
function pitaj(cat,br){return new Promise(done=>{
 const my=gen,p=G.pl[G.turn],ai=p.ai;let q,ord,gotovo=false,tm,kr;
 const end=v=>{clearInterval(tm);$('dq').close();document.onkeydown=null;done(my==gen?v:null)};
 const show=()=>{gotovo=false;q=uzmi(cat);ord=shuf([3,4,5,6]);
  const C=CAT[q[0]];$('dh').style.background=C[1];$('dh').innerHTML=ico(q[0])+`<span>${C[0]}</span><span>${esc(p.ime)}${br?'<br>Napad, '+br+'. od 2':''}</span><button aria-label="Izlaz, partija se sprema">✕</button>`;$('dh').querySelector('button').onclick=()=>{gen++;end(null);izlaz()};
  $('qt').textContent=q[2];$('ans').innerHTML=ord.map((x,i)=>`<button data-x="${x}" data-l="${i+1}" ${ai?'disabled':''}></button>`).join('');
  [...$('ans').children].forEach((b,i)=>{b.textContent=q[ord[i]];b.onclick=()=>odg(b)});
  $('qr').textContent=ai?'Razmišlja…':'';$('qn').hidden=true;gumbi();
  clearInterval(tm);const T=G.time;$('bar').style.visibility=T&&!ai?'visible':'hidden';kr=Date.now()+T*1000;
  if(T&&!ai)tm=setInterval(()=>{const l=(kr-Date.now())/T/10;$('bar').firstChild.style.width=Math.max(0,l)+'%';if(l<=0)odg(null)},100)};
 const gumbi=()=>{$('j50').hidden=$('jnew').hidden=!!ai||gotovo;$('j50').textContent=`Pola-pola (${p.j50})`;$('jnew').textContent=`Drugo pitanje (${p.jn})`;$('j50').disabled=!p.j50||!!$('ans').querySelector('.off');$('jnew').disabled=!p.jn};
 const odg=b=>{if(gotovo)return;gotovo=true;clearInterval(tm);const ok=!!b&&b.dataset.x=='3';
  [...$('ans').children].forEach(x=>{x.disabled=true;if(x.dataset.x=='3')x.classList.add('ok')});if(b){b.classList.add('pick');if(!ok)b.classList.add('no')}
  p.u++;const k=p.kat[q[0]]=p.kat[q[0]]||[0,0];k[1]++;if(ok){p.t++;k[0]++}
  ok?tone(523,784):tone(220,165);gumbi();$('qr').textContent=ok?'Točno!':b?'Netočno.':'Vrijeme je isteklo.';$('qn').hidden=false;$('qn').onclick=()=>end(ok);
  if(!ai)$('qn').focus();if(ai||ok){const z=q;setTimeout(()=>{if(gotovo&&$('dq').open&&my==gen&&z==q)end(ok)},ai?4000:1000)}};
 $('j50').onclick=()=>{if(!p.j50||gotovo)return;p.j50--;shuf([...$('ans').children].filter(b=>b.dataset.x!='3')).slice(0,2).forEach(b=>b.classList.add('off'));gumbi()};
 $('jnew').onclick=()=>{if(!p.jn||gotovo)return;p.jn--;show()};
 document.onkeydown=e=>{const i='1234'.indexOf(e.key);if(!ai&&!gotovo&&i>=0&&e.key){const b=$('ans').children[i];if(!b.classList.contains('off'))odg(b)}};
 show();if(!$('dq').open)$('dq').showModal();$('dq').focus();
 if(ai)setTimeout(()=>{if(my!=gen||!$('dq').open)return;const ok=Math.random()<AI[ai][1]+(q[1]==1?.07:q[1]==3?-.12:0),B=[...$('ans').children];odg(ok?B.find(b=>b.dataset.x=='3'):shuf(B.filter(b=>b.dataset.x!='3'))[0])},1100)})}
$('dq').addEventListener('cancel',e=>e.preventDefault());

// ---- potez ----
function bod(u){u.b++;if(u.cin<3&&u.b>=need()){u.cin++;u.b=0;u.mp++;tone(523,659,784,1047);return ` Napreduje u čin: ${CIN[u.cin].toLowerCase()}!`}return ''}
async function potez(u,r,c){
 if(busy)return;const my=gen;busy=true;sel=null;const P=G.pl[u.p],tko=at(r,c),f=fl(r,c),cat=G.board[r*G.n+c],nap=tko||f>=0;
 let ok=await pitaj(cat,nap?1:0);if(my!=gen||ok===null)return;
 let ex='';G.act=u.id;
 if(ok)ex+=bod(u);
 if(ok&&nap){ok=await pitaj(cat,2);if(my!=gen||ok===null)return;if(ok)ex+=bod(u)}
 u.mp--;
 if(ok){
  if(f>=0){const L=G.pl[f];L.ziv=false;G.units=G.units.filter(x=>x.p!=f);u.r=r;u.c=c;say(`${P.ime} osvaja zastavu! ${L.ime} ispada.`+ex);tone(523,659,784,1047,1319)}
  else if(tko){const L=G.pl[tko.p];
   if(tko.cin==1){G.units=G.units.filter(x=>x!=tko);u.r=r;u.c=c;say(`${P.ime} izbacuje kmeta (${L.ime}).`+ex)}
   else{tko.cin--;tko.b=0;let best=null,d=-1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=r+a,y=c+b;if(!a&&!b||x<0||y<0||x>=G.n||y>=G.n||at(x,y)||fl(x,y)>=0)continue;const e=(x-u.r)**2+(y-u.c)**2;if(e>d){d=e;best=[x,y]}}
    if(best){[tko.r,tko.c]=best;u.r=r;u.c=c}say(`${P.ime} pobjeđuje u napadu. ${L.ime} gubi čin i odstupa.`+ex)}
   if(!G.units.some(x=>x.p==G.pl.indexOf(L))){L.ziv=false;say(`${L.ime} nema više figura i ispada.`)}}
  else{u.r=r;u.c=c;tone(392);say(`${P.ime}: točno, figura ide na novo polje.`+ex)}
 }else{u.mp=0;
  if(nap){if(u.cin>1){u.cin--;u.b=0;say(`${P.ime}: napad nije uspio, figura gubi čin.`)}else{u.b=0;say(`${P.ime}: napad nije uspio, kmet gubi bodove.`)}}
  else say(`${P.ime}: netočno, ${CIN[u.cin].toLowerCase()} ostaje na mjestu.`)}
 busy=false;
 const z=G.pl.filter(p=>p.ziv);if(z.length==1){G.kraj=true;crtaj();save();pobjeda(z[0]);return}
 if(!G.units.some(can)){crtaj();save();busy=true;await wait(650);if(my!=gen)return;busy=false;sljedeci();return}
 if(!P.ai&&can(u))sel=u.id;crtaj();save();if(P.ai)racunalo()}
function sljedeci(){sel=null;do{G.turn++;if(G.turn>=G.pl.length){G.turn=0;G.kolo++}}while(!G.pl[G.turn].ziv);
 G.act=null;G.units.forEach(u=>u.mp=u.p==G.turn?u.cin:0);const P=G.pl[G.turn];
 crtaj();save();$('mt').textContent=P.ai?`${P.ime} je na potezu.`:`${P.ime}, na potezu si. Odaberi figuru.`;
 if(!G.units.some(can)){setTimeout(sljedeci,600);return}
 if(P.ai)racunalo()}
async function racunalo(){
 const my=gen;busy=true;crtaj();await wait(500);if(my!=gen)return;busy=false;
 const D=(a,b,f)=>Math.max(Math.abs(a-f[0]),Math.abs(b-f[1])),me=G.pl[G.turn],E=G.pl.filter(p=>p.ziv&&p!=me);
 const blizu=(r,c)=>Math.min(...E.map(p=>D(r,c,p.f)));const pr=G.units.filter(x=>x.p!=G.turn&&D(x.r,x.c,me.f)<=2);
 let best=null,bs=-1e9;
 for(const u of G.units.filter(can))for(const m of cilj(u)){
  const a=blizu(u.r,u.c),b=blizu(m.r,m.c);let s=(a-b)*10-b*.9+u.cin*1.500+Math.random()*4;
  if(m.f>=0)s+=100;if(m.tko){s+=4+m.tko.cin*2;if(D(m.r,m.c,me.f)<=2)s+=30}
  for(const e of pr){const x=D(u.r,u.c,[e.r,e.c]),y=D(m.r,m.c,[e.r,e.c]);if(y<x&&x<4)s+=9}
  if(s>bs){bs=s;best=[u,m]}}
 // u klasičnom tempu ne tjeraj figure unatrag samo da bi se kretale
 if(!best||bs<-14&&G.tempo=='k'){sljedeci();return}
 sel=best[0].id;crtaj();busy=true;await wait(450);if(my!=gen)return;busy=false;potez(best[0],best[1].r,best[1].c)}
function pobjeda(p){tone(523,659,784,1047,784,1047);LS.del('partija');
 $('win').innerHTML=unit(p.k,3)+`<h2>${esc(p.ime)} pobjeđuje!</h2><div class="st">`+G.pl.map(x=>{const k=Object.entries(x.kat).filter(e=>e[1][0]).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][1]-a[1][1])[0],z=x.u?Math.round(x.t/x.u*100):0;return `<b>${esc(x.ime)}${k?`, najjače područje: ${CAT[k[0]][0]}`:''}</b><span>${x.t} od ${x.u} točno</span><div><i style="width:${z}%"></i></div>`}).join('')+`</div><button class="btn main" id="w-x">Nova igra</button>`;
 $('w-x').onclick=()=>{$('dw').close();izlaz()};$('dw').showModal()}
function izlaz(){gen++;busy=false;if($('dq').open)$('dq').close();$('game').hidden=true;$('start').hidden=false;$('b-cont').hidden=!LS.get('partija');scrollTo(0,0)}
function nastavi(g){G=g;otvori();$('log').innerHTML=G.log.slice(1).map(x=>`<li>${esc(x)}</li>`).join('');const P=G.pl[G.turn];$('mt').textContent=`${P.ime} je na potezu.`;if(!G.units.some(can))sljedeci();else if(P.ai)racunalo()}

$('board').onclick=e=>{const t=e.target.closest('.t');if(!t||busy||G.kraj||G.pl[G.turn].ai)return;const i=+t.dataset.i,r=Math.floor(i/G.n),c=i%G.n,u=at(r,c),s=sel!=null&&G.units.find(x=>x.id==sel);
 if(u&&u.p==G.turn){if(can(u)){sel=sel==u.id?null:u.id;tone(330);$('mt').textContent=`${CIN[u.cin]}: preostalo koraka ${u.mp}. Odaberi označeno polje.`}else $('mt').textContent='Ta se figura u ovom potezu više ne može kretati.';crtaj();return}
 if(s&&cilj(s).some(m=>m.r==r&&m.c==c))potez(s,r,c);else if(!s)$('mt').textContent='Najprije odaberi svoju figuru s isprekidanim krugom.'};
$('b-new').onclick=novi;$('b-cont').onclick=()=>{const g=LS.get('partija');if(g)nastavi(g)};
$('b-end').onclick=()=>{if(!busy)sljedeci()};$('b-exit').onclick=izlaz;
const zv=()=>$('b-snd').textContent='Zvuk: '+(snd?'da':'ne');zv();$('b-snd').onclick=()=>{snd=!snd;try{navigator.audioSession.type=snd?'playback':'auto'}catch{}if(!snd)ac?.suspend();LS.set('zvuk',snd);zv();tone(523)};
document.querySelectorAll('[data-rules]').forEach(b=>b.onclick=()=>$('dr').showModal());$('r-x').onclick=()=>$('dr').close();

const hot=window.claude?.hot;hot?.snapshot?.(()=>({G:G&&!G.kraj&&!$('game').hidden?G:null}));
function start(d){
 if(typeof PITANJA==='undefined'){$('info').textContent='Pitanja se nisu učitala. Osvježi stranicu.';return}Q=PITANJA;
 by=CAT.slice(0,8).map(()=>[]);Q.forEach(q=>{q.h=hash(q[2]);by[q[0]].push(q)});
 $('info').textContent=`U bazi je ${Q.length} pitanja iz osam područja. Partija se sprema sama.`;$('b-new').disabled=false;$('b-cont').hidden=!LS.get('partija');
 if(d?.G)nastavi(d.G)}
if(hot?.ready)hot.ready(start);else start(hot?.data??{});
}
