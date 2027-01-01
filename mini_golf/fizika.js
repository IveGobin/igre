'use strict';
/* Pure physics, no drawing. step() advances one ball by DT and returns what happened. */
const DT=1/240,BR=7,CR=12,VCUP=400,VMAX=860;
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const near=(a,b,x,y)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return[a[0]+dx*t,a[1]+dy*t]};
const edge=(P,x,y)=>{let m=1e9,q=null;for(let i=0,j=P.length-1;i<P.length;j=i++){const c=near(P[j],P[i],x,y),d=Math.hypot(x-c[0],y-c[1]);if(d<m){m=d;q=c}}return[m,q]};
const moverAt=(m,t)=>{const w=6.28319/m.T,s=Math.sin(t*w),c=Math.cos(t*w)*w;return{p:R(m.x+m.ax*s-m.w/2,m.y+m.ay*s-m.h/2,m.w,m.h),u:[m.ax*c,m.ay*c]}};
const arms=(m,t)=>[...Array(m.n).keys()].map(i=>{const a=m.w*t+i*6.28319/m.n;return[m.x+Math.cos(a)*m.r,m.y+Math.sin(a)*m.r]});
/* push the ball out along n and reflect it relative to a surface moving with u; returns impact speed */
function hit(b,cx,cy,nx,ny,rad,e,ux=0,uy=0){b.x=cx+nx*rad;b.y=cy+ny*rad;const vn=(b.vx-ux)*nx+(b.vy-uy)*ny;if(vn>=0)return 0;b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;return-vn}
function solid(b,P,e,ux,uy){const[d,c]=edge(P,b.x,b.y),i=inside(P,b.x,b.y);if(!i&&d>=BR)return 0;const s=(i?-1:1)/(d||1e-6);return hit(b,c[0],c[1],(b.x-c[0])*s,(b.y-c[1])*s,BR,e,ux,uy)}
function round(b,x,y,r,e){const d=Math.hypot(b.x-x,b.y-y);if(d>=r+BR)return 0;const n=d||1e-6;return hit(b,x,y,(b.x-x)/n,(b.y-y)/n,r+BR,e)}
function moving(h,b,t){let v=0;
 for(const m of h.movers||[]){const o=moverAt(m,t);v=Math.max(v,solid(b,o.p,.6,...o.u))}
 for(const m of h.mills||[]){for(const q of arms(m,t)){const c=near([m.x,m.y],q,b.x,b.y),d=Math.hypot(b.x-c[0],b.y-c[1]);if(d<BR+4)v=Math.max(v,hit(b,c[0],c[1],(b.x-c[0])/(d||1e-6),(b.y-c[1])/(d||1e-6),BR+4,.6,-m.w*(c[1]-m.y),m.w*(c[0]-m.x)))}v=Math.max(v,round(b,m.x,m.y,11,.7))}
 return v}
function step(h,b,t){let ax=0,ay=0,f=105,k=.5;
 for(const z of h.zones||[])if(inside(z.p,b.x,b.y)){if(z.t==='water')return{e:'water'};if(z.t==='sand'){f=560;k=1.6}else if(z.t==='ice'){f=16;k=.12}else{ax+=z.g[0];ay+=z.g[1]}}
 for(const w of h.wells||[]){const x=b.x-w.x,y=b.y-w.y,d=Math.hypot(x,y)||1e-6;if(d<w.r){const g=w.g*(1-d/w.r)/d;ax+=x*g;ay+=y*g}}
 const dx=h.cup[0]-b.x,dy=h.cup[1]-b.y,d=Math.hypot(dx,dy);
 if(d<CR){if(Math.hypot(b.vx,b.vy)<VCUP&&d<CR*.8)return{e:'cup'};ax+=dx/d*900;ay+=dy/d*900}
 b.vx+=ax*DT;b.vy+=ay*DT;let s=Math.hypot(b.vx,b.vy);const n=Math.max(0,s*(1-k*DT)-f*DT);
 if(s){b.vx*=n/s;b.vy*=n/s}
 b.x+=b.vx*DT;b.y+=b.vy*DT;
 for(const p of h.pipes||[])if(Math.hypot(b.x-p.a[0],b.y-p.a[1])<11){s=Math.min(420,Math.max(n*.85,190));b.x=p.b[0];b.y=p.b[1];b.vx=Math.cos(p.d)*s;b.vy=Math.sin(p.d)*s;return{e:'pipe',p}}
 let v=Math.max(moving(h,b,t),h.flaps||h.doors?parts(h,b):0),bp=null;
 for(const q of h.bumps||[]){const i=round(b,q[0],q[1],q[2],.9);if(i>12){bp=q;const w=Math.hypot(b.vx,b.vy);if(w<230){b.vx*=230/w;b.vy*=230/w}}}
 for(const P of h.blocks||[])v=Math.max(v,solid(b,P,.76));
 for(let i=0,P=h.out,j=P.length-1;i<P.length;j=i++){const c=near(P[j],P[i],b.x,b.y),e=Math.hypot(b.x-c[0],b.y-c[1]);if(e<BR&&e)v=Math.max(v,hit(b,c[0],c[1],(b.x-c[0])/e,(b.y-c[1])/e,BR,.76))}
 if(!inside(h.out,b.x,b.y)||(h.blocks||[]).some(P=>inside(P,b.x,b.y)))return{e:'out'};
 return bp?{e:'bump',q:bp}:n===0&&!v?{e:'rest'}:v>14?{e:'hit',v}:null}
/* switches and doors keep their state on the ball: sw[i] is 1 once swapped or open, flaps first, then doors */
function parts(h,b){let v=0;const F=h.flaps||[],s=b.sw||(b.sw=[]),z=b.unutra||(b.unutra=[]);
 F.forEach((f,i)=>{const q=s[i]?f.b:f.a,l=Math.hypot(q[0]-f.x,q[1]-f.y),d=Math.hypot(b.x-f.x,b.y-f.y);if(d<l-8)z[i]=1;else if(z[i]&&d>l+16){z[i]=0;s[i]=s[i]?0:1;return}
  const c=near([f.x,f.y],q,b.x,b.y),e=Math.hypot(b.x-c[0],b.y-c[1]);if(e<BR+4)v=Math.max(v,hit(b,c[0],c[1],(b.x-c[0])/(e||1e-6),(b.y-c[1])/(e||1e-6),BR+4,.7))});
 (h.doors||[]).forEach((o,j)=>{const i=F.length+j;if(s[i])return;if(Math.hypot(b.x-o.k[0],b.y-o.k[1])<17)s[i]=1;else v=Math.max(v,solid(b,o.p,.7))});return v}
/* a ball held against a wall by a slope never quite stops, so it also rests after .5 s without getting anywhere */
function settled(b){b.n=(b.n||0)+1;if(b.n===1||Math.hypot(b.x-b.ox,b.y-b.oy)>2.5){b.ox=b.x;b.oy=b.y;b.n=1}return b.n>120}
