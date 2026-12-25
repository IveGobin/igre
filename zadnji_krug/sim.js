// Simulacija utrke bez crtanja: staza, fizika, oružje, protivnici, vrste utrka.
const WW=3200,WH=2300,ROAD=62,LIM=98,SCW=48,STEP=1/60;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,angd=a=>Math.atan2(Math.sin(a),Math.cos(a));
const TRAIN={v:700,len:560,per:17,t0:7};
const ARENA={cx:1600,cy:1150,hw:860,hh:620,r:240,pil:[[1180,860,52],[2020,860,52],[1180,1440,52],[2020,1440,52],[1600,1150,84]]};
function withDirs(r,closed=true){const n=r.length;return r.map((p,i)=>{const a=closed?r[(i+n-1)%n]:r[Math.max(0,i-1)],b=closed?r[(i+1)%n]:r[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l;return{x:p[0],y:p[1],tx,ty,nx:-ty,ny:tx,k:0}})}
// Prečac: glatka krivulja od točke a do točke b glavne staze
function branch(P,a,b){const n=P.length,A=P[a%n],B=P[b%n],D=Math.hypot(A.x-B.x,A.y-B.y),d=D*.34,cx=(B.x-A.x)/D,cy=(B.y-A.y)/D,mix=(x,y)=>{const u=x*.45+cx*.55,v=y*.45+cy*.55,l=Math.hypot(u,v)||1;return[u/l*d,v/l*d]},ca=mix(A.tx,A.ty),cb=mix(B.tx,B.ty),q=[[A.x,A.y],[A.x+ca[0],A.y+ca[1]],[B.x-cb[0],B.y-cb[1]],[B.x,B.y]],m=Math.max(8,Math.round(D/18)),r=[];
 for(let i=0;i<=m;i++){const t=i/m,u=1-t,c=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];r.push([0,1].map(k=>c[0]*q[0][k]+c[1]*q[1][k]+c[2]*q[2][k]+c[3]*q[3][k]))}
 let L=0,s=[0];for(let i=1;i<r.length;i++)s.push(L+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));const w=Math.round(L/16),o=[];for(let i=0,j=0;i<=w;i++){const z=L*i/w;while(j<r.length-2&&s[j+1]<z)j++;const t=(z-s[j])/(s[j+1]-s[j]||1);o.push([0,1].map(k=>r[j][k]+(r[j+1][k]-r[j][k])*t))}return{a,b,pts:withDirs(o,false),L}}
function buildArena(){const A=ARENA,r=[];for(let i=0;i<180;i++){const a=i/180*Math.PI*2;r.push([A.cx+Math.cos(a)*A.hw*.66,A.cy+Math.sin(a)*A.hh*.66])}const pts=withDirs(r);return{def:{n:'Jama',th:'arena'},th:THEMES.arena,pts,n:180,L:180*20,ds:20,open:true,sc:null,jumps:[],pud:[],cross:[]}}
function buildTrack(def){
 if(def.open)return buildArena();
 const P=def.p,m=P.length;let raw=[];
 for(let i=0;i<m;i++){const a=P[(i+m-1)%m],b=P[i],c=P[(i+1)%m],d=P[(i+2)%m];
  for(let j=0;j<40;j++){const t=j/40,u=t*t,v=u*t;raw.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*v)))}}
 const resample=(r,n)=>{let L=0,s=[0];for(let i=1;i<=r.length;i++){const a=r[i-1],b=r[i%r.length];L+=Math.hypot(a[0]-b[0],a[1]-b[1]);s.push(L)}
  n=n||Math.round(L/20);const o=[];let j=0;for(let i=0;i<n;i++){const q=i*L/n;while(s[j+1]<q)j++;const t=(q-s[j])/(s[j+1]-s[j]||1),a=r[j],b=r[(j+1)%r.length];o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}return[o,L]};
 let[q]=resample(raw);
 for(let k=0;k<45;k++)q=q.map((p,i)=>{const a=q[(i+q.length-1)%q.length],b=q[(i+1)%q.length];return[(a[0]+b[0]+2*p[0])/4,(a[1]+b[1]+2*p[1])/4]});
 const[r,L]=resample(q),n=r.length,pts=withDirs(r);
 pts.forEach((p,i)=>{const a=pts[(i+n-3)%n],b=pts[(i+3)%n];p.k=angd(Math.atan2(b.ty,b.tx)-Math.atan2(a.ty,a.tx))/(6*L/n)});
 // start na najravnijem dijelu
 let best=0,bv=1e9;for(let i=0;i<n;i++){let s=0;for(let j=-22;j<14;j++)s+=Math.abs(pts[(i+j+n)%n].k);if(s<bv){bv=s;best=i}}
 const rot=pts.slice(best).concat(pts.slice(0,best));
 const t={def,th:THEMES[def.th],pts:rot,n,L,ds:L/n,sc:def.sc?branch(rot,def.sc[0],def.sc[1]):null,jumps:[],pud:[],cross:[]};
 const nearSc=i=>t.sc&&((i>t.sc.a-14&&i<t.sc.a+18)||(i>t.sc.b-16&&i<t.sc.b+10));
 if(def.rail)for(let i=0;i<n;i++){const a=rot[i],b=rot[(i+1)%n];if((a.x-def.rail)*(b.x-def.rail)<=0&&a.x!==b.x)t.cross.push({i,y:a.y})}
 const taken=i=>nearSc(i)||t.cross.some(c=>Math.abs(c.i-i)<16)||t.jumps.some(c=>Math.abs(c.i-i)<60)||i<16||i>n-34;
 for(let k=0;k<(def.jumps||0);k++){let bi=-1,b2=1e9;for(let i=16;i<n-34;i++){if(taken(i))continue;let s=0;for(let j=-6;j<20;j++)s+=Math.abs(rot[(i+j+n)%n].k);if(s<b2){b2=s;bi=i}}if(bi>=0)t.jumps.push({i:bi,off:k%2?-28:28,hw:27})}
 for(let k=0;k<(def.pud||0);k++){const i=Math.floor((k+.35)*n/def.pud)%n;if(taken(i))continue;const p=rot[i],o=[-30,26,0][k%3];t.pud.push({x:p.x+p.nx*o,y:p.y+p.ny*o,r:24+k%3*5,i,off:o})}
 return t;
}
class Race{
 constructor(o){
  this.tr=o.track;this.type=o.type||'utrka';this.laps=this.type==='elim'||this.type==='duh'?999:o.laps;this.tier=o.tier||0;this.dmg=o.dmg||1;this.ease=o.ease||0;this.t=-3.2;this.ev=[];this.bul=[];this.mines=[];this.oil=[];this.rock=[];this.over=false;this.endT=0;this.fin=[];this.dead=[];this.round=0;this.limit=o.limit||110;this.cop=o.cop;this.tick=0;this.rec=[];
  const T=this.tr,n=T.n;this.cars=[];
  o.entrants.forEach((e,i)=>{const slot=o.entrants.length-1-i;if(T.open){const j=Math.floor(i*n/o.entrants.length)+8;this.add(e,j%n,0);const c=this.cars[i];c.a=Math.atan2(ARENA.cy-c.y,ARENA.cx-c.x)}
   else this.add(e,this.type==='bijeg'?(e.player?n-6:n-20-i*4):n-5-slot*4,slot%2?28:-28)});
  this.player=this.cars.find(c=>c.player)||null;if(this.player&&o.help){this.player.turn*=o.help;this.player.grip*=o.help}this.inp={};
  this.items=[];const kinds=T.open?['ammo','fix','turbo','ammo','cash','fix','ammo','cash','turbo','ammo']:['cash','ammo','turbo','fix','cash','ammo','cash','turbo'];
  if(this.type!=='duh')kinds.forEach((k,j)=>{const i=Math.floor((j+.6)*n/kinds.length)%n,p=T.pts[i],s=T.open?(j%2?-190:70):(j*37%3-1)*32;this.items.push({k,x:p.x+p.nx*s,y:p.y+p.ny*s,s,i,t:0})});
 }
 add(e,idx,off){const c=CARS[e.car],u=e.up||{e:0,t:0,a:0},n=this.tr.n;idx=(idx+n)%n;const p=this.tr.pts[idx],max=c.hp*(1+.12*u.a),i=this.cars.length,tr=e.tr||'';
  const q={e,id:i,name:e.name,col:e.color,type:e.car,look:e.look,player:!!e.player,cop:!!e.cop,tr,x:p.x+p.nx*off,y:p.y+p.ny*off,a:Math.atan2(p.ty,p.tx),vx:0,vy:0,vf:0,vl:0,
    top:c.top*(1+.035*u.e)*(e.topx||1),acc:c.acc*(1+.07*u.e),turn:c.turn*(1+.05*u.t),grip:5.6*(1+.08*u.t),max,hp:max*(e.hp??1),
    turbo:100,ammo:100,mines:(e.mines||0)+(tr==='mine'&&this.tier?2:0),spikes:!!e.spikes,nitro:!!e.nitro,skill:e.skill||1,aggr:tr==='cist'?0:(e.aggr??.5)*(tr==='puca'?1.5:1)*(e.nem?1.4:1),corner:(e.corner||1)*(tr==='cist'?1.03:1),nem:!!e.nem,
    sp:(e.sp||[]).map(k=>({k,n:e.spn??WEAPONS[k].n})),spcd:e.player?0:4,shield:0,smoke:0,slip:0,air:0,airT:1,blind:0,
    i:idx,off,prog:idx-n,lap:0,cd:0,mcd:2+i,lane:off,laneT:0,stuck:0,rev:0,steer:0,kills:0,cash:0,shots:0,taken:0,hit:0,best:0,lapT:0,done:false,on:0,kinv:0,br:0,bj:0,plan:0,tgt:null,scN:0,airN:0,trN:0,spUsed:0};
  this.cars.push(q);return q}
 emit(t,x,y,o){if(this.ev.length<200)this.ev.push({t,x,y,...o})}
 setI(c,i){const n=this.tr.n;i=(Math.round(i)%n+n)%n;let d=i-c.i;if(d>n/2)d-=n;if(d<-n/2)d+=n;c.prog+=d;c.i=i}
 nearSc(x,y){const Q=this.tr.sc.pts;let b=0,bd=1e9;for(let j=0;j<Q.length;j++){const d=(Q[j].x-x)**2+(Q[j].y-y)**2;if(d<bd){bd=d;b=j}}const p=Q[b];return{j:b,p,off:(x-p.x)*p.nx+(y-p.y)*p.ny,al:(x-p.x)*p.tx+(y-p.y)*p.ty}}
 locate(c){const T=this.tr,P=T.pts,n=T.n;
  if(c.br){const s=T.sc,q=this.nearSc(c.x,c.y);c.bj=q.j;c.boff=q.off;this.setI(c,s.a+(s.b-s.a)*q.j/(s.pts.length-1));
   const end=q.j>s.pts.length/2?s.b:s.a;for(let j=-14;j<=14;j++){const k=(end+j+n)%n,p=P[k],o=(c.x-p.x)*p.nx+(c.y-p.y)*p.ny,al=(c.x-p.x)*p.tx+(c.y-p.y)*p.ty;if(Math.abs(o)<LIM-14&&Math.abs(al)<T.ds*.7){c.br=0;if(end===s.b&&c.scIn===s.a)c.scN++;this.setI(c,k);c.off=o;return p}}
   c.off=0;return q.p}
  let b=0,bd=1e9;for(let j=-7;j<=9;j++){const p=P[(c.i+j+n)%n],d=(p.x-c.x)**2+(p.y-c.y)**2;if(d<bd){bd=d;b=j}}
  c.i=(c.i+b+n)%n;if(!T.open)c.prog+=b;const p=P[c.i];c.off=(c.x-p.x)*p.nx+(c.y-p.y)*p.ny;return p}
 hurt(c,d,by,why){if(c.hp<=0||c.done)return;if(c.shield>0&&d>.2){this.emit('ting',c.x,c.y,{});return}d*=c.player?this.dmg:1;c.hp-=d;c.taken+=d;if(by)c.hit=1;
  if(c.hp<=0){c.hp=0;this.dead.push(c);c.killer=by&&by!==c?by.e.id:null;this.emit('boom',c.x,c.y,{big:1,car:c.id});if(by&&by!==c){by.kills++;(by.killed=by.killed||[]).push(c.e.id)}this.emit('kill',c.x,c.y,{who:c.id,by:by?by.id:-1,why})}}
 // Posebno oružje: raketa, ulje, dim, štit
 use(c,s){const w=c.sp[s];if(!w||w.n<=0||c.spcd>0||c.hp<=0||this.t<0)return;w.n--;c.spUsed++;c.spcd=c.player?.45:4.5;const co=Math.cos(c.a),si=Math.sin(c.a);
  if(w.k==='rak'){let tg=null,bd=650;for(const q of this.cars)if(q!==c&&q.hp>0&&!q.done&&!(c.cop&&q.cop)){const d=Math.hypot(q.x-c.x,q.y-c.y),e=Math.abs(angd(Math.atan2(q.y-c.y,q.x-c.x)-c.a));if(e<.55&&d<bd){bd=d;tg=q}}this.rock.push({x:c.x+co*30,y:c.y+si*30,a:c.a,v:Math.max(420,c.vf+190),o:c,l:1.7,tg,i:c.i,br:c.br});this.emit('rocket',c.x,c.y,{car:c.id})}
  if(w.k==='ulje'){this.oil.push({x:c.x-co*38,y:c.y-si*38,l:16,o:c,g:.7,i:c.i,off:c.off,seed:Math.random()});this.emit('drop',c.x,c.y,{car:c.id})}
  if(w.k==='dim'){c.smoke=3.4;this.emit('hiss',c.x,c.y,{car:c.id})}
  if(w.k==='stit'){c.shield=4;this.emit('shield',c.x,c.y,{car:c.id})}}
 vmax(c,k,g){const R=1/(Math.abs(k)+1e-5),q=.82*c.turn*g*R;return q/(1+q*.35/600)}
 train(){const t=this.t-TRAIN.t0;if(!this.tr.cross.length||t<0)return null;return(t%TRAIN.per)*TRAIN.v-150}
 crossAt(cr,ph){const a=(cr.y+110)/TRAIN.v,b=(cr.y+190+TRAIN.len)/TRAIN.v;return{a,b,on:ph>=a&&ph<=b}}
 // Kada protivnik koristi posebno oružje
 aiSpecial(c){if(!c.sp.length||c.spcd>0||this.t<4)return;const w=c.sp[0];if(w.n<=0)return;const R=Math.random();c.hit*=.985;
  for(const q of this.cars)if(q!==c&&q.hp>0&&!q.done&&!(c.cop&&q.cop)){const dx=q.x-c.x,dy=q.y-c.y,d=Math.hypot(dx,dy),e=Math.abs(angd(Math.atan2(dy,dx)-c.a));
   if(w.k==='rak'&&d>130&&d<430&&e<.22&&R<.012*(.4+c.aggr))return this.use(c,0);
   if(w.k==='ulje'&&d<230&&e>2.6&&R<.02)return this.use(c,0);if(w.k==='dim'&&d<260&&e>2.4&&c.hit>.4&&R<.05)return this.use(c,0)}
  if(w.k==='stit'&&c.hit>.4&&c.hp<c.max*.65&&R<.04)this.use(c,0)}
 shoot(c,o){for(const q of this.cars)if(q!==c&&q.hp>0&&!q.done&&!(c.cop&&q.cop)){const dx=q.x-c.x,dy=q.y-c.y,d=Math.hypot(dx,dy);if(d<330&&this.t>2.5){const e=Math.abs(angd(Math.atan2(dy,dx)-c.a));
   if(q.smoke>0&&e<.6){c.blind=.4;continue}if(c.blind<=0&&e<.05+12/d&&Math.sin(this.t*2.1+c.id*2)>.75-c.aggr*1.3&&c.aggr>.02)o.fire=1;
   if(e>2.7&&d<(c.tr==='mine'?300:220)&&c.mines>0&&c.mcd<=0)o.mine=1}}}
 aiArena(c){const o={thr:1,brk:0,steer:0,fire:0,turbo:0,mine:0};if(c.rev>0){c.rev-=STEP;o.thr=0;o.brk=1;o.steer=c.revS||1;return o}
  c.laneT-=STEP;if(c.laneT<=0||!c.tgt||c.tgt.hp<=0){c.laneT=.6+Math.random()*.6;let b=null,bd=1e9;for(const q of this.cars)if(q!==c&&q.hp>0){let d=Math.hypot(q.x-c.x,q.y-c.y)*(1+((c.id*7+q.id*3)%5)*.12);if(q.player)d*=c.nem?.5:1+.35*this.ease;if(d<bd){bd=d;b=q}}c.tgt=b;c.goal=null;
   const want=c.hp<c.max*.45?'fix':c.ammo<15?'ammo':0;if(want){let bd=1e9;for(const it of this.items)if(it.k===want&&it.t<=0){const d=Math.hypot(it.x-c.x,it.y-c.y);if(d<bd){bd=d;c.goal=it}}}}
  const q=c.goal||c.tgt;if(!q)return o;const lead=c.goal?0:.28;let ax=q.x+(q.vx||0)*lead-c.x,ay=q.y+(q.vy||0)*lead-c.y;const d=Math.hypot(ax,ay)||1;ax/=d;ay/=d;
  for(const[px,py,r]of ARENA.pil){const dx=px-c.x,dy=py-c.y,al=dx*ax+dy*ay;if(al>0&&al<Math.min(d,300)){const la=dx*-ay+dy*ax;if(Math.abs(la)<r+42){const s=la>0?-1:1,k=1.1*(1-al/340);ax+=-ay*s*k;ay+=ax*s*k}}}
  const w=this.sdf(c.x+c.vx*.45,c.y+c.vy*.45);if(w.d>-60){ax-=w.nx*(1+(w.d+60)/70);ay-=w.ny*(1+(w.d+60)/70)}
  const da=angd(Math.atan2(ay,ax)-c.a);o.steer=clamp(da*3,-1,1);const v=c.top*.72*c.skill*(Math.abs(da)>1?.45:Math.abs(da)>.5?.7:1);if(c.vf>v){o.thr=0;if(c.vf>v+60)o.brk=1}
  if(this.t>0){if(Math.abs(c.vf)<28){c.stuck+=STEP;if(c.stuck>.8){c.stuck=0;c.rev=.7;c.revS=da>0?-1:1}}else c.stuck=0;this.shoot(c,o);if(o.fire&&Math.random()<.35*this.ease)o.fire=0;this.aiSpecial(c)}return o}
 ai(c){
  if(this.tr.open)return this.aiArena(c);
  const T=this.tr,P=T.pts,n=T.n,o={thr:1,brk:0,steer:0,fire:0,turbo:0,mine:0},pl=this.player&&this.player.hp>0&&!this.player.done&&this.player!==c?this.player:null;
  if(c.rev>0){c.rev-=STEP;o.thr=0;o.brk=1;const p=c.br?T.sc.pts[c.bj]:P[c.i];o.steer=-Math.sign(angd(Math.atan2(p.ty,p.tx)-c.a));return o}
  let v=1e9;const g=Math.min(1,T.th.grip+.06),pd=pl?(c.prog-pl.prog)*T.ds:0;
  for(let j=1;j<26;j++){const m=this.vmax(c,P[(c.i+j)%n].k,g);v=Math.min(v,Math.sqrt(m*m+2*300*g*j*T.ds))}
  if(c.br)v=c.top*.74;v*=(.9+.13*c.skill)*c.corner;let cap=c.top*c.skill;
  if(c.cop&&pl){cap=c.top*clamp(1-pd/1600,pd>40?.7:.94,1.16);v*=1+clamp(-pd/2600,0,.12)}
  // blago izjednačavanje prema igraču
  else if(pl)cap*=1-clamp(pd/(9000-4000*this.ease),-.07*(1-this.ease),.09+.06*this.ease);
  const lastLap=c.lap>=this.laps-1;if(c.tr==='vreba'&&pl)cap*=lastLap?1.05:pd>-60?.955:1;if(c.tr==='lud')cap*=1+.05*Math.sin(this.t*.7+c.id);if(c.blind>0)cap*=.82;
  // vlak: stani prije prijelaza ako bi ga dočekao
  c.wait=0;if(T.cross.length){const ph=((this.t-TRAIN.t0)%TRAIN.per+TRAIN.per)%TRAIN.per;for(const cr of T.cross){const d=((cr.i-c.i+n)%n)*T.ds;if(d<460&&d>45){const w=this.crossAt(cr,0),at=ph+d/Math.max(c.vf,130);if(this.t>TRAIN.t0-3&&(at>w.a-.5&&at<w.b+.25||at-TRAIN.per>w.a-.5&&at-TRAIN.per<w.b+.25||ph>w.a-.4&&ph<w.b&&d<150)){v=Math.min(v,Math.sqrt(2*300*Math.max(0,d-85)));c.wait=1}}}}
  // odluka o prečacu
  if(T.sc&&!c.br){const d=(T.sc.a-c.i+n)%n;if(d<9&&d>5&&!c.dec){c.dec=1;c.plan=Math.random()<({cist:.55,lud:.7}[c.tr]??.18)*c.skill?1:0}if(d>30&&d<n-T.sc.pts.length)c.dec=c.plan=0}
  // izbor linije: unutarnja strana zavoja, izbjegavanje, plijen
  c.laneT-=STEP;if(c.laneT<=0){c.laneT=.25;let k=0;for(let j=4;j<18;j++)k+=P[(c.i+j)%n].k;let L=clamp(k*900,-34,34)+((c.id*29)%23-11);if(c.tr==='lud')L+=Math.sin(this.t*1.3+c.id)*26;
   for(const it of this.items)if(it.t<=0){const d=(it.i-c.i+n)%n;if(d>2&&d<20&&(it.k!=='fix'||c.hp<c.max*.8))L=it.s}
   const ram=c.tr==='gura'||c.cop||c.nem;
   for(const q of this.cars)if(q!==c&&!q.gone){const d=(q.prog-c.prog)*T.ds,want=ram&&q.hp>0&&(c.cop?q.player:c.nem?q.player:true);if(want&&Math.abs(d)<(c.cop?240:120)&&this.t>3){L=q.off;continue}
    if(d>10&&d<130&&q.vf<c.vf+15&&Math.abs(q.off-L)<30)L=q.off>0?q.off-42:q.off+42}
   for(const m of[...this.mines,...this.oil]){const d=((m.i-c.i+n)%n)*T.ds;if(d<230&&Math.abs(m.off-L)<34&&(m.seed*c.skill>.28))L=m.off>0?m.off-46:m.off+46}
   c.lane=clamp(L,-52,52)}
  const la=Math.round(clamp(4+c.vf/62,4,11));let tx,ty;
  if(T.sc&&(c.br||c.plan)){const Q=T.sc.pts,q=c.br?{j:c.bj}:this.nearSc(c.x,c.y),j=q.j+Math.min(la,8);if(j<Q.length&&(c.br||(T.sc.a-c.i+n)%n<4||((c.i-T.sc.a+n)%n)<Q.length)){tx=Q[j].x;ty=Q[j].y;if(!c.br&&((c.i-T.sc.a+n)%n)<n/2)v=Math.min(v,c.top*.8)}else if(c.br){const p=P[(T.sc.b+j-Q.length+1)%n];tx=p.x;ty=p.y}}
  if(tx===undefined){const p=P[(c.i+la)%n];tx=p.x+p.nx*c.lane;ty=p.y+p.ny*c.lane}
  const da=angd(Math.atan2(ty-c.y,tx-c.x)-c.a);
  o.steer=clamp(da*3.6,-1,1);if(c.vf>Math.min(v,cap)){o.thr=0;if(c.vf>v+25)o.brk=1}
  if(this.t>0){
   if(c.vf<30&&!c.wait){c.stuck+=STEP;if(c.stuck>1.1){c.stuck=0;c.rev=.8;if(!c.br)c.plan=0}}else c.stuck=0;
   const tb=c.tr==='lud'?8:c.tr==='vreba'&&!lastLap?101:25;if(c.turbo>tb&&!c.br&&!c.wait&&v>c.top*1.25&&Math.abs(da)<.15&&c.hp>c.max*.3&&(c.tr==='lud'||c.prog%90<34)&&(!c.cop||pd<-120))o.turbo=1;
   this.shoot(c,o);this.aiSpecial(c)}
  return o}
 step(){
  const T=this.tr;this.t+=STEP;this.tick++;const go=this.t>=0,ph=this.train();
  for(const c of this.cars){
   if(c.gone)continue;
   if(c.hp<=0){c.vx*=.95;c.vy*=.95;c.x+=c.vx*STEP;c.y+=c.vy*STEP;c.air=0;this.wall(c);continue}
   const auto=!c.player||c.done,o=auto?this.ai(c):this.inp;
   if(c.done){o.fire=o.mine=o.turbo=0;if(c.vf>220)o.thr=0}
   if(c.player&&!c.done){if(o.s1)this.use(c,0);if(o.s2)this.use(c,1)}
   for(const k of['cd','mcd','kinv','spcd','shield','smoke','slip','blind'])c[k]-=STEP;
   this.locate(c);const fly=c.air>0;if(fly){c.air-=STEP;if(c.air<=0)this.emit('land',c.x,c.y,{car:c.id})}
   const offr=!T.open&&!c.br&&Math.abs(c.off)>ROAD+4,co=Math.cos(c.a),si=Math.sin(c.a);
   let vf=c.vx*co+c.vy*si,vl=-c.vx*si+c.vy*co;
   c.on=go&&o.turbo&&c.turbo>0&&o.thr!==0?1:0;
   if(c.on){c.turbo=Math.max(0,c.turbo-30*STEP);if(c.nitro)this.hurt(c,2.6*STEP,null)}
   const boost=c.on?(c.nitro?1.5:1.27):1,top=c.top*(offr?.52:c.br?.77:1)*boost*(c.hp<c.max*.25?.93:1);
   if(go&&!fly){if(o.thr)vf+=vf<top?c.acc*(c.on?1.7:1)*(1-(Math.max(vf,0)/top)**2*.92)*STEP*(vf<0?2.5:1):0;
    if(vf>top)vf-=(vf-top)*(offr?2.6:1.3)*STEP;
    if(o.brk)vf-=(vf>0?620*Math.min(1,T.th.grip+.1):(vf>-110?230:0))*STEP;
    else if(!o.thr)vf-=vf*.75*STEP}
   const tgt=clamp(o.steer||0,-1,1);c.steer+=clamp(tgt-c.steer,-9*STEP,9*STEP);
   const slip=c.slip>0?.32:1,g=T.th.grip*(offr?.8:1),yaw=fly?0:c.steer*c.turn*(c.slip>0?.8:1)*Math.min(1,.55+.45*g)*clamp(vf/130,-1,1)*(1-.35*clamp(vf/600,0,1));
   c.a+=yaw*STEP;if(!fly)vl*=Math.exp(-c.grip*g*g*slip*STEP);
   // rotacija pravca vozila dio brzine pretvara u proklizavanje
   const dy=yaw*STEP,cc=Math.cos(dy),ss=Math.sin(dy),nf=vf*cc+vl*ss,nl=-vf*ss+vl*cc;vf=nf;vl=nl;
   const c2=Math.cos(c.a),s2=Math.sin(c.a);c.vx=c2*vf-s2*vl;c.vy=s2*vf+c2*vl;c.vf=vf;c.vl=vl;c.offr=offr||!!c.br;c.brk=o.brk&&vf>20;
   c.x+=c.vx*STEP;c.y+=c.vy*STEP;this.wall(c);
   if(go&&o.fire&&c.cd<=0&&c.ammo>0&&this.type!=='duh'){c.cd=.085;c.ammo=Math.max(0,c.ammo-(c.player?.9:.8));c.shots++;const s=c.shots%2?6:-6,a=c.a+(Math.random()-.5)*.03;
    this.bul.push({x:c.x+c2*26-s2*s,y:c.y+s2*26+c2*s,vx:Math.cos(a)*1150+c.vx*.5,vy:Math.sin(a)*1150+c.vy*.5,o:c,l:.42});this.emit('shot',c.x+c2*26-s2*s,c.y+s2*26+c2*s,{a:c.a,car:c.id})}
   if(go&&o.mine&&c.mines>0&&c.mcd<=0){c.mines--;c.mcd=c.player?.45:3.5;const x=c.x-c2*30,y=c.y-s2*30;this.mines.push({x,y,o:c,t:.5,i:c.i,off:c.off,seed:Math.random()});this.emit('drop',x,y,{car:c.id})}
   // skokovi, lokve, vlak
   if(!fly&&!c.br)for(const j of T.jumps)if(c.i===j.i&&Math.abs(c.off-j.off)<j.hw&&vf>220){c.airT=c.air=clamp(vf/560,.4,.85);c.airN++;c.turbo=Math.min(100,c.turbo+8);this.emit('jump',c.x,c.y,{car:c.id})}
   if(!fly&&vf>150)for(const p of T.pud)if((p.x-c.x)**2+(p.y-c.y)**2<p.r*p.r){if(c.slip<=0)this.emit('splash',c.x,c.y,{car:c.id});c.slip=Math.max(c.slip,.32)}
   if(ph!==null&&Math.abs(c.x-T.def.rail)<40&&c.y<ph+18&&c.y>ph-TRAIN.len-18){const s=Math.sign(c.x-T.def.rail)||1;c.x=T.def.rail+s*41;if(c.kinv<=0){c.kinv=.6;c.trN++;this.hurt(c,44,null,'vlak');c.vx=s*260;c.vy=c.vy*.3+120;c.a+=s*.7;this.emit('crash',c.x,c.y,{f:1.3,car:c.id})}}
   if(T.open){if(!c.done)c.lapT+=STEP;continue}
   const lap=Math.floor(c.prog/T.n);if(go&&!c.done)c.lapT+=STEP;
   if(this.type==='duh'){if(!c.fly&&c.prog>=0){c.fly=1;c.lapT=0;this.rec=[]}if(c.fly&&this.tick%3===0)this.rec.push(Math.round(c.x),Math.round(c.y),Math.round(angd(c.a)*100))}
   if(lap>c.lap&&!c.done){const lt=c.lapT;if(!c.best||lt<c.best)c.best=lt;c.lapT=0;c.lap=lap;this.emit('lap',c.x,c.y,{car:c.id,lap});
    if(this.type==='duh'){c.turbo=100;const g=this.rec;this.rec=[];this.onLap&&this.onLap(lt,g)}
    if(this.type==='elim'&&lap>this.round){this.round=lap;const al=this.cars.filter(q=>q.hp>0);if(al.length>1){const l=al.reduce((a,b)=>b.prog<a.prog?b:a);l.keep=l.hp;l.hp=0;l.elim=l.gone=true;this.dead.push(l);this.emit('elim',l.x,l.y,{who:l.id})}}
    if(this.type==='bijeg'&&c.player&&lap<this.laps&&this.cop)this.spawnCop();
    if(lap>=this.laps&&(this.type!=='bijeg'||c.player)){c.done=true;c.ft=this.t;this.fin.push(c)}}
   for(const it of this.items)if(it.t<=0&&(it.x-c.x)**2+(it.y-c.y)**2<900&&!c.done&&!c.cop)this.take(c,it);
  }
  if(T.open)for(const c of this.cars)if(c.hp>0)for(const it of this.items)if(it.t<=0&&(it.x-c.x)**2+(it.y-c.y)**2<900&&!c.done)this.take(c,it);
  for(const it of this.items)it.t-=STEP;
  this.collide();this.shots();
  const pl=this.player;
  if(!this.over&&this.type!=='duh'){const alive=this.cars.filter(c=>c.hp>0);
   if(pl){if(this.type!=='bijeg'&&alive.length===1&&alive[0]===pl&&!pl.done&&this.cars.length>1){pl.done=true;pl.ft=this.t;this.fin.push(pl);pl.last=true}
    if(T.open&&this.t>this.limit&&!pl.done&&pl.hp>0){this.timeUp=true;this.final=this.order();pl.done=true}
    if(pl.done||pl.hp<=0){this.endT+=STEP;if(this.endT>2.6)this.over=true}}
   else if(alive.every(c=>c.done)||this.t>400)this.over=true}
 }
 spawnCop(){const p=this.player,c=this.add({...this.cop,name:'Patrola '+this.cars.length,id:200+this.cars.length},p.i-13,p.off>0?-30:30);c.prog=p.prog-13;c.lap=Math.floor(c.prog/this.tr.n);c.vx=Math.cos(c.a)*p.vf*.9;c.vy=Math.sin(c.a)*p.vf*.9;this.emit('cop',c.x,c.y,{})}
 take(c,it){it.t=this.tr.open?14:11;if(it.k==='cash')c.cash++;if(it.k==='ammo')c.ammo=Math.min(100,c.ammo+45);if(it.k==='turbo')c.turbo=Math.min(100,c.turbo+45);if(it.k==='fix')c.hp=Math.min(c.max,c.hp+c.max*.25);this.emit('pick',it.x,it.y,{k:it.k,car:c.id})}
 blast(x,y,R,D,o,why){this.emit('boom',x,y,{});for(const q of this.cars){if(q.gone||q.air>0)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<R&&q.hp>0){const sh=q.shield>0;this.hurt(q,D*(1-d/(R*1.47)),o,why);if(sh)continue;const k=170*(1-d/(R*1.2))/(d||1);q.vx=q.vx*.45+(q.x-x)*k;q.vy=q.vy*.45+(q.y-y)*k;q.a+=(Math.random()-.5)*1.1}}}
 shots(){const T=this.tr;
  this.bul=this.bul.filter(b=>{b.l-=STEP;const x0=b.x,y0=b.y;b.x+=b.vx*STEP;b.y+=b.vy*STEP;
   if(T.open&&this.sdf(b.x,b.y).d>0){this.emit('hit',b.x,b.y,{});return false}
   for(const c of this.cars)if(c!==b.o&&!c.gone&&c.air<=0){const mx=(x0+b.x)/2-c.x,my=(y0+b.y)/2-c.y;if(mx*mx+my*my<19*19){if(!c.done&&!(b.o.cop&&c.cop))this.hurt(c,1.55,b.o,'metak');this.emit('hit',b.x,b.y,{car:c.id});return false}}
   return b.l>0});
  this.mines=this.mines.filter(m=>{m.t-=STEP;if(m.t>0)return true;for(const c of this.cars)if(c.hp>0&&!c.done&&c.air<=0&&(c.x-m.x)**2+(c.y-m.y)**2<24*24){this.blast(m.x,m.y,75,34,m.o,'mina');return false}return true});
  this.oil=this.oil.filter(m=>{m.l-=STEP;m.g-=STEP;for(const c of this.cars)if(c.hp>0&&c.air<=0&&(c!==m.o||m.g<=0)&&(c.x-m.x)**2+(c.y-m.y)**2<30*30&&c.vf>60&&!(c.slip>.5)){c.slip=1.05;c.a+=(Math.random()<.5?-1:1)*(.22+Math.random()*.2);this.emit('splash',c.x,c.y,{car:c.id,oil:1})}return m.l>0});
  this.rock=this.rock.filter(r=>{r.l-=STEP;if(r.tg&&r.tg.hp>0&&r.tg.smoke<=0)r.a+=clamp(angd(Math.atan2(r.tg.y-r.y,r.tg.x-r.x)-r.a),-2.7*STEP,2.7*STEP);r.x+=Math.cos(r.a)*r.v*STEP;r.y+=Math.sin(r.a)*r.v*STEP;r.v+=160*STEP;let end=r.l<=0;
   if(T.open)end=end||this.sdf(r.x,r.y).d>0;else{let bd=1e9,b=0;for(let j=-6;j<=9;j++){const p=T.pts[(r.i+j+T.n)%T.n],d=(p.x-r.x)**2+(p.y-r.y)**2;if(d<bd){bd=d;b=j}}r.i=(r.i+b+T.n)%T.n;if(bd>(LIM+4)**2&&!(T.sc&&Math.abs(this.nearSc(r.x,r.y).off)<SCW))end=true}
   for(const c of this.cars)if(c!==r.o&&!c.gone&&c.hp>0&&c.air<=0&&(c.x-r.x)**2+(c.y-r.y)**2<24*24)end=true;
   if(end)this.blast(r.x,r.y,62,33,r.o,'raketa');return!end})}
 // udaljenost od ruba arene (pozitivno: u zidu) i smjer prema zidu
 sdf(x,y){const A=ARENA,qx=Math.abs(x-A.cx)-(A.hw-A.r),qy=Math.abs(y-A.cy)-(A.hh-A.r),sx=Math.sign(x-A.cx)||1,sy=Math.sign(y-A.cy)||1;let d,nx,ny;if(qx>0&&qy>0){const l=Math.hypot(qx,qy)||1;d=l-A.r;nx=qx/l*sx;ny=qy/l*sy}else if(qx>qy){d=qx-A.r;nx=sx;ny=0}else{d=qy-A.r;nx=0;ny=sy}
  for(const[px,py,r]of A.pil){const l=Math.hypot(x-px,y-py)||1,e=r-l;if(e>d){d=e;nx=(px-x)/l;ny=(py-y)/l}}return{d,nx,ny}}
 wall(c){const T=this.tr;
  if(T.open){const w=this.sdf(c.x,c.y);if(w.d>-13)this.bounce(c,w.nx,w.ny,w.d+13);return}
  const p=this.locate(c);
  if(c.br){if(Math.abs(c.boff)>SCW-11){const s=Math.sign(c.boff);this.bounce(c,p.nx*s,p.ny*s,Math.abs(c.boff)-SCW+11)}return}
  const m=LIM-12;if(Math.abs(c.off)>m){if(T.sc){const q=this.nearSc(c.x,c.y);if(Math.abs(q.off)<SCW+12&&Math.abs(q.al)<18){c.br=1;c.bj=q.j;c.boff=q.off;c.scIn=q.j<T.sc.pts.length/2?T.sc.a:T.sc.b;return}}
   const s=Math.sign(c.off);this.bounce(c,p.nx*s,p.ny*s,Math.abs(c.off)-m)}}
 bounce(c,nx,ny,ov){c.x-=nx*ov;c.y-=ny*ov;const vn=c.vx*nx+c.vy*ny;
  if(vn>0){c.vx-=nx*vn*1.3;c.vy-=ny*vn*1.3;c.vx*=.985;c.vy*=.985;
   if(vn>95&&c.kinv<=0){c.kinv=.25;if(c.hp>0)this.hurt(c,(vn-70)*.028,null,'zid');this.emit('crash',c.x+nx*12,c.y+ny*12,{f:vn/300,car:c.id})}else if(vn>25)this.emit('spark',c.x+nx*12,c.y+ny*12,{})}}
 collide(){const C=this.cars;for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i],b=C[j];if(a.gone||b.gone||a.air>0||b.air>0||(a.x-b.x)**2+(a.y-b.y)**2>3000)continue;
  let bd=1e9,nx=0,ny=0,sa=0,sb=0;for(const u of[-12,12])for(const v of[-12,12]){const dx=b.x+Math.cos(b.a)*v-a.x-Math.cos(a.a)*u,dy=b.y+Math.sin(b.a)*v-a.y-Math.sin(a.a)*u,d=Math.hypot(dx,dy);if(d<bd){bd=d;nx=dx/(d||1);ny=dy/(d||1);sa=u;sb=v}}
  if(bd<23){const ov=(23-bd)/2,wa=a.hp>0?1:.5,wb=b.hp>0?1:.5;a.x-=nx*ov*wa;a.y-=ny*ov*wa;b.x+=nx*ov*wb;b.y+=ny*ov*wb;const rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
   if(rv>0){const k=rv*.62;a.vx-=nx*k;a.vy-=ny*k;b.vx+=nx*k;b.vy+=ny*k;
    a.a+=clamp((nx*-Math.sin(a.a)+ny*Math.cos(a.a))*-Math.sign(sa)*rv*.0006,-.12,.12);b.a+=clamp((nx*-Math.sin(b.a)+ny*Math.cos(b.a))*Math.sign(sb)*rv*.0006,-.12,.12);
    if(rv>45&&(a.kinv<=0||b.kinv<=0)){a.kinv=b.kinv=.25;const d=(rv-30)*.03,ra=a.tr==='gura'&&sa>0?1.7:1,rb=b.tr==='gura'&&sb<0?1.7:1;this.hurt(b,d*(a.spikes&&sa>0?3:ra),a,'sudar');this.hurt(a,d*(b.spikes&&sb>0?3:rb),b,'sudar');this.emit('crash',(a.x+b.x)/2,(a.y+b.y)/2,{f:rv/250,car:a.player?a.id:b.id})}}}}}
 order(){if(this.final)return this.final;const D=[...this.dead].filter(c=>!c.done).reverse();if(this.tr.open)return[...this.cars.filter(c=>c.hp>0).sort((a,b)=>b.kills-a.kills||b.hp/b.max-a.hp/a.max),...D];
  return[...this.fin,...this.cars.filter(c=>!c.done&&c.hp>0).sort((a,b)=>b.prog-a.prog),...D]}
}
