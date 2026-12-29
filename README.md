# Progress tracker source

This branch holds the source for the progress tracker at
https://www.thecrucibleborn.com/progress/. The live site doesn't use this
branch. GitHub Pages builds from `main`, and the tracker's saved progress lives
on the `tracker-data` branch.

## What's here

- `src/app.html` is the whole app: HTML, CSS and JavaScript in one file. The
  spot where the font goes is marked `__FONT__`.
- `build.mjs` builds `dist/`. It puts the Fredoka font into the page, draws the
  home-screen icons and writes the web app manifest. It needs Node and the
  `sharp` package.
- `fonts/` has the Fredoka variable font (SIL Open Font License, see
  `fonts/LICENSE-Fredoka.txt`).
- `tests/` has the Playwright checks used while building it. They expect the
  built page served on `localhost:8765`, and older copies in `old/` are used to
  test that saved progress from earlier versions still loads. `test22.mjs`
  to `test26.mjs` also read `fixtures/issue3-script.txt` and snapshots of
  real saves (`old/her-data-1204a.json`, `-1204b`, `-1204c`,
  `old/her-data-1205.json` and `old/her-data-1205b.json`). Those hold an
  unpublished script, so they are left out of this branch on purpose. Any
  script in the same format works in their place. `test27.mjs` to
  `test86.mjs` make up their own data, so they run without them.
  `.gitignore` lists those private files, so copying them in for a test run
  can't sweep them into a commit.
- `guide/` builds the print guide page at
  https://www.thecrucibleborn.com/print-guide/ (on `main` in `print-guide/`).
- `thumbthumb/app.html` is ThumbThumb, the pacing board, at
  https://www.thecrucibleborn.com/thumbthumb/. `build.mjs` builds it into
  `dist/thumbthumb/` with the same font. It used to be called Thumby, at
  `thumby/`. The build also writes `dist/thumby/`, a page that forwards to the
  new address (keeping the issue in the link) and a service worker that clears
  the old offline copy.
- `shared/both.js` is what both apps have to agree on: what each cover, insert and
  extras page is called (whole and short), the kinds of cover, the page sizes, and the note one Home
  Screen app leaves for the other when you switch. `build.mjs` puts it into both
  pages where they say `__BOTH__`.
- `looks/` has the looks, color ways and icon sets both apps can wear, picked in
  Settings under Look and icons. Its own README covers how they work and how to add one.

## Publishing a change

1. Edit `src/app.html`.
2. Run `node build.mjs`.
3. Run `bash publish.sh ../a/clone/of/main "What changed"`. It copies
   `dist/` into `progress/` and `thumbthumb/`, makes `looks/` match
   `dist/looks/`, checks all of it and pushes `main` once. Both apps load their
   looks from there, so the pages and `looks/` always go up together.
   The forwarding page in `dist/thumby/` goes into `thumby/` by hand and rarely
   changes. If the Pages run says "try again later", wait a couple of minutes
   and rerun it.

## The print guide page

The page on `main` at `print-guide/index.html` is plain HTML, so small fixes
can go straight into that file. To rebuild it from the Claude doc it started
as:

1. Save the doc's XML (the docs connector's read) to `/tmp/guide.xml`.
2. Run `python3 guide/convert.py`. It skips suggestions nobody has accepted,
   turns the cutting diagram into a drawing (from `guide/embed.json`) and
   writes `body.html`.
3. Run `python3 guide/build_page.py`. It groups the steps into boxes that
   open and close (the groups are listed in the script) and puts them in the
   page from `guide/template.html`, writing `index.html`.
4. Copy `index.html` into `print-guide/` on `main`, with `fredoka.woff2` and
   `LICENSE-Fredoka.txt` next to it.


## How it fits together

- Two apps, one file each. The tracker is `src/app.html` (about 6,700 lines)
  and ThumbThumb is `thumbthumb/app.html` (about 9,300). Each is HTML, CSS
  and JavaScript in one file with no framework.
- Tracker data lives in `progress.json` on the public `tracker-data` branch.
  `SCHEMA` in `src/app.html` is 23. Bump it whenever the shape of the data
  changes, so an older copy left open somewhere reloads.
- ThumbThumb boards live in the browser's IndexedDB (`thumby` database, kept
  under the old name) and sync through the private repo
  `thecrucibleborn/thumbthumb` (`boards/crucibleborn/issue-N.json` plus the
  pictures). After a sync ThumbThumb also puts a picture of each changed page
  there, covers and extras included, in `pages/`, and the tracker shows those on its tiles, cards and Home.
  Her unpublished art never goes in the public repo.
- ThumbThumb reads the tracker's copy (same site, same localStorage, or GitHub)
  and writes to it only through Send, which shows a preview first. In a browser
  Send opens the tracker in a hidden frame and shows what changed itself. From
  the Home Screen it goes through `sends/` in the private repo. Tiles point at
  tracker pages by page `id`.
- The GitHub key and the Google Doc link stay in each browser's localStorage,
  never in code or in `progress.json`. The tracker uses `crucibleborn-progress-v1`
  and keys starting with it. ThumbThumb's keys all start with `thumbthumb-`.
  The look both apps wear is in `crucibleborn-skin`.
- Every control in both apps explains itself on hover or hold (`title`), in
  one short sentence, with its key and what fingers can do instead in
  parentheses. A second one is only for something you can't undo. A paragraph
  on a screen is two sentences at most, and `moreP` folds the rest under More.
  `test85.mjs` checks ThumbThumb and `test86.mjs` the tracker.
- Touch screens get bigger targets in the `@media (pointer:coarse)` blocks.
  The upright iPad block has to stay last in the CSS.
- `window.__thumbthumb` exposes a few helpers the tests use (`sendPlan` and
  others). Search for it before adding a new one.

## Testing

1. `node build.mjs`, then serve `dist/` on port 8765
   (`python3 -m http.server 8765` from `dist/`).
2. Run the Playwright scripts in `tests/` with Node. The newest is
   `test86.mjs`. Run 27 to 86 before publishing, and go by the exit code: a
   test that crashes halfway never prints FAIL. Check the iPad held sideways,
   a phone and a computer with her real pages before pushing to `main`.
3. Private snapshots and her script (see What's here) stay out of git.
   `.gitignore` covers them.
4. `tests/bench/` opens both apps with her real board, read from clones that
   stay outside this repo. `live.mjs` photographs any screen in any look or
   color way and finds text that's hard to read, scrolling down through
   everything if you ask, and icons that have gone missing (how to use it is
   at the top of the file), and `run.sh 27 86` runs the tests. `HOME(IPAD)` opens an app the way it runs from the Home Screen,
   and `FRESH(IPAD)` and `OFF(IPAD)` on a device that never opened it before, with internet and without. It loads `tests/classic.mjs` first,
   which has a device with nothing saved start in CLASSIC, because the older
   tests check CLASSIC's colors and drawings and the apps now start in YOUTOPIA.
   `safari.py` brings a PDF into ThumbThumb in Safari's engine, since she works on an iPad and Chrome opens big
   pictures in a way Safari can't. `both.py` runs a Send, the way to the tracker and back, and the Home Screen
   switch in that engine too.
5. GitHub runs 27 and up by itself on every push here (`.github/workflows/tests.yml`), in about 9 minutes. Push,
   check the run passed, then publish. It uses made-up data and can't see her pages, so the bench still matters.
   Tests can't write to a folder that only exists in one workspace. Use `/tmp`.
6. After publishing, open the live site and use the new thing there once.

## Finding more

`NOTES.md` has the long notes, version by version and phase by phase: data
fields, keys, which test covers what, and why things work the way they do.
Search it for the name you need instead of reading it all. Git history and
the plan doc's Done and live tab cover the rest.

## Picking this up in a new chat

Start from the handoff doc, ThumbThumb and the tracker: starting a new chat
(https://claude.ai/artifact/NwD5edCrA6LLXNCCyyEFVD). It has the goal, her
rules, what went wrong before and what's next. The plan doc is
https://claude.ai/artifact/HvUP9srFF8JkBg8XpofP2A: its Start here tab says
where everything is, and the Waiting on you tab has the rows to build.
