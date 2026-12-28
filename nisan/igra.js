/* Nišan: pravila. korak(dt) pomiče svijet, crtaj(g) ga crta. ui.js daje unos i zaslone. */
const TEZ=[{ime:'Lagano',srca:7,brz:.72,mir:1.4,pom:7},{ime:'Normalno',srca:5,brz:.95,mir:1.05,pom:5},{ime:'Teško',srca:3,brz:1.2,mir:.8,pom:3}];
const ORUZJE={puska:{r:.12,d:1,s:0,z:'puska'},strojnica:{r:.065,d:1,s:1.5,z:'puska'},sacmarica:{r:.27,d:3,s:9,z:'sacma'}};
/* ručno složene razine starih pet krajeva: [vrsta, x, red]; red 0 je dalje, red 1 bliže; četvrta je za veliki stroj */
const RASP={0:[[['koliba',52,0],['palma',110,0],['toranjD',172,0],['sanduci',160,1]],[['palma',26,0],['koliba',150,0],['sanduci',50,1],['bacve',108,1]],[['toranjD',30,0],['koliba',104,0],['palma',186,0],['bacve',60,1],['palma',188,1]],[['palma',14,1],['palma',206,1]]],
1:[[['kont',62,0],['dizalica',168,0],['bacve',116,1]],[['skladiste',160,0],['kont2',44,0],['sanduci',98,1]],[['dizalica',44,0],['skladiste',130,0],['bacve',196,1],['kont2',50,1]],[['bacve',20,1],['bacve',200,1]]],
2:[[['brvnara',150,0],['jela',40,0],['jela',78,0],['sanduci',52,1]],[['toranjP',34,0],['brvnara',100,0],['jela',190,0],['jela',170,1]],[['brvnara',46,0],['brvnara',176,0],['toranjP',112,0],['bacve',110,1],['jela',24,1]],[['jela',16,0],['jela',204,0]]],
3:[[['kucaS',58,0],['palmaS',118,0],['ruina',176,0],['cist',110,1]],[['ruina',46,0],['kucaS',122,0],['palmaS',196,0],['bacve',170,1]],[['cist',40,0],['kucaS',112,0],['kucaS',184,0],['ruina',60,1],['bacve',150,1]],[['palmaS',16,0],['palmaS',206,0]]],
9:[[['bunker',60,0],['antena',122,0],['kula',178,0],['bacve',100,1]],[['kula',36,0],['bunker',126,0],['antena',196,0],['sanduci',60,1]],[['bunker',48,0],['kula',112,0],['bunker',178,0],['cist',64,1],['bacve',168,1]],[]]};
/* ostale razine slažu se iz ovih popisa: [dalji red, bliži red, uz veliki stroj] */
const GR=[[['koliba','toranjD','palma','koliba','sator'],['sanduci','bacve','palma'],['palma']],[['skladiste','dizalica','kont','kont2'],['sanduci','bacve','kont2'],['bacve']],[['brvnara','jela','toranjP','brvnara','jela'],['jela','sanduci','bacve'],['jela']],[['kucaS','ruina','palmaS','cist','kucaS'],['bacve','ruina','cist'],['palmaS']],
[['sojenica','palma','toranjD','sojenica','stijena2'],['stijena2','bacve','sanduci'],['palma']],[['neboder','neboder2','neboder','skladiste'],['kont2','bacve','sanduci'],['neboder']],[['hangar','radar','toranjD','sator','hangar'],['cist','sanduci','bacve'],['radar']],[['dimnjak','silos','skladiste','kont','dimnjak'],['cist','bacve','kont2'],['silos']],[['stijena','bunker','radar','stijena','toranjD'],['stijena','bacve','cist'],['stijena']],[['bunker','kula','antena','bunker','radar'],['bacve','cist','sanduci'],['kula']]];
const F=[.12,.33,.6],S=[.72,1,1.4],FR=[.22,.47];
const VRSTE={puska:{hp:1,b:100,v:44},jurisnik:{hp:2,b:200,v:64},bombas:{hp:1,b:200,v:38},raketas:{hp:3,b:300,v:34},dzip:{hp:10,b:600,v:62},tenk:{hp:26,b:1500,v:22},heli:{hp:15,b:1000,v:46},padobranac:{hp:1,b:250,v:40},snajper:{hp:2,b:400,v:30},stit:{hp:4,b:400,v:30},motor:{hp:5,b:500,v:88},avion:{hp:14,b:1500,v:62}},VEL=['dzip','tenk','heli','motor','avion'],ZRAK=['heli','avion'];
let H=300,hy=100,by=280,G=null,poz=null,efekti=true;
const rnd=(a,b)=>a+Math.random()*(b-a),gy=f=>hy+4+(by-hy-4)*f,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),zvuk=(...a)=>{if(typeof svir=='function')svir(...a)};
/* pet razina po kraju: četvrta ima poseban zadatak, peta veliki stroj; d je težina rastegnuta na 50 razina */
const jeSef=i=>i%5==4,zadaca=i=>jeSef(i)?'sef':i%5==3?(i%10==3?'zgrade':'vrijeme'):'ubi',cilj=i=>zadaca(i)=='vrijeme'?35+Math.floor(i*.5):16+Math.floor(i*.5)+(i%5)*4;

const napredak=()=>G.sef?1-G.sef.dij.reduce((a,q)=>a+Math.max(0,q.hp),0)/G.sef.dij.reduce((a,q)=>a+q.max,0):G.zad=='vrijeme'?G.t/G.cilj:G.zad=='zgrade'?G.gra.filter(b=>b.cil&&b.pad).length/G.cilj:G.ubi/G.cilj;
function mjere(h){const s=H;H=h;hy=Math.round(H*.34);by=H-13;if(G){poz=pozadina(G.a,H,hy,by,G.i);for(const o of G.met)o.y1+=H-s;G.cy=Math.min(G.cy,H-20)}}
function grad(k,x,red){const[w,h,hp,d,ex]=GRAD[k],c=newCv(w,h),g=c.getContext('2d',{willReadFrequently:true});d(g,w,h);const a=g.getImageData(0,0,w,h).data,m=new Uint8Array(w*h);for(let i=0;i<m.length;i++)m[i]=a[i*4+3]>40?1:0;return{k,x,f:FR[red],w,h,hp,max:hp,c,g,m,ex,pad:0,bl:0}}
function nova(i,tz){
 const a=Math.floor(i/5),n=i%5,sef=n==4,r=seeded(i*131+17);
 G={i,a,d:i*.45,zad:zadaca(i),tz,T:TEZ[tz],t:0,st:'igra',stt:0,sef:null,bod:0,niz:0,nizT:0,ubi:0,cilj:cilj(i),srca:TEZ[tz].srca,izg:0,bom:4,or:'puska',orT:0,cd:0,sp:1.2,hit:0,puc:0,
  px:W/2,vx:0,fr:0,rol:0,rdir:1,rcd:0,inv:1.5,cx:W/2,cy:hy+30,kick:0,tresk:0,puca:false,ulaz:0,jedan:false,
  nep:[],met:[],gra:[],zid:[],pic:[],ces:[],eks:[],txt:[],brPic:0};
 const ruc=RASP[a]?.[sef?3:n==3?9:n],[da,bl,us]=GR[a];
 if(ruc)for(const[k,x,red]of ruc)G.gra.push(grad(k,x,red));
 else if(sef)G.gra.push(grad(us[0],10,0),grad(us[0],W-10,0));
 else{let x=4+r()*12,k=Math.floor(r()*da.length);while(x<W-30){const v=da[k++%da.length],w=GRAD[v][0];if(x+w>W)break;G.gra.push(grad(v,Math.round(x+w/2),0));x+=w+7+r()*14}
  const m=1+(r()<.6);for(let j=0;j<m;j++)G.gra.push(grad(bl[(j+i)%bl.length],Math.round((j+.5+(r()-.5)*.4)*W/m),1))}
 if(G.zad=='zgrade'){const m=G.gra.filter(b=>b.f<.3&&!b.ex).sort((p,q)=>q.max-p.max).slice(0,i>20?3:2);for(const b of m){b.cil=1;b.hp=b.max=Math.round(b.max*(1.05+i*.006))}G.cilj=m.length}
 G.gra.sort((p,q)=>p.f-q.f);
 const zidovi=[[[38,4],[142,4]],[[20,3],[95,3],[170,3]],[[70,8]],[[28,3],[95,3],[162,3]],[[28,3],[95,3],[162,3]]][n];for(const[x,k]of zidovi)for(let j=0;j<k;j++)G.zid.push({x:x+j*10,hp:4});
 if(sef){const B=BOSS[a];G.sef={B,x:W/2,y:gy(B.f),t:0,dir:1,mrt:0,dij:B.dij.map(([k,dx,dy,w,h,hp],j)=>({k,dx,dy,w,h,hp:Math.round(hp*(tz==0?.8:tz==2?1.2:1)),max:Math.round(hp*(tz==0?.8:tz==2?1.2:1)),cd:1.8+j*.9,bl:0,kick:0}))}}
 poz=pozadina(a,H,hy,by,i);return G}

/* ---------- pomoćno ---------- */
function cest(x,y,n,cols,v=60,sz=2){if(G.ces.length>420)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,q=Math.random()*v;G.ces.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.5,l:rnd(.25,.75),c:cols[i%cols.length],s:Math.random()<.4?sz:1})}}
function buum(x,y,r,tiho){G.eks.push({x,y,r,t:0});cest(x,y,Math.min(26,r),['#ffd95c','#ff8a3c','#5a3a3a','#ffffff'],r*5);G.tresk=Math.max(G.tresk,r*.12);if(!tiho)zvuk('buum',r)}
function tekst(s,x,y,c='#ffffff'){G.txt.push({s,x:cl(x,22,W-22),y,t:0,c})}
function bodovi(b,x,y){G.niz=G.nizT>0?G.niz+1:1;G.nizT=2;const m=1+Math.min(4,Math.floor(G.niz/5));G.bod+=b*m;tekst(m>1?b*m+' ×'+m:''+b,x,y,m>1?'#ffe27a':'#ffffff')}
function baci(x,k){if(!k){const p=['bomba','bomba','bomba','strojnica','sacmarica','zvijezda'];if(G.srca<G.T.srca)p.push('srce','srce');k=p[Math.floor(Math.random()*p.length)]}G.pic.push({k,x:cl(x,14,W-14),y:gy(.5),vy:-70,t:9})}

/* ---------- pogađanje ---------- */
function okvir(e){const s=e.s;return e.t=='avion'?[28*s,11*s,2*s]:e.t=='motor'?[12*s,13*s,12*s]:e.t=='heli'?[27*s,14*s,0]:e.t=='tenk'?[23*s,13*s,12*s]:e.t=='dzip'?[18*s,12*s,11*s]:[5*s,10.5*s,10*s]}
function ozlijedi(e,d,eks){if(e.st=='mrtav'||e.van)return;if(e.t=='stit'&&!eks&&e.st!='cilja'){e.bl=.04;cest(e.x,e.y-10*e.s,2,['#ffffff','#ffd95c'],55);return}e.hp-=d;e.bl=.07;if(e.hp>0)return;const V=VRSTE[e.t],[, ,o]=okvir(e),y=e.y-o;G.ubi++;G.brPic++;bodovi(V.b,e.x,y-12);
 if(VEL.includes(e.t)){buum(e.x,y,e.t=='tenk'||e.t=='avion'?26:20);e.van=1;if(e.t!='motor')baci(e.x)}else{e.st='mrtav';e.tm=.7;e.vy=-60;zvuk('pad');cest(e.x,y,5,[(UNI[e.t]||UNI.puska)[0],'#ffffff'],50);if(G.brPic>=5){G.brPic=0;baci(e.x)}}}
function rusi(b){b.pad=.001;b.hp=0;G.bod+=250;tekst('250',b.x,gy(b.f)-b.h);zvuk('ruši');G.tresk=Math.max(G.tresk,2);if(b.ex){eksplozija(b.x,gy(b.f)-b.h/2,36,12)}else if(G.st=='igra'&&Math.random()<.65)baci(b.x)}
function rupa(b,lx,ly,r){lx|=0;ly|=0;for(let y=ly-r-1;y<=ly+r+1;y++)for(let x=lx-r-1;x<=lx+r+1;x++){if(x<0||y<0||x>=b.w||y>=b.h||!b.m[y*b.w+x])continue;const q=Math.hypot(x-lx,y-ly)+Math.random()*1.3;if(q<r){b.m[y*b.w+x]=0;b.g.clearRect(x,y,1,1)}else if(q<r+1.2){b.g.fillStyle='#2a1a26';b.g.fillRect(x,y,1,1)}}}
function pogodiGrad(b,x,y,d,r){const lx=x-(b.x-b.w/2),ly=y-(gy(b.f)-b.h);cest(x,y,4,['#e9d3a8','#8a6a4c','#ffffff'],45);rupa(b,cl(lx,0,b.w-1),cl(ly,0,b.h-1),r);b.hp-=d;b.bl=.05;if(b.hp<=0&&!b.pad)rusi(b)}
const zatv=()=>G.sef.dij.some(p=>p.k!='jezgra'&&p.hp>0),dioXY=p=>[G.sef.x+p.dx,G.sef.y-p.dy];
function pogodiDio(p,d,x,y){if(p.hp<=0)return;if(p.k=='jezgra'&&zatv()){cest(x,y,3,['#ffffff','#ffd95c'],60);zvuk('cin');return}p.hp-=d;p.bl=.06;cest(x,y,2,['#ffd95c','#ffffff'],50);if(p.hp<=0){const[a,b]=dioXY(p);buum(a,b,20);bodovi(1500,a,b-12);baci(a,Math.random()<.5?'bomba':undefined);if(G.sef.dij.every(q=>q.hp<=0))pobjeda();else if(!zatv())tekst('Jezgra je otvorena!',W/2,hy-26,'#ffe27a')}}
function eksplozija(x,y,r,d){buum(x,y,r);for(const e of G.nep){const[w,h,o]=okvir(e);if(Math.abs(e.x-x)<r+w*.6&&Math.abs(e.y-o-y)<r+h*.6)ozlijedi(e,d,1)}
 for(const b of G.gra)if(!b.pad&&Math.abs(b.x-x)<r+b.w*.4&&Math.abs(gy(b.f)-b.h/2-y)<r+b.h*.4)pogodiGrad(b,x,y,d*1.3,9);
 if(G.sef&&!G.sef.mrt)for(const p of G.sef.dij){const[a,b]=dioXY(p);if(Math.hypot(a-x,b-y)<r+p.w*.5)pogodiDio(p,d,a,b)}
 for(const m of G.met)if((m.k=='r'||m.k=='g'||m.k=='d')&&Math.hypot(m.x-x,m.y-y)<r)m.van=1}
/* što je pod nišanom, najbliže prvo */
function meta(x,y,pom){const L=[];
 for(const e of G.nep)if(e.st!='mrtav'&&!e.van){const[w,h,o]=okvir(e),a=Math.max(0,Math.abs(e.x-x)-w),b=Math.max(0,Math.abs(e.y-o-y)-h);if(a<=pom&&b<=pom)L.push({f:ZRAK.includes(e.t)?.5:e.f,q:a+b,e})}
 if(G.sef&&!G.sef.mrt)for(const p of G.sef.dij)if(p.hp>0){const[a,b]=dioXY(p),q=Math.max(0,Math.abs(a-x)-p.w/2)+Math.max(0,Math.abs(b-y)-p.h/2);if(q<=pom)L.push({f:G.sef.B.f,q,p})}
 for(const b of G.gra)if(!b.pad){const lx=Math.floor(x-(b.x-b.w/2)),ly=Math.floor(y-(gy(b.f)-b.h));if(lx>=0&&ly>=0&&lx<b.w&&ly<b.h&&b.m[ly*b.w+lx])L.push({f:b.f,q:0,b})}
 return L.sort((p,q)=>q.f-p.f||p.q-q.q)[0]}
function hitac(){const O=ORUZJE[G.or],x=G.cx+rnd(-O.s,O.s)*.5,y=G.cy+rnd(-O.s,O.s)*.5,pom=G.T.pom+(G.or=='sacmarica'?8:0);G.kick=.05;zvuk(O.z);G.hit=0;
 for(const m of G.met)if((m.k=='r'||m.k=='g'||m.k=='d')&&!m.van&&Math.hypot(m.x-x,m.y-y)<8+pom){m.hp-=O.d;if(m.hp<=0){m.van=1;buum(m.x,m.y,9);G.bod+=50}G.hit=.1;return}
 const t=meta(x,y,pom);if(!t){if(y>hy)cest(x,y,3,[KRAJ[G.a].put,KRAJ[G.a].tuft],35);return}
 if(t.e){ozlijedi(t.e,O.d);G.hit=.1;if(t.e.hp>0)zvuk('cin')}else if(t.p){pogodiDio(t.p,O.d,x,y);G.hit=.1}else pogodiGrad(t.b,x,y,O.d,O.d>1?5:2)}
function bomba(){if(!G||G.st!='igra'||G.bom<1||G.rol>0)return;G.bom--;G.met.push({k:'b',x0:G.px,y0:by-26,x1:G.cx,y1:G.cy,x:G.px,y:by-26,t:0,d:.55});zvuk('baci')}
function kotrljaj(d){if(!G||G.st!='igra'||G.rol>0||G.rcd>0)return;G.rol=.46;G.rdir=d||(G.px<30?1:G.px>W-30?-1:Math.sign(G.vx)||G.zadnji||1);zvuk('baci')}

/* ---------- protivnici ---------- */
function novi(t,x,lane,dir){const v=lane==null?(t=='motor'?2:t=='snajper'?0:t=='stit'?(Math.random()<.5?1:2):t=='padobranac'?(Math.random()<.5?1:2):t=='jurisnik'?2:t=='tenk'?(Math.random()<.5?1:2):t=='dzip'?2:Math.floor(rnd(0,2.6))):lane;dir=dir||(Math.random()<.5?1:-1);const s=t=='tenk'?[.7,.85,1][v]:t=='dzip'?1:t=='heli'||t=='avion'?.85:t=='motor'?1.1:S[v],V=VRSTE[t];
 const e={t,f:F[v],s,x:x??(dir>0?-28:W+28),dir,hp:V.hp*(VEL.includes(t)?1+G.d*.02:1),st:'trk',tm:rnd(.5,2.2),fr:0,bl:0,n:0,vis:rnd(.25,.6),v:V.v*(.8+s*.25)*(.9+G.i*.005),kick:0};e.y=t=='heli'?hy*e.vis+12:t=='avion'?rnd(18,hy*.5):gy(e.f);if(t=='avion')e.tm=rnd(.6,1.2);if(t=='padobranac'){e.x=rnd(30,W-30);e.y=-10;e.st='pada'}G.nep.push(e);return e}
const ULAZ=[['puska',0],['puska',0],['puska',0],['jurisnik',1],['bombas',3],['dzip',5],['padobranac',7],['jurisnik',9],['raketas',10],['heli',11],['snajper',13],['tenk',16],['motor',18],['stit',21],['dron',25],['bombas',28],['avion',30],['raketas',35],['stit',38],['snajper',41]];
function stvori(){const i=G.i,p=ULAZ.filter(u=>u[1]<=i).map(u=>u[0]);let t=p[Math.floor(Math.random()*p.length)];
 const vel=G.nep.filter(e=>VEL.includes(e.t)).length;if(VEL.includes(t)&&(G.sef||vel>=1+(i>30))||G.sef&&t=='raketas')t='puska';
 if(t=='snajper'&&G.nep.some(e=>e.t=='snajper'))t='jurisnik';
 if(t=='dron'){if(G.met.filter(m=>m.k=='d').length<2)metak('d',Math.random()<.5?-8:W+8,rnd(20,hy),30);return}
 const k=G.gra.filter(b=>!b.pad&&b.f<.3&&b.w>44&&!b.ex);if(k.length&&['puska','bombas'].includes(t)&&Math.random()<.4){const e=novi(t,k[Math.floor(Math.random()*k.length)].x,1);e.tm=rnd(.5,1.2)}else novi(t)}
function metak(k,x,y,sp=12){const T=G.T,x1=cl(G.px+rnd(-sp,sp),8,W-8),b={m:[1.25,0],s:[1.5,14],r:[2.6,13],g:[1.7,16],d:[5,13]}[k],zar=T.brz*(1+G.d*.012);G.met.push({k,x0:x,y0:y,x1,y1:k=='m'?by-14:by-4,x,y,t:0,d:b[0]/zar*(k=='m'?1-.18*(y-hy)/(by-hy):1),r:b[1],hp:k=='r'?2:k=='d'?3:1});if(k!='m')zvuk(k=='g'?'baci':'top')}
function neprijatelj(e,dt){
 e.bl-=dt;e.kick-=dt;const mir=G.T.mir;
 if(e.st=='mrtav'){e.tm-=dt;e.vy+=260*dt;e.dy=Math.min(0,(e.dy||0)+e.vy*dt);if(e.tm<=0)e.van=1;return}
 e.tm-=dt;const vani=e.x<12||e.x>W-12;
 if(e.t=='heli'){e.x+=e.dir*e.v*dt;e.y=hy*e.vis+8+Math.sin(G.t*2+e.f*9)*6;if(e.x<20)e.dir=1;if(e.x>W-20)e.dir=-1;if(e.tm<=0&&!vani){metak('m',e.x+e.dir*8,e.y+4,16);e.n++;e.tm=e.n%3?.18:1.9*mir}return}
 if(e.t=='avion'){e.x+=e.dir*e.v*dt;if(e.tm<=0&&!vani){metak('s',e.x,e.y+6,45);e.tm=.95*mir}if(e.x<-34&&e.dir<0||e.x>W+34&&e.dir>0)e.van=1;return}
 if(e.st=='pada'){const c=gy(e.f);e.y+=34*dt;e.x+=Math.sin(G.t*2+e.vis*20)*12*dt;if(e.y>=c){e.y=c;e.t='puska';e.st='trk';e.tm=.4}return}
 if(e.t=='snajper'&&e.st=='cilja'){if(e.tm>.4)e.lx=G.px;if(e.tm<=0){metak('m',e.x+e.dir*10*e.s,e.y-10*e.s,0);const m=G.met[G.met.length-1];m.x1=e.lx;m.d=.22;zvuk('top');e.st='trk';e.tm=rnd(1.5,2.6)*mir}return}
 if(e.t=='tenk'){if(e.st=='trk'){e.x+=e.dir*e.v*dt;if(e.tm<=0&&!vani){e.st='cilja';e.tm=.8}}else if(e.tm<=0){metak('s',e.x,e.y-20*e.s,8);e.kick=.15;e.st='trk';e.tm=2.4*mir}if(e.x<-30&&e.dir<0||e.x>W+30&&e.dir>0)e.dir*=-1;return}
 if(e.t=='dzip'||e.t=='motor'){e.x+=e.dir*e.v*dt;if(e.tm<=0&&!vani){metak('m',e.x,e.y-17,20);e.n++;e.tm=e.n%3?.16:1.3*mir}if(e.x<-34&&e.dir<0||e.x>W+34&&e.dir>0){if(++e.kr>1||!(e.kr=e.kr||1))e.van=1;else e.dir*=-1}return}
 if(e.st=='trk'){e.x+=e.dir*e.v*dt;e.fr+=dt*9;if(e.x<-32||e.x>W+32)e.van=1;if(e.tm<=0&&!vani){e.st='cilja';e.tm=(e.t=='snajper'?1.5:.55)*mir;e.dir=G.px>e.x?1:-1;e.n=e.t=='jurisnik'?3:1+(Math.random()<.4)}}
 else if(e.tm<=0){if(e.n-->0){const k=e.t=='bombas'?'g':e.t=='raketas'?'r':'m';metak(k,e.x+e.dir*8*e.s,e.y-(k=='g'?18:11)*e.s,e.t=='jurisnik'?16:9);if(k!='m')e.n=0;else zvuk('npuska');e.tm=.2;if(!e.n)e.tm=.45}else{e.st='trk';e.tm=rnd(1,2.4)*mir;if(Math.random()<.3)e.dir*=-1}}}
function sefKorak(dt){const s=G.sef;s.t+=dt;
 if(s.mrt){return}
 const br=s.B.brz*(1+(1-s.dij.filter(p=>p.hp>0).length/s.dij.length)*.8);s.x+=s.dir*br*dt;if(s.x<s.B.rub+(s.B.rub>90?12:0)){s.dir=1}if(s.x>W-s.B.rub-(s.B.rub>90?12:0))s.dir=-1;
 s.y=gy(s.B.f)+(s.B.zrak?Math.sin(s.t*1.3)*9:0);
 for(const p of s.dij){p.bl-=dt;p.kick-=dt;if(p.hp<=0)continue;p.cd-=dt;const[x,y]=dioXY(p);if(p.cd>0||x<4||x>W-4)continue;
  if(p.k=='jezgra'){if(zatv()){p.cd=1;continue}metak('m',x,y,34);p.n=(p.n||0)+1;p.cd=p.n%5?.16:1.5*G.T.mir;continue}
  p.kick=.14;if(p.k=='mg'){metak('m',x,y+3,22);zvuk('npuska');p.n=(p.n||0)+1;p.cd=p.n%4?.17:2.7*G.T.mir}else if(p.k=='top'){metak('s',x,y,14);p.cd=rnd(3.6,4.6)*G.T.mir}else{metak('r',x,y,26);p.cd=rnd(4,5.2)*G.T.mir}}}
function pobjeda(){if(G.st!='igra')return;G.st='slom';G.stt=0;G.met=[];G.puca=false;for(const e of G.nep)if(e.st!='mrtav'){const[, ,o]=okvir(e);if(VEL.includes(e.t)){buum(e.x,e.y-o,20);e.van=1}else{e.st='mrtav';e.tm=.8;e.vy=-90}}if(G.sef)G.sef.mrt=.001;zvuk('stani')}
function pogoden(){if(G.inv>0||G.rol>0||G.st!='igra')return;G.srca--;G.izg++;G.inv=1.6;G.niz=0;G.tresk=4;zvuk('bol');cest(G.px,by-16,14,['#ff7a55','#ffffff','#ffd95c'],90);if(typeof uiSrca=='function')uiSrca();if(G.srca<=0){G.st='poraz';G.stt=0;G.puca=false}}

/* ---------- jedan korak svijeta; u = {x:-1..1, cilj:x|null} ---------- */
function korak(dt,u){
 G.t+=dt;G.stt+=dt;G.tresk=Math.max(0,G.tresk-dt*12);G.kick-=dt;G.hit-=dt;G.nizT-=dt;G.inv-=dt;G.rcd-=dt;
 const igra=G.st=='igra';
 if(igra){
  let v=u.x||0;if(u.cilj!=null){const d=u.cilj-G.px;v=Math.abs(d)<2?0:cl(d/12,-1,1)}
  if(G.rol>0){G.rol-=dt;G.vx=G.rdir*175;if(G.rol<=0){G.rcd=.18;G.inv=Math.max(G.inv,.12)}}else{const z=v*98;G.vx+=(z-G.vx)*Math.min(1,dt*18)}
  if(Math.abs(G.vx)>5)G.zadnji=Math.sign(G.vx);
  G.px=cl(G.px+G.vx*dt,11,W-11);G.fr+=dt*Math.abs(G.vx)*.13;
  G.cd-=dt;if(G.orT>0){G.orT-=dt;if(G.orT<=0)G.or='puska'}
  if(G.puca&&G.cd<=0&&G.rol<=0){G.cd=ORUZJE[G.or].r;hitac()}
  if(G.st=='igra'){G.sp-=dt;const max=G.sef?2:Math.min(6,2+Math.floor(G.d*.22)+(G.t>15?1:0))-(G.zad=='zgrade'&&G.i>8?1:0);if(G.sp<=0){if(G.nep.filter(e=>e.st!='mrtav').length<max&&(G.zad!='ubi'||G.ubi+G.nep.length<G.cilj+3))stvori();G.sp=(G.sef?3.2:G.zad=='zgrade'?1.9:Math.max(.6,1.35-G.d*.035))*(.8+G.T.mir*.2)}
   if(!G.sef&&napredak()>=1)pobjeda()}}
 if(G.sef)sefKorak(dt);
 if(G.st=='igra')for(const e of G.nep)neprijatelj(e,dt);else for(const e of G.nep)if(e.st=='mrtav')neprijatelj(e,dt);
 for(const m of G.met){m.t+=dt/m.d;if(m.k=='d'&&m.t<.75)m.x1+=(G.px-m.x1)*Math.min(1,dt*2);const t=m.t;m.x=m.x0+(m.x1-m.x0)*t;m.y=m.y0+(m.y1-m.y0)*(m.k=='m'||m.k=='b'?t:t*t*.4+t*.6)-(m.k=='g'?Math.sin(t*Math.PI)*46:m.k=='b'?Math.sin(t*Math.PI)*34:0);
  if(m.k=='d')m.y-=Math.sin(t*Math.PI)*10+Math.sin(m.t*30)*2;
  if(m.k=='b'){if(t>=1){m.van=1;eksplozija(m.x1,m.y1,27,9)}continue}
  if(m.k=='m'){if(!m.zid&&t>.93){m.zid=1;const z=G.zid.find(z=>z.hp>0&&Math.abs(z.x+5-m.x)<6);if(z){z.hp--;m.van=1;cest(m.x,by-14,4,KRAJ[G.a].zid,40);continue}}if(t>=1){if(Math.abs(m.x-G.px)<6.5&&G.rol<=0)pogoden();if(t>1.12)m.van=1;else if(G.inv>1.5)m.van=1}}
  else if(t>=1){m.van=1;buum(m.x1,by-6,m.r*1.1);for(const z of G.zid)if(Math.abs(z.x+5-m.x1)<m.r)z.hp-=2;if(Math.abs(m.x1-G.px)<m.r+3)pogoden()}}
 for(const p of G.pic){p.t-=dt;if(p.y<by-1){p.vy+=190*dt;p.y=Math.min(by-1,p.y+p.vy*dt)}else if(Math.abs(p.x-G.px)<15&&igra){p.t=0;zvuk('uzmi');const n={bomba:'+2 bombe',srce:'+1 srce',strojnica:'Strojnica',sacmarica:'Sačmarica',zvijezda:'1000'}[p.k];tekst(n,p.x,by-40,'#ffe27a');if(p.k=='bomba')G.bom=Math.min(9,G.bom+2);else if(p.k=='srce')G.srca=Math.min(G.T.srca,G.srca+1);else if(p.k=='zvijezda')G.bod+=1000;else{G.or=p.k;G.orT=10}}}
 for(const b of G.gra){b.bl-=dt;if(b.pad&&b.pad<1){b.pad=Math.min(1,b.pad+dt*1.3);cest(b.x+rnd(-.5,.5)*b.w,gy(b.f)-2,2,['#c9b594','#8a7660','#efe2c6'],50,3)}}
 for(const c of G.ces){c.l-=dt;c.vy+=170*dt;c.x+=c.vx*dt;c.y+=c.vy*dt}for(const e of G.eks)e.t+=dt*2.4;for(const t of G.txt)t.t+=dt;
 if(G.st=='slom'){
  if(G.sef&&G.sef.mrt<1){G.sef.mrt=Math.min(1,G.sef.mrt+dt*.5);if(Math.random()<dt*14)buum(G.sef.x+rnd(-.9,.9)*G.sef.B.rub,G.sef.y-rnd(0,60),rnd(12,24))}
  const c=G.gra.find(b=>!b.pad);if(c&&G.stt>.3){G.stt=0;rusi(c);buum(c.x,gy(c.f)-c.h/2,24)}
  if(!c&&(!G.sef||G.sef.mrt>=1)&&G.stt>.7&&G.gra.every(b=>b.pad>=1)){G.st='mars';G.stt=0;zvuk('fanfare')}}
 if(G.st=='mars'){G.fr+=dt*(G.stt<1.3?5:9);if(G.stt>1.3){G.ulaz=Math.min(1,(G.stt-1.3)/2.4);G.px+=(W/2-G.px)*dt*1.6}}
 for(const k of['nep','met','eks','ces','txt','pic'])G[k]=G[k].filter(o=>!o.van&&!(k=='eks'&&o.t>=1)&&!(k=='ces'&&o.l<=0)&&!(k=='txt'&&o.t>1)&&!(k=='pic'&&o.t<=0))}

/* ---------- crtanje ---------- */
function crtaj(g){
 g.setTransform(1,0,0,1,0,0);if(efekti&&G.tresk>.3)g.translate(Math.round(rnd(-1,1)*Math.min(3,G.tresk)),Math.round(rnd(-1,1)*Math.min(3,G.tresk)));
 g.drawImage(poz,0,0);const t=G.t,L=[];
 for(const b of G.gra)L.push([b.f,()=>{const y=Math.round(gy(b.f)),x=Math.round(b.x-b.w/2);if(b.pad>=1){for(let i=0;i<b.w;i+=5)R(g,i%2?'#4a3636':'#6d5548',x+i,y-3-(i*7%5),6,5+(i*7%4));return}const d=Math.round(b.pad*b.h);if(!b.pad){g.globalAlpha=.25;R(g,'#120a1c',x-3,y-1,b.w+8,3);g.globalAlpha=1}g.drawImage(b.c,0,0,b.w,b.h-d,x+(b.bl>0?1:0)+(d?Math.round(rnd(-1,1)):0),y-b.h+d,b.w,b.h-d);if(b.cil&&!b.pad){const z=y-b.h-9+Math.sin(t*5)*2;poly(g,'#241a2a',[[b.x-8,z-4],[b.x+8,z-4],[b.x,z+7]]);poly(g,'#ff4a3a',[[b.x-6,z-3],[b.x+6,z-3],[b.x,z+5]]);R(g,'#241a2a',b.x-16,y+2,32,4);R(g,'#ffc145',b.x-15,y+3,30*b.hp/b.max,2)}}]);
 for(const e of G.nep)L.push([ZRAK.includes(e.t)?.5:e.f+.001,()=>{const b=e.bl>0;if(e.t=='heli')heli(g,e.x,e.y,e.s,e.dir,t,b);else if(e.t=='avion')avion(g,e.x,e.y,e.s,e.dir,t,b);else if(e.t=='motor')motor(g,e.x,e.y,e.s,e.dir,t,b);else if(e.st=='pada'){padobran(g,e.x,e.y,e.s,t);vojnik(g,'puska',e.x,e.y,e.s,'stoji',0,1,b)}else if(e.t=='tenk')tenk(g,e.x,e.y,e.s,e.dir,t,b,e.kick>0?2:0);else if(e.t=='dzip')dzip(g,e.x,e.y,e.s,e.dir,t,b);else{if(e.st!='mrtav'||e.tm>.25||(e.tm*20|0)%2){vojnik(g,UNI[e.t]?e.t:'puska',e.x,e.y+(e.dy||0),e.s,e.st,e.fr,e.dir,b&&e.t!='stit');if(e.t=='stit'&&e.st!='mrtav')stit(g,e.x,e.y,e.s,e.dir,e.st=='cilja',b)}if(e.st=='cilja'&&e.t!='bombas'&&e.n>0&&e.tm<.25)disc(g,'#ffe27a',e.x+e.dir*11*e.s,e.y-9*e.s,1.6*e.s)}}]);
 if(G.sef&&G.sef.mrt<1)L.push([G.sef.B.f,()=>{const s=G.sef,y=s.y+(s.mrt?s.mrt*(s.B.zrak?70:26):0);g.save();if(s.mrt){g.beginPath();g.rect(0,0,W,gy(s.B.f)+(s.B.zrak?60:4));g.clip();g.globalAlpha=s.mrt>.8?(1-s.mrt)*5:1}s.B.crtaj(g,Math.round(s.x),Math.round(y),t);for(const p of s.dij)dio(g,p,Math.round(s.x+p.dx),Math.round(y-p.dy),t,zatv());g.restore()}]);
 L.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 for(const e of G.nep)if(e.t=='snajper'&&e.st=='cilja'){const x0=e.x+e.dir*10*e.s,y0=e.y-10*e.s,lx=e.lx??G.px;for(let i=0;i<46;i++)if(e.tm<.4||(i+(t*20|0))%3)R(g,e.tm<.4?'#ffffff':'#ff4a3a',x0+(lx-x0)*i/46,y0+(by-14-y0)*i/46,1,1)}
 const Z=KRAJ[G.a].zid;if(G.st!='mars')for(const z of G.zid){const y=by-9;if(z.hp<=0){R(g,Z[1],z.x+1,y+6,8,3);R(g,Z[0],z.x+3,y+5,3,2);continue}const h=[0,6,8,11,13][z.hp];R(g,Z[1],z.x,y+9-h,10,h);R(g,Z[0],z.x,y+9-h,9,h-1);R(g,Z[2],z.x,y+9-h,9,2);R(g,Z[1],z.x,y+4,10,1);R(g,Z[1],z.x+4,y+9-h+2,1,Math.max(1,h-7));if(z.hp<3){R(g,'#2a1a26',z.x+5,y+9-h,2,3);R(g,'#2a1a26',z.x+3,y+4,3,1)}}
 for(const p of G.pic)if(p.t>2||(p.t*8|0)%2)predmet(g,p.k,p.x,p.y-(p.y>=by-1?Math.abs(Math.sin(t*4))*3:0));
 for(const m of G.met)if((m.k=='g'||m.k=='s'||m.k=='r'||m.k=='d'&&m.t>.6)&&m.t<1){const q=m.r*(1.5-m.t*.5);for(let a=0;a<14;a++){const an=a/14*6.28+t*2;R(g,(t*10|0)%2?'#ff4a3a':'#ffffff',m.x1+Math.cos(an)*q,by-1+Math.sin(an)*q*.32,2,1)}}
 const u=G.ulaz;if(G.st!='poraz')junak(g,G.px,by+(gy(.02)-by)*u,{s:1-u*.78,trk:G.st=='mars'?G.stt>1.3:Math.abs(G.vx)>12,fr:G.fr,rol:G.rol>0?1-G.rol/.46:0,dir:G.rdir,puca:G.puca&&G.kick>0,nagib:cl((G.cx-G.px)/90,-1,1),slavi:G.st=='slom'||G.st=='mars'&&G.stt<=1.3,blink:igraBlink()});
 else{const y=by;disc(g,'#23436e',G.px+2,y-4,5);R(g,'#33415e',G.px+5,y-6,12,5);R(g,'#2a1a20',G.px+16,y-7,4,6);disc(g,'#6d402b',G.px-8,y-5,5);R(g,'#d8432f',G.px-11,y-7,3,6)}
 for(const m of G.met){const x=m.x,y=m.y,z=m.t;if(m.k=='m'){const r=1.2+z*2;disc(g,'#7c1d2a',x,y,r+1);disc(g,'#ff5a3c',x,y,r);disc(g,'#fff1b0',x,y,r*.5)}
  else if(m.k=='d')dron(g,x,y,3+z*6,t+m.x0);
  else if(m.k=='s'){disc(g,'#241a2a',x,y,2+z*4);disc(g,'#8d8f9a',x-1,y-1,1+z*2)}
  else if(m.k=='r'){for(let i=1;i<4;i++)disc(g,['','#ffd95c','#ff8a3c','#b9a9a9'][i],x-(m.x1-m.x0)*.03*i,y-i*(3+z*2),2+z*2-i*.3);disc(g,'#241a2a',x,y,2.4+z*4);disc(g,'#e2563a',x,y,1.6+z*3);disc(g,'#ffffff',x,y,z*1.4)}
  else{const s=m.k=='b'?3.4-z*1.6:1.6+z*3;disc(g,'#1d2a1a',x,y,s+1);disc(g,'#5f7f45',x,y,s);R(g,'#c3dc94',x-s*.5,y-s*.5,1,1)}}
 for(const e of G.eks){const q=e.t,r=e.r*Math.min(1,.35+q*1.4);if(q<.7){for(const[c,k]of q<.16?[['#ffffff',1]]:[['#5a3038',1.1],['#e2563a',1],['#ffa53c',.74],['#fff1b0',.45*(1-q)]])for(let i=0;i<5;i++){const a=i*1.257+e.x;disc(g,c,e.x+Math.cos(a)*r*.42*(1+q*.4),e.y+Math.sin(a)*r*.42-q*7,r*.55*k*(1.05-q*.55))}}else for(let i=0;i<5;i++){const a=i*1.257+e.x;disc(g,i%2?'#6d5a60':'#8f7c80',e.x+Math.cos(a)*r*.7,e.y+Math.sin(a)*r*.5-q*12,r*.4*(1-q)*2.4)}}
 for(const c of G.ces)R(g,c.c,c.x,c.y,c.s,c.s);
 g.textAlign='center';g.font='14px "Jersey 20",monospace';for(const q of G.txt){const y=Math.round(q.y-q.t*14);g.fillStyle='#241a2a';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])g.fillText(q.s,Math.round(q.x)+a,y+b);g.fillStyle=q.c;g.fillText(q.s,Math.round(q.x),y)}
 if(G.st=='igra'&&!G.demo){const x=Math.round(G.cx),y=Math.round(G.cy),c=G.hit>0?'#ff4a3a':'#ffffff',o=G.or=='sacmarica'?10:7,z=G.puca?1:0;for(const[k,e]of[['#241a2a',1],[c,0]]){R(g,k,x-o-z-e,y-e,5+e*2,1+e*2);R(g,k,x+o+z-4-e,y-e,5+e*2,1+e*2);R(g,k,x-e,y-o-z-e,1+e*2,5+e*2);R(g,k,x-e,y+o+z-4-e,1+e*2,5+e*2)}R(g,c,x,y,1,1);
  for(let i=0;i<20;i++){const a=i/20*6.28;R(g,i%2?'#241a2a':c,x+Math.cos(a)*o*.8,y+Math.sin(a)*o*.8,1,1)}}}
const igraBlink=()=>G.inv>0&&G.inv<1.6&&G.izg>0&&G.st=='igra'&&(G.inv*14|0)%2==0;
