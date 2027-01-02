'use strict';
/* Mali 3D crtač za vozila i topove. Model je popis ploha, a slika se računa jednom za svaki kut i sprema.
   Mjere: 1 = visina jednog piksela tla; f naprijed, b desno, z gore. Jedno polje mape ima 58.8. */
const MJ=58.8,KX=48/MJ,KY=24/MJ,RZ=2,SS=2,SVJ=(()=>{const v=[-.45,.42,.78],d=Math.hypot(...v);return v.map(q=>q/d)})();
class Model{
  constructor(){this.l=[]}
  lice(p,b,m=0,cen){if(cen){const n=normala(p);if(n[0]*(p[0][0]-cen[0])+n[1]*(p[0][1]-cen[1])+n[2]*(p[0][2]-cen[2])<0)p=p.slice().reverse()}this.l.push({p,b:hex(b),m});return this}
  /* tijelo između donjeg i gornjeg obruča */
  tijelo(D,G,b,o={}){const s=[0,0,0],n=D.length;for(const q of[...D,...G])for(let i=0;i<3;i++)s[i]+=q[i]/2/n;if(!o.bezG)this.lice(G,o.vrh||b,o.m,s);if(!o.bezD)this.lice(D,o.dno||b,o.m,s);for(let i=0;i<n;i++){const j=(i+1)%n;this.lice([D[i],D[j],G[j],G[i]],b,o.m,s)}return this}
  /* kvadar: sredina f,b i dno z; sp, st, sb pomiču gornji rub prema unutra sprijeda, straga i sa strane */
  kut(f,b,z,d,w,h,boja,o={}){const A=f-d/2,B=f+d/2,C=b-w/2,E=b+w/2,p=o.sp||0,t=o.st||0,q=o.sb||0;return this.tijelo([[A,C,z],[B,C,z],[B,E,z],[A,E,z]],[[A+t,C+q,z+h],[B-p,C+q,z+h],[B-p,E-q,z+h],[A+t,E-q,z+h]],boja,o)}
  prof(P,b0,b1,boja,o){return this.tijelo(P.map(p=>[p[0],b0,p[1]]),P.map(p=>[p[0],b1,p[1]]),boja,o)}
  valj(A,B,r,boja,o={}){const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d)||1,u=d.map(q=>q/l),t=Math.abs(u[2])>.9?[1,0,0]:[0,0,1],e=krst(u,t),le=Math.hypot(...e),E=e.map(q=>q/le),F=krst(u,E),n=o.n||8,K=(P,r)=>{const L=[];for(let i=0;i<n;i++){const a=(i+.5)/n*6.28319,c=Math.cos(a)*r,s=Math.sin(a)*r;L.push([P[0]+E[0]*c+F[0]*s,P[1]+E[1]*c+F[1]*s,P[2]+E[2]*c+F[2]*s])}return L};return this.tijelo(K(A,r),K(B,o.r2??r),boja,{vrh:o.kraj,dno:o.dno,m:o.m,bezG:o.bezG,bezD:o.bezD})}
  cijev(P,r,boja,o={}){for(let i=1;i<P.length;i++)this.valj(P[i-1],P[i],r,boja,{n:6,...o});return this}
  kolut(f,b,z,os,r,d,boja,n=12){const P=[];for(let i=0;i<=n;i++){const a=i/n*6.28319,c=Math.cos(a)*r,s=Math.sin(a)*r;P.push(os=='f'?[f,b+c,z+s]:os=='b'?[f+c,b,z+s]:[f+c,b+s,z])}return this.cijev(P,d,boja,{n:5})}
  rucka(f,b,z,os,r,boja='#3c3b33'){this.kolut(f,b,z,os,r,.45,boja,10);return this.cijev(os=='b'?[[f-r,b,z],[f+r,b,z]]:[[f,b-r,z],[f,b+r,z]],.35,boja).cijev([[f,b,z-r],[f,b,z+r]],.35,boja)}
  /* sve što fn doda zakrene se oko osi b kroz (f,z), pa pomakne natrag za p */
  nagni(f,z,a,fn,p=0){const i=this.l.length;fn();const c=Math.cos(a),s=Math.sin(a);return this.preslikaj(i,q=>{const x=q[0]-f-p,y=q[2]-z;return[f+x*c-y*s,q[1],z+x*s+y*c]})}
  preslikaj(i,T){for(;i<this.l.length;i++)this.l[i].p=this.l[i].p.map(T);return this}
  znak(f,b,z,s,kraj){const R=(d,h,c,o)=>this.lice([[f-d,b+kraj*o,z-h],[f+d,b+kraj*o,z-h],[f+d,b+kraj*o,z+h],[f-d,b+kraj*o,z+h]],c,3,[f,b-kraj*9,z]);R(s,s*.42,'#ebe5d3',.12);R(s*.42,s,'#ebe5d3',.12);R(s,s*.2,'#181816',.22);R(s*.2,s,'#181816',.22);return this}
  broj(t,f,b,z,v,kraj,boja='#e9e2cc',T=q=>q){const SEG=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'],w=v*.52;[...t].forEach((c,i)=>{const o=(i-(t.length-1)/2)*(w+v*.34)*kraj,g=v*.1,R=(a,e,d,h)=>{const A=f+o+kraj*a,B=f+o+kraj*d;this.lice([[A,b,z+e],[B,b,z+e],[B,b,z+h],[A,b,z+h]].map(T),boja,3,T([f,b-kraj*9,z]))},S=SEG[+c],W=w/2,V=v/2;
    if(S[0]=='1')R(-W,V-g,W,V+g);if(S[3]=='1')R(-W,-g,W,g);if(S[6]=='1')R(-W,-V-g,W,-V+g);if(S[1]=='1')R(-W-g,0,-W+g,V);if(S[2]=='1')R(W-g,0,W+g,V);if(S[4]=='1')R(-W-g,-V,-W+g,0);if(S[5]=='1')R(W-g,-V,W+g,0)});return this}
}
const krst=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function normala(p){let x=0,y=0,z=0;for(let i=0,n=p.length;i<n;i++){const a=p[i],b=p[(i+1)%n];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])}const d=Math.hypot(x,y,z)||1;return[x/d,y/d,z/d]}
/* popuni konveksan lik; fn(red, od, do) */
function popuni(P,W,H,fn){let a=1e9,b=-1e9;for(const p of P){if(p[1]<a)a=p[1];if(p[1]>b)b=p[1]}const n=P.length;for(let y=Math.max(0,Math.ceil(a-.5)),k=Math.min(H-1,Math.floor(b-.5));y<=k;y++){let l=1e9,r=-1e9;const Y=y+.5;for(let i=0;i<n;i++){const p=P[i],q=P[i+1==n?0:i+1];if(p[1]<=Y==q[1]<=Y)continue;const x=p[0]+(Y-p[1])/(q[1]-p[1])*(q[0]-p[0]);if(x<l)l=x;if(x>r)r=x}const A=Math.max(0,Math.ceil(l-.5)),B=Math.min(W-1,Math.floor(r-.5));if(A<=B)fn(y,A,B)}}
/* o.tlo: sjena na tlu; o.sjenari: plohe koje samo bacaju sjenu; o.gar: [boja, udio] za olupinu */
function otisak(mod,kut,o={}){
  const c=Math.cos(kut),s=Math.sin(kut),[lx,ly,lz]=SVJ,ux=lx/lz,uy=ly/lz,Q=RZ*SS,L=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
  const pripremi=(l,sj)=>{for(const q of l){const w=q.p.map(p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]]),n=normala(w),k=n[0]*w[0][0]+n[1]*w[0][1]+n[2]*w[0][2];L.push({w,n,k,b:q.b,m:q.m||0,sj});
    for(const p of w){const gx=p[0]-p[2]*ux,gy=p[1]-p[2]*uy;if(gx<a0)a0=gx;if(gx>a1)a1=gx;if(gy<b0)b0=gy;if(gy>b1)b1=gy;const T=sj?[]:[[(p[0]-p[1])*KX,(p[0]+p[1])*KY-p[2]]];if(o.tlo)T.push([(gx-gy)*KX,(gx+gy)*KY]);for(const[X,Y]of T){if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}}}};
  pripremi(mod.l,0);if(o.sjenari)pripremi(o.sjenari.l,1);x0=Math.floor(x0)-2;y0=Math.floor(y0)-2;x1=Math.ceil(x1)+2;y1=Math.ceil(y1)+2;
  const W=(x1-x0)*Q,H=(y1-y0)*Q,zb=new Float32Array(W*H).fill(-1e9),id=new Int16Array(W*H).fill(-1);
  // sjena: pogled iz smjera svjetla
  const SM=1.6,sw=Math.ceil((a1-a0)*SM)+3,sh=Math.ceil((b1-b0)*SM)+3,sm=new Float32Array(sw*sh).fill(-1e9);
  L.forEach((q,i)=>{const[nx,ny,nz]=q.n;
    const E=nx*ux+ny*uy+nz;if(E>.03){const P=q.w.map(p=>[(p[0]-p[2]*ux-a0)*SM+1,(p[1]-p[2]*uy-b0)*SM+1]);popuni(P,sw,sh,(y,A,B)=>{const gy=(y+.5-1)/SM+b0;let z=(q.k-nx*((A+.5-1)/SM+a0)-ny*gy)/E;const dz=-nx/SM/E;for(let x=A,j=y*sw+A;x<=B;x++,j++,z+=dz)if(z>sm[j])sm[j]=z})}
    if(q.sj)return;const D=(nx+ny)/2+KY*nz;if(D<.012)return;
    const P=q.w.map(p=>[((p[0]-p[1])*KX-x0)*Q,((p[0]+p[1])*KY-p[2]-y0)*Q]),dx=-(nx-ny)/(2*KX)/D/Q;
    popuni(P,W,H,(y,A,B)=>{const Y=(y+.5)/Q+y0;let p=(q.k-((A+.5)/Q+x0)*(nx-ny)/(2*KX)+nz*Y)/D;for(let j=y*W+A,e=y*W+B;j<=e;j++,p+=dx)if(p>zb[j]){zb[j]=p;id[j]=i}})});
  const sjenka=(wx,wy,z)=>{const X=(wx-z*ux-a0)*SM+1,Y=(wy-z*uy-b0)*SM+1;let n=0;for(let k=0;k<4;k++){const i=(X+(k&1?.7:-.7))|0,j=(Y+(k&2?.7:-.7))|0;if(i>=0&&j>=0&&i<sw&&j<sh&&sm[j*sw+i]>z+1.1)n++}return n/4},tlo=(wx,wy)=>{const X=(wx-a0)*SM+1,Y=(wy-b0)*SM+1;let n=0;for(let k=0;k<4;k++){const i=(X+(k&1?.7:-.7))|0,j=(Y+(k&2?.7:-.7))|0;if(i>=0&&j>=0&&i<sw&&j<sh){const h=sm[j*sw+i];if(h>.5)n+=Math.max(0,1-h/o.tlo)}}return n/4};
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),D=im.data,OK=[[3,0],[-3,0],[0,3],[0,-3],[6,4],[-6,4],[5,-6],[-5,-6]],gar=o.gar&&hex(o.gar[0]);
  for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j++){const i=id[j],X=(x+.5)/Q+x0,Y=(y+.5)/Q+y0,J=j*4;
    if(i<0){if(o.tlo){const p=Y/KY,q=X/KX,n=tlo((p+q)/2,(p-q)/2);if(n){D[J]=20;D[J+1]=18;D[J+2]=8;D[J+3]=Math.min(105,125*n)}}continue}
    const q=L[i],p=zb[j],r=X/KX,wx=(p+r)/2,wy=(p-r)/2,z=KY*p-Y,[nx,ny,nz]=q.n,m=q.m,l=Math.max(0,nx*lx+ny*ly+nz*lz);
    let I=.5+.1*nz+.78*l*(l>.01?1-.9*sjenka(wx,wy,z):1);
    // udubine, rubovi i obris
    let ao=0;for(const[a,b]of OK){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const e=zb[v*W+u]-p-(a*(-(nx-ny)/(2*KX))+b*nz)/((nx+ny)/2+KY*nz)/Q;if(e>.7&&e<22)ao++}I*=1-ao*.05;
    let rub=0;for(let k=0;k<4;k++){const u=x+(k==0)-(k==1),v=y+(k==2)-(k==3);if(u<0||v<0||u>=W||v>=H)continue;const e=v*W+u,t=id[e];if(t==i)continue;if(t<0){rub=-2;break}const dp=zb[e]-p;if(dp>2.2){rub=-2;break}if(dp>-2.2){const N=L[t].n,d=N[0]*nx+N[1]*ny+N[2]*nz;if(d<.8&&rub==0)rub=1}}
    if(rub==-2)I*=.55;else if(rub==1)I*=m==0||m==5?1.16:1.05;
    const f=wx*c+wy*s,b=-wx*s+wy*c;let R=q.b[0],G=q.b[1],B=q.b[2];
    if(m!=3){const n=Math.sin(f*.33+Math.sin(b*.41+z*.3)*1.9)+Math.sin(b*.57-f*.21+Math.sin(z*.6+f*.17)*1.6),si=Math.sin(f*12.9+b*78.2+z*37.7)*43758.5,zr=si-Math.floor(si);I*=1+n*(m==2?.035:.028)+(zr-.5)*.05;
      if(m==5){const u=Math.sin(f*.19+Math.sin(b*.23+z*.17)*2.1)+Math.sin(b*.31-f*.13+z*.22);if(u>.75){R=mij1(R,86,.8);G=mij1(G,96,.8);B=mij1(B,58,.8)}else if(u<-.95){R=mij1(R,112,.75);G=mij1(G,78,.75);B=mij1(B,52,.75)}}        // maskirne mrlje
      if(m==0&&n>1.25){const k=.22;R+=(104-R)*k;G+=(84-G)*k;B+=(54-B)*k}                       // mrlje i hrđa
      if(!o.cist){const k=Math.max(0,Math.min(1,(13-z)/13))*(.42+.16*n);if(k>0){R+=(139-R)*k;G+=(117-G)*k;B+=(78-B)*k}}}
    if(o.ton&&(m==0||m==5)){const k=Math.max(.15,Math.min(.95,o.ton.k+(o.ton.kl=='ZI'?Math.sin(f*.27+b*.19)*.2+Math.sin(z*.9+b*.5)*.12:0)));R+=(o.ton.b[0]-R)*k;G+=(o.ton.b[1]-G)*k;B+=(o.ton.b[2]-B)*k}
    if(m==4)I*=.85+.5*l;if(gar){const k=o.gar[1];R+=(gar[0]-R)*k;G+=(gar[1]-G)*k;B+=(gar[2]-B)*k}
    const h=Math.min(1,l*1.2);D[J]=R*I*(.97+.05*h);D[J+1]=G*I;D[J+2]=B*I*(1.06-.1*h);D[J+3]=255}
  g.putImageData(im,0,0);const k=document.createElement('canvas');k.width=W/SS;k.height=H/SS;const h=k.getContext('2d');h.imageSmoothingQuality='high';h.drawImage(cv,0,0,W/SS,H/SS);
  return{c:k,x:x0,y:y0,w:x1-x0,h:y1-y0}}
const mij1=(a,b,t)=>a+(b-a)*t;
/* spremište: dok igra teče, slika koja nedostaje čeka red, a dotad se crta najbliži kut */
const STROJ={mapa:new Map(),modeli:new Map(),red:new Map(),uzivo:false,
  model(kl,fn){let m=this.modeli.get(kl);if(!m){if(this.modeli.size>220)this.modeli.clear();this.modeli.set(kl,m=fn())}return m},
  sagradi(z){const e=otisak(this.model(z.ob+z.v,z.fn),z.i/z.N*6.283185,z.o);if(this.mapa.size>700)this.mapa.delete(this.mapa.keys().next().value);this.mapa.set(z.kl,e);this.red.delete(z.kl);return e},
  /* ob: oblik, v: inačica (faza gusjenice, trzaj), N: broj kutova */
  daj(ob,v,N,kut,fn,o){const i=((Math.round(kut/6.283185*N)%N)+N)%N,kl=ob+v+'/'+i,e=this.mapa.get(kl);if(e)return e;const z={ob,v,N,i,fn,o,kl};if(!this.uzivo)return this.sagradi(z);
    const V=o.faze||[v];for(let d=0;d<=N/9;d++)for(const j of d?[i-d,i+d]:[i])for(const w of V){const q=this.mapa.get(ob+w+'/'+(j+N)%N);if(q){this.red.set(kl,z);return q}}return this.sagradi(z)},
  /* jednom po kadru: gradi najviše jednu sliku i pritom ne troši više od petine vremena; stari zahtjevi otpadaju */
  radi(){const t=performance.now();if(t<this.kad)return;const red=[...this.red.values()].filter(z=>!this.mapa.has(z.kl)),z=red.length?red[this.koji++%red.length]:this.unaprijed.pop();this.red.clear();if(!z)return;if(!this.mapa.has(z.kl))this.sagradi(z);const d=performance.now()-t;this.kad=t+d*5},
  kad:0,koji:0,unaprijed:[],ton:null,
  /* dok je mir, pripremi tenkove za smjerove kojima cesta ide */
  pripremi(staze,vrste=['teski','jurisni','transporter','oklopni','srednji','laki']){const K=new Set();for(const S of staze)for(let s=0;s<S.duz;s+=1.5){const p=naStazi(S,s);K.add(Math.round(Math.atan2(p.dy,p.dx)/1.5708)*1.5708)}const g={drawImage(){},globalAlpha:1};for(const v of vrste)for(const a of K)for(let f=0;f<4;f++){const o={t:(f+.5)/4*2.5/MJ*6,kup:a,pun:1};const d=this.daj;this.daj=(ob,w,N,kut,fn,o)=>{const i=((Math.round(kut/6.283185*N)%N)+N)%N;this.unaprijed.push({ob,v:w,N,i,fn,o,kl:ob+w+'/'+i});return{c:null,x:0,y:0,w:0,h:0}};try{tenkM(g,0,0,a,v,o,1)}finally{this.daj=d}}}};
function otisni(g,e,X,Y,bljesak){g.drawImage(e.c,X+e.x,Y+e.y,e.w,e.h);if(bljesak){if(!e.b){e.b=document.createElement('canvas');e.b.width=e.c.width;e.b.height=e.c.height;const h=e.b.getContext('2d');h.drawImage(e.c,0,0);h.globalCompositeOperation='source-in';h.fillStyle='#f4ecc8';h.fillRect(0,0,e.b.width,e.b.height)}const a=g.globalAlpha;g.globalAlpha=a*.15;g.drawImage(e.b,X+e.x,Y+e.y,e.w,e.h);g.globalAlpha=a}}

/* ---- dijelovi ---- */
const GUMA='#2b2925',CELIK='#55534b',DRVO='#7d5733',MJED='#c79c45',CRNO='#1b1a17',SUKNO='#8b8256';
/* kotač s gumom, naplatkom i vijcima; k je vanjska strana (-1 ili 1) */
function kotacM(m,f,b,z,r,w,k,boja,o={}){const a=b-w/2,e=b+w/2,v=k>0?e:a;m.valj([f,a,z],[f,e,z],r,GUMA,{n:16,m:1});m.valj([f,v-k*.1,z],[f,v+k*.35,z],r*.72,svj(boja,-.12),{n:14,m:1,kraj:boja,dno:boja});m.valj([f,v,z],[f,v+k*.5,z],r*.5,svj(boja,-.35),{n:12,m:1});m.valj([f,v,z],[f,v+k*1.1,z],r*.24,svj(boja,.08),{n:8,m:1});
  const n=o.vij??6;for(let i=0;i<n;i++){const u=i/n*6.283+.3,x=f+Math.cos(u)*r*.38,y=z+Math.sin(u)*r*.38;m.valj([x,v,y],[x,v+k*.75,y],r*.07,CRNO,{n:5,m:1})}if(o.gazna)for(let i=0;i<20;i++){const u=i/20*6.283,c=Math.cos(u),s=Math.sin(u);m.cijev([[f+c*r,a+.3,z+s*r],[f+c*r,e-.3,z+s*r]],r*.07,'#1f1d1a',{n:4,m:1})}}
/* gusjenica oko zupčanika i natezača; članci su pojedinačni pa se vrte s fazom */
function gusjenicaM(m,k,P,faza){const{b,w,zf,rf,zr,rr,ff,fr,d0,d1,zt}=P,t=[];t.push([d0,.7],[d1,.7]);for(let i=0;i<=8;i++){const a=-.95+i/8*2.5;t.push([ff+Math.cos(a)*rf,zf+Math.sin(a)*rf])}for(let i=1;i<8;i++){const q=i/8;t.push([ff+(fr-ff)*q,zt+(i%2?-.35:.15)])}for(let i=0;i<=8;i++){const a=1.6+i/8*2.5;t.push([fr+Math.cos(a)*rr,zr+Math.sin(a)*rr])}t.push(t[0]);
  const S=[0];for(let i=1;i<t.length;i++)S.push(S[i-1]+Math.hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1]));const U=S[S.length-1],N=Math.round(U/2.5),na=s=>{s=((s%U)+U)%U;let i=1;while(S[i]<s)i++;const q=(s-S[i-1])/(S[i]-S[i-1]||1);return[t[i-1][0]+(t[i][0]-t[i-1][0])*q,t[i-1][1]+(t[i][1]-t[i-1][1])*q]};
  for(let i=0;i<N;i++){const s=(i+1-faza)*U/N,A=na(s-1.08),B=na(s+1.08),dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,ox=dz/l,oz=-dx/l,C=(d,q,v)=>[[A[0]+ox*d+dx*v,q,A[1]+oz*d+dz*v],[B[0]+ox*d-dx*v,q,B[1]+oz*d-dz*v]];
    const pl=(d0,d1,w,v,boja)=>{const[a,e]=C(d0,b-w,v),[f,g]=C(d0,b+w,v),[a1,e1]=C(d1,b-w,v),[f1,g1]=C(d1,b+w,v);m.tijelo([a,e,g,f],[a1,e1,g1,f1],boja,{m:1})};pl(-.5,.35,w,0,'#4d4a43');pl(.35,1,w*.94,.36,'#6d6a60')}}
function zvijezda(m,f,b,z,r,k,boja,zub){m.valj([f,b-1.2,z],[f,b+1.2,z],r,svj(boja,-.25),{n:18,m:1,kraj:svj(boja,-.1),dno:svj(boja,-.1)});for(let i=0;i<8;i++){const u=i/8*6.283,x=f+Math.cos(u)*r*.62,y=z+Math.sin(u)*r*.62;m.valj([x,b+k*1.1,y],[x,b+k*1.35,y],r*.17,CRNO,{n:7,m:1})}m.valj([f,b+k,z],[f,b+k*2.2,z],r*.28,boja,{n:10,m:1});if(zub)for(let i=0;i<14;i++){const u=i/14*6.283;m.valj([f+Math.cos(u)*r,b,z+Math.sin(u)*r],[f+Math.cos(u)*(r+1.1),b,z+Math.sin(u)*(r+1.1)],.5,CELIK,{n:4,m:1,r2:.25})}}
const kanta=(m,f,b,z,boja,a=0)=>{m.kut(f,b,z,a?5:2.2,a?2.2:5,6,boja);m.cijev(a?[[f-1.4,b,z+6.7],[f+1.4,b,z+6.7]]:[[f,b-1.4,z+6.7],[f,b+1.4,z+6.7]],.4,boja)};
const svjetlo=(m,f,b,z,boja)=>{m.valj([f-1.8,b,z],[f+.6,b,z],1.2,boja,{r2:1.7,n:10,kraj:'#d9d2b0'});m.valj([f+.55,b,z],[f+.8,b,z],1.75,boja,{n:10,kraj:'#25241f'});m.kut(f+.85,b,z-.2,.15,1.9,.45,'#f4e6ae',{m:3})};

/* ---- srednji tenk, po uzoru na Pz IV D ---- */
function trupSrednji(faza,ol){const m=new Model(),b='#6f7468',t=svj(b,-.22);
  m.prof([[-34.5,9],[-31,5],[28,5],[35,10],[33,14.6],[-34.5,15.4]],-12,12,b);
  for(const k of[-1,1]){gusjenicaM(m,k,{b:k*15.4,w:2.8,ff:30.5,zf:10,rf:5.4,fr:-31.5,zr:9.2,rr:4.6,d0:-25,d1:23,zt:15},faza);zvijezda(m,30.5,k*15.4,10,4.6,k,b,1);zvijezda(m,-31.5,k*15.4,9.2,3.8,k,b);
    for(let i=0;i<8;i++){const f=-24+i*6.5;kotacM(m,f,k*15.6,4.7,3.15,4.2,k,b,{vij:5});if(i%2==0){m.kut(f+3.25,k*13,6.4,7.5,1.6,2.6,t,{sp:1.5,st:1.5});m.cijev([[f+.6,k*14.4,7.6],[f+5.9,k*14.4,7.6]],.55,CELIK)}}for(let i=0;i<4;i++)m.valj([-20+i*14,k*13.4,13.1],[-20+i*14,k*17.4,13.1],1.5,t,{n:10,m:1,kraj:b,dno:b});
    m.kut(-.5,k*15.2,16.4,70,6.6,.7,svj(b,.04));m.tijelo([[34.4,k*11.9,16.4],[34.4,k*18.5,16.4],[38.4,k*18.5,12.6],[38.4,k*11.9,12.6]],[[34.4,k*11.9,17.1],[34.4,k*18.5,17.1],[39,k*18.5,13],[39,k*11.9,13]],b);m.tijelo([[-35.4,k*11.9,16.4],[-35.4,k*18.5,16.4],[-38.2,k*18.5,13],[-38.2,k*11.9,13]],[[-35.4,k*11.9,17.1],[-35.4,k*18.5,17.1],[-38.8,k*18.5,13.4],[-38.8,k*11.9,13.4]],b);
    for(let i=0;i<9;i++)m.kut(-31+i*7.6,k*18.45,15.7,.5,.5,1.6,t)}
  // nadgradnja i prednja ploča
  m.tijelo([[16,-12,15],[33,-12,14.6],[33,12,14.6],[16,12,15]],[[16,-12,17.6],[32.6,-12,15.4],[32.6,12,15.4],[16,12,17.6]],b);m.kut(-1.5,0,17,37,34.4,6.6,b,{sp:.7});m.kut(-27,0,15.4,15,30,7.2,svj(b,-.03),{st:1.4,sb:.8});
  m.kut(17.4,-7.5,19.2,1,6,2.1,t);m.kut(17.9,-7.5,19.9,.5,4.6,.5,CRNO,{m:3});m.valj([16.8,7.5,20.2],[18.4,7.5,20.2],2,b,{n:12});m.cijev([[18,7.5,20.2],[22.4,7.5,20.4]],.55,CRNO);m.kut(17.3,0,18.3,.7,.5,4.4,t);
  for(const q of[-7.5,7.5]){m.kut(11.5,q,23.6,6.4,6.6,.5,svj(b,.03));m.cijev([[9.3,q-1.4,24.5],[9.3,q+1.4,24.5]],.28,CELIK);m.valj([24.5,q,15.9],[24.5,q,16.9],2.7,svj(b,.03),{n:12})}
  for(const k of[-1,1]){m.kut(6,k*17.25,20,3.6,.5,1.5,t);m.kut(6,k*17.5,20.5,2.6,.3,.35,CRNO,{m:3});m.znak(-9,k*17.2,20.2,2.3,k);m.broj('412',-.6,k*17.35,20.5,3.3,k,'#c9402f');for(let i=0;i<12;i++)m.kut(-18.5+i*3.1,k*17.2,23,.45,.3,.4,t)}
  // rezervne gusjenice, kuke, svjetla
  for(let i=0;i<7;i++)m.kut(30,(i-3)*2.7,15.6,3.2,2.3,1.5,i%2?'#56524a':'#625e54',{m:1});for(const q of[-9,9]){m.kut(35,q,9.3,2,1.2,2.4,CELIK);m.cijev([[35.6,q,10],[37.2,q,9],[36.6,q,7.6]],.5,CELIK)}svjetlo(m,35.5,-14.6,19.2,t);m.cijev([[35,-14.6,17],[35,-14.6,18.2]],.5,t);svjetlo(m,35.5,14.6,19.2,t);m.cijev([[35,14.6,17],[35,14.6,18.2]],.5,t);
  // motorni prostor
  for(const q of[-8,8]){m.kut(-27,q,22.4,10.5,9,.45,svj(b,.05));for(let i=0;i<6;i++)m.kut(-31+i*1.7,q,22.8,.75,7.4,.35,CRNO,{m:3});m.cijev([[-33,q-5,22.9],[-21.4,q-5,22.9]],.3,t)}m.kut(-27,0,22.4,10.5,4,.5,svj(b,-.05));
  for(const k of[-1,1])for(let i=0;i<5;i++)m.kut(-32+i*2.5,k*15.1,18.6,1.4,.4,3.2,CRNO,{m:3});
  m.valj([-37.2,-9,12.6],[-37.2,8,12.6],2.6,'#6d4c38',{n:12,m:1,kraj:'#3a2a20',dno:'#3a2a20'});for(const q of[-6,0,5])m.valj([-37.2,q,12.6],[-37.2,q+.7,12.6],2.8,t,{n:12});m.cijev([[-37.2,8,12.6],[-38,10.6,14.4],[-39.6,11.2,15]],.9,'#4a3528',{m:1});m.kut(-35.6,0,9,1.6,3,1.8,CELIK);
  // alat na blatobranima
  const z=17.3;m.cijev([[2,15.6,z+.5],[16,15.6,z+.5]],.5,DRVO);m.kut(18,15.6,z,4,2.8,.6,CELIK,{sp:1});m.cijev([[-15,17,z+.5],[-2,17,z+.5]],.45,DRVO);m.kut(-1.5,16.6,z,2.2,2.6,.8,CELIK);m.kut(-25,15.3,z,8.5,4.4,3.6,svj(b,-.05));m.kut(-25,17.6,z+1.6,1.4,.4,1,CELIK);
  m.cijev([[-28,-15.6,z+.5],[-8,-15.6,z+.5]],.5,CELIK);m.kut(-31,-15.2,z,4,4.2,2.6,'#4a4740');kotacM(m,2,-15.2,z+1.6,3.15,2.4,-1,b,{vij:5});m.preslikaj(m.l.length,q=>q);kanta(m,-14,-15.3,z,'#5c6152',1);kanta(m,-14,-17.7,z,'#66594a',1);m.kut(14,-15.4,z,9,4,3,DRVO);for(const q of[11,17])m.kut(q,-15.4,z,.7,4.3,3.2,t);
  m.cijev([[-34,-13.3,23],[-20,-16.6,17.9],[6,-16.9,17.9],[20,-12.6,17.9]],.5,'#3d3a33');
  m.cijev([[-16,-17.9,21],[-30,-17.9,21.6]],.9,DRVO);
  if(!ol)m.cijev([[-12,-16.8,23.5],[-13,-17.4,46]],.28,'#22211d',{n:4,m:3});return m}
function kupolaSrednja(tr,ol){const m=new Model(),b='#747a6c',t=svj(b,-.22),z=23.4,D=[[11,-7],[11,7],[3,12.6],[-9,12.2],[-14,8],[-14,-8],[-9,-12.2],[3,-12.6]],G=[[9.4,-6.2],[9.4,6.2],[2.4,10],[-8.4,9.6],[-12.6,6.4],[-12.6,-6.4],[-8.4,-9.6],[2.4,-10]];
  m.valj([0,0,z-.3],[0,0,z+.6],11.4,t,{n:20});m.tijelo(D.map(p=>[...p,z+.4]),G.map(p=>[...p,z+9.4]),b);
  m.kut(-18,0,z+1.6,7.4,17,6.4,svj(b,-.05),{sb:.5,st:.8});m.kut(-18,0,z+8,7.8,17.4,.5,b);for(const q of[-5,5])m.kut(-21.8,q,z+6,.5,1.2,2.2,CELIK);
  // štit topa i cijev
  m.kut(11.4,0,z+1.6,2.6,12.6,6.8,svj(b,.03),{sp:.6});m.valj([12,-4.6,z+4.9],[12,4.6,z+4.9],3,svj(b,-.05),{n:12});const p=-tr*3.4,o=z+4.9;
  m.valj([12+p,0,o],[19+p,0,o],2.5,b,{n:12,r2:2.3});m.valj([19+p,0,o],[31+p,0,o],1.9,svj(b,.03),{n:12});m.valj([30+p,0,o],[33+p,0,o],2.15,t,{n:12,kraj:CRNO});m.valj([13+p,0,o-2.6],[25+p,0,o-2.3],1,t,{n:8});m.cijev([[13,5,o+.3],[18.6,5,o+.4]],.6,CRNO);m.kut(12.9,-4.4,o+.2,.6,1.8,1.2,CRNO,{m:3});
  for(const k of[-1,1]){m.tijelo([[-4,k*12.5,z+1.6],[2,k*12.6,z+1.6],[1.6,k*11,z+7.2],[-3.6,k*10.9,z+7.2]],[[-4,k*12.9,z+1.6],[2,k*13,z+1.6],[1.6,k*11.4,z+7.2],[-3.6,k*11.3,z+7.2]],svj(b,.04));m.kut(-1,k*12.2,z+4.8,2.4,.7,.5,CRNO,{m:3});m.valj([6,k*10,z+4],[6,k*11.6,z+4],1.1,t,{n:8});m.broj('4',-6.7,k*12.5,z+4.7,5,k,'#e9e2cc',q=>[q[0],q[1]-k*(q[2]-z)*.285,q[2]])}
  for(const[f,q]of[[8,-5],[8,5],[-11,-5.4],[-11,5.4]])m.cijev([[f-.8,q,z+9.4],[f-.5,q,z+10.3],[f+.5,q,z+10.3],[f+.8,q,z+9.4]],.3,CELIK);
  m.valj([-7.5,0,z+9.2],[-7.5,0,z+12.6],4.5,b,{n:16,r2:4.2});m.valj([-7.5,0,z+12.6],[-7.5,0,z+12.75],3.2,CRNO,{n:14,m:3});for(let i=0;i<7;i++){const u=i/7*6.283;m.kut(-7.5+Math.cos(u)*4.3,Math.sin(u)*4.3,z+10.5,1.1,1.1,.9,CRNO,{m:3})}
  if(!ol)for(const k of[-1,1])m.tijelo([[-10,k*4,z+12.6],[-5,k*4,z+12.6],[-5.5,k*6.4,z+15],[-9.5,k*6.4,z+15]],[[-10,k*4.5,z+12.4],[-5,k*4.5,z+12.4],[-5.5,k*6.9,z+14.8],[-9.5,k*6.9,z+14.8]],t);
  m.kut(3.5,-4.6,z+9.4,4.6,4,.45,svj(b,.04));m.valj([4,4.6,z+9.4],[4,4.6,z+10.6],1.5,t,{n:10});return m}

/* ---- laki tenk, po uzoru na Pz II ---- */
function trupLaki(faza,ol){const m=new Model(),b='#7c7e6d',t=svj(b,-.22);
  m.prof([[-27,8],[-25,4.6],[23,4.6],[29,9],[27,12.6],[-27.5,13.2]],-9,9,b);
  for(const k of[-1,1]){gusjenicaM(m,k,{b:k*11.9,w:2.2,ff:25,zf:8.8,rf:4.7,fr:-25.6,zr:7.9,rr:4,d0:-19,d1:18,zt:12.9},faza);zvijezda(m,25,k*11.9,8.8,3.9,k,b,1);zvijezda(m,-25.6,k*11.9,7.9,3.2,k,b);
    for(let i=0;i<5;i++){const f=-17.6+i*8.6;kotacM(m,f,k*12,5.3,3.9,3.4,k,b,{vij:6});for(let j=0;j<3;j++)m.cijev([[f-5+j*.9,k*13.9,8.3-j*.75],[f,k*13.9,6.1]],.42,CELIK,{n:4})}for(let i=0;i<4;i++)m.valj([-16+i*11,k*10.4,11.5],[-16+i*11,k*13.6,11.5],1.25,t,{n:10,m:1,kraj:b,dno:b});
    m.kut(-.5,k*11.6,14,57,5.4,.6,svj(b,.04));m.tijelo([[28,k*8.9,14],[28,k*14.3,14],[31.6,k*14.3,10.8],[31.6,k*8.9,10.8]],[[28,k*8.9,14.6],[28,k*14.3,14.6],[32.1,k*14.3,11.1],[32.1,k*8.9,11.1]],b);for(let i=0;i<7;i++)m.kut(-25+i*8.2,k*14.25,13.4,.45,.4,1.4,t)}
  m.tijelo([[12,-9,13],[27.5,-9,12.4],[27.5,9,12.4],[12,9,13]],[[12,-9,16],[26.6,-9,13.2],[26.6,9,13.2],[12,9,16]],b);m.kut(-2,0,14.4,29,26,5.8,b,{sp:1,sb:.5});m.kut(-21.6,0,13.2,12,23,5.8,svj(b,-.03),{st:1.6,sb:1});
  m.kut(12.8,-4.5,16.6,.9,5.6,1.9,t);m.kut(13.3,-4.5,17.3,.4,4.2,.45,CRNO,{m:3});m.kut(12.9,5,17,.7,3,1.5,t);
  for(const k of[-1,1]){m.kut(5,k*13,17.3,3,.5,1.3,t);m.kut(5,k*13.25,17.7,2,.3,.35,CRNO,{m:3});m.znak(-7,k*12.95,17.3,1.9,k);svjetlo(m,29,k*11.4,16.6,t);m.cijev([[28.6,k*11.4,14.6],[28.6,k*11.4,15.8]],.45,t)}
  m.kut(20,-4,14.3,5.4,5,.5,svj(b,.05));m.valj([21,4.5,14.2],[21,4.5,15],2,svj(b,.05),{n:10});for(const q of[-6,6]){m.kut(29,q,8.2,1.8,1,2,CELIK);m.cijev([[29.6,q,9],[31,q,8],[30.4,q,6.8]],.45,CELIK)}
  m.kut(-21,4.8,19,8,9.4,.4,svj(b,.05));for(let i=0;i<5;i++)m.kut(-24+i*1.6,4.8,19.3,.7,7.8,.3,CRNO,{m:3});m.kut(-21,-5.4,19,8,8,.45,svj(b,.02));m.cijev([[-22.6,-7,19.9],[-22.6,-4,19.9]],.28,CELIK);
  m.valj([-29,-7,11],[-29,5,11],2.1,'#6d4c38',{n:12,m:1,kraj:'#3a2a20',dno:'#3a2a20'});for(const q of[-5,0,3])m.valj([-29,q,11],[-29,q+.6,11],2.3,t,{n:12});m.cijev([[-29,5,11],[-29.8,8,12.6],[-31,8.4,13]],.75,'#4a3528',{m:1});
  const z=14.7;m.cijev([[0,12.2,z+.5],[12,12.2,z+.5]],.45,DRVO);m.kut(14,12.2,z,3.6,2.4,.6,CELIK,{sp:1});m.kut(-17,11.8,z,8,4,3.4,svj(b,-.06));m.kut(-17,13.9,z+1.5,1.3,.4,.9,CELIK);m.kut(-8,12,z,5,3.2,2.2,'#4a4740');
  kanta(m,-4,-11.8,z,'#5c6152',1);kanta(m,-10.5,-11.8,z,'#66594a',1);m.cijev([[3,-12,z+.5],[18,-12,z+.5]],.45,CELIK);m.valj([-22,-11.6,z+1.5],[-15.6,-11.6,z+1.5],1.6,SUKNO,{n:10,m:2});for(const q of[-20.5,-17])m.valj([q,-11.6,z+1.5],[q+.5,-11.6,z+1.5],1.75,DRVO,{n:10});
  m.cijev([[-26,8.6,19.3],[-14,12.6,15.1],[2,13.4,15.1]],.4,'#3d3a33');if(!ol)m.cijev([[-9,-12.6,20.2],[-10,-13,38]],.25,'#22211d',{n:4,m:3});return m}
function kupolaLaka(tr,ol){const m=new Model(),b='#82856f',t=svj(b,-.22),z=20.2,D=[[8.6,-5.6],[8.6,5.6],[2,9.6],[-6.6,9],[-10,5],[-10,-5],[-6.6,-9],[2,-9.6]],G=[[7,-4.8],[7,4.8],[1.4,7.2],[-5.8,6.8],[-8.6,3.8],[-8.6,-3.8],[-5.8,-6.8],[1.4,-7.2]];
  m.valj([0,0,z-.4],[0,0,z+.5],8.6,t,{n:18});m.tijelo(D.map(p=>[...p,z+.3]),G.map(p=>[...p,z+7]),b);m.kut(8.6,0,z+1.3,1.8,10.4,5,svj(b,.03),{sp:.4});const p=-tr*2,o=z+3.9;
  m.valj([9,-1.6,o],[11.4,-1.6,o],1.7,t,{n:10});m.valj([11+p,-1.6,o],[17+p,-1.6,o],1.05,b,{n:10});m.valj([17+p,-1.6,o],[26+p,-1.6,o],.68,CELIK,{n:8});m.valj([25.4+p,-1.6,o],[28.4+p,-1.6,o],1.05,CRNO,{n:8});m.valj([9,3.2,o],[10.6,3.2,o],1.3,t,{n:8});m.cijev([[10.4,3.2,o],[16,3.2,o+.1]],.55,CRNO);m.kut(9.7,-4.4,o+.2,.4,1.5,1,CRNO,{m:3});
  for(const k of[-1,1]){m.kut(-1,k*8.6,z+3.6,2.8,.9,1.5,t);m.kut(-1,k*9.05,z+4.1,2,.3,.4,CRNO,{m:3});m.broj('21',-5,k*8,z+3.2,3.2,k,'#e9e2cc',q=>[q[0],q[1]-k*(q[2]-z-3.2)*.33+k*.62,q[2]])}
  m.kut(-11.6,0,z+1.4,3,9,4,svj(b,-.06),{st:.4});m.valj([-2.4,1,z+6.8],[-2.4,1,z+9],3.6,b,{n:14,r2:3.3});for(let i=0;i<7;i++){const u=i/7*6.283;m.kut(-2.4+Math.cos(u)*3.35,1+Math.sin(u)*3.35,z+7.6,.9,.9,.7,CRNO,{m:3})}
  m.tijelo([[-4.8,-1.2,z+9],[0,-1.2,z+9],[0,3.2,z+9],[-4.8,3.2,z+9]],[[-4.8,-1.2,z+9.4],[0,-1.2,z+9.4],[0,3.2,z+9.4],[-4.8,3.2,z+9.4]],svj(b,.06));m.cijev([[-3.4,1,z+9.9],[-1.4,1,z+9.9]],.3,CELIK);for(const[f,q]of[[5,-3.6],[5,3.8],[-7,-3.4]])m.cijev([[f-.7,q,z+7],[f-.4,q,z+7.8],[f+.4,q,z+7.8],[f+.7,q,z+7]],.28,CELIK);return m}

/* ---- kamion ---- */
function kamionM(ol){const m=new Model(),b='#767654',t=svj(b,-.25),pl='#958d5f';
  for(const q of[-6,6])m.kut(-2,q,8.4,74,2,2.4,'#3f3d31');m.valj([24,-13,7.4],[24,13,7.4],1,CELIK);m.valj([-22,-13,7.4],[-22,13,7.4],1.2,CELIK);m.valj([-22,-2.6,7.6],[-22,2.6,7.6],3,t,{n:10});m.cijev([[-22,0,7.6],[12,0,9]],.8,CELIK);
  for(const k of[-1,1]){kotacM(m,24,k*13.2,7.4,7.2,4.2,k,b,{gazna:1});kotacM(m,-22,k*13.2,7.4,7.2,4.6,k,b,{gazna:1});
    const L=[];for(let i=0;i<=6;i++){const u=.25+i/6*2.75;L.push([24+Math.cos(u)*9,7.4+Math.sin(u)*8.7])}for(let i=0;i<6;i++){const A=L[i],B=L[i+1];m.tijelo([[A[0],k*9.4,A[1]],[B[0],k*9.4,B[1]],[B[0],k*16,B[1]],[A[0],k*16,A[1]]],[[A[0],k*9.4,A[1]+.7],[B[0],k*9.4,B[1]+.7],[B[0],k*16,B[1]+.7],[A[0],k*16,A[1]+.7]],b)}m.kut(11,k*13.4,8.6,9,5,.7,t);
    svjetlo(m,37,k*10.6,17.5,t);m.kut(0,k*12.4,6.4,9,5,5,svj(b,-.1));m.valj([4.4,k*12.4,9],[5,k*12.4,9],1,CELIK)}
  // hauba, hladnjak, kabina
  m.tijelo([[22,-8.6,11],[38,-7.6,11],[38,7.6,11],[22,8.6,11]],[[22,-8.6,24.4],[37,-6.4,20],[37,6.4,20],[22,8.6,24.4]],b);for(let i=0;i<7;i++)m.kut(38,(i-3)*1.9,12.4,.7,.7,6.6,CRNO,{m:3});m.cijev([[22,0,24.7],[37,0,20.3]],.35,t);for(const k of[-1,1])for(let i=0;i<5;i++)m.kut(25+i*2,k*(8.5-i*.14),14.6,.9,.4,4,CRNO,{m:3});
  m.valj([40.4,-15,10],[40.4,15,10],1.2,t);for(const q of[-6,6])m.kut(38.6,q,9,3,1.6,2,t);m.lice([[41.7,-4,9],[41.7,4,9],[41.7,4,11],[41.7,-4,11]],'#e6dfc8',3,[30,0,10]);
  m.kut(14.6,0,11,15,28,12.6,b);m.kut(13.6,0,23.6,13,27,8.4,b,{sp:2.4,sb:1});m.kut(12.6,0,32,11,25.4,1,pl,{m:2,sp:.6,sb:.6});
  const st=ol?CRNO:'#8fa8a8';for(const q of[-6.2,6.2])m.tijelo([[20.3,q-5.4,24.6],[20.3,q+5.4,24.6],[18.3,q+5.2,31],[18.3,q-5.2,31]],[[20.5,q-5.4,24.6],[20.5,q+5.4,24.6],[18.5,q+5.2,31],[18.5,q-5.2,31]],st,{m:3});
  for(const k of[-1,1]){m.lice([[9,k*13.45,24.8],[17.4,k*13.45,24.8],[16.2,k*12.75,30.6],[9,k*12.75,30.6]],st,3,[13,0,27]);m.cijev([[7.6,k*14.1,12],[7.6,k*14.1,23.4]],.25,t,{n:4});m.cijev([[20,k*14.1,12],[20,k*14.1,23.4]],.25,t,{n:4});m.kut(9.6,k*14.3,20.6,2.4,.6,.6,CELIK);if(!ol){m.cijev([[20,k*13.6,26],[21.6,k*16.6,27]],.3,CELIK);m.kut(21.6,k*17,25.6,.6,2.2,3,t)}}
  // sanduk s daskama
  m.kut(-17,0,11.4,47,31,1.4,'#5f4c31');for(const k of[-1,1]){for(let i=0;i<3;i++)m.kut(-17,k*15.4,12.8+i*2.3,47,.8,2.05,i%2?svj(b,-.04):b);for(let i=0;i<6;i++)m.kut(-38.6+i*8.7,k*16,12.2,1.1,.6,7.8,t)}for(const f of[-40.4,6.4])for(let i=0;i<3;i++)m.kut(f,0,12.8+i*2.3,.8,31,2.05,i%2?svj(b,-.04):b);
  const A=[];for(let i=0;i<=10;i++){const u=i/10*3.14159;A.push([-Math.cos(u)*15,26+Math.sin(u)*9.5])}A.unshift([-15,19.6]);A.push([15,19.6]);
  if(!ol){for(let j=0;j<4;j++){const f0=-40.5+j*11.75,f1=f0+11.75;for(let i=0;i<A.length-1;i++)for(let h=0;h<2;h++){const e=h?f1:f0,c=(f0+f1)/2,R=(p,d)=>[0,p[0]*(1-d),p[1]-d*9];const P=(f,p,d)=>[f,R(p,d)[1],R(p,d)[2]];m.lice([P(e,A[i],0),P(e,A[i+1],0),P(c,A[i+1],.05),P(c,A[i],.05)],pl,2,[c,0,20])}}
    m.lice(A.map(p=>[6.5,...p]),svj(pl,-.1),2,[0,0,24]);const r=A.map(p=>[-40.5,...p]);m.lice(r,svj(pl,-.1),2,[0,0,24]);m.lice([[-40.7,-8,20],[-40.7,8,20],[-40.7,7,31],[-40.7,-7,31]],'#2a261b',3,[0,0,24]);for(let j=0;j<5;j++)for(const k of[-1,1])m.cijev([[-40+j*11.6,k*15.2,20.5],[-40+j*11.6,k*16.1,16]],.22,'#d5caa4',{n:4,m:3});
    for(const k of[-1,1]){const K=(r,c,o)=>{const L=[];for(let i=0;i<14;i++){const u=i/14*6.283;L.push([13+Math.cos(u)*r,k*(14.1+o),17.6+Math.sin(u)*r])}m.lice(L,c,3,[13,0,17])};K(2.9,'#ece5d0',.1);K(2.2,'#8d2f26',.2);K(1.2,'#ece5d0',.3)}}
  else for(let j=0;j<5;j++)m.cijev(A.map(p=>[-40+j*11.6,p[0]*(1-j%2*.08),p[1]-(j==2?5:0)]),.55,'#5a4a3a');
  return m}

/* ---- naša oružja ---- */
const BRIT='#7f7c50';
function granataM(m,f,b,z,v=6.4,r=.85,vrh='#4c4a3e'){m.valj([f,b,z],[f,b,z+v*.62],r,MJED,{n:8,m:4});m.valj([f,b,z+v*.62],[f,b,z+v],r*.9,vrh,{n:8,r2:.15})}
function sandukM(m,f,b,a,o={}){const i=m.l.length;m.kut(0,0,0,11,6.4,.8,'#6c6a42');for(const q of[-2.9,2.9])m.kut(0,q,.8,11,.6,4,'#7a7749');for(const q of[-5.2,5.2])m.kut(q,0,.8,.6,6.4,4,'#74714a');m.kut(0,0,.8,9.8,5.2,1.2,'#2c2a1e');m.tijelo([[-5.5,3.2,4.8],[5.5,3.2,4.8],[5.5,4.4,9.6],[-5.5,4.4,9.6]],[[-5.5,3.8,4.6],[5.5,3.8,4.6],[5.5,5,9.4],[-5.5,5,9.4]],'#7f7c50');if(o.gran)for(let k=0;k<4;k++)m.valj([-4+k*2.6,-2.2,2.9],[-4+k*2.6,1.4,2.9],1,MJED,{n:8,m:4,r2:1}).valj([-4+k*2.6,1.4,2.9],[-4+k*2.6,2.6,2.9],.9,'#4c4a3e',{n:8,r2:.3});else for(let k=0;k<5;k++)m.kut(-3.8+k*1.9,0,2,1.2,4,1.4,MJED,{m:4});const c=Math.cos(a),s=Math.sin(a);m.preslikaj(i,q=>[f+q[0]*c-q[1]*s,b+q[0]*s+q[1]*c,q[2]])}
function stitM(m,f,P,boja,d=.9){m.tijelo(P.map(q=>[f+(q[2]||0),q[0],q[1]]),P.map(q=>[f+(q[2]||0)+d,q[0],q[1]]),boja)}
const ORUZJA_M={
  ptop(G,tr){const m=new Model(),b=BRIT,t=svj(b,-.24),L=G==0?53:38;m.valj([3,-14,7.2],[3,14,7.2],1.3,CELIK);for(const k of[-1,1]){kotacM(m,3,k*13.6,7.2,7.1,3.6,k,b,{gazna:1});m.tijelo([[2,k*3,8],[2,k*6,8],[-31,k*15,1],[-31,k*12,1]],[[2,k*3,11],[2,k*6,11],[-31,k*15,3.4],[-31,k*12,3.4]],svj(b,-.06));m.kut(-31.6,k*13.6,-.4,1,6.4,5,t);m.cijev([[-24,k*11.6,4.4],[-24,k*11.6,6.6],[-28,k*12.8,5.8],[-28,k*12.8,3.6]],.4,CELIK);m.cijev([[-10,k*6.6,8.2],[-14,k*7.8,7.6]],.9,DRVO)}
    m.kut(0,0,8,11,9,4,t);m.valj([0,0,12],[0,0,13.6],4,b,{n:12});for(const k of[-1,1])m.kut(1,k*3.3,13,7,1,5.6,b,{sp:2,st:2});
    m.nagni(1,16.6,.03,()=>{const p=-tr*6;m.kut(4,0,13.6,24,4,2,svj(b,-.1));m.valj([-6,0,14.6],[15,0,14.6],.9,CELIK);m.kut(-10+p,0,13.8,7,5,5.6,CELIK);m.kut(-13.7+p,0,15,.8,2.8,3.2,CRNO,{m:3});m.cijev([[-10+p,2.6,17],[-10.6+p,5,18.6]],.45,CELIK);m.valj([-7+p,0,16.6],[12+p,0,16.6],2.1,b,{n:12});m.valj([12+p,0,16.6],[L+p,0,16.6],1.65,b,{n:12,r2:1.3});
      if(G==0){m.valj([L+p,0,16.6],[L+1+p,0,16.6],2.5,t,{n:12});m.valj([L+1+p,0,16.6],[L+3+p,0,16.6],1.5,CRNO,{n:10});m.valj([L+3+p,0,16.6],[L+4.2+p,0,16.6],2.5,t,{n:12});m.valj([L+4.2+p,0,16.6],[L+6+p,0,16.6],1.7,t,{n:12,kraj:CRNO})}else m.valj([L+p,0,16.6],[L+2+p,0,16.6],1.8,t,{n:12,kraj:CRNO})});
    for(const k of[-1,1]){stitM(m,9,[[k*3,8],[k*15.5,7],[k*15.5,22,-1.6],[k*12,25.4,-2],[k*3,25.4,-2]],b);m.tijelo([[9,k*15.5,8],[7.4,k*15.5,22],[1,k*20,20],[2.6,k*20,9]],[[9.9,k*15.5,8],[8.3,k*15.5,22],[1.9,k*20.4,20],[3.5,k*20.4,9]],svj(b,-.05));for(let i=0;i<5;i++)m.kut(9.5-i*.3,k*14.6,9.4+i*2.8,1.2,.6,.6,t);for(let i=0;i<4;i++)m.kut(7.7,k*(4+i*2.5),24.2,1.2,.6,.6,t);m.cijev([[8,k*9,22],[-1,k*5,13]],.45,CELIK)}
    stitM(m,9,[[-3,8],[3,8],[3,13.4,-.6],[-3,13.4,-.6]],b);stitM(m,7.4,[[-3,20.4],[3,20.4],[3,25.4,-.4],[-3,25.4,-.4]],b);m.rucka(-3,-6.4,14.6,'b',2.4);m.rucka(-6,-5,11.6,'b',1.9);m.kut(-1,-4.9,19,4.6,1.6,1.7,CRNO);m.valj([-4,-4.9,20],[-5.6,-4.9,20],.9,CRNO,{n:8});
    sandukM(m,-16,22,.4,{gran:1});for(let i=0;i<4;i++)granataM(m,-22+i*2.2,-20+i%2*1.6,0);if(G==1){sandukM(m,-28,23,1.2,{gran:1});m.kut(-25,-24,0,8,5,4.4,DRVO);for(let i=0;i<3;i++)m.cijev([[-12-i*2.6,18-i,.8],[-8-i*2.6,20-i,.8]],.8,MJED,{m:4,n:8})}return m},
  haubica(G,tr){const m=new Model(),b=BRIT,t=svj(b,-.24),v=G==0?1.18:1,L=(G==0?50:42);m.valj([0,0,.1],[0,0,.8],24,'#5d5b3f',{n:24,vrh:0,kraj:'#6b6848'});m.valj([0,0,.8],[0,0,.95],20.4,'#4a4226',{n:24});for(let i=0;i<8;i++){const u=i/8*6.283;m.cijev([[0,0,1.1],[Math.cos(u)*23,Math.sin(u)*23,1.1]],.8,'#6b6848',{n:4})}
    m.valj([3,-15,10],[3,15,10],1.5,CELIK);for(const k of[-1,1]){kotacM(m,3,k*15,10.2,9.8,4.4,k,b,{gazna:1,vij:8});m.tijelo([[4,k*4,9],[4,k*6.6,9],[-36,k*4.6,1.6],[-36,k*2.4,1.6]],[[4,k*4,13],[4,k*6.6,13],[-36,k*4.6,4.6],[-36,k*2.4,4.6]],svj(b,-.06));m.kut(2,k*4.6,13,9,1.2,6.4,b,{sp:2.4,st:2.4})}
    for(const f of[-14,-26])m.kut(f,0,3+(f+36)*.13,2.4,8,2,t);m.kut(-37,0,-.4,1.4,12,6.4,t);m.kolut(-39,0,4.4,'b',1.6,.5,CELIK,8);m.cijev([[-31,-5,5],[-35,-9.6,8.4]],.6,DRVO);m.kut(-20,0,6.8,9,6,.5,svj(b,.03));
    m.nagni(2,19,.5,()=>{const p=-tr*8;m.kut(8,0,14.2,32,5,2.6*v,svj(b,-.1));m.valj([-4,0,21.8+v],[17,0,21.8+v],1.3,t,{n:10});m.kut(-10+p,0,15.6,8,6.4*v,6.8*v,CELIK);m.kut(-14.3+p,0,17.4,.9,3.6,3.6,CRNO,{m:3});m.cijev([[-10+p,3.2,20],[-11+p,6.6,21.6]],.5,CELIK);m.valj([-6+p,0,19],[16+p,0,19],2.9*v,b,{n:14});m.valj([16+p,0,19],[L+p,0,19],2.35*v,b,{n:14,r2:1.9*v});m.valj([16+p,0,19],[17.4+p,0,19],3.1*v,t,{n:14});
      if(G==0){m.valj([L+p,0,19],[L+1.4+p,0,19],3.7,t,{n:12});m.valj([L+1.4+p,0,19],[L+3.6+p,0,19],2.2,CRNO,{n:10});m.valj([L+3.6+p,0,19],[L+5+p,0,19],3.7,t,{n:12});m.valj([L+5+p,0,19],[L+7.4+p,0,19],2.6,t,{n:12,kraj:CRNO})}else m.valj([L+p,0,19],[L+2.6+p,0,19],2.6,t,{n:12,kraj:CRNO})});
    for(const k of[-1,1]){stitM(m,8,[[k*4.4,10],[k*12,10],[k*12,20,-1],[k*16.6,21,-1.2],[k*16.6,27,-2.4],[k*13,29,-2.8],[k*4.4,29,-2.8]],b);m.tijelo([[6.8,k*16.6,21],[5.6,k*16.6,27],[1,k*20,26],[2,k*20,21.4]],[[7.7,k*16.6,21],[6.5,k*16.6,27],[1.9,k*20.3,26],[2.9,k*20.3,21.4]],svj(b,-.05));for(let i=0;i<5;i++)m.kut(6.2,k*(5.6+i*2.4),27.6,1.2,.65,.65,t);for(let i=0;i<4;i++)m.kut(8.4,k*11,11.4+i*2.4,1.2,.65,.65,t)}stitM(m,8,[[-4.4,10],[4.4,10],[4.4,14],[-4.4,14]],b);
    m.rucka(-4,-7.4,16.6,'b',2.9);m.rucka(-7.6,7.4,15,'b',2.4);m.kut(-1,-6.6,22.6,3.4,2,3.4,CRNO);m.cijev([[-1,-6.6,26],[-1,-6.6,28]],.5,CRNO);
    const E=[];for(let i=0;i<(G==1?9:6);i++)E.push([-20-(i%3)*2.8,-22-((i/3)|0)*2.8]);for(const[f,q]of E)granataM(m,f,q,0,8.4,1.15,'#5c5a3a');sandukM(m,-20,20,-.2,{gran:1});m.kut(-30,21,0,9,6,4.6,DRVO);m.kut(-30,21,4.6,8,5.4,3.6,svj(DRVO,.1));return m},
  patop(G,tr,gore){const m=new Model(),b=BRIT,t=svj(b,-.24),n=gore?.86:.2;for(let i=0;i<4;i++){const u=i*1.5708+.785,c=Math.cos(u),s=Math.sin(u);m.tijelo([[c*3-s*1.6,s*3+c*1.6,1.6],[c*3+s*1.6,s*3-c*1.6,1.6],[c*24+s*1.1,s*24-c*1.1,1.6],[c*24-s*1.1,s*24+c*1.1,1.6]],[[c*3-s*1.6,s*3+c*1.6,4.8],[c*3+s*1.6,s*3-c*1.6,4.8],[c*24+s*1.1,s*24-c*1.1,3.4],[c*24-s*1.1,s*24+c*1.1,3.4]],svj(b,-.1));m.valj([c*24,s*24,0],[c*24,s*24,.8],3,CELIK,{n:12});m.valj([c*24,s*24,.8],[c*24,s*24,6.6],.75,CELIK,{n:8});m.cijev([[c*24-s*1.8,s*24+c*1.8,6.4],[c*24+s*1.8,s*24-c*1.8,6.4]],.4,CRNO)}
    m.valj([0,0,1],[0,0,7],6.6,t,{n:16,r2:5.6});m.valj([0,0,7],[0,0,8.6],8.4,b,{n:18});for(let i=0;i<12;i++){const u=i/12*6.283;m.valj([Math.cos(u)*7.4,Math.sin(u)*7.4,8.6],[Math.cos(u)*7.4,Math.sin(u)*7.4,9.1],.5,CRNO,{n:5})}m.kut(-5,0,8.6,22,18,.8,svj(b,.02));
    const S=G==0?6.6:4.4;for(const k of[-1,1]){m.prof([[-5,9.4],[6,9.4],[3.4,20.4],[-2.4,20.4]],k*S-.7,k*S+.7,b);m.valj([.4,k*(S+.6),18.4],[.4,k*(S+1.7),18.4],1.7,CELIK,{n:10})}
    m.nagni(.4,18.4,n,()=>{const p=-tr*4.4;for(const q of G==0?[-3.1,3.1]:[0]){m.kut(-5,q,15.6,17,4.4,5.8,svj(b,-.06));m.kut(-14.4,q,16.4,2.4,3.2,4,CELIK);m.kut(-4,q,21.4,5,4.2,1.4,CELIK);for(let i=0;i<4;i++)m.valj([-5.8+i*1.3,q-1.6,23.4],[-5.8+i*1.3,q+1.2,23.4],.62,MJED,{n:7,m:4});m.kut(-6.9,q,22.4,.4,3.6,3,CELIK);m.kut(-.9,q,22.4,.4,3.6,3,CELIK);
      m.valj([3+p,q,18.4],[7+p,q,18.4],2.3,t,{n:12});for(let i=0;i<5;i++)m.valj([7+i*1.5+p*(1-i/6),q,18.4],[7.8+i*1.5+p*(1-i/6),q,18.4],2,CELIK,{n:10});m.valj([6+p,q,18.4],[31+p,q,18.4],1.35,b,{n:10,r2:1.1});m.valj([31+p,q,18.4],[35.6+p,q,18.4],1.15,t,{n:12,r2:2.5,kraj:CRNO})}
      for(const k of[-1,1]){m.cijev([[3,k*(S+2),19.6],[3,k*(S+2.8),22.4]],.4,CRNO);m.kolut(3,k*(S+2.8),24.6,'f',2.3,.3,CRNO,12);m.kolut(3,k*(S+2.8),24.6,'f',1.1,.22,CRNO,8);m.cijev([[3,k*(S+2.8)-2.3,24.6],[3,k*(S+2.8)+2.3,24.6]],.18,CRNO,{n:4})}});
    for(const k of[-1,1]){m.rucka(2,k*(S+5),14,'f',2.3);m.cijev([[2,k*S,14],[2,k*(S+5),14]],.45,CELIK);m.cijev([[-9,k*6.4,9],[-9,k*6.4,12]],.6,CELIK);m.kut(-9.4,k*6.4,12,4,4.6,.9,DRVO);m.kut(-11.4,k*6.4,12.8,.7,4.4,3.6,DRVO);m.cijev([[1,k*9,9.4],[5,k*9.6,7.4]],.6,CELIK)}
    if(G==1)for(const k of[-1,1])stitM(m,8,[[k*(S+1),9],[k*16,9],[k*16,19,-1.4],[k*13,23,-2],[k*(S+1),23,-2]],b);
    sandukM(m,-19,-13,.5,{gran:1});for(let i=0;i<5;i++)m.cijev([[-22+i*2,16+i%2*1.4,.7],[-18+i*2,17.6+i%2*1.4,.7]],.65,MJED,{m:4,n:7});return m},
  minobacac(G,tr){const m=new Model(),b=BRIT,t=svj(b,-.26),r=G==0?3.5:2.6,d=tr*2.4,ba=G==1?'#9a4f2c':b;m.kut(-3,0,0,15,13,1.3,CELIK,{sb:.6,sp:.6,st:.6});for(const q of[-3.6,0,3.6])m.kut(-3,q,1.3,13,.8,.8,CRNO);m.cijev([[-10,-3,1.6],[-11.4,0,2.4],[-10,3,1.6]],.5,CELIK);m.valj([-4,0,1.4],[-4,0,3.4],2.6,t,{n:10});
    m.nagni(-4,3,1.1,()=>{const p=-d;m.valj([-2.2+p,0,3],[1+p,0,3],r*.72,CELIK,{n:12});m.valj([1+p,0,3],[29+p,0,3],r,ba,{n:16,kraj:CRNO});for(const q of[3,10.5,20,27.4])m.valj([q+p,0,3],[q+1.3+p,0,3],r+.45,t,{n:16,kraj:q>27?CRNO:t,dno:t});m.valj([28.7+p,0,3],[29.1+p,0,3],r+.4,CELIK,{n:16,kraj:CRNO});if(G==1)for(const q of[14,16.5])m.valj([q+p,0,3],[q+.9+p,0,3],r+.15,'#e0b64a',{n:16});m.kut(20.6+p,0,3+r-.4,2.6,2.6,2.2,t)});
    const C=[7.6,0,21.4];for(const k of[-1,1]){m.cijev([C,[16,k*9.6,.6]],.95,b,{n:8});m.valj([16,k*9.6,0],[16,k*9.6,.7],1.7,CELIK,{n:8});m.valj([11.6,k*4.6,11.4],[12.4,k*5.5,9.2],1.3,t,{n:8})}m.cijev([[12.6,-5.9,8.4],[12.6,0,7.4],[12.6,5.9,8.4]],.35,CELIK);m.cijev([[9.2,0,20],[12.6,0,8]],.7,CELIK);m.rucka(13.2,0,9.4,'f',1.7);m.cijev([[7.6,-5,21.4],[7.6,5,21.4]],.7,CELIK);m.kut(7,-5.6,21,2,1.6,4,CRNO);m.valj([6,-5.6,25],[9,-5.6,25.4],.7,CRNO,{n:8});
    const mina=(f,q,z=0)=>{const c=G==1?'#a5532d':'#6b6a42',R=G==0?1.9:1.55;m.valj([f,q,z],[f,q,z+1.8],.5,CELIK,{n:6});for(let i=0;i<4;i++){const u=i*1.57;m.kut(f+Math.cos(u)*.8,q+Math.sin(u)*.8,z,.9,.9,1.8,CELIK,{m:1})}m.valj([f,q,z+1.8],[f,q,z+4],.6,c,{r2:R,n:10});m.valj([f,q,z+4],[f,q,z+6],R,c,{n:10});m.valj([f,q,z+6],[f,q,z+8.4],R,c,{r2:.5,n:10});m.valj([f,q,z+8.4],[f,q,z+9.2],.45,MJED,{n:6,m:4})};
    m.kut(-16,15,0,10,7,3,DRVO);m.kut(-16,15,3,9,6,.3,'#2e2616');for(let i=0;i<6;i++)mina(-19+(i%3)*3,13.4+((i/3)|0)*3.4,1.6);mina(-16,-16.4);mina(-12,-18.6);if(G==1)kanta(m,-20,-14,0,'#8d3b28');return m},
  mitraljez(G,tr){const m=new Model(),b='#62614e',t=CRNO,z=15,K=BRIT;for(const e of[[10.4,-9],[10.4,9],[-15,0]]){m.cijev([[0,0,10],[e[0],e[1],.9]],1.05,K,{n:8});m.valj([e[0],e[1],0],[e[0],e[1],.8],1.6,CELIK,{n:8});m.valj([e[0]*.55,e[1]*.55,4.3],[e[0]*.62,e[1]*.62,3.8],1.5,svj(K,-.25),{n:8})}m.valj([0,0,8.6],[0,0,12],2,svj(K,-.2),{n:12});m.kolut(0,0,11.4,'z',3.2,.5,CELIK,14);m.kut(1,0,11.8,6,3.4,1.6,svj(K,-.15));m.cijev([[-4,0,8],[-5,0,13]],.55,CELIK);m.rucka(-3.6,2.2,10.6,'b',1.6);
    const p=-tr*2,R=G==0?3:2.3,L=G==1?24:20;m.kut(-4+p,0,z-2.6,13,3.4,5.4,b);m.kut(-4+p,0,z+2.8,12,2.8,.5,svj(b,.12));m.kut(-4+p,1.9,z-.6,9,.5,1.6,svj(b,-.2));for(const k of[-1,1])m.cijev([[-10.4+p,k*1.3,z+2],[-13.6+p,k*1.5,z+1.6],[-13.8+p,k*1.5,z-1.8]],.65,DRVO,{n:7});m.cijev([[-4+p,2,z],[-6+p,4.2,z+2]],.45,CELIK);
    if(G==1){m.valj([2.4+p,0,z],[14+p,0,z],1.7,'#97733a',{n:12,m:4});for(let i=0;i<5;i++)m.valj([3.6+i*2.1+p,0,z],[4.4+i*2.1+p,0,z],2.1,b,{n:12});m.valj([14+p,0,z],[L+4+p,0,z],1,CELIK,{n:10});m.valj([L+3+p,0,z],[L+7+p,0,z],1.3,CRNO,{n:10,r2:1.9})}
    else{m.valj([2.4+p,0,z],[L+p,0,z],R*.92,svj(K,-.08),{n:14});for(let i=0;i<9;i++){const f=3+i*(L-4)/9;m.valj([f+p,0,z],[f+.85+p,0,z],R*1.06,svj(K,.05),{n:14})}m.valj([L+p,0,z],[L+1+p,0,z],R*1.1,K,{n:14});m.valj([L+1+p,0,z],[L+4.4+p,0,z],1,CELIK,{n:10});m.valj([L+4+p,0,z],[L+6.4+p,0,z],1.6,CRNO,{n:10,r2:1.9})}
    m.cijev([[L-2+p,0,z+R],[L-2+p,0,z+R+2]],.35,t);m.cijev([[-7+p,0,z+3],[-7+p,0,z+6]],.3,t);m.kut(-7+p,0,z+5.4,.4,1.8,1.4,t);
    for(let i=0;i<9;i++){const q=i/8;m.kut(-3+p*(1-q),2+q*6.4,z-.8-q*q*8.6,2.6,.62,.8,i%2?MJED:'#d8b766',{m:4})}m.kut(-3,10.4,0,8,4.6,6.6,'#6c6b44');m.kut(-3,10.4,6.6,8.4,1.4,.5,svj(K,.05));m.lice([[-5.6,12.8,2],[-.4,12.8,2],[-.4,12.8,4],[-5.6,12.8,4]],'#d8cfa6',3,[-3,0,3]);
    if(G!=1){m.valj([11,-12.4,0],[11,-12.4,6.4],2.6,'#6c6b44',{n:12});m.valj([11,-12.4,6.4],[11,-12.4,7.4],1,CELIK,{n:8});m.cijev([[16,0,z-R],[15,-3,7],[14,-8,2.6],[11,-12.4,7]],.5,'#37332a',{m:1})}else{m.kut(-12,13,0,8,4.6,6.6,'#6c6b44');m.kut(-12,13,6.6,7,3.8,.6,MJED,{m:4})}
    if(G==0)for(const k of[-1,1])stitM(m,4,[[k*2.8,9],[k*12,8],[k*12,20,-1],[k*9,23,-1.4],[k*2.8,23,-1.4]],K);for(let i=0;i<8;i++)m.cijev([[-2+i*1.3,5-i%3*1.6,.5],[-1+i*1.3,5.9-i%3*1.6,.5]],.36,MJED,{n:5,m:4});return m},
  snajper(G,tr){const m=new Model(),z=16.6,p=-tr*2.6,c='#2f2e29';if(G==0){m.kut(-8+p,0,z-2.4,5,1.9,4.4,DRVO);m.kut(-1+p,0,z-1.4,12,1.9,2.9,c);m.kut(-4+p,0,z-4.4,1.6,1.3,3.2,DRVO);m.kut(.4+p,0,z+1.5,3.4,1.5,4.4,c);m.valj([5+p,0,z],[15+p,0,z],1.15,CELIK,{n:10});m.valj([15+p,0,z],[40+p,0,z],.85,CELIK,{n:8});for(const q of[40,42.2])m.valj([q+p,0,z],[q+1.3+p,0,z],1.9,CRNO,{n:10});for(const k of[-1,1])m.cijev([[16,0,z-1],[18,k*5.4,0]],.5,CELIK);m.valj([-3+p,-1.5,z+2.6],[3+p,-1.5,z+2.6],.75,CRNO,{n:8})}
    else{m.tijelo([[-11+p,-.7,z-3.4],[-3+p,-.8,z-1.3],[-3+p,.8,z-1.3],[-11+p,.7,z-3.4]],[[-11+p,-.7,z+.5],[-3+p,-.8,z+.5],[-3+p,.8,z+.5],[-11+p,.7,z+.5]],DRVO);m.kut(5+p,0,z-1.2,17,1.6,1.7,DRVO);m.kut(-.5+p,0,z,7,1.3,1.1,c);m.valj([2+p,0,z+.7],[26+p,0,z+.7],.58,CELIK,{n:8});m.valj([24.6+p,0,z+.7],[26.6+p,0,z+.7],.85,CRNO,{n:8});m.valj([13+p,0,z],[14+p,0,z],1.2,c,{n:8});m.cijev([[-1+p,1,z+.8],[-1.6+p,2.8,z+.2]],.35,CELIK);m.cijev([[13+p,0,z-1.2],[3+p,.2,z-3.4],[-8+p,0,z-2.6]],.3,'#5a4a2c',{m:2})}
    m.valj([-4+p,0,z+2.9],[5+p,0,z+2.9],.75,CRNO,{n:10});m.valj([5+p,0,z+2.9],[7.6+p,0,z+2.9],.8,CRNO,{n:10,r2:1.25,kraj:'#7fa6ad'});m.valj([-5.6+p,0,z+2.9],[-4+p,0,z+2.9],1.05,CRNO,{n:10});for(const q of[-2,3])m.kut(q+p,0,z+1,1,1.1,1.6,CRNO);m.kut(-9,-13,0,7,4.4,4.2,'#6c6b44');return m}
};
/* ---- dvokrilac Hs 123 ---- */
function avionM(){const m=new Model(),b='#66714f',s='#808b66',t=svj(b,-.25),V=78,pl='#8fa3a0',R=[[-84,1.6,5.4,6],[-60,4,7.4,7],[-30,7.4,10.4,8],[0,9,12.4,8],[24,10.4,12.4,8],[36,10.4,11.6,8]],K=r=>{const L=[];for(let i=0;i<14;i++){const u=i/14*6.283;L.push([r[0],Math.cos(u)*r[1],r[3]+Math.sin(u)*r[2]])}return L};
  for(let i=0;i<5;i++)m.tijelo(K(R[i]),K(R[i+1]),i%2?b:svj(b,.03),{bezG:i<4,bezD:i>0});for(const q of[-58,-44,-31,-14,2,18])m.valj([q,0,8.2],[q+.01,0,8.2],.1,t);
  m.valj([36,0,8],[45,0,8],12.4,'#4a4b40',{n:20,r2:11,kraj:CRNO});for(let i=0;i<9;i++){const u=i/9*6.283;m.valj([45,0,8],[45,Math.cos(u)*9,8+Math.sin(u)*9],1.5,'#6f6a5c',{n:6,m:1});m.valj([35.5,Math.cos(u)*12,8+Math.sin(u)*12],[41,Math.cos(u)*12.8,8+Math.sin(u)*12.8],1.5,b,{n:6})}m.valj([45,0,8],[51,0,8],3.2,'#d2b03c',{n:12,r2:1,m:1});
  const krilo=(f,z,B,d,c,diz)=>{for(const k of[-1,1])for(let i=0;i<8;i++){const a=i/8*B,e=(i+1)/8*B,D=q=>q>B*.86?d*(1-(q-B*.86)/B*3.2):d,P=(q,h)=>{const w=D(q),y=z+q*diz+h;return[[f+w,k*q,y+(h?-.3:.4)],[f+w*.35,k*q,y+(h?.9:0)],[f-w,k*q,y]]};const A=P(a,0),E=P(e,0),G=P(a,1.7),H=P(e,1.7);m.tijelo([...A,...E.slice().reverse()],[...G,...H.slice().reverse()],i%3==1?svj(c,-.1):c,{});m.cijev([[f+d*.9,k*a,z+a*diz+1.9],[f-d,k*a,z+a*diz+1.9]],.25,t,{n:4});}for(const k of[-1,1]){const o=k*B*.68,q=z+Math.abs(o)*diz+2.75;const X=(a,e,c,h)=>m.lice([[f-a,o-e,q+h],[f+a,o-e,q+h],[f+a,o+e,q+h],[f-a,o+e,q+h]],c,3,[f,o,q-20]);X(7,3,'#ebe5d3',0);X(3,7,'#ebe5d3',0);X(7,1.5,'#181816',.2);X(1.5,7,'#181816',.2);m.lice([[f-d+.6,k*B*.5,z+B*.5*diz+2.6],[f-d*.45,k*B*.5,z+B*.5*diz+2.6],[f-d*.45,k*B*.84,z+B*.84*diz+2.6],[f-d+.6,k*B*.84,z+B*.84*diz+2.6]],svj(c,-.14),0,[f,0,z-20])}};
  krilo(16,-1,62,11,b,.03);krilo(24,26,V+4,13,s,.02);
  for(const k of[-1,1]){m.cijev([[20,k*42,1.6],[26,k*46,27]],1.2,t);m.cijev([[10,k*42,1.6],[17,k*46,27]],1.2,t);m.cijev([[22,k*6,18],[28,k*12,26]],1,t);m.cijev([[10,k*6,18],[16,k*12,26]],1,t);m.cijev([[18,k*10,3],[24,k*44,26]],.3,CRNO,{n:4});m.cijev([[24,k*12,26],[16,k*42,1.6]],.3,CRNO,{n:4});
    m.cijev([[20,k*9,2],[22,k*15,-12]],2,b);m.valj([22,k*13.4,-15],[22,k*16.8,-15],5,GUMA,{n:14,m:1});m.tijelo([[14,k*12.4,-13],[30,k*12.4,-13],[30,k*17.8,-13],[14,k*17.8,-13]],[[17,k*13.4,-7],[27,k*13.4,-7],[27,k*16.8,-7],[17,k*16.8,-7]],s);
    m.valj([18,k*26,-5.4],[32,k*26,-5.4],2.2,'#4b4c42',{n:10,r2:.8});m.valj([11,k*26,-5.4],[18,k*26,-5.4],1,'#4b4c42',{n:8,r2:2.2});m.tijelo([[-86,k*1,7],[-68,k*3,7],[-70,k*29,7.4],[-84,k*29,7.4]],[[-86,k*1,8.4],[-68,k*3,8.4],[-70,k*29,8.4],[-84,k*29,8.4]],s);m.cijev([[-76,k*18,7],[-74,k*3,1]],.6,t)}
  m.tijelo([[-88,-.8,8],[-66,-.8,10],[-76,-.8,30],[-88,-.8,29]],[[-88,.8,8],[-66,.8,10],[-76,.8,30],[-88,.8,29]],b);for(const k of[-1,1])m.znak(-81,k*.9,20,4,k);m.valj([-84,-1,0],[-84,1,0],2,GUMA,{n:10,m:1});
  m.valj([-3,0,20],[-3,0,20.6],6.6,CRNO,{n:14,m:3});m.tijelo([[4,-5.6,20],[4,5.6,20],[7.4,4,20],[7.4,-4,20]],[[3.4,-5,26],[3.4,5,26],[4.4,4,26],[4.4,-4,26]],pl,{m:3});m.valj([-4,0,18],[-4,0,24],3.6,'#4a4334',{n:10});m.valj([-4,0,24.6],[-4,0,29],2.7,'#5a4226',{n:10,r2:2.1});m.kut(-2,0,25.6,1.6,4,1.8,'#d9a983',{m:3});m.kut(-1.2,0,26.4,.6,3.8,1.2,'#25221c',{m:3});m.valj([-7,0,18],[-22,0,17],5,b,{n:12,r2:2});for(const k of[-1,1])m.znak(-46,k*6.1,8,4.4,k);return m}

/* ---- crtanje u igri ---- */
/* q: pomak kupole, pos: zapovjednik crtan rukom; f: broj faza gusjenice; tr: top je dio trupa */
const VOZ={srednji:{trup:(f,ol)=>trupSrednji(f,ol),kupola:(t,ol)=>kupolaSrednja(t,ol),q:.02,pos:1,sj:[-3,24,26,23,9]},laki:{trup:(f,ol)=>trupLaki(f,ol),kupola:(t,ol)=>kupolaLaka(t,ol),q:-.02,sj:[-1,20,18,17,7]},
  oklopni:{trup:(f,ol)=>trupOklopni(f,ol),kupola:(t,ol)=>kupolaOklopna(t,ol),q:-.02,f:1,sj:[0,20,14,13,6]},teski:{trup:(f,ol)=>trupTeski(f,ol),kupola:(t,ol)=>kupolaTeska(t,ol),q:.02,sj:[-4,26,30,27,11]},
  transporter:{trup:(f,ol,t,pun)=>trupTransporter(f,ol,pun)},jurisni:{trup:(f,ol,t)=>trupJurisni(f,ol,t),tr:1}};
function vozilo(g,x,y,a,v,o={}){if(v=='motor')return motor(g,x,y,a,o);
  if(v=='kamion'){const gar=o.boja?['#2c2621',.74]:0,[X,Y]=iso(x,y);otisni(g,STROJ.daj('kamion'+(gar?1:0),'',48,a,()=>kamionM(!!gar),{tlo:110,gar}),X,Y);return}
  tenkM(g,x,y,a,v,o)}
function tenkM(g,x,y,a,v,o,prazno){const V=VOZ[v],ol=!!o.olupina,gar=ol?['#2c2621',.74]:0,[X,Y]=iso(x,y),bl=o.boja&&!gar,tr=Math.round(Math.min(1,o.trz||0)*2),pun=V.kupola||V.tr?'':o.pun?'p':'',ton=STROJ.ton,tk=ton?ton.kl:'';
  const nf=V.f||4,faza=ol?0:(((Math.floor((o.t||0)/6*MJ/2.5*nf))%nf)+nf)%nf,tt=V.tr?tr:0,sj=V.sj?STROJ.model('sjena'+v,()=>{const m=new Model(),s=V.sj;m.kut(s[0],0,s[1],s[2],s[3],s[4],'#000000',{sb:2});return m}):null,F=[];for(let i=0;i<nf;i++)for(let j=0;j<(V.tr?3:1);j++)F.push(i+'_'+j);
  otisni(g,STROJ.daj(v+tk+(ol?'o':'')+pun,faza+'_'+tt,48,a,()=>V.trup(faza/nf,ol,tt/2,!!pun),{tlo:110,gar,ton,sjenari:sj,faze:F}),X,Y,bl);if(!V.kupola)return;
  const ka=o.kup??a,[A,B]=iso(x+Math.cos(a)*V.q,y+Math.sin(a)*V.q);otisni(g,STROJ.daj(v+tk+'K'+(ol?'o':''),tr,64,ka,()=>V.kupola(tr/2,ol),{gar,ton,cist:1,faze:[0,1,2]}),A,B,bl);
  if(V.pos&&!ol&&!prazno){const c=Math.cos(ka),s=Math.sin(ka),[P,Q]=iso(x+Math.cos(a)*V.q-c*7.5/MJ,y+Math.sin(a)*V.q-s*7.5/MJ,35.6);vojnikPoprsje(g,P,Q+1,c-s>0?1:-1)}}
/* oružje bez posade; van: uništeno i nagnuto */
function topM(g,k,x,y){const G=k.raz>2?k.gr:-1,gore=k.v=='patop'&&(k.gore||!k.trz)?1:0,tr=k.van?0:Math.round(Math.min(1,k.trz)*2),[X,Y]=iso(x,y);
  otisni(g,STROJ.daj(k.v+G+(gore?'g':'')+(k.van?'x':''),tr,64,k.kut,()=>{const m=ORUZJA_M[k.v](G,tr/2,gore);if(k.van)m.preslikaj(0,p=>{const a=.34,c=Math.cos(a),s=Math.sin(a),b=p[1]*c-p[2]*s,z=p[1]*s+p[2]*c;return[p[0]*(1-z*.004),b,Math.max(0,z-3)]});return m},{tlo:24,gar:k.van?['#2c2621',.6]:0,faze:[0,1,2]}),X,Y)}
function dvokrilac(g,x,y,z,a,t,pada){zrakoplov(g,'avion',x,y,z,a,t,pada)}
function zrakoplov(g,v,x,y,z,a,t,pada){const S=v=='stuka';const[X,Y]=iso(x,y,z),c=Math.cos(a),s=Math.sin(a),K=.98;g.save();g.translate(X,Y);if(pada)g.rotate(Math.sin(t*5)*.45);g.scale(K,K);otisni(g,STROJ.daj(v,'',96,a,()=>({stuka:stukaM,avion:avionM,kolibri:kolibriM,arado:aradoM})[v](),{cist:1}),0,0);
  if(v=='kolibri'){rotori(g,0,0,a,t);g.restore();return}if(v=='arado'){for(const k of[-36,36]){const P=f=>[(f*c-k*s-f*s-k*c)*KX,(f*c-k*s+f*s+k*c)*KY-3];crta(g,[P(-22),P(-44-Math.sin(t*50+k)*5)],'rgba(255,186,96,.75)',4);crta(g,[P(-40),P(-96)],'rgba(228,226,214,.3)',6)}g.restore();return}
  const e=S?[(c-s)*58*KX,(c+s)*58*KY-3.6]:[(c-s)*50*KX,(c+s)*50*KY-8],R=Math.abs(c+s)*6;g.fillStyle='rgba(238,236,220,.24)';g.beginPath();g.ellipse(...e,6+Math.abs(c+s)*15,24,0,0,7);g.fill();crta(g,[[e[0]-Math.cos(t*41)*(R+6),e[1]-Math.sin(t*41)*23],[e[0]+Math.cos(t*41)*(R+6),e[1]+Math.sin(t*41)*23]],'rgba(40,34,26,.55)',1.8);g.restore()}
