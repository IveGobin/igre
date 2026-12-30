'use strict';
/* Crtanje na platno. Karta se nacrta jednom u pozadinsku sliku, a preko nje oznake i jedinice. */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const V3 = Math.sqrt(3), TINTA = '#231a14';
const VISINA_TERENA = { trava: 0, suma: 0, brdo: .2, voda: -.17, stijena: 0, kolci: 0, mocvara: -.08, vidikovac: 0, grad: 0, rudnik: 0 };   // koliko je polje uzdignuto, u polumjerima heksa
const BOJE = {
  trava: ['#93ab55', '#8ba450', '#9ab15c'], suma: ['#66884a', '#5f8146'],
  brdo: ['#bb9f61', '#b3975a'], voda: ['#3d8299', '#3a7c93'],
  stijena: ['#84905a'], kolci: ['#a39a5c'], mocvara: ['#6f7a48', '#697445'], vidikovac: ['#93ab55'], grad: ['#b0a878'], rudnik: ['#9a9560'],
};
const BOK = { trava: '#6d5a38', suma: '#57492f', brdo: '#7d6238', voda: '#24576a', stijena: '#6d5a38', kolci: '#6d5a38', mocvara: '#4a452c', vidikovac: '#6d5a38', grad: '#6d5a38', rudnik: '#6d5a38' };

let W = 0, H = 0, R = 20, KY = .9, X0 = 0, Y0 = 0, podloga = null;   // R polumjer heksa, KY spljoštenost po visini

/* stalna "slučajna" vrijednost za polje, da ukrasi ne skaču */
function mrvica(x, y, i) { const v = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453; return v - Math.floor(v); }

function velicina(S) {
  const dpr = Math.min(3, devicePixelRatio || 1), r = cv.getBoundingClientRect();
  W = r.width; H = r.height;
  if (!W || !H) return;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const sir = 1.5 * S.sirina + .5, vis = V3 * (S.visina + .5);
  R = Math.min((W - 8) / sir, H / (vis * .8 + 1.6), 62);
  KY = Math.max(.8, Math.min(.95, (H / R - 1.6) / vis));
  X0 = (W - sir * R) / 2 + R;
  Y0 = (H - (vis * KY + 1.6) * R) / 2 + (1.1 + V3 / 2 * KY) * R;     // gore ostaje mjesta za koplje
  podloga = document.createElement('canvas'); podloga.width = cv.width; podloga.height = cv.height;
  const c = podloga.getContext('2d'); c.scale(dpr, dpr);
  const polja = S.tereni.map((t, i) => ({ t, x: i % S.sirina, y: Math.floor(i / S.sirina) }));
  polja.sort((a, b) => (a.y + (a.x & 1) / 2) - (b.y + (b.x & 1) / 2));   // straga prema naprijed
  for (const p of polja) crtajPolje(c, p);
  for (const p of polja) ukrasi(c, p);
}

/* sredina gornje plohe polja na zaslonu */
function sredina(S, x, y) { return { x: X0 + 1.5 * R * x, y: Y0 + (V3 * (y + (x & 1) / 2) * KY - VISINA_TERENA[teren(S, x, y)]) * R }; }

/* polje pod točkom: najbliža sredina, ali ne izvan heksa */
function poljeNa(S, px, py) {
  let naj = null, dn = R * R * 1.05;
  S.tereni.forEach((_, i) => {
    const x = i % S.sirina, y = Math.floor(i / S.sirina), s = sredina(S, x, y), d = (px - s.x) ** 2 + ((py - s.y) / KY) ** 2;
    if (d < dn) { dn = d; naj = { x, y }; }
  });
  return naj;
}

const vrh = (s, k, r = R) => [s.x + Math.cos(k * Math.PI / 3) * r, s.y + Math.sin(k * Math.PI / 3) * r * KY];
function heks(c, s, r = R) { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(...vrh(s, k, r)); c.closePath(); }

function crtajPolje(c, { t, x, y }) {
  const s = { x: X0 + 1.5 * R * x, y: Y0 + (V3 * (y + (x & 1) / 2) * KY - VISINA_TERENA[t]) * R }, dub = (VISINA_TERENA[t] + .36) * R;
  c.beginPath(); for (let k = 0; k < 4; k++) c.lineTo(...vrh(s, k));
  for (let k = 3; k >= 0; k--) { const v = vrh(s, k); c.lineTo(v[0], v[1] + dub); }
  c.closePath(); c.fillStyle = BOK[t]; c.fill();
  heks(c, s, R + .4); c.fillStyle = BOJE[t][Math.floor(mrvica(x, y, 1) * BOJE[t].length)]; c.fill();
  heks(c, s, R - .5); c.strokeStyle = t === 'voda' ? '#1d4a5c70' : '#2a2a1450'; c.lineWidth = Math.max(1, R * .035); c.stroke();
}

function ukrasi(c, { t, x, y }) {
  const m = i => mrvica(x, y, i);
  c.save(); c.translate(X0 + 1.5 * R * x, Y0 + (V3 * (y + (x & 1) / 2) * KY - VISINA_TERENA[t]) * R); c.scale(R, R);
  c.lineCap = c.lineJoin = 'round';
  if (t === 'trava') {
    c.strokeStyle = '#6c853c'; c.lineWidth = .05;
    for (let i = 0; i < 4; i++) {
      const a = m(i + 2) * 6.28, d = .3 + m(i + 9) * .4, u = Math.cos(a) * d, v = Math.sin(a) * d * KY;
      c.beginPath(); c.moveTo(u - .06, v - .1); c.lineTo(u, v); c.lineTo(u + .07, v - .12); c.stroke();
    }
    if (m(20) > .6) for (let i = 0; i < 3; i++) { c.fillStyle = m(21) > .5 ? '#f3ead6' : '#e8c451'; c.beginPath(); c.arc(-.35 + m(i + 22) * .7, .2 + m(i + 26) * .3, .045, 0, 7); c.fill(); }
  } else if (t === 'voda') {
    c.strokeStyle = '#8cc3cc'; c.lineWidth = .055;
    for (let i = 0; i < 3; i++) {
      const u = -.45 + m(i + 2) * .5, v = (-.42 + i * .38) * KY;
      c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo(u + .1, v - .1, u + .2, v); c.quadraticCurveTo(u + .3, v + .1, u + .4, v); c.stroke();
    }
  } else if (t === 'brdo') {
    for (const [u, v, r] of [[.28, -.12, .44], [-.32, .02, .5], [.2, .42, .36]]) {
      c.beginPath(); c.moveTo(u - r, v); c.quadraticCurveTo(u - r * .3, v - r * 1.75, u + r * .25, v - r * .75); c.quadraticCurveTo(u + r * .8, v - r * .5, u + r, v); c.closePath();
      c.fillStyle = '#cfb676'; c.fill(); c.strokeStyle = '#6b5230'; c.lineWidth = .05; c.stroke();
      c.beginPath(); c.moveTo(u + r * .02, v - r * .93); c.quadraticCurveTo(u + r * .1, v - r * .4, u + r * .35, v - .03); c.lineTo(u + r * .93, v - .03); c.quadraticCurveTo(u + r * .7, v - r * .55, u + r * .25, v - r * .72); c.closePath();
      c.fillStyle = '#93743f'; c.fill();
    }
  } else if (t === 'stijena') {
    c.strokeStyle = '#33322f'; c.lineWidth = .055;
    for (const [u, v, r, h] of [[.22, -.1, .5, 1], [-.32, .12, .46, .8], [.25, .45, .4, .5]]) {
      const lik = (boja, ...t) => { c.beginPath(); for (const p of t) c.lineTo(...p); c.closePath(); c.fillStyle = boja; c.fill(); };
      const a = [u - r, v], b = [u - r * .65, v - h * .6], d = [u - r * .1, v - h], e = [u + r * .55, v - h * .7], f = [u + r, v];
      lik('#a9a79d', a, b, d, e, f); lik('#77756e', d, e, f, [u + r * .15, v], [u + r * .05, v - h * .5]);
      c.beginPath(); for (const p of [a, b, d, e, f]) c.lineTo(...p); c.closePath(); c.stroke();
    }
  } else if (t === 'mocvara') {
    for (const [u, v, a, b] of [[-.28, -.3, .36, .17], [.3, -.02, .42, .2], [-.24, .36, .4, .18]]) {
      c.beginPath(); c.ellipse(u, v * KY, a, b, 0, 0, 7); c.fillStyle = '#3b5a50'; c.fill(); c.strokeStyle = '#4d5a34'; c.lineWidth = .045; c.stroke();
      c.strokeStyle = '#7fa08a'; c.lineWidth = .035; c.beginPath(); c.moveTo(u - a * .5, v * KY); c.lineTo(u + a * .1, v * KY); c.stroke();
    }
    for (let i = 0; i < 5; i++) {                      // trska
      const u = -.62 + i * .3 + m(i + 2) * .1, v = (i % 2 ? .3 : -.12) * KY + m(i + 9) * .12, h = .32 + m(i + 15) * .12;
      c.strokeStyle = '#a9ad5a'; c.lineWidth = .045; c.beginPath(); c.moveTo(u, v); c.lineTo(u + .03, v - h); c.moveTo(u + .02, v); c.lineTo(u + .13, v - h * .7); c.stroke();
      c.strokeStyle = '#5c3b22'; c.lineWidth = .085; c.beginPath(); c.moveTo(u + .03, v - h); c.lineTo(u + .035, v - h - .1); c.stroke();
    }
  } else if (t === 'vidikovac') {
    const lik = (boja, ...t) => { c.beginPath(); for (const p of t) c.lineTo(...p); c.closePath(); c.fillStyle = boja; c.fill(); c.strokeStyle = '#33291f'; c.lineWidth = .055; c.stroke(); };
    c.fillStyle = '#2a2a1455'; c.beginPath(); c.ellipse(0, .12, .5, .2, 0, 0, 7); c.fill();
    lik('#b3ab9a', [-.34, .12], [-.27, -1], [.27, -1], [.34, .12]); lik('#8d8576', [.08, .12], [.08, -1], [.27, -1], [.34, .12]);
    lik('#cfc7b4', [-.4, -1], [-.4, -1.32], [-.22, -1.32], [-.22, -1.2], [-.09, -1.2], [-.09, -1.32], [.09, -1.32], [.09, -1.2], [.22, -1.2], [.22, -1.32], [.4, -1.32], [.4, -1]);
    lik('#33291f', [-.06, -.62], [-.06, -.82], [.04, -.82], [.04, -.62]);
    c.strokeStyle = '#33291f'; c.lineWidth = .06; c.beginPath(); c.moveTo(0, -1.2); c.lineTo(0, -1.85); c.stroke(); lik('#f0c25a', [0, -1.85], [.36, -1.73], [0, -1.6]);
  } else if (t === 'grad') {
    const lik = (boja, ...t) => { c.beginPath(); for (const p of t) c.lineTo(...p); c.closePath(); c.fillStyle = boja; c.fill(); c.strokeStyle = '#33291f'; c.lineWidth = .05; c.stroke(); };
    const kuca = (u, v, s, krov) => { lik('#e6d8b4', [u - s, v], [u - s, v - s], [u + s, v - s], [u + s, v]); lik(krov, [u - s * 1.25, v - s], [u, v - s * 2.2], [u + s * 1.25, v - s]); };
    lik('#a79f8d', [-.42, -.2], [-.42, -1.02], [-.14, -1.02], [-.14, -.2]); lik('#4d6a8f', [-.5, -1.02], [-.28, -1.42], [-.06, -1.02]);
    kuca(.12, -.3, .2, '#a8553a'); kuca(.5, -.22, .17, '#b56a3f');
    lik('#c4bba6', [-.8, .02], [-.8, -.32], [-.66, -.32], [-.66, -.24], [-.5, -.24], [-.5, -.32], [-.34, -.32], [-.34, -.24], [-.16, -.24], [-.16, -.32], [.16, -.32], [.16, -.24], [.34, -.24], [.34, -.32], [.5, -.32], [.5, -.24], [.66, -.24], [.66, -.32], [.8, -.32], [.8, .02]);
    lik('#5a4230', [-.1, .02], [-.1, -.14], [0, -.2], [.1, -.14], [.1, .02]);
  } else if (t === 'rudnik') {
    c.beginPath(); c.moveTo(-.72, .05); c.quadraticCurveTo(-.5, -.7, -.05, -.78); c.quadraticCurveTo(.5, -.72, .72, .05); c.closePath(); c.fillStyle = '#8d8064'; c.fill(); c.strokeStyle = '#3a3022'; c.lineWidth = .055; c.stroke();
    c.beginPath(); c.moveTo(-.26, .05); c.lineTo(-.22, -.4); c.lineTo(.22, -.4); c.lineTo(.26, .05); c.closePath(); c.fillStyle = '#1f1a15'; c.fill();
    for (const [a, b, d, e] of [[-.27, .06, -.23, -.42], [.27, .06, .23, -.42], [-.34, -.42, .34, -.42]]) for (const [boja, w] of [['#33291f', .15], ['#b98a52', .08]]) { c.strokeStyle = boja; c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    for (const [u, v, r] of [[-.52, .2, .09], [-.36, .27, .07], [.5, .16, .1], [.42, .3, .07]]) { c.beginPath(); c.arc(u, v, r, 0, 7); c.fillStyle = '#f0c25a'; c.fill(); c.strokeStyle = '#5e4413'; c.lineWidth = .04; c.stroke(); }
  } else if (t === 'kolci') {
    for (const [red, pomak] of [[-.2, 0], [.34, .16]]) for (let i = 0; i < 4; i++) {
      const u = -.62 + pomak + i * .32, v = red * KY + (i % 2) * .06;
      c.beginPath(); c.moveTo(u, v); c.lineTo(u + .24, v - .5); c.lineTo(u + .37, v - .62); c.lineTo(u + .36, v - .42); c.lineTo(u + .14, v + .03); c.closePath();
      c.fillStyle = '#b98a52'; c.fill(); c.strokeStyle = '#3f2c1a'; c.lineWidth = .05; c.stroke();
    }
  } else {
    const drva = [[-.1, -.5], [.42, -.4], [-.56, -.14], [.62, .02], [-.4, .36], [.3, .5]];
    drva.forEach(([u, v], i) => {
      u += (m(i + 2) - .5) * .12; v = (v + (m(i + 9) - .5) * .1) * KY;
      const h = .62 + m(i + 15) * .16;
      c.fillStyle = '#24361f55'; c.beginPath(); c.ellipse(u + .05, v, .2, .08, 0, 0, 7); c.fill();
      c.strokeStyle = '#4b3521'; c.lineWidth = .08; c.beginPath(); c.moveTo(u, v); c.lineTo(u, v - .15); c.stroke();
      c.beginPath(); c.moveTo(u, v - h); c.lineTo(u + .14, v - h * .55); c.lineTo(u + .09, v - h * .55); c.lineTo(u + .21, v - .12); c.lineTo(u - .21, v - .12); c.lineTo(u - .09, v - h * .55); c.lineTo(u - .14, v - h * .55); c.closePath();
      c.fillStyle = i % 2 ? '#35592f' : '#3f6736'; c.fill(); c.strokeStyle = '#1f3620'; c.lineWidth = .04; c.stroke();
    });
  }
  c.restore();
}

/* oblik s obrubom i crta s obrubom, zajedničko svim likovima */
function pero(c) {
  c.lineCap = c.lineJoin = 'round';
  const oblik = (boja, f, deb = 4) => { c.beginPath(); f(); c.fillStyle = boja; c.fill(); c.strokeStyle = TINTA; c.lineWidth = deb; c.stroke(); };
  const crta = (boja, deb, ...t) => { for (const [b, d] of [[TINTA, deb + 6], [boja, deb]]) { c.beginPath(); for (const p of t) c.lineTo(...p); c.strokeStyle = b; c.lineWidth = d; c.stroke(); } };
  return { oblik, crta };
}
/* konjanik gleda udesno, noge su na 0,0, a visok je oko 135 jedinica; hod je faza koraka ili 0 u mirovanju */
function konjanik(c, hod) {
  const { oblik, crta } = pero(c);
  const noga = (x, boja, faza) => { const z = hod ? Math.sin(hod + faza) * 15 : 0, dig = hod ? Math.max(0, Math.cos(hod + faza)) * 9 : 0; crta(boja, 7, [x, -34], [x + z * .5 + 2, -17 - dig * .4], [x + z, -3 - dig]); };
  if (hod) c.translate(0, -Math.abs(Math.sin(hod)) * 5);
  noga(-20, '#8d877d', 2); noga(25, '#8d877d', 5.1);
  crta('#d8d2c4', 9, [-34, -48], [-46, -38], [-46, -18]);                                                            // rep
  noga(-29, '#e9e4d8', 0); noga(16, '#e9e4d8', 3.1);
  oblik('#e9e4d8', () => { c.moveTo(10, -60); c.quadraticCurveTo(24, -88, 40, -92); c.lineTo(43, -101); c.lineTo(49, -91); c.quadraticCurveTo(60, -80, 65, -71); c.quadraticCurveTo(63, -62, 55, -64); c.quadraticCurveTo(46, -72, 42, -70); c.quadraticCurveTo(39, -52, 30, -36); c.closePath(); });   // vrat i glava
  crta('#8d877d', 3, [16, -73], [27, -87], [38, -93]);                                                              // griva
  oblik('#2b5797', () => { c.moveTo(-37, -50); c.quadraticCurveTo(-30, -62, -8, -59); c.quadraticCurveTo(14, -58, 34, -58); c.quadraticCurveTo(40, -38, 32, -18); c.lineTo(22, -24); c.lineTo(12, -17); c.lineTo(1, -24); c.lineTo(-10, -17); c.lineTo(-21, -24); c.lineTo(-34, -17); c.quadraticCurveTo(-42, -36, -37, -50); c.closePath(); });  // prekrivač
  c.fillStyle = '#f0c25a'; for (const x of [-26, 21]) { c.beginPath(); c.moveTo(x, -48); c.lineTo(x + 6, -39); c.lineTo(x, -30); c.lineTo(x - 6, -39); c.fill(); }
  crta('#c79a55', 4, [10, -42], [17, -136]);                                                                        // koplje i zastavica
  oblik('#f0c25a', () => { c.moveTo(16, -130); c.lineTo(-18, -122); c.lineTo(-10, -115); c.lineTo(-20, -106); c.lineTo(14, -106); c.closePath(); });
  crta('#7f8a90', 8, [-4, -56], [6, -40], [4, -26]);                                                                // noga jahača
  oblik('#9ba7ad', () => { c.moveTo(-17, -56); c.lineTo(-15, -86); c.quadraticCurveTo(-3, -94, 9, -86); c.lineTo(9, -56); c.closePath(); });
  crta('#9ba7ad', 7, [3, -80], [8, -68], [13, -71]);                                                                // ruka
  oblik('#c3ccd0', () => { c.arc(-2, -99, 12, Math.PI, 0); c.lineTo(9, -88); c.lineTo(-13, -88); c.closePath(); });
  c.fillStyle = TINTA; c.fillRect(0, -100, 11, 4);
  oblik('#1f3f70', () => { c.moveTo(-27, -82); c.lineTo(-5, -82); c.quadraticCurveTo(-4, -60, -16, -51); c.quadraticCurveTo(-28, -60, -27, -82); c.closePath(); });   // štit
  c.fillStyle = '#f3ead6'; c.fillRect(-18, -78, 4, 20); c.fillRect(-23, -73, 14, 4);
}

/* ork pješice, iste mjere kao konjanik */
function ork(c, hod) {
  const { oblik, crta } = pero(c);
  const z = hod ? Math.sin(hod) * 14 : 0;
  if (hod) c.translate(0, -Math.abs(Math.cos(hod)) * 4);
  crta('#5f8a3c', 13, [-22, -74], [-36, -54], [-28, -40]);                                                          // stražnja ruka
  crta('#4a3524', 14, [-12, -32], [-14 - z * .4, -16], [-14 - z, -4]); crta('#5a4230', 14, [12, -32], [15 + z * .4, -16], [15 + z, -4]);
  oblik('#6b4a30', () => { c.moveTo(-27, -80); c.quadraticCurveTo(0, -96, 27, -80); c.quadraticCurveTo(30, -50, 20, -26); c.lineTo(8, -20); c.lineTo(0, -27); c.lineTo(-9, -20); c.lineTo(-21, -26); c.quadraticCurveTo(-32, -52, -27, -80); c.closePath(); });
  c.strokeStyle = '#a8322a'; c.lineWidth = 9; c.beginPath(); c.moveTo(-23, -45); c.lineTo(24, -45); c.stroke();     // pojas
  oblik('#d9c79a', () => { c.arc(1, -45, 6, 0, 7); }, 3);
  crta('#7a5733', 5, [34, -18], [38, -122]);                                                                        // sjekira
  oblik('#b4bec2', () => { c.moveTo(37, -120); c.quadraticCurveTo(58, -128, 66, -112); c.quadraticCurveTo(70, -94, 57, -80); c.quadraticCurveTo(52, -96, 36, -96); c.closePath(); });
  oblik('#8a7a62', () => { c.moveTo(-34, -72); c.lineTo(-29, -90); c.lineTo(-14, -88); c.lineTo(0, -92); c.lineTo(15, -88); c.lineTo(30, -90); c.lineTo(34, -72); c.lineTo(22, -78); c.lineTo(10, -70); c.lineTo(-2, -77); c.lineTo(-14, -70); c.lineTo(-24, -78); c.closePath(); });   // krzno
  oblik('#7fae4c', () => { c.moveTo(-16, -106); c.lineTo(-31, -114); c.lineTo(-18, -96); c.closePath(); });          // uho
  oblik('#7fae4c', () => { c.moveTo(-17, -104); c.quadraticCurveTo(-14, -124, 5, -123); c.quadraticCurveTo(22, -121, 22, -104); c.quadraticCurveTo(28, -92, 20, -82); c.quadraticCurveTo(4, -76, -11, -86); c.closePath(); });
  c.fillStyle = TINTA; c.fillRect(3, -109, 19, 4); c.fillRect(3, -92, 17, 3);
  c.fillStyle = '#ffdf5c'; c.fillRect(9, -105, 7, 5);
  c.fillStyle = '#fff6dc'; for (const x of [5, 16]) { c.beginPath(); c.moveTo(x - 3, -90); c.lineTo(x, -101); c.lineTo(x + 3, -90); c.fill(); }   // kljove
  crta('#7fae4c', 13, [24, -74], [38, -62], [36, -48]);                                                             // prednja ruka
}
function pjesak(c, hod) {
  const { oblik, crta } = pero(c), z = hod ? Math.sin(hod) * 13 : 0;
  if (hod) c.translate(0, -Math.abs(Math.cos(hod)) * 4);
  crta('#6b5a48', 10, [-8, -36], [-9 - z * .4, -18], [-9 - z, -4]); crta('#7d6a55', 10, [9, -36], [11 + z * .4, -18], [11 + z, -4]);
  crta('#c79a55', 4, [27, -6], [31, -134]);                                                                         // koplje
  oblik('#c3ccd0', () => { c.moveTo(31, -152); c.lineTo(39, -134); c.lineTo(31, -126); c.lineTo(24, -134); c.closePath(); });
  oblik('#2b5797', () => { c.moveTo(-18, -80); c.quadraticCurveTo(0, -92, 18, -80); c.lineTo(20, -26); c.lineTo(8, -32); c.lineTo(0, -25); c.lineTo(-9, -32); c.lineTo(-20, -26); c.closePath(); });
  crta('#9ba7ad', 9, [14, -76], [25, -62], [29, -66]);                                                              // ruka s kopljem
  oblik('#e8bd94', () => { c.arc(3, -96, 14, 0, 7); });
  c.fillStyle = TINTA; c.fillRect(8, -98, 4, 5);
  oblik('#9ba7ad', () => { c.moveTo(-13, -96); c.quadraticCurveTo(-13, -119, 3, -119); c.quadraticCurveTo(19, -119, 19, -101); c.lineTo(26, -99); c.lineTo(-20, -96); c.closePath(); });
  oblik('#f0c25a', () => { c.ellipse(-9, -56, 23, 27, 0, 0, 7); }, 5);                                              // okrugli štit
  c.fillStyle = '#2b5797'; c.beginPath(); c.ellipse(-9, -56, 16, 19, 0, 0, 7); c.fill();
  oblik('#f0c25a', () => { c.arc(-9, -56, 6, 0, 7); }, 3);
}
/* strijelac i goblin dijele crtež; goblin je manji, zelen i ima uši */
function lukom(c, hod, b, goblin) {
  const { oblik, crta } = pero(c), z = hod ? Math.sin(hod) * 13 : 0;
  if (hod) c.translate(0, -Math.abs(Math.cos(hod)) * 4);
  crta(b.noge, 9, [-7, -36], [-8 - z * .4, -18], [-8 - z, -4]); crta(b.noge, 9, [8, -36], [10 + z * .4, -18], [10 + z, -4]);
  oblik('#7a5733', () => { c.moveTo(-30, -86); c.lineTo(-18, -92); c.lineTo(-8, -48); c.lineTo(-20, -44); c.closePath(); });   // tobolac
  for (const x of [-29, -23]) crta('#f3ead6', 2, [x, -88], [x - 4, -101]);
  oblik(b.halja, () => { c.moveTo(-16, -80); c.quadraticCurveTo(0, -90, 16, -80); c.lineTo(18, -28); c.lineTo(0, -33); c.lineTo(-18, -28); c.closePath(); });
  c.strokeStyle = '#5a4230'; c.lineWidth = 6; c.beginPath(); c.moveTo(-15, -50); c.lineTo(16, -50); c.stroke();
  crta(b.koza, 8, [8, -76], [24, -68], [38, -70]);
  for (const [boja, d] of [[TINTA, 11], ['#c08a48', 5]]) { c.beginPath(); c.moveTo(28, -116); c.quadraticCurveTo(58, -70, 28, -24); c.strokeStyle = boja; c.lineWidth = d; c.stroke(); }
  c.strokeStyle = '#f3ead6'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(28, -116); c.lineTo(18, -70); c.lineTo(28, -24); c.stroke();
  crta('#e8dcc0', 2.5, [16, -70], [54, -70]);                                                                       // strijela
  crta(b.halja, 8, [-8, -76], [2, -62], [15, -69]);
  if (goblin) for (const s of [-1, 1]) oblik(b.koza, () => { c.moveTo(3 + s * 12, -103); c.lineTo(3 + s * 36, -112); c.lineTo(3 + s * 13, -91); c.closePath(); });
  oblik(b.koza, () => { c.arc(3, -96, 14, 0, 7); });
  c.fillStyle = goblin ? '#ffdf5c' : TINTA; c.fillRect(7, -99, 5, 5);
  if (goblin) { c.fillStyle = '#fff6dc'; c.beginPath(); c.moveTo(6, -88); c.lineTo(9, -94); c.lineTo(12, -88); c.fill(); }
  oblik(b.kapa, () => { c.moveTo(-14, -92); c.quadraticCurveTo(-18, -114, -28, -116); c.quadraticCurveTo(4, -128, 19, -102); c.quadraticCurveTo(4, -110, -4, -100); c.quadraticCurveTo(-6, -90, -4, -82); c.closePath(); });
}
const strijelac = (c, hod) => lukom(c, hod, { koza: '#e8bd94', halja: '#3f7fd0', kapa: '#2b5797', noge: '#6b5a48' });
const goblin = (c, hod) => { c.scale(.84, .84); lukom(c, hod, { koza: '#b3bf45', halja: '#8c3a2c', kapa: '#6e2a20', noge: '#8f9a36' }, true); };
/* krokodil do pola u vodi */
function krokodil(c, hod) {
  const { oblik, crta } = pero(c);
  c.translate(0, -12 + (hod ? Math.sin(hod) * 3 : 0)); c.scale(1.12, 1.12);
  oblik('#5f7d3e', () => { c.moveTo(-68, -4); c.quadraticCurveTo(-46, -32, -14, -36); c.quadraticCurveTo(10, -38, 22, -34); c.lineTo(24, 2); c.quadraticCurveTo(-20, 8, -68, -4); c.closePath(); });
  for (const x of [-44, -30, -16, -2, 12]) oblik('#7f9d4d', () => { c.moveTo(x - 8, -28 - (x + 44) * .13); c.lineTo(x, -42 - (x + 44) * .12); c.lineTo(x + 8, -30 - (x + 44) * .13); c.closePath(); }, 3);
  oblik('#c9c98a', () => { c.moveTo(14, -10); c.lineTo(62, -4); c.lineTo(58, 5); c.lineTo(16, 5); c.closePath(); });   // donja čeljust
  oblik('#6f9146', () => { c.moveTo(12, -36); c.quadraticCurveTo(20, -52, 32, -44); c.lineTo(68, -34); c.quadraticCurveTo(74, -28, 68, -22); c.lineTo(18, -12); c.closePath(); });
  c.fillStyle = '#fff6dc'; for (const x of [32, 42, 52, 62]) { c.beginPath(); c.moveTo(x - 4, -20 + (32 - x) * .15); c.lineTo(x, -8); c.lineTo(x + 4, -20 + (32 - x) * .15); c.fill(); }
  oblik('#ffdf5c', () => { c.arc(27, -42, 5, 0, 7); }, 3); c.fillStyle = TINTA; c.fillRect(27, -45, 2.5, 6);
  c.strokeStyle = '#9cc9cc'; c.lineWidth = 4; c.beginPath(); c.moveTo(-72, 7); c.quadraticCurveTo(-30, 14, 4, 8); c.quadraticCurveTo(36, 3, 70, 10); c.stroke();
}
const CRTEZI = { konjanik, ork, pjesak, strijelac, goblin, krokodil }, BOJA_STRANE = { mi: '#3f7fd0', oni: '#cc4334', neman: '#8f5bb5' };
const bojaLika = l => l.gotov ? '#6f8299' : BOJA_STRANE[l.strana];

/* mala pilula s HP-om u donjem desnom kutu heksa: puni se bojom strane, a brojka je točan HP */
function crtajHP(l) {
  const w = Math.max(21, R * .8), h = Math.max(12.5, R * .4), x = l.px + R * .78 - w, y = l.py + R * .72 - h;
  ctx.save(); ctx.globalAlpha = l.vidi;
  ctx.beginPath(); ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, h); ctx.fillStyle = TINTA; ctx.fill();
  if (l.odnos) {                                     // strelica: zelena gore je naša prednost, crvena dolje njegova
    const g = l.odnos > 0 ? -1 : 1, u = l.px - R * .56, v = y + h / 2, r = h * .5;
    ctx.beginPath(); ctx.moveTo(u, v + g * r); ctx.lineTo(u + r, v - g * r * .8); ctx.lineTo(u - r, v - g * r * .8); ctx.closePath();
    ctx.fillStyle = l.odnos > 0 ? '#9be04f' : '#ff6a52'; ctx.strokeStyle = TINTA; ctx.lineWidth = 3; ctx.stroke(); ctx.fill();
  }
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.clip();
  ctx.fillStyle = '#4b4540'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = bojaLika(l); ctx.fillRect(x, y, w * l.hp / VRSTE[l.vrsta].hp, h);
  if (l.gubi) { ctx.fillStyle = '#ffd27a'; const h2 = Math.max(0, l.hp - l.gubi), m = VRSTE[l.vrsta].hp; ctx.fillRect(x + w * h2 / m, y, w * (l.hp - h2) / m, h); }
  ctx.restore(); ctx.globalAlpha = l.vidi;
  natpis(String(Math.round(l.hp)), x + w / 2, y + h * .82, h * .95, '#fff');
  ctx.globalAlpha = 1;
}
function natpis(t, x, y, vel, boja) {
  ctx.font = `700 ${vel}px "Palatino Linotype", Palatino, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  ctx.strokeStyle = TINTA; ctx.lineWidth = Math.max(2.5, vel * .2); ctx.strokeText(t, x, y); ctx.fillStyle = boja; ctx.fillText(t, x, y);
}

function crtajJedinicu(l, oznacena) {
  ctx.save(); ctx.globalAlpha = l.vidi; ctx.translate(l.px, l.py + R * .5); ctx.scale(R, R);
  ctx.beginPath(); ctx.ellipse(0, 0, .52, .19, 0, 0, 7); ctx.fillStyle = bojaLika(l); ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = .06; ctx.stroke();   // podložak u boji strane
  if (oznacena) { ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = .09; ctx.beginPath(); ctx.ellipse(0, 0, .62, .27, 0, 0, 7); ctx.stroke(); }
  ctx.scale(l.lijevo ? -.0096 : .0096, .0096); if (l.pogoden) ctx.filter = 'brightness(1.8)'; CRTEZI[l.vrsta](ctx, l.hod); ctx.restore();
}

/* o: vlasnik (polje -> strana), vidi (polja koja vidimo, ostala su u magli), likovi, odabran, doseg (popis polja), mete (polja koja smije napasti; tek: tek nakon planiranog hoda), strijele, meta (dodirnuti neprijatelj), brojke (štete u zraku), plan, moze (ima li MP-a za plan), polje (dodirnuto, bez plana) */
function crtaj(S, o) {
  if (!podloga) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(podloga, 0, 0);
  ctx.scale(cv.width / W, cv.height / H); ctx.lineCap = ctx.lineJoin = 'round';
  ctx.fillStyle = '#17252eb0';
  o.vidi.forEach((v, i) => { if (!v) { heks(ctx, sredina(S, i % S.sirina, Math.floor(i / S.sirina)), R + .5); ctx.fill(); } });
  S.tereni.forEach((t, i) => { if (TERENI[t].prihod) crtajZastavu(sredina(S, i % S.sirina, Math.floor(i / S.sirina)), t, o.vlasnik[i]); });
  for (const p of o.doseg) {
    const s = sredina(S, p.x, p.y);
    heks(ctx, s, R * .9); ctx.fillStyle = '#fff0b04a'; ctx.fill(); ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = Math.max(1.5, R * .06); ctx.stroke();
  }
  if (o.polje) { heks(ctx, sredina(S, o.polje.x, o.polje.y), R * .88); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, R * .08); ctx.stroke(); }
  for (const p of o.mete) { heks(ctx, sredina(S, p.x, p.y), R * .9); ctx.fillStyle = '#d8281c66'; if (!o.tek) ctx.fill(); ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = Math.max(2, R * .09); ctx.stroke(); }
  if (o.plan) crtajPut(S, o);
  const redom = o.likovi.filter(l => !l.skriven).sort((a, b) => a.py - b.py);
  for (const l of redom) crtajJedinicu(l, l.id === o.odabran || l.id === o.meta);
  for (const l of redom) crtajHP(l);
  if (o.plan) crtajCijenu(S, o);
  for (const s of o.strijele) crtajStrijelu(s);
  for (const b of o.brojke) { ctx.globalAlpha = Math.min(1, (1 - b.k) * 2.5); natpis(b.tekst, Math.max(R, Math.min(W - R, b.l.px)), b.l.py - R * ((b.visina ?? 1.1) + b.k * .5), Math.max(22, R * .85), b.boja || '#ffd9cc'); ctx.globalAlpha = 1; }
}
/* zastava u boji vlasnika, bijela dok je posjed ničiji */
function crtajZastavu(s, t, cija) {
  const x = s.x - (t === 'grad' ? .28 : .5) * R, y = s.y - (t === 'grad' ? 1.4 : .5) * R;
  ctx.beginPath(); ctx.moveTo(x, y + R * .06); ctx.lineTo(x, y - R * .62); ctx.strokeStyle = TINTA; ctx.lineWidth = Math.max(1.5, R * .08); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - R * .62); ctx.lineTo(x + R * .52, y - R * .43); ctx.lineTo(x, y - R * .22); ctx.closePath();
  ctx.fillStyle = cija ? BOJA_STRANE[cija] : '#e9e4d8'; ctx.fill(); ctx.lineWidth = Math.max(1, R * .05); ctx.stroke();
}
function crtajPut(S, o) {
  const boja = o.moze ? '#fffaf0' : '#ff9a80', polja = o.plan.polja, kraj = sredina(S, polja.at(-1).x, polja.at(-1).y);
  heks(ctx, kraj, R * .88); ctx.strokeStyle = boja; ctx.lineWidth = Math.max(2.5, R * .11); ctx.stroke();
  for (const [b, d] of [[TINTA, .22], [boja, .12]]) {
    ctx.beginPath(); ctx.moveTo(o.plan.od.px, o.plan.od.py); for (const p of polja) { const s = sredina(S, p.x, p.y); ctx.lineTo(s.x, s.y); }
    ctx.strokeStyle = b; ctx.lineWidth = d * R; ctx.setLineDash([.01, .3 * R]); ctx.stroke(); ctx.setLineDash([]);
  }
}
/* pločica s cijenom na odredištu */
function crtajCijenu(S, o) {
  const p = o.plan.polja.at(-1), s = sredina(S, p.x, p.y), r = Math.max(12, R * .44);
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fillStyle = o.moze ? '#f0c25a' : '#a8322a'; ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = o.moze ? TINTA : '#fff'; ctx.font = `700 ${r * 1.3}px "Palatino Linotype", Palatino, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.plan.cijena, s.x, s.y + r * .42);
}
function crtajStrijelu({ a, b, k }) {
  const luk = u => ({ x: a.px + (b.px - a.px) * u, y: a.py - R * .55 + (b.py - a.py) * u - Math.sin(u * Math.PI) * R * .6 }), p = luk(k), q = luk(Math.max(0, k - .16));
  for (const [boja, d] of [[TINTA, .16], ['#fff3cf', .07]]) { ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.strokeStyle = boja; ctx.lineWidth = d * R; ctx.stroke(); }
}
