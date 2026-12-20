// Pantalla grande: sala de espera con QR, avance del mensaje, y la revelación con la Agente Cegonha.
// La respuesta (menino / menina) se guarda SOLO en este aparato y se escribe en la base
// en el instante de la revelación: ningún celular puede verla antes.
(function () {
  'use strict';
  var BG = window.BG, Net = BG.Net, UI = BG.UI, esc = BG.esc, t = BG.t, A = BG.Audio;
  var TV = BG.TV = {};
  TV.speed = 1;                      // las pruebas lo suben para no esperar

  var root = null, stage = null;
  var clicked = false, setupOpen = false, skipArm = false;
  var beatTimer = null, scrTimer = null, feedTimer = null;
  var prev = null, feed = [], feedShownAt = 0;
  var lastRt;                        // undefined = todavía no vi el primer dato
  var run = null;                    // secuencia de revelación en curso
  var vis = null, raf = 0;           // lo que dibuja el lienzo
  var IMG = {}, imgAsked = false;

  function secret() { var s = BG.store.get('tvsecret', null); return s === 'o' || s === 'a' ? s : null; }
  TV.armed = function () { return !!secret(); };

  // ---------- latido: el panel de los papás sabe que la pantalla está abierta ----------
  function beat() {
    if (!Net.loaded) return;
    if (secret()) Net.set('pub/tv', { hb: Net.SV, armed: true });
    else if (root) Net.set('pub/tvu', Net.SV);
  }
  function ensureBeat() { if (!beatTimer) { beat(); beatTimer = setInterval(beat, 5000); } }
  TV.service = function () { ensureBeat(); };          // en el ensayo corre aunque no se esté mirando la pantalla
  TV.prime = function () { if (lastRt === undefined) lastRt = BG.meta().rt || null; };

  // ---------- esqueleto ----------
  function skeleton() {
    var step = function (pt, es) { return '<li><span>' + pt + '<small>' + es + '</small></span></li>'; };
    return '<div class="tv-stage" id="tv-stage"><div class="tv-bg"></div><div class="snow" aria-hidden="true"></div><div id="tv-dash">' +
      '<header class="tv-top"><span class="rec"><i></i><b id="tv-kick"></b></span><span class="pa" id="tv-pa"></span></header>' +
      '<section class="tv-sec" id="tv-lobby" hidden>' +
      '<div class="lb-qr"><div class="qrbox" id="tv-qr"></div><p class="url" id="tv-url"></p></div>' +
      '<div class="lb-how"><h1 class="tv-logo"><span>BINGO</span><b>DO BEBÊ<i class="xtag">ESPECIAL DE NATAL</i></b></h1><ol class="steps">' +
      step('Aponte a câmera do celular para o código', 'Apunta la cámara del celular al código') +
      step('Escreva seu nome e dê seu palpite: menino ou menina?', 'Escribe tu nombre y tu apuesta: ¿niño o niña?') +
      step('Guarde seu código secreto. Ele é a sua assinatura!', 'Guarda tu código secreto. ¡Es tu firma!') + '</ol></div>' +
      '<div class="lb-names"><h2 id="tv-n"></h2><div class="names" id="tv-names"></div></div></section>' +
      '<section class="tv-sec" id="tv-play" hidden><div class="pl-main"><div class="tiles big" id="tv-tiles"></div>' +
      '<div class="meter"><div class="pctbig" id="tv-pct"></div><div class="mright"><p class="state" id="tv-state"></p>' +
      '<div class="bar huge"><i id="tv-bar"></i><u style="left:15%"></u><u style="left:30%"></u><u style="left:45%"></u><u style="left:60%"></u><u style="left:80%"></u></div>' +
      '<p class="count" id="tv-count"></p></div></div><p class="plhint" id="tv-hint"></p></div>' +
      '<aside class="pl-side"><h2>NA FRENTE</h2><ol class="tvrank" id="tv-rank"></ol><div id="tv-lowbox"><h2>PRECISAM DE AJUDA</h2><ol class="tvrank low" id="tv-low"></ol></div></aside></section>' +
      '<footer class="tv-foot"><div class="tug" id="tv-tug"></div><div class="ticker" id="tv-ticker"></div><div class="miniqr" id="tv-miniqr"></div></footer></div>' +
      // la revelación: escena de pixeles + textos encima
      '<div class="tv-rev" id="tv-rev" hidden><canvas id="rv-scene" width="480" height="270"></canvas><div class="rv-crt"></div>' +
      '<div class="rv-hud" id="rv-hud" hidden><span class="l"><i></i>SINAL PIRATA</span><span class="r" id="rv-clock"></span></div>' +
      '<div class="rv-card" id="rv-card" hidden><b>SINAL INTERROMPIDO</b><span>SEÑAL INTERRUMPIDA</span></div>' +
      '<div class="rv-bars" id="rv-bars" hidden><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="rv-load" id="rv-load" hidden><p class="lt">DESENCRIPTANDO A ÚLTIMA LETRA<span class="dots"></span></p><div class="tiles big" id="rv-tiles"></div>' +
      '<div class="lrow"><div class="lbar"><i id="rv-lbar"></i></div><b id="rv-lpct"></b></div></div>' +
      '<div class="rv-dlg" id="rv-dlg" hidden><span class="who" id="rv-who"></span>' +
      '<div class="row pt"><b>PT</b><p id="rv-pt"></p></div><div class="row es"><b>ES</b><p id="rv-es"></p></div><i class="nx"></i></div>' +
      '<div class="rv-count" id="rv-count" hidden></div>' +
      '<div class="rv-fin" id="rv-fin" hidden><h1 id="rv-big"></h1><h2 id="rv-big2"></h2><div class="cong" id="rv-cong"></div>' +
      '<div class="rv-res" id="rv-res"></div><div class="rv-bless" id="rv-bless"></div></div>' +
      '<canvas id="rv-conf" width="960" height="540"></canvas><div class="rv-flash" id="rv-flash"></div></div>' +
      '<div class="lights" aria-hidden="true"></div>' +
      '<div class="tv-lock" id="tv-lockmark" hidden></div>' +
      '<div class="tv-setup" id="tv-setup" hidden></div></div>';
  }

  function fit() {
    if (!root || !stage) return;
    var w = root.clientWidth, h = root.clientHeight;
    var s = Math.min(w / 1920, h / 1080) || 0.1;
    stage.style.transform = 'translate(' + Math.round((w - 1920 * s) / 2) + 'px,' + Math.round((h - 1080 * s) / 2) + 'px) scale(' + s + ')';
  }

  function loadImages() {
    if (imgAsked) return;
    imgAsked = true;
    ['sky', 'stork_a', 'stork_b', 'stork_pink_a', 'stork_pink_b', 'stork_blue_a', 'stork_blue_b', 'bundle_q', 'bundle_pink', 'bundle_blue', 'hat'].forEach(function (n) {
      var im = new Image();
      im.src = 'img/' + n + '.png';
      IMG[n] = im;
    });
  }

  // ---------- preparación (clic para el sonido, guardar la respuesta) ----------
  function drawSetup() {
    var el = UI.$('tv-setup');
    if (!el) return;
    var needClick = !clicked && !(Net.demo && A.ready());
    var needArm = !secret() && !skipArm;
    var show = needClick || needArm || setupOpen;
    UI.show(el, show);
    UI.show('tv-lockmark', !!secret() && !show);
    UI.put('tv-lockmark', '<i></i>RESPOSTA GUARDADA');
    if (!show) return;
    var h = '<div class="box">';
    if (needClick) {
      h += '<h2>' + t('tv_s1_t') + '</h2><p>' + t('tv_s1_p') + '</p><button class="btn big" data-act="tv-click">' + t('tv_s1_b') + '</button>';
    } else {
      var hasPin = Net.demo || !!BG.meta().hk;
      h += '<h2>' + t('tv_s2_t') + '</h2><p>' + t('tv_s2_p') + '</p><p class="warn">' + t('tv_s2_warn') + '</p>';
      if (!hasPin) {
        h += '<p class="warn">' + t('tv_s2_nopin', { u: '<code>' + esc(BG.guestUrl() + '#host') + '</code>' }) + '</p>';
      } else {
        if (!Net.demo) h += '<label for="tv-pin">' + t('tv_s2_pin') + '</label><input id="tv-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off">';
        h += '<p class="err" id="tv-pin-err" role="alert"></p><div class="pick"><button class="gbtn o" data-act="tv-arm" data-v="o">' + BG.heart() + '<span>MENINO</span></button>' +
          '<button class="gbtn a" data-act="tv-arm" data-v="a">' + BG.heart() + '<span>MENINA</span></button></div>';
      }
      h += '<button class="link" data-act="tv-skip">' + (secret() ? t('cancel') : t('tv_s2_skip')) + '</button>';
    }
    h += '<p class="keys">' + t('tv_keys') + '</p></div>';
    UI.put(el, h);
  }

  UI.on('tv-click', function () {
    clicked = true;
    A.unlock();
    try { var p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* no se pudo: sigue en ventana */ }
    wake();
    TV.render();
  });
  UI.on('tv-arm', function (el) {
    var pin = UI.$('tv-pin'), err = UI.$('tv-pin-err');
    if (!Net.demo && !BG.Host.pinOk(pin ? pin.value.trim() : '')) { if (err) err.textContent = t('e_pin'); if (pin) pin.value = ''; A.play('err'); return; }
    BG.store.set('tvsecret', el.getAttribute('data-v'));
    setupOpen = false; skipArm = false;
    Net.remove('pub/tvu');
    beat();
    UI.toast(t('tv_s2_ok'));
    A.play('line');
    TV.render();
  });
  UI.on('tv-skip', function () { skipArm = true; setupOpen = false; TV.render(); });

  var wakeLock = null;
  function wake() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }, function () {});
    } catch (e) { /* sin bloqueo de pantalla */ }
  }
  function onVis() { if (root && clicked && !document.hidden) wake(); }

  function onKey(e) {
    if (!root || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var k = (e.key || '').toLowerCase();
    if (k === 'f') {
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } catch (err) { /* no disponible */ }
    } else if (k === 'm') {
      A.setMuted(!A.muted);
      UI.toast(A.muted ? 'SOM DESLIGADO' : 'SOM LIGADO');
    } else if (k === 'k') {
      if (!run) { setupOpen = true; skipArm = false; TV.render(); }
    }
  }

  function qrText() { return Net.demo ? 'Ensaio do Bingo do Bebê: no jogo real, este QR abre o link dos convidados.' : BG.guestUrl(); }

  // ---------- sala de espera ----------
  function chip(p) { return '<span class="nchip ' + p.guess + '">' + BG.heart() + esc(p.name) + '</span>'; }

  function drawLobby() {
    var ps = BG.players(), url = BG.guestUrl();
    UI.put('tv-qr', BG.qrSvg(qrText()));
    UI.put('tv-url', esc(url.replace(/^https?:\/\//, '').replace(/\/(index\.html)?$/, '')));
    UI.put('tv-n', ps.length ? 'JÁ ESTÃO NO JOGO: <b>' + ps.length + '</b>' : 'SEJA A PRIMEIRA PESSOA A ENTRAR!');
    var el = UI.$('tv-names');
    UI.cls(el, 'names ' + (ps.length > 40 ? 'xs' : (ps.length > 24 ? 's' : (ps.length > 12 ? 'm' : 'l'))));
    syncChips(el, ps);
  }
  // Agrega y quita nombres sin redibujar los que ya estaban (así solo "salta" el nuevo).
  function syncChips(el, ps) {
    var have = {}, want = {}, i, kids = Array.prototype.slice.call(el.children);
    ps.forEach(function (p) { want[p.id] = p; });
    kids.forEach(function (k) {
      var id = k.getAttribute('data-id'), p = want[id];
      if (!p) { el.removeChild(k); return; }
      have[id] = 1;
      var sig = p.guess + '|' + p.name;
      if (k.getAttribute('data-s') !== sig) { k.className = 'nchip ' + p.guess; k.innerHTML = BG.heart() + esc(p.name); k.setAttribute('data-s', sig); }
    });
    for (i = 0; i < ps.length; i++) {
      if (have[ps[i].id]) continue;
      var s = document.createElement('span');
      s.className = 'nchip ' + ps[i].guess;
      s.setAttribute('data-id', ps[i].id);
      s.setAttribute('data-s', ps[i].guess + '|' + ps[i].name);
      s.innerHTML = BG.heart() + esc(ps[i].name);
      el.appendChild(s);
    }
  }

  // ---------- juego ----------
  function drawTiles(id, open, last) {
    var el = UI.$(id);
    if (!el) return;
    if (!el.children.length) {
      var h = '';
      for (var i = 0; i < 6; i++) h += '<i class="tile off"></i>';
      el.innerHTML = h;
    }
    for (var j = 0; j < 5; j++) {
      var tile = el.children[j], on = j < open;
      if (on && tile.className.indexOf('on') < 0) { tile.className = 'tile on pop'; tile.textContent = BG.WORD[j]; }
      else if (!on && tile.className.indexOf('off') < 0) { tile.className = 'tile off'; }
    }
    var lt = el.children[5];
    if (last === 'a' || last === 'o') { lt.className = 'tile on last ' + last; lt.textContent = last === 'a' ? 'A' : 'O'; }
    else if (last === 'spin') { if (lt.className.indexOf('spin') < 0) lt.className = 'tile spin'; }
    else { var c = 'tile lock' + (last === 'hot' ? ' hot' : ''); if (lt.className !== c) lt.className = c; lt.textContent = '?'; }
  }
  function scramble() {
    if (!root) return;
    var list = root.querySelectorAll('.tiles.big .tile.off');
    for (var i = 0; i < list.length; i++) list[i].textContent = BG.GLYPHS.charAt(Math.floor(Math.random() * BG.GLYPHS.length));
  }

  function rankRow(r, c, pos) {
    return '<li class="' + (r.full ? 'full' : '') + '"><span class="pos">' + pos + '</span><span class="nm ' + r.guess + '">' + BG.heart() + esc(r.name) + '</span>' +
      '<span class="bar"><i style="width:' + Math.round(100 * Math.min(1, r.n / c)) + '%"></i></span><span class="ct">' + r.n + '/' + c + '</span></li>';
  }

  function drawPlay() {
    var p = BG.progress(), tot = BG.total(), goal = BG.goal(), open = BG.lettersOpen(p), full = p >= 1;
    drawTiles('tv-tiles', open, full ? 'hot' : '');
    UI.put('tv-pct', Math.floor(p * 100) + '<small>%</small>');
    UI.put('tv-state', full ? 'MENSAGEM PRONTA!' : 'DESENCRIPTANDO<span class="dots"></span>');
    var bar = UI.$('tv-bar');
    if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    UI.put('tv-count', '<b>' + tot + '</b> de ' + goal + ' assinaturas');
    drawHint();
    var rows = BG.ranking(), c = BG.cells(), topN = rows.length > 9 ? 5 : Math.min(rows.length, 8);
    UI.put('tv-rank', rows.slice(0, topN).map(function (r, i) { return rankRow(r, c, i + 1); }).join(''));
    var low = rows.length > 9 ? rows.filter(function (r) { return !r.full; }).slice(-4).reverse() : [];
    UI.show('tv-lowbox', low.length > 0);
    UI.put('tv-low', low.map(function (r) { return rankRow(r, c, '!'); }).join(''));
  }

  // La pista de abajo rota cada pocos segundos: avance y regla de las firmas, en portugués y en español.
  function drawHint() {
    if (!root || BG.phase() === 'lobby') return;
    var tot = BG.total(), goal = BG.goal(), left = Math.max(0, goal - tot), lim = BG.limit(), list;
    if (BG.progress() >= 1) {
      list = ['Falta só a última letra… e só os papais podem liberar.', 'Falta solo la última letra… y solo los papás pueden liberarla.'];
    } else {
      list = ['Cada assinatura decifra um pouco mais. Faltam <b>' + left + '</b>!', 'Cada firma descifra un poco más. ¡Faltan <b>' + left + '</b>!'];
      if (lim === 1) list.push('Cada pessoa só pode assinar <b>1 frase</b> por cartela. Escolham bem!', 'Cada persona solo puede firmar <b>1 frase</b> por cartón. ¡Elijan bien!');
      else if (lim < 50) list.push('A mesma pessoa assina no máximo <b>' + lim + ' frases</b> por cartela.', 'La misma persona firma máximo <b>' + lim + ' frases</b> por cartón.');
    }
    UI.put('tv-hint', list[Math.floor(Date.now() / 7000) % list.length]);
  }

  function drawFoot() {
    var v = BG.votes(), n = v.o + v.a;
    var wo = n ? Math.round(100 * v.o / n) : 50;
    UI.put('tv-tug', '<span class="lab o">TIME MENINO <b>' + v.o + '</b></span><span class="rope"><i class="o" style="width:' + wo + '%"></i><i class="a" style="width:' + (100 - wo) + '%"></i></span><span class="lab a"><b>' + v.a + '</b> TIME MENINA</span>');
    UI.put('tv-miniqr', BG.phase() === 'lobby' ? '' : BG.qrSvg(qrText()) + '<span>CHEGOU AGORA?<br>ENTRE AQUI</span>');
  }

  // ---------- novedades (cinta de abajo y sonidos) ----------
  function snap() {
    var s = { players: {}, sigs: {}, lines: {}, open: BG.lettersOpen(BG.progress()), full: BG.progress() >= 1, phase: BG.phase() };
    BG.players().forEach(function (p) {
      s.players[p.id] = p.name;
      s.lines[p.id] = BG.linesDone(p.id);
      var m = BG.sigsOf(p.id), c = BG.cells(), o = {};
      for (var k in m) if (+k.slice(1) < c && m[k] && m[k].by) o[k] = m[k].by;
      s.sigs[p.id] = o;
    });
    return s;
  }
  function say(html, kind) { feed.push({ h: html, k: kind || '' }); if (feed.length > 6) feed.splice(0, feed.length - 6); }
  function diff() {
    var cur = snap(), old = prev, c = BG.cells();
    prev = cur;
    if (!old) return;
    var id, k, name = function (pid) { return '<b>' + esc(cur.players[pid] || '?') + '</b>'; };
    var joins = 0, signs = 0, bonus = BG.bonusText();
    for (id in cur.players) {
      if (!(id in old.players)) { joins++; if (joins <= 3) say(name(id) + ' entrou no jogo', 'join'); continue; }
      var was = old.sigs[id] || {}, now = cur.sigs[id] || {}, count = 0;
      for (k in now) {
        count++;
        if (was[k]) continue;
        signs++;
        if (signs > 3) continue;
        if (now[k] === id) say(name(id) + (bonus ? ': “' + esc(bonus) + '” <b>★ BÔNUS</b>' : ' marcou um <b>★ BÔNUS</b>'), 'sign');
        else say(name(now[k]) + ' assinou a cartela de ' + name(id), 'sign');
      }
      if (count >= c && Object.keys(was).length < c) { say('CARTELA CHEIA! ' + name(id) + ' completou tudo', 'full'); A.play('full'); }
      else if (cur.lines[id] > (old.lines[id] || 0)) { say('BINGO! ' + name(id) + ' fechou uma linha', 'line'); A.play('line'); }
    }
    if (joins) A.play('join');
    if (signs) A.play('tick');
    if (cur.phase === 'play' && old.phase === 'play') {
      if (cur.open > old.open) { say('LETRA DECIFRADA: <b>' + BG.WORD.slice(0, cur.open).join(' ') + '</b>', 'letter'); A.play('letter'); pulse(); }
      if (cur.full && !old.full) { say('MENSAGEM PRONTA! CHAMEM OS PAPAIS', 'letter'); setTimeout(function () { A.play('ready'); }, 900); }
    }
    if (cur.phase === 'play' && old.phase === 'lobby') { say('VALENDO! PROCUREM ASSINATURAS', 'letter'); A.play('line'); }
  }
  function pulse() {
    var el = UI.$('tv-play');
    if (!el) return;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  }
  function pumpFeed() {
    drawHint();
    if (!root || !feed.length || Date.now() - feedShownAt < 2600) return;
    var f = feed.shift(), el = UI.$('tv-ticker');
    feedShownAt = Date.now();
    if (!el) return;
    el.className = 'ticker';
    void el.offsetWidth;
    el.className = 'ticker show ' + f.k;
    el.innerHTML = '<span>' + f.h + '</span>';
  }

  // ---------- lienzo de la revelación ----------
  // La escena es la del video de la Agente Cigüeña: 480 x 270 pixeles ampliados x4.
  var HOR = 150;                     // línea del horizonte
  var HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  var stars = [], flakes = [], hearts = [], confetti = [], burst = [], noiseCv = null, gridCv = null;
  function initVis() {
    var i;
    vis = { mode: 'off', t0: performance.now(), talk: false, hopUntil: 0, conf: '', loadAt: 0, loadLen: 1, finAt: 0, xmas: BG.xmas() };
    stars = [];
    for (i = 0; i < 70; i++) stars.push([Math.floor(Math.random() * 480), Math.floor(Math.random() * 118), Math.random() * 6.28]);
    flakes = [];
    for (i = 0; i < 90; i++) flakes.push([Math.random() * 480, Math.random() * 280, 9 + Math.random() * 16, Math.random() * 6.28, Math.random() < 0.25 ? 2 : 1]);
    hearts = [];
    for (i = 0; i < 26; i++) hearts.push([10 + Math.random() * 460, 0.4 + Math.random() * 7.1, 2 + Math.floor(Math.random() * 2), i % 3]);
    confetti = []; burst = [];
  }
  function ok(im) { return im && im.complete && im.naturalWidth; }
  // Las líneas del piso que se abren en abanico no cambian: se dibujan una sola vez.
  function gridLayer() {
    if (gridCv) return gridCv;
    gridCv = document.createElement('canvas');
    gridCv.width = 480; gridCv.height = 270;
    var g = gridCv.getContext('2d'), k, y;
    g.fillStyle = '#ff2a6d';
    for (k = -14; k <= 14; k++) {
      var x0 = 240 + k * 5, x1 = 240 + k * 64;
      for (y = HOR; y < 270; y++) g.fillRect(Math.round(x0 + (x1 - x0) * (y - HOR) / (270 - HOR)), y, 1, 1);
    }
    g.fillStyle = '#ff78c8';
    g.fillRect(0, HOR, 480, 1);
    return gridCv;
  }
  function sparkle(c, x, y, n, col) {
    c.fillStyle = col;
    c.fillRect(x - n, y, 2 * n + 1, 1);
    c.fillRect(x, y - n, 1, 2 * n + 1);
  }
  function pine(c, x, h, now, seed) {             // pinito de Navidad parado en el horizonte, con foquitos
    var y0 = HOR - h, i;
    c.fillStyle = '#3a2210';
    c.fillRect(x - 1, HOR - 3, 2, 3);
    for (i = 0; i < h - 3; i++) {
      var tier = i % Math.ceil((h - 3) / 3), w = 1 + Math.floor(i / Math.ceil((h - 3) / 3)) * 2 + tier;
      c.fillStyle = i % 2 ? '#0e4a36' : '#125c42';
      c.fillRect(x - w, y0 + i, 2 * w, 1);
    }
    c.fillStyle = '#ffd23f';
    c.fillRect(x - 1, y0 - 2, 2, 2);
    var cols = ['#ff4d5e', '#ffd23f', '#2ec5ff', '#ff5fa2', '#ffffff'];
    for (i = 0; i < 6; i++) {
      if ((Math.floor(now / 420) + i + seed) % 3 === 0) continue;
      c.fillStyle = cols[(i + seed) % cols.length];
      var ly = y0 + 4 + Math.floor(i * (h - 8) / 6), lw = Math.max(1, Math.floor((ly - y0) / 3));
      c.fillRect(x + ((i * 7 + seed * 3) % (2 * lw + 1)) - lw, ly, 1, 1);
    }
  }
  function drawHeart(c, x, y, s, col, edge) {
    var i, j;
    c.fillStyle = edge;
    for (j = 0; j < HEART.length; j++) for (i = 0; i < 7; i++) if (HEART[j].charAt(i) === 'X') c.fillRect(x + (i - 1) * s, y + (j - 1) * s, 3 * s, 3 * s);
    c.fillStyle = col;
    for (j = 0; j < HEART.length; j++) for (i = 0; i < 7; i++) if (HEART[j].charAt(i) === 'X') c.fillRect(x + i * s, y + j * s, s, s);
  }

  function drawPix(c, now) {
    var t = (now - vis.t0) / 1000, i;
    if (ok(IMG.sky)) c.drawImage(IMG.sky, 0, 0, 480, 270);
    else { c.fillStyle = '#1a0b36'; c.fillRect(0, 0, 480, 270); }
    for (i = 0; i < stars.length; i++) {
      var v = Math.sin(t * 2.5 + stars[i][2]);
      if (v < -0.2) continue;
      c.fillStyle = v > 0.7 ? '#fff' : '#968cc8';
      c.fillRect(stars[i][0], stars[i][1], 1, 1);
    }
    if (vis.xmas) {                                // estrella de Belén y pinos
      var tw = 0.8 + 0.2 * Math.sin(t * 3.1), sx0 = 214, sy0 = 34;
      c.fillStyle = 'rgba(255,246,200,.22)';
      c.fillRect(sx0 - 3, sy0 - 3, 7, 7);
      c.fillStyle = '#fff6c8';
      c.fillRect(sx0 - Math.round(9 * tw), sy0, 2 * Math.round(9 * tw) + 1, 1);
      c.fillRect(sx0, sy0 - Math.round(11 * tw), 1, Math.round(11 * tw) + Math.round(30 * tw));
      c.fillRect(sx0 - 2, sy0 - 2, 5, 5);
      c.fillStyle = '#fff';
      c.fillRect(sx0 - 1, sy0 - 1, 3, 3);
      c.fillRect(sx0 - 4, sy0 - 4, 1, 1); c.fillRect(sx0 + 4, sy0 - 4, 1, 1); c.fillRect(sx0 - 4, sy0 + 4, 1, 1); c.fillRect(sx0 + 4, sy0 + 4, 1, 1);
      pine(c, 186, 26, now, 0); pine(c, 206, 17, now, 2); pine(c, 416, 30, now, 1); pine(c, 440, 20, now, 3); pine(c, 462, 14, now, 4);
    }
    // piso: líneas que avanzan + abanico fijo
    var ph = (t * 0.8) % 1;
    for (i = 0; i <= 9; i++) {
      var u = (i + ph) / 9;
      c.fillStyle = u > 0.08 ? '#ff2a6d' : '#961e6e';
      c.fillRect(0, Math.floor(HOR + (270 - HOR) * Math.pow(u, 2.1)), 480, 1);
    }
    c.drawImage(gridLayer(), 0, 0);
    // el paquete misterioso, flotando (y temblando cuando está por abrirse)
    var amp = 0;
    if (vis.loadAt) amp = 3.5 * Math.pow(BG.clamp((now - vis.loadAt) / vis.loadLen, 0, 1), 1.2);
    var bx = Math.round(298 + Math.sin(t * 55) * amp), by = Math.round(26 + 3 * Math.sin(t * 2.2));
    if (Math.floor(t * 4) % 2 === 0) { sparkle(c, 290, 40, 3, '#05d9e8'); sparkle(c, 372, 70, 2, '#fff'); }
    else { sparkle(c, 378, 34, 3, '#05d9e8'); sparkle(c, 288, 82, 2, '#fff'); }
    if (ok(IMG.bundle_q)) c.drawImage(IMG.bundle_q, bx, by, 68, 68);
    // la agente
    var hop = now < vis.hopUntil ? -Math.round(Math.abs(Math.sin((vis.hopUntil - now) / 260 * Math.PI)) * 8) : 0;
    var sx = 24, sy = 46 + (Math.floor(t * 2.5) % 2) * 2 + hop;
    var st = IMG[vis.talk && Math.floor(t * 12) % 2 === 0 ? 'stork_b' : 'stork_a'];
    if (ok(st)) c.drawImage(st, sx, sy, 136, 148);
    if (vis.xmas && ok(IMG.hat)) c.drawImage(IMG.hat, sx + 52, sy - 22, 52, 36);
    if (vis.xmas) {                                // nieve
      for (i = 0; i < flakes.length; i++) {
        var f = flakes[i], fy = (f[1] + t * f[2]) % 280 - 6, fx = (f[0] + Math.sin(t * 0.9 + f[3]) * 7 + 480) % 480;
        c.fillStyle = f[4] === 2 ? '#fff' : 'rgba(255,255,255,.75)';
        c.fillRect(Math.round(fx), Math.round(fy), f[4], f[4]);
      }
    }
  }

  // La fiesta: fondo del color de la respuesta, rayos que giran, corazones que suben.
  function drawFin(c, now) {
    var t = (now - vis.finAt) / 1000, pink = vis.conf === 'a', i;
    c.fillStyle = pink ? '#ff96c8' : '#78b4ff';
    c.fillRect(0, 0, 480, 270);
    var cx = 240, cy = 100, a0 = t * 0.35;
    c.fillStyle = pink ? '#ff80ba' : '#5fa0f5';
    for (i = 0; i < 14; i++) {
      var r0 = a0 + i * Math.PI / 7, r1 = r0 + Math.PI / 14;
      c.beginPath();
      c.moveTo(cx, cy); c.lineTo(cx + 600 * Math.cos(r0), cy + 600 * Math.sin(r0)); c.lineTo(cx + 600 * Math.cos(r1), cy + 600 * Math.sin(r1));
      c.closePath(); c.fill();
    }
    c.fillStyle = pink ? '#ffafd6' : '#a0cdff';
    c.beginPath(); c.arc(cx, cy, 70, 0, 6.2832); c.fill();
    c.fillStyle = pink ? '#ffc8e4' : '#c3e1ff';
    c.beginPath(); c.arc(cx, cy, 44, 0, 6.2832); c.fill();
    var hc = pink ? ['#ff2882', '#ffffff', '#dc3cc8'] : ['#1e6eff', '#ffffff', '#5ac8ff'], edge = pink ? '#780a3c' : '#0a2f78';
    for (i = 0; i < hearts.length; i++) {
      var h = hearts[i];
      if (t < h[1]) continue;
      var age = (t - h[1]) % 9.5, y = 280 - age * (34 + 8 * h[2]);
      if (y < -30) continue;
      drawHeart(c, Math.round(h[0] + 10 * Math.sin(age * 2 + h[0])), Math.round(y), h[2], hc[h[3]], edge);
    }
    var kind = pink ? 'pink' : 'blue';
    var st = IMG['stork_' + kind + (Math.floor(t * 6) % 2 === 0 && (t < 2.4 || t % 6 < 1.2) ? '_b' : '_a')];
    if (ok(st)) c.drawImage(st, -8, 128 + (Math.floor(t * 4) % 2) * 2, 136, 148);
    var bd = IMG['bundle_' + kind];
    if (ok(bd)) c.drawImage(bd, 396, Math.round(192 - Math.abs(Math.sin(t * 5)) * 8), 68, 68);
  }

  function drawScene(now) {
    var cv = UI.$('rv-scene');
    if (!cv || !vis) return;
    var c = cv.getContext('2d'), i;
    c.imageSmoothingEnabled = false;
    if (vis.mode === 'noise') {
      if (!noiseCv) { noiseCv = document.createElement('canvas'); noiseCv.width = 160; noiseCv.height = 90; }
      var nc = noiseCv.getContext('2d'), im = nc.createImageData(160, 90), d = im.data;
      for (i = 0; i < d.length; i += 4) { var v = Math.random() * 235 | 0; d[i] = v; d[i + 1] = v; d[i + 2] = v + 18; d[i + 3] = 255; }
      nc.putImageData(im, 0, 0);
      c.drawImage(noiseCv, 0, 0, 480, 270);
      c.fillStyle = 'rgba(14,6,30,.35)';
      c.fillRect(0, (now / 6) % 300 - 30, 480, 26);
    } else if (vis.mode === 'pix') {
      drawPix(c, now);
    } else if (vis.mode === 'fin') {
      drawFin(c, now);
    } else {
      c.fillStyle = '#000'; c.fillRect(0, 0, 480, 270);
    }
  }

  function drawConfetti(now) {
    var cv = UI.$('rv-conf');
    if (!cv) return;
    var c = cv.getContext('2d'), i, p;
    c.clearRect(0, 0, 960, 540);
    if (!vis || !vis.conf) return;
    var cols = vis.conf === 'a' ? ['#ff5fa2', '#ffd23f', '#ffffff', '#ff2a6d', '#ffb3d1', '#be5aff'] : ['#2ec5ff', '#ffd23f', '#ffffff', '#1f7dff', '#b3e6ff', '#78e6ff'];
    while (confetti.length < 150) confetti.push({ x: Math.random() * 960, y: -Math.random() * 540, vy: 1.2 + Math.random() * 2.6, s: 4 + Math.floor(Math.random() * 3) * 2, ph: Math.random() * 6.28, c: cols[Math.floor(Math.random() * cols.length)], w: 0.6 + Math.random() });
    for (i = 0; i < confetti.length; i++) {
      p = confetti[i];
      p.y += p.vy; p.x += Math.sin(now / 400 * p.w + p.ph) * 1.2;
      if (p.y > 548) { p.y = -8; p.x = Math.random() * 960; }
      c.fillStyle = p.c;
      c.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.s, Math.floor(now / 160 + p.ph) % 2 ? p.s : p.s / 2);
    }
    var t = (now - vis.finAt) / 1000;               // el estallido del primer instante
    for (i = 0; i < burst.length; i++) {
      p = burst[i];
      var age = t - p.t0;
      if (age < 0 || age > 5) continue;
      var e = (1 - Math.exp(-age * 2.2)) / 2.2;
      var x = p.x + p.vx * e, y = p.y + p.vy * e + 70 * age * age + 50 * age;
      if (y > 548) continue;
      c.fillStyle = cols[p.c];
      c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.floor(age * 8 + p.ph) % 2 ? 6 : 2, 6);
    }
  }
  function makeBurst() {
    burst = [];
    for (var i = 0; i < 180; i++) {
      var g = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      burst.push({ t0: 0.1 + Math.random() * 0.08, x: 480 + g * 30, y: 230 + (Math.random() - 0.5) * 20, vx: g * 560 + (Math.random() - 0.5) * 300, vy: -(160 + Math.random() * 440), c: Math.floor(Math.random() * 6), ph: Math.random() * 6 });
    }
  }

  var clockShown = '';
  function loop(now) {
    raf = 0;
    if (!root || !vis) return;
    var el = UI.$('tv-rev');
    if (!el || el.hidden) return;
    drawScene(now);
    drawConfetti(now);
    var sec = Math.floor((now - vis.t0) / 1000), txt = 'CH 404  00:' + ('0' + Math.floor(sec / 60) % 60).slice(-2) + ':' + ('0' + sec % 60).slice(-2);
    if (txt !== clockShown) { clockShown = txt; UI.put('rv-clock', txt); }
    raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (!raf) raf = requestAnimationFrame(loop); }

  // ---------- la revelación ----------
  var CPS = 20;                      // letras por segundo: despacio, para que dé tiempo de leer
  var LOAD_LEN = 3.8, LOAD_FILL = 2.2;
  var PHONES_AFTER = 5;              // segundos entre la respuesta en la pantalla grande y el aviso a los celulares

  // Lo que dice la Agente Cegonha, siempre en los dos idiomas a la vez: arriba portugués, abajo español.
  function script(test) {
    var pa = (BG.meta().pa || '').trim(), x = BG.xmas(), v = BG.verse(1), L = [];
    if (test) {
      return [
        { pt: 'Psiu… isto é só um ensaio. A resposta não aparece.', es: 'Pst… esto es solo un ensayo. La respuesta no sale.' },
        { pt: 'Dá para ler com calma? O som está bom? Então vamos contar!', es: '¿Se alcanza a leer con calma? ¿Se oye bien? ¡A contar!' }
      ];
    }
    L.push(x ? { pt: 'Psiu… aqui é a Agente Cegonha, em missão especial de Natal.', es: 'Pst… aquí la Agente Cigüeña, en misión especial de Navidad.' }
      : { pt: 'Psiu… aqui é a Agente Cegonha, com uma entrega especial.', es: 'Pst… aquí la Agente Cigüeña, con una entrega especial.' });
    L.push({ pt: 'Vocês já decifraram cinco letras: M, E, N, I, N…', es: 'Ya descifraron cinco letras: M, E, N, I, N…' });
    if (v) {
      L.push({ pt: 'Antes da última letra, a Palavra de Deus diz:', es: 'Antes de la última letra, la Palabra de Dios dice:', quick: 1 });
      L.push({ pt: '“' + v.pt + '”', es: '“' + v.es + '”', who: (v.ref || 'A PALAVRA · LA PALABRA').toUpperCase(), verse: 1 });
    }
    L.push(x ? { pt: 'E o presente deste Natal para ' + (pa || 'os papais') + ' é…', es: 'Y el regalo de esta Navidad para ' + (pa || 'los papás') + ' es…' }
      : { pt: (pa || 'Papais') + ', prontos para a última letra?', es: (pa || 'Papás') + ', ¿listos para la última letra?' });
    L.push({ pt: 'Todo mundo contando comigo!', es: '¡Todos a contar conmigo!', quick: 1 });
    // La última palabra nunca queda sola en el segundo renglón: va pegada a la anterior.
    L.forEach(function (l) { l.pt = l.pt.replace(/ (\S+)$/, '\u00a0$1'); l.es = l.es.replace(/ (\S+)$/, '\u00a0$1'); });
    return L;
  }
  function lineTime(l) {             // segundos que ocupa una línea: escribirla + tiempo para leerla
    var n = Math.max(l.pt.length, l.es.length);
    return (n / CPS + (l.verse ? 3.2 + 0.05 * n : (l.quick ? 1.3 + 0.03 * n : 1.7 + 0.045 * n))) / BG.pace();
  }
  TV.lineTimes = function (test) { return script(!!test).map(lineTime); };      // para las pruebas

  function typeLine(l, speed) {
    var dlg = UI.$('rv-dlg'), pt = UI.$('rv-pt'), es = UI.$('rv-es');
    if (!dlg || !pt || !es) return;
    var max = Math.max(l.pt.length, l.es.length), n = 0, mine = run;
    UI.show(dlg, true);
    dlg.className = 'rv-dlg' + (l.verse ? ' verse' : '') + (max > 92 ? ' long' : '');
    UI.put('rv-who', esc(l.who || 'AGENTE CEGONHA'));
    vis.talk = true;
    var put = function (el, s) { el.innerHTML = '<span>' + esc(s.slice(0, n)) + '</span><span class="off">' + esc(s.slice(n)) + '</span>'; };
    (function step() {
      if (run !== mine || !vis) return;
      n += 1;
      put(pt, l.pt); put(es, l.es);
      var ch = n <= l.pt.length ? l.pt.charAt(n - 1) : l.es.charAt(n - 1);
      if (/[0-9A-Za-zÀ-ÿ]/.test(ch)) A.blip(ch);
      if (n < max) mine.timers.push(setTimeout(step, 1000 / CPS / BG.pace() / speed));
      else { vis.talk = false; dlg.className += ' done'; }
    })();
  }

  function resultsHTML(ans) {
    var ps = BG.players(), win = ps.filter(function (p) { return p.guess === ans; });
    if (!ps.length) return '';
    var h = '<h3>' + (win.length ? 'QUEM ACERTOU · QUIÉN LE ATINÓ: <b>' + win.length + '</b> de ' + ps.length : 'NINGUÉM ACERTOU! · ¡NADIE LE ATINÓ!') + '</h3><div class="names ' + (win.length > 15 ? 's' : (win.length > 8 ? 'm' : 'l')) + '">';
    var max = 24, shown = win.length > max ? win.slice(0, max - 1) : win;
    return h + shown.map(chip).join('') + (win.length > shown.length ? '<span class="nchip more">+' + (win.length - shown.length) + '</span>' : '') + '</div>';
  }
  function congHTML() {
    var pa = (BG.meta().pa || '').trim();
    return '<p>PARABÉNS! · ¡FELICIDADES!</p>' + (pa ? '<b>' + esc(pa.toUpperCase()) + '</b>' : '');
  }
  function blessHTML() {
    var v = BG.verse(2), h = '';
    if (BG.xmas()) h += '<p class="xm">FELIZ NATAL! · ¡FELIZ NAVIDAD!</p>';
    if (v) h += '<p class="vs">“' + esc(v.pt) + '”' + (v.es !== v.pt ? '<br>“' + esc(v.es) + '”' : '') + (v.ref ? ' <em>' + esc(v.ref) + '</em>' : '') + '</p>';
    return h;
  }

  // La pantalla final. all = con felicitación, resultados y bendición de una vez (al recargar la página).
  function showFinal(ans, all) {
    UI.show('tv-rev', true);
    loadImages();
    if (!vis) initVis();
    vis.mode = 'fin'; vis.conf = ans; vis.finAt = performance.now(); vis.talk = false; vis.loadAt = 0;
    UI.cls('tv-rev', 'tv-rev fin ' + ans);
    ['rv-card', 'rv-bars', 'rv-dlg', 'rv-count', 'rv-load'].forEach(function (id) { UI.show(id, false); });
    UI.show('rv-hud', true);
    UI.show('rv-fin', true);
    UI.cls('rv-fin', 'rv-fin');
    UI.put('rv-big', ans === 'a' ? 'É MENINA!' : 'É MENINO!');
    UI.put('rv-big2', ans === 'a' ? '¡ES NIÑA!' : '¡ES NIÑO!');
    UI.put('rv-cong', all ? congHTML() : '');
    UI.put('rv-res', all ? resultsHTML(ans) : '');
    UI.put('rv-bless', all ? blessHTML() : '');
    startLoop();
  }

  function stopReveal() {
    if (run) { run.timers.forEach(clearTimeout); run = null; }
    A.stopLoop();
    A.stopStems(0.15);
    if (stage) stage.classList.remove('glitching');
    var el = UI.$('tv-rev');
    if (el) { el.hidden = true; el.className = 'tv-rev'; }
    ['rv-card', 'rv-bars', 'rv-dlg', 'rv-count', 'rv-load', 'rv-fin', 'rv-hud'].forEach(function (id) { UI.show(id, false); });
    ['rv-big', 'rv-big2', 'rv-cong', 'rv-res', 'rv-bless'].forEach(function (id) { UI.put(id, ''); });
    var fl = UI.$('rv-flash');
    if (fl) fl.className = 'rv-flash';
    var rt = UI.$('rv-tiles');
    if (rt) rt.innerHTML = '';
    vis = null;
  }

  function startReveal(test) {
    if (run) return;
    var S = TV.speed || 1, ans = test ? null : secret();
    if (!test && !ans) return;
    loadImages();
    initVis();
    run = { test: !!test, timers: [], ans: ans };
    var mine = run, bed = null;
    var at = function (sec, fn) { mine.timers.push(setTimeout(function () { if (run === mine) fn(); }, sec * 1000 / S)); };
    var T = 0;

    // 1. la transmisión se rompe
    stage.classList.add('glitching');
    A.play('glitch');
    at(T += 1.1, function () {
      stage.classList.remove('glitching');
      UI.show('tv-rev', true); UI.cls('tv-rev', 'tv-rev');
      vis.mode = 'noise'; startLoop();
      UI.show('rv-card', true);
      A.play('static', 1.9 / S);
    });
    at(T += 1.9, function () { UI.show('rv-card', false); UI.show('rv-bars', true); vis.mode = 'off'; A.play('bars', 0.75 / S); });
    // 2. se enciende la señal pirata y llega la cigüeña, con la música del video
    at(T += 0.8, function () {
      UI.show('rv-bars', false);
      vis.mode = 'pix'; vis.t0 = performance.now();
      UI.cls('tv-rev', 'tv-rev on');
      UI.show('rv-hud', true);
      if (!A.stem('on')) A.play('hop');
    });
    at(T + 0.45, function () { bed = A.stem('bed', 1.0); });
    T += 1.3;
    script(test).forEach(function (l) {
      at(T, function () { typeLine(l, S); });
      T += lineTime(l);
    });
    // 3. cuenta regresiva (la música se corta de golpe, como en el video)
    var from = test ? 3 : 5;
    at(T, function () {
      UI.show('rv-dlg', false); vis.talk = false;
      if (bed) bed.stop(0.06);
      A.stem('stop');
    });
    for (var n = from; n >= 1; n--) {
      (function (num, when) {
        at(when, function () {
          var el = UI.$('rv-count');
          UI.show(el, true);
          el.className = 'rv-count';
          void el.offsetWidth;
          el.className = 'rv-count tick';
          el.textContent = String(num);
          A.play('count');
          vis.hopUntil = performance.now() + 260;
        });
      })(n, T + 0.35 + (from - n) * 1.0);
    }
    T += 0.35 + from * 1.0;
    // 4. "desencriptando": la barra se atora en 99 % y la última letra no se deja leer
    at(T, function () {
      UI.show('rv-count', false);
      UI.show('rv-load', true);
      drawTiles('rv-tiles', 5, 'spin');
      vis.loadAt = performance.now(); vis.loadLen = LOAD_LEN * 1000 / S;
      if (!A.stem('load')) { A.play('go'); A.play('roll', LOAD_LEN / S); }
      var tile = UI.$('rv-tiles').children[5], bar = UI.$('rv-lbar'), pct = UI.$('rv-lpct'), k = 0;
      var iv = setInterval(function () {
        if (run !== mine || !vis || !vis.loadAt) { clearInterval(iv); return; }
        var lt = (performance.now() - vis.loadAt) * S / 1000, p;
        if (lt < LOAD_FILL) { var u = 1 - lt / LOAD_FILL; p = 99 * (1 - u * u * u); }
        else p = lt < LOAD_LEN - 0.22 ? 99 : 100;
        bar.style.width = p + '%';
        pct.textContent = Math.floor(p) + '%';
        pct.style.visibility = p === 99 && Math.floor(lt * 5) % 2 === 1 ? 'hidden' : 'visible';
        k += 1;
        tile.textContent = k % 3 === 2 ? BG.GLYPHS.charAt(Math.floor(Math.random() * BG.GLYPHS.length)) : (k % 3 === 0 ? 'A' : 'O');
        tile.className = 'tile spin ' + (k % 3 === 2 ? '' : (k % 3 === 0 ? 'a' : 'o'));
        if (lt >= LOAD_LEN) clearInterval(iv);
      }, 60);
      mine.timers.push(iv);
    });
    T += LOAD_LEN;
    // 5. ¡la respuesta!
    at(T, function () {
      var fl = UI.$('rv-flash');
      fl.className = 'rv-flash';
      void fl.offsetWidth;
      fl.className = 'rv-flash go';
      UI.show('rv-load', false);
      vis.loadAt = 0;
      if (mine.test) {
        UI.show('rv-fin', true);
        UI.cls('rv-fin', 'rv-fin test');
        UI.put('rv-big', 'ENSAIO OK');
        UI.put('rv-big2', 'Na hora da verdade, a resposta aparece aqui.<br>A la hora de la verdad, aquí sale la respuesta.');
        A.play('full');
        return;
      }
      makeBurst();
      showFinal(mine.ans, false);
      if (!A.stem('reveal')) {
        A.play('boom');
        mine.timers.push(setTimeout(function () { if (run === mine) A.play('fanfare'); }, 700));
        mine.timers.push(setTimeout(function () { if (run === mine) A.play('party', 6); }, 3300));
      }
    });
    if (test) { at(T + 4.5, function () { stopReveal(); TV.render(); }); return; }
    // Los celulares se enteran DESPUÉS de la pantalla grande: la respuesta se escribe en la base unos segundos
    // más tarde, para que nadie la lea en su celular antes de verla aquí (aunque la tele vaya con retraso).
    at(T + PHONES_AFTER, function () { Net.update('pub/meta', { answer: mine.ans, phase: 'done', doneAt: Net.SV }); });
    at(T + 2.6, function () { UI.put('rv-cong', congHTML()); UI.$('rv-cong').className = 'cong in'; });
    at(T + 7, function () { UI.put('rv-res', resultsHTML(mine.ans)); UI.$('rv-res').className = 'rv-res in'; });
    at(T + 12, function () { UI.put('rv-bless', blessHTML()); UI.$('rv-bless').className = 'rv-bless in'; });
    at(T + 70, function () { run = null; });
  }
  TV.startReveal = startReveal;
  TV.running = function () { return !!run; };

  // ---------- dibujo general ----------
  TV.render = function () {
    if (!root) return;
    if (!Net.loaded) {
      var su = UI.$('tv-setup');
      UI.show(su, true);
      UI.put(su, '<div class="box"><h2>' + t('loading') + '</h2>' + (Net.lastError ? '<p class="warn">' + esc(t('load_err', { e: Net.lastError })) + '</p>' : '') + '</div>');
      return;
    }
    var m = BG.meta(), ph = BG.phase();
    stage.classList.toggle('xmas', BG.xmas());
    drawSetup();
    var canPlay = clicked || (Net.demo && A.ready()) || TV.speed > 1;

    // ensayo pedido desde el panel
    var rt = m.rt || null;
    if (lastRt === undefined) lastRt = rt;
    else if (rt !== lastRt) {
      lastRt = rt;
      if (!run && (ph === 'lobby' || ph === 'play') && canPlay) startReveal(true);
    }

    if (ph === 'reveal') {
      if (!run && secret() && canPlay) startReveal(false);
    } else if (ph === 'done' && m.answer) {
      if (!run && !(vis && vis.mode === 'fin' && vis.conf === m.answer)) showFinal(m.answer, true);
    } else if (run && !run.test) {
      stopReveal();                                   // los papás cancelaron
    } else if (!run) {
      var rv = UI.$('tv-rev');
      if (rv && !rv.hidden) stopReveal();
    }

    UI.put('tv-pa', esc(m.pa || ''));
    var full = ph === 'play' && BG.progress() >= 1;
    UI.put('tv-kick', ph === 'lobby' ? 'AGUARDANDO JOGADORES' : (full ? 'MENSAGEM PRONTA · CHAMEM OS PAPAIS' : (ph === 'reveal' && !secret() ? 'ESTA TELA NÃO TEM A RESPOSTA GUARDADA (TECLA K)' : 'INTERCEPTANDO MENSAGEM DA CEGONHA')));
    UI.show('tv-lobby', ph === 'lobby');
    UI.show('tv-play', ph !== 'lobby');
    if (ph === 'lobby') drawLobby(); else drawPlay();
    drawFoot();
    diff();
  };

  TV.start = function (el) {
    root = el;
    root.className = 'app tv';
    root.innerHTML = skeleton();
    root.__k = 'tv'; root.__h = null;
    stage = UI.$('tv-stage');
    prev = null; feed = []; setupOpen = false;
    loadImages();
    A.preload();
    fit();
    window.addEventListener('resize', fit);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVis);
    scrTimer = setInterval(scramble, 110);
    feedTimer = setInterval(pumpFeed, 300);
    ensureBeat();
    TV.render();
  };
  TV.stop = function () {
    stopReveal();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    clearInterval(scrTimer); clearInterval(feedTimer);
    if (!Net.demo) { clearInterval(beatTimer); beatTimer = null; }
    window.removeEventListener('resize', fit);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onVis);
    root = null; stage = null;
  };
  TV.fit = fit;
})();
