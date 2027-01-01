'use strict';
/* Unos, tijek poteza, animacija i spremanje. Stanje mijenja samo kroz izvedi(). */

const KLJUC = 'metro';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TRAJANJE_KORAKA = 135, BRZINA_KAMERE = 620;

let S = null;             // stanje misije
let K = null;             // kampanja: zdravlje, oprema i zajednička zaliha između misija
let uKampu = false;
let odabran = 'kata';
let mod = 'kreni';        // kreni, vrata, zavoj, granata, baklja, brzi, ciljani ili noz
let plan = null;          // pregled prije potvrde
let D = null;             // doseg odabranog
let likovi = {};          // ono što se vidi: u animaciji položaji, zdravlje i bodovi kasne za stanjem
let efekti = [];          // tragovi metaka i brojke štete
let vidno = null;           // snimka vidljivosti koja se upravo prikazuje, i ona kasni za stanjem
let znano = [];
let poljaP = [], osteceno = {}, slikaS = null;   // prikazana karta: zid pada tek kad dođe na red
let prikaz = { potez: 1, strana: 'igrac' };
let radi = false;         // dok se odigrava animacija, naredbe čekaju
let crtajOpet = true;

/* ---------- spremanje ---------- */
const spremi = () => { try { localStorage.setItem(KLJUC, JSON.stringify({ v: VERZIJA_STANJA, K, S: uKampu ? null : S })); } catch { /* bez spremišta igra i dalje radi */ } };
function ucitaj() {
  try {
    const s = JSON.parse(localStorage.getItem(KLJUC));
    if (s.v === VERZIJA_STANJA && s.K && MISIJE[s.K.misija] && (!s.S || s.S.stanica === MISIJE[s.K.misija].stanica)) return s;
  } catch { /* nema spremljene igre ili nije čitljiva */ }
  return null;
}

/* ---------- animacija ---------- */
const anim = [];
const animiraj = (ms, f) => new Promise(gotovo => anim.push({ t: 0, ms: calm ? 1 : ms, f, gotovo }));
function efekt(ms, e) { e.k = 0; efekti.push(e); return animiraj(ms, k => { e.k = k; }).then(() => { efekti = efekti.filter(x => x !== e); }); }
let potres = 0;
/* zvuk s mjesta na karti: lijevo ili desno, tiši što je dalje od sredine zaslona */
function cuj(ime, p, dodatno = {}) {
  if (!p) return zvuk.sviraj(ime, dodatno);
  const [x, y] = naZaslon(p.x, p.y), d = Math.hypot(x - SW / 2, y - SH / 2) / (Math.max(SW, SH) * .75);
  zvuk.sviraj(ime, { pan: (x / SW * 2 - 1) * .8, jacina: 1 / (1 + d * d), ...dodatno });
}
/* vatra i generator čuju se tiše što su dalje od odabranog */
function okolis() {
  if (uKampu) return zvuk.okolis({ vatra: 0, generator: 0, kamp: true });
  const l = likovi[odabran]; let vatra = 0, generator = 0;
  poljaP.forEach((z, i) => {
    if (z !== 'v' && z !== 'h') return;
    const v = Math.max(0, 1 - Math.hypot(i % S.sirina - l.x, (i / S.sirina | 0) - l.y) / (z === 'v' ? 9 : 26));
    if (z === 'v') vatra = Math.max(vatra, znano[i] ? v : 0); else generator = v;
  });
  zvuk.okolis({ vatra: +vatra.toFixed(1), generator: +generator.toFixed(1), kamp: false });
}
function zatresi(v) { if (!calm) animiraj(320, k => { potres = v * (1 - k) * (1 - k); }); }
/* svjetlo bljeska pada na pod i zidove */
function bljesni(x, y, doseg, jacina, ms) { if (!calm) efekt(ms, { mapa: mapaBljeska(S, x, y, doseg), jacina, x, y }); }
const TRESE = { pistolj: 1.5, puska: 2.5, sacmarica: 4 }, CAHURA = { pistolj: '#d9b25c', puska: '#d9b25c', sacmarica: '#b5402c' };
let stalnaStruja = false;
let brojKoraka = 0, zadnjiIzvor = null;
const pisiNa = (p, tekst, boja) => { efekt(850, { tekst, boja, x: p.x, y: p.y }); };
const pisi = (id, tekst, boja) => pisiNa(likovi[id], tekst, boja);
const smjerOd = p => { const o = covjek(); return (Math.round(Math.atan2(p.y - o.y, p.x - o.x) / (Math.PI / 4)) + 8) % 8; };
let culoSe = [];          // što se čulo u potezu neprijatelja koji se upravo odigrava
const okreni = (l, p) => { l.smjer = Math.atan2(p.y - l.y, p.x - l.x); };
async function odigraj(dogadaji) {
  radi = true; osvjezi();
  for (const e of dogadaji) {
    const l = e.tko && likovi[e.tko];
    if (e.znak && e.tip !== 'proboj') poljaP[indeks(S, e.x, e.y)] = e.znak;
    for (const p of e.polja || []) poljaP[indeks(S, p.x, p.y)] = p.znak;
    if (e.snimka && e.tip !== 'proboj') prikaziSnimku(e.snimka);
    if (l && e.ab !== undefined) { l.ab = e.ab; osvjezi(); }
    if (e.tip === 'korak' && e.vidi === false) { okreni(l, e); l.x = e.x; l.y = e.y; continue; }      // u mraku se ništa ne prikazuje
    if (e.tip === 'korak') {
      const x0 = l.x, y0 = l.y, dx = e.x - x0, dy = e.y - y0, neprijatelj = !osoba(S, e.tko);
      okreni(l, e); drziNaZaslonu(e.x, e.y); if (brojKoraka++ % 2 === 0) cuj(!(neprijatelj && leti(S.neprijatelji.find(n => n.id === e.tko))) && POLJA[polje(S, e.x, e.y)].voda ? 'gacanje' : neprijatelj ? S.neprijatelji.find(n => n.id === e.tko).vrsta : 'korak', e);
      await animiraj((neprijatelj ? 75 : TRAJANJE_KORAKA) * Math.hypot(dx, dy), k => { l.x = x0 + dx * k; l.y = y0 + dy * k; l.hod = k; });
      l.x = e.x; l.y = e.y; l.hod = 0;
    } else if (e.tip === 'zalihe') {
      okreni(l, e); osvjezi(); cuj('zalihe', e); natpis(opisZaliha(e.nadjeno)); await animiraj(900, () => {});
    } else if (e.tip === 'oslobodi') {
      okreni(l, e); cuj('oslobodi', e); dodajLik(osoba(S, e.osoba)); nacrtajEkipu(); osvjezi(); natpis(`${podaciO(e.osoba).ime} je na slobodi`); await animiraj(900, () => {});
    } else if (e.tip === 'generator') {
      okreni(l, e); osvjezi(); cuj('generator', e); zatresi(3); natpis(`Generator radi. Izdržite ${S.cilj.drzi} poteza.`); await animiraj(1300, () => {});
    } else if (e.tip === 'eksploziv') {
      okreni(l, e); osvjezi(); cuj('straza', e); natpis(`Eksplodira za ${S.cilj.drzi} poteza`); await animiraj(1100, () => {});
    } else if (e.tip === 'sklopka') {
      okreni(l, e); cuj('sklopka', e); if (!e.udar) { stalnaStruja = false; natpis('Struja je isključena'); } await animiraj(e.udar ? 250 : 900, () => {});
    } else if (e.tip === 'struja') {
      const s = e.voda[e.voda.length >> 1], p = { x: s % S.sirina, y: s / S.sirina | 0 }; zadnjiIzvor = null; drziNaZaslonu(p.x, p.y); cuj('struja', p); zatresi(5);
      if (!calm) { const m = new Float32Array(S.polja.length); for (const i of e.voda) for (const j of [i, i + 1, i - 1, i + S.sirina, i - S.sirina]) m[j] = 1; efekt(700, { mapa: m, boja: 'struja', jacina: 1.5, x: p.x, y: p.y }); }
      efekt(700, { struja: e.voda }); await animiraj(420, () => {});
    } else if (e.tip === 'vrisak') {
      cuj('vrisak', e); efekt(800, { val: e.radijus, x: e.x, y: e.y }); if (e.vidi) { drziNaZaslonu(e.x, e.y); natpis('Vrištač doziva ostale'); } else culoSe.push({ ...e, vrsta: 'vrisak', osmina: smjerOd(e) });
      zatresi(3); await animiraj(e.vidi ? 800 : 500, () => {});
    } else if (e.tip === 'sise') {
      okreni(l, e); cuj('sise', e); pisi(e.tko, 'Drži i siše', '#ff8a66'); await animiraj(260, () => {});
    } else if (e.tip === 'izlaz') {
      gledaj(e.x, e.y); cuj('izlaz'); natpis(e.prasak ? 'Prolaz je otvoren' : 'Izlaz je otvoren'); await animiraj(1300, () => {});
    } else if (e.tip === 'dolazak') {
      dodajLik(S.neprijatelji.find(n => n.id === e.tko));
    } else if (e.tip === 'cisto') {
      natpis('Stanica je čista'); await animiraj(500, () => {});
    } else if (e.tip === 'proboj') {
      okreni(l, e);
      if (e.vidi) { drziNaZaslonu(e.x, e.y); await animiraj(260, k => { l.trzaj = Math.sin(k * Math.PI) * 14; }); l.trzaj = 0; }
      poljaP[indeks(S, e.x, e.y)] = e.znak; prikaziSnimku(e.snimka);
      cuj('lom', e);
      if (e.vidi) { zatresi(4); efekt(550, { prah: 1, x: e.x, y: e.y }); await animiraj(260, () => {}); }
    } else if (e.tip === 'bacanje') {
      okreni(l, e); uskladi(osoba(S, e.tko)); osvjezi(); drziNaZaslonu(e.x, e.y); cuj('bacanje', l);
      await efekt(420, { leti: e.vrsta, od: e.od, x: e.x, y: e.y, d: udaljenost(e.od, e) });
    } else if (e.tip === 'baklja') {
      cuj('baklja', e); await animiraj(200, () => {});
    } else if (e.tip === 'dogorjelo') {
      cuj('gasi', e); await animiraj(150, () => {});
    } else if (e.tip === 'eksplozija') {
      zadnjiIzvor = e; cuj('eksplozija', e); zatresi(12); bljesni(e.x, e.y, 9, 2.6, 420);
      efekt(650, { prasak: e.radijus, x: e.x, y: e.y }); await animiraj(230, () => {});
    } else if (e.tip === 'ostecenje') {
      osteceno[indeks(S, e.x, e.y)] = e.ostalo; pisiNa(e, `−${e.kolicina}`, '#d8d2bd'); cuj('udarac', e); await animiraj(90, () => {});
    } else if (e.tip === 'rusenje') {
      delete osteceno[indeks(S, e.x, e.y)]; cuj('lom', e); zatresi(2.5); efekt(550, { prah: 1, x: e.x, y: e.y }); await animiraj(120, () => {});
    } else if (e.tip === 'buka') {
      efekt(600, { val: e.radijus, x: e.x, y: e.y });
    } else if (e.tip === 'sum') {
      cuj(e.vrsta === 'lom' ? 'lom' : 'puzavac', e, { jacina: .4, kasni: culoSe.length * .22 }); culoSe.push(e);
    } else if (e.tip === 'straza') {
      l.straza = e.straza; if (e.straza) cuj('straza', l); pisi(e.tko, e.straza ? 'Na straži' : 'Straža otkazana', '#cfe0a4');
      await animiraj(200, () => {});
    } else if (e.tip === 'krvari' || e.tip === 'smrt') {
      const o = osoba(S, e.tko), p = podaciBica(o);
      l.krvari = e.krvari; l.mrtav = e.tip === 'smrt'; drziNaZaslonu(o.x, o.y); osvjezi(); cuj(l.mrtav ? 'smrt' : 'srce');
      if (l.mrtav) natpis(`${p.ime}: ${p.rod === 'm' ? 'poginuo' : 'poginula'}`); else pisi(e.tko, `Krvari, još ${e.krvari}`, '#ff8a66');
      await animiraj(l.mrtav ? 1000 : 450, () => {});
    } else if (e.tip === 'zavoj') {
      okreni(l, e); cuj('zavoj', l);
      uskladi(osoba(S, e.meta)); uskladi(osoba(S, e.tko)); osvjezi();
      pisi(e.meta, `+${e.kolicina}`, '#a9c078'); if (e.dize) natpis(`${podaciO(e.meta).ime} je opet na nogama`);
      await animiraj(e.dize ? 600 : 300, () => {});
    } else if (e.tip === 'vrata') {
      okreni(l, e); cuj('vrata', e);
      await animiraj(150, () => {});
    } else if (e.tip === 'hitac') {
      okreni(l, e.do); l.metaka = e.metaka; if (e.straza) { l.straza = false; pisi(e.tko, 'Straža!', '#cfe0a4'); } osvjezi(); drziNaZaslonu(e.x, e.y);
      const puska = podaciBica(bice(S, e.tko)).oruzje; zadnjiIzvor = l;
      if (puska === 'kiselina') {
        cuj('pljuvanje', l); await efekt(330, { leti: puska, od: e.od, x: e.do.x, y: e.do.y, d: 2 }); cuj('gasi', e); efekt(420, { krv: '#c3d94a', n: ++brojKoraka, smjer: l.smjer, x: e.do.x, y: e.do.y });
        if (!e.pogodak) { pisiNa(e, 'Promašaj', '#e4dcc4'); await animiraj(160, () => {}); }
        continue;
      }
      cuj(puska, l); cuj('cahura', l); zatresi(TRESE[puska]); bljesni(l.x, l.y, 7.5, 1.9, 200); efekt(620, { cahura: CAHURA[puska], smjer: l.smjer, x: l.x, y: l.y });
      if (!e.pogodak) { cuj('odbijanac', e); efekt(850, { tekst: 'Promašaj', boja: '#e4dcc4', x: e.x, y: e.y }); }
      animiraj(180, k => { l.trzaj = -3 * (1 - k); });
      await efekt(240, { od: e.od, do: e.do, pogodak: e.pogodak });
      if (!e.pogodak) await animiraj(200, () => {});
    } else if (e.tip === 'udarac') {
      okreni(l, e); drziNaZaslonu(e.x, e.y); zadnjiIzvor = l; cuj('zamah', l);
      await animiraj(170, k => { l.trzaj = Math.sin(k * Math.PI) * 11; });
      l.trzaj = 0; if (e.pogodak) cuj(['malj', 'sake'].includes(podaciBica(osoba(S, e.tko) || S.neprijatelji.find(n => n.id === e.tko)).blisko) ? 'malj' : 'pogodak', e);
      if (!e.pogodak) { pisi(e.meta, 'Promašaj', '#e4dcc4'); await animiraj(160, () => {}); }
    } else if (e.tip === 'steta') {
      const nas = osoba(S, e.tko), bice = nas || S.neprijatelji.find(n => n.id === e.tko);
      l.zdravlje = e.zdravlje; osvjezi(); cuj('pogodak', l);
      efekt(420, { krv: izgled(bice).krv.slice(0, 7), n: ++brojKoraka, smjer: zadnjiIzvor ? Math.atan2(l.y - zadnjiIzvor.y, l.x - zadnjiIzvor.x) : 0, x: l.x, y: l.y });
      if (nas) { zatresi(3); $('rub').classList.remove('bol'); void $('rub').offsetWidth; $('rub').classList.add('bol'); }
      if (l.zdravlje <= 0) { l.pada = 0; if (nas) l.krvari = BALANS.krvarenje; cuj('pad', l); if (!nas) cuj(`smrt ${bice.vrsta}`, l); animiraj(380, k => { l.pada = k; }); }
      pisi(e.tko, `−${e.kolicina}`, osoba(S, e.tko) ? '#ff8a66' : '#ffc47a');
      await animiraj(260, k => { l.bljesak = 1 - k; });
    } else if (e.tip === 'pad') {
      const o = osoba(S, e.tko);
      if (o) { Object.assign(l, { krvari: BALANS.krvarenje, straza: false, ab: 0 }); osvjezi(); natpis(`${podaciBica(o).ime} pada i krvari`); }
      await animiraj(o ? 700 : 200, () => {});
    } else if (e.tip === 'lampa') {
      cuj('lampa', e); efekt(850, { tekst: 'Lampa je ugašena', boja: '#c3d894', x: e.x, y: e.y });
      await animiraj(350, () => {});
    } else if (e.tip === 'svjetiljka') {
      l.svjetiljka = e.pali; cuj('svjetiljka', l); await animiraj(120, () => {});
    } else if (e.tip === 'uocen') {
      const n = S.neprijatelji.find(q => q.id === e.tko);
      drziNaZaslonu(n.x, n.y); cuj(`uocen ${n.vrsta}`, n); natpis(`${podaciBica(n).ime} na vidiku`);
      await animiraj(550, () => {});
    } else if (e.tip === 'punjenje') {
      uskladi(osoba(S, e.tko)); osvjezi(); cuj('punjenje', l); pisi(e.tko, 'Napunjeno', '#c3d894');
      await animiraj(250, () => {});
    } else if (e.tip === 'strana') {
      prikaz = { potez: e.broj || prikaz.potez, strana: e.strana };
      cuj(e.strana === 'igrac' ? 'potez' : 'oni');
      if (e.strana === 'igrac') { S.ljudi.forEach(uskladi); if (!culoSe.length || !S.cilj || !S.cilj.pokrenut) natpis(`Potez ${e.broj}`); }
      osvjezi();
    }
  }
  radi = false;
  S.polja.forEach((z, i) => { poljaP[i] = z; }); osteceno = { ...S.osteceno };
  prikaziSnimku(snimka(S));
  if (!ziv(covjek())) odabran = (S.ljudi.find(ziv) || S.ljudi[0]).id;
  noviDoseg();
  if (S.ishod) javiIshod();
}
function prikaziSnimku(s) { vidno = s; for (let i = 0; i < s.vid.length; i++) if (s.vid[i]) znano[i] = 1; }
const dodajLik = o => { likovi[o.id] = { x: o.x, y: o.y, smjer: o.vrsta ? Math.PI : 0, hod: 0, trzaj: 0, bljesak: 0 }; uskladi(o); };
function uskladi(o) { Object.assign(likovi[o.id], { zdravlje: o.zdravlje, ab: o.ab, metaka: o.metaka, svjetiljka: o.svjetiljka, straza: o.straza, krvari: o.krvari, mrtav: o.mrtav }); }
/* ---------- kampanja ---------- */
const misija = () => MISIJE[K.misija];
function javiIshod() {
  cuj(S.ishod);
  if (S.ishod === 'poraz') {
    const gost = S.ljudi.find(o => o.mrtav && podaciBica(o).gost);
    return prozor(gost ? 'Vid nije preživio' : 'Nitko se nije vratio', `<p>${gost ? 'Bez njega nema tko pokrenuti generator.' : `Stanica ${STANICE[S.stanica].ime} ostaje u mraku.`} Misiju možeš ponoviti s istom ekipom, malo odmornijom nego prije.</p>`,
      [['Ponovi misiju', () => ponovi(true), true], ['Nova igra', potvrdiNovu]]);
  }
  const pali = S.ljudi.filter(o => o.mrtav).map(o => podaciBica(o).ime), zadnja = K.misija === MISIJE.length - 1;
  const gubici = pali.length ? `Poginuli: ${pali.join(', ')}.` : 'Svi su se vratili živi.';
  if (!zadnja) return prozor('Misija je uspjela', `<p>${gubici} Broj poteza: ${S.potez}.</p>` + (Object.keys(S.nadjeno).length ? `<p>Za kamp: ${opisZaliha(S.nadjeno)}.</p>` : ''), [['U kamp', () => { povratak(K, S); kamp(); }, true]]);
  const sviPali = [...K.pali.map(id => podaciO(id).ime), ...pali], zivi = K.ekipa.map(o => podaciO(o.id).ime).filter(i => !pali.includes(i));
  prozor('Na površini', `<p>Na danje svjetlo izašli su: ${zivi.join(', ')} i Vid.${sviPali.length ? '' : ' Nitko nije ostao dolje.'}</p>` + (sviPali.length ? `<p>U tunelima su ostali: ${sviPali.join(', ')}.</p>` : ''),
    [['Nova igra', nova, true], ['Sve igre', '../index.html']]);
}
const NAZIV = { pistolj: 'metaka za pištolj', puska: 'metaka za pušku', sacmarica: 'patrona', zavoja: 'zavoja', granata: 'granata', baklji: 'baklji', lijek: 'lijekova' };
const JEDNINA = { zavoja: 'zavoj', granata: 'granata', baklji: 'baklja', lijek: 'lijek' };
const PAUKAL = { zavoja: 'zavoja', granata: 'granate', baklji: 'baklje', lijek: 'lijeka' };
const kolicina = (k, n) => `${n} ${n === 1 && JEDNINA[k] || n > 1 && n < 5 && PAUKAL[k] || NAZIV[k]}`;
const opisZaliha = z => Object.entries(z).map(([k, n]) => kolicina(k, n)).join(', ') || 'prazna kutija';
function opisCilja() {
  const c = S.cilj; if (!c) return '';
  if (ciljIspunjen(S)) return 'Svi na izlaz';
  return c.tip === 'zalihe' ? `Zalihe ${c.uzeto}/${c.treba}` : c.tip === 'spas' ? 'Oslobodi Vida' : c.tip === 'ubij' ? 'Ubij Maticu' : c.tip === 'rusenje' ? (c.pokrenut ? `Eksplozija za ${c.drzi}` : 'Postavi eksploziv') : c.pokrenut ? `Izdrži još ${c.drzi}` : 'Pokreni generator';
}
const VISINA_CILJA = { zalihe: 26, oslobodi: 64, generator: 54, eksploziv: 44, sklopka: 42 };
const ciljevi = () => S.polja.flatMap((z, i) => POLJA[z].radnja && S.znano[i] && !(z === 'q' && S.cilj.pokrenut) && !(z === 's' && !S.struja.stalna) ? [{ x: i % S.sirina, y: i / S.sirina | 0, visina: VISINA_CILJA[POLJA[z].radnja] }] : []);

function uMisiju() {
  uKampu = false; $('kamp').hidden = true;
  postavi(kreniUMisiju(K)); spremi();
  prozor(`${K.misija + 1}. ${misija().ime}`, `<p>${misija().opis}</p>`, [['Kreni', () => {}, true]]);
}
function ponovi(poraz) { ponoviMisiju(K, poraz === true); if (K.misija) kamp(); else uMisiju(); }
function nova() { K = novaKampanja((Math.random() * 2 ** 32) | 0); uMisiju(); }

const IME_STAVKE = { metaka: 'streljivo', zavoja: 'zavoji', granata: 'granate', baklji: 'baklje' };
function kamp() {
  uKampu = true; spremi(); okolis();
  const k = $('kamp'), m = misija(), z = K.zaliha, gore = k.scrollTop;
  k.hidden = false;
  k.innerHTML = `<main><h1>Kamp</h1>
<div><h2>Sljedeća misija: ${m.ime}, stanica ${STANICE[m.stanica].ime}</h2><p>${m.opis}</p>${K.dosao ? `<p><b>${podaciO(K.dosao).ime}</b> je na našoj strani i ide s nama.</p>` : ''}${K.ekipa.length > BALANS.kamp.ide ? `<p class="soft">U misiju ide najviše ${BALANS.kamp.ide}. Tko ostane u kampu, bolje se oporavi.</p>` : ''}${K.pali.length ? `<p class="soft">Više nisu s nama: ${K.pali.map(id => podaciO(id).ime).join(', ')}.</p>` : ''}</div>
<div><h2>Zajednička zaliha</h2><ul>${Object.keys(NAZIV).map(s => `<li><b>${z[s]}</b> ${kolicina(s, z[s]).replace(/^\d+ /, '')}</li>`).join('')}</ul></div>
<div class="ljudi">${K.ekipa.map(o => {
    const p = podaciO(o.id);
    return `<section style="--c:${p.boja}" class="${o.ide ? '' : 'ostaje '}${o.zdravlje <= p.zdravlje / 2 ? 'ranjen' : ''}"><div class="glava"><canvas></canvas><div><b>${p.ime}</b>${p.uloga}, zdravlje ${o.zdravlje}/${p.zdravlje}<span class="zd"><i style="width:${o.zdravlje / p.zdravlje * 100}%"></i></span></div>
${K.ekipa.length > 1 ? `<button data-ide="${o.id}" aria-pressed="${o.ide}" ${!o.ide && K.ekipa.filter(q => q.ide).length >= BALANS.kamp.ide ? 'disabled' : ''}>${o.ide ? 'Ide' : 'Ostaje'}</button>` : ''}<button data-lijek="${o.id}" ${!z.lijek || o.zdravlje >= p.zdravlje ? 'disabled' : ''}>Lijek +${BALANS.kamp.lijek}</button></div>
<div class="stavke">${OPREMA.map(s => `<div class="stavka"><button data-id="${o.id}" data-sto="${s}" data-n="-1" aria-label="${p.ime}, ${IME_STAVKE[s]}: vrati" ${o[s] ? '' : 'disabled'}>−</button><span><b>${o[s]}</b>${IME_STAVKE[s]}</span><button data-id="${o.id}" data-sto="${s}" data-n="1" aria-label="${p.ime}, ${IME_STAVKE[s]}: uzmi" ${z[vrstaZalihe(o.id, s)] && o[s] < najviseNosi(o.id, s) ? '' : 'disabled'}>+</button></div>`).join('')}</div></section>`;
  }).join('')}</div>
<div class="dalje"><button class="go" data-kreni>Kreni u misiju</button><button data-izbornik>Izbornik</button></div></main>`;
  k.querySelectorAll('canvas').forEach((c, i) => portret(c, K.ekipa[i].id, 48));
  k.scrollTop = gore;
}
$('kamp').onclick = e => {
  const g = e.target.closest('button'); if (!g) return;
  const d = g.dataset;
  if ('kreni' in d) return uMisiju();
  if ('izbornik' in d) return izbornik();
  if (d.ide) promijeniIde(K, d.ide); else if (d.lijek) lijeci(K, d.lijek); else premjesti(K, d.id, d.sto, +d.n * (d.sto === 'metaka' ? 2 : 1));
  kamp();
  const isti = d.ide ? `[data-ide="${d.ide}"]` : d.lijek ? `[data-lijek="${d.lijek}"]` : `[data-id="${d.id}"][data-sto="${d.sto}"][data-n="${d.n}"]`, n = $('kamp').querySelector(isti);
  if (n && !n.disabled) n.focus({ preventScroll: true });
};

let natpisT = 0;
function natpis(t) { const n = $('natpis'); n.textContent = t; n.classList.add('on'); clearTimeout(natpisT); natpisT = setTimeout(() => n.classList.remove('on'), 900); }

/* ---------- kamera ---------- */
let ciljKam = null;
/* dio zaslona koji ne pokriva sučelje */
function slobodno() {
  const e = $('ekipa').getBoundingClientRect(), a = $('akcije').getBoundingClientRect(), r = 24;
  return SW > SH ? { l: e.right + r, t: 60 + r, d: SW - r, b: a.top - r } : { l: r, t: e.bottom + r, d: SW - r, b: a.top - r - 30 };
}
/* Polje u sredini slobodnog dijela zaslona uvijek je na karti, malo odmaknuto od ruba da ne zjapi praznina */
function stegni(k) {
  const q = slobodno(), z = kam.z, ox = ((q.l + q.d) / 2 - SW / 2) / z, oy = ((q.t + q.b) / 2 - SH / 2) / z;
  const m = Math.max(1, Math.min(6, Math.min((q.d - q.l) / 64, (q.b - q.t) / 40) / z * .3));
  const [x, y] = uKartu(k.x + ox, k.y + oy), u = (v, n) => Math.max(m, Math.min(n - 1 - m, v));
  const [X, Y] = iso(u(x, S.sirina), u(y, S.visina));
  k.x = X - ox; k.y = Y - oy;
  return k;
}
function gledaj(x, y, odmah) {
  const q = slobodno(), [a, b] = iso(x, y, 20);
  const cilj = stegni({ x: a - ((q.l + q.d) / 2 - SW / 2) / kam.z, y: b - ((q.t + q.b) / 2 - SH / 2) / kam.z });
  if (odmah || calm) { Object.assign(kam, cilj); ciljKam = null; } else ciljKam = cilj;
  crtajOpet = true;
}
function drziNaZaslonu(x, y) {
  const [a, b] = naZaslon(x, y), q = slobodno();
  if (a < q.l || a > q.d || b < q.t || b > q.b) gledaj(x, y);
}
function zumiraj(f, px, py) {
  const z = Math.max(.4, Math.min(2.2, kam.z * f)), k = 1 / kam.z - 1 / z;
  kam.x += (px - SW / 2) * k; kam.y += (py - SH / 2) * k; kam.z = z;
  ciljKam = null; stegni(kam); crtajOpet = true;
}
function pomakni(dx, dy) { kam.x -= dx / kam.z; kam.y -= dy / kam.z; ciljKam = null; stegni(kam); crtajOpet = true; }

/* ---------- odabir i plan ---------- */
const covjek = () => osoba(S, odabran);
const podaciO = id => OSOBE.find(p => p.id === id);
function noviDoseg() { D = dohvat(S, covjek()); plan = null; osvjezi(); }
function odaberi(id) { if (!ziv(osoba(S, id))) return; odabran = id; mod = 'kreni'; poruka = ''; noviDoseg(); const o = covjek(); drziNaZaslonu(o.x, o.y); }
/* kartice ekipe; crtaju se iznova kad se netko pridruži */
function nacrtajEkipu() {
  $('ekipa').style.setProperty('--n', S.ljudi.length); $('ekipa').classList.toggle('pet', S.ljudi.length > 4);
  $('ekipa').replaceChildren(...S.ljudi.map(({ id }) => {
    const g = document.createElement('button');
    g.onclick = () => {
      if (radi) return;
      const o = osoba(S, id);
      if (mod === 'zavoj' && !o.mrtav) return dodir(o.x, o.y, !misem);
      if (!ziv(o)) return;
      if (id !== odabran) odaberi(id);
      gledaj(o.x, o.y);
    };
    g.innerHTML = '<canvas></canvas><div></div>'; portret(g.firstElementChild, id, 44);
    return g;
  }));
}
function sljedeci() {
  if (radi) return;
  const i = S.ljudi.findIndex(o => o.id === odabran), red = S.ljudi.map((_, k) => k + 1).slice(0, -1).map(k => S.ljudi[(i + k) % S.ljudi.length]).filter(ziv);
  if (red.length) odaberi((red.find(o => o.ab >= BALANS.cijena.korak) || red[0]).id);
}
const jeBacanje = m => m === 'granata' || m === 'baklja';
const jeNapad = m => m === 'brzi' || m === 'ciljani' || m === 'noz';
/* mete za trenutačnu vrstu napada, s vjerojatnostima */
const planNa = (c, vrsta) => ({ ...planNapada(S, covjek(), c, vrsta), visina: c.vrsta ? visinaLika(c) : c.lampa ? 62 : 34 });
const mete = () => jeNapad(mod) && !radi ? uocljivi(S).map(c => planNa(c, mod)) : [];
/* tko se može previti, najteže ranjeni prvi */
const zaZavoj = () => S.ljudi.map(c => planZavoja(S, covjek(), c, D)).filter(p => p.moze).sort((a, b) => b.dize - a.dize || b.lijeci - a.lijeci);
/* polja koja se u ovom načinu mogu odabrati */
function oznake() {
  if (radi || !D) return [];
  if (mod === 'zavoj') return zaZavoj();
  return mod === 'vrata' ? S.polja.flatMap((z, i) => (POLJA[z].vrata || POLJA[z].radnja) && S.znano[i] ? [{ x: i % S.sirina, y: i / S.sirina | 0 }] : []) : [];
}
function postaviMod(m) {
  if (radi || !ziv(covjek())) return;
  const staraMeta = plan && plan.tip === 'napad' ? plan.meta : null;
  mod = m; plan = null; poruka = '';
  if (jeBacanje(m) && !covjek()[ZALIHA[m]]) { mod = 'kreni'; poruka = RAZLOZI[m === 'granata' ? 'nema granata' : 'nema baklji']; }
  if (jeNapad(m)) {
    /* zadrži metu pri promjeni hica; na dodir odmah ponudi najbolju */
    const moguce = mete(), naj = moguce.filter(p => p.moze).sort((a, b) => b.sansa - a.sansa)[0];
    plan = moguce.find(p => p.meta === staraMeta) || (misem ? null : naj) || null;
    if (plan) drziNaZaslonu(plan.x, plan.y);
    if (!naj && !plan) poruka = moguce.length ? RAZLOZI[moguce.sort((a, b) => b.sansa - a.sansa)[0].razlog] : 'Nema neprijatelja na vidiku.';
  }
  if (m === 'zavoj') {
    const moguce = zaZavoj();
    if (!misem && moguce.length) { plan = moguce[0]; drziNaZaslonu(plan.x, plan.y); }
    if (!moguce.length) {
      const ranjeni = S.ljudi.map(c => planZavoja(S, covjek(), c, D)).filter(p => !['nema rana', 'mrtav'].includes(p.razlog));
      poruka = RAZLOZI[ranjeni.length ? ranjeni[0].razlog : 'nema rana'];
    }
  }
  osvjezi();
}
/* prvi pritisak nudi granatu, a tko je nema baklju */
function otvoriBacanje() {
  if (radi || !ziv(covjek())) return;
  const o = covjek();
  if (o.granata || o.baklji) postaviMod(o.granata ? 'granata' : 'baklja'); else { plan = null; mod = 'kreni'; poruka = 'Nema više granata ni baklji.'; osvjezi(); }
}
function straza() {
  if (radi || !ziv(covjek())) return;
  const o = covjek(), p = planStraze(o);
  if (o.straza || p.moze) naredi({ tip: 'straza', tko: odabran });
  else { plan = null; poruka = RAZLOZI[p.razlog] + (p.razlog === 'nema ab' ? ` Straža stoji ${p.cijena}.` : ''); osvjezi(); }
}
function napuni() {
  if (radi || !ziv(covjek())) return;
  const p = planPunjenja(covjek());
  if (p.moze) naredi({ tip: 'puni', tko: odabran });
  else { plan = null; poruka = RAZLOZI[p.razlog] + (p.razlog === 'nema ab' ? ` Punjenje stoji ${p.cijena}.` : ''); osvjezi(); }
}
function odustani() { if (radi) return; if (!plan || jeBacanje(mod)) mod = 'kreni'; plan = null; poruka = ''; osvjezi(); }

/* tko je na polju, ali samo ako ga ekipa vidi */
const vidljivNa = (x, y) => { const t = naKarti(S, x, y) && tkoJeNa(S, x, y); return t && (!t.vrsta || vidiSe(S, t)) ? t : null; };
function planZa(x, y) {
  const o = covjek(), t = vidljivNa(x, y), c = jeNapad(mod) && !t && naKarti(S, x, y) && predmetNa(S, x, y);
  if (jeBacanje(mod)) return naKarti(S, x, y) ? planBacanja(S, o, x, y, mod) : null;
  if (c && ekipaVidi(S, c)) return planNa(c, mod);
  if (t && t.vrsta && mod !== 'vrata' && mod !== 'zavoj') return planNa(t, jeNapad(mod) ? mod : 'brzi');
  if (jeNapad(mod)) return null;
  const pali = S.ljudi.find(q => q.x === x && q.y === y && !ziv(q) && !q.mrtav), ranjen = mod === 'zavoj' ? (t && !t.vrsta ? t : pali) : mod === 'kreni' && o.zavoja && !t ? pali : null;
  if (ranjen) return planZavoja(S, o, ranjen, D);
  if (mod === 'zavoj') return null;
  if (!naKarti(S, x, y) || (o.x === x && o.y === y && mod !== 'vrata')) return null;
  if (mod === 'vrata' ? jeVrata(S, x, y) : polje(S, x, y) === '+' && S.znano[indeks(S, x, y)]) return planVrata(S, o, x, y, D);
  if (radnjaNa(S, x, y) && S.znano[indeks(S, x, y)]) return planRadnje(S, o, x, y, D);
  return mod === 'vrata' ? null : planKretanja(S, o, x, y, D);
}
const RAZLOZI = { 'nema granata': 'Nema više granata.', 'nema baklji': 'Nema više baklji.', 'predaleko za bacanje': 'Predaleko za bacanje.', 'lampa je visoko': 'Lampa je previsoko, gađaj je hicem.', 'nema rana': 'Nema nikoga za previjanje.', 'nema zavoja': 'Nema više zavoja.', 'mrtav': 'Prekasno je za zavoj.', 'nad palim': 'Netko stoji nad ranjenikom, prvo oslobodi to polje.', 'nepoznato': 'Taj dio stanice još nije viđen.', 'nema puta': 'Onamo nema puta.', 'nema ab': 'Nema dovoljno akcijskih bodova.', 'zauzeto': 'Netko stoji na pragu.',
  'daleko za nož': 'Meta je predaleko za udarac izbliza.', 'ne vidi metu': 'Odavde ne vidi metu.', 'izvan dometa': 'Meta je izvan dometa.',
  'prazan spremnik': 'Spremnik je prazan, napuni oružje.', 'pun spremnik': 'Spremnik je već pun.', 'nema pričuve': 'Nema više streljiva.', 'drže ga': 'Pijavica ga drži, prvo je treba ubiti.', 'pod naponom': 'Voda je pod naponom.', 'osigurač': 'Osigurač je izbacio, pričekaj koji potez.', 'već gori': 'Eksploziv je već postavljen.' };
let poruka = '';

function dodir(x, y, dodirom) {
  if (radi || !ziv(covjek())) return;
  poruka = '';
  const tko = vidljivNa(x, y);
  if (tko && !tko.vrsta && mod !== 'vrata' && mod !== 'zavoj' && !jeBacanje(mod)) { if (tko.id !== odabran) odaberi(tko.id); else { plan = null; osvjezi(); } return; }
  const p = planZa(x, y), potvrda = !dodirom || (plan && p && plan.x === x && plan.y === y && plan.tip === p.tip && plan.vrsta === p.vrsta);
  plan = p;
  if (!p) { if (mod === 'vrata') poruka = 'Odaberi nešto označeno.'; else if (mod === 'zavoj') poruka = 'Odaberi ranjenu osobu.'; else if (jeNapad(mod)) poruka = 'Odaberi neprijatelja ili nešto što se može srušiti.'; osvjezi(); return; }
  if (potvrda && p.moze) potvrdi(); else osvjezi();
}
async function naredi(n) {
  const dog = izvedi(S, n);
  if (!dog) return;
  plan = null; D = null; mod = 'kreni'; poruka = ''; culoSe = [];
  spremi();
  await odigraj(dog);
}
function potvrdi() { if (!radi && plan && plan.moze) naredi(plan.tip === 'napad' ? { tip: 'napad', vrsta: plan.vrsta, tko: odabran, ...(plan.predmet ? { x: plan.x, y: plan.y } : { meta: plan.meta }) } : plan.tip === 'bacanje' ? { tip: 'bacanje', tko: odabran, vrsta: plan.vrsta, x: plan.x, y: plan.y } : plan.tip === 'zavoj' ? { tip: 'zavoj', tko: odabran, meta: plan.meta } : { tip: plan.tip, tko: odabran, x: plan.x, y: plan.y }); }
function svjetiljka() { if (!radi && ziv(covjek())) naredi({ tip: 'svjetiljka', tko: odabran }); }
async function kraj() {
  if (radi) return;
  await naredi({ tip: 'kraj' });
  if (poraz(S)) return;
  odaberi(S.ljudi.find(ziv).id);
  if (culoSe.length) { poruka = culoSe.map(e => `${e.vrsta === 'lom' ? 'Nešto ruši zid' : e.vrsta === 'vrisak' ? 'Nešto vrišti' : 'Nešto se miče'} ${STRANE[e.osmina]}.`).slice(0, 2).join(' '); osvjezi(); }
}
/* osmine kruga na karti, kako izgledaju na kosom zaslonu */
const STRANE = ['dolje desno', 'dolje', 'dolje lijevo', 'lijevo', 'gore lijevo', 'gore', 'gore desno', 'desno'];

/* ---------- sučelje ---------- */
const GUMBI_MODA = { aKreni: 'kreni', aBrzi: 'brzi', aCiljani: 'ciljani', aNoz: 'noz', aVrata: 'vrata', aZavoj: 'zavoj', aGranata: 'granata', aBaklja: 'baklja' };
let misem = matchMedia('(hover: hover)').matches;
const izbliza = o => { const t = ORUZJA[podaciBica(o).blisko].ime; return t[0].toUpperCase() + t.slice(1); };
function opisPlana() {
  if (poruka) return [poruka, true];
  if (plan && plan.tip === 'napad') {
    const ime = { brzi: 'Brzi hitac', ciljani: 'Ciljani hitac', noz: izbliza(covjek()) }[plan.vrsta];
    if (!plan.moze) return [RAZLOZI[plan.razlog] + (plan.razlog === 'nema ab' ? ` ${ime} stoji ${plan.cijena}, imaš ${zarez(covjek().ab)}.` : ''), true];
    if (plan.predmet && !plan.lampa) return [`${ime}, ${plan.predmet}: ${plan.sansa} %, šteta ${plan.steta.join('–')}, izdržljivost ${plan.izdrzljivost}, ${plan.cijena} AB.`, false];
    const st = plan.stavke.map(([n, v]) => `${n} ${v > 0 && n !== 'cilj' ? '+' : ''}${String(v).replace('-', '−')}`).join(', ');
    const usput = plan.usput.map(id => podaciO(id).ime).join(', ');
    return [`${ime}${plan.lampa ? ' u lampu' : ''}: ${plan.sansa} %, ${plan.lampa ? '' : `šteta ${plan.steta.join('–')}, `}${plan.cijena} AB.` + (usput ? ` Promašaj može pogoditi: ${usput}.` : st ? ` (${st})` : ''), !!usput];
  }
  if (plan) {
    if (!plan.moze) return [RAZLOZI[plan.razlog] + (plan.cijena < Infinity ? ` Treba ${zarez(plan.cijena)}, imaš ${zarez(covjek().ab)}.` : ''), true];
    if (plan.tip === 'bacanje') {
      const nasi = plan.pogodi.filter(q => osoba(S, q.tko)).map(q => podaciO(q.tko).ime), skrece = plan.pad.x !== plan.x || plan.pad.y !== plan.y ? ' Pada ispred prepreke.' : '';
      if (plan.vrsta === 'baklja') return [`Baklja: ${plan.cijena} AB, gori ${BALANS.baklja.traje} poteza.${skrece}`, false];
      return [`Granata: ${plan.cijena} AB, šteta ${BALANS.granata.steta.join('–')}, na rubu upola.${skrece}` + (nasi.length ? ` Pogađa i: ${nasi.join(', ')}!` : ''), nasi.length > 0];
    }
    if (plan.tip === 'zavoj') return [`Zavoj, ${podaciO(plan.meta).ime}: +${plan.lijeci} zdravlja, ${zarez(plan.cijena)} AB. Ostaje zavoja: ${covjek().zavoja - 1}.`, false];
    if (plan.radnja === 'sklopka' && !plan.gasi) {
      const nasi = plan.pogodi.filter(q => osoba(S, q.tko)).map(q => podaciO(q.tko).ime), n = plan.pogodi.length - nasi.length;
      return [`Struja u vodi: ${zarez(plan.cijena)} AB, šteta ${BALANS.struja.steta.join('–')}. U vodi vidiš neprijatelja: ${n}.` + (nasi.length ? ` Pogađa i: ${nasi.join(', ')}!` : ''), nasi.length > 0];
    }
    const RADNJE = { eksploziv: 'Postavljanje eksploziva', sklopka: 'Isključivanje struje', zalihe: 'Otvaranje kutije', oslobodi: 'Provala ćelije, bučna', generator: 'Pokretanje generatora' };
    const sto = plan.radnja ? RADNJE[plan.radnja] : plan.tip === 'kreni' ? 'Kretanje' : plan.otvara ? 'Otvaranje vrata' : 'Zatvaranje vrata';
    return [`${sto}: ${zarez(plan.cijena)} AB, ostaje ${zarez(covjek().ab - plan.cijena)}.` + (misem ? '' : ' Dodirni opet za potvrdu.'), false];
  }
  if (mod === 'vrata') return ['Odaberi vrata, kutiju ili uređaj.', false];
  if (mod === 'zavoj') return ['Odaberi koga ćeš previti.', false];
  if (jeNapad(mod)) return ['Odaberi neprijatelja ili nešto što se može srušiti.', false];
  if (jeBacanje(mod)) return [`${mod === 'granata' ? 'Granata' : 'Baklja'}: odaberi polje unutar kruga.`, false];
  return ['', false];
}
function osvjezi() {
  crtajOpet = true; okolis();
  const oni = prikaz.strana !== 'igrac';
  $('stanje').classList.toggle('oni', oni);
  $('stanje').innerHTML = `Potez ${prikaz.potez}, ${oni ? 'neprijatelji' : 'tvoj red'}<small>${opisCilja()}</small>`;
  const gumbi = $('ekipa').children;
  S.ljudi.forEach((o, i) => {
    const p = podaciO(o.id), g = gumbi[i], l = likovi[o.id];
    if (!g || !l) return;                                  // tek oslobođen, pridružuje se kad njegov događaj dođe na red
    const pao = l.zdravlje <= 0;
    g.className = [o.id === odabran && 'on', l.ab < BALANS.cijena.korak && 'bez', l.zdravlje <= p.zdravlje / 2 && 'ranjen', pao && 'pao', pao && !l.mrtav && 'krvari'].filter(Boolean).join(' ');
    g.style.setProperty('--c', p.boja);
    g.setAttribute('aria-label', `${p.ime}, ${p.uloga}. Zdravlje ${l.zdravlje} od ${p.zdravlje}. Akcijski bodovi ${zarez(l.ab)}. Metaka ${l.metaka}, u pričuvi ${o.pricuva}. Svjetiljka je ${l.svjetiljka ? 'upaljena' : 'ugašena'}.${l.straza ? ' Na straži.' : ''}${pao ? l.mrtav ? ' Izgubljeno.' : ` Krvari, još ${l.krvari}.` : ''}`);
    g.setAttribute('aria-pressed', o.id === odabran);
    g.lastElementChild.innerHTML = `<b class="${l.svjetiljka && !pao ? 'svijetli' : ''}">${p.ime}${l.straza ? '<svg class="oko" viewBox="0 0 24 18"><path d="M2 9Q12-3 22 9Q12 21 2 9z"/><circle cx="12" cy="9" r="2.5"/></svg>' : ''}</b><span class="ab">${pao ? '' : zarez(l.ab) + ' <i>AB</i>'}</span><small>` + (pao ? l.mrtav ? (p.rod === 'm' ? 'Poginuo' : 'Poginula') : `<span class="krv">Krvari: ${l.krvari}</span>` :
      `<span>${l.zdravlje}/${p.zdravlje}${drzan(S, o) ? ' <b class="krv">drži</b>' : ''}</span><span class="${l.metaka ? '' : 'prazno'}"><svg viewBox="0 0 8 12"><path d="M1 12V5Q1 1 4 0Q7 1 7 5V12Z"/></svg>${l.metaka}+${o.pricuva}</span>`) +
      `</small><span class="zd"><i style="width:${l.zdravlje / p.zdravlje * 100}%"></i></span>`;
  });
  const pregled = !!plan && !misem, baca = jeBacanje(mod) && !radi;            // pri bacanju se bira između granate i baklje
  const hici = pregled && plan.tip === 'napad' && plan.vrsta !== 'noz';
  $('akcije').classList.toggle('pregled', pregled || baca);
  for (const id of ['aKreni', 'aNoz', 'aPuni', 'aStraza', 'aZavoj', 'aBaci', 'aSvjetlo', 'aVrata', 'aSljedeci', 'aKraj']) { $(id).hidden = pregled || baca; $(id).disabled = radi; }
  for (const id of ['aBrzi', 'aCiljani']) { $(id).hidden = baca || (pregled && !hici); $(id).disabled = radi; }
  $('aOdustani').hidden = !pregled && !baca; $('aPotvrdi').hidden = !pregled;
  for (const [id, m] of [['aGranata', 'granata'], ['aBaklja', 'baklja']]) {
    const n = covjek()[ZALIHA[m]];
    $(id).hidden = !baca; $(id).disabled = !n; $(id).children[1].textContent = `${m === 'granata' ? 'Granata' : 'Baklja'} ${n}`;
  }
  $('aPotvrdi').disabled = !plan || !plan.moze;
  const vrsta = plan && plan.tip === 'napad' ? plan.vrsta : mod;
  for (const [id, m] of Object.entries(GUMBI_MODA)) $(id).classList.toggle('on', vrsta === m);
  $('aSvjetlo').classList.toggle('pali', !!likovi[odabran].svjetiljka);
  $('aStraza').classList.toggle('pali', !!likovi[odabran].straza);
  $('aBaci').classList.toggle('prazno', !covjek().granata && !covjek().baklji);
  $('aZavoj').children[1].textContent = `Zavoj ${covjek().zavoja}`;
  $('aNoz').children[1].textContent = izbliza(covjek());
  $('aKraj').classList.toggle('pul', !radi && S.ljudi.every(o => !ziv(o) || o.ab < BALANS.cijena.korak));
  const [t, lose] = opisPlana();
  $('info').textContent = t; $('info').classList.toggle('lose', lose);
}

/* ---------- prozor ---------- */
function prozor(naslov, html, gumbi) {
  $('naslov').textContent = naslov; $('tijelo').innerHTML = html;
  $('gumbi').replaceChildren(...gumbi.map(([t, f, glavni]) => {
    const g = document.createElement(typeof f === 'string' ? 'a' : 'button');
    g.textContent = t; g.className = 'gumb' + (glavni ? ' go' : '');
    if (typeof f === 'string') g.href = f; else g.onclick = () => { $('dlg').close(); f(); };
    return g;
  }));
  if (!$('dlg').open) $('dlg').showModal();
  $('dlg').scrollTop = 0;                                           // fokus na gumbu ne smije sakriti početak teksta
}
const UPUTE = `<p>Vodi četvero preživjelih kroz stanicu. Svatko ima ${BALANS.ab} akcijskih bodova (AB) po potezu: korak stoji ${zarez(BALANS.cijena.korak)}, dijagonala ${zarez(BALANS.cijena.dijagonala)}, vrata ${zarez(BALANS.cijena.vrata)}, brzi hitac ${BALANS.cijena.brzi}, ciljani ${BALANS.cijena.ciljani}, nož ${BALANS.cijena.noz}, punjenje ${BALANS.cijena.puni}, straža ${BALANS.cijena.brzi}, zavoj ${BALANS.cijena.zavoj}, bacanje ${BALANS.cijena.bacanje}.</p>
<p>Zaklon štiti samo sa svoje strane: sanduk, barijera i bačva oduzimaju ${BALANS.gadjanje.zaklon.pola} % vjerojatnosti pogotka, zid i stup ${BALANS.gadjanje.zaklon.puni} %.</p>
<p>Svjetiljka se pali i gasi besplatno. S njom ekipa vidi dalje, ali i njezina nositelja se lakše vidi. Lampu možeš ugasiti hicem.</p>
<p>Tanke stijene, vrata, sanduke, barijere i bačve možeš srušiti hicem, udarcem ili granatom. Ante to radi najbolje. Pravi zidovi i stupovi se ne ruše.</p>
<p>Granata pogađa sve u crvenom području, i tvoje. Baklja osvjetljava mjesto na koje padne i gori ${BALANS.baklja.traje} poteza.</p>
<p>Na straži osoba puca jednom u tuđem potezu, čim joj netko zakorači u domet, ako izgledi nisu preslabi i nema suborca na putu.</p>
<p>Pucnjava privlači sve u iscrtanom krugu. Hod i udarci izbliza su tihi. Upitnik pokazuje otkud se čuje nešto što ne vidiš.</p>
<p>Voda usporava i gacanje se čuje. Dok je pod naponom, u nju se ne može. Kad je struja isključena, sklopka je uključi na trenutak i sprži sve što stoji u toj vodi, i tvoje. Poslije treba pričekati osigurač.</p>
<p>Tko padne, krvari i ima ${BALANS.krvarenje} poteza da mu netko stavi zavoj. Smrt je trajna.</p>
<p class="s"><b>Dodir:</b> dodirni polje ili neprijatelja za pregled, pa opet za potvrdu. Povuci za pomicanje karte, razmakni prste za povećanje.</p>
<p class="s"><b>Miš i tipke:</b> klik za odabir, kretanje i hitac, desni klik odustaje, kotačić povećava. WASD pomiče kartu, 1 do 9 biraju radnju, T svjetiljku, M zvuk, E vrata i kutije, Tab sljedećeg, Enter završava potez.</p>`;
/* klizači za glasnoću; pomak se čuje odmah */
const KLIZACI = () => `<div class="klizaci">${[['pozadina', 'Pozadina'], ['efekti', 'Efekti']].map(([k, ime]) => `<label>${ime}<input type="range" min="0" max="100" step="5" value="${Math.round(zvuk.glasnoca(k) * 100)}" data-zvuk="${k}"><output>${Math.round(zvuk.glasnoca(k) * 100)}</output></label>`).join('')}</div>`;
$('dlg').addEventListener('input', e => {
  const k = e.target.dataset.zvuk; if (!k) return;
  zvuk.glasnoca(k, e.target.value / 100); e.target.nextElementSibling.textContent = e.target.value; if (k === 'efekti') cuj('korak');
});
function prebaciZvuk() { zvuk.prebaci(); prikaziZvuk(); }
function prikaziZvuk() { $('aZvuk').classList.toggle('nijem', !zvuk.ukljucen); $('aZvuk').setAttribute('aria-pressed', zvuk.ukljucen); }
function izbornik() {
  if (radi && !uKampu) return;
  if (!uKampu && S.ishod) return javiIshod();                      // ishod čeka odluku i kad je njegov prozor zatvoren
  prozor('Izbornik', (uKampu ? '' : `<p><b>${misija().ime}:</b> ${misija().opis}</p>`) + KLIZACI() + UPUTE, [['Nastavi', () => {}, true], [zvuk.ukljucen ? 'Isključi zvuk' : 'Uključi zvuk', () => { prebaciZvuk(); izbornik(); }], ...(uKampu ? [] : [['Ponovi misiju', potvrdiPonovi]]), ['Nova igra', potvrdiNovu], ['Sve igre', '../index.html']]);
}
function potvrdiPonovi() { prozor('Ponoviti misiju?', '<p>Misija kreće ispočetka, a ono što je u njoj učinjeno se gubi.</p>', [['Ponovi misiju', ponovi, true], ['Odustani', izbornik]]); }
function potvrdiNovu() { prozor('Nova igra?', '<p>Dosadašnji napredak će se izbrisati.</p>', [['Nova igra', nova, true], ['Odustani', () => { if (!uKampu && S.ishod) javiIshod(); }]]); }

$('dlg').addEventListener('cancel', e => { if (!uKampu && S.ishod) e.preventDefault(); });        // ishod misije traži odluku

/* ---------- početak ---------- */
function postavi(s) {
  S = s; odabran = (S.ljudi.find(ziv) || S.ljudi[0]).id; mod = 'kreni'; poruka = ''; efekti = [];
  prikaz = { potez: S.potez, strana: 'igrac' };
  likovi = {}; [...S.ljudi, ...S.neprijatelji].forEach(dodajLik); nacrtajEkipu();
  poljaP = S.polja.slice(); osteceno = { ...S.osteceno }; slikaS = { ...S, polja: poljaP }; culoSe = [];
  stalnaStruja = !!S.struja && S.struja.stalna; znano = S.znano.slice(); prikaziSnimku(snimka(S));
  nacrtajKartu(S); noviDoseg(); gledaj(covjek().x, covjek().y, true);
}

/* ---------- pokazivač ---------- */
/* Dodir po tijelu lika bira lika, i kad mu glava prelazi preko polja iza njega; prednji ima prednost */
function podPrstom(px, py) {
  const [x, y] = saZaslona(px, py).map(Math.round);
  if (jeBacanje(mod)) return [x, y];
  if (mod === 'zavoj' && S.ljudi.some(o => o.x === x && o.y === y && !o.mrtav)) return [x, y];
  if (mod !== 'vrata' && !vidljivNa(x, y)) for (const o of [...S.ljudi.filter(ziv), ...uocljivi(S)].sort((a, b) => b.x + b.y - a.x - a.y)) {
    const [a, b] = naZaslon(o.x, o.y), s = izgled(o).sirina * kam.z;
    if (Math.abs(px - a) < s && py < b + 4 && py > b - visinaLika(o) * kam.z) return [o.x, o.y];
  }
  if (jeNapad(mod)) {                                      // zid i sanduk su viši od svojeg polja, pa se gađa ono što se vidi pod prstom
    const [a, b] = saZaslona(px, py + 13 * kam.z).map(Math.round), c = naKarti(S, a, b) && predmetNa(S, a, b);
    if (c && !c.lampa && ekipaVidi(S, c)) return [a, b];
  }
  return [x, y];
}
const prsti = new Map();
let povlaci = false;
const razmak = () => { const [a, b] = [...prsti.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
function vrstaUnosa(e) { const m = e.pointerType === 'mouse'; if (m !== misem) { misem = m; plan = null; osvjezi(); } }
cv.addEventListener('pointerdown', e => {
  vrstaUnosa(e);
  if (e.pointerType === 'mouse' && e.button === 2) return odustani();
  if (prsti.size > 1) return;
  try { cv.setPointerCapture(e.pointerId); } catch { /* pokazivač je već otpušten */ }
  prsti.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  if (prsti.size === 1) povlaci = e.button === 1; else povlaci = true;
});
cv.addEventListener('pointermove', e => {
  const p = prsti.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse') { vrstaUnosa(e); lebdi(e); } return; }
  const prije = prsti.size === 2 ? razmak() : null, dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (!povlaci && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < (e.pointerType === 'mouse' ? 5 : 10)) return;
  povlaci = true; p.x = e.clientX; p.y = e.clientY;
  if (prije) { const sad = razmak(); pomakni(sad.x - prije.x, sad.y - prije.y); zumiraj(sad.d / prije.d, sad.x, sad.y); }
  else pomakni(dx, dy);
});
function pusti(e) {
  const p = prsti.get(e.pointerId);
  if (!p) return;
  prsti.delete(e.pointerId);
  if (e.type === 'pointerup' && !povlaci && e.button === 0) dodir(...podPrstom(p.x0, p.y0), e.pointerType !== 'mouse');
}
cv.addEventListener('pointerup', pusti);
cv.addEventListener('pointercancel', pusti);
function lebdi(e) {
  if (radi) return;
  const [x, y] = podPrstom(e.clientX, e.clientY), t = vidljivNa(x, y);
  if (plan && plan.x === x && plan.y === y) return;
  const novi = t && !t.vrsta && mod !== 'vrata' && mod !== 'zavoj' && !jeBacanje(mod) ? null : planZa(x, y), prazan = novi && novi.razlog === 'nema puta';
  if (!novi && !plan && !poruka) return;
  plan = prazan ? null : novi; poruka = ''; osvjezi();
}
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && plan && !radi) { plan = null; osvjezi(); } });
cv.addEventListener('wheel', e => { e.preventDefault(); zumiraj(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0016), e.clientX, e.clientY); }, { passive: false });
addEventListener('contextmenu', e => e.preventDefault());
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(t, e => e.preventDefault(), { passive: false });

/* ---------- tipkovnica ---------- */
const tipke = new Set();
const KAMERA = { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] };
addEventListener('keydown', e => {
  if ($('dlg').open || uKampu || e.ctrlKey || e.metaKey || e.altKey) return;
  if (KAMERA[e.code]) { tipke.add(e.code); ciljKam = null; crtajOpet = true; return; }
  const f = { Tab: sljedeci, Enter: kraj, Escape: odustani, Digit1: () => postaviMod('kreni'), Digit2: () => postaviMod('brzi'), Digit3: () => postaviMod('ciljani'), Digit4: () => postaviMod('noz'), Digit5: napuni, Digit6: straza, Digit7: () => postaviMod('zavoj'), Digit8: () => postaviMod('granata'), Digit9: () => postaviMod('baklja'), KeyT: svjetiljka, KeyM: prebaciZvuk, KeyE: () => postaviMod('vrata') }[e.code === 'NumpadEnter' ? 'Enter' : e.code];
  if (f) { e.preventDefault(); if (!e.repeat) f(); }
});
addEventListener('keyup', e => tipke.delete(e.code));
addEventListener('blur', () => tipke.clear());

/* ---------- petlja ---------- */
let zadnje = 0, zadnjeDisanje = 0;
function slika(t) {
  const dt = Math.min(50, t - zadnje); zadnje = t;      // nakon povratka na karticu igra nastavlja gdje je stala
  if (tipke.size) {
    let x = 0, y = 0;
    for (const k of tipke) { x += KAMERA[k][0]; y += KAMERA[k][1]; }
    const v = BRZINA_KAMERE * dt / 1000 / (Math.hypot(x, y) || 1);
    pomakni(-x * v, -y * v);
  }
  if (ciljKam) {
    const k = 1 - Math.exp(-dt / 90), dx = ciljKam.x - kam.x, dy = ciljKam.y - kam.y;
    kam.x += dx * k; kam.y += dy * k; crtajOpet = true;
    if (Math.hypot(dx, dy) < .6) ciljKam = null;
  }
  for (let i = anim.length - 1; i >= 0; i--) {
    const a = anim[i]; a.t += dt; a.f(Math.min(1, a.t / a.ms)); crtajOpet = true;
    if (a.t >= a.ms) { anim.splice(i, 1); a.gotovo(); }
  }
  if (!calm && !$('dlg').open && t - zadnjeDisanje > 40) crtajOpet = true;            // disanje i vatra, 25 puta u sekundi
  if (crtajOpet && !uKampu) { crtajOpet = false; const odZadnje = t - zadnjeDisanje; zadnjeDisanje = t; crtaj(slikaS, { t: calm ? 0 : t / 1000, dt: calm ? 0 : odZadnje, snimka: vidno, znano, likovi, odabran, D: radi || mod !== 'kreni' || !ziv(covjek()) ? null : D, ab: covjek().ab, plan, oznake: oznake(), mete: mete(), sumovi: radi ? culoSe : S.sumovi, osteceno, ciljevi: ciljevi(), izlaz: STANICE[S.stanica].izlaz && { gdje: STANICE[S.stanica].izlaz, spreman: ciljIspunjen(S), okvir: slobodno() }, domet: jeBacanje(mod) && !radi ? BALANS.bacanje.domet : 0, stalnaStruja, potres, efekti }); }
  requestAnimationFrame(slika);
}
addEventListener('resize', () => { velicina(); ciljKam = null; stegni(kam); crtajOpet = true; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { tipke.clear(); prsti.clear(); spremi(); } });
addEventListener('pagehide', spremi);

document.title = NASLOV;
for (const [id, m] of Object.entries(GUMBI_MODA)) $(id).onclick = () => postaviMod(m);
$('aPuni').onclick = napuni;
$('aStraza').onclick = straza;
$('aBaci').onclick = otvoriBacanje;
$('aSvjetlo').onclick = svjetiljka;
$('aSljedeci').onclick = sljedeci;
$('aKraj').onclick = kraj;
$('aOdustani').onclick = odustani;
$('aPotvrdi').onclick = potvrdi;
$('izbornik').onclick = izbornik;
$('aZvuk').onclick = prebaciZvuk; prikaziZvuk();
addEventListener('click', e => { if (e.target.closest('button')) cuj('klik'); }, true);

velicina();
kam.z = Math.min(SW, SH) < 600 ? .95 : 1.25;
const spremljeno = ucitaj();
if (spremljeno) K = spremljeno.K; else K = novaKampanja((Math.random() * 2 ** 32) | 0);
postavi(spremljeno && spremljeno.S || kreniUMisiju(K));
if (spremljeno && !spremljeno.S) kamp();
prozor(NASLOV, UPUTE, spremljeno ? [['Nastavi', () => { if (!uKampu && S.ishod) javiIshod(); }, true], ['Nova igra', potvrdiNovu], ['Sve igre', '../index.html']] : [['Kreni', uMisiju, true], ['Sve igre', '../index.html']]);
requestAnimationFrame(slika);
