/* Nišan 2: sve slike crtaju se kodom, u malim logičkim pikselima (polje je uvijek 420 × 225) */
const W=420;
const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const seeded=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const newCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function disc(g,c,x,y,r){g.fillStyle=c;x=Math.round(x);y=Math.round(y);r=Math.max(1,Math.round(r));for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j+r*.6));g.fillRect(x-w,y+j,w*2+1,1)}}
function poly(g,c,p){/* ispuna po recima, bez zaglađenih rubova */
 g.fillStyle=c;const ys=p.map(a=>a[1]),a=Math.floor(Math.min(...ys)),b=Math.ceil(Math.max(...ys));
 for(let y=a;y<b;y++){const xs=[],m=y+.5;p.forEach(([x1,y1],i)=>{const[x2,y2]=p[(i+1)%p.length];if(y1<=m!=y2<=m)xs.push(x1+(m-y1)/(y2-y1)*(x2-x1))});xs.sort((q,w)=>q-w);for(let i=0;i+1<xs.length;i+=2){const l=Math.round(xs[i]),r=Math.round(xs[i+1]);if(r>l)g.fillRect(l,y,r-l,1)}}}

/* ---------- pet krajeva ---------- */
const KRAJ=[
{ime:'Džungla',obl:'drvo',sky:['#1f6f7a','#f2b35e','#ffe2a0'],sun:'#fff3c4',hill:['#5f9c86','#357560','#1f5346'],gr:['#8fae4a','#5e8436'],put:'#c9a765',tuft:'#456a2a',zid:['#b9a27a','#8a744f','#dcc9a0']},
{ime:'Luka',sky:['#2b5fa8','#7fb9dc','#e2f1ea'],sun:'#ffffff',hill:['#7ea3b8','#5b8299','#44697f'],gr:['#a9a59a','#7d7a74'],put:'#c6c1b2',tuft:'#66635f',zid:['#c9c4b8','#8d897f','#ebe7da'],more:'#2f7fa6'},
{ime:'Planina',sky:['#4d5fa6','#c793b8','#ffd9c7'],sun:'#fff0df',hill:['#aeb4da','#7f8bbd','#4f5f94'],gr:['#eef4fb','#bccfe6'],put:'#d3dff0',tuft:'#8fa8cb',zid:['#e8f0fa','#9db3d2','#ffffff'],snijeg:1,obl:'vrh'},
{ime:'Pustinja',sky:['#d2603a','#f6a95a','#ffe0a3'],sun:'#fffbe0',hill:['#d98d58','#b96a42','#8f4a33'],gr:['#ecc274','#cf9750'],put:'#f6dc9c',tuft:'#a8703a',zid:['#dba862','#a87338','#f6d393'],obl:'stol'},
{ime:'Močvara',sky:['#37584f','#8fae7c','#e9e6a8'],sun:'#fbffd8',hill:['#779c7c','#4c7360','#2c5047'],gr:['#768849','#43603c'],put:'#9a8653',tuft:'#304c33',zid:['#a08d66','#6a5a45','#cbbb8c'],obl:'drvo',lokve:'#3b756c'},
{ime:'Grad',sky:['#2c2f5e','#b5577a','#ffb880'],sun:'#ffe9c4',hill:['#8d5a80','#5d3f6e','#3a2b54'],gr:['#8a8791','#65636f'],put:'#54525f',tuft:'#4b4958',zid:['#b9b4bd','#77727f','#dedae0'],obl:'grad',crte:1},
{ime:'Baza',sky:['#3f86c9','#9fd2ea','#f4f8e6'],sun:'#ffffff',hill:['#a5c096','#7a9f72','#557c55'],gr:['#a8b56a','#7a924e'],put:'#6c6f78',tuft:'#5d7540',zid:['#b7a878','#7d7050','#dccfa2'],obl:'',crte:1},
{ime:'Tvornica',sky:['#54616b','#b59a7d','#f4d5a0'],sun:'#fff3d0',hill:['#9a8f86','#6f686b','#4a4650'],gr:['#8f867a','#655e5b'],put:'#ada493',tuft:'#4d4848',zid:['#a86450','#6b3a36','#cf8d72'],obl:'dim'},
{ime:'Vulkan',sky:['#1d1020','#7c1f2c','#ff7a3a'],sun:'#ffd08a',hill:['#5f2632','#431b29','#29111d'],gr:['#5f464b','#39292f'],put:'#7a5a5c',tuft:'#251720',zid:['#80686a','#4b383f','#a88f8d'],obl:'vulkan',lava:'#ff8a2a'},
{ime:'Tvrđava',sky:['#140f2e','#4a2458','#b8435a'],sun:'#ffd6b0',hill:['#4c2a59','#331c47','#211235'],gr:['#5e4f6b','#3d3350'],put:'#7a6a85',tuft:'#2c2440',zid:['#8d7f9b','#55496a','#b5a8bf'],noc:1,obl:'vrh'}];

function pozadina(a,H,hy,by,seed){
 const c=newCv(W,H),g=c.getContext('2d'),K=KRAJ[a],r=seeded(seed*77+5),n=12;
 for(let y=0;y<hy;y++)for(let o=0;o<2;o++){let t=y/hy*n;const f=t-Math.floor(t);t=Math.floor(t)+((f>.75||f>.5&&(y&1))&&(o^(y>>1&1))?1:0);t/=n;g.fillStyle=t<.55?mix(K.sky[0],K.sky[1],t/.55):mix(K.sky[1],K.sky[2],Math.min(1,(t-.55)/.45));for(let x=o;x<W;x+=2)g.fillRect(x,y,1,1)}
 if(K.noc||K.lava)for(let i=0;i<80;i++)R(g,K.lava?'#ff9a4a':i%5?'#c9a9c9':'#ffffff',r()*W,r()*hy*.7,1,1);
 const sx=W*(a%2?.24:.76);disc(g,mix(K.sky[1],K.sun,.45),sx,hy*.55,17);disc(g,K.sun,sx,hy*.55,12);
 for(let i=0;i<(K.noc?0:9);i++){const x=r()*W,y=8+r()*hy*.5,w=16+r()*30,z=K.lava?'#2a121e':'#ffffff';R(g,mix(K.sky[1],z,.6),x,y,w,3);R(g,mix(K.sky[1],z,.75),x+5,y-3,w*.55,3);R(g,mix(K.sky[1],z,.35),x+4,y+3,w*.7,1)}
 if(K.obl=='vulkan'){const x=W*.3;poly(g,'#4a1d2b',[[x-85,hy],[x-16,hy-52],[x+16,hy-52],[x+92,hy]]);poly(g,'#2f1320',[[x+4,hy-52],[x+16,hy-52],[x+92,hy],[x+30,hy]]);R(g,'#ffd06a',x-15,hy-53,30,2);for(let i=0;i<3;i++)for(let y=0;y<44-i*9;y++)R(g,y%5?'#ff7a2a':'#ffd06a',x-9+i*8+Math.sin(y*.3+i)*2+(i-1)*y*.35,hy-51+y,2,1);for(let i=0;i<7;i++)disc(g,i%2?'#4a2431':'#5f2c38',x+i*7,hy-58-i*3,5+i)}
 K.hill.forEach((col,l)=>{const p1=r()*9,p2=r()*9,amp=[24,16,9][l],top=hy-[17,10,3][l],li=mix(col,K.snijeg?'#ffffff':K.sky[2],K.snijeg?.75:.28);
  if(K.obl=='grad'||K.obl=='dim'){for(let x=-4;x<W;){const w=9+Math.floor(r()*17),h=[30,21,11][l]*(.45+r()*.8),y=Math.round(hy-h);R(g,col,x,y,w,h+2);R(g,li,x,y,w,1);if(K.obl=='grad'){for(let j=y+3;j<hy-1;j+=4)for(let i=2;i<w-2;i+=3)if(r()<.4)R(g,l?'#ffcf7a':mix(col,'#ffcf7a',.4),x+i,j,1,2)}else if(r()<.4){R(g,col,x+3,y-14,4,14);R(g,'#c8372d',x+3,y-14,4,2);for(let i=0;i<4;i++)disc(g,mix(K.sky[1],'#ffffff',.25),x+7+i*5,y-17-i*3,2+i)}x+=w+Math.floor(r()*4)}return}
  for(let x=0;x<W;x++){let v=Math.sin(x*.021*(l+1)+p1)*.5+Math.sin(x*.057+p2)*.28;if(K.obl=='vrh')v+=(Math.abs((x*(l+2)*.8+p1*20)%44-22)/22-.5)*.9;if(K.obl=='stol')v=Math.round(v*2.2)/2.2;const y=Math.round(top-amp*.5*(1+v));R(g,col,x,y,1,hy-y+2);R(g,li,x,y,1,K.snijeg?3+(x*7%4):1+(x%3==0));if(K.obl=='drvo'&&l==2&&x%5==0){R(g,col,x-2,y-3,5,4);R(g,li,x-1,y-3,2,1)}}});
 for(let y=hy;y<H;y++){g.fillStyle=mix(K.gr[0],K.gr[1],Math.round((y-hy)/(H-hy)*9)/9);g.fillRect(0,y,W,1)}
 if(K.more){const m=Math.round((by-hy)*.13);R(g,K.more,0,hy-1,W,m);for(let i=0;i<80;i++)R(g,i%3?'#5aa7c4':'#cfeaf0',r()*W,hy+r()*(m-2),4+r()*9,1);R(g,'#5b5850',0,hy+m-1,W,3);R(g,'#d9d3c0',0,hy+m-1,W,1)}
 const py=hy+(by-hy)*.6;
 for(let i=0;i<(K.lokve||K.lava?11:0);i++){const x=r()*W,y=hy+8+r()*(H-hy-14),w=14+r()*30,h=2+(y-hy)*.045,q=K.lokve||K.lava;for(const o of[1,0])for(let j=-h;j<=h;j++){const e=Math.sqrt(Math.max(0,1-(j/h)**2))*w;if(o)R(g,K.lava?'#29111d':mix(q,'#1c2a26',.4),x-e-1,y+j-1,e*2+2,3);else R(g,q,x-e,y+j,e*2,1)}R(g,mix(q,'#ffffff',.55),x-w*.5,y-h*.3,w*.5,1)}
 for(let y=Math.round(py-11);y<py+15;y++){if(y<py-9||y>py+12){for(let x=y%2;x<W;x+=2)R(g,K.put,x,y,1,1)}else R(g,K.put,0,y,W,1)}
 for(let i=0;i<46;i++)R(g,mix(K.put,K.tuft,.3),r()*W,py-8+r()*19,3+r()*9,1);if(K.crte)for(let x=6;x<W;x+=34)R(g,'#e9e4d2',x,py+1,17,2);
 for(let i=0;i<170;i++){const y=hy+4+r()*(H-hy-6),s=.6+(y-hy)/(H-hy)*1.5,x=r()*W;if(Math.abs(y-py)<15||K.more&&y<hy+(by-hy)*.16)continue;R(g,K.tuft,x,y,2*s,1);R(g,K.tuft,x+s,y-s,1,s);if(K.obl=='drvo'&&i%9==0)R(g,'#f3e27a',x,y-2,1,1)}
 return c}

/* ---------- građevine: g, w, h, kraj ---------- */
const kuca=(zid,krov,sty)=>(g,w,h,r)=>{const k=Math.round(h*.36),s=mix(zid,'#1c1226',.38),l=mix(zid,'#ffffff',.3);
 R(g,zid,4,k-2,w-8,h-k+2);R(g,s,w-13,k-2,9,h-k+2);R(g,l,4,k-2,1,h-k+2);
 for(let y=k+3;y<h;y+=sty=='opeka'?5:4)for(let x=4;x<w-4;x+=sty=='opeka'?9:w)R(g,mix(zid,'#1c1226',.2),x+(y%2?4:0),y,sty=='opeka'?6:w-8,1);
 const d=Math.round(w*.42);R(g,'#2a1a26',d,h-17,11,17);R(g,s,d-1,h-18,13,1);R(g,l,d-1,h-18,1,18);
 for(const x of[9,w-20])if(x>4&&Math.abs(x-d)>9){R(g,l,x-1,k+4,11,9);R(g,'#26304a',x,k+5,9,7);R(g,'#7fb0c8',x,k+5,3,3);R(g,l,x+4,k+5,1,7)}
 if(krov.ravan){R(g,krov.c,2,k-8,w-4,8);R(g,mix(krov.c,'#ffffff',.35),2,k-8,w-4,2);for(let x=3;x<w-6;x+=9)R(g,krov.c,x,k-12,5,5);R(g,s,4,k,w-8,2)}
 else{poly(g,krov.c,[[0,k+2],[w*.2,1],[w*.8,1],[w,k+2]]);poly(g,mix(krov.c,'#1c1226',.3),[[w*.62,k+2],[w*.62,1],[w*.8,1],[w,k+2]]);for(let y=4;y<k+1;y+=4){const q=y/(k+2);R(g,mix(krov.c,'#1c1226',.25),w*.2*(1-q)+1,y,w-w*.4*(1-q)-2,1)}R(g,krov.sn||mix(krov.c,'#ffffff',.4),w*.2,0,w*.6,krov.sn?4:2);R(g,'#2a1a26',3,k+2,w-6,1);if(krov.sn)R(g,krov.sn,1,k-1,w-2,3)}};
const toranj=(c,krov)=>(g,w,h)=>{const s=mix(c,'#1c1226',.45);for(const[x,q]of[[5,c],[w-8,s]])R(g,q,x,20,3,h-20);for(let y=26;y<h-4;y+=12)for(let i=0;i<w-13;i++)R(g,s,6+i,y+i*10/(w-13),1,2);R(g,c,1,20,w-2,4);R(g,mix(c,'#ffffff',.35),1,20,w-2,1);R(g,c,3,13,w-6,7);R(g,s,w-9,13,6,7);R(g,'#2a1a26',4,7,w-8,6);R(g,s,4,7,2,6);R(g,s,w-6,7,2,6);poly(g,krov,[[0,8],[w/2,0],[w,8]]);poly(g,mix(krov,'#1c1226',.3),[[w*.55,8],[w*.55,1],[w,8]])};
const jela=(c,sn)=>(g,w,h)=>{R(g,'#5b3a2c',w/2-2,h-9,4,9);for(let i=0;i<4;i++){const y=i*(h-18)/4,q=(i+1.6)/5.6*w/2;poly(g,c,[[w/2,y],[w/2+q,y+(h-6)/3.4],[w/2-q,y+(h-6)/3.4]]);poly(g,mix(c,'#1c1226',.3),[[w/2+1,y+2],[w/2+q,y+(h-6)/3.4],[w/2+2,y+(h-6)/3.4]]);if(sn)poly(g,sn,[[w/2,y],[w/2+q*.45,y+6],[w/2-q*.6,y+8]])}};
const palma=c=>(g,w,h)=>{for(let y=9;y<h;y++){const x=w/2+Math.sin((y-9)/(h-9)*2.4)*4-2;R(g,y%5?'#a3764a':'#6d4a31',x,y,4,1);R(g,'#6d4a31',x+3,y,1,1)}for(let i=0;i<7;i++){const a=Math.PI*(i/6),q=i==3?.6:1;for(let t=0;t<1;t+=.05){const x=w/2-Math.cos(a)*t*w*.48,y=10-Math.sin(a)*Math.sin(t*2.6)*9*q+t*t*9;R(g,i%2?c:mix(c,'#1c1226',.25),x-1,y,3,3-(t*2|0)+1);if(i%2)R(g,mix(c,'#ffffff',.3),x-1,y,2,1)}}disc(g,'#6d4a31',w/2-2,13,1);disc(g,'#8a5f3b',w/2+3,14,1)};
const sanduk=(cs,ruda)=>(g,w,h,r)=>{const n=Math.round(w/(ruda?26:15)),m=Math.round(h/(ruda?14:13)),bw=w/n,bh=h/m;for(let j=0;j<m;j++)for(let i=0;i<n;i++){if(j==0&&m>1&&i==n-1)continue;const c=cs[(i*2+j)%cs.length],x=i*bw,y=j*bh,s=mix(c,'#1c1226',.4),l=mix(c,'#ffffff',.35);R(g,c,x,y,bw,bh);R(g,l,x,y,bw,1);R(g,s,x,y+bh-2,bw,2);R(g,s,x+bw-2,y,2,bh);if(ruda)for(let q=4;q<bw-3;q+=4)R(g,s,x+q,y+2,1,bh-4);else{for(let q=0;q<bh-4;q++)R(g,s,x+2+q*(bw-6)/(bh-4),y+2+q,2,1);R(g,l,x+1,y+1,1,bh-3)}}};
const bacve=(g,w,h)=>{for(let i=0;i<3;i++){const x=i*w/3,y=i==1?0:3,q=w/3-1;R(g,'#c8372d',x,y,q,h-y);R(g,'#ff8a5c',x+1,y,2,h-y);R(g,'#7c1d2a',x+q-3,y,3,h-y);for(const k of[.25,.7])R(g,'#5a1522',x,y+(h-y)*k,q,1);R(g,'#ffd95c',x+3,y+(h-y)*.38,q-6,4)}};
const cisterna=(g,w,h)=>{R(g,'#4b3a44',6,h-9,4,9);R(g,'#4b3a44',w-10,h-9,4,9);for(let y=0;y<h-7;y++){const e=Math.round(Math.pow(Math.abs(y/(h-8)*2-1),3)*6),c=y<h*.18?'#fff6dd':y<h*.45?'#e9dcc0':y<h*.62?'#bfa98f':'#8c7467';R(g,c,e,y,w-e*2,1)}R(g,'#c8372d',0,h*.36,w,4);R(g,'#ffd95c',w/2-5,h*.2,10,9);R(g,'#c8372d',w/2-1,h*.24,2,4)};
const bunker=c=>(g,w,h)=>{const s=mix(c,'#0d0718',.45),l=mix(c,'#ffffff',.35);poly(g,c,[[0,h],[7,4],[w-7,4],[w,h]]);poly(g,s,[[w*.66,h],[w*.66,4],[w-7,4],[w,h]]);R(g,l,7,3,w-14,2);R(g,'#120a1c',10,h*.36,w-20,6);R(g,l,9,h*.36-2,w-18,1);R(g,'#f0b14a',w*.3,h*.36+2,5,2);R(g,'#f0b14a',w*.58,h*.36+2,5,2);for(let x=4;x<w-6;x+=8)R(g,x%16<8?'#d8a43a':'#2a1a26',x,h-5,8,3)};
const dizalica=(g,w,h)=>{const c='#e2a52d',s='#94601f';R(g,c,8,10,5,h-10);R(g,s,12,10,2,h-10);for(let y=14;y<h-5;y+=7)for(let i=0;i<5;i++)R(g,s,8+i,y+i,1,1);R(g,c,0,8,w,4);R(g,s,0,11,w,1);for(let x=2;x<w;x+=6)R(g,s,x,9,2,2);R(g,'#2f6f8f',5,13,11,9);R(g,'#bfe3e8',6,14,5,4);R(g,'#3a3038',w-9,12,1,18);R(g,'#3a3038',w-11,30,5,3);R(g,s,4,h-4,14,4)};
const antena=(g,w,h)=>{const c='#a99bb5',s='#5d4f70';for(let y=0;y<h;y++){const q=2+(w/2-3)*y/h;R(g,c,w/2-q,y,2,1);R(g,s,w/2+q-1,y,2,1);if(y%8==0)R(g,s,w/2-q,y,q*2,1)}disc(g,'#d6cbdc',w/2-3,17,6);disc(g,'#8d7f9b',w/2-1,18,4);R(g,'#ff5a4a',w/2-1,0,3,3)};
const rusevina=c=>(g,w,h)=>{const s=mix(c,'#3a1a22',.4),l=mix(c,'#ffffff',.35);for(let i=0;i<3;i++){const x=i*(w-9)/2,y=[8,0,19][i];R(g,c,x,y,9,h-y);R(g,l,x,y,2,h-y);R(g,s,x+6,y,3,h-y);R(g,l,x-1,y,11,3);R(g,s,x-1,h-4,11,4)}R(g,c,2,4,w/2,6);R(g,l,2,4,w/2,1);R(g,s,2,9,w/2,1)};
const neboder=c=>(g,w,h,r)=>{const s=mix(c,'#1c1226',.4),l=mix(c,'#ffffff',.35);R(g,c,0,4,w,h-4);R(g,s,w-9,4,9,h-4);R(g,l,0,3,w,2);R(g,s,4,0,7,4);R(g,'#2a1a26',w-16,0,1,4);for(let y=9;y<h-14;y+=8)for(let x=4;x<w-5;x+=8){R(g,'#26304a',x,y,5,5);R(g,(x*7+y*3)%5<2?'#ffcf7a':'#6f9fbe',x,y,5,3);R(g,l,x-1,y+5,7,1)}R(g,'#2a1a26',w/2-5,h-11,10,11);R(g,'#c8372d',w/2-8,h-14,16,3);R(g,'#ffeccb',w/2-4,h-14,4,3)};
const hangar=(g,w,h)=>{const c='#8d9a7a',s='#59654d',l='#c3cdae';for(let x=0;x<w;x++){const t=x/(w-1)*2-1,y=Math.round((1-Math.sqrt(1-t*t*.94))*h*.62);R(g,x%7==6?s:t>.45?mix(c,s,.5):c,x,y,1,h-y);R(g,l,x,y,1,2)}R(g,'#241a2a',w*.2,h*.42,w*.6,h*.58);R(g,l,w*.2-1,h*.42-1,w*.6+2,1);poly(g,'#b8c3c9',[[w*.5-1,h*.5],[w*.5+2,h*.5],[w*.5+3,h-6],[w*.74,h-5],[w*.74,h-3],[w*.27,h-3],[w*.27,h-5],[w*.5-3,h-6]]);disc(g,'#5d6a75',w*.5,h-7,4)};
const radar=(g,w,h)=>{const c='#c9ccd2',s='#6d7280';R(g,s,w/2-3,h*.42,6,h*.6);R(g,c,w/2-3,h*.42,2,h*.6);R(g,s,w/2-11,h-7,22,7);R(g,c,w/2-11,h-7,22,2);for(let i=0;i<15;i++){const e=Math.sqrt(1-((i-7)/7.6)**2)*w*.48;R(g,s,w/2-e,3+i,e*2,1);R(g,c,w/2-e+1,3+i,e*2-5,1)}for(let i=1;i<4;i++)R(g,s,w*i/4,5,1,11);R(g,'#d8432f',w/2-1,0,3,12)};
const dimnjak=(g,w,h)=>{const c='#a86450',s='#6b3a36';for(let y=0;y<h;y++){const e=w*.24+w*.2*y/h;R(g,c,w/2-e,y,e*2,1);R(g,s,w/2+e*.35,y,e*.65,1);R(g,'#cf8d72',w/2-e,y,2,1);if(y%5==0)R(g,s,w/2-e,y,e*2,1)}for(const y of[3,15])R(g,'#ffeccb',w*.24,y,w*.52,4);R(g,'#2a1a26',w*.2,0,w*.6,2)};
const silos=(g,w,h)=>{for(let i=0;i<2;i++){const x=i*w/2,q=w/2-1;for(let y=0;y<8;y++){const e=Math.sqrt(1-((8-y)/8)**2)*q/2;R(g,'#dfe3e6',x+q/2-e,y,e*2,1)}R(g,'#aeb5bd',x,8,q,h-8);R(g,'#e9edef',x+2,8,3,h-8);R(g,'#6f7682',x+q-5,8,5,h-8);for(let y=14;y<h;y+=9)R(g,'#6f7682',x,y,q,1);R(g,'#ffc145',x,h*.45,q,4)}R(g,'#4b3a44',w*.3,h*.3,w*.4,3)};
const sator=(g,w,h)=>{poly(g,'#8a8f56',[[0,h],[w/2,0],[w,h]]);poly(g,'#5c6238',[[w*.6,h],[w/2,0],[w,h]]);poly(g,'#241a2a',[[w*.3,h],[w*.44,h*.35],[w*.54,h]]);poly(g,'#c0c488',[[w*.3,h],[w*.43,h*.35],[w*.36,h]]);R(g,'#4b3a2c',w/2-1,0,2,4);R(g,'#c0c488',w*.68,h*.62,8,2);R(g,'#c0c488',w*.68+3,h*.62-3,2,8)};
const stijena=(c,v)=>(g,w,h)=>{poly(g,c,[[0,h],[w*.08,h*.5],[w*.3,h*.1],[w*.55,0],[w*.86,h*.35],[w,h]]);poly(g,mix(c,'#120a1c',.4),[[w*.52,h],[w*.6,h*.4],[w*.55,0],[w*.86,h*.35],[w,h]]);poly(g,mix(c,'#ffffff',.25),[[w*.08,h*.5],[w*.3,h*.1],[w*.55,0],[w*.36,h*.4]]);if(v)for(let y=h*.3;y<h;y++)R(g,v,w*.44+Math.sin(y*.5)*3,y,2,1)};
const sojenica=(g,w,h)=>{for(const x of[7,w/2,w-10])R(g,'#5a4030',x,h-20,3,20);g.save();kuca('#8d7348',{c:'#8f9a55'})(g,w,h-15);g.restore();R(g,'#a98a58',1,h-17,w-2,3);for(let y=h-13;y<h;y+=4)R(g,'#a98a58',w*.42,y,11,1)};
/* vrsta: [širina, visina, izdržljivost, crtež, eksplozivno] */
const GRAD={
 koliba:[58,46,30,kuca('#c08a4e',{c:'#d8b45a'})],toranjD:[30,66,22,toranj('#8f6238','#c79a4c')],palma:[40,58,14,palma('#3f8f45')],sanduci:[45,26,16,sanduk(['#b98446','#a06e38'])],bacve:[33,19,5,bacve,1],
 skladiste:[72,48,38,kuca('#b5523f',{c:'#5c6b78'},'opeka')],kont:[78,28,30,sanduk(['#c8492f','#2f7f8f','#d9a02f','#4c6b9c'],1)],kont2:[52,42,30,sanduk(['#2f7f8f','#d9a02f','#c8492f'],1)],dizalica:[56,72,24,dizalica],
 brvnara:[60,46,34,kuca('#8c5a3c',{c:'#6d3f33',sn:'#f4f8ff'})],jela:[34,56,14,jela('#2f6a5a','#f4f8ff')],toranjP:[30,64,22,toranj('#7d5a48','#e8f0fa')],
 kucaS:[60,48,34,kuca('#e6b878',{c:'#d79a55',ravan:1})],cist:[50,32,12,cisterna,1],ruina:[56,42,26,rusevina('#e2b577')],palmaS:[40,58,14,palma('#6f9440')],
 bunker:[70,34,46,bunker('#8d7f9b')],antena:[30,70,20,antena],neboder:[42,72,44,neboder('#a97b74')],neboder2:[54,58,40,neboder('#7787a4')],hangar:[84,40,42,hangar],radar:[44,48,22,radar],dimnjak:[30,74,30,dimnjak],silos:[46,56,30,silos],sator:[46,30,16,sator],stijena:[52,34,30,stijena('#6d5055','#ff8a2a')],stijena2:[44,28,26,stijena('#7d8a6a')],sojenica:[58,58,30,sojenica],kula:[36,62,34,kuca('#7d6e90',{c:'#5a4c70',ravan:1},'opeka')]};

/* ---------- vojnici i vozila ---------- */
const UNI={puska:['#6b7386','#3e4458','#c7d0dc'],jurisnik:['#b5443c','#6d2230','#ffb08a'],bombas:['#c98a2c','#7c4a1c','#ffe08a'],raketas:['#4f8a7a','#25504e','#a9e0c4'],stit:['#5b5f9c','#2f3263','#b9bdf0'],snajper:['#7a6a4a','#473a28','#cbb98a']};
function vojnik(g,t,x,y,s,poza,fr,dir,bl){
 const[c,d,l]=bl?['#ffffff','#ffffff','#ffffff']:UNI[t],sk=bl?'#ffffff':'#eebd92',dk=bl?'#ffffff':'#241a2a';
 const q=(co,a,b,w,h)=>{const X0=Math.round(x+(dir<0?-a-w:a)*s),X1=Math.round(x+(dir<0?-a:a+w)*s),Y0=Math.round(y-b*s),Y1=Math.round(y-(b-h)*s);g.fillStyle=co;g.fillRect(X0,Y0,Math.max(1,X1-X0),Math.max(1,Y1-Y0))};
 if(poza=='mrtav'){q(dk,-8,3,17,3);q(c,-6,4,9,3);q(sk,3,5,3,3);q(d,5,6,4,5);return}
 g.globalAlpha=.28;q('#120a1c',-6,1,12,2);g.globalAlpha=1;
 const trk=poza=='trk',k=trk?Math.floor(fr)%4:0,kl=poza=='cilja'&&t!='bombas'?3:0;
 if(kl){q(d,-4,5,4,5);q(d,0,5,5,2);q(d,3,5,2,5);q(dk,-6,2,4,2);q(dk,3,1,4,1)}
 else{const o=[[-4,2],[-2,0],[1,-3],[-1,-1]][k];q(d,o[0],7,3,trk&&k==2?5:7);q(d,o[1]+1,7,3,trk&&k==0?5:7);q(dk,o[0],1,4,1);q(dk,o[1]+1,1,4,1)}
 const b=13-kl+(trk&&k%2?1:0);
 q(c,-4,b,8,7);q(d,-4,b,2,7);q(l,2,b,1,5);q(dk,-4,b-5,8,1);
 q(sk,-2,b+4,5,4);q(d,-4,b+7,8,4);q(c,-3,b+8,6,2);q(l,0,b+8,3,1);q(dk,1,b+3,1,1);
 if(t=='bombas'){if(poza=='cilja'){q(sk,-6,b+7,3,7);q('#2c3a26',-7,b+10,4,4)}else q(sk,3,b-1,3,3)}
 else if(t=='raketas'){q('#38424a',-7,b+3,15,4);q('#e2563a',8,b+3,2,4)}
 else{q(sk,2,b-2,4,2);q(dk,0,b-1,t=='snajper'?15:11,2);if(t=='snajper')q('#7fe0ff',3,b+1,4,2);if(t=='jurisnik')q('#ffd95c',4,b-1,3,1)}
}
function stit(g,x,y,s,dir,otv,bl){const a=otv?-13:-6,q=(co,a,b,w,h)=>R(g,co,x+(dir<0?-a-w:a)*s,y-b*s,w*s,h*s);q('#241a2a',a-1,18,13,17);q(bl?'#ffffff':'#8d95a8',a,17,11,15);q(bl?'#ffffff':'#d5dae4',a,17,2,15);q('#26304a',a+3,15,6,3);q('#ffc145',a+3,8,6,2)}
function motor(g,x,y,s,dir,t,bl){const q=(co,a,b,w,h)=>R(g,bl?'#ffffff':co,x+(dir<0?-a-w:a)*s,y-b*s,w*s,h*s);g.globalAlpha=.28;q('#120a1c',-13,1,26,2);g.globalAlpha=1;for(const a of[-9,9]){disc(g,'#241a2a',x+a*s,y-4*s,4*s);disc(g,'#a9a0a6',x+a*s,y-4*s,1.5*s);R(g,'#241a2a',x+a*s+Math.cos(t*20)*2,y-4*s+Math.sin(t*20)*2,1,1)}q('#c8372d',-9,10,17,4);q('#ff8a5c',-9,10,17,1);q('#241a2a',7,14,2,7);q('#6d2230',-6,18,7,9);q('#b5443c',-6,18,5,7);q('#eebd92',-3,22,4,3);q('#ffc145',-5,26,8,5);q('#241a2a',0,24,3,2);q('#eebd92',0,16,7,2);q('#241a2a',2,17,10,2);q('#bdb4b0',-14-(t*30%4),6,3,2)}
function avion(g,x,y,s,dir,t,bl){const c='#6f7d56',d='#434d35',l='#aebb8c',q=(co,a,b,w,h)=>R(g,bl?'#ffffff':co,x+(dir<0?-a-w:a)*s,y-b*s,w*s,h*s);q(c,-26,6,46,9);q(l,-26,6,46,2);q(d,-26,-1,46,2);q(c,20,4,5,6);q(c,-31,15,8,13);q('#d8432f',-31,15,8,3);q(d,-34,3,12,2);q('#bfe3e8',9,9,8,4);q(d,-10,2,24,4);q(l,-10,2,24,1);q('#241a2a',-2,-3,8,3);q('#ffd95c',-12,4,4,3);const w=Math.abs(Math.sin(t*40))*8+2;R(g,'#e6eef0',x+dir*26*s-1,y-1-w,2,w*2)}
function padobran(g,x,y,s,t){const w=15*s,h=11*s,yy=y-34*s;for(let j=0;j<h;j++){const e=Math.sqrt(1-((h-j)/h)**2)*w;for(let i=-Math.round(e);i<=e;i++)R(g,Math.floor((i+w)/(w*.4))%2?'#ffeccb':'#d8432f',x+i,yy+j,1,1)}for(let i=0;i<9;i++){R(g,'#ffeccb',x-w*.9*(1-i/9)-1,yy+h+i*s,1,1);R(g,'#ffeccb',x+w*.9*(1-i/9),yy+h+i*s,1,1)}}
function dron(g,x,y,r,t){disc(g,'#241a2a',x,y,r+1);disc(g,'#5b5f9c',x,y-r*.2,r*.8);disc(g,(t*10|0)%2?'#ff4a3a':'#ffd95c',x,y,r*.35);for(const a of[-1,1]){R(g,'#241a2a',x+a*r*1.2-1,y-r,3,r);const w=r*(.4+Math.abs(Math.cos(t*30+a))*.6);R(g,'#e6eef0',x+a*r*1.3-w,y-r-1,w*2,1)}}
function dzip(g,x,y,s,dir,t,bl){const c=bl?'#ffffff':'#7d8a4a',d=bl?'#ffffff':'#4c5630',l=bl?'#ffffff':'#b3bd72',q=(co,a,b,w,h)=>R(g,co,x+(dir<0?-a-w:a)*s,y-b*s,w*s,h*s);
 g.globalAlpha=.28;q('#120a1c',-18,1,37,2);g.globalAlpha=1;q(d,-17,12,34,8);q(c,-17,13,34,6);q(l,-17,14,34,1);q(d,-15,20,2,7);q('#bfe3e8',2,20,2,7);q('#eebd92',-6,20,4,4);q('#3e4458',-7,23,6,4);q('#6b7386',-8,17,7,4);q('#241a2a',-5,17,15,2);q('#ffe08a',15,11,2,3);
 for(const a of[-11,11]){disc(g,'#241a2a',x+a*s,y-4*s,4*s);disc(g,'#9a8f94',x+a*s,y-4*s,1.6*s);R(g,'#241a2a',x+a*s+Math.cos(t*14)*2,y-4*s+Math.sin(t*14)*2,1,1)}}
function tenk(g,x,y,s,dir,t,bl,kick=0){const c=bl?'#ffffff':'#8a7f52',d=bl?'#ffffff':'#4e4634',l=bl?'#ffffff':'#c9bd84',q=(co,a,b,w,h)=>R(g,co,x+(dir<0?-a-w:a)*s,y-b*s,w*s,h*s);
 g.globalAlpha=.3;q('#120a1c',-24,1,48,3);g.globalAlpha=1;q('#2a2028',-22,9,44,9);for(let i=0;i<6;i++)disc(g,'#6b5f55',x+(-17+i*7)*s,y-4*s,2*s);for(let i=0;i<11;i++)q('#8d8078',-22+(i*4+t*9%4),9,2,1);
 q(c,-24,16,48,8);q(l,-24,16,48,1);q(d,-24,10,48,2);q(c,-11,25,22,9);q(l,-11,25,22,1);q(d,-11,18,22,2);q(d,-4,28,8,3);
 disc(g,d,x,y-20*s,4*s);disc(g,l,x,y-20*s+kick,3*s);disc(g,'#120a1c',x,y-20*s+kick,1.8*s);q('#e2563a',-19,14,4,3)}
function heli(g,x,y,s,dir,t,bl){const c=bl?'#ffffff':'#4d6b78',d=bl?'#ffffff':'#2c404e',l=bl?'#ffffff':'#8fb4bb',q=(co,a,b,w,h)=>R(g,co,x+(dir<0?-a-w:a)*s,y-b*s,w*s,h*s);
 q(c,-27,7,18,4);q(d,-27,4,18,1);q(c,-29,13,4,9);q('#e2563a',-29,13,4,3);disc(g,c,x+0*s,y-4*s,9*s);q(l,-6,12,11,2);q(d,-7,1,15,4);q('#bfe3e8',dir?3:3,10,6,7);q('#ffffff',4,9,2,2);q('#241a2a',-1,16,2,4);q('#241a2a',-9,-6,18,1);q('#241a2a',-6,-4,1,2);q('#241a2a',5,-4,1,2);q('#ffd95c',-1,-1,4,2);
 const w=Math.abs(Math.cos(t*22))*25*s+4;R(g,'#e6eef0',x-w,y-17*s,w*2,1);R(g,'#7f929a',x-w*.6,y-17*s+1,w*1.2,1);R(g,'#e6eef0',x-dir*27*s-1,y-10*s-Math.sin(t*30)*5,2,6)}

/* ---------- junak s leđa ---------- */
function junak(g,x,y,o){
 x=Math.round(x);y=Math.round(y);const s=o.s||1,q=(c,a,b,w,h)=>R(g,c,x+a*s,y-b*s,w*s,h*s);
 if(o.blink)return;g.globalAlpha=.32;q('#120a1c',-10,2,20,3);g.globalAlpha=1;
 if(o.rol){const a=o.rol*Math.PI*2*o.dir;disc(g,'#23436e',x,y-9,9);disc(g,'#3f77b5',x-1,y-10,7);const p=(c,k,r,z)=>disc(g,c,x+Math.cos(a+k)*r,y-9+Math.sin(a+k)*r,z);p('#d8432f',0,6,3);p('#eebd92',.6,7,1.6);p('#5b3b28',3.1,6,3);p('#241a2a',2.2,7,2);return}
 const k=o.trk?Math.floor(o.fr)%4:-1,L=[[0,0],[-3,3],[0,0],[3,-3]][k]||[0,0],up=[2,0,0,0][k]||0,up2=k==2?2:0,b=k%2==1?1:0;
 q('#33415e',-6+L[0]*.6,11,5,9-up);q('#33415e',1+L[1]*.6,11,5,9-up2);q('#4b5e85',-6+L[0]*.6,11,1,9-up);q('#2a1a20',-7+L[0]*.6,3+up,6,3);q('#2a1a20',1+L[1]*.6,3+up2,6,3);
 const n=o.nagib||0;
 q('#23436e',-7,22+b,14,12);q('#3f77b5',-7,22+b,11,11);q('#6ea8dc',-7,22+b,2,10);q('#2a1a20',-7,12+b,14,2);q('#ffd95c',-1,12+b,3,2);
 q('#5b3b28',-4,21+b,9,8);q('#8a5f3b',-4,21+b,7,6);q('#c99a62',-4,21+b,7,1);q('#5b3b28',-4,17+b,9,1);
 if(o.slavi){const w=Math.floor(o.fr)%2;q('#eebd92',w?-11:-9,w?31:27,3,9);q('#3f77b5',-10,23+b,4,4);q('#eebd92',w?8:7,w?27:31,3,9);q('#3f77b5',6,23+b,4,4);q('#241a2a',w?7:5,w?30:35,12,2)}
 else{q('#3f77b5',-10,21+b,4,6);q('#eebd92',-9,16+b,4,3);q('#3f77b5',6,21+b,4,5);q('#eebd92',6,18+b,4,4);
  for(let i=0;i<13;i++){const gx=4+n*i*.62;q(i>9?'#8f97a5':'#241a2a',gx,21+b+i,i<6?4:2,2)}if(o.puca)for(const[z,c]of[[5,'#ff8a3c'],[3,'#ffe27a'],[1.5,'#ffffff']])disc(g,c,x+(5+n*8.6)*s,y-(37+b)*s,z*s)}
 q('#eebd92',-3,25+b,6,3);q('#4a2a1e',-5,33+b,10,9);q('#6d402b',-5,33+b,7,6);q('#d8432f',-6,31+b,12,3);q('#ff7a55',-6,31+b,8,1);q('#d8432f',5,29+b,3+(k&1),2);q('#a82a28',6,27+b,2,3)}

/* ---------- veliki strojevi ---------- */
const BOSS=[
{ime:'Bumbar',f:.3,zrak:1,rub:50,brz:34,dij:[['raketa',-40,16,16,12,34],['raketa',40,16,16,12,34],['mg',0,4,14,10,40]],
 crtaj(g,x,y,t,bl){const c='#d9a02f',d='#8a5a1f',k='#2a1a26';R(g,d,x-5,y-62,10,16);R(g,k,x-1,y-68,3,10);R(g,d,x-52,y-20,104,5);R(g,c,x-52,y-22,104,3);disc(g,d,x,y-26,27);disc(g,c,x-1,y-28,25);
  for(const i of[-14,4])poly(g,k,[[x+i,y-52],[x+i+7,y-52],[x+i+7,y-4],[x+i,y-4]]);disc(g,'#264a5e',x,y-27,13);disc(g,'#6fb4c4',x-2,y-30,10);R(g,'#e6f6f2',x-8,y-36,6,4);R(g,k,x-1,y-40,2,26);
  R(g,k,x-20,y+2,40,2);R(g,k,x-14,y-3,2,5);R(g,k,x+12,y-3,2,5);const w=Math.abs(Math.cos(t*20))*78+8;R(g,'#fff6dd',x-w,y-69,w*2,2);R(g,'#8f8076',x-w*.7,y-67,w*1.4,1)}},
{ime:'Željezni kit',f:.17,rub:62,brz:16,dij:[['top',-50,14,18,13,40],['mg',-24,24,13,11,30],['raketa',24,24,15,11,34],['top',52,14,18,13,40],['jezgra',0,38,20,14,44]],
 crtaj(g,x,y,t){const c='#6d8496',d='#3d5061',l='#b9ccd4';poly(g,d,[[x-88,y-13],[x+90,y-13],[x+76,y+5],[x-74,y+5]]);poly(g,c,[[x-88,y-13],[x+90,y-13],[x+84,y-4],[x-82,y-4]]);R(g,l,x-88,y-14,178,2);R(g,'#b23a34',x-75,y+1,152,4);R(g,c,x-36,y-27,72,14);R(g,d,x+16,y-27,20,14);R(g,l,x-36,y-28,72,1);R(g,c,x-14,y-50,28,24);R(g,d,x+6,y-50,8,24);R(g,l,x-16,y-51,32,2);
  R(g,d,x-2,y-68,3,18);R(g,'#e2563a',x+1,y-68,9+Math.sin(t*6)*2,5);R(g,d,x+22,y-42,9,15);R(g,'#e2563a',x+22,y-42,9,3);for(let i=-66;i<70;i+=12)R(g,'#1d2c3a',x+i,y-9,3,3);for(let i=-80;i<84;i+=9)R(g,'#e6f6f2',x+i+Math.sin(t*3+i)*3,y+5,6,1)}},
{ime:'Ledeni vlak',f:.44,rub:70,brz:26,dij:[['mg',-66,24,14,11,34],['top',-32,28,20,14,44],['raketa',6,28,18,13,40],['mg',36,28,14,11,34],['jezgra',69,24,20,17,56]],
 crtaj(g,x,y,t){const k='#2a2440';R(g,'#6d5f70',x-140,y,280,2);R(g,'#c3cee0',x-140,y-1,280,1);for(const[a,w,c]of[[-86,38,'#8c4a5e'],[-44,64,'#5f6fa6'],[24,24,'#8c4a5e'],[52,40,'#3f4f86']]){const d=mix(c,k,.45),l=mix(c,'#ffffff',.4);R(g,c,x+a,y-22,w,18);R(g,d,x+a,y-9,w,5);R(g,l,x+a,y-23,w,2);R(g,'#f4f8ff',x+a+2,y-24,w-6,2);for(let i=4;i<w-3;i+=7)R(g,l,x+a+i,y-13,1,1);for(let i=6;i<w-2;i+=11){disc(g,k,x+a+i,y-3,4);disc(g,'#a9b2cc',x+a+i,y-3,1);R(g,'#a9b2cc',x+a+i+Math.cos(t*8)*2,y-3+Math.sin(t*8)*2,1,1)}}
  R(g,k,x+60,y-40,8,18);R(g,'#a9b2cc',x+58,y-42,12,3);poly(g,'#d9a02f',[[x+92,y-14],[x+102,y],[x+92,y]]);for(let i=0;i<4;i++)disc(g,i%2?'#ffffff':'#d3dff0',x+62-i*9-(t*14%9),y-47-i*5,3+i)}},
{ime:'Pješčani gušter',f:.5,rub:58,brz:22,dij:[['mg',-42,22,14,11,40],['mg',42,22,14,11,40],['raketa',-22,46,16,12,44],['raketa',22,46,16,12,44],['top',0,34,22,17,70]],
 crtaj(g,x,y,t){const c='#c07f3c',d='#6f3f28',l='#f0c078',k='#2a1a26';g.globalAlpha=.3;R(g,k,x-60,y,120,5);g.globalAlpha=1;for(const a of[-60,34]){R(g,k,x+a,y-20,26,24);for(let j=0;j<6;j++)R(g,'#8f7a6d',x+a+1,y-19+(j*4+t*7%4),24,1);R(g,d,x+a,y-23,26,4)}
  poly(g,c,[[x-50,y-6],[x-38,y-32],[x+38,y-32],[x+50,y-6]]);R(g,d,x-48,y-8,96,6);R(g,l,x-38,y-33,76,2);for(let i=-34;i<34;i+=10)poly(g,'#f4e3b8',[[x+i,y-8],[x+i+8,y-8],[x+i+4,y]]);poly(g,c,[[x-32,y-32],[x-24,y-58],[x+24,y-58],[x+32,y-32]]);poly(g,d,[[x+14,y-32],[x+14,y-58],[x+24,y-58],[x+32,y-32]]);R(g,l,x-24,y-59,48,2);for(const a of[-15,9]){R(g,k,x+a-1,y-56,8,6);R(g,'#ffe27a',x+a+1,y-55,4,3)}R(g,k,x+28,y-76,1,20);R(g,'#e2563a',x+29,y-76,8,5)}},
{ime:'Močvarni kroko',f:.42,rub:92,brz:26,dij:[['mg',-58,22,14,11,40],['raketa',-28,30,17,12,46],['top',4,32,20,15,56],['mg',34,26,14,11,40],['jezgra',62,27,18,14,54]],
 crtaj(g,x,y,t){const c='#5f8f4a',d='#33563a',l='#a9cf74',k='#1c1226',o=Math.sin(t*2)*3+3;poly(g,d,[[x-120,y-10],[x-76,y-24],[x-76,y-2]]);poly(g,c,[[x-80,y-4],[x-72,y-26],[x-30,y-33],[x+24,y-33],[x+50,y-24],[x+50,y-4]]);R(g,'#d9cf8f',x-74,y-7,124,5);for(let i=-104;i<44;i+=11)poly(g,l,[[x+i,y-22-(i>-74?9:-4)],[x+i+5,y-31-(i>-74?9:-4)],[x+i+10,y-22-(i>-74?9:-4)]]);
  poly(g,c,[[x+46,y-30],[x+74,y-34-o],[x+108,y-20-o],[x+108,y-15-o],[x+46,y-14]]);poly(g,d,[[x+46,y-12],[x+106,y-7],[x+100,y],[x+46,y]]);for(let i=0;i<7;i++){poly(g,'#fff6dd',[[x+76+i*5,y-15-o*.6],[x+80+i*5,y-15-o*.6],[x+78+i*5,y-10-o*.6]]);poly(g,'#fff6dd',[[x+72+i*5,y-8],[x+76+i*5,y-8],[x+74+i*5,y-13]])}for(const a of[-60,-8,34]){R(g,d,x+a,y-8,13,10);R(g,l,x+a-2,y+1,17,2)}R(g,k,x-40,y-28,60,1)}},
{ime:'Crni konvoj',f:.5,rub:86,brz:30,dij:[['mg',-66,38,14,11,44],['raketa',-38,38,18,13,50],['raketa',-10,38,18,13,50],['top',20,38,20,15,60],['mg',62,34,14,11,44]],
 crtaj(g,x,y,t){const c='#4b4a63',d='#29283c',l='#8d8cae',k='#15101f';R(g,d,x-82,y-12,166,8);R(g,c,x-82,y-32,120,22);R(g,l,x-82,y-33,120,2);for(let i=-78;i<34;i+=12)R(g,d,x+i,y-29,1,17);R(g,'#ffc145',x-82,y-16,120,3);for(let i=-80;i<36;i+=10)R(g,k,x+i,y-16,5,3);poly(g,c,[[x+42,y-8],[x+42,y-40],[x+70,y-40],[x+82,y-22],[x+82,y-8]]);R(g,l,x+42,y-41,28,2);poly(g,'#7fb0c8',[[x+56,y-24],[x+56,y-31],[x+75,y-31],[x+79,y-24]]);poly(g,'#c3ccd4',[[x+82,y-20],[x+96,y+1],[x+82,y+1]]);R(g,'#ffe27a',x+79,y-17,4,4);R(g,k,x+44,y-56,4,16);for(let i=0;i<3;i++)disc(g,'#77748a',x+44-i*7,y-60-i*4,2+i);for(const a of[-70,-54,-22,-6,26,58,72]){disc(g,k,x+a,y-3,7);disc(g,'#9a98a8',x+a,y-3,3);R(g,k,x+a+Math.cos(t*9)*3,y-3+Math.sin(t*9)*3,1,1)}}},
{ime:'Cepelin',f:.12,zrak:1,rub:96,brz:22,dij:[['mg',-34,-6,14,11,46],['top',0,-10,20,14,64],['mg',34,-6,14,11,46],['raketa',-62,12,17,12,52],['raketa',62,12,17,12,52]],
 crtaj(g,x,y,t){const c='#c9ccd2',d='#7f8694',l='#ffffff';for(let j=-21;j<=21;j++){const e=Math.sqrt(1-(j/22)**2)*96;R(g,j<-13?l:j<6?c:j<14?'#a5abb8':d,x-e,y-22+j,e*2,1)}for(const a of[-60,-30,0,30,60])for(let j=-20;j<20;j++){R(g,d,x+a*Math.sqrt(1-(j/23)**2),y-22+j,1,1)}poly(g,'#c8372d',[[x-88,y-26],[x-112,y-44],[x-112,y-2],[x-88,y-16]]);poly(g,'#7c1d2a',[[x-88,y-20],[x-112,y-14],[x-112,y-2],[x-88,y-16]]);disc(g,'#c8372d',x+20,y-24,10);disc(g,'#ffeccb',x+20,y-24,7);disc(g,'#c8372d',x+20,y-24,3);R(g,'#4b3a44',x-44,y-2,88,10);R(g,'#8a6a4c',x-44,y-2,88,2);for(let i=-40;i<40;i+=9)R(g,'#ffcf7a',x+i,y+1,5,3);for(const a of[-1,1]){R(g,'#4b3a44',x+a*70-5,y-2,10,5);const w=Math.abs(Math.sin(t*30))*9+2;R(g,'#e6eef0',x+a*79,y+1-w,2,w*2)}}},
{ime:'Čelični div',f:.46,rub:60,brz:20,dij:[['raketa',-48,44,20,15,58],['raketa',48,44,20,15,58],['mg',-17,78,13,10,46],['mg',17,78,13,10,46],['jezgra',0,48,24,18,90]],
 crtaj(g,x,y,t){const c='#c98a2c',d='#7c4a1c',l='#ffd48a',k='#2a1a26',m=Math.sin(t*3)*3;for(const a of[-1,1]){const z=a*m;R(g,k,x+a*18-7,y-26+Math.max(0,z),14,20);R(g,'#8d8078',x+a*18-5,y-24+Math.max(0,z),4,16);R(g,c,x+a*20-12,y-9+Math.min(0,z),24,10);R(g,l,x+a*20-12,y-9+Math.min(0,z),24,2);R(g,k,x+a*46-5,y-60,10,14);R(g,c,x+a*47-13,y-70,26,14);R(g,l,x+a*47-13,y-70,26,2);R(g,d,x+a*47-13,y-58,26,2)}poly(g,c,[[x-34,y-70],[x+34,y-70],[x+26,y-24],[x-26,y-24]]);poly(g,d,[[x+14,y-70],[x+34,y-70],[x+26,y-24],[x+14,y-24]]);R(g,l,x-34,y-71,68,2);for(let i=-24;i<24;i+=8)R(g,i%16?k:'#ffc145',x+i,y-29,8,4);R(g,k,x-17,y-61,34,26);R(g,c,x-13,y-92,26,20);R(g,l,x-13,y-93,26,2);R(g,k,x-10,y-88,20,5);R(g,'#ff4a3a',x-8+(Math.sin(t*2)+1)*6,y-87,4,3);R(g,k,x-1,y-99,2,6);disc(g,'#ff4a3a',x,y-100,2)}},
{ime:'Krtica',f:.5,rub:82,brz:28,dij:[['mg',-58,34,14,11,50],['top',-30,38,21,15,66],['raketa',2,38,18,13,56],['mg',28,30,14,11,50],['jezgra',-8,17,22,14,80]],
 crtaj(g,x,y,t){const c='#a3483a',d='#5c2430',l='#e8927a',k='#1c1018';R(g,k,x-70,y-10,104,12);for(let i=0;i<8;i++)disc(g,'#8d7f82',x-63+i*13,y-4,4);for(let i=0;i<26;i++)R(g,'#b3a4a6',x-70+(i*4+t*8%4),y-11,2,1);poly(g,c,[[x-74,y-10],[x-66,y-36],[x+30,y-36],[x+42,y-24],[x+42,y-10]]);R(g,d,x-72,y-16,114,6);R(g,l,x-66,y-37,96,2);R(g,k,x-22,y-26,28,18);R(g,d,x+42,y-33,7,28);for(let i=0;i<50;i++){const h=17*(1-i/50),q=(i+t*26)%10<4;R(g,q?'#7f8794':'#d7dde2',x+49+i,y-19-h,1,h*2);R(g,'#5b6270',x+49+i,y-19+h*.35,1,h*.65)}for(let i=0;i<3;i++){R(g,k,x-66+i*9,y-48,5,12);disc(g,'#6d4a50',x-64+i*9-(t*8%5),y-52-(t*12+i*5)%14,3)}}},
{ime:'Srce tvrđave',f:.3,rub:92,brz:12,dij:[['top',-72,28,20,15,56],['raketa',-44,52,17,13,46],['mg',-28,16,15,12,46],['mg',28,16,15,12,46],['raketa',44,52,17,13,46],['top',72,28,20,15,56],['jezgra',0,40,26,24,90]],
 crtaj(g,x,y,t){const c='#7d6e90',d='#3f3354',l='#b5a8bf',k='#160d22';for(const a of[-92,56]){R(g,c,x+a,y-48,36,50);R(g,d,x+a+24,y-48,12,50);R(g,l,x+a,y-49,36,2);for(let i=0;i<4;i++)R(g,c,x+a+i*10,y-55,6,7)}
  R(g,c,x-56,y-70,112,72);R(g,d,x-56,y-6,112,8);R(g,l,x-56,y-71,112,2);for(let i=0;i<10;i++)R(g,c,x-56+i*12,y-78,7,8);for(let j=0;j<11;j++)for(let i=0;i<8;i++)R(g,mix(c,d,.45),x-54+i*14+(j%2)*6,y-66+j*6,9,1);
  poly(g,d,[[x-24,y+2],[x-24,y-56],[x-14,y-66],[x+14,y-66],[x+24,y-56],[x+24,y+2]]);poly(g,k,[[x-20,y+2],[x-20,y-54],[x-12,y-62],[x+12,y-62],[x+20,y-54],[x+20,y+2]]);for(const a of[-68,64]){R(g,'#5a4c70',x+a,y-88,2,34);R(g,'#d8432f',x+a+2,y-88,13,9);R(g,'#ffd95c',x+a+6,y-85+Math.sin(t*4),4,3)}}}];
function dio(g,p,x,y,t,zatv){
 if(p.hp<=0){disc(g,'#1c1226',x,y,p.w*.45);disc(g,'#3a2a38',x-1,y-1,p.w*.25);if((t*8|0)%3==0)R(g,'#ff8a3c',x-2+(t*13%4),y-2,2,2);return}
 const b=p.bl>0,k=p.kick>0?2:0,c=b?'#ffffff':p.hp<p.max*.35?'#c8372d':'#7f8794',d=b?'#ffffff':'#2a2230',l=b?'#ffffff':'#dfe5e8',w=p.w,h=p.h;
 if(p.k=='jezgra'){if(zatv){R(g,'#4a4258',x-w/2,y-h/2,w,h);R(g,'#8d8299',x-w/2,y-h/2,w,1);R(g,d,x-1,y-h/2,2,h);for(const a of[-1,1])R(g,'#d8a43a',x+a*w*.3-1,y-1,3,3);return}disc(g,b?'#ffffff':'#7c1d3a',x,y,w/2);disc(g,b?'#ffffff':'#e23d4a',x,y,w*.36+Math.sin(t*8));disc(g,b?'#ffffff':'#ffb35c',x,y,w*.2);disc(g,'#ffffff',x-1,y-1,1.5);return}
 R(g,d,x-w/2-1,y-h/2-1,w+2,h+2);R(g,c,x-w/2,y-h/2,w,h);R(g,l,x-w/2,y-h/2,w,1);R(g,mix('#7f8794','#1c1226',.4),x-w/2,y+h/2-2,w,2);
 if(p.k=='mg')for(const a of[-3,3]){disc(g,d,x+a,y+k,2);if(k)disc(g,'#ffe27a',x+a,y+3,2)}
 else if(p.k=='top'){disc(g,d,x,y+k,h*.36);disc(g,l,x,y+k,h*.27);disc(g,'#120a1c',x,y+k,h*.18)}
 else for(let i=0;i<3;i++){R(g,d,x-w/2+2+i*(w-4)/3,y-h/2+3,(w-4)/3-1,h-6);R(g,'#e2563a',x-w/2+3+i*(w-4)/3,y-h/2+4,2,h-8)}}

/* ---------- predmeti ---------- */
function predmet(g,k,x,y){x=Math.round(x);y=Math.round(y);
 R(g,'#241a2a',x-8,y-15,16,15);R(g,'#ffeccb',x-7,y-14,14,13);R(g,'#c9a877',x-7,y-3,14,2);
 if(k=='bomba'){disc(g,'#3c5a34',x,y-6,3);R(g,'#8fa36a',x-2,y-8,2,2);R(g,'#241a2a',x-1,y-12,3,2);R(g,'#d8432f',x+2,y-12,2,1)}
 else if(k=='srce'){for(const[a,b,w]of[[-4,11,3],[1,11,3],[-5,10,10],[-5,9,10],[-4,8,8],[-3,7,6],[-2,6,4],[-1,5,2]])R(g,'#d8432f',x+a,y-b-1,w,1);R(g,'#ffb0a0',x-3,y-11,2,1)}
 else if(k=='bacac'){R(g,'#4f8a7a',x-6,y-9,10,4);poly(g,'#d8432f',[[x+3,y-11],[x+7,y-7],[x+3,y-3]]);R(g,'#25504e',x-3,y-5,3,3)}
 else if(k=='strojnica'){R(g,'#241a2a',x-6,y-10,12,3);R(g,'#8a5f3b',x-6,y-7,3,3);R(g,'#d9a02f',x-1,y-7,3,4)}
 else if(k=='sacmarica'){for(const[a,c]of[[-5,'#d8432f'],[-1,'#d8432f'],[3,'#d8432f']]){R(g,c,x+a,y-12,3,6);R(g,'#d9a02f',x+a,y-6,3,2)}}
 else{poly(g,'#d9901f',[[x,y-13],[x+2,y-9],[x+6,y-9],[x+3,y-6],[x+4,y-2],[x,y-4],[x-4,y-2],[x-3,y-6],[x-6,y-9],[x-2,y-9]])}}
