// Arranque: decide qué vista mostrar (invitado, #tv o #host) y conecta todo.
(function () {
  'use strict';
  var BG = window.BG, Net = BG.Net, UI = BG.UI;
  var cfg = window.BINGO_CONFIG || {};
  var isDemo = !String(cfg.db || '').trim();
  var mods = { guest: BG.Guest, tv: BG.TV, host: BG.Host };
  var view = '', booted = false;

  function wanted() {
    if (Net.demo) return BG.Demo.view;
    var h = (location.hash || '').replace('#', '').toLowerCase();
    return h === 'tv' ? 'tv' : (h === 'host' ? 'host' : 'guest');
  }

  function drawTop() {
    var top = UI.$('top');
    if (!top) return;
    if (view === 'tv') { top.hidden = true; return; }
    top.hidden = false;
    UI.put(top, '<span class="brand"><img class="pix" src="img/bundle_q.png" alt="" width="34" height="34">BINGO <b>' + BG.t('title2') + '</b></span>' +
      '<span class="st st-' + Net.status + '"><i></i>' + BG.t('st_' + Net.status) + '</span>' +
      '<span class="lang" role="group" aria-label="Idioma"><button data-act="lang" data-v="pt" class="' + (BG.lang === 'pt' ? 'on' : '') + '">PT</button>' +
      '<button data-act="lang" data-v="es" class="' + (BG.lang === 'es' ? 'on' : '') + '">ES</button></span>');
  }

  function setView(v) {
    if (view === v) return;
    if (view && mods[view].stop) mods[view].stop();
    view = v;
    document.body.className = 'v-' + v + (Net.demo ? ' demo' : '') + (Net.loaded && BG.xmas() ? ' xmas' : '');
    var app = UI.$('app');
    app.innerHTML = '';
    UI.remount(app);
    drawTop();
    mods[v].start(app);
  }
  BG.setView = function (v) {
    if (Net.demo) { BG.Demo.view = v; BG.Demo.drawBar(); }
    setView(v);
  };
  var errShown = '';
  BG.rerender = function () {
    if (!view) return;
    document.body.classList.toggle('xmas', !!Net.loaded && BG.xmas());       // ambiente navideño (los papás lo apagan)
    mods[view].render();
    drawTop();
    if (view === 'guest' && Net.loaded && Net.lastError && Net.lastError !== errShown) {
      errShown = Net.lastError;
      UI.toast(BG.t('err_perm', { e: errShown }));
    }
  };

  UI.on('lang', function (el) {
    BG.setLang(el.getAttribute('data-v'));
    try { localStorage.setItem('bingo.lang', BG.lang); } catch (e) { /* sin almacenamiento */ }
    UI.remount(UI.$('app'));
    if (view === 'guest') BG.Guest.closeModal();
    if (Net.demo) BG.Demo.drawBar();
    BG.rerender();
  });

  function firstLang(saved) {
    if (saved && saved.lang) return saved.lang;
    try { var l = localStorage.getItem('bingo.lang'); if (l) return l; } catch (e) { /* sin almacenamiento */ }
    return (navigator.language || 'pt').toLowerCase().indexOf('es') === 0 ? 'es' : 'pt';
  }

  function boot(saved) {
    if (booted) return;
    booted = true;
    saved = saved || {};
    Net.init(cfg);
    BG.setLang(firstLang(saved));
    Net.on(BG.rerender);
    document.addEventListener('pointerdown', BG.Audio.unlock, true);
    document.addEventListener('keydown', BG.Audio.unlock, true);
    if (Net.demo) {
      BG.Demo.boot(saved);
      BG.TV.prime();
      BG.TV.service();
    }
    window.addEventListener('hashchange', function () { if (!Net.demo) setView(wanted()); });
    setView(wanted());
    setTimeout(BG.rerender, 9500);        // si la base tarda, la pantalla de espera dice por qué
  }

  // Dentro de Claude, el ensayo sobrevive a una nueva publicación de la página.
  var hot = window.claude && window.claude.hot;
  if (isDemo && hot && hot.snapshot) {
    try { hot.snapshot(function () { return BG.Demo.snapshot(); }); } catch (e) { /* sin instantáneas */ }
  }
  if (isDemo && hot && hot.ready) {
    try { hot.ready(function (d) { boot(d || {}); }); } catch (e) { boot({}); }
    setTimeout(function () { boot({}); }, 1500);
  } else {
    boot((isDemo && hot && hot.data) || {});
  }
})();
