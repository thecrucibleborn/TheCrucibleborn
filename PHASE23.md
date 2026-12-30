# Phase 23, stopped before publishing (December 29, 2026)

This branch (phase-23) has all of rows 203 to 209 and small things 1 and 9,
built. Nothing here is live. Delete this file when the phase is published.

What she picked
1. The mark is called Perfect, with "Page needs no editing." under it, and its
   sign is a white check with a black outline.
2. The lock is in Move this page on the Layout tab: Lock it here, Unlock it. A
   locked page shows a padlock by its number and green lines.
3. At a lock, the spot stays open and says Page needed. One page too many in
   front, and the page right before the lock goes after it.
4. When both devices changed the same thing: a pick for each thing. Writing can
   keep both, and a long list has one button for a whole device.
5. Rearrange on the phone sits with the panel tools, with its name on it.
6. She skipped how the last rounds went on her iPad, so keep that ask list.

Tested
- test89 (new) passes, 102 checks. Tests 27 to 58, 74, 76, 78, 80, 82, 83 and 88
  pass with their old checks updated. 59 to 73, 75, 77, 79 and 81 passed too.
- tests/bench/phase23/fuzz.mjs (two devices) and locks.mjs (random moves) found
  nothing. They read her data from outside the repo; keep it there.
- The lock was checked close up in all ten looks. The rest was only looked at
  in YOUTOPIA.

Left to do
1. Run 84 to 87. 85 and 86 check button titles and 87 checks for doubled code.
2. Run test75 and the bench audit with all=1 and /icons, and both.py.
3. Look at the new parts in all ten looks and Negative, on the iPad sideways, a
   phone and a computer: the Key's Locked entry, Undo the send at the top of
   Send, the card for two devices, the zoom column and Rearrange.
4. Open both apps as a visitor with no key (test80 shows how).
5. Update README (SCHEMA is 24, board schema 2, kept/ and sends/back-*.json) and
   NOTES.md. Then put this on tracker-source, let GitHub run the tests, publish.
6. Plan doc: Done and live, Waiting on you, Start here. Handoff doc too.

Watch for
- A tab's Undo is in sessionStorage. Page ids are unique, and twins() in
  together() pairs up blank pages that both devices added.
- change()'s third argument is the page that must stay where it was put.
- White and black in icons are named colors so the looks leave them alone.
- Published, a device still on the old version can't read the newer data until
  it reloads.

Tell her at the end
- Page 10 of Issue 1 was the only page marked Perfect, and it's unlocked now.
- Perfect is still in Marks for Page Placement, though it now means no editing.
- Take it off still has a trash can. The tray from Off the board may fit better.

Then phase 24, a page's card in the tracker: rows 210 to 218 and small things 2
and 3. Row 214's pink is for YOUTOPIA, with a fitting color in each other look.
Ask first: how many touch-up colors and what each means, which pink, where the
notes icon shows, and the Take it off icon.
