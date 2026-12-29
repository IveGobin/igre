'use strict';
/* Zvuk: sve se stvara u pregledniku, bez datoteka. Kreće tek nakon prvog dodira, kako preglednici i traže.
   zvuk.sviraj(ime, { pan, jacina, kasni }) pušta jedan zvuk; zvuk.okolis({ vatra, generator, kamp }) podešava pozadinu. */

const zvuk = (() => {
  const KLJUC_ZVUKA = 'metro-zvuk';
  const glas = { pozadina: .7, efekti: 1 };
  let ukljucen = true, ac = null, sve, podloga, efekti, odjek, suho, bijeli, smedji, pozadina = null, zeljeno = { vatra: 0, generator: 0, kamp: false };
  try { ukljucen = localStorage.getItem(KLJUC_ZVUKA) !== 'ne'; for (const k in glas) { const v = parseFloat(localStorage.getItem(`${KLJUC_ZVUKA}-${k}`)); if (v >= 0 && v <= 1) glas[k] = v; } } catch { /* bez spremišta zvuk je uključen */ }
  const zadnji = {}, sl = (a, b) => a + Math.random() * (b - a);

  function spremnik(sek, f) {
    const b = ac.createBuffer(1, Math.round(ac.sampleRate * sek), ac.sampleRate); f(b.getChannelData(0)); return b;
  }
  function pokreni() {
    if (!ukljucen || document.hidden) return;
    try {
      if (!ac) {
        try { navigator.audioSession.type = 'playback'; } catch { /* samo na iPhoneu */ }
        ac = new (window.AudioContext || window.webkitAudioContext)();
        sve = ac.createGain(); sve.gain.value = .8;
        const k = ac.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .002; k.release.value = .18;
        sve.connect(k).connect(ac.destination);
        podloga = ac.createGain(); podloga.gain.value = glas.pozadina * glas.pozadina; podloga.connect(sve); efekti = ac.createGain(); efekti.gain.value = glas.efekti * glas.efekti; efekti.connect(sve);
        bijeli = spremnik(1.5, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
        smedji = spremnik(6, d => {
          let v = 0; for (let i = 0; i < d.length; i++) { v = (v + (Math.random() * 2 - 1) * .04) / 1.004; d[i] = v * 2.2; }
          const n = d.length, k = d[n - 1] - d[0]; let naj = 0; for (let i = 0; i < n; i++) { d[i] -= k * i / n; naj = Math.max(naj, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= naj;   // kraj se spaja s početkom, bez pucketanja
        });
        /* odjek tunela: šum koji se gasi, tamniji prema kraju */
        const ir = ac.createBuffer(2, Math.round(ac.sampleRate * 1.9), ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let v = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length, p = .75 - .68 * u; v += (Math.random() * 2 - 1 - v) * p; d[i] = v * Math.pow(1 - u, 3.2); } }
        const kon = ac.createConvolver(), ko = ac.createGain(); kon.buffer = ir; ko.gain.value = .55; odjek = ac.createGain(); odjek.connect(kon).connect(ko).connect(efekti);
        suho = ac.createGain(); suho.connect(efekti);
        pokreniPozadinu();
      }
      if (ac.state !== 'running') ac.resume().catch(() => {});
    } catch { ac = null; }
  }
  const radi = () => ac && ukljucen && ac.state === 'running';

  /* ---------- gradivo ---------- */
  function omotnica(t, v, d, a) {
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g;
  }
  /* t kašnjenje, d trajanje, v jačina, f do g frekvencija, a nastup */
  function ton(k, { t = 0, d = .2, v = .3, f = 200, g = f, a = .003, vrsta = 'sine', filtar = 0 }) {
    const p = k.t + t, o = ac.createOscillator(); o.type = vrsta; o.frequency.setValueAtTime(f, p); o.frequency.exponentialRampToValueAtTime(g, p + a + d);
    let z = o; if (filtar) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = filtar; z = o.connect(q); }
    z.connect(omotnica(p, v, d, a)).connect(k.u); o.start(p); o.stop(p + a + d + .02);
  }
  function sum(k, { t = 0, d = .2, v = .3, f = 1000, g = f, a = .002, vrsta = 'lowpass', Q = .7 }) {
    const p = k.t + t, s = ac.createBufferSource(), q = ac.createBiquadFilter(); s.buffer = bijeli; s.loop = true; q.type = vrsta; q.Q.value = Q;
    q.frequency.setValueAtTime(f, p); q.frequency.exponentialRampToValueAtTime(g, p + a + d);
    s.connect(q).connect(omotnica(p, v, d, a)).connect(k.u); s.start(p, Math.random()); s.stop(p + a + d + .02);
  }
  const metal = (k, f, d, v, t = 0) => [1, 1.48, 2.13, 2.87, 3.71].forEach((m, i) => ton(k, { t, d: d / (1 + i * .5), v: v / (1 + i * .6), f: f * m * sl(.99, 1.01) }));
  const rezanje = (k, f, g, d, v, t = 0) => { ton(k, { t, d, v, f, g, a: .05, vrsta: 'sawtooth', filtar: 520 }); ton(k, { t, d, v: v * .7, f: f * 1.07, g: g * .96, a: .06, vrsta: 'square', filtar: 380 }); sum(k, { t, d, v: v * .8, f: 900, g: 420, a: .07, vrsta: 'bandpass', Q: 2 }); };

  /* ---------- zvukovi; m je koliko odjekuje ---------- */
  const Z = {
    klik: [0, k => sum(k, { d: .025, v: .1, f: 2600, vrsta: 'bandpass' })],
    korak: [.25, k => { sum(k, { d: .06, v: .32, f: sl(420, 620), g: 160 }); sum(k, { t: .01, d: .035, v: .05, f: sl(2200, 3400), vrsta: 'bandpass' }); }],
    puzavac: [.4, k => { for (let i = 0; i < 2; i++) sum(k, { t: i * .055, d: .035, v: .2, f: sl(1300, 2100), g: 700, vrsta: 'bandpass', Q: 2 }); }],
    vrebac: [.6, k => ton(k, { d: .07, v: .06, f: sl(1500, 1900), g: 900, vrsta: 'triangle' })],
    grmalj: [.6, k => { ton(k, { d: .2, v: .55, f: 75, g: 34 }); sum(k, { d: .13, v: .3, f: 300, g: 90 }); }],
    pistolj: [.7, k => { sum(k, { d: .13, v: .95, f: 5200, g: 500 }); ton(k, { d: .1, v: .6, f: 230, g: 55, vrsta: 'triangle' }); sum(k, { t: .02, d: .3, v: .22, f: 900, g: 150 }); }],
    puska: [.9, k => { sum(k, { d: .16, v: 1.05, f: 7500, g: 700 }); ton(k, { d: .15, v: .75, f: 190, g: 42, vrsta: 'triangle' }); sum(k, { t: .03, d: .45, v: .28, f: 1200, g: 120 }); }],
    sacmarica: [.9, k => { sum(k, { d: .24, v: 1.15, f: 3600, g: 240 }); ton(k, { d: .24, v: .95, f: 125, g: 32, vrsta: 'triangle' }); sum(k, { t: .33, d: .04, v: .2, f: 1700, vrsta: 'bandpass' }); sum(k, { t: .46, d: .05, v: .24, f: 1300, vrsta: 'bandpass' }); }],
    cahura: [.3, k => { for (const [i, t] of [.3, .39, .44].entries()) ton(k, { t, d: .05, v: .05 / (i + 1), f: sl(3600, 4600) }); }],
    odbijanac: [.6, k => { ton(k, { t: .04, d: .24, v: .1, f: sl(2600, 3300), g: 1100, vrsta: 'triangle' }); sum(k, { t: .03, d: .07, v: .25, f: 1900, g: 700, vrsta: 'bandpass' }); }],
    zamah: [.1, k => sum(k, { d: .13, v: .24, f: 600, g: 2100, a: .05, vrsta: 'bandpass', Q: 1.5 })],
    pogodak: [.15, k => { sum(k, { d: .09, v: .55, f: 1100, g: 190 }); ton(k, { d: .1, v: .4, f: 150, g: 55 }); }],
    malj: [.4, k => { ton(k, { d: .18, v: .75, f: 110, g: 38 }); sum(k, { d: .1, v: .5, f: 1500, g: 200 }); }],
    'smrt puzavac': [.6, k => { ton(k, { d: .42, v: .16, f: 880, g: 210, a: .02, vrsta: 'sawtooth', filtar: 1700 }); sum(k, { d: .4, v: .25, f: 2200, g: 500, a: .02, vrsta: 'bandpass', Q: 3 }); }],
    'smrt vrebac': [.8, k => { ton(k, { d: .7, v: .13, f: 1250, g: 170, a: .03, vrsta: 'sawtooth', filtar: 2100 }); ton(k, { d: .7, v: .1, f: 1310, g: 150, a: .03, vrsta: 'triangle' }); }],
    'smrt grmalj': [.8, k => { rezanje(k, 110, 38, .9, .45); ton(k, { t: .5, d: .35, v: .8, f: 70, g: 27 }); }],
    'uocen puzavac': [.6, k => { for (let i = 0; i < 7; i++) sum(k, { t: i * .045, d: .03, v: .26, f: sl(1500, 2500), vrsta: 'bandpass', Q: 5 }); rezanje(k, 210, 150, .3, .16, .08); }],
    'uocen vrebac': [.9, k => { ton(k, { d: .6, v: .1, f: 640, g: 1080, a: .16, vrsta: 'sawtooth', filtar: 1800 }); ton(k, { d: .6, v: .08, f: 677, g: 1120, a: .16, vrsta: 'triangle' }); }],
    'uocen grmalj': [.8, k => rezanje(k, 62, 47, .8, .5)],
    stakor: [.3, k => { for (let i = 0; i < 2; i++) sum(k, { t: i * .06, d: .025, v: .3, f: sl(2600, 3800), vrsta: 'bandpass', Q: 3 }); }],
    sismis: [.4, k => { for (let i = 0; i < 2; i++) sum(k, { t: i * .07, d: .05, v: .3, f: 700, g: 300, a: .015, vrsta: 'bandpass' }); }],
    pljuvac: [.4, k => sum(k, { d: .08, v: .3, f: 480, g: 170 })],
    vristac: [.5, k => sum(k, { d: .06, v: .25, f: 800, g: 300, vrsta: 'bandpass' })],
    nadutak: [.5, k => { ton(k, { d: .16, v: .3, f: 88, g: 48 }); sum(k, { d: .16, v: .16, f: 500, g: 180, a: .03, vrsta: 'bandpass' }); }],
    gacanje: [.5, k => { sum(k, { d: .16, v: .4, f: 900, g: 320, a: .02, vrsta: 'bandpass' }); ton(k, { t: .05, d: .07, v: .08, f: 330, g: 620 }); }],
    'smrt stakor': [.3, k => ton(k, { d: .16, v: .1, f: 2300, g: 1100, a: .01, vrsta: 'triangle' })],
    'smrt sismis': [.5, k => { for (let i = 0; i < 3; i++) ton(k, { t: i * .05, d: .04, v: .07, f: sl(3600, 4600), g: 2800, vrsta: 'triangle' }); }],
    'smrt pijavica': [.4, k => { sum(k, { d: .35, v: .5, f: 900, g: 200, a: .02, vrsta: 'bandpass', Q: 2 }); ton(k, { d: .3, v: .2, f: 260, g: 70 }); }],
    'smrt pljuvac': [.6, k => { rezanje(k, 260, 90, .45, .22); sum(k, { t: .1, d: .4, v: .3, f: 3200, g: 1200, vrsta: 'highpass' }); }],
    'smrt vristac': [.9, k => { ton(k, { d: .8, v: .12, f: 1100, g: 180, a: .02, vrsta: 'sawtooth', filtar: 2200 }); }],
    'smrt nadutak': [.6, k => sum(k, { d: .3, v: .6, f: 1400, g: 140 })],
    'smrt matica': [1, k => { rezanje(k, 95, 30, 1.6, .55); ton(k, { t: .3, d: 1.2, v: .12, f: 700, g: 90, a: .1, vrsta: 'sawtooth', filtar: 1500 }); }],
    'uocen stakor': [.4, k => { for (const t of [0, .09, .2]) ton(k, { t, d: .05, v: .08, f: sl(2000, 2600), g: 1700, vrsta: 'triangle' }); }],
    'uocen sismis': [.6, k => { for (let i = 0; i < 5; i++) ton(k, { t: i * .06, d: .03, v: .06, f: sl(3800, 5200), g: 3200, vrsta: 'triangle' }); }],
    'uocen pijavica': [.6, k => { sum(k, { d: .5, v: .35, f: 380, g: 900, a: .15, vrsta: 'bandpass', Q: 3 }); }],
    'uocen pljuvac': [.6, k => { for (let i = 0; i < 5; i++) ton(k, { t: i * .07, d: .06, v: .2, f: sl(130, 190), g: 95, vrsta: 'sawtooth', filtar: 700 }); }],
    'uocen vristac': [.9, k => ton(k, { d: .5, v: .1, f: 520, g: 760, a: .2, vrsta: 'sawtooth', filtar: 1300 })],
    'uocen nadutak': [.7, k => { rezanje(k, 80, 66, .6, .35); sum(k, { t: .3, d: .5, v: .2, f: 2400, g: 900, a: .1, vrsta: 'bandpass' }); }],
    'uocen matica': [1, k => { rezanje(k, 48, 40, 1.4, .6); ton(k, { t: .2, d: 1, v: .1, f: 330, g: 480, a: .4, vrsta: 'sawtooth', filtar: 900 }); }],
    pljuvanje: [.3, k => { sum(k, { d: .14, v: .5, f: 700, g: 2200, a: .03, vrsta: 'bandpass' }); ton(k, { d: .1, v: .2, f: 240, g: 420 }); }],
    vrisak: [1.2, k => { for (const [f, v] of [[1180, .16], [1260, .12], [1790, .07]]) { ton(k, { d: .9, v, f: f * .7, g: f * 1.25, a: .12, vrsta: 'sawtooth', filtar: 3200 }); } sum(k, { d: .8, v: .3, f: 2600, g: 1900, a: .1, vrsta: 'bandpass', Q: 2 }); }],
    sise: [.2, k => { for (const t of [0, .14]) sum(k, { t, d: .11, v: .4, f: 420, g: 1100, a: .02, vrsta: 'bandpass', Q: 3 }); }],
    sklopka: [.6, k => { sum(k, { d: .05, v: .6, f: 1500, g: 400 }); metal(k, 210, .3, .16); }],
    struja: [.8, k => { for (const [f, v] of [[100, .5], [205, .3], [50, .4]]) ton(k, { d: .75, v, f, a: .01, vrsta: 'sawtooth', filtar: 2600 }); for (let i = 0; i < 12; i++) sum(k, { t: i * sl(.04, .065), d: .03, v: .6, f: sl(2500, 6500), vrsta: 'highpass' }); }],
    pad: [.35, k => { ton(k, { t: .12, d: .16, v: .6, f: 95, g: 38 }); sum(k, { t: .12, d: .14, v: .4, f: 600, g: 130 }); }],
    srce: [.1, k => { for (const t of [0, .2, .85, 1.05]) ton(k, { t, d: .13, v: .55, f: 62, g: 36 }); }],
    smrt: [.8, k => { ton(k, { d: 1.5, v: .28, f: 98, g: 92, a: .05, vrsta: 'triangle' }); ton(k, { d: 1.5, v: .2, f: 116.5, g: 110, a: .05, vrsta: 'triangle' }); }],
    vrata: [.6, k => { ton(k, { d: .3, v: .06, f: 310, g: 420, a: .06, vrsta: 'sawtooth', filtar: 1100 }); sum(k, { t: .22, d: .08, v: .42, f: 700, g: 150 }); metal(k, 240, .18, .07, .22); }],
    udarac: [.5, k => { sum(k, { d: .1, v: .5, f: 1400, g: 260 }); metal(k, 190, .2, .1); }],
    lom: [.7, k => { sum(k, { d: .42, v: .75, f: 2100, g: 170 }); for (let i = 0; i < 6; i++) sum(k, { t: .06 + i * sl(.05, .08), d: .05, v: .3, f: sl(500, 1500), g: 220, vrsta: 'bandpass' }); }],
    eksplozija: [1, k => { sum(k, { d: .9, v: 1.3, f: 2600, g: 60 }); ton(k, { d: .75, v: 1.1, f: 95, g: 23 }); sum(k, { t: .1, d: 1.4, v: .3, f: 420, g: 60 }); }],
    bacanje: [.1, k => sum(k, { d: .2, v: .2, f: 500, g: 1500, a: .08, vrsta: 'bandpass' })],
    baklja: [.4, k => { sum(k, { d: .55, v: .3, f: 5200, g: 2400, a: .02, vrsta: 'highpass' }); sum(k, { d: .3, v: .25, f: 1300, g: 500, a: .02, vrsta: 'bandpass' }); }],
    gasi: [.4, k => sum(k, { d: .4, v: .12, f: 3500, g: 700, a: .02, vrsta: 'bandpass' })],
    lampa: [.6, k => { for (let i = 0; i < 7; i++) ton(k, { t: i * sl(.02, .035), d: .09, v: .07, f: sl(2600, 6200) }); sum(k, { d: .08, v: .35, f: 4200, vrsta: 'highpass' }); }],
    svjetiljka: [0, k => { sum(k, { d: .018, v: .24, f: 2300, vrsta: 'bandpass' }); sum(k, { t: .05, d: .012, v: .14, f: 3300, vrsta: 'bandpass' }); }],
    punjenje: [.2, k => { for (const [t, f] of [[0, 1500], [.1, 2300], [.22, 1100]]) { sum(k, { t, d: .035, v: .3, f, vrsta: 'bandpass', Q: 2 }); ton(k, { t, d: .04, v: .06, f: f * .7, vrsta: 'triangle' }); } }],
    zavoj: [0, k => { for (const t of [0, .16, .3]) sum(k, { t, d: .11, v: .15, f: 2600, g: 4200, a: .03, vrsta: 'bandpass' }); }],
    straza: [.1, k => { sum(k, { d: .03, v: .28, f: 1700, vrsta: 'bandpass', Q: 2 }); sum(k, { t: .09, d: .03, v: .3, f: 1100, vrsta: 'bandpass', Q: 2 }); }],
    zalihe: [.3, k => { sum(k, { d: .12, v: .4, f: 700, g: 180 }); for (const [i, f] of [330, 440, 554].entries()) ton(k, { t: .16 + i * .09, d: .3, v: .12, f, vrsta: 'triangle' }); }],
    oslobodi: [.7, k => { metal(k, 310, .5, .2); sum(k, { d: .1, v: .4, f: 1600, g: 300 }); metal(k, 230, .6, .13, .25); }],
    generator: [.6, k => { for (let i = 0; i < 4; i++) ton(k, { t: i * .17, d: .13, v: .35, f: 48 + i * 7, g: 40 + i * 8, vrsta: 'sawtooth', filtar: 420 }); ton(k, { t: .68, d: .7, v: .35, f: 55, g: 98, a: .1, vrsta: 'sawtooth', filtar: 520 }); }],
    izlaz: [1, k => { for (const t of [0, .42]) { ton(k, { t, d: .3, v: .13, f: 466, a: .02, vrsta: 'square', filtar: 1300 }); } sum(k, { t: .5, d: 1.1, v: .35, f: 260, g: 130, a: .2 }); metal(k, 95, 1.1, .25, 1.35); }],
    potez: [.5, k => ton(k, { d: .35, v: .13, f: 294, vrsta: 'triangle' })],
    oni: [.7, k => { ton(k, { d: .6, v: .3, f: 73, g: 69, a: .02, vrsta: 'triangle' }); ton(k, { d: .6, v: .15, f: 77, g: 73, a: .02, vrsta: 'triangle' }); }],
    pobjeda: [.6, k => [294, 370, 440, 587].forEach((f, i) => ton(k, { t: i * .16, d: .8, v: .15, f, a: .01, vrsta: 'triangle' }))],
    poraz: [.8, k => [220, 185, 147].forEach((f, i) => ton(k, { t: i * .34, d: 1, v: .2, f, a: .02, vrsta: 'triangle' }))],
    kaplja: [1, k => ton(k, { d: .07, v: .12, f: sl(900, 1500), g: sl(1900, 2700) })],
    daleko: [1.6, k => {
      const n = Math.random();
      if (n < .4) metal(k, sl(120, 260), 1, .05);
      else if (n < .75) sum(k, { d: 3, v: .3, f: 130, g: 60, a: 1.6 });                         // tutnjava iz tunela
      else ton(k, { d: 1.1, v: .1, f: 150, g: 92, a: .4, vrsta: 'sawtooth', filtar: 330 });
    }],
  };
  /* koliko pojačati koji zvuk da im glasnoće budu u dobrom omjeru; ostali su 1 */
  const GLASNO = {klik: 5, korak: 8, puzavac: 3, vrebac: 6, grmalj: 4, pistolj: 5.5, puska: 4.2, sacmarica: 4.5, cahura: 2, odbijanac: 3, zamah: 3, pogodak: 5, malj: 4, vrata: 3.5, udarac: 6, lom: 6, eksplozija: 3.2, bacanje: 2.5, baklja: 2.5, gasi: 4, lampa: 3.5, svjetiljka: 3, punjenje: 2.5, zavoj: 1.3, straza: 3, zalihe: 2.2, oslobodi: 1.7, potez: 3, oni: 1.3, pobjeda: 2.2, poraz: 1.8, kaplja: 2.5, daleko: 1.5, pad: 0.8, srce: 0.9, 'smrt puzavac': 5, 'smrt vrebac': 3, 'smrt grmalj': 0.7, 'uocen puzavac': 1.8, 'uocen vrebac': 2.2, 'uocen grmalj': .8, stakor: 2.5, sismis: 2.5, pljuvac: 3, vristac: 3, nadutak: 2, gacanje: 4, pljuvanje: 3, vrisak: 2, sise: 3, sklopka: 3, struja: 1.4, 'smrt stakor': 2, 'smrt sismis': 2.5, 'smrt pijavica': 3, 'smrt pljuvac': 2, 'smrt vristac': 3, 'smrt nadutak': 3, 'smrt matica': .8, 'uocen stakor': 2.5, 'uocen sismis': 2.5, 'uocen pijavica': 3, 'uocen pljuvac': 1.5, 'uocen vristac': 2.2, 'uocen matica': .7 };
  function sviraj(ime, { pan = 0, jacina = 1, kasni = 0 } = {}) {
    if (!radi() || !Z[ime] || jacina < .02) return;
    const t = ac.currentTime + kasni; if (Math.abs(t - (zadnji[ime] === undefined ? -9 : zadnji[ime])) < .035) return; zadnji[ime] = t;
    const [m, f] = Z[ime], u = ac.createGain(), v = ac.createGain(); u.gain.value = jacina * (GLASNO[ime] || 1); v.gain.value = m * (.35 + .65 * (1 - Math.min(1, jacina)));
    let z = u; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); z = u.connect(p); }
    z.connect(suho); z.connect(v).connect(odjek);
    f({ u, t: t + .005 });
  }

  /* ---------- pozadina: tutnjanje tunela, brujanje struje, kapanje, vatra i generator ---------- */
  function petlja(b, vrsta, f, brzina = 1) {
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = brzina; q.type = vrsta; q.frequency.value = f; g.gain.value = 0;
    s.connect(q).connect(g).connect(podloga); s.start(); return g;
  }
  function pokreniPozadinu() {
    const tunel = petlja(smedji, 'lowpass', 190), pucketa = petlja(spremnik(3, d => { for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .04; for (let n = 0; n < 34; n++) { const p = Math.random() * (d.length - 900) | 0, v = sl(.15, .8); for (let i = 0; i < 700; i++) d[p + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / 90); } }), 'lowpass', 2600);
    const motor = ac.createGain(); motor.gain.value = 0; motor.connect(podloga);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340; f.connect(motor);
    for (const [q, v] of [[49, .5], [98.6, .3]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = q; g.gain.value = v; o.connect(g).connect(f); o.start(); }
    const tres = ac.createOscillator(), tg = ac.createGain(); tres.frequency.value = 12; tg.gain.value = 90; tres.connect(tg).connect(f.frequency); tres.start();
    pozadina = { tunel, pucketa, motor }; podesi(.6);
    const kap = () => { sviraj('kaplja', { pan: sl(-.9, .9), jacina: zeljeno.kamp ? .15 : sl(.2, .7) }); setTimeout(kap, sl(1400, 6500)); };
    const dalj = () => { if (!zeljeno.kamp) sviraj('daleko', { pan: sl(-1, 1), jacina: sl(.35, .8) }); setTimeout(dalj, sl(13000, 34000)); };
    setTimeout(kap, 1500); setTimeout(dalj, 9000);
  }
  function podesi(tau = .25) {
    if (!pozadina) return;
    const n = ac.currentTime, { vatra, generator, kamp } = zeljeno;
    pozadina.tunel.gain.setTargetAtTime(kamp ? .035 : .075, n, tau); pozadina.pucketa.gain.setTargetAtTime(kamp ? .1 : .12 * vatra, n, tau); pozadina.motor.gain.setTargetAtTime(kamp ? 0 : .055 * generator, n, tau);
  }
  function okolis(z) {
    if (z.vatra === zeljeno.vatra && z.generator === zeljeno.generator && z.kamp === zeljeno.kamp) return;
    zeljeno = z; podesi();
  }
  function prebaci() {
    ukljucen = !ukljucen;
    try { localStorage.setItem(KLJUC_ZVUKA, ukljucen ? 'da' : 'ne'); } catch { /* vrijedi do zatvaranja */ }
    if (ukljucen) pokreni(); else if (ac) ac.suspend().catch(() => {});
    return ukljucen;
  }
  /* bez v vraća glasnoću 0 do 1, s v je postavlja i pamti */
  function glasnoca(k, v) {
    if (v === undefined) return glas[k];
    glas[k] = Math.max(0, Math.min(1, v));
    if (ac) (k === 'pozadina' ? podloga : efekti).gain.setTargetAtTime(glas[k] * glas[k], ac.currentTime, .03);
    try { localStorage.setItem(`${KLJUC_ZVUKA}-${k}`, glas[k]); } catch { /* vrijedi do zatvaranja */ }
  }
  for (const n of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(n, pokreni, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else if (ukljucen) ac.resume().catch(() => {}); });
  return { sviraj, okolis, prebaci, glasnoca, imena: Object.keys(Z), get ukljucen() { return ukljucen; } };
})();
