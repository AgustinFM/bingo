// Conexión con la base de datos.
// - Juego real: Firebase Realtime Database por REST (lecturas en vivo con EventSource y, si falla, consultas cada 2.5 s).
// - Ensayo (config.js sin "db"): todo vive en la memoria de esta página.
// La app solo ve cuatro cosas: Net.state (copia local de <sala>/pub), set, update, remove y get.
(function () {
  'use strict';
  var BG = window.BG = window.BG || {};
  var Net = BG.Net = {};

  Net.SV = { '.sv': 'timestamp' };   // "la hora del servidor"
  Net.state = {};                    // copia local de <sala>/pub
  Net.status = 'connecting';         // connecting | live | polling | offline | demo
  Net.loaded = false;                // ya llegó la primera copia
  Net.demo = false;
  Net.lastError = '';                // último error serio (por ejemplo, reglas de la base mal puestas)

  var base = '';
  var subs = [];
  var mem = null;                    // árbol completo en modo ensayo
  var queue = [], busy = false, writeFails = 0, viaPost = false;
  var es = null, sseLive = false, sseFails = 0, sseOpenedAt = 0, lastEvent = 0;
  var pollTimer = null, pollFails = 0, lastPollText = '', lastReadOk = 0, lastResync = 0, lastWriteDone = 0;
  var notifyQueued = false;

  // ---------- árbol ----------
  function parts(path) { return String(path || '').split('/').filter(Boolean); }

  function resolve(v) {              // copia limpia: sin null ni objetos vacíos; .sv → hora local
    if (v === null || v === undefined) return null;
    if (typeof v !== 'object') return v;
    if (v['.sv'] === 'timestamp') return Date.now();
    var out = {}, n = 0;
    for (var k in v) {
      if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
      var c = resolve(v[k]);
      if (c !== null) { out[k] = c; n++; }
    }
    return n ? out : null;
  }

  function getAt(root, ps) {
    var n = root;
    for (var i = 0; i < ps.length; i++) {
      if (!n || typeof n !== 'object' || !(ps[i] in n)) return null;
      n = n[ps[i]];
    }
    return n === undefined ? null : n;
  }

  function setAt(root, ps, value) {  // devuelve la raíz (puede ser nueva)
    value = resolve(value);
    if (!ps.length) return (value && typeof value === 'object') ? value : {};
    var i, n;
    if (value === null) {
      var chain = [root];
      n = root;
      for (i = 0; i < ps.length - 1; i++) {
        if (!n || typeof n !== 'object' || !(ps[i] in n)) return root;
        n = n[ps[i]];
        chain.push(n);
      }
      if (n && typeof n === 'object') delete n[ps[ps.length - 1]];
      for (i = chain.length - 1; i > 0; i--) {
        if (chain[i] && typeof chain[i] === 'object' && !Object.keys(chain[i]).length) delete chain[i - 1][ps[i - 1]];
        else break;
      }
      return root;
    }
    n = root;
    for (i = 0; i < ps.length - 1; i++) {
      if (!n[ps[i]] || typeof n[ps[i]] !== 'object') n[ps[i]] = {};
      n = n[ps[i]];
    }
    n[ps[ps.length - 1]] = value;
    return root;
  }
  Net._tree = { getAt: getAt, setAt: setAt, resolve: resolve, parts: parts };

  // ---------- avisos ----------
  Net.on = function (fn) { subs.push(fn); };
  function notify() {
    if (notifyQueued) return;
    notifyQueued = true;
    setTimeout(function () {
      notifyQueued = false;
      for (var i = 0; i < subs.length; i++) {
        try { subs[i](); } catch (e) { if (window.console) console.error(e); }
      }
    }, 0);
  }
  Net.poke = notify;

  function setStatus() {
    var s;
    if (Net.demo) s = 'demo';
    else if (writeFails > 1) s = 'offline';
    else if (sseLive) s = 'live';
    else if (Net.loaded && Date.now() - lastReadOk < 12000) s = 'polling';
    else if (Net.loaded || pollFails > 2) s = 'offline';
    else s = 'connecting';
    if (s !== Net.status) { Net.status = s; notify(); }
  }

  // ---------- aplicar una escritura a la copia local ----------
  function entries(op) {
    var list = [];
    if (op.m === 'patch') {
      for (var k in op.v) if (Object.prototype.hasOwnProperty.call(op.v, k)) list.push([op.p.concat(parts(k)), op.v[k]]);
    } else {
      list.push([op.p, op.v]);
    }
    return list;
  }

  function applyLocal(op) {
    var list = entries(op), touched = false;
    for (var i = 0; i < list.length; i++) {
      var ps = list[i][0], v = list[i][1];
      if (mem) { mem = setAt(mem, ps, v); touched = true; continue; }
      if (ps[0] === 'pub') { Net.state = setAt(Net.state, ps.slice(1), v); touched = true; }
      else if (!ps.length) { var r = resolve(v); Net.state = (r && r.pub) || {}; touched = true; }
    }
    if (mem) Net.state = mem.pub || {};
    return touched;
  }

  // ---------- escrituras ----------
  function write(m, path, value) {
    var op = { m: m, p: parts(path), v: value === undefined ? null : value };
    if (applyLocal(op)) notify();
    if (Net.demo) return;
    queue.push(op);
    pump();
  }
  Net.set = function (path, value) { write('put', path, value); };
  Net.update = function (path, obj) { write('patch', path, obj); };
  Net.remove = function (path) { write('put', path, null); };
  Net.pending = function () { return queue.length; };

  function url(ps) { return base + (ps.length ? '/' + ps.map(encodeURIComponent).join('/') : '') + '.json'; }

  function request(u, init) {
    init = init || {};
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    if (ctl) init.signal = ctl.signal;
    return fetch(u, init).then(function (r) {
      if (timer) clearTimeout(timer);
      return r;
    }, function (e) {
      if (timer) clearTimeout(timer);
      throw e;
    });
  }

  function pump() {
    if (busy || !queue.length) return;
    busy = true;
    var op = queue[0];
    var method = op.m === 'patch' ? 'PATCH' : (op.v === null ? 'DELETE' : 'PUT');
    var init = { method: method }, u = url(op.p) + '?print=' + (method === 'DELETE' ? 'pretty' : 'silent');
    if (method !== 'DELETE') init.body = JSON.stringify(op.v);
    // Plan B documentado por Firebase para navegadores o redes que no dejan pasar PUT/PATCH/DELETE:
    // un POST normal que dice qué método quería ser.
    if (viaPost) { init.method = 'POST'; u += '&x-http-method-override=' + method; if (!init.body) init.body = 'null'; }
    request(u, init).then(function (r) {
      busy = false;
      lastWriteDone = Date.now();
      if (r.ok) {
        queue.shift(); writeFails = 0; Net.lastError = '';
      } else if (r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429) {
        // La base rechazó la escritura (casi siempre: reglas sin permiso). Reintentar no sirve.
        queue.shift();
        Net.lastError = 'HTTP ' + r.status;
        notify();
      } else {
        throw new Error('HTTP ' + r.status);
      }
      setStatus();
      pump();
    }).catch(function () {
      busy = false;
      writeFails++;
      viaPost = !viaPost;              // la próxima vez prueba por el otro camino
      setStatus();
      setTimeout(pump, Math.min(8000, 400 * Math.pow(2, Math.min(writeFails, 5))));
    });
  }

  // ---------- lecturas sueltas (cartones) ----------
  Net.get = function (path) {
    var ps = parts(path);
    if (Net.demo) {
      var v = getAt(mem, ps);
      return Promise.resolve(v === null ? null : JSON.parse(JSON.stringify(v)));
    }
    return request(url(ps)).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  };

  // ---------- lectura en vivo ----------
  function reapplyQueue() { for (var i = 0; i < queue.length; i++) applyLocal(queue[i]); }

  function gotData() {
    Net.loaded = true;
    lastReadOk = Date.now();
    setStatus();
  }

  function onEvent(kind, raw) {
    lastEvent = Date.now();
    var msg;
    try { msg = JSON.parse(raw); } catch (e) { return; }
    if (!msg) return;
    var ps = parts(msg.path);
    if (kind === 'put') {
      Net.state = setAt(Net.state, ps, msg.data);
      if (!ps.length) reapplyQueue();
    } else if (msg.data && typeof msg.data === 'object') {
      for (var k in msg.data) {
        if (Object.prototype.hasOwnProperty.call(msg.data, k)) Net.state = setAt(Net.state, ps.concat(parts(k)), msg.data[k]);
      }
    }
    if (!sseLive) { sseLive = true; stopPolling(); }
    gotData();
    notify();
  }

  function closeStream() {
    if (es) { try { es.close(); } catch (e) { /* ya estaba cerrado */ } }
    es = null;
    sseLive = false;
  }

  function sseFailed() {
    sseFails++;
    closeStream();
    startPolling();
    setStatus();
  }

  function openStream() {
    closeStream();
    if (!window.EventSource || sseFails >= 3) { startPolling(); return; }
    sseOpenedAt = lastEvent = Date.now();
    try { es = new EventSource(url(['pub'])); } catch (e) { sseFailed(); return; }
    var mine = es;
    es.addEventListener('put', function (e) { if (es === mine) onEvent('put', e.data); });
    es.addEventListener('patch', function (e) { if (es === mine) onEvent('patch', e.data); });
    es.addEventListener('keep-alive', function () { lastEvent = Date.now(); lastReadOk = Date.now(); });
    es.addEventListener('cancel', function () { if (es === mine) { Net.lastError = 'cancel'; sseFailed(); } });
    es.addEventListener('auth_revoked', function () { if (es === mine) { Net.lastError = 'auth'; sseFailed(); } });
    es.onerror = function () {
      if (es !== mine) return;
      if (mine.readyState === 2) sseFailed();          // cerrado del todo: el navegador ya no reintenta
      else if (sseLive) { sseLive = false; startPolling(); setStatus(); }   // reconectando: mientras, consultas
    };
  }

  function poll() {
    var sentAt = Date.now();
    return request(url(['pub'])).then(function (r) {
      if (!r.ok) {
        if (r.status >= 400 && r.status < 500) { Net.lastError = 'HTTP ' + r.status; notify(); }
        throw new Error('HTTP ' + r.status);
      }
      return r.text();
    }).then(function (text) {
      pollFails = 0;
      // Si mientras tanto llegó algo más nuevo (un aviso en vivo o una escritura mía), esta respuesta ya es vieja.
      if ((sseLive && lastEvent >= sentAt) || lastWriteDone >= sentAt || busy) {
        lastReadOk = Date.now();
        if (!sseLive && !busy) setTimeout(poll, 300);
        return;
      }
      if (text !== lastPollText || queue.length) {
        lastPollText = text;
        var data = null;
        try { data = JSON.parse(text); } catch (e) { data = null; }
        Net.state = resolve(data) || {};
        reapplyQueue();
        notify();
      }
      gotData();
    }).catch(function () {
      pollFails++;
      setStatus();
    });
  }

  function startPolling() {
    if (pollTimer) return;
    poll();
    pollTimer = setInterval(function () { if (!document.hidden) poll(); }, 2500);
  }
  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
  }

  function watchdog() {
    var now = Date.now();
    if (es && !sseLive && !pollTimer && now - sseOpenedAt > 8000) sseFailed();            // nunca llegó nada
    else if (es && !sseLive && pollTimer && now - sseOpenedAt > 20000 && es.readyState !== 1) sseFailed();
    else if (es && sseLive && now - lastEvent > 75000) openStream();                      // se quedó muda
    if (sseLive && !document.hidden && now - lastResync > 60000) { lastResync = now; poll(); }   // repaso de seguridad
    setStatus();
  }

  var hiddenAt = 0;
  function onVisible() {
    if (Net.demo) return;
    if (document.hidden) { hiddenAt = Date.now(); return; }
    var away = hiddenAt ? Date.now() - hiddenAt : 0;
    hiddenAt = 0;
    lastResync = Date.now();
    poll();
    // Un celular que estuvo bloqueado puede quedarse con una conexión "muerta": se abre otra.
    if (!es || es.readyState === 2 || away > 15000) openStream();
    pump();
  }

  // ---------- arranque ----------
  Net.init = function (cfg) {
    cfg = cfg || {};
    var db = String(cfg.db || '').replace(/\/+$/, '');
    var room = String(cfg.room || 'cha').replace(/[^A-Za-z0-9_-]/g, '') || 'cha';
    Net.room = room;
    if (!db) {
      Net.demo = true;
      mem = {};
      Net.state = {};
      Net.loaded = true;
      Net.status = 'demo';
      return;
    }
    base = db + '/bingo/' + room;
    openStream();
    poll();                            // primera copia por el camino más rápido de los dos
    setInterval(watchdog, 4000);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onVisible);
    window.addEventListener('pageshow', onVisible);
  };

  // Para guardar y recuperar el ensayo cuando la página se vuelve a publicar.
  Net.dump = function () { return mem ? JSON.parse(JSON.stringify(mem)) : null; };
  Net.restore = function (tree) {
    if (!Net.demo || !tree || typeof tree !== 'object') return;
    mem = tree;
    Net.state = mem.pub || {};
    notify();
  };
})();
