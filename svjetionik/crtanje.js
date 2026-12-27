'use strict';
// Crtanje: scena se crta kao da je dan, preko nje ide mrak, a svjetla u mraku izrezuju rupe.
const TEMA=[
 {deep:[14,66,92],shal:[52,150,152],sand:[226,206,160],g1:[92,128,66],g2:[58,98,58],rock:[176,164,142],night:[5,11,32],warm:'255,214,140'},
 {deep:[22,52,84],shal:[64,128,142],sand:[214,176,136],g1:[134,118,72],g2:[96,92,58],rock:[186,132,104],night:[10,9,30],warm:'255,206,132'},
 {deep:[30,64,72],shal:[86,136,128],sand:[176,176,150],g1:[84,112,84],g2:[60,88,74],rock:[138,146,140],night:[10,20,28],warm:'255,226,170'},
 {deep:[16,48,88],shal:[92,164,196],sand:[168,190,206],g1:[196,212,224],g2:[156,180,200],rock:[158,178,198],night:[5,9,36],warm:'255,232,190'}];
const mkc=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
const disc=(q,x,y,r,f)=>{q.fillStyle=f;q.beginPath();q.arc(x,y,Math.max(0,r),0,TAU);q.fill()};
const oval=(q,x,y,a,b,f,r=0)=>{q.fillStyle=f;q.beginPath();q.ellipse(x,y,a,b,r,0,TAU);q.fill()};
const poly=(q,p,f)=>{q.fillStyle=f;q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill()};
const line=(q,p,w,s)=>{q.strokeStyle=s;q.lineWidth=w;q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()};
const ring=(q,x,y,r,w,s)=>{q.strokeStyle=s;q.lineWidth=w;q.beginPath();q.arc(x,y,Math.max(0,r),0,TAU);q.stroke()};
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];

function teren(m){const R=50,w=W*R,h=H*R,o=mkc(w,h),q=o.getContext('2d'),im=q.createImageData(w,h),D=im.data,th=TEMA[m.th],nz=mkNoise(41+m.i);
 const g=6,gw=W*g+2,gh=H*g+2,A=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)A[y*gw+x]=m.land(x/g,y/g);
 const L=(X,Y)=>{X=cl(X*g,0,gw-1.01);Y=cl(Y*g,0,gh-1.01);const i=X|0,j=Y|0,a=X-i,b=Y-j,k=j*gw+i;return(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+gw]*(1-a)+A[k+gw+1]*a)*b};
 const Z=new Float32Array(w*h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)Z[i]=L(x/R,y/R)+(nz(x/11,y/11)-.5)*.09+(nz(x/4,y/4)-.5)*.05;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const f=Z[i],n1=nz(x/46,y/46),n2=nz(x/9+30,y/9),n3=nz(x/2.3,y/2.3+70);let c;
  if(f<0){const k=cl(1+f*2.6,0,1);c=mix(th.deep,th.shal,k*k*.9);const s=.88+n1*.16+n2*.1;c=[c[0]*s,c[1]*s,c[2]*s];
   const wv=Math.sin(y*.42+n1*9+Math.sin(x*.05+n2*2)*2);if(wv>.93&&n1>.42)c=mix(c,[190,226,230],.2);
   if(f>-.045)c=mix(c,[240,250,248],.62);else if(f>-.13&&f<-.1&&n2>.4)c=mix(c,[230,246,246],.28)}
  else{const e=5,gx=Z[y*w+Math.min(w-1,x+e)]-Z[y*w+Math.max(0,x-e)],gy=Z[Math.min(h-1,y+e)*w+x]-Z[Math.max(0,y-e)*w+x],lit=cl((gx+gy)*2.4,-.42,.42);
   const k=cl((f-.07-(n2-.5)*.1)/.07,0,1);c=mix(th.sand,mix(th.g1,th.g2,cl(n1*1.5-.3+(n2-.5)*.7,0,1)),k);const s=.94+lit+(n3-.5)*.17;c=[c[0]*s,c[1]*s,c[2]*s];if(f<.02)c=mix(c,[90,74,56],.35)}
  const j=i*4;D[j]=c[0];D[j+1]=c[1];D[j+2]=c[2];D[j+3]=255}
 q.putImageData(im,0,0);q.save();q.scale(R,R);q.lineCap='round';
 const rr=rng(5+m.i),free=(x,y)=>!m.cells.some(c=>Math.abs(c.x-x)<.62&&Math.abs(c.y-y)<.62)&&hy(x-m.sx,y-m.sy)>1.1&&!m.cliffs.some(c=>hy(c.x-x,c.y-y)<c.r+.3);
 // raslinje i kućice samo ondje gdje se ne može graditi
 const dec=[];for(let i=0;i<700&&dec.length<46;i++){const x=.3+rr()*(W-.6),y=.3+rr()*(H-.6);if(m.land(x,y)<.12||!free(x,y)||dec.some(d=>hy(d.x-x,d.y-y)<.42))continue;dec.push({x,y,k:rr(),s:.75+rr()*.4})}
 dec.sort((a,b)=>a.y-b.y);m.prozori=[];
 for(const{x,y,k,s}of dec){oval(q,x+.08,y+.1,.2*s,.12*s,'#0003');
  if(k<.16&&m.th!=2){q.fillStyle='#e8dcc4';q.fillRect(x-.17,y-.14,.34,.24);poly(q,[[x-.22,y-.12],[x-.1,y-.3],[x+.1,y-.3],[x+.22,y-.12]],m.th==3?'#eef4f8':'#b5533a');q.fillStyle='#5b3a22';q.fillRect(x+.03,y-.04,.07,.1);m.prozori.push([x-.07,y-.02])}
  else if(k<.62){const c=m.th==3?['#4d6f74','#eaf3f8']:m.th==2?['#3f5a48','#5f7d62']:['#2f5a3c','#4f8450'];for(let j=0;j<3;j++)poly(q,[[x-(.17-j*.04)*s,y+(.04-j*.13)*s],[x,y-(.24+j*.12)*s],[x+(.17-j*.04)*s,y+(.04-j*.13)*s]],c[j?1:0])}
  else{const c=m.th==3?'#cfdde6':m.th==1?'#8a7a4a':'#5c8a50';disc(q,x-.07*s,y,.11*s,c);disc(q,x+.07*s,y+.02,.1*s,c);disc(q,x,y-.07*s,.11*s,'#ffffff22')}}
 for(const c of m.cliffs)litica(q,c,th,rr);
 q.restore();return o}
function litica(q,{x,y,r},th,rr){const n=9,P=Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=r*(.86+rr()*.26);return[Math.cos(a)*k,Math.sin(a)*k*.86]}),rgb=(c,k)=>`rgb(${c.map(v=>cl(v*k,0,255)|0)})`,up=.42;
 poly(q,P.map(([a,b])=>[x+a*1.12+.12,y+b*1.1+.14]),'#0004');
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];if(a[1]+b[1]<-.25*r)continue;const sh=.42+.34*(1-(a[0]+b[0])/(2*r))/1.4;poly(q,[[x+a[0],y+a[1]],[x+b[0],y+b[1]],[x+b[0]*.8,y+b[1]*.8-up],[x+a[0]*.8,y+a[1]*.8-up]],rgb(th.rock,sh))}
 const top=P.map(([a,b])=>[x+a*.8,y+b*.8-up]);poly(q,top,rgb(th.rock,1.12));poly(q,P.map(([a,b])=>[x+a*.5-.04,y+b*.5-up-.03]),th.g1&&`rgb(${th.g1})`);
 for(let i=0;i<3;i++){const p=P[(i*2+1)%n];line(q,[[x+p[0]*.76,y+p[1]*.76-up],[x+p[0]*.5,y+p[1]*.5-up]],.025,'#0003')}}

// ---------- oruđa, koordinate u poljima, središte u 0,0 ----------
function orude(q,k,l,a,t,o={}){q.save();q.lineCap=q.lineJoin='round';const gold=l>1?'#f0c24b':'#c9c2b0',off=o.off;
 oval(q,.05,.16,.42,.3,'#0005');
 oval(q,0,.12,.4,.3,'#5d5a55');oval(q,0,.05,.4,.3,'#a59f92');oval(q,0,.05,.32,.235,l>1?'#8d7a4c':'#7d786d');
 for(let i=0;i<=l;i++)disc(q,(i-l/2)*.14,.29,.042,l>1?'#ffd75e':'#f4efe2');
 if(k=='lampa'){q.fillStyle='#3a3f46';q.fillRect(-.05,-.42,.1,.48);line(q,[[-.14,.05],[0,-.08],[.14,.05]],.06,'#3a3f46');const s=1+l*.1;q.translate(0,-.5);q.scale(s,s);poly(q,[[-.15,.13],[-.19,-.13],[.19,-.13],[.15,.13]],off?'#30343c':'#ffd98a');if(!off){oval(q,0,.01,.08,.11,'#fff8dc')}line(q,[[-.15,.13],[-.19,-.13]],.035,'#30343c');line(q,[[.15,.13],[.19,-.13]],.035,'#30343c');line(q,[[0,.13],[0,-.13]],.02,'#30343c88');poly(q,[[-.24,-.12],[0,-.32],[.24,-.12]],l>1?'#d9a63a':'#30343c');q.fillStyle='#30343c';q.fillRect(-.18,.12,.36,.06)}
 if(k=='harpun'){disc(q,0,-.04,.17,'#4b3626');q.translate(0,-.08);q.rotate(a);line(q,[[-.3,0],[.3,0]],.13,'#6d4a2c');line(q,[[-.26,-.02],[.26,-.02]],.04,'#a87a4c');line(q,[[.04,-.3],[.17,-.14],[.2,0],[.17,.14],[.04,.3]],.075,l>1?'#d9a63a':'#7f8b94');line(q,[[.04,-.3],[-.14,0],[.04,.3]],.022,'#f4efe2');line(q,[[-.14,0],[.44,0]],.045,'#dfe6ea');poly(q,[[.56,0],[.4,-.09],[.44,0],[.4,.09]],'#fff')}
 if(k=='top'){disc(q,0,-.04,.22,'#3b3733');q.translate(0,-.08);q.rotate(a);const L=.42+l*.05;q.fillStyle='#22262b';q.fillRect(-.2,-.145,.2+L,.29);q.fillStyle='#4b545d';q.fillRect(-.2,-.12,.2+L,.11);q.fillStyle=gold;q.fillRect(L-.1,-.175,.1,.35);if(l)q.fillRect(0,-.16,.06,.32);disc(q,-.2,0,.145,'#22262b');disc(q,-.23,-.03,.06,'#5b656f')}
 if(k=='mreza'){disc(q,0,-.04,.24,'#2d5a5e');disc(q,0,-.06,.2,'#46888a');q.translate(0,-.08);q.rotate(a);line(q,[[-.2,0],[.16,0]],.2,'#2d5a5e');for(const y of[-.16,-.05,.05,.16])line(q,[[.12,y*.7],[.36,y*1.3]],.028,'#f2e6c4');for(const x of[.2,.29])line(q,[[x,-.16],[x+.03,0],[x,.16]],.028,'#f2e6c4');disc(q,-.1,0,.1,gold)}
 if(k=='zvono'){const s=Math.sin(t*3)*(o.ring||0)*.5;line(q,[[-.28,.08],[-.28,-.5],[.28,-.5],[.28,.08]],.07,'#6d4a2c');line(q,[[-.34,-.5],[.34,-.5]],.09,'#8a6238');q.translate(0,-.48);q.rotate(s);q.fillStyle=l>1?'#f0c24b':'#c08a3a';q.beginPath();q.moveTo(-.07,0);q.bezierCurveTo(-.2,.12,-.13,.34,-.25,.42);q.lineTo(.25,.42);q.bezierCurveTo(.13,.34,.2,.12,.07,0);q.fill();line(q,[[-.08,.08],[-.14,.34]],.04,'#ffe9a8');disc(q,0,.46,.055,'#5b3a1c')}
 if(k=='zrcalo'){line(q,[[-.14,.08],[0,-.2],[.14,.08]],.06,'#3a3f46');q.translate(0,-.22);const c=Math.cos(a),r=.3+l*.03;q.rotate(c*.25);disc(q,0,0,r+.05,l>1?'#d9a63a':'#5d6670');disc(q,0,0,r,off?'#3a4048':'#8fc6dc');if(!off){q.save();q.beginPath();q.arc(0,0,r,0,TAU);q.clip();poly(q,[[-.4,.1],[.1,-.4],[.24,-.4],[-.4,.24]],'#e8fbff');poly(q,[[-.2,.34],[.34,-.2],[.4,-.16],[-.12,.4]],'#c4ecf8');q.restore();if(o.sj)disc(q,0,0,r*.75,'#fff3c4')}}
 q.restore()}
function svjetionik(q,a,t){q.save();q.lineCap='round';// lampa je u 0,0, toranj stoji ispod nje
 oval(q,.12,.98,.62,.34,'#0005');oval(q,0,.92,.56,.32,'#6f6a60');oval(q,0,.86,.56,.32,'#b3ab99');
 const P=(y,w)=>[[-w,y],[w,y]];const seg=(y0,w0,y1,w1,c,d)=>{poly(q,[[-w0,y0],[w0,y0],[w1,y1],[-w1,y1]],c);poly(q,[[w0*.35,y0],[w0,y0],[w1,y1],[w1*.35,y1]],d)};
 seg(.62,.36,.86,.4,'#f4efe4','#cfc6b4');oval(q,0,.86,.4,.13,'#cfc6b4');seg(.46,.33,.68,.37,'#c8402f','#9a2c22');seg(.3,.3,.5,.335,'#f4efe4','#cfc6b4');seg(.2,.28,.34,.305,'#c8402f','#9a2c22');
 q.fillStyle='#4a3324';q.fillRect(-.07,.74,.14,.2);oval(q,0,.18,.37,.12,'#2f343b');oval(q,0,.15,.34,.1,'#59626c');
 q.fillStyle='#fff2bf';q.fillRect(-.2,-.14,.4,.29);line(q,[[-.2,.14],[-.2,-.14]],.04,'#2f343b');line(q,[[.2,.14],[.2,-.14]],.04,'#2f343b');poly(q,[[-.3,-.12],[0,-.42],[.3,-.12]],'#9a2c22');poly(q,[[-.3,-.12],[0,-.42],[-.02,-.12]],'#c8402f');disc(q,0,-.44,.05,'#f0c24b');q.restore()}

// ---------- nemani, okrenute udesno ----------
function neman(q,k,t,e={}){const r=F[k].r,w=Math.sin(t*7);q.save();q.lineCap=q.lineJoin='round';
 const oci=(x,y,s,c='#fff')=>{for(const i of[-1,1]){disc(q,x,y*i,s,c);disc(q,x+s*.35,y*i,s*.5,'#14100e')}};
 const rep=(n,L,c,w0,amp,ph=0)=>{const p=[];for(let i=0;i<=n;i++)p.push([-i/n*L+.05,Math.sin(t*6-i*.9+ph)*amp*i/n]);for(let i=1;i<=n;i++)line(q,[p[i-1],p[i]],w0*(1-i/n*.75),c)};
 if(k=='jegulja'){rep(10,.95,'#23462f',.3,.17);rep(10,.93,'#5d9a52',.2,.17);oval(q,.1,0,.21,.15,'#23462f');oval(q,.1,-.01,.18,.12,'#6fb05c');oci(.17,.08,.05,'#fff3a0')}
 if(k=='igla'){rep(6,.6,'#27508c',.15,.09);oval(q,.02,0,.27,.1,'#3c78c4');oval(q,.02,-.02,.22,.05,'#9cd0f4');line(q,[[.24,0],[.56,0]],.045,'#d6ecf8');poly(q,[[-.08,-.08],[-.2,-.22],[.06,-.08]],'#27508c');poly(q,[[-.08,.08],[-.2,.22],[.06,.08]],'#27508c');oci(.18,.06,.035)}
 if(k=='girica'){poly(q,[[-.12,0],[-.27,-.1+w*.05],[-.27,.1+w*.05]],'#8b98a4');oval(q,0,0,.18,.09,'#a9b8c4');oval(q,.01,-.02,.14,.04,'#eef6fa');disc(q,.1,-.03,.03,'#14100e')}
 if(k=='meduza'||k=='kraljica'){const b=k=='kraljica',s=b?2.4:1,p=1+Math.sin(t*3)*.07;q.scale(s,s);for(let i=-3;i<=3;i++)line(q,[[-.05,i*.075],[-.28,i*.085+Math.sin(t*4+i)*.04],[-.5-Math.abs(i%2)*.1,i*.1+Math.sin(t*4+i+1)*.07]],.03,b?'#ffb3e6':'#c89cff');disc(q,.02,0,.29*p,b?'#d0409a':'#8a4fd0');disc(q,.05,-.01,.23*p,b?'#ff86c8':'#b987f2');for(let i=0;i<5;i++){const a=i/5*TAU;disc(q,.05+Math.cos(a)*.12,Math.sin(a)*.12,.04,'#ffffffaa')}if(b)for(const i of[-1,0,1])poly(q,[[.2,i*.13-.05],[.4,i*.15],[.2,i*.13+.05]],'#ffe07a')}
 if(k=='rak'||k=='klijestar'){const b=k=='klijestar';q.scale(b?2.2:1,b?2.2:1);const c=b?['#5e1f1c','#a83a2c','#d86a48']:['#6e2418','#c8482c','#f08458'];for(const s of[-1,1]){for(let i=0;i<3;i++)line(q,[[-.12+i*.11,s*.2],[-.18+i*.15+w*.03*(i%2?1:-1),s*.36],[-.2+i*.16,s*.43]],.045,c[0]);line(q,[[.16,s*.18],[.3,s*.3]],.08,c[0]);oval(q,.38,s*.27,.13,.09,c[1],-s*.5);poly(q,[[.4,s*.27],[.55,s*(.22+w*.02)],[.52,s*.32]],c[0])}oval(q,0,0,.27,.3,c[0]);oval(q,-.01,-.01,.23,.26,c[1]);oval(q,-.04,-.05,.13,.15,c[2]);if(b)for(const[x,y]of[[-.12,.12],[.02,-.17],[-.14,-.12],[.05,.12]]){disc(q,x,y,.05,'#e8dcc4');disc(q,x,y,.022,'#5e1f1c')}oci(.24,.08,.045,'#ffe9a0')}
 if(k=='moljac'){const f=.55+Math.abs(Math.sin(t*14))*.45;for(const s of[-1,1]){oval(q,.05,s*.22*f,.19,.22*f,'#a08458',s*.35);oval(q,-.14,s*.17*f,.13,.16*f,'#c9ae7c',-s*.3);disc(q,.05,s*.24*f,.06,'#3d2c1c');disc(q,.05,s*.24*f,.03,'#ffd75e')}oval(q,0,0,.22,.075,'#54402a');disc(q,.2,0,.075,'#6d5436');line(q,[[.25,-.03],[.4,-.13]],.025,'#54402a');line(q,[[.25,.03],[.4,.13]],.025,'#54402a')}
 if(k=='utvara'){q.globalAlpha*=.8;const p=[[.3,0]];for(let i=0;i<=8;i++){const y=.24-i*.06;p.push([-.42+(i%2)*.14+Math.sin(t*5+i)*.04,y])}q.fillStyle='#bfe6e0';q.beginPath();q.moveTo(-.4,.24);q.quadraticCurveTo(.34,.34,.34,0);q.quadraticCurveTo(.34,-.34,-.4,-.24);for(const[x,y]of p.slice(1).reverse())q.lineTo(x,y);q.fill();oval(q,.08,0,.18,.18,'#eafffa');for(const s of[-1,1])oval(q,.16,s*.09,.055,.045,'#12343a');oval(q,.02,0,.03,.05,'#12343a')}
 if(k=='hobotnica'||k=='kraken'){const b=k=='kraken';q.scale(b?1.95:1,b?1.95:1);const c=b?['#143a3e','#1f6a66','#4fae98']:['#4a1f4e','#8a3a84','#c86cb4'];for(let i=0;i<8;i++){const s=i<4?-1:1,j=i%4,p=[];for(let n=0;n<=5;n++)p.push([.02-n*.1-j*.02+(j==0?n*.13:0),s*(.08+j*.03+n*(.075-j*.017))+Math.sin(t*4-n+i)*.035*n/2]);for(let n=1;n<=5;n++)line(q,[p[n-1],p[n]],.1-n*.014,c[n%2?0:1])}oval(q,.1,0,.3,.24,c[0]);oval(q,.11,-.01,.26,.2,c[1]);oval(q,.17,-.05,.13,.08,c[2]);oci(.24,.11,b?.055:.05,'#ffe58a')}
 if(k=='mrak'){for(let i=0;i<9;i++){const a=i/9*TAU+t*.25,R=.78+Math.sin(t*2+i*2)*.12;oval(q,Math.cos(a)*R*.55,Math.sin(a)*R*.55,.46,.3,'#0b0716',a)}disc(q,0,0,.72,'#140c26');disc(q,.05,0,.52,'#22123e');for(const s of[-1,1]){oval(q,.34,s*.2,.17,.1,'#ff5a3c',s*.35);oval(q,.37,s*.2,.07,.07,'#ffe9a0')}for(let i=-2;i<=2;i++)poly(q,[[.52,i*.09-.045],[.68,i*.1],[.52,i*.09+.045]],'#f4efe2')}
 q.restore()}
const OKO={jegulja:'#ffe066',igla:'#8fd8ff',girica:'#dfeaf2',rak:'#ff8a5a',moljac:'#ffc85a',utvara:'#9ff0e0',hobotnica:'#ff8ae0',klijestar:'#ff7a4a',kraken:'#7affd0',mrak:'#ff4a30'};

// ---------- cijela scena ----------
let mrakC=null,sjaj=null;
function glow(){if(sjaj)return sjaj;sjaj=mkc(128,128);const q=sjaj.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.35,'#fffb');g.addColorStop(.75,'#fff4');g.addColorStop(1,'#fff0');q.fillStyle=g;q.fillRect(0,0,128,128);return sjaj}
function snopPut(q,m,x,y,a,h,L,n=26){q.beginPath();q.moveTo(x,y);for(let i=0;i<=n;i++){const b=a-h+2*h*i/n,d=zraka(m,x,y,b,L);q.lineTo(x+Math.cos(b)*d,y+Math.sin(b)*d)}q.closePath()}
function scena(c,G,bg,V){// V: {px, t, dan, pick, sel, hov, fx, calm}
 const m=G.m,u=V.px/W,th=TEMA[m.th],b=G.bm,h=half(G),t=V.t;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(bg,0,0,V.px,V.px*H/W);
 c.setTransform(u,0,0,u,0,0);c.lineCap='round';
 // odsjaji na vodi
 for(let i=0;i<54;i++){const x=(i*3.71+t*.12)%W,y=(i*2.37)%H,s=Math.sin(t*1.3+i*1.9);if(s<.1||V.voda&&!V.voda(x,y))continue;c.globalAlpha=s*.5;line(c,[[x-.16*s,y],[x+.16*s,y]],.03,'#dff6f4')}c.globalAlpha=1;
 const zar=G.en.slice().sort((a,b)=>a.y-b.y);
 for(const e of zar){const f=F[e.k];if(e.dive>0){for(let i=0;i<3;i++)ring(c,e.x,e.y,.3+((t*.7+i/3)%1)*.8,.05,`rgba(220,250,245,${.5*(1-(t*.7+i/3)%1)})`);continue}
  c.save();c.translate(e.x,e.y);if(f.fly){oval(c,.15,.5,.2,.1,'#0005');c.translate(0,-.1)}else{c.save();c.rotate(e.a);for(const s of[-1,1])line(c,[[.1,s*f.r*.8],[-f.r*1.7,s*f.r*1.5]],.035,'#ffffff55');c.restore()}c.rotate(e.a);neman(c,e.k,e.t);c.restore()}
 const uz=[...G.tw.map(o=>({y:o.y,f(){c.save();c.translate(o.x,o.y);orude(c,o.k,o.l,o.a,t,{off:o.off>0,sj:o.sj,ring:o.cd>1.2?1:0});c.restore()}})),{y:m.sy+.7,f(){c.save();c.translate(m.sx,m.sy);svjetionik(c,b.a,t);c.restore()}}].sort((a,b)=>a.y-b.y);for(const o of uz)o.f();
 // mrak
 const k=.5,mw=Math.ceil(V.px*k),mh=Math.ceil(V.px*k*H/W);if(!mrakC||mrakC.width!=mw||mrakC.height!=mh)mrakC=mkc(mw,mh);const q=mrakC.getContext('2d'),mu=u*k,bl=G.storm>0?(V.calm?.45:G.storm>4.6||(G.storm<1.1&&G.storm>.9)?.1:.42):V.dan;
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,mw,mh);q.fillStyle=`rgba(${th.night},${bl})`;q.fillRect(0,0,mw,mh);q.setTransform(mu,0,0,mu,0,0);q.globalCompositeOperation='destination-out';
 const rupa=(x,y,r,a)=>{q.globalAlpha=a;q.drawImage(glow(),x-r,y-r,2*r,2*r)};
 rupa(m.sx,m.sy+.2,2,.85);for(const[a,o]of[[1.22,.3],[1.08,.42],[.94,.55],[.8,.55]]){q.globalAlpha=1;const g=q.createRadialGradient(m.sx,m.sy,0,m.sx,m.sy,b.L*1.04);g.addColorStop(0,`rgba(0,0,0,${o})`);g.addColorStop(.8,`rgba(0,0,0,${o})`);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;snopPut(q,m,m.sx,m.sy,b.a,h*a,b.L*1.04);q.fill()}
 for(const o of G.tw)if(o.k=='lampa'&&!(o.off>0))rupa(o.x,o.y,lampR(G,o)*1.16,.93);else rupa(o.x,o.y,.85,.55);
 for(const f of G.fl)rupa(f.x,f.y,f.r*1.2,Math.min(1,f.t));for(const e of G.en)if(F[e.k].self)rupa(e.x,e.y,F[e.k].r*3.4,.8);for(const f of V.fx)if(f.gl)rupa(f.x,f.y,f.gl*(1-f.t/f.T),.8*(1-f.t/f.T));
 q.globalAlpha=1;c.setTransform(1,0,0,1,0,0);c.drawImage(mrakC,0,0,V.px,V.px*H/W);c.setTransform(u,0,0,u,0,0);
 // topli sjaj svjetla
 c.globalCompositeOperation='lighter';{const g=c.createRadialGradient(m.sx,m.sy,0,m.sx,m.sy,b.L);g.addColorStop(0,`rgba(${th.warm},${m.th==3?.2:.42})`);g.addColorStop(.3,`rgba(${th.warm},.15)`);g.addColorStop(1,`rgba(${th.warm},.02)`);c.fillStyle=g;for(const a of[1,.62]){snopPut(c,m,m.sx,m.sy,b.a,h*a,b.L);c.fill()}}
 const sj=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 sj(m.sx,m.sy,1.1,th.warm,.8);for(const o of G.tw){if(o.k=='lampa'&&!(o.off>0)){const f=.3+Math.sin(t*5+o.x*7)*.03;sj(o.x,o.y-.5,1,th.warm,f+.2)}
  if(o.k=='zrcalo'&&o.on)for(const e of o.on){line(c,[[o.x,o.y-.22],[e.x,e.y]],.2,`rgba(${th.warm},.25)`);line(c,[[o.x,o.y-.22],[e.x,e.y]],.07,'#fff6d8');sj(e.x,e.y,.6,th.warm,.7)}}
 for(const[x,y]of m.prozori||[])sj(x,y,.34,'255,190,90',.75);for(const e of G.en)if(F[e.k].self)sj(e.x,e.y,F[e.k].r*2.4,e.k=='meduza'?'170,110,255':'255,110,190',.4);for(const f of G.fl){sj(f.x,f.y,f.r,'255,120,80',.2*Math.min(1,f.t));sj(f.x,f.y-.1,.5,'255,220,180',Math.min(1,f.t))}
 c.globalCompositeOperation='source-over';
 // magla
 if(m.th==2)for(let i=0;i<7;i++){const x=((i*2.9+t*(.1+i*.02))%(W+8))-4,y=1.4+i*1.9;c.save();c.translate(x,y);c.scale(3.4,1.1);c.globalAlpha=.13;c.drawImage(glow(),-1,-1,2,2);c.restore()}
 // sjaj očiju u mraku
 for(const e of zar){const f=F[e.k];if(e.lit>0||f.self||e.dive>0)continue;const s=f.boss?.085:e.k=='girica'?.03:.045,z=Math.sin(e.t*1.7)>-.96?1:.1;c.save();c.translate(e.x,e.y);c.rotate(e.a);c.globalAlpha=.22;for(const i of[-1,1])disc(c,f.r*.5,i*f.r*.32,s*2.4,OKO[e.k]);c.globalAlpha=.95;for(const i of[-1,1])oval(c,f.r*.5,i*f.r*.32,s*z,s,OKO[e.k]);c.restore()}
 // hitci
 for(const s of G.sh){c.save();c.translate(s.x,s.y);c.rotate(s.a);if(s.k=='harpun'){line(c,[[-.34,0],[.1,0]],.05,'#eef4f6');poly(c,[[.22,0],[.06,-.07],[.06,.07]],'#fff')}if(s.k=='top'){disc(c,0,0,.12,'#15181c');disc(c,-.03,-.04,.05,'#ff9a4a')}if(s.k=='mreza'){c.rotate(t*6);for(let i=-1;i<2;i++){line(c,[[-.17,i*.1],[.17,i*.1]],.025,'#f2e6c4');line(c,[[i*.1,-.17],[i*.1,.17]],.025,'#f2e6c4')}}c.restore()}
 // zdravlje i stanja
 for(const e of zar){const f=F[e.k];if(e.dive>0||!(e.lit>0))continue;if(e.sT>0&&e.slow>.2)ring(c,e.x,e.y,f.r*1.05,.035,'#f2e6c4aa');if(e.stun>0)for(let i=0;i<3;i++){const a=t*5+i*2.1;disc(c,e.x+Math.cos(a)*f.r,e.y-f.r+Math.sin(a)*.08,.05,'#fff3a0')}
  if(e.hp<e.max||f.boss){const w=f.boss?1.5:.56,y=Math.max(.12,e.y-f.r-(f.boss?.3:.2));c.fillStyle='#0a0e18d0';c.fillRect(e.x-w/2-.03,y-.03,w+.06,.13);c.fillStyle=f.boss?'#ff6a4a':e.hp>e.max*.5?'#8fdc7a':'#ffc04a';c.fillRect(e.x-w/2,y,w*e.hp/e.max,.07)}}
 for(const o of G.tw)if(o.off>0){c.fillStyle='#0a0e18d0';c.fillRect(o.x-.28,o.y-.98,.56,.11);c.fillStyle='#b48aff';c.fillRect(o.x-.26,o.y-.96,.52*cl(o.off/6,0,1),.07)}
 for(const f of V.fx)f.d(c,f.t/f.T,f);
 // ulazi: strelica i val
 if(V.ulazi){for(const i of V.ulazi){const p=m.paths[i];let s=0;while(s<4){const o=at(p,s);if(o.x>.35&&o.x<W-.35&&o.y>.35&&o.y<H-.35)break;s+=.1}for(let j=0;j<3;j++){const o=at(p,s+j*.62+(V.calm?0:t*.6%.62));c.save();c.translate(o.x,o.y);c.rotate(o.a);c.globalAlpha=.95-j*.25;poly(c,[[.24,0],[-.12,-.22],[-.02,0],[-.12,.22]],'#ff8a5c');c.restore()}}}
 // gradnja
 if(V.pick){for(const o of m.cells)if(slobodno(G,o)){ring(c,o.x,o.y,.3,.04,'#ffe9b0b0');line(c,[[o.x-.09,o.y],[o.x+.09,o.y]],.04,'#ffe9b0b0');line(c,[[o.x,o.y-.09],[o.x,o.y+.09]],.04,'#ffe9b0b0')}
  if(V.hov){const o=V.hov;krug(c,o.x,o.y,domet(G,V.pick,0));c.save();c.globalAlpha=.85;c.translate(o.x,o.y);orude(c,V.pick,0,-1.57,t);c.restore()}}
 if(V.sel){const o=V.sel;krug(c,o.x,o.y,domet(G,o.k,o.l));if(o.l<2&&V.next)ring(c,o.x,o.y,domet(G,o.k,o.l+1),.03,'#8fdc7a')}
 c.setTransform(1,0,0,1,0,0)}
function krug(c,x,y,r){disc(c,x,y,r,'#ffe9b018');ring(c,x,y,r,.04,'#ffe9b0d0')}
