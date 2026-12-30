// The lock on her real board, in one look. node seelock.mjs <look> <name>
import { openTT, IPAD, PHONE, browser } from '/home/claude/tracker-source/tests/bench/harness.mjs'; import { still } from '/home/claude/tracker-source/tests/bench/screens.mjs';
const W = (p, ms) => p.waitForTimeout(ms), OUT = '/home/claude/work/shots/';
const looks = (process.argv[2] || 'g3').split(',');
for (const look of looks) {
  const p = await openTT(IPAD, 1, { 'crucibleborn-skin': JSON.stringify({ look: look === 'o' ? '' : look }) }); await still(p);
  await p.evaluate(() => { const it = B.items[9]; sel = { kind: 'item', id: it.id }; barTab = 'layout'; barFold = false; lockSel(); }); await W(p, 700);
  await p.screenshot({ path: OUT + `lock-bar-${look}.png` });
  await p.evaluate(() => { B.zoom = .52; barFold = true; render(); document.querySelector('#board .tile.story[data-k="9"]').scrollIntoView({ block: 'center' }); }); await W(p, 900);
  const clip = await p.evaluate(() => { document.querySelector('#bar').style.visibility = 'hidden'; document.querySelector('#toast').style.visibility = 'hidden'; const a = document.querySelector('#board .tile.story[data-k="9"]').getBoundingClientRect(), b = document.querySelector('#board .tile.story[data-k="10"]').getBoundingClientRect(); return { x: Math.max(0, a.left - 26), y: Math.max(0, a.top - 26), width: b.right - a.left + 44, height: a.height + 44 }; }); await W(p, 200);
  await p.screenshot({ path: OUT + `lock-near-${look}.png`, clip });
  const big = await p.evaluate(() => { const s = document.querySelector('#board .tile.story[data-k="9"] .mksign').getBoundingClientRect(), n = document.querySelector('#board .tile.story[data-k="9"] .num').getBoundingClientRect(); return [[s.left - 4, s.top - 4, s.width + 8, s.height + 8], [n.left - 4, n.top - 4, n.width + 8, n.height + 8]].map(q => ({ x: Math.max(0, q[0]), y: Math.max(0, q[1]), width: q[2], height: q[3] })); });
  await p.screenshot({ path: OUT + `lock-sign-${look}.png`, clip: big[0] }); await p.screenshot({ path: OUT + `lock-num-${look}.png`, clip: big[1] });
  await p.context().close();
}
await browser.close();
