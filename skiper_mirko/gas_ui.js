'use strict';
/* Puni gas: crtanje, upravljanje, izbornik i petlja */
ucitaj('mirko-gas',{naj:[],kaos:[],dan:{},vid:0});
NAD.korito[1]='22 više izdržljivosti.';NAD.motor[1]='Gas se sporije pregrijava.';NAD.kormilo[1]='Brod brže skreće.';NAD.radar[1]='Vidiš dalje kroz maglu.';NAD.kuka[1]='Privlači novac, a mreža hvata više.';
const cv=$('cv'),cx=cv.getContext('2d',{alpha:false}),KAOS={n:'Mirkov kaos',k:0,bes:1,te:'jaja',o:{hrid:6,greben:2,trupac:3,kont:3,mina:3,vrtlog:2,koca:2,carina:1},r:235,w:12,wt:'cb',bura:.5,uz:.25};
let G=null,ri=0,t=0,lt=0,ak=0,VW=360,VH=700,mjr=1,fx=[],tres=0,gotovo=0,ras='miran',rasT=0,kazT=0,natp=null,trag=[],munja=0;
const px_=()=>Math.min(2.5,devicePixelRatio||1);
function velicina(){const w=innerWidth,h=$('play').clientHeight||innerHeight;VW=Math.max(360,w/h*640);mjr=w/VW;VH=h/mjr;const q=Math.min(px_(),1900/w);cv.width=Math.round(w*q);cv.height=Math.round(h*q);kvaliteta(cv.width/VW)}
addEventListener('resize',()=>{if(G)velicina()});

/* ---------- prizor ---------- */
const NAZ=(k)=>KRAJEVI[k];let X=x=>x,Y=y=>y;
const has=(a,b)=>{const q=Math.sin(a*91.7+b*47.3)*43758.5;return q-Math.floor(q)};
function obala(c,g,K,q){const y0=g.p.y-VH*.36/KT-40,y1=g.p.y+VH*.8/KT+60,P=[];for(let y=Math.floor(y0/24)*24;y<y1;y+=24){const k=kanal(g,y);P.push([k.c+q*(k.h+4+6*Math.sin(y*.071+q)+4*Math.sin(y*.19)),y])}
 const rub=q*(VW/2+60),sloj=(d,z,b,ob)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(X(x+q*d),Y(y)-z):c.moveTo(X(x+q*d),Y(y)-z));c.lineTo(X(rub),Y(P[P.length-1][1])-z);c.lineTo(X(rub),Y(P[0][1])-z);c.closePath();if(ob){c.strokeStyle=ob[0];c.lineWidth=ob[1];c.stroke()}if(b){c.fillStyle=b;c.fill()}};
 c.lineJoin='round';c.globalAlpha=.35;sloj(-9-3*Math.sin(t*1.8+q),0,K.pje);c.globalAlpha=1;sloj(-3,0,K.pje);sloj(0,0,mijes(K.sje,INK,.45),[INK,3]);for(let i=1;i<6;i++)sloj(i*1.700,i*4,mijes(K.sje,K.kam,i/6));sloj(10,24,K.kam);sloj(22,25,K.zel);
 for(let j=Math.ceil(y1/64);j>y0/64-1;j--){const y=j*64,e=kanal(g,y);for(let i=0;i<Math.ceil((VW/2-120)/50);i++){const a=has(j+q*500,i);if(a<.2)continue;const x=e.c+q*(e.h+42+i*50+has(i,j)*18),yy=y+has(j,i+9)*38;if(Math.abs(x)>VW/2+30)continue;const X0=X(x),Y0=Y(yy)-25;if(a>.9)lijepi(c,'ku'+(j&1),KUCA,X0,Y0,17,20,1,(j&1)*.5);else if(a>.893&&i)lijepi(c,'svj',SVJ,X0,Y0,14,56);else lijepi(c,'bor'+K.n,()=>BOR(K.zel),X0,Y0,11,22,.8+a*.5)}}}
const KB=['#e0563c','#3f86c9','#e9a52c','#4c9a68'],MB=['#ffc928','#58b8e8','#8fd16a'];
function stvar(c,o,g,K){const x=X(o.x),y=Y(o.y),l=Math.sin(t*2+(o.f||o.y));switch(o.t){
 case'hrid':pjena(c,x,y,o.r,K,o.f);hrid(c,x,y,o.sj%12,o.r,K);break;
 case'mina':pjena(c,x,y,11,K,o.f);lijepi(c,'mina',MINA,x,y+l*1.500,15,20,1.05);break;
 case'kont':pjena(c,x,y,21,K,o.f);{const b=Math.round(o.rot*10)/10;lijepi(c,'kon'+o.b+b,()=>KONT(KB[o.b]),x,y+l,27,17,1,b)}break;
 case'trupac':{const b=Math.round(o.rot*10)/10;lijepi(c,'tr'+b,TRUPAC,x,y+l*1.400,24,7,1,b)}break;
 case'bova':lijepi(c,'bo',()=>BOVA('#e8452f'),x,y+l*1.500,8,22);break;
 case'koca':pjena(c,x,y,24,K);slozi(c,KOCA,x,y+l,o.rot,1,l*.05);if(K.noc){c.fillStyle='#ffe58a';c.beginPath();c.arc(x,y-34,3.500,0,TAU);c.fill()}break;
 case'carina':{const a=carK(g,o);c.save();c.translate(x,y-14);c.scale(1,KT);c.fillStyle=o.vidi?'#ff6a42a0':'#fff3b070';c.beginPath();c.moveTo(0,0);c.arc(0,0,175,a-.27-Math.PI/2,a+.27-Math.PI/2);c.closePath();c.fill();c.restore();slozi(c,CARINA,x,y+l,o.rot,1,l*.04)}break;
 case'eur':c.save();c.translate(x,y-7+l*2);c.lineWidth=3;c.strokeStyle=INK;c.fillStyle='#ffc928';c.beginPath();c.ellipse(0,0,8.500*Math.max(.25,Math.abs(Math.cos(t*2.500+o.y))),9,0,0,TAU);c.stroke();c.fill();c.fillStyle='#fff3b8';c.beginPath();c.ellipse(-1,-1,3*Math.abs(Math.cos(t*2.500+o.y)),5,0,0,TAU);c.fill();c.restore();break;
 case'spr':pjena(c,x,y,10,K);lijepi(c,'san',SANDUK,x,y+l*2,12,12,1.15);znak(c,o.s,x,y-32+l*3,.95)}}
function prizor(c,g,o={}){const K=NAZ(g.k),p=g.p,BY=VH*(VH>VW?.7:.74),noc=K.noc;X=x=>VW/2+x;Y=y=>BY-(y-p.y)*KT;c.setTransform(c.canvas.width/VW,0,0,c.canvas.height/VH,0,0);
 if(tres&&!calm)c.translate((Math.random()-.5)*tres*9,(Math.random()-.5)*tres*9);
 c.fillStyle=munja>.1?mijes(K.more,'#ffffff',.35):K.more;c.fillRect(-9,-9,VW+18,VH+18);c.fillStyle=K.dub;c.globalAlpha=.4;const od=(p.y*KT)%130;for(let i=-1;i<VH/130+1;i++){c.beginPath();for(let x=0;x<=VW+20;x+=20)c.lineTo(x,i*130+od+Math.sin(x*.02+i+t*.8)*14);for(let x=VW+20;x>=0;x-=20)c.lineTo(x,i*130+od+46+Math.sin(x*.023+i*2+t*.7)*12);c.fill()}c.globalAlpha=1;
 povrsina(c,VW,VH,0,-p.y*KT,t,K);
 for(const s of g.O)if(s.t=='greben'){const x=X(s.x),y=Y(s.y);c.save();c.translate(x,y);c.scale(1,KT);c.fillStyle=mijes(K.dub,INK,.42);c.beginPath();for(let i=0;i<11;i++){const a=i*TAU/11,l=s.r*(.95+.25*has(i,s.sj));c.lineTo(Math.cos(a)*l,Math.sin(a)*l)}c.fill();c.fillStyle=mijes(K.dub,K.sje,.55);c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,l=s.r*(.5+.2*has(i+3,s.sj));c.lineTo(Math.cos(a)*l-2,Math.sin(a)*l-3)}c.fill();c.restore();c.strokeStyle=K.pje;c.lineWidth=2.500;c.lineCap='round';for(let i=0;i<3;i++){const f=Math.sin(t*2.200+i*2+s.y);c.globalAlpha=.55+.45*f;c.beginPath();c.moveTo(x-12+i*7,y-8+i*8);c.quadraticCurveTo(x-4+i*7,y-13+i*8,x+4+i*7,y-8+i*8);c.stroke()}c.globalAlpha=1}else if(s.t=='vrtlog')vir(c,X(s.x),Y(s.y),46,K,s.b%2?1:-1);
 // brazda
 c.lineCap='round';for(const[T,b]of[[trag,1],...g.mala.filter(m=>m.ziv&&m.y>0).map(m=>[m.trag||(m.trag=[]),.7])]){for(let i=1;i<T.length;i++){const[a,d,e]=T[i],k=(t-e)/1.300;if(k>1)continue;c.globalAlpha=(1-k)*.5;c.fillStyle=K.pje;for(const q of[-1,1]){c.beginPath();c.arc(X(a+q*(5+k*17)*b),Y(d),(3.800-k*2.500)*b,0,TAU);c.fill()}}}c.globalAlpha=1;
 obala(c,g,K,-1);obala(c,g,K,1);
 // bove na trećinama puta i luka
 const R=[];if(!g.bes)for(const q of[.25,.5,.75]){const y=g.duz*q;if(Math.abs(y-p.y)<900){const k=kanal(g,y);for(const s of[-1,1])R.push([y,()=>{lijepi(c,'bv'+s,()=>BOVA(s<0?'#e8452f':'#3fae5a'),X(k.c+s*(k.h-16)),Y(y)+Math.sin(t*2+s)*1.500,8,22,1.700)}]);R.push([y+1,()=>{c.globalAlpha=.7;crtica(c,[[X(k.c-k.h+34),Y(y)],[X(k.c+k.h-34),Y(y)]],K,.55);c.globalAlpha=1}])}}
 if(!g.bes&&g.duz-p.y<1000)R.push([g.duz+150,()=>luka(c,X(0),Y(g.duz+150))]);
 for(const s of g.O)if(s.t!='greben'&&s.t!='vrtlog')R.push([s.y,()=>stvar(c,s,g,K)]);
 // kud će brod
 if(!g.over&&!o.bez){let x=p.x,v=p.vx;const vm=195+(g.N.kormilo||0)*24,rv=TERETI[g.te].tez?5:7.500;c.fillStyle='#fff8ea';for(let i=1;i<=30;i++){v+=(cl((p.cx-x)*5.200,-vm,vm)-v)*rv/30;x+=v/30;if(i%4==0){c.globalAlpha=.85*(1-i/36);c.beginPath();c.ellipse(X(x),Y(p.y+30+i*p.v/30),4.200-i*.07,(4.200-i*.07)*KT,0,0,TAU);c.fill()}}c.globalAlpha=1}
 for(const w of g.V){if(w.c=='c'){const zr=cl(w.t/w.T,0,1),k=kanal(g,w.y),P=[];for(let x=-k.h;x<=k.h;x+=k.h/9)P.push([X(k.c+x),Y(w.y+Math.sin(x*.02)*10)]);const yy=Math.max(Y(w.y),64);if(zr<.55||Y(w.y)<40)R.push([w.y+2,()=>{crtica(c,P.map(([x,y])=>[x,y-Y(w.y)+yy]),K,.5+.5*Math.sin(t*16));for(const x of[-60,0,60])strelica(c,X(k.c+x),yy+22,Math.PI/2,.8,'#ffffff')}]);R.push([w.y,()=>brijeg(c,P,.25+zr*.85,K,[0,1])])}
  else{const P=[];if(w.t<w.T-.75){for(let y=p.y-140;y<p.y+420;y+=50){const k=kanal(g,y);P.push([X(k.c-w.s*(k.h-10)),Y(y)])}R.push([1e9,()=>{crtica(c,P,K,.5+.5*Math.sin(t*16));for(const y of[-20,100,220])strelica(c,X(kanal(g,p.y+y).c-w.s*(kanal(g,p.y+y).h-36)),Y(p.y+y),w.s>0?0:Math.PI,1,'#ffffff')}])}else{for(let y=p.y-200;y<p.y+460;y+=30)P.push([X(w.x+Math.sin(y*.02)*7),Y(y)]);R.push([p.y+1,()=>brijeg(c,P,1,K,[w.s,0])])}}}
 g.mala.forEach((m,i)=>{if(m.ziv)R.push([m.y,()=>slozi(c,brodM(MB[i],'riba',0,1),X(m.x),Y(m.y)+Math.sin(t*3+i)*1.300,cl(m.vx/p.v*.7,-.7,.7),.8,0)])});
 R.push([p.y,()=>{const kon=p.kon>0?Math.sin(p.kon/.75*Math.PI):0,x=X(p.x),y=Y(p.y),a=kut_(p);if(noc||g.magla){const q=c.createRadialGradient(x,y,20,x,y,240);q.addColorStop(0,'#ffeeb070');q.addColorStop(1,'#ffeeb000');c.save();c.fillStyle=q;c.beginPath();c.moveTo(x,y);c.arc(x,y,240,a-.42-Math.PI/2,a+.42-Math.PI/2);c.fill();c.restore()}
  if(kon){c.save();c.globalAlpha=.8*kon;c.translate(x,y);c.scale(1,KT);c.strokeStyle='#ffffff';c.lineWidth=4;c.beginPath();c.arc(0,0,34+(1-kon)*10,0,TAU);c.stroke();c.restore()}
  c.save();c.globalAlpha=.3;c.fillStyle=INK;c.translate(x,y+4);c.scale(1,KT);c.rotate(a);c.fill(trupO(13,30));c.restore();
  if(g.over=='potop'){const q=Math.min(1,gotovo);c.save();c.beginPath();c.rect(0,0,VW,y+14);c.clip();slozi(c,brodM(BOJA(),g.te,0),x,y+q*34,a+q*.8,1,.7*q);c.restore();return}
  if(!(p.inv>0&&Math.sin(t*40)>.3))slozi(c,brodM(BOJA(),g.te,g.mala.length?6:g.tn),x,y-kon*13+Math.sin(t*3.200)*1.300,a,1.14,p.nag*.95);
  if(p.pre)for(let i=0;i<4;i++){const q=(t*1.200+i/4)%1;c.globalAlpha=(1-q)*.6;c.fillStyle='#4a4a55';c.beginPath();c.arc(x+Math.sin(i*3+t)*5,y-24-q*42,4+q*10,0,TAU);c.fill()}c.globalAlpha=1}]);
 R.sort((a,b)=>b[0]-a[0]);for(const[,f]of R)f();
 for(const f of fx){c.save();f.d(c,f.t/f.T,f.t);c.restore()}
 if(g.bura&&!calm){c.strokeStyle='#ffffff90';c.lineWidth=2.500;c.lineCap='round';c.beginPath();for(let i=0;i<22;i++){const x=((i*83+t*620)%(VW+160))-80,y=(i*137.3)%VH,X0=g.bura>0?x:VW-x;c.moveTo(X0,y);c.quadraticCurveTo(X0-g.bura*26,y+4,X0-g.bura*58,y)}c.stroke()}
 if(K.kisa||o.kisa){c.strokeStyle='#ffffff48';c.lineWidth=1.600;c.beginPath();for(let i=0;i<70;i++){const y=(i*97.300+t*900)%(VH+60)-30,x=(i*61.700-y*.25+VW*2)%(VW+40)-20;c.moveTo(x,y);c.lineTo(x-6,y+20)}c.stroke();if(munja>.12&&!calm){c.fillStyle='#ffffff30';c.fillRect(0,0,VW,VH)}}
 const mg=(g.bes?(K.magla?.7:0):g.magla)*(1-cl(g.mag/1.500,0,1));if(mg){const r=150+(g.N.radar||0)*50,x=X(p.x*.6),y=Y(p.y+60),q=c.createRadialGradient(x,y,r*.55,x,y,r*2.100),b=K.magla||'#c3dcb4';q.addColorStop(0,b+'00');q.addColorStop(.55,b+Math.round(150*mg).toString(16).padStart(2,'0'));q.addColorStop(1,b+Math.round(cl(258*mg,0,250)).toString(16).padStart(2,'0'));c.fillStyle=q;c.fillRect(0,0,VW,VH)}
 // napredak uz desni rub
 if(!o.bez){if(!g.bes){const x=VW-15,a=VH*.24,b=VH*.5;c.lineCap='round';for(const[w,f]of[[10,INK],[5,'#fff8ea']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,a);c.lineTo(x,b);c.stroke()}for(const q of[.25,.5,.75]){c.fillStyle=q<=g.cp/4?'#ffc928':'#8fa0b4';c.beginPath();c.arc(x,lin(b,a,q),4.500,0,TAU);c.fill()}slozi(c,brodM('#e8452f','riba',0,1),x,lin(b,a,cl(p.y/g.duz,0,1)),0,.5,0,3)}
  if(natp){const k=natp.t/natp.T,v=k<.12?k/.12:k>.8?(1-k)/.2:1;c.save();c.globalAlpha=cl(v,0,1);c.translate(VW/2,VH*.32);c.scale(.8+v*.2,.8+v*.2);pisi(c,natp.a,0,0,Math.min(40,(Math.min(VW,560)-40)/natp.a.length*1.600));if(natp.b)pisi(c,natp.b,0,34,20,'#ffc928');c.restore()}}}
const BOJA=()=>'#e8452f';
function luka(c,x,y){c.save();c.fillStyle='#cdb892';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.rect(-20,y-1500,VW+40,1480);c.fill();c.stroke();c.fillStyle='#9a8566';c.beginPath();c.rect(-20,y-20,VW+40,16);c.fill();c.stroke();c.restore();for(let r=Math.min(24,Math.ceil((y-20)/36));r>=0;r--)for(let i=-Math.ceil(VW/72)-1;i<VW/72+1;i++)lijepi(c,'ku'+(i&1),KUCA,x+i*37+(r%2)*18,y-56-r*36,17,20,1.500,(i&1)*.5);lijepi(c,'svj',SVJ,x+104,y-22,14,56,1.300);for(const i of[-120,-60,0,60])lijepi(c,'san',SANDUK,x+i,y-22,12,12,1)}

/* ---------- događaji ---------- */
const dodaj=(T,d)=>{if(fx.length<80)fx.push({t:0,T,d})},natpis=(a,b,T=2)=>natp={a,b,t:0,T},sad=(r,T=1.500)=>{ras=r;rasT=T};
function reci(...s){if(kazT>-1.500&&kazT!=0)return;$('kaze').textContent=s[Math.floor(Math.random()*s.length)];$('kaze').hidden=false;kazT=2.300}
const reciOdmah=(...s)=>{kazT=0;reci(...s)};
function kapi(x,y,n,B,v=120){const P=Array.from({length:calm?4:n},()=>[(Math.random()-.5)*2*v,Math.random()*v*1.200,2+Math.random()*3.500,B[Math.floor(Math.random()*B.length)]]);dodaj(.7,(c,k,s)=>{c.globalAlpha=1-k*k;for(const[a,b,r,f]of P){c.fillStyle=f;c.beginPath();c.arc(X(x)+a*s,Y(y)-b*s+260*s*s,r*(1-k*.5),0,TAU);c.fill()}})}
const lebdi=(x,y,s,b,v=17)=>dodaj(1,(c,k)=>{c.globalAlpha=1-k**4;pisi(c,s,cl(X(x),70,VW-70),Y(y)-34-k*30,v,b)});
const NS={mreza:'Mreža',raketa:'Raketa',krpa:'Zakrpa'};
function dogadaji(){for(const e of G.ev){sfx({digni:'korak',bura:'val',krpa:'sanduk',carina:'pljus',mali:'bum',bova:'zvono',isporuka:'pobjeda',luka:'pobjeda'}[e.e]||e.e,e);const{x,y}=e,K=NAZ(G.k);switch(e.e){
 case'udar':case'bum':tres=e.e=='bum'?1.600:.9;kapi(x,y,14,['#ffffff',K.pje,'#e8452f']);if(e.e=='bum')dodaj(.5,(c,k)=>{for(const[r,f]of[[58,'#ff7a2a'],[40,'#ffc928'],[22,'#fff8ea']]){c.globalAlpha=1-k;c.fillStyle=f;c.beginPath();c.arc(X(x),Y(y)-10,r*(.4+k*.8),0,TAU);c.fill()}});sad('ljut',1.700);reci('Ma ko je to tu stavija!','Kvragu i kamen!','Trup mi je skuplji od kuće!','Ajme moja barka!');try{navigator.vibrate?.(40)}catch{}break;
 case'val':tres=1.100;kapi(x,y,22,['#ffffff',K.pje],170);lebdi(x,y,'Digni se na val!','#ffb09a');sad('ljut');break;
 case'kontra':kapi(x,y,16,['#ffffff',K.pje],150);lebdi(x,y,'Preko vala!','#9ff0ff',20);sad('sretan',1);break;
 case'dlaka':lebdi(x,y,e.n>1?`Za dlaku ×${e.n}`:'Za dlaku!','#ffc928',Math.min(24,16+e.n));sad('sretan',.9);if(e.n==3)reci('Tri prsta mista, šta ćeš više!');break;
 case'pljus':kapi(x,y,10,['#c4854a',K.pje]);lebdi(x,y,'Pljus! Teret u moru','#ffb09a',15);sad('ljut');reciOdmah('Ne ljuljaj, prosipamo!','Ode kašeta ribama!');break;
 case'carina':lebdi(x,y,G.mala.length?'Globa 5 €':'Carina uzima teret','#ffb09a',15);reciOdmah('To je domaći sir, za svoju dušu!');sad('znoj');break;
 case'novac':break;case'sanduk':lebdi(x,y,NS[e.s],'#ffc928');break;case'mreza':dodaj(.45,(c,k)=>{c.globalAlpha=1-k;znak(c,'mreza',X(x),Y(y),1+k*3)});if(e.t)kapi(x,y,8,['#ffffff','#c4854a']);break;
 case'raketa':dodaj(1.500,(c,k)=>{const Y0=Y(y)-k*VH*.5;c.globalAlpha=1-k*k;c.fillStyle='#ff5a42';c.beginPath();c.arc(X(x),Y0,9,0,TAU);c.fill();c.fillStyle='#fff3b0';c.beginPath();c.arc(X(x),Y0,5,0,TAU);c.fill()});munja=.2;break;case'krpa':lebdi(x,y,'Trup zakrpan','#8ff0a8');break;
 case'najava':if(!st.naucio?.[e.c]){(st.naucio=st.naucio||{})[e.c]=1;save();natpis('Val!','Stisni Na val kad dođe do tebe',2.300)}sad('napet',2.200);break;
 case'rog':reci('Koćarica! Makni se, čoviče!');sad('napet',2);break;case'bura':if(!st.naucio?.b2){(st.naucio=st.naucio||{}).b2=1;save();natpis('Bura!','Vozi malo protiv vjetra')}break;
 case'stani':reciOdmah('Zakuva motor! Polako...');sad('znoj',2.200);break;case'mali':tres=1;kapi(x,y,16,['#ffffff','#ffc928']);lebdi(x,y,'Brod izgubljen','#ffb09a');reciOdmah('Mali! Plivaj do obale!');sad('ljut');break;
 case'bova':natpis('Bova '+e.n,'od 3, brod je pokrpan',1.500);sad('sretan',1.500);break;case'isporuka':natpis('Isporučeno, '+e.d+' €','Sad voziš '+(TERETI[e.te].a||TERETI[e.te].n),2.400);sad('sretan',2);break;
 case'kraj':tres=1.500;kapi(G.p.x,G.p.y,24,['#ffffff',K.pje],160);sad('ljut',9);break;case'luka':natpis('Luka!','',2);sad('sretan',9)}}G.ev.length=0}

/* ---------- partija ---------- */
function kreni(i,L){ri=i;const d=L||RUTE[i];$('menu').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';velicina();G=novaRuta(d,d.dan?d.sj:d.bes?Math.floor(Math.random()*1e6):500+i*37,st.nad);fx=[];trag=[];gotovo=tres=ak=0;kazT=0;$('kaze').hidden=true;pusti();sad('miran');natpis(d.n,d.bes?'Dokle ideš?':G.mala.length?`Dovedi ${G.mala.length} mala broda`:'Voziš '+(TERETI[d.te].a||TERETI[d.te].n),2.600);
 glazba({k:[220,196,185,174.600,164.800][d.k],tempo:[118,124,116,112,130][d.k],hod:d.k<2?[[0,0],[5,0],[7,0],[0,0]]:[[0,1],[-4,0],[5,1],[7,0]],mel:[0,-1,1,2,1,-1,3,-1,2,1,-1,-1,4,3,2,3,-1,2,1,-1,0,-1,-1,-1],dug:1.500,ritam:1});if(!st.vid){st.vid=1;save();pomoc()}cv.focus()}
const pomoc=z=>dlg(`<h2>Kako se igra</h2><p><b>Voziš prstom:</b> povuci bilo gdje lijevo ili desno. Točkice ispred broda pokazuju kuda ide.</p><p><b>Gas</b> drži za brzinu, ali motor se grije. Ako zakuha, vučeš se dvije sekunde.</p><p><b>Na val</b> stisni kad val stigne do broda. Isprekidana crta pjene najavi ga dvije sekunde prije.</p><p>Nagli zaokreti ljuljaju brod i <b>prosipaju teret</b>. Prolaz za dlaku donosi novac i hladi motor.</p><p>Iz sanduka vadiš mrežu za mine i kontejnere, raketu protiv magle ili zakrpu za trup.</p>${matchMedia('(any-hover:hover)').matches?'<p>Tipkovnica: <kbd>←</kbd> <kbd>→</kbd> vožnja, <kbd>↑</kbd> gas, <kbd>razmak</kbd> na val, <kbd>E</kbd> sprava, <kbd>P</kbd> pauza. Možeš voziti i mišem.</p>':''}`,[['Razumijem',z,1]],z,'miran');
function izadi(){G=null;glazba(null);more(0);$('play').hidden=true;$('menu').hidden=false;document.body.style.overflow='';izbornik();document.querySelector('#kraj .sad')?.scrollIntoView({block:'center'})}
function stanka(){if(!G||G.over||$('dlg').open)return;pusti();dlg(`<h2>${G.L.n}</h2><p>${G.bes?`${Math.round(G.met/10)} m, ${G.eur} €.`:`Vrijeme ${Math.round(vrijeme(G))} s, rok ${rok(G)} s. Skupljeno ${G.eur} €.`}</p>`,[['Nastavi',null,1],['Ispočetka',()=>{upisKaosa();kreni(ri,G.L)}],['Kako se igra',()=>pomoc(stanka)],[st.snd?'Isključi zvuk':'Uključi zvuk',()=>{zvuk();stanka()}],['Izađi',()=>{upisKaosa();izadi()}]],null,'miran')}$('back').onclick=stanka;
// zarada i rekord kaosa vrijede i kad se iz vožnje izađe preko pauze
function upisKaosa(){const g=G;if(!g?.bes)return 0;const m=Math.round(g.met/10);st.eur+=g.eur;if(m){st.kaos.push([m,g.tereti,danas()]);st.kaos.sort((a,b)=>b[0]-a[0]);st.kaos.length=Math.min(5,st.kaos.length)}save();return m}
function zavrsi(){const g=G,L=g.L,opet=()=>kreni(ri,L);
 if(g.bes){const m=upisKaosa(),mj=st.kaos.findIndex(z=>z[0]==m);return dlg(`<h2>${mj==0?'Novi rekord!':'Potop'}</h2><p class="velk">${m} m</p><p>Isporuka ${g.tereti}, zarada ${g.eur} €.</p><p>Tvojih pet najboljih: ${st.kaos.map((z,i)=>i==mj?`<b>${z[0]} m</b>`:z[0]+' m').join(', ')}.</p>`,[['Još jednom',opet,1],['Radionica',()=>radionica(zavrsiMenu)],['Izađi',izadi]],izadi,mj==0?'sretan':'ljut')}
 if(g.over=='potop')return dlg(`<h2>Glu, glu, glu</h2><p>${g.sn?`Mirko pliva do bove ${g.cp} i vadi pričuvni brod. Vremenu se dodaje 10 sekundi.`:'Mirko pliva natrag na početak i vadi pričuvni brod. Vremenu se dodaje 10 sekundi.'}</p>`,[['Nastavi od bove'.replace('od bove',g.sn?'od bove':'od početka'),()=>{natrag(G);gotovo=0;trag=[];sad('napet',2);pusti()},1],['Ispočetka',opet],['Izađi',izadi]],izadi,'ljut');
 const m=ocjena(g),z=brZ(m),nag=10+z*10,v=Math.round(vrijeme(g)*10)/10,uk=nag+g.eur,gl=cijelo(g);let rek='';st.eur+=uk;
 if(L.dan){const s=st.dan.d==L.sj?st.dan:{d:L.sj,m:0,v:999};rek=v<s.v&&s.v<999?' Najbolje danas.':'';st.dan={d:L.sj,m:s.m|m,v:Math.min(s.v,v)}}else{st.zv[ri]=(st.zv[ri]||0)|m;for(let j=0;j<ri;j++)st.zv[j]??=0;st.gr=Math.max(st.gr,Math.min(RUTE.length-1,ri+1));if(v<(st.naj[ri]??999)){if(st.naj[ri])rek=' Novi rekord.';st.naj[ri]=v}}save();
 const sl=!L.dan&&RUTE[ri+1],kr=!L.dan&&!sl;dlg(`<h2>${kr?'Mirko je legenda!':gl?'Stiglo je sve!':'Stiglo je... nešto'}</h2><div class="velz" role="img" aria-label="${z} od 3 zvjezdice">${zvj(m)}</div><ul class="cilj"><li>${zz(1)} Dostava</li><li>${zz(m&2)} ${g.mala.length?`Cijeli konvoj, stiglo ${g.mala.filter(q=>q.ziv).length} od ${g.mala.length}`:`Barem 5 od 6 komada, stiglo ${g.tn}`}</li><li>${zz(m&4)} U roku ${rok(g)} s, vozio ${zar(v)} s.${rek}</li></ul><p>Zarada ${uk} €, ukupno ${st.eur} €.</p>${kr?'<p>Sve rute su prošle. Ostaju zvjezdice i Mirkov kaos.</p>':''}`,[sl?[(sl.k!=L.k?'Dalje u '+KRAJEVI[sl.k].a:'Dalje: '+sl.n),()=>kreni(ri+1),1]:['Izađi',izadi,1],['Ponovi',opet],['Radionica',()=>radionica(sl?()=>kreni(ri+1):izadi)],...(sl?[['Izađi',izadi]]:[])],izadi,z>1?'sretan':'miran')}
const zar=v=>String(v).replace('.',','),zz=b=>`<i class="${b?'on':''}">★</i>`,zavrsiMenu=()=>izadi();

/* ---------- upravljanje ---------- */
const tip={},prst={};function pusti(){for(const k in tip)tip[k]=false;for(const k in prst)delete prst[k];gasD=false;for(const b of['bg','bk'])$(b).classList.remove('on')}let gasD=false;
cv.addEventListener('pointerdown',e=>{if(!G)return;if(e.pointerType=='mouse'){if(e.button==0)gasD=true;return}prst[e.pointerId]=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!G||G.over)return;if(e.pointerType=='mouse'){G.p.cx=e.clientX/mjr-VW/2}else if(e.pointerId in prst){G.p.cx+=(e.clientX-prst[e.pointerId])/mjr*1.350;const p=G.p;p.cx=cl(p.cx,-175,175);prst[e.pointerId]=e.clientX}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{delete prst[e.pointerId];if(e.pointerType=='mouse')gasD=false});
$('bg').addEventListener('pointerdown',e=>{e.preventDefault();gasD=true;$('bg').classList.add('on');try{$('bg').setPointerCapture(e.pointerId)}catch{}});for(const n of['pointerup','pointercancel','lostpointercapture'])$('bg').addEventListener(n,()=>{gasD=false;$('bg').classList.remove('on')});
$('bk').addEventListener('pointerdown',e=>{e.preventDefault();if(G)kontra(G)});$('bs').addEventListener('pointerdown',e=>{e.preventDefault();if(G)upotrijebi(G)});$('play').addEventListener('contextmenu',e=>e.preventDefault());
const TK={ArrowLeft:'l',KeyA:'l',ArrowRight:'d',KeyD:'d',ArrowUp:'g',KeyW:'g',ShiftLeft:'g'};
addEventListener('keydown',e=>{if(!G||$('dlg').open)return;const k=TK[e.code];if(k){tip[k]=true;e.preventDefault()}else if(e.repeat)return;else if(e.code=='Space'||e.code=='ArrowDown'){e.preventDefault();kontra(G)}else if(e.code=='KeyE'||e.code=='Enter'){e.preventDefault();upotrijebi(G)}else if(e.code=='KeyP'||e.code=='Escape'){e.preventDefault();stanka()}});
addEventListener('keyup',e=>{const k=TK[e.code];if(!k)return;tip[k]=false;if(G&&(k=='l'||k=='d')&&!tip.l&&!tip.d)G.p.cx=G.p.x+G.p.vx*.1});
addEventListener('blur',()=>{pusti();stanka()});document.addEventListener('visibilitychange',()=>{if(document.hidden){stanka();more(0)}});

/* ---------- trake i petlja ---------- */
let hudK='',sprK=null;function trake(){const g=G,p=g.p,h=p.hp/p.mx;$('thp').firstChild.style.transform=`scaleX(${h})`;$('thp').classList.toggle('lo',h<.35);$('tmo').firstChild.style.transform=`scaleX(${p.top})`;$('tmo').classList.toggle('lo',p.top>.8||p.pre>0);$('tmo').lastChild.textContent=p.pre?'Motor zakuhao':'Motor';
 const s=`${g.mala.length?`Konvoj ${g.mala.filter(m=>m.ziv).length} od ${g.mala.length}`:`Teret ${g.tn} od 6`}, ${g.eur} €${g.bes?`, ${Math.round(g.met/10)} m`:`, ${Math.max(0,Math.ceil(rok(g)-vrijeme(g)))} s`}`;if(s!=hudK)$('ter').textContent=hudK=s;
 if(g.spr!==sprK){sprK=g.spr;$('bs').hidden=!sprK;if(sprK){$('bs').innerHTML=`<canvas width="90" height="90" style="width:36px;height:36px"></canvas>${NS[sprK]}`;const c=$('bs').firstChild.getContext('2d');c.scale(2.700,2.700);znak(c,sprK,16.500,16.500,1.050)}}
 const bl=g.V.some(w=>!w.pog&&(w.c=='c'?(w.y-p.y)/(p.v+75)<.55:w.t>w.T-.75&&(p.x-w.x)*w.s<190));$('bk').classList.toggle('sad',bl&&p.kcd<=0);$('bk').classList.toggle('cd',p.kcd>0);$('bg').classList.toggle('vruc',p.top>.8);$('bg').classList.toggle('pre',p.pre>0)}
function glava(){const c=$('mk').getContext('2d'),p=G.p,r=rasT>0?ras:p.hp/p.mx<.3?'znoj':G.V.length||p.top>.8?'napet':'miran';c.setTransform(1,0,0,1,0,0);c.fillStyle=mijes(NAZ(G.k).more,'#ffffff',.45);c.fillRect(0,0,204,204);mirko(c,100+p.nag*8,128,2.350,r,t,{kabanica:1,mirno:1,gx:cl(p.vx/90,-2.200,2.200)})}
let kad=0;function petlja(n){requestAnimationFrame(petlja);const dt=Math.min(.05,(n-lt)/1000||0);lt=n;t+=dt;kad++;
 if($('dlg').open)liceCrtaj(t,{kabanica:1});
 if(!G){if(!$('menu').hidden&&scrollY<$('hero').clientHeight){const h=$('hc'),w=h.clientWidth,v=h.clientHeight,q=Math.min(2,px_());if(h.width!=Math.round(w*q)||h.height!=Math.round(v*q)){h.width=Math.round(w*q);h.height=Math.round(v*q)}const c=h.getContext('2d');c.setTransform(q,0,0,q,0,0);poster(c,w,v,t,'gas')}return}
 if(!$('dlg').open){const p=G.p;if(tip.l||tip.d)p.cx=p.x+((tip.d?1:0)-(tip.l?1:0))*105;p.gas=gasD||!!tip.g;ak+=dt;while(ak>=1/120){ak-=1/120;tik(G,1/120)}dogadaji();if(!G.over||G.over=='luka'){trag.push([p.x-Math.sin(kut_(p))*22,p.y-22,t]);if(trag.length>90)trag.shift();for(const m of G.mala)if(m.trag){m.trag.push([m.x,m.y-16,t]);if(m.trag.length>60)m.trag.shift()}}
  if(G.over=='luka'&&gotovo<1.300){p.y+=p.v*dt*Math.max(0,.42-gotovo*.4);p.x+=(0-p.x)*dt}if(NAZ(G.k).kisa&&Math.random()<dt*.16){munja=.25;if(radi())sum(.3,1.500,.3,260,50)}
  for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.T);if(natp&&(natp.t+=dt)>natp.T)natp=null;tres=Math.max(0,tres-dt*3);munja=Math.max(0,munja-dt);rasT-=dt;kazT-=dt;if(kazT<=0&&!$('kaze').hidden)$('kaze').hidden=true;
  trake();if(kad%3==0)glava();sviraj();more(.05+(p.gas?.05:0)+(G.bura?.08:0),300+p.v*1.200);if(G.over&&(gotovo+=dt)>1.500){more(0);const f=gotovo;gotovo=-99;if(f>0)zavrsi()}}
 if(!$('dlg').open||kad%8==0)prizor(cx,G)}

/* ---------- izbornik ---------- */
function izbornik(){const uk=st.zv.reduce((a,m)=>a+brZ(m||0),0),kr=st.gr==RUTE.length-1&&st.zv[st.gr],s=st.gr;$('start').textContent=kr?'Odaberi rutu i skupi zvjezdice':s?`${s+1}. ${RUTE[s].n}`:'Isplovi';$('start').onclick=()=>kr?$('kraj').scrollIntoView({behavior:calm?'auto':'smooth'}):kreni(s);$('uk').innerHTML=`<span><b>★</b> ${uk} od ${RUTE.length*3}</span><span><b>€</b> ${st.eur} za radionicu</span>`;
 const L=rutaDana(danas()),d=st.dan.d==L.sj?st.dan:null;$('dan').lastChild.textContent=d?`${zar(d.v)} s, ${brZ(d.m)} od 3 zvjezdice`:`${KRAJEVI[L.k].n}, ${TERETI[L.te].n}`;$('dan').onclick=()=>kreni(-1,L);$('kaos').lastChild.textContent=st.kaos[0]?`Rekord ${st.kaos[0][0]} m`:'Bez kraja, sve brže';$('kaos').onclick=()=>kreni(-1,KAOS);$('rado').onclick=()=>radionica(izbornik);$('upute').onclick=()=>pomoc();
 $('kraj').innerHTML=KRAJEVI.map((K,k)=>{const zat=k*4>st.gr;return`<section style="--g:${K.ui}" class="${zat?'zat':''}"><h2>${K.n}</h2><p>${K.o}</p><ol>${RUTE.slice(k*4,k*4+4).map((L,j)=>{const i=k*4+j,z=st.zv[i]||0;return`<li><button data-r="${i}" class="${i==s&&!kr?'sad':''}" ${i<=st.gr?'':'disabled'} aria-label="Ruta ${i+1}, ${L.n}, ${brZ(z)} od 3 zvjezdice"><b>${i+1}</b><span>${L.n}</span><small>${z?zvj(z):L.kon?'konvoj':TERETI[L.te].n}</small></button></li>`}).join('')}</ol></section>`}).join('')}
$('kraj').onclick=e=>{const b=e.target.closest('button');if(b)kreni(+b.dataset.r)};
izbornik();pismo.then(()=>requestAnimationFrame(petlja));
