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
  to `test25.mjs` also read `fixtures/issue3-script.txt` and snapshots of
  real saves (`old/her-data-1204a.json`, `-1204b`, `-1204c` and
  `old/her-data-1205.json`). Those hold an unpublished script, so they are left
  out of this branch on purpose. Any script in the same format works in their
  place.
- `guide/` builds the print guide page at
  https://www.thecrucibleborn.com/print-guide/ (on `main` in `print-guide/`).

## Publishing a change

1. Edit `src/app.html`.
2. Run `node build.mjs`.
3. Copy `dist/index.html` (and the icons and manifest if they changed) into
   the `progress/` folder on `main`, then push `main`.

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
  the word CLEAR. Stage checks, hours and pictures stay unless switched on.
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
