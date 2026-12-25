// Juegos de elegir (telepatía y ¿cuánto me conoces?), la ventana empañada y el final.
(function () {
  'use strict';
  const NV = window.NV, A = NV.arte, S = NV.son, C = A.C, T = NV.T, JU = NV.juego, L = NV.L, TX = NV.TX;
  const baraja = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  // reparte sin repetir entre partidas
  function saca(clave, total, n) { const u = T.usadas[clave] || []; let l = baraja([...Array(total).keys()].filter(i => u.indexOf(i) < 0)); if (l.length < n) { T.usadas[clave] = []; l = l.concat(baraja([...Array(total).keys()].filter(i => l.indexOf(i) < 0))); } l = l.slice(0, n); T.usadas[clave] = (T.usadas[clave] || []).concat(l); T.guarda(); return l; }
  NV.baraja = baraja; NV.saca = saca;

  function globo(g, x, y, s, dentro, i) { g.save(); g.translate(x, y); g.scale(s, s); [[i ? -30 : 30, 128, 12], [i ? -16 : 16, 104, 18]].forEach(q => A.ci(g, q[0], q[1], q[2], C.crema)); A.el(g, 0, 0, 104, 88, C.crema); A.ci(g, -70, 22, 48, C.crema); A.ci(g, 70, 22, 48, C.crema); A.ci(g, -44, -44, 50, C.crema); A.ci(g, 44, -44, 50, C.crema); dentro(g); g.restore(); }

  JU.telepatia = function () {
    const ids = saca('tele', NV.TELE.length, 6); let r = -1, fase = 'q', t = 0, op = [null, null], ac = 0, orden = [];
    function sig() { r++; if (r >= 6) { T.est.tele = ac; T.fin('telepatia', ac >= 4 ? 3 : ac >= 2 ? 2 : 1, [{ p: ['Coincidieron {a} de 6 veces', 'Vocês combinaram {a} de 6 vezes'], d: { a: ac } }]); fase = 'fin'; return; } fase = 'q'; t = 0; op = [null, null]; orden = NV.TELE[ids[r]].o; const q = NV.TELE[ids[r]]; T.verAmbos({ v: 'op', q: q.q, o: orden.map(o => ({ i: o, t: (q.et && q.et[o]) || NV.NOM[o] })), r: r + 1, de: 6, k: 't' + r }); S.papel(); }
    return {
      entra() { S.musica('quiz'); sig(); },
      msg(i, d) { if (d.a !== 'op' || fase !== 'q' || op[i] !== null || d.k !== 't' + r) return; op[i] = d.i; S.toque(); if (op[1 - i] !== null) { fase = 'pausa'; t = 0; } },
      pinta(g, dt) {
        t += dt; const q = NV.TELE[ids[Math.min(r, 5)]], ig = op[0] !== null && op[0] === op[1], rev = fase === 'r';
        if (fase === 'q' && t > 25) { fase = 'pausa'; t = 0; }
        if (fase === 'pausa' && t > .9) { fase = 'r'; t = 0; if (ig) { ac++; S.bien(); T.chispa(960, 640, 26, [], { ic: 'corazon', r: 12, v: 420, g: 250, d: 1.6 }); } else S.mal(); T.fx(0, { vib: ig ? [40, 50, 120] : [160] }); T.fx(1, { vib: ig ? [40, 50, 120] : [160] }); }
        if (rev && t > 3.4) sig();
        const hum = rev ? (ig ? 'risa' : 'uy') : 'feliz', hu = i => ({ humor: rev ? hum : op[i] !== null ? 'duerme' : 'feliz', ladea: rev ? 0 : (i ? 1 : -1) * .04, brazoI: rev && ig ? 1 : 0, brazoD: rev && ig ? 1 : 0 });
        T.enSala(g, { m: [hu(0), hu(1)] });
        A.papel(g, 330, 40, 1260, 170); T.bi(g, q.q, 960, 124, 52, C.tinta, { max: 1140 }); A.texto(g, (Math.min(r, 5) + 1) + '/6', 1530, 74, 28, C.rojo);
        orden.forEach((o, k) => { const x = 410 + k * 220, y = 310, sel = rev && (op[0] === k || op[1] === k); g.globalAlpha = rev && !sel ? .35 : 1; A.papel(g, x - 88, y - 88, 176, 176, { liso: true, c: sel ? C.mostaza : C.crema }); A.ic(g, o, x, y, 126, sel ? Math.sin(T.t * 6) * .08 : 0); g.globalAlpha = 1; });
        [0, 1].forEach(i => { const x = i ? 1430 : 490, y = 560; if (op[i] === null && !rev) { globo(g, x, y, .9, g => { for (let k = 0; k < 3; k++) A.ci(g, -36 + k * 36, Math.sin(T.t * 5 + k) * 8, 10, '#b9a88a'); }, i); } else globo(g, x, y, rev ? 1.12 : 1, g => { if (rev) op[i] !== null ? A.ic(g, orden[op[i]], 0, 0, 150) : A.texto(g, '?', 0, 0, 100, C.rojo); else A.ic(g, 'regalo', 0, 0, 120, Math.sin(T.t * 14) * .08); }, i); });
        if (rev) T.bi(g, ig ? ['¡La misma idea!', 'A mesma ideia!'] : ['Casi, casi…', 'Quase, quase…'], 960, 486, 62, '#fff', { sombra: 'rgba(20,10,20,.6)' });
        for (let k = 0; k < 6; k++) { g.globalAlpha = k < ac ? 1 : .28; A.ic(g, 'corazon', 835 + k * 50, 1040, 40); } g.globalAlpha = 1;
      }
    };
  };

  JU.conoces = function () {
    const ids = saca('preg', NV.PREG.length, 8); let r = -1, fase = 'q', t = 0, op = [null, null]; const pt = [0, 0]; let quien = 0;
    function sig() { r++; if (r >= 8) { fase = 'fin'; T.est.conoce = pt; const s = pt[0] + pt[1]; T.fin('conoces', s >= 6 ? 3 : s >= 3 ? 2 : 1, [{ p: ['{a} acertó {x} de 4 · {b} acertó {y} de 4', '{a} acertou {x} de 4 · {b} acertou {y} de 4'], d: { a: T.nom(0), b: T.nom(1), x: pt[0], y: pt[1] } }]); return; } quien = r % 2; fase = 'q'; t = 0; op = [null, null]; const q = NV.PREG[ids[r]]; T.verAmbos(i => ({ v: 'op', texto: true, q: q.q, d: { n: T.nom(quien) }, rol: i === quien ? 'verdad' : 'adivina', o: q.o.map(o => ({ t: o })), r: r + 1, de: 8, k: 'c' + r })); S.papel(); }
    return {
      entra() { S.musica('quiz'); sig(); },
      msg(i, d) { if (d.a !== 'op' || fase !== 'q' || op[i] !== null || d.k !== 'c' + r) return; op[i] = d.i; S.toque(); if (op[1 - i] !== null) { fase = 'pausa'; t = 0; } },
      pinta(g, dt) {
        t += dt; const q = NV.PREG[ids[Math.min(r, 7)]], rev = fase === 'r', ok = op[0] !== null && op[0] === op[1], adi = 1 - quien;
        if (fase === 'q' && t > 45) { fase = 'pausa'; t = 0; }
        if (fase === 'pausa' && t > .9) { fase = 'r'; t = 0; if (ok) { pt[adi]++; S.bien(); T.chispa(T.cojines[adi][0], 700, 18, [], { ic: 'corazon', r: 11, v: 340, g: 200, d: 1.5 }); } else S.mal(); T.fx(adi, { vib: ok ? [40, 50, 120] : [160] }); }
        if (rev && t > 4.6) sig();
        const m = i => (rev ? { humor: ok ? 'risa' : i === adi ? 'uy' : 'risa', brazoI: ok ? 1 : 0, brazoD: ok ? 1 : 0 } : { humor: op[i] !== null ? 'duerme' : 'feliz', brazoD: i === adi && op[i] === null ? .25 : 0 });
        T.enSala(g, { m: [m(0), m(1)] });
        A.papel(g, 330, 36, 1260, 180); T.bi(g, q.q, 960, 126, 48, C.tinta, { max: 1140, d: { n: T.nom(quien) } }); A.texto(g, (Math.min(r, 7) + 1) + '/8', 1530, 72, 28, C.rojo);
        q.o.forEach((o, k) => { const x = k % 2 ? 980 : 340, y = 244 + Math.floor(k / 2) * 142, v = rev && op[quien] === k; g.globalAlpha = rev && !v && op[adi] !== k ? .4 : 1; A.papel(g, x, y, 600, 124, { liso: true, c: v ? C.mostaza : C.crema }); T.bi(g, o, x + 300, y + 62, 36, C.tinta, { max: 440 }); g.globalAlpha = 1;
          if (rev) [quien, adi].forEach((p, z) => { if (op[p] === k) { const px = x + (z ? 548 : 52); A.ci(g, px, y + 62, 46, T.J[p].color); g.save(); g.beginPath(); g.arc(px, y + 62, 40, 0, 7); g.clip(); A.ci(g, px, y + 62, 40, '#dfeee6'); A.animal(g, px, y + 122, .44, { k: T.J[p].k, bufanda: T.J[p].color, t: T.t, sinSombra: true, humor: ok ? 'risa' : 'feliz' }); g.restore(); } }); });
        if (!rev) [0, 1].forEach(i => { const x = T.cojines[i][0], p = i === quien ? ['Dice la verdad', 'Diz a verdade'] : ['Adivina', 'Adivinha']; A.papel(g, x - 150, 590, 300, 84, { liso: true, c: op[i] !== null ? '#cfe3cf' : C.crema }); T.bi(g, op[i] !== null ? TX.listo : p, x, 632, 32, C.tinta); });
        else T.bi(g, ok ? ['¡Qué bien le conoces!', 'Como você conhece bem!'] : ['¡Dato nuevo!', 'Informação nova!'], 960, 590, 54, '#fff', { sombra: 'rgba(20,10,20,.6)' });
        [0, 1].forEach(i => { for (let k = 0; k < 4; k++) { g.globalAlpha = k < pt[i] ? 1 : .28; A.ic(g, 'corazon', T.cojines[i][0] + (i ? 170 : -300) + k * 42, 1038, 34); } }); g.globalAlpha = 1;
      }
    };
  };

  // ---------- ventana empañada ----------
  function lev(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } } return d[b.length]; }
  const VX = 420, VY = 70, VW = 1080, VH = 900;
  let vista = null;
  function fuera() { if (vista) return vista; const c = A.lienzo(VW, VH), g = c.getContext('2d'); A.cielo(g, VW, VH, 420); A.luna(g, 820, 170, 64); A.pa(g, 'M0 560C200 460 420 540 640 480C820 430 980 500 1080 470L1080 900L0 900Z', '#7f9fb4'); [[120, 660, 300], [260, 640, 220], [940, 640, 320], [800, 620, 210], [1040, 660, 240]].forEach((a, i) => { const p = A.pinoNevado(a[2], i + 11); g.drawImage(p, a[0] - p.width / 2, a[1] - a[2]); }); A.cabana(g, 540, 640, 1.9); A.pa(g, 'M0 640C300 570 600 690 1080 610L1080 900L0 900Z', '#e2edf3'); A.pa(g, 'M0 760C360 690 700 800 1080 730L1080 900L0 900Z', '#f4f8fa'); return vista = c; }
  function escarcha(c) { const g = c.getContext('2d'), r = A.azar(8); g.globalCompositeOperation = 'source-over'; const q = g.createRadialGradient(VW / 2, VH / 2, 100, VW / 2, VH / 2, 760); q.addColorStop(0, 'rgba(176,203,219,.93)'); q.addColorStop(1, 'rgba(236,245,250,.99)'); g.clearRect(0, 0, VW, VH); g.fillStyle = q; g.fillRect(0, 0, VW, VH); for (let i = 0; i < 1500; i++) A.ci(g, r() * VW, r() * VH, r() * 5, `rgba(255,255,255,${r() * .22})`);
    // cristales en las esquinas
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineCap = 'round'; const rama = (x, y, a, l, n) => { if (n < 1 || l < 7) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = n * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); for (let k = 1; k <= 3; k++) { const u = k / 3.4; rama(x + (x2 - x) * u, y + (y2 - y) * u, a + .95, l * .42, n - 1); rama(x + (x2 - x) * u, y + (y2 - y) * u, a - .95, l * .42, n - 1); } }; for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 * 1.57; rama(0, 0, u, 150 + r() * 130, 4); rama(VW, 0, 1.57 + u, 150 + r() * 130, 4); rama(0, VH, -u, 150 + r() * 130, 4); rama(VW, VH, 3.14 + u, 150 + r() * 130, 4); } return c; }
  JU.ventana = function () {
    const ids = saca('pal', NV.PALABRAS.length, 8), TT = 70; let r = -1, fase = 'elige', t = 0, pal = null, dib = 0, gen = 0, ac = 0, notas = [], pista = 0, ultT = null; const porD = [0, 0];
    const hielo = escarcha(A.lienzo(VW, VH)), h = hielo.getContext('2d'), copia = escarcha(A.lienzo(VW, VH));
    const limpia = () => { h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, VW, VH); h.drawImage(copia, 0, 0); };
    const nm = (p, i) => p[i][0];
    const hueco = (p, i, n) => { const s = nm(p, i); return s.split('').map((c, k) => (c === ' ' ? '  ' : k < n ? c.toUpperCase() : '_')).join(' '); };
    function sig() { r++; if (r >= 4) { fase = 'fin'; T.est.dibujo = porD; T.fin('ventana', ac >= 4 ? 3 : ac >= 2 ? 2 : 1, [{ p: ['Adivinaron {a} de 4 dibujos', 'Vocês adivinharam {a} de 4 desenhos'], d: { a: ac } }]); return; } dib = r % 2; fase = 'elige'; t = 0; notas = []; pista = 0; gen++; limpia(); const a = NV.PALABRAS[ids[r * 2]], b = NV.PALABRAS[ids[r * 2 + 1]]; T.ver(dib, { v: 'palabra', o: [[nm(a, 0), nm(a, 1)], [nm(b, 0), nm(b, 1)]], k: r }); T.ver(1 - dib, { v: 'espera', m: ['{n} está eligiendo qué dibujar', '{n} está escolhendo o que desenhar'], d: { n: T.nom(dib) } }); S.papel(); }
    function pide() { const j = T.J[1 - dib]; T.ver(1 - dib, { v: 'escribe', h: hueco(pal, j.idioma, pista), k: r }); }
    function empieza(k) { pal = NV.PALABRAS[ids[r * 2 + k]]; fase = 'dibuja'; t = 0; T.ver(dib, { v: 'dibuja', p: [nm(pal, 0), nm(pal, 1)], g: gen }); pide(); S.cuenta(true); }
    function acaba(ok) { fase = 'r'; t = 0; if (ok) { ac++; porD[1 - dib]++; S.bien(); T.chispa(960, 400, 30, ['#f0b944', '#fff', C.rojo]); } else S.mal(); T.verAmbos({ v: 'espera', m: ['Era: {n}', 'Era: {n}'], d: { n: nm(pal, 0) === nm(pal, 1) ? nm(pal, 0) : nm(pal, 0) + ' / ' + nm(pal, 1) } }); }
    return {
      entra() { S.musica('dibujo'); sig(); },
      msg(i, d) {
        if (d.a === 'pal' && fase === 'elige' && i === dib && d.k === r) empieza(d.i ? 1 : 0);
        if (d.a === 'tr' && fase === 'dibuja' && i === dib && d.g === gen && Array.isArray(d.p)) { h.globalCompositeOperation = 'destination-out'; h.strokeStyle = 'rgba(0,0,0,.92)'; h.lineCap = h.lineJoin = 'round'; h.lineWidth = 30; h.beginPath(); for (let k = 0; k + 1 < d.p.length; k += 2) { const x = d.p[k] / 1000 * VW, y = d.p[k + 1] / 1000 * VH; k ? h.lineTo(x, y) : h.moveTo(x, y); if (k + 3 >= d.p.length) ultT = [x, y, T.t]; } if (d.p.length === 2) h.lineTo(d.p[0] / 1000 * VW + .1, d.p[1] / 1000 * VH); h.stroke(); }
        if (d.a === 'borra' && i === dib && fase === 'dibuja') { gen = d.g; limpia(); S.papel(); }
        if (d.a === 'dice' && i !== dib && fase === 'dibuja') { const s = NV.norma(d.s); if (!s) return; const l = pal[0].concat(pal[1]).map(NV.norma), ok = l.some(w => w === s || (w.length >= 5 && lev(w, s) <= 1)); if (ok) acaba(true); else { const casi = l.some(w => w.length > 3 && lev(w, s) <= 2); notas.push({ s: String(d.s).slice(0, 18), t: T.t, casi: casi }); if (notas.length > 5) notas.shift(); S.pop(1); T.fx(i, { no: 1, casi: casi }); } }
      },
      pinta(g, dt) {
        t += dt; if (fase === 'elige' && t > 14) empieza(0); if (fase === 'dibuja') { if (t > TT * .4 && pista < 1) { pista = 1; pide(); } if (t > TT * .7 && pista < 2) { pista = 2; pide(); } if (t > TT) acaba(false); } if (fase === 'r' && t > 4.2) sig();
        const q = g.createLinearGradient(0, 0, 0, 1080); q.addColorStop(0, '#1d3a36'); q.addColorStop(1, '#2f5a4c'); g.fillStyle = q; g.fillRect(0, 0, 1920, 1080);
        g.drawImage(fuera(), VX, VY); g.save(); g.beginPath(); g.rect(VX, VY, VW, VH); g.clip(); g.translate(VX, VY); nv.dibuja(g, T.t); g.restore();
        g.globalAlpha = fase === 'r' ? Math.max(.0, 1 - t * .55) : 1; g.drawImage(hielo, VX, VY); g.globalAlpha = 1;
        if (fase === 'dibuja' && ultT && T.t - ultT[2] < .5) A.ci(g, VX + ultT[0], VY + ultT[1], 24, 'rgba(255,220,170,.5)');
        g.strokeStyle = '#e9d6b2'; g.lineWidth = 40; g.strokeRect(VX - 18, VY - 18, VW + 36, VH + 36); g.strokeStyle = '#b8986c'; g.lineWidth = 6; g.strokeRect(VX, VY, VW, VH); A.rr(g, VX - 80, VY + VH + 22, VW + 160, 40, 10, '#f1e0be'); A.rr(g, VX - 80, VY + VH + 48, VW + 160, 14, 6, '#c9ab7e');
        const gana = fase === 'r'; T.mueco(g, 0, 190, 1010, 1.35, { mira: .8, humor: gana ? 'risa' : dib === 0 ? 'feliz' : 'uy', brazoD: dib === 0 && fase === 'dibuja' ? .8 + Math.sin(T.t * 8) * .1 : 0 }); T.mueco(g, 1, 1730, 1010, 1.35, { mira: -.8, humor: gana ? 'risa' : dib === 1 ? 'feliz' : 'uy', brazoI: dib === 1 && fase === 'dibuja' ? .8 + Math.sin(T.t * 8) * .1 : 0 }); T.placa(g, 0, 190, 1040, 30); T.placa(g, 1, 1730, 1040, 30);
        const tx = dib ? 1730 : 190, ax = dib ? 190 : 1730; A.ic(g, 'lapiz', tx, 600, 110, Math.sin(T.t * 5) * .2); if (fase === 'dibuja') { const lx = dib ? 190 : 1730; notas.forEach((n, k) => { A.papel(g, lx - 160, 110 + k * 96, 320, 78, { liso: true, rot: ((k * 7) % 5 - 2) * .012, c: n.casi ? '#ffd98a' : C.crema }); A.texto(g, n.s + (n.casi ? ' ¡casi!' : ''), lx, 150 + k * 96, 34, C.tinta); }); T.vela(g, tx, 420, TT - t, TT); }
        if (fase === 'dibuja') { const j = T.J[1 - dib]; A.papel(g, 610, 930, 700, 96, { liso: true }); A.texto(g, hueco(pal, j.idioma, pista), 960, 982, 46, C.rojo); }
        if (fase === 'elige') { A.papel(g, 560, 420, 800, 200); T.bi(g, ['Dibuja {n}', '{n} desenha'], 960, 520, 70, C.rojo, { d: { n: T.nom(dib) } }); }
        if (fase === 'r') { A.papel(g, 560, 790, 800, 170); T.bi(g, [nm(pal, 0), nm(pal, 1)], 960, 876, 62, C.rojo); }
        for (let k = 0; k < 4; k++) { g.globalAlpha = k < ac ? 1 : .28; A.ic(g, 'estrella', ax - 75 + k * 50, 56, 42); } g.globalAlpha = 1;
      }
    };
  };
  const nv = A.Nieve(90, VW, VH, 60);

  // ---------- el final ----------
  const titulos = () => { const e = T.est, o = [[], []]; const g = (a, es, pt) => { if (!a) return; if (a[0] !== a[1]) o[a[0] > a[1] ? 0 : 1].push([es, pt]); else if (a[0] > 0) { o[0].push([es, pt]); o[1].push([es, pt]); } }; g(e.conoce, 'Quien más sabe de su pareja', 'Quem mais sabe do seu amor'); g(e.nieve, 'Mejor brazo para la nieve', 'Melhor braço para a neve'); g(e.gritos, 'Manos de repostería', 'Mãos de confeitaria'); g(e.dibujo, 'Ojo de detective', 'Olho de detetive'); g(e.notas, 'Oído de campanario', 'Ouvido de campanário'); const r = o.map(x => x[Math.floor(Math.random() * x.length)] || null); if (r[0] && r[1] && r[0][0] === r[1][0]) { const x = o[1].find(z => z[0] !== r[0][0]); if (x) r[1] = x; } return r.map(x => x || ['La mejor compañía', 'A melhor companhia']); };
  JU.final = { nuevo: true };
  Object.assign(JU.final, {
    entra() { this.f = 'suma'; this.t = 0; this.n = 0; this.abre = 0; this.tit = titulos(); S.musica('final'); T.verAmbos({ v: 'espera', m: TX.mira }); },
    pide(k) { this.f = 'caja'; this.k = k; this.t = 0; this.abre = 0; T.ver(k, { v: 'abre', de: T.nom(1 - k) }); T.ver(1 - k, { v: 'espera', m: ['{n} va a abrir tu regalo. Mira su cara', '{n} vai abrir o seu presente. Olhe para o rosto'], d: { n: T.nom(k) } }); },
    msg(i, d) {
      if (this.f === 'caja' && i === this.k && d.a === 'toca') { this.abre++; S.papel(); S.pop(this.abre); T.chispa(960, 420, 6, [C.mostaza, C.rojo, C.crema]); if (this.abre >= 6) { this.f = 'carta'; this.t = 0; S.magia(); T.chispa(960, 420, 50, [C.mostaza, C.rojo, C.crema, C.pino], { v: 620, d: 1.8 }); const j = T.J[1 - this.k]; T.ver(this.k, { v: 'carta', m: j.msg || '', de: j.nombre }); } }
      if (this.f === 'carta' && i === this.k && d.a === 'seguir' && this.t > 2) { if (this.k === 0) this.pide(1); else { this.f = 'cierre'; this.t = 0; S.magia(); T.verAmbos({ v: 'cierre' }); } }
      if (this.f === 'cierre' && d.a === 'volver') T.va(T.menu);
    },
    pinta(g, dt) {
      this.t += dt; const t = this.t, tot = T.total(), f = this.f;
      if (f === 'suma') { const n = Math.min(tot, Math.floor(Math.max(0, t - 1) * 5)); if (n > this.n) { this.n = n; S.campana(67 + [0, 2, 4, 7, 9][n % 5] + 12 * Math.floor(n / 9), .22); } if (t > 2 + tot / 5 + 7) this.pide(0); }
      const ab = f === 'cierre', cerca = ab ? Math.min(1, t / 2) : 0, e = cerca * cerca * (3 - 2 * cerca), viejo = [T.cojines[0].slice(), T.cojines[1].slice()]; T.cojines[0][0] += 175 * e; T.cojines[1][0] -= 175 * e;
      const m = i => (ab ? { humor: e > .9 ? 'risa' : 'feliz', brazoD: !i ? e * .45 : 0, brazoI: i ? e * .45 : 0, mira: i ? -1 : 1, ladea: (i ? -1 : 1) * .1 * e } : { humor: f === 'suma' ? 'risa' : f === 'carta' ? 'feliz' : i === this.k ? 'uy' : 'risa' });
      T.enSala(g, { m: [m(0), m(1)], estrellas: f === 'suma' ? this.n : tot, fin: true, sinNombres: ab }); T.cojines[0] = viejo[0]; T.cojines[1] = viejo[1];
      if (f === 'suma') { A.papel(g, 420, 50, 1080, 250); T.bi(g, ['Encendieron {a} estrellas del árbol', 'Vocês acenderam {a} estrelas da árvore'], 960, 175, 56, C.rojo, { d: { a: this.n }, max: 980, peso: 800 }); if (this.n >= tot && t > 2.5 + tot / 5) [0, 1].forEach(i => { const x = i ? 1010 : 230; A.papel(g, x, 330, 680, 220, { rot: i ? .015 : -.015 }); A.texto(g, T.nom(i), x + 340, 390, 46, T.J[i].color, { peso: 800 }); T.bi(g, this.tit[i], x + 340, 476, 38, C.tinta, { max: 600 }); }); }
      if (f === 'caja') { const s = 1 + this.abre * .06, tt = Math.sin(T.t * (6 + this.abre * 5)) * (.02 + this.abre * .02); A.luz(g, 960, 410, 460, '255,215,130', .5 + this.abre * .06); A.ic(g, 'regalo', 960, 460, 350, tt, s); T.bi(g, ['Para {a}, de {b}', 'Para {a}, de {b}'], 960, 96, 74, '#fff', { d: { a: T.nom(this.k), b: T.nom(1 - this.k) }, sombra: 'rgba(30,10,10,.7)' }); T.bi(g, ['Toca el regalo en tu celular', 'Toque no presente no celular'], 960, 200, 38, '#ffe39a', { sombra: 'rgba(30,10,10,.8)' }); }
      if (f === 'carta') { const j = T.J[1 - this.k], s = j.msg || L(['Esto prefiere decírtelo al oído. ¡Ahora!', 'Isto ele prefere dizer no seu ouvido. Agora!'].map((x, i) => (i ? 'Isto é melhor dizer no ouvido. Agora!' : x)), T.J[this.k].idioma), u = Math.min(1, t * 2), n = Math.floor(Math.max(0, t - .7) * 22); A.luz(g, 960, 380, 700, '255,215,130', .35); A.papel(g, 400, 60, 1120, 580, { esc: .6 + .4 * u, c: '#fffaf0' }); const tam = s.length > 120 ? 62 : s.length > 60 ? 74 : 92; g.save(); g.font = `700 ${tam}px Caveat, cursive`; const ls = A.parte(g, s, 960); g.restore(); let q = n; const y0 = 320 - (ls.length - 1) * tam * .5; ls.forEach((l, i) => { if (q > 0) A.texto(g, l.slice(0, q), 960, y0 + i * tam, tam, '#5a231c', { letra: true }); q -= l.length; }); if (q > 0) A.texto(g, '— ' + j.nombre, 1380, 575, 56, j.color, { letra: true, al: 'right' }); if (n < s.length && n % 3 === 0 && this.u !== n) { this.u = n; S.tic(); } A.ic(g, 'corazon', 960, 60, 90, 0, 1 + Math.max(0, Math.sin(T.t * 3)) * .1); }
      if (ab) { const vq = g.createLinearGradient(0, 0, 0, 640); vq.addColorStop(0, `rgba(14,14,28,${.72 * Math.min(1, t / 2)})`); vq.addColorStop(1, 'rgba(14,14,28,0)'); g.fillStyle = vq; g.fillRect(0, 0, 1920, 640); nv2.dibuja(g, T.t); if (Math.random() < dt * 2.5) T.chispa(960, 640, 1, [], { ic: 'corazon', r: 12, v: 90, g: -120, d: 2.6, arr: 60 }); const u = Math.min(1, t / 2.5); g.globalAlpha = u; A.texto(g, ['Feliz Navidad', 'Feliz Natal'][T.J[0].idioma], 960, 150, 150, C.crema, { peso: 800, sombra: 'rgba(110,24,16,.95)' }); if (T.J[0].idioma !== T.J[1].idioma) A.texto(g, ['Feliz Navidad', 'Feliz Natal'][T.J[1].idioma], 960, 270, 90, '#f0c46a', { peso: 800, sombra: 'rgba(60,20,12,.9)' }); A.texto(g, T.nom(0) + ' & ' + T.nom(1), 960, 372, 92, '#fff', { letra: true, sombra: 'rgba(40,10,10,.7)' }); A.texto(g, String(new Date().getFullYear()), 960, 450, 40, '#fff', { sombra: 'rgba(40,10,10,.7)' }); g.globalAlpha = 1; }
    }
  });
  const nv2 = A.Nieve(60, 1920, 1080, 40);
})();
