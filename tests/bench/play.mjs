// A hand on the screen: opens both apps on a pretend iPad, phone or computer and does what it's told, one line at a time, so
// a fresh agent can use them the way she does. Build, serve dist/ on 8765, make a folder for its pictures and files, then:
//   PLAY=/home/claude/play/ node play.mjs        and give the agent play.txt, which lists what the app command can do
import http from 'node:http'; import fs from 'node:fs';
import { openTracker, IPAD, PHONE, COMP, HOME } from './harness.mjs';
const PORT = +(process.env.PORT || 9300), D = process.env.PLAY || '/home/claude/play/';
const DEV = { ipad: IPAD, phone: PHONE, computer: COMP }, S = {}, stores = {};
const W = (p, t) => p.waitForTimeout(t);
async function start(name, kind, home) {
  if (S[name]) { for (const p of new Set(S[name].pages)) await p.context().close().catch(() => {}); }
  const kept = new Map(); stores[name] = kept;
  const dev = home ? HOME(DEV[kind]) : DEV[kind];
  const s = S[name] = { kind, home, log: [], pages: [], chooser: null, files: [], n: 0 };
  const hook = p => { s.pages.push(p); p.on('dialog', d => { s.log.push('a box asked: ' + d.message() + ' (it got a yes)'); if (s.pages.indexOf(p) > (home ? 1 : 0)) d.accept().catch(() => {}); }); p.on('pageerror', e => s.log.push('ERROR ON THE PAGE: ' + e.message)); p.on('filechooser', f => { s.chooser = f; s.log.push('the file picker opened'); }); p.on('download', async d => { const f = D + 'downloads/' + d.suggestedFilename(); await d.saveAs(f).catch(() => {}); s.files.push(f); s.log.push('saved a file: ' + f); }); };
  const wire = async p => { hook(p); p.context().on('page', q => { hook(q); s.cur = q; s.log.push('a new tab opened: ' + q.url()); }); p.context().on('requestfailed', () => {}); };
  s.tracker = await openTracker(dev, 'progress/', {}, kept); await wire(s.tracker); s.cur = s.tracker;
  if (home) { s.board = await openTracker(dev, 'thumbthumb/', {}, kept); await wire(s.board); await W(s.board, 6000); }
  return s;
}
// What's on the screen, in words: every control you can see, with its words and where it is.
const SEE = () => {
  const out = [], seen = new Set(), vw = innerWidth, vh = innerHeight;
  const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 1 || r.top > vh - 1 || r.right < 1 || r.left > vw - 1) return null; const c = getComputedStyle(e); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity === 0) return null; const x = Math.min(vw - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(vh - 2, Math.max(1, r.top + r.height / 2)); const t = document.elementFromPoint(x, y); if (!t || !(e.contains(t) || t.contains(e))) return null; return { x: Math.round(x), y: Math.round(y), w: Math.round(r.width), h: Math.round(r.height) }; };
  for (const e of document.querySelectorAll('button,a[href],input,select,textarea,[role="button"],[role="switch"],[role="tab"],[role="radio"],[role="slider"],[data-a],.tile,canvas')) {
    const b = vis(e); if (!b) continue;
    let words = (e.innerText || '').replace(/\s+/g, ' ').trim(); if (e.matches('input,select,textarea')) words = `[${e.type || e.tagName.toLowerCase()}] ${(e.placeholder || '')} = ${e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).text : String(e.value).slice(0, 60)}`;
    if (!words) words = '(picture only' + (e.getAttribute('aria-label') ? ': ' + e.getAttribute('aria-label') : '') + ')'; if (e.tagName === 'CANVAS') words = '(drawing area)';
    const st = [e.disabled || e.getAttribute('aria-disabled') === 'true' ? 'gray' : '', e.getAttribute('aria-checked') === 'true' || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' ? 'on' : ''].filter(Boolean).join(' ');
    const k = words + b.x + b.y; if (seen.has(k)) continue; seen.add(k); out.push(`${b.x},${b.y} ${b.w}x${b.h} ${words.slice(0, 90)}${st ? ' <' + st + '>' : ''}`);
  }
  return out;
};
const toastOf = p => p.evaluate(() => { const t = document.querySelector('#toast.show'); return t ? t.innerText.trim() : ''; }).catch(() => '');
async function find(p, words) {
  return p.evaluate(words => {
    const w = words.toLowerCase(), vw = innerWidth, vh = innerHeight, list = [];
    for (const e of document.querySelectorAll('button,a[href],input,select,textarea,[role="button"],[role="switch"],[role="tab"],[role="radio"],[data-a],.tile,label,summary')) {
      const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue; const c = getComputedStyle(e); if (c.visibility === 'hidden' || c.display === 'none') continue;
      const t = (e.innerText || '').replace(/\s+/g, ' ').trim().toLowerCase(), a = (e.getAttribute('aria-label') || '').toLowerCase(), ph = (e.placeholder || '').toLowerCase();
      const s = t === w || a === w ? 0 : t.startsWith(w) || a.startsWith(w) ? 1 : t.includes(w) || a.includes(w) || ph.includes(w) ? 2 : -1; if (s < 0) continue;
      const x = r.left + r.width / 2, y = r.top + r.height / 2, on = x > 0 && x < vw && y > 0 && y < vh, top = on && document.elementFromPoint(x, y); const hit = top && (e.contains(top) || top.contains(e));
      list.push({ s: s + (on ? 0 : 10) + (hit ? 0 : 5), x, y, on, hit, t: t || a, area: r.width * r.height });
    }
    list.sort((a, b) => a.s - b.s || a.area - b.area); return list[0] || null;
  }, words);
}
const cdpOf = async p => p._cdp || (p._cdp = await p.context().newCDPSession(p));
async function tapAt(s, x, y) { const p = s.cur; if (s.kind === 'computer') await p.mouse.click(x, y); else await p.touchscreen.tap(x, y); }
async function stroke(s, pts, how, holdMs) {
  const p = s.cur, c = await cdpOf(p), at = (i, n, a, b) => ({ x: a[0] + (b[0] - a[0]) * i / n, y: a[1] + (b[1] - a[1]) * i / n });
  if (how === 'finger') {
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] }); await W(p, holdMs || 30);
    for (let k = 1; k < pts.length; k++) for (let i = 1; i <= 12; i++) { const q = at(i, 12, pts[k - 1], pts[k]); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [q] }); await W(p, 18); }
    await W(p, 120); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    const pen = how === 'pencil' ? { pointerType: 'pen' } : {};
    await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pts[0][0], y: pts[0][1], ...pen });
    await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pts[0][0], y: pts[0][1], button: 'left', buttons: 1, clickCount: 1, ...pen }); await W(p, holdMs || 20);
    for (let k = 1; k < pts.length; k++) for (let i = 1; i <= 10; i++) { const q = at(i, 10, pts[k - 1], pts[k]); await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...q, button: 'left', buttons: 1, ...pen }); await W(p, 12); }
    const e = pts[pts.length - 1]; await W(p, 80); await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: e[0], y: e[1], button: 'left', buttons: 0, clickCount: 1, ...pen });
  }
}
async function fingers(s, n, pts, move) { // n fingers tap at once, or two fingers pinch
  const p = s.cur, c = await cdpOf(p), o = i => ({ x: pts[0] + (i - (n - 1) / 2) * 70, y: pts[1] + (i % 2) * 12, id: i });
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: Array.from({ length: n }, (_, i) => o(i)) }); await W(p, 40);
  if (move) for (let k = 1; k <= 12; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [0, 1].map(i => ({ x: pts[0] + (i ? 1 : -1) * (35 + (35 * (move - 1)) * k / 12), y: pts[1], id: i })) }); await W(p, 16); }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
async function say(s, extra) { const p = s.cur, t = await toastOf(p), l = s.log.splice(0); return [extra, t && 'message on the screen: ' + t, ...l].filter(Boolean).join('\n') + '\n'; }
async function run(a) {
  const [name, cmd, ...r] = a;
  if (cmd === 'start') { await start(name, r[0] || 'ipad', r[1] === 'home'); return `${name} is up: ${r[0] || 'ipad'}${r[1] === 'home' ? ', with the two apps on its Home Screen (the tracker is showing; use "app board" and "app tracker" to go to the Home Screen and open the other one)' : ', in a browser, showing the tracker'}\n`; }
  const s = S[name]; if (!s) return `No screen called ${name}. Start one first.\n`; const p = s.cur;
  if (cmd === 'app') { if (!s.home) return 'Only a Home Screen device has two apps. In a browser, use the buttons in the app.\n'; const to = r[0] === 'board' ? s.board : s.tracker, from = s.cur; await from.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }).catch(() => {}); s.cur = to; await to.bringToFront(); await to.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); }).catch(() => {}); await W(to, 4500); return say(s, `now in ${r[0]}`); }
  if (cmd === 'see') { const t = await p.evaluate(SEE); return say(s, `${p.url().replace(/^https?:\/\/[^/]+/, '')}\nx,y size words\n` + t.join('\n')); }
  if (cmd === 'read') { const t = await p.evaluate(() => { const o = [...document.querySelectorAll('#sheet,.over:not([hidden]),[role=dialog]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 60 && r.height > 60 && getComputedStyle(e).visibility !== 'hidden'; }); return (o.length ? o[o.length - 1] : document.body).innerText.replace(/\n{2,}/g, '\n').slice(0, 6000); }); return say(s, t); }
  if (cmd === 'shot') { const f = `${D}shots/${name}-${String(++s.n).padStart(3, '0')}${r[0] ? '-' + r[0].replace(/[^\w-]+/g, '-') : ''}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 72, scale: 'css' }); return say(s, f); }
  if (cmd === 'tap' || cmd === 'hold' || cmd === 'doubletap') {
    let x, y, what = '';
    if (/^-?[\d.]+$/.test(r[0]) && /^-?[\d.]+$/.test(r[1] || '')) [x, y] = [+r[0], +r[1]];
    else { const f = await find(p, r.join(' ')); if (!f) return say(s, `Nothing says "${r.join(' ')}".`); if (!f.on) return say(s, `"${f.t}" is there but off the screen, around ${Math.round(f.x)},${Math.round(f.y)}. Scroll to it.`); if (!f.hit) return say(s, `"${f.t}" is covered by something at ${Math.round(f.x)},${Math.round(f.y)}.`); [x, y] = [f.x, f.y]; what = ` "${f.t.slice(0, 60)}"`; }
    if (cmd === 'hold') { if (s.kind === 'computer') { await p.mouse.move(x, y); await W(p, 500); const t = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), h = e && e.closest('[title]'); return h ? h.title : '(no explanation)'; }, [x, y]); return say(s, `pointing at${what}: ${t}`); } const c = await cdpOf(p); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await W(p, 750); const t = await p.evaluate(() => { const b = document.querySelector('.holdtip'); return b ? b.innerText : '(no explanation)'; }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(p, 200); return say(s, `holding${what}: ${t}`); }
    await tapAt(s, x, y); if (cmd === 'doubletap') { await W(p, 90); await tapAt(s, x, y); } await W(s.cur, 700); return say(s, `tapped${what} at ${Math.round(x)},${Math.round(y)}`);
  }
  if (cmd === 'drag' || cmd === 'pencil') { const nums = r.filter(v => /^-?[\d.]+$/.test(v)).map(Number), opt = r.filter(v => !/^-?[\d.]+$/.test(v)); const pts = []; for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]); const hold = opt.map(o => /^hold=(\d+)$/.exec(o)).find(Boolean); const how = cmd === 'pencil' ? 'pencil' : opt.includes('mouse') || s.kind === 'computer' ? 'mouse' : 'finger'; await stroke(s, pts, how, hold ? +hold[1] : 0); await W(p, 600); return say(s, `${cmd} with a ${how} through ${pts.length} points`); }
  if (cmd === 'fingers') { await fingers(s, +r[0], [+r[1], +r[2]]); await W(p, 700); return say(s, `${r[0]} fingers tapped`); }
  if (cmd === 'pinch') { await fingers(s, 2, [+r[0], +r[1]], +r[2]); await W(p, 700); return say(s, 'pinched'); }
  if (cmd === 'type') { await p.keyboard.type(r.join(' ')); await W(p, 400); return say(s, 'typed'); }
  if (cmd === 'key') { await p.keyboard.press(r[0]); await W(p, 500); return say(s, 'pressed ' + r[0]); }
  if (cmd === 'choose') { const f = await find(p, r[0]); if (!f) return `No list called ${r[0]}\n`; const ok = await p.evaluate(([x, y, v]) => { const e = document.elementFromPoint(x, y), q = e && (e.closest('select') || e.querySelector('select')); if (!q) return 'not a list'; const o = [...q.options].find(o => o.text.toLowerCase().includes(v.toLowerCase())); if (!o) return 'the list has: ' + [...q.options].map(o => o.text).join(' | '); q.value = o.value; q.dispatchEvent(new Event('input', { bubbles: true })); q.dispatchEvent(new Event('change', { bubbles: true })); return 'picked ' + o.text; }, [f.x, f.y, r.slice(1).join(' ')]); await W(p, 500); return say(s, ok); }
  if (cmd === 'scroll') { const [dy, x, y] = r.map(Number); const vp = p.viewportSize(); const cx = x || vp.width / 2, cy = y || vp.height / 2; await p.mouse.move(cx, cy); await p.mouse.wheel(0, dy); await W(p, 450); return say(s, 'scrolled'); }
  if (cmd === 'file') { if (!s.chooser) return 'No file picker is open. Tap the button that opens it first.\n'; await s.chooser.setFiles(r); s.chooser = null; await W(p, 2500); return say(s, 'picked ' + r.join(', ')); }
  if (cmd === 'wait') { await W(p, Math.min(60000, +r[0] || 1000)); return say(s, 'waited'); }
  if (cmd === 'internet') { await p.context().setOffline(r[0] === 'off'); stores[name].offline = r[0] === 'off'; s.net = r[0]; return 'internet ' + r[0] + '\n'; }
  if (cmd === 'back') { await p.goBack({ timeout: 8000 }).catch(() => {}); await W(p, 1500); return say(s, 'went back to ' + p.url().replace(/^https?:\/\/[^/]+/, '')); }
  if (cmd === 'reload') { await p.reload(); await W(p, 5000); return say(s, 'reloaded'); }
  if (cmd === 'tab') { const i = +r[0]; const live = s.pages.filter(q => !q.isClosed()); if (!live[i]) return live.map((q, i) => `${i}: ${q.url()}`).join('\n') + '\n'; s.cur = live[i]; await s.cur.bringToFront(); return say(s, 'on tab ' + i); }
  return 'Commands: start see read shot tap hold doubletap drag pencil fingers pinch type key choose scroll file wait internet app back reload tab\n';
}
let q = Promise.resolve();
http.createServer(async (rq, rs) => { let b = ''; for await (const c of rq) b += c; const job = q.then(() => run(JSON.parse(b))).catch(e => 'Something went wrong with that command: ' + e.message.split('\n')[0] + '\n'); q = job; rs.end(await job); }).listen(PORT, () => console.log('up'));
