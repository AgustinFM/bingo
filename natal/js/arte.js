// Todo el dibujo: personajes, objetos, sala. Vector puro en canvas, sin imágenes.
(function () {
  'use strict';
  const NV = window.NV = window.NV || {};
  const A = NV.arte = {};
  const TAU = Math.PI * 2;
  const C = A.C = { crema: '#f7ead2', crema2: '#e6d2ae', rojo: '#b9432f', rojo2: '#8f2f25', mostaza: '#e3a73b', mostaza2: '#c07f22', pino: '#2f5d4c', pino2: '#214539', noche: '#16263d', noche2: '#24405e', madera: '#8a5a38', madera2: '#6b4129', tinta: '#2b2420', nieve: '#f3f6f7', sombra: '#b9cbd8', rosa: '#e79a86', azul: '#5f8fa6' };
  A.BUFANDAS = ['#b9432f', '#e3a73b', '#3f7d64', '#4f83a3', '#c96f86', '#7a5a9a'];

  const el = A.el = (g, x, y, rx, ry, c, r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r || 0, 0, TAU); g.fill(); };
  const ci = A.ci = (g, x, y, r, c) => el(g, x, y, r, r, c);
  const rr = A.rr = (g, x, y, w, h, r, c) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } };
  const memo = {};
  const P = s => memo[s] || (memo[s] = new Path2D(s));
  const pa = A.pa = (g, s, c) => { g.fillStyle = c; g.fill(P(s)); };
  const li = A.li = (g, s, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(P(s)); };
  A.lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const luz = A.luz = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.45, `rgba(${c},${a * .35})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  function azar(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  A.azar = azar;
  function mezcla(a, b, t) { const n = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)); const x = n(a), y = n(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',') + ')'; }
  A.mezcla = mezcla;

  // ---------------- personajes ----------------
  const ESP = A.ESP = {
    zorro: { n: ['Zorro', 'Raposa'], c: '#d0713a', o: '#a9522a', p: '#f8e6cc', oreja: '#5b2f22' },
    oso: { n: ['Oso', 'Urso'], c: '#8d6045', o: '#6d4632', p: '#dcb891', oreja: '#dcb891' },
    gato: { n: ['Gato', 'Gato'], c: '#8b929b', o: '#6b727c', p: '#eceae4', oreja: '#e3a99c' },
    conejo: { n: ['Conejo', 'Coelho'], c: '#efe2d0', o: '#d3bfa6', p: '#fffaf0', oreja: '#eab0a0' },
    pinguino: { n: ['Pingüino', 'Pinguim'], c: '#31445a', o: '#22324a', p: '#f7f2e6', oreja: '#31445a' },
    reno: { n: ['Reno', 'Rena'], c: '#a87850', o: '#855a3a', p: '#ecd2ae', oreja: '#e8b79c' }
  };
  // o: {k, bufanda, humor, t, brazoI, brazoD (0 abajo, 1 arriba), espalda, mira (-1..1), gorro, abrazo}
  A.animal = function (g, x, y, s, o) {
    const e = ESP[o.k] || ESP.zorro, t = o.t || 0, res = Math.sin(t * 1.9 + (o.fase || 0)) * 1.6, b = o.bufanda || C.rojo, b2 = mezcla(b, '#201010', .28), mira = (o.mira || 0) * 7;
    g.save(); g.translate(x, y); g.scale(s * (o.voltea ? -1 : 1), s); if (o.rot) g.rotate(o.rot);
    if (!o.sinSombra) el(g, 0, 2, 78, 13, 'rgba(20,14,12,.28)');
    // cola
    if (o.k === 'zorro') { g.save(); g.translate(52, -26); g.rotate(-.25 + Math.sin(t * 1.3) * .1); pa(g, 'M-8 14C24 26 62 4 58 -44C50 -60 40 -50 30 -38C14 -20 4 -14 -8 -4Z', e.c); pa(g, 'M58 -44C50 -60 40 -50 34 -42C44 -36 52 -30 56 -24C58 -32 59 -38 58 -44Z', e.p); g.restore(); }
    if (o.k === 'gato') { g.save(); g.translate(48, -14); g.rotate(Math.sin(t * 1.1) * .14); li(g, 'M0 0C34 6 44 -22 32 -46', e.o, 15); g.restore(); }
    if (o.k === 'conejo') ci(g, 56, -20, 15, e.p);
    // cuerpo
    g.save(); g.translate(0, res * .4);
    pa(g, 'M-52 -14C-60 -60 -42 -104 0 -104C42 -104 60 -60 52 -14C50 2 -50 2 -52 -14Z', e.c);
    pa(g, 'M14 -103C46 -98 60 -58 52 -14C51 -4 20 0 6 -1C34 -24 38 -70 14 -103Z', e.o);
    if (!o.espalda) pa(g, 'M-32 -8C-38 -48 -26 -84 0 -84C26 -84 38 -48 32 -8C22 0 -22 0 -32 -8Z', e.p);
    g.restore();
    // pies
    const pie = o.k === 'pinguino' ? C.mostaza : e.c, pie2 = o.k === 'pinguino' ? C.mostaza2 : e.o;
    if (!o.espalda) { el(g, -30, -8, 23, 13, pie); el(g, 30, -8, 23, 13, pie2); }
    // brazos
    const brazo = (lado, v) => {
      g.save(); g.translate(lado * 44, -80 + res * .5); g.rotate(lado * (-.32 - v * 2.25)); 
      g.fillStyle = lado < 0 ? e.c : e.o; g.beginPath(); g.ellipse(0, 24, 14, 32, 0, 0, TAU); g.fill();
      if (o.k !== 'pinguino') el(g, 0, 46, 11, 9, lado < 0 ? mezcla(e.c, '#ffffff', .14) : e.c);
      g.restore();
    };
    if (o.espalda || (o.brazoI || 0) > .5) brazo(-1, o.brazoI || 0);
    if (o.espalda || (o.brazoD || 0) > .5) brazo(1, o.brazoD || 0);
    // cabeza
    g.save(); g.translate(mira * .5, -140 + res); g.rotate((o.ladea || 0) + Math.sin(t * .8 + (o.fase || 0)) * .025);
    // orejas
    if (o.k === 'zorro' || o.k === 'gato') { const h = o.k === 'zorro' ? 0 : 6; pa(g, `M-60 -20C-68 -60 -62 ${-84 + h} -54 ${-86 + h}C-40 -78 -22 -60 -14 -48Z`, e.c); pa(g, `M60 -20C68 -60 62 ${-84 + h} 54 ${-86 + h}C40 -78 22 -60 14 -48Z`, e.o); if (!o.espalda) { pa(g, 'M-52 -36C-57 -54 -54 -68 -50 -70C-42 -64 -32 -54 -28 -48Z', e.oreja); pa(g, 'M52 -36C57 -54 54 -68 50 -70C42 -64 32 -54 28 -48Z', e.oreja); } }
    if (o.k === 'oso') { ci(g, -48, -44, 21, e.c); ci(g, 48, -44, 21, e.o); if (!o.espalda) { ci(g, -48, -43, 11, e.oreja); ci(g, 48, -43, 11, e.oreja); } }
    if (o.k === 'conejo') { const m = Math.sin(t * 1.4) * .06; [-1, 1].forEach(l => { g.save(); g.translate(l * 24, -42); g.rotate(l * (.14 + m)); el(g, 0, -40, 16, 48, l < 0 ? e.c : e.o); if (!o.espalda) el(g, 0, -36, 8, 34, e.oreja); g.restore(); }); }
    if (o.k === 'reno') { li(g, 'M-26 -48C-36 -70 -34 -84 -46 -100M-34 -76C-46 -78 -56 -84 -60 -94M-33 -70C-24 -80 -22 -88 -24 -98', '#e2c7a0', 9); li(g, 'M26 -48C36 -70 34 -84 46 -100M34 -76C46 -78 56 -84 60 -94M33 -70C24 -80 22 -88 24 -98', '#cfae82', 9); el(g, -66, -22, 22, 11, e.c, .35); el(g, 66, -22, 22, 11, e.o, -.35); if (!o.espalda) { el(g, -66, -21, 13, 6, e.oreja, .35); el(g, 66, -21, 13, 6, e.oreja, -.35); } }
    // cráneo
    pa(g, 'M-68 4C-70 -38 -42 -60 0 -60C42 -60 70 -38 68 4C66 36 36 48 0 48C-36 48 -66 36 -68 4Z', e.c);
    if (o.espalda) pa(g, 'M20 -58C52 -50 70 -32 68 4C66 36 36 48 10 48C44 30 50 -20 20 -58Z', e.o);
    if (!o.espalda) {
      g.save(); g.translate(mira, 0);
      if (o.k === 'zorro') { pa(g, 'M-64 8C-44 -2 -22 0 -10 12L0 18L10 12C22 0 44 -2 64 8C60 36 34 47 0 47C-34 47 -60 36 -64 8Z', e.p); }
      if (o.k === 'gato') { pa(g, 'M-40 24C-36 8 -14 4 0 12C14 4 36 8 40 24C36 44 14 47 0 47C-14 47 -36 44 -40 24Z', e.p); li(g, 'M-14 -58L-11 -40M0 -60L0 -40M14 -58L11 -40', e.o, 6); }
      if (o.k === 'oso') el(g, 0, 22, 32, 23, e.p);
      if (o.k === 'conejo') el(g, 0, 22, 30, 20, e.p);
      if (o.k === 'reno') el(g, 0, 22, 34, 25, e.p);
      if (o.k === 'pinguino') { pa(g, 'M-54 6C-58 -30 -26 -40 0 -14C26 -40 58 -30 54 6C50 36 28 45 0 45C-28 45 -50 36 -54 6Z', e.p); }
      // mejillas
      el(g, -42, 14, 12, 8, 'rgba(226,120,98,.5)'); el(g, 42, 14, 12, 8, 'rgba(226,120,98,.5)');
      // ojos
      const h = o.humor || 'feliz', pes = (t * .37 + (o.fase || 0) * .3) % 1 > .965, ink = '#241b1a';
      if (h === 'risa') li(g, 'M-34 -4Q-25 -15 -16 -4M16 -4Q25 -15 34 -4', ink, 5);
      else if (h === 'duerme' || pes) li(g, 'M-33 -7Q-25 0 -17 -7M17 -7Q25 0 33 -7', ink, 5);
      else { const q = h === 'uy' ? 1.25 : 1; [-25, 25].forEach(px => { el(g, px, -6, 7.5 * q, 9.5 * q, ink); ci(g, px + 2.5, -10, 2.8, '#fff'); ci(g, px - 2.5, -2, 1.4, 'rgba(255,255,255,.7)'); }); }
      if (h === 'triste') li(g, 'M-36 -24L-20 -28M36 -24L20 -28', ink, 4);
      // nariz y boca
      if (o.k === 'pinguino') { pa(g, 'M-13 8Q0 0 13 8Q8 22 0 24Q-8 22 -13 8Z', C.mostaza); li(g, 'M-12 10Q0 15 12 10', C.mostaza2, 2.5); }
      else {
        if (o.k === 'reno') { ci(g, 0, 12, 11, '#c8402e'); ci(g, -3, 8, 3.2, 'rgba(255,255,255,.65)'); } else pa(g, 'M-9 9Q0 3 9 9Q7 18 0 19Q-7 18 -9 9Z', o.k === 'conejo' || o.k === 'gato' ? '#c9705f' : ink);
        if (h === 'risa') { pa(g, 'M-14 24Q0 29 14 24Q12 40 0 40Q-12 40 -14 24Z', '#6b241f'); el(g, 0, 36, 7, 3.6, '#e2806f'); }
        else if (h === 'uy') el(g, 0, 31, 6, 7, '#6b241f');
        else if (h === 'triste') li(g, 'M-10 34Q0 26 10 34', ink, 4);
        else li(g, 'M0 19L0 24M-13 24Q-6 33 0 25Q6 33 13 24', ink, 3.6);
      }
      if (o.k === 'gato') li(g, 'M-46 18L-66 14M-46 25L-65 27M46 18L66 14M46 25L65 27', 'rgba(255,255,255,.55)', 2.4);
      g.restore();
    }
    // gorro
    if (o.gorro !== false) {
      const alto = o.k === 'conejo' ? -44 : -46;
      g.save(); g.translate(0, alto); 
      if (o.k === 'conejo') g.scale(.62, .62);
      pa(g, 'M-40 2C-40 -34 -20 -48 0 -48C20 -48 40 -34 40 2Z', b); pa(g, 'M12 -46C30 -42 40 -26 40 2L20 2C24 -18 22 -34 12 -46Z', b2);
      li(g, 'M-22 -34L-24 -8M-8 -42L-9 -8M8 -42L9 -8M22 -34L24 -8', 'rgba(255,255,255,.14)', 4);
      rr(g, -46, -8, 92, 18, 9, C.crema); rr(g, 6, -8, 40, 18, 9, C.crema2);
      ci(g, 0, -52, 13, C.crema); ci(g, 3, -49, 9, C.crema2); ci(g, -2, -54, 8, C.crema);
      g.restore();
    }
    g.restore();
    // bufanda
    g.save(); g.translate(0, res * .6);
    pa(g, 'M-46 -100C-30 -86 30 -86 46 -100C52 -90 50 -78 42 -74C22 -64 -22 -64 -42 -74C-50 -78 -52 -90 -46 -100Z', b);
    li(g, 'M-30 -88L-28 -72M-12 -84L-11 -68M8 -84L8 -68M27 -87L26 -72', 'rgba(255,255,255,.22)', 5);
    if (!o.espalda) { pa(g, 'M14 -78L36 -80L40 -34L18 -32Z', b2); li(g, 'M20 -30L20 -24M28 -31L28 -25M36 -32L37 -26', b2, 4); li(g, 'M17 -44L39 -46', 'rgba(255,255,255,.22)', 5); }
    g.restore();
    if (!o.espalda && (o.brazoI || 0) <= .5) brazo(-1, o.brazoI || 0);
    if (!o.espalda && (o.brazoD || 0) <= .5) brazo(1, o.brazoD || 0);
    if (o.nieve) { el(g, mira * .5, -200 + res, 44, 16, C.nieve); el(g, mira * .5 - 18, -210 + res, 22, 14, C.nieve); el(g, mira * .5 + 14, -208 + res, 20, 12, C.nieve); }
    g.restore();
  };

  // ---------------- íconos (caja de 100 × 100 centrada en 0,0) ----------------
  const I = A.I = {
    estrella: g => { pa(g, 'M0 -44L13 -15L44 -12L21 9L28 40L0 24L-28 40L-21 9L-44 -12L-13 -15Z', '#f0b944'); pa(g, 'M0 -44L13 -15L44 -12L21 9L28 40L0 24Z', '#d9982b'); el(g, -10, -8, 5, 8, 'rgba(255,255,255,.55)', .5); },
    bola: g => { li(g, 'M0 -34Q8 -48 0 -46Q-8 -46 0 -36', C.mostaza, 4); rr(g, -9, -37, 18, 12, 3, C.mostaza2); ci(g, 0, 8, 34, C.rojo); pa(g, 'M18 -20A34 34 0 0 1 -18 37A40 40 0 0 0 18 -20Z', C.rojo2); li(g, 'M-31 2Q0 20 31 2', C.crema, 6); el(g, -13, -8, 6, 10, 'rgba(255,255,255,.5)', .5); },
    campana: g => { pa(g, 'M-36 24C-24 14 -26 -8 -20 -20C-14 -34 14 -34 20 -20C26 -8 24 14 36 24Z', '#eab043'); pa(g, 'M6 -31C22 -28 22 -10 25 0C27 12 30 18 36 24L10 24C16 6 16 -16 6 -31Z', '#c98a2a'); rr(g, -40, 22, 80, 9, 4, '#d9982b'); ci(g, 0, 36, 8, '#a86c1e'); pa(g, 'M0 -32C-10 -48 -26 -44 -24 -34C-22 -28 -8 -28 0 -32C10 -48 26 -44 24 -34C22 -28 8 -28 0 -32Z', C.rojo); },
    vela: g => { rr(g, -12, -8, 24, 44, 4, C.crema); rr(g, 2, -8, 10, 44, 3, C.crema2); pa(g, 'M0 -44C14 -28 12 -14 0 -13C-12 -14 -14 -28 0 -44Z', '#f3a632'); pa(g, 'M0 -32C7 -24 6 -16 0 -15C-6 -16 -7 -24 0 -32Z', '#fff1bd'); el(g, 0, 38, 32, 8, C.pino); [-22, 0, 22].forEach(x => ci(g, x, 37, 5, C.rojo)); },
    baston: g => { li(g, 'M8 42L8 -16C8 -40 -26 -40 -26 -14', C.crema, 17); g.save(); g.setLineDash([9, 13]); g.lineCap = 'butt'; g.strokeStyle = C.rojo; g.lineWidth = 17; g.stroke(P('M8 42L8 -16C8 -40 -26 -40 -26 -14')); g.restore(); },
    corona: g => { g.strokeStyle = C.pino2; g.lineWidth = 21; g.beginPath(); g.arc(0, 2, 28, 0, TAU); g.stroke(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; el(g, Math.cos(a) * 29, 2 + Math.sin(a) * 29, 11, 6, i % 2 ? C.pino : '#3c7560', a + .7); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; ci(g, Math.cos(a) * 28, 2 + Math.sin(a) * 28, 4.5, C.rojo); } pa(g, 'M0 26C-10 12 -26 16 -24 28C-22 38 -8 36 0 30C10 14 26 16 24 28C22 38 8 36 0 30Z', C.rojo); },
    pavo: g => { el(g, 0, 32, 46, 9, C.crema2); pa(g, 'M-36 24C-40 -8 -18 -26 6 -24C32 -22 42 4 34 24C20 32 -24 32 -36 24Z', '#b8682f'); pa(g, 'M6 -24C32 -22 42 4 34 24C26 30 6 30 -4 29C20 18 22 -8 6 -24Z', '#944c20'); pa(g, 'M14 12C22 -4 36 -8 40 -20C48 -20 48 -10 42 -10C38 4 32 16 20 22Z', '#c97b3c'); el(g, -14, -6, 10, 5, 'rgba(255,255,255,.3)', -.5); [-34, -22, 30].forEach(x => el(g, x, 28, 8, 5, C.pino)); },
    panettone: g => { pa(g, 'M-32 0L32 0L28 38L-28 38Z', C.rojo); li(g, 'M-20 2L-18 36M-7 2L-6 36M7 2L6 36M20 2L18 36', C.rojo2, 3); pa(g, 'M-38 4C-46 -26 -18 -42 0 -42C18 -42 46 -26 38 4C24 10 -24 10 -38 4Z', '#cd8a43'); pa(g, 'M-30 -14C-24 -40 24 -40 30 -14C18 -4 10 -16 0 -8C-10 -16 -18 -4 -30 -14Z', C.crema); [[-14, -24, C.rojo], [8, -28, C.pino], [18, -18, C.rojo], [-2, -18, C.mostaza]].forEach(a => ci(g, a[0], a[1], 4, a[2])); },
    chocolate: g => { li(g, 'M26 -4C44 -8 44 22 24 20', C.crema2, 8); pa(g, 'M-32 -14L30 -14L24 34C20 40 -22 40 -26 34Z', C.crema); pa(g, 'M10 -14L30 -14L24 34C22 38 12 39 4 39Z', C.crema2); el(g, -1, -14, 31, 9, '#6b3a24'); el(g, -10, -17, 9, 6, '#fff'); el(g, 7, -14, 8, 5, '#fff'); pa(g, 'M-3 18C-12 8 -16 2 -9 -1C-5 -2 -3 2 -3 3C-3 2 -1 -2 3 -1C10 2 6 8 -3 18Z', C.rojo); li(g, 'M-12 -30Q-18 -37 -12 -44M4 -30Q-2 -37 4 -44', 'rgba(255,255,255,.55)', 4); },
    galleta: g => { pa(g, 'M0 -42C12 -42 16 -32 14 -22C26 -28 40 -24 40 -12C40 -2 26 0 17 -1C24 14 30 36 16 40C8 42 4 32 0 26C-4 32 -8 42 -16 40C-30 36 -24 14 -17 -1C-26 0 -40 -2 -40 -12C-40 -24 -26 -28 -14 -22C-16 -32 -12 -42 0 -42Z', '#b9743a'); li(g, 'M-34 -16Q-30 -8 -26 -14M34 -16Q30 -8 26 -14M-22 34Q-18 28 -12 34M22 34Q18 28 12 34M-5 -26Q0 -21 5 -26', C.crema, 3.4); ci(g, -5, -33, 2.6, C.crema); ci(g, 5, -33, 2.6, C.crema); ci(g, 0, -8, 4, C.rojo); ci(g, 0, 6, 4, C.pino); },
    uvas: g => { li(g, 'M0 -28Q4 -40 14 -42', C.madera2, 5); el(g, -14, -32, 15, 8, C.pino, .4);[[-22, -14], [0, -16], [22, -14], [-12, 4], [11, 4], [0, 22]].forEach((a, i) => { ci(g, a[0], a[1], 13.5, i % 2 ? '#7d4a86' : '#91599a'); ci(g, a[0] - 4, a[1] - 5, 3, 'rgba(255,255,255,.45)'); }); },
    torrija: g => { el(g, 0, 28, 46, 11, C.crema); g.save(); g.rotate(-.12); rr(g, -34, -6, 62, 28, 12, '#c98440'); rr(g, -30, -10, 56, 22, 10, '#e4ab5c'); g.restore(); g.save(); g.rotate(.14); rr(g, -26, -30, 58, 26, 12, '#c98440'); rr(g, -23, -34, 52, 21, 10, '#ecb869'); g.restore(); for (let i = 0; i < 14; i++) ci(g, -20 + (i * 37 % 46), -32 + (i * 23 % 20), 1.8, '#8a4a22'); },
    manta: g => { rr(g, -42, -34, 84, 54, 7, '#33404e'); rr(g, -37, -29, 74, 44, 4, C.noche2); pa(g, 'M-8 -20L14 -7L-8 6Z', C.crema); rr(g, -14, 20, 28, 5, 2, '#33404e'); pa(g, 'M-44 40C-30 24 30 24 44 40Z', C.rojo); li(g, 'M-24 37L-20 31M0 37L0 29M24 37L20 31', C.crema, 3); },
    chimenea: g => { rr(g, -42, -40, 84, 80, 5, '#a2523c'); li(g, 'M-40 -18L40 -18M-40 2L-26 2M26 2L40 2M-40 20L-26 20M26 20L40 20M-14 -38L-14 -19M14 -38L14 -19', '#c3745a', 3); rr(g, -47, -44, 94, 11, 4, C.madera2); pa(g, 'M-24 40L-24 6C-24 -14 24 -14 24 6L24 40Z', '#2a1a18'); pa(g, 'M0 -8C20 12 18 36 0 37C-18 36 -18 16 -8 10C-6 16 -2 14 0 -8Z', '#ee8a2c'); pa(g, 'M2 12C12 22 10 36 0 37C-10 36 -8 24 2 12Z', '#ffd873'); },
    paseo: g => { pa(g, 'M-26 -40L6 -40L8 4C24 6 40 12 40 28L-26 28Z', '#a5663a'); pa(g, 'M-4 -40L6 -40L8 4C24 6 40 12 40 28L10 28C20 8 0 10 -4 -40Z', '#7f4a27'); rr(g, -30, -45, 40, 14, 7, C.crema); rr(g, -30, 26, 72, 11, 5, C.tinta); li(g, 'M-4 -20L8 -18M-3 -9L9 -7M-1 2L11 4', C.mostaza, 4); },
    olla: g => { rr(g, -34, -8, 68, 42, 12, '#c4573f'); pa(g, 'M10 -8L34 -8L34 22C34 30 28 34 20 34L-2 34C18 24 16 4 10 -8Z', C.rojo2); rr(g, -48, 0, 16, 9, 4, C.tinta); rr(g, 32, 0, 16, 9, 4, C.tinta); rr(g, -38, -16, 76, 11, 5, '#d9705a'); ci(g, 0, -20, 6, C.mostaza); li(g, 'M-16 -28Q-22 -35 -16 -42M0 -30Q-6 -37 0 -45M16 -28Q10 -35 16 -42', 'rgba(255,255,255,.6)', 4); },
    nota: g => { li(g, 'M-16 26L-16 -28L24 -38L24 16', C.pino, 7); pa(g, 'M-16 -30L24 -40L24 -26L-16 -16Z', C.pino); el(g, -26, 27, 14, 10, C.rojo, -.3); el(g, 14, 17, 14, 10, C.mostaza, -.3); },
    regalo: g => { rr(g, -36, -14, 72, 52, 5, C.pino); rr(g, 8, -14, 28, 52, 5, C.pino2); rr(g, -41, -24, 82, 17, 4, '#3f7762'); rr(g, -7, -24, 14, 62, 0, C.mostaza); pa(g, 'M0 -24C-8 -48 -34 -46 -30 -32C-28 -24 -10 -22 0 -24C10 -22 28 -24 30 -32C34 -46 8 -48 0 -24Z', '#e9b34b'); pa(g, 'M-4 -26C-10 -38 -22 -40 -22 -33C-21 -28 -10 -26 -4 -26ZM4 -26C10 -38 22 -40 22 -33C21 -28 10 -26 4 -26Z', C.mostaza2); },
    libro: g => { rr(g, -34, -34, 62, 70, 5, C.azul); rr(g, -30, 26, 60, 9, 2, C.crema); rr(g, -34, -34, 12, 64, 4, '#3f6a80'); rr(g, -12, -20, 32, 22, 3, C.crema); pa(g, 'M4 -4C-3 -10 -4 -16 0 -17C3 -17 4 -14 4 -14C4 -14 5 -17 8 -17C12 -16 11 -10 4 -4Z', C.rojo); },
    calcetin: g => { pa(g, 'M-16 -30L18 -30L18 6C18 14 26 16 34 20C44 26 36 42 22 40C4 40 -18 28 -16 10Z', C.rojo); pa(g, 'M18 6C18 14 26 16 34 20C44 26 36 42 22 40C16 40 12 38 12 34C24 32 18 18 6 6Z', C.rojo2); pa(g, 'M-16 6C-6 0 -2 12 -6 24C-12 20 -16 14 -16 6Z', C.mostaza); rr(g, -22, -44, 46, 18, 8, '#d9bf92'); },
    bufanda: g => { pa(g, 'M8 -14L30 -10L24 36L2 34Z', C.pino2); li(g, 'M5 36L4 44M12 37L11 45M20 38L19 46', C.pino2, 4); pa(g, 'M-24 -10L0 -12L-4 38L-28 36Z', C.pino); li(g, 'M-24 38L-25 46M-16 39L-17 47M-8 40L-9 47', C.pino, 4); pa(g, 'M-40 -26C-36 -44 36 -44 40 -26C42 -6 24 2 0 2C-24 2 -42 -6 -40 -26Z', '#3f7762'); el(g, 0, -28, 27, 9, C.pino2); li(g, 'M-28 -12L-24 -2M-10 -9L-9 1M10 -9L9 1M28 -12L24 -2M-25 14L-3 13M-26 26L-4 25M7 12L27 14', C.crema, 4); },
    camara: g => { rr(g, -40, -22, 80, 54, 9, '#39424c'); rr(g, -20, -33, 34, 16, 5, '#39424c'); rr(g, -40, -8, 80, 26, 0, C.madera); ci(g, 0, 5, 23, '#dfe3e4'); ci(g, 0, 5, 17, C.noche); ci(g, 0, 5, 9, C.azul); ci(g, -5, 0, 4, 'rgba(255,255,255,.8)'); ci(g, 29, -14, 4, C.rojo); },
    gorro: g => { pa(g, 'M-36 18C-36 -24 -14 -36 0 -36C14 -36 36 -24 36 18Z', C.azul); li(g, 'M-24 8L-18 -20M-8 8L-6 -30M8 8L6 -30M24 8L18 -20', '#86b0c2', 4); rr(g, -42, 10, 84, 22, 10, '#c3d8e2'); ci(g, 0, -38, 12, '#c3d8e2'); },
    canela: g => { g.save(); g.rotate(-.5); [[-16, '#a3592c'], [0, '#bd6f3b'], [16, '#93491f']].forEach(a => { rr(g, -40, a[0] - 8, 80, 16, 8, a[1]); ci(g, 34, a[0], 5.5, '#6b3216'); }); rr(g, -7, -27, 13, 54, 3, C.rojo); g.restore(); },
    pino: g => { rr(g, -6, 28, 12, 15, 2, C.madera2); pa(g, 'M0 -46L22 -16L12 -16L30 8L18 8L38 32L-38 32L-18 8L-30 8L-12 -16L-22 -16Z', C.pino); pa(g, 'M0 -46L22 -16L12 -16L30 8L18 8L38 32L6 32C14 0 8 -26 0 -46Z', C.pino2); [[-8, -14], [10, 2], [-14, 18], [16, 22]].forEach((a, i) => ci(g, a[0], a[1], 4.5, i % 2 ? C.mostaza : C.rojo)); },
    naranja: g => { ci(g, 0, 4, 36, '#e08a2e'); pa(g, 'M18 -27A36 36 0 0 1 -14 37A46 46 0 0 0 18 -27Z', '#c26d1d'); el(g, 14, -34, 16, 8, C.pino, -.4); rr(g, -3, -38, 6, 10, 2, C.madera2); [[-14, 0], [-4, 14], [-20, 14], [4, -8]].forEach(a => ci(g, a[0], a[1], 2, '#c26d1d')); [[0, 4], [-9, 24], [16, 12]].forEach(a => pa(g, `M${a[0] - 5} ${a[1]}L${a[0]} ${a[1] - 5}L${a[0] + 5} ${a[1]}L${a[0]} ${a[1] + 5}Z`, '#5c341c')); },
    cafe: g => { [[-16, -10, -.5], [16, -4, .5], [-2, 22, .1]].forEach(a => { g.save(); g.translate(a[0], a[1]); g.rotate(a[2]); el(g, 0, 0, 16, 23, '#6d4027'); el(g, 5, 2, 10, 20, '#55301c'); li(g, 'M0 -20C8 -8 -8 8 0 20', '#2f190e', 4); g.restore(); }); },
    harina: g => { pa(g, 'M-28 -26C-34 0 -36 24 -30 40L30 40C36 24 34 0 28 -26Z', C.crema); pa(g, 'M28 -26C34 0 36 24 30 40L8 40C20 20 18 -6 12 -26Z', C.crema2); pa(g, 'M-28 -26L-34 -42L34 -42L28 -26Z', '#d8c096'); li(g, 'M0 32L0 0', C.mostaza2, 3); [[-7, 20, .7], [7, 20, -.7], [-7, 8, .7], [7, 8, -.7], [0, -6, 0]].forEach(a => el(g, a[0], a[1], 4.5, 9, C.mostaza2, -a[2])); },
    huevo: g => { pa(g, 'M0 -42C22 -42 34 -6 34 10C34 30 18 40 0 40C-18 40 -34 30 -34 10C-34 -6 -22 -42 0 -42Z', '#f1dcc0'); pa(g, 'M10 -38C26 -28 34 -4 34 10C34 30 18 40 0 40C-6 40 -10 39 -14 37C20 32 24 -10 10 -38Z', '#d9bb96'); el(g, -12, -8, 6, 12, 'rgba(255,255,255,.7)', .3); },
    mantequilla: g => { rr(g, -46, 22, 92, 12, 6, '#dfe7e8'); pa(g, 'M-36 22L-36 -10L-20 -24L38 -24L38 8L24 22Z', '#f3cf62'); pa(g, 'M-36 -10L-20 -24L38 -24L24 -10Z', '#ffe494'); pa(g, 'M24 22L24 -10L38 -24L38 8Z', '#d9ab3b'); li(g, 'M-8 22L-8 -10L8 -24', '#e0b548', 3); },
    azucar: g => { [[-20, 18, '#fff'], [18, 18, '#f1f1ee'], [-2, -14, '#fff']].forEach(a => { rr(g, a[0] - 17, a[1] - 15, 34, 32, 5, '#cfd8dc'); rr(g, a[0] - 17, a[1] - 17, 30, 29, 5, a[2]); }); [[-26, 12], [-14, 22], [12, 12], [22, 22], [-8, -20], [4, -8]].forEach(a => ci(g, a[0], a[1], 1.8, '#b9c6cc')); },
    leche: g => { rr(g, -13, -46, 26, 12, 4, C.rojo); pa(g, 'M-11 -36L11 -36L12 -20C24 -12 26 -4 26 4L26 34C26 40 22 42 18 42L-18 42C-22 42 -26 40 -26 34L-26 4C-26 -4 -24 -12 -12 -20Z', '#dcebf0'); pa(g, 'M-26 0C-12 6 12 -6 26 2L26 34C26 40 22 42 18 42L-18 42C-22 42 -26 40 -26 34Z', '#fffdf7'); pa(g, 'M12 0C18 -1 22 0 26 2L26 34C26 40 22 42 18 42L6 42C14 30 14 14 12 0Z', '#dfe2df'); },
    tableta: g => { g.save(); g.rotate(-.18); rr(g, -28, -42, 56, 60, 5, '#6b3a24'); for (let i = 0; i < 6; i++) { rr(g, -23 + (i % 2) * 24, -37 + Math.floor(i / 2) * 18, 21, 15, 3, '#855034'); rr(g, -21 + (i % 2) * 24, -35 + Math.floor(i / 2) * 18, 15, 3, 1, '#a87050'); } pa(g, 'M-32 8L-20 2L-8 8L4 2L16 8L32 2L32 40L-32 40Z', C.rojo); rr(g, -20, 18, 40, 12, 3, C.crema); g.restore(); },
    miel: g => { rr(g, -24, -40, 48, 13, 5, C.madera); pa(g, 'M-26 -26L26 -26C36 -10 36 26 26 38L-26 38C-36 26 -36 -10 -26 -26Z', '#eba42f'); pa(g, 'M12 -26L26 -26C36 -10 36 26 26 38L4 38C20 20 20 -8 12 -26Z', '#c98019'); rr(g, -22, -6, 44, 24, 4, C.crema); pa(g, 'M0 -2L8 3L8 11L0 16L-8 11L-8 3Z', '#eba42f'); el(g, -22, 6, 3, 14, 'rgba(255,255,255,.5)'); },
    limon: g => { g.save(); g.rotate(-.4); pa(g, 'M-44 0C-36 -4 -30 -28 0 -28C30 -28 36 -4 44 0C36 4 30 28 0 28C-30 28 -36 4 -44 0Z', '#f2d044'); pa(g, 'M44 0C36 4 30 28 0 28C-14 28 -22 23 -28 16C10 20 24 0 24 -18C34 -10 38 -3 44 0Z', '#d8ae27'); el(g, -10, -12, 10, 4, 'rgba(255,255,255,.6)', -.2); g.restore(); el(g, 28, -30, 15, 7, C.pino, -.7); },
    jengibre: g => { pa(g, 'M-40 14C-44 0 -30 -8 -20 -8C-22 -26 -10 -36 -2 -32C8 -28 4 -16 4 -12C16 -18 26 -34 36 -26C46 -16 34 -4 28 4C38 10 40 24 28 26C14 28 10 20 2 20C-10 34 -36 32 -40 14Z', '#d3a266'); pa(g, 'M28 4C38 10 40 24 28 26C14 28 10 20 2 20C-10 34 -36 32 -40 14C-20 26 0 12 12 8C20 6 24 6 28 4Z', '#b07f45'); li(g, 'M-30 4Q-26 10 -28 16M-14 -16Q-8 -14 -4 -18M20 -14Q24 -10 28 -12M14 14Q20 16 24 14', '#8f622f', 3); },
    nuez: g => { pa(g, 'M0 -38C26 -38 38 -16 36 8C34 28 18 40 0 40C-18 40 -34 28 -36 8C-38 -16 -26 -38 0 -38Z', '#b9824a'); pa(g, 'M0 -38C26 -38 38 -16 36 8C34 28 18 40 0 40Z', '#96642f'); li(g, 'M0 -36L0 38', '#6e4520', 4); li(g, 'M-24 -14Q-14 -20 -10 -8M-26 8Q-14 2 -10 16M-18 26Q-12 22 -8 28M24 -14Q14 -20 10 -8M26 8Q14 2 10 16M18 26Q12 22 8 28', '#6e4520', 3); },
    vainilla: g => { li(g, 'M-6 6C6 20 10 32 8 46M4 2C22 14 28 28 30 44', '#4d2f1c', 6); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - .5; el(g, -6 + Math.cos(a) * 19, -10 + Math.sin(a) * 19, 17, 9, i % 2 ? '#fff6d8' : '#f4e2ad', a); } ci(g, -6, -10, 9, C.mostaza); },
    couve: g => { pa(g, 'M0 42C-8 20 -44 20 -40 -8C-46 -26 -22 -44 0 -40C22 -44 46 -26 40 -8C44 20 8 20 0 42Z', '#4f8a4e'); pa(g, 'M0 42C-2 20 20 0 26 -34C46 -24 44 -14 40 -8C44 20 8 20 0 42Z', '#3c6f40'); li(g, 'M0 40L0 -28M0 10L-22 -8M0 10L22 -8M0 -8L-15 -24M0 -8L15 -24', '#cfe0a8', 4); },
    batata: g => { pa(g, 'M-38 8C-44 -20 -14 -36 10 -30C38 -26 46 4 32 22C16 40 -30 38 -38 8Z', '#c99a5b'); pa(g, 'M18 -28C42 -20 46 6 32 22C22 34 0 36 -14 32C20 24 30 0 18 -28Z', '#a87a40'); [[-18, -6], [4, 8], [-8, 18], [14, -10]].forEach(a => el(g, a[0], a[1], 4, 2.4, '#7d5628', .4)); },
    chourico: g => { li(g, 'M-34 -16C-30 34 30 34 34 -16', '#a4382b', 24); li(g, 'M-26 -10C-20 20 16 24 26 0', 'rgba(255,255,255,.2)', 5); li(g, 'M-34 -28L-38 -42M34 -28L38 -42M-38 -42Q0 -30 38 -42', '#d9c094', 4); [[-18, 14], [2, 22], [22, 10]].forEach(a => ci(g, a[0], a[1], 3, '#e6b5a0')); },
    bacalhau: g => { pa(g, 'M-44 0C-24 -30 14 -28 26 -6L44 -24L40 2L44 26L26 8C12 30 -24 28 -44 0Z', '#dcd3bf'); pa(g, 'M-20 21C10 20 20 8 26 8L44 26L40 2L30 1C10 6 -10 16 -20 21Z', '#b9ad93'); ci(g, -26, -4, 4, C.tinta); li(g, 'M-12 -14Q-6 0 -12 14M2 -12L6 -6M10 -8L14 -2M2 6L6 12', '#9d9178', 3.4); },
    azeite: g => { rr(g, -8, -46, 16, 14, 3, C.madera); pa(g, 'M-8 -34L8 -34L9 -20C22 -12 22 0 22 8L22 36C22 42 18 44 14 44L-14 44C-18 44 -22 42 -22 36L-22 8C-22 0 -22 -12 -9 -20Z', '#a3a63b'); pa(g, 'M10 -18C22 -12 22 0 22 8L22 36C22 42 18 44 14 44L4 44C14 30 14 0 10 -18Z', '#7d8129'); rr(g, -16, 4, 32, 26, 3, C.crema); el(g, 0, 17, 7, 9, '#6d8a3a', .3); el(g, -14, -2, 3, 14, 'rgba(255,255,255,.4)'); },
    pao: g => { pa(g, 'M-42 18C-48 -8 -24 -28 0 -28C24 -28 48 -8 42 18C36 30 -36 30 -42 18Z', '#cf8f4a'); pa(g, 'M16 -26C40 -18 46 0 42 18C38 28 0 28 -14 27C24 22 28 -4 16 -26Z', '#aa6c2c'); li(g, 'M-22 -12Q-14 -2 -18 10M-2 -18Q6 -6 2 8M18 -14Q26 -4 22 8', '#f1cf94', 5); },
    massa: g => { pa(g, 'M-14 -44L14 -44L8 4L22 42L-22 42L-8 4Z', '#efd184'); li(g, 'M-9 -42L-5 0L-15 40M0 -42L0 40M9 -42L5 0L15 40', '#d1a644', 3); rr(g, -14, -8, 28, 13, 5, C.rojo); },
    lampara: g => { luz(g, 0, 0, 48, '255,200,100', .7); li(g, 'M-18 -26Q0 -56 18 -26', '#6b4a2a', 5); rr(g, -24, -30, 48, 10, 4, '#8a5f34'); rr(g, -19, -20, 38, 48, 7, '#ffd98a'); pa(g, 'M0 -12C14 2 12 20 0 21C-12 20 -14 2 0 -12Z', '#f08a2a'); pa(g, 'M0 4C6 10 5 19 0 20C-5 19 -6 10 0 4Z', '#fff1bd'); li(g, 'M-19 -20L-19 28M19 -20L19 28', '#6b4a2a', 5); rr(g, -26, 26, 52, 11, 4, '#8a5f34'); },
    traca: g => { [-1, 1].forEach(l => { g.save(); g.scale(l, 1); pa(g, 'M2 -10C14 -40 46 -36 42 -12C40 4 18 10 4 8Z', '#a58a72'); pa(g, 'M4 6C20 8 34 20 26 34C16 42 6 24 2 10Z', '#8b7260'); ci(g, 28, -16, 7, '#5d4a40'); ci(g, 28, -16, 3, C.crema); li(g, 'M4 -22Q10 -38 20 -44', '#5d4a40', 3); g.restore(); }); el(g, 0, 2, 8, 24, '#5d4a40'); ci(g, 0, -20, 9, '#5d4a40'); ci(g, -3.5, -22, 2, '#fff'); ci(g, 3.5, -22, 2, '#fff'); },
    corazon: g => { pa(g, 'M0 38C-30 14 -44 -4 -40 -22C-36 -40 -10 -42 0 -20C10 -42 36 -40 40 -22C44 -4 30 14 0 38Z', '#d0503f'); pa(g, 'M40 -22C44 -4 30 14 0 38C-6 33 -12 28 -17 24C16 16 26 -10 22 -37C31 -36 38 -30 40 -22Z', '#a83a2f'); el(g, -20, -18, 7, 10, 'rgba(255,255,255,.5)', .5); },
    trineo: g => { li(g, 'M-44 34L30 34C44 34 44 16 34 16', C.mostaza2, 6); li(g, 'M-24 33L-24 18M16 33L16 18', C.mostaza2, 5); pa(g, 'M-42 -20C-34 4 -20 6 0 6C20 6 26 -4 28 -14L40 -10C38 12 26 22 4 22L-26 22C-40 20 -46 -4 -50 -18Z', C.rojo); li(g, 'M-44 -18C-36 8 -20 10 2 10C22 10 32 0 34 -11', C.mostaza, 4); rr(g, -20, -22, 24, 26, 3, C.pino); rr(g, -11, -22, 6, 26, 0, C.mostaza); },
    nevado: g => { ci(g, 0, 22, 24, C.nieve); ci(g, 0, -14, 18, C.nieve); pa(g, 'M12 2A24 24 0 0 1 -8 45A30 30 0 0 0 12 2Z', C.sombra); rr(g, -20, -33, 40, 6, 3, C.tinta); rr(g, -13, -48, 26, 18, 3, C.tinta); rr(g, -13, -36, 26, 5, 0, C.rojo); ci(g, -6, -17, 2.6, C.tinta); ci(g, 6, -17, 2.6, C.tinta); pa(g, 'M0 -12L16 -8L0 -6Z', '#e08a2e'); li(g, 'M-14 -1Q0 6 14 -1', C.rojo, 7); ci(g, 0, 16, 2.6, C.tinta); ci(g, 0, 26, 2.6, C.tinta); },
    lapiz: g => { g.save(); g.rotate(.7); rr(g, -9, -40, 18, 58, 2, C.mostaza); rr(g, 1, -40, 8, 58, 1, C.mostaza2); rr(g, -9, -46, 18, 10, 4, C.rosa); pa(g, 'M-9 18L9 18L0 40Z', C.crema); pa(g, 'M-3.5 31L3.5 31L0 40Z', C.tinta); g.restore(); },
    pregunta: g => { rr(g, -42, -38, 84, 64, 18, C.azul); pa(g, 'M-14 20L6 20L-18 44Z', C.azul); li(g, 'M-13 -14C-12 -29 14 -29 13 -13C13 -4 0 -4 0 5', '#fff', 8); ci(g, 0, 17, 5, '#fff'); },
    telepatia: g => { I.corazon(g); li(g, 'M-24 -2L-10 -2L-4 -14L4 10L10 -2L24 -2', '#fff', 5); }
  };
  const cacheI = {};
  A.icono = function (n, tam) { const k = n + '|' + tam; if (cacheI[k]) return cacheI[k]; const c = A.lienzo(tam, tam), g = c.getContext('2d'); g.translate(tam / 2, tam / 2); g.scale(tam / 100, tam / 100); (I[n] || I.regalo)(g); return cacheI[k] = c; };
  A.ic = (g, n, x, y, tam, rot, esc) => { const c = A.icono(n, Math.ceil(tam / 40) * 40); g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (esc) g.scale(esc, esc); g.drawImage(c, -tam / 2, -tam / 2, tam, tam); g.restore(); };
  A.retrato = function (o, tam) { const c = A.lienzo(tam, tam), g = c.getContext('2d'); A.animal(g, tam / 2, tam * 1.02, tam / 225, Object.assign({ t: 1, sinSombra: true }, o)); return c; };

  // ---------------- piezas de escenario ----------------
  A.pinoNevado = function (h, semilla) { // árbol con nieve, para el bosque
    const w = h * .72, c = A.lienzo(w, h), g = c.getContext('2d'), r = azar(semilla || 7); g.translate(w / 2, h); g.scale(h / 400, h / 400);
    rr(g, -14, -46, 28, 46, 4, '#5b3c2c');
    for (let i = 0; i < 5; i++) {
      const y = -40 - i * 68, an = 132 - i * 24, al = 118 - i * 8;
      const f = (d, col, dx) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, y - al); g.quadraticCurveTo(-an * .35, y - al * .5, -an + d, y - 4); for (let k = 0; k <= 6; k++) { const x = -an + d + (2 * an - 2 * d) * k / 6; g.quadraticCurveTo(x - an / 7, y + 14 + r() * 8, x, y - 2 + (k === 6 ? -2 : 4)); } g.quadraticCurveTo(an * .35, y - al * .5, 0, y - al); g.fill(); };
      f(0, i % 2 ? '#2c5a55' : '#285250');
      g.fillStyle = 'rgba(14,34,48,.28)'; g.beginPath(); g.moveTo(0, y - al); g.quadraticCurveTo(an * .35, y - al * .5, an, y - 4); g.quadraticCurveTo(an * .5, y + 14, an * .15, y + 8); g.closePath(); g.fill();
      g.fillStyle = '#eaf2f5'; g.beginPath(); g.moveTo(0, y - al - 3); g.quadraticCurveTo(-an * .3, y - al * .52, -an * .74, y - al * .22); g.quadraticCurveTo(-an * .5, y - al * .16, -an * .4, y - al * .34); g.quadraticCurveTo(-an * .22, y - al * .1, -an * .08, y - al * .4); g.quadraticCurveTo(an * .1, y - al * .2, an * .2, y - al * .42); g.quadraticCurveTo(an * .34, y - al * .24, an * .5, y - al * .34); g.quadraticCurveTo(an * .24, y - al * .6, 0, y - al - 3); g.fill();
    }
    return c;
  };
  A.cielo = function (g, w, h, alto) {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#101d35'); q.addColorStop(.55, '#26476a'); q.addColorStop(1, '#5f86a0'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const r = azar(31); for (let i = 0; i < w / 14; i++) ci(g, r() * w, r() * (alto || h * .6), r() * 1.8 + .5, `rgba(255,244,214,${.25 + r() * .6})`);
  };
  A.luna = (g, x, y, r) => { luz(g, x, y, r * 4.2, '255,240,200', .34); ci(g, x, y, r, '#fbeecb'); el(g, x - r * .3, y - r * .15, r * .2, r * .16, '#ecdab0'); el(g, x + r * .28, y + r * .3, r * .26, r * .2, '#ecdab0'); el(g, x + r * .2, y - r * .42, r * .12, r * .1, '#ecdab0'); };
  A.cabana = function (g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); luz(g, 0, -40, 160, '255,190,90', .4); rr(g, -60, -70, 120, 72, 4, '#5a3a2c'); li(g, 'M-58 -52L58 -52M-58 -34L58 -34M-58 -16L58 -16', '#6d4835', 3); rr(g, 26, -122, 20, 46, 2, '#6d4835'); pa(g, 'M-78 -62C-50 -92 -20 -122 0 -128C20 -122 50 -92 78 -62C50 -54 -50 -54 -78 -62Z', '#eef4f6'); pa(g, 'M10 -124C30 -114 56 -86 78 -62C60 -56 34 -55 10 -55C40 -70 30 -100 10 -124Z', '#c3d3de'); rr(g, -44, -46, 28, 26, 3, '#ffcf6e'); rr(g, 18, -46, 28, 26, 3, '#ffcf6e'); li(g, 'M-30 -46L-30 -20M-44 -33L-16 -33M32 -46L32 -20M18 -33L46 -33', '#5a3a2c', 3); rr(g, -11, -40, 24, 42, 4, C.rojo2); g.restore(); };

  // copos
  A.Nieve = function (n, w, h, v) { const r = azar(99 + n); const f = []; for (let i = 0; i < n; i++) f.push({ x: r() * w, y: r() * h, z: .35 + r() * .65, a: r() * 6 }); return { dibuja(g, t, dx) { g.fillStyle = '#fff'; for (const c of f) { const y = (c.y + t * (v || 46) * c.z) % (h + 20) - 10, x = (((c.x + Math.sin(t * .6 + c.a) * 22 + (dx || 0) * c.z) % w) + w) % w; g.globalAlpha = .35 + c.z * .55; g.beginPath(); g.arc(x, y, 1.4 + c.z * 3, 0, TAU); g.fill(); } g.globalAlpha = 1; } }; };

  // ---------------- la sala ----------------
  const S = A.sala = { ven: { x: 128, y: 120, w: 470, h: 470 }, fuego: { x: 960, y: 800 }, arbol: { x: 1590, y: 905 } };
  let fondo = null, brilloC = null;
  function fondoSala() {
    const c = A.lienzo(1920, 1080), g = c.getContext('2d'), r = azar(5);
    let q = g.createLinearGradient(0, 0, 0, 860); q.addColorStop(0, '#1d3a36'); q.addColorStop(1, '#2f5a4c'); g.fillStyle = q; g.fillRect(0, 0, 1920, 860);
    // papel pintado
    for (let y = 30, f = 0; y < 640; y += 74, f++) for (let x = (f % 2) * 60 + 20; x < 1920; x += 120) { g.save(); g.translate(x, y); g.globalAlpha = .13; li(g, 'M0 20L0 -12', '#d9e3b8', 2.4); [[-7, 8, .8], [7, 8, -.8], [-6, -4, .8], [6, -4, -.8], [0, -16, 0]].forEach(a => el(g, a[0], a[1], 3.6, 8.5, '#d9e3b8', -a[2])); ci(g, 0, 22, 3.4, '#e9b95f'); g.restore(); }
    // zócalo
    rr(g, 0, 640, 1920, 230, 0, '#e3cfaa'); rr(g, 0, 640, 1920, 230, 0, 'rgba(86,58,40,.42)'); rr(g, 0, 632, 1920, 16, 0, '#a98962');
    for (let x = 20; x < 1920; x += 150) { rr(g, x, 672, 120, 158, 6, 'rgba(60,38,28,.22)'); rr(g, x + 4, 678, 116, 152, 5, 'rgba(255,236,200,.10)'); }
    rr(g, 0, 846, 1920, 22, 0, '#8d6b4a');
    // piso
    q = g.createLinearGradient(0, 866, 0, 1080); q.addColorStop(0, '#6b4430'); q.addColorStop(1, '#8b5b3c'); g.fillStyle = q; g.fillRect(0, 866, 1920, 214);
    for (let i = 0; i < 5; i++) { const y = 866 + i * i * 6 + i * 26; g.fillStyle = 'rgba(40,22,16,.35)'; g.fillRect(0, y, 1920, 3); for (let x = (i % 2) * 170 + r() * 60; x < 1920; x += 330 + r() * 120) g.fillRect(x, y, 3, 26 + i * 12); }
    // marco de ventana (el hueco se pinta en vivo)
    const v = S.ven; rr(g, v.x - 30, v.y - 30, v.w + 60, v.h + 60, 12, '#e9d6b2'); rr(g, v.x - 16, v.y - 16, v.w + 32, v.h + 32, 8, '#bb9b70');
    rr(g, v.x - 52, v.y + v.h + 22, v.w + 104, 26, 8, '#f1e0be'); rr(g, v.x - 52, v.y + v.h + 38, v.w + 104, 12, 5, '#c9ab7e');
    // chimenea
    const fx = S.fuego.x;
    rr(g, fx - 250, 0, 500, 420, 0, '#8b4a38'); rr(g, fx - 290, 440, 580, 440, 8, '#9a5340');
    const lad = (x0, y0, w, h) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); for (let y = y0, k = 0; y < y0 + h; y += 32, k++) for (let x = x0 - (k % 2) * 36; x < x0 + w; x += 72) rr(g, x + 2, y + 2, 68, 28, 5, ['#a65b46', '#94503d', '#b0644e', '#9d5642', '#8a4836'][Math.floor(r() * 5)]); g.restore(); };
    lad(fx - 250, 0, 500, 430); lad(fx - 290, 440, 580, 440);
    q = g.createLinearGradient(fx - 290, 0, fx + 290, 0); q.addColorStop(0, 'rgba(30,14,12,.4)'); q.addColorStop(.3, 'rgba(30,14,12,0)'); q.addColorStop(.7, 'rgba(30,14,12,0)'); q.addColorStop(1, 'rgba(30,14,12,.45)'); g.fillStyle = q; g.fillRect(fx - 290, 440, 580, 440);
    rr(g, fx - 335, 408, 670, 46, 10, '#7a4c31'); rr(g, fx - 335, 408, 670, 16, 8, '#a26d47'); rr(g, fx - 310, 454, 620, 16, 4, '#5c3723');
    g.fillStyle = '#c67c62'; g.beginPath(); g.moveTo(fx - 178, 880); g.lineTo(fx - 178, 640); g.quadraticCurveTo(fx, 500, fx + 178, 640); g.lineTo(fx + 178, 880); g.fill();
    g.fillStyle = '#211311'; g.beginPath(); g.moveTo(fx - 152, 880); g.lineTo(fx - 152, 650); g.quadraticCurveTo(fx, 530, fx + 152, 650); g.lineTo(fx + 152, 880); g.fill();
    rr(g, fx - 330, 866, 660, 34, 8, '#b98a72'); rr(g, fx - 330, 866, 660, 12, 6, '#d2a68d');
    // guirnalda de la repisa
    for (let i = 0; i <= 90; i++) { const u = i / 90, x = fx - 320 + u * 640, y = 436 + Math.sin(u * Math.PI * 4) ** 2 * 34; for (let k = 0; k < 4; k++) el(g, x + (r() - .5) * 26, y + (r() - .5) * 24, 15, 5, ['#2f6a50', '#24523f', '#3d7d60'][k % 3], r() * 3); }
    for (let i = 0; i <= 18; i++) { const u = i / 18, x = fx - 316 + u * 632, y = 440 + Math.sin(u * Math.PI * 4) ** 2 * 34; ci(g, x, y, 7, i % 3 ? C.rojo : C.mostaza); }
    // calcetines, uno de cada quien (color se pinta en vivo) y cosas de repisa
    A.ic(g, 'vela', fx - 270, 366, 96); A.ic(g, 'vela', fx + 272, 366, 96); A.ic(g, 'nevado', fx - 170, 366, 92);
    // cuadro
    rr(g, fx - 96, 128, 192, 210, 8, '#c08a4a'); rr(g, fx - 84, 140, 168, 186, 4, '#7b5530');
    // alfombra
    el(g, 960, 1004, 640, 92, 'rgba(30,14,10,.3)'); el(g, 960, 996, 630, 88, '#a33e30'); el(g, 960, 996, 588, 78, C.crema); el(g, 960, 996, 566, 73, '#b9503d'); el(g, 960, 996, 380, 46, '#d9a24a'); el(g, 960, 996, 360, 42, '#a33e30');
    for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; el(g, 960 + Math.cos(a) * 474, 996 + Math.sin(a) * 58, 9, 5, C.crema); }
    // cesta de leña
    g.save(); g.translate(1330, 880); [[-40, -40], [0, -44], [36, -38], [-18, -64], [18, -66]].forEach(a => { ci(g, a[0], a[1], 24, '#6b4129'); ci(g, a[0], a[1], 18, '#d8ab74'); ci(g, a[0], a[1], 10, '#c08d55'); ci(g, a[0], a[1], 4, '#a9743f'); }); pa(g, 'M-76 -40L76 -40L62 22L-62 22Z', '#a8743f'); li(g, 'M-72 -24L72 -24M-68 -6L68 -6M-64 10L64 10', '#855628', 6); li(g, 'M-44 -38L-38 20M-14 -38L-12 20M14 -38L12 20M44 -38L38 20', '#c08d55', 5); g.restore();
    // cojines
    el(g, 700, 990, 130, 34, 'rgba(30,14,10,.25)'); el(g, 700, 978, 124, 34, '#3f7762'); el(g, 700, 970, 120, 30, '#4d8a72'); el(g, 1220, 990, 130, 34, 'rgba(30,14,10,.25)'); el(g, 1220, 978, 124, 34, '#b98229'); el(g, 1220, 970, 120, 30, '#d8a03c');
    arbolFijo(g, S.arbol.x, S.arbol.y);
    // grano
    const im = g.getImageData(0, 0, 1920, 1080), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 13; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0);
    // hueco de la ventana y del fuego: transparentes
    g.globalCompositeOperation = 'destination-out'; rr(g, v.x, v.y, v.w, v.h, 4, '#000');
    return c;
  }
  const RAMAS = [];
  function arbolFijo(g, x, y) {
    const r = azar(77); g.save(); g.translate(x, y);
    el(g, 0, 30, 270, 34, 'rgba(30,14,10,.35)');
    pa(g, 'M-58 -30L58 -30L46 36L-46 36Z', C.rojo); pa(g, 'M10 -30L58 -30L46 36L0 36Z', C.rojo2); rr(g, -66, -42, 132, 20, 8, C.crema2); rr(g, -20, -70, 40, 40, 0, C.madera2);
    for (let i = 0; i < 7; i++) { const yy = -52 - i * 98, an = 262 - i * 34, al = 160;
      for (let k = 0; k < 230 - i * 24; k++) { const u = r() * 2 - 1, v = r(); const px = u * an * (.25 + .75 * v), py = yy - al * (1 - v) + Math.abs(u) * 4; if (Math.abs(px) > an * (.1 + .9 * v)) continue; const cs = ['#1f4a3b', '#285c49', '#2f6b55', '#1a3f33', '#3a7a62']; el(g, px, py, 24, 6.5, cs[Math.floor(r() * 5) - (v < .35 ? 0 : 0)] || cs[0], (u > 0 ? .55 : Math.PI - .55) + (r() - .5) * .5); } }
    g.restore();
    // bolas
    const cols = [C.rojo, C.mostaza, C.crema, '#5f8fa6', '#c46a55'];
    for (let i = 0; i < 34; i++) { const v = (i + .5) / 34, py = -50 - v * 640, an = 220 * (1 - v) + 14, px = Math.sin(i * 2.39) * an * .86; ci(g, x + px, y + py, 15 - v * 4, cols[i % 5]); ci(g, x + px - 4, y + py - 5, 4, 'rgba(255,255,255,.55)'); }
    for (let i = 0; i < 21; i++) { const v = (i + .7) / 22, an = 236 * (1 - v) + 10; RAMAS.push([x + Math.sin(i * 1.71 + .6) * an * .9, y - 60 - v * 650]); }
    for (let i = 0; i < 3; i++) { const q = [[-190, 14, 120], [150, 20, 104], [214, 30, 84]][i]; A.ic(g, 'regalo', x + q[0], y + q[1] - q[2] / 2 + 12, q[2]); }
  }
  A.RAMAS = RAMAS;
  function exterior() { const v = S.ven, c = A.lienzo(v.w, v.h), g = c.getContext('2d'); A.cielo(g, v.w, v.h, 230); A.luna(g, 350, 92, 38); pa(g, 'M0 300C90 240 170 280 260 250C340 226 420 270 470 256L470 470L0 470Z', '#7d9fb5'); [[40, 336, 120], [96, 350, 90], [420, 340, 130], [360, 330, 80]].forEach((a, i) => { const p = A.pinoNevado(a[2], i + 3); g.drawImage(p, a[0] - p.width / 2, a[1] - a[2]); }); A.cabana(g, 236, 340, .8); pa(g, 'M0 330C120 300 260 356 470 318L470 470L0 470Z', '#dbe8ef'); pa(g, 'M0 390C160 350 300 420 470 380L470 470L0 470Z', '#f1f6f8'); return c; }
  let ext = null; const nv = A.Nieve(70, 470, 470, 40);
  A.ESTR = 21;
  // o: {t, estrellas (0..21), jug:[..], oscuro}
  A.pintaSala = function (g, o) {
    if (!fondo) { ext = exterior(); fondo = fondoSala(); }
    const t = o.t, v = S.ven, fx = S.fuego.x, fl = .82 + Math.sin(t * 9) * .05 + Math.sin(t * 13.7) * .05 + Math.sin(t * 5.1) * .06;
    g.save(); g.beginPath(); g.rect(v.x, v.y, v.w, v.h); g.clip(); g.drawImage(ext, v.x, v.y); g.translate(v.x, v.y); nv.dibuja(g, t); g.restore();
    g.drawImage(fondo, 0, 0);
    // cruceta y nieve en la ventana
    rr(g, v.x + v.w / 2 - 8, v.y, 16, v.h, 0, '#e2cda6'); rr(g, v.x, v.y + v.h * .42, v.w, 14, 0, '#e2cda6');
    g.save(); g.translate(v.x, v.y); pa(g, 'M0 470L0 446C40 430 90 452 140 444C190 438 226 446 227 446L227 470ZM243 470L243 442C300 434 350 452 400 440C430 434 470 440 470 440L470 470Z', '#f4f8f9'); g.restore();
    // cuadro: corazón que late
    A.ic(g, 'corazon', fx, 232, 110, 0, 1 + Math.max(0, Math.sin(t * 2.4)) ** 6 * .07);
    // calcetines
    (o.jug || []).forEach((j, i) => { if (!j) return; const x = fx + (i ? 1 : -1) * 214; g.save(); g.translate(x, 470); g.rotate(Math.sin(t * .9 + i) * .03); g.scale(1.25, 1.25); g.translate(0, 44); pa(g, 'M-16 -30L18 -30L18 6C18 14 26 16 34 20C44 26 36 42 22 40C4 40 -18 28 -16 10Z', j.color); rr(g, -22, -44, 46, 18, 8, C.crema); g.restore(); });
    // fuego
    luz(g, fx, 800, 330, '255,150,60', .55 * fl);
    [[-60, 846, .12], [56, 848, -.14], [0, 834, .02]].forEach(a => { g.save(); g.translate(fx + a[0], a[1]); g.rotate(a[2]); rr(g, -76, -15, 152, 30, 14, '#57331f'); rr(g, -72, -13, 144, 9, 5, '#7c4d2f'); ci(g, 72, 0, 13, '#c08d55'); ci(g, 72, 0, 7, '#8f5f33'); g.restore(); });
    const llama = (x, w, h, c, f) => { const a = Math.sin(t * 6 + f) * w * .22, b = h * (.88 + .14 * Math.sin(t * 8.3 + f * 2)); g.fillStyle = c; g.beginPath(); g.moveTo(x - w, 838); g.bezierCurveTo(x - w * 1.25, 838 - b * .45, x - w * .25 + a, 838 - b * .5, x + a, 838 - b); g.bezierCurveTo(x + w * .3 + a, 838 - b * .55, x + w * 1.25, 838 - b * .4, x + w, 838); g.closePath(); g.fill(); };
    llama(fx - 46, 40, 120, '#d9542a', 1); llama(fx + 48, 42, 130, '#d9542a', 2.4); llama(fx, 58, 178, '#e5702b', 0); llama(fx - 24, 34, 104, '#f29a35', 3); llama(fx + 24, 34, 112, '#f29a35', 4.1); llama(fx, 30, 92, '#ffd36a', 5); llama(fx, 15, 50, '#fff3c4', 6);
    for (let i = 0; i < 9; i++) { const u = (t * .35 + i * .137) % 1; ci(g, fx + Math.sin(i * 7 + t * 2) * (20 + u * 60), 810 - u * 200, 2.6 * (1 - u), `rgba(255,${180 + i * 6},90,${1 - u})`); }
    // luces del árbol: cada estrella ganada enciende un farolito
    const n = o.estrellas || 0;
    RAMAS.forEach((p, i) => { const on = i < n, b = on ? .75 + .25 * Math.sin(t * 2.2 + i * 1.3) : 0; if (on) { luz(g, p[0], p[1], 46, '255,205,110', .75 * b); A.ic(g, 'estrella', p[0], p[1], 34, Math.sin(t + i) * .1); } else { ci(g, p[0], p[1], 6, '#4d6a57'); } });
    const pt = [S.arbol.x, S.arbol.y - 745]; if (n >= A.ESTR || o.fin) luz(g, pt[0], pt[1], 190, '255,220,130', .8 + .15 * Math.sin(t * 2)); A.ic(g, 'estrella', pt[0], pt[1], 118, Math.sin(t * .8) * .05);
    if (o.debajo) o.debajo(g);
    // luz cálida y penumbra
    if (!brilloC) { brilloC = A.lienzo(480, 270); const b = brilloC.getContext('2d'); b.scale(.25, .25); let q = b.createRadialGradient(960, 800, 200, 960, 700, 1250); q.addColorStop(0, 'rgba(10,8,20,0)'); q.addColorStop(.55, 'rgba(10,10,26,.16)'); q.addColorStop(1, 'rgba(8,8,24,.62)'); b.fillStyle = q; b.fillRect(0, 0, 1920, 1080); }
    g.drawImage(brilloC, 0, 0, 1920, 1080);
    g.globalCompositeOperation = 'lighter'; luz(g, 960, 880, 760, '255,140,60', .20 * fl); luz(g, fx - 270, 330, 150, '255,190,90', .3 * fl); luz(g, fx + 272, 330, 150, '255,190,90', .3 * fl); g.globalCompositeOperation = 'source-over';
  };

  // ---------------- texto y paneles ----------------
  A.fuente = (tam, peso) => (peso || 700) + ' ' + tam + 'px Grandstander, "Trebuchet MS", sans-serif';
  A.parte = function (g, s, maxW) { const o = []; String(s).split('\n').forEach(l => { let c = ''; l.split(' ').forEach(p => { const q = c ? c + ' ' + p : p; if (g.measureText(q).width > maxW && c) { o.push(c); c = p; } else c = q; }); o.push(c); }); return o; };
  // devuelve la altura usada
  A.texto = function (g, s, x, y, tam, col, o) {
    o = o || {}; g.save(); g.font = o.letra ? `700 ${tam}px Caveat, "Segoe Script", cursive` : A.fuente(tam, o.peso); g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; const l = o.max ? A.parte(g, s, o.max) : String(s).split('\n'), al = tam * (o.inter || 1.14);
    const y0 = o.arriba ? y + al / 2 : y - (l.length - 1) * al / 2;
    l.forEach((q, i) => { if (o.sombra) { g.fillStyle = o.sombra; g.fillText(q, x, y0 + i * al + tam * .07); } g.fillStyle = col; g.fillText(q, x, y0 + i * al); }); g.restore(); return l.length * al;
  };
  A.papel = function (g, x, y, w, h, o) { o = o || {}; g.save(); g.translate(x + w / 2, y + h / 2); if (o.rot) g.rotate(o.rot); if (o.esc) g.scale(o.esc, o.esc); rr(g, -w / 2 + 4, -h / 2 + 12, w, h, 26, 'rgba(20,10,8,.35)'); rr(g, -w / 2, -h / 2, w, h, 26, o.c || C.crema); if (!o.liso) { g.setLineDash([12, 10]); g.strokeStyle = o.borde || 'rgba(185,67,47,.45)'; g.lineWidth = 3; rr(g, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 16); g.stroke(); } g.restore(); };
})();
