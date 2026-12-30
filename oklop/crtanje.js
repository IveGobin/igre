'use strict';
/* Crtanje na platno i kamera. Teren se crta jednom u pozadinsku sliku, a preko nje magla, oznake i jedinice. */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const V3 = Math.sqrt(3), KY = .86, TINTA = '#1f1c16', SLOVA = '"Bahnschrift", "Roboto Condensed", "Arial Narrow", sans-serif';
const VISINA = { brdo: .16, rijeka: -.13 };          // koliko je polje uzdignuto, u polumjerima heksa
const BOJE = {
  polje: ['#a5a765', '#9da05d', '#acad6c'], cesta: ['#a2a462'], most: ['#3f7486'], suma: ['#7d8a4e', '#768449'], brdo: ['#b59f66', '#ad975e'],
  grad: ['#a89f83'], rijeka: ['#437b8e', '#3f7486'], jezevi: ['#9c9763'], aerodrom: ['#9aa062'], mine: ['#a09a5e'], uporiste: ['#a09868'], tvornica: ['#98917a'], rov: ['#94895c'], zica: ['#9b9660'], planina: ['#8f8d6d'],
};
/* pustinja i snijeg mijenjaju samo boje terena */
const TONOVI = {
  pustinja: { polje: ['#d9be85', '#d3b77c', '#dec48d'], cesta: ['#d6ba80'], brdo: ['#c9a566', '#c29d5e'], mine: ['#d1b47a'], uporiste: ['#cdb07a'], aerodrom: ['#d6bb82'], rov: ['#c4a469'], grad: ['#cdb68a'], trava: '#b89a5c', brdoCrtez: '#d8b878' },
  snijeg: { polje: ['#dfe4e2', '#d6dcdb', '#e6eae8'], cesta: ['#d9dedc'], brdo: ['#cdd3d0', '#c5ccc9'], suma: ['#c9d1cc', '#c2cbc5'], uporiste: ['#d3d9d6'], grad: ['#cdd0ca'], rov: ['#c9cec8'], trava: '#b4bebb', brdoCrtez: '#e3e8e5', krosnja: '#e9eeec', doseg: ['#ffd24a70', '#a87c1d'] },
};
let ton = {};
const BOK = { rijeka: '#2a4f5c', most: '#2a4f5c', brdo: '#75603a' }, PUTNI = { cesta: 1, most: 1, grad: 1, aerodrom: 1, tvornica: 1 };

/* ---------- kamera ---------- */
/* R polumjer heksa na zaslonu, X0,Y0 sredina polja 0,0 na zaslonu */
let W = 0, H = 0, R = 0, X0 = 0, Y0 = 0, Rmin = 10, ciljKam = null;
let podloga = null, Rp = 0, okvir = null;            // Rp: polumjer heksa u pozadinskoj slici; okvir: rubovi karte u polumjerima
const RMAX = 64;
function velicina(S) {
  const dpr = Math.min(3, devicePixelRatio || 1), r = cv.getBoundingClientRect(), prije = R && [(W / 2 - X0) / R, (H / 2 - Y0) / R];
  W = r.width; H = r.height;
  if (!W || !H) return;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  okvir = { x0: -1.15, x1: 1.5 * (S.sirina - 1) + 1.15, y0: -1.5, y1: (V3 * (S.visina - .5) + V3 / 2) * KY + .5 };
  Rmin = Math.min(W / (okvir.x1 - okvir.x0), H / (okvir.y1 - okvir.y0), RMAX);
  if (!R) R = Math.max(Rmin, Math.min(40, Math.max(27, Math.min(W, H) / 13)));
  if (prije) { X0 = W / 2 - prije[0] * R; Y0 = H / 2 - prije[1] * R; }
  stegni(); if (!podloga) nacrtajPodlogu(S);
}
function stegni() {
  R = Math.max(Rmin, Math.min(RMAX, R));
  const os = (v, a, b, vel) => (b - a) * R <= vel ? (vel - (a + b) * R) / 2 : Math.max(vel - b * R, Math.min(-a * R, v));
  X0 = os(X0, okvir.x0, okvir.x1, W); Y0 = os(Y0, okvir.y0, okvir.y1, H);
}
function pomakni(dx, dy) { X0 += dx; Y0 += dy; ciljKam = null; stegni(); }
function zumiraj(f, x, y) { const n = Math.max(Rmin, Math.min(RMAX, R * f)); X0 = x - (x - X0) * n / R; Y0 = y - (y - Y0) * n / R; R = n; ciljKam = null; stegni(); }
/* kamera klizi do polja; bez sile samo ako je polje uz rub ili izvan zaslona */
function gledaj(S, p, sila = false) {
  const s = sredina(S, p.x, p.y), m = Math.min(R * 2, W / 4, H / 4);
  if (sila || s.x < m || s.y < m || s.x > W - m || s.y > H - m) ciljKam = { x: (s.x - X0) / R, y: (s.y - Y0) / R };
}
/* jedan korak klizanja; vraća true dok se miče */
function klizi(k) {
  if (!ciljKam) return false;
  const x = X0, y = Y0; X0 += (W / 2 - ciljKam.x * R - X0) * k; Y0 += (H / 2 - ciljKam.y * R - Y0) * k; stegni();
  if (Math.hypot(X0 - x, Y0 - y) < .4) ciljKam = null;
  return true;
}

/* ---------- geometrija ---------- */
/* stalna "slučajna" vrijednost za polje, da ukrasi ne skaču */
function mrvica(x, y, i) { const v = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453; return v - Math.floor(v); }
function sredina(S, x, y) { return { x: X0 + 1.5 * R * x, y: Y0 + (V3 * (y + (x & 1) / 2) * KY - (VISINA[teren(S, x, y)] || 0)) * R }; }
/* polje pod točkom: najbliža sredina, ali ne izvan heksa */
function poljeNa(S, px, py) {
  let naj = null, dn = R * R * 1.05;
  S.tereni.forEach((_, i) => { const p = mjesto(S, i), s = sredina(S, p.x, p.y), d = (px - s.x) ** 2 + ((py - s.y) / KY) ** 2; if (d < dn) { dn = d; naj = p; } });
  return naj;
}
const vrh = (s, k, r = R) => [s.x + Math.cos(k * Math.PI / 3) * r, s.y + Math.sin(k * Math.PI / 3) * r * KY];
function heks(c, s, r = R) { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(...vrh(s, k, r)); c.closePath(); }

/* ---------- teren ---------- */
function nacrtajPodlogu(S) {
  const cuvaj = [R, X0, Y0]; ton = TONOVI[S.izgled] || {};
  Rp = Math.min(84, Math.max(48, 34 * Math.min(3, devicePixelRatio || 1)));
  podloga = document.createElement('canvas');
  podloga.width = Math.ceil((okvir.x1 - okvir.x0) * Rp); podloga.height = Math.ceil((okvir.y1 - okvir.y0) * Rp);
  R = Rp; X0 = -okvir.x0 * R; Y0 = -okvir.y0 * R;
  const c = podloga.getContext('2d'), polja = S.tereni.map((t, i) => ({ t, ...mjesto(S, i) })).sort((a, b) => (a.y + (a.x & 1) / 2) - (b.y + (b.x & 1) / 2));   // straga prema naprijed
  for (const p of polja) crtajPolje(c, p, sredina(S, p.x, p.y));
  for (const [boja, w] of [['#6f6445', .34], ['#cdbd8f', .23]]) for (const p of polja) if (PUTNI[p.t]) crtajCestu(c, S, p, boja, w);
  for (const p of polja) ukrasi(c, p, sredina(S, p.x, p.y));
  for (const p of tragovi) crtajTrag(c, sredina(S, p.x, p.y));
  [R, X0, Y0] = cuvaj;
}
/* spaljeno tlo i ostaci na mjestu uništene jedinice; crtaju se u pozadinsku sliku */
let tragovi = [];
function crtajTrag(c, s) {
  c.save(); c.translate(s.x, s.y + R * .3); c.scale(R, R); c.fillStyle = '#231d1466'; for (const [u, v, r] of [[0, 0, .42], [-.25, .06, .26], [.28, -.03, .24]]) { c.beginPath(); c.ellipse(u, v, r, r * .5, 0, 0, 7); c.fill(); }
  c.fillStyle = '#3b352a'; c.strokeStyle = TINTA; c.lineWidth = .03; for (const [u, v, w, a] of [[-.16, -.02, .2, .3], [.14, .05, .16, -.5], [.02, -.12, .12, .9]]) { c.save(); c.translate(u, v); c.rotate(a); c.fillRect(-w / 2, -.05, w, .1); c.strokeRect(-w / 2, -.05, w, .1); c.restore(); }
  c.restore();
}
function ostaviTrag(S, p) {
  if (!podloga || ['rijeka', 'most', 'grad', 'tvornica'].includes(teren(S, p.x, p.y)) || tragovi.some(q => q.x === p.x && q.y === p.y)) return;
  tragovi.push({ x: p.x, y: p.y }); const cuvaj = [R, X0, Y0]; R = Rp; X0 = -okvir.x0 * R; Y0 = -okvir.y0 * R; crtajTrag(podloga.getContext('2d'), sredina(S, p.x, p.y)); [R, X0, Y0] = cuvaj;
}
function crtajPolje(c, { t, x, y }, s) {
  const dub = ((VISINA[t] || 0) + .34) * R;
  c.beginPath(); for (let k = 0; k < 4; k++) c.lineTo(...vrh(s, k));
  for (let k = 3; k >= 0; k--) { const v = vrh(s, k); c.lineTo(v[0], v[1] + dub); }
  c.closePath(); c.fillStyle = BOK[t] || '#655c3c'; c.fill();
  heks(c, s, R + .6); { const b = ton[t] || BOJE[t]; c.fillStyle = b[Math.floor(mrvica(x, y, 1) * b.length)]; } c.fill();
  heks(c, s, R - .5); c.strokeStyle = '#2a281650'; c.lineWidth = R * .035; c.stroke();
}
function crtajCestu(c, S, p, boja, w) {
  const a = sredina(S, p.x, p.y); c.strokeStyle = boja; c.lineWidth = w * R; c.lineCap = 'round';
  for (const q of susjedi(S, p.x, p.y)) if (PUTNI[teren(S, q.x, q.y)]) { const b = sredina(S, q.x, q.y); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2); c.stroke(); }
}
function ukrasi(c, { t, x, y }, s) {
  const m = i => mrvica(x, y, i);
  const lik = (boja, rub, ...t) => { c.beginPath(); for (const p of t) c.lineTo(...p); c.closePath(); c.fillStyle = boja; c.fill(); if (rub) { c.strokeStyle = rub; c.lineWidth = .045; c.stroke(); } };
  const crta = (boja, w, ...t) => { c.beginPath(); for (const p of t) c.lineTo(...p); c.strokeStyle = boja; c.lineWidth = w; c.stroke(); };
  c.save(); c.translate(s.x, s.y); c.scale(R, R); c.lineCap = c.lineJoin = 'round';
  if (t === 'polje') {
    if (m(20) > .72 && !ton.trava) for (let i = -2; i < 3; i++) crta('#8b8c4c', .05, [-.5 + i * .06, i * .2], [.5 + i * .06, i * .2]);         // oranica
    else for (let i = 0; i < 4; i++) { const a = m(i + 2) * 6.28, d = .3 + m(i + 9) * .4, u = Math.cos(a) * d, v = Math.sin(a) * d * KY; crta(ton.trava || '#7f8346', .05, [u - .06, v - .1], [u, v], [u + .07, v - .12]); }
  } else if (t === 'rijeka') {
    c.strokeStyle = '#8fbcc4'; c.lineWidth = .055;
    for (let i = 0; i < 3; i++) { const u = -.45 + m(i + 2) * .5, v = (-.42 + i * .38) * KY; c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo(u + .1, v - .1, u + .2, v); c.quadraticCurveTo(u + .3, v + .1, u + .4, v); c.stroke(); }
  } else if (t === 'most') {
    lik('#a39a86', '#38332a', [-.95, -.2], [.95, -.2], [.95, .22], [-.95, .22]);
    for (let u = -.8; u < .9; u += .2) crta('#7d7564', .035, [u, -.18], [u, .2]);
    for (const v of [-.22, .24]) { crta('#38332a', .1, [-.95, v], [.95, v]); crta('#c9c0aa', .045, [-.95, v], [.95, v]); }
  } else if (t === 'rov') {
    const v = [[-.98, .1], [-.6, .1], [-.42, -.14], [.02, -.14], [.2, .12], [.6, .12], [.74, -.02], [.98, -.02]];
    crta('#6b5735', .46, ...v); crta('#3d3323', .3, ...v); crta('#a98f5f', .05, ...v.map(([a, b]) => [a, b - .22]));    // nasip pa jarak
    for (const u of [-.75, -.2, .4]) crta('#7d6743', .05, [u, -.08], [u, .22]);
  } else if (t === 'mine') {
    for (const [u, v] of [[-.45, -.3], [.12, -.4], [.55, -.12], [-.15, .02], [-.6, .26], [.3, .3]]) { c.beginPath(); c.ellipse(u, v, .15, .09, 0, 0, 7); c.fillStyle = '#5a5645'; c.fill(); c.strokeStyle = '#2b2a26'; c.lineWidth = .04; c.stroke(); c.fillStyle = '#d8553a'; c.fillRect(u - .035, v - .05, .07, .06); }
    crta('#4b3b28', .05, [-.1, .58], [-.1, .28]); lik('#efe9d4', '#2b2a26', [-.32, .18], [.12, .18], [.12, .4], [-.32, .4]); crta('#b03325', .05, [-.2, .22], [0, .36]); crta('#b03325', .05, [0, .22], [-.2, .36]);
  } else if (t === 'uporiste') {
    for (const [r, n, dy] of [[.7, 13, 0], [.64, 12, -.1]]) for (let i = 0; i < n; i++) { const a = i * 6.283 / n; if (a > 1.2 && a < 1.95) continue; c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r * .62 + dy, .17, .09, 0, 0, 7); c.fillStyle = dy ? '#c9b283' : '#ab9468'; c.fill(); c.strokeStyle = '#4a3f2a'; c.lineWidth = .035; c.stroke(); }
  } else if (t === 'zica') {
    for (const w of [-.24, .2]) {
      for (const u of [-.72, -.24, .24, .72]) crta('#4b3b28', .07, [u, w + .14], [u, w - .24]);
      c.strokeStyle = '#2b2a26'; c.lineWidth = .035; c.beginPath(); for (let u = -.92; u <= .92; u += .02) c.lineTo(u, w - .06 + Math.sin(u * 26) * .11); c.stroke();
    }
  } else if (t === 'tvornica') {
    for (const u of [.3, .56]) { lik('#8c4f3a', '#38332a', [u - .08, -.1], [u - .06, -.86], [u + .06, -.86], [u + .08, -.1]); crta('#d9d4c5', .07, [u - .05, -.7], [u + .05, -.7]); }     // dimnjaci
    lik('#8d8a7e', '#38332a', [-.7, .2], [-.7, -.3], [-.7, -.56], [-.4, -.3], [-.4, -.56], [-.1, -.3], [-.1, -.56], [.2, -.3], [.72, -.3], [.72, .2]);                                 // hala s nazubljenim krovom
    for (const u of [-.55, -.25, .05, .4]) lik('#e6cf7c', '#38332a', [u - .08, -.06], [u - .08, -.2], [u + .08, -.2], [u + .08, -.06]);
  } else if (t === 'aerodrom') {
    lik('#7f7d74', '#38352c', [-.86, .1], [.62, -.34], [.86, -.14], [-.6, .34]);                                    // pista
    for (const u of [-.52, -.16, .2, .54]) crta('#efe9d4', .05, [u - .07, -.01 - u * .3], [u + .09, -.06 - u * .3]);
    lik('#8a8b7c', '#38352c', [-.66, -.2], [-.66, -.38], [-.5, -.52], [-.3, -.52], [-.16, -.38], [-.16, -.2]); lik('#4a4940', '', [-.55, -.2], [-.55, -.36], [-.27, -.36], [-.27, -.2]);   // hangar
    crta('#38352c', .05, [.56, .5], [.56, .16]); lik('#e08a3c', '#38352c', [.56, .14], [.84, .2], [.84, .27], [.56, .3]);                                                              // vjetrulja
  } else if (t === 'brdo') {
    for (const [u, v, r] of [[.28, -.12, .46], [-.32, .02, .52], [.2, .42, .38]]) {
      c.beginPath(); c.moveTo(u - r, v); c.quadraticCurveTo(u - r * .4, v - r * 1.25, u + r * .2, v - r * .85); c.quadraticCurveTo(u + r * .8, v - r * .6, u + r, v); c.closePath();
      c.fillStyle = ton.brdoCrtez || '#c8b27a'; c.fill(); c.strokeStyle = '#6b5735'; c.lineWidth = .045; c.stroke();
      for (const k of [.2, .45, .7]) crta('#97804c', .04, [u + r * k, v - r * .55 * (1.15 - k)], [u + r * (k + .08), v - .04]);
    }
  } else if (t === 'planina') {
    for (const [u, v, r, h] of [[.24, -.08, .52, 1.05], [-.34, .14, .48, .82], [.26, .46, .42, .5]]) {
      const a = [u - r, v], b = [u - r * .5, v - h * .55], d = [u - r * .05, v - h], e = [u + r * .5, v - h * .6], f = [u + r, v];
      lik('#a5a294', '', a, b, d, e, f); lik('#737064', '', d, e, f, [u + r * .15, v], [u + r * .05, v - h * .5]);
      lik('#e9e6da', '', [u - r * .24, v - h * .8], d, [u + r * .2, v - h * .82], [u + r * .06, v - h * .7], [u - r * .06, v - h * .78]); lik('#0000', '#35322a', a, b, d, e, f);
    }
  } else if (t === 'grad') {
    const kuca = (u, v, w, h, zid, krov) => {
      lik(zid, '#38332a', [u - w, v], [u - w, v - h], [u + w, v - h], [u + w, v]); lik(krov, '#38332a', [u - w * 1.15, v - h], [u - w * .7, v - h - w * .7], [u + w * .7, v - h - w * .7], [u + w * 1.15, v - h]);
      for (let a = u - w * .55; a < u + w; a += w * .55) c.fillStyle = '#4a4538', c.fillRect(a - .03, v - h * .7, .07, .1);
    };
    kuca(-.45, -.28, .2, .34, '#cbbf9f', '#8c4f3a'); kuca(.02, -.4, .2, .5, '#bdb39a', '#6f6a5e'); kuca(.46, -.26, .2, .3, '#d2c6a6', '#96583f');
    kuca(-.62, .18, .17, .24, '#c4b897', '#7c4836'); kuca(.6, .22, .18, .26, '#cbbf9f', '#6f6a5e');
  } else if (t === 'jezevi') {
    for (const [u, v] of [[-.42, -.18], [.08, -.34], [.46, -.05], [-.12, .16], [-.55, .36], [.36, .42]]) {
      c.fillStyle = '#3f3a2455'; c.beginPath(); c.ellipse(u, v + .08, .2, .07, 0, 0, 7); c.fill();
      for (const [a, b] of [[[-.15, .08], [.13, -.24]], [[.16, .08], [-.12, -.24]], [[-.19, -.06], [.19, -.1]]]) for (const [boja, w] of [['#2a2823', .1], ['#7a7568', .05]]) crta(boja, w, [u + a[0], v + a[1]], [u + b[0], v + b[1]]);
    }
  } else if (t === 'suma') {
    [[-.1, -.48], [.42, -.38], [-.56, -.14], [.62, .04], [-.42, .34], [.28, .5]].forEach(([u, v], i) => {
      u += (m(i + 2) - .5) * .12; v = (v + (m(i + 9) - .5) * .1) * KY; const r = .2 + m(i + 15) * .05, k = i % 2 ? ['#56693a', '#6d8048'] : ['#4d6136', '#627642'];
      c.fillStyle = '#2d351f66'; c.beginPath(); c.ellipse(u + .05, v + .02, .22, .08, 0, 0, 7); c.fill(); crta('#4b3b28', .07, [u, v], [u, v - .2]);
      c.beginPath(); c.arc(u - r * .5, v - .28, r * .75, 0, 7); c.arc(u + r * .55, v - .27, r * .72, 0, 7); c.arc(u, v - .44, r * .95, 0, 7); c.fillStyle = '#2b351f'; c.strokeStyle = '#2b351f'; c.lineWidth = .08; c.stroke(); c.fillStyle = k[0]; c.fill();
      c.beginPath(); c.arc(u - r * .2, v - .5, r * .5, 0, 7); c.fillStyle = ton.krosnja || k[1]; c.fill();
    });
  }
  c.restore();
}

/* ---------- jedinice ---------- */
/* gledaju udesno, tlo je na 0, a visoke su oko 80 jedinica; b su boje vojske, hod je faza koraka ili 0 */
const VOJSKE = {
  mi: { tijelo: '#74814f', tamno: '#4f5a35', svijetlo: '#929f68', odora: '#7f7a4e', kaciga: '#5b6439' },
  oni: { tijelo: '#80807c', tamno: '#54555a', svijetlo: '#a09f98', odora: '#66696c', kaciga: '#44474c' },
};
function pero(c) {
  c.lineCap = c.lineJoin = 'round';
  const oblik = (boja, f, deb = 3.5) => { c.beginPath(); f(); c.fillStyle = boja; c.fill(); c.strokeStyle = TINTA; c.lineWidth = deb; c.stroke(); };
  const lik = (boja, ...t) => oblik(boja, () => { for (const p of t) c.lineTo(...p); c.closePath(); });
  const crta = (boja, deb, ...t) => { for (const [b, d] of [[TINTA, deb + 6], [boja, deb]]) { c.beginPath(); for (const p of t) c.lineTo(...p); c.strokeStyle = b; c.lineWidth = d; c.stroke(); } };
  const krug = (boja, x, y, r, deb) => oblik(boja, () => c.arc(x, y, r, 0, 7), deb);
  return { oblik, lik, crta, krug };
}
function tenk(c, hod, b, nas) {
  const { oblik, lik, crta, krug } = pero(c); if (hod) c.translate(0, Math.sin(hod * 3) * 1.5);
  crta(b.tijelo, 6, [18, -62], [84, -65]); lik(b.tamno, [76, -72], [88, -72], [88, -58], [76, -58]);                 // cijev
  lik(b.tijelo, [-58, -28], [-52, -46], [38, -46], [62, -30], [58, -20], [-56, -20]);
  oblik('#3a3831', () => c.roundRect(-62, -27, 124, 27, 13));
  for (let x = -46; x <= 46; x += 18.4) krug(b.tamno, x, -12, 8.5, 3);
  c.strokeStyle = '#8c897c'; c.lineWidth = 3; c.setLineDash([5, 5]); c.lineDashOffset = -hod * 4; c.beginPath(); c.moveTo(-50, -25.5); c.lineTo(50, -25.5); c.stroke(); c.setLineDash([]);
  if (nas) oblik(b.tijelo, () => { c.moveTo(-32, -46); c.quadraticCurveTo(-34, -72, -8, -74); c.lineTo(14, -74); c.quadraticCurveTo(32, -70, 34, -46); c.closePath(); });
  else lik(b.tijelo, [-36, -46], [-36, -72], [22, -74], [34, -62], [34, -46]);
  lik(b.svijetlo, [-20, -74], [-18, -82], [2, -82], [4, -74]);
  c.fillStyle = nas ? '#f1ead2' : '#d9d4c5'; c.beginPath();
  if (nas) for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(-6 + Math.cos(a) * r, -59 + Math.sin(a) * r); } else c.rect(-12, -62, 18, 6), c.rect(-6, -68, 6, 18);
  c.fill();
}
function matilda(c, hod, b, nas) {
  const { oblik, lik, crta } = pero(c); if (hod) c.translate(0, Math.sin(hod * 3) * 1.3);
  crta(b.tamno, 5, [16, -62], [58, -64]);
  oblik('#3a3831', () => c.roundRect(-62, -30, 124, 29, 14));
  lik(b.tijelo, [-60, -30], [-48, -46], [40, -46], [64, -32], [58, -10], [-56, -10]);                                // bočni oklop preko gusjenica
  c.fillStyle = TINTA; for (const x of [-42, -20, 2, 24]) c.fillRect(x, -22, 12, 8);
  oblik(b.tijelo, () => { c.moveTo(-30, -46); c.quadraticCurveTo(-34, -74, -4, -75); c.quadraticCurveTo(28, -74, 26, -46); c.closePath(); });
  lik(b.svijetlo, [-20, -73], [-18, -84], [2, -84], [4, -74]); oznakaStrane(c, -4, -59, 8, nas);
}
function tigar(c, hod, b, nas) {
  const { oblik, lik, crta, krug } = pero(c); if (hod) c.translate(0, Math.sin(hod * 3) * 1.3);
  crta(b.tijelo, 7, [24, -64], [98, -66]); lik(b.tamno, [90, -74], [104, -74], [104, -58], [90, -58]);               // dugačka cijev s kočnicom
  lik(b.tijelo, [-68, -28], [-66, -50], [54, -50], [58, -38], [70, -34], [66, -20], [-64, -20]);
  oblik('#3a3831', () => c.roundRect(-70, -27, 140, 27, 12)); for (let x = -52; x <= 52; x += 17.4) krug(b.tamno, x, -12, 9.5, 3);
  lik(b.tijelo, [-42, -50], [-40, -77], [30, -77], [38, -66], [38, -50]); lik(b.svijetlo, [-30, -77], [-28, -88], [-6, -88], [-4, -77]); oznakaStrane(c, -4, -62, 9, nas);
}
function flak88(c, hod, b) {
  const { lik, crta, krug } = pero(c);
  c.save(); c.translate(-52, -2); c.scale(.8, .8); vojnik(c, 0, 0, hod, b); c.restore();
  crta(b.tamno, 8, [-24, -5], [56, -5]); crta(b.tamno, 7, [16, -34], [16, -8]);                                      // križni postolj
  crta(b.tijelo, 8, [2, -46], [44, -64]); crta(b.svijetlo, 5, [44, -64], [98, -87]); lik(b.tijelo, [8, -72], [32, -78], [36, -34], [10, -30]); krug(b.tamno, 16, -42, 8, 3);
}
function mark4(c, hod, b, nas) {
  const { lik, crta, krug } = pero(c); if (hod) c.translate(0, Math.sin(hod * 3) * 1.2);
  lik(b.tamno, [-8, -58], [-8, -72], [18, -72], [22, -58]);                                                          // kućica zapovjednika
  lik('#4a463a', [-70, -22], [-56, -48], [36, -66], [66, -58], [72, -42], [40, -4], [-54, -2]);                       // gusjenica oko romba
  lik(b.tijelo, [-58, -23], [-48, -40], [36, -57], [58, -51], [61, -42], [36, -12], [-48, -10]);
  c.strokeStyle = '#8c897c'; c.lineWidth = 3; c.setLineDash([4, 6]); c.lineDashOffset = -hod * 4; c.beginPath(); c.moveTo(-64, -22); c.lineTo(-52, -44); c.lineTo(36, -61.5); c.lineTo(62, -54.5); c.lineTo(66.5, -42); c.lineTo(38, -8); c.lineTo(-51, -6); c.closePath(); c.stroke(); c.setLineDash([]);
  crta(b.tamno, 5, [22, -32], [66, -34]); lik(b.svijetlo, [-14, -44], [22, -47], [28, -32], [20, -17], [-14, -17]);    // bočna kupola s topom
  oznakaStrane(c, -31, -28, 8, nas);
}
function a7v(c, hod, b, nas) {
  const { oblik, lik, crta } = pero(c); if (hod) c.translate(0, Math.sin(hod * 3) * 1.2);
  oblik('#3a3831', () => c.roundRect(-58, -16, 116, 15, 7));
  crta(b.tamno, 6, [60, -34], [84, -34]);
  lik(b.tijelo, [-72, -30], [-62, -60], [58, -60], [72, -36], [66, -9], [-66, -9]);
  lik(b.svijetlo, [-24, -60], [-22, -78], [22, -78], [24, -60]); c.fillStyle = TINTA; c.fillRect(-14, -72, 10, 5); c.fillRect(4, -72, 10, 5);
  c.fillStyle = b.tamno; for (const x of [-52, -28, 18, 42]) c.fillRect(x, -34, 11, 7);
  oznakaStrane(c, 0, -36, 11, nas);
}
function vojnik(c, x, y, hod, b) {
  const { oblik, lik, crta, krug } = pero(c), z = hod ? Math.sin(hod) * 11 : 0;
  c.save(); c.translate(x, y - (hod ? Math.abs(Math.cos(hod)) * 3 : 0));
  crta(b.tamno, 8, [-5, -30], [-6 - z * .4, -16], [-6 - z, -4]); crta(b.odora, 8, [6, -30], [8 + z * .4, -16], [8 + z, -4]);
  lik('#6b5a3a', [-24, -62], [-12, -64], [-12, -38], [-23, -38]);                                                   // torba
  lik(b.odora, [-14, -64], [12, -64], [13, -26], [-14, -26]);
  c.fillStyle = '#4b3b28'; c.fillRect(-13, -40, 25, 5);
  crta('#5d4529', 5, [-4, -46], [22, -54]); crta('#3d3f41', 3, [22, -54], [52, -63]);                                // puška
  crta(b.odora, 7, [-6, -58], [6, -46], [16, -52]);
  krug('#dfb48c', 2, -74, 10);
  oblik(b.kaciga, () => { c.moveTo(-13, -74); c.quadraticCurveTo(-13, -92, 2, -92); c.quadraticCurveTo(16, -92, 17, -76); c.lineTo(20, -73); c.lineTo(-15, -71); c.closePath(); });
  c.restore();
}
function pjesadija(c, hod, b) { vojnik(c, -26, -9, hod ? hod + 1.5 : 0, b); vojnik(c, 14, 0, hod, b); }
function topnistvo(c, hod, b) {
  const { lik, crta, krug } = pero(c);
  c.save(); c.translate(-46, -2); c.scale(.82, .82); vojnik(c, 0, 0, hod, b); c.restore();
  crta(b.tamno, 7, [6, -26], [-34, -5]);                                                                            // krak lafeta
  crta(b.tijelo, 9, [2, -36], [36, -62]); crta(b.svijetlo, 5, [36, -62], [72, -89]); lik(b.tamno, [68, -94], [78, -98], [82, -90], [72, -84]);
  lik(b.tijelo, [14, -70], [26, -72], [30, -24], [16, -20]);                                                        // štit
  krug('#4c483c', 12, -19, 19); krug(b.svijetlo, 12, -19, 12, 3); krug(TINTA, 12, -19, 3, 1);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + hod * .4; crta(b.tamno, .1, [12, -19], [12 + Math.cos(a) * 11, -19 + Math.sin(a) * 11]); }
}
function protuzracna(c, hod, b) {
  const { lik, crta, krug } = pero(c);
  c.save(); c.translate(-44, -2); c.scale(.82, .82); vojnik(c, 0, 0, hod, b); c.restore();
  crta(b.tamno, 7, [-14, -4], [14, -24], [46, -4]);                                                                  // postolje
  for (const u of [0, 13]) { crta(b.svijetlo, 5, [10 + u, -42], [34 + u, -98]); crta(TINTA, 1, [34 + u, -98], [36 + u, -103]); }
  lik(b.tijelo, [-4, -52], [34, -58], [40, -30], [0, -24]); krug(b.tamno, 17, -34, 9, 3);
}
/* avioni su nacrtani oko visine 38; kotače imaju samo na zemlji */
function oznakaStrane(c, x, y, r, nas) {
  c.fillStyle = nas ? '#f1ead2' : '#d9d4c5'; c.beginPath();
  if (nas) for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } else c.rect(x - r, y - r * .3, r * 2, r * .6), c.rect(x - r * .3, y - r, r * .6, r * 2);
  c.fill();
}
function lovac(c, hod, b, nas, visina) {
  const { oblik, lik, crta, krug } = pero(c);
  if (visina < .5) { crta(b.tamno, 5, [20, -30], [24, -10]); krug('#3a3831', 24, -8, 8, 3); krug('#3a3831', -50, -14, 5, 3); }
  lik(b.tamno, [-60, -44], [-70, -70], [-54, -70], [-38, -48]);                                                      // rep
  lik(b.tamno, [2, -48], [14, -48], [2, -66], [-10, -66]);                                                           // dalje krilo
  oblik(b.tijelo, () => { c.moveTo(-64, -42); c.quadraticCurveTo(-20, -58, 34, -54); c.quadraticCurveTo(58, -50, 60, -40); c.quadraticCurveTo(54, -28, 30, -27); c.quadraticCurveTo(-20, -26, -64, -38); c.closePath(); });
  oblik('#b9d3d6', () => { c.moveTo(-14, -53); c.quadraticCurveTo(-4, -69, 14, -66); c.quadraticCurveTo(24, -62, 26, -54); c.closePath(); });
  lik(b.svijetlo, [-12, -38], [22, -38], [2, -8], [-24, -8]); oznakaStrane(c, -4, -21, 7, nas);                      // bliže krilo
  lik(b.svijetlo, [-62, -42], [-46, -42], [-56, -28], [-70, -28]);
  crta('#d9d4c5', 1, [62, visina > .5 ? -62 : -58], [62, visina > .5 ? -18 : -22]); krug(b.tamno, 61, -40, 5, 3);    // elisa
}
function bombarder(c, hod, b, nas, visina) {
  const { oblik, lik, crta, krug } = pero(c);
  if (visina < .5) { crta(b.tamno, 6, [16, -26], [16, -10]); krug('#3a3831', 16, -9, 9, 3); krug('#3a3831', -60, -14, 5, 3); }
  lik(b.tamno, [-70, -46], [-80, -80], [-60, -80], [-44, -52]);
  lik(b.tamno, [0, -52], [22, -52], [10, -76], [-8, -76]);
  oblik(b.tijelo, () => { c.moveTo(-76, -48); c.quadraticCurveTo(-10, -64, 48, -60); c.quadraticCurveTo(76, -56, 76, -42); c.quadraticCurveTo(70, -26, 44, -26); c.quadraticCurveTo(-20, -24, -76, -40); c.closePath(); });
  oblik('#b9d3d6', () => { c.moveTo(56, -58); c.quadraticCurveTo(76, -54, 76, -42); c.lineTo(58, -42); c.closePath(); });
  oblik('#b9d3d6', () => { c.moveTo(20, -60); c.quadraticCurveTo(26, -72, 40, -70); c.lineTo(48, -60); c.closePath(); });
  lik(b.svijetlo, [-20, -40], [26, -40], [6, -2], [-28, -2]); oznakaStrane(c, -9, -13, 7, nas);
  oblik(b.tamno, () => c.roundRect(-2, -30, 40, 15, 7)); crta('#d9d4c5', 1, [41, -40], [41, -6]);                    // motor i elisa
  lik(b.svijetlo, [-76, -48], [-56, -48], [-68, -32], [-86, -32]);
}
const CRTEZI = { tenk, matilda, panzer38: tenk, panzer4: tenk, sherman: tenk, t34: tenk, tigar, teski: tigar, flak88, ptop: flak88, mark4, a7v, pjesadija, topnistvo, protuzracna, lovac, bombarder }, BOJA_STRANE = { mi: '#3b78c4', oni: '#c5412f' };
const bojaLika = l => l.gotov ? '#7d8790' : BOJA_STRANE[l.strana];

function natpis(t, x, y, vel, boja) {
  ctx.font = `700 ${vel}px ${SLOVA}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  ctx.strokeStyle = TINTA; ctx.lineWidth = Math.max(2.5, vel * .2); ctx.strokeText(t, x, y); ctx.fillStyle = boja; ctx.fillText(t, x, y);
}
/* mala pilula s HP-om u donjem desnom kutu heksa: puni se bojom strane, a brojka je točan HP */
function crtajHP(l) {
  const w = Math.max(21, R * .78), h = Math.max(12.5, R * .38), x = l.px + R * .78 - w, y = l.py + R * .74 - h;
  ctx.save(); ctx.globalAlpha = l.vidi;
  ctx.beginPath(); ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 4); ctx.fillStyle = TINTA; ctx.fill();
  if (l.odnos) {                                     // strelica: zelena gore je dobra razmjena, crvena dolje loša
    const g = l.odnos > 0 ? -1 : 1, u = l.px - R * .58, v = y + h / 2, r = h * .5;
    ctx.beginPath(); ctx.moveTo(u, v + g * r); ctx.lineTo(u + r, v - g * r * .8); ctx.lineTo(u - r, v - g * r * .8); ctx.closePath();
    ctx.fillStyle = l.odnos > 0 ? '#9be04f' : '#ff6a52'; ctx.strokeStyle = TINTA; ctx.lineWidth = 3; ctx.stroke(); ctx.fill();
  }
  if (l.ceka) {                                      // zlatna točka: puna ako jedinica nije ništa potrošila ili ima koga napasti, polovična ako joj je ostalo samo nešto kretanja
    const u = l.px - R * .56, v = y + h / 2, r = Math.max(5.5, R * .18);
    ctx.beginPath(); ctx.arc(u, v, r, 0, 7); ctx.fillStyle = l.ceka > 1 ? '#ffd24a' : '#4b4740'; ctx.strokeStyle = TINTA; ctx.lineWidth = Math.max(2, R * .06) + 1; ctx.stroke(); ctx.fill();
    if (l.ceka === 1) { ctx.beginPath(); ctx.arc(u, v, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fillStyle = '#ffd24a'; ctx.fill(); ctx.beginPath(); ctx.arc(u, v, r - .75, 0, 7); ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 3); ctx.clip();
  ctx.fillStyle = '#4b4740'; ctx.fillRect(x, y, w, h);
  const m = VRSTE[l.vrsta].hp; ctx.fillStyle = bojaLika(l); ctx.fillRect(x, y, w * l.hp / m, h);
  if (l.gubi) { const h2 = Math.max(0, l.hp - l.gubi); ctx.fillStyle = '#ffc45e'; ctx.fillRect(x + w * h2 / m, y, w * (l.hp - h2) / m, h); }
  ctx.restore(); ctx.globalAlpha = l.vidi; natpis(String(Math.round(l.hp)), x + w / 2, y + h * .84, h * .95, '#fff'); ctx.globalAlpha = 1;
}
function crtajJedinicu(l, oznacena) {
  ctx.save(); ctx.globalAlpha = l.vidi; ctx.translate(l.px, l.py + R * .48); ctx.scale(R, R);
  ctx.beginPath(); ctx.ellipse(0, 0, .66, .22, 0, 0, 7); ctx.fillStyle = bojaLika(l); ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = .05; ctx.stroke();   // podložak u boji strane
  if (oznacena) { ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = .09; ctx.beginPath(); ctx.ellipse(0, 0, .75, .3, 0, 0, 7); ctx.stroke(); }
  if (l.visina) { ctx.strokeStyle = TINTA; ctx.lineWidth = .06; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -.55 * l.visina); ctx.stroke(); ctx.translate(0, -.34 * l.visina); }   // avion u zraku stoji na štapiću
  ctx.scale(l.lijevo ? -.0112 : .0112, .0112); if (l.pogoden) ctx.filter = 'brightness(1.8)'; CRTEZI[l.vrsta](ctx, l.hod, VOJSKE[l.strana], l.strana === 'mi', l.visina); ctx.restore();
}

/* zastavica vlasnika u gornjem lijevom kutu zgrade; bijela je ničija */
function crtajZastavu(s, tko, dignuta = 1) {
  ctx.save(); ctx.translate(s.x - R * .52, s.y - R * .28); ctx.scale(Math.max(R, 26), Math.max(R, 26)); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -.5); ctx.strokeStyle = TINTA; ctx.lineWidth = .07; ctx.stroke();
  const d = (1 - dignuta) * .3; ctx.beginPath(); ctx.moveTo(0, -.52 + d); ctx.lineTo(.38, -.4 + d); ctx.lineTo(0, -.26 + d); ctx.closePath(); ctx.fillStyle = BOJA_STRANE[tko] || '#efead9'; ctx.lineWidth = .05; ctx.stroke(); ctx.fill(); ctx.restore();
}

/* ---------- cijela slika ---------- */
/* o: vidi (polja koja vidimo, ostala su u magli), likovi, odabran, meta, doseg, mete (polja koja smije napasti; tek: tek nakon planiranog hoda),
   hici i prasci (animacije), brojke (štete u zraku), plan, moze (ima li MP-a za plan), polje (dodirnuto, bez plana) */
function crtaj(S, o) {
  if (!podloga || !W) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.scale(cv.width / W, cv.height / H); if (o.trzaj) ctx.translate(Math.sin(o.trzaj * 40) * R * .1 * o.trzaj, Math.cos(o.trzaj * 31) * R * .08 * o.trzaj); ctx.lineCap = ctx.lineJoin = 'round';
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(podloga, X0 + okvir.x0 * R, Y0 + okvir.y0 * R, podloga.width * R / Rp, podloga.height * R / Rp);
  const naZaslonu = s => s.x > -R && s.y > -R && s.x < W + R && s.y < H + R * 2;
  ctx.fillStyle = '#1a1f1aa8';
  o.vidi.forEach((v, i) => { if (v) return; const p = mjesto(S, i), s = sredina(S, p.x, p.y); if (naZaslonu(s)) { heks(ctx, s, R + .5); ctx.fill(); } });
  S.tereni.forEach((t, i) => { if (!(t in PRIHOD)) return; const p = mjesto(S, i), s = sredina(S, p.x, p.y); if (naZaslonu(s)) crtajZastavu(s, o.vlasnik[i], o.dizanje?.i === i ? o.dizanje.k : 1); });
  const lagano = p => o.uZraku && teren(S, p.x, p.y) !== 'aerodrom';      // avion doseže pola karte: blaga oznaka da se magla i dalje vidi, a jaka samo za slijetanje
  for (const p of o.doseg) if (lagano(p)) { heks(ctx, sredina(S, p.x, p.y), R * .9); ctx.strokeStyle = ton.doseg ? '#a87c1d66' : '#ffeca866'; ctx.lineWidth = Math.max(1, R * .035); ctx.stroke(); }
  for (const p of o.doseg) if (!lagano(p)) { heks(ctx, sredina(S, p.x, p.y), R * .9); ctx.fillStyle = ton.doseg?.[0] || '#fff3b848'; ctx.fill(); ctx.strokeStyle = ton.doseg?.[1] || '#ffeca8'; ctx.lineWidth = Math.max(1.5, R * .055); ctx.stroke(); }
  if (o.polje) { heks(ctx, sredina(S, o.polje.x, o.polje.y), R * .88); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, R * .08); ctx.stroke(); }
  for (const i of o.ciljevi) { const p = mjesto(S, i); heks(ctx, sredina(S, p.x, p.y), R * .84); ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = Math.max(2.5, R * .09); ctx.setLineDash([R * .3, R * .16]); ctx.stroke(); ctx.setLineDash([]); }
  for (const p of o.mete) { heks(ctx, sredina(S, p.x, p.y), R * .9); ctx.fillStyle = '#d8281c66'; if (!o.tek) ctx.fill(); ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = Math.max(2, R * .09); ctx.stroke(); }
  if (o.plan) crtajPut(S, o);
  const redom = o.likovi.filter(l => !l.skriven && naZaslonu({ x: l.px, y: l.py })).sort((a, b) => a.py - b.py);
  for (const [x, y, ime] of o.imena) { const s = sredina(S, x, y), w = Math.max(12.5, R * .36); if (naZaslonu(s)) natpis(ime, Math.max(R * .2 + ime.length * w * .25, s.x), s.y - R * .72, w, '#fff6d8'); }
  for (const l of redom) crtajJedinicu(l, l.id === o.odabran || l.id === o.meta);
  for (const l of redom) crtajHP(l);
  if (o.plan) crtajCijenu(S, o);
  for (const b of o.oblaci) crtajOblak(S, b);
  for (const h of o.hici) crtajHitac(h);
  for (const p of o.prasci) crtajPrasak(p);
  for (const b of o.brojke) { ctx.globalAlpha = Math.min(1, (1 - b.k) * 2.5); natpis(b.tekst, Math.max(R, Math.min(W - R, b.l.px)), b.l.py - R * ((b.visina ?? .9) + b.k * .5), Math.max(20, R * .72), b.boja || '#ffd9cc'); ctx.globalAlpha = 1; }
}
function crtajPut(S, o) {
  const boja = o.moze ? '#fffaf0' : '#ff9a80', polja = o.plan.polja, kraj = sredina(S, polja.at(-1).x, polja.at(-1).y);
  heks(ctx, kraj, R * .88); ctx.strokeStyle = boja; ctx.lineWidth = Math.max(2.5, R * .11); ctx.stroke();
  for (const [b, d] of [[TINTA, .22], [boja, .12]]) {
    ctx.beginPath(); ctx.moveTo(o.plan.od.px, o.plan.od.py); for (const p of o.plan.let ? polja.slice(-1) : polja) { const s = sredina(S, p.x, p.y); ctx.lineTo(s.x, s.y); }
    ctx.strokeStyle = b; ctx.lineWidth = d * R; ctx.setLineDash([.01, .3 * R]); ctx.stroke(); ctx.setLineDash([]);
  }
}
/* pločica s cijenom na odredištu */
function crtajCijenu(S, o) {
  const p = o.plan.polja.at(-1), s = sredina(S, p.x, p.y), r = Math.max(12, R * .4);
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fillStyle = o.moze ? '#f0c25a' : '#a8322a'; ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = o.moze ? TINTA : '#fff'; ctx.font = `700 ${r * 1.25}px ${SLOVA}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.plan.cijena, s.x, s.y + r * .43);
}
/* granata: izbliza ravno, izdaleka u luku; na početku bljesak iz cijevi */
function crtajHitac({ a, b, k, luk }) {
  if (a.vrsta === 'bombarder') {                     // tri bombe padaju na metu
    const x0 = a.px + (b.px - a.px) * .45, y0 = Math.min(a.py, b.py) - R * .9;
    for (let i = 0; i < 3; i++) { const u = Math.max(0, Math.min(1, k * 1.5 - i * .22)); if (!u || u === 1) continue; const x = x0 + (b.px - x0) * u + (i - 1) * R * .2, y = y0 + (b.py - y0) * u * u;
      ctx.beginPath(); ctx.ellipse(x, y, R * .07, R * .15, (b.px - x0) / R * -.3, 0, 7); ctx.fillStyle = '#4b4a44'; ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = R * .035; ctx.stroke(); }
    return;
  }
  if (['pjesadija', 'lovac', 'protuzracna'].includes(a.vrsta)) {      // rafal
    const y1 = a.py - R * (.15 + .3 * a.visina), y2 = b.py - R * (.15 + .3 * b.visina);
    for (let i = 0; i < 5; i++) { const u = k * 1.9 - i * .22; if (u < 0 || u > 1) continue; const t = v => [a.px + (b.px - a.px) * (.2 + v * .7), y1 + (y2 - y1) * (.2 + v * .7) + (i % 3 - 1) * R * .07];
      ctx.beginPath(); ctx.moveTo(...t(Math.max(0, u - .16))); ctx.lineTo(...t(u)); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = Math.max(1.5, R * .05); ctx.stroke(); }
    return;
  }
  const ya = a.py - R * (.15 + .3 * a.visina), yb = b.py - R * (.15 + .3 * b.visina);
  const t = u => ({ x: a.px + (b.px - a.px) * u, y: ya + (yb - ya) * u - (luk ? Math.sin(u * Math.PI) * R * 1.6 : 0) }), p = t(.2 + k * .8), q = t(Math.max(.2, .06 + k * .8));
  for (const [boja, d] of [[TINTA, .16], ['#ffe9a8', .08]]) { ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.strokeStyle = boja; ctx.lineWidth = d * R; ctx.stroke(); }
  if (k < .35) { const s = t(.3); ctx.beginPath(); ctx.arc(s.x, s.y, R * .24 * (1 - k * 2), 0, 7); ctx.fillStyle = '#ffd76a'; ctx.fill(); }
}
/* dim nad uništenom jedinicom i prašina iza vozila; mjesto je polje na karti, pa prati pomicanje karte */
function crtajOblak(S, { x, y, k, dim }) {
  const s = sredina(S, x, y), n = dim ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const f = dim ? (k * 1.4 + i / n) % 1 : k, r = R * (dim ? .1 + f * .24 : .1 + k * .16); ctx.globalAlpha = (dim ? (1 - f) * .6 * Math.min(1, (1 - k) * 3) : (1 - k) * .45);
    ctx.beginPath(); ctx.arc(s.x + (dim ? Math.sin(f * 4 + i) * R * .1 + f * R * .25 : (i - 1) * R * .24), s.y + R * .35 - (dim ? f * R * 1.2 : k * R * .15), r, 0, 7); ctx.fillStyle = dim ? '#38342e' : '#d9c79b'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function crtajPrasak({ l, k, velik }) {
  const r = R * (velik ? .75 : .5); ctx.globalAlpha = 1 - k;
  for (const [boja, f, n] of [['#4a443a', 1, 7], ['#e8702a', .75, 6], ['#ffdf7a', .45, 5]]) { ctx.fillStyle = boja; for (let i = 0; i < n; i++) { const a = i * 6.28 / n + f * 3, d = r * f * (.3 + k * .7); ctx.beginPath(); ctx.arc(l.px + Math.cos(a) * d, l.py + Math.sin(a) * d * .8, r * f * .42 * (1 - k * .4), 0, 7); ctx.fill(); } }
  ctx.globalAlpha = 1;
}
