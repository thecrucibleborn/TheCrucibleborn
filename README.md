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
  script in the same format works in their place. `test27.mjs` makes up its
  own data, so it runs without them.
- `guide/` builds the print guide page at
  https://www.thecrucibleborn.com/print-guide/ (on `main` in `print-guide/`).

## Publishing a change

1. Edit `src/app.html`.
2. Run `node build.mjs`.
3. Copy `dist/index.html` and `dist/sw.js` (and the icons and manifest if
   they changed) into the `progress/` folder on `main`, then push `main`.
   If the Pages run says "try again later", wait a couple of minutes and
   rerun it.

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

## Notes on how it works

- Saved progress syncs to `progress.json` on `tracker-data`, and pictures go
  on `tracker-pictures`. Both branches are public like the rest of the repo.
- Page scripts sync with the progress. The tracker hides them from visitors,
  but they can be read on GitHub.
- The whole-script paste lives on the Script tab of Story. It splits a
  script at lines like `PAGE 5` or `PAGE 16 & 17` and counts lines that start
  with `P1`, `P2.5` and so on as panels. Above the first page line, lines like
  `Page 20: ...` go into that page's Notes, a line like `CHAPTER 3` is checked
  against the issue, and the rest is left out.
- Clear this page and Clear this issue let you pick what goes, then ask for
  the word CLEAR. Since version 16 every switch starts on. Clearing an issue
  can also take its story pages (the count goes to 0), its extras, the cover
  and insert progress, the checklist and to-dos. The title, paper colors,
  copies and target date always stay.
- Delete this page (story and extras pages) asks for the word DELETE. Later
  story pages move up, and `scriptIns` and the pace log move with them.
- After the first paste, the whole script is kept on the issue (`script`),
  shown in a box that scrolls and edits like notes. `scriptSplit` is a
  fingerprint of the text the pages were last updated from, and `scriptIns`
  remembers which notes the script put in, so updating the pages swaps them
  instead of adding them twice.
- Past 1 MB, GitHub leaves the file content out of the API answer, so the
  tracker asks the API again for the raw file (`test24.mjs` checks this).
- Go back in time lists the commits that touched `progress.json` on
  `tracker-data` and opens one with the raw media type. It can bring back an
  issue's stage checks or the whole issue.
- `build.mjs` also writes `sw.js`, a network-first service worker that keeps
  a copy of the tracker for opening without signal. Publish it next to
  `index.html` in `progress/`.
- Pages and sheets (Print tab) has counters for story and extras pages. When
  the story count changes, blank extras get added or taken away so every
  sheet stays full (`fillXp`). A blank extra is still its starting kind and
  name with nothing checked, written or timed. `iss.fill === false` turns
  this off for an issue.
- Checkpoints are saves with a name. `state.checkpoints` keeps the name, time
  and commit id, and the commit message starts with `Checkpoint:`. Saving to
  GitHub waits 15 seconds after the last change (or a minute while busy), and
  hiding the tracker saves right away.
- Find opens from the magnifier in the issue header and looks through page
  scripts and page notes.
- Page turns (a tab in Story): story paper page 1 is a right-hand page, so
  even places on the story paper are left-hand pages. `p.big` marks a big
  moment.
- `P.wordLimit` flags wordy pages in the lettering bars (0 is off), and
  `p.nowc` lets one page opt out. Use 150 and Use 210 under the box set it
  in one tap, each next to the rule of thumb it comes from (`WORD_TIPS`).
- Version 16 added the Spot blacks stage to older projects, after Inks. It
  can be turned off in Settings. Version 16 also added a Step-back check
  stage, and version 17 takes it back out, along with its checks, Not needed
  marks and logged steps (`GONE_STAGES_17`).
- Touch-up words can change. Tapping the words on a page changes them on that
  page or panel only (the box still checks it off). Rename, in the Checklist
  tab's Touch-ups card, changes every page in the issue, or every issue with
  its switch on. Finished touch-ups can be renamed there too. Two touch-ups
  on one page or panel that end up with the same words and the same check
  become one (`fxDedupe`). The new words take the old ones' place in the
  device's recent list (`-fxrecent`), and suggestions only list words some
  page still uses, so old wording drops out once nothing uses it.

## Picking this up in a new chat

The tracker grew over a long chat. To carry on somewhere fresh:

- Code: this branch. Clone `thecrucibleborn/TheCrucibleborn`, check out
  `tracker-source`, and build with `node build.mjs`.
- Live data: `progress.json` on `tracker-data`. Read it before changing how
  data is stored, and bump `SCHEMA` in `src/app.html` when the shape changes
  (older copies reload when they see newer data).
- Tests: run them against `dist/` served on port 8765. Snapshots of real
  saves and the Issue 3 script are private and not in the repo.
- Writing in the app and in replies: plain, friendly sentences with varied
  rhythm, no em or en dashes, no stock AI phrasing. Multi-part replies get
  numbered items.
- Never publish scripts or data snapshots to this branch. The GitHub key
  stays in the browser's localStorage only.
- Next up after version 17: the pacing board, planned in her Claude doc
  "Next up: the pacing board and small tracker fixes"
  (https://claude.ai/artifact/Xx6GT2sZSvUx86Q4bXPRgv). Version 17 did the
  three small fixes in that doc.
- Still open: a reorganization plan for the whole app (proposed, waiting on a
  yes), plus two ideas parked for later: importing crit notes and an ashcan
  feedback tally.
