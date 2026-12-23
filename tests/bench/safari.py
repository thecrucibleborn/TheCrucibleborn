# Brings a PDF into ThumbThumb in Safari's engine and says how long it takes and how much memory it uses. She works on an
# iPad, and Chrome opens big pictures in a way Safari can't, so a change to Add pictures needs this too.
#   apt-get install -y webkit2gtk-driver xvfb        gets WebKitGTK, which is Safari's engine for Linux
#   python3 safari.py /a/file.pdf [http://localhost:8765/]     with dist/ served there, and progress.json where harness.mjs reads it
import base64, json, os, subprocess, sys, time, urllib.error, urllib.request
FILE, SITE, OUT = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'http://localhost:8765/', os.environ.get('OUT', '/home/claude/work/shots'); DATA = os.environ.get('DATA', '/home/claude/')
env = dict(os.environ, DISPLAY=':77', GDK_BACKEND='x11', LIBGL_ALWAYS_SOFTWARE='1', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1')
screen = subprocess.Popen(['Xvfb', ':77', '-screen', '0', '1300x950x24'], stdout=-3, stderr=-3); time.sleep(1)
driver = subprocess.Popen(['WebKitWebDriver', '--port=4477'], env=env, stdout=-3, stderr=-3); time.sleep(1.5)
def call(m, p, b=None):
    r = urllib.request.Request('http://127.0.0.1:4477' + p, method=m, data=None if b is None else json.dumps(b).encode(), headers={'Content-Type': 'application/json'})
    try: return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r, timeout=300).read())['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:300])
def memory():
    t = 0
    for d in filter(str.isdigit, os.listdir('/proc')):
        try:
            if 'WebKit' in open(f'/proc/{d}/cmdline').read(): t += next(int(l.split()[1]) for l in open(f'/proc/{d}/smaps_rollup') if l.startswith('Pss:'))
        except (OSError, StopIteration): pass
    return t // 1024
S = '/session/' + call('POST', '/session', {'capabilities': {'alwaysMatch': {'webkitgtk:browserOptions': {'binary': '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', 'args': ['--automation']}}}})['sessionId']
js = lambda c, *a: call('POST', S + '/execute/sync', {'script': c, 'args': list(a)})
try:
    call('POST', S + '/url', {'url': SITE + 'manifest.webmanifest'}); js("localStorage.setItem('crucibleborn-progress-v1', arguments[0])", open(DATA + 'work/progress.json').read())
    call('POST', S + '/url', {'url': SITE + 'thumbthumb/#/p/crucibleborn/i/3'}); time.sleep(3)
    # A window a driver opens is a private one, which can't keep pictures in IndexedDB, so they stay in memory instead.
    js("""const M = new Map(), put = IDBObjectStore.prototype.put, d = Object.getOwnPropertyDescriptor(IDBRequest.prototype, 'result'); let n = 0;
    IDBObjectStore.prototype.put = function (v, k) { if (v && v.full instanceof Blob) { const id = 'm' + (++n); M.set(id, { full: v.full, thumb: v.thumb }); v = Object.assign({}, v, { full: null, thumb: null, __m: id }); } return k === undefined ? put.call(this, v) : put.call(this, v, k); };
    Object.defineProperty(IDBRequest.prototype, 'result', { configurable: true, get() { const r = d.get.call(this); return r && r.__m ? Object.assign(r, M.get(r.__m)) : r; } });""")
    base, t0 = memory(), time.time()
    def until(what, test, most=280):
        peak, a = 0, time.time()
        while time.time() - a < most:
            peak = max(peak, memory())
            if js('return ' + test): print(f'{time.time() - t0:.1f}s {what}, most memory over the start: {peak - base} MB', flush=True); return
            time.sleep(.2)
        raise SystemExit(f'never got to: {what}')
    call('POST', S + f"/element/{list(call('POST', S + '/element', {'using': 'css selector', 'value': '#picfile'}).values())[0]}/value", {'text': FILE})
    until('step 1 is up', "!!document.querySelector('#imp .impstrip')"); until('the small pictures are in', "document.querySelectorAll('#imp .impstrip img').length >= Math.min(8, document.querySelectorAll('#imp .impstrip figure').length)")
    time.sleep(2); js("document.querySelector('#imp [data-a=\"imp-go\"]').click()")
    until('every page is made', "!!document.querySelector('#crop .cropstage') || !!document.querySelector('#imp .note')"); print(js("return document.querySelector('#crop .cropstep, #imp .note').textContent"))
    time.sleep(1); os.makedirs(OUT, exist_ok=True); open(OUT + '/safari.png', 'wb').write(base64.b64decode(call('GET', S + '/screenshot')))
finally:
    try: call('DELETE', S)
    except Exception: pass
    driver.kill(); screen.kill()
