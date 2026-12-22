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
async function gh(r) {
  const u = new URL(r.request().url()), m = r.request().method(), raw = /raw/.test(r.request().headers().accept || '');
  const json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
  // With PAGES set to a folder, the page pictures ThumbThumb puts up land there, and both apps find them there after.
  const pg = /\/thumbthumb\/contents\/pages\//i.test(u.pathname) && (process.env.PAGES || TT + 'pages') + decodeURIComponent(u.pathname.split('/contents/pages')[1]);
  if (pg && process.env.PAGES && m === 'PUT') { fs.mkdirSync(pg.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(pg, Buffer.from(JSON.parse(r.request().postData()).content, 'base64')); }
  if (pg && process.env.PAGES && m === 'DELETE') fs.rmSync(pg, { force: true });
  if (pg && m === 'GET') { if (!fs.existsSync(pg)) return json(404, { message: 'Not Found' }); if (fs.statSync(pg).isDirectory()) return json(200, fs.readdirSync(pg).map(name => ({ name, sha: sha(fs.readFileSync(pg + '/' + name)), type: 'file' }))); return r.fulfill({ status: 200, contentType: 'image/jpeg', body: fs.readFileSync(pg) }); }
  if (m !== 'GET') return json(200, { content: { sha: 'fake' + Date.now() } });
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
async function open(dev, url, ls = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', gh); await ctx.route('https://raw.githubusercontent.com/**', gh);
  await ctx.addInitScript(([k, s, ls]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); localStorage.setItem(k, s); localStorage.setItem(k + '-github-key', 'FAKE'); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('thumbthumb-sync', '1'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, fs.readFileSync(PROG, 'utf8'), ls]);
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('ERR', e.message)); page.on('dialog', d => d.accept());
  await page.goto(SITE + url);
  return page;
}
export const openTT = async (dev, issue = 1, ls) => { const p = await open(dev, `thumbthumb/#/p/crucibleborn/i/${issue}`, ls); await p.waitForTimeout(9000); return p; };
export const openTracker = async (dev, hash = '', ls) => { const p = await open(dev, 'progress/' .replace('progress/', '') + hash, ls); await p.waitForTimeout(2500); return p; };
