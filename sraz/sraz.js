{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length;i-->1;){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const LS={get(k){try{return JSON.parse(localStorage.getItem('okrsaj-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('okrsaj-'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('okrsaj-'+k)}catch{}}};

// Redoslijed područja odgovara prvom broju u svakom retku datoteke pitanja.js
const CAT=[['Sport','⚽'],['Povijest','📜'],['Zemljopis','🌍'],['Priroda','🌱'],['Glazba','🎵'],['Opće znanje','🧠'],['Umjetnost','🎨'],['Znanost','🧪'],['Slučajno','🎲']];
const ico=c=>`<i class="e" aria-hidden="true">${CAT[c][1]}\uFE0F</i>`;
const COL=['#f0343c','#3d83ff','#2fc062','#ffa52e'],BOJA=['Crveni','Plavi','Zeleni','Žuti'];
const CIN=['','Kmet','Vojnik','Vitez'],RIM=['','I','II','III'];
const AI=[null,['Računalo, lako',.45],['Računalo, srednje',.62],['Računalo, teško',.8]];

// ---- figure: gotove sličice iz mape slike (crta ih slike/crtac.html) ----
const unit=(k,r,pts=0)=>`<img src="slike/${['','kmet','vojnik','vitez'][r]}${k}.webp" alt="" draggable="false">`+(pts?`<span class="b">${'<i></i>'.repeat(pts)}</span>`:'');
const flag=k=>`<img src="slike/zastava${k}.webp" alt="" draggable="false">`;
// Orbitron nema naša slova, pa se kvačice dodaju posebno
const orb=(e,t)=>{e.setAttribute('aria-label',t);e.innerHTML='<span aria-hidden="true">'+[...t.toUpperCase()].map(c=>{const i='ŠČŽĆĐ'.indexOf(c);return i<0?esc(c):`<span class="kv${i==3?' ak':i==4?' crt':''}">${'SCZCD'[i]}</span>`}).join('')+'</span>'};
document.querySelectorAll('[data-orb]').forEach(e=>orb(e,e.dataset.orb));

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
$('key').innerHTML=CAT.map((c,i)=>`<span>${ico(i)}${c[0]}</span>`).join('');
$('rk').innerHTML=[1,2,3].map(r=>`<div>${unit(0,r)}<br><b>${CIN[r]}</b><br>${['','1 korak','2 koraka','3 koraka'][r]}</div>`).join('');

// pozadina: boje su u sraz.html, ovdje su samo nazivi i uzorci
const TEME=[['tamna','Tamna','#2c3747'],['svijetla','Svijetla','#f3f6fa'],['suma','Šumska','#294637'],['bordo','Bordo','#5a2336'],['pijesak','Pijesak','#eee0c4']];
let tema=LS.get('tema');function postaviTemu(t){tema=TEME.some(x=>x[0]==t)?t:'tamna';document.documentElement.dataset.tema=tema;LS.set('tema',tema);$('teme').innerHTML=TEME.map(([k,n,b])=>`<button data-tema="${k}" aria-pressed="${k==tema}"><i style="background:${b}"></i>${n}</button>`).join('');$('b-tema').title='Pozadina: '+TEME.find(x=>x[0]==tema)[1].toLowerCase()}
postaviTemu(tema);$('teme').onclick=e=>{const b=e.target.closest('[data-tema]');if(b){postaviTemu(b.dataset.tema);$('teme').querySelector('[aria-pressed=true]').focus()}};
$('b-tema').onclick=()=>postaviTemu(TEME[(TEME.findIndex(x=>x[0]==tema)+1)%TEME.length][0]);

const need=()=>G.tempo=='b'?3:5;
// praznine: zrcalne po parovima da su strane jednake; svako polje mora ostati dostupno
function rupe(B,n){const sus=i=>{const r=Math.floor(i/n),c=i%n,o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&r+a>=0&&c+b>=0&&r+a<n&&c+b<n&&B[(r+a)*n+c+b]>=0)o.push((r+a)*n+c+b);return o};
 let jos={6:2,8:4,10:6}[n];for(const i of shuf([...B.keys()])){if(!jos)break;const r=Math.floor(i/n),c=i%n,k=n*n-1-i,m=Math.min(r,n-1-r),z=Math.min(c,n-1-c);const k0=n==6?2:3;if(m<k0&&z<k0||i==k||B[i]<0)continue;
  const x=B[i],y=B[k];B[i]=B[k]=-1;const ziva=[...B.keys()].filter(q=>B[q]>=0),vid=new Set([ziva[0]]);for(const q of vid)sus(q).forEach(s=>vid.add(s));if(vid.size<ziva.length||ziva.some(q=>sus(q).length<3)){B[i]=x;B[k]=y}else jos--}}
// udaljenost u koracima od polja f, oko praznina
function put(f){const D=Array(G.n**2).fill(99),q=[f[0]*G.n+f[1]];D[q[0]]=0;for(const i of q){const r=Math.floor(i/G.n),c=i%G.n;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=r+a,y=c+b,k=x*G.n+y;if(x<0||y<0||x>=G.n||y>=G.n||G.board[k]<0||D[k]<99)continue;D[k]=D[i]+1;q.push(k)}}return D}
function novi(){
 const pl=[];for(let i=0;i<4;i++){const v=$('v'+i).value;if(v!='x')pl.push({k:i,ime:$('n'+i).value.trim()||BOJA[i],ai:+v,ziv:true,j50:2,jn:2,t:0,u:0,kat:{}})}
 if(pl.length<2){$('info').textContent='Za igru trebaju barem dva igrača. Uključi još jednoga.';return}
 LS.set('igraci',[0,1,2,3].map(i=>[$('n'+i).value,$('v'+i).value]));
 const o={};['o-size','o-rupe','o-tempo','o-tez','o-time'].forEach(k=>o[k]=$(k).value);LS.set('opcije',o);
 const n=+o['o-size'],K=[[0,0],[n-1,n-1],[n-1,0],[0,n-1]];
 // ravnomjerna raspodjela područja, bez istih susjeda kad je moguće
 const board=[];let bag=[];
 for(let i=0;i<n*n;i++){if(bag.length<9)bag=bag.concat(shuf([0,1,2,3,4,5,6,7,8]));let j=bag.findIndex(c=>c!=board[i-n]&&(i%n==0||c!=board[i-1]));if(j<0)j=0;board.push(bag.splice(j,1)[0])}
 if(o['o-rupe']=='1')rupe(board,n);
 const units=[];pl.forEach((p,i)=>{p.f=K[i];const[r,c]=p.f,a=r?-1:1,b=c?-1:1;
  (n==6?[[1,1],[0,1],[1,0]]:[[1,1],[0,1],[1,0],[0,2],[2,0]]).forEach(([x,y])=>units.push({id:units.length,p:i,r:r+a*x,c:c+b*y,cin:1,b:0,mp:0}))});
 G={v:1,n,tempo:o['o-tempo'],tez:+o['o-tez'],time:+o['o-time'],pl,board,units,turn:-1,act:null,log:[],kolo:0,kraj:false};
 otvori();sljedeci()}
function otvori(){gen++;busy=false;sel=null;$('start').hidden=true;$('game').hidden=false;scrollTo(0,0);
 $('board').style.setProperty('--n',G.n);
 $('board').innerHTML=G.board.map((c,i)=>c<0?'<button class="t x" disabled></button>':`<button class="t" data-i="${i}" title="${CAT[c][0]}">${ico(c)}</button>`).join('')+G.pl.map((p,i)=>`<div class="f" id="f${i}"></div>`).join('')+G.units.map(u=>`<div class="u" id="u${u.id}"></div>`).join('');crtaj()}

let sel=null;
const at=(r,c)=>G.units.find(u=>u.r==r&&u.c==c),fl=(r,c)=>G.pl.findIndex(p=>p.ziv&&p.f[0]==r&&p.f[1]==c);
const can=u=>u.p==G.turn&&u.mp>0&&(G.tempo=='k'||G.act==null||G.act==u.id)&&cilj(u).length>0;
function cilj(u){const o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const r=u.r+a,c=u.c+b;if(!a&&!b||r<0||c<0||r>=G.n||c>=G.n||G.board[r*G.n+c]<0)continue;const x=at(r,c),f=fl(r,c);if(x&&x.p==u.p||f==u.p)continue;o.push({r,c,tko:x,f})}return o}
const say=(t,l=1)=>{$('mt').textContent=t;if(l){G.log.unshift(t);G.log.length=Math.min(G.log.length,5);$('log').innerHTML=G.log.slice(0,2).map(x=>`<li>${esc(x)}</li>`).join('')}};
const pom=(r,c)=>`translate(calc(${c}*(100% + var(--g))),calc(${r}*(100% + var(--g))))`;
function crtaj(){
 const P=G.pl[G.turn]||G.pl[0],lj=G.turn>=0&&!P.ai&&!busy&&!G.kraj;
 $('chips').innerHTML=G.pl.map((p,i)=>`<div class="chip ${i==G.turn?'on':''} ${p.ziv?'':'out'}"><b><i style="background:${COL[p.k]}"></i>${esc(p.ime)}</b><small>${G.units.filter(u=>u.p==i).length} fig. · ${p.t}/${p.u}</small></div>`).join('');
 G.pl.forEach((p,i)=>{const e=$('f'+i);e.innerHTML=flag(p.k);e.style.transform=pom(p.f[0],p.f[1]);e.style.opacity=p.ziv?1:.25});
 document.querySelectorAll('.u').forEach(e=>{const u=G.units.find(x=>'u'+x.id==e.id);if(!u){e.style.opacity=0;return}
  const kl=u.cin+'-'+u.b;if(e.dataset.k!=kl){e.innerHTML=unit(G.pl[u.p].k,u.cin,u.b);e.dataset.k=kl}
  e.style.transform=pom(u.r,u.c);e.className='u'+(lj&&can(u)&&sel!=u.id?' can':'')+(sel==u.id?' sel':'')});
 const s=sel!=null&&G.units.find(u=>u.id==sel),g=s?cilj(s):[];
 document.querySelectorAll('.t').forEach((t,i)=>{const r=Math.floor(i/G.n),c=i%G.n,x=g.find(z=>z.r==r&&z.c==c),u=at(r,c),f=fl(r,c);
  if(G.board[i]<0)return;t.className='t'+(x&&lj?(x.tko||x.f>=0?' go hit':' go'):'')+(s&&u==s?' oda':lj&&u&&can(u)?' moz':'')+(f>=0?' zas':'');
  t.setAttribute('aria-label',`${CAT[G.board[i]][0]}, red ${r+1}, stupac ${c+1}`+(u?`, ${CIN[u.cin]}, ${G.pl[u.p].ime}`:'')+(f>=0?`, zastava, ${G.pl[f].ime}`:''))});
 $('b-end').hidden=!lj;stupac(P,lj,s)}
// desni stupac: igrač na potezu i figura o kojoj je riječ
const IK={cin:'<path d="M12 2l3 6.500 7 .8-5.200 4.800L18.200 21 12 17.500 5.800 21l1.400-6.900L2 9.300l7-.8z"/>',korak:'<circle cx="13.500" cy="3.500" r="2.300"/><path d="M12 7l-5 2.500V14h2v-3l2-1-2 7-4 4.500 1.600 1.400L11 18l1.500-3 2.500 3v5h2v-6l-3-4 .8-3L16.500 12H20v-2h-2.500L15 7z"/>',van:'<path d="M12 2a9 9 0 0 0-5 16.500V22h10v-3.500A9 9 0 0 0 12 2zM8.500 14a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600zm7 0a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600z"/>'};
function stupac(P,lj,s){const i=G.pl.indexOf(P),mi=G.units.filter(u=>u.p==i),u=s||mi.find(u=>u.id==G.act)||mi.reduce((a,b)=>!a||b.cin>a.cin?b:a,null),sl=(k,t,x)=>`<span title="${t}"><svg viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="${t}">${IK[k]}</svg>${x}</span>`;
 const r=u?u.cin:1,kl=P.k+'-'+r,h=$('hero');if(h.dataset.k!=kl){h.dataset.k=kl;h.innerHTML=unit(P.k,r);h.style.setProperty('--sj',COL[P.k]+'90')}
 if($('ime').getAttribute('aria-label')!=P.ime)orb($('ime'),P.ime);$('cin').textContent=CIN[r]+' '+RIM[r];
 const van=(G.n==6?3:5)*(G.pl.length-1)-(G.units.length-mi.length);
 $('stanje').innerHTML=(u&&r<3?sl('cin',`Bodovi do višeg čina: ${u.b} od ${need()}`,Array.from({length:need()},(_,k)=>`<i class="${k<u.b?'da':''}"></i>`).join('')):'')+sl('korak','Preostali koraci',u?u.mp:0)+sl('van','Protivničke figure izvan igre',van);
 $('msg').className=lj&&mi.some(can)?'ide':''}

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
  const C=CAT[q[0]];$('dh').innerHTML=ico(q[0])+`<span>${C[0]}</span><span>${esc(p.ime)}${br?'<br>Napad, '+br+'. od 2':''}</span><button aria-label="Izlaz, partija se sprema">✕</button>`;$('dh').querySelector('button').onclick=()=>{gen++;end(null);izlaz()};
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
 document.onkeydown=e=>{/* držani Enter ne preskače prikaz točnog odgovora */if(e.repeat&&(e.key=='Enter'||e.key==' ')){e.preventDefault();return}const i='1234'.indexOf(e.key);if(!ai&&!gotovo&&i>=0&&e.key){const b=$('ans').children[i];if(!b.classList.contains('off'))odg(b)}};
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
   else{tko.cin--;tko.b=0;let best=null,d=-1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=r+a,y=c+b;if(!a&&!b||x<0||y<0||x>=G.n||y>=G.n||G.board[x*G.n+y]<0||at(x,y)||fl(x,y)>=0)continue;const e=(x-u.r)**2+(y-u.c)**2;if(e>d){d=e;best=[x,y]}}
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
 if(!G.units.some(can)){const my=gen;busy=true;setTimeout(()=>{if(my==gen){busy=false;sljedeci()}},600);return}
 if(P.ai)racunalo()}
async function racunalo(){
 const my=gen;busy=true;crtaj();await wait(500);if(my!=gen)return;busy=false;
 const PT=new Map(),D=(a,b,f)=>Math.max(Math.abs(a-f[0]),Math.abs(b-f[1])),me=G.pl[G.turn],E=G.pl.filter(p=>p.ziv&&p!=me);
 E.forEach(p=>PT.set(p,put(p.f)));const blizu=(r,c)=>Math.min(...E.map(p=>PT.get(p)[r*G.n+c]));const pr=G.units.filter(x=>x.p!=G.turn&&D(x.r,x.c,me.f)<=2);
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
 $('win').innerHTML=unit(p.k,3)+`<h2></h2><div class="st">`+G.pl.map(x=>{const k=Object.entries(x.kat).filter(e=>e[1][0]).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][1]-a[1][1])[0],z=x.u?Math.round(x.t/x.u*100):0;return `<b>${esc(x.ime)}${k?`, najjače područje: ${CAT[k[0]][0]}`:''}</b><span>${x.t} od ${x.u} točno</span><div><i style="width:${z}%"></i></div>`}).join('')+`</div><button class="btn main" id="w-x">Nova igra</button>`;
 orb($('win').querySelector('h2'),p.ime+' pobjeđuje!');$('w-x').onclick=()=>{$('dw').close();izlaz()};$('dw').showModal()}
function izlaz(){gen++;busy=false;if($('dq').open)$('dq').close();$('game').hidden=true;$('start').hidden=false;$('b-cont').hidden=!LS.get('partija');scrollTo(0,0)}
function nastavi(g){G=g;otvori();$('log').innerHTML=G.log.slice(0,2).map(x=>`<li>${esc(x)}</li>`).join('');const P=G.pl[G.turn];$('mt').textContent=`${P.ime} je na potezu.`;if(!G.units.some(can))sljedeci();else if(P.ai)racunalo()}

$('board').onclick=e=>{const t=e.target.closest('.t');if(!t||busy||G.kraj||G.pl[G.turn].ai)return;const i=+t.dataset.i,r=Math.floor(i/G.n),c=i%G.n,u=at(r,c),s=sel!=null&&G.units.find(x=>x.id==sel);
 if(u&&u.p==G.turn){if(can(u)){sel=sel==u.id?null:u.id;tone(330);$('mt').textContent=`${CIN[u.cin]}: preostalo koraka ${u.mp}. Odaberi označeno polje.`}else $('mt').textContent='Ta se figura u ovom potezu više ne može kretati.';crtaj();return}
 if(s&&cilj(s).some(m=>m.r==r&&m.c==c))potez(s,r,c);else if(!s)$('mt').textContent='Najprije odaberi svoju osvijetljenu figuru.'};
$('b-new').onclick=novi;$('b-cont').onclick=()=>{const g=LS.get('partija');if(g)nastavi(g)};
$('b-end').onclick=()=>{if(!busy)sljedeci()};$('b-exit').onclick=izlaz;
const zv=()=>{$('b-snd').classList.toggle('tih',!snd);$('b-snd').setAttribute('aria-pressed',snd);$('b-snd').title=snd?'Zvuk je uključen':'Zvuk je isključen'};zv();$('b-snd').onclick=()=>{snd=!snd;try{navigator.audioSession.type=snd?'playback':'auto'}catch{}if(!snd)ac?.suspend();LS.set('zvuk',snd);zv();tone(523)};
document.querySelectorAll('[data-rules]').forEach(b=>b.onclick=()=>$('dr').showModal());$('r-x').onclick=()=>$('dr').close();

const hot=window.claude?.hot;hot?.snapshot?.(()=>({G:G&&!G.kraj&&!$('game').hidden?G:null}));
function start(d){
 if(typeof PITANJA==='undefined'){$('info').textContent='Pitanja se nisu učitala. Osvježi stranicu.';return}Q=PITANJA;
 by=CAT.slice(0,8).map(()=>[]);Q.forEach(q=>{q.h=hash(q[2]);by[q[0]].push(q)});
 $('info').textContent=`U bazi je ${Q.length} pitanja iz osam područja. Partija se sprema sama.`;$('b-new').disabled=false;$('b-cont').hidden=!LS.get('partija');
 if(d?.G)nastavi(d.G)}
if(hot?.ready)hot.ready(start);else start(hot?.data??{});
}
