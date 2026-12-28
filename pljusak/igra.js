'use strict';
// Pogon igre, bez crtanja. y raste prema dolje. Luce: x sredina, stopala uvijek na podu.
const W=10,H=12,DT=1/60,TEZA=9;
const POL=[0,.27,.44,.68,.98],SKOK=[0,2.7,4,5.8,7.6];
const LW=.27,LH=1.3,BRZINA=4.5;
const TEZINE={lako:{n:'Lako',v:.78,s:5},norm:{n:'Normalno',v:.92,s:3},tesko:{n:'Teško',v:1.12,s:2}};
const polB=e=>1+e*.07;
function slucaj(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

let brojac=0;
function plod(k,s,x,y,d,vy=0){const f={id:++brojac,k,s,x,y,vy,vx:d*1.75,r:k=='B'?polB(s):k=='F'?.34:POL[s],hp:k=='K'?2:k=='B'?s:1,rot:0,bl:0,st:0,sk:k=='F'?4.6:k=='B'?6.6:SKOK[s]};
 if(k=='F')f.vx=d*3.3;if(k=='G'){f.vx=d*1.7;f.vy=vy<0?-1.7:1.7}if(k=='B')f.vx=d*1.5;return f}
function novaIgra(L,tez='norm',sjeme=1){const T=TEZINE[tez];
 return{L,T,t:0,spreman:1.3,time:L.vr,p:{x:5,vx:0,dir:1,hod:0,inv:0,oma:0,imun:0,pali:0},f:L.f.map(a=>plod(...a)),z:L.z.map(z=>({...z,x0:z.x,vx:0,ziv:1})),h:[],d:[],o:[],
  srca:T.s,uda:0,kap:0,oruzje:'',ot:0,cd:0,led:0,slag:0,bod:0,niz:0,pop:0,vj:0,os:L.o||0,val:3,over:null,ev:[],r:slucaj(sjeme*7919)}}
const kopija=G=>({...G,p:{...G.p},f:G.f.map(f=>({...f})),z:G.z.map(z=>({...z})),h:G.h.map(h=>({...h})),d:G.d.map(d=>({...d})),o:G.o.map(o=>({...o})),ev:[],r:()=>.99});

const DAR={d:'Dupli ražnjić',m:'Med',k:'Koštice',p:'Poklopac',l:'Led',s:'Šlag',t:'Sat',h:'Srce',z:'Petarda'};
function dar(G,x,y,sanse=.17){if(G.r()>sanse||G.d.length>1)return;let v='ddmmkkppllsstz';if(G.L.bez)v=v.replace('t','');if(G.srca<G.T.s)v+='hh';G.d.push({k:v[Math.floor(G.r()*v.length)],x:Math.max(.5,Math.min(W-.5,x)),y,t:0})}
function uzmi(G,k){if(k=='d'||k=='m'||k=='k'){G.oruzje=k;G.ot=k=='k'?9:24}else if(k=='p')G.kap=1;else if(k=='l')G.led=4;else if(k=='s')G.slag=8;else if(k=='t')G.time+=15;else if(k=='h')G.srca=Math.min(G.T.s,G.srca+1);
 else for(const f of[...G.f])if(f.k!='B'&&f.k!='F'&&f.s>1)pogodi(G,f,1);
 G.bod+=100;G.ev.push({e:'dar',k,x:G.p.x,y:H-LH})}
function pogodi(G,f,sam){const e={e:'pop',k:f.k,s:f.s,x:f.x,y:f.y,r:f.r};
 if(!sam)G.niz=Math.min(5,G.niz+1);const b=(f.k=='B'?100:f.k=='F'?150:[0,100,60,40,20][f.s])*Math.max(1,G.niz);G.bod+=b;e.b=b;e.niz=G.niz;
 if(f.hp>1){f.hp--;f.bl=.3;e.e='tvrdo';G.ev.push(e);
  if(f.k=='B'){f.r=polB(f.hp);f.vx*=1.03;if(G.f.length<8)G.f.push(plod(f.hp%4==0?'G':'L',f.hp%3?1:2,f.x,f.y,f.x<W/2?1:-1,-6));if(f.hp%3==0)dar(G,f.x,f.y,1)}return}
 G.f.splice(G.f.indexOf(f),1);G.pop++;G.ev.push(e);
 if(f.k=='B'){for(const d of[-1,1])G.f.push(plod('L',3,f.x,f.y,d,-6));return}
 if(f.k!='F'&&f.s>1)for(const d of[-1,1])G.f.push(plod(f.k=='K'?'L':f.k,f.s-1,f.x+d*.12,f.y,d,-5.2));
 dar(G,f.x,f.y)}
const najvise=G=>G.oruzje=='d'||G.oruzje=='m'?2:1;
function pali(G){if(G.cd>0||G.p.oma>0)return;const p=G.p;
 if(G.oruzje=='k'){G.cd=.17;for(const v of[-.9,.9])G.h.push({k:'k',x:p.x+v*.12,y:H-LH-.3,vx:v});p.pali=.12;G.ev.push({e:'kost'});return}
 if(G.h.filter(h=>h.k!='k').length>=najvise(G))return;G.cd=.2;p.pali=.18;G.h.push({k:G.oruzje=='m'?'m':'r',x:p.x,y:H-LH-.2,y0:H-.15,st:0});G.ev.push({e:'pali'})}

function odbij(f,z){const nx=Math.max(z.x,Math.min(z.x+z.w,f.x)),ny=Math.max(z.y,Math.min(z.y+z.h,f.y));let dx=f.x-nx,dy=f.y-ny,d=Math.hypot(dx,dy);if(d>=f.r)return;
 if(d<1e-6){dx=0;dy=f.y<z.y+z.h/2?-1:1;d=1;f.y=dy<0?z.y-f.r:z.y+z.h+f.r}else{dx/=d;dy/=d;f.x=nx+dx*f.r;f.y=ny+dy*f.r}
 if(Math.abs(dx)>Math.abs(dy))f.vx=Math.sign(dx)*Math.abs(f.vx);else if(dy<0){if(f.vy>0){f.vy=f.k=='G'?-Math.abs(f.vy):-Math.sqrt(2*TEZA*f.sk);f.st=.16}}else f.vy=Math.abs(f.vy)}

function korak(G,ul){if(G.over)return;const p=G.p,L=G.L;G.t+=DT;for(const k of['inv','oma','imun','pali'])p[k]=Math.max(0,p[k]-DT);G.cd=Math.max(0,G.cd-DT);
 // Luce
 let s=0;if(!p.oma){if(ul.cilj!=null){const d=ul.cilj-p.x;s=Math.abs(d)<.04?0:Math.max(-1,Math.min(1,d/.12))}else s=(ul.r?1:0)-(ul.l?1:0)}
 const zelja=s*BRZINA;p.vx=L.i?p.vx+(zelja-p.vx)*DT*(s?5:2.6):zelja;if(s)p.dir=Math.sign(s);p.x+=(p.vx+L.t)*DT;if(p.x<.42||p.x>W-.42){p.x=Math.max(.42,Math.min(W-.42,p.x));p.vx=0}p.hod=s?p.hod+DT*11:0;
 if(G.spreman>0){G.spreman-=DT;return}
 if(ul.f)pali(G);if(G.ot>0&&(G.ot-=DT)<=0)G.oruzje='';
 if(!L.bez&&(G.time-=DT)<=0){G.time=0;G.over='vrijeme';G.ev.push({e:'kraj'});return}
 const stoji=G.led>0;G.led=Math.max(0,G.led-DT);G.slag=Math.max(0,G.slag-DT);G.vj=L.v?Math.sin(G.t*.6)*L.v:0;
 if(!stoji)for(const z of G.z)if(z.k=='~'){const x=z.x0+Math.sin(G.t*.8)*z.a;z.vx=(x-z.x)/DT;z.x=Math.max(0,Math.min(W-z.w,x))}
 // voće
 if(!stoji){const dt=DT*G.T.v*(G.slag>0?.5:1);for(const f of G.f){f.bl=Math.max(0,f.bl-DT);f.st=Math.max(0,f.st-DT);
  if(f.k!='G')f.vy+=TEZA*dt;f.x+=(f.vx+(f.k=='B'?G.vj*.4:G.vj))*dt;f.y+=f.vy*dt;f.rot+=f.vx*dt*.7/Math.max(.4,f.r);
  for(const z of G.z)if(z.ziv)odbij(f,z);
  if(f.x<f.r){f.x=f.r;f.vx=Math.abs(f.vx)}if(f.x>W-f.r){f.x=W-f.r;f.vx=-Math.abs(f.vx)}
  if(f.y<f.r&&f.vy<0){f.y=f.r;f.vy=Math.abs(f.vy)*(f.k=='G'?1:.5)}
  if(f.y>H-f.r){f.y=H-f.r;if(f.k=='G')f.vy=-Math.abs(f.vy);else{f.vy=-Math.sqrt(2*TEZA*f.sk);f.st=.16;if(f.k=='B')G.ev.push({e:'tup'})}}}}
 // hici
 for(const h of G.h){if(h.k=='k'){h.x+=h.vx*DT;h.y-=13*DT;if(h.y<0||h.x<0||h.x>W)h.kraj=1}
  else if(h.st>0){if((h.st-=DT)<=0)h.kraj=1}else{h.y-=11.5*DT;if(h.y<=0){h.y=0;if(h.k=='m')h.st=3;else{h.kraj=1;G.niz=0}}}
  if(!h.kraj)for(const z of G.z)if(z.ziv&&!h.kraj&&h.x>z.x-.03&&h.x<z.x+z.w+.03&&h.y<z.y+z.h&&(h.k=='k'?h.y>z.y:h.st<=0&&h.y>z.y-.3)){
   if(z.k=='#'){z.ziv=0;h.kraj=1;G.bod+=30;G.ev.push({e:'gajba',x:z.x+.5,y:z.y+.4});dar(G,z.x+.5,z.y+.4,.4)}else if(h.k=='m'){h.y=z.y+z.h;h.st=3}else{h.kraj=1;if(h.k=='r')G.niz=0;G.ev.push({e:'tink',x:h.x,y:z.y+z.h})}}
  if(!h.kraj)for(const f of G.f){const dy=h.k=='k'?Math.abs(f.y-h.y):f.y<h.y?h.y-f.y:0,dx=f.x-h.x,r=f.r+.09;if(dx*dx+dy*dy<r*r&&!(f.k=='B'&&f.bl>0)){h.kraj=1;pogodi(G,f);break}}
  if(!h.kraj)for(const o of G.o)if(Math.abs(o.x-h.x)<.42&&(h.k=='k'?Math.abs(o.y-h.y)<.4:o.y>h.y-.3)){h.kraj=o.kraj=1;G.bod+=200;G.ev.push({e:'osa',x:o.x,y:o.y});dar(G,o.x,o.y,.8);break}}
 G.h=G.h.filter(h=>!h.kraj);
 // ose samo zbune
 if(L.o&&(G.os-=DT)<=0&&!G.o.length){G.os=L.o;const d=p.x<W/2?-1:1;G.o.push({x:d>0?-.5:W+.5,y:6,d,t:0});G.ev.push({e:'zuj'})}
 if(!stoji)for(const o of G.o){o.t+=DT;o.x+=o.d*2.1*DT;o.y=Math.min(H-.8,5.500+o.t*1.5)+Math.sin(o.t*5)*.35;if(o.x<-1||o.x>W+1)o.kraj=1;if(!p.imun&&!p.inv&&Math.abs(o.x-p.x)<.5&&o.y>H-LH-.2){p.oma=.8;p.imun=3;o.kraj=1;G.ev.push({e:'ubod',x:p.x,y:H-LH})}}G.o=G.o.filter(o=>!o.kraj);
 // darovi
 for(const d of G.d){d.y=Math.min(H-.35,d.y+3.2*DT);if(d.y>H-.4)d.t+=DT;if(d.t>7)d.kraj=1;if(Math.abs(d.x-p.x)<.68&&d.y>H-LH-.2){d.kraj=1;uzmi(G,d.k)}}G.d=G.d.filter(d=>!d.kraj);
 // sudar s voćem
 if(!stoji&&!p.inv)for(const f of G.f){const dx=f.x-Math.max(p.x-LW,Math.min(p.x+LW,f.x)),dy=f.y-Math.max(H-LH,Math.min(H,f.y)),r=f.r*.9;if(dx*dx+dy*dy<r*r){
  if(G.kap){G.kap=0;p.inv=2;G.ev.push({e:'kap',x:p.x,y:H-LH});break}
  G.srca--;G.uda++;G.niz=0;p.inv=2.6;G.ev.push({e:'au',x:p.x,y:H-LH});if(G.srca<=0){G.over='srca';G.ev.push({e:'kraj'});return}break}}
 if(L.bez){const teret=G.f.reduce((a,f)=>a+hitaca(f.k,f.s),0);if((G.val-=DT)<=0&&teret<9+G.t/12||!G.f.length){G.val=Math.max(3,8-G.t/30);const m=G.t,q=G.r(),x=1+G.r()*8,d=G.r()<.5?-1:1,v=1+Math.floor(G.r()*(m<25?2:m<80?3:4));
   G.f.push(m>45&&q<.15?plod('F',1,x,-1,d):m>30&&q<.35?plod('G',Math.min(3,v),x,.8,d):m>70&&q<.5?plod('K',2,x,-1,d):plod('L',v,x,-1,d))}}
 else if(!G.f.length){G.over='win';G.bod+=Math.ceil(G.time)*10;G.ev.push({e:'win',x:p.x,y:H-LH})}}
