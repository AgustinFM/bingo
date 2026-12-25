// Conexión TV <-> celulares.
// Camino 1: Firebase (la misma base del bingo) por REST + EventSource. Siempre funciona, algo más lento.
// Camino 2: conexión directa entre aparatos (WebRTC). Se arma sola usando Firebase para presentarse; va casi sin retraso.
// Los avisos importantes viajan por los dos caminos y el que llega primero gana.
(function () {
  'use strict';
  const NV = window.NV = window.NV || {};
  const cfg = window.BINGO_CONFIG || {};
  const DB = String(cfg.db || '').replace(/\/+$/, '');
  const raiz = c => DB + '/bingo/natal_' + c;
  const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
  const forzarBase = /[?&]sinp2p/.test(location.search);
  NV.error = '';

  const partes = p => String(p || '').split('/').filter(Boolean);
  function ponEn(r, ps, v) {
    if (!ps.length) return v;
    if (!r || typeof r !== 'object') r = {};
    let n = r;
    for (let i = 0; i < ps.length - 1; i++) { if (!n[ps[i]] || typeof n[ps[i]] !== 'object') n[ps[i]] = {}; n = n[ps[i]]; }
    if (v === null || v === undefined) delete n[ps[ps.length - 1]]; else n[ps[ps.length - 1]] = v;
    return r;
  }

  // ---- lectura en vivo de un nodo ----
  function Flujo(url, aviso) {
    let es = null, arbol = null, vivo = false, ult = Date.now(), previo = '';
    const s = { vivo: () => vivo, ok: false };
    function abre() {
      if (es) es.close();
      ult = Date.now(); vivo = false;
      if (!window.EventSource) return;
      try { es = new EventSource(url); } catch (e) { return; }
      const mio = es;
      const llega = parche => e => {
        if (es !== mio) return;
        ult = Date.now(); vivo = true; s.ok = true;
        let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (!m) return;
        const ps = partes(m.path);
        if (parche) { for (const k in m.data) arbol = ponEn(arbol, ps.concat(partes(k)), m.data[k]); }
        else arbol = ponEn(arbol, ps, m.data);
        aviso(arbol || {});
      };
      es.addEventListener('put', llega(false));
      es.addEventListener('patch', llega(true));
      es.addEventListener('keep-alive', () => { ult = Date.now(); });
      es.addEventListener('cancel', () => { vivo = false; NV.error = 'permiso'; });
      es.onerror = () => { vivo = false; if (mio.readyState === 2 && es === mio) setTimeout(() => { if (es === mio) abre(); }, 3000); };
    }
    function consulta() {
      return fetch(url).then(r => { if (!r.ok) { if (r.status < 500) NV.error = 'permiso'; throw 0; } return r.text(); }).then(t => {
        s.ok = true; if (NV.error === 'permiso') NV.error = '';
        if (vivo || t === previo) return;
        previo = t; let d = null; try { d = JSON.parse(t); } catch (e) { return; }
        arbol = d; aviso(arbol || {});
      }).catch(() => {});
    }
    abre(); consulta();
    setInterval(() => { if (!vivo && !document.hidden) consulta(); }, 900);
    setInterval(() => { if (Date.now() - ult > 70000) abre(); }, 5000);
    const vuelve = () => { if (!document.hidden) { vivo = false; abre(); consulta(); } };
    document.addEventListener('visibilitychange', vuelve); window.addEventListener('online', vuelve);
    return s;
  }

  // ---- escritura: por cada ruta solo importa lo último; una petición a la vez por ruta ----
  const pend = new Map(); let viaPost = false;
  function poner(url, v) {
    let p = pend.get(url);
    if (!p) { p = { v: undefined, nuevo: false, ocupado: false, f: 0 }; pend.set(url, p); }
    p.v = v; p.nuevo = true;
    if (!p.ocupado) envia(url, p);
  }
  function envia(url, p) {
    if (!p.nuevo) { pend.delete(url); return; }
    p.nuevo = false; p.ocupado = true;
    const v = p.v, borra = v === null, met = v && v.__parche ? 'PATCH' : borra ? 'DELETE' : 'PUT';
    const cuerpo = v && v.__parche ? v.d : v;
    let u = url + '?print=' + (borra ? 'pretty' : 'silent');
    const ini = { method: met }; if (!borra) ini.body = JSON.stringify(cuerpo);
    if (viaPost) { ini.method = 'POST'; u += '&x-http-method-override=' + met; if (!ini.body) ini.body = 'null'; }
    const corta = window.AbortController ? new AbortController() : null;
    const reloj = corta && setTimeout(() => corta.abort(), 9000); if (corta) ini.signal = corta.signal;
    fetch(u, ini).then(r => {
      clearTimeout(reloj); p.ocupado = false;
      if (!r.ok && (r.status >= 500 || r.status === 429)) throw 0;
      if (!r.ok) NV.error = 'permiso';
      p.f = 0; envia(url, p);
    }).catch(() => {
      clearTimeout(reloj); p.ocupado = true; p.f++; viaPost = !viaPost;
      if (!p.nuevo) { p.v = v; p.nuevo = true; }
      setTimeout(() => { p.ocupado = false; envia(url, p); }, Math.min(5000, 250 * Math.pow(2, p.f)));
    });
  }

  function esperaIce(pc) {
    return new Promise(ok => {
      if (pc.iceGatheringState === 'complete') return ok();
      const t = setTimeout(ok, 1500);
      pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } });
    });
  }
  // En la base todo viaja como texto JSON: así las listas y los vacíos llegan igual que salieron.
  const lee = x => { if (typeof x !== 'string') return x; try { return JSON.parse(x); } catch (e) { return null; } };
  const azar = n => { let s = ''; const a = 'abcdefghijkmnpqrstuvwxyz23456789'; for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
  NV.azar = azar;

  // ================= TV =================
  NV.abreTV = function (codigo, h) {
    const base = raiz(codigo), e = Date.now();
    const ap = {};           // cid -> {vistos, pc, dc, oferta, n, ui, lat}
    const de = cid => ap[cid] || (ap[cid] = { vistos: {}, n: 0, nfx: 0, lat: null, ultf: 0 });
    let hechos = {};
    poner(base + '/up.json', null);
    poner(base + '/down.json', { tv: { e: e } });
    setTimeout(() => { flujo = Flujo(base + '/up.json', llega); }, 500);
    let flujo = null;

    function evento(cid, s, d) {
      const a = de(cid); if (a.vistos[s]) return; a.vistos[s] = 1;
      h.evento(cid, d);
    }
    function llega(t) {
      const ev = t.ev || {};
      for (const cid in ev) Object.keys(ev[cid] || {}).sort((x, y) => ev[cid][x].n - ev[cid][y].n).forEach(s => {
        const x = ev[cid][s]; if (!x || x.e !== e) { (hechos[cid] = hechos[cid] || {})[s] = null; return; }
        evento(cid, s, lee(x.d)); (hechos[cid] = hechos[cid] || {})[s] = null;
      });
      const f = t.f || {};
      for (const cid in f) { const a = de(cid), x = f[cid]; if (x && x.e === e && x.n > a.ultf && !(a.dc && a.dc.readyState === 'open')) { a.ultf = x.n; h.rapido(cid, lee(x.d)); } }
      const of = t.of || {};
      for (const cid in of) if (of[cid] && of[cid].e === e && de(cid).oferta !== of[cid].id) contesta(cid, of[cid]);
    }
    // borra de la base lo ya leído (los mensajes de amor incluidos)
    setInterval(() => { for (const cid in hechos) poner(base + '/up/ev/' + cid + '.json', { __parche: 1, d: hechos[cid] }); hechos = {}; }, 6000);

    async function contesta(cid, of) {
      const a = de(cid); a.oferta = of.id;
      if (a.pc) try { a.pc.close(); } catch (x) {}
      try {
        const pc = a.pc = new RTCPeerConnection(ICE);
        pc.ondatachannel = ev => {
          const dc = ev.channel; a.dc = dc;
          dc.onopen = () => { if (a.ui) dc.send(JSON.stringify({ k: 'ui', d: a.ui })); };
          dc.onmessage = m => {
            let x; try { x = JSON.parse(m.data); } catch (z) { return; }
            if (x.k === 'ev') evento(cid, x.s, x.d);
            else if (x.k === 'f') h.rapido(cid, x.d);
            else if (x.k === 'po') { const l = (performance.now() - x.t) / 2; a.lat = a.lat === null ? l : a.lat * .8 + l * .2; }
          };
        };
        await pc.setRemoteDescription({ type: 'offer', sdp: of.sdp });
        await pc.setLocalDescription(await pc.createAnswer());
        await esperaIce(pc);
        poner(base + '/down/an/' + cid + '.json', { id: of.id, sdp: pc.localDescription.sdp });
      } catch (x) { /* sin conexión directa: sigue por la base */ }
    }
    setInterval(() => { for (const c in ap) { const d = ap[c].dc; if (d && d.readyState === 'open') d.send(JSON.stringify({ k: 'pi', t: performance.now() })); } }, 2000);

    return {
      e: e, codigo: codigo,
      estado: () => flujo && flujo.ok,
      directo: cid => !!(ap[cid] && ap[cid].dc && ap[cid].dc.readyState === 'open'),
      lat: cid => (ap[cid] && ap[cid].dc && ap[cid].dc.readyState === 'open' ? ap[cid].lat || 15 : 110),
      ver(cid, vista) {
        const a = de(cid); a.ui = { e: e, n: ++a.n, v: vista };
        if (a.dc && a.dc.readyState === 'open') a.dc.send(JSON.stringify({ k: 'ui', d: a.ui }));
        poner(base + '/down/ui/' + cid + '.json', { e: e, n: a.n, v: JSON.stringify(vista) });
      },
      fx(cid, d) {
        const a = de(cid), x = { e: e, n: ++a.nfx, d: d };
        if (a.dc && a.dc.readyState === 'open') a.dc.send(JSON.stringify({ k: 'fx', d: x })); else poner(base + '/down/fx/' + cid + '.json', { e: e, n: a.nfx, d: JSON.stringify(d) });
      },
      borra() { poner(base + '.json', null); }
    };
  };

  // ================= CELULAR =================
  NV.abreCelu = function (codigo, cid, h) {
    const base = raiz(codigo);
    let e = 0, nui = 0, nfx = 0, n = 0, pc = null, dc = null, idOf = '', reintento = null, intentos = 0;
    const abierto = () => dc && dc.readyState === 'open';
    function ui(x) { if (!x || x.e !== e || x.n <= nui) return; nui = x.n; h.ui(lee(x.v)); }
    function fx(x) { if (!x || x.e !== e || x.n <= nfx) return; nfx = x.n; h.fx(lee(x.d)); }
    const flujo = Flujo(base + '/down.json', t => {
      const te = t.tv && t.tv.e;
      if (te && te !== e) { e = te; nui = 0; nfx = 0; intentos = 0; h.tv(); marca(); }
      if (!e) { h.sinTV(); return; }
      ui(t.ui && t.ui[cid]); fx(t.fx && t.fx[cid]);
      const an = t.an && t.an[cid];
      if (an && an.id === idOf && pc && pc.signalingState === 'have-local-offer') pc.setRemoteDescription({ type: 'answer', sdp: an.sdp }).catch(() => {});
    });
    async function marca() {
      if (forzarBase || !window.RTCPeerConnection) return;
      clearTimeout(reintento);
      if (pc) try { pc.close(); } catch (x) {}
      dc = null; const id = idOf = azar(8); intentos++;
      try {
        const mio = pc = new RTCPeerConnection(ICE);
        const c = mio.createDataChannel('natal');
        c.onopen = () => { if (id === idOf) { dc = c; intentos = 0; h.enlace(); } };
        c.onclose = () => { if (id === idOf) { dc = null; h.enlace(); reintento = setTimeout(marca, 1500); } };
        c.onmessage = m => {
          let x; try { x = JSON.parse(m.data); } catch (z) { return; }
          if (x.k === 'ui') ui(x.d); else if (x.k === 'fx') fx(x.d); else if (x.k === 'pi') c.send(JSON.stringify({ k: 'po', t: x.t }));
        };
        await mio.setLocalDescription(await mio.createOffer());
        await esperaIce(mio);
        if (id !== idOf) return;
        poner(base + '/up/of/' + cid + '.json', { e: e, id: id, sdp: mio.localDescription.sdp });
      } catch (x) {}
      reintento = setTimeout(() => { if (!abierto()) marca(); }, 9000 + Math.min(30000, intentos * 5000));
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && e && !abierto()) { intentos = 0; marca(); } });
    const sesion = azar(4);
    return {
      directo: abierto, ok: () => flujo.ok,
      ev(d) {
        if (!e) return; const s = sesion + (++n);
        if (abierto()) dc.send(JSON.stringify({ k: 'ev', s: s, d: d }));
        poner(base + '/up/ev/' + cid + '/' + s + '.json', { e: e, n: n, d: JSON.stringify(d) });
      },
      rapido(d) {
        if (!e) return; n++;
        if (abierto()) { if (dc.bufferedAmount < 4000) dc.send(JSON.stringify({ k: 'f', d: d })); }
        else poner(base + '/up/f/' + cid + '.json', { e: e, n: n, d: JSON.stringify(d) });
      }
    };
  };
})();
