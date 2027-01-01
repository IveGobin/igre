'use strict';
/* Sličice od piksela: znak je boja, x je boja teksta. Mjesta se crtaju na malo platno i povećavaju bez zaglađivanja. */
const BOJE = { x: 'currentColor', k: '#0b1011', w: '#f1f5ee', s: '#9fb0ae', d: '#566664', g: '#34d399', G: '#1f8f68', l: '#8ee06a', L: '#4a9a3c', r: '#ef6a5b', R: '#a83a34', y: '#f4c95d', Y: '#b98a2c', b: '#7cc4f0', B: '#3a78a8', p: '#c79bf2', P: '#7d55b0', n: '#a8754a', N: '#6b4429', f: '#e8b48c', F: '#b57f5b' };
const IKONE = {
  acid: ['............', '..rrryyybb..', '..rrryyybb..', '..rrryyybb..', '..gggpppyy..', '..ggwpppyy..', '..gggpppyy..', '..bbbrrrgg..', '..bbbrrrgg..', '..bbbrrrgg..', '............', '............'],
  hasis: ['............', '............', '...nnnnnn...', '..nnnnnnnN..', '.nnnnnnnNN..', '.NNNNNNNNNN.', '.NnnnnnnNNN.', '.NnyyynnNNN.', '.NnnnnnnNN..', '.NNNNNNNN...', '............', '............'],
  heroin: ['..........s.', '.........s..', '....w...s...', '.....w.s....', '....wwyw....', '...wyyyww...', '..wyyyw..w..', '.swyyw......', '..sww.......', '.s.s........', 's...........', '............'],
  kokain: ['............', '....dd......', '...dssd.....', '....dd......', '...wwww.....', '..wwwwww....', '..wwswww....', '..wwwwsw....', '..wswwww....', '..swwwws....', '...ssss.....', '............'],
  kvaludi: ['............', '............', '..wwww......', '.wwwwww.....', '.wdwwdw.....', '.wwwwwsbbb..', '.swwwsbbbbb.', '..sssbdbbdb.', '.....bbbbbB.', '.....Bbbbb..', '......BBB...', '............'],
  marihuana: ['.....l......', '.....l......', '.l...l...l..', '.ll..l..ll..', '..ll.l.ll...', '..LllllL....', '...LlllL....', '.llLLlLLll..', '...L.L.L....', '.....L......', '.....L......', '............'],
  pejotl: ['............', '....rrrr....', '..rrwrrrrr..', '.rrrrrrwrrr.', '.rwrrrrrrrR.', '.RRRRRRRRRR.', '....wwws....', '....wwws.rr.', '....wwwsrrwr', '....wwwsRRRR', '...wwwwssws.', '............'],
  spid: ['............', '......yyy...', '.....yyy....', '....yyy.....', '...yyyyyy...', '......yyy...', '.....yyy....', '....yyy.....', '....yy......', '...yy.......', '...y........', '............'],
  trziste: ['............', '.xxxxxxxxxx.', '.x.xx.xx.xx.', '.x.xx.xx.xx.', '..xx.xx.xx..', '............', '..xxxxxxxx..', '..x......x..', '..x..xx..x..', '..x..xx..x..', '..x..xx..x..', '............'],
  put: ['............', '..xxxxxxxx..', '.xxxxxxxxxx.', '.x...xx...x.', '.x...xx...x.', '.x...xx...x.', '.xxxxxxxxxx.', '.xx.xxxx.xx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '..xx....xx..', '.xx......xx.'],
  banka: ['............', '.....xx.....', '...xxxxxx...', '.xxxxxxxxxx.', '............', '..xx.xx.xx..', '..xx.xx.xx..', '..xx.xx.xx..', '..xx.xx.xx..', '............', '.xxxxxxxxxx.', '............'],
  oprema: ['............', '............', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '...x..xxx...', '...x..xxx...', '....xx.xxx..', '.......xxx..', '........xxx.', '........xxx.', '............'],
  zaliha: ['............', '....xxxx....', '...x....x...', '..xxxxxxxx..', '.xxxxxxxxxx.', '.xx..xx..xx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '............'],
  ucinak: ['............', '.........xx.', '.........xx.', '.....xx..xx.', '.....xx..xx.', '.....xx..xx.', '.xx..xx..xx.', '.xx..xx..xx.', '.xx..xx..xx.', '............', '.xxxxxxxxxx.', '............'],
  meni: ['............', '............', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '............', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '............', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '............', '............'],
  kaput: ['....nNNn....', '...nnkknn...', '..nnNkkNnn..', '.nnnnNNnnnn.', '.nNnnnNnnNn.', '.nNnnyNnnNn.', '.nNnnnNnnNn.', '.nNNNNNNNNn.', '...nnyNnn...', '...nnnNnn...', '...nnnNnn...', '...nn..nn...'],
  palica: ['.........nn.', '........nnn.', '.......nnnN.', '......nnnN..', '......nnN...', '.....nnN....', '....nnN.....', '....nN......', '...nN.......', '..nN........', '.rr.........', '.r..........'],
  revolver: ['............', '............', '..........s.', '.sssssssssd.', '.dssssdddd..', '...dkkdss...', '...dkkdnn...', '....dd.nnn..', '........nn..', '........nnN.', '........NNN.', '............'],
  pistolj: ['............', '............', '.sssssssss..', '.sssssssssd.', '.ddddddddd..', '...d..dkk...', '....dd.kkk..', '.......kkk..', '........kkd.', '........kkd.', '........ddd.', '............'],
  sacmarica: ['............', '............', '............', 'ssssssss....', 'ddddddddss..', '..nnnn.dsnn.', '........dnnn', '.........nnn', '..........nn', '............', '............', '............'],
  jakna: ['............', '...dd..dd...', '..dkkddkkd..', '.dkkksskkkd.', '.dkkkskkkkd.', '.dkdksksdkd.', '.dkdkskkdkd.', '.dkdksksdkd.', '.dkdkskkdkd.', '...dkskkd...', '...dddddd...', '............'],
  prsluk: ['............', '...BB..BB...', '...Bb..bB...', '..BbBBBBbB..', '..BbbbbbbB..', '..BbwwwwbB..', '..BbbbbbbB..', '..BBBBBBBB..', '..BbB..BbB..', '..BbB..BbB..', '..BBBBBBBB..', '............'],
  doktor: ['............', '....wwww....', '...w....w...', '.wwwwwwwwww.', '.wwwwrrwwww.', '.wwwwrrwwww.', '.wwrrrrrrww.', '.wwrrrrrrww.', '.wwwwrrwwww.', '.wwwwrrwwww.', '.ssssssssss.', '............'],
  tvrdi: ['...BBBBBB...', '..BBByyBBB..', '..BBBBBBBB..', '.kkkkkkkkkk.', '..ffffffff..', '..fkkffkkf..', '..ffffffff..', '..ffNNNNff..', '..fffkkfff..', '...ffffff...', '.BBBbwwbBBB.', 'BBBBbwwbyBBB'],
};
/* odjeća dijeli krojač s jaknom, mijenjaju se samo boje */
for (const [ime, m] of [['trenirka', { d: 'B', k: 'b', s: 'w' }], ['suskavac', { d: 'P', k: 'p', s: 'g' }], ['koznjak', { d: 'N', k: 'n', s: 'y' }]]) IKONE[ime] = IKONE.jakna.map(r => r.replace(/[dks]/g, z => m[z]));
IKONE.kontrola = IKONE.tvrdi.map(r => r.replace(/y/g, 'w'));
function ikona(ime, vel = 32) {
  const c = IKONE[ime]; let t = '';
  c.forEach((red, y) => { for (let x = 0; x < red.length;) { const z = red[x]; let n = 1; while (red[x + n] === z) n++; if (z !== '.') t += `<path fill="${BOJE[z]}" d="M${x} ${y}h${n}v1h-${n}z"/>`; x += n; } });
  return `<svg class="ik" viewBox="0 0 12 12" width="${vel}" height="${vel}" shape-rendering="crispEdges" aria-hidden="true">${t}</svg>`;
}

/* ---------- mjesta ---------- */
function crtajMjesto(k, id, w, h) {
  const r = generator('slika|' + id), P = (b, x, y, a = 1, c = 1) => { k.fillStyle = b; k.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(c)); };
  const NEBO = { dubrava: ['#2b2440', '#7a3f52', '#d9825a'], remiza: ['#16263f', '#2f5170', '#d99a6a'], tresnjevka: ['#120f2b', '#3a2560', '#8a3f86'], slobostina: ['#12303a', '#2e6a70', '#e3b26a'], jarun: ['#1d2c36', '#48636c', '#93a9a6'], travno: ['#14233a', '#2f5560', '#c9a06a'], zagreb: ['#120f2b', '#3a2560', '#8a3f86'] }[id];
  const tlo = Math.round(h * .8);
  for (let y = 0; y < tlo; y++) { const t = y / tlo * 2, i = Math.min(1, Math.floor(t)), f = t - i; P((Math.floor(f * 4) + (y % 2)) / 4 > .6 ? NEBO[i + 1] : NEBO[i], 0, y, w); }
  const grad = (b, od, doo, sirina, prozor, gust = .35) => { for (let x = -2; x < w;) { const a = sirina + Math.floor(r() * sirina), v = od + Math.floor(r() * (doo - od)); P(b, x, tlo - v, a, v); for (let i = x + 1; i < x + a - 1; i += 2) for (let j = tlo - v + 2; j < tlo - 1; j += 3) if (r() < gust) P(prozor, i, j); x += a + (r() < .4 ? 1 : 0); } };
  /* plavi tramvaj, y je tračnica */
  const tramvaj = (x, y, a) => { x = Math.round(x); a = Math.round(a); P('#1b2224', x + a * .4, y - 13, 1, 3); P('#1b2224', x + a * .4 - 2, y - 13, 5); P('#c3ccc9', x + 1, y - 10, a - 2); P('#2f6fb5', x, y - 9, a, 8); P('#1d4a80', x, y - 3, a, 2); for (let i = x + 2; i < x + a - 2; i += 4) P('#f4e6a8', i, y - 8, 3, 3); P('#f4c95d', x + a - 1, y - 4); for (let i = x + 3; i < x + a - 3; i += 8) P('#0b1011', i, y - 1, 3, 1); };
  const zice = y => { P('#1b2224', 0, y, w); for (let x = 5; x < w; x += 26) P('#1b2224', x, y - 2, 1, tlo - y + 2); };
  const stablo = (x, v) => { P('#3f2c20', x, tlo - v * .5, 2, v * .5 + 2); const b = r() < .3 ? ['#b98a2c', '#8a6420'] : ['#3f8a4c', '#2a6238']; for (const [c, d, e, f] of [[-4, -v, 10, v * .5], [-2, -v - 2, 6, 3]]) { P(b[0], x + c, tlo + d, e, f); P(b[1], x + c, tlo + d + f - 1, e, 1); } };
  const gora = (b, v) => { for (let x = 0; x < w; x++) { const y = v * (.55 + .35 * Math.sin(x / w * 3.1) + .1 * Math.sin(x / w * 17)); P(b, x, tlo - y, 1, y); } };
  const zgrada = (x, a, v, zid, rub) => { x = Math.round(x); v = Math.round(v); P(zid, x, tlo - v, a, v); P(rub, x + a - 1, tlo - v, 1, v); P(rub, x, tlo - v, a); for (let j = tlo - v + 2; j < tlo - 2; j += 3) for (let i = x + 1; i < x + a - 2; i += 2) P(r() < .4 ? '#f4c95d' : '#26363c', i, j); };
  const kuca = (x, a, v, zid, krov) => { x = Math.round(x); P(zid, x, tlo - v, a, v); for (let i = 0; i < 4; i++) P(krov, x - 1 + i, tlo - v - i - 1, a + 2 - 2 * i); for (let i = x + 2; i < x + a - 2; i += 4) P(r() < .6 ? '#f4c95d' : '#2a1c1c', i, tlo - v + 2, 2, 3); };
  if (id === 'dubrava') {
    gora('#3a2738', h * .42); kuca(w * .02, 15, 15, '#a8745a', '#7a3b34'); kuca(w * .24, 13, 19, '#c29a6b', '#8a4438'); zgrada(w * .44, 13, h * .5, '#7d6a70', '#564850'); kuca(w * .64, 14, 14, '#8f8a86', '#7a3b34'); kuca(w * .84, 15, 18, '#b5806a', '#5c2f2c');
    zice(tlo - 14); tramvaj(w * .2, tlo, w * .5);
  } else if (id === 'remiza') {
    grad('#1c3148', h * .2, h * .48, 6, '#f4c95d', .25); const a = Math.floor(w / 3);
    P('#8a5a44', 0, tlo - 23, w, 23); P('#a8745a', 0, tlo - 24, w, 2); for (let i = 0; i < 3; i++) { const x = i * a + 3, s = a - 5; P('#0f1a20', x, tlo - 17, s, 17); P('#0f1a20', x + 2, tlo - 19, s - 4, 2); P('#f4c95d', x + s / 2 - 1, tlo - 22, 2);
      if (i !== 1) { const t = x + Math.floor((s - 11) / 2); P('#2f6fb5', t, tlo - 14, 11, 13); P('#c3ccc9', t + 1, tlo - 15, 9); P('#bfe3f5', t + 1, tlo - 12, 9, 5); P('#1d4a80', t + 5, tlo - 12, 1, 5); P('#f4e6a8', t + 1, tlo - 4, 2, 2); P('#f4e6a8', t + 8, tlo - 4, 2, 2); P('#0b1011', t + 1, tlo - 1, 9); } }
  } else if (id === 'tresnjevka') {
    grad('#2a1f4a', h * .3, h * .58, 6, '#c79bf2', .3); kuca(w * .03, 14, 20, '#6a5078', '#4a2f48'); kuca(w * .74, 17, 22, '#7d5a70', '#4a2f48');
    const B = ['#ef6a5b', '#f4c95d', '#34d399', '#7cc4f0']; for (let i = 0, x = 3; x < w - 10; i++, x += 16) { P('#1b2224', x + 1, tlo - 9, 1, 9); P('#1b2224', x + 11, tlo - 9, 1, 9); for (let j = 0; j < 13; j++) P(j % 4 < 2 ? B[i % 4] : '#f1f5ee', x + j, tlo - 12, 1, 4); P('#6b4429', x, tlo - 5, 13, 3); for (let j = 1; j < 12; j += 2) P(B[Math.floor(r() * 3)], x + j, tlo - 6, 2, 1); }
  } else if (id === 'slobostina') {
    grad('#1e4a50', h * .12, h * .26, 7, '#f4e6a8', .3); zgrada(w * .06, 15, h * .6, '#a9bab6', '#7d8f8c'); zgrada(w * .32, 15, h * .7, '#c9c2ac', '#98917c'); zgrada(w * .58, 15, h * .56, '#a9bab6', '#7d8f8c'); zgrada(w * .81, 13, h * .66, '#c9c2ac', '#98917c');
    for (const [x, b] of [[.16, '#ef6a5b'], [.46, '#f1f5ee'], [.72, '#7cc4f0']]) { const a = Math.round(w * x); P(b, a, tlo - 3, 11, 3); P(b, a + 2, tlo - 5, 6, 2); P('#12303a', a + 3, tlo - 5, 4, 1); P('#0b1011', a + 1, tlo, 2); P('#0b1011', a + 8, tlo, 2); }
  } else if (id === 'jarun') {
    gora('#3b5058', h * .3); for (let x = 0; x < w; x += 7) { const v = 5 + Math.floor(r() * 5); P('#2f5a48', x, tlo - v, 8, v); P('#3f7358', x + 1, tlo - v - 1, 5); }
  } else if (id === 'travno') {
    gora('#1c3242', h * .3); const v = Math.round(h * .5); P('#b9ab92', 2, tlo - v, w - 8, v); P('#8a7e6a', 2, tlo - v, w - 8, 1); for (let x = 2; x < w - 8; x += 13) { P('#8a7e6a', x, tlo - v - 2, 1, v + 2); P('#9c8f79', x + 4, tlo - v - 2, 5, 2); }
    for (let j = tlo - v + 2; j < tlo - 2; j += 3) for (let x = 4; x < w - 8; x += 2) if ((x - 2) % 13) P(r() < .35 ? '#f4c95d' : '#3a4a50', x, j); for (let i = 0; i < 7; i++) stablo((i + .3 + r() * .5) * w / 7, 7 + r() * 5);
  } else {
    gora('#241b45', h * .5); const t = Math.round(w * .2); P('#8f8aa8', t, tlo - h * .62, 1, h * .34); P('#ef6a5b', t, tlo - h * .64); grad('#171230', h * .14, h * .32, 7, '#f4c95d', .4);
    const s = Math.round(w / 2), a = '#d8c8b0', b = '#9a8a80'; for (const x of [s - 11, s + 5]) { const v = Math.round(h * .42); P(a, x, tlo - v, 7, v); P(b, x + 6, tlo - v, 1, v); for (let i = 0; i < 4; i++) { const g = Math.round(h * .08); P(i % 2 ? a : '#c2b29c', x + i, tlo - v - (i + 1) * g, 7 - 2 * i, g); } P('#f4c95d', x + 3, tlo - v - h * .32 - 2, 1, 2); for (let j = tlo - v + 3; j < tlo - 9; j += 7) P('#3a2a40', x + 3, j, 1, 4); }
    P(a, s - 4, tlo - h * .34, 9, h * .34); for (let i = 0; i < 4; i++) P(b, s - 4 + i, tlo - h * .34 - i - 1, 9 - 2 * i); P('#f4c95d', s - 1, tlo - h * .28, 3, 3); tramvaj(w * .06, tlo, w * .32); tramvaj(w * .66, tlo, w * .3);
  }
  if (id === 'jarun') {
    P('#1f4a5c', 0, tlo, w, h - tlo); for (let i = 0; i < w / 2; i++) P(r() < .4 ? NEBO[2] : '#3a7288', r() * w, tlo + 1 + r() * (h - tlo - 1), 2 + r() * 4);
    const x = Math.round(w * .2), y = tlo + 5; P('#f1b45a', x, y, 44, 2); P('#a8642c', x + 3, y + 2, 38); for (let i = 0; i < 4; i++) { const a = x + 7 + i * 9; P('#ef6a5b', a, y - 4, 3, 4); P('#e8b48c', a, y - 7, 3, 3); P('#d5dfdc', a - 4, y + 3, 4); P('#d5dfdc', a - 1, y + 1, 1, 2); }
  } else if (id === 'travno') { P('#3f8a4c', 0, tlo, w, h - tlo); P('#2a6238', 0, h - 3, w, 3); P('#c9b48a', 0, tlo + 4, w, 2); }
  else { P('#1a2123', 0, tlo, w, h - tlo); P('#2b3537', 0, tlo, w, 1); for (let x = 2; x < w; x += 9) P('#b98a2c', x, tlo + (h - tlo) / 2, 4); }
}
const SLIKE = {};
function slikaMjesta(id, w = 84, h = 56) {
  const k = `${id}${w}`; if (!SLIKE[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; crtajMjesto(c.getContext('2d'), id, w, h); SLIKE[k] = c.toDataURL(); }
  return SLIKE[k];
}
