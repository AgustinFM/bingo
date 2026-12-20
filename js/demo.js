// Modo ensayo: sin base de datos, con jugadores de mentira, para ver y practicar todo en un solo aparato.
(function () {
  'use strict';
  var BG = window.BG, Net = BG.Net, UI = BG.UI, t = BG.t, esc = BG.esc;
  var D = BG.Demo = {};
  D.view = 'guest';
  var timer = null, boards = {}, boardsGen = -1, hintOpen = true;

  function fresh() {
    Net.set('', { pub: { meta: { phase: 'lobby', size: 3, pct: 60, hk: 'demo', pa: 'Mamãe & Papai', gen: 0 } } });
  }

  D.boot = function (saved) {
    if (saved && saved.tree && saved.tree.pub) {
      Net.restore(saved.tree);
      BG.store.load(saved.store || {});
      D.view = saved.view || 'guest';
    } else {
      fresh();
    }
    D.drawBar();
    clearInterval(timer);
    timer = setInterval(tick, 900);
  };

  // Dentro de Claude, <claude-share> enciende el botón Compartir; fuera de Claude se queda oculto.
  D.drawBar = function () {
    var el = UI.$('demobar');
    if (!el) return;
    el.hidden = false;
    if (!el.__built) {
      el.__built = true;
      el.innerHTML = '<div class="row"><b id="demo-tag"></b><div class="seg" id="demo-seg"></div><span class="btns" id="demo-btns"></span>' +
        '<claude-share hidden><button class="mini" type="button" id="demo-share"></button></claude-share></div><div id="demo-hint"></div>';
    }
    var views = [['guest', t('d_guest')], ['tv', t('d_tv')], ['host', t('d_host')]];
    UI.put('demo-tag', t('d_tag'));
    UI.put('demo-seg', views.map(function (v) {
      return '<button data-act="demo-view" data-v="' + v[0] + '" class="' + (D.view === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
    }).join(''));
    UI.put('demo-btns', '<button class="mini" data-act="demo-ff" title="' + esc(t('d_ff')) + '" aria-label="' + esc(t('d_ff')) + '"><span>' + t('d_ff') + '</span>▶▶</button>' +
      '<button class="mini" data-act="demo-new" title="' + esc(t('d_new')) + '" aria-label="' + esc(t('d_new')) + '"><span>' + t('d_new') + '</span>↺</button>');
    UI.put('demo-share', '<span>' + t('d_share') + '</span>↗');
    UI.put('demo-hint', hintOpen ? '<p class="steps"><span>' + t('d_hint') + '</span><button data-act="demo-hint" aria-label="cerrar">✕</button></p>' : '');
  };
  UI.on('demo-view', function (el) { BG.setView(el.getAttribute('data-v')); });
  UI.on('demo-hint', function () { hintOpen = false; D.drawBar(); if (BG.TV.fit) setTimeout(BG.TV.fit, 0); });
  UI.on('demo-new', function () {
    if (!UI.twice('demo-new')) { UI.toast(t('h_sure')); return; }
    BG.store.load({});
    boards = {}; boardsGen = -1;
    fresh();
    BG.setView('guest');
    BG.rerender();
  });
  UI.on('demo-ff', function () {
    var ph = BG.phase(), i;
    if (ph === 'lobby') { for (i = 0; i < BG.BOTS.length; i++) addBot(); return; }
    if (ph === 'play') { for (i = 0; i < 400 && BG.progress() < 1; i++) botSign(); }
  });

  // Cuando los papás revelan (o ensayan), el ensayo salta solo a la pantalla grande.
  D.onReveal = function () { setTimeout(function () { BG.setView('tv'); }, 500); };

  // ---------- jugadores de mentira ----------
  function botCount() {
    var n = 0, m = BG.pmap();
    for (var id in m) if (id.charAt(0) === 'b') n++;
    return n;
  }
  function addBot() {
    var i = botCount();
    if (i >= BG.BOTS.length) return;
    var b = BG.BOTS[i];
    Net.set('pub/players/b' + i, { name: b[0], guess: b[1], fact: b[2], pin: BG.freshPin(), at: Net.SV });
  }

  function loadBoards() {
    var gen = BG.meta().gen || 0;
    if (boardsGen === gen) return;
    boardsGen = gen; boards = {};
    Net.get('boards').then(function (all) {
      for (var id in (all || {})) { var b = BG.parseBoard(all[id]); if (b) boards[id] = b; }
    });
  }

  function botSign() {
    var ps = BG.players(), c = BG.cells();
    var owners = BG.shuffle(ps.filter(function (p) { return p.id.charAt(0) === 'b' && boards[p.id] && BG.count(p.id) < c; }));
    for (var o = 0; o < owners.length; o++) {
      var owner = owners[o], b = boards[owner.id];
      var free = BG.shuffle(BG.range(b.c.length).filter(function (i) { return !BG.sigAt(owner.id, i); }));
      for (var f = 0; f < free.length; f++) {
        if (b.c[free[f]].k === 'b') {                // el bonus lo marca el propio dueño
          Net.set('pub/sigs/' + owner.id + '/c' + free[f], { by: owner.id, at: Net.SV });
          return true;
        }
        var signers = BG.shuffle(ps);
        for (var s = 0; s < signers.length; s++) {
          if (BG.checkSign(owner.id, b, free[f], signers[s].pin).ok) {
            Net.set('pub/sigs/' + owner.id + '/c' + free[f], { by: signers[s].id, at: Net.SV });
            return true;
          }
        }
      }
    }
    return false;
  }

  function tick() {
    var ph = BG.phase();
    if (ph === 'lobby') {
      boardsGen = -1;
      if (botCount() < BG.BOTS.length && Math.random() < 0.55) addBot();
    } else if (ph === 'play') {
      loadBoards();
      if (BG.progress() < 1 && Math.random() < 0.8) botSign();
    }
  }

  // En el ensayo no hay a quién pasarle el celular: se elige quién "firma".
  D.signHelper = function (me, board, idx) {
    var req = BG.required(board, board.c[idx]) || [];
    // Orden "al azar" pero fijo para cada casilla: así la ventana no parpadea cada vez que cambia algo en el juego.
    var mix = function (list) { return list.slice().sort(function (a, b) { return BG.hash(a.pin + ':' + idx) < BG.hash(b.pin + ':' + idx) ? -1 : 1; }); };
    var others = mix(BG.players().filter(function (p) { return p.id !== me.id && req.indexOf(p.id) < 0; })).slice(0, 5);
    var list = mix(others.concat(req.map(BG.player).filter(Boolean)));
    if (!list.length) return '';
    return '<div class="demo-help"><p>' + t('demo_pick') + '</p><div>' + list.map(function (p) {
      return '<button data-act="demo-sign" data-pin="' + esc(p.pin) + '">' + esc(p.name) + '</button>';
    }).join('') + '</div></div>';
  };
  UI.on('demo-sign', function (el) { BG.Guest.trySign(el.getAttribute('data-pin')); });

  D.snapshot = function () { return { tree: Net.dump(), store: BG.store.dump(), view: D.view, lang: BG.lang }; };
})();
