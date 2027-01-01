'use strict';
/* Prebačaj: petlja, kamera, upravljanje, zvuk, izbornici i spremanje */
const $=i=>document.getElementById(i),KEY='prebacaj',esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const st=Object.assign({snd:true,kamp:{},rad:{},kt:1,tema:-1,n:3,zrak:2,tez:1,pj:false,pjn:1,imena:['Crveni','Plavi']},(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{}})()||{});
const spremi=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const cv=$('cv'),g=cv.getContext('2d'),ov=$('ov'),hud=$('hud');
let misVodi=false; // miš se pomaknuo otkad leti vođena raketa
let P,nacin='demo',cfgZ=null,pauza=false,cam={x:W/2,y:H/2,z:.8},zum=1,cijela=false,pan=null,tres=0,mis={x:0,y:0,novo:false},prati=null,cekaj=0,T=0;

/* ---------- zvuk ---------- */
let ac,izl,sum,mot;
function zvukOn(){if(!st.snd||ac)return;try{ac=new AudioContext();izl=ac.createDynamicsCompressor();const v=ac.createGain();v.gain.value=.55;izl.connect(v).connect(ac.destination);sum=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=sum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{}}
const tiho=()=>!ac||!st.snd||nacin=='demo';
function ton(f0,f1,tr,gl=.25,vr='square',od=0){if(tiho())return;const t=ac.currentTime+od,o=ac.createOscillator(),v=ac.createGain();o.type=vr;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+tr);v.gain.setValueAtTime(gl,t);v.gain.exponentialRampToValueAtTime(.001,t+tr);o.connect(v).connect(izl);o.start(t);o.stop(t+tr)}
function sus(f0,f1,tr,gl=.5,tip='lowpass',od=0){if(tiho())return;const t=ac.currentTime+od,s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=sum;f.type=tip;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+tr);v.gain.setValueAtTime(gl,t);v.gain.exponentialRampToValueAtTime(.001,t+tr);s.connect(f).connect(v).connect(izl);s.start(t,Math.random());s.stop(t+tr)}
function motor(on,f=60){if(tiho())on=false;if(on&&!mot){const o=ac.createOscillator(),v=ac.createGain(),q=ac.createBiquadFilter();o.type='sawtooth';q.type='lowpass';q.frequency.value=320;v.gain.value=.12;o.connect(q).connect(v).connect(izl);o.start();mot={o,v}}if(mot){if(on)mot.o.frequency.value=f+Math.sin(T*.03)*6;else{mot.v.gain.setTargetAtTime(0,ac.currentTime,.05);mot.o.stop(ac.currentTime+.3);mot=null}}}

/* ---------- događaji iz pravila ---------- */
const natpis=(x,y,txt,b,r=26)=>C.push({txt,x,y,vx:0,vy:-1.1,z:85,z0:85,r,b});
function dogadaji(){for(const e of P.ev){const k=e.tk;switch(e.t){
 case'rupa':rupaSlika(P,e);break;
 case'buum':eksplozija(P,e.x,e.y,e.r);if(!calm)tres=Math.min(20,tres+e.r*.17);sus(900+e.r*9,50,.35+e.r*.014,.9);ton(130-e.r*.6,28,.3+e.r*.006,.6,'sine');zadrzi(e.x,e.y,45);break;
 case'steta':k.zbroj=(k.zbroj||0)+e.d;k.zbT=e.vatra?26:12;break;
 case'pucanj':k.trz=1;for(let i=0;i<9;i++)cest(e.x,e.y,e.dx*nas(1,4)+nas(-.6,.6),e.dy*nas(1,4)+nas(-.6,.6),nas(12,26),nas(4,9),i%3?'#d9d4e2':'#ffc53a',{st:1});sus(2600,200,.22,.6);ton(210,55,.2,.5,'triangle');break;
 case'pljus':pljusak(P,e.x,e.y,e.r);sus(700,2400,.35,.35,'bandpass');break;
 case'utopljen':natpis(k.x,P.voda-30,'Potonuo!','#bfeeff',30);zadrzi(k.x,P.voda-60,70);break;
 case'smrt':natpis(k.x,k.y-50,k.ime+' je gotov','#ffd9a0',26);break;
 case'odbij':ton(320,160,.07,.2,'triangle');break;
 case'busi':ton(90,240,.5,.25,'sawtooth');break;
 case'metak':k.trz=.6;cest(e.x,e.y,e.dx*1.5,e.dy*1.5,6,6,'#ffd93b',{st:1});sus(3200,500,.07,.4);ton(190,70,.06,.25,'square');break;
 case'udarMetka':for(let i=0;i<4;i++)cest(e.x,e.y,nas(-1.4,1.4),nas(-1.8,.4),nas(9,18),nas(1.5,3),e.tk?'#ffd93b':`rgb(${TEME[P.cfg.tema].zem.join()})`,{g:1});break;
 case'raketa':k.trz=1;for(let i=0;i<8;i++)cest(e.x-e.dx*20,e.y-e.dy*20,-e.dx*nas(1,3)+nas(-.6,.6),-e.dy*nas(1,3)+nas(-.6,.6),nas(18,34),nas(5,10),'#e8e4ee',{st:1,dim:1});sus(500,2200,.8,.5,'bandpass');misVodi=false;poruka(P.ekipe[k.e].ai==null?'Vodi raketu mišem ili strelicama':'Vođena raketa!');break;
 case'bezGoriva':ton(500,120,.3,.15,'triangle');break;
 case'fitilj':sus(5200,3800,3.6,.12,'highpass');poruka(P.ekipe[k.e].ai==null?'Bježi! Strelice lijevo i desno':'Dinamit!');break;
 case'potres':sus(140,40,1.4,1);ton(60,30,1.300,.5,'sine');if(!calm)tres=16;zadrzi(e.x,e.y-60,90);break;
 case'slijegni':slijegniSliku(P,e);if(!calm)tres=Math.max(tres,8);for(let i=0;i<5;i++){const x=e.x+nas(20,e.k.length-20);cest(x,tlo(P,x,0),nas(-.6,.6),-nas(.3,1.4),nas(25,50),nas(6,12),'#d8c6a4',{st:1,dim:1})}break;
 case'zraka':k.trz=1;C.push({zr:1,x:e.x,y:e.y,nx:e.nx,ny:e.ny,z:34,z0:34,vx:0,vy:0,b:'#9a5bff'});for(let i=0;i<14;i++)cest(e.nx,e.ny,nas(-3,3),nas(-3,2),nas(12,26),nas(2,5),e.meta?'#ffd93b':'#c79bff',{st:1});ton(1800,90,.35,.35,'sawtooth');sus(6000,400,.3,.4);zadrzi(cl(e.nx,0,W),cl(e.ny,100,H),50);break;
 case'nasip':nasipSlika(P,e);sus(500,200,.5,.4);ton(140,90,.2,.25,'triangle');for(let i=0;i<16;i++)cest(e.x+nas(-60,60),e.y-nas(0,40),nas(-.6,.6),-nas(.2,1),nas(20,44),nas(5,11),'#d8c6a4',{st:1,dim:1});zadrzi(e.x,e.y-60,40);break;
 case'tele':for(const[x,y]of[[e.x,e.y],[e.nx,e.ny]]){C.push({val:1,x,y:y-12,r:60,z:24,z0:24,vx:0,vy:0});for(let i=0;i<18;i++)cest(x+nas(-18,18),y-nas(0,26),0,-nas(.6,2.4),nas(20,44),nas(2,5),i%2?'#c79bff':'#fff',{st:1})}ton(300,1500,.35,.2,'sine');ton(1500,500,.3,.15,'sine',.3);zadrzi(e.nx,e.ny-60,70);break;
 case'jet':sus(700,300,.4,.4);poruka('Strelice: gore, lijevo i desno');break;
 case'raspad':ton(700,300,.12,.2);for(let i=0;i<10;i++)cest(e.x,e.y,nas(-2,2),nas(-2,2),16,5,'#e2c6ff',{st:1});break;
 case'plamen':sus(400,1500,1.1,.45);break;
 case'stit':ton(300,900,.35,.2,'sine');natpis(k.x,k.y-60,'Štit','#8ff3ff');break;
 case'stitUdar':ton(900,500,.15,.2,'sine');break;
 case'avion':sus(180,420,2.6,.5,'bandpass');ton(85,120,2.6,.3,'sawtooth');break;
 case'bomba':ton(1500,500,.8,.07,'sine');break;
 case'klik':ton(1200,1200,.06,.25);ton(1200,1200,.06,.25,'square',.2);break;
 case'pokupi':ton(520,520,.09,.2,'triangle');ton(780,780,.16,.2,'triangle',.09);natpis(k.x,k.y-60,e.txt,'#fff3b0');break;
 case'sand':poruka('Stiže sanduk padobranom',1);zadrzi(e.s.x,tlo(P,e.s.x,0)-60,60);break;
 case'sef':poruka(k.ime+': '+e.n+'!',0,'#a02320');ton(220,110,.5,.3,'sawtooth');ton(220,110,.5,.3,'sawtooth',.35);break;
 case'sudar':sus(1200,120,.3,.8);ton(120,40,.3,.5,'triangle');if(!calm)tres=14;for(let i=0;i<16;i++)cest(e.x,e.y,nas(-3,3),nas(-2.5,.5),nas(16,34),nas(4,9),i%3?'#d8c6a4':'#ffd93b',{st:1});break;
 case'pojacanje':poruka('Iz bunkera stiže pojačanje');break;
 case'istek':poruka('Vrijeme je isteklo');break;
 case'voda':poruka('Voda raste!');sus(200,600,1.2,.4);break;
 case'potez':{const ek=P.ekipe[k.e];zum=1;rucno=false;pan=null;prati=null;mis.novo=false;poruka(ek.ime+': '+k.ime,0,EK[k.e].t);ton(440,440,.1,.16,'triangle');ton(k.e?550:660,k.e?550:660,.16,.16,'triangle',.11);oruzjaHud();break}
 case'kraj':cekaj=80;break}}P.ev.length=0}
const zadrzi=(x,y,n)=>{prati={x,y,n}};
let porT;function poruka(t,_,b){if(nacin=='demo')return;const p=$('poruka');p.firstElementChild.textContent=t;p.style.setProperty('--b',b||'var(--ink)');p.classList.add('on');clearTimeout(porT);porT=setTimeout(()=>p.classList.remove('on'),1700)}

/* ---------- kamera ---------- */
// najmanji i osnovni zum za ovu veličinu prozora
const mjere=()=>{const w=cv.width,h=cv.height,fit=Math.min(w/(W+60),h/(H+120));return{fit,osn:Math.max(fit,w/1500,h/900)}};
/* na ljudskom potezu kadar obuhvaća tenk i najbližeg protivnika na strani na koju gleda; rucno: igrač je sam zumirao u ovom potezu */
let rucno=false;
function kadar(osn){const t=P.akt,l=ziviE(P,1-t.e),bl=l.filter(q=>(q.x-t.x)*t.sm>0),q=P.oruzje==OI.laser&&P.meta?.ziv?P.meta:(bl.length?bl:l).sort((a,b)=>Math.abs(a.x-t.x)-Math.abs(b.x-t.x))[0];if(!q)return null;
 const D=devicePixelRatio;return{x:(t.x+q.x)/2,y:(t.y+q.y)/2-70,z:Math.min(osn,cv.width/(Math.abs(q.x-t.x)+420),(cv.height-230*D)/(Math.abs(q.y-t.y)+260))}}
// zumira oko točke na ekranu, pa ono pod mišem ostaje na mjestu
function zumiraj(k,mx=innerWidth/2,my=innerHeight/2){const{fit,osn}=mjere(),D=devicePixelRatio,z0=rucno?cl(osn*zum,fit,osn*1.9):cam.z,c=pan||cam,z=cl(z0*k,fit,osn*1.9),dx=mx*D-cv.width/2,dy=my*D-cv.height/2;pan={x:c.x+dx/z0-dx/z,y:c.y+dy/z0-dy/z};zum=z/osn;rucno=true;cijela=false}
const cijelaKarta=()=>{cijela=!cijela;pan=null;rucno=false;zum=1};
function kamera(){const w=cv.width,h=cv.height,{fit,osn}=mjere();let z=osn*zum,x,y;
 if(nacin=='demo'){z=osn*.92}const zad=P.prj[P.prj.length-1],p=zad?.met||P.bijeg>0?null:zad;
 if(P.avion&&!P.prj.length){x=cl(P.avion.x,300,W-300);y=250;z=osn*.75}
 else if(p){x=p.x;y=p.y;if(!p.kopa)z=osn*Math.min(zum,p.o==OI.zracni?.8:.92)}
 else if(P.vatra.length){x=P.vatra[0].x;y=P.vatra[0].y-60}
 else if(P.konvoj){x=P.objekt.x+90;y=P.objekt.y-90}
 else if(P.sef?.v=='rov'&&P.sef.n>50){x=P.sef.x;y=P.sef.y-60}
 else if(P.sef){x=P.sef.t.x;y=P.sef.t.y-60}
 else if(prati){x=prati.x;y=prati.y;if(--prati.n<=0)prati=null}
 else if(P.akt){x=P.akt.x+(P.faza=='potez'||P.rafal||zad?.met?P.akt.sm*130:0);y=P.akt.y-110;if(P.faza=='potez'&&(P.oruzje==OI.zracni||P.oruzje==OI.teleport)){z=rucno?z:Math.max(fit,osn*.6)}else if(covjek()&&!P.jet&&!rucno){const k=kadar(osn);if(k)({x,y,z}=k)}}
 else{x=cam.cx??W/2;y=cam.cy??H/2}
 cam.cx=x;cam.cy=y;if(cijela)z=fit;const pn=pan;if(pn){x=pn.x;y=pn.y}z=cl(z,fit,osn*1.9);
 cam.z+=(z-cam.z)*.09;const vw=w/2/cam.z,vh=h/2/cam.z,X0=-60,X1=W+60,Y1=H+(nacin=='demo'?0:70/cam.z*devicePixelRatio);
 x=vw*2>X1-X0?W/2:cl(x,X0+vw,X1-vw);y=Math.min(y,Y1-vh);if(!p&&!P.avion)y=Math.max(y,Math.min(Y1-vh,vh-260));if(pn)pan={x:cl(pn.x,X0+Math.min(vw,W/2),X1-Math.min(vw,W/2)),y:cl(pn.y,Math.min(Y1-vh,vh-260),Y1-vh)};
 const k=p?.16:pan?.4:.075;cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k}
const uSvijet=(mx,my)=>{const d=devicePixelRatio;return{x:cam.x+(mx*d-cv.width/2)/cam.z,y:cam.y+(my*d-cv.height/2)/cam.z}};

/* ---------- prikaz stanja ---------- */
// ljudski potez je gotov, ali još vodi raketu ili bježi od dinamita
const josVodi=()=>P&&nacin!='demo'&&!pauza&&P.faza=='let'&&P.akt&&P.ekipe[P.akt.e].ai==null&&(P.bijeg>0||P.prj.some(p=>p.vod));
const covjek=()=>P&&nacin!='demo'&&!pauza&&P.faza=='potez'&&P.ekipe[P.akt.e].ai==null;
function oruzjaHud(){if(!P.akt)return;const e=P.ekipe[P.akt.e],moj=e.ai==null;$('or').innerHTML=oruzjaZa(P.akt).filter(i=>!e.dop||e.dop.includes(ORUZJA[i].id)).map(i=>{const o=ORUZJA[i];return`<button data-o="${i}" tabindex="-1" class="${i==P.oruzje?'sel':''}${o.pom?' pom':''}" ${e.zal[i]>0&&moj&&P.faza=='potez'?'':'disabled'} aria-label="${o.n}" title="${o.n}"><small>${o.k}</small>${ikona(i)}<em>${e.zal[i]>90?'∞':e.zal[i]}</em></button>`}).join('');opisi()}
function opisi(i=P.oruzje){if(!P.akt)return;const o=ORUZJA[i];$('opis').firstElementChild.innerHTML=P.ekipe[P.akt.e].ai==null?`<b>${o.n}.</b> ${o.o}`:`<b>${esc(P.ekipe[P.akt.e].ime)}</b> je na potezu. Drži <b>razmak</b> za ubrzanje`}
const mj=(id,p,t)=>{const s=$(id);s.firstElementChild.style.width=p+'%';s.nextElementSibling.textContent=t};
const krugova=n=>n==1?'još 1 krug':n<5?`još ${n} kruga`:`još ${n} krugova`;
function stanjeZadatka(){const v=zadatak(P),o=P.objekt,c=P.cfg.cilj;if(v=='bunker')return'Uništi bunker';if(v=='kamion')return`Kamion je prešao ${Math.round(cl((o.x-165)/(KAM_CILJ-165),0,1)*100)}% puta`;return`Čuvaj ${o.ime.toLowerCase()}, ${krugova(Math.max(1,c.krugova-Math.max(1,P.krug)+1))}`}
const opisZadatka=c=>!c?'':c.v=='bunker'?'Bitku dobivaš kad padne bunker. Dok stoji, šalje im nove tenkove.':c.v=='kamion'?'Dovedi kamion do zastave ili uništi sve njihove tenkove. Ako kamion strada, bitka je izgubljena.':`Sačuvaj ${OBJEKTI[c.v].n.toLowerCase()} ${c.krugova} krugova ili uništi sve njihove tenkove. Ako padne, bitka je izgubljena.`;
let stari='';
function hudOsvj(){
 P.ekipe.forEach((e,i)=>{const l=P.tenkovi.filter(t=>t.e==i),k=l.map(t=>Math.ceil(t.hp)).join()+(P.akt?.e==i),el=$('e'+i);if(el.k==k)return;el.k=k;el.classList.toggle('na',P.akt?.e==i);el.innerHTML=`<b><span>${esc(e.ime)}</span><span>${l.reduce((a,t)=>a+Math.ceil(t.hp),0)}</span></b><i>${l.map(t=>`<u style="--v:${t.max};--w:${Math.min(100,t.hp/t.max*100)}%"></u>`).join('')}</i>`});
 const s=P.faza=='potez'?Math.ceil(P.t/60):'–';$('sat').textContent=s;$('sat').classList.toggle('hitno',s<=10);$('krug').textContent='Krug '+Math.max(1,P.krug);$('cilj').hidden=!P.objekt;if(P.objekt){const s=stanjeZadatka();if($('cilj').textContent!=s)$('cilj').textContent=s}
 const v=P.vjetar;$('vjp').setAttribute('d',v?`M0-5H${v*3.4}V-9L${v*3.4+Math.sign(v)*13} 0L${v*3.4} 9V5H0Z`:'');$('vjt').textContent=v?'Vjetar '+Math.abs(v)+(v>0?' udesno':' ulijevo'):'Bez vjetra';
 const t=P.akt;if(!t)return;$('gor').previousSibling.data=P.jet?'Let':t.pj?'Hod':'Gorivo';const go=P.jet?Math.max(0,P.jet.gor)/JET:t.gorivo/P.ekipe[t.e].gor;mj('gor',go*100,Math.round(go*100));mj('kut',(t.el+35)/1.25,Math.round(t.el)+'°');$('tsn').style.setProperty('--sir',$('tsn').clientWidth+'px');mj('tsn',P.nab,Math.round(P.nab||t.snaga));$('tsn').lastElementChild.style.left=t.snaga?`calc(${t.snaga}% - 2px)`:'-9px';
 const q=P.faza+t.ime+P.oruzje+P.ekipe[t.e].zal.join()+t.e;if(q!=stari){stari=q;oruzjaHud()}
 const c=$('karta');if(c.offsetParent){const k=c.getContext('2d');k.fillStyle=TEME[P.cfg.tema].nebo[0];k.fillRect(0,0,460,210);k.drawImage(P.dno,0,0,460,209);k.drawImage(P.plt,0,0,460,209);k.fillStyle=TEME[P.cfg.tema].voda;k.fillRect(0,P.voda*.209,460,210);k.fillStyle='#ff8427';for(const b of P.bacve)k.fillRect(b.x*.209-3,b.y*.209-8,6,8);for(const t of P.tenkovi)if(t.ziv){k.beginPath();k.arc(t.x*.209,t.y*.209-5,t==P.akt?10:7,0,TAU);k.fillStyle=t==P.akt?'#fff':INK;k.fill();k.beginPath();k.arc(t.x*.209,t.y*.209-5,5.5,0,TAU);k.fillStyle=EK[t.e].b;k.fill()}
  k.strokeStyle='#fff';k.lineWidth=3;k.strokeRect((cam.x-cv.width/2/cam.z)*.209,(cam.y-cv.height/2/cam.z)*.209,cv.width/cam.z*.209,cv.height/cam.z*.209)}}

/* ---------- petlja ---------- */
let pr=0,ak=0,drzi=false; // drzi: razmak pritisnut dok nije ljudski potez
const ubrzano=()=>drzi&&nacin!='demo'&&!pauza&&P.faza!='kraj'&&P.ekipe.some(e=>e.ai!=null)&&(!P.akt||P.ekipe[P.akt.e].ai!=null);
function okvir(t){requestAnimationFrame(okvir);const d=Math.min(60,t-pr||16);pr=t;const D=devicePixelRatio,w=Math.round(innerWidth*D),h=Math.round(innerHeight*D);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 if(!pauza){ak+=d;while(ak>=1000/60){ak-=1000/60;jedan();for(let i=0;i<3&&ubrzano();i++)jedan()}}
 const s=tres*D*.6;crtajSvijet(g,P,cam,cv.width,cv.height,T,{tx:s?nas(-s,s):0,ty:s?nas(-s,s):0,bezNatpisa:nacin=='demo'});if(!hud.hidden)hudOsvj()}
let bioMoj=false; // je li prošli korak bio ljudski potez; čim hitac krene, kamera opet prati
function jedan(){T+=1000/60;const moj=covjek();if(bioMoj&&!moj&&P.faza=='let')pan=null;bioMoj=moj;
 if(moj){if(mis.novo&&!P.puni){mis.novo=false;const m=uSvijet(mis.x,mis.y),t=P.akt;if(P.oruzje==OI.zracni)P.cilj=cl(m.x,20,W-20);else if(ORUZJA[P.oruzje].tocka)P.tocka=m;else{const cx=t.x,cy=t.y-17*t.s;if(Math.abs(m.x-cx)>4)t.sm=m.x>cx?1:-1;t.el=cl(Math.atan2(cy-m.y,Math.abs(m.x-cx))/RAD,-35,90)}}
  if(P.oruzje==OI.zracni&&P.cilj==null)P.cilj=cl(P.akt.x+P.akt.sm*400,20,W-20);if(ORUZJA[P.oruzje].tocka&&!P.tocka){const x=cl(P.akt.x+P.akt.sm*110,20,W-20);P.tocka={x,y:tloKod(P,x,P.akt.y-12)}}if(P.oruzje==OI.laser&&!P.meta?.ziv){P.meta=najblizi(P,P.akt);if(P.meta)P.akt.sm=P.meta.x>P.akt.x?1:-1}}
 else if(josVodi()&&misVodi)P.navod=uSvijet(mis.x,mis.y);
 korak(P);dogadaji();korakCest(P);kamera();tres=tres>.3?tres*.88:0;motor(P.kamVozi&&P.konvoj||P.vozi&&!P.akt?.pj,P.konvoj?52:P.sef?85:P.akt?.gorivo>0?62:40);
 if(P.vozi&&Math.random()<(P.akt.pj?.08:.3))cest(P.akt.x-P.akt.sm*18,P.akt.y-3,-P.akt.sm*nas(.2,.9),-nas(.2,.7),nas(18,34),nas(3,6),'#e9dfc8',{st:1,dim:1});
 for(const t of P.tenkovi){if(t.trz)t.trz=t.trz>.05?t.trz*.88:0;if(t.zbT&&--t.zbT==0){natpis(t.x+nas(-8,8),t.y-62,'-'+Math.max(1,Math.round(t.zbroj)),'#fff');t.zbroj=0}}
 for(const p of P.prj)if(!p.kopa&&!p.miruje&&!p.met&&P.svjez!=null&&Math.random()<.6)cest(p.x,p.y,0,0,nas(16,30),p.dijete?2.5:4,ORUZJA[p.o].vatre?'#ff8427':'#f4f0ff',{st:1,dim:1});
 if(cekaj&&--cekaj==0)nacin=='demo'?demo():krajPartije()}

/* ---------- unos ---------- */
const TIP={ArrowLeft:'lijevo',KeyA:'lijevo',ArrowRight:'desno',KeyD:'desno',ArrowUp:'gore',KeyW:'gore',ArrowDown:'dolje',KeyS:'dolje'};
const uzmi=i=>{if(!covjek()||P.puni||P.ekipe[P.akt.e].zal[i]<=0||!oruzjaZa(P.akt).includes(i))return;P.oruzje=i;P.cilj=P.tocka=null;mis.novo=(i==OI.zracni||ORUZJA[i].tocka)&&mis.x>0;ton(600,700,.05,.1,'triangle');oruzjaHud()};
// klik na drugog neprijatelja samo ga označi, ne ispaljuje
function oznaci(m){const q=ziviE(P,1-P.akt.e).find(q=>Math.hypot(q.x-m.x,q.y-14*q.s-m.y)<34);if(!q||q==P.meta)return false;P.meta=q;mis.novo=false;P.akt.sm=q.x>P.akt.x?1:-1;if(P.akt.el<20)P.akt.el=45;ton(900,1300,.1,.15,'triangle');return true}
function okini(){if(!covjek()||P.svjez<12||P.akt.zrak)return;const o=ORUZJA[P.oruzje];if(o.odmah){if(!pucaj(P,0)&&o.tocka){poruka(o.id=='nasip'?'Ovdje nasip ne može stati':'Ovdje nema mjesta');ton(200,140,.15,.2)}}else if(!P.puni){P.puni=true;P.nab=0;mis.novo=false}}
const pusti=()=>{if(P?.puni&&covjek())P.akt.zrak?P.puni=false:pucaj(P,Math.max(3,P.nab))};
addEventListener('keydown',e=>{if(nacin=='demo'||e.target.tagName=='INPUT')return;if(e.code=='Escape'||e.code=='KeyP'){e.preventDefault();if(P.faza!='kraj')pauza?nastavi():stani();return}
 if(pauza||!ov.hidden)return;const u=P.ulaz;u.fino=e.shiftKey;if(e.code in TIP){e.preventDefault();const k=TIP[e.code];if(josVodi()){u[k]=true;misVodi=false;P.navod=null;return}if(!covjek())return;
   if(P.oruzje==OI.zracni&&(k=='gore'||k=='dolje')){if(!e.repeat)P.avSm*=-1;return}
   if(ORUZJA[P.oruzje].tocka&&!P.jet&&(k=='gore'||k=='dolje')){if(!e.repeat)P.oblik=P.oblik?0:1;return}u[k]=true;u.tipk=true;mis.novo=false;if(k=='lijevo'||k=='desno')pan=null;return}
 if(e.repeat){if(e.code=='Space'||e.code=='Tab')e.preventDefault();return}
 if(e.code=='Space'||e.code=='Enter'){e.preventDefault();drzi=e.code=='Space'&&!covjek();okini()}
 else if(/^(Digit|Numpad)\d$|^Key[RTFGHJ]$/.test(e.code)){const i=covjek()?oruzjaZa(P.akt).find(i=>ORUZJA[i].k==e.code.slice(-1)):null;if(i!=null)uzmi(i)}
 else if(e.code=='Tab'||e.code=='KeyE'||e.code=='KeyQ'){e.preventDefault();if(!covjek())return;const l=oruzjaZa(P.akt);let i=l.indexOf(P.oruzje);const s=e.code=='KeyQ'||e.shiftKey?l.length-1:1;do i=(i+s)%l.length;while(P.ekipe[P.akt.e].zal[l[i]]<=0);uzmi(l[i])}
 else if(e.code=='KeyM')cijelaKarta()});
addEventListener('keydown',e=>{if(nacin!='demo'&&!pauza&&ov.hidden&&(e.key=='+'||e.key=='-')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();zumiraj(e.key=='+'?1.15:1/1.15)}});
addEventListener('keyup',e=>{if(e.code=='Space')drzi=false;P.ulaz.fino=e.shiftKey;if(e.code in TIP)P.ulaz[TIP[e.code]]=false;if(e.code=='Space'||e.code=='Enter')pusti()});
// držani Enter ne smije sam preskakati zaslone
ov.addEventListener('keydown',e=>{if(e.repeat&&e.key=='Enter')e.preventDefault()});
addEventListener('blur',()=>{drzi=false;if(!P)return;P.ulaz={};if(nacin!='demo'&&!pauza&&P.faza!='kraj'&&ov.hidden){P.puni=P.ekipe[P.akt?.e??0].ai!=null&&P.puni;P.nab=P.puni?P.nab:0;stani()}});
let vuce=null;
cv.addEventListener('pointermove',e=>{if(vuce){pan={x:vuce.cx-(e.clientX-vuce.x)*devicePixelRatio/cam.z,y:vuce.cy-(e.clientY-vuce.y)*devicePixelRatio/cam.z};return}if(Math.hypot(e.clientX-mis.x,e.clientY-mis.y)>2){misVodi=true;mis={x:e.clientX,y:e.clientY,novo:covjek()&&!P.puni}}});
cv.addEventListener('pointerdown',e=>{if(nacin=='demo'||pauza)return;cv.focus();cv.setPointerCapture(e.pointerId);if(e.button==0){mis={x:e.clientX,y:e.clientY,novo:mis.novo};if(P.oruzje==OI.zracni&&covjek())P.cilj=cl(uSvijet(e.clientX,e.clientY).x,20,W-20);if(covjek()&&ORUZJA[P.oruzje].tocka)P.tocka=uSvijet(e.clientX,e.clientY);if(P.oruzje==OI.laser&&covjek()&&oznaci(uSvijet(e.clientX,e.clientY)))return;okini()}else vuce={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y}});
addEventListener('pointerup',e=>{if(e.button==0)pusti();else vuce=null});cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();if(nacin!='demo'&&!pauza&&e.deltaY)zumiraj(Math.exp(-cl(e.deltaMode?e.deltaY*33:e.deltaY,-120,120)*.0012),e.clientX,e.clientY)},{passive:false});
$('or').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!b.disabled){e.preventDefault();uzmi(+b.dataset.o)}});
$('or').addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b)opisi(+b.dataset.o)});$('or').addEventListener('pointerleave',()=>P.akt&&opisi());
$('pz').onclick=()=>stani();
$('zum').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.dataset.z?zumiraj(+b.dataset.z):cijelaKarta()});
// klik ili povlačenje po maloj karti pomiče pogled
{const gl=e=>{const r=$('karta').getBoundingClientRect();if(!rucno){zum=cam.z/mjere().osn;rucno=true}cijela=false;pan={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};$('karta').addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();$('karta').setPointerCapture(e.pointerId);gl(e)});$('karta').addEventListener('pointermove',e=>{if(e.buttons&1)gl(e)})}

/* ---------- izbornici ---------- */
const pokreni=(cfg,n)=>{cfgZ=cfg;nacin=n;cijela=rucno=false;P=novaPartija(cfg);obojiTeren(P);C.length=0;pauza=false;ak=0;cekaj=0;zum=1;pan=prati=null;cam.cx=cam.cy=null;stari='';$('e0').k=$('e1').k=null;if(n!='demo'){ov.hidden=true;hud.hidden=false;cv.focus()}};
function demo(){pokreni({tema:Math.random()*5|0,seme:Math.random()*1e6|0,zrak:2,ekipe:[{ime:'',ai:1.7,n:3,pj:1},{ime:'',ai:1.7,n:3,pj:1}]},'demo');hud.hidden=true}
function prikazi(html,kl=''){motor(false);ov.hidden=false;ov.className=kl;ov.innerHTML=html;ov.scrollTop=0;(ov.querySelector('.go')||ov.querySelector('button'))?.focus({preventScroll:true})}
const NASLOV='<div id="nas"><h1>Prebačaj</h1><p>Tenkovi, vjetar i malo geometrije</p></div>';
const zvukT=()=>st.snd?'Zvuk: uključen':'Zvuk: isključen';
function glavni(){if(nacin!='demo'||!P)demo();pauza=false;const n=Object.keys(st.kamp).length;prikazi(NASLOV+`<div id="pl"><button class="go" data-a="kamp">Kampanja</button><p style="text-align:center">${n?`Osvojeno ${n} od 20 bitaka`:'20 bitaka, od kukuruzišta do mora'}</p><button data-a="protiv">Protiv računala</button><button data-a="dvoje">Dva igrača na istom računalu</button><button data-a="upute">Kako se igra</button><div class="r"><button data-a="zvuk">${zvukT()}</button><a href="../index.html">Sve igre</a></div></div>`)}
const izbor=(ime,k,l)=>`<fieldset><legend>${ime}</legend><div>${l.map(([v,t])=>`<button data-k="${k}" data-v="${v}" class="${st[k]==v?'sel':''}" aria-pressed="${st[k]==v}">${t}</button>`).join('')}</div></fieldset>`;
let dvoje=false;
function postavke(d=dvoje){dvoje=d;const im=(i,b)=>`<label class="ime" style="--b:${b}">${i?'Plava ekipa':'Crvena ekipa'}<input id="ime${i}" maxlength="14" autocomplete="off" value="${esc(st.imena[i])}"></label>`;
 prikazi(`<div id="pl" class="sir"><h2>${d?'Dva igrača':'Protiv računala'}</h2>${d?`<div class="r">${im(0,'var(--crv)')}${im(1,'var(--pla)')}</div>`:izbor('Računalo cilja','tez',[[0,'Slabo'],[1,'Dobro'],[2,'Odlično']])}
 <fieldset><legend>Teren</legend><div class="ter">${[-1,0,1,2,3,4].map(i=>`<button data-k="tema" data-v="${i}" class="${st.tema==i?'sel':''}" aria-pressed="${st.tema==i}"><canvas width="240" height="112" data-t="${i}"></canvas>${i<0?'Nasumično':TEME[i].n}</button>`).join('')}</div></fieldset>
 <div class="r" style="align-items:end">${izbor('Tenkova po ekipi','n',[1,2,3,4].map(i=>[i,i]))}${izbor('Zračnih napada po ekipi','zrak',[[0,'Bez'],[1,1],[2,2]])}</div>
 <div class="pje"><label><input type="checkbox" id="pj" ${st.pj?'checked':''}><span><b>Igraj s pješadijom</b> Vojnici s puškom, bombama, dinamitom i jet-packom.</span></label><div id="pjn" ${st.pj?'':'hidden'}>${izbor('Vojnika po ekipi','pjn',[[1,1],[2,2]])}</div></div>
 <div class="r"><button data-a="glavni">Natrag</button><button class="go" data-a="kreni" style="flex:2">U borbu</button></div></div>`,'sam');
 for(const c of ov.querySelectorAll('canvas')){const i=+c.dataset.t,k=c.getContext('2d');if(i<0){TEME.forEach((m,j)=>{k.fillStyle=m.nebo[0];k.fillRect(j*48,0,48,112);k.fillStyle=m.trava;k.fillRect(j*48,60-j%2*14,48,112);k.fillStyle=`rgb(${m.zem})`;k.fillRect(j*48,68-j%2*14,48,112)});continue}
  const m=TEME[i],q=k.createLinearGradient(0,0,0,80);q.addColorStop(0,m.nebo[0]);q.addColorStop(1,m.nebo[1]);k.fillStyle=q;k.fillRect(0,0,240,112);const Q={T:mala(i)};for(let x=0;x<240;x++){const y=Q.T[x];k.fillStyle=`rgb(${m.zem})`;k.fillRect(x,y,1,112);k.fillStyle=m.trava;k.fillRect(x,y,1,7)}k.fillStyle=m.voda;k.fillRect(0,102,240,10)}}
const mC={};function mala(i){if(mC[i])return mC[i];const Q={T:new Uint8Array(W*H)};teren(Q,i,slucaj(40+i));return mC[i]=Array.from({length:240},(_,x)=>Math.min(200,tlo(Q,x*W/240,0)*.135-24))}
const zv=(n,v='')=>`<span class="zv ${v}" role="img" aria-label="Zvjezdica: ${n} od 3">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const otkljucana=i=>i==0||st.kamp[i-1]>0;
const dokle=()=>{let i=0;while(i<19&&otkljucana(i+1))i++;return i},slobodno=()=>Object.values(st.kamp).reduce((a,b)=>a+b,0)-potroseno(st.rad);
const uBitku=i=>pokreni(bitkaCfg(i,st.rad,dokle(),st.kt),'kamp'),zvj=n=>`<span class="cij">${n}<i></i></span>`;
function radionica(f){const s=slobodno();prikazi(`<div id="pl" class="sir"><div class="rnas"><h2>Radionica</h2><span>Slobodno ${zvj(s)}</span></div><p>Zvjezdice iz kampanje ulažeš u svoju ekipu. Vrijedi samo u kampanji, a sve možeš besplatno vratiti i rasporediti drukčije.</p><div class="rad">${RADIONICA.map(x=>{const r=st.rad[x.id]||0,c=x.c[r];return`<div><p><b>${x.n}</b><br>${x.o}</p><span class="raz" role="img" aria-label="Razina ${r} od ${x.c.length}">${x.c.map((_,i)=>`<i class="${i<r?'on':''}"></i>`).join('')}</span><button data-r="${x.id}" ${c&&c<=s?'':'disabled'} aria-label="${x.n}${c?', cijena '+c:', puno'}">${c?zvj(c):'Puno'}</button></div>`}).join('')}</div><div class="r"><button data-a="kamp">Natrag</button><button data-a="vrati" ${potroseno(st.rad)?'':'disabled'}>Vrati sve zvjezdice</button></div></div>`,'sam');(f&&ov.querySelector(`[data-r="${f}"]:not(:disabled)`)||ov.querySelector('[data-a=kamp]')).focus({preventScroll:true})}
function kampanja(){prikazi(`<div id="pl" class="sir"><h2>Kampanja</h2><p>Pobjeda nosi jednu zvjezdicu, dvije ako izgubiš najviše jedan tenk, tri ako ih sačuvaš sve.</p>${izbor('Energija protivnika','kt',[[0,'Lakša (20% manje)'],[1,'Normalna'],[2,'Teža (20% više)']])}<div class="bit">${BITKE.map((b,i)=>`<button data-b="${i}" style="--b:${TEME[b[2]].sl[1]}" ${otkljucana(i)?'':'disabled'}><span>${i+1}. ${b[0]}</span>${zv(st.kamp[i]||0)}</button>`).join('')}</div><div class="r"><button data-a="glavni">Natrag</button><button data-a="rad" class="go">Radionica ${zvj(slobodno())}</button></div></div>`,'sam');const b=[...ov.querySelectorAll('[data-b]:not(:disabled)')].pop();b.focus()}
function bitka(i){const b=BITKE[i],o=b[6]||{},n=b[3]+(st.rad.tenk||0),nv=novoU(i),no=nv&&ORUZJA[OI[nv]];prikazi(`<div id="pl"><h2>${b[0]}</h2><p>${b[1]}</p><p><b>${TEME[b[2]].n}.</b> ${n} ${n>4?'tvojih tenkova':'tvoja tenka'} protiv ${b[4]}.${o.div?` ${o.div} ima ${Math.round(o.divHp*TEZINE[st.kt])} energije.`:''}</p>${o.cilj?`<p class="zad"><b>Zadatak.</b> ${opisZadatka(o.cilj)}</p>`:''}${SEFOVI[o.div]?`<p class="zad"><b>${SEFOVI[o.div].n}.</b> ${SEFOVI[o.div].o}</p>`:''}${no?`<p class="nov">${ikona(OI[nv])}<span><b>Novo: ${no.n}.</b> ${no.o}</span></p>`:''}<button class="go" data-i="${i}">U borbu</button><button data-a="kamp">Natrag</button></div>`,'sam')}
function upute(){prikazi(`<div id="pl" class="sir upu"><h2>Kako se igra</h2><p>Ekipe se izmjenjuju. U 45 sekundi dovezi se na mjesto, naciljaj i pucaj jednom. Pobjeđuje ekipa kojoj na kraju nešto ostane.</p>
 <div class="tip"><kbd>← →</kbd><span>Vožnja, dok ima goriva</span><kbd>↑ ↓</kbd><span>Kut cijevi, uz Shift sporije i preciznije. Možeš ciljati i mišem.</span><kbd>Razmak ili lijeva tipka miša</kbd><span>Drži za snagu, pusti za hitac. Bijela crta na mjeraču pokazuje prošlu snagu tog tenka, a točkice na karti putanju tog hica.</span><kbd>Brojke i slova na traci, Q, E</kbd><span>Izbor oružja</span><kbd>Kotačić ili + i −</kbd><span>Zum. Desnom tipkom ili po maloj karti pomičeš pogled, a M pokazuje cijelu kartu.</span><kbd>Razmak dok igra računalo</kbd><span>Drži za ubrzanje</span><kbd>Esc</kbd><span>Pauza</span></div>
 ${[[0,0,'Oružja tenka'],[0,1,'Pomagala tenka'],[1,0,'Oružja vojnika'],[1,1,'Pomagalo vojnika']].map(([v,m,n])=>`<h3>${n}</h3><div class="oru">${oruzjaZa({pj:v}).filter(i=>!!ORUZJA[i].pom==!!m).map(i=>`<p>${ikona(i)}<span><b>${ORUZJA[i].n}.</b> ${ORUZJA[i].o}</span></p>`).join('')}</div>`).join('')}
 <p>Vojnik je manja meta, ima 50 energije i penje se uz strminu na kojoj tenk stane. Uključuje se kvačicom prije partije, a u kampanji ga nema.</p><p>U kampanji oružja stižu jedno po jedno, i tebi i protivniku. Neke bitke imaju zadatak, a šefovi poseban potez koji najave iznad tenka. Zvjezdice trošiš u radionici.</p><p>Štit i jet-pack ne troše potez, a nasip i teleporter troše.</p>
 <p>Vjetar nosi granate, ali ne i avionske bombe. Tenk koji padne u vodu je izgubljen. Crvene bačve eksplodiraju od pogotka ili vatre i pale jedna drugu. Sanduci s padobranom daju energiju ili streljivo. Nakon dvanaest krugova voda počinje rasti.</p><button data-a="${nacin=='demo'?'glavni':'pauza'}" class="go">U redu</button></div>`,'sam')}
function stani(){pauza=true;drzi=false;P.ulaz={};if(covjekPuni())P.puni=false;prikazi(`<div id="pl"><h2>Pauza</h2><button class="go" data-a="nastavi">Nastavi</button><button data-a="opet">Počni ispočetka</button><button data-a="upute">Kako se igra</button><button data-a="zvuk">${zvukT()}</button><button data-a="glavni">Izađi u izbornik</button></div>`,'sam')}
const covjekPuni=()=>P.puni&&P.akt&&P.ekipe[P.akt.e].ai==null;
function nastavi(){pauza=false;ov.hidden=true;ak=0;P.nab=P.puni?P.nab:0;cv.focus()}
function krajPartije(){const p=P.pobjednik,b=P.cfg.bitka,e=P.ekipe;let nas,ex='',gl=['opet','Igraj ponovno'];
 if(b!=null){const izg=P.tenkovi.filter(t=>t.e==0&&!t.obj&&!t.ziv).length,z=p==0?izg==0?3:izg==1?2:1:0;nas=z?'Bitka je dobivena':'Bitka je izgubljena';ex=(P.razlog?`<p>${P.razlog}</p>`:'')+(z?zv(z,'vel'):'<p>Ista bitka, isti teren. Sad znaš gdje stoje.</p>');if(z){st.kamp[b]=Math.max(st.kamp[b]||0,z);spremi();if(b<19)gl=['dalje','Sljedeća bitka'];else ex+='<p>To je bila zadnja bitka. More je opet mirno.</p>'}}
 else nas=p<0?'Neriješeno':nacin=='pc'?p==0?'Pobjeda!':'Računalo je pobijedilo':'Pobjeda: '+esc(e[p].ime);
 const t=p==0||(p==1&&nacin=='dvoje');if(t)[523,659,784,1047].forEach((f,i)=>ton(f,f,.22,.2,'triangle',i*.13));else[330,294,247].forEach((f,i)=>ton(f,f*.97,.3,.2,'triangle',i*.2));
 prikazi(`<div id="pl"><h2>${nas}</h2>${ex}<table><thead><tr><th></th><th>${esc(e[0].ime)}</th><th>${esc(e[1].ime)}</th></tr></thead><tbody><tr><td>Šteta</td>${e.map(x=>`<td>${Math.round(x.steta)}</td>`).join('')}</tr><tr><td>Hitaca</td>${e.map(x=>`<td>${x.hitaca}</td>`).join('')}</tr><tr><td>Preživjelo</td>${e.map((x,i)=>`<td>${borci(P,i).length}</td>`).join('')}</tr></tbody></table><button class="go" data-a="${gl[0]}">${gl[1]}</button>${gl[0]=='dalje'?'<button data-a="opet">Ponovi bitku</button>':''}${b!=null?'<div class="r"><button data-a="kampIz">Sve bitke</button><button data-a="radIz">Radionica '+zvj(slobodno())+'</button></div>':''}<button data-a="glavni">Izbornik</button></div>`,'sam')}
const cfgBrza=()=>({tema:st.tema<0?Math.random()*5|0:+st.tema,seme:Math.random()*1e9|0,zrak:+st.zrak,ekipe:dvoje?[0,1].map(i=>({ime:st.imena[i],ai:null,n:+st.n,pj:st.pj?+st.pjn:0})):[{ime:'Ti',ai:null,n:+st.n,pj:st.pj?+st.pjn:0},{ime:'Računalo',ai:+st.tez,n:+st.n,pj:st.pj?+st.pjn:0}]});
const uzmiImena=()=>{for(const i of[0,1]){const x=$('ime'+i);if(x)st.imena[i]=x.value.trim()||['Crveni','Plavi'][i]}spremi()};
ov.addEventListener('change',e=>{if(e.target.id=='pj'){st.pj=e.target.checked;$('pjn').hidden=!st.pj;spremi()}});
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;zvukOn();const d=b.dataset;
 if(d.k){uzmiImena();st[d.k]=+d.v;spremi();for(const x of ov.querySelectorAll(`[data-k="${d.k}"]`)){const s=x==b;x.classList.toggle('sel',s);x.setAttribute('aria-pressed',s)}return}
 if(d.b)return bitka(+d.b);if(d.i)return uBitku(+d.i);
 if(d.r){const x=RADIONICA.find(x=>x.id==d.r),r=st.rad[d.r]||0;if(x.c[r]<=slobodno()){st.rad[d.r]=r+1;spremi();ton(420,900,.18,.2,'triangle')}return radionica(d.r)}
 switch(d.a){case'kamp':kampanja();break;case'kampIz':demo();kampanja();break;case'rad':radionica();break;case'radIz':demo();radionica();break;case'vrati':st.rad={};spremi();radionica();break;case'protiv':postavke(false);break;case'dvoje':postavke(true);break;case'upute':upute();break;case'pauza':stani();break;case'nastavi':nastavi();break;
  case'glavni':uzmiImena();glavni();break;case'zvuk':st.snd=!st.snd;spremi();zvukOn();b.textContent=zvukT();break;
  case'kreni':uzmiImena();pokreni(cfgBrza(),dvoje?'dvoje':'pc');break;case'dalje':{const n=P.cfg.bitka+1;demo();bitka(n);break}
  case'opet':P.cfg.bitka!=null?uBitku(P.cfg.bitka):pokreni({...cfgZ,seme:Math.random()*1e9|0},nacin);break}});
demo();glavni();requestAnimationFrame(okvir);
