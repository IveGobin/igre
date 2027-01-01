'use strict';{
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d'),bg=document.createElement('canvas'),KEY='mini-golf-1',MAXK=10,BOJE=['Bijela','Crvena','Plava','Žuta'];
let st={best:{},naj:{},n:1,tez:0,snd:true,r:null};try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)))}catch{}
/* the first version numbered its kinds: 3 was all 18 holes, 4 a single hole */
if(st.naj[3]&&!st.v)delete st.naj[3];if(st.r&&!st.v)st.r.kind=st.r.kind===3?'all':st.r.kind===4?'one':st.r.kind;if((st.v||1)<3)delete st.naj.all;
/* otk is the highest open course; saves from before locking open everything reached so far, and a round over all holes becomes a round of its current course */
if(st.otk===undefined){st.otk=Math.max(0,...Object.keys(st.naj).filter(k=>k<STAZE.length).map(k=>Math.min(+k+1,STAZE.length-1)));const o=st.r;if(o){const c=o.hs[o.i]/6|0;if(o.kind!=='one')st.otk=Math.max(st.otk,c);if(o.kind==='all'){const a=o.i-o.i%6;o.kind=c;o.hs=o.hs.slice(a,a+6);o.sc=o.sc.map(s=>s.slice(a,a+6));o.i%=6;o.lim=o.n===1?o.hs.reduce((s,h)=>s+RUPE[h].par,0)+[10,6,2][st.tez]:0;o.fail=false}}}
st.v=4;
/* rek[difficulty][course] is the best total of one player; naj is the best of any round, also older ones with no difficulty noted */
st.rek??=[{},{},{}];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
/* r is the round: hs holes, i which one, p player, sc[player][hole], k strokes so far, pos ball at rest, kind 0-7 course, 'one' single hole,
   lim strokes for the whole round (one player only), fail when they ran out, which locks all courses but the first again, tez difficulty */
let r=null,H=null,V=null,ball=null,mode='rest',T=0,acc=0,lt=0,start=null,aim=null,key={a:-Math.PI/2,p:.5,on:false},drop=0,fx=[],dpr=1,ms=0,shotT=0,wait=0;
let ac=null;const tone=(f,d,g=.12,type='sine',at=0,to=f)=>{if(!st.snd)return;try{ac??=new(self.AudioContext||self.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const buzz=n=>{if(st.snd)try{navigator.vibrate?.(n)}catch{}};
const ud=n=>n+' '+(n%10===1&&n%100!==11?'udarac':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'udarca':'udaraca');
const say=(t,s=2.6)=>{$('msg').textContent=t;$('msg').hidden=!t;ms=s};
const parOf=a=>a.reduce((s,h)=>s+RUPE[h].par,0),sum=a=>a.reduce((s,x)=>s+(x||0),0),NA=[' na lakoj težini',' na srednjoj težini',' na teškoj težini'],TEZ=[['Lako',10],['Srednje',5],['Teško',2]],
 limit=(hs,t=st.tez)=>parOf(hs)+TEZ[t][1]*hs.length/6,left=()=>Math.max(0,r.lim-sum(r.sc[0].slice(0,r.i))-r.k),
 /* rounds saved before tez was stored are recognised by the extra strokes of that time */
 tezOf=()=>r.lim?r.tez??[10,6,2].indexOf(r.lim-parOf(r.hs)):-1,
 zvj=(hs,s)=>s<=parOf(hs)?3:s<=parOf(hs)+hs.length/2?2:1,zt=n=>'★'.repeat(n)+'☆'.repeat(3-n),dot=p=>`<i style="background:${LOPTE[p]}"></i>`;

function size(){if($('play').hidden||!H)return;const w=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,2.5);const low=h<520&&w>h;cv.width=bg.width=Math.round(w*dpr);cv.height=bg.height=Math.round(h*dpr);V=view(cv.width,cv.height,(low?62:w<700?114:72)*dpr,(low?42:58)*dpr,16*dpr);still(bg.getContext('2d'),r.hs[r.i],V)}
function hud(){$('ttl').textContent=`${r.hs[r.i]+1}. ${H.ime}`;$('sub').innerHTML=(r.n>1?dot(r.p)+`<span>${BOJE[r.p]}</span>`:'')+`<span>Par ${H.par}</span>`;const q=r.lim||MAXK,z=r.lim?left():Math.max(0,MAXK-r.k),e=$('zn');$('zl').textContent=r.lim?'Do kraja partije':'Na ovoj rupi još';if(e.textContent!==''+z){e.textContent=z;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}$('zal').classList.toggle('low',z<=3);$('zt').firstChild.style.width=z/q*100+'%';$('zal').setAttribute('aria-label',$('zl').textContent+' '+ud(z));$('k').innerHTML=r.k+`<small>${ud(r.k).split(' ')[1]}</small>`}
function begin(kind,hs,n){r={kind,hs,n,i:0,p:0,sc:[...Array(n)].map(()=>[]),k:0,pos:null,done:false,lim:n===1&&kind!=='one'?limit(hs):0,tez:st.tez};enter()}
function enter(){H=RUPE[r.hs[r.i]];$('menu').hidden=true;$('play').hidden=false;scrollTo(0,0);const q=r.pos||H.tee;ball={x:q[0],y:q[1],vx:0,vy:0,sw:r.pos&&r.sw?[...r.sw]:[]};start=[...q];mode='rest';aim=null;wait=0;key.on=false;key.a=Math.atan2(H.cup[1]-q[1],H.cup[0]-q[0]);fx=[];
 st.r=r;save();size();hud();say(r.n>1&&!r.k?`Na redu: ${BOJE[r.p].toLowerCase()} loptica`:r.hs[r.i]===0?'Povuci prst unatrag bilo gdje na ekranu, pa pusti':r.lim&&!r.i&&!r.k?`Imaš ${ud(r.lim)} za ${r.hs.length} rupa`:r.k?'':H.wells?'Gejzir odguruje lopticu':H.doors?'Tipka otvara vrata iste boje':H.flaps?'Skretnica se prebaci nakon svakog prolaza':'',r.hs[r.i]===0?60:3);if(r.done)sheet()}
const speed=p=>45+(VMAX-45)*Math.pow(p,1.35);
function shoot(a,p){if(mode!=='rest'||r.done)return;start=[ball.x,ball.y];ball.vx=Math.cos(a)*speed(p);ball.vy=Math.sin(a)*speed(p);ball.n=0;mode='roll';shotT=0;r.k++;r.pos=start;r.sw=[...ball.sw];save();hud();say('');key.on=false;tone(260+p*120,.09,.25,'triangle',0,130);buzz(12)}
function rest(){mode='rest';ball.vx=ball.vy=0;if(r.lim){if(!left()){finish();return}}else if(r.k>=MAXK){say(`Najviše ${MAXK} udaraca po rupi`);finish();return}r.pos=[ball.x,ball.y];r.sw=[...ball.sw];key.a=Math.atan2(H.cup[1]-ball.y,H.cup[0]-ball.x);save()}
function back(){ball.x=start[0];ball.y=start[1];rest()}
function finish(){mode='end';if(!r.lim)r.k=Math.min(r.k,MAXK);r.fail=!!r.lim&&!left()&&(!ball.in||r.i<r.hs.length-1);if(ball.in||!r.lim)r.sc[r.p][r.i]=r.k;r.done=true;if(r.fail){st.otk=0;tone(330,.6,.15,'triangle',.5,120)}r.pos=null;const h=r.hs[r.i];if(ball.in)st.best[h]=Math.min(st.best[h]??99,r.k);
 if(!r.fail&&r.i===r.hs.length-1&&r.kind!=='one'){const s=sum(r.sc[r.p]);const q=st.rek[tezOf()]||st.naj;r.rec=s<(q[r.kind]??999);if(r.rec)q[r.kind]=s;st.naj[r.kind]=Math.min(s,st.naj[r.kind]??999);if(r.n===1&&r.kind===st.otk&&st.otk<STAZE.length-1){st.otk++;r.novo=true}}
 save();hud();wait=1}
function event(o){if(!o)return;const s=[ball.x,ball.y];
 if(o.e==='hit'){if(o.v>30)tone(190+Math.random()*50,.06,Math.min(.2,o.v/2200),'triangle')}
 else if(o.e==='bump'){o.q.f=T;tone(520,.14,.16,'square',0,760);buzz(8)}
 else if(o.e==='pipe'){tone(300,.3,.14,'sine',0,900);fx.push({x:o.p.b[0],y:o.p.b[1],t:T,c:'#fff'})}
 else if(o.e==='water'){mode='wet';wait=.7;fx.push({x:s[0],y:s[1],t:T,c:'#fff'},{x:s[0],y:s[1],t:T+.15,c:'#cfe4ff'});tone(420,.35,.2,'sine',0,90);buzz([20,40,20]);r.k++;hud();say(`U ${TEMA[r.hs[r.i]/6|0].lava?'lavi':'vodi'}! Kazneni udarac.`)}
 else if(o.e==='cup'){mode='drop';drop=0;ball.in=true;[523,659,784,...(r.k===1?[1047,1319]:[])].forEach((f,i)=>tone(f,.22,.13,'triangle',.08+i*.1));buzz(30);const c=[...LOPTE.slice(1),'#fff'];if(r.k<H.par)for(let i=0;i<44;i++){const a=Math.random()*TAU,q=60+Math.random()*170;fx.push({x:H.cup[0],y:H.cup[1],vx:Math.cos(a)*q,vy:Math.sin(a)*q,t:T,c:c[i%4]})}finish()}
 else if(o.e==='out'){back();say('Loptica je vraćena na mjesto udarca.')}
 else if(o.e==='rest')rest()}
function tick(){T+=DT;if(mode==='roll'){shotT+=DT;const w=ball.sw.join();event(step(H,ball,T));if(ball.sw.join()!==w){tone(H.doors&&ball.sw.length>(H.flaps||[]).length?660:240,.12,.16,'square',0,H.doors?990:320);buzz(10)}if(mode==='roll'&&(settled(ball)||shotT>18))rest()}
 else if(mode==='rest'&&(H.movers||H.mills)){if(moving(H,ball,T)>0){ball.n=0;shotT=0;mode='roll'}}}
/* the dotted preview runs the real physics on a copy, for a short stretch only */
function ghost(a,p){const b={x:ball.x,y:ball.y,vx:Math.cos(a)*speed(p),vy:Math.sin(a)*speed(p),sw:[...ball.sw]},still={...H,movers:0,mills:0,pipes:0,bumps:H.bumps?.map(q=>[...q])},O=[];let L=0,x=b.x,y=b.y,nx=16;const max=45+p*175;
 for(let i=0;i<500&&L<max;i++){const o=step(still,b,0);if(o&&o.e!=='hit'&&o.e!=='bump')break;L+=Math.hypot(b.x-x,b.y-y);x=b.x;y=b.y;if(L>=nx){O.push([x,y,1-L/max*.75]);nx+=13}}return O}
function draw(){cx.setTransform(1,0,0,1,0,0);cx.drawImage(bg,0,0);const n=r.hs[r.i];live(cx,n,V,T,ball.sw);const g=aim&&aim.p>0?aim:key.on?key:null;
 if(g&&mode==='rest'){const f=g.p<.4?'#fff':g.p<.75?'#ffe04d':'#ff6a3d';for(const[x,y,a]of ghost(g.a,g.p)){cx.globalAlpha=a;disc(cx,x,y,3.6,'#23312b');disc(cx,x,y,2.6,f)}cx.globalAlpha=1;
  for(const[w,c,e]of[[9,'#23312b',1],[5.5,'#ffffff40',1],[5.500,f,g.p]]){cx.beginPath();cx.arc(ball.x,ball.y,17,g.a+Math.PI-Math.PI*.8*e,g.a+Math.PI+Math.PI*.8*e);cx.strokeStyle=c;cx.lineWidth=w;cx.lineCap='round';cx.stroke()}}
 else if(mode==='rest'&&!r.done){cx.beginPath();cx.arc(ball.x,ball.y,12+Math.sin(T*4)*2,0,TAU);cx.strokeStyle='#ffffffb0';cx.lineWidth=2;cx.stroke()}
 const col=LOPTE[r.p];if(mode==='drop'||mode==='end'&&ball.in){const f=Math.min(1,drop/.28);if(f<1)lopta(cx,V,ball.x+(H.cup[0]-ball.x)*f,ball.y+(H.cup[1]-ball.y)*f,col,BR*(1-f*.6))}else if(mode!=='wet')lopta(cx,V,ball.x,ball.y,col);
 over(cx,n,V,T,ball);
 fx=fx.filter(p=>T-p.t<1.1);for(const p of fx){const a=T-p.t;if(a<0)continue;cx.globalAlpha=1-a/1.1;if(p.vx!==undefined){const q=(1-Math.exp(-3*a))/3;cx.fillStyle=p.c;cx.fillRect(p.x+p.vx*q-3,p.y+p.vy*q-3,6,6)}else{cx.beginPath();cx.arc(p.x,p.y,6+a*34,0,TAU);cx.strokeStyle=p.c;cx.lineWidth=3;cx.stroke()}cx.globalAlpha=1}
 if(aim){cx.setTransform(dpr,0,0,dpr,0,0);cx.globalAlpha=.6;cx.strokeStyle='#fff';cx.lineWidth=3;cx.setLineDash([2,8]);cx.beginPath();cx.moveTo(aim.x0,aim.y0);cx.lineTo(aim.x,aim.y);cx.stroke();cx.setLineDash([]);cx.beginPath();cx.arc(aim.x0,aim.y0,9,0,TAU);cx.stroke();cx.globalAlpha=1}}
function frame(t){requestAnimationFrame(frame);const d=Math.min(.05,(t-lt)/1000||0);lt=t;if($('play').hidden||!r)return;acc+=d;while(acc>=DT){acc-=DT;tick()}
 if(ball.in)drop+=d;if(ms>0&&(ms-=d)<=0)say('');if(wait>0&&(wait-=d)<=0){if(mode==='wet')back();else if(!$('dlg').open)sheet()}draw()}

function card(){const o=0,c=r.hs;return`<table><thead><tr><th>Rupa</th>${c.map(h=>`<th>${h+1}</th>`).join('')}<th>Zbroj</th></tr></thead><tbody>${r.sc.map((s,p)=>`<tr><th aria-label="${BOJE[p]}">${dot(p)}${r.n>1?BOJE[p]:'Ti'}</th>${c.map((h,j)=>{const x=s[o+j];return`<td>${x===undefined?'':x<RUPE[h].par?`<b>${x}</b>`:x}</td>`}).join('')}<td>${sum(s)}</td></tr>`).join('')}<tr><th>Par</th>${c.map(h=>`<td>${RUPE[h].par}</td>`).join('')}<td>${parOf(r.hs)}</td></tr></tbody></table>`}
/* a finished course of one player leads on to the next one */
const dalje=()=>r.kind!=='one'&&r.n===1&&!r.fail&&r.i===r.hs.length-1&&r.kind<STAZE.length-1;
function sheet(){if($('play').hidden)return;const k=r.sc[r.p][r.i],d=k-H.par,lastP=r.p===r.n-1,end=r.fail||lastP&&r.i===r.hs.length-1,one=r.kind==='one';
 let t=k===1?'Iz prve!':d<-1?'Eagle!':d===-1?'Birdie!':d===0?'Par':d===1?'Bogey':k>=MAXK?'Idemo dalje':'U rupi!',s=`${ud(k)}, par je ${H.par}.`;
 if(r.fail){t='Nema više udaraca';s=`Partija je stala na ${r.i+1}. od ${r.hs.length} rupa. Imaš ${ud(r.lim)} za cijeli krug, pa ih na lakšim rupama čuvaj za teže. Krećeš ispočetka, od staze ${STAZE[0].ime}. Najbolji rezultati ostaju.`}
 else if(end&&!one){const a=r.sc.map(sum),m=Math.min(...a),w=a.flatMap((x,p)=>x===m?[BOJE[p].toLowerCase()]:[]),q=m-parOf(r.hs);t=r.n===1?'Kraj kruga':w.length>1?'Neriješeno!':`Pobjeđuje ${w[0]}!`;s=r.n===1?`${ud(m)}, ${q?ud(Math.abs(q))+(q<0?' ispod para':' iznad para'):'točno par'}.${r.rec?` To je tvoj najbolji rezultat${NA[tezOf()]||''}.`:` Najbolji rezultat${NA[tezOf()]||''}: ${(st.rek[tezOf()]||st.naj)[r.kind]??m}.`}`+(r.lim?` U zalihi je ostalo: ${left()}.`:'')+(r.novo?` Otključana je staza ${STAZE[r.kind+1].ime}!`:''):w.length>1?`Izjednačeni su: ${w.join(', ')}.`:`${ud(m)} ukupno.`}
 const z=end&&!one&&!r.fail&&r.n===1?zvj(r.hs,sum(r.sc[0])):0;$('stars').hidden=!z;$('stars').textContent=zt(z);$('stars').setAttribute('aria-label',z+' od 3 zvjezdice');
 $('dt').textContent=t;$('dp').textContent=s;$('dc').innerHTML=one?'':card();const nx=dalje();$('da').hidden=!one&&!nx;$('da').textContent=one?'Ponovi rupu':'Ponovi stazu';const b=$('dn');b.textContent=!lastP?`Na redu: ${BOJE[r.p+1].toLowerCase()}`:r.fail?'Kreni od početka':nx?`Sljedeća staza: ${STAZE[r.kind+1].ime}`:end&&!one?'Igraj ponovno':'Sljedeća rupa';b.hidden=one&&(r.hs[0]+1)/6>=st.otk+1;$('dlg').returnValue='';$('dlg').showModal()}
$('dlg').addEventListener('close',()=>{const v=$('dlg').returnValue,lastP=r.p===r.n-1,end=r.fail||lastP&&r.i===r.hs.length-1;
 if(v==='again'){begin(r.kind,r.hs,r.n);return}
 if(v==='next'){if(r.kind==='one')begin('one',[r.hs[0]+1],1);else if(dalje())begin(r.kind+1,HS(r.kind+1),1);else if(r.fail)begin(0,HS(0),1);else if(end)begin(r.kind,r.hs,r.n);else{if(lastP){r.p=0;r.i++}else r.p++;r.k=0;r.pos=null;r.done=false;enter()}return}
 if(end){st.r=null;save()}menu()});

function menu(){$('play').hidden=true;$('menu').hidden=false;r=null;const c=$('cont'),o=st.r;c.hidden=!o||o.kind==='one';if(o)c.textContent=`Nastavi partiju, ${o.hs[o.i]+1}. rupa`;
 $('all').textContent=`Igraj stazu ${STAZE[st.otk].ime}`;
 document.querySelectorAll('#st section').forEach((e,k)=>{const z=k>st.otk;e.classList.toggle('lock',z);e.querySelectorAll('button').forEach(b=>b.disabled=z);e.querySelector('.go').textContent=z?'Zaključano':'Igraj 6 rupa'});
 $('tez').hidden=$('tp').hidden=st.n>1;$('tp').textContent=`Za 6 rupa imaš par staze i još ${ud(TEZ[st.tez][1])}. Prijeđi stazu prije nego što ih potrošiš i otključat ćeš sljedeću. Ako ih potrošiš, krećeš ispočetka, od prve staze.`;
 document.querySelectorAll('#tez button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.t===st.tez));
 document.querySelectorAll('[data-z]').forEach(e=>{const k=+e.dataset.z,s=st.naj[k];e.textContent=s?zt(zvj(HS(k),s)):'';if(s)e.setAttribute('aria-label',zvj(HS(k),s)+' od 3 zvjezdice')});
 document.querySelectorAll('#who button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===st.n));
 document.querySelectorAll('[data-naj]').forEach(e=>{const k=+e.dataset.naj;e.textContent=k>st.otk?`${STAZE[k].opis}. Otključava se kad završiš stazu ${STAZE[k-1].ime}.`:`${STAZE[k].opis}. Par ${parOf(HS(k))}`+(st.n===1?`, imaš ${ud(limit(HS(k)))}`:'')+(st.naj[k]?`, najbolje ${st.naj[k]}.`:'.')});
 document.querySelectorAll('[data-b]').forEach(e=>{const b=st.best[e.dataset.b];e.textContent=b?ud(b):`par ${RUPE[e.dataset.b].par}`})}
const HS=k=>[...Array(6).keys()].map(i=>k*6+i);
function rez(){const c=(k,s)=>`<td>${s?`${s}<small aria-label="${zvj(HS(k),s)} od 3 zvjezdice">${zt(zvj(HS(k),s))}</small>`:'–'}</td>`;$('rt').innerHTML=STAZE.map((s,k)=>`<tr><th>${s.ime}<small>par ${parOf(HS(k))}</small></th>${st.rek.map(q=>c(k,q[k])).join('')}${c(k,st.naj[k])}</tr>`).join('');$('rez').showModal()}
$('who').insertAdjacentHTML('beforeend',[1,2,3,4].map(n=>`<button data-w="${n}">${n}</button>`).join(''));
$('tez').insertAdjacentHTML('beforeend',TEZ.map((t,i)=>`<button data-t="${i}">${t[0]}</button>`).join(''));
$('st').innerHTML=STAZE.map((s,k)=>`<section class="s${k}" style="padding:26px max(16px,calc(50vw - 500px)) 30px"><div class="top"><div><h2>${s.ime}<span class="zv" role="img" data-z="${k}"></span></h2><p data-naj="${k}"></p></div><button class="go" data-s="${k}">Igraj 6 rupa</button></div><div class="lv">${HS(k).map(h=>`<button data-h="${h}"><canvas width="330" height="550"></canvas><span>${h+1}. ${RUPE[h].ime}</span><small data-b="${h}"></small></button>`).join('')}</div></section>`).join('');
document.querySelectorAll('.lv canvas').forEach((c,n)=>{const x=c.getContext('2d'),v=view(330,550,10,10,10);still(x,n,v);live(x,n,v,.5);lopta(x,v,...RUPE[n].tee,'#fff');over(x,n,v,.5)});
/* leaving a started round of one player for anything else counts as losing it, otherwise the menu would be a free retry */
const utijeku=()=>{const o=st.r;return!!o&&!!o.lim&&!o.fail&&(o.i>0||o.k>0)&&!(o.done&&o.i===o.hs.length-1)};
$('nap').addEventListener('close',()=>{const v=$('nap').returnValue;if(v==='cont'){r=st.r;enter()}else if(v==='quit'){st.otk=0;begin(0,HS(0),st.n)}});
$('menu').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if((d.s||d.h||b.id==='all')&&utijeku()){$('np').textContent=`Partija na stazi ${STAZE[st.r.kind].ime} još traje. Ako je napustiš, računa se kao izgubljena: staze se opet zaključavaju i krećeš od staze ${STAZE[0].ime}.`;$('nap').returnValue='';$('nap').showModal();return}if(d.w){st.n=+d.w;save();menu()}else if(d.t){st.tez=+d.t;save();menu()}else if(d.s)begin(+d.s,HS(+d.s),st.n);else if(d.h)begin('one',[+d.h],1);else if(b.id==='rb')rez();else if(b.id==='all')begin(st.otk,HS(st.otk),st.n);else if(b.id==='cont'){r=st.r;enter()}};
$('back').onclick=()=>{if(mode==='wet')back();menu()};
const zv=()=>{$('s1').style.display=st.snd?'':'none';$('s0').style.display=st.snd?'none':'';$('snd').setAttribute('aria-label',st.snd?'Isključi zvuk':'Uključi zvuk')};zv();$('snd').onclick=()=>{st.snd=!st.snd;save();zv();tone(440,.1)};

/* aiming: pull back anywhere on the screen, so the finger never covers the ball; a second finger or a short pull cancels */
let pid=null;
cv.addEventListener('pointerdown',e=>{if(pid!==null){aim=null;return}if(mode!=='rest'||r.done||e.button)return;pid=e.pointerId;key.on=false;aim={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,a:0,p:0};try{cv.setPointerCapture(pid)}catch{}});
cv.addEventListener('pointermove',e=>{if(!aim||e.pointerId!==pid)return;aim.x=e.clientX;aim.y=e.clientY;const dx=aim.x0-aim.x,dy=aim.y0-aim.y,L=Math.hypot(dx,dy),M=Math.min(170,Math.min(innerWidth,innerHeight)*.42),w=V.vec(dx,dy);aim.a=Math.atan2(w[1],w[0]);aim.p=L<14?0:Math.min(1,(L-14)/(M-14)+.02)});
cv.addEventListener('pointerup',e=>{if(e.pointerId!==pid)return;pid=null;const a=aim;aim=null;if(a&&a.p>0)shoot(a.a,a.p)});
cv.addEventListener('pointercancel',e=>{if(e.pointerId===pid){pid=null;aim=null}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.repeat&&e.key==='Enter')e.preventDefault();if($('play').hidden||$('dlg').open)return;const k=e.key;if(k==='Escape'){if(aim)aim=null;else $('back').click();return}if(e.target.closest?.('button')&&(k===' '||k==='Enter'))return;const f=e.shiftKey?.2:1;
 if(k==='ArrowLeft')key.a-=.04*f;else if(k==='ArrowRight')key.a+=.04*f;else if(k==='ArrowUp')key.p=Math.min(1,key.p+.04*f);else if(k==='ArrowDown')key.p=Math.max(.02,key.p-.04*f);else if(k===' '||k==='Enter'){e.preventDefault();if(e.repeat)return;if(key.on)shoot(key.a,key.p);else key.on=true;return}else return;e.preventDefault();key.on=true});
addEventListener('resize',size);
/* outside the collection, for example in an embedded page, there is no list of games to return to */
if(self!==top)document.querySelector('#menu .bk').hidden=true;
window.golf={st,begin,shoot,get s(){return{r,ball,mode,T,V}}};menu();requestAnimationFrame(frame)}
