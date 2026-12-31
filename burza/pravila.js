'use strict';
/* Pravila bez zaslona. Stanje S je običan objekt; radi(S, akcija) vraća novo stanje,
   a ako akcija nije dopuštena vraća isti S. Cijene se ne spremaju: slijede iz sjemena. */
const papir = id => PAPIRI.find(p => p.id === id), lik = S => LIKOVI.find(l => l.id === S.lik);
const r2 = n => Math.round(n * 100) / 100, zbroj = (l, f) => l.reduce((z, x) => z + f(x), 0);

/* ---------- slučaj sa sjemenom ---------- */
function rasprsi(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); return (h ^ h >>> 13) >>> 0; }
function generator(kljuc) {
  let a = rasprsi(kljuc);
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const izmedju = (r, a, b) => a + Math.floor(r() * (b - a + 1)), biraj = (r, l) => l[Math.floor(r() * l.length)];
/* normalna razdioba s malo debljim repovima, standardna devijacija 1 */
const normalno = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()) * (r() < .06 ? 2 : .905);

/* ---------- tržište ----------
   Ovisi samo o sjemenu, ne o igraču ni o trajanju. Tjedni t = 1 do 156, uz 25 tjedana prošlosti za grafove.
   Tjedni pomak (logaritam) dionice = beta * tržište + sektor + kripto + vlastiti pomak + događaj.
   Svaki papir svakih 13 tjedana ima kvartalno izvješće, a tada je vlastiti pomak 2,2 puta veći. */
const PROSLOST = 25, NAJDULJE = 156, TJ = Math.sqrt(1 / 52), RAST = .165, STVARNO = .8;
const mjesto = t => t + PROSLOST - 1;
const nemir = vix => (vix / 17) ** .3; // koliko i vlastita kolebljivost raste u panici

function planDogadjaja(sjeme) {
  const r = generator(`${sjeme}|dogadjaji`), van = [];
  for (let g = 0; g < NAJDULJE / 52; g++) {
    const vrste = [...Array(r() < .6 ? 1 : 2).fill(1), ...Array(r() < .5 ? 2 : 3).fill(0)], tjedni = [];
    while (tjedni.length < vrste.length) { const t = g * 52 + izmedju(r, g ? 1 : 4, 50); if (![...tjedni, ...van.map(d => d.t)].some(x => Math.abs(x - t) < 3)) tjedni.push(t); }
    vrste.forEach((b, i) => van.push({ t: tjedni[i], b }));
  }
  van.sort((x, y) => x.t - y.t);
  const bilo = [];
  for (const d of van) {
    const moze = DOGADJAJI.filter(e => !!e.b === !!d.b && !(e.jednom && bilo.includes(e.id)) && bilo[bilo.length - 1] !== e.id && (!e.nakon || bilo.lastIndexOf(e.nakon) > bilo.lastIndexOf(e.id)));
    let u = r() * zbroj(moze, e => e.tez); const e = moze.find(x => (u -= x.tez) < 0) || moze[0];
    bilo.push(e.id); d.id = e.id;
  }
  return van;
}
const MEMO = new Map();
function trziste(sjeme) {
  if (MEMO.has(sjeme)) return MEMO.get(sjeme);
  const r = generator(`${sjeme}|cijene`), n = PROSLOST + NAJDULJE, plan = planDogadjaja(sjeme), c = {}, izv = {}, glasine = {};
  for (const p of PAPIRI) { c[p.id] = [0]; izv[p.id] = p.vol && !p.kripto ? Math.floor(r() * 13) : -1; }
  const spx = [0], ndq = [0], dji = [0], dxy = [0], vix = [Math.log(VIX0)], oporavak = Array(n + 20).fill(0);
  for (let i = 1; i < n; i++) {
    const t = i - PROSLOST + 1, d = plan.find(x => x.t === t), e = d && DOGADJAJI.find(x => x.id === d.id), jacina = .8 + .4 * r();
    const potres = e ? e.t * jacina : 0, V = Math.exp(vix[i - 1]), sm = V / 100 * STVARNO * TJ, z = normalno(r);
    if (e && e.t < 0) for (let k = 1; k <= 10; k++) oporavak[i + k] -= potres * (e.b ? .045 : .035);
    const rm = (t > 0 ? RAST : .1) / 52 - sm * sm / 2 + sm * z + potres + oporavak[i];
    spx.push(spx[i - 1] + rm); ndq.push(ndq[i - 1] + rm * 1.2 + .006 * normalno(r)); dji.push(dji[i - 1] + rm * .85 + .005 * normalno(r)); dxy.push(dxy[i - 1] * .98 + .006 * normalno(r) - rm * .05);
    vix.push(t === 1 ? Math.log(VIX0) : Math.min(4.45, Math.max(2.3, vix[i - 1] + .12 * (Math.log(17) - vix[i - 1]) - 2.6 * (sm * z + potres) - 2.6 * Math.min(0, potres) + .06 * normalno(r))));
    const nm = nemir(V), zs = {}, zk = VOL_KRIPTA * TJ * nm * normalno(r); for (const s in SEKTORI) zs[s] = VOL_SEKTORA[s] * TJ * nm * normalno(r);
    const g = glasine[t - 1];
    for (const p of PAPIRI) {
      const si = p.vol * TJ * nm, ss = p.vol ? VOL_SEKTORA[p.s[0]] * TJ * nm : 0, sk = p.kr * VOL_KRIPTA * TJ * nm, zp = normalno(r);
      let x = p.beta * (rm + sm * sm / 2) - (si * si + ss * ss + sk * sk + (p.beta * sm) ** 2) / 2 + (p.vol ? zs[p.s[0]] : 0) + p.kr * zk + si * zp * (izvjesce({ izv }, p.id, t) ? 2.2 : .85);
      if (e && p.vol) x += jacina * (zbroj(p.s, s => e.u[s] || 0) + (e.u[p.id] || 0));
      if (g && g.id === p.id && g.istina) x += g.smjer * si * .9;
      c[p.id].push(c[p.id][i - 1] + x);
    }
    const u = r(), up = Math.floor(r() * PAPIRI.length), us = r() < .5 ? -1 : 1, ui = r() < .6; // glasina o papiru za idući tjedan
    if (t > 0 && u < .35 && PAPIRI[up].vol) glasine[t] = { id: PAPIRI[up].id, smjer: us, istina: ui };
  }
  const i1 = mjesto(1), skala = (l, prva) => { const k = l[i1]; return l.map(x => prva * Math.exp(x - k)); };
  for (const p of PAPIRI) c[p.id] = skala(c[p.id], p.cijena).map(x => p.cijena * p.lot < 1000 ? Math.max(.05, r2(x)) : r2(x));
  const M = { c, izv, glasine, plan, spx: skala(spx, SPX0), ndq: skala(ndq, 27555.18), dji: skala(dji, 49967.99), dxy: skala(dxy, 107.207), vix: vix.map(x => Math.exp(x)) };
  if (MEMO.size > 30) MEMO.delete(MEMO.keys().next().value);
  MEMO.set(sjeme, M); return M;
}
function izvjesce(M, id, t) { return M.izv[id] >= 0 && ((t + M.izv[id]) % 13 + 13) % 13 === 0; }
const dogadjajU = (sjeme, t) => { const d = trziste(sjeme).plan.find(x => x.t === t); return d && DOGADJAJI.find(e => e.id === d.id); };
/* S.sok (logaritam) postoji samo u izračunu "što ako tržište padne", vidi potres() */
const cijena = (S, id, t = S.t) => trziste(S.sjeme).c[id][mjesto(t)] * (S.sok ? Math.exp(S.sok * papir(id).beta) : 1);
const indeks = (S, ime, t = S.t) => trziste(S.sjeme)[ime][mjesto(t)] * (S.sok && ime === 'vix' ? Math.exp(-5 * S.sok) : 1);
const promjena = (S, id) => cijena(S, id) / cijena(S, id, S.t - 1) - 1;
const uSpx = (S, t = S.t) => POCETNI_KAPITAL * indeks(S, 'spx', t) / indeks(S, 'spx', 1);
const komad = (S, id) => cijena(S, id) * papir(id).lot; // cijena najmanje količine

/* ---------- opcije (Black-Scholes) ---------- */
function N(x) { const t = 1 / (1 + .2316419 * Math.abs(x)), y = Math.exp(-x * x / 2) / 2.5066282746 * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - y : y; }
/* godišnja implicirana kolebljivost; izvješće prije isteka je poskupljuje */
function iv(S, id, tj = 4) {
  const M = trziste(S.sjeme), p = papir(id), V = indeks(S, 'vix'), nm = nemir(V), sek = p.vol ? VOL_SEKTORA[p.s[0]] : 0;
  let v = (p.beta * V / 100) ** 2 + (p.vol ** 2 + sek ** 2 + (p.kr * VOL_KRIPTA) ** 2) * nm * nm * 1.2;
  for (let k = 1; k <= tj; k++) if (izvjesce(M, id, S.t + k)) v += p.vol ** 2 * 4 / tj;
  return Math.sqrt(v);
}
function vrednuj(S, id, vrsta, k, ist) {
  const c = cijena(S, id), tj = ist - S.t, unutra = Math.max(0, vrsta === 'put' ? k - c : c - k);
  if (tj <= 0) return { v: unutra, izgled: unutra > 0 ? 1 : 0 };
  const T = tj / 52, s = iv(S, id, tj) * (1 + .35 * Math.max(0, Math.log(c / k))) * Math.sqrt(T), q = .04 * T, d1 = (Math.log(c / k) + q) / s + s / 2, d2 = d1 - s;
  const v = vrsta === 'put' ? k * Math.exp(-q) * N(-d2) - c * N(-d1) : c * N(d1) - k * Math.exp(-q) * N(d2);
  return { v: Math.max(unutra, v), izgled: N(vrsta === 'put' ? -d2 : d2) };
}
const prodajna = v => Math.floor(v * (1 - RASPON) * 100) / 100, otkupna = v => Math.ceil(v * (1 + RASPON) * 100) / 100;
const razmak = c => c < 25 ? .5 : c < 50 ? 1 : c < 200 ? 2.5 : c < 500 ? 5 : 10;
/* strikeovi u ponudi: od trenutačne cijene prema van, u koracima od 0,45 očekivanog pomaka */
function ponuda(S, id, vrsta, tj) {
  const p = papir(id); if (!p.opcije) return [];
  const c = cijena(S, id), g = razmak(c), s = iv(S, id, tj) * Math.sqrt(tj / 52), van = [];
  for (let j = 0; j < 6; j++) {
    const x = c * Math.exp((vrsta === 'put' ? -1 : 1) * j * .45 * s) / g, k = r2((vrsta === 'put' ? Math.floor(x + 1e-9) : Math.ceil(x - 1e-9)) * g);
    if (k <= 0 || van.some(o => o.k === k)) continue;
    const o = vrednuj(S, id, vrsta, k, S.t + tj), prem = prodajna(o.v); if (prem >= .02) van.push({ k, prem, izgled: o.izgled });
  }
  return van;
}
/* kod rolanja se uvijek nudi i dosadašnji strike, ma koliko bio daleko od cijene */
function ponudaRolanja(S, o, tj) {
  const l = ponuda(S, o.id, o.vrsta, tj); if (l.some(x => x.k === o.k)) return l;
  const v = vrednuj(S, o.id, o.vrsta, o.k, S.t + tj), prem = prodajna(v.v); if (prem < .02) return l;
  return [...l, { k: o.k, prem, izgled: v.izgled }].sort((a, b) => o.vrsta === 'put' ? b.k - a.k : a.k - b.k);
}
const vrijediOpcija = (S, o) => vrednuj(S, o.id, o.vrsta, o.k, o.ist).v;

/* ---------- račun i marža ----------
   neto = gotovina + papiri − vrijednost prodanih opcija. Višak = neto − marža održavanja; ispod nule zove broker.
   Slobodno = neto − početna marža; samo se time otvaraju nove pozicije. Covered call ne traži dodatnu maržu. */
const imam = (S, id) => S.papiri[id]?.n || 0, prosjek = (S, id) => imam(S, id) ? S.papiri[id].trosak / S.papiri[id].n : 0;
const pokriveno = (S, id) => 100 * zbroj(S.opcije.filter(o => o.vrsta === 'call' && o.id === id), o => o.n);
const nepokriveno = (S, id) => imam(S, id) - pokriveno(S, id);
function marzaPuta(S, o) {
  const c = cijena(S, o.id), v = vrijediOpcija(S, o), udio = Math.max(.2, papir(o.id).m * .75);
  return 100 * Math.min(o.k, Math.max(udio * c - Math.max(0, c - o.k), .1 * o.k) + v);
}
function racun(S) {
  let papiri = 0, odrz = 0, poc = 0, opcije = 0;
  for (const id in S.papiri) { const p = papir(id), v = S.papiri[id].n * komad(S, id); papiri += v; odrz += v * p.m; poc += v * Math.max(POCETNA_MARZA, p.m); }
  for (const o of S.opcije) { opcije += vrijediOpcija(S, o) * 100 * o.n; if (o.vrsta === 'put') { const m = marzaPuta(S, o) * o.n; odrz += m; poc += m; } }
  const neto = S.gotovina + papiri - opcije;
  return { neto, papiri, opcije, odrz, poc, visak: neto - odrz, slobodno: neto - poc, zajam: Math.max(0, -S.gotovina) };
}
const potres = (S, pad) => racun({ ...S, sok: Math.log(1 - pad) });
const neto = S => racun(S).neto, prednost = S => neto(S) / uSpx(S) - 1;
const titula = x => TITULE.filter(t => x >= t[0]).pop();

/* ---------- život lika ----------
   Raspored slijedi iz sjemena i lika. Propušteni petci razmaknuti su barem 3 tjedna. */
function zivot(sjeme, likId) {
  const r = generator(`${sjeme}|zivot|${likId}`), L = LIKOVI.find(l => l.id === likId), van = [], brojac = new Map();
  const sljedeci = l => { if (!brojac.has(l)) brojac.set(l, Math.floor(r() * l.length)); const i = brojac.get(l); brojac.set(l, i + 1); return l[i % l.length]; };
  for (let g = 0; g < NAJDULJE / 52; g++) {
    for (const [a, b, l] of L.zauzet) for (let k = izmedju(r, a, b); k > 0; k--) {
      let t; do t = g * 52 + izmedju(r, 4, 50); while (van.some(z => z.vrsta === 'zauzet' && Math.abs(z.t - t) < 3));
      const [tekst, najava] = sljedeci(l); van.push({ t, vrsta: 'zauzet', tekst, najava });
    }
    for (const [a, b, udio, min, l] of L.trosak) for (let k = izmedju(r, a, b); k > 0; k--) {
      const tekst = sljedeci(l); van.push({ t: g * 52 + (tekst.startsWith('Skijanje') ? izmedju(r, 4, 10) : izmedju(r, 6, 50)), vrsta: 'trosak', tekst, udio, min: Math.round(min * (.8 + .5 * r())) });
    }
    for (const [a, b, od, doo, l] of L.prihod) for (let k = izmedju(r, a, b); k > 0; k--) van.push({ t: g * 52 + izmedju(r, 4, 50), vrsta: 'prihod', tekst: sljedeci(l), iznos: izmedju(r, od, doo) });
  }
  return van;
}

/* ---------- tijek ---------- */
const usd = n => (Math.round(n) < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '.');
const cij = n => { const [a, b] = Math.abs(n).toFixed(2).split('.'); return (n < 0 ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + b; };
const kol = (id, n) => { const l = papir(id).lot; return l === 1 ? String(n) : (n * l).toFixed(l === .1 ? 1 : 2).replace('.', ','); };
const opisOpcije = o => `${o.id} ${o.vrsta} ${cij(o.k).replace(/,00$/, '')}`;
function vijest(S, vrsta, tekst) { S.vijesti.unshift({ t: S.t, vrsta, tekst }); S.vijesti.length = Math.min(S.vijesti.length, 120); }
/* ono što igrača izravno pogađa ide i u prozor na početku tjedna */
function dogodiloSe(S, vrsta, tekst) { vijest(S, vrsta, tekst); S.obavijesti.push({ vrsta, tekst }); }

function novaIgra({ tjedana = 52, sjeme, lik: l = 'mario' } = {}) {
  const S = {
    v: 1, sjeme: String(sjeme || Math.floor(Math.random() * 1e6)), lik: l, tjedana, t: 1, gotovina: POCETNI_KAPITAL, papiri: {}, opcije: [], ostvareno: {}, ostvarenoGod: {},
    vijesti: [], obavijesti: [], zauzet: null, pov: [POCETNI_KAPITAL], godNeto: POCETNI_KAPITAL, stvari: [], kraj: null,
    brojke: { premije: 0, dodjela: 0, naloga: 0, likvidacija: 0, zivot: 0, kamate: 0, propusteno: 0 },
  };
  objaviVijesti(S); return S;
}
function objaviVijesti(S) {
  const M = trziste(S.sjeme), r = generator(`${S.sjeme}|vijesti|${S.t}`), e = dogadjajU(S.sjeme, S.t), sutra = dogadjajU(S.sjeme, S.t + 1);
  vijest(S, 'sitno', biraj(r, SITNICE));
  const uh = r(), ul = r(), krivi = biraj(r, DOGADJAJI);
  if (sutra && uh < .5) vijest(S, 'glasina', sutra.prag); else if (!sutra && ul < .06 && !krivi.nakon) vijest(S, 'glasina', krivi.prag);
  const g = M.glasine[S.t]; if (g) vijest(S, 'glasina', `Priča se da ${g.id} idući tjedan čeka ${g.smjer > 0 ? 'dobra' : 'loša'} vijest.`);
  for (const p of PAPIRI) if (izvjesce(M, p.id, S.t) && S.t > 1) {
    const x = promjena(S, p.id); if (Math.abs(x) > .09 || imam(S, p.id) || S.opcije.some(o => o.id === p.id)) vijest(S, x > 0 ? 'dobro' : 'lose', `${p.id}: kvartalno izvješće ${x > 0 ? 'bolje' : 'lošije'} od očekivanog, ${postotak(x)}.`);
  }
  if (e) {
    const l = PAPIRI.map(p => [promjena(S, p.id), p.id]).sort((a, b) => b[0] - a[0]), pisi = x => `${x[1]} ${postotak(x[0], 0)}`;
    dogodiloSe(S, e.b ? 'crno' : 'sivo', `${e.ime}. ${e.opis} SPX ${postotak(indeks(S, 'spx') / indeks(S, 'spx', S.t - 1) - 1)}. Najbolji: ${l.slice(0, 2).map(pisi).join(', ')}. Najgori: ${l.slice(-2).reverse().map(pisi).join(', ')}.`);
  }
}
const postotak = (x, d = 1) => { const t = Math.abs(x * 100).toFixed(d); return (+t === 0 ? '' : x < 0 ? '−' : '+') + t.replace('.', ',') + ' %'; };
function ostvari(S, id, iznos) { S.ostvareno[id] = r2((S.ostvareno[id] || 0) + iznos); S.ostvarenoGod[id] = r2((S.ostvarenoGod[id] || 0) + iznos); }
function plati(S, iznos) { S.gotovina = r2(S.gotovina - iznos); }
function dodaj(S, id, n, trosak) { const x = S.papiri[id] ||= { n: 0, trosak: 0 }; x.n += n; x.trosak = r2(x.trosak + trosak); }
function skini(S, id, n, utrzak) { const x = S.papiri[id], t = x.trosak * n / x.n; x.n -= n; x.trosak = r2(x.trosak - t); if (!x.n) delete S.papiri[id]; ostvari(S, id, utrzak - t); }
function zatvoriOpciju(S, o, n, poCijeni) {
  const c = r2(poCijeni * 100 * n + NAKNADA * n); plati(S, c); o.n -= n; ostvari(S, o.id, r2(o.prem * 100 * n - c));
  S.opcije = S.opcije.filter(x => x.n > 0); return c;
}
const naknada = (id, iznos) => papir(id).kripto ? r2(iznos * NAKNADA_KRIPTO) : NAKNADA;

/* broker sam zatvara: prvo putove koji traže najviše marže, zatim papire, dok višak ne prijeđe 3 % neta */
function likvidacija(S) {
  const prije = neto(S), zatvoreno = new Map(), dosta = () => { const x = racun(S); return x.visak >= Math.max(0, x.neto * .03) && x.visak >= 0; };
  const pisi = (k, n) => zatvoreno.set(k, (zatvoreno.get(k) || 0) + n);
  while (!dosta()) {
    const put = S.opcije.filter(o => o.vrsta === 'put').sort((a, b) => marzaPuta(S, b) * b.n - marzaPuta(S, a) * a.n)[0];
    if (put) { const n = Math.ceil(put.n / 8); pisi(opisOpcije(put), n); zatvoriOpciju(S, put, n, otkupna(vrijediOpcija(S, put)) * (1 + KAZNA_LIKVIDACIJE)); continue; }
    const id = Object.keys(S.papiri).sort((a, b) => imam(S, b) * komad(S, b) * papir(b).m - imam(S, a) * komad(S, a) * papir(a).m)[0]; if (!id) break;
    const n = Math.min(imam(S, id), Math.max(100, Math.ceil(imam(S, id) / 8)));
    while (nepokriveno(S, id) < n) { const o = S.opcije.find(x => x.vrsta === 'call' && x.id === id); pisi(opisOpcije(o), 1); zatvoriOpciju(S, o, 1, otkupna(vrijediOpcija(S, o))); }
    const v = r2(n * komad(S, id) * (1 - KAZNA_LIKVIDACIJE)); pisi(id, n); skini(S, id, n, v); S.gotovina = r2(S.gotovina + v);
  }
  if (!zatvoreno.size) return;
  S.brojke.likvidacija++;
  const l = [...zatvoreno].map(([k, n]) => papir(k) ? `${k} ${kol(k, n)}` : `${k} × ${n}`);
  dogodiloSe(S, 'marza', `Broker je prisilno zatvorio: ${l.slice(0, 5).join(', ')}${l.length > 5 ? ` i još ${l.length - 5}` : ''}. Kazna i raspon stajali su te ${usd(prije - neto(S))}.`);
}
function istekni(S) {
  for (const o of S.opcije.filter(x => x.ist <= S.t)) {
    const c = cijena(S, o.id), n = o.n * 100, put = o.vrsta === 'put', unutra = put ? c < o.k : c > o.k;
    ostvari(S, o.id, r2(o.prem * n)); S.opcije = S.opcije.filter(x => x !== o);
    if (!unutra) { dogodiloSe(S, 'dobro', `${opisOpcije(o)} istekao je bezvrijedan. Premija ${usd(o.prem * n)} ostaje tebi.`); continue; }
    S.brojke.dodjela++;
    if (put) { plati(S, o.k * n); dodaj(S, o.id, n, r2(o.k * n)); dogodiloSe(S, 'lose', `${opisOpcije(o)}: dodjela. Kupuješ ${n} ${o.id} po ${cij(o.k)}, a cijena je ${cij(c)}.`); }
    else { S.gotovina = r2(S.gotovina + o.k * n); skini(S, o.id, n, o.k * n); dogodiloSe(S, 'novac', `${opisOpcije(o)}: dodjela. Prodaješ ${n} ${o.id} po ${cij(o.k)}, a cijena je ${cij(c)}.`); }
  }
}
function kupiZelje(S) {
  const kupnja = (ime, z, tekst) => { plati(S, z.cijena); S.brojke.zivot += z.cijena; S.stvari.push({ ime, t: S.t }); dogodiloSe(S, 'novac', `${tekst} −${usd(z.cijena)}.`); };
  if (S.lik === 'luka' && !S.stvari.length && (S.ostvareno[SAT.papir] || 0) > SAT.prag) kupnja('Omega Speedmaster', SAT, `DFDV ti je donio više od ${usd(SAT.prag)}. Dogovor je dogovor: Omega Speedmaster je na ruci.`);
  const god = Math.floor((S.t - 1) / 52);
  if (S.lik === 'ive' && !S.stvari.some(x => Math.floor((x.t - 1) / 52) === god) && (S.ostvarenoGod[GRAFICKA.papir] || 0) > GRAFICKA.prag) kupnja('Nova grafička', GRAFICKA, `NVDA ti je ove godine donijela više od ${usd(GRAFICKA.prag)}, a novac se vraća Nvidiji: nova grafička.`);
}
function zivi(S) {
  S.zauzet = null;
  for (const z of zivot(S.sjeme, S.lik)) {
    if (z.vrsta === 'zauzet' && z.t === S.t + 1 && z.najava) dogodiloSe(S, 'zivot', z.najava);
    if (z.t !== S.t) continue;
    if (z.vrsta === 'zauzet') { S.zauzet = z.tekst; S.brojke.propusteno++; dogodiloSe(S, 'zivot', z.tekst); }
    if (z.vrsta === 'prihod') { plati(S, -z.iznos); S.brojke.zivot -= z.iznos; dogodiloSe(S, 'dobro', `${z.tekst}: +${usd(z.iznos)}.`); }
    if (z.vrsta === 'trosak') { const n = Math.round(Math.min(12000, Math.max(z.min, z.udio * (neto(S) - S.godNeto))) / 10) * 10; plati(S, n); S.brojke.zivot += n; dogodiloSe(S, 'zivot', `${z.tekst}: −${usd(n)}.`); }
  }
}
function zatvorenRacun(S) { if (neto(S) >= RACUN_ZATVOREN) return false; S.kraj = 'bankrot'; S.zauzet = null; return true; }

const AKCIJE = {
  kupi(S, { id, n }) {
    const v = r2(n * komad(S, id)), f = naknada(id, v); plati(S, v + f); dodaj(S, id, n, v + f);
  },
  prodaj(S, { id, n }) {
    if (n > nepokriveno(S, id)) return false;
    const v = r2(n * komad(S, id)), f = naknada(id, v); S.gotovina = r2(S.gotovina + v - f); skini(S, id, n, v - f);
  },
  prodajOpciju(S, { id, vrsta, k, tj, n }, l) {
    const x = ISTECI.includes(tj) && (l || ponuda(S, id, vrsta, tj)).find(o => o.k === k); if (!x) return false;
    if (vrsta === 'call' && nepokriveno(S, id) < 100 * n) return false;
    const iznos = r2(x.prem * 100 * n), ist = S.t + tj, stara = S.opcije.find(o => o.id === id && o.vrsta === vrsta && o.k === k && o.ist === ist);
    S.gotovina = r2(S.gotovina + iznos - NAKNADA * n); S.brojke.premije = r2(S.brojke.premije + iznos); ostvari(S, id, -NAKNADA * n);
    if (stara) { stara.prem = (stara.prem * stara.n + x.prem * n) / (stara.n + n); stara.n += n; } else S.opcije.push({ id, vrsta, k, ist, n, prem: x.prem });
  },
  otkupi(S, { i, n }) { const o = S.opcije[i]; if (!o || n > o.n) return false; zatvoriOpciju(S, o, n, otkupna(vrijediOpcija(S, o))); },
  rolaj(S, { i, k, tj }) {
    const o = S.opcije[i]; if (!o || k === o.k && S.t + tj === o.ist) return false;
    const { id, vrsta, n } = o, l = ISTECI.includes(tj) ? ponudaRolanja(S, o, tj) : []; zatvoriOpciju(S, o, n, otkupna(vrijediOpcija(S, o))); return AKCIJE.prodajOpciju(S, { id, vrsta, k, tj, n }, l);
  },
  sljedeci(S) {
    if (S.t >= S.tjedana) return false;
    S.obavijesti = [];
    if (racun(S).visak < 0) { likvidacija(S); if (zatvorenRacun(S)) return; }
    S.t++;
    if ((S.t - 1) % 52 === 0) { S.godNeto = neto(S); S.ostvarenoGod = {}; }
    const k = r2(S.gotovina * (S.gotovina < 0 ? KAMATA_ZAJAM : KAMATA_GOTOVINA) / 52); S.gotovina = r2(S.gotovina + k); S.brojke.kamate = r2(S.brojke.kamate + k);
    objaviVijesti(S); istekni(S); zivi(S); kupiZelje(S);
    if (S.zauzet && racun(S).visak < 0) likvidacija(S);
    if (!zatvorenRacun(S) && racun(S).visak < 0) dogodiloSe(S, 'marza', `Margin call! Nedostaje ${usd(-racun(S).visak)}. Smanji pozicije danas ili će to idući tjedan učiniti broker, uz kaznu.`);
    S.pov.push(Math.round(neto(S)));
  },
  procitano(S) { S.obavijesti = []; },
  zavrsi(S) { if (S.t < S.tjedana) return false; S.kraj = 'istek'; },
};
const POVECAVA = { kupi: () => true, prodajOpciju: a => a.vrsta === 'put', rolaj: () => true };
function radi(S, a) {
  const f = AKCIJE[a.t]; if (S.kraj || !f || ('n' in a && !(Number.isSafeInteger(a.n) && a.n > 0)) || ('id' in a && !papir(a.id))) return S;
  const trgovina = !['sljedeci', 'procitano', 'zavrsi'].includes(a.t); if (trgovina && S.zauzet) return S;
  const X = JSON.parse(JSON.stringify(S)); if (f(X, a) === false) return S;
  if (trgovina) {
    if (POVECAVA[a.t] && POVECAVA[a.t](a)) { const s = racun(X).slobodno; if (s < 0 && s < racun(S).slobodno) return S; }
    X.brojke.naloga++; kupiZelje(X); X.pov[X.pov.length - 1] = Math.round(neto(X));
  }
  return X;
}
/* najveći n za koji je akcija dopuštena */
function najvise(S, akcija, gornja = 1e7) {
  let a = 0, b = 1; const moze = n => radi(S, akcija(n)) !== S;
  if (!moze(1)) return 0;
  while (b < gornja && moze(b)) { a = b; b *= 4; } b = Math.min(b, gornja + 1);
  while (b - a > 1) { const s = Math.floor((a + b) / 2); if (moze(s)) a = s; else b = s; }
  return a;
}
const najviseKupi = (S, id) => najvise(S, n => ({ t: 'kupi', id, n }));
const bezPosudbe = (S, id) => S.gotovina <= 0 ? 0 : Math.max(0, Math.floor((S.gotovina - (papir(id).kripto ? 0 : NAKNADA)) / (komad(S, id) * (papir(id).kripto ? 1 + NAKNADA_KRIPTO : 1))));

/* automati za mjerenje balansa. indeks: sve u VUAA; kotac: oprezni putovi i covered call; lud: putovi do ruba marže */
function automat(S, nacin) {
  const r = generator(`${S.sjeme}|automat`), biraPapire = PAPIRI.filter(p => p.opcije && p.vol < .5 && p.cijena < 450);
  while (!S.kraj) {
    if (S.t >= S.tjedana) { S = radi(S, { t: 'zavrsi' }); continue; }
    if (!S.zauzet) {
      if (nacin === 'indeks' && S.t === 1) S = radi(S, { t: 'kupi', id: 'VUAA', n: bezPosudbe(S, 'VUAA') });
      if (nacin !== 'indeks') {
        for (const id in S.papiri) { const n = Math.floor(nepokriveno(S, id) / 100), o = n && ponuda(S, id, 'call', 2)[1]; if (o) S = radi(S, { t: 'prodajOpciju', id, vrsta: 'call', k: o.k, tj: 2, n }); }
        const granica = nacin === 'lud' ? .02 : .5;
        for (let j = 0; j < 12; j++) {
          const p = biraj(r, biraPapire), o = ponuda(S, p.id, 'put', 4)[nacin === 'lud' ? 0 : 1]; if (!o) continue;
          const obveza = zbroj(S.opcije.filter(x => x.vrsta === 'put'), x => x.k * 100 * x.n) + racun(S).papiri + o.k * 100; if (nacin !== 'lud' && obveza > 1.5 * neto(S)) continue;
          const X = radi(S, { t: 'prodajOpciju', id: p.id, vrsta: 'put', k: o.k, tj: 4, n: 1 }); if (X !== S && racun(X).slobodno > granica * neto(X)) S = X;
        }
      }
    }
    S = radi(S, { t: 'sljedeci' });
  }
  return S;
}
