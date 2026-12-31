'use strict';
/* Testovi pravila. Otvori testovi.html u pregledniku; ishod je i u konzoli. */
const TESTOVI = [];
const test = (ime, f) => TESTOVI.push([ime, f]);
function jednako(a, b, sto = '') { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${sto} očekivano ${y}, dobiveno ${x}`); }
const istina = (a, sto) => { if (!a) throw new Error(sto); };
const blizu = (a, b, e, sto = '') => istina(Math.abs(a - b) <= e, `${sto} očekivano oko ${b}, dobiveno ${a}`);
/* mirna partija: sve cijene 100, VIX 17, bez događaja, izvješća i života */
let red = 0;
function proba(dodatno = {}) {
  const sjeme = `proba${red++}`, M = trziste(sjeme);
  for (const p of PAPIRI) { M.c[p.id].fill(p.lot < 1 ? 100 / p.lot : 100); M.izv[p.id] = -1; } M.plan.length = 0; M.glasine = {}; M.vix.fill(17); M.spx.fill(SPX0);
  return Object.assign(novaIgra({ sjeme, lik: 'nitko' }), dodatno);
}
LIKOVI.push({ id: 'nitko', zauzet: [], trosak: [], prihod: [] });
const cijenaOd = (S, id, t, c) => trziste(S.sjeme).c[id].fill(c, mjesto(t));
const odbijeno = (S, a, sto) => istina(radi(S, a) === S, sto || JSON.stringify(a));
const niz = (S, ...l) => l.reduce((x, a) => { const y = radi(x, a); istina(y !== x, `odbijeno ${JSON.stringify(a)}`); return y; }, S);

test('kupnja i prodaja: gotovina, prosjek, ostvarena dobit', () => {
  let S = proba(); S = niz(S, { t: 'kupi', id: 'AAPL', n: 100 }); jednako([S.gotovina, prosjek(S, 'AAPL')], [39999, 100.01]);
  cijenaOd(S, 'AAPL', 1, 120); S = niz(S, { t: 'prodaj', id: 'AAPL', n: 100 }); jednako([S.gotovina, S.ostvareno.AAPL, S.papiri], [51998, 1998, {}]);
  odbijeno(S, { t: 'prodaj', id: 'AAPL', n: 1 });
});
test('nedopuštene količine i nepoznat papir', () => { for (const n of [0, -3, 1.5, NaN, Infinity, '2']) odbijeno(proba(), { t: 'kupi', id: 'AAPL', n }); odbijeno(proba(), { t: 'kupi', id: 'XXX', n: 1 }); });
test('početna marža: dionice najviše dvostruko, kripto samo za svoj novac', () => {
  const S = proba(); blizu(najviseKupi(S, 'AAPL'), 1000, 1, 'dionice'); blizu(najviseKupi(S, 'BTC'), 498, 2, 'kripto'); blizu(bezPosudbe(S, 'AAPL'), 499, 1);
  const B = niz(S, { t: 'kupi', id: 'AAPL', n: 900 }), x = racun(B); blizu(x.zajam, 40001, 1); blizu(x.odrz, 27000, 1); blizu(x.visak, 22999, 1);
});
test('Black-Scholes: paritet i poznata vrijednost', () => {
  blizu(N(1), .8413, .0002); const S = proba(), p = vrednuj(S, 'AAPL', 'put', 100, 53).v, c = vrednuj(S, 'AAPL', 'call', 100, 53).v; blizu(c - p, 100 - 100 * Math.exp(-.04), .01, 'paritet');
  for (const v of ['put', 'call']) { const l = ponuda(S, 'AAPL', v, 4); istina(l.length >= 4, 'premalo strikeova'); l.slice(1).forEach((o, i) => istina(o.prem < l[i].prem && o.izgled < l[i].izgled, 'dalje je jeftinije')); }
});
test('short put bezvrijedan: premija ostaje', () => {
  let S = niz(proba(), { t: 'prodajOpciju', id: 'AAPL', vrsta: 'put', k: 100, tj: 1, n: 2 }); const pr = S.opcije[0].prem; blizu(S.gotovina, 50000 + pr * 200 - 2, .01);
  S = niz(S, { t: 'sljedeci' }); jednako([S.opcije.length, S.papiri], [0, {}]); blizu(S.ostvareno.AAPL, pr * 200 - 2, .01);
});
test('short put dodjela: kupuje po strikeu, i uz zajam', () => {
  let S = niz(proba(), { t: 'prodajOpciju', id: 'AAPL', vrsta: 'put', k: 100, tj: 1, n: 6 }); cijenaOd(S, 'AAPL', 2, 95); S = niz(S, { t: 'sljedeci' });
  jednako([imam(S, 'AAPL'), prosjek(S, 'AAPL'), S.brojke.dodjela], [600, 100, 1]); istina(S.gotovina < 0 && racun(S).zajam > 9000, 'zajam');
});
test('covered call: traži 100 slobodnih dionica, zaključava ih i prodaje po strikeu', () => {
  let S = proba(); odbijeno(S, { t: 'prodajOpciju', id: 'AAPL', vrsta: 'call', k: 100, tj: 1, n: 1 });
  S = niz(S, { t: 'kupi', id: 'AAPL', n: 150 }); odbijeno(S, { t: 'prodajOpciju', id: 'AAPL', vrsta: 'call', k: 100, tj: 1, n: 2 });
  const prije = racun(S).odrz; S = niz(S, { t: 'prodajOpciju', id: 'AAPL', vrsta: 'call', k: 100, tj: 1, n: 1 }); jednako(racun(S).odrz, prije, 'bez dodatne marže');
  odbijeno(S, { t: 'prodaj', id: 'AAPL', n: 51 }); cijenaOd(S, 'AAPL', 2, 130); S = niz(S, { t: 'sljedeci' }); jednako([imam(S, 'AAPL'), S.opcije.length], [50, 0]);
});
test('otkup i rolanje', () => {
  let S = niz(proba(), { t: 'prodajOpciju', id: 'AAPL', vrsta: 'put', k: 100, tj: 2, n: 3 }); odbijeno(S, { t: 'otkupi', i: 0, n: 4 });
  S = niz(S, { t: 'otkupi', i: 0, n: 1 }); jednako(S.opcije[0].n, 2); istina(S.ostvareno.AAPL < 0, 'raspon košta');
  odbijeno(S, { t: 'rolaj', i: 0, k: 100, tj: 2 }); S = niz(S, { t: 'rolaj', i: 0, k: 100, tj: 4 }); jednako([S.opcije.length, S.opcije[0].ist, S.opcije[0].n], [1, 5, 2]);
  S = niz(proba(), { t: 'kupi', id: 'AAPL', n: 100 }, { t: 'prodajOpciju', id: 'AAPL', vrsta: 'call', k: 100, tj: 1, n: 1 }); S.opcije[0].ist = 3; cijenaOd(S, 'AAPL', 1, 110);
  S = niz(S, { t: 'rolaj', i: 0, k: 100, tj: 4 }); jednako([S.opcije[0].k, S.opcije[0].ist, nepokriveno(S, 'AAPL')], [100, 5, 0], 'isti strike, dulji rok');
});
test('opcija nema na VUAA, SIVE i kripto', () => { for (const id of ['VUAA', 'SIVE', 'BTC']) jednako(ponuda(proba(), id, 'put', 4), []); });
test('margin call: jedan petak za popravak, zatim likvidacija', () => {
  let S = niz(proba(), { t: 'kupi', id: 'AAPL', n: 950 }); cijenaOd(S, 'AAPL', 2, 60); S = niz(S, { t: 'sljedeci' });
  istina(racun(S).visak < 0 && S.obavijesti.some(o => o.tekst.startsWith('Margin call')), 'poziv'); jednako(imam(S, 'AAPL'), 950);
  odbijeno(S, { t: 'kupi', id: 'GOOG', n: 1 });
  const R = niz(S, { t: 'prodaj', id: 'AAPL', n: 500 }, { t: 'sljedeci' }); jednako([R.brojke.likvidacija, imam(R, 'AAPL')], [0, 450]);
  S = niz(S, { t: 'sljedeci' }); jednako(S.brojke.likvidacija, 1); istina(imam(S, 'AAPL') < 950 && racun(S).visak >= 0, 'nakon likvidacije');
});
test('likvidacija zatvara i covered call uz dionice', () => {
  let S = niz(proba(), { t: 'kupi', id: 'AAPL', n: 900 }, { t: 'prodajOpciju', id: 'AAPL', vrsta: 'call', k: 105, tj: 4, n: 9 }); cijenaOd(S, 'AAPL', 2, 60);
  S = niz(S, { t: 'sljedeci' }, { t: 'sljedeci' }); istina(S.brojke.likvidacija === 1 && nepokriveno(S, 'AAPL') >= 0 && racun(S).visak >= 0, 'pokriće');
});
test('gubitak veći od računa: bankrot', () => {
  let S = niz(proba(), { t: 'kupi', id: 'AAPL', n: 950 }); cijenaOd(S, 'AAPL', 2, 45); S = niz(S, { t: 'sljedeci' }); jednako(S.kraj, 'bankrot'); odbijeno(S, { t: 'sljedeci' });
});
test('propušteni petak: nema trgovanja, a istek i likvidacija idu dalje', () => {
  let S = null; for (let i = 0; !S; i++) { const z = zivot(`z${i}`, 'mario').find(x => x.vrsta === 'zauzet'); if (z.t < 12) S = [novaIgra({ sjeme: `z${i}`, lik: 'mario' }), z.t]; }
  let [P, t] = S; while (P.t < t) P = niz(P, { t: 'sljedeci' }); istina(P.zauzet, 'zauzet'); odbijeno(P, { t: 'kupi', id: 'AAPL', n: 1 }); P = niz(P, { t: 'sljedeci' }); istina(!P.zauzet, 'opet slobodan');
});
test('Luka: DFDV iznad 10.000 kupuje Omegu, samo jednom', () => {
  let S = proba({ lik: 'luka' }); S = niz(S, { t: 'kupi', id: 'DFDV', n: 300 }); cijenaOd(S, 'DFDV', 1, 150); S = niz(S, { t: 'prodaj', id: 'DFDV', n: 150 }); jednako(S.stvari.length, 0, 'ispod praga');
  S = niz(S, { t: 'prodaj', id: 'DFDV', n: 100 }); jednako(S.stvari.map(x => x.ime), ['Omega Speedmaster']); const g = S.gotovina; S = niz(S, { t: 'prodaj', id: 'DFDV', n: 50 }); jednako([S.stvari.length, S.gotovina], [1, g + 7499]);
});
test('potres: pad od 10 % skida neto za betu i ne dira stanje', () => {
  const S = niz(proba(), { t: 'kupi', id: 'AAPL', n: 400 }), prije = JSON.stringify(S); blizu(potres(S, .1).neto, neto(S) - 4000, 1); jednako(JSON.stringify(S), prije);
  const P = niz(proba(), { t: 'prodajOpciju', id: 'NVDA', vrsta: 'put', k: 100, tj: 4, n: 5 }); istina(potres(P, .1).visak < racun(P).visak - 5000, 'put gubi');
});
test('raspored događaja: 1-2 crna i 2-3 siva godišnje, razmak, carine prije povlačenja', () => {
  const bilo = new Set();
  for (let i = 0; i < 300; i++) {
    const p = planDogadjaja('d' + i);
    for (let g = 0; g < 3; g++) { const u = p.filter(d => Math.floor((d.t - 1) / 52) === g), b = u.filter(d => d.b).length; istina(b >= 1 && b <= 2 && u.length - b >= 2 && u.length - b <= 3, 'broj ' + i); }
    p.forEach((d, j) => { bilo.add(d.id); if (j) istina(d.t - p[j - 1].t >= 3, 'razmak'); if (d.id === 'carineVan') istina(p.slice(0, j).some(x => x.id === 'carine'), 'carine'); const e = DOGADJAJI.find(x => x.id === d.id); if (e.jednom) jednako(p.filter(x => x.id === d.id).length, 1); });
  }
  jednako(bilo.size, DOGADJAJI.length, 'svaki je moguć');
});
test('raspored života: broj propuštenih petaka po liku', () => {
  for (const [id, a, b, c, d] of [['mario', 2, 2, 0, 2], ['luka', 2, 3, 1, 1], ['ive', 2, 3, 1, 2]]) for (let i = 0; i < 100; i++) for (let g = 0; g < 3; g++) {
    const l = zivot('r' + i, id).filter(z => Math.floor((z.t - 1) / 52) === g), n = l.filter(z => z.vrsta === 'zauzet').length, k = l.filter(z => z.vrsta === 'trosak').length; istina(n >= a && n <= b && k >= c && k <= d, `${id} ${n} ${k}`);
  }
});
test('isto sjeme, isto tržište; početne cijene su zadane', () => {
  const a = trziste('isto').c.NVDA.slice(); MEMO.clear(); jednako(trziste('isto').c.NVDA, a); for (const p of PAPIRI) jednako(cijena(novaIgra({ sjeme: 'isto' }), p.id), p.cijena, p.id);
});
test('nasumično igranje: račun ostaje ispravan', () => {
  for (let s = 0; s < 25; s++) {
    const r = generator('n' + s); let S = novaIgra({ sjeme: 'n' + s, lik: LIKOVI[s % 3].id });
    for (let k = 0; k < 250 && !S.kraj; k++) {
      const id = biraj(r, PAPIRI).id, vrsta = r() < .7 ? 'put' : 'call', tj = biraj(r, ISTECI), o = biraj(r, ponuda(S, id, vrsta, tj)), n = 1 + Math.floor(r() * 3), i = Math.floor(r() * S.opcije.length);
      S = radi(S, biraj(r, [{ t: 'kupi', id, n: n * 100 }, { t: 'prodaj', id: Object.keys(S.papiri)[0] || id, n: n * 50 }, { t: 'prodajOpciju', id, vrsta, k: o && o.k, tj, n }, { t: 'otkupi', i, n: 1 }, { t: 'rolaj', i, k: o && o.k, tj }, { t: 'sljedeci' }]));
      istina(Number.isFinite(neto(S)) && S.opcije.every(x => x.n > 0 && x.ist > S.t), 'stanje'); for (const x in S.papiri) istina(nepokriveno(S, x) >= 0, 'nepokriven call');
      jednako(S.pov.length, S.kraj ? S.pov.length : S.t);
    }
  }
});

/* ---------- mjerenje balansa: testovi.html?balans ---------- */
function balans(broj = 60) {
  const med = l => l.sort((a, b) => a - b)[l.length >> 1], sr = l => zbroj(l, x => x) / l.length, red = [];
  const spx = [...Array(broj * 3)].map((_, i) => indeks({ sjeme: 'b' + i, t: 52 }, 'spx') / SPX0 - 1); red.push(`SPX u godini: prosjek ${postotak(sr(spx))}, medijan ${postotak(med(spx))}, najgore ${postotak(spx[0])}, najbolje ${postotak(spx[spx.length - 1])}`);
  for (const n of ['indeks', 'kotac', 'lud']) for (const l of ['mario', 'luka', 'ive']) {
    const k = [...Array(broj)].map((_, i) => automat(novaIgra({ sjeme: 'b' + i, lik: l }), n)), p = k.map(prednost);
    red.push(`${n} / ${l}: prednost prosjek ${postotak(sr(p))}, medijan ${postotak(med(p))}, bolji od SPX ${p.filter(x => x > 0).length}/${broj}, bankrot ${k.filter(x => x.kraj === 'bankrot').length}, s likvidacijom ${k.filter(x => x.brojke.likvidacija).length}, život ${usd(sr(k.map(x => x.brojke.zivot)))}`);
  }
  return red;
}
let palo = 0;
for (const [ime, f] of TESTOVI) {
  const p = document.createElement('div');
  try { f(); p.className = 'ok'; p.textContent = '✓ ' + ime; }
  catch (e) { palo++; p.className = 'pad'; p.textContent = '✗ ' + ime; console.error(ime, e); const t = document.createElement('pre'); t.textContent = e.message; p.append(t); }
  document.getElementById('popis').append(p);
}
if (location.search === '?balans') for (const r of balans()) { const p = document.createElement('p'); p.textContent = r; document.getElementById('popis').append(p); }
const ishod = document.getElementById('zbroj');
ishod.textContent = palo ? `Palo: ${palo} od ${TESTOVI.length}` : `Svih ${TESTOVI.length} testova prolazi`;
ishod.className = palo ? 'pad' : 'ok';
console.log(ishod.textContent);
