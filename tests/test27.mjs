// Version 17: Step-back check comes back out (Spot blacks stays), one-tap word limits on the Script tab, and touch-up
// words that can change, on one page or on every page at once. Runs on made-up data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

// ---- a version 16 save, with a Step-back check stage and a few of its checks ----
const T0 = Date.UTC(2026, 11, 5, 23, 0);
const words = (who, n) => `${who}: ${Array.from({ length: n }, (_, k) => 'word' + k).join(' ')}`;
const script = n => `P1\n${words('AIM', Math.ceil(n / 2))}\nP2\n${words('PEMO', Math.floor(n / 2))}`;
let fxn = 0;
const fx = (text, done, pl) => ({ id: 'f' + (++fxn), text, done: !!done, pl: pl || null });
const pg = o => Object.assign({ d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o);
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const v16 = {
  v: 16,
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{
    id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false), stage('pencils', 'Pencils', 'pencil', '#ffe55c', true),
      stage('letters', 'Lettering', 'bubble', '#8fd6ff', true), stage('inks', 'Inks', 'nib', '#c4ebff', true),
      stage('blacks', 'Spot blacks', 'bottle', '#d9d0f5', true), stage('tones', 'Screen tones', 'tone', '#ffc2de', true),
      stage('stepback', 'Step-back check', 'eye', '#c9f2d9', false)],
    issues: [
      { n: 1, pages: 6, pg: [
        pg({ d: { thumbs: true, stepback: true }, script: script(160), pn: [{ id: 'pa', d: { pencils: true, stepback: true } }, { id: 'pb', d: {} }],
          fx: [fx('Add Hymni chin'), fx('Eye highlights'), fx('Fix hand', false, 'pa')] }),
        pg({ d: { thumbs: true }, sk: { stepback: true }, script: script(220), fx: [fx('Add Hymni chin'), fx('Add sigils')] }),
        pg({ script: script(100), fx: [fx('Add Hymni chin'), fx('Eye highlight'), fx('Eye highlights')] }),
        pg({ fx: [fx('Sun sunnier', true)] }),
        pg({ fx: [fx('Add sigils')] }),
        pg({})] },
      { n: 2, pages: 3, pg: [pg({ fx: [fx('Add Hymni chin')] }), pg({ fx: [fx('Add sigils')] }), pg({})] }]
  }],
  log: [{ t: T0, p: 'crucibleborn', i: 1, k: 'p:0:stepback' }, { t: T0, p: 'crucibleborn', i: 1, k: 'p:0:thumbs' }],
  lastBackup: 0, updatedAt: T0
};

const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem(k + '-tab', 'pages'); localStorage.setItem(k + '-pview', 'grid'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(v16)]);
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
page.on('dialog', x => x.accept());
const W = ms => page.waitForTimeout(ms || 250);
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const iss = async n => (await S()).projects[0].issues[n - 1];
const head = () => page.locator('#sheet .sh-head h3').evaluate(e => e.childNodes[0].textContent.trim());
const toastText = () => page.locator('#toast').textContent();
const has = (p, t) => p.fx.some(f => f.text === t);
const openFx = () => page.evaluate(() => document.querySelectorAll('#sheet details.psec[data-pkey="fx"]').forEach(d => { d.open = true; }));
const openLet = () => page.evaluate(() => { const d = document.querySelector('#main details.mini[data-pkey="letpages"]'); if (d) d.open = true; });
const words1 = t => page.locator('#sheet details.psec[data-pkey="fx"] .fxwords', { hasText: t }).first();
const close = async () => { await page.locator('#sheet .sh-head .close').tap(); await W(300); };
async function openPage(n, i) {
  await page.goto(SITE + `#/p/crucibleborn/i/${n}`); await W(500);
  if (await page.locator('.tabbtn[data-t="pages"].on').count() === 0) { await page.locator('.tabbtn[data-t="pages"]').tap(); await W(300); }
  await page.locator(`.pg[data-p="${i}"]`).tap(); await W(400);
  await openFx(); await W(200);
}
const sugg = async () => ({ here: await page.locator('#sheet details.mini[data-pkey="sugg"] .chipbtn').allTextContents(), other: await page.locator('#sheet details.mini[data-pkey="sugg-other"] .chipbtn').allTextContents() });

await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(1000);

// ---- Step-back check comes back out ----
let st = await S();
ok('the save moves up to the newest version', st.v === 23, st.v);
ok('seven stages: Spot blacks stays, BG goes in after it, and Step-back check is gone', JSON.stringify(st.projects[0].stages.map(s => s.id)) === JSON.stringify(['thumbs', 'pencils', 'letters', 'inks', 'blacks', 'bg', 'tones']), st.projects[0].stages.map(s => s.id));
const [q1, q2] = st.projects[0].issues[0].pg;
ok('its checks and Not needed marks go with it, and the other checks stay', !q1.d.stepback && q1.d.thumbs && !q2.sk.stepback && q2.d.thumbs && !q1.pn[0].d.stepback && q1.pn[0].d.pencils, [q1.d, q2.sk, q1.pn[0].d]);
ok('so does the step it logged', JSON.stringify(st.log.map(e => e.k)) === '["p:0:thumbs"]', st.log.map(e => e.k));
await page.locator('.pg[data-p="0"]').tap(); await W(400);
ok('a page has seven stages to check off', /^\d of 7 done$/.test(await page.locator('#sheet details[data-pkey="stages"] .cnt').textContent()) && await page.locator('#sheet .stagelist li').count() === 7);
await close();
await page.goto(SITE + '#/settings'); await W(600);
{ const b = page.locator('[data-a="sec-toggle"][data-k="s-stages"]').first(); if ((await b.getAttribute('aria-expanded')) !== 'true') { await b.tap(); await W(300); } }
const stageNames = await page.$$eval('#main input[data-f="stgname"]', els => els.map(e => e.value));
ok('Settings lists no Step-back check', JSON.stringify(stageNames) === JSON.stringify(['Thumbnails', 'Pencils', 'Lettering', 'Inks', 'Spot blacks', 'BG', 'Screen tones']) && !(await page.locator('#main').textContent()).includes('Step-back'), stageNames);
await page.locator('[data-a="stg-style"][data-s="blacks"]').tap(); await W(300);
ok('the stage icon picker no longer has the eye', await page.locator('#sheet .icongrid [data-icon="eye"]').count() === 0 && await page.locator('#sheet .icongrid button').count() === 14);
await close();

// ---- one-tap word limits ----
await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(600);
await page.locator('[data-a="tab"][data-t="script"]').tap(); await W(400);
await openLet(); await W(200);
ok('two rules of thumb sit under the word limit box', await page.locator('#main .limtip').count() === 2 && JSON.stringify(await page.locator('#main .limtip .chipbtn').allTextContents()) === '["Use 150","Use 210"]');
ok('the 210 one says where it comes from', (await page.locator('#main .limtip').nth(1).textContent()).includes('Alan Moore') && (await page.locator('#main .limtip').nth(1).textContent()).includes('Mort Weisinger'));
ok('neither is picked yet', await page.locator('#main .limtip .chipbtn.on').count() === 0);
await page.locator('#main [data-a="wordlimit-use"][data-n="150"]').tap(); await W(400);
await openLet(); await W(150);
ok('Use 150 sets the limit and fills the box', (await S()).projects[0].wordLimit === 150 && await page.locator('#main input[data-f="wordlimit"]').inputValue() === '150');
ok('pages 1 and 2 are over 150 words', JSON.stringify(await page.locator('#main .letrow.over b').allTextContents()) === '["1","2"]' && (await page.locator('#main .letfield > .fine').first().textContent()).includes('Pages 1 and 2 are over your 150-word limit'), await page.locator('#main .letrow.over b').allTextContents());
ok('and the 150 button shows it is the one in use', await page.locator('#main [data-a="wordlimit-use"][data-n="150"]').getAttribute('aria-pressed') === 'true' && await page.locator('#main [data-a="wordlimit-use"][data-n="210"]').getAttribute('aria-pressed') === 'false');
ok('a little note says it', (await toastText()).includes('Flagging pages over 150 words'));
await page.locator('#main [data-a="wordlimit-use"][data-n="210"]').tap(); await W(400);
await openLet(); await W(150);
ok('Use 210 flags only page 2', (await S()).projects[0].wordLimit === 210 && JSON.stringify(await page.locator('#main .letrow.over b').allTextContents()) === '["2"]');
await page.locator('#undo').tap(); await W(400);
ok('Undo goes back to 150', (await S()).projects[0].wordLimit === 150);
await openLet(); await W(150);
await page.locator('#main input[data-f="wordlimit"]').fill(''); await page.locator('#main input[data-f="wordlimit"]').blur(); await W(400);
await openLet(); await W(150);
ok('emptying the box still turns it off, and neither button is picked', (await S()).projects[0].wordLimit === 0 && await page.locator('#main .limtip .chipbtn.on').count() === 0);
await page.locator('[data-a="tab"][data-t="pages"]').tap(); await W(300);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(300);

// ---- changing one touch-up's words ----
await openPage(1, 0);
await words1('Add Hymni chin').tap(); await W(300);
ok('tapping the words opens them in a box, without checking it off', await page.locator('#sheet input[data-f="fxedit"]').inputValue() === 'Add Hymni chin' && !(await iss(1)).pg[0].fx.find(f => f.text === 'Add Hymni chin').done);
ok('the box is ready to type in', await page.evaluate(() => document.activeElement && document.activeElement.dataset.f === 'fxedit'));
ok('it says the change is for this page only', (await page.locator('#sheet .fxediting .fine').textContent()).includes('on this page only'));
await page.locator('#sheet input[data-f="fxedit"]').fill("Add Hymni's chin");
await page.locator('#sheet .fxedit button[type="submit"]').tap(); await W(400);
let i1 = await iss(1);
ok('Save changes the words on page 1', has(i1.pg[0], "Add Hymni's chin") && !has(i1.pg[0], 'Add Hymni chin'));
ok('and nowhere else', has(i1.pg[1], 'Add Hymni chin') && has(i1.pg[2], 'Add Hymni chin') && has((await iss(2)).pg[0], 'Add Hymni chin'));
ok('the row comes back with the new words', await page.locator('#sheet input[data-f="fxedit"]').count() === 0 && (await page.locator('#sheet details.psec[data-pkey="fx"] .fxwords').allTextContents()).includes("Add Hymni's chin"));
await page.locator('#sheet details.psec[data-pkey="fx"] li', { hasText: "Add Hymni's chin" }).locator('[data-a="fx-toggle"]').tap(); await W(300);
ok('the box still checks it off', (await iss(1)).pg[0].fx.find(f => f.text === "Add Hymni's chin").done === true);
await words1('Eye highlights').tap(); await W(300);
await page.locator('#sheet input[data-f="fxedit"]').fill('Eye shine');
await page.locator('#sheet [data-a="fx-edit-cancel"]').tap(); await W(300);
ok('Cancel leaves the words alone', has((await iss(1)).pg[0], 'Eye highlights') && await page.locator('#sheet input[data-f="fxedit"]').count() === 0);
await words1('Eye highlights').tap(); await W(300);
await page.locator('#sheet input[data-f="fxedit"]').fill('Eye shine');
await page.keyboard.press('Escape'); await W(300);
ok('so does Escape, and the page stays open', has((await iss(1)).pg[0], 'Eye highlights') && await page.locator('#sheet input[data-f="fxedit"]').count() === 0 && await page.locator('#sheet.open').count() === 1);
await page.evaluate(() => { document.querySelector('#sheet details.psec[data-pkey="panels"]').open = true; }); await W(200);
await page.locator('#sheet [data-a="pn-open"][data-k="0"]').tap(); await W(300);
await page.locator('#sheet .pnbody .fxwords', { hasText: 'Fix hand' }).tap(); await W(300);
ok('a panel touch-up opens the same way, for that panel only', (await page.locator('#sheet .fxediting .fine').textContent()).includes('on this panel only'));
await page.locator('#sheet input[data-f="fxedit"]').fill('Fix the hand');
await page.locator('#sheet input[data-f="fxedit"]').press('Enter'); await W(400);
ok('Enter saves it on that panel', (await iss(1)).pg[0].fx.find(f => f.pl === 'pa').text === 'Fix the hand');
await page.locator('#sheet [data-a="sheet-next"]').tap(); await W(300);
await page.locator('#sheet [data-a="sheet-next"]').tap(); await W(300);
await openFx(); await W(200);
await words1('Eye highlight').tap(); await W(300);
await page.locator('#sheet input[data-f="fxedit"]').fill('eye highlights');
await page.locator('#sheet .fxedit button[type="submit"]').tap(); await W(300);
ok('words that match another open touch-up on the page are turned down', (await toastText()).includes('already on this page') && await page.locator('#sheet input[data-f="fxedit"]').count() === 1 && has((await iss(1)).pg[2], 'Eye highlight'));
await page.locator('#sheet [data-a="sheet-next"]').tap(); await W(300);
ok('moving to the next page stops the change', await page.locator('#sheet input[data-f="fxedit"]').count() === 0 && has((await iss(1)).pg[2], 'Eye highlight'));
await page.locator('#sheet [data-a="sheet-next"]').tap(); await W(300);
await page.locator('#sheet [data-a="sheet-next"]').tap(); await W(300);
await openFx(); await W(200);
let sg = await sugg();
ok('the words changed last lead the suggestions, new words before old', sg.here[0] === '+ Fix the hand' && sg.here.indexOf("+ Add Hymni's chin") >= 0 && sg.here.indexOf("+ Add Hymni's chin") < sg.here.indexOf('+ Add Hymni chin'), sg.here);
ok('the old words are still suggested while pages use them', sg.here.includes('+ Add Hymni chin'), sg.here);
// Suggested touch-ups start folded since phase 13, so open them first.
await page.evaluate(() => { const d = document.querySelector('#sheet details.mini[data-pkey="sugg"]'); if (d) d.open = true; }); await W(200);
await page.locator('#sheet details.mini[data-pkey="sugg"] .chipbtn', { hasText: 'Add sigils' }).first().tap(); await W(300);
ok('picking a suggestion still adds it (page 6 gets Add sigils)', has((await iss(1)).pg[5], 'Add sigils'));
await close();

// ---- Rename on the Checklist tab ----
await page.locator('.tabbtn[data-t="list"]').tap(); await W(400);
const grp = t => page.locator('#main .fxgroup').filter({ has: page.locator('.fxname', { hasText: new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) });
// Since phase 17 each group is one line, and tapping its name shows its buttons.
const openGrp = async t => { await grp(t).locator('.fxname').tap(); await W(200); };
await openGrp('Add Hymni chin');
ok('an open group has a Rename button, one group at a time', await page.locator('#main .fxgroup').count() > 1 && await page.locator('#main .fxgroup [data-a="fx-rename"]').count() === 1);
await grp('Add Hymni chin').locator('[data-a="fx-rename"]').tap(); await W(400);
ok('Rename opens with the words filled in', (await head()) === 'Rename a touch-up' && await page.locator('#sheet input[data-f="fxrename"]').inputValue() === 'Add Hymni chin');
ok('it says where the words are now', (await page.locator('#sheet .panel > .fine').first().textContent()).includes('on pages 2 and 3'), await page.locator('#sheet .panel > .fine').first().textContent());
ok('the every-issue switch says Issue 2 has it too, and starts off', (await page.locator('#sheet .tg[data-a="fxr-all"]').textContent()).includes('also on 1 page in Issue 2') && await page.locator('#sheet .tg[data-a="fxr-all"].on').count() === 0);
ok('the button counts the pages', (await page.locator('#sheet form[data-form="fxrename"] button[type="submit"]').textContent()) === 'Rename on 2 pages');
await page.locator('#sheet input[data-f="fxrename"]').fill("Add Hymni's chin"); await W(200);
ok('it says page 1 already has those words', (await page.locator('#sheet .fxrnote').textContent()).includes('on page 1'), await page.locator('#sheet .fxrnote').textContent());
await page.locator('#sheet form[data-form="fxrename"] button[type="submit"]').tap(); await W(500);
i1 = await iss(1);
ok('Rename changes every page in the issue', has(i1.pg[1], "Add Hymni's chin") && has(i1.pg[2], "Add Hymni's chin") && !i1.pg.some(p => has(p, 'Add Hymni chin')));
ok('and leaves Issue 2 alone with the switch off', has((await iss(2)).pg[0], 'Add Hymni chin'));
ok('a note says how many pages changed', (await toastText()).includes('Changed on 2 pages'));
ok('the card shows one group for the new words', await grp("Add Hymni's chin").count() === 1 && (await grp("Add Hymni's chin").locator('.fxleft').textContent()) === '2 left' && await grp('Add Hymni chin').count() === 0);
await openPage(1, 3);
sg = await sugg();
ok('Issue 1 stops suggesting the old words, and they wait under From other issues', !sg.here.includes('+ Add Hymni chin') && sg.other.includes('+ Add Hymni chin') && sg.here.includes("+ Add Hymni's chin"), sg);
await close();

await page.locator('.tabbtn[data-t="list"]').tap(); await W(400);
await openGrp('Add sigils');
await grp('Add sigils').locator('[data-a="fx-rename"]').tap(); await W(400);
ok('Add sigils is on 3 pages here', (await page.locator('#sheet form[data-form="fxrename"] button[type="submit"]').textContent()) === 'Rename on 3 pages');
await page.locator('#sheet .tg[data-a="fxr-all"]').tap(); await W(300);
ok('the switch counts Issue 2 in', await page.locator('#sheet .tg[data-a="fxr-all"].on').count() === 1 && (await page.locator('#sheet form[data-form="fxrename"] button[type="submit"]').textContent()) === 'Rename on 4 pages');
await page.locator('#sheet input[data-f="fxrename"]').fill('Add sigils on robes');
await page.locator('#sheet input[data-f="fxrename"]').press('Enter'); await W(500);
i1 = await iss(1);
const i2 = await iss(2);
ok('with the switch on, every issue changes', [1, 4, 5].every(k => has(i1.pg[k], 'Add sigils on robes')) && has(i2.pg[1], 'Add sigils on robes') && ![...i1.pg, ...i2.pg].some(p => has(p, 'Add sigils')));
ok('a note says so', (await toastText()).includes('Changed on 4 pages across your issues'));
const recent = await page.evaluate(k => JSON.parse(localStorage.getItem(k + '-fxrecent') || '[]'), KEY);
ok('the new words take the old ones\' place among the touch-ups added lately', recent.includes('Add sigils on robes') && !recent.includes('Add sigils'), recent);
await openPage(2, 2);
sg = await sugg();
ok('and the old words drop out of the suggestions', ![...sg.here, ...sg.other].includes('+ Add sigils') && sg.here.includes('+ Add sigils on robes'), sg);
await close();

await page.locator('.tabbtn[data-t="list"]').tap(); await W(400);
await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(600);
await page.locator('.tabbtn[data-t="list"]').tap(); await W(400);
await openGrp('Eye highlight');
await grp('Eye highlight').locator('[data-a="fx-rename"]').tap(); await W(400);
await page.locator('#sheet input[data-f="fxrename"]').fill('Eye highlights'); await W(200);
ok('it warns before two touch-ups become one', (await page.locator('#sheet .fxrnote').textContent()).includes('Renaming puts the two together'));
await page.locator('#sheet form[data-form="fxrename"] button[type="submit"]').tap(); await W(500);
ok('page 3 ends up with one Eye highlights, not two', (await iss(1)).pg[2].fx.filter(f => f.text.toLowerCase() === 'eye highlights').length === 1 && !has((await iss(1)).pg[2], 'Eye highlight'));
ok('and the card shows one group for it', await grp('Eye highlights').count() === 1 && await grp('Eye highlight').count() === 0);
ok('finished touch-ups can be renamed too', JSON.stringify(await page.locator('#main .fxdone .chipbtn').allTextContents()) === '["Sun sunnier"]');
await page.locator('#main .fxdone .chipbtn', { hasText: 'Sun sunnier' }).tap(); await W(400);
await page.locator('#sheet input[data-f="fxrename"]').fill('Make the sun sunnier');
await page.locator('#sheet form[data-form="fxrename"] button[type="submit"]').tap(); await W(500);
let f4 = (await iss(1)).pg[3].fx[0];
ok('a finished one keeps its check', f4.text === 'Make the sun sunnier' && f4.done === true);
await page.locator('#undo').tap(); await W(400);
f4 = (await iss(1)).pg[3].fx[0];
ok('Undo brings the old words back', f4.text === 'Sun sunnier' && f4.done === true);

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
