// Keeps the built apps open on many screens at once and photographs them in any look. dist/ has to be served on 8765.
//   bash start.sh plain,marks,issue        opens those screens (their names are in screens.mjs), then prints live up
//   curl 'localhost:9200/shot?look=g4&screens=plain'     a picture in OUT. look o is CLASSIC, g3-2 is YOUTOPIA's second color way, icons=ham swaps the set
//   curl 'localhost:9200/shot?screens=plain'     the same as it stands, after something you changed with /eval, since a look draws the page again
//   curl 'localhost:9200/audit?look=g4&screens=plain'    text that's hard to read or doesn't fit
//   curl 'localhost:9200/audit?look=g4&screens=set&all=1'     the same, scrolling down through everything
//   curl 'localhost:9200/icons?look=g4&screens=layout'    icons that show less than half of what they show in CLASSIC
//   curl -d 'document.title' 'localhost:9200/eval?screen=plain'     runs a line in the page
//   curl localhost:9200/quit
// step1 and step2 bring in a PDF, so start those with PDF=/a/file/outside/this/repo.pdf in front.
// Opening everything takes most of the memory here, so don't run the tests at the same time.
import http from 'node:http'; import fs from 'node:fs'; import { S, still, wear } from './screens.mjs';
const OUT = process.env.OUT || '/home/claude/work/shots'; fs.mkdirSync(OUT, { recursive: true });
const P = {}, only = (process.env.ONLY || '').split(',').filter(Boolean);
const names = Object.keys(S).filter(n => !only.length || only.includes(n)); let next = 0;
await Promise.all([0, 1, 2].map(async () => { while (next < names.length) { const n = names[next++]; try { P[n] = await S[n](); await still(P[n]); console.log('ready', n); } catch (e) { console.log('FAILED', n, e.message.split('\n')[0]); } } }));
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
