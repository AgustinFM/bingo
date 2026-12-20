// Sonidos 8-bit hechos en el momento con WebAudio (no hay archivos de audio).
(function () {
  'use strict';
  var BG = window.BG = window.BG || {};
  var A = BG.Audio = {};
  var ctx = null, master = null, noiseBuf = null, loopTimer = null;
  A.muted = false;

  // El navegador solo deja sonar después de un toque o clic: se llama desde ahí.
  A.unlock = function () {
    try {
      if (!ctx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        ctx = new C();
        master = ctx.createGain();
        master.gain.value = A.muted ? 0 : 0.9;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      decode();
    } catch (e) { /* sin audio: el juego sigue igual */ }
  };

  // ---------- pistas grabadas: la música y los efectos del video de la Agente Cigüeña ----------
  // Solo las usa la pantalla grande. Se bajan y se decodifican para que arranquen en el instante exacto;
  // si eso no se puede (al abrir el archivo con doble clic no hay "fetch"), suenan con un <audio> normal,
  // y si tampoco, la revelación usa los sonidos sintetizados de más abajo.
  var raw = {}, buf = {}, asked = false, live = [];
  A.STEMS = { on: 'audio/on.mp3', bed: 'audio/bed.mp3', stop: 'audio/stop.mp3', load: 'audio/load.mp3', reveal: 'audio/reveal.mp3' };
  A.preload = function () {
    if (asked || !window.fetch || location.protocol === 'file:') return;     // con doble clic no hay fetch: suena con <audio>
    asked = true;
    Object.keys(A.STEMS).forEach(function (name) {
      try {
        fetch(A.STEMS[name]).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.arrayBuffer();
        }).then(function (ab) { raw[name] = ab; decode(); }).catch(function () { /* sin archivo */ });
      } catch (e) { /* sin fetch */ }
    });
  };
  function decode() {
    if (!ctx) return;
    Object.keys(raw).forEach(function (name) {
      var ab = raw[name];
      delete raw[name];
      try {
        var p = ctx.decodeAudioData(ab, function (b) { buf[name] = b; }, function () {});
        if (p && p.catch) p.catch(function () {});
      } catch (e) { /* formato no soportado */ }
    });
  }
  A.has = function (name) { return !!buf[name]; };
  function drop(h) { var i = live.indexOf(h); if (i >= 0) live.splice(i, 1); }
  // Toca una pista. Devuelve {stop(segundos de desvanecido)} o null si no hay forma de tocarla.
  A.stem = function (name, gain) {
    if (!ctx || !A.STEMS[name]) return null;
    var vol = gain === undefined ? 1.1 : gain, h = null;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      if (buf[name]) {
        var src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = buf[name];
        g.gain.value = vol;
        src.connect(g); g.connect(master);
        src.start(ctx.currentTime + 0.02);
        h = {
          stop: function (fade) {
            drop(h);
            try {
              var t = ctx.currentTime, f = fade || 0.03;
              g.gain.setValueAtTime(g.gain.value, t);
              g.gain.linearRampToValueAtTime(0.0001, t + f);
              src.stop(t + f + 0.03);
            } catch (e) { /* ya había terminado */ }
          },
          mute: function () {}
        };
        src.onended = function () { drop(h); };
      } else {
        var el = new Audio(A.STEMS[name]);
        el.volume = Math.min(1, vol * 0.9);
        el.muted = A.muted;
        var pr = el.play();
        if (pr && pr.catch) pr.catch(function () { drop(h); });
        h = {
          stop: function () { drop(h); try { el.pause(); el.src = ''; } catch (e) { /* nada */ } },
          mute: function (m) { el.muted = m; }
        };
        el.onended = function () { drop(h); };
      }
      live.push(h);
      return h;
    } catch (e) { return null; }
  };
  A.stopStems = function (fade) { live.slice().forEach(function (h) { h.stop(fade); }); };

  // La "voz" de la cigüeña: un pitido por letra, con la misma receta del video.
  A.blip = function (ch) {
    if (!ctx || A.muted || !ch) return;
    try {
      var f = 560 + (ch.toLowerCase().charCodeAt(0) % 7) * 38;
      if (ch !== ch.toLowerCase()) f *= 1.18;
      var t = ctx.currentTime + 0.004, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.001);
      g.gain.setValueAtTime(0.1, t + 0.022);
      g.gain.linearRampToValueAtTime(0.0001, t + 0.034);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.05);
    } catch (e) { /* sin audio */ }
  };
  A.ready = function () { return !!ctx && ctx.state === 'running'; };
  A.setMuted = function (m) {
    A.muted = !!m;
    if (master) master.gain.value = A.muted ? 0 : 0.9;
    live.forEach(function (h) { h.mute(A.muted); });
  };

  var SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function hz(n) {
    if (typeof n === 'number') return n;
    var m = /^([A-G]#?)(\d)$/.exec(n);
    if (!m) return 0;
    return 440 * Math.pow(2, (SEMI[m[1]] - 9 + (parseInt(m[2], 10) - 4) * 12) / 12);
  }

  function tone(n, t0, dur, type, vol, slideTo) {
    var f = hz(n);
    if (!ctx || !f) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(hz(slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.008);
    g.gain.setValueAtTime(vol || 0.12, t0 + Math.max(0.01, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  function noise(t0, dur, vol, freq, q) {
    if (!ctx) return;
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = 'bandpass'; f.frequency.value = freq || 1800; f.Q.value = q || 0.6;
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.03);
  }

  function kick(t0, vol) { tone(150, t0, 0.22, 'sine', vol || 0.5, 42); }
  function snare(t0, vol) { noise(t0, 0.11, vol || 0.22, 2400, 0.5); tone(190, t0, 0.07, 'triangle', (vol || 0.22) * 0.6, 120); }

  // Toca una lista de [nota, pulsos]; devuelve cuánto dura.
  function seq(notes, t0, beat, type, vol) {
    var t = t0;
    for (var i = 0; i < notes.length; i++) {
      var d = notes[i][1] * beat;
      if (notes[i][0]) tone(notes[i][0], t, d * 0.92, type, vol);
      t += d;
    }
    return t - t0;
  }

  var FANFARE = [['G4', 0.5], ['C5', 0.5], ['E5', 0.5], ['G5', 1], ['E5', 0.5], ['G5', 0.5], ['C6', 1.5], [0, 0.5],
    ['A5', 0.5], ['A5', 0.5], ['G5', 0.5], ['E5', 0.5], ['F5', 0.5], ['G5', 0.5], ['A5', 0.5], ['B5', 0.5], ['C6', 2]];
  var FANBASS = [['C3', 2], ['C3', 1], ['E3', 1], ['C3', 2], ['F3', 2], ['G3', 2], ['C3', 2]];
  var CHORDS = [['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'], ['A3', 'C4', 'E4', 'A4'], ['F3', 'A3', 'C4', 'F4']];
  var PARTY = [['E5', 1], ['G5', 0.5], ['E5', 0.5], ['C5', 1], ['E5', 1], ['D5', 1], ['G5', 0.5], ['D5', 0.5], ['B4', 1], ['D5', 1],
    ['C5', 1], ['E5', 0.5], ['C5', 0.5], ['A4', 1], ['C5', 1], ['A4', 0.5], ['C5', 0.5], ['F5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1]];

  function partyBar(t0, beat) {              // 4 compases: Do - Sol - Lam - Fa
    for (var c = 0; c < 4; c++) {
      var ch = CHORDS[c], tb = t0 + c * 4 * beat;
      tone(ch[0].replace(/\d/, function (d) { return String(+d - 1); }), tb, 2 * beat * 0.95, 'triangle', 0.22);
      tone(ch[0].replace(/\d/, function (d) { return String(+d - 1); }), tb + 2 * beat, 2 * beat * 0.95, 'triangle', 0.22);
      for (var i = 0; i < 8; i++) tone(ch[[0, 1, 2, 3, 2, 1, 2, 3][i]], tb + i * 0.5 * beat, 0.42 * beat, 'square', 0.035);
      for (var b = 0; b < 4; b++) { if (b % 2 === 0) kick(tb + b * beat, 0.32); else snare(tb + b * beat, 0.13); }
    }
    seq(PARTY, t0, beat, 'square', 0.085);
    return 16 * beat;
  }

  A.stopLoop = function () { if (loopTimer) clearTimeout(loopTimer); loopTimer = null; };

  A.play = function (name, arg) {
    if (!ctx || A.muted) return;
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { return; } }
    var t = ctx.currentTime + 0.03, i, d;
    switch (name) {
      case 'tap': tone(700, t, 0.04, 'square', 0.05); break;
      case 'err': tone(196, t, 0.12, 'sawtooth', 0.09); tone(147, t + 0.12, 0.2, 'sawtooth', 0.09); break;
      case 'sign': tone('E5', t, 0.07, 'square', 0.09); tone('B5', t + 0.07, 0.07, 'square', 0.09); tone('E6', t + 0.14, 0.16, 'square', 0.09); break;
      case 'line': seq([['C5', 1], ['E5', 1], ['G5', 1], ['C6', 2]], t, 0.09, 'square', 0.1); break;
      case 'full': seq([['C5', 1], ['E5', 1], ['G5', 1], ['C6', 1], ['G5', 1], ['C6', 1], ['E6', 3]], t, 0.09, 'square', 0.1); break;
      case 'join': tone('E5', t, 0.08, 'triangle', 0.16); tone('A5', t + 0.08, 0.14, 'triangle', 0.16); break;
      case 'tick': tone(1250, t, 0.03, 'square', 0.035); break;
      case 'letter':
        tone(260, t, 0.38, 'sawtooth', 0.07, 1300);
        seq([['C5', 1], ['G5', 1], ['C6', 2]], t + 0.36, 0.1, 'square', 0.11);
        noise(t, 0.3, 0.05, 3000, 2);
        break;
      case 'ready':
        for (i = 0; i < 3; i++) { tone('A5', t + i * 0.36, 0.16, 'square', 0.1); tone('E6', t + i * 0.36 + 0.17, 0.16, 'square', 0.1); }
        break;
      case 'glitch':
        for (i = 0; i < 7; i++) noise(t + i * 0.13 + Math.random() * 0.05, 0.07 + Math.random() * 0.08, 0.2, 800 + Math.random() * 4000, 1.5);
        tone(900, t, 1.0, 'sawtooth', 0.1, 60);
        break;
      case 'static': noise(t, arg || 1.5, 0.13, 3200, 0.3); noise(t, arg || 1.5, 0.08, 700, 0.4); break;
      case 'bars': tone(1000, t, arg || 0.9, 'sine', 0.07); break;
      case 'type': tone(1500 + Math.random() * 200, t, 0.018, 'square', 0.022); break;
      case 'hop': tone(330, t, 0.09, 'square', 0.05, 660); break;
      case 'count': tone('A4', t, 0.14, 'square', 0.13); kick(t, 0.55); break;
      case 'go': tone('A5', t, 0.4, 'square', 0.13); kick(t, 0.6); noise(t, 0.3, 0.12, 5000, 0.4); break;
      case 'spin': tone(arg ? 990 : 780, t, 0.035, 'square', 0.07); break;
      case 'roll':
        d = arg || 3;
        for (var x = 0; x < d;) {
          var k = x / d;
          snare(t + x, 0.07 + 0.2 * k);
          x += 0.13 - 0.1 * k;
        }
        break;
      case 'boom':
        kick(t, 0.9); noise(t, 1.4, 0.3, 5200, 0.3); noise(t, 0.5, 0.25, 900, 0.5);
        ['C4', 'E4', 'G4', 'C5', 'E5'].forEach(function (n) { tone(n, t, 1.1, 'square', 0.055); });
        break;
      case 'fanfare':
        d = 0.2;
        seq(FANFARE, t, d, 'square', 0.1);
        seq(FANBASS, t, d, 'triangle', 0.24);
        for (i = 0; i < 12; i++) { if (i % 2 === 0) kick(t + i * d, 0.35); else snare(t + i * d, 0.14); }
        break;
      case 'party':
        A.stopLoop();
        (function loop(times) {
          if (!ctx || A.muted || times <= 0) return;
          var len = partyBar(ctx.currentTime + 0.05, 0.2);
          loopTimer = setTimeout(function () { loop(times - 1); }, len * 1000 - 20);
        })(arg || 3);
        break;
      default: break;
    }
  };
})();
