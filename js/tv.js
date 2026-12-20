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
    return '<div class="tv-stage" id="tv-stage"><div class="tv-bg"></div><div id="tv-dash">' +
      '<header class="tv-top"><span class="rec"><i></i><b id="tv-kick"></b></span><span class="pa" id="tv-pa"></span></header>' +
      '<section class="tv-sec" id="tv-lobby" hidden>' +
      '<div class="lb-qr"><div class="qrbox" id="tv-qr"></div><p class="url" id="tv-url"></p></div>' +
      '<div class="lb-how"><h1 class="tv-logo"><span>BINGO</span><b>DO BEBÊ</b></h1><ol class="steps">' +
      '<li>Aponte a câmera do celular para o código</li><li>Escreva seu nome e dê seu palpite: menino ou menina?</li><li>Guarde seu código secreto. Ele é a sua assinatura!</li></ol></div>' +
      '<div class="lb-names"><h2 id="tv-n"></h2><div class="names" id="tv-names"></div></div></section>' +
      '<section class="tv-sec" id="tv-play" hidden><div class="pl-main"><div class="tiles big" id="tv-tiles"></div>' +
      '<div class="meter"><div class="pctbig" id="tv-pct"></div><div class="mright"><p class="state" id="tv-state"></p>' +
      '<div class="bar huge"><i id="tv-bar"></i><u style="left:15%"></u><u style="left:30%"></u><u style="left:45%"></u><u style="left:60%"></u><u style="left:80%"></u></div>' +
      '<p class="count" id="tv-count"></p></div></div><p class="plhint" id="tv-hint"></p></div>' +
      '<aside class="pl-side"><h2>NA FRENTE</h2><ol class="tvrank" id="tv-rank"></ol><div id="tv-lowbox"><h2>PRECISAM DE AJUDA</h2><ol class="tvrank low" id="tv-low"></ol></div></aside></section>' +
      '<footer class="tv-foot"><div class="tug" id="tv-tug"></div><div class="ticker" id="tv-ticker"></div><div class="miniqr" id="tv-miniqr"></div></footer></div>' +
      '<div class="tv-rev" id="tv-rev" hidden><canvas id="rv-scene" width="480" height="270"></canvas><div class="rv-tint" id="rv-tint"></div>' +
      '<div class="rv-card" id="rv-card" hidden><b>SINAL INTERROMPIDO</b><span>TRANSMISSÃO NÃO AUTORIZADA DETECTADA</span></div>' +
      '<div class="rv-bars" id="rv-bars" hidden><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="rv-dialog" id="rv-dialog" hidden><p id="rv-line"></p><small id="rv-sub"></small></div>' +
      '<div class="rv-count" id="rv-count" hidden></div>' +
      '<div class="rv-right" id="rv-right" hidden><div class="tiles big" id="rv-tiles"></div><h1 id="rv-big"></h1><h2 id="rv-big2"></h2><div class="rv-res" id="rv-res"></div></div>' +
      '<canvas id="rv-conf" width="960" height="540"></canvas><div class="rv-flash" id="rv-flash"></div></div>' +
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
    ['sky', 'stork_a', 'stork_b', 'stork_pink_a', 'stork_pink_b', 'stork_blue_a', 'stork_blue_b', 'bundle_q', 'bundle_pink', 'bundle_blue'].forEach(function (n) {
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
    UI.put('tv-hint', full ? 'Falta só a última letra… e só os papais podem liberar.' : 'Cada assinatura decifra um pouco mais. Faltam <b>' + Math.max(0, goal - tot) + '</b>!');
    var rows = BG.ranking(), c = BG.cells(), topN = rows.length > 9 ? 5 : Math.min(rows.length, 8);
    UI.put('tv-rank', rows.slice(0, topN).map(function (r, i) { return rankRow(r, c, i + 1); }).join(''));
    var low = rows.length > 9 ? rows.filter(function (r) { return !r.full; }).slice(-4).reverse() : [];
    UI.show('tv-lowbox', low.length > 0);
    UI.put('tv-low', low.map(function (r) { return rankRow(r, c, '!'); }).join(''));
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
    var joins = 0, signs = 0;
    for (id in cur.players) {
      if (!(id in old.players)) { joins++; if (joins <= 3) say(name(id) + ' entrou no jogo', 'join'); continue; }
      var was = old.sigs[id] || {}, now = cur.sigs[id] || {}, count = 0;
      for (k in now) { count++; if (!was[k]) { signs++; if (signs <= 3) say(name(now[k]) + ' assinou a cartela de ' + name(id), 'sign'); } }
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
    if (!root || !feed.length || Date.now() - feedShownAt < 1700) return;
    var f = feed.shift(), el = UI.$('tv-ticker');
    feedShownAt = Date.now();
    if (!el) return;
    el.className = 'ticker';
    void el.offsetWidth;
    el.className = 'ticker show ' + f.k;
    el.innerHTML = '<span>' + f.h + '</span>';
  }

  // ---------- lienzo de la revelación ----------
  var stars = [], confetti = [], noiseCv = null;
  function initVis() {
    vis = { mode: 'off', x: -160, tx: -160, kind: '', bundle: 'q', talk: false, hopUntil: 0, joy: false, conf: '', dim: 0 };
    stars = [];
    for (var i = 0; i < 70; i++) stars.push([Math.floor(Math.random() * 480), Math.floor(Math.random() * 190), Math.random() * 6.28, 0.6 + Math.random() * 1.8]);
    confetti = [];
  }
  function cloud(c, x, y, w, col) {
    c.fillStyle = col;
    c.fillRect(x + 8, y, w - 16, 10); c.fillRect(x, y + 6, w, 12); c.fillRect(x + 14, y - 6, w * 0.4, 8); c.fillRect(x + w * 0.5, y - 4, w * 0.3, 6);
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
      return;
    }
    if (vis.mode !== 'pix') { c.fillStyle = '#000'; c.fillRect(0, 0, 480, 270); return; }
    if (IMG.sky && IMG.sky.complete && IMG.sky.naturalWidth) c.drawImage(IMG.sky, 0, 0, 480, 270);
    else { c.fillStyle = '#1a0b36'; c.fillRect(0, 0, 480, 270); }
    if (vis.conf) {                                   // el cielo se tiñe con la respuesta
      c.fillStyle = vis.conf === 'a' ? 'rgba(214,40,120,.62)' : 'rgba(20,110,225,.62)';
      c.fillRect(0, 0, 480, 270);
    }
    for (i = 0; i < stars.length; i++) {
      var s = stars[i], a = 0.35 + 0.65 * Math.abs(Math.sin(now / 900 * s[3] + s[2]));
      c.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
      c.fillRect(s[0], s[1], 1, 1);
      if (i % 9 === 0) { c.fillRect(s[0] - 1, s[1], 3, 1); c.fillRect(s[0], s[1] - 1, 1, 3); }
    }
    var drift = (now / 90) % 620;
    cloud(c, 500 - drift, 34, 70, 'rgba(255,255,255,.10)');
    cloud(c, 720 - drift, 70, 96, 'rgba(255,255,255,.07)');
    cloud(c, 380 - drift * 0.6, 120, 60, 'rgba(255,255,255,.06)');
    // la nube donde se para la cigüeña
    cloud(c, 6, 232, 220, 'rgba(244,239,255,.92)');
    cloud(c, 40, 244, 170, 'rgba(200,190,235,.9)');
    // cigüeña
    vis.x += (vis.tx - vis.x) * 0.085;
    var hop = 0;
    if (now < vis.hopUntil) hop = -Math.abs(Math.sin((vis.hopUntil - now) / 260 * Math.PI)) * 12;
    else if (vis.joy) hop = -Math.abs(Math.sin(now / 230)) * 14;
    else if (Math.abs(vis.tx - vis.x) > 3) hop = -Math.abs(Math.sin(now / 120)) * 7;
    var sx = Math.round(vis.x), sy = Math.round(88 + Math.sin(now / 420) * 1.5 + hop);
    var open = vis.talk ? (Math.floor(now / 115) % 2 === 0) : (vis.joy && Math.floor(now / 300) % 2 === 0);
    var key = 'stork' + (vis.kind ? '_' + vis.kind : '') + (open ? '_b' : '_a');
    var st = IMG[key];
    if (st && st.complete && st.naturalWidth) c.drawImage(st, sx, sy, 136, 148);
    var bd = IMG['bundle_' + vis.bundle];
    if (bd && bd.complete && bd.naturalWidth) c.drawImage(bd, sx + 100, sy + 30 + Math.round(Math.sin(now / 300) * 2), 68, 68);
    if (vis.dim) { c.fillStyle = 'rgba(14,6,30,' + vis.dim + ')'; c.fillRect(0, 0, 480, 270); }
  }
  function drawConfetti(now) {
    var cv = UI.$('rv-conf');
    if (!cv) return;
    var c = cv.getContext('2d');
    c.clearRect(0, 0, 960, 540);
    if (!vis || !vis.conf) return;
    var cols = vis.conf === 'a' ? ['#ff5fa2', '#ffd23f', '#ffffff', '#ff2a6d', '#ffb3d1'] : ['#2ec5ff', '#ffd23f', '#ffffff', '#1f7dff', '#b3e6ff'];
    while (confetti.length < 150) confetti.push({ x: Math.random() * 960, y: -Math.random() * 540, vy: 1.2 + Math.random() * 2.6, s: 4 + Math.floor(Math.random() * 3) * 2, ph: Math.random() * 6.28, c: cols[Math.floor(Math.random() * cols.length)], w: 0.6 + Math.random() });
    for (var i = 0; i < confetti.length; i++) {
      var p = confetti[i];
      p.y += p.vy; p.x += Math.sin(now / 400 * p.w + p.ph) * 1.2;
      if (p.y > 548) { p.y = -8; p.x = Math.random() * 960; }
      c.fillStyle = p.c;
      c.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.s, Math.floor(now / 160 + p.ph) % 2 ? p.s : p.s / 2);
    }
  }
  function loop(now) {
    raf = 0;
    if (!root || !vis) return;
    var el = UI.$('tv-rev');
    if (!el || el.hidden) return;
    drawScene(now);
    drawConfetti(now);
    raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (!raf) raf = requestAnimationFrame(loop); }

  // ---------- la revelación ----------
  function typeLine(text, sub, speed) {
    var line = UI.$('rv-line'), small = UI.$('rv-sub');
    if (!line) return;
    UI.show('rv-dialog', true);
    small.textContent = sub || '';
    line.textContent = '';
    vis.talk = true;
    var i = 0, mine = run;
    (function step() {
      if (run !== mine || !line) return;
      i += 1;
      line.textContent = text.slice(0, i);
      if (i % 2 === 0) A.play('type');
      if (i < text.length) mine.timers.push(setTimeout(step, 34 / speed));
      else vis.talk = false;
    })();
  }

  function resultsHTML(ans) {
    var ps = BG.players(), win = ps.filter(function (p) { return p.guess === ans; });
    if (!ps.length) return '';
    var h = '<h3>' + (win.length ? 'QUEM ACERTOU: <b>' + win.length + '</b> de ' + ps.length : 'NINGUÉM ACERTOU!') + '</h3><div class="names ' + (win.length > 24 ? 's' : (win.length > 12 ? 'm' : 'l')) + '">';
    return h + win.slice(0, 48).map(chip).join('') + '</div>';
  }

  function showFinal(ans, withResults) {
    UI.show('tv-rev', true);
    loadImages();
    if (!vis) initVis();
    vis.mode = 'pix'; vis.x = vis.tx = 14; vis.kind = ans === 'a' ? 'pink' : 'blue'; vis.bundle = ans === 'a' ? 'pink' : 'blue';
    vis.joy = true; vis.conf = ans; vis.dim = 0; vis.talk = false;
    UI.cls('tv-rev', 'tv-rev fin ' + ans);
    UI.show('rv-card', false); UI.show('rv-bars', false); UI.show('rv-dialog', false); UI.show('rv-count', false);
    UI.show('rv-right', true);
    drawTiles('rv-tiles', 5, ans);
    UI.put('rv-big', ans === 'a' ? 'É MENINA!' : 'É MENINO!');
    UI.put('rv-big2', ans === 'a' ? '¡ES NIÑA!' : '¡ES NIÑO!');
    UI.put('rv-res', withResults ? resultsHTML(ans) : '');
    startLoop();
  }

  function stopReveal() {
    if (run) { run.timers.forEach(clearTimeout); run = null; }
    A.stopLoop();
    if (stage) stage.classList.remove('glitching');
    var el = UI.$('tv-rev');
    if (el) { el.hidden = true; el.className = 'tv-rev'; }
    ['rv-card', 'rv-bars', 'rv-dialog', 'rv-count', 'rv-right'].forEach(function (id) { UI.show(id, false); });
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
    var mine = run;
    var at = function (sec, fn) { mine.timers.push(setTimeout(function () { if (run === mine) fn(); }, sec * 1000 / S)); };
    var pa = (BG.meta().pa || '').trim();
    var T = 0;

    // 1. la transmisión se rompe
    stage.classList.add('glitching');
    A.play('glitch');
    at(T += 1.3, function () {
      stage.classList.remove('glitching');
      UI.show('tv-rev', true); UI.cls('tv-rev', 'tv-rev');
      vis.mode = 'noise'; startLoop();
      UI.show('rv-card', true);
      A.play('static', 2.3 / S);
    });
    at(T += 2.3, function () { UI.show('rv-card', false); UI.show('rv-bars', true); vis.mode = 'off'; A.play('bars', 0.9 / S); });
    // 2. llega la cigüeña
    at(T += 0.95, function () { UI.show('rv-bars', false); vis.mode = 'pix'; vis.tx = 14; A.play('hop'); });
    at(T + 0.45, function () { A.play('hop'); });
    at(T + 0.9, function () { A.play('hop'); });
    var lines = test ? [
      ['PSIU… ISTO É SÓ UM ENSAIO.', 'Esto es solo un ensayo.', 3.2],
      ['SOM OK? TELA OK? ENTÃO VAMOS CONTAR!', '¿Sonido bien? ¿Pantalla bien? ¡A contar!', 3.6]
    ] : [
      ['PSIU… TEM ALGUÉM AÍ?', '¿Hay alguien ahí?', 3.0],
      ['AQUI É A AGENTE CEGONHA, COM UMA ENTREGA ESPECIAL.', 'Aquí la Agente Cigüeña, con una entrega especial.', 4.4],
      ['VOCÊS JÁ DECIFRARAM CINCO LETRAS: M, E, N, I, N…', 'Ya descifraron cinco letras: M, E, N, I, N…', 4.4],
      ['FALTA SÓ A ÚLTIMA. ' + (pa ? pa.toUpperCase() : 'PAPAIS') + ', PRONTOS?', 'Falta solo la última. ' + (pa || 'Papás') + ', ¿listos?', 4.0],
      ['TODO MUNDO CONTANDO COMIGO!', '¡Todos cuenten conmigo!', 2.8]
    ];
    T += 1.6;
    lines.forEach(function (l) {
      at(T, function () { typeLine(l[0], l[1], S); });
      T += l[2];
    });
    // 3. cuenta regresiva
    var from = test ? 3 : 5;
    at(T, function () { UI.show('rv-dialog', false); vis.talk = false; });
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
      })(n, T + (from - n) * 1.0);
    }
    T += from * 1.0;
    // 4. la última letra gira
    var spinLen = 3.7;
    at(T, function () {
      UI.show('rv-count', false);
      UI.show('rv-right', true);
      UI.put('rv-big', ''); UI.put('rv-big2', ''); UI.put('rv-res', '');
      drawTiles('rv-tiles', 5, 'spin');
      A.play('go');
      A.play('roll', spinLen / S);
      // giros cada vez más lentos; el último cae en la respuesta
      var gaps = [], g = 0.06, sum = 0;
      while (sum + g < spinLen - 0.35) { gaps.push(g); sum += g; g *= 1.085; }
      var final = mine.ans || (Math.random() < 0.5 ? 'o' : 'a');
      var letter = (gaps.length % 2 === 0) ? final : (final === 'o' ? 'a' : 'o');
      var tile = UI.$('rv-tiles').children[5], acc = 0;
      tile.textContent = letter === 'a' ? 'A' : 'O';
      gaps.forEach(function (gap) {
        acc += gap;
        mine.timers.push(setTimeout(function () {
          if (run !== mine) return;
          letter = letter === 'a' ? 'o' : 'a';
          tile.textContent = letter === 'a' ? 'A' : 'O';
          tile.className = 'tile spin ' + letter;
          A.play('spin', letter === 'a');
        }, acc * 1000 / S));
      });
    });
    T += spinLen;
    // 5. ¡la respuesta!
    at(T, function () {
      var fl = UI.$('rv-flash');
      fl.className = 'rv-flash';
      void fl.offsetWidth;
      fl.className = 'rv-flash go';
      A.play('boom');
      if (mine.test) {
        drawTiles('rv-tiles', 5, '');
        UI.put('rv-big', 'ENSAIO OK');
        UI.put('rv-big2', 'Na hora da verdade, a resposta aparece aqui. · A la hora de la verdad, aquí sale la respuesta.');
        UI.cls('tv-rev', 'tv-rev test');
        return;
      }
      showFinal(mine.ans, false);
      Net.update('pub/meta', { answer: mine.ans, phase: 'done', doneAt: Net.SV });
    });
    if (test) { at(T + 4.5, function () { stopReveal(); TV.render(); }); return; }
    at(T + 0.7, function () { A.play('fanfare'); });
    at(T + 3.3, function () { A.play('party', 6); });
    at(T + 7.5, function () { UI.put('rv-res', resultsHTML(mine.ans)); UI.$('rv-res').className = 'rv-res in'; });
    at(T + 60, function () { run = null; });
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
      if (!run) showFinal(m.answer, true);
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
