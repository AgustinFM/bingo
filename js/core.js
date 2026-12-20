// Reglas del juego y utilidades compartidas por las tres vistas (celular, pantalla grande, anfitrión).
(function () {
  'use strict';
  var BG = window.BG = window.BG || {};
  var Net = BG.Net;

  // ---------- pequeñas utilidades ----------
  BG.esc = function (s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  BG.norm = function (s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/\s+/g, ' ').trim();
  };
  BG.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  BG.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  BG.range = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; };
  BG.hash = function (str) {         // huella corta (cyrb53); solo para no guardar el PIN del anfitrión a la vista
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  };
  BG.newId = function () {
    var s = 'p';
    for (var i = 0; i < 9; i++) s += 'abcdefghijklmnopqrstuvwxyz0123456789'.charAt(Math.floor(Math.random() * 36));
    return s;
  };

  // ---------- memoria de este aparato ----------
  var memStore = {};
  BG.store = {
    get: function (k, d) {
      if (k in memStore) return memStore[k];
      if (Net.demo) return d;
      try {
        var v = localStorage.getItem('bingo.' + Net.room + '.' + k);
        return v === null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set: function (k, v) {
      if (v === null || v === undefined) delete memStore[k]; else memStore[k] = v;
      if (Net.demo) return;
      try {
        if (v === null || v === undefined) localStorage.removeItem('bingo.' + Net.room + '.' + k);
        else localStorage.setItem('bingo.' + Net.room + '.' + k, JSON.stringify(v));
      } catch (e) { /* sin almacenamiento: se queda en memoria */ }
    },
    dump: function () { return JSON.parse(JSON.stringify(memStore)); },
    load: function (o) { memStore = o || {}; }
  };

  // ---------- lectura del estado ----------
  BG.meta = function () { return Net.state.meta || {}; };
  BG.phase = function () { return BG.meta().phase || 'lobby'; };
  BG.pmap = function () { return Net.state.players || {}; };
  BG.player = function (pid) {
    var p = BG.pmap()[pid];
    if (!p || !p.name) return null;
    return { id: pid, name: String(p.name), guess: p.guess === 'o' ? 'o' : 'a', fact: String(p.fact || ''), pin: String(p.pin || ''), at: p.at || 0 };
  };
  BG.players = function () {
    var m = BG.pmap(), out = [];
    for (var id in m) { var p = BG.player(id); if (p) out.push(p); }
    out.sort(function (a, b) { return (a.at - b.at) || (a.id < b.id ? -1 : 1); });
    return out;
  };
  BG.size = function () { return BG.meta().size === 4 ? 4 : 3; };
  BG.cells = function () { var s = BG.size(); return s * s; };
  BG.sigsOf = function (pid) { return (Net.state.sigs || {})[pid] || {}; };
  BG.sigAt = function (pid, idx) { var s = BG.sigsOf(pid)['c' + idx]; return s && s.by ? s : null; };
  BG.count = function (pid) {
    var s = BG.sigsOf(pid), n = 0, c = BG.cells();
    for (var k in s) { if (+k.slice(1) < c && s[k] && s[k].by) n++; }
    return n;
  };
  BG.total = function () {
    var ps = BG.players(), t = 0;
    for (var i = 0; i < ps.length; i++) t += BG.count(ps[i].id);
    return t;
  };
  BG.pct = function () { return BG.clamp(+BG.meta().pct || 60, 10, 100); };
  BG.goal = function () { return Math.max(1, Math.ceil(BG.players().length * BG.cells() * BG.pct() / 100)); };
  BG.progress = function () {
    var ph = BG.phase();
    if (ph === 'lobby') return 0;
    if (ph === 'done') return 1;
    return Math.min(1, BG.total() / BG.goal());
  };
  // Cuántas frases puede firmar una misma persona en un cartón. Lo normal es UNA: así cada casilla obliga a
  // hablar con alguien distinto. En automático solo sube cuando hay tan poca gente que no alcanzaría para llenar.
  // (No cuentan las casillas con firmante fijo: la pareja y "¿quién lo escribió?"; tampoco el bonus.)
  BG.autoLimit = function () {
    var n = BG.players().length;
    return Math.max(1, Math.ceil((BG.cells() - 2) / Math.max(1, n - 1)));
  };
  BG.limit = function () {
    var m = +BG.meta().limit || 0;
    return m > 0 ? m : BG.autoLimit();
  };
  // Ritmo del texto de la cigüeña en la revelación: 1 = normal; menos = más calmado; más = más rápido.
  BG.pace = function () { var p = +BG.meta().pace; return p >= 0.5 && p <= 2 ? p : 1; };
  // Ambiente navideño: encendido salvo que los papás lo apaguen.
  BG.xmas = function () { return BG.meta().xmas !== 0 && BG.meta().xmas !== '0'; };
  // Versículos de la revelación: "português | español | referencia". Sin guardar = los de ejemplo; vacío = ninguno.
  BG.verse = function (which) {
    var raw = BG.meta()[which === 2 ? 'v2' : 'v1'];
    var d = BG.VERSES[which === 2 ? 1 : 0];
    if (raw === undefined || raw === null) return { pt: d[0], es: d[1], ref: d[2] };
    var cut = String(raw).split('|').map(function (x) { return x.replace(/\s+/g, ' ').trim(); });
    if (!cut[0] && !cut[1]) return null;
    return { pt: (cut[0] || cut[1]).slice(0, 170), es: (cut[1] || cut[0]).slice(0, 170), ref: (cut[2] || '').slice(0, 40) };
  };
  BG.verseText = function (which) {
    var raw = BG.meta()[which === 2 ? 'v2' : 'v1'];
    return raw === undefined || raw === null ? BG.VERSES[which === 2 ? 1 : 0].join(' | ') : String(raw);
  };
  // La palabra secreta se va descifrando: una letra en cada umbral; la última solo en la revelación.
  BG.WORD = ['M', 'E', 'N', 'I', 'N'];
  BG.LETTER_AT = [0.15, 0.30, 0.45, 0.60, 0.80];
  BG.lettersOpen = function (p) {
    var n = 0;
    for (var i = 0; i < BG.LETTER_AT.length; i++) if (p >= BG.LETTER_AT[i] - 1e-9) n++;
    return n;
  };
  BG.votes = function () {
    var ps = BG.players(), o = 0, a = 0;
    for (var i = 0; i < ps.length; i++) { if (ps[i].guess === 'o') o++; else a++; }
    return { o: o, a: a };
  };
  BG.ranking = function () {
    var ps = BG.players(), c = BG.cells();
    var rows = ps.map(function (p) { return { id: p.id, name: p.name, guess: p.guess, n: BG.count(p.id), full: BG.count(p.id) >= c }; });
    rows.sort(function (x, y) { return (y.n - x.n) || (BG.norm(x.name) < BG.norm(y.name) ? -1 : 1); });
    return rows;
  };

  // ---------- frases ----------
  BG.parseStmts = function (text) {
    var out = [], seen = {};
    String(text || '').split(/\r?\n/).forEach(function (line) {
      line = line.trim();
      if (!line || line.charAt(0) === '#') return;
      var f = '';                                   // '*' = frase-puente, '!' = bonus que marca uno mismo
      if (line.charAt(0) === '*' || line.charAt(0) === '!') { f = line.charAt(0); line = line.slice(1).trim(); }
      var cut = line.split('|');
      var pt = cut[0].trim(), es = (cut[1] || '').trim() || pt;
      if (!pt) pt = es;
      var key = BG.norm(pt);
      if (!pt || seen[key]) return;
      seen[key] = 1;
      out.push({ pt: pt.slice(0, 90), es: es.slice(0, 90), f: f });
    });
    return out;
  };
  BG.stmtCount = function (text) {
    var n = { gen: 0, br: 0, bo: 0 };
    BG.parseStmts(text).forEach(function (s) { n[s.f === '*' ? 'br' : (s.f === '!' ? 'bo' : 'gen')]++; });
    return n;
  };
  BG.defaultStmtText = function () { return BG.DEFAULT_STMTS.join('\n'); };
  // Las frases del anfitrión; si son muy pocas para llenar un cartón, se completan con las de ejemplo.
  BG.stmts = function (size) {
    var saved = String(BG.meta().stx || '').trim();
    var mine = BG.parseStmts(saved || BG.defaultStmtText());
    var need = (size || BG.size()) * (size || BG.size());
    var gen = mine.filter(function (s) { return !s.f; }).length;
    if (gen >= need) return mine;
    var seen = {};
    mine.forEach(function (s) { seen[BG.norm(s.pt)] = 1; });
    BG.shuffle(BG.parseStmts(BG.defaultStmtText())).forEach(function (s) {
      if (!s.f && gen < Math.max(need, 12) && !seen[BG.norm(s.pt)]) { mine.push(s); gen++; }
    });
    return mine;
  };
  // El texto del bonus, para avisarlo en la pantalla grande (ella no ve los cartones).
  BG.bonusText = function () {
    var bo = BG.stmts().filter(function (s) { return s.f === '!'; });
    return bo.length === 1 ? bo[0].pt : '';
  };

  // ---------- cartones ----------
  var PAIR_AT = { 3: 4, 4: 5 };      // casilla de "encuentra a tu pareja"
  var FACTS = { 3: 2, 4: 3 };        // cuántas casillas de "¿quién escribió esto?"
  var BRIDGES = { 3: 2, 4: 3 };      // cuántas frases-puente (mezclan grupos)
  var BONUS = { 3: 1, 4: 2 };        // cuántos bonus (los marca la propia persona)

  // Elige n frases de una lista, primero las que menos han salido en otros cartones.
  function pick(list, n, suse) {
    var order = BG.shuffle(list).sort(function (x, y) { return (suse[x.pt] || 0) - (suse[y.pt] || 0); });
    var out = order.slice(0, Math.max(0, n));
    out.forEach(function (s) { suse[s.pt] = (suse[s.pt] || 0) + 1; });
    return out;
  }

  function buildBoard(pid, size, pairInfo, authors, use, stmts, suse) {
    var cells = size * size;
    var cand = authors.filter(function (a) { return a.id !== pid && (!pairInfo || pairInfo.pp.indexOf(a.id) < 0); });
    cand = BG.shuffle(cand).sort(function (x, y) { return (use[x.id] || 0) - (use[y.id] || 0); }).slice(0, FACTS[size]);
    cand.forEach(function (a) { use[a.id] = (use[a.id] || 0) + 1; });
    var rest = cand.map(function (a) { return { k: 'f', a: a.id, x: a.fact }; });
    pick(stmts.filter(function (s) { return s.f === '!'; }), BONUS[size], suse).forEach(function (s) {
      rest.push({ k: 'b', pt: s.pt, es: s.es });
    });
    pick(stmts.filter(function (s) { return s.f === '*'; }), BRIDGES[size], suse).forEach(function (s) {
      rest.push({ k: 's', pt: s.pt, es: s.es, br: 1 });
    });
    var gen = stmts.filter(function (s) { return !s.f; });
    var need = cells - rest.length - (pairInfo ? 1 : 0);
    var got = pick(gen, need, suse);
    for (var i = 0; got.length && got.length < need; i++) got.push(got[i]);      // lista muy corta: se repite
    got.forEach(function (s) { rest.push({ k: 's', pt: s.pt, es: s.es }); });
    rest = BG.shuffle(rest);
    var c = [];
    for (var q = 0; q < cells; q++) c.push(pairInfo && q === PAIR_AT[size] ? { k: 'p' } : (rest.shift() || { k: 's', pt: '★', es: '★' }));
    return {
      v: 2, z: size, c: c,
      g: pairInfo ? pairInfo.g : -1, t: pairInfo ? pairInfo.t : -1, wi: pairInfo ? pairInfo.wi : 0, pp: pairInfo ? pairInfo.pp : []
    };
  }

  function authorsOf(players) {
    return players.filter(function (p) { return p.fact && p.fact.trim(); }).map(function (p) { return { id: p.id, fact: p.fact.trim().slice(0, 80) }; });
  }

  // El anfitrión arma todos los cartones de una vez al empezar.
  BG.makeBoards = function (players, size, stmts) {
    var ids = BG.shuffle(players.map(function (p) { return p.id; }));
    var groups = [];
    if (ids.length >= 2) {
      for (var i = 0; i < ids.length; i += 2) groups.push(ids.slice(i, i + 2));
      if (groups[groups.length - 1].length === 1) groups[groups.length - 2].push(groups.pop()[0]);
    }
    var tri = BG.shuffle(BG.range(BG.TRIPLES.length));
    var info = {};
    groups.forEach(function (g, gi) {
      g.forEach(function (pid, wi) {
        info[pid] = { g: gi, t: tri[gi % tri.length], wi: wi, pp: g.filter(function (x) { return x !== pid; }) };
      });
    });
    var authors = authorsOf(players), use = {}, suse = {}, out = {};
    ids.forEach(function (pid) { out[pid] = buildBoard(pid, size, info[pid] || null, authors, use, stmts, suse); });
    return out;
  };

  // Quien llega con el juego empezado arma el suyo; si hay una pareja de dos, se suma como tercera palabra.
  BG.makeLateBoard = function (pid, size, stmts, allBoards) {
    var members = {}, tOf = {};
    for (var id in (allBoards || {})) {
      var b = BG.parseBoard(allBoards[id]);
      if (!b || b.g < 0 || !BG.player(id) || id === pid) continue;
      (members[b.g] = members[b.g] || []).push(id);
      tOf[b.g] = b.t;
    }
    var open = [];
    for (var g in members) if (members[g].length === 2) open.push(g);
    var info = null;
    if (open.length) {
      var pick = open[Math.floor(Math.random() * open.length)];
      info = { g: +pick, t: tOf[pick], wi: 2, pp: members[pick].slice() };
    }
    var players = BG.players().filter(function (p) { return p.id !== pid; });
    return buildBoard(pid, size, info, authorsOf(players), {}, stmts, {});
  };

  BG.parseBoard = function (raw) {
    var b = raw;
    if (typeof raw === 'string') { try { b = JSON.parse(raw); } catch (e) { return null; } }
    if (!b || !b.c || !b.c.length) return null;
    if (!b.pp) b.pp = [];
    return b;
  };

  // Palabra propia y palabras que hay que encontrar: [emoji, português, español]
  BG.myWord = function (board) {
    if (!board || board.t < 0 || !BG.TRIPLES[board.t]) return null;
    return BG.TRIPLES[board.t][board.wi] || null;
  };
  BG.targetWords = function (board) {
    if (!board || board.t < 0 || !BG.TRIPLES[board.t]) return [];
    return [0, 1, 2].filter(function (i) { return i !== board.wi; }).slice(0, Math.max(1, board.pp.length)).map(function (i) { return BG.TRIPLES[board.t][i]; });
  };

  // Quién puede firmar una casilla: null = cualquiera (menos el dueño).
  BG.required = function (board, cell) {
    if (!cell) return null;
    if (cell.k === 'f') return BG.player(cell.a) ? [cell.a] : null;
    if (cell.k === 'p') {
      var live = (board.pp || []).filter(function (id) { return !!BG.player(id); });
      return live.length ? live : null;
    }
    return null;
  };

  BG.findByPin = function (pin) {
    var ps = BG.players();
    for (var i = 0; i < ps.length; i++) if (ps[i].pin === String(pin)) return ps[i];
    return null;
  };

  // ¿Puede esta persona (por su código) firmar esta casilla del cartón de ownerPid?
  BG.checkSign = function (ownerPid, board, idx, pin) {
    var signer = BG.findByPin(pin);
    if (!signer) return { err: 'e_code' };
    if (signer.id === ownerPid) return { err: 'e_self' };
    var cell = board.c[idx];
    if (cell && cell.k === 'b') return { err: 'e_bonus', signer: signer };       // el bonus lo marca el dueño
    var req = BG.required(board, cell);
    if (req) {
      if (req.indexOf(signer.id) < 0) return { err: cell.k === 'f' ? 'e_fact' : 'e_pair', signer: signer };
      return { ok: true, signer: signer };
    }
    var sigs = BG.sigsOf(ownerPid), n = 0, lim = BG.limit();
    for (var k in sigs) {
      var i = +k.slice(1);
      if (i === idx || !sigs[k] || sigs[k].by !== signer.id) continue;
      if (board.c[i] && board.c[i].k !== 'b' && !BG.required(board, board.c[i])) n++;
    }
    if (n >= lim) return { err: lim === 1 ? 'e_limit1' : 'e_limit', signer: signer, n: n, lim: lim };
    return { ok: true, signer: signer };
  };
  // Quiénes ya gastaron su firma en este cartón (para no volver a pedírsela).
  BG.usedSigners = function (ownerPid, board) {
    var sigs = BG.sigsOf(ownerPid), cnt = {}, out = [], lim = BG.limit();
    for (var k in sigs) {
      var i = +k.slice(1), c = board.c[i];
      if (!c || !sigs[k] || !sigs[k].by || c.k === 'b' || BG.required(board, c)) continue;
      cnt[sigs[k].by] = (cnt[sigs[k].by] || 0) + 1;
    }
    for (var id in cnt) { var p = BG.player(id); if (p && cnt[id] >= lim) out.push(p.name); }
    return out.sort(function (a, b) { return BG.norm(a) < BG.norm(b) ? -1 : 1; });
  };

  // Líneas completas (filas, columnas y diagonales) de un cartón.
  BG.linesDone = function (pid) {
    var z = BG.size(), done = 0, i, j, ok;
    var has = function (idx) { return !!BG.sigAt(pid, idx); };
    for (i = 0; i < z; i++) {
      ok = true; for (j = 0; j < z; j++) if (!has(i * z + j)) ok = false; if (ok) done++;
      ok = true; for (j = 0; j < z; j++) if (!has(j * z + i)) ok = false; if (ok) done++;
    }
    ok = true; for (i = 0; i < z; i++) if (!has(i * z + i)) ok = false; if (ok) done++;
    ok = true; for (i = 0; i < z; i++) if (!has(i * z + (z - 1 - i))) ok = false; if (ok) done++;
    return done;
  };

  // Código de 3 cifras que nadie más tenga.
  BG.freshPin = function () {
    var used = {}, ps = BG.players(), i;
    for (i = 0; i < ps.length; i++) used[ps[i].pin] = 1;
    for (i = 0; i < 400; i++) {
      var pin = String(100 + Math.floor(Math.random() * 900));
      if (!used[pin]) return pin;
    }
    return String(100 + Math.floor(Math.random() * 900));
  };

  // ---------- dibujitos compartidos ----------
  // Corazón de pixeles (el mismo del video), sin depender de emojis.
  BG.heart = function (cls) {
    return '<svg class="hrt ' + (cls || '') + '" viewBox="0 0 7 6" aria-hidden="true" shape-rendering="crispEdges">' +
      '<path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" fill="currentColor"/></svg>';
  };

  BG.qrSvg = function (text) {
    try {
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      var n = qr.getModuleCount(), d = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + (c + 2) + ' ' + (r + 2) + 'h1v1h-1z';
      return '<svg class="qr" viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="QR">' +
        '<rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#0e061e"/></svg>';
    } catch (e) {
      return '';
    }
  };

  // Pantalla de espera mientras llega la primera copia de la base; si tarda, dice por qué.
  var bootAt = Date.now();
  BG.loadingHTML = function () {
    var slow = Date.now() - bootAt > 9000, err = Net.lastError;
    var h = '<div class="scr center"><div class="spin"></div><p>' + BG.t('loading') + '</p>';
    if (err || slow) h += '<p class="err tac">' + BG.esc(BG.t(err ? 'load_err' : 'load_slow', { e: err })) + '</p>';
    return h + '</div>';
  };
  BG.loadingKey = function () { return 'load:' + BG.lang + ':' + (Net.lastError || '') + ':' + (Date.now() - bootAt > 9000); };

  // En el ensayo no hay link real: la tele y el panel muestran un texto de relleno.
  BG.DEMO_URL = 'https://seu-link-aparece-aqui/';
  BG.guestUrl = function () {
    if (Net.demo) return BG.DEMO_URL;
    var u = (window.BINGO_CONFIG && window.BINGO_CONFIG.publicUrl) || '';
    if (!u) u = location.href.split('#')[0].split('?')[0];
    return u;
  };
})();
