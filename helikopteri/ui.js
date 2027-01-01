/* Helikopteri: izbornik, pauza, tipke i petlja */
'use strict';
const $=i=>document.getElementById(i);
function velicina(){const w=innerWidth,h=innerHeight,d=min(devicePixelRatio||1,sqrt(2560*1440/(w*h)));pl.width=round(w*d);pl.height=round(h*d);MJ=pl.height/VIS;W=pl.width/MJ;Hh=VIS}
addEventListener('resize',velicina);
function prikazi(n){for(const i of['izbornik','pauza','kraj'])$(i).hidden=i!==n;document.body.classList.toggle('leti',!n);const f=n&&$(n).querySelector('.go');f&&f.focus({preventScroll:true})}
function uIzbornik(){noviLet(0);stanje='izbornik';$('rek').textContent=zapis.rekord?'Najbolje vrijeme probnog leta: '+sat(zapis.rekord):'';prikazi('izbornik')}
function kreni(){zvukKreni();noviLet(0);stanje='let';tipke.clear();prikazi(null)}
function pauza(){if(stanje!=='let')return;stanje='pauza';tipke.clear();zvukRotora(0,0,0,true);prikazi('pauza')}
function nastavi(){zvukKreni();stanje='let';prikazi(null)}
function krajLeta(t,r){stanje='kraj';zvukRotora(0,0,0,true);$('kv').textContent='Vrijeme leta: '+sat(t)+(r?'. To je novi rekord.':'. Rekord je '+sat(zapis.rekord)+'.');prikazi('kraj')}
function cijeli(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})}
function tiho(){zapis.tih=!zapis.tih;spremi();if(ac)zapis.tih?ac.suspend():ac.resume();else if(!zapis.tih)zvukKreni();oznaci()}
function oznaci(){document.querySelectorAll('[data-a=tiho]').forEach(b=>b.textContent=zapis.tih?'Uključi zvuk':'Isključi zvuk');document.querySelectorAll('input[data-k]').forEach(i=>{i.value=round(zapis[i.dataset.k]*100);i.nextElementSibling.textContent=i.value})}
document.querySelectorAll('.klizaci').forEach(d=>{d.innerHTML=[['rotor','Zvuk rotora'],['efekti','Efekti']].map(([k,t])=>`<label><span>${t}</span><input type="range" min="0" max="100" step="5" data-k="${k}"><output></output></label>`).join('')});
document.addEventListener('input',e=>{const k=e.target.dataset?.k;if(!k)return;zapis[k]=e.target.value/100;spremi();jacina();oznaci()});
document.addEventListener('change',e=>{if(e.target.dataset?.k==='efekti'){zvukKreni();znak('oznaka')}});
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-a]')?.dataset.a;if(a)({kreni,nastavi,izbornik:uIzbornik,cijeli,tiho,pauza})[a]?.()});
addEventListener('keydown',e=>{const k=e.code;if(e.ctrlKey||e.altKey||e.metaKey)return;if(k==='KeyF'){e.repeat||cijeli();return}if(k==='KeyM'){e.repeat||tiho();return}
 if(k==='Escape'||k==='KeyP'){if(!e.repeat){if(stanje==='let')pauza();else if(stanje==='pauza')nastavi()}return}
 if(stanje!=='let')return;if(/^(Arrow|Space|Tab)/.test(k))e.preventDefault();if(k==='KeyE'&&!e.repeat)slijetanje();if(k==='KeyR'&&!e.repeat&&let_.gotovo)kreni();tipke.add(k)});
addEventListener('keyup',e=>tipke.delete(e.code));addEventListener('blur',()=>{tipke.clear();pauza()});
addEventListener('mousemove',e=>{mis.x=e.clientX/innerWidth*W;mis.y=e.clientY/innerHeight*Hh;mis.ima=true});
addEventListener('wheel',e=>{if(stanje!=='let')return;zapis.zum=clamp(zapis.zum*(e.deltaY>0?.92:1.087),.75,1.4);spremi()},{passive:true});
addEventListener('contextmenu',e=>stanje==='let'&&e.preventDefault());
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&stanje==='let')pauza()});
let zad=0;window.heli_={rucno:false};
function petlja(t){requestAnimationFrame(petlja);if(window.heli_.rucno)return;const d=zad?min(.1,(t-zad)/1000):.016;zad=t;if(stanje!=='pauza'&&stanje!=='kraj'){const n=ceil(d/.0168);for(let i=0;i<n;i++)korak(d/n)}scena();sucelje()}
velicina();oznaci();
/* prvo se pokaže natpis učitavanja, pa se gradi teren */
requestAnimationFrame(()=>setTimeout(()=>{uIzbornik();$('ucitavanje').remove();requestAnimationFrame(petlja)},30));
