'use strict';
const $=s=>document.querySelector(s),E=DamaEngine(),bdEl=$('#bd'),sqEl=$('#sq');
const CROWN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l4.500 4L12 4l4.500 7L21 7l-2 10H5zM5 18.500h14V21H5z"/></svg>';
const cls=p=>(p>0?'w':'b')+(Math.abs(p)==2?' k':''),disc=p=>`<i>${Math.abs(p)==2?CROWN:''}</i>`,chip=p=>`<span class="pt ${cls(p)}">${disc(p)}</span>`;
const BOTS=[,['Pero','Tek uči pravila'],['Kata','Vidi samo idući potez'],['Stipe','Pazi, ali mu nešto promakne'],['Dora','Priprema zamke'],['Nona Mare','Igra damu cijeli život']];
const WHY={sve:'Svi kameni su uzeti.',blok:'Nema više mogućeg poteza.',ponavljanje:'Isti položaj ponovio se tri puta.',dame:'Predugo bez uzimanja i bez poteza kamenom.',predaja:'Partija je predana.'};
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('dama-'+k));localStorage.setItem('dama-'+k,JSON.stringify(v))}catch{return null}};
const opt=Object.assign({lv:2,fly:true,col:'w',snd:true},ls('opt')),rec=ls('rec')||{};
// G: {mv:[ključ], lv (0 = udvoje), me:0|1, fly, aid, end}
let G=null,flip=false,pre=[],hint=[],busy=false,job=0,sure=0,endOpen=false,focus=1,men=[],note='';
const save=()=>{ls('opt',opt);ls('game',G)},turn=()=>G.mv.length%2,mine=()=>G&&!G.end&&!busy&&(!G.lv||turn()==G.me);

let wk=null,wid=0;const wait=new Map();
function ask(q){return new Promise(ok=>{
  if(wk===null)try{const w=wk=new Worker(URL.createObjectURL(new Blob(['const E=('+DamaEngine+')();onmessage=e=>postMessage({id:e.data.id,r:E.handle(e.data)})'],{type:'text/javascript'})));
    w.onmessage=e=>{const f=wait.get(e.data.id);wait.delete(e.data.id);f&&f.ok(e.data.r)};w.onerror=()=>{wk=false;for(const f of wait.values())f.ok(DamaEngine().handle(f.q));wait.clear()}}catch{wk=false}
  const id=++wid;if(wk){wait.set(id,{ok,q});wk.postMessage({...q,id})}else setTimeout(()=>ok(DamaEngine().handle(q)),30)})}
let ac;function snd(k){if(!opt.snd)return;try{ac=ac||new AudioContext();ac.resume();const t=ac.currentTime,hit=(f,a,v,d)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t+a);o.frequency.exponentialRampToValueAtTime(f*.6,t+a+d);g.gain.setValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d);o.connect(g).connect(ac.destination);o.start(t+a);o.stop(t+a+d)};
  if(k=='x'){hit(420,0,.3,.07);hit(210,.04,.35,.1)}else if(k=='k'){hit(440,0,.25,.12);hit(660,.1,.25,.2)}else if(k=='end'){hit(392,0,.2,.25);hit(494,.14,.2,.25);hit(587,.28,.2,.4)}else hit(280,0,.35,.08)}catch{}}

// ---------- Ploča ----------
const cells=[];for(let i=0;i<64;i++){const c=document.createElement((i>>3)+(i&7)&1?'button':'span');if(c.tagName=='BUTTON')c.type='button';sqEl.append(c);cells.push(c)}
const ix=s=>flip?63-s:s,place=(el,s)=>{const i=ix(s);el.style.transform=`translate(${(i&7)*100}%,${(i>>3)*100}%)`};
const sync=()=>E.setup(G.mv,G.fly);
function rebuild(){ // figure se slažu iznova, potezi se animiraju zasebno
  for(const m of men)m.el.remove();men=[];for(let s=0;s<64;s++)if(E.bd[s]){const el=document.createElement('div');el.innerHTML=disc(E.bd[s]);bdEl.append(el);men.push({el,s,p:E.bd[s]});place(el,s)}
}
const left=()=>mine()?E.gen().filter(m=>pre.every((s,i)=>m.path[i]==s)):[];
function paint(){
  const L=left(),n=pre.length,to=n?new Set(L.map(m=>m.path[n])):new Set(),from=new Set(!n?L.map(m=>m.path[0]):[]),cap=L[0]?.c.length,was=G&&G.mv.length&&!n?G.mv.at(-1).split('-').map(Number):[];
  const gone=n>1&&L[0]?L[0].c.slice(0,n-1):[],cur=pre.at(-1);
  cells.forEach((c,i)=>{const s=ix(i);if(c.tagName!='BUTTON')return;const p=E.bd[s],h=hint.includes(s);
    c.className=[was.includes(s)?'was':'',h?'hint':'',to.has(s)?'to':'',from.has(s)?'can':''].join(' ').trim();c.tabIndex=i==focus?0:-1;
    c.setAttribute('aria-label','abcdefgh'[s&7]+(8-(s>>3))+(p?', '+(p>0?'bijel':'crn')+(Math.abs(p)==2?'a dama':'i kamen'):'')+(to.has(s)?', moguć potez':''))});
  for(const m of men)m.el.className='p '+cls(m.p)+(cap&&from.has(m.s)?' must':'')+(n&&m.s==cur?' sel':'')+(gone.includes(m.s)?' gone':'')+(m.now?' now':'');
  let t=note;if(!t&&G&&!G.end)t=busy=='hint'?'Tražim dobar potez':mine()&&n>1?'Nastavi uzimati':mine()&&cap?'Uzimanje je obavezno':!G.lv?(turn()?'Crni':'Bijeli')+' je na potezu':turn()==G.me?'Ti si na potezu':BOTS[G.lv][0]+' razmišlja';
  if(G&&G.end)t=title();if($('#msg').textContent!=t)$('#msg').textContent=t;
}
const title=()=>{const w=G.end.win;return w<0?'Neriješeno':!G.lv?(w?'Crni pobjeđuje':'Bijeli pobjeđuje'):w==G.me?'Pobjeda!':'Poraz'};
function frame(){
  const cnt=c=>men.filter(m=>(m.p<0)==!!c).length,row=c=>chip(c?-1:1)+`<div class="n">${!G.lv?(c?'Crni':'Bijeli'):c==G.me?'Ti':BOTS[G.lv][0]}<small>Na ploči: ${cnt(c)}</small></div>`;
  $('#top').innerHTML=row(flip?0:1);$('#bot').innerHTML=row(flip?1:0);
  $('#tools').innerHTML=`<a class="bt" href="../index.html">Sve igre</a><button class="bt" data-a="snd">Zvuk: ${opt.snd?'da':'ne'}</button>`;
  const L=!G.end,can=G.mv.length>(G.lv?G.me:0);
  $('#acts').innerHTML=L?`<button class="bt" data-a="hint"${mine()?'':' disabled'}>Savjet</button><button class="bt" data-a="undo"${can?'':' disabled'}>Vrati</button><button class="bt" data-a="quit">${sure?'Sigurno?':can?'Predaj':'Izbornik'}</button>`:`<button class="bt" data-a="again">Ponovno</button><button class="bt" data-a="menu">Izbornik</button>`;
  $('#end')?.remove();if(G.end&&endOpen){const d=document.createElement('div'),r=rec[G.lv];d.id='end';d.setAttribute('role','dialog');d.setAttribute('aria-label','Kraj partije');
    d.innerHTML=`<h2>${title()}</h2><p>${WHY[G.end.over]}${G.lv?G.aid?' Partija uz savjet ili vraćanje ne ulazi u rezultat.':` Rezultat protiv protivnika ${BOTS[G.lv][0]}: ${r[0]} : ${r[2]}${r[1]?`, neriješeno ${r[1]}`:''}.`:''}</p><button class="bt go" data-a="again">Igraj ponovno</button><button class="bt" data-a="look">Pogledaj ploču</button><button class="bt" data-a="menu">Izbornik</button>`;bdEl.append(d)}
}
function render(){$('#menu').hidden=!!G;$('#game').hidden=!G;if(!G)return menu();sync();rebuild();paint();frame()}
function menu(){
  const a=document.activeElement,k=a?.dataset?.a&&$('#menu').contains(a)?`[data-a="${a.dataset.a}"]${a.dataset.i?`[data-i="${a.dataset.i}"]`:''}`:'',b=(a,i,on,h)=>`<button data-a="${a}" data-i="${i}" aria-pressed="${on}">${h}</button>`;
  $('#menu').innerHTML=`<header><h1>Dama</h1><button class="bt" data-a="snd">Zvuk: ${opt.snd?'da':'ne'}</button><a class="bt" href="../index.html">Sve igre</a></header>
<section><h2>Protivnik</h2><div class="row" id="who">${[1,2,3,4,5,0].map(i=>b('lv',i,opt.lv==i,`<span><b>${i?BOTS[i][0]:'Udvoje'}</b><small>${i?BOTS[i][1]:'Na istom uređaju'}${rec[i]?`. ${rec[i][0]} : ${rec[i][2]}`:''}</small></span>`)).join('')}</div></section>
<section><h2>Pravila</h2><div class="row two">${b('fly',1,opt.fly,'<span><b>Leteća dama</b><small>Dama ide koliko želi dijagonalno, kamen uzima i unatrag</small></span>')+b('fly',0,!opt.fly,'<span><b>Klasična</b><small>Dama ide po jedno polje u svim smjerovima, kamen uzima samo naprijed</small></span>')}</div></section>
${opt.lv?`<section><h2>Tvoja boja</h2><div class="row three">${b('col','w',opt.col=='w',chip(1)+'<b>Bijela</b>')+b('col','b',opt.col=='b',chip(-1)+'<b>Crna</b>')+b('col','r',opt.col=='r','<b>Svejedno</b>')}</div></section>`:''}
<button class="bt go" data-a="new">Igraj</button><p>Bijeli počinje. Uzimanje je obavezno, i to do kraja niza. Kamen koji stigne do zadnjeg reda postaje dama. Gubi tko ostane bez kamena ili bez poteza.</p>`;
  if(k)$('#menu').querySelector(k)?.focus();
}

// ---------- Tijek ----------
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function start(lv,me,fly){job++;G={mv:[],lv,me,fly,aid:false,end:null};flip=!!me;pre=[];hint=[];busy=false;sure=0;endOpen=false;note='';save();render();think()}
// done: koliko je skokova igrač već sam odigrao na ploči
async function commit(m,done){
  const j=job,man=men.find(x=>x.s==(done?m.path[done]:m.path[0]));pre=[];hint=[];busy='move';sure=0;paint();
  for(let i=done+1;i<m.path.length;i++){man.now=false;man.el.classList.remove('now');man.s=m.path[i];place(man.el,man.s);snd(m.c.length?'x':'m');const g=men.find(x=>x.s==m.c[i-1]);if(g)g.el.classList.add('gone');await sleep(m.path.length>2?270:210);if(j!=job)return}
  sync();const u=E.key(m);E.make(E.gen().find(x=>E.key(x)==u));G.mv.push(u);busy=false;if(m.q!=m.p)snd('k');
  const s=E.status();if(s.over)return finish(s);save();rebuild();paint();frame();think();
}
function finish(e){job++;G.end=e;busy=false;pre=[];hint=[];endOpen=true;if(G.lv&&!G.aid){const r=rec[G.lv]=rec[G.lv]||[0,0,0];r[e.win<0?1:e.win==G.me?0:2]++;ls('rec',rec)}save();snd('end');render()}
async function think(){
  if(!G||G.end||!G.lv||turn()==G.me)return;const j=job,t=performance.now(),r=await ask({type:'play',level:G.lv,moves:G.mv.slice(),fly:G.fly});
  await sleep(Math.max(0,550+Math.random()*350-performance.now()+t));if(j!=job)return;sync();commit(E.gen().find(m=>E.key(m)==r.move),0);
}
// Dodir polja: odabir kamena ili sljedeći skok. Vraća true ako je potez napredovao.
function step(s,dropped){
  if(!mine())return false;const n=pre.length;let L=left();
  if(n){
    let hit=L.filter(m=>m.path[n]==s);
    if(!hit.length){const e=L.filter(m=>m.path.at(-1)==s);if(e.length==1&&!dropped){commit(e[0],n-1);return true}}
    if(hit.length){
      const man=men.find(m=>m.s==pre.at(-1));if(hit.some(m=>m.path.length==n+1)||hit.length==1&&hit[0].path.length==n+1){const m=hit.find(m=>m.path.length==n+1);if(dropped){man.el.classList.add('now');man.now=true;man.s=s;place(man.el,s);snd(m.c.length?'x':'m');commit(m,n)}else commit(m,n-1);return true}
      man.s=s;man.now=!!dropped;if(dropped)man.el.classList.add('now');place(man.el,s);pre.push(s);snd('x');paint();return true;
    }
    if(n>1)return false; // započeto uzimanje mora se dovršiti
  }
  pre=[];if(left().some(m=>m.path[0]==s))pre=[s];hint=[];note='';
  if(!pre.length&&E.bd[s]&&(E.bd[s]<0)==!!turn())note=E.gen()[0].c.length?'Moraš uzeti označenim kamenom':'Taj kamen se ne može pomaknuti';
  paint();return false;
}
const at=e=>{const r=bdEl.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);return x<0||y<0||x>7||y>7?-1:ix(y*8+x)};
let drag=null;
sqEl.addEventListener('pointerdown',e=>{if(!mine()||e.button||drag)return;const s=at(e);if(s<0)return;focus=ix(s);if(pre.at(-1)!=s&&step(s))return;if(pre.length&&pre.at(-1)==s){drag={id:e.pointerId,m:men.find(m=>m.s==s),x:e.clientX,y:e.clientY,on:false};sqEl.setPointerCapture(e.pointerId)}});
sqEl.addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id||!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.on=true;const r=bdEl.getBoundingClientRect(),q=r.width/16;drag.m.el.classList.add('drag');drag.m.el.style.transform=`translate(${e.clientX-r.left-q}px,${e.clientY-r.top-q}px)`});
const up=e=>{if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;if(!d.on)return;d.m.el.classList.remove('drag');const s=e.type=='pointerup'?at(e):-1;if(s>=0&&s!=d.m.s&&left().some(m=>m.path[pre.length]==s)&&step(s,true))return;place(d.m.el,d.m.s)};
sqEl.addEventListener('pointerup',up);sqEl.addEventListener('pointercancel',up);
sqEl.addEventListener('click',e=>{if(e.detail)return;const i=cells.indexOf(e.target);if(i>=0){focus=i;step(ix(i))}});
sqEl.addEventListener('keydown',e=>{const D={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!D)return;e.preventDefault();let x=(focus&7)+D[0],y=(focus>>3)+D[1];if(D[1])x+=x&1?-1:1;if(x<0||y<0||x>7||y>7)return;cells[focus].tabIndex=-1;focus=y*8+x;cells[focus].tabIndex=0;cells[focus].focus()});

const ACT={
  lv(i){opt.lv=+i;save();menu()},fly(i){opt.fly=i=='1';save();menu()},col(i){opt.col=i;save();menu()},snd(){opt.snd=!opt.snd;save();G?frame():menu();snd('m')},
  new(){start(opt.lv,!opt.lv||opt.col=='w'?0:opt.col=='b'?1:Math.random()*2|0,opt.fly)},again(){start(G.lv,G.lv?G.me^1:0,G.fly)},menu(){job++;G=null;busy=false;save();render()},look(){endOpen=false;frame()},
  undo(){if(G.end||G.mv.length<=(G.lv?G.me:0))return;job++;G.mv.length-=G.lv&&turn()==G.me?2:1;G.aid=true;busy=false;pre=[];hint=[];note='';save();render();think()},
  async hint(){if(!mine())return;const j=job;if(pre.length>1)return;pre=[];busy='hint';G.aid=true;paint();frame();const r=await ask({type:'best',ms:500,moves:G.mv.slice(),fly:G.fly});if(j!=job)return;busy=false;hint=r.move.split('-').map(Number);save();paint();frame()},
  quit(){if(G.mv.length<=(G.lv?G.me:0))return ACT.menu();if(!sure){sure=setTimeout(()=>{sure=0;if(G&&!G.end)frame()},3000);return frame()}clearTimeout(sure);sure=0;finish({over:'predaja',win:(G.lv?G.me:turn())^1})}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACT[b.dataset.a](b.dataset.i)});
{const g=ls('game');if(g&&Array.isArray(g.mv)&&(!g.lv||BOTS[g.lv]))try{E.setup(g.mv,g.fly);G=g;flip=!!g.me}catch{}}
render();think();
