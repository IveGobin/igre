'use strict';
/* Pravila igre, bez crtanja i unosa. Stanje S je običan objekt koji se da spremiti kao JSON.
   Heksovi su ravni na vrhu, a neparni stupci spušteni su za pola polja. */

function novoStanje(karta = KARTA) {
  const S = { sirina: karta[0].length, visina: karta.length, potez: 1, tereni: [], jedinice: [] };
  karta.forEach((red, y) => [...red].forEach((znak, x) => {
    const vrsta = JEDINICE_NA_KARTI[znak];
    if (vrsta) S.jedinice.push({ id: S.jedinice.length + 1, vrsta, x, y, mp: VRSTE[vrsta].mp });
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

function krajPoteza(S) {
  S.potez++;
  for (const j of S.jedinice) j.mp = VRSTE[j.vrsta].mp;
}
