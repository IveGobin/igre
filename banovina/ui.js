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
let brojke = [], strijele = [];   // štete koje lebde iznad jedinica i strijele u zraku
let vid = null;           // snimka vida koja se prikazuje; i ona u animaciji kasni za stanjem
let vlasnik = {};         // prikazani vlasnici posjeda
let novacenje = false;    // je li otvoren izbor novaka
let ceka = false;

const jedinica = id => S.jedinice.find(j => j.id === id);
const covjek = () => jedinica(odabran);
const lik = id => likovi.find(l => l.id === id);
const bodova = n => `${n} MP`;
const mala = s => s[0].toLowerCase() + s.slice(1);

const vidljivaNa = p => S.jedinice.find(j => j.x === p.x && j.y === p.y && vid.znani.includes(j.id));
function prikaziVid(sn) { vid = sn; for (const l of likovi) l.skriven = !sn.znani.includes(l.id); }
const noviLik = j => ({ id: j.id, vrsta: j.vrsta, strana: j.strana, a: j, b: j, u: 0, hp: j.hp, hod: 0, vidi: 1, dx: 0, dy: 0, lijevo: j.strana === 'oni', pogoden: false });
function noviLikovi() { likovi = S.jedinice.map(noviLik); vlasnik = { ...S.vlasnik }; prikaziVid(slikaVida(S)); smjesti(); }
const smjesti = () => { for (const l of likovi) { const a = sredina(S, l.a.x, l.a.y), b = sredina(S, l.b.x, l.b.y); l.px = a.x + (b.x - a.x) * l.u + l.dx * R; l.py = a.y + (b.y - a.y) * l.u + l.dy * R; } };

/* ---------- prikaz ---------- */
function osvjezi() {
  for (const l of likovi) { const t = jedinica(l.id); l.gotov = !radi && t && t.strana === 'mi' && !imaPosla(t); }
  const j = covjek(), q = jedinica(meta) || j, v = q && VRSTE[q.vrsta], gotovo = !radi && ishod(S);
  $('potez').textContent = radi === 'oni' ? 'Orci igraju' : `Potez ${S.potez}.`;
  $('ime').textContent = q ? v.ime : 'Nitko nije odabran';
  $('ime').className = q ? q.strana : '';
  $('mp').replaceChildren(); $('brojke').replaceChildren();
  if (q) {
    const mp = q.strana === 'mi' ? q.mp : v.mp, trosi = q === j && plan && plan.cijena <= mp ? plan.cijena : 0;
    for (let i = 0; i < v.mp; i++) { const k = document.createElement('i'); k.className = i >= mp ? '' : i >= mp - trosi ? 'trosi' : 'pun'; $('mp').append(k); }
    const t = document.createElement('span'); t.textContent = q.strana === 'mi' ? `${mp} od ${v.mp} MP` : bodova(v.mp); $('mp').append(t);
    const z = zaklon(S, q), l = lik(q.id);
    $('brojke').append(`HP\u00a0${Math.round(l ? l.hp : q.hp)}/${v.hp}, napad\u00a0${v.napad}, obrana\u00a0${v.obrana}`);
    if (z && !radi) { const b = document.createElement('b'); b.textContent = `\u00a0+${z}`; $('brojke').append(b); }
    $('brojke').append(`${v.domet > 1 ? `, domet\u00a0${v.domet}` : ''}, vid\u00a0${vidJedinice(S, q)}`);
  }
  $('zlato').children[1].textContent = S.zlato.mi - (radi === 'oni' ? prihod(S, 'mi') : 0);
  $('zlato').children[2].textContent = `+${prihod(S, 'mi')}`;
  const smije = !radi && !gotovo && NOVACI.mi.some(n => mozeNovaciti(S, 'mi', n));
  $('zlato').classList.toggle('moze', smije); $('zlato').disabled = !!radi;
  $('novaci').hidden = !novacenje; $('info').hidden = novacenje;
  if (novacenje) $('ime').textContent = 'Novači u gradu';
  $('novaci').replaceChildren(...NOVACI.mi.map(n => {
    const g = document.createElement('button'), c = document.createElement('small');
    g.textContent = VRSTE[n].ime; c.textContent = `${VRSTE[n].zlato} zlata`; g.append(c); g.disabled = !mozeNovaciti(S, 'mi', n);
    g.onclick = () => odigraj([unovaci(S, 'mi', n)], 'mi'); return g;
  }));
  $('info').textContent = opis(j);
  $('kraj').disabled = !!radi;
  $('kraj').textContent = gotovo ? 'Nova borba' : 'Kraj poteza';
  $('kraj').classList.toggle('gotovo', !radi && (!!gotovo || !smije && !S.jedinice.some(q => q.strana === 'mi' && imaPosla(q))));
  nacrtaj();
}
const mete = j => S.jedinice.filter(q => mozeNapasti(S, j, q));
const meteOdande = (j, p) => j.napao ? [] : S.jedinice.filter(q => q.strana !== 'mi' && vid.znani.includes(q.id) && dobacuje(S, { ...j, x: p.x, y: p.y }, q));
const imaPosla = j => mozeDalje(S, j) || mete(j).length > 0;
const zaklonTekst = t => { const q = TERENI[t], o = [q.zaklon && `zaklon +${q.zaklon}`, q.vid && `vid +${q.vid}`, q.prihod && `prihod ${q.prihod}`].filter(Boolean).join(', '); return o ? ` (${o})` : ''; };
/* zašto toliko štete i što se vraća */
function pregledNapada(r, q) {
  const zasto = [r.prednost && `prednost +${r.prednost}`, r.zaklon && `${mala(TERENI[teren(S, q.x, q.y)].ime)} −${r.zaklon}`].filter(Boolean).join(', ');
  return `Šteta ${r.steta}${zasto ? ` (${zasto})` : ''}, ${r.pada ? 'pada' : r.kontra ? `uzvrat ${r.kontra}${r.slabost ? ` (slabost +${r.slabost})` : ''}` : 'bez uzvrata'}.`;
}
function opis(j) {
  if (poruka || radi) return poruka;
  const q = jedinica(meta);
  if (q) {
    if (!j) return q.strana === 'neman' ? 'Neman: napada svakoga tko priđe vodi, i tebe i orke.' : 'Neprijatelj. Prvo odaberi svoju jedinicu.';
    if (mozeNapasti(S, j, q)) return `${pregledNapada(izracun(S, j, q), q)} ${metaMis ? 'Klikni' : 'Dodirni ponovno'} za napad.`;
    const odnos = prednost(j, q) ? ` ${VRSTE[j.vrsta].ime} ima prednost (+${PREDNOST}).` : prednost(q, j) ? ` Čuvaj se, on ima prednost (+${PREDNOST}).` : '';
    return (j.napao ? 'U ovom potezu već je napao.' : udaljenost(j, q) <= VRSTE[j.vrsta].domet ? 'Nešto zaklanja pogled, ne može gađati.' : 'Predaleko za napad.') + odnos;
  }
  if (plan) {
    const t = teren(S, plan.x, plan.y), ime = TERENI[t].ime + zaklonTekst(t);
    if (plan.cijena > j.mp) return `${ime}: predaleko. Put stoji ${bodova(plan.cijena)}, a ostalo je ${bodova(j.mp)}.`;
    return `${ime}: put stoji ${bodova(plan.cijena)}, ostaje ${j.mp - plan.cijena}. ${plan.mis ? 'Klikni' : 'Dodirni ponovno'} za polazak.`;
  }
  if (polje) {
    const t = teren(S, polje.x, polje.y), ime = TERENI[t].ime + zaklonTekst(t), c = v => VRSTE[v].cijena[t];
    const cije = TERENI[t].prihod && { mi: 'tvoj', oni: 'neprijateljski' }[S.vlasnik[indeks(S, polje.x, polje.y)]];
    if (!j && TERENI[t].prihod) return `${ime}: ${cije || 'ničiji'}. ${cije === 'tvoj' ? '' : 'Zauzmi ga tako da staneš na njega.'}`;
    if (j) return `${ime}: ${c(j.vrsta) ? 'nema slobodnog puta' : `${mala(VRSTE[j.vrsta].ime)} ne može ovamo`}.`;
    const nasi = ['konjanik', 'pjesak', 'strijelac'];
    return `${ime}: ${nasi.some(c) ? 'ulazak u MP, ' + nasi.map(v => `${mala(VRSTE[v].ime)} ${c(v) || 'ne može'}`).join(', ') : 'neprohodno'}.`;
  }
  if (!j) return 'Dodirni svoju jedinicu (plava) da vidiš kamo može.';
  if (mete(j).length) return `Dodirni crveno polje za pregled napada${mozeDalje(S, j) ? ' ili se pomakni' : ''}.`;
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
  const j = radi || ishod(S) ? null : covjek(), q = j && jedinica(meta), tek = !!(plan && j && plan.cijena <= j.mp);
  /* pregled napada: brojke iznad obojice i dio HP-a koji bi otišao */
  const r = q && mozeNapasti(S, j, q) ? izracun(S, j, q) : null, najava = [];
  const naMeti = j ? tek ? meteOdande(j, plan) : mete(j) : [];
  for (const l of likovi) {
    const t = jedinica(l.id);
    l.gubi = r ? l.id === q.id ? r.steta : l.id === j.id ? r.kontra : 0 : 0;
    l.odnos = naMeti.includes(t) ? prednost(j, t) - prednost(t, j) : 0;
    if (l.gubi) najava.push({ l, tekst: `−${l.gubi}`, k: 0, visina: -.08, boja: l.id === q.id ? '#fff' : '#ffb3a3' });
  }
  crtaj(S, { likovi, odabran, meta: radi ? 0 : meta, doseg: j ? doseg(S, j, P) : [], mete: naMeti, tek, vidi: vid.v, vlasnik, brojke: [...brojke, ...najava], strijele, polje, plan: plan && j ? { ...plan, od: lik(odabran) } : null, moze: plan && j && plan.cijena <= j.mp });
}

/* ---------- animacije ---------- */
const anim = [];
const animiraj = (ms, f = () => {}) => new Promise(gotovo => { anim.push({ ms: calm ? 1 : ms, f, gotovo }); nacrtaj(); });
const pauza = ms => new Promise(r => setTimeout(r, ms));
function okreni(l, p) { const a = sredina(S, l.a.x, l.a.y), b = sredina(S, p.x, p.y); if (Math.abs(b.x - a.x) > 1) l.lijevo = b.x < a.x; }
async function hodaj(e) {
  const l = lik(e.tko), n = e.polja.length - 1, prije = vid.znani, nas = l.strana === 'mi';
  if (n && e.snimke.some(q => q.znani.includes(l.id))) {
    let na = 0;
    await animiraj(n * TRAJANJE_KORAKA, k => {
      const u = k * n, i = Math.min(n - 1, Math.floor(u)), sad = Math.round(u);
      l.a = e.polja[i]; l.b = e.polja[i + 1]; l.u = u - i; l.hod = .01 + u * Math.PI * 2; okreni(l, l.b);
      while (na < sad) prikaziVid(e.snimke[++na]);
    });
  }
  l.a = l.b = e.polja[n]; l.u = l.hod = 0; prikaziVid(e.snimke[n]);
  const posjed = e.osvojeno !== undefined && TERENI[S.tereni[e.osvojeno]];
  if (posjed) { vlasnik[e.osvojeno] = l.strana; if (!nas) vijest.push(mala(posjed.ime)); }
  if (!nas) return;
  const novi = vid.znani.filter(id => !prije.includes(id)).map(id => mala(VRSTE[lik(id).vrsta].ime));
  if (e.zasjeda) poruka = `Zasjeda! ${VRSTE[l.vrsta].ime} je stao, pred njim je ${mala(VRSTE[lik(e.zasjeda).vrsta].ime)}.`;
  else {
    if (posjed) poruka = `${posjed.ime} je tvoj: +${posjed.prihod} zlata po potezu.`;
    if (novi.length) poruka = `${poruka} Na vidiku: ${novi.join(', ')}.`.trim();
  }
}
/* zamah prema meti, pa bljesak, brojka i pad HP-a */
async function udarac(a, b, kolicina, hp, daljina) {
  const p = { x: b.px - a.px, y: b.py - a.py }, d = Math.hypot(p.x, p.y) || 1, od = b.hp;
  okreni(a, b.a); okreni(b, a.a);
  const zamah = daljina > 1 ? () => {} : k => { a.dx = p.x / d * k * .6; a.dy = p.y / d * k * .6; };
  if (daljina > 1) { const s = { a, b, k: 0 }; strijele.push(s); await animiraj(260, k => { s.k = k; }); strijele = strijele.filter(q => q !== s); }
  else await animiraj(130, zamah);
  b.pogoden = true;
  const br = { l: b, tekst: `−${kolicina}`, k: 0 }; brojke.push(br);
  animiraj(950, k => { br.k = k; }).then(() => { brojke = brojke.filter(q => q !== br); nacrtaj(); });
  await animiraj(200, k => { zamah(1 - k); b.hp = od + (hp - od) * k; b.pogoden = k < .5; });
  osvjezi(); await pauza(450);
  if (!hp) { await animiraj(400, k => { b.vidi = 1 - k; }); likovi = likovi.filter(l => l !== b); }
}
async function borba(e) {
  const a = lik(e.tko), b = lik(e.meta);
  if (!e.vidi) {                                     // bore se u magli: ništa se ne prikazuje
    a.hp = e.hp; b.hp = e.hpMete; likovi = likovi.filter(l => l.hp > 0); prikaziVid(e.snimka); return;
  }
  a.skriven = b.skriven = false;                     // tko napadne iz magle, na trenutak se oda
  const imeA = VRSTE[a.vrsta].ime, imeB = VRSTE[b.vrsta].ime;
  poruka = `${imeA} ${e.daljina > 1 ? 'gađa' : 'udara'} za ${e.steta}.`; osvjezi();
  await udarac(a, b, e.steta, e.hpMete, e.daljina);
  if (!e.hpMete) poruka += ` ${imeB} je poražen.`;
  else if (e.kontra) {
    poruka += ` ${imeB} uzvraća za ${e.kontra}.`; osvjezi();
    await udarac(b, a, e.kontra, e.hp, e.daljina);
    if (!e.hp) poruka += ` ${imeA} je poražen.`;
  }
  prikaziVid(e.snimka);
}
let vijest = [];          // što je neprijatelj zauzeo u ovom potezu
async function novak(e) {
  const j = jedinica(e.tko), l = noviLik(j); likovi.push(l); prikaziVid(e.snimka);
  if (l.skriven) return;
  poruka = j.strana === 'mi' ? `${VRSTE[j.vrsta].ime} je unovačen i kreće sljedeći potez.` : `${VRSTE[j.vrsta].ime} stiže u grad.`; osvjezi();
  await animiraj(350, k => { l.vidi = k; });
}
async function odigraj(dogadaji, strana) {
  radi = strana; ocisti(); vijest = []; osvjezi();
  let uMagli = false;
  for (const e of dogadaji) {
    if (e.tip === 'novak') { await novak(e); continue; }
    if (e.tip === 'hod' ? !e.snimke.some(q => q.znani.includes(e.tko)) : !e.vidi) uMagli = true;
    await (e.tip === 'hod' ? hodaj(e) : borba(e));
  }
  if (vijest.length) poruka = `Neprijatelj je zauzeo ${vijest.join(' i ')}. ${poruka.length < 45 ? poruka : ''}`;
  if (!poruka && uMagli) poruka = 'Nešto se miče u magli.';
  radi = '';
  if (!covjek()) odabran = 0;
  P = odabran ? putovi(S, covjek()) : null;
  const kraj = ishod(S);
  if (kraj) {
    const pao = (poruka.match(/[^.]+ poražen\.$/) || [''])[0].trim();       // zadnja rečenica kaže tko je pao
    vid.v = vid.v.map(() => true);
    poruka = kraj === 'pobjeda' ? `Pobjeda u ${S.potez}. potezu! ${pao}` : `Poraz. ${pao}`;
  }
  osvjezi();
}

/* ---------- unos ---------- */
let metaMis = false;      // je li neprijatelj pokazan mišem, zbog teksta upute
function ocisti() { plan = polje = null; meta = 0; poruka = ''; novacenje = false; }
function odaberi(id) { odabran = id; ocisti(); P = id ? putovi(S, covjek()) : null; osvjezi(); }
function pregled(p, mis) {
  ocisti();
  const tko = vidljivaNa(p), j = covjek();
  if (tko) { if (tko.strana !== 'mi') { meta = tko.id; metaMis = mis; } return; }
  const q = j && put(S, j, p.x, p.y, P);
  if (q) plan = { ...q, ...p, mis }; else polje = p;
}
function dodir(p, mis) {
  if (radi || ishod(S)) return;
  if (!p) return odaberi(0);
  const tko = vidljivaNa(p), j = covjek();
  if (tko && tko.strana === 'mi') return odaberi(tko.id === odabran ? 0 : tko.id);
  if (tko && tko.id === meta && j && mozeNapasti(S, j, tko)) return odigraj([napadni(S, j, tko)], 'mi');
  if (plan && plan.x === p.x && plan.y === p.y && plan.cijena <= j.mp) {
    return odigraj([kreni(S, j, p.x, p.y)], 'mi');
  }
  if (!j && !tko && teren(S, p.x, p.y) === 'grad' && S.vlasnik[indeks(S, p.x, p.y)] === 'mi') return novaci();
  pregled(p, mis); osvjezi();
}
/* otvara izbor novaka ili kaže zašto ga nema */
function novaci() {
  const otvoren = novacenje;
  odaberi(0);
  if (otvoren) return;
  const grad = gradovi(S, 'mi').length, slobodan = slobodanGrad(S, 'mi');
  if (slobodan) novacenje = true;
  else poruka = grad ? 'Grad je pun. Pomakni jedinicu iz njega pa novači.' : 'Za novačenje ti treba grad. Zauzmi ga tako da staneš na njega.';
  osvjezi();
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

$('zlato').onclick = () => { if (!radi && !ishod(S)) novaci(); };
$('kraj').onclick = () => {
  if (radi) return;
  if (!ishod(S)) return odigraj(krajPoteza(S), 'oni');
  S = novoStanje(); brojke = []; strijele = []; noviLikovi(); odaberi(0);
};
addEventListener('keydown', e => { if (e.key === 'Escape' && !radi && !ishod(S)) odaberi(0); });

/* crta odmah, jer promjena veličine briše platno */
new ResizeObserver(() => { velicina(S); prikazi(); }).observe($('mapa'));
velicina(S); noviLikovi(); osvjezi();
