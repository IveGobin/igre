'use strict';
const $=s=>document.querySelector(s),E=GoEngine(),bd=$('#bd'),ABC='ABCDEFGHJKLMN';
const BOTS=[,['Miki','Tek uči, često igra nasumce'],['Tea','Zna uzeti kamen u atariju'],['Oto','Čuva svoje skupine'],['Zora','Računa i ne prašta greške'],['Stari Jure','Misli tri sekunde po potezu']];
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('go-'+k));localStorage.setItem('go-'+k,JSON.stringify(v))}catch{return null}};
const opt=Object.assign({lv:1,n:9,me:1,hand:0,snd:true,help:true},ls('opt')),rec=ls('rec')||{};let learned=ls('lek')||0;
// G: {n,lv(0=udvoje),me,hand,mv,aid,from: broj poteza nakon kojeg se broje uzastopna "dalje",end:null|{dead}|{win,by}}
let G=null,T=null,busy='',job=0,cur=-1,ghost=-1,hint=-1,terr=null,dd=[],note='',bad=false,sure=0,kbd=false;
const save=()=>{ls('opt',opt);ls('game',G)},komi=()=>G.hand?.5:6.5,cfg=()=>({n:G.n,hand:G.hand,mv:G.mv.slice()}),sync=()=>T?E.setup(T.pos):E.setup(cfg());
const mine=()=>T?!T.done:G&&!G.end&&!busy&&(!G.lv||E.turn==G.me),name=c=>!G.lv?(c==1?'Crni':'Bijeli'):c==G.me?'Ti':BOTS[G.lv][0];
const pl=(k,a,b,c)=>k+' '+(k%10==1&&k%100!=11?a:k%10>1&&k%10<5&&(k%100<12||k%100>14)?b:c),kam=k=>pl(k,'kamen','kamena','kamenova'),coord=e=>ABC[e%E.n]+(E.n-(e/E.n|0));

let wk=null,wid=0;const wait=new Map();
function ask(q){return new Promise(ok=>{
  if(wk===null)try{const w=wk=new Worker(URL.createObjectURL(new Blob(['const E=('+GoEngine+')();onmessage=e=>postMessage({id:e.data.id,r:E.handle(e.data)})'],{type:'text/javascript'})));
    w.onmessage=e=>{const f=wait.get(e.data.id);wait.delete(e.data.id);f&&f.ok(e.data.r)};w.onerror=()=>{wk=false;for(const f of wait.values())f.ok(GoEngine().handle(f.q));wait.clear()}}catch{wk=false}
  const id=++wid;if(wk){wait.set(id,{ok,q});wk.postMessage({...q,id})}else setTimeout(()=>ok(GoEngine().handle(q)),30)})}
// Prekid: dugačka računanja se gase zajedno s Workerom
function stop(){job++;busy='';if(wait.size&&wk){wk.terminate();wk=null;wait.clear()}}
let ac;function snd(k){if(!opt.snd)return;try{ac=ac||new AudioContext();ac.resume();const t=ac.currentTime,hit=(f,a,v,d)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t+a);o.frequency.exponentialRampToValueAtTime(f*.5,t+a+d);g.gain.setValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d);o.connect(g).connect(ac.destination);o.start(t+a);o.stop(t+a+d)};
  if(k=='x'){hit(900,0,.3,.05);hit(620,.06,.2,.06);hit(740,.11,.2,.06)}else if(k=='end'){hit(392,0,.2,.25);hit(494,.14,.2,.25);hit(587,.28,.2,.4)}else if(k=='no')hit(170,0,.25,.12);else hit(820,0,.4,.06)}catch{}}

// ---------- Lekcije ----------
const LEK=[
 {t:'Sloboda i uzimanje',p:'Prazna polja uz kamen, po linijama, njegove su <b>slobode</b>. Tko zatvori sve slobode, uzima kamen. Bijeli kamen ima još jednu. Zatvori je.',r:['.....','..X..','.XO..','..X..','.....'],ok:[13],d:'Uzeto. Dijagonale se ne broje, samo linije.'},
 {t:'Skupina',p:'Kameni iste boje povezani linijom čine <b>skupinu</b> i dijele slobode. Uzimaju se svi zajedno. Uzmi oba bijela.',r:['.....','.XX..','XOO..','.XX..','.....'],ok:[13],d:'Oba su uzeta jednim potezom.'},
 {t:'Atari',p:'Skupina s jednom slobodom je u <b>atariju</b>: sljedećim potezom može biti uzeta. Tvoj crni kamen je u atariju. Spasi ga tako da ga produžiš.',r:['.....','..O..','.OX..','..O..','.....'],ok:[13],d:'Sad skupina ima tri slobode i zasad je sigurna.'},
 {t:'Zabranjen potez',p:'Ne smiješ igrati na polje gdje tvoj kamen ne bi imao nijednu slobodu. <b>Iznimka</b>: smiješ ako time uzimaš. U jednom kutu crni smije igrati, u drugom ne. Nađi pravi.',r:['.OX..','OX...','X....','....O','...O.'],ok:[0],d:'Uzimanjem dvaju bijelih tvoj je kamen dobio slobode.'},
 {t:'Ko',p:'Uzmi bijeli kamen u sredini. Pazi što nastane.',r:['.....','.XO..','XO.O.','.XO..','.....'],ok:[12],d:'Bijeli bi sad mogao odmah uzeti natrag, pa ti opet, i tako unedogled. Pravilo <b>ko</b> to brani: položaj se ne smije ponoviti, pa bijeli prvo mora odigrati negdje drugdje.'},
 {t:'Dva oka',p:'Prazno polje okruženo tvojom skupinom zove se <b>oko</b>. Skupina s dva oka ne može se uzeti, jer protivnik ne može zatvoriti oba odjednom. Napravi dva oka.',r:['OX...XO','OXXXXXO','OOOOOOO','.......','.......','.......','.......'],ok:[3],d:'Dva odvojena oka. Ova skupina živi do kraja partije.'},
 {t:'Uništi oči',p:'Sad je obrnuto: bijeli želi dva oka. Odigraj na ključno polje prije njega.',r:['XO...OX','XOOOOOX','XXXXXXX','.......','.......','.......','.......'],ok:[3],d:'Bijeli više ne može napraviti dva oka. Ta je skupina mrtva i na kraju se miče s ploče, čak i ako je ne uzmeš.'},
 {t:'Područje',p:'Cilj partije je imati više: broje se <b>tvoji kameni i prazna polja koja okružuju</b>. Granica dolje još je otvorena. Zatvori je i uzmi što više.',r:['..XO...','..XO...','..XO...','..XO...','..XO...','..XO...','.......'],ok:[45],d:'Granica je zatvorena u tvoju korist. Kad više nema korisnih poteza, oba igrača kažu <b>Dalje</b> i partija se broji. Bijeli dobiva dodatne bodove (<b>komi</b>) jer crni počinje.'}];
function lesson(i){stop();G=null;const L=LEK[i];T={i,L,done:false,pos:{n:L.r.length,rows:L.r,turn:1,mv:[]}};clean();render()}
function tryLesson(e){
  const w=E.why(e);if(w){T.say=w=='zauzeto'?'':'To je zabranjeno polje: kamen ne bi imao slobodu, a ništa ne uzima. Pokušaj drugdje.';bad=true;snd('no');return render()}
  if(!T.L.ok.includes(e)){T.say='Nije to polje. Pokušaj ponovno.';bad=true;snd('no');return render()}
  T.pos.mv=[e];const k=E.move(e);T.done=true;bad=false;snd(k?'x':'m');learned=Math.max(learned,T.i+1);ls('lek',learned);render();
}

// ---------- Ploča ----------
const clean=()=>{hint=ghost=-1;terr=null;dd=[];note='';bad=false;sure=0};
const stone=(x,y,c,o='')=>`<circle cx="${x}" cy="${y}" r=".47" fill="url(#g${c})"${c==2?' stroke="#8d8778" stroke-width=".02"':''}${o}/>`,chip=c=>`<svg class="st" viewBox="-.5 -.5 1 1" aria-hidden="true">${stone(0,0,c)}</svg>`;
function board(){
  const n=E.n,p=.72,W=n-1+2*p;bd.setAttribute('viewBox',`${-p} ${-p} ${W} ${W}`);
  let h=`<defs><radialGradient id="g1" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#6a6f70"/><stop offset=".45" stop-color="#2a2d2e"/><stop offset="1" stop-color="#121415"/></radialGradient><radialGradient id="g2" cx=".36" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#efece2"/><stop offset="1" stop-color="#c9c4b4"/></radialGradient></defs><g stroke="#5d3f16" stroke-width=".028" stroke-linecap="square">`;
  for(let i=0;i<n;i++)h+=`<path d="M0 ${i}H${n-1}M${i} 0V${n-1}"/>`;h+='</g>';
  for(const[x,y]of n==9?[[2,2],[6,2],[4,4],[2,6],[6,6]]:n==13?[[3,3],[9,3],[6,6],[3,9],[9,9]]:[])h+=`<circle cx="${x}" cy="${y}" r=".09" fill="#5d3f16"/>`;
  if(n>7||T)for(let i=0;i<n;i++)h+=`<text x="${i}" y="${n-1+.66}" font-size=".24" text-anchor="middle" fill="#5d3f16">${ABC[i]}</text><text x="-.6" y="${i+.08}" font-size=".24" text-anchor="middle" fill="#5d3f16">${n-i}</text>`;
  const D=new Set(dd),mv=T?T.pos.mv:G.mv,last=mv.length?mv[mv.length-1]:-1,seen=new Set();let ring='';
  for(let e=0;e<n*n;e++){const c=E.at(e),x=e%n,y=e/n|0;if(c){h+=`<circle cx="${x+.04}" cy="${y+.07}" r=".47" fill="#0003"/>`+stone(x,y,c,D.has(e)?' opacity=".42"':'');
      if((opt.help||T)&&!G?.end&&!seen.has(e)&&!terr){const g=E.group(e);g.s.forEach(s=>seen.add(s));if(g.l.length==1)for(const s of g.s)ring+=`<circle cx="${s%n}" cy="${s/n|0}" r=".43" fill="none" stroke="#d2402a" stroke-width=".07"/>`}}
    if(terr&&terr[e])h+=`<rect x="${x-.15}" y="${y-.15}" width=".3" height=".3" rx=".04" fill="${terr[e]==1?'#17191a':'#fff'}" stroke="${terr[e]==1?'#fff':'#17191a'}" stroke-width=".025"/>`}
  h+=ring;if(last>=0&&E.at(last))h+=`<circle cx="${last%n}" cy="${last/n|0}" r=".17" fill="${E.at(last)==1?'#f4f0e4':'#1d2021'}"/>`;
  if(G&&!G.end&&opt.help&&E.koAt>=0&&E.why(E.koAt)=='ko'){const e=E.koAt;h+=`<rect x="${e%n-.2}" y="${(e/n|0)-.2}" width=".4" height=".4" fill="none" stroke="#d2402a" stroke-width=".06"/>`}
  if(hint>=0)h+=`<circle cx="${hint%n}" cy="${hint/n|0}" r=".36" fill="#2f7d5b" fill-opacity=".45" stroke="#1c5a3f" stroke-width=".08"/>`;
  const g=ghost>=0?ghost:kbd&&document.activeElement==bd?cur:-1;if(g>=0){const x=g%n,y=g/n|0;if(ghost>=0&&touch)h+=`<path d="M0 ${y}H${n-1}M${x} 0V${n-1}" stroke="#a93a24" stroke-width=".07"/>`;if(!E.at(g))h+=stone(x,y,E.turn,' opacity=".6"');if(kbd)h+=`<rect x="${x-.5}" y="${y-.5}" width="1" height="1" fill="none" stroke="#a93a24" stroke-width=".07"/>`}
  bd.innerHTML=h;
}

// ---------- Prikaz ----------
function text(){
  if(note)return note;if(G.end)return'';if(busy=='hint')return'Tražim dobar potez';if(busy=='own')return'Procjenjujem';if(busy=='score')return'Brojim';
  const c=E.turn,lp=G.mv.length>G.from&&G.mv.at(-1)<0;if(G.lv&&c!=G.me)return name(c)+' razmišlja';
  if(lp)return(G.lv?name(3-c)+' kaže Dalje. Ako i ti kažeš Dalje, partija se broji.':name(3-c)+' kaže Dalje. Na redu je '+name(c).toLowerCase()+'.');
  if(opt.help){const s=new Set();let k=0;for(let e=0;e<G.n*G.n;e++)if(E.at(e)==c&&!s.has(e)){const g=E.group(e);g.s.forEach(x=>s.add(x));if(g.l.length==1)k+=g.s.length}if(k)return(G.lv?'Ti si na potezu. ':name(c)+' je na potezu. ')+`U atariju: ${kam(k)}.`}
  return G.lv?'Ti si na potezu':name(c)+' je na potezu';
}
const btn=(a,t,c='',x='')=>`<button class="bt ${c}" data-a="${a}"${x}>${t}</button>`;
function render(){
  const on=G||T;$('#menu').hidden=!!on;$('#game').hidden=!on;$('#game').className=T?'les':'';if(!on)return menu();sync();board();
  $('#tools').innerHTML='<a class="bt" href="../index.html">Sve igre</a>'+(T?btn('menu','Izbornik'):btn('help','Pomoć: '+(opt.help?'da':'ne'),'',' title="Crveni krug oko kamenova u atariju"'))+btn('snd','Zvuk: '+(opt.snd?'da':'ne'));
  const m=$('#msg');m.className=bad?'bad':'';m.hidden=!!(G&&G.end);
  $('#bot').hidden=!!T;$('#box').hidden=!(G&&G.end);
  if(T){const L=T.L;m.innerHTML=T.done?`<p><b>Točno.</b> ${L.d}</p>`:bad&&T.say?T.say:`<p>${L.p}</p>`;
    $('#top').innerHTML=`<b>${T.i+1}. ${L.t}</b><span>${T.i+1} od ${LEK.length}</span>`;
    $('#acts').innerHTML=(T.i?btn('prev','Prethodna','half'):btn('menu','Izbornik','half'))+(T.done?(T.i<LEK.length-1?btn('next','Sljedeća','half go'):btn('first','Prva partija','half go')):btn('show','Pokaži rješenje','half'));return}
  const row=c=>chip(c)+`<b>${name(c)}</b><span>${E.cap[c]?'Uzeto: '+E.cap[c]:''}${c==2&&!G.end?(E.cap[c]?', ':'')+'komi '+String(komi()).replace('.',','):''}</span>`,me=G.lv?G.me:1;
  $('#top').innerHTML=row(3-me);$('#bot').innerHTML=row(me);const t=text();if(m.textContent!=t)m.textContent=t;
  if(G.end)result();const ok=mine(),d=ok?'':' disabled',played=G.mv.length>(G.lv&&(G.hand?2:1)!=G.me?1:0);
  $('#acts').innerHTML=!G.end?btn('pass','Dalje','',d)+btn('hint','Savjet','',d)+btn('own','Tko vodi?','',d)+btn('undo','Vrati','',played&&busy!='score'?'':' disabled')+btn('quit',sure?'Sigurno predaješ?':played?'Predaj':'Izbornik','wide')
    :G.end.win===undefined?btn('accept','Potvrdi rezultat','wide go')+btn('resume','Nastavi igru','wide'):btn('again','Igraj ponovno','wide go')+btn('undoEnd','Vrati zadnji potez','half')+btn('menu','Izbornik','half');
}
const dec=x=>String(x).replace('.',',');
function result(){
  const b=$('#box'),e=G.end;if(e.by=='predaja'){b.innerHTML=`<h2>${title(e.win)}</h2><p>Partija je predana.</p>`+tally();return}
  const s=E.score(dd,komi()),w=s.b>s.w?1:2;
  b.innerHTML=`<h2>${e.win===undefined?'Brojanje':title(w)}</h2><table><tr><th></th><th>Crni</th><th>Bijeli</th></tr><tr><td>Kameni na ploči</td><td>${s.sb}</td><td>${s.sw}</td></tr><tr><td>Okružena polja</td><td>${s.tb}</td><td>${s.tw}</td></tr><tr><td>Komi</td><td></td><td>${dec(s.komi)}</td></tr><tr class="sum"><td>Ukupno</td><td>${s.b}</td><td>${dec(s.w)}</td></tr></table>`+(e.win===undefined?`<p>${dd.length?`Mrtvih na ploči: ${dd.length} (prozirni). `:''}Ako je neka skupina krivo procijenjena, dodirni je.</p>`:tally());
}
const title=w=>!G.lv?(w==1?'Crni pobjeđuje':'Bijeli pobjeđuje'):w==G.me?'Pobjeda!':name(3-G.me)+' pobjeđuje',tally=()=>{if(!G.lv)return'';const r=rec[G.lv]||[0,0];return`<p>${G.aid?'Partija uz pomoć ne ulazi u rezultat.':`Rezultat, ti : ${BOTS[G.lv][0]} = ${r[0]} : ${r[1]}`}</p>`};
function menu(){
  const a=document.activeElement,k=a?.dataset?.a&&$('#menu').contains(a)?`[data-a="${a.dataset.a}"]${a.dataset.i?`[data-i="${a.dataset.i}"]`:''}`:'',o=(a,i,on,t,s,c='')=>`<button class="op ${c}" data-a="${a}" data-i="${i}" aria-pressed="${on}"><b>${t}</b>${s?`<small>${s}</small>`:''}</button>`,all=learned>=LEK.length;
  $('#menu').innerHTML=`<header><h1>Go</h1>${btn('snd','Zvuk: '+(opt.snd?'da':'ne'))}<a class="bt" href="../index.html">Sve igre</a></header>
<section class="learn"><h2>${all?'Lekcije su gotove':learned?'Nastavi učiti':'Prvi put igraš go?'}</h2><p>${all?'Uvijek ih možeš ponoviti.':'Osam kratkih zadataka na ploči i znaš sva pravila.'}</p><button class="bt go" data-a="learn">${all?'Ponovi lekcije':learned?`Lekcija ${learned+1}: ${LEK[learned].t}`:'Nauči pravila'}</button></section>
<section><h2>Protivnik</h2><div class="row">${[1,2,3,4,5,0].map(i=>o('lv',i,opt.lv==i,i?BOTS[i][0]+(rec[i]?` (${rec[i][0]} : ${rec[i][1]})`:''):'Udvoje',i?BOTS[i][1]:'Na istom uređaju')).join('')}</div></section>
<section><h2>Ploča</h2><div class="row">${o('n',9,opt.n==9,'9 × 9','Za učenje, oko 10 minuta')+o('n',13,opt.n==13,'13 × 13','Dulja partija')}</div></section>
<section><h2>Prednost crnoga</h2><div class="row" style="--c:5">${[0,2,3,4,5].map(i=>o('hand',i,opt.hand==i,i||'Bez','','c')).join('')}</div><p style="margin-top:8px">Crni dobiva toliko kamenova na ploči prije početka. Dobro dođe protiv jačeg protivnika.</p></section>
${opt.lv?`<section><h2>Tvoja boja</h2><div class="row">${o('me',1,opt.me==1,'Crna',opt.hand?'S prednošću':'Igra prva')+o('me',2,opt.me==2,'Bijela',opt.hand?'Igra prva, bez prednosti':'Igra druga, ima komi')}</div></section>`:''}
<button class="bt go" data-a="new">Igraj</button>`;if(k)$('#menu').querySelector(k)?.focus();
}

// ---------- Tijek ----------
function start(){stop();T=null;G={n:opt.n,lv:opt.lv,me:opt.lv?opt.me:1,hand:opt.hand,mv:[],aid:false,from:0,end:null};clean();cur=(G.n*G.n)>>1;save();render();think()}
function commit(e){
  sync();const c=E.turn,k=E.move(e);if(k<0)return;G.mv.push(e);clean();busy='';const m=G.mv;
  if(m.length-G.from>1&&m.at(-1)<0&&m.at(-2)<0){save();return count()}
  if(e>=0)snd(k?'x':'m');if(k)note=(G.lv?c==G.me?'Uzimaš ':name(c)+' uzima ':name(c)+' uzima ')+kam(k)+'.'+(E.koAt>=0?' Zbog pravila ko taj se kamen ne smije odmah uzeti natrag.':'');
  save();render();think();
}
async function count(){const j=job;busy='score';render();const r=await ask({type:'own',k:800,...cfg()});if(j!=job)return;busy='';dd=r.dead;G.end={dead:dd};sync();terr=E.score(dd,komi()).t;save();snd('end');render()}
async function think(){
  if(!G||G.end||!G.lv||E.turn==G.me)return;const j=job,t=performance.now(),r=await ask({type:'play',level:G.lv,komi:komi(),passed:G.mv.length>G.from&&G.mv.at(-1)<0,...cfg()});
  setTimeout(()=>{if(j==job)commit(r.move)},Math.max(0,600-performance.now()+t));
}
function reason(e){
  const n=E.n,x=e%n,y=e/n|0,nb=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n).map(([a,b])=>b*n+a),c=E.turn,g=nb.map(q=>E.group(q)).filter(Boolean),uniq=f=>{const s=new Set();g.filter(f).forEach(h=>h.s.forEach(q=>s.add(q)));return s.size};
  const k=uniq(h=>h.c!=c&&h.l.length==1);if(k)return`uzima ${kam(k)}`;const s=uniq(h=>h.c==c&&h.l.length==1);if(s)return`spašava ${kam(s)} iz atarija`;const a=uniq(h=>h.c!=c&&h.l.length==2);if(a)return`stavlja u atari ${kam(a)}`;
  if(new Set(g.filter(h=>h.c==c).map(h=>Math.min(...h.s))).size>1)return'povezuje tvoje skupine';if(g.some(h=>h.c!=c))return'oduzima protivniku slobodu i prostor';return g.length?'učvršćuje tvoju skupinu':'zauzima prostor';
}
function tap(e){
  if(e<0)return;if(T){if(!T.done)tryLesson(e);return}if(!G)return;
  if(G.end){if(G.end.win===undefined){const g=E.group(e);if(!g)return;const D=new Set(dd),on=D.has(e);g.s.forEach(s=>on?D.delete(s):D.add(s));dd=[...D];G.end.dead=dd;terr=E.score(dd,komi()).t;save();render()}return}
  if(!mine())return;const w=E.why(e);if(w){if(w=='zauzeto')return;clean();note=w=='ko'?'Pravilo ko: položaj se ne smije ponoviti. Odigraj prvo negdje drugdje.':'Zabranjeno polje: kamen ne bi imao nijednu slobodu.';bad=true;snd('no');return render()}commit(e);
}
let touch=false,pid=null;const at=ev=>{const r=bd.getBoundingClientRect(),n=E.n,W=n-1+1.44,x=Math.round((ev.clientX-r.left)/r.width*W-.72),y=Math.round((ev.clientY-r.top)/r.height*W-.72);return x<0||y<0||x>=n||y>=n?-1:y*n+x};
const show=e=>{if(e!=ghost){ghost=e;board()}};
bd.addEventListener('pointerdown',e=>{if(e.button||!G&&!T)return;kbd=false;touch=e.pointerType!='mouse';pid=e.pointerId;bd.setPointerCapture(pid);if(mine())show(at(e))});
bd.addEventListener('pointermove',e=>{if(pid!==null&&e.pointerId!=pid||pid===null&&e.pointerType!='mouse')return;if(pid===null)touch=false;if(mine())show(at(e))});
bd.addEventListener('pointerup',e=>{if(e.pointerId!=pid)return;pid=null;const s=at(e);ghost=-1;tap(s);if(ghost<0&&(G||T))board()});
bd.addEventListener('pointercancel',()=>{pid=null;show(-1)});bd.addEventListener('pointerleave',()=>{if(pid===null&&ghost>=0)show(-1)});
bd.addEventListener('keydown',e=>{const n=E.n,d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!kbd||cur<0||cur>=n*n){if(d||e.key=='Enter'||e.key==' '){kbd=true;if(cur<0||cur>=n*n)cur=(n*n)>>1;e.preventDefault();board()}if(!d)return}
  if(d){e.preventDefault();const x=Math.max(0,Math.min(n-1,cur%n+d[0])),y=Math.max(0,Math.min(n-1,(cur/n|0)+d[1]));cur=y*n+x;board();bd.setAttribute('aria-label',coord(cur)+', '+['prazno','crni kamen','bijeli kamen'][E.at(cur)])}else if(e.key=='Enter'||e.key==' '){e.preventDefault();tap(cur)}});
addEventListener('keydown',()=>document.documentElement.classList.add('kb'),true);addEventListener('pointerdown',()=>document.documentElement.classList.remove('kb'),true);
bd.addEventListener('blur',()=>{if(kbd&&(G||T)){kbd=false;board()}});

function finish(win,by){stop();G.end={...G.end,win,by};if(G.lv&&!G.aid&&!G.cnt){const r=rec[G.lv]=rec[G.lv]||[0,0];r[win==G.me?0:1]++;G.cnt=true;ls('rec',rec)}save();render()}
const ACT={
  lv(i){opt.lv=+i;save();menu()},n(i){opt.n=+i;save();menu()},hand(i){opt.hand=+i;save();menu()},me(i){opt.me=+i;save();menu()},snd(){opt.snd=!opt.snd;save();G||T?render():menu();snd('m')},help(){opt.help=!opt.help;save();render()},
  learn(){lesson(learned>=LEK.length?0:learned)},next(){lesson(T.i+1)},prev(){lesson(T.i-1)},show(){hint=T.L.ok[0];board()},first(){opt.lv=1;opt.n=9;opt.hand=0;opt.me=1;start()},
  new(){start()},again(){Object.assign(opt,{lv:G.lv,n:G.n,hand:G.hand,me:G.me});start()},menu(){stop();G=T=null;save();render();scrollTo(0,0)},
  pass(){if(mine())commit(-1)},
  undo(){if(!G||G.end)return;stop();const h=G.hand?2:1,who=k=>(k%2?3-h:h),f=G.lv?k=>who(k)==G.me:()=>true;let k=G.mv.length-1;while(k>=0&&!f(k))k--;if(k<0)return think();G.mv.length=k;G.from=Math.min(G.from,k);G.aid=true;clean();save();render();think()},
  undoEnd(){G.end=null;G.cnt=true;G.aid=true;ACT.undo()},
  async hint(){if(!mine())return;const j=job;clean();busy='hint';G.aid=true;render();const r=await ask({type:'best',ms:1500,komi:komi(),...cfg()});if(j!=job)return;busy='';sync();if(r.move<0)note='Nema više korisnih poteza. Reci Dalje.';else{hint=r.move;note=`${coord(r.move)}: ${reason(r.move)}.`}save();render()},
  async own(){if(!mine())return;const j=job;clean();busy='own';render();const r=await ask({type:'own',k:800,...cfg()});if(j!=job)return;busy='';let b=0;terr=r.own.map(v=>{b+=v;return v>.4?1:v<-.4?2:0});b-=komi();const k=Math.round(Math.abs(b));note=k<2?'Vrlo izjednačeno.':(b>0?'Crni':'Bijeli')+` vodi za oko ${pl(k,'bod','boda','bodova')}. Kvadratići pokazuju čije će polje vjerojatno biti.`;render()},
  accept(){const s=E.score(dd,komi());finish(s.b>s.w?1:2,'bod')},resume(){G.end=null;G.from=G.mv.length;clean();save();render();think()},
  quit(){if(G.mv.length<=(G.lv&&(G.hand?2:1)!=G.me?1:0))return ACT.menu();if(!sure){sure=setTimeout(()=>{sure=0;if(G&&!G.end)render()},3000);return render()}clearTimeout(sure);const w=3-(G.lv?G.me:E.turn);clean();finish(w,'predaja')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACT[b.dataset.a](b.dataset.i)});
{const g=ls('game');if(g&&Array.isArray(g.mv)&&(!g.lv||BOTS[g.lv]))try{E.setup(g);G=g;if(g.end&&g.end.by!='predaja'){dd=g.end.dead||[];terr=E.score(dd,komi()).t}}catch{G=null}}
render();if(G){const m=G.mv;if(!G.end&&m.length-G.from>1&&m.at(-1)<0&&m.at(-2)<0)count();else think()}
