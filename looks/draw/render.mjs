// Turns pop6.py's drawings into pictures. Run it from this folder.
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright'), browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const c = await browser.newContext({ viewport: { width: 1680, height: 3360 }, deviceScaleFactor: 1 }), p = await c.newPage();
for (const f of ['star', 'street']) for (const m of ['fill', 'line']) { await p.setContent(`<style>body{margin:0;background:transparent}svg{display:block}</style>${fs.readFileSync(`out/${f}_${m}.svg`, 'utf8')}`); await p.screenshot({ path: `out/${f}_${m}.png`, omitBackground: true }); }
await browser.close(); process.exit(0);
