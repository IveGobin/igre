/* the battle of the day is drawn with a generator seeded by the date, so it is the same for everybody */
let RNG=Math.random;
const $=i=>document.getElementById(i),rnd=n=>Math.floor(RNG()*n),KEY='brodovi-1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let st={dif:1,rul:0,snd:true,w:[0,0,0],l:[0,0,0],c:1,cs:[],v:0,up:{},day:null};try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
/* the campaign has 30 levels, six in each sea; difficulty is still reckoned on the older scale of 40 */
const LAST=30,old40=n=>1+Math.round((n-1)*39/29);
if(st.v!==2){const c=[];let k=1;for(let n=1;n<=LAST;n++){if(st.cs[old40(n)])c[n]=st.cs[old40(n)];if(old40(n)<=st.c)k=n}while(c[k]&&k<LAST)k++;st.c=k;st.cs=c;st.v=2;delete st.pal}
/* levels open one by one; those already won always stay open */
const open=n=>n<=st.c||!!st.cs[n];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const DIF=['Mornar','Kapetan','Admiral'],RUL=[['Klasično','Svatko puca jednom, pa je na redu drugi.'],['Salva','Imaš onoliko hitaca koliko ti brodova još plovi.'],['Oružja','Jedan hitac po potezu, a tri broda nose i posebno oružje.']];
const FLEET=[[5,'Nosač','Nosač je potopljen'],[4,'Bojni brod','Bojni brod je potopljen'],[3,'Krstarica','Krstarica je potopljena'],[3,'Podmornica','Podmornica je potopljena'],[2,'Razarač','Razarač je potopljen'],[1,'Čamac','Čamac je potopljen'],[3,'Teretnjak','Teretnjak je potopljen'],[2,'Topovi','Topovi su uništeni'],[2,'Most','Zapovjedni most je uništen'],[2,'Strojarnica','Strojarnica je uništena']];
/* quick battle: s carrying ship, c supply. Campaign: u level that unlocks it, b supply at that point.
   t: v = two directions (a: their arrows), f = needs no target */
const WEP={raf:{s:1,n:'Rafal',c:2,h:'Rafal gađa pet polja u križ.'},
 izv:{s:0,n:'Izviđač',c:1,u:1,b:2,h:'Izviđač otkriva devet polja, ali ne puca.'},
 red:{n:'Trojka',u:2,b:3,t:'v',a:['→','↓'],h:'Trojka gađa tri polja u nizu.'},
 dij:{n:'Dijagonala',u:4,b:2,t:'v',a:['↘','↗'],h:'Dijagonala gađa pet polja ukoso.'},
 kaz:{n:'Kazetna',u:6,b:2,h:'Kazetna gađa jedno polje. Ako pogodi, rasprsne se na svih osam oko njega.'},
 tor:{s:3,n:'Torpedo',c:2,u:8,b:2,t:'v',a:['↑','→'],h:'Torpedo plovi cijelim stupcem i pogađa prvi brod na putu.'},
 cik:{n:'Cik-cak',u:10,b:2,t:'v',a:['→','↓'],h:'Cik-cak vijuga kroz tri reda i gađa sedam polja.'},
 son:{n:'Sonar',u:12,b:2,t:'f',h:'Sonar bilo gdje na moru otkriva po jedno polje na dva broda.'},
 zra:{n:'Zračni napad',u:14,b:2,t:'v',a:['→','↓'],h:'Avion preleti cijeli red i bombardira svako drugo polje.'},
 sah:{n:'Šahovnica',u:17,b:1,h:'Šahovnica gađa svako drugo polje na površini pet puta pet.'},
 tes:{n:'Teška',u:20,b:1,h:'Teška raketa gađa svih devet polja oko nišana.'},
 kis:{n:'Kiša',u:23,b:1,t:'f',h:'Kiša raketa gađa dvanaest nasumičnih polja.'},
 nav:{n:'Navođena',u:26,b:2,h:'Navođena raketa skreće na brod do dva polja od nišana.'},
 /* never chosen: it comes by itself where a submarine dives */
 dub:{n:'Dubinska',b:4,h:'Dubinska bomba gađa devet polja, ali pogađa samo podmornice.'}};
const ORD=Object.keys(WEP).filter(k=>WEP[k].u).sort((a,b)=>WEP[a].u-WEP[b].u),SEAS=['Jadran','Sredozemlje','Atlantik','Tihi ocean','Ledeno more'];
/* side of the square sea, 10 in quick battle; the campaign starts small and grows. Squares are always numbered x+y*10 */
let Z=10,isle=new Set(),mines0=new Set();const ALL=()=>[...Array(100).keys()].filter(c=>c%10<Z&&c<Z*10);
/* campaign level 1-30: enemy fleet, supplies of both sides and how well the enemy aims */
function level(nn){const n=old40(nn),own=ORD.filter(k=>WEP[k].u<=nn),w={},e={};
 /* w: what you could take along; slots: how many kinds you may */
 for(const k of own)w[k]=WEP[k].b+EXTRA.filter(x=>nn>=x&&x>WEP[k].u).length;
 const ek=['tor','izv','red','dij','zra','cik','tes'],kinds=nn<18?4:nn<25?6:7;for(let i=0;i<Math.max(0,Math.floor((n-6)/9));i++){const k=ek[(i+nn)%kinds];e[k]=(e[k]||0)+1}
 const f=n<4?[1,2,4]:n<9?[1,2,3,4]:[0,1,2,3,4];if(n>18)f.push(4);if(n>26)f.push(2);if(n>34)f.push(4);if(MIS[nn].deep){w.dub=WEP.dub.b}
 if(MIS[nn].t==='protect')for(const k in e)delete e[k];
 const u=st.up,rad=radarOf(nn);rad.d+=.3*(u.rad||0);rad.n=Math.max(2,rad.n-(u.pun||0));for(const k in w)w[k]+=u.str||0;
 return{n:nn,sea:(nn-1)/6|0,arm:u.okl||0,t:'fleet',f,...MIS[nn],rad,w,slots:(nn>18?4:3)+(u.pre||0),e,z:n<5?7:n<13?8:n<25?9:10,q:[0,1,(n-1)/(MIS[nn].t==='protect'?70:44)],nw:own.find(k=>WEP[k].u===nn)}}
/* kinds to carry: last choice, but a new weapon always gets a place */
function loadout(L){const own=Object.keys(L.w).filter(k=>k!=='dub');let q=(st.eq||[]).filter(k=>L.w[k]&&k!=='dub');if(L.nw)q=[...q.filter(k=>k!==L.nw),L.nw];for(const k of own.reverse())if(q.length<L.slots&&!q.includes(k))q.unshift(k);return q.slice(-L.slots)}
/* radar: every sea has a weaker one. k: full sea, quad = a quarter, line = one row or column; d: seconds on screen; jam: false echoes; n: hits that charge it, fewer where it is weaker */
const radarOf=n=>{const j=(n-1)%6;return[{k:'full',n:5,d:(10-j)/10,jam:0},{k:'quad',n:5,d:(20-j)/20,jam:0},{k:'quad',n:4,d:1,jam:j>3?2:1},{k:'line',n:4,d:1.2,jam:0},{k:'line',n:3,d:1,jam:1}][(n-1)/6|0]};
/* squares the radar covers when aimed at c; v: column instead of row */
function radarReg(k,c,v){if(k==='full')return ALL();const x=c%10,y=c/10|0;if(k==='line')return ALL().filter(q=>v?q%10===x:(q/10|0)===y);const h=Math.ceil(Z/2),X=x<Z/2?0:Z-h,Y=y<Z/2?0:Z-h;return ALL().filter(q=>q%10>=X&&q%10<X+h&&q>=Y*10&&q<(Y+h)*10)}
/* echoes: runs of squares where ships still hide, and false ones which look just the same */
function echoes(b,reg,jam){const In=new Set(reg.filter(c=>!inFog(b,c))),o=[...b.dec].filter(c=>In.has(c)).map(c=>[c]);if(part(b,8))jam++;for(const s of b.ships){if(s.h===s.n||s.deep)continue;if(isPart(s)){for(const c of cells(s))if(In.has(c)&&!b.shot[c])o.push([c]);continue}let run=[];for(const c of cells(s)){if(In.has(c)&&!b.shot[c])run.push(c);else if(run.length){o.push(run);run=[]}}if(run.length)o.push(run)}
 const free=c=>In.has(c)&&!b.shot[c]&&b.seen[c]!==1&&!at(b,c)&&!o.some(r=>r.includes(c));for(let i=0,t=0;i<jam&&t<60;t++){const n=t>40?1:2+rnd(2),q=cells({x:reg[0]%10+rnd(Z),y:(reg[0]/10|0)+rnd(Z),v:rnd(2),n});if(q.every(free)){o.push(q);i++}}return o}
const EXTRA=[11,18,24,28];

/* ---------- rules ---------- */
/* parts of a boss are blocks of two by two, everything else is a line */
const cells=s=>s.i>6?[0,1,10,11].map(c=>c+s.x+s.y*10):Array.from({length:s.n},(_,i)=>s.v?s.x+(s.y+i)*10:s.x+i+s.y*10);
const fits=(ships,s)=>s.x>=0&&s.y>=0&&(s.i>6?s.x<Z-1&&s.y<Z-1:s.v?s.x<Z&&s.y+s.n<=Z:s.y<Z&&s.x+s.n<=Z)&&!cells(s).some(c=>isle.has(c)||mines0.has(c))&&!ships.some(o=>o!==s&&o.k!==s.k&&cells(o).some(c=>cells(s).includes(c)));
function randomFleet(t=[0,1,2,3,4]){again:for(;;){const a=[];for(let k=0;k<t.length;k++){const i=t[k];let s,z=0;if(i===9){/* the boss: three blocks in one line, engine room at the stern */let q;do{if(z++>300)continue again;const v=rnd(2),x=rnd(Z),y=rnd(Z);q=[9,8,7].map((i,j)=>({k:k+j,i,n:4,x:x+(v?0:j*2),y:y+(v?j*2:0),v,h:0}))}while(!q.every(s=>fits(a,s)));a.push(...q);k+=2;continue}
  do{if(z++>300)continue again;s={k,i,n:FLEET[i][0],x:rnd(Z),y:rnd(Z),v:rnd(2),h:0}}while(!fits(a,s));a.push(s)}return a}}
const board=(t,w)=>({ships:randomFleet(t),mines:new Set(mines0),dec:new Set(),buoy:new Set(),shot:Array.from({length:100},(_,c)=>isle.has(c)?9:0),seen:Array(100).fill(0),w:w||{raf:2,tor:2,izv:1}});
const at=(b,c)=>b.ships.find(s=>cells(s).includes(c)),alive=b=>b.ships.filter(s=>s.h<s.n).length;
/* shot: 1 miss, 2 hit, 3 sunk, 9 land. Results also: 4 something is below the surface, 5 a mine went off, 6 the armour held.
   deep: the blow reaches under water */
const good=r=>r.r===2||r.r===3;
function hit(b,c,deep){if(b.shot[c])return null;if(b.mines.delete(c)){b.shot[c]=1;return{c,r:5}}if(b.dec.delete(c)){b.buoy.add(c);b.shot[c]=1;return{c,r:1,d:1}}const s=at(b,c);if(s&&b.arm>0){b.arm--;return{c,r:6}}if(s?.deep){if(!deep){b.seen[c]=3;return{c,r:4}}s.deep=false;for(const q of cells(s))if(b.seen[q]===3)b.seen[q]=2}if(!s){b.shot[c]=1;return{c,r:1}}s.h++;b.shot[c]=2;if(s.h===s.n){for(const k of cells(s))b.shot[k]=3;return{c,r:3,s}}return{c,r:2}}
const near=(c,full)=>{const x=c%10,y=c/10|0,o=[];for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if((full||!i||!j)&&x+i>=0&&x+i<Z&&y+j>=0&&y+j<Z)o.push(x+i+(y+j)*10);return o};
function torPath(b,x,row){const p=[];for(let i=0;i<Z;i++){const c=row?i+x*10:x+(Z-1-i)*10;if(isle.has(c))break;p.push(c);if(!b.shot[c]&&(at(b,c)||b.mines.has(c)||b.dec.has(c)))break}return p}
/* weapon shapes as [dx,dy] from the aim, for the first direction; the second one swaps or mirrors them */
const SHAPE={red:[-1,0,1].map(i=>[i,0]),dij:[-2,-1,0,1,2].map(i=>[i,i]),cik:[-3,-2,-1,0,1,2,3].map((i,j)=>[i,[-1,0,1,0][j%4]]),raf:[[0,0],[1,0],[-1,0],[0,1],[0,-1]],
 tes:[-1,0,1].flatMap(y=>[-1,0,1].map(x=>[x,y])),sah:[-2,-1,0,1,2].flatMap(y=>[-2,-1,0,1,2].filter(x=>(x+y)%2===0).map(x=>[x,y]))};SHAPE.izv=SHAPE.dub=SHAPE.tes;
const shape=(k,c,v)=>SHAPE[k].map(([i,j])=>!v?[i,j]:k==='dij'?[i,-j]:[j,i]).map(([i,j])=>[c%10+i,(c/10|0)+j]).filter(([x,y])=>x>=0&&y>=0&&x<Z&&y<Z).map(([x,y])=>x+y*10);
const row=(c,v)=>Array.from({length:Z},(_,i)=>v?c%10+i*10:i+(c/10|0)*10);
/* squares shown under the aim, and the squares really hit */
const foot=(k,c,v)=>SHAPE[k]?shape(k,c,v):k==='tor'?row(c,!v):k==='zra'?row(c,v).filter(q=>(v?(q/10|0)-(c/10|0):q%10-c%10)%2===0):k==='son'||k==='kis'?[]:[c];
function targets(b,k,c,v){if(k==='tor')return v?torPath(b,c/10|0,1):torPath(b,c%10);if(k==='kis'){const f=ALL().filter(q=>!b.shot[q]&&b.seen[q]!==1),o=[];while(f.length&&o.length<12)o.push(f.splice(rnd(f.length),1)[0]);return o}
 if(k==='nav'){let best=c,m=9;for(const q of ALL()){const d=Math.max(Math.abs(q%10-c%10),Math.abs((q/10|0)-(c/10|0)));if(d<3&&d<m&&!b.shot[q]&&at(b,q)){m=d;best=q}}if(b.shot[best]){let n=99;for(const q of ALL()){const d=Math.hypot(q%10-c%10,(q/10|0)-(c/10|0));if(!b.shot[q]&&d<n){n=d;best=q}}}return[best]}return foot(k,c,v)}

/* ---------- computer: counts how many ways the remaining ships could cover each square ---------- */
function density(b){const d=Array(100).fill(0),open=b.shot.some(v=>v===2);for(const s of b.ships){if(s.h===s.n)continue;for(let v=0;v<2;v++)for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){if(s.i>6?v||x>Z-2||y>Z-2:v?y+s.n>Z:x+s.n>Z)continue;let k=0,ok=1;const q=cells({x,y,v,n:s.n,i:s.i});for(const c of q){if(b.shot[c]===1||b.shot[c]>2||(b.seen[c]===1&&!b.shot[c])){ok=0;break}if(b.shot[c]===2)k+=2;else if(b.seen[c]===2)k+=1}if(!ok)continue;const w=k?20**Math.min(4,k):open?.01:1;for(const c of q)if(!b.shot[c])d[c]+=w}}return d}
function pick(b,dif){const fr=ALL().filter(c=>!b.shot[c]&&b.seen[c]!==1),any=fr.length?fr:ALL().filter(c=>!b.shot[c]);
 const nx=any.filter(c=>near(c).some(k=>b.shot[k]===2));if(dif===0)return nx.length&&Math.random()<.55?nx[rnd(nx.length)]:any[rnd(any.length)];
 if(dif===1&&!b.shot.includes(2)&&!any.some(c=>b.seen[c]===2)){const e=any.filter(c=>(c%10+(c/10|0))%2===0),q=e.length?e:any;return q[rnd(q.length)]}
 const d=density(b),m=Math.max(...any.map(c=>d[c])),q=any.filter(c=>d[c]>=m*.999);return q[rnd(q.length)]}
/* best weapon, square and direction against board b; used by the enemy (and by test games) */
function bestWep(b,own,u){const k=u[rnd(u.length)],d=density(b);let best=0,v=-1,dir=0;for(const c of ALL())for(let z=0;z<(WEP[k].t==='v'?2:1);z++){const q=foot(k,c,z).reduce((a,n)=>a+d[n],0);if(q>v){v=q;best=c;dir=z}}return[k,best,dir]}
const skill=q=>Math.random()<q[2]?q[1]:q[0];
function aiWeapon(){if(!camp&&st.rul!==2||mine.shot.includes(2)||Math.random()>(camp?.12+LV.n*.006:[.12,.25,.4][st.dif]))return null;const u=Object.keys(foe.w).filter(k=>foe.w[k]&&(camp||foe.ships[WEP[k].s].h<foe.ships[WEP[k].s].n));return u.length?bestWep(mine,foe,u):null}

