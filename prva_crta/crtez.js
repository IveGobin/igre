'use strict';
/* Osnovno crtanje u kosom pogledu, svjetlo dolazi slijeva. */
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mij=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const svj=(h,f)=>f<0?mij(h,'#15130f',-f):mij(h,'#fff6e0',f),pro=(h,a)=>{const p=hex(h);return`rgba(${p[0]},${p[1]},${p[2]},${a})`};
function lik(g,t,f,s,w=1){g.beginPath();t.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function crta(g,t,b,w){g.strokeStyle=b;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();t.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
function uTlu(g,fn,z=0){g.save();g.translate(0,-z);g.transform(T,TV,-T,TV,0,0);fn(g);g.restore()}
/* kvadar okrenut za kut a (u ravnini tla); o.sk sužava vrh, o.px pomiče vrh prema naprijed */
function blok(g,x,y,z,d,w,h,a,b,o={}){
  const c=Math.cos(a),s=Math.sin(a),K=[[-1,-1],[1,-1],[1,1],[-1,1]],q=o.sk??1,P=(k,t)=>{const A=k[0]*d/2*(t?q:1)+(t?o.px||0:0),B=k[1]*w/2*(t?q:1);return iso(x+A*c-B*s,y+A*s+B*c,t?z+h:z)};
  const G=K.map(k=>P(k,1)),D=K.map(k=>P(k,0)),N=[[0,-1],[1,0],[0,1],[-1,0]];
  for(let i=0;i<4;i++){const j=(i+1)%4,nx=N[i][0]*c-N[i][1]*s,ny=N[i][0]*s+N[i][1]*c;if(nx+ny<=.01)continue;lik(g,[G[i],G[j],D[j],D[i]],svj(b,-.3-.28*(nx-ny)*.7))}
  lik(g,G,o.vrh||svj(b,.12),o.rub,.8);return G}
function valjak(g,x,y,z,r,h,b,o={}){const[X,Y]=iso(x,y,z),q=r*T*1.414,w=(o.r2??r)*T*1.414,k=g.createLinearGradient(X-q,0,X+q,0);k.addColorStop(0,svj(b,-.12));k.addColorStop(.3,svj(b,.16));k.addColorStop(1,svj(b,-.5));
  g.fillStyle=k;g.beginPath();g.moveTo(X-w,Y-h);g.lineTo(X-q,Y);g.ellipse(X,Y,q,q/2,0,Math.PI,0,true);g.lineTo(X+w,Y-h);g.ellipse(X,Y-h,w,w/2,0,0,Math.PI);g.fill();g.fillStyle=o.vrh||svj(b,.1);g.beginPath();g.ellipse(X,Y-h,w,w/2,0,0,7);g.fill()}
function grumen(g,R,x,y,w,h,b,n=9){                     // krošnja od mrlja i listova
  g.fillStyle=svj(b,-.5);g.beginPath();g.ellipse(x+w*.06,y+h*.1,w*.52,h*.55,0,0,7);g.fill();
  for(let i=0;i<n;i++){const a=R()*6.28,d=Math.sqrt(R())*.34,X=x+Math.cos(a)*w*d,Y=y+Math.sin(a)*h*d,q=(.15+R()*.1)*w,l=-(X-x)/w-(Y-y)/h;g.fillStyle=svj(b,Math.max(-.42,Math.min(.24,l*.7)));g.beginPath();g.ellipse(X,Y,q,q*.82*h/w,0,0,7);g.fill()}
  for(let i=0;i<w*h*.16;i++){const a=R()*6.28,d=Math.sqrt(R())*.53,X=x+Math.cos(a)*w*d,Y=y+Math.sin(a)*h*d,l=-(X-x)/w-(Y-y)/h+(R()-.5)*.5;g.fillStyle=svj(b,Math.max(-.55,Math.min(.5,l)));g.globalAlpha=.8;g.beginPath();g.ellipse(X,Y,.8+R()*1.3,.6+R()*.7,R()*3,0,7);g.fill()}g.globalAlpha=1}
function sjena(g,x,y,w,d,a=.3){uTlu(g,g=>{const k=g.createLinearGradient(x,0,x+d,0);k.addColorStop(0,`rgba(20,22,10,${a})`);k.addColorStop(1,'rgba(20,22,10,0)');g.fillStyle=k;g.beginPath();g.moveTo(x-w,y-w);g.lineTo(x+d,y-w*.5);g.lineTo(x+d,y+w*.8);g.lineTo(x-w,y+w);g.fill()})}
const platno=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const ceste=(g,K,w,b,a=1)=>{g.globalAlpha=a;g.strokeStyle=b;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();K.L.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.globalAlpha=1};

/* ---- kuća s krovom na dvije vode ---- */
function kuca(g,w,d,h,kr,zid,krov,o={}){
  blok(g,0,0,0,w+.07,d+.07,4,0,'#7d776a');blok(g,0,0,3,w,d,h-3,0,zid);const R=sjeme(Math.round(w*100+h+kr)),a=w/2+.06,b=d/2+.08,A=iso(-a,b,h-2),B=iso(a,b,h-2),C=iso(a,0,h+kr),D=iso(-a,0,h+kr),E=iso(a,-b,h-2);
  const S=(x,z)=>iso(x,d/2,z),Z=(y,z)=>iso(w/2,y,z);
  for(let i=0;i<(w*d*70|0);i++){const l=R()<.6,p=l?S((R()-.5)*(w-.1),5+R()*(h-10)):Z((R()-.5)*(d-.1),5+R()*(h-10)),e=l?1.6:-1.6;g.strokeStyle=svj(zid,l?(R()<.5?.16:-.34):(R()<.5?-.3:-.62));g.globalAlpha=.55;g.lineWidth=1.2;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+3.2,p[1]+e);g.stroke()}g.globalAlpha=1;
  lik(g,[Z(d/2,h-1),Z(-d/2,h-1),Z(0,h+kr-3)],svj(zid,-.42));{const p=Z(.03,h+kr*.38);g.fillStyle='#1d2328';g.beginPath();g.ellipse(p[0],p[1],3,4.4,0,0,7);g.fill();g.strokeStyle='#b7ad98';g.lineWidth=1;g.stroke()}
  lik(g,[S(-w/2,h-2),S(w/2,h-2),S(w/2,h-7),S(-w/2,h-7)],'rgba(20,16,10,.32)');
  const k=g.createLinearGradient(0,D[1],0,B[1]);k.addColorStop(0,svj(krov,.2));k.addColorStop(1,svj(krov,-.12));lik(g,[A,B,C,D],k);
  const n=9,P=(s,t)=>[A[0]+(D[0]-A[0])*t+(B[0]-A[0])*s,A[1]+(D[1]-A[1])*t+(B[1]-A[1])*s],m=Math.round(w*13);   // crjepovi
  for(let i=0;i<n;i++){crta(g,[P(0,i/n),P(1,i/n)],pro(svj(krov,-.45),.6),1);for(let j=0;j<m;j++){const s=(j+(i%2?.5:0))/m;if(s>1)continue;if(R()<.16){lik(g,[P(s,i/n),P(Math.min(1,s+1/m),i/n),P(Math.min(1,s+1/m),(i+1)/n),P(s,(i+1)/n)],pro(R()<.5?svj(krov,.35):svj(krov,-.4),.45))}crta(g,[P(s,i/n),P(s,(i+1)/n)],pro(svj(krov,-.5),.35),.7)}}
  crta(g,[B,C,E],svj(krov,-.5),2.4);crta(g,[D,C],svj(krov,.4),2.4);crta(g,[A,B],svj(krov,-.5),1.6);crta(g,[[B[0]-3,B[1]-1],[B[0]-3,B[1]+h-8]],'#3f4245',1.4);
  const pr=(x,y,l,f)=>{const p=S(x,y),q=(a,c)=>[p[0]+a,p[1]+a/2-c];lik(g,[q(-4.5,0),q(-.6,0),q(-.6,f),q(-4.5,f)],o.skure||'#4f6b52');lik(g,[q(l+.6,0),q(l+4.5,0),q(l+4.5,f),q(l+.6,f)],o.skure||'#4f6b52');lik(g,[q(0,0),q(l,0),q(l,f),q(0,f)],'#26313c','#ece3cc',1.2);lik(g,[q(1,f-1),q(l-1,f-1),q(1,3)],'rgba(150,190,205,.45)');crta(g,[q(l/2,0),q(l/2,f)],'#ece3cc',.9);crta(g,[q(0,f/2),q(l,f/2)],'#ece3cc',.9);crta(g,[q(-1.5,-1),q(l+1.5,-1)],'#d9cfb6',1.8);for(let i=0;i<4;i++){g.fillStyle=['#c8433a','#e9b44a','#5f7c3c'][(i+l|0)%3];g.beginPath();g.arc(q(i*l/3,0)[0],q(i*l/3,0)[1]-1,1.5,0,7);g.fill()}};
  for(const q of o.proz||[[-w*.4,h*.35],[w*.2,h*.35]])pr(q[0],q[1],9,10);
  {const p=S(-w*.06,0),q=(a,c)=>[p[0]+a,p[1]+a/2-c],f=h*.6;lik(g,[q(-1,0),q(9.5,0),q(9.5,f+1.5),q(-1,f+1.5)],'#d9cfb6');lik(g,[q(0,0),q(8.5,0),q(8.5,f),q(0,f)],'#5a3b26');crta(g,[q(4.2,1),q(4.2,f-1)],'#3f2817',.8);g.fillStyle='#d9b45a';g.beginPath();g.arc(q(7,f*.45)[0],q(7,f*.45)[1],.9,0,7);g.fill();lik(g,[q(-2,0),q(10,0),[q(10,0)[0]-5,q(10,0)[1]+3],[q(-2,0)[0]-5,q(-2,0)[1]+3]],'#a39c8c')}
  const p=Z(d*.12,h*.35);lik(g,[p,[p[0]+9,p[1]-4.5],[p[0]+9,p[1]-14.5],[p[0],p[1]-10]],'#1b2127','#b7ad98',1);crta(g,[[p[0]+4.5,p[1]-2.2],[p[0]+4.5,p[1]-12.2]],'#b7ad98',.8);
  if(o.brsljan)for(let i=0;i<70;i++){const t=R(),q=S(-w/2+t*w*.34,R()*R()*(h-3));g.fillStyle=['#4c6b34','#5f7f3d','#3b5529'][i%3];g.beginPath();g.arc(q[0],q[1],1.3+R()*1.5,0,7);g.fill()}}
const RUCNO={
kuca(g,R,i){const z=['#b5664a','#d8ccb2','#a95a42','#c9b48f'][i],k=['#6d4534','#8a4a36','#4f5358','#7a4a38'][i];kuca(g,1.55,1.05,28,26,z,k,{brsljan:i%3==0,skure:['#4f6b52','#5c7690','#7a3f35','#6d6a4a'][i]});blok(g,-.45,-.12,40,.18,.18,22,0,'#8f5240');if(i%2)valjak(g,.62,.72,0,.13,13,'#7a5a38')},
crkva(g,R){kuca(g,1.5,.9,32,30,'#a9a190','#4c5258',{proz:[[-.5,12],[-.1,12],[.3,12]]});blok(g,-.72,0,0,.56,.56,70,0,'#b3ab99');const p=iso(-.72,0,70),l=iso(-1.02,.3,70),b=iso(-.42,.3,70),d=iso(-.42,-.3,70),v=iso(-.72,0,124);lik(g,[l,b,v],'#5b636a');lik(g,[b,d,v],'#353b41');crta(g,[v,[v[0],v[1]-12]],'#2f2f2c',1.6);crta(g,[[v[0]-3,v[1]-8],[v[0]+3,v[1]-8]],'#2f2f2c',1.6);g.fillStyle='#24282c';const q=iso(-.8,.28,48);g.beginPath();g.ellipse(q[0]+3,q[1],4,7,0,0,7);g.fill();const s=iso(-.55,.28,30);g.fillStyle='#e8dfc6';g.beginPath();g.ellipse(s[0]-4,s[1]-8,5,6.4,.2,0,7);g.fill();crta(g,[[s[0]-4,s[1]-8],[s[0]-4,s[1]-12]],'#222',1);crta(g,[[s[0]-4,s[1]-8],[s[0]-1.4,s[1]-6.6]],'#222',1);for(let i=0;i<60;i++){const u=R()<.5,z=4+R()*62,o=(R()-.5)*.5,P=u?iso(-.72+o,.28,z):iso(-.44,o,z);crta(g,[P,[P[0]+4,P[1]+(u?2:-2)]],u?'rgba(70,64,52,.45)':'rgba(30,28,22,.4)',1)}for(let z=40;z<66;z+=26){crta(g,[iso(-1.01,.29,z),iso(-.43,.29,z),iso(-.43,-.29,z)],'rgba(235,228,208,.55)',1.6)}},
mlin(g){valjak(g,0,0,0,.42,58,'#c7b596',{r2:.28});valjak(g,0,0,58,.31,18,'#5b4536',{r2:.1});g.fillStyle='#4a3020';g.fillRect(-5,2,10,16);for(let i=0;i<90;i++){const z=2+(i*7.3)%54,w=24-z*.15,x=((i*37)%100/100-.5)*2*w*.92;crta(g,[[x,-z+Math.sqrt(1-(x/w)**2)*w*.45],[x+4,-z+Math.sqrt(1-(x/w)**2)*w*.45]],i%2?'rgba(90,76,52,.3)':'rgba(250,240,212,.35)',1)}for(const[x,y]of[[-16,-20],[6,-38]]){g.fillStyle='#efe6d0';g.fillRect(x-1,y-1,9,11);g.fillStyle='#2b3440';g.fillRect(x,y,7,9);g.fillStyle='#efe6d0';g.fillRect(x+3,y,1,9)}g.strokeStyle='#8b6a44';g.lineWidth=2;g.beginPath();g.ellipse(0,-12,31,13,0,.1,3.04);g.stroke();for(let i=0;i<9;i++){const a=.2+i*.34;crta(g,[[Math.cos(a)*31,-12+Math.sin(a)*13],[Math.cos(a)*31,-19+Math.sin(a)*13]],'#8b6a44',1.5)}},
drvo(g,R,i){crta(g,[[0,5],[1,-18]],'#3f2f20',5.6);crta(g,[[-1,4],[0,-18]],'#7a6044',2);crta(g,[[0,-10],[9,-20]],'#4b3826',2.4);crta(g,[[-3,6],[0,2],[4,6]],'#54402c',2);grumen(g,R,0,-33,42+i*3,40+i*2,['#5f7a38','#6f8440','#4f6d38','#7d8540'][i],15)},
gaj(g,R,i){for(const[x,y,s]of[[0,-22,.9],[-32,-4,1],[30,-2,.95],[2,14,1.05]]){crta(g,[[x,y+8],[x,y-10]],'#4d3a28',5);grumen(g,R,x,y-25*s,44*s,40*s,['#58743a','#4c6a38','#6a7f3c','#5d7038'][(i+(x>0))%4],13)}},
grm(g,R,i){grumen(g,R,-5,-4,26,17,'#64803c',8);if(i%2)grumen(g,R,13,3,18,12,'#738a44',6)},
bala(g,R,i){for(const[x,y]of i%2?[[-.16,-.1],[.2,.14]]:[[0,0]]){const p=iso(x,y);g.fillStyle='#c9a24e';g.beginPath();g.ellipse(p[0]+9,p[1]-8,8,9.5,.25,0,7);g.fill();g.fillStyle='#b08a3c';g.fillRect(p[0]-9,p[1]-18,17,19);g.fillStyle='#e0bd6a';g.beginPath();g.ellipse(p[0]-9,p[1]-8.5,7.5,9.5,.25,0,7);g.fill();g.strokeStyle='#a47e35';g.lineWidth=1;g.beginPath();g.ellipse(p[0]-9,p[1]-8.5,4,5,.25,0,7);g.stroke()}},
ograda(g){for(let i=0;i<4;i++){const p=iso(-.42+i*.28,0);crta(g,[p,[p[0],p[1]-14]],'#7a5f40',3)}for(const z of[5,11])crta(g,[iso(-.48,0,z),iso(.48,0,z)],'#94754e',2.2)},
kamion(g){vozilo(g,0,0,.9,'kamion')},
stup(g){crta(g,[[0,2],[0,-84]],'#3f3122',4);crta(g,[[-.8,2],[-.8,-84]],'#7a6244',1.6);for(const[y,w]of[[-80,12],[-71,9]]){crta(g,[[-w,y-w/2],[w,y+w/2]],'#5b4630',2.6);for(const s of[-1,1]){g.fillStyle='#dfe6e2';g.beginPath();g.arc(s*w*.85,y+s*w*.42-3,1.9,0,7);g.fill()}}crta(g,[[-5,0],[0,-16]],'#54412c',2)},
zivica(g,R){for(let i=0;i<4;i++){const p=iso(-.36+i*.24,0);grumen(g,R,p[0],p[1]-8,19,19,'#54703a',6)}},
zidic(g,R){for(let j=0;j<3;j++)for(let i=0;i<7;i++){const p=iso(-.46+(i+(j%2?.5:0))*.145,.02,j*5);g.fillStyle=['#8f897a','#a29b8a','#7c7769'][Math.floor(R()*3)];g.beginPath();g.ellipse(p[0],p[1]-3,5.2,3.4,.45,0,7);g.fill();g.strokeStyle='rgba(40,36,28,.5)';g.lineWidth=.8;g.stroke()}},
bunar(g,R){valjak(g,0,0,0,.24,12,'#9a9384');valjak(g,0,0,12,.18,.5,'#1b2a30',{vrh:'#1b2a30'});crta(g,[[-14,-8],[-14,-34]],'#5f4830',2.6);crta(g,[[14,-8],[14,-34]],'#5f4830',2.6);crta(g,[[-14,-26],[14,-26]],'#7a5f40',2.4);crta(g,[[0,-26],[0,-16]],'#c9b88a',1);lik(g,[[-22,-31],[14,-38],[22,-31],[-13,-24]],'#7c4a38');lik(g,[[-22,-31],[-13,-24],[22,-31],[22,-29],[-13,-21]],'#4d2c20')},
kola(g){const t=(x,y,r)=>{const p=iso(x,y,r);g.strokeStyle='#4a3622';g.lineWidth=2.4;g.beginPath();g.ellipse(p[0],p[1],r*.8,r,0,0,7);g.stroke();for(let i=0;i<4;i++){const a=i*.785;crta(g,[[p[0]-Math.cos(a)*r*.75,p[1]-Math.sin(a)*r],[p[0]+Math.cos(a)*r*.75,p[1]+Math.sin(a)*r]],'#6b5033',1.1)}};t(0,-.24,9);blok(g,0,0,9,.9,.42,7,0,'#8a6a42');const R=sjeme(3);grumen(g,R,0,-24,38,17,'#c5a24f',9);t(0,.24,9);crta(g,[iso(.45,.1,9),iso(.9,.1,1)],'#6b5033',2.4)},
putokaz(g){crta(g,[[0,2],[0,-40]],'#6b5337',3.6);const p=(y,s,t)=>{lik(g,[[s*-4,y],[s*46,y],[s*52,y+5],[s*46,y+10],[s*-4,y+10]],'#e8dfc6','#5a4a30',1);g.fillStyle='#2c261b';g.font='700 7.5px sans-serif';g.textAlign='center';g.fillText(t,s*22,y+7.8)};p(-40,-1,'DUNKERQUE');p(-26,1,'FURNES')},
rublje(g){for(const x of[-.44,.44]){const p=iso(x,0);crta(g,[p,[p[0],p[1]-26]],'#6b5337',2.4)}const A=iso(-.44,0,25),B=iso(.44,0,25);g.strokeStyle='#d8d0ba';g.lineWidth=.9;g.beginPath();g.moveTo(...A);g.quadraticCurveTo(0,5-25,...B);g.stroke();['#efe8d8','#8fa6b8','#efe8d8','#b85a4a'].forEach((b,i)=>{const t=.16+i*.2,X=A[0]+(B[0]-A[0])*t,Y=A[1]+(B[1]-A[1])*t+4*Math.sin(t*3.14);lik(g,[[X,Y],[X+8,Y+4],[X+8,Y+15],[X,Y+11]],b);lik(g,[[X+6,Y+3],[X+8,Y+4],[X+8,Y+15],[X+6,Y+14]],svj(b,-.25))})},
olupina(g,R){g.fillStyle='rgba(30,24,16,.5)';g.beginPath();g.ellipse(0,0,42,20,0,0,7);g.fill();vozilo(g,0,0,.5,'kamion',{boja:'#3a342c'});for(let i=0;i<50;i++){g.fillStyle=['rgba(28,24,20,.55)','rgba(104,62,38,.28)'][i%2];g.beginPath();g.arc((R()-.5)*50,-6-R()*24,1+R()*4,0,7);g.fill()}},
camac(g,R,i){g.save();g.rotate(i%2?.3:-.25);lik(g,[[-34,-7],[30,-9],[38,-12],[24,7],[-26,8]],'#6d4630');lik(g,[[-34,-7],[30,-9],[38,-12],[26,-2],[-26,1]],'#b98a58');lik(g,[[-28,-5],[28,-7],[22,-3],[-23,-1]],'#4a3220');for(const x of[-14,4,18])crta(g,[[x,-7],[x-2,0]],'#a57a4c',2.4);g.restore()},
sanduci(g){blok(g,-.16,-.1,0,.4,.3,11,.1,'#8b7a4c');blok(g,.2,.16,0,.34,.28,9,-.2,'#7a6c44');blok(g,-.14,-.08,11,.34,.26,9,.3,'#94834f')},
sator(g,R,i){const a=.8,b=.55,v=36,A=iso(-a,b),B=iso(a,b),C=iso(a,0,v),D=iso(-a,0,v),E=iso(a,-b);lik(g,[B,E,C],'#4b4a30');lik(g,[iso(a,.2),iso(a,-.2),iso(a,0,v*.7)],'#23231a');lik(g,[A,B,C,D],'#8a8458');crta(g,[D,C],'#a9a272',2);for(let k=1;k<5;k++){const t=k/5;crta(g,[[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],[D[0]+(C[0]-D[0])*t,D[1]+(C[1]-D[1])*t]],k%2?'rgba(50,48,28,.4)':'rgba(210,204,160,.3)',1.2);const q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];crta(g,[q,[q[0]-9,q[1]+9]],'#d8cfae',.8);crta(g,[[q[0]-9,q[1]+10],[q[0]-9,q[1]+6]],'#4a3a24',1.6)}crta(g,[B,[B[0]+5,B[1]+8]],'#d8cfae',.8);crta(g,[E,[E[0]+11,E[1]+3]],'#d8cfae',.8);if(i%2){const p=iso(-.1,.28,v*.5);g.fillStyle='#f2ece0';g.beginPath();g.ellipse(p[0],p[1],10,10,0,0,7);g.fill();g.fillStyle='#b8322a';g.fillRect(p[0]-2,p[1]-7,4,14);g.fillRect(p[0]-7,p[1]-2,14,4)}}
};
/* ---- ljudi i strojevi ---- */
function vojnik(g,X,Y,o){              // o: boja, kaciga, korak (radijani), smjer, puca, obod (britanska kaciga), cin, sjedi
  const k=o.stoji?0:Math.sin(o.kor)*4,s=o.smj,b=o.boja,y=Y-(o.stoji?0:Math.abs(Math.cos(o.kor))*1.2)+(o.sjedi?5:0);
  g.fillStyle='rgba(20,20,10,.34)';g.beginPath();g.ellipse(X+2.5,Y+.3,7.5,3.2,0,0,7);g.fill();
  const nog=(dx,kk,f)=>{const st=o.sjedi?[X+dx+s*6,Y]:[X+dx+kk,Y-.6],ko=o.sjedi?[X+dx+s*5,y-9]:[X+dx+kk*.3+s*.8,y-4.6];crta(g,[[X+dx,y-8.5],ko],svj(b,f),3.1);crta(g,[ko,st],o.obod?svj(b,f-.1):'#2a2622',2.7);crta(g,[st,[st[0]+s*1.7,st[1]+.2]],'#221c17',2.3)};
  nog(-1.2,k,-.45);nog(1.2,-k,-.28);
  g.fillStyle=svj(b,-.36);g.fillRect(X-s*5.6-1.9,y-17.5,4.2,7.4);g.fillStyle=svj(b,-.1);g.fillRect(X-s*5.6-1.9,y-17.5,4.2,2.3);crta(g,[[X-s*3.6,y-8.6],[X-s*4.6,y-6]],o.obod?'#8a7a4c':'#3a3a2e',2.6);
  const q=g.createLinearGradient(X-5,0,X+5,0);q.addColorStop(0,svj(b,.2));q.addColorStop(.55,b);q.addColorStop(1,svj(b,-.34));g.fillStyle=q;g.beginPath();g.ellipse(X,y-13.2,4.5,6.3,0,0,7);g.fill();g.fillRect(X-4.1,y-12,8.2,4.6);
  crta(g,[[X-3,y-18],[X+2.6,y-9.5]],o.obod?'#cbbb86':'#1f1e1a',1);crta(g,[[X-4,y-9.4],[X+4,y-9.4]],o.obod?'#cbbb86':'#1f1e1a',1.3);g.fillStyle=o.obod?'#b9a870':'#2b2923';g.fillRect(X-3,y-10.6,2,2.1);g.fillRect(X+1.2,y-10.6,2,2.1);
  const pu=o.puca?-2.8:0;if(!o.bezp){crta(g,[[X-s*4.4,y-10+pu*.3],[X+s*1.5,y-12+pu*.6]],'#6a4526',2.3);crta(g,[[X+s*1,y-11.9+pu*.6],[X+s*10.5,y-13.4+pu]],'#26231f',1.3)}
  crta(g,[[X+s*1,y-16.4],[X+s*3.6,y-12.6+pu*.7]],svj(b,-.14),2.6);crta(g,[[X-s*2.4,y-16],[X-s*.4,y-11.6]],svj(b,.06),2.5);g.fillStyle='#d9a983';g.beginPath();g.arc(X+s*4.4,y-12.5+pu*.8,1.2,0,7);g.arc(X-s*.1,y-11.3,1.2,0,7);g.fill();
  g.fillStyle='#c8946d';g.fillRect(X-1.2,y-19,2.4,2.4);g.fillStyle='#dfb18b';g.beginPath();g.arc(X+s*.8,y-20.5,2.9,0,7);g.fill();g.fillStyle='#4a2f20';g.fillRect(X+s*2-.5,y-20.9,1,1);
  const K=o.kaciga;if(o.cin){g.fillStyle=svj(K,-.1);g.beginPath();g.ellipse(X,y-23.4,4.6,2.7,0,0,7);g.fill();g.fillStyle='#1d1c19';g.beginPath();g.ellipse(X+s*2.4,y-21.9,3,1,0,0,7);g.fill();g.fillStyle='#d8d2bd';g.fillRect(X+s*1.5-.6,y-24,1.2,1.2)}
  else{const e=g.createLinearGradient(X-4,0,X+5,0);e.addColorStop(0,svj(K,.28));e.addColorStop(.5,K);e.addColorStop(1,svj(K,-.4));g.fillStyle=e;g.beginPath();g.ellipse(X,y-22,4.6,o.obod?3.1:4.1,0,Math.PI,6.283);g.ellipse(X,y-21.9,o.obod||5,o.obod?1.8:1.3,0,0,Math.PI);g.fill();if(!o.obod){g.fillStyle=svj(K,-.25);g.fillRect(X-s*4.4-1,y-22,2.2,2.7)}g.fillStyle=pro(svj(K,.6),.6);g.beginPath();g.ellipse(X-1.5,y-24,1.6,.7,-.4,0,7);g.fill()}}
function cijev(g,x,y,z,a,l,w,b){const P=iso(x,y,z),Q=iso(x+Math.cos(a)*l,y+Math.sin(a)*l,z+1);crta(g,[P,Q],svj(b,-.5),w+1.4);crta(g,[[P[0],P[1]-.8],[Q[0],Q[1]-.8]],svj(b,.1),w*.6);return Q}
function kriz(g,X,Y,s=1){g.fillStyle='#ece6d4';g.fillRect(X-5*s,Y-2.2*s,10*s,4.4*s);g.fillRect(X-2.2*s,Y-5*s,4.4*s,10*s);g.fillStyle='#1c1c1a';g.fillRect(X-5*s,Y-1.1*s,10*s,2.2*s);g.fillRect(X-1.1*s,Y-5*s,2.2*s,10*s)}
/* motocikl s prikolicom; svi dijelovi su u prostoru pa vrijede za svaki smjer. f = naprijed, b = desno, z = visina */
function motor(g,x,y,a,o={}){const U=iso(x,y);g.save();g.translate(...U);g.scale(.88,.88);g.translate(-U[0],-U[1]);motor0(g,x,y,a,o);g.restore()}
function motor0(g,x,y,a,o){
  const c=Math.cos(a),s=Math.sin(a),t=o.t||0,b=o.boja||'#747968',tam='#25241f',B=-.13,S=.2,skok=Math.sin(t*2.3)*.6,bliz=c-s>0,prema=c+s>0;
  const P=(f,q,z)=>iso(x+f*c-q*s,y+f*s+q*c,z),L=(t,f,w)=>crta(g,t.map(p=>P(...p)),f,w),PL=(t,f,r,w)=>lik(g,t.map(p=>P(...p)),f,r,w),sj=(nf,nb)=>-.14-.2*((nf*c-nb*s)-(nf*s+nb*c));
  const kolo=(f,q,r)=>{const R=r/58,K=(m,d)=>{const p=[];for(let i=0;i<18;i++){const u=i/18*6.283;p.push([f+Math.cos(u)*R*m,q+d,r+Math.sin(u)*r*m])}return p},v=bliz?.022:-.022;
    PL(K(1,-v),'#12110f','#12110f',1.5);PL(K(1,v),'#2a2823','#3d3a33',.9);PL(K(.7,v),'#55523f');
    for(let i=0;i<5;i++){const u=i*.628-t*1.3,e=[Math.cos(u)*R*.68,Math.sin(u)*r*.68];L([[f+e[0],q+v,r+e[1]],[f-e[0],q+v,r-e[1]]],'#a29c86',.7)}
    PL(K(.24,v*1.3),svj(b,-.1),'#1d1c18',.7)};
  const blatobran=(f,q,r,od,do_)=>{const R=(r+2)/58,G=[],D=[];for(let i=0;i<=8;i++){const u=od+(do_-od)*i/8;G.push([f+Math.cos(u)*R,q-.045,r+Math.sin(u)*(r+2)]);D.push([f+Math.cos(u)*R,q+.045,r+Math.sin(u)*(r+2)])}
    PL([...G,...D.reverse()],svj(b,.06),svj(b,-.45),.7);const e=bliz?D.reverse():G;L(e,svj(b,-.3),1.5)};
  /* glava s kacigom i naočalama, okrenuta prema naprijed */
  const glava=(f,q,z)=>{const[X,Y]=P(f,q,z),dx=(c-s)*1.5,dy=(c+s)*.7,k='#565d4c';g.fillStyle='#b98560';g.fillRect(X-1.3,Y+1.2,2.6,3);g.fillStyle='#dfb18b';g.beginPath();g.ellipse(X+dx*.5,Y+dy*.4,2.9,3.1,0,0,7);g.fill();
    if(prema||Math.abs(c-s)>1){crta(g,[[X+dx*1.2-1.7,Y+dy*.5],[X+dx*1.2+1.7,Y+dy*.5]],'#1e1d1a',1.7);g.fillStyle='#9fc0c4';g.fillRect(X+dx*1.2-1.3,Y+dy*.5-.5,.9,.9);g.fillRect(X+dx*1.2+.5,Y+dy*.5-.5,.9,.9)}
    const e=g.createLinearGradient(X-4,0,X+5,0);e.addColorStop(0,svj(k,.3));e.addColorStop(.5,k);e.addColorStop(1,svj(k,-.42));g.fillStyle=e;g.beginPath();g.ellipse(X,Y-1.3,4.4,4.2,0,Math.PI,6.283);g.ellipse(X,Y-1.2,5,1.4,0,0,Math.PI);g.fill();if(!prema)g.fillRect(X-4,Y-1.6,8,2.8);else g.fillRect(X-dx*1.9-1.1,Y-1.4,2.2,2.7);
    g.fillStyle='rgba(235,235,205,.5)';g.beginPath();g.ellipse(X-1.6,Y-3.6,1.5,.7,-.4,0,7);g.fill()};
  const trup=(A,C)=>{const u='#687056';L([A,C],svj(u,-.42),9.4);L([A,C],u,7.8);const p=P(...A),q=P(...C);crta(g,[[p[0]-1.9,p[1]-1],[q[0]-1.9,q[1]]],svj(u,.18),2.4);crta(g,[[p[0]-3.2,p[1]-1.2],[p[0]+3.2,p[1]-1.2]],'#1f1e1a',1.4);if(!prema){crta(g,[[q[0]-2.6,q[1]],[p[0]+2.6,p[1]-2]],'#1f1e1a',1)}};
  const ruka=(t,f)=>{L(t,svj('#687056',f),2.9);const p=P(...t[t.length-1]);g.fillStyle='#3a2f25';g.beginPath();g.arc(p[0],p[1],1.5,0,7);g.fill()};
  const noga=q=>{const k=[.06,B+q*1.1,13+skok];L([[-.13,B+q*.6,17+skok],k],svj('#687056',q>0==bliz?-.2:-.45),3.6);L([k,[0,B+q*1.15,5]],'#211c18',3.2);L([[0,B+q*1.15,4.6],[.06,B+q*1.15,4.4]],'#211c18',2.6)};
  const red=f=>f.sort((p,q)=>p[0]*(c+s)-q[0]*(c+s)).forEach(p=>p[1]());
  const dalje=bliz?-.1:.1,blize=-dalje;
  const masina=()=>{if(!o.olupina)noga(dalje);red([
    [-.36,()=>{kolo(-.34,B,7.6);blatobran(-.34,B,7.6,.5,3);if(!o.olupina){const p=P(-.47,B,11);g.fillStyle='#b3352c';g.fillRect(p[0]-1,p[1]-1,2,2)}}],
    [-.1,()=>{L([[-.34,B,7.6],[-.1,B,6],[.16,B,6],[.26,B,18]],tam,2.2);L([[-.34,B,8],[-.2,B,15],[.24,B,17]],svj(b,-.3),2.2);
      blok(g,x-.01*c-B*s,y-.01*s+B*c,4.5,.2,.09,7.5,a,'#5f5d55');for(const q of[dalje,blize]){const e=[[.04,B+q*.4,8],[.04,B+q*1.05,8]];L(e,'#2e2d29',6.2);L(e,'#8b887c',4.2);for(let i=0;i<3;i++){const u=.55+i*.2;L([[.04,B+q*u,5.6],[.04,B+q*u,10.4]],'#46443d',.7)}}
      L([[.06,B+blize*.75,5],[-.1,B+blize*.7,3.8],[-.44,B+blize*.7,4.8]],'#2c2a26',2.6);L([[-.16,B+blize*.72,4.4],[-.44,B+blize*.72,5.3]],'#8d8775',1.1);
      L([[-.3,B,17],[-.12,B,17]],'#17130f',6);L([[-.3,B,18],[-.13,B,18]],'#4d3826',3.4);
      L([[.0,B,17.5],[.19,B,18.5]],svj(b,-.45),8.6);L([[.0,B,18],[.19,B,19]],b,7);L([[.02,B,20],[.17,B,21]],svj(b,.3),2);
      blok(g,x-.3*c-(B+blize*.7)*s,y-.3*s+(B+blize*.7)*c,8.5,.17,.055,8,a,'#5d4a30');
      if(o.olupina)return;noga(blize);const tr=()=>trup([-.19,B,20+skok],[-.07,B,31+skok]),z=29.5+skok;if(prema)tr();for(const q of[dalje,blize])ruka([[-.06,B+q*.75,z],[.06,B+q*1.25,23+skok*.5],[.19,B+q*1.2,23.5]],q==blize?.04:-.3);if(!prema)tr();glava(-.03,B,38.5+skok)}],
    [.34,()=>{kolo(.38,B,7.6);blatobran(.38,B,7.6,.25,2.5);for(const q of[dalje,blize])L([[.38,B+q*.42,7.6],[.25,B+q*.42,21]],q==blize?svj(b,-.12):tam,2);
      L([[.18,B-.13,23.6],[.24,B-.07,22.6],[.24,B+.07,22.6],[.18,B+.13,23.6]],'#24221e',1.8);
      const p=P(.31,B,19.5);g.fillStyle=svj(b,-.35);g.beginPath();g.arc(p[0],p[1],3.4,0,7);g.fill();if(prema){g.fillStyle='#191815';g.beginPath();g.ellipse(p[0]+(c-s)*.9,p[1]+.5,2.5,2.7,0,0,7);g.fill();crta(g,[[p[0]+(c-s)*.9-1.4,p[1]+.5],[p[0]+(c-s)*.9+1.4,p[1]+.5]],'#f3e3a4',1.1)}
      PL([[.3,B,17.2],[.44,B,18],[.44,B,21],[.3,B,20.2]].map(p=>[p[0],p[1],p[2]-.8]),'#e9e3cf','#3b3a33',.5)}]])};
  /* prikolica: čamac sužen prema nosu */
  const R=[[-.3,.115,6,17],[-.02,.135,5,18],[.2,.11,5.5,17],[.36,.055,7.5,14],[.41,.02,9,12]];
  const ljuska=()=>{const str=q=>{for(let i=0;i<R.length-1;i++){const A=R[i],C=R[i+1];PL([[A[0],S+q*A[1],A[3]],[C[0],S+q*C[1],C[3]],[C[0],S+q*C[1],C[2]],[A[0],S+q*A[1],A[2]]],svj(b,sj(i>1?.45:0,q)),null)}};
    const v=bliz?1:-1;if(!prema){str(v)}else{str(-v);str(v)}
    if(!prema){const A=R[0];PL([[A[0],S-A[1],A[3]],[A[0],S+A[1],A[3]],[A[0],S+A[1],A[2]],[A[0],S-A[1],A[2]]],svj(b,sj(-1,0)))}else{const A=R[4];PL([[A[0],S-A[1],A[3]],[A[0],S+A[1],A[3]],[A[0],S+A[1],A[2]],[A[0],S-A[1],A[2]]],svj(b,sj(1,0)))}
    PL([...R.map(r=>[r[0],S-r[1],r[3]]),...R.slice().reverse().map(r=>[r[0],S+r[1],r[3]])],svj(b,.14),svj(b,-.35),.8);
    for(const[f,q,w]of[[.27,.02,.05],[-.25,-.05,.04]])PL([[f-w,S+q-.04,15.8+(f<0?1.5:0)],[f+w,S+q-.03,15.3+(f<0?1.7:0)],[f+w*.7,S+q+.04,15.3+(f<0?1.7:0)],[f-w,S+q+.03,15.8+(f<0?1.5:0)]],'rgba(88,70,44,.45)');
    L(R.slice(0,4).map(r=>[r[0],S+v*r[1],(r[2]+r[3])/2-1]),svj(b,-.42),.8);
    const e=[];for(let i=0;i<16;i++){const u=i/16*6.283;e.push([-.1+Math.cos(u)*.14,S+Math.sin(u)*.095,18])}PL(e,'#1a1713','#4a3826',1.8);
    const k=P(.14,S+v*.13,11.5);if(!o.olupina&&Math.abs(c-s)>.5){g.save();g.translate(k[0],k[1]);kriz(g,0,0,.5);g.restore()}};
  const mk=o.mk==null?0:Math.max(-.9,Math.min(.9,Math.atan2(Math.sin(o.mk-a),Math.cos(o.mk-a)))),mc=Math.cos(mk),ms=Math.sin(mk),W=(l,q)=>[.06+l*mc-q*ms,S+l*ms+q*mc];
  const puska=()=>{const z=25;L([[.08,S,17.5],[.08,S,z-1]],'#2b2a25',2);L([[...W(-.15,0),z-.3],[...W(-.02,0),z]],'#4f3722',2.8);L([[...W(-.03,0),z],[...W(.17,0),z+.4]],'#1f1e1b',3);L([[...W(.16,0),z+.4],[...W(.42,0),z+1]],'#33322d',2);L([[...W(.18,0),z+1],[...W(.38,0),z+1.5]],'#77746a',.7);const p=P(...W(.05,-.05),z-1.5);g.fillStyle='#3e3d33';g.beginPath();g.ellipse(p[0],p[1],2.7,2.5,0,0,7);g.fill();g.fillStyle='#85816c';g.beginPath();g.arc(p[0],p[1],.9,0,7);g.fill()};
  const strijelac=()=>{trup([-.13,S,18+skok*.5],[-.1,S,26.5+skok*.5]);for(const q of[dalje,blize])ruka([[-.09,S+q*.75,25.5+skok*.5],[0,S+q*.95,21.5],[...W(q==blize?.02:-.06,0),24]],q==blize?.04:-.3);glava(-.07,S,34+skok*.5)};
  const prikolica=()=>{const ko=()=>{kolo(-.08,S+.2,6.6);blatobran(-.08,S+.2,6.6,.15,3)};if(!bliz)ko();
    red([[-.38,()=>{const q=[];for(let i=0;i<16;i++){const u=i/16*6.283;q.push([-.315,S+Math.cos(u)*.1,12+Math.sin(u)*6])}PL(q,'#23211d','#3f3c34',1.8);PL(q.map(p=>[p[0]-.01,S+(p[1]-S)*.5,12+(p[2]-12)*.5]),'#6c6a55')}],[0,()=>{ljuska();if(o.olupina)return;if(prema){strijelac();puska()}else{puska();strijelac()}}]]);if(bliz)ko()};
  uTlu(g,g=>{g.translate(x+.04,y+.06);g.rotate(a);g.fillStyle='rgba(20,20,10,.3)';g.beginPath();g.ellipse(-.0,B,.52,.09,0,0,7);g.ellipse(.02,S,.44,.2,0,0,7);g.fill()});
  const spoj=()=>{L([[.1,B,6.5],[.1,S-.1,7]],tam,2);L([[-.2,B,7],[-.2,S-.1,7]],tam,2)};
  if(bliz){masina();spoj();prikolica()}else{prikolica();spoj();masina()}}
function vojnikPoprsje(g,X,Y,s){g.fillStyle='#23231f';g.beginPath();g.ellipse(X,Y-3.4,3.4,4.4,0,0,7);g.fill();g.fillStyle='#dfb18b';g.beginPath();g.arc(X+s*.5,Y-9,2.5,0,7);g.fill();g.fillStyle='#1b1b18';g.beginPath();g.ellipse(X,Y-10.8,3.4,1.9,0,0,7);g.fill();crta(g,[[X-2.6,Y-9],[X-2.4,Y-10.6]],'#55524a',1.6)}
/* ---- naša oružja ---- */
function vrece(g,x,y,r,od,do_,n,red=2){const L=[];for(let j=0;j<red;j++)for(let i=0;i<n;i++){const a=od+(do_-od)*(i+(j%2?.5:0))/(n-1);if(j%2&&i==n-1)continue;L.push([x+Math.cos(a)*r,y+Math.sin(a)*r,j*5.5])}return L.map(p=>({z:p[0]+p[1],f:()=>vreca(g,...iso(...p))}))}
function vreca(g,X,Y){g.fillStyle='#6b5c3e';g.beginPath();g.ellipse(X+.6,Y-2.4,8.4,5,0,0,7);g.fill();g.fillStyle='#b5a06c';g.beginPath();g.ellipse(X,Y-3.6,7.8,4.2,0,0,7);g.fill();g.fillStyle='#d0bd88';g.beginPath();g.ellipse(X-1.6,Y-5,4.6,1.8,-.1,0,7);g.fill();g.strokeStyle='rgba(92,76,44,.55)';g.lineWidth=.7;g.beginPath();g.moveTo(X-6.4,Y-2.6);g.quadraticCurveTo(X,Y-1,X+6.4,Y-2.8);g.moveTo(X+5,Y-5.6);g.lineTo(X+5.6,Y-2.4);g.stroke()}
const NAS={boja:'#9a8556',kaciga:'#7a7048',obod:6.4,grm:'#5f7a38',trava:'#6f8a42'};
/* razbijen položaj: bez posade, izgorjelo i nagnuto oružje i razbacane vreće */
function razbijeno(g,k){const{c:x,r:y}=k,R=sjeme(k.c*17+k.r*5+90);uTlu(g,g=>{g.fillStyle='rgba(38,28,18,.7)';g.beginPath();g.arc(x,y,.5,0,7);g.fill();g.fillStyle='rgba(20,15,10,.7)';g.beginPath();g.arc(x+.04,y,.28,0,7);g.fill()});
  const L=[];for(let i=0;i<8;i++){const a=i/8*6.28+R(),q=.34+R()*.24;L.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}L.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);L.slice(0,4).forEach(p=>vreca(g,...iso(...p)));topM(g,k,x,y);L.slice(4).forEach(p=>vreca(g,...iso(...p)))}
function sjenaAviona(g,x,y,a){uTlu(g,g=>{g.translate(x+1.5,y);g.rotate(a);g.scale(1.35,1.35);g.fillStyle='rgba(18,24,10,.3)';g.fillRect(.08,-1.02,.36,2.04);g.fillRect(-1.1,-.07,1.6,.14);g.fillRect(-1.06,-.34,.2,.68)})}
function oruzje(g,k,t){if(k.van){razbijeno(g,k);return}const{c:x,r:y,kut:a}=k,c=Math.cos(a),s=Math.sin(a),M=(f,b)=>[x+f*c-b*s,y+f*s+b*c],D=[],smj=c-s>0?1:-1;
  uTlu(g,g=>{g.fillStyle='rgba(74,58,34,.55)';g.beginPath();g.arc(x,y,.47,0,7);g.fill();g.fillStyle='rgba(50,38,22,.5)';g.beginPath();g.arc(x,y,.3,0,7);g.fill()});
  const dod=(p,f)=>D.push({z:p[0]+p[1],f}),vj=(f,b,o={})=>{const p=M(f,b),q=iso(...p);dod(p,()=>vojnik(g,q[0],q[1],{...NAS,kor:0,stoji:1,smj,...o}))};
  const jaka=k.raz>2,G=jaka?k.gr:-1,v=k.v,b={bezp:1};
  if(v=='haubica')D.push(...vrece(g,x,y,.5,a-1,a+1,6,1));else if(v!='snajper')D.push(...vrece(g,x,y,.45,a-1.45,a+1.45,7,2));
  dod([x,y],()=>topM(g,k,x,y));
  if(v=='mitraljez'){vj(-.27,0,b);vj(-.1,.26,b)}
  else if(v=='ptop'){vj(-.25,-.13,b);vj(-.27,.16,b);if(G==1)vj(-.46,0,b)}
  else if(v=='patop'){vj(-.25,-.24,b);vj(-.25,.24,b)}
  else if(v=='haubica'){vj(-.27,-.2,b);vj(-.38,.16,b);vj(-.52,-.16,b);if(G==1)vj(-.12,-.42,b)}
  else if(v=='minobacac'){vj(-.22,-.18,{puca:k.trz>.4,...b});vj(-.06,.3,b)}
  else{const R=sjeme(k.c*7+k.r+40),S={boja:'#77794a',kaciga:'#5f6a38',obod:6};dod(M(-.3,0),()=>{const o=iso(...M(-.3,0));grumen(g,R,o[0],o[1]-9,38,22,NAS.grm,7)});vj(-.07,0,{...S,puca:1,bezp:1});if(G==1)vj(-.1,.26,S);
    dod(M(.26,0),()=>{const L=[];for(const b of[-.24,0,.24])L.push(iso(...M(.27,b)));L.sort((u,v)=>u[1]-v[1]).forEach(o=>grumen(g,R,o[0],o[1]-3,17,10,NAS.trava,4))})}
  D.sort((p,q)=>p.z-q.z).forEach(d=>d.f());
  for(let i=1;i<k.raz;i++){const p=iso(x-.3,y+.42,0);const zl=jaka;const X=p[0]+i*9-4,Y=p[1]+6;lik(g,[[X-4,Y-3],[X,Y],[X+4,Y-3],[X+4,Y],[X,Y+3],[X-4,Y]],zl?(G?'#8fd0ff':'#ff9a5c'):'#ffe08a','#4a3a12',.8)}}
/* ---- prepreke ---- */
function prepreka(g,p,smjer,t){const{c:x,r:y}=p,trese=p.udar>0?Math.sin(t*70)*1.2:0,a=Math.atan2(smjer.dy,smjer.dx)+Math.PI/2,c=Math.cos(a),s=Math.sin(a),M=(f,b)=>[x+f*c-b*s,y+f*s+b*c],os=p.max?p.hp/p.max:1;g.save();g.translate(trese,0);
  if(p.v=='jez'){for(const[f,b]of[[-.3,.08],[0,-.1],[.3,.08]].sort((u,v)=>M(...u)[0]+M(...u)[1]-M(...v)[0]-M(...v)[1])){const[X,Y]=iso(...M(f,b));g.fillStyle='rgba(20,18,10,.35)';g.beginPath();g.ellipse(X+3,Y+1,14,6,0,0,7);g.fill();for(const[u,v]of[[[-12,1],[11,-20]],[[12,3],[-10,-19]],[[-2,6],[2,-24]]]){const A=[X+u[0],Y+u[1]],B=[X+v[0],Y+v[1]];crta(g,[A,B],'#2e2a26',5.4);crta(g,[[A[0]-.8,A[1]-.8],[B[0]-.8,B[1]-.8]],os<.5?'#7d5a44':'#82796d',2.6)}}}
  else if(p.v=='zid'){const red=os>.66?3:os>.33?2:1;for(let j=0;j<red;j++){const L=[];for(let b=0;b<2;b++)for(let i=0;i<7;i++)L.push(M((i-3+(j%2?.5:0))*.145,(b-.5)*.17));L.sort((u,v)=>u[0]+u[1]-v[0]-v[1]).forEach(q=>vreca(g,...iso(...q,j*6)))}}
  else if(p.v=='zica'){const n=5,D=iso(c,s),dl=Math.hypot(...D),ox=D[0]/dl*6.5,oy=D[1]/dl*6.5,stup=b=>{const o=iso(...M(b,0));crta(g,[[o[0]-5,o[1]+2],[o[0]+3,o[1]-15]],'#4f3c28',2.8);crta(g,[[o[0]+5,o[1]+1],[o[0]-3,o[1]-15]],'#7a6043',2.4)},Z=[];for(const b of[-.5,0,.5])Z.push([b,()=>stup(b)]);
    for(let i=0;i<n;i++){const b=-.44+i*.22;Z.push([b+.05,()=>{const o=iso(...M(b,0),8*os+1),r=9.5*(.45+.55*os);for(const[d,bo,w]of[[1,'#2b2824',2],[0,'#a9a59a',1]]){g.strokeStyle=bo;g.lineWidth=w;g.beginPath();g.ellipse(o[0]+d*.6,o[1]+d*.6,r*.9,r,.25,0,7);g.ellipse(o[0]+ox,o[1]+oy,r*.9,r,.25,0,7);g.stroke()}g.strokeStyle='#d2cec0';g.lineWidth=.9;g.beginPath();for(let k=0;k<7;k++){const u=k*.9,X=o[0]+Math.cos(u)*r*.9,Y=o[1]+Math.sin(u)*r;g.moveTo(X-1.8,Y-1.8);g.lineTo(X+1.8,Y+1.8);g.moveTo(X+1.8,Y-1.8);g.lineTo(X-1.8,Y+1.8)}g.stroke()}])}
    const r=M(1,0),u=r[0]+r[1]>x+y?1:-1;Z.sort((A,B)=>(A[0]-B[0])*u).forEach(q=>q[1]())}
  else if(p.v=='rov'&&p.uz){const sm=Math.cos(p.kut)-Math.sin(p.kut)>0?1:-1;[-.3,0,.3].map(b=>M(0,b)).sort((A,B)=>A[0]+A[1]-B[0]-B[1]).forEach((q,i)=>{const[X,Y]=iso(...q);g.save();g.beginPath();g.rect(X-16,Y-34,34,30);g.clip();vojnik(g,X,Y+7,{...NAS,kor:0,stoji:1,smj:sm,puca:1});g.restore()});
    const F=iso(...M(-.24,0)),B=iso(...M(.24,0)),f=F[1]>B[1]?-.25:.25,L=[];for(let i=0;i<7;i++)L.push(M(f,(i-3)*.15));L.sort((A,B)=>A[0]+A[1]-B[0]-B[1]).forEach(q=>vreca(g,...iso(...q)))}
  g.restore();if(p.max&&os<1){const[X,Y]=iso(x,y,38);traka(g,X,Y,34,os,'#f0c04a')}}
function rovNaTlu(g,p){uTlu(g,g=>{g.translate(p.c,p.r);g.rotate(Math.atan2(p.smjer.dy,p.smjer.dx)+(p.uz?0:Math.PI/2));const d=p.uz?.96:1.16;g.fillStyle='#8a6d42';g.fillRect(-d/2,-.34,d,.68);for(let i=0;i<9;i++){g.fillStyle=i%2?'#a5854f':'#73592f';g.beginPath();g.ellipse(-d/2+i*d/8,(i%2?-.31:.31),.1,.07,0,0,7);g.fill()}g.fillStyle='#2b2014';g.fillRect(-d/2+.04,-.22,d-.08,.44);g.fillStyle='#4a3822';g.fillRect(-d/2+.04,-.22,d-.08,.1);g.strokeStyle='#8a6a42';g.lineWidth=.03;for(let i=1;i<9;i++){g.beginPath();g.moveTo(-d/2+i*d/9,-.22);g.lineTo(-d/2+i*d/9,-.1);g.stroke()}g.fillStyle='#16100a';g.fillRect(-d/2+.04,-.02,d-.08,.16)})}
function mineNaTlu(g,p,t){const a=Math.atan2(p.smjer.dy,p.smjer.dx)+Math.PI/2,c=Math.cos(a),s=Math.sin(a);[[-.3,-.16],[.02,.14],[.3,-.1],[-.06,-.24]].slice(0,p.naboji).forEach(([b,f])=>{const[X,Y]=iso(p.c+b*c-f*s,p.r+b*s+f*c,2);g.fillStyle='rgba(66,48,26,.7)';g.beginPath();g.ellipse(X+1,Y+1,11,5.6,0,0,7);g.fill();g.fillStyle='#2f2e26';g.beginPath();g.ellipse(X,Y-.5,7,3.8,0,0,7);g.fill();g.fillStyle='#6b6a4e';g.beginPath();g.ellipse(X,Y-2,6.4,3.2,0,0,7);g.fill();g.fillStyle='#c8452f';g.beginPath();g.ellipse(X,Y-3,1.7,1,0,0,7);g.fill()});
  if(p.ikona)return;const[X,Y]=iso(p.c-c*.68,p.r-s*.68);crta(g,[[X,Y+2],[X,Y-17]],'#5f4a30',2);lik(g,[[X-11,Y-24],[X+11,Y-24],[X+11,Y-14],[X-11,Y-14]],'#e8dfc6','#8c2f22',1.4);g.fillStyle='#8c2f22';g.font='700 7.5px sans-serif';g.textAlign='center';g.fillText('MINE',X,Y-16.3)}
function blatoNaTlu(g,p,t){const R=sjeme(p.c*31+p.r*7+500);uTlu(g,g=>{for(const[b,r]of[['#5b452b',.6],['#3f2f1d',.5]]){g.fillStyle=b;g.globalAlpha=.9;g.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283,d=.24*r/.5;g.moveTo(p.c+Math.cos(a)*d+r*.5,p.r+Math.sin(a)*d);g.ellipse(p.c+Math.cos(a)*d,p.r+Math.sin(a)*d,r*(.45+R()*.12),r*(.36+R()*.12),a,0,6.283)}g.fill()}g.globalAlpha=1;
   for(let i=0;i<6;i++){const X=p.c+(R()-.5)*.7,Y=p.r+(R()-.5)*.7;g.fillStyle=i%2?'#8d8a78':'#6f6a58';g.globalAlpha=.55+.15*Math.sin(t*1.5+i);g.beginPath();g.ellipse(X,Y,.07+R()*.09,.04+R()*.05,.5,0,7);g.fill()}g.globalAlpha=1;g.strokeStyle='#2c2013';g.lineWidth=.05;for(const q of[-.2,.2]){g.beginPath();g.arc(p.c+q,p.r-q,.3,.6,2.4);g.stroke()}})}
function traka(g,X,Y,w,f,b){g.fillStyle='rgba(15,14,10,.75)';g.fillRect(X-w/2-1,Y-1,w+2,5);g.fillStyle=b;g.fillRect(X-w/2,Y,w*Math.max(0,f),3)}
