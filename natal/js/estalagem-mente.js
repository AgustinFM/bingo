// La cabeza de la Posada de Belén: papeles, pistas, sospechas y votos. Sin dibujo, para poder probarla sola.
// 7 personas en la mesa, 2 trabajan para Herodes. Cada personaje virtual repasa las 21 parejas posibles de espías
// y le da peso a cada una según lo que ha visto: caminos que fallaron, votos, pistas y acusaciones.
(function (raiz) {
  'use strict';
  const M = {};
  M.TAM = [2, 3, 4, 4, 4];          // cuántos salen cada noche
  M.crea = function (n, humanos, azar) {
    azar = azar || Math.random; const pares = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) pares.push([a, b]);
    const H = humanos.length, u = azar(); let esp;
    const uno = l => l[Math.floor(azar() * l.length)], virt = [...Array(n).keys()].filter(i => humanos.indexOf(i) < 0);
    // con dos en la sala: a veces los dos son de fiar, a veces uno no, y muy de vez en cuando ninguno
    if (H === 2 && virt.length > 1) { if (u < .5) esp = [uno(humanos), uno(virt)]; else if (u < .6) esp = humanos.slice(); else { const a = uno(virt); esp = [a, uno(virt.filter(x => x !== a))]; } } else esp = uno(pares).slice();
    esp.sort((a, b) => a - b);
    const S = { n, esp, humanos, noche: 0, bien: 0, mal: 0, lider: Math.floor(azar() * n), rech: 0, hist: [], azar };
    S.es = i => esp.indexOf(i) >= 0;
    // lo que sabe todo el mundo, y la corazonada propia de cada personaje
    S.pub = pares.map(p => ({ p, w: 1 })); S.cor = [...Array(n)].map(() => [...Array(n)].map(() => .75 + azar() * .6)); S.priv = [...Array(n)].map(() => []);
    return S;
  };
  const cuenta = (p, l) => (l.indexOf(p[0]) >= 0 ? 1 : 0) + (l.indexOf(p[1]) >= 0 ? 1 : 0);
  const cumple = (c, p) => { const k = cuenta(p, c.par); return c.si ? k >= 1 : k === 0; };
  // probabilidad de que cada quien sea espía, vista por i (i = -1: vista pública)
  M.sosp = function (S, i) {
    const r = Array(S.n).fill(0); let t = 0;
    S.pub.forEach(x => { if (i >= 0 && !S.es(i) && x.p.indexOf(i) >= 0) return; let w = x.w; if (i >= 0) { w *= S.cor[i][x.p[0]] * S.cor[i][x.p[1]]; S.priv[i].forEach(c => { if (!cumple(c, x.p)) w = 0; }); } r[x.p[0]] += w; r[x.p[1]] += w; t += w; });
    return r.map(v => (t ? v / t : 2 / S.n));
  };
  M.riesgo = function (S, i, eq) { let t = 0, m = 0; S.pub.forEach(x => { if (i >= 0 && !S.es(i) && x.p.indexOf(i) >= 0) return; let w = x.w; if (i >= 0) { w *= S.cor[i][x.p[0]] * S.cor[i][x.p[1]]; S.priv[i].forEach(c => { if (!cumple(c, x.p)) w = 0; }); } t += w; if (cuenta(x.p, eq)) m += w; }); return t ? m / t : .5; };
  // una pista verdadera para quien es de fiar
  M.pista = function (S, i) { for (let k = 0; k < 40; k++) { const l = [...Array(S.n).keys()].filter(x => x !== i), a = l[Math.floor(S.azar() * l.length)], b = l.filter(x => x !== a)[Math.floor(S.azar() * (l.length - 1))], par = [a, b], h = cuenta(S.esp, par); if (k < 25 && S.priv[i].some(c => c.par.indexOf(a) >= 0 && c.par.indexOf(b) >= 0)) continue; if (h || S.azar() < .55) return { par, si: h > 0 }; } return null; };
  // una pista inventada: culpa a dos inocentes o limpia al compañero
  M.falsa = function (S, i) { const o = S.esp.find(x => x !== i), lim = [...Array(S.n).keys()].filter(x => !S.es(x)), a = lim[Math.floor(S.azar() * lim.length)], b = lim.filter(x => x !== a)[Math.floor(S.azar() * (lim.length - 1))]; return S.azar() < .6 ? { par: [a, b], si: true } : { par: [o, a], si: false }; };
  M.dice = function (S, i, c) { S.pub.forEach(x => { x.w *= x.p.indexOf(i) >= 0 ? .5 : cumple(c, x.p) ? 1 : .06; }); };
  M.acusa = function (S, i, a) { S.pub.forEach(x => { const ei = x.p.indexOf(i) >= 0, ea = x.p.indexOf(a) >= 0; if (!ei && ea) x.w *= 1.25; if (ei && ea) x.w *= .7; }); };
  M.equipo = function (S, i) {
    const n = M.TAM[S.noche], s = M.sosp(S, S.es(i) ? -1 : i), l = [...Array(S.n).keys()].filter(x => x !== i).sort((a, b) => (s[a] - s[b]) + (S.azar() - .5) * .06), eq = [i];
    if (S.es(i)) { const o = S.esp.find(x => x !== i); l.filter(x => x !== o).slice(0, n - 1).forEach(x => eq.push(x)); } else l.slice(0, n - 1).forEach(x => eq.push(x));
    return eq;
  };
  M.vota = function (S, i, eq) {
    if (S.es(i)) { const k = cuenta(S.esp, eq); return k === 1 || (k === 2 && S.azar() < .7) ? true : S.azar() < (S.bien === 2 ? .12 : .5); }
    const r = M.riesgo(S, i, eq), base = [.62, .6, .55, .58, .5][S.noche]; if (S.bien === 2 && r > .5) return S.azar() < .3; return r < base || S.azar() < .22;
  };
  M.votos = function (S, eq, v) { S.pub.forEach(x => { x.p.forEach(e => { if (cuenta(x.p, eq)) x.w *= v[e] ? 1.12 : .88; else x.w *= v[e] ? .92 : 1.06; }); }); };
  // ¿el espía i estorba en este camino?
  M.estorba = function (S, i, eq) { const otro = S.esp.find(x => x !== i); if (eq.indexOf(otro) >= 0 && i > otro && S.humanos.indexOf(otro) < 0) return false; if (S.bien === 2 || S.mal === 1) return true; return S.azar() < [.62, .85, .92, 1, 1][S.noche]; };
  M.camino = function (S, eq, s) { S.pub.forEach(x => { const k = cuenta(x.p, eq); x.w *= s > k ? 0 : k === 0 ? 1 : s === 0 ? (k === 1 ? .28 : .16) : s === 1 ? (k === 1 ? .72 : .6) : .24; }); const ok = s === 0; S[ok ? 'bien' : 'mal']++; S.hist.push({ eq, s }); S.noche++; S.rech = 0; S.lider = (S.lider + 1) % S.n; return ok; };
  M.acabo = S => (S.bien >= 3 ? 'bien' : S.mal >= 2 ? 'mal' : null);
  raiz.ESTALAGEM = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? (window.NV = window.NV || {}) : {});
