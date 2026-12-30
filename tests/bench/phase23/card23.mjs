// The both-changed card on her real tracker, in any look. It copies the test's pretend GitHub into a file of its own for as
// long as it runs. node card23.mjs <looks>
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const T = '/home/claude/tracker-source/tests/', src = fs.readFileSync(T + 'test89.mjs', 'utf8').split("if (on('A'))")[0].replace("'crucibleborn-skin', '{\"look\":\"\"", "'crucibleborn-skin', window.__look || '{\"look\":\"\"");
fs.writeFileSync(T + '_card.mjs', src + `
import fs from 'node:fs';
const real = JSON.parse(fs.readFileSync('/home/claude/work/progress.json', 'utf8')); real.checkpoints = (real.checkpoints || []).slice(-3);
for (const look of (process.env.LOOKS || 'g3').split(',')) for (const [n, dev] of [['card', IPAD], ['pcard', PHONE]]) {
  const [l, w] = look.split('-'), ls = { 'crucibleborn-skin': JSON.stringify({ look: l === 'o' ? '' : l, way: w ? { [l]: +w - 1 } : {} }) };
  const H = hub(real), D = await device(H, { on: dev, ls }), E = await device(H), a = await D.tracker(), b = await E.tracker();
  await edit(b, (s, i) => { i.pg[3].note = 'Redraw the hand, and move the lamp to the left'; i.colors.story = 'yellow'; i.pg[4].h = 5; i.pg[20].note = 'Theirs'; i.pg[8].pn[0].d.inks = !i.pg[8].pn[0].d.inks; }); await push(b);
  await edit(a, (s, i) => { i.pg[3].note = 'Make the hand bigger'; i.colors.story = 'pink'; i.pg[4].h = 3; i.pg.splice(20, 1); i.pages--; }); await push(a); await W(a, 900);
  if (n === 'card') await a.locator('[data-a="both-pick"][data-v="theirs"]').first().click(); await W(a, 400);
  await a.screenshot({ path: '/home/claude/work/shots/p23-' + n + '-' + look + '.png' });
  await a.evaluate(() => { const s = document.querySelector('#sheet .panel') || document.querySelector('#sheet'); s.scrollTop = 9999; }); await W(a, 250); if (n === 'pcard') await a.screenshot({ path: '/home/claude/work/shots/p23-pcard2-' + look + '.png' });
  await D.shut(); await E.shut();
}
console.log(errs.join('; ')); await browser.close();
`);
const r = spawnSync('node', [T + '_card.mjs'], { env: { ...process.env, LOOKS: process.argv[2] || 'g3' }, encoding: 'utf8' }); fs.rmSync(T + '_card.mjs'); console.log(r.stdout.slice(-600), r.stderr.split('\n').filter(x => !/agent-proxy|accounts|llowed|Read tool/.test(x)).join('\n').slice(-900));
