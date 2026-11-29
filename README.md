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
  test that saved progress from earlier versions still loads.

## Publishing a change

1. Edit `src/app.html`.
2. Run `node build.mjs`.
3. Copy `dist/index.html` (and the icons and manifest if they changed) into
   the `progress/` folder on `main`, then push `main`.
