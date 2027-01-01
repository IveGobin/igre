'use strict';
/* Šaka i olovo: dodir, tipkovnica, zvuk, izbornik i petlja */
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d',{alpha:false}),KEY='saka-i-olovo',BR=RAZINE.length;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// zv: zvjezdice kao bitovi (1 prolaz, 2 bez izgubljenog života, 4 niz), gr: zadnja otvorena razina, pad: porazi zaredom
const st=Object.assign({snd:true,glz:true,tez:'norm',jun:'vito',zv:[],naj:[],pad:[],gr:0,vid:0,puni:true},(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{}})()||{});if(!TEZINE[st.tez])st.tez='norm';if(!JUNACI[st.jun])st.jun='vito';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}},brZ=m=>(m&1)+(m>>1&1)+(m>>2&1),zvj=m=>[1,2,4].map(b=>m&b?'★':'<s>★</s>').join('');

/* ---------- zvuk ---------- */
let ac,nb,izl,gl,gf;const zad={},sess=()=>{try{navigator.audioSession.type=st.snd?'playback':'auto'}catch{}};
function wake(){if(!st.snd)return;try{if(!ac){sess();ac=new(window.AudioContext||window.webkitAudioContext)();izl=ac.createDynamicsCompressor();izl.connect(ac.destination);gl=ac.createGain();gl.gain.value=.55;gf=ac.createBiquadFilter();gf.type='lowpass';gf.frequency.value=900;gf.Q.value=5;gf.connect(gl);gl.connect(izl);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!='running')ac.resume().catch(()=>{})}catch{}}
for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
function ton(f,f2,t,d,v,type='square',kamo=izl){const n=ac.currentTime+t,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);o.connect(a).connect(kamo);o.start(n);o.stop(n+d)}
function sum(t,d,v,f,f2,tip='lowpass',kamo=izl){const n=ac.currentTime+t,s=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type=tip;q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0005,n+d);s.connect(q).connect(a).connect(kamo);s.start(n,Math.random()*.4);s.stop(n+d)}
const niz=(f,k,v=.08,type)=>f.forEach((x,i)=>ton(x,x*1.002,i*k,.2,v,type));
const ZV={pog:e=>{if(e.src=='metak'){sum(0,.05,.1,3000,700);return}sum(0,e.jako?.16:.09,e.jako?.42:.3,e.jako?1500:2200,160);ton(e.jako?170:220,50,0,e.jako?.2:.1,.24,'sine');if(e.rob)ton(900,500,0,.08,.05)},mah:()=>sum(0,.11,.09,900,2600,'bandpass'),
 puc:e=>({P:()=>{sum(0,.09,.14,4200,500);ton(420,90,0,.07,.07)},B:()=>{sum(0,.06,.12,3600,600);ton(300,90,0,.05,.05)},S:()=>{sum(0,.24,.3,2600,200);ton(150,40,0,.16,.16,'sine')},L:()=>ton(1700,260,0,.18,.07,'sawtooth'),O:()=>sum(0,.13,.07,900,300),R:()=>{sum(0,.35,.18,700,2200,'bandpass');ton(130,60,0,.2,.12,'sine')}})[e.k](),npuc:()=>{sum(0,.08,.09,2200,400);ton(260,110,0,.08,.05)},skljoc:()=>ton(1200,800,0,.04,.05),prazno:()=>niz([500,330],.07,.06),
 buum:e=>{const r=e.r||20;sum(0,.25+r*.009,Math.min(.5,.2+r*.006),1300,60);ton(120,28,0,.35,.3,'sine')},rafal:()=>sum(0,.09,.12,2500,300),tres:e=>{ton(90,34,0,e.jako?.4:.16,e.jako?.4:.2,'sine');sum(0,.12,e.jako?.3:.12,600,100)},tink:()=>{ton(1900,1500,0,.07,.05);ton(2600,2300,0,.05,.03)},stit:()=>{sum(0,.3,.25,5000,600);niz([1600,1100,700],.04,.05)},lom:()=>sum(0,.2,.25,1900,250),tup:()=>sum(0,.07,.14,1200,200),
 au:()=>{ton(300,110,0,.2,.13,'sawtooth');sum(0,.12,.25,1300,150)},mrtav:()=>niz([330,247,196,131],.12,.1,'sawtooth'),skok:()=>ton(200,420,0,.11,.05),dolje:()=>sum(0,.06,.1,500,100),hvat:()=>sum(0,.08,.14,800,300),baci:()=>sum(0,.2,.14,500,1900,'bandpass'),nbaci:()=>ton(300,620,0,.14,.04),juris:()=>sum(0,.4,.16,300,1200,'bandpass'),zraka:()=>{ton(90,140,.1,.5,.14,'sawtooth');ton(1400,900,.1,.45,.03)},torp:()=>sum(0,.4,.16,900,200),
 jelo:()=>niz([523,659,784],.06,.09),uzmi:()=>niz([392,523,784,1047],.05,.08),novac:()=>niz([988,1319],.07,.07),bijes:()=>{ton(110,880,0,.45,.14,'sawtooth');sum(0,.5,.2,300,4000)},vrti:()=>sum(0,.14,.2,1400,300),val:()=>{ton(80,26,0,.6,.45,'sine');sum(0,.6,.45,1800,70)},zivot:()=>niz([392,523,659,784],.07,.09),dalje:()=>niz([784,1047],.12,.06),najava:()=>ton(880,880,0,.06,.03),para:()=>sum(0,1,.14,5000,2500,'highpass'),struja:()=>{ton(110,100,0,.7,.07,'sawtooth');sum(0,.6,.05,6000,4000,'highpass')},truba:()=>{ton(392,392,0,.28,.09,'sawtooth');ton(494,494,0,.28,.07,'sawtooth');ton(392,392,.36,.5,.09,'sawtooth')},sefulaz:()=>niz([147,139,131,123],.17,.13,'sawtooth'),sef:()=>niz([110,220,440,880],.09,.09,'sawtooth'),pobjeda:()=>[[523,0],[523,.13],[523,.26],[698,.4],[880,.62],[784,.84],[1047,1.06]].forEach(([f,t])=>{ton(f,f,t,.26,.08);ton(f/2,f/2,t,.26,.08,'triangle')}),kraj:()=>niz([330,294,262,196],.2,.09,'sawtooth'),klik:()=>ton(620,820,0,.05,.04)};
const sfx=(k,e={})=>{if(!st.snd||!ac||ac.state!='running'||!ZV[k])return;const n=ac.currentTime;if(n-(zad[k]??-1)<.04)return;zad[k]=n;ZV[k](e)};
/* glazba: bas u šesnaestinkama, bubanj i melodija; svaki grad ima svoj ton, hod akorda i tempo */
const HOD=[[0,-4,3,-2],[0,0,-5,-2],[0,3,-2,5],[0,-4,-7,-2],[0,1,-4,-2]],MOL=[0,3,5,7,10,12,15,17];let mz=null;
function novaGlazba(i){const r=slucaj(700+i*13),mot=[];let q=3;for(let k=0;k<32;k++){q=cl(q+Math.floor(r()*5)-2,0,7);mot.push(r()<.52?q:-1)}mz={i:0,n:0,g:RAZINE[i].g,k:[55,49,61.7,52,46.2][RAZINE[i].g],mot,b:[0,0,12,0,0,7,12,10].map(x=>r()<.2?0:x)}}
function sviranje(){if(!mz||!st.glz||!st.snd||!ac||ac.state!='running')return;const M=mz,s=G?.E.some(e=>e.V.boss),kor=60/([112,116,124,120,128][M.g]+(s?14:0))/4;if(M.n<ac.currentTime)M.n=ac.currentTime+.05;while(M.n<ac.currentTime+.18){const d=M.n-ac.currentTime,i=M.i,tk=HOD[M.g][(i>>5)%4],f=x=>M.k*2**((x+tk)/12);
  ton(f(M.b[i%8]),f(M.b[i%8]),d,kor*1.1,.17,'sawtooth',gf);if(i%8==0||s&&i%8==6)ton(130,38,d,.16,.32,'sine',gl);if(i%8==4)sum(d,.16,.2,5200,900,'lowpass',gl);if(i%2==0)sum(d,.03,.05,9000,8000,'highpass',gl);
  const m=M.mot[i%32];if(m>=0&&i%256>63){ton(M.k*8*2**(MOL[m]/12),M.k*8*2**(MOL[m]/12),d,kor*2,.035,'square',gl);ton(M.k*8.03*2**(MOL[m]/12),M.k*8.03*2**(MOL[m]/12),d,kor*2,.025,'sawtooth',gl)}M.i++;M.n+=kor}}
function zvukGumb(){const b=$('snd');b.setAttribute('aria-pressed',!!st.snd);b.querySelector('.s1').style.display=st.snd?'':'none';b.querySelector('.s0').style.display=st.snd?'none':''}
function zvuk(){st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();zvukGumb()}$('snd').onclick=zvuk;

/* ---------- prozori ---------- */
function dlg(html,btn,zatvori){const d=$('dlg'),f=$('df');f.innerHTML=html+`<div class="gmb">${btn.map(([t,,g],i)=>`<button value="${i}" class="${g?'go':''}">${t}</button>`).join('')}</div>`;for(const k of f.querySelectorAll('canvas'))ikona(k);
 d.onclose=()=>{const v=d.returnValue;d.returnValue='';pusti();if(v!==''&&btn[+v])btn[+v][1]?.();else zatvori?.()};if(!d.open)d.showModal();f.scrollTop=0;d.focus()}
function ikona(k){const c=k.getContext('2d'),[a,s]=k.dataset.c.split(':');k.width=k.height=132;c.scale(3,3);if(a=='dar'){c.translate(22,s=='h'?26:22);c.scale(1.25,1.25);dar(c,s,1,0)}else if(a=='vr'){c.translate(20,43);const V=VRSTE[s];if('lt'.includes(s))stroj(c,{k:s,dir:1,V,vx:0},0);else{c.scale(.56,.56);const K=IZGLED[s];lik(c,Array.isArray(K)?K[0]:K,ST.stoj,{dir:1,t:0,or:(Array.isArray(K)?K[0]:K).oru,stit:1})}}}
const red=(c,t)=>`<div class="red"><canvas data-c="${c}"></canvas><p>${t}</p></div>`;
const NOVI={p:'<b>Strijelac</b> puca niz svoju crtu. Makni se gore ili dolje.',n:'<b>Nožar</b> skoči naprijed. Pričekaj da promaši.',d:'<b>Bačva</b> juriša. Izmakni se i opalit će glavom u rub.',b:'<b>Bombaš</b> gađa crveni krug. Izađi iz njega.',s:'<b>Štitonoša</b> zaustavlja metke. Razbij štit šakama.',k:'<b>Mačka</b> ti skače na glavu.',l:'<b>Dron</b> se skida pucanjem ili nogom iz skoka.',r:'<b>Limeni</b> ne posustaje. Kad mu oči zasjaje, bježi s crte.',t:'<b>Kupola</b> puca u tri smjera. Priđi joj između rafala.'};
const pomoc=z=>dlg(`<h2>Kako se igra</h2>${red('dar:B','<b>Šake pune oružje.</b> Svaki udarac vraća naboje, zato miješaj oboje.')}${red('vr:m','Drži <b>Udarac</b> za niz od četiri udarca. Uđi u protivnika pa ga uhvatiš: udarac je koljeno, skok ga baca.')}${red('dar:h','Razbijaj sanduke i gađaj leteće pošiljke. U njima su oružje i hrana.')}<p>U skoku pritisni udarac za nogu. Trči ako dulje držiš isti smjer. Kad se napuni crvena traka, <b>Bijes</b> čisti sve oko tebe.</p><p class="tk">Tipkovnica: strelice, <kbd>J</kbd> udarac, <kbd>K</kbd> pucanj, <kbd>razmak</kbd> skok, <kbd>L</kbd> bijes, <kbd>P</kbd> pauza.</p>`,[['Kreni',z,1]],z);
function postavke(z){const I=(k,n,v)=>`<b>${n}</b><div class="izb">${v.map(([a,t])=>`<button type="button" data-k="${k}" data-v="${a}" aria-pressed="${String(st[k])==a}">${t}</button>`).join('')}</div>`;
 dlg(`<h2>Postavke</h2>${I('tez','Težina, vrijedi od sljedeće razine',Object.entries(TEZINE).map(([k,t])=>[k,t.n]))}${I('glz','Glazba',[['true','Svira'],['false','Tiho']])}${document.documentElement.requestFullscreen?I('puni','Cijeli ekran na mobitelu',[['true','Da'],['false','Ne']]):''}`,[['Gotovo',z,1]],z);
 for(const b of $('df').querySelectorAll('.izb button'))b.onclick=()=>{const{k,v}=b.dataset;st[k]=v=='true'?true:v=='false'?false:v;save();for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x==b);if(!G)izbornik()}}
const klasa=document.documentElement.classList,nacin=k=>klasa.toggle('tipke',k);nacin(!(navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches));
addEventListener('pointerdown',e=>{if(e.pointerType=='touch'&&klasa.contains('tipke')){nacin(false);velicina()}},true);

/* ---------- izbornik ---------- */
function izbornik(){const gotovo=st.gr==BR-1&&st.zv[BR-1],s=st.gr,uk=st.zv.reduce((a,m)=>a+brZ(m||0),0);
 $('start').textContent=gotovo?'Igraj ispočetka':s?`${s+1}. ${RAZINE[s].n}`:'Kreni u Pulu';$('start').onclick=()=>kreni(gotovo?0:s);$('uk').innerHTML=`<i>★</i> ${uk} od ${BR*3}, ${TEZINE[st.tez].n.toLowerCase()}`;
 for(const b of $('jun').children)b.setAttribute('aria-pressed',b.dataset.j==st.jun);
 $('gradovi').innerHTML=GRADOVI.map((g,k)=>{const zat=k*4>st.gr;return`<section style="--g:${g.ui};--n:${g.b};--m:${g.b2}" class="${zat?'zat':''}"><div><h2>${g.n}</h2><p>${zat?`Prvo prođi ${GRADOVI[k-1].n.replace('Pula','Pulu').replace('Rijeka','Rijeku')}.`:g.o}</p></div><ol>${RAZINE.slice(k*4,k*4+4).map((l,j)=>{const i=k*4+j,z=st.zv[i]||0;return`<li><button data-r="${i}" class="${i==s&&!gotovo?'sad':''}${l.sef?' sef':''}" ${i<=st.gr?'':'disabled'} aria-label="Razina ${i+1}, ${l.n}, ${brZ(z)} od 3 zvjezdice"><b>${i+1}</b><span>${l.n}</span><small>${z?zvj(z):l.sef?'veliki protivnik':''}</small></button></li>`}).join('')}</ol></section>`}).join('')}
$('gradovi').onclick=e=>{const b=e.target.closest('button');if(b)kreni(+b.dataset.r)};$('pos').onclick=()=>postavke();$('upute').onclick=()=>pomoc();
$('jun').innerHTML=Object.entries(JUNACI).map(([k,j])=>`<button data-j="${k}"><canvas width="240" height="270"></canvas><span><b>${j.n}</b>${j.o}</span></button>`).join('');$('jun').onclick=e=>{const b=e.target.closest('button');if(b){st.jun=b.dataset.j;save();sfx('klik');izbornik()}};
function junaciSl(t){for(const b of $('jun').children){const c=b.firstChild.getContext('2d'),k=b.dataset.j,on=k==st.jun;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,240,270);c.setTransform(3,0,0,3,112,258);const P=(on&&Math.sin(t*1.5)>.2?ST.jab2:ST.stoj).slice();P[0]+=Math.sin(t*4)*2;b.pz=b.pz||P;for(let i=0;i<12;i++)b.pz[i]+=(P[i]-b.pz[i])*.3;c.fillStyle='#0006';c.beginPath();c.ellipse(0,0,22,4,0,0,TAU);c.fill();lik(c,IZGLED[k],b.pz,{dir:1,t})}}
let D=null;const hc=$('hc');
function naslov(t,dt){const w=hc.clientWidth,h=hc.clientHeight,dp=Math.min(2,devicePixelRatio||1);if(!w)return;const px=Math.round(h*dp),pw=Math.round(w*dp);
 if(!D||hc.height!=px||hc.width!=pw){hc.width=pw;hc.height=px;const VW=w/h*VH,g=novaIgra(2,'norm','vito',VW,3);g.L={...g.L,kul:'kafic arena dizalica kuca'};g.H=[];g.O=[];g.d=900;g.cam=VW>330?0:20;D={g,Ku:Kulise(g,px),fx:[],VW};const q=(k,x,y)=>{const e=stvori(g,k,1);e.x=g.cam+x;e.y=y;e.unutra=true;return e};const sr=VW>330?VW*.66:VW*.52;Object.assign(g.p,{x:g.cam+sr-26,y:46,ulaz:0});D.e=[q('m',sr+30,45),q('d',sr+92,26),q('p',sr-116,30)];D.e[2].dir=1}
 const g=D.g,p=g.p,u=t%1.5;p.inv=0;p.or='P';p.blj=0;p.st=u<1.1?'udar':'stoj';p.k=u<.27?0:u<.5?1:u<.75?2:3;p.s=u<.75?.1:Math.min(.3,u-.75);p.puc=0;const e=D.e[0];e.st=u>.15&&u<1.25?(u>.92?'pad':'bol'):'ide';e.z=u>.92&&u<1.25?Math.sin((u-.92)/.33*Math.PI)*26:0;e.vx=e.vy=0;e.blj=(u>.05&&u<.1)||(u>.32&&u<.37)||(u>.56&&u<.61)||(u>.9&&u<.96)?1:0;for(const q of D.e.slice(1))q.vx=q.vy=0;
 scena(hc.getContext('2d'),g,D.Ku,{t,dt,fx:e.blj?[{t:.3,T:1,d:c=>iskra(c,e.x-10,POD+45-(u>.8?62:46),u>.8?17:11)}]:[],tres:0,VW:D.VW,px})}

/* ---------- partija ---------- */
let G=null,Ku=null,fx=[],t=0,lt=0,acc=0,kr_=0,tres=0,gotovo=false,zastoj=0,VW=560,px=0,mj=1;const A={li:0,lr:0};
const u={x:0,y:0,udar:false,pucaj:false,eU:false,eS:false,eB:false},tip={};
const spremno=(async()=>{try{await Promise.race([document.fonts.load('20px Bungee','ŠČĆŽ'),new Promise(r=>setTimeout(r,2500))])}catch{}D=null})();
function puniEkran(){if(!st.puni||klasa.contains('tipke')||document.fullscreenElement)return;try{document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}}
const desni=()=>klasa.contains('tipke')?0:Math.round(92/mj);
async function kreni(i,opet){puniEkran();$('menu').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';await spremno;velicina(true);
 G=novaIgra(i,st.tez,st.jun,VW,Math.floor(Math.random()*1e6),desni());Ku=Kulise(G,px);fx=[];acc=kr_=tres=zastoj=0;gotovo=false;A.hz=1;pusti();novaGlazba(i);const L=G.L;
 const nov=()=>{natpisS(L.n,i%4==0?GRADOVI[L.g].n:`Razina ${i+1}`)};
 if(!opet&&!st.vid){st.vid=1;save();return pomoc(nov)}const n=st.zv[i]||opet?[]:[...new Set(L.val.map(v=>v[1]).join('').replace(/[^a-z]/g,''))].filter(k=>NOVI[k]&&!RAZINE.slice(0,i).some(l=>l.val.some(v=>v[1].includes(k))));
 if(n.length||!opet&&!st.zv[i]&&i%4==0)dlg(`<h2>${i%4?L.n:`${GRADOVI[L.g].n}: ${L.n}`}</h2>${i%4?'':`<p>${GRADOVI[L.g].o}</p>`}${n.map(k=>red('vr:'+k,NOVI[k])).join('')}`,[['Kreni',nov,1]],nov);else nov()}
function izadi(){G=Ku=null;mz=null;$('play').hidden=true;$('menu').hidden=false;document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});izbornik();document.querySelector('.sad')?.scrollIntoView({block:'center'})}
function stanka(){if(!G||gotovo||G.over||$('dlg').open)return;dlg(`<h2>${G.i+1}. ${G.L.n}</h2><p>Zvjezdice: prolaz, bez izgubljenog života i niz od ${G.L.kom} pogodaka (najbolji ${G.maxKom}).</p>`,[['Nastavi',null,1],['Ispočetka',()=>kreni(G.i,true)],['Postavke',()=>postavke(stanka)],['Kako se igra',()=>pomoc(stanka)],[st.snd?'Isključi zvuk':'Uključi zvuk',()=>{zvuk();stanka()}],['Izađi',izadi]])}
$('back').onclick=stanka;
function zavrsi(){const i=G.i;if(G.over=='mrtav'){st.pad[i]=(st.pad[i]||0)+1;save();sfx('kraj');return dlg(`<h2>Pao si</h2><p>${st.pad[i]>=2&&st.tez!='lako'?'U postavkama možeš prebaciti na laganu težinu.':G.L.sef?'Gledaj crvene krugove i crte: pokazuju gdje će udariti.':'Drži protivnike s jedne strane i ne stoj na istoj crti sa strijelcima.'}</p>`.replace('Pao si',st.jun=='mare'?'Pala si':'Pao si'),[['Probaj ponovno',()=>kreni(i,true),1],['Postavke',()=>postavke(()=>kreni(i,true))],['Izađi',izadi]],izadi)}
 const m=1|(G.izg?0:2)|(G.maxKom>=G.L.kom?4:0),prvi=i==BR-1&&!st.zv[i];st.zv[i]=(st.zv[i]||0)|m;st.pad[i]=0;for(let j=0;j<i;j++)st.zv[j]??=0;st.gr=Math.max(st.gr,Math.min(BR-1,i+1));const nr=G.bod>(st.naj[i]||0);st.naj[i]=Math.max(st.naj[i]||0,G.bod);save();const g=GRADOVI[G.L.g],sl=RAZINE[i+1];
 dlg(`<h2>${prvi?'Obala je slobodna!':G.L.sef?`${g.n} je ${/a$/.test(g.n)?'slobodna':'slobodan'}!`:'Ulica je čista'}</h2><div class="velz" role="img" aria-label="${brZ(m)} od 3 zvjezdice">${zvj(m)}</div><ul class="cilj"><li class="on">Prolaz</li><li class="${m&2?'on':''}">Bez izgubljenog života</li><li class="${m&4?'on':''}">Niz ${G.maxKom}, za zvjezdicu ${G.L.kom}</li></ul><p>${G.bod} bodova${nr?', novi rekord':`, najviše ${st.naj[i]}`}.</p>${prvi?'<p>Knez je pao, a brat te čeka na rivi. Pokušaj sad na teškoj težini ili s drugim junakom.</p>':''}`,[sl?[G.L.sef?`Put za ${GRADOVI[sl.g].n.replace(/a$/,'u')}`:`Dalje: ${sl.n}`,()=>kreni(i+1),1]:['Izađi',izadi,1],['Ponovi',()=>kreni(i,true)],...(sl?[['Izađi',izadi]]:[])],izadi)}

/* ---------- mjere: mobitel držan uspravno dobije sliku polegnutu na bok ---------- */
let polozen=false;
function velicina(sila){if($('play').hidden)return;polozen=innerHeight>innerWidth*1.05&&!klasa.contains('tipke');klasa.toggle('polozen',polozen);
 const w=$('play').clientWidth,h=$('play').clientHeight;if(w<50||h<50)return;const cs=getComputedStyle($('rub')),nVW=Math.round(cl(w/h*VH,400,640)),k=Math.min(w/nVW,h/VH),n=Math.round(Math.min(810,VH*k*Math.min(3,devicePixelRatio||1)));
 mj=k;cv.style.width=Math.ceil(nVW*k)+'px';cv.style.height=Math.ceil(VH*k)+'px';A.li=Math.max(0,parseFloat(cs.paddingLeft)-(w-nVW*k)/2)/k;A.lr=Math.max(0,parseFloat(cs.paddingRight)-(w-nVW*k)/2)/k;
 if(n!=px||nVW!=VW){px=n;VW=nVW;cv.height=px;cv.width=Math.round(px/VH*VW);if(G&&sila!==true){if(G.L.voz)G.d=VW;else G.d=Math.max(G.d,G.cam+VW);G.VW=VW;G.dm=desni();Ku=Kulise(G,px)}}}
addEventListener('resize',()=>velicina());new ResizeObserver(()=>velicina()).observe($('play'));
const lok=e=>polozen?[e.clientY,$('play').clientHeight-e.clientX]:[e.clientX,e.clientY];

/* ---------- učinci ---------- */
const dodaj=(T,d)=>{if(fx.length<90)fx.push({t:0,T,d})};
function iskra(c,x,y,r,b='#fff3c0',b2='#ffb23d'){c.translate(x,y);for(const[q,h]of[[1,b2],[.62,b]]){c.fillStyle=h;c.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16+.2,l=r*q*(i%2?.42:i%4?1:1.5);c.lineTo(Math.cos(a)*l,Math.sin(a)*l)}c.fill()}}
function komadi(x,y,n,B,v=90,g=260,r=2.4){const p=Array.from({length:calm?3:n},()=>[(Math.random()-.5)*2*v,-Math.random()*v*1.3,B[Math.floor(Math.random()*B.length)],r*(.6+Math.random()*.8),Math.random()*9]);dodaj(.6,(c,k,s)=>{for(const[a,b,h,q,f]of p){c.save();c.translate(x+a*s,y+b*s+g*s*s);c.rotate(f+s*9);c.fillStyle=h;c.globalAlpha=1-k*k;c.fillRect(-q,-q*.6,q*2,q*1.2);c.restore()}})}
const natpis=(x,y,s,b,v=11)=>dodaj(1,(c,k)=>{c.globalAlpha=1-k**4;pisi(c,s,cl(x,G.cam+40,G.cam+VW-40),y-k*20,v,b,{a:'center',r:3.4})});
let velN=null;const natpisS=(a,b,T=2.2)=>{velN={a,b,t:0,T}};
function dogadaji(){for(const e of G.ev){sfx(e.e,e);const x=e.x,y=POD+(e.y||0)-(e.z||0);switch(e.e){
 case'pog':if(e.src=='metak'){dodaj(.12,(c,k)=>iskra(c,x,y,6*(1-k*.4)))}else{const r=e.jako?19:12;dodaj(.14,(c,k)=>iskra(c,x,y,r*(.7+k*.5)));komadi(x,y,e.jako?9:4,e.rob?['#ffd23f','#c9d2de']:['#fff3c0','#ffb23d'],100);zastoj=Math.max(zastoj,calm?0:e.jako?.075:.035);if(e.jako)tres=Math.max(tres,.45)}break;
 case'tink':dodaj(.14,(c,k)=>iskra(c,x,y,e.jako?11:7,'#ffffff','#8fd0ff'));break;case'stit':komadi(x,y,16,['#8fa4bc','#d8e4f0'],150);natpis(x,y-40,'Štit slomljen!','#d8e4f0');break;
 case'puc':if(e.k!='O'){dodaj(.06,c=>{c.translate(x+e.dir*6,y);c.scale(e.dir,1);iskra(c,0,0,e.k=='S'||e.k=='R'?13:8,'#ffffff',ORUZJA[e.k].b)});if(e.k!='L'&&e.k!='R')komadi(x-e.dir*16,y-2,1,['#ffd23f'],50,300,1.8)}if(e.k=='S'||e.k=='R')tres=Math.max(tres,.2);break;
 case'npuc':dodaj(.08,c=>iskra(c,x,y,8,'#ffffff','#ff5a5a'));break;
 case'buum':{const r=e.r||20,pk=Array.from({length:calm?4:9},(_,i)=>[Math.random()*TAU,Math.random()*r*.7,r*(.35+Math.random()*.4),Math.random()*.25]);dodaj(.55,(c,k)=>{if(k<.18){c.globalAlpha=.9;c.fillStyle='#fff6d8';c.beginPath();c.arc(x,y-r*.3,r*1.1,0,TAU);c.fill()}for(const[a,l,q,z]of pk){const m=cl((k-z)/(1-z),0,1);c.globalAlpha=1-m;c.fillStyle=m<.3?'#ffe08a':m<.55?'#ff7a2a':'#4a3440';c.beginPath();c.arc(x+Math.cos(a)*l*(1+m),y-r*.3+Math.sin(a)*l*.7-m*r*.7,q*(.6+m*.7),0,TAU);c.fill()}});komadi(x,y-r*.3,Math.min(18,r*.5),['#ffb23d','#4a5866','#ff5436'],80+r*2);tres=Math.max(tres,Math.min(1.4,r/36));break}
 case'rafal':dodaj(.2,(c,k)=>iskra(c,x,y-4,13*(1-k)));break;
 case'tres':dodaj(.35,(c,k)=>{c.globalAlpha=.5*(1-k);c.fillStyle='#d8ccc0';for(const s of[-1,1]){c.beginPath();c.ellipse(x+s*(10+k*(e.jako?46:18)),y-3,(e.jako?12:6)*(1+k),4,0,0,TAU);c.fill()}});if(e.jako)tres=1.2;break;
 case'dolje':dodaj(.22,(c,k)=>{c.globalAlpha=.35*(1-k);c.fillStyle='#d8ccc0';c.beginPath();c.ellipse(x,y,8+k*12,3,0,0,TAU);c.fill()});break;
 case'lom':komadi(x,y,14,e.t=='kanta'?['#7a9a90','#5a7a70','#d8d2c2']:['#b07a48','#8a5c36','#6a4226'],130,300,3.4);break;
 case'au':tres=Math.max(tres,e.pad?.8:.4);dodaj(.14,(c,k)=>iskra(c,x,y,15,'#ffffff','#ff3b2e'));zastoj=Math.max(zastoj,calm?0:.05);try{navigator.vibrate?.(e.pad?70:35)}catch{}break;
 case'uzmi':natpis(x,y,e.t,'#ffd23f');break;case'jelo':natpis(x,y,GRADOVI[G.L.g].hr,'#8fe08a',13);break;case'novac':natpis(x,y,'+1000','#ffd23f',13);break;case'zivot':dodaj(.6,(c,k)=>{c.globalAlpha=1-k;c.strokeStyle='#ffd23f';c.lineWidth=6*(1-k);c.beginPath();c.ellipse(x,y+30,130*k,44*k,0,0,TAU);c.stroke()});break;
 case'cijev':natpis(x,y,'Cijev je pukla','#c9d2de');break;case'natpis':natpis(x,y,e.t,'#ffd23f',14);break;case'hvat':natpis(x,y-34,G.p.drzi?'Uhvaćen!':'','#fbeedb',8);break;
 case'bijes':natpisS('BIJES!','',.8);tres=.6;break;case'vrti':dodaj(.2,(c,k)=>{c.globalAlpha=1-k;c.strokeStyle='#ffd23f';c.lineWidth=7*(1-k);c.beginPath();c.ellipse(x,y+4,34+k*26,13+k*8,0,0,TAU);c.stroke()});break;
 case'val':tres=1.3;dodaj(.4,(c,k)=>{c.globalAlpha=1-k;for(const[w,b]of[[16,'#ff5436'],[7,'#fff3c0']]){c.strokeStyle=b;c.lineWidth=w*(1-k);c.beginPath();c.ellipse(x,y+36,30+k*76,12+k*32,0,0,TAU);c.stroke()}});break;
 case'sefulaz':natpisS(e.t,'Veliki protivnik',2.4);break;case'sef':zastoj=calm?0:.25;tres=1.5;break;case'pobjeda':natpisS(G.L.sef?'GRAD JE SLOBODAN':'ČISTO!','',2.4)}}G.ev.length=0}

/* ---------- upravljanje ---------- */
const prsti=new Map();let pal=null;const GMB=[...$('akc').children],DRZ={bu:'udar',bp:'pucaj'};
function pusti(){u.x=u.y=0;u.udar=u.pucaj=u.eU=u.eS=u.eB=false;pal=null;prsti.clear();for(const k in tip)delete tip[k];oznaci();$('pal').classList.remove('on');$('pal').style.cssText='';$('kn').style.transform=''}
function oznaci(){const on=new Set(prsti.values());for(const b of GMB)b.classList.toggle('on',on.has(b.id));u.udar=on.has('bu')||!!tip.udar;u.pucaj=on.has('bp')||!!tip.pucaj}
const okini=id=>{if(id=='bu')u.eU=true;if(id=='bs')u.eS=true;if(id=='bb')u.eB=true};
function gumb(x,y){let n=null,nd=1.5;for(const b of GMB){const r=b.offsetWidth/2,d=Math.hypot(x-b.offsetLeft-b.offsetParent.offsetLeft-r,y-b.offsetTop-b.offsetParent.offsetTop-r)/r;if(d<nd){nd=d;n=b.id}}return n}
const RP=46;function vuci(x,y){let dx=x-pal.x,dy=y-pal.y,d=Math.hypot(dx,dy);if(d>RP){pal.x+=dx*(1-RP/d);pal.y+=dy*(1-RP/d);dx*=RP/d;dy*=RP/d;d=RP;smjesti()}const m=d<9?0:Math.min(1,(d-5)/(RP*.62));u.x=d?dx/d*m:0;u.y=d?dy/d*m:0;if(Math.abs(u.y)<.24)u.y=0;if(Math.abs(u.x)<.2)u.x=0;$('kn').style.transform=`translate(${dx}px,${dy}px)`}
const smjesti=()=>{const p=$('pal');p.style.left=pal.x-62+'px';p.style.top=pal.y-62+'px';p.style.bottom='auto'};
const ploha=$('play');ploha.addEventListener('pointerdown',e=>{if(!G||e.pointerType=='mouse'||e.target.closest('#back'))return;e.preventDefault();try{ploha.setPointerCapture(e.pointerId)}catch{}const[x,y]=lok(e),w=ploha.clientWidth;
 if(x<w*.45){pal={id:e.pointerId,x,y};$('pal').classList.add('on');smjesti();vuci(x,y)}else{const g=gumb(x,y);if(g){prsti.set(e.pointerId,g);okini(g);oznaci()}else prsti.set(e.pointerId,'')}});
ploha.addEventListener('pointermove',e=>{if(!G)return;if(pal?.id==e.pointerId){vuci(...lok(e))}else if(prsti.has(e.pointerId)){const g=gumb(...lok(e))||'';if(g&&g!=prsti.get(e.pointerId)){prsti.set(e.pointerId,g);okini(g);oznaci()}}});
for(const n of['pointerup','pointercancel','lostpointercapture'])ploha.addEventListener(n,e=>{if(pal?.id==e.pointerId){pal=null;u.x=u.y=0;$('pal').classList.remove('on');$('pal').style.cssText='';$('kn').style.transform=''}else if(prsti.delete(e.pointerId))oznaci()});
const TK={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'g',w:'g',arrowdown:'o',s:'o',j:'udar',x:'udar',k:'pucaj',c:'pucaj',' ':'skok',l:'bijes',v:'bijes'};
function tipke(){u.x=(tip.r?1:0)-(tip.l?1:0);u.y=(tip.o?1:0)-(tip.g?1:0);oznaci()}
addEventListener('keydown',e=>{if(!G||$('dlg').open||e.ctrlKey||e.metaKey||e.altKey)return;const q=e.key.toLowerCase(),k=TK[q];if(k){e.preventDefault();if(e.repeat)return;if(!klasa.contains('tipke')){nacin(true);velicina()}tip[k]=true;if(k=='udar')u.eU=true;if(k=='skok')u.eS=true;if(k=='bijes')u.eB=true;tipke()}else if(!e.repeat&&(q=='escape'||q=='p')){e.preventDefault();stanka()}});
addEventListener('keyup',e=>{const k=TK[e.key.toLowerCase()];if(k&&tip[k]){delete tip[k];tipke()}});
document.addEventListener('touchstart',e=>{if(G&&e.cancelable&&!e.target.closest('#back,dialog'))e.preventDefault()},{passive:false});for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>{if(G)e.preventDefault()},{passive:false});
addEventListener('blur',pusti);document.addEventListener('visibilitychange',()=>{if(document.hidden){pusti();stanka();ac?.suspend()}else if(st.snd&&ac)ac.resume().catch(()=>{})});

/* ---------- petlja ---------- */
function petlja(now){requestAnimationFrame(petlja);const dt=Math.min(.05,(now-(lt||now))/1000);lt=now;t+=dt;
 if(!G){if($('play').hidden){if(scrollY<hc.offsetHeight)naslov(calm?.1:t,dt);if($('jun').getBoundingClientRect().top<innerHeight)junaciSl(calm?0:t)}return}
 let d2=0;if(!$('dlg').open){d2=dt;sviranje();if(zastoj>0){zastoj-=dt;d2=0}else{acc+=dt*(G.E.some(e=>e.st=='rusi')?.6:1);while(acc>=DT){acc-=DT;korak(G,u);if(G.over=='mrtav')break}}
  if(G.ev.length)dogadaji();if(G.over&&!gotovo&&(kr_+=dt)>(G.over=='mrtav'?.7:2.3)){gotovo=true;zavrsi()}
  for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.T);tres=Math.max(0,tres-dt*3.2)}
 if(!G)return;A.t=t;A.dt=d2;A.fx=fx;A.tres=calm?0:tres;A.VW=VW;A.px=px;scena(cx,G,Ku,A);zaslon(cx,G,A);
 if(velN){velN.t+=dt;const k=velN.t/velN.T;if(k>=1)velN=null;else{const x=VW/2+(k<.12?(1-k/.12)*-VW*.6:k>.88?(k-.88)/.12*VW*.6:0);if(velN.b)pisi(cx,velN.b,x,94,11,'#ffd23f',{a:'center',r:4});cx.font=FN(30);const w=cx.measureText(velN.a).width;pisi(cx,velN.a,x,118,Math.min(30,30*(VW-40)/w),'#fff6e0',{a:'center',r:7})}}
 $('bb').classList.toggle('pun',G.bijes>=100);if(!$('dlg').open)Ku.unaprijed(G.cam)}
zvukGumb();izbornik();requestAnimationFrame(petlja);
