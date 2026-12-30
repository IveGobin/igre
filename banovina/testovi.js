'use strict';
/* Testovi pravila. Otvori testovi.html u pregledniku; ishod je i u konzoli. */
const TESTOVI = [];
const test = (ime, f) => TESTOVI.push([ime, f]);
function jednako(a, b, sto = '') {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(`${sto} očekivano ${y}, dobiveno ${x}`);
}
const istina = (a, sto) => { if (!a) throw new Error(sto); };
const proba = (...karta) => { const S = novoStanje(karta); return [S, S.jedinice[0]]; };
const cijenaDo = (S, j, x, y) => putovi(S, j).d[indeks(S, x, y)];

test('polje u sredini ima 6 susjeda, kut manje', () => {
  const [S] = proba('...', '.K.', '...');
  jednako(susjedi(S, 1, 1).length, 6);
  jednako(susjedi(S, 0, 0).length, 2);
  jednako(susjedi(S, 2, 2).length, 3);
});
test('susjedstvo je uzajamno na cijeloj karti', () => {
  const S = novoStanje();
  S.tereni.forEach((_, i) => {
    const x = i % S.sirina, y = Math.floor(i / S.sirina);
    for (const p of susjedi(S, x, y)) istina(susjedi(S, p.x, p.y).some(q => q.x === x && q.y === y), `${x},${y} i ${p.x},${p.y}`);
  });
});
test('konjanik plaća travu 1, brdo 2, šumu 3', () => {
  for (const [znak, c] of [['.', 1], ['b', 2], ['s', 3]]) { const [S, j] = proba('K', znak); jednako(cijenaDo(S, j, 0, 1), c, znak); }
});
test('voda je neprohodna i put je zaobilazi', () => {
  const [A, a] = proba('K', 'v', '.');
  jednako(put(A, a, 0, 2), null);
  const [S, j] = proba('K.', 'v.', '..'), p = put(S, j, 0, 2);
  jednako(p.cijena, 3);
  istina(p.polja.every(q => teren(S, q.x, q.y) !== 'voda'), 'put ide kroz vodu');
});
test('bira jeftiniji, a ne kraći put', () => {
  const [S, j] = proba('K..', 's..', '...'), p = put(S, j, 0, 2);
  jednako([p.cijena, p.polja.length], [3, 3]);
});
test('polja puta su susjedna i zbroj cijena odgovara', () => {
  const S = novoStanje(), j = S.jedinice[0], P = putovi(S, j);
  S.tereni.forEach((_, i) => {
    const p = put(S, j, i % S.sirina, Math.floor(i / S.sirina), P);
    if (!p) return;
    let prije = j, c = 0;
    for (const q of p.polja) { istina(susjedi(S, prije.x, prije.y).some(r => r.x === q.x && r.y === q.y), 'prekinut put do ' + i); c += cijenaUlaska(S, j, q.x, q.y); prije = q; }
    jednako(c, p.cijena);
  });
});
test('kretanje troši MP i može se nastaviti u istom potezu', () => {
  const [S, j] = proba('K', '.', 'b', '.');
  istina(kreni(S, j, 0, 1), 'prvi korak'); jednako(j.mp, 4);
  istina(kreni(S, j, 0, 2), 'drugi korak'); jednako([j.mp, j.x, j.y], [2, 0, 2]);
});
test('nedopušten potez ništa ne mijenja', () => {
  const [S, j] = proba('K', 's', 's', 'v'), prije = JSON.stringify(S);
  for (const [x, y] of [[0, 0], [0, 2], [0, 3], [5, 5], [-1, 0]]) jednako(kreni(S, j, x, y), null, `${x},${y}`);
  jednako(JSON.stringify(S), prije);
});
test('točno dovoljno MP-a je dovoljno, jedan manje nije', () => {
  const [S, j] = proba('K', 's');
  j.mp = 2; istina(!mozeDalje(S, j), 'ne bi smio dalje'); jednako(kreni(S, j, 0, 1), null);
  j.mp = 3; istina(mozeDalje(S, j), 'smije dalje'); istina(kreni(S, j, 0, 1), 'smije u šumu'); jednako(j.mp, 0);
});
test('druga jedinica zatvara polje', () => {
  const [S, j] = proba('K', 'K', '.');
  jednako(put(S, j, 0, 1), null); jednako(put(S, j, 0, 2), null);
});
test('kraj poteza vraća puni MP, bez prijenosa', () => {
  const [S, j] = proba('K', '.');
  kreni(S, j, 0, 1); krajPoteza(S); jednako([S.potez, j.mp], [2, 5]);
  krajPoteza(S); jednako([S.potez, j.mp], [3, 5]);
});
test('karta je 10x10, ima sve terene i sve kopno je dostupno', () => {
  const S = novoStanje(), j = S.jedinice[0], { d } = putovi(S, j);
  jednako([S.sirina, S.visina, S.jedinice.length], [10, 10, 1]);
  istina(KARTA.every(r => r.length === 10), 'redak krive širine');
  for (const t in TERENI) istina(S.tereni.includes(t), 'nema terena ' + t);
  S.tereni.forEach((t, i) => jednako(d[i] < Infinity, t !== 'voda', `polje ${i % 10},${Math.floor(i / 10)}:`));
});

let palo = 0;
for (const [ime, f] of TESTOVI) {
  const p = document.createElement('div');
  try { f(); p.className = 'ok'; p.textContent = '✓ ' + ime; }
  catch (e) {
    palo++; p.className = 'pad'; p.textContent = '✗ ' + ime; console.error(ime, e);
    const t = document.createElement('pre'); t.textContent = e.message; p.append(t);
  }
  document.getElementById('popis').append(p);
}
const zbroj = document.getElementById('zbroj');
zbroj.textContent = palo ? `Palo: ${palo} od ${TESTOVI.length}` : `Svih ${TESTOVI.length} testova prolazi`;
zbroj.className = palo ? 'pad' : 'ok';
console.log(zbroj.textContent);
