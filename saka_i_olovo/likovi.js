'use strict';
/* Šaka i olovo: likovi i strojevi. Lik je kostur od kutova, a svaki stav je popis tih kutova.
   Kut 0 gleda u pod, 90 naprijed, 180 uvis. Stavovi se pretapaju pa pokret teče bez sličica. */
const OB='#0a0e1b',RAD=Math.PI/180;let BL=null;
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mjes={},mix=(a,b,t)=>{const k=a+b+t;return mjes[k]||(mjes[k]='#'+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*t).toString(16).padStart(2,'0')).join(''))};
const tam=(c,t=.34)=>mix(c,'#0c1230',t),svj=(c,t=.3)=>mix(c,'#fff2d8',t),F=c=>BL||c;
/* izgled: ko koža, ma majica, ru rukav, po podlaktica, sk šaka, hl hlače, ci čizme, kos kosa, fr frizura */
const IZGLED={
 vito:{ko:'#e0a274',ma:'#f4efe2',ru:'#e0a274',po:'#e0a274',sk:'#d8352f',hl:'#2f5fa8',ci:'#7a3b22',kos:'#2a1a16',fr:'marama',ma2:'#d8352f',poj:'#2a1a16'},
 mare:{ko:'#d99468',ma:'#ffbe2e',ru:'#d99468',po:'#1f8f88',sk:'#1f8f88',hl:'#26304e',ci:'#e8e2d2',kos:'#c23c1e',fr:'rep',poj:'#e8e2d2',sir:.84,vel:.96},
 grga:{ko:'#c98a5e',ma:'#2f7a46',ru:'#c98a5e',po:'#c98a5e',sk:'#c98a5e',hl:'#6a5a44',ci:'#241c1a',kos:'#5a3a22',fr:'brada',poj:'#d8b24a',sir:1.32,vel:1.1,nar:'#d8b24a'},
 m:[{ko:'#d8a078',ma:'#7a2f8a',ru:'#7a2f8a',po:'#d8a078',sk:'#d8a078',hl:'#3a3f52',ci:'#1c1a22',kos:'#4fe07a',fr:'irokez',poj:'#c9c9d6'},{ko:'#b97a50',ma:'#c9512f',ru:'#b97a50',po:'#b97a50',sk:'#2a2a34',hl:'#2f3a5a',ci:'#1c1a22',kos:'#1a1418',fr:'griva',poj:'#c9c9d6'},{ko:'#e0b08c',ma:'#2f6f7a',ru:'#e0b08c',po:'#2a2a34',sk:'#2a2a34',hl:'#4a4038',ci:'#1c1a22',kos:'#e8d06a',fr:'irokez',poj:'#2a1a16'}],
 n:{ko:'#d8a078',ma:'#e0c23a',ru:'#e0c23a',po:'#e0c23a',sk:'#22222c',hl:'#22222c',ci:'#d8d2c2',kos:'#22222c',fr:'maska',poj:'#d8352f',sir:.84,oru:'noz'},
 p:{ko:'#c98a5e',ma:'#58663a',ru:'#58663a',po:'#58663a',sk:'#22222c',hl:'#3a4430',ci:'#1c1a22',kos:'#b8322a',fr:'beret',poj:'#1c1a22',oru:'P'},
 b:{ko:'#d8a078',ma:'#d86a24',ru:'#d86a24',po:'#d8a078',sk:'#3a3038',hl:'#4a5a78',ci:'#2a2020',kos:'#e8d8b8',fr:'kapa',poj:'#ffd23f',nar:'#ffd23f'},
 d:{ko:'#e0a884',ma:'#e8e0d0',ru:'#e0a884',po:'#e0a884',sk:'#e0a884',hl:'#7a2430',ci:'#1c1a22',kos:'#1c1a22',fr:'celav',poj:'#d8b24a',trb:1,nar:'#7a2430'},
 s:{ko:'#b97a50',ma:'#2c4a7c',ru:'#2c4a7c',po:'#22304c',sk:'#22304c',hl:'#1f2a40',ci:'#12141c',kos:'#d6dde6',fr:'kaciga',poj:'#8a96a8',stit:1},
 k:{ko:'#d99468',ma:'#17171f',ru:'#17171f',po:'#17171f',sk:'#e8327a',hl:'#17171f',ci:'#e8327a',kos:'#e8327a',fr:'macka',poj:'#e8327a',sir:.78,vel:.94},
 r:{rob:1,ko:'#9fb2c0',ma:'#8296a6',ru:'#5f7282',po:'#9fb2c0',sk:'#4a5866',hl:'#5f7282',ci:'#4a5866',oko:'#ff3b2e',poj:'#e0a82e',sir:1.3},
 X:{rob:1,ko:'#d8503a',ma:'#c43c2a',ru:'#5a5f70',po:'#d8503a',sk:'#e8e2d2',hl:'#5a5f70',ci:'#c43c2a',oko:'#ffe04a',poj:'#e8e2d2',sir:1.45,zn:'L'},
 U:{rob:1,ko:'#3f8fc0',ma:'#2f78ac',ru:'#5a5f70',po:'#3f8fc0',sk:'#e8e2d2',hl:'#5a5f70',ci:'#2f78ac',oko:'#5dffc8',poj:'#e8e2d2',sir:1.12,zn:'K',kuk:1},
 Z:{rob:1,ko:'#c9a24a',ma:'#6a1c22',ru:'#3a3440',po:'#8a2a2c',sk:'#c9a24a',hl:'#3a3440',ci:'#6a1c22',oko:'#ff5436',poj:'#c9a24a',sir:1.6,zn:'♛',top:1},
 Y:{ko:'#e8c4a4',ma:'#f2ece0',ru:'#f2ece0',po:'#f2ece0',sk:'#22222c',hl:'#f2ece0',ci:'#22222c',kos:'#c9ccd6',fr:'sijed',poj:'#c9a24a',rev:'#b8202c',oru:'sab'}};

/* stavovi: trup, glava, bliža ruka (2), dalja ruka (2), bliža noga (2), dalja noga (2), okret tijela, podizanje */
const ST={
 stoj:[7,0,32,118,58,124,-14,-20,20,2,0,0],
 jab1:[14,-4,88,92,40,130,-22,-30,30,6,0,0],jab2:[20,-6,20,120,92,94,-26,-34,32,6,0,0],kuka:[22,-4,96,150,30,118,-26,-40,34,8,0,0],
 aperkat:[-10,-14,158,172,20,100,-18,-30,26,-4,0,2],noga:[-26,18,40,110,-20,50,104,100,2,-6,0,0],malj:[30,6,70,64,66,60,-24,-36,38,10,0,0],zamah:[-14,-6,190,215,186,210,-14,-24,18,0,0,0],
 puca:[5,0,86,90,64,102,-16,-22,22,4,0,0],skok:[10,0,50,130,20,110,62,-28,28,-50,0,0],skokP:[8,0,86,90,64,102,62,-28,28,-50,0,0],let:[-24,20,20,110,-30,40,92,90,40,-60,8,0],
 bol:[-20,-18,40,70,-20,30,-6,-26,20,8,0,0],pad:[-16,-20,120,150,100,140,40,10,60,20,-58,0],lezi:[0,-4,118,150,-40,-30,8,-4,20,-14,-88,0],ustaje:[44,10,20,60,40,20,100,-40,40,-80,0,0],
 drzi:[12,4,76,104,70,98,-20,-30,24,4,0,0],kolj:[-4,8,70,100,66,96,96,-24,-6,-12,0,0],baca:[26,8,120,100,116,96,-26,-36,36,10,0,0],juris:[34,-20,40,120,74,60,-40,-64,46,-10,0,0],
 najS:[-10,4,-40,60,70,130,-10,-16,18,2,0,0],najN:[-6,2,-50,-10,70,110,-20,-34,30,8,0,0],najB:[-12,-6,200,235,60,90,-16,-22,24,6,0,0],bacB:[22,4,70,50,20,60,-24,-34,30,6,0,0],najJ:[36,-26,-30,40,40,100,-34,-60,46,-6,0,0],
 cuc:[30,-14,20,90,40,100,78,-34,52,-40,0,0],stit:[6,0,20,110,78,96,-14,-20,20,2,0,0],bijes:[4,0,94,92,-94,-92,30,-10,-24,-50,0,3],mahS:[18,0,96,94,-30,20,-34,-46,40,10,0,0],
 drzan:[10,16,20,50,10,40,-6,-14,12,-6,0,0],slavi:[-4,-8,176,170,30,118,-10,-14,14,2,0,0]};
function hod(f,A,nagib,st){const s=Math.sin(f),k=Math.cos(f),n=A*s,d=-n;return[nagib,0,st?st[2]:30-s*18,st?st[3]:112-s*12,st?st[4]:46+s*18,st?st[5]:118+s*12,n,n-8-Math.max(0,k)*A*1.25,d,d-8-Math.max(0,-k)*A*1.25,0,0]}

function crta(c,x1,y1,x2,y2,w,b){c.strokeStyle=b;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function obl(c,p,b,r=1.3){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath();if(r){c.strokeStyle=OB;c.lineWidth=r*2;c.lineJoin='round';c.stroke()}c.fillStyle=F(b);c.fill()}
function kr(c,x,y,r,b,o=1.3){c.beginPath();c.arc(x,y,r,0,TAU);if(o){c.strokeStyle=OB;c.lineWidth=o*2;c.stroke()}c.fillStyle=F(b);c.fill()}
/* ud od dva dijela; vraća kraj i kut */
function ud(c,x,y,a1,l1,a2,l2,w1,w2,b1,b2,rob){a1*=RAD;a2*=RAD;const mx=x+Math.sin(a1)*l1,my=y+Math.cos(a1)*l1,ex=mx+Math.sin(a2)*l2,ey=my+Math.cos(a2)*l2;c.lineCap='round';
 crta(c,x,y,mx,my,w1+2.6,OB);crta(c,mx,my,ex,ey,w2+2.6,OB);crta(c,x,y,mx,my,w1,F(b1));crta(c,mx,my,ex,ey,w2,F(b2));
 if(!BL){crta(c,x-w1*.2,y,mx-w1*.2,my-w1*.1,w1*.28,svj(b1,.24));crta(c,mx-w2*.2,my,ex-w2*.2,ey-w2*.1,w2*.28,svj(b2,.24))}if(rob)kr(c,mx,my,w2*.5,'#e0d8c4',.8);return[ex,ey,a2]}
function cipela(c,x,y,a,b,s){c.save();c.translate(x,y);c.rotate(-a*.75);obl(c,[[-3.6*s,-4],[3*s,-4],[4*s,-.5],[9*s,1.2],[9.4*s,4],[-3.8*s,4]],b,1.2);c.restore()}
function oruzje(c,x,y,a,k){c.save();c.translate(x,y);c.rotate(Math.PI/2-a);const P=(p,b)=>obl(c,p,b,1);
 if(k=='P'){P([[-1,-4],[12,-4],[12,-.5],[3,0],[2,4.5],[-2,4.5]],'#4a5064')}
 else if(k=='B'){P([[-9,-4],[17,-4],[17,-1],[8,0],[7,6],[4,6],[3,1],[-3,1],[-9,3]],'#4a5064');P([[17,-3.4],[23,-3.4],[23,-1.6],[17,-1.6]],'#ffd23f')}
 else if(k=='S'){P([[-9,-3],[-2,-4],[20,-4],[20,0],[4,1],[-9,4]],'#8a4a26');P([[4,-5],[22,-5],[22,-2.4],[4,-2.4]],'#6a7084')}
 else if(k=='L'){P([[-8,-5],[14,-5],[18,-3],[14,1],[-2,2],[-8,3]],'#e8e2d2');P([[2,-3.6],[21,-3.6],[21,-1.6],[2,-1.6]],'#5dffc8')}
 else if(k=='O'){P([[-7,-4],[14,-4],[14,1],[-7,2]],'#b8322a');P([[14,-5],[20,-6],[20,3],[14,2]],'#6a7084')}
 else if(k=='R'){P([[-14,-8],[18,-8],[18,0],[-14,0]],'#5a6a4a');P([[18,-9],[22,-10],[22,2],[18,1]],'#ff5a5a')}
 else if(k=='noz'){P([[0,-1.6],[5,-1.6],[5,1.6],[0,1.6]],'#2a1a16');P([[5,-2],[15,-1],[17,1.4],[5,1.8]],'#e8f0f6')}
 else if(k=='cij'){P([[-7,-1.8],[30,-1.8],[30,1.8],[-7,1.8]],'#a8b2c0');P([[27,-3],[32,-3],[32,3],[27,3]],'#7a8494')}
 else if(k=='sab'){P([[4,-1.4],[20,-2.6],[34,-7],[33,-4],[20,1],[4,1.4]],'#f0f6fa');P([[-4,-1.6],[4,-1.6],[4,1.6],[-4,1.6]],'#c9a24a');P([[3,-4],[5,-4],[5,4],[3,4]],'#c9a24a')}
 c.restore()}
function glava(c,K,t){ // središte lica u 0,0
 if(K.rob){obl(c,[[-7,8],[-8,-5],[-4,-9],[6,-9],[9,-4],[8,7],[3,9]],K.ko);if(!BL){c.fillStyle='#131826';c.fillRect(-1,-4.5,10,5);c.shadowColor=K.oko;c.shadowBlur=8;c.fillStyle=K.oko;c.fillRect(1+Math.sin(t*3)*1.6,-3.6,6,3.2);c.shadowBlur=0;c.fillStyle='#131826';c.fillRect(1,4,6,1);c.fillRect(1,6,6,1)}crta(c,-3,-9,-5,-15,1.6,F('#4a5866'));kr(c,-5,-15.5,1.6,K.oko,.6);return}
 const fr=K.fr,kos=K.kos;
 if(fr=='rep'){const z=Math.sin(t*7)*2;c.beginPath();c.moveTo(-5,-6);c.quadraticCurveTo(-17,-7+z,-19,7+z);c.quadraticCurveTo(-12,3+z,-5,1);c.closePath();c.strokeStyle=OB;c.lineWidth=2.4;c.stroke();c.fillStyle=F(kos);c.fill()}
 if(fr=='marama'){const z=Math.sin(t*8)*1.6;obl(c,[[-6,-4],[-15,-5+z],[-17,-1+z],[-6,-1]],K.ma2)}
 if(fr=='griva')obl(c,[[-7,-7],[-10,2],[-10,9],[-3,8],[-2,-2]],kos);
 obl(c,[[-6.5,-3],[-5.5,-8],[0,-9.5],[5.5,-8],[7,-3],[7.4,1],[7,5.5],[4,8.8],[-1,8],[-5.5,4]],fr=='maska'||fr=='macka'?kos=='#e8327a'?'#17171f':kos:K.ko);
 if(!BL){if(fr=='maska'||fr=='macka'){c.fillStyle=K.ko;c.fillRect(1,-3,6.4,3.6)}
  c.fillStyle='#fff';c.fillRect(2.6,-2.2,3.6,2.4);c.fillStyle=OB;c.fillRect(4.4,-2.2,1.5,2.4);c.fillRect(1.8,-3.7,5,1.3);if(fr!='maska'&&fr!='macka'){c.fillRect(3.4,4.4,3.2,1);kr(c,-3,1,1.7,tam(K.ko,.18),0)}}
 if(fr=='marama'){obl(c,[[-6.8,-2.6],[-5.6,-9],[0,-10.8],[6,-9],[7.4,-4],[7.4,-2.6]],kos,1);obl(c,[[-7,-1.6],[-7,-5],[7.5,-5.6],[7.7,-2.6]],K.ma2,.9)}
 else if(fr=='rep'){obl(c,[[-7.4,1],[-7,-7],[-1,-11.5],[6,-9.5],[8,-4.6],[2,-6],[-2,-3],[-4,1]],kos,1)}
 else if(fr=='brada'){obl(c,[[-7.4,0],[-7,-7],[0,-11],[7,-8.5],[7.6,-5],[0,-5.5],[-4,-2]],kos,1);obl(c,[[-5,1.5],[0,2.6],[7.6,2.4],[7.6,7],[4,12],[-2,10.5]],kos,1);if(!BL){c.fillStyle='#e8b79a';c.fillRect(3.4,4.6,3,1)}}
 else if(fr=='irokez')obl(c,[[-7,-4],[-10,-10],[-6,-10],[-6,-16],[-1.5,-13],[1,-18],[3,-13],[7,-14.5],[6,-8],[0,-8.5]],kos,1);
 else if(fr=='griva')obl(c,[[-8,0],[-8,-7],[-1,-12],[7,-10],[8.4,-4.6],[2,-6],[-3,-3]],kos,1);
 else if(fr=='beret')obl(c,[[-9,-4],[-10,-8],[-2,-12],[7,-9],[7.6,-4.6]],kos,1);
 else if(fr=='kapa'){obl(c,[[-7,-3.4],[-6,-10],[0,-12.4],[6,-10],[7.6,-3.4]],kos,1);if(!BL){c.fillStyle='#d8352f';c.fillRect(-6.8,-6,14,2.2)}}
 else if(fr=='kaciga'){obl(c,[[-8,3],[-8,-8],[0,-12],[7,-9],[8.6,-4],[8.6,1],[2,-4],[-2,3]],kos,1);if(!BL){c.fillStyle='#48d8ff88';c.fillRect(1,-4,7.4,5)}}
 else if(fr=='macka'){obl(c,[[-6,-7],[-6.5,-15],[-1,-9.5]],kos,1);obl(c,[[1,-9.4],[4.5,-15],[6,-7.6]],kos,1)}
 else if(fr=='sijed'){obl(c,[[-8,2],[-8,-7],[-2,-11.6],[6,-10],[8,-6],[1,-6.4],[-4,-2]],kos,1);if(!BL){c.fillStyle=kos;c.fillRect(1.6,2.6,5.6,1.4)}}}
/* cijeli lik, stopala u 0,0 i gleda udesno */
function lik(c,K,P,o={}){
 const v=(K.vel||1)*(o.vel||1),s=K.sir||1,t=o.t||0;BL=o.bl?'#ffffff':null;c.save();c.scale(v*(o.dir||1),v);
 const seg=(a,b)=>17*Math.cos(P[a]*RAD)+17*Math.cos(P[b]*RAD),hip=o.zrak?36:Math.max(seg(6,7),seg(8,9),7)+4+P[11],rt=P[10]*RAD;
 c.translate(0,-hip+(P[10]<-30?hip-9+(-P[10]<80?14:0):0));c.rotate(rt);
 const a=P[0]*RAD,sx=Math.sin(a)*24,sy=-Math.cos(a)*24,wt=7.4*Math.sqrt(s),wa=6*Math.sqrt(s),D=K.rob;
 const nogaC=(x,i,far)=>{const h=far?tam(K.hl):K.hl,q=ud(c,x,0,P[i],17,P[i+1],17,wt+1.4,wt-.6,h,K.nar&&!far?h:h,D);cipela(c,q[0],q[1],q[2],far?tam(K.ci):K.ci,Math.sqrt(s)*.95)};
 const ruka=(x,y,i,far)=>{const q=ud(c,x,y,P[i],13,P[i+1],12,wa+1,wa-.4,far?tam(K.ru):K.ru,far?tam(K.po):K.po,D);if(!far&&o.or)oruzje(c,q[0],q[1],q[2],o.or);
  if(K.kuk&&!far){c.strokeStyle=OB;c.lineWidth=5;c.beginPath();c.arc(q[0]+4,q[1]+2,5,-2,2.2);c.stroke();c.strokeStyle=F('#e8e2d2');c.lineWidth=2.6;c.stroke()}else if(K.top&&far){c.save();c.translate(q[0],q[1]);c.rotate(Math.PI/2-q[2]);obl(c,[[-4,-6],[12,-6],[12,6],[-4,6]],'#3a3440');obl(c,[[12,-7],[16,-7],[16,7],[12,7]],K.poj);c.restore()}else kr(c,q[0],q[1],(D?4.4:3.7)*Math.sqrt(s),far?tam(K.sk):K.sk,1.2);
  if(K.stit&&far&&o.stit){c.save();c.translate(q[0]+3,q[1]+4);obl(c,[[-3,-26],[3,-24],[5,0],[3,24],[-3,26]],'#8fa4bc',1.6);if(!BL){c.fillStyle='#d8e4f0';c.fillRect(-1.6,-20,1.6,38);c.fillStyle='#ffd23f';c.fillRect(-1,-4,5,8)}c.restore()}};
 ruka(sx+4.5*s,sy+4,4,1);nogaC(2.6*s,8,1);nogaC(-2.6*s,6,0);
 c.save();c.rotate(a);const b=K.ma;
 obl(c,K.trb?[[-10,2],[-14,-10],[-10,-23],[-4,-26],[6,-26],[12,-20],[17,-8],[12,3]]:[[-5.6*s,1],[-6.4*s,-9],[-8.6*s,-19],[-5*s,-25.5],[5*s,-25.5],[9*s,-18],[6.6*s,-8],[5.8*s,1]],b);
 if(!BL){c.fillStyle=tam(b,.3);c.beginPath();c.moveTo(-5.6*s,1);c.lineTo(-6.4*s,-9);c.lineTo(-8.6*s,-19);c.lineTo(-5*s,-25.5);c.lineTo(-2.4*s,-25);c.lineTo(-3*s,1);c.fill();
  if(K.ma2){c.fillStyle='#e0a274';c.beginPath();c.moveTo(1,-25.5);c.lineTo(6,-25);c.lineTo(5,-20);c.fill()}
  if(K.nar){c.fillStyle=K.nar;c.fillRect(-1*s,-25,2.6,25);c.fillRect(4*s,-24,2.4,23)}
  if(K.rev){c.fillStyle=K.rev;c.beginPath();c.moveTo(1,-25);c.lineTo(6,-25);c.lineTo(4.6,-12);c.fill()}
  if(D){c.fillStyle='#ffffff30';c.fillRect(-1*s,-21,6*s,2);c.fillStyle='#0a0e1b66';c.fillRect(-4*s,-12,9*s,1.2);c.fillRect(-4*s,-9,9*s,1.2);if(K.zn){c.fillStyle=K.poj;c.font='9px Bungee,Impact,sans-serif';c.textAlign='center';c.save();if((o.dir||1)<0){c.translate(2.4*s,0);c.scale(-1,1);c.translate(-2.4*s,0)}c.fillText(K.zn,2.4*s,-12.6);c.restore()}else kr(c,2.5*s,-16,2.4,K.oko,.6)}
  c.fillStyle=K.poj;c.fillRect((K.trb?-11:-6*s),-2,(K.trb?25:12*s),3.4)}else{}
 c.restore();
 c.save();c.translate(sx+Math.sin(a)*8+1.5,sy-Math.cos(a)*8.5-1);c.rotate((P[0]*.35+P[1])*RAD);c.scale(1.06,1.06);glava(c,K,t);c.restore();
 ruka(sx-4.5*s,sy+4,2,0);c.restore();BL=null}

/* ---------- koji stav ide uz koje stanje ---------- */
function stavJ(G,p,t){const S=p.st,pu=p.puc>0;
 if(G.over=='prolaz'&&S=='stoj')return ST.slavi;
 if(S=='stoj'){const b=pu?ST.puca:ST.stoj,q=b.slice();q[0]+=Math.sin(t*5)*2;q[3]+=Math.sin(t*5)*4;return q}
 if(S=='hod')return hod(p.f||0,25,9,pu?ST.puca:null);if(S=='trk')return hod(p.f||0,42,24);
 if(S=='udar'){const k=p.k,a=NIZ[k].a,c=p.cijev>0;if(c)return p.s<a?ST.najB:ST.mahS;if(k==3){const z={aperkat:[ST.cuc,ST.aperkat],noga:[ST.kolj,ST.noga],malj:[ST.zamah,ST.malj]}[G.J.kraj];return p.s<a*.8?z[0]:z[1]}return[ST.jab1,ST.jab2,ST.kuka][k]}
 if(S=='skok')return pu?ST.skokP:ST.skok;
 return{juris:ST.juris,let:ST.let,drzi:ST.drzi,koljeno:p.s<.17?ST.kolj:ST.drzi,baca:ST.baca,bol:ST.bol,pad:ST.pad,lezi:ST.lezi,ustaje:ST.ustaje,bijes:ST.bijes}[S]||ST.stoj}
function stavN(e,t){const S=e.st,V=e.V,N=e.nac||(e.sak?'saka':V.nap);
 if(S=='ide'||S=='ulaz'||S=='bira'){const ide=Math.hypot(e.vx,e.vy)>8,b=e.stit>0?ST.stit:V.nap=='metak'?ST.puca:null;if(ide)return hod(e.f||0,e.k=='k'?30:24,V.rob?4:10,b);const q=(b||ST.stoj).slice();q[0]+=Math.sin(t*4+e.id)*2;return q}
 if(S=='cilja')return{saka:ST.najS,noz:ST.najN,rez:ST.najN,juris:ST.najJ,skok:ST.cuc,metak:ST.puca,metci:ST.puca,bomba:ST.najB,rakete:ST.zamah,zraka:e.k=='Z'?ST.puca:ST.najS,kuka:ST.najB,gazi:ST.zamah}[N]||ST.stoj;
 if(S=='udar')return{saka:e.s<.24?(e.id%2?ST.jab2:ST.kuka):ST.stoj,noz:ST.jab1,rez:ST.mahS,juris:ST.juris,skok:e.z>0?ST.let:ST.cuc,metak:ST.puca,metci:ST.puca,bomba:ST.bacB,rakete:ST.najB,zraka:e.bl?ST.jab2:ST.puca,kuka:ST.jab1,gazi:ST.malj}[N]||ST.stoj;
 return{pada:ST.skok,pada2:ST.skok,bol:ST.bol,pad:ST.pad,bacen:ST.pad,lezi:ST.lezi,ustaje:ST.ustaje,drzan:ST.drzan,rusi:ST.bol}[S]||ST.stoj}
const izgled=e=>{const k=IZGLED[e.k];return Array.isArray(k)?k[e.id%k.length]:k};
function pretopi(e,cilj,dt){if(!e.pz)return e.pz=cilj.slice();const f=1-Math.exp(-dt*(e.st=='udar'||e.st=='bijes'?38:20));for(let i=0;i<12;i++)e.pz[i]+=(cilj[i]-e.pz[i])*f;return e.pz}

/* ---------- strojevi ---------- */
const kut=(c,x,y,w,h,b,r=1.4)=>obl(c,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],b,r);
const sjaj=(c,x,y,r,b,a=1)=>{c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,b);g.addColorStop(1,'#00000000');c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
function stroj(c,e,t){ // 0,0 je točka na podu ispod stroja
 BL=e.blj>0?'#fff':null;const k=e.k,d=e.dir;c.save();c.lineCap='round';
 if(k=='l'){c.translate(0,-10);c.rotate((e.vx||0)*.002);c.scale(d,1);for(const s of[-1,1]){crta(c,0,-3,s*13,-9,3,F('#4a5866'));c.fillStyle='#c8e4f066';c.beginPath();c.ellipse(s*13,-11,10*Math.abs(Math.sin(t*40+s)),1.8,0,0,TAU);c.fill()}obl(c,[[-10,-6],[8,-7],[12,-1],[7,6],[-8,6],[-12,0]],'#b8322a');kr(c,6,0,3.6,e.st=='cilja'?'#ffe04a':'#ff7a4a',1);kut(c,-4,6,7,4,'#4a5866',1)}
 else if(k=='c'){c.scale(-e.strana,1);const f=Math.sin(t*22)*5;for(const s of[-1,1])obl(c,[[-4,-14],[s*8-10,-26-f],[s*8+2,-22-f],[5,-13]],'#f4efe2',1);obl(c,[[-14,-12],[12,-14],[18,-7],[12,0],[-14,-1]],'#e0a82e');if(!BL){c.fillStyle='#b8322a';c.font='11px Bungee,Impact';c.textAlign='center';c.save();c.scale(-e.strana,1);c.fillText('?',0,-3);c.restore()}}
 else if(k=='t'){c.scale(d,1);obl(c,[[-15,0],[-11,-12],[11,-12],[15,0]],'#4a5866');kut(c,-13,-4,26,4,'#2f3a48');c.save();c.translate(0,-19);c.rotate(e.st=='cilja'?Math.sin(t*50)*.05:0);kut(c,6,-4,20,3,'#39434f',1);kut(c,6,1,20,3,'#39434f',1);kr(c,0,-1,11,'#8296a6');if(!BL){kr(c,5,-2,3.6,e.st=='cilja'?'#ffe04a':'#ff3b2e',1)}c.restore()}
 else if(k=='K'){kut(c,-52,-20,104,18,'#2b323e');for(let i=0;i<6;i++)kr(c,-43+i*17,-10,7,'#4a5464',1.2);for(let i=0;i<6;i++)kr(c,-43+i*17,-10,2.4,'#c9a24a',0);
  obl(c,[[-46,-20],[-46,-62],[-34,-74],[48,-74],[48,-20]],'#e0962a');if(!BL){c.save();c.beginPath();c.rect(-46,-32,94,12);c.clip();for(let i=-5;i<9;i++)obl(c,[[i*14,-20],[i*14+7,-20],[i*14+17,-32],[i*14+10,-32]],'#1a1c26',0);c.restore()}
  obl(c,[[-44,-74],[-40,-116],[14,-116],[22,-74]],'#c97a1c');obl(c,[[-38,-80],[-35,-110],[-2,-110],[-2,-80]],'#122236');if(!BL){const b=e.hp<e.mhp*.5?'#ff3b2e':'#5dffa0';sjaj(c,-22,-95,22,b,.8);c.fillStyle=b;c.beginPath();c.moveTo(-33,-100);c.lineTo(-22,-95);c.lineTo(-33,-91);c.fill();c.beginPath();c.moveTo(-8,-100);c.lineTo(-18,-95);c.lineTo(-8,-91);c.fill()}
  kut(c,-60,-58,18,8,'#39434f');kut(c,-66,-60,8,12,'#1c222e');crta(c,20,-110,34,-150,10,OB);crta(c,20,-110,34,-150,7,F('#e0962a'));crta(c,34,-150,-120,-176,10,OB);crta(c,34,-150,-120,-176,7,F('#e0962a'));for(let i=0;i<9;i++)crta(c,30-i*17,-150-i*2.9,20-i*17,-155-i*2.8,1.4,OB)}
 else if(k=='T'){c.scale(d,1);if(e.st=='cilja')c.translate(Math.sin(t*70)*1.5,0);for(let i=0;i<5;i++)kr(c,-42+i*21,-9,9,'#39434f');for(let i=0;i<5;i++){c.save();c.translate(-42+i*21,-9);c.rotate(e.x*.1);kut(c,-5,-1,10,2,'#c9a24a',0);c.restore()}
  obl(c,[[-58,-14],[-56,-36],[-20,-42],[38,-40],[62,-24],[58,-14]],'#8a3a2a');obl(c,[[-40,-40],[-34,-60],[14,-60],[26,-40]],'#a84a34');kut(c,-26,-56,30,8,'#122236');if(!BL){const b=e.hp<e.mhp*.5?'#ff3b2e':'#48d8ff';c.fillStyle=b;c.fillRect(-22+Math.sin(t*2)*4,-54,16,4);sjaj(c,-12,-52,18,b,.7)}
  for(const y of[-34,-24]){kut(c,30,y,28,8,'#5a6478');kr(c,58,y+4,4.6,'#ffd23f',1)}if(!BL){c.fillStyle='#f4efe2';c.beginPath();c.moveTo(26,-20);for(let i=0;i<6;i++){c.lineTo(29+i*6,-14);c.lineTo(32+i*6,-20)}c.fill();c.fillStyle='#f4efe2';c.font='12px Bungee,Impact';c.save();if(d<0){c.scale(-1,1);c.fillText('T-1',18,-22)}else c.fillText('T-1',-44,-22);c.restore()}
  if(e.st=='omam')for(let i=0;i<3;i++)kr(c,Math.cos(t*6+i*2.1)*26-8,-72+Math.sin(t*6+i*2.1)*6,3,'#ffe04a',1)}
 else if(k=='J'){c.translate(0,-18);c.rotate(d*.06+(e.vx||0)*.0009);c.scale(d,1);obl(c,[[-20,-8],[-78,-14],[-80,-8],[-20,8]],'#33406a');obl(c,[[-72,-10],[-88,-32],[-78,-32],[-64,-11]],'#d8352f');c.fillStyle='#c8e4f055';c.beginPath();c.ellipse(-80,-14,3,14*Math.abs(Math.sin(t*37)),0,0,TAU);c.fill();
  obl(c,[[-30,-14],[-8,-24],[24,-22],[46,-4],[42,10],[10,18],[-26,12]],'#46588e');obl(c,[[14,-19],[25,-18],[42,-4],[24,2],[12,-2]],'#8fe4ff');obl(c,[[-14,8],[14,12],[12,20],[-14,17]],'#2a3354');kut(c,8,18,34,5,'#22283c',1.2);if(!BL){c.fillStyle='#ffd23f';c.fillRect(-22,-4,26,4);kr(c,30,8,3,'#ff3b2e',.8);c.fillStyle='#fff8';c.fillRect(20,-14,10,2)}
  crta(c,-2,-23,-2,-32,4,F('#22283c'));const w=72*Math.cos(t*30);c.fillStyle='#d8ecf450';c.beginPath();c.ellipse(-2,-33,72,5,0,0,TAU);c.fill();crta(c,-2-w,-33,-2+w,-33,2.4,F('#22283c'));if(e.hp<e.mhp*.5)for(let i=0;i<3;i++){const u=(t*1.4+i*.33)%1;c.globalAlpha=(1-u)*.5;kr(c,-24-u*40,-16-u*26,5+u*9,'#3a3440',0);c.globalAlpha=1}}
 c.restore();BL=null}
function klijesta(c,e,t){BL=e.blj>0?'#fff':null;const o=e.zap||e.st=='pada'?.2:1;c.lineCap='round';crta(c,0,-34,0,-34-Math.max(20,176-e.kz),3,F('#1a1f2c'));kut(c,-12,-44,24,14,'#e0962a');for(const s of[-1,1]){c.beginPath();c.moveTo(s*8,-32);c.quadraticCurveTo(s*(20+o*8),-20,s*(8+o*7),0);c.strokeStyle=OB;c.lineWidth=9;c.stroke();c.strokeStyle=F('#8a94a4');c.lineWidth=6;c.stroke()}if(e.zap&&!BL)sjaj(c,0,-24,34,'#ffe04a',.35+.2*Math.sin(t*12));BL=null}
