'use strict';
/* Zaslon: stanje S mijenja se samo kroz radi(), a crta() ga prikaže cijelog. */
const $ = id => document.getElementById(id), KLJUC = 'dope-wars'; // stari naziv igre, zadržan zbog spremljenih rezultata
let S = null, rekordi = [], tab = 'trziste', mjestaOtvorena = false, list = null;
/* partija spremljena dok se igra zbivala u New Yorku nastavlja se u Zagrebu */
const STARA_MJESTA = { bronx: 'dubrava', brooklyn: 'remiza', manhattan: 'tresnjevka', queens: 'slobostina', staten: 'jarun', park: 'travno' };
const post = { dana: 30, stednja: true };
try {
  const p = JSON.parse(localStorage.getItem(KLJUC));
  if (p) { if (p.S && p.S.v === 1) { S = p.S; if (STARA_MJESTA[S.mjesto]) { S.mjesto = STARA_MJESTA[S.mjesto]; S.vijesti = []; S.obavijesti = []; } } if (Array.isArray(p.rekordi)) rekordi = p.rekordi; Object.assign(post, p.post); }
} catch { /* nema spremljenog ili je pokvareno */ }
const spremi = () => { try { localStorage.setItem(KLJUC, JSON.stringify({ S, rekordi, post })); } catch { /* bez spremišta se igra dalje */ } };
const kratko = n => Math.abs(n) >= 1e6 ? (n < 0 ? '−' : '') + (Math.floor(Math.abs(n) / 1e4) / 100).toFixed(2).replace('.', ',') + '\u00a0M€' : eur(n);
const esc = t => String(t).replace(/[&<>"]/g, z => `&#${z.charCodeAt(0)};`), posto = x => Math.round(x * 100) + ' %';
const cvrsto = t => t.replace(/(\d) %/g, '$1\u00a0%'); // postotak se ne lomi u novi red
const DIJELOVI = [['trziste', 'TRŽIŠTE'], ['put', 'PUT'], ['banka', 'NOVAC'], ['oprema', 'OPREMA'], ['zaliha', 'ZALIHA'], ['ucinak', 'UČINAK']];

function izvedi(a, zvuk) {
  const N = radi(S, a); if (N === S) return false; S = N;
  if (S.kraj && !S.upisano) {
    S.upisano = Date.now();
    rekordi.push({ iznos: neto(S), dana: S.dana, dan: S.dan, kad: S.upisano, kraj: S.kraj, sjeme: S.sjeme });
    rekordi.sort((x, y) => y.iznos - x.iznos); rekordi = rekordi.slice(0, 10); Zvuk.sviraj('kraj');
  } else if (zvuk) Zvuk.sviraj(zvuk);
  spremi(); return true;
}

/* ---------- glavni zaslon ---------- */
function crta() {
  if (S) {
    const z = zauzeto(S), k = kapacitet(S);
    $('vrh').innerHTML = `<div class="naslov"><div><h1 class="px">DILER ĐEKI</h1><p>ZAGREB, ${TJEDAN[S.dan % 7].toUpperCase()}</p></div><p class="dan">DAN<br><b>${S.dan} / ${S.dana}</b></p><button data-a="meni" aria-label="Izbornik">${ikona('meni', 20)}</button></div>
<dl class="brojke"><div><dt>GOTOVINA</dt><dd class="ze">${kratko(S.gotovina)}</dd></div><div><dt>ZAPISI</dt><dd>${kratko(S.banka)}</dd></div><div><dt>DUG</dt><dd class="${S.dug ? 'cr' : ''}">${kratko(S.dug)}</dd></div><div><dt>ZDRAVLJE</dt><dd class="${S.zdravlje < 40 ? 'cr' : ''}">${S.zdravlje} %</dd></div></dl>
<div class="kap"><span>DŽEPOVI</span><div class="crta"><i class="${z === k ? 'pun' : ''}" style="width:${z / k * 100}%"></i></div><b>${z}/${k}</b></div>`;
    $('sadrzaj').innerHTML = cvrsto(DIO[tab]());
  } else { $('vrh').innerHTML = $('sadrzaj').innerHTML = ''; }
  $('traka').innerHTML = DIJELOVI.map(([id, ime]) => `<button data-a="tab" data-id="${id}"${id === tab ? ' aria-current="page"' : ''}>${ikona(id, 22)}${ime}</button>`).join('');
  prozor();
}
const naTab = id => { tab = id; mjestaOtvorena = false; crta(); $('sadrzaj').scrollTop = 0; };
function promjena(p) {
  const c = S.cijene[p.id], prije = S.prije[p.id]; if (!prije) return '';
  const d = Math.round((c.cijena / prije - 1) * 100); return d ? `<small class="${d > 0 ? 'zu' : 'ze'}">${d > 0 ? '+' : '−'}${Math.abs(d)} %</small>` : '';
}
const vijesti = l => l.length ? `<ul class="vij">${l.map(v => `<li class="${v.vrsta}"><span>${esc(v.tekst)}</span></li>`).join('')}</ul>` : '';
const zavrsiGumb = () => S.dan >= S.dana ? `<div class="kar unutra"><p>Zadnji je dan. Prodaj robu i vrati dug, pa zaključi partiju. Neprodana roba se ne računa.</p><button class="glavni" data-a="zavrsi">Zaključi partiju</button></div>` : '';
const posebno = (dan, kad) => vijesti(posebniDani(S.sjeme, dan).map(id => DANI[id]).filter(d => dan === S.dan || d.najava).map(d => ({ vrsta: 'novac', tekst: `${kad}: ${d.ime}. ${dan === S.dan ? d.opis : d.opis.replace(' danas', '')}` }))).replace(/^(.+)$/s, '<section class="kar">$1</section>');
const DIO = {
  trziste() {
    const m = mjestoPo(S.mjesto), zadnji = S.dan >= S.dana;
    return `${zavrsiGumb()}<section class="kar"><button class="mjesto" data-a="mjesta" aria-expanded="${mjestaOtvorena}"><img src="${slikaMjesta(m.id)}" alt=""><span><b>${m.ime}</b>${m.opis}</span><i class="strel"></i></button>
${mjestaOtvorena ? `<div class="brzo">${MJESTA.filter(x => x !== m).map(x => `<button data-a="kamo" data-id="${x.id}"${zadnji ? ' disabled' : ''}>${x.ime}</button>`).join('')}</div>` : ''}</section>
${posebno(S.dan, 'Danas')}${S.mjesto === 'tresnjevka' ? `<button data-a="cjenkaj"${S.cjenkano ? ' disabled' : ''}>${S.cjenkano ? 'Danas si se već cjenkao' : `Cjenkaj se na placu (uspijeva ${posto(CJENKANJE.sansa)})`}</button>` : ''}
<section class="kar" aria-label="Tržište">${ROBA.map(p => {
      const c = S.cijene[p.id], n = kolicina(S, p.id);
      return `<div class="red ${c.dogadjaj || ''}">${ikona(p.id)}<div class="${c.ima ? '' : 'nema'}"><h3>${p.ime}${n ? `<span class="zn" title="Imaš">${n}</span>` : ''}</h3><p>${c.ima ? eur(c.cijena) + promjena(p) : 'danas nema'}</p></div><button class="k" data-a="kupi" data-id="${p.id}" aria-label="Kupi: ${p.ime}"${najviseKupi(S, p.id) ? '' : ' disabled'}>KUPI</button><button class="p" data-a="prodaj" data-id="${p.id}" aria-label="Prodaj: ${p.ime}"${najviseProdaj(S, p.id) ? '' : ' disabled'}>PRODAJ</button></div>`;
    }).join('')}</section>
<section class="kar" aria-label="Vijesti">${vijesti(S.vijesti.filter(v => v.dan === S.dan))}</section>`;
  },
  put() {
    if (S.dan >= S.dana) return zavrsiGumb();
    return `<p class="so">Svaki put traje jedan dan. Dug raste 10 %${S.stednja ? ', trezorski zapisi 2 %' : ''}, a cijene se mijenjaju.${S.mjesto === 'remiza' ? ` Odavde uz ${posto(NOCNI_TRAMVAJ)} sreće hvataš noćni tramvaj i dan ne prolazi.` : ''}</p>` + posebno(S.dan + 1, 'Sutra') + MJESTA.filter(m => m.id !== S.mjesto).map(m => {
      return `<button class="odr" data-a="kamo" data-id="${m.id}"><img src="${slikaMjesta(m.id)}" alt=""><span><b>${m.ime}</b>${opisMjesta(m)}</span>${glasineO(m)}</button>`;
    }).join('');
  },
  banka() {
    const p = smijePosuditi(S);
    return `<section class="kar unutra"><h2>TREZORSKI ZAPISI</h2><p class="veliki">${eur(S.banka)}</p><p class="so">Država ti čuva novac i ništa ne pita. Pljačkaši i policija ne mogu do njega. ${S.stednja ? 'Prinos je 2 % na dan.' : 'Zapisi su bez prinosa.'}</p><div class="par"><button class="k" data-a="novac" data-id="ulozi"${S.gotovina ? '' : ' disabled'}>Upiši</button><button data-a="novac" data-id="podigni"${S.banka ? '' : ' disabled'}>Unovči</button></div></section>
<section class="kar unutra"><h2>ZELENAŠ ŠTEF</h2><p class="veliki ${S.dug ? 'cr' : ''}">${eur(S.dug)}</p><p class="so">${S.dug ? `Dug raste 10 % na dan. Sutra će biti ${eur(kamata(S.dug, KAMATA_DUG))}. Iznad ${eur(DUG_UTJERIVACI)} šalje utjerivače.` : 'Ništa ne duguješ.'}</p><div class="par"><button class="k" data-a="novac" data-id="vrati"${S.dug && S.gotovina ? '' : ' disabled'}>Vrati dug</button><button data-a="novac" data-id="posudi"${p ? '' : ' disabled'}>Posudi</button></div>${p ? '' : `<p class="so">Novi zajam moguć je kad dug padne ispod ${eur(NAJVECI_DUG)}.</p>`}</section>
<section class="kar"><h2>PLJAČKA</h2>${trazen(S) ? `<p class="cr" style="padding:10px 12px">Policija te traži do ${S.trazen}. dana.</p>` : ''}${BANKE.map(b => { const z = zapreka(S, b); return `<div class="stavka">${ikona('banka', 36)}<p><b>${b.ime}</b>${z || `Plijen ${plijen(S, b).map(kratko).join(' do ')}`}</p><button class="p" data-a="pljacka" data-id="${b.id}"${z ? ' disabled' : ''}>OPLJAČKAJ</button></div>`; }).join('')}</section>`;
  },
  oprema() {
    const st = (ik, ime, opis, ima, cijena, a, id = '') => `<div class="stavka">${ikona(ik, 36)}<p><b>${ime}</b>${opis}</p>${ima ? `<span class="ima">${ima}</span>` : `<button class="k" data-a="${a}" data-id="${id}"${S.gotovina >= cijena ? '' : ' disabled'}>${eur(cijena)}</button>`}</div>`;
    const cl = cijenaLijeka(S);
    return `<p class="so">Hrelić, nedjeljom i svaki drugi dan. Bez računa i bez povrata.</p><section class="kar"><h2>ODJEĆA</h2>${KAPUTI.map((k, i) => i < S.kaput || i > S.kaput + 1 ? '' : st(k.ik, k.ime, `${k.mjesta} mjesta`, i === S.kaput ? 'Nosiš' : '', k.cijena, 'kaput')).join('')}</section>
<section class="kar"><h2>ORUŽJE</h2>${ORUZJA.map(o => st(o.id, o.ime, `Pogodak u borbi ${posto(.4 + .06 * o.snaga)}`, o.id === S.oruzje ? 'Imaš' : o.snaga < snaga(S) ? 'Slabije' : '', o.cijena, 'oruzje', o.id)).join('')}</section>
<section class="kar"><h2>ZAŠTITA</h2>${ZASTITE.map(o => st(o.id, o.ime, `Zaustavlja ${posto(o.stiti)} štete`, o.id === S.zastita ? 'Nosiš' : o.stiti < stiti(S) ? 'Slabije' : '', o.cijena, 'zastita', o.id)).join('')}</section>
<section class="kar"><h2>DOKTOR</h2><div class="stavka">${ikona('doktor', 36)}<p><b>Zdravlje ${S.zdravlje} %</b>${eur(cl)} po postotku, svaki dan skuplje</p>${S.zdravlje === 100 ? '<span class="ima">Zdravo</span>' : `<button class="k" data-a="lijeci"${S.gotovina >= cl ? '' : ' disabled'}>Liječi</button>`}</div></section>`;
  },
  zaliha() {
    const l = ROBA.filter(p => kolicina(S, p.id));
    if (!l.length) return `<section class="kar unutra"><h2>DŽEPOVI SU PRAZNI</h2><p class="so">Kupi robu na tržištu dok je jeftina i prodaj je u drugom kvartu.</p><button class="k" data-a="tab" data-id="trziste">Na tržište</button></section>`;
    return `<section class="kar"><h2>U DŽEPOVIMA</h2>${l.map(p => {
      const c = S.cijene[p.id], n = kolicina(S, p.id), a = prosjek(S, p.id), d = (c.cijena - a) * n;
      return `<div class="stavka">${ikona(p.id, 36)}<p><b>${p.ime} × ${n}</b>plaćeno ${eur(a)} po komadu<br>${c.ima ? `danas ${eur(c.cijena)}, <span class="${d < 0 ? 'cr' : 'ze'}">${d < 0 ? 'gubitak' : 'dobit'} ${kratko(Math.abs(d))}</span>` : 'danas je ovdje nitko ne traži'}</p><button class="p" data-a="prodaj" data-id="${p.id}"${c.ima ? '' : ' disabled'}>PRODAJ</button></div>`;
    }).join('')}</section><button data-a="baci">Baci dio robe</button>`;
  },
  ucinak() {
    const b = S.brojke, n = neto(S);
    return `<section class="kar unutra"><h2>OVA PARTIJA</h2><div><p class="veliki ${n < 0 ? 'cr' : ''}">${eur(n)}</p><p class="so">gotovina + trezorski zapisi − dug</p></div><p><b>${titula(n)[1]}</b></p>
<dl class="tab"><dt>Zarada od trgovine</dt><dd>${eur(b.zarada)}</dd><dt>Najbolja prodaja</dt><dd>${eur(b.najbolja)}</dd><dt>Kupnji / prodaja</dt><dd>${b.kupnji} / ${b.prodaja}</dd><dt>Susreta s policijom</dt><dd>${b.susreta}</dd><dt>Uspjelih bijegova</dt><dd>${b.bijega}</dd><dt>Pljački banaka / oteto</dt><dd>${b.pljacki || 0} / ${eur(b.oteto || 0)}</dd><dt>Izgubljeno na mito, kazne i pljačke</dt><dd>${eur(b.izgubljeno)}</dd><dt>Sjeme partije</dt><dd>${esc(S.sjeme)}</dd></dl></section>
<section class="kar unutra"><h2>NAJBOLJI REZULTATI</h2>${listaRekorda()}</section><section class="kar"><h2>DNEVNIK</h2><ul class="vij">${S.vijesti.filter(v => v.vrsta !== 'sitno' && !v.tekst.startsWith('Glasina')).slice(0, 15).map(v => `<li class="${v.vrsta}"><span><span class="so">Dan ${v.dan}.</span> ${esc(v.tekst)}</span></li>`).join('') || '<li><span>Još se ništa nije dogodilo.</span></li>'}</ul></section>`;
  },
};
const listaRekorda = () => rekordi.length ? `<ol class="rek">${rekordi.map((r, i) => `<li><span class="so">${i + 1}.</span><b class="${S && r.kad === S.upisano ? 'zu' : ''}">${eur(r.iznos)}</b><span class="so">${r.kraj === 'smrt' ? `do ${r.dan}. dana` : `${r.dana} dana`}</span></li>`).join('')}</ol>` : '<p class="so">Još nema završenih partija.</p>';
const popisImena = l => l.map(id => robaPo(id).ime).join(', ').toLowerCase();
const opisMjesta = m => `Često jeftinije: ${popisImena(m.niza)}<br>Često skuplje: ${popisImena(m.visa)}<br>Policija: ${m.rizik >= .15 ? 'često' : m.rizik >= .1 ? 'ponekad' : 'rijetko'}${m.posebno ? `<br>Posebno: ${m.posebno}` : ''}`;
const glasineO = m => glasine(S.sjeme, S.dan).filter(g => g.mjesto === m.id).map(g => `<em class="${g.vrsta}">Glasina za sutra: ${g.roba ? robaPo(g.roba)[g.vrsta === 'jeftino' ? 'jeftin' : 'skup'] : 'pojačana patrola'}</em>`).join('');

/* ---------- prozori ---------- */
let otvoren = 0; // kad je prozor otvoren: drugi klik dvoklika ne smije izabrati odgovor policiji
const glava = (naslov, opis = '', ik = '', zatvori = true) => `<div class="glava">${ik}<div><h2>${naslov}</h2>${opis}</div>${zatvori ? '<button class="zatvori" data-a="zatvori" aria-label="Zatvori">×</button>' : ''}</div>`;
/* izbor iznosa: roba, novac i liječenje; opis(n) vraća retke [naziv, vrijednost, boja] */
function iznos(o) { list = { vrsta: 'iznos', ...o }; crta(); }
function trguj(id, sto) {
  const p = robaPo(id), c = S.cijene[id].cijena, kupnja = sto === 'kupi', max = kupnja ? najviseKupi(S, id) : sto === 'prodaj' ? najviseProdaj(S, id) : kolicina(S, id), pr = prosjek(S, id);
  if (!max) return;
  iznos({
    naslov: `${{ kupi: 'KUPI', prodaj: 'PRODAJ', baci: 'BACI' }[sto]}: ${p.ime.toUpperCase()}`, ik: id, max, n: kupnja ? 1 : max, brzi: [[1, '1'], [5, '5'], [max, `SVE (${max})`]], gumb: { kupi: 'Kupi', prodaj: 'Prodaj', baci: 'Baci' }[sto],
    podnaslov: `${eur(c)} po komadu, inače ${eur(p.min)} do ${eur(p.max)}`, akcija: n => ({ t: sto, id, n }), zvuk: sto === 'baci' ? 'lose' : sto,
    opis: n => kupnja ? [['Ukupna cijena', eur(n * c)], ['Ostaje gotovine', eur(S.gotovina - n * c)], ['Ostaje mjesta u džepovima', slobodno(S) - n]]
      : sto === 'baci' ? [['Slobodno u džepovima', slobodno(S) + n]]
        : [['Dobivaš', eur(n * c)], [c >= pr ? 'Dobit' : 'Gubitak', eur(Math.abs((c - pr) * n)), c >= pr ? 'ze' : 'cr'], ['Slobodno u džepovima', slobodno(S) + n]],
  });
}
function novac(sto) {
  const max = { ulozi: S.gotovina, podigni: S.banka, vrati: Math.min(S.gotovina, S.dug), posudi: smijePosuditi(S) }[sto]; if (!max) return;
  const g = sto === 'ulozi' || sto === 'vrati' ? -1 : 1;
  iznos({
    naslov: { ulozi: 'UPIŠI TREZORSKE ZAPISE', podigni: 'UNOVČI ZAPISE', vrati: 'VRATI DUG', posudi: 'POSUDI OD ŠTEFA' }[sto], max, n: sto === 'posudi' ? Math.min(1000, max) : max, korak: 100, gumb: { ulozi: 'Upiši', podigni: 'Unovči', vrati: 'Vrati', posudi: 'Posudi' }[sto],
    brzi: [[Math.ceil(max / 4), '25 %'], [Math.ceil(max / 2), '50 %'], [max, 'SVE']], podnaslov: `Najviše ${eur(max)}`, akcija: n => ({ t: sto, n }), zvuk: 'oprema',
    opis: n => [['Gotovina nakon toga', eur(S.gotovina + g * n)], sto === 'ulozi' || sto === 'podigni' ? ['U zapisima nakon toga', eur(S.banka - g * n)] : ['Dug nakon toga', eur(S.dug + g * n)]],
  });
}
function lijeci() {
  const c = cijenaLijeka(S), max = Math.min(100 - S.zdravlje, Math.floor(S.gotovina / c)); if (!max) return;
  iznos({ naslov: 'DOKTOR', ik: 'doktor', max, n: max, brzi: [[5, '5 %'], [20, '20 %'], [max, 'SVE']], podnaslov: `${eur(c)} po postotku`, gumb: 'Liječi', akcija: n => ({ t: 'lijeci', n }), zvuk: 'dobro', opis: n => [['Cijena', eur(n * c)], ['Zdravlje nakon toga', `${S.zdravlje + n} %`]] });
}
const redci = (l, n) => l.opis(n).map(([a, b, k]) => `<dt>${a}</dt><dd class="${k || ''}">${b}</dd>`).join('');
const PROZOR = {
  iznos: l => glava(l.naslov, l.podnaslov, l.ik ? ikona(l.ik, 40) : '') + `<div class="brzi">${l.brzi.map(([n, t]) => `<button data-a="brzo" data-n="${n}"${n > l.max ? ' disabled' : ''}>${t}</button>`).join('')}</div>
<div class="unos"><button data-a="korak" data-n="-1" aria-label="Manje">−</button><input id="koliko" type="number" inputmode="numeric" min="1" max="${l.max}" value="${l.n}" aria-label="Količina"><button data-a="korak" data-n="1" aria-label="Više">+</button></div><dl class="tab" id="racun" aria-live="polite">${redci(l, l.n)}</dl><button class="glavni" id="potvrdi" data-a="potvrdi">${l.gumb}</button>`,
  put: l => { const m = mjestoPo(l.id); return glava(m.ime.toUpperCase(), m.opis) + `<p class="so">${opisMjesta(m)}</p>${glasineO(m) ? `<p class="zu">${glasineO(m)}</p>` : ''}<dl class="tab"><dt>Dan</dt><dd>${S.dan} → ${S.dan + 1}</dd>${S.dug ? `<dt>Dug</dt><dd class="cr">${eur(S.dug)} → ${eur(kamata(S.dug, KAMATA_DUG))}</dd>` : ''}<dt>Roba uz tebe</dt><dd>${zauzeto(S)} kom.</dd></dl><button class="glavni" data-a="putuj" data-id="${m.id}">Putuj ${m.kamo}</button>`; },
  baci: () => glava('BACI ROBU', 'Oslobodi mjesto ili putuj čistih džepova.') + `<div class="kol">${ROBA.filter(p => kolicina(S, p.id)).map(p => `<button class="prek" data-a="baciOvo" data-id="${p.id}"><span>${p.ime}</span><span class="so">${kolicina(S, p.id)} kom.</span></button>`).join('')}</div>`,
  susret() {
    const s = S.susret, m = cijenaMita(S);
    return glava('INSPEKTOR TVRDI', `${mjestoPo(S.mjesto).ime}, policajaca: ${s.n}.<br>Zdravlje ${S.zdravlje} %, roba ${zauzeto(S)} kom.`, ikona('tvrdi', 64), false) + `<ul class="zap" aria-live="polite">${(s.zapis.length ? s.zapis.slice(0, 2) : ['„Stoj! Što imaš u tim džepovima?”']).map(t => `<li>${t}</li>`).join('')}</ul>
<div class="sus"><button data-a="susret" data-id="bijeg">Bježi<small>uspijeva ${posto(izgledBijega(S))}</small></button><button data-a="susret" data-id="borba"${S.oruzje ? '' : ' disabled'}>Bori se<small>${S.oruzje ? `pogodak ${posto(izgledPogotka(S))}, treba ih ${s.n}` : 'nemaš oružje'}</small></button><button data-a="susret" data-id="mito"${m > S.gotovina ? ' disabled' : ''}>Podmiti<small>${m > S.gotovina ? 'nemaš ' : ''}${eur(m)}</small></button><button data-a="susret" data-id="predaja">Predaj se<small>${zauzeto(S) ? 'gubiš robu i 10 % gotovine' : 'nemaš robe, puštaju te'}</small></button></div>`;
  },
  kontrola: () => glava('KONTROLA KARATA', 'Dobar dan, kartu na uvid! Đeki, naravno, nema kartu.', ikona('kontrola', 64), false) + `<div class="sus"><button data-a="kontrola" data-id="plati">Plati kaznu<small>${eur(Math.min(S.gotovina, S.kontrola.kazna))}</small></button><button data-a="kontrola" data-id="bijeg">Bježi<small>uspijeva ${posto(izgledKontrole(S))}, inače dvostruka kazna</small></button></div>`,
  pljacka(l) {
    const b = nadji(BANKE, l.id), r = a => steta(S, a).join(' do ') + ' %', smrt = steta(S, b.padne)[1] >= S.zdravlje || steta(S, b.prodje)[1] >= S.zdravlje;
    return glava(`PLJAČKA: ${b.ime.toUpperCase()}`, 'Pare odmah, a zdravlje kako ispadne.', ikona('banka', 40)) + `<dl class="tab"><dt>Uspijeva</dt><dd>${posto(izgledPljacke(S, b))}</dd><dt>Plijen</dt><dd class="ze">${plijen(S, b).map(eur).join(' do ')}</dd><dt>Šteta ako uspije</dt><dd>${r(b.prodje)}</dd><dt>Šteta ako propadne</dt><dd class="cr">${r(b.padne)}</dd><dt>Tvoje zdravlje</dt><dd>${S.zdravlje} %</dd></dl><p class="so">Kako god završi, policija te traži ${POTJERA_DANA} dana, a banka je ${BANKA_ODMOR} dana pod pojačanim osiguranjem. Bolje oružje diže izglede, a zaštita smanjuje štetu.</p>${smrt ? '<p class="cr">Oprez: s ovoliko zdravlja možeš i poginuti.</p>' : ''}<button class="opasno" data-a="opljackaj" data-id="${b.id}">Kreni u pljačku</button><button data-a="zatvori">Odustani</button>`;
  },
  obavijest: () => glava(`DAN ${S.dan}`, mjestoPo(S.mjesto).ime, '', false) + vijesti(S.obavijesti).replace('class="vij"', 'class="vij" style="padding:0;font-size:14px"') + `<button class="glavni" data-a="procitano">Dalje</button>`,
  kraj() {
    const n = neto(S), t = titula(n), i = rekordi.findIndex(r => r.kad === S.upisano), v = vrijednostRobe(S);
    return glava(S.kraj === 'smrt' ? 'OVDJE PRIČA STAJE' : 'KRAJ PARTIJE', S.kraj === 'smrt' ? `Zdravlje je palo na nulu ${S.dan}. dan.` : `Prošlo je svih ${S.dana} dana.`, '', false) + `<div><p class="so">Neto vrijednost</p><p class="veliki ${n < 0 ? 'cr' : 'ze'}">${eur(n)}</p></div><div><p class="px zu">${t[1]}</p><p class="so">${t[2]}</p></div>
<dl class="tab"><dt>Gotovina</dt><dd>${eur(S.gotovina)}</dd><dt>Trezorski zapisi</dt><dd>${eur(S.banka)}</dd><dt>Dug</dt><dd>${eur(-S.dug)}</dd>${v ? `<dt>Neprodana roba (ne računa se)</dt><dd class="so">${eur(v)}</dd>` : ''}<dt>Najbolja prodaja</dt><dd>${eur(S.brojke.najbolja)}</dd></dl>${i >= 0 ? `<p class="zu">${i ? `${i + 1}. mjesto na ljestvici najboljih.` : 'Najbolji rezultat dosad!'}</p>` : ''}<button class="glavni" data-a="nova">Igraj ponovno</button><button data-a="ponovi">Ponovi isto tržište</button>`;
  },
  pocetak() {
    const u = S && !S.kraj;
    return `<div class="slika" style="background-image:url(${slikaMjesta('zagreb', 120, 70)})"><h1 class="px">DILER ĐEKI</h1><p>ZAGREB</p></div>${u ? `<button class="glavni" data-a="zatvori">Nastavi, dan ${S.dan} / ${S.dana}</button>` : `<p class="so">Đeki kreće s ${eur(POCETAK.gotovina)} i duguje Štefu ${eur(POCETAK.dug)}. Kupuj jeftino, prodaj skupo i ostani na nogama.</p>`}
<fieldset><legend>Trajanje</legend><div class="brzi">${TRAJANJA.map(d => `<button data-a="dana" data-n="${d}" aria-pressed="${post.dana === d}">${d} dana</button>`).join('')}</div></fieldset>
<button class="prek" data-a="stednja" aria-pressed="${post.stednja}"><span>Prinos zapisa</span><span>${post.stednja ? '2 % na dan' : 'isključen'}</span></button>
<label><span class="ozn">Sjeme tržišta, po želji (isto sjeme daje iste cijene)</span><input class="tekst" id="sjeme" maxlength="20" autocomplete="off" value="${esc(list.sjeme || '')}" placeholder="nasumično"></label>
<button class="${u ? 'opasno' : 'glavni'}" data-a="kreni">${u ? 'Nova partija (prekida ovu)' : 'Nova partija'}</button><div class="par"><button data-a="upute">Upute</button><button data-a="zvuk">Zvuk: ${Zvuk.ukljucen ? 'da' : 'ne'}</button></div>${rekordi.length ? `<section class="kol"><h2>NAJBOLJI REZULTATI</h2>${listaRekorda()}</section>` : ''}<a class="gumb" href="../index.html">Sve igre</a>`;
  },
  upute: () => glava('UPUTE') + `<div class="upute"><p><b>Cilj.</b> Do zadnjeg dana skupi što više. Računa se gotovina + trezorski zapisi − dug, a neprodana roba ne.</p><p><b>Trgovina.</b> Kupi robu kad je jeftina i prodaj je u drugom kvartu. Zeleni redak znači da je cijena pala, žuti da je skočila. Postotak uspoređuje cijenu sa zadnjom viđenom.</p><p><b>Put.</b> Svako putovanje traje jedan dan i mijenja cijene. Glasine govore o sutrašnjem danu i točne su u oko 80 % slučajeva.</p><p><b>Dug.</b> Raste 10 % na dan, pa ga vrati čim možeš.</p><p><b>Posebni dani.</b> Subotom je špica, nedjeljom zna biti derbi, zimi dolazi Advent, a ljeti festival na Jarunu. Tada neka roba vrijedi više. Magla i pljusak olakšavaju bijeg.</p><p><b>Kvartovi.</b> Na Trešnjevci se jednom po dolasku možeš cjenkati, a s Remize katkad uhvatiš noćni tramvaj i ne izgubiš dan.</p><p><b>Pljačka.</b> U kartici Novac možeš opljačkati Finu u Travnom, PBZ u Sloboštini i Zabu na Trešnjevci. Treba ti oružje, a riskiraš zdravlje i potjeru.</p><p><b>Policija.</b> Puni džepovi privlače više pažnje i otežavaju bijeg. Ako nemaš robe, predaja je besplatna.</p><p><b>Trezorski zapisi.</b> Novac u njima ne mogu ti uzeti, a mito i kazne računaju se samo prema gotovini.</p></div><button class="glavni" data-a="natrag">U redu</button>`,
};
function prozor() {
  let v = list && list.vrsta;
  if (!S && v !== 'upute') { v = 'pocetak'; list = list && list.vrsta === 'pocetak' ? list : { vrsta: 'pocetak' }; }
  else if (!v && S.kraj) v = 'kraj'; else if (!v && S.susret) v = 'susret'; else if (!v && S.kontrola) v = 'kontrola'; else if (!v && S.obavijesti.length) v = 'obavijest';
  const s = $('sloj'); s.hidden = !v; for (const id of ['vrh', 'sadrzaj', 'traka']) $(id).inert = !!v;
  if (!v) { s.innerHTML = ''; return; }
  const isti = s.firstElementChild && s.firstElementChild.dataset.v === v; if (!isti) otvoren = performance.now();
  const pom = isti ? s.firstElementChild.scrollTop : 0;
  s.innerHTML = `<div class="list ${v === 'pocetak' ? 'poc' : ''}" role="dialog" aria-modal="true" data-v="${v}"${isti ? ' style="animation:none"' : ''}>${cvrsto(PROZOR[v](list))}</div>`; s.firstElementChild.scrollTop = pom;
}
function postaviIznos(n, upisi = true) {
  const l = list; l.n = Number.isFinite(n) ? Math.max(0, Math.min(l.max, Math.floor(n))) : 0;
  if (upisi) { l.n = Math.max(1, l.n); $('koliko').value = l.n; } else if (n > l.max) $('koliko').value = l.max;
  $('racun').innerHTML = redci(l, l.n); $('potvrdi').disabled = !l.n;
}
function kreni(sjeme) { S = novaIgra({ ...post, sjeme }); list = null; spremi(); naTab('trziste'); }

const RADNJE = {
  tab: d => naTab(d.id), mjesta() { mjestaOtvorena = !mjestaOtvorena; crta(); }, kamo(d) { list = { vrsta: 'put', id: d.id }; crta(); },
  putuj(d) { list = null; if (izvedi({ t: 'putuj', mjesto: d.id })) Zvuk.sviraj(S.susret || S.kontrola ? 'policija' : S.obavijesti.some(o => o.vrsta === 'lose') ? 'lose' : 'put'); naTab('trziste'); },
  kupi: d => trguj(d.id, 'kupi'), prodaj: d => trguj(d.id, 'prodaj'), baci() { list = { vrsta: 'baci' }; crta(); }, baciOvo: d => trguj(d.id, 'baci'), novac: d => novac(d.id), lijeci,
  brzo: d => postaviIznos(+d.n), korak: d => postaviIznos(list.n + d.n * (list.korak || 1)),
  potvrdi() { const l = list; if (!l.n) return; izvedi(l.akcija(l.n), l.zvuk); list = null; crta(); },
  kaput() { izvedi({ t: 'kaput' }, 'oprema'); crta(); }, oruzje(d) { izvedi({ t: 'oruzje', id: d.id }, 'oprema'); crta(); }, zastita(d) { izvedi({ t: 'zastita', id: d.id }, 'oprema'); crta(); },
  susret(d) { const z = S.zdravlje; izvedi({ t: 'susret', izbor: d.id }); if (!S.kraj) Zvuk.sviraj(S.susret || S.zdravlje < z ? 'pucanj' : 'dobro'); crta(); },
  cjenkaj() { izvedi({ t: 'cjenkaj' }, 'oprema'); crta(); }, pljacka(d) { list = { vrsta: 'pljacka', id: d.id }; crta(); },
  opljackaj(d) { list = null; const g = S.gotovina; if (izvedi({ t: 'pljackaj', id: d.id }) && !S.kraj) Zvuk.sviraj(S.gotovina > g ? 'prodaj' : 'pucanj'); crta(); },
  kontrola(d) { const z = S.zdravlje; izvedi({ t: 'kontrola', izbor: d.id }); if (!S.kraj) Zvuk.sviraj(S.zdravlje < z ? 'lose' : 'dobro'); crta(); },
  procitano() { izvedi({ t: 'procitano' }); S.obavijesti = []; spremi(); crta(); }, zavrsi() { izvedi({ t: 'zavrsi' }); crta(); },
  zatvori() { list = null; crta(); }, meni() { list = { vrsta: 'pocetak' }; crta(); }, nova() { list = { vrsta: 'pocetak' }; crta(); }, ponovi() { post.dana = S.dana; post.stednja = S.stednja; kreni(S.sjeme); },
  upute() { list = { vrsta: 'upute', iz: list, sjeme: list.sjeme }; crta(); }, natrag() { list = { vrsta: 'pocetak', sjeme: list.sjeme }; crta(); }, zvuk() { Zvuk.prebaci(); crta(); },
  dana(d) { post.dana = +d.n; spremi(); crta(); }, stednja() { post.stednja = !post.stednja; spremi(); crta(); }, kreni: () => kreni($('sjeme').value.trim()),
};
document.addEventListener('click', e => {
  if (e.target.id === 'sloj' && list && list.vrsta !== 'pocetak') return list.vrsta === 'upute' ? RADNJE.natrag() : RADNJE.zatvori();
  const g = e.target.closest('[data-a]'); if (!g || g.disabled) return;
  if ((g.dataset.a === 'susret' || g.dataset.a === 'kontrola') && performance.now() - otvoren < 350) return;
  if (g.dataset.a === 'zatvori' && list && list.vrsta === 'upute') return RADNJE.natrag();
  RADNJE[g.dataset.a](g.dataset);
});
document.addEventListener('input', e => { if (e.target.id === 'koliko') postaviIznos(parseFloat(e.target.value), false); if (e.target.id === 'sjeme') list.sjeme = e.target.value; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && list && S) return list.vrsta === 'upute' ? RADNJE.natrag() : RADNJE.zatvori();
  if (e.key === 'Enter' && e.target.id === 'koliko') RADNJE.potvrdi(); if (e.key === 'Enter' && e.target.id === 'sjeme') RADNJE.kreni();
});
if (S) { /* nastavlja se gdje je stalo */ } else list = { vrsta: 'pocetak' };
crta();
