'use strict';
/* Unos, prikaz stanja i animacije. Stanje mijenjaju samo kreni(), napadni() i krajPoteza(). */
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TRAJANJE_KORAKA = 190;

let S = novoStanje();
let odabran = 0;          // id naše jedinice, 0 je nijedna
let meta = 0;             // id dodirnutog neprijatelja
let P = null;             // putovi odabrane jedinice
let plan = null;          // pregled puta prije potvrde
let polje = null;         // dodirnuto polje do kojeg nema puta, ili bez odabrane jedinice
let poruka = '';          // što se upravo dogodilo, do sljedećeg dodira
let radi = '';            // tko se upravo miče ('mi' ili 'oni'); dok nije prazno, unos čeka
let likovi = [];          // ono što se vidi; u animaciji položaj i HP kasne za stanjem
let brojke = [];          // štete koje lebde iznad jedinica
let ceka = false;

const jedinica = id => S.jedinice.find(j => j.id === id);
const covjek = () => jedinica(odabran);
const lik = id => likovi.find(l => l.id === id);
const bodova = n => `${n} MP`;
const mala = s => s[0].toLowerCase() + s.slice(1);

function noviLikovi() { likovi = S.jedinice.map(j => ({ id: j.id, vrsta: j.vrsta, strana: j.strana, a: j, b: j, u: 0, hp: j.hp, hod: 0, vidi: 1, dx: 0, dy: 0, lijevo: j.strana === 'oni', pogoden: false })); smjesti(); }
const smjesti = () => { for (const l of likovi) { const a = sredina(S, l.a.x, l.a.y), b = sredina(S, l.b.x, l.b.y); l.px = a.x + (b.x - a.x) * l.u + l.dx * R; l.py = a.y + (b.y - a.y) * l.u + l.dy * R; } };

/* ---------- prikaz ---------- */
function osvjezi() {
  const j = covjek(), q = jedinica(meta) || j, v = q && VRSTE[q.vrsta], gotovo = !radi && ishod(S);
  $('potez').textContent = radi === 'oni' ? 'Neprijatelj igra' : `Potez ${S.potez}.`;
  $('ime').textContent = q ? v.ime : 'Nitko nije odabran';
  $('ime').className = q ? q.strana : '';
  $('mp').replaceChildren(); $('brojke').replaceChildren();
  if (q) {
    const mp = q.strana === 'mi' ? q.mp : v.mp, trosi = q === j && plan && plan.cijena <= mp ? plan.cijena : 0;
    for (let i = 0; i < v.mp; i++) { const k = document.createElement('i'); k.className = i >= mp ? '' : i >= mp - trosi ? 'trosi' : 'pun'; $('mp').append(k); }
    const t = document.createElement('span'); t.textContent = q.strana === 'mi' ? `${mp} od ${v.mp} MP` : bodova(v.mp); $('mp').append(t);
    const z = zaklon(S, q), l = lik(q.id);
    $('brojke').append(`HP\u00a0${Math.round(l ? l.hp : q.hp)}/${v.hp}, napad\u00a0${v.napad}, obrana\u00a0${v.obrana}`);
    if (z && !radi) { const b = document.createElement('b'); b.textContent = `\u00a0+${z}\u00a0${mala(TERENI[teren(S, q.x, q.y)].ime)}`; $('brojke').append(b); }
  }
  $('info').textContent = opis(j);
  $('kraj').disabled = !!radi;
  $('kraj').textContent = gotovo ? 'Nova borba' : 'Kraj poteza';
  $('kraj').classList.toggle('gotovo', !radi && (!!gotovo || !S.jedinice.some(q => q.strana === 'mi' && imaPosla(q))));
  nacrtaj();
}
const mete = j => S.jedinice.filter(q => mozeNapasti(S, j, q));
const imaPosla = j => mozeDalje(S, j) || mete(j).length > 0;
const zaklonTekst = t => TERENI[t].zaklon ? ` (zaklon +${TERENI[t].zaklon})` : '';
function opis(j) {
  if (poruka || radi) return poruka;
  const q = jedinica(meta);
  if (q) {
    if (!j) return 'Neprijatelj. Prvo odaberi svoju jedinicu.';
    if (mozeNapasti(S, j, q)) return `${metaMis ? 'Klikni' : 'Dodirni ponovno'} za napad.`;
    return j.napao ? 'U ovom potezu već je napao.' : 'Predaleko za napad. Stani na polje do njega.';
  }
  if (plan) {
    const t = teren(S, plan.x, plan.y), ime = TERENI[t].ime + zaklonTekst(t);
    if (plan.cijena > j.mp) return `${ime}: predaleko. Put stoji ${bodova(plan.cijena)}, a ostalo je ${bodova(j.mp)}.`;
    return `${ime}: put stoji ${bodova(plan.cijena)}, ostaje ${j.mp - plan.cijena}. ${plan.mis ? 'Klikni' : 'Dodirni ponovno'} za polazak.`;
  }
  if (polje) {
    const t = teren(S, polje.x, polje.y), c = VRSTE.konjanik.cijena[t];
    return `${TERENI[t].ime}${zaklonTekst(t)}: ${c ? `ulazak konjanika stoji ${bodova(c)}` : 'neprohodno'}.${j ? '' : ' Prvo odaberi konjanika.'}`;
  }
  if (!j) return 'Dodirni konjanika da vidiš kamo može.';
  if (mete(j).length) return `Neprijatelj je do tebe: dodirni ga za napad${mozeDalje(S, j) ? ' ili se pomakni' : ''}.`;
  if (j.napao) return 'Napao je i ne može dalje. Završi potez.';
  return mozeDalje(S, j) ? 'Odaberi jedno od svijetlih polja.' : 'Nema dovoljno bodova za dalje. Završi potez.';
}
function nacrtaj() { if (!ceka) { ceka = true; requestAnimationFrame(slika); } }
function slika(t) {
  ceka = false;
  for (const a of [...anim]) {
    a.t0 ??= t;
    const k = Math.min(1, (t - a.t0) / a.ms); a.f(k);
    if (k === 1) { anim.splice(anim.indexOf(a), 1); a.gotovo(); }
  }
  prikazi();
  if (anim.length) nacrtaj();
}
function prikazi() {
  smjesti();
  const j = radi || ishod(S) ? null : covjek(), doseg = [];
  if (j) P.d.forEach((d, i) => { if (d && d <= j.mp) doseg.push({ x: i % S.sirina, y: Math.floor(i / S.sirina) }); });
  crtaj(S, { likovi, odabran, meta: radi ? 0 : meta, doseg, mete: j ? mete(j) : [], brojke, polje, plan: plan && j ? { ...plan, od: lik(odabran) } : null, moze: plan && j && plan.cijena <= j.mp });
}

/* ---------- animacije ---------- */
const anim = [];
const animiraj = (ms, f = () => {}) => new Promise(gotovo => { anim.push({ ms: calm ? 1 : ms, f, gotovo }); nacrtaj(); });
const pauza = ms => new Promise(r => setTimeout(r, ms));
function okreni(l, p) { const a = sredina(S, l.a.x, l.a.y), b = sredina(S, p.x, p.y); if (Math.abs(b.x - a.x) > 1) l.lijevo = b.x < a.x; }
async function hodaj(e) {
  const l = lik(e.tko), n = e.polja.length - 1;
  await animiraj(n * TRAJANJE_KORAKA, k => {
    const u = k * n, i = Math.min(n - 1, Math.floor(u));
    l.a = e.polja[i]; l.b = e.polja[i + 1]; l.u = u - i; l.hod = .01 + u * Math.PI * 2; okreni(l, l.b);
  });
  l.a = l.b; l.u = l.hod = 0;
}
/* zamah prema meti, pa bljesak, brojka i pad HP-a */
async function udarac(a, b, kolicina, hp) {
  const p = { x: b.px - a.px, y: b.py - a.py }, d = Math.hypot(p.x, p.y) || 1, od = b.hp;
  okreni(a, b.a); okreni(b, a.a);
  const zamah = k => { a.dx = p.x / d * k * .6; a.dy = p.y / d * k * .6; };
  await animiraj(130, zamah);
  b.pogoden = true;
  const br = { l: b, tekst: `−${kolicina}`, k: 0 }; brojke.push(br);
  animiraj(950, k => { br.k = k; }).then(() => { brojke = brojke.filter(q => q !== br); nacrtaj(); });
  await animiraj(200, k => { zamah(1 - k); b.hp = od + (hp - od) * k; b.pogoden = k < .5; });
  osvjezi(); await pauza(450);
  if (!hp) { await animiraj(400, k => { b.vidi = 1 - k; }); likovi = likovi.filter(l => l !== b); }
}
async function borba(e) {
  const a = lik(e.tko), b = lik(e.meta), imeA = VRSTE[a.vrsta].ime, imeB = VRSTE[b.vrsta].ime;
  poruka = `${imeA} udara za ${e.steta}${e.zaklon ? ` (zaklon odbija ${e.zaklon})` : ''}.`; osvjezi();
  await udarac(a, b, e.steta, e.hpMete);
  if (!e.hpMete) poruka += ` ${imeB} je poražen.`;
  else {
    poruka += ` ${imeB} uzvraća za ${e.kontra}.`; osvjezi();
    await udarac(b, a, e.kontra, e.hp);
    if (!e.hp) poruka += ` ${imeA} je poražen.`;
  }
}
async function odigraj(dogadaji, strana) {
  radi = strana; plan = polje = null; meta = 0; poruka = ''; osvjezi();
  for (const e of dogadaji) await (e.tip === 'hod' ? hodaj(e) : borba(e));
  radi = '';
  if (!covjek()) odabran = 0;
  P = odabran ? putovi(S, covjek()) : null;
  const kraj = ishod(S);
  if (kraj) {
    const pao = poruka.match(/[^.]+\.$/)[0].trim();       // zadnja rečenica kaže tko je pao
    poruka = kraj === 'pobjeda' ? `Pobjeda u ${S.potez}. potezu! ${pao}` : `Poraz. ${pao}`;
  }
  osvjezi();
}

/* ---------- unos ---------- */
let metaMis = false;      // je li neprijatelj pokazan mišem, zbog teksta upute
function ocisti() { plan = polje = null; meta = 0; poruka = ''; }
function odaberi(id) { odabran = id; ocisti(); P = id ? putovi(S, covjek()) : null; osvjezi(); }
function pregled(p, mis) {
  ocisti();
  const tko = jedinicaNa(S, p.x, p.y), j = covjek();
  if (tko) { if (tko.strana === 'oni') { meta = tko.id; metaMis = mis; } return; }
  const q = j && put(S, j, p.x, p.y, P);
  if (q) plan = { ...q, ...p, mis }; else polje = p;
}
function dodir(p, mis) {
  if (radi || ishod(S)) return;
  if (!p) return odaberi(0);
  const tko = jedinicaNa(S, p.x, p.y), j = covjek();
  if (tko && tko.strana === 'mi') return odaberi(tko.id === odabran ? 0 : tko.id);
  if (tko && tko.id === meta && j && mozeNapasti(S, j, tko)) return odigraj([napadni(S, j, tko)], 'mi');
  if (plan && plan.x === p.x && plan.y === p.y && plan.cijena <= j.mp) {
    const od = { x: j.x, y: j.y };
    return odigraj([{ tip: 'hod', tko: j.id, polja: [od, ...kreni(S, j, p.x, p.y).polja] }], 'mi');
  }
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
/* mišem se put i meta vide već pri prelasku, pa je za polazak ili napad dovoljan jedan klik */
let podMisem = '';
cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || radi || !odabran || ishod(S)) return;
  const p = naPlatnu(e), sad = p ? `${p.x},${p.y}` : '';
  if (sad === podMisem) return;
  podMisem = sad;
  if (p) pregled(p, true); else ocisti();
  osvjezi();
});
cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; podMisem = ''; if (!radi && (plan || polje || meta)) { ocisti(); osvjezi(); } });
addEventListener('contextmenu', e => e.preventDefault());

$('kraj').onclick = () => {
  if (radi) return;
  if (!ishod(S)) return odigraj(krajPoteza(S), 'oni');
  S = novoStanje(); brojke = []; noviLikovi(); odaberi(0);
};
addEventListener('keydown', e => { if (e.key === 'Escape' && !radi && !ishod(S)) odaberi(0); });

/* crta odmah, jer promjena veličine briše platno */
new ResizeObserver(() => { velicina(S); prikazi(); }).observe($('mapa'));
velicina(S); noviLikovi(); osvjezi();
