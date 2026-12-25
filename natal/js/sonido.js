// Música (archivos en audio/) y efectos (hechos al vuelo con Web Audio). Solo suena la tele.
(function () {
  'use strict';
  const NV = window.NV = window.NV || {};
  const S = NV.son = { mudo: false };
  let ac = null, sal, mus, fx, rev, actual = null, crep = null;
  const buf = {}; let INFO = {};
  S.prepara = info => { INFO = info; };
  S.enciende = function () {
    if (ac) { ac.resume(); return; }
    const X = window.AudioContext || window.webkitAudioContext; if (!X) return;
    ac = new X(); sal = ac.createGain(); const cmp = ac.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 3; sal.connect(cmp); cmp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .62; mus.connect(sal); fx = ac.createGain(); fx.gain.value = .75; fx.connect(sal);
    rev = ac.createConvolver(); const n = ac.sampleRate * 1.8, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; d[i] = l * Math.pow(1 - i / n, 3) * .5; } } rev.buffer = b; const rg = ac.createGain(); rg.gain.value = .5; rev.connect(rg); rg.connect(sal);
    ac.resume(); Object.keys(INFO).forEach(carga); if (actual) { const a = actual; actual = null; S.musica(a.n, a.o); }
    S.lena(true);
  };
  S.activo = () => !!ac && ac.state === 'running';
  S.ahora = () => (S.activo() ? ac.currentTime : performance.now() / 1000);
  S.retardo = () => (ac ? (ac.outputLatency || ac.baseLatency || .03) : 0);
  function carga(n) {
    if (!ac) return Promise.reject(); if (buf[n]) return buf[n];
    return buf[n] = fetch('audio/' + n + '.mp3?v=' + NV.V).then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).catch(e => { delete buf[n]; throw e; });
  }
  S.espera = n => carga(n).then(() => true, () => false);
  S.musica = function (n, o) {
    o = o || {}; if (actual && actual.n === n && !o.reinicia) { S.vol(o.vol === undefined ? 1 : o.vol); return; }
    if (!ac) { actual = { n: n, o: o }; return; }
    S.para(.8); const yo = actual = { n: n, o: o };
    if (!n) return;
    carga(n).then(b => { if (actual !== yo) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (INFO[n] && INFO[n].loop) { s.loop = true; s.loopStart = .15; s.loopEnd = .15 + INFO[n].dur; } g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(o.vol === undefined ? 1 : o.vol, ac.currentTime + 1.2); s.connect(g); g.connect(mus); s.start(0, s.loop ? .15 : 0); yo.s = s; yo.g = g; }).catch(() => {});
  };
  // arranca una pista en un momento exacto y devuelve ese momento
  S.enHora = function (n, en) { S.para(.3); const t0 = S.ahora() + en, yo = actual = { n: n }; if (!ac) return t0; carga(n).then(b => { if (actual !== yo) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.connect(g); g.connect(mus); const f = Math.max(0, ac.currentTime - t0); s.start(Math.max(ac.currentTime, t0), f); yo.s = s; yo.g = g; }).catch(() => {}); return t0; };
  S.para = d => { if (actual && actual.s && ac) { const a = actual, t = ac.currentTime; try { a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(a.g.gain.value, t); a.g.gain.linearRampToValueAtTime(0, t + (d || .6)); a.s.stop(t + (d || .6) + .05); } catch (e) {} } actual = null; };
  S.vol = v => { if (actual && actual.g) actual.g.gain.linearRampToValueAtTime(v, ac.currentTime + .6); };
  S.ritmo = r => { if (actual && actual.s) actual.s.playbackRate.linearRampToValueAtTime(r, ac.currentTime + 1); };
  S.callar = () => { S.mudo = !S.mudo; if (sal) sal.gain.value = S.mudo ? 0 : 1; return S.mudo; };

  function tono(f, d, o) { if (!ac) return; o = o || {}; const t = ac.currentTime + (o.en || 0), q = ac.createOscillator(), g = ac.createGain(); q.type = o.tipo || 'sine'; q.frequency.setValueAtTime(f, t); if (o.a) q.frequency.exponentialRampToValueAtTime(o.a, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.sube || .006)); g.gain.exponentialRampToValueAtTime(.0006, t + d); q.connect(g); g.connect(fx); if (o.r) { const rr = ac.createGain(); rr.gain.value = o.r; g.connect(rr); rr.connect(rev); } q.start(t); q.stop(t + d + .05); }
  let ruidoB = null;
  function ruido(d, o) { if (!ac) return; o = o || {}; if (!ruidoB) { ruidoB = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const x = ruidoB.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const t = ac.currentTime + (o.en || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruidoB; s.loop = true; f.type = o.tipo || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.a) f.frequency.exponentialRampToValueAtTime(o.a, t + d); f.Q.value = o.q || .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.sube || .01)); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(f); f.connect(g); g.connect(fx); s.start(t, Math.random()); s.stop(t + d + .05); }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  S.campana = (m, v, en) => { v = v || .3; const f = hz(m); [[1, 1, 1.9], [2, .42, 1.3], [3, .22, .8], [4.2, .13, .45], [.5, .18, 1.6]].forEach(p => tono(f * p[0], p[2], { v: v * p[1] * .5, r: .5, en: en })); };
  S.tic = () => tono(1250, .05, { v: .10, tipo: 'triangle' });
  S.toque = () => { tono(620, .09, { v: .13, a: 880, tipo: 'triangle' }); };
  S.bien = () => { [76, 79, 84].forEach((m, i) => S.campana(m, .24, i * .08)); };
  S.mal = () => { tono(300, .22, { v: .16, a: 210, tipo: 'triangle' }); tono(250, .3, { v: .13, a: 160, tipo: 'triangle', en: .12 }); };
  S.estrella = i => { [72 + i * 3, 79 + i * 3, 84 + i * 3, 88 + i * 3].forEach((m, k) => S.campana(m, .22, k * .07)); };
  S.une = () => { S.campana(67, .25); S.campana(72, .25, .12); S.campana(76, .25, .24); };
  S.lanza = () => ruido(.28, { f: 700, a: 2400, v: .22, q: 1.2 });
  S.plof = () => { ruido(.22, { f: 900, a: 300, v: .5, tipo: 'lowpass' }); tono(170, .16, { v: .3, a: 70 }); };
  S.salto = () => tono(330, .32, { v: .16, a: 760, tipo: 'triangle' });
  S.golpe = () => { tono(130, .3, { v: .4, a: 55 }); ruido(.3, { f: 500, a: 200, v: .4, tipo: 'lowpass' }); };
  S.pop = p => tono(480 + (p || 0) * 60, .1, { v: .18, a: 900 + (p || 0) * 60 });
  S.cuenta = u => (u ? S.campana(84, .35) : S.campana(72, .28));
  S.papel = () => { for (let i = 0; i < 5; i++) ruido(.12, { f: 3000 + Math.random() * 3000, v: .18, en: i * .07 + Math.random() * .03 }); };
  S.magia = () => { for (let i = 0; i < 14; i++) S.campana(72 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5), .13, i * .06); };
  // leña crepitando
  S.lena = si => { clearTimeout(crep); if (!si) return; const f = () => { if (S.crepita !== false && ac && ac.state === 'running') ruido(.03 + Math.random() * .05, { f: 1200 + Math.random() * 3500, v: .02 + Math.random() * .07, q: 2 }); crep = setTimeout(f, 60 + Math.random() * 420); }; f(); };
})();
