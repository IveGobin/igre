/* ---------- game flow ---------- */
/* campaign and Salva: a shot for every ship still afloat, the campaign enemy never fires more than three */
const shots=b=>camp?Math.min(b===foe?3:5,alive(b)):st.rul===1?alive(b):1;
let phase='title',mine,foe,cur=44,wep=null,wv=0,camp=0,LV=null,left=1,drag=null,sel=null,rad=null,eq=[],busy=false,gid=0,won=0,res='';
const wait=t=>new Promise(r=>setTimeout(r,window.brodovi.fast?0:t)),say=s=>$('say').textContent=s,nm=c=>'ABCDEFGHIJ'[c%10]+((c/10|0)+1);
const usable=k=>mine.w[k]>0&&(camp||st.rul===2&&mine.ships[WEP[k].s].h<mine.ships[WEP[k].s].n);
const aimAt=()=>wep?foot(wep,cur,wv):[cur];
const SCR=['title','camp','game'],screen=k=>{document.body.dataset.scr=k;for(const q of SCR)$(q).hidden=q!==k;scrollTo(0,0)};
function place(n=0){gid++;camp=n;LV=n?level(n):null;Z=LV?LV.z:10;setSea(n?(n-1)/6|0:rnd(5));mine=board(undefined,n?{}:0);eq=LV?loadout(LV):[];foe=n?board(LV.f,{...LV.e}):board();phase='place';wep=null;sel=null;rad=null;anim=[];busy=false;mine.ch=0;screen('game');fit();
 say(n===1?'Složi svoje brodove. Za svaki koji plovi imaš jedan hitac po potezu.':LV?.nw?`Novo oružje: ${WEP[LV.nw].n}! ${WEP[LV.nw].h}`:n?`Protivnik ima ${LV.f.length} ${LV.f.length<5?'broda':'brodova'}. Povuci svoj brod ili ga dodirni da se okrene.${Object.keys(LV.w).length>LV.slots?` Odaberi ${LV.slots} oružja.`:''}`:'Povuci brod da ga pomakneš, dodirni ga da ga okreneš.');ui()}
function start(){sel=null;cur=(Z>>1)*11;if(camp){st.eq=eq;save();for(const k of ORD)if(eq.includes(k))mine.w[k]=LV.w[k];return radarOn(1)}phase='me';newTurn();ui()}
/* radar: once before the first shot and again whenever enough hits have charged it */
function radarOn(first){const r=LV.rad,j=(camp-1)%6===0&&first;phase='radar';wep=null;down=null;busy=false;rad={first,v:0};
 const novo=j&&(camp>24?'Neprijatelj sada ometa i ovaj radar.':['','Neprijatelj se brani: radar hvata samo četvrtinu mora.','Neprijatelj ometa radar.','Obrana je jača: radar hvata samo jedan redak ili stupac.'][(camp-1)/6|0]);
 say(r.k==='full'?`Radar će na ${String(r.d).replace('.',',')} s pokazati brodove. Zapamti gdje su!`:[novo,r.jam?(r.jam>1?'Dva su odjeka lažna!':'Jedan je odjek lažan!'):'',r.k==='quad'?(novo&&!r.jam?'Odaberi koju.':'Odaberi četvrtinu.'):(novo&&!r.jam?'Odaberi koji.':'Odaberi redak ili stupac.')].filter(Boolean).join(' '));ui()}
function radarOff(){const f=rad.first;rad=null;phase='me';busy=false;down=null;if(f)newTurn();else say(`Još ${left} ${left===1?'hitac':left<5?'hica':'hitaca'}.`);ui()}
async function sweep(){if(busy||!rad)return;const id=gid,r=LV.rad,reg=radarReg(r.k,cur,rad.v);busy=true;if(!rad.first)mine.ch=0;rad.scan={t0:performance.now(),sweep:.75,d:r.d,jam:r.jam,echo:echoes(foe,reg,r.jam)};rad.reg=reg;say('Gledaj dobro!');sfx('radar');ui();await wait((.75+r.d+.2)*1000);if(id===gid)radarOff()}
const aiming=()=>(phase==='me'||phase==='radar')&&!busy;
function newTurn(){left=shots(mine);wep=null;down=null;say(left>1?`Na redu si, imaš ${left} ${left<5?'hica':'hitaca'}.`:'Na redu si. Odaberi polje i pali.')}
/* one square is struck: what happened, smoke and noise */
function strike(b,c,out){const r=hit(b,c);if(!r)return;out.push(r);if(r.s)r.s.sT=T;if(camp&&b===foe&&r.r>1&&mine.ch<LV.rad.n&&++mine.ch===LV.rad.n)sfx('full');anim.push({k:r.r>1?'boom':'splash',b,c,t:0,l:r.r===3?60:r.r>1?44:38,big:r.r===3});sfx(r.r===3?'sunk':r.r===2?'boom':'miss');ui()}
async function volley(b,list,quick){const id=gid,out=[];for(const c of list.filter(c=>!b.shot[c])){const f=calm?6:quick?14:26;sfx('fall');anim.push({k:'fall',b,c,t:0,l:f});await wait(f*17);if(id!==gid)return out;
  strike(b,c,out);await wait(quick?90:150);if(id!==gid)return out}return out}
/* several rockets in the air at once, one shortly after another */
async function barrage(b,list){const id=gid,out=[],l=calm?8:30;await Promise.all(list.filter(c=>!b.shot[c]).map(async(c,i)=>{await wait(i*75);if(id!==gid)return;if(i%3===0)sfx('rocket');anim.push({k:'rocket',b,c,t:0,l});await wait(l*16.7);if(id===gid)strike(b,c,out)}));if(id===gid)await wait(200);return out}
/* the torpedo clears every square it swims through and blows up at the first ship */
async function torpedoRun(b,path,v){const id=gid,out=[],l=path.length*(calm?2:7);sfx('torp');anim.push({k:'torp',b,c:path[0],v,n:path.length,t:0,l});for(const c of path){await wait(l/path.length*16.7);if(id!==gid)return out;if(at(b,c)&&!b.shot[c])strike(b,c,out);else if(!b.shot[c]){b.shot[c]=1;out.push({c,r:1})}}await wait(200);return out}
async function airRaid(b,list,c,v){const id=gid,out=[],l=calm?30:96;sfx('plane');anim.push({k:'plane',b,c,v,t:0,l});let was=0;for(const q of list){const p=((v?q/10|0:q%10)*16+34)/(Z*16+52)*l*16.7+120;await wait(p-was);was=p;if(id!==gid)return out;strike(b,q,out)}await wait(350);return out}
const tell=(o,who)=>{const sunk=o.filter(r=>r.r===3).map(r=>FLEET[r.s.i][2]),h=o.filter(r=>r.r>1).length;if(sunk.length)return sunk.join(', ')+'!';if(o.length===1)return`${who}${nm(o[0].c)}: ${h?'pogodak!':'promašaj.'}`;return h?`${who}${h} ${h===1?'pogodak':h<5?'pogotka':'pogodaka'}!`:who+'sve promašeno.'};
/* one fresh square on each of two ships */
function sonar(b){const s=b.ships.filter(s=>s.h<s.n).map(s=>cells(s).filter(q=>!b.shot[q]&&b.seen[q]!==2)).filter(a=>a.length),o=[];while(s.length&&o.length<2){const a=s.splice(rnd(s.length),1)[0],q=a[rnd(a.length)];b.seen[q]=2;o.push(q)}return o}
function scan(b,c){for(const k of near(c,1))if(!b.shot[k])b.seen[k]=at(b,k)?2:1;sfx('ping')}
async function useWep(b,own,k,c,v){own.w[k]--;if(k==='son'){const o=sonar(b);sfx('ping');return{t:o.length?`Sonar javlja: ${o.map(nm).join(' i ')}.`:'Sonar ne javlja ništa novo.'}}
 if(k==='izv'){scan(b,c);const n=near(c,1).filter(q=>b.seen[q]===2&&!b.shot[q]).length;return{t:n?`Izviđač javlja: ${n} ${n===1?'polje':'polja'} s brodom.`:'Izviđač javlja: ovdje nema ničega.'}}
 const q=targets(b,k,c,v),o=k==='tor'?await torpedoRun(b,q,v):k==='zra'?await airRaid(b,q.filter(x=>!b.shot[x]),c,v):await barrage(b,q);if(k==='kaz'&&o[0]?.r>1)o.push(...await barrage(b,near(c,1)));return{o,t:tell(o,WEP[k].n+': ')}}
async function fire(){if(phase==='radar')return sweep();if(phase!=='me'||busy)return;const id=gid;if(!wep&&foe.shot[cur]){say('To si polje već gađao.');return}
 if(wep&&WEP[wep].t!=='f'&&wep!=='nav'&&aimAt().every(c=>foe.shot[c])){say('Tu više nema što gađati.');return}
 busy=true;ui();let t;if(wep){const k=wep;wep=null;t=(await useWep(foe,mine,k,cur,wv)).t}else t=tell(await volley(foe,[cur]),'');
 if(id!==gid)return;left--;if(!alive(foe))return end(1);say(left>0?`${t} Još ${left}.`:t);
 if(left>0){busy=false;ui();return}await wait(1100);if(id===gid)ai()}
async function ai(){const id=gid;phase='ai';ui();let n=shots(foe);const many=n>1;
 while(n-->0){await wait(many?150:350);if(id!==gid)return;const w=aiWeapon();let t;if(w)t=(await useWep(mine,foe,...w)).t;else t=tell(await volley(mine,[pick(mine,camp?skill(LV.q):st.dif)],many),'');if(id!==gid)return;say('Protivnik: '+t);ui();if(!alive(mine))return end(0);await wait(n?300:1100);if(id!==gid)return}
 phase='me';busy=false;newTurn();ui()}
function end(w){phase='over';busy=false;const a=alive(mine);if(!camp)(w?st.w:st.l)[st.dif]++;else if(w){/* a level tried ahead of its turn keeps its stars but does not move the campaign */if(camp===st.c)st.c=Math.min(LAST,camp+1);st.cs[camp]=Math.max(st.cs[camp]||0,a>3?3:a>1?2:1)}save();won=w;res=w?'Pobjeda!':'Poraz';sfx(w?'win':'lose');say(w&&camp===LAST?`Kampanja je završena, sva su mora tvoja! Tebi ${plov(a)}.`:w?`Cijela protivnička flota je na dnu, a tebi ${plov(alive(mine))}.`:`Tvoja je flota potopljena. Protivniku ${plov(alive(foe))}.`);ui()}
const plov=n=>n===1?'plovi još jedan brod':n<5?`plove još ${n} broda`:`plovi još ${n} brodova`;

/* ---------- interface ---------- */
function btn(id,t,cls='',dis=0,pr){return`<button data-a="${id}" class="${cls}" ${dis?'disabled':''} ${pr===undefined?'':`aria-pressed="${pr}"`}>${t}</button>`}
const wname=(k,n=mine.w[k])=>`<span>${wicon(k)}<b>${n}</b></span><span>${WEP[k].n}${wep===k&&WEP[k].t==='v'?' '+WEP[k].a[wv]:''}</span>`;
function ui(){const p=phase==='place',L=camp?`Razina ${camp}: `:'';$('who').textContent=p?(camp?`Razina ${camp}, ${SEAS[sea]}`:'Tvoja flota'):phase==='radar'?L+'radar':phase==='me'?L+(L?'gađaj':'Protivničko more'):phase==='ai'?L+(L?'protivnik gađa':'Protivnik gađa'):res;$('side').hidden=p;$('quit').textContent=camp?'Razine':'Izbornik';
 $('ctl').innerHTML=p?btn('mix','Promiješaj','wide')+btn('go','U boj','go wide')+(camp?ORD.filter(k=>LV.w[k]).map(k=>btn(k,wname(k,LV.w[k]),'tile',0,eq.includes(k))).join(''):''):phase==='radar'?(LV.rad.k==='line'?btn('rv',rad.v?'Stupac ↓':'Redak →','',busy):'')+(rad.first?'':btn('rx','Odustani','',busy))+btn('fire','Uključi radar','go',busy):phase==='over'?(camp?(won&&camp<LAST?btn('next','Sljedeća razina','go'):btn('again',won?'Igraj ponovno':'Pokušaj ponovno','go')):btn('again','Nova bitka','go')):(camp?btn('rad',`<span><i class="ch">${Array.from({length:LV.rad.n},(_,i)=>`<s class="${i<mine.ch?'on':''}"></s>`).join('')}</i></span><span>Radar</span>`,'tile t3'+(mine.ch===LV.rad.n?' full':''),mine.ch<LV.rad.n||phase!=='me'||busy):'')+(camp||st.rul===2?Object.keys(mine.w).map(k=>btn(k,wname(k),'tile t3',!usable(k)||phase!=='me'||busy,wep===k)).join(''):'')+btn('fire','Pali','go',phase!=='me'||busy);
 if(!p)$('fleet').innerHTML=foe.ships.map(s=>`<div class="${s.h===s.n?'x':''}"><img src="${shipIcon(s.i)}" style="width:${s.n*18+10}%" alt=""><span>${FLEET[s.i][1]}</span></div>`).join('')}
const PTS=[[8,62],[25,34],[42,66],[59,36],[76,64],[92,36]];
function campaign(){gid++;phase='title';busy=false;screen('camp');const all=st.cs.reduce((a,z)=>a+(z||0),0);$('sum').textContent=`${all} od ${LAST*3} zvjezdica`;
 $('seas').innerHTML=SEAS.map((m,i)=>`<section class="sea" data-sea="${i}"><h2>${m}</h2><div class="way"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${PTS.map((p,j)=>j?`C${(PTS[j-1][0]+p[0])/2},${PTS[j-1][1]} ${(PTS[j-1][0]+p[0])/2},${p[1]} ${p}`:p).join(' ')}"/></svg>${PTS.map(([x,y],j)=>{const n=i*6+j+1,z=st.cs[n]||0;return`<button data-n="${n}" style="left:${x}%;top:${y}%" class="${n===st.c?'now':n>st.c&&!z?'far':''}" ${!SVE&&n>st.c?'disabled':''} aria-label="Razina ${n}${z?', zvjezdice: '+z:''}">${n}<i>${[1,2,3].map(q=>`<s class="${q<=z?'on':''}"></s>`).join('')}</i></button>`}).join('')}</div></section>`).join('');$('seas').querySelector(`[data-n="${st.c}"]`).scrollIntoView({block:'center'})}
function setSea(n){sea=n;document.body.dataset.sea=n}
function menu(){gid++;phase='title';camp=0;setSea((st.c-1)/6|0);screen('title');busy=false;fit();$('tocamp').textContent=st.cs[LAST]?'Kampanja':'Kampanja, razina '+st.c;
 $('s-dif').innerHTML=DIF.map((d,i)=>btn(i,d,'',0,st.dif===i)).join('');$('s-rul').innerHTML=RUL.map((d,i)=>btn(i,d[0],'',0,st.rul===i)).join('');$('s-txt').textContent=RUL[st.rul][1];
 $('snd').textContent='Zvuk: '+(st.snd?'da':'ne');const w=st.w[st.dif],l=st.l[st.dif];$('stat').textContent=w+l?`${DIF[st.dif]}: pobjede ${w}, porazi ${l}.`:''}
for(const[id,k]of[['s-dif','dif'],['s-rul','rul']])$(id).onclick=e=>{const b=e.target.closest('button');if(b){st[k]=+b.dataset.a;save();menu();$(id).children[st[k]].focus()}};
$('snd').onclick=()=>{st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();menu()};
$('play').onclick=()=>place();$('tocamp').onclick=campaign;$('cback').onclick=menu;$('quit').onclick=()=>camp?campaign():menu();
$('seas').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)place(+b.dataset.n)};
$('ctl').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;if(a==='mix'){mine.ships=randomFleet();sel=null;sfx('tick')}else if(a==='go')start();else if(a==='again')place(camp);else if(a==='next')place(camp+1);else if(a==='fire')fire();else if(a==='rad')radarOn(0);else if(a==='rx')radarOff();else if(a==='rv'){rad.v^=1;sfx('tick');ui()}else if(WEP[a]&&phase==='place'){/* a fourth choice pushes out the oldest one */const i=eq.indexOf(a);if(i>=0)eq.splice(i,1);else{eq.push(a);if(eq.length>LV.slots)eq.shift()}sfx('tick');say(WEP[a].h);ui()}else if(WEP[a]){if(wep===a&&WEP[a].t==='v'&&!wv)wv=1;else{wep=wep===a?null:a;wv=0}say(!wep?'Odaberi polje i pali.':WEP[a].h+(WEP[a].t==='v'?(wv?' Smjer je promijenjen.':' Dodirni gumb opet za drugi smjer.'):WEP[a].t==='f'?' Stisni Pali.':''));ui()}};

const big=$('big'),cellAt=e=>{const r=big.getBoundingClientRect(),b=big.clientLeft,k=(Z*16+M)/big.clientWidth,x=Math.floor(((e.clientX-r.x-b)*k-10)/16),y=Math.floor(((e.clientY-r.y-b)*k-10)/16);return[x,y]},cl=v=>Math.max(0,Math.min(Z-1,v));
function rotate(s,c){const k=cells(s).indexOf(c),o={...s,v:s.v?0:1};if(k>0){if(s.v){o.x=s.x-k;o.y=s.y+k}else{o.x=s.x+k;o.y=s.y-k}}
 o.x=Math.max(0,Math.min(o.v?Z-1:Z-o.n,o.x));o.y=Math.max(0,Math.min(o.v?Z-o.n:Z-1,o.y));for(const d of[0,1,-1,2,-2,3,-3,4,-4])for(const a of['x','y']){const q={...o,[a]:o[a]+d};if(fits(mine.ships,q)){Object.assign(s,q);sfx('tick');return}}say('Ovdje nema mjesta za okretanje.')}
let down=null;
big.onpointerdown=e=>{if(e.button)return;const[x,y]=cellAt(e);if(phase==='place'){const c=x+y*10,s=x>=0&&y>=0&&x<Z&&y<Z&&at(mine,c);if(!s)return;big.setPointerCapture(e.pointerId);sel=s;drag={s,dx:x-s.x,dy:y-s.y,c,g:{...s},ok:true,mv:false};return}
 if(!aiming())return;const c=cl(x)+cl(y)*10;down={c,same:c===cur&&down?.seen,seen:1};cur=c;if(e.pointerType==='touch')big.setPointerCapture(e.pointerId)};
big.onpointermove=e=>{const[x,y]=cellAt(e);if(drag){const s=drag.s,g=drag.g;g.x=Math.max(0,Math.min(s.v?Z-1:Z-s.n,x-drag.dx));g.y=Math.max(0,Math.min(s.v?Z-s.n:Z-1,y-drag.dy));if(g.x!==s.x||g.y!==s.y)drag.mv=true;drag.ok=fits(mine.ships,g);return}
 if(aiming()&&(e.pointerType==='mouse'||e.buttons)){if(e.pointerType==='mouse'&&(x<0||y<0||x>=Z||y>=Z))return;cur=cl(x)+cl(y)*10}};
big.onpointerup=e=>{if(e.button)return;if(drag){const d=drag;drag=null;if(!d.mv)rotate(d.s,d.c);else if(d.ok){d.s.x=d.g.x;d.s.y=d.g.y;sfx('tick')}else say('Brodovi se ne smiju preklapati.');return}
 if(aiming()&&down){const mouse=e.pointerType==='mouse';if(mouse||(down.same&&cur===down.c))fire();else{sfx('tick');if(phase==='radar')say(LV.rad.k==='full'?'Stisni Uključi radar.':'Dodirni još jednom ili stisni Uključi radar.');else if(!wep)say(`Nišan je na ${nm(cur)}. Dodirni još jednom ili stisni Pali.`)}}};
big.onpointercancel=()=>{drag=null;down=null};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||phase==='title')return;const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
 if(d){e.preventDefault();if(aiming()){cur=cl(cur%10+d[0])+cl((cur/10|0)+d[1])*10}else if(phase==='place'){sel??=mine.ships[0];for(let k=1;k<10;k++){const q={...sel,x:sel.x+d[0]*k,y:sel.y+d[1]*k};if(fits(mine.ships,q)){Object.assign(sel,q);break}}}return}
 if(aiming()&&e.key.toLowerCase()==='r'&&wep&&WEP[wep].t==='v'){wv^=1;sfx('tick');ui()}else if(aiming()&&camp&&e.key.toLowerCase()==='r'){if(phase==='me'){if(mine.ch===LV.rad.n)radarOn(0)}else if(LV.rad.k==='line'){rad.v^=1;ui()}}if(e.key==='Escape'&&phase==='radar'&&!busy&&!rad.first)radarOff();
 if(phase==='place'&&sel&&e.key.toLowerCase()==='r')rotate(sel,cells(sel)[0]);if(phase==='place'&&e.key.toLowerCase()==='n')sel=mine.ships[((sel?.k??-1)+1)%5];
 if((e.key===' '||e.key==='Enter')&&document.activeElement?.tagName!=='BUTTON'&&aiming()&&!e.repeat){e.preventDefault();fire()}});

/* iPhone Safari zooms the page on two quick taps even with touch-action:none, so the game controls cancel the touch itself; pointer events still arrive */
document.addEventListener('touchstart',e=>{if(e.cancelable&&e.target.closest?.('#big'))e.preventDefault()},{passive:false});
for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
/* canvases follow the real size of the element on the screen */
function fit(){const d=Math.min(2,devicePixelRatio||1),set=(c,w,h)=>{w=Math.round(w);h=Math.round(h);if(w&&h&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}};const a=$('art'),q=Math.min(d,1.5);set(a,a.clientWidth*q,a.clientHeight*q);for(const c of[big,$('small')])set(c,c.clientWidth*d,c.clientWidth*d)}
new ResizeObserver(fit).observe(big);new ResizeObserver(fit).observe($('small'));addEventListener('resize',fit);
let last=0,acc=0,odd=0;
function draw(){const s=document.body.dataset.scr;if(s==='title')art();else if(s==='game'){if(phase==='place')drawBoard(big,mine,{all:1,drag,sel:drag?null:sel});else{drawBoard(big,foe,{all:phase==='over',aim:phase==='me'&&!busy?aimAt():null,rad:phase==='radar'?{reg:rad.reg||radarReg(LV.rad.k,cur,rad.v),scan:rad.scan}:null});if($('small').clientWidth)drawBoard($('small'),mine,{all:1})}}}
function frame(t){requestAnimationFrame(frame);acc+=Math.min(100,t-last||0);last=t;while(acc>=16.6){acc-=16.667;T++;for(const a of anim)a.t++;anim=anim.filter(a=>a.t<a.l)}odd^=1;if(odd||anim.length||drag)draw()/* calm sea needs only every other frame */}
/* console handle, also used for automated play-testing */
window.brodovi={get Z(){return Z},set Z(v){Z=v},board,hit,pick,density,alive,near,cells,fits,place,start,fire,draw,aim(c,w,v){cur=c;wep=w||null;wv=v||0},st,level,LAST,old40,radarReg,echoes,setSea,level,targets,bestWep,skill,at,campaign,menu,scan,sonar,EXTRA,WEP,strike,get s(){return{phase,mine,foe,busy,left}}};
menu();requestAnimationFrame(frame);
/* labels are painted into the water picture, so paint it again once the font has arrived */
document.fonts?.ready.then(()=>WATER.clear());
