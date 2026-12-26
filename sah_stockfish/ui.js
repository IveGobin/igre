'use strict';
const $=s=>document.querySelector(s),app=$('#app'),pan=$('#pan'),bdEl=$('#bd'),sqEl=$('#sq'),E=SahPravila(),HR='SLTDK';
const TYPES=['','pješak','skakač','lovac','top','dama','kralj'];

// ---------- Figure (vlastiti crteži) ----------
const BASE='M23 90q-1-11 8-14h38q9 3 8 14z',SHAPE=['',
 `<path d="M50 20a14 14 0 0 1 9.500 24.500q5 1.500 5 6h-7q1 15 10.500 22 7 5 7 17.500H25q0-12.500 7-17.500 9.500-7 10.500-22h-7q0-4.500 5-6A14 14 0 0 1 50 20z"/>`,
 `<path d="M31 78c-1-14 14-19 16-31-6 5-11 5-16 9-4 4-10 4-12-1-2-4-1-8 2-12l9-13c1-6 3-10 7-13l6 7c18-1 31 13 31 34 0 9-2 14-3 20z"/><path d="${BASE}"/><circle class="k" cx="38.500" cy="35" r="2.800"/>`,
 `<circle cx="50" cy="15" r="5.500"/><path d="M50 20c11 7 19 17 19 28 0 8-4 13-10 16l3 12H38l3-12c-6-3-10-8-10-16 0-11 8-21 19-28z"/><path d="${BASE}"/><path class="l" d="M50 34v16M42.500 42h15M40 65h20"/>`,
 `<path d="M27 19h11v8h7v-8h10v8h7v-8h11v20l-7 7 3 30H31l3-30-7-7z"/><path d="${BASE}"/><path class="l" d="M34 46h32"/>`,
 `<path d="M18 31l14 19 3-29 15 25 15-25 3 29 14-19-9 45H27z"/><path d="${BASE}"/><circle cx="17" cy="28" r="5"/><circle cx="35" cy="18" r="5"/><circle cx="65" cy="18" r="5"/><circle cx="83" cy="28" r="5"/><path class="l" d="M29 66h42"/>`,
 `<path d="M46 9h8v7h7v8h-7v9h-8v-9h-7v-8h7z"/><path d="M50 40c5-10 13-12 20-10 12 4 14 17 7 27-5 7-6 11-7 19H30c-1-8-2-12-7-19-7-10-5-23 7-27 7-2 15 0 20 10z"/><path d="${BASE}"/><path class="l" d="M50 41v20M30 66q20-7 40 0"/>`];
const COL=[['#fbfaf5','#48443f'],['#5a5652','#23211f']];
const pic=(p,c)=>{const[f,s]=COL[p>>3],l=p>>3?'#c9c4bb':s;return`<svg viewBox="0 0 100 100" aria-hidden="true"${c?` class="${c}"`:''}><g fill="${f}" stroke="${s}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${SHAPE[p&7].replaceAll('class="l"',`fill="none" stroke="${l}" stroke-width="3.500"`).replaceAll('class="k"',`fill="${l}" stroke="none"`)}</g></svg>`};

// ---------- Protivnici ----------
// Elo je UCI_Elo vrijednost koju Stockfish prima (1320-3190); 0 je puna snaga bez ograničenja.
const LO=1320,HI=3190,BOTS=[
 [1320,'Luka',1,'#c98b5b','Najslabija razina koju Stockfish nudi. Povremeno pogriješi, ali kažnjava previde.'],
 [1450,'Ema',1,'#d7a441','Solidna igra uz pokoju lošu odluku.'],
 [1600,'Ante',2,'#6f9fc4','Rijetko ostavi figuru nebranjenu.'],
 [1750,'Petra',2,'#a886c4','Dobro vidi taktiku i strpljivo čeka priliku.'],
 [1900,'Marin',3,'#5fa8a0','Jak igrač koji mali plus zna pretvoriti u pobjedu.'],
 [2100,'Dora',3,'#cf7a86','Griješi rijetko i u sitnicama.'],
 [2300,'Filip',4,'#8794a8','Za pobjedu ti treba gotovo čista partija.'],
 [2600,'Klara',4,'#c2743f','Računa duboko i ne oprašta netočnosti.'],
 [2900,'Viktor',5,'#7d8fd1','Pogreške su mu iznimka.'],
 [0,'Stockfish',6,'#b9a24e','Bez ograničenja, najjače što engine može. Remi je velik uspjeh.']];
const bot=l=>BOTS.find(b=>b[0]==l)||[l,'Stockfish',5,'#6287aa','Snaga točno po tvojoj mjeri.'],okLv=l=>l===0||Number.isInteger(l)&&l>=LO&&l<=HI,lvT=l=>l||'puna snaga';
const avatar=b=>`<span class="av" style="background:${b[3]}">${pic(b[2])}</span>`,ME=`<span class="av" style="background:#8a857d">${pic(9)}</span>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Igrač boje c: [ime, dodatak, sličica]. Kod uvezene partije imena dolaze iz PGN-a.
const who=c=>{if(c==G.me&&!(G.imp&&!G.imp.ja))return['Ti','',ME];if(G.imp)return[esc(G.imp.n[c]),'',c==G.me?ME:avatar(BOTS[2])];const b=bot(G.lv);return[b[1],`(${lvT(b[0])})`,avatar(b)]};
const TCS=[['Bez sata',0,0],['3 min',180,0],['5 min',300,0],['10 min',600,0],['15 + 10',900,10]];
const WHY={mat:'šah-mat',pat:'pat',materijal:'nedovoljno figura za mat',ponavljanje:'isti položaj tri puta',50:'50 poteza bez uzimanja i pješaka',predaja:'predaja',uvoz:'uvezena partija',vrijeme:'isteklo vrijeme'};

// ---------- Stanje ----------
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('sahsf-'+k));localStorage.setItem('sahsf-'+k,JSON.stringify(v))}catch{return null}};
const opt=Object.assign({lv:1320,col:'w',tc:0,snd:true},ls('opt')),rec=ls('rec')||{};
if(!okLv(opt.lv))opt.lv=1320;
let G=null,imp=null,view=0,flip=false,sel=-1,targets=[],arrows=[],marks=new Set(),R=null,endOpen=false,busy='',focus=4,sure=0;
// G: {mv:[uci], lv, me:0|1, tc, clk:[ms,ms], aid, end:{over,win}|null, imp:{n:[bijeli,crni],ja,res}|undefined}
// imp: null ili tekst u polju za uvoz PGN-a
const saveOpt=()=>ls('opt',opt),saveG=()=>ls('game',G);
const live=()=>G&&!G.end,myTurn=()=>live()&&G.mv.length%2==G.me&&view==G.mv.length;

// ---------- Stockfish u pozadini ----------
// Cijeli engine je u window.SF (stockfish-ugradeni.js). Worker ga dobiva preko Bloba, a wasm preko
// zamijenjenog fetcha, pa ništa ne učitava s diska i radi i s file://.
let wk=null,run=null,dead=false,fresh=true;const queue=[];
function sfFail(){dead=true;run=null;queue.length=0;busy='';if(R&&!R.done){job++;R=null}render()}
function spawn(){
  const pre=`{const b=atob('${SF.wasm}'),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);self.fetch=async()=>new Response(a,{headers:{'Content-Type':'application/wasm'}})}\n`;
  const u=URL.createObjectURL(new Blob([pre,SF.js],{type:'text/javascript'}));wk=new Worker(u);SF.wasm=SF.js='';
  wk.onerror=sfFail;wk.onmessage=e=>{
    const t=String(e.data);if(!run)return;
    if(t.startsWith('info ')){const m=/ score (cp|mate) (-?\d+)\b(?! (?:upper|lower)bound)/.exec(t);if(m&&!/ multipv ([2-9]|\d\d)/.test(t)){const v=+m[2];run.score=m[1]=='cp'?v:v>0?E.MATE-2*v+1:-E.MATE-2*v}}
    else if(t.startsWith('bestmove ')){const r=run;run=null;pump();r.ok({move:t.split(' ')[1],score:r.score})}};
}
function pump(){
  if(run||dead||!queue.length)return;
  if(!wk){if(!window.SF){addEventListener('sf',pump,{once:true});return}try{spawn()}catch{sfFail();return}}
  run=queue.shift();const{lv,ms,moves}=run,say=c=>wk.postMessage(c);
  if(fresh){fresh=false;say('ucinewgame')}
  say('setoption name UCI_LimitStrength value '+!!lv);if(lv)say('setoption name UCI_Elo value '+lv);
  say('position startpos'+(moves.length?' moves '+moves.join(' '):''));say('go movetime '+Math.round(ms));
}
// lv 0 je puna snaga; ocjena je u stotinkama pješaka, iz perspektive igrača na potezu.
function ask(moves,ms,lv=0){
  E.setup(moves);if(!E.legal().length)return Promise.resolve({move:'',score:E.inCheck()?-E.MATE:0});
  return new Promise(ok=>{queue.push({moves,ms,lv,ok,score:0});pump()});
}
let job=0; // svaka promjena partije poništava odgovore koji još stižu
const cancel=()=>{job++;busy='';queue.length=0};

// ---------- Zvuk ----------
let ac;function snd(k){if(!opt.snd)return;try{ac=ac||new AudioContext();ac.resume();const t=ac.currentTime;
  const hit=(f,at,v,d)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t+at);o.frequency.exponentialRampToValueAtTime(f*.55,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(g).connect(ac.destination);o.start(t+at);o.stop(t+at+d)};
  if(k=='x'){hit(520,0,.3,.07);hit(240,.035,.35,.1)}else if(k=='+'){hit(700,0,.25,.1);hit(900,.09,.2,.12)}else if(k=='end'){hit(440,0,.2,.25);hit(550,.14,.2,.25);hit(660,.28,.2,.4)}else hit(330,0,.35,.08)}catch{}}

// ---------- Ploča ----------
const cells=[];for(let i=0;i<64;i++){const b=document.createElement('button');b.type='button';sqEl.append(b);cells.push(b)}
const sqOf=i=>{const x=i&7,y=i>>3;return flip?y*16+7-x:(7-y)*16+x},ix=s=>flip?(s>>4)*8+7-(s&7):(7-(s>>4))*8+(s&7);
const place=(el,s)=>{const i=ix(s);el.style.transform=`translate(${(i&7)*100}%,${(i>>3)*100}%)`};
let men=[]; // {el,p,s}
function syncMen(now){
  const b=E.board(),want=[];for(let s=0;s<120;s++)if(!(s&136)&&b[s])want.push({p:b[s],s});
  const keep=[],free=men.slice();
  const take=f=>{const i=free.findIndex(f);return i<0?null:free.splice(i,1)[0]};
  const rest=want.filter(w=>{const m=take(m=>m.s==w.s&&m.p==w.p);if(m)keep.push(m);return!m});
  for(const w of rest){
    let m=null,d=99;for(const x of free)if(x.p==w.p){const q=Math.abs((x.s>>4)-(w.s>>4))+Math.abs((x.s&7)-(w.s&7));if(q<d){d=q;m=x}}
    if(m)free.splice(free.indexOf(m),1);else{const el=document.createElement('div');el.className='p now';el.innerHTML=pic(w.p);bdEl.append(el);m={el,p:w.p}}
    m.s=w.s;keep.push(m);
  }
  for(const m of free)m.el.remove();men=keep;
  for(const m of men){if(now)m.el.classList.add('now');place(m.el,m.s)}
  void bdEl.offsetWidth;for(const m of men)m.el.classList.remove('now');
}
const inv=u=>[E.sq(u.slice(0,2)),E.sq(u.slice(2,4))];
function paint(){
  E.setup(G?G.mv.slice(0,view):[]);
  const mv=G?G.mv:[],last=view?inv(mv[view-1]):[],b=E.board(),chk=E.inCheck()?E.king:-1,mt=myTurn();
  cells.forEach((c,i)=>{const s=sqOf(i),x=i&7,y=i>>3,p=b[s],t=targets.find(m=>(m>>7&127)==s);
    c.className=[((s>>4)+(s&7))%2?'':'d',last.includes(s)?'last':'',s==sel?'sel':'',marks.has(s)?'mk':'',s==chk?'chk':'',t!==undefined?'to'+(t>>17&1?' x':''):'',mt&&p&&p>>3==G.me?'c':''].join(' ').trim();
    c.innerHTML=(x?'':`<s class="r">${(s>>4)+1}</s>`)+(y<7?'':`<s class="f">${'abcdefgh'[s&7]}</s>`);
    c.tabIndex=i==focus?0:-1;c.setAttribute('aria-label',E.nm(s)+(p?`, ${p>>3?'crni':'bijeli'} ${TYPES[p&7]}`.replace(/(crni|bijeli) dama/,(_,a)=>a=='crni'?'crna dama':'bijela dama'):'')+(t!==undefined?', moguć potez':''))});
  const C=s=>{const i=ix(s);return[(i&7)*10+5,(i>>3)*10+5]};
  $('#ar').innerHTML=arrows.map(([a,z,col])=>{const[x,y]=C(a),[u,v]=C(z),l=Math.hypot(u-x,v-y)||1,dx=(u-x)/l,dy=(v-y)/l,e=l-3.4,hx=x+dx*e,hy=y+dy*e;
    return`<g fill="${col}" opacity=".82"><path d="M${x+dx*3-dy*.9} ${y+dy*3+dx*.9}L${hx-dy*.9} ${hy+dx*.9}L${hx-dy*2.4} ${hy+dx*2.4}L${u} ${v}L${hx+dy*2.4} ${hy-dx*2.4}L${hx+dy*.9} ${hy-dx*.9}L${x+dx*3+dy*.9} ${y+dy*3-dx*.9}z"/></g>`}).join('');
}
const fmt=ms=>{ms=Math.max(0,ms);if(ms<20000)return(Math.floor(ms/100)/10).toFixed(1).replace('.',',').padStart(4,'0');const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function strips(){
  if(!G)return;const b=E.board(),n=[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],V=[0,1,3,3,5,9,0];for(let s=0;s<120;s++)if(!(s&136)&&b[s])n[b[s]>>3][b[s]&7]++;
  const mat=c=>n[c].reduce((a,k,t)=>a+k*V[t],0),side=c=>{let h='';[0,8,2,2,2,1].forEach((k,t)=>{const m=t?k-n[c^1][t]:0;for(let i=0;i<m;i++)h+=pic(t|(c^1)<<3,(i==m-1?'e':'')+(c?'':' k'))});const d=mat(c)-mat(c^1);return h+(d>0?`<i>+${d}</i>`:'')};
  const row=c=>{const[n,x,av]=who(c),th=live()&&c!=G.me&&G.mv.length%2==c;return av+`<div class="t"><b>${n}${x||th?` <span>${x}${th?dead?' ne odgovara':' razmišlja…':''}</span>`:''}</b><div class="cap">${side(c)}</div></div>`+(G.tc?`<div class="clk" data-c="${c}"></div>`:'')};
  $('#wt').innerHTML=row(flip?0:1);$('#wb').innerHTML=row(flip?1:0);clocks();
}
function clocks(){if(!G||!G.tc)return;const t=G.mv.length%2;document.querySelectorAll('.clk').forEach(e=>{const c=+e.dataset.c;e.textContent=fmt(G.clk[c]);e.className='clk'+(live()&&t==c?' on':'')+(G.clk[c]<20000?' low':'')})}

// ---------- Prikaz ----------
const IC={first:'M18 6l-6 6 6 6M8 6v12',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',end:'M6 6l6 6-6 6M16 6v12',flip:'M7 4v14M7 4L3.500 8M7 4l3.500 4M17 20V6M17 20l3.500-4M17 20l-3.500-4',on:'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',off:'M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const head=t=>`<header><h1>${t}</h1>${G?`<button class="ib" data-a="flip" title="Okreni ploču" aria-label="Okreni ploču">${ic('flip')}</button>`:''}<button class="ib" data-a="snd" aria-pressed="${opt.snd}" title="Zvuk" aria-label="Zvuk">${ic(opt.snd?'on':'off')}</button><a class="ib" href="../index.html">Sve igre</a></header>`;
const SAN=()=>{if(SAN.n==G.mv.length&&SAN.g==G)return SAN.v;const o=[];E.load();for(const u of G.mv){const m=E.find(u);o.push(E.san(m,HR));E.make(m)}SAN.n=o.length;SAN.g=G;return SAN.v=o};
const MARK=['★','?!','?','??'],NAME=['Najbolji potez','Nepreciznost','Pogreška','Gruba greška'];
function moveList(){
  const s=SAN();if(!s.length)return`<p class="none">${G.me?'Protivnik počinje.':'Ti si na potezu.'}</p>`;let h='';
  const bt=i=>{if(i>=s.length)return'';const q=R&&R.done?R.cls[i]:-1;return`<button data-v="${i+1}" class="${view==i+1?'cur':''}">${s[i]}${q>=0?`<em class="q${q}" title="${NAME[q]}">${MARK[q]}</em>`:''}</button>`};
  for(let i=0;i<s.length;i+=2)h+=`<div class="rw"><span>${i/2+1}.</span>${bt(i)}${bt(i+1)}</div>`;return h;
}
const nav=()=>`<div class="nav">${[['first','Na početak',0],['prev','Potez natrag',view-1],['next','Potez naprijed',view+1],['end','Na kraj',G.mv.length]].map(([k,t,v])=>`<button data-v="${v}" title="${t}" aria-label="${t}"${v<0||v>G.mv.length||v==view?' disabled':''}>${ic(k)}</button>`).join('')}</div>`;
const pickBox=()=>{const b=bot(opt.lv),r=rec[opt.lv];return`${avatar(b)}<div><b>${b[1]} (${lvT(b[0])})</b><p>${b[4]}</p>${r?`<p>Tvoj rezultat: ${r[0]} pobjeda, ${r[1]} remija, ${r[2]} poraza</p>`:''}</div>`};
const DEAD='<p class="none" role="alert">Stockfish se nije pokrenuo. Osvježi stranicu ili probaj u novijem pregledniku.</p>';
function panel(){
  const old=$('#mv'),keep=document.activeElement&&pan.contains(document.activeElement)?document.activeElement:null,key=keep&&(keep.dataset.a?`[data-a="${keep.dataset.a}"]${keep.dataset.i?`[data-i="${keep.dataset.i}"]`:''}`:keep.title&&`[title="${keep.title}"]`);
  app.className=!G?'setup':R?'rev':'';
  if(!G){
    if(imp!==null){
      pan.innerHTML=head('Uvoz PGN-a')+`<div class="body imp"><label for="pg">Zalijepi partiju</label><textarea id="pg" spellcheck="false" placeholder="1. e4 e5 2. Nf3 Nc6 …"></textarea><p class="err" role="alert"></p></div><div class="foot"><button class="go" data-a="load">Analiziraj</button><button class="alt" data-a="unimp">Natrag</button></div>`;
      const t=$('#pg');t.value=imp;t.oninput=()=>imp=t.value;return;
    }
    pan.innerHTML=head('Šah Stockfish')+`<div class="body">${dead?DEAD:''}<div class="pick">${pickBox()}</div>
<div class="bots" role="group" aria-label="Protivnik">${BOTS.map(b=>`<button data-a="lv" data-i="${b[0]}" aria-pressed="${b[0]==opt.lv}" aria-label="${b[1]}, ${lvT(b[0])}">${avatar(b)}${b[0]||'Max'}</button>`).join('')}</div>
<div class="elo"><label for="elo">Točan Elo <output>${lvT(opt.lv)}</output></label><input id="elo" type="range" min="${LO}" max="${HI}" step="10" value="${opt.lv||HI}"><p>Mjereno među računalima, ne među ljudima.</p></div>
<div class="g"><h2>Igraš s</h2><div class="seg">${[['w','Bijelim',pic(6)],['r','Nasumično','<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12L82 30v38L50 88 18 68V30z" fill="#8a857d"/><text x="50" y="67" text-anchor="middle" font-size="46" font-weight="800" fill="#fff">?</text></svg>'],['b','Crnim',pic(14)]].map(([k,t,p])=>`<button data-a="col" data-i="${k}" aria-pressed="${opt.col==k}" aria-label="${t}" title="${t}">${p}</button>`).join('')}</div></div>
<div class="g"><h2>Vrijeme po igraču</h2><div class="seg">${TCS.map((t,i)=>`<button data-a="tc" data-i="${i}" aria-pressed="${opt.tc==i}">${t[0]}</button>`).join('')}</div></div><button class="alt" data-a="imp">Uvezi PGN</button><p class="src">Pokreće <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">Stockfish.js 19</a>, licenca <a href="COPYING.txt" target="_blank">GPLv3</a></p></div>
<div class="foot"><button class="go" data-a="new">Igraj</button></div>`;
  }else if(R&&!R.done){
    pan.innerHTML=head('Analiza')+`<div id="say"><p>Pregledavam poteze</p><progress max="${G.mv.length+1}" value="${R.ev.length}"></progress></div><div id="mv">${moveList()}</div><div class="foot">${nav()}<button class="alt" data-a="stopR">Prekini</button></div>`;
  }else if(R){
    const cnt=(c,q)=>R.cls.filter((x,i)=>i%2==c&&x==q).length,m=G.me;
    pan.innerHTML=head('Analiza')+`<div id="say">${say()}</div><div id="sum"><table><tr><th></th><th>${who(m)[0]}</th><th>${who(m^1)[0]}</th></tr><tr class="big"><td>Preciznost</td><td>${R.acc[m]}</td><td>${R.acc[m^1]}</td></tr>${[0,1,2,3].map(q=>`<tr><td><b class="q${q}">${MARK[q]}</b> ${['Najbolji potezi','Nepreciznosti','Pogreške','Grube greške'][q]}</td><td>${cnt(m,q)}</td><td>${cnt(m^1,q)}</td></tr>`).join('')}</table></div>
<div id="mv">${moveList()}</div><div class="foot">${nav()}<div class="acts" style="grid-template-columns:1fr 1fr"><button class="alt" data-a="pgn">Kopiraj PGN</button><button class="alt" data-a="setup">Nova partija</button></div></div>`;
  }else{
    const L=live(),my=G.mv.length%2==G.me,cu=G.mv.length>G.me;
    pan.innerHTML=head(L?'Partija':'Kraj partije')+`${dead?DEAD:''}<div id="mv">${moveList()}</div><div class="foot">${nav()}${L?`<div class="acts"><button class="alt" data-a="hint"${my&&!busy&&!dead?'':' disabled'}>${busy=='hint'?'Tražim':'Savjet'}</button><button class="alt" data-a="undo"${cu?'':' disabled'}>Vrati</button><button class="alt" data-a="quit">${sure?'Sigurno?':cu?'Predaj':'Odustani'}</button></div>`
      :`<button class="go" data-a="rev"${G.mv.length&&!dead?'':' disabled'}>Analiziraj partiju</button><div class="acts" style="grid-template-columns:${G.imp?'1fr':'1fr 1fr'}">${G.imp?'':'<button class="alt" data-a="again">Revanš</button>'}<button class="alt" data-a="setup">Nova partija</button></div>`}</div>`;
  }
  const m=$('#mv'),c=m&&m.querySelector('.cur');if(m&&old){m.scrollTop=old.scrollTop;m.scrollLeft=old.scrollLeft}
  if(c){const a=c.getBoundingClientRect(),z=m.getBoundingClientRect();if(a.top<z.top+4||a.bottom>z.bottom-4)m.scrollTop+=a.top-z.top-z.height/2;if(a.left<z.left||a.right>z.right)m.scrollLeft+=a.left-z.left-z.width/2}
  if(key){const e=pan.querySelector(key);if(e&&!e.disabled)e.focus({preventScroll:true})}
}
const TITLE=e=>e.win<0?'Remi':e.win==G.me?'Pobjeda!':'Poraz';
function endCard(){
  $('#end')?.remove();if(!endOpen||!G||!G.end)return;const d=document.createElement('div');d.id='end';d.setAttribute('role','dialog');d.setAttribute('aria-label','Kraj partije');
  const r=rec[G.lv]||[0,0,0];
  d.innerHTML=`<button class="x" data-a="close" aria-label="Zatvori">×</button><h2>${TITLE(G.end)}</h2><p>${WHY[G.end.over][0].toUpperCase()+WHY[G.end.over].slice(1)}. ${G.aid?'Partija uz savjet ili vraćanje ne ulazi u rezultat.':`${bot(G.lv)[1]} (${lvT(G.lv)}): ${r[0]} pobjeda, ${r[1]} remija, ${r[2]} poraza.`}</p>${G.mv.length?'<button class="go" data-a="rev">Analiziraj partiju</button>':''}<button class="alt" data-a="again">Revanš</button><button class="alt" data-a="setup">Nova partija</button>`;
  bdEl.append(d);
}
function render(now){E.setup(G?G.mv.slice(0,view):[]);syncMen(now);paint();strips();panel();E.setup(G?G.mv.slice(0,view):[]);evalBar();endCard()}
function go(v){if(!G)return;view=Math.max(0,Math.min(G.mv.length,v));clearSel();revArrow();render()}
function clearSel(){sel=-1;targets=[];arrows=[];marks.clear();closePro()}

// ---------- Tijek partije ----------
function start(lv,me){cancel();fresh=true;const t=TCS[opt.tc];G={mv:[],lv,me,tc:opt.tc,clk:[t[1]*1000,t[1]*1000],aid:false,end:null};R=null;endOpen=false;sure=0;view=0;flip=!!me;clearSel();saveG();render(true);think()}
function commit(u,drop){
  E.setup(G.mv);const m=E.find(u);if(!m)return;const c=G.mv.length%2,cap=m>>17&1,txt=E.san(m,HR);E.make(m);G.mv.push(u);
  if(G.tc&&G.mv.length>1)G.clk[c]+=TCS[G.tc][2]*1000;stamp=performance.now();
  const s=E.status(),chk=E.inCheck();clearSel();view=G.mv.length;sure=0;
  if(s.over)G.end=s;else snd(chk?'+':cap?'x':'m');
  $('#live').textContent=(c==G.me?'Ti: ':bot(G.lv)[1]+': ')+txt;
  if(drop){const p=men.find(x=>x.s==inv(u)[0]);if(p){p.el.classList.add('now');place(p.el,inv(u)[1]);void p.el.offsetWidth}}
  if(G.end)finish();else{saveG();render();think()}
}
function finish(){cancel();if(!G.aid){const r=rec[G.lv]=rec[G.lv]||[0,0,0];r[G.end.win<0?1:G.end.win==G.me?0:2]++;ls('rec',rec)}clearSel();view=G.mv.length;endOpen=true;saveG();snd('end');render();$('#live').textContent=TITLE(G.end)+', '+WHY[G.end.over]}
// Stockfish računa najviše sekundu, a potez se pokaže nakon 3-10 s. Na sat čeka kraće kad vrijeme curi.
async function think(){
  if(!live()||G.mv.length%2==G.me)return;const j=job,g=G,t0=performance.now(),left=G.tc?G.clk[G.me^1]:1/0,mv=G.mv.slice();
  E.setup(mv);const L=E.legal(),b=mv.length<8?E.book(mv):'';
  const r=b?{move:b}:L.length==1?{move:E.uci(L[0])}:await ask(mv,Math.max(20,Math.min(1000,left/60)),G.lv);
  if(j!=job||g!=G)return;const d=Math.min(3000+7000*Math.random()**1.7,left/30);
  setTimeout(()=>{if(j==job&&g==G&&live())commit(r.move)},Math.max(0,d-(performance.now()-t0)));
}
let stamp=performance.now();
setInterval(()=>{const n=performance.now(),d=n-stamp;stamp=n;if(!live()||!G.tc||!G.mv.length)return;const c=G.mv.length%2;G.clk[c]-=d;
  if(G.clk[c]<=0){G.clk[c]=0;E.setup(G.mv);G.end={over:'vrijeme',win:E.onlyKing(c^1)?-1:c^1};finish();return}clocks()},100);
addEventListener('pagehide',()=>{if(G)saveG()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G)saveG()});

// ---------- Analiza ----------
const win=cp=>100/(1+Math.exp(-.00368*Math.max(-1500,Math.min(1500,cp))));
async function review(){
  if(dead)return;cancel();const j=job;endOpen=false;R={ev:[],best:[],cls:[],acc:[0,0],done:false};view=G.mv.length;clearSel();render();
  for(let i=0;i<=G.mv.length;i++){
    const r=await ask(G.mv.slice(0,i),200);if(j!=job)return;
    let v=r.score;if(i==G.mv.length&&G.end&&G.end.win<0&&G.end.over!='vrijeme'&&G.end.over!='uvoz')v=0;R.ev.push(i%2?-v:v);R.best.push(r.move);
    const p=pan.querySelector('progress');if(p)p.value=i+1;
  }
  const a=[[],[]];G.mv.forEach((u,i)=>{const s=i%2?-1:1,d=u==R.best[i]?0:Math.max(0,win(s*R.ev[i])-win(s*R.ev[i+1]));R.cls.push(u==R.best[i]?0:d>=15?3:d>=10?2:d>=5?1:-1);a[i%2].push(Math.max(0,Math.min(100,103.17*Math.exp(-.04354*d)-3.17)))});
  R.acc=a.map(x=>x.length?(x.reduce((p,q)=>p+q,0)/x.length).toFixed(1).replace('.',','):'–');R.done=true;view=0;
  const f=R.cls.findIndex((q,i)=>i%2==G.me&&q>1);go(f<0?G.mv.length:f+1);
}
const evTxt=v=>Math.abs(v)>E.MATE-200?'M'+Math.ceil((E.MATE-Math.abs(v))/2):(Math.abs(v)/100).toFixed(1).replace('.',',');
function say(){
  if(!view)return'<p>Početni položaj. Kreni strelicama kroz partiju.</p>';const i=view-1,q=R.cls[i],s=SAN()[i];
  if(q==0)return`<p><b class="q0">Najbolji potez.</b> ${s}</p>`;
  E.setup(G.mv.slice(0,i));const b=E.san(E.find(R.best[i]),HR);
  return q>0?`<p><b class="q${q}">${NAME[q]}:</b> ${s}. Bolje je bilo <b>${b}</b>.</p>`:`<p>${s} je dobar potez. Prvi izbor bio je ${b}.</p>`;
}
function revArrow(){if(R&&R.done&&view&&R.cls[view-1]!=0)arrows=[[...inv(R.best[view-1]),'#4f9d3a']]}
function evalBar(){
  const e=$('#ev');e.hidden=!R;if(!R)return;const v=R.ev[view]??0,h=Math.abs(v)>E.MATE-200?(v>0?100:0):Math.max(4,Math.min(96,win(v))),b=e.querySelector('b'),w=v>=0;e.className=flip?'f':'';e.querySelector('i').style.height=h+'%';
  b.textContent=R.ev[view]===undefined?'':G.mv.length==view&&G.end?.over=='mat'?'#':evTxt(v);b.className=(w?'':'d ')+(w==flip?'top':'');
}

// ---------- Unos ----------
let pro=null;
function closePro(){$('#pro')?.remove();$('#veil')?.remove();pro=null}
function pick(s){E.setup(G.mv);const p=E.board()[s];if(p&&p>>3==G.me){sel=s;targets=E.legal().filter(m=>(m&127)==s);return true}sel=-1;targets=[];return false}
function tryMove(to,drop){
  const c=targets.filter(m=>(m>>7&127)==to);if(!c.length)return false;
  if(c.length==1){commit(E.uci(c[0]),drop);return true}
  const x=ix(to)&7,v=document.createElement('div'),d=document.createElement('div');v.id='veil';d.id='pro';d.setAttribute('role','dialog');d.setAttribute('aria-label','Promocija pješaka');d.style.left=x*12.5+'%';d.style[ix(to)<8?'top':'bottom']='0';
  d.innerHTML=[5,2,4,3].map(t=>`<button data-p="${t}" aria-label="${TYPES[t]}">${pic(t|G.me<<3)}</button>`).join('');pro=c;bdEl.append(v,d);d.firstChild.focus();
  d.onclick=e=>{const b=e.target.closest('button');if(b){const m=pro.find(m=>(m>>14&7)==b.dataset.p);closePro();commit(E.uci(m))}};v.onpointerdown=e=>{e.stopPropagation();clearSel();render()};return true;
}
const at=e=>{const r=bdEl.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);return x<0||y<0||x>7||y>7?-1:sqOf(y*8+x)};
let drag=null,rc=-1;
sqEl.addEventListener('pointerdown',e=>{
  if(!G)return;const s=at(e);if(e.button==2){rc=s;return}if(e.button||drag)return;
  if(live()&&view<G.mv.length){go(G.mv.length);return}
  if(marks.size||arrows.length&&!R){marks.clear();arrows=[]}
  if(!myTurn()){paint();return}
  if(sel>=0&&s!=sel&&tryMove(s))return;
  const was=sel==s;focus=ix(s);
  if(pick(s)){const m=men.find(m=>m.s==s);drag={m,s,was,id:e.pointerId,x:e.clientX,y:e.clientY,on:false};sqEl.setPointerCapture(e.pointerId)}
  paint();
});
sqEl.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!=drag.id)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
  const r=bdEl.getBoundingClientRect(),q=r.width/8;drag.on=true;drag.m.el.classList.add('drag');drag.m.el.style.transform=`translate(${e.clientX-r.left-q/2}px,${e.clientY-r.top-q/2}px)`;
  const s=at(e);cells.forEach((c,i)=>c.classList.toggle('ov',sqOf(i)==s));
});
const drop=e=>{
  if(e.button==2&&rc>=0){const s=at(e);if(s>=0&&G){if(s==rc)marks.has(s)?marks.delete(s):marks.add(s);else{const i=arrows.findIndex(a=>a[0]==rc&&a[1]==s);i<0?arrows.push([rc,s,'#e8a22d']):arrows.splice(i,1)}paint()}rc=-1;return}
  if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;d.m.el.classList.remove('drag');cells.forEach(c=>c.classList.remove('ov'));
  const s=e.type=='pointercancel'?-1:at(e);
  if(d.on){if(s>=0&&s!=d.s&&myTurn()&&tryMove(s,true)){if(pro)place(d.m.el,s);return}place(d.m.el,d.s)}
  else if(d.was){sel=-1;targets=[]}
  paint();
};
sqEl.addEventListener('pointerup',drop);sqEl.addEventListener('pointercancel',drop);bdEl.addEventListener('contextmenu',e=>e.preventDefault());
sqEl.addEventListener('click',e=>{if(e.detail)return;const i=cells.indexOf(e.target.closest('button'));if(i<0||!myTurn())return;focus=i;const s=sqOf(i);if(sel>=0&&s!=sel&&tryMove(s))return;if(sel==s){sel=-1;targets=[]}else pick(s);paint()});
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!G)return;const D={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key];
  if(e.key=='Escape'){if(endOpen){endOpen=false;endCard()}else{clearSel();render()}return}
  if(!D||$('#pro'))return;e.preventDefault();
  if(sqEl.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')){const x=(focus&7)+(Math.abs(D)==1?D:0),n=focus+D;if(x>=0&&x<8&&n>=0&&n<64){focus=n;paint();cells[n].focus()}return}
  go(D==-8?0:D==8?G.mv.length:view+D);
});
function pgn(){
  E.load();const s=G.mv.map(u=>{const m=E.find(u),t=E.san(m);E.make(m);return t}),r=G.imp?G.imp.res:!G.end?'*':G.end.win<0?'1/2-1/2':G.end.win?'0-1':'1-0',b=bot(G.lv),o=b[1]+' ('+lvT(b[0])+')';
  const n=(G.imp?G.imp.n:G.me?[o,'Ja']:['Ja',o]).map(x=>x.replace(/["\\]/g,''));
  return`[Event "Moje igre: Šah Stockfish"]\n[White "${n[0]}"]\n[Black "${n[1]}"]\n[Result "${r}"]\n\n${s.map((t,i)=>(i%2?'':i/2+1+'. ')+t).join(' ')} ${r}\n`;
}
// Čita prvu partiju iz PGN-a. Razumije engleske (NBRQK) i hrvatske (SLTDK) oznake figura.
function readPgn(txt){
  const tag={};let s=txt.replace(/^\uFEFF/,'').replace(/^[ \t]*\[(\w+)\s+"((?:\\.|[^"\\])*)"\][ \t]*$/gm,(_,k,v)=>{if(!(k in tag))tag[k]=v.replace(/\\(.)/g,'$1');return''});
  if(tag.FEN)throw Error('Partije koje ne kreću iz početnog položaja nisu podržane.');
  s=s.replace(/\{[^}]*\}/g,' ').replace(/;.*$/gm,' ');for(let o;o!=s;){o=s;s=s.replace(/\([^()]*\)/g,' ')}
  s=s.replace(/\$\d+/g,' ').replace(/e\.p\./g,' ').replace(/\d+\s*\.+|…/g,' ');
  const mv=[];let res='';E.load();
  for(const t of s.split(/\s+/)){
    if(/^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(t)){res=t=='½-½'?'1/2-1/2':t;break}
    const c=t.replace(/[+#!?=]/g,'').replace(/0/g,'O').replace(/[SLTD]/g,x=>({S:'N',L:'B',T:'R',D:'Q'})[x]);if(!c)continue;
    const bad=()=>Error(`Ne razumijem potez „${t.slice(0,20)}” (${(mv.length>>1)+1}. potez ${mv.length%2?'crnog':'bijelog'}).`);let f;
    if(/^O-O(-O)?$/.test(c))f=m=>m>>17&4&&((m>>7&7)==6)==(c.length==3);
    else{const q=/^([NBRQK])?([a-h])?([1-8])?[x:-]?([a-h][1-8])([NBRQ])?$/.exec(c);if(!q)throw bad();
      const p=q[1]?' NBRQK'.indexOf(q[1])+1:1,b=E.board(),to=E.sq(q[4]),pr=q[5]?' NBRQ'.indexOf(q[5])+1:0;
      f=m=>(b[m&127]&7)==p&&(m>>7&127)==to&&(m>>14&7)==pr&&!(q[2]&&E.nm(m&127)[0]!=q[2])&&!(q[3]&&E.nm(m&127)[1]!=q[3])}
    const l=E.legal().filter(f);if(l.length!=1)throw bad();mv.push(E.uci(l[0]));E.make(l[0]);
  }
  if(!mv.length)throw Error('U tekstu nema nijednog poteza.');
  const st=E.status();res=st.over=='mat'?(st.win?'0-1':'1-0'):res||(/^(1-0|0-1|1\/2-1\/2)$/.test(tag.Result)?tag.Result:'*');
  const n=[tag.White||'Bijeli',tag.Black||'Crni'],me=n[1]=='Ja'?1:0;
  return{mv,lv:0,me,tc:0,clk:[0,0],aid:true,imp:{n,ja:n[me]=='Ja',res},end:st.over?st:{over:'uvoz',win:res=='1-0'?0:res=='0-1'?1:-1}};
}
document.addEventListener('input',e=>{if(e.target.id!='elo')return;opt.lv=+e.target.value;saveOpt();
  $('.pick').innerHTML=pickBox();$('.elo output').textContent=lvT(opt.lv);document.querySelectorAll('.bots button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==opt.lv))});
const ACT={
  imp(){imp='';panel();$('#pg').focus()},unimp(){imp=null;panel()},
  load(){let g;try{g=readPgn(imp)}catch(e){$('.err').textContent=e.message;return}cancel();fresh=true;imp=null;G=g;flip=!!g.me;view=g.mv.length;clearSel();saveG();if(dead)render(true);else review()},
  lv(i){opt.lv=+i;saveOpt();panel()},col(i){opt.col=i;saveOpt();flip=i=='b';render(true)},tc(i){opt.tc=+i;saveOpt();panel()},
  new(){start(opt.lv,opt.col=='r'?Math.random()*2|0:opt.col=='b'?1:0)},again(){opt.tc=G.tc;start(G.lv,G.me^1)},
  setup(){cancel();G=null;R=null;endOpen=false;view=0;flip=opt.col=='b';clearSel();saveG();render(true)},
  flip(){flip=!flip;clearSel();revArrow();render(true)},snd(){opt.snd=!opt.snd;saveOpt();panel();snd('m')},
  close(){endOpen=false;endCard()},rev(){review()},stopR(){cancel();R=null;render()},
  undo(){if(!live()||G.mv.length<=G.me)return;cancel();G.mv.length-=G.mv.length%2==G.me?2:1;G.aid=true;view=G.mv.length;stamp=performance.now();clearSel();saveG();render();think()},
  async hint(){if(!live()||busy||G.mv.length%2!=G.me)return;if(view<G.mv.length)go(G.mv.length);const j=job,n=G.mv.length;busy='hint';G.aid=true;panel();const r=await ask(G.mv.slice(),1000);if(j!=job)return;busy='';if(G.mv.length!=n){panel();return}clearSel();arrows=[[...inv(r.move),'#4f9d3a']];paint();panel()},
  quit(){if(G.mv.length<=G.me){ACT.setup();return}if(!sure){sure=setTimeout(()=>{sure=0;if(live())panel()},3000);panel();return}clearTimeout(sure);sure=0;G.end={over:'predaja',win:G.me^1};finish()},
  async pgn(){const b=pan.querySelector('[data-a=pgn]');try{await navigator.clipboard.writeText(pgn());b.textContent='Kopirano'}catch{b.textContent='Kopiranje nije uspjelo'}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-v]');if(!b||b.disabled)return;if(b.dataset.a)ACT[b.dataset.a](b.dataset.i);else go(+b.dataset.v)});

// Nastavi spremljenu partiju
{const g=ls('game');if(g&&Array.isArray(g.mv)&&(g.imp||okLv(g.lv))&&TCS[g.tc])try{E.setup(g.mv);G=g;view=g.mv.length;flip=!!g.me}catch{}if(!G)flip=opt.col=='b'}
render(true);think();
