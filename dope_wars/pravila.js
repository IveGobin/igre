'use strict';
/* Pravila bez zaslona. Stanje S je običan objekt; radi(S, akcija) vraća novo stanje,
   a ako akcija nije dopuštena vraća isti S. Zbog sjemena je sve ponovljivo. */
const nadji = (popis, id) => popis.find(p => p.id === id);
const mjestoPo = id => nadji(MJESTA, id), robaPo = id => nadji(ROBA, id);

/* ---------- slučaj sa sjemenom ---------- */
function rasprsi(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); return (h ^ h >>> 13) >>> 0; }
function mulberry(a) { let t = a + 0x6D2B79F5 | 0; const s = t; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return [((t ^ t >>> 14) >>> 0) / 4294967296, s]; }
function generator(kljuc) { let a = rasprsi(kljuc); return () => { const [v, s] = mulberry(a); a = s; return v; }; }
/* slučaj za susrete: stanje generatora živi u S, pa i spremljena partija teče isto */
function slucaj(S) { const [v, s] = mulberry(S.rng); S.rng = s; return v; }
const izmedju = (S, a, b) => a + Math.floor(slucaj(S) * (b - a + 1));
const biraj = (popis, u) => popis[Math.floor(u * popis.length)];

/* ---------- glasine i cijene ----------
   Obje funkcije ovise samo o sjemenu, danu i mjestu, ne o potezima igrača:
   isto sjeme daje isto tržište svakome.

   glasine(sjeme, dan): što se tog dana priča o SUTRAŠNJEM danu. Istinita je u 80 % slučajeva.

   cijene(sjeme, dan, mjesto), za svaku robu:
     1. osnova = min + (max - min) * u, u jednoliko iz [0, 1)
     2. * 0,85 ako je roba ondje inače jeftinija, * 1,15 ako je skuplja
     3. robe nema u ponudi u 12 % slučajeva (uvijek ih ostane barem 5)
     4. poremećaj: s 18 % vjerojatnosti jedna roba, uz to ona iz istinite glasine;
        "jeftino" množi s 0,25 do 0,40, "skupo" s 2,2 do 3,2 */
function glasine(sjeme, dan) {
  const r = generator(`${sjeme}|glasine|${dan}`), van = [];
  const broj = r() < .3 ? 0 : r() < .75 ? 1 : 2;
  for (let i = 0; i < broj; i++) {
    const m = biraj(MJESTA, r()).id, u = r(), roba = biraj(ROBA, r()).id, istina = r() < .8;
    if (!van.some(g => g.mjesto === m)) van.push({ mjesto: m, vrsta: u < .25 ? 'policija' : u < .62 ? 'jeftino' : 'skupo', roba: u < .25 ? null : roba, istina });
  }
  return van;
}
const glasinaZa = (sjeme, dan, mjesto) => glasine(sjeme, dan - 1).find(g => g.istina && g.mjesto === mjesto);
function cijene(sjeme, dan, mjesto) {
  const r = generator(`${sjeme}|cijene|${dan}|${mjesto}`), m = mjestoPo(mjesto), van = {};
  const poremecaj = {}, g = dan > 1 && glasinaZa(sjeme, dan, mjesto);
  const uD = r(), uR = r(), uV = r();
  if (dan > 1 && uD < .18) poremecaj[biraj(ROBA, uR).id] = uV < .5 ? 'jeftino' : 'skupo';
  if (g && g.roba) poremecaj[g.roba] = g.vrsta;
  const nema = [];
  for (const p of ROBA) {
    const u = r(), uN = r(), uP = r(), d = poremecaj[p.id] || null;
    let c = p.min + (p.max - p.min) * u;
    if (m.niza.includes(p.id)) c *= .85; if (m.visa.includes(p.id)) c *= 1.15;
    if (d === 'jeftino') c *= .25 + .15 * uP; if (d === 'skupo') c *= 2.2 + uP;
    van[p.id] = { cijena: Math.max(1, Math.round(c)), dogadjaj: d, ima: true };
    if (uN < .12 && !d) nema.push(p.id);
  }
  nema.slice(0, ROBA.length - 5).forEach(id => { van[id].ima = false; });
  return van;
}

/* ---------- izračuni ---------- */
const kapacitet = S => KAPUTI[S.kaput].mjesta;
const zauzeto = S => ROBA.reduce((z, p) => z + (S.roba[p.id]?.n || 0), 0);
const slobodno = S => kapacitet(S) - zauzeto(S);
const kolicina = (S, id) => S.roba[id]?.n || 0;
const prosjek = (S, id) => kolicina(S, id) ? S.roba[id].trosak / S.roba[id].n : 0;
const najviseKupi = (S, id) => S.cijene[id].ima ? Math.max(0, Math.min(slobodno(S), Math.floor(S.gotovina / S.cijene[id].cijena))) : 0;
const najviseProdaj = (S, id) => S.cijene[id].ima ? kolicina(S, id) : 0;
const neto = S => S.gotovina + S.banka - S.dug;
const kamata = (iznos, stopa) => Math.round(iznos * (1 + stopa));
const vrijednostRobe = S => ROBA.reduce((z, p) => z + kolicina(S, p.id) * S.cijene[p.id].cijena, 0);
const titula = iznos => TITULE.filter(t => iznos >= t[0]).pop();
const cijenaLijeka = S => 40 + 10 * S.dan;
const punoca = S => zauzeto(S) / kapacitet(S);
const smijePosuditi = S => Math.max(0, NAJVECI_DUG - S.dug);

/* ---------- susret s policijom ---------- */
const izgledBijega = S => Math.max(.15, .65 - .07 * (S.susret.n - 1) - .15 * punoca(S));
const snaga = S => S.oruzje ? nadji(ORUZJA, S.oruzje).snaga : 0;
const izgledPogotka = S => .4 + .06 * snaga(S);
const stiti = S => S.zastita ? nadji(ZASTITE, S.zastita).stiti : 0;
const cijenaMita = S => Math.round((250 * S.susret.n + .08 * S.gotovina + .06 * vrijednostRobe(S)) / 10) * 10;
const izgledPolicije = (S, mjesto, dan) => {
  const g = dan > 1 && glasinaZa(S.sjeme, dan, mjesto);
  return Math.min(.6, (mjestoPo(mjesto).rizik + .1 * punoca(S)) * (g && g.vrsta === 'policija' ? 2.5 : 1));
};

/* ---------- tijek ---------- */
function novaIgra({ dana = 30, sjeme, stednja = true } = {}) {
  sjeme = String(sjeme || Math.floor(Math.random() * 1e6));
  const S = {
    v: 1, sjeme, rng: rasprsi(`${sjeme}|susreti`), dana, stednja, dan: 1, mjesto: POCETAK.mjesto,
    gotovina: POCETAK.gotovina, banka: 0, dug: POCETAK.dug, zdravlje: 100, kaput: POCETAK.kaput,
    oruzje: null, zastita: null, roba: {}, cijene: null, prije: {}, vijesti: [], obavijesti: [], susret: null, kraj: null,
    brojke: { kupnji: 0, prodaja: 0, zarada: 0, najbolja: 0, susreta: 0, bijega: 0, izgubljeno: 0 },
  };
  otvoriTrziste(S);
  return S;
}
function vijest(S, vrsta, tekst) { S.vijesti.unshift({ dan: S.dan, vrsta, tekst }); S.vijesti.length = Math.min(S.vijesti.length, 40); }
/* događaj koji je igrača izravno pogodio: ide u vijesti i u prozor po dolasku */
function dogodiloSe(S, vrsta, tekst) { vijest(S, vrsta, tekst); S.obavijesti.push({ vrsta, tekst }); }
function otvoriTrziste(S) {
  const m = mjestoPo(S.mjesto), staro = S.cijene;
  if (staro) for (const p of ROBA) if (staro[p.id].ima) S.prije[p.id] = staro[p.id].cijena;
  S.cijene = cijene(S.sjeme, S.dan, S.mjesto);
  vijest(S, 'sitno', biraj(SITNICE, generator(`${S.sjeme}|sitno|${S.dan}`)()));
  if (S.dan < S.dana) for (const g of glasine(S.sjeme, S.dan)) {
    if (g.mjesto === S.mjesto) continue;                  // ondje sutra ionako ne možeš biti
    const n = mjestoPo(g.mjesto);
    if (g.vrsta === 'policija') vijest(S, 'policija', `Glasina: sutra je pojačana patrola ${n.gdje}.`);
    else vijest(S, g.vrsta, `Glasina: sutra ${n.gdje} ${robaPo(g.roba)[g.vrsta === 'jeftino' ? 'jeftin' : 'skup']}.`);
  }
  for (const p of ROBA) {
    const d = S.cijene[p.id].dogadjaj; if (!d) continue;
    vijest(S, d, `${m.ime} danas: ${d === 'jeftino' ? p.jeftin : p.skup}!`);
  }
}
function oduzmi(S, id, n) { const r = S.roba[id]; r.trosak -= r.trosak * n / r.n; r.n -= n; if (!r.n) delete S.roba[id]; }
function dodaj(S, id, n, trosak) { const r = S.roba[id] ||= { n: 0, trosak: 0 }; r.n += n; r.trosak += trosak; }
function rani(S, n) { const s = Math.max(1, Math.round(n * (1 - stiti(S)))); S.zdravlje = Math.max(0, S.zdravlje - s); if (!S.zdravlje) { S.susret = null; S.kraj = 'smrt'; } return s; }
const usd = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '.');

function dolazak(S) {
  if (S.dug > DUG_UTJERIVACI && slucaj(S) < .35) {
    return dogodiloSe(S, 'lose', `Zelenaševi utjerivači podsjetili su te na dug od ${usd(S.dug)}. Zdravlje −${rani(S, izmedju(S, 8, 18))} %.`);
  }
  if (slucaj(S) < izgledPolicije(S, S.mjesto, S.dan)) {
    const n = 1 + Math.floor(slucaj(S) * Math.min(4, 1 + S.dan / 8));
    S.susret = { n, zapis: [] }; S.brojke.susreta++;
    vijest(S, 'policija', `Inspektor Tvrdi te zaustavlja ${mjestoPo(S.mjesto).gdje}.`); return;
  }
  const u = slucaj(S);
  if (u < .08) {
    if (S.oruzje && slucaj(S) < .3 + .07 * snaga(S)) return dogodiloSe(S, 'dobro', 'Pljačkaš je vidio čime se braniš i predomislio se.');
    const n = Math.round(S.gotovina * (.15 + .25 * slucaj(S))), z = rani(S, izmedju(S, 4, 10)); S.gotovina -= n; S.brojke.izgubljeno += n;
    return dogodiloSe(S, 'lose', `Pljačka u podzemnoj! Izgubljeno ${usd(n)}, zdravlje −${z} %.`);
  }
  if (u < .13) { const n = izmedju(S, 10, 60) * 10 + 40 * S.dan; S.gotovina += n; return dogodiloSe(S, 'dobro', `Na sjedalu podzemne ostala je omotnica: +${usd(n)}.`); }
  if (u < .17) {
    const p = robaPo(['kvaludi', 'marihuana', 'pejotl', 'spid'][izmedju(S, 0, 3)]), n = Math.min(slobodno(S), izmedju(S, 2, 7));
    if (n > 0) { dodaj(S, p.id, n, 0); return dogodiloSe(S, 'dobro', `Stari poznanik seli iz grada i ostavlja ti robu: ${p.ime}, ${n} kom.`); }
    return;
  }
  if (u < .21) return dogodiloSe(S, 'lose', `Pas iz dvorišta bio je brži. Zdravlje −${rani(S, izmedju(S, 3, 9))} %.`);
  if (u < .25 && S.zdravlje < 100) { const n = Math.min(100 - S.zdravlje, izmedju(S, 5, 12)); S.zdravlje += n; return dogodiloSe(S, 'dobro', `Susjeda ti je donijela juhu. Zdravlje +${n} %.`); }
}
function pucaju(S) {
  let z = 0; for (let i = 0; i < S.susret.n; i++) if (slucaj(S) < .4) z += izmedju(S, 5, 14);
  if (!z) return 'Policija puca i promašuje.';
  return `Pogodak! Zdravlje −${rani(S, z)} %.`;
}

const AKCIJE = {
  kupi(S, { id, n }) {
    if (n > najviseKupi(S, id)) return false;
    const c = n * S.cijene[id].cijena; S.gotovina -= c; dodaj(S, id, n, c); S.brojke.kupnji++;
  },
  prodaj(S, { id, n }) {
    if (n > najviseProdaj(S, id)) return false;
    const c = n * S.cijene[id].cijena, dobit = Math.round(c - prosjek(S, id) * n);
    S.gotovina += c; oduzmi(S, id, n); S.brojke.prodaja++; S.brojke.zarada += dobit; S.brojke.najbolja = Math.max(S.brojke.najbolja, dobit);
  },
  baci(S, { id, n }) { if (n > kolicina(S, id)) return false; oduzmi(S, id, n); },
  ulozi(S, { n }) { if (n > S.gotovina) return false; S.gotovina -= n; S.banka += n; },
  podigni(S, { n }) { if (n > S.banka) return false; S.banka -= n; S.gotovina += n; },
  vrati(S, { n }) { if (n > Math.min(S.gotovina, S.dug)) return false; S.gotovina -= n; S.dug -= n; if (!S.dug) vijest(S, 'dobro', 'Dug je vraćen do zadnjeg centa.'); },
  posudi(S, { n }) { if (n > smijePosuditi(S)) return false; S.dug += n; S.gotovina += n; },
  kaput(S) { const k = KAPUTI[S.kaput + 1]; if (!k || S.gotovina < k.cijena) return false; S.gotovina -= k.cijena; S.kaput++; },
  oruzje(S, { id }) { const o = nadji(ORUZJA, id); if (o.snaga <= snaga(S) || S.gotovina < o.cijena) return false; S.gotovina -= o.cijena; S.oruzje = id; },
  zastita(S, { id }) { const o = nadji(ZASTITE, id); if (o.stiti <= stiti(S) || S.gotovina < o.cijena) return false; S.gotovina -= o.cijena; S.zastita = id; },
  lijeci(S, { n }) { const c = n * cijenaLijeka(S); if (n > 100 - S.zdravlje || c > S.gotovina) return false; S.gotovina -= c; S.zdravlje += n; },
  putuj(S, { mjesto }) {
    if (mjesto === S.mjesto || !mjestoPo(mjesto) || S.dan >= S.dana) return false;
    S.dan++; S.mjesto = mjesto; S.dug = kamata(S.dug, KAMATA_DUG); if (S.stednja) S.banka = kamata(S.banka, KAMATA_BANKA);
    S.obavijesti = []; otvoriTrziste(S); dolazak(S);
  },
  procitano(S) { S.obavijesti = []; },
  zavrsi(S) { if (S.dan < S.dana) return false; S.kraj = 'istek'; },
};
const SUSRET = {
  bijeg(S) {
    if (slucaj(S) < izgledBijega(S)) { S.brojke.bijega++; S.susret = null; dogodiloSe(S, 'dobro', 'Bijeg je uspio, izgubili su te u gužvi.'); }
    else S.susret.zapis.unshift('Bijeg nije uspio. ' + pucaju(S));
  },
  borba(S) {
    if (!S.oruzje) return false;
    let t = 'Promašaj. ';
    if (slucaj(S) < izgledPogotka(S)) { S.susret.n--; t = 'Jedan policajac odustaje od potjere. '; }
    if (!S.susret.n) { const n = izmedju(S, 20, 90) * 10 + 60 * S.dan; S.gotovina += n; S.susret = null; dogodiloSe(S, 'dobro', `Policija se povukla. U metežu je ostalo ${usd(n)}.`); }
    else { const z = S.susret.zapis; z.unshift(t + pucaju(S)); }
  },
  mito(S) { const c = cijenaMita(S); if (c > S.gotovina) return false; S.gotovina -= c; S.brojke.izgubljeno += c; S.susret = null; dogodiloSe(S, 'novac', `Inspektor Tvrdi odjednom ništa ne vidi. Mito: ${usd(c)}.`); },
  predaja(S) {
    const n = zauzeto(S); S.susret = null;
    if (!n) return dogodiloSe(S, 'dobro', 'Pretresli su te, ništa nisu našli i pustili te.');
    const k = Math.round(S.gotovina * .1); S.gotovina -= k; S.brojke.izgubljeno += k; S.roba = {};
    dogodiloSe(S, 'lose', `Zaplijenjena je sva roba (${n} kom.), a kazna je ${usd(k)}.`);
  },
};
function radi(S, a) {
  if (S.kraj) return S;
  const f = S.susret ? a.t === 'susret' && SUSRET[a.izbor] : AKCIJE[a.t];
  if (!f || ('n' in a && !(Number.isSafeInteger(a.n) && a.n > 0))) return S;
  const N = JSON.parse(JSON.stringify(S));
  return f(N, a) === false ? S : N;
}
/* jednostavan automat: kupuje najjače sniženu robu, prodaje iznad prosjeka; mjeri balans */
function automat(S) {
  const sred = p => (p.min + p.max) / 2;
  while (!S.kraj) {
    if (S.susret) { const m = cijenaMita(S) <= S.gotovina * .3; S = radi(S, { t: 'susret', izbor: m ? 'mito' : S.zdravlje > 35 ? 'bijeg' : 'predaja' }); continue; }
    const zadnji = S.dan === S.dana;
    for (const p of ROBA) { const n = najviseProdaj(S, p.id); if (n && (zadnji || S.cijene[p.id].cijena > prosjek(S, p.id) * 1.1)) S = radi(S, { t: 'prodaj', id: p.id, n }); }
    if (S.dug && S.gotovina > S.dug * 1.5 || zadnji) { const n = Math.min(S.dug, S.gotovina); if (n) S = radi(S, { t: 'vrati', n }); }
    if (zadnji) { S = radi(S, { t: 'zavrsi' }); continue; }
    const k = KAPUTI[S.kaput + 1]; if (k && S.gotovina > k.cijena * 2.5) S = radi(S, { t: 'kaput' });
    if (S.zdravlje < 50) { const n = Math.min(100 - S.zdravlje, Math.floor(S.gotovina / cijenaLijeka(S) / 2)); if (n > 0) S = radi(S, { t: 'lijeci', n }); }
    const izbor = ROBA.map(p => { const n = najviseKupi(S, p.id); return [n * (sred(p) - S.cijene[p.id].cijena), p.id, n]; }).sort((a, b) => b[0] - a[0])[0];
    if (izbor[0] > 0) S = radi(S, { t: 'kupi', id: izbor[1], n: izbor[2] });
    const m = MJESTA.filter(m => m.id !== S.mjesto); S = radi(S, { t: 'putuj', mjesto: m[Math.floor(rasprsi(S.sjeme + S.dan) / 4294967296 * m.length)].id });
  }
  return S;
}
