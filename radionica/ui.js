'use strict';
const $=i=>document.getElementById(i),cv=$('cv'),c=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const st=Object.assign({snd:true,nac:'broj',zv:[],ploce:{},sav:{},vid:false},(()=>{try{return JSON.parse(localStorage.getItem('radionica'))}catch{}})()||{}),save=()=>{try{localStorage.setItem('radionica',JSON.stringify(st))}catch{}};
const zvj=n=>'★'.repeat(n)+(n<3?`<s>${'★'.repeat(3-n)}</s>`:''),br=()=>st.nac=='broj';

// zvuk: na iPhoneu "playback" radi i u tihom načinu
let ac;const sess=()=>{try{navigator.audioSession.type=st.snd?'playback':'auto'}catch{}};
function wake(){if(!st.snd)return;try{if(!ac){sess();ac=new(window.AudioContext||window.webkitAudioContext)()}if(ac.state!='running')ac.resume()}catch{}}for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
function ton(f,t,d,v,type='triangle'){if(!st.snd||!ac||ac.state!='running')return;const n=ac.currentTime+t,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)}
const klik=(f=420)=>{ton(f,0,.07,.13);ton(f*2.4,0,.03,.05,'square')};
for(const b of document.querySelectorAll('.snd')){b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="v"/></svg>';b.onclick=()=>{st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();zvGumb()}}
function zvGumb(){for(const b of document.querySelectorAll('.snd')){b.querySelector('.v').setAttribute('d',st.snd?'M17 9q2 3 0 6M20 6q4 6 0 12':'M17 9l5 6M22 9l-5 6');b.setAttribute('aria-label',st.snd?'Isključi zvuk':'Uključi zvuk')}}

// izbornik
function dlg(h,b,z){const d=$('dlg');$('df').innerHTML=h+b.map(([t,,g],i)=>`<button value="${i}" class="${g?'go':''}">${t}</button>`).join('');d.onclose=()=>{const v=d.returnValue;d.returnValue='';if(v!==''&&b[+v])b[+v][1]?.();else z?.()};if(!d.open){d.returnValue='';d.showModal()}}
const otvoreno=n=>n%10==0||st.zv[n-1]>0;
function izbornik(){let s=0;while(s<40&&st.zv[s])s++;$('start').textContent=s>39?'Igraj zadnju razinu':s?`Razina ${s+1}`:'Počni';$('start').onclick=()=>otvori(Math.min(s,39));
 for(const r of document.querySelectorAll('#nac input'))r.checked=r.value==st.nac;
 $('dj').innerHTML=DIJELOVI.map((d,i)=>`<section><h2>${d.ime}</h2><p>${d.o}</p><div class="pr">${d.r.map((L,j)=>{const n=i*10+j,z=st.zv[n]||0,o=otvoreno(n);return`<button data-n="${n}" class="${z?'on':n==s?'sad':''}" ${o?'':'disabled'} aria-label="Razina ${n+1}, ${L.ime}, ${o?`${z} od 3 zvjezdice`:'zaključano'}">${n+1}<small>${z?zvj(z):''}</small></button>`}).join('')}</div></section>`).join('')}
$('nac').onchange=e=>{st.nac=e.target.value;save()};$('dj').onclick=e=>{const b=e.target.closest('button');if(b)otvori(+b.dataset.n)};$('slob').onclick=()=>otvori(-1);$('hb').onclick=()=>pomoc();
function pomoc(z){dlg(`<h2>Kako se igra</h2><ul><li><b>Dijelove</b> povuci iz zalihe na ploču. Ako ih povučeš s ploče, vraćaju se u zalihu.</li><li><b>Žicu</b> crtaš prstom po praznim poljima, od jednog kraja do drugog. S dijela koji je već na ploči vuci od njegova ruba. Dodirom brišeš komad žice.</li><li>Baterije, otpornike i motore možeš spustiti i na već nacrtanu ravnu žicu. Umetnu se u nju.</li><li><b>Dodir</b> okreće baterije, otpornike i motore.</li><li><b>Remen</b> dodirni u zalihi, pa povuci od osi do osi. Dodirni ga na ploči da ga skineš.</li><li><b>Zupčanici</b> rade zajedno kad se dodiruju. Susjedni se vrte svaki na svoju stranu.</li><li><b>Zeleni</b> dijelovi su cilj: strelica pokazuje kamo i kako brzo se trebaju vrtjeti. Sanduci sa žutom strelicom moraju gore.</li><li>Pritisni <b>Pokreni</b> i gledaj što se događa. Pokušaja imaš koliko želiš, a zvjezdice dobivaš za što manje dijelova.</li></ul>${br()?'<p>Napon je u voltima (V), a otpor u omima (Ω). Žarulja, motor i magnet imaju po 6 Ω. Strelica s brojem znači okretaje u minuti, Nm je snaga vrtnje, a brojevi na utezima i uz strelicu ↓ su kilogrami.</p>':'<p>Munje pokazuju koliki je napon, a točkice koliko je nešto teško.</p>'}`,[['U redu',z,1]],z)}

// igra
let n=0,L=null,S=null,geo=null,drag=null,zc=null,rem=null,run=null,vid=null,faz={},kutG=[],lose=null;
const plocaId=()=>n<0?'s':n;
function otvori(k){n=k;L=k<0?SLOBODNO:RAZINE[k];S=st.ploce[plocaId()]?structuredClone(st.ploce[plocaId()]):prazno();drag=zc=rem=run=vid=lose=null;kutG=L.g.map(()=>0);$('menu').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';scrollTo(0,0);$('sav').hidden=k<0;$('zad').textContent=k<0?'Slaži što želiš i pokreni. Ovdje nema zadatka.':L.o;reci('');promjena();mjeri();if(!st.vid){st.vid=true;save();pomoc()}}
function van(){L=null;run=null;$('play').hidden=true;$('menu').hidden=false;document.body.style.overflow='';izbornik()}
$('back').onclick=van;$('opet').onclick=()=>{if(!S.k.length&&!brojZica(S))return;dlg('<h2>Isprazniti ploču?</h2><p>Svi dijelovi vraćaju se u zalihu.</p>',[['Isprazni',()=>{stani();S=prazno();reci('');promjena()},1],['Natrag']])};
const reci=(s,l)=>{$('msg').textContent=s;$('msg').className=l?'lose':''};
function promjena(){st.ploce[plocaId()]=S;save();$('ttl').innerHTML=n<0?'Slobodna radionica':`${n+1}. ${L.ime} <small>Dijelovi ${utrosak(S)}, ★★★ do ${L.par}</small>`;faze0()}
// zubi susjednih zupčanika moraju sjesti jedni među druge
function faze0(){faz={};const Z=svi(L,S).filter(jeZup);for(const s of Z){if(faz[s.id]!=null)continue;faz[s.id]=0;const Q=[s];while(Q.length){const a=Q.shift(),[x,y,R]=sred(a);for(const b of Z)if(faz[b.id]==null&&zahvat(a,b)){const[X,Y,V]=sred(b),t=Math.atan2(Y-y,X-x),f=(t-faz[a.id])*8*R/TAU;faz[b.id]=t+Math.PI-(.5-f)*TAU/(8*V);Q.push(b)}}}}
const ostalo=k=>(L.d[k]||0)-(k=='zica'?brojZica(S):k=='r'?S.rem.length:S.k.filter(i=>i.k==k).length);

function mjeri(){if(!L)return;const r=$('wr').getBoundingClientRect();if(r.width<40)return;const d=Math.min(2,devicePixelRatio||1),w=r.width,h=r.height,K=Object.keys(L.d),lan=w>h*1.15,m=K.length;cv.width=Math.round(w*d);cv.height=Math.round(h*d);
 let s,x,y,T;if(lan){const red=Math.min(m,Math.floor(h/58)),st=Math.ceil(m/red),tw=st*66;s=Math.min((w-tw-26)/L.W,(h-14)/L.H,84);x=Math.max(7,(w-tw-12-s*L.W)/2);y=(h-s*L.H)/2;T=K.map((k,i)=>({k,x:x+s*L.W+14+33+66*Math.floor(i/red),y:h/2+(i%red-(red-1)/2)*Math.min(66,h/red),w:62,h:Math.min(62,h/red-4)}))}
 else{const po=m>7?Math.ceil(m/Math.ceil(m/7)):m,rd=Math.ceil(m/po),tw=Math.min(76,(w-4)/po);s=Math.min((w-14)/L.W,(h-22-rd*64)/L.H,84);x=(w-s*L.W)/2;const uk=s*L.H+16+rd*64;y=Math.max(7,(h-uk)/2);T=K.map((k,i)=>{const r=Math.floor(i/po),u=r==rd-1?m-po*(rd-1):po;return{k,x:w/2+(i%po-(u-1)/2)*tw,y:y+s*L.H+16+30+r*64,w:tw-5,h:60}})}
 geo={d,w,h,s,u:s/2,x,y,T}}
new ResizeObserver(mjeri).observe($('wr'));
const naP=(x,y)=>[(x-geo.x)/geo.u,(y-geo.y)/geo.u]; // u polovicama polja
const naPloci=(x,y)=>x>geo.x-8&&y>geo.y-8&&x<geo.x+L.W*geo.s+8&&y<geo.y+L.H*geo.s+8;

// kamo bi dio sjeo
function mjesto(i,x,y){const[a,b]=naP(x,y),M=[];if(i.t=='g'||i.t=='p'||i.t=='c'){const Z=svi(L,S).filter(jeZup);for(let gy=Math.floor(b)-1;gy<=b+2;gy++)for(let gx=Math.floor(a)-1;gx<=a+2;gx++){const q={...i,gx,gy},d=Math.hypot(gx-a,gy-b);if(d<1.7)M.push([q,d-(Z.some(z=>zahvat(z,q))?.8:0)])}}
 else if(i.t=='v'||i.t=='u')L.g.forEach((g,b2)=>{for(let s=0;s<g.n;s++){const d=Math.hypot(2*(g.x+s)+1-a,2*(g.y+(i.t=='v'?1:0))+1-b);if(d<2.6)M.push([{...i,b:b2,s},d])}});
 else for(let Y=Math.floor(b/2)-1;Y<=b/2+1;Y++)for(let X=Math.floor(a/2)-1;X<=a/2+1;X++){const d=Math.hypot(2*X+1-a,2*Y+1-b);if(d<1.7)M.push([{...i,x:X,y:Y},d])}
 M.sort((p,q)=>p[1]-q[1]);for(const[m]of M){const r=umetni(m);if(r)return r}return null}
// električni dio sjeda i na ravnu žicu: okrene se po njoj i zauzme njezino polje
function umetni(m){const q=jeEl(m)&&uPloci(L,m.x,m.y)?m.y*L.W+m.x:-1,w=S.w[q];if(!w)return moze(L,S,m)?m:null;const os=[1,4,5].includes(w)?1:[2,8,10].includes(w)?0:-1;if(os<0)return null;const k={...m,r:(m.r||0)%2==os?m.r||0:((m.r||0)+1)%4};delete S.w[q];const ok=moze(L,S,k);S.w[q]=w;return ok?k:null}
const poz=i=>{if(i.t=='v'){const[x,y]=polje(L,i);return[2*x+1,2*y+1]}if(i.t=='u'){const g=L.g[i.b];return[2*(g.x+i.s)+1,2*g.y+1]}if(jeZup(i))return sred(i);return[2*i.x+1,2*i.y+1]};
const domet=i=>jeZup(i)?sred(i)[2]:1;
function pogodi(A,x,y,vise=0){const[a,b]=naP(x,y);let N=null,m=1e9;for(const i of A){if(i.t=='#')continue;const[p,q]=poz(i),d=Math.hypot(p-a,q-b)-domet(i);if(d<vise&&d<m){m=d;N=i}}return N}

// crtanje žice
function korak(X,Y){const l=zc.l,d=X>l[0]?1:X<l[0]?3:Y>l[1]?2:0,W=L.W,q=(x,y)=>y*W+x,comp=(x,y)=>svi(L,S).find(i=>jeEl(i)&&i.x==x&&i.y==y),A=comp(...l),D=comp(X,Y),o=(d+2)%4,a=q(...l),b=q(X,Y);
 const z=zc.p[zc.p.length-1];if(z&&z.a==b&&z.b==a){for(const[k,t]of z.n){S.w[k]&=~(1<<t);if(!S.w[k])delete S.w[k]}zc.p.pop();zc.l=[X,Y];return true}
 if(!uPloci(L,X,Y))return false;if(D&&!kraj(D).includes(o))return false;if(!D&&!zicaMoze(L,S,X,Y))return false;
 if(A&&!kraj(A).includes(d)){if(zc.p.length)return false;zc.l=[X,Y];return true}
 if(A&&D){zc.l=[X,Y];return true}if(!A&&!zicaMoze(L,S,...l)){zc.l=[X,Y];return true}
 const nova=(!A&&!S.w[a]?1:0)+(!D&&!S.w[b]?1:0);if(nova>ostalo('zica')){reci('Nema više žice. Potraži kraći put.',1);return false}
 const N=[];if(!A&&!((S.w[a]||0)>>d&1)){S.w[a]=(S.w[a]||0)|1<<d;N.push([a,d])}if(!D&&!((S.w[b]||0)>>o&1)){S.w[b]=(S.w[b]||0)|1<<o;N.push([b,o])}zc.p.push({a,b,n:N});zc.l=[X,Y];ton(700+Math.random()*80,0,.03,.04);return true}
// u susjedno polje prelazi tek kad prst jasno prijeđe rub, da žica ne vijuga
function vuciZicu(x,y){const P=naP(x,y),os=(v,l)=>Math.abs(v-2*l-1)<1.3?l:Math.floor(v/2),X=os(P[0],zc.l[0]),Y=os(P[1],zc.l[1]);for(let k=0;k<20&&(zc.l[0]!=X||zc.l[1]!=Y);k++){const dx=X-zc.l[0],dy=Y-zc.l[1],h=[zc.l[0]+Math.sign(dx),zc.l[1]],v=[zc.l[0],zc.l[1]+Math.sign(dy)],r=Math.abs(dx)>=Math.abs(dy)?[dx&&h,dy&&v]:[dy&&v,dx&&h];zc.mak=true;if(!(r[0]&&korak(...r[0]))&&!(r[1]&&korak(...r[1])))break}}
// kraj žice uz slobodan priključak spoji se sam
function dospoji(q){const x=q%L.W,y=Math.floor(q/L.W),m=S.w[q];if(!m||m&(m-1))return;const D=[0,1,2,3].filter(d=>!(m>>d&1)&&svi(L,S).some(i=>jeEl(i)&&i.x==x+DX[d]&&i.y==y+DY[d]&&kraj(i).includes((d+2)%4)));if(D.length==1)S.w[q]|=1<<D[0]}
function brisiZicu(q){const m=S.w[q];delete S.w[q];for(let d=0;d<4;d++)if(m>>d&1){const x=q%L.W+DX[d],y=Math.floor(q/L.W)+DY[d],k=y*L.W+x;if(uPloci(L,x,y)&&S.w[k]){S.w[k]&=~(1<<(d+2)%4);if(!S.w[k])delete S.w[k]}}}
const udaljenost=(px,py,[ax,ay],[bx,by])=>{const t=Math.max(0,Math.min(1,((px-ax)*(bx-ax)+(py-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2||1)));return Math.hypot(px-ax-t*(bx-ax),py-ay-t*(by-ay))};
// uz priključak dijela povlačenje crta žicu, a iz sredine pomiče dio
const naRubu=(i,x,y)=>{if(!jeEl(i))return false;const[a,b]=naP(x,y),d=(i.r||0)%2;return Math.abs((d?b-2*i.y:a-2*i.x)-1)>.55};
const poId=i=>svi(L,S).find(k=>k.id==i);

const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(!L||drag||zc||e.button||run?.kraj)return;const[x,y]=pt(e);const t=geo.T.find(t=>Math.abs(t.x-x)<t.w/2+2&&Math.abs(t.y-y)<t.h/2+2);const b=naPloci(x,y);if(!t&&!b)return;stani();vid=lose=null;try{cv.setPointerCapture(e.pointerId)}catch{}const P={id:e.pointerId,x0:x,y0:y,x,y,up:e.pointerType=='mouse'?0:geo.s*.9,vuce:false};
 if(t){if(t.k=='zica'){rem=null;return reci('Žicu crtaš povlačenjem prsta po ploči.')}if(ostalo(t.k)<=0)return reci('Tog dijela više nema u zalihi.',1);if(t.k=='r'){rem=rem?null:{};return reci(rem?'Povuci od jedne osi do druge.':'')}rem=null;drag={...P,i:{...NOVI[t.k],k:t.k,r:0}};return reci('')}
 if(rem){const g=pogodi(svi(L,S).filter(jeZup),x,y,.8);if(!g){rem=null;return reci('')}if(rem.a&&rem.a!=g.id)return remen(rem.a,g.id);rem={a:g.id,...P};return}
 const i=pogodi(S.k,x,y);if(i&&!(L.d.zica&&naRubu(i,x,y))){drag={...P,i,star:true};return}
 const[a,q]=naP(x,y),X=Math.floor(a/2),Y=Math.floor(q/2);if(!uPloci(L,X,Y))return;zc={...P,l:[X,Y],s:[X,Y],p:[],mak:false}});
function remen(a,b){if(S.rem.some(r=>r.includes(a)&&r.includes(b)))reci('Te su osi već spojene.');else{S.rem.push([a,b]);klik(300);reci('');promjena()}rem=null}
cv.addEventListener('pointermove',e=>{const[x,y]=pt(e);if(rem&&rem.id==e.pointerId){rem.x=x;rem.y=y;return}if(zc&&zc.id==e.pointerId){if(L.d.zica)vuciZicu(x,y);return}if(!drag||e.pointerId!=drag.id)return;if(!drag.vuce&&Math.hypot(x-drag.x0,y-drag.y0)>8){drag.vuce=true;if(drag.star)S.k=S.k.filter(k=>k!=drag.i)}drag.x=x;drag.y=y-(drag.vuce?drag.up:0)});
function pusti(e,otkaz){const[x,y]=pt(e);if(rem&&rem.id==e.pointerId){rem.id=null;const g=pogodi(svi(L,S).filter(jeZup),x,y,.8);if(g&&g.id!=rem.a)remen(rem.a,g.id);else reci('Sad dodirni drugu os.');return}
 if(zc&&zc.id==e.pointerId){const z=zc;zc=null;if(z.mak){if(z.p.length){for(const p of[z.p[0],z.p[z.p.length-1]])for(const q of[p.a,p.b])dospoji(q);klik(500)}}else{const q=z.s[1]*L.W+z.s[0],P=naP(x,y),D=S.k.find(i=>jeEl(i)&&i.x==z.s[0]&&i.y==z.s[1]),r=S.rem.findIndex(([a,b])=>udaljenost(...P,poz(poId(a)),poz(poId(b)))<.6);if(D){D.r=((D.r||0)+1)%4;klik(560)}else if(r>=0){S.rem.splice(r,1);klik(260)}else if(S.w[q]){brisiZicu(q);klik(260)}}promjena();return}
 if(!drag||e.pointerId!=drag.id)return;const D=drag;drag=null;const i=D.i;if(!D.vuce){if(D.star&&jeEl(i)){i.r=((i.r||0)+1)%4;klik(560);promjena()}else if(!D.star)reci('Povuci dio na ploču.');return}
 const m=otkaz?null:mjesto(i,D.x,D.y);if(m){if(D.star)Object.assign(i,m);else m.id='k'+S.id++;if(jeEl(m)){delete S.w[m.y*L.W+m.x];S.k.push(D.star?i:m);for(const d of kraj(m))if(uPloci(L,m.x+DX[d],m.y+DY[d]))dospoji((m.y+DY[d])*L.W+m.x+DX[d])}else S.k.push(D.star?i:m);klik()}else if(D.star){if(otkaz||naPloci(D.x,D.y)){S.k.push(i);reci('Tu ne stane.',1)}else{S.rem=S.rem.filter(r=>!r.includes(i.id));klik(260)}}else if(naPloci(D.x,D.y))reci(i.t=='v'?'Oslonac ide ispod grede.':i.t=='u'?'Uteg ide na slobodno mjesto na gredi.':'Tu ne stane.',1);promjena()}
cv.addEventListener('pointerup',e=>pusti(e));cv.addEventListener('pointercancel',e=>pusti(e,true));

// pokretanje
const f1=x=>String(Math.round(x*10)/10).replace('.',',');
function opis(g){const b=br(),i=g.i,ime={z:'Žarulja',m:'Motor',e:'Magnet'}[i?.t],na={vent:'Ventilator',mlin:'Mlin',diz:'Dizalo'}[i?.vr];switch(g.v){
 case'kratki':return'Kratki spoj! Plus i minus baterije spojeni su samo žicom.';
 case'pregori':return b?`${ime} dobiva ${f1(g.u)} V, a podnosi ${i.U} V. Napon je prevelik!`:`${ime} ne podnosi tako jaku bateriju!`;
 case'zaglavi':return'Zupčanici su se zaglavili. Isti zupčanik ne može na dvije strane ili dvjema brzinama.';
 case'slab':return b?`Preslabo: treba ${f1(g.treba)} Nm, a ima ${f1(g.ima)}. Sporija vrtnja daje više snage.`:'Preslabo je da se pokrene. Sporija vrtnja daje više snage.';
 case'titra':return'Stroj se stalno pali i gasi. Nešto poništava samo sebe.';
 case'tamna':return g.u<.05?'Do žarulje ne dolazi struja.':b?`Žarulja dobiva samo ${f1(g.u)} V, a treba ${i.U} V.`:'Žarulja svijetli preslabo.';
 case'stoji':return`${na} se ne vrti.`;case'smjer':return`${na} se vrti na krivu stranu.`;
 case'brzina':return b?`${na} se vrti ${f1(Math.abs(g.n))} puta u minuti, a treba ${f1(Math.abs(i.n))}.`:`${na} se vrti ${Math.abs(g.n)>Math.abs(i.n)?'prebrzo':'presporo'}.`;
 case'oslonac':return'Greda nema oslonac.';case'ravno':return'Greda nije u ravnoteži.';case'teret':return'Sanduk nije podignut.'}}
function stani(){if(!run)return;run=null;lose=null;$('kr').textContent='Pokreni';reci('')}
$('kr').onclick=()=>{if(run)return stani();vid=rem=lose=null;const r=pokreni(L,S);run={r,t:0,f:0,a:{},izv:0};$('kr').textContent='Stani';reci('');zvukFaze(r.faze[0]);if(!calm)ton(110,0,.4,.1,'sawtooth')};
function zvukFaze(f){let k=0;if(Object.values(f.V.n).some(Boolean))for(let j=0;j<6;j++)ton(180+j%2*40,j*.11,.05,.06,'square');for(const i of svi(L,S))if(i.t=='z'&&Math.abs(f.E.el[i.id])>1)ton(880+110*k++,.1,.3,.05)}
const TF=1.25;
function kraj2(){const{r}=run;run.izv=1;if(n<0){if(r.gr&&['kratki','pregori','zaglavi','slab','titra'].includes(r.gr.v)){reci(opis(r.gr),1);lose=r.gr;ton(120,0,.4,.14,'sawtooth')}else reci('Stroj radi.');return}
 if(!r.ok){reci(opis(r.gr),1);lose=r.gr;ton(150,0,.25,.12,'sawtooth');ton(110,.18,.4,.12,'sawtooth');return}
 const u=utrosak(S);let z=u<=L.par?3:u<=Math.ceil(L.par*1.25)+1?2:1;const sv=st.sav[n];if(sv&&br())z=Math.min(z,2);st.zv[n]=Math.max(st.zv[n]||0,z);st.sav[n]=0;save();run.kraj=true;[523,659,784,1047].forEach((f,i)=>ton(f,i*.1,.35,.13));const J=run;
 setTimeout(()=>{if(run!==J)return;const iz=['Izbornik',van];dlg(`<h2>${n==39?'Majstor radionice!':'Radi!'}</h2><div class="zv" role="img" aria-label="${z} od 3 zvjezdice">${zvj(z)}</div><p>Dijelova: ${u}. Za tri zvjezdice treba najviše ${L.par}${sv&&br()?' i bez savjeta':''}.</p>`,[...(n<39?[['Sljedeća razina',()=>otvori(n+1),1]]:[]),['Popravi stroj',()=>stani()],iz],stani)},calm?700:1500)}

// savjet: pokaži prvi dio rješenja koji nedostaje
$('sav').onclick=()=>{if(run?.kraj)return;stani();rem=null;const R=slozi(L),isti=(a,b)=>a.k==b.k&&a.gx==b.gx&&a.gy==b.gy&&a.x==b.x&&a.y==b.y&&a.b==b.b&&a.s==b.s&&(a.r||0)%4==(b.r||0)%4,ima=a=>S.k.find(b=>isti(a,b)),nov=R.k.find(a=>!ima(a));let v=null;
 if(nov)v={i:nov};else{const q=R.rem.find(([a,b])=>{const k=x=>x[0]=='f'?x:ima(R.k.find(i=>i.id==x)).id;return!S.rem.some(r=>r.includes(k(a))&&r.includes(k(b)))});if(q)v={rem:q.map(x=>poz(x[0]=='f'?poId(x):R.k.find(i=>i.id==x)))};else{const p=(L.r.w||[]).find(p=>{const Q=prazno();Q.k=R.k;povuci(L,Q,p);return Object.keys(Q.w).some(k=>(Q.w[k]&(S.w[k]||0))!=Q.w[k])});if(p){const Q=prazno();Q.k=R.k;povuci(L,Q,p);v={w:Q.w}}}}
 if(!v)return reci('Sve je na mjestu. Ako ne radi, makni višak.');vid={...v,t:0};st.sav[n]=1;save();reci(nov?'Ovaj dio ide ovamo.':v.rem?'Spoji ove dvije osi remenom.':'Ovuda ide žica.')};

function crtajZicu(w,b1,b2,alfa=1){const{s}=geo;c.save();c.globalAlpha=alfa;c.lineCap='round';for(const[b,f]of[[b1,.17],[b2,.09]])for(const q in w){const x=geo.x+(q%L.W+.5)*s,y=geo.y+(Math.floor(q/L.W)+.5)*s;let k=0;for(let d=0;d<4;d++)if(w[q]>>d&1){k++;crta(c,[[x,y],[x+DX[d]*s*.5,y+DY[d]*s*.5]],b,s*f)}if(k!=2)krug(c,x,y,s*f*.9,b)}c.restore()}
function crtajRemen(a,b,ra,t,alfa=1){const u=geo.u,r=u*.42,x=geo.x+a[0]*u,y=geo.y+a[1]*u,X=geo.x+b[0]*u,Y=geo.y+b[1]*u,k=Math.atan2(Y-y,X-x),nx=-Math.sin(k)*r,ny=Math.cos(k)*r;c.save();c.globalAlpha=alfa;c.lineCap='round';for(const m of[1,-1]){crta(c,[[x+nx*m,y+ny*m],[X+nx*m,Y+ny*m]],'#241a14',u*.2);c.setLineDash([u*.18,u*.3]);c.lineDashOffset=ra*r*m;crta(c,[[x+nx*m,y+ny*m],[X+nx*m,Y+ny*m]],'#b9855a',u*.07);c.setLineDash([])}for(const[p,q]of[[x,y],[X,Y]])krug(c,p,q,r,null,'#241a14',u*.2);c.restore()}
function crtaj(t,dt){const{d,w,h,s,u,x:X,y:Y}=geo,A=svi(L,S),b=br();c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 kut(c,X-7,Y-7,L.W*s+14,L.H*s+14,12,'#7a4a22');kut(c,X,Y,L.W*s,L.H*s,6,'#e3bd84');c.save();c.beginPath();c.rect(X,Y,L.W*s,L.H*s);c.clip();for(let j=0;j<L.H;j++){c.fillStyle=['#dfb679','#e6c28b','#e1b97f'][j%3];c.fillRect(X,Y+j*s,L.W*s,s);c.strokeStyle='#c4965a55';c.lineWidth=1.2;for(let k=0;k<3;k++){const y=Y+(j+.22+k*.27)*s;c.beginPath();c.moveTo(X,y);c.bezierCurveTo(X+L.W*s*.3,y+Math.sin(j*3+k)*s*.14,X+L.W*s*.65,y-Math.cos(j*2+k*2)*s*.14,X+L.W*s,y);c.stroke()}c.fillStyle='#a8763e80';c.fillRect(X,Y+(j+1)*s-1,L.W*s,1.5)}c.restore();
 for(let j=0;j<L.H;j++)for(let i=0;i<L.W;i++)krug(c,X+(i+.5)*s,Y+(j+.5)*s,Math.max(1.6,s*.035),'#8d5f2ea0');
 const F=run?run.r.faze[run.f]:null,tilt=L.g.map((g,k)=>{const p=oslonac(L,S,k),k0=F&&p!=null?F.g[k]*Math.atan(.4/Math.max(1,p,g.n-1-p)):0;kutG[k]+=(k0-kutG[k])*(calm?1:Math.min(1,dt*5));return{p,a:kutG[k]}});
 const naGredi=(k,sl,dy=0)=>{const g=L.g[k],{p,a}=tilt[k],q=p??(g.n-1)/2,ox=X+(g.x+q+.5)*s,oy=Y+(g.y+1)*s,dx=(sl-q)*s;return[ox+dx*Math.cos(a)-dy*Math.sin(a),oy+dx*Math.sin(a)+dy*Math.cos(a)]};
 for(const i of L.f)if(i.t=='#'){const x=X+i.x*s,y=Y+i.y*s;kut(c,x+1,y+1,s-2,s-2,s*.08,'#5b6a72');kut(c,x+s*.1,y+s*.1,s*.8,s*.8,s*.05,'#77878f');for(const[p,q]of[[.2,.2],[.8,.2],[.2,.8],[.8,.8]])krug(c,x+p*s,y+q*s,s*.05,'#3c484f')}
 crtajZicu(S.w,'#7d4015','#e08a45');
 if(F&&!calm)for(const e of F.E.vod){if(Math.abs(e.i)<.02)continue;const br=Math.sign(e.i)*Math.min(2.2,.7+Math.abs(e.i)*.7);for(let k=0;k<2;k++){const q=(((t*br+k/2)%1)+1)%1;krug(c,X+(e.x+.5+DX[e.d]*q)*s,Y+(e.y+.5+DY[e.d]*q)*s,s*.055,'#fff3a0')}}
 // užad
 for(const i of A){const k=i.t=='w'?{b:i.b,s:i.s}:i.koc;if(!k)continue;const[x,y]=naGredi(k.b,k.s),[gx,gy]=sred(i);c.setLineDash([s*.1,s*.05]);crta(c,[[x,y],[X+gx*u-(i.t=='w'?0:0),Y+gy*u-(i.koc?i.R*u*.9:0)]],'#6b4a24',s*.055);c.setLineDash([])}
 const cr=(i,x,y,v,o={})=>{c.save();c.translate(x,y);dio(c,i,v,{br:b,t,...o});c.restore()};
 const Z=A.filter(jeZup),nn=F?.V.n||{};
 for(const i of A){if(i.t=='#'||i.t=='u'||i.t=='v')continue;const[x,y]=poz(i),e=F?.E.el[i.id]||0,o={a:(faz[i.id]||0)+(run?.a[i.id]||0)};if(i.t=='z'){o.sjaj=Math.min(1,Math.abs(e)/i.U)**2;if(F&&Math.abs(e)>1.1*i.U){o.lose=run.t%TF>.5||run.izv;o.sjaj=o.lose?0:1}}if(i.t=='t')o.on=F&&dolje(L,S,F.g,i.b,i.s)>0;if(i.t=='e')o.on=Math.abs(e)>=.9*i.U;if(F)o.n=nn[i.id]||0;if(run?.r.gr?.v=='zaglavi'&&run.f==run.r.faze.length-1&&jeZup(i)&&!calm&&run.t%TF<.7)o.a+=Math.sin(t*50)*.04;cr(i,X+x*u,Y+y*u,u,o)}
 for(const[p,q]of S.rem){const P=poId(p),Q=poId(q);if(P&&Q&&(!drag?.vuce||drag.i!=P&&drag.i!=Q))crtajRemen(poz(P),poz(Q),run?.a[p]||0)}
 // oznake ciljeva i izvora
 for(const i of Z){const[gx,gy,R]=sred(i),x=X+gx*u,y=Y+gy*u,v=Math.max(11,u*.46);c.save();c.translate(x,y);const N=F?nn[i.id]:null;
  if(i.t=='c'&&(i.n||n>=0)){const w=Math.max(2.5,u*.13),a=i.n&&!calm?t*i.n/60*2.1:-.4;strelica(c,R*u+u*.02,Math.sign(i.n||0),a,'#fff7d0',w*1.9);strelica(c,R*u+u*.02,Math.sign(i.n||0),a,'#c43d1f',w)}if(i.t=='p'&&!F)strelica(c,R*u*(R>1?.8:.98),Math.sign(i.n),-1.2,'#5a1a10',Math.max(2.5,u*.13));
  const re=[];if(b){if(F&&N)re.push(f1(Math.abs(N)));else if(!F&&(i.t=='p'||i.t=='c'&&i.n))re.push(f1(Math.abs(i.n)));if(!F&&(i.t=='p'&&(n<0||L.f.some(k=>'wGc'.includes(k.t)&&k.M))||i.t!='p'&&i.t!='m'&&i.t!='G'&&i.M))re.push(i.M+' Nm')}if(!F&&i.t=='w')re.push('');re.filter(Boolean).forEach((q,k,a)=>tekst(c,q,0,(k-(a.length-1)/2)*v*1.45,v,i.t=='c'&&F&&i.n?Math.abs(N-i.n)<1e-6?'#1b5743':'#a32c12':'#2f1f06','#fff2cce8'));
  if(i.koc&&F&&!F.st.slob[i.id]||i.koc&&!F){kut(c,-u*.22,-R*u*.98,u*.44,u*.4,3,'#463273')}c.restore()}
 // grede
 L.g.forEach((g,k)=>{const{p,a}=tilt[k];const V=S.k.find(i=>i.t=='v'&&i.b==k);if(p!=null){const v=V||{t:'v',b:k,s:p};if(!(drag?.vuce&&drag.i==V)){const[x,y]=poz(v);cr(v,X+x*u,Y+y*u,u)}}
  const q=p??(g.n-1)/2;c.save();c.translate(X+(g.x+q+.5)*s,Y+(g.y+1)*s);c.rotate(a);kut(c,-(q+.5)*s,-s*.07,g.n*s,s*.16,s*.05,'#5d3513');kut(c,-(q+.5)*s,-s*.07,g.n*s,s*.08,s*.04,'#a8642d');for(let i=0;i<g.n;i++)c.fillStyle='#f6d9a8',c.fillRect((i-q)*s-1.5,-s*.05,3,s*.09);
  if(g.rav&&!F){c.setLineDash([6,5]);crta(c,[[-(q+.5)*s,s*.16],[(g.n-q-.5)*s,s*.16]],'#c43d1f',2.5);c.setLineDash([])}
  for(const t of g.ter){c.save();c.translate((t.s-q)*s,-s*.56);sanduk(c,t.m,s,b,t.gore);c.restore()}for(const i of S.k)if(i.t=='u'&&i.b==k){c.save();c.translate((i.s-q)*s,-s*.56);dio(c,i,u,{br:b});c.restore()}if(b)for(const i of L.f)if(i.F&&i.b==k)tekst(c,'↓ '+i.F,(i.s-q)*s,-s*.3,Math.max(12,s*.25),'#2f1f06','#fff2cce8');c.restore();
  if(p==null){c.save();c.globalAlpha=.55+.25*Math.sin(t*3);tekst(c,'?',X+(g.x+q+.5)*s,Y+(g.y+1.5)*s,s*.42,'#4d3a78');c.restore()}});
 // greška
 if(lose){let P=null,r=1;if(lose.i){P=poz(lose.i);r=domet(lose.i)}if(P)krug(c,X+P[0]*u,Y+P[1]*u,(r+.35+.08*Math.sin(t*6))*u,null,'#d1341a',Math.max(3,u*.13))}
 if(vid){vid.t+=dt;const a=.55+.35*Math.sin(vid.t*6);if(vid.i){const[x,y]=poz(vid.i);c.save();c.globalAlpha=a;cr(vid.i,X+x*u,Y+y*u,u);c.restore();krug(c,X+x*u,Y+y*u,(domet(vid.i)+.3)*u,null,'#fff',3)}if(vid.w)crtajZicu(vid.w,'#fff','#2f8f6f',a);if(vid.rem)crtajRemen(...vid.rem,0,0,a);if(vid.t>5)vid=null}
 // zaliha
 for(const q of geo.T){const o=ostalo(q.k),I={...NOVI[q.k],r:0};kut(c,q.x-q.w/2,q.y-q.h/2,q.w,q.h,10,rem&&q.k=='r'?'#f0b23f':'#d9c8a0');c.save();c.globalAlpha=o>0?1:.3;c.translate(q.x,q.y-7);const v=I.t=='g'?[0,13,8.5,6.2][I.R]:I.t=='u'?16:I.t=='v'?15:14;
  if(q.k=='zica'){c.lineCap='round';for(const[k,z]of[['#7d4015',8],['#e08a45',4.5]])crta(c,[[-16,8],[-4,8],[-4,-8],[16,-8]],k,z)}else if(q.k=='r'){const G=geo;geo={...G,x:q.x,y:q.y-7,u:15};c.restore();c.save();c.globalAlpha=o>0?1:.3;crtajRemen([-1,0],[1,0],0,0,o>0?1:.3);geo=G}else{dio(c,I,v,{br:b,bez:true})}c.restore();
  const op=b?{b6:'6 V',b12:'12 V',z3:'3 V',z6:'6 V',o6:'6 Ω',o12:'12 Ω',m:'6 V',g1:'8',g2:'16',g3:'24'}[q.k]:'';c.save();c.globalAlpha=o>0?1:.45;tekst(c,(op?op+'  ':'')+'×'+o,q.x,q.y+q.h/2-10,14,'#2f1f06');c.restore()}
 if(rem?.a&&rem.id!=null){const p=poz(poId(rem.a)),q=naP(rem.x,rem.y);crtajRemen(p,q,0,0,.7)}
 if(drag?.vuce){const m=mjesto(drag.i,drag.x,drag.y);if(m){const[x,y]=poz(m);if(jeZup(m)&&Z.some(z=>zahvat(z,m)))krug(c,X+x*u,Y+y*u,domet(m)*u+4,null,'#fff',3);c.save();c.globalAlpha=.9;cr(m,X+x*u,Y+y*u,u);c.restore()}c.save();c.globalAlpha=m?.35:.8;cr(drag.i,drag.x,drag.y,u);c.restore()}}
let lt=0;function petlja(q){requestAnimationFrame(petlja);const dt=Math.min(.05,(q-lt)/1000);lt=q;if(!L||!geo)return;
 if(run){run.t+=dt;const F=run.r.faze,k=Math.min(F.length-1,Math.floor(run.t/TF));if(k!=run.f){run.f=k;zvukFaze(F[k])}const V=F[run.f].V.n;for(const i in V)run.a[i]=(run.a[i]||0)+V[i]/60*2.1*dt*(calm?.25:1);if(!run.izv&&run.t>F.length*TF)kraj2()}
 crtaj(q/1000,dt)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend();else if(st.snd)ac?.resume().catch(()=>{})});
document.addEventListener('touchstart',e=>{if(L&&e.cancelable&&!e.target.closest('button,a,dialog'))e.preventDefault()},{passive:false});for(const k of['gesturestart','dblclick'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
zvGumb();izbornik();requestAnimationFrame(petlja);
