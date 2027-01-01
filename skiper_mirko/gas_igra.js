'use strict';
/* Skiper Mirko: Puni gas. Pravila bez crtanja: kanal, prepreke, valovi, nagib, motor i teret.
   x je poprijeko (0 je sredina kanala), y raste prema naprijed. */
// o: težine prepreka, r: razmak redova, w: sekunde između valova, wt: vrste valova, kon: brodovi u konvoju
const RUTE=[
 {n:'Prva kava',k:0,s:55,te:'riba',o:{hrid:5,trupac:2},r:250,w:0},
 {n:'Kroz Proversu',k:0,s:60,te:'vino',o:{hrid:6,greben:3,trupac:2},r:220,w:15,wt:'c',uz:.35},
 {n:'Turisti na palubi',k:0,s:65,te:'turisti',o:{hrid:6,greben:3,bova:2},r:215,w:13,wt:'c'},
 {n:'Dva mala za Mirkom',k:0,s:65,te:'riba',o:{hrid:6,trupac:3},r:235,w:0,kon:2},
 {n:'Prva bura',k:1,s:65,te:'vino',o:{hrid:6,trupac:4},r:210,w:14,wt:'b',bura:.7},
 {n:'Agregat za Pag',k:1,s:65,te:'agregat',o:{hrid:6,greben:4},r:210,w:11,wt:'cb',bura:.7,uz:.3},
 {n:'Konvoj pod Velebitom',k:1,s:65,te:'riba',o:{hrid:5,trupac:4},r:220,w:15,wt:'c',bura:.6,kon:2},
 {n:'Senjska vrata',k:1,s:70,te:'jaja',o:{hrid:6,greben:3,vrtlog:3},r:200,w:10,wt:'cb',bura:1,uz:.4},
 {n:'Među kontejnerima',k:2,s:65,te:'riba',o:{kont:7,bova:2},r:200,w:14,wt:'c'},
 {n:'Sir ispod palube',k:2,s:70,te:'sir',o:{kont:5,hrid:3,carina:3},r:205,w:13,wt:'c'},
 {n:'Koćarice izlaze',k:2,s:70,te:'vino',o:{kont:5,koca:3,trupac:3},r:200,w:12,wt:'cb'},
 {n:'Noćni konvoj',k:2,s:70,te:'riba',o:{kont:5,koca:2,hrid:2},r:215,w:14,wt:'c',kon:3},
 {n:'Bijelo mlijeko',k:3,s:65,te:'riba',o:{hrid:6,mina:4},r:215,w:0,magla:1},
 {n:'Minsko polje',k:3,s:70,te:'agregat',o:{mina:8,greben:2},r:185,w:14,wt:'c',magla:.8},
 {n:'Vrtlozi kod Sušca',k:3,s:70,te:'turisti',o:{vrtlog:5,hrid:4,mina:3},r:200,w:12,wt:'cb',magla:.8},
 {n:'Jaja kroz maglu',k:3,s:75,te:'jaja',o:{mina:5,hrid:4,trupac:3},r:195,w:12,wt:'cb',magla:1,uz:.3},
 {n:'Diže se jugo',k:4,s:70,te:'vino',o:{hrid:5,trupac:4,kont:3},r:195,w:8,wt:'cb'},
 {n:'Sir za Palagružu',k:4,s:75,te:'sir',o:{hrid:4,carina:2,mina:3,koca:2},r:190,w:8,wt:'cb',bura:.6},
 {n:'Zadnji konvoj',k:4,s:75,te:'riba',o:{hrid:5,mina:3,trupac:3},r:205,w:9,wt:'c',kon:3},
 {n:'Majka svih oluja',k:4,s:85,te:'jaja',o:{hrid:4,mina:4,kont:3,vrtlog:3,koca:2},r:180,w:6.5,wt:'cb',bura:.9,uz:.4}];
const SVE=['hrid','greben','trupac','bova','kont','mina','koca','vrtlog','carina'],SPR=['mreza','raketa','krpa'];
const V0=k=>[165,176,186,190,204][k],TERN=6;
// ruta dana je ista svima tog dana
function rutaDana(d){const R=slucaj(d*31+7),k=Math.floor(R()*5),o={hrid:4};for(let i=0;i<3;i++)o[SVE[1+Math.floor(R()*8)]]=3;const ks=Object.keys(TERETI);return{n:'Ruta dana',k,s:75,te:ks[Math.floor(R()*ks.length)],o,r:205-R()*20,w:9+R()*4,wt:'cb',bura:R()<.4?.7:0,magla:k==3?.8:0,uz:R()*.4,dan:1,kon:R()<.2?2:0,sj:d}}
function novaRuta(L,sj,N={}){const R=slucaj(sj),bes=!!L.bes,v0=V0(L.k),g={L,N,R,bes,k:L.k,v0,duz:bes?Infinity:Math.round(v0*L.s),t:0,ev:[],pre:[],ip:0,O:[],V:[],iw:0,val:[],over:null,eur:0,niz:0,nizT:0,maxNiz:0,cp:0,kazna:0,tn:TERN,te:L.te,tereti:0,spr:null,mag:0,raz:1,met:0,
  f:[R()*9,R()*9,R()*9],pt:[0],gy:480,wy:(L.w||9)*v0*.8,magla:L.magla||0,bura:0,buraT:4,buraS:R()<.5?-1:1};
 const mx=100+(N.korito||0)*22;g.p={x:0,y:0,vx:0,cx:0,v:v0*.5,hp:mx,mx,nag:0,nv:0,top:0,pre:0,inv:0,kon:0,kcd:0,gas:false,sp:0,pcd:0,bon:0,sir:0};g.mala=Array.from({length:L.kon||0},(_,i)=>({x:0,y:-(i+1)*62,ziv:true}));g.trag=[0];dorodi(g);return g}
// kanal: sredina i pola širine na visini y
function kanal(g,y){const[a,b,q]=g.f,ul=cl((y-150)/500,0,1),iz=g.duz-y<500?cl((g.duz-y)/500,0,1):1,m=ul*iz;return{c:m*(34*Math.sin(y/620+a)+16*Math.sin(y/260+b)),h:158-m*((g.L.uz||.12)*75*(.5+.5*Math.sin(y/900+q))+10*Math.sin(y/140+a)**2)}}
// staza kojom se uvijek može proći; prepreke joj ne smiju prići
const staza=(g,y)=>{const i=cl(y/60,0,g.pt.length-1.001),j=Math.floor(i);return lin(g.pt[j],g.pt[j+1]??g.pt[j],i-j)};
function dorodi(g){const L=g.L,R=g.R,cilj=g.bes?g.p.y+2600:g.duz;while((g.pt.length-1)*60<cilj+400){const i=g.pt.length,k=kanal(g,i*60),z=g.pt[i-1];if(!(i%4)||g.smj===undefined)g.smj=k.c+(R()*2-1)*(k.h-44);g.pt.push(cl(z+cl(g.smj-z,-25,25),k.c-k.h+42,k.c+k.h-42))}
 const T=g.bes?g.raz:1,uk=Object.values(L.o).reduce((a,b)=>a+b,0);
 while(L.w&&g.wy<cilj-500){const c=L.wt[Math.floor(R()*L.wt.length)];g.val.push({y:g.wy,c,s:R()<.5?-1:1});g.wy+=L.w*g.v0*(.8+R()*.45)/T}
 while(g.gy<cilj-380){const y=g.gy;g.gy+=L.r/T*(.85+R()*.3);const mir=!g.bes&&[.25,.5,.75].some(q=>Math.abs(y-g.duz*q)<90),uv=g.val.some(w=>y>w.y+140&&y<w.y+v0t(g));
  if(R()<.62)for(let i=0,n=3+Math.floor(R()*3);i<n;i++)g.pre.push({t:'eur',x:staza(g,y+i*34-60),y:y+i*34-60,r:9});if(mir)continue;
  let n=uv?1:R()<.55?2:3,b=R()*uk,t='hrid';for(const[q,w]of Object.entries(L.o)){if((b-=w)<0){t=q;break}}
  if(t=='koca'){const s=R()<.5?-1:1,k=kanal(g,y);g.pre.push({t,x:k.c-s*(k.h-20),y,vx:s*(38+R()*22),r:22,rot:s*Math.PI/2});g.gy+=60;continue}
  if(t=='carina'){const k=kanal(g,y),s=staza(g,y)>k.c?-1:1;g.pre.push({t,x:k.c+s*(k.h-26),y,r:17,s,rot:s*.25,f:R()*6});g.gy+=70;continue}
  for(let i=0;i<n;i++){const q=i&&t!='mina'&&R()<.5?'hrid':t,r={hrid:15+Math.floor(R()*4)*5,greben:22,trupac:16,bova:7,kont:22,mina:12,vrtlog:40}[q]||15,yy=y+(R()-.5)*70,k=kanal(g,yy);if(q=='vrtlog'&&i)continue;let x,ok=false;for(let j=0;j<14&&!ok;j++){x=k.c+(R()*2-1)*(k.h-r*.6);ok=[-50,-25,0,25,50].every(d=>Math.abs(x-staza(g,yy+d))>r+30)&&!g.pre.slice(-7).some(p=>p.t!='eur'&&Math.hypot(p.x-x,p.y-yy)<p.r+r+7)}if(ok)g.pre.push({t:q,x,y:yy,r,rot:q=='hrid'||q=='greben'?0:R()*Math.PI,sj:Math.floor(R()*40),f:R()*6,b:Math.floor(R()*4)})}}
 g.sy=g.sy||900;while(g.sy<cilj-500){const m=L.magla||L.o.mina||L.o.kont,q=R();g.pre.push({t:'spr',s:q<.36?'krpa':q<.7||!L.magla&&!L.o.koca?'mreza':'raketa',x:staza(g,g.sy),y:g.sy,r:11});g.sy+=1700+R()*800}
 g.pre.sort((a,b)=>a.y-b.y)}
const v0t=g=>g.v0*2.9+260;
const javi=(g,e,o={})=>g.ev.push({e,...o});
function steta(g,n,x,y,e='udar'){const p=g.p;if(p.inv>0||g.over)return false;p.hp-=n*(1-(g.N.korito||0)*.05);p.inv=1.1;g.niz=0;g.steta=1;javi(g,e,{x,y,n});if(p.hp<=0){p.hp=0;g.over='potop';javi(g,'kraj')}return true}
function prospi(g,zasto){const p=g.p;if(p.pcd>0||g.mala.length||g.tn<=0)return;p.pcd=1;g.tn--;javi(g,'pljus',{x:p.x,y:p.y,zasto,n:g.tn})}
// razmak od točke do prepreke
function doPr(o,x,y){const dx=x-o.x,dy=y-o.y;if(o.t=='kont'||o.t=='trupac'||o.t=='koca'){const c=Math.cos(o.rot),s=Math.sin(o.rot),a=dx*c-dy*s,b=dx*s+dy*c,[w,h]=o.t=='kont'?[12,23]:o.t=='koca'?[14,38]:[22,4];return Math.hypot(Math.max(0,Math.abs(a)-w),Math.max(0,Math.abs(b)-h))}return Math.hypot(dx,dy)-o.r}
const UD={hrid:26,greben:12,trupac:10,kont:20,mina:36,koca:30,bova:6,carina:20};
const kut_=p=>Math.atan2(p.vx,p.v*1.25);
function upotrijebi(g){const p=g.p,s=g.spr;if(!s||g.over)return;g.spr=null;if(s=='krpa'){p.hp=Math.min(p.mx,p.hp+40);javi(g,'krpa',{x:p.x,y:p.y})}else if(s=='raketa'){g.mag=8;for(const o of g.O)if(o.t=='koca'&&o.y>p.y){o.vx*=-1;o.rot*=-1}javi(g,'raketa',{x:p.x,y:p.y})}else{const M=g.O.filter(o=>['mina','kont','trupac','bova'].includes(o.t)&&o.y>p.y-20&&o.y<p.y+420).slice(0,3+(g.N.kuka||0));for(const o of M){o.van=1;g.eur+=2;javi(g,'mreza',{x:o.x,y:o.y,t:o.t})}if(!M.length)javi(g,'mreza',{x:p.x,y:p.y+90})}}
const kontra=g=>{const p=g.p;if(p.kcd<=0&&!g.over){p.kon=.75;p.kcd=1.35;javi(g,'digni')}};
function tik(g,dt){if(g.over)return;const p=g.p,L=g.L,N=g.N,tez=TERETI[g.te].tez;g.t+=dt;for(const k of['inv','kon','kcd','pre','sp','pcd','bon'])p[k]=Math.max(0,p[k]-dt);g.mag=Math.max(0,g.mag-dt);g.nizT-=dt;if(g.nizT<0)g.niz=0;
 // motor
 const baza=g.v0*(g.bes?g.raz**.5:1),gas=p.gas&&!p.pre;if(gas){p.top+=dt*(.3-(N.motor||0)*.05);if(p.top>=1){p.top=1;p.pre=2.2;javi(g,'stani')}}else p.top=Math.max(0,p.top-dt*(p.pre?.45:.2+(N.motor||0)*.03));
 const vc=baza*(p.sp?.45:p.pre?.62:1)*(gas?1.55:1)*(p.bon?1.3:1);p.v+=(vc-p.v)*Math.min(1,dt*3.2);p.y+=p.v*dt;g.met=p.y;
 // skretanje
 const k=kanal(g,p.y),vm=195+(N.kormilo||0)*24;p.cx=cl(p.cx,k.c-k.h+13,k.c+k.h-13);const zel=cl((p.cx-p.x)*5.2,-vm,vm),pv=p.vx;p.vx+=(zel-p.vx)*Math.min(1,dt*(tez?5:7.5+(N.kormilo||0)));
 let vj=0;if(L.bura){g.buraT-=dt;if(g.buraT<0){if(g.bura){g.bura=0;g.buraT=3+g.R()*2.5}else{g.bura=g.buraS;g.buraT=1.9;javi(g,'bura',{s:g.buraS})}}vj=g.bura*68*L.bura}
 for(const o of g.O)if(o.t=='vrtlog'){const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy);if(d<78){const q=(1-d/78);vj+=dx/(d+8)*190*q;p.nv+=q*22*dt*(o.b%2?1:-1);if(d<30&&!o.pog){o.pog=1;steta(g,8,p.x,p.y);p.nv+=(o.b%2?7:-7)}}}
 p.x+=(p.vx+vj)*dt;const s=TERETI[g.te].s;p.nv+=(-46*p.nag-4.2*p.nv+(p.vx-pv)/dt*.034*s+vj*.09*s)*dt;p.nag+=p.nv*dt;if(Math.abs(p.nag)>1){p.nag=Math.sign(p.nag);p.nv*=-.3;prospi(g,'nagib')}
 // obala
 for(const q of[-1,1]){const ov=(p.x-k.c)*q-(k.h-11);if(ov>0){p.x-=ov*q;p.vx=-q*60;if(steta(g,14,p.x+q*11,p.y))p.nv-=q*4}}
 while(g.trag.length*4<=p.y)g.trag.push(p.x);const tr=y=>{const i=cl(y/4,0,g.trag.length-1),j=Math.floor(i);return lin(g.trag[j],g.trag[j+1]??p.x,i-j)};
 g.mala.forEach((m,i)=>{m.y=p.y-(i+1)*62;const x=m.y<0?0:tr(m.y);m.vx=(x-m.x)/dt;m.x=x;m.inv=Math.max(0,(m.inv||0)-dt)});
 // prepreke
 while(g.ip<g.pre.length&&g.pre[g.ip].y<p.y+900)g.O.push({...g.pre[g.ip++]});if(g.bes&&g.gy<p.y+2300){g.raz=Math.min(1.9,1+p.y/26000);if(g.ip>300){g.pre.splice(0,g.ip);g.ip=0}dorodi(g)}
 const a=kut_(p),bx=p.x+Math.sin(a)*15,by=p.y+Math.cos(a)*15,sx=p.x-Math.sin(a)*13,sy=p.y-Math.cos(a)*13;
 for(const o of g.O){if(o.t=='koca'){if(o.y-p.y<620){if(!o.rog){o.rog=1;javi(g,'rog',{x:o.x,y:o.y})}o.x+=o.vx*dt}}else if(o.t=='mina')o.x0=(o.x0??o.x),o.x=o.x0+Math.sin(g.t*1.1+o.f)*7;
  if(o.t=='eur'||o.t=='spr'){const d=Math.hypot(o.x-p.x,o.y-p.y),mg=26+(N.kuka||0)*16;if(d<mg+34*(N.kuka||0)&&N.kuka){o.x+=(p.x-o.x)*dt*7;o.y+=(p.y-o.y)*dt*4}if(d<mg){o.van=1;if(o.t=='eur'){g.eur++;javi(g,'novac',{x:o.x,y:o.y})}else{g.spr=o.s;javi(g,'sanduk',{x:o.x,y:o.y,s:o.s})}}continue}
  if(o.t=='vrtlog')continue;
  if(o.t=='carina'){const u=carK(g,o),dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);let da=Math.atan2(dx,dy)-u;da=Math.atan2(Math.sin(da),Math.cos(da));o.vidi=d<175&&Math.abs(da)<.27;if(o.vidi&&!(o.cd>0)){p.sir+=dt;if(p.sir>.28){p.sir=0;o.cd=3;if(g.mala.length)g.eur=Math.max(0,g.eur-5);else if(g.tn>0)g.tn--;javi(g,'carina',{x:p.x,y:p.y,n:g.tn})}}o.cd=(o.cd||0)-dt}
  if(!o.pog&&Math.abs(o.y-p.y)<80){const d=Math.min(doPr(o,bx,by)-8,doPr(o,p.x,p.y)-10.5,doPr(o,sx,sy)-9);o.naj=Math.min(o.naj??99,d);
   if(d<0){const bio=p.inv>0;if(!bio)o.pog=1;if(steta(g,UD[o.t],(o.x+p.x)/2,(o.y+p.y)/2,o.t=='mina'?'bum':'udar')){const q=Math.sign(p.x-o.x)||1;p.nv+=q*(o.t=='mina'?9:6);if(o.t!='greben'&&o.t!='bova'){p.vx=q*150;p.sp=.35}if(['mina','trupac','bova'].includes(o.t))o.van=1}}
  }if(!o.pog&&!o.pro&&o.y<p.y-24-o.r){o.pro=1;if(o.naj>0&&o.naj<15&&!p.inv){g.niz++;g.nizT=6;g.maxNiz=Math.max(g.maxNiz,g.niz);g.eur+=Math.min(5,g.niz);p.top=Math.max(0,p.top-.12);javi(g,'dlaka',{x:p.x+Math.sign(o.x-p.x)*14,y:p.y,n:g.niz})}}
  for(const m of g.mala)if(m.ziv&&!m.inv&&m.y>0&&Math.abs(o.y-m.y)<60&&doPr(o,m.x,m.y)<7){m.ziv=false;g.tn=0;javi(g,'mali',{x:m.x,y:m.y})}}
 g.O=g.O.filter(o=>!o.van&&o.y>p.y-260);
 // valovi: prvo crta pjene, pa brijeg
 while(g.iw<g.val.length&&g.val[g.iw].y<p.y){const w=g.val[g.iw++];if(g.duz-p.y<700)continue;const T=2.5;g.V.push(w.c=='c'?{c:'c',t:0,T,y:p.y+(p.v+75)*T,vy:-75}:{c:'b',t:0,T:2.2,s:w.s,x:-w.s*185});javi(g,'najava',{c:w.c,s:w.s})}
 for(const w of g.V){w.t+=dt;if(w.c=='c'){w.y+=w.vy*dt;if(!w.pog&&w.y<p.y+12){w.pog=1;udarVala(g,w)}}else if(w.t>w.T-.75){w.x+=w.s*330*dt;if(!w.pog&&(w.x-p.x)*w.s>-10){w.pog=1;udarVala(g,w)}}}
 g.V=g.V.filter(w=>w.c=='c'?w.y>p.y-240:w.x*w.s<230);
 // bove i cilj
 if(!g.bes){const c=Math.floor(p.y/g.duz*4);if(c>g.cp&&c<4){g.cp=c;p.hp=Math.min(p.mx,p.hp+18);g.sn={eur:g.eur,tn:g.tn,mala:g.mala.map(m=>m.ziv),y:p.y,t:g.t};javi(g,'bova',{n:c})}if(p.y>=g.duz){g.over='luka';javi(g,'luka')}}
 else{const c=Math.floor(p.y/3200);if(c>g.cp){g.cp=c;const d=g.tn*4;g.eur+=d;g.tereti++;p.hp=Math.min(p.mx,p.hp+30);const ks=Object.keys(TERETI).filter(x=>x!=g.te);g.te=ks[Math.floor(g.R()*ks.length)];g.tn=TERN;g.k=c%5;javi(g,'isporuka',{d,te:g.te})}}}
const carK=(g,o)=>(o.s>0?-Math.PI/2:Math.PI/2)+Math.sin(g.t*1.1+o.f)*1.05;
function udarVala(g,w){const p=g.p;if(p.kon>0){p.bon=1.1;g.eur+=2;g.niz++;g.nizT=6;g.maxNiz=Math.max(g.maxNiz,g.niz);javi(g,'kontra',{x:p.x,y:p.y});return}
 const s=w.c=='c'?(g.R()<.5?-1:1):w.s,t=TERETI[g.te].s;javi(g,'val',{x:p.x,y:p.y});p.nv+=s*9.5*t;if(w.c=='c'){p.sp=.7;steta(g,13,p.x,p.y+16)}else{p.vx+=s*330;p.cx+=s*46;steta(g,6,p.x-s*12,p.y)}}
// natrag na zadnju bovu: vrijeme teče dalje, uz kaznu
function natrag(g){const s=g.sn||{eur:0,tn:TERN,mala:g.mala.map(()=>true),y:0};g.eur=s.eur;g.tn=s.tn;g.over=null;g.kazna+=10;g.steta=1;g.niz=0;const p=g.p;Object.assign(p,{y:s.y,x:staza(g,s.y),vx:0,v:g.v0*.5,hp:p.mx*.7,nag:0,nv:0,top:0,pre:0,inv:1.5,sp:0,kon:0,kcd:0});p.cx=p.x;g.mala.forEach((m,i)=>m.ziv=s.mala[i]);g.trag.length=Math.max(1,Math.floor(s.y/4));for(let i=Math.max(0,g.trag.length-60);i<g.trag.length;i++)g.trag[i]=p.x;g.O=[];g.V=[];g.ev=[];g.ip=g.pre.findIndex(o=>o.y>s.y+170);if(g.ip<0)g.ip=g.pre.length;g.iw=g.val.findIndex(w=>w.y>s.y+60);if(g.iw<0)g.iw=g.val.length}
const vrijeme=g=>g.t+g.kazna,rok=g=>Math.round(g.duz/g.v0*.9);
const cijelo=g=>g.mala.length?g.mala.every(m=>m.ziv):g.tn>=TERN-1;
const ocjena=g=>1|(cijelo(g)?2:0)|(vrijeme(g)<=rok(g)?4:0);
// igrač za provjeru ruta: prati stazu, diže se na val; tr je kašnjenje, gas je udio
function bot(g,o={}){const p=g.p;p.cx=staza(g,p.y+p.v*.28);for(const q of g.O)if(q.t=='koca'&&q.y>p.y-20&&q.y-p.y<260){const tx=q.x+q.vx*(q.y-p.y)/p.v,k=kanal(g,q.y);if(Math.abs(tx-p.cx)<66)p.cx=cl(tx-Math.sign(q.vx)*70,k.c-k.h+20,k.c+k.h-20)}p.gas=(o.gas??1)&&p.top<.8&&!(g.L.magla&&o.sporo);for(const w of g.V)if(!w.pog){const d=w.c=='c'?(w.y-p.y)/(p.v+75):w.t<w.T-.75?9:(p.x-w.x)*w.s/330;if(d<.45)kontra(g)}if(g.spr)upotrijebi(g)}
