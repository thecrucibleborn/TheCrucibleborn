// Keeps the built apps open on many screens at once and photographs them in any look. dist/ has to be served on 8765.
//   bash start.sh plain,marks,issue        opens those screens (names are the keys of S), then prints live up
//   curl 'localhost:9200/shot?look=g4&screens=plain'     a picture in OUT. look o is CLASSIC, g3-2 is YOUTOPIA's second color way, icons=ham swaps the set
//   curl 'localhost:9200/shot?screens=plain'     the same as it stands, after something you changed with /eval, since a look draws the page again
//   curl 'localhost:9200/audit?look=g4&screens=plain'    text that's hard to read or doesn't fit
//   curl 'localhost:9200/audit?look=g4&screens=set&all=1'     the same, scrolling down through everything
//   curl 'localhost:9200/icons?look=g4&screens=layout'    icons that show less than half of what they show in CLASSIC
//   curl -d 'document.title' 'localhost:9200/eval?screen=plain'     runs a line in the page
//   curl localhost:9200/quit
// step1 and step2 bring in a PDF, so start those with PDF=/a/file/outside/this/repo.pdf in front.
// Opening everything takes most of the memory here, so don't run the tests at the same time.
import http from 'node:http'; import fs from 'node:fs'; import { openTT, openTracker, IPAD, PHONE, COMP, HOME, FRESH, OFF } from './harness.mjs';
const OUT = process.env.OUT || '/home/claude/work/shots'; fs.mkdirSync(OUT, { recursive: true });
const P = {}, only = (process.env.ONLY || '').split(',').filter(Boolean);
const tap = async (p, s, w = 450) => { await p.locator(s).first().click({ timeout: 6000 }); await p.waitForTimeout(w); };
const pick = async (p, k = 9) => tap(p, `#board .tile.story[data-k="${k}"]`);
// Brings in a PDF of hers, for the screens that need one: PDF=/a/file/outside/this/repo.pdf. It stops on step 1, or goes on to the crop.
const bring = async (p, on) => { await p.setInputFiles('#picfile', process.env.PDF); await p.waitForFunction(() => document.querySelectorAll('#imp .ipg img').length > 7 && [...document.querySelectorAll('#imp .lookopts i')].every(i => i.style.backgroundImage), null, { timeout: 60000 }); if (on) { await p.click('#imp [data-a="imp-go"]'); await p.waitForSelector('#crop .cropstage', { timeout: 60000 }); } await p.waitForTimeout(400); };
const fixups = async dev => { const p = await openTracker(dev, '#/p/crucibleborn/i/1'); await tap(p, '.tabbtn[data-t="list"]', 500); await tap(p, '.fxgroup:nth-child(3) .fxname', 200).catch(() => {}); await p.evaluate(() => { document.querySelector('[data-sec="i-fx"]').scrollIntoView(); scrollBy(0, -170); }); return p; };
const onPage = async (dev, k) => { const p = await openTT(dev); await p.evaluate(k => openEditor(B.items[k].id), k); await p.waitForTimeout(1200); return p; };
const picked = async dev => { const p = await onPage(dev, 2); await tap(p, '#ed [data-a="ed-rr"]', 600); await tap(p, '#ed [data-a="rr-next"]', 400); await p.evaluate(async () => { for (const [x, y] of [[200, 200], [160, 700], [800, 800]]) await rrTapAt(edItem(), x, y); }); return p; };
const tails = async dev => { const p = await onPage(dev, 17); await p.evaluate(() => { edItem().ed = normEdits([['point', 70, 725, 640, 940], ['wave', 420, 715, 660, 945], ['dots', 770, 715, 705, 980]].map(([k, x, y, X, Y], i) => ({ id: 'tt' + i, t: 'text', b: 1, x, y, w: 205, h: 110, v: TAILS[k], tl: { k, x: X, y: Y } }))); ed.tool = 'balloon'; ed.sel = 'tt0'; edInk(); edTools(); }); return p; };
const S = {
  plain: async () => openTT(IPAD),
  marks: async () => { const p = await openTT(IPAD); await pick(p); await tap(p, '#bar [data-v="outlines"]'); return p; },
  layout: async () => { const p = await openTT(IPAD); await pick(p); await tap(p, '#bar [data-v="layout"]'); return p; },
  art: async () => { const p = await openTT(IPAD); await pick(p); await tap(p, '#bar [data-v="art"]'); return p; },
  notes: async () => { const p = await openTT(IPAD); await pick(p); await tap(p, '#bar .bartab:last-child'); return p; },
  set: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="set-open"]'); return p; },
  set2: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="set-open"]'); await p.evaluate(() => { document.querySelector('#set [data-g="colors"]').scrollIntoView(); }); return p; },
  keys: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="key-toggle"]'); return p; },
  add: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="add-menu"]'); return p; },
  plan: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="plan"]'); return p; },
  send: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="send-open"]', 900); return p; },
  print: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="print-open"]', 1500); return p; },
  flip: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="flip-open"]', 1200); return p; },
  imp: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="pics-add"]', 900).catch(() => {}); return p; },
  start: async () => openTT(IPAD, '3/add'),
  step1: async () => { const p = await openTT(IPAD, '3/add'); await bring(p); return p; },
  step2: async () => { const p = await openTT(IPAD, '3/add'); await bring(p, 1); return p; },
  pstart: async () => openTT(PHONE, '3/add'),
  pstep1: async () => { const p = await openTT(PHONE, '3/add'); await bring(p); return p; },
  pstep2: async () => { const p = await openTT(PHONE, '3/add'); await bring(p, 1); return p; },
  cstart: async () => openTT(COMP, '3/add'),
  cstep2: async () => { const p = await openTT(COMP, '3/add'); await bring(p, 1); return p; },
  pcrop: async () => { const p = await openTT(PHONE); await pick(p, 3); await tap(p, '#bar [data-v="art"]'); await tap(p, '#bar [data-a="crop-open"]', 1200); return p; },
  crop: async () => { const p = await openTT(IPAD); await pick(p, 3); await tap(p, '#bar [data-v="art"]'); await tap(p, '#bar [data-a="crop-open"]', 1200); return p; },
  sketch: async () => { const p = await openTT(IPAD); await pick(p, 3); await tap(p, '#bar [data-v="art"]'); await tap(p, '#bar [data-a="draw"]', 1300); return p; },
  words: async () => { const p = await openTT(IPAD); await pick(p, 3); await tap(p, '#bar [data-v="art"]'); await tap(p, '#bar [data-a="draw"]', 1300); await tap(p, '#ed [data-a="ed-words"],#ed .edtool[data-v="words"],#ed .edtool[data-v="text"],#ed .edtool[data-v="balloon"]').catch(() => {}); return p; },
  // Page 3 in Rearrange with panels picked, balloons with each kind of tail on page 18, and ThumbThumb on a new device.
  pick3: async () => picked(IPAD), ppick3: async () => picked(PHONE), cpick3: async () => picked(COMP),
  tails: async () => tails(IPAD), ptails: async () => tails(PHONE), ctails: async () => tails(COMP),
  newtt: async () => openTT(FRESH(IPAD)), pnewtt: async () => openTT(FRESH(PHONE)), cnewtt: async () => openTT(FRESH(COMP)),
  offtt: async () => openTT(OFF(IPAD)), pofftt: async () => openTT(OFF(PHONE)), hofftt: async () => openTT(OFF(HOME(IPAD))),
  offset: async () => { const p = await openTT(OFF(IPAD)); await tap(p, '[data-a="key-go"]', 700); return p; },
  issue: async () => openTracker(IPAD, '#/p/crucibleborn/i/1'),
  script: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await tap(p, '.tabbtn[data-t="script"],.tabbtn:nth-child(2)', 900); return p; },
  prnt: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await tap(p, '.tabbtn:nth-child(4),.tabbtn:last-child', 900); return p; },
  notesT: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await tap(p, '.tabbtn:nth-child(3)', 900); return p; },
  card: async () => openTracker(IPAD, '#/p/crucibleborn/i/1/pg/4'),
  card2: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1/pg/4'); await p.evaluate(() => { const e = document.querySelector('#sheet .panel'); e.scrollTop = 900; }); return p; },
  noshot: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1/pg/4'); await tap(p, '#sheet [data-a="ptab"][data-t="pic"]', 900); return p; },
  pnoshot: async () => { const p = await openTracker(PHONE, '#/p/crucibleborn/i/1/pg/4'); await tap(p, '#sheet [data-a="ptab"][data-t="pic"]', 900); return p; },
  shotT: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1/pg/1'); await tap(p, '#sheet [data-a="ptab"][data-t="pic"]', 1200); return p; },
  home: async () => openTracker(IPAD, ''),
  proj: async () => openTracker(IPAD, '#/p/crucibleborn'),
  tset: async () => openTracker(IPAD, '#/settings'),
  tset2: async () => { const p = await openTracker(IPAD, '#/settings'); for (const k of ['s-skin', 's-look', 's-stages', 's-features', 's-buddy']) { const h = p.locator(`[data-sec="${k}"].closed .sechead`); if (await h.count()) { await h.first().click(); await p.waitForTimeout(250); } } return p; },
  sync: async () => { const p = await openTracker(IPAD, ''); await tap(p, '[data-a="sync-info"]', 700); return p; },
  ptt: async () => openTT(PHONE),
  pbar: async () => { const p = await openTT(PHONE); await pick(p); await tap(p, '#bar [data-v="outlines"]'); return p; },
  // The bar as it comes up on a phone, Sketch & Edit there on a page and on a cover, and a page's panels in the tracker.
  pfold: async () => { const p = await openTT(PHONE); await pick(p); return p; },
  psketch: async () => onPage(PHONE, 9),
  pinside: async () => { const p = await openTT(PHONE); await p.evaluate(() => openEditor('f:w:ifc')); await p.waitForTimeout(900); return p; },
  ppanels: async () => { const p = await openTracker(PHONE, '#/p/crucibleborn/i/1/pg/4'); await p.evaluate(() => { const s = document.querySelector('#sheet .panel'); document.querySelector('#sheet .pnl:nth-child(3) .pnname').click(); s.scrollTop += document.querySelector('#sheet .panels').getBoundingClientRect().top - 260; }); return p; },
  pset: async () => { const p = await openTT(PHONE); await tap(p, '[data-a="set-open"]'); return p; },
  pissue: async () => openTracker(PHONE, '#/p/crucibleborn/i/1'),
  pcard: async () => openTracker(PHONE, '#/p/crucibleborn/i/1/pg/4'),
  pset2: async () => openTracker(PHONE, '#/settings'),
  comp: async () => { const p = await openTT(COMP); await pick(p); await tap(p, '#bar [data-v="outlines"]'); return p; },
  ctr: async () => openTracker(COMP, '#/p/crucibleborn/i/1'),
  map: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await tap(p, '[data-a="hero-view"][data-v="map"]', 700); return p; },
  pmap: async () => { const p = await openTracker(PHONE, '#/p/crucibleborn/i/1'); await tap(p, '[data-a="hero-view"][data-v="map"]', 700); return p; },
  run: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await tap(p, '.tabbtn[data-t="print"]', 900); return p; },
  issue3: async () => openTracker(IPAD, '#/p/crucibleborn/i/3'),
  pissue3: async () => openTracker(PHONE, '#/p/crucibleborn/i/3'),
  ctr3: async () => openTracker(COMP, '#/p/crucibleborn/i/3'),
  tiles: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await p.evaluate(() => { document.querySelector('.pages').scrollIntoView(); scrollBy(0, -190); }); return p; },
  ptiles: async () => { const p = await openTracker(PHONE, '#/p/crucibleborn/i/1'); await p.evaluate(() => { document.querySelector('.pages').scrollIntoView(); scrollBy(0, -170); }); return p; },
  phome: async () => openTracker(PHONE, ''),
  chome: async () => openTracker(COMP, ''),
  // The same apps as Home Screen apps, and a Send in the browser once it's done.
  hplain: async () => openTT(HOME(IPAD)),
  hbar: async () => { const p = await openTT(HOME(IPAD)); await pick(p); await tap(p, '#bar [data-v="layout"]'); return p; },
  hcover: async () => { const p = await openTT(HOME(IPAD)); await tap(p, '#board .tile.fixed[data-k="w:fc"]'); return p; },
  hsent: async () => { const p = await openTT(HOME(IPAD)); await tap(p, '[data-a="send-open"]', 900); await tap(p, '#send [data-a="send-go"]', 9000); return p; },
  hissue: async () => openTracker(HOME(IPAD), '#/p/crucibleborn/i/1'),
  hcard: async () => openTracker(HOME(IPAD), '#/p/crucibleborn/i/1/pg/4'),
  phplain: async () => openTT(HOME(PHONE)),
  phbar: async () => { const p = await openTT(HOME(PHONE)); await pick(p); await tap(p, '#bar [data-v="layout"]'); return p; },
  phissue: async () => openTracker(HOME(PHONE), '#/p/crucibleborn/i/1'),
  phcard: async () => openTracker(HOME(PHONE), '#/p/crucibleborn/i/1/pg/4'),
  sent: async () => { const p = await openTT(IPAD); await tap(p, '[data-a="send-open"]', 900); await tap(p, '#send [data-a="send-go"]', 9000); return p; },
  psent: async () => { const p = await openTT(PHONE); await tap(p, '[data-a="send-open"]', 900); await tap(p, '#send [data-a="send-go"]', 9000); return p; },
  ccard: async () => openTracker(COMP, '#/p/crucibleborn/i/1/pg/2'),
  // The Checklist tab with one of its touch-ups open, the search, and the cards of a cover, an insert page and Edit page on a cover.
  check: async () => fixups(IPAD),
  pcheck: async () => fixups(PHONE),
  ccheck: async () => fixups(COMP),
  find: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await tap(p, '[data-a="find-sheet"]'); await p.locator('#sheet [data-f="sfind"]').fill('add'); await p.waitForTimeout(300); return p; },
  cover: async () => openTracker(IPAD, '#/p/crucibleborn/i/1/ex/fc'),
  pcover: async () => openTracker(PHONE, '#/p/crucibleborn/i/1/ex/fc'),
  ccover: async () => openTracker(COMP, '#/p/crucibleborn/i/1/ex/fc'),
  insert: async () => openTracker(IPAD, '#/p/crucibleborn/i/1/ex/letter'),
  cedit: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1/ex/fc'); await p.evaluate(() => { document.querySelector('#sheet [data-a="pe-open"]').click(); }); await p.waitForTimeout(300); return p; },
  book: async () => { const p = await openTracker(IPAD, '#/p/crucibleborn/i/1'); await p.evaluate(() => { document.querySelector('[data-sec="i-book"]').scrollIntoView(); scrollBy(0, -170); }); return p; },
};
const names = Object.keys(S).filter(n => !only.length || only.includes(n)); let next = 0;
const still = p => p.evaluate(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'; document.head.append(s); });
await Promise.all([0, 1, 2].map(async () => { while (next < names.length) { const n = names[next++]; try { P[n] = await S[n](); await still(P[n]); console.log('ready', n); } catch (e) { console.log('FAILED', n, e.message.split('\n')[0]); } } }));
const wear = async (p, name, icons = '') => { const [look, way] = name.split('-'), r = await p.evaluate(async ([l, i, w]) => { const ok = await SKIN.set({ look: l === 'o' ? '' : l, icons: i, way: { [l]: w } }); await document.fonts.ready; return ok; }, [look, icons, +(way || 1) - 1]); if (!r) throw new Error('did not load ' + look); await p.waitForTimeout(380); };
const audit = fs.readFileSync(new URL('./audit.js', import.meta.url), 'utf8'), icons = fs.readFileSync(new URL('./icons.js', import.meta.url), 'utf8'), first = {};
const seen = async (s, look) => { await wear(P[s], look); await P[s].waitForTimeout(250); const b64 = (await P[s].screenshot()).toString('base64'); return P[s].evaluate(`(${icons})(${JSON.stringify(b64)})`); };
http.createServer(async (q, r) => {
  const url = new URL(q.url, 'http://x'), g = k => url.searchParams.get(k);
  try {
    const list = (g('screens') || Object.keys(P).join(',')).split(',').filter(s => P[s]);
    if (url.pathname === '/shot') { const out = []; for (const s of list) { if (g('look')) await wear(P[s], g('look'), g('icons') || ''); if (g('y')) { await P[s].evaluate(y => { const e = document.querySelector('#sheet .panel') || document.querySelector('.over:not([hidden])'); e ? e.scrollTo(0, y) : scrollTo(0, y); }, +g('y')); await P[s].waitForTimeout(150); } const f = `${OUT}/L_${g('look') || 'asis'}${g('icons') ? '-' + g('icons') : ''}_${s}.png`; await P[s].screenshot({ path: f }); out.push(f); } r.end(out.join('\n') + '\n'); }
    else if (url.pathname === '/audit') { const out = []; for (const s of list) { await wear(P[s], g('look'), g('icons') || ''); if (g('y')) { await P[s].evaluate(y => { const e = document.querySelector('#sheet .panel') || document.querySelector('.over:not([hidden])'); e ? e.scrollTo(0, y) : scrollTo(0, y); }, +g('y')); await P[s].waitForTimeout(150); } const res = new Set(); let y = g('all') ? 0 : -1, more = true; while (more) { if (y >= 0) { more = await P[s].evaluate(y => { const e = document.querySelector('#sheet .panel') || document.querySelector('.over:not([hidden])') || document.scrollingElement, h = e.clientHeight * .8; e.scrollTo(0, y * h); return e.scrollTop + e.clientHeight < e.scrollHeight - 4; }, y++); await P[s].waitForTimeout(60); } else more = false;
      const b64 = (await P[s].screenshot()).toString('base64'); for (const x of await P[s].evaluate(`(${audit})(${JSON.stringify(b64)})`)) res.add(x); } if (res.size) out.push(`${g('look')} ${s}`, ...[...res].map(x => '   ' + x)); } r.end((out.join('\n') || `${g('look')}: clean`) + '\n'); }
    else if (url.pathname === '/icons') { const out = []; for (const s of list) { first[s] = first[s] || new Map((await seen(s, 'o')).map(v => [v[0], v[1]])); const bad = (await seen(s, g('look'))).filter(v => { const was = first[s].has(v[0]) ? first[s].get(v[0]) : .08; return was >= .04 && v[1] < Math.max(.04, was * .5) && !/^\[(mark|turn) /.test(v[2]); }); if (bad.length) out.push(`${g('look')} ${s}`, ...bad.map(v => `   ${(v[1] * 100).toFixed(0)}% of ${((first[s].get(v[0]) || 0) * 100).toFixed(0)}% ${v[2]} at ${v[3]}`)); } r.end((out.join('\n') || `${g('look')}: clean`) + '\n'); }
    else if (url.pathname === '/eval') { let b = ''; for await (const c of q) b += c; r.end(JSON.stringify(await P[g('screen')].evaluate(b), null, 1) + '\n'); }
    else if (url.pathname === '/quit') { r.end('bye\n'); process.exit(0); }
    else r.end('ok ' + Object.keys(P).join(' ') + '\n');
  } catch (e) { r.end('ERR ' + e.message + '\n'); }
}).listen(9200, () => console.log('live up'));
