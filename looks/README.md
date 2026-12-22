# Looks and icon sets

What both apps can wear, picked in Settings under Look and icons. Nothing here moves a button or changes a word.

## How it works

- `list.mjs` has every look and icon set, in the order Settings shows them, with the names Zach gave them.
- `skin.js` runs in both apps. It puts the look on before the page draws, redraws the icons, and draws the two lists in
  Settings. The pick lives in `localStorage` under `crucibleborn-skin`, so it stays on that device. A device
  where nobody has picked wears `START`, which is YOUTOPIA. With CLASSIC and its own icons it does nothing.
- Each look is one file: `a` B&W, `b` RISA, `c` ADULT WOMAN, `g` GIRLY GIRL, `g2` SWEET BEAUTIFUL ANGEL, `g3` YOUTOPIA,
  `g4` BOI POP, `h` RPG, `i` MULTI-PASS. `kit.mjs` holds the rules they share, and `fan.mjs` is the page `g`, `g2` and
  `g3` are made from.
- `icons/` has the packed icon sets. The files ending in `_b` are the same set in RISA's two inks.
- `img/` and `fonts/` go inside the look files when they get built. `fonts/LICENSES.txt` goes along to the site.
- `build.mjs` writes `dist/looks/`, and the main `build.mjs` runs it. On `main` it goes in `looks/`, next to
  `progress/` and `thumbthumb/`. Every file is asked for with its own `?v=`, so a change shows up right away.

## Adding things

1. A new pet: add it to `SETS`, `PET`, `TH` and `head()` in `draw/pets.py`, run `python3 draw/pack.py`, and add a line
   to `SETS` in `list.mjs`.
2. A new look: copy the closest one, change its colors, and add a line to `LOOKS` in `list.mjs`.
3. The small pictures in Settings come from `draw/picks.mjs`. Every page in them has to stay blank, since this repo is
   public.
4. The pop star in BOI POP is `draw/popstar.py`, run from `draw/`. It draws with `draw/doll.py`, a small doll maker that
   takes soft shapes and turns them into pixels with a few flat tones and one pixel outlines. The bunnies in
   `draw/night.py` use it too.

A new control in either app needs a look at all ten. `h` is dark, so it finds every pale box in the apps' CSS by itself
(`pale()` in `kit.mjs`), but its text still needs a check. Anything with an on, picked, warning or saving state has to
show it in every look: `states()` in `kit.mjs` holds those rules, and `tests/test75.mjs` checks them along with the
picking.
