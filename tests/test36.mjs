// ThumbThumb, the audit round: one Add button, the status line and the Key, Off the board, the whole-board start over
// in Settings, copy, cut and paste for pages, Put it back, the folding bar, the size control, what shows on the pages,
// links between pages (a page turn or facing pages) that move together and say when they break, and the tracker link
// that opens one page. Makes its own data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, d) => ({ id, d: d || {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = {
  v: 19, updatedAt: Date.UTC(2026, 11, 6, 8, 0),
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false)],
    issues: [{ id: 'iss1', n: 1, pages: 12, colors: { story: 'babyblue', match: true }, xp: [],
      pg: Array.from({ length: 12 }, (_, i) => pg('g' + (i + 1), i < 4 ? { thumbs: 1 } : {})) }] }],
  log: [], lastBackup: 0
};
async function context(dev) {
  const ctx = await browser.newContext({ ...dev });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const Bd = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const refs = b => b.items.map(it => it.ref || 'new').join(',');
const tab = async (page, t) => { await page.locator(`#bar [data-a="bartab"][data-v="${t}"]`).click(); await W(page, 120); };
const pickRef = async (page, ref) => {
  const b = await Bd(page), id = b.items.find(i => i.ref === ref).id;
  await page.keyboard.press('Escape'); await W(page, 60);
  await page.locator(`#board .tile.story[data-id="${id}"]`).click(); await W(page, 150);
  await tab(page, 'layout');
  return id;
};
const toastText = async page => (await page.locator('#toast').textContent()).trim();
const pickNum = async (page, n) => {
  await page.keyboard.press('Escape'); await W(page, 60);
  const id = await page.evaluate(n => { const e = window.__thumbthumb.layout().slots.find(s => s.t === 'story' && s.num === n); return e && e.it.id; }, n);
  await page.locator(`#board .tile.story[data-id="${id}"]`).click(); await W(page, 150);
  await tab(page, 'layout');
  return page.evaluate(id => window.__thumbthumb.board.items.find(i => i.id === id).ref, id);
};
const numOf = (page, ref) => page.evaluate(r => { const b = window.__thumbthumb.board, it = b.items.find(i => i.ref === r); const t = document.querySelector(`#board .tile.story[data-id="${it.id}"] .num`); return t ? t.textContent.trim() : ''; }, ref);

const { ctx, page } = await context({ viewport: { width: 1180, height: 900 } });
await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);

// ---- the top: one Add button, the status line, the Key ----
ok('one Add button at the top, no size slider in the header', await page.locator('#hdr [data-a="add-menu"]').count() === 1 && await page.locator('#hdr input[type="range"]').count() === 0);
await page.locator('[data-a="add-menu"]').click(); await W(page);
ok('Add opens a menu with a page at the end and page art', await page.locator('.addmenu [data-a="add-end"]').count() === 1 && await page.locator('.addmenu [data-a="pics-add"]').count() === 1);
await page.keyboard.press('Escape'); await W(page);
ok('Escape closes the Add menu', await page.locator('.addmenu').count() === 0);
const status = await page.locator('.status').textContent();
ok('status line counts the pages once when the tracker has the same ones, and hides an empty Off the board', /^12 pages/.test(status.trim()) && !/in the tracker|the tracker has/.test(status) && !/off the board/.test(status), status);
ok('the Key stays closed until you ask for it', await page.locator('#key').isHidden() && await page.locator('.status .keychip').getAttribute('aria-pressed') === 'false');
await page.locator('.status .keychip').click(); await W(page);
ok('What the signs mean opens the Key beside the board, with marks, links and tags explained', await page.locator('#key').isVisible() && /Linked pages/.test(await page.locator('#key').textContent()) && /Broken link/.test(await page.locator('#key').textContent()) && await page.locator('.status .keychip').getAttribute('aria-pressed') === 'true');
const wasDemo = await page.locator('#key .wasdemo').boundingBox();
ok('the Key\'s "was 4" sample stays on one line', wasDemo && wasDemo.height < 24, wasDemo);
ok('the key button sits at the end of the status line now', await page.locator('#hdr [data-a="key-toggle"]').count() === 0 && /What the signs mean/.test(await page.locator('.status .keychip').textContent()));
await page.locator('#key [data-a="key-toggle"]').click(); await W(page);
ok('its close button closes the Key', await page.locator('#key').isHidden() && /^What the signs mean$/.test((await page.locator('.status .keychip').textContent()).trim()));
ok('every button and link at the top explains itself on hover', await page.evaluate(() => [...document.querySelectorAll('#hdr button, #hdr a, #hdr select')].every(b => (b.title || '').length > 12)));

// ---- the size control on the right, and its own lane ----
const zc = await page.locator('#zoomctl').boundingBox(), boardBox = await page.locator('#board').boundingBox();
ok('the size control sits on the right without covering the board', zc && boardBox && boardBox.x + boardBox.width <= zc.x + 1, { zc, boardBox });
const z0 = (await Bd(page)).zoom;
await page.locator('#zoomctl [data-a="zoom-in"]').click(); await W(page);
ok('+ on the size control makes the pages bigger', (await Bd(page)).zoom > z0);
await page.locator('#zoomctl [data-a="zoom-out"]').click(); await W(page);

// ---- links: facing pages ----
let p2 = await pickRef(page, 'g2');
await tab(page, 'outlines');
ok('links live in the Marks tab, not the Layout tab', await page.locator('#bar .linkrow').count() > 0);
let row = await page.locator('#bar .linkrow').textContent();
ok('a left-hand page offers a link to the page across from it and the page turn before it', /Facing page 3/.test(row) && /Turn from page 1/.test(row), row);
await page.locator('#bar .lchip[data-t="face"]').click(); await W(page, 250);
let b = await Bd(page);
ok('linking makes a facing link', b.links.length === 1 && b.links[0].t === 'face', b.links);
ok('linking says what it does', /Linked pages 2 and 3 as facing pages/.test(await toastText(page)), await toastText(page));
ok('a chain shows between the linked facing pages', await page.locator('#board .linkchain.gut').count() === 1);
ok('the chain explains itself', /linked as facing pages/.test(await page.locator('#board .linkchain.gut').getAttribute('title')));
ok('the link button shows it is on', /Facing page 3/.test(await page.locator('#bar .lchip.on').textContent()) && await page.locator('#bar .lchip.on').getAttribute('aria-pressed') === 'true' && /^Unlink this page from page 3, so they can move apart\.$/.test(await page.locator('#bar .lchip.on').getAttribute('title')));

// a page added before them breaks the link, and says so
await pickRef(page, 'g1');
await page.locator('#bar [data-a="add-near"][data-d="0"]').click(); await W(page, 300);
let t = await toastText(page);
ok('a page added before linked pages breaks their link, and the note says so', /broke a link/.test(t) && /don't face each other anymore/.test(t) && /meet at a page turn now/.test(t), t);
ok('the status line counts the broken link', /1 broken link/.test(await page.locator('.status').textContent()));
ok('both pages show a broken chain', await page.locator('#board .tile .linkbroke').count() === 2);
ok('the chain between them is gone', await page.locator('#board .linkchain').count() === 0);
await page.locator('.status [data-a="links-broken"]').click(); await W(page, 250);
ok('the broken-link button picks one of the pages', (await page.evaluate(() => window.__thumbthumb.sel && window.__thumbthumb.sel.id)) === p2);
const brokeRow = await page.locator('#bar .bartip.broke').textContent();
ok('the bar says what broke and offers a fix and Unlink', /should face each other, but they meet at a page turn now/.test(brokeRow) && await page.locator('#bar .bartip.broke [data-a="link-fix"]').count() === 1 && await page.locator('#bar .bartip.broke [data-a="link-off"]').count() === 1, brokeRow);
const fixTip = await page.locator('#bar [data-a="link-fix"]').getAttribute('title');
ok('Fix it explains which page it moves', /^Put page \d+ (in front of|after) pages \d+ and \d+/.test(fixTip), fixTip);
const before = refs(await Bd(page));
await page.locator('#bar [data-a="link-fix"]').click(); await W(page, 300);
t = await toastText(page);
ok('Fix it fixes the link and says so', /Fixed the link/.test(t) && /face each other again/.test(t), t);
b = await Bd(page);
ok('after the fix the link holds and only one other page moved', await page.locator('#board .linkchain.gut').count() === 1 && await page.locator('#board .tile .linkbroke').count() === 0, { before, after: refs(b) });
await page.keyboard.press('Control+z'); await W(page, 250);
ok('Undo brings the broken link back', await page.locator('#board .tile .linkbroke').count() === 2);
await page.keyboard.press('Control+Shift+z'); await W(page, 250);
ok('Redo fixes it again', await page.locator('#board .tile .linkbroke').count() === 0);

// moving a linked page moves both, by as many pages as it takes to keep them facing
await pickRef(page, 'g2');
const n2 = await numOf(page, 'g2'), n3 = await numOf(page, 'g3');
await page.locator('#bar [data-a="move"][data-d="1"]').click(); await W(page, 300);
t = await toastText(page);
const m2 = await numOf(page, 'g2'), m3 = await numOf(page, 'g3');
ok('Later moves linked pages together and keeps them facing', +m2 === +n2 + 2 && +m3 === +n3 + 2 && /moved together/.test(t) && /2 pages later instead of one/.test(t), { n2, n3, m2, m3, t });
ok('they still face each other after the move', await page.locator('#board .linkchain.gut').count() === 1 && await page.locator('#board .tile .linkbroke').count() === 0);
// Earlier brings them back
await page.locator('#bar [data-a="move"][data-d="-1"]').click(); await W(page, 300);
ok('Earlier moves them back together', +(await numOf(page, 'g2')) === +n2 && await page.locator('#board .linkchain.gut').count() === 1);
// a page moving past linked pages goes past both of them in one step
const after3 = await pickNum(page, +(await numOf(page, 'g3')) + 1);
const n4 = +(await numOf(page, after3));
await page.locator('#bar [data-a="move"][data-d="-1"]').click(); await W(page, 300);
t = await toastText(page);
ok('a page moving past linked pages hops over both, and their link breaks with a note', +(await numOf(page, after3)) === n4 - 2 && /went past pages/.test(t) && /broke a link/.test(t), { after3, n4, now: await numOf(page, after3), t });
await page.keyboard.press('Control+z'); await W(page, 250);
// Page after on a linked page puts the new page after both
await pickRef(page, 'g2');
const len0 = (await Bd(page)).items.length;
await page.locator('#bar [data-a="add-near"][data-d="1"]').click(); await W(page, 300);
b = await Bd(page);
const i3 = b.items.findIndex(i => i.ref === 'g3');
ok('Page after on a linked page adds the page after both of them, and says why', b.items.length === len0 + 1 && !b.items[i3 + 1].ref && /since they're linked/.test(await toastText(page)), await toastText(page));
await page.keyboard.press('Control+z'); await W(page, 250);

// dragging one linked page brings the other
await pickRef(page, 'g2');
await page.keyboard.press('Escape'); await W(page, 80);
const id2 = (await Bd(page)).items.find(i => i.ref === 'g2').id, id9 = (await Bd(page)).items.find(i => i.ref === 'g9').id;
const s2 = await page.locator(`#board .tile.story[data-id="${id2}"]`).boundingBox(), s9 = await page.locator(`#board .tile.story[data-id="${id9}"]`).boundingBox();
await page.mouse.move(s2.x + s2.width / 2, s2.y + s2.height / 2); await page.mouse.down();
await page.mouse.move(s2.x + s2.width / 2 + 20, s2.y + s2.height / 2 + 10, { steps: 4 });
ok('dragging a linked page shows +1 on the page you hold', await page.locator('.tile.dragging .dragmore').count() === 1);
await page.mouse.move(s9.x + 8, s9.y + s9.height / 2, { steps: 8 }); await W(page, 100);
await page.mouse.up(); await W(page, 350);
b = await Bd(page);
const k2 = b.items.findIndex(i => i.ref === 'g2'), k3 = b.items.findIndex(i => i.ref === 'g3');
ok('dragging a linked page moves both pages, still next to each other', k3 === k2 + 1 && k2 > 2, refs(b));
ok('after the drag they still face each other', await page.locator('#board .linkchain.gut').count() === 1 && await page.locator('#board .tile .linkbroke').count() === 0, await toastText(page));
await page.keyboard.press('Control+z'); await W(page, 250);

// ---- links: a page turn ----
const r9 = await pickNum(page, 9);
await tab(page, 'outlines');
row = await page.locator('#bar .linkrow').textContent();
ok('a right-hand page offers facing and the page turn to the next page', /Facing page 8/.test(row) && /Turn to page 10/.test(row), row);
await page.locator('#bar .lchip[data-t="turn"]').click(); await W(page, 250);
ok('a page-turn link shows a chain in the gap', await page.locator('#board .linkchain.turn').count() === 1);
b = await Bd(page);
ok('the board keeps both links', b.links.length === 2 && b.links.some(l => l.t === 'turn'), b.links);
// unlinking from the bar
await page.locator('#bar .lchip.on[data-t="turn"]').click(); await W(page, 250);
ok('tapping a link that is on unlinks it', (await Bd(page)).links.length === 1 && /Unlinked pages 9 and 10/.test(await toastText(page)), await toastText(page));
await page.locator('#bar .lchip[data-t="turn"]').click(); await W(page, 250);

// a deleted linked page: its link waits, and holds again when the page comes back
const r10 = await pickNum(page, 10), t10 = +r10.slice(1);
await page.locator('#bar [data-a="del"]').click(); await W(page, 300);
ok('deleting a linked page doesn\'t count as a broken link', await page.locator('.status [data-a="links-broken"]').count() === 0 && (await Bd(page)).links.length === 2);
ok('the status line counts the page off the board', /1 off the board/.test(await page.locator('.status').textContent()));
await page.locator('.status [data-a="tray-open"]').click(); await W(page, 300);
ok('Off the board lists the page', new RegExp(`Tracker page ${t10}(?!\\d)`).test(await page.locator('#tray').textContent()), { t10, r10, tray: await page.locator('#tray').textContent() });
await page.locator('#tray [data-a="tray-back"]').click(); await W(page, 350);
t = await toastText(page);
ok('Put back closes the list and says where the page went', !(await page.locator('#tray').isVisible()) && new RegExp(`Tracker page ${t10} is back on the board as page 10`).test(t), t);
ok('the page-turn link holds again', await page.locator('#board .linkchain.turn').count() === 1);

// joining two linked facing pages into a spread drops the link it doesn't need
await pickRef(page, 'g2');
await page.locator('#bar [data-a="join"]').click(); await W(page, 300);
b = await Bd(page);
ok('making a spread of two linked facing pages drops their link', !b.links.some(l => l.t === 'face') && await page.locator('#board .tile .linkbroke').count() === 0, b.links);
await page.keyboard.press('Control+z'); await W(page, 250);

// ---- the bar: copy, cut, paste, fold ----
await pickRef(page, 'g8');
await tab(page, 'layout');
await page.locator('#bar [data-a="copy-page"]').click(); await W(page);
ok('Copy page says what to do next', /Copied/.test(await toastText(page)));
await pickRef(page, 'g10');
await page.locator('#bar [data-a="paste-page"]').click(); await W(page, 250);
b = await Bd(page);
ok('Paste after puts a new copy after the picked page', !b.items[b.items.findIndex(i => i.ref === 'g10') + 1].ref);
await page.keyboard.press('Control+z'); await W(page, 200);
await pickRef(page, 'g8');
await page.locator('#bar [data-a="cut-page"]').click(); await W(page, 250);
await pickRef(page, 'g11');
await page.locator('#bar [data-a="paste-page"]').click(); await W(page, 250);
b = await Bd(page);
ok('Cut and Paste moves the page and it keeps its tracker page', b.items[b.items.findIndex(i => i.ref === 'g11') + 1].ref === 'g8');
ok('the moved page gets a was tag', (await page.locator('#board .tile .was').allTextContents()).some(x => /was 8/.test(x)));
await pickRef(page, 'g8');
ok('a moved page offers Put it back', await page.locator('#bar [data-a="put-back"]').count() === 1);
await page.locator('#bar [data-a="put-back"]').click(); await W(page, 250);
ok('Put it back returns it between its tracker neighbors', refs(await Bd(page)).includes('g7,g8,g9'));
await page.locator('#bar [data-a="bar-fold"]').click(); await W(page);
ok('the bar folds down to its tabs', await page.locator('#bar .acts').count() === 0 && await page.locator('#bar .bartabs').count() === 1);
await tab(page, 'outlines');
ok('a tab unfolds the bar again', await page.locator('#bar .outkey').count() === 2);
ok('the Marks tab is called Marks', /Marks/.test(await page.locator('#bar [data-v="outlines"]').textContent()));
ok('every button in the bar explains itself on hover', await page.evaluate(() => [...document.querySelectorAll('#bar button, #bar a')].every(b => (b.title || b.getAttribute('aria-label') || '').length > 4)));
await tab(page, 'layout');
ok('every button in the Layout tab explains itself on hover', await page.evaluate(() => [...document.querySelectorAll('#bar .acts button, #bar .linkrow button')].every(b => (b.title || '').length > 20)));

// ---- what shows on the pages, and the whole-board start over, in Settings ----
await page.locator('[data-a="set-open"]').click(); await W(page, 300);
await page.locator('#set [data-a="show-dots"]').click(); await W(page);
ok('Settings can hide the stage dots', await page.evaluate(() => document.documentElement.classList.contains('no-dots')));
await page.locator('#set [data-a="show-dots"]').click(); await W(page);
ok('Settings has Backups and page art, and Start over', /Backups and page art/.test(await page.locator('#set').textContent()) && await page.locator('#set [data-a="restart-all"]').count() === 1);
await page.locator('#set [data-a="restart-all"]').click(); await W(page, 400);
b = await Bd(page);
ok('Start the whole board over brings back the tracker\'s order with no links', refs(b) === Array.from({ length: 12 }, (_, i) => 'g' + (i + 1)).join(',') && b.links.length === 0 && b.lays.length === 0);
await page.keyboard.press('Control+z'); await W(page, 300);
ok('Undo brings the board back after starting over', (await Bd(page)).links.length === 2);

// ---- the stage bar opens the page in the tracker ----
const go = await page.locator('#board .tile.story .pctg').first().getAttribute('data-go');
ok('the percent links to its page in the tracker', /\.\.\/progress\/#\/p\/crucibleborn\/i\/1\/pg\/\d+$/.test(go), go);
await ctx.close();

// ---- the picker for layouts and versions, the crop box, the editor's groups and the page's mark ----
{
  const { ctx, page } = await context({ viewport: { width: 1180, height: 900 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  // a tiny picture for page 1, so the crop box and the versions have something to show
  await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#ffd6e8'; g.fillRect(0, 0, 400, 640); g.fillStyle = '#3d2b56'; g.font = '200px sans-serif'; g.fillText('1', 140, 400);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'one.png', { type: 'image/png' }));
    const inp = document.querySelector('#picfile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await W(page, 1200);
  if (await page.locator('#imp [data-a="imp-go"]').count()) { await page.locator('#imp [data-a="imp-go"]').click(); for (let i = 0; i < 40 && !(await page.locator('#imp').isHidden()); i++) await W(page, 200); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); } }
  await page.keyboard.press('Escape'); await W(page, 150);
  ok('the layouts button names the layout and explains itself', (await page.locator('#hdr .laypick .pkname').textContent()).trim() === 'Layout 1' && (await page.locator('#hdr .laypick').getAttribute('title')).includes('another order for your pages'));
  await page.locator('#hdr [data-a="pick-open"]').click(); await W(page, 300);
  ok('Layouts opens as a list with a preview of the board', await page.locator('#pick .pcard.lay').count() === 1 && await page.locator('#pick .pcard .miniboard .tile.story').count() === 12);
  ok('Compare waits until there are two layouts', await page.locator('#pick [data-a="pick-cmp"]').count() === 0);
  await page.locator('#pick [data-a="pick-new"][data-v="new"]').click(); await W(page, 300);
  ok('New layout makes a copy and closes the panel', (await Bd(page)).ln === 'Layout 2' && await page.locator('#pick').isHidden());
  await pickRef(page, 'g3'); await page.locator('#bar [data-a="move"][data-d="-1"]').click(); await W(page, 200);
  await page.keyboard.press('Escape'); await W(page, 100);
  await page.locator('#hdr [data-a="pick-open"]').click(); await W(page, 300);
  await page.locator('#pick [data-a="pick-cmp"]').click(); await W(page, 300);
  ok('Compare shows both layouts side by side', await page.locator('#pick .cmppane').count() === 2 && await page.locator('#pick .cmppane').nth(0).locator('.cmpchip.on').textContent() === 'Layout 2');
  ok('Compare outlines the pages that sit somewhere else in the other layout', await page.locator('#pick .cmppane').nth(0).locator('.tile.diff').count() === 2 && /is page \d+ in Layout 1/.test(await page.locator('#pick .cmppane .tile.diff').first().getAttribute('title')));
  await page.locator('#pick .cmppane').nth(1).locator('[data-a="pick-show"]').click(); await W(page, 300);
  ok('Show this one from Compare switches the board', (await Bd(page)).ln === 'Layout 1' && await page.locator('#pick').isHidden());
  await page.locator('#hdr [data-a="pick-open"]').click(); await W(page, 300);
  await page.locator('#pick .pcard:not(.cur) [data-a="pick-del"]').click(); await W(page, 300);
  ok('a layout that is not showing can be deleted from the list', (await Bd(page)).lays.length === 0 && (await Bd(page)).ln === 'Layout 1');
  await page.keyboard.press('Escape'); await W(page, 200);
  // versions
  await pickRef(page, 'g1'); await tab(page, 'art');
  await page.locator('#bar select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  ok('Versions opens from the Art tab with a preview of the page', await page.locator('#pick .pcard.ver .pvtile').count() === 1 && /Versions of page 1/.test(await page.locator('#pick .overhead b').textContent()));
  await page.locator('#pick [data-a="pick-new"][data-v="blank"]').click(); await W(page, 300);
  let it = (await Bd(page)).items[0];
  ok('New version, blank keeps the picture in Version 1', it.vn === 'Version 2' && it.vers.length === 1 && !!it.vers[0].pic && !it.pic);
  await page.locator('#bar select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  await page.locator('#pick [data-a="pick-cmp"]').click(); await W(page, 300);
  ok('Compare puts the two versions side by side', await page.locator('#pick .cmppane .pvtile').count() === 2 && await page.locator('#pick .cmppane .pvtile.hasart').count() === 1);
  await page.keyboard.press('Escape'); await W(page, 200);
  await page.locator('#bar select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  await page.locator('#pick .pcard:not(.cur) .pinfo b').click(); await W(page, 300);
  it = (await Bd(page)).items[0];
  ok('one tap on the other version brings the picture back', it.vn === 'Version 1' && !!it.pic);
  // the crop box: every page shares a crop, and one page can have its own
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 400);
  ok('the crop box keeps its Save row at the bottom', await page.locator('#crop .cropapply [data-a="crop-save"]').count() === 1 && await page.locator('#crop .cropapply [data-a="crop-mode"]').count() === 2);
  await page.locator('#crop input[data-f="cropsize"]').fill('800'); await page.locator('#crop input[data-f="cropsize"]').dispatchEvent('input'); await W(page);
  await page.locator('#crop [data-a="crop-mode"][data-v="one"]').click(); await W(page, 150);
  await page.locator('#crop [data-a="crop-save"]').click(); await W(page, 300);
  it = (await Bd(page)).items[0];
  ok('Just page 1 gives the page its own crop', it.crop && Math.abs(it.crop.w - 0.8) < 0.02 && !(await Bd(page)).crops.single, await toastText(page));
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 400);
  ok('a page with its own crop opens on Just this page', await page.locator('#crop [data-a="crop-mode"][data-v="one"].on').count() === 1);
  await page.keyboard.press('Escape'); await W(page, 200);
  ok('the last crop size is kept for the next new box', await page.evaluate(() => JSON.parse(localStorage.getItem('thumbthumb-cropw')).single) > 0.78);
  // the editor
  await page.locator('#bar [data-a="bartab"][data-v="outlines"]').click(); await W(page, 120);
  await page.locator('#bar [data-a="mark"][data-v="fix"]').click(); await W(page, 150);
  await tab(page, 'art');
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 600);
  // Since round six every group sits in the left column.
  ok('the editor tools come in named groups, all of them on the left', JSON.stringify(await page.locator('#ed .edghead span').allTextContents()) === JSON.stringify(['Draw', 'Panels', 'Words', 'Pick and move']) && await page.locator('#ed .edside:not(.edright) .edgroup[aria-label="Pick and move"]').count() === 1 && await page.locator('#ed .edright .edgroup').count() === 0);
  ok('every tool explains what it does', await page.evaluate(() => [...document.querySelectorAll('#ed .edtool')].every(b => b.title.length > 20)));
  await page.locator('#ed [data-a="ed-group"][data-v="words"]').click(); await W(page, 150);
  ok('a group folds up', await page.locator('#ed .edgroup.shut').count() === 1 && await page.locator('#ed .edtool[data-v="text"]').isHidden());
  ok('the page\'s mark shows in the top bar, and its color around the page', /Needs work/.test(await page.locator('#ed .edtop .edmark').textContent()) && await page.locator('#ed .edstage.marked').count() === 1);
  await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 400);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 600);
  ok('a folded group stays folded', await page.locator('#ed .edgroup.shut [data-v="words"]').count() === 1);
  await page.locator('#ed [data-a="ed-group"][data-v="words"]').click(); await W(page, 150);
  await page.locator('#ed select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  ok('the versions panel opens over the editor', await page.locator('#pick').isVisible() && await page.locator('#ed').isVisible());
  await page.keyboard.press('Escape'); await W(page, 200);
  ok('Escape closes the panel and leaves the editor open', await page.locator('#pick').isHidden() && await page.locator('#ed').isVisible());
  await ctx.close();
}

// ---- the tracker opens one page from a link ----
{
  const { ctx, page } = await context({ viewport: { width: 1100, height: 800 } });
  await page.goto(SITE + '#/p/crucibleborn/i/1/pg/3'); await W(page, 900);
  ok('the tracker opens page 3 from its link, and the address goes back to the issue', await page.evaluate(() => document.querySelector('#sheet').classList.contains('open')) && /Page 3/.test(await page.locator('#sheet .panel').textContent()) && await page.evaluate(() => location.hash) === '#/p/crucibleborn/i/1');
  await page.evaluate(() => { location.hash = '#/p/crucibleborn/i/1/pg/99'; }); await W(page, 400);
  ok('a page number the issue does not have just opens the issue', !(await page.evaluate(() => document.querySelector('#sheet').classList.contains('open'))) && await page.evaluate(() => location.hash) === '#/p/crucibleborn/i/1');
  await ctx.close();
}

// ---- a phone: the board fits next to the size control ----
{
  const { ctx, page } = await context({ ...devices['iPhone 13'] });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  const z = await page.locator('#zoomctl').boundingBox(), bb = await page.locator('#board').boundingBox();
  ok('phone: the size control has its own lane', z && bb && bb.x + bb.width <= z.x + 1, { z, bb });
  ok('phone: nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}
// ---- a visitor with no GitHub key opens a page link: the card opens once the progress loads ----
{
  const vb = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP www.thecrucibleborn.com 127.0.0.1'] });
  const ctx = await vb.newContext({ viewport: { width: 1100, height: 800 } });
  await ctx.route('https://api.github.com/**', async r => { await new Promise(res => setTimeout(res, 600)); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ sha: 'abc', size: 100, content: Buffer.from(JSON.stringify(data)).toString('base64') }) }); });
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto('http://www.thecrucibleborn.com:8765/#/p/crucibleborn/i/1/pg/5'); await W(page, 2000);
  const v = await page.evaluate(() => ({ viewOnly: window.__cbp.sync.viewOnly, hash: location.hash, open: document.querySelector('#sheet').classList.contains('open'), text: document.querySelector('#sheet').textContent }));
  ok('a visitor\'s page link waits for the progress, then opens the page', v.viewOnly && v.open && /Page 5/.test(v.text) && v.hash === '#/p/crucibleborn/i/1', { viewOnly: v.viewOnly, open: v.open, hash: v.hash });
  await vb.close();
}
console.log('errors', JSON.stringify(errs));
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
await browser.close(); process.exit(fails ? 1 : 0);
