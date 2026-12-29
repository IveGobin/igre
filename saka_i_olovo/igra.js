'use strict';
/* Šaka i olovo: pravila. x je uz ulicu, y dubina ulice (0 uza zid, DUB kod gledatelja), z visina.
   korak(G,u) pomiče svijet za DT; sve što se vidi ili čuje javlja se kroz G.ev. */
const DT=1/60,DUB=78,TAU=Math.PI*2;
const slucaj=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(v,a,b)=>v<a?a:v>b?b:v,zn=v=>v<0?-1:1;
/* niz udaraca: T trajanje, a trenutak pogotka, d šteta, r doseg */
const NIZ=[{T:.2,a:.06,d:6,r:38},{T:.2,a:.06,d:6,r:38},{T:.27,a:.09,d:9,r:42},{T:.44,a:.14,d:17,r:46,pad:1}];

/* dm: širina uz desni rub na koju se ne ulazi, da gumbi na mobitelu ne prekriju borbu */
function novaIgra(i,tez,jun,VW,seme,dm=0){
 const L=RAZINE[i],T=TEZINE[tez],J=JUNACI[jun];
 const G={i,L,T,J,jun,VW,dm,r:slucaj(seme||1),t:0,E:[],B:[],O:[],D:[],M:[],V:[],Z:[],H:[],ev:[],cam:0,val:0,grupa:null,brava:false,pau:.6,bod:0,kom:0,komT:0,maxKom:0,ziv:T.ziv,izg:0,over:null,krT:0,orI:0,bijes:30,id:1,meta:null,metaT:0,kapT:0,jac:1+L.g*.09,nok:0};
 G.d=L.voz?VW:Math.max(VW+40,L.val[L.val.length-1][0]+VW*.62);
 G.p={ja:1,x:L.voz?VW*.3:-20,y:42,z:0,vx:0,vy:0,vz:0,dir:1,st:'stoj',s:0,hp:J.hp,mhp:J.hp,k:0,kt:0,pog:false,bu:0,bs:0,inv:1,blj:0,puc:0,pk:0,odm:0,or:'P',nab:30,cijev:0,trk:0,hv:0,drzi:null,kol:0,ulaz:L.voz?0:1.1,V:{h:70,w:9}};
 // sanduci i bačve među valovima, uvijek isti za istu razinu
 const r=slucaj(900+i*31),red='ohbcohmbho';let n=i*3;
 if(!L.voz)L.val.forEach(([x],j)=>{for(let q=0;q<2;q++){const k=red[n++%red.length];G.O.push({x:x+110+q*85+r()*40,y:8+r()*(DUB-20),z:0,t:k=='b'?'bacva':r()<.5?'sanduk':'kanta',hp:k=='b'?8:12,dr:k,tr:0})}});
 for(const[t,x,y]of L.haz||[])G.H.push({t,x,y,f:r()*2,s:0,on:0,ax:null});
 return G}

const ev=(G,e,x,y,z,o)=>G.ev.push({e,x,y,z:z||0,...o});
const ziviN=G=>G.E.filter(e=>e.hp>0&&!e.V.ne);
function stvori(G,k,strana,odozgo){
 const V=VRSTE[k],hp=Math.round(V.hp*G.T.hp*(V.boss?1:G.jac)),r=G.r;
 const e={k,V,id:G.id++,x:strana>0?G.cam+G.VW+24+r()*30:G.cam-24-r()*30,y:8+r()*(DUB-16),z:0,vx:0,vy:0,vz:0,dir:-strana,st:'ide',s:0,hp,mhp:hp,cek:.5+r()*V.cek*G.T.cek||1,strana,napada:false,nt:0,blj:0,stit:V.stit||0,unutra:false,T:0,bs:0,ud:0,w:V.w||11,h:V.h||68,dy:V.dy||12,n:0};
 if(V.zrak)e.z=k=='c'?74:120;
 if(odozgo||k=='t'){e.x=G.cam+50+r()*(G.VW-G.dm-100);e.z=210;e.st='pada';e.unutra=true}
 if(V.boss)bossUlaz(G,e);
 G.E.push(e);return e}

/* ---------- štete ---------- */
function dijelovi(e){return e.k=='K'&&e.zap?[e,{x:e.kx,y:e.ky,z:0,w:22,h:44,dy:18}]:[e]}
function dira(e,x,y,z0,z1,rx,ry){for(const d of dijelovi(e))if(Math.abs(d.x-x)<d.w+rx&&Math.abs(d.y-y)<d.dy+ry&&z1>d.z-4&&z0<d.z+d.h)return true;return false}
function kombo(G){G.kom++;G.komT=2.4;if(G.kom>G.maxKom)G.maxKom=G.kom}
function ozlijedi(G,e,d,o){
 const V=e.V;if(e.hp<=0||e.nev>0)return false;
 const x=o.x??e.x,z=o.z??e.z+44;
 if(e.stit>0&&o.src!='eks'&&o.dir==-e.dir&&e.st!='bol'){
  if(o.src=='metak'){ev(G,'tink',x,e.y,z);return true}
  e.stit-=d*(o.pad?2:1);kombo(G);if(e.stit<=0){ev(G,'stit',e.x,e.y,44,{dir:o.dir});stanje(e,'bol');e.T=.8}else{ev(G,'tink',x,e.y,z,{jako:1});e.vx=o.dir*50}return true}
 e.hp-=d;if(!V.boss)e.blj=.1;else if(!(e.blc>G.t)){e.blj=.05;e.blc=G.t+.4}G.meta=e;G.metaT=2.5;
 if(!V.ne)kombo(G);G.bijes=Math.min(100,G.bijes+d*(o.src=='metak'?.14:.3));
 ev(G,'pog',x,e.y,z,{src:o.src,jako:!!o.pad,rob:V.rob,dir:o.dir});
 if(o.src=='saka'&&G.p.or=='P')G.p.nab=Math.min(30,G.p.nab+2);else if(o.src=='saka')G.p.nab=Math.min(ORUZJA[G.p.or].n0,G.p.nab+(G.p.or=='R'||G.p.or=='S'||G.p.or=='L'?.4:1.5));
 if(e.hp<=0){umri(G,e,o);return true}
 if(V.boss){e.osj=(e.osj||0)+(o.src=='saka'?d:0);if(e.osj>95&&V.vel&&e.k!='Z'&&e.z<=0){e.osj=0;stanje(e,'bol');e.T=.7}return true}
 if(e.st=='pada'||V.zrak||V.br==0)return true;
 if(o.pad&&V.tez<2){obori(e,o.dir,o.kb||1);return true}
 if(o.src!='metak'&&(V.tez<2||o.pad)||V.tez==0&&o.src=='metak'&&(e.st=='ide'||e.st=='bol')){if(e.st!='drzan'){stanje(e,'bol');e.T=o.src=='metak'?.14:.36;e.napada=false;e.vx=o.dir*(o.src=='metak'?14:34)}}
 return true}
const stanje=(e,s)=>{e.st=s;e.s=0};
function obori(e,dir,kb){stanje(e,'pad');e.vx=dir*150*kb;e.vz=150;e.z=Math.max(e.z,1);e.dir=-dir;e.napada=false}
function umri(G,e,o){
 const V=e.V;e.hp=0;G.bod+=Math.round(V.b*(1+Math.min(G.kom,40)*.05));G.nok++;e.napada=false;if(G.p.drzi==e)pustiDrzanje(G);
 if(e.k=='c'){ispusti(G,e.x,e.y,'o',e.z);ev(G,'buum',e.x,e.y,e.z,{r:16});e.gotov=true;return}
 if(V.boss){stanje(e,'rusi');e.vx=0;ev(G,'sef',e.x,e.y,40);if(e.k=='Z'||ziviN(G).some(q=>q.V.boss))return;for(const q of ziviN(G))if(q!=e){q.hp=0;q.V.rob?(q.gotov=true,ev(G,'buum',q.x,q.y,q.z+20,{r:20})):obori(q,zn(q.x-e.x),1)}G.B=G.B.filter(b=>b.ja);G.M=[];G.Z=[];G.V=[];return}
 if(V.rob){e.gotov=true;ev(G,'buum',e.x,e.y,e.z+e.h*.5,{r:V.zrak?16:26});return}
 obori(e,o.dir||-e.dir,o.pad?1.3:1)}
function ispusti(G,x,y,k,z){
 if(k=='o'){const s=G.L.or;k=s[G.orI++%s.length]}
 G.D.push({x:cl(x,G.cam+20,G.cam+G.VW-G.dm-20),y:cl(y,6,DUB-4),z:z||16,vz:110,k,t:0})}
function eks(G,x,y,r,d,o={}){
 ev(G,'buum',x,y,o.z||8,{r});
 for(const e of G.E)if(o.zlo?0:dira(e,x,y,0,60,r,r*.6))ozlijedi(G,e,d,{src:'eks',pad:1,dir:zn(e.x-x),kb:1.1});
 for(const b of G.O)if(b.hp>0&&Math.hypot(b.x-x,(b.y-y)*1.6)<r+8)razbij(G,b,30);
 if(!o.ja&&Math.hypot(G.p.x-x,(G.p.y-y)*1.5)<r+4&&G.p.z<34)uda(G,o.dp||14,{dir:zn(G.p.x-x),pad:1})}
function razbij(G,b,d){if(b.hp<=0)return;b.hp-=d;b.tr=.2;if(b.hp>0){ev(G,'tup',b.x,b.y,16);return}
 if(b.t=='bacva'){b.zapali=.12;return}ev(G,'lom',b.x,b.y,16,{t:b.t});ispusti(G,b.x,b.y,b.dr)}
/* udarac u junaka */
function uda(G,d,o){const p=G.p;if(p.inv>0||p.hp<=0||G.over||['bijes','pad','lezi','ustaje','baca'].includes(p.st))return false;
 pustiDrzanje(G);d*=G.T.d;p.hp-=d;p.blj=.12;G.kom=0;ev(G,'au',p.x,p.y,p.z+44,{pad:!!o.pad,dir:o.dir});
 if(p.hp<=0){p.hp=0;stanje(p,'pad');p.vx=o.dir*130;p.vz=170;p.z=Math.max(p.z,1);p.dir=-o.dir;ev(G,'mrtav',p.x,p.y,30);return true}
 if(o.pad||p.z>0){stanje(p,'pad');p.vx=o.dir*140;p.vz=150;p.z=Math.max(p.z,1);p.dir=-o.dir}else{stanje(p,'bol');p.vx=o.dir*50;p.inv=.35}return true}

/* ---------- junak ---------- */
function pustiDrzanje(G){const p=G.p,e=p.drzi;if(!e)return;p.drzi=null;p.hv=.7;if(e.hp>0&&e.st=='drzan'){stanje(e,'bol');e.T=.3}if(p.st=='drzi'||p.st=='koljeno')stanje(p,'stoj')}
function cilj(G,p,dal){let n=null,nd=dal;for(const e of G.E){if(e.hp<=0||e.st=='drzan')continue;const dx=(e.x-p.x)*p.dir-e.w*.6,zr=e.z>24;if(dx<2||Math.abs(e.y-p.y)>(zr?70:30+e.dy))continue;const q=dx+(e.V.ne?150:0)+Math.abs(e.y-p.y);if(q<nd){nd=q;n=e}}return n}
function pucaj(G){
 const p=G.p,O=ORUZJA[p.or];if(p.pk>0)return;if(p.nab<1){if(p.or!='P'){p.or='P';p.nab=30;ev(G,'prazno',p.x,p.y,60);p.pk=.2}else if(p.odm<=0){ev(G,'skljoc',p.x,p.y,44);p.pk=.3}return}
 p.nab--;p.pk=O.r;p.puc=.28;p.odm=.7;
 const m=cilj(G,p,G.VW),x=p.x+p.dir*(p.or=='O'?24:30),z=p.z+45,T=m?Math.max(.08,Math.abs(m.x-x)/O.v):1,vy=m&&Math.abs(m.y-p.y)>m.dy*.6?cl((m.y-p.y)/T,-130,130):0,vz=m&&(m.z>24||p.z>18||m.h<40)?cl((m.z+m.h*.5-z)/T,-330,330):0;
 const b=(dy,o)=>G.B.push({ja:1,k:p.or,x,y:p.y,z,vx:p.dir*O.v,vy:vy+dy,vz,d:O.d*G.J.puc,t:0,T:1.6,...o});
 if(p.or=='S')for(let i=-2;i<=2;i++)b(i*42,{T:.5});else if(p.or=='O')b((G.r()-.5)*40,{T:.42,kroz:[],vx:p.dir*O.v*(.85+G.r()*.3)+p.vx,d:O.d*G.J.puc});else if(p.or=='L')b(0,{kroz:[]});else if(p.or=='B')b((G.r()-.5)*14,{});else b(0,{});
 ev(G,'puc',x,p.y,z,{k:p.or,dir:p.dir})}
function zamah(G,r,d,o){// svi pred junakom dobiju udarac
 const p=G.p,x=p.x+p.dir*r*.55;let n=0;for(const e of G.E)if(e.hp>0&&(e.x-p.x)*p.dir>-10-e.w&&dira(e,x,p.y,p.z+(o.z0??10),p.z+62,r*.5,o.ry||9)&&ozlijedi(G,e,d,{src:'saka',dir:p.dir,x:cl(p.x+p.dir*r*.9,e.x-e.w,e.x+e.w),z:p.z+(o.z||46),...o}))n++;
 for(const b of G.O)if(b.hp>0&&(b.x-p.x)*p.dir>-10&&Math.abs(b.x-x)<r*.5+12&&Math.abs(b.y-p.y)<17&&p.z<30){razbij(G,b,d*1.2);n++}return n}
function junak(G,u){
 const p=G.p,J=G.J;p.s+=DT;for(const k of['inv','blj','puc','pk','odm','hv','kt'])p[k]=Math.max(0,p[k]-DT);
 p.bu=u.eU?.22:Math.max(0,p.bu-DT);p.bs=u.eS?.16:Math.max(0,p.bs-DT);const eB=u.eB;u.eU=u.eS=u.eB=false;
 if(p.or=='P'&&p.odm<=0&&p.nab<30)p.nab=Math.min(30,p.nab+DT*9);
 if(p.ulaz>0){p.ulaz-=DT;p.st='hod';p.x+=J.br*DT;p.dir=1;if(p.ulaz<=0)p.st='stoj';return}
 const S=p.st,slob=S=='stoj'||S=='hod'||S=='trk',udar=p.bu>0||u.udar;
 if(eB&&G.bijes>=100&&p.hp>0&&!['pad','lezi','bijes','mrtav'].includes(S)){pustiDrzanje(G);G.bijes=0;stanje(p,'bijes');p.inv=1.3;p.z=0;p.n=0;ev(G,'bijes',p.x,p.y,40);return}
 const mag=Math.min(1,Math.hypot(u.x,u.y));
 if(slob){
  if(Math.abs(u.x)>.3)p.dir=zn(u.x);
  const blizu=G.E.some(e=>e.hp>0&&!e.V.ne&&Math.abs(e.x-p.x)<110);
  if(Math.abs(u.x)>.8&&(!blizu||p.trk>.45)&&!u.pucaj)p.trk+=DT;else p.trk=0;
  const v=J.br*(p.trk>.45?1.7:1);p.vx=mag>.2?u.x*v:0;p.vy=mag>.2?u.y*J.br*.68:0;p.st=mag>.2?(p.trk>.45?'trk':'hod'):'stoj';
  if(p.bs>0){p.bs=0;p.sv=p.vx;stanje(p,'skok');p.vz=262*Math.sqrt(J.skok);p.z=1;ev(G,'skok',p.x,p.y)}
  else if(udar){p.bu=0;if(p.st=='trk'){stanje(p,'juris');p.vx=p.dir*225;p.pog=false}else napadni(G)}
  else if(u.pucaj)pucaj(G);
  if((p.st=='hod'||p.st=='trk')&&p.hv<=0&&Math.abs(u.x)>.35)for(const e of G.E){if(e.hp>0&&!e.V.zrak&&!e.V.boss&&e.V.br&&e.z<=0&&(e.V.tez==0||J.jak&&!e.V.rob)&&!(e.stit>0&&e.dir==-p.dir)&&(e.st=='ide'||e.st=='bol')&&(e.x-p.x)*p.dir>0&&Math.abs(e.x-p.x)<21&&Math.abs(e.y-p.y)<9){p.drzi=e;stanje(p,'drzi');stanje(e,'drzan');e.napada=false;p.kol=0;p.vx=p.vy=0;ev(G,'hvat',e.x,e.y,44);break}}
 }else if(S=='udar'){p.vx=p.s<.08?p.dir*36:0;p.vy=0;const N=NIZ[p.k];
  if(!p.pog&&p.s>=N.a){p.pog=true;const c=p.cijev>0,n=zamah(G,(N.r+(c?16:0)),N.d*J.sn*(c?1.5:1),{pad:N.pad,z:p.k==3?58:46});if(n){p.uspio=true;if(c&&--p.cijev<=0)ev(G,'cijev',p.x,p.y,40)}else ev(G,'mah',p.x,p.y,44)}
  if(p.s>=N.T){p.kt=.38;if(p.uspio)p.k=(p.k+1)%4;else p.k=p.k==1?0:1;if(p.k==0)p.kt=0;p.st='stoj';if(udar){p.bu=0;if(Math.abs(u.x)>.4)p.dir=zn(u.x);napadni(G)}}
 }else if(S=='juris'){p.vy=0;p.vx=p.dir*225*(1-p.s*1.3);if(zamah(G,34,p.pog?0:14*J.sn,{pad:1,ry:11})&&!p.pog)p.pog=true;if(p.s>.4||p.pog&&p.s>.25)stanje(p,'stoj'),p.trk=0;
 }else if(S=='skok'||S=='let'){p.vx=S=='let'?p.dir*Math.max(130,Math.abs(p.sv)):p.sv+=((u.x*J.br*1.15)-p.sv)*DT*5;p.vy=u.y*J.br*.45;p.vz-=640*DT;p.z+=p.vz*DT;
  if(S=='skok'){if(Math.abs(u.x)>.3)p.dir=zn(u.x);if(p.bu>0){p.bu=0;p.st='let';p.pg=[];ev(G,'mah',p.x,p.y,p.z+30)}else if(u.pucaj)pucaj(G)}
  else for(const e of G.E)if(e.hp>0&&!p.pg.includes(e.id)&&dira(e,p.x+p.dir*18,p.y,p.z,p.z+46,14,11)){p.pg.push(e.id);ozlijedi(G,e,14*J.sn,{src:'saka',pad:1,dir:p.dir,z:p.z+26,x:p.x+p.dir*26})}
  if(p.z<=0){p.z=0;p.vz=0;stanje(p,'stoj');ev(G,'dolje',p.x,p.y)}
 }else if(S=='drzi'){const e=p.drzi;p.vx=p.vy=0;if(!e||e.hp<=0||e.st!='drzan')pustiDrzanje(G);else{e.x=p.x+p.dir*19;e.y=p.y-.5;e.dir=-p.dir;
   const nat=u.x*p.dir<-.45;if((p.bu>0||u.udar)&&nat||p.bs>0){if(nat)p.dir*=-1;baci(G,e)}else if(udar&&p.s>.16){p.bu=0;stanje(p,'koljeno');p.pog=false}else if(p.s>2)pustiDrzanje(G)}
 }else if(S=='koljeno'){const e=p.drzi;if(!e||e.st!='drzan')pustiDrzanje(G);else{e.x=p.x+p.dir*17;if(!p.pog&&p.s>.09){p.pog=true;p.kol++;if(p.kol>=3){p.drzi=null;p.hv=.5;e.st='bol';ozlijedi(G,e,13*J.sn,{src:'saka',pad:1,dir:p.dir,z:36})}else{ozlijedi(G,e,9*J.sn,{src:'saka',dir:p.dir,z:36});if(e.hp>0){e.st='drzan'}}}}if(p.s>.24)stanje(p,p.drzi?'drzi':'stoj')
 }else if(S=='baca'){p.vx=p.vy=0;if(p.s>.34)stanje(p,'stoj')
 }else if(S=='bol'){p.vx*=.9;p.vy=0;if(p.s>.26)stanje(p,'stoj')
 }else if(S=='pad'){p.vy=0;p.vz-=560*DT;p.z+=p.vz*DT;if(p.z<=0){p.z=0;ev(G,'tres',p.x,p.y);if(p.vz<-130){p.vz=70;p.z=.5;p.vx*=.5}else{stanje(p,'lezi');p.vx=0}}
 }else if(S=='lezi'){p.vx=p.vy=0;if(p.hp>0?p.s>.4||(p.bu>0&&p.s>.15):p.s>1){if(p.hp>0){stanje(p,'ustaje');p.inv=1.3}else{G.ziv--;G.izg++;if(G.ziv<1){G.over='mrtav';return}p.hp=p.mhp;stanje(p,'ustaje');p.inv=3;G.bijes=Math.max(G.bijes,60);for(const e of ziviN(G))if(!e.V.boss&&!e.V.zrak&&e.V.tez<2&&Math.abs(e.x-p.x)<130)obori(e,zn(e.x-p.x),.9);G.B=G.B.filter(b=>b.ja);ev(G,'zivot',p.x,p.y,30)}}
 }else if(S=='ustaje'){p.vx=p.vy=0;if(p.s>.3)stanje(p,'stoj')
 }else if(S=='bijes'){p.vx=u.x*70;p.vy=u.y*45;const q=Math.floor(p.s/.16);if(q>p.n&&q<=5){p.n=q;for(const e of G.E)if(dira(e,p.x,p.y,0,100,q<5?48:78,q<5?22:34))ozlijedi(G,e,(q<5?9:30)*J.sn,{src:'eks',dir:zn(e.x-p.x),pad:q==5,kb:1.5});for(const b of G.O)if(b.hp>0&&Math.abs(b.x-p.x)<60&&Math.abs(b.y-p.y)<34)razbij(G,b,20);ev(G,q<5?'vrti':'val',p.x,p.y,40)}if(p.s>.95){stanje(p,'stoj');p.inv=.5}}
 p.x+=p.vx*DT;p.y=cl(p.y+p.vy*DT,2,DUB);
 const lij=G.cam+14,des=G.brava||G.L.voz?G.cam+G.VW-G.dm-14:Math.min(G.d-10,G.cam+G.VW-G.dm-14);p.x=cl(p.x,lij,des);
 if(p.z<10)for(const b of G.O)if(b.hp>0&&Math.abs(b.x-p.x)<17&&Math.abs(b.y-p.y)<7){const dx=p.x-b.x;const s=b.y<9?1:b.y>DUB-9?-1:p.y>=b.y?1:-1;p.y=cl(p.y+s*95*DT,2,DUB);if(Math.abs(p.y-b.y)<5)p.x=cl(p.x,...(dx<0?[-1e9,b.x-13]:[b.x+13,1e9]))}
 for(const d of G.D)if(!d.uz&&d.z<20&&d.t>.25&&Math.abs(d.x-p.x)<20&&Math.abs(d.y-p.y)<13&&p.z<30&&p.hp>0){d.uz=true;
  if(d.k=='h'){p.hp=Math.min(p.mhp,p.hp+p.mhp*.4);ev(G,'jelo',p.x,p.y,70)}else if(d.k=='m'){G.bod+=1000;ev(G,'novac',p.x,p.y,70)}else if(d.k=='c'){p.cijev=14;ev(G,'uzmi',p.x,p.y,70,{t:'Željezna cijev'})}else{p.or=d.k;p.nab=ORUZJA[d.k].n0;ev(G,'uzmi',p.x,p.y,70,{t:ORUZJA[d.k].n})}}}
function napadni(G){const p=G.p;if(p.kt<=0)p.k=0;let n=null,nd=50;for(const e of G.E){const dx=(e.x-p.x)*p.dir;if(e.hp>0&&!e.V.zrak&&dx>0&&dx<nd+e.w&&Math.abs(e.y-p.y)<20+e.dy){nd=dx;n=e}}
 if(n&&Math.abs(n.y-p.y)>5)p.y+=cl(n.y-p.y,-5,5);p.st='udar';p.s=0;p.pog=false;p.uspio=false;p.vx=0;p.trk=0}
function baci(G,e){const p=G.p;p.bu=p.bs=0;p.drzi=null;p.hv=.4;stanje(p,'baca');stanje(e,'bacen');e.dir=-p.dir;e.x=p.x+p.dir*8;e.z=44;e.vx=p.dir*270;e.vz=95;e.pg=[];ev(G,'baci',p.x,p.y,50)}

/* ---------- protivnici ---------- */
const tokeni=G=>G.E.filter(e=>e.hp>0&&e.napada&&e.V.ai=='blizu').length;
const metak=(G,x,y,z,vx,vy,d,o)=>G.B.push({x,y,z,vx,vy,vz:0,d,t:0,T:3.2,k:'z',...o});
const oznaka=(G,x,y,r,T,d,o)=>G.M.push({x,y:cl(y,4,DUB-2),r,t:0,T,d,k:'bomba',...o});
function uKadru(G,e,m=16){return e.x>G.cam+m&&e.x<G.cam+G.VW-G.dm-m}
function neprijatelj(G,e){
 const p=G.p,V=e.V,D=V.d;e.s+=DT;e.blj=Math.max(0,e.blj-DT);if(e.nev>0)e.nev-=DT;e.cek-=DT;const dx=p.x-e.x,dy=p.y-e.y,ad=Math.abs(dx),ay=Math.abs(dy);
 if(V.boss&&e.st!='bol')return boss(G,e,dx,dy);
 switch(e.st){
 case'pada':e.vz-=600*DT;e.z+=e.vz*DT;if(e.z<=0){e.z=0;e.vz=0;stanje(e,'ide');ev(G,'dolje',e.x,e.y)}return;
 case'bol':e.x+=e.vx*DT;e.vx*=.9;if(e.s>e.T){stanje(e,'ide');e.cek=Math.max(e.cek,.25)}return;
 case'drzan':if(p.drzi!=e){stanje(e,'bol');e.T=.2}return;
 case'pad':case'bacen':e.vz-=(e.st=='pad'?560:330)*DT;e.z+=e.vz*DT;e.x+=e.vx*DT;
  if(e.st=='bacen')for(const q of G.E)if(q!=e&&q.hp>0&&!e.pg.includes(q.id)&&dira(q,e.x,e.y,e.z-10,e.z+40,16,10)){e.pg.push(q.id);ozlijedi(G,q,20*G.J.sn,{src:'eks',pad:1,dir:zn(e.vx)})}
  if(!G.L.voz||e.hp>0){const a=G.cam+12,b=G.cam+G.VW-G.dm-12;if(e.unutra&&(e.x<a||e.x>b)){e.x=cl(e.x,a,b);e.vx*=-.4}}
  if(e.z<=0){e.z=0;ev(G,'tres',e.x,e.y);if(e.st=='bacen'){const h=e.hp;e.st='pad';if(h>0){e.hp-=18*G.J.sn;e.blj=.1;if(e.hp<=0){e.hp=0;umri(G,e,{dir:zn(e.vx)})}}e.vz=90;e.z=.5;e.vx*=.4}else if(e.vz<-120){e.vz=60;e.z=.5;e.vx*=.45}else{stanje(e,'lezi');e.vx=0}}return;
 case'lezi':if(e.hp<=0){if(e.s>.9)e.gotov=true}else if(e.s>.55){stanje(e,'ustaje');e.nev=.3}return;
 case'ustaje':if(e.s>.35){stanje(e,'ide');e.cek=Math.max(e.cek,.4)}return;
 case'cilja':if(V.nap!='juris'&&V.nap!='zraka'||e.s<e.T*.6)e.dir=zn(dx);if(e.s>=e.T){stanje(e,'udar');e.ud=0;udarac(G,e,dx,dy)}return;
 case'udar':return traje(G,e,dx,dy)}
 // hod
 let vx=0,vy=0;const br=V.br*G.T.brz;
 if(V.ai=='posiljka'){e.x+=-e.strana*br*DT;e.dir=-e.strana;e.z=74+Math.sin(e.s*4)*10;if(e.s>9||e.s>2&&!uKadru(G,e,-30))e.gotov=true;return}
 e.dir=zn(dx);
 if(V.ai=='blizu'){
  if(e.napada){e.nt+=DT;const c=p.x-zn(dx)*V.doseg*.72;vx=Math.abs(c-e.x)>4?zn(c-e.x):0;vy=cl(dy/8,-1,1);if(ad<V.doseg&&ay<8&&uKadru(G,e)&&p.st!='lezi'){stanje(e,'cilja');e.T=V.naj/G.T.brz;ev(G,'najava',e.x,e.y,e.h+8);return}if(e.nt>3.5){e.napada=false;e.cek=.6}}
  else{let tx=p.x+e.strana*(78+e.id%4*20);if(tx<G.cam+26||tx>G.cam+G.VW-G.dm-26){if(e.unutra)e.strana*=-1;tx=cl(tx,G.cam+26,G.cam+G.VW-G.dm-26)}const ty=cl(p.y+Math.sin(G.t*.8+e.id*2.1)*34,4,DUB-4);vx=Math.abs(tx-e.x)>7?zn(tx-e.x)*.8:0;vy=cl((ty-e.y)/12,-.8,.8);if(e.id%5==0&&e.s%6<DT)e.strana*=-1;
   if(e.cek<=0&&p.hp>0&&p.inv<=.3&&tokeni(G)<G.T.tok&&e.unutra){e.napada=true;e.nt=0}}
 }else if(V.ai=='daleko'){const st=dx>0?-1:1,z=150+e.id%3*28;let tx=p.x+st*z;if(tx<G.cam+24||tx>G.cam+G.VW-G.dm-24)tx=cl(tx,G.cam+24,G.cam+G.VW-G.dm-24);vx=Math.abs(tx-e.x)>10?zn(tx-e.x):0;vy=V.nap=='metak'?cl(dy/10,-1,1):cl((cl(p.y+Math.sin(e.id)*25,4,DUB-4)-e.y)/10,-1,1);
   if(e.cek<=0&&uKadru(G,e)&&p.hp>0&&(V.nap!='metak'||ay<8)&&ad>50){stanje(e,'cilja');e.T=V.naj/G.T.brz;ev(G,'najava',e.x,e.y,e.h+8);return}
   if(ad<44&&e.cek<=.8&&ay<10){e.sak=true;stanje(e,'cilja');e.T=.45;return}
 }else if(V.ai=='zrak'){const tx=p.x+Math.sin(G.t*.9+e.id*2)*70,ty=cl(p.y+Math.cos(G.t*.7+e.id)*20,4,DUB-4);vx=cl((tx-e.x)/30,-1,1);vy=cl((ty-e.y)/20,-1,1);e.z+=(58+Math.sin(G.t*3+e.id)*5-e.z)*DT*2.5;if(e.cek<=0&&ad<V.doseg&&uKadru(G,e)&&p.hp>0){stanje(e,'cilja');e.T=V.naj/G.T.brz;ev(G,'najava',e.x,e.y,e.z+26);return}
 }else if(e.cek<=0&&uKadru(G,e,0)&&p.hp>0){stanje(e,'cilja');e.T=V.naj/G.T.brz;ev(G,'najava',e.x,e.y,44)}
 for(const q of G.E)if(q!=e&&q.hp>0&&!q.V.boss&&Math.abs(q.x-e.x)<20&&Math.abs(q.y-e.y)<9&&!V.zrak){vx+=zn(e.x-q.x||e.id-q.id)*.5;vy+=zn(e.y-q.y||e.id-q.id)*.5}
 e.vx=cl(vx,-1.2,1.2)*br;e.vy=cl(vy,-1,1)*br*.65;e.x+=e.vx*DT;e.y=cl(e.y+e.vy*DT,3,DUB-1);
 if(uKadru(G,e))e.unutra=true;if(e.unutra)e.x=cl(e.x,G.cam+14,G.cam+G.VW-G.dm-14)}
const kraj=(G,e,m=1)=>{stanje(e,'ide');e.napada=false;e.sak=false;e.cek=(e.V.cek||1.4)*(.7+G.r()*.7)*G.T.cek*m};
function saka(G,e,r,d,pad){const p=G.p;if((p.x-e.x)*e.dir>-6&&Math.abs(p.x-e.x)<r&&Math.abs(p.y-e.y)<11+(e.dy>14?6:0)&&p.z<(e.V.vel>1.2?70:34))return uda(G,d,{dir:e.dir,pad});return false}
function udarac(G,e,dx,dy){const V=e.V,p=G.p;
 if(e.sak){saka(G,e,40,6);ev(G,'mah',e.x,e.y,44);return}
 switch(V.nap){
 case'saka':saka(G,e,V.doseg+8,V.d);ev(G,'mah',e.x,e.y,44);break;
 case'noz':e.vx=e.dir*240;ev(G,'mah',e.x,e.y,44);break;
 case'juris':e.vx=e.dir*235;ev(G,'juris',e.x,e.y,20);break;
 case'skok':{e.vz=215;e.z=1;const T=2*215/640;e.vx=cl(dx/T,-240,240);e.vy=cl(dy/T,-80,80);ev(G,'skok',e.x,e.y);break}
 case'metak':metak(G,e.x+e.dir*28,e.y,45,e.dir*185*G.T.brz,0,V.d);ev(G,'npuc',e.x+e.dir*30,e.y,45,{dir:e.dir});break;
 case'tri':for(let i=-1;i<2;i++)metak(G,e.x+e.dir*20,e.y,28,e.dir*160*G.T.brz,cl(dy/2,-20,20)+i*26,V.d);ev(G,'npuc',e.x+e.dir*22,e.y,28,{dir:e.dir});break;
 case'bomba':oznaka(G,p.x+p.vx*.3,p.y,25,.95/G.T.brz,V.d,{sx:e.x+e.dir*8,sy:e.y,sz:62});ev(G,'nbaci',e.x,e.y,60);break;
 case'dron':oznaka(G,e.x,e.y,22,.6,V.d,{sx:e.x,sy:e.y,sz:e.z});ev(G,'nbaci',e.x,e.y,e.z);break;
 case'zraka':if(Math.abs(dx)<46)saka(G,e,48,V.d,1),e.bl=true,ev(G,'mah',e.x,e.y,44);else{e.bl=false;G.Z.push({x:e.x+e.dir*14,y:e.y,z:62,dir:e.dir,t:0,T:.12,tr:.4,d:V.d,w:9,e});ev(G,'zraka',e.x,e.y,60)}break}}
function traje(G,e,dx,dy){const V=e.V;
 if(e.sak){if(e.s>.25)kraj(G,e);return}
 switch(V.nap){
 case'noz':e.x+=e.vx*DT;e.vx*=.93;if(!e.ud&&e.s<.22&&saka(G,e,30,V.d))e.ud=1;if(e.s>.5)kraj(G,e);break;
 case'juris':e.x+=e.vx*DT;if(!e.ud&&saka(G,e,28,V.d,1))e.ud=1;if(e.x<G.cam+18||e.x>G.cam+G.VW-G.dm-18){e.x=cl(e.x,G.cam+18,G.cam+G.VW-G.dm-18);kraj(G,e);stanje(e,'bol');e.T=1.1;e.vx=0;ev(G,'tres',e.x,e.y)}else if(e.s>1.15)kraj(G,e);break;
 case'skok':if(e.z>0){e.vz-=640*DT;e.z+=e.vz*DT;e.x+=e.vx*DT;e.y=cl(e.y+e.vy*DT,3,DUB-1);if(!e.ud&&e.vz<60&&Math.abs(dx)<24&&Math.abs(dy)<12&&G.p.z<e.z+34)e.ud=uda(G,V.d,{dir:zn(e.vx),pad:1})?1:0;if(e.z<=0){e.z=0;e.s=0;ev(G,'dolje',e.x,e.y)}}else if(e.s>.3)kraj(G,e);break;
 default:if(e.s>(V.nap=='zraka'&&!e.bl?.6:.32))kraj(G,e)}
 e.x=cl(e.x,G.cam+14,G.cam+G.VW-G.dm-14)}

/* ---------- veliki protivnici ---------- */
function bossUlaz(G,e){const R=G.cam+G.VW;e.unutra=true;e.st='ulaz';e.faza=0;e.y=DUB/2;e.n=0;
 if(e.k=='K'){e.x=R+70;e.kx=R-120;e.ky=40;e.kz=120}else if(e.k=='T')e.x=R+80;else if(e.k=='J'){e.x=R+80;e.z=110}else if(e.k=='X'){e.x=R-70;e.y=22;e.z=230;e.vz=0}else if(e.k=='U'){e.x=R-120;e.y=60;e.z=290;e.vz=0}else if(e.k=='Z'){e.x=R+60}else{e.st='bira'}e.dir=-1}
function boss(G,e,dx,dy){
 const p=G.p,V=e.V,D=V.d,L=G.cam,R=G.cam+G.VW-G.dm,ad=Math.abs(dx),ay=Math.abs(dy),bijesan=e.hp<e.mhp*.5,b=(bijesan?1.3:1)*G.T.brz;
 if(e.st=='rusi'){if(Math.floor(e.s*8)!=Math.floor((e.s-DT)*8))ev(G,'buum',e.x+(G.r()-.5)*e.w*2,e.y+4,e.z+G.r()*e.h,{r:18});if(e.k=='J')e.z=Math.max(0,e.z-50*DT);if(e.s>1.6){e.gotov=true;ev(G,'buum',e.x,e.y,e.z+30,{r:70});if(e.k=='Z'){const y=stvori(G,'Y',1);y.x=e.x;y.y=e.y;y.z=90;y.vz=120;y.st='pada2';ev(G,'natpis',e.x,e.y,90,{t:'Knez izlazi iz oklopa!'})}}return}
 const ide=(tx,ty,v)=>{const a=tx-e.x,c=ty-e.y;e.vx=Math.abs(a)>4?zn(a)*v:0;e.vy=Math.abs(c)>2?cl(c/8,-1,1)*v*.65:0;e.x+=e.vx*DT;e.y=cl(e.y+e.vy*DT,3,DUB-2);return Math.abs(a)<=6};
 const pozovi=k=>{if(ziviN(G).length<4)for(const c of k)stvori(G,c,G.r()<.5?-1:1,G.r()<.5)};
 switch(V.ai){
 case'kran':{const xr=R-52;if(e.st=='ulaz'){e.x+=(xr-e.x)*DT*2.4;if(e.s>1.4)stanje(e,'prati');return}e.x=xr;
  if(e.st=='prati'){const q=cl(p.x,L+20,xr-62);e.kx+=(q-e.kx)*DT*4.5*b;e.ky+=(p.y-e.ky)*DT*4.5*b;e.kz+=(122-e.kz)*DT*5;if(e.s>1.5/b){stanje(e,'najavi');ev(G,'najava',e.kx,e.ky,60)}}
  else if(e.st=='najavi'){if(e.s>.36/b)stanje(e,'pada')}
  else if(e.st=='pada'){e.kz-=700*DT;if(e.kz<=0){e.kz=0;e.zap=true;stanje(e,'zapeo');ev(G,'tres',e.kx,e.ky,0,{jako:1});ev(G,'buum',e.kx,e.ky,4,{r:18});if(Math.hypot(p.x-e.kx,(p.y-e.ky)*1.4)<32&&p.z<40)uda(G,D,{dir:zn(p.x-e.kx),pad:1});if(bijesan)G.V.push({x:e.kx,y:e.ky,r:20,v:150,R:150,d:10})}}
  else if(e.st=='zapeo'){if(e.s>1.55/b){e.zap=false;e.n++;stanje(e,e.n%2?'puca':e.n%4==0?'zove':'prati')}}
  else if(e.st=='puca'){e.kz+=(122-e.kz)*DT*4;const q=Math.floor((e.s-.5)/.42);if(e.s>.5&&q>=(e.q??0)){e.q=q+1;for(let i=-1;i<2;i++)metak(G,e.x-46,e.y+i*6,52,-165*G.T.brz,(p.y-e.y)*.5+i*30,9);ev(G,'npuc',e.x-48,e.y,52,{dir:-1})}if(e.s>2){e.q=0;stanje(e,'prati')}}
  else if(e.st=='zove'){pozovi(bijesan?'mn':'m');stanje(e,'prati')}
  // tko stoji uz gusjenice, para ga odgurne
  e.uz=(p.x>xr-74&&p.hp>0)?(e.uz||0)+DT:0;if(e.uz>2.6){e.uz=0;ev(G,'para',xr-60,p.y,10);uda(G,8,{dir:-1,pad:1})}return}
 case'torpedo':{if(e.st=='ulaz'){if(ide(R-72,DUB/2,90))stanje(e,'salva');return}
  if(e.st=='salva'){e.dir=zn(L+G.VW/2-e.x);e.y+=(DUB/2-e.y)*DT*3;const q=Math.floor((e.s-.7)/(.95/b));if(e.s>.7&&q>=e.n&&q<3){e.n=q+1;const s=Math.floor(G.r()*3);[12,39,66].forEach((y,i)=>{if(i!=s||bijesan&&q==1&&i==0)metak(G,e.x+e.dir*50,y,8,e.dir*175*b,0,D,{k:'torp',T:5})});ev(G,'torp',e.x+e.dir*50,e.y,10)}if(e.s>.7+3.2/b){e.n=0;stanje(e,'cilja');e.T=.95/b;ev(G,'najava',e.x,e.y,74)}}
  else if(e.st=='cilja'){e.y+=cl(p.y-e.y,-1,1)*70*DT;e.y=cl(e.y,18,DUB-14);if(e.s>e.T){stanje(e,'udar');e.ud=0;ev(G,'juris',e.x,e.y,20)}}
  else if(e.st=='udar'){e.vx=e.dir*Math.min(340,e.s*900)*(.8+.2*b);e.x+=e.vx*DT;if(!e.ud&&Math.abs(p.x-e.x)<62&&Math.abs(p.y-e.y)<20&&p.z<52)e.ud=uda(G,D+4,{dir:e.dir,pad:1});for(const q of G.E)if(q!=e&&q.hp>0&&q.st!='pad'&&Math.abs(q.x-e.x)<60&&Math.abs(q.y-e.y)<20&&q.z<30)ozlijedi(G,q,30,{src:'eks',pad:1,dir:e.dir});if(e.dir>0?e.x>R-66:e.x<L+66){e.x=e.dir>0?R-66:L+66;e.vx=0;stanje(e,'omam');ev(G,'tres',e.x,e.y,0,{jako:1})}}
  else if(e.st=='omam'){if(e.s>1.9/b){e.faza++;stanje(e,'salva');e.n=0;if(e.faza%2==0)pozovi(bijesan?'sn':'n')}}return}
 case'jastreb':{const lebdi=z=>{e.z+=(z+Math.sin(G.t*3)*4-e.z)*DT*2.4};
  if(e.st=='ulaz'){lebdi(84);if(ide(R-90,30,120))stanje(e,'lebdi');return}
  if(e.st!='nisko')e.dir=zn(dx);
  if(e.st=='lebdi'){lebdi(84);ide(L+G.VW*(.5+.34*Math.sin(G.t*.8)),30,80);if(e.s>1.8/b){e.n++;stanje(e,['nisko','niz','nisko','rakete'][e.n%4]);e.q=0;if(e.st=='nisko'){e.str=p.x>L+G.VW/2?-1:1}if(e.n%4==3&&bijesan)pozovi('kl');else if(e.n%4==1)pozovi('m')}}
  else if(e.st=='niz'){lebdi(92);const T=.13,q=Math.floor(e.s/T),sm=e.sm||(e.sm=p.x>L+G.VW/2?-1:1,e.ny=p.y,e.sm);if(q>e.q&&q<=14){e.q=q;oznaka(G,sm>0?L+q*G.VW/14:R-q*G.VW/14,e.ny,15,.55,D-3,{k:'rafal'});if(bijesan&&q%2)oznaka(G,sm>0?R-q*G.VW/14:L+q*G.VW/14,e.ny>40?14:64,15,.55,D-3,{k:'rafal'})}if(e.s>2.8){e.sm=0;stanje(e,'lebdi')}}
  else if(e.st=='rakete'){lebdi(98);const q=Math.floor(e.s/.3);if(q>e.q&&q<=(bijesan?7:5)){e.q=q;oznaka(G,q%2?p.x+p.vx*.4:L+30+G.r()*(G.VW-60),q%2?p.y:G.r()*DUB,26,1,D+2,{sx:e.x,sy:e.y,sz:e.z+10,k:'raketa'});ev(G,'nbaci',e.x,e.y,e.z)}if(e.s>3)stanje(e,'lebdi')}
  else if(e.st=='nisko'){const tx=e.str>0?R-70:L+70;e.dir=-e.str;ide(tx,cl(p.y,14,DUB-10),e.s<1?170:46);lebdi(26);const q=Math.floor((e.s-1.2)/.24);if(e.s>1.2&&q>e.q&&q%5<3){e.q=q;metak(G,e.x+e.dir*46,e.y,34,e.dir*200*G.T.brz,0,9);ev(G,'npuc',e.x+e.dir*48,e.y,34,{dir:e.dir})}if(e.s>4.4)stanje(e,'lebdi')}
  return}
 case'luka':case'kuka':{const sam=!G.E.some(q=>q!=e&&q.V.boss&&q.hp>0),bb=(sam?1.3:1)*G.T.brz;
  if(e.st=='ulaz'||e.st=='pada2'){e.vz-=500*DT;e.z+=e.vz*DT;if(e.z<=0){e.z=0;e.vz=0;stanje(e,'bira');e.cek=1;ev(G,'tres',e.x,e.y,0,{jako:1})}return}
  if(e.st=='bira'||e.st=='ide'){e.st='ide';e.dir=zn(dx);const napadac=sam||(Math.floor(G.t/4)%2==0)==(e.k=='X');
   if(e.cek<=0&&p.hp>0&&p.st!='lezi'){if(ad<V.doseg&&ay<11){stanje(e,'cilja');e.nac='saka';e.T=V.naj/bb;ev(G,'najava',e.x,e.y,104);return}
    if(napadac&&ad>90&&(e.nn=(e.nn||0)+DT)>1.1/bb){e.nn=0;if(e.k=='X'){stanje(e,'cilja');e.nac='skok';e.T=.5/bb}else if(ay<10){stanje(e,'cilja');e.nac='kuka';e.T=.7/bb}else e.nn=1;if(e.st=='cilja'){ev(G,'najava',e.x,e.y,104);return}}}
   if(napadac)ide(p.x-e.dir*V.doseg*.7,p.y,V.br*bb);else ide(cl(p.x-e.dir*150,L+30,R-30),cl(p.y+(e.k=='X'?-26:26),6,DUB-6),V.br*.8)}
  else if(e.st=='cilja'){if(e.s>=e.T){stanje(e,'udar');e.ud=0;if(e.nac=='saka'){saka(G,e,58,D,1);ev(G,'mah',e.x,e.y,50)}else if(e.nac=='skok'){e.vz=300;e.z=1;const T=2*300/620;e.vx=dx/T;e.vy=dy/T;ev(G,'skok',e.x,e.y)}else{metak(G,e.x+e.dir*30,e.y,52,e.dir*330,0,8,{k:'kuka',e,T:.95});ev(G,'nbaci',e.x,e.y,52)}}}
  else if(e.st=='udar'){if(e.nac=='skok'){if(e.z>0){e.vz-=620*DT;e.z+=e.vz*DT;e.x+=e.vx*DT;e.y=cl(e.y+e.vy*DT,3,DUB-2);if(e.z<=0){e.z=0;e.s=0;ev(G,'tres',e.x,e.y,0,{jako:1});if(ad<34&&ay<16)uda(G,D,{dir:zn(dx),pad:1});G.V.push({x:e.x,y:e.y,r:12,v:165,R:sam?190:130,d:11})}}else if(e.s>.75){stanje(e,'ide');e.cek=1.2/bb}}else if(e.s>(e.nac=='kuka'?1:.45)){stanje(e,'ide');e.cek=1.1/bb}}
  e.x=cl(e.x,L+22,R-22);return}
 case'oklop':{if(e.st=='ulaz'){if(ide(R-80,DUB/2,60))stanje(e,'ide'),e.cek=.5;return}
  if(e.st=='ide'||e.st=='bira'){e.st='ide';e.dir=zn(dx);ide(p.x-e.dir*(e.n%3==1?70:150),p.y,V.br*b);if(e.cek<=0&&p.hp>0){e.n++;e.nac=ad<78&&ay<24?'gazi':['zraka','rakete','gazi'][e.n%3];if(e.nac=='gazi'&&ad>120)e.nac='zraka';stanje(e,'cilja');e.T=(e.nac=='gazi'?.65:.75)/b;e.q=0;ev(G,'najava',e.x,e.y,158);if(e.n%5==0)pozovi(bijesan?'kn':'m')}}
  else if(e.st=='cilja'){if(e.nac=='zraka'){e.dir=zn(dx);e.y+=cl(p.y-e.y,-1,1)*50*DT*(e.s<e.T*.65?1:0)}if(e.s>=e.T){stanje(e,'udar');if(e.nac=='gazi'){ev(G,'tres',e.x+e.dir*20,e.y,0,{jako:1});if((dx*e.dir)>-20&&ad<74&&ay<24&&p.z<50)uda(G,D,{dir:e.dir,pad:1});G.V.push({x:e.x+e.dir*20,y:e.y,r:20,v:170*b,R:240,d:12});if(bijesan)G.V.push({x:e.x+e.dir*20,y:e.y,r:-50,v:170*b,R:240,d:12})}else if(e.nac=='zraka'){G.Z.push({x:e.x+e.dir*30,y:e.y,z:86,dir:e.dir,t:0,T:.1,tr:.5,d:D-2,w:12,e});ev(G,'zraka',e.x,e.y,86)}}}
  else if(e.st=='udar'){if(e.nac=='rakete'){const q=Math.floor(e.s/.22);if(q>e.q&&q<=(bijesan?8:5)){e.q=q;oznaka(G,q%2?p.x+p.vx*.35:L+30+G.r()*(G.VW-60),q%2?p.y:G.r()*DUB,25,1,D-2,{sx:e.x-e.dir*16,sy:e.y,sz:150,k:'raketa'});ev(G,'nbaci',e.x,e.y,150)}if(e.s>2.2){stanje(e,'ide');e.cek=1.3/b}}else if(e.nac=='zraka'&&bijesan&&e.s>.7&&e.q<1){e.q++;stanje(e,'cilja');e.T=.5;}else if(e.s>1.05/b){stanje(e,'ide');e.cek=1.2/b;e.q=0}}
  e.x=cl(e.x,L+40,R-40);return}
 case'knez':{if(e.st=='pada2'||e.st=='ulaz'){e.vz-=500*DT;e.z+=e.vz*DT;if(e.z<=0){e.z=0;stanje(e,'ide');e.cek=.8}return}
  if(e.st=='ide'||e.st=='bira'){e.st='ide';e.dir=zn(dx);const st=e.x<L+G.VW/2?-1:1;ide(cl(p.x+st*130,L+30,R-30),p.y,V.br*b);if(e.cek<=0&&p.hp>0&&p.st!='lezi'){e.n++;e.nac=e.n%3==0?'metci':ad<130&&e.n%2?'skok':'rez';if(e.nac=='rez'&&ay>10&&e.s<1.5)return;stanje(e,'cilja');e.T=(e.nac=='metci'?.5:.46)/b;ev(G,'najava',e.x,e.y,86)}}
  else if(e.st=='cilja'){if(e.s>=e.T){stanje(e,'udar');e.ud=0;e.q=0;if(e.nac=='rez'){e.vx=e.dir*430;ev(G,'juris',e.x,e.y,30)}else if(e.nac=='skok'){e.vz=240;e.z=1;const T=2*240/620;e.vx=cl(dx/T,-260,260);e.vy=dy/T;ev(G,'skok',e.x,e.y)}}}
  else if(e.st=='udar'){if(e.nac=='rez'){if(e.s<.42){e.x+=e.vx*DT;if(!e.ud&&ad<34&&ay<12&&p.z<36)e.ud=uda(G,D,{dir:e.dir,pad:1})}if(e.x<L+20||e.x>R-20||e.s>.42)e.vx=0;if(e.s>(bijesan&&e.q<1&&e.n%2?.6:1.25)){if(bijesan&&!e.q&&e.n%2){e.dir=zn(dx);e.q=1;e.s=0;e.ud=0;e.vx=e.dir*430;ev(G,'juris',e.x,e.y,30)}else{stanje(e,'ide');e.cek=.8/b}}}
   else if(e.nac=='skok'){if(e.z>0){e.vz-=620*DT;e.z+=e.vz*DT;e.x+=e.vx*DT;e.y=cl(e.y+e.vy*DT,3,DUB-2);if(!e.ud&&e.vz<0&&ad<34&&ay<13&&p.z<e.z+40)e.ud=uda(G,D,{dir:zn(dx),pad:1});if(e.z<=0){e.z=0;e.s=0}}else if(e.s>.8){stanje(e,'ide');e.cek=.8/b}}
   else{const q=Math.floor(e.s/.2);if(q>e.q&&q<=3){e.q=q;for(const i of bijesan?[-1,0,1]:[0])metak(G,e.x+e.dir*28,e.y,46,e.dir*240,cl(dy,-20,20)+i*40,9);ev(G,'npuc',e.x+e.dir*30,e.y,46,{dir:e.dir})}if(e.s>1.3){stanje(e,'ide');e.cek=.8/b}}}
  e.x=cl(e.x,L+18,R-18);return}}}

/* ---------- meci, bombe, valovi, zamke ---------- */
function meci(G){const p=G.p;for(const b of G.B){b.t+=DT;b.x+=b.vx*DT;b.y+=b.vy*DT;b.z+=b.vz*DT;if(b.t>b.T||b.x<G.cam-30||b.x>G.cam+G.VW+30||b.z<-2||b.y<-14||b.y>DUB+14){if(b.ja&&b.k=='R'&&b.t<=b.T&&b.z<0)eks(G,b.x,b.y,30,b.d,{ja:1});b.x0=1;continue}
  if(b.ja){for(const e of G.E){if(e.hp<=0||b.kroz?.includes(e.id)||e.st=='drzan'||e.st=='lezi'||e.st=='ustaje')continue;if(dira(e,b.x,b.y,b.z-4,b.z+4,b.k=='O'?9:7,b.k=='O'?8:4)){
     if(b.k=='R'){eks(G,b.x,b.y,34,b.d,{ja:1,z:b.z});b.x0=1;break}
     ozlijedi(G,e,b.d,{src:'metak',dir:zn(b.vx),x:b.x,z:b.z});if(b.kroz)b.kroz.push(e.id);else{b.x0=1;break}}}
   if(!b.x0)for(const o of G.O)if(o.hp>0&&Math.abs(o.x-b.x)<13&&Math.abs(o.y-b.y)<9&&b.z<50){razbij(G,o,b.k=='R'?40:b.d);if(!b.kroz)b.x0=1;break}}
  else if(Math.abs(b.x-p.x)<(b.k=='torp'?20:9)&&Math.abs(b.y-p.y)<(b.k=='torp'?11:8)&&(b.k=='torp'?p.z<20:b.z>p.z-2&&b.z<p.z+66)&&p.hp>0){if(uda(G,b.d,{dir:zn(b.vx),pad:b.k=='torp'})){b.x0=1;if(b.k=='torp')ev(G,'buum',b.x,b.y,10,{r:28});if(b.k=='kuka'&&b.e.hp>0){p.x=b.e.x+b.e.dir*36;p.y=b.e.y;ev(G,'hvat',p.x,p.y,50);stanje(b.e,'ide');b.e.cek=.35}}}}
 G.B=G.B.filter(b=>!b.x0);
 for(const m of G.M){m.t+=DT;if(m.t>=m.T){m.x0=1;ev(G,m.k=='rafal'?'rafal':'buum',m.x,m.y,6,{r:m.r});if(Math.hypot(p.x-m.x,(p.y-m.y)*1.5)<m.r+3&&p.z<34)uda(G,m.d,{dir:zn(p.x-m.x),pad:m.k!='rafal'})}}G.M=G.M.filter(m=>!m.x0);
 for(const v of G.V){v.r+=v.v*DT;const q=Math.hypot(p.x-v.x,(p.y-v.y)*2);if(!v.ud&&v.r>0&&Math.abs(q-v.r)<9&&p.z<12&&p.hp>0)v.ud=uda(G,v.d,{dir:zn(p.x-v.x),pad:1})}G.V=G.V.filter(v=>v.r<v.R);
 for(const z of G.Z){z.t+=DT;if(z.e.hp<=0||z.e.st=='bol'&&!z.e.V.boss)z.t=9;if(!z.ud&&z.t>z.T&&z.t<z.T+z.tr&&(p.x-z.x)*z.dir>0&&Math.abs(p.y-z.y)<z.w&&p.z<40)z.ud=uda(G,z.d,{dir:z.dir,pad:1})}G.Z=G.Z.filter(z=>z.t<z.T+z.tr);
 for(const o of G.O){if(o.tr>0)o.tr-=DT;if(o.zapali>0&&(o.zapali-=DT)<=0)eks(G,o.x,o.y,48,38,{dp:14})}G.O=G.O.filter(o=>o.hp>0||o.zapali>0);
 for(const d of G.D){d.t+=DT;if(d.z>0||d.vz>0){d.vz-=420*DT;d.z=Math.max(0,d.z+d.vz*DT);if(d.z==0)d.vz=0}}G.D=G.D.filter(d=>!d.uz&&d.t<22&&d.x>G.cam-40)}
function zamke(G){const p=G.p;for(const h of G.H){if(h.x<G.cam-60||h.x>G.cam+G.VW+60&&h.t!='auto')continue;h.s+=DT;
  if(h.t=='auto'){if(h.ax==null){if(p.x>h.x-60){h.ax='ceka';h.s=0;ev(G,'truba',G.cam+G.VW,h.y,40)}}else if(h.ax=='ceka'){if(h.s>1.3){h.ax=G.cam+G.VW+90;ev(G,'juris',h.ax,h.y,10)}}else if(h.ax!='prosao'){h.ax-=390*DT;for(const e of G.E)if(e.hp>0&&!e.V.zrak&&!e.V.boss&&e.st!='pad'&&Math.abs(e.x-h.ax)<56&&Math.abs(e.y-h.y)<14&&e.z<30)ozlijedi(G,e,40,{src:'eks',pad:1,dir:-1,kb:1.5});if(Math.abs(p.x-h.ax)<54&&Math.abs(p.y-h.y)<14&&p.z<34)uda(G,18,{dir:-1,pad:1});if(h.ax<G.cam-120)h.ax='prosao'}continue}
  const f=(G.t+h.f)%3.2;h.naj=f>1.3&&f<2;const on=f>=2;if(on&&!h.on)ev(G,h.t,h.x,h.y,4);h.on=on;
  if(on){if(Math.hypot(p.x-h.x,(p.y-h.y)*1.8)<24&&p.z<30)uda(G,11,{dir:zn(p.x-h.x),pad:1});for(const e of G.E)if(e.hp>0&&!e.V.boss&&!e.V.zrak&&(e.st=='ide'||e.st=='bol'||e.st=='udar')&&Math.hypot(e.x-h.x,(e.y-h.y)*1.8)<20)ozlijedi(G,e,14,{src:'eks',pad:1,dir:zn(e.x-h.x)})}}}
function valovi(G){const L=G.L,p=G.p;
 if(G.grupa){const z=ziviN(G),sef=z.some(e=>e.V.boss)||G.E.some(e=>e.V.boss);
  if(G.grupa.length){if(z.length<=1&&(G.gp-=DT)<=0){const s=G.grupa.shift();G.gp=.4;let n=0;for(const k of s){const V=VRSTE[k];stvori(G,k,V.boss?1:n%3==2||G.val%2&&n%2?-1:1,!V.boss&&!V.zrak&&(L.voz?n%2==0||k=='k':k=='k'&&G.r()<.5));n++}if(VRSTE[s[0]].boss)ev(G,'sefulaz',p.x,p.y,0,{t:[...s].map(k=>VRSTE[k].n).join(' i ')})}}
  else if(!z.length&&!sef){G.grupa=null;G.brava=false;G.val++;G.pau=1;if(G.val>=L.val.length){G.over='prolaz';for(const e of G.E)e.gotov=e.V.ne;ev(G,'pobjeda',p.x,p.y)}else ev(G,'dalje')}
  if(G.L.sef&&sef&&(G.kapT+=DT)>13){G.kapT=0;stvori(G,'c',G.r()<.5?1:-1);if(G.D.every(d=>d.k!='h')&&p.hp<p.mhp*.45&&(G.hr=(G.hr||0)+1)<4)ispusti(G,G.cam+G.VW*G.r(),40,'h',150)}}
 else if(!G.over&&(G.pau-=DT)<=0&&p.x>=(L.val[G.val]?.[0]??1e9)){G.brava=true;G.grupa=L.val[G.val][1].split('/');G.gp=0;if(G.val%2)stvori(G,'c',1);else if(L.voz&&G.val)ispusti(G,G.cam+G.VW*.5,40,G.val%4==2?'h':'c',150)}}
function korak(G,u){
 G.t+=DT;if(G.komT>0&&(G.komT-=DT)<=0)G.kom=0;if(G.metaT>0)G.metaT-=DT;
 junak(G,u);if(G.over=='mrtav')return;
 for(const e of G.E)if(!e.gotov)neprijatelj(G,e);
 G.E=G.E.filter(e=>!e.gotov);meci(G);zamke(G);valovi(G);
 if(!G.brava&&!G.L.voz){const c=cl(G.p.x-G.VW*.4,G.cam,Math.max(G.cam,G.d-G.VW));G.cam+=(c-G.cam)*Math.min(1,DT*4)}}
