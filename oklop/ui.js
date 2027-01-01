'use strict';
/* Unos, prikaz stanja i animacije. Stanje mijenjaju samo kreni(), napadni() i krajPoteza(). */
const IZDANJE = new URL(document.currentScript.src).searchParams.get('v');     // broj iz index.html; povećaj ga ondje pri svakoj objavi da preglednik ne pokaže staro
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TRAJANJE_KORAKA = 170;
const KLJUC = 'oklop', VERZIJA = 1;     // VERZIJA: povećaj kad se promijene pravila ili karte, da se stara bitka ne nastavi

let M = MISIJE.find(m => m.id === 'slobodna'), S = novoStanje(M);
let odabran = 0;          // id naše jedinice, 0 je nijedna
let meta = 0;             // id dodirnutog neprijatelja
let P = null;             // putovi odabrane jedinice
let plan = null;          // pregled puta prije potvrde
let polje = null;         // dodirnuto polje do kojeg nema puta, ili bez odabrane jedinice
let poruka = '';          // što se upravo dogodilo, do sljedećeg dodira
let radi = '';            // tko se upravo miče ('mi' ili 'oni'); dok nije prazno, unos čeka
let likovi = [];          // ono što se vidi; u animaciji položaj i HP kasne za stanjem
let vid = null;           // snimka vida koja se prikazuje; i ona u animaciji kasni za stanjem
let vlasnik = {};         // vlasnici zgrada za prikaz; i oni u animaciji kasne za stanjem
let nudi = false, roba = '', gdje = -1;      // ploča za kupnju, odabrana vrsta i dodirnuta zgrada
let brojke = [], hici = [], prasci = [], oblaci = [], trzaj = 0, dizanje = null;
let brzo = false;         // dodir na kartu ubrza ostatak neprijateljeva poteza
let ceka = false, metaMis = false, bliziR = 0;       // bliziR: zoom na koji se vraća gumb za cijelu kartu

const jedinica = id => S.jedinice.find(j => j.id === id);
const covjek = () => jedinica(odabran);
const lik = id => likovi.find(l => l.id === id);
const mala = s => /^(PZO|Mark|A7V|Matilda|Panzer|Sherman|T-34|Tigar|Flak|PT )/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const vidljivaNa = p => S.jedinice.find(j => j.x === p.x && j.y === p.y && vid.znani.includes(j.id));
const predznak = n => n < 0 ? `−${-n}` : `+${n}`;
/* rod za glagole u porukama */
const ROD = { tenk: ['uništen', 'stao'], pjesadija: ['uništena', 'stala'], topnistvo: ['uništeno', 'stalo'], protuzracna: ['uništen', 'stao'], lovac: ['srušen', 'stao'], bombarder: ['srušen', 'stao'], mark4: ['uništen', 'stao'], a7v: ['uništen', 'stao'], matilda: ['uništena', 'stala'], panzer38: ['uništen', 'stao'], panzer4: ['uništen', 'stao'], sherman: ['uništen', 'stao'], t34: ['uništen', 'stao'], tigar: ['uništen', 'stao'], flak88: ['uništen', 'stao'], teski: ['uništen', 'stao'], ptop: ['uništen', 'stao'] };

function prikaziVid(sn) { vid = sn; for (const l of likovi) l.skriven = !sn.znani.includes(l.id); }
const noviLik = j => ({ id: j.id, vrsta: j.vrsta, strana: j.strana, a: { x: j.x, y: j.y }, b: { x: j.x, y: j.y }, u: 0, hp: j.hp, hod: 0, vidi: 1, dx: 0, lijevo: j.strana === 'oni', pogoden: false, visina: +leti(S, j) });
function noviLikovi() {
  likovi = S.jedinice.map(noviLik); vlasnik = { ...S.vlasnik };
  prikaziVid(slikaVida(S)); smjesti();
}
const smjesti = () => { for (const l of likovi) { const a = sredina(S, l.a.x, l.a.y), b = sredina(S, l.b.x, l.b.y); l.px = a.x + (b.x - a.x) * l.u + l.dx * R; l.py = a.y + (b.y - a.y) * l.u; } };

/* ---------- prikaz ---------- */
const mete = j => S.jedinice.filter(q => mozeNapasti(S, j, q));
const meteOdande = (j, p) => j.napao || VRSTE[j.vrsta].mirno ? [] : S.jedinice.filter(q => q.strana !== 'mi' && vid.znani.includes(q.id) && dobacuje(S, { ...j, x: p.x, y: p.y }, q));
const imaPosla = j => mozeDalje(S, j) || mete(j).length > 0;
/* 2: nije ništa potrošila ili ima koga napasti, 1: ostalo joj je samo nešto kretanja, 0: gotova je */
const cekaPotez = j => !imaPosla(j) ? 0 : mete(j).length || !j.hodao ? 2 : 1;
const nase = () => S.jedinice.filter(q => q.strana === 'mi');
function osvjezi() {
  for (const l of likovi) { const t = jedinica(l.id); const nas = !radi && t && t.strana === 'mi' && !ishod(S); l.gotov = nas && !imaPosla(t); l.ceka = nas ? cekaPotez(t) : 0; }
  const j = covjek(), q = jedinica(meta) || j, v = q && VRSTE[q.vrsta], gotovo = !radi && ishod(S);
  $('potez').textContent = radi === 'oni' ? 'Neprijatelj igra' : S.cilj.rok ? `Potez ${Math.min(S.potez, S.cilj.rok)}/${S.cilj.rok}` : `Potez ${S.potez}.`;
  $('ime').textContent = q ? v.ime : 'Ništa nije odabrano'; $('ime').className = q ? q.strana : '';
  $('mp').replaceChildren(); $('brojke').replaceChildren();
  const zlatno = t => { const b = document.createElement('b'); b.textContent = t; return b; };
  if (q) {
    const hp = document.createElement('small'); hp.textContent = `HP ${Math.round(lik(q.id).hp)}/${v.hp}`; $('ime').append(hp);
    const mp = q.strana === 'mi' ? q.mp : v.mp, trosi = q === j && plan && plan.cijena <= mp;
    $('mp').append(q.strana === 'mi' ? `MP ${mp}/${v.mp}` : `MP ${v.mp}`); if (trosi) $('mp').append(zlatno(` → ${mp - plan.cijena}`));
    const z = zaklon(S, q), [d1, d2] = v.domet;
    $('brojke').append(napadTekst(v), document.createElement('br'), `Obrana ${v.obrana}`);
    if (z && !radi) $('brojke').append(zlatno(` ${predznak(z)} ${mala(TERENI[teren(S, q.x, q.y)].ime)}`));
    $('brojke').append(`, domet ${d1 === d2 ? d1 : `${d1} do ${d2}`}, vid ${v.vid}`);
    if (v.zaliha) $('brojke').append(', streljivo ', zlatno(`${q.zaliha}/${v.zaliha}`));
  }
  if (roba) {
    const r = VRSTE[roba], [d1, d2] = r.domet; $('ime').textContent = r.ime; $('mp').textContent = `MP ${r.mp}`;
    const hp = document.createElement('small'); hp.textContent = `HP ${r.hp}`; $('ime').append(hp);
    $('brojke').append(napadTekst(r), document.createElement('br'), `Obrana ${r.obrana}, domet ${d1 === d2 ? d1 : `${d1} do ${d2}`}, vid ${r.vid}${r.zaliha ? `, streljivo ${r.zaliha}` : ''}`);
  } else if (nudi) $('ime').textContent = 'Kupnja';
  $('info').textContent = opis(j);
  $('novac').textContent = S.novac.mi; { const m = document.createElement('small'); m.textContent = ` +${prihod(S, 'mi')}`; $('novac').append(m); }
  $('brojac').hidden = !S.cilj.unisti; $('brojac').textContent = `${Math.min(S.unisteno, S.cilj.unisti)}/${S.cilj.unisti} uništeno`;
  $('kupnja').hidden = !nudi;
  for (const b of $('kupnja').children) { b.classList.toggle('nema', !!zapreka(b.dataset.vrsta)); b.setAttribute('aria-pressed', roba === b.dataset.vrsta); }
  $('kupi').disabled = !!radi || !!gotovo; $('kupi').textContent = nudi ? 'Zatvori' : 'Kupi'; $('kupi').classList.toggle('ima', !radi && !gotovo && ponuda().some(v => !zapreka(v)));
  $('kraj').disabled = $('sljedeca').disabled = !!radi;
  $('kraj').textContent = gotovo ? 'Dalje' : 'Kraj poteza';
  const jos = radi ? 0 : nase().filter(imaPosla).length;
  $('sljedeca').textContent = jos && !gotovo ? `Sljedeća (${jos})` : 'Sljedeća';
  if (gotovo || !jos) $('sljedeca').disabled = true;
  $('kraj').classList.toggle('gotovo', !radi && (!!gotovo || !jos));
  const sv = !radi && !gotovo && M.savjeti?.find(([f]) => f(S, { j, plan, nudi, roba, meta: jedinica(meta) })); $('savjet').hidden = !sv; if (sv) $('savjet').textContent = sv[1];
  nacrtaj();
}
/* ime polja: grad s imenom ili vrsta terena */
const imePolja = i => { const p = mjesto(S, i); return M.imena?.[`${p.x},${p.y}`] || TERENI[S.tereni[i]].ime; };
const napadTekst = v => `Napad: ${[['ljudi', 'meko'], ['oklop', 'oklop'], ['avioni', 'zrak']].filter(([, k]) => v.napad[k]).map(([t, k]) => `${t} ${v.napad[k]}`).join(', ')}`;
const ponuda = () => Object.values(PONUDA).flat();
/* zašto se ta vrsta sada ne može kupiti; prazno ako može */
function zapreka(v) {
  const z = Object.keys(PONUDA).find(t => PONUDA[t].includes(v)), ime = TERENI[z].ime, cijena = VRSTE[v].trosak;
  if (!zgrade(S, 'mi').some(i => S.tereni[i] === z)) return `Nemaš ${z === 'tvornica' ? 'tvornicu' : 'aerodrom'}.`;
  if (!slobodneZgrade(S, 'mi', v).length) return `${ime} je ${z === 'tvornica' ? 'zauzeta' : 'zauzet'}, prvo pomakni jedinicu s nje${z === 'tvornica' ? '' : 'ga'}.`;
  return S.novac.mi < cijena ? `Nedostaje ${cijena - S.novac.mi} novca.` : '';
}
/* čija je zgrada i što donosi */
function zgradaTekst(i) {
  const t = S.tereni[i]; if (!(t in PRIHOD)) return '';
  const tko = vlasnik[i], r = t === 'tvornica' ? ['ničija', 'tvoja', 'neprijateljska'] : t === 'uporiste' ? ['ničije', 'tvoje', 'neprijateljsko'] : ['ničiji', 'tvoj', 'neprijateljski'];
  return `, ${r[tko === 'mi' ? 1 : tko ? 2 : 0]}${M.kupnja && PRIHOD[t] ? `, prihod ${PRIHOD[t]}` : ''}`;
}
/* zaklon terena riječima; bez jedinice piše za obje klase */
function zaklonTekst(t, j) {
  const z = TERENI[t].zaklon;
  if (j) { const n = z[VRSTE[j.vrsta].klasa]; return n ? ` (zaklon ${predznak(n)})` : ''; }
  return z.meko || z.oklop ? `, zaklon: ljudi ${predznak(z.meko)}, tenk ${predznak(z.oklop)}` : '';
}
function pregledNapada(r, q) {
  const z = r.zaklon ? ` (${mala(TERENI[teren(S, q.x, q.y)].ime)} ${predznak(-r.zaklon)})` : '';
  return `Šteta ${r.steta}${z}, ${r.pada ? 'uništava metu' : ''}${r.pada && r.kontra ? ', ' : ''}${r.kontra ? `uzvrat ${r.kontra}${r.uzvraca !== q.id ? ` (${VRSTE[jedinica(r.uzvraca).vrsta].ime})` : ''}` : r.pada ? '' : 'bez uzvrata'}.`;
}
function opis(j) {
  if (poruka || radi) return poruka || (radi === 'oni' && !brzo ? 'Dodirni kartu za brži prikaz.' : '');
  if (nudi) return roba ? zapreka(roba) || `Cijena ${VRSTE[roba].trosak}, igra od idućeg poteza. Dodirni ponovno za kupnju.` : 'Kopnene jedinice izlaze iz tvornice, a avioni s aerodroma.';
  const q = jedinica(meta);
  if (q) {
    if (!j) return 'Neprijatelj. Prvo odaberi svoju jedinicu.';
    if (mozeNapasti(S, j, q)) return `${pregledNapada(izracun(S, j, q), q)} ${metaMis ? 'Klikni' : 'Dodirni ponovno'} za napad.`;
    if (j.napao) return 'Ova jedinica je već napala.';
    if (j.zaliha === 0) return 'Nema streljiva. Sleti na aerodrom i dočekaj ondje idući potez.';
    if (avion(j) && !leti(S, j)) return 'Avion prvo mora uzletjeti s aerodroma.';
    if (!snaga(S, j, q)) return j.vrsta === 'protuzracna' ? 'PZO gađa samo avione u zraku.' : 'Ova jedinica ne može gađati avion u zraku.';
    if (!smijePucati(j)) return 'Ova jedinica se kretala, pa ovaj potez ne gađa.';
    const d = udaljenost(j, q), v = VRSTE[j.vrsta];
    return d < v.domet[0] ? 'Preblizu: topništvo gađa na 2 i 3 polja.' : d > v.domet[1] ? 'Predaleko za napad.' : 'Nešto zaklanja pogled.';
  }
  if (plan) {
    const t = teren(S, plan.x, plan.y), ime = imePolja(indeks(S, plan.x, plan.y)) + (avion(j) ? '' : zaklonTekst(t, j));
    if (plan.cijena > j.mp) return `${ime}: predaleko, put stoji ${plan.cijena} MP, a ostalo je ${j.mp}.`;
    if (VRSTE[j.vrsta].cisti === t) return `${ime}: ${plan.cijena} MP, prolaz ostaje otvoren. ${plan.mis ? 'Klikni' : 'Dodirni ponovno'}.`;
    if (avion(j) && t === 'aerodrom') return `Slijetanje: ${plan.cijena} MP. ${S.vlasnik[indeks(S, plan.x, plan.y)] === 'mi' ? `Idući potez puni streljivo i popravlja ${POPRAVAK} HP.` : 'Nije tvoj, pa ovdje nema opskrbe.'} ${plan.mis ? 'Klikni' : 'Dodirni ponovno'}.`;
    if (zauzimljivo(S, j, indeks(S, plan.x, plan.y))) return `${ime}: ${plan.cijena} MP. ${plan.mis ? 'Klikni' : 'Dodirni ponovno'} za zauzimanje${M.kupnja && PRIHOD[t] ? `, prihod +${PRIHOD[t]}` : ''}.`;
    return `${ime}: ${plan.cijena} MP. ${plan.mis ? 'Klikni' : 'Dodirni ponovno'} za polazak.${VRSTE[j.vrsta].mirno && !j.napao ? ' Nakon hoda ne gađa.' : ''}`;
  }
  if (polje) {
    const t = teren(S, polje.x, polje.y), c = v => VRSTE[v].cijena[t];
    if (j && t === 'mine' && !c(j.vrsta)) return 'Minsko polje: ovuda možeš tek kad ga pješadija očisti.';
    if (j) return `${TERENI[t].ime}: ${c(j.vrsta) ? 'nema slobodnog puta' : 'ova jedinica ne može ovamo'}.`;
    if (t === 'mine') return 'Minsko polje. Tenkovi i topovi ne mogu ući dok ga pješadija ne očisti. Za svako polje treba joj cijeli potez.';
    const oklop = S.jedinice.find(q => q.strana === 'mi' && klasa(S, q) === 'oklop')?.vrsta || 'tenk';
    return `${imePolja(indeks(S, polje.x, polje.y))}${zgradaTekst(indeks(S, polje.x, polje.y))}${zaklonTekst(t)}. ${c('pjesadija') ? `MP: ${mala(VRSTE[oklop].ime)} ${c(oklop) || 'ne može'}, pješadija ${c('pjesadija')}, top ${c('topnistvo') || 'ne može'}.` : t === 'zica' ? 'Pješadija ne prolazi dok tenk ne pregazi žicu.' : 'Prohodno samo avionima.'}`;
  }
  if (!j) return 'Dodirni svoju jedinicu (plavi podložak). Kartu pomiči prstom, a zumiraj s dva.';
  if (avion(j) && !leti(S, j) && !j.napao) return `Avion je na aerodromu${j.hodao && S.vlasnik[indeks(S, j.x, j.y)] === 'mi' ? ' i idući potez bit će opskrbljen' : '. Odaberi polje za polijetanje'}.`;
  if (j.zaliha === 0 && !j.napao && !zgrade(S, 'mi').some(i => S.tereni[i] === 'aerodrom')) return 'Nema streljiva ni aerodroma, može samo izviđati.';
  if (j.zaliha === 0 && !j.napao) return 'Nema streljiva. Odaberi aerodrom za slijetanje.';
  if (mete(j).length) return `Dodirni crveno polje za pregled napada${mozeDalje(S, j) ? ' ili se pomakni' : ''}.`;
  if (j.nova === S.potez) return 'Tek kupljena, igra od idućeg poteza.';
  if (j.napao) return 'Napad je gotov. Odaberi sljedeću jedinicu.';
  return mozeDalje(S, j) ? 'Odaberi jedno od svijetlih polja.' : 'Nema dovoljno bodova za dalje.';
}
function nacrtaj() { if (!ceka) { ceka = true; requestAnimationFrame(slika); } }
let zadnje = 0;
function slika(t) {
  ceka = false;
  const dt = Math.min(50, t - zadnje); zadnje = t;
  for (const a of [...anim]) {
    a.t0 ??= t;
    const k = Math.min(1, (t - a.t0) / a.ms); a.f(k);
    if (k === 1) { anim.splice(anim.indexOf(a), 1); a.gotovo(); }
  }
  const klize = klizi(calm ? 1 : 1 - Math.exp(-dt / 110));
  prikazi();
  if (anim.length || klize) nacrtaj();
}
function prikazi() {
  smjesti();
  const j = radi || ishod(S) ? null : covjek(), q = j && jedinica(meta), tek = !!(plan && j && plan.cijena <= j.mp), naMeti = j ? tek ? meteOdande(j, plan) : mete(j) : [];
  /* pregled napada: brojke na jedinicama i dio HP-a koji bi otišao */
  const r = q && naMeti.includes(q) ? izracun(S, j, q) : null, najava = [];
  for (const l of likovi) {
    const t = jedinica(l.id);
    l.gubi = r ? l.id === q.id ? r.steta : l.id === j.id ? r.kontra : 0 : 0;
    l.odnos = naMeti.includes(t) ? razmjena(izracun(S, tek ? { ...j, x: plan.x, y: plan.y } : j, t)) : 0;
    if (l.gubi) najava.push({ l, tekst: `−${l.gubi}`, k: 0, visina: -.05, boja: l.id === q.id ? '#fff' : '#ffb3a3' });
  }
  crtaj(S, { ciljevi: S.cilj.zauzmi || S.cilj.drzi || [], imena: Object.entries(M.imena || {}).map(([k, ime]) => [...k.split(',').map(Number), ime]), vlasnik, likovi, odabran, meta: radi ? 0 : meta, oblaci, trzaj, dizanje, doseg: j ? doseg(S, j, P) : [], uZraku: !!j && avion(j), mete: naMeti, tek, vidi: vid.v, brojke: [...brojke, ...najava], hici, prasci, polje, plan: plan && j ? { ...plan, od: lik(odabran), let: avion(j) } : null, moze: tek });
}
/* je li napad isplativ: 1 dobar, -1 loš, 0 podjednako */
const razmjena = r => r.pada || r.steta >= r.kontra * 2 + 1 ? 1 : r.kontra >= r.steta ? -1 : 0;

/* ---------- animacije ---------- */
const anim = [];
const animiraj = (ms, f = () => {}) => new Promise(gotovo => { anim.push({ ms: calm ? 1 : brzo ? ms * .3 : ms, f, gotovo }); nacrtaj(); });
/* ako je igrač u međuvremenu otišao u drugu misiju, stara se radnja više ne nastavlja */
const pauza = ms => { const ova = S; return new Promise(r => setTimeout(() => { if (S === ova) r(); }, brzo ? ms * .25 : ms)); };
function okreni(l, p) { const a = sredina(S, l.a.x, l.a.y), b = sredina(S, p.x, p.y); if (Math.abs(b.x - a.x) > 1) l.lijevo = b.x < a.x; }
let zauzeto = [];         // što je neprijatelj zauzeo u ovom potezu
async function hodaj(e) {
  const l = lik(e.tko), n = e.polja.length - 1, prije = vid.znani, nas = l.strana === 'mi';
  if (n && e.snimke.some(q => q.znani.includes(l.id))) {
    let na = 0;
    gledaj(S, e.polja[n]);
    const uZraku = avion(l), v0 = l.visina, v1 = +(uZraku && teren(S, e.polja[n].x, e.polja[n].y) !== 'aerodrom');
    const traje = uZraku ? 260 + n * 75 : n * TRAJANJE_KORAKA, tezak = VRSTE[l.vrsta].klasa === 'oklop'; Zvuk.kretanje(l.vrsta, brzo ? traje * .3 : traje);
    await animiraj(traje, k => {
      if (uZraku) {                                  // avion leti ravno, uz mekan početak i kraj
        const m = k * k * (3 - 2 * k); l.a = e.polja[0]; l.b = e.polja[n]; l.u = m; okreni(l, l.b);
        l.visina = Math.max(k < .5 ? v0 : v1, Math.min(1, Math.sin(k * Math.PI) * 1.6));
        while (na < Math.round(m * n)) prikaziVid(e.snimke[++na]);
        return;
      }
      const u = k * n, i = Math.min(n - 1, Math.floor(u)), sad = Math.round(u);
      l.a = e.polja[i]; l.b = e.polja[i + 1]; l.u = u - i; l.hod = .01 + u * Math.PI * 2; okreni(l, l.b);
      while (na < sad) { if (tezak && !l.skriven) oblak(e.polja[na], 520); prikaziVid(e.snimke[++na]); }
    });
  }
  l.a = l.b = e.polja[n]; l.u = l.hod = 0; if (avion(l)) l.visina = +(teren(S, l.a.x, l.a.y) !== 'aerodrom'); prikaziVid(e.snimke[n]);
  const prvi = e.zauzeo !== undefined; if (prvi) { vlasnik[e.zauzeo] = l.strana; if (!l.skriven) { Zvuk.sviraj('zauzeto'); animiraj(600, k => { dizanje = k < 1 ? { i: e.zauzeo, k } : null; }); } if (!nas) zauzeto.push(imePolja(e.zauzeo)); }
  if (e.gazi) nacrtajPodlogu(S);
  if (!nas) return;
  const novi = vid.znani.filter(id => !prije.includes(id)).map(id => mala(VRSTE[lik(id).vrsta].ime));
  if (e.zasjeda) poruka = `Zasjeda! ${VRSTE[l.vrsta].ime} je ${ROD[l.vrsta][1]}, ispred je neprijatelj: ${mala(VRSTE[lik(e.zasjeda).vrsta].ime)}.`;
  else if (novi.length) poruka = `Na vidiku: ${novi.join(', ')}.`;
  if (prvi) poruka = `${imePolja(e.zauzeo)}: zauzeto${M.kupnja && PRIHOD[S.tereni[e.zauzeo]] ? `, prihod +${PRIHOD[S.tereni[e.zauzeo]]}` : ''}. ${poruka}`;
}
/* prašina iza vozila ili dim nad ostacima */
function oblak(p, ms, dim = false) { const o = { x: p.x, y: p.y, k: 0, dim }; oblaci.push(o); animiraj(ms, k => { o.k = k; }).then(() => { oblaci = oblaci.filter(q => q !== o); nacrtaj(); }); }
const PUCANJ = { pjesadija: 'puske', lovac: 'puske', protuzracna: 'pzo', bombarder: 'bombe', topnistvo: 'haubica' };
/* hitac, prasak, brojka i pad HP-a */
async function udarac(a, b, kolicina, hp, daljina) {
  const od = b.hp, h = { a, b, k: 0, luk: daljina > 1 }, natrag = b.px < a.px ? 1 : -1;
  okreni(a, b.a); okreni(b, a.a);
  const rafal = ['pjesadija', 'lovac', 'protuzracna', 'bombarder'].includes(a.vrsta); Zvuk.sviraj(PUCANJ[a.vrsta] || 'top');
  hici.push(h); if (a.vrsta !== 'bombarder') animiraj(180, k => { a.dx = natrag * Math.sin(k * Math.PI) * .12; });
  await animiraj(daljina > 1 || rafal ? 480 : 190, k => { h.k = k; }); hici = hici.filter(q => q !== h);
  const br = { l: b, tekst: `−${kolicina}`, k: 0 }, pr = { l: b, k: 0, velik: !hp }; brojke.push(br); prasci.push(pr); Zvuk.sviraj(!hp ? 'prasak' : a.vrsta === 'pjesadija' || a.vrsta === 'lovac' ? '' : 'pogodak');
  if (!hp || a.vrsta === 'bombarder') animiraj(380, k => { trzaj = 1 - k; });
  animiraj(950, k => { br.k = k; }).then(() => { brojke = brojke.filter(q => q !== br); nacrtaj(); });
  animiraj(hp ? 380 : 650, k => { pr.k = k; }).then(() => { prasci = prasci.filter(q => q !== pr); nacrtaj(); });
  await animiraj(200, k => { b.hp = od + (hp - od) * k; b.pogoden = k < .5; });
  osvjezi(); await pauza(420);
  if (!hp) { oblak(b.a, 3200, true); if (!b.visina) ostaviTrag(S, b.a); await animiraj(350, k => { b.vidi = 1 - k; }); likovi = likovi.filter(l => l !== b); }
}
async function borba(e) {
  const a = lik(e.tko), b = lik(e.meta), unisten = l => ` ${VRSTE[l.vrsta].ime}: ${ROD[l.vrsta][0]}.`;
  a.skriven = b.skriven = false;                     // tko napadne iz magle, na trenutak se oda
  gledaj(S, b.a); gledaj(S, a.a);
  poruka = `${a.strana === 'mi' ? 'Tvoj napad' : 'Neprijatelj napada'}: ${mala(VRSTE[a.vrsta].ime)}, šteta ${e.steta}.`; osvjezi();
  await udarac(a, b, e.steta, e.hpMete, e.daljina);
  if (!e.hpMete) poruka += unisten(b);
  if (e.kontra) {
    const z = lik(e.uzvraca); z.skriven = false; poruka += ` ${z === b ? 'Uzvrat' : `${VRSTE[z.vrsta].ime} uzvraća:`} ${e.kontra}.`; osvjezi();
    await udarac(z, a, e.kontra, e.hp, udaljenost(z.a, a.a)); if (!e.hp) poruka += unisten(a);
  }
  prikaziVid(e.snimka);
}
async function odigraj(dogadaji, strana) {
  spremi(); const ova = S; radi = strana; zauzeto = []; ocisti(); osvjezi();
  let uMagli = false;
  for (const e of dogadaji) {
    if (e.tip === 'hod' && !e.snimke.some(q => q.znani.includes(e.tko))) uMagli = true;
    if (S !== ova) return;                          // igrač je otišao u drugu misiju
    if (e.tip === 'kupnja') { likovi.push(noviLik(jedinica(e.tko))); prikaziVid(e.snimka); if (strana === 'mi') Zvuk.sviraj('kupnja'); if (strana === 'mi') poruka = `Nova jedinica: ${mala(VRSTE[jedinica(e.tko).vrsta].ime)}. Igra od idućeg poteza.`; }
    else if (e.tip === 'dolazak') { for (const id of e.tko) likovi.push(noviLik(jedinica(id))); prikaziVid(e.snimka); if (jedinica(e.tko[0])?.strana !== 'mi') continue; Zvuk.sviraj('pojacanje'); gledaj(S, jedinica(e.tko[0])); poruka = `Stiglo je pojačanje: ${e.tko.length === 1 ? 'nova jedinica' : `nove jedinice (${e.tko.length})`}. ${poruka}`; }
    else if (e.tip === 'opskrba') {
      for (const id of e.tko) lik(id).hp = jedinica(id).hp;
      if (!poruka) poruka = `Opskrba na aerodromu: ${e.tko.map(id => mala(VRSTE[jedinica(id).vrsta].ime)).join(', ')}.`;
    } else await (e.tip === 'hod' ? hodaj(e) : borba(e));
  }
  if (S !== ova) return;
  if (zauzeto.length) poruka = `Neprijatelj je zauzeo: ${zauzeto.map(t => /^(Grad|Tvornica|Aerodrom|Uporište)$/.test(t) ? mala(t) : t).join(', ')}. ${poruka}`;
  if (!poruka && uMagli) poruka = 'Čuju se motori u magli.';
  radi = ''; brzo = false; for (const l of likovi) l.hp = jedinica(l.id)?.hp ?? l.hp;       // i neprijatelj se popravlja
  if (!covjek()) odabran = 0;
  P = odabran ? putovi(S, covjek()) : null;
  const kraj = ishod(S);
  if (kraj) { poruka = `${kraj === 'pobjeda' ? 'Pobjeda!' : 'Poraz.'} ${razlogKraja()}`; vid.v = vid.v.map(() => true); prikaziVid({ v: vid.v, znani: S.jedinice.map(j => j.id) }); }
  osvjezi();
  if (kraj) { Zvuk.sviraj(kraj); await pauza(1600); if (S === ova && $('ploca').hidden) krajMisije(); }
}
function razlogKraja() {
  const c = S.cilj, sve = p => p?.every(i => S.vlasnik[i] === 'mi');
  if (ishod(S) === 'pobjeda') return !imaKopna(S, 'oni') ? 'Neprijatelj je razbijen.' : c.unisti ? `Uništeno je ${S.unisteno} jedinica, zadatak je ispunjen.` : sve(c.zauzmi) ? 'Cilj je zauzet.' : 'Obrana je izdržala.';
  return !imaKopna(S, 'mi') ? 'Izgubljene su sve kopnene jedinice.' : c.drzi ? `Na kraju nije u tvojim rukama: ${c.drzi.filter(i => S.vlasnik[i] !== 'mi').map(imePolja).join(' i ')}.` : 'Vrijeme je isteklo.';
}

/* ---------- misije i spremanje ---------- */
let pamti = { v: VERZIJA, gotovo: {}, porazi: {}, preskoceno: {}, tekuca: null };
try { const p = JSON.parse(localStorage.getItem(KLJUC)); if (p) { for (const k of ['gotovo', 'porazi', 'preskoceno']) pamti[k] = p[k] || {}; if (p.v === VERZIJA) pamti.tekuca = p.tekuca; } } catch { /* bez spremanja se i dalje može igrati */ }
if (pamti.tekuca && !MISIJE.some(m => m.id === pamti.tekuca.id)) pamti.tekuca = null;
function spremi() {
  const k = ishod(S); if (k === 'pobjeda') pamti.gotovo[M.id] = Math.min(pamti.gotovo[M.id] || Infinity, S.potez); else if (k) pamti.porazi[M.id] = (pamti.porazi[M.id] || 0) + 1;
  pamti.tekuca = k ? null : { id: M.id, S }; zapisi();
}
function zapisi() {
  try { localStorage.setItem(KLJUC, JSON.stringify(pamti)); } catch { /* pun ili zabranjen */ }
}
function pokreni(m, stanje) {
  M = m; S = stanje || novoStanje(m); radi = ''; brojke = []; hici = []; prasci = []; oblaci = []; tragovi = []; trzaj = 0; dizanje = null; brzo = false; anim.length = 0; zadnjiOdabran = 0;
  $('ploca').hidden = true; $('naslov').textContent = m.ime; document.body.classList.toggle('bezKupnje', !m.kupnja);
  podloga = null; R = 0; ciljKam = null; bliziR = 0; velicina(S); noviLikovi(); odaberi(0);
  const n = nase(), sred = n.length ? { x: Math.round(n.reduce((a, j) => a + j.x, 0) / n.length), y: Math.round(n.reduce((a, j) => a + j.y, 0) / n.length) } : { x: 0, y: 0 };
  gledaj(S, sred, true); klizi(1); if (!m.savjeti) poruka = m.zadatak.length < 95 ? m.zadatak : 'Zadatak možeš ponovno pročitati na gumbu s upitnikom.'; osvjezi(); nakonZooma();
}
/* mali graditelj elemenata: el('p', 'klasa', djeca...) */
function el(tag, klasa, ...djeca) { const e = document.createElement(tag); if (klasa) e.className = klasa; e.append(...djeca.filter(d => d || d === 0)); return e; }
const gumb = (klasa, f, ...djeca) => { const b = el('button', klasa, ...djeca); b.onclick = f; return b; };
function gumbZvuka() {
  const b = gumb('gumb zvuk', () => { Zvuk.prebaci(); crtaj(); }), crtaj = () => { b.setAttribute('aria-pressed', Zvuk.ukljucen); b.setAttribute('aria-label', Zvuk.ukljucen ? 'Isključi zvuk' : 'Uključi zvuk');
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 10v4h3.5l4.5 4V6L7.500 10z"/>${Zvuk.ukljucen ? '<path d="M15.500 9.500a4 4 0 0 1 0 5M18 7a7.500 7.500 0 0 1 0 10"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`; };
  crtaj(); return b;
}
function ploca(...djeca) { $('ploca').replaceChildren(el('div', '', ...djeca)); $('ploca').hidden = false; $('ploca').scrollTop = 0; }
/* kampanja ide svojim redom i ne nastavlja se na ostale misije */
const uKampanji = m => m.skupina === 'kampanja';
const sljedecaMisija = m => { const d = MISIJE[MISIJE.indexOf(m) + 1]; return d && uKampanji(d) === uKampanji(m) ? d : null; };
const proslo = m => pamti.gotovo[m.id] || pamti.preskoceno[m.id];
const otkljucana = m => m.broj === 1 || !!pamti.gotovo[m.id] || !!proslo(KAMPANJA[m.broj - 2]);
/* nakon dva poraza misija se može preskočiti, da igrač ne zapne */
const smijePreskociti = m => uKampanji(m) && !!sljedecaMisija(m) && !proslo(m) && pamti.porazi[m.id] >= 2;
const gumbPreskoci = m => smijePreskociti(m) ? gumb('', () => { pamti.preskoceno[m.id] = 1; zapisi(); uvod(sljedecaMisija(m)); }, 'Preskoči ovu misiju') : '';
const popisZa = m => uKampanji(m) ? kampanja() : izbornik();
const strelica = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
function kampanja() {
  const nazad = gumb('gumb', izbornik); nazad.setAttribute('aria-label', 'Izbornik'); nazad.innerHTML = strelica;
  const red = m => {
    const moze = otkljucana(m), b = gumb('misija', () => uvod(m), el('b', '', `${m.broj}. ${m.ime}`), el('span', '', m.kratko), pamti.gotovo[m.id] ? el('i', '', '✓ riješeno') : pamti.preskoceno[m.id] ? el('i', 'tiho', 'preskočeno') : moze ? el('i', 'sad', 'na redu') : el('i', 'tiho', 'zaključano'));
    b.disabled = !moze; return b;
  };
  ploca(el('div', 'vrh', nazad, el('h1', '', 'Kampanja'), gumbZvuka()),
    el('p', '', KAMPANJA.every(m => pamti.gotovo[m.id]) ? 'Sve su misije riješene. Rat je gotov!' : 'Treća postrojba brani Dolinu od susjednog Saveza. Misije se otključavaju redom, a onu koju dvaput izgubiš možeš preskočiti.'),
    ...CINOVI.flatMap((ime, i) => [el('h2', '', `${i + 1}. čin: ${ime}`), el('div', 'popis', ...KAMPANJA.slice(i * 5, i * 5 + 5).map(red))]));
  const sad = $('ploca').querySelector('.sad'); if (sad && !pamti.gotovo.k20) sad.parentNode.scrollIntoView({ block: 'center' });
}
function izbornik() {
  const nazad = el('a', 'gumb'); nazad.href = '../index.html'; nazad.setAttribute('aria-label', 'Sve igre'); nazad.innerHTML = strelica;
  const rijeseno = KAMPANJA.filter(m => pamti.gotovo[m.id]).length, naRedu = KAMPANJA.find(m => otkljucana(m) && !proslo(m));
  const t = pamti.tekuca, tm = t && MISIJE.find(m => m.id === t.id);
  const popis = s => el('div', 'popis', ...MISIJE.filter(m => m.skupina === s).map(m => gumb('misija', () => uvod(m), el('b', '', m.ime), el('span', '', m.kada ? `${m.kada.slice(-5)} ${m.kratko}` : m.kratko), pamti.gotovo[m.id] ? el('i', '', '✓ riješeno') : '')));
  ploca(el('div', 'vrh', nazad, el('h1', '', NASLOV), gumbZvuka()),
    t ? gumb('glavni', () => pokreni(tm, JSON.parse(JSON.stringify(t.S))), el('span', '', `Nastavi: ${tm.ime} `, el('small', '', `potez ${t.S.potez}`))) : '',
    t ? el('p', 'tiho', 'Prvi potez u drugoj misiji zamijenit će spremljenu.') : '',
    el('h2', '', 'Kampanja ', el('small', '', '20 misija, od lakših prema težima')), gumb('misija kamp', kampanja, el('b', '', 'Rat za Dolinu'), el('span', '', naRedu ? `Na redu: ${naRedu.broj}. ${naRedu.ime}` : 'Kampanja je završena'), el('i', '', `${rijeseno}/${KAMPANJA.length}`)),
    el('h2', '', 'Vježbe ', el('small', '', 'možeš ih i preskočiti')), popis('vjezba'), el('h2', '', 'Povijesne bitke'), popis('bitka'), el('h2', '', 'Izmišljene misije'), popis('izmisljena'), el('h2', '', 'Slobodna igra'), popis('slobodna'), IZDANJE ? el('p', 'tiho', `Verzija ${IZDANJE}`) : '');
}
const zadatak = m => el('p', 'cilj', el('b', '', 'Zadatak'), m.zadatak);
const glava = (m, naslov) => el('h1', '', naslov || m.ime);
function uvod(m) {
  ploca(glava(m), m.kada ? el('p', 'tiho', m.kada) : '', uKampanji(m) ? el('p', 'tiho', `Misija ${m.broj} od ${KAMPANJA.length}, ${CINOVI[Math.floor((m.broj - 1) / 5)]}`) : '', m.broj === 1 && !Object.keys(pamti.gotovo).length ? el('p', 'tiho', 'Ako igraš prvi put, prvo prođi vježbe u izborniku.') : '', ...m.uvod.map(t => el('p', '', t)), zadatak(m), m.skupina === 'bitka' ? el('p', 'tiho', 'Karta i omjer snaga pojednostavljeni su.') : '',
    el('div', 'red', gumb('', () => popisZa(m), 'Natrag'), gumb('glavni', () => pokreni(m), 'Kreni')), gumbPreskoci(m));
}
function oMisiji() { ploca(el('div', 'vrh', glava(M), gumbZvuka()), M.kada ? el('p', 'tiho', M.kada) : '', zadatak(M), ...M.uvod.map(t => el('p', '', t)), el('div', 'red', gumb('', () => uvod(M), 'Ispočetka'), gumb('glavni', () => { $('ploca').hidden = true; }, 'Natrag u bitku'))); }
function krajMisije() {
  const p = ishod(S) === 'pobjeda', d = sljedecaMisija(M);
  ploca(glava(M, p ? 'Pobjeda!' : 'Poraz'), el('p', '', `${M.ime}: ${razlogKraja()}`), M.skupina === 'bitka' ? el('h2', '', 'Kako je bilo stvarno') : '', ...p || M.skupina === 'bitka' ? M.nakon.map(t => el('p', '', t)) : [],
    el('div', 'red', gumb('', () => popisZa(M), 'Izbor misija'), p && d ? gumb('glavni', () => uvod(d), `Dalje: ${d.ime}`) : p && uKampanji(M) ? gumb('glavni', kampanja, 'Kraj kampanje') : gumb('glavni', () => pokreni(M), 'Ponovi')), p ? '' : gumbPreskoci(M));
}
$('natrag').onclick = izbornik; $('oMisiji').onclick = oMisiji;

/* ---------- unos ---------- */
function ocisti() { nudi = false; roba = ''; gdje = -1; plan = polje = null; meta = 0; poruka = ''; }
let zadnjiOdabran = 0;
function odaberi(id) { odabran = id; if (id) zadnjiOdabran = id; ocisti(); P = id ? putovi(S, covjek()) : null; osvjezi(); }
function pregled(p, mis) {
  ocisti();
  const tko = vidljivaNa(p), j = covjek();
  if (tko) { if (tko.strana !== 'mi') { meta = tko.id; metaMis = mis; } return; }
  const q = j && put(S, j, p.x, p.y, P);
  if (q) plan = { ...q, ...p, mis }; else polje = p;
}
function dodir(p, mis) {
  if (radi === 'oni') { brzo = true; for (const a of anim) a.ms *= .4; }
  if (radi || ishod(S)) return;
  if (!p) return odaberi(0);
  const tko = vidljivaNa(p), j = covjek(), i = indeks(S, p.x, p.y);
  if (!j && !tko && M.kupnja && PONUDA[S.tereni[i]] && S.vlasnik[i] === 'mi') return otvoriKupnju(i);
  if (tko && tko.strana === 'mi') return odaberi(tko.id === odabran ? 0 : tko.id);
  if (tko && tko.id === meta && j && mozeNapasti(S, j, tko)) return odigraj([napadni(S, j, tko)], 'mi');
  if (plan && plan.x === p.x && plan.y === p.y && plan.cijena <= j.mp) return odigraj([kreni(S, j, p.x, p.y)], 'mi');
  pregled(p, mis); osvjezi();
}
function otvoriKupnju(i = -1) { odaberi(0); nudi = true; gdje = i; osvjezi(); }
function dodirRobe(v) {
  if (radi) return;
  if (roba !== v || zapreka(v)) { roba = v; poruka = ''; return osvjezi(); }
  const mjesta = slobodneZgrade(S, 'mi', v), i = mjesta.includes(gdje) ? gdje : mjesta[0], e = kupi(S, 'mi', v, i);
  if (e) { gledaj(S, mjesto(S, i)); odigraj([e], 'mi'); }
}
/* pločice za kupnju: sličica, ime i cijena */
for (const v of ponuda()) {
  const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'), t = document.createElement('b'); c.width = 186; c.height = 132;
  const x = c.getContext('2d'); x.translate(93, 122); x.scale(1.12, 1.12); CRTEZI[v](x, 0, VOJSKE.mi, true, 0);
  n.textContent = VRSTE[v].ime; t.textContent = VRSTE[v].trosak; b.dataset.vrsta = v; b.append(c, n, t); b.onclick = () => dodirRobe(v); $('kupnja').append(b);
}
$('kupi').onclick = () => { if (radi || ishod(S)) return; if (nudi) odaberi(0); else otvoriKupnju(); };
function sljedeca() {
  const red = nase().filter(imaPosla); if (radi || !red.length) return;
  const j = red.find(q => q.id > zadnjiOdabran) || red[0];
  odaberi(j.id); gledaj(S, j, true); nacrtaj();
}
const naPlatnu = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

/* jedan prst pomiče kartu, dva zumiraju, a kratak dodir bira */
const prsti = new Map();
let vuce = false, podMisem = '';
const razmak = () => { const [a, b] = [...prsti.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
cv.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const [x, y] = naPlatnu(e); if (!prsti.size) vuce = false; else vuce = true;
  prsti.set(e.pointerId, { x, y, x0: x, y0: y }); try { cv.setPointerCapture(e.pointerId); } catch { /* pokazivač je već otišao */ }
});
cv.addEventListener('pointermove', e => {
  const p = prsti.get(e.pointerId), [x, y] = naPlatnu(e);
  if (!p) { if (e.pointerType === 'mouse') lebdi(x, y); return; }
  if (!vuce && Math.hypot(x - p.x0, y - p.y0) < (e.pointerType === 'mouse' ? 5 : 11)) return;
  const prije = prsti.size === 2 ? razmak() : null, dx = x - p.x, dy = y - p.y; vuce = true; p.x = x; p.y = y;
  if (prije) { const s = razmak(); pomakni(s.x - prije.x, s.y - prije.y); zumiraj(s.d / prije.d, s.x, s.y); } else if (prsti.size === 1) pomakni(dx, dy);
  nakonZooma();
});
cv.addEventListener('pointerup', e => { const p = prsti.get(e.pointerId); prsti.delete(e.pointerId); if (p && !vuce) dodir(poljeNa(S, p.x0, p.y0), e.pointerType === 'mouse'); });
cv.addEventListener('pointercancel', e => prsti.delete(e.pointerId));
cv.addEventListener('wheel', e => { e.preventDefault(); zumiraj(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0016), ...naPlatnu(e)); nakonZooma(); }, { passive: false });
/* mišem se put i meta vide već pri prelasku, pa je za polazak ili napad dovoljan jedan klik */
function lebdi(x, y) {
  if (radi || !odabran || ishod(S)) return;
  const p = poljeNa(S, x, y), sad = p ? `${p.x},${p.y}` : '';
  if (sad === podMisem) return;
  podMisem = sad; if (p) pregled(p, true); else ocisti(); osvjezi();
}
cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; podMisem = ''; if (!radi && (plan || polje || meta)) { ocisti(); osvjezi(); } });
addEventListener('contextmenu', e => e.preventDefault());
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(t, e => e.preventDefault(), { passive: false });

const cijela = () => R <= Rmin * 1.02;
function nakonZooma() { $('cijela').setAttribute('aria-pressed', cijela()); nacrtaj(); }
$('cijela').onclick = () => {
  const f = covjek() || nase()[0] || S.jedinice[0];
  if (cijela()) { R = Math.max(bliziR || 40, Rmin * 1.4); stegni(); gledaj(S, f, true); klizi(1); }
  else { bliziR = R; zumiraj(0, W / 2, H / 2); }
  nakonZooma();
};
$('sljedeca').onclick = sljedeca;
let zadnjiKraj = -1e9;       // dvoklik ne smije završiti dva poteza kad se neprijatelj miče samo u magli
$('kraj').onclick = () => {
  if (radi || performance.now() - zadnjiKraj < 450) return;
  zadnjiKraj = performance.now();
  if (!ishod(S)) return odigraj(krajPoteza(S), 'oni');
  krajMisije();
};
addEventListener('keydown', e => {
  if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return e.preventDefault();       // držana tipka ne ponavlja gumb
  if (!$('ploca').hidden) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && !radi && !ishod(S)) odaberi(0);
  if (e.key === 'Tab' && !radi) { e.preventDefault(); sljedeca(); }
  const s = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
  if (s) { pomakni(...s); nacrtaj(); }
});

/* crta odmah, jer promjena veličine briše platno */
new ResizeObserver(() => { velicina(S); if (W) prikazi(); nakonZooma(); }).observe($('mapa'));
pokreni(M); izbornik();
