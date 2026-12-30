'use strict';
/* Testovi pravila. Otvori testovi.html u pregledniku; ishod je i u konzoli. */
const TESTOVI = [];
const test = (ime, f) => TESTOVI.push([ime, f]);
function jednako(a, b, sto = '') { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${sto} očekivano ${y}, dobiveno ${x}`); }
const istina = (a, sto) => { if (!a) throw new Error(sto); };
/* partija s poznatim cijenama */
function proba(dodatno = {}) {
  const S = novaIgra({ sjeme: 'proba' }); for (const p of ROBA) S.cijene[p.id] = { cijena: 100, dogadjaj: null, ima: true };
  return Object.assign(S, dodatno);
}
const odbijeno = (S, a, sto) => istina(radi(S, a) === S, sto || JSON.stringify(a));

test('kupnja: granica novca i granica kaputa', () => {
  const S = proba({ gotovina: 1050 });
  jednako(najviseKupi(S, 'spid'), 10, 'novac'); odbijeno(S, { t: 'kupi', id: 'spid', n: 11 });
  const B = proba({ gotovina: 1e6 }); jednako(najviseKupi(B, 'spid'), 40, 'kaput');
  const C = radi(B, { t: 'kupi', id: 'acid', n: 35 }); jednako([najviseKupi(C, 'spid'), C.gotovina, zauzeto(C)], [5, 996500, 35]);
  odbijeno(C, { t: 'kupi', id: 'spid', n: 6 }); jednako(B.gotovina, 1e6, 'staro stanje ostaje netaknuto');
});
test('nedopuštene količine', () => { for (const n of [0, -3, 1.5, NaN, Infinity, '2']) { odbijeno(proba(), { t: 'kupi', id: 'spid', n }); odbijeno(proba(), { t: 'ulozi', n }); } });
test('roba koje nema ne može se kupiti ni prodati', () => {
  const S = radi(proba(), { t: 'kupi', id: 'spid', n: 2 }); S.cijene.spid.ima = false;
  odbijeno(S, { t: 'kupi', id: 'spid', n: 1 }); odbijeno(S, { t: 'prodaj', id: 'spid', n: 1 });
});
test('prodaja: dobit prema prosječnoj cijeni kupnje', () => {
  let S = radi(proba(), { t: 'kupi', id: 'spid', n: 4 }); S.cijene.spid.cijena = 200; S = radi(S, { t: 'kupi', id: 'spid', n: 4 });
  jednako(prosjek(S, 'spid'), 150); odbijeno(S, { t: 'prodaj', id: 'spid', n: 9 });
  S.cijene.spid.cijena = 300; S = radi(S, { t: 'prodaj', id: 'spid', n: 2 }); jednako([S.gotovina, S.brojke.zarada, prosjek(S, 'spid')], [1400, 300, 150]);
  S = radi(S, { t: 'prodaj', id: 'spid', n: 6 }); jednako([S.roba, S.brojke.zarada], [{}, 1200]);
});
test('banka i dug: granice i neto vrijednost', () => {
  let S = proba({ gotovina: 3000 }); jednako(neto(S), -2500);
  S = radi(S, { t: 'ulozi', n: 1000 }); jednako([S.gotovina, S.banka, neto(S)], [2000, 1000, -2500]);
  odbijeno(S, { t: 'podigni', n: 1001 }); odbijeno(S, { t: 'ulozi', n: 2001 }); odbijeno(S, { t: 'vrati', n: 2001 });
  S = radi(S, { t: 'vrati', n: 2000 }); jednako([S.dug, S.gotovina, neto(S)], [3500, 0, -2500]);
  odbijeno(proba({ gotovina: 9000 }), { t: 'vrati', n: 5501 }, 'više od duga');
  S = radi(S, { t: 'posudi', n: 6500 }); jednako([S.dug, smijePosuditi(S), neto(S)], [10000, 0, -2500]); odbijeno(S, { t: 'posudi', n: 1 });
});
test('kamate: 10 % na dug složeno, 2 % na štednju samo ako je uključena', () => {
  for (const stednja of [true, false]) {
    let S = novaIgra({ sjeme: 'kamate', stednja }); S.banka = 1000;
    S = radi(S, { t: 'putuj', mjesto: 'queens' }); jednako([S.dug, S.banka, S.dan], [6050, stednja ? 1020 : 1000, 2]);
    S.susret = null; S.kraj = null; S = radi(S, { t: 'putuj', mjesto: 'park' }); jednako([S.dug, S.banka], [6655, stednja ? 1040 : 1000]);
  }
});
test('oprema: kaput, oružje, zaštita i doktor', () => {
  let S = proba({ gotovina: 20000 }); S = radi(S, { t: 'kaput' }); jednako([kapacitet(S), S.gotovina], [60, 17500]);
  S = radi(S, { t: 'oruzje', id: 'revolver' }); odbijeno(S, { t: 'oruzje', id: 'palica' }, 'slabije oružje'); odbijeno(proba({ gotovina: 14999 }), { t: 'zastita', id: 'prsluk' });
  S.zdravlje = 90; odbijeno(S, { t: 'lijeci', n: 11 }); S = radi(S, { t: 'lijeci', n: 10 }); jednako([S.zdravlje, S.gotovina], [100, 14500]);
  odbijeno(proba({ gotovina: 100 }), { t: 'kaput' }); odbijeno(proba({ kaput: KAPUTI.length - 1, gotovina: 1e9 }), { t: 'kaput' });
});
test('cijene: ponovljive, u rasponu, barem pet vrsta u ponudi', () => {
  jednako(cijene('a', 7, 'queens'), cijene('a', 7, 'queens')); istina(JSON.stringify(cijene('a', 7, 'queens')) !== JSON.stringify(cijene('b', 7, 'queens')), 'drugo sjeme, isto tržište');
  let p = 0, n = 0;
  for (let i = 0; i < 40; i++) for (let d = 1; d <= 30; d++) for (const m of MJESTA) {
    const c = cijene('s' + i, d, m.id); let ima = 0;
    for (const r of ROBA) {
      const x = c[r.id]; n++; ima += x.ima; if (x.dogadjaj) p++;
      const [a, b] = x.dogadjaj === 'jeftino' ? [.21, .47] : x.dogadjaj === 'skupo' ? [1.8, 3.7] : [.85, 1.15];
      istina(x.cijena >= Math.floor(r.min * a) && x.cijena <= Math.ceil(r.max * b), `${r.id} ${x.cijena} ${x.dogadjaj}`);
      if (x.dogadjaj) istina(x.ima, 'poremećaj bez robe'); if (d === 1) istina(!x.dogadjaj, 'poremećaj prvog dana');
    }
    istina(ima >= 5, 'premalo robe');
  }
  istina(p / n > .02 && p / n < .06, 'udio poremećaja ' + p / n);
});
test('istinita glasina se obistini, a točno ih je oko 80 %', () => {
  let t = 0, u = 0;
  for (let i = 0; i < 60; i++) for (let d = 1; d < 30; d++) for (const g of glasine('g' + i, d)) {
    u++; t += g.istina; if (g.istina && g.roba) jednako(cijene('g' + i, d + 1, g.mjesto)[g.roba].dogadjaj, g.vrsta);
  }
  istina(Math.abs(t / u - .8) < .04, 'točnost ' + t / u);
});
test('putovanje: ne u isto mjesto, ne nakon zadnjeg dana', () => {
  odbijeno(proba(), { t: 'putuj', mjesto: 'bronx' }); odbijeno(proba(), { t: 'zavrsi' });
  const S = proba({ dan: 30 }); odbijeno(S, { t: 'putuj', mjesto: 'queens' }); const K = radi(S, { t: 'zavrsi' }); jednako(K.kraj, 'istek'); odbijeno(K, { t: 'ulozi', n: 1 });
});
test('policija: bez oružja nema borbe, dok traje nema trgovine', () => {
  const S = proba({ susret: { n: 2, zapis: [] }, gotovina: 1000 }); odbijeno(S, { t: 'susret', izbor: 'borba' }); odbijeno(S, { t: 'kupi', id: 'spid', n: 1 }); odbijeno(S, { t: 'putuj', mjesto: 'queens' });
  const c = cijenaMita(S); jednako(c, 580); const M = radi(S, { t: 'susret', izbor: 'mito' }); jednako([M.gotovina, M.susret], [420, null]);
  odbijeno(proba({ susret: { n: 2, zapis: [] }, gotovina: 100 }), { t: 'susret', izbor: 'mito' });
});
test('predaja: bez robe te puste, s robom gubiš robu i 10 % gotovine', () => {
  const S = proba({ susret: { n: 1, zapis: [] } }); jednako(radi(S, { t: 'susret', izbor: 'predaja' }).gotovina, 2000);
  S.roba = { spid: { n: 5, trosak: 500 } }; const P = radi(S, { t: 'susret', izbor: 'predaja' }); jednako([P.gotovina, P.roba, P.susret], [1800, {}, null]);
});
test('bijeg i borba uvijek završe, a smrt zatvara partiju', () => {
  let smrti = 0;
  for (let i = 0; i < 300; i++) {
    let S = proba({ rng: i * 7919, zdravlje: 30, oruzje: 'pistolj', susret: { n: 4, zapis: [] } }), k = 0;
    while (S.susret && k++ < 200) S = radi(S, { t: 'susret', izbor: i % 2 ? 'bijeg' : 'borba' });
    istina(!S.susret, 'susret bez kraja'); istina((S.zdravlje === 0) === (S.kraj === 'smrt'), 'zdravlje i kraj'); smrti += S.kraj === 'smrt';
  }
  istina(smrti > 20 && smrti < 280, 'smrti ' + smrti);
});
test('zaštita prepolovi štetu', () => { const a = proba(), b = proba({ zastita: 'prsluk' }); jednako([rani(a, 20), rani(b, 20)], [20, 10]); });
test('ista partija, isti ishod; stanje preživi spremanje', () => {
  const a = automat(novaIgra({ sjeme: 'x' })), b = automat(JSON.parse(JSON.stringify(novaIgra({ sjeme: 'x' })))); jednako(a, b);
});
test('titule po iznosu', () => { jednako([-1, 0, 25000, 1e7].map(n => titula(n)[1]), ['Dužnik na popisu', 'Sitna riba', 'Ulični trgovac', 'Kralj New Yorka']); });
test('balans: automat na 300 partija', () => {
  const van = []; let mrtvih = 0;
  for (let i = 0; i < 300; i++) { const S = automat(novaIgra({ sjeme: 'bal' + i })); van.push(neto(S)); mrtvih += S.kraj === 'smrt'; istina([S.gotovina, S.banka, S.dug, S.zdravlje].every(n => Number.isSafeInteger(n) && n >= 0), 'neispravno stanje'); }
  van.sort((a, b) => a - b); const q = p => van[Math.floor(p * van.length)];
  BALANS = `Automat, 30 dana: 10 % ${usd(q(.1))}, sredina ${usd(q(.5))}, 90 % ${usd(q(.9))}, najviše ${usd(van.at(-1))}, smrti ${mrtvih} od 300`;
  istina(q(.5) > 25000 && q(.5) < 1500000, BALANS); istina(mrtvih < 90, BALANS);
});
let BALANS = '';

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
document.getElementById('popis').append(BALANS);
const zbroj = document.getElementById('zbroj');
zbroj.textContent = palo ? `Palo: ${palo} od ${TESTOVI.length}` : `Svih ${TESTOVI.length} testova prolazi`;
zbroj.className = palo ? 'pad' : 'ok';
console.log(zbroj.textContent);
