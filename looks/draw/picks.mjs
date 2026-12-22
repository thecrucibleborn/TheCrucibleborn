// The small pictures in Settings: a corner of ThumbThumb in each look, with every page left blank, and one drawing from each icon set.
// Run it from this folder, with dist/ served on 8765. Look at the picture before you commit it: the pages have to be blank.
import fs from 'node:fs'; import { browser, openTT, IPAD } from '../../tests/bench/harness.mjs';
const p = await openTT(IPAD), out = [];
await p.addStyleTag({ content: '.tile .art,.tile .pic,.tile img{visibility:hidden!important}.tile .pctg,.tile .dots,.tile .rcol,.mksign{visibility:hidden!important}.tile.marked{box-shadow:none!important}.edmark{display:none!important}*{animation:none!important;transition:none!important}' });
const shot = async (l, n) => { await p.evaluate(([l, n]) => SKIN.set({ look: l, icons: '', way: { [l]: n } }), [l, n]); await p.evaluate(() => document.fonts.ready.then(() => 0)); await p.waitForTimeout(500); const w = 363, h = 220; return (await p.screenshot({ type: 'png', clip: l === 'g4' ? { x: 1194 - w, y: 834 - 285, width: w, height: h } : { x: 0, y: 0, width: w, height: h } })).toString('base64'); };
for (const l of ['', 'a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) out.push(await shot(l, 0));
// The color ways: a row of three for each look.
const ways = []; for (const l of ['a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) for (const n of [0, 1, 2]) ways.push(await shot(l, n));
const q = await p.context().newPage(); await q.setViewportSize({ width: 2640, height: 160 });
await q.setContent('<body style="margin:0;display:flex">' + out.map(b => `<img style="width:264px;height:160px" src="data:image/png;base64,${b}">`).join('')); await q.waitForTimeout(600);
await q.screenshot({ path: '../img/pick-looks.jpg', type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 2640, height: 160 }, scale: 'css' });
await q.setViewportSize({ width: 792, height: 1440 }); await q.setContent('<meta name="viewport" content="width=792"><body style="margin:0;display:grid;grid-template-columns:repeat(3,264px)">' + ways.map(b => `<img style="width:264px;height:160px;display:block" src="data:image/png;base64,${b}">`).join('')); await q.waitForTimeout(900);
await q.screenshot({ path: '../img/pick-ways.jpg', type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: 792, height: 1440 }, scale: 'css' });
// plain drawings for the first two choices
const star = '<svg viewBox="0 0 48 48"><polygon points="24,5 29,18.500 43.500,19 32,28 36,42 24,34 12,42 16,28 4.500,19 19,18.500" fill="#ffe55c" stroke="#3d2b56" stroke-width="2.600" stroke-linejoin="round"/></svg>', page = '<svg viewBox="0 0 48 48"><rect x="9" y="5" width="30" height="38" rx="5" fill="#fff" stroke="#3d2b56" stroke-width="2.600"/><rect x="13.500" y="9.500" width="9.500" height="8.500" rx="2" fill="#bfe8ff" stroke="#3d2b56" stroke-width="1.800"/><rect x="25" y="9.500" width="9.500" height="8.500" rx="2" fill="#ffe55c" stroke="#3d2b56" stroke-width="1.800"/></svg>'; await q.setViewportSize({ width: 1536, height: 96 });
const heart = id => JSON.parse(fs.readFileSync(`../icons/${id}.json`)).heart, sets = (await import('../list.mjs')).SETS.map(s => s[0]);
await q.setContent(`<body style="margin:0;display:flex;background:none"><style>div{width:96px;height:96px;display:grid;place-items:center}svg,img{width:88px;height:88px;object-fit:contain}</style><div>${page}</div><div>${star}</div>${sets.map(s => `<div><img src="${heart(s)}"></div>`).join('')}`); await q.waitForTimeout(300);
await q.screenshot({ path: '../img/pick-icons.png', omitBackground: true, clip: { x: 0, y: 0, width: 1536, height: 96 }, scale: 'css' }); await browser.close(); process.exit(0);
