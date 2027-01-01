'use strict';
// Pravila igre, bez crtanja i bez DOM-a.
const W=13,H=14,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hy=Math.hypot;
const T={
 lampa:{n:'Svjetiljka',cost:[35,45,70],range:[1.9,2.35,2.8],txt:'Stalno osvjetljava okolicu, ali ne puca.'},
 harpun:{n:'Harpun',cost:[50,60,110],dmg:[12,27,58],cd:.8,range:[3,3.3,3.7],txt:'Brz i precizan. Slab protiv oklopa.'},
 top:{n:'Top',cost:[80,90,160],dmg:[24,54,115],cd:1.9,range:[2.8,3.1,3.4],spl:[.9,1.02,1.18],noFly:1,txt:'Pogađa skupinu i probija oklop. Ne gađa moljce.'},
 mreza:{n:'Mreža',cost:[60,60,100],dmg:[5,11,24],cd:1.5,range:[2.6,2.8,3.1],spl:[.8,.9,1],slow:[.35,.45,.55],txt:'Usporava sve koje zahvati.'},
 zvono:{n:'Zvono',cost:[90,95,170],dmg:[11,25,54],cd:2.1,range:[1.9,2.1,2.4],txt:'Zvuk pogađa sve u blizini, i u mraku.'},
 zrcalo:{n:'Zrcalo',cost:[90,100,180],dmg:[24,54,60],range:[3.6,4,4.6],txt:'Kad ga snop obasja, odbija žarku zraku na neman.'}};
const TK=Object.keys(T);
const F={ // d: riječ uz 1, 2-4 i 5+
 jegulja:{n:'Jegulja',f:['jegulja','jegulje','jegulja'],hp:38,sp:1,c:8,gap:.95,r:.3,pay:6,txt:'Obična neman. Tornjevi je gađaju samo kad je osvijetljena.'},
 igla:{n:'Iglica',f:['iglica','iglice','iglica'],hp:26,sp:1.8,c:7,gap:.7,r:.26,pay:6,txt:'Vrlo brza. Zadrži je na svjetlu ili je uspori mrežom.'},
 girica:{n:'Girica',f:['girica','girice','girica'],hp:13,sp:1.25,c:18,gap:.33,r:.2,pay:2,txt:'Dolazi u velikom jatu. Top i zvono pogađaju više njih odjednom.'},
 meduza:{n:'Meduza',f:['meduza','meduze','meduza'],hp:52,sp:.85,c:6,gap:1.1,r:.34,pay:8,self:1,txt:'Svijetli sama, pa je tornjevi uvijek vide. Snop je ubrzava, zato ga drži podalje od nje.'},
 rak:{n:'Rak',f:['rak','raka','rakova'],hp:62,sp:.75,c:6,gap:1.2,r:.36,pay:10,arm:.55,txt:'Oklop upija veći dio harpuna, mreže i zvona. Top i zrcalo ga probijaju.'},
 moljac:{n:'Moljac',f:['moljac','moljca','moljaca'],hp:44,sp:.8,c:4,gap:1.3,r:.32,pay:9,fly:1,txt:'Leti ravno prema svjetioniku. Snop ga privlači, pa ga možeš odvesti nad harpune.'},
 utvara:{n:'Utvara',f:['utvara','utvare','utvara'],hp:50,sp:.85,c:5,gap:1.4,r:.34,pay:10,ghost:1,txt:'Obično oružje jedva je dira. Izgara na snopu, a boji se i zvona i zrcala.'},
 hobotnica:{n:'Hobotnica',f:['hobotnica','hobotnice','hobotnica'],hp:150,sp:.65,c:2,gap:4,r:.44,pay:22,ink:1,txt:'Crnilom gasi obližnje svjetiljke i zrcala. Dok je u snopu, ne može prskati.'},
 klijestar:{n:'Kliještar',f:['Kliještar','Kliještra','Kliještara'],hp:620,sp:.48,c:1,gap:1,r:.8,pay:120,arm:.3,boss:1,dmg:10,txt:'Golemi stari rak. Oko njega stalno izviru girice.'},
 kraken:{n:'Kraken',f:['Kraken','Krakena','Krakena'],hp:900,sp:.5,c:1,gap:1,r:.85,pay:150,boss:1,dmg:10,txt:'Zaranja i gasi svjetla. Dok ga držiš u snopu, ne može zaroniti.'},
 kraljica:{n:'Kraljica meduza',f:['Kraljica meduza','Kraljice meduze','Kraljica meduza'],hp:820,sp:.42,c:1,gap:1,r:.85,pay:150,self:1,boss:1,dmg:10,txt:'Rađa meduze i svijetli sama. Na snopu se oporavlja, pa ga makni s nje.'},
 mrak:{n:'Mrak',f:['Mrak','Mraka','Mraka'],hp:1500,sp:.45,c:1,gap:1,r:.95,pay:200,boss:1,dmg:20,txt:'Gasi svjetla oko sebe i liječi se u tami. Drži ga na snopu do kraja.'}};
const MOCI={raketa:{n:'Raketa',cd:32,txt:'Dodirni mjesto koje želiš osvijetliti na 8 sekundi.'},bljesak:{n:'Bljesak',cd:28,txt:'Omami sve u snopu, a utvare teško opeče.'},oluja:{n:'Oluja',cd:60,txt:'Osvijetli cijelo more i udari pet najjačih nemani.'}};
const RAD={ // radionica: trajne nadogradnje, razine stoje 1, 2 i 3 zvjezdice
 leca:{n:'Šira leća',txt:'Snop je širi za 12 % po razini.'},zar:{n:'Žarki snop',txt:'Snop peče nemani, jače sa svakom razinom.'},
 zup:{n:'Zupčanici',txt:'Snop se okreće brže za 30 % po razini.'},kov:{n:'Kovačnica',txt:'Sva oruđa rade 8 % više štete po razini.'},
 zal:{n:'Zalihe',txt:'Razinu počinješ s 25 ulja više.'},ulj:{n:'Bolje ulje',txt:'Svjetiljke sjaje 10 % dalje po razini.'},
 zid:{n:'Zidine',txt:'Svjetionik ima 3 života više.'},bar:{n:'Suhi barut',txt:'Moći se pune 13 % brže po razini.'}};
const TEZ=[{n:'Lako',hp:.72,z:25},{n:'Normalno',hp:1,z:20},{n:'Teško',hp:1.5,z:15}];

const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function mkNoise(seed){const R=rng(seed),g=Float32Array.from({length:4096},R),v=(i,j)=>g[((j&63)<<6)|(i&63)];
 return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,A=a*a*(3-2*a),B=b*b*(3-2*b);return(v(i,j)*(1-A)+v(i+1,j)*A)*(1-B)+(v(i,j+1)*(1-A)+v(i+1,j+1)*A)*B}}
function spline(P){const o=[];const q=i=>P[cl(i,0,P.length-1)];
 for(let i=0;i<P.length-1;i++){const[a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)];for(let k=0;k<14;k++){const t=k/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t);o.push([f(0),f(1)])}}
 o.push(P[P.length-1]);let s=0;const pts=o.map(([x,y],i)=>{if(i)s+=hy(x-o[i-1][0],y-o[i-1][1]);return{x,y,s}});return{pts,len:s}}
function at(p,d){const a=p.pts;let l=0,r=a.length-1;while(r-l>1){const m=l+r>>1;a[m].s<=d?l=m:r=m}const A=a[l],B=a[r],k=cl((d-A.s)/(B.s-A.s||1),0,1);return{x:A.x+(B.x-A.x)*k,y:A.y+(B.y-A.y)*k,a:Math.atan2(B.y-A.y,B.x-A.x)}}
function mkMap(i){const lv=RAZINE[i],[sx,sy]=lv.s,paths=lv.p.map(spline),nz=mkNoise(900+i*31),R=rng(77+i*13);
 const pd=(x,y)=>{let m=1e9;for(const p of paths)for(const q of p.pts)m=Math.min(m,(q.x-x)**2+(q.y-y)**2);return Math.sqrt(m)};
 const cliffs=[];for(let n=0;n<900&&cliffs.length<(lv.lit||0);n++){const x=1+R()*(W-2),y=1+R()*(H-2),r=.45+R()*.2,d=pd(x,y),s=hy(x-sx,y-sy);if(d>r+.72&&s>2&&s<5.2&&cliffs.every(c=>hy(c.x-x,c.y-y)>2.4))cliffs.push({x,y,r})}
 const land=(x,y,d=pd(x,y))=>{const s=hy(x-sx,y-sy);let b=nz(x/2.1,y/2.1)*.75+nz(x/.9+9,y/.9)*.25-.5+.45*(1-Math.abs(d-1.5)/1.6);b=Math.max(b,(1.7-s)*.6);for(const c of cliffs)b=Math.max(b,(c.r+.45-hy(c.x-x,c.y-y))*.9);return Math.max(Math.min(b,(d-.7)*.9),(.85-s)*.8)};
 const cells=[];for(let y=1;y<H;y++)for(let x=0;x<W;x++){const X=x+.5,Y=y+.5;if(hy(X-sx,Y-sy)<1.25||cliffs.some(c=>hy(c.x-X,c.y-Y)<c.r+.42))continue;if(land(X,Y)>.13&&[[-.32,-.32],[.32,-.32],[-.32,.32],[.32,.32]].every(([a,b])=>land(X+a,Y+b)>-.03))cells.push({x:X,y:Y})}
 return{i,lv,sx,sy,paths,cliffs,land,pd,cells,th:Math.floor(i/5)}}

// koja su oruđa i moći dostupna u razini
const otkljucano=(i,k)=>RAZINE.slice(0,i+1).flatMap(r=>r[k]||[]);
function valOf(i,w,endless){const lv=RAZINE[i],R=rng(i*97+w*7+5),foes=endless?Object.keys(F).filter(k=>!F[k].boss):lv.foes,P=lv.p.length,g=[];
 const n=endless?Math.min(4,1+(w>>1)):w<2?1:w<5?2:3,sh=[[1],[.68,.5],[.55,.45,.4],[.5,.45,.4,.35]][Math.min(n,foes.length)-1],pool=[...foes];
 for(let j=0;j<sh.length;j++){let k=w==1?foes[0]:w==2&&!j&&lv.novi&&!endless?lv.novi[0]:pool[Math.floor(R()*pool.length)];pool.splice(pool.indexOf(k),1);
  const c=Math.max(1,Math.round(F[k].c*sh[j]*(1+.055*(w-1))));g.push({k,c,p:P>1&&w>3&&c>3&&R()<.6?-1:Math.floor(R()*P),t:j*(3+R()*3)})}
 if(!endless&&lv.boss&&w==lv.N)g.unshift({k:lv.boss,c:1,p:0,t:2});
 if(endless&&w%10==0){const b=['klijestar','kraken','kraljica','mrak'][(w/10-1)%4];g.unshift({k:b,c:1,p:0,t:2})}
 return g}
const RAST=1.135;
const hpK=(G,w)=>G.lv.h*TEZ[G.dif].hp*Math.pow(RAST,w-1)*(G.endless&&w>12?Math.pow(1.03,w-12):1);

function novaIgra(i,dif,rad={},endless=false){const m=mkMap(i),r=k=>rad[k]||0,lives=TEZ[dif].z+3*r('zid');
 return{m,lv:m.lv,i,dif,rad,endless,oil:170+25*r('zal')+(i>9?40:0)+(i>14?40:0)+(m.lv.p.length-1)*35+(endless?80:0),lives,max:lives,w:0,N:endless?Infinity:m.lv.N,t:0,tw:[],en:[],sh:[],q:[],fl:[],ev:[],
  bm:{a:-1.57,L:6,tx:m.sx,ty:m.sy-6},cd:{raketa:0,bljesak:0,oluja:0},storm:0,thunder:9,kills:0,over:null,id:1,done:0,
  oru:endless?TK:otkljucano(i,'u'),moci:endless?Object.keys(MOCI):otkljucano(i,'m'),Lmax:m.th==2?6.9:9}}
const mirno=G=>!G.en.length&&!G.q.length;
const half=G=>.155*Math.pow(9/G.bm.L,1.25)*(1+.12*(G.rad.leca||0));
const lampR=(G,t)=>T.lampa.range[t.l]*(1+.1*(G.rad.ulj||0))*(G.m.th==2?1.1:1);
const domet=(G,k,l)=>k=='lampa'?lampR(G,{l}):T[k].range[l];
const steta=(G,k,l)=>T[k].dmg?T[k].dmg[l]*(1+.08*(G.rad.kov||0)):0;
// udaljenost do litice duž zrake, ili L ako je put slobodan
function zraka(m,x,y,a,L){const c=Math.cos(a),s=Math.sin(a);for(const q of m.cliffs){const dx=q.x-x,dy=q.y-y,t=dx*c+dy*s;if(t<=0||t-q.r>L)continue;const h=dx*s-dy*c,k=q.r*q.r-h*h;if(k>0)L=Math.min(L,Math.max(.05,t-Math.sqrt(k)*.55))}return L}
const adif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function uSnopu(G,x,y,r=0){const{sx,sy}=G.m,d=hy(x-sx,y-sy),b=G.bm;if(d<.9)return true;if(d-r>b.L)return false;const a=Math.atan2(y-sy,x-sx);return Math.abs(adif(a,b.a))<half(G)+r/d*.8&&zraka(G.m,sx,sy,a,d)>=d-.01}
function osvijetljeno(G,x,y,r=0){if(G.storm>0)return true;if(hy(x-G.m.sx,y-G.m.sy)<1.5)return true;for(const f of G.fl)if(hy(x-f.x,y-f.y)<f.r+r)return true;for(const t of G.tw)if(t.k=='lampa'&&!(t.off>0)&&hy(x-t.x,y-t.y)<lampR(G,t)+r*.5)return true;return false}
const ciljaj=(G,x,y)=>{G.bm.tx=x;G.bm.ty=y};

const slobodno=(G,c)=>!G.tw.some(t=>t.x==c.x&&t.y==c.y);
function gradi(G,k,c){const p=T[k].cost[0];if(G.oil<p||!slobodno(G,c)||G.over)return null;G.oil-=p;const t={k,x:c.x,y:c.y,l:0,sp:p,cd:.3,a:-1.57,m:0,off:0,fr:mirno(G),kills:0};G.tw.push(t);G.ev.push({e:'build',x:t.x,y:t.y});return t}
const cijena=t=>t.l<2?T[t.k].cost[t.l+1]:0;
function nadogradi(G,t){const c=cijena(t);if(!c||G.oil<c)return false;G.oil-=c;t.sp+=c;t.l++;G.ev.push({e:'build',x:t.x,y:t.y});return true}
const vrijedi=t=>Math.floor(t.sp*(t.fr?1:.75));
function prodaj(G,t){G.oil+=vrijedi(t);G.tw.splice(G.tw.indexOf(t),1)}
const mozeVal=G=>!G.over&&!G.q.length&&G.w<G.N;
function pustiVal(G){if(!mozeVal(G))return 0;const bonus=G.en.length?12:0;G.oil+=bonus;G.w++;for(const t of G.tw)t.fr=false;const k=hpK(G,G.w);
 for(const g of valOf(G.i,G.w,G.endless))for(let n=0;n<g.c;n++)G.q.push({t:G.t+.4+g.t+n*F[g.k].gap,k:g.k,p:g.p<0?n%G.m.paths.length:g.p,hp:F[g.k].hp*k});
 G.q.sort((a,b)=>a.t-b.t);G.ev.push({e:'val'});return bonus}
function stvori(G,k,p,hp,d=0){const f=F[k],P=G.m.paths[p],s=at(P,d);const e={id:G.id++,k,p,d,hp,max:hp,x:s.x,y:s.y,a:s.a,off:f.boss?0:(Math.random()-.5)*.5,lit:0,bm:false,slow:0,sT:0,stun:0,t:Math.random()*9,z:0,lure:7,dive:0};G.en.push(e);return e}
function rani(G,e,d,k){if(e.hp<=0)return;const f=F[e.k];if(f.arm&&k!='top'&&k!='zrcalo'&&k!='snop'&&k!='oluja')d*=1-f.arm;if(f.ghost&&(k=='harpun'||k=='top'||k=='mreza'))d*=.25;
 e.hp-=d;if(e.hp<=0){G.oil+=f.pay;G.kills++;G.ev.push({e:'die',x:e.x,y:e.y,k:e.k,pay:f.pay})}}
function moc(G,k,x,y){if(G.cd[k]>0||G.over||!G.moci.includes(k))return false;G.cd[k]=MOCI[k].cd*(1-.13*(G.rad.bar||0));
 if(k=='raketa')G.fl.push({x,y,r:2.6,t:8});
 if(k=='bljesak')for(const e of G.en)if(e.bm){e.stun=F[e.k].boss?.9:2.4;if(F[e.k].ghost)rani(G,e,e.max*.45,'snop')}
 if(k=='oluja'){G.storm=5;for(const e of[...G.en].sort((a,b)=>b.hp-a.hp).slice(0,5)){G.ev.push({e:'strike',x:e.x,y:e.y});rani(G,e,F[e.k].boss?e.max*.07:Math.max(e.max*.4,60),'oluja')}}
 G.ev.push({e:k,x,y});return true}
const gasi=(G,x,y,r,n,s)=>G.tw.filter(t=>(t.k=='lampa'||t.k=='zrcalo')&&!(t.off>0)&&hy(t.x-x,t.y-y)<r).sort((a,b)=>hy(a.x-x,a.y-y)-hy(b.x-x,b.y-y)).slice(0,n).map(t=>{t.off=s;G.ev.push({e:'ink',x,y,tx:t.x,ty:t.y})}).length;

function korak(G,dt){if(G.over)return;G.t+=dt;const m=G.m,b=G.bm;
 {const dx=b.tx-m.sx,dy=b.ty-m.sy,d=hy(dx,dy);if(d>.4){const w=adif(Math.atan2(dy,dx),b.a),v=2.8*(1+.3*(G.rad.zup||0))*dt;b.a+=cl(w,-v,v)}b.L+=cl(cl(d+.9,2.6,G.Lmax)-b.L,-9*dt,9*dt)}
 for(const k in G.cd)G.cd[k]=Math.max(0,G.cd[k]-dt);G.storm=Math.max(0,G.storm-dt);
 if(m.th==3&&!mirno(G)&&(G.thunder-=dt)<0){G.thunder=11+Math.random()*7;G.storm=Math.max(G.storm,1.1);G.ev.push({e:'grom'})}
 for(const f of G.fl)f.t-=dt;G.fl=G.fl.filter(f=>f.t>0);
 while(G.q.length&&G.q[0].t<=G.t){const q=G.q.shift();stvori(G,q.k,q.p,q.hp)}
 const zar=(G.rad.zar||0)*3.5*Math.sqrt(hpK(G,Math.max(1,G.w)));
 for(const e of[...G.en]){const f=F[e.k];e.t+=dt;e.bm=e.dive<=0&&uSnopu(G,e.x,e.y,f.r);
  if(e.dive<=0&&(f.self||e.bm||osvijetljeno(G,e.x,e.y,f.r)))e.lit=.3;else e.lit-=dt;
  if(e.bm){if(f.ghost)rani(G,e,e.max*.2*dt,'snop');if(zar&&!f.self)rani(G,e,zar*dt,'snop')}
  let v=f.sp;if(e.sT>0){e.sT-=dt;v*=1-e.slow*(f.boss?.5:1)}else e.slow=0;
  if(e.k=='meduza'&&e.bm)v*=1.75;
  if(e.k=='kraken'){if(e.dive>0){e.dive-=dt;v*=1.7}else if(e.bm)e.z=Math.max(0,e.z-dt*.5);else if((e.z+=dt)>5.5){e.z=0;e.dive=2.6;gasi(G,e.x,e.y,4.5,2,6);G.ev.push({e:'dive',x:e.x,y:e.y})}}
  if(e.k=='kraljica'){if(e.bm)e.hp=Math.min(e.max,e.hp+e.max*.015*dt);if((e.z+=dt)>8){e.z=0;for(const o of[-.5,.5])stvori(G,'meduza',e.p,e.max*.03,Math.max(0,e.d+o))}}
  if(e.k=='klijestar'&&(e.z+=dt)>5.5){e.z=0;for(let i=0;i<4;i++)stvori(G,'girica',e.p,e.max*.012,Math.max(0,e.d+.5-i*.35))}
  if(e.k=='mrak'){if(e.bm)rani(G,e,e.max*.008*dt,'snop');else if(e.lit<=0)e.hp=Math.min(e.max,e.hp+e.max*.02*dt);if((e.z+=dt)>7){e.z=0;gasi(G,e.x,e.y,3.2,3,5);stvori(G,'utvara',e.p,e.max*.035,Math.max(0,e.d-.6))}}
  if(f.ink&&!e.bm&&(e.z+=dt)>3.5){if(gasi(G,e.x,e.y,3.2,1,6))e.z=-2}
  if(e.stun>0){e.stun-=dt;v=0}
  if(f.fly){let tx=m.sx,ty=m.sy;if(e.bm&&e.lure>0){e.lure-=dt;tx=m.sx+Math.cos(b.a)*b.L*.85;ty=m.sy+Math.sin(b.a)*b.L*.85}
   const w=Math.atan2(ty-e.y,tx-e.x),D=hy(tx-e.x,ty-e.y);e.a+=cl(adif(w,e.a),-4*dt,4*dt);const q=Math.min(v*dt,D);e.x+=Math.cos(e.a)*q;e.y+=Math.sin(e.a)*q;e.d=30-hy(m.sx-e.x,m.sy-e.y);
   if(hy(m.sx-e.x,m.sy-e.y)<.6)e.gone=1}
  else{e.d+=v*dt;const P=m.paths[e.p],s=at(P,e.d);e.a+=adif(s.a,e.a)*Math.min(1,dt*7);e.x=s.x-Math.sin(s.a)*e.off;e.y=s.y+Math.cos(s.a)*e.off;if(e.d>=P.len)e.gone=1}
  if(e.gone&&e.hp>0){const n=f.dmg||1;G.lives=Math.max(0,G.lives-n);G.ev.push({e:'leak',n,x:e.x,y:e.y})}}
 G.en=G.en.filter(e=>e.hp>0&&!e.gone);
 for(const t of G.tw){if(t.off>0){t.off-=dt;t.on=null;continue}t.cd-=dt;const q=T[t.k],R=q.range[t.l];if(t.k=='lampa'){if(t.l==2)for(const e of G.en)if(e.sT<=0&&hy(e.x-t.x,e.y-t.y)<lampR(G,t)){e.slow=Math.max(e.slow,.15);e.sT=.2}continue}
  const vidi=e=>e.dive<=0&&e.hp>0&&!(q.noFly&&F[e.k].fly)&&hy(e.x-t.x,e.y-t.y)<R+F[e.k].r*.5;
  if(t.k=='zvono'){if(t.cd>0||!G.en.some(vidi))continue;t.cd=q.cd;for(const e of G.en)if(vidi(e))rani(G,e,steta(G,t.k,t.l),'zvono');G.ev.push({e:'fire',k:t.k,x:t.x,y:t.y,r:R});continue}
  const score=e=>t.m==0?e.d-(m.paths[e.p].len):t.m==1?e.hp:-hy(e.x-t.x,e.y-t.y);
  if(t.k=='zrcalo'){t.on=null;t.sj=uSnopu(G,t.x,t.y,.3);if(!t.sj)continue;const L=G.en.filter(e=>vidi(e)&&e.k!='kraljica').sort((a,b)=>score(b)-score(a)).slice(0,t.l==2?2:1);t.on=L;
   for(const e of L){e.lit=.3;rani(G,e,steta(G,t.k,t.l)*dt,'zrcalo');t.a=Math.atan2(e.y-t.y,e.x-t.x)}continue}
  let c=null,cs=-1e9;for(const e of G.en)if(e.lit>0&&vidi(e)){const s=score(e);if(s>cs){cs=s;c=e}}
  if(!c)continue;t.a=Math.atan2(c.y-t.y,c.x-t.x);if(t.cd>0)continue;t.cd=q.cd;G.sh.push({k:t.k,l:t.l,x:t.x+Math.cos(t.a)*.35,y:t.y+Math.sin(t.a)*.35,a:t.a,e:c,tx:c.x,ty:c.y,d:steta(G,t.k,t.l)});G.ev.push({e:'fire',k:t.k,x:t.x,y:t.y})}
 for(const s of G.sh){if(s.e.hp>0&&!s.e.gone&&s.e.dive<=0){s.tx=s.e.x;s.ty=s.e.y}const v={harpun:12,top:7,mreza:7.5}[s.k]*dt,D=hy(s.tx-s.x,s.ty-s.y);s.a=Math.atan2(s.ty-s.y,s.tx-s.x);
  if(D>v){s.x+=Math.cos(s.a)*v;s.y+=Math.sin(s.a)*v;continue}s.done=1;const q=T[s.k];
  if(q.spl)for(const e of G.en){if(e.dive>0||(q.noFly&&F[e.k].fly)||hy(e.x-s.tx,e.y-s.ty)>q.spl[s.l]+F[e.k].r*.5)continue;rani(G,e,e==s.e?s.d:s.d*.75,s.k);if(q.slow){e.slow=Math.max(e.slow,q.slow[s.l]);e.sT=1.9}}
  else if(s.e.dive<=0)rani(G,s.e,s.d,s.k);G.ev.push({e:'hit',k:s.k,x:s.tx,y:s.ty,r:q.spl?q.spl[s.l]:0})}
 G.sh=G.sh.filter(s=>!s.done);G.en=G.en.filter(e=>e.hp>0);
 if(G.lives<=0){G.over='lose';return}
 if(mirno(G)&&G.w>G.done){let n=0;for(let w=G.done+1;w<=G.w;w++)n+=20+3*w; // i valovi pušteni ranije donose svoje ulje
  G.done=G.w;G.oil+=n;G.ev.push({e:'clear',n});if(G.w>=G.N)G.over='win'}}
const zvjezdice=G=>G.over!='win'?0:G.max-G.lives<=2?3:G.lives>=G.max/2?2:1;
// spremanje između valova
const spakiraj=G=>({i:G.i,dif:G.dif,endless:G.endless,rad:{...G.rad},oil:G.oil,lives:G.lives,max:G.max,w:G.w,kills:G.kills,cd:{...G.cd},tw:G.tw.map(({k,x,y,l,sp,m,fr})=>({k,x,y,l,sp,m,fr}))});
function raspakiraj(s){const G=novaIgra(s.i,s.dif,s.rad,s.endless);Object.assign(G,{oil:s.oil,lives:s.lives,max:s.max,w:s.w,done:s.w,kills:s.kills,cd:{...s.cd}});G.tw=s.tw.map(t=>({...t,cd:0,a:-1.57,off:0}));return G}
