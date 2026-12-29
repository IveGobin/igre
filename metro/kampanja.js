'use strict';
/* Kampanja: misije i kamp između njih. K je običan objekt koji se sprema uz stanje misije.
   Sva oprema je zajednička; u kampu se dijeli, a u misiju ide ono što tko nosi. */

const OPREMA = ['metaka', 'zavoja', 'granata', 'baklji'];
const streljivo = id => OSOBE.find(p => p.id === id).oruzje;              // svako oružje ima svoje streljivo
const vrstaZalihe = (id, sto) => sto === 'metaka' ? streljivo(id) : sto;
const najviseNosi = (id, sto) => sto === 'metaka' ? BALANS.kamp.najvise.metaka[streljivo(id)] : BALANS.kamp.najvise[sto];

/* zapis osobe u kampu; ide: ide li u sljedeću misiju */
const uKamp = (o, ide) => ({ id: o.id, ide, zdravlje: o.zdravlje, metaka: o.metaka + o.pricuva, zavoja: o.zavoja, granata: o.granata, baklji: o.baklji });
function novaKampanja(sjeme) {
  return {
    misija: 0, sjeme: sjeme | 0, pokusaj: 0,
    zaliha: { pistolj: 0, puska: 0, sacmarica: 0, zavoja: 0, granata: 0, baklji: 0, lijek: BALANS.kamp.pocetnoLijekova },
    ekipa: PREZIVJELI.map(p => { const o = pocetnaOprema(p); return uKamp(o, true); }),
    pali: [], dosao: '',
  };
}

/* Stanje misije; ponovljeni pokušaj ima drugo sjeme */
function kreniUMisiju(K) {
  const ekipa = K.ekipa.filter(o => o.ide).map(o => { const u = Math.min(o.metaka, ORUZJA[streljivo(o.id)].spremnik); return { ...o, metaka: u, pricuva: o.metaka - u }; });
  return novoStanje(MISIJE[K.misija].stanica, (K.sjeme + K.misija * 7919 + K.pokusaj * 104729) | 0, ekipa);
}

/* Nakon uspjeha: ozljede i oprema ostaju, nađeno ide u zajedničku zalihu, a oprema poginulih je izgubljena */
function povratak(K, S) {
  if (S.ishod !== 'pobjeda') return false;
  const nasi = S.ljudi.filter(o => !podaciBica(o).gost);
  K.pali.push(...nasi.filter(o => o.mrtav).map(o => o.id));
  const oporavi = (o, n) => ({ ...o, zdravlje: Math.min(OSOBE.find(p => p.id === o.id).zdravlje, o.zdravlje + n) }), k = BALANS.kamp;
  const kuci = K.ekipa.filter(o => !nasi.some(q => q.id === o.id)).map(o => oporavi(o, k.odmor)), vraceni = nasi.filter(o => !o.mrtav).map(o => oporavi(uKamp(o, true), k.oporavak));
  const novi = vraceni.length + kuci.length < k.ide && DOBROVOLJCI.find(p => !K.pali.includes(p.id) && ![...vraceni, ...kuci].some(o => o.id === p.id));
  K.dosao = novi ? novi.id : ''; if (novi) kuci.push(uKamp(pocetnaOprema(novi), true));
  /* prvi idu oni koji su bili u misiji, a mjesta poginulih popune ostali */
  K.ekipa = [...vraceni, ...kuci]; K.ekipa.forEach((o, i) => { o.ide = i < k.ide; });
  K.ekipa.sort((a, b) => OSOBE.findIndex(p => p.id === a.id) - OSOBE.findIndex(p => p.id === b.id));
  for (const [k, v] of Object.entries(S.nadjeno)) K.zaliha[k] += v;
  K.misija++; K.pokusaj = 0;
  podijeli(K);
  return true;
}
/* Misija se ponavlja s ekipom od prije nje. Nakon poraza nitko ne kreće polumrtav i bez metka. */
function ponoviMisiju(K, poraz) {
  K.pokusaj++;
  if (!poraz) return;
  const { pomoc } = BALANS.kamp;
  for (const o of K.ekipa) {
    const p = OSOBE.find(q => q.id === o.id);
    o.zdravlje = Math.max(o.zdravlje, Math.ceil(p.zdravlje * pomoc.zdravlje)); o.metaka = Math.max(o.metaka, ORUZJA[p.oruzje].spremnik * pomoc.spremnika); o.zavoja = Math.max(o.zavoja, pomoc.zavoja);
  }
}
/* Tko ide, a tko ostaje; uvijek barem jedan, a najviše koliko stane u misiju */
function promijeniIde(K, id) {
  const o = K.ekipa.find(q => q.id === id), idu = K.ekipa.filter(q => q.ide).length;
  if (!o || (o.ide ? idu < 2 : idu >= BALANS.kamp.ide)) return false;
  o.ide = !o.ide; return true;
}
const gotovaKampanja = K => K.misija >= MISIJE.length;

/* Uzmi iz zalihe (koliko > 0) ili vrati u nju (koliko < 0). Vraća koliko je stvarno premješteno. */
function premjesti(K, id, sto, koliko) {
  const o = K.ekipa.find(q => q.id === id), v = vrstaZalihe(id, sto);
  if (!o || !OPREMA.includes(sto)) return 0;
  const n = Math.max(-o[sto], Math.min(koliko, K.zaliha[v], najviseNosi(id, sto) - o[sto]));
  o[sto] += n; K.zaliha[v] -= n;
  return n;
}
/* Prijedlog podjele: po jedan komad onome tko ima najmanje, dok ima zalihe i mjesta */
function podijeli(K) {
  for (const sto of OPREMA) for (;;) {
    const o = K.ekipa.filter(q => q.ide && K.zaliha[vrstaZalihe(q.id, sto)] > 0 && q[sto] < najviseNosi(q.id, sto)).sort((a, b) => a[sto] - b[sto])[0];
    if (!o) break;
    premjesti(K, o.id, sto, 1);
  }
}
function lijeci(K, id) {
  const o = K.ekipa.find(q => q.id === id), naj = o && OSOBE.find(p => p.id === id).zdravlje;
  if (!o || !K.zaliha.lijek || o.zdravlje >= naj) return 0;
  const n = Math.min(BALANS.kamp.lijek, naj - o.zdravlje);
  o.zdravlje += n; K.zaliha.lijek--;
  return n;
}
