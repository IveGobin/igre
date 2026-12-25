// Crtanje: auti, staza, efekti i HUD.
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),t=f<0?0:255,p=Math.abs(f);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.round((t-v)*p+v)).join()+')'};
const SHAPE=[
 {L:38,B:19,r:7,nose:.86,tail:.9,cx:-4,cl:19,cw:.8,str:0},
 {L:42,B:19,r:6,nose:.8,tail:.9,cx:-4,cl:18,cw:.78,str:1,sp:1},
 {L:47,B:23,r:4,nose:.92,tail:.98,cx:3,cl:13,cw:.84,bed:1,bar:1},
 {L:45,B:21,r:8,nose:.7,tail:.92,cx:-5,cl:18,cw:.72,str:2,sp:1},
 {L:49,B:23,r:5,nose:.9,tail:.94,cx:-7,cl:16,cw:.74,str:1,scoop:1,bar:1},
 {L:48,B:22,r:9,nose:.52,tail:.96,cx:-3,cl:17,cw:.6,str:2,sp:2,fin:1}];
// Auto gleda udesno; svjetlo dolazi odozgo lijevo
function drawCar(g,type,col,o={}){
 const s=SHAPE[type],L=s.L/2,B=s.B/2,R=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 for(const x of[-L+5,L-13])for(const y of[-B-1.2,B-2.6])R(x,y,8.5,3.8,1,'#141416');
 if(s.fin)for(const y of[-B,B-2.6])R(L-9,y,8,2.6,1,shade(col,-.45));
 const body=()=>{g.beginPath();g.moveTo(-L+3,-B*s.tail);g.lineTo(L*.35,-B);g.quadraticCurveTo(L-2,-B*.98,L,-B*s.nose+2);g.quadraticCurveTo(L+2,0,L,B*s.nose-2);g.quadraticCurveTo(L-2,B*.98,L*.35,B);g.lineTo(-L+3,B*s.tail);g.quadraticCurveTo(-L,B*s.tail,-L,B*s.tail-3);g.lineTo(-L,-B*s.tail+3);g.quadraticCurveTo(-L,-B*s.tail,-L+3,-B*s.tail);g.closePath()};
 const gr=g.createLinearGradient(0,-B,0,B);gr.addColorStop(0,shade(col,.35));gr.addColorStop(.25,col);gr.addColorStop(.75,shade(col,-.12));gr.addColorStop(1,shade(col,-.45));
 body();g.fillStyle=gr;g.fill();g.save();body();g.clip();
 const lk=o.look,pt=lk?lk.p:0,c2=lk?lk.c2:shade(col,.8);
 if(pt)pattern(g,pt,L,B,c2,R);
 if(!pt&&s.str==1)R(-L,-3.2,s.L+2,6.4,0,shade(col,.78));if(!pt&&s.str==2){R(-L,-4.6,s.L+2,2.6,0,shade(col,.8));R(-L,2,s.L+2,2.6,0,shade(col,.8))}
 g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=.6;g.beginPath();g.moveTo(L*.62,-B);g.quadraticCurveTo(L*.7,0,L*.62,B);g.moveTo(s.cx-s.cl/2-3,-B);g.lineTo(s.cx-s.cl/2-3,B);g.stroke();g.restore();
 g.strokeStyle=shade(col,-.6);g.lineWidth=.8;body();g.stroke();
 if(s.bed)R(-L+2.5,-B+3,L+s.cx-s.cl/2-5,s.B-6,1.5,'#26262a');
 if(s.scoop&&!(lk&&lk.dec)){R(L*.3,-4,9,8,2,'#1d1d21');R(L*.3+2,-2.6,5,2,.5,'#8d9199');R(L*.3+2,.8,5,2,.5,'#8d9199')}
 const cw=B*s.cw,x0=s.cx-s.cl/2,x1=s.cx+s.cl/2;
 g.fillStyle='#16202a';g.beginPath();g.moveTo(x0-2.5,-cw*.86);g.lineTo(x1-1,-cw);g.quadraticCurveTo(x1+5,0,x1-1,cw);g.lineTo(x0-2.5,cw*.86);g.closePath();g.fill();
 g.fillStyle='rgba(190,230,255,.55)';g.beginPath();g.moveTo(x1-1,-cw+1);g.quadraticCurveTo(x1+3.6,-cw*.4,x1+3,-1);g.lineTo(x1-1.4,-1);g.closePath();g.fill();
 R(x0+1,-cw*.82,s.cl-6,cw*1.64,2.5,shade(col,.08));R(x0+2,-cw*.72,s.cl-8,2,1,shade(col,.5));
 if(s.sp){R(-L-1.5,-B-1,s.sp==2?6:4.5,s.B+2,1,shade(col,-.4));R(-L-1,-B-.5,1.4,s.B+1,.5,shade(col,.3))}
 for(const y of[-1,1]){R(L-3.5,y*(B*s.nose-3.6)-1.5,3.4,3,1,'#fff7d0');R(-L+.2,y*(B*s.tail-4)-1.7,1.8,3.4,.6,'#e3202a');
  R(L-8,y*(B*.42)-.9,11,1.8,.5,'#2a2b30');R(L+1,y*(B*.42)-.5,2.4,1,.2,'#0b0b0d')}
 if(lk&&lk.dec)decal(g,lk.dec,L*.5,0,Math.min(4.6,B*.46),c2);
 if(lk&&lk.num){const rx=(x0+1+x1-5)/2;g.fillStyle='#fff';g.beginPath();g.arc(rx,0,5.4,0,7);g.fill();g.save();g.translate(rx,0);g.rotate(Math.PI/2);g.fillStyle='#17171a';g.font='800 8px "Barlow Condensed",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(lk.num,0,.5);g.restore()}
 if(o.cop){R(x0+3,-6,3.4,5.6,1,'#e8202f');R(x0+3,.4,3.4,5.6,1,'#2f7bff')}
 if(s.bar)R(L-.5,-B*.8,2.6,B*1.6,1,'#4b4e55');
 if(o.spikes){g.fillStyle='#d5dae0';for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(L,i*2.8-1.4);g.lineTo(L+7,i*2.8);g.lineTo(L,i*2.8+1.4);g.fill()}}
}
function pattern(g,p,L,B,c,R){
 if(p===2)R(-L,-3.2,L*2+2,6.4,0,c);if(p===3){R(-L,-4.8,L*2+2,3,0,c);R(-L,1.8,L*2+2,3,0,c)}if(p===4){R(-L,-B,L*2+2,3.4,0,c);R(-L,B-3.4,L*2+2,3.4,0,c)}
 g.fillStyle=c;if(p===5)for(let x=-L-B;x<L+B;x+=11){g.beginPath();g.moveTo(x,-B);g.lineTo(x+5,-B);g.lineTo(x+5+B,B);g.lineTo(x+B,B);g.fill()}
 if(p===6)for(let i=0;i<14;i++)for(let j=0;j<6;j++)if((i+j)&1)g.fillRect(-L+i*4,-B+j*4,4,4);
 if(p===7){for(const[q,h]of[[c,1],['#ffd23f',.6]]){g.fillStyle=q;g.beginPath();g.moveTo(L+3,-B);for(let i=0;i<=6;i++){const y=-B+i*B/3;g.lineTo(L*.55-(i%2?0:1)*L*.75*h,y);if(i<6)g.lineTo(L*(.75-.1*h),y+B/6)}g.lineTo(L+3,B);g.fill()}}}
function decal(g,d,x,y,r,c){g.save();g.translate(x,y);g.rotate(Math.PI/2);g.scale(r/5,r/5);g.lineWidth=1;g.strokeStyle='rgba(0,0,0,.55)';g.fillStyle=c;const P=a=>{g.beginPath();a.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();g.stroke();g.fill()};
 if(d===1)P(Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,q=i%2?2.1:5;return[Math.cos(a)*q,Math.sin(a)*q]}));
 if(d===2)P([[1.5,-5],[-3,.8],[-.3,.8],[-1.500,5],[3,-1],[.4,-1]]);
 if(d===3){g.beginPath();g.arc(0,-1,4.2,0,7);g.rect(-2.2,1.500,4.4,3.300);g.stroke();g.fill();g.fillStyle='#17171a';for(const q of[-1.700,1.700]){g.beginPath();g.arc(q,-1,1.200,0,7);g.fill()}g.fillRect(-.3,2.600,.6,2.200)}
 if(d===4)P([[-4.500,3.500],[-4.800,-2.800],[-2,.2],[0,-4.500],[2,.2],[4.800,-2.800],[4.500,3.500]]);
 if(d===5)for(const[q,w]of[[5,c],[3.500,'#d3202f'],[1.900,c],[.8,'#d3202f']]){g.fillStyle=w;g.beginPath();g.arc(0,0,q,0,7);g.fill()}g.restore()}
const SPR={};let sprN=0;
function carSpr(type,col,sp,wreck,look,cop){const k=type+col+(sp?1:0)+(wreck?1:0)+(cop?'c':'')+(look?JSON.stringify(look):'');if(!SPR[k]&&++sprN>90){for(const q in SPR)delete SPR[q];sprN=0}if(SPR[k])return SPR[k];const c=mk(288,160),g=c.getContext('2d');g.translate(144,80);g.scale(4,4);drawCar(g,type,wreck?'#2b2725':col,{spikes:sp,look,cop});
 if(wreck){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(10,8,8,.55)';for(let i=0;i<14;i++){g.beginPath();g.arc(Math.sin(i*7)*20,Math.cos(i*5)*9,3+i%4,0,7);g.fill()}}return SPR[k]=c}
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
function arenaFloor(g,r){const A=ARENA,bx=(e)=>{g.beginPath();g.roundRect(A.cx-A.hw-e,A.cy-A.hh-e,(A.hw+e)*2,(A.hh+e)*2,A.r+e)};
 g.save();g.translate(10,14);bx(12);g.fillStyle='rgba(0,0,0,.35)';g.fill();g.restore();bx(12);g.fillStyle='#26262a';g.fill();bx(5);g.lineWidth=9;g.strokeStyle='#e9e7e0';g.stroke();g.setLineDash([30,30]);g.strokeStyle='#cf2130';g.stroke();g.setLineDash([]);bx(0);g.fillStyle='#8d8780';g.fill();g.save();bx(0);g.clip();
 for(let i=0;i<260;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';g.beginPath();g.ellipse(A.cx+(r()*2-1)*A.hw,A.cy+(r()*2-1)*A.hh,20+r()*90,12+r()*50,r()*3,0,7);g.fill()}
 g.strokeStyle='rgba(20,18,18,.16)';g.lineWidth=5;for(let i=0;i<46;i++){const x=A.cx+(r()*2-1)*A.hw,y=A.cy+(r()*2-1)*A.hh,a=r()*6,q=60+r()*140;for(const o of[0,15]){g.beginPath();g.arc(x,y,q+o,a,a+.8+r());g.stroke()}}
 g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=6;g.beginPath();g.arc(A.cx,A.cy,190,0,7);g.stroke();bx(-60);g.setLineDash([40,30]);g.stroke();g.setLineDash([]);g.restore();
 for(const[x,y,R]of A.pil){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+12,y+15,R,0,7);g.fill();for(let k=0;k<2;k++){const N=Math.round(R*(k?.6:1)/8),q=R*(k?.52:.82);for(let a=0;a<N;a++){const b=a/N*6.283,X=x+Math.cos(b)*q,Y=y+Math.sin(b)*q,z=Math.min(15,R*.26);g.fillStyle=a%2?'#d8d4cb':'#c22a35';g.beginPath();g.arc(X,Y,z,0,7);g.fill();g.fillStyle='#1d1d20';g.beginPath();g.arc(X,Y,z*.72,0,7);g.fill();g.fillStyle='#55555c';g.beginPath();g.arc(X,Y,z*.34,0,7);g.fill()}}g.fillStyle='#3d3c42';g.beginPath();g.arc(x,y,R*.3,0,7);g.fill()}}
function paintTrack(tr,S,seed){
 const c=mk(WW*S,WH*S),g=c.getContext('2d'),t=tr.th,r=rng(seed*7919+13),P=tr.pts,n=tr.n;g.scale(S,S);
 g.fillStyle=t.g;g.fillRect(0,0,WW,WH);
 for(let i=0;i<420;i++){g.globalAlpha=.5;g.fillStyle=t.g2;g.beginPath();g.ellipse(r()*WW,r()*WH,20+r()*90,10+r()*50,r()*3,0,7);g.fill()}
 g.globalAlpha=.35;for(let i=0;i<2600;i++){g.fillStyle=r()<.5?shade(t.g,-.3):shade(t.g,.3);g.fillRect(r()*WW,r()*WH,2+r()*3,1.5+r()*2)}g.globalAlpha=1;
 if(tr.def.th==='grad'){g.strokeStyle='#4a4e60';g.lineWidth=2;for(let x=0;x<WW;x+=46){g.beginPath();g.moveTo(x,0);g.lineTo(x,WH);g.stroke()}for(let y=0;y<WH;y+=46){g.beginPath();g.moveTo(0,y);g.lineTo(WW,y);g.stroke()}}
 if(tr.def.th==='luka'){const w=g.createLinearGradient(0,WH-215,0,WH);w.addColorStop(0,'#1f6f86');w.addColorStop(1,'#144a63');g.fillStyle='#c9cbc4';g.fillRect(0,WH-190,WW,12);g.fillStyle=w;g.fillRect(0,WH-178,WW,178);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let i=0;i<120;i++){const x=r()*WW,y=WH-165+r()*150;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+12,y-5,x+26,y);g.stroke()}}
 const path=(o=0)=>{g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x+p.nx*o,p.y+p.ny*o));g.closePath()};g.lineJoin='round';
 if(tr.open)arenaFloor(g,r);else{
 const Q=tr.sc&&tr.sc.pts,bp=(o=0)=>{g.beginPath();Q.forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x+p.nx*o,p.y+p.ny*o))};
 // sjena ograde, ograda, pijesak; ispuna briše ogradu na ulazima u prečac
 if(Q){g.save();g.translate(7,9);bp();g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=SCW*2+18;g.stroke();g.restore();bp();g.strokeStyle='#26262a';g.lineWidth=SCW*2+18;g.stroke()}
 g.save();g.translate(7,9);path();g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=LIM*2+18;g.stroke();g.restore();
 path();g.strokeStyle='#26262a';g.lineWidth=LIM*2+18;g.stroke();
 const fence=f=>{for(const s of[-1,1]){f(s);g.lineWidth=8;g.strokeStyle='#e9e7e0';g.stroke();g.setLineDash([26,26]);g.strokeStyle='#cf2130';g.stroke();g.setLineDash([])}};
 fence(s=>path(s*(LIM+4)));if(Q)fence(s=>bp(s*(SCW+4)));
 path();g.strokeStyle=t.sh;g.lineWidth=LIM*2-2;g.stroke();if(Q){bp();g.lineWidth=SCW*2-2;g.stroke();for(const o of[-14,14]){bp(o);g.strokeStyle='rgba(0,0,0,.17)';g.lineWidth=13;g.stroke()}}
 g.globalAlpha=.4;for(let i=0;i<n*9;i++){const p=P[Math.floor(r()*n)],o=(r()<.5?-1:1)*(ROAD+4+r()*28);g.fillStyle=shade(t.sh,r()<.5?-.25:.25);g.beginPath();g.arc(p.x+p.nx*o+r()*18-9,p.y+p.ny*o+r()*18-9,1+r()*2.4,0,7);g.fill()}g.globalAlpha=1;
 path();g.strokeStyle=shade(t.road,-.3);g.lineWidth=ROAD*2+8;g.stroke();path();g.strokeStyle=t.road;g.lineWidth=ROAD*2;g.stroke();
 // istrošena linija, zakrpe, pukotine
 g.globalAlpha=.13;for(const o of[-24,24]){path(o);g.strokeStyle='#000';g.lineWidth=22;g.stroke()}g.globalAlpha=1;
 for(let i=0;i<n*5;i++){const p=P[Math.floor(r()*n)],o=(r()*2-1)*(ROAD-5);g.fillStyle=r()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.14)';g.fillRect(p.x+p.nx*o+r()*14,p.y+p.ny*o+r()*14,2,2)}
 for(let i=0;i<26;i++){const p=P[Math.floor(r()*n)],o=(r()*2-1)*36;g.save();g.translate(p.x+p.nx*o,p.y+p.ny*o);g.rotate(Math.atan2(p.ty,p.tx));g.fillStyle='rgba(0,0,0,.16)';g.fillRect(-20,-9,24+r()*34,14+r()*12);g.restore()}
 for(const s of[-1,1]){path(s*(ROAD-5));g.lineWidth=2.6;g.strokeStyle=t.line;g.globalAlpha=.75;g.stroke()}
 path();g.setLineDash([24,30]);g.lineWidth=3;g.globalAlpha=.55;g.stroke();g.setLineDash([]);g.globalAlpha=1;
 // rubnjaci u zavojima
 for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];if(Math.abs(p.k)>.0022)for(const s of[-1,1])for(let h=0;h<2;h++){const m=h/2,x=p.x+(q.x-p.x)*m+p.nx*s*(ROAD+3),y=p.y+(q.y-p.y)*m+p.ny*s*(ROAD+3);g.save();g.translate(x,y);g.rotate(Math.atan2(p.ty,p.tx));g.fillStyle=h?'#efeee8':'#cf2130';g.fillRect(0,-5,tr.ds/2+2.5,10);g.restore()}}
 // cilj i startna mjesta
 {const p=P[0];g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(p.ty,p.tx));for(let a=0;a<3;a++)for(let b=-6;b<6;b++){g.fillStyle=(a+b)&1?'#fff':'#17171a';g.fillRect(a*10-15,b*10.33,10,10.33)}g.restore()}
 for(let s=0;s<4;s++){const p=P[n-5-s*4],o=s%2?28:-28;g.save();g.translate(p.x+p.nx*o,p.y+p.ny*o);g.rotate(Math.atan2(p.ty,p.tx));g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(10,-17);g.lineTo(30,-17);g.lineTo(30,17);g.lineTo(10,17);g.stroke();g.restore()}
 for(let i=0;i<n;i+=Math.round(n/7)){const p=P[(i+9)%n];if(Math.abs(p.k)<.002){g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(p.ty,p.tx));g.fillStyle='rgba(255,255,255,.5)';for(const o of[-28,28]){g.beginPath();g.moveTo(26,o);g.lineTo(4,o-10);g.lineTo(4,o-3);g.lineTo(-20,o-3);g.lineTo(-20,o+3);g.lineTo(4,o+3);g.lineTo(4,o+10);g.fill()}g.restore()}}
 for(const q of tr.pud){const ice=t.w==='snow';g.fillStyle=ice?'#b9dcec':'rgba(38,62,78,.9)';g.beginPath();g.ellipse(q.x,q.y,q.r*1.15,q.r*.8,q.i,0,7);g.fill();g.fillStyle=ice?'rgba(255,255,255,.75)':'rgba(150,195,215,.55)';g.beginPath();g.ellipse(q.x-5,q.y-5,q.r*.55,q.r*.2,q.i,0,7);g.fill()}
 for(const j of tr.jumps){const p=P[j.i];g.save();g.translate(p.x+p.nx*j.off,p.y+p.ny*j.off);g.rotate(Math.atan2(p.ty,p.tx));g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-16,-22,48,54);const q=g.createLinearGradient(-22,0,22,0);q.addColorStop(0,'#8c7a5e');q.addColorStop(1,'#e9d3a6');g.fillStyle=q;g.fillRect(-22,-27,44,54);g.fillStyle='#2a2622';for(const o of[-14,0,14]){g.beginPath();g.moveTo(-12,o-6);g.lineTo(6,o);g.lineTo(-12,o+6);g.lineTo(-7,o);g.fill()}g.fillStyle='#fff';g.fillRect(19,-27,4,54);g.restore()}
 if(tr.cross.length){const X=tr.def.rail;for(let y=0;y<WH;y+=14){const on=tr.cross.some(c=>Math.abs(c.y-y)<LIM+24);g.fillStyle=on?'#4d443c':(y%28?'#6d6459':'#766c60');g.fillRect(X-25,y,50,14);g.fillStyle=on?'#64584c':'#46362a';g.fillRect(X-21,y+3,42,on?10:7)}for(const o of[-13,13]){g.fillStyle='#2b2b2f';g.fillRect(X+o-3,0,6,WH);g.fillStyle='#c9ced3';g.fillRect(X+o-2,0,2.500,WH)}}
 }
 // kulise
 const put=[];const free=(x,y,R)=>{if(tr.open&&Race.prototype.sdf(x,y).d<R+26)return false;if(tr.def.rail&&Math.abs(x-tr.def.rail)<R+32)return false;if(tr.sc)for(const p of tr.sc.pts)if((p.x-x)**2+(p.y-y)**2<(SCW+20+R)**2)return false;if(x<R*.4||y<R*.4||x>WW-R*.4||y>WH-R*.4)return false;if(tr.def.th==='luka'&&y>WH-200-R)return false;if(!tr.open)for(let i=0;i<n;i+=2){const p=P[i];if((p.x-x)**2+(p.y-y)**2<(LIM+20+R)**2)return false}for(const q of put)if((q.x-x)**2+(q.y-y)**2<((q.R+R)*.92)**2)return false;return true};
 const SZ={kont:44,hala:95,sanduk:17,stijena:34,kaktus:16,drvo:34,bor:28,kuca:50,zgrada:78,bara:46,tribina:74};
 for(let i=0;i<5200&&put.length<430;i++){const k=t.items[Math.floor(r()*4)],R=SZ[k]*(.75+r()*.5),x=r()*WW,y=r()*WH;if(free(x,y,R))put.push({k,x,y,R,v:r(),w:r()})}
 put.sort((a,b)=>a.y-b.y);tr.lamps=[];
 const box=(x,y,w,h,H,top,side)=>{g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+H,y+h+H*.8);g.lineTo(x+w+H,y+h+H*.8);g.lineTo(x+w+H,y+H*.8);g.lineTo(x+w,y);g.fill();g.fillStyle=side;g.fillRect(x,y+h-H*.5,w,H*.5);g.fillStyle=top;g.fillRect(x,y-H*.5,w,h);g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.5;g.strokeRect(x+1,y-H*.5+1,w-2,h-2)};
 for(const q of put){const{k,x,y,R,v,w}=q;
  if(k==='drvo'||k==='bor'){const tc=t.tc;g.fillStyle='rgba(0,0,0,.27)';g.beginPath();g.ellipse(x+R*.35,y+R*.4,R*.95,R*.85,0,0,7);g.fill();
   if(k==='bor')for(let l=0;l<3;l++){g.fillStyle=shade(tc,l*.16-.1);g.beginPath();for(let a=0;a<18;a++){const rr=R*(1-l*.29)*(a%2?.72:1),b=a/18*6.283+l+v*6;g.lineTo(x-l*2+Math.cos(b)*rr,y-l*3+Math.sin(b)*rr)}g.fill();if(tr.def.th==='snijeg'){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(x-l*2-R*.12,y-l*3-R*.15,R*(.42-l*.1),0,7);g.fill()}}
   else for(let l=0;l<3;l++){g.fillStyle=shade(tc,l*.14-.12+v*.08);for(let a=0;a<7;a++){const b=a/7*6.283+v*6,d=R*(.52-l*.17);g.beginPath();g.arc(x-l*R*.1+Math.cos(b)*d,y-l*R*.12+Math.sin(b)*d,R*(.46-l*.1),0,7);g.fill()}}}
  else if(k==='stijena'){const pg=(s,dx,dy,f)=>{g.fillStyle=f;g.beginPath();for(let a=0;a<8;a++){const b=a/8*6.283+v,rr=R*s*(.72+.28*Math.abs(Math.sin(a*2.3+v*9)));g.lineTo(x+dx+Math.cos(b)*rr,y+dy+Math.sin(b)*rr*.85)}g.fill()};const rc=t.rc||'#777';pg(1,R*.25,R*.3,'rgba(0,0,0,.28)');pg(1,0,0,shade(rc,-.25));pg(.8,-R*.1,-R*.12,rc);pg(.42,-R*.2,-R*.24,shade(rc,.25))}
  else if(k==='kaktus'){g.strokeStyle='rgba(0,0,0,.25)';g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(x,y+R);g.lineTo(x+R*1.3,y+R*1.5);g.stroke();for(const[c1,l]of[['#3d6b35',9],['#5a8e4b',4]]){g.strokeStyle=c1;g.lineWidth=l;g.beginPath();g.moveTo(x,y+R);g.lineTo(x,y-R);g.moveTo(x,y+R*.3);g.lineTo(x-R*.7,y+R*.2);g.lineTo(x-R*.7,y-R*.4);g.moveTo(x,y);g.lineTo(x+R*.7,y-R*.1);g.lineTo(x+R*.7,y-R*.7);g.stroke()}g.lineCap='butt'}
  else if(k==='bara'){g.fillStyle='#22363a';g.beginPath();g.ellipse(x,y,R,R*.6,v*3,0,7);g.fill();g.fillStyle='#3d5f63';g.beginPath();g.ellipse(x-4,y-4,R*.7,R*.35,v*3,0,7);g.fill();g.strokeStyle='#8a9a55';g.lineWidth=2;for(let a=0;a<9;a++){const b=a*.7+v*5;g.beginPath();g.moveTo(x+Math.cos(b)*R,y+Math.sin(b)*R*.6);g.lineTo(x+Math.cos(b)*R+4,y+Math.sin(b)*R*.6-13);g.stroke()}}
  else if(k==='kont'){const c1=['#b8452f','#2f6d9a','#d19a2c','#3f7f5c','#8b8f95'][Math.floor(v*5)],rot=w>.5,W=rot?34:80,H=rot?80:34;box(x-W/2,y-H/2,W,H,18,c1,shade(c1,-.45));g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=2;for(let a=6;a<(rot?H:W);a+=8){g.beginPath();rot?(g.moveTo(x-W/2,y-H/2-9+a),g.lineTo(x+W/2,y-H/2-9+a)):(g.moveTo(x-W/2+a,y-H/2-9),g.lineTo(x-W/2+a,y+H/2-9));g.stroke()}}
  else if(k==='sanduk'){box(x-13,y-13,26,26,10,'#b98a4e','#6e4d26');g.strokeStyle='#6e4d26';g.lineWidth=2;g.beginPath();g.moveTo(x-12,y-17);g.lineTo(x+12,y+7);g.stroke()}
  else if(k==='hala'||k==='kuca'){const W=R*1.45,H=R*1.05,c1=k==='kuca'?['#a5452f','#8f5a3a'][v>.5?1:0]:['#7e8a92','#a8a293'][v>.5?1:0];box(x-W/2,y-H/2,W,H,k==='kuca'?22:30,c1,'#d9cfbb');const yy=y-H/2-(k==='kuca'?11:15);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-W/2,yy+H/2,W,H/2);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-W/2,yy+H/2-1.5,W,3);if(k==='hala')for(let a=0;a<4;a++){g.fillStyle='#cfe4ea';g.fillRect(x-W/2+W*(.1+a*.22),yy+H*.14,W*.13,H*.2)}}
  else if(k==='zgrada'){const W=R*1.3,H=R*1.15,c1=['#5d6076','#6d5a68','#4f6472','#77705f'][Math.floor(v*4)],hh=34+w*34;box(x-W/2,y-H/2,W,H,hh,c1,shade(c1,-.5));for(let a=6;a<W-8;a+=11)for(let b=5;b<hh*.5-7;b+=10){g.fillStyle=r()<.55?'#ffd98a':'#23252f';g.fillRect(x-W/2+a,y+H/2-hh*.5+b,6,6)}g.fillStyle=shade(c1,-.25);g.fillRect(x-W*.3,y-H/2-hh*.5+10,W*.25,H*.25);g.fillStyle=shade(c1,.3);g.beginPath();g.arc(x+W*.22,y-hh*.5,R*.13,0,7);g.fill();if(v>.7){g.fillStyle=['#e5304a','#1fc6b8','#ff9f2e'][Math.floor(w*3)];g.fillRect(x-W*.35,y+H/2-hh*.5-5,W*.7,7)}}
  else if(k==='tribina'){const W=R*1.5,H=R*.95;box(x-W/2,y-H/2,W,H,16,'#c9c5bd','#6b6762');for(let a=5;a<W-5;a+=6)for(let b=5;b<H-5;b+=7){g.fillStyle=['#e5304a','#fff','#2f78d1','#f3c33b','#26262a','#e0a27e'][Math.floor(r()*6)];g.beginPath();g.arc(x-W/2+a+r()*2,y-H/2-8+b,2.3,0,7);g.fill()}}
 }
 for(let i=0;i<n;i+=13){const p=P[i],s=(i/13)%2?1:-1;tr.lamps.push([p.x+p.nx*s*(LIM+12),p.y+p.ny*s*(LIM+12)])}
 if(t.night)for(const[x,y]of tr.lamps){g.fillStyle='#17181d';g.beginPath();g.arc(x,y,6,0,7);g.fill();g.fillStyle='#ffe7ae';g.beginPath();g.arc(x-1,y-1,3.5,0,7);g.fill()}
 tr.cv=c;tr.S=S;
 const M=mk(260,190),m=M.getContext('2d');m.scale(260/WW,190/WH);m.lineJoin='round';m.beginPath();if(tr.open)m.roundRect(ARENA.cx-ARENA.hw,ARENA.cy-ARENA.hh,ARENA.hw*2,ARENA.hh*2,ARENA.r);else{if(tr.sc)tr.sc.pts.forEach((p,i)=>m[i?'lineTo':'moveTo'](p.x,p.y));P.forEach((p,i)=>m[i?'lineTo':'moveTo'](p.x,p.y));m.closePath()}m.strokeStyle='rgba(10,10,12,.75)';m.lineWidth=200;m.stroke();m.strokeStyle='#fff';m.lineWidth=85;m.stroke();m.fillStyle='#e0202f';if(!tr.open)m.fillRect(P[0].x-50,P[0].y-90,100,180);tr.mini=M;
 return tr}
const trackCache={};
function getTrack(i){if(trackCache[i])return trackCache[i];for(const k in trackCache)delete trackCache[k];const small=matchMedia('(pointer:coarse)').matches;return trackCache[i]=paintTrack(buildTrack(trackDef(i)),small?1:1.3,i+1)}
const glow=(r,a)=>{const c=mk(r*2,r*2),g=c.getContext('2d'),q=g.createRadialGradient(r,r,0,r,r,r);q.addColorStop(0,`rgba(255,255,255,${a})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,r*2,r*2);return c};
const G1=glow(64,1),CONE=(()=>{const c=mk(200,140),g=c.getContext('2d'),q=g.createRadialGradient(0,70,4,0,70,195);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,62);g.lineTo(200,8);g.lineTo(200,132);g.lineTo(0,78);g.fill();return c})();
class View{
 constructor(cv){this.cv=cv;this.g=cv.getContext('2d');this.p=[];this.cam={x:0,y:0};this.shake=0;this.msg=[];this.lt=mk(8,8);this.fit()}
 fit(){const d=Math.min(devicePixelRatio||1,2),r=this.cv.getBoundingClientRect();this.w=r.width||innerWidth;this.h=r.height||innerHeight;this.d=d;this.cv.width=this.w*d;this.cv.height=this.h*d;this.z=clamp(Math.sqrt(this.w*this.h/(1020*640)),.55,2.2)}
 start(race){this.r=race;this.ghost=null;this.p=[];this.msg=[];this.shake=0;const f=race.player||race.cars[0];this.cam={x:f.x,y:f.y};this.skid=race.tr.cv.getContext('2d')}
 part(o){if(this.p.length<420)this.p.push(o)}
 say(t,c='#fff'){this.msg.unshift({t,c,l:2.6});this.msg.length=Math.min(this.msg.length,3)}
 stamp(x,y,a,f){const g=this.skid,S=this.r.tr.S;g.save();g.setTransform(S,0,0,S,0,0);g.translate(x,y);g.rotate(a);f(g);g.restore()}
 events(play){const R=this.r,me=R.player;for(const e of R.ev){const near=Math.hypot(e.x-this.cam.x,e.y-this.cam.y),v=clamp(1.15-near/900,0,1),mine=me&&e.car===me.id;
  if(e.t==='shot'){this.part({k:'f',x:e.x,y:e.y,vx:0,vy:0,l:.05,m:.05,s:9,c:'#ffe9a0'});play('shot',v*(mine?.7:.45))}
  if(e.t==='hit'){for(let i=0;i<3;i++)this.part({k:'s',x:e.x,y:e.y,vx:Math.random()*260-130,vy:Math.random()*260-130,l:.2,m:.2,s:1.6,c:'#ffd45e'});if(v)play('hit',v*.4)}
  if(e.t==='spark'&&Math.random()<.5)this.part({k:'s',x:e.x,y:e.y,vx:Math.random()*200-100,vy:Math.random()*200-100,l:.25,m:.25,s:1.6,c:'#ffd45e'});
  if(e.t==='crash'){for(let i=0;i<9;i++)this.part({k:'s',x:e.x,y:e.y,vx:Math.random()*380-190,vy:Math.random()*380-190,l:.35,m:.35,s:2,c:i%2?'#ffd45e':'#fff'});play('crash',v*clamp(e.f,.2,1));if(mine)this.shake=Math.max(this.shake,e.f*9)}
  if(e.t==='boom'){const b=e.big?1.5:1;for(let i=0;i<26*b;i++){const a=Math.random()*6.3,s=Math.random()*210*b;this.part({k:'e',x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.35+Math.random()*.5,m:.85,s:(8+Math.random()*15)*b})}for(let i=0;i<14;i++)this.part({k:'d',x:e.x,y:e.y,vx:Math.random()*600-300,vy:Math.random()*600-300,l:.7,m:.7,s:3,c:'#1c1a1a',a:Math.random()*6});
   this.stamp(e.x,e.y,Math.random()*6,g=>{for(let i=0;i<10;i++){g.fillStyle='rgba(12,9,8,.2)';g.beginPath();g.ellipse(Math.random()*16-8,Math.random()*16-8,(12+Math.random()*24)*b,(10+Math.random()*16)*b,i,0,7);g.fill()}});play('boom',v);if(v>.3)this.shake=Math.max(this.shake,13*v)}
  if(e.t==='kill'){const q=R.cars[e.who],b=R.cars[e.by];this.say(b&&b!==q?`${b.name} uništava: ${q.name}`:`${q.name} je izvan utrke`,b===me?'#6ff0e2':'#ff9d92')}
  if(e.t==='elim')this.say(`Ispada: ${R.cars[e.who].name}`,'#ffd45e');
  if(e.t==='cop'){this.say('Stiže nova patrola!','#8fc4ff');play('siren',.6)}
  if(e.t==='rocket')play('rocket',v*.8);if(e.t==='hiss')play('hiss',v*.7);if(e.t==='shield')play('shield',v*.7);if(e.t==='ting'&&Math.random()<.5){play('hit',v*.3);this.part({k:'s',x:e.x+Math.random()*40-20,y:e.y+Math.random()*40-20,vx:0,vy:0,l:.2,m:.2,s:2,c:'#9fe4ff'})}
  if(e.t==='jump'&&mine)play('jump',.6);if(e.t==='land'){for(let i=0;i<8;i++)this.part({k:'m',x:e.x,y:e.y,vx:Math.random()*160-80,vy:Math.random()*160-80,l:.5,m:.5,s:7,c:'#cfc4b0'});if(mine){this.shake=Math.max(this.shake,5);play('crash',.35)}}
  if(e.t==='splash'){for(let i=0;i<9;i++)this.part({k:'d',x:e.x,y:e.y,vx:Math.random()*260-130,vy:Math.random()*260-130,l:.35,m:.35,s:2.500,c:e.oil?'#1b1720':'#bfe0ee'});play('splash',v*.5)}
  if(e.t==='pick'&&mine){play('pick',.7);this.say({cash:`+$${TIERS[R.tier].cash}`,ammo:'Municija',turbo:'Turbo',fix:'Popravak'}[e.k],'#6ff0e2')}
  if(e.t==='drop'&&mine)play('drop',.6);
  if(e.t==='lap'&&mine){play('lap',.6);if(e.lap<R.laps&&R.laps<99)this.say(e.lap===R.laps-1?'Zadnji krug!':`Krug ${e.lap+1} od ${R.laps}`)}}
  R.ev.length=0}
 draw(dt,play=()=>{},hud=true){
  const g=this.g,R=this.r,T=R.tr,th=T.th;this.events(play);
  const f=R.player||[...R.cars].filter(c=>c.hp>0).sort((a,b)=>b.prog-a.prog)[0]||R.cars[0],k=1-Math.exp(-dt*5.5);
  this.cam.x+=(f.x+f.vx*.34-this.cam.x)*k;this.cam.y+=(f.y+f.vy*.34-this.cam.y)*k;
  const z=this.z,hw=this.w/2/z,hh=this.h/2/z;let cx=hw*2>WW?WW/2:clamp(this.cam.x,hw,WW-hw),cy=hh*2>WH?WH/2:clamp(this.cam.y,hh,WH-hh);
  this.shake*=Math.exp(-dt*7);const calm=matchMedia('(prefers-reduced-motion:reduce)').matches?0:1;cx+=(Math.random()-.5)*this.shake*calm;cy+=(Math.random()-.5)*this.shake*calm;
  const D=this.d;g.setTransform(D,0,0,D,0,0);g.fillStyle=th.g2;g.fillRect(0,0,this.w,this.h);
  const cam=()=>g.setTransform(D*z,0,0,D*z,D*(this.w/2-cx*z),D*(this.h/2-cy*z));cam();
  const x0=Math.max(0,cx-hw-2),y0=Math.max(0,cy-hh-2),x1=Math.min(WW,cx+hw+2),y1=Math.min(WH,cy+hh+2),S=T.S;
  g.drawImage(T.cv,x0*S,y0*S,(x1-x0)*S,(y1-y0)*S,x0,y0,x1-x0,y1-y0);
  const now=performance.now()/1000;
  const IC={cash:['#2fae6a','$'],ammo:['#e8a020','M'],turbo:['#2f8fe0','T'],fix:['#e0303c','+']};
  for(const it of R.items)if(it.t<=0){const b=Math.sin(now*4+it.i)*2,[c,l]=IC[it.k];g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(it.x+5,it.y+8,13,9,0,0,7);g.fill();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.roundRect(it.x-13,it.y-13+b,26,26,6);g.fill();g.stroke();g.fillStyle='#fff';g.font='800 20px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(l,it.x,it.y+1+b)}
  for(const m of R.mines){g.fillStyle='#17171a';g.beginPath();g.arc(m.x,m.y,8,0,7);g.fill();g.strokeStyle='#6c6f76';g.lineWidth=2;g.stroke();g.fillStyle=(now*4|0)%2?'#ff3d3d':'#6a1515';g.beginPath();g.arc(m.x,m.y,3.2,0,7);g.fill()}
  for(const m of R.oil){g.globalAlpha=Math.min(1,m.l/2);g.fillStyle='#15121a';g.beginPath();for(let a=0;a<9;a++){const b=a*.698,q=20+9*Math.sin(a*2.3+m.seed*9);g.lineTo(m.x+Math.cos(b)*q,m.y+Math.sin(b)*q*.85)}g.fill();g.fillStyle='rgba(150,110,220,.4)';g.beginPath();g.ellipse(m.x-5,m.y-6,9,4,.5,0,7);g.fill();g.globalAlpha=1}
  if(this.ghost&&R.player){const G=this.ghost.g,t=R.player.lapT*20,i=Math.floor(t)*3;if(R.player.fly&&i+5<G.length){const f=t%1,q=j=>G[i+j]+(G[i+3+j]-G[i+j])*f;g.save();g.globalAlpha=.45;g.translate(q(0),q(1));g.rotate(G[i+2]/100+angd((G[i+5]-G[i+2])/100)*f);g.drawImage(carSpr(R.player.type,'#dff6ff'),-36,-20,72,40);g.restore()}}
  for(const c of R.cars){if(c.gone)continue;if(c.smoke>0)for(let q=0;q<2;q++)this.part({k:'m',x:c.x-Math.cos(c.a)*24+Math.random()*20-10,y:c.y-Math.sin(c.a)*24+Math.random()*20-10,vx:Math.random()*50-25,vy:Math.random()*50-25,l:1.9,m:1.9,s:24,c:'#d5d8dc',o:.75});if(c.hp>0&&R.t>0&&c.air<=0){if((Math.abs(c.vl)>62||c.brk&&c.vf>150)&&!c.offr)this.stamp(c.x,c.y,c.a,q=>{q.fillStyle=th.w==='snow'?'rgba(40,50,60,.12)':'rgba(8,8,10,.17)';const st=Math.max(6,Math.abs(c.vf)*dt+1);q.fillRect(-15-st,-10,st+3,4);q.fillRect(-15-st,6,st+3,4)});
    if((c.offr&&c.vf>90||Math.abs(c.vl)>95)&&Math.random()<.5)this.part({k:'m',x:c.x-Math.cos(c.a)*18,y:c.y-Math.sin(c.a)*18,vx:c.vx*.15,vy:c.vy*.15,l:.6,m:.6,s:7,c:c.offr?th.sh:'#d9d9d9'});
    if(c.on)for(const s of[-5,5])this.part({k:'e',x:c.x-Math.cos(c.a)*25-Math.sin(c.a)*s,y:c.y-Math.sin(c.a)*25+Math.cos(c.a)*s,vx:c.vx*.4-Math.cos(c.a)*120,vy:c.vy*.4-Math.sin(c.a)*120,l:.16,m:.3,s:c.nitro?9:6,b:1});
    if(c.hp<c.max*.4&&Math.random()<.5*(1-c.hp/c.max))this.part({k:'m',x:c.x,y:c.y,vx:c.vx*.2,vy:c.vy*.2-10,l:.9,m:.9,s:8,c:'#2a2828'})}
   else if(c.hp<=0){if(Math.random()<.35)this.part({k:'m',x:c.x+Math.random()*16-8,y:c.y+Math.random()*10-5,vx:8,vy:-28,l:1.3,m:1.3,s:10,c:'#1d1b1b'});if(Math.random()<.4)this.part({k:'e',x:c.x+Math.random()*20-10,y:c.y+Math.random()*12-6,vx:0,vy:-30,l:.35,m:.5,s:7})}
   const hi=c.air>0?Math.sin(Math.PI*c.air/c.airT):0;c.hi=hi;g.save();g.translate(c.x+4+hi*24,c.y+6+hi*32);g.rotate(c.a);g.fillStyle='rgba(0,0,0,.33)';const s=SHAPE[c.type];g.beginPath();g.roundRect(-s.L/2,-s.B/2,s.L,s.B,6);g.fill();g.restore()}
  for(const c of R.cars){if(c.gone)continue;g.save();g.translate(c.x,c.y);g.scale(1+c.hi*.32,1+c.hi*.32);g.rotate(c.a+(c.hp>0?clamp(c.vl*.0006,-.12,.12):0));g.drawImage(carSpr(c.type,c.col,c.spikes,c.hp<=0,c.look,c.cop),-36,-20,72,40);if(c.brk&&c.hp>0){g.fillStyle='rgba(255,40,40,.75)';g.fillRect(-SHAPE[c.type].L/2-3,-8,4,5);g.fillRect(-SHAPE[c.type].L/2-3,3,4,5)}g.restore()}
  for(const c of R.cars)if(!c.gone&&c.hp>0){if(c.cop){const b=(now*5+c.id|0)%2;g.globalAlpha=.5;g.fillStyle=b?'#ff2b3d':'#2f7bff';g.beginPath();g.arc(c.x-Math.cos(c.a)*5,c.y-Math.sin(c.a)*5,17,0,7);g.fill();g.globalAlpha=1}
   if(c.shield>0){g.globalAlpha=c.shield<1&&(now*10|0)%2?.3:.85;g.strokeStyle='#8fe0ff';g.lineWidth=3;g.beginPath();g.arc(c.x,c.y,36,0,7);g.stroke();g.globalAlpha*=.25;g.fillStyle='#8fe0ff';g.fill();g.globalAlpha=1}
   if(c.nem&&R.t>0){g.fillStyle='#ff5a52';g.beginPath();g.moveTo(c.x,c.y-42);g.lineTo(c.x-8,c.y-54);g.lineTo(c.x+8,c.y-54);g.fill()}}
  for(const q of R.rock){g.save();g.translate(q.x,q.y);g.rotate(q.a);g.fillStyle='#e9e9ec';g.fillRect(-9,-2.500,15,5);g.fillStyle='#e0202f';g.beginPath();g.moveTo(6,-2.500);g.lineTo(12,0);g.lineTo(6,2.500);g.fill();g.fillRect(-10,-5,4,10);g.restore();this.part({k:'e',x:q.x-Math.cos(q.a)*12,y:q.y-Math.sin(q.a)*12,vx:0,vy:0,l:.22,m:.35,s:6});this.part({k:'m',x:q.x-Math.cos(q.a)*14,y:q.y-Math.sin(q.a)*14,vx:0,vy:0,l:.6,m:.6,s:5,c:'#ddd'})}
  if(T.cross.length)this.trainDraw(g,R,T,now,play);
  g.strokeStyle='#fff2b0';g.lineWidth=2;g.beginPath();for(const b of R.bul){g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.018,b.y-b.vy*.018)}g.stroke();
  this.p=this.p.filter(p=>{p.l-=dt;if(p.l<=0)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*3;p.vy*=1-dt*3;const q=p.l/p.m;
   if(p.k==='e'){g.fillStyle=p.b?(q>.4?'#bdf4ff':'#3fa7ff'):q>.7?'#fff3b8':q>.45?'#ffb02e':q>.22?'#e8481c':'#3a2a26';g.globalAlpha=Math.min(1,q*2.2);g.beginPath();g.arc(p.x,p.y,p.s*(1.35-q*.6),0,7);g.fill()}
   else if(p.k==='m'){g.globalAlpha=q*(p.o||.42);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.s*(2-q),0,7);g.fill()}
   else if(p.k==='d'){g.globalAlpha=Math.min(1,q*2);g.fillStyle=p.c;g.fillRect(p.x-p.s,p.y-p.s/2,p.s*2,p.s)}
   else{g.globalAlpha=1;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.s,0,7);g.fill()}return true});g.globalAlpha=1;
  if(th.night)this.night(th.night,cx,cy);
  g.setTransform(D,0,0,D,0,0);if(th.w)this.weather(th.w,cx,cy,now);
  if(hud){cam();g.textAlign='center';g.font='700 15px "Barlow Condensed",sans-serif';for(const c of R.cars)if(c!==R.player&&c.hp>0&&!c.gone){g.fillStyle='rgba(12,12,14,.7)';g.fillRect(c.x-20,c.y-37,40,5);g.fillStyle=c.hp>c.max*.35?'#fff':'#ff5a52';g.fillRect(c.x-19,c.y-36,38*c.hp/c.max,3);if(R.t<2){g.fillStyle='#fff';g.fillText(c.name,c.x,c.y-46)}}
   g.setTransform(D,0,0,D,0,0);this.hud(R,dt)}}
 trainDraw(g,R,T,now,play){const X=T.def.rail,f=R.train(),ph=((R.t-TRAIN.t0)%TRAIN.per+TRAIN.per)%TRAIN.per;let near=false;
  for(const c of T.cross){const w=R.crossAt(c,0),warn=R.t>TRAIN.t0-3&&(ph>w.a-2.500&&ph<w.b||ph-TRAIN.per>w.a-2.500);if(warn&&Math.hypot(X-this.cam.x,c.y-this.cam.y)<600)near=true;for(const sx of[-1,1])for(const sy of[-1,1]){const x=X+sx*44,y=c.y+sy*(LIM+24);g.fillStyle='#17171a';g.fillRect(x-11,y-6,22,12);const b=(now*4|0)%2;for(const q of[0,1]){g.fillStyle=warn&&b===q?'#ff3b3b':'#5a1c1c';g.beginPath();g.arc(x-5+q*10,y,4,0,7);g.fill()}}}
  if(near&&now-(this.bell||0)>.45){this.bell=now;play('bell',.4)}
  if(f===null||f<-20||f-TRAIN.len>WH+40)return;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X-12,f-TRAIN.len+16,48,TRAIN.len);
  for(let k=0;k<5;k++){const y=f-(k+1)*112+4,c=k?['#8a3b2c','#3d6470','#8b7434','#5b5f66'][k-1]:'#d9a21b';g.fillStyle='#17171a';g.fillRect(X-22,y,44,106);g.fillStyle=c;g.fillRect(X-20,y+2,40,102);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(X-20,y+2,6,102);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X+13,y+2,7,102);if(k)for(let j=1;j<6;j++)g.fillRect(X-20,y+2+j*17,40,2);else{g.fillStyle='#1c2a33';g.fillRect(X-15,y+76,30,16);g.fillStyle='#fff6c9';g.fillRect(X-17,y+99,8,5);g.fillRect(X+9,y+99,8,5);g.fillStyle='#26262a';g.fillRect(X-9,y+14,18,44)}}}
 night(a,cx,cy){const q=6,L=this.lt,w=Math.ceil(this.w/q),h=Math.ceil(this.h/q);if(L.width!==w||L.height!==h){L.width=w;L.height=h}const g=L.getContext('2d'),z=this.z/q;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.fillStyle=`rgba(9,10,28,${a})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';g.setTransform(z,0,0,z,w/2-cx*z,h/2-cy*z);
  for(const[x,y]of this.r.tr.lamps)if(Math.abs(x-cx)<this.w&&Math.abs(y-cy)<this.h){g.globalAlpha=.75;g.drawImage(G1,x-130,y-130,260,260)}
  g.globalAlpha=.95;for(const c of this.r.cars){if(c.gone)continue;g.drawImage(G1,c.x-55,c.y-55,110,110);if(c.hp>0){g.save();g.translate(c.x,c.y);g.rotate(c.a);g.drawImage(CONE,14,-105,320,210);g.restore()}else g.drawImage(G1,c.x-110,c.y-110,220,220)}
  for(const p of this.p)if(p.k==='e'||p.k==='f')g.drawImage(G1,p.x-50,p.y-50,100,100);g.globalAlpha=1;
  const o=this.g;o.setTransform(this.d,0,0,this.d,0,0);o.imageSmoothingEnabled=true;o.drawImage(L,0,0,w*q,h*q)}
 weather(k,cx,cy,t){const g=this.g,w=this.w+60,h=this.h+60,N=Math.round(w*h/9000);g.lineWidth=1.2;g.strokeStyle='rgba(200,220,235,.4)';g.fillStyle=k==='snow'?'rgba(255,255,255,.9)':'rgba(255,226,170,.35)';g.beginPath();
  for(let i=0;i<N;i++){const s=.7+(i%7)/9,vx=k==='rain'?-160:k==='snow'?-60:-340,vy=k==='rain'?900:k==='snow'?90:30;let x=(i*137.5+t*vx*s-cx*this.z)%w,y=(i*71.3+t*vy*s-cy*this.z)%h;if(x<0)x+=w;if(y<0)y+=h;x-=30;y-=30;if(k==='rain'){g.moveTo(x,y);g.lineTo(x-3,y+17*s)}else{const r=k==='snow'?1+s*1.6:1.3;g.moveTo(x+r,y);g.arc(x,y,r,0,7)}}k==='rain'?g.stroke():g.fill()}
 hud(R,dt){const g=this.g,W=this.w,H=this.h,me=R.player,F=(s,w=800)=>g.font=`italic ${w} ${s}px "Barlow Condensed",sans-serif`,sm=Math.min(W,H)<480,u=sm?.74:1;
  const T=(t,x,y,c='#fff',al='left')=>{g.textAlign=al;g.textBaseline='alphabetic';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='rgba(16,15,18,.85)';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
  if(me){const o=R.order(),pos=o.indexOf(me)+1,x=14,top=sm?58:66;
   const ty=R.type,lx=ty==='bijeg'||ty==='duh'?x:x+66*u;if(lx>x){F(62*u);T(pos+'.',x,top+48*u)}
   F(24*u);T(ty==='arena'?`Još ${fmt(Math.max(0,R.limit-R.t)).slice(0,-3)}`:ty==='elim'?`Krug ${Math.max(1,me.lap+1)}`:ty==='duh'?(me.fly?fmt(me.lapT):'Zalet do cilja'):`Krug ${clamp(me.lap+1,1,R.laps)}/${R.laps}`,lx,top+22*u);
   F(20*u,600);T(ty==='arena'?`Uništeno: ${me.kills}`:ty==='elim'?'Zadnji ispada':ty==='duh'?(this.ghost?'Rekord '+fmt(this.ghost.t):'Još nema rekorda'):fmt(Math.max(0,me.lapT)),lx,top+46*u,'#d9dade');
   F(17*u,700);if(ty!=='duh')o.forEach((c,i)=>{const y=top+76*u+i*24*u;g.fillStyle='rgba(20,19,23,.72)';g.fillRect(x,y-16*u,150*u,21*u);g.fillStyle=c.col;g.fillRect(x,y-16*u,6*u,21*u);g.fillStyle='#e0202f';g.fillRect(x+6*u,y+3*u,144*u*c.hp/c.max,2*u);g.fillStyle=c.hp<=0?'#8b8b92':c===me?'#6ff0e2':'#fff';g.textAlign='left';g.fillText(`${ty==='bijeg'?'':i+1+'  '}${c.name}`.slice(0,22),x+12*u,y)});
   const mw=(sm?112:180),mh=mw*190/260,mx=W-mw-12,my=sm?56:62;g.globalAlpha=.92;g.drawImage(R.tr.mini,mx,my,mw,mh);g.globalAlpha=1;for(const c of R.cars){if(c.gone)continue;g.fillStyle=c.hp<=0?'#555':c.cop&&(performance.now()/200|0)%2?'#ff3b4b':c.col;g.strokeStyle=c===me?'#6ff0e2':'#111';g.lineWidth=2;g.beginPath();g.arc(mx+c.x/WW*mw,my+c.y/WH*mh,c===me?5.5:4.5,0,7);g.fill();g.stroke()}
   const touch=document.body.classList.contains('touch'),bw=Math.min(touch?150:210,W*.28),bx=touch?W/2-bw/2:14,by=touch?H-70:H-84;
   [['Oklop',me.hp/me.max,me.hp<me.max*.3?'#ff4a42':'#fff'],['Turbo',me.turbo/100,'#19c7b9'],['Meci',me.ammo/100,'#ffb02e']].forEach(([l,v,c],i)=>{const y=by+i*24;g.fillStyle='rgba(20,19,23,.78)';g.beginPath();g.moveTo(bx+6,y-16);g.lineTo(bx+bw+6,y-16);g.lineTo(bx+bw,y+4);g.lineTo(bx,y+4);g.fill();g.fillStyle=c;g.fillRect(bx+4,y-2,(bw-6)*v,4);F(15,700);g.textAlign='left';g.fillStyle='#fff';g.fillText(l,bx+10,y-4);if(i===2){g.textAlign='right';g.fillText(`Mine ${me.mines}`,bx+bw-4,y-4)}});
   if(!touch)me.sp.forEach((w,i)=>{const W2=WEAPONS[w.k],X=bx+i*(bw/2+2),y=by-46;g.fillStyle='rgba(20,19,23,.78)';g.fillRect(X,y,bw/2-2,24);g.fillStyle=w.n?W2.c:'#55535c';g.fillRect(X,y,24,24);F(17,800);g.textAlign='center';g.fillStyle='#17171a';g.fillText(W2.s,X+12,y+18);g.textAlign='left';g.fillStyle=w.n?'#fff':'#8b8b92';g.fillText(`${w.n}${touch?'':'  '+(i?'V':'C')}`,X+31,y+18)});
   if(!touch){F(56);T(Math.round(Math.max(0,me.vf)*.52)+'',W-62,H-22,'#fff','right');F(20,600);T('km/h',W-14,H-22,'#d9dade','right')}
   if(me.hp>0&&!me.done){const d=R.tr.open||me.br?0:me.vx*R.tr.pts[me.i].tx+me.vy*R.tr.pts[me.i].ty;if(d<-40){F(44*u);T('Krivi smjer!',W/2,H*.32,'#ff5a52','center')}}
   else{F(64*u);T(me.elim?'Ispao si!':me.hp<=0?'Uništen!':ty==='bijeg'?'Pobjegao si!':R.timeUp?'Vrijeme je isteklo!':me.last?'Zadnji preživjeli!':`${pos}. mjesto`,W/2,H*.36,me.hp<=0?'#ff5a52':'#fff','center')}}
  if(R.t<.9){const n=Math.ceil(-R.t);F(110*u);T(R.t<0?(n>3?'':n):'Kreni!',W/2,H*.4,R.t<0?'#fff':'#6ff0e2','center')}
  this.msg=this.msg.filter(m=>(m.l-=dt)>0);this.msg.forEach((m,i)=>{g.globalAlpha=Math.min(1,m.l*2);F(28*u);T(m.t,W/2,(sm?70:96)+i*32*u,m.c,'center')});g.globalAlpha=1}
}
const fmt=s=>`${Math.floor(s/60)}:${(s%60).toFixed(2).padStart(5,'0').replace('.',',')}`;
