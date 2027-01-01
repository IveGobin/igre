/* Avioni: pravila leta, neprijatelji i velike mete. Jedinica je jedan piksel zaslona visokog 270. */
let W=480,mode='menu',L=LV[0],li=0,loop=0,T=0,lt=0,cam=0,evi=0,P,foes=[],shots=[],eb=[],items=[],fx=[],txt=[],beams=[],vatre=[],boss=null,bossOn=0,clearT=0,shake=0,flash=0,polet=0,radio=null,gid=0,groups={},kraj=0;
/* run: ono što se prenosi iz misije u misiju */
let run={score:0,lives:3,novac:0,top:1,pow:0,nextLife:50000};
let stat={ub:0,uk:0,zar:0};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rank=()=>TEZ[store.dif].k*(1+li*.04+loop*.3);
const GY=TLO-3;
/* IG: igrači u ovoj misiji; P je onaj koji je upravo na redu, a dok se računa protivnik, njegova meta */
let IG=[];const nad=k=>store.nad[k]||0,dva=()=>IG.length>1;
const cilja=e=>{const z=IG.filter(p=>!p.dead);return z.length<2?z[0]||IG[0]:z[(e.boss?floor(e.t/260):e.o)%2]};
const novi=()=>({x:-40,y:120,gor:100+10*nad('tank'),mgor:100+10*nad('tank'),orz:null,str:0,mstr:0,stit:0,ship:store.ship,ig:0,van:0,rad:0,pr:null,nav:0,roj:0,inv:110,dead:0,tilt:0,cd:0,sc:0,ops:0,ent:50,b:0});

function boom(x,y,s=1){if(fx.length>260)return;fx.push({k:'ex',x,y,t:0,l:26,s:s*.62});for(let i=0;i<floor(s*1.6);i++)fx.push({k:'ex',x:x+rnd(-14,14)*s,y:y+rnd(-11,11)*s,t:-floor(rnd(2,12)),l:floor(rnd(18,30)),s:s*rnd(.3,.55)});for(let i=0;i<2*s;i++)fx.push({k:'p',x,y,vx:rnd(-2.4,2.4)*s**.5,vy:rnd(-3,1)*s**.5,g:.1,t:0,l:floor(rnd(16,34)),c:['#ffcc33','#ff7722','#556'][i%3|0],r:1+(random()<.4)})}
function spark(x,y,c='#fff'){if(fx.length<260)for(let i=0;i<3;i++)fx.push({k:'p',x,y,vx:rnd(-2.4,.6),vy:rnd(-1.8,1.8),g:0,t:0,l:7,c,r:1})}
const say=(x,y,s,b)=>txt.push({x,y,s,t:0,b});
const javi=(s,d=230)=>{radio={s,t:0,d};sfx('radio')};
function add(n){run.score+=floor(n);if(run.score>=run.nextLife){run.lives++;run.nextLife+=100000;sfx('life');say(P.x,P.y-20,'+1 avion',ZEL)}if(run.score>store.hi)store.hi=run.score}
const plati=n=>{run.novac+=floor(n);stat.zar+=floor(n)};

/* ---------- vatra neprijatelja ---------- */
/* vr: vrsta rakete (a, b, t) ili 'm' za metak iz strojnice; metci i rakete imaju svaki svoju granicu */
const VMETE='abttabbatbt';
function shoot(x,y,a,v,o){const vr=o?.vr||(boss?VMETE[li]:'a');v*=vr==='b'?1.25:vr==='t'?.85:1;if(eb.reduce((s,b)=>s+((b.vr==='m')===(vr==='m')),0)<(vr==='m'?9:METAKA(li)+(boss?4:0)+(dva()?2:0))&&x>-6&&x<W+12)eb.push({x,y,vx:cos(a)*v,vy:sin(a)*v,r:vr==='t'?3.6:vr==='m'?1.6:2.8,d:vr==='m'?8:vr==='t'?22:17,t:0,vr,...o})}
function rafal(e,dx,dy,n=3){const a=ang(e.x+dx,e.y+dy);for(let i=0;i<n;i++)setT(1+i*6,()=>{if(!e.dead&&!e.gone)shoot(e.x+dx,e.y+dy,a,2.5*sk(),{vr:'m'})})}
const ang=(x,y)=>atan2(P.y-y,P.x-x),sk=()=>.75+rank()*.25;
function aim(x,y,v=1.6,n=1,sp=.2,o){n=n>3?3:n===2?1:n;const a=ang(x,y);for(let i=0;i<n;i++)shoot(x,y,a+(i-(n-1)/2)*sp*1.25,v*1.15*sk(),o)}
function ring(x,y,n,v=1.3,o=0,p){n=Math.ceil(n*.5);for(let i=0;i<n;i++)shoot(x,y,o+i/n*TAU,v*sk(),p)}
const every=(e,n,o=0)=>(e.t+o)%max(6,floor(n*PAUZA/(.6+rank()*.4)))===0;
const beam=o=>beams.push({t:0,warn:55,life:45,w:9,a:PI,len:760,...o});
const BIG={big:1,r:4,d:24,vr:'t'};

/* ---------- neprijatelji: hp, r, s bodovi, $ novac, tlo = stoji na zemlji ---------- */
const naTlu=(e,h)=>{e.x-=L.sp;e.y=TLO-h};
const dvo=(n,k)=>e=>img(n+(e.red?'R':''),e.x,e.y+(k?k(e):0),{bljesak:e.fl>0});
const F={
 lov:{hp:1.5,r:9,s:100,$:25,u(e){const m=e.m;if(m==='s'){e.x-=1.9;e.y=e.y0+sin(e.t*.045)*34}else if(m==='u'){if(e.x>150&&!e.b)e.x-=2.7;else{e.b=1;const c=270-e.y0-20;e.y+=clamp(c-e.y,-1.7,1.7);if(abs(c-e.y)<3)e.x+=2.4}if(e.b&&e.x>W+24)e.gone=1}else{e.x-=2;if(e.x<W*.75)e.y+=e.y0<135?1.05:-1.05}e.y=clamp(e.y,16,GY-14);if(e.x<W-10&&e.x>60&&every(e,185,e.o*37))rafal(e,-20,0)},d(e){plamen(e.x+28,e.y,-.7);dvo('lov')(e)}},
 pres:{hp:1.5,r:9,s:120,$:25,u(e){if(e.t<34)e.x-=1.9;else if(e.t<54)e.y+=clamp(P.y-e.y,-2.2,2.2);else e.x-=min(6.8,(e.t-54)*.36)},d(e){if(e.t>54)plamen(e.x+28,e.y,-2.2);else plamen(e.x+28,e.y,-.8);dvo('pres')(e)}},
 heli:{hp:7,r:13,s:300,$:60,u(e){e.x+=e.t<430?(W*.72+e.o%7*13-e.x)*.018:-2.2;e.y=clamp(e.y0+sin(e.t*.032)*26,24,GY-24);if(e.t>50&&every(e,95,e.o*11)){e.k=!e.k;e.k?rafal(e,-18,7,4):aim(e.x-14,e.y+9,1.6)}},d(e){img('heli'+(e.t>>1&1)+(e.red?'R':''),e.x,e.y,{bljesak:e.fl>0})}},
 sus:{hp:5,r:11,s:300,$:60,cap:.35,u(e){if(e.t===1){e.x=-30;e.a=0}if(e.t<48)e.x+=3;else if(e.t<300){let d=((ang(e.x,e.y)-e.a+PI*3)%TAU)-PI;e.a+=clamp(d,-.032,.032);e.x+=cos(e.a)*2;e.y+=sin(e.a)*2;if(every(e,90))aim(e.x,e.y,1.6,1,0,{vr:'b'})}else{e.x+=cos(e.a)*2.8;e.y+=sin(e.a)*2.8;if(e.t>520)e.gone=1}e.y=min(e.y,GY-6)},d(e){const z=abs(e.a||0)%TAU,l=cos(e.a||0)<0;img('sus',e.x,e.y,{a:l?(e.a+PI):e.a||.001,z:l,bljesak:e.fl>0})}},
 dron:{hp:1,r:8,s:80,$:15,u(e){e.x-=2.1;e.y+=clamp(P.y-e.y,-.75,.75)+sin(e.t*.12)*.5},d(e){img('dron',e.x,e.y,{bljesak:e.fl>0})}},
 bom:{hp:42,r:16,s:1500,$:350,cap:1,u(e){e.x+=e.t<560?(W-105-e.x)*.014:-1.4;e.y=clamp(e.y0+sin(e.t*.016)*34,34,GY-40);e.parts=[{x:e.x-34,y:e.y,r:15},{x:e.x,y:e.y,r:15},{x:e.x+36,y:e.y-3,r:14}];if(e.t>70){if(every(e,85))aim(e.x-30,e.y+13,1.7,1,0,{vr:'t'});if(every(e,75,30)&&e.x>P.x-80)spawn('bmb',e.x+8,e.y+18,{vx:-L.sp*.5})}},d(e){plamen(e.x+16,e.y+9.6,-.7);plamen(e.x+33,e.y+17,-.7);img('bom',e.x,e.y,{bljesak:e.fl>0})}},
 bmb:{hp:1,r:6,s:30,$:0,u(e){e.vy=min(3.2,(e.vy||.4)+.05);e.y+=e.vy;e.x+=e.vx;if(e.y>TLO-4){e.dead=1;boom(e.x,e.y-4,.8);sfx('boom');}},d(e){img('bmb',e.x,e.y)}},
 tra:{hp:10,r:14,s:200,$:100,u(e){e.x-=1.25;e.y=e.y0+sin(e.t*.03)*8;e.parts=[{x:e.x-28,y:e.y,r:12},{x:e.x,y:e.y,r:13},{x:e.x+26,y:e.y-3,r:12}]},die(e){item('gor',e.x-10,e.y);item(P.orz&&random()<.55?'str':'nov',e.x+16,e.y+6)},d(e){img('tra',e.x,e.y,{bljesak:e.fl>0});for(const x of[-6.8,-20.8])elisa({x:e.x,y:e.y-12,t:e.t},x,9)}},
 tenk:{hp:6,r:13,s:250,$:60,tlo:1,u(e){naTlu(e,14);e.x-=.25;if(e.x<W&&e.x>40&&every(e,110,e.o*13))aim(e.x-14,e.y-10,1.6)},d(e){const a=clamp(ang(e.x,e.y-8),-PI,0);cijev(e.x,e.y-8,a<-3.05||a>0?PI:a,18,'#9a9a60');img('tenk',e.x,e.y,{bljesak:e.fl>0})}},
 pvo:{hp:5,r:12,s:200,$:50,tlo:1,u(e){naTlu(e,13);if(e.x<W&&e.x>30&&every(e,100,e.o*17))e.o%2?rafal(e,0,-6):aim(e.x,e.y-6,1.65)},d(e){const a=ang(e.x,e.y);cijev(e.x,e.y-2,a,17,'#ccc4b4');cijev(e.x,e.y+1,a,17,'#998f80');img('pvo',e.x,e.y,{bljesak:e.fl>0})}},
 rak:{hp:8,r:14,s:350,$:80,cap:.4,tlo:1,u(e){naTlu(e,16);if(e.x<W-20&&e.x>70&&every(e,120,60))for(const o of[0,1])spawn('rkt',e.x-6+o*8,e.y-14,{a:-2.2+o*.35,hm:90}),sfx('miss')},d(e){img('rak',e.x,e.y,{bljesak:e.fl>0})}},
 rkt:{hp:1,r:6,s:50,$:5,u(e){if(e.hm>0&&e.t>14){e.hm--;let d=((ang(e.x,e.y)-e.a+PI*3)%TAU)-PI;e.a+=clamp(d,-.042,.042)}const v=min(2.9,1.1+e.t*.035);e.x+=cos(e.a)*v;e.y+=sin(e.a)*v;if(e.t%4===0)fx.push({k:'d',x:e.x-cos(e.a)*12,y:e.y-sin(e.a)*12,t:0,l:18});if(e.y>TLO){e.dead=1;boom(e.x,e.y-2,.6)}},d(e){g.save();g.translate(e.x,e.y);g.rotate(e.a);plamen(e.sl==='krst'?-17:-14,0,.9);g.restore();img(e.sl||'rkt',e.x,e.y,{a:e.a||.001})}},
 pro:{hp:3,r:9,s:120,$:20,u(e){if(e.t===1){e.x=rnd(W*.4,W*.85);e.y=H+20}if(e.t<40)return;e.v=min(4.4,(e.v||.6)+.06);e.y-=e.v;e.x-=.5;if(e.t%3===0)fx.push({k:'d',x:e.x+rnd(-2,2),y:e.y+16,t:0,l:24});if(e.y<-30)e.gone=1},d(e){if(e.t<40){if(e.t%8<4){g.fillStyle='#ff3322';g.fillRect(e.x-8,TLO-2,16,2);pisi('!',e.x-2,TLO-18,{b:CRV})}}else {g.save();g.translate(e.x,e.y);g.rotate(-PI/2);plamen(-20,0,1.5);g.restore();img('bal_r',e.x,e.y,{a:-PI/2,bljesak:e.fl>0})}}},
 cam:{hp:9,r:14,s:300,$:80,cap:.3,tlo:1,u(e){naTlu(e,12);e.x+=.35;e.parts=[{x:e.x-24,y:e.y+2,r:11},{x:e.x+6,y:e.y-2,r:13},{x:e.x+28,y:e.y+2,r:10}];if(e.x<W&&e.x>40){if(every(e,100,e.o*9))rafal(e,-20,-6);if(every(e,150,70))aim(e.x+26,e.y-6,1.5,2,.3)}},d(e){img('cam',e.x,e.y+sin(e.t*.06)*1.2,{bljesak:e.fl>0});g.fillStyle='#d8f0ff';for(let i=0;i<5;i++)g.fillRect(e.x-38+i*19+(e.t>>2&3),TLO+3,8,1)}},
 kamion:{hp:4,r:12,s:150,$:150,tlo:1,u(e){naTlu(e,14);e.x+=.5},die(e){item(random()<.5?'gor':'nov',e.x,e.y-10)},d(e){img('kamion',e.x,e.y,{bljesak:e.fl>0})}},
 bunk:{hp:26,r:18,s:700,$:220,cap:1,tlo:1,u(e){naTlu(e,20);if(e.x<W-10&&e.x>120&&every(e,70)&&(e.n=(e.n||0)+1)<7)spawn('dron',e.x,e.y+4,{vy:-1})},d(e){img('bunk',e.x,e.y,{bljesak:e.fl>0})}},
 tor:{hp:12,r:15,s:300,$:260,tlo:1,u(e){naTlu(e,45);e.parts=[{x:e.x,y:e.y-22,r:10},{x:e.x,y:e.y+4,r:15},{x:e.x,y:e.y+30,r:18}]},die(e){for(let i=0;i<5;i++)boom(e.x+rnd(-12,12),e.y+rnd(-40,40),1.3);blast(e.x,e.y+20,48,12);shake=8},d(e){img('tor',e.x,e.y,{bljesak:e.fl>0})}},
 bal:{hp:5,r:14,s:200,$:40,u(e){e.x-=L.sp*.75;e.y=e.y0+sin(e.t*.03+e.o)*12},die(e){ring(e.x,e.y,rank()>1.15?10:7,1.25,random())},d(e){g.strokeStyle='#445';g.lineWidth=1;g.beginPath();g.moveTo(e.x,e.y+16);g.lineTo(e.x+8,TLO);g.stroke();img('bal',e.x,e.y,{bljesak:e.fl>0})}},
 dvo:{hp:5,r:12,s:500,$:120,u(e){e.x-=e.t<90?1.5:.85;e.y=clamp(e.y0+sin(e.t*.04)*30,26,GY-26);e.k=cos(e.t*.04)*.16;if(e.x<W-10&&e.x>70&&every(e,120,e.o*9))rafal(e,-22,-4)},die(e){item(P.stit<2&&random()<.45?'stit':['nav','roj','rad'][floor(random()*3)],e.x,e.y)},d(e){img('dvo',e.x,e.y,{a:-e.k||.001,bljesak:e.fl>0});elisa(e,-20.5,9)}},
 klip:{hp:2.5,r:10,s:150,$:35,u(e){e.x-=1.65;e.y=clamp(e.y0+sin(e.t*.035+e.o*.5)*30,20,GY-16);if(e.x<W-10&&e.x>70&&every(e,190,e.o*41))rafal(e,-20,1)},d(e){img('klip',e.x,e.y,{bljesak:e.fl>0});elisa(e,-22.5,8.5)}},
 mun:{ghost:1,hp:9,r:0,s:0,$:0,u(e){if(e.t===1){e.x=clamp(P.x+rnd(-30,110),40,W-30);beam({fx:e.x,vert:1,mun:1,w:15,warn:62,life:16,a:PI/2,x:e.x,y:0})}if(e.t===62){sfx('grom');flash=calm?0:4}if(e.t>70)e.gone=1},d(){}}};
function elisa(e,x,r){g.save();g.translate(e.x,e.y);g.rotate(-e.k||0);E_(g,'#ffffff38',x,0,1.6,r,1);const h=r*abs(cos(e.t*.9));g.fillStyle='#4a3626';g.fillRect(x-.6,-h,1.2,h*2);g.restore()}
function cijev(x,y,a,l,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#112';g.fillRect(0,-3,l+1,5);g.fillStyle=c;g.fillRect(0,-2,l,3);g.restore()}
function spawn(n,x,y,o={}){const d=F[n],e={n,d,x,y,y0:y,hp:d.hp*(1+loop*.4),r:d.r,t:0,o:gid++%50,ghost:d.ghost,type:n,...o};foes.push(e);return e}
function doEv(n,a){const y=a[0]==='r'?rnd(36,GY-46):+a[0]||120,red=a.length>1&&a[a.length-1]==='r';
 if(n==='lov'||n==='klip'){const id=++gid,k=+a[1];groups[id]=k;stat.uk+=k;for(let i=0;i<k;i++)spawn(n,W+28+i*28,y,{o:i,m:a[2],grp:id,red});return}
 if(!F[n].ghost&&n!=='pro')stat.uk++;spawn(n,W+(n==='bom'||n==='tra'?70:46),y,{red,br:n!=='pro'})}
const item=(k,x,y)=>items.push({k,x:min(x,W-16),y:clamp(y,26,GY-24),t:0});
function kill(e){if(e.dead)return;e.dead=1;const d=e.d;if(e.br||e.grp)stat.ub++;add((d.s||0)*(1+li*.07));plati((d.$||0)*ZARADA*(1+li*.056));boom(e.x,e.y,e.r>15?1.7:e.r>11?1.1:.8);sfx(e.r>15?'big':'boom');if(e.r>15)shake=max(shake,5);d.die?.(e);
 if(e.grp){if(--groups[e.grp]===0){item('pow',e.x,e.y);add(500);say(e.x,e.y-14,'+500')}}else if(e.red||random()<(d.cap||0))item('pow',e.x,e.y);else if(d.hp>=5&&e.type!=='dvo'&&e.type!=='tra'&&random()<.07)item(['stit','nav','roj','rad'][floor(random()*4)],e.x,e.y)}

/* ---------- velike mete ---------- */
const cilj=(e,x,y,r)=>{if(e.t%24<14){g.strokeStyle=e.fl>0?'#fff':'#ff4444';g.lineWidth=1;const X=Math.round(x)+.5,Y=Math.round(y)+.5;for(const a of[-1,1])for(const b of[-1,1]){g.beginPath();g.moveTo(X+a*r,Y+b*(r-4));g.lineTo(X+a*r,Y+b*r);g.lineTo(X+a*(r-4),Y+b*r);g.stroke()}}};
const vlast=(e,l)=>(e.g??=l.map(p=>({ox:p[0],oy:p[1],hp:e.mh*(p[2]||.1),r:p[3]||10,own:1})),e.g.filter(q=>{q.x=e.x+q.ox;q.y=e.y+q.oy;return q.hp>0}));
const kupole=(e,a0,a1)=>{for(const q of e.g||[]){if(q.hp>0){let a=ang(q.x,q.y);if(a0!==undefined)a=clamp(a<PI/2&&a>0?a:a,-PI,PI);img('dvocijev',q.x-cos(a)*(q.fl>0?2:0),q.y-1-sin(a)*(q.fl>0?2:0),{a:a||.001});img('kupola',q.x,q.y,{bljesak:q.fl>0})}else{img('olupak',q.x,q.y);const h=9+sin(e.t*.37)*2.5;P_(g,'#ff8c2ce0',[q.x-5,q.y+4,q.x-1+sin(e.t*.3)*2,q.y+4-h,q.x+5,q.y+4],1);P_(g,'#fff0a8',[q.x-2.4,q.y+4,q.x+sin(e.t*.3),q.y+4-h*.55,q.x+2.6,q.y+4],1)}if(q.hp<=0&&e.t%10===0)fx.push({k:'d',x:q.x+rnd(-4,4),y:q.y-4,t:0,l:34,v:1})}};
/* oštećenja: kako meta gubi snagu, na zadanim mjestima redom izbijaju rupe, vatra i dim */
const rane=(e,l)=>{const n=min(l.length,floor((1-e.hp/e.mh)*(l.length+.99)));for(let i=0;i<n;i++){const[x,y]=l[i],X=e.x+x,Y=e.y+y;P_(g,'#17141a',[X-7,Y-1,X-3,Y-4,X+1,Y-2.6,X+6,Y-4,X+5,Y+1,X+7,Y+4,X,Y+3,X-5,Y+4.4],1);P_(g,'#ff7a30',[X-4,Y,X-1,Y-2,X+3,Y-1,X+3,Y+2,X-2,Y+2],1);for(const[w,h,b]of[[3.4,10,'#ff8c2ce0'],[1.8,6,'#fff0a8']]){const q=h*(1+sin(e.t*.4+i*2+w)*.25);P_(g,b,[X-w,Y+1,X+sin(e.t*.3+i)*1.6,Y-q,X+w,Y+1],1)}if(e.t%14===i%14&&!pauza)fx.push({k:'d',x:X,y:Y-9,t:0,l:40,v:1})}};
/* svjetla koja trepću */
const zmig=(e,l)=>{for(const[x,y,b='#ff4030',f=0]of l)if((e.t+f)%70<12){E_(g,b+'50',e.x+x,e.y+y,5,5,1);E_(g,'#fff',e.x+x,e.y+y,1.2,1.2,1)}};
const kotaci=(e,n,l,y,v)=>{for(const x of l)img(n,e.x+x,e.y+y,{a:-(e.t*v+x)%TAU||.001})};
const B=[
{n:'Morski vuk',hp:155,u(e){e.x=lerp(e.x,W-122+sin(e.t*.008)*26,.02);e.y=TLO-46;const v=vlast(e,[[-104,2,.13],[-68,2,.13],[110,2,.1]]);e.w={x:e.x+6,y:e.y-22,r:15};e.parts=[...v,e.w,{x:e.x+72,y:e.y-6,r:14,arm:1},{x:e.x-50,y:e.y+28,r:16,arm:1},{x:e.x+20,y:e.y+20,r:20,arm:1}];
  if(e.t>100){e.g.forEach((q,i)=>{if(q.hp>0&&every(e,105,i*33))aim(q.x-10,q.y-6,1.65,i?2:3,.22)});if(every(e,e.hp<e.mh*.5?150:230))for(let i=0;i<4;i++)setT(i*9,()=>{spawn('rkt',e.x+66+i*4,e.y-20,{a:-PI/2-.25+i*.12,hm:120,sl:'krst'});sfx('miss')});if(every(e,190,80))ring(e.w.x-10,e.w.y,e.hp<e.mh*.5?14:10,1.25,e.t)}},
 d(e){{const y=e.y+sin(e.t*.03);g.save();g.translate(e.x+2,y-70);g.scale(cos(e.t*.05)||.01,1);sl('radar',-20,-6);g.restore();img('B0',e.x,y);if(e.t%9===0&&!pauza)fx.push({k:'d',x:e.x+46+rnd(-4,4),y:y-39,t:0,l:46,v:1});rane({...e,y},[[-44,20],[72,24],[26,3],[-84,28],[104,22]]);zmig(e,[[2,-67],[134,2,'#60ff90',30]])}kupole(e);cilj(e,e.w.x,e.w.y,17);g.fillStyle='#e8f8ff';for(let i=0;i<16;i++)g.fillRect(e.x-130+i*17+(e.t>>2)%8,e.y+46+i%2*2,10,1)}},
{n:'Crni galeb',hp:240,u(e){const h=e.t%720;let tx=W-120;if(h>420&&h<640)tx=120+(1-abs((h-530)/110))*-0+20;e.x=lerp(e.x,tx,.016);e.y=lerp(e.y,72+sin(e.t*.018)*24+(e.hp<e.mh*.4?20:0),.05);const v=vlast(e,[[-34,30,.14],[4,36,.14]]);e.w={x:e.x-104,y:e.y,r:16};e.parts=[...v,e.w,{x:e.x-50,y:e.y+2,r:22,arm:1},{x:e.x+10,y:e.y,r:24,arm:1},{x:e.x+70,y:e.y-4,r:22,arm:1}];
  if(e.t>90){if(every(e,75))aim(e.w.x-6,e.w.y+8,1.75,3,.2);e.g.forEach((q,i)=>{if(q.hp>0&&every(e,120,i*50))aim(q.x,q.y+6,1.5,2,.3)});if(every(e,h>420&&h<640?22:64))spawn('bmb',e.x+rnd(-20,60),e.y+44,{vx:-.4});if(every(e,260))for(const o of[-1,1])spawn('dron',e.x+30,e.y+o*20);if(e.hp<e.mh*.5&&every(e,210,40))beam({e,ox:-120,oy:8,a:PI*.86,va:.0042,w:9,warn:55,life:50})}},
 d(e){img('B1',e.x,e.y);rane(e,[[58,0],[-60,14],[88,-14],[-20,-14],[24,10]]);zmig(e,[[122,-59],[88,42,'#60ff90',35]]);kupole(e);cilj(e,e.w.x,e.w.y,17);for(const o of[-34,2,38])plamen(e.x+o+29,e.y+22+(o+34)*.12,o>30?-1.9:-.6)}},
/* leteći čamac: visoko baca bombe, pa sleti na vodu i odande gađa krstarećim raketama */
{n:'Albatros',hp:320,u(e){const c=e.t%900,voda=c>430&&c<800;e.x=lerp(e.x,W-134+sin(e.t*.012)*24,.018);e.y=lerp(e.y,voda?TLO-24+sin(e.t*.07)*1.5:92+sin(e.t*.02)*30,voda?.022:.03);e.voda=e.y>TLO-44;const v=vlast(e,[[-28,-54,.12],[24,-54,.12],[70,-20,.12]]);e.w={x:e.x-104,y:e.y-10,r:17};e.parts=[...v,e.w,{x:e.x-54,y:e.y+4,r:24,arm:1},{x:e.x,y:e.y+2,r:25,arm:1},{x:e.x+50,y:e.y-4,r:20,arm:1},{x:e.x+116,y:e.y-30,r:18,arm:1}];
  if(e.t>90){e.g.forEach((q,i)=>{if(q.hp>0&&every(e,94,i*31))aim(q.x,q.y-4,1.6,i===1?3:1,.22)});if(every(e,60)&&e.t%260<130)rafal(e,-126,2,4);if(!e.voda&&every(e,66))spawn('bmb',e.x+rnd(-50,40),e.y+34,{vx:-.5});if(e.voda&&every(e,150))for(let i=0;i<(e.hp<e.mh*.5?4:3);i++)setT(i*10,()=>{spawn('rkt',e.x+6+i*10,e.y-50,{a:-PI*.62+i*.12,hm:110,sl:'krst'});sfx('miss')});if(every(e,420,200))for(let i=0;i<3;i++)spawn('klip',W+30+i*30,60+i*10,{o:i})}},
 d(e){img('B8',e.x,e.y);for(const x of[-80,-42,-4,34])elisa({x:e.x,y:e.y-47,t:e.t+x},x-1.6,15);rane(e,[[30,2],[-54,18],[86,-6],[-14,-6]]);zmig(e,[[136,-57],[-84,-44,'#60ff90',35]]);kupole(e);cilj(e,e.w.x,e.w.y,18);if(e.voda){g.fillStyle='#f0fdff';for(let i=0;i<20;i++)g.fillRect(e.x-128+i*11+(e.t>>1)%9,e.y+25+i%3*2.4,9,1.2);for(let i=0;i<6;i++)E_(g,'#ffffffa0',e.x-128+rnd(-8,12),e.y+24-rnd(0,9),rnd(1.5,4),rnd(1.5,3),1)}}},
{n:'Behemot',hp:260,u(e){e.x=lerp(e.x,W-105+sin(e.t*.01)*36,.02);e.y=TLO-56+(e.t%6<3?0:1);const v=vlast(e,[[36,-68,.12],[88,-6,.12]]);e.w={x:e.x-34,y:e.y-14,r:17};e.parts=[...v,e.w,{x:e.x+24,y:e.y-24,r:24,arm:1},{x:e.x-88,y:e.y+20,r:16,arm:1},{x:e.x+10,y:e.y+30,r:26,arm:1},{x:e.x+80,y:e.y+20,r:20,arm:1}];
  const k=e.t%260;if(k<150)e.a=lerp(e.a??PI,clamp(((ang(e.x-50,e.y-30)+TAU)%TAU),PI*.98,PI*1.42),.05);if(e.t>90){if(k===150)beam({e,ox:-50+cos(e.a)*78,oy:-32+sin(e.a)*78,a:e.a,w:20,warn:62,life:36,big:1});e.g.forEach((q,i)=>{if(q.hp>0&&every(e,68,i*34))aim(q.x,q.y-4,1.7,2,.2)});if(every(e,56)&&k<150)aim(e.w.x-12,e.w.y,1.6,e.hp<e.mh*.5?5:3,.24);if(every(e,280,120))for(let i=0;i<3;i++)spawn('rkt',e.x+50+i*10,e.y-48,{a:-PI/2-.3+i*.2,hm:110})}},
 d(e){g.save();g.translate(Math.round(e.x-50),Math.round(e.y-32));g.rotate(e.a??PI);sl('cijev',-14,-9);g.restore();img('B2',e.x,e.y);{for(let i=0;i<9;i++)img('kotac',e.x-98+i*24.5,e.y+50,{a:-(e.t*.05+i)||.001});for(const x of[-111,109])img('zupcanik',e.x+x,e.y+46,{a:-e.t*.06||.001});for(let i=0;i<27;i++){const X=e.x-106+(i*8+e.t*.5)%216;g.fillStyle='#6c6858';g.fillRect(X,e.y+62.4,5.6,3.4);g.fillStyle='#a09a80';g.fillRect(X,e.y+62.4,5.6,.8)}rane(e,[[44,-24],[70,20],[-70,22],[12,-44],[0,16]])}kupole(e);cilj(e,e.w.x,e.w.y,19)}},
{n:'Stršljen',hp:330,u(e){e.st??='l';e.s=(e.s||0)+1;const bijes=e.hp<e.mh*.45;if(e.st==='l'){e.x=lerp(e.x,W-122+sin(e.t*.021)*40,.04);e.y=lerp(e.y,110+sin(e.t*.027)*62,.05);if(e.t>70){if(e.t%200<56&&e.t%8===0)shoot(e.x-92,e.y+22,PI+sin(e.t*.09)*.5,2.6*sk(),{vr:'m'});if(every(e,115,50))for(let i=0;i<2;i++)spawn('rkt',e.x-34,e.y+24+i*7,{a:PI+(i?-.3:.3),hm:70});if(every(e,82,20))aim(e.x-70,e.y,1.7,bijes?5:3,.22)}if(e.s>330){e.st='n';e.s=0;sfx('alarm')}}
  else if(e.st==='n'){e.x+=.5;e.y+=clamp(P.y-e.y,-1.4,1.4);if(e.s>46){e.st='j';e.s=0;sfx('mlaz')}}else{e.x-=5.6;if(e.x<-130){e.x=W+130;e.y=60;e.st='l';e.s=bijes?150:0}}e.y=clamp(e.y,46,GY-40);e.w={x:e.x-54,y:e.y,r:19};e.parts=[e.w,{x:e.x-14,y:e.y,r:22},{x:e.x+30,y:e.y-2,r:13,arm:1},{x:e.x+72,y:e.y-10,r:10,arm:1}]},
 d(e){if(e.st==='n'&&e.s%8<4){g.fillStyle='#ff3344';g.fillRect(0,e.y,e.x-90,1)}img('B3'+(e.t>>1&1),e.x,e.y,{a:e.st==='j'?-.12:sin(e.t*.02)*.04+.001});rane(e,[[22,-6],[64,-6],[-22,14],[2,-26]]);zmig(e,[[107,-6]]);cilj(e,e.w.x,e.w.y,20)}},
{n:'Narval',hp:270,u(e){e.c=(e.c||0)+1;const c=e.c%560;if(c===1)e.tx=e.c<9?W-130:rnd(W*.42,W-130);const g0=c<70?1-c/70:c>440?min(1,(c-440)/60):0;e.x=c<70&&e.c>9?e.tx:lerp(e.x,e.tx,.03);e.y=TLO-20+g0*92;e.dub=g0>.7;const v=vlast(e,[[-70,-8,.12],[70,-8,.12]]);e.w={x:e.x+4,y:e.y-26,r:17};e.parts=e.dub?[]:[...v,e.w,{x:e.x-90,y:e.y+18,r:14,arm:1},{x:e.x+40,y:e.y+14,r:16,arm:1}];
  if(!e.dub&&c>80){e.g.forEach((q,i)=>{if(q.hp>0&&every(e,88,i*44))aim(q.x,q.y-6,1.7,3,.2)});if(c%130===20)for(let i=0;i<(e.hp<e.mh*.5?6:4);i++)setT(i*8,()=>{spawn('rkt',e.x+48+i*12,e.y-12,{a:-PI/2-.3+i*.1,hm:130,sl:'krst'});sfx('miss')});if(every(e,105,30))ring(e.w.x,e.w.y,12,1.3,e.t*.1);if(c===300&&e.hp<e.mh*.6)for(const s of[-1,1])beam({e,ox:4,oy:-34,a:-PI/2+s*1.35,va:-s*.013,w:9,warn:50,life:80})}
  if(e.dub&&c>470&&c%22===0)spawn('pro',0,0);if((c===60||c===480)&&e.c>60){for(let i=0;i<14;i++)fx.push({k:'p',x:e.x+rnd(-110,110),y:TLO+4,vx:rnd(-1,1),vy:rnd(-5,-2),g:.15,t:0,l:40,c:'#e8f8ff',r:2});sfx('grom')}},
 d(e){g.save();g.beginPath();g.rect(0,0,W,TLO+10);g.clip();img('B4',e.x,e.y);if(!e.dub){rane(e,[[-40,10],[88,14],[-90,4],[28,-24],[50,20]]);zmig(e,[[3,-62]]);kupole(e);cilj(e,e.w.x,e.w.y,18)}g.restore();if(e.y<TLO+60){g.fillStyle='#f0fbff';for(let i=0;i<18;i++)g.fillRect(e.x-140+i*16+(e.t>>2)%9,TLO+8+i%2*2,11,2)}}},
/* cepelin: spora golema meta, rane mu je samo gondola; kad ostane bez kupola, pušta više letjelica */
{n:'Faraon',hp:310,u(e){e.x=lerp(e.x,W-138+sin(e.t*.009)*30,.014);e.y=lerp(e.y,92+sin(e.t*.014)*26,.04);const f=e.hp/e.mh,v=vlast(e,[[-60,-50,.11],[40,-54,.11],[74,54,.11]]);e.w={x:e.x-56,y:e.y+60,r:17};e.parts=[...v,e.w,{x:e.x-120,y:e.y-10,r:32,arm:1},{x:e.x-60,y:e.y-10,r:42,arm:1},{x:e.x+10,y:e.y-10,r:44,arm:1},{x:e.x+80,y:e.y-10,r:36,arm:1},{x:e.x+10,y:e.y+62,r:12,arm:1}];
  if(e.t>110){e.g.forEach((q,i)=>{if(q.hp>0&&every(e,90,i*30))aim(q.x,q.y,1.6,i===2?1:2,.2)});if(every(e,300,60))beam({e,ox:-70,oy:66,a:PI*.72,va:.0068,w:10,warn:62,life:76});if(every(e,f<.5?170:240,20))for(let i=0;i<2;i++)spawn('dron',e.x-20+i*30,e.y+78);if(every(e,210,130))for(let i=0;i<4;i++)setT(i*12,()=>{spawn('rkt',e.x-90+i*50,e.y+44,{a:PI*.8+i*.08,hm:90});sfx('miss')});if(f<.5&&every(e,130))ring(e.w.x,e.w.y,12,1.3,e.t)}},
 d(e){img('B9',e.x,e.y+5);for(const x of[-108,56])elisa({x:e.x,y:e.y+53,t:e.t},x,15);rane(e,[[20,-30],[-30,18],[84,10],[-126,8],[56,-42]]);zmig(e,[[-172,-5],[-70,73,'#fff0b0',30]]);kupole(e);cilj(e,e.w.x,e.w.y,18)}},
{n:'Grom',hp:280,u(e){const f=.5+.5*cos(e.t*.0062),x0=W-80,x1=W-330;e.x=e.t<120?lerp(e.x,x0,.03):lerp(e.x,lerp(x1,x0,f),.03);e.y=TLO-34+(e.t%8<2?1:0);const v=vlast(e,[[-52,-22,.1],[102,-6,.1],[206,-6,.1],[285,-22,.1],[320,-22,.1]]);e.w={x:e.x+172,y:e.y-10,r:16};e.w.x=e.x+152;e.parts=[...v,e.w,{x:e.x-20,y:e.y+8,r:24,arm:1},{x:e.x+30,y:e.y+8,r:24,arm:1},{x:e.x+110,y:e.y+22,r:18,arm:1},{x:e.x+300,y:e.y+10,r:26,arm:1}];
  /* jezgra topa je na srednjem vagonu, ali kad je izvan zaslona gađa se lokomotiva */if(e.w.x>W-14){e.w={x:e.x-52,y:e.y-2,r:15};e.parts.splice(v.length,1,e.w)}
  const k=e.t%230,bx=e.x+152,by=e.y-16;if(k<120)e.a=lerp(e.a??PI,clamp((ang(bx,by)+TAU)%TAU,PI*.99,PI*1.8),.07);if(e.t>110){if(k===120&&bx<W+60)beam({e,ox:152+cos(e.a)*46,oy:-16+sin(e.a)*46,a:e.a,w:16,warn:60,life:34});e.g.forEach((q,i)=>{if(q.hp>0&&q.x<W&&every(e,100,i*31))aim(q.x,q.y-5,1.7,i%2?1:2,.2)});if(every(e,170,20))for(let i=0;i<3;i++)spawn('rkt',e.x+i*10,e.y-26,{a:-PI/2-.4+i*.3,hm:90});if(e.hp<e.mh*.5&&every(e,120))ring(e.x-40,e.y-24,12,1.35,e.t)}},
 d(e){g.fillStyle='#3a3648';g.fillRect(0,e.y+42,W,2.4);g.fillStyle='#a8a4b8';g.fillRect(0,e.y+41.4,W,.8);for(let i=0;i<W/16+1;i++){g.fillStyle='#2a2632';g.fillRect(((i*16-cam)%(W+16)+W+16)%(W+16)-8,e.y+44,8,2.6)}img('B5a',e.x,e.y);img('B5b',e.x+156,e.y);img('B5c',e.x+310,e.y);kotaci(e,'zeljkotac',[-60,-42,-14,4,40,58,96,114,138,170,196,214,252,270,300,322,350,368],34,.13);if(e.t%7===0&&!pauza)fx.push({k:'d',x:e.x+31,y:e.y-32,t:0,l:44,v:1});rane(e,[[16,4],[110,16],[52,-4],[206,16],[-30,6]]);g.save();g.translate(Math.round(e.x+152),Math.round(e.y-16));g.rotate(e.a??PI);sl('tracnica',-30,-10);g.restore();kupole(e);cilj(e,e.w.x,e.w.y,17)}},
/* hodač: šest nogu koje stvarno koračaju, zraka iz oka i skok koji zatrese tlo */
{n:'Tarantula',hp:400,u(e){e.x=lerp(e.x,W-112+sin(e.t*.0085)*46,.02);const c=e.t%620,sk1=c>540?sin((c-540)/80*PI):0;e.sk=sk1;if(c===619){shake=11;sfx('grom');for(const s of[-1,1])for(let i=0;i<2;i++)shoot(e.x+s*60,TLO-6,s<0?PI+.08+i*.26:-.1-i*.3,1.9*sk(),{vr:'b'})}e.y=TLO-66-sk1*52+sin(e.t*.14)*1.6;const v=vlast(e,[[-10,-44,.12],[34,-40,.12]]);e.w={x:e.x-54,y:e.y-4,r:17};e.parts=[...v,e.w,{x:e.x-14,y:e.y-4,r:28,arm:1},{x:e.x+48,y:e.y-8,r:28,arm:1}];
  const k=e.t%280;if(k<150)e.a=lerp(e.a??PI,clamp((ang(e.w.x,e.w.y)+TAU)%TAU,PI*.9,PI*1.45),.06);if(e.t>100){if(k===150&&!sk1)beam({e,ox:-54+cos(e.a)*14,oy:-4+sin(e.a)*14,a:e.a,va:e.hp<e.mh*.5?.0045:0,w:15,warn:64,life:46});e.g.forEach((q,i)=>{if(q.hp>0&&every(e,76,i*38))aim(q.x,q.y-4,1.65,2,.2)});if(every(e,86)&&k<150)rafal(e,-94,20,4);if(every(e,250,110))for(let i=0;i<4;i++)spawn('rkt',e.x+46+i*8,e.y-34,{a:-PI/2-.35+i*.22,hm:110})}},
 noge(e,red){for(let i=0;i<3;i++){const u=(e.t*L.sp/66+i/3+red*.5)%1,st=u<.6,hx=e.x-34+i*32+red*8,hy=e.y+14,dx=(i-1)*48-10+red*8,fx=hx+dx+(st?lerp(20,-20,u/.6):lerp(-20,20,(u-.6)/.4)),fy=TLO+2-(st?0:sin((u-.6)/.4*PI)*13)-e.sk*30,s=i?1:-1,kx=(hx+fx)/2+s*20,ky=min(hy,fy)-24;
   for(const[b,w]of[['#141c28',9],[red?'#424a36':'#6c7652',7]]){L_(g,b,hx,hy,kx,ky,w);L_(g,b,kx,ky,fx,fy-3,w*.72)}L_(g,red?'#586048':'#a0aa80',hx,hy-2,kx,ky-2,1.4);E_(g,'#d8a030',kx,ky,4.6);E_(g,'#1c2420',kx,ky,1.8,1.8,1);P_(g,'#2c3428',[fx-7,fy+1,fx-3,fy-6,fx+3,fy-6,fx+7,fy+1])}},
 d(e){e.sk??=0;this.noge(e,1);img('B10',e.x,e.y);rane(e,[[56,-8],[4,4],[72,8],[-24,-26]]);zmig(e,[[16,-50]]);this.noge(e,0);g.save();g.translate(e.x-54,e.y-4);g.rotate(e.a??PI);E_(g,'#ff3c28',5,0,8,8);E_(g,'#ffd8a0',8,-1,3,3,1);g.restore();kupole(e);cilj(e,e.w.x,e.w.y,19)}},
{n:'Sjena',hp:390,u(e){e.st??='h';e.s=(e.s||0)+1;const b=e.hp<e.mh*.5;if(e.st==='h'){e.x=lerp(e.x,W-85,.05);e.y+=clamp(P.y-e.y,-1,1)*(.9+rank()*.7);if(e.t>70&&every(e,30)){shoot(e.x-50,e.y-8,PI,3.4,{vr:'m'});shoot(e.x-50,e.y+8,PI,3.4,{vr:'m'})}if(e.t>70&&every(e,100))aim(e.x-40,e.y,1.8,5,.2);if(every(e,150,60))for(const s of[-1,1])spawn('rkt',e.x,e.y+s*12,{a:PI+s*.7,hm:100});if(e.s>250){e.st='c';e.s=0;sfx('alarm')}}
  else if(e.st==='c'){e.x+=.8;e.y+=clamp(P.y-e.y,-1.6,1.6);if(e.s>44){e.st='d';e.s=0;sfx('mlaz')}}else{e.x-=8.6;if(e.s%18===0&&e.x>30)ring(e.x,e.y,b?6:4,1,e.t);if(e.x<-90){e.k=(e.k||0)+1;e.x=W+80;e.s=0;if(e.k%(b?3:2)===0){e.st='h';e.y=135}else{e.st='c';e.y=P.y}}}e.y=clamp(e.y,26,GY-22);e.w={x:e.x-10,y:e.y,r:15};e.parts=[e.w,{x:e.x+26,y:e.y,r:16}]},
 d(e){if(e.st==='c'&&e.s%8<4){g.fillStyle='#ff3344';g.fillRect(0,e.y,e.x,1)}g.globalAlpha=e.st==='h'?1:e.st==='c'?.45:.9;if(e.st==='d'){g.fillStyle='#ffcc44';g.fillRect(e.x+68,e.y-5,rnd(30,60),8)}img('B6',e.x,e.y,{bljesak:e.fl>0});if(e.st==='h'){rane(e,[[30,-6],[56,4],[-6,2]]);zmig(e,[[71,-31,'#ff3860']])}for(const y of[-4,5])plamen(e.x+75,e.y+y,e.st==='d'?-3.4:-1);g.globalAlpha=1}},
{n:'Nebeska tvrđava',hp:500,u(e){e.x=lerp(e.x,W-110,.012);e.y=lerp(e.y,118+sin(e.t*.011)*28,.05);const f=e.hp/e.mh;e.ph=f>.64?0:f>.3?1:2;const v=vlast(e,[[-120,-38,.055],[-40,-64,.055],[-50,66,.055],[-118,42,.055]]);e.w={x:e.x-96,y:e.y+2,r:24};e.zat=e.ph===0&&v.length>1;e.w.arm=e.zat;e.parts=[...v,e.w,{x:e.x-20,y:e.y-20,r:34,arm:1},{x:e.x-20,y:e.y+30,r:34,arm:1},{x:e.x+60,y:e.y,r:50,arm:1}];
  if(e.pp!==undefined&&e.pp!==e.ph){eb.length=0;beams.length=0;shake=16;sfx('big');for(let i=0;i<8;i++)boom(e.x+rnd(-120,80),e.y+rnd(-60,60),1.6);for(const q of e.g)q.hp=e.mh*.03;javi(e.ph===1?'Oklop puca! Gađaj jezgru!':'Pada! Samo još malo!');item('gor',e.x-130,e.y)}e.pp=e.ph;
  if(e.t>150){e.g.forEach((q,i)=>{if(q.hp>0&&every(e,120,i*30))aim(q.x,q.y,1.65,2,.2)});
   if(e.ph===0){if(every(e,240))beam({e,ox:-120,oy:2,a:PI,w:24,warn:70,life:44});if(every(e,200,90))for(let i=0;i<4;i++)spawn('rkt',e.x-20,e.y-70,{a:-PI*.9+i*.3,hm:110,sl:i%2?'krst':'rkt'});if(every(e,130))spawn('dron',e.x-60,e.y+70)}
   if(e.ph===1){if(e.t%18===0)for(const s of[0,PI])shoot(e.w.x,e.w.y,e.t*.043+s,1.35*sk());if(every(e,270))for(const s of[-1,1])beam({e,ox:-96,oy:2,a:PI+s*.7,va:-s*.008,w:9,warn:60,life:74});if(every(e,90))aim(e.w.x,e.w.y,1.9,1,0,BIG)}
   if(e.ph===2){if(e.t%16===0&&e.t%300<200)for(let s=0;s<2;s++)shoot(e.w.x,e.w.y,-e.t*.035+s*PI,1.4*sk());if(every(e,75))aim(e.w.x,e.w.y,2,3,.15);if(every(e,250))for(let i=0;i<3;i++)beam({fx:rnd(30,W-170),vert:1,x:0,y:0,w:14,warn:70,life:36,a:PI/2});if(every(e,300))spawn('sus',-30,rnd(60,190))}}},
 d(e){for(const y of[-40,0,40])plamen(e.x+175,e.y+y,-1.8);img('B7',e.x,e.y);img('jezgra',e.w.x,e.w.y,{bljesak:e.fl>0,a:e.t*.02||.001});rane(e,[[60,-32],[22,34],[110,30],[-24,-34],[90,-56],[-20,74]]);zmig(e,[[-21,-112],[164,-106,'#ff4030',30],[164,106,'#60ff90',30]]);if(e.zat){g.fillStyle='#4a3c48';for(const s of[-1,1]){g.fillRect(e.w.x-25,e.w.y+(s<0?-24:2),50,22)}g.fillStyle='#d8a020';g.fillRect(e.w.x-25,e.w.y-3,50,1);g.fillRect(e.w.x-25,e.w.y+2,50,1)}else cilj(e,e.w.x,e.w.y,28);kupole(e);if(e.ph&&e.t%6===0)fx.push({k:'ex',x:e.x+rnd(-90,120),y:e.y+rnd(-50,60),t:0,l:24,s:rnd(.3,.7)})}}];
let odg=[];const setT=(n,f)=>odg.push({n,f});
function startBoss(){const b=B[li],hp=b.hp*HPMETE*(.66+run.top*.12)*(.7+rank()*.3)*(1+loop*.3)*(dva()?1.6:1);boss={d:{s:10000*(li+1),d:b.d,u:b.u,noge:b.noge},x:W+190,y:120,y0:120,hp,mh:hp,r:20,t:0,o:0,boss:1,type:'boss'};foes.push(boss)}

/* ---------- igrač ---------- */
function hurtP(d=13){if(P.inv>0||P.dead||clearT||P.ent>0)return;if(P.stit){P.stit--;P.inv=45;sfx('sh');say(P.x,P.y-20,'Štit '+P.stit);shake=4;return}
 shake=7;spark(P.x,P.y,'#ffcc44');if(P.ops){pad();return}P.gor-=d*(1-.1*nad('oklop'))*AVIONI[P.ship].okl*TEZ[store.dif].k;P.inv=48;sfx('au');if(P.gor<=0){P.gor=1;P.ops=230;P.inv=70;sfx('warn');javi('Teško si pogođen! Drži se!',150)}}
function pad(){P.dead=1;P.ops=0;sfx('die');boom(P.x,P.y,2);shake=12;flash=calm?0:5;eb.length=0;beams=beams.filter(b=>b.e);fx.push({k:'pad',x:P.x-6,y:P.y-8,t:0,l:220})}
const puc=(x,y,o)=>{const s={x,y,vx:9.5,vy:0,w:14,h:3,d:1,t:0,k:'b',...o};s.d*=1.64*(1+.08*nad('cijev'));shots.push(s)};
function pucaj(){const k=P.ship,n=run.top,x=P.x+28,y=P.y+1;sfx('shot');P.b=2;
 if(k===0){P.cd=10;if(n===1)puc(x,y,{});else for(const s of[-3,3])puc(x,y+s,{d:n>2?.85:.7});if(n>3)for(const s of[-1,1])puc(x-4,y+s*4,{vx:9.2,vy:s*1.5,d:.55});if(n>4)puc(x,y,{d:.8});if(n>5)for(const s of[-1,1])puc(x-6,y+s*6,{vx:8.6,vy:s*3,d:.6})}
 if(k===1){P.cd=13;puc(x,y,{d:1.35+n*.24,w:12+n,h:4+(n>2)*2+(n>4)*2,te:1});if(n>3)puc(x-6,y+7,{d:.8});P.sb=(P.sb||0)+1;if(P.sb%(n>4?2:n>2?3:4)===0)shots.push({x:P.x-6,y:P.y+8,vx:1.8,vy:1,w:6,h:6,d:3+n*.5,t:0,k:'mb'})}
 if(k===2){P.cd=8;P.sb=(P.sb||0)+1;const s=P.sb%2?-2:3;puc(x,y+s,{vx:11.5,d:.74+n*.15,w:16,h:3});if(n>2)puc(x-4,y-s,{vx:11.5,d:.5,h:3});if(n>3&&P.sb%2)puc(P.x-26,y,{vx:-10,d:.8,h:3});if(n>4&&P.sb%2)for(const q of[-1,1])puc(x-6,y+q*5,{vx:11,vy:q*1.1,d:.5,h:3})}
 /* dvije strojnice kroz elisu, jače gađaju ravno, a s višom razinom i strijelac straga */
 if(k===3){P.cd=9;P.sb=(P.sb||0)+1;const s=P.sb%2?-4:3;puc(x-3,y+s,{d:1.05+n*.12,w:11,h:3});if(n>1)puc(x-8,y-s,{d:.45+n*.05,w:11,h:3});if(n>3&&P.sb%2)puc(P.x-20,y-4,{vx:-9,d:.8,h:3});if(n>4)for(const q of[-1,1])puc(x-8,y+q*7,{vy:q*1.2,d:.45,h:3})}}
function oruzje(){if(!P||mode!=='play'||pauza||P.dead||P.ent>0||polet||clearT||P.sc>0)return;if(!P.orz||P.str<=0){P.sc=20;sfx('ne');return}
 const o=ORUZJE[P.orz],x=P.x,y=P.y;P.sc=o.cd;P.str--;const q={x,y:y+7,t:0,w:8,h:6,vx:3,vy:0};
 if(P.orz==='bombe'){for(const v of[2.2,3.6])shots.push({...q,vx:v,vy:.6,k:'bm',d:6});sfx('miss')}
 if(P.orz==='napalm'){shots.push({...q,vx:2.8,vy:.8,k:'nap',d:6});sfx('miss')}
 if(P.orz==='rakete'){for(const s of[-1,1])shots.push({...q,y:y+s*6,vx:3,vy:s*1.6,k:'rk',d:5.2});sfx('miss')}
 if(P.orz==='grozd'){shots.push({...q,vx:5.4,vy:-.3,k:'gz',d:5});sfx('miss')}
 if(P.orz==='harpun'){shots.push({...q,w:26,h:8,vx:1.5,k:'hr',d:15});sfx('miss')}
 if(P.orz==='gromobran'){eb.length=0;beams=beams.filter(b=>b.e&&b.t>b.warn);sfx('big');sfx('grom');shake=9;flash=calm?0:5;fx.push({k:'val',x,y,t:0,l:34});for(const e of[...foes])if(!e.dead&&!e.ghost&&e.x<W+10)e.boss?udari(e,e.parts?.find(p=>p.own&&!p.arm)||e.w,16):(e.hp-=22,e.fl=5,e.hp<=0&&kill(e))}}
const K={};
/* run.lives broji sve preostale avione, i one u zraku. Kad ih ponestane, igrač čeka idući dobiveni avion. */
const uZraku=()=>IG.filter(p=>!p.van).length;
function player(){if(P.van){if(run.lives<=uZraku())return;P.van=0;P.dead=85;run.lives++}
 if(P.dead){P.dead++;if(P.dead>85){/* meta je već uništena: pad zadnjeg aviona ne poništava uspjeh */if(clearT&&run.lives<=uZraku())return;run.lives--;if(run.lives<uZraku()){P.van=1;if(!uZraku()){run.lives=0;gotovo()}return}const stari=run.top;run.top=max(min(run.top,1+floor((li+1)*.36)),run.top-1);run.pow=0;if(run.top<stari)javi('Novi avion je spreman i pun energije. Top mu je razinu slabiji.');const{ship,ig,mgor,orz,str,mstr,y}=P;Object.assign(P,novi(),{ship,ig,mgor,gor:mgor,orz,str,mstr,y:clamp(y,50,170),inv:170})}return}
 /* udvoje: 1. igrač WASD i razmak, 2. igrač strelice i Enter; top puca sam da se tipke ne blokiraju */
 const D=dva(),A=!D||P.ig===1,B=!D||P.ig===0;let dx=0,dy=0,fr=D||K.Space||K.KeyZ||K.KeyJ;if(A&&K.ArrowLeft||B&&K.KeyA)dx--;if(A&&K.ArrowRight||B&&K.KeyD)dx++;if(A&&K.ArrowUp||B&&K.KeyW)dy--;if(A&&K.ArrowDown||B&&K.KeyS)dy++;
 const pads=[...navigator.getGamepads?.()||[]].filter(Boolean),gp=pads[D?(pads.length>1?P.ig:P.ig-1):0];if(gp){if(abs(gp.axes[0])>.25)dx=gp.axes[0];if(abs(gp.axes[1])>.25)dy=gp.axes[1];const b=i=>gp.buttons[i]?.pressed;if(b(14))dx=-1;if(b(15))dx=1;if(b(12))dy=-1;if(b(13))dy=1;if(b(0)||b(7))fr=1;if(b(1)||b(2))oruzje()}
 if(D?(P.ig?K.Enter||K.NumpadEnter:K.Space):K.KeyX||K.ShiftLeft||K.ShiftRight||K.KeyK)oruzje();
 const tip=AVIONI[P.ship],br=1+.06*nad('motor'),v=tip.v*br,vy=(tip.vy||tip.v)*br;
 if(clearT>150){P.x+=(clearT-150)*.13;P.inv=9;dy=0}else if(P.ent>0){P.ent--;P.x=lerp(P.x,90,.08)}
 else{const m=hypot(dx,dy);if(m>1){dx/=m;dy/=m}P.x=clamp(P.x+dx*v,30,W-40);P.y=clamp(P.y+dy*vy,18,GY-9)}
 P.tilt=lerp(P.tilt,dy,.18);if(P.inv>0)P.inv--;if(P.b>0)P.b--;
 if(!clearT&&P.ent<=0){P.gor-=TROSAK/60;if(P.ops){P.ops--;if(P.ops%30===0)sfx('alarm');if(!P.ops){P.gor=max(P.gor,16);javi('Motor opet vuče. Pokupi oznaku E!',150)}}else if(P.gor<=0){P.gor=1;P.ops=1e9;javi('Ostao si bez energije! Obori transporter!',240)}if(P.ops)P.gor=1;else if(P.gor<26&&!P.upo){P.upo=1;javi('Energija je pri kraju. Traži oznaku E.')}else if(P.gor>50)P.upo=0}
 if(!clearT&&P.ent<=0){if(P.nav>0&&--P.nav%42===0){for(const s of[-1,1])shots.push({x:P.x,y:P.y+s*6,t:0,w:8,h:6,vx:3,vy:s*1.6,k:'rk',d:4.2});sfx('miss')}if(P.roj>0&&--P.roj%30===0){for(const s of[-1,0,1])shots.push({x:P.x+8,y:P.y+4,t:0,w:10,h:6,vx:4,vy:s*.75,k:'rn',d:3.4});sfx('miss')}pratilac()}
 if(P.cd>0)P.cd--;if(P.sc>0)P.sc--;if(fr&&!clearT&&P.ent<=0&&!P.cd&&shots.length<140)pucaj()}

/* pratilac: naš avion koji neko vrijeme leti uz igrača i puca, a pogoditi ga se ne može */
function pratilac(){const q=P.pr;if(P.rad>0){P.rad--;if(!q)P.pr={x:-50,y:P.y,t:0,k:(P.ship+1)%3,r:0};else{const gore=P.y>70?-34:34;q.r=clamp((P.x-34-q.x)*.05,-3,4);q.x+=q.r;const d=clamp((P.y+gore-q.y)*.06,-2.4,2.4);q.y+=d;q.r=d;if(++q.t%13===0&&q.x>10)puc(q.x+28,q.y+1,{d:.8})}}else if(q){q.t++;q.r=-1;q.x+=5;q.y-=.8;if(q.x>W+60)P.pr=null}}

/* ---------- pogoci ---------- */
/* udar u jedan dio velike mete (p) */
function udari(e,p,d){if(p&&p.own){p.hp-=d;p.fl=3;e.hp-=d*.35;if(p.hp<=0){boom(p.x,p.y,1.5);sfx('big');add(1500);plati(150)}}else e.hp-=d;e.fl=p&&p.own?0:3;if(e.hp<=0)bossDie(e);else sfx('hit')}
function dotak(b,x,y,r){return abs(b.x-x)<r+b.w/2&&abs(b.y-y)<r+b.h/2}
function hitFoe(b,e){if(e.x>W+22&&!e.boss)return;const pr=b.k==='bm'||b.k==='nap'||b.k==='hr'||b.k==='gz'||b.k==='mb';
 for(const p of e.parts||[e])if(dotak(b,p.x,p.y,p.r)&&p.x-p.r<W){b.dead=1;if(pr){prasak(b);return}if(p.arm){spark(b.x+b.w/2,b.y);sfx('tink');return}spark(b.x+b.w/2,b.y,'#ffcc33');if(b.k==='rk'||b.k==='rn')boom(b.x,b.y,.4);if(e.boss)udari(e,p,b.d);else ozlijedi(e,b.d);return}}
function ozlijedi(e,d){if(e.dead)return;e.hp-=d;e.fl=3;if(e.hp<=0)kill(e);else sfx('hit')}
/* rakete se mogu srušiti: obična i brza jednim pogotkom, teška s dva, najveća s tri; metci iz strojnice ne mogu */
const uZrak=b=>{b.dead=1;add(20);boom(b.x,b.y,b.vr==='t'?.6:.4);sfx('hit')};
function gadjaj(s){for(const b of eb)if(b.vr!=='m'&&!b.dead&&b.x<W+8&&abs(s.x-b.x)<s.w/2+9&&abs(s.y-b.y)<s.h/2+b.r+2){b.z=(b.z??(b.big?3:b.vr==='t'?2:1))-(s.k==='b'||s.k==='k'?1:3);b.fl=4;if(b.z<=0)uZrak(b);else{spark(s.x+s.w/2,s.y,'#ffcc33');sfx('tink')}if(s.k==='b'||s.k==='k'||s.k==='rn')s.dead=1;else prasak(s);return}}
function blast(x,y,r,d){for(const b of eb)if(b.vr!=='m'&&!b.dead&&hypot(b.x-x,b.y-y)<r+b.r)uZrak(b);for(const e of[...foes]){if(e.dead||e.ghost)continue;const l=(e.parts||[e]).filter(p=>hypot(p.x-x,p.y-y)<r+p.r);if(!l.length)continue;if(e.boss){const p=l.find(p=>!p.arm);p?udari(e,p,d):udari(e,null,d*.35)}else ozlijedi(e,d)}}
function prasak(b){b.dead=1;const x=b.x+b.w/2,y=min(b.y,TLO-4);if(b.k==='mb'){boom(x,y,.45);blast(x,y,12,b.d);return}if(b.k==='gz'){boom(x,y,.7);for(let i=0;i<8;i++){const a=i/8*TAU;shots.push({x,y,vx:cos(a)*4.4,vy:sin(a)*4.4,w:6,h:6,d:3.3,t:0,k:'k',l:28})}sfx('boom');return}
 if(b.k==='nap'){boom(x,y,1);for(let i=0;i<9;i++)vatre.push({x:x-14+i*11,t:-i*3,l:86,y:b.y>TLO-26?TLO-8:0});if(b.y<=TLO-26){blast(x,y,30,b.d*1.6)}sfx('boom');return}
 boom(x,y,b.k==='hr'?1.7:1);sfx(b.k==='hr'?'big':'boom');blast(x,y,b.k==='hr'?36:24,b.d);if(b.k==='hr')shake=max(shake,5)}
function bossDie(e){if(clearT)return;e.dead=1;boss=null;clearT=1;add(e.d.s);plati(800+li*140);eb.length=0;beams.length=0;odg=[];for(const f of[...foes])if(f!==e&&!f.ghost&&!f.dead){f.dead=1;boom(f.x,f.y,1)}song=null;for(const p of IG){p.ops=0;p.gor=max(p.gor,1)}
 fx.push({k:'olupina',x:e.x,y:e.y,t:0,l:130,e});say(min(e.x,W-60),e.y-20,'+'+e.d.s);store.un=max(store.un,min(LV.length,li+2));save()}

/* ---------- korak ---------- */
const ciscenje=a=>{let j=0;for(const o of a)if(!o.dead&&!o.gone)a[j++]=o;a.length=j};
function tick(){T++;if(mode==='menu'||mode==='hangar'){cam+=.8;return}
 if(polet){polet++;if(polet===40)sfx('mlaz');if((K.Space||K.Enter)&&polet>45&&!K.dr)polet=max(polet,215);if(!K.Space)K.dr=0;if(polet>=230){polet=0;setSong(li,0);javi(LV[li].kind==='strato'?'Visina dvadeset tisuća. Sretno.':'Nosač Palagruža: put je slobodan. Sretno!')}return}
 lt++;if(clearT)clearT++;cam+=L.sp;if(radio&&++radio.t>radio.d)radio=null;
 for(const o of odg)if(--o.n<=0){o.dead=1;o.f()}ciscenje(odg);
 const s=lt/60;while(evi<L.list.length&&L.list[evi][0]<=s){const e=L.list[evi++];doEv(e[1],e[2])}
 if(!bossOn&&s>L.T){bossOn=1;song=null;sfx('warn');javi('Meta je pred tobom: '+B[li].n+'!')}
 if(bossOn&&bossOn<170){bossOn++;if(bossOn===120)setSong(li,1);if(bossOn===170)startBoss()}
 if(boss&&boss.t%1080===600)spawn('tra',W+70,60);
 for(P of IG){player();if(mode!=='play'){P=IG[0];return}}P=IG[0];
 for(const b of shots){b.t++;if(b.k==='rk'){let q=null,m=1e9;for(const e of foes){if(e.ghost||e.dead||e.x>W||e.x<P.x-90)continue;const c=e.boss?(e.w&&!e.w.arm&&e.parts.includes(e.w)?e.w:e.parts?.find(p=>!p.arm)):e;if(!c)continue;const d=hypot(c.x-b.x,c.y-b.y);if(d<m){m=d;q=c}}const v=min(6,2.6+b.t*.09);let a=atan2(b.vy,b.vx);if(q&&b.t>8){const d=((atan2(q.y-b.y,q.x-b.x)-a+PI*3)%TAU)-PI;a+=clamp(d,-.13,.13)}b.vx=cos(a)*v;b.vy=sin(a)*v}
  if(b.k==='bm'||b.k==='nap'||b.k==='mb')b.vy=min(4.6,b.vy+.11);if(b.k==='hr'){b.vx=min(8.5,b.vx+.2);if(b.t<12)b.vy=.5;else b.vy=0}if(b.k==='rn')b.vx=min(8,b.vx+.16);if(b.k==='gz'&&b.t>26)prasak(b);if(b.k==='k'&&b.t>b.l)b.dead=1;
  if((b.k==='rk'||b.k==='hr'||b.k==='rn')&&b.t%3===0)fx.push({k:'d',x:b.x-10,y:b.y,t:0,l:16});b.x+=b.vx;b.y+=b.vy;
  if(b.y>TLO-2&&!b.dead){if(b.k==='b'||b.k==='k'||b.k==='rn'){b.dead=1}else prasak(b)}if(b.x>W+30||b.x<-20||b.y<-30)b.dead=1}
 for(const v of vatre){v.t++;v.x-=L.sp;if(!v.y){v.dead=1;continue}if(v.t>v.l)v.dead=1;else if(v.t>0&&v.t%12===0)for(const e of[...foes])if(!e.dead&&!e.ghost)for(const p of e.parts||[e])if(abs(p.x-v.x)<p.r+7&&p.y+p.r>TLO-24){e.boss?udari(e,p.arm?null:p,p.arm?.4:1.1):ozlijedi(e,2.2);break}}ciscenje(vatre);
 for(const e of[...foes]){if(e.dead)continue;e.t++;if(e.fl>0)e.fl--;if(e.parts)for(const p of e.parts)if(p.fl>0)p.fl--;P=cilja(e);e.d.u(e);if(e.x<-75&&!e.boss)e.gone=1;if((e.y<-90||e.y>H+90)&&!e.boss)e.gone=1;if(e.ghost||e.dead)continue;
  for(const b of shots)if(!b.dead&&!e.dead&&(!e.boss||!clearT))hitFoe(b,e);if(e.dead)continue;
  for(P of IG)if(!P.dead&&!e.dead)for(const p of e.parts||[e])if(hypot(P.x-p.x,(P.y-p.y)*1.2)<p.r*.8+5){const i=P.inv;hurtP(20);if(!i&&!e.boss)ozlijedi(e,8);break}}P=IG[0];
 for(const b of eb){b.t++;b.x+=b.vx;b.y+=b.vy;if(b.x<-10||b.x>W+16||b.y<-12||b.y>TLO+4||b.t>800)b.dead=1;for(P of IG){const h=AVIONI[P.ship].hb||1;if(!b.dead&&!P.dead&&abs(P.x-b.x)<b.r+7*h&&abs(P.y-b.y)<b.r*h+2.4){b.dead=1;hurtP(b.d)}}}
 for(const s of shots)if(!s.dead)gadjaj(s);
 for(const b of beams){b.t++;if(b.e){if(b.e.dead){b.dead=1;continue}b.x=b.e.x+(b.ox||0);b.y=b.e.y+(b.oy||0)}if(b.vert){b.x=b.fx;b.y=0}if(b.t>b.warn){if(b.t===b.warn+1){sfx(b.mun?'grom':'laser');shake=max(shake,4)}b.a+=b.va||0;for(P of IG){const dx=P.x-b.x,dy=P.y-b.y,l=dx*cos(b.a)+dy*sin(b.a),q=abs(-dx*sin(b.a)+dy*cos(b.a));if(l>0&&q<b.w/2+2.5)hurtP(22)}}if(b.t>b.warn+b.life)b.dead=1}
 for(const i of items){i.t++;i.x-=.55;i.y+=sin(i.t*.05)*.25;P=IG.reduce((a,p)=>!p.dead&&(a.dead||hypot(p.x-i.x,p.y-i.y)<hypot(a.x-i.x,a.y-i.y))?p:a);const d=hypot(P.x-i.x,P.y-i.y);if(!P.dead&&d<46){i.x+=(P.x-i.x)*.09;i.y+=(P.y-i.y)*.09}if(i.x<-15)i.dead=1;if(!P.dead&&d<18){i.dead=1;add(200);
  if(i.k==='pow'){if(run.top<6){if(++run.pow>=POW[run.top-1]){run.pow=0;run.top++;sfx('pow');say(P.x,P.y-22,'Top '+run.top,ZUTO)}else sfx('cap')}else{plati(100);say(P.x,P.y-22,'+$100',ZUTO);sfx('nov')}}
  if(i.k==='gor'){for(const p of IG)if(!p.dead){p.gor=min(p.mgor,p.gor+30);p.ops=0}say(P.x,P.y-22,'Energija',ZEL);sfx('cap')}
  if(i.k==='nov'){const n=250+li*21;plati(n);say(P.x,P.y-22,'+$'+n,ZUTO);sfx('nov')}
  if(i.k==='stit'){P.stit=3;say(P.x,P.y-22,'Štit',ZEL);sfx('pow')}if(TRAJE[i.k]){P[i.k]=TRAJE[i.k];say(P.x,P.y-22,{nav:'Navođene rakete',roj:'Roj raketa',rad:'Pratilac stiže'}[i.k],ZUTO);sfx('pow')}
  if(i.k==='str'){if(P.orz){const n=max(1,Math.round(P.mstr*.25));P.str+=n;say(P.x,P.y-22,'+'+n+' '+ORUZJE[P.orz].ime,ZEL)}else plati(150);sfx('cap')}}}
 P=IG[0];ciscenje(shots);ciscenje(foes);ciscenje(eb);ciscenje(beams);ciscenje(items);
 for(const f of fx){f.t++;if(f.k==='p'){f.x+=f.vx-L.sp*.3;f.y+=f.vy;f.vy+=f.g}else if(f.k==='d'){f.x-=L.sp*.5;f.y-=f.v?.6:.1}else if(f.k==='ex')f.x-=L.sp*.35;else if(f.k==='pad'){f.y+=.55;f.x+=sin(f.t*.04)*.5-.3}
  if(f.k==='olupina'){f.y+=f.t>50?.9:.15;f.x+=.1;if(f.t%5===0){boom(f.x+rnd(-80,80),f.y+rnd(-40,40),1.6);sfx(f.t%20?'boom':'big');shake=7}if(f.t===f.l-1)for(let i=0;i<10;i++)boom(f.x+rnd(-90,90),f.y+rnd(-40,40),2)}if(f.t>=f.l)f.dead=1}ciscenje(fx);
 for(const t of txt){t.t++;t.y-=.35;if(t.t>55)t.dead=1}ciscenje(txt);
 if(shake>0)shake*=.86;if(flash>0)flash--;
 if(clearT>235)levelDone()}

/* ---------- crtanje ---------- */
function plamen(x,y,m=1){const l=(11+sin(T*1.3)*3)*m;P_(g,'#ff9a40c0',[x,y-1.6,x-l,y,x,y+1.6],1);P_(g,'#fff2c0',[x,y-.8,x-l*.5,y,x,y+.8],1)}
function avionIgraca(x,y,tilt=0,k=store.ship){if(k===3){img('A3'+(tilt<-.35?-1:tilt>.35?1:0),x,y);elisa({x,y,t:T},23.4,9);return}if(k===1)plamen(x-23,y-7.6);else plamen(x-(k===2?33:30),y+.1);img('A'+k+(tilt<-.35?-1:tilt>.35?1:0),x,y)}
/* misije nad kopnom: pri polijetanju se umjesto tla crta more */
const KOPNO=['pustinja','delta','grad','tvrdjava','egipat','prasuma'];
function crtajPolet(){const p=polet,k=L.kind;crtajPozadinu(p*.35+300,W,1,T,KOPNO.includes(k)?0:1);if(KOPNO.includes(k)){g.fillStyle=POD[k==='grad'||k==='tvrdjava'?'oluja':'more'][1];g.fillRect(0,HOR,W,H-HOR);g.fillStyle='#6890b8';for(let i=0;i<50;i++)g.fillRect((hash(i,1)*W+p*(.4+hash(i,2)))%W,HOR+4+i*1.3,6+i*.5,1)}
 const cx=W*.42,cy=206+sin(T*.02)*1.5;img('nosac',cx,cy);g.fillStyle='#e8f4ff';for(let i=0;i<24;i++)g.fillRect(cx-206+i*17+(T>>2)%9,250+i%2*2,11,1);
 const t=max(0,p-60),x=cx-60+t*t*.028,y=cy-16-max(0,t-62)**1.6*.045;if(p<60)for(let i=0;i<3;i++){g.fillStyle='#ffffff55';g.fillRect(x-40-rnd(0,18),cy-10+rnd(-3,4),rnd(4,12),2)}avionIgraca(x,y,t>70?-1:0,IG[0].ship);if(dva()){const t=max(0,p-84),X=cx-120+t*t*.028;avionIgraca(X,cy-16-max(0,t-73)**1.6*.045,t>80?-1:0,IG[1].ship)}
 const a=min(1,p/20);if(a>=1){pisi('Misija '+(li+1)+(loop?' + '+loop:''),W/2,34,{p:1,k:2,b:ZUTO});pisi(L.n,W/2,62,{p:1,k:3});pisi('Meta: '+L.meta.split(' ').slice(-2).join(' '),W/2,106,{p:1})}
 if(p>214){g.fillStyle='#000';g.globalAlpha=min(1,(p-214)/14);g.fillRect(0,0,W,H);g.globalAlpha=1}}
function crtajIgru(){crtajPozadinu(cam,W,L.sp,T);
 if(L.sp>2){g.fillStyle='#ffffff30';for(let i=0;i<5;i++)g.fillRect(W-((cam*2.4+hash(i,2)*1000)%(W+160)),hash(i,1)*190,70,.6)}
 if(L.kind==='oluja'){g.fillStyle='#a8b8e055';for(let i=0;i<26;i++){const q=(hash(i,1)*H+T*5.5)%H;g.fillRect((hash(i,2)*(W+80)-T*2.2+9e4)%(W+20),q,.5,9)}}
 for(const v of vatre)if(v.t>0&&v.y)img('ex'+(2+(v.t>>2)%3),v.x,v.y-5+(v.t>>2)%2,{s:.55});
 const red=e=>e.boss?0:e.d.tlo?1:2;for(const f of fx)if(f.k==='olupina'){g.save();if(f.t%4<2)g.globalAlpha=.75;f.e.x=f.x;f.e.y=f.y;f.e.fl=f.t%6<2?2:0;f.e.d.d(f.e);g.restore()}
 for(const e of[...foes].sort((a,b)=>red(a)-red(b)))if(e.t>0){g.save();e.d.d(e);g.restore()}
 for(const i of items){E_(g,'#ffffff30',i.x,i.y,14+sin(i.t*.1)*1.5,14+sin(i.t*.1)*1.5,1);img('i_'+i.k,i.x,i.y)}
 for(const b of shots){const x=b.x,y=b.y;if(b.k==='b'){const a=atan2(b.vy,b.vx);g.save();g.translate(x,y);if(b.vy)g.rotate(a);E_(g,'#ffb84090',-2,0,b.w/2+2,b.h/2,1);E_(g,'#fff6d0',1,0,b.w/2-1,b.h/4,1);g.restore()}
  else if(b.k==='k'){E_(g,'#ffe680',b.x,b.y,2,2,1)}else img({bm:'bmb',nap:'bmb',mb:'bmb',rk:'rk',rn:'rk',gz:'gz',hr:'hr'}[b.k],x,y,{a:b.k==='rk'||b.k==='rn'?atan2(b.vy,b.vx)||.001:b.k==='hr'||b.k==='gz'?0:atan2(b.vy,b.vx)-PI/2,s:b.k==='mb'?.6:0})}
 for(const b of beams){g.save();g.translate(b.x,b.y);g.rotate(b.a);if(b.t<=b.warn){g.fillStyle=b.t%10<5?'#ff3355':'#ff335566';g.fillRect(0,0,b.len,1);if(b.mun){g.fillStyle='#ffee8822';g.fillRect(0,-b.w/2,b.len,b.w)}else E_(g,'#ffffff',0,0,b.t/b.warn*b.w*.6,b.t/b.warn*b.w*.6,1)}
  else if(b.mun){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,0);for(let i=1;i<13;i++)g.lineTo(i*21,rnd(-9,9));g.stroke();g.strokeStyle='#ffee88';g.lineWidth=1;g.stroke()}
  else{const w=max(1,b.w*min(1,(b.t-b.warn)/5,(b.warn+b.life-b.t)/8+.1));g.fillStyle='#ff3355';g.fillRect(0,-w/2-2,b.len,w+4);g.fillStyle='#ffaa66';g.fillRect(0,-w/2,b.len,w);g.fillStyle='#fff';g.fillRect(0,-w/4,b.len,w/2);E_(g,'#ffffff',0,0,w*.7,w*.7,1)}g.restore()}
 for(P of IG){if(P.pr){avionIgraca(P.pr.x,P.pr.y,P.pr.r*.6,P.pr.k)}
 if(!P.dead&&!(P.inv>0&&T%6<3&&clearT<150)){avionIgraca(P.x,P.y,P.tilt,P.ship);if(dva())pisi(P.ig+1,P.x-4,P.y-31,{p:1,b:P.ig?'#8fd0ff':ZUTO});if(P.b)E_(g,'#fff0b0c0',P.x+(P.ship===2?36:32),P.y+1,3.5,1.6,1);if(P.stit){g.strokeStyle=['','#ff6644','#ffcc44','#88eeff'][P.stit];g.lineWidth=1;g.beginPath();g.ellipse(P.x,P.y,38+sin(T*.2),17,0,0,TAU);g.stroke()}if(P.ops&&T%3===0)fx.push({k:'d',x:P.x-24,y:P.y,t:0,l:30,v:1})}}P=IG[0];
 for(const f of fx){if(f.t<0)continue;const u=f.t/f.l;if(f.k==='ex')img('ex'+min(7,floor(u*8)),f.x,f.y,{s:f.s});else if(f.k==='p'){g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.r*.6,0,TAU);g.fill()}else if(f.k==='d'){g.fillStyle=u<.4?'#ffffff66':'#ffffff30';g.beginPath();g.arc(f.x,f.y,1+u*2.4,0,TAU);g.fill()}else if(f.k==='pad')img('pad',f.x,f.y);else if(f.k==='val'){g.strokeStyle='#aaffff';g.lineWidth=6*(1-u)+1;g.beginPath();g.arc(f.x,f.y,u*W,0,TAU);g.stroke()}}
 for(const b of eb){const a=atan2(b.vy,b.vx),z=b.big?1.3:1;if(b.vr==='m'){g.save();g.translate(b.x,b.y);g.rotate(a);R_(g,'#7a1410',-5.4,-1.5,9,3,1);R_(g,'#ff8a3c',-5,-1,8,2,1);R_(g,'#fff2c8',-1,-.6,4,1.2,1);g.restore();continue}g.save();g.translate(b.x,b.y);g.rotate(a);g.scale(z,z);const G=g.createLinearGradient(-10,0,-34,0);G.addColorStop(0,'#ffffff70');G.addColorStop(1,'#ffffff00');P_(g,G,[-10,-1,-34,-2.2,-34,2.2,-10,1],1);plamen(b.vr==='b'?-12:-9.5,0,.62);g.restore();if(b.fl>0)b.fl--;img('mr_'+b.vr,b.x,b.y,{a:a||.001,s:z,bljesak:b.fl>0})}
 for(const t of txt)pisi(t.s,clamp(t.x,24,W-30),t.y,{p:1,b:t.b});crtajHud()}
/* natpis u zadanoj najvećoj širini */
const naslov=(s,y,k,b)=>pisi(s,W/2,y,{p:1,k,b});
const trake=(tr,X,y)=>{for(const[k,c]of[['nav','#b888ff'],['roj','#ff9a5c'],['rad','#6fe0a0']])if(P[k]>0){tr(X+6,y+5,26,5,P[k]/TRAJE[k],c);img('i_'+k,X,y+7.5,{s:.6});X+=43}};
/* snaga topa: šest crtica, a ona koja se puni pokazuje skupljene oznake P */
function snaga(x,y){pisi('Top',x,y,{b:ZUTO});for(let i=0;i<6;i++){const u=i<run.top?1:i===run.top?run.pow/POW[i-1]:0,X=x+18+i*11;g.fillStyle='#0c1428a0';g.fillRect(X-.6,y+3.4,9.6,8.2);g.fillStyle=i<run.top?'#ffc83c':'#ffc83c80';g.fillRect(X,y+4,8.4*u,7)}}
/* udvoje: lijevo prvi, desno drugi igrač, u sredini zajednički top i novac */
function hudDva(tr,y){for(P of IG){const x=P.ig?W-158:8,b=P.ig?'#8fd0ff':ZUTO,u=clamp(P.gor/P.mgor,0,1);pisi((P.ig+1)+'.',x,y,{b});if(P.van){pisi('Čeka novi avion',x+12,y,{b:CRV});continue}tr(x+12,y+4,66,7,P.ops?1:u,P.ops?(T%16<8?'#ff2222':'#551111'):u<.26?'#ff4422':u<.5?'#ffaa22':'#44cc55');pisi(P.orz?ORUZJE[P.orz].ime+' '+P.str:'Bez oružja',x+84,y,{b:P.orz&&P.str?BIJ:CRV});trake(tr,x+8,y-15);if(P.ops&&!P.dead&&T%30<20)pisi('Opasnost',P.x,P.y+14,{p:1,b:CRV})}P=IG[0];
 snaga(W/2-62,y);pisi('$'+run.novac,W/2+34,y,{b:ZEL})}
function crtajHud(){pisi(broj(run.score),8,3);for(let i=0;i<min(5,run.lives-uZraku());i++)sl('mini',50+i*20,5);
 const y=251,p=clamp(P.gor/P.mgor,0,1),w=min(140,P.mgor),c=P.ops?(T%16<8?'#ff2222':'#551111'):p<.26?(T%20<10?'#ff4422':'#cc2211'):p<.5?'#ffaa22':'#44cc55';
 const tr=(x,Y,w,h,u,c)=>{g.beginPath();g.roundRect(x,Y,w,h,h/2);g.fillStyle='#0c1428a0';g.fill();if(u>0){g.beginPath();g.roundRect(x+1,Y+1,max(h-2,(w-2)*u),h-2,h/2-1);g.fillStyle=c;g.fill()}};
 if(dva())hudDva(tr,y);else{
 pisi('Energija',8,y,{b:p<.26||P.ops?CRV:BIJ});tr(47,y+3,w,9,P.ops?1:p,c);pisi(P.ops?'!':Math.round(P.gor),47+w/2,y-.4,{p:1});
 const x=60+w;snaga(x,y);
 const X=W-8;pisi('$'+run.novac,X,y,{p:2,b:ZEL});pisi(P.orz?ORUZJE[P.orz].ime+' '+P.str:'Bez oružja',X-44,y,{p:2,b:P.orz&&P.str?BIJ:CRV});
 if(P.ops&&T%30<20)naslov('Opasnost',60,2,CRV);
 trake(tr,8,y-16)}
 if(boss){const w=min(200,W*.42),x=floor(W/2-w/2);pisi(B[li].n,W/2,1,{p:1});tr(x,15,w,6,clamp(boss.hp/boss.mh,0,1),boss.fl>0?'#ffc0b0':'#ff5a48')}
 if(bossOn&&bossOn<170&&bossOn%56<48){g.fillStyle='#a0182aa0';g.fillRect(0,96,W,42);naslov('Upozorenje',98,3)}
 if(clearT>70&&clearT<235)naslov('Meta uništena',90,3,ZUTO);
 if(radio&&IG.some(p=>!p.dead)){const s=radio.s,u=min(s.length,floor(radio.t*.9)),w=min(W-16,s.length*4.7+56),x=8,Y=196;g.beginPath();g.roundRect(x,Y,w,40,4);g.fillStyle='#0c1428cc';g.fill();g.drawImage(SP.zap.c,6*SQ,4*SQ,36*SQ,36*SQ,x+2,Y+2,36,36);pisi('Admiral Škver',x+43,Y+4,{b:ZUTO});pisi(s.slice(0,u),x+43,Y+20)}
 if(flash>0){g.fillStyle=`rgba(255,255,255,${flash/9})`;g.fillRect(0,0,W,H)}}
function crtajNaslovnicu(){crtajPozadinu(cam*.6,W,1,T);const d=W/2+min(W,H*innerWidth/innerHeight)/2;/* desni rub vidljivog dijela */
 img('nosac',d-150,204);g.fillStyle='#e8f4ff';for(let i=0;i<24;i++)g.fillRect(d-356+i*17+(T>>2)%9,248+i%2*2,11,1);const x=d-130,y=92+sin(T*.03)*5;for(const[a,b,k]of[[-62,-34,(store.ship+1)%3],[-74,32,(store.ship+2)%3]])avionIgraca(x+a+sin(T*.02+a)*4,y+b+sin(T*.025+b)*3,0,k);g.save();g.translate(x+20,y);g.scale(2,2);avionIgraca(0,0,sin(T*.03)*.6);g.restore()}
