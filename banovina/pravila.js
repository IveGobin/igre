'use strict';
/* Pravila igre, bez crtanja i unosa. Stanje S je običan objekt koji se da spremiti kao JSON.
   Heksovi su ravni na vrhu, a neparni stupci spušteni su za pola polja. */

function novoStanje(karta = KARTA) {
  const S = { sirina: karta[0].length, visina: karta.length, potez: 1, tereni: [], jedinice: [],
    trag: {},                                      // gdje je koja strana zadnji put vidjela protivnika
    zlato: { mi: POCETNO_ZLATO, oni: POCETNO_ZLATO }, vlasnik: {}, rodjeno: 0 };   // vlasnik: polje -> strana
  karta.forEach((red, y) => [...red].forEach((znak, x) => {
    const [vrsta, strana, tlo = 'trava'] = JEDINICE_NA_KARTI[znak] || [];
    if (vrsta) dodaj(S, vrsta, strana, x, y);
    S.tereni.push(vrsta ? tlo : ZNAKOVI[znak]);
  }));
  return S;
}

function dodaj(S, vrsta, strana, x, y) {
  const j = { id: ++S.rodjeno, vrsta, strana, x, y, hp: VRSTE[vrsta].hp, mp: VRSTE[vrsta].mp, napao: false };
  S.jedinice.push(j); return j;
}

const naKarti = (S, x, y) => x >= 0 && y >= 0 && x < S.sirina && y < S.visina;
const indeks = (S, x, y) => y * S.sirina + x;
const teren = (S, x, y) => S.tereni[indeks(S, x, y)];
const jedinicaNa = (S, x, y) => S.jedinice.find(j => j.x === x && j.y === y);

function susjedi(S, x, y) {
  const n = x & 1;
  return [[0, -1], [1, n - 1], [1, n], [0, 1], [-1, n], [-1, n - 1]]
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter(p => naKarti(S, p.x, p.y));
}

/* broj polja između dva mjesta, bez obzira na teren */
function udaljenost(a, b) {
  const r = p => p.y - (p.x - (p.x & 1)) / 2, dx = a.x - b.x, dr = r(a) - r(b);
  return Math.max(Math.abs(dx), Math.abs(dr), Math.abs(dx + dr));
}

/* ---------- vid ---------- */
/* Polja na crti između dva mjesta, bez krajeva. Crta koja ide točno po rubu dvaju polja gurne se malo na jednu stranu. */
function crtaPolja(a, b, guraj) {
  const n = udaljenost(a, b), os = p => [p.x, p.y - (p.x - (p.x & 1)) / 2], [q0, r0] = os(a), [q1, r1] = os(b), polja = [];
  for (let i = 1; i < n; i++) {
    const q = q0 + (q1 - q0) * i / n + guraj, r = r0 + (r1 - r0) * i / n + guraj * .5, s = -q - r;
    let x = Math.round(q), z = Math.round(r); const y = Math.round(s), dx = Math.abs(x - q), dz = Math.abs(z - r), dy = Math.abs(y - s);
    if (dx > dz && dx > dy) x = -z - y; else if (dz > dy) z = -x - y;
    polja.push({ x, y: z + (x - (x & 1)) / 2 });
  }
  return polja;
}
/* Čista linija vida: između nema ničega višeg od oka. Zadnje polje se vidi i kad samo zaklanja. */
function cistaLinija(S, a, b) {
  const oko = TERENI[teren(S, a.x, a.y)].oko || 0;
  return [1e-3, -1e-3].some(g => crtaPolja(a, b, g).every(p => !naKarti(S, p.x, p.y) || (TERENI[teren(S, p.x, p.y)].zaklanja || 0) <= oko));
}
const vidJedinice = (S, j) => VRSTE[j.vrsta].vid + (TERENI[teren(S, j.x, j.y)].vid || 0);

/* što se vidi s nekog polja ne ovisi o jedinicama, pa se pamti dok je karta ista */
const zapamcenVid = new WeakMap();
function vidiSe(S, j) {
  if (!zapamcenVid.has(S.tereni)) zapamcenVid.set(S.tereni, new Map());
  const m = zapamcenVid.get(S.tereni), r = vidJedinice(S, j), kljuc = indeks(S, j.x, j.y) * 100 + r;
  if (!m.has(kljuc)) m.set(kljuc, S.tereni.flatMap((_, i) => {
    const p = { x: i % S.sirina, y: Math.floor(i / S.sirina) };
    return udaljenost(j, p) <= r && cistaLinija(S, j, p) ? [i] : [];
  }));
  return m.get(kljuc);
}
/* polja koja strana vidi */
function vidljivo(S, strana) {
  const V = S.tereni.map(() => false);
  for (const j of S.jedinice) if (j.strana === strana) for (const i of vidiSe(S, j)) V[i] = true;
  return V;
}
function vidiJedinicu(S, strana, b, V = vidljivo(S, strana)) {
  if (b.strana === strana) return true;
  if (!V[indeks(S, b.x, b.y)]) return false;
  return !VRSTE[b.vrsta].vreba || S.jedinice.some(a => a.strana === strana && udaljenost(a, b) < 2);
}
/* snimka za prikaz: polja koja vidimo i id-ovi jedinica koje vidimo */
function slikaVida(S) {
  const v = vidljivo(S, 'mi');
  return { v, znani: S.jedinice.filter(j => vidiJedinicu(S, 'mi', j, v)).map(j => j.id) };
}

/* ---------- kretanje ---------- */
/* Dijkstra od jedinice preko cijele karte: d je najmanja cijena do polja, od je prethodno polje */
function putovi(S, j) {
  const V = vidljivo(S, j.strana), zauzeto = new Map();             // zna se samo za jedinice koje njegova strana vidi
  for (const q of S.jedinice) if (q !== j && q.id !== j.id && vidiJedinicu(S, j.strana, q, V)) zauzeto.set(indeks(S, q.x, q.y), q.strana);
  /* neprohodno je i polje koje drži protivnik; kroz svoje se smije proći, ali ne i stati */
  const ulaz = i => zauzeto.has(i) && zauzeto.get(i) !== j.strana ? Infinity : VRSTE[j.vrsta].cijena[S.tereni[i]] ?? Infinity;
  const d = S.tereni.map(() => Infinity), od = S.tereni.map(() => -1), otvoreno = new Set([indeks(S, j.x, j.y)]);
  d[indeks(S, j.x, j.y)] = 0;
  while (otvoreno.size) {
    let i = -1;
    for (const k of otvoreno) if (i < 0 || d[k] < d[i]) i = k;
    otvoreno.delete(i);
    for (const p of susjedi(S, i % S.sirina, Math.floor(i / S.sirina))) {
      const k = indeks(S, p.x, p.y), c = d[i] + ulaz(k);
      if (c < d[k]) { d[k] = c; od[k] = i; otvoreno.add(k); }
    }
  }
  return { d, od, zauzeto };
}

/* polja na koja jedinica smije stati ovaj potez */
const doseg = (S, j, P = putovi(S, j)) => P.d.flatMap((d, i) => {
  const p = { x: i % S.sirina, y: Math.floor(i / S.sirina) };
  return d && d <= j.mp && !P.zauzeto.has(i) ? [p] : [];
});

/* najjeftiniji put bez polaznog polja; null ako puta nema. Smije biti i dulji od preostalih MP. */
function put(S, j, x, y, P = putovi(S, j)) {
  let i = indeks(S, x, y);
  const cijena = P.d[i], polja = [];
  if (!cijena || cijena === Infinity || P.zauzeto.has(i)) return null;
  for (; P.od[i] >= 0; i = P.od[i]) polja.unshift({ x: i % S.sirina, y: Math.floor(i / S.sirina) });
  return { cijena, polja };
}

/* Pomakne jedinicu polje po polje i vrati događaj; nedopušten potez vraća null i ništa ne mijenja.
   Ako na putu stoji netko koga strana nije vidjela, jedinica stane ispred njega: zasjeda. */
function kreni(S, j, x, y) {
  const p = naKarti(S, x, y) ? put(S, j, x, y) : null;
  if (!p || p.cijena > j.mp) return null;
  const e = { tip: 'hod', tko: j.id, polja: [{ x: j.x, y: j.y }], snimke: [slikaVida(S)], cijena: 0, zasjeda: 0 };
  for (const q of p.polja) {
    const tko = jedinicaNa(S, q.x, q.y);
    if (tko && tko.strana !== j.strana) { e.zasjeda = tko.id; break; }
    const c = VRSTE[j.vrsta].cijena[teren(S, q.x, q.y)];
    j.x = q.x; j.y = q.y; j.mp -= c; e.cijena += c; e.polja.push(q); e.snimke.push(slikaVida(S));
  }
  if (osvojivo(S, j, j.x, j.y)) { const i = indeks(S, j.x, j.y); S.vlasnik[i] = j.strana; e.osvojeno = i; }
  return e;
}

/* ---------- posjedi i zlato ---------- */
const osvojivo = (S, j, x, y) => j.strana !== 'neman' && !!TERENI[teren(S, x, y)].prihod && S.vlasnik[indeks(S, x, y)] !== j.strana;
const prihod = (S, strana) => Object.keys(S.vlasnik).reduce((z, i) => z + (S.vlasnik[i] === strana ? TERENI[S.tereni[i]].prihod : 0), 0);
const gradovi = (S, strana) => S.tereni.flatMap((t, i) => t === 'grad' && S.vlasnik[i] === strana ? [{ x: i % S.sirina, y: Math.floor(i / S.sirina) }] : []);
/* slobodan grad u kojem strana može novačiti */
const slobodanGrad = (S, strana) => gradovi(S, strana).find(p => !jedinicaNa(S, p.x, p.y));
const mozeNovaciti = (S, strana, vrsta) => NOVACI[strana].includes(vrsta) && S.zlato[strana] >= VRSTE[vrsta].zlato && !!slobodanGrad(S, strana);

/* novak stane u grad i čeka sljedeći potez; vrati događaj ili null */
function unovaci(S, strana, vrsta) {
  if (!mozeNovaciti(S, strana, vrsta)) return null;
  const g = slobodanGrad(S, strana), j = dodaj(S, vrsta, strana, g.x, g.y);
  j.mp = 0; j.napao = true; S.zlato[strana] -= VRSTE[vrsta].zlato;
  return { tip: 'novak', tko: j.id, snimka: slikaVida(S) };
}
/* računalo uzima strijelca dok ih je manje od pola vojske, inače najskuplju jedinicu za koju ima; na nju zna i pričekati */
function novaciRacunalo(S, strana) {
  const nasi = S.jedinice.filter(j => j.strana === strana), strijelaca = nasi.filter(j => VRSTE[j.vrsta].klasa === 'strijelci').length;
  const zeli = NOVACI[strana].find(v => (VRSTE[v].klasa === 'strijelci') === (strijelaca * 2 < nasi.length));
  const e = unovaci(S, strana, zeli);
  return e ? [e] : [];
}

const mozeDalje = (S, j) => doseg(S, j).length > 0;

/* ---------- borba ---------- */
const zaklon = (S, j) => TERENI[teren(S, j.x, j.y)].zaklon;
const prednost = (a, b) => JACI_OD[VRSTE[a.vrsta].klasa] === VRSTE[b.vrsta].klasa ? PREDNOST : 0;
const steta = (S, a, b) => Math.max(1, VRSTE[a.vrsta].napad + prednost(a, b) - VRSTE[b.vrsta].obrana - zaklon(S, b));
/* gađanje preko polja traži čistu liniju */
function dobacuje(S, a, b) { const d = udaljenost(a, b); return d <= VRSTE[a.vrsta].domet && (d < 2 || cistaLinija(S, a, b)); }
const mozeNapasti = (S, a, b) => a.hp > 0 && b.hp > 0 && a.strana !== b.strana && !a.napao && dobacuje(S, a, b) && vidiJedinicu(S, a.strana, b);

/* ishod napada prije nego se dogodi. Isti račun koriste pregled, sam napad i neprijatelj. */
function izracun(S, a, b) {
  const s = steta(S, a, b), pada = s >= b.hp;
  return { steta: s, prednost: prednost(a, b), zaklon: zaklon(S, b), pada, daljina: udaljenost(a, b),
    kontra: !pada && dobacuje(S, b, a) ? Math.ceil(steta(S, b, a) / 2) : 0, slabost: prednost(b, a) };
}

/* napad i kontranapad; vrati događaj za prikaz ili null ako napad nije dopušten */
function napadni(S, a, b) {
  if (!mozeNapasti(S, a, b)) return null;
  const r = izracun(S, a, b), { znani } = slikaVida(S), vidi = znani.includes(a.id) || znani.includes(b.id);
  a.napao = true; a.mp = 0;                         // napad završava kretanje
  b.hp = Math.max(0, b.hp - r.steta);
  a.hp = Math.max(0, a.hp - r.kontra);
  S.jedinice = S.jedinice.filter(j => j.hp > 0);
  return { tip: 'napad', tko: a.id, meta: b.id, ...r, hpMete: b.hp, hp: a.hp, vidi, snimka: slikaVida(S) };
}

/* 'pobjeda', 'poraz' ili '' dok borba traje */
const ishod = S => !S.jedinice.some(j => j.strana === 'oni') ? 'pobjeda' : !S.jedinice.some(j => j.strana === 'mi') ? 'poraz' : '';

/* ---------- neprijatelj i tijek poteza ---------- */
const mjesto = (S, i) => ({ x: i % S.sirina, y: Math.floor(i / S.sirina) });
/* najbolji napad s nekog od ponuđenih polja na nekoga koga vidi, ili null */
function najboljiNapad(S, j, polja, d = null) {
  const V = vidljivo(S, j.strana), mete = S.jedinice.filter(m => m.strana !== j.strana && vidiJedinicu(S, j.strana, m, V));
  let naj = null;
  if (!j.napao) for (const p of polja) for (const m of mete) {
    const a = { ...j, ...p };
    if (!dobacuje(S, a, m)) continue;
    const r = izracun(S, a, m), uz = VRSTE[j.vrsta].domet > 1 ? mete.filter(q => udaljenost(p, q) < 2).length : 0;   // strijelac se drži podalje
    const v = Math.min(r.steta, m.hp) + (r.pada ? 8 : 0) - r.kontra * .7 + zaklon(S, a) * .8 - uz * 1.5 - (m.strana === 'neman' ? 4 : 0) + (osvojivo(S, j, p.x, p.y) ? 3 : 0) - (d ? d[indeks(S, p.x, p.y)] * .01 : 0);
    if (!naj || v > naj.v) naj = { v, p, m };
  }
  return naj;
}
/* Napada ako ovaj potez može. Inače ide po posjed do kojeg stiže za najviše dva poteza, pa prema najbližem protivniku
   kojeg vidi, pa mjestu gdje ga je zadnji put vidio, pa daljem posjedu, pa vidikovcu. Neman prilazi samo onome koga vidi. */
function potezNeprijatelja(S, j) {
  const P = putovi(S, j), dogadaji = [], ovdje = { x: j.x, y: j.y }, V = vidljivo(S, j.strana);
  const stani = p => { if (p.x !== j.x || p.y !== j.y) { const e = kreni(S, j, p.x, p.y); if (e.polja.length > 1) dogadaji.push(e); } };
  const mete = S.jedinice.filter(m => m.strana !== j.strana && (m.strana !== 'neman') && vidiJedinicu(S, j.strana, m, V));
  const naj = najboljiNapad(S, j, [ovdje, ...doseg(S, j, P)], P.d);
  if (j.strana !== 'neman') {
    const t = S.trag[j.strana];
    if (mete.length) { const m = mete.reduce((a, b) => udaljenost(j, b) < udaljenost(j, a) ? b : a); S.trag[j.strana] = { x: m.x, y: m.y }; }
    else if (t && V[indeks(S, t.x, t.y)]) S.trag[j.strana] = null;                       // tamo više nema nikoga
  }
  if (naj) stani(naj.p);
  else {
    /* odredišta: mjesta s kojih bi mogao napasti; ona na kojima stoji netko njegov dolaze zadnja */
    const posjedi = P.d.flatMap((d, i) => { const p = mjesto(S, i); return d && d < Infinity && !P.zauzeto.has(i) && osvojivo(S, j, p.x, p.y) ? [{ i, v: d }] : []; }).sort((a, b) => a.v - b.v);
    let kamo = posjedi.filter(q => q.v <= VRSTE[j.vrsta].mp * 2).slice(0, 1);
    if (!kamo.length) kamo = P.d.flatMap((d, i) => d && d < Infinity && mete.some(m => dobacuje(S, { ...j, ...mjesto(S, i) }, m)) ? [{ i, v: d + (P.zauzeto.has(i) ? 1000 : 0) }] : []).sort((a, b) => a.v - b.v);
    if (!kamo.length && !mete.length && j.strana !== 'neman') {
      const t = S.trag[j.strana], i = t ? indeks(S, t.x, t.y) : posjedi.length ? posjedi[0].i : S.tereni.indexOf('vidikovac');
      if (i >= 0 && P.d[i] && P.d[i] < Infinity) kamo = [{ i }];
    }
    if (kamo.length) for (let i = kamo[0].i; P.od[i] >= 0; i = P.od[i])                    // unatrag po putu do slobodnog polja za koje ima MP-a
      if (P.d[i] <= j.mp && !P.zauzeto.has(i)) { stani(mjesto(S, i)); break; }
  }
  const sad = najboljiNapad(S, j, [{ x: j.x, y: j.y }]);               // i nakon zasjede ili ako je putem nekoga ugledao
  if (sad) dogadaji.push(napadni(S, j, sad.m));
  return dogadaji;
}

const obnovi = (S, strana) => { for (const j of S.jedinice) if (j.strana === strana) { j.mp = VRSTE[j.vrsta].mp; j.napao = false; } };

/* odigra potez neprijatelja i nemani, pa počinje naš sljedeći; vrati događaje za prikaz */
function krajPoteza(S) {
  const dogadaji = [];
  S.zlato.oni += prihod(S, 'oni');
  for (const strana of ['oni', 'neman']) {
    obnovi(S, strana);
    for (const j of S.jedinice.filter(q => q.strana === strana)) if (j.hp > 0 && !ishod(S)) dogadaji.push(...potezNeprijatelja(S, j));
  }
  if (!ishod(S)) dogadaji.push(...novaciRacunalo(S, 'oni'));
  S.potez++; obnovi(S, 'mi'); S.zlato.mi += prihod(S, 'mi');
  return dogadaji;
}
