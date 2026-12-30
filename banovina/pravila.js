'use strict';
/* Pravila igre, bez crtanja i unosa. Stanje S je običan objekt koji se da spremiti kao JSON.
   Heksovi su ravni na vrhu, a neparni stupci spušteni su za pola polja. */

function novoStanje(karta = KARTA) {
  const S = { sirina: karta[0].length, visina: karta.length, potez: 1, tereni: [], jedinice: [] };
  karta.forEach((red, y) => [...red].forEach((znak, x) => {
    const [vrsta, strana] = JEDINICE_NA_KARTI[znak] || [];
    if (vrsta) S.jedinice.push({ id: S.jedinice.length + 1, vrsta, strana, x, y, hp: VRSTE[vrsta].hp, mp: VRSTE[vrsta].mp, napao: false });
    S.tereni.push(vrsta ? 'trava' : ZNAKOVI[znak]);
  }));
  return S;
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

/* cijena ulaska u polje; Infinity je neprohodno ili ga drži protivnik. Kroz svoje se smije proći, ali ne i stati. */
function cijenaUlaska(S, j, x, y) {
  const tko = jedinicaNa(S, x, y);
  return tko && tko.strana !== j.strana ? Infinity : VRSTE[j.vrsta].cijena[teren(S, x, y)] ?? Infinity;
}

/* Dijkstra od jedinice preko cijele karte: d je najmanja cijena do polja, od je prethodno polje */
function putovi(S, j) {
  const d = S.tereni.map(() => Infinity), od = S.tereni.map(() => -1), otvoreno = new Set([indeks(S, j.x, j.y)]);
  d[indeks(S, j.x, j.y)] = 0;
  while (otvoreno.size) {
    let i = -1;
    for (const k of otvoreno) if (i < 0 || d[k] < d[i]) i = k;
    otvoreno.delete(i);
    for (const p of susjedi(S, i % S.sirina, Math.floor(i / S.sirina))) {
      const k = indeks(S, p.x, p.y), c = d[i] + cijenaUlaska(S, j, p.x, p.y);
      if (c < d[k]) { d[k] = c; od[k] = i; otvoreno.add(k); }
    }
  }
  return { d, od };
}

/* polja na koja jedinica smije stati ovaj potez */
const doseg = (S, j, P = putovi(S, j)) => P.d.flatMap((d, i) => {
  const p = { x: i % S.sirina, y: Math.floor(i / S.sirina) };
  return d && d <= j.mp && !jedinicaNa(S, p.x, p.y) ? [p] : [];
});

/* najjeftiniji put bez polaznog polja; null ako puta nema. Smije biti i dulji od preostalih MP. */
function put(S, j, x, y, P = putovi(S, j)) {
  let i = indeks(S, x, y);
  const cijena = P.d[i], polja = [];
  if (!cijena || cijena === Infinity || jedinicaNa(S, x, y)) return null;
  for (; P.od[i] >= 0; i = P.od[i]) polja.unshift({ x: i % S.sirina, y: Math.floor(i / S.sirina) });
  return { cijena, polja };
}

/* pomakne jedinicu i vrati prijeđeni put; nedopušten potez vraća null i ništa ne mijenja */
function kreni(S, j, x, y) {
  const p = naKarti(S, x, y) ? put(S, j, x, y) : null;
  if (!p || p.cijena > j.mp) return null;
  j.x = x; j.y = y; j.mp -= p.cijena;
  return p;
}

const mozeDalje = (S, j) => doseg(S, j).length > 0;

/* ---------- borba ---------- */
const zaklon = (S, j) => TERENI[teren(S, j.x, j.y)].zaklon;
const prednost = (a, b) => JACI_OD[VRSTE[a.vrsta].klasa] === VRSTE[b.vrsta].klasa ? PREDNOST : 0;
const steta = (S, a, b) => Math.max(1, VRSTE[a.vrsta].napad + prednost(a, b) - VRSTE[b.vrsta].obrana - zaklon(S, b));
const dobacuje = (a, b) => udaljenost(a, b) <= VRSTE[a.vrsta].domet;
const mozeNapasti = (S, a, b) => a.hp > 0 && b.hp > 0 && a.strana !== b.strana && !a.napao && dobacuje(a, b);

/* ishod napada prije nego se dogodi. Isti račun koriste pregled, sam napad i neprijatelj. */
function izracun(S, a, b) {
  const s = steta(S, a, b), pada = s >= b.hp;
  return { steta: s, prednost: prednost(a, b), zaklon: zaklon(S, b), pada, daljina: udaljenost(a, b),
    kontra: !pada && dobacuje(b, a) ? Math.ceil(steta(S, b, a) / 2) : 0, slabost: prednost(b, a) };
}

/* napad i kontranapad; vrati događaj za prikaz ili null ako napad nije dopušten */
function napadni(S, a, b) {
  if (!mozeNapasti(S, a, b)) return null;
  const r = izracun(S, a, b);
  a.napao = true; a.mp = 0;                         // napad završava kretanje
  b.hp = Math.max(0, b.hp - r.steta);
  a.hp = Math.max(0, a.hp - r.kontra);
  S.jedinice = S.jedinice.filter(j => j.hp > 0);
  return { tip: 'napad', tko: a.id, meta: b.id, ...r, hpMete: b.hp, hp: a.hp };
}

/* 'pobjeda', 'poraz' ili '' dok borba traje */
const ishod = S => !S.jedinice.some(j => j.strana === 'oni') ? 'pobjeda' : !S.jedinice.some(j => j.strana === 'mi') ? 'poraz' : '';

/* ---------- neprijatelj i tijek poteza ---------- */
/* Ako ovaj potez može nekoga napasti, bira najbolji spoj polja i mete. Inače prilazi najbližoj meti. */
function potezNeprijatelja(S, j) {
  const P = putovi(S, j), dogadaji = [], mete = S.jedinice.filter(m => m.strana !== j.strana);
  const stani = p => { const od = { x: j.x, y: j.y }; dogadaji.push({ tip: 'hod', tko: j.id, polja: [od, ...kreni(S, j, p.x, p.y).polja] }); };
  let naj = null;
  for (const p of [{ x: j.x, y: j.y }, ...doseg(S, j, P)]) for (const m of mete) {
    const a = { ...j, ...p };
    if (!mozeNapasti(S, a, m)) continue;
    const r = izracun(S, a, m), uz = VRSTE[j.vrsta].domet > 1 ? mete.filter(q => udaljenost(p, q) < 2).length : 0;   // strijelac se drži podalje
    const v = Math.min(r.steta, m.hp) + (r.pada ? 8 : 0) - r.kontra * .7 + zaklon(S, a) * .8 - uz * 1.5 - P.d[indeks(S, p.x, p.y)] * .01;
    if (!naj || v > naj.v) naj = { v, p, m };
  }
  if (naj) {
    if (naj.p.x !== j.x || naj.p.y !== j.y) stani(naj.p);
    dogadaji.push(napadni(S, j, naj.m));
    return dogadaji;
  }
  /* mjesta s kojih bi mogao napasti; ona na kojima već stoji netko njegov dolaze zadnja */
  const mjesta = P.d.flatMap((d, i) => {
    const p = { x: i % S.sirina, y: Math.floor(i / S.sirina) };
    return d && d < Infinity && mete.some(m => dobacuje({ ...j, ...p }, m)) ? [{ i, v: d + (jedinicaNa(S, p.x, p.y) ? 1000 : 0) }] : [];
  }).sort((a, b) => a.v - b.v);
  if (!mjesta.length) return dogadaji;
  for (let i = mjesta[0].i; P.od[i] >= 0; i = P.od[i]) {           // unatrag po putu do prvog slobodnog polja za koje ima MP-a
    const p = { x: i % S.sirina, y: Math.floor(i / S.sirina) };
    if (P.d[i] <= j.mp && !jedinicaNa(S, p.x, p.y)) { stani(p); break; }
  }
  return dogadaji;
}

const obnovi = (S, strana) => { for (const j of S.jedinice) if (j.strana === strana) { j.mp = VRSTE[j.vrsta].mp; j.napao = false; } };

/* odigra potez neprijatelja, pa počinje naš sljedeći; vrati događaje za prikaz */
function krajPoteza(S) {
  const dogadaji = [];
  obnovi(S, 'oni');
  for (const j of S.jedinice.filter(q => q.strana === 'oni')) if (j.hp > 0 && !ishod(S)) dogadaji.push(...potezNeprijatelja(S, j));
  S.potez++; obnovi(S, 'mi');
  return dogadaji;
}
