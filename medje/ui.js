'use strict';
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const st=Object.assign({snd:true,n:4,tez:0,nac:0,kol:'sve',run:null,vid:false,pob:{}},(()=>{try{return JSON.parse(localStorage.getItem('medje'))}catch{}})()||{}),save=()=>{try{localStorage.setItem('medje',JSON.stringify(st))}catch{}};
// igrači: ime, akuzativ, boja, tamna boja znaka, boja natpisa, oblik znaka
const IG=[['Ti','tebe','#dc4f42','#8c2019','#fff','M0-14A14 14 0 1 1 0 14A14 14 0 1 1 0-14Z'],['Mande','Mande','#f0b73f','#7d5207','#2b1d02','M-12-12H12V12H-12Z'],['Grga','Grgu','#5674d8','#22387f','#fff','M0-17L17 0L0 17L-17 0Z'],['Roza','Rozu','#efe6d2','#5d5342','#2a251b','M-8-14H8L16 0L8 14H-8L-16 0Z'],['Joža','Jožu','#5fb35c','#1f5a24','#0e2a10','M-13-13H13V2Q13 11 0 17Q-13 11-13 2Z']];
const TEZN=['Lako','Srednje','Teško'],obl=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c,ceta=n=>`${n} ${obl(n,'četa','čete','četa')}`,kraja=n=>`${n} ${obl(n,'kraj','kraja','krajeva')}`,CETU={1:'četu'},cetu=n=>obl(n,1,0,0)?`${n} četu`:ceta(n);
const zadTxt=z=>!z?`Drži ${kraja(CILJ)} cijeli krug.`:z[0]=='p'?`Drži pokrajine ${POKR[z[1]].n} i ${POKR[z[2]].n} cijeli krug.`:z[0]=='i'?`Izbaci ${IG[z[1]][1]} iz igre.`:`Drži ${kraja(z[1])} s barem dvije čete cijeli krug.`;

// zvuk: na iPhoneu "playback" radi i u tihom načinu
let ac;const sess=()=>{try{navigator.audioSession.type=st.snd?'playback':'auto'}catch{}};
function wake(){if(!st.snd)return;try{if(!ac){sess();ac=new(window.AudioContext||window.webkitAudioContext)()}if(ac.state!='running')ac.resume()}catch{}}for(const n of['touchend','pointerup','click','keydown'])addEventListener(n,wake,true);
function ton(f,t,d,v,type='sine',f2){if(!st.snd||!ac||ac.state!='running')return;const n=ac.currentTime+t,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)}
const zvuk={poj:()=>ton(180,0,.12,.25,'triangle',90),koc:()=>{for(let i=0;i<3;i++)ton(700+Math.random()*700,i*.035,.03,.07,'square')},osv:()=>[392,523,659].forEach((f,i)=>ton(f,i*.07,.22,.13,'triangle')),pad:()=>[330,262,196].forEach((f,i)=>ton(f,i*.09,.25,.13,'triangle')),red:()=>[523,784].forEach((f,i)=>ton(f,i*.12,.35,.12)),pob:()=>[392,523,659,784,1047].forEach((f,i)=>ton(f,i*.13,.5,.15,'triangle')),por:()=>[392,330,262,196].forEach((f,i)=>ton(f,i*.2,.5,.13,'triangle'))};
for(const b of document.querySelectorAll('.snd')){b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="v"/></svg>';b.onclick=()=>{st.snd=!st.snd;save();sess();if(st.snd)wake();else ac?.suspend();zvGumb()}}
function zvGumb(){for(const b of document.querySelectorAll('.snd')){b.querySelector('.v').setAttribute('d',st.snd?'M17 9q2 3 0 6M20 6q4 6 0 12':'M17 9l5 6M22 9l-5 6');b.setAttribute('aria-label',st.snd?'Isključi zvuk':'Uključi zvuk')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend();else if(st.snd)ac?.resume().catch(()=>{})});

function dlg(h,b,z){const d=$('dlg');$('df').innerHTML=h+b.map(([t,,g],i)=>`<button value="${i}" class="${g?'go':''}">${t}</button>`).join('');d.onclose=()=>{const v=d.returnValue;d.returnValue='';if(v!==''&&b[+v])b[+v][1]?.();else z?.()};if(!d.open){d.returnValue='';d.showModal()}}
function pomoc(z){dlg(`<h2>Kako se igra</h2><ul><li><b>Pojačaj:</b> dodirni svoj kraj i postavi nove čete. Dobivaš po jednu za svaka tri kraja, najmanje tri, i dodatak za cijelu pokrajinu.</li><li><b>Napadni:</b> dodirni svoj kraj, pa susjeda. Postotak pokazuje izglede ako ideš do kraja. Isprekidane crte na moru su brodske veze.</li><li>Napadač baca do tri kockice, a branitelj do dvije. Uspoređuju se najveće, a kad su jednake, dobiva branitelj.</li><li><b>Premjesti:</b> jednom na kraju poteza možeš preseliti čete kroz svoje povezane krajeve.</li><li>Kad u potezu osvojiš barem jedan kraj, dobivaš kartu. Tri iste vrijede 6 četa, a tri različite 8.</li><li><b>Pobjeda:</b> osvoji ${kraja(CILJ)} ili ispuni tajni zadatak, pa izdrži dok opet ne dođeš na red. Isto vrijedi za protivnike, zato ih ne puštaj predaleko.</li></ul>`,[['U redu',z,1]],z)}

// ---- karta ----
const podl=`<g fill="none" stroke-linejoin="round">${[[26,'#1b5868'],[15,'#216374'],[6,'#2a7183']].map(([w,b])=>`<path d="${KRAJ.map(k=>k.d).join('')}" stroke="${b}" stroke-width="${w}"/>`).join('')}</g><path d="M-900 -400H1300V900H372L352 470L320 440L240 360L150 300L150 220L100 150L40 150L14 128L-900 40Z" fill="#33575a"/><g fill="none" stroke="#a9d3d6" stroke-width="1.6" stroke-dasharray="3 4">${BROD.map(([a,b])=>{a=KRAJ[a];b=KRAJ[b];return`<path d="M${a.x} ${a.y}${a.n=='Cres'&&b.n=='Brač'?'Q30 380 ':'L'}${b.x} ${b.y}"/>`}).join('')}</g>`;
const medjeS=MEDJE.slice().sort((a,b)=>a[1]-b[1]).map(([d,v])=>`<path d="${d}" stroke-width="${[1.6,1.3,4][v]}" stroke="${['#0b2f3a','#0b2f3a90','#0b2f3a'][v]}"/>`).join('');
$('mk').innerHTML=podl+KRAJ.map(k=>`<path d="${k.d}" fill="${IG[[0,1,4,3,2][k.p]][2]}"/>`).join('')+`<g fill="none">${medjeS}</g>`+KRAJ.map((k,i)=>{const p=[0,1,4,3,2][k.p];return`<g transform="translate(${k.x} ${k.y})"><path d="${IG[p][5]}" fill="${IG[p][3]}"/><text y="5.5" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">${1+i*7%9}</text></g>`}).join('');
$('karta').innerHTML=podl+`<g id="kl">${KRAJ.map(k=>`<path class="k${k.o?' oto':''}" data-i="${k.i}" d="${k.d}"/>`).join('')}</g><g fill="none" pointer-events="none" stroke-linejoin="round" stroke-linecap="round">${medjeS}</g><g id="okv"></g><g id="str"></g>`
 +POKR.map((r,i)=>{const w=r.n.length*5.1+34;return`<g class="pk" data-r="${i}" transform="translate(${r.x} ${r.y})"><rect x="${-w/2}" y="-11" width="${w}" height="21" rx="6"/><text y="4">${r.n} +${r.b}</text></g>`}).join('')
 +KRAJ.map(k=>`<g class="zn" data-i="${k.i}" role="button" tabindex="0" transform="translate(${k.x} ${k.y-4})"><circle r="21" fill="transparent"/><g><path class="ob"/><text class="br" y="5.3"></text></g><text class="ime" y="27">${k.n}</text><g class="pil" hidden transform="translate(0 23)"><rect x="-20" y="-8.5" width="40" height="17" rx="5"/><text y="4.4"></text></g></g>`).join('');
const put=[...document.querySelectorAll('#kl .k')],zn=[...document.querySelectorAll('.zn')],pk=[...document.querySelectorAll('.pk')];

// ---- stanje prikaza ----
let G=null,od=-1,zad=false,brzo=false,ses=0,pon=null,isp='',krug=false,istak=-1,izg=[];
const cilji=()=>{if(od<0||G.t||zad||G.sel)return[];if(G.f==1)return SUS[od].filter(s=>G.o[s]!=0);if(G.f==2)return povezani(G,od).filter(i=>i!=od);return[]};
const moze=i=>G.o[i]==0&&(G.f==0||(G.a[i]>1&&(G.f==1?SUS[i].some(s=>G.o[s]):povezani(G,i).length>1)));
function crtaj(A=G.a,O=G.o){const C=cilji(),naRedu=!G.t&&!zad&&!G.sel;let okv='';
 KRAJ.forEach((k,i)=>{const g=IG[O[i]],z=zn[i],c=C.includes(i);put[i].style.fill=g[2];put[i].classList.toggle('ne',naRedu&&(od>=0?i!=od&&!c:G.f>0&&!moze(i)&&G.o[i]==0));
  z.querySelector('.ob').setAttribute('d',g[5]);z.querySelector('.ob').style.fill=g[3];z.querySelector('.br').textContent=A[i];z.querySelector('.ime').style.cssText=`fill:${g[4]};stroke:${g[4]=='#fff'?g[3]:g[2]}`;
  const p=c&&G.f==1,pil=z.querySelector('.pil');pil.toggleAttribute('hidden',!p);z.querySelector('.ime').toggleAttribute('hidden',p);let iz='';if(p){iz=Math.max(1,Math.min(99,Math.round(izgled(G.a[od]-1,G.a[i])*100)))+' %';pil.lastChild.textContent=iz}
  z.setAttribute('aria-label',`${k.n}, ${IG[O[i]][0]}, ${ceta(A[i])}${iz?', izgledi '+iz:''}`);
  if(i==od||c||istak==k.p)okv+=`<path class="okv ${c?'cil':''}" d="${k.d}"/>`});
 $('okv').innerHTML=okv;pk.forEach((e,r)=>{const v=O[KRAJ.find(k=>k.p==r).i],d=KRAJ.every(k=>k.p!=r||O[k.i]==v);e.firstChild.style.fill=d?IG[v][2]:'';e.lastChild.style.fill=d?IG[v][4]:''});
 $('ig').innerHTML=Array.from({length:G.n},(_,j)=>j).map(p=>{let k=0,c=0;O.forEach((q,i)=>{if(q==p){k++;c+=A[i]}});return`<div class="ig ${G.t==p&&G.kraj==null?'t':''} ${k?'':'x'}" style="--c:${IG[p][2]}" aria-label="${IG[p][0]}: ${kraja(k)}, ${ceta(c)}, karata ${G.k[p].length}"><span>${IG[p][0]}</span><b><svg viewBox="0 0 12 12"><path d="M2 0h1.6v1H11L9 4l2 3H3.600V12H2z"/></svg>${k}<svg viewBox="0 0 12 12"><path d="M6 0a2.800 2.800 0 0 1 1.700 5L10 12H2L4.300 5A2.800 2.800 0 0 1 6 0z"/></svg>${c}</b></div>`}).join('');
 $('ttl').textContent=G.t?`Kolo ${G.kolo}: igra ${IG[G.t][0]}`:`Kolo ${G.kolo}: tvoj red`;$('cilj').textContent=zadTxt(G.z&&G.z[0]);
 document.querySelectorAll('.kor span').forEach((e,i)=>e.classList.toggle('on',G.f==i))}

const KART=['M6 20L16 6M14 4l5 5M4 16l5 5','M7 21V10a5 5 0 0 1 10 0v11M7 21h3M14 21h3','M3 16h18l-3 5H6zM11 13V3l7 10z'],karte=()=>G.k[0].length?`<span class="kr" aria-label="Tvoje karte">${G.k[0].slice().sort().map(v=>`<svg viewBox="0 0 24 26"><path d="${KART[v]}"/></svg>`).join('')}</span>`:'';
const reci=(a,b='')=>$('msg').innerHTML=`<div>${a}</div>`+(b?`<small>${b}</small>`:'');
function gumbi(L){$('gmb').replaceChildren(...L.filter(Boolean).map(x=>{if(x instanceof Node)return x;const b=document.createElement('button');b.textContent=x[0];b.onclick=x[1];if(x[2])b.className='go';return b}))}
function seg(L,v,f){const d=document.createElement('div');d.className='seg';for(const[t,w]of L){const b=document.createElement('button');b.textContent=t;b.className=w==v?'on':'';b.setAttribute('aria-pressed',w==v);b.onclick=()=>f(w);d.append(b)}return d}
const KOL=[['1',1],['Pola','pola'],['Sve','sve']],kolS=()=>seg(KOL,st.kol,v=>{st.kol=v;save();panel()}),kol=n=>st.kol=='sve'?n:st.kol=='pola'?Math.ceil(n/2):Math.min(1,n);
const prijeti=()=>{for(let q=1;q<G.n;q++)if(G.ziv[q]&&stigao(G,q)){const z=G.z&&G.z[q];return`Oprez, ${IG[q][0]} pobjeđuje kad dođe na red! ${z?z[0]=='p'?`Drži: ${POKR[z[1]].n} + ${POKR[z[2]].n}`:`Drži ${z[1]} krajeva po 2 čete`:''}`}return''};

function panel(){crtaj();if(G.t||zad)return;const p0=pon&&['Poništi',()=>{const s=pon;pon=null;Object.assign(G,JSON.parse(s));od=-1;spremi();panel()}],pr=prijeti(),jaS=stigao(G,0);
 if(G.f==0){const t=trojka(G.k[0]);reci(isp||`Postavi još ${cetu(G.r)}. Dodirni svoj kraj.`,pr||(isp?`Postavi još ${cetu(G.r)}.`:karte()));gumbi([kolS(),t&&[`Karte +${t.v}`,()=>{pon??=JSON.stringify(G);radi({t:'karte'})},1],p0])}
 else if(G.sel){const m=G.a[G.sel.x]-1,h=Math.ceil(m/2);reci(`Osvojeno: ${KRAJ[G.sel.y].n}.`,`Koliko još četa seliš iz: ${KRAJ[G.sel.x].n}?`);gumbi([['Nijednu',()=>seli(0)],h<m&&[`Pola (${h})`,()=>seli(h)],[`Sve (${m})`,()=>seli(m),1]])}
 else if(G.f==1){reci(isp||(od<0?'Dodirni kraj iz kojeg napadaš.':`${KRAJ[od].n} napada. Dodirni susjeda.`),pr||(jaS?'Cilj je tu! Zadrži ga do svog idućeg poteza.':karte()));gumbi([seg([['Do kraja',false],['Jedno bacanje',true]],krug,v=>{krug=v;panel()}),p0,['Dalje',()=>{pon=null;od=-1;isp='';radi({t:'dalje'})},1]])}
 else{reci(od<0?'Dodirni kraj iz kojeg seliš čete.':'Dodirni kamo sele. Time završava potez.',pr||'Možeš i preskočiti.');gumbi([kolS(),['Završi potez',()=>{od=-1;radi({t:'kraj'})},1]])}
 isp=''}
const seli=n=>{const y=G.sel.y,x=G.sel.x;od=-1;radi({t:'sel',n},()=>{od=moze(y)?y:moze(x)?x:-1})};
function dodir(i){if(!G||G.kraj!=null)return;istak=-1;if(G.t){ubrzaj();return}if(zad||G.sel)return;
 if(G.f==0){if(G.o[i]!=0){isp='To nije tvoj kraj.';return panel()}pon??=JSON.stringify(G);return radi({t:'poj',x:i,n:kol(G.r)})}
 const C=cilji();if(C.includes(i)){const x=od;if(G.f==1){pon=null;return radi({t:'nap',x,y:i,krug},()=>{od=G.sel?-1:moze(x)?x:-1})}od=-1;return radi({t:'prem',x,y:i,n:kol(G.a[x]-1)})}
 if(G.o[i]==0&&moze(i))od=od==i?-1:i;else{isp=G.o[i]?(G.f==1?(od<0?'Prvo dodirni svoj kraj.':'Taj kraj nije susjedan.'):'To nije tvoj kraj.'):G.a[i]<2?'Tu je samo jedna četa, a ona mora ostati.':G.f==1?'Taj kraj nema protivnika za susjeda.':'Taj kraj nije povezan s drugima.';od=-1}panel()}
$('karta').addEventListener('click',e=>{const k=e.target.closest('[data-i]'),r=e.target.closest('[data-r]');if(k)dodir(+k.dataset.i);else if(G&&G.t&&G.kraj==null)ubrzaj();else if(G&&!zad){istak=r&&istak!=+r.dataset.r?+r.dataset.r:-1;if(!r)od=-1;panel()}});
$('karta').addEventListener('keydown',e=>{const k=e.target.closest('.zn');if(k&&(e.key=='Enter'||e.key==' ')){e.preventDefault();dodir(+k.dataset.i)}});
const ubrzaj=()=>{brzo=true;gumbi([])},ceka=ms=>new Promise(r=>setTimeout(r,brzo?ms*.12:ms)),spremi=()=>{st.run=G.kraj==null&&G.ziv[0]?G:null;save()};
const udar=i=>{const g=zn[i].children[1];g.classList.remove('udar');void g.getBoundingClientRect();g.classList.add('udar')};
const TOC={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},kocka=(n,p,g)=>`<svg class="${g?'g':''}" style="--c:${IG[p][3]};--t:#fff" viewBox="0 0 32 32">${TOC[n].map(j=>`<circle cx="${7+j%3*9}" cy="${7+(j/3|0)*9}" r="3.200"/>`).join('')}</svg>`;

// odigra jednu radnju: stanje se mijenja i sprema odmah, a prikaz ga sustiže
async function radi(k,posl){if(zad)return;const s=ses,p=G.t,A=G.a.slice(),O=G.o.slice(),e=izvedi(G,k);if(!e)return panel();zad=true;
 if(e.pad){G.s??=[0,0];if(!p)G.s[0]++;if(!e.b){G.s[1]++;izg.push(k.y)}}spremi();
 if(k.t=='nap'){const x=KRAJ[k.x],y=KRAJ[k.y],L=Math.hypot(y.x-x.x,y.y-x.y),f=t=>`${x.x+(y.x-x.x)*t} ${x.y-4+(y.y-x.y)*t}`,g=Math.min(.42,18/L);
  od=-1;crtaj(A,O);$('str').innerHTML=`<path class="str" d="M${f(g)}L${f(1-g)}" stroke="#fff"/><circle cx="${f(1-g).split(' ')[0]}" cy="${f(1-g).split(' ')[1]}" r="7" fill="#fff"/>`;if(!p)gumbi([]);
  const T=(p?.75:1)*Math.max(130,Math.min(430,1500/e.L.length));
  for(const r of e.L){A[k.x]=r.a;A[k.y]=r.d;const m=Math.min(r.A.length,r.D.length);$('msg').innerHTML=`<div>${x.n} → ${y.n}</div><div class="kk"><span>${r.A.map((n,i)=>kocka(n,p,i>=m||n<=r.D[i])).join('')}</span><span>${r.D.map((n,i)=>kocka(n,e.b,i>=m||n<r.A[i])).join('')}</span></div>`;crtaj(A,O);udar(k.y);if(!brzo)zvuk.koc();await ceka(T);if(s!=ses)return}
  $('str').innerHTML='';if(e.pad){if(!p)zvuk.osv();else if(!e.b)zvuk.pad()}
  if(e.izb>0&&!p)isp=`${IG[e.izb][0]} ispada! Karte prelaze tebi.`;else if(!p&&!e.pad)isp=k.krug?`${x.n}: ${ceta(G.a[k.x])}, ${y.n}: ${ceta(G.a[k.y])}.`:'Napad je odbijen.'}
 else if(k.t=='poj'){crtaj();udar(k.x);if(!brzo)zvuk.poj();if(p)reci(`${IG[p][0]} pojačava: ${KRAJ[k.x].n} +${e.n}`);await ceka(p?520:120)}
 else if(k.t=='sel'&&e.n||k.t=='prem'){const y=k.t=='sel'?e.y:k.y;crtaj();udar(y);if(!brzo)zvuk.poj();await ceka(p?260:120)}
 else if(k.t=='karte'&&p){reci(`${IG[p][0]} mijenja karte za ${ceta(e.v)}.`);await ceka(650)}
 if(s!=ses)return;zad=false;posl?.();dalje(p)}
function dalje(p){if(G.kraj!=null||!G.ziv[0])return zavrsi();if(G.t!=p&&!G.t)tvojRed();else if(G.t!=p&&!p){izg=[];brzo=false;od=-1;pon=null}
 if(G.t){crtaj();if(!brzo)gumbi([['Ubrzaj',ubrzaj]]);const s=ses;ceka(G.t!=p?300:90).then(()=>{if(s==ses&&G.t&&!zad)radi(aiKorak(G))})}else panel()}
function tvojRed(){brzo=false;pon=null;od=-1;zvuk.red();if(izg.length){const L=[...new Set(izg)].filter(i=>G.o[i]);if(L.length)isp=`Izgubljeno: ${L.length>4?kraja(L.length):L.map(i=>KRAJ[i].n).join(', ')}.`}izg=[]}
// gotova partija upisuje se jednom, i kad iz nje izađeš prije završne poruke
function upisi(){if(!G||G.upis||G.kraj==null&&G.ziv[0])return;G.upis=true;const P=st.pob[G.tez[1]]??=[0,0];P[1]++;if(G.kraj===0)P[0]++;st.run=null;save()}
function zavrsi(){const w=G.kraj===0,s=G.s||[0,0];crtaj();gumbi([]);reci('');upisi();w?zvuk.pob():zvuk.por();
 const z=G.kraj!=null&&G.z?`<p>${w?'Tvoj zadatak':'Pobjednički zadatak'}: ${zadTxt(G.z[G.kraj])}</p>`:'';
 dlg(`<h2>${w?'Pobjeda!':G.kraj!=null?`Pobjednik: ${IG[G.kraj][0]}`:'Ostaješ bez krajeva'}</h2>${z}<p>Kolo ${G.kolo}. Osvojeno: ${kraja(s[0])}, izgubljeno: ${kraja(s[1])}.</p>`,[['Nova igra',nova,1],['Izbornik',izbornik]],izbornik)}

// ---- izbornik ----
function izbornik(){upisi();ses++;G=null;zad=false;$('play').hidden=true;$('menu').hidden=false;$('nast').hidden=!st.run;$('nova').classList.toggle('go',!st.run);
 for(const s of document.querySelectorAll('[data-o]'))for(const b of s.children){const on=st[s.dataset.o]==b.dataset.v;b.className=on?'on':'';b.setAttribute('aria-pressed',on)}
 const L=TEZN.map((t,i)=>st.pob[i]&&`${t}: ${st.pob[i][0]} od ${st.pob[i][1]}`).filter(Boolean);$('stat').textContent=L.length?'Pobjede. '+L.join(', ')+'.':''}
for(const s of document.querySelectorAll('[data-o]'))s.onclick=e=>{const b=e.target.closest('button');if(b){st[s.dataset.o]=+b.dataset.v;save();izbornik()}};
function otvori(g){ses++;G=g;od=-1;zad=false;brzo=false;pon=null;isp='';izg=[];istak=-1;$('str').innerHTML='';$('menu').hidden=true;$('play').hidden=false;reci('');gumbi([]);dalje(G.t)}
function nova(){const g=novaIgra({n:st.n,tez:st.tez,nac:st.nac});st.run=g;save();const k=()=>{st.vid=true;save();otvori(g)};if(st.vid)k();else pomoc(k)}
$('nova').onclick=()=>st.run?dlg('<h2>Nova igra?</h2><p>Započeta partija će nestati.</p>',[['Nova igra',nova,1],['Odustani']]):nova();
$('nast').onclick=()=>otvori(st.run);$('hb').onclick=()=>pomoc();$('upit').onclick=()=>pomoc();$('back').onclick=()=>izbornik();
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
zvGumb();izbornik();
