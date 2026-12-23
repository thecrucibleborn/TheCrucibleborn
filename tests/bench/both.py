# Runs a Send, the way to the tracker and back, and the Home Screen switch in Safari's engine, since she works on an iPad.
# A pretend GitHub sits on another port, so the browser's real cross-site checks and keepalive happen. It makes up its own
# data. Build first, then:
#   apt-get install -y webkit2gtk-driver xvfb        gets WebKitGTK, which is Safari's engine for Linux
#   python3 both.py        OUT=/a/folder in front keeps pictures of each step
import base64, json, os, re, subprocess, sys, threading, time, urllib.error, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../dist/'); OUT = os.environ.get('OUT')
TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'}
class Site(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        u = urllib.parse.urlparse(self.path); p = u.path
        p = re.sub(r'^/progress/', '/', p)
        if p.endswith('/'): p += 'index.html'
        f = DIST + p.lstrip('/')
        if not os.path.isfile(f): self.send_response(404); self.end_headers(); return
        b = open(f, 'rb').read(); ext = os.path.splitext(f)[1]
        if ext == '.html':
            b = b.replace(b'https://api.github.com', b'http://localhost:9555/api').replace(b'https://raw.githubusercontent.com', b'http://localhost:9555/raw')
            if 'home' in u.query: b = b.replace(b'<head>', b'<head><script>Object.defineProperty(navigator,"standalone",{get:()=>true})</script>', 1)
        self.send_response(200); self.send_header('Content-Type', TYPES.get(ext, 'application/octet-stream')); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
files, log, n = {}, [], [0]
def put(k, b): n[0] += 1; files[k] = (b, 's%d' % n[0])
class Hub(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def out(self, s, b=b'', t='application/json'):
        if not isinstance(b, bytes): b = json.dumps(b).encode()
        self.send_response(s); self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type, Accept, X-GitHub-Api-Version'); self.send_header('Access-Control-Allow-Methods', 'GET, PUT, DELETE, POST, PATCH')
        self.send_header('Content-Type', t); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_OPTIONS(self): log.append('OPTIONS ' + self.path.split('?')[0]); self.out(204)
    def key(self):
        m = re.match(r'^/api/repos/[^/]+/([^/]+)/contents/([^?]*)', self.path); return (m.group(1) + '/' + urllib.parse.unquote(m.group(2))).lower() if m else None
    def do_GET(self):
        k = self.key(); log.append('GET ' + self.path.split('?')[0])
        if k is None: return self.out(200 if re.match(r'^/api/repos/[^/]+/[^/]+$', self.path) else 404, {'private': True, 'permissions': {'push': True}})
        if k not in files: return self.out(404, {'message': 'Not Found'})
        b, sha = files[k]
        return self.out(200, b) if 'raw' in (self.headers.get('Accept') or '') else self.out(200, {'sha': sha, 'encoding': 'base64', 'content': base64.b64encode(b).decode()})
    def do_PUT(self):
        d = json.loads(self.rfile.read(int(self.headers['Content-Length']))); k = self.key(); log.append('PUT ' + str(k))
        if k in files and d.get('sha') and d['sha'] != files[k][1]: return self.out(409, {'message': 'does not match'})
        if k in files and not d.get('sha'): return self.out(422, {'message': 'sha'})
        put(k, base64.b64decode(d['content'])); self.out(200, {'content': {'sha': files[k][1]}})
    def do_DELETE(self): files.pop(self.key(), None); self.out(200, {})
for port, h in ((8766, Site), (9555, Hub)): threading.Thread(target=ThreadingHTTPServer(('127.0.0.1', port), h).serve_forever, daemon=True).start()
env = dict(os.environ, DISPLAY=':77', GDK_BACKEND='x11', LIBGL_ALWAYS_SOFTWARE='1', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1', no_proxy='*', http_proxy='', https_proxy='', HTTP_PROXY='', HTTPS_PROXY='')
screen = subprocess.Popen(['Xvfb', ':77', '-screen', '0', '1300x950x24'], stdout=-3, stderr=-3); time.sleep(1)
driver = subprocess.Popen(['WebKitWebDriver', '--port=4477'], env=env, stdout=-3, stderr=-3); time.sleep(1.5)
def call(m, p, b=None):
    r = urllib.request.Request('http://127.0.0.1:4477' + p, method=m, data=None if b is None else json.dumps(b).encode(), headers={'Content-Type': 'application/json'})
    try: return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r, timeout=120).read())['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:400])
fails = 0
def ok(name, c, x=''):
    global fails; fails += not c; print(('PASS ' if c else 'FAIL ') + name + ('' if c else '  ' + str(x)[:600]), flush=True)
KEY = 'crucibleborn-progress-v1'
def pg(i): return {'id': i, 'd': {}, 'h': 0, 'note': '', 'fx': [], 'pn': [], 'sk': {}}
TPL = [('fc', 'Front cover', 'cover'), ('ifc', 'Inside front cover', 'cover'), ('title', 'Title page', 'insert'), ('blank', 'Pattern', 'insert'), ('letter', 'Letter from the artist', 'insert'), ('ins4', 'Pattern', 'insert'), ('ibc', 'Inside back cover', 'cover'), ('bc', 'Back cover', 'cover')]
data = {'v': 22, 'updatedAt': int(time.time() * 1000) - 3600000, 'settings': {'celebrate': False, 'motion': False, 'mascot': 'book'}, 'log': [], 'projects': [{'id': 'crucibleborn', 'name': 'The Crucibleborn', 'label': '', 'copies': 50, 'titles': False, 'trimW': '6 5/8', 'trimH': '10 1/4',
  'extras': [{'id': a, 'name': b, 'part': c, 'items': []} for a, b, c in TPL], 'checklist': [], 'stages': [{'id': 'thumbs', 'name': 'Thumbnails', 'icon': 'thumbs', 'color': '#ffe55c', 'on': True}], 'issues': [{'id': 'iss1', 'n': 1, 'pages': 8, 'pg': [pg('g%d' % i) for i in range(1, 9)]}]}]}
put('thecrucibleborn/progress.json', json.dumps(data).encode())
S = '/session/' + call('POST', '/session', {'capabilities': {'alwaysMatch': {'webkitgtk:browserOptions': {'binary': '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', 'args': ['--automation']}}}})['sessionId']
js = lambda c, *a: call('POST', S + '/execute/sync', {'script': c, 'args': list(a)})
go = lambda u: call('POST', S + '/url', {'url': u})
def until(c, most=30):
    t = time.time()
    while time.time() - t < most:
        try:
            v = js('return ' + c)
            if v: return v
        except RuntimeError: pass
        time.sleep(.15)
    return None
def shot(name):
    if OUT: os.makedirs(OUT, exist_ok=True); open(os.path.join(OUT, name), 'wb').write(base64.b64decode(call('GET', S + '/screenshot')))
txt = lambda s: js("const e = document.querySelector(arguments[0]); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''", s)
hit = lambda s: js("const e = document.querySelector(arguments[0]); e.scrollIntoView({ block: 'center' }); e.click(); return true", s)
B = 'http://localhost:8766/'
try:
    call('POST', S + '/window/rect', {'x': 0, 'y': 0, 'width': 1194, 'height': 900})
    go(B + 'manifest.webmanifest'); print(js('return navigator.userAgent'))
    js("localStorage.setItem(arguments[0], arguments[1]); localStorage.setItem(arguments[0] + '-github-key', 'github_pat_' + 'S'.repeat(70)); localStorage.setItem('thumbthumb-key', '0')", KEY, json.dumps(data))
    go(B + 'thumbthumb/#/p/crucibleborn/i/1'); until("!!document.querySelector('#board .tile.story')"); time.sleep(1.5)
    js("""const T = window.__thumbthumb, B = T.board, pen = () => ({ id: 'e' + Math.random().toString(36).slice(2, 8), t: 'pen', c: '#000', s: 12, p: [100, 100, 400, 600, 800, 100] });
      B.items.unshift(B.items.splice(2, 1)[0]); B.items[3].ed = [pen()]; B.fixed = { 'w:blank': { ed: [pen()] } }; T.saveNow(); return true""")
    go(B + 'thumbthumb/#/p/crucibleborn/i/1'); js('location.reload()'); time.sleep(2.5); until("!!document.querySelector('#board .tile.story')"); time.sleep(1)
    hit('[data-a="send-open"]'); time.sleep(.5); hit('#send [data-a="send-part"][data-v="drw"]'); time.sleep(.4); t = time.time(); hit('#send [data-a="send-go"]')
    until("/in the tracker now|t let|answer|versions|reach/.test(document.querySelector('#send').textContent)", 60)
    ok(f'a Send in the browser shows its summary in ThumbThumb ({time.time() - t:.1f} s)', 'is in the tracker now' in txt('#send'), txt('#send')); shot('wk_sent.png')
    ok('the hidden tracker changes nothing on the page', js("const f = document.querySelector('.trkframe'); return f && f.getBoundingClientRect().right < 0 && document.documentElement.scrollWidth <= innerWidth"))
    ok('the order and the art are in the tracker', js("const i = JSON.parse(localStorage.getItem(arguments[0])).projects[0].issues[0]; return i.pg[0].id === 'g3' && !!i.ex.blank.pic && !!i.ttSent", KEY), txt('#send'))
    ok('the uploads went out', any('pictures/' in x for x in log if x.startswith('PUT')), [x for x in log if x.startswith('PUT')])
    hit('#send [data-a="send-undo"]'); time.sleep(1)
    ok('Undo the send works from there', 'The send is undone' in txt('#send') and js("return JSON.parse(localStorage.getItem(arguments[0])).projects[0].issues[0].pg[0].id === 'g1'", KEY), txt('#send'))
    hit('#send [data-a="send-close"]')
    ok('closing the panel lets the hidden tracker go', until("!document.querySelector('.trkframe')", 20)); time.sleep(.5)
    ok('and GitHub has the undo', json.loads(files['thecrucibleborn/progress.json'][0])['projects'][0]['issues'][0]['pg'][0]['id'] == 'g1')
    # Send again, go to the tracker with the button and come back with the tracker's own
    hit('[data-a="send-open"]'); time.sleep(.5); hit('#send [data-a="send-go"]'); until("/in the tracker now/.test(document.querySelector('#send').textContent)", 60)
    hit('#send .sendgo a'); ok('Open in the tracker goes there', until("/\\/progress\\//.test(location.pathname) && !!document.querySelector('.hero')", 15), js('return location.href')); time.sleep(1.5)
    hit('#hdr .appbtn'); ok('and the way back shows the board, not an empty page', until("/thumbthumb/.test(location.pathname) && !!document.querySelector('#board .tile.story')", 12), js('return location.href')); time.sleep(1.5)
    # Home Screen: leave a note from ThumbThumb, then open the tracker
    go(B + 'thumbthumb/?home#/p/crucibleborn/i/1'); until("!!document.querySelector('#board .tile.story')", 12); shot('wk_home.png'); time.sleep(4.5); log.clear()
    js("document.querySelectorAll('#board .tile.story')[1].click()"); time.sleep(.5)
    ok('the bar says Switch to the tracker', txt('#bar .golink') == 'Switch to the tracker', txt('#bar .golink')); hit('#bar .golink'); time.sleep(.3); shot('wk_switch.png')
    t = time.time()
    while time.time() - t < 6 and 'thumbthumb/sends/switch.json' not in files: time.sleep(.1)
    note = json.loads(files.get('thumbthumb/sends/switch.json', (b'{}',))[0])
    ok(f'the note reaches GitHub with keepalive, past the cross-site check ({time.time() - t:.1f} s)', note.get('to') == 'tracker' and '/i/1/pg/' in note.get('go', ''), (note, log, txt('#toast')))
    print('  ', note)
    go(B + 'progress/?home#/')
    want = 'Page ' + note.get('go', '').split('/')[-1]
    ok('the tracker opens that page', until("/^%s/.test((document.querySelector('#sheet h3') || {}).textContent || '')" % want, 8), (txt('#sheet h3'), js('return location.href'))); shot('wk_arrive.png')
    # and back, leaving the page right after the tap
    hit('#sheet .appbtn'); go('about:blank'); time.sleep(1.5); note = json.loads(files['thumbthumb/sends/switch.json'][0])
    ok('a note still goes out when the app leaves the screen right away', note['to'] == 'thumbthumb', note)
finally:
    try: call('DELETE', S)
    except Exception: pass
    driver.kill(); screen.kill()
print('ALL PASSED' if not fails else f'{fails} FAILED'); sys.exit(1 if fails else 0)
