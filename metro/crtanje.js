'use strict';
/* Kosi pogled na stanicu, likovi i oznake. Samo čita stanje, nikad ga ne mijenja.
   Polje je romb 64 x 40 točaka; središte polja (x, y) je u ((x - y) * PX, (x + y) * PY). */

const PX = 32, PY = 20;
const iso = (x, y, z = 0) => [(x - y) * PX, (x + y) * PY - z];
const cv = document.getElementById('cv'), cx = cv.getContext('2d', { alpha: false });
const FONT = 'Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif', PRAZNINA = '#0b0c0a';
const kam = { x: 0, y: 0, z: 1 };               // točka karte u sredini zaslona i povećanje
let SW = 1, SH = 1, DP = 1;

function velicina() {
  DP = Math.min(2, devicePixelRatio || 1);
  SW = innerWidth; SH = innerHeight;
  cv.width = Math.round(SW * DP); cv.height = Math.round(SH * DP);
}
const naZaslon = (x, y, z = 0) => { const [a, b] = iso(x, y, z); return [(a - kam.x) * kam.z + SW / 2, (b - kam.y) * kam.z + SH / 2]; };
const uKartu = (X, Y) => [(X / PX + Y / PY) / 2, (Y / PY - X / PX) / 2];
const saZaslona = (px, py) => uKartu((px - SW / 2) / kam.z + kam.x, (py - SH / 2) / kam.z + kam.y);
const zarez = n => n.toLocaleString('hr-HR');

/* stalan šum za polje, da mrlje ne skaču pri ponovnom crtanju */
function sum(x, y, k) {
  let h = Math.imul(x * 73 + 11, 374761393) ^ Math.imul(y * 151 + 7, 668265263) ^ Math.imul(k + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const novoPlatno = (w, h) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return k; };
const kut = (c, b, x, y, w, h) => { c.fillStyle = b; c.fillRect(x, y, w, h); };
function crta(c, p, b, w) { trag(c, p); c.lineCap = 'round'; c.strokeStyle = b; c.lineWidth = w; c.stroke(); }

/* kvadar: osnova u poljima, visina u točkama. Vide se lijeva (+y) i desna (+x) strana i vrh. */
function kvadar(c, x0, y0, x1, y1, z0, z1, b, vrh = sjenci(b, .15), w = 1.6) {
  const B = iso(x1, y0, z1), C = iso(x1, y1, z1), D = iso(x0, y1, z1);
  mnogokut(c, [D, C, iso(x1, y1, z0), iso(x0, y1, z0)], sjenci(b, -.12), w);
  mnogokut(c, [C, B, iso(x1, y0, z0), iso(x1, y1, z0)], sjenci(b, -.42), w);
  mnogokut(c, [iso(x0, y0, z1), B, C, D], vrh, w);
}
/* točka na lijevoj (s = 0) ili desnoj (s = 1) strani kvadra, a je udio širine */
const naStrani = (x0, y0, x1, y1, s, a, z) => s ? iso(x1, y1 + (y0 - y1) * a, z) : iso(x0 + (x1 - x0) * a, y1, z);
function sjena(c, r) { trag(c, [iso(-r, -r * .8), iso(r + .14, -r * .8), iso(r + .14, r + .08), iso(-r, r + .08)]); c.closePath(); c.fillStyle = '#00000055'; c.fill(); }

/* ---------- pod, tračnice i stražnji zidovi: crtaju se jednom na svoje platno ---------- */
const ZID_V = 26, ZAD_V = 84;                    // presječeni zid i visoki stražnji zid
let TLO = null, tloS = 2, tloX = 0, tloY = 0;

function romb(c, x, y, b, r = .5) { trag(c, [iso(x - r, y - r), iso(x + r, y - r), iso(x + r, y + r), iso(x - r, y + r)]); c.closePath(); c.fillStyle = b; c.fill(); }
/* što je pod predmetom: sanduk na pruzi stoji na šljunku */
function podloga(S, x, y) {
  const z = polje(S, x, y);
  if (z === 'x' && ',:;'.includes(polje(S, x - 1, y)) || z === 'x' && ',:;'.includes(polje(S, x + 1, y))) return ',';
  return ',:;'.includes(z) ? z : z === '#' ? '#' : '.';
}
function nacrtajPod(c, S, x, y) {
  const v = podloga(S, x, y), q = sum(x, y, 0) - .5, [X, Y] = iso(x, y), s = sum(x, y, 7);
  if (v === '#') return romb(c, x, y, '#1a1b18', .52);
  if (v !== '.') {
    romb(c, x, y, sjenci('#3d3830', q * .12), .51);
    if (v !== ',') for (const p of [-.33, 0, .33])                                     // pragovi
      mnogokut(c, [iso(x + p - .09, y + (v === ':' ? -.05 : -.5)), iso(x + p + .09, y + (v === ':' ? -.05 : -.5)), iso(x + p + .09, y + (v === ':' ? .5 : .2)), iso(x + p - .09, y + (v === ':' ? .5 : .2))], '#5a4433', 1);
    for (let i = 0; i < 16; i++) {
      const [a, b] = iso(x + sum(x, y, i + 20) - .5, y + sum(x, y, i + 50) - .5), w = 1.5 + sum(x, y, i + 80) * 2;
      if (v !== ',' && i % 3) continue;
      c.fillStyle = ['#544d42', '#2b2822', '#6a6152'][i % 3]; c.beginPath(); c.ellipse(a, b, w, w * .65, 0, 0, TAU); c.fill();
    }
    if (v !== ',') {
      const r = v === ':' ? .15 : 0;
      crta(c, [iso(x - .5, y + r, -1), iso(x + .5, y + r, -1)], '#15140f', 6); crta(c, [iso(x - .5, y + r, 3), iso(x + .5, y + r, 3)], '#7d5136', 4); crta(c, [iso(x - .5, y + r, 5), iso(x + .5, y + r, 5)], '#c0ae93', 1.6);
    }
    return;
  }
  const A = iso(x - .5, y - .5), B = iso(x + .5, y - .5), E = iso(x - .5, y + .5);
  romb(c, x, y, sjenci('#66675b', q * .16), .505);
  crta(c, [E, A, B], '#00000038', 1);
  if (s < .09) crta(c, [[X - 14, Y - 3], [X - 5, Y + 1], [X + 1, Y - 4], [X + 11, Y + 3]], '#34352d', 1.4);
  else if (s > .93) { c.fillStyle = '#7a452a4d'; c.beginPath(); c.ellipse(X, Y, 17, 8, .2, 0, TAU); c.fill(); }
  else if (s > .87) { c.fillStyle = '#1f2a2255'; c.beginPath(); c.ellipse(X + 3, Y + 1, 15, 7, -.1, 0, TAU); c.fill(); c.fillStyle = '#93a58a33'; c.beginPath(); c.ellipse(X - 2, Y - 1, 6, 2, -.1, 0, TAU); c.fill(); }
  else if (s > .4 && s < .47) for (let i = 0; i < 3; i++) elipsa(c, X + (i - 1) * 7, Y + (i % 2) * 5 - 2, 2.4, 1.7, '#858474', 1);
  if (',:;'.includes(polje(S, x, y - 1))) {                                               // rub perona
    mnogokut(c, [iso(x - .5, y - .5), iso(x + .5, y - .5), iso(x + .5, y - .4), iso(x - .5, y - .4)], '#8b8b79', 0);
    crta(c, [A, B], '#14150f', 3);
    for (const p of [-.4, -.15, .1, .35]) mnogokut(c, [iso(x + p - .08, y - .3), iso(x + p + .08, y - .3), iso(x + p + .08, y - .17), iso(x + p - .08, y - .17)], '#b3933f', 0);
  }
}
/* Sitni otpad, samo ukras: nizak je da se ne zamijeni sa zaklonom, a uz zidove ga je više */
const OTPAD = [
  c => { for (const [x, y, k] of [[-9, -2, .3], [4, 3, -.4], [10, -5, .9]]) { c.save(); c.translate(x, y); c.transform(1, k * .4, -.8, .6, 0, 0); kut(c, '#00000040', -4, -3, 11, 9); kut(c, k > .5 ? '#a39c84' : '#c9c3ab', -5, -4, 11, 9); for (let i = 0; i < 3; i++) kut(c, '#77725f', -3, -2 + i * 2.4, 7, .9); c.restore(); } },   // papiri
  c => { for (const [x, y, b] of [[-7, 2, '#9b4a30'], [6, -3, '#7f9150'], [2, 6, '#8f8f80']]) { zaobljen(c, x - 4, y - 5, 9, 5.5, 1.5, b, 1.2); elipsa(c, x + 5, y - 2.2, 1.6, 2.7, '#c4c4b2', 1); } },                                    // limenke
  c => { c.save(); c.rotate(.35); zaobljen(c, -9, -4, 12, 5.5, 2, '#4f7050', 1.2); zaobljen(c, 2, -2.6, 7, 2.6, 1, '#4f7050', 1.1); kut(c, '#a9c9a066', -7, -3, 8, 1.2); c.restore(); for (const [x, y] of [[9, 7], [13, 5], [6, 9]]) mnogokut(c, [[x, y], [x + 4, y - 2], [x + 3, y + 2]], '#6f9470', .8); },   // boca i krhotine
  c => { for (const [x, y, v] of [[-10, 1, 7], [-1, -4, 5], [3, 4, 8], [12, -1, 4], [-4, 7, 4]]) mnogokut(c, [[x - v, y], [x - v * .5, y - v * .8], [x + v * .4, y - v * .9], [x + v, y - 1], [x + v * .5, y + v * .45], [x - v * .6, y + v * .4]], v > 6 ? '#8a8b7a' : '#74756a', 1.3); },   // komadi betona
  c => { ud(c, [[-16, 3], [9, -6]], 3.4, '#7d5c38'); ud(c, [[-6, -5], [14, 6]], 3.4, '#94703f'); for (const [x, y] of [[-12, 1.5], [10, 4]]) elipsa(c, x, y, .9, .9, '#2a1e12', 0); },   // slomljene daske
  c => { mnogokut(c, [[-14, 1], [-8, -6], [0, -4], [6, -8], [14, -2], [9, 5], [1, 3], [-6, 7]], '#5b4a58', 1.4); crta(c, [[-8, -2], [-1, 0], [7, -4]], '#3f3340', 1.3); crta(c, [[-5, 3], [2, 0]], '#7a6676', 1.2); },   // odjeća
  c => { c.lineCap = 'round'; for (const [w, b] of [[4, OBRIS], [2, '#8a4a2b']]) { c.strokeStyle = b; c.lineWidth = w; c.beginPath(); c.moveTo(-18, 4); c.bezierCurveTo(-8, -12, 2, 14, 8, -2); c.bezierCurveTo(12, -10, -4, -9, 2, 0); c.bezierCurveTo(6, 6, 14, 5, 18, 0); c.stroke(); } },   // kabel
  c => { for (const p of [[[-14, 3], [-4, 0]], [[2, 6], [12, 2]], [[-8, 7], [0, 7]]]) { ud(c, p, 1.8, '#cfc7a8'); for (const q of p) elipsa(c, ...q, 1.7, 1.5, '#cfc7a8', .9); } elipsa(c, 3, -4, 5.5, 5, '#d8d0b2', 1.3); zaobljen(c, 3, -1.5, 5, 3.5, 1, '#d8d0b2', 1.1); elipsa(c, 5.6, -4.4, 1.5, 1.6, '#2a261c', 0); elipsa(c, 1.8, -4, 1.3, 1.5, '#2a261c', 0); },   // kosti
  c => { mnogokut(c, [iso(-.25, -.2), iso(.2, -.2), iso(.2, .12), iso(-.25, .12)].map(([a, b]) => [a, b - 3]), '#3c2a1c', 1.4); mnogokut(c, [iso(-.25, .12), iso(.2, .12), iso(.2, .3), iso(-.25, .3)], '#80552f', 1.4); mnogokut(c, [[-6, -6], [2, -9], [8, -4], [1, -1]], '#a89f86', 1); },   // otvoren kovčeg
];
function nacrtajOtpad(c, S, x, y) {
  const z = polje(S, x, y);
  if (!POLJA[z].prolaz || POLJA[z].vrata) return;
  const uZid = SMJEROVI.slice(0, 4).some(([dx, dy]) => '#=xo'.includes(polje(S, x + dx, y + dy))), prug = z !== '.';
  if (sum(x, y, 31) > (prug ? .1 : uZid ? .34 : .13)) return;
  const [a, b] = iso(x + (sum(x, y, 32) - .5) * .3, y + (sum(x, y, 33) - .5) * .3), v = .8 + sum(x, y, 34) * .2;
  c.save(); c.translate(a, b); c.scale(sum(x, y, 35) > .5 ? v : -v, v);
  let vrsta = prug ? [1, 3, 7, 2][sum(x, y, 36) * 4 | 0] : sum(x, y, 36) * OTPAD.length | 0;
  if (vrsta === 7 && sum(x, y, 37) > .3) vrsta = 3;                                       // kosti su rijetke
  OTPAD[vrsta](c); c.restore();
}
/* visoki zid uz stražnji rub; s = 0 je red y = 0, s = 1 stupac x = 0 */
function straznjiZid(c, S, s) {
  const n = s ? S.visina : S.sirina, P = (a, z) => s ? iso(.5, a, z) : iso(a, .5, z), b = s ? '#6d6e60' : '#8a8b78';
  const cet = (a0, a1, z0, z1, f, w) => mnogokut(c, [P(a0, z0), P(a1, z0), P(a1, z1), P(a0, z1)], f, w);
  cet(.5, n - .5, 0, ZAD_V, b, 2);
  for (let i = 1; i < n; i++) for (let r = 0; r < 5; r++) {                                 // pločice, neke su otpale
    const h = sum(i, r + s * 9, 3);
    if (h > .84) cet(i - .5, i, 16 + r * 11, 27 + r * 11, sjenci(b, h > .94 ? -.55 : -.18), 0);
    if (h < .1) cet(i, i + .5, 16 + r * 11, 27 + r * 11, sjenci(b, .12), 0);
  }
  for (let r = 0; r < 6; r++) crta(c, [P(.5, 16 + r * 11), P(n - .5, 16 + r * 11)], sjenci(b, -.3), 1);
  for (let a = .5; a < n; a += .5) crta(c, [P(a, 16), P(a, 71)], sjenci(b, -.3), .8);
  cet(.5, n - .5, 0, 16, '#4b4c42', 1.4); cet(.5, n - .5, 13, 17, '#8a4a2b', 1);
  cet(.5, n - .5, 71, ZAD_V, '#3a3b33', 1.4);
  crta(c, [P(.5, 78), P(n - .5, 78)], OBRIS, 5); crta(c, [P(.5, 78.5), P(n - .5, 78.5)], '#8a4a2b', 2.6);
  for (let i = 2; i < n; i += 3) { cet(i - .06, i + .06, 72, 83, '#5b5c50', 1);
    if (sum(i, s, 8) > .45) { c.fillStyle = '#7a452a55'; trag(c, [P(i - .1, 71), P(i + .3, 71), P(i + .2, 20 + sum(i, s, 9) * 30)]); c.fill(); } }
  const kraj = s ? [iso(-.5, n - .5), iso(.5, n - .5), iso(.5, n - .5, ZAD_V), iso(-.5, n - .5, ZAD_V)] : [iso(n - .5, .5), iso(n - .5, -.5), iso(n - .5, -.5, ZAD_V), iso(n - .5, .5, ZAD_V)];
  mnogokut(c, kraj, s ? '#141511' : '#0e0f0d', 1.8);
  mnogokut(c, s ? [iso(-.5, .5, ZAD_V), iso(.5, .5, ZAD_V), iso(.5, n - .5, ZAD_V), iso(-.5, n - .5, ZAD_V)] : [iso(-.5, -.5, ZAD_V), iso(n - .5, -.5, ZAD_V), iso(n - .5, .5, ZAD_V), iso(-.5, .5, ZAD_V)], '#1f201c', 1.8);
}
function nacrtajNatpis(c, n) {
  c.save(); c.transform(1, PY / PX, 0, 1, ...iso(n.x, .5, 44));
  c.font = `700 25px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(n.tekst).width + 34;
  zaobljen(c, -w / 2, -17, w, 34, 2, '#4d5c39', 2.2); c.strokeStyle = '#c9c4ab'; c.lineWidth = 1.4; c.strokeRect(-w / 2 + 4, -13, w - 8, 26);
  c.fillStyle = '#ece6cf'; c.fillText(n.tekst, 0, 1.5); c.restore();
}
function nacrtajKartu(S) {
  const w = S.sirina, h = S.visina, W = (w + h) * PX + 40, H = (w + h) * PY + ZAD_V + 70;
  tloS = Math.min(2, Math.sqrt(10e6 / (W * H))); tloX = -(h * PX + 20); tloY = -(ZAD_V + 30);
  TLO = novoPlatno(W * tloS, H * tloS);
  const c = TLO.getContext('2d', { alpha: false }); c.fillStyle = PRAZNINA; c.fillRect(0, 0, TLO.width, TLO.height);
  c.scale(tloS, tloS); c.translate(-tloX, -tloY);
  const L = iso(-.5, h - .5), D = iso(w - .5, h - .5), R = iso(w - .5, -.5), dolje = p => [p[0], p[1] + 24];     // presjek tla
  mnogokut(c, [L, D, dolje(D), dolje(L)], '#100f0d', 2); mnogokut(c, [D, R, dolje(R), dolje(D)], '#0d0c0a', 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nacrtajPod(c, S, x, y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nacrtajOtpad(c, S, x, y);
  straznjiZid(c, S, 1); straznjiZid(c, S, 0);
  for (const n of STANICE[S.stanica].natpisi) nacrtajNatpis(c, n);
}

/* ---------- predmeti: svaka inačica se crta jednom, pa se samo preslikava ---------- */
const PW = 100, PH = 124, PAX = 50, PAY = 92, PS = 2;
const predmeti = new Map();
const cvrsto = z => z === '#' || z === '=' || z === '+' || z === '/';

/* ploča debljine 2r duž zida; duzY znači da zid ide po osi y */
function ploca(c, duzY, a0, a1, r, z0, z1, b, vrh) { if (duzY) kvadar(c, -r, a0, r, a1, z0, z1, b, vrh); else kvadar(c, a0, -r, a1, r, z0, z1, b, vrh); }

const PREDMET = {
  /* m: susjedni zidovi, 1 je +x, 2 +y, 4 -x, 8 -y. Prednji zidovi su presječeni, zato je vrh taman. */
  '#'(c, m, v) {
    const b = '#85866f', h = ZID_V, A = iso(-.5, -.5, h), B = iso(.5, -.5, h), C = iso(.5, .5, h), D = iso(-.5, .5, h);
    for (const s of [0, 1]) {
      if (m & (s ? 1 : 2)) continue;
      const q = (a, z) => naStrani(-.5, -.5, .5, .5, s, a, z), f = sjenci(b, s ? -.45 : -.1), t = sjenci(b, s ? -.6 : -.32);
      mnogokut(c, [q(0, 0), q(1, 0), q(1, h), q(0, h)], f, 0);
      for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) if (sum(i + v * 5, r + s * 3, 4) > .82) mnogokut(c, [q(i / 4, 8 + r * 8), q(i / 4 + .25, 8 + r * 8), q(i / 4 + .25, 16 + r * 8), q(i / 4, 16 + r * 8)], t, 0);
      for (const z of [8, 16, 24]) crta(c, [q(0, z), q(1, z)], t, 1);
      for (let i = 0; i < 4; i++) crta(c, [q(i / 4 + .12, 8), q(i / 4 + .12, h)], t, .8);
      mnogokut(c, [q(0, 0), q(1, 0), q(1, 7), q(0, 7)], s ? '#33342d' : '#4b4c42', 0);
      if (v === 1) mnogokut(c, [q(.3, h), q(.45, h), q(.42, 5), q(.36, 2)], '#7a452a88', 0);
    }
    mnogokut(c, [A, B, C, D], '#23241f', 0);
    crta(c, [iso(-.3, .3, h), iso(.3, -.3, h)], '#2d2e28', 2);
    const R = (p, r) => crta(c, [p, r], OBRIS, 1.9), S1 = (p, r) => crta(c, [p, r], '#6b6c5e', 1.2);
    if (!(m & 2)) { R(D, C); R(iso(-.5, .5), iso(.5, .5)); if (!(m & 4)) R(D, iso(-.5, .5)); S1([D[0] + 1, D[1] - 1.5], [C[0], C[1] - 2]); }
    if (!(m & 1)) { R(C, B); R(iso(.5, .5), iso(.5, -.5)); if (!(m & 8)) R(B, iso(.5, -.5)); S1([C[0], C[1] - 2], [B[0] - 1, B[1] - 1.5]); }
    if (!(m & 3)) R(C, iso(.5, .5));
    if (!(m & 4)) R(A, D);
    if (!(m & 8)) R(A, B);
  },
  '='(c, m, v) {
    const b = '#9a5a36', vrh = '#5a3320', r = .13, x = m & 5, y = m & 10;
    if (y & 8) ploca(c, true, -.5, y === 10 && !x ? .5 : r, r, 0, ZID_V, b, vrh);
    if (x & 4) ploca(c, false, -.5, x === 5 && !y ? .5 : r, r, 0, ZID_V, b, vrh);
    if (x & 1 && !(x === 5 && !y)) ploca(c, false, -r, .5, r, 0, ZID_V, b, vrh);
    if (y & 2 && !(y === 10 && !x)) ploca(c, true, -r, .5, r, 0, ZID_V, b, vrh);
    if (x === 5 && !y) for (let i = 1; i < 8; i++) crta(c, [iso(-.5 + i / 8, r, 3), iso(-.5 + i / 8, r, ZID_V - 3)], '#6a3c25', 1.4);
    if (y === 10 && !x) for (let i = 1; i < 8; i++) crta(c, [iso(r, -.5 + i / 8, 3), iso(r, -.5 + i / 8, ZID_V - 3)], '#43251a', 1.4);
    if (v === 1 && x === 5 && !y) mnogokut(c, [iso(-.2, r, 4), iso(.1, r, 4), iso(.15, r, 14), iso(-.15, r, 17)], '#8a955f88', 0);
  },
  '+'(c, m) {
    const y = (m & 10) === 10, P = (a, z) => y ? iso(.09, a, z) : iso(a, .09, z), t = y ? '#2f3920' : '#46552d';
    ploca(c, y, -.5, -.4, .17, 0, 32, '#55564b'); ploca(c, y, -.4, .4, .09, 0, 29, '#7f9150', '#a5b670'); ploca(c, y, .4, .5, .17, 0, 32, '#55564b');
    crta(c, [P(0, 1), P(0, 28)], OBRIS, 1.6);
    for (const s of [-1, 1]) { mnogokut(c, [P(s * .32, 17), P(s * .1, 17), P(s * .1, 25), P(s * .32, 25)], t, 1); elipsa(c, ...P(s * .07, 12), 1.8, 1.8, '#e0b65a', 1); }
  },
  '/'(c, m) {
    const y = (m & 10) === 10;
    ploca(c, y, -.5, -.4, .17, 0, 32, '#55564b');
    ploca(c, y, -.4, -.3, .09, 0, 29, '#7f9150', '#a5b670'); ploca(c, y, .3, .4, .09, 0, 29, '#7f9150', '#a5b670');    // krila su uvučena u dovratak
    ploca(c, y, .4, .5, .17, 0, 32, '#55564b');
  },
  'o'(c, m, v) {
    sjena(c, .4);
    kvadar(c, -.38, -.38, .38, .38, 0, 7, '#6a6b5e'); kvadar(c, -.3, -.3, .3, .3, 7, 62, '#8d8e7b');
    for (const s of [0, 1]) {
      const q = (a, z) => naStrani(-.3, -.3, .3, .3, s, a, z);
      mnogokut(c, [q(0, 26), q(1, 26), q(1, 33), q(0, 33)], s ? '#5e331f' : '#94552f', 1.1);
      if (v === s) mnogokut(c, [q(.5, 62), q(.9, 62), q(.8, 44), q(.6, 48)], s ? '#33342d' : '#55564b', 1);
    }
    kvadar(c, -.38, -.38, .38, .38, 62, 69, '#7b7c6c', '#33342d');
  },
  'x'(c, m, v) {
    sjena(c, .42);
    const b = ['#9a7142', '#87623a', '#6d7550'][v % 3], g = [-.36, -.36, .36, .36];
    kvadar(c, ...g, 0, 23, b);
    for (const s of [0, 1]) {
      const q = (a, z) => naStrani(...g, s, a, z), k = sjenci(b, s ? -.62 : -.42);
      crta(c, [q(.1, 3), q(.1, 20)], k, 1.6); crta(c, [q(.9, 3), q(.9, 20)], k, 1.6); crta(c, [q(.12, 4), q(.88, 19)], k, 1.8);
    }
    crta(c, [iso(-.36, 0, 23), iso(.36, 0, 23)], sjenci(b, -.3), 1.2);
  },
  /* bačva; plamen se crta posebno jer se miče */
  'v'(c, m, v) {
    sjena(c, .3);
    elipsa(c, 0, 0, 13, 8, '#3a2216', 1.8); kut(c, '#8a4a2b', -13, -27, 26, 27); kut(c, '#a9623a', -10, -27, 5, 27); kut(c, '#5a2f1c', 5, -27, 8, 27);
    c.fillStyle = '#5a2f1c'; c.beginPath(); c.ellipse(0, 0, 12.4, 7.4, 0, 0, Math.PI); c.fill();
    for (const y of [-9, -18]) { c.strokeStyle = '#3f2114'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(0, y, 13, 7.6, 0, 0, Math.PI); c.stroke(); }
    crta(c, [[-13, -27], [-13, 0]], OBRIS, 1.8); crta(c, [[13, -27], [13, 0]], OBRIS, 1.8);
    for (const [x, y] of [[-6, -6], [3, -4], [-1, -14], [8, -13]]) elipsa(c, x, y, 1.9, 1.7, '#ffb045', 1.1);                 // rupe kroz koje se vidi žar
    if (v % 2) mnogokut(c, [[-11, -24], [-5, -21], [-7, -15], [-11, -17]], '#4d5c39aa', 0);
    elipsa(c, 0, -27, 13, 7.6, '#4a2716', 1.8); elipsa(c, 0, -26.5, 10, 5.4, '#ff9a3c', 1);
  },
  /* lampa na stalku */
  'l'(c) {
    sjena(c, .2); kvadar(c, -.17, -.17, .17, .17, 0, 5, '#5b5c50');
    ud(c, [[0, -5], [0, -46]], 2.6, '#6a6b5e'); mnogokut(c, [[-10, -47], [10, -47], [7, -60], [-7, -60]], '#dcebb4', 1.7);
    detalj(c, '#ffffffb0', () => { trag(c, [[-6, -49], [0, -49], [-1, -58], [-5, -58]]); c.fill(); });
    mnogokut(c, [[-9, -60], [9, -60], [5, -65], [-5, -65]], '#4d5c39', 1.6); crta(c, [[0, -47], [0, -60]], '#4d5c39', 1.4);
  },
  'm'(c) {
    sjena(c, .2); kvadar(c, -.17, -.17, .17, .17, 0, 5, '#5b5c50');
    ud(c, [[0, -5], [0, -46]], 2.6, '#6a6b5e'); mnogokut(c, [[-10, -47], [10, -47], [8, -51], [4, -49], [1, -54], [-3, -49], [-7, -56]], '#3d4236', 1.5);
    crta(c, [[-9, -47], [-7, -60]], OBRIS, 2); crta(c, [[9, -47], [7, -60]], OBRIS, 2); mnogokut(c, [[-9, -60], [9, -60], [5, -65], [-5, -65]], '#4d5c39', 1.6);
    for (const [x, y] of [[-14, 4], [12, 6], [16, -1], [-9, 9]]) mnogokut(c, [[x, y], [x + 4, y - 2], [x + 3, y + 2]], '#a9b88a', .8);
  },
  /* ruševina srušenog zida ili vrata, po njoj se hoda */
  'r'(c, m, v) {
    for (let i = 0; i < 9; i++) {
      const [x, y] = iso(sum(i, v, 41) * .8 - .4, sum(i, v, 42) * .8 - .4), r = 3 + sum(i, v, 43) * 6, b = ['#85866f', '#9a5a36', '#6b6c5e'][i % 3];
      mnogokut(c, [[x - r, y], [x - r * .5, y - r * .8], [x + r * .5, y - r * .7], [x + r, y - 1], [x + r * .4, y + r * .45], [x - r * .6, y + r * .4]], b, 1.4);
    }
  },
  /* betonska barijera; duž osi y crta se zrcalno */
  'b'(c, m) {
    if (m & 10 && !(m & 5)) c.scale(-1, 1);
    sjena(c, .44);
    const b = '#a3a28e', A = (y, z) => [iso(-.49, y, z), iso(.49, y, z)], [a0, a1] = A(.3, 0), [b0, b1] = A(.16, 8), [c0, c1] = A(.1, 22), [d0, d1] = A(-.12, 22);
    mnogokut(c, [a0, a1, b1, b0], sjenci(b, -.15)); mnogokut(c, [b0, b1, c1, c0], sjenci(b, -.05));
    for (const i of [-.42, -.1, .22]) mnogokut(c, [iso(i, .16, 8), iso(i + .15, .16, 8), iso(i + .25, .1, 22), iso(i + .1, .1, 22)], '#b0562f', 0);
    mnogokut(c, [c0, c1, d1, d0], sjenci(b, .25)); mnogokut(c, [a1, iso(.49, -.3), iso(.49, -.16, 8), d1, c1, b1], sjenci(b, -.45));
  },
};
/* tama 0 do RAZINA: inačice su unaprijed potamnjene */
const RAZINA = 10, TAMA = '#06080a';
function predmet(S, x, y, tama, znano) {
  const z = polje(S, x, y);
  if (!PREDMET[z] || (z === '#' && (!x || !y))) return null;                                // stražnji zidovi su na platnu poda
  const isti = z === '#' ? (a, b) => naKarti(S, a, b) && polje(S, a, b) === '#' && !!znano[indeks(S, a, b)] : z === 'b' ? (a, b) => polje(S, a, b) === 'b' : (a, b) => cvrsto(polje(S, a, b));
  const m = (isti(x + 1, y) ? 1 : 0) | (isti(x, y + 1) ? 2 : 0) | (isti(x - 1, y) ? 4 : 0) | (isti(x, y - 1) ? 8 : 0), v = sum(x, y, 11) * 4 | 0;
  const kljuc = z + m + ',' + v + ',' + tama;
  let k = predmeti.get(kljuc);
  if (!k) {
    k = novoPlatno(PW * PS, PH * PS); const c = k.getContext('2d');
    c.scale(PS, PS); c.translate(PAX, PAY); PREDMET[z](c, m, v);
    if (tama) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = tama / RAZINA; c.fillStyle = TAMA; c.fillRect(0, 0, k.width, k.height); }
    predmeti.set(kljuc, k);
  }
  return k;
}

/* ---------- svjetlo i mrak ---------- */
/* Za svako polje: tama (0 osvijetljeno, 1 nikad viđeno) i topli ili hladni sjaj. Mijenja se postupno, pa svjetlo klizi za likom. */
const BOJE_SVJETLA = { svjetiljka: [255, 176, 84], vatra: [255, 122, 40], lampa: [168, 214, 120] };
const MRAK = { najsvjetlije: .1, vidljivo: .74, zapamceno: .87 };   // tama osvijetljenog polja, viđenog u mraku i onoga koje se samo pamti
const treperi = (t, k) => .84 + .1 * Math.sin(t * 9 + k * 5) + .06 * Math.sin(t * 23 + k * 11);
/* stara lampa: uglavnom mirna, povremeno zatreperi */
const trzaLampa = (t, k) => { const f = (t * .31 + k * .37) % 1; return f > .9 ? .45 + .55 * Math.abs(Math.sin(t * 38 + k)) : .97 + .03 * Math.sin(t * 13 + k); };
const jacinaIzvora = (iz, t) => iz.vrsta === 'vatra' ? treperi(t, iz.x + iz.y) : iz.vrsta === 'lampa' ? trzaLampa(t, iz.x * 3 + iz.y) : 1 + .025 * Math.sin(t * 8 + iz.x);
let SV = null;
const maskaT = novoPlatno(1, 1), maskaB = novoPlatno(1, 1);

function osvijetli(S, V, dt) {
  const n = S.polja.length, w = S.sirina, h = S.visina, sn = V.snimka;
  const novo = !SV || SV.S !== S.polja;
  if (novo) {
    for (const m of [maskaT, maskaB]) { m.width = w; m.height = h; }
    SV = { S: S.polja, tama: new Float32Array(n).fill(1), boja: new Float32Array(n * 3), T: new Float32Array(n), B: new Float32Array(n * 3), L: new Float32Array(n) };
  }
  const { tama, boja, T, B, L } = SV, vid = sn.vid, zid = i => POLJA[S.polja[i]].neprozirno;
  L.fill(S.rasvjeta); B.fill(0);
  for (const iz of sn.izvori) {
    const f = jacinaIzvora(iz, V.t), [r, g, b] = BOJE_SVJETLA[iz.vrsta], m = iz.mapa;
    for (let i = 0; i < n; i++) if (m[i] && vid[i]) { const v = m[i] * f; L[i] += v; B[i * 3] += r * v; B[i * 3 + 1] += g * v; B[i * 3 + 2] += b * v; }
  }
  for (let i = 0; i < n; i++) if (vid[i] && zid(i)) {                                        // zid uzima svjetlo s poda koji se uz njega vidi
    let naj = -1, v = S.rasvjeta;
    for (const [dx, dy] of SMJEROVI) { const x = i % w + dx, y = (i / w | 0) + dy, j = y * w + x; if (naKarti(S, x, y) && vid[j] && !zid(j) && L[j] > v) { v = L[j]; naj = j; } }
    L[i] = v; if (naj >= 0) for (let c = 0; c < 3; c++) B[i * 3 + c] = B[naj * 3 + c];
  }
  const k = novo || !dt ? 1 : 1 - Math.exp(-dt / 70), ct = maskaT.getContext('2d'), cb = maskaB.getContext('2d');
  const it = SV.it || (SV.it = ct.createImageData(w, h)), ib = SV.ib || (SV.ib = cb.createImageData(w, h));
  for (let i = 0; i < n; i++) {
    T[i] = vid[i] ? MRAK.najsvjetlije + (MRAK.vidljivo - MRAK.najsvjetlije) * Math.pow(1 - Math.min(1, L[i]), 1.4) : V.znano[i] ? MRAK.zapamceno : 1;
    tama[i] += (T[i] - tama[i]) * k;
    /* ispod zida maska je tamna, da svjetlo ne curi u susjednu prostoriju; stražnji zidovi uzimaju pravu vrijednost */
    const ispod = i % w && i >= w && S.polja[i] !== 'o' && zid(i), a = ispod ? Math.max(tama[i], .82) : tama[i];
    it.data[i * 4] = 6; it.data[i * 4 + 1] = 8; it.data[i * 4 + 2] = 10; it.data[i * 4 + 3] = a * 255;
    const jace = .2 / Math.max(1, L[i] * 1.1);                                               // više izvora mijenja boju, ali ne pregara sliku
    for (let c = 0; c < 3; c++) { boja[i * 3 + c] += (B[i * 3 + c] * jace - boja[i * 3 + c]) * k; ib.data[i * 4 + c] = boja[i * 3 + c] * (ispod ? .2 : 1); }
    ib.data[i * 4 + 3] = 255;
  }
  ct.putImageData(it, 0, 0); cb.putImageData(ib, 0, 0);
}
const razina = t => Math.round(Math.max(0, Math.min(1, t)) * RAZINA);

/* maska polja razvučena preko poda; glatko prelijevanje daje meki rub svjetla */
function maskaPoda(S, m) {
  const w = S.sirina, h = S.visina;
  cx.save(); trag(cx, [iso(.5, .5), iso(w - .5, .5), iso(w - .5, h - .5), iso(.5, h - .5)]); cx.closePath(); cx.clip();
  cx.transform(PX, PY, -PX, PY, 0, 0); cx.imageSmoothingEnabled = true; cx.drawImage(m, -.5, -.5, w, h); cx.restore();
}
/* isto za dva visoka stražnja zida: red, odnosno stupac maske razvučen po visini */
function maskaZidova(S, m, vrh) {
  const w = S.sirina, h = S.visina, [ax, ay] = iso(0, .5, ZAD_V), [bx, by] = iso(.5, 0, ZAD_V);
  for (const s of [0, 1]) {
    cx.save();
    if (s) { trag(cx, [iso(.5, .5), iso(.5, h - .5), iso(.5, h - .5, ZAD_V), ...(vrh ? [iso(-.5, h - .5, ZAD_V), iso(-.5, -.5, ZAD_V)] : []), iso(.5, .5, ZAD_V)]); cx.closePath(); cx.clip(); cx.transform(0, 1, -PX, PY, bx, by); cx.drawImage(m, 0, 0, 1, h, -50, -.5, ZAD_V + 51, h); }
    else { trag(cx, [iso(.5, .5), iso(w - .5, .5), iso(w - .5, .5, ZAD_V), ...(vrh ? [iso(w - .5, -.5, ZAD_V), iso(-.5, -.5, ZAD_V)] : []), iso(.5, .5, ZAD_V)]); cx.closePath(); cx.clip(); cx.transform(PX, PY, 0, 1, ax, ay); cx.drawImage(m, 0, 0, w, 1, -.5, -50, w, ZAD_V + 51); }
    cx.restore();
  }
}
/* sjaj oko samog izvora, u zraku */
const SJAJ = {};
for (const [k, [r, g, b]] of Object.entries(BOJE_SVJETLA)) {
  const p = SJAJ[k] = novoPlatno(128, 128), c = p.getContext('2d'), q = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, `rgba(${r},${g},${b},.55)`); q.addColorStop(.3, `rgba(${r},${g},${b},.2)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`);
  c.fillStyle = q; c.fillRect(0, 0, 128, 128);
}
function sjaj(vrsta, X, Y, r, a) {
  cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = Math.min(1, a); cx.drawImage(SJAJ[vrsta], X - r, Y - r, r * 2, r * 2);
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}
function plamen(x, y, t) {
  const [a, b] = iso(x, y, 27), c = cx, k = x * 3 + y;
  const jezik = (dx, w, h, boja) => {
    const n = Math.sin(t * 7 + k + dx) * 4, v = h * (.85 + .15 * Math.sin(t * 11 + dx * 2 + k));
    c.beginPath(); c.moveTo(a + dx - w, b); c.quadraticCurveTo(a + dx - w, b - v * .55, a + dx + n, b - v); c.quadraticCurveTo(a + dx + w, b - v * .5, a + dx + w, b);
    c.quadraticCurveTo(a + dx, b + 4, a + dx - w, b); c.fillStyle = boja; c.fill();
  };
  jezik(0, 10, 34, '#d8491f'); jezik(-5, 6, 23, '#f0762a'); jezik(5, 6, 26, '#f0762a'); jezik(0, 6, 22, '#ffb045'); jezik(1, 3.5, 13, '#fff0c4');
  for (let i = 0; i < 4; i++) {                                                           // iskre
    const f = (t * .55 + i * .27 + k * .13) % 1;
    c.globalAlpha = 1 - f; kut(c, '#ffc46a', a + Math.sin(f * 7 + i * 2) * 9 - 1, b - 22 - f * 46, 2, 2);
  }
  c.globalAlpha = 1;
}

/* ---------- oznake ---------- */
const BOJA_SANSE = s => s >= 65 ? '#a9c078' : s >= 35 ? '#ffb45a' : '#e0704a';
const TOPLA = '#ffb45a', CRVENA = '#e0704a';
/* štitić: pola ili pun */
function stitic(x, y, puni) {
  const p = new Path2D('M0-9L8-6V1Q7 8 0 11Q-7 8-8 1V-6Z');
  cx.save(); cx.translate(x, y); cx.fillStyle = '#3a3b33'; cx.fill(p);
  cx.save(); cx.clip(p); kut(cx, '#dfe6c8', -9, -10, puni ? 18 : 9, 22); cx.restore();
  cx.lineWidth = 2; cx.strokeStyle = OBRIS; cx.stroke(p); cx.restore();
}
function plocica(tekst, x, y, boja) {
  cx.font = `600 16px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const w = cx.measureText(tekst).width + 16;
  x = Math.max(w / 2 + 4, Math.min(SW - w / 2 - 4, x));
  kut(cx, '#0d0e0ceb', x - w / 2, y - 13, w, 26); kut(cx, boja, x - w / 2, y + 11, w, 2);
  cx.fillStyle = '#f0ebdc'; cx.fillText(tekst, x, y);
}
function napisi(t, x, y, boja, vel, debljina) {
  cx.font = `600 ${vel}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = debljina; cx.lineJoin = 'round';
  cx.strokeStyle = '#0d0e0c'; cx.strokeText(t, x, y); cx.fillStyle = boja; cx.fillText(t, x, y);
}
/* uglovi oko polja */
function okvir(x, y, b, r = .46) {
  const k = .2;
  cx.lineCap = cx.lineJoin = 'round';
  for (const [w, boja] of [[5, '#0d0e0c99'], [2.8, b]]) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    trag(cx, [iso(x + sx * r, y + sy * (r - k)), iso(x + sx * r, y + sy * r), iso(x + sx * (r - k), y + sy * r)]);
    cx.strokeStyle = boja; cx.lineWidth = w; cx.stroke();
  }
}
/* doseg se izračuna jednom po novom D */
let doseg = { D: null };
function podrucje(S, V) {
  if (doseg.D !== V.D || doseg.ab !== V.ab) {
    const u = new Set(), w = S.sirina, f = new Path2D(), p = new Path2D();
    V.D.d.forEach((c, i) => { if (c <= V.ab) u.add(i); });
    for (const i of u) {
      const x = i % w, y = i / w | 0, A = iso(x - .5, y - .5), B = iso(x + .5, y - .5), C = iso(x + .5, y + .5), E = iso(x - .5, y + .5);
      f.moveTo(...A); f.lineTo(...B); f.lineTo(...C); f.lineTo(...E); f.closePath();
      for (const [j, a, b] of [[i - w, A, B], [i + w, E, C], [i - 1, A, E], [i + 1, B, C]]) if (!u.has(j)) { p.moveTo(...a); p.lineTo(...b); }
    }
    doseg = { D: V.D, ab: V.ab, f, p };
  }
  cx.fillStyle = '#a9c07826'; cx.fill(doseg.f); cx.lineCap = 'round';
  cx.strokeStyle = '#a9c07850'; cx.lineWidth = 6; cx.stroke(doseg.p); cx.strokeStyle = '#cfe0a4'; cx.lineWidth = 2; cx.stroke(doseg.p);
}

/* smjer na karti pretvoren u okretanje lika i nagib oružja na zaslonu */
function stav(smjer) {
  const dx = Math.cos(smjer), dy = Math.sin(smjer), a = (dx - dy) * PX, b = (dx + dy) * PY;
  return { a, b, lijevo: a < -1, kut: Math.max(-.6, Math.min(.6, Math.atan2(b, Math.abs(a) + 12))) };
}
const POM = novoPlatno(1, 1), pomC = POM.getContext('2d'), POM_W = 180, POM_H = 130, POM_X = 90, POM_Y = 95;
function crtajBice(o, l, t, tama) {
  const c = pomC, [a, b] = iso(l.x, l.y), q = Math.min(3, kam.z * DP), PWq = Math.ceil(POM_W * q), PHq = Math.ceil(POM_H * q), s = stav(l.smjer), n = Math.hypot(s.a, s.b) || 1, pao = l.zdravlje <= 0, izg = izgled(o);
  if (POM.width !== PWq || POM.height !== PHq) { POM.width = PWq; POM.height = PHq; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PWq, PHq);
  c.setTransform(q, 0, 0, q, POM_X * q, POM_Y * q); c.save();
  if (pao) { c.fillStyle = izg.krv; c.beginPath(); c.ellipse(0, 2, 27, 13, .1, 0, TAU); c.ellipse(20, 10, 8, 4, 0, 0, TAU); c.fill(); }
  else { c.fillStyle = '#00000060'; c.beginPath(); c.ellipse(1, 0, izg.sirina + 3, 5 + izg.sirina * .25, 0, 0, TAU); c.fill(); }
  c.translate(s.a / n * l.trzaj, s.b / n * l.trzaj);
  if (s.lijevo) c.scale(-1, 1);
  if (pao) { if (o.vrsta === 'puzavac') { c.translate(0, -6); c.scale(1, -.75); c.translate(0, 14); } else { c.translate(20, 4); c.rotate(-1.45); } }
  if (l.bljesak > .3) BLJESAK = l.bljesak > .65 ? '#fff3dc' : '#ff9a70';
  nacrtajLik(c, o, { t: pao ? 0 : t + o.id.length + o.id.charCodeAt(1), hod: pao ? 0 : l.hod, kut: s.kut, svijetli: !!l.svjetiljka });
  BLJESAK = null; c.restore();
  if (tama > .03) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = tama; kut(c, TAMA, 0, 0, PWq, PHq); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  cx.drawImage(POM, 0, 0, PWq, PHq, a - POM_X, b - POM_Y, PWq / q, PHq / q);
  if (l.svjetiljka && !pao) sjaj('svjetiljka', a + (s.lijevo ? -8 : 8), b - 46, 24, .8);
}

/* krug zadanog radijusa u poljima, za domet buke */
function krug(x, y, r, boja, a, crte = []) {
  const [X, Y] = iso(x, y), q = r * Math.SQRT2;
  cx.globalAlpha = a; cx.strokeStyle = boja; cx.lineWidth = 2.4; cx.setLineDash(crte); cx.beginPath(); cx.ellipse(X, Y, q * PX, q * PY, 0, 0, TAU); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1;
}
/* oko: na straži */
function oko(x, y) {
  cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(x - 9, y); cx.quadraticCurveTo(x, y - 9, x + 9, y); cx.quadraticCurveTo(x, y + 9, x - 9, y); cx.closePath();
  cx.fillStyle = '#0d0e0c'; cx.fill(); cx.strokeStyle = '#0d0e0c'; cx.lineWidth = 5; cx.stroke(); cx.strokeStyle = '#cfe0a4'; cx.lineWidth = 2; cx.stroke();
  cx.fillStyle = '#cfe0a4'; cx.beginPath(); cx.arc(x, y, 2.8, 0, TAU); cx.fill();
}
/* V je ono što se prikazuje: vrijeme t, likovi (položaji i zdravlje u animaciji), odabran, D i ab za doseg, plan, oznake (ponuđena polja), mete, sumovi, efekti,
   snimka (što se vidi i odakle svijetli) i znano (što je ikad viđeno) */
function crtaj(S, V) {
  osvijetli(S, V, V.dt);
  const w = S.sirina, h = S.visina, z = kam.z * DP;
  cx.setTransform(DP, 0, 0, DP, 0, 0); kut(cx, PRAZNINA, 0, 0, SW, SH);
  cx.setTransform(z, 0, 0, z, Math.round((SW / 2 - kam.x * kam.z) * DP), Math.round((SH / 2 - kam.y * kam.z) * DP));
  cx.drawImage(TLO, tloX, tloY, TLO.width / tloS, TLO.height / tloS);
  maskaZidova(S, maskaT, true); maskaPoda(S, maskaT);
  cx.globalCompositeOperation = 'lighter'; maskaPoda(S, maskaB); maskaZidova(S, maskaB, false); cx.globalCompositeOperation = 'source-over';
  const { tama } = SV, polje1 = l => Math.round(l.y) * w + Math.round(l.x);
  const vidi = q => !q.o.vrsta || V.snimka.vid[polje1(q.l)];
  if (V.D) podrucje(S, V);
  const P = V.plan, bojaP = P && P.moze ? TOPLA : CRVENA, bira = osoba(S, V.odabran), lb = V.likovi[V.odabran];
  if (P && P.tip !== 'napad' && P.put.length) {
    const put = [bira, ...P.put].map(k => iso(k.x, k.y));
    cx.lineJoin = 'round'; crta(cx, put, '#0d0e0cb0', 7); crta(cx, put, bojaP, 3);
  }
  if (P) okvir(P.x, P.y, bojaP);
  for (const q of V.oznake) okvir(q.x, q.y, TOPLA);
  if (P && P.oruzje && P.oruzje.buka) krug(bira.x, bira.y, P.oruzje.buka, '#cfe0a4', .5, [3, 9]);
  for (const e of V.efekti) if (e.val) krug(e.x, e.y, e.val * Math.sqrt(e.k), '#cfe0a4', (1 - e.k) * .8);
  if (lb.zdravlje > 0) {
    const [a, b] = iso(lb.x, lb.y);
    cx.strokeStyle = '#0d0e0c99'; cx.lineWidth = 6; cx.beginPath(); cx.ellipse(a, b, 23, 14, 0, 0, TAU); cx.stroke(); cx.strokeStyle = TOPLA; cx.lineWidth = 3; cx.stroke();
  }

  /* predmeti i likovi od stražnjih prema prednjima */
  const svi = [...S.ljudi, ...S.neprijatelji].map(o => ({ o, l: V.likovi[o.id] })).filter(q => q.l.zdravlje > 0 ? vidi(q) : V.znano[polje1(q.l)]), poRedu = new Map();
  for (const q of svi) {
    if (q.l.zdravlje <= 0) { crtajBice(q.o, q.l, 0, tama[polje1(q.l)]); continue; }
    const s = Math.round(q.l.x + q.l.y); if (!poRedu.has(s)) poRedu.set(s, []); poRedu.get(s).push(q);
  }
  /* stup koji nekoga zaklanja postaje proziran */
  const prozirni = new Set();
  for (const { l } of svi) if (l.zdravlje > 0) for (const [a, b] of [[1, 0], [0, 1], [1, 1]]) {
    const x = Math.round(l.x) + a, y = Math.round(l.y) + b;
    if (polje(S, x, y) === 'o') prozirni.add(y * w + x);
  }
  const kutovi = [[0, 0], [SW, 0], [0, SH], [SW, SH]].map(p => saZaslona(...p)), zbroj = kutovi.map(p => p[0] + p[1]), raz = kutovi.map(p => p[0] - p[1]);
  const s0 = Math.max(0, Math.floor(Math.min(...zbroj)) - 1), s1 = Math.min(w + h - 2, Math.ceil(Math.max(...zbroj)) + 5), d0 = Math.min(...raz) - 2, d1 = Math.max(...raz) + 2;
  for (let s = s0; s <= s1; s++) {
    for (let x = Math.max(0, s - h + 1); x <= Math.min(w - 1, s); x++) {
      const y = s - x; if (x - y < d0 || x - y > d1) continue;
      const i = y * w + x; if (tama[i] > .97) continue;                                     // nikad viđeno
      const k = predmet(S, x, y, razina(tama[i]), V.znano); if (!k) continue;
      const [a, b] = iso(x, y);
      if (prozirni.has(y * w + x)) cx.globalAlpha = .38;
      cx.drawImage(k, a - PAX, b - PAY, PW, PH); cx.globalAlpha = 1;
      if (V.snimka.vid[i]) {
        if (S.polja[i] === 'v') { plamen(x, y, V.t); sjaj('vatra', a, b - 42, 74, treperi(V.t, x + y)); }
        else if (S.polja[i] === 'l') sjaj('lampa', a, b - 54, 56, trzaLampa(V.t, x * 3 + y));
      }
    }
    for (const q of (poRedu.get(s) || []).sort((a, b) => a.l.y - b.l.y)) crtajBice(q.o, q.l, V.t, Math.min(q.o.vrsta ? .6 : .45, tama[polje1(q.l)]));
  }
  if (P && P.tip === 'napad') {
    const a = P.linija || { od: bira, do: P }, A = iso(a.od.x, a.od.y, 28), B = iso(a.do.x, a.do.y, 16);
    crta(cx, [A, B], bojaP + '55', 6); cx.setLineDash([7, 6]); crta(cx, [A, B], bojaP, 2.2); cx.setLineDash([]);
  }
  if (P && P.tip === 'kreni' && P.moze) for (const [dx, dy] of SMJEROVI.slice(0, 4)) {
    if (!V.znano[(P.y + dy) * w + P.x + dx]) continue;
    const q = POLJA[polje(S, P.x + dx, P.y + dy)].zaklon;
    if (q) stitic(...iso(P.x + dx * .52, P.y + dy * .52, 14), q === 'puni');
  }
  for (const e of V.efekti) if (e.do) {                                          // trag metka i plamen iz cijevi
    const A = iso(e.od.x, e.od.y, 29), B = iso(e.do.x, e.do.y, 16), n = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    const u = [(B[0] - A[0]) / n, (B[1] - A[1]) / n], M = [A[0] + u[0] * 24, A[1] + u[1] * 24], k = e.k * .7;
    cx.globalAlpha = 1 - e.k;
    const R = [M[0] + (B[0] - M[0]) * k, M[1] + (B[1] - M[1]) * k];
    crta(cx, [R, B], '#ffb45a66', 7); crta(cx, [R, B], '#fff0c4', 2.6);
    cx.fillStyle = '#ffb45a'; cx.beginPath(); cx.arc(...M, 11 * (1 - e.k), 0, TAU); cx.fill(); cx.fillStyle = '#fff0c4'; cx.beginPath(); cx.arc(...M, 6 * (1 - e.k), 0, TAU); cx.fill();
    for (let i = 0; i < 6; i++) { const f = i * 1.05 + 2; kut(cx, e.pogodak ? '#ff8a4a' : '#cfcab4', B[0] + Math.cos(f) * e.k * 20 - 1.5, B[1] + Math.sin(f) * e.k * 13 - 1.5, 3, 3); }
    cx.globalAlpha = 1;
  }

  /* natpisi u točkama zaslona, da se čitaju pri svakom povećanju */
  cx.setTransform(DP, 0, 0, DP, 0, 0);
  for (const { o, l } of svi) {
    if (l.zdravlje <= 0) {
      if (l.krvari > 0) { const [x, y] = naZaslon(l.x, l.y, 26); napisi(`${podaciBica(o).ime} krvari: ${l.krvari}`, x, y, '#ff8a66', 15, 4); }
      continue;
    }
    const p = podaciBica(o), [x, y] = naZaslon(l.x, l.y, visinaLika(o));
    if (o.vrsta) {
      const s = Math.max(30, 36 * kam.z);
      kut(cx, '#0d0e0c', x - s / 2 - 1.5, y - 8.5, s + 3, 8); kut(cx, '#4a2a20', x - s / 2, y - 7, s, 5); kut(cx, CRVENA, x - s / 2, y - 7, s * l.zdravlje / p.zdravlje, 5);
    } else napisi(p.ime, x, y - 7, o.id === V.odabran ? '#ffc47a' : '#f0ebdc', 14, 4);
    if (l.straza) oko(x, y - 24);
  }
  for (const q of V.sumovi) {                                                         // nešto se čulo: upitnik koji pulsira, uz rub ako je izvan zaslona
    const [a, b] = naZaslon(q.x, q.y), x = Math.max(26, Math.min(SW - 26, a)), y = Math.max(84, Math.min(SH - 150, b)), f = (V.t * .7) % 1;
    const boja = q.vrsta === 'lom' ? '#ff8a66' : '#cfe0a4';
    cx.strokeStyle = boja; cx.lineWidth = 2; cx.globalAlpha = 1 - f; cx.beginPath(); cx.ellipse(x, y, 12 + f * 22, 8 + f * 14, 0, 0, TAU); cx.stroke(); cx.globalAlpha = 1;
    napisi(q.vrsta === 'lom' ? '!' : '?', x, y, boja, 24, 5);
  }
  const iznad = (p, v, t, b) => { const [x, y] = naZaslon(p.x, p.y, v); plocica(t, x, y - 24, b); };
  for (const m of V.mete) if (m.sansa && m.razlog !== 'daleko za nož' && !(P && P.meta === m.meta)) iznad(m, m.visina, `${m.sansa} %`, BOJA_SANSE(m.sansa));
  if (P && P.tip === 'napad') { if (P.sansa && P.razlog !== 'daleko za nož') iznad(P, P.visina || 62, P.lampa ? `${P.sansa} %` : `${P.sansa} %, šteta ${P.steta.join('–')}`, BOJA_SANSE(P.sansa)); }
  else if (P && P.cijena < Infinity) { const [x, y] = naZaslon(P.x, P.y); plocica(`${zarez(P.cijena)} AB`, x, y + 20 * kam.z + 17, bojaP); }   // ispod polja, da ne prekrije likove
  for (const e of V.efekti) if (e.tekst) {
    const [x, y] = naZaslon(e.x, e.y, 58);
    cx.globalAlpha = Math.min(1, (1 - e.k) * 2.5); napisi(e.tekst, x, y - 10 - e.k * 28, e.boja, 22, 5); cx.globalAlpha = 1;
  }
}
