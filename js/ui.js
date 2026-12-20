// Piezas de interfaz compartidas: toques, regiones que solo se redibujan si cambian, avisos.
(function () {
  'use strict';
  var BG = window.BG = window.BG || {};
  var UI = BG.UI = {};
  var acts = {}, inputs = {};

  UI.$ = function (id) { return document.getElementById(id); };
  UI.on = function (name, fn) { acts[name] = fn; };
  UI.onInput = function (name, fn) { inputs[name] = fn; };

  // Un solo oyente para toda la página: los botones llevan data-act="nombre".
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el || el.disabled) return;
    var fn = acts[el.getAttribute('data-act')];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('submit', function (e) {
    var name = e.target.getAttribute && e.target.getAttribute('data-submit');
    e.preventDefault();
    if (name && acts[name]) acts[name](e.target, e);
  });
  document.addEventListener('input', function (e) {
    var name = e.target.getAttribute && e.target.getAttribute('data-in');
    if (name && inputs[name]) inputs[name](e.target, e);
  });

  // Cambia el contenido solo si de verdad cambió: así un toque nunca se pierde por un redibujo.
  UI.put = function (id, html) {
    var el = typeof id === 'string' ? UI.$(id) : id;
    if (el && el.__h !== html) { el.innerHTML = html; el.__h = html; }
    return el;
  };
  UI.cls = function (id, cls) {
    var el = typeof id === 'string' ? UI.$(id) : id;
    if (el && el.className !== cls) el.className = cls;
    return el;
  };
  UI.show = function (id, on) {
    var el = typeof id === 'string' ? UI.$(id) : id;
    if (el && el.hidden === !!on) el.hidden = !on;
  };
  // Monta el esqueleto de una pantalla una sola vez (por clave).
  UI.mount = function (root, key, html) {
    if (root.__k === key) return false;
    root.__k = key;
    root.innerHTML = html;
    root.__h = null;
    if (root.scrollTo) root.scrollTo(0, 0);
    return true;
  };
  UI.remount = function (root) { if (root) root.__k = null; };

  var toastTimer = null;
  UI.toast = function (msg, kind) {
    var el = UI.$('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast on ' + (kind || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, kind === 'big' ? 4200 : 2600);
  };

  UI.buzz = function (pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* sin vibración */ }
  };

  UI.copy = function (text, done) {
    var ok = function () { if (done) done(true); };
    var fallback = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var good = document.execCommand('copy');
        document.body.removeChild(ta);
        if (done) done(good);
      } catch (e) { if (done) done(false); }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback);
      else fallback();
    } catch (e) { fallback(); }
  };

  // Botones de "toca otra vez para confirmar" (la página no puede usar ventanas de confirmación).
  var armed = {};
  UI.twice = function (key, ms) {
    var now = Date.now();
    if (armed[key] && now - armed[key] < (ms || 4000)) { delete armed[key]; return true; }
    armed[key] = now;
    setTimeout(function () {
      if (armed[key] && Date.now() - armed[key] >= (ms || 4000) - 50) { delete armed[key]; if (BG.rerender) BG.rerender(); }
    }, ms || 4000);
    return false;
  };
  UI.isArmed = function (key) { return !!armed[key] && Date.now() - armed[key] < 4000; };
})();
