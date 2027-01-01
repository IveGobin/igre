/* Drawing. One board square is 16 units; every picture is vector art drawn at the real screen density.
   Expensive things (water, ships, glow) are drawn once into small canvases and then only copied. */
const TAU=Math.PI*2,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
/* M: margin for letters and numbers, in units */
const M=10,seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* a, b: shallow and deep water; sky: top, middle, horizon; w: weather */
const SEA=[
 {a:'#3cc3cf',b:'#0d6a9e',sky:['#2f9be0','#8fd6f6','#fdf3d2'],far:'#4f8fa6',sun:'#fff6cf',w:'cloud'},
 {a:'#4a7fb5',b:'#26356f',sky:['#2b2a63','#c4567a','#ffb35c'],far:'#5b3d6e',sun:'#ffdf8a',w:'glint'},
 {a:'#4f7f8c',b:'#1b3a4d',sky:['#22323f','#4e6876','#93a9ae'],far:'#2c4350',sun:'#c9d6d8',w:'rain'},
 {a:'#2fd6b8',b:'#0877b4',sky:['#1286d8','#63d3ee','#e6fbe0'],far:'#2b9a7c',sun:'#ffffe0',w:'cloud'},
 {a:'#86c9dc',b:'#235a8c',sky:['#0b1738','#1f4a6e','#8fc4d6'],far:'#bfdbe6',sun:'#e8f6ff',w:'snow'}];
let T=0,sea=0;const TT=()=>calm?0:T;

/* ---------- small ready-made pictures ---------- */
const glow=(stops,n=64)=>{const c=mk(n,n),g=c.getContext('2d'),q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);stops.forEach(([p,k])=>q.addColorStop(p,k));g.fillStyle=q;g.fillRect(0,0,n,n);return c};
const FIRE=glow([[0,'rgba(255,250,210,1)'],[.25,'rgba(255,205,80,.95)'],[.6,'rgba(255,95,25,.55)'],[1,'rgba(200,30,10,0)']]),
 SMOKE=glow([[0,'rgba(38,40,46,.85)'],[.5,'rgba(48,50,56,.45)'],[1,'rgba(60,62,68,0)']]),
 FOAM=glow([[0,'rgba(255,255,255,1)'],[.45,'rgba(240,252,255,.7)'],[1,'rgba(220,245,255,0)']]),
 REEF=glow([[0,'rgba(20,110,90,.6)'],[1,'rgba(20,110,90,0)']]),SAND=glow([[0,'rgba(255,232,170,.75)'],[1,'rgba(255,232,170,0)']]),
 DARK=glow([[0,'rgba(4,16,34,.55)'],[.6,'rgba(4,16,34,.3)'],[1,'rgba(4,16,34,0)']]);
const puff=(g,c,x,y,r,a=1)=>{if(r<=0||a<=0)return;g.globalAlpha=Math.min(1,a);g.drawImage(c,x-r,y-r,r*2,r*2);g.globalAlpha=1};

/* ---------- ships from above, bow to the right, L x 16 units ---------- */
const rr=(g,k,x,y,w,h,r=1)=>{g.fillStyle=k;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fill()};
const disc=(g,k,x,y,r)=>{g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const COL=[{hull:'#2d3c49',deck:'#8ea0ad',lite:'#c9d5dc',mid:'#66798a',dark:'#33424f',acc:'#ffd166'},{hull:'#3b2b2f',deck:'#a3958c',lite:'#dccfc4',mid:'#7c6a64',dark:'#43353a',acc:'#ff6b4a'}];
function hullPath(g,L,w,k=0){g.beginPath();g.moveTo(2.6+k,8-w*.78+k*.6);g.quadraticCurveTo(L*.3,8-w+k*.6,L*.62,8-w+k*.6);g.quadraticCurveTo(L-5,8-w*.72+k*.6,L-1-k*1.8,8);g.quadraticCurveTo(L-5,8+w*.72-k*.6,L*.62,8+w-k*.6);g.quadraticCurveTo(L*.3,8+w-k*.6,2.6+k,8+w*.78-k*.6);g.quadraticCurveTo(1+k,8,2.6+k,8-w*.78+k*.6);g.closePath()}
function turret(g,C,x,d,n=3,z=1){g.fillStyle=C.dark;for(let i=0;i<n;i++){const y=8+(i-(n-1)/2)*1.25*z;g.fillRect(d>0?x:x-6.6*z,y-.38,6.6*z,.76)}disc(g,C.dark,x,8,2.9*z);rr(g,C.lite,x-2.1*z,8-2*z,4.2*z,4*z,1.2);rr(g,C.mid,x-1.1*z,8-1.1*z,2.2*z,2.2*z,.7)}
function plane(g,x,y){g.fillStyle='#d9e2e7';g.beginPath();g.moveTo(x+2.4,y);g.lineTo(x-.4,y-2);g.lineTo(x-1.1,y-1.9);g.lineTo(x-.5,y-.4);g.lineTo(x-2,y-.9);g.lineTo(x-2,y+.9);g.lineTo(x-.5,y+.4);g.lineTo(x-1.1,y+1.9);g.lineTo(x-.4,y+2);g.fill()}
function shipArt(g,i,C){const L=FLEET[i][0]*16;
 if(i===3){/* submarine */g.fillStyle='#1d2a33';g.beginPath();g.ellipse(L/2,8,L/2-2,4,0,0,TAU);g.fill();rr(g,C.dark,2.5,3.4,3.4,9.2,1);const q=g.createLinearGradient(0,4,0,12);q.addColorStop(0,'#a3b6c0');q.addColorStop(.45,C.mid);q.addColorStop(1,'#1a252d');g.fillStyle=q;g.beginPath();g.ellipse(L/2+.5,8,L/2-3,3.3,0,0,TAU);g.fill();rr(g,C.dark,L/2-1,5.9,10,4.2,2.1);rr(g,C.mid,L/2,6.6,7.5,2.8,1.4);disc(g,C.acc,L/2+6,8,.7);g.fillStyle='rgba(255,255,255,.14)';for(let x=12;x<L/2-5;x+=4)g.fillRect(x,7.4,2.4,1.2);return}
 const w=[6.6,6,5.4,4,4.6,3.6][i];g.fillStyle=C.hull;hullPath(g,L,w);g.fill();const q=g.createLinearGradient(0,8-w,0,8+w);q.addColorStop(0,C.lite);q.addColorStop(.3,C.deck);q.addColorStop(1,C.mid);g.fillStyle=i?q:'#5d6b76';hullPath(g,L,w,.75);g.fill();
 if(i===0){g.save();hullPath(g,L,w,.75);g.clip();g.strokeStyle='#e9eef1';g.lineWidth=.55;g.setLineDash([3,2]);g.beginPath();g.moveTo(5,10.6);g.lineTo(L-12,5.6);g.stroke();g.setLineDash([]);g.globalAlpha=.55;g.beginPath();g.moveTo(5,13);g.lineTo(L-16,7.9);g.moveTo(5,8.2);g.lineTo(L-16,3.3);g.stroke();g.globalAlpha=1;g.restore();
  rr(g,C.dark,L*.56,10.6,12,3.2,.9);rr(g,C.lite,L*.56+1,11,6,2.2,.6);disc(g,C.acc,L*.56+9.6,12.2,.8);for(const[x,y]of[[9,5],[15,4.6],[21,4.3],[30,12],[36,11.8]])plane(g,x,y);rr(g,'#2f3940',L*.45,3.4,5,3,.4);g.fillStyle='#e9eef1';g.font='700 4px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('7',L-11,8.2);return}
 if(i===1){turret(g,C,L-15,1);turret(g,C,L-23.5,1);turret(g,C,11,-1);rr(g,C.dark,18.5,4.2,18.5,7.6,2);rr(g,C.lite,20,5,10,6,1.4);rr(g,C.mid,31,5.6,5,4.8,1.2);disc(g,'#1b242b',23,8,1.5);disc(g,'#1b242b',27,8,1.5);rr(g,C.acc,33,7.4,2.2,1.2,.4);for(const x of[20,26,32])for(const y of[3.6,12.4])disc(g,C.dark,x,y,.85);return}
 if(i===2){disc(g,C.dark,8.3,8,3.1);g.strokeStyle='#f4f7f8';g.lineWidth=.5;g.beginPath();g.arc(8.3,8,2.4,0,TAU);g.moveTo(7.4,6.9);g.lineTo(7.4,9.1);g.moveTo(9.2,6.9);g.lineTo(9.2,9.1);g.moveTo(7.4,8);g.lineTo(9.2,8);g.stroke();rr(g,C.dark,13.5,4.7,14,6.6,1.6);rr(g,C.lite,15,5.4,7,5.2,1.2);disc(g,'#1b242b',18.4,8,1.3);rr(g,C.mid,23,6,3.6,4,1);rr(g,C.acc,24,7.5,1.6,1,.3);turret(g,C,L-12.5,1,2,.9);return}
 if(i===4){rr(g,C.dark,8,5,10,6,1.4);rr(g,C.lite,10.5,5.7,6,4.6,1.1);rr(g,C.acc,14,7.5,1.6,1,.3);for(const y of[6.4,9.6])for(const x of[4.2,6.1])rr(g,C.dark,x,y-.7,1.4,1.4,.3);turret(g,C,L-9.5,1,1,.72);return}
 rr(g,C.dark,4.4,5.8,5.4,4.4,1.2);rr(g,C.acc,6,7,2.2,2,.6)}
/* k: 0 own, 1 enemy, 2 and 3 the same two as wrecks under water. Kept per size, a few sizes at a time */
const PICS=new Map();
function shipPic(i,v,k,s){const key=[i,v,k,s.toFixed(2),k>1?sea:0].join();let c=PICS.get(key);if(c)return c;if(PICS.size>150)PICS.clear();const L=FLEET[i][0]*16;c=mk(((v?16:L)+8)*s,((v?L:16)+8)*s);const g=c.getContext('2d');g.scale(s,s);g.translate(4,4);if(v){g.translate(16,0);g.rotate(Math.PI/2)}
 if(k<2){g.save();g.shadowColor='rgba(2,18,38,.55)';g.shadowBlur=2.2*s;g.shadowOffsetX=1.2*s;g.shadowOffsetY=1.9*s;g.fillStyle='#123';if(i===3){g.beginPath();g.ellipse(L/2,8,L/2-2,4,0,0,TAU)}else hullPath(g,L,[6.6,6,5.4,4,4.6,3.6][i]);g.fill();g.restore()}
 shipArt(g,i,COL[k%2]);if(k>1){g.globalCompositeOperation='source-atop';g.globalAlpha=.6;g.fillStyle=SEA[sea].b;g.fillRect(-9,-9,L+20,40);g.globalAlpha=.25;g.fillStyle='#021';g.fillRect(-9,-9,L+20,40)}PICS.set(key,c);return c}
function drawShip(g,s,x,y,k,sc,a=1){const c=shipPic(s.i,s.v,k,sc);g.globalAlpha=a;g.drawImage(c,x-4,y-4,c.width/sc,c.height/sc);g.globalAlpha=1}
/* u 0-1: the ship breaks in two and settles under the surface */
function drawWreck(g,s,x,y,k,sc,u){const A=shipPic(s.i,s.v,k,sc),B=shipPic(s.i,s.v,k+2,sc),w=A.width,h=A.height,e=u*u*(3-2*u);for(let n=0;n<2;n++){g.save();const d=n?1:-1,cx=(s.v?8:s.n*8),cy=(s.v?s.n*8:8);g.translate(x+cx+(s.v?d*.5*e:d*.9*e),y+cy+(s.v?d*.9*e:d*.5*e));g.rotate(d*.11*e);g.scale(1-.06*e,1-.06*e);
  const[sx,sy,sw,sh]=s.v?[0,n?h/2:0,w,h/2]:[n?w/2:0,0,w/2,h],X=s.v?-12:n?0:-(w/2/sc),Y=s.v?(n?0:-(h/2/sc)):-12;g.globalAlpha=1-e;if(e<1)g.drawImage(A,sx,sy,sw,sh,X,Y,sw/sc,sh/sc);g.globalAlpha=.2+.7*e;g.drawImage(B,sx,sy,sw,sh,X,Y,sw/sc,sh/sc);g.restore()}}
const ICON={};const shipIcon=i=>ICON[i]??=(()=>{const c=shipPic(i,0,1,2.5);return c.toDataURL()})();

/* ---------- water ---------- */
const WATER=new Map();
function water(s,small){const key=[sea,Z,s.toFixed(3),small].join();let o=WATER.get(key);if(o)return o;if(WATER.size>5)WATER.clear();
 const W=Z*16,S=SEA[sea],c=mk((W+M)*s,(W+M)*s),g=c.getContext('2d'),r=seeded(sea*97+Z*7+3);g.scale(s,s);g.fillStyle='#0c2233';g.fillRect(0,0,W+M,W+M);g.fillStyle='#cfe6f0';g.textAlign='center';g.textBaseline='middle';g.font=`600 ${small?7.5:6}px ${FONT}`;for(let i=0;i<Z;i++){g.fillText('ABCDEFGHIJ'[i],M+8+i*16,5.4);g.fillText(i+1,5,M+8.4+i*16)}
 g.translate(M,M);g.beginPath();g.rect(0,0,W,W);g.clip();const q=g.createLinearGradient(0,0,W*.7,W);q.addColorStop(0,S.a);q.addColorStop(1,S.b);g.fillStyle=q;g.fillRect(0,0,W,W);
 for(let i=0;i<16;i++)puff(g,DARK,r()*W,r()*W,16+r()*34,sea===2?.5:.16+r()*.2);for(let i=0;i<16;i++)puff(g,FOAM,r()*W,r()*W,14+r()*30,.08+r()*.1);
 if(sea===3)for(let i=0;i<9;i++){const x=r()*W,y=r()*W;for(let j=0;j<9;j++)puff(g,j%3?REEF:SAND,x+r()*20-10,y+r()*14-7,3+r()*6,.5)}
 if(sea===4)for(let i=0;i<13;i++){const x=r()*W,y=r()*W,z=4+r()*7;g.fillStyle=`rgba(240,251,255,${.16+r()*.14})`;g.beginPath();for(let j=0;j<7;j++)g.lineTo(x+Math.cos(j/7*TAU)*z*(.7+r()*.5),y+Math.sin(j/7*TAU)*z*(.5+r()*.4));g.fill()}
 g.strokeStyle='rgba(225,246,255,.25)';g.lineWidth=.5;g.beginPath();for(let i=0;i<=Z;i++){g.moveTo(i*16,0);g.lineTo(i*16,W);g.moveTo(0,i*16);g.lineTo(W,i*16)}g.stroke();
 /* two layers of short wave crests which slide over each other */
 const p=[0,1].map(n=>{const N=Math.round(96*s),t=mk(N,N),h=t.getContext('2d'),k=N/96;h.scale(k,k);h.lineCap='round';for(let i=0;i<(n?20:26);i++){const x=r()*96,y=r()*96,l=3+r()*7;h.strokeStyle=`rgba(255,255,255,${.1+r()*.22})`;h.lineWidth=.5+r()*.5;for(const a of[-96,0,96])for(const b of[-96,0,96]){h.beginPath();h.moveTo(x+a-l,y+b);h.quadraticCurveTo(x+a,y+b-(n?2.4:-2),x+a+l,y+b);h.stroke()}}return t});
 o={c,p,N:p[0].width/s};WATER.set(key,o);return o}
function weather(g,W,small){const t=TT(),w=SEA[sea].w;if(w==='cloud')for(let i=0;i<2;i++)puff(g,DARK,(i*W*.7+t*.045)%(W*1.9)-W*.45,W*(.25+i*.5),W*.4,.3);
 else if(w==='glint')for(let i=0;i<(small?8:18);i++){const u=(t/90+i*.37)%1,n=Math.floor(t/90+i*.37);puff(g,FOAM,(i*67+n*41)%W,(i*43+n*29)%W,2.6*Math.sin(u*Math.PI),.7)}
 else if(w==='rain'){g.strokeStyle='rgba(220,238,245,.28)';g.lineWidth=.5;g.beginPath();for(let i=0;i<(small?16:38);i++){const x=(i*53+t*.9)%(W+20)-10,y=(i*89+t*4.2)%(W+20)-10;g.moveTo(x,y);g.lineTo(x-1.5,y-7)}g.stroke();const k=t%900;if(!calm&&(k<5||k>9&&k<13)){g.fillStyle='rgba(235,245,255,.2)';g.fillRect(0,0,W,W)}}
 else if(w==='snow'){g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<(small?14:32);i++){const y=(i*71+t*(.25+i%4*.07))%(W+6)-3,x=(i*47+Math.sin(t/80+i)*6+t*.1)%(W+6)-3;g.beginPath();g.arc(x,y,.5+i%3*.3,0,TAU);g.fill()}}}

/* ---------- one board ---------- */
let anim=[];
function flames(g,x,y,c){const t=TT();puff(g,SMOKE,x,y+1,7,.75);for(let i=0;i<3;i++){const u=(t/110+i/3+c*.17)%1;puff(g,SMOKE,x+u*5+Math.sin(c+i*2)*1.5,y-2-u*12,2.5+u*5,.6*(1-u)*Math.min(1,u*5))}g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const u=(t/46+i*.2+c*.31)%1;puff(g,FIRE,x+Math.sin(i*2.4+c)*3*(1-u*.5),y+2.5-u*7,(1-u)*4.6+1,1-u*.8)}g.globalCompositeOperation='source-over'}
function boom(g,x,y,u){const r=seeded(x*31+y|0);for(let i=0;i<7;i++)puff(g,SMOKE,x+(r()-.5)*16*u,y+(r()-.5)*12*u-u*9,5+u*9,(1-u)*.9);g.globalCompositeOperation='lighter';puff(g,FIRE,x,y,20*Math.sqrt(u)+4,(1-u)*(1-u)*1.6);for(let i=0;i<14;i++){const a=r()*TAU,d=(8+r()*20)*Math.sqrt(u);puff(g,FIRE,x+Math.cos(a)*d,y+Math.sin(a)*d+u*u*6,2.4*(1-u),1)}g.globalCompositeOperation='source-over';g.strokeStyle=`rgba(255,240,200,${.7*(1-u)})`;g.lineWidth=1.4*(1-u)+.1;g.beginPath();g.arc(x,y,4+u*22,0,TAU);g.stroke()}
function splash(g,x,y,u){const r=seeded(x*17+y|0);g.lineWidth=.9;for(const k of[0,.22]){const v=u-k;if(v>0){g.strokeStyle=`rgba(255,255,255,${.75*(1-u)})`;g.beginPath();g.arc(x,y,3+v*13,0,TAU);g.stroke()}}const h=Math.sin(Math.min(1,u*1.25)*Math.PI);for(let i=0;i<5;i++)puff(g,FOAM,x,y-i*3.2*h,(4.4-i*.5)*h,.85);for(let i=0;i<11;i++){const a=r()*TAU,d=(4+r()*9)*u;puff(g,FOAM,x+Math.cos(a)*d,y+Math.sin(a)*d*.7-Math.sin(u*Math.PI)*(6+r()*8),1.3*(1-u*.6),1-u)}}
function shell(g,x,y,u,W,own){const sx=own?W*.5:W*.5+(x-W/2)*.25,sy=own?-26:W+26,X=sx+(x-sx)*u,Y=sy+(y-sy)*u,up=v=>Math.sin(v*Math.PI)*W*.16;puff(g,DARK,X,Y,3.4,.9);for(let i=6;i>=0;i--){const v=Math.max(0,u-i*.03);puff(g,i?SMOKE:FIRE,sx+(x-sx)*v,sy+(y-sy)*v-up(v),i?1.2+i*.35:3.2,i?.5:1)}const a=Math.atan2((y-sy)-Math.cos(u*Math.PI)*Math.PI*W*.16,x-sx),z=1+Math.sin(u*Math.PI)*.8;g.save();g.translate(X,Y-up(u));g.rotate(a);g.scale(z,z);g.fillStyle='#222c33';g.beginPath();g.moveTo(3.4,0);g.quadraticCurveTo(1.6,-1.2,-2.2,-1.1);g.lineTo(-2.2,1.1);g.quadraticCurveTo(1.6,1.2,3.4,0);g.fill();g.fillStyle='#ffb13c';g.fillRect(-1.3,-1.1,.8,2.2);g.restore()}
/* rocket with a bright tail; it comes in lower and straighter than a shell */
function rocket(g,x,y,u,W,own,c){const sx=x+(c*37%60-30),sy=own?-30:W+30,e=u*u*(1.6-.6*u),X=sx+(x-sx)*e,Y=sy+(y-sy)*e;for(let i=9;i>=1;i--){const v=Math.max(0,u-i*.025),q=v*v*(1.6-.6*v);puff(g,i<4?FIRE:SMOKE,sx+(x-sx)*q,sy+(y-sy)*q,i<4?2.8:1.6+i*.25,i<4?1:.42)}g.save();g.translate(X,Y);g.rotate(Math.atan2(y-sy,x-sx));g.fillStyle='#e9eef1';g.beginPath();g.moveTo(4.4,0);g.quadraticCurveTo(2.6,-1.3,-3.2,-1.1);g.lineTo(-4.6,-2.4);g.lineTo(-4,0);g.lineTo(-4.6,2.4);g.lineTo(-3.2,1.1);g.quadraticCurveTo(2.6,1.3,4.4,0);g.fill();g.fillStyle='#e4472f';g.fillRect(1.2,-1.1,1.3,2.2);g.restore()}
/* a: v row or column, d 1 or -1, n squares to travel, c first square */
function torpedo(g,a){const p=a.t/a.l*a.n*16-4,x=a.c%10*16+8,y=(a.c/10|0)*16+8,X=a.v?x-8+p:x,Y=a.v?y:y+8-p;for(let i=0;i<14;i++)puff(g,FOAM,X-(a.v?i*2.8+3:Math.sin(i*2.1)*.8),Y+(a.v?Math.sin(i*2.1)*.8:i*2.8+3),1.1+i*.16,.6*(1-i/14));g.save();g.translate(X,Y);if(!a.v)g.rotate(-Math.PI/2);rr(g,'#1d2b34',-5,-1.3,9,2.6,1.3);rr(g,'#e4472f',2.4,-1.3,1.8,2.6,1);g.restore()}
function bomber(g,a){const p=-26+(Z*16+52)*a.t/a.l,x=a.v?a.c%10*16+8:p,y=a.v?p:(a.c/10|0)*16+8;const fly=(k,dx,dy,z)=>{g.save();g.translate(x+dx,y+dy);if(a.v)g.rotate(Math.PI/2);g.scale(z,z);g.fillStyle=k||'#dfe7ec';g.beginPath();g.moveTo(13,0);g.quadraticCurveTo(11,-1.9,5,-1.9);g.lineTo(-1,-14);g.lineTo(-4.6,-14);g.lineTo(-2.4,-1.8);g.lineTo(-9,-1.3);g.lineTo(-11.4,-5);g.lineTo(-13.4,-5);g.lineTo(-12.4,0);g.lineTo(-13.4,5);g.lineTo(-11.4,5);g.lineTo(-9,1.3);g.lineTo(-2.4,1.8);g.lineTo(-4.6,14);g.lineTo(-1,14);g.lineTo(5,1.9);g.quadraticCurveTo(11,1.9,13,0);g.fill();if(!k){g.fillStyle='#2b4a60';g.beginPath();g.ellipse(8,0,2.2,1,0,0,TAU);g.fill();for(const s of[-1,1]){rr(g,'#73858f',-.6,s*6-1,4.6,2,1);disc(g,'#e4472f',-2,s*11,1.2)}}g.restore()};fly('rgba(3,18,36,.35)',7,10,1);fly('',0,0,1.1)}
function bracket(g,x,y,k,d=0){g.strokeStyle=k;g.lineWidth=1.3;g.lineCap='round';g.beginPath();for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const X=x+(a?15-d:1+d),Y=y+(b?15-d:1+d),p=a?-4:4,q=b?-4:4;g.moveTo(X+p,Y);g.lineTo(X,Y);g.lineTo(X,Y+q)}g.stroke()}
function drawBoard(cv,b,o){const g=cv.getContext('2d'),W=Z*16,s=cv.width/(W+M),own=b===mine,small=cv.id==='small',bg=water(s,small),t=TT();g.setTransform(1,0,0,1,0,0);g.drawImage(bg.c,0,0);g.setTransform(s,0,0,s,M*s,M*s);g.save();g.beginPath();g.rect(0,0,W,W);g.clip();
 bg.p.forEach((c,i)=>{g.save();const dx=(t*(i?.022:-.03))%bg.N,dy=(t*(i?.012:.016))%bg.N;g.translate(dx,dy);g.scale(1/s,1/s);g.fillStyle=bg.q?.[i]||((bg.q??=[])[i]=g.createPattern(c,'repeat'));g.globalAlpha=.55+.35*Math.sin(t/110+i*2);g.fillRect(-dx*s-1,-dy*s-1,W*s+2,W*s+2);g.restore()});
 let sh=0;if(!calm)for(const a of anim)if(a.b===b&&a.k==='boom')sh=Math.max(sh,(a.big?2.6:1.3)*(1-a.t/a.l));if(sh)g.translate(Math.sin(T*1.9)*sh,Math.cos(T*2.3)*sh);
 const k=own?0:1,dead=b.ships.filter(q=>q.h===q.n),live=o.all?b.ships.filter(q=>q.h<q.n):[];
 for(const q of dead){const u=q.sT===undefined?1:Math.min(1,(T-q.sT)/75);drawWreck(g,q,q.x*16,q.y*16,k,s,u)}
 for(const q of live)if(!(o.drag&&o.drag.s===q)){const d=calm?0:Math.sin(T/70+q.k*1.7)*.35;drawShip(g,q,q.x*16+(q.v?d:0),q.y*16+(q.v?0:d),k,s,own||phase!=='over'?1:.85)}
 if(o.sel){const q=o.sel;g.strokeStyle='#ffe08a';g.lineWidth=1.1;g.setLineDash([4,3]);g.lineDashOffset=-t/8;g.beginPath();g.roundRect(q.x*16+1,q.y*16+1,(q.v?1:q.n)*16-2,(q.v?q.n:1)*16-2,4);g.stroke();g.setLineDash([])}
 for(const c of ALL()){const x=c%10*16+8,y=(c/10|0)*16+8,v=b.shot[c];
  if(v===1){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.1;g.beginPath();g.arc(x,y,3.3,0,TAU);g.stroke();g.fillStyle='rgba(5,35,60,.35)';g.fill();disc(g,'#fff',x,y,1.15)}
  else if(v===2){g.fillStyle='rgba(255,62,28,.3)';g.fillRect(x-7.7,y-7.7,15.4,15.4);flames(g,x,y,c)}
  else if(v===3){g.fillStyle='rgba(6,18,38,.24)';g.fillRect(x-7.7,y-7.7,15.4,15.4);g.strokeStyle='#ff6a4d';g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(x-2.3,y-2.3);g.lineTo(x+2.3,y+2.3);g.moveTo(x+2.3,y-2.3);g.lineTo(x-2.3,y+2.3);g.stroke();const u=(t/130+c*.37)%1;if(!calm)puff(g,FOAM,x+Math.sin(c*3)*5,y+Math.cos(c*5)*5,1.5*u,.55*(1-u))}
  else if(b.seen[c]===2){const p=.5+.5*Math.sin(t/14);g.fillStyle=`rgba(255,210,60,${.22+.16*p})`;g.fillRect(x-7.7,y-7.7,15.4,15.4);disc(g,'#ffdf5e',x,y,2);g.strokeStyle=`rgba(255,223,94,${.9-.5*p})`;g.lineWidth=.9;g.beginPath();g.arc(x,y,3.4+p*1.8,0,TAU);g.stroke()}
  else if(b.seen[c]===1){g.fillStyle='rgba(4,22,44,.2)';g.fillRect(x-7.7,y-7.7,15.4,15.4);disc(g,'rgba(255,255,255,.55)',x,y,.9)}}
 if(o.drag){const q=o.drag.g;g.fillStyle=o.drag.ok?'rgba(120,255,170,.3)':'rgba(255,60,40,.45)';g.beginPath();g.roundRect(q.x*16+.6,q.y*16+.6,(q.v?1:q.n)*16-1.2,(q.v?q.n:1)*16-1.2,4);g.fill();drawShip(g,q,q.x*16,q.y*16-.8,0,s,o.drag.ok?1:.6)}
 if(o.aim){const d=1.1+Math.sin(T/12)*.7;for(const c of o.aim){const x=c%10*16,y=(c/10|0)*16;g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+.5,y+.5,15,15);bracket(g,x+.35,y+.5,'rgba(0,20,40,.55)',d);bracket(g,x,y,'#ffe27a',d)}}
 weather(g,W,small);if(o.rad)radarLayer(g,W,s,o.rad);
 for(const a of anim)if(a.b===b){const x=a.c%10*16+8,y=(a.c/10|0)*16+8,u=Math.min(1,a.t/a.l);if(u<0)continue;if(a.k==='fall')shell(g,x,y,u,W,own);else if(a.k==='rocket')rocket(g,x,y,u,W,own,a.c);else if(a.k==='torp')torpedo(g,a);else if(a.k==='plane')bomber(g,a);else if(a.k==='boom')boom(g,x,y,u);else splash(g,x,y,u)}
 g.restore()}

/* ---------- weapon signs: seven by seven squares ---------- */
const wicon=k=>{const d=(q,o=1)=>q.map(([x,y])=>`<rect x="${x+.08}" y="${y+.08}" width=".84" height=".84" rx=".2"${o<1?` opacity="${o}"`:''}/>`).join(''),s=SHAPE[k]?.map(([x,y])=>[x+3,y+3]),ar=SHAPE.tes.map(([x,y])=>[x+3,y+3]);
 const p={izv:()=>d(ar,.45)+'<circle cx="3.5" cy="3.5" r="2.9" fill="none" stroke="currentColor" stroke-width=".7"/><circle cx="3.5" cy="3.5" r=".9"/>',kaz:()=>d(ar,.45)+d([[3,3]]),tor:()=>'<path d="M3.5 0 5 2v4.9H2V2z"/>'+d([[0,3],[6,3]],.35),zra:()=>d([[0,5],[2,5],[4,5],[6,5]])+'<path d="M6.6 2 3.9 1.5 2.6 0H1.7l.7 1.6L.5 1.9v.5l1.9.2-.7 1.7h.9l1.3-1.6z"/>',
  son:()=>'<g fill="none" stroke="currentColor" stroke-width=".7"><circle cx="3.5" cy="3.5" r="3.1"/><circle cx="3.5" cy="3.5" r="1.7"/></g><circle cx="3.5" cy="3.5" r=".7"/>',kis:()=>d([[0,1],[2,0],[5,0],[3,2],[6,3],[1,4],[4,4],[0,6],[2,6],[5,6]]),nav:()=>d([[5,1]])+'<path d="M.5 6.5C.5 3 2 1.5 4.3 1.5" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="1.1 .6"/>'}[k];
 return`<svg class="wi" viewBox="${{red:'1.6 1.6 3.8 3.8',tes:'1.6 1.6 3.8 3.8',kaz:'1.6 1.6 3.8 3.8',raf:'1.6 1.6 3.8 3.8',sah:'.8 .8 5.4 5.4',dij:'.8 .8 5.4 5.4'}[k]||'0 0 7 7'}" fill="currentColor" aria-hidden="true">${p?p():d(s)}</svg>`};

/* ---------- radar: dim sea, lit region, a beam that crosses it and then the echoes ---------- */
const GREEN=glow([[0,'rgba(190,255,205,1)'],[.35,'rgba(70,255,140,.7)'],[1,'rgba(20,220,110,0)']]);
function radarLayer(g,W,s,o){const r=o.reg,x0=Math.min(...r.map(c=>c%10))*16,y0=Math.min(...r.map(c=>c/10|0))*16,x1=Math.max(...r.map(c=>c%10))*16+16,y1=Math.max(...r.map(c=>c/10|0))*16+16,w=x1-x0,h=y1-y0,S=o.scan;
 g.fillStyle=S?'rgba(2,20,22,.72)':'rgba(2,20,30,.5)';g.beginPath();g.rect(0,0,W,W);if(!S)g.rect(x0,y0,w,h);g.fill('evenodd');g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.fillStyle=`rgba(40,255,140,${S?.1:.12+.05*Math.sin(T/16)})`;g.fillRect(x0,y0,w,h);
 if(S){const t=(performance.now()-S.t0)/1000,X=x0+w/2,Y=y0+h/2,R=Math.hypot(w,h)/2;g.strokeStyle='rgba(90,255,160,.35)';g.lineWidth=.6;g.beginPath();for(let i=1;i<4;i++){g.moveTo(X+R*i/3.4,Y);g.arc(X,Y,R*i/3.4,0,TAU)}g.moveTo(x0,Y);g.lineTo(x1,Y);g.moveTo(X,y0);g.lineTo(X,y1);g.stroke();
  const a=Math.min(1,t/S.sweep),on=t-S.sweep;if(a<1||on<.12){/* a narrow strip gets a straight beam, a wide area a turning one */const k=1-Math.max(0,on)/.12;if(w>h*3||h>w*3){const col=h>w,l=col?h:w,p=a*l,q=col?g.createLinearGradient(0,y0+p-40,0,y0+p):g.createLinearGradient(x0+p-40,0,x0+p,0);q.addColorStop(0,'rgba(60,255,150,0)');q.addColorStop(1,`rgba(120,255,180,${.8*k})`);g.fillStyle=q;col?g.fillRect(x0,y0+p-40,w,40):g.fillRect(x0+p-40,y0,40,h)}
   else for(let i=0;i<26;i++){const f=a*TAU-Math.PI/2-i*.035;g.fillStyle=`rgba(90,255,160,${(1-i/26)*.34*k})`;g.beginPath();g.moveTo(X,Y);g.arc(X,Y,R,f-.05,f);g.fill()}}
  if(on>=0){const e=Math.min(1,on/.05)*Math.max(0,Math.min(1,(S.d+.18-on)/.18));for(const run of S.echo){const c=run[0],d=run[run.length-1],X=c%10*16,Y=(c/10|0)*16,w=(d%10-c%10)*16+16,h=((d/10|0)-(c/10|0))*16+16;for(const q of run)puff(g,GREEN,q%10*16+8,(q/10|0)*16+8,13,.5*e);g.globalAlpha=e;g.fillStyle='#8dffb4';g.beginPath();g.roundRect(X+2.6,Y+3.6,w-5.2,h-7.2,4.4);g.fill();g.strokeStyle='#eafff0';g.lineWidth=.9;g.stroke();g.globalAlpha=1}}
  if(S.jam){/* static shows that somebody is jamming */g.fillStyle='rgba(190,255,210,.5)';for(let i=0;i<46;i++){const z=Math.floor(T/3)*37+i*7919;g.fillRect(x0+z*13%997/997*w,y0+z*29%991/991*h,2+i%4,.6)}}}
 g.restore();g.strokeStyle='#7dffae';g.lineWidth=1.4;g.strokeRect(x0+.7,y0+.7,w-1.4,h-1.4)}

/* ---------- title picture: a battleship at sea, seen from the side ---------- */
function sideShip(g){const P=(k,...p)=>{g.fillStyle=k;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()},q=g.createLinearGradient(0,-16,0,26);q.addColorStop(0,'#7d92a1');q.addColorStop(.5,'#4b5f6e');q.addColorStop(1,'#26343f');
 P('#51636f',-20,-62,20,-62,26,-22,-28,-22);P('#6f8492',-14,-80,12,-80,18,-46,-18,-46);P('#8ba0ad',-10,-92,8,-92,10,-78,-12,-78);rr(g,'#2b3a45',-3,-122,2.6,34);rr(g,'#2b3a45',-12,-110,20,2);rr(g,'#9fb3bf',-8,-116,12,5,2);P('#3d4e5a',-52,-64,-34,-64,-32,-22,-54,-22);P('#1e2a33',-52,-68,-34,-68,-34,-62,-52,-62);P('#5d717f',-78,-38,40,-38,46,-16,-86,-16);
 g.fillStyle='#ffe6a0';for(let i=0;i<5;i++)g.fillRect(-9+i*4.2,-74,2.6,3);for(let i=0;i<9;i++)g.fillRect(-70+i*12,-29,3,3);
 const tu=(x,y,d)=>{g.save();g.translate(x,y);g.scale(d,1);g.strokeStyle='#22303a';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(10,-7);g.lineTo(44,-15);g.moveTo(10,-4);g.lineTo(44,-11);g.stroke();P('#7f95a3',-15,0,-13,-11,8,-13,16,-4,16,0);P('#a9bbc6',-13,-11,8,-13,10,-10,-13,-8);g.restore()};tu(66,-27,1);P('#5d717f',52,-28,80,-28,84,-14,50,-14);tu(102,-15,1);tu(-104,-15,-1);
 g.fillStyle=q;g.beginPath();g.moveTo(-158,-15);g.lineTo(150,-15);g.quadraticCurveTo(172,-18,190,-26);g.quadraticCurveTo(174,4,160,26);g.lineTo(-146,26);g.quadraticCurveTo(-158,4,-158,-15);g.fill();g.strokeStyle='#b5c5ce';g.lineWidth=1.6;g.beginPath();g.moveTo(-157,-14);g.lineTo(150,-14);g.quadraticCurveTo(172,-17,188,-25);g.stroke();P('#a63a2c',-150,17,164,17,160,26,-146,26);g.fillStyle='#e8f0f4';g.font=`700 15px ${FONT}`;g.textAlign='left';g.textBaseline='alphabetic';g.fillText('71',126,6);rr(g,'#2b3a45',-150,-40,1.6,26);P('#e94f3d',-148,-40,-130+Math.sin(TT()/12)*2,-37,-148,-31)}
let FX=null;
function art(){const cv=$('art'),g=cv.getContext('2d'),w=cv.width,h=cv.height,S=SEA[sea],wide=w>h,H=h*(wide?.56:.36),t=TT(),z=Math.min(w/(wide?900:440),h/(wide?560:760)),sx=w*(wide?.68:.5);
 if(!FX||FX.k!==[w,h,sea].join()){const c=mk(w,h),q=c.getContext('2d'),a=q.createLinearGradient(0,0,0,H);a.addColorStop(0,S.sky[0]);a.addColorStop(.6,S.sky[1]);a.addColorStop(1,S.sky[2]);q.fillStyle=a;q.fillRect(0,0,w,H+2);const r=seeded(sea+5),ux=w*(wide?.86:.8),uy=H*(sea===1?.82:.42);if(sea===4)for(let i=0;i<90;i++)disc(q,`rgba(255,255,255,${r()*.8})`,r()*w,r()*H*.8,r()*1.5*z+.3);q.globalCompositeOperation='lighter';for(const m of[9,4])puff(q,FOAM,ux,uy,m*16*z,.28);q.globalCompositeOperation='source-over';disc(q,S.sun,ux,uy,(sea===2?16:27)*z);
  for(let i=0;i<(sea===4?3:8);i++){const x=r()*w,y=H*(.12+r()*.55),f=sea===2?SMOKE:FOAM;for(let j=0;j<15;j++){const k=(j-7)/7;puff(q,f,x+k*78*z,y-r()*13*z*(1-k*k),(12+20*(1-k*k)+r()*6)*z,sea===2?.4:.2)}}
  q.fillStyle=S.far;for(const[x0,ww,hh]of[[-.05,.42,.15],[.3,.3,.08],[.72,.4,.18]]){q.globalAlpha=.75;q.beginPath();q.moveTo(x0*w,H+2);for(let i=0;i<=12;i++)q.lineTo((x0+ww*i/12)*w,H-Math.sin(i/12*Math.PI)*hh*H*(.65+r()*.5));q.lineTo((x0+ww)*w,H+2);q.fill()}FX={k:[w,h,sea].join(),c}}
 g.setTransform(1,0,0,1,0,0);g.drawImage(FX.c,0,0);if(sea===4){g.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const x=i/25*w;puff(g,AUR,x,H*(.36+.1*Math.sin(i*.45+t/190)),H*.3,.34+.2*Math.sin(i*.8+t/120))}g.globalCompositeOperation='source-over'}
 const wave=(i,n)=>{const y=H+(h-H)*Math.pow(i/n,1.6)*.8,a=(3+i*2.6)*z,l=(70+i*34)*z,q=g.createLinearGradient(0,y-a,0,y+(h-H)*.34);q.addColorStop(0,S.a);q.addColorStop(.25,S.b);q.addColorStop(1,S.b);g.globalAlpha=i?.9:1;g.fillStyle=q;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+12;x+=12)g.lineTo(x,y+Math.sin(x/l+t/(58+i*9)*(i%2?1:-1)+i*2)*a+Math.sin(x/l*2.3+t/47)*a*.3);g.lineTo(w+12,h);g.fill();g.globalAlpha=.28;g.strokeStyle='#fff';g.lineWidth=1.4*z;g.beginPath();for(let x=0;x<=w+12;x+=12)g.lineTo(x,y+Math.sin(x/l+t/(58+i*9)*(i%2?1:-1)+i*2)*a+Math.sin(x/l*2.3+t/47)*a*.3);g.stroke();g.globalAlpha=1};
 wave(0,6);wave(1,6);const by=H+(h-H)*.1+Math.sin(t/60)*3*z,k=t%420,pu=(x,y,f)=>{if(k<f||k>f+70)return;const u=(k-f)/70;for(let j=0;j<5;j++)puff(g,SMOKE,x+u*(16+j*9),y-u*(8+j*5),5+u*13,(1-u)*.7);if(u<.2){g.globalCompositeOperation='lighter';puff(g,FIRE,x+5,y-2,18*(1-u*3),1);g.globalCompositeOperation='source-over'}};
 g.save();g.translate(sx,by);g.scale(z*1.02,z*1.02);g.rotate(Math.sin(t/75)*.018);for(let j=0;j<7;j++){const u=(t/200+j/7)%1;puff(g,SMOKE,-43-u*60,-70-u*34,5+u*17,.55*(1-u))}sideShip(g);if(!calm){pu(112,-43,60);pu(148,-31,90)}for(let j=0;j<9;j++)puff(g,FOAM,166-j*9+Math.sin(t/15+j)*3,24+Math.sin(t/11+j*2)*2,12-j*.9,.75);g.restore();
 for(let i=2;i<=6;i++)wave(i,6);
 if(sea===2&&!calm){g.strokeStyle='rgba(220,235,245,.3)';g.lineWidth=z;g.beginPath();for(let i=0;i<70;i++){const x=(i*131+t*2)%(w+30),y=(i*89+t*13)%(h+30)-15;g.moveTo(x,y);g.lineTo(x-4*z,y-20*z)}g.stroke()}
 if(sea===4){g.fillStyle='#ffffffcc';for(let i=0;i<60;i++){g.beginPath();g.arc((i*97+Math.sin(t/90+i)*14+t*.2)%w,(i*61+t*(.4+i%4*.14))%h,(.8+i%3*.6)*z,0,TAU);g.fill()}}}
const AUR=glow([[0,'rgba(70,255,170,.5)'],[.5,'rgba(60,190,220,.22)'],[1,'rgba(90,70,220,0)']]);
