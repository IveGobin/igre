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
test('kroz svoju jedinicu se prolazi, ali se na nju ne staje; protivnička zatvara put', () => {
  const [S, j] = proba('K', 'P', '.');
  jednako(put(S, j, 0, 1), null, 'na svojoj'); jednako(put(S, j, 0, 2).cijena, 2); jednako(doseg(S, j), [{ x: 0, y: 2 }]);
  jednako(kreni(S, j, 0, 1), null, 'kreni na svoju');
  const [A, a] = proba('K', 'O', '.'); jednako([put(A, a, 0, 1), put(A, a, 0, 2)], [null, null]);
});
test('stijena je neprohodna svima, a kolci samo konjici', () => {
  for (const u in VRSTE) { istina(!VRSTE[u].cijena.stijena && !VRSTE[u].cijena.voda, u); jednako(!!VRSTE[u].cijena.kolci, VRSTE[u].klasa !== 'konjica', u); }
  const [S, k] = proba('K', 'k', '.'); jednako(put(S, k, 0, 1), null);
  const [A, p] = proba('P', 'k', '.'); jednako(put(A, p, 0, 2).cijena, 3);
});
test('kraj poteza vraća puni MP, bez prijenosa', () => {
  const [S, j] = proba('K', '.');
  kreni(S, j, 0, 1); krajPoteza(S); jednako([S.potez, j.mp], [2, 5]);
  krajPoteza(S); jednako([S.potez, j.mp], [3, 5]);
});
test('karta je 10x10, ima sve terene i sve kopno je dostupno', () => {
  const S = novoStanje(), sam = vrsta => { const j = S.jedinice.find(q => q.vrsta === vrsta); return putovi({ ...S, jedinice: [j] }, j).d; };
  const pjesice = sam('pjesak'), najahano = sam('konjanik');
  jednako([S.sirina, S.visina, ...['mi', 'oni'].map(t => S.jedinice.filter(q => q.strana === t).length)], [10, 10, 3, 3]);
  istina(KARTA.every(r => r.length === 10), 'redak krive širine');
  for (const t in TERENI) istina(S.tereni.includes(t), 'nema terena ' + t);
  S.tereni.forEach((t, i) => {
    jednako(pjesice[i] < Infinity, !['voda', 'stijena'].includes(t), `pješak ${i % 10},${Math.floor(i / 10)}:`);
    jednako(najahano[i] < Infinity, !['voda', 'stijena', 'kolci'].includes(t), `konjanik ${i % 10},${Math.floor(i / 10)}:`);
  });
});

/* ---------- borba ---------- */
/* K je konjanik, O ork; tereni pod njima mogu se zamijeniti */
function dvoboj(karta, podK = 'trava', podO = 'trava') {
  const S = novoStanje(karta), k = S.jedinice.find(j => j.vrsta === 'konjanik'), o = S.jedinice.find(j => j.vrsta === 'ork');
  S.tereni[indeks(S, k.x, k.y)] = podK; S.tereni[indeks(S, o.x, o.y)] = podO;
  return [S, k, o];
}
test('šteta je napad i prednost manje obrana i zaklon', () => {
  for (const [t, naOrka, naKonjanika] of [['trava', 7, 7], ['brdo', 5, 5], ['kolci', 5, 5], ['suma', 4, 4]]) {
    const [S, k, o] = dvoboj(['K', 'O'], t, t);
    jednako([steta(S, k, o), steta(S, o, k)], [naOrka, naKonjanika], t);
  }
});
test('šteta nikad nije manja od 1', () => {
  const [S, k, o] = dvoboj(['K', 'O'], 'suma'), prije = VRSTE.ork.napad;
  VRSTE.ork.napad = 1; try { jednako(steta(S, o, k), 1); } finally { VRSTE.ork.napad = prije; }
});
test('napad skida HP, a branitelj uzvraća polovicom naviše', () => {
  const [S, k, o] = dvoboj(['K', 'O']), e = napadni(S, k, o);
  jednako([o.hp, k.hp, e.steta, e.kontra], [17, 16, 7, 4]);
});
test('napada se samo susjed, jednom po potezu, i napad završava kretanje', () => {
  const [A, a, b] = dvoboj(['K', '.', 'O']);
  jednako(napadni(A, a, b), null, 'preko polja');
  const [S, k, o] = dvoboj(['K', 'O', '.']);
  jednako(napadni(S, k, k), null, 'sam sebe');
  napadni(S, k, o); jednako([k.mp, k.napao], [0, true]);
  const prije = JSON.stringify(S); jednako(napadni(S, k, o), null, 'drugi put'); jednako(JSON.stringify(S), prije);
});
test('ubijeni ne uzvraća i nestaje s karte', () => {
  const [S, k, o] = dvoboj(['K', 'O']); o.hp = 7;
  const e = napadni(S, k, o);
  jednako([e.kontra, e.hpMete, k.hp, S.jedinice.length, ishod(S)], [0, 0, 20, 1, 'pobjeda']);
});
test('napadač može pasti od kontranapada', () => {
  const [S, k, o] = dvoboj(['K', 'O']); k.hp = 3;
  napadni(S, k, o); jednako([k.hp, ishod(S)], [0, 'poraz']);
});
test('ork prilazi najjeftinijim putem koliko mu MP dopušta', () => {
  const [S, k, o] = dvoboj(['K.........', '..........'].map(r => r.slice(0, 9) + (r[0] === 'K' ? 'O' : '.')));
  const d = putovi(S, o).d[indeks(S, 1, 0)], e = krajPoteza(S);
  jednako(e.map(q => q.tip), ['hod']); jednako(putovi(S, o).d[indeks(S, 1, 0)], d - 4); jednako(k.hp, 20);
});
test('ork napada čim može dohvatiti i bira polje sa zaklonom', () => {
  const [S, k, o] = dvoboj(['.K.', '.s.', '..O']), e = krajPoteza(S);
  jednako(e.map(q => q.tip), ['hod', 'napad']); jednako(teren(S, o.x, o.y), 'suma'); jednako([k.hp, o.hp], [13, 22]);
});
test('ork kojem je put zatvoren stoji', () => {
  const [S] = dvoboj(['K', 'v', 'O']); jednako(krajPoteza(S), []); jednako(S.potez, 2);
});
test('nakon poteza neprijatelja naša jedinica opet može hodati i napasti', () => {
  const [S, k, o] = dvoboj(['K', 'O']); napadni(S, k, o); krajPoteza(S);
  jednako([k.mp, k.napao, S.potez], [5, false, 2]);
});
test('udaljenost odgovara broju koraka po praznoj karti', () => {
  const S = novoStanje(['P......', '.......', '.......', '.......', '.......']), j = S.jedinice[0];
  for (const [x, y] of [[0, 0], [3, 2], [6, 4]]) {
    j.x = x; j.y = y; const { d } = putovi(S, j);
    d.forEach((c, i) => jednako(udaljenost(j, { x: i % 7, y: Math.floor(i / 7) }), c, `${x},${y} do ${i % 7},${Math.floor(i / 7)}:`));
  }
});
test('prednost ide u krug: konjica, strijelci, pješaštvo', () => {
  const j = vrsta => ({ vrsta });
  for (const [a, b] of [['konjanik', 'goblin'], ['strijelac', 'ork'], ['ork', 'konjanik'], ['goblin', 'pjesak'], ['pjesak', 'konjanik']]) jednako([prednost(j(a), j(b)), prednost(j(b), j(a))], [2, 0], a + ' i ' + b);
  jednako(prednost(j('pjesak'), j('ork')), 0);
});
test('strijelac gađa na 1 i 2 polja, dalje ne', () => {
  for (const [karta, smije] of [[['S', 'O'], true], [['S', '.', 'O'], true], [['S', '.', '.', 'O'], false], [['S', 'v', 'O'], true]]) {
    const S = novoStanje(karta); jednako(mozeNapasti(S, S.jedinice[0], S.jedinice[1]), smije, karta.join('/'));
  }
});
test('uzvraća samo tko dobacuje do napadača', () => {
  const uzvrat = (...karta) => { const S = novoStanje(karta); return izracun(S, S.jedinice[0], S.jedinice[1]).kontra; };
  jednako(uzvrat('S', '.', 'O'), 0, 'ork izdaleka'); istina(uzvrat('S', 'O') > 0, 'ork izbliza');
  istina(uzvrat('S', '.', 'G') > 0, 'goblin izdaleka'); istina(uzvrat('K', 'G') > 0, 'goblin izbliza');
});
test('pregled štete uvijek je jednak stvarnom ishodu', () => {
  let n = 0;
  for (const a of 'KPS') for (const b of 'OG') for (const t of ['trava', 'suma', 'brdo', 'kolci']) for (const hp of [3, 12]) for (const daleko of [0, 1]) {
    const S = novoStanje(daleko ? [a, '.', b] : [a, b]), [x, y] = S.jedinice;
    S.tereni[indeks(S, y.x, y.y)] = t; y.hp = hp;
    const r = izracun(S, x, y), hx = x.hp, e = napadni(S, x, y);
    if (!e) continue;
    n++; jednako([hx - x.hp, Math.max(0, hp - r.steta), y.hp === 0], [r.kontra, y.hp, r.pada], a + b + t);
  }
  istina(n > 50, 'premalo slučajeva');
});
test('goblin gađa s 2 polja da izbjegne uzvrat', () => {
  const S = novoStanje(['P', '.', '.', '.', 'G']), [p, g] = S.jedinice, e = krajPoteza(S);
  jednako(e.map(q => q.tip), ['hod', 'napad']); jednako([udaljenost(p, g), g.hp], [2, 12]);
});
test('neprijatelj radije ubija ranjenoga', () => {
  const S = novoStanje(['P.', 'OS', '..']), s = S.jedinice.find(j => j.vrsta === 'strijelac'); s.hp = 2;
  krajPoteza(S); istina(!S.jedinice.includes(s), 'strijelac je preživio');
});
/* igrač je ili nasumičan ili igra kao neprijatelj */
function odigrajBorbu(sjeme, pametan) {
  let r = sjeme; const sl = n => (r = (r * 16807) % 2147483647) % n;
  const S = novoStanje();
  while (!ishod(S) && S.potez < 80) {
    for (const j of S.jedinice.filter(q => q.strana === 'mi')) {
      if (j.hp <= 0 || ishod(S)) continue;
      if (pametan && (S.potez > 1 || sl(2))) { potezNeprijatelja(S, j); continue; }
      const kamo = doseg(S, j), p = kamo[sl(kamo.length || 1)];
      if (p && sl(3)) kreni(S, j, p.x, p.y);
      const m = S.jedinice.filter(q => mozeNapasti(S, j, q)); if (m.length) napadni(S, j, m[sl(m.length)]);
    }
    if (!ishod(S)) krajPoteza(S);
    for (const j of S.jedinice) istina(j.hp > 0 && j.hp <= VRSTE[j.vrsta].hp && j.mp >= 0 && VRSTE[j.vrsta].cijena[teren(S, j.x, j.y)], 'neispravna jedinica ' + JSON.stringify(j));
    istina(new Set(S.jedinice.map(j => indeks(S, j.x, j.y))).size === S.jedinice.length, 'dvije jedinice na istom polju');
  }
  istina(ishod(S), 'borba nije završila');
  return ishod(S);
}
test('borba na glavnoj karti uvijek završi, a stanje ostaje ispravno', () => {
  for (const pametan of [false, true]) {
    let pobjeda = 0;
    for (let i = 1; i <= 60; i++) if (odigrajBorbu(i * 7919, pametan) === 'pobjeda') pobjeda++;
    console.log(pametan ? 'igrač koji juriša:' : 'nasumični igrač:', pobjeda, 'pobjeda od 60');
  }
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
