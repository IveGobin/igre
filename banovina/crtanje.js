'use strict';
/* Crtanje na platno. Karta se nacrta jednom u pozadinsku sliku, a preko nje oznake i jedinice. */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const V3 = Math.sqrt(3), TINTA = '#231a14';
const VISINA_TERENA = { trava: 0, suma: 0, brdo: .2, voda: -.17 };   // koliko je polje uzdignuto, u polumjerima heksa
const BOJE = {
  trava: ['#93ab55', '#8ba450', '#9ab15c'], suma: ['#66884a', '#5f8146'],
  brdo: ['#bb9f61', '#b3975a'], voda: ['#3d8299', '#3a7c93'],
};
const BOK = { trava: '#6d5a38', suma: '#57492f', brdo: '#7d6238', voda: '#24576a' };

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

/* konjanik gleda udesno, noge su na 0,0, a visok je oko 135 jedinica; hod je faza koraka ili 0 u mirovanju */
function konjanik(c, hod) {
  const oblik = (boja, f, deb = 4) => { c.beginPath(); f(); c.fillStyle = boja; c.fill(); c.strokeStyle = TINTA; c.lineWidth = deb; c.stroke(); };
  const crta = (boja, deb, ...t) => { for (const [b, d] of [[TINTA, deb + 6], [boja, deb]]) { c.beginPath(); for (const p of t) c.lineTo(...p); c.strokeStyle = b; c.lineWidth = d; c.stroke(); } };
  const noga = (x, boja, faza) => { const z = hod ? Math.sin(hod + faza) * 15 : 0, dig = hod ? Math.max(0, Math.cos(hod + faza)) * 9 : 0; crta(boja, 7, [x, -34], [x + z * .5 + 2, -17 - dig * .4], [x + z, -3 - dig]); };
  c.lineCap = c.lineJoin = 'round';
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
  const oblik = (boja, f, deb = 4) => { c.beginPath(); f(); c.fillStyle = boja; c.fill(); c.strokeStyle = TINTA; c.lineWidth = deb; c.stroke(); };
  const crta = (boja, deb, ...t) => { for (const [b, d] of [[TINTA, deb + 6], [boja, deb]]) { c.beginPath(); for (const p of t) c.lineTo(...p); c.strokeStyle = b; c.lineWidth = d; c.stroke(); } };
  const z = hod ? Math.sin(hod) * 14 : 0;
  c.lineCap = c.lineJoin = 'round';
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
const CRTEZI = { konjanik, ork }, BOJA_STRANE = { mi: '#3f7fd0', oni: '#cc4334' };

/* pločica s HP-om pod nogama: puni se bojom strane, a brojka je točan HP */
function crtajHP(l) {
  const w = Math.max(30, R * 1.2), h = Math.max(14, R * .5), x = l.px - w / 2, y = l.py + R * .4;
  ctx.globalAlpha = l.vidi;
  ctx.fillStyle = TINTA; ctx.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
  ctx.fillStyle = '#4b4540'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = BOJA_STRANE[l.strana]; ctx.fillRect(x, y, w * l.hp / VRSTE[l.vrsta].hp, h);
  natpis(String(Math.round(l.hp)), l.px, y + h * .82, h * .95, '#fff');
  ctx.globalAlpha = 1;
}
function natpis(t, x, y, vel, boja) {
  ctx.font = `700 ${vel}px "Palatino Linotype", Palatino, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  ctx.strokeStyle = TINTA; ctx.lineWidth = Math.max(2.5, vel * .2); ctx.strokeText(t, x, y); ctx.fillStyle = boja; ctx.fillText(t, x, y);
}

function crtajJedinicu(l, oznacena) {
  ctx.save(); ctx.globalAlpha = l.vidi; ctx.translate(l.px, l.py + R * .3); ctx.scale(R, R);
  ctx.fillStyle = '#15180c66'; ctx.beginPath(); ctx.ellipse(0, 0, .62, .24, 0, 0, 7); ctx.fill();
  if (oznacena) { ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = .09; ctx.beginPath(); ctx.ellipse(0, 0, .72, .32, 0, 0, 7); ctx.stroke(); }
  ctx.scale(l.lijevo ? -.0125 : .0125, .0125); if (l.pogoden) ctx.filter = 'brightness(1.8)'; CRTEZI[l.vrsta](ctx, l.hod); ctx.restore();
}

/* o: likovi, odabran, doseg (popis polja), mete (polja koja smije napasti), meta (dodirnuti neprijatelj), brojke (štete u zraku), plan, moze (ima li MP-a za plan), polje (dodirnuto, bez plana) */
function crtaj(S, o) {
  if (!podloga) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(podloga, 0, 0);
  ctx.scale(cv.width / W, cv.height / H); ctx.lineCap = ctx.lineJoin = 'round';
  for (const p of o.doseg) {
    const s = sredina(S, p.x, p.y);
    heks(ctx, s, R * .9); ctx.fillStyle = '#fff0b04a'; ctx.fill(); ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = Math.max(1.5, R * .06); ctx.stroke();
  }
  if (o.polje) { heks(ctx, sredina(S, o.polje.x, o.polje.y), R * .88); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, R * .08); ctx.stroke(); }
  for (const p of o.mete) { heks(ctx, sredina(S, p.x, p.y), R * .9); ctx.fillStyle = '#d8281c66'; ctx.fill(); ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = Math.max(2, R * .09); ctx.stroke(); }
  if (o.plan) crtajPut(S, o);
  const redom = [...o.likovi].sort((a, b) => a.py - b.py);
  for (const l of redom) crtajJedinicu(l, l.id === o.odabran || l.id === o.meta);
  for (const l of redom) crtajHP(l);
  if (o.plan) crtajCijenu(S, o);
  for (const b of o.brojke) { ctx.globalAlpha = Math.min(1, (1 - b.k) * 2.5); natpis(b.tekst, b.l.px, b.l.py - R * (1.1 + b.k * .5), Math.max(22, R * .85), '#ffd9cc'); ctx.globalAlpha = 1; }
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
