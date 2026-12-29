// Loads both apps with her real board, pages and progress. GitHub is faked and nothing leaves this machine.
// Nothing private lives here: it reads a clone of the private thumbthumb repo, progress.json from the tracker-data branch
// and a clone of tracker-pictures, all kept outside this repo. Set DATA to the folder they're in.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import crypto from 'node:crypto';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
export const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
export const SITE = process.env.SITE || 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', DATA = process.env.DATA || '/home/claude/', TT = DATA + 'thumbthumb/', PROG = DATA + 'work/progress.json', TP = DATA + 'tpics/';
export const IPAD = devices['iPad Pro 11 landscape'], PHONE = devices['iPhone 13'], COMP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 };
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
// What an app saves stays saved for as long as its store does: the bytes by path, or null once it's deleted. Each screen
// gets a store of its own, so one screen's saves never show up as another device's.
async function gh(r, kept) {
  const u = new URL(r.request().url()), m = r.request().method(), raw = /raw/.test(r.request().headers().accept || '');
  // A picture an app just sent comes back at the public address too, and a device with its internet off gets no answer.
  const json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }), at = decodeURIComponent(u.pathname).toLowerCase(), path = u.hostname.startsWith('raw') ? '/repos/thecrucibleborn/thecrucibleborn/contents/' + at.split('/').slice(4).join('/') : at;
  if (kept.offline) return r.abort();
  // With PAGES set to a folder, the page pictures ThumbThumb puts up land there, and both apps find them there after.
  const pg = /\/thumbthumb\/contents\/pages\//i.test(u.pathname) && (process.env.PAGES || TT + 'pages') + decodeURIComponent(u.pathname.split('/contents/pages')[1]);
  if (pg && process.env.PAGES && m === 'PUT') { fs.mkdirSync(pg.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(pg, Buffer.from(JSON.parse(r.request().postData()).content, 'base64')); }
  if (pg && process.env.PAGES && m === 'DELETE') fs.rmSync(pg, { force: true });
  if (m === 'PUT') { const b = Buffer.from(JSON.parse(r.request().postData()).content, 'base64'); kept.set(path, { b, name: decodeURIComponent(u.pathname).split('/').pop() }); return json(200, { content: { sha: sha(b) } }); }
  if (m === 'DELETE') { kept.set(path, null); return json(200, { content: null }); }
  if (m !== 'GET') return json(200, {});
  if (pg && !/\.jpg$/.test(pg)) {
    const all = new Map(fs.existsSync(pg) ? fs.readdirSync(pg).map(name => [name.toLowerCase(), { name, b: fs.readFileSync(pg + '/' + name) }]) : []);
    for (const [k, v] of kept) if (k.startsWith(path + '/')) { const n = k.slice(path.length + 1); if (v) all.set(n, v); else all.delete(n); }
    return all.size ? json(200, [...all.values()].map(f => ({ name: f.name, sha: sha(f.b), type: 'file' }))) : json(404, { message: 'Not Found' });
  }
  if (kept.has(path)) { const k = kept.get(path); if (!k) return json(404, { message: 'Not Found' }); return raw ? r.fulfill({ status: 200, contentType: /png$/.test(path) ? 'image/png' : /jpg$/.test(path) ? 'image/jpeg' : 'application/json', body: k.b }) : json(200, { sha: sha(k.b), encoding: 'base64', content: k.b.toString('base64') }); }
  if (pg) return fs.existsSync(pg) ? r.fulfill({ status: 200, contentType: 'image/jpeg', body: fs.readFileSync(pg) }) : json(404, { message: 'Not Found' });
  let f = null;
  const c = u.pathname.match(/\/contents\/(.*)$/);
  if (/repos\/thecrucibleborn\/thumbthumb$/i.test(u.pathname)) return json(200, { private: true, permissions: { push: true } });
  if (c) f = /\/thumbthumb\/contents/.test(u.pathname) ? TT + c[1] : /progress\.json/.test(c[1]) ? PROG : TP + c[1];
  else if (u.hostname.startsWith('raw')) f = /progress\.json/.test(u.pathname) ? PROG : TP + decodeURIComponent(u.pathname.split('/').slice(4).join('/'));
  if (!f || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return json(c ? 404 : 200, c ? { message: 'Not Found' } : { permissions: { push: true } });
  const b = fs.readFileSync(f);
  if (raw || u.hostname.startsWith('raw')) return r.fulfill({ status: 200, contentType: /png$/.test(f) ? 'image/png' : /jpg$/.test(f) ? 'image/jpeg' : 'application/json', body: b });
  return json(200, { sha: sha(b), encoding: 'base64', content: b.toString('base64') });
}
// HOME(IPAD) opens an app the way it runs from the Home Screen, where ThumbThumb only has GitHub's copy of the tracker's
// data. In a browser, /progress/ is the same tracker, like on the live site, so a Send there works too.
export const HOME = dev => ({ ...dev, home: true });
// FRESH(IPAD) is a device that has never opened either app, with no key. OFF(IPAD) is one with no internet too.
export const FRESH = dev => ({ ...dev, fresh: true }), OFF = dev => ({ ...dev, fresh: true, off: true });
const DIST = process.env.DIST || new URL('../../dist/', import.meta.url).pathname;
async function open({ home, fresh, off, ...dev }, url, ls = {}, kept = new Map()) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  // FIXED=1 stops the clock and makes the same random numbers every time, so two builds can be put side by side.
  if (process.env.FIXED) { await ctx.clock.setFixedTime(new Date('2026-12-28T20:00:00')); await ctx.addInitScript(() => { let a = 7; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }); }
  if (home) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await ctx.route(SITE + 'progress/**', r => r.fulfill({ path: DIST + (new URL(r.request().url()).pathname.replace(/^.*\/progress\//, '') || 'index.html') }));
  const hub = r => (off ? r.abort() : gh(r, kept));
  await ctx.route('https://api.github.com/**', hub); await ctx.route('https://raw.githubusercontent.com/**', hub);
  if (fresh) await ctx.addInitScript(() => { if (!localStorage.getItem('thumbthumb-key')) localStorage.setItem('thumbthumb-key', '0'); });
  else await ctx.addInitScript(([k, s, ls]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); if (s) localStorage.setItem(k, s); localStorage.setItem(k + '-github-key', 'FAKE'); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('thumbthumb-sync', '1'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, home ? '' : fs.readFileSync(PROG, 'utf8'), ls]);
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('ERR', e.message)); page.on('dialog', d => d.accept());
  await page.goto(SITE + url);
  return page;
}
// Give two screens the same store (a Map) and each one sees what the other saved.
export const openTT = async (dev, issue = 1, ls, kept) => { const p = await open(dev, `thumbthumb/#/p/crucibleborn/i/${issue}`, ls, kept); await p.waitForTimeout(9000); return p; };
export const openTracker = async (dev, hash = '', ls, kept) => { const p = await open(dev, hash, ls, kept); await p.waitForTimeout(2500); return p; };
