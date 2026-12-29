'use strict';
/* Ponašanje neprijatelja. Vide, čuju, hodaju i troše bodove po istim pravilima kao preživjeli.
   Stanja: miruje, istrazuje (ide za bukom), lovi (vidi nekoga ili prati trag), napada, vreba (samo vrebač, čeka u mraku). */

function potezNeprijatelja(S, dog) {
  S.sumovi = [];
  for (const n of S.neprijatelji) {
    if (!ziv(n)) continue;
    const x = n.x, y = n.y;
    n.ab = NEPRIJATELJI[n.vrsta].ab; n.udaraca = 0;
    /* odluka se donosi iznova nakon svakog koraka i udarca */
    while (ziv(n) && !poraz(S) && odluci(S, n, dog));
    if (ziv(n) && (n.x !== x || n.y !== y) && !ekipaVidi(S, n)) cujSe(S, n, NEPRIJATELJI[n.vrsta].cujnost, 'korak', dog);
  }
}

/* Ekipa čuje nešto što ne vidi: zna se smjer, ali ne i točno mjesto */
function cujSe(S, n, doseg, vrsta, dog) {
  const o = S.ljudi.filter(ziv).sort((a, b) => udaljenost(a, n) - udaljenost(b, n))[0], d = o ? udaljenost(o, n) : Infinity;
  if (d > doseg) return;
  const osmina = (Math.round(Math.atan2(n.y - o.y, n.x - o.x) / (Math.PI / 4)) + 8) % 8, k = osmina * Math.PI / 4, r = Math.min(d, BALANS.buka.oznaka);
  if (S.sumovi.some(q => q.osmina === osmina && q.vrsta === vrsta)) return;
  const u = (v, naj) => Math.max(1, Math.min(naj - 2, Math.round(v)));
  const q = { x: u(o.x + Math.cos(k) * r, S.sirina), y: u(o.y + Math.sin(k) * r, S.visina), osmina, vrsta };
  S.sumovi.push(q); dog.push({ tip: 'sum', ...q });
}

/* Polje traga, a ako na njemu netko stoji, najbliže slobodno uz njega */
function doTraga(S, D, t) {
  let naj = t, d = D.d[indeks(S, t.x, t.y)];
  if (d === Infinity) for (const [dx, dy] of SMJEROVI) {
    const x = t.x + dx, y = t.y + dy;
    if (naKarti(S, x, y) && D.d[indeks(S, x, y)] < d) { naj = { x, y }; d = D.d[indeks(S, x, y)]; }
  }
  return naj;
}
/* slobodno polje uz nekoga od zadanih do kojeg je najbliže */
function uz(S, D, ljudi) {
  let cilj = null;
  for (const o of ljudi) for (const [dx, dy] of SMJEROVI) {
    const p = { x: o.x + dx, y: o.y + dy };
    if (!naKarti(S, p.x, p.y) || !uDohvatu(S, p, o)) continue;
    const d = D.d[indeks(S, p.x, p.y)];
    if (d < Infinity && (!cilj || d < cilj.d)) cilj = { ...p, d, o };
  }
  return cilj;
}

function udari(S, n, o, dog) {
  n.stanje = 'napada'; n.trag = { x: o.x, y: o.y };
  const plan = planNapada(S, n, o, 'noz');
  if (!plan.moze) return false;
  n.udaraca++;
  napadni(S, n, o, plan, dog);
  return true;
}

/* Prvi korak prema polju; što stoji na putu, a može se probiti, probija se. Vraća false ako nema puta ili bodova. */
function zakorakni(S, n, D, cilj, dog) {
  const put = putDo(S, D, cilj.x, cilj.y);
  if (!put || !put.length) return false;
  const k = put[0], prije = ekipaVidi(S, n);
  if (!prolazno(S, k.x, k.y)) {
    if (n.ab < BALANS.cijena.probijanje) return false;
    n.ab -= BALANS.cijena.probijanje;
    promijeniPolje(S, k.x, k.y, 'r'); zapamti(S);
    const vidi = prije || ekipaVidi(S, k);
    dog.push({ tip: 'proboj', tko: n.id, x: k.x, y: k.y, znak: 'r', ab: n.ab, vidi, snimka: snimka(S) });
    buka(S, k, BALANS.buka.proboj, dog, n, vidi);
    if (!vidi) cujSe(S, n, BALANS.buka.proboj, 'lom', dog);
    return true;
  }
  const cijena = cijenaKoraka(S, n.x, n.y, k.x - n.x, k.y - n.y, () => true);
  if (cijena > n.ab) return false;
  n.x = k.x; n.y = k.y; n.ab -= cijena;
  dog.push({ tip: 'korak', tko: n.id, x: n.x, y: n.y, ab: n.ab, vidi: prije || ekipaVidi(S, n) });
  reagirajStraza(S, n, dog);
  return true;
}

/* Jedan korak ili udarac. Vraća false kad je neprijatelj gotov. */
function odluci(S, n, dog) {
  const v = NEPRIJATELJI[n.vrsta], vidi = S.ljudi.filter(o => ziv(o) && biceVidi(S, n, o));
  if (v.vreba) return odluciVrebac(S, n, v, vidi, dog);
  const izbliza = vidi.filter(o => uDohvatu(S, n, o)).sort((a, b) => a.zdravlje - b.zdravlje)[0];
  if (izbliza) return udari(S, n, izbliza, dog);
  if (!vidi.length && !n.trag) { n.stanje = 'miruje'; return false; }
  if (vidi.length || n.stanje !== 'istrazuje') n.stanje = 'lovi';
  const D = dohvat(S, n, { probija: v.probija });
  let cilj;
  if (vidi.length) {
    cilj = uz(S, D, vidi);
    const blizi = cilj ? cilj.o : vidi[0];
    n.trag = { x: blizi.x, y: blizi.y };
    if (!cilj) return false;                          // vidi ga, ali ne može do njega: čeka
  } else {
    cilj = doTraga(S, D, n.trag);
    if (D.d[indeks(S, cilj.x, cilj.y)] === Infinity || (cilj.x === n.x && cilj.y === n.y)) { n.stanje = 'miruje'; n.trag = null; return false; }
  }
  return zakorakni(S, n, D, cilj, dog);
}

/* Vrebač izbjegava svjetlo i skupinu. Iz mraka napada onoga uz koga nikoga ne vidi, pa se vraća u mrak. */
function odluciVrebac(S, n, v, vidi, dog) {
  const prag = BALANS.svjetlo.prag, { svj } = snimka(S), umoran = n.udaraca >= v.vreba.udaraca;
  const samci = umoran ? [] : vidi.filter(o => !vidi.some(q => q !== o && udaljenost(o, q) <= v.vreba.samac));
  const izbliza = samci.find(o => uDohvatu(S, n, o));
  if (izbliza && n.ab >= BALANS.cijena.noz) return udari(S, n, izbliza, dog);
  if (samci.length && !izbliza) {
    const D = dohvat(S, n), cilj = uz(S, D, samci);
    if (cilj && cilj.d + BALANS.cijena.noz <= n.ab) { n.stanje = 'lovi'; n.trag = { x: cilj.o.x, y: cilj.o.y }; return zakorakni(S, n, D, cilj, dog); }
  }
  /* mračno polje što bliže meti, ali na odstojanju od svih koje vidi */
  const D = dohvat(S, n, { tezina: i => svj[i] >= prag ? v.vreba.bjeziOdSvjetla : 0 });
  const blizi = (samci.length ? samci : vidi).slice().sort((a, b) => udaljenost(a, n) - udaljenost(b, n))[0], meta = blizi || n.trag;
  const odmak = samci.length ? v.vreba.odmakOdSamca : v.vreba.odmakOdSkupine, svoje = indeks(S, n.x, n.y);
  const ocjena = i => {
    const p = { x: i % S.sirina, y: i / S.sirina | 0 };
    if (svj[i] >= prag || vidi.some(o => udaljenost(o, p) < odmak)) return Infinity;
    return (meta && !umoran ? udaljenost(meta, p) : 0) + D.d[i] * .1;
  };
  let naj = svoje, o = ocjena(svoje) - 1;                                 // zbog manje razlike ne mijenja mjesto
  D.d.forEach((d, i) => { if (d < Infinity) { const q = ocjena(i); if (q < o) { o = q; naj = i; } } });
  n.stanje = meta || umoran ? 'vreba' : 'miruje';
  if (blizi) n.trag = { x: blizi.x, y: blizi.y };
  if (naj !== svoje) return zakorakni(S, n, D, { x: naj % S.sirina, y: naj / S.sirina | 0 }, dog);
  if (!vidi.length) n.trag = null;
  /* stjeran u kut grize i skupinu */
  const uzNjega = vidi.find(q => uDohvatu(S, n, q));
  return !!uzNjega && !umoran && udari(S, n, uzNjega, dog);
}
