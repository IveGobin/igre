'use strict';
/* Pravila igre, bez crtanja i unosa. Stanje S je običan objekt koji se sprema kao JSON.
   Mijenja ga samo izvedi(S, naredba): isto sjeme i iste naredbe uvijek daju isto stanje. */

const VERZIJA_STANJA = 11;

/* ---------- slučajni brojevi ---------- */
/* mulberry32; stanje generatora je u S.rng, pa se sprema i ponavlja zajedno s igrom */
function slucajno(S) {
  S.rng = (S.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const slucajnoOd = (S, a, b) => a + Math.floor(slucajno(S) * (b - a + 1));
const sreca = (S, postotak) => slucajno(S) * 100 < postotak;

/* ---------- karta ---------- */
/* što osoba nosi kad kreće s početnom opremom */
const pocetnaOprema = p => ({ id: p.id, zdravlje: p.zdravlje, metaka: p.metaka || ORUZJA[p.oruzje].spremnik, pricuva: p.pricuva, zavoja: p.zavoja, granata: p.granata, baklji: p.baklji });
const novaOsoba = (e, mjesto) => ({ id: e.id, ...mjesto, zdravlje: e.zdravlje, ab: BALANS.ab, metaka: e.metaka, pricuva: e.pricuva, zavoja: e.zavoja, granata: e.granata, baklji: e.baklji,
  svjetiljka: true, straza: false, krvari: 0, mrtav: false, smeten: false, drzi: '' });   // smeten: šišmiš mu kvari ciljanje; drzi: tko ga ne pušta
function noviNeprijatelj(S, vrsta, x, y) {
  const v = NEPRIJATELJI[vrsta];
  return { id: 'n' + (++S.rodjeno), vrsta, x, y, zdravlje: v.zdravlje, ab: v.ab, stanje: 'miruje', trag: null, udaraca: 0, pauza: 0 };
}
/* ekipa: tko ide i što nosi (iz kampa); bez nje kreću svi, zdravi i s početnom opremom */
function novoStanje(stanicaId, sjeme, ekipa = PREZIVJELI.map(pocetnaOprema)) {
  const stanica = STANICE[stanicaId], redci = stanica.karta;
  const S = {
    v: VERZIJA_STANJA, stanica: stanicaId, rng: sjeme | 0,
    sirina: redci[0].length, visina: redci.length, polja: [],
    potez: 1, ljudi: [], neprijatelji: [], sumovi: [],   // sumovi: što se čulo u zadnjem potezu neprijatelja
    osteceno: {}, baklje: [],                          // preostala izdržljivost načetih polja; baklje koje gore: x, y, jos (poteza)
    cilj: stanica.cilj ? { ...stanica.cilj, uzeto: 0, pokrenut: stanica.cilj.tip === 'bijeg', otvoreno: stanica.cilj.tip === 'bijeg', val: 0 } : null, struja: stanica.struja ? { stalna: stanica.struja === 'stalna', osigurac: 0 } : null, zalihe: {}, nadjeno: {}, ishod: '', rodjeno: 0,
    kartaV: 0, rasvjeta: STANICE[stanicaId].rasvjeta,   // kartaV raste sa svakom promjenom karte
  };
  const mjesta = {};
  redci.forEach((red, y) => [...red].forEach((znak, x) => {
    if (znak >= '1' && znak <= '9') { mjesta[znak] = { x, y }; znak = '.'; }
    const vrsta = NEPRIJATELJ_NA_KARTI[znak];
    if (vrsta) { S.neprijatelji.push(noviNeprijatelj(S, vrsta, x, y)); znak = '.'; }
    if (znak === 'z') S.zalihe[S.polja.length] = (stanica.zalihe || [])[Object.keys(S.zalihe).length] || {};
    S.polja.push(znak);
  }));
  S.ljudi = ekipa.map((e, i) => novaOsoba(e, mjesta[i + 1]));
  S.znano = S.polja.map(() => 0);                  // 1 je polje koje je ekipa ikad vidjela
  zapamti(S);
  return S;
}

const naKarti = (S, x, y) => x >= 0 && y >= 0 && x < S.sirina && y < S.visina;
const indeks = (S, x, y) => y * S.sirina + x;
const polje = (S, x, y) => naKarti(S, x, y) ? S.polja[indeks(S, x, y)] : '#';
const prolazno = (S, x, y) => POLJA[polje(S, x, y)].prolaz;
const jeVrata = (S, x, y) => !!POLJA[polje(S, x, y)].vrata;
const ziv = o => o.zdravlje > 0;
const osoba = (S, id) => S.ljudi.find(o => o.id === id);
const bice = (S, id) => osoba(S, id) || S.neprijatelji.find(o => o.id === id);
/* podaci o vrsti: ime, oružje, najveće zdravlje */
const podaciBica = o => o.vrsta ? NEPRIJATELJI[o.vrsta] : OSOBE.find(p => p.id === o.id);
/* Pali su bez zdravlja: dok je krvari veće od 0 mogu se spasiti zavojem, a onda su mrtvi. Ne zauzimaju polje. */
const tkoJeNa = (S, x, y) => S.ljudi.find(o => o.x === x && o.y === y && ziv(o)) || S.neprijatelji.find(o => o.x === x && o.y === y && ziv(o));

/* ---------- kretanje ---------- */
const SMJEROVI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

/* Cijena jednog koraka ili Infinity. Dijagonalno se ne može oko ugla zida, stupa ili sanduka. */
function cijenaKoraka(S, x, y, dx, dy, slobodno, leti = false) {
  const moze = (a, b) => prolazno(S, a, b) || (leti && !neprozirno(S, a, b));
  if (!moze(x + dx, y + dy) || !slobodno(x + dx, y + dy)) return Infinity;
  const voda = !leti && POLJA[polje(S, x + dx, y + dy)].voda ? BALANS.cijena.voda : 0;
  if (!dx || !dy) return BALANS.cijena.korak + voda;
  return moze(x + dx, y) && moze(x, y + dy) ? BALANS.cijena.dijagonala + voda : Infinity;
}
const leti = o => !!(o.vrsta && NEPRIJATELJI[o.vrsta].leti);
/* Sva voda povezana sa žicama: 1 je polje na kojem prži */
function strujnaPolja(S) {
  const t = pamti(S);
  if (t.struja) return t.struja;
  const m = t.struja = new Uint8Array(S.polja.length), red = [];
  S.polja.forEach((z, i) => { if (POLJA[z].zica) { m[i] = 1; red.push(i); } });
  while (red.length) { const i = red.pop(); for (const j of [i + 1, i - 1, i + S.sirina, i - S.sirina]) if (!m[j] && S.polja[j] && POLJA[S.polja[j]].voda) { m[j] = 1; red.push(j); } }
  return m;
}
/* Drži li nekoga pijavica */
const drzan = (S, o) => { const n = o.drzi && S.neprijatelji.find(q => q.id === o.drzi); return !!n && ziv(n) && udaljenost(n, o) < 1.5; };
/* Preživjeli ne može planirati put kroz neviđeno, a neprijatelj kojeg ekipa ne vidi ne odaje se zaobilaženjem */
function slobodnoZa(S, o) {
  if (o.vrsta) return (x, y) => !tkoJeNa(S, x, y);
  return (x, y) => { const t = tkoJeNa(S, x, y); return !!S.znano[indeks(S, x, y)] && (!t || (!!t.vrsta && !vidiSe(S, t))); };
}

/* Najjeftiniji put od osobe do svakog polja (Dijkstra). d je cijena, od je prethodno polje.
   probija: znakovi polja koja se smiju srušiti na putu; tezina(i): dodatak zbog kojeg se polje izbjegava, a ne plaća */
function dohvat(S, o, { probija = '', tezina = null } = {}) {
  const n = S.polja.length, w = S.sirina, d = new Array(n).fill(Infinity), od = new Array(n).fill(-1), poc = indeks(S, o.x, o.y), let1 = leti(o), C = BALANS.cijena;
  d[poc] = 0;
  if (!o.vrsta && drzan(S, o)) return { d, od };
  /* vrsta polja unaprijed: 0 zatvoreno, 1 prolaz, 2 voda, 3 zauzeto (kroz ugao se smije), 4 ruši se */
  const v = new Uint8Array(n), zica = S.struja && S.struja.stalna && !let1 ? strujnaPolja(S) : null;
  for (let i = 0; i < n; i++) {
    const p = POLJA[S.polja[i]];
    v[i] = p.prolaz || (let1 && !p.neprozirno) ? (!o.vrsta && !S.znano[i]) || (zica && zica[i]) ? 3 : p.voda && !let1 ? 2 : 1 : probija && probija.includes(S.polja[i]) ? 4 : 0;
  }
  const zauzmi = q => { const i = indeks(S, q.x, q.y); if (v[i] && i !== poc) v[i] = 3; };
  for (const q of S.ljudi) if (ziv(q)) zauzmi(q);
  for (const q of S.neprijatelji) if (ziv(q) && (o.vrsta || vidiSe(S, q))) zauzmi(q);
  /* binarna hrpa brojeva: cijena * 131072 + polje (cijene su višekratnici od pola), pa je pri istoj cijeni prvo manje polje */
  const red = [poc]; let kom = 1;
  const dodaj = e => { let i = kom++; while (i) { const r = (i - 1) >> 1; if (red[r] <= e) break; red[i] = red[r]; i = r; } red[i] = e; };
  const uzmi = () => {
    const vrh = red[0], e = red[--kom];
    if (kom) { let i = 0; for (;;) { let m = 2 * i + 1; if (m >= kom) break; if (m + 1 < kom && red[m + 1] < red[m]) m++; if (red[m] >= e) break; red[i] = red[m]; i = m; } red[i] = e; }
    return vrh;
  };
  while (kom) {
    const e = uzmi(), i = e % 65536, c = (e - i) / 131072;
    if (c > d[i]) continue;
    const x = i % w;
    for (let k = 0; k < 8; k++) {
      const dx = SMJEROVI[k][0], dy = SMJEROVI[k][1], j = i + dy * w + dx, kos = k > 3;
      if (x + dx < 0 || x + dx >= w || j < 0 || j >= n) continue;
      const u = v[j]; let nc;
      if (u === 1 || u === 2) { if (kos && !((v[i + dx] & 3) && (v[i + dy * w] & 3))) continue; nc = c + (kos ? C.dijagonala : C.korak) + (u === 2 ? C.voda : 0); }
      else if (u === 4 && !kos) nc = c + C.probijanje + C.korak;
      else continue;
      if (tezina) nc += tezina(j);
      if (nc < d[j]) { d[j] = nc; od[j] = i; dodaj(nc * 131072 + j); }
    }
  }
  return { d, od };
}

/* Koraci do polja bez početnog, ili null ako puta nema */
function putDo(S, D, x, y) {
  if (!naKarti(S, x, y) || D.d[indeks(S, x, y)] === Infinity) return null;
  const put = [];
  for (let i = indeks(S, x, y); D.od[i] >= 0; i = D.od[i])
    put.unshift({ x: i % S.sirina, y: (i / S.sirina) | 0, cijena: D.d[i] });
  return put;
}

/* ---------- planovi: što bi se dogodilo, prije potvrde ---------- */
function planKretanja(S, o, x, y, D = dohvat(S, o)) {
  const put = putDo(S, D, x, y);
  if (!put || !put.length) return { tip: 'kreni', x, y, put: [], cijena: Infinity, moze: false, razlog: !o.vrsta && drzan(S, o) ? 'drže ga' : S.struja && S.struja.stalna && naKarti(S, x, y) && S.znano[indeks(S, x, y)] && strujnaPolja(S)[indeks(S, x, y)] ? 'pod naponom' : naKarti(S, x, y) && !o.vrsta && !S.znano[indeks(S, x, y)] ? 'nepoznato' : 'nema puta' };
  const cijena = D.d[indeks(S, x, y)];
  return { tip: 'kreni', x, y, put, cijena, moze: cijena <= o.ab, razlog: cijena <= o.ab ? '' : 'nema ab' };
}

/* Najbliže polje s kojeg se rukom dohvaća polje (x, y): c je cijena dolaska */
function uzPolje(S, D, x, y) {
  let naj = null;
  for (const [dx, dy] of SMJEROVI.slice(0, 4)) {
    const nx = x + dx, ny = y + dy, c = naKarti(S, nx, ny) ? D.d[indeks(S, nx, ny)] : Infinity;
    if (c < Infinity && (!naj || c < naj.c)) naj = { x: nx, y: ny, c };
  }
  return naj;
}
/* Radnja na polju: kutija sa zalihama, ćelija, generator, sklopka ili zatrpan prolaz */
const radnjaNa = (S, x, y) => POLJA[polje(S, x, y)].radnja || '';
function planRadnje(S, o, x, y, D = dohvat(S, o)) {
  const radnja = radnjaNa(S, x, y), plan = { tip: 'radnja', radnja, x, y, put: [], cijena: Infinity, moze: false, razlog: '' };
  if (!radnja) return { ...plan, razlog: 'nema radnje' };
  if (radnja === 'eksploziv' && S.cilj.pokrenut) return { ...plan, razlog: 'već gori' };
  if (radnja === 'sklopka') {
    if (S.struja.osigurac) return { ...plan, razlog: 'osigurač' };
    plan.gasi = S.struja.stalna;
    if (!plan.gasi) plan.pogodi = uStruji(S).filter(q => !q.vrsta || vidiSe(S, q)).map(q => ({ tko: q.id, x: q.x, y: q.y, steta: q.vrsta ? BALANS.struja.steta : BALANS.struja.ljudima }));
  }
  const naj = uzPolje(S, D, x, y);
  if (!naj) return { ...plan, razlog: 'nema puta' };
  const cijena = naj.c + BALANS.cijena[radnja];
  return { ...plan, put: putDo(S, D, naj.x, naj.y), cijena, moze: cijena <= o.ab, razlog: cijena <= o.ab ? '' : 'nema ab' };
}
/* tko stoji u vodi sa žicama */
const uStruji = S => { const m = strujnaPolja(S); return [...S.ljudi, ...S.neprijatelji].filter(q => ziv(q) && !leti(q) && m[indeks(S, q.x, q.y)]); };
function okreniSklopku(S, o, x, y, dog) {
  const G = S.struja, polja = strujnaPolja(S);
  o.ab -= BALANS.cijena.sklopka;
  if (G.stalna) G.stalna = false; else G.osigurac = BALANS.struja.osigurac + 1;              // +1 jer se smanjuje već na kraju ovog poteza
  dog.push({ tip: 'sklopka', tko: o.id, x, y, ab: o.ab, udar: G.osigurac > 0 });
  if (!G.osigurac) return;
  dog.push({ tip: 'struja', voda: S.polja.flatMap((z, i) => polja[i] ? [i] : []) });
  buka(S, { x, y }, BALANS.bukaRadnje.sklopka, dog, null, true);
  for (const q of uStruji(S)) ozlijedi(S, q, slucajnoOd(S, ...(q.vrsta ? BALANS.struja.steta : BALANS.struja.ljudima)), { x, y }, dog);
}
function izvrsiRadnju(S, o, x, y, dog) {
  if (radnjaNa(S, x, y) === 'sklopka') return okreniSklopku(S, o, x, y, dog);
  const radnja = radnjaNa(S, x, y), i = indeks(S, x, y), znak = POLJA[S.polja[i]].postaje, polja = [{ x, y, znak }];
  o.ab -= BALANS.cijena[radnja];
  promijeniPolje(S, x, y, znak);
  const e = { tip: radnja, tko: o.id, x, y, ab: o.ab, polja };
  if (radnja === 'zalihe') {
    S.cilj.uzeto++; e.nadjeno = S.zalihe[i]; delete S.zalihe[i];
    for (const [k, v] of Object.entries(e.nadjeno)) S.nadjeno[k] = (S.nadjeno[k] || 0) + v;
  } else if (radnja === 'oslobodi') {
    const novi = OSOBE.find(p => p.id === (STANICE[S.stanica].zarobljenik || GOST.id));
    S.ljudi.push({ ...novaOsoba(pocetnaOprema(novi), { x, y }), svjetiljka: false }); e.osoba = novi.id;
  } else {
    S.cilj.pokrenut = true;
    if (radnja === 'generator') S.polja.forEach((z, j) => { if (z === 'n') polja.push({ x: j % S.sirina, y: j / S.sirina | 0, znak: 'l' }); });
    for (const p of polja.slice(1)) promijeniPolje(S, p.x, p.y, p.znak);
  }
  zapamti(S); e.snimka = snimka(S); dog.push(e);
  if (BALANS.bukaRadnje[radnja]) buka(S, { x, y }, BALANS.bukaRadnje[radnja], dog, null, true);
}

/* ---------- cilj misije ---------- */
function uIzlazu(S, o) { const z = STANICE[S.stanica].izlaz; return !!z && o.x >= z[0] && o.y >= z[1] && o.x <= z[2] && o.y <= z[3]; }
function ciljIspunjen(S) {
  const c = S.cilj;
  return !!c && (c.tip === 'zalihe' ? c.uzeto >= c.treba : c.tip === 'spas' ? S.ljudi.some(o => podaciBica(o).gost && ziv(o)) : c.tip === 'prolaz' ? true : c.tip === 'ubij' ? !S.neprijatelji.some(n => n.vrsta === c.vrsta && ziv(n)) : c.otvoreno);
}
/* Uspjeh: cilj je ispunjen, nitko ne krvari i svi živi su na izlazu */
function provjeriKraj(S, dog) {
  if (poraz(S)) S.ishod = 'poraz';
  else if (ciljIspunjen(S) && S.ljudi.every(o => o.mrtav || (ziv(o) && uIzlazu(S, o)))) { S.ishod = 'pobjeda'; dog.push({ tip: 'pobjeda' }); }
}
/* Kad je cilj pokrenut (generator, eksploziv ili bijeg od početka), sa strana stižu novi neprijatelji. Nakon zadanog broja poteza otvara se izlaz. */
function odbrojavaj(S, dog) {
  const c = S.cilj, st = STANICE[S.stanica];
  if (!c || !c.pokrenut) return;
  const g = S.polja.findIndex(z => z === 'h' || z === 'Q'), netko = S.ljudi.filter(ziv)[0], meta = g >= 0 ? { x: g % S.sirina, y: g / S.sirina | 0 } : { x: netko.x, y: netko.y };
  for (const vrsta of st.valovi[Math.min(c.val, st.valovi.length - 1)]) {
    if (S.neprijatelji.filter(ziv).length >= BALANS.najviseNeprijatelja) break;
    const slobodni = st.ulazi.filter(([x, y]) => !tkoJeNa(S, x, y)), mrak = slobodni.filter(([x, y]) => !ekipaVidi(S, { x, y })), moguci = mrak.length ? mrak : slobodni;
    if (!moguci.length) break;
    const [x, y] = moguci[slucajnoOd(S, 0, moguci.length - 1)], n = { ...noviNeprijatelj(S, vrsta, x, y), stanje: 'istrazuje', trag: { ...meta } };
    S.neprijatelji.push(n); dog.push({ tip: 'dolazak', tko: n.id, x, y });
    if (!ekipaVidi(S, n)) cujSe(S, n, 99, 'korak', dog);
  }
  c.val++;
  if (c.otvoreno) return;
  c.drzi--;
  if (c.drzi > 0) return;
  c.otvoreno = true;
  if (c.tip === 'rusenje') return digniProlaz(S, meta, dog);
  const polja = S.polja.flatMap((z, i) => z === 'k' ? [{ x: i % S.sirina, y: i / S.sirina | 0, znak: 'K' }] : []), { x, y } = polja[polja.length >> 1];
  for (const p of polja) promijeniPolje(S, p.x, p.y, p.znak);
  zapamti(S);
  dog.push({ tip: 'izlaz', x, y, polja, snimka: snimka(S) });
}

function digniProlaz(S, p, dog) {
  const polja = S.polja.flatMap((z, i) => 'qQ'.includes(z) ? [{ x: i % S.sirina, y: i / S.sirina | 0, znak: 'r' }] : []);
  for (const q of polja) promijeniPolje(S, q.x, q.y, q.znak);
  zapamti(S);
  dog.push({ tip: 'izlaz', ...p, polja, prasak: true, snimka: snimka(S) });
  eksplodiraj(S, p, BALANS.mina, 1, dog);
}

/* Dolazak do najbližeg polja uz vrata, pa otvaranje ili zatvaranje */
function planVrata(S, o, x, y, D = dohvat(S, o)) {
  const plan = { tip: 'vrata', x, y, put: [], cijena: Infinity, moze: false, razlog: '', otvara: polje(S, x, y) === '+' };
  if (!jeVrata(S, x, y)) return { ...plan, razlog: 'nisu vrata' };
  const naj = uzPolje(S, D, x, y);
  if (!naj) return { ...plan, razlog: 'nema puta' };
  plan.put = putDo(S, D, naj.x, naj.y);
  plan.cijena = naj.c + BALANS.cijena.vrata;
  if (!plan.otvara && (tkoJeNa(S, x, y) || S.ljudi.some(q => q.x === x && q.y === y && !q.mrtav))) return { ...plan, razlog: 'zauzeto' };
  return { ...plan, moze: plan.cijena <= o.ab, razlog: plan.cijena <= o.ab ? '' : 'nema ab' };
}

/* Zavoj sebi ili nekome do koga se može doći; paloga diže na noge */
function planZavoja(S, o, c, D = dohvat(S, o)) {
  const p = podaciBica(c), kolicina = podaciBica(o).snaga === 'zavoj' ? BALANS.zavoj.bolnicarka : BALANS.zavoj.lijeci;
  const plan = { tip: 'zavoj', meta: c.id, x: c.x, y: c.y, put: [], cijena: Infinity, moze: false, razlog: '', lijeci: Math.min(kolicina, p.zdravlje - c.zdravlje), dize: !ziv(c) };
  const ne = razlog => ({ ...plan, razlog });
  if (c.mrtav) return ne('mrtav');
  if (c.zdravlje >= p.zdravlje) return ne('nema rana');
  if (!o.zavoja) return ne('nema zavoja');
  if (!ziv(c) && tkoJeNa(S, c.x, c.y)) return ne('nad palim');
  let c0 = 0;
  if (c !== o && !uDohvatu(S, o, c)) {
    let naj = null;
    for (const [dx, dy] of SMJEROVI) {
      const q = { x: c.x + dx, y: c.y + dy };
      if (!naKarti(S, q.x, q.y) || !uDohvatu(S, q, c)) continue;
      const d = D.d[indeks(S, q.x, q.y)];
      if (d < Infinity && (!naj || d < naj.d)) naj = { ...q, d };
    }
    if (!naj) return ne('nema puta');
    plan.put = putDo(S, D, naj.x, naj.y); c0 = naj.d;
  }
  plan.cijena = c0 + BALANS.cijena.zavoj;
  return { ...plan, moze: plan.cijena <= o.ab, razlog: plan.cijena <= o.ab ? '' : 'nema ab' };
}

/* ---------- linija pogleda i metka ---------- */
/* Polja kojima prolazi dužina; središta polja su cijeli brojevi. Točno kroz ugao prolazi se dijagonalno,
   a rub su tada dva polja sa strane. t je dio puta na kojem se u polje ulazi. */
function zraka(ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, sx = Math.sign(dx), sy = Math.sign(dy), E = 1e-9, polja = [];
  let x = Math.round(ax), y = Math.round(ay);
  let tX = sx ? (x + sx / 2 - ax) / dx : Infinity, tY = sy ? (y + sy / 2 - ay) / dy : Infinity;
  while (Math.min(tX, tY) < 1 - E) {
    const t = Math.min(tX, tY), oba = Math.abs(tX - tY) < E;
    const rub = oba ? [[x + sx, y], [x, y + sy]] : null;
    if (oba || tX < tY) { x += sx; tX += 1 / Math.abs(dx); }
    if (oba || tY === t) { y += sy; tY += 1 / Math.abs(dy); }
    polja.push({ x, y, t, rub });
  }
  return polja;
}
const neprozirno = (S, x, y) => !!POLJA[polje(S, x, y)].neprozirno;
const zapinje = (S, k) => neprozirno(S, k.x, k.y) || (!!k.rub && k.rub.every(([x, y]) => neprozirno(S, x, y)));

/* Vidi li se s jednog polja drugo. Iza ugla se može nagnuti, zato se gleda iz pet točaka polja; pravilo je isto u oba smjera. */
const TOCKE = [[0, 0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]];
/* Isto što i zraka i zapinje, ali bez stvaranja objekata. cilj je polje koje smije biti neprozirno, kad se gađa sam zid. */
function cisto(S, ax, ay, bx, by, cilj = null) {
  const dx = bx - ax, dy = by - ay, sx = Math.sign(dx), sy = Math.sign(dy), E = 1e-9, kX = 1 / Math.abs(dx), kY = 1 / Math.abs(dy);
  let x = Math.round(ax), y = Math.round(ay);
  let tX = sx ? (x + sx / 2 - ax) / dx : Infinity, tY = sy ? (y + sy / 2 - ay) / dy : Infinity;
  while (Math.min(tX, tY) < 1 - E) {
    if (Math.abs(tX - tY) < E) {
      if (neprozirno(S, x + sx, y) && neprozirno(S, x, y + sy)) return false;
      x += sx; y += sy; tX += kX; tY += kY;
    } else if (tX < tY) { x += sx; tX += kX; } else { y += sy; tY += kY; }
    if (neprozirno(S, x, y) && !(cilj && cilj.x === x && cilj.y === y)) return false;
  }
  return true;
}
function linija(S, a, b, uPredmet = false) {
  for (const p of TOCKE) for (const q of TOCKE) {
    const od = { x: a.x + p[0], y: a.y + p[1] }, cilj = { x: b.x + q[0], y: b.y + q[1] };
    if (cisto(S, od.x, od.y, cilj.x, cilj.y, uPredmet ? b : null)) return { od, do: cilj };
  }
  return null;
}
const udaljenost = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- borba ---------- */
/* Najbolji zaklon mete na strani prema strijelcu: null, 'pola' ili 'puni' */
function zaklon(S, meta, od) {
  const u = udaljenost(meta, od) || 1, dx = od.x - meta.x, dy = od.y - meta.y;
  const strane = [[Math.sign(dx), 0, Math.abs(dx) / u], [0, Math.sign(dy), Math.abs(dy) / u]];
  let naj = null;
  for (const [sx, sy, dio] of strane) {
    if ((!sx && !sy) || dio < BALANS.gadjanje.smjerZaklona) continue;
    const z = POLJA[polje(S, meta.x + sx, meta.y + sy)].zaklon;
    if (z && naj !== 'puni') naj = z;
  }
  return naj;
}
/* Susjedno polje do kojeg se može i kročiti, pa nema udaraca oko ugla */
function uDohvatu(S, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const zrak = leti(a) || leti(b), moze = (x, y) => prolazno(S, x, y) || (zrak && !neprozirno(S, x, y));
  return Math.max(Math.abs(dx), Math.abs(dy)) === 1 && moze(b.x, b.y) && (!dx || !dy || (moze(b.x, a.y) && moze(a.x, b.y)));
}

/* Lampa, zid, vrata, sanduk ili drugi predmet kao meta */
function predmetNa(S, x, y) {
  const z = polje(S, x, y), p = POLJA[z];
  return p.izdrzljivost ? { id: `polje ${x},${y}`, predmet: true, lampa: z === 'l', ime: p.ime, x, y, zdravlje: preostalo(S, x, y) } : null;
}
const preostalo = (S, x, y) => S.osteceno[indeks(S, x, y)] || POLJA[polje(S, x, y)].izdrzljivost || 0;
/* šteta koju osoba oružjem radi predmetu */
const stetaPredmetu = (o, w, v) => Math.max(1, Math.round(v * w.lomi * (podaciBica(o).snaga === 'razbijanje' ? BALANS.rusenje.razbijac : 1)));

/* Skida izdržljivost polja; srušeno odmah mijenja prolaz, zaklon, pogled i svjetlo */
function osteti(S, x, y, kolicina, dog) {
  const ostalo = preostalo(S, x, y) - kolicina, p = POLJA[polje(S, x, y)];
  if (!p.izdrzljivost) return false;
  if (ostalo > 0) { S.osteceno[indeks(S, x, y)] = ostalo; dog.push({ tip: 'ostecenje', x, y, kolicina, ostalo }); return false; }
  const znak = p.postaje || 'r', lampa = znak === 'm';
  promijeniPolje(S, x, y, znak); zapamti(S);
  dog.push({ tip: lampa ? 'lampa' : 'rusenje', x, y, znak, ime: p.ime, snimka: snimka(S) });
  return !lampa;
}

/* vrsta je brzi, ciljani ili noz. stavke objašnjavaju iz čega je nastala vjerojatnost. */
function planNapada(S, o, c, vrsta, izStraze = false) {
  const g = BALANS.gadjanje, p = podaciBica(o), izbliza = vrsta === 'noz', w = ORUZJA[izbliza ? p.blisko : p.oruzje];
  const plan = { tip: 'napad', vrsta, meta: c.id, lampa: !!c.lampa, predmet: c.predmet ? c.ime : '', izdrzljivost: c.predmet ? c.zdravlje : 0, x: c.x, y: c.y, put: [], cijena: izStraze ? 0 : BALANS.cijena[vrsta], moze: false, razlog: '', izStraze,
    oruzje: w, steta: w.steta, sansa: 0, stavke: [], usput: [] };
  const ne = razlog => ({ ...plan, razlog });
  if (c.predmet) plan.steta = w.steta.map(v => stetaPredmetu(o, w, v));
  if (izbliza) {
    plan.sansa = c.predmet ? 100 : w.sansa - (c.vrsta && NEPRIJATELJI[c.vrsta].izmice || 0);
    if (c.lampa) return ne('lampa je visoko');
    if (c.predmet ? Math.abs(c.x - o.x) + Math.abs(c.y - o.y) !== 1 : !uDohvatu(S, o, c)) return ne('daleko za nož');
  } else {
    const u = udaljenost(o, c), l = linija(S, o, c, !!c.predmet), sv = BALANS.svjetlo;
    if (!l || (!o.vrsta && !(c.vrsta ? vidiSe(S, c) : ekipaVidi(S, c)))) return ne('ne vidi metu');
    if (u > w.domet) return ne('izvan dometa');
    const z = c.predmet ? null : zaklon(S, c, o), s = c.predmet ? 1 : svjetloNa(S, c), dalj = Math.round(Math.max(0, u - w.bliz) * w.pad);
    plan.linija = l;
    plan.stavke = [['cilj', p.cilj], [w.ime, w.tocnost], ['ciljani', vrsta === 'ciljani' ? g.ciljani : 0],
      ['straža', izStraze ? -(p.snaga === 'straza' ? BALANS.straza.kaznaStrijelca : BALANS.straza.kazna) : 0], ['udaljenost', -dalj], ['velika meta', c.predmet && !c.lampa ? BALANS.rusenje.velikaMeta : 0],
      ['šišmiš oko glave', o.smeten ? -BALANS.smetnja : 0], ['brza i mala meta', c.vrsta ? -(NEPRIJATELJI[c.vrsta].izmice || 0) : 0],
      [z === 'puni' ? 'puni zaklon' : 'poluzaklon', z ? -g.zaklon[z] : 0],
      s < sv.prag ? ['mrak', sv.mrak] : ['polumrak', s < sv.granicaPolumraka ? sv.polumrak : 0]].filter(([, v]) => v);
    plan.sansa = Math.max(g.najmanje, Math.min(g.najvise, plan.stavke.reduce((a, [, v]) => a + v, 0)));
    plan.usput = S.ljudi.filter(q => q !== o && q !== c && ziv(q) && uSnopu(S, o, c, q)).map(q => q.id);
    if (!o.vrsta && !o.metaka) return ne('prazan spremnik');
  }
  if (plan.cijena > o.ab) return ne('nema ab');
  return { ...plan, moze: true };
}
/* Može li promašaj prema c pogoditi q */
function uSnopu(S, o, c, q) {
  if (udaljenost(o, q) > BALANS.promasaj.let || !linija(S, o, q)) return false;
  let kut = Math.abs(Math.atan2(c.y - o.y, c.x - o.x) - Math.atan2(q.y - o.y, q.x - o.x));
  if (kut > Math.PI) kut = 2 * Math.PI - kut;
  const sirina = Math.atan(.5 / Math.max(.5, udaljenost(o, q)));
  return kut < BALANS.promasaj.otklon[1] * Math.PI / 180 + sirina;
}

function ozlijedi(S, c, kolicina, izvor, dog) {
  c.zdravlje = Math.max(0, c.zdravlje - kolicina);
  if (c.vrsta && ziv(c)) { c.stanje = 'lovi'; c.trag = { x: izvor.x, y: izvor.y }; }   // ranjeni zna odakle je pogođen
  dog.push({ tip: 'steta', tko: c.id, kolicina, zdravlje: c.zdravlje });
  if (!ziv(c)) {
    if (!c.vrsta) { c.krvari = BALANS.krvarenje; c.straza = false; c.ab = 0; }
    dog.push({ tip: 'pad', tko: c.id, snimka: snimka(S) });
    if (c.vrsta && NEPRIJATELJI[c.vrsta].puca) eksplodiraj(S, { x: c.x, y: c.y }, NEPRIJATELJI[c.vrsta].puca, 1, dog);
    if (c.vrsta && !S.neprijatelji.some(ziv) && !dog.some(e => e.tip === 'cisto')) dog.push({ tip: 'cisto' });
    if (!c.vrsta && poraz(S)) dog.push({ tip: 'poraz' });
  }
}
/* nitko ne stoji, ili je poginuo onaj koga se spašava */
const poraz = S => !S.ljudi.some(ziv) || S.ljudi.some(o => o.mrtav && podaciBica(o).gost);

function napadni(S, o, c, plan, dog) {
  o.ab -= plan.cijena;
  const izbliza = plan.vrsta === 'noz', [a, b] = plan.steta;
  if (!izbliza && !o.vrsta) o.metaka--;
  const pogodak = sreca(S, plan.sansa);
  const e = { tip: izbliza ? 'udarac' : 'hitac', tko: o.id, meta: c.id, x: c.x, y: c.y, pogodak, ab: o.ab, metaka: o.metaka };
  if (plan.izStraze) e.straza = true;
  dog.push(e);
  if (!izbliza && plan.oruzje.buka) buka(S, o, plan.oruzje.buka, dog, o, true);
  if (pogodak && c.predmet) {
    if (izbliza) buka(S, o, BALANS.buka.udarac, dog, o, true); else { e.od = plan.linija.od; e.do = plan.linija.do; }
    if (osteti(S, c.x, c.y, slucajnoOd(S, a, b), dog)) buka(S, c, BALANS.buka.lom, dog, o, true);
    return;
  }
  if (pogodak) { if (!izbliza) { e.od = plan.linija.od; e.do = plan.linija.do; } 
    if (o.vrsta && !c.vrsta) { if (NEPRIJATELJI[o.vrsta].smeta) c.smeten = true; if (NEPRIJATELJI[o.vrsta].drzi) c.drzi = o.id; }
    ozlijedi(S, c, slucajnoOd(S, a, b), o, dog); return;
  }
  if (izbliza) return;

  /* promašaj leti dalje malo ukrivo dok ga nešto ne zaustavi */
  const P = BALANS.promasaj, od = plan.linija.od;
  const otklon = (P.otklon[0] + slucajno(S) * (P.otklon[1] - P.otklon[0])) * (sreca(S, 50) ? 1 : -1) * Math.PI / 180;
  const kut = Math.atan2(plan.linija.do.y - od.y, plan.linija.do.x - od.x) + otklon;
  const kraj = { x: od.x + Math.cos(kut) * P.let, y: od.y + Math.sin(kut) * P.let };
  let t = 1, drugi = null, usput = null;                  // usput: predmet u kojem je metak završio
  for (const k of zraka(od.x, od.y, kraj.x, kraj.y)) {
    const tko = tkoJeNa(S, k.x, k.y);
    if (zapinje(S, k)) { t = k.t; usput = k; break; }
    if (tko && tko !== c && tko !== o && sreca(S, P.pogodiUsput)) { t = k.t; drugi = tko; break; }
    if (POLJA[polje(S, k.x, k.y)].zaklon && sreca(S, P.staneUZaklonu)) { t = k.t; usput = k; break; }
  }
  e.od = od; e.do = { x: od.x + (kraj.x - od.x) * t, y: od.y + (kraj.y - od.y) * t };
  if (drugi) ozlijedi(S, drugi, slucajnoOd(S, ...plan.oruzje.steta), o, dog);
  else if (usput && predmetNa(S, usput.x, usput.y) && osteti(S, usput.x, usput.y, stetaPredmetu(o, plan.oruzje, slucajnoOd(S, ...plan.oruzje.steta)), dog)) buka(S, usput, BALANS.buka.lom, dog, o, true);
}

/* ---------- bacanje ---------- */
/* Gdje bačeno padne: na ciljano polje, ili ispred prvoga što ga zaustavi. Leti i preko sanduka.
   Igrač planira samo po onome što zna (samoZnano), a nepoznat zid ga može iznenaditi. */
function padanje(S, o, x, y, samoZnano) {
  const smeta = (a, b) => neprozirno(S, a, b) && (!samoZnano || !!S.znano[indeks(S, a, b)]);
  const stoji = (a, b) => prolazno(S, a, b) || (samoZnano && naKarti(S, a, b) && !S.znano[indeks(S, a, b)]);
  let naj = null;
  for (const p of TOCKE) for (const q of TOCKE) {
    let zadnje = { x: o.x, y: o.y }, stiglo = o.x === x && o.y === y;
    for (const k of zraka(o.x + p[0], o.y + p[1], x + q[0], y + q[1])) {
      if (!naKarti(S, k.x, k.y) || smeta(k.x, k.y) || (k.rub && k.rub.every(([a, b]) => smeta(a, b)))) break;
      if (stoji(k.x, k.y)) { zadnje = { x: k.x, y: k.y }; stiglo = k.x === x && k.y === y; }
    }
    if (stiglo) return { x, y };
    if (!naj) naj = zadnje;                              // iz sredine u sredinu
  }
  return naj;
}
/* Koga i što bi eksplozija na polju p zahvatila; dio je 1 ili .5. Zid štiti ono što je iza njega. */
function zahvaceni(S, p, g = BALANS.granata) {
  const dio = d => d <= g.puna ? 1 : .5, bica = [], predmeti = [];
  for (const o of [...S.ljudi, ...S.neprijatelji]) { const d = udaljenost(o, p); if (ziv(o) && d <= g.radijus && linija(S, p, o)) bica.push({ o, dio: dio(d) }); }
  zaPoljaUKrugu(S, p, g.radijus, (x, y, d) => { if (predmetNa(S, x, y) && linija(S, p, { x, y }, true)) predmeti.push({ x, y, dio: dio(d) }); });
  return { bica, predmeti };
}
const stetaGranate = (v, dio) => Math.max(1, Math.round(v * dio));
const ZALIHA = { granata: 'granata', baklja: 'baklji' };
function planBacanja(S, o, x, y, vrsta) {
  const plan = { tip: 'bacanje', vrsta, x, y, put: [], cijena: BALANS.cijena.bacanje, moze: false, razlog: '', pad: { x, y }, pogodi: [], polja: [] };
  const ne = razlog => ({ ...plan, razlog });
  if (!o[ZALIHA[vrsta]]) return ne(vrsta === 'granata' ? 'nema granata' : 'nema baklji');
  if (!naKarti(S, x, y) || udaljenost(o, { x, y }) > BALANS.bacanje.domet) return ne('predaleko za bacanje');
  plan.pad = padanje(S, o, x, y, true);
  if (vrsta === 'granata') {
    const vidljivo = q => !q.vrsta || vidiSe(S, q);
    if (S.znano[indeks(S, plan.pad.x, plan.pad.y)]) {
      plan.pogodi = zahvaceni(S, plan.pad).bica.filter(q => vidljivo(q.o)).map(q => ({ tko: q.o.id, x: q.o.x, y: q.o.y, steta: BALANS.granata.steta.map(v => stetaGranate(v, q.dio)) }));
      zaPoljaUKrugu(S, plan.pad, BALANS.granata.radijus, (a, b, d, i) => { if (S.znano[i] && !neprozirno(S, a, b) && linija(S, plan.pad, { x: a, y: b })) plan.polja.push(i); });
    }
  }
  if (plan.cijena > o.ab) return ne('nema ab');
  return { ...plan, moze: true };
}
function baci(S, o, x, y, vrsta, dog) {
  const p = padanje(S, o, x, y, false);
  o.ab -= BALANS.cijena.bacanje; o[ZALIHA[vrsta]]--;
  dog.push({ tip: 'bacanje', tko: o.id, vrsta, od: { x: o.x, y: o.y }, x: p.x, y: p.y, ab: o.ab });
  if (vrsta === 'baklja') {
    S.baklje.push({ ...p, jos: BALANS.baklja.traje }); zapamti(S);
    dog.push({ tip: 'baklja', ...p, snimka: snimka(S) });
    return;
  }
  eksplodiraj(S, p, BALANS.granata, podaciBica(o).snaga === 'razbijanje' ? BALANS.rusenje.razbijac : 1, dog);
}
/* granata, eksploziv i nadutak: g su brojevi iz podataka, lomi množi štetu predmetima */
function eksplodiraj(S, p, g, lomi, dog) {
  const { bica, predmeti } = zahvaceni(S, p, g);
  dog.push({ tip: 'eksplozija', ...p, radijus: g.radijus });
  buka(S, p, g.buka, dog, null, true);
  for (const q of bica) if (ziv(q.o)) ozlijedi(S, q.o, stetaGranate(slucajnoOd(S, ...g.steta), q.dio), p, dog);
  for (const q of predmeti) osteti(S, q.x, q.y, stetaGranate(slucajnoOd(S, ...g.steta) * g.predmetima * lomi, q.dio), dog);
}
/* Baklje dogorijevaju nakon poteza neprijatelja */
function dogori(S, dog) {
  for (const b of S.baklje) b.jos--;
  if (S.baklje.every(b => b.jos > 0)) return;
  S.baklje = S.baklje.filter(b => b.jos > 0);
  dog.push({ tip: 'dogorjelo', snimka: snimka(S) });
}

/* ---------- buka i straža ---------- */
/* Neprijatelji u radijusu koji nikoga ne vide kreću prema mjestu buke. vidi: smije li se igraču pokazati odakle je. */
function buka(S, p, radijus, dog, izvor, vidi) {
  if (vidi) dog.push({ tip: 'buka', x: p.x, y: p.y, radijus });
  for (const n of S.neprijatelji) {
    if (n === izvor || !ziv(n) || udaljenost(n, p) > radijus * NEPRIJATELJI[n.vrsta].sluh) continue;
    if (S.ljudi.some(o => ziv(o) && biceVidi(S, n, o))) continue;
    n.stanje = 'istrazuje'; n.trag = { x: p.x, y: p.y };
  }
}

function planStraze(o) {
  const razlog = !o.metaka ? 'prazan spremnik' : o.ab < BALANS.cijena.brzi ? 'nema ab' : '';
  return { tip: 'straza', cijena: BALANS.cijena.brzi, moze: !razlog, razlog };
}
/* Neprijatelj je zakoračio: tko je na straži i vidi ga u dometu puca jednom. Ne puca ako bi mogao pogoditi suborca. */
function reagirajStraza(S, n, dog) {
  for (const o of S.ljudi) {
    if (!ziv(n)) return;
    if (!ziv(o) || !o.straza) continue;
    const plan = planNapada(S, o, n, 'brzi', true);
    if (!plan.moze || plan.usput.length || plan.sansa < BALANS.straza.najmanje) continue;
    o.straza = false;
    napadni(S, o, n, plan, dog);
  }
}

/* Na kraju igračeva poteza pali gube vrijeme */
function iskrvari(S, dog) {
  for (const o of S.ljudi) if (!ziv(o) && !o.mrtav) {
    o.krvari = Math.max(0, o.krvari - 1); o.mrtav = !o.krvari;
    dog.push({ tip: o.mrtav ? 'smrt' : 'krvari', tko: o.id, krvari: o.krvari });
  }
  if (poraz(S)) dog.push({ tip: 'poraz' });
}

function planPunjenja(o) {
  const w = ORUZJA[podaciBica(o).oruzje], cijena = BALANS.cijena.puni;
  const razlog = o.metaka >= w.spremnik ? 'pun spremnik' : !o.pricuva ? 'nema pričuve' : cijena > o.ab ? 'nema ab' : '';
  return { tip: 'puni', cijena, moze: !razlog, razlog };
}

/* Javlja neprijatelje koje ekipa prije nije vidjela; vraća true ako ih ima */
function javiNove(S, prije, dog) {
  const novi = uocljivi(S).filter(n => !prije.includes(n));
  for (const n of novi) { n.otkriven = true; dog.push({ tip: 'uocen', tko: n.id }); }
  return novi.length > 0;
}

/* ---------- naredbe ---------- */
/* Vraća popis događaja za prikaz, ili null ako naredba nije dopuštena; tada je stanje nepromijenjeno. */
function izvedi(S, n) {
  if (S.ishod || poraz(S)) return null;
  const dog = izvrsi(S, n);
  if (dog) provjeriKraj(S, dog);
  return dog;
}
function izvrsi(S, n) {
  const dog = [];
  if (n.tip === 'kraj') {
    iskrvari(S, dog); for (const o of S.ljudi) o.smeten = false;
    if (poraz(S)) return dog;
    dog.push({ tip: 'strana', strana: 'neprijatelji' });
    potezNeprijatelja(S, dog);
    if (poraz(S)) return dog;
    dogori(S, dog); odbrojavaj(S, dog); if (S.struja && S.struja.osigurac) S.struja.osigurac--;
    if (poraz(S)) return dog;
    S.potez++;
    for (const o of S.ljudi) { o.ab = ziv(o) ? BALANS.ab : 0; o.straza = false; }
    dog.push({ tip: 'strana', strana: 'igrac', broj: S.potez });
    return dog;
  }
  const o = osoba(S, n.tko);
  if (!o || !ziv(o)) return null;
  if (n.tip === 'napad') {
    const c = n.meta ? S.neprijatelji.find(q => q.id === n.meta && ziv(q)) : predmetNa(S, n.x, n.y);
    if (!c || !['brzi', 'ciljani', 'noz'].includes(n.vrsta)) return null;
    const plan = planNapada(S, o, c, n.vrsta);
    if (!plan.moze || (c.predmet && !ekipaVidi(S, c))) return null;
    const prije = uocljivi(S);
    napadni(S, o, c, plan, dog);
    zapamti(S); javiNove(S, prije, dog);
    return dog;
  }
  if (n.tip === 'bacanje') {
    if (!ZALIHA[n.vrsta] || !planBacanja(S, o, n.x, n.y, n.vrsta).moze) return null;
    const prije = uocljivi(S);
    baci(S, o, n.x, n.y, n.vrsta, dog);
    zapamti(S); if (!poraz(S)) javiNove(S, prije, dog);
    return dog;
  }
  if (n.tip === 'svjetiljka') {                    // besplatno, i kad nema bodova
    const prije = uocljivi(S);
    o.svjetiljka = !o.svjetiljka; zapamti(S);
    dog.push({ tip: 'svjetiljka', tko: o.id, pali: o.svjetiljka, snimka: snimka(S) });
    javiNove(S, prije, dog);
    return dog;
  }
  if (n.tip === 'straza') {                        // ponovno pritisnuta se otkazuje i vraća bodove
    if (!o.straza && !planStraze(o).moze) return null;
    o.straza = !o.straza; o.ab += o.straza ? -BALANS.cijena.brzi : BALANS.cijena.brzi;
    dog.push({ tip: 'straza', tko: o.id, ab: o.ab, straza: o.straza });
    return dog;
  }
  if (n.tip === 'puni') {
    if (!planPunjenja(o).moze) return null;
    const jos = Math.min(ORUZJA[podaciBica(o).oruzje].spremnik - o.metaka, o.pricuva);
    o.metaka += jos; o.pricuva -= jos; o.ab -= BALANS.cijena.puni;
    dog.push({ tip: 'punjenje', tko: o.id });
    return dog;
  }
  const plan = n.tip === 'kreni' ? planKretanja(S, o, n.x, n.y) : n.tip === 'vrata' ? planVrata(S, o, n.x, n.y) : n.tip === 'radnja' ? planRadnje(S, o, n.x, n.y)
    : n.tip === 'zavoj' && osoba(S, n.meta) ? planZavoja(S, o, osoba(S, n.meta)) : null;
  if (!plan || !plan.moze) return null;
  const abPrije = o.ab, prije = uocljivi(S); let mokro = false;
  for (const k of plan.put) {
    if (tkoJeNa(S, k.x, k.y)) return dog;
    o.x = k.x; o.y = k.y; o.ab = abPrije - k.cijena; zapamti(S);
    if (!mokro && POLJA[polje(S, k.x, k.y)].voda) { mokro = true; buka(S, o, BALANS.buka.voda, dog, null, true); }
    dog.push({ tip: 'korak', tko: o.id, x: o.x, y: o.y, ab: o.ab, snimka: snimka(S) });
    if (javiNove(S, prije, dog)) return dog;       // ugledao je nekoga: staje, ostatak bodova ostaje
  }
  if (plan.tip === 'vrata') {
    o.ab -= BALANS.cijena.vrata;
    promijeniPolje(S, n.x, n.y, plan.otvara ? '/' : '+'); zapamti(S);
    dog.push({ tip: 'vrata', tko: o.id, x: n.x, y: n.y, ab: o.ab, znak: polje(S, n.x, n.y), snimka: snimka(S) });
    javiNove(S, prije, dog);
  }
  if (plan.tip === 'radnja') { izvrsiRadnju(S, o, n.x, n.y, dog); javiNove(S, prije, dog); }
  if (plan.tip === 'zavoj') {
    const c = osoba(S, n.meta);
    o.ab -= BALANS.cijena.zavoj; o.zavoja--;
    c.zdravlje += plan.lijeci; c.krvari = 0; zapamti(S);
    dog.push({ tip: 'zavoj', tko: o.id, meta: c.id, x: c.x, y: c.y, ab: o.ab, kolicina: plan.lijeci, dize: plan.dize, snimka: snimka(S) });
    javiNove(S, prije, dog);
  }
  return dog;
}
