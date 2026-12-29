'use strict';
/* Unos, tijek poteza, animacija i spremanje. Stanje mijenja samo kroz izvedi(). */

const KLJUC = 'metro';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TRAJANJE_KORAKA = 120, BRZINA_KAMERE = 620;

let S = null;             // stanje igre
let odabran = 'kata';
let mod = 'kreni';        // kreni, vrata, zavoj, brzi, ciljani ili noz
let plan = null;          // pregled prije potvrde
let D = null;             // doseg odabranog
let likovi = {};          // ono što se vidi: u animaciji položaji, zdravlje i bodovi kasne za stanjem
let efekti = [];          // tragovi metaka i brojke štete
let vidno = null;           // snimka vidljivosti koja se upravo prikazuje, i ona kasni za stanjem
let znano = [];
let poljaP = [], slikaS = null;   // prikazana karta: zid pada tek kad dođe na red
let prikaz = { potez: 1, strana: 'igrac' };
let radi = false;         // dok se odigrava animacija, naredbe čekaju
let crtajOpet = true;

/* ---------- spremanje ---------- */
const spremi = () => { try { localStorage.setItem(KLJUC, JSON.stringify(S)); } catch { /* bez spremišta igra i dalje radi */ } };
function ucitaj() {
  try {
    const s = JSON.parse(localStorage.getItem(KLJUC)), st = s && STANICE[s.stanica];
    if (s.v === VERZIJA_STANJA && s.polja.length === st.karta.length * st.karta[0].length) return s;
  } catch { /* nema spremljene igre ili nije čitljiva */ }
  return null;
}

/* ---------- animacija ---------- */
const anim = [];
const animiraj = (ms, f) => new Promise(gotovo => anim.push({ t: 0, ms: calm ? 1 : ms, f, gotovo }));
function efekt(ms, e) { e.k = 0; efekti.push(e); return animiraj(ms, k => { e.k = k; }).then(() => { efekti = efekti.filter(x => x !== e); }); }
const pisiNa = (p, tekst, boja) => { efekt(850, { tekst, boja, x: p.x, y: p.y }); };
const pisi = (id, tekst, boja) => pisiNa(likovi[id], tekst, boja);
let culoSe = [];          // što se čulo u potezu neprijatelja koji se upravo odigrava
const okreni = (l, p) => { l.smjer = Math.atan2(p.y - l.y, p.x - l.x); };
async function odigraj(dogadaji) {
  radi = true; osvjezi();
  let ishod = null;
  for (const e of dogadaji) {
    const l = e.tko && likovi[e.tko];
    if (e.znak && e.tip !== 'proboj') poljaP[indeks(S, e.x, e.y)] = e.znak;
    if (e.snimka && e.tip !== 'proboj') prikaziSnimku(e.snimka);
    if (l && e.ab !== undefined) { l.ab = e.ab; osvjezi(); }
    if (e.tip === 'korak' && e.vidi === false) { okreni(l, e); l.x = e.x; l.y = e.y; continue; }      // u mraku se ništa ne prikazuje
    if (e.tip === 'korak') {
      const x0 = l.x, y0 = l.y, dx = e.x - x0, dy = e.y - y0, neprijatelj = !osoba(S, e.tko);
      okreni(l, e); drziNaZaslonu(e.x, e.y);
      await animiraj((neprijatelj ? 75 : TRAJANJE_KORAKA) * Math.hypot(dx, dy), k => { l.x = x0 + dx * k; l.y = y0 + dy * k; l.hod = k; });
      l.x = e.x; l.y = e.y; l.hod = 0;
    } else if (e.tip === 'proboj') {
      okreni(l, e);
      if (e.vidi) { drziNaZaslonu(e.x, e.y); await animiraj(260, k => { l.trzaj = Math.sin(k * Math.PI) * 14; }); l.trzaj = 0; }
      poljaP[indeks(S, e.x, e.y)] = e.znak; prikaziSnimku(e.snimka);
      if (e.vidi) { pisiNa(e, 'Tres!', '#ff8a66'); await animiraj(260, () => {}); }
    } else if (e.tip === 'buka') {
      efekt(600, { val: e.radijus, x: e.x, y: e.y });
    } else if (e.tip === 'sum') {
      culoSe.push(e);
    } else if (e.tip === 'straza') {
      l.straza = e.straza; pisi(e.tko, e.straza ? 'Na straži' : 'Straža otkazana', '#cfe0a4');
      await animiraj(200, () => {});
    } else if (e.tip === 'krvari' || e.tip === 'smrt') {
      const o = osoba(S, e.tko), p = podaciBica(o);
      l.krvari = e.krvari; l.mrtav = e.tip === 'smrt'; drziNaZaslonu(o.x, o.y); osvjezi();
      if (l.mrtav) natpis(`${p.ime}: ${p.rod === 'm' ? 'poginuo' : 'poginula'}`); else pisi(e.tko, `Krvari, još ${e.krvari}`, '#ff8a66');
      await animiraj(l.mrtav ? 1000 : 450, () => {});
    } else if (e.tip === 'zavoj') {
      okreni(l, e);
      uskladi(osoba(S, e.meta)); uskladi(osoba(S, e.tko)); osvjezi();
      pisi(e.meta, `+${e.kolicina}`, '#a9c078'); if (e.dize) natpis(`${podaciO(e.meta).ime} je opet na nogama`);
      await animiraj(e.dize ? 600 : 300, () => {});
    } else if (e.tip === 'vrata') {
      okreni(l, e);
      await animiraj(150, () => {});
    } else if (e.tip === 'hitac') {
      okreni(l, e.do); l.metaka = e.metaka; if (e.straza) { l.straza = false; pisi(e.tko, 'Straža!', '#cfe0a4'); } osvjezi(); drziNaZaslonu(e.x, e.y);
      if (!e.pogodak) efekt(850, { tekst: 'Promašaj', boja: '#e4dcc4', x: e.x, y: e.y });
      animiraj(180, k => { l.trzaj = -3 * (1 - k); });
      await efekt(240, { od: e.od, do: e.do, pogodak: e.pogodak });
      if (!e.pogodak) await animiraj(200, () => {});
    } else if (e.tip === 'udarac') {
      okreni(l, e); drziNaZaslonu(e.x, e.y);
      await animiraj(170, k => { l.trzaj = Math.sin(k * Math.PI) * 11; });
      l.trzaj = 0;
      if (!e.pogodak) { pisi(e.meta, 'Promašaj', '#e4dcc4'); await animiraj(160, () => {}); }
    } else if (e.tip === 'steta') {
      l.zdravlje = e.zdravlje; osvjezi();
      pisi(e.tko, `−${e.kolicina}`, osoba(S, e.tko) ? '#ff8a66' : '#ffc47a');
      await animiraj(260, k => { l.bljesak = 1 - k; });
    } else if (e.tip === 'pad') {
      const o = osoba(S, e.tko);
      if (o) { Object.assign(l, { krvari: BALANS.krvarenje, straza: false, ab: 0 }); osvjezi(); natpis(`${podaciBica(o).ime} pada i krvari`); }
      await animiraj(o ? 700 : 200, () => {});
    } else if (e.tip === 'lampa') {
      efekt(850, { tekst: 'Lampa je ugašena', boja: '#c3d894', x: e.x, y: e.y });
      await animiraj(350, () => {});
    } else if (e.tip === 'svjetiljka') {
      l.svjetiljka = e.pali; await animiraj(120, () => {});
    } else if (e.tip === 'uocen') {
      const n = S.neprijatelji.find(q => q.id === e.tko);
      drziNaZaslonu(n.x, n.y); natpis(`${podaciBica(n).ime} na vidiku`);
      await animiraj(550, () => {});
    } else if (e.tip === 'punjenje') {
      uskladi(osoba(S, e.tko)); osvjezi(); pisi(e.tko, 'Napunjeno', '#c3d894');
      await animiraj(250, () => {});
    } else if (e.tip === 'strana') {
      prikaz = { potez: e.broj || prikaz.potez, strana: e.strana };
      if (e.strana === 'igrac') { S.ljudi.forEach(uskladi); natpis(`Potez ${e.broj}`); }
      osvjezi();
    } else ishod = e.tip;
  }
  radi = false;
  S.polja.forEach((z, i) => { poljaP[i] = z; });
  prikaziSnimku(snimka(S));
  if (!ziv(covjek())) odabran = (S.ljudi.find(ziv) || S.ljudi[0]).id;
  noviDoseg();
  if (ishod) javiIshod(ishod);
}
function prikaziSnimku(s) { vidno = s; for (let i = 0; i < s.vid.length; i++) if (s.vid[i]) znano[i] = 1; }
function uskladi(o) { Object.assign(likovi[o.id], { zdravlje: o.zdravlje, ab: o.ab, metaka: o.metaka, svjetiljka: o.svjetiljka, straza: o.straza, krvari: o.krvari, mrtav: o.mrtav }); }
function javiIshod(t) {
  if (t === 'poraz') prozor('Nitko se nije vratio', `<p>Stanica ${STANICE[S.stanica].ime} ostaje u mraku.</p>`, [['Ispočetka', nova, true], ['Sve igre', '../index.html']]);
  else prozor('Stanica je čista', `<p>${prikaz.potez === 1 ? 'Gotovo u prvom potezu' : 'Broj poteza: ' + prikaz.potez}. Preživjelih: ${S.ljudi.filter(o => !o.mrtav).length} od ${S.ljudi.length}.</p>`, [['Ispočetka', nova, true], ['Ostani ovdje', () => {}]]);
}
let natpisT = 0;
function natpis(t) { const n = $('natpis'); n.textContent = t; n.classList.add('on'); clearTimeout(natpisT); natpisT = setTimeout(() => n.classList.remove('on'), 900); }

/* ---------- kamera ---------- */
let ciljKam = null;
/* dio zaslona koji ne pokriva sučelje */
function slobodno() {
  const e = $('ekipa').getBoundingClientRect(), a = $('akcije').getBoundingClientRect(), r = 24;
  return SW > SH ? { l: e.right + r, t: 60 + r, d: SW - r, b: a.top - r } : { l: r, t: e.bottom + r, d: SW - r, b: a.top - r - 30 };
}
/* Polje u sredini slobodnog dijela zaslona uvijek je na karti, malo odmaknuto od ruba da ne zjapi praznina */
function stegni(k) {
  const q = slobodno(), z = kam.z, ox = ((q.l + q.d) / 2 - SW / 2) / z, oy = ((q.t + q.b) / 2 - SH / 2) / z;
  const m = Math.max(1, Math.min(6, Math.min((q.d - q.l) / 64, (q.b - q.t) / 40) / z * .3));
  const [x, y] = uKartu(k.x + ox, k.y + oy), u = (v, n) => Math.max(m, Math.min(n - 1 - m, v));
  const [X, Y] = iso(u(x, S.sirina), u(y, S.visina));
  k.x = X - ox; k.y = Y - oy;
  return k;
}
function gledaj(x, y, odmah) {
  const q = slobodno(), [a, b] = iso(x, y, 20);
  const cilj = stegni({ x: a - ((q.l + q.d) / 2 - SW / 2) / kam.z, y: b - ((q.t + q.b) / 2 - SH / 2) / kam.z });
  if (odmah || calm) { Object.assign(kam, cilj); ciljKam = null; } else ciljKam = cilj;
  crtajOpet = true;
}
function drziNaZaslonu(x, y) {
  const [a, b] = naZaslon(x, y), q = slobodno();
  if (a < q.l || a > q.d || b < q.t || b > q.b) gledaj(x, y);
}
function zumiraj(f, px, py) {
  const z = Math.max(.4, Math.min(2.2, kam.z * f)), k = 1 / kam.z - 1 / z;
  kam.x += (px - SW / 2) * k; kam.y += (py - SH / 2) * k; kam.z = z;
  ciljKam = null; stegni(kam); crtajOpet = true;
}
function pomakni(dx, dy) { kam.x -= dx / kam.z; kam.y -= dy / kam.z; ciljKam = null; stegni(kam); crtajOpet = true; }

/* ---------- odabir i plan ---------- */
const covjek = () => osoba(S, odabran);
const podaciO = id => PREZIVJELI.find(p => p.id === id);
function noviDoseg() { D = dohvat(S, covjek()); plan = null; osvjezi(); }
function odaberi(id) { if (!ziv(osoba(S, id))) return; odabran = id; mod = 'kreni'; poruka = ''; noviDoseg(); const o = covjek(); drziNaZaslonu(o.x, o.y); }
function sljedeci() {
  if (radi) return;
  const i = S.ljudi.findIndex(o => o.id === odabran), red = [1, 2, 3].map(k => S.ljudi[(i + k) % S.ljudi.length]).filter(ziv);
  if (red.length) odaberi((red.find(o => o.ab >= BALANS.cijena.korak) || red[0]).id);
}
const jeNapad = m => m === 'brzi' || m === 'ciljani' || m === 'noz';
/* mete za trenutačnu vrstu napada, s vjerojatnostima */
const planNa = (c, vrsta) => ({ ...planNapada(S, covjek(), c, vrsta), visina: c.vrsta ? visinaLika(c) : 62 });
const mete = () => jeNapad(mod) && !radi ? uocljivi(S).map(c => planNa(c, mod)) : [];
/* tko se može previti, najteže ranjeni prvi */
const zaZavoj = () => S.ljudi.map(c => planZavoja(S, covjek(), c, D)).filter(p => p.moze).sort((a, b) => b.dize - a.dize || b.lijeci - a.lijeci);
/* polja koja se u ovom načinu mogu odabrati */
function oznake() {
  if (radi || !D) return [];
  if (mod === 'zavoj') return zaZavoj();
  return mod === 'vrata' ? S.polja.flatMap((z, i) => POLJA[z].vrata && S.znano[i] ? [{ x: i % S.sirina, y: i / S.sirina | 0 }] : []) : [];
}
function postaviMod(m) {
  if (radi || !ziv(covjek())) return;
  const staraMeta = plan && plan.tip === 'napad' ? plan.meta : null;
  mod = m; plan = null; poruka = '';
  if (jeNapad(m)) {
    /* zadrži metu pri promjeni hica; na dodir odmah ponudi najbolju */
    const moguce = mete(), naj = moguce.filter(p => p.moze).sort((a, b) => b.sansa - a.sansa)[0];
    plan = moguce.find(p => p.meta === staraMeta) || (misem ? null : naj) || null;
    if (plan) drziNaZaslonu(plan.x, plan.y);
    if (!naj && !plan) poruka = moguce.length ? RAZLOZI[moguce.sort((a, b) => b.sansa - a.sansa)[0].razlog] : 'Nema neprijatelja na vidiku.';
  }
  if (m === 'zavoj') {
    const moguce = zaZavoj();
    if (!misem && moguce.length) { plan = moguce[0]; drziNaZaslonu(plan.x, plan.y); }
    if (!moguce.length) {
      const ranjeni = S.ljudi.map(c => planZavoja(S, covjek(), c, D)).filter(p => !['nema rana', 'mrtav'].includes(p.razlog));
      poruka = RAZLOZI[ranjeni.length ? ranjeni[0].razlog : 'nema rana'];
    }
  }
  osvjezi();
}
function straza() {
  if (radi || !ziv(covjek())) return;
  const o = covjek(), p = planStraze(o);
  if (o.straza || p.moze) naredi({ tip: 'straza', tko: odabran });
  else { plan = null; poruka = RAZLOZI[p.razlog] + (p.razlog === 'nema ab' ? ` Straža stoji ${p.cijena}.` : ''); osvjezi(); }
}
function napuni() {
  if (radi || !ziv(covjek())) return;
  const p = planPunjenja(covjek());
  if (p.moze) naredi({ tip: 'puni', tko: odabran });
  else { plan = null; poruka = RAZLOZI[p.razlog] + (p.razlog === 'nema ab' ? ` Punjenje stoji ${p.cijena}.` : ''); osvjezi(); }
}
function odustani() { if (radi) return; if (!plan) mod = 'kreni'; plan = null; poruka = ''; osvjezi(); }

/* tko je na polju, ali samo ako ga ekipa vidi */
const vidljivNa = (x, y) => { const t = naKarti(S, x, y) && tkoJeNa(S, x, y); return t && (!t.vrsta || ekipaVidi(S, t)) ? t : null; };
function planZa(x, y) {
  const o = covjek(), t = vidljivNa(x, y), lampa = (mod === 'brzi' || mod === 'ciljani') && lampaNa(S, x, y);
  if (lampa && ekipaVidi(S, lampa)) return planNa(lampa, mod);
  if (t && t.vrsta && mod !== 'vrata' && mod !== 'zavoj') return planNa(t, jeNapad(mod) ? mod : 'brzi');
  if (jeNapad(mod)) return null;
  const pali = S.ljudi.find(q => q.x === x && q.y === y && !ziv(q) && !q.mrtav), ranjen = mod === 'zavoj' ? (t && !t.vrsta ? t : pali) : mod === 'kreni' && o.zavoja && !t ? pali : null;
  if (ranjen) return planZavoja(S, o, ranjen, D);
  if (mod === 'zavoj') return null;
  if (!naKarti(S, x, y) || (o.x === x && o.y === y && mod !== 'vrata')) return null;
  if (mod === 'vrata' ? jeVrata(S, x, y) : polje(S, x, y) === '+' && S.znano[indeks(S, x, y)]) return planVrata(S, o, x, y, D);
  return mod === 'vrata' ? null : planKretanja(S, o, x, y, D);
}
const RAZLOZI = { 'nema rana': 'Nema nikoga za previjanje.', 'nema zavoja': 'Nema više zavoja.', 'mrtav': 'Prekasno je za zavoj.', 'nad palim': 'Netko stoji nad ranjenikom, prvo oslobodi to polje.', 'nepoznato': 'Taj dio stanice još nije viđen.', 'nema puta': 'Onamo nema puta.', 'nema ab': 'Nema dovoljno akcijskih bodova.', 'zauzeto': 'Netko stoji na pragu.',
  'daleko za nož': 'Meta je predaleko za nož.', 'ne vidi metu': 'Odavde ne vidi metu.', 'izvan dometa': 'Meta je izvan dometa.',
  'prazan spremnik': 'Spremnik je prazan, napuni oružje.', 'pun spremnik': 'Spremnik je već pun.', 'nema pričuve': 'Nema više streljiva.' };
let poruka = '';

function dodir(x, y, dodirom) {
  if (radi || !ziv(covjek())) return;
  poruka = '';
  const tko = vidljivNa(x, y);
  if (tko && !tko.vrsta && mod !== 'vrata' && mod !== 'zavoj') { if (tko.id !== odabran) odaberi(tko.id); else { plan = null; osvjezi(); } return; }
  const p = planZa(x, y), potvrda = !dodirom || (plan && p && plan.x === x && plan.y === y && plan.tip === p.tip && plan.vrsta === p.vrsta);
  plan = p;
  if (!p) { if (mod === 'vrata') poruka = 'Odaberi označena vrata.'; else if (mod === 'zavoj') poruka = 'Odaberi ranjenu osobu.'; else if (jeNapad(mod)) poruka = 'Odaberi neprijatelja ili lampu.'; osvjezi(); return; }
  if (potvrda && p.moze) potvrdi(); else osvjezi();
}
async function naredi(n) {
  const dog = izvedi(S, n);
  if (!dog) return;
  plan = null; D = null; mod = 'kreni'; poruka = ''; culoSe = [];
  spremi();
  await odigraj(dog);
}
function potvrdi() { if (!radi && plan && plan.moze) naredi(plan.tip === 'napad' ? { tip: 'napad', vrsta: plan.vrsta, tko: odabran, ...(plan.lampa ? { x: plan.x, y: plan.y } : { meta: plan.meta }) } : plan.tip === 'zavoj' ? { tip: 'zavoj', tko: odabran, meta: plan.meta } : { tip: plan.tip, tko: odabran, x: plan.x, y: plan.y }); }
function svjetiljka() { if (!radi && ziv(covjek())) naredi({ tip: 'svjetiljka', tko: odabran }); }
async function kraj() {
  if (radi) return;
  await naredi({ tip: 'kraj' });
  if (poraz(S)) return;
  odaberi(S.ljudi.find(ziv).id);
  if (culoSe.length) { poruka = culoSe.map(e => `${e.vrsta === 'lom' ? 'Nešto ruši zid' : 'Nešto se miče'} ${STRANE[e.osmina]}.`).slice(0, 2).join(' '); osvjezi(); }
}
/* osmine kruga na karti, kako izgledaju na kosom zaslonu */
const STRANE = ['dolje desno', 'dolje', 'dolje lijevo', 'lijevo', 'gore lijevo', 'gore', 'gore desno', 'desno'];

/* ---------- sučelje ---------- */
const GUMBI_MODA = { aKreni: 'kreni', aBrzi: 'brzi', aCiljani: 'ciljani', aNoz: 'noz', aVrata: 'vrata', aZavoj: 'zavoj' };
let misem = matchMedia('(hover: hover)').matches;
const izbliza = o => { const t = ORUZJA[podaciBica(o).blisko].ime; return t[0].toUpperCase() + t.slice(1); };
function opisPlana() {
  if (poruka) return [poruka, true];
  if (plan && plan.tip === 'napad') {
    const ime = { brzi: 'Brzi hitac', ciljani: 'Ciljani hitac', noz: izbliza(covjek()) }[plan.vrsta];
    if (!plan.moze) return [RAZLOZI[plan.razlog] + (plan.razlog === 'nema ab' ? ` ${ime} stoji ${plan.cijena}, imaš ${zarez(covjek().ab)}.` : ''), true];
    const st = plan.stavke.map(([n, v]) => `${n} ${v > 0 && n !== 'cilj' ? '+' : ''}${String(v).replace('-', '−')}`).join(', ');
    const usput = plan.usput.map(id => podaciO(id).ime).join(', ');
    return [`${ime}${plan.lampa ? ' u lampu' : ''}: ${plan.sansa} %, ${plan.lampa ? '' : `šteta ${plan.steta.join('–')}, `}${plan.cijena} AB.` + (usput ? ` Promašaj može pogoditi: ${usput}.` : st ? ` (${st})` : ''), !!usput];
  }
  if (plan) {
    if (!plan.moze) return [RAZLOZI[plan.razlog] + (plan.cijena < Infinity ? ` Treba ${zarez(plan.cijena)}, imaš ${zarez(covjek().ab)}.` : ''), true];
    if (plan.tip === 'zavoj') return [`Zavoj, ${podaciO(plan.meta).ime}: +${plan.lijeci} zdravlja, ${zarez(plan.cijena)} AB. Ostaje zavoja: ${covjek().zavoja - 1}.`, false];
    const sto = plan.tip === 'kreni' ? 'Kretanje' : plan.otvara ? 'Otvaranje vrata' : 'Zatvaranje vrata';
    return [`${sto}: ${zarez(plan.cijena)} AB, ostaje ${zarez(covjek().ab - plan.cijena)}.` + (misem ? '' : ' Dodirni opet za potvrdu.'), false];
  }
  if (mod === 'vrata') return ['Odaberi vrata za otvaranje ili zatvaranje.', false];
  if (mod === 'zavoj') return ['Odaberi koga ćeš previti.', false];
  if (jeNapad(mod)) return [mod === 'noz' ? 'Odaberi neprijatelja.' : 'Odaberi neprijatelja ili lampu.', false];
  return ['', false];
}
function osvjezi() {
  crtajOpet = true;
  const oni = prikaz.strana !== 'igrac';
  $('stanje').classList.toggle('oni', oni);
  $('stanje').innerHTML = `Potez ${prikaz.potez}, ${oni ? 'neprijatelji' : 'tvoj red'}<small>Stanica ${STANICE[S.stanica].ime}</small>`;
  const gumbi = $('ekipa').children;
  S.ljudi.forEach((o, i) => {
    const p = podaciO(o.id), g = gumbi[i], l = likovi[o.id], pao = l.zdravlje <= 0;
    g.className = [o.id === odabran && 'on', l.ab < BALANS.cijena.korak && 'bez', l.zdravlje <= p.zdravlje / 2 && 'ranjen', pao && 'pao', pao && !l.mrtav && 'krvari'].filter(Boolean).join(' ');
    g.style.setProperty('--c', p.boja);
    g.setAttribute('aria-label', `${p.ime}, ${p.uloga}. Zdravlje ${l.zdravlje} od ${p.zdravlje}. Akcijski bodovi ${zarez(l.ab)}. Metaka ${l.metaka}, u pričuvi ${o.pricuva}. Svjetiljka je ${l.svjetiljka ? 'upaljena' : 'ugašena'}.${l.straza ? ' Na straži.' : ''}${pao ? l.mrtav ? ' Izgubljeno.' : ` Krvari, još ${l.krvari}.` : ''}`);
    g.setAttribute('aria-pressed', o.id === odabran);
    g.lastElementChild.innerHTML = `<b class="${l.svjetiljka && !pao ? 'svijetli' : ''}">${p.ime}${l.straza ? '<svg class="oko" viewBox="0 0 24 18"><path d="M2 9Q12-3 22 9Q12 21 2 9z"/><circle cx="12" cy="9" r="2.5"/></svg>' : ''}</b><span class="ab">${pao ? '' : zarez(l.ab) + ' <i>AB</i>'}</span><small>` + (pao ? l.mrtav ? (p.rod === 'm' ? 'Poginuo' : 'Poginula') : `<span class="krv">Krvari: ${l.krvari}</span>` :
      `<span>${l.zdravlje}/${p.zdravlje}</span><span class="${l.metaka ? '' : 'prazno'}"><svg viewBox="0 0 8 12"><path d="M1 12V5Q1 1 4 0Q7 1 7 5V12Z"/></svg>${l.metaka}+${o.pricuva}</span>`) +
      `</small><span class="zd"><i style="width:${l.zdravlje / p.zdravlje * 100}%"></i></span>`;
  });
  const pregled = !!plan && !misem;
  const hici = pregled && plan.tip === 'napad' && plan.vrsta !== 'noz';
  $('akcije').classList.toggle('pregled', pregled);
  for (const id of ['aKreni', 'aNoz', 'aPuni', 'aStraza', 'aZavoj', 'aSvjetlo', 'aVrata', 'aSljedeci', 'aKraj']) { $(id).hidden = pregled; $(id).disabled = radi; }
  for (const id of ['aBrzi', 'aCiljani']) { $(id).hidden = pregled && !hici; $(id).disabled = radi; }
  $('aOdustani').hidden = $('aPotvrdi').hidden = !pregled;
  $('aPotvrdi').disabled = !plan || !plan.moze;
  const vrsta = plan && plan.tip === 'napad' ? plan.vrsta : mod;
  for (const [id, m] of Object.entries(GUMBI_MODA)) $(id).classList.toggle('on', vrsta === m);
  $('aSvjetlo').classList.toggle('pali', !!likovi[odabran].svjetiljka);
  $('aStraza').classList.toggle('pali', !!likovi[odabran].straza);
  $('aZavoj').children[1].textContent = `Zavoj ${covjek().zavoja}`;
  $('aNoz').children[1].textContent = izbliza(covjek());
  $('aKraj').classList.toggle('pul', !radi && S.ljudi.every(o => !ziv(o) || o.ab < BALANS.cijena.korak));
  const [t, lose] = opisPlana();
  $('info').textContent = t; $('info').classList.toggle('lose', lose);
}

/* ---------- prozor ---------- */
function prozor(naslov, html, gumbi) {
  $('naslov').textContent = naslov; $('tijelo').innerHTML = html;
  $('gumbi').replaceChildren(...gumbi.map(([t, f, glavni]) => {
    const g = document.createElement(typeof f === 'string' ? 'a' : 'button');
    g.textContent = t; g.className = 'gumb' + (glavni ? ' go' : '');
    if (typeof f === 'string') g.href = f; else g.onclick = () => { $('dlg').close(); f(); };
    return g;
  }));
  if (!$('dlg').open) $('dlg').showModal();
}
const UPUTE = `<p>Vodi četvero preživjelih kroz stanicu. Svatko ima ${BALANS.ab} akcijskih bodova (AB) po potezu: korak stoji ${zarez(BALANS.cijena.korak)}, dijagonala ${zarez(BALANS.cijena.dijagonala)}, vrata ${zarez(BALANS.cijena.vrata)}, brzi hitac ${BALANS.cijena.brzi}, ciljani ${BALANS.cijena.ciljani}, nož ${BALANS.cijena.noz}, punjenje ${BALANS.cijena.puni}, straža ${BALANS.cijena.brzi}, zavoj ${BALANS.cijena.zavoj}.</p>
<p>Zaklon štiti samo sa svoje strane: sanduk, barijera i bačva oduzimaju ${BALANS.gadjanje.zaklon.pola} % vjerojatnosti pogotka, zid i stup ${BALANS.gadjanje.zaklon.puni} %.</p>
<p>Svjetiljka se pali i gasi besplatno. S njom ekipa vidi dalje, ali i njezina nositelja se lakše vidi. Lampu možeš ugasiti hicem.</p>
<p>Na straži osoba puca jednom u tuđem potezu, čim joj netko zakorači u domet, ako izgledi nisu preslabi i nema suborca na putu.</p>
<p>Pucnjava privlači sve u iscrtanom krugu. Hod i udarci izbliza su tihi. Upitnik pokazuje otkud se čuje nešto što ne vidiš.</p>
<p>Tko padne, krvari i ima ${BALANS.krvarenje} poteza da mu netko stavi zavoj. Smrt je trajna.</p>
<p class="s"><b>Dodir:</b> dodirni polje ili neprijatelja za pregled, pa opet za potvrdu. Povuci za pomicanje karte, razmakni prste za povećanje.</p>
<p class="s"><b>Miš i tipke:</b> klik za odabir, kretanje i hitac, desni klik odustaje, kotačić povećava. WASD pomiče kartu, 1 do 7 biraju radnju, T svjetiljku, E vrata, Tab sljedećeg, Enter završava potez.</p>`;
function izbornik() {
  if (radi) return;
  prozor('Izbornik', UPUTE, [['Nastavi', () => {}, true], ['Ispočetka', potvrdiNovu], ['Sve igre', '../index.html']]);
}
function potvrdiNovu() { prozor('Ispočetka?', '<p>Ova igra će se izbrisati.</p>', [['Kreni ispočetka', nova, true], ['Odustani', () => {}]]); }

/* ---------- početak ---------- */
function postavi(s) {
  S = s; odabran = (S.ljudi.find(ziv) || S.ljudi[0]).id; mod = 'kreni'; poruka = ''; efekti = [];
  prikaz = { potez: S.potez, strana: 'igrac' };
  likovi = Object.fromEntries([...S.ljudi, ...S.neprijatelji].map(o => [o.id, { x: o.x, y: o.y, smjer: o.vrsta ? Math.PI : 0, hod: 0, trzaj: 0, bljesak: 0 }]));
  [...S.ljudi, ...S.neprijatelji].forEach(uskladi);
  poljaP = S.polja.slice(); slikaS = { ...S, polja: poljaP }; culoSe = [];
  znano = S.znano.slice(); prikaziSnimku(snimka(S));
  nacrtajKartu(S); noviDoseg(); gledaj(covjek().x, covjek().y, true);
}
function nova() { postavi(novoStanje('ciglana', (Math.random() * 2 ** 32) | 0)); spremi(); }

/* ---------- pokazivač ---------- */
/* Dodir po tijelu lika bira lika, i kad mu glava prelazi preko polja iza njega; prednji ima prednost */
function podPrstom(px, py) {
  const [x, y] = saZaslona(px, py).map(Math.round);
  if (mod === 'zavoj' && S.ljudi.some(o => o.x === x && o.y === y && !o.mrtav)) return [x, y];
  if (mod !== 'vrata' && !vidljivNa(x, y)) for (const o of [...S.ljudi.filter(ziv), ...uocljivi(S)].sort((a, b) => b.x + b.y - a.x - a.y)) {
    const [a, b] = naZaslon(o.x, o.y), s = izgled(o).sirina * kam.z;
    if (Math.abs(px - a) < s && py < b + 4 && py > b - visinaLika(o) * kam.z) return [o.x, o.y];
  }
  return [x, y];
}
const prsti = new Map();
let povlaci = false;
const razmak = () => { const [a, b] = [...prsti.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
function vrstaUnosa(e) { const m = e.pointerType === 'mouse'; if (m !== misem) { misem = m; plan = null; osvjezi(); } }
cv.addEventListener('pointerdown', e => {
  vrstaUnosa(e);
  if (e.pointerType === 'mouse' && e.button === 2) return odustani();
  if (prsti.size > 1) return;
  try { cv.setPointerCapture(e.pointerId); } catch { /* pokazivač je već otpušten */ }
  prsti.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  if (prsti.size === 1) povlaci = e.button === 1; else povlaci = true;
});
cv.addEventListener('pointermove', e => {
  const p = prsti.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse') { vrstaUnosa(e); lebdi(e); } return; }
  const prije = prsti.size === 2 ? razmak() : null, dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (!povlaci && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < (e.pointerType === 'mouse' ? 5 : 10)) return;
  povlaci = true; p.x = e.clientX; p.y = e.clientY;
  if (prije) { const sad = razmak(); pomakni(sad.x - prije.x, sad.y - prije.y); zumiraj(sad.d / prije.d, sad.x, sad.y); }
  else pomakni(dx, dy);
});
function pusti(e) {
  const p = prsti.get(e.pointerId);
  if (!p) return;
  prsti.delete(e.pointerId);
  if (e.type === 'pointerup' && !povlaci && e.button === 0) dodir(...podPrstom(p.x0, p.y0), e.pointerType !== 'mouse');
}
cv.addEventListener('pointerup', pusti);
cv.addEventListener('pointercancel', pusti);
function lebdi(e) {
  if (radi) return;
  const [x, y] = podPrstom(e.clientX, e.clientY), t = vidljivNa(x, y);
  if (plan && plan.x === x && plan.y === y) return;
  const novi = t && !t.vrsta && mod !== 'vrata' && mod !== 'zavoj' ? null : planZa(x, y), prazan = novi && novi.razlog === 'nema puta';
  if (!novi && !plan && !poruka) return;
  plan = prazan ? null : novi; poruka = ''; osvjezi();
}
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && plan && !radi) { plan = null; osvjezi(); } });
cv.addEventListener('wheel', e => { e.preventDefault(); zumiraj(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0016), e.clientX, e.clientY); }, { passive: false });
addEventListener('contextmenu', e => e.preventDefault());
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(t, e => e.preventDefault(), { passive: false });

/* ---------- tipkovnica ---------- */
const tipke = new Set();
const KAMERA = { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] };
addEventListener('keydown', e => {
  if ($('dlg').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (KAMERA[e.code]) { tipke.add(e.code); ciljKam = null; crtajOpet = true; return; }
  const f = { Tab: sljedeci, Enter: kraj, Escape: odustani, Digit1: () => postaviMod('kreni'), Digit2: () => postaviMod('brzi'), Digit3: () => postaviMod('ciljani'), Digit4: () => postaviMod('noz'), Digit5: napuni, Digit6: straza, Digit7: () => postaviMod('zavoj'), KeyT: svjetiljka, KeyE: () => postaviMod('vrata') }[e.code === 'NumpadEnter' ? 'Enter' : e.code];
  if (f) { e.preventDefault(); if (!e.repeat) f(); }
});
addEventListener('keyup', e => tipke.delete(e.code));
addEventListener('blur', () => tipke.clear());

/* ---------- petlja ---------- */
let zadnje = 0, zadnjeDisanje = 0;
function slika(t) {
  const dt = Math.min(50, t - zadnje); zadnje = t;      // nakon povratka na karticu igra nastavlja gdje je stala
  if (tipke.size) {
    let x = 0, y = 0;
    for (const k of tipke) { x += KAMERA[k][0]; y += KAMERA[k][1]; }
    const v = BRZINA_KAMERE * dt / 1000 / (Math.hypot(x, y) || 1);
    pomakni(-x * v, -y * v);
  }
  if (ciljKam) {
    const k = 1 - Math.exp(-dt / 90), dx = ciljKam.x - kam.x, dy = ciljKam.y - kam.y;
    kam.x += dx * k; kam.y += dy * k; crtajOpet = true;
    if (Math.hypot(dx, dy) < .6) ciljKam = null;
  }
  for (let i = anim.length - 1; i >= 0; i--) {
    const a = anim[i]; a.t += dt; a.f(Math.min(1, a.t / a.ms)); crtajOpet = true;
    if (a.t >= a.ms) { anim.splice(i, 1); a.gotovo(); }
  }
  if (!calm && t - zadnjeDisanje > 40) crtajOpet = true;            // disanje i vatra, 25 puta u sekundi
  if (crtajOpet) { crtajOpet = false; const odZadnje = t - zadnjeDisanje; zadnjeDisanje = t; crtaj(slikaS, { t: calm ? 0 : t / 1000, dt: calm ? 0 : odZadnje, snimka: vidno, znano, likovi, odabran, D: radi || mod !== 'kreni' || !ziv(covjek()) ? null : D, ab: covjek().ab, plan, oznake: oznake(), mete: mete(), sumovi: radi ? culoSe : S.sumovi, efekti }); }
  requestAnimationFrame(slika);
}
addEventListener('resize', () => { velicina(); ciljKam = null; stegni(kam); crtajOpet = true; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { tipke.clear(); prsti.clear(); spremi(); } });
addEventListener('pagehide', spremi);

document.title = NASLOV;
for (const p of PREZIVJELI) {
  const g = document.createElement('button');
  g.onclick = () => { if (!radi && mod === 'zavoj' && !osoba(S, p.id).mrtav) return dodir(osoba(S, p.id).x, osoba(S, p.id).y, !misem); if (radi || !ziv(osoba(S, p.id))) return; if (p.id !== odabran) odaberi(p.id); const o = covjek(); gledaj(o.x, o.y); };
  g.innerHTML = '<canvas></canvas><div></div>';
  portret(g.firstElementChild, p.id, 44);
  $('ekipa').append(g);
}
for (const [id, m] of Object.entries(GUMBI_MODA)) $(id).onclick = () => postaviMod(m);
$('aPuni').onclick = napuni;
$('aStraza').onclick = straza;
$('aSvjetlo').onclick = svjetiljka;
$('aSljedeci').onclick = sljedeci;
$('aKraj').onclick = kraj;
$('aOdustani').onclick = odustani;
$('aPotvrdi').onclick = potvrdi;
$('izbornik').onclick = izbornik;

velicina();
kam.z = Math.min(SW, SH) < 600 ? .95 : 1.25;
const spremljeno = (s => s && !poraz(s) ? s : null)(ucitaj());
if (spremljeno) postavi(spremljeno); else nova();
prozor(NASLOV, UPUTE, spremljeno ? [['Nastavi', () => {}, true], ['Ispočetka', potvrdiNovu], ['Sve igre', '../index.html']] : [['Kreni', () => {}, true], ['Sve igre', '../index.html']]);
requestAnimationFrame(slika);
