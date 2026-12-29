// A pretend GitHub that behaves like the real one (a save needs the file's current name), plus devices that share it, for
// trying out weak signals, two devices and full storage. hub().rule() makes a call fail, hang or lose its answer. It makes
// up its own data. test88.mjs shows how each of those is done.
import { createRequire } from 'node:module'; import crypto from 'node:crypto';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium, devices } = require('playwright');
export const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
export const SITE = process.env.SITE || 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', W = (p, ms) => p.waitForTimeout(ms);
export const IPAD = devices['iPad Pro 11 landscape'];
export const DIST = process.env.DIST || new URL('../../dist/', import.meta.url).pathname;
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [{ id: id + 'p1', d: {} }, { id: id + 'p2', d: {} }], sk: {} });
const STAGES = [['thumbs', 'Thumbnails', 'thumbs', false], ['pencils', 'Pencils', 'pencil', true], ['inks', 'Inks', 'nib', true], ['bg', 'BG', 'scene', true]].map(([id, name, icon, panel]) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel }));
export const DATA = { v: 23, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { celebrate: false, motion: false, mascot: 'book', tiles: true, comic: true, hours: true, deadlines: false }, log: [], projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4', stages: STAGES, issues: [{ id: 'iss1', n: 1, pages: 8, pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1))) }, { id: 'iss2', n: 2, pages: 4, pg: Array.from({ length: 4 }, (_, i) => pg('h' + (i + 1))) }, { id: 'iss3', n: 3, pages: 4, pg: Array.from({ length: 4 }, (_, i) => pg('k' + (i + 1))) }] }] };
export function hub(files = {}) {
  const f = new Map(), log = [], rules = []; let n = 0;
  const put = (k, b) => { const s = 'sha' + (++n) + crypto.createHash('sha1').update(b).digest('hex').slice(0, 8); f.set(k, { b: Buffer.from(b), s }); return s; };
  for (const k in files) put(k, files[k]);
  const H = { f, log, rules, put, offline: false,
    // rule: { m, re, do: 'hang'|'lose'|'fail', ms, times }
    rule(r) { rules.push(Object.assign({ times: 1e9 }, r)); return r; }, clear() { rules.length = 0; },
    async route(r) {
      const q = r.request(), u = new URL(q.url()), m = q.method(), raw = /raw/.test(q.headers().accept || '');
      const json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (H.offline) return r.abort().catch(() => {});
      let k; const c = decodeURIComponent(u.pathname).match(/\/repos\/[^/]+\/([^/]+)\/contents\/(.*)$/);
      if (u.hostname.startsWith('raw')) { k = 'raw/' + decodeURIComponent(u.pathname).split('/').slice(4).join('/'); k = 'thecrucibleborn/' + decodeURIComponent(u.pathname).split('/').slice(4).join('/'); }
      else if (c) k = c[1].toLowerCase() + '/' + c[2]; else return json(200, { private: true, permissions: { push: true }, object: { sha: 'x' } });
      const rule = rules.find(x => x.times > 0 && (!x.m || x.m === m) && x.re.test(k));
      if (rule) { rule.times--; if (rule.do === 'fail') return r.abort().catch(() => {}); if (rule.do === 'status') return json(rule.status, { message: 'no' }); if (rule.ms) await new Promise(z => setTimeout(z, rule.ms)); }
      log.push(m + ' ' + k);
      if (m === 'PUT') {
        const b = JSON.parse(q.postData()), was = f.get(k);
        if (was && !b.sha) return json(422, { message: 'Invalid request. "sha" wasn\'t supplied.' });
        if (was && b.sha !== was.s) return json(409, { message: 'does not match' });
        const s = put(k, Buffer.from(b.content, 'base64'));
        if (rule && rule.do === 'lose') return r.abort().catch(() => {});
        return json(200, { content: { sha: s }, commit: { sha: crypto.randomBytes(20).toString('hex') } });
      }
      if (m === 'DELETE') { f.delete(k); return json(200, {}); }
      const dir = [...f.keys()].filter(x => x.startsWith(k + '/'));
      const g = f.get(k); if (!g) return dir.length ? json(200, dir.map(x => ({ name: x.split('/').pop(), sha: f.get(x).s, type: 'file' }))) : json(404, { message: 'Not Found' });
      return raw || u.hostname.startsWith('raw') ? r.fulfill({ status: 200, body: g.b }).catch(() => {}) : json(200, { sha: g.s, size: g.b.length, encoding: 'base64', content: g.b.toString('base64') });
    } };
  return H;
}
export const P1 = 'thecrucibleborn/progress.json', B = n => `thumbthumb/boards/crucibleborn/issue-${n}.json`;
export const errs = [];
export async function device(H, { dev = IPAD, data = DATA, ls = {}, home = false, key = 'FAKE', sync = true } = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route(SITE + 'progress/**', r => r.fulfill({ path: DIST + (new URL(r.request().url()).pathname.replace(/^.*\/progress\//, '') || 'index.html') }));
  await ctx.route('https://api.github.com/**', H.route); await ctx.route('https://raw.githubusercontent.com/**', H.route);
  if (home) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  const meta = H.f.get(P1) ? JSON.stringify({ sha: H.f.get(P1).s, syncedAt: 1 }) : '{}';
  await ctx.addInitScript(([k, s, ls, key, sync, meta]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); if (s) { localStorage.setItem(k, s); localStorage.setItem(k + '-sync', meta); } if (key) localStorage.setItem(k + '-github-key', key); localStorage.setItem('thumbthumb-key', '0'); if (sync) localStorage.setItem('thumbthumb-sync', '1'); localStorage.setItem('crucibleborn-skin', '{"look":""}'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, data ? JSON.stringify(data) : '', ls, key, sync, meta]);
  const D = { ctx, H, async open(url) { const p = await ctx.newPage(); p.on('pageerror', e => { errs.push(e.message); console.log('   page error:', e.message.slice(0, 200)); }); p.on('dialog', d => { D.boxes.push(d.message()); d.accept().catch(() => {}); }); await p.goto(SITE + url); return p; }, boxes: [],
    async board(n = 1) { const p = await D.open('thumbthumb/#/p/crucibleborn/i/' + n); await W(p, 1200); return p; }, async tracker(h = '#/p/crucibleborn/i/1') { const p = await D.open('progress/' + h); await W(p, 1200); return p; } };
  return D;
}
// The app going to the back and coming to the front, like the Home button on an iPad.
export const hide = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
export const show = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
export const toast = p => p.evaluate(() => { const t = document.querySelector('#toast.show'); return t ? t.innerText : ''; });
export const boardOnHub = (H, n) => { const f = H.f.get(B(n)); return f ? JSON.parse(f.b.toString()) : null; };
export const progOnHub = H => JSON.parse(H.f.get(P1).b.toString());
export const say = (name, v) => console.log(name + ': ' + (typeof v === 'string' ? v : JSON.stringify(v)));
