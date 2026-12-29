'use strict';
/* Ponašanje neprijatelja. Vide, čuju, hodaju i troše bodove po istim pravilima kao preživjeli.
   Stanja: miruje, istrazuje (ide za bukom), lovi (vidi nekoga ili prati trag), napada, vreba (samo vrebač, čeka u mraku). */

function potezNeprijatelja(S, dog) {
  S.sumovi = [];
  for (const n of S.neprijatelji) {
    if (!ziv(n)) continue;
    const x = n.x, y = n.y;
    n.ab = NEPRIJATELJI[n.vrsta].ab; n.udaraca = 0; if (n.pauza) n.pauza--;
    /* odluka se donosi iznova nakon svakog koraka i udarca */
    while (ziv(n) && !poraz(S) && odluci(S, n, dog));
    if (ziv(n) && (n.x !== x || n.y !== y) && !ekipaVidi(S, n)) cujSe(S, n, NEPRIJATELJI[n.vrsta].cujnost + (POLJA[polje(S, n.x, n.y)].voda && !leti(n) ? BALANS.buka.voda : 0), 'korak', dog);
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
  const naj = NEPRIJATELJI[n.vrsta].napada;
  n.stanje = 'napada'; n.trag = { x: o.x, y: o.y };
  if (naj && n.udaraca >= naj) return false;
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
  if (!prolazno(S, k.x, k.y) && !leti(n)) {
    if (n.ab < BALANS.cijena.probijanje) return false;
    n.ab -= BALANS.cijena.probijanje;
    promijeniPolje(S, k.x, k.y, 'r'); zapamti(S);
    const vidi = prije || ekipaVidi(S, k);
    dog.push({ tip: 'proboj', tko: n.id, x: k.x, y: k.y, znak: 'r', ab: n.ab, vidi, snimka: snimka(S) });
    buka(S, k, BALANS.buka.proboj, dog, n, vidi);
    if (!vidi) cujSe(S, n, BALANS.buka.proboj, 'lom', dog);
    return true;
  }
  const cijena = cijenaKoraka(S, n.x, n.y, k.x - n.x, k.y - n.y, () => true, leti(n));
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
  if (v.skriva) return odluciPijavica(S, n, vidi, dog);
  if (v.leglo) return odluciMatica(S, n, v, vidi, dog);
  if (v.leti && n.udaraca) return odleti(S, n, vidi, 5, dog);
  if (v.vristi && vidi.length) return odluciVristac(S, n, v, vidi, dog);
  if (v.pljuje && vidi.length) {
    const p = odluciPljuvac(S, n, v, vidi, dog);
    if (p !== null) return p;
  }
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

/* Ode što dalje od svih koje vidi, ali ne dalje od zadanog. Uvijek završava potez. */
function odleti(S, n, vidi, odmak, dog) {
  if (!vidi.length) return false;
  const D = dohvat(S, n), svoje = indeks(S, n.x, n.y);
  const ocjena = i => { const p = { x: i % S.sirina, y: i / S.sirina | 0 }; let m = Infinity; for (const o of vidi) m = Math.min(m, udaljenost(o, p)); return Math.min(m, odmak) - D.d[i] * .05; };
  let naj = svoje, o = ocjena(svoje) + .5;
  for (let i = 0; i < D.d.length; i++) if (D.d[i] <= n.ab) { const q = ocjena(i); if (q > o) { o = q; naj = i; } }
  for (const k of putDo(S, D, naj % S.sirina, naj / S.sirina | 0)) if (!ziv(n) || !zakorakni(S, n, dohvat(S, n), k, dog)) break;
  return false;
}
/* Visi na mjestu. Koga uhvati, ne pušta: pogođeni se ne miče, a ona siše dok je netko ne ubije. */
function odluciPijavica(S, n, vidi, dog) {
  const drzi = S.ljudi.find(o => ziv(o) && o.drzi === n.id && drzan(S, o));
  if (drzi) {
    if (n.udaraca) return false;
    n.udaraca++; n.ab -= BALANS.cijena.noz; n.stanje = 'napada';
    dog.push({ tip: 'sise', tko: n.id, x: drzi.x, y: drzi.y, ab: n.ab });
    ozlijedi(S, drzi, slucajnoOd(S, ...ORUZJA.ticala.steta), n, dog);
    return false;
  }
  const o = vidi.filter(q => uDohvatu(S, n, q)).sort((a, b) => a.zdravlje - b.zdravlje)[0];
  if (o) { n.otkriven = true; return udari(S, n, o, dog); }
  n.stanje = 'miruje'; n.trag = null;
  return false;
}
/* Ne miče se. Kad nešto primijeti, svaki drugi potez izbaci novog štakora. */
function odluciMatica(S, n, v, vidi, dog) {
  const o = vidi.filter(q => uDohvatu(S, n, q)).sort((a, b) => a.zdravlje - b.zdravlje)[0];
  if (o && udari(S, n, o, dog)) return true;
  if (!vidi.length && !n.trag) { n.stanje = 'miruje'; return false; }
  n.stanje = 'lovi'; if (vidi.length) n.trag = { x: vidi[0].x, y: vidi[0].y };
  if (n.pauza || S.neprijatelji.filter(q => ziv(q) && q.vrsta === v.leglo.vrsta).length >= v.leglo.najvise || S.neprijatelji.filter(ziv).length >= BALANS.najviseNeprijatelja) return false;
  const mjesta = SMJEROVI.map(([dx, dy]) => ({ x: n.x + dx, y: n.y + dy })).filter(p => prolazno(S, p.x, p.y) && !tkoJeNa(S, p.x, p.y));
  if (!mjesta.length) return false;
  const p = mjesta[slucajnoOd(S, 0, mjesta.length - 1)], m = { ...noviNeprijatelj(S, v.leglo.vrsta, p.x, p.y), stanje: 'istrazuje', trag: { ...n.trag }, ab: 0 };
  n.pauza = v.leglo.svakih; S.neprijatelji.push(m); dog.push({ tip: 'dolazak', tko: m.id, x: p.x, y: p.y, leglo: true });
  if (!ekipaVidi(S, m)) cujSe(S, m, v.cujnost, 'korak', dog);
  return false;
}
/* Kad nekoga ugleda, vrisne i svima u blizini oda gdje je, pa se drži podalje dok ne može opet */
function odluciVristac(S, n, v, vidi, dog) {
  const o = vidi.slice().sort((a, b) => udaljenost(a, n) - udaljenost(b, n))[0];
  n.stanje = 'lovi'; n.trag = { x: o.x, y: o.y };
  if (!n.pauza && n.ab >= BALANS.cijena.brzi) {
    n.pauza = v.vristi.pauza; n.ab -= BALANS.cijena.brzi;
    dog.push({ tip: 'vrisak', tko: n.id, x: n.x, y: n.y, radijus: v.vristi.radijus, vidi: ekipaVidi(S, n) });
    buka(S, o, v.vristi.radijus, dog, n, false);
  }
  return odleti(S, n, vidi, v.vristi.bjezi, dog);
}
/* Pljune na onoga koga najlakše pogodi, pa se odmakne. null: neka prilazi kao ostali. */
function odluciPljuvac(S, n, v, vidi, dog) {
  if (n.udaraca) return odleti(S, n, vidi, v.pljuje.najblize + 1, dog);
  const naj = vidi.map(o => ({ o, plan: planNapada(S, n, o, 'brzi') })).filter(q => q.plan.moze && q.plan.sansa >= 25).sort((a, b) => b.plan.sansa - a.plan.sansa)[0];
  if (!naj) return null;
  n.stanje = 'napada'; n.trag = { x: naj.o.x, y: naj.o.y }; n.udaraca++;
  napadni(S, n, naj.o, naj.plan, dog);
  return true;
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
