// Vista del invitado (celular): entrar, sala de espera, cartón, firmas y resultado.
(function () {
  'use strict';
  var BG = window.BG, Net = BG.Net, UI = BG.UI, t = BG.t, esc = BG.esc;
  var G = BG.Guest = {};

  var root = null;
  var form = { name: '', guess: '', fact: '' };
  var tab = 'card', showCode = false, viewCard = false, recOpen = false;
  var board = null, boardGen = -1, boardBusy = false;
  var modal = null;                 // casilla abierta para firmar
  var sheet = null;                 // editor de "mi secreto"
  var seen = { pid: '', n: -1, lines: 0 };
  var joinedAt = 0;

  G.pid = function () { return BG.store.get('pid', null); };
  G.me = function () { var id = G.pid(); return id ? BG.player(id) : null; };
  G.board = function () { return board; };

  // ---------- piezas ----------
  function hero() {
    var pa = BG.meta().pa, x = BG.xmas();
    return '<div class="hero"><img class="pix stork' + (x ? ' xm' : '') + '" src="img/stork' + (x ? '_xmas' : '') + '_a.png" alt="" width="68" height="' + (x ? 86 : 74) + '">' +
      '<h1 class="logo"><span>BINGO</span><b>' + t('title2') + '</b></h1>' +
      '<p class="sub">' + esc(pa ? t('party_of', { pa: pa }) : t('party')) + '</p></div>';
  }
  function guessBtns(sel, act) {
    return ['o', 'a'].map(function (v) {
      return '<button type="button" class="gbtn ' + v + (sel === v ? ' on' : '') + '" data-act="' + (act || 'guess') + '" data-v="' + v + '" aria-pressed="' + (sel === v) + '">' +
        BG.heart() + '<span>' + t(v === 'o' ? 'boy' : 'girl') + '</span></button>';
    }).join('');
  }
  function wordLabel(w) {
    if (!w) return '';
    return '<span class="em">' + w[0] + '</span> ' + esc(w[BG.lang === 'es' ? 2 : 1]);
  }
  function wordBoth(w) {
    if (!w) return '';
    return w[0] + ' ' + esc(w[1]) + (w[1] !== w[2] ? ' · ' + esc(w[2]) : '');
  }
  // La regla de "una firma por persona", con el número que vale en este momento.
  function ruleLine(short) {
    var lim = BG.limit();
    if (lim >= 50) return '';
    // En la sala de espera todavía no se sabe cuánta gente habrá: si por ahora son pocos, no se promete un número.
    if (BG.phase() === 'lobby' && !(+BG.meta().limit > 0) && lim > 1) return t('how_4w');
    if (lim === 1) return t(short ? 'play_rule1' : 'how_4');
    return t(short ? 'play_rulen' : 'how_4n', { n: lim });
  }
  function howHTML() {
    var r = ruleLine(false);
    return '<div class="card how"><h3 class="h-pix">' + t('how_t') + '</h3><ol><li>' + t('how_1') + '</li><li>' + t('how_2') + '</li>' +
      (r ? '<li class="key">' + r + '</li>' : '') + '<li>' + t('how_3') + '</li></ol></div>';
  }
  G.decodeHTML = function () {
    var p = BG.progress(), open = BG.lettersOpen(p), ans = BG.meta().answer, h = '<div class="tiles" aria-hidden="true">';
    for (var i = 0; i < 5; i++) {
      h += i < open ? '<i class="tile on">' + BG.WORD[i] + '</i>' : '<i class="tile off">' + BG.GLYPHS.charAt((i * 5 + 3) % BG.GLYPHS.length) + '</i>';
    }
    h += ans ? '<i class="tile on last ' + ans + '">' + (ans === 'a' ? 'A' : 'O') + '</i>' : '<i class="tile lock">?</i>';
    return h + '</div><div class="pct"><b>' + Math.floor(p * 100) + '%</b><span>' + t('msg_word') + '</span></div>';
  };

  // ---------- entrar ----------
  function renderJoin() {
    if (!form.name && !form.guess) {
      var old = BG.store.get('form', null);
      if (old) form = { name: old.name || '', guess: old.guess || '', fact: old.fact || '' };
    }
    if (recOpen) return renderRecover();
    var html = '<div class="scr join">' + hero() +
      '<form class="card" data-submit="join" novalidate>' +
      '<label class="lbl" for="f-name">' + t('join_name') + '</label>' +
      '<input id="f-name" data-in="form" name="name" type="text" maxlength="18" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="' + esc(t('join_name_ph')) + '" value="' + esc(form.name) + '">' +
      '<div class="lbl" id="l-guess">' + t('join_guess') + '</div>' +
      '<div class="guess" id="f-guess" role="group" aria-labelledby="l-guess"></div>' +
      '<label class="lbl" for="f-fact">' + t('join_fact') + ' <i>' + t('opt') + '</i></label>' +
      '<textarea id="f-fact" data-in="form" name="fact" maxlength="70" rows="2" placeholder="' + esc(t('join_fact_ph')) + '">' + esc(form.fact) + '</textarea>' +
      '<p class="hint">' + t('join_fact_hint') + '</p>' +
      '<p class="err" id="f-err" role="alert"></p>' +
      '<button class="btn big" type="submit">' + t('join_go') + '</button>' +
      '</form>' +
      '<button class="link" data-act="rec-open">' + t('join_rec') + '</button></div>';
    UI.mount(root, 'join:' + BG.lang + ':' + BG.xmas(), html);
    UI.put('f-guess', guessBtns(form.guess));
  }

  function renderRecover() {
    var ps = BG.players().slice().sort(function (a, b) { return BG.norm(a.name) < BG.norm(b.name) ? -1 : 1; });
    var opts = ps.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>'; }).join('');
    var html = '<div class="scr join"><form class="card" data-submit="rec-go" novalidate>' +
      '<h2 class="h-pix">' + t('rec_title') + '</h2>' +
      '<label class="lbl" for="r-who">' + t('rec_who') + '</label><select id="r-who"></select>' +
      '<label class="lbl" for="r-code">' + t('rec_code') + '</label>' +
      '<input id="r-code" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" class="codein">' +
      '<p class="hint" id="r-hint"></p><p class="err" id="r-err" role="alert"></p>' +
      '<button class="btn big" type="submit">' + t('rec_go') + '</button>' +
      '</form><button class="link" data-act="rec-close">' + t('rec_back') + '</button></div>';
    UI.mount(root, 'rec:' + BG.lang, html);
    var sel = UI.$('r-who'), keep = sel ? sel.value : '';
    if (sel && sel.__h !== opts) { UI.put(sel, opts); if (keep) sel.value = keep; }
    UI.put('r-hint', ps.length ? t('rec_hint') : t('rec_none'));
  }

  UI.onInput('form', function (el) { form[el.name] = el.value; });
  UI.on('guess', function (el) {
    form.guess = el.getAttribute('data-v');
    UI.put('f-guess', guessBtns(form.guess));
    BG.Audio.play('tap');
  });
  UI.on('rec-open', function () { recOpen = true; G.render(); });
  UI.on('rec-close', function () { recOpen = false; G.render(); });

  UI.on('join', function () {
    var name = String(form.name || '').replace(/\s+/g, ' ').trim().slice(0, 18);
    var err = UI.$('f-err');
    if (!name) { err.textContent = t('e_noname'); UI.$('f-name').focus(); return; }
    if (form.guess !== 'o' && form.guess !== 'a') { err.textContent = t('e_noguess'); return; }
    var clash = BG.players().some(function (p) { return BG.norm(p.name) === BG.norm(name); });
    if (clash) { err.textContent = t('e_name', { name: name }); return; }
    var fact = String(form.fact || '').replace(/\s+/g, ' ').trim().slice(0, 70);
    var pid = BG.newId();
    BG.store.set('form', { name: name, guess: form.guess, fact: fact });
    BG.store.set('pid', pid);
    BG.store.set('board', null);
    joinedAt = Date.now();
    Net.set('pub/players/' + pid, { name: name, guess: form.guess, fact: fact, pin: BG.freshPin(), at: Net.SV });
    BG.Audio.play('sign');
    G.render();
  });

  UI.on('rec-go', function () {
    var who = UI.$('r-who'), code = UI.$('r-code'), err = UI.$('r-err');
    if (!who || !code) return;
    var p = BG.player(who.value);
    if (!p || p.pin !== code.value.trim()) { err.textContent = t('e_rec', { name: p ? p.name : '?' }); code.value = ''; BG.Audio.play('err'); return; }
    BG.store.set('pid', p.id);
    BG.store.set('board', null);
    recOpen = false; board = null; boardGen = -1;
    G.render();
  });

  // Dos personas con el mismo código (se registraron a la vez): quien llegó después lo cambia.
  function fixPinClash(me) {
    var ps = BG.players();
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.id === me.id || p.pin !== me.pin) continue;
      if (me.at > p.at || (me.at === p.at && me.id > p.id)) Net.set('pub/players/' + me.id + '/pin', BG.freshPin());
      return;
    }
  }

  // ---------- sala de espera ----------
  function renderLobby(me) {
    var html = '<div class="scr lobby">' +
      '<div class="card tac"><p class="kick">' + t('lob_in') + '</p><h2 class="name" id="lb-name"></h2>' +
      '<div class="codebox"><span>' + t('code_lbl') + '</span><b id="lb-code"></b><small>' + t('code_hint') + '</small></div></div>' +
      '<div class="card"><div class="lbl">' + t('lob_guess') + '</div><div class="guess sm" id="lb-guess"></div>' +
      '<div class="lbl">' + t('lob_fact') + '</div><button class="factbtn" data-act="fact-edit" id="lb-fact"></button></div>' +
      '<div id="lb-how"></div>' +
      '<p class="wait"><span class="dots"></span>' + t('lob_wait') + ' <b id="lb-n"></b></p></div>';
    UI.mount(root, 'lobby:' + BG.lang, html);
    UI.put('lb-how', howHTML());
    UI.put('lb-name', esc(me.name));
    UI.put('lb-code', me.pin.split('').map(function (d) { return '<i>' + d + '</i>'; }).join(''));
    UI.put('lb-guess', guessBtns(me.guess, 'reguess'));
    UI.put('lb-fact', me.fact ? '<span>“' + esc(me.fact) + '”</span><em>' + t('lob_edit') + '</em>' : '<span class="none">' + t('lob_nofact') + '</span>');
    UI.put('lb-n', t('lob_n', { n: BG.players().length }));
  }
  UI.on('reguess', function (el) {
    var me = G.me();
    if (!me || BG.phase() !== 'lobby') return;
    Net.set('pub/players/' + me.id + '/guess', el.getAttribute('data-v'));
    BG.Audio.play('tap');
  });
  UI.on('fact-edit', function () {
    var me = G.me();
    if (!me) return;
    sheet = { fact: me.fact };
    drawSheet();
  });
  function drawSheet() {
    var el = UI.$('modal');
    if (!sheet) return;
    el.hidden = false;
    el.__h = null;
    el.innerHTML = '<div class="sheet"><form data-submit="fact-save" novalidate><h2 class="h-pix">' + t('ed_fact_t') + '</h2>' +
      '<textarea id="s-fact" maxlength="70" rows="3" placeholder="' + esc(t('join_fact_ph')) + '">' + esc(sheet.fact) + '</textarea>' +
      '<p class="hint">' + t('join_fact_hint') + '</p>' +
      '<div class="row2"><button type="button" class="btn ghost" data-act="modal-close">' + t('cancel') + '</button><button class="btn" type="submit">' + t('save') + '</button></div></form></div>';
    var ta = UI.$('s-fact');
    if (ta) ta.focus();
  }
  UI.on('fact-save', function () {
    var me = G.me(), ta = UI.$('s-fact');
    if (me && ta) Net.set('pub/players/' + me.id + '/fact', ta.value.replace(/\s+/g, ' ').trim().slice(0, 70));
    closeModal();
  });

  // ---------- cartón ----------
  function ensureBoard(me) {
    var gen = BG.meta().gen || 0;
    if (board && boardGen === gen) return;
    var cached = BG.store.get('board', null);
    if (cached && cached.gen === gen && cached.pid === me.id && cached.b) { board = cached.b; boardGen = gen; return; }
    board = null;
    if (boardBusy) return;
    boardBusy = true;
    var size = BG.size();
    Net.get('boards/' + me.id).then(function (raw) {
      var b = BG.parseBoard(raw);
      if (b && b.gen === gen) return b;
      // Llegué con el juego empezado: armo mi cartón.
      return Net.get('boards').then(function (all) {
        var nb = BG.makeLateBoard(me.id, size, BG.stmts(size), all || {});
        nb.gen = gen;
        Net.set('boards/' + me.id, JSON.stringify(nb));
        return nb;
      });
    }).then(function (b) {
      boardBusy = false;
      if ((BG.meta().gen || 0) !== gen) { G.render(); return; }
      board = b; boardGen = gen;
      BG.store.set('board', { gen: gen, pid: me.id, b: b });
      G.render();
    }).catch(function () {
      boardBusy = false;
      setTimeout(G.render, 1500);
    });
  }

  function cellInner(me, i) {
    var c = board.c[i], sig = BG.sigAt(me.id, i), h = '';
    var req = BG.required(board, c);
    if (c.k === 'p') {
      if (req) {
        var tw = BG.targetWords(board);
        h = '<span class="tag">' + t('cell_find') + '</span><span class="tx big' + (tw.length > 1 ? ' two' : '') + '">' + tw.map(wordLabel).join(' <u>' + t('cell_or') + '</u> ') + '</span>';
      } else {
        h = '<span class="tag">' + t('cell_wild') + '</span><span class="tx big">★</span>';
      }
    } else if (c.k === 'f') {
      h = '<span class="tag">' + (req ? t('cell_who') : t('cell_wild')) + '</span><span class="tx">“' + esc(c.x) + '”</span>';
    } else if (c.k === 'b') {
      h = '<span class="tag">' + t('cell_bonus') + '</span><span class="tx">' + esc(c[BG.lang] || c.pt) + '</span>';
    } else {
      h = (c.br ? '<span class="tag">' + t('cell_bridge') + '</span>' : '') + '<span class="tx">' + esc(c[BG.lang] || c.pt) + '</span>';
    }
    if (sig) {
      var s = BG.player(sig.by);
      h += '<span class="sig">' + (c.k === 'b' ? t('m_b_done') : esc(s ? s.name : '✓')) + '</span>';
    }
    return h;
  }
  function cellClass(me, i) {
    var c = board.c[i], sig = BG.sigAt(me.id, i);
    var txt = c.k === 's' || c.k === 'b' ? (c[BG.lang] || c.pt) : (c.k === 'f' ? c.x : '');
    var len = txt.length > 44 ? ' l3' : (txt.length > 26 ? ' l2' : ' l1');
    return 'cell k-' + c.k + (c.br ? ' br' : '') + len + (sig ? ' signed' : '');
  }

  function peopleHTML(me) {
    var rows = BG.ranking(), c = BG.cells(), tot = BG.total(), goal = BG.goal();
    var h = '<h3 class="h-pix">' + t('ppl_title') + '</h3><p class="hint">' +
      (tot >= goal ? t('ppl_done', { t: tot }) : t('ppl_sub', { t: tot, r: goal - tot })) + '</p><ol class="rank">';
    rows.forEach(function (r) {
      h += '<li class="' + (r.id === me.id ? 'me ' : '') + (r.full ? 'full' : '') + '"><span class="nm">' + BG.heart(r.guess) + esc(r.name) +
        (r.id === me.id ? ' <em>(' + t('you') + ')</em>' : '') + '</span>' +
        '<span class="bar"><i style="width:' + Math.round(100 * Math.min(1, r.n / c)) + '%"></i></span><span class="ct">' + r.n + '/' + c + '</span></li>';
    });
    return h + '</ol>';
  }

  function helpHTML(me) {
    var lim = BG.limit(), w = BG.myWord(board);
    var has = function (fn) { return board.c.some(fn); };
    return howHTML() +
      '<div class="card how"><h3 class="h-pix">' + t('help_rules_t') + '</h3><ul><li>' + t('help_r1') + '</li><li>' +
      (lim >= 50 ? t('help_r2_free') : (lim === 1 ? t('help_r2_one') : t('help_r2', { n: lim }))) + '</li><li>' + t('help_r3') + '</li>' +
      (lim >= 50 ? '' : '<li>' + t('help_r5') + '</li>') +
      (has(function (c) { return c.br; }) ? '<li>' + t('help_r6') + '</li>' : '') +
      (has(function (c) { return c.k === 'b'; }) ? '<li>' + t('help_r7') + '</li>' : '') +
      '<li>' + t('help_r4') + '</li></ul></div>' +
      '<div class="card"><h3 class="h-pix">' + t('help_me') + '</h3><p class="kv"><span>' + t('join_name') + '</span><b>' + esc(me.name) + '</b></p>' +
      '<p class="kv"><span>' + t('code_chip') + '</span><b class="mono">' + esc(me.pin) + '</b></p>' +
      (w ? '<p class="kv"><span>' + t('you_are') + '</span><b>' + wordBoth(w) + '</b></p>' : '') +
      '<p class="kv"><span>' + t('lob_guess') + '</span><b class="g-' + me.guess + '">' + t(me.guess === 'o' ? 'boy' : 'girl') + '</b></p></div>';
  }

  function renderPlay(me) {
    if (!board) {
      UI.mount(root, 'wait:' + BG.lang, '<div class="scr center"><div class="spin"></div><p>' + t('loading_card') + '</p></div>');
      return;
    }
    var z = board.z, n = z * z, i, cells = '';
    for (i = 0; i < n; i++) cells += '<button class="cell" id="c-' + i + '" data-act="cell" data-i="' + i + '"></button>';
    var html = '<div class="scr play"><div class="decode" id="g-decode"></div>' +
      '<section class="tabp" id="tab-card"><div class="chips" id="g-chips"></div><div class="grid z' + z + '" id="g-grid">' + cells + '</div><p class="tip" id="g-tip"></p>' +
      '<div id="g-back"></div></section>' +
      '<section class="tabp" id="tab-people" hidden><div id="g-people"></div></section>' +
      '<section class="tabp" id="tab-help" hidden><div id="g-help"></div></section></div>' +
      '<nav class="tabs" id="g-tabs"></nav>';
    if (UI.mount(root, 'play:' + BG.lang + ':' + z + ':' + boardGen + ':' + me.id, html)) seen = { pid: me.id, n: -1, lines: 0 };

    var mine = BG.count(me.id), w = BG.myWord(board);
    UI.put('g-decode', G.decodeHTML());
    UI.put('g-chips',
      (w ? '<span class="chip word"><small>' + t('you_are') + '</small> ' + wordLabel(w) + '</span>' : '<span class="chip word">' + esc(me.name) + '</span>') +
      '<button class="chip code" data-act="code">' + '<small>' + t('code_chip') + '</small> <b class="mono">' + (showCode ? esc(me.pin) : '•••') + '</b></button>');
    for (i = 0; i < n; i++) { UI.cls('c-' + i, cellClass(me, i)); UI.put('c-' + i, cellInner(me, i)); }
    var rule = ruleLine(true);
    UI.put('g-tip', mine >= n ? '<b class="ok">' + t('play_full') + '</b>' : t('play_tip') + (rule ? '<span class="rule">' + rule + '</span>' : ''));
    UI.put('g-back', BG.phase() === 'done' ? '<button class="btn ghost wide" data-act="card-back">' + t('done_back') + '</button>' : '');
    UI.put('g-tabs', [['card', t('tab_card') + ' ' + mine + '/' + n], ['people', t('tab_people') + ' ' + BG.players().length], ['help', t('tab_help')]].map(function (x) {
      return '<button data-act="tab" data-v="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    }).join(''));
    UI.show('tab-card', tab === 'card');
    UI.show('tab-people', tab === 'people');
    UI.show('tab-help', tab === 'help');
    if (tab === 'people') UI.put('g-people', peopleHTML(me));
    if (tab === 'help') UI.put('g-help', helpHTML(me));

    // festejos
    var lines = BG.linesDone(me.id);
    if (seen.n >= 0 && mine > seen.n) {
      if (mine >= n) { UI.toast(t('play_full'), 'big'); BG.Audio.play('full'); UI.buzz([60, 60, 60, 60, 200]); }
      else if (lines > seen.lines) { UI.toast(t('play_line'), 'big'); BG.Audio.play('line'); UI.buzz([60, 60, 120]); }
    }
    seen.n = mine; seen.lines = lines;
  }

  UI.on('tab', function (el) { tab = el.getAttribute('data-v'); G.render(); });
  UI.on('code', function () {
    showCode = !showCode;
    G.render();
    if (showCode) setTimeout(function () { showCode = false; G.render(); }, 5000);
  });
  UI.on('card-back', function () { viewCard = false; G.render(); });
  UI.on('card-view', function () { viewCard = true; tab = 'card'; G.render(); });

  // ---------- firmar ----------
  UI.on('cell', function (el) {
    var me = G.me();
    if (!me || !board) return;
    modal = { i: +el.getAttribute('data-i'), digits: '', err: '', ok: '', shake: 0 };
    BG.Audio.play('tap');
    drawModal();
  });

  function closeModal() {
    modal = null; sheet = null;
    var el = UI.$('modal');
    el.hidden = true; el.innerHTML = ''; el.__h = null;
  }
  G.closeModal = closeModal;
  UI.on('modal-close', closeModal);

  function drawModal() {
    var me = G.me(), el = UI.$('modal');
    if (!modal || !me || !board) return closeModal();
    var c = board.c[modal.i], sig = BG.sigAt(me.id, modal.i), req = BG.required(board, c), h = '';
    var kick, main, sub = '';
    if (c.k === 'p' && req) {
      kick = t('m_p');
      main = BG.targetWords(board).map(wordBoth).join(' <u>' + t('cell_or') + '</u> ');
      sub = t('m_p_tx', { me: wordLabel(BG.myWord(board)), them: BG.targetWords(board).map(wordLabel).join(' ' + t('cell_or') + ' ') });
    } else if (c.k === 'f' && req) {
      kick = t('m_f'); main = '“' + esc(c.x) + '”';
    } else if (c.k === 's' || c.k === 'b') {
      kick = t(c.k === 'b' ? 'm_b' : (c.br ? 'm_br' : 'm_s')); main = '“' + esc(c[BG.lang] || c.pt) + '”';
      var other = c[BG.lang === 'es' ? 'pt' : 'es'];
      if (other && other !== (c[BG.lang] || c.pt)) sub = esc(other);
    } else {
      kick = t('cell_wild'); main = c.k === 'f' ? '“' + esc(c.x) + '”' : '★'; sub = t('m_wild');
    }
    h += '<div class="sheet sign"><button class="x" data-act="modal-close" aria-label="' + esc(t('m_close')) + '">✕</button>' +
      '<p class="kick">' + kick + '</p><p class="stmt">' + main + '</p>' + (sub ? '<p class="stmt2">' + sub + '</p>' : '');
    if (modal.ok) {
      h += '<div class="okbox"><p class="kick ok">' + t(c.k === 'b' ? 'm_b_ok' : 'm_ok') + '</p><p class="bigsig">' + esc(modal.ok) + '</p></div>';
    } else if (sig) {
      var s = BG.player(sig.by);
      h += '<div class="okbox"><p class="hint">' + t(c.k === 'b' ? 'm_b_by' : 'm_by') + '</p><p class="bigsig">' + (c.k === 'b' ? t('m_b_done') : esc(s ? s.name : '?')) + '</p></div>' +
        '<div class="row2"><button class="btn ghost" data-act="undo">' + (UI.isArmed('undo') ? t('m_undo2') : t('m_undo')) + '</button>' +
        '<button class="btn" data-act="modal-close">' + t('m_close') + '</button></div>';
    } else if (c.k === 'b') {
      h += '<p class="pass">' + t('m_b_tx') + '</p><button class="btn big go" data-act="bonus">' + t('m_b_go') + '</button>';
    } else {
      if (c.k === 's') {
        var rule = ruleLine(true), used = BG.usedSigners(me.id, board);
        if (c.br) h += '<p class="note br">' + t('m_br_tx') + '</p>';
        if (rule) h += '<p class="note">' + rule + (used.length ? ' ' + esc(t('m_used', { names: used.join(', ') })) : '') + '</p>';
      }
      h += '<p class="pass">' + t('m_pass') + '</p><div class="pin' + (modal.shake ? ' shake' : '') + '">';
      for (var d = 0; d < 3; d++) h += '<i class="' + (d < modal.digits.length ? 'f' : '') + '">' + (d < modal.digits.length ? '●' : '') + '</i>';
      h += '</div><p class="err" role="alert">' + esc(modal.err) + '</p>';
      if (Net.demo && BG.Demo) h += BG.Demo.signHelper(me, board, modal.i);
      h += '<div class="pad">';
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].forEach(function (k) {
        h += k === '' ? '<span></span>' : '<button data-act="key" data-k="' + k + '"' + (k === 'del' ? ' aria-label="borrar" class="del"' : '') + '>' + (k === 'del' ? '⌫' : k) + '</button>';
      });
      h += '</div>';
    }
    h += '</div>';
    el.hidden = false;
    UI.put(el, h);
  }

  function trySign(pin) {
    var me = G.me();
    if (!modal || !me || !board) return;
    var res = BG.checkSign(me.id, board, modal.i, pin);
    if (res.ok) {
      Net.set('pub/sigs/' + me.id + '/c' + modal.i, { by: res.signer.id, at: Net.SV });
      modal.ok = res.signer.name; modal.err = '';
      BG.Audio.play('sign'); UI.buzz(40);
      var mine = modal;
      setTimeout(function () { if (modal === mine) closeModal(); }, 1200);
    } else {
      modal.err = t(res.err, { name: res.signer ? res.signer.name : '', n: res.n, lim: res.lim });
      modal.digits = ''; modal.shake = (modal.shake || 0) + 1;
      BG.Audio.play('err'); UI.buzz([30, 40, 30]);
    }
    drawModal();
  }
  G.trySign = trySign;

  UI.on('key', function (el) {
    if (!modal || modal.ok) return;
    var k = el.getAttribute('data-k');
    modal.shake = 0;
    if (k === 'del') modal.digits = modal.digits.slice(0, -1);
    else if (modal.digits.length < 3) modal.digits += k;
    modal.err = modal.digits.length ? '' : modal.err;
    BG.Audio.play('tap');
    if (modal.digits.length === 3) { var pin = modal.digits; drawModal(); setTimeout(function () { trySign(pin); }, 120); return; }
    drawModal();
  });
  // El bonus no lo firma nadie: lo marca el dueño del cartón cuando lo cumple.
  UI.on('bonus', function () {
    var me = G.me();
    if (!modal || !me || !board || !board.c[modal.i] || board.c[modal.i].k !== 'b' || BG.sigAt(me.id, modal.i)) return;
    Net.set('pub/sigs/' + me.id + '/c' + modal.i, { by: me.id, at: Net.SV });
    modal.ok = t('m_b_done'); modal.err = '';
    BG.Audio.play('sign'); UI.buzz(40);
    var mine = modal;
    setTimeout(function () { if (modal === mine) closeModal(); }, 1200);
    drawModal();
  });
  UI.on('undo', function () {
    var me = G.me();
    if (!modal || !me) return;
    if (!UI.twice('undo')) { drawModal(); return; }
    Net.remove('pub/sigs/' + me.id + '/c' + modal.i);
    closeModal();
  });

  // ---------- revelación ----------
  function renderWatch() {
    UI.mount(root, 'watch:' + BG.lang, '<div class="scr watch"><div class="arrow" aria-hidden="true">▲<br>▲<br>▲</div><h1 class="h-pix">' + t('watch_t') + '</h1><p>' + t('watch_s') + '</p></div>');
  }

  // La bendición de la pantalla final (y el saludo navideño), en el idioma del celular.
  function blessHTML() {
    var v = BG.verse(2), h = '';
    if (BG.xmas()) h += '<span class="xm">' + t('xmas_hi') + '</span>';
    if (v) h += '“' + esc(v[BG.lang] || v.pt) + '”' + (v.ref ? '<em>' + esc(v.ref) + '</em>' : '');
    return h ? '<p class="bless">' + h + '</p>' : '';
  }

  function renderDone(me) {
    var ans = BG.meta().answer === 'o' ? 'o' : 'a', right = me.guess === ans;
    var ps = BG.players(), ok = ps.filter(function (p) { return p.guess === ans; }).length;
    var html = '<div class="scr done ' + ans + '"><img class="pix stork" src="img/stork_' + (ans === 'a' ? 'pink' : 'blue') + '_b.png" alt="" width="68" height="74">' +
      '<h1 class="bigreveal">' + t('done_' + ans) + '</h1>' +
      '<div class="card tac verdict ' + (right ? 'yes' : 'no') + '"><p class="h-pix">' + (right ? t('done_right') : esc(t('done_wrong', { g: t(me.guess === 'o' ? 'boy' : 'girl') }))) + '</p>' +
      '<p class="hint">' + t('done_stats', { n: ok, t: ps.length }) + '</p>' + blessHTML() + '</div>' +
      '<button class="btn ghost wide" data-act="card-view">' + t('done_card') + '</button></div>';
    if (UI.mount(root, 'done:' + BG.lang + ':' + ans + ':' + right + ':' + ok + ':' + ps.length + ':' + BG.xmas(), html)) {
      if (seen.done !== ans) {
        seen.done = ans;
        UI.buzz(right ? [80, 60, 80, 60, 300] : [300]);
        BG.Audio.play(right ? 'full' : 'line');
      }
    }
  }

  function renderDoneAnon() {
    var ans = BG.meta().answer === 'o' ? 'o' : 'a';
    UI.mount(root, 'doneanon:' + BG.lang + ':' + ans, '<div class="scr done ' + ans + '"><img class="pix stork" src="img/stork_' + (ans === 'a' ? 'pink' : 'blue') + '_b.png" alt="" width="68" height="74">' +
      '<h1 class="bigreveal">' + t('done_' + ans) + '</h1><p class="hint">' + t('closed_t') + '</p></div>');
  }

  // ---------- dibujo general ----------
  G.render = function () {
    if (!root) return;
    if (!Net.loaded) { UI.mount(root, BG.loadingKey(), BG.loadingHTML()); return; }
    var me = G.me(), ph = BG.phase();
    if (!me) {
      if (G.pid() && Date.now() - joinedAt < 6000) return;     // mi registro va en camino
      board = null; boardGen = -1;
      if (modal || sheet) closeModal();
      // Con la revelación en marcha (o ya hecha) no entra nadie nuevo: así nadie "adivina" después.
      if (ph === 'reveal') return renderWatch();
      if (ph === 'done' && BG.meta().answer) return renderDoneAnon();
      return renderJoin();
    }
    recOpen = false;
    fixPinClash(me);
    if (ph === 'lobby') {
      board = null; boardGen = -1; viewCard = false; tab = 'card';
      if (modal) closeModal();
      return renderLobby(me);
    }
    ensureBoard(me);
    if (ph === 'reveal') { if (modal || sheet) closeModal(); return renderWatch(); }
    if (ph === 'done' && BG.meta().answer && !viewCard) { if (modal || sheet) closeModal(); return renderDone(me); }
    renderPlay(me);
    if (modal) drawModal();
  };

  G.start = function (el) {
    root = el;
    root.className = 'app guest';
    UI.remount(root);
    G.render();
  };
  G.stop = function () { closeModal(); root = null; };
  G.snapshot = function () { return { form: form, tab: tab }; };
})();
