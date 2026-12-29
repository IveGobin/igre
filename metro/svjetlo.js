'use strict';
/* Svjetlo, vidno polje i zapamćena karta. Bez crtanja.
   Polje se vidi ako do njega puca pogled i ako je ili dovoljno blizu za gledanje u mraku ili osvijetljeno. */

/* ---------- što s čega vidi; pamti se dok se karta ne promijeni ---------- */
const pamcenje = new WeakMap();                  // po polju karte, nije dio stanja igre
function pamti(S) {
  let t = pamcenje.get(S.polja);
  if (!t || t.v !== S.kartaV) {
    const n = S.polja.length;
    pamcenje.set(S.polja, t = { v: S.kartaV, pogled: new Uint8Array(n * n), mape: new Map(), kljuc: null, snimka: null });
  }
  return t;
}
/* Jedini način da se polje karte promijeni, da se svjetlo i pogled odmah osvježe */
function promijeniPolje(S, x, y, znak) { const i = indeks(S, x, y); S.polja[i] = znak; delete S.osteceno[i]; S.kartaV++; }

function puca(S, a, b) {
  const t = pamti(S), i = indeks(S, a.x, a.y), j = indeks(S, b.x, b.y), k = Math.min(i, j) * S.polja.length + Math.max(i, j);
  if (!t.pogled[k]) t.pogled[k] = linija(S, a, b) ? 2 : 1;
  return t.pogled[k] === 2;
}

/* ---------- svjetlo ---------- */
function izvoriSvjetla(S) {
  const iz = [];
  S.polja.forEach((z, i) => { const s = POLJA[z].svijetli; if (s) iz.push({ x: i % S.sirina, y: i / S.sirina | 0, vrsta: s }); });
  for (const b of S.baklje) iz.push({ x: b.x, y: b.y, vrsta: 'baklja' });
  for (const o of S.ljudi) if (ziv(o) && o.svjetiljka) iz.push({ x: o.x, y: o.y, vrsta: 'svjetiljka', tko: o.id });
  for (const i of iz) i.mapa = mapaIzvora(S, i);
  return iz;
}
/* koliko izvor osvjetljava svako prozirno polje, 0 do 1 */
function mapaIzvora(S, iz) {
  const t = pamti(S), kljuc = `${iz.vrsta},${iz.x},${iz.y}`;
  if (t.mape.has(kljuc)) return t.mape.get(kljuc);
  const { doseg, jacina } = BALANS.svjetlo.izvori[iz.vrsta], m = new Float32Array(S.polja.length);
  zaPoljaUKrugu(S, iz, doseg, (x, y, d, i) => {
    if (!neprozirno(S, x, y) && puca(S, iz, { x, y })) m[i] = Math.min(1, jacina * (1 - d / doseg));
  });
  t.mape.set(kljuc, m);
  return m;
}
function zaPoljaUKrugu(S, o, r, f) {
  for (let y = Math.max(0, Math.ceil(o.y - r)); y <= Math.min(S.visina - 1, o.y + r); y++)
    for (let x = Math.max(0, Math.ceil(o.x - r)); x <= Math.min(S.sirina - 1, o.x + r); x++) {
      const d = Math.hypot(x - o.x, y - o.y);
      if (d <= r) f(x, y, d, indeks(S, x, y));
    }
}

/* ---------- vidno polje ekipe ---------- */
/* svj: svjetlo po poljima, vid: 1 ako ekipa upravo vidi polje, izvori: za crtanje */
function snimka(S) {
  const t = pamti(S), kljuc = S.rasvjeta + ';' + S.baklje.map(b => `${b.x},${b.y}`).join('/') + ';' + S.ljudi.filter(ziv).map(o => `${o.id},${o.x},${o.y},${o.svjetiljka ? 1 : 0}`).join(';');
  if (t.kljuc === kljuc) return t.snimka;
  const n = S.polja.length, svj = new Float32Array(n).fill(S.rasvjeta), vid = new Uint8Array(n), izvori = izvoriSvjetla(S);
  for (const { mapa } of izvori) for (let i = 0; i < n; i++) if (mapa[i]) svj[i] = Math.min(1, svj[i] + mapa[i]);
  for (const o of S.ljudi) if (ziv(o)) {
    const v = podaciBica(o).vid;
    zaPoljaUKrugu(S, o, Math.max(v.mrak, v.svjetlo), (x, y, d, i) => {
      if (!vid[i] && (d <= v.mrak || svj[i] >= BALANS.svjetlo.prag) && !neprozirno(S, x, y) && puca(S, o, { x, y })) vid[i] = 1;
    });
  }
  /* zid i zatvorena vrata vide se kad se vidi pod uz njih, pa ne odaju svjetlo s druge strane */
  const zidovi = [];
  for (let i = 0; i < n; i++) if (vid[i]) for (const [dx, dy] of SMJEROVI) {
    const x = i % S.sirina + dx, y = (i / S.sirina | 0) + dy;
    if (naKarti(S, x, y) && neprozirno(S, x, y)) zidovi.push(indeks(S, x, y));
  }
  for (const i of zidovi) vid[i] = 1;
  t.kljuc = kljuc;
  return t.snimka = { svj, vid, izvori };
}
const ekipaVidi = (S, p) => !!snimka(S).vid[indeks(S, p.x, p.y)];
const svjetloNa = (S, p) => snimka(S).svj[indeks(S, p.x, p.y)];
/* neprijatelji koje ekipa sada vidi */
const uocljivi = S => S.neprijatelji.filter(n => ziv(n) && vidiSe(S, n));
/* pijavica na stropu se ne primijeti dok joj se netko ne približi */
function vidiSe(S, n) {
  if (!ekipaVidi(S, n)) return false;
  const s = NEPRIJATELJI[n.vrsta].skriva;
  return !s || !!n.otkriven || S.ljudi.some(o => ziv(o) && udaljenost(o, n) <= s);
}

function zapamti(S) { const { vid } = snimka(S); for (let i = 0; i < vid.length; i++) if (vid[i]) S.znano[i] = 1; }

/* Vidi li jedno biće drugo: isto pravilo za preživjele i neprijatelje */
function biceVidi(S, a, b) {
  const v = podaciBica(a).vid, d = udaljenost(a, b);
  return (d <= v.mrak || (d <= v.svjetlo && svjetloNa(S, b) >= BALANS.svjetlo.prag)) && puca(S, a, b);
}
