'use strict';
// Sve se crta u mjeri polja (1 = jedno polje).
const TAU=Math.PI*2;
const TEME=[
 {neb:['#1d4a50','#0f2a33'],dek:'#28606425',svj:'#ffcf87',kam:['#7f9c96','#56736f','#38504f'],rub:'#a9c46c',blok:['#ffd08a','#ee9a3c','#b8611c'],str:'#0c2028'},
 {neb:['#6b2c3a','#371527'],dek:'#b0584a30',svj:'#ffd9a0',kam:['#c58a5c','#93583c','#613528'],rub:'#e8b878',blok:['#9df0dc','#3fbda6','#1d7a74'],str:'#26101c'},
 {neb:['#dff3d4','#8ccfb4'],dek:'#ffffff80',svj:'#fffbe0',kam:['#5f9c78','#3d7560','#27524a'],rub:'#a6dc6a',blok:['#ffb9a0','#ee7657','#b04438'],str:'#1d463f'},
 {neb:['#243a86','#161b4a'],dek:'#8fa6ff28',svj:'#cfd8ff',kam:['#8f9ce0','#5f69b4','#3c4282'],rub:'#c9d2ff',blok:['#fff0a6','#f7c640','#bd8420'],str:'#0f1334'},
 {neb:['#ffc98a','#e2607a'],dek:'#fff0d030',svj:'#fff1c8',kam:['#9a5a86','#6d3b68','#46264c'],rub:'#ffd9a8',blok:['#d6fbff','#5cc8e0','#2a83ac'],str:'#3a1c40'}];
const BOJE={g:'#ff5c8a',c:'#ffd24d',k:'#ffe07a',f:'#ff8a3c',h:'#8fe3ff'};
const slu=(x,y,k=0)=>{const s=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
const krug=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const elip=(c,x,y,a,b,f,k=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),k,0,TAU);c.fill()};
const put=(c,t,f,s,w)=>{c.beginPath();t.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}};
const obli=(c,x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
const sjaj=(c,x,y,r,b,a=.5)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,b);g.addColorStop(1,b.slice(0,7)+'00');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1};
const platno=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k};

// ---------- mirna podloga: zid sobe, kamen, trnje, rune ----------
function dekor(c,kat,T){const L=(t,w=.05)=>put(c,t,null,T.dek,w);
 if(kat==0){ // svodovi i bačve
  for(const x of[0,3,6]){c.fillStyle=T.dek;c.beginPath();c.moveTo(x+.35,11);c.lineTo(x+.35,3.2);c.arc(x+1.5,3.2,1.15,Math.PI,0);c.lineTo(x+2.65,11);c.fill()}
  for(let i=0;i<34;i++){const x=slu(i,1)*9,y=slu(i,2)*11;obli(c,x,y,.5,.22,.06,'#ffffff08')}}
 if(kat==1){for(let r=0;r<6;r++){const y=r*1.9+.1;c.fillStyle='#1c0a1435';c.fillRect(0,y,9,1.6);let x=.1;for(let i=0;x<8.8;i++){const w=.14+slu(i,r)*.2,h=.85+slu(i,r,2)*.55;if(slu(i,r,5)>.13){obli(c,x,y+1.6-h,w,h,.03,['#a8454a40','#c98a4a38','#5a7a7a40','#7a4a7a40','#d8b07a30'][Math.floor(slu(i,r,3)*5)]);c.fillStyle='#ffe0a020';c.fillRect(x,y+1.6-h+.14,w,.05)}x+=w+.03}c.fillStyle='#e0a07028';c.fillRect(0,y+1.6,9,.14)}}
 if(kat==2){for(const x of[1.5,4.5,7.5])L([[x,0],[x,11]],.09);for(const y of[2.2,4.4,6.6,8.8])L([[0,y],[9,y]],.06);
  for(let i=0;i<26;i++){const x=slu(i,4)*9,y=11-slu(i,5)**2*7,s=.4+slu(i,6)*.8;c.save();c.translate(x,y);c.rotate((slu(i,7)-.5)*2);c.fillStyle='#4fae8a30';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.6,-s*.6,0,-s*1.6);c.quadraticCurveTo(-s*.6,-s*.6,0,0);c.fill();c.restore()}
  put(c,[[0,0],[3,0],[0,5]],'#ffffff30');put(c,[[4.5,0],[6,0],[0,10],[0,7.500]],'#ffffff22')}
 if(kat==3){for(let i=0;i<110;i++)krug(c,slu(i,8)*9,slu(i,9)*11,.015+slu(i,10)*.035,`rgba(255,255,255,${.2+slu(i,11)*.6})`);
  krug(c,6.9,1.9,1.05,'#f4eecb22');krug(c,6.9,1.9,.8,'#f4eecb50');krug(c,6.55,1.7,.72,'#2338809a');
  for(const z of[[[.8,2],[1.8,1.2],[2.9,1.9],[3.4,3.2],[2.2,3.7]],[[5.3,6.4],[6.4,5.7],[7.8,6.3],[7.3,7.600]],[[.7,8],[1.9,7.300],[2.9,8.300],[2.1,9.400]]]){L(z,.03);for(const[x,y]of z)krug(c,x,y,.07,'#e4eaff90')}}
 if(kat==4){krug(c,6.6,7.2,1.9,'#fff3c840');krug(c,6.6,7.2,1.35,'#fff3c870');
  const obl=(x,y,s,a)=>{c.fillStyle=`rgba(255,240,225,${a})`;for(const[u,v,r]of[[0,0,.6],[.7,.1,.5],[-.7,.12,.45],[.2,-.35,.5]]){c.beginPath();c.arc(x+u*s,y+v*s,r*s,0,TAU);c.fill()}};obl(1.6,2,1.1,.14);obl(7,3.6,.9,.13);obl(3,6,1.3,.12);obl(1,9.5,1.6,.12);obl(6,10.6,2,.14);
  put(c,[[0,11],[0,9.8],[1.4,8.9],[2.4,9.7],[4,8.6],[5.4,9.8],[7,9],[9,10],[9,11]],'#8a3c6a35')}}
function kamenje(c,G,T){const K=(x,y)=>x<0||x>=W||y<0||y>=H||[KAMEN,GARL,GARD].includes(G.g[ix(x,y)]);
 c.save();c.shadowColor=T.str+'90';c.shadowBlur=c.getTransform().a*.16;c.shadowOffsetY=c.getTransform().a*.07;c.beginPath();
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(K(x,y)){const r=.17,o=(a,b)=>K(x+a,y)||K(x,y+b)?0:r;c.roundRect(x-.004,y-.004,1.008,1.008,[o(-1,-1),o(1,-1),o(1,1),o(-1,1)])}
 c.fillStyle=T.kam[1];c.fill();c.restore();
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(K(x,y)){
  for(let i=0;i<2;i++){const w=.28+slu(x,y,i)*.34;obli(c,x+.1+slu(x,y,i+4)*(.8-w),y+.3+i*.33,w,.2,.06,i?T.kam[2]+'70':T.kam[0]+'45')}
  if(!K(x,y+1)){obli(c,x+(K(x-1,y)?0:.05),y+.86,1-(K(x-1,y)?0:.05)-(K(x+1,y)?0:.05),.14,.05,T.kam[2])}
  if(!K(x,y-1)){const a=K(x-1,y)&&!K(x-1,y-1)?0:.03,b=K(x+1,y)&&!K(x+1,y-1)?0:.03;obli(c,x+a,y,1-a-b,.17,[a?.12:0,b?.12:0,.03,.03],T.rub);c.fillStyle=T.rub;for(let i=0;i<4;i++)krug(c,x+.14+i*.24,y+.16,.05+slu(x,y,i+9)*.05,T.rub);c.fillStyle='#ffffff50';c.fillRect(x+a+.05,y+.02,1-a-b-.1,.035)}}}
function podloga(G,kat,px){const T=TEME[kat],k=platno(px,Math.round(px*H/W)),c=k.getContext('2d'),s=px/W;c.scale(s,s);
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,T.neb[0]);g.addColorStop(1,T.neb[1]);c.fillStyle=g;c.fillRect(0,0,W,H);dekor(c,kat,T);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G.g[ix(x,y)]==RUNA){const s=kat==4?'#7a2a68':'#b9a6ff';obli(c,x,y,1,1,0,s+'30');c.save();c.translate(x+.5,y+.5);c.strokeStyle=s+'a0';c.lineWidth=.045;c.lineCap='round';c.beginPath();const v=Math.floor(slu(x,y)*3);if(v==0){c.moveTo(0,-.24);c.lineTo(0,.24);c.moveTo(0,-.1);c.lineTo(.16,-.22);c.moveTo(0,.06);c.lineTo(.16,-.06)}else if(v==1){c.moveTo(-.14,.24);c.lineTo(-.14,-.24);c.lineTo(.14,.24);c.lineTo(.14,-.24)}else{c.moveTo(0,-.24);c.lineTo(.17,0);c.lineTo(0,.24);c.lineTo(-.17,0);c.closePath()}c.stroke();c.restore()}
 kamenje(c,G,T);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G.g[ix(x,y)]==TRN){for(const[a,h,n]of[[.14,.42,-.05],[.38,.56,.03],[.63,.5,-.02],[.86,.4,.06]])put(c,[[x+a-.13,y+1],[x+a+n,y+1-h],[x+a+.13,y+1]],kat==4||kat==3?'#e8e2f4':'#7a2348'),put(c,[[x+a-.02,y+1],[x+a+n,y+1-h],[x+a+.13,y+1]],kat==4||kat==3?'#a79cc6':'#54143a');}
 return k}

// ---------- dijelovi ----------
function blok(c,x,y,T,pukao,taj,t,z=1){c.save();c.translate(x+.5,y+.5);c.scale(z,z);const g=c.createLinearGradient(0,-.5,0,.5);g.addColorStop(0,T.blok[0]);g.addColorStop(.25,T.blok[1]);g.addColorStop(1,T.blok[2]);
 obli(c,-.48,-.48,.96,.96,.17,T.blok[2]);obli(c,-.48,-.48,.96,.9,.17,g);obli(c,-.34,-.32,.68,.56,.1,'#ffffff2e');obli(c,-.36,-.44,.72,.07,.03,'#ffffffa0');
 if(taj){const b=.5+.5*Math.sin(t*3+x+y);c.globalAlpha=.35+.6*b;zvijezda(c,0,-.04,.24+.05*b,'#fffbe6');c.globalAlpha=1}
 if(pukao)put(c,[[-.1,-.46],[.06,-.2],[-.12,.02],[.1,.2],[0,.44]],null,T.str,.06),put(c,[[.06,-.2],[.3,-.1]],null,T.str,.05),put(c,[[-.12,.02],[-.36,.14]],null,T.str,.05);c.restore()}
const zvijezda=(c,x,y,r,f)=>{const p=[];for(let i=0;i<8;i++){const a=i*TAU/8,k=i%2?r*.32:r;p.push([x+Math.sin(a)*k,y-Math.cos(a)*k])}put(c,p,f)};
function daska(c,x,y,T,k){const d=k?Math.sin(k*70)*.03:0;c.save();c.translate(x+d,y);obli(c,.01,.01,.98,.3,.06,'#6e4022');obli(c,.01,.01,.98,.22,.06,'#c98d52');put(c,[[.15,.1],[.45,.13]],null,'#8a5630',.03);put(c,[[.55,.07],[.6,.17],[.72,.12]],null,'#5a3218',.035);for(const a of[.12,.88])put(c,[[a,.28],[a+(a<.5?.12:-.12),.62]],null,'#8a563090',.06);c.restore()}
function predmet(c,k,x,y,t){const b=Math.sin(t*2.6+x*1.7)*.05;c.save();c.translate(x+.5,y+.5+b);sjaj(c,0,0,.62,BOJE[k],k=='k'?.6:.34);
 if(k=='k')kljuc(c,0,0,.9,-.6);
 if(k=='c'){const w=Math.abs(Math.cos(t*2+x+y))*.17+.05;elip(c,0,.02,w+.02,.24,'#a86a12');elip(c,0,0,w,.22,'#ffcf45');elip(c,0,0,w*.62,.14,'#ffe99a')}
 if(k=='g'){put(c,[[0,.28],[-.27,-.04],[-.15,-.22],[.15,-.22],[.27,-.04]],'#e2336b');put(c,[[0,.28],[-.1,-.04],[.1,-.04]],'#ff86a8');put(c,[[-.27,-.04],[-.15,-.22],[-.1,-.04]],'#ff6c96');put(c,[[-.1,-.04],[-.15,-.22],[.15,-.22],[.1,-.04]],'#ffc4d5')}
 if(k=='f'){obli(c,-.08,-.3,.16,.16,.03,'#d9b27c');elip(c,0,.06,.23,.23,'#ffffff55');elip(c,0,.09,.19,.18,'#ff7a2c');elip(c,0,.13,.1,.11,'#ffe07a')}
 if(k=='h'){put(c,[[-.17,-.26],[.17,-.26],[-.17,.26],[.17,.26]],'#e8fbff');put(c,[[-.1,.24],[0,.1],[.1,.24]],'#eebd55');for(const s of[-1,1])obli(c,-.22,s*.27-.035,.44,.07,.03,'#a8703a')}
 c.restore()}
function kljuc(c,x,y,s,r){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);for(const[f,w,d]of[['#8a5510',.15,.02],['#ffd357',.095,0]]){c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.arc(0,-.2+d,.13,0,TAU);c.moveTo(0,-.07+d);c.lineTo(0,.32+d);c.lineTo(.13,.32+d);c.moveTo(0,.19+d);c.lineTo(.1,.19+d);c.stroke()}c.restore()}
function vrata(c,x,y,otv,t,T){c.save();c.translate(x+.5,y+1);const lk=(w,h,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h+w);c.arc(0,-h+w,w,Math.PI,0);c.lineTo(w,0);c.fill()};
 if(otv)sjaj(c,0,-.45,1.15,'#fff0b0',.65+.15*Math.sin(t*4));lk(.47,.98,'#3a2230');lk(.42,.93,T.rub);lk(.34,.85,otv?'#fff6d0':'#7a4326');
 if(otv){lk(.26,.72,'#ffe28a');lk(.15,.5,'#ffffff')}else{for(const a of[-.12,.11])put(c,[[a,0],[a,-.78]],null,'#54290f',.03);for(const h of[-.2,-.6])put(c,[[-.31,h],[.31,h]],null,'#c9a35a',.05);krug(c,0,-.4,.1,'#ffd357');krug(c,0,-.42,.038,'#3a1a08');put(c,[[0,-.41],[0,-.35]],null,'#3a1a08',.04)}c.restore()}

function junak(c,x,y,o){// o: dir,cr,cast,hod,gr,vy,t,mrt
 c.save();c.translate(x,y);if(o.mrt)c.rotate(o.mrt*2.2*-o.dir);c.scale(o.dir,1);const v=o.gr?0:Math.max(-1,Math.min(1,o.vy/10)),cr=o.cr?.62:1,kor=o.gr?Math.sin(o.hod*7):.6,dis=o.gr&&!o.mice?Math.sin(o.t*3)*.012:0;
 elip(c,-.1-kor*.09,-.05,.1,.06,'#33203a');elip(c,.09+kor*.09,-.05,.1,.06,'#33203a');
 c.scale(1+v*v*-.06+(1-cr)*.25,cr*(1+v*v*.07+dis));
 // plašt
 c.beginPath();c.moveTo(-.12,-.55);c.quadraticCurveTo(-.36-(o.mice?.07:0),-.25+v*-.12,-.31-(o.mice?.12:0),-.06-v*.1);c.quadraticCurveTo(0,.02,.25,-.06);c.quadraticCurveTo(.27,-.35,.12,-.55);c.closePath();c.fillStyle='#f7efdc';c.fill();c.lineWidth=.035;c.strokeStyle='#4a3148';c.stroke();
 c.beginPath();c.moveTo(-.3,-.1);c.quadraticCurveTo(0,-.02,.25,-.1);c.strokeStyle='#d8573f';c.lineWidth=.05;c.stroke();
 // kapuljača
 c.beginPath();c.moveTo(-.44,-.86-v*.1);c.quadraticCurveTo(-.2,-1.02,.06,-.9);c.quadraticCurveTo(.33,-.8,.27,-.52);c.quadraticCurveTo(0,-.4,-.25,-.5);c.quadraticCurveTo(-.3,-.72,-.44,-.86-v*.1);c.closePath();c.fillStyle='#fff8e6';c.fill();c.strokeStyle='#4a3148';c.lineWidth=.035;c.stroke();
 elip(c,.09,-.65,.165,.15,'#2b1c3a');const tr=Math.sin(o.t*1.3)>.985?.1:1;for(const a of[.05,.175])elip(c,a,-.655,.028,.05*tr,o.mrt?'#ff8a7a':'#ffe9a0');
 obli(c,-.2,-.5,.42,.09,.045,'#d8573f');put(c,[[-.16,-.46],[-.36,-.4+Math.sin(o.t*6)*.03-v*.12],[-.32,-.31-v*.12]],'#d8573f');
 // štap u obliku ključa
 const z=o.cast>0?1.25*Math.sin(Math.min(1,(.22-o.cast)/.12)*Math.PI/2):0;c.translate(.2,-.34);c.rotate(z+.12);krug(c,0,0,.06,'#f7efdc');c.save();c.translate(0,-.18);c.rotate(Math.PI);c.translate(0,-.1);c.restore();
 for(const[f,w]of[['#7a4a10',.1],['#ffd357',.06]]){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(0,.2);c.lineTo(0,-.32);c.moveTo(0,.17);c.lineTo(.08,.17);c.stroke();c.beginPath();c.arc(0,-.41,.085,0,TAU);c.stroke()}
 if(o.cast>0){sjaj(c,0,-.41,.45,'#fff2b0',.9);zvijezda(c,0,-.41,.2,'#fff')}else krug(c,0,-.41,.045,'#bff6ff');c.restore()}

function neman(c,k,x,y,o,t){c.save();c.translate(x,y);const sm=o.dx<0?-1:1;
 if(k=='a'){c.scale(sm,1);const s=Math.sin(t*5)*.03;c.fillStyle='#e9cf8f';c.beginPath();c.moveTo(-.42,.48);c.quadraticCurveTo(-.1,.24,.16,.32);c.lineTo(.2,.05);c.quadraticCurveTo(.4,-.02,.42,.2);c.quadraticCurveTo(.44,.48,.3+s,.49);c.closePath();c.fill();for(const a of[.24,.36])put(c,[[a,.08],[a+.04,-.12+s]],null,'#e9cf8f',.045),krug(c,a+.04,-.13+s,.05,'#fff'),krug(c,a+.055,-.13+s,.025,'#2b1c3a');
  krug(c,-.08,.12,.32,'#5b3a8c');krug(c,-.08,.1,.29,'#9a6fd0');c.strokeStyle='#5b3a8c';c.lineWidth=.05;c.beginPath();for(let a=0;a<11;a+=.4)c.lineTo(-.08+Math.cos(a)*(.25-a*.021),.11+Math.sin(a)*(.25-a*.021));c.stroke();elip(c,-.16,-.06,.07,.04,'#ffffff80',-.5)}
 if(k=='b'){c.scale(sm,1);const l=o.lov,b=Math.abs(Math.sin(t*(l?16:7)))*.05;for(const a of[-.14,.12])elip(c,a+Math.sin(t*(l?16:7)+a*20)*.06,.45,.1,.06,'#3f2a16');c.translate(0,-b);
  const p=[];for(let i=0;i<22;i++){const a=i*TAU/22,r=i%2?.31:.41;p.push([Math.cos(a)*r,.12+Math.sin(a)*r*.92])}put(c,p,'#7a4a26');krug(c,0,.12,.31,'#a5683a');put(c,[[-.24,-.12],[-.36,-.42],[-.06,-.22]],'#f1ddb4');put(c,[[.24,-.12],[.36,-.42],[.06,-.22]],'#f1ddb4');for(const a of[.0,.2])krug(c,a,.03,.085,'#fff'),krug(c,a+.03,.04,.042,l?'#d3202a':'#241208');put(c,[[-.1,-.1],[.06,-.04]],null,'#4a2810',.05);put(c,[[.3,-.1],[.16,-.04]],null,'#4a2810',.05);obli(c,-.04,.2,.28,l?.14:.07,.04,'#3a140c');for(const a of[.0,.14])put(c,[[a,.2],[a+.06,.2],[a+.03,.27]],'#fff')}
 if(k=='s'||k=='S'){sjaj(c,0,0,.95,'#7fe9ff',.75);for(let i=0;i<7;i++){const a=i*TAU/7+t*5,r=.3+.12*Math.sin(t*17+i*2);put(c,[[Math.cos(a-.25)*.18,Math.sin(a-.25)*.18],[Math.cos(a)*r*1.2,Math.sin(a)*r*1.2],[Math.cos(a+.25)*.18,Math.sin(a+.25)*.18]],'#58d6ff')}krug(c,0,0,.22,'#c9f7ff');krug(c,0,0,.13,'#fff');for(const a of[-.07,.07])krug(c,a,0,.035,'#0d4a6a')}
 if(k=='d'||k=='e'){const s=k=='d'?sm:1;c.scale(s,1);sjaj(c,0,0,.75,'#c7b8ff',.4);c.beginPath();c.moveTo(-.33,.4);c.quadraticCurveTo(-.4,-.44,0,-.44);c.quadraticCurveTo(.4,-.44,.33,.4);for(let i=0;i<3;i++){const x0=.33-i*.22;c.quadraticCurveTo(x0-.055,.24+Math.sin(t*6+i)*.04,x0-.11,.36);c.quadraticCurveTo(x0-.165,.48,x0-.22,.38)}c.closePath();c.fillStyle='#f0ebffea';c.fill();c.strokeStyle='#6a55a8';c.lineWidth=.04;c.stroke();
  const ey=k=='e'?o.dy*.06:0;for(const a of[-.04,.18])elip(c,a,-.12+ey,.055,.085,'#2f2158');elip(c,.07,.08+ey,.06,o.raz?.1:.045,'#2f2158');elip(c,-.13,.02+ey,.05,.03,'#ff9fc060');elip(c,.27,.02+ey,.04,.03,'#ff9fc060')}
 c.restore()}
function glava(c,x,y,d,nap,T){c.save();c.translate(x+.5,y+.5);c.scale(d,1);obli(c,-.5,-.5,1,1,.14,T.kam[2]);obli(c,-.44,-.44,.86,.86,.14,T.kam[0]);put(c,[[-.3,-.44],[-.16,-.62],[-.02,-.44]],T.kam[0]);
 put(c,[[-.02,-.26],[.4,-.12]],null,T.str,.1);krug(c,.2,-.04,.09,nap?'#ffef9a':'#ffb14a');krug(c,.23,-.04,.04,'#4a1408');obli(c,.02,.16,.42,.24,.08,T.str);if(nap){sjaj(c,.4,.3,.5,'#ff8a3c',nap);obli(c,.1,.2,.34,.16,.06,'#ff9a3c')}for(const a of[.08,.24])put(c,[[a,.16],[a+.1,.16],[a+.05,.25]],'#fff3dc');c.restore()}
function zrcalo(c,x,y,t,bl){c.save();c.translate(x+.5,y+.5);sjaj(c,0,0,.8,'#d58cff',.35+bl*.5);elip(c,0,.0,.4,.5,'#7a4a10');elip(c,0,0,.36,.46,'#ffd357');elip(c,0,0,.29,.39,'#3b1760');c.save();c.beginPath();c.ellipse(0,0,.29,.39,0,0,TAU);c.clip();for(let i=0;i<3;i++){c.strokeStyle=['#b35cff','#ff7ad0','#7ad8ff'][i];c.lineWidth=.05;c.beginPath();for(let a=0;a<7;a+=.35)c.lineTo(Math.cos(a+t*2+i*2.1)*a*.055,Math.sin(a+t*2+i*2.1)*a*.07);c.stroke()}put(c,[[-.2,-.4],[-.05,-.4],[-.25,.1],[-.35,.1]],'#ffffff30');c.restore();krug(c,0,-.49,.07,'#ff5c8a');c.restore()}
function hitac(c,s,t){sjaj(c,s.x,s.y,.55,s.moj?'#ffe07a':'#ff6a3c',.8);for(let i=3;i>=0;i--)krug(c,s.x-s.d*i*.12,s.y+Math.sin(t*30+i)*.02,.13-i*.025,i?(s.moj?'#ffb03c':'#ff5a30'):'#fff3c0')}

// ---------- cijela scena ----------
function scena(c,G,bg,o){const T=TEME[o.kat],s=o.px/W,t=o.t,p=G.p;c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.setTransform(s,0,0,s,o.tres?Math.sin(t*90)*o.tres*s*.12:0,0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=ix(x,y),v=G.g[i];if(v==BLOK)blok(c,x,y,T,G.c[i],G.it[i],t,o.nov?.[i]??1);else if(v==DASKA)daska(c,x,y,T,G.dt[i]);if(G.it[i]&&v!=BLOK)predmet(c,G.it[i],x,y,t)}
 vrata(c,G.vx,G.vy,!G.keys,t,T);
 for(const g of G.gar)glava(c,g.x,g.y,g.d,Math.max(0,1-g.t/.6),T);
 for(const z of G.zrc)zrcalo(c,z.x,z.y,t,Math.max(0,1-z.t));
 if(o.cilj&&!G.over){const[x,y]=meta(G),m=smije(G,x,y);if(m){c.globalAlpha=.45+.2*Math.sin(t*5);c.setLineDash([.16,.12]);c.lineDashOffset=-t*.3;c.beginPath();c.roundRect(x+.07,y+.07,.86,.86,.14);c.lineWidth=.055;c.strokeStyle=m==2?'#fff':T.svj==='#fffbe0'?'#1d5a50':T.svj;c.stroke();c.setLineDash([]);c.globalAlpha=1}}
 for(const e of G.en)neman(c,e.k,e.x,e.y,e,t);
 for(const h of G.sh)hitac(c,h,t);
 if(!(p.inv>0&&Math.sin(t*40)>.2)){if(G.over!='win'||o.kr<.6){c.save();if(G.over=='win')c.globalAlpha=Math.max(0,1-o.kr*1.7);junak(c,p.x,p.y-(G.over=='smrt'?Math.sin(Math.min(1,o.kr*1.6)*Math.PI)*.8:0),{...p,t,mice:Math.abs(p.vx)>.5,mrt:G.over=='smrt'?Math.min(1,o.kr*1.6):0});c.restore()}}
 if(G.zal.s>0&&!G.over){c.strokeStyle='#bff6ff90';c.lineWidth=.04;c.beginPath();c.arc(p.x,p.y-.43,.6+Math.sin(t*3)*.02,0,TAU);c.stroke()}
 for(const f of o.fx){const u=f.t/f.T;c.save();f.d(c,u);c.restore()}
 if(o.kat!=2){c.globalCompositeOperation='lighter';sjaj(c,p.x,p.y-.5,3.2,T.svj,.13);c.globalCompositeOperation='source-over'}
 if(G.time<15&&!G.over){c.globalAlpha=(1-G.time/15)*(.2+.12*Math.sin(t*6));c.fillStyle='#e0203a';c.fillRect(0,0,W,H);c.globalAlpha=1}}

// sličica za objašnjenja
function slicica(cv,k,kat=0){const c=cv.getContext('2d'),w=cv.width,T=TEME[kat];c.setTransform(w*.72,0,0,w*.72,w/2,w/2);const o={dx:1,dy:0,raz:0,lov:k=='b'?1:0};
 if('abdes'.includes(k))neman(c,k,0,0,o,.4);else if(k=='<')glava(c,-.5,-.5,1,.8,T);else if(k=='m')zrcalo(c,-.5,-.5,.5,.4);else if(k=='^'){for(const[a,h]of[[-.3,.6],[0,.8],[.3,.6]])put(c,[[a-.17,.42],[a,.42-h],[a+.17,.42]],'#c23a72')}
 else if(k=='u')daska(c,-.5,-.2,T,0);else if(k=='~'){obli(c,-.45,-.45,.9,.9,.1,'#b9a6ff40');put(c,[[0,-.26],[.2,0],[0,.26],[-.2,0],[0,-.26]],null,'#d5c8ff',.06)}else if(k=='o')blok(c,-.5,-.5,T,0,0,0);else if(k=='Q')blok(c,-.5,-.5,T,0,1,.5);
 else if(k=='stit'){put(c,[[0,-.4],[.33,-.28],[.28,.12],[0,.42],[-.28,.12],[-.33,-.28]],'#5cc8e0');put(c,[[0,-.4],[.33,-.28],[.28,.12],[0,.42]],'#2a83ac')}
 else if(k=='D')vrata(c,-.5,-.5,true,0,T);else if(k=='P')junak(c,0,.45,{dir:1,cast:0,hod:0,gr:true,vy:0,t:0});else predmet(c,k,-.5,-.5,0)}
