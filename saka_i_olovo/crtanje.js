'use strict';
/* Šaka i olovo: slaganje slike. scena() crta ulicu i sve na njoj, zaslon() trake i brojeve. */
const FN=v=>`${v}px Bungee,Impact,sans-serif`;
function pisi(c,s,x,y,v,b,o={}){c.font=FN(v);c.textAlign=o.a||'left';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=o.r??3;c.strokeStyle=OB;c.strokeText(s,x,y);c.fillStyle=b;c.fillText(s,x,y)}
const sjena=(c,x,y,r,z=0)=>{c.fillStyle='#05081488';c.beginPath();c.ellipse(x,POD+y,Math.max(4,r*(1-z/320)),Math.max(1.5,r*.24*(1-z/320)),0,0,TAU);c.fill()};
/* unaprijed ispečen sjaj za metke, da se ne slaže svaku sliku iznova */
const SJ={};function sj(c,x,y,r,b){let k=SJ[b];if(!k){k=SJ[b]=pl(64,64);const q=k.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,b);g.addColorStop(.35,b+'88');g.addColorStop(1,b+'00');q.fillStyle=g;q.fillRect(0,0,64,64)}c.globalCompositeOperation='lighter';c.drawImage(k,x-r,y-r,2*r,2*r);c.globalCompositeOperation='source-over'}
function dar(c,k,g,t){ // predmet na podu ili u uputama, oko 0,0
 if(ORUZJA[k]){const b=ORUZJA[k].b;sj(c,0,0,20,b);obl(c,[[-13,-9],[-5,-12],[5,-12],[13,-9],[9,8],[0,13],[-9,8]],b);if(!BL){c.fillStyle='#ffffff70';c.fillRect(-10,-9,20,2)}c.fillStyle=OB;c.font=FN(15);c.textAlign='center';c.textBaseline='middle';c.fillText(k=='P'?'P':k,0,0)}
 else if(k=='c'){c.save();c.rotate(-.5);oruzje(c,-10,0,Math.PI/2,'cij');c.restore()}
 else if(k=='m'){obl(c,[[-11,-7],[11,-7],[11,7],[-11,7]],'#6a4a30');kut(c,-4,-10,8,3,'#6a4a30',1);kr(c,0,0,3.4,'#ffd23f',1)}
 else{c.fillStyle=OB;c.beginPath();c.ellipse(0,5,15,6,0,0,TAU);c.fill();c.fillStyle='#f4efe2';c.beginPath();c.ellipse(0,4,13.4,4.8,0,0,TAU);c.fill();const B=[['#e8c46a','#b8482e'],['#e0a860','#6a3020'],['#f0dca0','#d89a3a'],['#d8a860','#3f7a3a'],['#f2c84a','#8a4a1a']][g];obl(c,[[-9,3],[-8,-4],[-2,-7],[5,-6],[9,-2],[9,3]],B[0],1.1);c.fillStyle=B[1];for(const[x,y]of[[-5,-3],[1,-5],[5,-2],[-1,0]])c.fillRect(x,y,3,2);c.strokeStyle='#ffffffa0';c.lineWidth=1;for(let i=0;i<2;i++){c.beginPath();c.moveTo(-3+i*6,-10);c.quadraticCurveTo(-6+i*6+Math.sin(t*4)*2,-14,-3+i*6,-18);c.stroke()}}}
function predmet(c,o){const x=o.tr>0?Math.sin(o.tr*70)*2:0;c.save();c.translate(o.x+x,POD+o.y);sjena(c,0,-POD,15);
 if(o.t=='bacva'){if(o.zapali>0)BL='#fff';obl(c,[[-11,-28],[11,-28],[12,-14],[11,0],[-11,0],[-12,-14]],'#c8362a');c.fillStyle='#8a221c';c.fillRect(-11,-21,22,2);c.fillRect(-11,-9,22,2);if(!BL){pol(c,'#ffd23f',[[0,-20],[6,-10],[-6,-10]]);c.fillStyle=OB;c.fillRect(-.8,-17,1.6,4)}c.fillStyle='#e8705a';c.beginPath();c.ellipse(0,-28,11,3,0,0,TAU);c.fill();BL=null}
 else if(o.t=='kanta'){obl(c,[[-10,-26],[10,-26],[8,0],[-8,0]],'#5a7a70');for(let i=-6;i<8;i+=4){c.fillStyle='#2f4a44';c.fillRect(i,-22,1.4,20)}obl(c,[[-12,-29],[12,-29],[12,-25],[-12,-25]],'#7a9a90')}
 else{kut(c,-13,-26,26,26,'#8a5c36');crta(c,-10,-23,10,-3,3,'#6a4226');for(const y of[-26,-3])kut(c,-13,y,26,3,'#b07a48',0);for(const q of[-13,10])kut(c,q,-26,3,26,'#a06a3c',0)}c.restore()}
function metakSl(c,b,t){const x=b.x,y=POD+b.y-b.z;c.save();c.translate(x,y);const d=zn(b.vx);
 if(b.k!='O')sjena(c,0,-POD+b.z,6,60);
 if(b.k=='z'){sj(c,0,0,12,'#ff5a5a');kr(c,0,0,3.6,'#ffe9d0',1.2)}
 else if(b.k=='torp'){c.scale(d,1);sj(c,-24,0,14,'#ffb04a');obl(c,[[-20,-4],[10,-4.6],[18,0],[10,4.6],[-20,4]],'#d8dee8');kut(c,-24,-6,6,12,'#b8322a',1);c.fillStyle='#ffd23f';c.fillRect(2,-4,4,8)}
 else if(b.k=='kuka'){c.restore();const e=b.e;c.setLineDash([4,2]);crta(c,e.x+e.dir*24,POD+e.y-56,x,y,3,'#c9d2de');c.setLineDash([]);c.save();c.translate(x,y);c.scale(d,1);c.strokeStyle=OB;c.lineWidth=7;c.beginPath();c.arc(0,0,8,-1.6,2.4);c.stroke();c.strokeStyle='#e8e2d2';c.lineWidth=4;c.stroke()}
 else if(b.k=='O'){const u=b.t/b.T;c.globalAlpha=1-u*.7;sj(c,0,0,9+u*17,u<.4?'#ffd27a':'#ff5a1a')}
 else if(b.k=='L'){sj(c,0,0,18,'#5dffc8');crta(c,-16,0,16,0,4,'#5dffc8');crta(c,-15,0,15,0,1.8,'#ffffff')}
 else if(b.k=='R'){c.scale(d,1);c.rotate(Math.atan2(-b.vz,Math.abs(b.vx))*1);sj(c,-13,0,13,'#ffb04a');obl(c,[[-9,-3],[5,-3],[10,0],[5,3],[-9,3]],'#e8e2d2',1);kut(c,-11,-5,4,10,'#d8352f',.8)}
 else{c.rotate(Math.atan2(b.vy-b.vz,b.vx));sj(c,0,0,10,ORUZJA[b.k].b);crta(c,-7,0,6,0,b.k=='P'?2.6:3.4,ORUZJA[b.k].b);crta(c,-3,0,6,0,1.4,'#ffffff')}
 c.restore()}
function usklicnik(c,x,y,t){c.save();c.translate(x,y);const s=1+Math.sin(t*26)*.12;c.scale(s,s);obl(c,[[-3.4,-14],[3.4,-14],[2,-3],[-2,-3]],'#ffe04a',1.6);kr(c,0,1.6,2.4,'#ffe04a',1.6);c.restore()}
function tko(c,G,e,t,dt){ // protivnik
 if(e.k=='l'||e.k=='c'||e.k=='t'||'KTJ'.includes(e.k)){sjena(c,e.x,e.y,e.k=='l'||e.k=='c'?12:e.k=='t'?18:e.k=='J'?60:62,e.z);
  if(e.k=='T'&&e.st=='cilja'){c.globalAlpha=.25+.15*Math.sin(t*30);c.fillStyle='#ff3b2e';c.fillRect(e.dir>0?e.x:G.cam,POD+e.y-20,e.dir>0?G.cam+G.VW-e.x:e.x-G.cam,40);c.globalAlpha=1}
  c.save();c.translate(e.x+(e.st=='rusi'?Math.sin(t*60)*2:0),POD+e.y-e.z);stroj(c,e,t);c.restore()}
 else{const K=izgled(e),dv=Math.hypot(e.vx||0,e.vy||0);e.f=(e.f||e.id)+dv*dt*.115/(K.vel||1);const P=pretopi(e,stavN(e,t),dt);
  if(e.st=='lezi'&&e.hp<=0&&e.s>.4&&Math.floor(t*16)%2)return;sjena(c,e.x,e.y,15*(K.vel||1)*Math.sqrt(K.sir||1),e.z);
  c.save();c.translate(e.x+(e.st=='rusi'?Math.sin(t*60)*2:0),POD+e.y-e.z);const z=e.z>2&&e.st!='pad'&&e.st!='bacen';
  lik(c,K,P,{dir:e.dir,bl:e.blj>0,t,or:e.k=='Y'?(e.nac=='metci'&&(e.st=='cilja'||e.st=='udar')?'P':'sab'):K.oru,stit:e.stit>0,zrak:z});
  if(V_zraka(e)){c.save();c.scale(e.dir,1);sj(c,e.k=='Z'?46:12,e.k=='Z'?-86:-70*(K.vel||1),12+e.s*14,'#ff5436');c.restore()}c.restore()}
 if(e.st=='cilja')usklicnik(c,e.x,POD+e.y-e.z-e.h-(e.k=='Z'?14:12),t)}
const V_zraka=e=>e.st=='cilja'&&(e.nac||e.V.nap)=='zraka';
function kranKl(c,G,e,t){c.fillStyle='#05081499';const u=e.st=='prati'||e.st=='najavi';c.beginPath();c.ellipse(e.kx,POD+e.ky,u?26:20,u?9:7,0,0,TAU);c.fill();if(u){c.strokeStyle=e.st=='najavi'?'#ff3b2e':'#ffd23f';c.lineWidth=2;c.beginPath();c.ellipse(e.kx,POD+e.ky,30,11,0,0,TAU);c.stroke()}c.save();c.translate(e.kx+(e.st=='najavi'?Math.sin(t*60)*2:0),POD+e.ky-e.kz);klijesta(c,e,t);c.restore()}
function auto(c,h,G,t){const y=POD+h.y;if(h.ax=='ceka'){c.globalAlpha=.3+.25*Math.sin(t*20);c.fillStyle='#ff3b2e';c.fillRect(G.cam,y-9,G.VW,18);c.globalAlpha=1;for(let i=0;i<3;i++)pol(c,'#ffd23f',[[G.cam+G.VW-20-i*16,y-7],[G.cam+G.VW-32-i*16,y],[G.cam+G.VW-20-i*16,y+7]]);return}if(typeof h.ax!='number')return;
 c.save();c.translate(h.ax,y);sjena(c,0,-POD+2,58);sj(c,-70,-14,46,'#ffe9a8');obl(c,[[-54,-6],[-54,-18],[-32,-23],[-18,-38],[22,-38],[36,-23],[52,-20],[54,-6]],'#d8352f',1.6);obl(c,[[-28,-23],[-16,-35],[0,-35],[0,-23]],'#1c2c48',.8);obl(c,[[4,-23],[4,-35],[20,-35],[31,-23]],'#1c2c48',.8);kut(c,-54,-13,108,3,'#f4efe2',0);for(const x of[-34,34]){kr(c,x,-6,9,'#1a1c26',1.4);kr(c,x,-6,4,'#c9d2de',0)}kut(c,-56,-18,5,5,'#fff2c0',.8);c.restore()}

function scena(c,G,Ku,A){
 const{t,dt,fx,tres,VW}=A,cam=G.cam,p=G.p,S=A.px/VH;
 c.setTransform(S,0,0,S,0,0);c.save();if(tres>0)c.translate(Math.sin(t*71)*tres*3,Math.cos(t*83)*tres*3);
 if(G.L.voz)c.translate(0,Math.sin(t*9)*.8);
 Ku.crtaj(c,cam,t);c.translate(-cam,0);
 // zamke na podu
 for(const h of G.H){if(h.t=='auto'||h.x<cam-40||h.x>cam+VW+40)continue;const y=POD+h.y;c.fillStyle='#0a0e1b';c.beginPath();c.ellipse(h.x,y,20,7,0,0,TAU);c.fill();if(h.t=='para'){for(let i=-2;i<3;i++)crta(c,h.x+i*6,y-4,h.x+i*6,y+4,1.6,h.naj?'#ff9a4a':'#5a6474')}else{c.strokeStyle=h.naj?'#ffe04a':'#4a7a9a';c.lineWidth=1.6;c.beginPath();for(let i=-3;i<4;i++)c.lineTo(h.x+i*5,y+(i%2?3:-3)*(h.naj?1+Math.sin(t*40)*.4:1));c.stroke()}
  if(h.naj)sj(c,h.x,y,22,h.t=='para'?'#ff7a2a':'#48b8ff')}
 for(const m of G.M){const u=m.t/m.T,y=POD+m.y;c.globalAlpha=.32;c.fillStyle='#ff3b2e';c.beginPath();c.ellipse(m.x,y,m.r*u,m.r*.4*u,0,0,TAU);c.fill();c.globalAlpha=1;c.strokeStyle='#ff5436';c.lineWidth=2;c.beginPath();c.ellipse(m.x,y,m.r,m.r*.4,0,0,TAU);c.stroke()}
 for(const v of G.V)if(v.r>0){const a=1-v.r/v.R;c.globalAlpha=a;for(const[w,b]of[[9,'#ff7a2a'],[3.5,'#fff0c0']]){c.strokeStyle=b;c.lineWidth=w;c.beginPath();c.ellipse(v.x,POD+v.y,v.r,v.r*.5,0,0,TAU);c.stroke()}c.globalAlpha=1}
 for(const e of G.E)if(V_zraka(e)&&(e.k=='Z'||e.s>.15)){c.globalAlpha=.3+.2*Math.sin(t*34);c.fillStyle='#ff3b2e';c.fillRect(e.dir>0?e.x+14:cam,POD+e.y-4,e.dir>0?cam+VW-e.x:e.x-14-cam,8);c.globalAlpha=1}
 // sve što stoji na ulici, od zida prema gledatelju
 const s=[];for(const o of G.O)if(o.x>cam-30&&o.x<cam+VW+30)s.push([o.y,()=>predmet(c,o)]);
 for(const e of G.E){s.push([e.st=='drzan'?p.y-.3:e.y,()=>tko(c,G,e,t,dt)]);if(e.k=='K')s.push([e.ky+.1,()=>kranKl(c,G,e,t)])}
 for(const d of G.D)s.push([d.y-.1,()=>{if(d.t>18&&Math.floor(t*8)%2)return;sjena(c,d.x,d.y,12,d.z);c.save();c.translate(d.x,POD+d.y-12-d.z-Math.sin(t*4+d.x)*1.5);dar(c,d.k,G.L.g,t);c.restore()}]);
 for(const b of G.B)s.push([b.y+.2,()=>metakSl(c,b,t)]);for(const h of G.H)if(h.t=='auto'&&h.ax!=null)s.push([h.y,()=>auto(c,h,G,t)]);
 for(const z of G.Z)s.push([z.y+.2,()=>{const x2=z.dir>0?cam+VW+10:cam-10,y=POD+z.y-z.z,u=z.t<z.T?.2:1;if(z.t<z.T)return;c.globalAlpha=.9;c.lineCap='butt';const yy=y+22;for(const[w,b]of[[z.w*2.4,'#ff3b2e55'],[z.w*1.3,'#ff5436'],[z.w*.55,'#fff0d8']])crta(c,z.x,y+3,x2,yy,w*(1+Math.sin(t*50)*.1),b);c.globalAlpha=1;sj(c,z.x,y,28,'#ff5436')}]);
 for(const m of G.M)if(m.sx!=null)s.push([m.y+.3,()=>{const u=m.t/m.T,rk=m.k=='raketa',x=m.sx+(m.x-m.sx)*u,y=POD+(m.sy+(m.y-m.sy)*u)-(m.sz*(1-u)+Math.sin(u*Math.PI)*(rk?130:44));c.save();c.translate(x,y);if(rk){c.rotate(u<.4?-.2:Math.PI/2);sj(c,-10,0,11,'#ffb04a');obl(c,[[-9,-3.4],[5,-3.4],[11,0],[5,3.4],[-9,3.4]],'#d8dee8',1.1)}else{c.rotate(t*9);kr(c,0,0,5,'#3a4430',1.4);sj(c,4,-5,8,'#ffb04a')}c.restore()}]);
 s.push([p.y,()=>{p.f=(p.f||0)+Math.hypot(p.vx,p.vy)*dt*(p.st=='trk'?.085:.115);const K=IZGLED[G.jun],P=pretopi(p,stavJ(G,p,t),dt);if(p.st=='lezi'&&p.hp<=0&&p.s>.5&&Math.floor(t*16)%2)return;
  sjena(c,p.x,p.y,15*Math.sqrt(K.sir||1),p.z);if(p.inv>.4&&p.st!='bijes'&&Math.floor(t*18)%2)c.globalAlpha=.45;c.save();c.translate(p.x,POD+p.y-p.z);const bj=p.st=='bijes';if(bj)sj(c,0,-36,58,'#ffb23d');
  const orO=p.st=='udar'||p.st=='let'||p.st=='drzi'||p.st=='koljeno'||p.st=='baca'||p.st=='pad'||p.st=='lezi';
  lik(c,K,P,{dir:bj?(Math.floor(p.s/.07)%2?1:-1):p.dir,bl:p.blj>0,t,zrak:p.z>2&&p.st!='pad',or:p.cijev>0&&!(p.puc>0)?'cij':orO?null:p.or});c.restore();c.globalAlpha=1}]);
 s.sort((a,b)=>a[0]-b[0]);for(const[,f]of s)f();
 for(const h of G.H)if(h.on&&h.x>cam-40&&h.x<cam+VW+40){const y=POD+h.y;if(h.t=='para')for(let i=0;i<7;i++){const u=(t*2.4+i/7)%1;c.globalAlpha=(1-u)*.6;c.fillStyle='#f4ece0';c.beginPath();c.arc(h.x+Math.sin(i*4+t*3)*7*u,y-u*70,5+u*13,0,TAU);c.fill()}else{sj(c,h.x,y-8,38,'#48b8ff');c.strokeStyle='#d8f4ff';c.lineWidth=1.8;for(let i=0;i<3;i++){c.beginPath();let X=h.x+(i-1)*13;c.moveTo(X,y);for(let q=1;q<6;q++)c.lineTo(X+Math.sin(t*90+q*9+i*5)*8,y-q*9);c.stroke()}}c.globalAlpha=1}
 for(const f of fx){c.save();f.d(c,f.t/f.T,f.t);c.restore()}
 c.restore();
 if(G.L.kisa){c.strokeStyle='#bcd8f040';c.lineWidth=1;c.beginPath();for(let i=0;i<54;i++){const x=((i*71.3+t*-190-cam*.6)%(VW+60)+VW+60)%(VW+60)-20,y=(i*47.7+t*560)%(VH+30)-20;c.moveTo(x,y);c.lineTo(x-5,y+15)}c.stroke()}}

function traka(c,x,y,w,h,u,b,b2,zad){R(c,OB,x-1.5,y-1.5,w+3,h+3);R(c,'#3a1420',x,y,w,h);if(zad>u)R(c,'#fff0c0',x,y,w*zad,h);if(u>0){gr(c,x,y,w*u,h,b,b2);R(c,'#ffffff60',x,y+1,w*u,1.6)}}
function zaslon(c,G,A){
 const{t,VW,li,lr,S}=A,p=G.p,x=li+8,K=IZGLED[G.jun];A.hz=A.hz==null?1:Math.max(p.hp/p.mhp,A.hz-A.dt*.5);
 R(c,OB,x-1.5,6.5,33,33);gr(c,x,8,30,30,GRADOVI[G.L.g].b2,tam(GRADOVI[G.L.g].b2,.6));c.save();c.beginPath();c.rect(x,8,30,30);c.clip();c.translate(x+14,27);c.scale(1.35,1.35);R(c,K.ma,-9,8,19,8);glava(c,K,t);c.restore();
 traka(c,x+36,9,118,9,p.hp/p.mhp,p.hp<p.mhp*.3?'#ff8a5a':'#ffe04a',p.hp<p.mhp*.3?'#e02a2a':'#ff9a2a',A.hz);
 const pun=G.bijes>=100;traka(c,x+36,22,84,4.5,G.bijes/100,pun&&Math.floor(t*8)%2?'#ffffff':'#ff7a5a','#e02a4a');if(pun)pisi(c,'BIJES!',x+124,24.5,7.5,'#ffd23f',{r:2.4});
 pisi(c,`${K.n||G.J.n} ×${G.ziv}`,x+36,34.5,8.5,'#fbeedb',{r:2.6});
 const O=ORUZJA[p.or];c.save();c.translate(x+10,52);c.scale(.62,.62);dar(c,p.or,0,t);c.restore();pisi(c,`${Math.floor(p.nab)}`,x+21,52.5,11,p.nab<1?'#ff5a5a':O.b,{r:2.8});c.font=FN(11);const nw=c.measureText(`${Math.floor(p.nab)}`).width;pisi(c,O.n,x+26+nw,53,7,'#fbeedb',{r:2.4});if(p.cijev>0)pisi(c,`Cijev ${p.cijev}`,x+3,67,8,'#c9d2de',{r:2.4});
 pisi(c,String(G.bod).padStart(6,'0'),VW-lr-46,16,12,'#fbeedb',{a:'right'});
 const sf=G.E.filter(e=>e.V.boss&&e.st!='ulaz');if(sf.length){const w=Math.min(190,VW*.36),X=VW/2-w/2+22;sf.forEach((e,i)=>{pisi(c,e.V.n,X,34+i*21,9,'#ff9a7a',{r:2.8});traka(c,X,41+i*21,w,6,e.hp/e.mhp,'#ff7a5a','#c01a2a')})}
 else if(G.metaT>0&&G.meta&&!G.meta.V.ne){const e=G.meta,X=x+162;pisi(c,e.V.n,X,13,8.5,'#fbeedb',{r:2.6});traka(c,X,20,64,4.5,Math.max(0,e.hp/e.mhp),'#ff9a7a','#d02a3a')}
 if(G.kom>2){const s=1+Math.max(0,G.komT-2.25)*2.4;c.save();c.translate(VW-lr-14,64);c.scale(s,s);pisi(c,`${G.kom}×`,0,0,G.kom>=G.L.kom?25:20,G.kom>=G.L.kom?'#ffd23f':'#fbeedb',{a:'right',r:4});c.restore();pisi(c,'NIZ',VW-lr-14,81,8,'#fbeedb',{a:'right',r:2.6});R(c,OB,VW-lr-55,88,42,3.4);R(c,'#ffd23f',VW-lr-54,89,40*G.komT/2.4,1.6)}
 if(!G.brava&&!G.over&&!G.L.voz&&G.val>0&&G.pau<=.4&&Math.floor(t*3)%3){const X=VW-lr-70,Y=118;pisi(c,'DALJE',X-4,Y,17,'#ffd23f',{a:'right',r:4});obl(c,[[X,Y-7],[X+20,Y-7],[X+20,Y-15],[X+40,Y],[X+20,Y+15],[X+20,Y+7],[X,Y+7]],'#ffd23f',1.8)}}
