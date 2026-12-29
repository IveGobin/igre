'use strict';
/* Pepeo: slaganje mape. t je tlo po poljima, o su predmeti (drugo polje dvostrukog predmeta ima ref na prvo). */
const slucaj=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SM=[[1,0],[0,1],[-1,0],[0,-1]];
/* tlo: 0 asfalt, 1 pločnik, 2 pod u kući, 3 zemlja, 4 suha trava, 5 beton, 6 metal, 7 i 8 zebra, 9 svijetleća rešetka */
function napraviKartu(kr,n,seme){
 const r=slucaj(seme),R=(a,b)=>a+Math.floor(r()*(b-a+1)),t=new Array(n*n).fill([0,5,3,6][kr]),o=new Array(n*n).fill(null),I=(x,y)=>y*n+x,U=(x,y)=>x>=0&&y>=0&&x<n&&y<n,izb=a=>a[Math.floor(r()*a.length)];
 const stavi=(k,x,y,rt=0)=>{if(!U(x,y)||o[I(x,y)])return false;const P=PRED[k];if(P.d){const x2=x+(rt?0:1),y2=y+(rt?1:0);if(!U(x2,y2)||o[I(x2,y2)])return false;o[I(x2,y2)]={k,ref:I(x,y)}}o[I(x,y)]={k,hp:P.hp,r:rt,s:R(0,3)};return true};
 const tlo=(x0,y0,w,h,v)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)if(U(x,y))t[I(x,y)]=v};
 const kuca=(x0,y0,w,h,pod=2)=>{tlo(x0,y0,w,h,pod);const x1=x0+w-1,y1=y0+h-1;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!(x==x0||x==x1||y==y0||y==y1))continue;const kut=(x==x0||x==x1)&&(y==y0||y==y1),q=r();if(kut||q<.52)stavi('zid',x,y);else if(q<.82)stavi('zidic',x,y)}
  for(const s of[0,1,2,3]){if(s>1&&r()<.4)continue;const x=s%2?(s==1?x0:x1):R(x0+1,x1-1),y=s%2?R(y0+1,y1-1):(s==0?y0:y1);if(U(x,y))o[I(x,y)]=null}
  if(w>5&&h>5){const px=R(x0+2,x1-2);for(let y=y0+1;y<y1;y++)if(r()<.6)stavi(r()<.4?'zid':'zidic',px,y)}
  for(let i=0;i<w*h/11;i++)stavi(izb(kr==1?['sanduk','bure','sanduk','stroj']:['sanduk','sanduk','kanta','beton']),R(x0+1,x1-1),R(y0+1,y1-1))};
 const red=(k,x,y,d,sm)=>{for(let i=0;i<d;i++)stavi(k,x+(sm?0:i),y+(sm?i:0),sm)};
 if(kr==0){const ul=[],os=[];for(const L of[ul,os]){let p=R(3,6);while(p<n-4){L.push(p);p+=R(12,14)}}
  tlo(0,0,n,n,1);for(const x of ul)tlo(x,0,4,n,0);for(const y of os)tlo(0,y,n,4,0);
  for(const x of ul)for(const y of os){for(let i=0;i<4;i++){for(const[a,b,v]of[[x+i,y-1,7],[x+i,y+4,7],[x-1,y+i,8],[x+4,y+i,8]])if(U(a,b))t[I(a,b)]=v}for(const[a,b]of[[x-1,y-1],[x+4,y+4]])stavi('lampa',a,b)}
  const rez=L=>{const a=[];let p=0;for(const q of[...L,n+0]){if(q-p>=4)a.push([p+(p?5:0),q-2]);p=q}return a};
  for(const[xa,xb]of rez(ul))for(const[ya,yb]of rez(os)){const w=xb-xa+1,h=yb-ya+1;if(w<4||h<4){for(let i=0;i<3;i++)stavi(izb(['kanta','sanduk','beton']),R(xa,Math.max(xa,xb)),R(ya,Math.max(ya,yb)));continue}
   if(r()<.8)kuca(xa,ya,w,h);else{tlo(xa,ya,w,h,3);for(let i=0;i<w*h/9;i++)stavi(izb(['kamen','zidic','stablo','sanduk']),R(xa,xb),R(ya,yb))}}
  for(const x of ul)for(let y=R(1,4);y<n-2;y+=R(4,6)){const q=r();if(q<.42)stavi('auto',x+R(0,3),y,1);else if(q<.7)red(izb(['bar','beton','vrece']),x+R(0,1),y,R(2,3),0);else stavi(izb(['bure','sanduk','kanta']),x+R(0,3),y)}
  for(const y of os)for(let x=R(1,4);x<n-2;x+=R(4,6)){const q=r();if(q<.42)stavi('auto',x,y+R(0,3),0);else if(q<.7)red(izb(['bar','beton','vrece']),x,y+R(0,1),R(2,3),1);else stavi(izb(['bure','sanduk','kanta']),x,y+R(0,3))}
 }else{const K=7,pm=Math.floor((n%K)/2);
  if(kr==2){for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(Math.sin(x*.45+seme)+Math.cos(y*.38+x*.2+seme*2)>.1)t[I(x,y)]=4;const c=R(8,n-10);for(let y=0;y<n;y++){const x=c+Math.round(Math.sin(y*.3)*3);tlo(x,y,3,1,0)}}
  if(kr==3)for(let i=4;i<n;i+=9){tlo(i,0,1,n,9);tlo(0,i,n,1,9)}
  for(let by=0;by*K+pm<n-3;by++)for(let bx=0;bx*K+pm<n-3;bx++){const x=bx*K+pm,y=by*K+pm,q=r(),s=r()<.5?1:0;
   if(kr==1){if(q<.38){for(let i=0;i<3;i++)if(r()<.8)stavi('kont',x+1+(s?i*2:R(0,3)),y+1+(s?R(0,3):i*2),s)}else if(q<.58)kuca(x,y,6,6,5);else if(q<.75){for(const[a,b]of[[1,1],[3,1],[1,4],[4,4]])if(r()<.7)stavi('cisterna',x+a,y+b);stavi('bure',x+3,y+3)}else{red(izb(['bar','beton']),x+R(0,2),y+1,3,0);red('sanduk',x+4,y+3,2,1);stavi('bure',x+1,y+4)}}
   if(kr==2){if(q<.32){for(let i=0;i<5;i++)stavi(r()<.4?'stijena':'kamen',x+R(0,5),y+R(0,5))}else if(q<.55){for(let i=0;i<5;i++)stavi(r()<.75?'stablo':'kamen',x+R(0,5),y+R(0,5))}else if(q<.75)kuca(x,y,6,6);else{stavi('auto',x+R(0,3),y+R(0,3),s);red('vrece',x+1,y+5,3,0);stavi('sanduk',x+5,y+1)}}
   if(kr==3){if(q<.3){for(const[a,b]of[[1,1],[4,1],[1,4],[4,4]])stavi('stupac',x+a,y+b)}else if(q<.6)kuca(x,y,6,6,6);else if(q<.8){red('stroj',x+1,y+1,3,0);red('stroj',x+4,y+3,3,1)}else{stavi('cisterna',x+2,y+2);red('beton',x+1,y+4,3,0);stavi('stroj',x+5,y+1)}}}}
 const sitno=[['beton','sanduk','bar','vrece'],['sanduk','bar','bure','beton'],['kamen','kamen','stablo','vrece'],['stroj','beton','sanduk','stroj']][kr];
 for(let y=0;y<n-3;y+=4)for(let x=0;x<n-3;x+=4){let ima=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++)if(o[I(x+i,y+j)])ima++;if(ima<2)stavi(izb(sitno),x+R(0,3),y+R(0,3))}
 return{n,t,o,r,R,I,U,stavi,izb}}
/* makne predmete s polja i njegova para */
function makni(o,i){const p=o[i];if(!p)return;const g=p.ref??i;for(let j=0;j<o.length;j++)if(j==g||o[j]&&o[j].ref==g)o[j]=null}
/* osigura prolaz od polja a do svakog cilja: najjeftiniji put, a zapreke na njemu nestaju */
function prokopaj(K,a,ciljevi){const{n,o}=K,d=new Array(n*n).fill(1e9),p=new Array(n*n).fill(-1),Q=[a];d[a]=0;
 while(Q.length){const i=Q.shift(),x=i%n,y=i/n|0;for(const[dx,dy]of SM){const X=x+dx,Y=y+dy;if(!K.U(X,Y))continue;const j=Y*n+X,ob=o[j],c=d[i]+(ob?PRED[ob.k].int?500:14:1);if(c<d[j]){d[j]=c;p[j]=i;Q.push(j)}}}
 for(const c of ciljevi){let i=p[c];while(i>=0&&i!=a){if(o[i]&&!PRED[o[i].k].int)makni(o,i);i=p[i]}}}
