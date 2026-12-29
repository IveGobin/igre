'use strict';
/* Skiper Mirko: zajedničko za obje igre. Krajevi, slaganje oblika u visinu, brod, hridi, Mirkov lik, zvuk i prozori */
const TAU=Math.PI*2,KT=.78,INK='#0b1f30',$=i=>document.getElementById(i),cl=(v,a,b)=>v<a?a:v>b?b:v,lin=(a,b,k)=>a+(b-a)*k,zag=k=>k*k*(3-2*k);
const slucaj=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const calm=typeof matchMedia!='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const mijes=(a,b,k)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=f(a),y=f(b);return'#'+x.map((v,i)=>Math.round(lin(v,y[i],k)).toString(16).padStart(2,'0')).join('')};
const danas=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};

// more, dub(ina), pjena, stijena odozgo i sa strane, zelenilo, ui podloga
const KRAJEVI=[
 {n:'Kornati u zoru',a:'Kornate',o:'Mirno jutro, puno golih hridi.',more:'#1ba5a5',dub:'#138891',pje:'#eafff4',kam:'#f6e6c8',sje:'#b99c78',zel:'#6f9a4c',ui:'#0f6a74'},
 {n:'Velebitski kanal',a:'Velebitski kanal',o:'Bura puše s brda i gura brod u stranu.',more:'#2479c4',dub:'#1b60a4',pje:'#f0faff',kam:'#eceef0',sje:'#8fa0b4',zel:'#5d8a62',ui:'#174e8a'},
 {n:'Riječka luka noću',a:'Riječku luku',o:'Kontejneri, koćarice i carina s reflektorom.',more:'#274a80',dub:'#1c3866',pje:'#cfe2ff',kam:'#a9b0c4',sje:'#5a6484',zel:'#3d6460',ui:'#1b3160',noc:1},
 {n:'Zelena magla',a:'zelenu maglu',o:'Stare mine kod Lastova, a vidiš jedva do pramca.',more:'#3f9a7a',dub:'#2f7f68',pje:'#eefbe0',kam:'#dfe0bc',sje:'#8b9270',zel:'#4d7d45',ui:'#235f51',magla:'#c3dcb4'},
 {n:'Crno jugo',a:'crno jugo',o:'Otvoreno more oko Palagruže. Valovi kao kuće.',more:'#55508c',dub:'#413c74',pje:'#f3e9ff',kam:'#cfc4d8',sje:'#776a90',zel:'#5a6a62',ui:'#37315f',kisa:1}];
const TERETI={riba:{n:'kašete ribe',s:1},vino:{n:'bačve vina',s:1.15},turisti:{n:'turisti',a:'turiste',s:1.25},agregat:{n:'agregati',a:'agregate',s:.8,tez:1},sir:{n:'švercani sir',s:1},jaja:{n:'jaja za Vis',s:1.5}};

/* ---------- oblici složeni u visinu ---------- */
const lik2=p=>{const a=new Path2D();p.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();return a};
const krug=(r,x=0,y=0)=>{const a=new Path2D();a.arc(x,y,r,0,TAU);return a},kut=(x,y,w,h,r=1.5)=>{const a=new Path2D();a.roundRect(x-w/2,y-h/2,w,h,r);return a};
const trupO=(w,l,b=l*.85)=>{const a=new Path2D();a.moveTo(0,-l);a.bezierCurveTo(w*.75,-l*.72,w,-l*.3,w,0);a.lineTo(w*.86,b);a.quadraticCurveTo(0,b+3,-w*.86,b);a.lineTo(-w,0);a.bezierCurveTo(-w,-l*.3,-w*.75,-l*.72,0,-l);a.closePath();return a};
// M: [z0,z1,oblik,boja]. Prvo tamni obrub svega, pa ispune odozdo prema gore
function slozi(c,M,x,y,rot=0,s=1,nag=0,ob=1.7){const cr=Math.cos(rot)*nag,sr=Math.sin(rot)*nag*KT,sloj=(z,f)=>{c.save();c.translate(x+z*s*cr,y-z*s*.92+z*s*sr);c.scale(s,s*KT);c.rotate(rot);f();c.restore()};
 c.lineJoin='round';if(ob){c.strokeStyle=INK;c.lineWidth=ob*2;for(const[a,b,p]of M)for(let z=a;z<=b;z+=Math.max(1,Math.min(3,b-a)))sloj(z,()=>c.stroke(p))}
 for(const[a,b,p,f]of M){c.fillStyle=f;for(let z=a;z<=b;z++)sloj(z,()=>c.fill(p))}}
const kom=(v,x,y,z)=>({riba:[[z,z+4,kut(x,y,7,7,1),'#b9783f'],[z+5,z+5,kut(x,y,5,5,1),'#cfe3ee']],vino:[[z,z+6,krug(3.4,x,y),'#8a3f4e'],[z+7,z+7,krug(2.2,x,y),'#c0647a']],turisti:[[z,z+4,krug(2.8,x,y),['#ff7d5c','#58b8e8','#ffd04a','#f3f3f3'][Math.abs(Math.round(x*3+y))%4]],[z+5,z+8,krug(2.4,x,y),'#f1b88c'],[z+9,z+9,krug(3.4,x,y),'#fbf0cf']],agregat:[[z,z+5,kut(x,y,7.5,7.5,1),'#d8402e'],[z+6,z+7,kut(x,y,4,5,1),'#3b4a58']],sir:[[z,z+3,krug(3.7,x,y),'#f0b429'],[z+4,z+4,krug(3,x,y),'#ffe07a']],jaja:[[z,z+2,kut(x,y,7,7,1),'#b7a58e'],[z+3,z+4,krug(1.6,x-1.6,y),'#fffaf0'],[z+3,z+4,krug(1.6,x+1.7,y),'#ffeeda']]})[v];
const MJ=[[-3.9,-13],[3.9,-13],[-3.9,-5],[3.9,-5],[0,-20],[0,16]],_br={};
function brodM(boja='#e8452f',v='riba',n=6,mali=0){const k=boja+v+n+mali;if(_br[k])return _br[k];const M=[[0,1,trupO(10,26),'#7d2b2f'],[2,5,trupO(11.5,29),boja],[6,7,trupO(12,30),'#fff8ea'],[8,8,trupO(9.6,26,18),'#c98d52']];
 if(mali)M.push([9,14,kut(0,6,12,12,2),'#fff8ea'],[15,16,kut(0,6,14,14,2),boja]);
 else{for(let i=0;i<n;i++)M.push(...kom(v,...MJ[i],9));M.push([9,11,kut(0,6,14,13,2),'#fff8ea'],[12,15,kut(0,6,14,13,2),'#26506e'],[16,17,kut(0,6,14,13,2),'#fff8ea'],[18,19,kut(0,6.5,17,16,3),boja],[20,20,kut(0,6,12,11,2),mijes(boja,'#ffffff',.3)],[21,26,krug(2.4,4,9),'#33424f'],[27,28,krug(2.6,4,9),'#ffc928'],[21,34,krug(.7,-4,8),'#5b4632'],[29,34,kut(-7.500,8,6,1,0),'#ffc928'])}return _br[k]=M}
const KOCA=[[0,2,trupO(13,36),'#38202a'],[3,8,trupO(15,40),'#2f7a6b'],[9,10,trupO(15.5,41),'#f2ead8'],[11,11,trupO(12.5,36,28),'#a77a50'],[12,20,kut(0,-10,18,14,2),'#f2ead8'],[21,22,kut(0,-10,20,16,2),'#e0a02a'],[12,16,kut(0,14,15,9,2),'#7a8c96'],[17,34,kut(0,16,2,2,0),'#5b4632'],[28,29,kut(0,8,3,20,1),'#5b4632']];
const CARINA=[[0,2,trupO(11,28),'#1c2b40'],[3,7,trupO(12.5,31),'#e9eef5'],[8,8,trupO(10,27,19),'#93a5b8'],[9,15,kut(0,3,13,14,2),'#2b63c4'],[16,17,kut(0,3,15,16,2),'#e9eef5'],[18,21,krug(2.6,-4,2),'#ff4b4b'],[18,21,krug(2.6,4,2),'#4bb4ff']];
const KONT=b=>[[0,1,kut(0,0,24,46,1),mijes(b,'#000000',.45)],[2,13,kut(0,0,24,46,1),mijes(b,'#000000',.2)],[14,14,kut(0,0,24,46,1),b],...[-16,-8,0,8,16].map(y=>[15,15,kut(0,y,20,2,0),mijes(b,'#ffffff',.25)])];
const MINA=[[0,3,krug(9),'#4a2530'],[4,8,krug(11),'#8c2f3b'],[9,12,krug(9),'#b2414a'],[13,14,krug(5),'#d2605f'],...[0,1,2,3,4,5].map(i=>[6,8,krug(2.2,Math.cos(i*TAU/6)*12,Math.sin(i*TAU/6)*12),'#2a1a26']),[15,19,krug(2),'#ffc928']];
const TRUPAC=[[0,2,kut(0,0,46,9,4),'#5e3c26'],[3,5,kut(0,0,44,7,3),'#94633d'],[6,6,kut(-4,0,26,2,1),'#c08a58']];
const BOVA=b=>[[0,3,krug(6.5),mijes(b,'#000000',.25)],[4,6,krug(5.5),b],[7,13,krug(3.2),'#fff8ea'],[14,18,krug(2.4),b],[19,21,krug(1.7),'#ffe066']];
const SANDUK=[[0,1,kut(0,0,15,15,2),'#6d4527'],[2,9,kut(0,0,16,16,2),'#c4854a'],[10,10,kut(0,0,14,14,1),'#e2a866'],[11,11,kut(0,0,14,3,0),'#9a6234'],[11,11,kut(0,0,3,14,0),'#9a6234']];
const BOR=g=>[[0,5,krug(1.8),'#6b4a30'],[6,9,krug(9),mijes(g,'#0b2a30',.35)],[10,14,krug(8),g],[15,18,krug(5.500,-.5,-.5),mijes(g,'#ffffff',.14)],[19,21,krug(2.6,-.5,-.5),mijes(g,'#ffffff',.26)]];
const KUCA=[[0,11,kut(0,0,22,17,0),'#f7ead0'],[4,7,kut(-5,1.500,4,15.500,0),'#4d7f96'],[4,7,kut(5,1.500,4,15.500,0),'#4d7f96'],...[0,1,2,3,4,5,6].map(i=>[12+i,12+i,kut(0,0,25-i*2.4,20-i*2.9,0),i%2?'#d9583a':'#e8694a'])];
const SVJ=[[0,3,krug(12),'#a9a090'],[4,14,krug(7.500),'#fff8ea'],[15,23,krug(7),'#e8452f'],[24,32,krug(6.4),'#fff8ea'],[33,40,krug(5.900),'#e8452f'],[41,42,krug(8),'#fff8ea'],[43,49,krug(4),'#ffe58a'],[50,52,krug(5.500),'#e8452f'],[53,55,krug(2),'#e8452f']];
function hridM(sj,r,h,K){const R=slucaj(sj*77+5),n=9,o=Array.from({length:n},()=>.78+R()*.42),dx=(R()-.5)*.35,dy=-(R()*.2),M=[];for(let z=0;z<=h;z+=1){const k=z/h,q=r*(1-k**1.7*.78)*(1+.05*Math.sin(z*1.9+sj));M.push([z,z,lik2(o.map((v,i)=>{const a=i*TAU/n;return[Math.cos(a)*q*lin(v,1,k*.5)+dx*r*k,Math.sin(a)*q*lin(v,1,k*.5)+dy*r*k]})),z<3?mijes(K.sje,INK,.45):z>h-3?mijes(K.kam,'#ffffff',.45):mijes(K.sje,K.kam,cl(k*1.25+(z%5<1?-.14:0),0,1))])}return M}
// nepomični oblici crtaju se jednom, pa se dalje lijepe kao slika
const _sl=new Map;let _q=2;const kvaliteta=q=>{if(q!=_q){_q=q;_sl.clear()}};
function lijepi(c,k,M,x,y,r,h,s=1,rot=0,ob=1.7){let o=_sl.get(k);if(!o){const w=(r+4)*2,v=r*2*KT+h+10;o={c:document.createElement('canvas'),w,v,ay:v-r*KT-5};o.c.width=Math.ceil(w*_q);o.c.height=Math.ceil(v*_q);const d=o.c.getContext('2d');d.scale(_q,_q);slozi(d,typeof M=='function'?M():M,w/2,o.ay,rot,1,0,ob);if(_sl.size>260)_sl.clear();_sl.set(k,o)}c.drawImage(o.c,x-o.w/2*s,y-o.ay*s,o.w*s,o.v*s)}
const hrid=(c,x,y,sj,r,K)=>lijepi(c,'h'+sj+'_'+r+K.n,()=>hridM(sj,r,Math.round(r*.95),K),x,y,r*1.35,Math.round(r*.95));
// kratki bijeli grebeni po cijelom moru; ox, oy je pomak svijeta
function povrsina(c,w,h,ox,oy,t,K,g=1){const kx=74,ky=46;c.lineCap='round';for(let j=Math.floor(oy/ky)-1;j*ky<oy+h+ky;j++)for(let i=Math.floor(ox/kx)-1;i*kx<ox+w+kx;i++){const q=Math.sin(i*127.1+j*311.7)*43758.55,a=q-Math.floor(q),b=(a*37.7)%1,f=t*(.5+b*.5)+a*TAU,k=.5+.5*Math.sin(f);if(k<.12)continue;const x=i*kx+a*52-ox+Math.sin(f*.5)*5,y=j*ky+b*34-oy,l=(9+b*15)*(.5+k*.5)*g;c.strokeStyle=a<.4?K.pje:K.dub;c.globalAlpha=(a<.4?.4:.75)*k;c.lineWidth=a<.4?1.7:4*g;c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x-l*.5,y-5*g,x,y-1);c.quadraticCurveTo(x+l*.5,y-5*g,x+l,y);c.stroke()}c.globalAlpha=1}
// more i znakovi; vrijeme t vodi pojedina igra
function vir(c,x,y,r,K,s){c.save();c.translate(x,y);c.scale(1,KT);c.fillStyle=K.dub;c.beginPath();c.arc(0,0,r*1.15,0,TAU);c.fill();c.fillStyle=mijes(K.dub,INK,.5);c.beginPath();c.arc(0,0,r*.5,0,TAU);c.fill();c.strokeStyle=K.pje;c.lineCap='round';for(let i=0;i<5;i++){c.lineWidth=3.2-(i%2);c.globalAlpha=.8;c.beginPath();for(let k=0;k<=12;k++){const a=(i*TAU/5+k*.22-t*3)*s,l=r*(1.15-k/12*.8);c.lineTo(Math.cos(a)*l,Math.sin(a)*l)}c.stroke()}c.restore()}
function pjena(c,x,y,r,K,f=0){c.save();c.translate(x,y);c.scale(1,KT);c.strokeStyle=K.pje;c.lineWidth=2.400;c.globalAlpha=.75;c.beginPath();c.arc(0,2,r+3+Math.sin(t*2+f)*1.6,0,TAU);c.stroke();c.globalAlpha=.25;c.beginPath();c.arc(0,2,r+9+Math.sin(t*2+f+1)*2,0,TAU);c.stroke();c.restore()}
function brijeg(c,P,v,K,vod){// P: točke crte, v: visina 0..1, vod: okomiti smjer na ekranu
 const h=30*v,put=(a,b)=>{c.beginPath();P.forEach(([x,y],i)=>{const n=Math.sin(i*1.300+t*5)*3*v;i?c.lineTo(x+vod[0]*(a+n),y+vod[1]*(a+n)-b):c.moveTo(x+vod[0]*(a+n),y+vod[1]*(a+n)-b)})};c.lineCap=c.lineJoin='round';
 for(const[a,b,w,f]of[[-6,0,34,mijes(K.dub,INK,.4)],[-10,h*.35,30,K.dub],[-9,h*.65,22,mijes(K.more,'#ffffff',.18)],[-3,h*.95,11,K.pje],[4,h*.5,5,K.pje]]){put(a*v,b);c.strokeStyle=f;c.lineWidth=Math.max(1,w*v);c.stroke()}}
function crtica(c,P,K,a){c.save();c.globalAlpha=a;c.lineCap='round';c.setLineDash([14,12]);c.lineDashOffset=-t*50;for(const[b,w]of[[INK,9],['#ffffff',5]]){c.strokeStyle=b;c.lineWidth=w;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}c.restore()}
const strelica=(c,x,y,a,s,b)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.beginPath();c.moveTo(12,0);c.lineTo(-4,-11);c.lineTo(-4,-4);c.lineTo(-13,-4);c.lineTo(-13,4);c.lineTo(-4,4);c.lineTo(-4,11);c.closePath();c.strokeStyle=INK;c.lineWidth=5;c.lineJoin='round';c.stroke();c.fillStyle=b;c.fill();c.restore()};
function znak(c,s,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);c.lineJoin=c.lineCap='round';const p=(f,b)=>{c.beginPath();f();c.strokeStyle=INK;c.lineWidth=4;c.stroke();if(b){c.fillStyle=b;c.fill()}};if(s=='krpa'){p(()=>c.roundRect(-11,-8,22,16,3),'#ff8a6a');c.fillStyle='#fff8ea';c.fillRect(-2,-5,4,10);c.fillRect(-5,-2,10,4)}else if(s=='raketa'){p(()=>{c.moveTo(0,-13);c.quadraticCurveTo(8,-4,5,7);c.lineTo(-5,7);c.quadraticCurveTo(-8,-4,0,-13)},'#ff5a42');p(()=>{c.moveTo(-3,9);c.lineTo(0,14);c.lineTo(3,9)},'#ffc928')}else{p(()=>c.arc(0,0,11,0,TAU),'#7fe0f0');c.strokeStyle=INK;c.lineWidth=1.600;c.beginPath();for(const q of[-5,0,5]){c.moveTo(q,-9);c.lineTo(q,9);c.moveTo(-9,q);c.lineTo(9,q)}c.stroke()}c.restore()}
function pisi(c,s,x,y,v,b='#fff8ea',o={}){c.font=`${v}px "Titan One",Impact,sans-serif`;c.textAlign=o.a||'center';c.textBaseline='middle';c.lineJoin='round';if(o.r!==0){c.strokeStyle=o.rb||INK;c.lineWidth=o.r||v*.24;c.strokeText(s,x,y)}c.fillStyle=b;c.fillText(s,x,y)}

/* ---------- Mirko, poprsje ---------- */
// r: miran, napet, znoj, ljut, sretan. (x,y) je sredina lica, visina oko 130 jedinica
function mirko(c,x,y,s,r='miran',t=0,o={}){const kab=o.kabanica,g=(f,b,l=3)=>{c.beginPath();f();if(b){c.fillStyle=b;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}},E=(a,b,p,q,f=0)=>c.ellipse(a,b,p,q,f,0,TAU);
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';const di=Math.sin(t*1.7)*.8,tr=r=='znoj'&&!calm?Math.sin(t*38)*.5:0;
 // rame
 const ram=()=>{c.moveTo(-58,92);c.bezierCurveTo(-58,54,-38,40,-15,33);c.lineTo(15,33);c.bezierCurveTo(38,40,58,54,58,92);c.closePath()};c.save();c.translate(0,di*.6);g(ram,kab?'#ffc928':'#24486e');c.save();c.beginPath();ram();c.clip();
 g(()=>{c.moveTo(12,30);c.lineTo(62,30);c.lineTo(62,95);c.lineTo(30,95);c.closePath()},kab?'#e59e12':'#193553',0);g(()=>{c.moveTo(-17,28);c.lineTo(17,28);c.lineTo(5,95);c.lineTo(-5,95);c.closePath()},'#fff8ea',0);c.fillStyle='#2f6ea8';for(let i=0;i<8;i++)c.fillRect(-20,42+i*9,40,4.500);c.restore();
 g(()=>{c.moveTo(-17,31);c.lineTo(-29,44);c.lineTo(-4,95);c.lineTo(-10,60);c.closePath()},kab?'#ffdc6a':'#33608f');g(()=>{c.moveTo(17,31);c.lineTo(29,44);c.lineTo(4,95);c.lineTo(10,60);c.closePath()},kab?'#ffb91a':'#24486e');
 for(const q of[58,74])g(()=>E(-24,q+4,2.6,2.6),kab?'#24486e':'#ffc928',1.6);c.restore();
 c.translate(tr,di);g(()=>c.rect(-11,18,22,20),'#b97346',0);
 // glava
 for(const q of[-1,1])g(()=>E(q*25,2,5,7),'#d98f5f');
 const gl=()=>{c.moveTo(-24,-14);c.bezierCurveTo(-26,10,-24,24,-13,31);c.quadraticCurveTo(0,38,13,31);c.bezierCurveTo(24,24,26,10,24,-14);c.closePath()};g(gl,'#eaa877');c.save();c.beginPath();gl();c.clip();g(()=>{c.moveTo(10,-20);c.quadraticCurveTo(20,10,4,40);c.lineTo(40,40);c.lineTo(40,-20);c.closePath()},'#cf8658',0);
 g(()=>{c.moveTo(-30,4);c.quadraticCurveTo(-19,10,-14,19);c.quadraticCurveTo(0,26,14,19);c.quadraticCurveTo(19,10,30,4);c.lineTo(30,44);c.lineTo(-30,44);c.closePath()},'#5b6470',0);g(()=>{c.moveTo(8,22);c.quadraticCurveTo(19,14,30,4);c.lineTo(30,44);c.lineTo(2,44);c.closePath()},'#454d59',0);c.restore();g(gl,null);
 // oči
 const tre=t%4.1<.13&&r!='ljut',lx=(o.gx??Math.sin(t*.7)*1.2),ly=o.gy||0,vel=r=='znoj'?1.25:r=='ljut'?.85:1;for(const q of[-1,1]){if(r=='sretan'||tre)g(()=>{c.moveTo(q*10-5,1);c.quadraticCurveTo(q*10,tre?3:-5,q*10+5,1)},null,2.6);else{g(()=>E(q*10,-1,5.6*vel,5.6*vel),'#fffaf0',2);g(()=>E(q*10+lx,-1+ly+.6,r=='znoj'?1.8:2.6,r=='znoj'?1.8:2.8),INK,0)}
  const by=({miran:-9,napet:-9,znoj:-13,ljut:-6.500,sretan:-12})[r],bk=({miran:.5,napet:-2,znoj:3,ljut:-4.500,sretan:1})[r];c.strokeStyle='#454d59';c.lineWidth=5.500;c.beginPath();c.moveTo(q*4.500,by-bk);c.quadraticCurveTo(q*11,by-3,q*17.500,by+bk*.6);c.stroke()}
 // usta, brk, nos
 if(r=='sretan'||r=='znoj'||r=='ljut')g(()=>{r=='ljut'?c.roundRect(-9,18,18,8,3):r=='znoj'?E(0,22,6,4.500):(c.moveTo(-10,17),c.quadraticCurveTo(0,33,10,17),c.closePath())},r=='ljut'?'#fffaf0':'#7d2b2f',2);if(r=='ljut')g(()=>{for(const q of[-4,0,4]){c.moveTo(q,18);c.lineTo(q,26)}},null,1.2);
 g(()=>{c.moveTo(0,10);c.bezierCurveTo(-8,8,-14,12,-20,21);c.bezierCurveTo(-12,22,-4,21,0,17);c.bezierCurveTo(4,21,12,22,20,21);c.bezierCurveTo(14,12,8,8,0,10)},'#76808c',2.4);
 g(()=>{c.moveTo(-3.500,0);c.bezierCurveTo(-10,8,-7,14,0,13.500);c.bezierCurveTo(8,14,10,8,3.500,0)},'#e2936a',2.4);g(()=>E(-3,8,1.900,2.4,.4),'#f8c9a2',0);
 // lula
 if(r=='miran'||r=='napet'){g(()=>{c.moveTo(9,20);c.lineTo(23,25);c.lineTo(24,17);c.lineTo(35,17);c.quadraticCurveTo(36,32,27,31);c.quadraticCurveTo(22,30,8,23);c.closePath()},'#7a4526',2.4);g(()=>E(29.500,17,5.500,1.900),'#ff8b3d',1.6);if(!o.mirno)for(let i=0;i<4;i++){const k=(t*.32+i/4)%1;c.globalAlpha=(1-k)*.55;g(()=>E(30+Math.sin(k*7+i)*4+k*9,13-k*44,2.500+k*7,2.500+k*7),'#fff8ea',0)}c.globalAlpha=1}
 // kapa
 g(()=>{c.moveTo(-25,-17);c.bezierCurveTo(-39,-26,-36,-41,-20,-42);c.quadraticCurveTo(0,-51,20,-42);c.bezierCurveTo(36,-41,39,-26,25,-17);c.closePath()},'#fffaf0');g(()=>{c.moveTo(14,-19);c.bezierCurveTo(24,-26,24,-36,17,-42);c.bezierCurveTo(35,-41,38,-27,25,-18);c.closePath()},'#cfdbe4',0);
 g(()=>{c.moveTo(-25,-17);c.quadraticCurveTo(0,-28,25,-17);c.lineTo(24,-9);c.quadraticCurveTo(0,-19,-24,-9);c.closePath()},'#24486e');g(()=>{c.moveTo(-23,-10);c.quadraticCurveTo(0,-20,23,-10);c.quadraticCurveTo(14,-1,0,-5);c.quadraticCurveTo(-14,-1,-23,-10)},'#17222e');g(()=>E(0,-24.500,6.500,6.500),'#ffc928',2.2);
 c.strokeStyle=INK;c.lineWidth=1.500;c.beginPath();c.moveTo(0,-28.500);c.lineTo(0,-21);c.moveTo(-3.500,-23.500);c.quadraticCurveTo(0,-18.500,3.500,-23.500);c.moveTo(-2,-26.500);c.lineTo(2,-26.500);c.stroke();
 if(r=='znoj'||r=='napet')for(let i=0;i<(r=='znoj'?3:1);i++){const k=(t*.9+i*.37)%1;c.globalAlpha=1-k*k;const a=i%2?-21:21,b=-6+k*24+i*3;g(()=>{c.moveTo(a,b-6);c.quadraticCurveTo(a+5,b+1,a,b+3);c.quadraticCurveTo(a-5,b+1,a,b-6)},'#8fdcff',1.500)}c.globalAlpha=1;
 if(r=='ljut'){pisi(c,'#!',-38,-32+Math.sin(t*9)*1.500,17,'#ff5a4a');pisi(c,'%*',40,-36+Math.cos(t*9)*1.500,15,'#ff5a4a')}c.restore()}

/* ---------- zvuk ---------- */
let ac,nb,izl,sb;const zad={},ZV={};
function wake(){if(!st.snd)return;try{if(!ac){try{navigator.audioSession.type='playback'}catch{}ac=new(window.AudioContext||window.webkitAudioContext)();izl=ac.createDynamicsCompressor();izl.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource(),q=ac.createBiquadFilter();sb={g:ac.createGain(),q};s.buffer=nb;s.loop=true;q.type='lowpass';q.frequency.value=420;sb.g.gain.value=0;s.connect(q).connect(sb.g).connect(izl);s.start()}if(ac.state!='running')ac.resume().catch(()=>{})}catch{}}
for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
function ton(f,f2,t,d,v,type='square'){const n=ac.currentTime+t,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);o.connect(a).connect(izl);o.start(n);o.stop(n+d)}
function sum(t,d,v,f,f2,tip='lowpass'){const n=ac.currentTime+t,s=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type=tip;q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);s.connect(q).connect(a).connect(izl);s.start(n,Math.random()*.4);s.stop(n+d)}
const niz=(f,k,v=.07,ty='triangle')=>f.forEach((x,i)=>ton(x,x*1.002,i*k,.24,v,ty)),radi=()=>st.snd&&ac&&ac.state=='running';
Object.assign(ZV,{klik:()=>ton(520,700,0,.05,.05,'triangle'),udar:()=>{sum(0,.25,.45,900,90);ton(130,45,0,.22,.3,'sine')},bum:()=>{sum(0,.7,.5,1500,60);ton(110,26,0,.5,.4,'sine')},val:()=>sum(0,.8,.32,1600,250),kontra:()=>{sum(0,.35,.2,2600,700);niz([523,784],.06,.09)},pljus:()=>{sum(0,.3,.25,2600,500);ton(420,160,0,.2,.08,'sine')},novac:()=>niz([1047,1397],.05,.05),sanduk:()=>niz([392,523,659],.06,.08),dlaka:e=>ton(620+(e.n||1)*70,900+(e.n||1)*80,0,.12,.06,'triangle'),rog:()=>{ton(147,145,0,.7,.1,'sawtooth');ton(185,183,0,.7,.07,'sawtooth')},zvono:()=>{ton(1319,1310,0,.7,.1,'sine');ton(1976,1970,.02,.5,.05,'sine')},stani:()=>{ton(240,60,0,.7,.1,'sawtooth');sum(.1,.7,.15,5000,1500,'highpass')},pobjeda:()=>niz([392,523,659,784,659,784,1047],.13,.1),kraj:()=>niz([392,349,311,262],.22,.09),mreza:()=>sum(0,.25,.2,600,2600,'bandpass'),raketa:()=>{sum(0,.6,.15,700,3500,'bandpass');niz([1047,1319],.3,.05)},kupi:()=>niz([523,659,988],.07,.08),najava:()=>ton(330,300,0,.2,.05,'triangle'),korak:()=>sum(0,.12,.07,900,300)});
const sfx=(k,e={})=>{if(!radi()||!ZV[k])return;const n=ac.currentTime;if(n-(zad[k]??-1)<.05)return;zad[k]=n;ZV[k](e)};
const more=(v,f=420)=>{if(sb){sb.g.gain.setTargetAtTime(radi()?v:0,ac.currentTime,.3);sb.q.frequency.setTargetAtTime(f,ac.currentTime,.2)}};
// mandolina i bas; hod akorda po taktovima
let gl_=null;const glazba=(o)=>{gl_=o&&{i:0,n:0,...o}};
function sviraj(){if(!gl_||!radi())return;const M=gl_,k=60/M.tempo/3;if(M.n<ac.currentTime)M.n=ac.currentTime+.05;while(M.n<ac.currentTime+.2){const d=M.n-ac.currentTime,i=M.i++,a=M.hod[Math.floor(i/6)%M.hod.length],mol=a[1]?[0,3,7]:[0,4,7],f=x=>M.k*2**((a[0]+x)/12);if(i%6==0)ton(f(-12),f(-12),d,k*3,.13,'triangle');if(i%6==3)ton(f(-5),f(-5),d,k*2,.09,'triangle');const m=M.mel[i%M.mel.length];if(m>=0)ton(f(12+mol[m%3]+12*Math.floor(m/3)),f(12+mol[m%3]+12*Math.floor(m/3)),d,k*M.dug,.045,M.val||'triangle');if(M.ritam&&i%3==0)sum(d,.04,.05,7000,6000,'highpass');M.n+=k}}
function zvukGumb(){const b=$('snd');b.setAttribute('aria-pressed',!!st.snd);b.setAttribute('aria-label',st.snd?'Isključi zvuk':'Uključi zvuk');b.classList.toggle('tih',!st.snd)}
function zvuk(){st.snd=!st.snd;save();if(st.snd)wake();else ac?.suspend();zvukGumb()}

/* ---------- spremanje i prozori ---------- */
let KEY='',st={snd:true};const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
function ucitaj(k,z){KEY=k;let s;try{s=JSON.parse(localStorage.getItem(k))}catch{}st=Object.assign({snd:true,eur:0,nad:{},zv:[],gr:0,...z},s||{});zvukGumb();$('snd').onclick=zvuk}
const brZ=m=>(m&1)+(m>>1&1)+(m>>2&1),zvj=m=>[1,2,4].map(b=>`<i class="${m&b?'on':''}">★</i>`).join('');
let lice=null;
// gumbi: [tekst, posao, glavni]
function dlg(html,btn,zatvori,l){const d=$('dlg'),f=$('df');lice=l||null;f.innerHTML=(l?'<canvas id="lic" width="240" height="240" aria-hidden="true"></canvas>':'')+html+`<div class="gmb">${btn.map(([t,,g],i)=>`<button value="${i}" class="${g?'go':''}">${t}</button>`).join('')}</div>`;d.classList.toggle('sl',!!l);
 d.onclose=()=>{const v=d.returnValue;d.returnValue='';lice=null;if(v!==''&&btn[+v])btn[+v][1]?.();else zatvori?.()};if(!d.open)d.showModal();f.scrollTop=0;d.focus()}
function liceCrtaj(t,o){const k=$('lic');if(!lice||!k)return;const c=k.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,240,240);mirko(c,120,112,1.9,lice,t,o)}
const NAD={korito:['Jače korito'],motor:['Bolji motor'],kormilo:['Kormilo'],radar:['Radar'],kuka:['Kuka']},CIJ=[60,140,260],nad=k=>st.nad[k]||0;
function radionica(z){const o=()=>{$('eur').textContent=st.eur+' €';$('rad').innerHTML=Object.entries(NAD).map(([k,[n,op]])=>{const r=nad(k),p=CIJ[r];return`<div class="red"><div><b>${n}</b><p>${op}</p></div><span class="stu" aria-label="Razina ${r} od 3">${[0,1,2].map(i=>`<u class="${i<r?'on':''}"></u>`).join('')}</span><button type="button" data-k="${k}" ${p&&p<=st.eur?'':'disabled'}>${p?p+' €':'Puno'}</button></div>`}).join('')};
 dlg(`<h2>Radionica</h2><p class="velk" id="eur"></p><div id="rad"></div>`,[['Gotovo',z,1]],z);o();$('rad').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,p=CIJ[nad(k)];if(!p||p>st.eur)return;st.eur-=p;st.nad[k]=nad(k)+1;save();sfx('kupi');o()}}
const pismo=(async()=>{try{await Promise.race([document.fonts.load('20px "Titan One"','ŠČĆŽ'),new Promise(r=>setTimeout(r,2500))])}catch{}})();

/* ---------- naslovna slika ---------- */
function valovi(c,w,y,h,t,b,a,l,f=0,hr='#ffffff55'){c.beginPath();c.moveTo(-10,y+h);for(let x=-10;x<=w+14;x+=8){const q=(x/l+t+f)%1,k=(q+1)%1;c.lineTo(x,y-a*(1-Math.abs(2*k-1)**.7))}c.lineTo(w+14,y+h);c.closePath();c.fillStyle=b;c.fill();c.strokeStyle=hr;c.lineWidth=3;c.stroke()}
function poster(c,w,h,t,vr){const u=Math.min(w/390,h/400),gas=vr=='gas',s=Math.min(1.7,Math.max(1,u))*(w<600?1.500:1.65),mx=w<600?w*.66:w*.7,my=h-s*78;t=calm?1.3:t;
 const n=c.createLinearGradient(0,0,0,h*.8);for(const[a,b]of gas?[[0,'#3a2a5e'],[.5,'#c2455a'],[1,'#ff9a52']]:[[0,'#0f4f6e'],[.55,'#4fb0ad'],[1,'#ffd9a0']])n.addColorStop(a,b);c.fillStyle=n;c.fillRect(0,0,w,h);
 c.fillStyle=gas?'#ffd27a':'#fff1c8';c.beginPath();c.arc(w*.22,h*.6,46*u,0,TAU);c.fill();
 c.fillStyle=gas?'#8c3658':'#3a8f95';c.beginPath();c.moveTo(0,h*.72);for(const[a,b]of[[0,.6],[.12,.55],[.24,.64],[.4,.66],[.52,.56],[.7,.5],[.86,.58],[1,.52],[1,.8],[0,.8]])c.lineTo(w*a,h*b);c.fill();
 if(gas){valovi(c,w,h*.72,h,t*.1,'#7a3560',30*u,260*u,.2,'#ffb48a66');valovi(c,w,h*.8,h,-t*.13,'#4b2c62',34*u,310*u,.6,'#ffd0b066')}else{c.fillStyle='#2b8a93';c.fillRect(0,h*.7,w,h);c.fillStyle='#fff1c899';for(let i=0;i<7;i++){const q=(30-i*3)*u*(1+.2*Math.sin(t*1.500+i));c.beginPath();c.roundRect(w*.22-q,h*(.72+i*.022),q*2,3*u,2);c.fill()}}
 // brod sa strane
 {const bx=w*(w<600?.2:.54),by=h*(gas?.76:.755)+Math.sin(t*(gas?2.2:1))*(gas?9:3)*u;c.save();c.translate(bx,by);c.rotate(Math.sin(t*(gas?2.2:1)+1)*(gas?.16:.03));c.scale(u*1.05,u*1.05);c.lineJoin='round';c.lineWidth=3;c.strokeStyle=INK;const q=(b,...p)=>{c.fillStyle=b;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.stroke()};q('#5b4632',[-20,-34],[-17,-34],[-17,-86],[-20,-86]);q('#ffc928',[-20,-86],[-44,-79],[-20,-70]);q('#fff8ea',[-32,0],[-32,-34],[8,-34],[12,0]);q('#26506e',[-26,-14],[-26,-27],[-12,-27],[-12,-14]);q('#26506e',[-7,-14],[-7,-27],[4,-27],[6,-14]);q('#e8452f',[-38,-34],[-36,-42],[12,-42],[16,-34]);q('#c4854a',[16,0],[16,-13],[29,-13],[29,0]);q('#c4854a',[31,0],[31,-13],[44,-13],[44,0]);c.fillStyle='#e8452f';c.beginPath();c.moveTo(-52,-4);c.lineTo(66,-9);c.quadraticCurveTo(52,22,38,24);c.lineTo(-42,24);c.closePath();c.fill();c.stroke();c.fillStyle='#fff8ea';c.beginPath();c.moveTo(-51,-3);c.lineTo(65,-8);c.lineTo(60,0);c.lineTo(-50,4);c.closePath();c.fill();c.restore()}
 if(gas)valovi(c,w,h*.88,h,t*.17,'#37265a',30*u,280*u,.1,'#ffe2c888');else{c.fillStyle='#23757f';c.fillRect(0,h*.86,w,h)}
 mirko(c,mx,my,s,gas?(Math.sin(t*.6)>.75?'znoj':'napet'):'miran',t,{kabanica:gas,gx:gas?-1.500:-1.800,gy:gas?0:1.500});
 if(gas){// kormilo
  c.save();c.translate(mx-s*6,h+s*2);c.rotate(Math.sin(t*1.4)*.7);c.scale(s,s);c.lineCap='round';for(const[l,b]of[[11,INK],[6,'#b9783f']]){c.strokeStyle=b;c.lineWidth=l;c.beginPath();c.arc(0,0,38,0,TAU);for(let i=0;i<8;i++){const a=i*TAU/8;c.moveTo(0,0);c.lineTo(Math.cos(a)*53,Math.sin(a)*53)}c.stroke()}c.restore();
  c.strokeStyle='#ffffff50';c.lineWidth=2;c.beginPath();for(let i=0;i<60;i++){const q=(i*97.3+t*560)%(h+60)-30,x=(i*61.7+q*-.35+w*2)%(w+40)-20;c.moveTo(x,q);c.lineTo(x-7,q+20)}c.stroke()}
 else{// karta s rutom
  c.save();c.translate(mx-s*30,h-s*13);c.rotate(-.07);c.scale(s,s);c.fillStyle='#fbeecb';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-88,-20);c.lineTo(-44,-26);c.lineTo(0,-18);c.lineTo(46,-26);c.lineTo(86,-19);c.lineTo(92,40);c.lineTo(-94,40);c.closePath();c.fill();c.stroke();c.fillStyle='#8ccfc6';c.beginPath();c.moveTo(-86,-10);c.quadraticCurveTo(-40,-22,0,-9);c.quadraticCurveTo(40,-20,86,-8);c.lineTo(88,40);c.lineTo(-90,40);c.closePath();c.fill();c.fillStyle='#e6c88a';for(const[x,y,a]of[[-30,2,10],[22,-6,8],[58,10,12]]){c.beginPath();c.ellipse(x,y,a,a*.55,.3,0,TAU);c.fill()}c.strokeStyle='#e8452f';c.lineWidth=3;c.setLineDash([6,5]);c.lineDashOffset=-t*9;c.beginPath();c.moveTo(-70,14);c.bezierCurveTo(-50,-14,-10,24,4,6);c.bezierCurveTo(16,-10,40,20,72,-6);c.stroke();c.setLineDash([]);pisi(c,'×',75,-7,17,'#e8452f',{rb:'#fbeecb',r:3});c.restore()}}
