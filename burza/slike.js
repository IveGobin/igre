'use strict';
/* Likovi od piksela (32 × 32) i grafovi. */
const crtajLik = {
  osnova(p, koza, kosa, majica) {
    p(5, 24, 22, 8, majica); p(7, 22, 18, 2, majica); p(13, 19, 6, 5, koza); p(13, 20, 6, 1, '#0003');
    p(10, 7, 12, 13, koza); p(9, 11, 1, 4, koza); p(22, 11, 1, 4, koza); if (kosa) { p(9, 4, 14, 5, kosa); p(9, 8, 2, 3, kosa); p(21, 8, 2, 3, kosa); } else { p(11, 4, 10, 3, koza); p(18, 5, 2, 1, '#fff9'); p(19, 6, 1, 1, '#fff9'); }
    p(13, 12, 2, 2, '#1b1a20'); p(18, 12, 2, 2, '#1b1a20'); p(13, 10, 3, 1, kosa || '#8a6238'); p(17, 10, 3, 1, kosa || '#8a6238'); p(15, 15, 2, 1, '#0003');
  },
  mario(p) {
    this.osnova(p, '#eebb92', '#6b4429', '#c4473d'); p(13, 17, 6, 1, '#8c3b32'); p(15, 23, 2, 9, '#e8e2d2');
    p(20, 19, 10, 9, '#d8a35c'); p(18, 19, 3, 6, '#8a5a30'); p(29, 19, 3, 6, '#8a5a30'); p(22, 22, 1, 2, '#1b1a20'); p(27, 22, 1, 2, '#1b1a20'); p(23, 24, 4, 3, '#f4e3c4'); p(24, 24, 2, 1, '#1b1a20'); p(24, 27, 2, 2, '#ef7f86'); p(21, 28, 8, 4, '#d8a35c'); p(21, 28, 8, 1, '#3a78a8');
  },
  luka(p) {
    this.osnova(p, '#e8b48c', '#241f22', '#2c3a55'); p(14, 23, 4, 9, '#f1f0ea'); p(15, 24, 2, 7, '#ffb52e'); p(14, 17, 5, 1, '#8c3b32'); p(18, 16, 1, 1, '#8c3b32');
    p(1, 15, 5, 17, '#2c3a55'); p(1, 14, 5, 2, '#f1f0ea'); p(1, 8, 5, 6, '#e8b48c'); p(0, 9, 1, 3, '#e8b48c'); p(0, 16, 7, 6, '#c9d0d6'); p(1, 17, 5, 4, '#15161a'); p(3, 17, 1, 2, '#fff'); p(4, 19, 1, 1, '#fff');
  },
  ive(p) {
    this.osnova(p, '#eec19c', null, '#4a4f63'); p(12, 15, 3, 1, '#b98d86'); p(18, 15, 3, 1, '#b98d86'); p(14, 17, 4, 1, '#8c3b32'); p(9, 2, 14, 2, '#d5d9e2'); p(7, 9, 3, 6, '#ffb52e'); p(22, 9, 3, 6, '#ffb52e'); p(8, 3, 1, 6, '#d5d9e2'); p(23, 3, 1, 6, '#d5d9e2');
    p(6, 23, 20, 9, '#a9b0ba'); p(7, 24, 18, 8, '#8d95a1'); p(15, 26, 2, 3, '#4fd1a0'); p(14, 27, 4, 1, '#4fd1a0'); p(27, 25, 4, 5, '#f1f0ea'); p(31, 26, 1, 3, '#f1f0ea'); p(28, 22, 1, 2, '#ffffff66'); p(30, 21, 1, 2, '#ffffff66');
  },
};
const slikaLika = (() => {
  const gotove = {};
  return id => gotove[id] ||= (() => {
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = { mario: '#33506b', luka: '#5b3a4e', ive: '#26383a' }[id]; x.fillRect(0, 0, 32, 32);
    crtajLik[id]((a, b, w, h, boja) => { x.fillStyle = boja; x.fillRect(a, b, w, h); }); return c.toDataURL();
  })();
})();
const IK = {
  burza: 'M3 17l5-6 4 3 8-9M15 5h5v5', portfelj: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', opcije: 'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4', vijesti: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5', ucinak: 'M5 20V11M12 20V4M19 20v-6',
};
const ikona = id => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${IK[id]}"/></svg>`;

/* mala crta u retku tržišta */
function iskra(l) {
  const a = Math.min(...l), b = Math.max(...l), k = b - a || 1, gore = l[l.length - 1] >= l[l.length - 2];
  return `<svg class="iskra ${gore ? 'ze' : 'cr'}" viewBox="0 0 60 24" width="60" height="24" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" points="${l.map((v, i) => `${(i / (l.length - 1) * 58 + 1).toFixed(1)},${(22 - (v - a) / k * 20).toFixed(1)}`).join(' ')}"/></svg>`;
}
/* linijski graf s očitanjem: serije [{ ime, boja, l }], oznaka(i) je naziv točke, f oblikuje vrijednost */
const GRAF = {}, GS = 380, GV = 150;
function graf(id, serije, oznaka, f) {
  const sve = serije.flatMap(s => s.l), n = serije[0].l.length; let a = Math.min(...sve), b = Math.max(...sve); if (b - a < b * .02) { a *= .98; b *= 1.02; }
  const x = i => n < 2 ? 4 : 4 + i / (n - 1) * (GS - 8), y = v => 14 + (b - v) / (b - a) * (GV - 34); GRAF[id] = { serije, oznaka, f, x, y, n };
  return `<figure class="graf" data-graf="${id}">${serije.length > 1 ? `<figcaption>${serije.map(s => `<span><i style="background:${s.boja}"></i>${s.ime}</span>`).join('')}</figcaption>` : ''}
<div class="platno"><svg viewBox="0 0 ${GS} ${GV}" role="img" aria-label="${serije.map(s => `${s.ime}: od ${f(s.l[0])} do ${f(s.l[n - 1])}`).join('; ')}">${[b, (a + b) / 2, a].map(v => `<path d="M4 ${y(v)}H${GS - 4}" class="mreza"/>`).join('')}
${serije.map(s => `<polyline fill="none" stroke="${s.boja}" stroke-width="2" stroke-linejoin="round" points="${s.l.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/><circle cx="${x(n - 1)}" cy="${y(s.l[n - 1])}" r="4" fill="${s.boja}"/>`).join('')}
${[b, (a + b) / 2, a].map(v => `<text x="4" y="${y(v) - 4}">${f(v)}</text>`).join('')}<text x="4" y="${GV - 2}">${oznaka(0)}</text><text x="${GS - 4}" y="${GV - 2}" text-anchor="end">${oznaka(n - 1)}</text><path class="nisan" d=""/></svg><div class="oblak" hidden></div></div></figure>`;
}
function ocitaj(e) {
  const f = e.target.closest && e.target.closest('.platno'); for (const o of document.querySelectorAll('.oblak')) if (!f || !f.contains(o)) { o.hidden = true; o.parentElement.querySelector('.nisan').setAttribute('d', ''); }
  if (!f) return; const g = GRAF[f.parentElement.dataset.graf], k = f.getBoundingClientRect(), i = Math.max(0, Math.min(g.n - 1, Math.round(((e.clientX - k.left) / k.width * GS - 4) / (GS - 8) * (g.n - 1)))), o = f.querySelector('.oblak'), p = g.x(i) / GS;
  f.querySelector('.nisan').setAttribute('d', `M${g.x(i)} 8V${GV - 18}`); o.hidden = false; o.innerHTML = `<b>${g.oznaka(i)}</b>${g.serije.map(s => `<span><i style="background:${s.boja}"></i>${g.serije.length > 1 ? s.ime + ' ' : ''}${g.f(s.l[i])}</span>`).join('')}`; o.style.cssText = p > .5 ? `right:${(1 - p) * 100 + 2}%` : `left:${p * 100 + 2}%`;
}
document.addEventListener('pointermove', ocitaj); document.addEventListener('pointerdown', ocitaj);
