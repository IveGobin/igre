'use strict';
/* Prebačaj: crtanje. Teren se jednom oboji u platno, krateri se iz njega brišu; sve ostalo su oblici po sličici */
const INK='#1c1a24';
const TEME=[
 {n:'Ravnica',nebo:['#5fb4e6','#fbe6b0'],sunce:['#fff3c4',.74,.2,70],sl:['#b9cf9a','#8db36d','#5f8f4e'],trava:'#7cc142',trava2:'#4c8f30',zem:[150,98,56],zem2:[108,66,42],kam:[186,146,98],voda:'#3f86b8',oblak:'#ffffff',dek:'topola',brda:0},
 {n:'Krš',nebo:['#2f8fd8','#bfe9f5'],sunce:['#ffffff',.2,.17,54],sl:['#c9d6e2','#a3b6c6','#7f9a94'],trava:'#9fb653',trava2:'#6c8a3b',zem:[222,208,182],zem2:[166,146,124],kam:[246,238,220],voda:'#1590a8',oblak:'#ffffff',dek:'cempres',brda:1},
 {n:'Velebit zimi',nebo:['#6b86c4','#f3d9e2'],sunce:['#fff0e2',.8,.3,60],sl:['#c6cde6','#9aa8cf','#6f80ad'],trava:'#ffffff',trava2:'#c4d9ee',zem:[112,116,142],zem2:[74,76,104],kam:[152,158,182],voda:'#3c5f94',oblak:'#f6eef6',dek:'smreka',brda:2,snijeg:1},
 {n:'Pijesci',nebo:['#e8743c','#ffd98a'],sunce:['#fff2b8',.5,.42,96],sl:['#f0ae66','#d98a4c','#b3663c'],trava:'#ffd577',trava2:'#e8a94a',zem:[224,154,78],zem2:[172,98,54],kam:[244,190,112],voda:'#7d4a5c',oblak:'#ffe3b0',dek:'grm',brda:0},
 {n:'Otoci u suton',nebo:['#3b2f78','#f58a7a'],sunce:['#ffd9a0',.62,.52,80],sl:['#94609a','#6b4688','#46336e'],trava:'#4fb58a',trava2:'#2d7d6c',zem:[176,120,112],zem2:[112,70,92],kam:[214,160,140],voda:'#2a3f86',oblak:'#f7a99a',dek:'bor',brda:1}];
const EK=[{b:'#e5412d',t:'#a02320',s:'#ff8a66',n:'#ffd9cc'},{b:'#2f7de0',t:'#1b4c9c',s:'#7fbcff',n:'#d2e8ff'}];
const platno=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

function obojiTeren(P){
 const c=platno(W,H),g=c.getContext('2d'),I=g.createImageData(W,H),D=I.data,T=P.T,S=P.S,B=g.createImageData(W,H),m=TEME[P.cfg.tema],r=slucaj(P.cfg.seme+9),hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),ta=hex(m.trava),tb=hex(m.trava2),ink=hex(INK);
 const N=128,sum=new Float32Array(N*N);for(let i=0;i<N*N;i++)sum[i]=r();
 const nz=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,q=(i,j)=>sum[((b+j)&127)*N+((a+i)&127)];return lin(lin(q(0,0),q(1,0),u),lin(q(0,1),q(1,1),u),v)};
 for(let x=0;x<W;x++){let dub=0;const vl=6+nz(x*.16,3)*9;for(let y=0;y<H;y++){const i=y*W+x;if(S[i]){const f=.34+nz(x*.07,y*.1)*.16;for(let j=0;j<3;j++)B.data[i*4+j]=m.zem2[j]*f+8;B.data[i*4+3]=255}if(!T[i]){dub=0;continue}dub++;
  const k=i*4;let c;const rub=!T[i-2]||!T[i+2]||y<2||!T[i-W*2]||(y<H-2&&!T[i+W*2]);
  if(rub)c=ink;else if(dub<vl+3&&dub<18)c=dub<vl*.55+2?ta:tb;
  else{const sl=nz(x*.012,y*.03)*3+y*.011,a=sl-Math.floor(sl),n=nz(x*.09,y*.09),kv=nz(x*.05+40,y*.075+11);let q=cl(a<.12?.95:.25+a*.45+(n-.5)*.35,0,1);c=[0,1,2].map(j=>lin(m.zem[j],m.zem2[j],q));
   if(kv>.79)c=kv>.82?m.kam:m.zem2;const s=dub<34?.72+dub/34*.28:1;const f=s*(1-cl((y-640)/900,0,.35));c=[c[0]*f,c[1]*f,c[2]*f]}
  D[k]=c[0];D[k+1]=c[1];D[k+2]=c[2];D[k+3]=255}}
 P.dno=platno(W,H);P.dno.getContext('2d').putImageData(B,0,0);g.putImageData(I,0,0);
 // vlati preko ruba
 g.strokeStyle=m.trava;g.lineWidth=2.4;g.lineCap='round';for(let x=6;x<W;x+=5+r()*9){const y=tlo(P,x,0);if(y>H-60)continue;g.beginPath();g.moveTo(x,y-1);g.lineTo(x+(r()-.5)*6,y-(m.snijeg?1:3)-r()*5);g.stroke()}
 // krajolik na površini
 P.dekor=[];for(let x=70;x<W-70;x+=34+r()*95){const y=tlo(P,x,0);if(y<P.voda-14&&Math.abs(tlo(P,x+9,0)-tlo(P,x-9,0))<20)P.dekor.push({x,y:y+3,s:.7+r()*.65,k:r()<.2?'grm':m.dek,f:r()})}
 P.plt=c;P.pg=g;P.poz=pozadina(P.cfg.tema,P.cfg.seme)}
function rupaSlika(P,e){const g=P.pg,p=(r,k)=>{const a=new Path2D();if(!k)a.arc(e.x,e.y,r,0,TAU);if(k){const R=r*1.22+k,h=e.y+r*.8;a.moveTo(e.x-R,e.y-14);a.lineTo(e.x-r*.6,h);a.lineTo(e.x+r*.6,h);a.lineTo(e.x+R,e.y-14);a.closePath()}return a};
 g.globalCompositeOperation='source-atop';const f=(r,k)=>{g.fill(p(r,0));if(!e.mali)g.fill(p(r,k))};if(e.r>12){g.fillStyle='#1c1a2430';f(e.r+13,14)}g.fillStyle=INK;f(e.r+3,14);g.globalCompositeOperation='destination-out';g.fillStyle='#000';f(e.r,12);g.globalCompositeOperation='source-over'}

// potres: stupci slike spuste se jednako kao i tlo u pravilima
let pom_;function slijegniSliku(P,e){const w=e.k.length,x0=e.x;pom_??=platno(1,1);pom_.width=w;pom_.height=H;const q=pom_.getContext('2d');
 for(const c of[P.plt,P.dno]){const g=c.getContext('2d');q.clearRect(0,0,w,H);q.drawImage(c,-x0,0);for(let i=0;i<w;){let j=i;while(j<w&&e.k[j]==e.k[i])j++;const k=e.k[i];if(k){g.clearRect(x0+i,0,j-i,H);g.drawImage(pom_,i,0,j-i,H-k,x0+i,k,j-i,H-k)}i=j}}
 for(const d of P.dekor)d.y+=e.k[Math.round(d.x)-x0]||0}
function nasipSlika(P,e){const g=P.pg,m=TEME[P.cfg.tema],n=e.st.length;e.st.forEach(([x,a,b],i)=>{g.fillStyle=`rgb(${m.zem})`;g.fillRect(x,a,1,b-a);g.fillStyle=`rgb(${m.zem2})`;for(let y=a+14+(x*7)%9;y<b;y+=17)g.fillRect(x,y,1,4);g.fillStyle=m.trava;g.fillRect(x,a,1,Math.min(7,b-a));g.fillStyle=INK;g.fillRect(x,a,1,2);if(i<2||i>n-3)g.fillRect(x,a,1,b-a)})}

function pozadina(tema,seme){const m=TEME[tema],r=slucaj(seme+3);
 const L=m.sl.map((b,i)=>{const a=[r()*9,r()*9,r()*9],y=x=>{const u=x/1600*TAU;let v=Math.sin(u*(2+i)+a[0])*.5+Math.sin(u*(4+i)+a[1])*.28;if(m.brda==2)v=1.1-2*Math.abs(Math.sin(u*(1.5+i)+a[0]))*.8+.2*Math.sin(u*11+a[2]);else if(m.brda==1)v+=.25*Math.abs(Math.sin(u*5+a[2]));return v*(m.brda?75:38)};
  const p=new Path2D();p.moveTo(-20,900);for(let x=-20;x<=2600;x+=12)p.lineTo(x,-y(x));p.lineTo(2620,900);p.closePath();return{p,b}});
 return{L,obl:Array.from({length:7},(_,i)=>({x:i*330+r()*200,y:.06+r()*.3,s:.6+r()*.9,v:.5+r()*.6}))}}
function crtajNebo(g,P,w,h,cam,T){const m=TEME[P.cfg.tema],q=g.createLinearGradient(0,0,0,h*.85);q.addColorStop(0,m.nebo[0]);q.addColorStop(1,m.nebo[1]);g.fillStyle=q;g.fillRect(0,0,w,h);
 const[b,sx,sy,sr]=m.sunce,k=h/800;g.fillStyle=b;g.globalAlpha=.25;g.beginPath();g.arc(w*sx,h*sy,sr*1.5*k,0,TAU);g.fill();g.globalAlpha=1;g.beginPath();g.arc(w*sx,h*sy,sr*k,0,TAU);g.fill();
 g.fillStyle=m.oblak;g.globalAlpha=.75;for(const o of P.poz.obl){const u=w+400,x=((o.x*k-cam.x*.08+T*.006*o.v*(2+P.vjetar))%u+u)%u-200,y=o.y*h,s=o.s*k;g.beginPath();g.ellipse(x,y,90*s,17*s,0,0,TAU);g.ellipse(x-22*s,y-14*s,38*s,24*s,0,0,TAU);g.ellipse(x+24*s,y-20*s,44*s,32*s,0,0,TAU);g.fill()}g.globalAlpha=1;
 P.poz.L.forEach((l,i)=>{const s=k*(.95+.05*i),d=.1+.1*i;g.save();g.translate(-60-(cam.x-300)*d*.55,h*(.56+.1*i)-(cam.y-500)*d*.5);g.scale(s*Math.max(1,w/h/1.7),s);g.fillStyle=l.b;g.fill(l.p);g.restore()})}

/* ---------- tenk ---------- */
const ob=(g,f,l=3)=>{g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=l*2;g.stroke();g.fillStyle=f;g.fill()};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function crtajTenk(g,t,T,vozi,trz=0){const b=EK[t.e],s=t.s,f=t.sm;g.save();g.translate(t.x,t.y);g.rotate(t.nag);g.scale(s,s);
 const el=t.el*RAD;let a=Math.atan2(-Math.sin(el),f*Math.cos(el))-t.nag;const vib=vozi?Math.sin(T*.05)*.7:0;
 g.save();g.translate(0,-17+vib);g.rotate(a);rr(g,2-trz*7,-3.4,24,6.8,2);ob(g,b.t,1.7);g.fillStyle=b.s;g.fillRect(4-trz*7,-2.4,18,1.8);rr(g,20-trz*7,-4.8,7,9.6,2);ob(g,'#3b3946',1.7);g.restore();
 // kupola: crveni okrugla, plavi kutna
 g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.moveTo(-f*8,-22+vib);g.lineTo(-f*11,-40+vib);g.stroke();g.beginPath();g.moveTo(-f*11,-40+vib);g.lineTo(-f*22,-36+vib+Math.sin(T*.008)*1.5);g.lineTo(-f*10.4,-33+vib);g.closePath();ob(g,b.b,1.2);
 g.beginPath();if(t.e)g.moveTo(-12,-12),g.lineTo(-9,-25+vib),g.lineTo(8,-25+vib),g.lineTo(12,-12),g.closePath();else g.ellipse(0,-13,12.5,12.5,0,Math.PI,TAU),g.closePath();ob(g,b.b,1.8);
 g.save();g.clip();g.fillStyle=b.t;g.fillRect(f>0?-14:3,-30,11,20);g.fillStyle=b.s;g.fillRect(-14,-27+vib,30,t.e?3.4:4);g.restore();
 g.beginPath();g.moveTo(-19,-7);g.lineTo(-16,-14+vib);g.lineTo(16,-14+vib);g.lineTo(20,-7);g.closePath();ob(g,b.b,1.8);g.fillStyle=b.s;g.fillRect(-15,-13.4+vib,30,2);g.fillStyle=b.t;g.fillRect(-18,-9,36,3);
 rr(g,-21,-9,42,10,5);ob(g,'#4a4756',1.8);g.fillStyle='#8d8a9c';for(let i=-2;i<=2;i++){g.beginPath();g.arc(i*7.6,-4,2.9,0,TAU);g.fill()}g.strokeStyle='#23212c';g.lineWidth=1.4;const po=((t.x*1)%6+6)%6;g.beginPath();for(let i=-18+po;i<19;i+=6){g.moveTo(i,-9);g.lineTo(i,-7);g.moveTo(-i,1);g.lineTo(-i,-1)}g.stroke();
 g.restore();
 if(t.hp<t.max*.35&&!vozi){g.fillStyle='#2b2833';for(let i=0;i<3;i++){const k=(T*.0006+i/3)%1;g.globalAlpha=.45*(1-k);g.beginPath();g.arc(t.x-f*7+k*8,t.y-24*s-k*34,3+k*8,0,TAU);g.fill()}g.globalAlpha=1}
 if(t.stit>0){g.strokeStyle='#8ff3ff';g.fillStyle='#8ff3ff2e';g.lineWidth=2.5;g.beginPath();g.arc(t.x,t.y-12*s,31*s+Math.sin(T*.006),0,TAU);g.fill();g.stroke()}}

/* oprema po kojoj se šef prepoznaje; crta se preko tenka, u njegovim mjerama, okrenuta prema naprijed */
function crtajOpremu(g,t,T,vozi){const b=EK[t.e],s=t.s;g.save();g.translate(t.x,t.y);g.rotate(t.nag);g.scale(s*t.sm,s);
 if(t.sef=='Kombajn'){g.beginPath();g.moveTo(17,-10);g.lineTo(24,-9);ob(g,'#4a4756',1.5);g.save();g.translate(29,-7);g.rotate(vozi?T*.02:t.x*.05);g.strokeStyle=INK;g.lineWidth=4.5;for(let k=0;k<2;k++){g.beginPath();for(let i=0;i<3;i++){const a=i*TAU/6;g.moveTo(-Math.cos(a)*8,-Math.sin(a)*8);g.lineTo(Math.cos(a)*8,Math.sin(a)*8)}g.stroke();g.strokeStyle='#f2c230';g.lineWidth=2}g.beginPath();g.arc(0,0,8,0,TAU);g.strokeStyle=INK;g.lineWidth=3.6;g.stroke();g.strokeStyle='#f2c230';g.lineWidth=1.6;g.stroke();g.restore()}
 else if(t.sef=='Bager'){const k=P?.sef?.t==t?Math.sin(T*.012)*5:0;for(const[c,w]of[[INK,7.5],['#f2c230',4.5]]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();g.moveTo(-10,-16);g.lineTo(-24,-36+k);g.lineTo(-33,-18+k);g.stroke()}g.beginPath();g.moveTo(-39,-18+k);g.lineTo(-27,-18+k);g.lineTo(-29,-8+k);g.lineTo(-37,-8+k);g.closePath();ob(g,'#8d8a9c',1.5)}
 else if(t.sef=='Ralica'){g.beginPath();g.moveTo(20,-17);g.quadraticCurveTo(25,-7,34,1);g.lineTo(23,1);g.quadraticCurveTo(18,-7,20,-17);ob(g,'#f28a1e',1.8);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(22,-9);g.lineTo(26,-2);g.stroke()}
 else if(t.sef=='Deva'){for(const x of[-13,-4]){g.beginPath();g.ellipse(x,-14,6.5,9,0,Math.PI,TAU);g.closePath();ob(g,'#d9a45c',1.6)}g.beginPath();g.moveTo(14,-12);g.quadraticCurveTo(22,-12,22,-25);g.lineTo(31,-25);g.lineTo(31,-29);g.lineTo(23,-33);g.quadraticCurveTo(18,-32,18,-24);g.quadraticCurveTo(18,-17,12,-15);g.closePath();ob(g,'#d9a45c',1.6);g.fillStyle=INK;g.fillRect(23.500,-30,2,2)}
 else if(t.sef=='Krstarica'){g.beginPath();g.moveTo(-28,-14);g.lineTo(32,-14);g.lineTo(23,-3);g.lineTo(-23,-3);g.closePath();ob(g,'#8d9ab0',1.8);g.fillStyle=b.b;g.fillRect(-24,-7,48,3);for(const x of[-14,-2,10]){g.beginPath();g.arc(x,-10.500,1.700,0,TAU);g.fillStyle='#fff2b0';g.fill()}rr(g,-24,-29,9,15,2);ob(g,'#8d9ab0',1.6);g.fillStyle=b.b;g.fillRect(-24,-26,9,3)}
 g.restore()}
/* objekti iz zadataka, u istoj mjeri kao tenk: ishodište je na tlu, a veličinu nosi t.s */
function crtajObjekt(g,t,T){const b=EK[t.e],p=(...l)=>{g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};g.save();g.translate(t.x,t.y+1);g.rotate(t.obj=='kamion'?t.nag:t.nag*.25);g.scale(t.s,t.s);
 if(t.obj=='silos'){rr(g,-13,-25,17,26,2);ob(g,'#d3d8e0',1.4);g.beginPath();g.ellipse(-4.5,-25,8.5,7,0,Math.PI,TAU);g.closePath();ob(g,b.b,1.4);g.strokeStyle='#8f97a6';g.lineWidth=1;g.beginPath();for(const y of[-19,-13,-7]){g.moveTo(-12,y);g.lineTo(3,y)}g.stroke();rr(g,4,-13,13,14,1);ob(g,'#e8c878',1.4);p([2.5,-13],[10.500,-20],[18.500,-13]);ob(g,b.t,1.4);g.fillStyle=INK;g.fillRect(8,-7,5,7)}
 else if(t.obj=='bunker'){p([-22,0],[-17,-15],[17,-15],[22,0]);ob(g,'#a9a79c',1.7);rr(g,-12,-21,24,7,2);ob(g,'#8b897f',1.700);g.fillStyle=INK;g.fillRect(-10,-11,20,4);g.fillStyle='#ffd93b';g.fillRect(-7+Math.sin(T*.001)*4,-10,5,2);g.fillStyle=b.b;g.fillRect(-15,-4,30,2.5)}
 else if(t.obj=='trajekt'){g.translate(0,Math.sin(T*.0018)*.8);p([-33,-9],[33,-9],[27,3],[-27,3]);ob(g,'#fff',1.7);g.fillStyle=b.b;g.fillRect(-29,-4,58,3);rr(g,-20,-18,36,9,2);ob(g,'#f3ead2',1.500);g.fillStyle='#3f86b8';for(let x=-16;x<13;x+=7)g.fillRect(x,-15.500,4.500,3.500);rr(g,-14,-25,17,7,2);ob(g,'#fff',1.400);rr(g,7,-26,6,8,1);ob(g,b.b,1.400)}
 else{rr(g,-20,-19,25,13,2);ob(g,'#6f8a4a',1.6);g.strokeStyle='#4c6330';g.lineWidth=1.2;g.beginPath();for(const x of[-13,-6,0]){g.moveTo(x,-18);g.lineTo(x,-7)}g.stroke();p([6,-5],[6,-17],[14,-17],[19,-11],[21,-10],[21,-5]);ob(g,b.b,1.600);p([9,-15],[13,-15],[16.500,-10.500],[9,-10.500]);g.fillStyle='#bfeeff';g.fill();for(const x of[-14,-4,13]){g.beginPath();g.arc(x,-3.500,4,0,TAU);ob(g,'#3b3946',1.300);g.fillStyle='#c9ced8';g.beginPath();g.arc(x,-3.500,1.500,0,TAU);g.fill()}}
 g.restore();if(t.hp<t.max*.4){g.fillStyle='#2b2833';for(let i=0;i<3;i++){const k=(T*.0006+i/3)%1;g.globalAlpha=.45*(1-k);g.beginPath();g.arc(t.x+k*8,t.y-22*t.s-k*34,3+k*8,0,TAU);g.fill()}g.globalAlpha=1}}
function crtajZastavu(g,x,y,T){g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(x,y+2);g.lineTo(x,y-66);g.stroke();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();for(let i=0;i<8;i++){g.fillStyle=(i+(i/4|0))%2?INK:'#fff';g.fillRect(x+2+(i%4)*9,y-66+(i/4|0)*11+Math.sin(T*.006+i%4)*1.5,9,11)}}
/* vojnik: stopala su u (t.x,t.y), ruke i oružje prate kut ciljanja; o je oružje koje drži */
function crtajVojnik(g,t,T,hoda,o){const b=EK[t.e],f=t.sm,el=t.el*RAD,k=hoda?Math.sin(T*.018)*5:0,ti=hoda?Math.abs(Math.cos(T*.018))*1.2:Math.sin(T*.003+t.x)*.4;g.save();g.translate(t.x,t.y);g.scale(f,1);g.lineCap='round';
 for(const[x,c]of[[-k,b.t],[k,b.b]])for(const[w,q]of[[7.4,INK],[4.2,c]]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();g.moveTo(0,-10);g.lineTo(x+(hoda?0:x<0||c==b.t?-2.6:2.6),-2);g.lineTo(x+(hoda?2:c==b.t?-.6:4.6),-1.6);g.stroke()}
 g.translate(0,-ti);if(t.jet){if(t.jet.radi)for(const[b,l]of[['#ff8427',13],['#fff2b0',7]]){g.fillStyle=b;g.beginPath();g.ellipse(-7.5,-8+l*.6,2.6,l*(.8+.2*Math.sin(T*.08)),0,0,TAU);g.fill()}rr(g,-11,-22,7,14,3);ob(g,'#8d8a9c',1.5)}else{rr(g,-7.5,-20,5,9,2);ob(g,'#6b5a3a',1.4)}rr(g,-4.6,-21,9.2,12,3);ob(g,b.b,1.5);g.fillStyle=b.t;g.fillRect(-4.6,-12.4,9.2,2.4);
 g.beginPath();g.arc(.8,-25,4.6,0,TAU);ob(g,'#f2c79c',1.5);g.fillStyle=INK;g.fillRect(2.6,-26,1.6,2.2);
 g.beginPath();if(t.e){g.moveTo(-5.6,-26);g.lineTo(-4,-31.4);g.lineTo(4.600,-31.4);g.lineTo(6.6,-26)}else g.arc(.6,-26.4,5.6,Math.PI,TAU);g.closePath();ob(g,b.t,1.5);g.fillStyle=b.s;g.fillRect(-2.6,-30,4.4,1.5);
 g.translate(0,-16);g.rotate(-el);const id=o==null||ORUZJA[o].id=='jet'?'puska':ORUZJA[o].id;
 if(id=='puska'){g.translate(-(t.trz||0)*3,0);rr(g,-3,-1.6,10,3.4,1);ob(g,'#8a5a2c',1.2);rr(g,6,-1.200,11,2,1);ob(g,'#3b3946',1.2)}else{g.save();g.translate(9,-3);g.rotate(el);sprava(g,id,T);g.restore()}
 for(const[w,q]of[[5.4,INK],[2.8,b.s]]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();g.moveTo(-1,0);g.lineTo(7,.8);g.stroke()}
 g.restore();if(t.hp<t.max*.35&&!hoda){g.save();g.translate(t.x-f*1,t.y-28);g.rotate(-.12*f);g.fillStyle='#fff';g.fillRect(-5,-1.2,10,2.6);g.restore()}}
/* ručna bomba, boca i dinamit, sredina u ishodištu */
function sprava(g,id,T){
 if(id=='bomba'){g.beginPath();g.ellipse(0,0,4.2,5,0,0,TAU);ob(g,'#5f7a3a',1.4);rr(g,-1.8,-7.4,3.6,3,1);ob(g,'#c9ced8',1.200);g.strokeStyle='#3c4f24';g.lineWidth=1;g.beginPath();g.moveTo(-4,0);g.lineTo(4,0);g.moveTo(0,-4.6);g.lineTo(0,4.600);g.stroke()}
 else if(id=='molotov'){rr(g,-3,-3,6,9,2);ob(g,'#6fb58a',1.4);rr(g,-1.4,-7,2.8,4.4,1);ob(g,'#9fd8b4',1.200);const v=Math.sin(T*.03)*1.4;g.beginPath();g.ellipse(0,-10,2.6,4+v,0,0,TAU);g.fillStyle='#ff8427';g.fill();g.beginPath();g.ellipse(0,-9.2,1.300,2.2,0,0,TAU);g.fillStyle='#ffe07a';g.fill()}
 else if(id=='dinamit'){for(const x of[-4.4,4.4,0]){rr(g,x-2.2,-6,4.4,12,1.4);ob(g,'#e5412d',1.3)}g.fillStyle=INK;g.fillRect(-6.6,-1.4,13.2,2.8);g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.moveTo(0,-7);g.quadraticCurveTo(1,-12,6,-12);g.stroke()}}

function crtajDekor(g,d,m,T,v){g.save();g.translate(d.x,d.y);g.scale(d.s*(d.f>.5?1:-1),d.s);const nj=Math.sin(T*.0015+d.x)*.018+v*.004*(d.f>.5?1:-1);const deb=(h,w)=>{g.beginPath();g.moveTo(-w,2);g.lineTo(-w*.6,-h);g.lineTo(w*.6,-h);g.lineTo(w,2);g.closePath();ob(g,'#6b4632',1.5)};
 const zel=m.trava2,sv=m.snijeg?'#4d7a72':m.trava;
 if(d.k=='topola'||d.k=='cempres'){deb(20,3);g.rotate(nj);const w=d.k=='topola'?13:9,h=d.k=='topola'?88:76,put=u=>{g.beginPath();g.moveTo(0,-h);g.bezierCurveTo(w*u,-h*.7,w*1.3*u,-20,0,-12);g.bezierCurveTo(-w*1.3,-20,-w,-h*.7,0,-h)};put(1);ob(g,d.k=='topola'?'#4c8f30':'#3c6b46',2);put(-.1);g.fillStyle=d.k=='topola'?'#7cc142':'#5d8f58';g.fill()}
 else if(d.k=='smreka'){deb(16,3);g.rotate(nj);for(let i=0;i<3;i++){const y=-12-i*19,w=25-i*6;g.beginPath();g.moveTo(-w,y);g.lineTo(0,y-32);g.lineTo(w,y);g.quadraticCurveTo(0,y+6,-w,y);ob(g,'#3b6b66',2);g.beginPath();g.moveTo(-w*.55,y-14);g.lineTo(0,y-32);g.lineTo(w*.55,y-14);g.quadraticCurveTo(0,y-6,-w*.55,y-14);g.fillStyle='#fff';g.fill()}}
 else if(d.k=='bor'){g.rotate(.07+nj);deb(48,3.5);g.beginPath();g.ellipse(-12,-50,22,11,0,0,TAU);g.ellipse(12,-56,25,13,0,0,TAU);g.ellipse(0,-68,19,10,0,0,TAU);ob(g,'#2d6d62',2);g.fillStyle='#4fa585';g.beginPath();g.ellipse(-14,-54,14,5,0,0,TAU);g.ellipse(10,-61,16,5,0,0,TAU);g.fill()}
 else{g.beginPath();g.ellipse(-9,-6,12,9,0,0,TAU);g.ellipse(8,-8,14,12,0,0,TAU);ob(g,zel,2);g.fillStyle=sv;g.beginPath();g.ellipse(7,-13,9,4,0,0,TAU);g.fill()}
 g.restore()}

/* ---------- čestice ---------- */
const C=[];const cest=(x,y,vx,vy,z,r,b,o={})=>{if(C.length<900)C.push({x,y,vx,vy,z,z0:z,r,b,...o})};
const nas=(a,b)=>a+Math.random()*(b-a);
function eksplozija(P,x,y,r){const m=TEME[P.cfg.tema],q=calm?.4:1;C.push({blic:1,x,y,r:r*1.5,z:9,z0:9,vx:0,vy:0},{val:1,x,y,r:r*2.1,z:20,z0:20,vx:0,vy:0});
 for(let i=0;i<r*.55*q;i++){const a=nas(0,TAU),v=nas(.4,r*.07);cest(x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.3,Math.cos(a)*v,Math.sin(a)*v-.5,nas(16,38),nas(r*.14,r*.36),['#fff2b0','#ffc53a','#ff8427','#e5412d'][Math.random()*4|0],{st:1})}
 for(let i=0;i<r*.35*q;i++){const a=nas(0,TAU);cest(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,Math.cos(a)*.7,-nas(.3,1.3),nas(45,95),nas(r*.16,r*.34),'#3a3644',{st:1,dim:1,ka:10})}
 for(let i=0;i<r*.5*q;i++){const a=-nas(.1,.9)*Math.PI,v=nas(2,3+r*.08);cest(x,y,Math.cos(a)*v,Math.sin(a)*v,nas(50,100),nas(1.8,4.6),`rgb(${(Math.random()<.5?m.zem:m.zem2).join()})`,{g:1,gr:1})}}
function pljusak(P,x,y,r){const b=TEME[P.cfg.tema].voda;for(let i=0;i<r;i++){const a=-nas(.25,.75)*Math.PI,v=nas(1.5,3+r*.13);cest(x+nas(-r,r)*.4,y,Math.cos(a)*v*.6,Math.sin(a)*v,nas(30,70),nas(2,5),Math.random()<.4?'#fff':b,{g:1})}}
function korakCest(P){for(let i=C.length;i--;){const p=C[i];p.z--;if(p.ka>0){p.ka--;continue}p.x+=p.vx;p.y+=p.vy;if(p.g)p.vy+=.15;else{p.vx*=.95;p.vy*=.95}if(p.dim)p.vx+=P.vjetar*.0025;if(p.gr&&cvrsto(P,p.x,p.y)){p.vx=p.vy=0;p.g=0}if(p.z<=0){C[i]=C[C.length-1];C.pop()}}}
function crtajCest(g){for(const p of C){const k=p.z/p.z0;if(p.ka>0)continue;
 if(p.blic){g.fillStyle='#fffbe0';g.globalAlpha=k;g.beginPath();g.arc(p.x,p.y,p.r*(1.1-k*.5),0,TAU);g.fill()}
 else if(p.val){g.strokeStyle='#fff';g.globalAlpha=k*.7;g.lineWidth=5*k+1;g.beginPath();g.arc(p.x,p.y,p.r*(1-k*k),0,TAU);g.stroke()}
 else if(p.zr){for(const[b,w]of[[p.b,9],['#fff',3.5]]){g.strokeStyle=b;g.lineCap='round';g.globalAlpha=Math.min(1,k*1.5);g.lineWidth=w*k;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.nx,p.ny);g.stroke()}}
 else if(p.txt){g.globalAlpha=Math.min(1,k*3);g.font=`400 ${p.r}px "Saira Stencil One",Impact,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=6;g.strokeStyle=INK;g.strokeText(p.txt,p.x,p.y);g.fillStyle=p.b;g.fillText(p.txt,p.x,p.y)}
 else{g.globalAlpha=p.dim?k*.55:p.st?Math.min(1,k*1.6):Math.min(1,k*3);g.fillStyle=p.b;g.beginPath();g.arc(p.x,p.y,p.st?p.r*(p.dim?1.3-k*.5:k):p.r,0,TAU);g.fill()}}g.globalAlpha=1}

const odbroj=(g,p,n)=>{const s=Math.ceil((n-p.dob)/60);g.font='400 20px "Saira Stencil One",Impact,sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle=INK;g.strokeText(s,p.x,p.y-18);g.fillStyle='#fff';g.fillText(s,p.x,p.y-18)};
function crtajPrj(g,p,T){const o=ORUZJA[p.o].id;
 if(p.met){for(const[b,w]of[[INK,4.5],['#ffe07a',2.2]]){g.strokeStyle=b;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(p.x-p.vx*.8,p.y-p.vy*.8);g.lineTo(p.x,p.y);g.stroke()}return}
 g.save();g.translate(p.x,p.y);const a=p.kopa?Math.atan2(p.ky,p.kx):Math.atan2(p.vy,p.vx);
 if(o=='odbojna'){g.rotate(p.x*.08);g.beginPath();g.arc(0,0,7,0,TAU);ob(g,'#f2c230',1.8);g.fillStyle='#e5412d';g.fillRect(-7,-1.6,14,3.2);g.restore();odbroj(g,p,180);return}
 if(o=='bomba'||o=='molotov'){g.rotate(p.x*.09);sprava(g,o,T);g.restore();if(o=='bomba')odbroj(g,p,180);return}
 if(o=='dinamit'){sprava(g,o,T);g.fillStyle=T%120<60?'#ffe07a':'#ff8427';g.beginPath();g.arc(6,-12,3.4,0,TAU);g.fill();g.restore();odbroj(g,p,240);return}
 if(o=='mina'){g.rotate(T*.01);rr(g,-8,-3.5,16,7,3);ob(g,'#5b6b3a',1.8);g.restore();return}
 g.rotate(a);const rak=o=='vodena'||o=='laser';if(rak){if(p.vod||o=='laser'){g.fillStyle='#ff8427';g.beginPath();g.ellipse(-15,0,8+Math.sin(T*.05)*2.500,3.4,0,0,TAU);g.fill();g.fillStyle='#fff2b0';g.beginPath();g.ellipse(-13,0,4,1.800,0,0,TAU);g.fill()}for(const s of[-1,1]){g.beginPath();g.moveTo(-3,s*3);g.lineTo(-11,s*9);g.lineTo(-11,s*3);g.closePath();ob(g,'#4a4756',1.5)}}
 const l=o=='teska'?15:rak?13:o=='zracni'?13:p.dijete?6:10,w=o=='teska'?6.5:o=='zracni'?5:p.dijete?3.4:4.2,b={teska:'#4a4756',kasetna:'#9a5bd0',busilica:'#c9ced8',napalm:'#ff8427',zracni:'#5b6b3a',vodena:'#f7f3e6',laser:'#e5412d',potres:'#a8794a'}[o]||'#e8d9a8';
 g.beginPath();g.moveTo(-l*.8,-w);g.lineTo(l*.2,-w);g.quadraticCurveTo(l*.8,-w*.8,l,0);g.quadraticCurveTo(l*.8,w*.8,l*.2,w);g.lineTo(-l*.8,w);g.closePath();ob(g,b,1.8);g.fillStyle='#ffffff80';g.fillRect(-l*.6,-w*.6,l,w*.45);
 if(o=='busilica'){g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();const k=(T*.02)%4;for(let i=0;i<4;i++){g.moveTo(-4+i*4+k-2,-w);g.lineTo(-1+i*4+k-2,w)}g.stroke()}
 g.restore()}
function crtajAvion(g,a,T,b){g.save();g.translate(a.x,a.y+Math.sin(T*.004)*3);g.scale(a.sm*1.5,1.5);
 g.beginPath();g.moveTo(-52,-24);g.lineTo(-40,-24);g.lineTo(-28,-4);g.lineTo(-50,-2);g.closePath();ob(g,b.t,2);
 g.beginPath();g.moveTo(-54,-6);g.quadraticCurveTo(-20,-15,20,-13);g.quadraticCurveTo(50,-12,54,0);g.quadraticCurveTo(48,11,16,11);g.quadraticCurveTo(-26,9,-54,-6);ob(g,b.b,2);g.beginPath();g.moveTo(8,-13);g.quadraticCurveTo(14,-23,26,-21);g.quadraticCurveTo(36,-18,38,-11);g.closePath();ob(g,'#bfeeff',2);
 g.beginPath();g.moveTo(-14,3);g.lineTo(18,3);g.lineTo(6,12);g.lineTo(-24,14);g.closePath();ob(g,b.t,2);g.fillStyle='#ffffffb0';g.beginPath();g.ellipse(57,0,2.5,20*Math.abs(Math.sin(T*.05))+3,0,0,TAU);g.fill();g.restore()}
function crtajSanduk(g,s){g.save();g.translate(s.x,s.y);if(s.pada){g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();for(const x of[-20,-7,7,20]){g.moveTo(0,-20);g.lineTo(x,-46)}g.stroke();g.beginPath();g.moveTo(-26,-44);g.bezierCurveTo(-24,-78,24,-78,26,-44);g.quadraticCurveTo(13,-51,0,-44);g.quadraticCurveTo(-13,-51,-26,-44);ob(g,'#fff4d6',2)}
 rr(g,-13,-22,26,22,3);ob(g,s.k=='zdr'?'#f6f3ea':'#c98f4a',2);if(s.k=='zdr'){g.fillStyle='#e5412d';g.fillRect(-3,-19,6,16);g.fillRect(-8,-14,16,6)}else{g.strokeStyle='#7d5226';g.lineWidth=2.5;g.beginPath();g.moveTo(-10,-19);g.lineTo(10,-3);g.moveTo(10,-19);g.lineTo(-10,-3);g.stroke()}g.restore()}
function crtajBacvu(g,b,T){g.save();g.translate(b.x,b.y+1);if(b.pali)g.translate(Math.sin(T*.09)*1.5,0);rr(g,-9,-24,18,24,3);ob(g,b.pali&&T%120<60?'#ffc53a':'#e5412d',2);g.fillStyle='#ffffff50';g.fillRect(-6,-22,3,20);g.fillStyle=INK;g.fillRect(-9,-18,18,2);g.fillRect(-9,-7,18,2);
 g.beginPath();g.moveTo(0,-16);g.quadraticCurveTo(5,-12,3.600,-9.500);g.quadraticCurveTo(0,-7,-3.600,-9.500);g.quadraticCurveTo(-4,-12,0,-16);g.fillStyle='#ffe07a';g.fill();g.restore()}
/* putanja prošlog hica tenka koji je na potezu, s vjetrom koji je tada puhao */
function crtajTrag(g,t,z){const l=t.trag,n=l.length-1,[x,y]=l[n],k=Math.max(1,.95/z),v=t.tragV;g.save();g.lineCap='round';g.lineJoin='round';g.setLineDash([2,9]);for(const[b,w,a]of[[INK,5.5,.35],['#fff',2.8,.75]]){g.strokeStyle=b;g.lineWidth=w*k;g.globalAlpha=a;g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 g.setLineDash([]);g.globalAlpha=.9;g.translate(x,y);g.scale(k,k);for(const[b,w]of[[INK,6],['#fff',2.8]]){g.strokeStyle=b;g.lineWidth=w;g.beginPath();g.moveTo(-6,-6);g.lineTo(6,6);g.moveTo(6,-6);g.lineTo(-6,6);g.stroke()}
 g.font='600 14px Saira,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle=INK;g.fillStyle='#fff';const s=v?'vjetar '+Math.abs(v)+(v>0?' udesno':' ulijevo'):'bez vjetra';g.strokeText(s,0,26);g.fillText(s,0,26);g.restore()}
function crtajVodu(g,P,T,x0,x1,y1){const b=TEME[P.cfg.tema].voda;for(let k=0;k<2;k++){g.fillStyle=k?b:'#ffffff';g.globalAlpha=k?.86:.55;g.beginPath();g.moveTo(x0,y1);for(let x=x0;x<=x1+10;x+=10)g.lineTo(x,P.voda+(k?4:0)+Math.sin(x*.03+T*.0018)*3+Math.sin(x*.011-T*.0011)*3);g.lineTo(x1+10,y1);g.closePath();g.fill()}g.globalAlpha=1}

/* cijeli svijet: g je već u koordinatama ekrana, cam={x,y,z} je sredina pogleda */
function crtajSvijet(g,P,cam,w,h,T,o={}){
 g.setTransform(1,0,0,1,0,0);crtajNebo(g,P,w,h,cam,T);const z=cam.z,x0=cam.x-w/2/z,y0=cam.y-h/2/z;g.setTransform(z,0,0,z,-x0*z+(o.tx||0),-y0*z+(o.ty||0));const m=TEME[P.cfg.tema];
 for(const d of P.dekor)if(d.x>x0-80&&d.x<x0+w/z+80&&cvrsto(P,d.x,d.y+3))crtajDekor(g,d,m,T,P.vjetar);
 g.drawImage(P.dno,0,0);g.drawImage(P.plt,0,0);
 for(const n of P.mine){rr(g,n.x-9,n.y-6,18,7,3);ob(g,'#5b6b3a',1.8);g.fillStyle=(n.pali?T%160<80:T%1400<160)?'#ff4030':'#701812';g.beginPath();g.arc(n.x,n.y-6,2.8,0,TAU);g.fill()}
 if(zadatak(P)=='kamion')crtajZastavu(g,KAM_CILJ+24,tlo(P,KAM_CILJ+24,0),T);
 for(const b of P.bacve)crtajBacvu(g,b,T);
 for(const s of P.sand)crtajSanduk(g,s);
 for(const t of P.tenkovi)if(t.ziv)t.jet=t==P.akt?P.jet:null,t.obj?crtajObjekt(g,t,T):t.pj?crtajVojnik(g,t,T,P.vozi&&t==P.akt,t==P.akt&&P.faza=='potez'?P.oruzje:null):(crtajTenk(g,t,T,P.vozi&&t==P.akt,t.trz||0),t.sef&&crtajOpremu(g,t,T,P.vozi&&t==P.akt));
 for(const f of P.vatra){const k=Math.min(1,f.z/60),v=Math.sin(T*.02+f.x)*2;g.fillStyle='#e5412d';g.beginPath();g.ellipse(f.x,f.y-5,6.5*k,10*k+v,0,0,TAU);g.fill();g.fillStyle='#ffc53a';g.beginPath();g.ellipse(f.x,f.y-3,3.6*k,6*k+v*.6,0,0,TAU);g.fill()}
 for(const p of P.prj)crtajPrj(g,p,T);if(P.avion)crtajAvion(g,P.avion,T,EK[P.avion.moj.e]);
 crtajCest(g);crtajVodu(g,P,T,x0-10,x0+w/z+10,y0+h/z+10);
 if(o.bezNatpisa)return;
 for(const t of P.tenkovi)if(t.ziv){const y=t.y-(t.pj?36:(t.stit>0?52:47)*t.s),a=t==P.akt&&P.faza=='potez',sk=Math.max(1,.95/z);g.save();g.translate(t.x,y);g.scale(sk,sk);g.font='600 15px Saira,sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle=INK;const l=t.ime+'  '+Math.ceil(t.hp);g.strokeText(l,0,-9);g.fillStyle=EK[t.e].n;g.fillText(l,0,-9);if(t.sef&&t.brP&&t!=P.akt){const s='Sprema: '+SEFOVI[t.sef].n;g.strokeText(s,0,-26);g.fillStyle='#ffd93b';g.fillText(s,0,-26)}
  rr(g,-24,-4,48,6,3);g.fillStyle=INK;g.fill();rr(g,-23,-3,46*Math.min(1,t.hp/t.max),4,2);g.fillStyle=EK[t.e].b;g.fill();
  if(a&&P.svjez<200){const k=Math.abs(Math.sin(T*.006))*9;g.beginPath();g.moveTo(-10,-46-k);g.lineTo(10,-46-k);g.lineTo(0,-31-k);g.closePath();ob(g,'#f2c230',2)}g.restore()}
 if(P.faza=='potez'&&P.akt&&P.ekipe[P.akt.e].ai==null)crtajRubne(g,P,cam,w,h);
 const t=P.akt;if(P.faza=='potez'&&t&&t.ziv){if(t.trag?.length>2&&!ORUZJA[P.oruzje].odmah&&P.ekipe[t.e].ai==null)crtajTrag(g,t,z);
  if(P.oruzje==OI.zracni){if(P.cilj!=null){const y=Math.min(tlo(P,P.cilj,0),P.voda);g.strokeStyle='#fff';g.lineWidth=2;g.setLineDash([9,7]);g.beginPath();g.moveTo(P.cilj-P.avSm*260,-40);for(let i=0;i<=1;i+=.05){g.lineTo(P.cilj-P.avSm*260*(1-i),lin(-40,y,i*i))}g.stroke();g.setLineDash([]);for(let i=-2;i<=2;i++){const x=P.cilj+i*38,yy=Math.min(tlo(P,x,0),P.voda);g.beginPath();g.arc(x,yy,8,0,TAU);ob(g,'#f2c230',1.6)}
    g.save();g.translate(P.cilj,y-60);g.scale(P.avSm,1);g.beginPath();g.moveTo(-22,-6);g.lineTo(4,-6);g.lineTo(4,-15);g.lineTo(24,0);g.lineTo(4,15);g.lineTo(4,6);g.lineTo(-22,6);g.closePath();ob(g,'#f2c230',2);g.restore()}}
  else if(ORUZJA[P.oruzje].tocka){if(P.tocka)crtajMjesto(g,P,t,T)}
  else if(!ORUZJA[P.oruzje].pom&&P.oruzje!=OI.dinamit&&!t.zrak){const c=cijev(t),o=ORUZJA[P.oruzje];
   if(o.domet){g.strokeStyle='#fff';g.globalAlpha=.55;g.lineWidth=2;g.setLineDash([4,9]);g.beginPath();g.moveTo(c.x+c.dx*150,c.y+c.dy*150);g.lineTo(c.x+c.dx*o.domet,c.y+c.dy*o.domet);g.stroke();g.setLineDash([]);g.globalAlpha=1}
   if(o.id=='laser'&&P.meta?.ziv)crtajMetu(g,P,t,c,T);
   for(let i=1;i<=9;i++){g.fillStyle=INK;g.beginPath();g.arc(c.x+c.dx*i*13,c.y+c.dy*i*13,3.4,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(c.x+c.dx*i*13,c.y+c.dy*i*13,2,0,TAU);g.fill()}
   if(!o.odmah&&P.ekipe[t.e].nisan&&P.ekipe[t.e].ai==null)crtajNisan(g,P,c,VMAX*(P.puni?P.nab:t.snaga||60)/100*(o.brz||1),P.ekipe[t.e].nisan);
   if(P.puni)for(let i=1;i<=P.nab/5;i++){const k=i/20;g.fillStyle=`hsl(${lin(56,2,k)} 95% 55%)`;g.beginPath();g.arc(c.x+c.dx*i*6,c.y+c.dy*i*6,3+k*9,0,TAU);g.fill()}
   const x=c.x+c.dx*132,y=c.y+c.dy*132;for(const[b,l]of[[INK,5],['#f2c230',2.4]]){g.strokeStyle=b;g.lineWidth=l;g.beginPath();g.arc(x,y,9,0,TAU);g.moveTo(x-14,y);g.lineTo(x-4,y);g.moveTo(x+4,y);g.lineTo(x+14,y);g.moveTo(x,y-14);g.lineTo(x,y-4);g.moveTo(x,y+4);g.lineTo(x,y+14);g.stroke()}}}}

/* strelice na rubu slike prema protivnicima koji se ne vide */
function crtajRubne(g,P,cam,w,h){const D=devicePixelRatio,z=cam.z;g.save();g.setTransform(1,0,0,1,0,0);g.font=`600 ${14*D}px Saira,sans-serif`;g.lineJoin='round';const zauz=[];
 for(const q of ziviE(P,1-P.akt.e)){const x=(q.x-cam.x)*z+w/2,y=(q.y-14*q.s-cam.y)*z+h/2;if(x>0&&x<w&&y>0&&y<h)continue;const X=cl(x,26*D,w-26*D);let Y=cl(y,215*D,h-210*D);while(zauz.some(([a,b])=>a==X&&Math.abs(b-Y)<30*D))Y-=30*D;zauz.push([X,Y]);const a=Math.atan2(y-Y,x-X);
  g.save();g.translate(X,Y);g.rotate(a);g.scale(D,D);g.beginPath();g.moveTo(15,0);g.lineTo(-8,-11);g.lineTo(-3,0);g.lineTo(-8,11);g.closePath();ob(g,EK[q.e].b,2);g.restore();g.textAlign=X<w/2?'left':'right';const tx=X+(X<w/2?22:-22)*D;g.lineWidth=4*D;g.strokeStyle=INK;g.fillStyle=EK[q.e].n;g.strokeText(q.ime,tx,Y+5*D);g.fillText(q.ime,tx,Y+5*D)}
 g.restore()}
/* gdje će stati nasip ili teleportirani tenk; crveno kad ondje ne može */
function crtajMjesto(g,P,t,T){if(P.oruzje==OI.nasip){const n=nasipOblik(P,t);g.setLineDash([5,8]);g.strokeStyle='#fff';g.lineWidth=2;g.globalAlpha=.6;g.beginPath();g.arc(t.x,t.y,280,Math.PI,TAU);g.stroke();g.setLineDash([]);g.globalAlpha=.75;g.fillStyle=n.ok?'#ffe07a':'#ff3b2b';for(const[x,a,b]of n.st)g.fillRect(x,a,1.200,b-a);g.globalAlpha=1;return}
 const m=mjestoTele(P,t,P.tocka),x=m?.x??P.tocka.x,y=m?.y??P.tocka.y;if(m){g.globalAlpha=.6;crtajTenk(g,{...t,...m,stit:0,hp:t.max},T,false);g.globalAlpha=1}
 const r=34+Math.sin(T*.008)*3;for(const[b,w]of[[INK,6],[m?'#c79bff':'#ff3b2b',3]]){g.strokeStyle=b;g.lineWidth=w;g.beginPath();g.arc(x,y-(m?12:0),r,0,TAU);if(!m){g.moveTo(x-12,y-12);g.lineTo(x+12,y+12);g.moveTo(x+12,y-12);g.lineTo(x-12,y+12)}g.stroke()}}
/* bolji nišan iz radionice: početak putanje sa snagom koja se upravo skuplja, a prije toga s prošlom */
function crtajNisan(g,P,c,v,n){let x=c.x,y=c.y,vx=c.dx*v,vy=c.dy*v;for(let i=1;i<=n;i++){vy+=G;vx+=P.vjetar*VJ;x+=vx;y+=vy;if(cvrsto(P,x,y)||y>P.voda)break;if(i%2)continue;const k=1-i/n*.6;for(const[b,r]of[[INK,4.2],['#ffe07a',2.8]]){g.globalAlpha=k;g.fillStyle=b;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}}g.globalAlpha=1}
/* laserska raketa: nišan na meti i prva polovica luka; crveno i isprekidano kad je predaleko */
function crtajMetu(g,P,t,c,T){const q=P.meta,l=laserSnaga(P,t,q),X=q.x,Y=q.y-11*q.s,r=24*q.s+6+Math.sin(T*.008)*2,b=l.ok?'#ff3b2b':'#8d8a9c';g.lineCap='butt';
 for(const[k,w]of[[INK,6],[b,3]]){g.strokeStyle=k;g.lineWidth=w;for(let i=0;i<4;i++){const a=T*.001+i*TAU/4;g.beginPath();g.arc(X,Y,r,a,a+1);g.stroke()}}
 if(!l.ok)return;const v=VMAX*l.sn/100;let x=c.x,y=c.y,vx=c.dx*v,vy=c.dy*v;for(let i=1;i<400;i++){vy+=G;vx+=P.vjetar*VJ;x+=vx;y+=vy;if((x-c.x)/(X-c.x)>.5)break;if(i%4==0&&i>10){g.fillStyle='#fff';g.globalAlpha=.8;g.beginPath();g.arc(x,y,2.4,0,TAU);g.fill()}}g.globalAlpha=1}

/* ikone oružja, 24x24 */
const IK={granata:'<path d="M5 9h8q6 1 7 4-1 3-7 4H5z" fill="#e8d9a8"/>',teska:'<path d="M3 6h9q8 1 10 6-2 5-10 6H3z" fill="#8d8a9c"/><path d="M7 6v12" />',kasetna:'<circle cx="6" cy="15" r="3" fill="#b27be6"/><circle cx="12" cy="18" r="3" fill="#b27be6"/><circle cx="18" cy="15" r="3" fill="#b27be6"/><path d="M12 3v8M7 5l-2 5M17 5l2 5"/>',odbojna:'<circle cx="17" cy="8" r="4.5" fill="#f2c230"/><path d="M2 8q4 1 5 12 2-9 6-10"/>',busilica:'<path d="M3 8h8v8H3z" fill="#c9ced8"/><path d="M11 7l11 5-11 5z" fill="#8d8a9c"/><path d="M14 8.500l1 7M18 10l.5 4"/>',napalm:'<path d="M12 2q8 7 7 13a7 7 0 0 1-14 0q0-4 3-6 1 2 2 3 2-4 2-10z" fill="#ff8427"/><path d="M12 21q-4-2-2-5l2-3 2 3q2 3-2 5z" fill="#ffe07a" stroke="none"/>',mina:'<path d="M3 18q0-6 9-6t9 6z" fill="#8aa04e"/><circle cx="12" cy="9" r="3" fill="#e5412d"/>',stit:'<path d="M12 2l8 3v7q0 7-8 10-8-3-8-10V5z" fill="#6fdcec"/>',zracni:'<path d="M2 9l3 0 3 2h7q6 0 7 2-1 2-7 2l-6 0-4 5H7l2-5-5-1z" fill="#ff8a66"/><path d="M12 11L8 5h3l6 6"/>',
 vodena:'<path d="M5 19L15 9l5-4-1 6L9 21z" fill="#f7f3e6"/><path d="M5 19l-1-5 4-1M9 21l5 1 1-5" fill="#8d8a9c"/><path d="M3 9q1-6 8-6M8 1l3 2-2 3"/>',
 laser:'<path d="M2 17l9-9 4 0 0 4-9 9z" fill="#e5412d"/><circle cx="18" cy="6" r="4.500" fill="#fff"/><path d="M18 0v4M18 8v4M12 6h4M20 6h4" stroke="#e5412d"/>',
 mitraljez:'<path d="M2 9h11v5H2z" fill="#8d8a9c"/><path d="M13 10.500h9v2h-9z" fill="#4a4756"/><path d="M8 14l-4 7M9 14l4 7"/><path d="M4 9V6h5v3" fill="#f2c230"/>',
 puska:'<path d="M2 13l7-3h5v3h-3l-1 3H8l-1-2-4 3z" fill="#b87a3e"/><path d="M14 10h8v2h-8z" fill="#4a4756"/>',
 bomba:'<ellipse cx="12" cy="15" rx="6" ry="7" fill="#7d9a4c"/><path d="M10 4h4v4h-4zM14 5q5 0 5 6" fill="#c9ced8"/><path d="M6 15h12M12 8v14"/>',
 molotov:'<path d="M9 10h6l2 4v8H7v-8z" fill="#6fb58a"/><path d="M12 1q4 4 0 8-4-4 0-8z" fill="#ff8427"/><path d="M7 16h10"/>',
 dinamit:'<path d="M3 9h5v13H3zM16 9h5v13h-5zM9.500 9h5v13h-5z" fill="#e5412d"/><path d="M3 15h18" stroke-width="3"/><path d="M12 9q0-6 6-6"/><circle cx="19" cy="3" r="1.500" fill="#f2c230"/>',
 potres:'<path d="M2 10h6l3 8 3-6 3 4 5-2v7H2z" fill="#c98f4a"/><path d="M12 1v7M9 5l3 3 3-3"/>',
 railgun:'<path d="M1 9h10v7H1z" fill="#8d8a9c"/><path d="M11 9h6M11 16h6" stroke-width="2.600"/><path d="M12 12.500h11" stroke="#7a4bd0" stroke-width="2.600"/>',
 nasip:'<path d="M2 20L20 6v14z" fill="#c98f4a"/><path d="M2 20L20 6" stroke="#4c8f30" stroke-width="3"/>',
 teleport:'<ellipse cx="12" cy="19" rx="9" ry="3" fill="#c79bff"/><path d="M12 15V3M8 7l4-4 4 4M5 14V9M19 14V9"/>',
 jet:'<rect x="4" y="3" width="6" height="12" rx="3" fill="#8d8a9c"/><rect x="14" y="3" width="6" height="12" rx="3" fill="#8d8a9c"/><path d="M10 8h4"/><path d="M5 17q2 7 4 0zM15 17q2 7 4 0z" fill="#ff8427"/>'};
const ikona=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="#1c1a24" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${IK[ORUZJA[i].id]}</svg>`;
