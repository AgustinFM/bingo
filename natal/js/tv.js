// La tele: manda en el juego. Guarda jugadores, estrellas y qué ve cada celular.
(function () {
  'use strict';
  const NV = window.NV, A = NV.arte, S = NV.son, C = A.C, TX = NV.TX, L = NV.L;
  const T = NV.T = { J: [null, null], t: 0, estrellas: {}, est: {}, vista: [null, null], esc: null, noche: false, usadas: {}, X: [], cat: 'cama' };
  const JU = NV.juego = {};
  let cv, g, red, prox = null, iris = 0, irisDir = 0, avisos = [], esc0 = 1, lentos = 0;
  const CLAVE = 'natal_tv';

  T.total = () => Object.keys(T.estrellas).reduce((s, k) => s + T.estrellas[k], 0);
  T.guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ c: T.codigo, J: T.J.map(j => j && { cid: j.cid, nombre: j.nombre, k: j.k, color: j.color, idioma: j.idioma, msg: j.msg }), e: T.estrellas, est: T.est, us: T.usadas, f: Date.now() })); } catch (e) {} };
  // idiomas en pantalla: primero el de la persona 1; el otro debajo, si es distinto
  T.idi = () => { const a = T.J.filter(Boolean).map(j => j.idioma); return a.length < 2 ? [0, 1] : a[0] === a[1] ? [a[0]] : a; };
  T.bi = function (g, p, x, y, tam, col, o) {
    o = o || {}; const id = T.idi(), d = o.d; let s1 = L(p, id[0], d), s2 = id.length > 1 ? L(p, id[1], d) : '';
    if (s2 === s1) s2 = '';
    if (!s2) return A.texto(g, s1, x, y, tam, col, o);
    g.save(); const mide = (s, t) => { g.font = A.fuente(t, o.peso); return (o.max ? A.parte(g, s, o.max).length : String(s).split('\n').length) * t * 1.14; };
    const t2 = tam * (o.seg || .7), h1 = mide(s1, tam), h2 = mide(s2, t2), sep = tam * .16; g.restore();
    let y0 = o.arriba ? y : y - (h1 + sep + h2) / 2; const oo = Object.assign({}, o, { arriba: true });
    A.texto(g, s1, x, y0, tam, col, oo); g.save(); g.globalAlpha *= .8; A.texto(g, s2, x, y0 + h1 + sep, t2, o.col2 || col, Object.assign(oo, { peso: 600 })); g.restore(); return h1 + sep + h2;
  };
  T.ver = (i, v) => { T.vista[i] = v; if (T.J[i]) red.ver(T.J[i].cid, Object.assign({ yo: i, otro: T.J[1 - i] ? T.J[1 - i].nombre : '' }, v)); };
  T.verAmbos = v => { T.ver(0, typeof v === 'function' ? v(0) : v); T.ver(1, typeof v === 'function' ? v(1) : v); };
  T.verX = (x, v) => { const q = T.X[x]; if (q) { q.vista = v; red.ver(q.cid, Object.assign({ yo: 0, otro: '' }, v)); } };
  // una línea por idioma, encogida para caber
  T.bi1 = function (g, p, x, y, tam, col, max) { const id = T.idi(), s = id.length > 1 && p[0] !== p[1] ? p[id[0]] + ' · ' + p[id[1]] : p[id[0]]; g.save(); g.font = A.fuente(tam, 600); const w = g.measureText(s).width; g.restore(); A.texto(g, s, x, y, w > max ? tam * max / w : tam, col, { peso: 600 }); };
  T.fx = (i, d) => { if (T.J[i]) red.fx(T.J[i].cid, d); };
  T.lat = i => (T.J[i] ? red.lat(T.J[i].cid) : 0);
  T.nom = i => (T.J[i] ? T.J[i].nombre : '');
  T.aviso = (p, d) => { avisos.push({ p: p, d: d, t: T.t }); };
  // cada escena: entra(), pinta(g,dt), msg(i,ev), rapido(i,v), sale()
  T.va = function (e) { if (prox) { prox = e; return; } prox = e; irisDir = 1; };
  function cambia() { const v = T.esc; T.esc = prox; prox = null; if (v && v.sale) v.sale(); T.esc.t0 = T.t; T.esc.entra && T.esc.entra(); }
  T.mueco = function (g, i, x, y, s, o) { const j = T.J[i]; if (!j) return; A.animal(g, x, y, s, Object.assign({ k: j.k, bufanda: j.color, t: T.t, fase: i * 2.3 }, o)); };
  T.placa = function (g, i, x, y, tam, extra) { const j = T.J[i]; if (!j) return; tam = tam || 34; g.save(); g.font = A.fuente(tam); const s = j.nombre + (extra !== undefined ? '  ' + extra : ''), w = g.measureText(s).width + tam * 1.4; g.restore(); A.rr(g, x - w / 2, y - tam * .85 + 4, w, tam * 1.7, tam * .85, 'rgba(20,10,8,.35)'); A.rr(g, x - w / 2, y - tam * .85, w, tam * 1.7, tam * .85, C.crema); A.rr(g, x - w / 2 + 5, y - tam * .85 + 5, w - 10, tam * 1.7 - 10, tam * .8, j.color); A.texto(g, s, x, y + tam * .05, tam, '#fff'); };
  // la vela que se consume es el reloj
  T.vela = function (g, x, y, queda, total) { const f = Math.max(0, Math.min(1, queda / total)), h = 34 + 150 * f; A.luz(g, x, y - h - 20, 130, '255,190,90', .5); A.el(g, x, y + 4, 62, 16, C.pino2); A.el(g, x, y, 58, 14, C.pino); for (let k = -2; k < 3; k++) A.ci(g, x + k * 22, y + 4, 6, C.rojo); A.rr(g, x - 26, y - h, 52, h, 8, C.crema); A.rr(g, x + 6, y - h, 20, h, 8, C.crema2); g.save(); g.translate(x, y - h - 4); g.scale(1 + Math.sin(T.t * 11) * .06, 1 + Math.sin(T.t * 9) * .09); A.pa(g, 'M0 -44C16 -26 14 -4 0 0C-14 -4 -16 -26 0 -44Z', '#f3a632'); A.pa(g, 'M0 -24C8 -14 7 -3 0 -1C-7 -3 -8 -14 0 -24Z', '#fff1bd'); g.restore(); const n = Math.max(0, Math.ceil(queda)); A.texto(g, String(n), x, y + 50, 46, n <= 10 ? '#ffd27a' : '#fff', { sombra: 'rgba(0,0,0,.4)' }); if (n <= 5 && n > 0 && T._tic !== n) { S.tic(); T._tic = n; } if (n > 5) T._tic = 0; };
  T.cojines = [[700, 975], [1220, 975]];
  T.enSala = function (g, o) { o = o || {}; A.pintaSala(g, { t: T.t, estrellas: o.estrellas === undefined ? T.total() : o.estrellas, jug: T.J, fin: o.fin, debajo: g => { [0, 1].forEach(i => { const q = Object.assign({ mira: i ? -.5 : .5 }, (o.m && o.m[i]) || {}), sal = T.J[i] ? Math.max(0, 1 - (T.t - (T.J[i].llego || -9)) * 1.6) : 0; T.mueco(g, i, T.cojines[i][0], T.cojines[i][1] - sal * sal * 380, 1.22, q); }); if (o.debajo) o.debajo(g); } }); if (!o.sinNombres) [0, 1].forEach(i => T.placa(g, i, T.cojines[i][0], 1038, 32)); };

  // partículas
  let part = [];
  T.chispa = function (x, y, n, cs, o) { o = o || {}; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (o.v || 320) * (.3 + Math.random()); part.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.arr || 120), c: cs[i % cs.length], r: (o.r || 9) * (.5 + Math.random()), v: 1, d: o.d || 1.1, g: o.g === undefined ? 700 : o.g, ic: o.ic }); } };
  T.flota = (s, x, y, tam, c) => part.push({ s: s, x: x, y: y, vx: 0, vy: -90, c: c || '#fff', r: tam || 60, v: 1, d: 1.3, g: 0 });
  function particulas(g, dt) { part = part.filter(p => (p.v -= dt / p.d) > 0); part.forEach(p => { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, p.v * 1.8); if (p.s) { if (Array.isArray(p.s)) T.bi(g, p.s, p.x, p.y, p.r, p.c, { sombra: 'rgba(20,10,20,.55)' }); else A.texto(g, p.s, p.x, p.y, p.r, p.c, { sombra: 'rgba(20,10,20,.55)' }); } else if (p.ic) A.ic(g, p.ic, p.x, p.y, p.r * 4, p.v * 3); else A.ci(g, p.x, p.y, p.r, p.c); }); g.globalAlpha = 1; }

  // ---------- portada ----------
  const portada = {
    pinta(g) {
      A.pintaSala(g, { t: T.t, estrellas: 0, jug: [{ color: C.rojo }, { color: C.mostaza }] });
      g.fillStyle = 'rgba(12,16,30,.45)'; g.fillRect(0, 0, 1920, 1080);
      A.texto(g, 'Natal a dois', 960, 400, 190, C.crema, { peso: 800, sombra: 'rgba(90,20,14,.9)' }); A.texto(g, 'Navidad a dos', 960, 550, 84, '#f0c46a', { sombra: 'rgba(40,16,10,.8)' });
      const p = 1 + Math.sin(T.t * 3) * .02; A.papel(g, 430, 700, 1060, 170, { esc: p }); T.bi(g, TX.encender, 960, 785, 42, C.tinta);
    }
  };
  function arranca() { if (T.esc !== portada) { S.enciende(); return; } S.enciende(); S.magia(); S.musica('sala'); try { const q = document.documentElement; if (!document.fullscreenElement && q.requestFullscreen) q.requestFullscreen().catch(() => {}); } catch (e) {} T.va(T.J[0] && T.J[1] ? menu : union); }

  // ---------- entrada con QR ----------
  let qrC = null;
  function qr() { if (qrC) return qrC; const q = window.qrcode(0, 'M'); q.addData(T.link); q.make(); const n = q.getModuleCount(), c = A.lienzo((n + 4) * 10, (n + 4) * 10), x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, c.width, c.width); x.fillStyle = '#3a1c18'; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) if (q.isDark(i, k)) x.fillRect((k + 2) * 10, (i + 2) * 10, 10, 10); return qrC = c; }
  const union = {
    entra() { S.musica('sala'); T.J.forEach((j, i) => { if (j) T.ver(i, { v: 'espera', m: ['Esperando a tu pareja…', 'Esperando o seu amor…'] }); }); if (T.J[0] && T.J[1]) T.va(menu); },
    pinta(g) {
      T.enSala(g); A.papel(g, 66, 58, 596, 868);
      T.bi(g, TX.escanea, 364, 128, 38, C.rojo2, { max: 520 }); g.imageSmoothingEnabled = false; g.drawImage(qr(), 154, 200, 420, 420); g.imageSmoothingEnabled = true;
      T.bi(g, TX.oentra, 364, 668, 24, C.tinta); A.texto(g, T.link.replace(/^https?:\/\//, '').replace(/#.*$/, ''), 364, 726, 27, C.pino, { max: 540 }); A.texto(g, T.codigo, 364, 830, 104, C.rojo, { peso: 800 });
      const n = T.J.filter(Boolean).length; if (n < 2) { A.papel(g, 690, 60, 540, 118, { liso: true, c: 'rgba(247,234,210,.94)' }); T.bi(g, n ? TX.falta : TX.faltan, 960, 119, 36, C.tinta); }
      if (NV.error) aviso1(g, ['No puedo entrar a la base de datos. Revisen las reglas de Firebase.', 'Não consigo acessar o banco de dados. Revisem as regras do Firebase.']);
    }
  };
  function aviso1(g, p) { A.rr(g, 460, 950, 1000, 110, 24, C.rojo2); T.bi(g, p, 960, 1005, 30, '#fff', { max: 940 }); }

  // ---------- menú: cuatro repisas, por energía ----------
  const menu = T.menu = {
    entra() { T.noche = false; S.musica('sala'); T.guarda(); T.verAmbos(this.vista()); },
    vista() { return { v: 'menu', e: T.estrellas, f: true, cat: T.cat }; },
    pinta(g) {
      T.enSala(g, { m: [{ humor: 'feliz' }, { humor: 'feliz' }] });
      NV.CATS.forEach((c, k) => { const x = 34 + k * 468, on = T.cat === c.id, l = NV.JUEGOS.filter(j => j.cat === c.id), h = 150 + l.length * 88; g.save(); if (!on) g.globalAlpha = .86; A.papel(g, x, 30, 448, h, { c: on ? C.crema : '#e6d5b4' }); A.ic(g, c.ic, x + 62, 88, 84, on ? Math.sin(T.t * 2) * .08 : 0); T.bi(g, c.n, x + 116, 88, 29, on ? C.rojo : C.tinta, { al: 'left', max: 306, peso: 800, seg: .8 });
        l.forEach((j, i) => { const y = 180 + i * 88; A.rr(g, x + 24, y - 36, 400, 76, 16, on ? '#fff6e2' : 'rgba(255,246,226,.55)'); A.ic(g, j.ic, x + 66, y + 2, 62); T.bi(g, j.n, x + 108, y + 2, 23, C.tinta, { al: 'left', max: 236, seg: .8 }); A.texto(g, j.min + "'", x + 398, y - 12, 22, C.mostaza2, { al: 'right' }); const e = T.estrellas[j.id] || 0; for (let q = 0; q < e; q++) A.ic(g, 'estrella', x + 348 + q * 23, y + 20, 23); }); g.restore(); });
    },
    msg(i, d) {
      if (d.a === 'cat' && NV.CATS.some(c => c.id === d.id)) { T.cat = d.id; S.toque(); if (T.J[1 - i]) T.ver(1 - i, this.vista()); T.vista[i] = this.vista(); }
      if (d.a === 'juego' && JU[d.id]) { S.toque(); T.noche = false; const j = NV.JUEGOS.find(x => x.id === d.id); if (j) T.cat = j.cat; T.va(explica(d.id)); }
      if (d.a === 'noche') { S.magia(); const l = NV.JUEGOS.filter(j => j.cat === (d.id || T.cat)).map(j => j.id); T.noche = l; T.va(explica(l[0])); }
      if (d.a === 'final') { S.une(); T.va(JU.final); }
    }
  };

  // ---------- cómo se juega ----------
  function explica(id) {
    const j = NV.JUEGOS.find(x => x.id === id), listo = [false, false];
    return {
      entra() { const MU = { estalagem: 'noche2', ceia: 'dibujo', presentes: 'quiz', mimica: 'quiz', estira: 'sala', orden: 'trineo', paladar: 'cocina', receta: 'final', lucas: 'final', toque: 'toque' }; if (MU[id]) S.musica(MU[id], { vol: .8 }); else S.musica(id === 'galletas' ? 'cocina' : id === 'ventana' ? 'dibujo' : id === 'trineo' ? 'trineo' : id === 'nieve' ? 'nieve' : id === 'campanas' ? 'sala' : 'quiz', { vol: .7 }); if (id === 'campanas') S.espera('campanas'); T.verAmbos({ v: 'listo', id: id }); },
      pinta(g) {
        T.enSala(g, { m: [{ brazoI: listo[0] ? 1 : 0, humor: listo[0] ? 'risa' : 'feliz' }, { brazoD: listo[1] ? 1 : 0, humor: listo[1] ? 'risa' : 'feliz' }] });
        A.papel(g, 330, 40, 1260, 590); if (id === 'estalagem') { A.papel(g, 1610, 60, 290, 400); g.imageSmoothingEnabled = false; g.drawImage(qr(), 1650, 130, 210, 210); g.imageSmoothingEnabled = true; T.bi(g, ['Inviten amigos', 'Convidem amigos'], 1755, 98, 26, C.rojo); A.texto(g, T.codigo, 1755, 374, 52, C.rojo, { peso: 800 }); T.bi(g, ['Llegaron: {n}', 'Chegaram: {n}'], 1755, 428, 22, C.tinta, { d: { n: T.X.filter(x => performance.now() - x.visto < 25000).length } }); } A.ic(g, j.ic, 470, 160, 160, Math.sin(T.t * 1.6) * .06); T.bi(g, j.n, 590, 160, 64, C.rojo, { al: 'left', peso: 800, max: 940 }); T.bi(g, j.como, 960, 425, j.como[0].length > 230 ? 28 : 33, C.tinta, { max: 1130, seg: .84, peso: 600 });
        [0, 1].forEach(i => { if (listo[i]) { const x = T.cojines[i][0]; A.papel(g, x - 90, 628, 180, 66, { liso: true, c: C.mostaza }); A.texto(g, L(TX.listo, T.J[i].idioma), x, 663, 36, C.tinta); } });
      },
      msg(i, d) { if (d.a === 'listo' && !listo[i]) { listo[i] = true; S.une(); T.ver(i, { v: 'espera', m: TX.esperando, d: { n: T.nom(1 - i) } }); if (listo[0] && listo[1]) setTimeout(() => T.va(cuenta(id)), 500); } }
    };
  }
  T.explica = explica;
  function cuenta(id) { const e = JU[id](); return Object.assign({}, e, { _id: id, entra() { this._t = T.t; e.entra.call(this); }, pinta: e.pinta, msg: e.msg, rapido: e.rapido, sale: e.sale }); }

  // ---------- fin de un juego: las estrellas vuelan al árbol ----------
  T.fin = function (id, n, lineas, tit) { // n: 1..3
    n = Math.max(1, Math.min(3, n)); const antes = Object.assign({}, T.estrellas); T.estrellas[id] = Math.max(n, antes[id] || 0); T.guarda();
    const base = Object.keys(antes).reduce((s, k) => s + antes[k], 0), suma = T.total() - base; T.estrellas[id] = Math.max(n, antes[id] || 0); let dadas = 0, t = 0;
    T.va({
      entra() { S.musica('sala'); S.magia(); const o = T.noche || [], i = o.indexOf(id); this.sig = i >= 0 && i < o.length - 1 ? o[i + 1] : null; T.verAmbos({ v: 'fin', id: id, n: n, sig: this.sig, l: lineas || [] }); },
      pinta(g, dt) {
        t += dt; const hum = { humor: 'risa', brazoI: .9 + Math.sin(T.t * 9) * .1, brazoD: .9 + Math.cos(T.t * 9) * .1 }; T.enSala(g, { estrellas: base + dadas, m: t < 5 ? [hum, hum] : [{ humor: 'risa' }, { humor: 'risa' }] });
        A.papel(g, 420, 60, 1080, 520); T.bi(g, tit || TX.ganaron[n - 1], 960, 330, 54, C.rojo, { max: 960, peso: 800 });
        for (let k = 0; k < 3; k++) { const s = Math.max(0, Math.min(1, (t - .5 - k * .45) * 3)); g.globalAlpha = .18; A.ic(g, 'estrella', 800 + k * 160, 180, 130); g.globalAlpha = 1; if (k < n && s > 0) A.ic(g, 'estrella', 800 + k * 160, 180, 130, (1 - s) * 2, s * (1 + Math.sin(s * 3.14) * .35)); if (k < n && s > 0 && !this['k' + k]) { this['k' + k] = 1; S.estrella(k); T.chispa(800 + k * 160, 180, 16, ['#f0b944', '#fff1bd', '#d9982b']); } }
        (lineas || []).forEach((l, k) => T.bi(g, l.p, 960, 456 + k * 62, 32, C.tinta, { d: l.d, max: 980 }));
        for (let k = 0; k < suma; k++) { const u = (t - 2.4 - k * .4) / .9; if (u > 0 && u < 1) { const p = A.RAMAS[base + k] || [1590, 160], q = u * u * (3 - 2 * u); A.ic(g, 'estrella', 800 + k * 160 + (p[0] - 800 - k * 160) * q, 180 + (p[1] - 180) * q - Math.sin(u * 3.14) * 160, 130 - 90 * q, u * 6); } if (u >= 1 && dadas <= k) { dadas = k + 1; S.campana(79 + k * 3, .4); const p = A.RAMAS[base + k]; if (p) T.chispa(p[0], p[1], 12, ['#ffe39a', '#f0b944'], { r: 6, v: 180 }); } }
      },
      msg(i, d) { if (T.t - this.t0 < 1) return; if (d.a === 'seguir') T.va(this.sig ? (this.sig === 'final' ? JU.final : explica(this.sig)) : menu); if (d.a === 'otra') T.va(explica(id)); if (d.a === 'volver') T.va(menu); }
    });
  };

  // ---------- red ----------
  function evento(cid, d) {
    const xi = T.X.findIndex(x => x.cid === cid); if (xi >= 0 && d) { const x = T.X[xi]; x.visto = performance.now(); if (d.a === 'hola') { if (x.vista) T.verX(xi, x.vista); return; } if (d.a === 'inv') Object.assign(x, limpiaInv(d)); if (d.a === 'inv') { T.verX(xi, x.vista || ESPERAX); return; } if (d.a !== 'entra' && T.esc && T.esc.msgX && !prox) T.esc.msgX(xi, d); return; }
    let i = T.J.findIndex(j => j && j.cid === cid);
    if (i >= 0) T.J[i].visto = performance.now();
    if (!d) return;
    if (d.a === 'hola') { if (i >= 0) { if (T.vista[i]) T.ver(i, T.vista[i]); } else libre(cid); return; }
    if (d.a === 'entra') {
      if (i < 0) { i = T.J.findIndex(j => !j); if (i < 0) { libre(cid); return; } T.J[i] = { cid: cid, llego: T.t }; S.une(); }
      const j = T.J[i], o = T.J[1 - i]; j.nombre = String(d.nombre || '').slice(0, 12) || ['Uno', 'Dos'][i]; j.k = A.ESP[d.k] ? d.k : 'zorro'; j.color = A.BUFANDAS.indexOf(d.color) >= 0 ? d.color : A.BUFANDAS[i]; if (o && o.color === j.color) j.color = A.BUFANDAS[(A.BUFANDAS.indexOf(j.color) + 1) % 6]; j.idioma = d.idioma ? 1 : 0; if (d.msg !== undefined) j.msg = String(d.msg).slice(0, 180); j.visto = performance.now(); T.guarda();
      if (T.esc === portada) T.ver(i, { v: 'espera', m: ['Enciendan la chimenea: pulsen OK en la tele', 'Acendam a lareira: apertem OK na TV'] });
      else if (T.esc === union || T.esc === menu) { if (T.J[0] && T.J[1]) { if (T.esc === menu) menu.entra(); else setTimeout(() => T.va(menu), 1500); } else union.entra(); }
      else if (T.vista[i]) T.ver(i, T.vista[i]);
      return;
    }
    if (d.a === 'inv' && i < 0) { T.X = T.X.filter(x => performance.now() - x.visto < 60000 || (T.esc && T.esc.msgX)); if (T.X.length < 4) { T.X.push(Object.assign({ cid: cid, visto: performance.now() }, limpiaInv(d))); T.verX(T.X.length - 1, ESPERAX); S.une(); } return; }
    if (d.a === 'toma' && i < 0 && T.J[d.i] && performance.now() - T.J[d.i].visto > 12000) { T.J[d.i].cid = cid; T.J[d.i].visto = performance.now(); T.ver(d.i, T.vista[d.i] || { v: 'espera', m: TX.mira }); T.guarda(); return; }
    if (i < 0) { libre(cid); return; }
    if (d.a === 'salir') { if (T.esc !== menu && T.esc !== union && T.esc !== portada) { S.toque(); T.va(menu); } return; }
    if (d.a === 'otros') { T.J = [null, null]; T.vista = [null, null]; T.estrellas = {}; T.est = {}; T.guarda(); red.ver(cid, { v: 'perfil' }); T.va(union); return; }
    if (d.a === 'hb') return;
    if (T.esc && T.esc.msg && !prox) T.esc.msg(i, d);
  }
  const ESPERAX = { v: 'espera', m: ['¡Dentro! Espera a que los anfitriones abran la posada de Belén', 'Entrou! Espere os anfitriões abrirem a estalagem de Belém'] };
  const limpiaInv = d => ({ nombre: String(d.nombre || '').slice(0, 12) || 'Amigo', k: A.ESP[d.k] ? d.k : 'oso', color: A.BUFANDAS.indexOf(d.color) >= 0 ? d.color : A.BUFANDAS[3], idioma: d.idioma ? 1 : 0 });
  function libre(cid) { if (T.J[0] && T.J[1]) red.ver(cid, { v: 'llena', q: T.J.map((j, k) => ({ n: j.nombre, i: k, off: performance.now() - j.visto > 12000 })) }); else red.ver(cid, { v: 'perfil', usado: T.J.filter(Boolean).map(j => j.color) }); }
  function rapido(cid, v) { const x = T.X.find(x => x.cid === cid); if (x) { x.visto = performance.now(); return; } const i = T.J.findIndex(j => j && j.cid === cid); if (i < 0) return; T.J[i].visto = performance.now(); if (v && v.hb) return; if (T.esc && T.esc.rapido && !prox) T.esc.rapido(i, v); }

  // ---------- bucle ----------
  let ult = 0;
  function mide() { const w = innerWidth, h = innerHeight, e = Math.min(w / 1920, h / 1080), d = Math.min(window.devicePixelRatio || 1, 2); esc0 = Math.min(1, e * d) * (T.baja || 1); cv.width = Math.round(1920 * esc0); cv.height = Math.round(1080 * esc0); cv.style.width = 1920 * e + 'px'; cv.style.height = 1080 * e + 'px'; }
  function cuadro(ms) {
    requestAnimationFrame(cuadro); const bruto = (ms - ult) / 1000, dt = Math.min(.05, bruto) * (T.prisa || 1); ult = ms; T.t += dt;
    if (bruto > .034 && bruto < .5 && !document.hidden) { if (++lentos > 90 && (T.baja || 1) > .5) { T.baja = (T.baja || 1) * .75; lentos = 0; mide(); } } else lentos = Math.max(0, lentos - .5);
    g.setTransform(esc0, 0, 0, esc0, 0, 0); T.esc.pinta(g, dt); particulas(g, dt);
    // desconectados
    let y = 40; if (T.esc !== portada) T.J.forEach(j => { if (j && performance.now() - j.visto > 14000) { A.rr(g, 1340, y, 540, 78, 24, 'rgba(60,20,18,.92)'); T.bi(g, TX.sinc, 1610, y + 39, 26, '#fff', { d: { n: j.nombre } }); y += 90; } });
    if (irisDir) { iris += irisDir * dt * 3.2; if (iris >= 1) { iris = 1; irisDir = -1; cambia(); } if (iris <= 0) { iris = 0; irisDir = 0; } const r = Math.pow(1 - iris, 1.5) * 1150; g.fillStyle = '#14251f'; g.beginPath(); g.rect(0, 0, 1920, 1080); g.arc(960, 540, r, 0, 6.2832, true); g.fill(); }
  }
  NV.iniciaTV = function () {
    document.body.className = 'tv'; cv = document.createElement('canvas'); cv.id = 'tele'; document.getElementById('app').appendChild(cv); g = cv.getContext('2d', { alpha: false });
    let v = null; try { v = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {}
    const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ'; T.codigo = '';
    if (v && v.c && Date.now() - v.f < 432e5) { T.codigo = v.c; T.J = (v.J || [null, null]).map(j => j && Object.assign(j, { visto: performance.now() })); T.estrellas = v.e || {}; T.est = v.est || {}; T.usadas = v.us || {}; }
    else for (let i = 0; i < 4; i++) T.codigo += ABC[Math.floor(Math.random() * ABC.length)];
    T.J = [T.J[0] || null, T.J[1] || null];
    const cfg = window.BINGO_CONFIG || {}; const pub = cfg.publicUrl && /localhost|127\.0/.test(location.hostname) ? cfg.publicUrl + 'natal/' : location.href.replace(/[?#].*$/, '').replace(/index\.html$/, ''); T.link = pub + '#' + T.codigo; T.base = pub;
    red = T.red = NV.abreTV(T.codigo, { evento: evento, rapido: rapido }); T.guarda();
    T.esc = portada; mide(); addEventListener('resize', mide);
    addEventListener('click', arranca); addEventListener('keydown', e => { if (e.key === 'm' || e.key === 'M') S.callar(); else if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } else if (e.key === 'Escape' || e.key === 'Tab') return; else arranca(); });
    const despierta = () => { try { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) {} }; despierta(); document.addEventListener('visibilitychange', despierta);
    document.fonts && document.fonts.load && Promise.all([document.fonts.load('700 40px Grandstander'), document.fonts.load('700 40px Caveat')]).catch(() => {});
    requestAnimationFrame(cuadro);
  };
})();
