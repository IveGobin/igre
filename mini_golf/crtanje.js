'use strict';
/* Drawing. A view maps the 360 x 600 hole to the screen; on wide screens the hole lies on its side, tee on the left. */
const TEMA=[
{g:'#efc88b',g2:'#e5b974',turf:'#3fa367',turf2:'#48ae71',rim:'#fff6e2',rimS:'#c77b48',blk:'#f2683f',blkS:'#b23f20',blkL:'#ff9068'},
{g:'#1c7f98',g2:'#2790a9',turf:'#e2744c',turf2:'#e98059',rim:'#fbefd2',rimS:'#9a6a40',blk:'#f4c64a',blkS:'#b5831a',blkL:'#ffe08a'},
{g:'#271a47',g2:'#32235a',turf:'#1c9490',turf2:'#23a09b',rim:'#e8447c',rimS:'#8f1d48',blk:'#f7a531',blkS:'#a85c0a',blkL:'#ffcb72'},
{g:'#d8cbb4',g2:'#c9b99d',turf:'#a63d55',turf2:'#b04860',rim:'#f4eee0',rimS:'#8b7a60',blk:'#a9a08e',blkS:'#6c6454',blkL:'#d3ccbd'},
{g:'#e6eff4',g2:'#cfdfe8',turf:'#3c6a9e',turf2:'#4675aa',rim:'#a9703f',rimS:'#6d4220',blk:'#f3f8fb',blkS:'#94adbd',blkL:'#ffffff'},
{g:'#33262a',g2:'#443338',turf:'#6d7688',turf2:'#778093',rim:'#1f171a',rimS:'#ff7a2a',blk:'#2c2327',blkS:'#120d0f',blkL:'#66545b',lava:1}];
const LOPTE=['#ffffff','#e4472f','#3d7de0','#ffd034'],TAU=Math.PI*2;
const rnd=s=>()=>((s=Math.imul(s^s>>>15,s|1)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296);
function view(w,h,top,bot,pad){const a=Math.min((w-pad*2)/320,(h-top-bot)/560),b=Math.min((w-pad*2)/560,(h-top-bot)/320),rot=b>a,s=rot?b:a,cx=w/2,cy=top+(h-top-bot)/2;
 return rot?{w,h,s,rot,m:[0,s,-s,0,cx+300*s,cy-180*s],vec:(x,y)=>[y/s,-x/s]}:{w,h,s,rot,m:[s,0,0,s,cx-180*s,cy-300*s],vec:(x,y)=>[x/s,y/s]}}
const inv=(v,X,Y)=>v.rot?[(Y-v.m[5])/v.s,-(X-v.m[4])/v.s]:[(X-v.m[4])/v.s,(Y-v.m[5])/v.s];
const path=(c,P,x=0,y=0)=>{c.beginPath();P.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]+x,p[1]+y));c.closePath()};
const disc=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()};
const wheel=(c,r,n,a,b)=>{for(let i=0;i<n;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,r,i/n*TAU,(i+1)/n*TAU);c.fillStyle=i%2?a:b;c.fill()}};
const lobes=(c,r,n,f)=>{c.beginPath();for(let i=0;i<=n*8;i++){const a=i/(n*8)*TAU,q=r*(.88+.12*Math.abs(Math.sin(a*n/2)));c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fillStyle=f;c.fill()};
const DEK=[
[(c,r)=>{lobes(c,r,11,'#226b4b');c.translate(-r*.1,-r*.12);lobes(c,r*.72,9,'#2f8259');c.translate(-r*.08,-r*.1);lobes(c,r*.4,7,'#46a06f')},
 (c,r)=>{wheel(c,r*.9,10,'#e4472f','#fff6e2');disc(c,0,0,r*.1,'#23312b')},
 (c,r)=>{c.fillStyle='#fff6e2';c.fillRect(-r*.45,-r*.8,r*.9,r*1.6);c.fillStyle='#2d8fb0';for(let i=0;i<4;i++)c.fillRect(-r*.45,-r*.7+i*r*.4,r*.9,r*.18)}],
[(c,r)=>{const L=(k,f)=>{c.beginPath();c.moveTo(0,-r*k);c.quadraticCurveTo(r*.62*k,-r*.2,r*.4*k,r*.85*k);c.lineTo(-r*.4*k,r*.85*k);c.quadraticCurveTo(-r*.62*k,-r*.2,0,-r*k);c.fillStyle=f;c.fill()};L(1,'#fbefd2');L(.78,'#b06a38');c.fillStyle='#fbefd2';c.fillRect(-r*.36,-r*.12,r*.72,r*.16);c.fillRect(-r*.34,r*.32,r*.68,r*.16)},
 (c,r)=>{r*=.55;wheel(c,r,8,'#e4472f','#fff');disc(c,0,0,r*.5,'#1c7f98')},
 (c,r)=>{c.strokeStyle='#8fd0dc';c.lineWidth=2.5;c.lineCap='round';for(const y of[-8,4]){c.beginPath();c.moveTo(-r*.6,y);c.quadraticCurveTo(-r*.3,y-8,0,y);c.quadraticCurveTo(r*.3,y+8,r*.6,y);c.stroke()}}],
[(c,r)=>{wheel(c,r,12,'#e8447c','#fff0d8');disc(c,0,0,r*.16,'#ffd34d')},
 (c,r)=>{wheel(c,r*.8,8,'#ffd34d','#1c9490');disc(c,0,0,r*.13,'#fff')},
 (c,r)=>{for(let i=0;i<5;i++){const a=i*2.4,q=r*.2*i;disc(c,Math.cos(a)*q,Math.sin(a)*q,5.5,'#ffd34d40');disc(c,Math.cos(a)*q,Math.sin(a)*q,2.3,'#ffe9a3')}}],
[(c,r)=>{const q=r*.68;['#c4512f','#a63f22','#8d3218','#d9683f'].forEach((f,i)=>{c.beginPath();c.moveTo(0,0);for(const a of[i,i+1])c.lineTo(Math.cos(a*TAU/4)*q*1.414,Math.sin(a*TAU/4)*q*1.414);c.fillStyle=f;c.fill()});c.fillStyle='#f4eee0';c.fillRect(q*.2,-q*.5,q*.28,q*.28)},
 (c,r)=>{lobes(c,r*.9,9,'#5f7449');c.translate(-r*.1,-r*.12);lobes(c,r*.6,7,'#7d9361')},
 (c,r)=>{r*=.5;disc(c,0,0,r,'#8b7a60');disc(c,0,0,r*.85,'#f4eee0');disc(c,0,0,r*.58,'#3f86a8')}],
[(c,r)=>{lobes(c,r,8,'#1f5a4a');c.rotate(.4);lobes(c,r*.78,8,'#dfeef4');c.rotate(.4);lobes(c,r*.55,8,'#2f7a63');c.rotate(.4);lobes(c,r*.32,8,'#ffffff')},
 (c,r)=>{r*=.85;c.beginPath();for(const[a,q]of[[0,1],[1.1,.85],[2,1],[3,.8],[4,1],[5.2,.9]])c.lineTo(Math.cos(a)*r*q,Math.sin(a)*r*q);c.fillStyle='#7f93a1';c.fill();c.translate(-r*.1,-r*.12);lobes(c,r*.6,5,'#ffffff')},
 (c,r)=>{c.strokeStyle='#b4cad7';c.lineWidth=3;c.lineCap='round';for(const x of[-5,5]){c.beginPath();c.moveTo(x,-r*.8);c.quadraticCurveTo(x+r*.5,0,x,r*.8);c.stroke()}}],
[(c,r)=>{r*=.92;const P=[[0,1],[.9,.85],[1.8,1],[2.9,.8],[3.8,1],[5.1,.9]].map(([a,q])=>[Math.cos(a)*r*q,Math.sin(a)*r*q]);path(c,P);c.fillStyle='#5b474d';c.fill();c.beginPath();c.moveTo(-r*.6,r*.1);c.lineTo(-r*.1,-r*.1);c.lineTo(r*.15,r*.2);c.lineTo(r*.6,-r*.15);c.strokeStyle='#ff7a2a';c.lineWidth=3;c.stroke()},
 (c,r)=>{lobes(c,r,9,'#4a393e');lobes(c,r*.7,7,'#251a1d');lobes(c,r*.5,7,'#ff7a2a');lobes(c,r*.28,5,'#ffd34d')},
 (c,r)=>{for(let i=0;i<4;i++){const a=i*2.4,q=r*.24*i;disc(c,Math.cos(a)*q,Math.sin(a)*q,3.2,'#ff7a2a')}}]];
function still(c,n,v){const h=RUPE[n],k=n/6|0,t=TEMA[k],q=rnd(n*77+13),sh=v.vec(5*v.s,7*v.s);
 c.setTransform(1,0,0,1,0,0);c.fillStyle=t.g;c.fillRect(0,0,v.w,v.h);c.setTransform(...v.m);
 const a=inv(v,0,0),b=inv(v,v.w,v.h),x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
 /* ground texture, then scenery wherever the course leaves room */
 c.fillStyle=t.g2;for(let i=(x1-x0)*(y1-y0)/2600;i>0;i--){c.beginPath();c.ellipse(x0+q()*(x1-x0),y0+q()*(y1-y0),4+q()*13,2+q()*3,v.rot?Math.PI/2:0,0,TAU);c.fill()}
 const put=[];for(let i=0;i<500;i++){const r=17+q()*17,x=x0+q()*(x1-x0),y=y0+q()*(y1-y0);if(inside(h.out,x,y)||edge(h.out,x,y)[0]<r+15||put.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2]+r+5))continue;put.push([x,y,r]);
  const j=q()<.5?0:q()<.5?1:2;if(j<2){c.save();c.translate(x+sh[0],y+sh[1]);c.globalAlpha=.2;disc(c,0,0,r*(k===1?(j?.55:.6):.92),'#000');c.restore()}c.save();c.translate(x,y);c.rotate(j===2&&k===1?(v.rot?-Math.PI/2:0):q()*TAU);DEK[k][j](c,r);c.restore()}
 c.lineJoin='round';c.strokeStyle='#0003';c.lineWidth=24;path(c,h.out,sh[0]*1.3,sh[1]*1.3);c.stroke();
 path(c,h.out);c.strokeStyle=t.rimS;c.lineWidth=25;c.stroke();c.strokeStyle=t.rim;c.lineWidth=20;c.stroke();
 c.save();path(c,h.out);c.clip();c.fillStyle=t.turf;c.fillRect(0,0,360,600);c.fillStyle=t.turf2;for(let y=0;y<600;y+=60)c.fillRect(0,y,360,30);
 for(const z of h.zones||[]){
  if(z.t==='sand'){path(c,z.p);c.fillStyle='#f3dca0';c.fill();c.strokeStyle='#d9b768';c.lineWidth=3;c.stroke();c.save();path(c,z.p);c.clip();c.fillStyle='#d9b768';for(let i=0;i<260;i++)c.fillRect(q()*360,q()*600,2,2);for(let i=0;i<500;i++){const e=q()*z.p.length|0,g=q();c.fillRect(z.p[e][0]*g+z.p[0][0]*(1-g),z.p[e][1]*g+z.p[0][1]*(1-g),2,2)}c.restore()}
  if(z.t==='ice'){path(c,z.p);c.fillStyle='#c9eef5';c.fill();c.save();c.clip();c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<26;i++){const x=50+q()*250,y=150+q()*320;c.beginPath();c.moveTo(x,y);c.lineTo(x+18,y-12);c.stroke()}c.restore()}
  if(z.t==='slope'){path(c,z.p);c.fillStyle='#0000001c';c.fill()}
  if(z.t==='water'){path(c,z.p);c.fillStyle=t.lava?'#ff6a1f':'#2f7fe0';c.fill();c.strokeStyle=t.lava?'#2c2327':'#fff';c.lineWidth=5;c.stroke();c.strokeStyle=t.lava?'#ffd34d':'#1c57ad';c.lineWidth=1.5;c.stroke()}}
 /* shade the rim and the blocks cast on the felt */
 c.beginPath();c.rect(-60,-60,480,720);h.out.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]+sh[0],p[1]+sh[1]));c.closePath();c.fillStyle='#0000002e';c.fill('evenodd');
 for(const P of h.blocks||[]){path(c,P,sh[0],sh[1]);c.fill()}
 for(const P of h.blocks||[]){path(c,P);c.fillStyle=t.blkS;c.fill();c.save();c.clip();path(c,P,-sh[0]*.45,-sh[1]*.45);c.fillStyle=t.blk;c.fill();c.strokeStyle=t.blkL;c.lineWidth=2.5;path(c,P,sh[0]*.25,sh[1]*.25);c.stroke();c.restore()}
 disc(c,h.tee[0],h.tee[1],13,'#0000002b');disc(c,h.tee[0],h.tee[1],10,t.turf2);
 for(const p of h.pipes||[]){const f=['#2fc7c0','#b05ce0','#f0a52e'][p.c];disc(c,...p.a,17,'#fff');disc(c,...p.a,14.5,f);disc(c,...p.a,10,'#14202a');disc(c,...p.b,15,'#fff');disc(c,...p.b,12.5,f);c.save();c.translate(...p.b);c.rotate(p.d);c.fillStyle='#fff';c.beginPath();c.moveTo(8,0);c.lineTo(-4,-6);c.lineTo(-4,6);c.fill();c.restore()}
 disc(c,...h.cup,CR+2,'#ffffffb0');disc(c,...h.cup,CR,'#17211d');c.restore();
 if(k===2){for(let i=0,P=h.out;i<P.length;i++){const A=P[i],B=P[(i+1)%P.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]),m=Math.max(1,Math.round(L/26)),ox=(B[1]-A[1])/L*5,oy=-(B[0]-A[0])/L*5,g=inside(P,(A[0]+B[0])/2+ox,(A[1]+B[1])/2+oy)?-1:1;for(let j=0;j<m;j++){const f=(j+.5)/m,x=A[0]+(B[0]-A[0])*f+ox*g,y=A[1]+(B[1]-A[1])*f+oy*g;disc(c,x,y,6,'#ffe27a55');disc(c,x,y,2.8,'#fff3c4')}}}}
/* everything that moves, under the ball */
function live(c,n,v,t){const h=RUPE[n],T=TEMA[n/6|0],sh=v.vec(5*v.s,7*v.s);c.setTransform(...v.m);c.lineCap='round';c.lineJoin='round';
 for(const z of h.zones||[]){const xs=z.p.map(p=>p[0]),ys=z.p.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  if(z.t==='water'){c.save();path(c,z.p);c.clip();c.strokeStyle=T.lava?'#ffd34d':'#8fc0ff';c.lineWidth=2;for(let y=y0+13,i=0;y<y1;y+=20,i++)for(let x=x0-40+(i%2)*22+(t*7%44);x<x1+20;x+=44){c.beginPath();if(v.rot){c.moveTo(x,y);c.quadraticCurveTo(x+5,y+6,x,y+12)}else{c.moveTo(x,y);c.quadraticCurveTo(x+6,y-5,x+12,y)}c.stroke()}c.restore()}
  if(z.t==='slope'){const g=Math.hypot(...z.g),d=Math.atan2(z.g[1],z.g[0]),o=t*g*.14%30;c.save();path(c,z.p);c.clip();c.strokeStyle=g>250?'#ffe27a':'#ffffff80';c.lineWidth=g>250?5:3.5;for(let x=x0-15;x<=x1+30;x+=30)for(let y=y0-15;y<=y1+30;y+=30){c.save();c.translate(x+Math.cos(d)*o,y+Math.sin(d)*o);c.rotate(d);c.beginPath();c.moveTo(-4,-7);c.lineTo(3,0);c.lineTo(-4,7);c.stroke();c.restore()}c.restore()}}
 for(const w of h.wells||[]){c.lineWidth=3;for(let i=0;i<3;i++){const f=(t*.7+i/3)%1;c.globalAlpha=(1-f)*.75;c.beginPath();c.arc(w.x,w.y,10+f*(w.r-10),0,TAU);c.strokeStyle='#e9fbff';c.stroke()}c.globalAlpha=1;disc(c,w.x,w.y,11,'#2c2327');disc(c,w.x,w.y,8,'#bff0fa');disc(c,w.x,w.y,3+Math.sin(t*6)*1.5,'#fff')}
 for(const m of h.movers||[]){const P=moverAt(m,t).p,[x,y]=P[0];c.fillStyle='#0003';path(c,P,...sh);c.fill();path(c,P);c.fillStyle='#8a5226';c.fill();c.fillStyle='#c98645';c.fillRect(x+3,y+3,m.w-6,m.h-6);c.fillStyle='#8a5226';for(let i=1;i<4;i++)c.fillRect(x+m.w*i/4-1,y+3,2,m.h-6)}
 for(const b of h.bumps||[]){const f=Math.max(0,1-(t-(b.f??-9))*5),r=b[2]+f*3;disc(c,b[0]+sh[0],b[1]+sh[1],b[2],'#0003');disc(c,b[0],b[1],r,'#fff');disc(c,b[0],b[1],r*.8,f?'#ffd34d':'#d92f52');disc(c,b[0],b[1],r*.42,'#fff')}}
function over(c,n,v,t,ball){const h=RUPE[n],sh=v.vec(5*v.s,7*v.s);c.setTransform(...v.m);
 for(const m of h.mills||[]){const A=arms(m,t);for(const[o,w,f]of[[1,9,'#0003'],[0,9,'#7b3f1d'],[0,5,'#fff6e2']]){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';for(const q of A){c.beginPath();c.moveTo(m.x+sh[0]*o,m.y+sh[1]*o);c.lineTo(q[0]+sh[0]*o,q[1]+sh[1]*o);c.stroke()}}disc(c,m.x,m.y,12,'#7b3f1d');disc(c,m.x,m.y,8.5,'#e4472f');disc(c,m.x-2,m.y-2,3,'#ffb09c')}
 /* the flag stands upright on screen and fades when the ball is close */
 c.save();c.translate(...h.cup);if(v.rot)c.rotate(-Math.PI/2);c.globalAlpha=ball&&Math.hypot(ball.x-h.cup[0],ball.y-h.cup[1])<55?.35:1;
 c.strokeStyle='#0004';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(22,12);c.stroke();c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-46);c.stroke();
 const w=Math.sin(t*3)*2;c.fillStyle='#e4472f';c.beginPath();c.moveTo(1,-47);c.quadraticCurveTo(13,-47+w,29,-38+w);c.quadraticCurveTo(13,-33-w,1,-29);c.fill();c.restore()}
function lopta(c,v,x,y,col,r=BR){const s=v.vec(2.5*v.s,3.5*v.s),l=v.vec(-2*v.s,-2.5*v.s),g=r/BR;disc(c,x+s[0]*g,y+s[1]*g,r,'#0005');disc(c,x,y,r+.8,'#23312b');disc(c,x,y,r,col);disc(c,x+l[0]*g,y+l[1]*g,r*.33,'#ffffffd0')}
