'use strict';
/* Sučelje: kamera, dodir, gumbi i petlja. */
const $=s=>document.querySelector(s),cv=$('#c'),g0=cv.getContext('2d'),mirno=matchMedia('(prefers-reduced-motion:reduce)').matches;
const spremi=(k,v)=>{try{localStorage.setItem('pcrta-'+k,JSON.stringify(v))}catch{}},ucitaj=(k,d)=>{try{return JSON.parse(localStorage.getItem('pcrta-'+k))??d}catch{return d}};
const samoDodir=matchMedia('(hover:none) and (pointer:coarse)').matches;
const KARTE={},kartaZa=b=>{const m=BITKE[b].mapa;return KARTE[m]||=slozi(MAPE[m])};let raz_=ucitaj('razine',{}),lako=ucitaj('lako',0);const sve=location.hash=='#sve',zvjezda=i=>raz_[RAZINE[i]]?.z||0;
/* razina je otvorena kad je prošla prethodna; nova mapa otvara se već nakon treće razine prethodne */
const otvorena=i=>sve||!i||zvjezda(i)>0||zvjezda(i-1)>0||i%5==0&&zvjezda(i-3)>0;
let izabrana=ucitaj('razina',RAZINE[0]);if(!RAZINE.includes(izabrana)||!otvorena(RAZINE.indexOf(izabrana)))izabrana=RAZINE[0];
let bitka=izabrana,karta=kartaZa(bitka),I=new Igra(karta,bitka),sl=null,W=0,H=0,dpr=1,t=0,zad=0,brzina=1,pauza=false,zaslon='naslov',vrsta=null,duh=null,odabir=null,kraj=0,mis=null;const tipke=new Set();
const kam={x:0,y:VIS/2,z:1,min:.3,max:3,sx:0,sy:0};
function pristaje(){const G=56,D=$('#dolje').getBoundingClientRect().height||140,z=Math.min(W/(SIR-30),(H-G-D)/(VIS-60));kam.min=z;kam.z=Math.max(z,Math.min(W/SIR,z*1.12));kam.max=Math.max(2.6,z*2.6);kam.sx=0;kam.sy=(G-D)/2;kam.x=0;kam.y=VIS/2;granice()}
function granice(){kam.z=Math.min(kam.max,Math.max(kam.min,kam.z));const a=Math.max(0,SIR/2-W/2/kam.z+Math.abs(kam.sx)/kam.z+20),b=Math.max(0,VIS/2-H/2/kam.z+130/kam.z);kam.x=Math.max(-a,Math.min(a,kam.x));kam.y=Math.max(VIS/2-b,Math.min(VIS/2+b,kam.y))}
const uMapu=(x,y)=>[(x-W/2-kam.sx)/kam.z+kam.x,(y-H/2-kam.sy)/kam.z+kam.y];
function poljeNa(x,y){const[X,Y]=uMapu(x,y),a=X/T,b=Y/TV;return{c:Math.round((a+b)/2),r:Math.round((b-a)/2)}}
function velicina(){W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);pristaje();const S=Math.min(2.5,Math.max(1.25,Math.ceil(kam.z*dpr*1.35*4)/4));if(!sl||Math.abs(sl.S-S)>.3)sl=new Slika(karta,S)}

/* ---- gumbi ---- */
for(const[v,d]of[...Object.entries(KULE),...Object.entries(PREPREKE)]){const b=document.createElement('button');b.className='kar '+(KULE[v]?'or':'pr');b.dataset.v=v;b.innerHTML=`<kbd>${KULE[v]?'':'⇧'}${$('#karte').children.length%6+1}</kbd><canvas aria-hidden="true"></canvas><b>${d.kratko||d.ime}</b><i></i>`;ikona(b.children[1],v);b.onmouseenter=b.onfocus=()=>savjet(v,b);b.onmouseleave=b.onblur=()=>savjet(null);b.onclick=()=>biraj(vrsta==v?null:v);$('#karte').append(b)}
let cekP;function poruka(s,dugo,sek=3.2){const p=$('#por');p.textContent=s;p.hidden=!s;clearTimeout(cekP);if(s&&!dugo)cekP=setTimeout(()=>p.hidden=true,sek*1000)}
const ocjena=(ime,n)=>`<div><dt>${ime}</dt><dd class="oc">${[1,2,3,4,5].map(i=>`<i${i<=n?' class="da"':''}></i>`).join('')}</dd></div>`;
const OCJ={mitraljez:[5,1,2,1],snajper:[4,1,4,1],ptop:[1,5,3,1],minobacac:[4,2,4,4],patop:[2,2,2,1],haubica:[4,3,5,5]};
function savjet(v,b){const e=$('#sav');e.hidden=!v;if(!v)return;const K=KULE[v],P=PREPREKE[v],o=OCJ[v];
  e.innerHTML=`<b>${(K||P).ime}</b><p>${(K||P).opis}</p>`+(K?`<dl>${ocjena('Protiv pješaka',o[0])}${ocjena('Protiv oklopa',o[1])}${ocjena('Domet',o[2])}${ocjena('Skupine',o[3])}${ocjena('Avioni',K.zrak?K.nebo?5:3:0)}</dl>`:`<p class="m">${P.hp?`Izdržljivost ${P.hp}. Popravlja se nakon vala.`:v=='mine'?'Potrošene mine se ne obnavljaju.':'Dobro dođe ispred zida ili ježeva.'}</p>`);
  const r=b.getBoundingClientRect();e.style.left=Math.max(8,Math.min(W-e.offsetWidth-8,r.left+r.width/2-e.offsetWidth/2))+'px';e.style.bottom=H-r.top+10+'px'}
function biraj(v){if(v&&!I.dostupno(v)){Zvuk.sviraj('ne');poruka(I.b.br<OTKLJUCA[v]?`${(KULE[v]||PREPREKE[v]).ime}: dolazi u ${OTKLJUCA[v]}. razini.`:'To u ovoj razini nemaš.');return}vrsta=v;duh=v&&mis?poljeNa(...mis):null;odabir=null;poruka('');osvjezi()}
const ikNep=(c,v)=>{const g=c.getContext('2d');c.width=80;c.height=60;g.scale(2,2);if(!NEP[v].vozilo&&!NEP[v].zrak){g.translate(20,27);pjesadija(g,0,0,v,{boja:'#687056',kaciga:'#555c4b',kor:0,stoji:1,smj:1})}else if(NEP[v].zrak){g.translate(20,19);g.scale(...v=='kolibri'?[.29,.29]:[.3,.3]);zrakoplov(g,v,0,0,0,-.35,0)}else{const s={trokupolac:.34,flak88:.31,kv1:.33,sig33:.36,plamen:.33,ferdinand:.29,kraljevski:.28,jagdtigar:.27,srednji:.37,jurisni:.37,transporter:.36,teski:.32,oklopni:.43,laki:.44,motor:.43}[v];g.translate(20,22);g.scale(s,s);vozilo(g,0,0,-.35,v)}};
let valPrikaz=-1;function prikaziVal(){const n=I.stanje=='mir'?I.val:I.val-1;if(valPrikaz==n)return;valPrikaz=n;const e=$('#sastav');e.textContent='';const z=I.b.valovi[n].reduce((a,[k,b])=>(a[k]=(a[k]||0)+b,a),{});for(const[k,b]of Object.entries(z)){const s=document.createElement('span'),c=document.createElement('canvas');ikNep(c,k);s.title=NEP[k].ime;s.append(c,String(b));e.append(s)}}
const veliko=s=>s[0].toUpperCase()+s.slice(1);
function podMisem(){const e=$('#nad0');if(zaslon!='igra'||!mis||vrsta||pr.size){e.hidden=true;return null}const[X,Y]=uMapu(...mis);let n=26,m=null;for(const o of I.nep){if(o.skriven)continue;const[a,b]=iso(o.x,o.y,12),d=Math.hypot(a-X,b-Y);if(d<n)n=d,m=o}
  if(m){e.innerHTML=`<b>${veliko(m.d.jedan)}</b> ${Math.ceil(m.hp)} / ${Math.round(m.max)}<br>${m.d.slab}${m.putnici?`<br>U njemu: ${m.putnici} pješaka`:''}`;e.hidden=false;e.style.left=Math.min(W-220,mis[0]+18)+'px';e.style.top=Math.max(60,mis[1]-58)+'px';return null}e.hidden=true;
  return predmetNa(X,Y,32)}
function predmetNa(X,Y,n){let m=null;for(const o of[...I.kule,...I.prep]){const[a,b]=iso(o.c,o.r,8),d=Math.hypot(a-X,(b-Y)*1.3);if(d<n)n=d,m=o}if(!m)for(const z of I.zgrade){const[a,b]=iso(z.c,z.r);if(!z.pad&&Math.abs(X-a)<62&&Y<b+30&&Y>b-130)m=z}const o=I.most;if(!m&&o?.stanje=='cijel'){const[a,b]=iso(o.x,o.y);if(Math.hypot(X-a,(Y-b+18)*1.2)<66)m=o}return m}
const opisVala=v=>Object.entries(v.reduce((a,[k,n])=>(a[k]=(a[k]||0)+n,a),{})).map(([k,n])=>`${n} ${n==1?NEP[k].jedan:n<5?NEP[k].par:NEP[k].ime}`).join(', ');
const zar=n=>n.toFixed(1).replace('.',',').replace(',0','');
const tx=(s,v)=>{const e=$(s);if(e.textContent!==String(v))e.textContent=v};
function osvjezi(){
  tx('#nov',I.novac);tx('#voj',I.vojnici);$('#mosto').hidden=!I.cuvan;if(I.cuvan)tx('#ms',Math.ceil(I.cuvan.hp/I.cuvan.max*100)+' %');tx('#vl',`${I.val}/${I.b.valovi.length}`);
  for(const b of $('#karte').children){const v=b.dataset.v,K=KULE[v],n=K?K.cijena:I.zaliha[v];const i=b.lastChild,im=I.dostupno(v),s=!im?(I.b.br<OTKLJUCA[v]?`razina ${OTKLJUCA[v]}`:'nema'):K?String(n):`još ${n}`;if(i.textContent!=s)i.textContent=s;b.classList.toggle('ne',!im||(K?I.novac<n:!n));b.setAttribute('aria-pressed',vrsta==v)}
  const mir=I.stanje=='mir';$('#val').disabled=!mir;tx('#val b',mir?`Pošalji val ${I.val+1}`:`Val ${I.val} u tijeku`);$('#val').title=mir&&I.sljedeci?opisVala(I.sljedeci):'';tx('#val span',mir?I.b.juris&&I.val?`kreće za ${Math.max(1,Math.ceil(I.odmor))}`:'Razmaknica':`još ${I.nep.length+I.avioni.length+I.red.length}`);prikaziVal();
  {const s=I.sef,e=$('#sefb');e.hidden=!s||I.stanje!='val'||s.hp<=0;if(!e.hidden){tx('#sefb b',veliko(s.d.jedan));$('#sefb i').style.width=Math.max(0,s.hp/s.max*100)+'%'}}
  if(odabir&&!I.kule.includes(odabir)&&!I.prep.includes(odabir)&&!(odabir.zgrada&&!odabir.pad)&&!(odabir.most&&odabir.stanje=='cijel'))odabir=null;const o=$('#oda');o.hidden=!odabir;
  if(odabir?.zgrada||odabir?.most){const mo=odabir.most;$('#oda').classList.remove('grane');tx('#on',mo?'Minirani most':'Minirana zgrada');tx('#oo',mo?'Digni ga kad je pun: svi na njemu propadnu. Može samo jednom u bitci.':'Sruši je na cestu: uništi ili ošteti sve u označenom krugu, a ruševine zatrpaju prolaz.');$('#nad').hidden=false;$('#nad2').hidden=$('#pro').hidden=true;if($('#nad').dataset.h){$('#nad').textContent='';delete $('#nad').dataset.h}$('#nad').disabled=mo?false:I.novac<ZGRADA.cijena;tx('#nad',mo?'Digni most':`Sruši za ${ZGRADA.cijena}`)}
  else if(odabir){const k=odabir,K=KULE[k.v];$('#pro').hidden=k.v=='rusevina';if(K){const b=I.brojke(k),c=I.cijenaNad(k);tx('#on',k.raz>2?`${K.ime}: ${K.grane[k.gr].ime.toLowerCase()}`:`${K.ime}, razina ${k.raz}`);tx('#oo',k.van?'Razbijeno. Ne puca dok ga ne popraviš.':`Izdržljivost ${Math.ceil(k.hp)} od ${I.maxHp(k)}. Šteta ${Math.round(b.steta)}, domet ${zar(b.domet)}, ${zar(b.paljba)} hitaca u sekundi. Uništio: ${k.ubio||0}.${I.zaklonjen(k)?' Zaklonjen rovom.':''}${I.uRusevini(k)?' U ruševini: veći domet i manja šteta.':''}`);$('#nad').hidden=!c&&!k.van;const pc=I.cijenaPop(k);$('#nad').disabled=I.novac<(k.van?pc:c);const gr=k.raz==2&&!k.van;$('#nad2').hidden=!gr;$('#nad2').disabled=I.novac<c;$('#oda').classList.toggle('grane',gr);if(gr)['#nad','#nad2'].forEach((s,i)=>{const G=K.grane[i],h=`<b>${G.ime}, ${c}</b><span>${G.opis}</span>`;if($(s).dataset.h!=h){$(s).innerHTML=h;$(s).dataset.h=h}});else{if($('#nad').dataset.h){$('#nad').textContent='';delete $('#nad').dataset.h}tx('#nad',k.van?`Popravi za ${pc}`:`Pojačaj za ${c}`)}tx('#pro',`Prodaj za ${I.vrijedi(k)}`)}
    else{const P=PREPREKE[k.v]||OSTALO[k.v];tx('#on',P.ime);tx('#oo',k.v=='mine'?`Ostalo mina: ${k.naboji}.`:P.hp?`Izdržljivost ${Math.ceil(k.hp)} od ${k.max}. ${k.v=='rusevina'?P.opis:k.hp<k.max?'Oštećena se ne vraća u zalihu.':'Popravlja se nakon vala.'}`:P.opis);$('#nad').hidden=$('#nad2').hidden=true;$('#oda').classList.remove('grane');tx('#pro','Ukloni')}}
}
function zasl(z){zaslon=z;document.body.dataset.z=z;for(const e of document.querySelectorAll('.ploca'))e.hidden=e.id!=z}
function nova(b){if(typeof b=='string')bitka=b;karta=kartaZa(bitka);I=new Igra(karta,bitka,lako);if(I.b.sef)STROJ.pripremi(karta.staze,[I.b.sef]);valPrikaz=-1;vrsta=duh=odabir=null;kraj=0;pauza=false;sl=null;poruka('');zasl('igra');velicina();osvjezi();if(!ucitaj('upute',0)){poruka('Odaberi oružje i klikni polje uz cestu. Prepreke idu na cestu. Kad si spreman, pošalji prvi val.',1);spremi('upute',1)}else{const B=I.b,n=B.br>1?Object.keys(OTKLJUCA).filter(v=>OTKLJUCA[v]==B.br).map(v=>(KULE[v]||PREPREKE[v]).ime):[],u=uvjeti(B);if(n.length)poruka('Novo: '+nabroji(n)+'.',0,6);else if(u)poruka(u,0,6)}}
const nabroji=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' i '+L.at(-1).toLowerCase(),uvjeti=B=>Object.keys(UVJETI).filter(k=>B[k]).map(k=>UVJETI[k]).join(' ');
const zvj=z=>'★'.repeat(z)+'☆'.repeat(3-z);
/* razina nakon ove, ako je upravo pobijeđena i postoji */
const sljedeca=()=>I.stanje=='pobjeda'&&I.b.br?RAZINE[I.b.br]:null;
function zavrsi(){const B=I.b,p=I.stanje=='pobjeda',u=B.vojnici,z=p?Math.min(lako?2:3,I.vojnici>=u?3:I.vojnici>=u*.6?2:1):0;
  if(B.br){const r=raz_[bitka]||{z:0,val:0,v:0};raz_[bitka]={z:Math.max(r.z,z),val:Math.max(r.val,p?B.valovi.length:I.val-1),v:Math.max(r.v,p?I.vojnici:0)};spremi('razine',raz_)}
  const s=sljedeca(),novo=s?Object.keys(OTKLJUCA).filter(v=>OTKLJUCA[v]==B.br+1).map(v=>(KULE[v]||PREPREKE[v]).ime):[],zadnja=p&&B.br==RAZINE.length;Zvuk.sviraj(p?'pobjeda':'poraz');
  tx('#kn',zadnja?'Rat je gotov':p?B.sef||!B.br?B.pobjeda[0]:'Razina je prošla':B.poraz);tx('#kz',p?zvj(z):'');
  tx('#ko',p?`${B.pobjeda[1]}${I.vojnici}. Zaustavljeno je ${I.ubijeno} neprijatelja.${novo.length?` Otključano: ${nabroji(novo)}.`:''}${zadnja?` Obranio si svih osam bojišta, ukupno zvjezdica: ${ukupno()} od ${RAZINE.length*3}.`:''}`:`Izdržao si do vala ${I.val}. ${I.nep.concat(I.sef||[]).some(n=>n.gone&&n.d.sef)?`Šef je stigao do cilja. ${I.sef.d.slab}.`:I.cuvan?.hp<=0?B.savjet:I.kule.length<6?'Pokušaj s više oružja uz isti dio ceste.':B.savjet||'Zaustavi tenkove ježevima ili zidom tamo gdje ih gađa najviše topova.'}`);
  tx('#kg',s?'Sljedeća razina':'Igraj ponovno');$('#kp').hidden=!s;zasl('kraj')}
const ukupno=()=>RAZINE.reduce((a,_,i)=>a+zvjezda(i),0);
const BRANI={dunkirk:'plažu',tobruk:'Tobruk',moskva:'Moskvu',staljingrad:'Staljingrad',neretva:'zbjeg',kursk:'Kursk',ardeni:'Ardene',remagen:'most'};
function rekord(){const B=BITKE[izabrana],r=raz_[izabrana],i0=RAZINE.indexOf(izabrana)-B.mjesto,u=uvjeti(B);
  tx('#rek',!r?'':r.z?`Najbolji rezultat: ${zvj(r.z)}, ${r.v} od ${B.vojnici}.`:`Najbolji rezultat: izdržano valova ${r.val} od ${B.valovi.length}.`);
  const e=$('#uvod');e.textContent='';const b=document.createElement('b');b.textContent=B.ime+'. ';e.append(b,B.uvod+(u?' ':''));if(u){const q=document.createElement('em');q.textContent=u;e.append(q)}if(B.sef){const q=document.createElement('em');q.textContent=` Na kraju dolazi ${NEP[B.sef].jedan}.`;e.append(q)}
  tx('#kreni',`Brani ${BRANI[B.mapa]}`);tx('#tez',lako?'Težina: laka':'Težina: obična');$('#tez').title=lako?'Neprijatelji su slabiji, najviše dvije zvjezdice.':'Klikni za lakšu igru.';
  [...$('#mape').children].forEach((b,m)=>{const z=[0,1,2,3,4].reduce((a,j)=>a+zvjezda(m*5+j),0),o=otvorena(m*5);b.setAttribute('aria-pressed',b.dataset.b==B.mapa);b.disabled=!o;tx(`#mape [data-b=${b.dataset.b}] i`,o?`★ ${z} od 15`:'zaključano');b.lastChild.classList.toggle('nema',!z)});
  [...$('#razi').children].forEach((b,j)=>{const i=i0+j,o=otvorena(i),z=zvjezda(i);b.disabled=!o;b.setAttribute('aria-pressed',j==B.mjesto);b.title=BITKE[RAZINE[i]].ime;tx(`#razi [data-j="${j}"] i`,o?zvj(z):'zaključano');b.lastChild.classList.toggle('nema',!z)})}
function izaberi(id){if(izabrana==id)return;const m=BITKE[id].mapa!=BITKE[izabrana].mapa;izabrana=bitka=id;spremi('razina',id);rekord();I=new Igra(karta=kartaZa(id),id);if(m){sl=null;velicina()}}
for(const b of Object.keys(MAPE)){const e=document.createElement('button'),B=BITKE[b],m=Object.keys(MAPE).indexOf(b);e.dataset.b=b;e.innerHTML=`<b>${B.naslov}</b><span>${B.god}</span><i></i>`;
  /* otvori prvu razinu na mapi koja još nema zvjezdicu */
  e.onclick=()=>{if(BITKE[izabrana].mapa==b)return;let j=[0,1,2,3,4].find(j=>!zvjezda(m*5+j))??4;while(j&&!otvorena(m*5+j))j--;izaberi(RAZINE[m*5+j])};$('#mape').append(e)}
for(let j=0;j<5;j++){const e=document.createElement('button');e.dataset.j=j;e.innerHTML=`<b>${j<4?j+1:'5, šef'}</b><i></i>`;e.onclick=()=>izaberi(RAZINE[RAZINE.indexOf(izabrana)-BITKE[izabrana].mjesto+j]);$('#razi').append(e)}
function stanka(b){if(zaslon=='igra'&&b){pauza=true;zasl('stanka')}else if(zaslon=='stanka'&&!b){pauza=false;zasl('igra')}}
$('#kreni').onclick=()=>nova(izabrana);$('#polig').onclick=()=>nova('poligon');$('#iznova').onclick=$('#kp').onclick=()=>nova();$('#kg').onclick=()=>{const s=sljedeca();if(s){izabrana=s;spremi('razina',s);nova(s)}else nova()};$('#bupute').onclick=()=>zasl('upute');$('#tez').onclick=()=>{lako=lako?0:1;spremi('lako',lako);rekord()};$('#nast').onclick=()=>stanka(false);$('#pz').onclick=()=>stanka(true);
for(const b of document.querySelectorAll('.nasl'))b.onclick=()=>{bitka=izabrana;karta=kartaZa(bitka);I=new Igra(karta,bitka);sl=null;velicina();vrsta=duh=odabir=null;rekord();zasl('naslov')};
$('#val').onclick=()=>{if(I.posalji()){Zvuk.sviraj('val');if(!vrsta)poruka('');osvjezi()}};
$('#brz').onclick=()=>{brzina=brzina%3+1;tx('#brz',brzina+'×');$('#brz').setAttribute('aria-label','Brzina '+brzina)};
$('#nad').onclick=()=>{if(odabir&&!odabir.most&&!odabir.zgrada)Zvuk.sviraj('nadogradi');if(odabir)odabir.most?I.digni():odabir.zgrada?I.srusi(odabir):odabir.van?I.popravi(odabir):I.nadogradi(odabir,0);osvjezi()};$('#nad2').onclick=()=>{Zvuk.sviraj('nadogradi');if(odabir)I.nadogradi(odabir,1);osvjezi()};$('#pro').onclick=()=>{if(odabir)I.ukloni(odabir);odabir=null;osvjezi()};$('#zat').onclick=()=>{odabir=null;osvjezi()};

/* ---- dodir: s odabranom kartom prst vuče sliku oružja, inače pomiče mapu ---- */
const pr=new Map();let pov=0,raz=0,vise=false;
const zumiraj=(x,y,f)=>{const a=uMapu(x,y);kam.z=Math.min(kam.max,Math.max(kam.min,kam.z*f));const b=uMapu(x,y);kam.x+=a[0]-b[0];kam.y+=a[1]-b[1];granice()};
cv.addEventListener('pointerdown',e=>{if(zaslon!='igra'||e.button>0)return;cv.setPointerCapture(e.pointerId);pr.set(e.pointerId,[e.clientX,e.clientY]);if(pr.size==1){pov=0;vise=false;if(vrsta)duh=poljeNa(e.clientX,e.clientY)}else{vise=true;duh=null;raz=0}});
addEventListener('pointermove',e=>{mis=e.target==cv?[e.clientX,e.clientY]:null});
cv.addEventListener('pointermove',e=>{const p=pr.get(e.pointerId);if(!p){if(vrsta&&e.pointerType=='mouse')duh=poljeNa(e.clientX,e.clientY);return}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
  if(pr.size==1){pov+=Math.hypot(dx,dy);if(vise)return;if(vrsta)duh=poljeNa(e.clientX,e.clientY);else if(pov>9){kam.x-=dx/kam.z;kam.y-=dy/kam.z;granice()}}
  else{const[a,b]=[...pr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(raz)zumiraj((a[0]+b[0])/2,(a[1]+b[1])/2,d/raz);raz=d;kam.x-=dx/2/kam.z;kam.y-=dy/2/kam.z;granice()}});
function pusti(e){if(!pr.delete(e.pointerId))return;raz=0;if(pr.size||vise||e.type!='pointerup'||zaslon!='igra'){if(e.pointerType!='mouse')duh=null;return}
  const p=poljeNa(e.clientX,e.clientY);
  if(vrsta){const z=I.zasto(vrsta,p.c,p.r);if(z){poruka(z);Zvuk.sviraj('ne')}else{Zvuk.sviraj('gradi');I.stavi(vrsta,p.c,p.r);poruka('');if(KULE[vrsta]?I.novac<KULE[vrsta].cijena:!I.zaliha[vrsta])vrsta=null}if(e.pointerType!='mouse'||!vrsta)duh=null}
  else if(pov<=9){const[X,Y]=uMapu(e.clientX,e.clientY);const m=predmetNa(X,Y,34);odabir=m==odabir?null:m;if(m)poruka('')}
  osvjezi()}
cv.addEventListener('pointerup',pusti);cv.addEventListener('pointercancel',pusti);cv.addEventListener('pointerleave',e=>{if(!pr.size&&e.pointerType=='mouse')duh=null});
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(zaslon=='igra')biraj(null)});
cv.addEventListener('wheel',e=>{e.preventDefault();if(zaslon=='igra')zumiraj(e.clientX,e.clientY,Math.exp(-e.deltaY*.0014))},{passive:false});
addEventListener('blur',()=>{tipke.clear();pr.clear();raz=0;duh=null});document.addEventListener('visibilitychange',()=>{if(document.hidden&&I.stanje=='val')stanka(true)});
let cekV;addEventListener('resize',()=>{clearTimeout(cekV);cekV=setTimeout(velicina,120)});
const KRET={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key=='Escape'){if(zaslon=='upute')zasl('naslov');else if(zaslon=='stanka')stanka(false);else if(zaslon!='igra')return;else if(vrsta||odabir)biraj(null);else stanka(true);return}if(zaslon!='igra')return;if(KRET[e.code]){tipke.add(e.code);e.preventDefault();return}const v=/^Digit[1-6]$/.test(e.code)?Object.keys(e.shiftKey?PREPREKE:KULE)[+e.code[5]-1]:null;if(v)biraj(vrsta==v?null:v);else if(e.code=='Space'){e.preventDefault();$('#val').click()}else if(e.code=='KeyP')stanka(true);else if(e.code=='KeyB')$('#brz').click();else if(e.code=='KeyM')$('#zv').click();else if(e.code=='KeyF')$('#cz').click();else if(e.code=='KeyE'&&odabir&&!$('#nad').hidden)$('#nad').click();else if(e.code=='Delete'&&odabir&&!$('#pro').hidden)$('#pro').click()});
addEventListener('keyup',e=>{tipke.delete(e.code);if(e.code=='Space'&&zaslon=='igra')e.preventDefault()});

$('#cz').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
if(samoDodir){$('#mob').hidden=false;for(const s of['#kreni','#polig','#bupute','#tez'])$(s).hidden=true}
/* glasnoća i strana prema mjestu na zaslonu */
function gdjeSeCuje(x,y){const[X,Y]=iso(x,y),a=((X-kam.x)*kam.z+kam.sx)/(W/2),b=((Y-kam.y)*kam.z+kam.sy)/(H/2),d=Math.max(0,Math.hypot(a,b)-.9);return[Math.max(.15,1-d*.7)*(.6+.4*Math.min(1,kam.z/kam.min-1)),a*.6]}
function zvuci(){const u=zaslon=='igra',val=u&&I.stanje=='val';Zvuk.glazba(zaslon=='naslov'||zaslon=='upute'?'naslov':!u||kraj?'':val?I.sef?'sef':'val':'mir',karta.M.tema);Zvuk.razine(val?I.nep.filter(n=>n.d.vozilo&&n.brzina).length:0,val?I.avioni.length:0,I.oluja,!u)}
function natpisZvuka(){const e=$('#zv');e.textContent=['Tiho','Bez glazbe','Zvuk'][Zvuk.nacin];e.setAttribute('aria-label',Zvuk.ime)}
$('#zv').onclick=()=>{Zvuk.dalje();natpisZvuka()};natpisZvuka();document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!['zv','val','nad','nad2'].includes(b.id))Zvuk.sviraj('klik')});
let cekO=0;
function kadar(ms){requestAnimationFrame(kadar);const dt=Math.min(.05,(ms-zad)/1000);zad=ms;if(!sl||document.hidden)return;
  if(!pauza){t+=dt;if(zaslon=='igra')for(let i=0;i<brzina;i++){const b=I.stanje;I.korak(dt);if(b=='mir'&&I.stanje=='val'){Zvuk.sviraj('val');poruka(`Kreće val ${I.val}.`)}if(b=='val'&&I.stanje=='mir')Zvuk.sviraj('mir'),poruka(`Val odbijen${I.dobitak?`, +${I.dobitak} novca`:''}.${I.val%2?'':' Stigle su i nove prepreke.'}`);if(I.stanje!='val')break}}
  if(zaslon=='igra'&&(I.stanje=='pobjeda'||I.stanje=='poraz')&&(kraj+=dt)>1.6)zavrsi();
  if((cekO-=dt)<=0){cekO=.12;if(zaslon=='igra')osvjezi();zvuci()}
  if(zaslon=='igra'&&tipke.size){for(const k of tipke){kam.x+=KRET[k][0]*dt*620/kam.z;kam.y+=KRET[k][1]*dt*620/kam.z}granice()}
  const pod=podMisem();cv.style.cursor=vrsta?'crosshair':pod?'pointer':'default';
  if(sl.uzbuna>0&&!pauza){if(sl.uzbuna==3.2)poruka(NEP[sl.uzbunaV].uzbuna);sl.uzbuna-=dt}
  if(sl.vijest){poruka(sl.vijest);sl.vijest=''}
  const z=kam.z*dpr,g=g0;g.setTransform(1,0,0,1,0,0);g.fillStyle=sl.Q.poz;g.fillRect(0,0,cv.width,cv.height);g.setTransform(z,0,0,z,(W/2+kam.sx)*dpr-kam.x*z,(H/2+kam.sy)*dpr-kam.y*z);
  for(const f of I.fx)Zvuk.dogadaj(f,gdjeSeCuje);sl.crtaj(g,I,t,pauza?0:dt,{mreza:vrsta,vrsta,duh:vrsta&&duh,odabir:odabir||pod,mirno});
  if(sl.crveno>0){sl.crveno-=dt;g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(190,30,20,${Math.max(0,sl.crveno)*.5})`;g.fillRect(0,0,cv.width,cv.height)}}
rekord();zasl('naslov');velicina();osvjezi();requestAnimationFrame(kadar);
