{
const $=i=>document.getElementById(i),N=RAZINE.length;
/* five parts of the harbour, eight levels each: name, background, floor, floor joint, wall, wall top, crate */
const Z=[['Riva','#1f3a40','#d9c9a3','#c6b48a','#5f7f86','#86a6ab','#c9803a'],['Konoba','#3a2430','#c9a98b','#b69475','#7b4a57','#a26a77','#b8742f'],['Tržnica','#24402f','#d6d0b0','#c2bb97','#4f7f5e','#76a583','#cf8a3c'],['Brodogradilište','#24304a','#bcc6cf','#a6b2bd','#4d6492','#7489b8','#d0843a'],['Svjetionik','#3d2320','#e0cdb8','#cdb79f','#a14b3c','#c87362','#b9772f']];
const L=RAZINE.map(([best,s])=>{const rows=s.split('|'),w=rows[0].length,h=rows.length,c=rows.join('');const o={best,w,h,wall:[],goal:[],box:[],man:0};[...c].forEach((x,i)=>{o.wall.push(x==='#');if('.+*'.includes(x))o.goal.push(i);if('$*'.includes(x))o.box.push(i);if('@+'.includes(x))o.man=i});o.D={u:-w,d:w,l:-1,r:1};return o});
const three=l=>Math.ceil(l.best*1.1),two=l=>Math.ceil(l.best*1.5);

const KEY='sokoban-1';let st={done:{},cur:0,log:'',hint:false,snd:true};try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
if(!L[st.cur])st.cur=0,st.log='';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
/* three unsolved levels are always available, so one hard level never blocks the game */
const open=n=>{let u=0;for(let i=0;i<n;i++)if(!st.done[i])u++;return u<3};

let ac;const tone=(f,t=.08,v=.08,type='triangle',at=0)=>{if(!st.snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+t)}catch{}};

/* ---------- state: the log of moves is the whole truth, capital letters are pushes ---------- */
let l,man,box,log='',face='d',queue=[],tick=null,tip=null,won=false;
function apply(d){const t=man+l.D[d];if(l.wall[t])return'';const i=box.indexOf(t);if(i>=0){const u=t+l.D[d];if(l.wall[u]||box.includes(u))return'';box[i]=u}man=t;return i>=0?d.toUpperCase():d}
const pushes=()=>log.replace(/[a-z]/g,'').length,solved=()=>box.every(b=>l.goal.includes(b));
function step(d){if(won)return false;face=d;const r=apply(d);tip=null;if(!r){draw();return false}log+=r;const up=r<'a';if(up)tone(l.goal.includes(man+l.D[d])?520:150,.09,.1);keep();say('');draw();if(up&&solved())finish();return true}
function undo(){stop();if(!log||won)return;const c=log.slice(-1),d=c.toLowerCase();log=log.slice(0,-1);if(c<'a')box[box.indexOf(man+l.D[d])]=man;man-=l.D[d];face=d;tip=null;keep();say('');draw()}
const keep=()=>{st.log=log;save()},stop=()=>{queue=[];clearInterval(tick);tick=null};
function run(path){stop();queue=[...path];const go=()=>{if(!queue.length||!step(queue.shift()))stop()};go();if(queue.length)tick=setInterval(go,105)}
function route(to){const p={[man]:''},q=[man];for(const c of q){if(c===to)return p[c];for(const d in l.D){const t=c+l.D[d];if(!l.wall[t]&&!box.includes(t)&&p[t]===undefined){p[t]=p[c]+d;q.push(t)}}}return null}

/* ---------- drawing, one square is 64 units ---------- */
const at=i=>`translate(${i%l.w*64}px,${Math.floor(i/l.w)*64}px)`;
const crate=(c)=>`<rect x="7" y="9" width="50" height="50" rx="7" fill="#0003"/><rect x="6" y="5" width="52" height="52" rx="6" fill="${c}"/><rect x="6" y="5" width="52" height="52" rx="6" fill="none" stroke="#0005" stroke-width="3"/><path d="M14 21h36M14 31h36M14 41h36" stroke="#0003" stroke-width="2.500"/><path d="M12 11h40v8H12zM12 43h40v8H12z" fill="#fff3"/><path d="M17 45L47 17" stroke="#fff4" stroke-width="7"/>`;
const tick_='<circle cx="32" cy="31" r="15" fill="#fff"/><path d="M24 31l6 7 11-13" fill="none" stroke="#1f7a4a" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>';
function sailor(){const skin='#f0c39a',cap='#27406b',legs='<path d="M23 46h7v11h-7zM34 46h7v11h-7z" fill="#27406b"/>',body='<rect x="17" y="30" width="30" height="20" rx="8" fill="#fff"/><path d="M17 36h30M17 43h30" stroke="#c8433a" stroke-width="3.500"/>',sh='<ellipse cx="32" cy="57" rx="16" ry="4" fill="#0003"/>';
 if(face==='u')return sh+legs+body+`<circle cx="32" cy="20" r="13" fill="#7a4a2a"/><path d="M18 17a14 12 0 0 1 28 0z" fill="${cap}"/><circle cx="15" cy="34" r="4.500" fill="${skin}"/><circle cx="49" cy="34" r="4.500" fill="${skin}"/>`;
 if(face==='d')return sh+legs+body+`<circle cx="32" cy="20" r="13" fill="${skin}"/><path d="M18 17a14 12 0 0 1 28 0z" fill="${cap}"/><path d="M19 17h26" stroke="#f3b54a" stroke-width="3"/><circle cx="27" cy="23" r="2" fill="#2b2a26"/><circle cx="37" cy="23" r="2" fill="#2b2a26"/><path d="M28 28q4 3 8 0" fill="none" stroke="#2b2a26" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="41" r="4.500" fill="${skin}"/><circle cx="49" cy="41" r="4.500" fill="${skin}"/>`;
 return`<g${face==='l'?' transform="matrix(-1 0 0 1 64 0)"':''}>${sh}${legs}${body}<circle cx="32" cy="20" r="13" fill="${skin}"/><path d="M19 22a13 13 0 0 1 6-13v14z" fill="#7a4a2a"/><path d="M18 17a14 12 0 0 1 28 0h6v3H18z" fill="${cap}"/><circle cx="39" cy="23" r="2" fill="#2b2a26"/><circle cx="47" cy="36" r="4.500" fill="${skin}"/></g>`}
function build(){const z=Z[Math.floor(st.cur/8)];document.documentElement.style.setProperty('--bg',z[1]);let s='';const fl=i=>i>=0&&i<l.wall.length&&!l.wall[i],near=i=>{const x=i%l.w,y=Math.floor(i/l.w);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(x+b>=0&&x+b<l.w&&y+a>=0&&y+a<l.h&&fl(i+a*l.w+b))return true};
 l.wall.forEach((w,i)=>{const x=i%l.w*64,y=Math.floor(i/l.w)*64;if(!w)s+=`<rect x="${x}" y="${y}" width="64.500" height="64.500" fill="${z[2]}"/><rect x="${x+1}" y="${y+1}" width="62" height="62" fill="none" stroke="${z[3]}" stroke-width="2"/>`;else if(near(i))s+=`<rect x="${x}" y="${y}" width="64.500" height="64.500" fill="${z[4]}"/><rect x="${x+3}" y="${y+3}" width="58" height="48" rx="7" fill="${z[5]}"/>`});
 for(const g of l.goal){const x=g%l.w*64,y=Math.floor(g/l.w)*64;s+=`<g transform="translate(${x} ${y})"><rect x="9" y="9" width="46" height="46" rx="6" fill="#fff6" stroke="#c8433a" stroke-width="4" stroke-dasharray="11 7"/><path d="M32 23v18M23 32h18" stroke="#c8433a" stroke-width="5" stroke-linecap="round"/></g>`}
 $('wrap').innerHTML=`<svg viewBox="0 0 ${l.w*64} ${l.h*64}" class="now" role="img" aria-label="Skladište, razina ${st.cur+1}">${s}<g id="bx">${box.map(()=>'<g></g>').join('')}</g><g id="man"></g><g id="tip"></g></svg>`;draw();requestAnimationFrame(()=>$('wrap').firstChild?.classList.remove('now'))}
function draw(){const z=Z[Math.floor(st.cur/8)];box.forEach((b,i)=>{const e=$('bx').children[i],on=l.goal.includes(b);e.style.transform=at(b);if(e.dataset.on!==String(on)){e.dataset.on=on;e.innerHTML=crate(on?'#2f9a5f':z[6])+(on?tick_:'')}});$('man').style.transform=at(man);if($('man').dataset.f!==face){$('man').dataset.f=face;$('man').innerHTML=sailor()}
 $('tip').innerHTML=tip?`<g style="transform:${at(tip.b)}"><rect x="3" y="2" width="58" height="58" rx="9" fill="none" stroke="#fff" stroke-width="5"/><g class="arr" transform="rotate(${{r:0,d:90,l:180,u:270}[tip.d]} 32 31)"><path d="M14 25h18V13l21 18-21 18V37H14z" fill="#fff" stroke="#2b2a26" stroke-width="3" stroke-linejoin="round"/></g></g>`:'';
 const p=pushes(),b=st.done[st.cur];$('stat').innerHTML=`<span>Guranja: <b>${p}</b></span><span>Koraka: <b>${log.length}</b></span><span>Za ★★★: najviše <b>${three(l)}</b></span>${b?`<span>Rekord: <b>${b.p}</b></span>`:''}`;$('undo').disabled=$('reset').disabled=!log}
const say=t=>$('msg').textContent=t;

/* ---------- hints: all positions are searched backwards from the solved one, so every distance is exact ---------- */
/* a position is 56 bits for boxes and 6 for the leftmost-topmost square the man can reach, on an 8 x 7 grid without the border */
const NL=0xfefefefe|0,NR=0x7f7f7f7f;let sol=null;
function solver(lv){const cell=i=>(Math.floor(i/lv.w)-1)*8+i%lv.w-1,F=[0,0],G=[0,0],set=(m,c)=>{m[c>>5]|=1<<(c&31)};lv.wall.forEach((w,i)=>{if(!w)set(F,cell(i))});lv.goal.forEach(i=>set(G,cell(i)));
 let cap=1<<16,A=new Int32Array(cap),B=new Int32Array(cap),D=new Uint16Array(cap),n=0,T=new Int32Array(cap*2).fill(-1),fa=0,fb=0;
 const has=(m0,m1,c)=>(c<32?m0>>>c:m1>>>(c-32))&1;
 const fill=(c,b0,b1)=>{const o0=F[0]&~b0,o1=F[1]&~b1;let a=c<32?1<<c:0,b=c>31?1<<(c-32):0;for(;;){const x=(a|(a<<1&NL)|(a>>>1&NR)|a<<8|a>>>8|b<<24)&o0,y=(b|(b<<1&NL)|(b>>>1&NR)|b<<8|b>>>8|a>>>24)&o1;if(x===a&&y===b)break;a=x;b=y}fa=a;fb=b;return a?31-Math.clz32(a&-a):63-Math.clz32(b&-b)};
 const slot=(a,b)=>{let h=Math.imul(a^Math.imul(b,0x5bd1e995),0x9E3779B1);h^=h>>>15;const m=T.length-1;h&=m;while(T[h]>=0&&(A[T[h]]!==a||B[T[h]]!==b))h=h+1&m;return h};
 const add=(a,b,d)=>{const h=slot(a,b);if(T[h]>=0)return;if(n===cap){const g=(x,C)=>{const y=new C(cap*2);y.set(x);return y};A=g(A,Int32Array);B=g(B,Int32Array);D=g(D,Uint16Array);cap*=2;T=new Int32Array(cap*2).fill(-1);for(let i=0;i<n;i++)T[slot(A[i],B[i])]=i;A[n]=a;B[n]=b;D[n]=d;T[slot(a,b)]=n++;return}A[n]=a;B[n]=b;D[n]=d;T[h]=n++};
 for(let c=0;c<56;c++)if(has(F[0],F[1],c)&&!has(G[0],G[1],c)){const p=fill(c,G[0],G[1]);add(G[0],G[1]|p<<24,0)}
 const S=[-8,8,-1,1],inn=(c,d)=>{const e=c+S[d];return e<0||e>55||d===2&&!(c&7)||d===3&&(c&7)===7?-1:e};let i=0;
 return{more(ms){const end=performance.now()+ms;while(i<n){if(!(i&255)&&performance.now()>end)return false;const b0=A[i],b1=B[i]&0xffffff,dd=D[i];fill(B[i]>>>24,b0,b1);const f0=fa,f1=fb;for(let c=0;c<56;c++)if(has(b0,b1,c))for(let d=0;d<4;d++){const y=inn(c,d);if(y<0||!has(f0,f1,y))continue;const z=inn(y,d);if(z<0||!has(f0,f1,z))continue;const m=[b0,b1];m[c>>5]&=~(1<<(c&31));set(m,y);const p=fill(z,m[0],m[1]);add(m[0],m[1]|p<<24,dd+1)}i++}return true},
  dist(mn,bx){const m=[0,0];bx.forEach(b=>set(m,cell(b)));const p=fill(cell(mn),m[0],m[1]),h=T[slot(m[0],m[1]|p<<24)];return h<0?-1:D[h]},get n(){return n}}}
async function ready(){const lv=l;if(!sol||sol.lv!==lv)sol={lv,s:solver(lv)};while(!sol.s.more(12)){await new Promise(r=>setTimeout(r));if(l!==lv)return false}return l===lv}
/* best next push from the current position: null when it cannot be solved any more */
function best(){const d0=sol.s.dist(man,box);if(d0<1)return null;for(let i=0;i<box.length;i++)for(const d in l.D){const b=box[i],to=b+l.D[d],from=b-l.D[d];if(l.wall[to]||l.wall[from]||box.includes(to)||box.includes(from))continue;const r=route(from);if(r===null)continue;const nb=box.slice();nb[i]=to;if(sol.s.dist(b,nb)===d0-1)return{b,d,path:r+d,left:d0}}return null}
let busy=false;
async function hint(){if(won||busy)return;stop();if(tip){const p=tip.path;run(p);return}busy=true;say('Razmišljam…');const o=await ready();busy=false;if(!o||won)return;const t=best();if(!t){let k=0,m=man,b=box.slice();for(let i=log.length-1;i>=0;i--){const c=log[i],d=c.toLowerCase();if(c<'a')b[b.indexOf(m+l.D[d])]=m;m-=l.D[d];k++;if(sol.s.dist(m,b)>0)break}
  $('msg').innerHTML='<span>Odavde se razina više ne može riješiti. <button class="go" id="fix">Vrati na zadnji dobar položaj</button></span>';$('fix').onclick=()=>{while(k--)undo();$('hint').focus()};return}
 st.hint=true;keep();tip=t;draw();say(`Gurni označenu kutiju ${{u:'gore',d:'dolje',l:'ulijevo',r:'udesno'}[t.d]}. Dodirni Savjet još jednom i skladištar će to učiniti.`)}

/* ---------- flow ---------- */
function load(n,lg=''){stop();won=false;tip=null;st.cur=n;l=L[n];man=l.man;box=l.box.slice();log='';face='d';if(!lg)st.hint=false;for(const c of lg){const r=apply(c.toLowerCase());if(!r)break;log+=r}if(solved()){man=l.man;box=l.box.slice();log=''}keep();$('menu').hidden=true;$('play').hidden=false;$('ttl').innerHTML=`Razina ${n+1}<small>${Z[Math.floor(n/8)][0]}</small>`;say(n===0&&!log?'Povuci prstom, dodirni polje ili koristi strelice.':'');build();scrollTo(0,0)}
function finish(){won=true;stop();const p=pushes(),n=st.cur;let s=p<=three(l)?3:p<=two(l)?2:1;if(st.hint)s=Math.min(s,2);const o=st.done[n];st.done[n]={s:Math.max(s,o?.s||0),p:Math.min(p,o?.p??1e9)};st.log='';const h=st.hint;st.hint=false;save();[523,659,784,1047].forEach((f,i)=>tone(f,.25,.12,'triangle',.1+i*.11));
 $('wt').textContent=n===N-1?'Zadnja razina riješena!':'Riješeno!';$('stars').innerHTML='★'.repeat(s)+'<i>'+'★'.repeat(3-s)+'</i>';$('stars').setAttribute('aria-label',s+' od 3 zvjezdice');$('wp').textContent=`Guranja: ${p}. Najmanje moguće: ${l.best}.`+(h?' Uz savjet se mogu dobiti najviše dvije zvjezdice.':s<3?` Za tri zvjezdice treba najviše ${three(l)}.`:'');$('wn').hidden=n===N-1;$('win').returnValue='';setTimeout(()=>{if(won&&!$('win').open)$('win').showModal()},420)}
$('win').addEventListener('close',()=>{const v=$('win').returnValue,n=st.cur;if(v==='next')load(n+1);else if(v==='again')load(n);else menu()});
function menu(){stop();l=null;won=false;$('play').hidden=true;$('menu').hidden=false;document.documentElement.style.setProperty('--bg',Z[0][1]);const d=Object.keys(st.done).length,s=Object.values(st.done).reduce((a,x)=>a+x.s,0);$('sum').textContent=`${d} od ${N} · ★ ${s}`;let nx=st.log?st.cur:[...L.keys()].find(i=>!st.done[i]);const c=$('cont');c.hidden=nx===undefined;c.textContent=st.log?`Nastavi razinu ${nx+1}`:`Igraj razinu ${(nx??0)+1}`;c.onclick=()=>load(nx,st.log);
 $('zones').innerHTML=Z.map((z,k)=>`<section style="--w:${z[4]}"><h2>${z[0]}</h2><div class="lv">${[...Array(8).keys()].map(j=>{const i=k*8+j,o=st.done[i],a=open(i);return`<button data-n="${i}" ${a?'':'disabled'} class="${i===nx?'nx':''}" aria-label="Razina ${i+1}${o?', zvjezdice: '+o.s:a?'':', zaključana'}">${i+1}<small>${o?'★'.repeat(o.s):''}</small></button>`}).join('')}</div></section>`).join('')}
$('zones').onclick=e=>{const b=e.target.closest('[data-n]');if(b){const n=+b.dataset.n;load(n,n===st.cur?st.log:'')}};
$('back').onclick=menu;$('undo').onclick=undo;$('reset').onclick=()=>{if(!won)load(st.cur)};$('hint').onclick=hint;
const zv=()=>{$('snd').textContent='Zvuk: '+(st.snd?'da':'ne')};zv();$('snd').onclick=()=>{st.snd=!st.snd;save();zv();tone(440)};
addEventListener('keydown',e=>{if($('play').hidden||$('win').open||e.ctrlKey||e.metaKey||e.altKey)return;const d={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r'}[e.key.length===1?e.key.toLowerCase():e.key];if(d){e.preventDefault();stop();step(d);return}const k=e.key.toLowerCase();if(k==='z'||k==='u'||k==='backspace'){e.preventDefault();undo()}else if(k==='r')$('reset').click();else if(k==='h')hint();else if(k==='escape')menu()});
/* a drag walks one square per square of finger travel, a tap walks to the square or pushes the crate next to the man */
let dr=null;const W=$('wrap');const unit=()=>{const r=W.getBoundingClientRect(),s=Math.min(r.width/l.w,r.height/l.h);return{s,x:r.left+(r.width-s*l.w)/2,y:r.top+(r.height-s*l.h)/2}};
W.addEventListener('pointerdown',e=>{if(!l||won)return;stop();dr={x:e.clientX,y:e.clientY,m:false};try{W.setPointerCapture(e.pointerId)}catch{}});
W.addEventListener('pointermove',e=>{if(!dr||!l||won)return;const t=Math.max(26,Math.min(unit().s*.8,56)),x=e.clientX-dr.x,y=e.clientY-dr.y;if(Math.max(Math.abs(x),Math.abs(y))<t)return;const h=Math.abs(x)>Math.abs(y),d=h?(x>0?'r':'l'):y>0?'d':'u';dr={x:h?dr.x+Math.sign(x)*t:e.clientX,y:h?e.clientY:dr.y+Math.sign(y)*t,m:true};step(d)});
W.addEventListener('pointerup',e=>{const d=dr;dr=null;if(!d||d.m||!l||won)return;const u=unit(),x=Math.floor((e.clientX-u.x)/u.s),y=Math.floor((e.clientY-u.y)/u.s);if(x<0||y<0||x>=l.w||y>=l.h)return;const t=y*l.w+x;if(l.wall[t]||t===man)return;const n=Object.keys(l.D).find(k=>man+l.D[k]===t);if(n){step(n);return}if(box.includes(t)){say('Stani tik do kutije pa je dodirni.');return}const r=route(t);if(r)run(r);else say('Do tog polja sada nema puta.')});
W.addEventListener('pointercancel',()=>dr=null);
window.sokoban={L,st,load,step,undo,hint,ready,best,menu,run,get s(){return{man,box,log,won,tip,sol}}};menu();
}
