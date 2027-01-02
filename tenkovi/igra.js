/* ---------- state ---------- */
const cv=$('c'),DX=[0,1,0,-1],DY=[-1,0,1,0],F=new Uint8Array(N*N),CODE={'#':1,t:1,b:1,S:2,W:3,B:4,I:5};
let mode='title',L=null,T0=0,me=null,ally=null,truck=null,foes=[],shots=[],fx=[],item=null,queue=[],mines=[],morts=[],props=[],portals=[],sold=[],plane=null,flare=0;
let lives=3,lost=0,kills=0,saved=0,total=0,timer=0,clock=0,shovel=0,flagHp=0,flagInv=0,endT=0,endWhy='',spT=0,spN=0,fresh=null,ab=0,abMax=8,comboT=0,msgT=0,itemT=0,run=null,keyN=0,fails={};
const say=s=>{$('msg').innerHTML=s?`<span>${s}</span>`:'';msgT=130};

/* ---------- field ---------- */
const free=(x,y,z=16,wet)=>{if(x<0||y<0||x>S-z||y>S-z)return false;const a=Math.floor(x/4),b=Math.floor((x+z-.1)/4),c=Math.floor(y/4),d=Math.floor((y+z-.1)/4);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k=F[j*N+i];if(k===1||k===2||k===3&&!wet||k>5)return false}return true};
const onWater=t=>!free(t.x,t.y)&&free(t.x,t.y,16,1),can=(t,x,y)=>free(x,y,t.z||16,t===me&&(t.boat||onWater(t)));
const over=(a,x,y,z=16)=>{const w=a.z||16;return x-a.x<w-.5&&a.x-x<z-.5&&y-a.y<w-.5&&a.y-y<z-.5};
const bodies=()=>{const a=me&&!me.dead?[me]:[];if(ally)a.push(ally);if(truck)a.push(truck);return a.concat(foes)};
const fill=(x,y,w,h,k)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<N&&j<N)F[j*N+i]=k;mark(Math.max(0,x),Math.max(0,y));mark(Math.min(N-1,x+w-1),Math.min(N-1,y+h-1))};
/* walls round the flag; never built on top of a tank */
function fort(k){if(!L.flag)return;const bs=bodies();for(let y=46;y<52;y++)for(let x=22;x<30;x++)if((y<48||x<24||x>27)&&!bs.some(b=>over(b,x*4,y*4,4)))F[y*N+x]=k;mark(22,46);mark(29,51)}
function loadMap(){F.fill(0);L.rows.forEach((r,y)=>{for(let x=0;x<13;x++){const c=tileOf(r&&L.rows,x,y),k=CODE[c];if(k)for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(!(c==='t'&&a>1||c==='b'&&a<2))F[(y*4+a)*N+x*4+b]=k}});
 props=[];portals=[];sold=[];const E=extras(L,L.rows);for(const[x,y]of E.dep){fill(x*4,y*4,4,4,7);props.push({k:'dep',x:x*16,y:y*16,z:16,v:6})}for(const[x,y]of E.bar){fill(x*4,y*4,4,4,0);fill(x*4+1,y*4+1,2,2,7);props.push({k:'bar',x:x*16+4,y:y*16+4,z:8})}
 for(const[x,y]of E.por){fill(x*4,y*4,4,4,0);portals.push({x:x*16+8,y:y*16+8})}for(const[x,y]of E.sol)sold.push({x:x*16+8,y:y*16+8});
 if(L.flag){fill(24,48,4,4,6);fort(1)}return E}

/* distance to a tile for every other tile; bricks cost more because they have to be shot away */
let flds={},grid=null,gridT=-99;
function tiles(){if(grid&&T0-gridT<30&&T0>=gridT)return grid;gridT=T0;grid=new Uint8Array(169);for(let y=0;y<13;y++)for(let x=0;x<13;x++){let v=0;for(let j=0;j<4&&v<2;j++)for(let i=0;i<4;i++){const k=F[(y*4+j)*N+x*4+i];if(k===1)v=1;else if(k===2||k===3||k>5){v=2;break}}grid[y*13+x]=v}/* towers and the star fortress never move, so the way leads round them */for(const e of foes)if(e.k===10||e.k===12||e.bt===5)for(let y=Math.floor((e.y+1)/16);y<=Math.floor((e.y+(e.z||16)-1)/16);y++)for(let x=Math.floor((e.x+1)/16);x<=Math.floor((e.x+(e.z||16)-1)/16);x++)grid[y*13+x]=2;return grid}
function field(tx,ty){tx=Math.max(0,Math.min(12,tx));ty=Math.max(0,Math.min(12,ty));const key=tx+ty*13,o=flds[key];if(o&&T0-o.t<30&&T0>=o.t)return o.d;const g=tiles(),d=new Uint16Array(169).fill(9999),q=[key];d[key]=0;for(let h=0;h<q.length&&h<4000;h++){const c=q[h],x=c%13,y=c/13|0;for(let k=0;k<4;k++){const a=x+DX[k],b=y+DY[k];if(a<0||b<0||a>12||b>12)continue;const n=a+b*13;if(g[n]>1)continue;const v=d[c]+(g[n]?3:1);if(v<d[n]){d[n]=v;q.push(n)}}}flds[key]={t:T0,d};return d}
const tx=t=>Math.round((t.x+((t.z||16)-16)/2)/16),ty=t=>Math.round((t.y+((t.z||16)-16)/2)/16);
function bestDir(t,o,away){const d=field(tx(o),ty(o)),x=tx(t),y=ty(t);let b=-1,bv=away?-1:1e9;for(let k=0;k<4;k++){const a=x+DX[k],c=y+DY[k];if(a<0||c<0||a>12||c>12)continue;let v=d[a+c*13];if(v>=9999)continue;if(away){if((k^t.d)===2)v-=3;if(v>bv){bv=v;b=k}}else if(v<bv){bv=v;b=k}}return b}

/* ---------- movement ---------- */
function turn(t,d){if(d<0||t.d===d)return;if((t.d^d)&1){const k=d&1?'y':'x';for(const q of[8,4]){const v=Math.round(t[k]/q)*q;if(k==='x'?can(t,v,t.y):can(t,t.x,v)){t[k]=v;break}}}t.d=d}
function crush(x,y,z=32){let n=0;for(let j=Math.max(0,Math.floor(y/4));j<=Math.min(51,Math.floor((y+z-.1)/4));j++)for(let i=Math.max(0,Math.floor(x/4));i<=Math.min(51,Math.floor((x+z-.1)/4));i++)if(F[j*N+i]===1){F[j*N+i]=0;mark(i,j);n++}if(n){chips(x+z/2,y+z/2,LOOK[L.area].br[0],10);sfx('brick')}return n}
function move(t,sp){const x=t.x+DX[t.d]*sp,y=t.y+DY[t.d]*sp;if(t.bt===1)crush(x,y);
 if(!can(t,x,y)){const a=t.d&1?'x':'y',v=Math.round(t[a]/4)*4;if(Math.abs(v-t[a])<=1&&(a==='x'?can(t,v,t.y):can(t,t.x,v)))t[a]=v;return false}
 for(const o of bodies())if(o!==t&&over(o,x,y,t.z)&&!over(o,t.x,t.y,t.z))return false;const f=t.f||0;t.f=f+sp;if(Math.floor(f/1.6)!==Math.floor(t.f/1.6))trail(t);t.x=x;t.y=y;if(portals.length)port(t);return true}
/* a passage is exactly one tank wide, so when the way ahead is a wall but an opening starts close by, the tank slides over to it;
   after a turn it looks further in the direction it was driving, so turning a little early or late still gets in */
function ease(t,sp){const d=t.d,a=d&1?'y':'x',at=(v,q)=>can(t,d&1?t.x+DX[d]*q:v,d&1?v:t.y+DY[d]*q);if(at(t[a],sp))return;const w=T0-(t.tt??-99)<45?t.ts:0;let b=null,bc=99;
 for(let v=Math.ceil((t[a]-12)/4)*4;v<=t[a]+12;v+=4){const q=Math.abs(v-t[a]),s=Math.sign(v-t[a]),c=s===w?q-4:q;if(c<=8&&c<bc&&at(v,1)&&at(v,6)){b=v;bc=c}}
 if(b===null)return;const n=Math.abs(b-t[a])<=sp?b:t[a]+Math.sign(b-t[a])*sp;if(!at(n,0))return;const x=d&1?t.x:n,y=d&1?n:t.y;if(bodies().some(o=>o!==t&&over(o,x,y)&&!over(o,t.x,t.y)))return;t[a]=n;t.f=(t.f||0)+sp}
/* portals come in pairs 0-1 and 2-3 */
function port(t){let near=0;for(let i=0;i<portals.length;i++){const p=portals[i],q=Math.hypot(t.x+8-p.x,t.y+8-p.y);if(q<12)near=1;if(q<3.4&&!t.pp&&(t.z||16)===16){const o=portals[i^1];if(!o||bodies().some(b=>b!==t&&over(b,o.x-8,o.y-8)))continue;part('b',p.x,p.y,10,.8,4,22);t.x=o.x-8;t.y=o.y-8;t.pp=1;part('b',o.x,o.y,10,.8,4,22);sfx('tele');return}}if(!near)t.pp=0}

/* ---------- shots and damage ---------- */
/* a: angle away from the barrel; every other field of the shot comes from the tank */
function shoot(t,sp,o={}){const h=(t.z||16)/2,d=o.d??t.d,a=(d-1)*Math.PI/2+(o.a||0),s={x:t.x+h+DX[d]*h+Math.abs(DY[d])*(o.o||0),y:t.y+h+DY[d]*h+Math.abs(DX[d])*(o.o||0),d,vx:o.a?Math.cos(a)*sp:DX[d]*sp,vy:o.a?Math.sin(a)*sp:DY[d]*sp,sp,pow:o.pow,k:o.k,ang:!!o.a,t,tm:t===me||t===ally};shots.push(s);t.rc=8;if(fxOn){fx.push({k:'fl',x:s.x,y:s.y,t:0,l:7});part('s',s.x,s.y,2,.3,2.4,16)}return s}
/* a shot in any direction, for bosses and towers */
function aimed(t,x,y,sp,a=0){const h=(t.z||16)/2,cx=t.x+h,cy=t.y+h,q=Math.atan2(y-cy,x-cx)+a,r=h*.95;t.aim=Math.atan2(y-cy,x-cx)+Math.PI/2;shots.push({x:cx+Math.cos(q)*r,y:cy+Math.sin(q)*r,vx:Math.cos(q)*sp,vy:Math.sin(q)*sp,d:(Math.round(q/(Math.PI/2))+5)%4,sp,ang:true,t,tm:false,free:t.bt===5||t.k===12?12:0});t.rc=8}
const own=t=>{let n=0;for(const s of shots)if(s.t===t)n++;return n};
function breakCell(i,j,pow){const k=F[j*N+i];if(k===1||k===2&&pow){F[j*N+i]=0;mark(i,j);return 1}return 0}
function hitWall(s){const x=Math.floor(s.x),y=Math.floor(s.y),me1=s.tm;if(x<0||y<0||x>=S||y>=S){chips(s.x,s.y,'#ffe6a0',4);if(s.t===me&&!s.k)sfx('steel');return 1}
 const spark=(br,steel)=>{chips(s.x,s.y,br?LOOK[L.area].br[0]:'#ffe6a0',br?8:5);if(br)part('d',s.x,s.y,3,.4,4,24);if(me1)sfx(br&&!steel?'brick':'steel')};
 if(s.ang){const i=x>>2,j=y>>2,k=F[j*N+i];if(k===6){if(!s.tm)hitFlag();return 1}if(k===7){hitProp(s);return 1}if(k!==1&&k!==2||s.free>0)return 0;let b=0;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)if(i+a>=0&&j+c>=0&&i+a<N&&j+c<N)b+=breakCell(i+a,j+c,s.pow);spark(b,k===2);return 1}
 const h=s.d&1,c=h?y:x,a=Math.floor((h?x:y)/4),idx=k=>h?k*N+a:a*N+k;let hit=0;for(const k of[Math.floor((c-1)/4),Math.floor(c/4)]){const v=F[idx(k)];if(v===6){if(!s.tm)hitFlag();return 1}if(v===7){hitProp(s);return 1}if(v===1||v===2)hit=v}
 if(!hit)return 0;let br=0;for(let i=-2;i<2;i++){const k=Math.round(c/4)+i;if(k>=0&&k<N)br+=breakCell(h?a:k,h?k:a,s.pow)}spark(br,hit===2&&!br);return 1}
function hitProp(s){const p=props.find(p=>s.x>=p.x-3&&s.x<=p.x+p.z+3&&s.y>=p.y-3&&s.y<=p.y+p.z+3);if(!p)return;if(p.k==='bar'){burst(p);return}if(!s.tm)return;hurtDep(p,s.k==='roc'?2:s.pow?2:1)}
const gone=p=>{props=props.filter(q=>q!==p);fill(Math.floor(p.x/4),Math.floor(p.y/4),p.z/4,p.z/4,0)};
function burst(p){if(!props.includes(p))return;gone(p);blast(p.x+4,p.y+4,25,2,{all:1});sfx('big')}
function hurtDep(p,n){p.v-=n;sfx('hit');chips(p.x+8,p.y+8,'#8fa06a',8);if(p.v<=0){gone(p);blast(p.x+8,p.y+8,30,4,{tm:1});say2(p.x+8,p.y,'Skladište srušeno!');sfx('big')}}
/* tm: our explosion hurts enemies, otherwise it hurts us; all: both sides; keep: walls stay; flag: can hurt the flag */
function blast(x,y,r,n,o={}){bigBang(x,y,r);const q=r*.6;if(!o.keep)for(let j=Math.max(0,Math.floor((y-q)/4));j<=Math.min(51,Math.floor((y+q)/4));j++)for(let i=Math.max(0,Math.floor((x-q)/4));i<=Math.min(51,Math.floor((x+q)/4));i++)if(Math.hypot(i*4+2-x,j*4+2-y)<q)breakCell(i,j,0);
 const near=t=>Math.hypot(t.x+(t.z||16)/2-x,t.y+(t.z||16)/2-y)<r+((t.z||16)-16)/2+2;if(o.tm||o.all)for(const e of[...foes])if(!e.sp0&&near(e))hurtFoe(e,n,o.by===me);if(!o.tm||o.all){if(me&&!me.dead&&near(me))hurt();if(ally&&near(ally))hurtAlly();if(truck&&near(truck))hurtTruck();if(o.flag&&L.flag&&Math.hypot(104-x,200-y)<r+6)hitFlag()}
 for(const p of props)if(p.k==='bar'&&!p.q&&Math.hypot(p.x+4-x,p.y+4-y)<r+3)p.q=9;if(o.tm)for(const p of[...props])if(p.k==='dep'&&Math.hypot(p.x+8-x,p.y+8-y)<r+4&&o.by)hurtDep(p,2);for(const m of mines)if(Math.hypot(m.x-x,m.y-y)<r)m.x0=1}
/* s: the shell that hit, if there was one */
function hurtFoe(e,n,mine1,s){if(e.dead)return;if(e.k===5){if(e.bt===4&&!e.stun||e.bt===5&&foes.some(f=>f.k===12)){if(s){chips(s.x,s.y,'#dff4ff',6);sfx('shield')}return}}
 if(e.k===9&&s&&!s.k&&!s.pow&&s.d===(e.d^2)){chips(s.x,s.y,'#dffbff',6);sfx('shield');return}
 if(e.c){e.c=0;drop()}const a=e.v;e.v-=n;e.hit=10;if(e.k===5){const q=Math.ceil(e.hp/4);if(Math.ceil(a/q)!==Math.ceil(Math.max(0,e.v)/q)&&e.v>0)drop()}
 if(e.v<=0)kill(e,mine1!==false);else{sfx('hit');if(s)chips(s.x,s.y,'#ffe6a0',5)}}
function kill(e,byMe){if(e.dead)return;e.dead=1;foes=foes.filter(f=>f!==e);const h=(e.z||16)/2,x=e.x+h,y=e.y+h;kills++;
 if(e.k===8){blast(x,y,20,2,{all:1});sfx('big')}else{bigBang(x,y,e.k===5?34:e.k===4||e.k===11||e.k===12?20:15);sfx(e.k===5||e.k===4||e.k===11||e.k===12?'big':'boom')}
 if(e.k===5)for(const[a,b]of[[-11,-9],[10,-8],[-8,10],[9,9]])bigBang(x+a,y+b,18);
 if(byMe){if(comboT>0){combo++;say2(x,y-8,['','','Dvostruki!','Trostruki!','Četverostruki!'][combo]||'Nezaustavljivo!');charge(1)}else combo=1;comboT=150;charge(1)}
 if(e.k===11)say2(x,y-8,'General uništen!');if(e.k===12&&!foes.some(f=>f.k===12)){say('Štit je pao! Gađaj sredinu');sfx('ready')}
 if(L.boss&&e.k===5)win();hud()}
let combo=0;function charge(n){if(!abOk()||ab>=abMax)return;ab=Math.min(abMax,ab+n);if(ab>=abMax){sfx('ready');say2(me?me.x+8:104,me?me.y-6:100,'Pomoć spremna!','#8fe8ff')}hud()}
function hurt(){if(!me||me.inv>0||me.dead||endT>0)return;shake=Math.max(shake,2);if(me.arm){me.arm--;me.rep=0;me.inv=100;sfx('hit');say2(me.x+8,me.y,'Oklop!','#dfe9f2');return}if(me.boat&&!L.boat){me.boat=0;me.inv=70;sfx('hit');say2(me.x+8,me.y,'Čamac je potopljen');return}
 me.dead=1;lost++;const x=me.x+8,y=me.y+8;bigBang(x,y,20);sfx('big');for(let i=0;i<(me.load||0);i++)sold.push({x:tx(me)*16+8+(i-1)*5,y:ty(me)*16+8});lives--;me.re=90;hud();if(lives<=0)lose('Svi su tenkovi uništeni.')}
function hitFlag(){if(!L.flag||flagHp<=0||flagInv>0||endT)return;flagHp--;flagInv=170;bigBang(104,198,14);sfx('big');hud();if(flagHp<=0){bigBang(104,200,30);lose('Zastava je pala.')}else{say(flagHp>1?'Zastava je pogođena!':'Zastava jedva stoji!');sfx('warn')}}
function hurtTruck(){if(!truck||truck.inv>0||endT)return;truck.v--;truck.inv=110;truck.hit=10;sfx('hit');hud();if(truck.v<=0){bigBang(truck.x+8,truck.y+8,24);sfx('big');truck=null;lose('Kamion je uništen.')}else if(truck.v<3){say('Kamion neće dugo izdržati!');sfx('warn')}}
function hurtAlly(){if(!ally||ally.inv>0)return;ally.v--;ally.inv=30;ally.hit=10;if(ally.v<=0){bigBang(ally.x+8,ally.y+8,16);sfx('boom');ally=null}else sfx('hit')}

/* ---------- pick-ups: name, effect, first mission, condition ---------- */
const gun=(k,n)=>()=>{me.gun={k,n:n+(me.gun?.k===k?me.gun.n:0)};hud()};
const ITEMS={kaciga:['Štit',()=>me.inv=600,1],zvijezda:['Jači top',()=>{me.v=Math.min(3,me.v+1);hud()},1],lopata:['Čelik oko zastave',()=>{shovel=1000;fort(2);flagHp=Math.min(5,flagHp+1);hud()},2,()=>L.flag],tenk:['Rezervni tenk',()=>lives++,3],bomba:['Svi u zrak!',()=>{for(const f of[...foes])if(!f.sp0)hurtFoe(f,f.k===5?3:f.k===12?3:9,false)},4],
 rakete:['Rakete',gun('roc',8),5],sat:['Neprijatelji stoje',()=>clock=480,7],mine:['Tri mine',()=>{me.mn=Math.min(9,me.mn+3);hud()},8],trojka:['Trostruki top',gun('tri',16),10],oklop:['Dodatni oklop',()=>me.arm=Math.min(4,me.arm+1),11],camac:['Čamac: vozi po vodi',()=>me.boat=1,13,()=>F.includes(3)&&L.boss!==3],laser:['Laser',gun('las',6),19]};
const TIPS={rakete:'eksplodiraju i ruše sve oko mete.',mine:coarse()?'postavi ih iza sebe gumbom Mina.':'postavi ih iza sebe tipkom M.',trojka:'puca u tri smjera odjednom.',laser:'prolazi kroz cigle i sve tenkove na putu.',sat:'zaustavi sve neprijatelje na osam sekundi.',oklop:'izdržiš jedan pogodak više.',camac:'nosi te preko vode.',bomba:'uništi sve na polju.'};
function coarse(){return matchMedia('(pointer:coarse)').matches}
const itemsFor=()=>Object.keys(ITEMS).filter(k=>ITEMS[k][2]<=(L.num||30)&&(!ITEMS[k][3]||ITEMS[k][3]()));
function drop(){if(endT)return;const k=itemsFor();let kk=fresh&&k.includes(fresh)?fresh:k[rnd(k.length)];fresh=null;let x,y,n=0;const d=me?field(tx(me),ty(me)):null;do{x=rnd(13)*16;y=rnd(12)*16}while((!free(x,y)||d&&d[x/16+y/16*13]>=9999)&&++n<200);if(n>=200)return;item={k:kk,x,y,t:0};itemT=0;sfx('fall')}
function lay(){if(mode!=='play'||!me||me.dead||!me.mn||mines.some(m=>Math.hypot(m.x-me.x-8,m.y-me.y-8)<8))return;me.mn--;mines.push({x:me.x+8,y:me.y+8,tm:1,t:0});sfx('tick');hud()}

/* ---------- help on call ---------- */
const abOk=()=>L&&(!L.num||L.num>=4)&&!!ABIL[st.ab]&&(st.un>=ABIL[st.ab][2]||!L.num);
function help(){if(mode!=='play'||!abOk()||ab<abMax||!me||me.dead||endT)return;ab=0;hud();
 if(st.ab==='avion'){let b=[0,0,0];for(let v=0;v<2;v++)for(let c=8;c<S;c+=8){let n=0;for(const e of foes)if(!e.sp0){const z=(e.z||16)/2,q=(v?e.x:e.y)+z;if(Math.abs(q-c)<z+8)n+=e.k===5?3:1;}if(n>b[2]-(c===(v?me.x:me.y)+8?1:0))b=[v,c,n]}plane={v:b[0],c:b[1],p:-40,n:0};sfx('plane')}
 else if(st.ab==='saveznik'){const p=[[48,192],[144,192],[32,192],[160,192],[0,192],[192,192]].find(([x,y])=>free(x,y)&&!bodies().some(b=>over(b,x,y)));if(!p){ab=abMax;hud();return}ally={k:-1,x:p[0],y:p[1],d:0,v:4,hp:4,inv:60,cool:0,life:1500,sp0:0};part('b',p[0]+8,p[1]+8,14,1,5,26);say('Saveznik je stigao!');sfx('start')}
 else{clock=420;say('Neprijatelji su onesposobljeni!');sfx('laser')}}
function stepPlane(){const p=plane;p.p+=2.6;if(p.p>=p.n*17+8&&p.n<12){const q=p.n*17+8;p.n++;const x=p.v?p.c:q,y=p.v?q:p.c;blast(x,y,15,4,{tm:1,by:me,keep:L.flag&&y>170&&Math.abs(x-104)<28});sfx('boom')}if(p.p>S+50)plane=null}

/* ---------- mission flow ---------- */
function newMe(){me={x:64,y:192,d:0,k:0,v:up('top'),inv:200,cool:0,slide:0,mn:0,arm:1,rep:0,boat:L.boat?1:0,load:0,f:0}}
function reset(){foes=[];shots=[];fx=[];pa=[];texts=[];item=null;mines=[];morts=[];plane=null;ally=null;truck=null;clock=shovel=endT=flare=spN=comboT=itemT=flagInv=0;flds={};grid=null;spT=80}
function begin(n,go){run=null;L=mission(n);L.key=++keyN;reset();kills=lost=saved=0;lives=3+up('zivot')+(n===LAST?1:0);ab=0;abMax=up('veza')?6:8;me=null;const E=loadMap();newMe();me.arm=1+up('oklop');if((fails[n]||0)>1){me.arm++;me.v=Math.min(3,me.v+1)}
 flagHp=L.flag?3+up('utvrda'):0;timer=(L.sec||0)*60;total=sold.length;queue=L.t==='obrana'?Array.from({length:L.q},()=>kind(L.ty)):[];
 for(const[x,y]of E.tur)foe(10,x*16,y*16);for(let i=0;i<(L.gen||0);i++)foe(11,i?144:96,0,{sp0:100});if(L.boss)boss(L.boss);
 if(L.t==='kamion'){truck={x:0,y:192,d:0,k:0,v:6+up('utvrda')*2,i:1,way:route(L.rows),go:240,inv:0,stop:0,f:0};truck.hp=truck.v;const[a,b]=truck.way[1];truck.d=a>0?1:0;if(me.x<32)me.x=64}
 fresh=Object.keys(ITEMS).find(k=>ITEMS[k][2]===n)||(n===LAST?'rakete':null);if(L.boss)itemT=420;say('');mode='brief';hud();if(go)startPlay();else brief(n)}
function startPlay(){mode='play';show(null);sfx('start');if(L.t==='lov')say(L.gen>1?'Generali su na polju!':'General je na polju!');else if(L.boss)say(`${BOSSN[L.boss]} stiže!`)}
const kind=ty=>{let s=0;for(const k in ty)s+=ty[k];let r=Math.random()*s;for(const k in ty)if((r-=ty[k])<0)return+k;return 1};
function foe(k,x,y,o={}){const e={x,y,d:2,k,v:TY[k].hp,c:0,sp0:k===10||k===12?0:60,f:0,t:rnd(100),...o};e.hp=e.v;foes.push(e);return e}
function boss(b,hard=0){const hp=[0,26,20,20,18,28][b]+hard,e=foe(5,...[,[88,0],[96,0],[88,16],[88,32],[88,64]][b],{bt:b,v:hp,z:b===2?16:32,sp0:110,cd:120,dir:1,hid:0,st:0,w:0});if(b!==3)fill(Math.floor(e.x/4),Math.floor(e.y/4),e.z/4,e.z/4,0);
 if(b===5)for(const[x,y]of[[40,40],[152,40],[40,104],[152,104]]){fill(x/4,y/4,4,4,0);foe(12,x,y,{t:x+y})}return e}
function endless(){run={w:0,sp:0,rl:0};lives=3+up('zivot');kills=0;ab=0;abMax=up('veza')?6:8;nextWave(1)}
function nextWave(first){run.w++;const W=wave(run.w),keep=first?null:me;if((run.w-1)%3===0){const a=((run.w-1)/3|0)%5,n=1000+rnd(9000);L={num:0,t:'opsada',flag:true,area:a,rows:rows(a*6+1,[0,3,1,9,8,6,7,2,15,5,10,11,4][(run.w/3*5+rnd(13)|0)%13]),bar:3,key:++keyN};L.num=n;reset();loadMap();L.num=0;newMe();if(first)me.arm=1+up('oklop');else Object.assign(me,{v:keep.v,mn:keep.mn,arm:keep.arm,gun:keep.gun})}else{shots=[];item=null;morts=[];mines=mines.filter(m=>m.tm);fort(1);if(me.dead)newMe();me.inv=120}
 if(first)flagHp=3+up('utvrda');Object.assign(L,{cap:W.cap,hard:W.hard,ty:W.ty,w:run.w});lost=0;spT=90;endT=0;spN=0;queue=Array.from({length:W.q},()=>kind(W.ty));if(W.boss)boss(W.boss,run.w);mode='play';show(null);say(W.boss?`Val ${run.w}: ${BOSSN[W.boss]}!`:`Val ${run.w}`);sfx('start');hud()}
function win(){if(endT)return;endT=L.num?140:70;item=null;shots=shots.filter(s=>s.tm);if(L.t==='izdrzi')say('Pojačanje je stiglo!');else if(L.num)say(lost?'Misija je uspjela!':'Uspjelo bez gubitka!');sfx('win');if(L.num)for(const e of[...foes])e.boomT=10+rnd(80)}
function lose(why){if(endT)return;endT=-130;endWhy=why;sfx('over')}
/* whoever is still firing when the card appears must not press its button by accident */
let cardT=0;function finish(ok){cardT=performance.now();if(!L.num){if(ok){st.op=Math.max(st.op||0,run.w);save();perks()}else{mode='over';show('sover')}return}
 const n=L.num;if(ok){const z=lost>1?1:lost?2:3,old=st.s[n]||0,first=!old;st.s[n]=Math.max(old,z);st.un=Math.max(st.un,Math.min(LAST,n+1));fails[n]=0;save();mode='over';result(z,Math.max(0,z-old),first)}else{fails[n]=(fails[n]||0)+1;mode='over';show('over')}}
function goalText(){const q=queue.length+foes.length;switch(L.t){case'obrana':return['Tenkova',q];case'opsada':return[`Val ${L.w}, tenkova`,q];case'napad':return['Skladišta',props.filter(p=>p.k==='dep').length];case'spas':return['Spašeno',`${saved}/${total}`];case'kamion':return['Put',Math.round(100*(truck?truck.i-1:0)/(truck?truck.way.length-1:1))+' %'];case'lov':return['Generala',foes.filter(e=>e.k===11).length];case'izdrzi':return['Izdrži',''];default:return['Šef','']}}

/* ---------- one step ---------- */
const keys=[];let tdir=-1,fire=false,tfire=false;
function stepMe(){if(me.dead){if(lives>0&&--me.re<=0){if(!bodies().some(b=>over(b,64,192)))newMe();else me.re=10}return}
 /* the crew repairs the first plate of armour when it has been quiet for a while */if(!me.arm&&++me.rep>600){me.arm=1;me.rep=0;sfx('tick')}
 if(me.inv>0)me.inv--;if(me.cool>0)me.cool--;const d=tdir>=0?tdir:keys.length?keys[keys.length-1]:-1,ice=F[Math.floor((me.y+8)/4)*N+Math.floor((me.x+8)/4)]===5,sp=.8+up('motor')*.06+(run?.sp||0)*.08;
 if(d>=0){if((me.d^d)&1){me.tt=T0;me.ts=DX[me.d]+DY[me.d]}turn(me,d);if(!move(me,sp))ease(me,sp);me.slide=ice?24:0}else if(me.slide>0){me.slide--;move(me,sp)}
 if((fire||tfire)&&!me.cool&&own(me)<(me.v>1?4:3)){const G=me.gun,sp=me.v?4.2:3.4,pow=me.v>2;me.cool=Math.max(9,(me.v>1?19:24)-up('punj')*3-(run?.rl||0)*3);
  if(G){G.n--;if(G.k==='roc'){shoot(me,3.6,{k:'roc'});me.cool+=8;sfx('rocket')}else if(G.k==='tri'){for(const a of[-.24,0,.24])shoot(me,sp,{a,pow});sfx('shot')}else{beam();me.cool+=12}if(G.n<=0)me.gun=null;hud()}else{shoot(me,sp,{pow});sfx('shot')}}
 if(item&&item.t>30&&over(item,me.x,me.y)){const i=ITEMS[item.k];say2(me.x+8,me.y-4,i[0]);part('w',me.x+8,me.y+8,12,1,3,24);item=null;i[1]();sfx('pow');hud()}
 if(L.t==='spas'){for(const q of sold)if((me.load||0)<3&&Math.abs(q.x-me.x-8)<11&&Math.abs(q.y-me.y-8)<11){q.in=1;me.load++;sfx('pick');say2(me.x+8,me.y-4,me.load===3?'Puno! Vozi u logor':'U tenku: '+me.load)}sold=sold.filter(q=>!q.in);if(me.load&&over(me,96,192)){saved+=me.load;say2(104,184,'Spašeno '+saved+'/'+total,'#6dffa6');me.load=0;sfx('item');hud();if(saved>=total)win()}}}
function beam(){const h=me.d&1;let x=me.x+8+DX[me.d]*8,y=me.y+8+DY[me.d]*8;const x0=x,y0=y,hit=new Set;for(;;){if(x<0||y<0||x>=S||y>=S)break;const c=Math.floor((h?x:y)/4),m=h?y:x;let stop=0;for(let i=-1;i<1;i++){const k=Math.round(m/4)+i;if(k<0||k>=N)continue;const a=h?c:k,b=h?k:c,v=F[b*N+a];if(v===2)stop=1;if(v===1){breakCell(a,b,0);if(Math.random()<.3)chips(x,y,LOOK[L.area].br[0],3)}if(v===7){const p=props.find(p=>x>=p.x-2&&x<=p.x+p.z+2&&y>=p.y-2&&y<=p.y+p.z+2);if(p&&!hit.has(p)){hit.add(p);p.k==='bar'?burst(p):hurtDep(p,3)}}}if(stop)break;for(const e of foes)if(!e.sp0&&!hit.has(e)&&x>e.x-2&&x<e.x+(e.z||16)+2&&y>e.y-2&&y<e.y+(e.z||16)+2){hit.add(e);hurtFoe(e,3,true,{x,y,k:'las',d:me.d})}x+=DX[me.d]*2;y+=DY[me.d]*2}fx.push({k:'beam',x:x0,y:y0,x2:x,y2:y,t:0,l:18});shake=Math.max(shake,1.5);me.rc=8;sfx('laser')}
function stepAlly(){const a=ally;if(a.inv)a.inv--;if(a.cool)a.cool--;if(--a.life<=0){part('b',a.x+8,a.y+8,12,1,4,22);ally=null;say2(a.x+8,a.y,'Saveznik odlazi','#8fe8ff');return}let b=null,bd=1e9;for(const e of foes)if(!e.sp0){const q=Math.abs(e.x-a.x)+Math.abs(e.y-a.y);if(q<bd){bd=q;b=e}}if(!b)return;const z=((b.z||16)-16)/2,dx=b.x+z-a.x,dy=b.y+z-a.y;let d=-1;if(Math.abs(dx)<9+z)d=dy>0?2:0;else if(Math.abs(dy)<9+z)d=dx>0?1:3;const al=Math.abs(a.x/16-Math.round(a.x/16))<.03&&Math.abs(a.y/16-Math.round(a.y/16))<.03;if(d>=0&&bd<130&&(al||a.d===d)){a.d=d;if(!a.cool){shoot(a,3.4);a.cool=40;sfx('foe')}if(bd<34)return}else if(al){const k=bestDir(a,b);if(k>=0)a.d=k}
 if(!move(a,.7)){if(!a.cool){shoot(a,3.4);a.cool=40}if(Math.random()<.04)turn(a,rnd(4))}}
function stepTruck(){const t=truck;if(t.inv)t.inv--;if(t.go>0){if(--t.go===0){sfx('horn');say('Kamion kreće!')}return}const w=t.way[t.i];if(!w){win();return}const X=w[0]*16,Y=w[1]*16,d=X>t.x+.01?1:X<t.x-.01?3:Y>t.y+.01?2:0;t.d=d;const sp=.17,nx=t.x+DX[d]*Math.min(sp,Math.abs(X-t.x)),ny=t.y+DY[d]*Math.min(sp,Math.abs(Y-t.y));
 if(!free(nx,ny)){if(t.stop%150===60)sfx('horn');if(t.stop===60)say('Kamion čeka: razbij cigle na putu');if(++t.stop>420||t.stop>60&&bricksAt(nx,ny)<5){crush(nx,ny,16);t.stop=0}return}
 if(bodies().some(b=>b!==t&&over(b,nx,ny)&&!over(b,t.x,t.y))){if(++t.stop%150===60)sfx('horn');return}t.stop=0;t.x=nx;t.y=ny;const f=t.f;t.f+=sp;if(Math.floor(f/1.6)!==Math.floor(t.f/1.6))trail(t);if(Math.abs(t.x-X)<.01&&Math.abs(t.y-Y)<.01){t.x=X;t.y=Y;t.i++;hud();if(t.i>=t.way.length)win()}}
const bricksAt=(x,y)=>{let n=0;for(let j=Math.floor(y/4);j<=Math.floor((y+15.9)/4);j++)for(let i=Math.floor(x/4);i<=Math.floor((x+15.9)/4);i++)if(cell(i,j)===1)n++;return n};
/* what this enemy is after: the flag, the truck or the player */
const FLAG={x:96,y:192};function prey(e){const m=me&&!me.dead?me:null;if(ally&&Math.abs(ally.x-e.x)+Math.abs(ally.y-e.y)<60)return ally;if(truck)return m&&Math.random()<.35?m:truck;if(L.flag)return m&&Math.random()<.4?m:FLAG;return m||{x:96,y:176}}
const sees=(e,o)=>e.d&1?Math.abs(o.y-e.y)<10&&(o.x-e.x)*DX[e.d]>0:Math.abs(o.x-e.x)<10&&(o.y-e.y)*DY[e.d]>0;
/* clear view in a straight line, for towers */
function clear(x,y,a,b){const n=Math.ceil(Math.hypot(a-x,b-y)/4);for(let i=1;i<n;i++){const k=cell(Math.floor((x+(a-x)*i/n)/4),Math.floor((y+(b-y)*i/n)/4));if(k===1||k===2)return false}return true}
function mortar(x,y,l=85,r=15){morts.push({x:Math.max(8,Math.min(200,x)),y:Math.max(8,Math.min(200,y)),t:0,l,r})}
function stepFoe(e){if(e.boomT&&--e.boomT<=0){e.sp0=0;kill(e,false);return}if(endT>0)return;if(e.sp0>0){e.sp0--;return}if(clock)return;e.t++;if(e.k===5){BOSS[e.bt](e);return}const q=TY[e.k],m=me&&!me.dead?me:ally,sp=q.sp*(1+Math.min(.3,L.hard*.03));
 if(e.k===10||e.k===12){if(!m)return;const x=m.x+8,y=m.y+8,s=Math.hypot(x-e.x-8,y-e.y-8)<(e.k===12?105:110)&&(clear(e.x+8,e.y+8,x,y));if(s){e.aim=Math.atan2(y-e.y-8,x-e.x-8)+Math.PI/2;if(e.t>(e.k===12?330:115)-L.hard*2){e.t=rnd(20);aimed(e,x,y,e.k===12?1.7:2.1);sfx('foe')}}else if(e.t>70)e.t=50;return}
 const ok=move(e,sp),w=sp*.55/16,al=Math.abs(e.x/16-Math.round(e.x/16))<w&&Math.abs(e.y/16-Math.round(e.y/16))<w;
 if(e.k===8){const o=m&&(!L.flag&&!truck||Math.abs(m.x-e.x)+Math.abs(m.y-e.y)<70)?m:truck||(L.flag?FLAG:m);if(!o)return;if(al||!ok){const d=bestDir(e,o);if(d>=0)turn(e,d)}const near=Math.hypot(o.x-e.x,o.y-e.y);if(near<80&&T0%12===0)sfx('beep');e.stuck=ok?0:(e.stuck||0)+1;if(near<(o===FLAG?25:18)||e.stuck>45){e.dead=1;foes=foes.filter(f=>f!==e);blast(e.x+8,e.y+8,20,2,{flag:1});sfx('big');hud()}return}
 if(e.k===11){if(al||!ok&&Math.random()<.2){const d=m&&Math.random()<.85?bestDir(e,m,1):rnd(4);if(d>=0)turn(e,d)}if(!own(e)&&Math.random()<(!ok?.05:m&&sees(e,m)?.05:.012)){shoot(e,q.b);sfx('foe')}return}
 if(!ok?Math.random()<.08:al&&Math.random()<.62){const r=Math.random(),p=.28+L.hard*.045;if(r<p){const d=bestDir(e,prey(e));if(d>=0)turn(e,d)}else if(r<p+.28||!ok)turn(e,rnd(4))}
 if(e.k===6){if(m&&e.t>200-L.hard*8){e.t=0;e.aim=Math.atan2(m.y-e.y,m.x-e.x)+Math.PI/2;e.rc=8;mortar(m.x+8,m.y+8);sfx('rocket');if(fxOn)part('s',e.x+8,e.y+8,6,.6,4,30,.3)}return}
 if(e.k===7&&e.t>230&&al){e.t=rnd(60);if(mines.filter(x=>!x.tm).length<7&&!mines.some(x=>Math.hypot(x.x-e.x-8,x.y-e.y-8)<14)){mines.push({x:e.x+8,y:e.y+8,tm:0,t:0});sfx('tick')}}
 if(!own(e)){const hot=!ok||L.flag&&e.y>110&&sees(e,FLAG)||truck&&sees(e,truck)||m&&sees(e,m);if(Math.random()<(hot?.02+L.hard*.0028:.01)){shoot(e,q.b);sfx('foe')}}}
/* ---------- bosses ---------- */
const fan=(e,o,n,w,sp)=>{for(let i=0;i<n;i++)aimed(e,o.x+8,o.y+8,sp,(i-(n-1)/2)*w)},BOSS=[,
 e=>{/* bulldozer */const ok=move(e,.34+L.hard*.01),m=me&&!me.dead?me:FLAG;if(!ok&&Math.random()<.12||Math.random()<.012){const o=Math.random()<.65?m:L.flag?FLAG:m,dx=o.x-e.x-8,dy=o.y-e.y-8;turn(e,Math.random()<.25?rnd(4):Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))}if(--e.cd<=0){e.cd=100;shoot(e,2.8,{o:-4});shoot(e,2.8,{o:4});sfx('foe')}},
 e=>{/* shadow: hidden, then visible with a fan of shells */const m=me&&!me.dead?me:null,ok=move(e,.66),w=.02;if(Math.abs(e.x/16-Math.round(e.x/16))<w+.004&&Math.abs(e.y/16-Math.round(e.y/16))<w+.004||!ok&&Math.random()<.1){const d=m&&Math.random()<.6?bestDir(e,m):rnd(4);if(d>=0)turn(e,d)}e.w++;if(e.hid){if(e.hit)e.flash=8;if(e.w>230){e.hid=0;e.w=0;part('s',e.x+8,e.y+8,14,.9,5,36);if(m){fan(e,m,5,.3,2.1);sfx('foe')}}}else{if(m&&e.w===110)fan(e,m,3,.25,2.3);if(!ok&&!own(e))shoot(e,2.6);if(e.w>220){e.hid=1;e.w=0;part('s',e.x+8,e.y+8,16,.9,6,40);sfx('tele')}}},
 e=>{/* gunboat on its river */const m=me&&!me.dead?me:null;e.x+=e.dir*.5;e.f+=.5;if(e.x>=S-34||e.x<=2)e.dir*=-1;if(fxOn&&T0%4===0)part('w',e.x+16-e.dir*16,e.y+16,1,.2,4,30);e.w++;if(e.w%185===0&&m){const n=e.v<e.hp/2?3:2;for(let i=0;i<n;i++)mortar(m.x+8+(i?rnd(61)-30:0),m.y+8+(i?rnd(51)-25:0),90+i*14);sfx('rocket')}if(e.w%150===70&&Math.abs(e.x-88)>30){e.d=2;for(const o of[-8,0,8])shoot(e,2.3,{d:2,o});sfx('foe')}if(e.v<e.hp/2&&e.w%240===40&&m){fan(e,m,3,.35,2);sfx('foe')}},
 e=>{/* icebreaker: aims, charges, and is open to fire only while stunned */const m=me&&!me.dead?me:null;if(e.stun){if(!--e.stun)e.w=0;else if(fxOn&&T0%7===0)part('s',e.x+16,e.y+20,1,.3,6,34,.3);return}if(e.st===0){e.w++;const dx=(m?m.x+8:104)-e.x-16,dy=(m?m.y+8:104)-e.y-16;if(e.w%30===1){e.d=e.w%60===1?(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)):(Math.abs(dx)>Math.abs(dy)?(dy>0?2:0):(dx>0?1:3))}crush(e.x+DX[e.d]*.5,e.y+DY[e.d]*.5);move(e,.5);if(e.w>50&&(Math.abs(dx)<9||Math.abs(dy)<9)||e.w>190){e.d=Math.abs(dx)<Math.abs(dy)?(dy>0?2:0):(dx>0?1:3);e.st=1;e.wind=52;sfx('charge')}}
  else if(e.st===1){if(--e.wind<=0){e.st=2;e.run=0}}else{const x=e.x+DX[e.d]*2.7,y=e.y+DY[e.d]*2.7;crush(x,y);e.f+=2.7;e.run+=2.7;if(!free(x,y,32)){e.st=0;e.stun=e.run>20?165:60;shake=Math.max(shake,4);sfx('big');part('w',e.x+16+DX[e.d]*16,e.y+16+DY[e.d]*16,20,1.6,5,34);for(let i=0;i<8;i++)aimed(e,e.x+16+Math.cos(i*Math.PI/4)*50,e.y+16+Math.sin(i*Math.PI/4)*50,1.7);say2(e.x+16,e.y,'Gađaj sad!','#ffe27a')}else{e.x=x;e.y=y;trail(e);if(m&&over(e,m.x,m.y))hurt();if(ally&&over(e,ally.x,ally.y))hurtAlly();for(const f of[...foes])if(f!==e&&!f.sp0&&over(e,f.x,f.y))kill(f,false)}}},
 e=>{/* star fortress */const m=me&&!me.dead?me:null,low=!foes.some(f=>f.k===12);e.w++;if(e.w%(low?230:380)===0)e.st=low?(e.st+1)%3:2-e.st%3;const q=e.w%(low?230:380);if(!m)return;if(e.st===0&&(q===60||low&&q===130)){fan(e,m,low?5:3,.3,1.7);sfx('foe')}else if(e.st===1&&q>40&&q<160&&q%9===0){const a=e.w*.11;for(const o of[0])aimed(e,e.x+16+Math.cos(a+o)*60,e.y+16+Math.sin(a+o)*60,1.6);if(q%3===0)sfx('foe')}else if(e.st===2&&q===40){for(let i=0;i<(low?4:2);i++)mortar(m.x+8+(i?rnd(91)-45:0),m.y+8+(i?rnd(71)-35:0),85+i*12);sfx('rocket')}
  if(low&&!e.re&&e.v<e.hp/2){e.re=1;say('Dvije kupole opet rade!');sfx('warn');for(const[x,y]of[[40,40],[152,40]])if(!bodies().some(b=>over(b,x,y))){fill(x/4,y/4,4,4,0);foe(12,x,y,{sp0:60,v:3})}}}];
function stepShots(){for(const s of shots){if(s.dead)continue;if(s.free>0)s.free--;const n=Math.ceil(s.sp/2);for(let i=0;i<n&&!s.dead;i++){s.x+=s.vx/n;s.y+=s.vy/n;if(portals.length)for(let p=0;p<portals.length;p++)if(s.pp!==(p^1)&&Math.hypot(s.x-portals[p].x,s.y-portals[p].y)<5){const o=portals[p^1];if(!o)break;s.x=o.x;s.y=o.y;s.pp=p;part('b',o.x,o.y,4,.5,3,14);break}
   if(hitWall(s)){s.dead=1;break}const inn=t=>s.x>t.x&&s.x<t.x+(t.z||16)&&s.y>t.y&&s.y<t.y+(t.z||16);
   if(s.tm){for(const e of foes)if(!e.sp0&&inn(e)){s.dead=1;if(s.k!=='roc')hurtFoe(e,s.pow?2:1,s.t===me,s);else if(e.k===5)hurtFoe(e,1,true,s);break}}
   else if(me&&!me.dead&&inn(me)){s.dead=1;hurt()}else if(ally&&inn(ally)){s.dead=1;hurtAlly()}else if(truck&&inn(truck)){s.dead=1;hurtTruck()}
   if(!s.dead)for(const m of mines)if(Math.abs(m.x-s.x)<4.5&&Math.abs(m.y-s.y)<4.5&&m.tm!==+s.tm){m.x0=1;s.dead=1;break}
   if(!s.dead)for(const o of shots)if(o!==s&&!o.dead&&o.tm!==s.tm&&Math.abs(o.x-s.x)<5&&Math.abs(o.y-s.y)<5){o.dead=1;s.dead=s.k==='roc'?0:1;chips(s.x,s.y,'#ffe6a0',5)}}
  if(s.dead&&s.k==='roc'){blast(s.x,s.y,19,2,{tm:1,by:me});sfx('boom')}}shots=shots.filter(s=>!s.dead)}
function stepMines(){for(const m of mines){m.t++;if(!m.x0){if(m.tm){for(const e of foes)if(!e.sp0&&Math.hypot(e.x+(e.z||16)/2-m.x,e.y+(e.z||16)/2-m.y)<(e.z>16?20:11)){m.x0=1;break}}else if(m.t>20)for(const b of[me&&!me.dead?me:null,ally,truck])if(b&&Math.hypot(b.x+8-m.x,b.y+8-m.y)<9.5)m.x0=1}}const go=mines.filter(m=>m.x0);if(go.length){mines=mines.filter(m=>!m.x0);for(const m of go){blast(m.x,m.y,15,4,m.tm?{tm:1,by:me}:{});sfx('boom')}}}
function spawn(){const ends=L.t!=='obrana'&&L.t!=='opsada',n=foes.filter(e=>e.k<9||e.k===9).filter(e=>e.k!==5).length;if(!ends&&!queue.length||n>=L.cap||--spT>0)return;const P=L.sp||[[0,0],[6,0],[12,0]],p=L.t==='kamion'&&truck&&truck.way.length-truck.i<5?[6,0]:P[spN%P.length],x=p[0]*16,y=p[1]*16;spN++;if(bodies().some(b=>over(b,x,y))||!free(x,y)){spT=12;return}
 const k=ends?kind(L.ty):queue.pop();foe(k,x,y,{c:spN%5===3?1:0});spT=Math.max(50,(L.t==='spas'?250:ends?190:145)-L.hard*10)*(L.boss?1.7:1);hud()}
function step(){T0++;stepFx();for(const f of fx)f.t++;if(fx.length)fx=fx.filter(f=>f.t<f.l);if(T0%90===0)fadeTracks();if(msgT&&!--msgT)say('');if(comboT)comboT--;if(flagInv)flagInv--;if(flare)flare--;
 if(endT>=0){stepMe();if(ally)stepAlly()}if(clock)clock--;if(shovel&&!--shovel)fort(1);else if(!shovel&&L.flag&&T0%1100===0&&!foes.some(e=>Math.hypot(e.x-96,e.y-192)<60))fort(1);else if(shovel&&shovel<180&&shovel%20===0)fort(shovel%40?1:2);if(!endT){if(truck)stepTruck();spawn()}
 for(const e of foes)stepFoe(e);if(plane)stepPlane();for(const p of props)if(p.q&&!--p.q)burst(p);for(const m of morts)if(++m.t===m.l-36)sfx('fall');const go=morts.filter(m=>m.t>=m.l);if(go.length){morts=morts.filter(m=>m.t<m.l);for(const m of go){blast(m.x,m.y,m.r,1);sfx('boom')}}
 stepMines();stepShots();if(item&&++item.t>1500)item=null;
 /* where nobody has to carry pick-ups, they arrive by parachute */if(!item&&++itemT>(L.t==='obrana'||L.t==='opsada'?2100:L.boss?650:900)&&!endT)drop();
 if(!endT&&L.sec){timer--;if(timer<=0){L.t==='izdrzi'?win():lose(L.gen>1?'Generali su pobjegli.':'General je pobjegao.')}else if(L.t==='lov'&&timer===900){say('Još 15 sekundi!');sfx('warn')}}
 if(!endT){if(L.t==='obrana'||L.t==='opsada'){if(!queue.length&&!foes.length)win()}else if(L.t==='napad'){if(!props.some(p=>p.k==='dep'))win()}else if(L.t==='lov'&&!foes.some(e=>e.k===11))win()}
 if(T0%15===0){hud();motor(me&&!me.dead?(keys.length||tdir>=0?2:1):0)}
 if(endT>0&&!--endT)finish(true);else if(endT<0&&!++endT)finish(false)}

/* ---------- panel ---------- */
let hudS='';function hud(){if(!L)return;const[a,b]=goalText(),G=me?.gun,h=(n,c)=>`<i class="${c}"></i>`.repeat(Math.max(0,Math.min(6,n))),q=[L.num?`Misija ${L.num}`:'Opsada',L.num?L.n:'',a,b,`${h(lives,'hv')}`,L.flag?h(flagHp,'fl'):truck?h(truck.v,'tr'):'',G?{roc:'Rakete',tri:'Trostruki',las:'Laser'}[G.k]+' '+G.n:'Top '+((me?.v||0)+1),me?.mn||0,abOk()?ab/abMax:-1,st.ab].join('|');if(q===hudS)return;hudS=q;const v=q.split('|');$('h-n').textContent=v[0];$('h-t').textContent=v[1];$('h-g').innerHTML=`<small>${a}</small><b>${b}</b>`;$('h-z').innerHTML=v[4];$('h-f').innerHTML=v[5];$('h-w').textContent=v[6];
 $('mb').className=me?.mn?'':'no';$('mb').innerHTML=`Mina<b>${me?.mn||''}</b>`;const ok=abOk(),x=$('ab');x.hidden=!ok;if(ok){x.style.setProperty('--p',ab/abMax*100+'%');x.className=ab>=abMax?'full':'';x.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ABI[st.ab]}</svg><span>${ABIL[st.ab][0]}</span>`}}
const ABI={avion:'<path d="M12 2l1.6 7L22 14v2l-8.4-2.4-.5 5L16 21v1l-4-1-4 1v-1l2.900-2.400-.5-5L2 16v-2l8.400-5z" fill="currentColor"/>',saveznik:'<path d="M4 10h16v9H4zM8 5h8v6H8zM11 1h2v6h-2z" fill="currentColor"/>',ometanje:'<path d="M13 1L4 14h6l-1 9 9-13h-6z" fill="currentColor"/>'};

/* ---------- cards ---------- */
const card=h=>{const o=$('ov');o.innerHTML=`<div>${h}</div>`;o.hidden=false;o.scrollTop=0;release();motor(0);o.querySelector('.go')?.focus({preventScroll:true})},esc=(a,b)=>`<li>${a}<span>${b}</span></li>`,im=s=>`<img src="${s}" alt="">`,stars=n=>[1,2,3].map(m=>`<s class="${m<=n?'on':''}"></s>`).join('');
const firstWith=k=>MIS.findIndex(m=>m&&(m.ty?.[k]||k===10&&m.tur));
function news(n){const a=[],M=MIS[n];for(const k of[2,3,4,6,7,8,9,10])if(firstWith(k)===n)a.push(esc(im(iconTank(k,0)),`<b>${TY[k].n}</b> ${TY[k].d||({2:'brz je, ali slab.',3:'njegove granate su najbrže.',4:'treba ga pogoditi četiri puta.'})[k]}`));
 for(const k of['bar','night','storm','por','boat'])if(M[k]&&MIS.findIndex(m=>m?.[k])===n)a.push(esc(`<svg viewBox="0 0 24 24">${{bar:'<circle cx="12" cy="12" r="9" fill="#d93a25"/><path d="M12 6l5 9H7z" fill="#ffd84a"/>',night:'<path d="M15 3a9 9 0 1 0 6 14A8 8 0 0 1 15 3z" fill="#ffe6a0"/>',storm:'<path d="M12 2v20M3 7l18 10M21 7L3 17" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',por:'<circle cx="12" cy="12" r="8" fill="none" stroke="#7fe0ff" stroke-width="3"/><circle cx="12" cy="12" r="3" fill="#fff"/>',boat:'<path d="M2 14h20l-4 6H6zM12 2v10H5z" fill="#ffd25e"/>'}[k]}</svg>`,`<b>${NEWS[k][0]}${k==='bar'?'':'.'}</b> ${NEWS[k][1]}`));
 const f=Object.keys(ITEMS).find(k=>ITEMS[k][2]===n);if(f&&n>2)a.push(esc(im(iconItem(f)),`<b>${{bomba:'Bomba',sat:'Sat',mine:'Mine'}[f]||ITEMS[f][0].split(':')[0]}:</b> ${TIPS[f]||'čeka te u ovoj misiji.'}`));for(const k in ABIL)if(ABIL[k][2]===n)a.push(esc(`<svg viewBox="0 0 24 24" style="color:#8fe8ff">${ABI[k]}</svg>`,`<b>Nova pomoć: ${ABIL[k][0]}.</b> ${ABIL[k][1]}`));return a}
function brief(n){const M=MIS[n],T=TASK[M.t],l=news(n);if(n===1)l.unshift(esc(im(iconTank(0,0)),coarse()?'Spusti lijevi palac bilo gdje i povuci u smjeru vožnje. Desno pucaš. Tenk koji svijetli zlatno nosi pojačanje.':'Strelice ili WASD voze, razmak puca. Tenk koji svijetli zlatno nosi pojačanje.'));if(n===4)l.push(esc('<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18" stroke="#8fe8ff" stroke-width="3"/></svg>',coarse()?'Pomoć se puni uništenim tenkovima. Kad zasvijetli, dodirni je.':'Pomoć se puni uništenim tenkovima. Kad zasvijetli, pritisni E.'));
 if((fails[n]||0)>1)l.push(esc(im(iconItem('oklop')),'Ovaj put krećeš s dodatnim oklopom i jačim topom.'));const ab1=Object.keys(ABIL).filter(k=>st.un>=ABIL[k][2]),ch=n>=4&&ab1.length>1?`<div class="row pick"><small>Pomoć u ovoj misiji</small>${ab1.map(k=>`<button data-a="ab" data-k="${k}" aria-pressed="${st.ab===k}"><svg viewBox="0 0 24 24">${ABI[k]}</svg>${ABIL[k][0]}</button>`).join('')}</div>`:'';
 document.body.dataset.area=L.area;card(`${M.boss?`<img class="bp" src="${iconBoss(M.boss)}" alt="">`:''}<small>${AREA[L.area]}, misija ${n}</small><h2>${M.n}</h2><p>${M.boss?BOSSD[M.boss]+(L.flag?' Pazi i na zastavu.':''):T[1]}</p>${l.length?`<ul>${l.join('')}</ul>`:''}${ch}<button class="go" data-a="start">U boj</button><button data-a="camp">Natrag na kartu</button>`)}
function result(z,got,first){const n=L.num,last=n===LAST;card(`<div class="stars" aria-label="Zvjezdice: ${z}">${stars(z)}</div><h2>${last&&first?'Rat je gotov!':L.boss?`${BOSSN[L.boss]} je uništen!`:'Misija uspjela'}</h2><p>${last&&first?'Zastava stoji. Svih trideset misija je iza tebe.':z===3?'Bez ijednog izgubljenog tenka.':z===2?'Izgubljen je jedan tenk. Bez gubitka dobivaš tri zvjezdice.':'Misiju možeš ponoviti za više zvjezdica.'}</p><div class="nums"><div><b>${kills}</b>uništeno</div><div><b>${lost}</b>izgubljeno</div><div><b>${starsAll()}/90</b>zvjezdice</div></div>${starsFree()>2&&canBuy()?`<button data-a="shop" data-b="res">Radionica: ${starsFree()} za trošenje</button>`:''}${last?'':`<button class="go" data-a="next">Sljedeća misija</button>`}<button data-a="camp" class="${last?'go':''}">Karta</button>`)}
const canBuy=()=>Object.keys(SHOP).some(k=>SHOP[k][2][up(k)]<=starsFree());
const PERK={tenk:['Rezervni tenk','Jedan život više.',()=>lives++],top:['Jači top','Do kraja opsade.',()=>me.v=Math.min(3,me.v+1),()=>me.v<3],motor:['Brži motor','Tenk vozi brže.',()=>run.sp++,()=>run.sp<3],punj:['Brže punjenje','Pucaš češće.',()=>run.rl++,()=>run.rl<3],oklop:['Oklop','Izdržiš pogodak više.',()=>me.arm++,()=>me.arm<4],zastava:['Popravak zastave','Zastava izdrži pogodak više.',()=>flagHp++,()=>flagHp<6],celik:['Čelične zidine','Čelik oko zastave gotovo cijeli val.',()=>run.steel=1],pomoc:['Puna pomoć','Odmah spremna za poziv.',()=>ab=abMax,()=>ab<abMax],rakete:['Rakete','Deset komada.',()=>me.gun={k:'roc',n:10}],laser:['Laser','Osam hitaca kroz sve.',()=>me.gun={k:'las',n:8},()=>run.w>3],mine:['Mine','Četiri komada.',()=>me.mn+=4]};
const PIC={tenk:'tenk',top:'zvijezda',motor:'sat',punj:'trojka',oklop:'oklop',zastava:'kaciga',celik:'lopata',pomoc:'bomba',rakete:'rakete',laser:'laser',mine:'mine'};
function perks(){mode='over';if(me.dead)newMe();const a=Object.keys(PERK).filter(k=>!PERK[k][3]||PERK[k][3]()).sort(()=>Math.random()-.5).slice(0,3);card(`<small>Val ${run.w} je odbijen</small><h2>Odaberi pojačanje</h2><div class="perks">${a.map((k,i)=>`<button data-a="perk" data-k="${k}" class="${i?'':'first'}">${im(iconItem(PIC[k]))}<span><b>${PERK[k][0]}</b>${PERK[k][1]}</span></button>`).join('')}</div>`);$('ov').querySelector('.first')?.focus({preventScroll:true})}
function shop(back){const f=starsFree();card(`<h2>Radionica</h2><p>${f?`Zvjezdica za trošenje: <b class="gold">${f}</b>`:'Nove zvjezdice dobivaš u misijama.'}</p><ul class="shop">${Object.keys(SHOP).map(k=>{const[n,d,c]=SHOP[k],v=up(k),p=c[v];return`<li><span><b>${n}</b> <i class="ch">${c.map((_,i)=>`<u class="${i<v?'on':''}"></u>`).join('')}</i><br>${d}</span><button data-a="buy" data-k="${k}" data-b="${back||''}" ${p&&p<=f?'':'disabled'}>${p?`${p} <s class="on"></s>`:'Puno'}</button></li>`}).join('')}</ul><button class="go" data-a="${back==='res'?'next':'camp'}">${back==='res'?'Sljedeća misija':'Gotovo'}</button>${Object.values(st.up).some(Boolean)?`<button data-a="refund" data-b="${back||''}">Vrati sve zvjezdice</button>`:''}`)}
function show(k){if(!k){$('ov').hidden=true;$('ov').innerHTML='';document.activeElement?.blur?.();return}
 if(k==='pause')card(`<h2>Pauza</h2><p>${L.num?L.n:'Opsada, val '+run.w}</p>${coarse()?'<p class="soft">Spusti palac bilo gdje lijevo i povuci u smjeru vožnje. Desna strana puca.</p>':'<p class="soft">Strelice ili WASD voze, razmak puca, M postavlja minu, E zove pomoć.</p>'}<button class="go" data-a="res">Nastavi</button>${L.num?'<button data-a="again">Ispočetka</button>':''}<div class="row"><button data-a="snd">${st.snd?'Zvuk uključen':'Zvuk isključen'}</button><button data-a="${L.num?'camp':'menu'}">${L.num?'Karta':'Izbornik'}</button></div>`);
 const B=foes.find(e=>e.k===5);if(k==='over')card(`<small>Misija ${L.num}</small><h2>Nije uspjelo</h2><p>${endWhy}</p><div class="nums"><div><b>${kills}</b>uništeno</div><div><b>${L.t==='sef'?Math.ceil(100*(B?.v||0)/(B?.hp||1))+' %':goalText()[1]||Math.ceil(timer/60)}</b>${L.t==='spas'?'spašeno':L.t==='obrana'?'preostalo':L.t==='napad'?'skladišta':L.t==='kamion'?'puta':L.t==='lov'?'generala':L.t==='izdrzi'?'sekundi do kraja':'šefova oklopa'}</div></div><button class="go" data-a="again">Pokušaj ponovno</button>${starsFree()>2&&canBuy()?`<button data-a="shop">Radionica: ${starsFree()} za trošenje</button>`:''}<button data-a="camp">Karta</button>`);
 else if(k==='sover')card(`<small>Opsada</small><h2>${endWhy}</h2><p>${run.w>1?`Odbijeno valova: ${run.w-1}.`:'Ovaj put nijedan val nije odbijen.'} Najbolji rezultat: ${st.op||0}.</p><div class="nums"><div><b>${kills}</b>uništeno</div></div><button class="go" data-a="siege">Opet</button><button data-a="menu">Izbornik</button>`)}

/* ---------- screens ---------- */
const PTS=[[8,62],[25,34],[42,66],[59,36],[76,64],[92,36]];
function screen(k){document.body.dataset.scr=k;for(const i of['title','camp','game'])$(i).hidden=i!==k;fit()}
function menu(){mode='title';motor(0);show(null);L=null;hudS='';document.body.dataset.area=Math.min(4,(st.un-1)/6|0);const done=st.s.filter(Boolean).length;$('tocamp').innerHTML=done?`Kampanja <small>misija ${st.un}</small>`:'Kreni u kampanju';$('siege').innerHTML=`Opsada bez kraja${st.op?` <small>rekord ${st.op}</small>`:''}`;$('snd').textContent=st.snd?'Zvuk uključen':'Zvuk isključen';screen('title')}
function campaign(){mode='camp';motor(0);show(null);L=null;hudS='';$('sum').textContent=`Zvjezdice: ${starsAll()} od 90`;$('toshop').innerHTML=`Radionica <s class="on"></s> ${starsFree()}`;
 $('areas').innerHTML=AREA.map((m,i)=>`<section class="sea" data-area="${i}"><h2>${m}</h2><div class="way"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${PTS.map((p,j)=>j?`C${(PTS[j-1][0]+p[0])/2},${PTS[j-1][1]} ${(PTS[j-1][0]+p[0])/2},${p[1]} ${p}`:p).join(' ')}"/></svg>${PTS.map(([x,y],j)=>{const n=i*6+j+1,z=st.s[n]||0,o=open(n);return`<button data-n="${n}" style="left:${x}%;top:${y}%" class="${MIS[n].boss?'boss ':''}${n===st.un&&!z?'now':!o?'far':''}" ${o?'':'disabled'} aria-label="Misija ${n}, ${MIS[n].n}${z?', zvjezdice: '+z:''}">${n}<i>${stars(z)}</i></button>`}).join('')}</div></section>`).join('');screen('camp');$('areas').querySelector(`[data-n="${st.un}"]`).scrollIntoView({block:'center'})}
function pause(){if(mode==='play'){mode='pause';show('pause')}else if(mode==='pause'){mode='play';show(null)}}
const play=(n,go)=>{screen('game');document.body.dataset.area=(n-1)/6|0;begin(n,go)};
const act={start:startPlay,res:pause,menu,camp:campaign,again:()=>play(L.num,1),next:()=>play(Math.min(LAST,L.num+1)),siege(){screen('game');document.body.dataset.area=4;endless()},shop:b=>shop(b.dataset.b),
 perk(b){const k=b.dataset.k;PERK[k][2]();sfx('pow');nextWave();if(run.steel){run.steel=0;shovel=2400;fort(2)}hud()},
 ab(b){st.ab=b.dataset.k;save();for(const x of $('ov').querySelectorAll('[data-k]'))x.setAttribute('aria-pressed',x===b);sfx('tick');hudS='';hud()},
 buy(b){const k=b.dataset.k,c=SHOP[k][2][up(k)];if(c&&c<=starsFree()){st.up[k]=up(k)+1;save();sfx('pow')}shop(b.dataset.b)},refund(b){st.up={};save();shop(b.dataset.b)},
 snd(){st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();if(mode==='pause')show('pause');else $('snd').textContent=st.snd?'Zvuk uključen':'Zvuk isključen'}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&(performance.now()-cardT>600||window.tenkovi.manual))act[b.dataset.a](b)});
$('areas').onclick=e=>{const b=e.target.closest('[data-n]');if(b&&!b.disabled){sfx('tick');play(+b.dataset.n)}};$('bp').onclick=pause;

/* ---------- input ---------- */
const KD={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3};
function release(){keys.length=0;fire=tfire=false;tdir=-1;$('dp').removeAttribute('data-d');$('fb').className=''}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat)pause();return}if(mode!=='play'){/* a key still held from the fight must not press a card button */if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault();return}const d=KD[e.code];if(d!==undefined){e.preventDefault();if(!keys.includes(d))keys.push(d)}else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();fire=true}else if(!e.repeat&&e.code==='KeyM')lay();else if(!e.repeat&&(e.code==='KeyE'||e.code==='KeyX'))help()});
addEventListener('keyup',e=>{const d=KD[e.code];if(d!==undefined){const i=keys.indexOf(d);if(i>=0)keys.splice(i,1)}else if(e.code==='Space'||e.code==='Enter')fire=false});
/* touch: the stick appears under the finger wherever it lands and trails behind it, so there is no small target to miss and turning back is always a short move.
   Everything to the right of the fire button's edge, outside the field, fires */
const dp=$('dp'),fb=$('fb'),RS=16;let did=null,fid=null,ox=0,oy=0,hx=0,hy=0;
const stick=(x,y)=>{dp.style.transform=`translate(${ox-hx}px,${oy-hy}px)`;dp.lastElementChild.style.transform=`translate(${x}px,${y}px)`};
const aim=e=>{let x=e.clientX-ox,y=e.clientY-oy;if(Math.hypot(x,y)<9){stick(x,y);return}
 /* the present axis wins near the diagonal, otherwise the tank would twitch */const X=Math.abs(x),Y=Math.abs(y),h=tdir<0?X>Y:tdir&1?X*1.15>Y:X>Y*1.15,d=h?(x>0?1:3):(y>0?2:0),m=h?X:Y;
 if(m>RS){x*=RS/m;y*=RS/m;ox=e.clientX-x;oy=e.clientY-y}stick(x,y);if(d!==tdir){tdir=d;dp.dataset.d=d;navigator.vibrate?.(10)}};
$('game').addEventListener('pointerdown',e=>{if(mode!=='play'||e.pointerType==='mouse'&&!coarse())return;const b=e.target.closest('button');if(b&&b!==fb)return;e.preventDefault();
 const f=fb.getBoundingClientRect();if(b===fb||!e.target.closest('#scr')&&e.clientX>(f.width?f.left-14:innerWidth*.6)){fid=e.pointerId;tfire=true;fb.className='on';return}
 did=e.pointerId;tdir=-1;dp.style.transform='';const r=dp.getBoundingClientRect();hx=r.x+r.width/2;hy=r.y+r.height/2;ox=e.clientX;oy=e.clientY;
 /* a tap on an arrow of the resting pad still works as a button */const x=ox-hx,y=oy-hy,q=Math.hypot(x,y);if(r.width&&q>r.width*.27&&q<r.width*.56){if(Math.abs(x)>Math.abs(y))ox-=Math.sign(x)*RS;else oy-=Math.sign(y)*RS}dp.classList.add('on');aim(e)});
addEventListener('pointermove',e=>{if(e.pointerId===did&&mode==='play')aim(e)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===did){did=null;tdir=-1;dp.removeAttribute('data-d');dp.classList.remove('on');ox=hx;oy=hy;stick(0,0)}if(e.pointerId===fid){fid=null;tfire=false;fb.className=''}});
$('mb').onpointerdown=e=>{e.preventDefault();lay()};$('ab').onpointerdown=e=>{e.preventDefault();help()};
addEventListener('contextmenu',e=>{if(mode==='play')e.preventDefault()});
const auto=()=>{if(mode==='play')pause()};addEventListener('blur',auto);document.addEventListener('visibilitychange',()=>{if(document.hidden)auto()});
/* iPhone Safari zooms the page on two quick taps even with touch-action:none, so touches on the field and the pads are cancelled; pointer events still arrive */
document.addEventListener('touchstart',e=>{if(e.cancelable&&document.body.dataset.scr==='game'&&!e.target.closest?.('#ov,#bp'))e.preventDefault()},{passive:false});
for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
function fit(){const d=Math.min(2,devicePixelRatio||1);for(const[c,q]of[[cv,d],[$('art'),Math.min(d,1.5)]]){const w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q);if(w&&h&&(c.width!==w||c.height!==h)){c.width=w;c.height=c===cv?w:h}}if(mode!=='play')draw1()}
addEventListener('resize',fit);
function draw1(){const s=document.body.dataset.scr;if(s==='title')art();else if(s==='game'&&L)draw()}
let last=0,acc=0;
function frame(t){requestAnimationFrame(frame);if(window.tenkovi.manual)return;acc+=Math.min(80,t-last||0);last=t;let n=0;while(acc>=16.6){acc-=16.667;n=1;if(mode==='play')step();else if(mode==='title')T0++}if(n||mode==='play')if(mode==='play'||mode==='title'||mode==='brief')draw1()}
/* console handle, also used for automated play-testing */
window.tenkovi={begin,play,startPlay,step,draw,draw1,rows,sound,extras,route,reach,mission,MIS,st,lay,help,show,menu,campaign,shop,endless,result,ITEMS,BOSSN,kill,drop,field,bestDir,starsAll,starsFree,F,fast(v){fxOn=!v},set(o){if('fire'in o)fire=o.fire;if('d'in o)tdir=o.d;if(o.god&&me)me.inv=99;if('ab'in o){ab=o.ab;hud()}},get s(){return{mode,L,me,ally,truck,foes,shots,queue,lives,lost,kills,saved,total,timer,flagHp,item,props,mines,morts,sold,portals,plane,run,endT,endWhy,T0,ab}}};
menu();requestAnimationFrame(frame);document.fonts?.ready.then(()=>draw1());
