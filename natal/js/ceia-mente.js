// Reglas de «La cena de Porto»: cooperativo por turnos. Sin dibujo, para poder probarlo solo.
(function (raiz) {
  'use strict';
  const M = {};
  // barrios de Porto y Gaia (posición en la tele) y por dónde se camina
  M.B = [['Ribeira', 960, 700], ['Sé', 1130, 560], ['Baixa', 930, 430], ['Cedofeita', 700, 330], ['Boavista', 440, 400], ['Foz', 190, 590], ['Massarelos', 590, 590], ['Bonfim', 1330, 420], ['Campanhã', 1610, 520], ['Gaia', 830, 890], ['Paranhos', 1080, 250]];
  M.V = [[0, 1], [0, 2], [0, 6], [0, 9], [1, 2], [1, 7], [2, 3], [2, 10], [3, 4], [3, 6], [4, 5], [4, 6], [5, 6], [7, 8], [7, 10], [1, 8], [6, 9]];
  M.vec = b => M.V.filter(v => v[0] === b || v[1] === b).map(v => (v[0] === b ? v[1] : v[0]));
  M.PL = [{ n: ['Caldo verde', 'Caldo verde'], r: ['couve', 'batata', 'chourico'] }, { n: ['Bacalhau de Nochebuena', 'Bacalhau da consoada'], r: ['bacalhau', 'batata', 'azeite'] }, { n: ['Rabanadas', 'Rabanadas'], r: ['pao', 'leite', 'canela'] }, { n: ['Aletria', 'Aletria'], r: ['leite', 'canela', 'massa'] }];
  M.INS = ['couve', 'batata', 'chourico', 'bacalhau', 'azeite', 'pao', 'leite', 'canela', 'massa'];
  const bar = (a, z) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(z() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  M.crea = function (z, dif) {
    z = z || Math.random; const cant = { couve: 2, batata: 4, chourico: 2, bacalhau: 2, azeite: 2, pao: 2, leite: 4, canela: 4, massa: 2 }; let m = []; M.INS.forEach(i => { for (let k = 0; k < cant[i]; k++) m.push(i); }); m = bar(m, z);
    const S = { z, frio: M.B.map(() => 0), pos: [0, 0], mano: [m.splice(0, 2), m.splice(0, 2)], hechos: [], hielo: 0, turno: 0, ac: 4, vel: dif ? 3 : 2, tope: dif ? 4 : 3, sale: [], ev: [], fin: null, tot: 0 };
    // tres ventiscas repartidas en el mazo
    const t = Math.ceil(m.length / 3); S.mazo = []; for (let k = 0; k < 3; k++) S.mazo = S.mazo.concat(bar(m.slice(k * t, (k + 1) * t).concat(['ventisca']), z)); S.bar = bar(M.B.map((b, i) => i), z); S.usa = [];
    [2, 2, 1, 1, 1].forEach(n => { const b = S.bar.shift(); S.usa.push(b); S.frio[b] = n; }); return S;
  };
  M.enfria = function (S, b, ya) { ya = ya || []; if (ya.indexOf(b) >= 0) return; if (S.frio[b] < 3) { S.frio[b]++; S.ev.push({ k: 'frio', b }); return; } ya.push(b); S.hielo++; S.ev.push({ k: 'hielo', b }); M.vec(b).forEach(x => M.enfria(S, x, ya)); };
  // jugador 0: cocina con un ingrediente menos. jugador 1: camina dos barrios con una acción.
  M.llega = function (S, i) { const v = M.vec(S.pos[i]); if (i === 0) return v; const r = v.slice(); v.forEach(x => M.vec(x).forEach(y => { if (r.indexOf(y) < 0 && y !== S.pos[i]) r.push(y); })); return r; };
  M.falta = function (S, i, k) { const m = S.mano[i].slice(); return M.PL[k].r.filter(x => { const p = m.indexOf(x); if (p >= 0) { m.splice(p, 1); return false; } return true; }); };
  M.puede = function (S, i) { const o = 1 - i, r = []; if (S.fin || i !== S.turno || S.ac <= 0) return r; M.llega(S, i).forEach(b => r.push({ a: 'ir', b })); if (S.frio[S.pos[i]] > 0) r.push({ a: 'calor' }); if (S.pos[i] === S.pos[o]) { S.mano[i].forEach((c, k) => { if (S.mano[i].indexOf(c) === k) r.push({ a: 'da', c }); }); S.mano[o].forEach((c, k) => { if (S.mano[o].indexOf(c) === k) r.push({ a: 'pide', c }); }); } if (S.pos[i] === 0) M.PL.forEach((p, k) => { if (S.hechos.indexOf(k) < 0 && M.falta(S, i, k).length <= (i === 0 ? 1 : 0)) r.push({ a: 'cocina', k }); }); r.push({ a: 'pasa' }); return r; };
  M.hace = function (S, i, x) {
    if (!M.puede(S, i).some(q => q.a === x.a && q.b === x.b && q.c === x.c && q.k === x.k)) return false; const o = 1 - i; S.ac--;
    if (x.a === 'ir') S.pos[i] = x.b; if (x.a === 'calor') S.frio[S.pos[i]] = Math.max(0, S.frio[S.pos[i]] - (S.hechos.length > 1 ? 2 : 1)); if (x.a === 'da') { S.mano[i].splice(S.mano[i].indexOf(x.c), 1); S.mano[o].push(x.c); } if (x.a === 'pide') { S.mano[o].splice(S.mano[o].indexOf(x.c), 1); S.mano[i].push(x.c); }
    if (x.a === 'cocina') { M.PL[x.k].r.forEach(c => { const p = S.mano[i].indexOf(c); if (p >= 0) S.mano[i].splice(p, 1); }); S.hechos.push(x.k); if (S.hechos.length >= 4) S.fin = 'bien'; } if (x.a === 'pasa') S.ac = 0; return true;
  };
  M.sobra = (S, i) => Math.max(0, S.mano[i].length - 6);
  M.tira = (S, i, c) => { const p = S.mano[i].indexOf(c); if (p < 0) return false; S.mano[i].splice(p, 1); return true; };
  M.cierra = function (S) { // al acabar las acciones: dos cartas y el frío avanza
    S.ev = []; const i = S.turno; for (let k = 0; k < 2; k++) { const c = S.mazo.shift(); if (!c) { S.fin = 'mazo'; return; } if (c === 'ventisca') { S.vel = Math.min(S.tope, S.vel + (S.vent ? 1 : 0)); S.vent = 1; const b = S.bar.pop(); if (b !== undefined) { S.ev.push({ k: 'ventisca', b }); for (let q = 0; q < 2; q++) M.enfria(S, b); S.usa.push(b); } S.bar = bar(S.usa, S.z).concat(S.bar); S.usa = []; } else { S.mano[i].push(c); S.ev.push({ k: 'carta', c, i }); } }
    for (let k = 0; k < S.vel; k++) { if (!S.bar.length) { S.bar = bar(S.usa, S.z); S.usa = []; } const b = S.bar.shift(); S.usa.push(b); M.enfria(S, b); } if (S.hielo >= 6) S.fin = 'frio'; S.turno = 1 - i; S.ac = 4;
  };
  raiz.CEIA = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? (window.NV = window.NV || {}) : {});
