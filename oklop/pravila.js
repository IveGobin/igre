'use strict';
/* Pravila igre, bez crtanja i unosa. Stanje S je običan objekt koji se da spremiti kao JSON.
   Heksovi su ravni na vrhu, a neparni stupci spušteni su za pola polja. */

function novaJedinica(S, vrsta, strana, x, y) {
  const v = VRSTE[vrsta], j = { id: S.iduci++, vrsta, strana, x, y, hp: v.hp, mp: v.mp, napao: false, hodao: false, cuva: false, zaliha: v.zaliha };
  S.jedinice.push(j); return j;
}
function novoStanje({ karta, jedinice = [], vlasnik = {}, novac, cilj = {}, dolasci = [], izgled = '', juri } = BITKA) {
  const S = { sirina: karta[0].length, visina: karta.length, potez: 1, tereni: [], jedinice: [], iduci: 1, trag: {}, vlasnik: {}, novac: { mi: 0, oni: 0, ...novac } };   // trag: gdje je koja strana zadnji put vidjela protivnika
  const dodaj = (vrsta, strana, x, y, cuva = false, hp = VRSTE[vrsta].hp) => { Object.assign(novaJedinica(S, vrsta, strana, x, y), { cuva, hp }); };
  karta.forEach((red, y) => [...red].forEach((znak, x) => {
    const j = JEDINICE_NA_KARTI[znak];
    if (j) dodaj(...j, x, y);
    S.tereni.push(j ? 'polje' : ZNAKOVI[znak]);
  }));
  for (const j of jedinice) dodaj(...j);
  for (const strana in vlasnik) for (const [x, y] of vlasnik[strana]) S.vlasnik[indeks(S, x, y)] = strana;      // zgrade kojih nema na popisu su ničije
  const mjesta = p => p?.map(([x, y]) => indeks(S, x, y));
  S.cilj = { zauzmi: mjesta(cilj.zauzmi), drzi: mjesta(cilj.drzi), unisti: cilj.unisti || 0, rok: cilj.rok || 0 };
  S.dolasci = dolasci; S.izgled = izgled; S.unisteno = 0;           // unisteno: koliko je neprijateljskih jedinica palo
  if (juri) S.trag.oni = { x: juri[0], y: juri[1] };                // neprijatelj zna kamo ići i prije nego što nekoga vidi
  return S;
}

const naKarti = (S, x, y) => x >= 0 && y >= 0 && x < S.sirina && y < S.visina;
const indeks = (S, x, y) => y * S.sirina + x;
const teren = (S, x, y) => S.tereni[indeks(S, x, y)];
/* avion je u zraku svugdje osim na aerodromu; ondje je prizemljen i ranjiv kao i ostali */
const avion = j => VRSTE[j.vrsta].klasa === 'zrak';
const leti = (S, j) => avion(j) && teren(S, j.x, j.y) !== 'aerodrom';
const jedinicaNa = (S, x, y) => S.jedinice.find(j => j.x === x && j.y === y);

function susjedi(S, x, y) {
  const n = x & 1;
  return [[0, -1], [1, n - 1], [1, n], [0, 1], [-1, n], [-1, n - 1]]
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter(p => naKarti(S, p.x, p.y));
}

/* broj polja između dva mjesta, bez obzira na teren */
function udaljenost(a, b) {
  const r = p => p.y - (p.x - (p.x & 1)) / 2, dx = a.x - b.x, dr = r(a) - r(b);
  return Math.max(Math.abs(dx), Math.abs(dr), Math.abs(dx + dr));
}

/* ---------- vid ---------- */
/* Polja na crti između dva mjesta, bez krajeva. Crta koja ide točno po rubu dvaju polja gurne se malo na jednu stranu. */
function crtaPolja(a, b, guraj) {
  const n = udaljenost(a, b), os = p => [p.x, p.y - (p.x - (p.x & 1)) / 2], [q0, r0] = os(a), [q1, r1] = os(b), polja = [];
  for (let i = 1; i < n; i++) {
    const q = q0 + (q1 - q0) * i / n + guraj, r = r0 + (r1 - r0) * i / n + guraj * .5, s = -q - r;
    let x = Math.round(q), z = Math.round(r); const y = Math.round(s), dx = Math.abs(x - q), dz = Math.abs(z - r), dy = Math.abs(y - s);
    if (dx > dz && dx > dy) x = -z - y; else if (dz > dy) z = -x - y;
    polja.push({ x, y: z + (x - (x & 1)) / 2 });
  }
  return polja;
}
/* Čista linija vida: između nema ničega višeg od oka. Zadnje polje se vidi i kad samo zaklanja. */
function cistaLinija(S, a, b, oko = TERENI[teren(S, a.x, a.y)].oko || 0) {
  return [1e-3, -1e-3].some(g => crtaPolja(a, b, g).every(p => !naKarti(S, p.x, p.y) || (TERENI[teren(S, p.x, p.y)].zaklanja || 0) <= oko));
}

/* što se vidi s nekog polja ne ovisi o jedinicama, pa se pamti dok je karta ista */
const zapamcenVid = new WeakMap();
function vidiSe(S, j) {
  if (!zapamcenVid.has(S.tereni)) zapamcenVid.set(S.tereni, new Map());
  const m = zapamcenVid.get(S.tereni), r = VRSTE[j.vrsta].vid, uZraku = leti(S, j), kljuc = indeks(S, j.x, j.y) * 100 + r * 2 + uZraku;
  if (!m.has(kljuc)) m.set(kljuc, S.tereni.flatMap((_, i) => {
    const p = { x: i % S.sirina, y: Math.floor(i / S.sirina) };
    return udaljenost(j, p) <= r && (uZraku || cistaLinija(S, j, p)) ? [i] : [];
  }));
  return m.get(kljuc);
}
/* polja koja strana vidi */
function vidljivo(S, strana) {
  const V = S.tereni.map(() => false);
  for (const j of S.jedinice) if (j.strana === strana) for (const i of vidiSe(S, j)) V[i] = true;
  return V;
}
function vidiJedinicu(S, strana, b, V = vidljivo(S, strana)) {
  if (b.strana === strana) return true;
  if (leti(S, b)) return S.jedinice.some(j => j.strana === strana && udaljenost(j, b) <= VRSTE[j.vrsta].vid);   // avion u zraku ništa ne zaklanja
  return V[indeks(S, b.x, b.y)];
}
/* snimka za prikaz: polja koja vidimo i id-ovi jedinica koje vidimo */
function slikaVida(S) {
  const v = vidljivo(S, 'mi');
  return { v, znani: S.jedinice.filter(j => vidiJedinicu(S, 'mi', j, v)).map(j => j.id) };
}

/* ---------- kretanje ---------- */
/* Dijkstra od jedinice preko cijele karte: d je najmanja cijena do polja, od je prethodno polje */
function putovi(S, j) {
  const V = vidljivo(S, j.strana), zauzeto = new Map();             // zna se samo za jedinice koje njegova strana vidi
  for (const q of S.jedinice) if (q !== j && q.id !== j.id && vidiJedinicu(S, j.strana, q, V)) zauzeto.set(indeks(S, q.x, q.y), q.strana !== j.strana && leti(S, q) === avion(j));
  /* neprohodno je i polje koje na istoj visini drži protivnik; kroz svoje, ispod aviona i preko kopna smije se proći, ali ne i stati */
  const ulaz = i => zauzeto.get(i) ? Infinity : VRSTE[j.vrsta].cijena[S.tereni[i]] ?? Infinity;
  const d = S.tereni.map(() => Infinity), od = S.tereni.map(() => -1), otvoreno = new Set([indeks(S, j.x, j.y)]);
  d[indeks(S, j.x, j.y)] = 0;
  while (otvoreno.size) {
    let i = -1;
    for (const k of otvoreno) if (i < 0 || d[k] < d[i]) i = k;
    otvoreno.delete(i);
    for (const p of susjedi(S, i % S.sirina, Math.floor(i / S.sirina))) {
      const k = indeks(S, p.x, p.y), c = d[i] + ulaz(k);
      if (c < d[k]) { d[k] = c; od[k] = i; otvoreno.add(k); }
    }
  }
  return { d, od, zauzeto };
}

/* polja na koja jedinica smije stati ovaj potez */
const doseg = (S, j, P = putovi(S, j)) => P.d.flatMap((d, i) => {
  const p = { x: i % S.sirina, y: Math.floor(i / S.sirina) };
  return d && d <= j.mp && !P.zauzeto.has(i) ? [p] : [];
});

/* najjeftiniji put bez polaznog polja; null ako puta nema. Smije biti i dulji od preostalih MP. */
function put(S, j, x, y, P = putovi(S, j)) {
  let i = indeks(S, x, y);
  const cijena = P.d[i], polja = [];
  if (!cijena || cijena === Infinity || P.zauzeto.has(i)) return null;
  for (; P.od[i] >= 0; i = P.od[i]) polja.unshift({ x: i % S.sirina, y: Math.floor(i / S.sirina) });
  return { cijena, polja };
}

/* Pomakne jedinicu polje po polje i vrati događaj; nedopušten potez vraća null i ništa ne mijenja.
   Ako na putu stoji netko koga strana nije vidjela, jedinica stane ispred njega: zasjeda. */
function kreni(S, j, x, y) {
  const p = naKarti(S, x, y) ? put(S, j, x, y) : null;
  if (!p || p.cijena > j.mp) return null;
  const e = { tip: 'hod', tko: j.id, polja: [{ x: j.x, y: j.y }], snimke: [slikaVida(S)], cijena: 0, zasjeda: 0 };
  const tkoJe = p.polja.map(q => jedinicaNa(S, q.x, q.y)), zadnje = p.polja.length - 1;
  let n = tkoJe.findIndex((t, i) => t && t.strana !== j.strana && (i === zadnje || leti(S, t) === avion(j)));
  if (n < 0) n = p.polja.length; else { e.zasjeda = tkoJe[n].id; while (n && tkoJe[n - 1]) n--; }      // ne staje ni na polje preko kojeg samo prolazi
  for (const q of p.polja.slice(0, n)) {
    const c = VRSTE[j.vrsta].cijena[teren(S, q.x, q.y)];
    const i = indeks(S, q.x, q.y); if (S.tereni[i] === VRSTE[j.vrsta].cisti) { S.tereni[i] = 'polje'; e.gazi = true; }   // zapreke ne zaklanjaju, pa zapamćeni vid i dalje vrijedi
    j.x = q.x; j.y = q.y; j.mp -= c; j.hodao = true; e.cijena += c; e.polja.push(q); e.snimke.push(slikaVida(S));
  }
  const i = indeks(S, j.x, j.y);
  if (n && zauzimljivo(S, j, i)) { S.vlasnik[i] = j.strana; e.zauzeo = i; }
  return e;
}
const zauzimljivo = (S, j, i) => !!VRSTE[j.vrsta].zauzima && S.tereni[i] in PRIHOD && S.vlasnik[i] !== j.strana;

const mozeDalje = (S, j) => doseg(S, j).length > 0;

/* ---------- borba ---------- */
const klasa = (S, j) => avion(j) && !leti(S, j) ? 'meko' : VRSTE[j.vrsta].klasa;
const zaklon = (S, j) => TERENI[teren(S, j.x, j.y)].zaklon[klasa(S, j)] || 0;
const snaga = (S, a, b) => VRSTE[a.vrsta].napad[klasa(S, b)] || 0;
const steta = (S, a, b) => Math.max(1, snaga(S, a, b) - VRSTE[b.vrsta].obrana - zaklon(S, b));
/* može li a s tog mjesta gađati b; izravna vatra preko polja traži čistu liniju, osim prema avionu u zraku */
function dobacuje(S, a, b) {
  const v = VRSTE[a.vrsta], d = udaljenost(a, b);
  if (!snaga(S, a, b) || avion(a) && !leti(S, a)) return false;
  return d >= v.domet[0] && d <= v.domet[1] && (d < 2 || leti(S, b) || !!v.neizravno || cistaLinija(S, a, b));
}
const smijePucati = j => !j.napao && j.zaliha !== 0 && !(VRSTE[j.vrsta].mirno && j.hodao);
const mozeNapasti = (S, a, b) => a.hp > 0 && b.hp > 0 && a.strana !== b.strana && smijePucati(a) && dobacuje(S, a, b) && vidiJedinicu(S, a.strana, b);

/* Ishod napada prije nego se dogodi. Isti račun koriste pregled, sam napad i neprijatelj.
   Uzvraća samo jedan, i to najjači: meta ako preživi ili protuzračna obrana koja napadača ima u dometu.
   Računa se samo s onom koju strana vidi. Avion na mjestu napada vidi svaku koja ga dobacuje, pa je pregled točan. */
function izracun(S, a, b) {
  const s = steta(S, a, b), pada = s >= b.hp, r = { steta: s, zaklon: zaklon(S, b), pada, daljina: udaljenost(a, b), kontra: 0, uzvraca: 0 };
  const tko = !pada && b.zaliha !== 0 && dobacuje(S, b, a) ? [b] : [];
  if (leti(S, a)) tko.push(...S.jedinice.filter(z => z.strana === b.strana && z.id !== b.id && VRSTE[z.vrsta].stiti && dobacuje(S, z, a) && vidiJedinicu(S, a.strana, z)));
  for (const z of tko) { const k = Math.ceil(steta(S, z, a) / 2); if (k > r.kontra) { r.kontra = k; r.uzvraca = z.id; } }
  return r;
}

/* napad i kontranapad; vrati događaj za prikaz ili null ako napad nije dopušten */
function napadni(S, a, b) {
  if (!mozeNapasti(S, a, b)) return null;
  const r = izracun(S, a, b), { znani } = slikaVida(S), vidi = znani.includes(a.id) || znani.includes(b.id);
  if (a.zaliha) a.zaliha--;
  a.napao = true; a.mp = 0;                         // napad završava kretanje
  b.hp = Math.max(0, b.hp - r.steta);
  a.hp = Math.max(0, a.hp - r.kontra);
  S.unisteno += S.jedinice.filter(j => j.hp <= 0 && j.strana === 'oni').length;
  S.jedinice = S.jedinice.filter(j => j.hp > 0);
  return { tip: 'napad', tko: a.id, meta: b.id, ...r, hpMete: b.hp, hp: a.hp, vidi, snimka: slikaVida(S) };
}

/* 'pobjeda', 'poraz' ili '' dok borba traje. Uvijek gubi tko nema ni kopnenih jedinica ni tvornice, a misija može imati i mjesta za zauzeti ili držati te rok. */
const imaKopna = (S, strana) => S.jedinice.some(j => j.strana === strana && !avion(j)) || zgrade(S, strana).some(i => S.tereni[i] === 'tvornica');
function ishod(S) {
  const c = S.cilj, nasa = i => S.vlasnik[i] === 'mi';
  if (!imaKopna(S, 'oni')) return 'pobjeda';
  if (!imaKopna(S, 'mi')) return 'poraz';
  if (c.zauzmi?.every(nasa) || c.unisti && S.unisteno >= c.unisti) return 'pobjeda';
  if (c.rok && S.potez > c.rok) return c.drzi?.every(nasa) ? 'pobjeda' : 'poraz';
  return '';
}

/* ---------- novac i kupnja ---------- */
const zgrade = (S, strana) => Object.keys(S.vlasnik).map(Number).filter(i => S.vlasnik[i] === strana);
const prihod = (S, strana) => zgrade(S, strana).reduce((z, i) => z + PRIHOD[S.tereni[i]], 0);
/* prazne zgrade u kojima strana može kupiti tu vrstu */
const slobodneZgrade = (S, strana, vrsta) => zgrade(S, strana).filter(i => PONUDA[S.tereni[i]]?.includes(vrsta) && !jedinicaNa(S, i % S.sirina, Math.floor(i / S.sirina)));
/* Kupljena jedinica stoji u zgradi i igra tek od idućeg poteza. Nedopuštena kupnja vraća null. */
function kupi(S, strana, vrsta, i) {
  if (S.novac[strana] < VRSTE[vrsta].trosak || !slobodneZgrade(S, strana, vrsta).includes(i)) return null;
  S.novac[strana] -= VRSTE[vrsta].trosak;
  const j = Object.assign(novaJedinica(S, vrsta, strana, i % S.sirina, Math.floor(i / S.sirina)), { mp: 0, napao: true, nova: S.potez });
  return { tip: 'kupnja', tko: j.id, snimka: slikaVida(S) };
}
/* kupnja neprijatelja: prvo dovoljno pješadije, PZO ako vidi avione, a dalje vrsta koje mu razmjerno najviše nedostaje */
function nabava(S, strana) {
  const broj = v => S.jedinice.filter(j => j.strana === strana && j.vrsta === v).length, dogadaji = [];
  const probaj = v => { const i = slobodneZgrade(S, strana, v)[0], e = i === undefined ? null : kupi(S, strana, v, i); if (e) dogadaji.push(e); };
  const kopno = S.jedinice.filter(j => j.strana === strana && !avion(j)).length;
  if (kopno > 4 && broj('lovac') + broj('bombarder') < 2) probaj(broj('lovac') ? 'bombarder' : 'lovac');
  const udio = { tenk: 1, pjesadija: 1.3, topnistvo: .6 }, V = vidljivo(S, strana);
  probaj(broj('pjesadija') < 3 ? 'pjesadija' : !broj('protuzracna') && S.jedinice.some(j => j.strana !== strana && avion(j) && vidiJedinicu(S, strana, j, V)) ? 'protuzracna'
    : Object.keys(udio).reduce((a, b) => broj(b) / udio[b] < broj(a) / udio[a] ? b : a));
  return dogadaji;
}

/* ---------- neprijatelj i tijek poteza ---------- */
const mjesto = (S, i) => ({ x: i % S.sirina, y: Math.floor(i / S.sirina) });
/* najbolji napad s nekog od ponuđenih polja na nekoga koga vidi, ili null */
function najboljiNapad(S, j, polja, d = null) {
  const V = vidljivo(S, j.strana), mete = S.jedinice.filter(m => m.strana !== j.strana && vidiJedinicu(S, j.strana, m, V));
  let naj = null;
  if (smijePucati(j)) for (const p of polja) for (const m of mete) {
    const a = { ...j, ...p };
    if (!dobacuje(S, a, m)) continue;
    const r = izracun(S, a, m);
    if (!r.pada && (r.steta < r.kontra || avion(j) && r.steta < 2)) continue;                      // ne juriša na svoju štetu
    const v = Math.min(r.steta, m.hp) + (r.pada ? 8 : 0) + (m.vrsta === 'topnistvo' || avion(m) ? 2 : 0) - r.kontra * .7 + zaklon(S, a) * .8 - (d ? d[indeks(S, p.x, p.y)] * .01 : 0);
    if (!naj || v > naj.v) naj = { v, p, m };
  }
  return naj;
}
/* Napada ako ovaj potez može. Inače prilazi najbližem protivniku kojeg vidi, pa mjestu gdje ga je zadnji put vidio,
   pa najbližoj tuđoj zgradi. Pješadija usput zauzima zgrade. Avion bez vidljive mete čeka, a prazan ili oštećen ide na aerodrom.
   Protuzračna obrana prati svoje. Tko čuva svoje mjesto, ne miče se s njega. */
function potezNeprijatelja(S, j) {
  const P = putovi(S, j), dogadaji = [], ovdje = { x: j.x, y: j.y }, V = vidljivo(S, j.strana);
  const stani = p => { if (p.x !== j.x || p.y !== j.y) { const e = kreni(S, j, p.x, p.y); if (e.polja.length > 1) dogadaji.push(e); } };
  const v = VRSTE[j.vrsta], tuDo = i => P.d[i] <= j.mp && !P.zauzeto.has(i);
  /* najdalje slobodno polje na putu do i za koje ima MP-a */
  const premaPolju = i => { for (; P.od[i] >= 0; i = P.od[i]) if (tuDo(i)) return stani(mjesto(S, i)); };
  if (avion(j) && !j.cuva) {
    if (!leti(S, j) && (j.zaliha < v.zaliha || j.hp < v.hp * .7)) return dogadaji;
    if (j.zaliha === 0 || j.hp <= v.hp * .4) {
      const dom = S.tereni.flatMap((x, i) => x === 'aerodrom' && S.vlasnik[i] === j.strana && !P.zauzeto.has(i) && P.d[i] < Infinity ? [i] : []).sort((a, b) => P.d[a] - P.d[b]);
      if (dom.length) premaPolju(dom[0]);
      return dogadaji;
    }
  }
  /* koga vrijedi tražiti: one koje može gađati, a za avionima idu samo lovci */
  const mete = S.jedinice.filter(m => m.strana !== j.strana && snaga(S, j, m) && (!leti(S, m) || j.vrsta === 'lovac') && vidiJedinicu(S, j.strana, m, V));
  const t = S.trag[j.strana];
  if (mete.length && !avion(j)) { const m = mete.reduce((a, b) => udaljenost(j, b) < udaljenost(j, a) ? b : a); S.trag[j.strana] = { x: m.x, y: m.y }; }
  else if (!avion(j) && t && V[indeks(S, t.x, t.y)]) S.trag[j.strana] = null;                         // tamo više nema nikoga
  /* pješadija prvo zauzme zgradu koju može doseći, tvornicu prije ostalih */
  const plijen = j.cuva ? [] : S.tereni.flatMap((x, i) => zauzimljivo(S, j, i) && P.d[i] && P.d[i] < Infinity ? [{ i, v: P.d[i] - (x === 'tvornica' ? 3 : 0) }] : []).sort((a, b) => a.v - b.v);
  const odmah = plijen.find(p => tuDo(p.i));
  const naj = odmah ? null : najboljiNapad(S, j, j.cuva || VRSTE[j.vrsta].mirno ? [ovdje] : [ovdje, ...doseg(S, j, P)], P.d);
  if (odmah) stani(mjesto(S, odmah.i));
  else if (naj) stani(naj.p);
  else if (!j.cuva) {
    /* odredišta: mjesta s kojih bi mogao napasti; ona na kojima stoji netko njegov dolaze zadnja */
    let kamo = P.d.flatMap((d, i) => d && d < Infinity && mete.some(m => dobacuje(S, { ...j, ...mjesto(S, i) }, m)) ? [{ i, v: d + (P.zauzeto.has(i) ? 1000 : 0) }] : []);
    if (avion(j)) { if (!kamo.length && !leti(S, j)) kamo = susjedi(S, j.x, j.y).map(p => ({ i: indeks(S, p.x, p.y), v: 0 })).filter(k => tuDo(k.i)); }   // oslobodi pistu
    else if (v.stiti) {
      const svoji = S.jedinice.filter(q => q.strana === j.strana && !avion(q) && !VRSTE[q.vrsta].stiti && !q.cuva).sort((a, b) => udaljenost(a, j) - udaljenost(b, j));
      if (svoji.length && udaljenost(svoji[0], j) > 1) kamo = susjedi(S, svoji[0].x, svoji[0].y).map(p => indeks(S, p.x, p.y)).filter(i => P.d[i] < Infinity && !P.zauzeto.has(i)).map(i => ({ i, v: P.d[i] }));
    } else if (!kamo.length && !mete.length) {
      const q = S.trag[j.strana], tude = S.tereni.flatMap((x, i) => S.vlasnik[i] && S.vlasnik[i] !== j.strana ? susjedi(S, i % S.sirina, Math.floor(i / S.sirina)).map(p => indeks(S, p.x, p.y)) : []);
      if (q) kamo = [indeks(S, q.x, q.y)];
      else if (!v.zauzima && tude.length) kamo = tude.some(i => !P.d[i]) ? [] : tude;           // ostali stanu pokraj zgrade da pješadiji ne zatvore ulaz
      else kamo = S.tereni.flatMap((x, i) => x === 'grad' && !V[i] ? [i] : []);
      kamo = kamo.filter(i => P.d[i] && P.d[i] < Infinity).map(i => ({ i, v: P.d[i] }));
    }
    if (plijen.length && (!kamo.length || plijen[0].v < kamo[0].v || !mete.length)) kamo = plijen;
    kamo.sort((a, b) => a.v - b.v);
    if (kamo.length) premaPolju(kamo[0].i);
  }
  const sad = najboljiNapad(S, j, [{ x: j.x, y: j.y }]);               // i nakon zasjede ili ako je putem nekoga ugledao
  if (sad) dogadaji.push(napadni(S, j, sad.m));
  return dogadaji;
}

/* početak poteza jedne strane: prihod, novi MP, a avionu na svom aerodromu puni zalihu i popravlja štetu. Vraća id-ove opskrbljenih. */
function obnovi(S, strana) {
  const opskrbljeni = []; S.novac[strana] += prihod(S, strana);
  for (const j of S.jedinice) if (j.strana === strana) {
    const v = VRSTE[j.vrsta]; j.mp = v.mp; j.napao = j.hodao = false;
    if (avion(j) && !leti(S, j) && S.vlasnik[indeks(S, j.x, j.y)] === strana && (j.zaliha < v.zaliha || j.hp < v.hp)) { j.zaliha = v.zaliha; j.hp = Math.min(v.hp, j.hp + POPRAVAK); opskrbljeni.push(j.id); }
  }
  return opskrbljeni;
}

/* odigra potez neprijatelja, pa počinje naš sljedeći; vrati događaje za prikaz */
function krajPoteza(S) {
  const dogadaji = [];
  obnovi(S, 'oni');
  for (const j of S.jedinice.filter(q => q.strana === 'oni')) if (j.hp > 0 && !ishod(S)) dogadaji.push(...potezNeprijatelja(S, j));
  if (!ishod(S)) dogadaji.push(...nabava(S, 'oni'));
  S.potez++;
  const tko = obnovi(S, 'mi'); if (tko.length) dogadaji.push({ tip: 'opskrba', tko });
  /* pojačanje staje na zadano polje ili najbliže slobodno koje mu odgovara */
  for (const d of S.dolasci) if (d.potez === S.potez && !ishod(S)) {
    const novi = d.jedinice.flatMap(([vrsta, strana, x, y]) => {
      const p = S.tereni.map((_, i) => mjesto(S, i)).filter(q => !jedinicaNa(S, q.x, q.y) && VRSTE[vrsta].cijena[teren(S, q.x, q.y)]).sort((a, b) => udaljenost(a, { x, y }) - udaljenost(b, { x, y }))[0];
      return p ? [novaJedinica(S, vrsta, strana, p.x, p.y).id] : [];
    });
    dogadaji.push({ tip: 'dolazak', tko: novi, snimka: slikaVida(S) });
  }
  return dogadaji;
}
