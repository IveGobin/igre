'use strict';
/* Unos, prikaz stanja i animacija kretanja. Stanje mijenjaju samo kreni() i krajPoteza(). */
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TRAJANJE_KORAKA = 190;

const S = novoStanje();
let odabran = 0;          // id jedinice, 0 je nijedna
let P = null;             // putovi odabrane jedinice
let plan = null;          // pregled puta prije potvrde
let polje = null;         // dodirnuto polje do kojeg nema puta, ili bez odabrane jedinice
let hoda = null;          // animacija u tijeku; dok traje, unos čeka
let likovi = [], ceka = false;

const covjek = () => S.jedinice.find(j => j.id === odabran);
const bodova = n => `${n} MP`;

/* ---------- prikaz ---------- */
function osvjezi() {
  const j = covjek(), v = j && VRSTE[j.vrsta];
  $('potez').textContent = `Potez ${S.potez}.`;
  $('ime').textContent = j ? v.ime : 'Nitko nije odabran';
  $('mp').replaceChildren();
  if (j) {
    const trosi = plan && plan.cijena <= j.mp && !hoda ? plan.cijena : 0;
    for (let i = 0; i < v.mp; i++) { const k = document.createElement('i'); k.className = i >= j.mp ? '' : i >= j.mp - trosi ? 'trosi' : 'pun'; $('mp').append(k); }
    const t = document.createElement('span'); t.textContent = `${j.mp} od ${v.mp} MP`; $('mp').append(t);
  }
  $('info').textContent = opis(j);
  $('kraj').disabled = !!hoda;
  $('kraj').classList.toggle('gotovo', !hoda && !S.jedinice.some(q => mozeDalje(S, q)));
  nacrtaj();
}
function opis(j) {
  if (hoda) return '';
  if (plan) {
    const ime = TERENI[teren(S, plan.x, plan.y)].ime;
    if (plan.cijena > j.mp) return `${ime}: predaleko. Put stoji ${bodova(plan.cijena)}, a ostalo je ${bodova(j.mp)}.`;
    return `${ime}: put stoji ${bodova(plan.cijena)}, ostaje ${bodova(j.mp - plan.cijena)}. ${plan.mis ? 'Klikni' : 'Dodirni ponovno'} za polazak.`;
  }
  if (polje) {
    const t = teren(S, polje.x, polje.y), c = VRSTE.konjanik.cijena[t];
    return `${TERENI[t].ime}: ${c ? `ulazak konjanika stoji ${bodova(c)}` : 'neprohodno'}.${j ? '' : ' Prvo odaberi konjanika.'}`;
  }
  if (!j) return 'Dodirni konjanika da vidiš kamo može.';
  return mozeDalje(S, j) ? 'Odaberi jedno od svijetlih polja.' : 'Nema dovoljno bodova za dalje. Završi potez.';
}
function nacrtaj() { if (!ceka) { ceka = true; requestAnimationFrame(slika); } }
function slika(t) {
  ceka = false;
  if (hoda) korak(t);
  const j = covjek();
  likovi = S.jedinice.map(q => {
    const s = hoda && hoda.id === q.id ? hoda.sad : { ...sredina(S, q.x, q.y), hod: 0 };
    return { id: q.id, px: s.x, py: s.y, hod: s.hod, lijevo: okrenut[q.id] };
  });
  const doseg = [];
  if (j && !hoda) P.d.forEach((d, i) => { if (d && d <= j.mp) doseg.push({ x: i % S.sirina, y: Math.floor(i / S.sirina) }); });
  crtaj(S, { likovi, odabran, doseg, polje, plan: plan && !hoda ? { ...plan, od: likovi.find(l => l.id === odabran) } : null, moze: plan && plan.cijena <= j.mp });
  if (hoda) nacrtaj();
}

/* ---------- kretanje ---------- */
const okrenut = {};       // id -> gleda ulijevo
function korak(t) {
  hoda.t0 ??= t;
  const n = hoda.polja.length - 1, k = calm ? n : Math.min(n, (t - hoda.t0) / TRAJANJE_KORAKA), i = Math.min(n - 1, Math.floor(k));
  const a = sredina(S, hoda.polja[i].x, hoda.polja[i].y), b = sredina(S, hoda.polja[i + 1].x, hoda.polja[i + 1].y), u = k - i;
  if (Math.abs(b.x - a.x) > 1) okrenut[hoda.id] = b.x < a.x;
  hoda.sad = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, hod: .01 + k * Math.PI * 2 };
  if (k >= n) { hoda = null; P = putovi(S, covjek()); osvjezi(); }
}
function polazak() {
  const j = covjek(), od = { x: j.x, y: j.y }, p = kreni(S, j, plan.x, plan.y);
  if (!p) return;
  plan = null; polje = null;
  hoda = { id: j.id, polja: [od, ...p.polja] };
  osvjezi();
}

/* ---------- unos ---------- */
function odaberi(id) { odabran = id; plan = polje = null; P = id ? putovi(S, covjek()) : null; osvjezi(); }
function pregled(p, mis) {
  const j = covjek(), q = j && put(S, j, p.x, p.y, P);
  plan = q ? { ...q, ...p, mis } : null;
  polje = q ? null : p;
}
function dodir(p, mis) {
  if (hoda) return;
  if (!p) return odaberi(0);
  const tko = jedinicaNa(S, p.x, p.y);
  if (tko) return odaberi(tko.id === odabran ? 0 : tko.id);
  if (plan && plan.x === p.x && plan.y === p.y && plan.cijena <= covjek().mp) return polazak();
  pregled(p, mis); osvjezi();
}
function naPlatnu(e) { const r = cv.getBoundingClientRect(); return poljeNa(S, e.clientX - r.left, e.clientY - r.top); }

let prst = null;
cv.addEventListener('pointerdown', e => { if (e.isPrimary && e.button === 0) prst = { id: e.pointerId, x: e.clientX, y: e.clientY }; else prst = null; });
cv.addEventListener('pointerup', e => {
  const p = prst; prst = null;
  if (p && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 14) dodir(naPlatnu(e), e.pointerType === 'mouse');
});
cv.addEventListener('pointercancel', () => { prst = null; });
/* mišem se put vidi već pri prelasku, pa je za polazak dovoljan jedan klik */
cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || hoda || !odabran) return;
  const p = naPlatnu(e), sad = plan || polje;
  if (p && sad && p.x === sad.x && p.y === sad.y) return;
  if (!p || jedinicaNa(S, p.x, p.y)) { if (sad) { plan = polje = null; osvjezi(); } return; }
  pregled(p, true); osvjezi();
});
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !hoda && (plan || polje)) { plan = polje = null; osvjezi(); } });
addEventListener('contextmenu', e => e.preventDefault());

function kraj() {
  if (hoda) return;
  krajPoteza(S); plan = polje = null;
  if (odabran) P = putovi(S, covjek());
  osvjezi();
}
$('kraj').onclick = kraj;
addEventListener('keydown', e => { if (e.key === 'Escape' && !hoda) odaberi(0); });

new ResizeObserver(() => { velicina(S); nacrtaj(); }).observe($('mapa'));
velicina(S); osvjezi();
