'use strict';
/* Testovi pravila. Otvori testovi.html u pregledniku; ishod je i u konzoli. */
const TESTOVI = [];
const test = (ime, f) => TESTOVI.push([ime, f]);
function jednako(a, b, sto = '') {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(`${sto} očekivano ${y}, dobiveno ${x}`);
}
const istina = (a, sto) => { if (!a) throw new Error(sto); };
const naKartu = (...karta) => novoStanje({ karta });
const proba = (...karta) => { const S = naKartu(...karta); return [S, ...S.jedinice]; };
const cijenaDo = (S, j, x, y) => putovi(S, j).d[indeks(S, x, y)];
const vidiPolje = (S, x, y, strana = 'mi') => vidljivo(S, strana)[indeks(S, x, y)];

/* ---------- karta i kretanje ---------- */
test('susjedstvo je uzajamno, a udaljenost jednaka broju koraka', () => {
  const S = naKartu('P......', '.......', '.......', '.......', '.......'), j = S.jedinice[0];
  jednako([susjedi(S, 3, 2).length, susjedi(S, 0, 0).length], [6, 2]);
  for (const [x, y] of [[0, 0], [3, 2], [6, 4]]) {
    j.x = x; j.y = y; const { d } = putovi(S, j);
    d.forEach((c, i) => jednako(udaljenost(j, mjesto(S, i)), c, `${x},${y} do ${i}:`));
  }
});
test('cijene terena po jedinici', () => {
  const c = (j, t) => { const [S, q] = proba(j, t); const d = cijenaDo(S, q, 0, 1); return d === Infinity ? '-' : d; };
  jednako([...'cm.gsbvzpe'].map(t => c('T', t)), [1, 1, 2, 2, 4, 4, '-', '-', '-', 1], 'tenk');
  jednako([...'cm.gsbvzpe'].map(t => c('P', t)), [1, 1, 1, 1, 2, 2, 4, 1, '-', 1], 'pješadija');
  jednako([...'cm.gsbvzpe'].map(t => c('A', t)), [1, 1, 2, 2, 4, 4, '-', '-', '-', 1], 'topništvo');
  for (const z of 'LB') jednako([...'cm.gsbvzpe'].map(t => c(z, t)), Array(10).fill(1), 'avion');
});
test('tenk radije ide cestom nego kraćim putem', () => {
  const [S, t] = proba('Tc.', 's.c', '..c', '..c'), p = put(S, t, 0, 1);
  jednako(p.cijena, 4); const [A, a] = proba('T..', 's..', '...'); jednako(put(A, a, 0, 2).cijena <= 6, true);
});
test('polja puta su susjedna i zbroj cijena odgovara', () => {
  const S = novoStanje();
  for (const j of S.jedinice.slice(0, 7)) { const P = putovi(S, j); S.tereni.forEach((_, i) => {
    const m = mjesto(S, i), p = put(S, j, m.x, m.y, P); if (!p) return;
    let prije = j, c = 0;
    for (const q of p.polja) { jednako(udaljenost(prije, q), 1); c += VRSTE[j.vrsta].cijena[teren(S, q.x, q.y)]; prije = q; }
    jednako(c, p.cijena);
  }); }
});
test('kretanje troši MP, a nedopušten potez ništa ne mijenja', () => {
  const [S, t] = proba('T', '.', '.', '.', '.', '.'); kreni(S, t, 0, 2); jednako([t.y, t.mp, t.hodao], [2, 4, true]);
  const prije = JSON.stringify(S); for (const [x, y] of [[0, 2], [0, 5], [3, 3], [-1, 0]]) jednako(kreni(S, t, x, y), null); jednako(JSON.stringify(S), prije);
});
test('kroz svoje se prolazi, na njih se ne staje, a protivnik zatvara put', () => {
  const [S, p] = proba('P', 'T', '.'); jednako(put(S, p, 0, 1), null); jednako(put(S, p, 0, 2).cijena, 2);
  const [A, a] = proba('P', 'X', '.'); jednako([put(A, a, 0, 1), put(A, a, 0, 2)], [null, null]);
});
test('karta bitke je ispravna: tenk stiže svuda osim na neprohodno', () => {
  const S = novoStanje(); istina(BITKA.karta.every(r => r.length === 14), 'redak krive širine'); jednako([S.sirina, S.visina], [14, 13]);
  for (const t in TERENI) if (!['rov', 'zica', 'mine', 'uporiste'].includes(t)) istina(S.tereni.includes(t), 'nema terena ' + t);
  for (const j of S.jedinice) istina(VRSTE[j.vrsta].cijena[teren(S, j.x, j.y)], 'jedinica na neprohodnom ' + j.id);
  istina(new Set(S.jedinice.map(j => indeks(S, j.x, j.y))).size === S.jedinice.length, 'dvije jedinice na istom polju');
  for (const v of ['tenk', 'pjesadija']) { const j = S.jedinice.find(q => q.vrsta === v), { d } = putovi({ ...S, jedinice: [j] }, j); S.tereni.forEach((t, i) => jednako(d[i] < Infinity, !!VRSTE[v].cijena[t], `${v} ${i % 14},${Math.floor(i / 14)}:`)); }
});

/* ---------- borba ---------- */
/* šteta a na b kad b stoji na zadanom terenu */
const stetaNa = (a, b, t) => { const [S, x, y] = proba(a, b); S.tereni[1] = t; return steta(S, x, y); };
test('šteta ovisi o vrsti mete i njezinu zaklonu', () => {
  jednako(['polje', 'suma', 'brdo', 'grad'].map(t => stetaNa('T', 'Y', t)), [7, 5, 5, 4], 'tenk na pješadiju');
  jednako(['polje', 'suma', 'brdo', 'grad'].map(t => stetaNa('P', 'X', t)), [2, 4, 1, 5], 'pješadija na tenk');
  jednako(['polje', 'suma', 'grad'].map(t => stetaNa('T', 'X', t)), [5, 7, 8], 'tenk na tenk');
  jednako([stetaNa('A', 'Y', 'polje'), stetaNa('A', 'X', 'polje'), stetaNa('P', 'Y', 'rijeka'), stetaNa('P', 'Y', 'grad')], [7, 3, 6, 1]);
});
test('uzvrat je polovica naviše, a ubijeni ne uzvraća', () => {
  const [S, t, x] = proba('T', 'X'); let e = napadni(S, t, x); jednako([x.hp, t.hp, e.kontra], [15, 17, 3]);
  const [A, a, b] = proba('T', 'X'); b.hp = 5; e = napadni(A, a, b); jednako([e.kontra, a.hp, A.jedinice.length, ishod(A)], [0, 20, 1, 'pobjeda']);
});
test('napada se jednom po potezu, i napad završava kretanje', () => {
  const [S, t, x] = proba('T', 'X', '.'); napadni(S, t, x); jednako([t.mp, t.napao], [0, true]); jednako(napadni(S, t, x), null);
});
test('topništvo gađa na 2 i 3 polja, izbliza ne gađa i ne uzvraća', () => {
  const smije = (...k) => { const [S, a, b, c] = proba(...k); return mozeNapasti(S, a, c || b); };
  jednako([smije('A', 'Y'), smije('A', '.', '.', '.', 'Y')], [false, false]);
  const [S, a, y] = proba('AP', '..', 'Y.'); jednako(mozeNapasti(S, S.jedinice[0], S.jedinice[2]), true);
  const [B, t, z] = proba('T', 'Z'); jednako(izracun(B, t, z).kontra, 0);
});
test('topništvo gađa preko planine, ali samo ako metu vidi netko naš', () => {
  const S = naKartu('A..', 'p..', 'Y..'), [a, y] = S.jedinice; jednako(napadni(S, a, y), null, 'bez izviđača');
  S.jedinice.push({ ...a, id: 9, vrsta: 'pjesadija', x: 1, y: 2 }); istina(napadni(S, a, y), 's izviđačem');
});
test('topništvo ne gađa u potezu u kojem se kretalo, a sljedeći može', () => {
  const S = naKartu('A...', '....', '....', 'YP..'), [a, y] = S.jedinice; a.y = 0; istina(mozeNapasti(S, a, y), 'prije hoda');
  kreni(S, a, 1, 0); jednako(mozeNapasti(S, a, y), false); obnovi(S, 'mi'); istina(mozeNapasti(S, a, y), 'sljedeći potez');
});
test('pregled štete uvijek je jednak stvarnom ishodu', () => {
  let n = 0;
  for (const a of 'TPAOLB') for (const b of 'XYZNKM') for (const t of ['polje', 'suma', 'brdo', 'grad']) for (const hp of [3, 12]) for (const k of [0, 1]) {
    const S = k ? naKartu(a + '.', '..', b + 'P') : naKartu(a, b), x = S.jedinice[0], y = S.jedinice[1]; S.tereni[indeks(S, y.x, y.y)] = t; y.hp = hp;
    const r = izracun(S, x, y), h = x.hp, e = napadni(S, x, y); if (!e) continue;
    n++; jednako([h - x.hp, Math.max(0, hp - r.steta), !y.hp], [r.kontra, y.hp, r.pada]);
  }
  istina(n > 50, 'premalo slučajeva ' + n);
});

/* ---------- vid i magla ---------- */
test('vid: pješadija i tenk 3 polja, topništvo 1', () => {
  for (const [z, r] of [['P', 3], ['T', 3], ['A', 1]]) { const S = naKartu(z, '.', '.', '.', '.', '.'); jednako([vidiPolje(S, 0, r), vidiPolje(S, 0, r + 1)], [true, false], z); }
});
test('šuma, grad, brdo i planina zaklanjaju pogled; s brda se vidi preko svega osim planine', () => {
  for (const t of 'sgbp') { const S = naKartu('P', t, '.'); jednako([vidiPolje(S, 0, 1), vidiPolje(S, 0, 2)], [true, false], t); S.tereni = [...S.tereni]; S.tereni[0] = 'brdo'; jednako(vidiPolje(S, 0, 2), t !== 'p', 'brdo i ' + t); }
  for (const t of '.cmvz') istina(vidiPolje(naKartu('P', t, '.'), 0, 2), t);
});
test('s jednake visine vid je uzajaman', () => {
  const S = novoStanje(), polja = S.tereni.map((_, i) => mjesto(S, i)).filter(p => p.x < 9 && p.y < 9), oko = p => TERENI[teren(S, p.x, p.y)].oko || 0;
  for (const a of polja) for (const b of polja) if (oko(a) === oko(b) && udaljenost(a, b) < 5) jednako(cistaLinija(S, a, b), cistaLinija(S, b, a), JSON.stringify([a, b]));
});
test('magla ne odaje skrivenoga: hod završi zasjedom', () => {
  const [S, p, y] = proba('P', '.', '.', '.', '.', 'Y'); p.mp = 9; istina(!vidiJedinicu(S, 'mi', y), 'vidi se'); jednako(put(S, p, 0, 5).cijena, 5);
  const e = kreni(S, p, 0, 5); jednako([p.y, p.mp, e.zasjeda], [4, 5, y.id]);
});

/* ---------- avioni ---------- */
test('tko koga može gađati u zraku i na aerodromu', () => {
  const moze = (a, b, t = 'polje') => { const [S, x, y] = proba(a, b); S.tereni[1] = t; return mozeNapasti(S, x, y); };
  jednako([...'TPOLB'].map(a => moze(a, 'M')), [false, true, true, true, false], 'u zraku');
  jednako([...'TPOLB'].map(a => moze(a, 'M', 'aerodrom')), [true, true, false, true, true], 'na aerodromu');
  jednako([...'XYZNKM'].map(b => moze('O', b)), [false, false, false, false, true, true], 'protuzračna');
});
test('šteta u zraku ne ovisi o terenu ispod aviona', () => {
  jednako(['polje', 'suma', 'grad', 'rijeka', 'planina'].map(t => stetaNa('O', 'M', t)), [8, 8, 8, 8, 8]);
  jednako([stetaNa('L', 'M', 'polje'), stetaNa('L', 'K', 'polje'), stetaNa('P', 'M', 'polje'), stetaNa('B', 'X', 'polje'), stetaNa('B', 'X', 'grad'), stetaNa('B', 'Y', 'grad')], [6, 5, 2, 8, 11, 3]);
});
test('avion prolazi preko kopna, a kopno ispod aviona, ali ne staju na isto polje', () => {
  const [S, l] = proba('L', 'X', '.'); jednako([put(S, l, 0, 1), put(S, l, 0, 2).cijena], [null, 2]);
  const [A, t] = proba('T', 'K', '.'); jednako([put(A, t, 0, 1), put(A, t, 0, 2).cijena], [null, 4]);
  const [B, b] = proba('B', 'K', '.'); jednako(put(B, b, 0, 2), null, 'protivnički avion zatvara put');
});
test('avion vidi preko zaklona, a na aerodromu samo sa zemlje', () => {
  const S = naKartu('L', 'p', '.', '.', '.', '.'); jednako([vidiPolje(S, 0, 4), vidiPolje(S, 0, 5)], [true, false]);
  const A = naKartu('L', 'p', '.'); A.tereni[0] = 'aerodrom'; jednako(vidiPolje(A, 0, 2), false);
});
test('avion u zraku vidi se i iza planine, a prizemljen ne', () => {
  const [S, p, k] = proba('P', 'p', 'K'); jednako(vidiJedinicu(S, 'mi', k), true);
  const [A, q, m] = proba('P', 'p', 'K'); A.tereni[2] = 'aerodrom'; jednako(vidiJedinicu(A, 'mi', m), false);
});
test('let na skriveno zauzeto polje staje na zadnjem slobodnom', () => {
  const [S, l, y1] = proba('L', '.', '.', '.', 'Y', 'Y'); istina(vidiJedinicu(S, 'mi', y1), 'prvi se vidi');
  const e = kreni(S, l, 0, 5); jednako([l.y, e.zasjeda, l.mp], [3, S.jedinice[2].id, 9]);
});
test('protuzračna obrana uzvraća za druge, i kad je meta uništena', () => {
  const S = naKartu('BY', '.N'), [b, y, n] = S.jedinice; istina(udaljenost(b, n) <= 2, 'domet'); let r = izracun(S, b, y); jednako([r.steta, r.kontra, r.uzvraca], [6, 4, n.id]);
  y.hp = 2; r = izracun(S, b, y); jednako([r.pada, r.kontra], [true, 4]); napadni(S, b, y); jednako([b.hp, S.jedinice.length], [10, 2]);
  const D = naKartu('BY.', '...', '...', '.N.'); jednako(izracun(D, ...D.jedinice).kontra, 1, 'izvan dometa uzvraća samo pješadija');
});
test('procjena izdaleka ne odaje protuzračnu obranu u magli, a na mjestu napada je točna', () => {
  const S = naKartu('B', '.', '.', '.', 'X', '.'), [b, x] = S.jedinice, z = { ...x, id: 9, vrsta: 'protuzracna', hp: 12, y: 5 }; S.jedinice.push(z);
  jednako(izracun(S, { ...b, y: 3 }, x).kontra, 0, 'izdaleka'); istina(kreni(S, b, 0, 3), 'let'); jednako(izracun(S, b, x).kontra, 4, 'na mjestu');
});
test('zaliha se troši napadom, a puni na aerodromu uz popravak', () => {
  const [S, b, x] = proba('B', 'X', '.', '.', '.', '.', '.', '.'); x.cuva = true;
  napadni(S, b, x); jednako(b.zaliha, 1); obnovi(S, 'mi'); jednako(b.zaliha, 1, 'u zraku se ne puni');
  b.zaliha = 0; b.hp = 3; jednako(mozeNapasti(S, b, x), false, 'bez zalihe'); b.y = 7; S.tereni[7] = 'aerodrom'; S.vlasnik[7] = 'mi';
  jednako(krajPoteza(S), [{ tip: 'opskrba', tko: [b.id] }]); jednako([b.zaliha, b.hp], [2, 8]);
});
test('prizemljen ili prazan avion ne napada i ne uzvraća', () => {
  const [S, l, k] = proba('L', 'K'); istina(izracun(S, l, k).kontra > 0, 'uzvrat'); k.zaliha = 0; jednako(izracun(S, l, k).kontra, 0);
  k.zaliha = 3; S.tereni[1] = 'aerodrom'; jednako(izracun(S, l, k).kontra, 0); S.tereni[1] = 'polje'; S.tereni[0] = 'aerodrom'; jednako(mozeNapasti(S, l, k), false);
});
test('gubi tko ostane bez kopnenih jedinica', () => {
  jednako([ishod(naKartu('PK')), ishod(naKartu('LX')), ishod(naKartu('PX'))], ['pobjeda', 'poraz', '']);
});
test('neprijateljski bombarder napada iz daljine, a prazan ide na aerodrom', () => {
  const S = naKartu('T', '.', '.', '.', 'M', '.', '.', '.'), m = S.jedinice[1]; S.jedinice.push({ ...m, id: 9, vrsta: 'pjesadija', hp: 20, x: 0, y: 7, cuva: true, zaliha: undefined }); S.tereni[6] = 'aerodrom'; S.vlasnik[6] = 'oni';
  jednako(potezNeprijatelja(S, m).map(e => e.tip), ['hod', 'napad']); m.zaliha = 0; obnovi(S, 'oni'); jednako(potezNeprijatelja(S, m).map(e => e.tip), ['hod']); jednako(m.y, 6);
  obnovi(S, 'oni'); jednako(m.zaliha, 2);
});

/* ---------- novac, zauzimanje i kupnja ---------- */
test('zgradu zauzima samo pješadija koja na njoj stane', () => {
  for (const z of 'gfe') { const [S, p] = proba('P', z, '.'); jednako([kreni(S, p, 0, 1).zauzeo, S.vlasnik[1]], [1, 'mi'], z); }
  for (const j of 'TAOL') { const [S, q] = proba(j, 'g', '.'); kreni(S, q, 0, 1); jednako(S.vlasnik, {}, j); }
  const [S, p] = proba('P', 'g', '.'); kreni(S, p, 0, 2); jednako(S.vlasnik, {}, 'samo prolazi');
  const [A, a] = proba('P', 'g'); A.vlasnik[1] = 'oni'; kreni(A, a, 0, 1); jednako([A.vlasnik[1], prihod(A, 'oni')], ['mi', 0], 'oteto');
});
test('prihod dolazi na početku poteza i ovisi o zgradama', () => {
  const S = novoStanje({ karta: ['Pgfe', 'gg.X'], vlasnik: { mi: [[1, 0], [2, 0], [3, 0]], oni: [[0, 1]] } }); S.jedinice[1].cuva = true;
  jednako([prihod(S, 'mi'), prihod(S, 'oni')], [20, 10]); krajPoteza(S); jednako(S.novac, { mi: 20, oni: 10 });
});
test('kupnja: prava zgrada, vlasnik, novac i prazno polje', () => {
  const S = novoStanje({ karta: ['fe', '.X'], vlasnik: { mi: [[0, 0], [1, 0]] }, novac: { mi: 250 } });
  jednako([kupi(S, 'mi', 'lovac', 0), kupi(S, 'mi', 'tenk', 1), kupi(S, 'oni', 'tenk', 0), kupi(S, 'mi', 'tenk', 2)], [null, null, null, null]); jednako(S.novac.mi, 250);
  const e = kupi(S, 'mi', 'tenk', 0), t = S.jedinice.find(j => j.id === e.tko); jednako([S.novac.mi, t.x, t.y, mozeDalje(S, t), smijePucati(t)], [150, 0, 0, false, false]);
  jednako(kupi(S, 'mi', 'pjesadija', 0), null, 'zauzeto'); istina(kupi(S, 'mi', 'bombarder', 1), 'avion'); jednako(kupi(S, 'mi', 'lovac', 1), null, 'nema novca');
  obnovi(S, 'mi'); istina(mozeDalje(S, t) && smijePucati(t), 'idući potez igra');
});
test('kupljena jedinica nikad ne dobije tuđi id', () => {
  const S = novoStanje({ karta: ['fTX'], vlasnik: { mi: [[0, 0]] }, novac: { mi: 500 } }); S.jedinice[0].hp = 0; S.jedinice = S.jedinice.filter(j => j.hp);
  kupi(S, 'mi', 'tenk', 0); jednako(S.jedinice.map(j => j.id), [2, 3]);
});
test('avion se ne opskrbljuje na tuđem aerodromu', () => {
  const [S, b] = proba('B', '.', '.'); S.tereni[0] = 'aerodrom'; b.zaliha = 0; S.vlasnik[0] = 'oni'; jednako([obnovi(S, 'mi').length, b.zaliha], [0, 0]);
});
test('tko ima tvornicu, još nije izgubio', () => {
  const S = naKartu('Pf'); S.vlasnik[1] = 'oni'; jednako(ishod(S), ''); kreni(S, S.jedinice[0], 1, 0); jednako(ishod(S), 'pobjeda');
});
test('neprijatelj zauzima i kupuje', () => {
  const S = novoStanje({ karta: ['fg.Y....', '........', '.......P'], vlasnik: { oni: [[0, 0]] }, novac: { oni: 30 } }); S.jedinice[1].cuva = true;
  const e = krajPoteza(S); jednako([S.vlasnik[1], e.at(-1).tip, S.novac.oni, S.jedinice.at(-1).vrsta], ['oni', 'kupnja', 0, 'pjesadija']);
});

/* ---------- misije ---------- */
test('sve su misije ispravno složene', () => {
  for (const m of MISIJE) {
    const S = novoStanje(m), w = m.karta[0].length; istina(m.karta.every(r => r.length === w), m.id + ': redak krive širine'); istina(S.tereni.every(t => TERENI[t]), m.id + ': nepoznat znak');
    for (const j of S.jedinice) istina(naKarti(S, j.x, j.y) && VRSTE[j.vrsta].cijena[teren(S, j.x, j.y)], `${m.id}: ${j.vrsta} na ${j.x},${j.y}`);
    istina(new Set(S.jedinice.map(j => indeks(S, j.x, j.y))).size === S.jedinice.length, m.id + ': dvije jedinice na istom polju');
    for (const i of [...Object.keys(S.vlasnik), ...S.cilj.zauzmi || [], ...S.cilj.drzi || []]) istina(S.tereni[i] in PRIHOD, `${m.id}: ${i} nije zgrada`);
    for (const k in m.imena || {}) istina(teren(S, ...k.split(',').map(Number)) in PRIHOD, m.id + ': ime izvan zgrade ' + k);
    for (const d of S.dolasci) for (const [v, , x, y] of d.jedinice) istina(VRSTE[v] && naKarti(S, x, y) && d.potez <= (S.cilj.rok || 99), `${m.id}: dolazak ${v}`);
    jednako(ishod(S), '', m.id); istina(m.uvod.length && m.zadatak, m.id + ': nema uvoda');
  }
  istina(new Set(MISIJE.map(m => m.id)).size === MISIJE.length, 'isti id');
});
test('kampanja ima 20 misija po redu, a tekst zadatka odgovara cilju', () => {
  jednako(KAMPANJA.map(m => m.id), Array.from({ length: 20 }, (_, i) => `k${i + 1}`)); jednako(CINOVI.length * 5, KAMPANJA.length);
  for (const m of KAMPANJA) {
    const c = m.cilj || {}, rok = m.zadatak.match(/(\d+)\. potez/), broj = m.zadatak.match(/Uništi (\d+)/);
    jednako([rok ? +rok[1] : 0, broj ? +broj[1] : 0], [c.rok || 0, c.unisti || 0], m.id); istina(m.kratko && m.nakon.length, m.id + ': nema opisa');
    if (c.unisti) istina(m.jedinice.filter(j => j[1] === 'oni').length > c.unisti, m.id + ': premalo neprijatelja za cilj');
  }
});
test('spremljeno stanje igra jednako kao i izvorno', () => {
  for (const m of MISIJE) { const S = novoStanje(m); krajPoteza(S); const T = JSON.parse(JSON.stringify(S)); for (let i = 0; i < 4; i++) { krajPoteza(S); krajPoteza(T); } jednako(T, JSON.parse(JSON.stringify(S)), m.id); }
});
test('žica zaustavlja pješadiju dok je tenk ne pregazi', () => {
  const S = naKartu('P.', 'xx', '..'), p = S.jedinice[0]; jednako(put(S, p, 0, 2), null);
  S.jedinice.push({ ...p, id: 9, vrsta: 'mark4', x: 1, y: 0 }); istina(kreni(S, S.jedinice[1], 1, 1).gazi, 'gazi'); jednako(S.tereni[indeks(S, 1, 1)], 'polje'); kreni(S, S.jedinice[1], 1, 2);
  istina(kreni(S, p, 1, 1), 'prolaz');
});
test('rov štiti pješadiju, a A7V ne može preko njega', () => {
  jednako([stetaNa('T', 'Y', 'polje'), stetaNa('T', 'Y', 'rov')], [7, 4]); const [S, t] = proba('T', 'r', '.'); t.vrsta = 'a7v'; jednako(put(S, t, 0, 1), null); t.vrsta = 'mark4'; jednako(put(S, t, 0, 2).cijena, 3);
});
test('mine zaustavljaju tenk, a pješadija ih čisti cijeli potez', () => {
  const S = naKartu('P.', 'nn', '..'), p = S.jedinice[0], t = { ...p, id: 9, vrsta: 'sherman', x: 1, y: 0, mp: 8 }; S.jedinice.push(t); jednako(put(S, t, 1, 2), null, 'tenk');
  istina(kreni(S, p, 0, 1).gazi, 'čisti'); jednako([p.mp, S.tereni[2], S.tereni[3]], [0, 'polje', 'mine']); obnovi(S, 'mi'); kreni(S, p, 0, 2); istina(put(S, t, 0, 1), 'prolaz');
});
test('Flak 88 gađa avione i tenkove do 3 polja, ali samo uz čistu liniju', () => {
  const moze = (z, t) => { const [S, b] = proba(z, t, '.', '.'); S.jedinice.push({ ...b, id: 9, strana: 'oni', vrsta: 'flak88', y: 3, hp: 12 }); return [dobacuje(S, S.jedinice[1], b), izracun(S, S.jedinice[1], b).steta]; };
  jednako(moze('T', '.'), [true, 8]); jednako(moze('T', 's')[0], false); jednako(moze('B', 's'), [true, 8]);
});
test('cilj uništi broji i one koji padnu u uzvratu', () => {
  const S = novoStanje({ karta: ['TX', '.X'], cilj: { unisti: 2, rok: 5 } }), [t, a, b] = S.jedinice; a.hp = 1; napadni(S, t, a); jednako([S.unisteno, ishod(S)], [1, '']);
  b.hp = 1; b.x = 1; b.y = 0; jednako([!!napadni(S, b, t), S.unisteno, ishod(S)], [true, 2, 'pobjeda']);
});
test('ciljevi: zauzmi do roka i drži na kraju roka', () => {
  const m = (cilj, vlasnik) => novoStanje({ karta: ['Pg..X'], cilj, vlasnik });
  let S = m({ zauzmi: [[1, 0]], rok: 3 }); S.potez = 3; jednako(ishod(S), ''); S.potez = 4; jednako(ishod(S), 'poraz'); S.potez = 3; kreni(S, S.jedinice[0], 1, 0); jednako(ishod(S), 'pobjeda');
  S = m({ drzi: [[1, 0]], rok: 3 }, { oni: [[1, 0]] }); S.potez = 3; jednako(ishod(S), ''); S.potez = 4; jednako(ishod(S), 'poraz'); S.vlasnik[1] = 'mi'; jednako(ishod(S), 'pobjeda');
});
test('pojačanje stiže u svom potezu, a zauzeto polje zaobiđe', () => {
  const S = novoStanje({ karta: ['P..', '...', '..Y'], dolasci: [{ potez: 2, jedinice: [['tenk', 'mi', 0, 0]] }] }); S.jedinice[1].cuva = true;
  jednako(krajPoteza(S).at(-1).tip, 'dolazak'); const t = S.jedinice.at(-1); jednako([t.vrsta, udaljenost(t, S.jedinice[0]), t.mp], ['tenk', 1, 8]); krajPoteza(S); jednako(S.jedinice.length, 3);
});

/* ---------- neprijatelj ---------- */
test('neprijatelj ne reagira na onoga koga ne vidi', () => {
  const [S] = proba('P', '.', 's', '.', 'Y'); jednako(krajPoteza(S), []);
});
test('tenk se primakne i napadne, a topništvo gađa s mjesta', () => {
  const [S, p, x] = proba('P', '.', '.', 'X'); jednako(krajPoteza(S).map(e => e.tip), ['hod', 'napad']); jednako([udaljenost(p, x), p.hp], [1, 13]);
  const [A, a, z] = proba('P.', '..', '.Y', 'Z.'); jednako(potezNeprijatelja(A, A.jedinice.find(j => j.vrsta === 'topnistvo')).map(e => e.tip), ['napad']);
});
test('stražar ne napušta svoje mjesto', () => {
  const [S, p, y] = proba('P', '.', '.', 'Y'); y.cuva = true; jednako(krajPoteza(S), []); jednako(y.y, 3);
});
test('neprijatelj ne napada na svoju štetu, a ranjenoga dokrajči', () => {
  const S = naKartu('P', 'Y'); S.tereni[0] = 'grad'; jednako(izracun(S, S.jedinice[1], S.jedinice[0]).steta, 1); jednako(krajPoteza(S), []);
  S.jedinice[0].hp = 1; krajPoteza(S); jednako(ishod(S), 'poraz');
});

test('uz juri neprijatelj kreće i prema onome koga ne vidi', () => {
  const karta = ['P.......', '........', '.......X'], ide = juri => { const S = novoStanje({ karta, juri }); krajPoteza(S); return udaljenost(...S.jedinice); };
  istina(ide([0, 0]) < ide(undefined), 'nije krenuo'); jednako(ide(undefined), udaljenost({ x: 0, y: 0 }, { x: 7, y: 2 }));
});

/* igra kao neprijatelj, ali ne čeka na mjestu kad nikoga ne vidi, nego ide prema protivniku kao što bi čovjek prema cilju */
function potezIgraca(S, j) {
  if (potezNeprijatelja(S, j).length || j.cuva || avion(j) || VRSTE[j.vrsta].stiti || ishod(S)) return;
  const d = p => Math.min(...S.jedinice.filter(q => q.strana !== j.strana).map(q => Math.max(VRSTE[j.vrsta].domet[1], udaljenost(p, q)))), p = doseg(S, j).sort((a, b) => d(a) - d(b))[0];
  if (p && d(p) < d(j)) kreni(S, j, p.x, p.y);
}
/* igrač je ili nasumičan ili igra po pravilima iznad */
function odigrajBitku(sjeme, pametan, bitka = BITKA) {
  let r = sjeme; const sl = n => (r = (r * 16807) % 2147483647) % n, S = novoStanje(bitka);
  while (!ishod(S) && S.potez < 60) {
    for (const j of S.jedinice.filter(q => q.strana === 'mi')) {
      if (j.hp <= 0 || ishod(S)) continue;
      if (pametan && (S.potez > 1 || sl(2))) { potezIgraca(S, j); continue; }
      const kamo = doseg(S, j), p = kamo[sl(kamo.length || 1)]; if (p && sl(3)) kreni(S, j, p.x, p.y);
      const m = S.jedinice.filter(q => mozeNapasti(S, j, q)); if (m.length) napadni(S, j, m[sl(m.length)]);
    }
    if (!ishod(S) && pametan) nabava(S, 'mi');
    if (!ishod(S)) krajPoteza(S);
    istina(S.novac.mi >= 0 && S.novac.oni >= 0, 'novac ispod nule');
    for (const j of S.jedinice) istina(j.hp > 0 && j.hp <= VRSTE[j.vrsta].hp && j.mp >= 0 && VRSTE[j.vrsta].cijena[teren(S, j.x, j.y)], 'neispravna jedinica ' + JSON.stringify(j));
    istina(new Set(S.jedinice.map(j => indeks(S, j.x, j.y))).size === S.jedinice.length, 'dvije jedinice na istom polju');
  }
  return [ishod(S), S.potez];
}
function omjer(pametan, bitka, n = 20) {
  const o = { pobjeda: 0, poraz: 0, '': 0 }; let p = 0;
  for (let i = 1; i <= n; i++) { const [k, t] = odigrajBitku(i * 7919, pametan, bitka); o[k]++; p += t; }
  return { pobjeda: o.pobjeda, poraz: o.poraz, neodluceno: o[''], poteza: Math.round(p / n) };
}
test('cijela bitka ostaje ispravna i s nasumičnim i s jurišnim igračem', () => {
  console.log('nasumični igrač:', JSON.stringify(omjer(false, BITKA)));
  const o = omjer(true, BITKA); console.log('igrač koji juriša:', JSON.stringify(o)); istina(o.neodluceno < 6, 'previše bitaka bez kraja');
});

test('misije se mogu odigrati do kraja', () => {
  for (const m of MISIJE) if (m.id !== 'slobodna') {
    /* juriš, nasumično i juriš uz posadu u gradu koji treba držati */
    const posada = { ...m, jedinice: m.jedinice.map(j => (m.cilj?.drzi || []).some(p => p[0] === j[2] && p[1] === j[3]) ? [...j.slice(0, 4), true] : j) };
    const o = [omjer(true, m, 10), omjer(false, m, 10), omjer(true, posada, 10)].map(q => q.pobjeda); console.log(m.id, 'pobjeda od 10:', o.join(', ')); istina(Math.max(...o) > 2, `${m.id}: premalo pobjeda ${o}`);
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
