/* Helikopteri: izbornik, pauza, tipke i petlja */
'use strict';
const $=i=>document.getElementById(i);
function velicina(){const w=innerWidth,h=innerHeight,d=min(devicePixelRatio||1,sqrt(2560*1440/(w*h)));pl.width=round(w*d);pl.height=round(h*d);MJ=pl.height/VIS;W=pl.width/MJ;Hh=VIS}
addEventListener('resize',velicina);
function prikazi(n){for(const i of['izbornik','pauza','kraj'])$(i).hidden=i!==n;document.body.classList.toggle('leti',!n);const f=n&&$(n).querySelector('.go');f&&f.focus({preventScroll:true})}
function uIzbornik(){noviLet(0);stanje='izbornik';izbor();prikazi('izbornik')}
function izbor(){$('tez').innerHTML=TEZINE.map((t,i)=>`<button data-t="${i}" aria-pressed="${zapis.tezina===i}">${t.ime}</button>`).join('');$('nac').innerHTML=[['borba','Borba'],['probni','Probni let']].map(([k,t])=>`<button data-n="${k}" aria-pressed="${zapis.nacin===k}">${t}</button>`).join('');$('tez').hidden=zapis.nacin!=='borba';
 const r=zapis['r'+zapis.tezina];$('opis').textContent=zapis.nacin==='borba'?'Otočje drže neprijateljski radari, raketni položaji i tenkovi. Uništi ih i vrati se u bazu.':'Mirno otočje bez neprijatelja. Obiđi šest točaka i vrati se u bazu.';$('rek').textContent=zapis.nacin==='borba'?(r?'Najbolji rezultat: '+r+' bodova':''):zapis.rekord?'Najbolje vrijeme: '+sat(zapis.rekord):''}
document.addEventListener('click',e=>{const d=e.target.closest?.('[data-t],[data-n]')?.dataset;if(!d)return;if(d.t)zapis.tezina=+d.t;else zapis.nacin=d.n;spremi();noviLet(0);izbor()});
function kreni(){zvukKreni();noviLet(0);stanje='let';tipke.clear();prikazi(null)}
function pauza(){if(stanje!=='let')return;stanje='pauza';tipke.clear();zvukRotora(0,0,0,true);prikazi('pauza')}
function nastavi(){zvukKreni();stanje='let';prikazi(null)}
function krajBorbe(ok){stanje='kraj';tipke.clear();napetost=0;zvukRotora(0,0,0,true);const v=ok?max(0,round((420-B.t)*3)):0,z=ok?B.zivoti*300:0,u=B.bod+v+z,k='r'+zapis.tezina,rek=ok&&u>(zapis[k]||0);if(rek){zapis[k]=u;spremi()}
 $('kn').textContent=ok?'Otočje je slobodno':'Misija nije uspjela';$('kv').innerHTML=[['Uništeni ciljevi',B.ukupno-ciljevi().length+' od '+B.ukupno],['Uništeno ukupno',B.uni],['Vrijeme',sat(B.t)],['Preciznost topa',(B.puc?round(B.pog/B.puc*100):0)+' %'],['Izgubljeni helikopteri',B.izg],['Bodovi',u+(rek?', novi rekord':'')]].map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('');prikazi('kraj')}
function krajLeta(t,r){stanje='kraj';$('kn').textContent='Probni let je završen';zvukRotora(0,0,0,true);$('kv').innerHTML=`<span>Vrijeme leta</span><b>${sat(t)}</b><span>Rekord</span><b>${sat(zapis.rekord)}</b>`;prikazi('kraj')}
function cijeli(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})}
function tiho(){zapis.tih=!zapis.tih;spremi();if(ac)zapis.tih?ac.suspend():ac.resume();else if(!zapis.tih)zvukKreni();oznaci()}
function oznaci(){document.querySelectorAll('[data-a=tiho]').forEach(b=>b.textContent=zapis.tih?'Uključi zvuk':'Isključi zvuk');document.querySelectorAll('input[data-k]').forEach(i=>{i.value=round(zapis[i.dataset.k]*100);i.nextElementSibling.textContent=i.value});document.querySelectorAll('[data-p]').forEach(s=>s.value=zapis.pjesma)}
document.querySelectorAll('.klizaci').forEach(d=>{d.innerHTML=[['glazba','Glazba'],['efekti','Efekti'],['rotor','Zvuk rotora']].map(([k,t])=>`<label><span>${t}</span><input type="range" min="0" max="100" step="5" data-k="${k}"><output></output></label>`).join('')+`<label><span>Skladba</span><select data-p>${Object.entries(PJESME).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>`});
document.addEventListener('input',e=>{const k=e.target.dataset?.k;if(!k)return;zapis[k]=e.target.value/100;spremi();if(k==='glazba')zvukKreni();jacina();oznaci()});
document.addEventListener('change',e=>{if(e.target.matches?.('[data-p]')){zapis.pjesma=e.target.value;spremi();zvukKreni();oznaci();return}if(e.target.dataset?.k==='efekti'){zvukKreni();znak('oznaka')}});
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-a]')?.dataset.a;if(a)({kreni,nastavi,izbornik:uIzbornik,cijeli,tiho,pauza})[a]?.()});
addEventListener('keydown',e=>{const k=e.code;if(e.ctrlKey||e.altKey||e.metaKey)return;if(k==='KeyF'){e.repeat||cijeli();return}if(k==='KeyM'){e.repeat||tiho();return}
 if(k==='Escape'||k==='KeyP'){if(!e.repeat){if(stanje==='let')pauza();else if(stanje==='pauza')nastavi()}return}
 if(stanje!=='let')return;if(/^(Arrow|Space|Tab)/.test(k))e.preventDefault();if(k==='KeyE'&&!e.repeat)slijetanje();if(B&&!e.repeat){if(k==='Space')vodena();if(k==='KeyQ')pustiMamce()}if(k==='KeyR'&&!e.repeat&&let_.gotovo)kreni();tipke.add(k)});
addEventListener('keyup',e=>tipke.delete(e.code));addEventListener('blur',()=>{tipke.clear();pauza()});
addEventListener('mousemove',e=>{mis.x=e.clientX/innerWidth*W;mis.y=e.clientY/innerHeight*Hh;mis.ima=true});
addEventListener('mousedown',e=>{if(stanje==='let'&&e.target===pl)tipke.add('Mouse'+e.button)});addEventListener('mouseup',e=>tipke.delete('Mouse'+e.button));
addEventListener('wheel',e=>{if(stanje!=='let')return;zapis.zum=clamp(zapis.zum*(e.deltaY>0?.92:1.087),.75,1.4);spremi()},{passive:true});
addEventListener('contextmenu',e=>stanje==='let'&&e.preventDefault());
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&stanje==='let')pauza()});
let zad=0;window.heli_={rucno:false};
function petlja(t){requestAnimationFrame(petlja);if(window.heli_.rucno)return;const d=zad?min(.1,(t-zad)/1000):.016;zad=t;if(stanje!=='pauza'&&stanje!=='kraj'){const n=ceil(d/.0168);for(let i=0;i<n;i++)korak(d/n)}scena();sucelje();pripremi(stanje==='izbornik'?7:1.5)}
velicina();oznaci();
/* prvo se pokaže natpis učitavanja, pa se gradi teren */
requestAnimationFrame(()=>setTimeout(()=>{uIzbornik();$('ucitavanje').remove();requestAnimationFrame(petlja)},30));
