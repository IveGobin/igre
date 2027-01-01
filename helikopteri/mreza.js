/* Helikopteri: mali 3D crtač. Mreže trokuta, dubina po pikselu, sunce, odsjaj.
   Svijet: x ide desno-dolje, y lijevo-dolje, z gore; jedinica je jedno polje. */
'use strict';
const {abs,min,max,floor,ceil,round,sin,cos,atan2,hypot,sqrt,PI,random,exp}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,glat=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},rnd=(a,b)=>a+random()*(b-a);
const PX=32,PY=16,PZ=39.2; /* projekcija: piksela po polju */
const jed=v=>{const l=hypot(...v)||1;return v.map(a=>a/l)};
const SUNCE=jed([-.55,.5,.85]),POGLED=[.612,.612,.5],POLA=jed(SUNCE.map((a,i)=>a+POGLED[i]));
function slucaj(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const platno=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c};

/* materijal: c boja, s odsjaj, f(x,y,z) po želji mijenja BO (boja) u točki predmeta */
const mat=(c,s=0,f=null)=>({c:typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):c,s,f});
const BO=[0,0,0,0];
const boja=(r,g,b,s)=>{BO[0]=r;BO[1]=g;BO[2]=b;if(s!==undefined)BO[3]=s},puta=k=>{BO[0]*=k;BO[1]*=k;BO[2]*=k};

class Mreza{
 constructor(){this.p=[];this.n=[];this.t=[];this.m=[]}
 v(p,n){this.p.push(p[0],p[1],p[2]);this.n.push(n?n[0]:0,n?n[1]:0,n?n[2]:0);return this.p.length/3-1}
 tri(a,b,c,m){this.t.push(a,b,c);this.m.push(m)}
 plocica(a,b,c,d,m){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=jed([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]);
  const i=[a,b,c,d].map(q=>this.v(q,n));this.tri(i[0],i[1],i[2],m);this.tri(i[0],i[2],i[3],m);return this}
 /* kvadar: središte tlocrta, dno, mjere; krov može biti drugog materijala */
 kvadar(x,y,z,w,d,h,m,g=m){const a=x-w/2,b=x+w/2,c=y-d/2,e=y+d/2,t=z+h;
  this.plocica([b,c,z],[b,e,z],[b,e,t],[b,c,t],m).plocica([a,c,z],[a,e,z],[a,e,t],[a,c,t],m).plocica([a,e,z],[b,e,z],[b,e,t],[a,e,t],m).plocica([a,c,z],[b,c,z],[b,c,t],[a,c,t],m);
  return this.plocica([a,c,t],[b,c,t],[b,e,t],[a,e,t],g).plocica([a,c,z],[b,c,z],[b,e,z],[a,e,z],m)}
 /* ploha od redova točaka, glatke normale */
 ploha(red,m,zatvori=true){const k=red[0].length,i0=this.p.length/3,N=red.map(()=>Array.from({length:k},()=>[0,0,0]));
  const lica=[];for(let i=0;i<red.length-1;i++)for(let j=0;j<(zatvori?k:k-1);j++){const J=(j+1)%k,a=red[i][j],b=red[i][J],c=red[i+1][J],d=red[i+1][j];
   const u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],w=[d[0]-b[0],d[1]-b[1],d[2]-b[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
   for(const q of[N[i][j],N[i][J],N[i+1][J],N[i+1][j]])for(let s=0;s<3;s++)q[s]+=n[s];lica.push([i*k+j,i*k+J,(i+1)*k+J,(i+1)*k+j])}
  red.forEach((r,i)=>r.forEach((p,j)=>this.v(p,jed(N[i][j]))));
  for(const[a,b,c,d]of lica){this.tri(i0+a,i0+b,i0+c,m);this.tri(i0+a,i0+c,i0+d,m)}return this}
 /* trup: presjeci [x, z središta, poluširina, gore, dolje, y] duž osi x */
 trup(st,m,seg=20,ex=1){return this.ploha(st.map(([x,cz,r,g,d,y=0])=>Array.from({length:seg},(_,j)=>{const a=j/seg*2*PI,c=cos(a),s=sin(a),e=v=>Math.sign(v)*abs(v)**ex;return[x,y+r*e(c),cz+(s>0?g:d)*e(s)]})),m)}
 /* rotacijsko tijelo oko okomite osi: profil [polumjer, visina] */
 tokar(x,y,prof,m,seg=16,ostro=true){const kr=([r,z])=>Array.from({length:seg},(_,j)=>{const a=j/seg*2*PI;return[x+r*cos(a),y+r*sin(a),z]});
  if(ostro)for(let i=0;i<prof.length-1;i++)this.ploha([kr(prof[i]),kr(prof[i+1])],m);else this.ploha(prof.map(kr),m);return this}
 cijev(a,b,r,m,seg=8,r2=r,kapa=true){const d=jed([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=abs(d[2])>.9?[1,0,0]:[0,0,1],s=jed([d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]]),t=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]];
  const kr=(c,r)=>Array.from({length:seg},(_,j)=>{const q=j/seg*2*PI,C=cos(q)*r,S=sin(q)*r;return[0,1,2].map(i=>c[i]+s[i]*C+t[i]*S)});
  this.ploha([kr(a,r),kr(b,r2)],m);if(kapa){this.ploha([kr(a,.0001),kr(a,r)],m);this.ploha([kr(b,r2),kr(b,.0001)],m)}return this}
 /* kugla s nepravilnom površinom: krošnje, stijene */
 gruda(x,y,z,rx,rz,m,ner=.2,sj=1,seg=14){const q=slucaj(sj*977),f=Array.from({length:5},()=>[q()*6.3,q()*6.3,1+floor(q()*3),1+floor(q()*3)]),red=[];
  for(let i=0;i<=seg/2;i++){const t=i/(seg/2)*PI;red.push(Array.from({length:seg},(_,j)=>{const a=j/seg*2*PI;let k=1;for(const[u,v,A,B]of f)k+=ner*.4*sin(a*A+u)*sin(t*B+v);return[x+rx*k*sin(t)*cos(a),y+rx*k*sin(t)*sin(a),z+rz*k*cos(t)]}))}
  return this.ploha(red,m)}
 /* dvostrešni krov, sljeme duž x */
 krov(x,y,z,w,d,h,m,zid,str=.1){const a=x-w/2,b=x+w/2,c=y-d/2,e=y+d/2,s=str,k=h*s*2/d;
  this.plocica([a-s,e+s,z-k],[b+s,e+s,z-k],[b+s,y,z+h],[a-s,y,z+h],m).plocica([a-s,c-s,z-k],[b+s,c-s,z-k],[b+s,y,z+h],[a-s,y,z+h],m);
  for(const q of[a,b]){const n=[q===a?-1:1,0,0];this.tri(this.v([q,c,z],n),this.v([q,e,z],n),this.v([q,y,z+h-.02],n),zid)}
  for(const q of[a-s,b+s])this.plocica([q,e+s,z-k-.05],[q,y,z+h-.05],[q,y,z+h],[q,e+s,z-k],m).plocica([q,c-s,z-k-.05],[q,y,z+h-.05],[q,y,z+h],[q,c-s,z-k],m);return this}
 zavrsi(){this.P=new Float32Array(this.p);this.N=new Float32Array(this.n);this.T=new Uint32Array(this.t);let r=0,h=0;for(let i=0;i<this.p.length;i+=3){r=max(r,hypot(this.p[i],this.p[i+1]));h=max(h,this.p[i+2])}this.r=r;this.h=h;return this}
}
/* okret: smjer, nos dolje, nagib u stranu */
function okret(a,nos=0,bok=0){const C=cos(a),S=sin(a),c=cos(nos),s=sin(nos),k=cos(bok),q=sin(bok);return[C*c,C*s*q-S*k,C*s*k+S*q,S*c,S*s*q+C*k,S*s*k-C*q,-s,c*q,c*k]}
const primijeni=(R,x,y,z)=>[R[0]*x+R[1]*y+R[2]*z,R[3]*x+R[4]*y+R[5]*z,R[6]*x+R[7]*y+R[8]*z];

/* crta mrežu u platno c; sk = piksela platna po logičkom pikselu, (ox,oy) ishodište predmeta */
const spremnici={};let vrhovi=new Float32Array(9);
function crtaj3d(c,M,R,sk,ox,oy){const W=c.width,H=c.height,k=W+'x'+H;let B=spremnici[k];if(!B){/* najviše 14 veličina u memoriji */const K=Object.keys(spremnici);if(K.length>13)for(const q of K)delete spremnici[q];B={z:new Float32Array(W*H)};spremnici[k]=B}
 const g=c.getContext('2d'),img=B.i||(B.i=g.createImageData(W,H)),D=img.data,Z=B.z;D.fill(0);Z.fill(-1e9);
 const P=M.P,N=M.N,T=M.T,n=P.length/3;if(vrhovi.length<n*6)vrhovi=new Float32Array(n*6);const V=vrhovi;
 for(let i=0,j=0,o=0;i<n;i++,j+=3,o+=6){const a=P[j],b=P[j+1],d=P[j+2],x=R[0]*a+R[1]*b+R[2]*d,y=R[3]*a+R[4]*b+R[5]*d,z=R[6]*a+R[7]*b+R[8]*d,e=N[j],f=N[j+1],h=N[j+2];
  V[o]=ox+(x-y)*PX*sk;V[o+1]=oy+((x+y)*PY-z*PZ)*sk;V[o+2]=.612*(x+y)+.5*z;V[o+3]=R[0]*e+R[1]*f+R[2]*h;V[o+4]=R[3]*e+R[4]*f+R[5]*h;V[o+5]=R[6]*e+R[7]*f+R[8]*h}
 const[sx,sy,sz]=SUNCE,[hx,hy,hz]=POLA;
 for(let t=0,q=0;t<T.length;t+=3,q++){const a=T[t]*6,b=T[t+1]*6,d=T[t+2]*6,ax=V[a],ay=V[a+1],bx=V[b],by=V[b+1],dx=V[d],dy=V[d+1];
  const S=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);if(abs(S)<1e-5)continue;const x0=max(0,floor(min(ax,bx,dx))),x1=min(W-1,ceil(max(ax,bx,dx))),y0=max(0,floor(min(ay,by,dy))),y1=min(H-1,ceil(max(ay,by,dy)));
  const m=M.m[q],C=m.c,f=m.f,ms=m.s,I=1/S,A=T[t]*3,Bb=T[t+1]*3,Dd=T[t+2]*3;
  const ub=(dy-ay)*I,ud=-(by-ay)*I,vb=-(dx-ax)*I,vd=(bx-ax)*I;
  for(let y=y0;y<=y1;y++){const py=y+.5-ay;for(let x=x0;x<=x1;x++){const px=x+.5-ax,wb=px*ub+py*vb,wd=px*ud+py*vd,wa=1-wb-wd;if(wa<-1e-4||wb<-1e-4||wd<-1e-4)continue;
   const z=wa*V[a+2]+wb*V[b+2]+wd*V[d+2],o=y*W+x;if(z<=Z[o])continue;Z[o]=z;
   let e=wa*V[a+3]+wb*V[b+3]+wd*V[d+3],h=wa*V[a+4]+wb*V[b+4]+wd*V[d+4],l=wa*V[a+5]+wb*V[b+5]+wd*V[d+5];let L=e*e+h*h+l*l;L=L>0?1/sqrt(L):1;if(e*.612+h*.612+l*.5<0)L=-L;e*=L;h*=L;l*=L;
   BO[0]=C[0];BO[1]=C[1];BO[2]=C[2];BO[3]=ms;if(f)f(wa*P[A]+wb*P[Bb]+wd*P[Dd],wa*P[A+1]+wb*P[Bb+1]+wd*P[Dd+1],wa*P[A+2]+wb*P[Bb+2]+wd*P[Dd+2]);
   const dif=max(0,e*sx+h*sy+l*sz),am=.40+.16*l;let sp=0;if(BO[3]>0){let r=e*hx+h*hy+l*hz;if(r>0){r*=r;r*=r;r*=r;r*=r;r*=r;sp=r*BO[3]*255}}
   const O=o*4;D[O]=BO[0]*(am*.92+dif*.80)+sp;D[O+1]=BO[1]*(am*.98+dif*.76)+sp;D[O+2]=BO[2]*(am*1.14+dif*.66)+sp*.94;D[O+3]=255}}}
 g.putImageData(img,0,0);return c}

/* silueta mreže bačena na ravno tlo, kao jedna putanja */
function sjenaPut(g,M,R,sk,ox,oy,visina=0){const P=M.P,T=M.T,n=P.length/3,S=new Float32Array(n*2),kx=SUNCE[0]/SUNCE[2],ky=SUNCE[1]/SUNCE[2];
 for(let i=0,j=0;i<n;i++,j+=3){const a=P[j],b=P[j+1],d=P[j+2],z=R[6]*a+R[7]*b+R[8]*d+visina,x=R[0]*a+R[1]*b+R[2]*d-kx*z,y=R[3]*a+R[4]*b+R[5]*d-ky*z;S[i*2]=ox+(x-y)*PX*sk;S[i*2+1]=oy+(x+y)*PY*sk}
 g.beginPath();for(let t=0;t<T.length;t+=3){const a=T[t]*2;let b=T[t+1]*2,d=T[t+2]*2;if((S[b]-S[a])*(S[d+1]-S[a+1])-(S[b+1]-S[a+1])*(S[d]-S[a])<0){const q=b;b=d;d=q}g.moveTo(S[a],S[a+1]);g.lineTo(S[b],S[b+1]);g.lineTo(S[d],S[d+1])}g.fill()}

/* gotova sličica s uporištem i sjenom; dvostruka oštrina */
function slicica(M,a=0,sk=2){const r=M.r+.15,R=okret(a),w=r*2*45.3*sk+8,g=r*22.7+M.h*PZ+6,d=r*22.7+6,c=platno(w,(g+d)*sk);crtaj3d(c,M,R,sk,c.width/2,g*sk);
 const dl=M.h*.95,sw=(r+dl)*92,sh=(r+dl)*46,s=platno(sw,sh),q=s.getContext('2d');q.filter='blur(1.3px)';q.fillStyle='#000';sjenaPut(q,M,R,1,sw/2,sh/2);
 return{c,w:c.width/sk,h:c.height/sk,x:c.width/sk/2,y:g,s,sx:sw/2,sy:sh/2}}
