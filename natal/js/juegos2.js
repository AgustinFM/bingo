// Juegos de moverse: trineo, guerra de nieve, galletas a gritos y campanas.
(function () {
  'use strict';
  const NV = window.NV, A = NV.arte, S = NV.son, C = A.C, T = NV.T, JU = NV.juego, L = NV.L;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  // cuenta atrás 3-2-1 común; devuelve true mientras cuenta
  function salida(g, t, dur, est) { const q = dur - t; if (q <= -.8) return false; const n = Math.ceil(q); if (est.n !== n) { est.n = n; if (n >= 0 && n <= 3) S.cuenta(n === 0); } if (n > 3) return true; const u = 1 - (q - Math.floor(q)); A.texto(g, n > 0 ? String(n) : '¡Ya!', 960, 480, 220 * (1.25 - u * .25), '#fff', { peso: 800, sombra: 'rgba(120,30,20,.85)' }); return q > 0; }

  // ================= TRINEO =================
  let montes = null, pinosS = null;
  function monteFondo() { const c = A.lienzo(2300, 560), g = c.getContext('2d'); A.cielo(g, 2300, 560, 380); A.luna(g, 1560, 130, 56); A.pa(g, 'M0 420L180 260L300 350L520 190L700 360L900 240L1080 380L1300 210L1500 370L1720 250L1900 390L2100 260L2300 400L2300 560L0 560Z', '#40617f'); A.pa(g, 'M180 260L240 306L200 320L150 300ZM520 190L590 256L540 280L480 236ZM900 240L960 286L900 306L850 278ZM1300 210L1370 268L1310 290L1250 254ZM1720 250L1780 296L1720 312L1670 288ZM2100 260L2160 304L2100 320L2050 296Z', '#c9dae5'); A.pa(g, 'M0 480C300 400 600 470 900 430C1300 380 1700 470 2300 420L2300 560L0 560Z', '#8fb0c4'); A.cabana(g, 700, 462, .7); A.cabana(g, 1120, 440, .5); A.cabana(g, 1820, 452, .6); return c; }
  JU.trineo = function () {
    if (!montes) { montes = monteFondo(); pinosS = [3, 8, 15].map(s => A.pinoNevado(520, s)); }
    const DUR = 75, HZ = 470, K = 2700, KX = 950, D0 = 6; let t = 0, d = 0, v = 0, x = 0, vx = 0, alt = 0, va = 0, cam = 0, got = 0, tot = 0, golpe = 0, est = {}, prox = 26, ultSalto = [-9, -9], avis = -99, fin = 0, curva = 0; const st = [0, 0], ob = []; let lado = [];
    for (let z = 4; z < 80; z += 3.4) { lado.push({ z: z, x: -8 - Math.random() * 9, k: 0 | Math.random() * 3 }); lado.push({ z: z + 1, x: 8 + Math.random() * 9, k: 0 | Math.random() * 3 }); }
    const proy = (wx, z) => { const dd = Math.max(.6, z); return [960 + (wx - cam) * KX / dd + curva * dd * dd * .085, HZ + K / dd, 1 / dd]; };
    function pone(z) { const r = Math.random(), f = t / DUR; if (z - avis > 95 && r < .22) { ob.push({ z: z, x: 0, k: 'tronco' }); avis = z; for (let i = -1; i < 2; i++) { ob.push({ z: z + 3.2, x: i * 1.6, k: 'regalo', y: 1.15 }); tot++; } prox = 22; return; }
      if (r < .62) { const x0 = (Math.random() * 2 - 1) * 3.8, dx = (Math.random() - .5) * 1.5, n = 3 + (0 | Math.random() * 3); for (let i = 0; i < n; i++) { ob.push({ z: z + i * 2.6, x: lim(x0 + dx * i, -4.4, 4.4), k: 'regalo' }); tot++; } prox = n * 2.6 + 6 - f * 2; }
      else if (r < .7) { ob.push({ z: z, x: (Math.random() * 2 - 1) * 4, k: 'estrella' }); prox = 9; }
      else { const a = (Math.random() * 2 - 1) * 4.2; ob.push({ z: z, x: a, k: Math.random() < .5 ? 'nevado' : 'pinoO' }); if (Math.random() < .3 + f * .5) ob.push({ z: z + 1.5, x: a > 0 ? a - 3.6 : a + 3.6, k: 'pinoO' }); prox = 9.5 - f * 3; } }
    T.tr = () => [ob, x, D0, alt];
    return {
      entra() { S.musica('trineo', { reinicia: true }); T.verAmbos({ v: 'timon' }); },
      rapido(i, m) { if (typeof m.x === 'number') st[i] = lim(m.x, -1, 1); },
      msg(i, m) { if (m.a !== 'salta' || t < 3) return; ultSalto[i] = T.t; if (T.t - ultSalto[1 - i] < .55 && alt <= 0) { va = 5.4; alt = .01; S.salto(); T.fx(0, { vib: [30] }); T.fx(1, { vib: [30] }); } else if (alt <= 0) S.pop(0); },
      pinta(g, dt) {
        t += dt; const cor = t > 3 && !fin; const obj = cor ? lim(12 + t * .13, 12, 21) * (golpe > 0 ? .45 : 1) : fin ? Math.max(0, v - 14 * dt * 60 / 60) : 0; v += (obj - v) * Math.min(1, dt * 2.4); if (golpe > 0) golpe -= dt; d += v * dt;
        const s = (st[0] + st[1]) / 2; vx += (s * 7.2 - vx) * Math.min(1, dt * 6); x += vx * dt * Math.min(1, v / 8); curva = Math.sin(d * .012) * 1.6 + Math.sin(d * .031) * .8; if (cor) x -= curva * v * dt * .022; if (Math.abs(x) > 5) { x = lim(x, -5, 5); vx *= .5; } cam += (x * .72 - cam) * Math.min(1, dt * 5);
        if (alt > 0) { alt += va * dt; va -= 13 * dt; if (alt <= 0) { alt = 0; S.plof(); T.chispa(960 + (x - cam) * KX / D0, 930, 14, ['#fff', '#dfeaf1'], { v: 260 }); } }
        prox -= v * dt; if (cor && prox <= 0 && t < DUR - 5) pone(82); 
        // fondo
        g.drawImage(montes, -190 - curva * 60 - cam * 14, -60); 
        const q = g.createLinearGradient(0, HZ, 0, 1080); q.addColorStop(0, '#a9c4d4'); q.addColorStop(.3, '#d5e3eb'); q.addColorStop(1, '#f4f8fa'); g.fillStyle = q; g.fillRect(0, HZ - 6, 1920, 620);
        // pista en franjas
        const paso = 4, z0 = paso - d % paso; for (let k = 18; k >= 0; k--) { const a = z0 + k * paso, b = a + paso; if (a < 1.6) continue; const A1 = proy(-5.9, a), B1 = proy(5.9, a), A2 = proy(-5.9, b), B2 = proy(5.9, b), par = (Math.floor(d / paso) + k) % 2; g.fillStyle = par ? 'rgba(150,184,205,.34)' : 'rgba(178,204,220,.24)'; g.beginPath(); g.moveTo(A1[0], A1[1]); g.lineTo(B1[0], B1[1]); g.lineTo(B2[0], B2[1]); g.lineTo(A2[0], A2[1]); g.fill(); }
        // objetos
        const tod = []; lado.forEach(o => { o.z -= v * dt; if (o.z < 1.3) { o.z += 78; o.x = (o.x < 0 ? -1 : 1) * (8 + Math.random() * 9); } tod.push(o); });
        for (let i = ob.length - 1; i >= 0; i--) { const o = ob[i]; const za = o.z; o.z -= v * dt; if (za > D0 && o.z <= D0 && !o.ya) { const dx = Math.abs(o.x - x); 
            if (o.k === 'tronco') { if (alt < .28) choca(o, 3); else { S.bien(); T.flota(['¡Salto perfecto!', 'Salto perfeito!'], 960, 560, 60, '#ffe39a'); } }
            else if (o.k === 'regalo' || o.k === 'estrella') { if (dx < 1.25 && (o.y ? alt > .2 : alt < 1.3)) { o.ya = 1; const n = o.k === 'estrella' ? 5 : 1; got += n; S.pop(got % 8); const p = proy(o.x, D0); T.chispa(p[0], p[1] - 90, 8, ['#f0b944', '#fff1bd', C.rojo], { v: 240, r: 7 }); if (n > 1) { S.estrella(1); T.flota('+5', p[0], p[1] - 160, 70, '#ffe39a'); } } }
            else if (dx < 1.05 && alt < .7) choca(o, 2); }
          if (o.z < 1.2 || (o.ya && o.k !== 'tronco')) ob.splice(i, 1); else tod.push(o); }
        function choca(o, n) { o.ya = 1; golpe = 1.1; got = Math.max(0, got - n); S.golpe(); T.fx(0, { vib: [200] }); T.fx(1, { vib: [200] }); T.chispa(960 + (x - cam) * KX / D0, 860, 26, ['#fff', '#dfeaf1', '#c5d8e4'], { v: 520 }); T.flota('−' + n, 960 + (x - cam) * KX / D0, 700, 80, '#ffb3a3'); }
        tod.sort((a, b) => b.z - a.z); let puesto = false;
        const trineo = () => { puesto = true; const p = proy(x, D0), sx = p[0], sy = p[1] - alt * 150, rot = lim(vx * .035, -.2, .2) + (golpe > 0 ? Math.sin(golpe * 22) * .12 : 0); A.el(g, sx, p[1] + 14, 190 * (1 - alt * .15), 24, 'rgba(60,90,120,.35)'); g.save(); g.translate(sx, sy); g.rotate(rot); A.li(g, 'M-170 12L-150 -20M170 12L150 -20', C.mostaza2, 10); A.rr(g, -186, 4, 60, 14, 7, C.mostaza); A.rr(g, 126, 4, 60, 14, 7, C.mostaza);
          T.mueco(g, 0, -72, -22, .92, { espalda: true, sinSombra: true, rot: st[0] * .3, brazoI: alt > 0 ? 1 : .1, brazoD: .1 }); T.mueco(g, 1, 72, -22, .92, { espalda: true, sinSombra: true, rot: st[1] * .3, brazoD: alt > 0 ? 1 : .1, brazoI: .1 });
          A.pa(g, 'M-168 -66C-120 -44 120 -44 168 -66C176 -20 164 4 140 8L-140 8C-164 4 -176 -20 -168 -66Z', C.rojo); A.pa(g, 'M40 -51C90 -52 140 -56 168 -66C176 -20 164 4 140 8L60 8C90 -10 80 -30 40 -51Z', C.rojo2); A.li(g, 'M-166 -60C-120 -38 120 -38 166 -60', C.mostaza, 8); A.ic(g, 'corazon', 0, -16, 44); g.restore(); if (v > 6 && alt <= 0) for (let k = 0; k < 2; k++) if (Math.random() < .5) T.chispa(sx + (k ? 150 : -150), p[1], 1, ['#fff'], { v: 150, r: 6, d: .6 }); };
        tod.forEach(o => { if (!puesto && o.z < D0) trineo(); const p = proy(o.x, o.z), e = p[2]; if (p[0] < -500 || p[0] > 2420) return; g.globalAlpha = lim((84 - o.z) / 14, 0, 1);
          if (o.k === 'tronco') { const a = proy(-5.8, o.z), b = proy(5.8, o.z), h = 520 * e; A.rr(g, a[0], p[1] - h * .9, b[0] - a[0], h, h / 2, '#6b4129'); A.rr(g, a[0], p[1] - h * .9, b[0] - a[0], h * .34, h * .17, '#f4f8fa'); A.ci(g, a[0] + h * .4, p[1] - h * .4, h * .46, '#d8ab74'); A.ci(g, a[0] + h * .4, p[1] - h * .4, h * .24, '#b5814c'); }
          else if (o.k === 'regalo' || o.k === 'estrella') { const h = (o.k === 'estrella' ? 1050 : 820) * e, y = p[1] - h * .5 - (o.y || 0) * 900 * e; A.el(g, p[0], p[1], h * .4, h * .09, 'rgba(60,90,120,.3)'); if (o.k === 'estrella') A.luz(g, p[0], y, h * .9, '255,215,120', .6); A.ic(g, o.k, p[0], y - Math.abs(Math.sin(T.t * 3 + o.z)) * h * .08, h, Math.sin(T.t * 2 + o.x) * .1); }
          else if (o.k === 'nevado') { const h = 1500 * e; A.el(g, p[0], p[1], h * .3, h * .06, 'rgba(60,90,120,.3)'); A.ic(g, 'nevado', p[0], p[1] - h * .46, h); }
          else { const im = pinosS[typeof o.k === 'number' ? o.k : 0], h = (o.k === 'pinoO' ? 1700 : 3000) * e; A.el(g, p[0], p[1], h * .26, h * .035, 'rgba(60,90,120,.3)'); g.drawImage(im, p[0] - h * .36, p[1] - h, h * .72, h); } g.globalAlpha = 1; });
        if (!puesto) trineo();
        nieve.dibuja(g, T.t * (1 + v * .06), -d * 3 * s);
        const tr = ob.find(o => o.k === 'tronco' && o.z > D0 && o.z < 26); if (tr) { const u = tr.z < 13; if (!tr.av) { tr.av = 1; T.fx(0, { salto: 1, vib: [60] }); T.fx(1, { salto: 1, vib: [60] }); S.cuenta(); } T.bi(g, u ? ['¡SALTEN!', 'PULEM!'] : ['Viene un tronco…', 'Vem um tronco…'], 960, 250, u ? 130 : 64, u ? '#ffe39a' : '#fff', { peso: 800, sombra: 'rgba(120,30,20,.85)' }); }
        // marcador y volantes
        A.papel(g, 50, 40, 270, 110, { liso: true }); A.ic(g, 'regalo', 120, 95, 76); A.texto(g, String(got), 230, 100, 66, C.rojo); T.vela(g, 1800, 230, DUR + 3 - Math.max(3, t), DUR);
        [0, 1].forEach(i => { const cx = i ? 1590 : 330, cy = 1010; T.placa(g, i, cx, cy, 30); g.save(); g.translate(cx, cy - 74); A.rr(g, -110, -12, 220, 24, 12, 'rgba(30,50,74,.45)'); A.ci(g, st[i] * 96, 0, 20, T.J[i].color); A.ci(g, st[i] * 96, 0, 9, '#fff'); g.restore(); });
        salida(g, t, 3, est); if (!fin && t > DUR + 3) { fin = t; S.bien(); T.fx(0, { fin: 1 }); T.fx(1, { fin: 1 }); } if (fin) { T.bi(g, ['¡Llegaron a casa!', 'Chegaram em casa!'], 960, 340, 120, '#fff', { peso: 800, sombra: 'rgba(120,30,20,.85)' }); if (t - fin > 2.4) { fin = 1e9; const p = tot ? got / tot : 0; T.trp = p; T.fin('trineo', p >= .55 ? 3 : p >= .28 ? 2 : 1, [{ p: ['Juntaron {a} regalos por el camino', 'Vocês juntaram {a} presentes pelo caminho'], d: { a: got } }]); } }
      }
    };
  };
  const nieve = A.Nieve(110, 1920, 1080, 90);

  // ================= GUERRA DE NIEVE =================
  let campo = null;
  function campoNieve() { const c = A.lienzo(1920, 1080), g = c.getContext('2d'); A.cielo(g, 1920, 1080, 560); A.luna(g, 1770, 150, 62); A.pa(g, 'M0 640C300 520 560 600 900 560C1240 520 1500 610 1920 540L1920 1080L0 1080Z', '#7b9cb3'); [[60, 720, 330], [230, 700, 240], [420, 690, 300], [640, 690, 200], [1290, 690, 220], [1500, 700, 320], [1700, 700, 250], [1860, 720, 340]].forEach((a, i) => { const p = A.pinoNevado(a[2], i + 21); g.drawImage(p, a[0] - p.width / 2, a[1] - a[2]); }); A.cabana(g, 960, 690, 1.35); A.pa(g, 'M0 740C260 690 520 770 960 720C1400 670 1640 760 1920 710L1920 1080L0 1080Z', '#dce8ef'); A.pa(g, 'M0 880C400 830 700 890 960 860C1300 820 1600 890 1920 850L1920 1080L0 1080Z', '#f3f7f9'); const r = A.azar(4); for (let i = 0; i < 70; i++) A.el(g, r() * 1920, 900 + r() * 170, 20 + r() * 50, 4 + r() * 5, 'rgba(185,205,218,.35)'); return c; }
  JU.nieve = function () {
    if (!campo) campo = campoNieve(); const DUR = 75, G = 1150, X = [300, 1620], SU = 905; let t = 0, fin = 0, est = {}, viento = 0, vt = 0, astro = null, pa = 9; const bolas = [];
    const P = [0, 1].map(i => ({ pt: 0, ag: false, aire: 1, h: 0, muro: 5, nx: 0, golpe: 0, cd: 0, mx: 0, my: 0, tira: 0 }));
    const px = i => X[i] + P[i].nx, py = i => SU - 10 + P[i].h * 105;
    const vel = (i, m) => { const f = lim(Math.hypot(m.x, m.y), 0, 1), a = Math.atan2(m.y, m.x), s = 620 + 1080 * f; return [-Math.cos(a) * s, -Math.sin(a) * s]; }; // el celular manda el arrastre: hacia atrás y abajo
    return {
      entra() { S.musica('nieve', { reinicia: true }); T.verAmbos(i => ({ v: 'honda', lado: i })); },
      rapido(i, m) { const p = P[i]; if (typeof m.x === 'number') { p.mx = m.x; p.my = m.y; } p.ag = !!m.g; },
      msg(i, m) { const p = P[i]; if (m.a === 'tira' && t > 3 && !fin && p.cd <= 0 && p.h < .4 && Math.hypot(m.x, m.y) > .12) { const q = vel(i, m); bolas.push({ x: px(i) + (i ? -50 : 50), y: py(i) - 150, vx: q[0], vy: q[1], de: i, r: 21 }); p.cd = .5; p.tira = .3; S.lanza(); } if (m.a === 'tira') { p.mx = p.my = 0; } },
      pinta(g, dt) {
        t += dt; const viva = t > 3 && !fin; vt -= dt; if (vt <= 0) { vt = 14; viento = (Math.random() * 2 - 1) * 170; }
        P.forEach((p, i) => { p.cd -= dt; p.tira -= dt; p.golpe -= dt; const quiere = p.ag && p.aire > 0; p.aire = lim(p.aire + (quiere ? -dt / 2.6 : dt / 3.2), 0, 1); if (p.aire <= 0) p.ag = false; p.h += ((quiere ? 1 : 0) - p.h) * Math.min(1, dt * 13); p.nx = Math.sin(t * .55 + i * 2) * 46; });
        pa -= dt; if (viva && pa <= 0 && !astro) { const l = Math.random() < .5; astro = { x: l ? -60 : 1980, v: l ? 230 : -230, y: 250 + Math.random() * 120 }; pa = 13; S.magia(); }
        g.drawImage(campo, 0, 0); nieve.dibuja(g, T.t, T.t * viento * .8);
        if (astro) { astro.x += astro.v * dt; const y = astro.y + Math.sin(t * 2.4) * 40; astro.py = y; A.luz(g, astro.x, y, 130, '255,215,120', .7); A.ic(g, 'estrella', astro.x, y, 110, Math.sin(t * 3) * .2); if (astro.x < -100 || astro.x > 2020) astro = null; }
        [0, 1].forEach(i => { const p = P[i], x = px(i), y = py(i), dir = i ? -1 : 1; g.save(); g.beginPath(); g.rect(0, 0, 1920, SU + 30); g.clip(); T.mueco(g, i, x, y, 1.12, { mira: dir * .9, humor: p.golpe > 0 ? 'uy' : 'feliz', nieve: p.golpe > .1, brazoI: i === 1 && p.tira > 0 ? 1 : 0, brazoD: i === 0 && p.tira > 0 ? 1 : 0, rot: p.golpe > 0 ? -dir * Math.sin(p.golpe * 9) * .12 : 0 }); g.restore();
          // resortera: trayectoria de ayuda
          const f = Math.hypot(p.mx, p.my); if (f > .12 && p.h < .5) { const q = vel(i, { x: p.mx, y: p.my }); for (let k = 1; k < 9; k++) { const u = k * .055; g.globalAlpha = .9 - k * .09; A.ci(g, x + dir * 50 + q[0] * u, y - 150 + q[1] * u + G * u * u / 2, 9 - k * .5, T.J[i].color); } g.globalAlpha = 1; A.ci(g, x + dir * 50 + p.mx * 60, y - 150 + p.my * 60, 21, '#fff'); }
          // muro
          const mx = X[i] + dir * 128; for (let f2 = 0; f2 < p.muro; f2++) { const fila = Math.floor(f2 / 2), k = f2 % 2; A.rr(g, mx - 62 + k * 62 + (fila % 2 ? 8 : -4), SU - 32 - fila * 44, 58, 42, 12, '#c6d9e4'); A.rr(g, mx - 62 + k * 62 + (fila % 2 ? 8 : -4), SU - 34 - fila * 44, 54, 34, 11, '#f7fbfc'); } A.el(g, X[i], SU + 26, 230, 30, '#eef4f7'); });
        for (let i = bolas.length - 1; i >= 0; i--) { const b = bolas[i]; b.vx += viento * dt; b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; let fuera = false; const o = 1 - b.de, p = P[o], dir = o ? -1 : 1;
          const revienta = n => { fuera = true; S.plof(); T.chispa(b.x, b.y, n || 14, ['#fff', '#dfeaf1', '#c9dbe6'], { v: 300 }); };
          if (astro && Math.hypot(b.x - astro.x, b.y - astro.py) < 78) { P[b.de].pt += 3; T.flota('+3', astro.x, astro.py, 90, '#ffe39a'); S.estrella(1); T.chispa(astro.x, astro.py, 24, ['#f0b944', '#fff1bd'], { v: 420 }); astro = null; fuera = true; }
          else if (p.muro > 0 && Math.abs(b.x - (X[o] + dir * 128)) < 66 && b.y > SU - 36 - Math.floor((p.muro - 1) / 2) * 44) { p.muro--; revienta(20); T.fx(o, { vib: [40] }); }
          else if (!fin && Math.abs(b.x - px(o)) < 78 && b.y > py(o) - 235 && b.y < SU - 6 && p.h < .72) { const cab = b.y < py(o) - 100; P[b.de].pt += cab ? 2 : 1; p.golpe = 1; revienta(22); T.fx(o, { vib: [180] }); T.fx(b.de, { vib: [30, 30, 30] }); T.flota(cab ? ['¡En el gorro! +2', 'No gorro! +2'] : '+1', b.x, b.y - 90, cab ? 52 : 70, '#fff'); }
          else if (b.y > SU + 30 || b.x < -200 || b.x > 2120) revienta(8);
          if (fuera) bolas.splice(i, 1); else { A.el(g, b.x, SU + 28, 20, 5, 'rgba(90,120,150,.25)'); A.ci(g, b.x, b.y, b.r, '#fff'); A.el(g, b.x + 5, b.y + 6, b.r * .7, b.r * .6, 'rgba(180,203,218,.7)'); A.ci(g, b.x - 4, b.y - 4, b.r * .55, '#fff'); } }
        // marcador
        [0, 1].forEach(i => { const x = i ? 1440 : 480; A.papel(g, x - 170, 34, 340, 130, { liso: true }); A.texto(g, String(P[i].pt), x + (i ? -100 : 100), 104, 92, T.J[i].color, { peso: 800 }); A.texto(g, T.nom(i), x + (i ? 50 : -50), 92, 36, C.tinta, { max: 190 }); A.rr(g, x + (i ? -30 : -130), 128, 160, 14, 7, 'rgba(0,0,0,.14)'); A.rr(g, x + (i ? -30 : -130), 128, 160 * P[i].aire, 14, 7, C.azul); });
        T.vela(g, 960, 250, DUR + 3 - Math.max(3, t), DUR); const w = viento / 170; g.save(); g.translate(960, 350); g.fillStyle = 'rgba(255,255,255,.85)'; if (Math.abs(w) > .12) { g.scale(w > 0 ? 1 : -1, 1); const l = 40 + 90 * Math.abs(w); g.beginPath(); g.moveTo(-l / 2, -6); g.lineTo(l / 2 - 20, -6); g.lineTo(l / 2 - 20, -18); g.lineTo(l / 2 + 8, 0); g.lineTo(l / 2 - 20, 18); g.lineTo(l / 2 - 20, 6); g.lineTo(-l / 2, 6); g.fill(); } g.restore();
        salida(g, t, 3, est); if (!fin && t > DUR + 3) { fin = t; S.bien(); T.fx(0, { fin: 1 }); T.fx(1, { fin: 1 }); } if (fin) { const a = P[0].pt, b = P[1].pt; T.bi(g, a === b ? ['¡Empate! Toca abrazo', 'Empate! Vale um abraço'] : ['¡Gana {n}!', '{n} ganhou!'], 960, 500, 130, '#fff', { peso: 800, d: { n: T.nom(a > b ? 0 : 1) }, sombra: 'rgba(120,30,20,.85)' }); if (t - fin > 3) { fin = 1e9; T.est.nieve = [a, b]; const s = a + b; T.fin('nieve', s >= 14 ? 3 : s >= 6 ? 2 : 1, [{ p: a === b ? ['Empate a {a}: abrazo obligatorio', 'Empate em {a}: abraço obrigatório'] : ['{n} gana {a} a {b} y elige quién hace el chocolate', '{n} ganhou de {a} a {b} e escolhe quem faz o chocolate'], d: { n: T.nom(a > b ? 0 : 1), a: Math.max(a, b), b: Math.min(a, b) } }]); } }
      }
    };
  };

  // ================= GALLETAS A GRITOS =================
  let cocinaC = null;
  function cocina() { const c = A.lienzo(1920, 1080), g = c.getContext('2d'), r = A.azar(9); A.rr(g, 0, 0, 1920, 1080, 0, '#e9d4ac'); for (let y = 0; y < 760; y += 96) for (let x = (y / 96 % 2) * 60 - 60; x < 1920; x += 120) A.rr(g, x + 3, y + 3, 114, 90, 7, ['#f3e2c0', '#efdab4', '#f6e8cb'][0 | r() * 3]);
    A.rr(g, 90, 190, 620, 24, 6, '#8a5a38'); A.rr(g, 90, 208, 620, 10, 4, '#6b4129'); [['harina', 160], ['miel', 280], ['nuez', 400], ['canela', 520], ['leche', 640]].forEach(a => A.ic(g, a[0], a[1], 132, 120)); A.rr(g, 90, 430, 620, 24, 6, '#8a5a38'); A.rr(g, 90, 448, 620, 10, 4, '#6b4129'); [['tableta', 150], ['vela', 270], ['azucar', 390], ['vainilla', 510], ['cafe', 640]].forEach(a => A.ic(g, a[0], a[1], 372, 116));
    // horno
    A.rr(g, 1210, 60, 620, 640, 30, '#3d6f5c'); A.rr(g, 1210, 60, 620, 118, 30, '#4a8069'); [1300, 1400, 1640, 1740].forEach(x => { A.ci(g, x, 118, 28, C.crema); A.rr(g, x - 4, 94, 8, 26, 3, C.rojo); }); A.rr(g, 1262, 210, 516, 440, 24, '#2a4f41'); A.rr(g, 1290, 268, 460, 352, 18, '#2a1713'); A.rr(g, 1330, 226, 380, 22, 11, C.mostaza);
    A.rr(g, 780, 60, 360, 400, 14, '#bb9b70'); A.rr(g, 796, 76, 328, 368, 8, '#26476a'); A.luna(g, 1030, 160, 34); A.pa(g, 'M796 360C880 320 1000 380 1124 340L1124 444L796 444Z', '#e6eff4'); const p = A.pinoNevado(190, 5); g.drawImage(p, 830, 190); A.rr(g, 952, 76, 16, 368, 0, '#d9c094'); A.rr(g, 796, 230, 328, 14, 0, '#d9c094');
    const q = g.createLinearGradient(0, 760, 0, 1080); q.addColorStop(0, '#a26b43'); q.addColorStop(1, '#7c4d2f'); g.fillStyle = q; g.fillRect(0, 760, 1920, 320); g.fillStyle = '#c28a5b'; g.fillRect(0, 752, 1920, 20); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(60,32,18,.18)'; g.fillRect(0, 800 + i * 34, 1920, 3); } for (let i = 0; i < 46; i++) A.el(g, 560 + r() * 800, 860 + r() * 160, 6 + r() * 30, 3 + r() * 7, 'rgba(255,248,232,.5)'); return c; }
  JU.galletas = function () {
    if (!cocinaC) cocinaC = cocina(); const ING = ['harina', 'huevo', 'mantequilla', 'azucar', 'leche', 'canela', 'tableta', 'miel', 'limon', 'jengibre', 'nuez', 'vainilla'], DUR = 90; let t = 0, fin = 0, est = {}, n = 0, humo = 0, pan = [[], []], ped = [null, null], mez = null, prxMez = 7, hechos = [0, 0], camb = -9, vuelan = [], galle = [], sac = 0, ver = 0, ult = [null, null];
    const dur = () => lim(12 - t * .055, 7, 12);
    const manda = i => T.ver(i, mez ? { v: 'mezcla', k: ver } : { v: 'cocina', i: pan[i], p: ped[i] && { i: ped[i].i, d: ped[i].d, t: ped[i].d - (t - ped[i].t) }, k: ver });
    function reparte() { const b = NV.baraja(ING); pan = [b.slice(0, 6), b.slice(6)]; ver++; }
    function pide(i) { const aj = Math.random() < .8, l = (aj ? pan[1 - i] : pan[i]).filter(x => x !== ult[i] && !(ped[1 - i] && ped[1 - i].i === x)); const x = l[0 | Math.random() * l.length]; ult[i] = x; ped[i] = { i: x, t: t, d: dur() }; }
    function bien(i, quien) { const x = ped[i].i; ped[i] = null; n++; hechos[quien]++; sac = .5; vuelan.push({ i: x, de: quien, u: 0 }); S.pop(n % 9); T.fx(quien, { vib: [30], ok: 1 }); T.fx(i, { ok: 1 }); if (n % 3 === 0) { galle.push({ t: t }); setTimeout(() => S.bien(), 420); }
      if (n >= prxMez && t < DUR - 6) { prxMez += 8; mez = { p: [0, 0], t: t }; ped = [null, null]; ver++; S.magia(); manda(0); manda(1); } else { pide(i); manda(i); } }
    return {
      entra() { S.musica('cocina', { reinicia: true }); reparte(); T.verAmbos({ v: 'espera', m: ['Prepárense: hablen fuerte', 'Preparem-se: falem alto'] }); },
      rapido(i, m) { if (mez && typeof m.r === 'number') mez.p[i] = Math.max(mez.p[i], Math.min(1, m.r)); },
      msg(i, m) { if (fin) return; if (m.a === 'ing' && m.k === ver && !mez) { const o = ped[i] && ped[i].i === m.i ? i : ped[1 - i] && ped[1 - i].i === m.i ? 1 - i : -1; if (o >= 0) bien(o, i); else { humo = Math.min(1, humo + .25); S.mal(); T.fx(i, { no: 1, vib: [160] }); T.flota(['¡Eso no!', 'Isso não!'], i ? 1500 : 420, 700, 60, '#fff'); } } if (m.a === 'mz' && mez) mez.p[i] = 1; },
      pinta(g, dt) {
        t += dt; if (t > 3 && !ped[0] && !ped[1] && !mez && !fin) { pide(0); pide(1); manda(0); manda(1); }
        if (t > 3 && !fin && !mez) [0, 1].forEach(i => { if (ped[i] && t - ped[i].t > ped[i].d) { humo = Math.min(1, humo + .3); S.mal(); T.fx(i, { no: 1, vib: [90, 60, 90] }); pide(i); manda(i); } });
        if (mez && ((mez.p[0] >= 1 && mez.p[1] >= 1) || t - mez.t > 14)) { mez = null; reparte(); ped = [null, null]; S.une(); camb = t; pide(0); pide(1); manda(0); manda(1); }
        humo = Math.max(0, humo - dt * .07); sac -= dt; S.ritmo(1 + lim(t / DUR, 0, 1) * .16);
        g.drawImage(cocinaC, 0, 0); // horno encendido
        g.save(); g.beginPath(); A.rr(g, 1290, 268, 460, 352, 18); g.clip(); A.luz(g, 1520, 600, 340, '255,140,50', .8 + Math.sin(T.t * 7) * .06); g.restore(); A.rr(g, 1306, 540, 428, 8, 3, '#7a6a60'); A.rr(g, 1306, 420, 428, 8, 3, '#7a6a60');
        galle.slice(-12).forEach((q, k) => { const u = lim((t - q.t - .4) * 2, 0, 1); if (u > 0) A.ic(g, 'galleta', 1346 + (k % 6) * 70, (k < 6 ? 502 : 382), 78 * u, Math.sin(k) * .1); });
        if (humo > .05) for (let k = 0; k < 6; k++) { const u = (T.t * .3 + k / 6) % 1; A.ci(g, 1520 + Math.sin(k * 9 + T.t) * 90, 260 - u * 240, 30 + u * 60, `rgba(90,80,78,${humo * .4 * (1 - u)})`); }
        // tazón
        const cx = 960, cy = 800, tb = sac > 0 ? Math.sin(sac * 40) * 5 : 0; A.el(g, cx, 958, 290, 28, 'rgba(50,24,12,.35)'); g.save(); g.translate(cx + tb, cy); A.el(g, 0, 0, 270, 58, C.crema2); A.el(g, 0, 4, 246, 46, '#dcae6c'); const gi = mez ? T.t * 7 : T.t * .4; g.strokeStyle = '#efcb90'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 40; k++) { const a = gi + k * .3, r = k / 40; g.lineTo(Math.cos(a) * 200 * r, 4 + Math.sin(a) * 34 * r); } g.stroke(); const pal = gi * 1; g.save(); g.translate(Math.cos(pal) * 100, Math.sin(pal) * 18); g.rotate(Math.cos(pal) * .25 + .15); A.rr(g, -11, -300, 22, 300, 11, '#a26b43'); g.restore(); A.pa(g, 'M-270 0C-262 70 -200 150 -110 158L110 158C200 150 262 70 270 0C200 70 -200 70 -270 0Z', C.azul); A.pa(g, 'M270 0C262 70 200 150 110 158L0 158C120 130 190 80 200 40C230 28 262 14 270 0Z', '#4a7489'); A.li(g, 'M-226 74C-120 112 120 112 226 74', C.crema, 10); g.restore();
        T.mueco(g, 0, 420, 1040, 1.55, { mira: .7, humor: humo > .5 ? 'uy' : 'feliz', brazoD: mez ? .55 + Math.sin(T.t * 14) * .15 : .1 }); T.mueco(g, 1, 1500, 1040, 1.55, { mira: -.7, humor: humo > .5 ? 'uy' : 'feliz', brazoI: mez ? .55 + Math.sin(T.t * 14) * .15 : .1 }); T.placa(g, 0, 420, 1046, 30); T.placa(g, 1, 1500, 1046, 30);
        for (let i = vuelan.length - 1; i >= 0; i--) { const q = vuelan[i]; q.u += dt * 1.9; const x0 = q.de ? 1440 : 480, x = x0 + (cx - x0) * q.u, y = 820 + (cy - 820) * q.u - Math.sin(q.u * 3.14) * 380; if (q.u >= 1) { vuelan.splice(i, 1); T.chispa(cx, cy - 10, 12, ['#fff', '#f0dcb8', '#dcae6c'], { v: 300 }); S.plof(); } else A.ic(g, q.i, x, y, 150, q.u * 7); }
        // globos: a quién le falta pedir
        if (!mez && !fin && t > 3) [0, 1].forEach(i => { if (!ped[i]) return; const x = i ? 1620 : 300, y = 640, u = lim(1 - (t - ped[i].t) / ped[i].d, 0, 1); A.papel(g, x - 150, y - 62, 300, 118, { liso: true }); T.bi(g, ['¡Necesito algo!', 'Preciso de algo!'], x, y - 14, 30, C.tinta); A.rr(g, x - 120, y + 26, 240, 16, 8, 'rgba(0,0,0,.14)'); A.rr(g, x - 120, y + 26, 240 * u, 16, 8, u < .3 ? C.rojo : C.pino); });
        if (mez) { A.papel(g, 470, 210, 980, 230, { rot: Math.sin(T.t * 9) * .008 }); T.bi(g, ['¡Remuevan los dos!', 'Mexam os dois!'], 960, 326, 92, C.rojo, { peso: 800 }); [0, 1].forEach(i => { const x = i ? 1310 : 610; A.rr(g, x - 150, 516, 300, 44, 22, 'rgba(60,30,20,.75)'); A.rr(g, x - 150, 516, 300 * Math.max(.15, mez.p[i]), 44, 22, T.J[i].color); }); }
        if (t - camb < 2 && !mez) { A.papel(g, 510, 270, 900, 150); T.bi(g, ['¡Cambiaron los ingredientes!', 'Os ingredientes mudaram!'], 960, 347, 52, C.rojo); }
        A.papel(g, 800, 486, 320, 100, { liso: true }); A.ic(g, 'galleta', 868, 536, 78); A.texto(g, String(Math.floor(n / 3)), 965, 541, 64, C.rojo); for (let k = 0; k < 3; k++) A.ci(g, 1032 + k * 26, 538, 9, k < n % 3 ? C.mostaza : 'rgba(0,0,0,.15)'); T.vela(g, 74, 660, DUR + 3 - Math.max(3, t), DUR);
        salida(g, t, 3, est); if (!fin && t > DUR + 3) { fin = t; S.bien(); mez = null; T.verAmbos({ v: 'espera', m: ['¡Al horno!', 'Para o forno!'] }); } if (fin) { const k = Math.floor(n / 3); T.bi(g, ['¡Huele increíble!', 'Que cheirinho bom!'], 960, 330, 120, '#fff', { peso: 800, sombra: 'rgba(120,30,20,.85)' }); if (t - fin > 2.6) { fin = 1e9; T.est.gritos = hechos; T.fin('galletas', k >= 8 ? 3 : k >= 4 ? 2 : 1, [{ p: ['Hornearon {a} galletas', 'Vocês assaram {a} biscoitos'], d: { a: k } }]); } }
      }
    };
  };

  // ================= CAMPANAS =================
  let noche = null;
  function nocheC() { const c = A.lienzo(1920, 1080), g = c.getContext('2d'); A.cielo(g, 1920, 1080, 700); A.luna(g, 1680, 170, 74); A.pa(g, 'M0 800C300 700 640 780 960 730C1300 690 1600 780 1920 720L1920 1080L0 1080Z', '#7b9cb3'); [[90, 860, 420], [300, 830, 300], [1640, 830, 320], [1850, 860, 440]].forEach((a, i) => { const p = A.pinoNevado(a[2], i + 41); g.drawImage(p, a[0] - p.width / 2, a[1] - a[2]); }); A.cabana(g, 420, 850, 1); A.cabana(g, 1500, 850, 1); A.pa(g, 'M0 850C400 800 800 880 1200 840C1500 810 1700 850 1920 830L1920 1080L0 1080Z', '#eef4f7'); return c; }
  JU.campanas = function () {
    if (!noche) noche = nocheC(); const M = NV.INFO.campanas, LX = [560, 740, 1180, 1360], LY = 860, VEL = 420; let t0 = null, t = 0, fin = 0, est = {}, racha = 0, mejor = 0, dadas = 0; const aj = [0, 0], ok = [0, 0], tq = [0, 0, 0, 0], nota = [];
    // reparto: frases alternas; las dos últimas de cada villancico, los dos juntos
    let ant = [0, 0], car = [0, 1]; const jun = { 6: 1, 7: 1, 14: 1, 15: 1 }; M.notas.forEach(n => { const [tt, m, f] = n, quien = jun[f] ? [0, 1] : [f % 2]; quien.forEach(p => { if (ant[p] && m > ant[p]) car[p] = 1; else if (ant[p] && m < ant[p]) car[p] = 0; ant[p] = m; nota.push({ t: tt, m: m, p: p, c: p * 2 + car[p], e: 0 }); }); });
    return {
      entra() { T.verAmbos({ v: 'campanas' }); S.espera('campanas').then(() => {}); this.lista = false; Promise.race([S.espera('campanas'), new Promise(r => setTimeout(r, 6000))]).then(() => { t0 = S.enHora('campanas', 1.6); }); },
      msg(i, m) { if (m.a !== 'c' || t0 === null) return; const c = i * 2 + (m.c ? 1 : 0); tq[c] = T.t; const h = t - T.lat(i) / 1000; let b = null, bd = .24; nota.forEach(n => { if (n.c === c && !n.e) { const q = Math.abs(h - n.t - aj[i]); if (q < bd) { bd = q; b = n; } } });
        if (b) { b.e = 1; const q = h - b.t; aj[i] = lim(aj[i] + (q - aj[i]) * .16, -.12, .22); ok[i]++; racha++; mejor = Math.max(mejor, racha); S.campana(b.m, .5); const per = bd < .09; T.chispa(LX[c], LY, per ? 14 : 7, ['#f0b944', '#fff1bd', T.J[i].color], { v: per ? 340 : 200, r: 7 }); if (per) T.flota('★', LX[c], LY - 90, 60, '#ffe39a'); T.fx(i, { vib: [18] }); } else S.campana(m.c ? 67 : 60, .07); },
      pinta(g, dt) {
        if (t0 !== null) t = S.ahora() - t0 - S.retardo() * .6; const viva = t0 !== null;
        g.drawImage(noche, 0, 0); nieve.dibuja(g, T.t * .6); A.luz(g, 960, 900, 700, '255,190,100', .16);
        [0, 1].forEach(p => { const x = (LX[p * 2] + LX[p * 2 + 1]) / 2; const q = g.createLinearGradient(0, 60, 0, 900); q.addColorStop(0, 'rgba(12,22,44,0)'); q.addColorStop(.3, 'rgba(12,22,44,.6)'); q.addColorStop(1, 'rgba(12,22,44,.75)'); A.rr(g, x - 185, 40, 370, 930, 30); g.fillStyle = q; g.fill(); [0, 1].forEach(k => { g.strokeStyle = 'rgba(247,234,210,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(LX[p * 2 + k], 90); g.lineTo(LX[p * 2 + k], LY - 60); g.stroke(); }); });
        [0, 1, 2, 3].forEach(c => { const p = c >> 1, u = T.t - tq[c], gi = u < 1 ? Math.sin(u * 16) * .5 * (1 - u) : 0; A.ci(g, LX[c], LY, 76, 'rgba(247,234,210,.16)'); g.strokeStyle = T.J[p].color; g.lineWidth = 9; g.beginPath(); g.arc(LX[c], LY, 76, 0, 7); g.stroke(); if (u < .25) A.luz(g, LX[c], LY, 170, '255,220,140', .8 * (1 - u * 4)); g.save(); g.translate(LX[c], LY - 40); g.rotate(gi); A.ic(g, 'campana', 0, 40, c % 2 ? 100 : 122); g.restore(); });
        if (viva) nota.forEach(n => { const y = LY - (n.t - t) * VEL; if (!n.e && t - n.t - aj[n.p] > .26) { n.e = 2; racha = 0; } if (n.e === 1 || y < 20 || y > 1000) return; g.globalAlpha = n.e === 2 ? .25 : Math.min(1, (y - 20) / 120); const col = T.J[n.p].color; A.ci(g, LX[n.c], y, 40, '#fff'); A.ci(g, LX[n.c], y, 35, col); A.el(g, LX[n.c] - 12, y - 13, 9, 13, 'rgba(255,255,255,.55)', .6); A.rr(g, LX[n.c] - 9, y - 50, 18, 13, 4, C.mostaza); g.globalAlpha = 1; });
        const hum = i => (racha > 5 ? 'risa' : 'feliz'), bai = Math.sin(t / (M.spb * 2) * 6.283) * .07; [0, 1].forEach(i => { const b = Math.max(0, 1 - (T.t - Math.max(tq[i * 2], tq[i * 2 + 1])) * 3); T.mueco(g, i, i ? 1660 : 260, 1000, 1.5, { humor: hum(i), rot: bai, mira: i ? -.6 : .6, brazoI: .25 + b * .7, brazoD: .25 + b * .7 }); T.placa(g, i, i ? 1660 : 260, 1036, 30); });
        const jd = nota.filter(n => n.e).length, h = ok[0] + ok[1]; A.papel(g, 850, 300, 220, 200, { liso: true }); A.ic(g, 'nota', 960, 358, 74); A.texto(g, String(h), 960, 440, 70, C.rojo); if (racha > 4) T.bi(g, ['Racha de {a}', 'Sequência de {a}'], 960, 560, 40, '#ffe39a', { d: { a: racha }, sombra: 'rgba(0,0,0,.5)', max: 260 });
        const pr = nota.find(n => !n.e); if (viva && t > 0 && pr) { const f = nota.filter(n => Math.abs(n.t - pr.t) < .01).length > 1; T.bi(g, f ? ['¡Juntos!', 'Juntos!'] : ['Toca {n}', 'Vez de {n}'], 960, 230, f ? 64 : 46, '#fff', { d: { n: T.nom(pr.p) }, sombra: 'rgba(0,0,0,.5)', max: 330 }); }
        if (viva && t < M.spb * 4 + .5) { const q = 5 - Math.floor(t / M.spb) - 1; if (t > 0 && q > 0) A.texto(g, String(q), 960, 700, 200, '#fff', { peso: 800, sombra: 'rgba(120,30,20,.85)' }); }
        const ulti = nota[nota.length - 1].t; if (viva && !fin && t > ulti + 3) { fin = T.t; S.bien(); } if (fin && T.t - fin > .6 && fin < 1e8) { fin = 1e9; T.est.notas = ok; const p = h / nota.length; T.fin('campanas', p >= .72 ? 3 : p >= .4 ? 2 : 1, [{ p: ['Tocaron {a} de {b} notas. Mejor racha: {c}', 'Vocês tocaram {a} de {b} notas. Melhor sequência: {c}'], d: { a: h, b: nota.length, c: mejor } }]); }
      }
    };
  };
})();
