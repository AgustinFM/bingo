// Panel de los papás: arrancar, ver quién falta, ajustar, revelar y reiniciar.
(function () {
  'use strict';
  var BG = window.BG, Net = BG.Net, UI = BG.UI, t = BG.t, esc = BG.esc;
  var H = BG.Host = {};

  var root = null, timer = null, openedAt = 0;
  var tvHb = null, tvSeenAt = 0;
  var sheet = null;                 // jugador abierto
  var copied = '', stSaved = false, vSaved = false, paTimer = null, pctTimer = null, showPins = false;

  function hk(pin) { return BG.hash(Net.room + ':' + pin); }
  function authed() {
    if (Net.demo) return true;
    var m = BG.meta();
    return !!m.hk && BG.store.get('hostok', '') === m.hk;
  }
  H.authed = authed;
  var draft = null;                 // frases a medio escribir (sobreviven a un cambio de idioma)
  H.pinOk = function (pin) { return Net.demo || (!!BG.meta().hk && hk(String(pin)) === BG.meta().hk); };

  // La pantalla grande avisa cada pocos segundos que sigue viva; aquí solo se mira si el aviso cambia.
  // (tv = una pantalla con la respuesta guardada; tvu = una pantalla abierta pero sin respuesta)
  var tvuHb = null, tvuSeenAt = 0;
  function watchTv() {
    var a = (Net.state.tv || {}).hb || 0, u = Net.state.tvu || 0;
    if (tvHb !== null && a && a !== tvHb) tvSeenAt = Date.now();
    if (tvuHb !== null && u && u !== tvuHb) tvuSeenAt = Date.now();
    tvHb = a; tvuHb = u;
  }
  function tvState() {
    var now = Date.now();
    if (now - tvSeenAt < 16000) return 'armed';
    if (now - tvuSeenAt < 16000) return 'unarmed';
    return now - openedAt < 9000 ? 'wait' : 'off';
  }
  H.tvState = tvState;

  // ---------- PIN ----------
  function renderPin() {
    var fresh = !BG.meta().hk;
    var html = '<div class="scr host"><form class="card" data-submit="h-pin" novalidate><h2 class="h-pix">' + t('h_title') + '</h2>' +
      '<label class="lbl" for="h-pin">' + (fresh ? t('h_pin_new') : t('h_pin_ask')) + '</label>' +
      '<input id="h-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" class="codein">' +
      '<p class="err" id="h-pin-err" role="alert"></p><button class="btn big" type="submit">' + t('h_pin_go') + '</button></form></div>';
    UI.mount(root, 'hpin:' + BG.lang + ':' + fresh, html);
  }
  UI.on('h-pin', function () {
    var inp = UI.$('h-pin'), err = UI.$('h-pin-err'), pin = (inp.value || '').trim();
    var m = BG.meta();
    if (!m.hk) {
      if (!/^\d{4,8}$/.test(pin)) { err.textContent = t('e_pin_short'); return; }
      var patch = { hk: hk(pin) };
      if (!m.phase) patch.phase = 'lobby';
      if (!m.size) patch.size = 3;
      if (!m.pct) patch.pct = 60;
      Net.update('pub/meta', patch);
      BG.store.set('hostok', patch.hk);
    } else if (hk(pin) === m.hk) {
      BG.store.set('hostok', m.hk);
    } else {
      err.textContent = t('e_pin'); inp.value = ''; BG.Audio.play('err'); return;
    }
    H.render();
  });

  // ---------- acciones ----------
  function startGame() {
    var ps = BG.players();
    if (ps.length < 2) return;
    var size = BG.size(), gen = (BG.meta().gen || 0) + 1;
    var boards = BG.makeBoards(ps, size, BG.stmts(size)), all = {};
    for (var pid in boards) { boards[pid].gen = gen; all[pid] = JSON.stringify(boards[pid]); }
    Net.update('', {
      'boards': all, 'pub/sigs': null,
      'pub/meta/phase': 'play', 'pub/meta/gen': gen, 'pub/meta/answer': null, 'pub/meta/size': size, 'pub/meta/t0': Net.SV
    });
  }
  H.startGame = startGame;

  UI.on('h-start', function () {
    if (BG.players().length < 2) return;
    if (!UI.twice('start')) { H.render(); return; }
    startGame();
    BG.Audio.play('line');
  });
  UI.on('h-reveal', function () {
    // Nunca se bloquea la revelación: si este celular no ve la pantalla, solo pide confirmar.
    if (!UI.twice('reveal')) { H.render(); return; }
    Net.update('pub/meta', { phase: 'reveal', rev: Net.SV });
    if (Net.demo) BG.Demo.onReveal();
  });
  UI.on('h-unreveal', function () {
    if (!UI.twice('unreveal')) { H.render(); return; }
    Net.update('pub/meta', { phase: 'play', answer: null });
  });
  UI.on('h-test', function () {
    Net.set('pub/meta/rt', Net.SV);
    UI.toast(t('h_test_sent'));
    if (Net.demo) BG.Demo.onReveal();
  });
  UI.on('h-reset', function () {
    if (!UI.twice('reset')) { H.render(); return; }
    Net.update('', { 'boards': null, 'pub/sigs': null, 'pub/meta/phase': 'lobby', 'pub/meta/answer': null });
  });
  UI.on('h-wipe', function () {
    if (!UI.twice('wipe')) { H.render(); return; }
    Net.update('', { 'boards': null, 'pub/sigs': null, 'pub/players': null, 'pub/meta/phase': 'lobby', 'pub/meta/answer': null });
  });
  UI.on('h-size', function (el) {
    if (BG.phase() !== 'lobby') return;
    Net.set('pub/meta/size', +el.getAttribute('data-v'));
  });
  UI.on('h-limit', function (el) { Net.set('pub/meta/limit', +el.getAttribute('data-v')); });
  UI.onInput('h-pct', function (el) {
    UI.put('h-pct-l', t('h_pct', { p: el.value }));
    clearTimeout(pctTimer);
    pctTimer = setTimeout(function () { Net.set('pub/meta/pct', +el.value); }, 350);
  });
  UI.onInput('h-pa', function (el) {
    clearTimeout(paTimer);
    var v = el.value;
    paTimer = setTimeout(function () { Net.set('pub/meta/pa', v.replace(/\s+/g, ' ').trim().slice(0, 40)); }, 600);
  });
  UI.on('h-copy', function (el) {
    var v = el.getAttribute('data-v');
    UI.copy(v, function (ok) { if (ok) { copied = v; H.render(); setTimeout(function () { copied = ''; H.render(); }, 1800); } });
  });
  UI.onInput('h-stx', function (el) { stSaved = false; draft = el.value; drawStmtInfo(el.value); });
  UI.on('h-stx-save', function () {
    var ta = UI.$('h-stx');
    if (!ta) return;
    Net.set('pub/meta/stx', ta.value.slice(0, 9000));
    stSaved = true; drawStmtInfo(ta.value);
  });
  UI.on('h-stx-def', function () {
    var ta = UI.$('h-stx');
    if (!ta) return;
    ta.value = BG.defaultStmtText();
    stSaved = false; draft = ta.value; drawStmtInfo(ta.value);
  });
  function drawStmtInfo(text) {
    var n = BG.stmtCount(text);
    UI.put('h-stx-n', t('h_stmts_n', { n: n.gen, b: n.br, k: n.bo }) + (n.gen < BG.cells() ? t('h_stmts_few') : '') + (stSaved ? ' · <b class="ok">' + t('h_saved') + '</b>' : ''));
  }
  // ---------- revelación: Navidad y versículos ----------
  UI.on('h-xmas', function (el) { Net.set('pub/meta/xmas', +el.getAttribute('data-v')); });
  UI.on('h-pace', function (el) { Net.set('pub/meta/pace', +el.getAttribute('data-v')); });
  UI.on('h-codes', function () { showPins = !showPins; H.render(); });
  UI.onInput('h-v', function () { vSaved = false; UI.put('h-v-ok', ''); });
  UI.on('h-v-save', function () {
    var a = UI.$('h-v1'), b = UI.$('h-v2');
    if (!a || !b) return;
    var clean = function (v) { return v.replace(/\s+/g, ' ').trim().slice(0, 400); };
    Net.update('pub/meta', { v1: clean(a.value), v2: clean(b.value) });
    vSaved = true;
    UI.put('h-v-ok', '<b class="ok">' + t('h_saved') + '</b>');
  });
  UI.on('h-v-def', function () {
    var a = UI.$('h-v1'), b = UI.$('h-v2');
    if (!a || !b) return;
    a.value = BG.VERSES[0].join(' | '); b.value = BG.VERSES[1].join(' | ');
    vSaved = false; UI.put('h-v-ok', '');
  });

  // ---------- jugador ----------
  UI.on('h-p', function (el) { sheet = { id: el.getAttribute('data-id') }; drawSheet(); });
  function closeSheet() {
    sheet = null;
    var el = UI.$('modal');
    el.hidden = true; el.innerHTML = ''; el.__h = null;
  }
  UI.on('h-sheet-close', closeSheet);
  function drawSheet() {
    var el = UI.$('modal'), p = sheet && BG.player(sheet.id);
    if (!p) return closeSheet();
    var c = BG.cells();
    el.hidden = false;
    el.__h = null;
    el.innerHTML = '<div class="sheet"><button class="x" data-act="h-sheet-close" aria-label="cerrar">✕</button>' +
      '<form data-submit="h-p-save" novalidate><p class="kick">' + BG.heart(p.guess) + ' ' + t(p.guess === 'o' ? 'boy' : 'girl') + ' · ' + BG.count(p.id) + '/' + c + '</p>' +
      '<h2 class="name">' + esc(p.name) + '</h2>' +
      '<div class="codebox"><span>' + t('h_p_code') + '</span><b>' + p.pin.split('').map(function (d) { return '<i>' + d + '</i>'; }).join('') + '</b></div>' +
      '<label class="lbl" for="h-p-fact">' + t('h_p_fact') + '</label>' +
      '<textarea id="h-p-fact" maxlength="70" rows="2">' + esc(p.fact) + '</textarea>' +
      (BG.phase() !== 'lobby' ? '<p class="hint">' + t('h_p_fact_lock') + '</p>' : '') +
      '<div class="row2"><button type="button" class="btn ghost danger" data-act="h-p-del">' + (UI.isArmed('pdel') ? t('h_sure') : t('h_p_del')) + '</button>' +
      '<button class="btn" type="submit">' + t('save') + '</button></div></form></div>';
  }
  UI.on('h-p-save', function () {
    var ta = UI.$('h-p-fact');
    if (sheet && ta && BG.player(sheet.id)) Net.set('pub/players/' + sheet.id + '/fact', ta.value.replace(/\s+/g, ' ').trim().slice(0, 70));
    closeSheet();
  });
  UI.on('h-p-del', function () {
    if (!sheet) return;
    if (!UI.twice('pdel')) { drawSheet(); return; }
    Net.update('', { ['pub/players/' + sheet.id]: null, ['pub/sigs/' + sheet.id]: null, ['boards/' + sheet.id]: null });
    closeSheet();
  });

  // ---------- panel ----------
  function seg(act, opts, cur, disabled) {
    return '<div class="seg">' + opts.map(function (o) {
      return '<button data-act="' + act + '" data-v="' + o[0] + '" class="' + (String(cur) === String(o[0]) ? 'on' : '') + '"' + (disabled ? ' disabled' : '') + '>' + o[1] + '</button>';
    }).join('') + '</div>';
  }

  function statusHTML() {
    var ph = BG.phase(), ps = BG.players(), tot = BG.total(), goal = BG.goal(), v = BG.votes(), s = tvState();
    var h = '<p class="phase p-' + ph + '">' + t('h_phase_' + ph) + '</p>' +
      '<p class="kv"><span>' + t('h_players', { n: ps.length }) + '</span><b>' + BG.heart('o') + ' ' + v.o + ' · ' + BG.heart('a') + ' ' + v.a + '</b></p>';
    if (ph !== 'lobby') h += '<p class="kv"><span>' + t('h_sigs', { t: tot, g: goal, p: Math.floor(100 * Math.min(1, tot / goal)) }) + '</span></p>' +
      '<div class="bar big"><i style="width:' + Math.round(100 * Math.min(1, tot / goal)) + '%"></i></div>';
    h += '<p class="kv tv-' + s + '"><span>' + t('h_tv') + '</span><b>' + (s === 'wait' ? '…' : t(s === 'off' ? 'h_tv_off' : (s === 'armed' ? 'h_tv_armed' : 'h_tv_unarmed'))) + '</b></p>';
    if (Net.lastError) h += '<p class="err">' + esc(t('h_perm', { e: Net.lastError })) + '</p>';
    return h;
  }

  function actionHTML() {
    var ph = BG.phase(), n = BG.players().length, s = tvState(), h = '';
    if (ph === 'lobby') {
      h += '<button class="btn big go" data-act="h-start"' + (n < 2 ? ' disabled' : '') + '>' + (UI.isArmed('start') ? t('h_start2', { n: n }) : t('h_start')) + '</button>' +
        '<p class="hint tac">' + (n < 2 ? t('h_start_need') : t('h_start_hint')) + '</p>';
      if (s === 'armed' || s === 'unarmed') h += '<button class="btn ghost wide" data-act="h-test">' + t('h_test') + '</button>';
    } else if (ph === 'play') {
      var p = Math.floor(100 * BG.progress());
      h += '<button class="btn big reveal" data-act="h-reveal">' + (UI.isArmed('reveal') ? t(s === 'armed' ? 'h_reveal2' : 'h_reveal_blind2') : t('h_reveal')) + '</button>' +
        '<p class="hint tac">' + (s !== 'armed' ? t('h_reveal_no') : (p >= 100 ? t('h_reveal_ready') : t('h_reveal_early', { p: p }))) + '</p>';
    } else if (ph === 'reveal') {
      h += '<div class="card tac"><p class="h-pix">' + t('h_reveal_wait') + '</p></div>' +
        '<button class="btn ghost wide" data-act="h-unreveal">' + (UI.isArmed('unreveal') ? t('h_sure') : t('h_reveal_cancel')) + '</button>';
    } else {
      h += '<div class="card tac"><p class="h-pix g-' + BG.meta().answer + '">' + t(BG.meta().answer === 'o' ? 'h_done_o' : 'h_done_a') + '</p></div>';
    }
    return h;
  }

  function setHTML() {
    var m = BG.meta(), lobby = BG.phase() === 'lobby';
    var autoN = BG.autoLimit();
    return '<div class="lbl">' + t('h_size') + '</div>' + seg('h-size', [[3, '3 × 3'], [4, '4 × 4']], BG.size(), !lobby) +
      (lobby ? '' : '<p class="hint">' + t('h_size_lock') + '</p>') +
      '<div class="lbl">' + t('h_limit') + '</div>' +
      seg('h-limit', [[0, t('h_auto', { n: autoN })], [1, '1'], [2, '2'], [3, '3'], [99, t('h_nolimit')]], +m.limit || 0, false) +
      '<p class="hint">' + t(+m.limit > 0 && +m.limit < autoN ? 'h_limit_warn' : 'h_limit_hint', { n: autoN }) + '</p>';
  }

  function linksHTML() {
    var g = BG.guestUrl(), tv = g + '#tv';
    var row = function (label, u) {
      return '<div class="lbl">' + label + '</div><div class="linkrow"><code>' + esc(u) + '</code><button class="btn sm" data-act="h-copy" data-v="' + esc(u) + '">' + (copied === u ? t('h_copied') : t('h_copy')) + '</button></div>';
    };
    return row(t('h_link_g'), g) + row(t('h_link_tv'), tv);
  }

  function pplHTML() {
    var rows = BG.ranking(), c = BG.cells(), ph = BG.phase();
    if (!rows.length) return '<p class="hint">' + t('h_ppl_none') + '</p>';
    var h = '<p class="hint">' + t('h_ppl_hint') + '</p><button class="btn ghost sm codes" data-act="h-codes">' + t(showPins ? 'h_codes_hide' : 'h_codes_show') + '</button><ol class="rank host">';
    rows.forEach(function (r) {
      var p = BG.player(r.id);
      h += '<li><button class="prow" data-act="h-p" data-id="' + esc(r.id) + '"><span class="nm">' + BG.heart(r.guess) + esc(r.name) + (p && p.fact ? ' <em title="secreto">✎</em>' : '') + '</span>' +
        (showPins ? '<span class="pinv mono">' + esc(p ? p.pin : '') + '</span>' :
          (ph === 'lobby' ? '' : '<span class="bar"><i style="width:' + Math.round(100 * Math.min(1, r.n / c)) + '%"></i></span><span class="ct">' + r.n + '/' + c + '</span>')) +
        '<span class="go">›</span></button></li>';
    });
    return h + '</ol>';
  }

  function dangerHTML() {
    return '<button class="btn ghost wide" data-act="h-reset">' + (UI.isArmed('reset') ? t('h_sure') : t('h_reset')) + '</button>' +
      '<button class="btn ghost wide danger" data-act="h-wipe">' + (UI.isArmed('wipe') ? t('h_sure') : t('h_wipe')) + '</button>';
  }

  H.render = function () {
    if (!root) return;
    if (!Net.loaded) { UI.mount(root, BG.loadingKey(), BG.loadingHTML()); return; }
    watchTv();
    if (!authed()) { if (sheet) closeSheet(); return renderPin(); }
    var m = BG.meta();
    var html = '<div class="scr host"><h2 class="h-pix">' + t('h_title') + '</h2>' +
      '<div class="card" id="h-status"></div><div id="h-action"></div>' +
      '<div class="card"><h3 class="h-pix">' + t('h_ppl') + '</h3><div id="h-ppl"></div></div>' +
      '<div class="card"><h3 class="h-pix">' + t('h_set') + '</h3>' +
      '<label class="lbl" for="h-pa">' + t('h_pa') + '</label><input id="h-pa" data-in="h-pa" type="text" maxlength="40" autocomplete="off" placeholder="Daniella &amp; Agustín">' +
      '<label class="lbl" for="h-pct" id="h-pct-l"></label><input id="h-pct" data-in="h-pct" type="range" min="30" max="100" step="5">' +
      '<div id="h-set"></div></div>' +
      '<div class="card"><h3 class="h-pix">' + t('h_links') + '</h3><div id="h-links"></div></div>' +
      '<details class="card"><summary class="h-pix">' + t('h_rev') + '</summary><div class="lbl">' + t('h_xmas') + '</div><div id="h-xmas"></div>' +
      '<div class="lbl">' + t('h_pace') + '</div><div id="h-pace"></div><p class="hint">' + t('h_pace_hint') + '</p>' +
      '<label class="lbl" for="h-v1">' + t('h_v1') + '</label><textarea id="h-v1" class="vs" data-in="h-v" rows="5" maxlength="400" spellcheck="false"></textarea>' +
      '<label class="lbl" for="h-v2">' + t('h_v2') + '</label><textarea id="h-v2" class="vs" data-in="h-v" rows="3" maxlength="400" spellcheck="false"></textarea>' +
      '<p class="hint">' + t('h_v_hint') + ' <span id="h-v-ok"></span></p>' +
      '<div class="row2"><button class="btn ghost" data-act="h-v-def">' + t('h_v_def') + '</button><button class="btn" data-act="h-v-save">' + t('h_v_save') + '</button></div></details>' +
      '<details class="card"><summary class="h-pix">' + t('h_stmts') + '</summary><p class="hint">' + t('h_stmts_hint') + '</p>' +
      '<textarea id="h-stx" data-in="h-stx" rows="12" spellcheck="false" wrap="off"></textarea><p class="hint" id="h-stx-n"></p><p class="hint" id="h-stx-lock"></p>' +
      '<div class="row2"><button class="btn ghost" data-act="h-stx-def">' + t('h_defaults') + '</button><button class="btn" data-act="h-stx-save">' + t('h_save') + '</button></div></details>' +
      '<details class="card"><summary class="h-pix">' + t('h_danger') + '</summary><div id="h-danger"></div></details></div>';
    if (UI.mount(root, 'host:' + BG.lang, html)) {
      UI.$('h-pa').value = m.pa || '';
      UI.$('h-pct').value = BG.pct();
      UI.$('h-stx').value = draft !== null ? draft : (m.stx || BG.defaultStmtText());
      UI.$('h-v1').value = BG.verseText(1);
      UI.$('h-v2').value = BG.verseText(2);
      stSaved = false; vSaved = false;
      drawStmtInfo(UI.$('h-stx').value);
    }
    var pa = UI.$('h-pa');
    if (pa && document.activeElement !== pa && pa.value !== (m.pa || '')) pa.value = m.pa || '';
    var pct = UI.$('h-pct');
    if (pct && document.activeElement !== pct && +pct.value !== BG.pct()) pct.value = BG.pct();
    UI.put('h-pct-l', t('h_pct', { p: pct ? pct.value : BG.pct() }));
    UI.put('h-status', statusHTML());
    UI.put('h-action', actionHTML());
    UI.put('h-set', setHTML());
    UI.put('h-xmas', seg('h-xmas', [[1, t('h_on')], [0, t('h_off')]], BG.xmas() ? 1 : 0, false));
    UI.put('h-pace', seg('h-pace', [[0.8, t('h_pace_slow')], [1, t('h_pace_mid')], [1.25, t('h_pace_fast')]], BG.pace(), false));
    UI.put('h-links', linksHTML());
    UI.put('h-ppl', pplHTML());
    UI.put('h-stx-lock', BG.phase() === 'lobby' ? '' : t('h_stmts_lock'));
    UI.put('h-danger', dangerHTML());
  };

  Net.on(watchTv);

  H.start = function (el) {
    root = el;
    root.className = 'app host';
    UI.remount(root);
    openedAt = Date.now();
    clearInterval(timer);
    timer = setInterval(H.render, 4000);
    H.render();
  };
  H.stop = function () { clearInterval(timer); if (sheet) closeSheet(); root = null; };
})();
