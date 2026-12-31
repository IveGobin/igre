/* Avioni: grafika. Sve se crta kodom u jedinicama zaslona visokog 270, a sprema u većoj razlučivosti
   (SQ za likove, BQ za pozadine), pa je slika glatka na svakom zaslonu. Nema vanjskih slika. */
const SQ=5,BQ=4;
const H=270,TAU=Math.PI*2,{sin,cos,abs,min,max,floor,random,hypot,atan2,PI}=Math;
const rnd=(a,b)=>a+random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const hash=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-floor(x)};
const platno=(w,h,q=1)=>{const c=document.createElement('canvas');c.width=w*q;c.height=h*q;const x=c.getContext('2d');x.scale(q,q);x.lineJoin='round';return[c,x]};
const rgb=h=>(h.length<7&&(h='#'+[...h.slice(1)].map(z=>z+z).join('')),[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
const sv=(c,t)=>mix(c,'#fff4dc',t),ta=(c,t)=>mix(c,'#0a0a20',t);

/* ---------- osnovni oblici: svaki sam dobije svjetlo odozgo i sjenu odozdo ---------- */
const nijansa=(c,b,y0,y1)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,sv(b,.45));g.addColorStop(.4,b);g.addColorStop(1,ta(b,.55));return g};
function P_(c,b,p,ravno){let a=1e9,z=-1e9;c.beginPath();for(let i=0;i<p.length;i+=2){i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);a=min(a,p[i+1]);z=max(z,p[i+1])}c.closePath();c.fillStyle=ravno?b:nijansa(c,b,a,z);c.fill();if(typeof b==='string'&&b.length<8){c.strokeStyle=c.fillStyle;c.lineWidth=.7;c.stroke()}}
function E_(c,b,x,y,r,ry=r,ravno){c.beginPath();c.ellipse(x,y,max(0,r),max(0,ry),0,0,TAU);c.fillStyle=ravno?b:nijansa(c,b,y-ry,y+ry);c.fill()}
function R_(c,b,x,y,w,h,ravno){c.fillStyle=ravno?b:nijansa(c,b,y,y+h);c.fillRect(x,y,w,h)}
function L_(c,b,x,y,X,Y,w=1){c.strokeStyle=b;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
/* tek pokoji spoj oplate, samo preko već nacrtanog */
function paneli(c,x,y,w,h,n,s=1){c.save();c.globalCompositeOperation='source-atop';for(let i=0;i<n*.22;i++){const X=x+hash(i,s)*w,Y=y+hash(i,s+1)*h;c.fillStyle='#0a0a2030';if(i%2)c.fillRect(X,Y,.6,5+hash(i,s+3)*9);else c.fillRect(X,Y,8+hash(i,s+4)*18,.6)}c.restore()}

/* ---------- likovi: spremljena slika s tankim tamnim rubom ---------- */
const SP={};
const oboji=(c,b)=>{const[C,x]=platno(c.width,c.height);x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=b;x.fillRect(0,0,c.width,c.height);return C};
function mk(n,w,h,f,q=SQ){const[a,x]=platno(w,h,q);x.translate(w/2,h/2);f(x);const t=oboji(a,'#141c30'),[c,X]=platno(w,h,q);X.globalAlpha=.8;for(let i=0;i<8;i++)X.drawImage(t,cos(i*PI/4)*.55,sin(i*PI/4)*.55,w,h);X.globalAlpha=1;X.drawImage(a,0,0,w,h);SP[n]={c,w,h}}
let g; /* trenutačno platno igre */
const sl=(n,x,y)=>g.drawImage(SP[n].c,x,y,SP[n].w,SP[n].h);
function img(n,x,y,o={}){const i=SP[n],s=o.bljesak?(i.b??=oboji(i.c,'#ffffff99')):i.c;if(!o.a&&!o.s&&!o.z){g.drawImage(s,x-i.w/2,y-i.h/2,i.w,i.h);return}g.save();g.translate(x,y);if(o.a)g.rotate(o.a);g.scale((o.s||1)*(o.z?-1:1),o.s||1);g.drawImage(s,-i.w/2,-i.h/2,i.w,i.h);g.restore()}

/* ---------- natpisi: k veličina, b boja, p poravnanje 0 lijevo, 1 sredina, 2 desno ---------- */
const ZUTO='#ffd45c',BIJ='#ffffff',CRV='#ff6a55',ZEL='#9be88a',FONT='"Barlow Condensed","Arial Narrow",sans-serif';
function pisi(s,x,y,o={}){const k=o.k||1;g.font=`${k>1?700:600} ${10*k}px ${FONT}`;g.textAlign=['left','center','right'][o.p||0];g.lineJoin='round';g.lineWidth=1.6+k*.4;g.strokeStyle='#0c1428b0';g.strokeText(s,x,y+10.5*k);g.fillStyle=o.b||BIJ;g.fillText(s,x,y+10.5*k)}
const slovo=(c,s,x,y,v,b)=>{c.font=`bold ${v}px Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=b;c.fillText(s,x,y)};

/* oblik zadan SVG putanjom, za zaobljene trupove */
function S_(c,b,d,y0,y1){const p=new Path2D(d);c.fillStyle=y1===undefined?b:nijansa(c,b,y0,y1);c.fill(p);return p}
/* raketa: šiljat nos, trup, prednja i stražnja krilca, mlaznica; nos gleda udesno. b = boja nosa i krilaca, t = boja trupa */
const raketa=(c,l,h,b,t='#eef1f6')=>{P_(c,'#59637a',[-l,-h*.55,-l-1.6,-h*.8,-l-1.6,h*.8,-l,h*.55]);for(const s of[-1,1]){P_(c,b,[-l,s*h*.7,-l-.8,s*h*2.5,-l+l*.22,s*h*2.5,-l+l*.55,s*h*.7]);P_(c,b,[l*.02,s*h*.7,-l*.1,s*h*1.7,l*.08,s*h*1.7,l*.34,s*h*.7])}
 P_(c,t,[-l,-h,l*.5,-h,l*.5,h,-l,h]);P_(c,b,[l*.5,-h,l*.68,-h*.86,l*.86,-h*.48,l,0,l*.86,h*.48,l*.68,h*.86,l*.5,h]);R_(c,'#2c3550',-l*.42,-h,l*.12,h*2);R_(c,b,l*.3,-h,l*.09,h*2)};
const podKrilom=(c,x,y,l,h,b)=>{R_(c,'#4a5468',x-2,y-h-1.6,3.4,1.8);c.save();c.translate(x,y);raketa(c,l,h,b);c.restore()};

/* ---------- avioni igrača: 3 nagiba, s kabinom, pilotom, spojevima oplate i oznakama ---------- */
const BOJA=[['#8fa6c4','#d8362a'],['#7f9158','#d8b030'],['#eceadf','#2a62c8']];
function sahovnica(c,x,y,v){for(let i=0;i<3;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#fff':'#d8262a';c.fillRect(x+i*v,y+j*v,v+.05,v+.05)}}
function kabina(c,x,y,m=1){c.save();c.translate(x,y);c.scale(m,m);S_(c,'#17233c','M0,0 C2,-4.3 6,-4.9 9,-3.9 C12.6,-2.6 14.6,-.4 16,2 Z');E_(c,'#f2f4f8',7.4,-1.7,1.5,1.5,1);R_(c,'#20304c',7.6,-2.1,1.5,.9,1);P_(c,'#39465f',[5,1,5.6,-.4,8.6,-.4,9.4,1.2],1);
 c.globalAlpha=.55;S_(c,'#58c8f4','M0,0 C2,-4.3 6,-4.9 9,-3.9 C12.6,-2.6 14.6,-.4 16,2 Z',-5,2);c.globalAlpha=1;c.lineWidth=.45;c.strokeStyle='#dfe8f4';c.stroke(new Path2D('M10.6,-3.3 L11.4,1.3 M3.6,-3.6 L3.4,.4'));c.strokeStyle='#ffffffd0';c.lineWidth=.6;c.stroke(new Path2D('M4.6,-3.4 C6,-4 7.6,-4 9,-3.4'));c.restore()}
const spojevi=(c,d,b='#0a142860')=>{c.strokeStyle=b;c.lineWidth=.32;c.stroke(new Path2D(d))};
const mlaznica=(c,x,y,h)=>{R_(c,'#4c5468',x-3,y-h,3.4,h*2);R_(c,'#8a93a6',x-1.2,y-h-.2,.8,h*2+.4);R_(c,'#20242f',x-3.4,y-h*.75,.8,h*1.5,1)};
/* krilo: u ravnom letu vidi se s ruba, u nagibu cijela ploha */
function krilo(c,n,t,a,x0,x1,v0,v1,d){if(!n){S_(c,ta(t,.12),`M${x0},.6 L${x1+4},-.4 L${x1-3},1.8 L${x1},3 L${x0-4},2.4 Z`,-1,3.4);R_(c,'#ffffff70',x1+4,-.3,x0-x1-9,.4,1);return}
 const y=n*d;P_(c,n<0?ta(t,.22):t,[x0,1,v0,y,v1,y,x1,1.4]);P_(c,a,[v0-1.2,y-n*2.2,v0,y,v1,y,v1-.3,y-n*2.2]);spojevi(c,`M${lerp(x0,v0,.3)},${lerp(1,y,.3)} L${lerp(x1,v1,.3)},${lerp(1,y,.3)} M${lerp(x0,v0,.65)},${lerp(1,y,.65)} L${lerp(x1,v1,.65)},${lerp(1,y,.65)} M${x1+2.6},1.6 L${v1+2},${y}`);c.save();c.translate((v0+v1)/2,y);raketa(c,6.5,.8,a);c.restore()}
function avion(c,k,n){const[t,a]=BOJA[k];
 if(k===0){if(n<0)krilo(c,n,t,a,10,-15,-5,-13,11.5);
  S_(c,a,'M-11,-4.4 L-20,-15 L-26.4,-15.4 L-24.6,-3.6 Z',-16,-2);P_(c,'#f4f4f4',[-18.4,-13.1,-20,-15,-26.4,-15.4,-26.1,-13.3],1);sahovnica(c,-23.6,-11.6,1.35);spojevi(c,'M-23.2,-13.2 L-21.4,-4.4');
  mlaznica(c,-27,0,2.6);S_(c,t,'M-27.6,-2.8 L-20,-4.6 C-10,-5.8 0,-6 6,-5.8 C14,-5.5 20,-3.8 25,-1.4 L31.4,.9 C26,2.7 20,3.7 14,4 L-8,5 C-16,5 -22,4 -27.6,3 Z',-6,5);S_(c,'#3a4660','M24.4,-1.6 L31.4,.9 C29,1.8 27,2.3 24.2,2.8 Z',-2,3);
  S_(c,a,'M-27,-.9 L19,-1.7 L23,-.7 L-27,.5 Z');S_(c,'#1c2438','M3,1.4 L9.4,.9 L9,4.2 L2,4.4 Z');R_(c,'#cfd8e6',9,.8,.7,3.4,1);
  spojevi(c,'M-20,-4.5 L-20,4.2 M-11,-5.4 L-11,4.8 M-3,-5.8 L-3,4.7 M12,-5.2 L12,4 M20,-3.4 L20,3.2 M-18,2.4 L1,2.2 M-9,-3.6 L-4,-3.6 L-4,-2.4 L-9,-2.4 Z');slovo(c,'07',16.2,1.4,3.4,'#ffffffd0');
  S_(c,ta(t,.22),'M-17,.8 L-29,.4 L-33.4,2.8 L-20,3.4 Z',0,4);kabina(c,5,-5.5);if(n>=0)krilo(c,n,t,a,10,-15,-5,-13,11.5);if(n<=0){podKrilom(c,-1,6.6,6.4,1,'#2f62c8');podKrilom(c,-12,6.3,4.6,.9,a)}L_(c,'#cfd8e6',31.4,.9,34,.9,.5)}
 if(k===1){if(n<0)krilo(c,n,t,a,10,-11,2,-10,12);
  S_(c,ta(t,.1),'M-20,-2 L-26,-13.4 L-32.6,-13.6 L-31,-1 Z',-14,0);P_(c,a,[-25,-11.4,-26,-13.4,-32.6,-13.6,-32.3,-11.6],1);sahovnica(c,-30,-9.6,1.4);
  S_(c,t,'M-31,-1.4 C-22,-4.6 -12,-5.6 0,-6.6 L14,-6.8 C21,-6 26,-3.2 27,0 C26,3.8 20,6 13,6.4 L-4,6.4 C-14,5.8 -24,2.8 -31,1.2 Z',-7,6.6);
  c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.45;for(const[x,y,r,q]of[[-22,-1,6,2.4],[-6,-4,7,2.6],[4,4,8,2.2],[13,-5,4,2],[-14,4,5,2]]){c.beginPath();c.ellipse(x,y,r,q,.25,0,TAU);c.fillStyle='#3e4c2a';c.fill()}c.restore();
  spojevi(c,'M-20,-4.4 L-20,3.6 M-9,-5.8 L-9,6 M1,-6.6 L1,6.4 M13,-6.6 L13,6.4 M-7,1 L-1,1 L-1,3.4 L-7,3.4 Z M-19,.4 L11,.2');
  mlaznica(c,-20,-7.6,2.4);S_(c,sv(t,.1),'M-20,-10.2 L-7,-11 C-3,-10.6 -3,-4.8 -7,-4.4 L-20,-5 Z',-11,-4);E_(c,'#1a2030',-4.7,-7.7,1.1,2.8,1);spojevi(c,'M-16,-10.4 L-16,-4.8 M-9,-10.8 L-9,-4.5');R_(c,a,-13.6,-10.6,1.6,5.8);
  S_(c,'#b02420','M26.4,1.9 C24,4.8 19,5.6 14.6,4.4 C18.6,3.8 22,2.8 26.4,1.9 Z');for(let i=0;i<5;i++)P_(c,'#fff',[17+i*1.9,3.7-i*.34,18.5+i*1.9,3.4-i*.34,17.9+i*1.9,4.6-i*.3],1);E_(c,'#fff',21.4,-.9,1.5,1.1,1);E_(c,'#16203a',21.9,-.8,.7,.7,1);
  R_(c,'#3a4254',25.4,1.1,5.6,1.3);R_(c,'#9aa4b8',29.6,.9,1.6,1.7);kabina(c,6,-6.4,.98);L_(c,'#dfe4ec',17,-6.4,27,-8.6,.7);if(n>=0)krilo(c,n,t,a,10,-11,2,-10,12);
  if(n<=0){for(const x of[-9,-2,5]){R_(c,'#4a5468',x-1,4.6,2.4,1.8);E_(c,'#5a6478',x,7.6,3.6,1.25);P_(c,'#5a6478',[x-3,7.6,x-5,6.3,x-5,8.9]);R_(c,'#e8c040',x+1.4,6.6,.7,2,1)}}}
 if(k===2){if(n<0)krilo(c,n,t,a,6,-20,-14,-22,12);
  S_(c,a,'M-9,-4.6 L-20.6,-15.8 L-27.6,-16.2 L-27,-3.4 Z',-16.4,-3);P_(c,'#f4f4f4',[-17,-12.4,-18.6,-13.9,-27.5,-14.3,-27.4,-12.8],1);sahovnica(c,-24.6,-10.8,1.35);spojevi(c,'M-24.4,-15.8 L-23.6,-3.8','#ffffff60');
  mlaznica(c,-30,.1,2.5);S_(c,t,'M-30.4,-2.6 L-18,-4.6 C-8,-5.4 2,-5.6 8,-5.4 C16,-5.1 22,-2.8 27,-1.1 L35,1 C28,2.5 22,3.1 16,3.5 L-6,4.8 C-16,4.8 -24,3.8 -30.4,2.8 Z',-6,5);S_(c,'#262c3c','M26,-1.4 L35,1 C31.6,1.8 28.6,2.2 25.6,2.6 Z',-2,3);
  S_(c,a,'M-30,.4 L-8,-2.8 L23,-2 L25,-1.2 L-6,-1.4 L-30,1.8 Z');S_(c,'#e8b830','M-30,2 L-6,-1.1 L10,-1.2 L-6,-.6 L-30,2.6 Z');S_(c,'#1c2438','M1,1.6 L8.6,1 L8,3.9 L0,4.2 Z');R_(c,'#fff',8.2,.9,.7,3,1);
  spojevi(c,'M-22,-4 L-22,4 M-13,-5 L-13,4.7 M-3,-5.5 L-3,4.6 M13,-5 L13,3.6 M22,-2.8 L22,3 M-20,3 L-2,3 M-12,-4 L-7,-4 L-7,-3 L-12,-3 Z');slovo(c,'22',17.4,1.1,3.2,'#2a62c8');
  P_(c,ta(t,.18),[17,-.6,9.6,-3,7.4,-2.4,10.6,.2]);kabina(c,7,-5.1,.96);if(n>=0)krilo(c,n,t,a,6,-20,-14,-22,12);if(n<=0){podKrilom(c,-3,6.3,6.8,.9,a);podKrilom(c,-15,6,5,.8,'#d8362a')}L_(c,'#39465f',35,1,38,1,.5)}}
/* Lebić: naš dvokrilac, nos udesno; elisa se crta posebno */
function dvokrilac(c,n){const B='#2f6a4a',K='#e8dcb8',g=n*2.6;for(const x of[-1,8]){L_(c,'#b08850',x,7+g*.4,x+1,-9-g*.4,1);L_(c,'#d8d0b8',x,7,x+7,-9,.35);L_(c,'#d8d0b8',x+7,7,x,-9,.35)}
 S_(c,'#d8362a','M-18,-1 L-21,-10.6 C-24,-12 -27,-11 -27.4,-8 L-27.6,-1 Z',-12,0);sahovnica(c,-25.6,-8.6,1.35);
 S_(c,B,'M20,-3.6 C12,-5.4 4,-5 -4,-4.2 L-27,-1.8 L-27,.8 L-4,4.4 C6,5.6 14,5.2 20,3.8 Z',-5.4,5.6);S_(c,K,'M-27,-.4 L10,-.8 L14,.2 L-27,.7 Z');
 S_(c,'#a8b0bc','M20.6,-3.8 L13.6,-4.8 L13.6,5 L20.6,4 Z',-5,5);for(const y of[-2.4,-.4,1.6,3.4])R_(c,'#39435c',14.6,y-.3,4.4,.7,1);R_(c,'#5a6478',20.4,-1.6,2.2,3.2);
 spojevi(c,'M10,-4.9 L10,5 M2,-4.8 L2,4.8 M-8,-3.8 L-8,3.8 M-17,-2.8 L-17,2.4');slovo(c,'13',-12.6,2,3.2,'#ffffffd0');
 E_(c,'#3a2a20',-3,-4.6,3.8,1.4,1);E_(c,'#8a5a38',-3.2,-6.8,2,2.1,1);E_(c,'#e8b088',-2,-6.4,1.1,1.2,1);R_(c,'#d8f0ff',-2.4,-7.5,2.2,1.1,1);P_(c,'#d8362a',[-4.8,-5.8,-12,-7.4,-11.4,-5.6,-5,-4.6],1);P_(c,'#bfe4f4',[1,-4.8,2.6,-7.4,3.2,-7.2,2.4,-4.8],1);R_(c,'#39435c',5,-6.4,8.6,1.1);
 L_(c,'#8a7050',10,5,8,12.6,1);L_(c,'#8a7050',4,5,8,12.6,1);E_(c,'#22262e',8,14,3.5,3.5);E_(c,'#a8b0bc',8,14,1.3,1.3,1);L_(c,'#5a4a38',-24,.8,-26,4,.9);
 if(n){P_(c,sv(B,.1),[14,-9.4-g,-5,-9.6-g,-8,-9-n*7,11,-9-n*7]);P_(c,B,[13,7.4-g*.3,-4,7.2-g*.3,-7,7.2+n*6,10,7.2+n*6]);spojevi(c,`M4,-9.5 L2,${-9-n*7} M4,7.3 L2,${7.2+n*6}`)}
 P_(c,sv(B,.15),[14.6,-10.8-g*.3,-5,-11-g*.3,-6.4,-9.6-g*.3,13.4,-9.2-g*.3]);P_(c,B,[13.4,6.6,-4,6.4,-5.6,7.8,12,8.5]);R_(c,'#d8362a',10.6,-10.9-g*.3,3.2,1.6,1);podKrilom(c,1,10.4,4.4,.75,'#2f62c8')}
for(const n of[-1,0,1])mk('A3'+n,78,40,c=>dvokrilac(c,n),8);
for(let k=0;k<3;k++)for(const n of[-1,0,1])mk('A'+k+n,78,36,c=>avion(c,k,n),8);
mk('mini',18,9,c=>{P_(c,'#dde4f0',[-8,-1,-4,-1,3,-2,8,1,-8,2]);P_(c,'#e0402c',[-8,0,-8,-4,-3,-1])});

/* ---------- neprijatelji ---------- */
mk('tenk',52,30,c=>{R_(c,'#3a3a34',-22,4,44,9);for(let i=0;i<6;i++)E_(c,'#8a8a78',-18+i*7,9,3);P_(c,'#7a7a48',[-23,4,-16,-3,18,-3,23,4]);P_(c,'#8c8c54',[-10,-3,-7,-11,9,-11,13,-3]);R_(c,'#c03028',2,-9,3,3,1);R_(c,'#444',0,-14,5,3)});
mk('pvo',40,28,c=>{P_(c,'#77706a',[-17,13,-12,3,12,3,17,13]);E_(c,'#a89c8c',0,2,10,9);R_(c,'#c03028',-3,-2,6,3,1)});
mk('rak',60,36,c=>{R_(c,'#333',-24,9,48,4);for(let i=0;i<4;i++)E_(c,'#77705e',-19+i*12,12,4);P_(c,'#6c7048',[-26,9,-26,0,-18,-4,-12,-4,-12,3,25,3,25,9]);P_(c,'#58c0e0',[-23,0,-18,-3,-15,-3,-15,1],1);c.save();c.translate(20,1);c.rotate(.5);for(const y of[-9,-3]){R_(c,'#d8d8d0',-32,y,28,4);R_(c,'#e04030',-34,y,4,4)}c.restore()});
mk('kamion',54,30,c=>{for(const x of[-17,2,14])E_(c,'#333',x,10,4);P_(c,'#a87838',[-24,8,-24,-1,-19,-7,-11,-7,-11,8]);R_(c,'#c89a50',-9,-11,31,18);P_(c,'#58c0e0',[-22,-1,-18,-5,-14,-5,-14,-1],1);for(const x of[-2,6,14])R_(c,'#7a5828',x,-11,1,18,1)});
mk('cam',84,40,c=>{P_(c,'#8a94a4',[-40,3,-26,3,36,1,40,12,-30,13]);R_(c,'#a83028',-30,10,69,3);P_(c,'#b8c0cc',[-8,2,-5,-8,14,-8,17,2]);R_(c,'#58c0e0',-4,-6,14,2,1);L_(c,'#dde',8,-8,8,-18);R_(c,'#dde',3,-16,10,1,1);E_(c,'#667',-20,0,6,5);E_(c,'#667',26,-1,5,4);paneli(c,-40,0,80,12,16,8)});
mk('bunk',80,46,c=>{P_(c,'#7c7468',[-38,22,-30,-8,-18,-18,18,-18,30,-8,38,22]);R_(c,'#15151f',-20,-4,40,26,1);R_(c,'#d8a020',-22,-8,44,3);for(let i=0;i<7;i++)R_(c,'#222',-20+i*6,-8,3,3,1);R_(c,'#ff3322',-2,-15,4,3,1);paneli(c,-36,-18,72,40,22,11)});
mk('tor',50,92,c=>{for(const[x,X]of[[-20,-5],[20,5]])L_(c,'#a87848',x,45,X,-30,3);for(let i=0;i<5;i++){const a=20-i*3.2,b=20-(i+1)*3.2,y=45-i*15;L_(c,'#805830',-a,y,b,y-15,1.6);L_(c,'#805830',a,y,-b,y-15,1.6);R_(c,'#a87848',-b,y-16,b*2,2)}R_(c,'#c03028',-8,-36,16,7);E_(c,'#555',0,-38,5);R_(c,'#444',-23,40,46,5)});
mk('bal',34,40,c=>{E_(c,'#8c5040',0,-3,13,13);for(let i=0;i<8;i++)E_(c,'#dcc8a0',cos(i*PI/4)*13,-3+sin(i*PI/4)*13,2.5);E_(c,'#ffcc33',0,-3,4,4,1);R_(c,'#445',-4,11,8,5)});
/* vrste neprijateljskih raketa: a obična, b brza i tanka, t teška i spora; rkt navođena, krst krstareća s krilima, bal_r balistička */
mk('mr_a',24,12,c=>raketa(c,8.6,1.7,'#d8382c'));mk('mr_b',28,10,c=>raketa(c,11,1.05,'#f0b020','#39435c'));mk('mr_t',26,18,c=>raketa(c,8.6,2.9,'#e8701c','#74805a'));
mk('rkt',34,16,c=>raketa(c,13,2.5,'#d8382c'));
mk('krst',42,20,c=>{P_(c,'#5c6a88',[-3,-1,-8,-8,-4,-8,5,-1]);P_(c,'#5c6a88',[-15,-1,-18.5,-6.5,-15.5,-6.5,-10,-1]);P_(c,'#59637a',[-16,-1.4,-17.6,-2,-17.6,2,-16,1.4]);S_(c,'#8c9cbc','M-16,-2.4 L10,-2.4 C15,-2.2 17.4,-1 18,0 C17.4,1 15,2.2 10,2.4 L-16,2.4 Z',-3,3);E_(c,'#16203a',14,-.6,1.7,1,1);R_(c,'#f0b020',4,-2.4,1.5,4.8);R_(c,'#d8382c',-12,-2.4,1.5,4.8);P_(c,'#3c4864',[-7,2.2,-5.6,4.6,-1,4.6,1,2.2]);P_(c,'#7484a4',[-1,.6,-7,7.6,-3,7.6,7,.6])});
mk('bal_r',52,20,c=>{raketa(c,19,3.6,'#22283a');for(let i=0;i<2;i++)for(let j=0;j<2;j++)R_(c,(i+j)%2?'#22283a':'#fff',-3+i*3.4,-3.6+j*3.6,3.4,3.6,1);R_(c,'#d8382c',7,-3.6,1.6,7.2)});
mk('bmb',12,20,c=>{E_(c,'#4a5060',0,2,4,7);P_(c,'#889',[-5,-9,5,-9,2,-3,-2,-3]);R_(c,'#ffcc33',-3,1,6,2,1)});
mk('pad',26,30,c=>{P_(c,'#f0f0e8',[-12,-3,-8,-11,0,-14,8,-11,12,-3]);for(const x of[-11,-4,4,11])L_(c,'#ccc',x,-3,0,8);R_(c,'#e08030',-2,7,4,6)});
/* oružje igrača i oznake */
mk('hr',38,16,c=>raketa(c,14,2.3,'#2f62c8'));
mk('rk',24,12,c=>raketa(c,8.4,1.5,'#2f62c8'));
mk('gz',16,12,c=>{E_(c,'#4aa050',0,0,6,4);R_(c,'#ffcc33',-1,-4,2,8,1)});
for(const[n,s,b]of[['pow','P','#e07018'],['gor','E','#1c9848'],['nov','$','#c8a010'],['str','S','#2860d0']])mk('i_'+n,20,20,c=>{c.beginPath();c.roundRect(-8.5,-8.5,17,17,4);c.fillStyle=b;c.fill();c.lineWidth=1.2;c.strokeStyle='#fff';c.stroke();slovo(c,s,0,.8,12,'#fff')});
/* pojačanja koja se kupe u letu */
const znak=(n,b,f)=>mk('i_'+n,22,22,c=>{E_(c,b,0,0,9.6,9.6,1);c.lineWidth=1.3;c.strokeStyle='#fff';c.stroke();f(c)});
znak('stit','#1488b8',c=>{S_(c,'#fff','M0,-6 L5,-4 C5.2,1.6 3.4,4.6 0,6.4 C-3.4,4.6 -5.2,1.6 -5,-4 Z');S_(c,'#1488b8','M0,-4 L3.2,-2.7 C3.2,1 2.2,3 0,4.2 Z')});
znak('nav','#7a3cc0',c=>{c.save();c.rotate(-.7);raketa(c,6.4,1.3,'#ffcc33');c.restore()});
znak('rad','#1c8a50',c=>{c.save();c.scale(.21,.21);avion(c,2,0);c.restore();for(const r of[4,6.4]){c.lineWidth=.9;c.strokeStyle='#fff';c.beginPath();c.arc(0,-1.6,r,PI*1.25,PI*1.75);c.stroke()}});
znak('roj','#c04a18',c=>{for(const y of[-3.6,0,3.6]){c.save();c.translate(y?-1:1,y);raketa(c,4.8,.85,'#ffcc33');c.restore()}});
/* znak Crnog vala */
const znakVala=(c,x,y,r)=>{E_(c,'#1c3e78',x,y,r,r,1);c.lineWidth=r*.34;c.strokeStyle='#e8f4ff';c.beginPath();c.moveTo(x-r*.7,y+r*.2);c.quadraticCurveTo(x-r*.3,y-r*.6,x,y);c.quadraticCurveTo(x+r*.3,y+r*.6,x+r*.7,y-r*.2);c.stroke()};
/* stari avioni: dvokrilac iz Prvoga i lovac iz Drugoga svjetskog rata; elisa se crta posebno */
mk('dvo',58,40,c=>{const B='#c8342a',D='#8c2018';for(const x of[-9,-2]){L_(c,'#b08850',x,-9,x+1,7,1);L_(c,'#d8c8a0',x,-9,x+8,7,.35)}
 P_(c,D,[17,-1,21,-9.4,25,-9.4,26,-2]);S_(c,B,'M-19,-3.4 C-12,-5.2 -4,-4.8 4,-4 L25,-1.8 L25,.6 L4,4.2 C-6,5.4 -14,5 -19,3.6 Z',-5,5);S_(c,'#9aa2b0','M-19.6,-3.6 L-13,-4.6 L-13,4.8 L-19.6,3.8 Z',-5,5);for(const y of[-2,0,2])R_(c,'#39435c',-17.6,y-.3,3.6,.7,1);
 E_(c,'#3a2a20',1.6,-4.4,3.4,1.3,1);E_(c,'#7a5030',2,-6.4,1.9,2,1);R_(c,'#d8e4f0',.2,-7,1.6,1,1);P_(c,'#e8e0d0',[3.6,-5.4,9,-6.4,9.4,-5,4,-4.6]);
 P_(c,sv(B,.12),[-14,-10.4,5,-10.6,6.4,-9.4,-13,-8.8]);P_(c,B,[-13,6.6,4,6.4,5.6,7.6,-12,8.4]);znakVala(c,12,-.6,2.4);
 L_(c,'#8a7050',-10,5,-8,13,1);L_(c,'#8a7050',-4,5,-8,13,1);E_(c,'#22262e',-8,14.4,3.6,3.6);E_(c,'#9aa2b0',-8,14.4,1.3,1.3,1);L_(c,'#5a4a38',24,.6,26,4,.9);R_(c,'#39435c',-12,-6.2,8,1,1)});
mk('klip',58,26,c=>{const B='#5e6c50',D='#c8b888';S_(c,ta(B,.12),'M17,-2 L20,-10 C22,-11.6 25,-11 25.6,-8 L26,-1.4 Z',-11,-1);S_(c,B,'M-20,-3 C-14,-5.4 -6,-5.4 0,-5 L26,-1.8 L26,.8 L2,4.6 C-8,5.4 -16,4.6 -20,3 Z',-6,5);S_(c,D,'M-19,2 L24,.4 L2,4.6 C-8,5.4 -16,4.6 -20,3 Z');S_(c,'#e8c030','M-21.4,-2.6 L-17,-4.2 L-17,4 L-21.4,2.4 Z',-4,4);
 S_(c,'#58c0e0','M-5,-5 C-3,-8.8 3,-9 8,-4.2 Z',-9,-4);spojevi(c,'M-1.6,-8 L-1.4,-5 M2.4,-7.6 L2.8,-4.6','#e8f0f8');for(let i=0;i<4;i++)E_(c,'#33291f',-14+i*2.2,-3.4,.8,.6,1);P_(c,ta(B,.25),[-8,1.6,8,1,13,5.6,-1,6.6]);znakVala(c,13.4,-1,2.1);spojevi(c,'M-10,-5 L-10,5 M4,-4.6 L4,4 M20,-2.4 L20,1.2');P_(c,'#c8342a',[17.6,-3.4,19.6,-3,19.6,1.4,17.6,1.8],1)});
/* eksplozija u 8 sličica: vatra pa dim */
for(let f=0;f<8;f++)mk('ex'+f,52,52,c=>{const r=[9,16,21,23,23,22,20,16][f];const b=f<1?['#fff','#ffee99','#fff']:f<3?['#ff7711','#ffcc33','#fff8cc']:f<5?['#aa3311','#ff7722','#ffcc44']:f<7?['#443a40','#77443a','#cc5522']:['#38343c','#4c464c','#5a5050'];
 for(const[q,k]of[[1,0],[.68,1],[.36,2]])for(let i=0;i<9;i++){const a=i*TAU/9+hash(i,f)*.7,d=r*(.55+hash(i,f+20)*.25)*q*(k<2?1:.7),e=r*(.42-(f>5?.14*hash(i,3):0))*q;E_(c,b[k],cos(a)*d,sin(a)*d-f*.6,e,e,1)}});

/* ---------- velike mete ---------- */
/* nosač Palagruža, za polijetanje */
mk('nosac',440,120,c=>{const S='#78849a';P_(c,S,[-216,2,216,-2,204,30,168,54,-190,54]);R_(c,'#4c5468',-218,-4,436,8);R_(c,'#e8d060',-200,-2,300,1,1);R_(c,'#8a2822',-190,46,368,9);P_(c,'#98a4b8',[-96,-4,-90,-34,-36,-34,-28,-4]);P_(c,'#8490a6',[-84,-34,-80,-48,-46,-48,-42,-34]);R_(c,'#123',-82,-44,34,4,1);R_(c,'#5ac8f0',-80,-43,30,2,1);L_(c,'#dde',-62,-48,-62,-58,2);R_(c,'#dde',-74,-54,24,2);slovo(c,'7',-62,-18,20,'#fff');for(let i=0;i<20;i++)R_(c,'#223',-176+i*18,18,6,3,1);R_(c,'#2a3040',-140,8,50,12,1);R_(c,'#2a3040',40,8,50,12,1);for(const x of[-190,-160,-126]){P_(c,'#a8b4c8',[x-14,-8,x+2,-10,x+14,-7,x-14,-5]);P_(c,'#a8b4c8',[x-14,-8,x-15,-15,x-10,-15,x-6,-9])}paneli(c,-210,4,420,46,120,5)});

/* ---------- likovi na radiju ---------- */
mk('zap',48,48,c=>{R_(c,'#24406a',-24,-24,48,48);P_(c,'#1c2a4c',[-22,24,-18,12,-6,8,6,8,18,12,22,24]);P_(c,'#d8b030',[-20,14,-10,11,-10,14,-20,17]);P_(c,'#d8b030',[20,14,10,11,10,14,20,17]);R_(c,'#d09070',-5,2,10,9);E_(c,'#e8b088',0,-3,10,12);P_(c,'#c8ccd4',[-12,2,-13,-10,13,-10,12,2,9,-6,-9,-6]);P_(c,'#f0f0f0',[-14,-9,-12,-17,0,-20,12,-17,14,-9]);R_(c,'#1c2a4c',-13,-11,26,3);R_(c,'#d8b030',-2,-16,4,4);R_(c,'#223',-6,-4,4,2,1);R_(c,'#223',2,-4,4,2,1);R_(c,'#a03838',-3,4,6,1,1);R_(c,'#d8b030',-14,18,8,2,1)});

/* ---------- pozadine ---------- */
const TW=960,HOR=202,TLO=236;let nebo,slojevi,podloga;
const val=(X,s,n=5,m=1)=>{let v=0;for(let j=1;j<=n;j++)v+=sin(TAU*j*m*X/TW+hash(j,s)*TAU)/j;return v*.5};
const NEBO={tropi:['#0c78c0','#58c0e4','#fdf0cc'],egipat:['#2c80c4','#98cbdc','#fce6b0'],prasuma:['#2c7078','#8cc4a8','#f4ecc0'],more:['#1858b8','#58a8e8','#d8ecf0'],oluja:['#080c20','#1c2850','#48588c'],pustinja:['#c85828','#f09840','#ffe098'],delta:['#287890','#88c8b0','#f4f0c0'],fjord:['#3878b8','#98c8e8','#f0f8ff'],grad:['#0c0828','#40185c','#c84868'],strato:['#04061c','#102c80','#68b0f0'],tvrdjava:['#1c0814','#7c2020','#f08838']};
const POD={tropi:['#5cdcd0','#0c6a98'],egipat:['#ecc47c','#a8743c'],prasuma:['#5c8c48','#1e4024'],more:['#4090d0','#103c80'],oluja:['#34447c','#0a1030'],pustinja:['#e8a850','#a05c28'],delta:['#5c9848','#24502c'],fjord:['#78b0d0','#204c78'],grad:['#4c3c60','#1c1830'],strato:['#c0dcf8','#5888c8'],tvrdjava:['#7c5044','#2c1c24']};
function oblak(x,X,Y,r,b,s){for(const[b2,d]of[[ta(b,.16),r*.13],[b,0]])for(let i=0;i<6;i++)for(const o of[-TW,0,TW])E_(x,b2,X+o+(i-2.5)*r*.62,Y-sin((i+.6)/6*PI)*r*.42*(.7+hash(i,s)*.6)+d,r*(.42+hash(i,s+2)*.3),r*(.26+hash(i,s+3)*.18),1)}
function brda(x,f,gore,dolje,y0,y1){const G=x.createLinearGradient(0,y0,0,y1);G.addColorStop(0,gore);G.addColorStop(1,dolje);x.fillStyle=G;x.beginPath();x.moveTo(0,H);for(let X=0;X<=TW;X+=2)x.lineTo(X,f(X));x.lineTo(TW,H);x.fill()}
function sagradi(L){const k=L.kind,[a,b,c]=NEBO[k],W=640;let[C,x]=platno(W,H,BQ);const G=x.createLinearGradient(0,0,0,HOR+8);G.addColorStop(0,a);G.addColorStop(.55,b);G.addColorStop(1,c);x.fillStyle=G;x.fillRect(0,0,W,H);
 if(['oluja','grad','strato','tvrdjava'].includes(k))for(let i=0;i<60;i++){x.fillStyle=i%4?'#ffffff55':'#ffffffaa';x.fillRect(floor(hash(i,1)*W),floor(hash(i,2)*(k==='strato'?150:100)),1,1)}
 if(k==='pustinja'){E_(x,'#ffe8a0',400,150,36,36,1);E_(x,'#fff8d8',400,150,29,29,1)}
 if(k==='grad'){E_(x,'#f0d8c0',430,70,26,26,1);E_(x,'#d8b0a8',422,64,6,6,1);E_(x,'#d8b0a8',438,80,8,6,1)}
 if(k==='tvrdjava'){E_(x,'#ff7830',360,196,60,60,1);E_(x,'#ffc060',360,196,46,46,1)}
 if(k==='strato'){E_(x,'#e8f4ff',150,50,14,14,1);E_(x,'#081028',156,47,13,13,1)}
 if(k==='more'){E_(x,'#fff8d0',470,46,17,17,1)}
 KRAJOLIK[k]?.nebo(x);nebo=C;slojevi=[];
 const sloj=(v,f)=>{const[C,x]=platno(TW,H,BQ);f(x);slojevi.push({c:C,v})};
 const M=(t,q)=>mix(t,c,q);KRAJOLIK[k]?.slojevi(sloj,M);
 if(k==='more'){sloj(.08,x=>{for(let i=0;i<4;i++)oblak(x,i*240+60,60+hash(i,4)*70,26+hash(i,5)*14,'#eaf4fc',i*7)});sloj(.16,x=>{brda(x,X=>HOR+6-max(0,val(X,3,6)*70),M('#3c7890',.35),M('#5890a0',.4),150,HOR)});sloj(.3,x=>{brda(x,X=>HOR+6-max(0,val(X,9,7,2)*60-12),'#4c8858','#2c5c60',165,HOR)})}
 if(k==='oluja'){sloj(.1,x=>{for(let i=0;i<10;i++)oblak(x,i*96,54+hash(i,4)*70,34,'#38447c',i*7)});sloj(.24,x=>{for(let i=0;i<9;i++)oblak(x,i*107,14+hash(i,4)*18,38,'#20284c',i*7+3);brda(x,X=>HOR+6-max(0,val(X,5,6)*70),'#1c2448','#101830',150,HOR)});sloj(.5,x=>{for(let i=0;i<7;i++)oblak(x,i*137+30,-4,30,'#101630',i*3+90)})}
 if(k==='pustinja'){sloj(.1,x=>brda(x,X=>178-abs(val(X,2,5))*36-(hash(floor(X/60),3)>.6?26:0),M('#c87840',.4),M('#e0a058',.4),130,HOR));sloj(.22,x=>{brda(x,X=>192-val(X,6,4)*18,'#d08840','#b86c34',165,HOR+10);for(let i=0;i<9;i++){const X=i*107+hash(i,2)*50,h=30+hash(i,5)*26;for(const s of[-1,1])L_(x,'#704028',X+s*8,196,X+s*2,196-h,2);for(let q=0;q<4;q++)L_(x,'#704028',X-8+q*1.5,196-q*h/4,X+7-q*1.5,196-(q+1)*h/4);if(i%3===0){for(let q=0;q<14;q++)E_(x,'#60403830',X+q*q*.9,196-h-q*9,4+q*1.6,4+q*1.3,1)}}});sloj(.45,x=>brda(x,X=>200-max(0,val(X,8,5))*16,'#c88848','#a86434',182,HOR+8))}
 if(k==='delta'){sloj(.1,x=>brda(x,X=>160-val(X,2,5)*36,M('#4c9080',.4),M('#78b098',.4),110,HOR));sloj(.24,x=>{brda(x,X=>182-val(X,4,6)*24,'#3c8060','#5c9c70',140,HOR);});sloj(.5,x=>{for(let i=0;i<70;i++){const X=hash(i,1)*TW,r=9+hash(i,2)*9;for(const o of[-TW,0,TW])E_(x,['#2c6838','#387c40','#1e5430'][i%3],X+o,198-hash(i,3)*8,r,r*.8,1)}for(let i=0;i<8;i++)svud(i*120+hash(i,7)*60,X=>palma(x,X,205,38+hash(i,8)*30,i+20,'#3c8838'))})}
 if(k==='fjord'){const ostro=(s,m)=>X=>{const p=TW/m,u=(X%p)/p,n=floor((X%TW)/p);return(1-abs(u*2-1))*(.5+hash(n,s)*.8)};const A=ostro(3,8),B=ostro(5,6);sloj(.1,x=>{brda(x,X=>186-A(X)*90,'#f8fcff',M('#78a8c8',.3),90,190)});sloj(.24,x=>{brda(x,X=>204-B(X)*110-val(X,4,8,3)*6,'#ffffff','#406888',90,175);for(let i=0;i<60;i++){const X=floor(hash(i,2)*TW),y=200-hash(i,3)*20;P_(x,'#285048',[X-3,y,X,y-10,X+3,y])}});sloj(.5,x=>{for(let i=0;i<9;i++){const X=i*107+20,w=20+hash(i,3)*26;P_(x,'#d0ecf8',[X-w,208,X-w*.5,196-hash(i,4)*14,X,186-hash(i,5)*12,X+w*.6,198,X+w,208])}})}
 if(k==='grad'){const zgr=(x,q,lo,hi,b,s,sj)=>{for(let i=0;i<TW/q;i++){const h=lo+hash(i,s)*hi,w=q-(hash(i,s+1)>.6?6:0);R_(x,b,i*q,HOR+4-h,w,h+4);if(hash(i,s+2)>.7)L_(x,b,i*q+w/2,HOR+4-h,i*q+w/2,HOR-14-h,2);for(let Y=HOR+10-h;Y<HOR;Y+=6)for(let X=3;X<w-4;X+=5)if(hash(X*7+Y,i+s)>sj){x.fillStyle=hash(X+Y,i)>.3?'#ffcc66':'#66d0e0';x.fillRect(i*q+X,floor(Y),2,3)}}};sloj(.1,x=>zgr(x,32,40,70,'#44285c',3,.82));sloj(.24,x=>zgr(x,48,30,90,'#2c1c44',9,.72));sloj(.5,x=>{zgr(x,80,8,30,'#1a1230',14,.8);for(let i=0;i<12;i++)R_(x,'#0e0a1c',i*80+66,160,2,44,1)})}
 if(k==='strato'){sloj(.06,x=>{for(let i=0;i<8;i++)oblak(x,i*120,190,30,'#5c8cd0',i*7)});sloj(.2,x=>{for(let i=0;i<9;i++)oblak(x,i*107,200,28,'#98c0ec',i*5+4)});sloj(.45,x=>{for(let i=0;i<10;i++)oblak(x,i*96,208,20,'#d8ecff',i*3+8)})}
 if(k==='tvrdjava'){const blok=(x,q,lo,hi,b,s)=>{for(let i=0;i<TW/q;i++){const h=lo+floor(hash(i,s)*4)/4*hi;R_(x,b,i*q,HOR+4-h,q,h+6);R_(x,sv(b,.25),i*q,HOR+4-h,q,2,1);if(hash(i,s+4)>.5)P_(x,b,[i*q+4,HOR+4-h,i*q+8,HOR-16-h,i*q+q-10,HOR-16-h,i*q+q-6,HOR+4-h]);for(let j=0;j<5;j++)if(hash(j+i*9,s)>.5)R_(x,'#ffb040',i*q+4+j*q/6,HOR+16-h+j%2*10,3,2,1)}};sloj(.1,x=>{brda(x,X=>180-abs(val(X,3,6))*60,'#6c2820','#a04028',110,HOR);});sloj(.24,x=>blok(x,60,24,80,'#542830',4));sloj(.5,x=>{blok(x,96,10,34,'#38202c',7);for(let i=0;i<5;i++){const X=i*192+40;R_(x,'#30202c',X,130,10,76);R_(x,'#d04028',X,136,10,5);for(let q=0;q<10;q++)E_(x,'#50303840',X+6+q*q*.8,126-q*7,4+q,4+q*.9,1)}})}
 /* podloga: svaki redak klizi svojom brzinom pa se dobije dubina */
 const[p,q]=POD[k];[C,x]=platno(TW,H-HOR,BQ);const Q=x.createLinearGradient(0,0,0,H-HOR);Q.addColorStop(0,p);Q.addColorStop(1,q);x.fillStyle=Q;x.fillRect(0,0,TW,H-HOR);const ploca=k==='grad'||k==='tvrdjava';
 /* pruge stoje unutar jednog retka od 2 jedinice pa se pri klizanju ne kidaju */
 for(let i=0;i<(ploca?40:90);i++){const y=floor(hash(i,2)**1.2*33)*2,X=hash(i,1)*TW,w=8+y*.7*(.6+hash(i,3));x.fillStyle=i%3?'#ffffff26':'#00103020';x.fillRect(X,y+.4,w,.7+y*.012);if(X+w>TW)x.fillRect(X-TW,y+.4,w,.7+y*.012)}
 if(ploca)for(const y of[8,44]){x.fillStyle=k==='grad'?'#a098b866':'#c0805066';x.fillRect(0,y,TW,1)}
 podloga=C}
const brzTla=y=>lerp(.42,1.55,(y-HOR)/(H-HOR));
function crtajPozadinu(cam,W,sp,t,podl=1){g.drawImage(nebo,(W-640)/2,0,640,H);for(const l of slojevi){const o=(cam*l.v)%TW;g.drawImage(l.c,-o,0,TW,H);if(o>TW-W)g.drawImage(l.c,TW-o-.2,0,TW,H)}
 if(!podl)return;for(let y=0;y<H-HOR;y+=2){const q=((cam*brzTla(y+HOR))%TW+TW)%TW,v=min(2.4,H-HOR-y),a=min(W,TW-q);g.drawImage(podloga,q*BQ,y*BQ,a*BQ,2*BQ,0,y+HOR,a,v);if(a<W)g.drawImage(podloga,0,y*BQ,(W-a)*BQ,2*BQ,a-.2,y+HOR,W-a+.2,v)}}
