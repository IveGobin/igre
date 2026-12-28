'use strict';
// Sve se crta u mjeri polja: 10 široko, 12.7 visoko (pod je na 12).
const TAU=Math.PI*2,VH=12.7,OBR='#3a1526';
const TEME=[
 {neb:['#ffd86b','#ffeebf'],pod:['#d9875a','#a85638'],z:'#c4623a',zs:'#ffb27a'},
 {neb:['#bfe6a0','#f6f3bd'],pod:['#8a5a34','#5f3a20'],z:'#7a4a2a',zs:'#c08a55'},
 {neb:['#4cc3ec','#d3f4f6'],pod:['#e9dcc0','#b9a47c'],z:'#d8c49a',zs:'#fff4d8'},
 {neb:['#f79a72','#ffd9b0'],pod:['#54606e','#363e4a'],z:'#4d6f86',zs:'#9cc4d6'},
 {neb:['#8fc8f2','#e6f6ff'],pod:['#c4e8fa','#7fb6dc'],z:'#6aa7d6',zs:'#f2fcff'},
 {neb:['#331a5e','#8a3a86'],pod:['#5a3568','#3a2048'],z:'#d9577f',zs:'#ffb8c8'}];
const slu=(x,y=0,k=0)=>{const s=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
const krug=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const elip=(c,x,y,a,b,f,k=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),k,0,TAU);c.fill()};
const put=(c,t,f,s,w)=>{c.beginPath();t.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}};
const obli=(c,x,y,w,h,r,f,s,sw)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=sw;c.stroke()}};
const platno=(w,h)=>{const k=document.createElement('canvas');k.width=Math.ceil(w);k.height=Math.ceil(h);return k};

// ---------- voće, polumjer 1 oko ishodišta ----------
const list=(c,x,y,k,s=.4,b='#3f9b46')=>{c.save();c.translate(x,y);c.rotate(k);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.5,-s*.55,s*1.2,0);c.quadraticCurveTo(s*.5,s*.55,0,0);c.fillStyle=b;c.fill();c.lineWidth=.07;c.strokeStyle=OBR;c.stroke();c.restore()};
function kugla(c,a,b,ob=.09){const g=c.createRadialGradient(-.35,-.4,.1,0,0,1);g.addColorStop(0,a);g.addColorStop(1,b);krug(c,0,0,.95,g);c.strokeStyle=OBR;c.lineWidth=ob;c.beginPath();c.arc(0,0,.95,0,TAU);c.stroke()}
const sjajak=c=>elip(c,-.4,-.48,.24,.13,'#ffffffb0',-.7);
const VELIKI=[['#5fc24f','#1f7a3a','#14572b'],['#ffb03a','#e06a12','#b34a08'],['#fff0a0','#e8c23a','#b88c1c'],['#ff7a5c','#d42a2a','#9c1620'],['#ffd34d','#d98f1c','#9a5a10'],['#fff3a0','#f5b81c','#c97a08']];
function crtajPlod(c,k,s,m=0,pukao=0){
 if(k=='B'){const[a,b,d]=VELIKI[m];kugla(c,a,b,.05);c.save();c.beginPath();c.arc(0,0,.92,0,TAU);c.clip();c.strokeStyle=d;c.lineWidth=.09;if(m==4)for(let i=-6;i<7;i++){put(c,[[i*.3-1,-1],[i*.3+1,1]],null,d+'90',.05);put(c,[[i*.3+1,-1],[i*.3-1,1]],null,d+'90',.05)}else for(const q of[-.75,-.4,0,.4,.75]){c.beginPath();c.ellipse(0,0,Math.abs(q),1,0,q<0?Math.PI/2:-Math.PI/2,q<0?Math.PI*1.5:Math.PI/2);c.stroke()}c.restore();
  for(const q of[-.9,-.45,0,.45,.9])list(c,q*.25,-.86,-Math.PI/2+q*.8,.42);
  for(const d2 of[-1,1]){elip(c,d2*.34,-.08,.2,.23,'#fff');krug(c,d2*.3,-.03,.1,OBR);put(c,[[d2*.6,-.42],[d2*.14,-.26]],null,OBR,.1)}
  c.fillStyle='#5a0f1e';c.beginPath();c.moveTo(-.42,.34);c.quadraticCurveTo(0,.2,.42,.34);c.quadraticCurveTo(0,.82,-.42,.34);c.fill();put(c,[[-.28,.32],[-.18,.45],[-.08,.29]],'#fff');put(c,[[.28,.32],[.18,.45],[.08,.29]],'#fff');elip(c,-.45,-.6,.2,.09,'#ffffff90',-.6);return}
 if(k=='G'){const b=['','#8c4bd0','#7a3cc0','#6a30b0'][s],n=s==1?3:s==2?7:12;c.fillStyle=OBR;const P=[];for(let i=0;i<n;i++){const R=n==3?.45:i<1?0:n==7?.62:i<4?.3:.68,a=n==12&&i>=4?(i-4)/8*TAU:n==12&&i>0?i/3*TAU:i/(n==7?6:3)*TAU;P.push([Math.cos(a)*R,Math.sin(a)*R])}const r=n==3?.48:n==7?.36:.3;
  for(const[x,y]of P)krug(c,x,y,r+.07,OBR);for(const[x,y]of P.reverse()){krug(c,x,y,r,b);krug(c,x-r*.15,y-r*.15,r*.7,'#b583ee70');krug(c,x-r*.35,y-r*.4,r*.2,'#fff')}list(c,.05,-.72,-.5,.42);return}
 if(k=='K'){kugla(c,'#a8713f','#5f371c');for(let i=0;i<26;i++){const a=slu(i)*TAU,r=slu(i,3)*.75;put(c,[[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a+.2)*(r+.14),Math.sin(a+.2)*(r+.14)]],null,'#d8a56a80',.04)}for(const[x,y]of[[-.2,-.2],[.2,-.2],[0,.12]])krug(c,x,y,.11,'#2e170b');if(pukao){put(c,[[-.9,.15],[-.5,.4],[-.3,.2],[.1,.55],[.4,.3],[.85,.45]],null,'#fff8ea',.17);put(c,[[-.9,.15],[-.5,.4],[-.3,.2],[.1,.55],[.4,.3],[.85,.45]],null,OBR,.05)}sjajak(c);return}
 if(k=='F'){c.beginPath();c.moveTo(-.85,-.5);c.quadraticCurveTo(-.3,-1,.2,-.4);c.quadraticCurveTo(.6,.2,1,.75);c.quadraticCurveTo(0,.95,-.55,.3);c.quadraticCurveTo(-.95,-.1,-.85,-.5);const g=c.createLinearGradient(-.6,-.6,.6,.8);g.addColorStop(0,'#ff5a3c');g.addColorStop(1,'#c50f22');c.fillStyle=g;c.fill();c.strokeStyle=OBR;c.lineWidth=.14;c.stroke();put(c,[[-.5,-.45],[-.1,-.35],[.2,.1]],null,'#ffd0b0',.12);put(c,[[-.75,-.55],[-1,-.95]],null,OBR,.32);put(c,[[-.75,-.55],[-1,-.95]],null,'#3f9b46',.17);return}
 if(s==4){kugla(c,'#7fd35a','#2c8a3c',.06);c.save();c.beginPath();c.arc(0,0,.91,0,TAU);c.clip();for(const q of[-.72,-.3,.12,.55]){const t=[];for(let i=0;i<=12;i++){const y=-1+i/6;t.push([q*Math.sqrt(Math.max(0,1.05-y*y))*1.25+(i%2?.06:-.06),y])}put(c,t,null,'#14602c',.15)}c.restore();put(c,[[0,-.88],[.08,-1]],null,'#6a4a20',.1)}
 else if(s==3){kugla(c,'#ffc04a','#f07a12',.07);for(let i=0;i<16;i++){const a=slu(i,1)*TAU,r=.2+slu(i,2)*.6;krug(c,Math.cos(a)*r,Math.sin(a)*r,.035,'#c9560a80')}krug(c,.05,-.72,.1,'#4a7a2c');list(c,.08,-.74,-.35,.45)}
 else if(s==2){kugla(c,'#ff6a5c','#d01f3a',.1);elip(c,0,-.74,.3,.12,'#8c1028');put(c,[[0,-.7],[.1,-1.02]],null,'#5a3418',.12);list(c,.1,-.9,-.1,.45)}
 else{kugla(c,'#6f8cf0','#3a3aa8',.15);c.strokeStyle='#26267c';c.lineWidth=.1;c.beginPath();c.arc(-.75,0,.95,-.9,.9);c.stroke()}
 sjajak(c)}
const SL=new Map();
function plodSlika(c,f,m,px){const p=f.k=='K'&&f.hp==1?1:0,kl=`${f.k}${f.k=='B'?0:f.s}${p}${m}`,r0=f.k=='B'?1.95:f.r;let e=SL.get(kl);if(!e||e.px!=px){const n=Math.ceil(r0*2.3*px/W),k=platno(n,n),q=k.getContext('2d');q.translate(n/2,n/2);q.scale(r0*px/W,r0*px/W);crtajPlod(q,f.k,f.s,m,p);e={k,px};SL.set(kl,e)}
 const v=f.r*2.3,u=f.st/.16;c.save();c.translate(f.x,f.y+f.r*u*.12);c.scale(1+u*.12,1-u*.14);c.rotate(f.k=='B'?Math.sin(f.rot)*.18:f.k=='G'?Math.sin(f.rot*.6)*.3:f.rot);c.drawImage(e.k,-v/2,-v/2,v,v);if(f.bl>0){c.globalAlpha=Math.min(.75,f.bl*2.5);krug(c,0,0,f.r*.96,'#fff')}c.restore()}

// ---------- Luce: stopala u (x,y), visina oko 1.3 ----------
function luce(c,x,y,o={}){const{hod=0,dir=1,pali=0,t=0,oma=0,jad=0,kap=0,sretna=0}=o,n=Math.sin(hod)*.17,b=hod?Math.abs(Math.cos(hod))*.05:Math.sin(t*3)*.012;
 const L=(p,f,w)=>{put(c,p,null,OBR,w+.07);put(c,p,null,f,w)};
 c.save();c.translate(x,y);c.scale(dir,1);elip(c,0,.02,.42,.07,'#00000030');
 for(const q of[-1,1]){const k=q*n;L([[q*.1,-.36],[q*.11+k,-.1]],'#ffd0a8',.12);obli(c,q*.11+k-.09,-.13-Math.max(0,k*q)*.3,.25,.13,.05,'#1f7a5c',OBR,.035)}
 c.translate(0,-b);
 c.beginPath();c.moveTo(-.17,-.78);c.lineTo(.17,-.78);c.quadraticCurveTo(.36,-.45,.37,-.27);c.quadraticCurveTo(0,-.19,-.37,-.27);c.quadraticCurveTo(-.36,-.45,-.17,-.78);c.fillStyle='#1fa39a';c.fill();c.strokeStyle=OBR;c.lineWidth=.045;c.stroke();
 c.beginPath();c.moveTo(-.02,-.74);c.lineTo(.17,-.74);c.quadraticCurveTo(.31,-.45,.29,-.3);c.quadraticCurveTo(.1,-.26,-.06,-.29);c.closePath();c.fillStyle='#fff6e4';c.fill();obli(c,.05,-.5,.16,.11,.03,'#ffd35a');
 // ražnjić u ruci
 const u=-1.32-(pali?.12:0);if(!sretna){put(c,[[.3,-.5],[.3,u]],null,OBR,.1);put(c,[[.3,-.5],[.3,u]],null,'#e8c48a',.055);put(c,[[.23,u+.04],[.3,u-.17],[.37,u+.04]],'#f4f8fa',OBR,.03);L([[.13,-.7],[.31,-.68]],'#ffd0a8',.1)}else for(const q of[-1,1])L([[q*.14,-.7],[q*.36,-1.05-Math.sin(t*9)*.05]],'#ffd0a8',.1);
 if(!sretna)L([[-.15,-.7],[-.28,-.5],[-.2,-.42]],'#ffd0a8',.1);
 // glava s crvenom maramom na točkice
 krug(c,0,-1.0,.285,OBR);krug(c,0,-1.0,.25,'#ffd0a8');put(c,[[-.2,-.9],[-.42,-.83],[-.36,-.98]],'#e02c44',OBR,.035);
 c.beginPath();c.arc(0,-1.0,.27,Math.PI*.86,Math.PI*1.93);c.quadraticCurveTo(.05,-1.1,-.255,-.9);c.fillStyle='#e02c44';c.fill();c.strokeStyle=OBR;c.lineWidth=.04;c.stroke();for(const[a,e]of[[-.15,-1.1],[0,-1.19],[.13,-1.14],[-.18,-.98],[-.03,-1.07]])krug(c,a,e,.028,'#fff');
 if(oma||jad){for(const q of[.03,.17]){put(c,[[q-.03,-1.0],[q+.03,-.94]],null,OBR,.03);put(c,[[q+.03,-1.0],[q-.03,-.94]],null,OBR,.03)}elip(c,.1,-.85,.045,.035,OBR)}
 else{for(const q of[.05,.18])elip(c,q,-.97,.03,.045,OBR);c.strokeStyle=OBR;c.lineWidth=.03;c.beginPath();c.arc(.11,-.89,.055,.1,Math.PI-.1);c.stroke()}krug(c,.02,-.89,.035,'#ff8a8070');
 if(kap){c.beginPath();c.ellipse(0,-1.24,.42,.13,0,0,TAU);c.fillStyle='#c4d2dc';c.fill();c.strokeStyle=OBR;c.lineWidth=.04;c.stroke();c.beginPath();c.arc(0,-1.25,.27,Math.PI,0);c.fillStyle='#e6eff4';c.fill();c.stroke();krug(c,0,-1.55,.06,'#e02c44')}
 c.restore();if(oma)for(let i=0;i<3;i++){const a=t*7+i*2.1;zvjezdica(c,x+Math.cos(a)*.42,y-1.5+Math.sin(a)*.1,.09,'#ffe04a')}}
function zvjezdica(c,x,y,r,f){const t=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*TAU/10,q=i%2?r*.45:r;t.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}put(c,t,f,OBR,r*.18)}

// ---------- darovi ----------
const DARB={d:'#ff8a3c',m:'#ffc53a',k:'#7a4a2a',p:'#9fb6c6',l:'#8fe0ff',s:'#ffd9ea',t:'#7ad0a0',h:'#ff5c7c',z:'#e03a3a'};
function darSl(c,k,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);krug(c,0,0,.4,OBR);krug(c,0,0,.36,'#fffaf0');krug(c,0,0,.31,DARB[k]);
 const sp=q=>{put(c,[[q,.2],[q,-.13]],null,OBR,.07);put(c,[[q-.06,-.1],[q,-.25],[q+.06,-.1]],'#fff',OBR,.025)};
 if(k=='d'){sp(-.1);sp(.1)}if(k=='m'){obli(c,-.15,-.12,.3,.3,.07,'#fff3c0',OBR,.03);obli(c,-.12,0,.24,.14,.04,'#f09a10');obli(c,-.18,-.2,.36,.09,.03,'#e02c44',OBR,.025)}
 if(k=='k')for(const[a,b]of[[-.12,.06],[.12,.06],[0,-.13]])elip(c,a,b,.06,.1,'#ffe8b8',a);
 if(k=='p'){c.beginPath();c.arc(0,.08,.2,Math.PI,0);c.closePath();c.fillStyle='#f2f8fb';c.fill();c.strokeStyle=OBR;c.lineWidth=.035;c.stroke();krug(c,0,-.16,.05,'#e02c44')}
 if(k=='l')for(let i=0;i<3;i++){const a=i*TAU/6;put(c,[[Math.cos(a)*.21,Math.sin(a)*.21],[-Math.cos(a)*.21,-Math.sin(a)*.21]],null,'#1a5f9a',.055)}
 if(k=='s'){for(const[y1,r]of[[.1,.18],[-.03,.13],[-.15,.07]])elip(c,0,y1,r,.09,'#fff');krug(c,0,-.22,.055,'#e02c44')}
 if(k=='t'){krug(c,0,0,.2,'#fff');put(c,[[0,-.12],[0,0],[.09,.05]],null,OBR,.045)}
 if(k=='h'){c.fillStyle='#fff';c.beginPath();c.moveTo(0,.2);c.bezierCurveTo(-.36,-.05,-.16,-.3,0,-.1);c.bezierCurveTo(.16,-.3,.36,-.05,0,.2);c.fill()}
 if(k=='z'){obli(c,-.08,-.1,.16,.3,.03,'#ffd35a',OBR,.03);put(c,[[0,-.1],[.06,-.2]],null,OBR,.03);krug(c,.09,-.22,.06,'#fff3a0')}
 c.restore()}

// ---------- pozornice ----------
function podloga(m,px){const k=platno(px,px*VH/W),c=k.getContext('2d'),T=TEME[m];c.scale(px/W,px/W);const g=c.createLinearGradient(0,0,0,12);g.addColorStop(0,T.neb[0]);g.addColorStop(1,T.neb[1]);c.fillStyle=g;c.fillRect(0,0,W,VH);
 const oblak=(x,y,s,a=.55)=>{c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();for(const[u,v,r]of[[0,0,.6],[.7,.12,.46],[-.7,.14,.42],[.25,-.3,.45]]){c.moveTo(x+u*s+r*s,y+v*s);c.arc(x+u*s,y+v*s,r*s,0,TAU)}c.fill()};
 const kuca=(x,y,w,b,kr,h=12-y)=>{c.fillStyle=b;c.fillRect(x,y,w,h);put(c,[[x-.15,y],[x+w/2,y-.75],[x+w+.15,y]],kr);for(let j=0;j<Math.floor(h/1.5);j++)for(let i=0;i<Math.floor(w/.75);i++)obli(c,x+.22+i*.75,y+.4+j*1.45,.34,.6,[.17,.17,0,0],'#00000022')};
 if(m==0){krug(c,7.6,2.4,1.5,'#fff6d080');krug(c,7.6,2.4,1.05,'#fffbe6');kuca(-.3,5.2,2.3,'#f6c07c','#dd8a58');kuca(2.2,6.2,1.7,'#f9d194','#e09a62');kuca(6.1,5.8,1.7,'#f4b87a','#d98058');kuca(8,4.6,2.4,'#f8ca8c','#dd8a58');obli(c,4.3,3.6,1.3,8.5,0,'#f3b374');put(c,[[4.15,3.6],[4.95,1.7],[5.75,3.6]],'#cf7650');krug(c,4.95,4.6,.4,'#fff3d8');put(c,[[4.95,4.32],[4.95,4.6],[5.13,4.7]],null,'#a8563a',.05);
  for(const[x,b]of[[.2,'#e8604c'],[3.6,'#3aa58c'],[7,'#e8604c']]){c.fillStyle='#b9704a';c.fillRect(x+.1,9.2,.1,2.8);c.fillRect(x+2.6,9.2,.1,2.8);obli(c,x+.1,10.7,2.6,1.3,.06,'#d99562');for(let i=0;i<7;i++){obli(c,x+i*.4,8.5,.4,.95,[0,0,.2,.2],i%2?'#fff4dc':b)}for(let i=0;i<8;i++)krug(c,x+.35+i*.3,10.6,.17,['#f0a03a','#d84a4a','#8ab84a'][Math.floor(i/3)])}c.fillStyle='#ffe9b060';c.fillRect(0,5,W,7)}
 if(m==1){krug(c,2.4,2.3,1,'#fffbe0');oblak(6.5,2,1.1);oblak(9,3.6,.7);for(const[y,f,a]of[[6.2,'#a6d088',1],[7.7,'#86bd68',2.6],[9.3,'#68a450',4]]){const t=[[0,12]];for(let x=0;x<=10;x+=.5)t.push([x,y+Math.sin(x*.55+a)*.7]);t.push([10,12]);put(c,t,f)}kuca(7.2,6.2,1.1,'#fff0c8','#cf6a48',1.4);
  for(let r=0;r<3;r++)for(let i=0;i<9;i++){const y=9.6+r*.85,x=i*1.25+(r%2)*.6-.2,s=.5+r*.15;put(c,[[x,y],[x,y+s]],null,'#6b4a2c70',.07);for(let j=0;j<4;j++)krug(c,x+(slu(i,j,r)-.5)*.7,y-.05+(slu(i,j,r+3)-.5)*.35,.22*s+.1,j%2?'#4f8f3e':'#5da048')}c.fillStyle='#fbf8c848';c.fillRect(0,5,W,7)}
 if(m==2){krug(c,8,1.9,.95,'#fffbe0');oblak(2.4,2,1);oblak(5.8,3.2,.75);put(c,[[0,7.4],[1.5,6.6],[3.4,7],[5,6.3],[7.4,7],[10,6.5],[10,8],[0,8]],'#8cc0d0');c.fillStyle='#2fa3cf';c.fillRect(0,7.5,W,5);for(let i=0;i<34;i++){const y=7.7+slu(i,2)*3.6;put(c,[[slu(i)*10,y],[slu(i)*10+.3+slu(i,3)*.6,y]],null,'#ffffff40',.05)}
  for(const[x,y,s]of[[2.2,8.7,1],[7.4,9.4,1.3]]){put(c,[[x-.9*s,y],[x+.9*s,y],[x+.6*s,y+.4*s],[x-.6*s,y+.4*s]],'#f8f2e2');put(c,[[x,y-.1],[x,y-1.9*s]],null,'#8a6a4a',.06);put(c,[[x+.08,y-1.85*s],[x+.85*s,y-.2],[x+.08,y-.2]],'#ffffffd0');put(c,[[x-.08,y-1.5*s],[x-.6*s,y-.2],[x-.08,y-.2]],'#ff9a7ad0')}}
 if(m==3){for(let i=0;i<5;i++){c.fillStyle='#ffe6c050';c.fillRect(.4+i*1.95,1,1.4,3.2);put(c,[[.4+i*1.95,2.6],[1.8+i*1.95,2.6]],null,'#d9805c60',.06)}
  for(const[x,f]of[[.4,'#ffb84a'],[3.8,'#f0566a'],[7.2,'#a6cf4a']]){obli(c,x,6.2,2.4,5.8,[1,1,.1,.1],'#c9d6d6b0');obli(c,x+.3,7.6,1.8,3.7,.3,'#ffffff80');obli(c,x+.3,8.6,1.8,2.7,[0,0,.3,.3],f+'c0');for(let i=0;i<4;i++)krug(c,x+.6+i*.4,9+slu(i,x)*1.8,.09,'#ffffff80');put(c,[[x+1.2,6.2],[x+1.2,5.2],[x+3,5.2]],null,'#b86a52',.28)}c.fillStyle='#ffd9b058';c.fillRect(0,4,W,8)}
 if(m==4){for(let i=0;i<6;i++)for(let j=0;j<8;j++)obli(c,i*1.8+(j%2?-.9:0)+.05,j*1.5+.05,1.7,1.4,.12,'#ffffff'+(20+Math.floor(slu(i,j)*30)));for(let i=0;i<14;i++){const x=i*.75,h=.5+slu(i,5)*1.3;put(c,[[x,0],[x+.55,0],[x+.27,h]],'#ffffffb0')}for(const[x,y,s]of[[.5,10.4,1.6],[2,10.8,1.2],[7.6,10.3,1.7]]){obli(c,x,y,s,12-y,.12,'#a8d8f6');put(c,[[x+.2,y+.25],[x+s*.5,y+.25]],null,'#ffffffb0',.09)}for(let i=0;i<40;i++)krug(c,slu(i,7)*10,slu(i,8)*11,.03+slu(i,9)*.05,'#ffffffb0')}
 if(m==5){for(let i=0;i<70;i++)krug(c,slu(i,1)*10,slu(i,2)*7,.015+slu(i,3)*.035,'#fff3d8b0');c.strokeStyle='#e88ab050';c.lineWidth=.09;for(const r of[2.5,2.1]){c.beginPath();c.arc(6.8,6.6,r,0,TAU);c.stroke()}for(let i=0;i<10;i++){const a=i*TAU/10,x=6.8+Math.cos(a)*2.5,y=6.6+Math.sin(a)*2.5;put(c,[[6.8,6.6],[x,y]],null,'#e88ab040',.05);krug(c,x,y,.3,['#ffb84a70','#5ad0c070','#ff6a8a70'][i%3])}put(c,[[5.4,12],[6.8,6.6],[8.2,12]],null,'#e88ab050',.14);
  for(const[x,b]of[[-.2,'#c23a6a'],[2.6,'#2f7f9a']]){put(c,[[x,9.7],[x+1.3,8.1],[x+2.6,9.7]],b);for(let i=1;i<5;i+=2)put(c,[[x+i*.52,9.7],[x+1.3,8.1],[x+i*.52+.52,9.7]],'#f8dcc890');c.fillStyle=b+'a0';c.fillRect(x+.15,9.7,2.3,2.3);obli(c,x+.8,10.4,1,1.6,[.5,.5,0,0],'#ffcf7a90')}
  for(const[y,q]of[[.9,.8],[2.2,.7]]){const t=[];for(let x=0;x<=10;x+=.5)t.push([x,y+Math.sin(x/10*Math.PI*2)**2*q]);put(c,t,null,'#1d0f38',.05);t.forEach(([x,v],i)=>{if(i%2)return;krug(c,x,v+.24,.36,'#ffd07a28');elip(c,x,v+.24,.17,.21,['#ffb84a','#ff6a7a','#6ad6c0'][i/2%3])})}}
 // pod
 c.fillStyle=T.pod[0];c.fillRect(0,12,W,.7);c.fillStyle=T.pod[1];c.fillRect(0,12.32,W,.4);for(let i=0;i<13;i++)put(c,[[i*.85+.3,12.12],[i*.85+.1,12.32]],null,T.pod[1],.04);c.fillStyle='#ffffff50';c.fillRect(0,12,W,.07);return k}

function scena(c,G,bg,o){const{px,t,m,fx,tres,kr=0}=o,T=TEME[m],p=G.p;c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.setTransform(px/W,0,0,px/W,0,0);if(tres)c.translate(Math.sin(t*70)*.12*tres,Math.cos(t*57)*.1*tres);
 if(G.L.v){const v=G.vj;c.lineCap='round';for(let i=0;i<14;i++){const x=((slu(i)*12+o.vjx*(1+slu(i,2)))%12+12)%12-1,y=.6+slu(i,4)*10;put(c,[[x,y],[x+v*.9,y]],null,'#ffffff90',.05)}}
 if(G.L.t){c.fillStyle='#262d38';c.fillRect(0,12.02,W,.3);for(let i=-1;i<13;i++){const x=i*.85+((t*G.L.t)%.85+.85)%.85,d=Math.sign(G.L.t)*.14;put(c,[[x-d,12.07],[x+d*.4,12.17],[x-d,12.27]],null,'#ffd35a',.06)}}
 if(G.L.i){c.fillStyle='#ffffffa0';c.fillRect(0,12,W,.12)}
 for(const z of G.z){if(!z.ziv)continue;const{x,y,w,h}=z;if(z.k=='#'){obli(c,x+.03,y+.03,w-.06,h-.06,.06,'#d89a55',OBR,.06);for(const q of[.24,.5])put(c,[[x+.08,y+q],[x+w-.08,y+q]],null,'#8a5426',.05);for(const q of[.14,w-.14])put(c,[[x+q,y+.08],[x+q,y+h-.08]],null,'#a86a34',.1)}
  else{obli(c,x+.03,y+.03,w-.06,h-.06,.12,T.z,OBR,.06);obli(c,x+.1,y+.08,w-.2,.1,.05,T.zs);if(z.k=='~')for(const q of[.3,w-.3])krug(c,x+q,y+h*.62,.09,'#ffd35a')}}
 for(const h of G.h){if(h.k=='k'){elip(c,h.x,h.y,.08,.14,OBR);elip(c,h.x,h.y,.05,.1,'#ffe8b8');continue}const b=h.k=='m'?'#ffb81c':'#fff3d0',a=[];if(h.st>0&&h.st<.8&&t*12%2<1)continue;for(let y=h.y+.2;y<H-.1;y+=.25)a.push([h.x+(h.st?0:Math.sin(y*5+t*30)*.045),y]);a.push([h.x,H]);put(c,a,null,OBR,.15);put(c,a,null,b,.08);put(c,[[h.x-.14,h.y+.32],[h.x,h.y],[h.x+.14,h.y+.32]],'#f4f8fa',OBR,.05)}
 for(const f of G.f)elip(c,f.x,12.06,f.r*(.35+.5*f.y/H),.07,'#00000028');
 for(const d of G.d)if(d.t<5||t*8%2<1)darSl(c,d.k,d.x,d.y+Math.sin(t*5)*.04);
 if(!(p.inv>0&&!G.over&&t*14%2<1))luce(c,p.x,H,{hod:p.hod,dir:p.dir,pali:p.pali,t,oma:p.oma,jad:p.inv>1.9||G.over&&G.over!='win',kap:G.kap,sretna:G.over=='win'});
 for(const f of G.f)plodSlika(c,f,m,px);
 if(G.led>0){c.globalAlpha=Math.min(1,G.led)*.5;for(const f of G.f){krug(c,f.x,f.y,f.r*1.04,'#bff0ff')}c.globalAlpha=1}
 for(const o of G.o){c.save();c.translate(o.x,o.y);c.scale(-o.d,1);for(const q of[-1,1])elip(c,.08*q+.05,-.26,.12,.22+Math.sin(t*60)*.05,'#ffffffb0',q*.4);elip(c,0,0,.36,.24,OBR);elip(c,0,0,.31,.19,'#ffc928');for(const x of[-.02,.14])put(c,[[x,-.16],[x,.16]],null,OBR,.07);krug(c,-.2,-.03,.05,OBR);put(c,[[.32,0],[.46,.03]],null,OBR,.05);c.restore()}
 for(const f of fx){c.save();f.d(c,f.t/f.T);c.restore()}
 if(G.led>0||G.slag>0){c.fillStyle=G.led>0?'#9fe8ff30':'#ffe0f030';c.fillRect(0,0,W,VH)}
 if(G.spreman>0&&!G.over){const u=Math.min(1,G.spreman*2);c.globalAlpha=u;c.textAlign='center';c.lineJoin='round';c.font='1px "Titan One",sans-serif';c.lineWidth=.22;c.strokeStyle=OBR;const n=G.spreman>.5?'Pripremi se':'Kreni!';c.strokeText(n,5,7);c.fillStyle='#ffe04a';c.fillText(n,5,7);c.globalAlpha=1}}
