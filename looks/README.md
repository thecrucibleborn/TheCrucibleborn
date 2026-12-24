# Looks and icon sets

What both apps can wear, picked in Settings under Look and icons. Nothing here moves a button or changes a word.

## How it works

- `list.mjs` has every look and icon set, in the order Settings shows them, with the names Zach gave them.
- `skin.js` runs in both apps. It puts the look on before the page draws, redraws the icons, and draws the three lists
  in Settings. The pick lives in `localStorage` under `crucibleborn-skin`, so it stays on that device. A device
  where nobody has picked wears `START`, which is YOUTOPIA. With CLASSIC and its own icons it does nothing.
- Each look is one file: `a` B&W, `b` RISA, `c` ADULT WOMAN, `g` GIRLY GIRL, `g2` SWEET BEAUTIFUL ANGEL, `g3` YOUTOPIA,
  `g4` BOI POP, `h` RPG, `i` MULTI-PASS. `kit.mjs` holds the rules they share, and `fan.mjs` is the page `g`, `g2` and
  `g3` are made from.
- `ways.mjs` has more color ways for each of the nine, and the colors a look came with count as its first. Most have two
  more, and YOUTOPIA has three. The build writes them next to the look, as `g3-2.js` and `g3-3.js`. The pick remembers
  one for each look (`way`).
- `icons/` has the packed icon sets. The files ending in `_b` are the same set in RISA's two inks.
- `img/` and `fonts/` go inside the look files when they get built. `fonts/LICENSES.txt` goes along to the site.
- `build.mjs` writes `dist/looks/`, and the main `build.mjs` runs it. On `main` it goes in `looks/`, next to
  `progress/` and `thumbthumb/`. Every file is asked for with its own `?v=`, so a change shows up right away.

## Color ways

1. A color way is the look's own file with every color turned: `turner()` in `ways.mjs` moves a range of hues and leaves
   how light each color is alone, so words stay as easy to read. Rules can also darken or lighten a range, and exact colors
   can be swapped one for one.
2. Colors that tell you something (saved, saving, stuck, off, a warning) are in `FIXED` and never turn. Her pages, her
   marks and her stage colors aren't part of a look, so nothing touches them either.
3. Pictures get turned too. A picture named in `keep` stays as it is, and one with a file like `img/meadow-2.png` uses
   that instead. `draw/sky.py`, `draw/skyline.py` and `draw/scenery.py` draw theirs when you add 2 or 3
   (`python3 sky.py 3`, and 4 for the pink field), and `draw/header.py`, `draw/counter.py` and `draw/daisies.py` draw
   them all at once.
4. A color way can start from another set of colors than the look's own. YOUTOPIA is pink, but Sunset and Night turn its
   green ones, so they say `base: 'green'` and the build asks `make('green')` in `g3.mjs` for them.
5. RISA's icons are packed in its two inks, so the build packs every set again for each new pair (`PAIRS`).
6. Look at every screen of a new one with `tests/bench/live.mjs` (`look=g3-2`), scrolling down through Settings and a
   page's card. White boxes that belong to the apps don't turn, and on a dark page that hides white words. Then run its
   `/icons`, since an icon can vanish the same way and the audit only reads words.

## Adding things

1. A new pet: add it to `SETS`, `PET`, `TH` and `head()` in `draw/pets.py`, run `python3 draw/pack.py`, and add a line
   to `SETS` in `list.mjs`. A new drawing for every set: add its name to `NAMES` there, draw it in `make()` in
   `pets.py`, `party.py` and `bots.py`, pack, and name the app's own icon in `SKIN.names`.
2. A new look: copy the closest one, change its colors, add a line to `LOOKS` in `list.mjs`, and give it two more color
   ways in `ways.mjs`. If a picture has to stay put while the page scrolls, make it a fixed `body::before` the way `g3.mjs`,
   `g4.mjs` and `i.mjs` do, because iPads ignore `background-attachment: fixed`.
3. The small pictures in Settings come from `draw/picks.mjs`. Every page in them has to stay blank, since this repo is
   public.
4. The pop star in BOI POP is `draw/popstar.py`, run from `draw/`. It draws with `draw/doll.py`, a small doll maker that
   takes soft shapes and turns them into pixels with a few flat tones and one pixel outlines. The bunnies in
   `draw/night.py` use it too.
5. YOUTOPIA's small font is DotGothic16 made wider and heavier by `draw/dot.py`. It needs `fonttools`, `brotli` and
   `skia-pathops` from pip, and only has to run again when the font should change.

A new control in either app needs a look at all ten, and at Negative, which is B&W with its paper gone black. `h` is dark, so it finds every pale box in the apps' CSS by itself
(`pale()` in `kit.mjs`), but its text still needs a check. Anything with an on, picked, warning or saving state has to
show it in every look: `states()` in `kit.mjs` holds those rules, and `tests/test75.mjs` checks them in every
color way along with the picking. `tests/test77.mjs` covers picking a color way.
