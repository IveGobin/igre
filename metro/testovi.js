'use strict';
/* Testovi pravila. Otvori testovi.html u pregledniku. */
const TESTOVI = [];
const test = (ime, f) => TESTOVI.push([ime, f]);
function jednako(a, b, sto = '') {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(`${sto} očekivano ${y}, dobiveno ${x}`);
}
const istina = (a, sto) => { if (!a) throw new Error(sto); };

/* Mala stanica za testove; preživjeli bez svoje brojke miču se s karte. Osvijetljena je i poznata. */
function proba(...karta) { return probaU(1, ...karta); }
/* ista takva, ali u mraku i s ugašenim svjetiljkama */
function mrak(...karta) { return probaU(0, ...karta); }
function probaU(rasvjeta, ...karta) {
  STANICE.proba = { ime: 'Proba', natpisi: [], rasvjeta, karta };
  const S = novoStanje('proba', 1);
  S.ljudi = S.ljudi.filter(o => o.x !== undefined);
  if (rasvjeta) S.znano.fill(1); else { for (const o of S.ljudi) o.svjetiljka = false; S.znano.fill(0); zapamti(S); }
  return S;
}
const cijenaDo = (S, x, y) => dohvat(S, S.ljudi[0]).d[indeks(S, x, y)];

test('ravan korak košta 1, dijagonalan 1,5', () => {
  const S = proba('#####', '#1..#', '#...#', '#####');
  jednako(cijenaDo(S, 2, 1), 1);
  jednako(cijenaDo(S, 2, 2), 1.5);
  jednako(cijenaDo(S, 3, 2), 2.5);
});
test('dijagonala ne prolazi oko ugla zida, stupa ni sanduka', () => {
  for (const z of '#oxv') jednako(cijenaDo(proba('####', `#1${z}#`, '#..#', '####'), 2, 2), 2, z);
});
test('put zaobilazi zid i najjeftiniji je', () => {
  const S = proba('#######', '#1.#..#', '#..#..#', '#.....#', '#######');
  const p = planKretanja(S, S.ljudi[0], 5, 1);
  jednako(p.cijena, 7);
  istina(p.put.every(k => prolazno(S, k.x, k.y)), 'put ide kroz zid');
  jednako([p.put.at(-1).x, p.put.at(-1).y], [5, 1]);
});
test('iza zatvorenih vrata nema puta, kroz otvorena ima', () => {
  jednako(cijenaDo(proba('#####', '#1+.#', '#####'), 3, 1), Infinity);
  jednako(cijenaDo(proba('#####', '#1/.#', '#####'), 3, 1), 2);
});
test('kroz drugog preživjelog se ne prolazi', () => {
  const S = proba('#####', '#12.#', '#####');
  jednako(cijenaDo(S, 3, 1), Infinity);
  jednako(izvedi(S, { tip: 'kreni', tko: 'kata', x: 2, y: 1 }), null);
});
test('kretanje troši bodove i javlja svaki korak', () => {
  const S = proba('######', '#1...#', '######'), d = izvedi(S, { tip: 'kreni', tko: 'kata', x: 4, y: 1 });
  jednako(d.map(e => e.ab), [9, 8, 7]);
  jednako([S.ljudi[0].x, S.ljudi[0].ab], [4, 7]);
});
test('točno dovoljno bodova je dovoljno, pola boda manje nije', () => {
  const S = proba('#####', '#1..#', '#...#', '#####'), o = S.ljudi[0];
  o.ab = 2; const prije = JSON.stringify(S);
  jednako(izvedi(S, { tip: 'kreni', tko: 'kata', x: 3, y: 2 }), null);
  jednako(JSON.stringify(S), prije, 'odbijena naredba je promijenila stanje:');
  o.ab = 2.5;
  istina(izvedi(S, { tip: 'kreni', tko: 'kata', x: 3, y: 2 }), 'kretanje je odbijeno');
  jednako(o.ab, 0);
});
test('nepoznata osoba, nepoznata naredba i polje izvan karte se odbijaju', () => {
  const S = proba('####', '#1.#', '####');
  for (const n of [{ tip: 'kreni', tko: 'nitko', x: 2, y: 1 }, { tip: 'leti', tko: 'kata', x: 2, y: 1 },
    { tip: 'kreni', tko: 'kata', x: -1, y: 1 }, { tip: 'vrata', tko: 'kata', x: 99, y: 1 }, { tip: 'kreni', tko: 'kata', x: 1, y: 1 }])
    jednako(izvedi(S, n), null);
});
test('otvaranje i zatvaranje vrata košta po 1', () => {
  const S = proba('#####', '#1+.#', '#####'), n = { tip: 'vrata', tko: 'kata', x: 2, y: 1 };
  izvedi(S, n); jednako([polje(S, 2, 1), S.ljudi[0].ab], ['/', 9]);
  izvedi(S, n); jednako([polje(S, 2, 1), S.ljudi[0].ab], ['+', 8]);
});
test('do udaljenih vrata se prvo dođe, a cijena je zbroj', () => {
  const S = proba('#######', '#1..+.#', '#######'), p = planVrata(S, S.ljudi[0], 4, 1);
  jednako([p.cijena, p.put.length], [3, 2]);
  izvedi(S, { tip: 'vrata', tko: 'kata', x: 4, y: 1 });
  jednako([S.ljudi[0].x, S.ljudi[0].ab, polje(S, 4, 1)], [3, 7, '/']);
});
test('vrata se ne zatvaraju dok netko stoji na pragu', () => {
  const S = proba('#####', '#1/.#', '#####');
  S.ljudi.push({ id: 'ive', x: 2, y: 1, zdravlje: 10, ab: 10 });
  jednako(planVrata(S, S.ljudi[0], 2, 1).razlog, 'zauzeto');
  jednako(izvedi(S, { tip: 'vrata', tko: 'kata', x: 2, y: 1 }), null);
  jednako(izvedi(S, { tip: 'vrata', tko: 'ive', x: 2, y: 1 }), null);
});
test('kraj poteza vraća sve bodove, neiskorišteni se ne prenose', () => {
  const S = proba('#####', '#12.#', '#####');
  S.ljudi[0].ab = 0; S.ljudi[1].ab = 6.5;
  izvedi(S, { tip: 'kraj' });
  jednako([S.potez, ...S.ljudi.map(o => o.ab)], [2, 10, 10]);
});
test('isto sjeme daje isti niz brojeva, i nakon spremanja', () => {
  const a = { rng: 42 }, b = { rng: 42 };
  const nizA = Array.from({ length: 5 }, () => slucajno(a)), nizB = Array.from({ length: 5 }, () => slucajno(b));
  jednako(nizA, nizB);
  istina(nizA.every(v => v >= 0 && v < 1) && new Set(nizA).size === 5, 'brojevi nisu dobri');
  jednako(slucajno(JSON.parse(JSON.stringify(a))), slucajno(b));
  istina(slucajno({ rng: 43 }) !== nizA[0], 'različito sjeme daje isti broj');
});
test('iste naredbe daju isto stanje, i kad se igra usput spremi', () => {
  const naredbe = [['kata', 8, 8], ['ive', 9, 6], ['moira', 5, 10], ['ante', 7, 10]].map(([tko, x, y]) => ({ tip: 'kreni', tko, x, y }));
  naredbe.push({ tip: 'kraj' }, { tip: 'vrata', tko: 'moira', x: 5, y: 11 }, { tip: 'kraj' });
  const A = novoStanje('ciglana', 7); let B = novoStanje('ciglana', 7);
  for (const n of naredbe) {
    istina(izvedi(A, n), 'naredba odbijena: ' + JSON.stringify(n));
    izvedi(B, n); B = JSON.parse(JSON.stringify(B));
  }
  jednako(B, A);
});

/* ---------- borba ---------- */
const napad = (vrsta, tko = 'kata', meta = 'n1') => ({ tip: 'napad', vrsta, tko, meta });
const planN = (S, vrsta = 'brzi') => planNapada(S, S.ljudi[0], S.neprijatelji[0], vrsta);
/* Prvo sjeme za koje uvjet vrijedi nakon naredbe; pravila su određena sjemenom pa je test uvijek isti */
function uzSjeme(napravi, n, uvjet) {
  for (let i = 1; i < 500; i++) { const S = napravi(); S.rng = i; const d = izvedi(S, n); if (d && uvjet(d, S)) return { S, d }; }
  throw new Error('nijedno sjeme ne daje traženi ishod');
}
const zadano = (a, b, sto) => istina(Math.abs(a - b) < 1e-9, `${sto}: ${a} umjesto ${b}`);

test('pogled ne prolazi kroz zid, stup ni zatvorena vrata, a kroz otvorena i preko sanduka prolazi', () => {
  for (const [z, vidi] of [['#', 0], ['=', 0], ['o', 0], ['+', 0], ['/', 1], ['x', 1], ['b', 1], ['v', 1]])
    jednako(!!linija(proba('#######', `#1.${z}.P#`, '#######'), { x: 1, y: 1 }, { x: 5, y: 1 }), !!vidi, z);
});
test('tko vidi, taj je i viđen: pogled je jednak u oba smjera na cijeloj Ciglani', () => {
  const S = novoStanje('ciglana', 1), slobodna = [];
  S.polja.forEach((z, i) => { if (POLJA[z].prolaz && i % 7 === 0) slobodna.push({ x: i % S.sirina, y: i / S.sirina | 0 }); });
  let vidi = 0;
  for (const a of slobodna) for (const b of slobodna) {
    if (a.y * 99 + a.x >= b.y * 99 + b.x || udaljenost(a, b) > 12) continue;
    const p = !!linija(S, a, b); vidi += p;
    jednako(!!linija(S, b, a), p, JSON.stringify([a, b]));
  }
  istina(vidi > 50, 'premalo parova za provjeru');
});
test('iza ugla se može nagnuti, ali se ne vidi kroz dodir dvaju zidova', () => {
  istina(linija(proba('########', '#1o....#', '#......#', '#......#', '########'), { x: 1, y: 1 }, { x: 6, y: 3 }), 'nagib oko stupa ne radi');
  jednako(linija(proba('####', '#1##', '##.#', '####'), { x: 1, y: 1 }, { x: 2, y: 2 }), null);
});
test('vjerojatnost je zbroj cilja, oružja, vrste hica i udaljenosti', () => {
  const S = proba('############', '#1.......P.#', '############'), v = ORUZJA.pistolj, u = 8;
  zadano(planN(S).sansa, PREZIVJELI[0].cilj + v.tocnost - (u - v.bliz) * v.pad, 'brzi');
  zadano(planN(S, 'ciljani').sansa, planN(S).sansa + BALANS.gadjanje.ciljani, 'ciljani');
  zadano(planN(S).stavke.reduce((a, [, x]) => a + x, 0), planN(S).sansa, 'zbroj stavki');
});
test('vjerojatnost ostaje između 5 i 95', () => {
  const S = proba('#####', '#1P.#', '#####');
  const cilj = PREZIVJELI[0].cilj;
  try { PREZIVJELI[0].cilj = 200; jednako(planN(S).sansa, 95); PREZIVJELI[0].cilj = -50; jednako(planN(S).sansa, 5); }
  finally { PREZIVJELI[0].cilj = cilj; }
});
test('poluzaklon oduzima 20, puni 40', () => {
  const cisto = planN(proba('#######', '#1...P#', '#######')).sansa;
  jednako(cisto - planN(proba('#######', '#1..xP#', '#######')).sansa, 20);
  const S = proba('########', '#1.....#', '#....o.#', '#....P.#', '########'), T = proba('########', '#1.....#', '#......#', '#....P.#', '########');
  S.ljudi[0].x = T.ljudi[0].x = 3;                  // strijelac gore lijevo, stup iznad mete
  jednako(planN(T).sansa - planN(S).sansa, 40);
});
test('zaklon vrijedi samo sa svoje strane', () => {
  const S = proba('#######', '#..xP.#', '#######'), m = { x: 4, y: 1 };
  jednako([zaklon(S, m, { x: 1, y: 1 }), zaklon(S, m, { x: 5, y: 1 })], ['pola', null]);
  jednako(zaklon(proba('#####', '#.x.#', '#.P.#', '#####'), { x: 2, y: 2 }, { x: 1, y: 2 }), null);
});
test('hitac troši bodove i metak, a pogodak skida štetu iz raspona', () => {
  const nova = () => proba('#######', '#1...P#', '#######');
  const { S, d } = uzSjeme(nova, napad('brzi'), d => d[0].pogodak), [a, b] = ORUZJA.pistolj.steta;
  jednako([S.ljudi[0].ab, S.ljudi[0].metaka], [6, 7]);
  const skinuto = NEPRIJATELJI.puzavac.zdravlje - S.neprijatelji[0].zdravlje;
  istina(skinuto >= a && skinuto <= b && d.find(e => e.tip === 'steta').kolicina === skinuto, 'šteta ' + skinuto);
  jednako(uzSjeme(nova, napad('ciljani'), () => true).S.ljudi[0].ab, 4);
});
test('učestalost pogodaka odgovara prikazanoj vjerojatnosti', () => {
  const S = proba('############', '#1.......P.#', '############'), sansa = planN(S).sansa;
  let pogodaka = 0; const n = 4000;
  for (let i = 0; i < n; i++) { S.ljudi[0].ab = 10; S.ljudi[0].metaka = 8; S.neprijatelji[0].zdravlje = 99; pogodaka += izvedi(S, napad('brzi'))[0].pogodak; }
  istina(Math.abs(pogodaka / n * 100 - sansa) < 3, `${pogodaka / n * 100} prema ${sansa}`);
});
test('hitac se odbija bez metaka, bodova, pogleda ili izvan dometa, i ništa ne mijenja', () => {
  const slucaj = (S, razlog, vrsta = 'brzi') => {
    const prije = JSON.stringify(S);
    jednako(planN(S, vrsta).razlog, razlog); jednako(izvedi(S, napad(vrsta)), null); jednako(JSON.stringify(S), prije);
  };
  const bez = (k, v) => { const S = proba('#######', '#1...P#', '#######'); S.ljudi[0][k] = v; return S; };
  slucaj(bez('metaka', 0), 'prazan spremnik'); slucaj(bez('ab', 3.5), 'nema ab'); slucaj(bez('ab', 5), 'nema ab', 'ciljani');
  slucaj(proba('#######', '#1.#.P#', '#######'), 'ne vidi metu');
  slucaj(proba('#'.repeat(20), '#1' + '.'.repeat(16) + 'P#', '#'.repeat(20)), 'izvan dometa');
  slucaj(bez('ab', 10), 'daleko za nož', 'noz');
});
test('promašaj leti dalje i može pogoditi drugoga, ali nikad kroz zid', () => {
  const nova = () => proba('###########', '#.....P...#', '#1..P.P...#', '#.....P...#', '###########');
  const id = nova().neprijatelji.find(n => n.x === 4).id;
  const { d } = uzSjeme(nova, napad('brzi', 'kata', id), d => !d[0].pogodak && d.some(e => e.tip === 'steta'));
  istina(d.find(e => e.tip === 'steta').tko !== id, 'promašaj je pogodio metu');
  for (let i = 1; i < 300; i++) {
    const S = proba('#######', '#1..P##', '#######', '#.PPP.#', '#######'); S.rng = i;
    const e = izvedi(S, napad('brzi'));
    istina(S.neprijatelji.slice(1).every(n => n.zdravlje === NEPRIJATELJI.puzavac.zdravlje), 'metak je prošao kroz zid');
    istina(e[0].do.x <= 5.5 && e[0].do.y >= .49 && e[0].do.y <= 1.51, 'putanja završava u zidu ' + JSON.stringify(e[0].do));
  }
});
test('suborac u snopu se najavljuje, iza zida ne', () => {
  jednako(planN(proba('########', '#1..P2.#', '########')).usput, ['ive']);
  jednako(planN(proba('########', '#1..P#2#', '########')).usput, []);
  jednako(planN(proba('########', '#21..P.#', '########')).usput, []);
});
test('nož pogađa susjeda, ali ne oko ugla', () => {
  const { S } = uzSjeme(() => proba('#####', '#1P.#', '#####'), napad('noz'), d => d[0].pogodak);
  jednako([S.ljudi[0].ab, S.ljudi[0].metaka], [7, 8]);
  jednako(planN(proba('####', '#1x#', '#.P#', '####'), 'noz').razlog, 'daleko za nož');
});
test('punjenje uzima iz pričuve samo koliko treba ili koliko ima', () => {
  const S = proba('#####', '#1..#', '#####'), o = S.ljudi[0], n = { tip: 'puni', tko: 'kata' };
  jednako(izvedi(S, n), null, 'pun spremnik:');
  o.metaka = 5; o.pricuva = 8; izvedi(S, n); jednako([o.metaka, o.pricuva, o.ab], [8, 5, 7]);
  o.metaka = 0; izvedi(S, n); jednako([o.metaka, o.pricuva, o.ab], [5, 0, 4]);
  jednako(planPunjenja(o).razlog, 'nema pričuve');
});
test('pali ne igra i ne smeta prolazu, a kad padnu svi igra je gotova', () => {
  const S = proba('#####', '#12.#', '#####'); S.ljudi[1].zdravlje = 0;
  jednako(izvedi(S, { tip: 'kreni', tko: 'ive', x: 3, y: 1 }), null);
  jednako(cijenaDo(S, 3, 1), 2);
  izvedi(S, { tip: 'kraj' }); jednako(S.ljudi[1].ab, 0);
  S.ljudi[0].zdravlje = 0; jednako(izvedi(S, { tip: 'kraj' }), null);
});

/* ---------- puzavac ---------- */
test('puzavac miruje dok nikoga ne vidi', () => {
  const S = proba('########', '#1..#.P#', '########'); izvedi(S, { tip: 'kraj' });
  jednako([S.neprijatelji[0].x, S.neprijatelji[0].stanje], [6, 'miruje']);
});
test('puzavac trči do preživjelog i napada, uz iste cijene i bodove', () => {
  const S = proba('############', '#1.......P.#', '############'), d = izvedi(S, { tip: 'kraj' }), n = S.neprijatelji[0];
  jednako([n.x, n.stanje], [2, 'napada']);
  const udaraca = d.filter(e => e.tip === 'udarac').length;
  jednako(d.filter(e => e.tip === 'korak').length, 7);
  jednako(udaraca, Math.floor((NEPRIJATELJI.puzavac.ab - 7) / BALANS.cijena.noz));
  jednako(n.ab, NEPRIJATELJI.puzavac.ab - 7 - udaraca * BALANS.cijena.noz);
});
test('puzavac ne prolazi kroz zatvorena vrata, a trag prati do kraja pa odustaje', () => {
  const S = proba('########', '#1.+..P#', '########'), n = S.neprijatelji[0];
  n.stanje = 'lovi'; n.trag = { x: 4, y: 1 };
  izvedi(S, { tip: 'kraj' });
  jednako([n.x, n.stanje, n.trag], [4, 'miruje', null]);
  n.stanje = 'lovi'; n.trag = { x: 1, y: 1 }; izvedi(S, { tip: 'kraj' });
  jednako([n.x, n.stanje], [4, 'miruje']);
});
test('pogođeni puzavac kreće prema strijelcu kojeg ne vidi', () => {
  const nova = () => { const S = proba('#'.repeat(17), '#1' + '.'.repeat(12) + 'P.#', '#'.repeat(17)); S.ljudi[0].x = 2; return S; };
  const { S } = uzSjeme(nova, napad('ciljani'), (d, S) => d[0].pogodak && ziv(S.neprijatelji[0]));
  istina(udaljenost(S.ljudi[0], S.neprijatelji[0]) > NEPRIJATELJI.puzavac.vid.svjetlo, 'meta je preblizu');
  izvedi(S, { tip: 'kraj' }); istina(S.neprijatelji[0].x < 14, 'nije krenuo');
});
test('više puzavaca nikad ne dijeli polje i potez uvijek završi', () => {
  for (let s = 1; s < 25; s++) {
    const S = proba('#########', '#1..P.P.#', '#2..x.PP#', '#.o...P.#', '#########'); S.rng = s;
    for (let i = 0; i < 8 && !poraz(S); i++) {
      izvedi(S, { tip: 'kraj' });
      const z = [...S.ljudi, ...S.neprijatelji].filter(ziv).map(o => o.x + ',' + o.y);
      jednako(new Set(z).size, z.length);
      istina(S.neprijatelji.every(n => n.ab >= 0 && prolazno(S, n.x, n.y)), 'neispravno stanje');
    }
  }
});
test('cijela borba ponovljena istim sjemenom i naredbama završi jednako', () => {
  const A = proba('############', '#1.......P.#', '#2..x....P.#', '############'); A.rng = 77;
  const B = JSON.parse(JSON.stringify(A)), dnevnik = [];
  for (let i = 0; i < 40 && !poraz(A) && A.neprijatelji.some(ziv); i++) {
    const n = i % 4 === 3 ? { tip: 'kraj' } : napad(i % 2 ? 'brzi' : 'ciljani', i % 3 ? 'kata' : 'ive', A.neprijatelji.find(ziv).id);
    dnevnik.push([n, izvedi(A, n)]);
  }
  for (const [n, d] of dnevnik) jednako(izvedi(B, n), d);
  jednako(B, A);
});

/* ---------- mrak ---------- */
const vidi = (S, x, y) => ekipaVidi(S, { x, y });
const hodnik = '#1' + '.'.repeat(15) + '#', zidovi = '#'.repeat(18);

test('u mraku se vidi samo blizu, a izviđačica vidi dalje od ostalih', () => {
  const S = mrak(zidovi, hodnik, zidovi), m = PREZIVJELI[0].vid.mrak;
  jednako([vidi(S, 1 + m, 1), vidi(S, 2 + m, 1)], [true, false]);
  istina(PREZIVJELI.slice(1).every(p => p.vid.mrak < m), 'izviđačica nema prednost');
});
test('svjetiljka produžuje pogled i besplatna je', () => {
  const S = mrak(zidovi, hodnik, zidovi), o = S.ljudi[0], prije = snimka(S).vid.reduce((a, b) => a + b);
  o.ab = 0; const d = izvedi(S, { tip: 'svjetiljka', tko: 'kata' });
  jednako([d[0].pali, o.ab], [true, 0]);
  istina(snimka(S).vid.reduce((a, b) => a + b) > prije, 'ne vidi se dalje');
});
test('osvijetljeno mjesto vidi se izdaleka, mrak između ne', () => {
  const S = mrak(zidovi, '#1..........v...##', zidovi);
  jednako([vidi(S, 13, 1), vidi(S, 11, 1)], [true, true]);
  const T = mrak(zidovi, '#1..............v#', zidovi); jednako([vidi(T, 9, 1), vidi(T, 14, 1)], [false, true]);
});
test('zid i zatvorena vrata zaustavljaju svjetlo, otvorena ga puštaju', () => {
  const svj = z => svjetloNa(mrak('#########', `#1..v${z}..#`, '#########'), { x: 6, y: 1 });
  jednako([svj('#'), svj('+')], [0, 0]); istina(svj('/') > .5, 'svjetlo ne prolazi kroz otvorena vrata');
});
test('svjetlo slabi s udaljenošću i zbraja se najviše do 1', () => {
  const S = mrak(zidovi, '#1......v.......##', zidovi), s = x => svjetloNa(S, { x, y: 1 });
  istina(s(9) > s(10) && s(10) > s(11), 'ne slabi');
  istina(svjetloNa(mrak('#######', '#1vvv.#', '#######'), { x: 5, y: 1 }) <= 1, 'prelazi 1');
});
test('viđeno se pamti, a neviđeno ostaje nepoznato i ne može se planirati', () => {
  const S = mrak(zidovi, hodnik, zidovi), o = S.ljudi[0];
  jednako(planKretanja(S, o, 12, 1).razlog, 'nepoznato');
  izvedi(S, { tip: 'kreni', tko: 'kata', x: 6, y: 1 });
  jednako(planKretanja(S, o, 11, 1).moze, true);
  o.ab = 20; izvedi(S, { tip: 'kreni', tko: 'kata', x: 12, y: 1 });
  jednako([vidi(S, 1, 1), S.znano[indeks(S, 1, 1)]], [false, 1]);
});
test('otvaranje vrata otkriva što je iza njih', () => {
  const S = mrak('########', '#1+....#', '########');
  jednako(S.znano[indeks(S, 4, 1)], 0);
  izvedi(S, { tip: 'vrata', tko: 'kata', x: 2, y: 1 });
  jednako([vidi(S, 4, 1), S.znano[indeks(S, 4, 1)]], [true, 1]);
});
test('na neviđenog neprijatelja se ne može pucati i plan puta ga ne odaje', () => {
  const S = mrak(zidovi, '#1........P.....##', zidovi); S.znano.fill(1); S.ljudi[0].ab = 20;
  jednako(planN(S).razlog, 'ne vidi metu'); jednako(izvedi(S, napad('brzi')), null);
  jednako(planKretanja(S, S.ljudi[0], 12, 1).cijena, 11);
  S.ljudi[0].svjetiljka = true; S.ljudi[0].x = 5;
  jednako(planKretanja(S, S.ljudi[0], 12, 1).razlog, 'nema puta');
});
test('kretanje staje čim se ugleda novi neprijatelj i čuva preostale bodove', () => {
  const S = mrak(zidovi, '#1..........P...##', zidovi); S.znano.fill(1); S.ljudi[0].ab = 10;
  const d = izvedi(S, { tip: 'kreni', tko: 'kata', x: 9, y: 1 }), m = PREZIVJELI[0].vid.mrak;
  jednako(d.at(-1), { tip: 'uocen', tko: 'n1' });
  jednako([S.ljudi[0].x, S.ljudi[0].ab], [12 - m, 10 - (11 - m)]);
  istina(izvedi(S, { tip: 'kreni', tko: 'kata', x: 9, y: 1 }).length === 3, 'već viđeni ne smije opet zaustavljati');
});
test('mrak i polumrak smanjuju vjerojatnost pogotka', () => {
  const S = mrak('########', '#1...P.#', '########'), stavka = S => planN(S).stavke.find(([n]) => /mrak/.test(n));
  jednako(stavka(S), ['mrak', BALANS.svjetlo.mrak]);
  S.rasvjeta = .2; jednako(stavka(S), ['polumrak', BALANS.svjetlo.polumrak]);
  S.rasvjeta = 1; jednako(stavka(S), undefined);
});
test('upaljena svjetiljka odaje nositelja, u mraku prolazi neopaženo', () => {
  const kreni = pali => { const S = mrak(zidovi, '#1.......P......##', zidovi); S.ljudi[0].svjetiljka = pali; izvedi(S, { tip: 'kraj' }); return S.neprijatelji[0].stanje; };
  jednako([kreni(false), kreni(true)], ['miruje', 'napada']);
});
test('neprijatelj i preživjeli vide po istom pravilu', () => {
  const S = mrak(zidovi, '#1...P..........##', zidovi), [o] = S.ljudi, [n] = S.neprijatelji, v = NEPRIJATELJI.puzavac.vid;
  jednako([biceVidi(S, n, o), udaljenost(n, o) <= v.mrak], [true, true]);
  n.x = 1 + v.mrak + 1; jednako([biceVidi(S, n, o), biceVidi(S, o, n)], [false, true]);
});
test('lampa se može ugasiti hicem i mjesto odmah potamni', () => {
  const nova = () => { const S = mrak('##########', '#1....l..#', '##########'); return S; };
  const n = { tip: 'napad', vrsta: 'ciljani', tko: 'kata', x: 6, y: 1 };
  istina(svjetloNa(nova(), { x: 8, y: 1 }) > .3, 'lampa ne svijetli');
  const { S } = uzSjeme(nova, n, d => d[0].pogodak);
  jednako([polje(S, 6, 1), svjetloNa(S, { x: 8, y: 1 })], ['m', 0]);
  jednako(izvedi(S, n), null, 'razbijena lampa:');
  jednako(izvedi(nova(), { ...n, vrsta: 'noz' }), null);
});
test('svjetiljka palog se gasi', () => {
  const S = mrak('######', '#12..#', '######'); S.ljudi[1].svjetiljka = true;
  istina(svjetloNa(S, { x: 4, y: 1 }) > 0, 'ne svijetli'); S.ljudi[1].zdravlje = 0; jednako(svjetloNa(S, { x: 4, y: 1 }), 0);
});
test('koraci u mraku stižu bez prikaza, a oni pred očima s prikazom', () => {
  const S = mrak(zidovi, '#1...........P..##', zidovi); S.neprijatelji[0].stanje = 'lovi'; S.neprijatelji[0].trag = { x: 2, y: 1 };
  const k = izvedi(S, { tip: 'kraj' }).filter(e => e.tip === 'korak').map(e => e.vidi);
  istina(k[0] === false && k.at(-1) === true && k.lastIndexOf(false) < k.indexOf(true), JSON.stringify(k));
});
test('Ciglana je na početku uglavnom nepoznata', () => {
  const S = novoStanje('ciglana', 1), z = S.znano.reduce((a, b) => a + b) / S.znano.length;
  istina(z > .05 && z < .5, 'poznato je ' + z);
  jednako(uocljivi(S).length, 0);
});

/* ---------- straža ---------- */
const kraj = { tip: 'kraj' }, naStrazi = tko => ({ tip: 'straza', tko });
test('straža stoji koliko i brzi hitac, a otkazana vraća bodove', () => {
  const S = proba('#####', '#1..#', '#####'), o = S.ljudi[0];
  izvedi(S, naStrazi('kata')); jednako([o.straza, o.ab], [true, 6]);
  izvedi(S, naStrazi('kata')); jednako([o.straza, o.ab], [false, 10]);
  o.ab = 3.5; jednako(izvedi(S, naStrazi('kata')), null); o.ab = 10; o.metaka = 0; jednako(izvedi(S, naStrazi('kata')), null);
});
test('straža puca jednom kad neprijatelj zakorači, troši metak i prestaje', () => {
  const S = proba('############', '#1.......P.#', '############'); S.neprijatelji[0].zdravlje = 99;
  izvedi(S, naStrazi('kata')); const d = izvedi(S, kraj), h = d.filter(e => e.tip === 'hitac');
  jednako([h.length, h[0].straza, h[0].tko], [1, true, 'kata']);
  istina(d.indexOf(h[0]) > d.findIndex(e => e.tip === 'korak'), 'pucano prije koraka');
  jednako([S.ljudi[0].metaka, S.ljudi[0].straza, S.ljudi[0].ab], [7, false, 10]);
});
test('bez straže nitko ne puca u tuđem potezu, a neiskorištena straža se ne prenosi', () => {
  const S = proba('############', '#1.......P.#', '############');
  istina(!izvedi(S, kraj).some(e => e.tip === 'hitac'), 'pucano bez straže');
  const T = proba('####', '#1.#', '####'); izvedi(T, naStrazi('kata')); izvedi(T, kraj); jednako([T.ljudi[0].straza, T.ljudi[0].ab], [false, 10]);
});
test('hitac sa straže je lošiji, osim strijelcu', () => {
  const razlika = z => { const S = proba('########', `#${z}...P.#`, '########'), o = S.ljudi[0], c = S.neprijatelji[0]; return planNapada(S, o, c, 'brzi').sansa - planNapada(S, o, c, 'brzi', true).sansa; };
  jednako([razlika('1'), razlika('2')], [BALANS.straza.kazna, BALANS.straza.kaznaStrijelca]);
});
test('straža ne puca kroz suborca, izvan dometa ni u ono što ekipa ne vidi', () => {
  const puca = S => { izvedi(S, naStrazi(S.ljudi[0].id)); return izvedi(S, kraj).filter(e => e.tip === 'hitac' && e.tko === S.ljudi[0].id).length; };
  jednako(puca(proba('#########', '#12....P#', '#########')), 0, 'kroz suborca:');
  const M = mrak(zidovi, '#1..........P...##', zidovi); M.neprijatelji[0].trag = { x: 9, y: 1 }; M.neprijatelji[0].stanje = 'lovi'; jednako(puca(M), 0, 'u mraku:');
  const T = proba(zidovi, '#4............P.##', zidovi); T.neprijatelji[0].trag = { x: 12, y: 1 }; T.neprijatelji[0].stanje = 'lovi'; jednako(puca(T), 0, 'izvan dometa:');
});

/* ---------- buka ---------- */
test('pucanj privlači neprijatelje u radijusu, i kroz zid, a dalje ne', () => {
  const S = mrak('#'.repeat(30), '#1.P#..P' + '.'.repeat(21) + '#', '#'.repeat(30)), [a, b] = S.neprijatelji;
  a.zdravlje = 99; izvedi(S, napad('brzi'));
  jednako([b.stanje, b.trag], ['istrazuje', { x: 1, y: 1 }]);
  const T = mrak('#'.repeat(30), '#1.P#' + '.'.repeat(21) + 'P..#', '#'.repeat(30)); T.neprijatelji[0].zdravlje = 99; izvedi(T, napad('brzi'));
  jednako([T.neprijatelji[1].stanje, T.neprijatelji[1].trag], ['miruje', null]);
});
test('hod i nož su tihi', () => {
  const S = mrak('########', '#1..#.P#', '########'); izvedi(S, { tip: 'kreni', tko: 'kata', x: 3, y: 1 }); jednako(S.neprijatelji[0].stanje, 'miruje');
  const T = proba('########', '#1P#.P.#', '########'); T.neprijatelji[0].zdravlje = 99; istina(!izvedi(T, napad('noz')).some(e => e.tip === 'buka'), 'nož je bučan'); jednako(T.neprijatelji[1].stanje, 'miruje');
});
test('neprijatelj provjeri mjesto buke pa odustane', () => {
  const S = mrak(zidovi, '#1........#...P.##', zidovi), n = S.neprijatelji[0]; buka(S, { x: 11, y: 1 }, 10, [], null, true);
  jednako(n.stanje, 'istrazuje'); izvedi(S, kraj); jednako([n.x, n.stanje, n.trag], [11, 'miruje', null]);
});
test('tko nekoga vidi, ne odvlači ga buka', () => {
  const S = proba('########', '#1...P.#', '########'), n = S.neprijatelji[0]; n.trag = { x: 1, y: 1 }; buka(S, { x: 6, y: 1 }, 10, [], null, true); jednako(n.trag, { x: 1, y: 1 });
});
test('neviđeni koraci daju smjer, ali ne i točno mjesto; oni pred očima ne', () => {
  const S = mrak(zidovi, '#1..........P...##', zidovi), n = S.neprijatelji[0]; n.trag = { x: 9, y: 1 }; n.stanje = 'istrazuje';
  const d = izvedi(S, kraj).filter(e => e.tip === 'sum'); jednako([d.length, d[0].osmina, d[0].x], [1, 0, 1 + BALANS.buka.oznaka]); istina(d[0].x !== n.x, 'odaje mjesto');
  jednako(S.sumovi.length, 1); izvedi(S, kraj); jednako(S.sumovi.length, 0);
  istina(!izvedi(proba('########', '#1....P#', '########'), kraj).some(e => e.tip === 'sum'), 'javlja viđenoga');
});

/* ---------- krvarenje i zavoj ---------- */
const obori = (S, i) => { const o = S.ljudi[i]; ozlijedi(S, o, 99, { x: 1, y: 1 }, []); return o; };
test('tko padne krvari i nakon tri poteza umire', () => {
  const S = proba('#####', '#12.#', '#####'), o = obori(S, 1); jednako([o.krvari, o.mrtav], [3, false]);
  izvedi(S, kraj); izvedi(S, kraj); jednako([o.krvari, o.mrtav], [1, false]);
  istina(izvedi(S, kraj).some(e => e.tip === 'smrt'), 'nije umro'); jednako([o.mrtav, planZavoja(S, S.ljudi[0], o).razlog], [true, 'mrtav']);
  jednako(izvedi(S, { tip: 'zavoj', tko: 'kata', meta: 'ive' }), null);
});
test('zavoj diže paloga i zaustavlja krvarenje', () => {
  const S = proba('#####', '#12.#', '#####'), [k] = S.ljudi, o = obori(S, 1); izvedi(S, kraj);
  const d = izvedi(S, { tip: 'zavoj', tko: 'kata', meta: 'ive' });
  jednako([o.zdravlje, o.krvari, o.ab, k.ab, k.zavoja, d.at(-1).dize], [BALANS.zavoj.lijeci, 0, 0, 6, 0, true]);
  for (let i = 0; i < 4; i++) izvedi(S, kraj); jednako([o.mrtav, o.ab], [false, 10]);
});
test('bolničarka liječi više, ali nikad preko punog zdravlja', () => {
  const S = proba('#####', '#13.#', '#####'), [k, m] = S.ljudi; k.zdravlje = 1; m.zdravlje = 1;
  jednako([planZavoja(S, m, k).lijeci, planZavoja(S, k, m).lijeci], [BALANS.zavoj.bolnicarka, BALANS.zavoj.lijeci]);
  k.zdravlje = 7; jednako(planZavoja(S, m, k).lijeci, 1); k.zdravlje = 8; jednako(planZavoja(S, m, k).razlog, 'nema rana');
  jednako([planZavoja(S, m, m).moze, planZavoja(S, m, m).put.length], [true, 0]);
});
test('do udaljenog ranjenika se dođe, a cijena je zbroj; bez zavoja ili bodova se odbija', () => {
  const S = proba('########', '#1...2.#', '########'), [k, o] = S.ljudi; o.zdravlje = 2;
  jednako(planZavoja(S, k, o).cijena, 3 + BALANS.cijena.zavoj);
  k.ab = 6; jednako(izvedi(S, { tip: 'zavoj', tko: 'kata', meta: 'ive' }), null); k.ab = 7;
  izvedi(S, { tip: 'zavoj', tko: 'kata', meta: 'ive' }); jednako([k.x, k.ab, o.zdravlje], [4, 0, 5]);
  k.ab = 10; jednako(planZavoja(S, k, o).razlog, 'nema zavoja');
});
test('ranjenik se ne diže dok netko stoji nad njim', () => {
  const S = proba('#####', '#12.#', '#...#', '#####'), o = obori(S, 1); S.neprijatelji.push({ id: 'n1', vrsta: 'puzavac', x: o.x, y: o.y, zdravlje: 5, ab: 0, stanje: 'miruje', trag: null });
  jednako(planZavoja(S, S.ljudi[0], o).razlog, 'nad palim');
});

/* ---------- vrebač ---------- */
const vrebac = (S, i = 0) => S.neprijatelji[i];
test('vrebač napada samca iz mraka, a skupinu ne', () => {
  const S = mrak(zidovi, '#1.......V......##', zidovi); jednako(izvedi(S, kraj).filter(e => e.tip === 'udarac').length, 2);
  const T = mrak(zidovi, '#12......V......##', zidovi); istina(!izvedi(T, kraj).some(e => e.tip === 'udarac'), 'napao je skupinu'); jednako(vrebac(T).stanje, 'vreba');
});
test('vrebač čeka u mraku, izvan svjetla i na odstojanju', () => {
  const S = mrak(zidovi, '#12......V......##', '#................#', zidovi); S.ljudi[0].svjetiljka = true;
  for (let i = 0; i < 3; i++) { izvedi(S, kraj); const n = vrebac(S); istina(svjetloNa(S, n) < BALANS.svjetlo.prag, 'stoji na svjetlu ' + n.x); }
});
test('vrebač nakon dva udarca bježi natrag u mrak', () => {
  const S = mrak(zidovi, '#1...V..........##', zidovi); S.ljudi[0].zdravlje = 99; izvedi(S, kraj);
  jednako(vrebac(S).udaraca, 2); istina(udaljenost(vrebac(S), S.ljudi[0]) > 2, 'ostao je uz metu');
});
test('vrebač ne zna za suborca kojeg ne vidi', () => {
  const S = mrak('##########', '#1......V#', '#+########', '#2.......#', '##########'), d = izvedi(S, kraj); istina(d.some(e => e.tip === 'udarac'), 'nije napao');
});

/* ---------- grmalj ---------- */
test('grmalj ruši tanku stijenu, otvara put i buči', () => {
  const S = proba('#########', '#1..=..G#', '#...=...#', '#########'), n = S.neprijatelji[0]; n.trag = { x: 1, y: 1 }; n.stanje = 'lovi'; const v = S.kartaV;
  const d = izvedi(S, kraj), p = d.find(e => e.tip === 'proboj'); istina(p, 'nije probio');
  jednako([polje(S, p.x, p.y), S.kartaV > v, p.znak], ['r', true, 'r']); istina(prolazno(S, p.x, p.y) && linija(S, { x: 1, y: 1 }, { x: 6, y: 1 }), 'put nije otvoren');
  istina(d.some(e => e.tip === 'buka' && e.radijus === BALANS.buka.proboj), 'nema buke');
});
test('grmalj plaća probijanje, a kroz pravi zid ne može', () => {
  const S = proba('#######', '#1.=.G#', '#######'), n = S.neprijatelji[0]; n.trag = { x: 1, y: 1 }; n.stanje = 'lovi'; izvedi(S, kraj);
  jednako([n.x, n.ab, polje(S, 3, 1)], [2, 1, 'r']);
  const T = proba('#######', '#1.#.G#', '#######'), m = T.neprijatelji[0]; m.trag = { x: 1, y: 1 }; m.stanje = 'lovi'; izvedi(T, kraj); jednako([m.x, m.stanje], [5, 'miruje']);
});
test('ostali neprijatelji ne ruše zidove', () => {
  for (const z of 'PV') { const S = proba('#######', `#1.=.${z}#`, '#######'), n = S.neprijatelji[0]; n.trag = { x: 1, y: 1 }; n.stanje = 'lovi'; for (let i = 0; i < 3; i++) izvedi(S, kraj); jednako(polje(S, 3, 1), '=', z); }
});
test('proboj koji se ne vidi čuje se kao lom', () => {
  const S = mrak('##########', '#1...#=.G#', '#....#=..#', '#......#.#', '##########'); const n = S.neprijatelji[0]; n.trag = { x: 6, y: 3 }; n.stanje = 'istrazuje';
  const d = izvedi(S, kraj), p = d.find(e => e.tip === 'proboj'); if (p && !p.vidi) istina(d.some(e => e.tip === 'sum' && e.vrsta === 'lom'), 'nema oznake'); else throw new Error('nije probio u mraku');
});

/* ---------- nasumična igra ---------- */
test('nasumična igra na Ciglani nikad ne pokvari stanje i ponavlja se do u broj', () => {
  let poteza = 0;
  for (let s = 1; s <= 6; s++) {
    const S = novoStanje('ciglana', s), T = JSON.parse(JSON.stringify(S)), R = { rng: s * 99 };
    for (let k = 0; k < 90 && !poraz(S); k++) {
      const o = S.ljudi[slucajnoOd(R, 0, 3)], c = uocljivi(S)[0], q = slucajnoOd(R, 0, 11), m = S.ljudi[slucajnoOd(R, 0, 3)];
      const n = q < 4 ? { tip: 'kreni', tko: o.id, x: o.x + slucajnoOd(R, -2, 7), y: o.y + slucajnoOd(R, -4, 4) } : q < 7 && c ? napad(['brzi', 'ciljani', 'noz'][q - 4], o.id, c.id) : q === 7 ? naStrazi(o.id)
        : q === 8 ? { tip: 'zavoj', tko: o.id, meta: m.id } : q === 9 ? { tip: 'puni', tko: o.id } : q === 10 ? { tip: 'svjetiljka', tko: o.id } : kraj;
      const prije = n === kraj ? '' : JSON.stringify(S), d = izvedi(S, n);
      jednako(izvedi(T, n), d); if (!d) { if (prije) jednako(JSON.stringify(S), prije, 'odbijena naredba mijenja stanje:'); continue; }
      poteza++;
      const zivi = [...S.ljudi, ...S.neprijatelji].filter(ziv);
      jednako(new Set(zivi.map(b => b.x + ',' + b.y)).size, zivi.length, 'dvoje na istom polju:');
      istina(zivi.every(b => b.ab >= 0 && prolazno(S, b.x, b.y)), 'neispravno biće');
      istina(S.ljudi.every(b => b.metaka >= 0 && b.pricuva >= 0 && b.zavoja >= 0 && b.zdravlje <= podaciBica(b).zdravlje && (ziv(b) || !b.straza) && b.mrtav === (!ziv(b) && !b.krvari)), 'neispravna osoba ' + JSON.stringify(S.ljudi));
    }
    jednako(T, S);
  }
  istina(poteza > 150, 'premalo naredbi: ' + poteza);
});

for (const [id, st] of Object.entries(STANICE)) test(`stanica ${st.ime}: karta je ispravna`, () => {
  const S = novoStanje(id, 1), { sirina: w, visina: h } = S;
  st.karta.forEach((r, y) => jednako(r.length, w, `širina retka ${y}:`));
  S.polja.forEach((z, i) => {
    const x = i % w, y = (i / w) | 0;
    istina(POLJA[z], `nepoznat znak ${z}`);
    if (!x || !y || x === w - 1 || y === h - 1) jednako(z, '#', `rub ${x},${y}:`);
    if (POLJA[z].vrata) {
      const puno = (a, b) => '#='.includes(polje(S, a, b));
      istina((puno(x - 1, y) && puno(x + 1, y)) !== (puno(x, y - 1) && puno(x, y + 1)), `vrata ${x},${y} nisu u zidu`);
    }
  });
  jednako(S.ljudi.length, 4);
  istina(S.ljudi.every(o => o.x !== undefined), 'nedostaje početno mjesto');
  S.polja = S.polja.map(z => z === '+' ? '/' : z);
  const prvi = S.ljudi[0]; S.ljudi = [prvi]; S.neprijatelji = []; S.znano.fill(1);
  const { d } = dohvat(S, prvi);
  S.polja.forEach((z, i) => istina(!POLJA[z].prolaz || d[i] < Infinity, `odsječeno polje ${i % w},${(i / w) | 0}`));
});

let palo = 0;
for (const [ime, f] of TESTOVI) {
  const p = document.createElement('div');
  try { f(); p.className = 'ok'; p.textContent = '✓ ' + ime; }
  catch (e) {
    palo++; p.className = 'pad'; p.textContent = '✗ ' + ime;
    const t = document.createElement('pre'); t.textContent = e.message; p.append(t);
  }
  document.getElementById('popis').append(p);
}
const zbroj = document.getElementById('zbroj');
zbroj.textContent = palo ? `Palo: ${palo} od ${TESTOVI.length}` : `Svih ${TESTOVI.length} testova prolazi`;
zbroj.className = palo ? 'pad' : 'ok';
