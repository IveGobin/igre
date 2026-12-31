'use strict';
/* Zaslon: stanje S mijenja se samo kroz radi(), a crta() ga prikaže cijelog. */
const $ = id => document.getElementById(id), KLJUC = 'burza', BOJA_JA = '#c98500', BOJA_SPX = '#3987e5';
let S = null, rekordi = [], tab = 'burza', filtar = 'sve', poredak = false, list = null;
const post = { tjedana: 52, lik: 'mario' };
try {
  const p = JSON.parse(localStorage.getItem(KLJUC));
  if (p) { if (p.S && p.S.v === 1) S = p.S; if (Array.isArray(p.rekordi)) rekordi = p.rekordi; Object.assign(post, p.post); }
} catch { /* nema spremljenog ili je pokvareno */ }
const spremi = () => { try { localStorage.setItem(KLJUC, JSON.stringify({ S, rekordi, post })); } catch { /* bez spremišta se igra dalje */ } };
const kratko = n => Math.abs(n) >= 1e6 ? (n < 0 ? '−$' : '$') + (Math.floor(Math.abs(n) / 1e4) / 100).toFixed(2).replace('.', ',') + 'M' : usd(n);
const esc = t => String(t).replace(/[&<>"]/g, z => `&#${z.charCodeAt(0)};`), posto = x => Math.round(x * 100) + ' %', boja = x => x < -.0005 ? 'cr' : 'ze';
const cvrsto = t => t.replace(/(\d) %/g, '$1\u00a0%'); // postotak se ne lomi u novi red
const datum = t => { const d = new Date(PRVI_PETAK + (t - 1) * 6048e5); return `${d.getUTCDate()}. ${d.getUTCMonth() + 1}. ${d.getUTCFullYear()}.`; };
const strike = k => cij(k).replace(/,00$/, ''), zaTjedana = n => n === 1 ? 'idući petak' : `za ${n} tjedna`;
const DIJELOVI = [['burza', 'Burza'], ['portfelj', 'Portfelj'], ['opcije', 'Opcije'], ['vijesti', 'Vijesti'], ['ucinak', 'Učinak']];
const TRAJE = { 52: '1 godina', 104: '2 godine', 156: '3 godine' };

function izvedi(a, zvuk) {
  const X = radi(S, a); if (X === S) return false; S = X;
  if (S.kraj && !S.upisano) {
    S.upisano = Date.now(); rekordi.push({ lik: S.lik, tjedana: S.tjedana, t: S.t, neto: Math.round(neto(S)), prednost: prednost(S), kad: S.upisano, kraj: S.kraj });
    rekordi = LIKOVI.flatMap(l => TRAJANJA.flatMap(d => rekordi.filter(r => r.lik === l.id && r.tjedana === d).sort((x, y) => y.prednost - x.prednost).slice(0, 5))); Zvuk.sviraj('kraj');
  } else if (zvuk) Zvuk.sviraj(zvuk);
  spremi(); return true;
}

/* ---------- glavni zaslon ---------- */
function crta() {
  if (S) {
    const x = racun(S), p = prednost(S), u = Math.max(0, x.neto > 0 ? x.odrz / x.neto : 1), istjece = S.opcije.filter(o => o.ist === S.t + 1).length;
    $('vrh').innerHTML = `<div class="naslov"><h1 class="px">BURZA</h1><p class="dan"><b>Petak ${S.t} / ${S.tjedana}</b>${datum(S.t)}</p><button data-a="meni" aria-label="Izbornik"><img src="${slikaLika(S.lik)}" alt=""></button></div>
<dl class="brojke"><div><dt>Neto</dt><dd>${kratko(x.neto)}</dd></div><div><dt>Prema SPX-u</dt><dd class="${boja(p)}">${postotak(p)}</dd></div><div><dt>${S.gotovina < 0 ? 'Zajam' : 'Gotovina'}</dt><dd class="${S.gotovina < 0 ? 'cr' : ''}">${kratko(Math.abs(S.gotovina))}</dd></div><div><dt>Slobodno</dt><dd>${kratko(Math.max(0, x.slobodno))}</dd></div></dl>
<div class="kap"><span>Marža</span><div class="crta"><i class="${u > 1 ? 'pun' : u > .75 ? 'paz' : ''}" style="width:${Math.min(1, u) * 100}%"></i></div><b class="${x.visak < 0 ? 'cr' : ''}">${x.visak < 0 ? 'nedostaje' : 'višak'} ${kratko(Math.abs(x.visak))}</b></div>`;
    $('sadrzaj').innerHTML = cvrsto((S.zauzet ? `<section class="kar unutra"><h2 class="am">Danas ne trguješ</h2><p>${S.zauzet}</p></section>` : '') + DIO[tab]());
    const zove = x.visak < 0;
    $('dalje').innerHTML = S.t >= S.tjedana ? '<button class="glavni" data-a="zavrsi">Zaključi partiju<small>računa se neto vrijednost</small></button>'
      : `<button class="${zove ? 'opasno' : 'glavni'}" data-a="sljedeci">Idući petak<small>${zove ? 'broker će zatvarati pozicije' : istjece ? `${istjece} ${istjece === 1 ? 'opcija istječe' : istjece < 5 ? 'opcije istječu' : 'opcija istječe'}` : datum(S.t + 1)}</small></button>`;
  } else for (const id of ['vrh', 'sadrzaj', 'dalje']) $(id).innerHTML = '';
  $('traka').innerHTML = DIJELOVI.map(([id, ime]) => `<button data-a="tab" data-id="${id}"${id === tab ? ' aria-current="page"' : ''}>${ikona(id)}${ime}</button>`).join('');
  prozor();
}
const naTab = id => { tab = id; crta(); $('sadrzaj').scrollTop = 0; };
const OZNAKA = { crno: 'Crni labud', sivo: 'Sivi labud' };
const vijesti = l => `<ul class="vij">${l.map(v => `<li class="${v.vrsta}"><span>${OZNAKA[v.vrsta] ? `<em>${OZNAKA[v.vrsta]}</em>` : v.vrsta === 'glasina' ? '<span class="so">Glasina:</span> ' : ''}${esc(v.tekst)}</span></li>`).join('')}</ul>`;
const drzim = id => imam(S, id) > 0 || S.opcije.some(o => o.id === id);
const proslost = (id, n) => trziste(S.sjeme).c[id].slice(Math.max(0, mjesto(S.t) - n + 1), mjesto(S.t) + 1);
const doIzvjesca = id => { for (let k = 1; k <= 13; k++) if (izvjesce(trziste(S.sjeme), id, S.t + k)) return k; return 0; };
const DIO = {
  burza() {
    const ind = [['SPX', 'spx'], ['NDQ', 'ndq'], ['DJI', 'dji'], ['VIX', 'vix'], ['DXY', 'dxy']].map(([ime, k]) => { const c = indeks(S, k), d = c / indeks(S, k, S.t - 1) - 1; return `<div><dt>${ime}</dt><dd>${k === 'vix' || k === 'dxy' ? cij(c) : usd(c).slice(1)}</dd><dd class="${boja(d)}">${postotak(d)}</dd></div>`; }).join('');
    let l = PAPIRI.filter(p => filtar === 'sve' || (filtar === 'moje' ? drzim(p.id) : p.s.includes(filtar))); if (poredak) l = [...l].sort((a, b) => promjena(S, b.id) - promjena(S, a.id));
    return `<dl class="kar ind">${ind}</dl>
<div class="cip"><button data-a="poredak" aria-pressed="${poredak}">Po promjeni</button>${[['sve', 'Sve'], ['moje', 'Moje'], ...Object.entries(SEKTORI)].map(([id, ime]) => `<button data-a="filtar" data-id="${id}" aria-pressed="${filtar === id}">${ime}</button>`).join('')}</div>
<section class="kar" aria-label="Tržište">${l.map(p => {
      const d = promjena(S, p.id), n = imam(S, p.id), o = zbroj(S.opcije.filter(x => x.id === p.id), x => x.n), iz = doIzvjesca(p.id) === 1;
      return `<button class="red" data-a="papir" data-id="${p.id}"><span><b>${p.id}${n ? `<span class="zn">${kol(p.id, n)}</span>` : ''}${o ? `<span class="zn">opc. ${o}</span>` : ''}</b><small>${iz ? 'izvješće idući petak' : p.ime}</small></span>${iskra(proslost(p.id, 14))}<span>${cij(cijena(S, p.id))}<small class="${boja(d)}">${postotak(d)}</small></span></button>`;
    }).join('') || '<p class="unutra so">Još nemaš nijednu poziciju.</p>'}</section>`;
  },
  portfelj() {
    const x = racun(S), l = Object.keys(S.papiri).sort((a, b) => imam(S, b) * komad(S, b) - imam(S, a) * komad(S, a)), k = potres(S, .1);
    return `<section class="kar"><h2>Papiri</h2>${l.map(id => {
      const n = imam(S, id), v = n * komad(S, id), d = v - S.papiri[id].trosak, z = pokriveno(S, id);
      return `<button class="red" style="grid-template-columns:1fr auto" data-a="papir" data-id="${id}"><span><b>${id}<span class="zn">${kol(id, n)}</span></b><small>prosjek ${cij(prosjek(S, id) / papir(id).lot)}${z ? `, ${z} pod callom` : ''}</small></span><span>${kratko(v)}<small class="${boja(d)}">${d < 0 ? '−' : '+'}${kratko(Math.abs(d))} (${postotak(d / S.papiri[id].trosak)})</small></span></button>`;
    }).join('') || '<p class="unutra so">Prazno. Kupi nešto na burzi ili prodaj short put.</p>'}</section>
<section class="kar unutra"><h2>Račun i marža</h2><dl class="tab"><dt>Vrijednost papira</dt><dd>${usd(x.papiri)}</dd><dt>${S.gotovina < 0 ? `Zajam (kamata ${cij(KAMATA_ZAJAM * 100)} % na godinu)` : 'Gotovina'}</dt><dd class="${S.gotovina < 0 ? 'cr' : ''}">${usd(S.gotovina)}</dd><dt>Otkup prodanih opcija</dt><dd>${usd(-x.opcije)}</dd><dt>Neto</dt><dd>${usd(x.neto)}</dd><dt>Marža održavanja</dt><dd>${usd(x.odrz)}</dd><dt>Višak iznad marže</dt><dd class="${boja(x.visak)}">${usd(x.visak)}</dd><dt>Slobodno za nove pozicije</dt><dd>${usd(Math.max(0, x.slobodno))}</dd></dl></section>
<section class="kar unutra"><h2>Što ako tržište padne 10 %?</h2><dl class="tab"><dt>Neto</dt><dd>${usd(k.neto)}</dd><dt>Višak iznad marže</dt><dd class="${boja(k.visak)}">${usd(k.visak)}</dd></dl><p class="${k.visak < 0 ? 'cr' : 'so'}">${k.visak < 0 ? 'Crni labud bi donio margin call.' : 'Račun bi to izdržao bez margin calla.'}</p></section>`;
  },
  opcije() {
    const l = S.opcije.map((o, i) => ({ o, i })).sort((a, b) => a.o.ist - b.o.ist), cc = Object.keys(S.papiri).filter(id => papir(id).opcije && nepokriveno(S, id) >= 100);
    return `<section class="kar"><h2>Prodane opcije</h2>${l.map(({ o, i }) => {
      const v = otkupna(vrijediOpcija(S, o)), d = (o.prem - v) * 100 * o.n, c = cijena(S, o.id), u = o.vrsta === 'put' ? c < o.k : c > o.k;
      return `<div class="stavka"><p><b>${opisOpcije(o)} × ${o.n}</b>istječe ${zaTjedana(o.ist - S.t)}<br>cijena ${cij(c)}, <span class="${u ? 'cr' : 'ze'}">${u ? 'u novcu' : 'izvan novca'}</span></p><p class="d ${boja(d)}">${d < 0 ? '−' : '+'}${kratko(Math.abs(d))}<br><span class="so">premija ${cij(o.prem)}</span></p><div class="par"><button data-a="otkupi" data-id="${i}"${S.zauzet ? ' disabled' : ''}>Otkupi po ${cij(v)}</button><button data-a="rolaj" data-id="${i}"${S.zauzet ? ' disabled' : ''}>Rolaj</button></div></div>`;
    }).join('') || '<p class="unutra so">Nemaš otvorenih opcija. Otvori dionicu na burzi pa prodaj short put, ili covered call na 100 dionica koje već držiš.</p>'}</section>
${cc.length ? `<section class="kar"><h2>Spremno za covered call</h2>${cc.map(id => `<div class="stavka"><p><b>${id}</b>${nepokriveno(S, id)} slobodnih, prosjek ${cij(prosjek(S, id))}</p><button data-a="opcija" data-id="${id}" data-v="call"${S.zauzet ? ' disabled' : ''}>Prodaj call</button></div>`).join('')}</section>` : ''}
<section class="kar unutra"><dl class="tab"><dt>Ukupno naplaćene premije</dt><dd>${usd(S.brojke.premije)}</dd><dt>Dodjela</dt><dd>${S.brojke.dodjela}</dd></dl></section>`;
  },
  vijesti: () => [...new Set(S.vijesti.map(v => v.t))].slice(0, 16).map(t => `<section class="kar"><h2>${t === S.t ? 'Danas' : `${t}. petak`} <span class="so" style="font-weight:500;font-size:14px">${datum(t)}</span></h2>${vijesti(S.vijesti.filter(v => v.t === t))}</section>`).join(''),
  ucinak() {
    const b = S.brojke, x = neto(S), p = prednost(S), spx = S.pov.map((_, i) => uSpx(S, i + 1)), o = Object.entries(S.ostvareno).sort((a, c) => c[1] - a[1]), f = v => kratko(v);
    const red = S.pov.map((_, i) => i).filter(i => i % 4 === 0 || i === S.pov.length - 1).reverse();
    return `<section class="kar unutra"><div><p class="veliki">${usd(x)}</p><p class="so">isti novac u SPX-u: ${usd(uSpx(S))}, razlika <span class="${boja(p)}">${postotak(p)}</span></p></div>${graf('ucinak', [{ ime: 'Ti', boja: BOJA_JA, l: S.pov }, { ime: 'SPX', boja: BOJA_SPX, l: spx }], i => `${i + 1}. petak`, f)}
<details><summary>Tablica</summary><table><tr><th>Petak</th><th>Ti</th><th>SPX</th></tr>${red.map(i => `<tr><td>${i + 1}.</td><td>${usd(S.pov[i])}</td><td>${usd(spx[i])}</td></tr>`).join('')}</table></details></section>
<section class="kar unutra"><h2>Ova partija</h2><dl class="tab"><dt>Naplaćene premije</dt><dd>${usd(b.premije)}</dd><dt>Kamate</dt><dd>${usd(b.kamate)}</dd><dt>Život (troškovi − prihodi)</dt><dd>${usd(b.zivot)}</dd><dt>Propuštenih petaka</dt><dd>${b.propusteno}</dd><dt>Prisilnih zatvaranja</dt><dd>${b.likvidacija}</dd>${o.length ? `<dt>Najviše donio</dt><dd>${o[0][0]} ${usd(o[0][1])}</dd>` : ''}${o.length > 1 ? `<dt>Najmanje donio</dt><dd>${o[o.length - 1][0]} ${usd(o[o.length - 1][1])}</dd>` : ''}${S.stvari.map(s => `<dt>${s.ime}</dt><dd>${s.t}. petak</dd>`).join('')}<dt>Sjeme partije</dt><dd>${esc(S.sjeme)}</dd></dl></section>
<section class="kar unutra"><h2>Najbolje prema SPX-u</h2>${tablicaRekorda()}</section>`;
  },
};
const tablicaRekorda = () => `<table><tr><th>Lik</th>${TRAJANJA.map(d => `<th>${TRAJE[d]}</th>`).join('')}</tr>${LIKOVI.map(l => `<tr><td>${l.ime}</td>${TRAJANJA.map(d => { const r = rekordi.find(x => x.lik === l.id && x.tjedana === d); return `<td class="${r ? boja(r.prednost) : 'so'}">${r ? r.kraj === 'bankrot' ? 'bankrot' : postotak(r.prednost) : '–'}</td>`; }).join('')}</tr>`).join('')}</table>`;

/* ---------- prozori ---------- */
const glava = (naslov, opis = '', zatvori = true, slika = '') => `<div class="glava">${slika}<div><h2>${naslov}</h2>${opis}</div>${zatvori ? '<button class="zatvori" data-a="zatvori" aria-label="Zatvori">×</button>' : ''}</div>`;
const redci = l => l.map(([a, b, k]) => `<dt>${a}</dt><dd class="${k || ''}">${b}</dd>`).join('');
/* izbor količine; opis(n) vraća retke [naziv, vrijednost, boja] */
function iznos(o) { list = { vrsta: 'iznos', ...o }; crta(); }
const unos = l => `<div class="unos"><button data-a="korak" data-n="-1" aria-label="Manje">−</button><input id="koliko" type="number" inputmode="numeric" min="1" max="${l.max}" value="${l.n}" aria-label="Količina"><button data-a="korak" data-n="1" aria-label="Više">+</button></div><dl class="tab" id="racun" aria-live="polite">${redci(l.opis(l.n))}</dl>`;
const nakon = (a, X = radi(S, a)) => { const x = racun(X); return [['Višak iznad marže nakon toga', usd(x.visak), boja(x.visak)], ['Slobodno nakon toga', usd(Math.max(0, x.slobodno))]]; };
function trguj(id, sto) {
  const p = papir(id), c = komad(S, id), kupnja = sto === 'kupi', max = kupnja ? najviseKupi(S, id) : nepokriveno(S, id), bez = Math.min(max, bezPosudbe(S, id)); if (!max) return;
  const f = n => naknada(id, n * c), l = p.lot, sto100 = p.kripto ? [] : [[100, '100']], jed = p.kripto ? `Jedna jedinica je ${String(l).replace('.', ',')} ${id} (${usd(c)})` : `${cij(c)} po dionici`;
  iznos({
    naslov: `${kupnja ? 'Kupi' : 'Prodaj'} ${id}`, podnaslov: jed, max, n: kupnja ? Math.max(1, Math.min(100, bez || 1)) : max, gumb: kupnja ? 'Kupi' : 'Prodaj', zvuk: sto, akcija: n => ({ t: sto, id, n }), natrag: id,
    brzi: kupnja ? [...sto100, [bez, 'Bez posudbe'], [max, 'Najviše']] : [...sto100, [Math.ceil(max / 2), 'Pola'], [max, `Sve (${kol(id, max)})`]],
    opis: n => { const v = n * c, d = v - f(n) - prosjek(S, id) * n, g = S.gotovina - v - f(n); return [...(p.kripto ? [['Količina', `${kol(id, n)} ${id}`]] : []), ...(kupnja ? [['Plaćaš', usd(v + f(n))], g < 0 ? ['Zajam kod brokera', usd(-g), 'cr'] : ['Ostaje gotovine', usd(g)]] : [['Dobivaš', usd(v - f(n))], [d < 0 ? 'Gubitak' : 'Dobit', usd(Math.abs(d)), boja(d)]]), ...nakon({ t: sto, id, n })]; },
  });
}
function otkupi(i) {
  const o = S.opcije[i], v = otkupna(vrijediOpcija(S, o));
  iznos({ naslov: `Otkupi ${opisOpcije(o)}`, podnaslov: `${usd(v * 100)} po ugovoru, prodano za ${usd(o.prem * 100)}`, max: o.n, n: o.n, brzi: [[1, '1'], [o.n, `Sve (${o.n})`]], gumb: 'Otkupi', zvuk: 'kupi', akcija: n => ({ t: 'otkupi', i, n }),
    opis: n => { const d = (o.prem - v) * 100 * n - NAKNADA * n; return [['Plaćaš', usd(v * 100 * n + NAKNADA * n)], [d < 0 ? 'Gubitak' : 'Dobit', usd(Math.abs(d)), boja(d)], ...nakon({ t: 'otkupi', i, n })]; } });
}
/* prodaja opcije ili rolanje postojeće (i je njezin redni broj) */
function opcija(id, vrsta, i = -1) { list = { vrsta: 'opcija', id, v: vrsta, i, tj: i < 0 ? 1 : 2, n: 1, natrag: i < 0 ? id : null }; pripremiOpciju(); crta(); }
function pripremiOpciju(zadrzi) {
  const l = list, o = S.opcije[l.i]; l.popis = o ? ponudaRolanja(S, o, l.tj) : ponuda(S, l.id, l.v, l.tj); if (!l.popis.length && !zadrzi && l.tj < 4) { l.tj = ISTECI[ISTECI.indexOf(l.tj) + 1]; return pripremiOpciju(); }
  if (!l.popis.some(x => x.k === l.k)) l.k = (l.popis[Math.min(1, l.popis.length - 1)] || {}).k;
  l.akcija = n => o ? { t: 'rolaj', i: l.i, k: l.k, tj: l.tj } : { t: 'prodajOpciju', id: l.id, vrsta: l.v, k: l.k, tj: l.tj, n };
  l.max = l.k === undefined ? 0 : o ? (radi(S, l.akcija()) === S ? 0 : o.n) : najvise(S, l.akcija); l.n = o ? o.n : Math.max(1, Math.min(l.n, l.max)); l.gumb = o ? 'Rolaj' : 'Prodaj'; l.zvuk = 'prodaj';
  l.opis = n => {
    const x = l.popis.find(y => y.k === l.k); if (!x || !l.max || !n) return [];
    const iznosP = x.prem * 100 * n, plus = o ? iznosP - otkupna(vrijediOpcija(S, o)) * 100 * n - 2 * NAKNADA * n : iznosP - NAKNADA * n;
    return [[plus < 0 ? 'Plaćaš razliku' : o ? 'Dobivaš razliku' : 'Dobivaš odmah', usd(Math.abs(plus)), boja(plus)], ...(l.v === 'put' ? [['Kod dodjele kupuješ za', usd(l.k * 100 * n)], ['Na nuli si pri cijeni', cij(l.k - x.prem)]] : [['Kod dodjele prodaješ za', usd(l.k * 100 * n)], ['Prosjek kupnje', cij(prosjek(S, l.id))]]), ...nakon(l.akcija(n))];
  };
}
const PROZOR = {
  iznos: l => glava(l.naslov, l.podnaslov) + `<div class="brzi">${l.brzi.map(([n, t]) => `<button data-a="brzo" data-n="${n}"${n > l.max || n < 1 ? ' disabled' : ''}>${t}</button>`).join('')}</div>${unos(l)}<button class="glavni" id="potvrdi" data-a="potvrdi">${l.gumb}</button>`,
  papir(l) {
    const p = papir(l.id), c = cijena(S, l.id), d = promjena(S, l.id), n = imam(S, l.id), z = S.zauzet, i = doIzvjesca(l.id), pov = proslost(l.id, 26), prvi = S.t - pov.length + 1, dob = n ? n * komad(S, l.id) - S.papiri[l.id].trosak : 0;
    return glava(l.id, `${p.ime}, ${p.s.map(s => SEKTORI[s]).join(', ')}`) + `<p class="veliki">${cij(c)} <span class="${boja(d)}" style="font-size:18px">${postotak(d)}</span></p>${graf('papir', [{ ime: l.id, boja: BOJA_JA, l: pov }], j => j === pov.length - 1 ? 'danas' : `prije ${S.t - prvi - j} tj.`, cij)}
<dl class="tab">${n ? `<dt>Imaš</dt><dd>${kol(l.id, n)}, <span class="${boja(dob)}">${dob < 0 ? '−' : '+'}${usd(Math.abs(dob))}</span></dd>` : ''}<dt>Prati tržište (beta)</dt><dd>${cij(p.beta)}</dd><dt>Kolebljivost na godinu (IV)</dt><dd>${posto(iv(S, l.id))}</dd><dt>Marža održavanja</dt><dd>${posto(p.m)}</dd>${i ? `<dt>Kvartalno izvješće</dt><dd class="${i === 1 ? 'am' : ''}">${i === 1 ? 'idući petak' : `za ${i} tj.`}</dd>` : ''}</dl>
<div class="par"><button data-a="kupi" data-id="${l.id}"${z ? ' disabled' : ''}>Kupi</button><button data-a="prodaj" data-id="${l.id}"${z || nepokriveno(S, l.id) < 1 ? ' disabled' : ''}>Prodaj</button>${p.opcije ? `<button data-a="opcija" data-id="${l.id}" data-v="put"${z ? ' disabled' : ''}>Short put</button><button data-a="opcija" data-id="${l.id}" data-v="call"${z || nepokriveno(S, l.id) < 100 ? ' disabled' : ''}>Covered call</button>` : ''}</div>
${z ? '<p class="so">Danas ne trguješ.</p>' : !p.opcije ? '<p class="so">Na ovaj papir nema opcija.</p>' : nepokriveno(S, l.id) < 100 ? '<p class="so">Za covered call treba barem 100 slobodnih dionica.</p>' : ''}`;
  },
  opcija(l) {
    const c = cijena(S, l.id), o = S.opcije[l.i], i = doIzvjesca(l.id);
    return glava(o ? `Rolaj ${opisOpcije(o)} × ${o.n}` : `${l.v === 'put' ? 'Short put' : 'Covered call'}: ${l.id}`, `Cijena ${cij(c)}. ${o ? 'Otkupljuješ staru i prodaješ novu opciju.' : l.v === 'put' ? 'Padne li ispod strikea, kupuješ 100 dionica po ugovoru.' : 'Naraste li iznad strikea, prodaješ 100 dionica po ugovoru.'}`) + `
<div class="brzi" role="group" aria-label="Istek">${ISTECI.map(t => `<button data-a="istek" data-n="${t}" aria-pressed="${l.tj === t}">${t === 1 ? '1 tjedan' : `${t} tjedna`}</button>`).join('')}</div>${i && i <= l.tj ? '<p class="am">Prije isteka izlazi kvartalno izvješće, pa je premija veća, ali i rizik.</p>' : ''}
${l.popis.length ? `<div class="strike"><p><span>Strike</span><span>Udaljenost</span><span>Premija</span><span>Dodjela</span></p>${l.popis.map(x => `<button data-a="strike" data-n="${x.k}" aria-pressed="${x.k === l.k}"><span>${strike(x.k)}</span><span class="so">${postotak(x.k / c - 1)}</span><span>${usd(x.prem * 100)}</span><span class="so">${posto(x.izgled)}</span></button>`).join('')}</div>` : '<p class="so">Za ovaj istek premije su premale. Probaj dulji rok.</p>'}
${!l.popis.length ? '' : !l.max ? `<p class="cr">${o && l.k === o.k && S.t + l.tj === o.ist ? 'To je ista opcija, odaberi drugi strike ili istek.' : 'Nemaš dovoljno slobodne marže za ovo.'}</p>` : o ? `<dl class="tab">${redci(l.opis(l.n))}</dl>` : `<p class="so">Broj ugovora, najviše ${l.max}</p>${unos(l)}`}
<button class="glavni" id="potvrdi" data-a="potvrdi"${l.max ? '' : ' disabled'}>${l.gumb}</button>`;
  },
  obavijest() {
    const p = S.pov, d = p.length > 1 ? p[p.length - 1] - p[p.length - 2] : 0; return glava(`Petak ${S.t} / ${S.tjedana}`, `Tvoj neto ovaj tjedan: <span class="${boja(d)}">${d < 0 ? '−' : '+'}${usd(Math.abs(d))}</span>`, false) + vijesti(S.obavijesti) + '<button class="glavni" data-a="procitano">Dalje</button>';
  },
  kraj() {
    const x = neto(S), p = prednost(S), t = titula(p), b = S.kraj === 'bankrot', r = rekordi.find(y => y.lik === S.lik && y.tjedana === S.tjedana);
    return glava(b ? 'Račun je zatvoren' : 'Kraj partije', b ? `Broker ti je ugasio račun ${S.t}. petak.` : `${lik(S).ime}, ${TRAJE[S.tjedana]}.`, false, `<img src="${slikaLika(S.lik)}" alt="" width="64" height="64" style="image-rendering:pixelated">`) + `${b ? vijesti(S.obavijesti) : ''}<div><p class="veliki ${boja(p)}">${postotak(p)} prema SPX-u</p><p class="so">${usd(x)}, a SPX bi dao ${usd(uSpx(S))}</p></div><div><p class="px am">${t[1]}</p><p class="so">${t[2]}</p></div>
${graf('kraj', [{ ime: 'Ti', boja: BOJA_JA, l: S.pov }, { ime: 'SPX', boja: BOJA_SPX, l: S.pov.map((_, i) => uSpx(S, i + 1)) }], i => `${i + 1}. petak`, kratko)}
<dl class="tab"><dt>Naplaćene premije</dt><dd>${usd(S.brojke.premije)}</dd><dt>Život</dt><dd>${usd(-S.brojke.zivot)}</dd><dt>Prisilnih zatvaranja</dt><dd>${S.brojke.likvidacija}</dd>${S.stvari.map(s => `<dt>${s.ime}</dt><dd>${S.lik === 'luka' ? 'na ruci' : 'u kućištu'}</dd>`).join('')}</dl>${r && r.kad === S.upisano && !b ? `<p class="am">Tvoj najbolji rezultat za ${lik(S).s} i ovo trajanje.</p>` : ''}<button class="glavni" data-a="meni">Igraj ponovno</button><button data-a="ponovi">Ponovi isto tržište</button>`;
  },
  pocetak() {
    const u = S && !S.kraj, l = LIKOVI.find(x => x.id === post.lik);
    return `<div><h1 class="px">BURZA</h1><p class="so">Imaš ${usd(POCETNI_KAPITAL)} i jedan petak u tjednu. Pobijedi SPX.</p></div>${u ? `<button class="glavni" data-a="zatvori">Nastavi: ${lik(S).ime}, petak ${S.t} / ${S.tjedana}</button>` : ''}
<fieldset><legend>Lik</legend><div class="likovi">${LIKOVI.map(x => `<button data-a="lik" data-id="${x.id}" aria-pressed="${x.id === post.lik}"><img src="${slikaLika(x.id)}" alt="">${x.ime}</button>`).join('')}</div></fieldset><div><p style="margin-bottom:5px">${l.opis}</p><ul class="crte">${l.crte.map(c => `<li>${c}</li>`).join('')}</ul></div>
<fieldset><legend>Trajanje</legend><div class="brzi">${TRAJANJA.map(d => `<button data-a="trajanje" data-n="${d}" aria-pressed="${post.tjedana === d}">${TRAJE[d]}</button>`).join('')}</div></fieldset>
<label><span class="ozn">Sjeme tržišta, po želji (isto sjeme daje iste cijene)</span><input class="tekst" id="sjeme" maxlength="20" autocomplete="off" value="${esc(list.sjeme || '')}" placeholder="nasumično"></label>
<button class="${u ? 'opasno' : 'glavni'}" data-a="kreni">${u ? 'Nova partija (prekida ovu)' : 'Nova partija'}</button><div class="par"><button data-a="upute">Upute</button><button data-a="zvuk">Zvuk: ${Zvuk.ukljucen ? 'da' : 'ne'}</button></div>${rekordi.length ? `<section class="kar unutra"><h2>Najbolje prema SPX-u</h2>${tablicaRekorda()}</section>` : ''}<p class="so" style="font-size:13px">Tvrtke su stvarne, a buduće cijene i događaji izmišljeni. Igra nije savjet za ulaganje.</p><a class="gumb" href="../index.html">Sve igre</a>`;
  },
  upute: () => glava('Upute') + `<div class="upute"><p><b>Cilj.</b> Na kraju imati više nego da je sav početni novac bio u SPX-u. Računa se neto vrijednost računa. Tko samo želi pratiti indeks, kupi VUAA.</p><p><b>Petak.</b> Trguješ jednom tjedno. Istog dana istječu i opcije.</p><p><b>Short put.</b> Odmah dobiješ premiju. Ako je cijena na istek ispod strikea, moraš kupiti 100 dionica po ugovoru po strikeu.</p><p><b>Covered call.</b> Na 100 dionica koje držiš dobiješ premiju. Ako je cijena na istek iznad strikea, prodaješ ih po strikeu. Do isteka su zaključane.</p><p><b>Otkup i rolanje.</b> Opciju možeš otkupiti ranije ili je zamijeniti novom s drugim strikeom i istekom.</p><p><b>Marža.</b> Dionice možeš kupovati i na posudbu, ali neto mora ostati iznad marže održavanja. Padne li ispod, imaš taj petak da smanjiš pozicije. Inače ih broker zatvara sam, uz kaznu, a ako taj petak ne trguješ, zatvara ih odmah.</p><p><b>Labudovi.</b> Godišnje dođu 1 do 2 crna i 2 do 3 siva labuda. Pola ih najavi glasina tjedan prije, a neke su glasine lažne.</p><p><b>VIX.</b> Kad raste strah, rastu i premije.</p></div><button class="glavni" data-a="zatvori">U redu</button>`,
};
function prozor() {
  let v = list && list.vrsta;
  if (!S && v !== 'upute') { v = 'pocetak'; list = list && list.vrsta === 'pocetak' ? list : { vrsta: 'pocetak' }; }
  else if (!v && S.kraj) v = 'kraj'; else if (!v && S.obavijesti.length) v = 'obavijest';
  const s = $('sloj'); s.hidden = !v; for (const id of ['vrh', 'sadrzaj', 'dalje', 'traka']) $(id).inert = !!v;
  if (!v) { s.innerHTML = ''; return; }
  const isti = s.firstElementChild && s.firstElementChild.dataset.v === v, pom = isti ? s.firstElementChild.scrollTop : 0;
  s.innerHTML = `<div class="list ${v === 'pocetak' ? 'poc' : ''}" role="dialog" aria-modal="true" data-v="${v}"${isti ? ' style="animation:none"' : ''}>${cvrsto(PROZOR[v](list))}</div>`; s.firstElementChild.scrollTop = pom;
}
function postaviIznos(n, upisi = true) {
  const l = list; l.n = Number.isFinite(n) ? Math.max(0, Math.min(l.max, Math.floor(n))) : 0;
  if (upisi) { l.n = Math.max(1, l.n); $('koliko').value = l.n; } else if (n > l.max) $('koliko').value = l.max;
  $('racun').innerHTML = l.n ? cvrsto(redci(l.opis(l.n))) : ''; $('potvrdi').disabled = !l.n;
}
function kreni(sjeme) { S = novaIgra({ ...post, sjeme }); list = null; filtar = 'sve'; spremi(); naTab('burza'); }
function zatvori() { list = list && list.vrsta === 'upute' ? { vrsta: 'pocetak', sjeme: list.sjeme } : list && list.natrag ? { vrsta: 'papir', id: list.natrag } : null; crta(); }

const RADNJE = {
  tab: d => naTab(d.id), filtar(d) { filtar = d.id; const x = document.querySelector('.cip').scrollLeft; crta(); document.querySelector('.cip').scrollLeft = x; }, poredak() { poredak = !poredak; crta(); },
  papir(d) { list = { vrsta: 'papir', id: d.id }; crta(); }, kupi: d => trguj(d.id, 'kupi'), prodaj: d => trguj(d.id, 'prodaj'), opcija: d => opcija(d.id, d.v), otkupi: d => otkupi(+d.id), rolaj: d => opcija(S.opcije[d.id].id, S.opcije[d.id].vrsta, +d.id),
  istek(d) { list.tj = +d.n; pripremiOpciju(true); crta(); }, strike(d) { list.k = +d.n; pripremiOpciju(true); crta(); }, brzo: d => postaviIznos(+d.n), korak: d => postaviIznos(list.n + +d.n),
  potvrdi() { const l = list; if (!l.n || !l.max) return; if (izvedi(l.akcija(l.n), l.zvuk)) list = null; crta(); },
  sljedeci() { if (!izvedi({ t: 'sljedeci' })) return; const o = S.obavijesti.map(x => x.vrsta); if (!S.kraj) Zvuk.sviraj(o.includes('crno') || o.includes('marza') ? 'crno' : o.includes('lose') ? 'lose' : 'put'); crta(); },
  procitano() { izvedi({ t: 'procitano' }); crta(); }, zavrsi() { izvedi({ t: 'zavrsi' }); crta(); },
  zatvori, meni() { list = { vrsta: 'pocetak' }; crta(); }, ponovi() { post.lik = S.lik; post.tjedana = S.tjedana; kreni(S.sjeme); }, upute() { list = { vrsta: 'upute', sjeme: list.sjeme }; crta(); }, zvuk() { Zvuk.prebaci(); crta(); },
  lik(d) { post.lik = d.id; spremi(); crta(); }, trajanje(d) { post.tjedana = +d.n; spremi(); crta(); }, kreni: () => kreni($('sjeme').value.trim()),
};
document.addEventListener('click', e => {
  if (e.target.id === 'sloj' && list && list.vrsta !== 'pocetak') return zatvori();
  const g = e.target.closest('[data-a]'); if (g && !g.disabled) RADNJE[g.dataset.a](g.dataset);
});
document.addEventListener('input', e => { if (e.target.id === 'koliko') postaviIznos(parseFloat(e.target.value), false); if (e.target.id === 'sjeme') list.sjeme = e.target.value; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && list && S) return zatvori();
  if (e.key === 'Enter' && e.target.id === 'koliko') RADNJE.potvrdi(); if (e.key === 'Enter' && e.target.id === 'sjeme') RADNJE.kreni();
});
if (!S) list = { vrsta: 'pocetak' };
crta();
