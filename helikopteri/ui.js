/* Helikopteri: izbornik, pauza, tipke i petlja */
'use strict';
const $=i=>document.getElementById(i);let mirno=0;
function velicina(){const w=innerWidth,h=innerHeight,d=min(devicePixelRatio||1,sqrt(2560*1440/(w*h)));pl.width=round(w*d);pl.height=round(h*d);MJ=pl.height/VIS;W=pl.width/MJ;Hh=VIS;mirno=0}
addEventListener('resize',velicina);
function prikazi(n){for(const i of['izbornik','brifing','hangar','pauza','kraj','zavrsnica'])$(i).hidden=i!==n;document.body.classList.toggle('leti',!n);const f=n&&$(n).querySelector('.go');f&&f.focus({preventScroll:true})}
/* izabrana misija i otključane misije; probni let je uvijek nad otočjem */
let mis_=min(zapis.mis||0,zapis.otk||0);const kamp=()=>zapis.nacin==='borba',karta_=()=>kamp()?mis_:0;
const MEDALJE=['','Brončana medalja','Srebrna medalja','Zlatna medalja'],zapisM=i=>(zapis.misije||={})[i+'-'+zapis.tezina];
/* teren se gradi oko sekundu, pa se prvo pokaže natpis */
function naKarti(f){const m=karta_();if(svijet?.mi===m){f();return}const d=document.createElement('div');d.id='ucitavanje';d.textContent='Priprema terena';document.body.append(d);requestAnimationFrame(()=>setTimeout(()=>{try{noviLet(m);f()}finally{d.remove()}},30))}
function uIzbornik(){uH_=false;noviLet(karta_());stanje='izbornik';izbor();prikazi('izbornik')}
function izbor(){const gumb=(k,v,t,on,x='')=>`<button data-${k}="${v}" aria-pressed="${on}"${x}>${t}</button>`;
 $('tez').innerHTML=TEZINE.map((t,i)=>gumb('t',i,t.ime,zapis.tezina===i)).join('');$('nac').innerHTML=[['borba','Kampanja'],['probni','Probni let']].map(([k,t])=>gumb('n',k,t,zapis.nacin===k)).join('');
 $('tez').hidden=$('mis').hidden=!kamp();$('mis').innerHTML=MISIJE.map((m,i)=>{const z=i>(zapis.otk||0),q=zapisM(i);return gumb('m',i,`<b>${i+1}</b><span>${m.ime}</span><i class="m${q?q.o:0}"></i>`,mis_===i,z?' disabled title="Zaključano"':` title="${q?MEDALJE[q.o]:'Nije završena'}"`)}).join('');
 const r=zapisM(mis_);$('opis').textContent=kamp()?gotova(11)?'Rat je završen. Vrati se u bilo koju misiju i osvoji zlatnu medalju.':'General Kordas zauzeo je Lutansko otočje i obalu. Vodi helikopter iz misije u misiju.':'Mirno otočje bez neprijatelja. Obiđi šest točaka i vrati se u bazu.';$('rek').textContent=kamp()?(r?'Najbolji rezultat: '+r.b+' bodova':''):zapis.rekord?'Najbolje vrijeme: '+sat(zapis.rekord):'';$('ih').textContent='Hangar: '+HELIKOPTERI[izabran()].ime;$('poleti').textContent=kamp()?'Brifing':'Poleti'}
document.addEventListener('click',e=>{const d=e.target.closest?.('[data-t],[data-n],[data-m]')?.dataset;if(!d)return;if(d.t)zapis.tezina=+d.t;else if(d.m)zapis.mis=mis_=+d.m;else zapis.nacin=d.n;spremi();izbor();naKarti(uIzbornik)});
function dalje(){zvukKreni();kamp()?naKarti(brifing):kreni()}
/* brifing: karta s oznakama, opis i popis zadataka */
function brifing(){uH_=false;noviLet(mis_);stanje='izbornik';const m=svijet.m,zd=m.etape.flat().filter(z=>z.t!=='sef');pripremiSefa(m);
 $('bh').textContent='Hangar: '+HELI.ime;$('bb').textContent='Misija '+(mis_+1)+', '+m.mjesto;$('bn').textContent=m.ime;$('bo').innerHTML=m.opis.map(t=>`<p>${t}</p>`).join('');
 const red=(z,c,t='')=>`<li><i style="background:${c}"></i>${t}${z.ime}</li>`;$('bz').innerHTML=zd.map(z=>red(z,C_[z.t])).join('')+(m.dodatno||[]).map(z=>red(z,'#9fb0b4','Dodatno: ')).join('');
 const k=svijet.mini,c=$('bk'),g=c.getContext('2d'),f=2.1;c.width=k.w*f;c.height=k.h*f;g.scale(f,f);g.imageSmoothingQuality='high';g.drawImage(k.c,0,0,k.w,k.h);const p=(x,y)=>[k.w/2+(x-y)*k.k,(x+y)*k.k/2],toc=(x,y,b,r=4)=>{const[a,q]=p(x,y);g.beginPath();g.arc(a,q,r,0,7);g.fillStyle=b;g.fill();g.lineWidth=1.2;g.strokeStyle='#10181c';g.stroke()};
 for(const z of zd)if(z.t==='prati'){const t=svijet.ceste[z.c].t,a=cestaBlizu(svijet.ceste[z.c],...z.od),b=cestaBlizu(svijet.ceste[z.c],...z.do);g.strokeStyle=C_.prati;g.lineWidth=2.4;g.beginPath();for(let i=min(a,b);i<=max(a,b);i++)g.lineTo(...p(...t[i]));g.stroke();toc(...z.do,C_.prati)}
 const grupa=(G,b)=>{const q=noviPolozaji(G);for(const[x,y]of q)toc(x,y,b)};for(const z of m.dodatno||[])z.g?grupa(z.g,'#9fb0b4'):(z.ljudi||[]).forEach(([x,y])=>toc(x,y,'#9fb0b4'));
 for(const z of zd){if(z.t==='unisti')grupa(z.g,C_.unisti);if(z.t==='spasi')for(const[x,y]of z.ljudi)toc(x,y,C_.spasi);if(z.t==='brani')toc(z.x,z.y,C_.brani,5);if(z.t==='teret'){toc(...z.od,C_.teret);toc(...z.do,C_.teret)}}
 const[a,q]=p(...svijet.pad);g.fillStyle='#fff';g.strokeStyle='#10181c';g.lineWidth=3;g.font='800 13px "Saira Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText('H',a,q);g.fillText('H',a,q);prikazi('brifing')}
const noviPolozaji=G=>svijet.m.neprijatelji.filter(n=>(typeof n[3]==='object'?n[3]:n[4])?.g===G).map(([,x,y])=>{if(typeof x!=='string')return[x,y];const t=(x[0]==='r'?svijet.rijeke:svijet.ceste)[+x.slice(1)].t;return t[floor(y*(t.length-1))]});
function kreni(){zvukKreni();noviLet(karta_());if(kamp())pripremiSefa(svijet.m);stanje='let';tipke.clear();prikazi(null)}
function zavrsnica(){const M=MISIJE.map((m,i)=>max(0,...[0,1,2].map(t=>zapis.misije?.[i+'-'+t]?.o||0))),n=k=>M.filter(o=>o===k).length;$('zs').innerHTML=[['Zlatne medalje',n(3)],['Srebrne medalje',n(2)],['Brončane medalje',n(1)],['Neutrošen novac',kn(zapis.novac)]].map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('');prikazi('zavrsnica')}
function iduca(){if(svijet.mi===MISIJE.length-1){zavrsnica();return}zapis.mis=mis_=min(MISIJE.length-1,mis_+1);spremi();naKarti(brifing)}
function pauza(){if(stanje!=='let')return;stanje='pauza';tipke.clear();zvukRotora(0,0,0,true);prikazi('pauza')}
function nastavi(){zvukKreni();stanje='let';prikazi(null)}
function krajBorbe(ok){stanje='kraj';tipke.clear();napetost=0;zvukRotora(0,0,0,true);const m=svijet.m,mi=svijet.mi,v=ok?max(0,round((m.par*1.5-B.t)*3)):0,z=ok?B.zivoti*300:0,u=B.bod+v+z,dod=B.dod.filter(z=>z.gotov).length,uv=[B.t<=m.par,!B.izg,dod===B.dod.length],o=max(1,uv.filter(Boolean).length),st=zapisM(mi),rek=ok&&u>(st?.b||0);
 const prije=HELIKOPTERI.map((h,i)=>slobodan(i));if(ok){zapis.misije[mi+'-'+zapis.tezina]={b:max(u,st?.b||0),o:max(o,st?.o||0)};zapis.otk=max(zapis.otk||0,min(MISIJE.length-1,mi+1))}
 const novi=HELIKOPTERI.find((h,i)=>!prije[i]&&slobodan(i)),zr=zarada(ok,mi);spremi();
 const zad=mi===MISIJE.length-1,da=(b,t)=>t+(b?' ✓':' ✗');$('kn').textContent=ok?m.ime+': misija uspjela':'Misija nije uspjela';$('kr').textContent=ok?MEDALJE[o]:B.razlog;$('kr').dataset.o=ok?o:0;$('ki').hidden=!ok;$('ki').textContent=zad?'Kraj rata':'Sljedeća misija';$('ka').classList.toggle('go',!ok);
 $('kv').innerHTML=[...(ok?[['Vrijeme',da(uv[0],sat(B.t)+' od '+sat(m.par))],['Izgubljeni helikopteri',da(uv[1],B.izg)],['Dodatni zadatak',uv[2]?'obavljen ✓':'nije obavljen ✗']]:[['Vrijeme',sat(B.t)],['Izgubljeni helikopteri',B.izg]]),['Uništeni protivnici',B.uni],...(B.spaseno?[['Spašeni ljudi',B.spaseno]]:[]),['Preciznost topa',(B.puc?round(B.pog/B.puc*100):0)+' %'],['Bodovi',u+(rek?', novi rekord':'')]].map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('');$('kz').innerHTML=zr.map(([a,b])=>`<span>${a}</span><b>+${kn(b)}</b>`).join('')+`<span>Ukupno imaš</span><b>${kn(zapis.novac)}</b>`;$('kh').textContent=novi?'Otključan je novi helikopter: '+novi.ime+'. Čeka te u hangaru.':'';$('kg').hidden=false;prikazi('kraj')}
function krajLeta(t,r){stanje='kraj';$('kn').textContent='Probni let je završen';$('kr').textContent=$('kz').textContent=$('kh').textContent='';$('kg').hidden=true;$('ki').hidden=true;$('ka').classList.add('go');zvukRotora(0,0,0,true);$('kv').innerHTML=`<span>Vrijeme leta</span><b>${sat(t)}</b><span>Rekord</span><b>${sat(zapis.rekord)}</b>`;prikazi('kraj')}
function cijeli(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})}
function tiho(){zapis.tih=!zapis.tih;spremi();if(ac)zapis.tih?ac.suspend():ac.resume();else if(!zapis.tih)zvukKreni();oznaci()}
function oznaci(){document.querySelectorAll('[data-a=tiho]').forEach(b=>b.textContent=zapis.tih?'Uključi zvuk':'Isključi zvuk');document.querySelectorAll('input[data-k]').forEach(i=>{i.value=round(zapis[i.dataset.k]*100);i.nextElementSibling.textContent=i.value});document.querySelectorAll('[data-p]').forEach(s=>s.value=zapis.pjesma)}
document.querySelectorAll('.klizaci').forEach(d=>{d.innerHTML=[['glazba','Glazba'],['efekti','Efekti'],['rotor','Zvuk rotora']].map(([k,t])=>`<label><span>${t}</span><input type="range" min="0" max="100" step="5" data-k="${k}"><output></output></label>`).join('')+`<label><span>Skladba</span><select data-p>${Object.entries(PJESME).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>`});
document.addEventListener('input',e=>{const k=e.target.dataset?.k;if(!k)return;zapis[k]=e.target.value/100;spremi();if(k==='glazba')zvukKreni();jacina();oznaci()});
document.addEventListener('change',e=>{if(e.target.matches?.('[data-p]')){zapis.pjesma=e.target.value;spremi();zvukKreni();oznaci();return}if(e.target.dataset?.k==='efekti'){zvukKreni();znak('oznaka')}});
const otvoriHangar=()=>{$('hangar').dataset.iz=!$('kraj').hidden&&!$('ki').hidden&&svijet.mi<MISIJE.length-1?'iduca':$('brifing').hidden?'izbornik':'brifing';noviLet(karta_());stanje='izbornik';uHangar()};
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-a]')?.dataset.a;if(a)({kreni,dalje,iduca,brifing,hangar:otvoriHangar,natrag:izHangara,nastavi,izbornik:uIzbornik,cijeli,tiho,pauza})[a]?.()});
const natragEsc=()=>{if(!$('hangar').hidden)izHangara();else if(!$('brifing').hidden||!$('zavrsnica').hidden)uIzbornik()};
addEventListener('keydown',e=>{const k=e.code;if(stanje==='let')gp.da=false;if(e.ctrlKey||e.altKey||e.metaKey)return;if(k==='KeyF'){e.repeat||cijeli();return}if(k==='KeyM'){e.repeat||tiho();return}
 if(k==='Escape'||k==='KeyP'){if(!e.repeat){if(stanje==='let')pauza();else if(stanje==='pauza')nastavi();else if(k==='Escape')natragEsc()}return}
 if(stanje!=='let')return;if(/^(Arrow|Space|Tab)/.test(k))e.preventDefault();if(k==='KeyE'&&!e.repeat)slijetanje();if(B&&!e.repeat){if(k==='Space')vodena();if(k==='KeyQ')pustiMamce()}if(k==='KeyR'&&!e.repeat&&let_.gotovo)kreni();tipke.add(k)});
addEventListener('keyup',e=>tipke.delete(e.code));addEventListener('blur',()=>{tipke.clear();pauza()});
addEventListener('mousemove',e=>{mis.x=e.clientX/innerWidth*W;mis.y=e.clientY/innerHeight*Hh;mis.ima=true;if(e.movementX||e.movementY)gp.da=false});
addEventListener('mousedown',e=>{if(stanje==='let'&&e.target===pl)tipke.add('Mouse'+e.button)});addEventListener('mouseup',e=>tipke.delete('Mouse'+e.button));
addEventListener('wheel',e=>{if(stanje!=='let'||!e.deltaY)return;zapis.zum=clamp(zapis.zum*(e.deltaY>0?.92:1.087),.75,1.4);spremi()},{passive:true});
addEventListener('contextmenu',e=>stanje==='let'&&e.preventDefault());
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&stanje==='let')pauza()});
let zad=0;window.heli_={rucno:false};
function petlja(t){requestAnimationFrame(petlja);if(window.heli_.rucno)return;const d=zad?min(.1,(t-zad)/1000):.016;zad=t;gpKorak(d);if(stanje!=='pauza'&&stanje!=='kraj'){const n=ceil(d/.0168);for(let i=0;i<n;i++)korak(d/n);mirno=0}else if(++mirno>4)return;/* u pauzi slika stoji, pa se ne crta ponovno */scena();sucelje();pripremi(stanje==='izbornik'?7:1.5)}
velicina();oznaci();
/* prvo se pokaže natpis učitavanja, pa se gradi teren */
requestAnimationFrame(()=>setTimeout(()=>{uIzbornik();$('ucitavanje').remove();requestAnimationFrame(petlja)},30));
