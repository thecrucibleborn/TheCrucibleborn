/* ================= what both apps share =================
   The tracker and ThumbThumb have to agree on three things: what each page around the story is called, how big a page
   is, and which page to open when you switch from one app to the other. They live here once, and the build puts this
   file in both. Nothing here draws anything. */
const BOTH = (() => {
  'use strict';
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), low = s => String(s == null ? '' : s).trim().toLowerCase();

  /* ---- names ----
     A cover or insert page goes by its name in the tracker's Settings, or the name Edit page gave it for one issue. An
     extras page goes by its own name. Pages that share a name get numbers in book order, like Pattern 1 and Pattern 2,
     so no two pages of an issue are ever called the same thing. */
  const FRONT = ['fc', 'ifc', 'title', 'blank'], BACK = ['letter', 'ins4', 'ibc', 'bc'], INSERTS = ['title', 'blank', 'letter', 'ins4'];
  const USUAL = { fc: 'Front cover', ifc: 'Inside front cover', title: 'Title page', blank: 'Pattern', letter: 'Letter from the artist', ins4: 'Pattern', ibc: 'Inside back cover', bc: 'Back cover' };
  // What a front or back cover can be on Edit page, besides the usual one, each with its own steps.
  const INDD = 'Formatted for InDesign', COVERS = [
    { id: 'wraparound', name: 'Wraparound cover', short: 'Wrap', items: ['Series logo', 'Issue number', 'Art across the back and front', 'Your name', 'Price', INDD] },
    { id: 'variant', name: 'Variant cover', short: 'Variant', items: ['Series logo', 'Issue number', 'Variant art', "Cover artist's name", 'Price', INDD] },
    { id: 'sketchcover', name: 'Sketch cover', short: 'Sketch', items: ['Series logo', 'Issue number', 'Blank space to draw in', 'Price', INDD] }];
  // The short form, for a tile too small for the whole name: Inside front, Title, Letter, Comp 1. A page still called
  // what its type is called uses the type's own short name. Any other name keeps its first two words, up to a small
  // word like of or from, without cover or page at the end. A long word gets cut.
  const SMALL = /^(a|an|the|of|from|to|and|&|for|with|in|on|by|or|at)$/i;
  function shortOf(P, name, type) {
    const t = type && COVERS.concat(P.ptypes || []).find(x => x && x.id === type);
    if (t && t.short && low(t.name) === low(name)) return cap(String(t.short));
    let w = String(name).trim().split(/\s+/);
    while (w.length > 1 && SMALL.test(w[0])) w.shift();
    const stop = w.findIndex((x, i) => i && SMALL.test(x));
    if (stop > 0) w = w.slice(0, stop);
    while (w.length > 1 && /^(cover|page)$/i.test(w[w.length - 1])) w.pop();
    return cap(w.slice(0, 2).map(x => (x.length > 7 ? x.slice(0, 6) : x)).join(' '));
  }
  // Every page around the story in book order, by id: { name, short }. An issue with no insert still names its insert
  // pages, in case something asks, but only the pages in the book count toward the numbers.
  function names(P, iss) {
    const out = new Map(), rows = [], ins = iss.inserts !== false;
    const wrap = id => {
      const t = (P.extras || []).find(x => x && x.id === id), e = iss.ex && iss.ex[id], ov = e && e.ov;
      rows.push({ id, name: String((ov ? ov.name : t && t.name) || USUAL[id]).trim(), type: ov ? ov.type : '', off: !ins && INSERTS.includes(id) });
    };
    const xp = place => (Array.isArray(iss.xp) ? iss.xp : []).forEach(x => { if (x && x.id && (x.place === 'before') === (place === 'before')) rows.push({ id: x.id, name: String(x.name || 'Extra page').trim(), type: x.type }); });
    FRONT.forEach(wrap); xp('before'); xp('after'); BACK.forEach(wrap);
    rows.forEach(r => {
      const same = r.off ? [] : rows.filter(x => !x.off && low(x.name) === low(r.name)), n = same.length > 1 ? ` ${same.indexOf(r) + 1}` : '';
      out.set(r.id, { name: r.name + n, short: shortOf(P, r.name, r.type) + n });
    });
    return out;
  }
  // A page's name in the middle of a sentence: the front cover, but Pattern 1 and Aereth Abilities stay as they are.
  const said = name => (name !== 'Pattern' && (name === 'Opening page' || Object.values(USUAL).concat(COVERS.map(c => c.name)).includes(name)) ? 'the ' + name.toLowerCase() : name);

  /* ---- page sizes ----
     The size of a finished page after trimming lives in the tracker's data as two strings of inches, trimW and trimH,
     the way a ruler says them. The sizes the tracker offers, width first. */
  const SIZES = [['US comic', '6 5/8', '10 1/4'], ['Graphic novel', '6', '9'], ['Digest', '5 1/2', '8 1/2'], ['Manga', '5', '7 1/2'], ['Mini comic', '4 1/4', '5 1/2'], ['Golden Age comic', '7 3/4', '10 1/2'], ['Magazine', '8 1/2', '11'], ['European album', '8 1/4', '11 11/16']];
  // 6 5/8, 6.625 and 6 5/8 in are all 6.625. Anything else is 0.
  function inches(t) {
    const m = String(t || '').trim().replace(/\s*(in|inch|inches|["\u201d\u2033])\.?$/i, '').match(/^(\d+(?:\.\d+)?)?(?:[\s-]*(\d+)\/(\d+))?$/);
    if (!m || (!m[1] && !m[2]) || (m[3] && !+m[3])) return 0;
    return (+m[1] || 0) + (m[2] ? +m[2] / +m[3] : 0);
  }
  // 6.625 as 6 5/8.
  function inchSay(v) { let n = Math.round(v * 16), d = 16; const w = Math.floor(n / d); n -= w * d; while (n && n % 2 === 0) { n /= 2; d /= 2; } return [w || !n ? w : '', n ? `${n}/${d}` : ''].filter(x => x !== '').join(' '); }
  const sizeSay = (w, h) => `${inchSay(w)} × ${inchSay(h)}`;
  // A project's page size in inches, or null when it has none, or one no page could be.
  function sizeOf(P) {
    const w = inches(P && P.trimW), h = inches(P && P.trimH);
    return w >= 1 && h >= 1 && w <= 24 && h <= 24 && h / w <= 3 && w / h <= 3 ? { w, h } : null;
  }
  // Which size in the list a project uses, or -1.
  const sizeAt = P => SIZES.findIndex(s => Math.abs(inches(s[1]) - inches(P.trimW)) < 0.001 && Math.abs(inches(s[2]) - inches(P.trimH)) < 0.001);

  /* ---- switching between the two apps ----
     On the iPad's Home Screen one app can't open the other, and neither can see what the other saved. So a Switch button
     leaves a note in the private thumbthumb repo, next to the sends: which app you're going to, and the address of the
     page you're on. The app you switch to looks for it when it comes to the front, and opens that page. A note works
     once, for ten minutes, on the same kind of device. */
  const NOTE = 'https://api.github.com/repos/thecrucibleborn/thumbthumb/contents/sends/switch.json', TOOK = 'crucibleborn-switched';
  const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  const isHomeApp = () => !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
  const key = () => ls('crucibleborn-progress-v1-github-key') || '';
  function deviceKind() {
    const ua = navigator.userAgent || '';
    return /iPad|Macintosh.*Mobile/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android device' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows computer' : 'computer';
  }
  // GitHub's name for the note as it is now. Saving over a file takes it, so knowing it ahead of time saves a trip.
  let sha = null;
  const ask = o => fetch(NOTE, Object.assign({ cache: 'no-store' }, o, { headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: 'Bearer ' + key(), 'Content-Type': 'application/json' } }));
  async function readNote() {
    const r = await ask({});
    if (r.status === 404) { sha = ''; return null; }
    if (!r.ok) return null;
    const j = await r.json();
    sha = j.sha || '';
    try { return JSON.parse(atob(String(j.content || '').replace(/\s/g, ''))); } catch (e) { return null; }
  }
  // Leaves the note. to is 'tracker' or 'thumbthumb', and go is the address there, from the # on. keepalive lets it
  // finish after the app goes to the back.
  async function leave(to, go) {
    const body = () => JSON.stringify(Object.assign({ message: `Switching to ${to === 'tracker' ? 'the tracker' : 'ThumbThumb'}`, content: btoa(JSON.stringify({ v: 1, to, go, at: Date.now(), dev: deviceKind() })) }, sha ? { sha } : {}));
    try {
      if (sha === null) await readNote();
      let r = await ask({ method: 'PUT', keepalive: true, body: body() });
      if (r.status === 409 || r.status === 422) { await readNote(); r = await ask({ method: 'PUT', keepalive: true, body: body() }); }
      if (!r.ok) return false;
      sha = ((await r.json()).content || {}).sha || null;
      return true;
    } catch (e) { return false; }
  }
  // Looks for a note to this app, a few times, since the other app may still be sending it. Touching the screen first
  // calls it off, so the page never changes under your hand.
  let looking = false;
  async function arrive(me, open) {
    if (looking || !isHomeApp() || !key()) return;
    looking = true;
    let hands = false;
    const touch = () => { hands = true; };
    window.addEventListener('pointerdown', touch, true); window.addEventListener('keydown', touch, true);
    try {
      for (const wait of [0, 1200, 2500]) {
        if (wait) await new Promise(r => setTimeout(r, wait));
        if (hands || document.hidden) break;
        const n = await readNote().catch(() => null);
        if (!n || n.v !== 1 || n.to !== me || n.dev !== deviceKind() || !/^#\/p\/[^\s"'<>]+$/.test(n.go || '') || Date.now() - n.at > 600000 || String(n.at) === ls(TOOK)) continue;
        ls(TOOK, String(n.at));
        if (!hands) open(n.go);
        break;
      }
    } finally { looking = false; window.removeEventListener('pointerdown', touch, true); window.removeEventListener('keydown', touch, true); }
  }
  return { FRONT, BACK, INSERTS, COVERS, names, said, SIZES, inches, inchSay, sizeSay, sizeOf, sizeAt, isHomeApp, deviceKind, key, leave, arrive };
})();
