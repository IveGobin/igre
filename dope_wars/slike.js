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
  pejotl: ['............', '.....rr.....', '....rrwr....', '...GgrrgG...', '..GggGggGG..', '.GgGggGggG..', '.GgGggGggGG.', '.GgGggGggG..', '..GggGggG...', '...NNNNN....', '..NnnnnnN...', '............'],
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
function ikona(ime, vel = 32) {
  const c = IKONE[ime]; let t = '';
  c.forEach((red, y) => { for (let x = 0; x < red.length;) { const z = red[x]; let n = 1; while (red[x + n] === z) n++; if (z !== '.') t += `<path fill="${BOJE[z]}" d="M${x} ${y}h${n}v1h-${n}z"/>`; x += n; } });
  return `<svg class="ik" viewBox="0 0 12 12" width="${vel}" height="${vel}" shape-rendering="crispEdges" aria-hidden="true">${t}</svg>`;
}

/* ---------- mjesta ---------- */
function crtajMjesto(k, id, w, h) {
  const r = generator('slika|' + id), P = (b, x, y, a = 1, c = 1) => { k.fillStyle = b; k.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(c)); };
  const NEBO = { bronx: ['#2b2440', '#7a3f52', '#d9825a'], brooklyn: ['#16263f', '#2f5170', '#d99a6a'], manhattan: ['#120f2b', '#3a2560', '#8a3f86'], queens: ['#12303a', '#2e6a70', '#e3b26a'], staten: ['#1d2c36', '#48636c', '#93a9a6'], park: ['#14233a', '#2f5560', '#c9a06a'] }[id];
  const tlo = Math.round(h * .8);
  for (let y = 0; y < tlo; y++) { const t = y / tlo * 2, i = Math.min(1, Math.floor(t)), f = t - i; P((Math.floor(f * 4) + (y % 2)) / 4 > .6 ? NEBO[i + 1] : NEBO[i], 0, y, w); }
  const grad = (b, od, doo, sirina, prozor, gust = .35) => { for (let x = -2; x < w;) { const a = sirina + Math.floor(r() * sirina), v = od + Math.floor(r() * (doo - od)); P(b, x, tlo - v, a, v); for (let i = x + 1; i < x + a - 1; i += 2) for (let j = tlo - v + 2; j < tlo - 1; j += 3) if (r() < gust) P(prozor, i, j); x += a + (r() < .4 ? 1 : 0); } };
  if (id === 'bronx') {
    grad('#3a2738', h * .3, h * .5, 6, '#e8b45a', .15); grad('#7a3b34', h * .18, h * .38, 9, '#f4c95d', .4);
    P('#4a2f28', w * .7, tlo - h * .55, 8, 6); P('#2a1c1c', w * .7 + 1, tlo - h * .55 + 6, 1, 8); P('#2a1c1c', w * .7 + 6, tlo - h * .55 + 6, 1, 8); P('#6b4429', w * .7 + 2, tlo - h * .55 - 2, 4, 2);
    P('#1b2224', 0, tlo - 6, w, 2); for (let x = 3; x < w; x += 12) P('#1b2224', x, tlo - 4, 2, 5); P('#c3ccc9', w * .12, tlo - 12, w * .42, 6); P('#3a78a8', w * .12, tlo - 8, w * .42, 1); for (let x = w * .12 + 2; x < w * .52; x += 4) P('#f4e6a8', x, tlo - 11, 2, 2);
  } else if (id === 'brooklyn') {
    grad('#1c3148', h * .12, h * .34, 5, '#f4c95d', .25); const y = tlo - 7;
    for (const t of [w * .26, w * .74]) { P('#8a6a52', t - 3, tlo - h * .58, 7, h * .58); P(NEBO[1], t - 1, tlo - h * .5, 1, 7); P(NEBO[1], t + 1, tlo - h * .5, 1, 7); P('#a88468', t - 4, tlo - h * .6, 9, 2); }
    for (let x = 0; x < w; x++) { const u = x < w * .26 ? 1 - x / (w * .26) : x > w * .74 ? (x - w * .74) / (w * .26) : 1 - Math.abs(x - w / 2) / (w * .24), v = h * .56 * (1 - u) * (1 - u) + 2; P('#d8c8b0', x, y - v); if (x % 4 === 0) P('#8f8a86', x, y - v, 1, v); }
    P('#5a4638', 0, y, w, 2);
  } else if (id === 'manhattan') {
    grad('#2a1f4a', h * .3, h * .58, 5, '#c79bf2', .3); grad('#171230', h * .16, h * .4, 7, '#f4c95d', .45); const x = w * .55, t = h * .72;
    P('#4a3a78', x - 5, tlo - t * .55, 11, t * .55); P('#5a478e', x - 3, tlo - t * .78, 7, t * .78); P('#8ee0c0', x - 1, tlo - t * .86, 3, t * .1); P('#f1f5ee', x, tlo - t, 1, t * .14); for (let j = tlo - t * .74; j < tlo - 2; j += 3) for (let i = -3; i < 5; i += 2) if (r() < .6) P('#f4c95d', x + i, j);
  } else if (id === 'queens') {
    grad('#1e4a50', h * .1, h * .26, 7, '#f4e6a8', .3); const x = w * .34, y = tlo - 13, R = 10;
    for (let a = 0; a < 6.3; a += .06) { P('#d5dfdc', x + Math.cos(a) * R, y + Math.sin(a) * R); P('#a9bab6', x + Math.cos(a) * R * .45, y + Math.sin(a) * R); P('#a9bab6', x + Math.cos(a) * R, y + Math.sin(a) * R * .4); } P('#d5dfdc', x - 1, tlo - 3, 3, 3); P('#d5dfdc', x - 4, tlo - 1, 9, 1);
    const ax = w * .66, ay = h * .2; P('#f1f5ee', ax, ay, 14, 2); P('#f1f5ee', ax - 1, ay - 3, 2, 3); P('#c3ccc9', ax + 5, ay + 2, 4, 2); P('#ef6a5b', ax - 1, ay - 3, 2, 1);
  } else if (id === 'staten') {
    grad('#33474e', h * .06, h * .16, 9, '#f4e6a8', .15); const x = w * .8; P('#5f8f80', x - 2, tlo - 20, 5, 14); P('#5f8f80', x - 1, tlo - 24, 3, 3); P('#5f8f80', x + 3, tlo - 27, 1, 8); P('#f4c95d', x + 3, tlo - 29, 1, 2); P('#7d8a86', x - 4, tlo - 7, 9, 7);
  } else {
    grad('#1c3242', h * .3, h * .56, 5, '#f4c95d', .3); for (let i = 0; i < 9; i++) { const x = (i + .3 + r() * .5) * w / 9, v = 8 + r() * 8; P('#3f2c20', x, tlo - v * .5, 2, v * .5 + 2); const b = r() < .3 ? ['#b98a2c', '#8a6420'] : ['#3f8a4c', '#2a6238']; for (const [c, d, e, f] of [[-4, -v, 10, v * .5], [-2, -v - 2, 6, 3]]) { P(b[0], x + c, tlo + d, e, f); P(b[1], x + c, tlo + d + f - 1, e, 1); } }
  }
  if (['brooklyn', 'staten', 'park'].includes(id)) {
    P('#1f4a5c', 0, tlo, w, h - tlo); for (let i = 0; i < w / 2; i++) P(r() < .4 ? NEBO[2] : '#3a7288', r() * w, tlo + 1 + r() * (h - tlo - 1), 2 + r() * 4);
    if (id === 'staten') { const x = w * .14; P('#e07a3a', x, tlo - 4, w * .46, 6); P('#f1b45a', x + 3, tlo - 9, w * .46 - 6, 5); P('#e07a3a', x + 8, tlo - 12, w * .2, 3); for (let i = x + 5; i < x + w * .42; i += 4) P('#2b3a40', i, tlo - 7, 2, 2); P('#2b3a40', x + 14, tlo - 16, 3, 4); }
    if (id === 'park') { P('#3f8a4c', 0, tlo, w, 2); P('#2a6238', 0, h - 3, w, 3); }
  } else { P('#1a2123', 0, tlo, w, h - tlo); P('#2b3537', 0, tlo, w, 1); for (let x = 2; x < w; x += 9) P('#b98a2c', x, tlo + (h - tlo) / 2, 4); }
}
const SLIKE = {};
function slikaMjesta(id, w = 84, h = 56) {
  const k = `${id}${w}`; if (!SLIKE[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; crtajMjesto(c.getContext('2d'), id, w, h); SLIKE[k] = c.toDataURL(); }
  return SLIKE[k];
}
