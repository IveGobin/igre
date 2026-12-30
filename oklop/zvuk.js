'use strict';
/* Zvukovi se slažu u pregledniku, bez datoteka: šum kroz filtar i jednostavni tonovi. Pregledniku treba prvi dodir da ih pusti. */
const Zvuk = (() => {
  const KLJUC = 'oklop-zvuk';
  let ctx = null, izlaz, sum, ukljucen = true;
  try { ukljucen = localStorage.getItem(KLJUC) !== 'ne'; } catch { /* ostaje uključen */ }
  function spremi() {
    if (!ukljucen) return false;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); izlaz = ctx.createGain(); izlaz.gain.value = 1.3;
      const k = ctx.createDynamicsCompressor(); izlaz.connect(k); k.connect(ctx.destination);
      sum = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = sum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx.state === 'running';
  }
  function glas(izvor, t, traje, jacina, napad = .005) {
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(jacina, t + napad); g.gain.exponentialRampToValueAtTime(.0001, t + traje);
    izvor.connect(g); g.connect(izlaz); return g;
  }
  /* šum od frekvencije f0 do f1 */
  function suma(kad, traje, f0, f1, jacina, vrsta = 'lowpass', napad) {
    const t = ctx.currentTime + kad, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = sum; n.loop = true;
    f.type = vrsta; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + traje); n.connect(f); glas(f, t, traje, jacina, napad); n.start(t, Math.random()); n.stop(t + traje);
  }
  function ton(kad, traje, f0, f1, jacina, vrsta = 'sine', napad) {
    const t = ctx.currentTime + kad, o = ctx.createOscillator(); o.type = vrsta; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + traje); glas(o, t, traje, jacina, napad); o.start(t); o.stop(t + traje);
  }
  /* ravnomjeran zvuk motora dok traje kretanje */
  function motor(traje, f, sumF, jacina, treptaj) {
    const t = ctx.currentTime, g = ctx.createGain(), lp = ctx.createBiquadFilter(), o = ctx.createOscillator(), n = ctx.createBufferSource(), l = ctx.createOscillator(), lg = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = sumF; o.type = 'sawtooth'; o.frequency.value = f; n.buffer = sum; n.loop = true; l.frequency.value = treptaj; lg.gain.value = jacina * .4;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(jacina, t + .12); g.gain.setValueAtTime(jacina, t + Math.max(.13, traje - .2)); g.gain.linearRampToValueAtTime(.0001, t + traje + .1);
    l.connect(lg); lg.connect(g.gain); o.connect(lp); n.connect(lp); lp.connect(g); g.connect(izlaz); for (const x of [o, n, l]) { x.start(t); x.stop(t + traje + .15); }
  }
  const Z = {
    klik: () => ton(0, .05, 700, 500, .2, 'triangle'),
    puske: () => { for (let i = 0; i < 6; i++) suma(i * .065 + Math.random() * .02, .07, 3200, 700, .4, 'bandpass'); },
    top: () => { suma(0, .35, 2400, 120, .9); ton(0, .28, 150, 42, .8); },
    haubica: () => { suma(0, .5, 1200, 80, .8); ton(0, .4, 110, 34, .8); ton(.12, .36, 1500, 620, .06); },
    pzo: () => { for (let i = 0; i < 4; i++) { suma(i * .09, .1, 2600, 300, .55); ton(i * .09, .08, 220, 90, .14, 'square'); } },
    bombe: () => ton(0, .42, 1900, 480, .22),
    pogodak: () => { suma(0, .4, 1500, 90, .6); ton(0, .25, 95, 40, .5); },
    prasak: () => { suma(0, 1.1, 1800, 45, 1); suma(.05, .7, 600, 60, .7); ton(0, .7, 90, 26, .9); },
    zauzeto: () => [392, 523, 659].forEach((f, i) => ton(i * .11, .28, f, f, .22, 'triangle', .02)),
    kupnja: () => [880, 1319].forEach((f, i) => ton(i * .08, .22, f, f, .16, 'triangle')),
    pojacanje: () => [330, 330, 440].forEach((f, i) => ton(i * .16, .22, f, f, .22, 'sawtooth', .02)),
    pobjeda: () => [392, 523, 659, 784, 659, 784].forEach((f, i) => { ton(i * .17, i === 5 ? .9 : .3, f, f, .24, 'triangle', .02); ton(i * .17, i === 5 ? .9 : .3, f / 2, f / 2, .16, 'triangle', .02); }),
    poraz: () => [330, 311, 262, 196].forEach((f, i) => ton(i * .32, .6, f, f * .98, .24, 'triangle', .03)),
  };
  const sviraj = ime => { try { if (spremi()) Z[ime]?.(); } catch { /* bez zvuka se igra dalje */ } };
  return {
    sviraj, get ukljucen() { return ukljucen; },
    kretanje(vrsta, ms) {
      try {
        if (!spremi()) return; const s = Math.max(.25, ms / 1000);
        if (VRSTE[vrsta].klasa === 'zrak') motor(s, vrsta === 'lovac' ? 128 : 88, 900, .05, 17);
        else if (VRSTE[vrsta].klasa === 'oklop') motor(s, 46, 420, .08, 11);
        else for (let t = 0; t < s; t += .17) suma(t, .06, 900, 300, .13, 'bandpass');
      } catch { /* isto */ }
    },
    prebaci() { ukljucen = !ukljucen; try { localStorage.setItem(KLJUC, ukljucen ? 'da' : 'ne'); } catch { /* vrijedi do zatvaranja */ } if (ukljucen) { spremi(); sviraj('klik'); } else if (ctx) ctx.suspend(); },
    probudi: spremi,
  };
})();
addEventListener('pointerup', Zvuk.probudi); addEventListener('click', Zvuk.probudi);
