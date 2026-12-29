'use strict';
/* Preživjeli i čudovišta u kosom pogledu. Ishodište je među stopalima, lik gleda udesno, čovjek je visok oko 48 točaka. */

const TAU = Math.PI * 2, OBRIS = '#14150f';
let BLJESAK = null;                              // kad je zadano, cijeli lik je te boje (pogodak)

function sjenci(h, k) {
  const v = parseInt(h.slice(1), 16), f = q => { const s = v >> q & 255; return Math.round(k < 0 ? s * (1 + k) : s + (255 - s) * k); };
  return `rgb(${f(16)},${f(8)},${f(0)})`;
}
function trag(c, p) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); }
function rub(c, w, b = OBRIS) { if (w) { c.lineJoin = 'round'; c.strokeStyle = b; c.lineWidth = w; c.stroke(); } }
function mnogokut(c, p, b, w = 1.6) { trag(c, p); c.closePath(); c.fillStyle = BLJESAK || b; c.fill(); rub(c, w); }
function elipsa(c, x, y, a, b, f, w = 1.6, kut = 0) { c.beginPath(); c.ellipse(x, y, a, b, kut, 0, TAU); c.fillStyle = BLJESAK || f; c.fill(); rub(c, w); }
function zaobljen(c, x, y, w, h, r, f, l = 1.6) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = BLJESAK || f; c.fill(); rub(c, l); }
/* ud je debela linija s obrisom */
function ud(c, p, w, f) {
  c.lineCap = c.lineJoin = 'round';
  trag(c, p); c.strokeStyle = OBRIS; c.lineWidth = w + 2.6; c.stroke();
  trag(c, p); c.strokeStyle = BLJESAK || f; c.lineWidth = w; c.stroke();
}
const detalj = (c, b, f) => { if (!BLJESAK) { c.fillStyle = b; f(); } };

/* kaput, svjetliji dio, hlače, koža, kosa */
const ODJECA = {
  kata:  { a: '#4f6b57', b: '#6d8a70', h: '#39423a', koza: '#d9a47c', kosa: '#3a2419' },
  ive: { a: '#7d4527', b: '#a8623a', h: '#3d3a33', koza: '#b9825a', kosa: '#20201c' },
  moira: { a: '#a89f86', b: '#d5ccb0', h: '#5a574c', koza: '#e6b691', kosa: '#8c3f24' },
  ante:  { a: '#465566', b: '#66788c', h: '#36393d', koza: '#c48f68', kosa: '#6b6257' },
  vid:   { a: '#6e6038', b: '#9a8850', h: '#3a3a40', koza: '#d6a882', kosa: '#a9a294' },
  petra: { a: '#6d4460', b: '#96648a', h: '#35323a', koza: '#e0b08a', kosa: '#d8b56a' },
  luka:  { a: '#8a6a1c', b: '#c9a02e', h: '#33342d', koza: '#c99a72', kosa: '#4a2d1c' },
  nina:  { a: '#3f6d6a', b: '#5f9691', h: '#3a3d38', koza: '#c68e66', kosa: '#1d1a18' },
  josip: { a: '#6b4c34', b: '#93704e', h: '#3b3a34', koza: '#dcae88', kosa: '#8a8172' },
  marta: { a: '#57477a', b: '#7c69a6', h: '#36343c', koza: '#e3b592', kosa: '#5a3320' },
};

function glava(c, id, svijetli = true) {
  const O = ODJECA[id];
  if (id === 'moira' || id === 'marta') mnogokut(c, [[-5, -4], [-10, -3], [-12, 3], [-10, 9], [-7, 5], [-4, 5]], O.kosa);          // rep
  elipsa(c, .6, .4, 6.3, 6.8, O.koza);
  detalj(c, '#00000022', () => { c.beginPath(); c.ellipse(-1.5, 2.5, 4.5, 4.3, 0, 0, TAU); c.fill(); });
  detalj(c, '#1b1512', () => { c.fillRect(2.1, -.6, 1.5, 2); c.fillRect(5.2, -.6, 1.2, 2); });
  if (id === 'ive') {                                                                                    // brada i marama
    mnogokut(c, [[-4, 2], [1, 3], [6.5, 2.5], [6, 7], [2, 9], [-3, 7]], O.kosa, 1.3);
    c.beginPath(); c.arc(0, -1, 7.2, Math.PI * .85, TAU - .05); c.closePath(); c.fillStyle = BLJESAK || '#b5482c'; c.fill(); rub(c, 1.5);
    ud(c, [[-6.5, 0], [-11, 3]], 2, '#b5482c');
  } else if (id === 'kata') {                                                                              // kapuljača
    mnogokut(c, [[3, -9], [-4, -9], [-9, -4], [-9, 5], [-5, 9], [-2, 6], [-3, 0], [0, -4], [7, -4.5]], O.a);
    mnogokut(c, [[-2, 3.5], [7, 2.8], [6, 7], [1, 8.5]], O.b, 1.2);
  } else if (id === 'ante') {                                                                              // kaciga i brkovi
    ud(c, [[2, 4], [6, 4]], 2, O.kosa);
    c.beginPath(); c.arc(0, -1.5, 8, Math.PI * .95, TAU + .05); c.closePath(); c.fillStyle = BLJESAK || '#c9973c'; c.fill(); rub(c, 1.5);
    zaobljen(c, -8.5, -2.8, 18, 2.6, 1.2, '#a87a2c', 1.2);
  } else if (id === 'vid') {                                                                               // proćelav, sijeda kosa sa strane i naočale
    mnogokut(c, [[-6.5, -3], [-3, -2], [-2.5, 3], [-6, 5]], O.kosa, 1.2);
    for (const x of [2.8, 6]) { c.beginPath(); c.arc(x, .3, 1.9, 0, TAU); c.fillStyle = BLJESAK || '#d9ecec'; c.fill(); rub(c, 1.1); }
  } else if (id === 'petra' || id === 'nina') {                                                            // kratka kosa ili punđa
    if (id === 'nina') elipsa(c, -6, -6, 3.6, 3.4, O.kosa, 1.4);
    c.beginPath(); c.arc(-.4, -1, 7.4, Math.PI * .72, TAU - .1); c.quadraticCurveTo(3, -3.6, -1.5, -2.6); c.quadraticCurveTo(-3, 0, -3, 5.5); c.closePath();
    c.fillStyle = BLJESAK || O.kosa; c.fill(); rub(c, 1.4);
  } else if (id === 'luka') {                                                                              // vatrogasna kaciga
    c.beginPath(); c.arc(0, -1.5, 8.2, Math.PI * .95, TAU + .05); c.closePath(); c.fillStyle = BLJESAK || '#b5402c'; c.fill(); rub(c, 1.5);
    mnogokut(c, [[-12, 1], [-8, -3], [9.5, -3], [10, -.6], [-7, -.4]], '#8f3020', 1.2);
  } else if (id === 'josip') {                                                                             // kapa i sijeda brada
    mnogokut(c, [[-4, 2], [1, 3.4], [6.5, 3], [5.5, 8.5], [1, 10], [-3, 7.5]], O.kosa, 1.3);
    c.beginPath(); c.arc(0, -1.5, 7.4, Math.PI, TAU); c.closePath(); c.fillStyle = BLJESAK || '#39423a'; c.fill(); rub(c, 1.5); zaobljen(c, 1, -3, 10, 2.4, 1, '#2d342e', 1.1);
  } else {                                                                                                 // kosa i bijela traka
    c.beginPath(); c.arc(-.4, -1, 7.2, Math.PI * .8, TAU - .05); c.quadraticCurveTo(4, -4.5, -.5, -3.2); c.quadraticCurveTo(-3, -2, -3.2, 2); c.closePath();
    c.fillStyle = BLJESAK || O.kosa; c.fill(); rub(c, 1.4);
  }
  zaobljen(c, 3.4, id === 'ante' ? -8 : -6.6, 4.4, 3.8, 1, '#5b5c50', 1.2);                                    // čeona svjetiljka
  detalj(c, svijetli ? '#ffdf9a' : '#77786c', () => { c.beginPath(); c.arc(7.6, id === 'ante' ? -6.1 : -4.7, 1.7, 0, TAU); c.fill(); });
}
function oruzjeLik(c, k) {
  const m = '#3b3d38', s = '#66685d', d = '#6b4a2e';
  if (k === 'pistolj') { zaobljen(c, 1, -2, 9, 3.4, .8, s, 1.2); zaobljen(c, 1, 0, 3.2, 5, .8, d, 1.1); }
  else if (k === 'sacmarica') { zaobljen(c, -8, -1.8, 9, 4.5, 1, d, 1.2); zaobljen(c, 0, -2.5, 16, 3.4, 1, m, 1.2); zaobljen(c, 6, .8, 6, 2.6, 1, '#8a6038', 1.1); }
  else { zaobljen(c, -9, -2, 10, 4.5, 1, d, 1.2); zaobljen(c, 0, -2, 11, 3.8, 1, m, 1.2); zaobljen(c, 10, -1.3, 12, 2, .5, s, 1); zaobljen(c, 3, 1.5, 3, 5, .8, m, 1); }
}
/* P: t vrijeme za disanje, hod 0..1 faza koraka, kut nagib oružja */
function nacrtajCovjeka(c, id, oruzje, P) {
  const O = ODJECA[id], h = P.hod > 0, f = h ? P.hod * TAU : 0, dise = Math.sin(P.t * 2.2);
  const kuk = -20 - (h ? Math.abs(Math.sin(f)) * 1.8 : dise * .5);
  for (const s of [1, 0]) {
    const a = Math.sin(f + s * Math.PI), dig = h ? Math.max(0, Math.cos(f + s * Math.PI)) * 4 : 0, x = (s ? -3.5 : 4) + (h ? a * 6 : 0), y = -3 - dig;
    ud(c, [[s ? -2.5 : 2, kuk], [(s ? -2.5 : 4.5) + (h ? a * 4 : 0), -10 - dig * .6], [x, y]], s ? 5 : 5.6, s ? sjenci(O.h, -.2) : O.h);
    zaobljen(c, x - 3.2, y - 1.5, 8, 4.7, 1.8, '#262319', 1.4);
  }
  c.save(); c.translate(0, kuk);
  if (id === 'ante') { ud(c, [[-10, 4], [-5, -22]], 2.2, '#8a6038'); c.save(); c.translate(-5, -23); c.rotate(.2); zaobljen(c, -6, -4, 12, 7, 1, '#77786c', 1.5); c.restore(); }
  else { zaobljen(c, -12, -15, 8, 14, 2.5, id === 'moira' ? '#c9c1a8' : '#6a5638', 1.5); if (id !== 'moira') zaobljen(c, -12, -18, 8, 4, 2, '#8a7449', 1.3); }
  if (id === 'moira') detalj(c, '#c23b28', () => { c.fillRect(-9.5, -12, 2.4, 7); c.fillRect(-11.8, -9.7, 7, 2.4); });
  mnogokut(c, [[-6.5, -14], [5.5, -14.5], [7, -8], [6, 3], [-6, 3], [-7.5, -7]], O.a);
  mnogokut(c, [[-3.5, -14], [5, -14], [6, -7], [4.5, -3], [-3, -3]], O.b, 1.2);
  detalj(c, OBRIS, () => c.fillRect(-5.8, -1.2, 11.6, 1.6));
  detalj(c, '#00000030', () => c.fillRect(-6.5, -13, 3, 12));
  zaobljen(c, -3, -2, 3.5, 4.4, .8, sjenci(O.a, -.25), 1); zaobljen(c, 1.6, -2, 3.5, 4.4, .8, sjenci(O.a, -.25), 1);
  c.save(); c.translate(1, -20.5 - dise * .3); glava(c, id, P.svijetli); c.restore();
  c.save(); c.translate(4, -9 - dise * .3); c.rotate(P.kut);
  ud(c, [[-7, -2], [-3, 4], [1, 2]], 4, O.a);
  if (oruzje) { c.save(); if (oruzje === 'pistolj') c.translate(7, -1); oruzjeLik(c, oruzje); c.restore(); }
  ud(c, [[-2, -3], [3, 3.5], [8, 1.5]], 3.8, O.b); elipsa(c, 8, 1.3, 2.2, 2, O.koza, 1);
  c.restore(); c.restore();
}

/* Puzavac: nekad čovjek, sad na sve četiri; dugi udovi, izbočena kralježnica, slijep, s previše zubi */
function nacrtajPuzavca(c, P) {
  const h = P.hod > 0, f = P.hod * TAU, d = Math.sin(P.t * 2.6) * .7;
  const noga = (x0, y0, xk, yk, x1, faza, w, b) => {
    const a = h ? Math.sin(f + faza) * 8 : 0, dig = h ? Math.max(0, Math.cos(f + faza)) * 5 : 0;
    ud(c, [[x0, y0 + d], [xk + a * .5, yk - dig], [x1 + a, -2 - dig]], w, b);
    ud(c, [[x1 + a, -2 - dig], [x1 + a + 5, -1 - dig]], w * .55, b);
  };
  const tamna = '#59633f', sred = '#7f8a5f', svijetla = '#a3ab7c';
  noga(-12, -17, -20, -25, -17, Math.PI, 3.8, tamna); noga(8, -18, 13, -27, 14, 0, 3.4, tamna);
  mnogokut(c, [[-19, -13 + d], [-16, -21 + d], [-6, -25 + d], [6, -24 + d], [13, -18 + d], [9, -12 + d], [-4, -13 + d], [-13, -9 + d]], sred, 1.8);
  detalj(c, svijetla, () => { trag(c, [[-15, -19 + d], [-6, -23 + d], [6, -22.5 + d], [10, -18 + d], [-4, -18 + d]]); c.fill(); });
  for (let i = 0; i < 5; i++) mnogokut(c, [[-14 + i * 5, -21 - i % 4 + d], [-12 + i * 5, -26 - i % 4 + d], [-10 + i * 5, -21.5 - i % 4 + d]], svijetla, 1.1);
  if (!BLJESAK) { c.strokeStyle = tamna; c.lineWidth = 1.2; c.beginPath(); for (const x of [-5, -1, 3]) { c.moveTo(x, -19 + d); c.quadraticCurveTo(x + 2, -16 + d, x, -13.5 + d); } c.stroke(); }
  noga(-13, -15, -21, -19, -11, 0, 4.6, sred); noga(8, -16, 16, -23, 20, Math.PI, 4.2, sred);
  elipsa(c, 17, -20 + d, 7, 5.8, svijetla, 1.7, .2);
  mnogokut(c, [[15, -17 + d], [24, -19 + d], [23, -13 + d], [17, -13 + d]], '#4a1712', 1.3);
  detalj(c, '#ece5cb', () => { for (let i = 0; i < 4; i++) { trag(c, [[16 + i * 2, -17 + d], [17.5 + i * 2, -17.3 + d], [17 + i * 2, -14.5 + d]]); c.fill(); } });
  detalj(c, '#e0452c', () => { c.beginPath(); c.arc(19.5, -22 + d, 1.4, 0, TAU); c.arc(15, -22.5 + d, 1.1, 0, TAU); c.fill(); });
}

/* Vrebač: visok i mršav, pognut, gotovo crn, s dugim koštanim kosama umjesto šaka i blijedim očima */
function nacrtajVrebaca(c, P) {
  const h = P.hod > 0, f = P.hod * TAU, d = Math.sin(P.t * 1.5) * .8, kuk = -23 - (h ? Math.abs(Math.sin(f)) * 2 : 0);
  const tamna = '#23262b', sred = '#3a3f46', svijetla = '#59606a', kost = '#cfc7a8';
  for (const s of [1, 0]) {
    const a = h ? Math.sin(f + s * Math.PI) * 8 : 0, dig = h ? Math.max(0, Math.cos(f + s * Math.PI)) * 5 : 0, x = (s ? -6 : 5) + a, b = s ? tamna : sred;
    ud(c, [[-3 + s, kuk], [x + 5, -15 - dig], [x - 2, -8 - dig], [x, -2 - dig]], 3.4, b); ud(c, [[x, -2 - dig], [x + 6, -1 - dig]], 2.2, b);
  }
  const ruka = (x0, y0, k, b) => {
    const z = P.kut * 6;
    ud(c, [[x0, y0], [x0 + 5 * k, y0 + 13], [x0 + 12 * k, y0 + 9 + z]], 3, b);
    mnogokut(c, [[x0 + 11 * k, y0 + 6 + z], [x0 + 15 * k, y0 + 7 + z], [x0 + 24 * k, y0 + 22 + z], [x0 + 12 * k, y0 + 12 + z]], kost, 1.3);
  };
  ruka(0, -44 + d, .55, tamna);
  mnogokut(c, [[-6, kuk + 3], [-9, -34 + d], [-6, -46 + d], [3, -50 + d], [8, -44 + d], [4, -33 + d], [2, kuk + 2]], sred, 1.7);
  detalj(c, svijetla, () => { trag(c, [[-7, -36 + d], [-5, -45 + d], [2, -48 + d], [0, -42 + d], [-4, -34 + d]]); c.fill(); });
  if (!BLJESAK) { c.strokeStyle = tamna; c.lineWidth = 1.2; c.beginPath(); for (const y of [-42, -38, -34]) { c.moveTo(-3, y + d); c.quadraticCurveTo(1, y + 3 + d, 5, y + d); } c.stroke(); }
  for (let i = 0; i < 4; i++) mnogokut(c, [[-6 - i * .8, -46 + i * 5 + d], [-12 - i * .6, -47 + i * 5 + d], [-7.5 - i * .5, -42.5 + i * 5 + d]], svijetla, 1);
  mnogokut(c, [[4, -52 + d], [9, -56 + d], [16, -53 + d], [18, -47 + d], [12, -43 + d], [6, -45 + d]], svijetla, 1.6);
  mnogokut(c, [[11, -46 + d], [18, -47 + d], [15, -42 + d]], '#4a1712', 1);
  detalj(c, '#e8f0c8', () => { c.beginPath(); c.arc(11, -51 + d, 1.6, 0, TAU); c.arc(15.5, -50.5 + d, 1.4, 0, TAU); c.fill(); });
  ruka(3, -44 + d, 1, sred);
}

/* Grmalj: ogroman, širokih leđa, sitne glave, šake kao komadi betona */
function nacrtajGrmalja(c, P) {
  const h = P.hod > 0, f = P.hod * TAU, d = Math.sin(P.t * 1.8) * .9, l = h ? Math.sin(f) * 5 : 0, dig = s => h ? Math.max(0, Math.cos(f + s * Math.PI)) * 4 : 0;
  const tamna = '#5b4436', sred = '#8a6a52', svijetla = '#ad8a6c', beton = '#8d8e7b';
  const ruka = (x, y, b, z) => {
    ud(c, [[x, y], [x + 10, y + 17], [x + 13 + z, y + 27]], 9.5, b);
    mnogokut(c, [[x + 4 + z, y + 24], [x + 15 + z, y + 21], [x + 23 + z, y + 27], [x + 21 + z, y + 37], [x + 9 + z, y + 39], [x + 3 + z, y + 33]], beton, 1.8);
    detalj(c, '#ffffff30', () => { trag(c, [[x + 7 + z, y + 26], [x + 14 + z, y + 23.5], [x + 18 + z, y + 27], [x + 9 + z, y + 30]]); c.fill(); });
  };
  ruka(-4, -49 + d, tamna, -l);
  for (const s of [1, 0]) { const x = (s ? -10 : 7) + (s ? -l : l), y = -4 - dig(s); ud(c, [[s ? -8 : 5, -24], [x + 1, y - 6]], 10, s ? tamna : '#4b4c42'); zaobljen(c, x - 6, y - 3, 14, 7.5, 2.5, '#33342d', 1.6); }
  mnogokut(c, [[-15, -21 + d], [-21, -37 + d], [-17, -53 + d], [-4, -61 + d], [11, -56 + d], [16, -44 + d], [11, -21 + d]], sred, 2);
  detalj(c, svijetla, () => { trag(c, [[-16, -49 + d], [-4, -58 + d], [8, -54 + d], [-2, -49 + d], [-14, -40 + d]]); c.fill(); });
  mnogokut(c, [[-14, -20 + d], [11, -21 + d], [12, -28 + d], [-15, -28 + d]], '#4b4c42', 1.5);                      // ostatak radnog odijela
  ud(c, [[-13, -28 + d], [-3, -57 + d]], 2.6, '#c0623a');
  mnogokut(c, [[-12, -45 + d], [-6, -49 + d], [-4, -41 + d], [-9, -37 + d]], '#7a2f22', 1);                       // stara rana
  mnogokut(c, [[5, -57 + d], [12, -62 + d], [19, -58 + d], [20, -50 + d], [13, -46 + d], [6, -49 + d]], svijetla, 1.7);
  mnogokut(c, [[12, -51 + d], [21, -52 + d], [19, -46 + d], [13, -46 + d]], '#4a1712', 1.2);
  detalj(c, '#ece5cb', () => { c.fillRect(13.5, -51 + d, 2, 2.6); c.fillRect(17, -51.4 + d, 2, 2.6); });
  detalj(c, '#e0452c', () => { c.beginPath(); c.arc(15.5, -55 + d, 1.4, 0, TAU); c.fill(); });
  ruka(2, -50 + d, sred, l + P.kut * 3);
}

/* Štakor: malen, dugačak rep, kreće se u trzajima */
function nacrtajStakora(c, P) {
  const h = P.hod > 0, f = P.hod * TAU, y = h ? -Math.abs(Math.sin(f)) * 3 : Math.sin(P.t * 5) * .3, r = h ? Math.sin(f) * 4 : 0;
  c.lineCap = 'round'; for (const [w, b] of [[4, OBRIS], [2, BLJESAK || '#b0776a']]) { c.strokeStyle = b; c.lineWidth = w; c.beginPath(); c.moveTo(-9, -5 + y); c.quadraticCurveTo(-18, -1, -21, -9 + Math.sin(P.t * 3) * 3); c.stroke(); }
  for (const [x, k] of [[-6, 1], [5, -1]]) ud(c, [[x, -4 + y], [x + r * k, -1]], 2, '#8a5f54');
  elipsa(c, -2, -7 + y, 10, 6, '#5f554c', 1.6); detalj(c, '#7d7165', () => { c.beginPath(); c.ellipse(-3, -9.5 + y, 7, 2.6, 0, 0, TAU); c.fill(); });
  mnogokut(c, [[5, -11 + y], [10, -10 + y], [16, -5 + y], [10, -3 + y], [5, -4 + y]], '#6b6056', 1.4); elipsa(c, 6, -12 + y, 2.6, 2.8, '#b0776a', 1.1);
  detalj(c, '#ff5a3c', () => { c.beginPath(); c.arc(10.5, -7.6 + y, 1.2, 0, TAU); c.fill(); });
  for (const x of [-2, 9]) ud(c, [[x, -3 + y], [x - r * .8, -.5]], 2, '#a3766a');
}
/* Šišmiš: lebdi u visini glave */
function nacrtajSismisa(c, P) {
  const m = Math.sin(P.t * 16), y = -38 + Math.sin(P.t * 3) * 3, k = m * 9;
  for (const s of [-1, 1]) {
    mnogokut(c, [[s * 2, y - 2], [s * 11, y - 8 - k], [s * 23, y - 2 - k * 1.2], [s * 19, y + 3 - k * .6], [s * 13, y + 1 - k * .3], [s * 9, y + 6], [s * 2, y + 4]], s < 0 ? '#3a2f3a' : '#4d3f4c', 1.5);
    if (!BLJESAK) crta1(c, [[s * 3, y], [s * 11, y - 7 - k], [s * 13, y + 1 - k * .3]], '#2a222a', 1);
  }
  elipsa(c, 0, y + 1, 4.6, 6.4, '#5d4b57', 1.5); elipsa(c, 2, y - 6, 4.2, 3.8, '#6d5966', 1.4);
  mnogokut(c, [[-1, y - 8], [-1.5, y - 14], [2, y - 9.5]], '#6d5966', 1.1); mnogokut(c, [[3, y - 9.5], [6, y - 14], [6, y - 7.5]], '#6d5966', 1.1);
  detalj(c, '#ffcf5a', () => { c.beginPath(); c.arc(2, y - 6.5, 1.1, 0, TAU); c.arc(5, y - 6.3, 1, 0, TAU); c.fill(); });
}
const crta1 = (c, p, b, w) => { trag(c, p); c.strokeStyle = b; c.lineWidth = w; c.stroke(); };
/* Pijavica: visi sa stropa, tijelo joj se njiše */
function nacrtajPijavicu(c, P) {
  const n = Math.sin(P.t * 1.3) * 3, d = Math.sin(P.t * 2.5);
  mnogokut(c, [[-4, -74], [4, -74], [7 + n * .5, -52], [9 + n, -34], [5 + n, -23 + d], [-5 + n, -23 + d], [-9 + n, -34], [-7 + n * .5, -52]], '#6a3340', 1.8);
  detalj(c, '#8f4a57', () => { trag(c, [[-3, -72], [0, -72], [-1 + n, -36], [-6 + n, -35], [-5 + n * .5, -52]]); c.fill(); });
  if (!BLJESAK) for (let i = 0; i < 5; i++) crta1(c, [[-6 + n * i / 5, -64 + i * 7], [n * i / 5, -62 + i * 7], [6 + n * i / 5, -64 + i * 7]], '#4a2029', 1.2);
  elipsa(c, n, -23 + d, 6.4, 4, '#2a0f14', 1.6); detalj(c, '#ece5cb', () => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = n + Math.cos(a) * 4.6, y = -23 + d + Math.sin(a) * 2.6; c.fillRect(x - .8, y - 1, 1.7, 2.4); } });
  for (const s of [-1, 0, 1]) ud(c, [[n + s * 4, -21 + d], [n + s * 7 + Math.sin(P.t * 3 + s) * 3, -13], [n + s * 5 + Math.sin(P.t * 2 + s * 2) * 4, -6]], 1.8, '#a35a68');
}
/* Pljuvač: pognut, s vrećom kiseline na grlu */
function nacrtajPljuvaca(c, P) {
  const h = P.hod > 0, f = P.hod * TAU, d = Math.sin(P.t * 2.1) * .8, v = 1 + Math.sin(P.t * 2.1) * .07;
  for (const s of [1, 0]) { const a = h ? Math.sin(f + s * Math.PI) * 7 : 0, g = h ? Math.max(0, Math.cos(f + s * Math.PI)) * 4 : 0, x = (s ? -6 : 3) + a; ud(c, [[s ? -5 : 1, -19], [x + 4, -11 - g], [x, -3 - g], [x + 5, -2 - g]], 4, s ? '#4a5230' : '#66703f'); }
  mnogokut(c, [[-10, -18 + d], [-14, -30 + d], [-8, -39 + d], [3, -38 + d], [7, -27 + d], [3, -17 + d]], '#66703f', 1.8);
  detalj(c, '#87924f', () => { trag(c, [[-12, -29 + d], [-7, -37 + d], [1, -36 + d], [-4, -28 + d]]); c.fill(); });
  for (const [x, y, r] of [[-9, -31, 2.4], [-5, -24, 1.8], [-3, -34, 1.7]]) elipsa(c, x, y + d, r, r, '#c3d94a', 1);
  ud(c, [[2, -30 + d], [8, -23 + d], [12, -26 + d]], 3, '#7a8548');
  elipsa(c, 10, -31 + d, 6.5 * v, 6 * v, '#c3d94a', 1.6); detalj(c, '#eef7a0', () => { c.beginPath(); c.ellipse(8.5, -33 + d, 2.2, 1.6, 0, 0, TAU); c.fill(); });
  mnogokut(c, [[3, -40 + d], [9, -45 + d], [18, -42 + d], [22, -37 + d], [15, -34 + d], [6, -34 + d]], '#7a8548', 1.7); mnogokut(c, [[15, -38 + d], [22, -38 + d], [18, -34 + d]], '#2f3a12', 1);
  detalj(c, '#ffdf5a', () => { c.beginPath(); c.arc(13.5, -40.5 + d, 1.4, 0, TAU); c.fill(); });
}
/* Vrištač: mršav, blijed, s predugom čeljusti */
function nacrtajVristaca(c, P) {
  const h = P.hod > 0, f = P.hod * TAU, d = Math.sin(P.t * 3.2) * .7, z = 3 + Math.max(0, Math.sin(P.t * 1.1)) * 3;
  for (const s of [1, 0]) { const a = h ? Math.sin(f + s * Math.PI) * 7 : 0, g = h ? Math.max(0, Math.cos(f + s * Math.PI)) * 4 : 0, x = (s ? -3 : 3) + a; ud(c, [[s ? -2 : 1, -23], [x + 1, -12 - g], [x, -3 - g], [x + 4, -2 - g]], 3, s ? '#8d8878' : '#b5af9a'); }
  ud(c, [[-3, -39 + d], [-9, -31 + d], [-6, -24 + d]], 2.6, '#8d8878');
  mnogokut(c, [[-5, -21 + d], [-6, -33 + d], [-5, -42 + d], [4, -42 + d], [5, -32 + d], [4, -21 + d]], '#a8a28c', 1.6);
  if (!BLJESAK) for (const y of [-37, -33, -29]) crta1(c, [[-3, y + d], [3, y + 1 + d]], '#726d5e', 1.2);
  mnogokut(c, [[-6, -24 + d], [5, -24 + d], [7, -15 + d], [2, -18 + d], [-2, -14 + d], [-7, -17 + d]], '#4d4a55', 1.4);
  ud(c, [[4, -39 + d], [10, -33 + d], [9, -26 + d]], 2.6, '#b5af9a');
  mnogokut(c, [[-3, -44 + d], [-4, -54 + d], [3, -59 + d], [10, -56 + d], [11, -49 + d], [8, -46 + d], [2, -44 + d]], '#c9c3ad', 1.6);
  mnogokut(c, [[2, -47 + d], [10, -49 + d], [10, -43 + z + d], [6, -40 + z + d], [2, -42 + z + d]], '#4a1712', 1.4);
  detalj(c, '#1b1512', () => { c.beginPath(); c.ellipse(4, -52 + d, 1.8, 2.3, 0, 0, TAU); c.ellipse(9, -52 + d, 1.4, 2, 0, 0, TAU); c.fill(); });
}
/* Nadutak: napuhan plinom, svijetli iznutra */
function nacrtajNadutka(c, P) {
  const h = P.hod > 0, f = P.hod * TAU, d = Math.sin(P.t * 1.6), v = 1 + d * .04, l = h ? Math.sin(f) * 4 : 0;
  for (const s of [1, 0]) { const x = (s ? -8 : 6) + (s ? -l : l); ud(c, [[s ? -6 : 4, -14], [x, -4]], 6.5, s ? '#54463c' : '#6d5b4d'); elipsa(c, x + 2, -3, 6, 3.4, '#54463c', 1.4); }
  ud(c, [[-12, -34], [-19, -26], [-17, -18]], 4, '#6d5b4d');
  elipsa(c, 0, -28, 18 * v, 17 * v, '#8a7560', 2); detalj(c, '#a89078', () => { c.beginPath(); c.ellipse(-4, -34, 10 * v, 7 * v, -.3, 0, TAU); c.fill(); });
  for (const [x, y, r] of [[8, -30, 5], [-6, -20, 4], [3, -18, 3], [-10, -31, 3.2]]) { elipsa(c, x, y, r * v, r * v, '#d98a3c', 1.3); detalj(c, '#ffd27a', () => { c.beginPath(); c.arc(x - r * .2, y - r * .25, r * .5, 0, TAU); c.fill(); }); }
  ud(c, [[12, -34], [20, -28], [22, -20]], 4, '#8a7560');
  elipsa(c, 8, -46, 6.5, 6, '#8a7560', 1.6); mnogokut(c, [[8, -44], [15, -45], [13, -40]], '#4a1712', 1); detalj(c, '#ffcf5a', () => { c.beginPath(); c.arc(10.5, -47.5, 1.3, 0, TAU); c.fill(); });
}
/* Matica: golema, nepomična, puna legla */
function nacrtajMaticu(c, P) {
  const d = Math.sin(P.t * 1.2), v = 1 + d * .03, z = Math.sin(P.t * 2.4) * 2;
  for (const [x, y, k] of [[-26, -4, -1], [-20, 3, -1], [22, 1, 1], [27, -6, 1]]) ud(c, [[x * .5, -14], [x * .9, -20 + z * k], [x, y]], 5, '#4a3038');
  elipsa(c, -6, -22, 26 * v, 20 * v, '#7a4650', 2.2); detalj(c, '#96606a', () => { c.beginPath(); c.ellipse(-12, -30, 15 * v, 8 * v, -.25, 0, TAU); c.fill(); });
  for (const [x, y, r, q] of [[-19, -16, 5, 0], [-8, -12, 6, 1], [-14, -29, 4.5, 2], [2, -20, 4.5, 3], [-25, -25, 4, 4]]) { const u = r * (1 + Math.sin(P.t * 2 + q * 1.7) * .1); elipsa(c, x, y, u, u, '#d8b9a0', 1.4); detalj(c, '#5a2a30', () => { c.beginPath(); c.ellipse(x + 1, y + 1, r * .45, r * .3, .5, 0, TAU); c.fill(); }); }
  mnogokut(c, [[4, -26], [8, -44 + d], [18, -52 + d], [29, -46 + d], [33, -36 + d], [24, -26 + d], [12, -20]], '#8f5560', 2);
  mnogokut(c, [[18, -38 + d], [34, -40 + d], [31, -27 + z + d], [21, -26 + z + d]], '#36090e', 1.6);
  detalj(c, '#ece5cb', () => { for (let i = 0; i < 5; i++) { trag(c, [[19 + i * 3, -38 + d], [21.5 + i * 3, -38.4 + d], [20.5 + i * 3, -33 + d]]); c.fill(); trag(c, [[21 + i * 2.2, -26 + z + d], [23 + i * 2.2, -26 + z + d], [22 + i * 2.2, -30.5 + z + d]]); c.fill(); } });
  detalj(c, '#ff5a3c', () => { c.beginPath(); for (const [x, y] of [[17, -45], [22, -47], [27, -44.5]]) { c.moveTo(x, y + d); c.arc(x, y + d, 1.7, 0, TAU); } c.fill(); });
}

/* pad: kako leži mrtav, inače se prevrne; visina: za oznake iznad glave i pogađanje prstom; sirina: polovica dodirnog područja i sjene */
const IZGLED = {
  puzavac: { visina: 30, sirina: 20, crtaj: nacrtajPuzavca, krv: '#4d5a2caa' },
  vrebac:  { visina: 60, sirina: 15, crtaj: nacrtajVrebaca, krv: '#2b3036bb' },
  grmalj:  { visina: 66, sirina: 24, crtaj: nacrtajGrmalja, krv: '#5a3320bb' },
  stakor:  { visina: 20, sirina: 13, crtaj: nacrtajStakora, krv: '#6d1f16bb' },
  sismis:  { visina: 56, sirina: 15, crtaj: nacrtajSismisa, krv: '#4a1a24bb', pad: (c, u) => c.translate(0, 36 * u) },
  pijavica: { visina: 76, sirina: 11, crtaj: nacrtajPijavicu, krv: '#7a1f2abb', pad: (c, u) => { c.translate(50 * u, 4 * u); c.rotate(-1.45 * u); } },
  pljuvac: { visina: 48, sirina: 16, crtaj: nacrtajPljuvaca, krv: '#8a9c2abb' },
  vristac: { visina: 60, sirina: 13, crtaj: nacrtajVristaca, krv: '#5a5348bb' },
  nadutak: { visina: 56, sirina: 21, crtaj: nacrtajNadutka, krv: '#a35f22bb', pad: (c, u) => c.scale(1 + .15 * u, 1 - .7 * u) },
  matica:  { visina: 58, sirina: 32, crtaj: nacrtajMaticu, krv: '#5a1f2abb', pad: (c, u) => c.scale(1 + .1 * u, 1 - .5 * u) },
};
const COVJEK = { visina: 50, sirina: 12, krv: '#6d1f16bb' };
const izgled = o => o.vrsta ? IZGLED[o.vrsta] : COVJEK;
const visinaLika = o => izgled(o).visina;
function nacrtajLik(c, o, P) { if (o.vrsta) IZGLED[o.vrsta].crtaj(c, P); else nacrtajCovjeka(c, o.id, podaciBica(o).oruzje, P); }

/* glava i ramena za karticu ekipe */
function portret(k, id, vel) {
  const q = Math.min(3, devicePixelRatio || 1), O = ODJECA[id], c = k.getContext('2d');
  k.width = k.height = vel * q; c.setTransform(vel * q / 24, 0, 0, vel * q / 24, 0, 0);
  c.fillStyle = '#34372e'; c.fillRect(0, 0, 24, 24);
  c.translate(11, 13);
  mnogokut(c, [[-9, 12], [-7.5, 7], [-3, 5.5], [4, 5.5], [9, 7], [11, 12]], O.a, 1.3); mnogokut(c, [[-4, 12], [-3, 6], [4, 6], [5.5, 12]], O.b, 1);
  c.translate(0, -1); glava(c, id);
}
