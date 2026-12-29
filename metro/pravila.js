'use strict';
/* Pravila igre, bez crtanja i unosa. Stanje S je običan objekt koji se sprema kao JSON.
   Mijenja ga samo izvedi(S, naredba): isto sjeme i iste naredbe uvijek daju isto stanje. */

const VERZIJA_STANJA = 7;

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
function novoStanje(stanicaId, sjeme) {
  const redci = STANICE[stanicaId].karta;
  const S = {
    v: VERZIJA_STANJA, stanica: stanicaId, rng: sjeme | 0,
    sirina: redci[0].length, visina: redci.length, polja: [],
    potez: 1, ljudi: [], neprijatelji: [], sumovi: [],   // sumovi: što se čulo u zadnjem potezu neprijatelja
    kartaV: 0, rasvjeta: STANICE[stanicaId].rasvjeta,   // kartaV raste sa svakom promjenom karte
  };
  const mjesta = {};
  redci.forEach((red, y) => [...red].forEach((znak, x) => {
    if (znak >= '1' && znak <= '9') { mjesta[znak] = { x, y }; znak = '.'; }
    const vrsta = NEPRIJATELJ_NA_KARTI[znak];
    if (vrsta) {
      const v = NEPRIJATELJI[vrsta];
      S.neprijatelji.push({ id: 'n' + (S.neprijatelji.length + 1), vrsta, x, y, zdravlje: v.zdravlje, ab: v.ab, stanje: 'miruje', trag: null, udaraca: 0 });
      znak = '.';
    }
    S.polja.push(znak);
  }));
  S.ljudi = PREZIVJELI.map((p, i) => ({ id: p.id, ...mjesta[i + 1], zdravlje: p.zdravlje, ab: BALANS.ab, metaka: ORUZJA[p.oruzje].spremnik, pricuva: p.pricuva, zavoja: p.zavoja, svjetiljka: true,
    straza: false, krvari: 0, mrtav: false }));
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
const podaciBica = o => o.vrsta ? NEPRIJATELJI[o.vrsta] : PREZIVJELI.find(p => p.id === o.id);
/* Pali su bez zdravlja: dok je krvari veće od 0 mogu se spasiti zavojem, a onda su mrtvi. Ne zauzimaju polje. */
const tkoJeNa = (S, x, y) => S.ljudi.find(o => o.x === x && o.y === y && ziv(o)) || S.neprijatelji.find(o => o.x === x && o.y === y && ziv(o));

/* ---------- kretanje ---------- */
const SMJEROVI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

/* Cijena jednog koraka ili Infinity. Dijagonalno se ne može oko ugla zida, stupa ili sanduka. */
function cijenaKoraka(S, x, y, dx, dy, slobodno) {
  if (!prolazno(S, x + dx, y + dy) || !slobodno(x + dx, y + dy)) return Infinity;
  if (!dx || !dy) return BALANS.cijena.korak;
  return prolazno(S, x + dx, y) && prolazno(S, x, y + dy) ? BALANS.cijena.dijagonala : Infinity;
}
/* Preživjeli ne može planirati put kroz neviđeno, a neprijatelj kojeg ekipa ne vidi ne odaje se zaobilaženjem */
function slobodnoZa(S, o) {
  if (o.vrsta) return (x, y) => !tkoJeNa(S, x, y);
  return (x, y) => { const t = tkoJeNa(S, x, y); return !!S.znano[indeks(S, x, y)] && (!t || (!!t.vrsta && !ekipaVidi(S, t))); };
}

/* Najjeftiniji put od osobe do svakog polja (Dijkstra). d je cijena, od je prethodno polje.
   probija: znakovi polja koja se smiju srušiti na putu; tezina(i): dodatak zbog kojeg se polje izbjegava, a ne plaća */
function dohvat(S, o, { probija = '', tezina = null } = {}) {
  const slobodno = slobodnoZa(S, o);
  const n = S.polja.length, d = new Array(n).fill(Infinity), od = new Array(n).fill(-1);
  const red = [[0, indeks(S, o.x, o.y)]];           // binarna hrpa: [cijena, polje]
  const manji = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  const dodaj = e => {
    let i = red.push(e) - 1;
    while (i && manji(red[i], red[(i - 1) >> 1])) {
      const r = (i - 1) >> 1; [red[i], red[r]] = [red[r], red[i]]; i = r;
    }
  };
  const uzmi = () => {
    const vrh = red[0], zadnji = red.pop();
    if (red.length) {
      red[0] = zadnji;
      for (let i = 0; ;) {
        let m = i;
        for (const k of [2 * i + 1, 2 * i + 2]) if (k < red.length && manji(red[k], red[m])) m = k;
        if (m === i) break;
        [red[i], red[m]] = [red[m], red[i]]; i = m;
      }
    }
    return vrh;
  };
  d[red[0][1]] = 0;
  while (red.length) {
    const [c, i] = uzmi();
    if (c > d[i]) continue;
    const x = i % S.sirina, y = (i / S.sirina) | 0;
    for (const [dx, dy] of SMJEROVI) {
      const j = i + dy * S.sirina + dx;
      let nc = c + cijenaKoraka(S, x, y, dx, dy, slobodno);
      if (probija && nc === Infinity && (!dx || !dy) && probija.includes(polje(S, x + dx, y + dy))) nc = c + BALANS.cijena.probijanje + BALANS.cijena.korak;
      if (tezina && nc < Infinity) nc += tezina(j);
      if (nc < d[j]) { d[j] = nc; od[j] = i; dodaj([nc, j]); }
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
  if (!put || !put.length) return { tip: 'kreni', x, y, put: [], cijena: Infinity, moze: false, razlog: naKarti(S, x, y) && !o.vrsta && !S.znano[indeks(S, x, y)] ? 'nepoznato' : 'nema puta' };
  const cijena = D.d[indeks(S, x, y)];
  return { tip: 'kreni', x, y, put, cijena, moze: cijena <= o.ab, razlog: cijena <= o.ab ? '' : 'nema ab' };
}

/* Dolazak do najbližeg polja uz vrata, pa otvaranje ili zatvaranje */
function planVrata(S, o, x, y, D = dohvat(S, o)) {
  const plan = { tip: 'vrata', x, y, put: [], cijena: Infinity, moze: false, razlog: '', otvara: polje(S, x, y) === '+' };
  if (!jeVrata(S, x, y)) return { ...plan, razlog: 'nisu vrata' };
  let naj = null;
  for (const [dx, dy] of SMJEROVI.slice(0, 4)) {
    const nx = x + dx, ny = y + dy;
    if (!naKarti(S, nx, ny)) continue;
    const c = D.d[indeks(S, nx, ny)];
    if (c < Infinity && (!naj || c < naj.c)) naj = { x: nx, y: ny, c };
  }
  if (!naj) return { ...plan, razlog: 'nema puta' };
  plan.put = putDo(S, D, naj.x, naj.y);
  plan.cijena = naj.c + BALANS.cijena.vrata;
  if (!plan.otvara && tkoJeNa(S, x, y)) return { ...plan, razlog: 'zauzeto' };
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
function cisto(S, ax, ay, bx, by) {               // isto što i zraka i zapinje, ali bez stvaranja objekata
  const dx = bx - ax, dy = by - ay, sx = Math.sign(dx), sy = Math.sign(dy), E = 1e-9, kX = 1 / Math.abs(dx), kY = 1 / Math.abs(dy);
  let x = Math.round(ax), y = Math.round(ay);
  let tX = sx ? (x + sx / 2 - ax) / dx : Infinity, tY = sy ? (y + sy / 2 - ay) / dy : Infinity;
  while (Math.min(tX, tY) < 1 - E) {
    if (Math.abs(tX - tY) < E) {
      if (neprozirno(S, x + sx, y) && neprozirno(S, x, y + sy)) return false;
      x += sx; y += sy; tX += kX; tY += kY;
    } else if (tX < tY) { x += sx; tX += kX; } else { y += sy; tY += kY; }
    if (neprozirno(S, x, y)) return false;
  }
  return true;
}
function linija(S, a, b) {
  for (const p of TOCKE) for (const q of TOCKE) {
    const od = { x: a.x + p[0], y: a.y + p[1] }, cilj = { x: b.x + q[0], y: b.y + q[1] };
    if (cisto(S, od.x, od.y, cilj.x, cilj.y)) return { od, do: cilj };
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
  return Math.max(Math.abs(dx), Math.abs(dy)) === 1 && prolazno(S, b.x, b.y) && (!dx || !dy || (prolazno(S, b.x, a.y) && prolazno(S, a.x, b.y)));
}

/* Lampa kao meta: gađa se kao i neprijatelj, a pogodak je gasi */
const lampaNa = (S, x, y) => polje(S, x, y) === 'l' ? { id: `lampa ${x},${y}`, lampa: true, x, y } : null;

/* vrsta je brzi, ciljani ili noz. stavke objašnjavaju iz čega je nastala vjerojatnost. */
function planNapada(S, o, c, vrsta, izStraze = false) {
  const g = BALANS.gadjanje, p = podaciBica(o), izbliza = vrsta === 'noz', w = ORUZJA[izbliza ? p.blisko : p.oruzje];
  const plan = { tip: 'napad', vrsta, meta: c.id, lampa: !!c.lampa, x: c.x, y: c.y, put: [], cijena: izStraze ? 0 : BALANS.cijena[vrsta], moze: false, razlog: '', izStraze,
    oruzje: w, steta: w.steta, sansa: 0, stavke: [], usput: [] };
  const ne = razlog => ({ ...plan, razlog });
  if (izbliza) {
    plan.sansa = w.sansa;
    if (!uDohvatu(S, o, c)) return ne('daleko za nož');
  } else {
    const u = udaljenost(o, c), l = linija(S, o, c), sv = BALANS.svjetlo;
    if (!l || (!o.vrsta && !ekipaVidi(S, c))) return ne('ne vidi metu');
    if (u > w.domet) return ne('izvan dometa');
    const z = c.lampa ? null : zaklon(S, c, o), s = c.lampa ? 1 : svjetloNa(S, c), dalj = Math.round(Math.max(0, u - w.bliz) * w.pad);
    plan.linija = l;
    plan.stavke = [['cilj', p.cilj], [w.ime, w.tocnost], ['ciljani', vrsta === 'ciljani' ? g.ciljani : 0],
      ['straža', izStraze ? -(p.snaga === 'straza' ? BALANS.straza.kaznaStrijelca : BALANS.straza.kazna) : 0], ['udaljenost', -dalj],
      [z === 'puni' ? 'puni zaklon' : 'poluzaklon', z ? -g.zaklon[z] : 0],
      s < sv.prag ? ['mrak', sv.mrak] : ['polumrak', s < sv.granicaPolumraka ? sv.polumrak : 0]].filter(([, v]) => v);
    plan.sansa = Math.max(g.najmanje, Math.min(g.najvise, plan.stavke.reduce((a, [, v]) => a + v, 0)));
    plan.usput = S.ljudi.filter(q => q !== o && q !== c && ziv(q) && uSnopu(S, o, c, q)).map(q => q.id);
    if (!o.metaka) return ne('prazan spremnik');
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
  if (c.lampa) { promijeniPolje(S, c.x, c.y, 'm'); dog.push({ tip: 'lampa', x: c.x, y: c.y, znak: 'm', snimka: snimka(S) }); return; }
  c.zdravlje = Math.max(0, c.zdravlje - kolicina);
  if (c.vrsta && ziv(c)) { c.stanje = 'lovi'; c.trag = { x: izvor.x, y: izvor.y }; }   // ranjeni zna odakle je pogođen
  dog.push({ tip: 'steta', tko: c.id, kolicina, zdravlje: c.zdravlje });
  if (!ziv(c)) {
    if (!c.vrsta) { c.krvari = BALANS.krvarenje; c.straza = false; c.ab = 0; }
    dog.push({ tip: 'pad', tko: c.id, snimka: snimka(S) });
    if (c.vrsta && !S.neprijatelji.some(ziv)) dog.push({ tip: 'cisto' });
    if (!c.vrsta && poraz(S)) dog.push({ tip: 'poraz' });
  }
}
const poraz = S => !S.ljudi.some(ziv);

function napadni(S, o, c, plan, dog) {
  o.ab -= plan.cijena;
  const izbliza = plan.vrsta === 'noz', [a, b] = plan.steta;
  if (!izbliza) o.metaka--;
  const pogodak = sreca(S, plan.sansa);
  const e = { tip: izbliza ? 'udarac' : 'hitac', tko: o.id, meta: c.id, x: c.x, y: c.y, pogodak, ab: o.ab, metaka: o.metaka };
  if (plan.izStraze) e.straza = true;
  dog.push(e);
  if (!izbliza) buka(S, o, plan.oruzje.buka, dog, o, true);
  if (pogodak) { if (!izbliza) { e.od = plan.linija.od; e.do = plan.linija.do; } ozlijedi(S, c, slucajnoOd(S, a, b), o, dog); return; }
  if (izbliza) return;

  /* promašaj leti dalje malo ukrivo dok ga nešto ne zaustavi */
  const P = BALANS.promasaj, od = plan.linija.od;
  const otklon = (P.otklon[0] + slucajno(S) * (P.otklon[1] - P.otklon[0])) * (sreca(S, 50) ? 1 : -1) * Math.PI / 180;
  const kut = Math.atan2(plan.linija.do.y - od.y, plan.linija.do.x - od.x) + otklon;
  const kraj = { x: od.x + Math.cos(kut) * P.let, y: od.y + Math.sin(kut) * P.let };
  let t = 1, drugi = null;
  for (const k of zraka(od.x, od.y, kraj.x, kraj.y)) {
    const tko = tkoJeNa(S, k.x, k.y);
    if (zapinje(S, k)) { t = k.t; break; }
    if (tko && tko !== c && tko !== o && sreca(S, P.pogodiUsput)) { t = k.t; drugi = tko; break; }
    if (POLJA[polje(S, k.x, k.y)].zaklon && sreca(S, P.staneUZaklonu)) { t = k.t; break; }
  }
  e.od = od; e.do = { x: od.x + (kraj.x - od.x) * t, y: od.y + (kraj.y - od.y) * t };
  if (drugi) ozlijedi(S, drugi, slucajnoOd(S, a, b), o, dog);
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
}

function planPunjenja(o) {
  const w = ORUZJA[podaciBica(o).oruzje], cijena = BALANS.cijena.puni;
  const razlog = o.metaka >= w.spremnik ? 'pun spremnik' : !o.pricuva ? 'nema pričuve' : cijena > o.ab ? 'nema ab' : '';
  return { tip: 'puni', cijena, moze: !razlog, razlog };
}

/* Javlja neprijatelje koje ekipa prije nije vidjela; vraća true ako ih ima */
function javiNove(S, prije, dog) {
  const novi = uocljivi(S).filter(n => !prije.includes(n));
  for (const n of novi) dog.push({ tip: 'uocen', tko: n.id });
  return novi.length > 0;
}

/* ---------- naredbe ---------- */
/* Vraća popis događaja za prikaz, ili null ako naredba nije dopuštena; tada je stanje nepromijenjeno. */
function izvedi(S, n) {
  if (poraz(S)) return null;
  const dog = [];
  if (n.tip === 'kraj') {
    iskrvari(S, dog);
    dog.push({ tip: 'strana', strana: 'neprijatelji' });
    potezNeprijatelja(S, dog);
    if (poraz(S)) return dog;
    S.potez++;
    for (const o of S.ljudi) { o.ab = ziv(o) ? BALANS.ab : 0; o.straza = false; }
    dog.push({ tip: 'strana', strana: 'igrac', broj: S.potez });
    return dog;
  }
  const o = osoba(S, n.tko);
  if (!o || !ziv(o)) return null;
  if (n.tip === 'napad') {
    const c = n.meta ? S.neprijatelji.find(q => q.id === n.meta && ziv(q)) : lampaNa(S, n.x, n.y);
    if (!c || (c.lampa && n.vrsta === 'noz') || !['brzi', 'ciljani', 'noz'].includes(n.vrsta)) return null;
    const plan = planNapada(S, o, c, n.vrsta);
    if (!plan.moze) return null;
    napadni(S, o, c, plan, dog);
    zapamti(S);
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
  const plan = n.tip === 'kreni' ? planKretanja(S, o, n.x, n.y) : n.tip === 'vrata' ? planVrata(S, o, n.x, n.y)
    : n.tip === 'zavoj' && osoba(S, n.meta) ? planZavoja(S, o, osoba(S, n.meta)) : null;
  if (!plan || !plan.moze) return null;
  const abPrije = o.ab, prije = uocljivi(S);
  for (const k of plan.put) {
    if (tkoJeNa(S, k.x, k.y)) return dog;
    o.x = k.x; o.y = k.y; o.ab = abPrije - k.cijena; zapamti(S);
    dog.push({ tip: 'korak', tko: o.id, x: o.x, y: o.y, ab: o.ab, snimka: snimka(S) });
    if (javiNove(S, prije, dog)) return dog;       // ugledao je nekoga: staje, ostatak bodova ostaje
  }
  if (plan.tip === 'vrata') {
    o.ab -= BALANS.cijena.vrata;
    promijeniPolje(S, n.x, n.y, plan.otvara ? '/' : '+'); zapamti(S);
    dog.push({ tip: 'vrata', tko: o.id, x: n.x, y: n.y, ab: o.ab, znak: polje(S, n.x, n.y), snimka: snimka(S) });
    javiNove(S, prije, dog);
  }
  if (plan.tip === 'zavoj') {
    const c = osoba(S, n.meta);
    o.ab -= BALANS.cijena.zavoj; o.zavoja--;
    c.zdravlje += plan.lijeci; c.krvari = 0; zapamti(S);
    dog.push({ tip: 'zavoj', tko: o.id, meta: c.id, x: c.x, y: c.y, ab: o.ab, kolicina: plan.lijeci, dize: plan.dize, snimka: snimka(S) });
    javiNove(S, prije, dog);
  }
  return dog;
}
