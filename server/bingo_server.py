#!/usr/bin/env python3
"""
Servidor local del Bingo (plan B, sin cuentas y sin internet).

Sirve la app y guarda el juego en esta computadora. Los celulares entran por el
Wi-Fi de la casa con la dirección que se imprime al arrancar.

    python3 bingo_server.py            # puerto 8080
    python3 bingo_server.py --port 9000
    python3 bingo_server.py --reset    # empieza un juego limpio

Solo usa la biblioteca estándar de Python 3.8 o más nuevo.
Habla el mismo "idioma" que Firebase Realtime Database (REST + streaming),
así que la app es idéntica con este servidor o con Firebase.
"""
import argparse
import json
import mimetypes
import os
import queue
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bingo_state.json')

mimetypes.add_type('font/woff2', '.woff2')
mimetypes.add_type('application/javascript', '.js')


def now_ms():
    return int(time.time() * 1000)


def clean(value):
    """Igual que Firebase: los null y los objetos vacíos no existen; {".sv":"timestamp"} es la hora del servidor."""
    if isinstance(value, dict):
        if value.get('.sv') == 'timestamp':
            return now_ms()
        out = {}
        for k, v in value.items():
            c = clean(v)
            if c is not None:
                out[str(k)] = c
        return out or None
    if isinstance(value, list):
        out = {}
        for i, v in enumerate(value):
            c = clean(v)
            if c is not None:
                out[str(i)] = c
        return out or None
    return value


class Store:
    def __init__(self, path, lag=0.0):
        self.lock = threading.RLock()
        self.data = {}
        self.listeners = []          # [(parts, Queue)]
        self.path = path
        self.dirty = False
        self.lag = lag
        if path and os.path.exists(path):
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    self.data = json.load(f) or {}
            except Exception as e:      # archivo dañado: se empieza limpio y se avisa
                print('  (no pude leer %s: %s; empiezo un juego nuevo)' % (path, e))
                self.data = {}

    # ---- árbol ----
    def get(self, parts):
        node = self.data
        for p in parts:
            if not isinstance(node, dict) or p not in node:
                return None
            node = node[p]
        return node

    def _set(self, parts, value):
        value = clean(value)
        if not parts:
            self.data = value if isinstance(value, dict) else {}
            return
        if value is None:
            chain = [self.data]
            node = self.data
            for p in parts[:-1]:
                if not isinstance(node, dict) or p not in node:
                    return
                node = node[p]
                chain.append(node)
            if isinstance(node, dict):
                node.pop(parts[-1], None)
            for i in range(len(chain) - 1, 0, -1):      # borra padres que quedaron vacíos
                if isinstance(chain[i], dict) and not chain[i]:
                    chain[i - 1].pop(parts[i - 1], None)
                else:
                    break
            return
        node = self.data
        for p in parts[:-1]:
            if not isinstance(node.get(p), dict):
                node[p] = {}
            node = node[p]
        node[parts[-1]] = value

    # ---- escrituras ----
    def put(self, parts, value):
        with self.lock:
            self._set(parts, value)
            self.dirty = True
            for lp, q in list(self.listeners):
                if parts[:len(lp)] == lp:
                    q.put(('put', {'path': '/' + '/'.join(parts[len(lp):]), 'data': self.get(parts)}))
                elif lp[:len(parts)] == parts:
                    q.put(('put', {'path': '/', 'data': self.get(lp)}))
            return self.get(parts)

    def patch(self, parts, obj):
        if not isinstance(obj, dict):
            raise ValueError('PATCH necesita un objeto')
        with self.lock:
            fulls = []
            for key, val in obj.items():
                full = parts + [s for s in str(key).split('/') if s]
                self._set(full, val)
                fulls.append((full, key))
            self.dirty = True
            for lp, q in list(self.listeners):
                if parts[:len(lp)] == lp:
                    # el PATCH cae dentro de lo que escucha: mismo formato que Firebase
                    data = {}
                    for full, key in fulls:
                        data[str(key)] = self.get(full)
                    q.put(('patch', {'path': '/' + '/'.join(parts[len(lp):]), 'data': data}))
                    continue
                rel, whole = {}, False
                for full, key in fulls:
                    if full[:len(lp)] == lp:
                        r = full[len(lp):]
                        if r:
                            rel['/'.join(r)] = self.get(full)
                        else:
                            whole = True
                    elif lp[:len(full)] == full:
                        whole = True
                if whole:
                    q.put(('put', {'path': '/', 'data': self.get(lp)}))
                elif rel:
                    q.put(('patch', {'path': '/', 'data': rel}))

    def listen(self, parts):
        q = queue.Queue()
        with self.lock:
            q.put(('put', {'path': '/', 'data': self.get(parts)}))
            self.listeners.append((parts, q))
        return q

    def unlisten(self, q):
        with self.lock:
            self.listeners = [(p, x) for (p, x) in self.listeners if x is not q]

    def save_loop(self):
        while True:
            time.sleep(2)
            if not (self.dirty and self.path):
                continue
            with self.lock:
                blob = json.dumps(self.data, ensure_ascii=False)
                self.dirty = False
            try:
                tmp = self.path + '.tmp'
                with open(tmp, 'w', encoding='utf-8') as f:
                    f.write(blob)
                os.replace(tmp, self.path)
            except Exception as e:
                print('  (no pude guardar el juego: %s)' % e)


class Handler(BaseHTTPRequestHandler):
    server_version = 'BingoLocal/1.0'
    store = None
    cfg = {}

    def log_message(self, fmt, *args):
        if self.cfg.get('verbose'):
            sys.stderr.write('%s %s\n' % (self.address_string(), fmt % args))

    # ---- utilidades ----
    def _send(self, code, body=b'', ctype='application/json; charset=utf-8', extra=None):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-cache, no-store')
        self.send_header('Access-Control-Allow-Origin', '*')
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def _json(self, code, obj):
        self._send(code, json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8'))

    def _db_parts(self):
        path = unquote(urlparse(self.path).path)
        if not path.startswith('/db/') and path != '/db.json':
            return None
        rest = path[3:]
        if not rest.endswith('.json'):
            return None
        rest = rest[:-5]
        return [p for p in rest.split('/') if p]

    def _body(self):
        n = int(self.headers.get('Content-Length') or 0)
        raw = self.rfile.read(n) if n else b''
        return json.loads(raw.decode('utf-8')) if raw else None

    # ---- verbos ----
    def do_OPTIONS(self):
        self._send(204, b'', extra={
            'Access-Control-Allow-Methods': 'GET, PUT, PATCH, POST, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Accept, X-HTTP-Method-Override',
            'Access-Control-Max-Age': '86400',
        })

    def do_GET(self):
        parts = self._db_parts()
        if parts is None:
            return self._static()
        if self.store.lag:
            time.sleep(self.store.lag)
        if 'text/event-stream' in (self.headers.get('Accept') or ''):
            return self._stream(parts)
        self._json(200, self.store.get(parts))

    do_HEAD = do_GET

    def _query(self):
        return {k: v[-1] for k, v in parse_qs(urlparse(self.path).query).items()}

    def _write(self, kind):
        parts = self._db_parts()
        if parts is None:
            return self._send(404, b'null')
        if self.cfg.get('only_post') and self.command != 'POST':
            # prueba: imita una red que corta PUT/PATCH/DELETE sin responder
            self.close_connection = True
            try:
                self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            return
        try:
            raw = self._body()
            body = None if kind == 'delete' else raw
            if self.store.lag:
                time.sleep(self.store.lag)
            if kind == 'patch':
                self.store.patch(parts, body)
                out = body
            else:
                out = self.store.put(parts, body)
            if self._query().get('print') == 'silent':
                self.send_response(204)
                self.send_header('Access-Control-Allow-Origin', '*')
                self.send_header('Content-Length', '0')
                self.end_headers()
            else:
                self._json(200, out)
        except (ValueError, TypeError) as e:
            self._json(400, {'error': str(e)})

    def do_PUT(self):
        self._write('put')

    def do_PATCH(self):
        self._write('patch')

    def do_DELETE(self):
        self._write('delete')

    def do_POST(self):
        override = (self.headers.get('X-HTTP-Method-Override') or self._query().get('x-http-method-override') or '').upper()
        self._write({'PATCH': 'patch', 'DELETE': 'delete'}.get(override, 'put'))

    # ---- streaming (Server-Sent Events) ----
    def _stream(self, parts):
        if self.cfg.get('no_sse'):
            return self._send(503, b'{"error":"streaming apagado (prueba)"}')
        self.send_response(200)
        self.send_header('Content-Type', 'text/event-stream')
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('X-Accel-Buffering', 'no')
        self.end_headers()
        q = self.store.listen(parts)
        try:
            while True:
                try:
                    ev, data = q.get(timeout=self.cfg.get('keepalive', 20))
                    msg = 'event: %s\ndata: %s\n\n' % (ev, json.dumps(data, ensure_ascii=False, separators=(',', ':')))
                except queue.Empty:
                    msg = 'event: keep-alive\ndata: null\n\n'
                self.wfile.write(msg.encode('utf-8'))
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            pass
        finally:
            self.store.unlisten(q)

    # ---- archivos de la app ----
    def _static(self):
        path = unquote(urlparse(self.path).path)
        if path == '/config.js':
            cfg = {'db': '/db', 'room': self.cfg['room'], 'publicUrl': self.cfg['public_url']}
            body = ('// Generado por bingo_server.py\nwindow.BINGO_CONFIG = %s;\n' % json.dumps(cfg)).encode('utf-8')
            return self._send(200, body, 'application/javascript; charset=utf-8')
        if path.endswith('/'):
            path += 'index.html'
        full = os.path.normpath(os.path.join(APP_DIR, path.lstrip('/')))
        inside = full.startswith(APP_DIR + os.sep)
        private = full.startswith(os.path.join(APP_DIR, 'server') + os.sep)
        if not inside or private or not os.path.isfile(full):
            return self._send(404, b'No existe', 'text/plain; charset=utf-8')
        ctype = mimetypes.guess_type(full)[0] or 'application/octet-stream'
        if ctype.startswith('text/') or ctype == 'application/javascript':
            ctype += '; charset=utf-8'
        with open(full, 'rb') as f:
            self._send(200, f.read(), ctype)


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))      # no envía nada: solo pregunta qué interfaz usaría
        return s.getsockname()[0]
    except OSError:
        return '127.0.0.1'
    finally:
        s.close()


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128


def main():
    ap = argparse.ArgumentParser(description='Servidor local del Bingo')
    ap.add_argument('--port', type=int, default=8080)
    ap.add_argument('--room', default='cha', help='nombre de la sala')
    ap.add_argument('--reset', action='store_true', help='borra el juego guardado y empieza limpio')
    ap.add_argument('--memory', action='store_true', help='no guarda nada en disco (pruebas)')
    ap.add_argument('--no-sse', action='store_true', help='apaga el streaming para probar el modo de respaldo')
    ap.add_argument('--only-post', action='store_true', help='corta PUT/PATCH/DELETE para probar el camino alterno (pruebas)')
    ap.add_argument('--lag', type=float, default=0.0, help='segundos de retraso artificial (pruebas)')
    ap.add_argument('--keepalive', type=float, default=20.0)
    ap.add_argument('--verbose', action='store_true')
    a = ap.parse_args()

    state = None if a.memory else STATE_FILE
    if a.reset and state and os.path.exists(state):
        os.remove(state)
    store = Store(state, a.lag)
    ip = lan_ip()
    url = 'http://%s:%d/' % (ip, a.port)
    Handler.store = store
    Handler.cfg = {'room': a.room, 'public_url': url, 'no_sse': a.no_sse, 'only_post': a.only_post, 'verbose': a.verbose, 'keepalive': a.keepalive}
    threading.Thread(target=store.save_loop, daemon=True).start()
    srv = Server(('0.0.0.0', a.port), Handler)
    print('')
    print('  BINGO listo. Deja esta ventana abierta durante la fiesta.')
    print('')
    print('  Invitados (celulares en el mismo Wi-Fi):  %s' % url)
    print('  Pantalla grande (esta computadora):       http://localhost:%d/#tv' % a.port)
    print('  Panel del anfitrión (tu celular):         %s#host' % url)
    print('')
    print('  Para apagar: Ctrl + C')
    print('', flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print('\n  Servidor apagado. El juego quedó guardado.')


if __name__ == '__main__':
    main()
