// La cena de Porto (cooperativo), Regalo con trampa (blef) y Mímica.
(function () {
  'use strict';
  const NV = window.NV, A = NV.arte, S = NV.son, C = A.C, T = NV.T, JU = NV.juego, L = NV.L, M = NV.CEIA;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), uno = l => l[Math.floor(Math.random() * l.length)];
  const ING = { couve: ['Col', 'Couve'], batata: ['Papa', 'Batata'], chourico: ['Chorizo', 'Chouriço'], bacalhau: ['Bacalao', 'Bacalhau'], azeite: ['Aceite de oliva', 'Azeite'], pao: ['Pan', 'Pão'], leite: ['Leche', 'Leite'], canela: ['Canela', 'Canela'], massa: ['Fideos', 'Massa'] };
  const IC = n => (n === 'leite' ? 'leche' : n); NV.ING = ING; NV.ICO = IC;

  // ================= LA CENA DE PORTO =================
  let mapa = null;
  function pintaMapa() {
    const c = A.lienzo(1920, 1080), g = c.getContext('2d'), r = A.azar(17); let q = g.createLinearGradient(0, 0, 0, 1080); q.addColorStop(0, '#1b2c48'); q.addColorStop(1, '#33506b'); g.fillStyle = q; g.fillRect(0, 0, 1920, 1080);
    A.pa(g, 'M150 330C330 160 760 110 1080 130C1460 150 1840 260 1880 470C1800 640 1500 690 1290 700C1130 760 900 790 700 740C480 690 300 760 90 730C40 600 60 430 150 330Z', '#d5e2ea'); A.pa(g, 'M150 330C330 160 760 110 1080 130C1460 150 1840 260 1880 470C1700 330 1400 240 1080 220C700 210 330 280 110 470C120 410 130 360 150 330Z', '#e9f1f5');
    A.pa(g, 'M330 1080C420 900 640 850 860 830C1120 810 1380 780 1640 800C1780 830 1860 960 1900 1080Z', '#c9d8e2'); A.pa(g, 'M400 1080C520 930 760 890 980 880C1300 860 1600 860 1840 1080Z', '#dbe6ed');
    // río y mar
    A.pa(g, 'M0 640C60 700 60 800 90 830C300 850 480 760 700 770C930 790 1140 770 1300 730C1520 700 1760 670 1920 560L1920 640C1780 750 1560 770 1400 780C1180 820 980 840 800 830C560 830 420 900 300 1080L0 1080Z', '#2d5f7d'); for (let i = 0; i < 46; i++) { const u = r(), x = 100 + u * 1750, y = 800 + Math.sin(u * 5) * 26 + (r() - .5) * 26 - u * 90; A.li(g, `M${x} ${y}q14 -8 28 0`, 'rgba(200,226,240,.35)', 3); }
    // puente de arco
    g.save(); g.translate(1130, 770); A.li(g, 'M-90 -58L118 -84', '#3b434e', 12); A.li(g, 'M-84 22C-50 -92 78 -112 116 -4', '#3b434e', 10); for (let i = 0; i < 9; i++) { const x = -70 + i * 22, y = 22 - Math.sin((i + .8) / 9.6 * 3.14) * 98; A.li(g, `M${x} ${-60 - i * 2.6}L${x} ${y}`, '#59636f', 4); } g.restore();
    // casitas de colores por todas partes
    const cs = ['#c4552d', '#e8b23a', '#5f8fa6', '#e9dcc0', '#b9432f', '#7fa08c', '#d68a5c']; const casa = (x, y, s) => { const w = (22 + r() * 14) * s, h = (34 + r() * 26) * s; A.rr(g, x, y - h, w, h, 2, cs[0 | r() * 7]); A.pa(g, `M${x - 3} ${y - h}L${x + w / 2} ${y - h - 13 * s}L${x + w + 3} ${y - h}Z`, '#f2f7f9'); for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) if (r() < .8) A.rr(g, x + w * (.2 + .42 * i), y - h + 7 * s + k * 13 * s, 5 * s, 7 * s, 1, r() < .7 ? '#ffd67c' : '#7a5b45'); };
    M.B.forEach((b, i) => { const cs2 = []; for (let k = 0; k < 13; k++) { const a = Math.PI + (k + .5) / 13 * Math.PI, d = 78 + r() * 40; cs2.push([b[1] + Math.cos(a) * d * 1.25 - 14, b[2] + Math.sin(a) * d * .62 + 24]); } cs2.sort((p, q) => p[1] - q[1]).forEach(p => casa(p[0], p[1], .86)); }); A.pa(g, 'M1190 520L1206 520L1204 408L1198 386L1192 408Z', '#b8a68a'); A.ci(g, 1198, 384, 5, C.mostaza); // Clérigos
    for (let i = 0; i < 20; i++) { const p = A.pinoNevado(56 + r() * 30, i + 60); g.drawImage(p, 140 + r() * 1660, 150 + r() * 80); }
    g.lineCap = 'round'; M.V.forEach(v => { const a = M.B[v[0]], b = M.B[v[1]]; g.strokeStyle = 'rgba(120,80,50,.35)'; g.lineWidth = 15; g.setLineDash([]); g.beginPath(); g.moveTo(a[1], a[2] + 4); g.lineTo(b[1], b[2] + 4); g.stroke(); g.strokeStyle = '#fff6e2'; g.lineWidth = 9; g.setLineDash([3, 17]); g.beginPath(); g.moveTo(a[1], a[2]); g.lineTo(b[1], b[2]); g.stroke(); }); g.setLineDash([]); return c;
  }
  JU.ceia = function () {
    const Z = M.crea(Math.random, !!T.est.ceiaGanada); let f = 'juega', t = 0, tt = 0, cola = [], frio = Z.frio.slice(), hielo = 0, msg = null, fin = false, aviso = 0; const pv = [M.B[0].slice(1), M.B[0].slice(1)]; T._Z = Z;
    const di = (p, d, c) => { msg = { p, d, t: tt, c }; };
    const nb = b => M.B[b][0];
    function ver() { T.verAmbos(i => ({ v: 'ceia', yo: i, tu: f === 'juega' && Z.turno === i, ac: Z.ac, ops: f === 'juega' ? M.puede(Z, i).map(o => Object.assign({}, o, o.b !== undefined ? { f: Z.frio[o.b] } : {})) : [], mano: Z.mano[i], suya: Z.mano[1 - i], sobra: f === 'sobra' && Z.debe === i ? M.sobra(Z, i) : 0, pos: Z.pos[i], frio: Z.frio[Z.pos[i]], jun: Z.pos[0] === Z.pos[1], hechos: Z.hechos })); }
    function cierra() { const i = Z.turno; M.cierra(Z); cola = Z.ev.slice(); f = 'frio'; t = 0; Z.debe = i; ver(); }
    return {
      entra() { S.musica('dibujo'); di(['Se acerca la noche. ¡A cocinar!', 'A noite está chegando. Hora de cozinhar!']); ver(); },
      msg(i, d) {
        if (d.a === 'tira' && f === 'sobra' && Z.debe === i && M.tira(Z, i, d.c)) { S.papel(); if (!M.sobra(Z, i)) f = 'juega'; ver(); return; }
        if (d.a !== 'ac' || f !== 'juega' || Z.turno !== i || !d.x) return; const x = d.x, b0 = Z.pos[i]; if (!M.hace(Z, i, x)) return;
        if (x.a === 'ir') S.pop(2); if (x.a === 'calor') { S.une(); frio = Z.frio.slice(); const b = M.B[b0]; T.chispa(b[1], b[2], 16, ['#ffd36a', '#f29a35', '#fff1bd'], { v: 260 }); } if (x.a === 'da' || x.a === 'pide') { S.papel(); di(['{a} y {b} se pasan: ' + ING[x.c][0], '{a} e {b} trocaram: ' + ING[x.c][1]], { a: T.nom(0), b: T.nom(1) }); }
        if (x.a === 'cocina') { S.magia(); const p = M.PL[x.k]; di(['¡' + p.n[0] + ' para todo el barrio!', p.n[1] + ' para o bairro todo!'], {}, 1); T.chispa(960, 700, 40, ['#ffd36a', C.rojo, C.crema], { v: 560, d: 1.6 }); if (Z.hechos.length === 2) aviso = tt; }
        if (Z.fin) { f = 'fin'; t = 0; ver(); return; } if (Z.ac <= 0) cierra(); else ver();
      },
      pinta(g, dt) {
        t += dt; tt += dt; if (!mapa) mapa = pintaMapa();
        if (f === 'frio' && t > (cola.length ? .95 : .7)) { t = 0; const e = cola.shift(); if (!e) { frio = Z.frio.slice(); hielo = Z.hielo; if (Z.fin) { f = 'fin'; } else f = M.sobra(Z, Z.debe) ? 'sobra' : 'juega'; ver(); if (f === 'juega') S.toque(); } else if (e.k === 'carta') { S.papel(); di(['{a} recibe: ' + ING[e.c][0], '{a} recebe: ' + ING[e.c][1]], { a: T.nom(e.i) }); } else if (e.k === 'ventisca') { S.golpe(); di(['¡Ventisca en {b}!', 'Nevasca em {b}!'], { b: nb(e.b) }, 1); } else if (e.k === 'frio') { frio[e.b] = Math.min(3, frio[e.b] + 1); S.tic(); S.campana(88 - e.b, .16); const b = M.B[e.b]; T.chispa(b[1], b[2], 10, ['#fff', '#cfe6f5'], { v: 200 }); } else { hielo++; S.golpe(); const b = M.B[e.b]; T.chispa(b[1], b[2], 30, ['#fff', '#9fd0ee', '#cfe6f5'], { v: 460 }); di(['{b} se congeló y el frío salta a los vecinos', '{b} congelou e o frio pula para os vizinhos'], { b: nb(e.b) }, 1); T.fx(0, { vib: [200] }); T.fx(1, { vib: [200] }); } }
        if (f === 'fin' && t > 4 && !fin) { fin = true; const ok = Z.fin === 'bien'; if (ok) T.est.ceiaGanada = 1; T.fin('ceia', ok ? 3 : Z.hechos.length >= 2 ? 2 : 1, [{ p: ok ? ['Los 4 platos llegaron calientes. La próxima será más difícil', 'Os 4 pratos chegaram quentes. A próxima será mais difícil'] : Z.fin === 'frio' ? ['El frío ganó con {n} de 4 platos hechos. ¿Otra?', 'O frio ganhou com {n} de 4 pratos prontos. Mais uma?'] : ['Se acabó la noche con {n} de 4 platos', 'A noite acabou com {n} de 4 pratos'], d: { n: Z.hechos.length } }]); }
        g.drawImage(mapa, 0, 0); const act = Z.turno, alc = f === 'juega' ? M.llega(Z, act) : [];
        M.B.forEach((b, i) => { const x = b[1], y = b[2], n = frio[i]; if (n) { g.globalAlpha = .22 * n; A.ci(g, x, y, 92, '#bfe3f7'); g.globalAlpha = 1; } if (n === 3) A.luz(g, x, y, 150, '150,210,245', .5 + .2 * Math.sin(tt * 5)); if (alc.indexOf(i) >= 0) { g.strokeStyle = T.J[act].color; g.lineWidth = 6; g.setLineDash([10, 9]); g.lineDashOffset = -tt * 20; g.beginPath(); g.arc(x, y, 60, 0, 7); g.stroke(); g.setLineDash([]); } A.ci(g, x, y + 5, 47, 'rgba(20,30,50,.35)'); A.ci(g, x, y, 47, i === 0 ? C.rojo : ['#fff6e2', '#e3eef5', '#c3dff0', '#8fc3e4'][n]); if (i === 0) A.ic(g, 'olla', x, y, 70); for (let k = 0; k < 3; k++) if (k < n) copo(g, x - 26 + k * 26, i === 0 ? y - 44 : y, 13, '#2d5f8a'); g.font = A.fuente(25, 800); const lw = g.measureText(b[0]).width + 26; A.rr(g, x - lw / 2, y + 50, lw, 36, 18, 'rgba(24,38,62,.88)'); A.texto(g, b[0], x, y + 69, 25, '#fff', { peso: 800 }); });
        // las dos personas
        [0, 1].forEach(i => { const b = M.B[Z.pos[i]], jun = Z.pos[0] === Z.pos[1], tx = b[1] + (jun ? (i ? 46 : -46) : 0), ty = b[2] - 4; pv[i][0] += (tx - pv[i][0]) * Math.min(1, dt * 6); pv[i][1] += (ty - pv[i][1]) * Math.min(1, dt * 6); }); [0, 1].sort((a, b) => pv[a][1] - pv[b][1]).forEach(i => { const mv = Math.abs(M.B[Z.pos[i]][1] - pv[i][0]) > 60; if (act === i && f === 'juega') A.luz(g, pv[i][0], pv[i][1] - 50, 120, '255,215,120', .8); T.mueco(g, i, pv[i][0], pv[i][1] + (mv ? -Math.abs(Math.sin(tt * 12)) * 12 : 0), .62, { humor: Z.fin === 'bien' ? 'risa' : hielo > 3 ? 'uy' : 'feliz' }); });
        nv.dibuja(g, T.t * (1 + hielo * .25));
        // platos
        A.papel(g, 24, 20, 610, 214, { liso: true, c: 'rgba(247,234,210,.95)' }); M.PL.forEach((p, k) => { const y = 54 + k * 49, ok = Z.hechos.indexOf(k) >= 0; g.globalAlpha = ok ? .5 : 1; p.r.forEach((c, q) => A.ic(g, IC(c), 66 + q * 46, y, 44)); A.texto(g, L(p.n, T.J[0].idioma), 204, y + 2, 28, C.tinta, { al: 'left' }); g.globalAlpha = 1; if (ok) A.ic(g, 'estrella', 600, y, 40); });
        // hielo
        A.papel(g, 1420, 20, 476, 92, { liso: true, c: 'rgba(247,234,210,.95)' }); for (let k = 0; k < 6; k++) { g.globalAlpha = k < hielo ? 1 : .25; copo(g, 1470 + k * 75, 66, 27, k < hielo ? '#2d77ab' : '#7f97a8'); } g.globalAlpha = 1;
        // manos
        [0, 1].forEach(i => { const x = i ? 1896 : 24, w = 60 + Math.max(3, Z.mano[i].length) * 66; A.papel(g, i ? x - w : x, 940, w, 120, { liso: true, c: act === i && f === 'juega' ? '#fff3d2' : 'rgba(247,234,210,.9)' }); Z.mano[i].forEach((c, k) => A.ic(g, IC(c), (i ? x - w : x) + 62 + k * 66, 1010, 62)); T.placa(g, i, i ? x - w / 2 : x + w / 2, 938, 28, f === 'juega' && act === i ? '●'.repeat(Z.ac) : undefined); });
        if (msg && tt - msg.t < 3.4) { A.papel(g, 660, 24, 740, 100, { liso: true, c: msg.c ? C.mostaza : C.crema }); T.bi(g, msg.p, 1030, 76, 30, C.tinta, { d: msg.d, max: 690 }); } else if (f === 'juega') { A.papel(g, 700, 24, 660, 84, { liso: true }); T.bi(g, ['Turno de {a}', 'Vez de {a}'], 1030, 68, 34, T.J[act].color, { d: { a: T.nom(act) } }); }
        if (aviso && tt - aviso > 3.4 && tt - aviso < 7) { A.papel(g, 560, 300, 800, 140); T.bi(g, ['¡Con dos platos hechos, calentar quita el doble!', 'Com dois pratos prontos, aquecer tira o dobro!'], 960, 372, 34, C.rojo, { max: 720 }); }
        if (f === 'fin') { const ok = Z.fin === 'bien'; T.bi(g, ok ? ['¡Hay cena para todos!', 'Tem ceia para todo mundo!'] : ['El frío llegó primero', 'O frio chegou primeiro'], 960, 480, 120, ok ? '#ffe39a' : '#cfe6f5', { peso: 800, sombra: 'rgba(20,20,50,.9)' }); if (ok && Math.random() < dt * 8) T.chispa(300 + Math.random() * 1300, 300 + Math.random() * 400, 8, ['#ffd36a', '#fff1bd'], { v: 240 }); }
      }
    };
  };
  const nv = A.Nieve(120, 1920, 1080, 60);
  function copo(g, x, y, r, c) { g.save(); g.translate(x, y); g.strokeStyle = c; g.lineWidth = Math.max(2, r * .16); g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r); [-1, 1].forEach(s => { g.moveTo(0, s * r * .6); g.lineTo(-r * .3, s * r * .92); g.moveTo(0, s * r * .6); g.lineTo(r * .3, s * r * .92); }); g.stroke(); } g.restore(); }

  // ================= REGALO CON TRAMPA =================
  const FEOS = { calcetin: ['Calcetines usados', 'Meias usadas'], vela: ['Vela derretida', 'Vela derretida'], panettone: ['Panettone de 2019', 'Panetone de 2019'], libro: ['Libro de dietas', 'Livro de dieta'], nevado: ['Adorno espantoso', 'Enfeite horroroso'], uvas: ['Uvas de plástico', 'Uvas de plástico'], camara: ['Cámara sin pilas', 'Câmera sem pilha'] };
  NV.FEOS = FEOS;
  JU.presentes = function () {
    const K = Object.keys(FEOS); let maz = NV.baraja([].concat(...K.map(k => [k, k, k, k, k]))); const mano = [maz.splice(0, 6), maz.splice(0, 6)], mesa = [{}, {}]; let tur = Math.random() < .5 ? 0 : 1, f = 'da', t = 0, of = null, pol = Math.random() < .5 ? 0 : 1, ojo = [1, 1], msg = null, fin = false, pier = -1, ron = 0, volo = -9;
    const top = i => Math.max(0, ...K.map(k => mesa[i][k] || 0));
    const di = (p, d, bien) => { msg = { p, d, t: T.t, bien }; };
    function ver() { T.verAmbos(i => ({ v: 'blefe', f: f === 'da' ? (tur === i ? 'da' : 'espera') : f === 'juzga' ? (tur === i ? 'ofrecido' : 'juzga') : 'mira', mano: mano[i], pol: pol === i, ojo: ojo[i] > 0, dice: of && of.d, k: 'b' + ron })); }
    function pone(i, c) { mesa[i][c] = (mesa[i][c] || 0) + 1; if (mesa[i][c] >= 3) { pier = i; } }
    return {
      entra() { S.musica('quiz'); ver(); },
      msg(i, d) {
        if (d.a === 'da' && f === 'da' && i === tur && mano[i].indexOf(d.c) >= 0 && FEOS[d.d]) { of = { c: d.c, d: d.d }; mano[i].splice(mano[i].indexOf(d.c), 1); f = 'juzga'; t = 0; S.papel(); ver(); }
        if (d.a === 'juz' && f === 'juzga' && i !== tur) { const v = of.c === of.d, ac = !!d.s === v; of.r = d.s; of.ok = ac; of.va = ac ? tur : i; f = 'abre'; t = 0; ver(); }
        if (d.a === 'pol0' && pol === i && f !== 'fin') { this.sol = { i, t: T.t }; }
        if (d.a === 'pol1' && this.sol && this.sol.i === i) { if (d.ok && T.t - this.sol.t > 1.6 && pol === i) { pol = 1 - i; volo = T.t; S.lanza(); this.sol = null; ver(); } else this.sol = null; }
        if (d.a === 'tevi' && ojo[i] > 0 && f !== 'fin') { const s = this.sol; if (s && s.i !== i) { this.sol = null; const c = maz.pop() || uno(K); pone(s.i, c); di(['¡Te vi! {a} estaba soltando la polilla y se queda un regalo', 'Te vi! {a} estava soltando a traça e fica com um presente'], { a: T.nom(s.i) }, 1); S.bien(); T.fx(s.i, { vib: [300] }); } else { ojo[i]--; di(['{a} vio una polilla donde no había', '{a} viu uma traça onde não tinha'], { a: T.nom(i) }); S.mal(); } ver(); if (pier >= 0) { f = 'fin'; t = 0; ver(); } }
      },
      pinta(g, dt) {
        t += dt; if (this.sol && T.t - this.sol.t > 6) this.sol = null;
        if (f === 'abre' && t > 1.3 && !of.v) { of.v = 1; of.ok ? S.bien() : S.mal(); pone(of.va, of.c); T.chispa(960, 420, 26, [C.mostaza, C.rojo, C.crema], { v: 420 }); T.fx(of.va, { vib: [160] }); }
        if (f === 'abre' && t > 4.6) { ron++; const q = tur; if (maz.length) mano[q].push(maz.pop()); tur = of.va; of = null; if (pier >= 0 || !mano[tur].length) { if (pier < 0) pier = top(0) === top(1) ? tur : top(0) > top(1) ? 0 : 1; f = 'fin'; t = 0; S.une(); } else { f = 'da'; if (ron % 4 === 0) ojo = [1, 1]; } ver(); }
        if (f === 'fin' && t > 4.5 && !fin) { fin = true; const g1 = 1 - pier; T.fin('presentes', 3, [{ p: ['{a} se quedó la basura. {b} miente mejor{q}', '{a} ficou com a tralha. {b} blefa melhor{q}'], d: { a: T.nom(pier), b: T.nom(g1), q: pol === g1 ? ' (y con la polilla encima)' : '' } }]); }
        const hu = i => (f === 'abre' && of && of.v ? (of.va === i ? 'uy' : 'risa') : f === 'fin' ? (pier === i ? 'triste' : 'risa') : 'feliz');
        T.enSala(g, { m: [0, 1].map(i => ({ humor: hu(i), brazoD: f === 'juzga' && tur === i && !i ? .4 : 0, brazoI: f === 'juzga' && tur === i && i ? .4 : 0 })) });
        // montones feos de cada quien
        [0, 1].forEach(i => { const x0 = i ? 1290 : 60; A.papel(g, x0, 150, 570, 330, { c: 'rgba(247,234,210,.95)' }); T.placa(g, i, x0 + 285, 150, 32); K.forEach((k, z) => { const n = mesa[i][k] || 0, x = x0 + 80 + (z % 4) * 137, y = 245 + Math.floor(z / 4) * 130; g.globalAlpha = n ? 1 : .22; A.ic(g, k, x, y, 96, 0, n > 1 ? 1 + Math.sin(T.t * 6) * .04 : 1); g.globalAlpha = 1; for (let q = 0; q < 3; q++) A.ci(g, x - 22 + q * 22, y + 58, 8, q < n ? C.rojo : 'rgba(0,0,0,.14)'); }); });
        if (of) { const u = f === 'abre' ? Math.min(1, t / 1.3) : 0, ab = of.v; A.luz(g, 960, 430, 320, '255,215,130', .6); if (!ab) A.ic(g, 'regalo', 960, 430, 260, Math.sin(T.t * (f === 'abre' ? 22 : 3)) * .05, 1 + u * .15); else A.ic(g, of.c, 960, 430, 260, 0, 1 + Math.max(0, .3 - (t - 1.3)) * 1); A.papel(g, 700, 580, 520, 110, { liso: true }); const nf = FEOS[ab ? of.c : of.d]; T.bi(g, ab ? ['Era: ' + nf[0], 'Era: ' + nf[1]] : ['«Es… ' + nf[0] + '»', '«É… ' + nf[1] + '»'], 960, 636, 34, C.tinta, { max: 480 }); }
        else if (f === 'da') { A.papel(g, 690, 300, 540, 150); T.bi(g, ['{a} elige qué regalar', '{a} escolhe o que dar'], 960, 376, 40, T.J[tur].color, { d: { a: T.nom(tur) } }); }
        if (f === 'juzga') T.bi(g, ['¿Le crees, {a}?', 'Você acredita, {a}?'], 960, 200, 76, '#fff', { d: { a: T.nom(1 - tur) }, sombra: 'rgba(20,10,20,.7)', peso: 800 }); if (f === 'abre' && of && of.v) T.bi(g, of.ok ? ['¡Descubierto!', 'Descoberto!'] : ['¡Se lo tragó!', 'Caiu direitinho!'], 960, 200, 84, '#ffe39a', { sombra: 'rgba(20,10,20,.7)', peso: 800 });
        if (msg && T.t - msg.t < 3.6) { A.papel(g, 460, 706, 1000, 96, { liso: true, c: msg.bien ? C.mostaza : C.crema }); T.bi(g, msg.p, 960, 756, 29, C.tinta, { d: msg.d, max: 940 }); }
        // la polilla ronda la lámpara; nunca dice quién la tiene
        const a = T.t * 1.6; if (T.t - volo > 2.5) A.ic(g, 'traca', 960 + Math.cos(a) * 60 + Math.sin(a * 2.7) * 20, 76 + Math.sin(a * 1.7) * 26, 58, Math.sin(T.t * 20) * .2); else { const u = (T.t - volo) / 2.5; A.ic(g, 'traca', 960 + Math.sin(u * 14) * 300, 90 + Math.sin(u * 9) * 60, 80, Math.sin(T.t * 30) * .3); }
        if (f === 'fin') T.bi(g, ['¡Tres iguales para {a}!', 'Três iguais para {a}!'], 960, 560, 90, '#fff', { d: { a: T.nom(pier) }, sombra: 'rgba(20,10,20,.8)', peso: 800 });
      }
    };
  };

  // ================= MÍMICA =================
  JU.mimica = function () {
    const ids = NV.saca('mim', NV.MIMICA.length, 32); let r = -1, f = 'pre', t = 0, p = 0, act = 0, ult = -9, est = {}; const pt = [0, 0], TT = 60;
    const pal = () => NV.MIMICA[ids[p % ids.length]];
    function turno() { r++; if (r >= 4) { f = 'fin'; T.est.mimica = pt; const s = pt[0] + pt[1]; T.fin('mimica', s >= 14 ? 3 : s >= 7 ? 2 : 1, [{ p: ['Adivinaron {n} cosas entre los dos', 'Vocês adivinharam {n} coisas juntos'], d: { n: s } }]); return; } act = r % 2; f = 'pre'; t = 0; T.ver(act, { v: 'pasos', k: 'm' + r, tit: ['Te toca actuar', 'Sua vez de atuar'], txt: ['Levántate y ponte donde te vea. Sin hablar.', 'Levante e fique onde dê para ver. Sem falar.'], bts: [{ t: ['¡Estoy listo!', 'Pronto!'], i: 0, g: 1 }] }); T.ver(1 - act, { v: 'espera', m: ['Adivina en voz alta lo que haga {n}', 'Adivinhe em voz alta o que {n} fizer'], d: { n: T.nom(act) } }); }
    const carta = () => T.ver(act, { v: 'pasos', k: 'm' + r + '-' + p, gr: 1, tit: pal().length > 1 ? pal() : [pal()[0], pal()[0]], bts: [{ t: ['¡Adivinó!', 'Acertou!'], i: 1, g: 1 }, { t: ['Pasar', 'Pular'], i: 2, c: 'claro' }] });
    return {
      entra() { S.musica('quiz'); turno(); },
      msg(i, d) { if (d.a !== 'b' || i !== act) return; if (f === 'pre' && d.i === 0) { f = 'va'; t = 0; carta(); S.cuenta(true); } else if (f === 'va' && d.k === 'm' + r + '-' + p) { if (d.i === 1) { pt[1 - act]++; ult = T.t; S.bien(); T.chispa(960, 420, 26, ['#f0b944', C.rojo, '#fff'], { v: 460 }); } else S.pop(0); p++; carta(); } },
      pinta(g, dt) {
        t += dt; if (f === 'va' && t > TT) { f = 'corta'; t = 0; S.mal(); T.verAmbos({ v: 'espera', m: ['¡Tiempo!', 'Tempo!'] }); } if (f === 'corta' && t > 2.4) turno();
        const bai = i => (f === 'va' && i === act ? { humor: 'risa', brazoI: .5 + Math.sin(T.t * 7) * .5, brazoD: .5 + Math.cos(T.t * 5.3) * .5, rot: Math.sin(T.t * 4) * .09 } : { humor: f === 'va' ? 'uy' : 'feliz' }); T.enSala(g, { m: [bai(0), bai(1)] });
        A.papel(g, 460, 60, 1000, 300); if (f === 'pre') T.bi(g, ['{a} actúa, {b} adivina', '{a} atua, {b} adivinha'], 960, 210, 62, C.rojo, { d: { a: T.nom(act), b: T.nom(1 - act) }, max: 900 }); else if (f === 'va') { T.bi(g, T.t - ult < 1.2 ? ['¡Eso!', 'Isso!'] : ['¿Qué está haciendo {a}?', 'O que {a} está fazendo?'], 960, 200, 66, C.rojo, { d: { a: T.nom(act) } }); T.vela(g, 300, 470, TT - t, TT); } else T.bi(g, ['¡Tiempo!', 'Tempo!'], 960, 210, 100, C.rojo); [0, 1].forEach(i => { A.papel(g, i ? 1500 : 1500, 60 + i * 150, 330, 130, { liso: true }); A.texto(g, T.nom(i), 1610, 128 + i * 150, 34, T.J[i].color, { max: 200 }); A.texto(g, String(pt[i]), 1760, 130 + i * 150, 70, C.rojo); });
      }
    };
  };
})();
