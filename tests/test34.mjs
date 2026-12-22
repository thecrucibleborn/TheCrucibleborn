// ThumbThumb phase 4, second round: Settings at the top, tabs in the bar (Layout, Art, Outlines), eight outlines,
// stars along the bottom (page turns and spreads, and in Flip through), the "was 4" tag on pages that moved away
// from their neighbors, layouts of the whole board, centering and one-way moves in the crop box, and the board's
// background in the editor. Makes its own data and picture, so it needs no private files.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const DIR = '/tmp/tt34';
fs.mkdirSync(DIR, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

// ---- a made-up picture, taller than the trim, so the crop box has room ----
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 600, height: 1100 });
  await page.setContent('<html><body style="margin:0;width:600px;height:1100px;display:grid;place-items:center;background:linear-gradient(#ffd6e8,#d6f0ff)"><b style="font:900 300px sans-serif">P</b></body></html>');
  await page.screenshot({ path: DIR + '/tall.png' });
  await ctx.close();
}

const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = {
  v: 19, updatedAt: Date.UTC(2026, 11, 6, 8, 0),
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false)],
    issues: [{ id: 'iss1', n: 1, pages: 10, colors: { story: 'babyblue', match: true }, xp: [{ id: 'x1', name: 'Compendium', place: 'after' }],
      pg: Array.from({ length: 10 }, (_, i) => pg('g' + (i + 1))) }] }],
  log: [], lastBackup: 0
};
let promptAnswer = null;
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, acceptDownloads: true });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => (d.type() === 'prompt' ? d.accept(promptAnswer == null ? d.defaultValue() : promptAnswer) : d.accept()));
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
// The picker took the place of the layout and version menus: open it from where the button is, then pick an action.
// The versions button is a dropdown now; its last choice opens the panel. The layouts button still opens it.
const openPicker = async (page, where) => { const s = page.locator(`${where} select[data-f="ver-pick"]`); if (await s.count()) await s.first().selectOption('__more'); else await page.locator(`${where} [data-a="pick-open"]`).first().click(); };
const pickDo = async (page, where, a, v) => { await openPicker(page, where); await page.waitForTimeout(250); await page.locator(a === 'pick-show' ? `#pick .pcard[data-v="${v}"] .pinfo b` : `#pick [data-a="${a}"][data-v="${v}"]`).click(); await page.waitForTimeout(300); if (await page.locator('#pick').isVisible()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); } };
const B = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const refs = b => b.items.map(it => it.ref || 'new').join(',');
const tab = async (page, t, tap) => { const b = page.locator(`#bar [data-a="bartab"][data-v="${t}"]`); await (tap ? b.tap() : b.click()); await W(page, 120); };
const pick = async (page, k) => { await page.keyboard.press('Escape'); await W(page, 80); await page.locator(`#board .tile.story[data-k="${k}"]`).click(); await W(page); };
const toastText = page => page.locator('#toast').textContent();
const wasTags = page => page.evaluate(() => [...document.querySelectorAll('#board .tile.story .was')].map(e => e.textContent.trim()));
const box = async loc => loc.boundingBox();

// ================= a computer =================
let savedFile = null;
{
  const { ctx, page } = await context({ viewport: { width: 1200, height: 860 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);

  // ---- Settings at the top ----
  ok('the header has a Settings button', await page.locator('#hdr [data-a="set-open"]').isVisible());
  ok('the colors and switches are gone from the bottom of the board', await page.locator('#main [data-a="look"], #main [data-a="cover-toggle"], #main [data-a="inserts-toggle"], #main [data-a="file-save"]').count() === 0);
  await page.locator('#hdr [data-a="set-open"]').click(); await W(page, 450);
  const setText = await page.locator('#set').textContent();
  ok('Settings opens with the switches, colors, project file, pictures and Start over', ['Show the covers', 'Show the inserts', 'The story opens on', 'Show the extras pages', 'Background', 'Download the project file', 'Pictures on this device', 'Backups and pictures', 'Start the whole board over'].every(t => setText.includes(t)), setText.slice(0, 200));
  await page.locator('#set [data-a="cover-toggle"]').click(); await W(page);
  ok('a switch in Settings changes the board right away and Settings stays open', await page.evaluate(() => window.__thumbthumb.board.showCover === false && window.__thumbthumb.board.showInserts === true) && await page.locator('#set').isVisible() && await page.locator('#set .tg[data-a="cover-toggle"]:not(.on)').count() === 1);
  await page.locator('#set [data-a="cover-toggle"]').click(); await W(page);
  await page.keyboard.press('Escape'); await W(page, 200);
  ok('Escape closes Settings', await page.locator('#set').isHidden());

  // ---- tabs in the bar ----
  await pick(page, 1);
  ok('a picked page gets four tabs, starting on Layout', await page.locator('#bar .bartab').count() === 4 && await page.locator('#bar .bartab.on[data-v="layout"]').count() === 1);
  ok('Layout has the page moves and not the art', await page.locator('#bar [data-a="move"]').count() === 2 && await page.locator('#bar [data-a="dup"]').count() === 1 && await page.locator('#bar [data-a="draw"]').count() === 0);
  await tab(page, 'art');
  ok('Art has the versions button, Sketch & Edit and Add a picture', await page.locator('#bar .verpick select[data-f="ver-pick"]').count() === 1 && await page.locator('#bar [data-a="draw"]').count() === 1 && await page.locator('#bar [data-a="pic-new"]').count() === 1 && await page.locator('#bar [data-a="move"]').count() === 0);
  await tab(page, 'outlines');
  const keyText = (await page.locator('#bar .outkey').allTextContents()).join(' ');
  ok('Marks is the key, with all thirteen', await page.locator('#bar .outkey [data-a="mark"]').count() === 13 && ['Perfect, don\'t move', 'Needs work', 'Move it', 'Cut it', 'Split it up', 'Make it a spread', 'Squeeze it', 'Check the script', 'Too crowded', 'Hard to follow', 'Check the continuity', 'Redraw it', 'Show someone'].every(t => keyText.includes(t)));
  await page.locator('#bar [data-a="mark"][data-v="split"]').click(); await W(page);
  ok('tapping one outlines the page, and the tab shows its color', (await B(page)).items[1].st === 'split' && await page.locator('#board .tile.story.marked[data-k="1"]').count() === 1 && await page.locator('#bar .bartab[data-v="outlines"] .tabdot').count() === 1);
  await pick(page, 2);
  ok('the bar remembers the last tab', await page.locator('#bar .bartab.on[data-v="outlines"]').count() === 1);
  await page.reload(); await W(page, 900);
  await pick(page, 2);
  ok('even after a reload', await page.locator('#bar .bartab.on[data-v="outlines"]').count() === 1);
  for (const m of ['spread', 'squeeze', 'script']) { await page.locator(`#bar [data-a="mark"][data-v="${m}"]`).click(); await W(page, 120); }
  ok('the new outlines save like the old ones, Check the script beside Squeeze it', (await B(page)).items[2].st === 'squeeze' && (await B(page)).items[2].wk === 'script');
  await tab(page, 'layout');

  // ---- stars along the bottom ----
  await page.keyboard.press('Escape'); await W(page);
  const L = await page.evaluate(() => { const L = window.__thumbthumb.layout(); return L.slots.map(e => ({ t: e.t, pos: e.pos, span: e.span || 1, id: e.it ? e.it.id : null })); });
  const story = L.filter(e => e.t === 'story');
  const facing = story.filter(e => e.pos % 2 === 1 && story.some(f => f.pos === e.pos + 1)).length;
  ok('each spread of two story pages has a star between them', await page.locator('#board .open .turnstar.gut').count() === facing && facing === 4, facing);
  const op = page.locator('#board .open').filter({ has: page.locator('.turnstar.gut') }).first();
  const opB = await box(op), gs = await box(op.locator('.turnstar.gut'));
  ok('it sits on the bottom edge, in the middle', Math.abs((gs.y + gs.height / 2) - (opB.y + opB.height)) < 3 && Math.abs((gs.x + gs.width / 2) - (opB.x + opB.width / 2)) < 3, { gs, opB });
  const opT = page.locator('#board .open:not(.rowend)').filter({ has: page.locator('.turnstar.turn') }).first();
  const ogOpen = await box(opT), gap = await box(opT.locator('.turnstar.turn'));
  ok('a page turn star sits on the same line, in the gap', Math.abs((gap.y + gap.height / 2) - (ogOpen.y + ogOpen.height)) < 3 && Math.abs((gap.x + gap.width / 2) - (ogOpen.x + ogOpen.width + 13)) < 3, { gap, ogOpen });
  const opE = page.locator('#board .open.rowend').filter({ has: page.locator('.turnstar.turn') }).first();
  const endOpen = await box(opE), endStar = await box(opE.locator('.turnstar.turn'));
  ok('at the end of a row, the page turn star tucks into the corner of the spread', endStar.x + endStar.width <= endOpen.x + endOpen.width && Math.abs((endStar.y + endStar.height / 2) - (endOpen.y + endOpen.height)) < 3, { endStar, endOpen });
  const boardB = await box(page.locator('#board'));
  const stars = await page.evaluate(() => [...document.querySelectorAll('#board .turnstar')].map(s => { const r = s.getBoundingClientRect(); return r.right; }));
  ok('no star hangs past the end of a row', stars.every(r => r <= boardB.x + boardB.width + 1), { max: Math.max(...stars), edge: boardB.x + boardB.width });
  await page.locator('#board .turnstar.gut').first().click(); await W(page);
  let b = await B(page);
  ok('tapping a spread star marks that spread', b.turns.length === 1 && (await toastText(page)).includes('spread that reads well across') && await page.locator('#board .turnstar.gut.on').count() === 1);
  await page.locator('#board .turnstar.turn').nth(1).click(); await W(page);
  b = await B(page);
  ok('and the stars in the gaps still mark page turns', b.turns.length === 2 && (await toastText(page)).includes('good page turn'));
  // Flip through
  const turnKey = b.turns[1], [, afterId] = turnKey.split('>');
  await page.locator(`#board .tile.story[data-id="${afterId}"]`).click(); await W(page);
  await page.locator('#hdr [data-a="flip-open"]').click(); await W(page, 400);
  ok('Flip through shows the star for the page turn into these pages', (await page.locator('#flip .flipturn.on').textContent()).includes('Good page turn'));
  await page.locator('#flip [data-a="flip-prev"]').click(); await W(page, 400);
  const gutInFlip = await page.locator('#flip .flipbook .turnstar.gut').count();
  await page.locator('#flip .flipturn').click(); await W(page, 300);
  ok('and tapping the star there marks that turn too', (await B(page)).turns.length === 3 && await page.locator('#flip .flipturn.on').count() === 1);
  ok('spreads show their own star in Flip through', gutInFlip === 1);
  await page.keyboard.press('Escape'); await W(page, 300);

  // ---- the "was" tag ----
  ok('no page has a tag to start', (await wasTags(page)).length === 0);
  await pick(page, 3);
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Shift+ArrowRight'); await W(page, 120); }
  ok('moving page 4 four pages later tags only that page', JSON.stringify(await wasTags(page)) === '["was 4"]', await wasTags(page));
  ok('and its bar says its tracker info goes with it', (await page.locator('#bar .bartip.moved').textContent()).includes("Tracker page 4's stages, notes and touch-ups go with it"));
  await pick(page, 0);
  for (let i = 0; i < 3; i++) { await page.locator('#bar [data-a="add-near"][data-d="0"]').click(); await W(page, 150); }
  b = await B(page);
  ok('three new pages at the start push everything along without tagging anything else', b.items.length === 13 && JSON.stringify(await wasTags(page)) === '["was 4"]', { n: b.items.length, tags: await wasTags(page) });
  // three new pages, then four moves, come back off one undo at a time
  for (let i = 0; i < 7; i++) { await page.keyboard.press('Control+z'); await W(page, 120); }
  ok('putting the page back takes the tag away', (await wasTags(page)).length === 0 && refs(await B(page)) === 'g1,g2,g3,g4,g5,g6,g7,g8,g9,g10');

  // ---- layouts ----
  ok('the header has the layouts button, on Layout 1', (await page.locator('#hdr .laypick .pkname').textContent()).trim() === 'Layout 1');
  await pickDo(page, '#hdr', 'pick-new', 'new');
  b = await B(page);
  ok('New layout, a copy of this one, makes Layout 2 and keeps Layout 1', b.ln === 'Layout 2' && b.lays.length === 1 && b.lays[0].name === 'Layout 1' && refs(b) === refs(b.lays[0]) && (await toastText(page)).includes('Layout 1 is still there'));
  ok('the copy keeps the outlines and stars', b.items[1].st === 'split' && b.turns.length === 3);
  ok('the layouts button counts the layouts', (await page.locator('#hdr .laypick .pkn').textContent()).trim() === '2');
  await pick(page, 0);
  await page.keyboard.press('Shift+ArrowRight'); await W(page, 150);
  await page.keyboard.press('Shift+ArrowRight'); await W(page, 150);
  b = await B(page);
  const order2 = refs(b), id1 = b.lays[0].id;
  ok('Layout 2 can change on its own', order2.startsWith('g2,g3,g1'));
  await pickDo(page, '#hdr', 'pick-show', id1);
  b = await B(page);
  ok('switching back shows Layout 1 just as it was', b.ln === 'Layout 1' && refs(b) === 'g1,g2,g3,g4,g5,g6,g7,g8,g9,g10' && b.lays[0].name === 'Layout 2' && refs(b.lays[0]) === order2);
  await pick(page, 9);
  await page.locator('#bar [data-a="del"]').click(); await W(page, 200);
  ok('Layout 1 changes on its own too', (await B(page)).items.length === 9);
  await pickDo(page, '#hdr', 'pick-show', (await B(page)).lays[0].id);
  await page.keyboard.press('Escape'); await W(page, 100);
  await page.keyboard.press('Control+z'); await W(page, 200);
  b = await B(page);
  ok("each layout keeps its own undo: Layout 2's undo takes back its own last move", b.ln === 'Layout 2' && refs(b).startsWith('g2,g1,g3') && b.lays[0].items.length === 9, refs(b));
  await pickDo(page, '#hdr', 'pick-show', b.lays[0].id);
  await page.keyboard.press('Control+z'); await W(page, 200);
  ok("and Layout 1's undo brings back its deleted page", (await B(page)).items.length === 10 && (await B(page)).ln === 'Layout 1');
  await pickDo(page, '#hdr', 'pick-new', 'fresh');
  b = await B(page);
  ok("New layout in the tracker's order starts from the tracker, keeping each page's outline", b.ln === 'Layout 3' && refs(b) === 'g1,g2,g3,g4,g5,g6,g7,g8,g9,g10' && b.items[1].st === 'split' && b.turns.length === 0 && b.lays.length === 2);
  promptAnswer = 'Crazy order';
  await pickDo(page, '#hdr', 'pick-rename', 'cur');
  promptAnswer = null;
  ok('Rename names the layout', (await B(page)).ln === 'Crazy order' && (await page.locator('#hdr .laypick .pkname').textContent()).startsWith('Crazy order'));
  // the project file has every layout
  const dlP = page.waitForEvent('download');
  await page.locator('#hdr [data-a="set-open"]').click(); await W(page, 450);
  await page.locator('#set [data-a="file-save"]').click();
  savedFile = DIR + '/layouts.json';
  await (await dlP).saveAs(savedFile);
  const file = JSON.parse(fs.readFileSync(savedFile, 'utf8'));
  ok('the project file carries every layout', file.board.ln === 'Crazy order' && file.board.lays.length === 2 && file.board.lays.map(l => l.name).sort().join() === 'Layout 1,Layout 2');
  await page.keyboard.press('Escape'); await W(page, 200);
  await pickDo(page, '#hdr', 'pick-del', 'cur');
  b = await B(page);
  ok('Delete this layout asks first, then shows another', b.lays.length === 1 && b.ln !== 'Crazy order' && (await toastText(page)).startsWith('Deleted Crazy order'));
  // opening the file brings all three back, and undo brings back what was there
  await page.locator('#hdr [data-a="set-open"]').click(); await W(page, 450);
  const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#set [data-a="file-open"]').click()]);
  await ch.setFiles(savedFile); await W(page, 700);
  b = await B(page);
  ok('opening the file brings back all three layouts', b.ln === 'Crazy order' && b.lays.length === 2 && await page.locator('#set').isHidden());
  await page.keyboard.press('Control+z'); await W(page, 300);
  b = await B(page);
  ok('and Undo brings back the board from before the file', b.lays.length === 1 && b.ln !== 'Crazy order');
  await page.keyboard.press('Control+Shift+z'); await W(page, 300);
  ok('Redo opens it again', (await B(page)).lays.length === 2);

  // ---- the crop box ----
  await pick(page, 0);
  await tab(page, 'art');
  const [pc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#bar [data-a="pic-new"]').click()]);
  await pc.setFiles(DIR + '/tall.png'); await W(page, 900);
  await page.locator('#imp [data-a="imp-go"]').click();
  for (let i = 0; i < 60 && !(await page.locator('#imp').isHidden()); i++) await W(page, 200); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); }
  await pick(page, 0);
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 500);
  ok('the crop box can move both ways to start', await page.locator('#crop .seg button.on[data-v="both"]').count() === 1 && (await page.locator('#crop [data-a="crop-center"]').textContent()).trim() === 'Center it');
  await page.locator('#crop input[data-f="cropsize"]').fill('700'); await page.locator('#crop input[data-f="cropsize"]').dispatchEvent('input'); await W(page);
  const cb = () => page.evaluate(() => { const s = document.querySelector('#crop .cropbox').style; return { x: parseFloat(s.left), y: parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height) }; });
  const dragBox = async (dx, dy, mods) => {
    const r = await box(page.locator('#crop .cropbox'));
    if (mods) await page.keyboard.down('Shift');
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down();
    await page.mouse.move(r.x + r.width / 2 + dx, r.y + r.height / 2 + dy, { steps: 6 }); await page.mouse.up();
    if (mods) await page.keyboard.up('Shift');
    await W(page, 120);
  };
  let c0 = await cb();
  await dragBox(-40, -40);
  let c1 = await cb();
  ok('dragging moves it both ways', c1.x < c0.x - 2 && c1.y < c0.y - 2, { c0, c1 });
  await page.locator('#crop [data-a="crop-axis"][data-v="x"]').click(); await W(page, 200);
  ok('Side to side changes the Center button', (await page.locator('#crop [data-a="crop-center"]').textContent()).trim() === 'Center it side to side');
  c0 = await cb(); await dragBox(30, 30); c1 = await cb();
  ok('Side to side moves it only across', c1.x > c0.x + 2 && Math.abs(c1.y - c0.y) < 0.01, { c0, c1 });
  await page.locator('#crop [data-a="crop-center"]').click(); await W(page, 150);
  let c2 = await cb();
  ok('Center it side to side centers it across and leaves the height alone', Math.abs(c2.x - (100 - c2.w) / 2) < 0.2 && Math.abs(c2.y - c1.y) < 0.01, c2);
  await page.locator('#crop [data-a="crop-axis"][data-v="y"]').click(); await W(page, 200);
  c0 = await cb(); await dragBox(30, 30); c1 = await cb();
  ok('Up and down moves it only up and down', c1.y > c0.y + 2 && Math.abs(c1.x - c0.x) < 0.01, { c0, c1 });
  await page.locator('#crop [data-a="crop-center"]').click(); await W(page, 150);
  c2 = await cb();
  ok('Center it up and down centers it the other way', Math.abs(c2.y - (100 - c2.h) / 2) < 0.2 && Math.abs(c2.x - c1.x) < 0.01, c2);
  await page.locator('#crop [data-a="crop-axis"][data-v="both"]').click(); await W(page, 200);
  await dragBox(-25, 35);
  await page.locator('#crop [data-a="crop-center"]').click(); await W(page, 150);
  c2 = await cb();
  ok('Center it puts it in the middle both ways', Math.abs(c2.x - (100 - c2.w) / 2) < 0.2 && Math.abs(c2.y - (100 - c2.h) / 2) < 0.2, c2);
  c0 = await cb(); await dragBox(40, 12, true); c1 = await cb();
  ok('holding Shift keeps a drag to one way', c1.x > c0.x + 2 && Math.abs(c1.y - c0.y) < 0.01, { c0, c1 });
  await page.locator('#crop [data-a="crop-axis"][data-v="x"]').click(); await W(page, 100);
  await page.keyboard.press('Escape'); await W(page, 200);
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 400);
  ok('the crop box remembers which way it moves', await page.locator('#crop .seg button.on[data-v="x"]').count() === 1);
  await page.keyboard.press('Escape'); await W(page, 200);

  // ---- the editor uses the board's background ----
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 500);
  const bgs = await page.evaluate(() => [getComputedStyle(document.body).backgroundImage, getComputedStyle(document.querySelector('#edstage')).backgroundImage]);
  ok("the editor's background is the board's pattern", /linear-gradient/.test(bgs[0]) && bgs[0] === bgs[1], bgs);
  await page.keyboard.press('Escape'); await W(page, 300);
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  const hdr = await box(page.locator('#hdr'));
  ok('on a phone the header keeps to two rows of tools', hdr.height < 175, hdr.height);
  ok('Settings is an icon there', await page.locator('#hdr .setbtn span').isHidden() && await page.locator('#hdr .setbtn').isVisible());
  await page.locator('#board .tile.story[data-k="0"]').tap(); await W(page);
  await tab(page, 'outlines', true);
  const bar = await box(page.locator('#bar .in'));
  const half = await page.evaluate(() => innerHeight * 0.53), cols = await page.evaluate(() => getComputedStyle(document.querySelector('#bar .outkey')).gridTemplateColumns.split(' ').length);
  ok('the Marks tab stays under about half the screen, in two columns, and scrolls inside', bar.height <= half && cols === 2 && await page.locator('#bar .outkey [data-a="mark"]').count() === 13 && await page.evaluate(() => getComputedStyle(document.querySelector('#bar .barbody')).overflowY) === 'auto', [bar.height, half, cols]);
  await page.locator('#bar [data-a="mark"][data-v="squeeze"]').tap(); await W(page);
  ok('a tap outlines the page', (await B(page)).items[0].st === 'squeeze');
  await page.locator('#hdr [data-a="set-open"]').tap(); await W(page, 450);
  ok('Settings opens on a phone', await page.locator('#set').isVisible());
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
