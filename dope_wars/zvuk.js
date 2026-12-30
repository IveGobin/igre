'use strict';
/* Kratki tonovi složeni u pregledniku, bez datoteka. */
const Zvuk = (() => {
  const KLJUC = 'dope-wars-zvuk'; let ctx = null, ukljucen = true;
  try { ukljucen = localStorage.getItem(KLJUC) !== 'ne'; } catch { /* ostaje uključen */ }
  const ton = (kad, traje, f0, f1, jacina, vrsta = 'square') => {
    const t = ctx.currentTime + kad, o = ctx.createOscillator(), g = ctx.createGain(); o.type = vrsta; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + traje);
    g.gain.setValueAtTime(jacina, t); g.gain.exponentialRampToValueAtTime(.0001, t + traje); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + traje);
  };
  const niz = (n, korak, traje, j, v) => n.forEach((f, i) => ton(i * korak, traje, f, f, j, v));
  const Z = {
    kupi: () => niz([440, 587], .06, .09, .05), prodaj: () => niz([659, 880, 1175], .06, .1, .05), oprema: () => niz([392, 523, 784], .07, .12, .05),
    put: () => { for (let i = 0; i < 5; i++) ton(i * .13, .07, 95, 60, .16, 'triangle'); },
    policija: () => { for (let i = 0; i < 4; i++) ton(i * .22, .21, i % 2 ? 600 : 850, i % 2 ? 610 : 840, .05); },
    pucanj: () => { ton(0, .16, 420, 45, .14, 'sawtooth'); ton(.09, .2, 260, 40, .1, 'sawtooth'); }, lose: () => niz([330, 262, 196], .11, .16, .06), dobro: () => niz([523, 659, 784], .08, .13, .05),
    kraj: () => niz([392, 523, 659, 784, 1047], .13, .3, .06),
  };
  return {
    get ukljucen() { return ukljucen; },
    sviraj(ime) { if (!ukljucen) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); Z[ime](); } catch { /* bez zvuka se igra dalje */ } },
    prebaci() { ukljucen = !ukljucen; try { localStorage.setItem(KLJUC, ukljucen ? 'da' : 'ne'); } catch { /* vrijedi do zatvaranja */ } this.sviraj('kupi'); },
  };
})();
