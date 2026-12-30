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

/* cijena ulaska u polje; Infinity je neprohodno ili zauzeto */
const cijenaUlaska = (S, j, x, y) => jedinicaNa(S, x, y) ? Infinity : VRSTE[j.vrsta].cijena[teren(S, x, y)] ?? Infinity;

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

/* najjeftiniji put bez polaznog polja; null ako puta nema. Smije biti i dulji od preostalih MP. */
function put(S, j, x, y, P = putovi(S, j)) {
  let i = indeks(S, x, y);
  const cijena = P.d[i], polja = [];
  if (!cijena || cijena === Infinity) return null;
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

const mozeDalje = (S, j) => susjedi(S, j.x, j.y).some(p => cijenaUlaska(S, j, p.x, p.y) <= j.mp);

/* ---------- borba ---------- */
const zaklon = (S, j) => TERENI[teren(S, j.x, j.y)].zaklon;
const steta = (S, a, b) => Math.max(1, VRSTE[a.vrsta].napad - VRSTE[b.vrsta].obrana - zaklon(S, b));
const susjedne = (S, a, b) => susjedi(S, a.x, a.y).some(p => p.x === b.x && p.y === b.y);
const mozeNapasti = (S, a, b) => a.hp > 0 && b.hp > 0 && a.strana !== b.strana && !a.napao && susjedne(S, a, b);

/* napad i kontranapad; vrati događaj za prikaz ili null ako napad nije dopušten */
function napadni(S, a, b) {
  if (!mozeNapasti(S, a, b)) return null;
  const s = steta(S, a, b), k = Math.ceil(steta(S, b, a) / 2);
  a.napao = true; a.mp = 0;                         // napad završava kretanje
  b.hp = Math.max(0, b.hp - s);
  if (b.hp) a.hp = Math.max(0, a.hp - k);
  S.jedinice = S.jedinice.filter(j => j.hp > 0);
  return { tip: 'napad', tko: a.id, meta: b.id, steta: s, hpMete: b.hp, zaklon: zaklon(S, b), kontra: b.hp ? k : 0, hp: a.hp };
}

/* 'pobjeda', 'poraz' ili '' dok borba traje */
const ishod = S => !S.jedinice.some(j => j.strana === 'oni') ? 'pobjeda' : !S.jedinice.some(j => j.strana === 'mi') ? 'poraz' : '';

/* ---------- neprijatelj i tijek poteza ---------- */
/* Ako ovaj potez može do mete, staje na susjedno polje s najboljim zaklonom i napada. Inače joj prilazi. */
function potezNeprijatelja(S, j) {
  const P = putovi(S, j), dogadaji = [], mjesta = [];
  for (const meta of S.jedinice) if (meta.strana !== j.strana)
    for (const p of susjedi(S, meta.x, meta.y)) { const d = P.d[indeks(S, p.x, p.y)]; if (d < Infinity) mjesta.push({ ...p, d, meta, z: TERENI[teren(S, p.x, p.y)].zaklon }); }
  if (!mjesta.length) return dogadaji;
  const blizu = mjesta.filter(m => m.d <= j.mp).sort((a, b) => b.z - a.z || a.d - b.d)[0];
  const cilj = blizu || mjesta.sort((a, b) => a.d - b.d || b.z - a.z)[0];
  const dokle = cilj.d ? put(S, j, cilj.x, cilj.y, P).polja.filter(p => P.d[indeks(S, p.x, p.y)] <= j.mp).at(-1) : null;
  if (dokle) { const od = { x: j.x, y: j.y }; dogadaji.push({ tip: 'hod', tko: j.id, polja: [od, ...kreni(S, j, dokle.x, dokle.y).polja] }); }
  if (blizu) dogadaji.push(napadni(S, j, blizu.meta));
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
