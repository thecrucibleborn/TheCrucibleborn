# Notes on how it works

The long notes, written as each version and phase went in, oldest first. Later
notes can change what earlier ones say, so the last mention of a thing wins.
Don't read this top to bottom: search it for the name, key or field you need
(`grep -n "it.vk" NOTES.md`). The short version is in README.md.

- Saved progress syncs to `progress.json` on `tracker-data`, and pictures go
  on `tracker-pictures`. Both branches are public like the rest of the repo.
- Page scripts sync with the progress. The tracker hides them from visitors,
  but they can be read on GitHub.
- An issue has four tabs: Pages, Script, Print and Checklist (visitors don't
  get Script). Pages starts with Open in ThumbThumb, then Story (Pages and
  Panels views), Cover and extras, and For the whole issue (Catch up, Go back
  in time, Clear this issue). Version 19 moved the script out of Story into
  its own tab and took out the Page turns view. The Paper screen became
  Colors by issue at the bottom of the Issues screen (its old address still
  opens it there), and Settings come in three groups: This comic, All your
  comics (settings that sync, plus backup and start over) and This device
  (the GitHub key; it comes first on a device that isn't connected).
- The whole-script paste lives on the issue's Script tab. It splits a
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
- Story paper page 1 is a right-hand page, so even places on the story paper
  are left-hand pages (`pageSide`). `p.big` used to mark a big moment. Round
  four took the switch out of both apps: the tracker keeps old values in its
  data, and ThumbThumb reads them as pages that want a left-hand page.
- Not needed on this page (`p.sk`) is a twirl inside a page's Stages since
  version 19.
- The Google Doc link (version 19): an Apps Script web app reads her Google
  Doc and answers a plain GET with `{ name, read, tabs: [{ id, title, text }] }`.
  The setup steps are in her Claude doc "Linking the master script to the
  tracker" (https://claude.ai/artifact/17iNkPgiKDfZrJvt1xNhNs). The link and
  which tab goes with which issue are kept in localStorage
  (`crucibleborn-progress-v1-gdoc`), never in `progress.json`, since anyone
  with the link can read the script. Tabs get matched to issues by a number in
  their name (Chapter 3, Ch. 3, Issue 3, 3) or by a CHAPTER line near the top,
  only when exactly one tab fits. The doc gets read when an issue opens (at
  most every two minutes), when the Script tab opens or the tracker comes back
  into view (if the last read is 15 seconds old), and on Check again. The
  Google Doc card on the Script tab shows the same preview as the paste, and
  Update the pages copies the tab into `iss.script` and updates the pages.
  "Has changes" means updating would change something on the pages. The
  Script tab gets a yellow dot then. `test30.mjs` covers it.
- Version 19 changes no data, but `SCHEMA` went up to 19 so an older copy left
  open somewhere reloads into the new layout.
- `P.wordLimit` flags wordy pages in the lettering bars (0 is off), and
  `p.nowc` lets one page opt out. Use 150 and Use 210 under the box set it
  in one tap, each next to the rule of thumb it comes from (`WORD_TIPS`).
- Version 16 added the Spot blacks stage to older projects, after Inks. It
  can be turned off in Settings. Version 16 also added a Step-back check
  stage, and version 17 takes it back out, along with its checks, Not needed
  marks and logged steps (`GONE_STAGES_17`).
- Version 18 gives every story page an `id` that moves with it. Pages saved
  before that get `g<issue id>-<place>` (so `g4wv5uyr-3` is the third page of
  that issue), the same on every device. New pages get `g` plus a random id.
  ThumbThumb makes old ids the same way, so both agree before the tracker
  saves.
- The whole-script paste also takes `PG 5` as a page line, and the Script tab
  has a Format key (`FORMAT_KEY`).
- ThumbThumb reads the tracker's copy in this browser (same site, same
  localStorage) and the copy on GitHub, and uses whichever has the newer
  `updatedAt`. It never writes to the tracker yet. Each issue's board saves in
  IndexedDB (`thumby` database, key `<project id>:<issue id>`; the storage
  keeps Thumby's name so boards from before the rename still open): `items` are
  story pages (`ref` is a tracker page id, `ref2` the second page of a spread,
  `plan` is splash, breath or chart for new pages) and `cut` lists tracker
  pages taken off the board, so they don't come back. Pages new in the
  tracker go on the end. The page a spread needs in front of it is worked out
  on the fly, never saved. Project files are the same board as JSON with
  `thumby: 1`. `test28.mjs` covers the ids and ThumbThumb, and that the old
  address forwards.
- ThumbThumb pictures (phase 2): Add pictures takes a PDF (read with pdf.js)
  or PNG and JPEG files, sorted by name. Each page becomes a JPEG about 1,600
  px on the long side plus a 440 px copy for the board, on white. They live in
  the `pics` store of the `thumby` IndexedDB (version 2), keyed
  `<first 20 hex of the file's SHA-256>-<page>`, so the same file again reuses
  them. Pictures go on the pages in order from a picked page (a spread takes
  one wide picture or two tall ones, `pic` and `pic2`; extra pictures become
  new pages at the end) or as new pages after a picked page (a wide picture
  becomes a spread). A page's own crop is `crop`/`crop2` (a box from 0 to 1 in
  the picture, or `'all'`); otherwise `B.crops.single` or `B.crops.spread`
  applies. The crop box keeps the trim shape (6 5/8 × 10 1/4, doubled for a
  wide spread picture). "Crop every single page like this" clears the single
  pages' own crops. The project file carries the pictures as data URLs when
  its switch is on. "Clear out pictures no board uses" checks every board on
  the device and the undo history. pdf.js is Mozilla's legacy build 6.2.108,
  kept in `thumbthumb/pdfjs/` with its license, renamed from `.mjs` to `.js`
  so GitHub Pages serves it as a script, and cached by the service worker.
  `test31.mjs` makes its own PDF and pictures.
- ThumbThumb drawing (phase 3): Draw in a picked page's bar opens the page
  editor (`#ed`). A page's drawing is `it.ed`, a list of edits in page units
  (1,000 across a page, 2,000 across a spread, 1,547 down): `pen` (color from
  the seven `PENS`, size, points), `wb` (whiteout stroke), `wr` (white box),
  `box` (panel border), `line` (panel line, snaps level or upright unless
  Shift is held) and `text` (words, `b: 1` for a balloon). `normEdits` checks
  them and `edSVG` draws them, on tiles and in flip mode too. The picture
  underneath never changes. The eraser only takes `pen` and `wb` strokes.
  The editor has its own undo while open, and closing it puts the whole
  session on the board's undo as one step. Keys: P (and B) pen, E eraser, W
  whiteout, Shift + W white box, U panel box, L panel line, T text box,
  Shift + T balloon, M box select, Shift + M point lasso, O (and V) move
  (since phase 4), H hand, Space to pan, [ and ] for size,
  Ctrl or Cmd + Z, Shift + Z, plus, minus and 0, Delete, Page Up and Page
  Down for the page before and after, Escape. Two fingers pinch and pan. Once
  a pencil has drawn, a finger moves the page instead of drawing. Tool, color
  and sizes are remembered in localStorage (`thumbthumb-editor`).
  `test32.mjs` covers it, with a pencil sent through CDP.
- ThumbThumb phase 4, on the board: five color sets and four backgrounds
  (`thumbthumb-look` in localStorage, set on `<html>` as `data-look` and
  `data-pat`; blue with diagonal lines to start then, red with Red on pink
  since phase 10), used by the editor's
  stage too. Settings (the gear at the top, `#set`) holds the cover and
  extras switches, the colors, the project file, the pictures on the device
  and Start over. A switch hides the extras pages (`B.showExtras`),
  separate from the cover switch, and hidden pages keep their place so no
  page changes sides. Outlines (page marks) are `it.st`: `keep`, `fix`,
  `move`, `cut`, `split`, `spread`, `squeeze` and `script`, shown as a
  colored ring plus a sign so color isn't the only cue. `keep` (Perfect,
  don't move) locks the page: Earlier and Later turn off, and dragging,
  Shift + arrows and cutting it out stop with a note. A picked page's bar
  has three tabs (`thumbthumb-bartab` remembers the last): Layout (moves,
  new pages, spreads, Delete), Art (versions, Draw, picture and crop) and
  Outlines (the key, tap to assign). Stars are `B.turns`, a list of keys
  like `a1>b2` for the two pages they sit between: a page turn (in the gap
  after a spread) or the two facing pages of a spread (in the middle). They
  sit on the bottom edge of the spreads; at the end of a row the turn star
  tucks into the spread's corner (`markRowEnds`). Flip through shows the
  star for the turn into the pages on screen, and it can be tapped there.
  A tile that moved away from its neighbors gets a tag like "was 4" (a link
  icon and its tracker page). `movedSet` finds them: the longest run of
  pages still in tracker order stays untagged, so pages that only shifted
  because others came in or went out in front of them don't get one. Versions: the page shows one version, and the others wait in
  `it.vers` (up to 11, each `{id, name, pic, pic2, crop, crop2, ed}`), with
  the shown one's name in `it.vn`. The version menu sits in a picked page's
  bar and in the editor's top bar (an icon with a badge on a phone).
- ThumbThumb layouts: a board shows one layout (`B.items`, `B.cut`,
  `B.turns`, named `B.ln`, id `B.lid`) and keeps up to 11 more in `B.lays`.
  The menu at the top makes a copy, makes one in the tracker's order (each
  tracker page keeps its picture, drawing, outline and versions), switches,
  renames and deletes (Delete asks). Each layout is a full copy, so its
  drawings are its own. Each layout keeps its own undo while the page is
  open (`histBy`); layout actions aren't undo steps. Crops, colors and
  switches belong to the whole board. Project files carry every layout, and
  opening one is a single undo step for the whole board (`snapFull`).
- ThumbThumb crop box: Center it, and a choice of moving both ways, side to
  side or up and down (`thumbthumb-cropaxis`). Center follows that choice.
  Shift while dragging keeps a drag to one way.
- ThumbThumb phase 4, in the editor: on screens 700 px and wider the tools
  stand in a column on the left; phones keep them at the bottom. Box select
  (M) and Point lasso (Shift + M: tap points, tap the first to close, or
  drag a loop) pick part of the page. Copy (Ctrl or Cmd + C) draws that part
  of the page, picture and drawing, onto a canvas cut to the shape, and keeps
  it as a PNG in the `pics` store with an id starting `pc`. Cut copies, then
  whites the spot out. White it out (Delete) adds a `wr` box or a `wpoly`
  shape. Paste (Ctrl or Cmd + V, or the button) adds an `img` edit
  (`{pic, x, y, w, h, r}`) on any page, in the same spot it came from (a bit
  down and over on its own page, except the first paste of a cut), and
  switches to Move: drag it, size it with the pink handle (keeps its shape),
  turn it with the white one (snaps level and upright when close, every 15
  degrees with Shift). The copy lasts for the tab (`thumbthumb-clip` in
  sessionStorage). Pieces count as in use wherever an `img` edit, a version,
  the editor's undo or the copy waiting to paste refers to them, and project
  files always carry them. `test33.mjs` covers phase 4, and `test34.mjs`
  its second round (Settings, tabs, outlines, stars, tags, layouts, crop).
- The tracker's colors and background (Settings, This device): five color
  sets (Pink, Peach, Lime, Teal, Grape) and five backgrounds (Hearts and
  stars, Checks, Waves, Confetti, Plain), a different set from ThumbThumb's.
  Kept per device in localStorage (`crucibleborn-progress-v1-look`), never
  in progress.json, so no SCHEMA change. `patArt` draws each pattern in the
  picked colors for the page and in see-through white for the header, and
  `applyLook` sets the CSS variables (`--hdr-c`, `--bg-c`, `--bg-img` and
  the rest) and the phone's theme color. Pink with hearts and stars was the
  default then, the way the tracker always looked. Phase 10 starts new
  devices on red with Red graph. `test35.mjs` covers it.
- ThumbThumb, the audit round (her answers to the 25 items in the Claude doc
  "ThumbThumb audit and cleanup plan",
  https://claude.ai/artifact/HvUP9srFF8JkBg8XpofP2A). The top has one Add
  button (a menu: a page at the end, or pictures), the issue, the layouts
  button, undo and redo, Flip through and Key. A status line counts the story
  pages, the tracker's pages, new and gone pages, needed spots, broken links
  and the pages off the board. The Key (`thumbthumb-key`, on to start)
  explains every mark, star, heart, link, tag and bar, and while it's on the
  Marks tab shows a line under each mark. Marks are still `it.st` and the tab
  is called Marks (its id stays `outlines`). Delete puts a page in Off the
  board (`B.bin`, up to 40 entries `{it, at, t}`, per layout), where Put back
  returns it where it was and Forget it drops the saved copy. Pages cut in
  older boards (`B.cut` only) come back between their tracker neighbors.
  The Layout tab has Duplicate, Copy, Cut and Paste after (Ctrl or Cmd + C,
  X and V), Delete, and Put it back for a page with a "was 4" tag. The bar
  folds down to its tabs (`thumbthumb-barfold`). The size control sits on
  the right (+, a slider and -), faded until you point at it, with its own
  lane so it never covers a page; pinching works on touch screens. Settings
  has On the board (cover, extras, and what shows on the pages:
  `thumbthumb-show` for the stage bar, dots, big moments, version tags and
  moved tags), Colors, Backup and storage, and Start over, which clears the
  whole board, every layout included (one undo step while the page is open).
  Stage bars are gray until you point at them or pick the page; clicking one
  opens that page in the tracker. The tracker answers
  `#/p/<project>/i/<issue>/pg/<page>` by opening the page's card, then puts
  the address back to the issue. A visitor without a key waits for the
  published progress to load first. The tab title names the issue and the
  layout. Notes sit above the bar, at the top in the crop box, import and
  Flip through, and at the bottom in the other panels.
- ThumbThumb links (`B.links`, per layout, each `{k: 'a>b', t: 'turn' or
  'face'}`). The Marks tab (since round two) offers a link to the page across (facing) and to
  the pages on either side of a page turn. `linkHolds` checks a link against
  the layout: facing pages sit left and right in one spread, and a page turn
  ends one spread on a right-hand page with the other starting the next.
  Links that hold show a chain at the top of the gap or between the pages,
  and linked pages move as one (`linkGroups`, `runOf`, `unitsOf`): Earlier
  and Later go as many steps as it takes (up to three) to keep their links,
  a drag lands on the nearest spot that keeps them, and new pages, pastes
  and copies never land between them. A link breaks when its pages stop
  meeting that way (usually a page going in or out before them). `change`
  compares the broken links before and after and says so in the note; broken
  links put a red broken chain on both pages, a count in the status line,
  and Fix it and Unlink in the bar. `linkFix` tries sliding the pages over by
  one, or bringing them back together, and keeps the change that moves the
  fewest pages without moving a page marked Perfect, don't move or breaking
  another link. A link waits while one of its pages is off the board.
  Joining two linked facing pages into a spread drops their link.
- ThumbThumb's picker (`#pick`, over everything, the editor too): the
  layouts button at the top and the versions button (Art tab and the
  editor's top bar) open one panel with previews (a small board for a
  layout, the page for a version), New, Rename and Delete for any of them,
  and Compare, which puts two side by side and outlines the pages that sit
  somewhere else in the other layout.
- ThumbThumb crop box: Use this crop on Every single page (or spread) or Just
  this page, in a row that stays at the bottom with Save the crop and Show
  the whole picture. The shared crop never clears a page's own crop, and a
  page with its own crop gets Go back to the shared crop. A new box starts
  at the last size used (`thumbthumb-cropw`).
- ThumbThumb editor: the tools come in four color-coded groups (Draw,
  Panels, Words, Pick and move) that fold up (`thumbthumb-edgroups`); on a
  phone they stay in one row with each group's name. A marked page shows its
  mark in the top bar (on the page itself on a phone), and the space around
  the page takes on the mark's color. Every control in ThumbThumb has a
  hover explanation. `test36.mjs` covers this round.
- ThumbThumb, round two of the audit (her 25 items of December 8, numbered
  in the reply; 21 to 23 and 25 wait for phase 5):
  - Marks: every mark has a maybe (`it.may`), drawn fainter with
    `color-mix`. Might move and Might cut became Move it and Cut it, with
    Might move and Might cut as their maybes. Only a sure Perfect locks
    (`locked`), and it gets faint green diagonal lines (`.tile.perfect`).
    How sure is remembered per device (`thumbthumb-markmay`). Links moved
    from the Layout tab to the Marks tab (`linkRowsHTML`).
  - Page turns: a big moment can be set here (`it.big`; the tracker's own
    stays read-only), and a page can want a side (`it.want`: `l`, `r` or `x`
    for either). Big moments want a left-hand page unless a side is picked
    (`wantOf`). A page on the other side shows a yellow !, one on its side
    shows an arrow, and the status line counts them (`wrongSides`).
    `change` and `setOpens` say which pages landed on the wrong side
    (`sideNews`).
  - Which side the story opens on (`B.opens`, Settings). When the story
    would start on the other side, an Opening page (`part: 'open'`) goes in
    front of page 1. It isn't in the tracker until phase 5.
  - Tiles: mark icons top right, the percent at the bottom center (`.pctg`,
    gray until the page is picked, then a link to the tracker page), stage
    dots on every page with their own switch, and no stage bar on board
    pages (Flip through keeps it). The board is a centered grid.
  - Settings is a side panel (a sheet from the bottom on a phone) so looks
    change live behind it. The covers and the inserts have their own
    switches (`showCover`, `showInserts`; the old `showWrap` maps to both).
  - On a phone the bar stops at about half the screen and the Marks tab
    scrolls inside it (`.barbody`). A picked page scrolls into sight above
    the bar (`keepSelInView`). The top bar leaves room for the iOS status
    bar on a home screen app (`--safe-t`), in both apps.
  - Picker: the first tap picks a card, the second shows it (`pick-tap`).
    Compare has one Size for both layouts (`thumbthumb-cmpsize`, container
    units), up to two spreads in a row on each side.
  - Draw is Sketch & Edit now. Pink is the eighth pen color, and the pen
    has Solid, Soft and Faint (`o` on a pen stroke, drawn see-through on
    the live layer so the joins don't darken). The Page group has Layers
    (`thumbthumb-layers`: lock and hide per kind of mark, `layerOf`;
    locked kinds can't be picked, moved, rubbed out or added to, and hidden
    ones are out of view here only) and Make it a spread, which asks left
    or right and moves the picture, crop and drawing of every version to
    that half (`edMakeSpread`, an undo step of its own in the editor). A
    spread can now have its picture on the right page only (`pic2` without
    `pic`). Dragging inside a picked shape moves it: unlocked marks inside
    move together, and the picture inside comes along as a pasted piece
    over a white cover (`edAreaReady` makes the piece when the shape
    closes, `edLiftStart`, `edLiftTo`). The move tool keeps the shape too.
    To the front and To the back reorder the picked mark (`edOrder`).
  - Covers, inserts, extras and the opening page can be drawn on, per
    layout (`B.fixed`, keyed `w:<slot>` or `x:<extra id>`, in `layCur`,
    `snapItems` and project files). Sketch & Edit steps through every page
    on the board, covers included, and drops a fixed page's record if
    nothing got drawn.
  - ThumbThumb answers `#/p/<project>/i/<issue>/pg/<page>` by picking that
    tracker page (`goToPg`), and the tracker's page card has Open in
    ThumbThumb by the screenshot (`ttPageBtn`, not for visitors).
  - `test37.mjs` covers this round. Tests 22, 23 and 25 read the private
    Issue 3 script and fail the same way on the build before this round.
- Phase 5, sending a layout to the tracker (version 20, her round-two items
  21 to 23 plus the plan's "Send this order"):
  - ThumbThumb's header has Send (`send-open`), a side panel like Settings
    (a sheet from the bottom on a phone). `sendPlan` works out the send
    from the layout's slots and the tracker's copy in localStorage: the page
    order (a spread gives two tracker pages, a ghost spot becomes a new
    blank page, a board page with no tracker page becomes a new one), the
    tracker pages off the board, update flags, big moments set here,
    screenshots and the opening page. Each part has a switch, and each page
    off the board gets Keep (the default: it goes to the end of the issue
    with a Cut flag) or Remove. The lists come in reading order (`pos`).
  - `doSend` renders each changed page at 1,400 px tall with every mark
    (`drawPageInto(g, it, 'all')`), uploads it to `tracker-pictures` as
    `<slug>-thumbthumb-<id>.jpg` with the key the tracker uses, and only
    then keeps the tracker's old screenshots of story pages as versions
    (`keepOldShots`, skipping files ThumbThumb made) and turns ghost spots
    into blank pages. A failed upload changes nothing. The package goes to
    localStorage `thumbthumb-send` (`v:1`; order of tracker ids with new
    `g...` ids, `cut` with `keep` and `old`, `art`, `big`, `pics`, `open`),
    the board saves `B.pend`, and the browser opens
    `../progress/#/p/<project>/i/<n>/send`.
  - The tracker takes the package after its first pull (`ttStart`,
    `ttApply`): it saves the checkpoint "Before ThumbThumb's <layout>",
    then `ttChange` reorders pages (the pace log and script notes follow by
    place), adds new pages and the opening page (an extras page before the
    story, made before the flags so a drawing on it gets one), sets flags
    (`p.tt`, `ex.tt`, `xp.tt`: `moved` keeps the number from before the
    first unfinished move, `new`, `art`, `cut`), big moments and pictures,
    refills extras, and writes `iss.ttSent`. Undo the send is one undo
    step. Flagged pages get a blue badge, a box on their card with Done, and
    a Pages to update card at the top of the Pages tab with Mark them all
    done. Visitors see none of it. `SCHEMA` is 20 for `tt` and `ttSent`.
  - Back in ThumbThumb, `applyPend` (first thing in `reconcile`) links new
    tracker pages to their board pages (`pend.refs`) and, once
    `I.ttSent` is this send, records what each page sent (`it.tts`: `shot`
    is the art's fingerprint, `s1`/`s2` the GitHub sha of each page's
    screenshot, `ed`/`ed2` the drawing's fingerprint per page), moves the
    opening page's drawing to `x:<extra id>` in every layout, and keeps
    `B.kept` (pages a send kept at the end, so later sends don't flag them
    again) and `B.sid` (per layout, the last send of its own the tracker
    took). A drawing counts as sent only while `I.ttSent === B.sid`, so
    after a send from another layout or going back in time, every drawing
    gets flagged again. A screenshot counts as sent only while the tracker
    still shows that sha.
  - Old screenshot files stay on GitHub now, for the send and for replacing
    or removing one in the tracker, so Undo and Go back in time still show
    them. GitHub keeps every file in the branch's history anyway, so
    deleting never saved space.
  - `test38.mjs` covers this, with the tracker served at `/progress/`
    through a Playwright route like on the live site.
- ThumbThumb, round three of the audit (her notes of December 8, evening):
  - The bar keeps one size on Layout, Art and Marks: its buttons sit in a
    body of fixed height (`#bar .barbody`, 172 px; `min(24vh, 180px)` on a
    phone) that scrolls if a page has extra rows. It sits 20 px higher off
    the bottom edge. Buttons are white and grouped (`.bbtns` rows of
    `.bset` groups): Layout has move, add and spread in one row, copy and
    delete in the next. Art says what the page has (`artNote`).
  - The Marks tab is two columns on an iPad (`.mgrid`): the marks on the
    left, How sure, Page turn (Big moment), Side (Either, Left, Right) and
    Links on the right. Labels got shorter ("Facing page 2", "Turn to
    page 4"); the hover text keeps the full explanation. On a phone the two
    columns stack. The bar is up to 840 px wide on big screens.
  - Sketch & Edit on an iPad or computer (`edWide`, 700 px and up) has a
    second column on the right (`.edright`): Pick and move, its options
    (`.edopts2`), Layers always open (`.edlaylist`) and Make it a spread.
    The left column keeps Draw, Panels and Words with the pen's options,
    and it fits an iPad held sideways (`.edopts` no longer wraps into a
    second, cut-off column). Crossing 700 px rebuilds the editor. A phone
    keeps one row of tools, the Page group and the Layers button.
  - Undo covers the side the story opens on (`opens` is in `snapItems`, and
    `setOpens` goes through `change`), and Flip through has Undo and Redo
    buttons and Ctrl or Cmd + Z, Shift + Z and Y.
  - `test39.mjs` covers this round.
- Phase 5, board sync between devices: with Sync this device on in
  ThumbThumb's Settings (`thumbthumb-sync`, per device), each issue's board
  goes to the private repo `thecrucibleborn/thumbthumb` as
  `boards/<project>/issue-<n>.json` (`{thumbthumb:1, at, device, board,
  pics}`), and every picture it uses as `pictures/<id>.<ext>`, with the same
  GitHub key the tracker keeps in localStorage. `syncCanon` drops the zoom
  and a waiting send so two copies compare equal by fingerprint. A board
  pulls when it opens, when the tab comes back and when the device is back
  online, and pushes 5 seconds after a change (`syncSoon` in `save`), never
  while Sketch & Edit is open. `thumbthumb-sync-state` keeps each board's
  last sha and fingerprint, and `thumbthumb-sync-pics` the pictures already
  up. A fresh board takes the synced one without asking; when both sides
  changed, a card at the top asks: Keep both (the other device's layouts
  come in as extra layouts, `syncMerge`), Keep this device's, or Use the
  other one. Check access saves `sync-check.txt` to prove the key can write.
  `test40.mjs` covers it with two devices and a pretend GitHub.
- Phase 5, printing: Print sits next to Send in ThumbThumb's header and
  opens a panel like Send's. Contact sheet lays the layout out in spreads
  like the board (`openings`) on Letter, Tabloid, A4 or A3, upright or
  sideways, with yes or no for page numbers, marks (the mark's color
  around the page and its name under it), how far along, the layout name
  and date, covers and inserts, and drawings. Pacing cards are 3 by 5
  inches, four to a Letter or A4 sheet, with dashed cut lines and corner
  marks, one card per page (a spread gives two), with yes or no for page
  numbers, marks, drawings, lines for notes, and covers and inserts. Each
  sheet is drawn on a canvas (`cardSheets`, `contactSheets`) and goes in a
  PDF made in the browser (`pdfFromJpegs`, one JPEG per page, no library),
  so it works offline. Choices are kept in `thumbthumb-print`.
  `test41.mjs` covers it and checks the PDFs' page counts and sizes.
- ThumbThumb, round four (her answers in the audit doc's Round four table):
  - Big moment is gone from both apps and from Send. A board item with
    `big` loads as `want: 'l'` (all a big moment did here), and the
    tracker's old `p.big` flags turn into `want: 'l'` once per board
    (`B.bigMoved`). The tracker keeps `big` in its data but has no switch;
    its page card says sides are picked in ThumbThumb's Marks tab.
  - The status line has one page count ("12 pages", or "7 pages · the
    tracker has 8"), shows Off the board only when something is there, and
    ends with What the signs mean (`.keychip`), which replaced Key in the
    header.
  - Send carries a count of pages with changes the tracker doesn't have
    (`sendN`, worked out from `sendPlan` 700 ms after each render), and
    Settings carries a sync dot (green synced, blue syncing, pink needs
    you; `syncDotHTML`).
  - Holding a button for half a second on a touch screen shows its
    explanation in a bubble (`.holdtip`), in both apps, since a touch screen
    never shows hover text. The click that follows is stopped on `window`,
    before the app's own capture handler. Pages on the board, the drawing
    area and sliders keep their own press-and-hold. The tracker had few
    explanations to show then, and round five added the rest.
  - On an iPad, Sketch & Edit's notes sit at the bottom of the page area
    instead of over the top of the page.
  - Her Sketch & Edit notes the next morning: picking a mark or drawing a
    shape around marks brings them to the front (`edPickFront`, one undo
    step), and a lifted piece of the picture goes in front too, with its
    white cover left at the back (`area.lift.cover`). To the front and To
    the back work on a whole shape, in Box select, Point lasso and Move
    (`edPickedIds`, `edRestack`). Deselect floats at the bottom middle
    whenever something is picked (`.eddesel`), replacing "Let go of the
    shape". Layers fold up (`thumbthumb-layfold`). Make it a spread sits in
    the top bar next to the version on an iPad or computer, and stays in
    the Page group on a phone. The mark chip reads "Marked as: ...". The
    bar's Sketch & Edit button is the biggest one there.
  - Her No answers: Copy page stays, the two spread buttons stay as they
    are, empty stars and hearts stay, and the "What's it for?" labels stay.
  - `test42.mjs` covers this round.
- Round five (her notes of December 10):
  - Every control in the tracker has an explanation now. The words live in
    one place near the end of `src/app.html`: `TIPS` by `data-a`, `TIP_F` by
    `data-f` for fields, `TIP_FORM` for the add rows, `TIP_SEC` for the
    sections, `TIP_FOLD` for the folds, and `TIP_RULES` for links and the
    rest. A `tg()` switch takes its words as its last argument (phase 20, part
    B). A `MutationObserver` runs `addTips` on everything the
    page draws, so new screens and sheets get their words without touching
    each template, and a control that already has a title keeps it. A field
    inside a label gets its words on the label. New controls need an entry,
    or `test43.mjs` fails. Holding a page tile now shows its words too (the
    tracker's tiles have no press-and-hold of their own); fields and the
    crop frame still don't.
  - ThumbThumb's pacing cards match her Issue 1 card sheets, made in her crit
    chat: the page fills the card at trim shape with a gray outline, `p. 5`
    sits bottom left in bold, and two short lines sit bottom right (the mark,
    then page turns, a heart, the side it wants, or the other half of a
    spread). The page in front of page 1 always gets a card when page 1 is a
    right-hand page, in its paper color with diagonal lines on a pattern page,
    so facing pages face each other on the table. Covers and inserts adds the
    rest, named from the tracker's `P.extras`. Six blank "new page" cards
    close the set (`cblanks`). 3 by 5 cards sit four to a Letter or A4 sheet,
    butted together, with gray cut lines, crop marks outside them, and a line
    of words at the top. 4 by 6 cards come one to a page (`csize`), a quarter
    inch in from every edge, for printing straight onto index cards. Lines for
    notes start off, and older saved choices lose them once (`cv: 2`). The
    labels use Helvetica, like her sheets. `cardList` builds the list,
    `drawCard` draws one card, and `window.__thumbthumb.cards()` returns the
    list for tests. Her real Issue 1 gives 28 cards, the same set as her old
    sheets. `test44.mjs` covers it, and `test41.mjs` has the new counts.
  - A Claude session can push, but GitHub refused it deleting branches (a
    403 from the session's access). She deletes old branches herself on
    GitHub's Branches page.
- Round six, the iPad audit, became a plan in phases at the top of her audit
  doc: her December 10 list (her notes 1 to 34), the round six rows she said
  Yes to, and rows from a pass over the whole app with the iPad sideways,
  which is how she mostly works now. Plan rows are numbered 1 to 64 straight
  through the phases, so she can answer by number.
- Phase 1, part one (safer sync):
  - Each copy of ThumbThumb names itself (`deviceName`): "Safari on the
    iPad", "the iPad's Home Screen app", "Chrome on the Mac", or a name typed
    in Settings (`thumbthumb-device-name`). An iPad's Home Screen app keeps
    its own storage, apart from Safari, so it's a second copy even on one
    device. Older pushes said only "iPad", and `devSay` adds "the" to those.
  - The layout showing stays on each device. `syncCanon` sends and compares
    every board with the lowest layout id in front (`boardAs`), so switching
    layouts never pushes, and `syncTake` keeps showing this device's layout
    when the other board has it. On December 10 her board seemed to lose its
    work around Print. It hadn't: the board had switched to another layout
    with no marks yet, and the old sync carried that switch to her other copy.
    Sync state saved before this has no `fv: 2`, so its fingerprint gets
    checked the old way once (`syncCanonV1`), and a board that matched then
    counts as unchanged now.
  - When sync brings in another board, `syncTake` puts a full snapshot of the
    old one on the undo stack and leaves a note at the top of the board saying
    who changed it and what (`boardNews`): a new page order, new pages, pages
    taken off, marks, art or drawings, stars and links, and layouts that came,
    went or changed. A fresh board takes the first sync quietly.
  - Settings has Sync history: the board's commits on GitHub, newest first,
    each with its time, the copy that sent it and a summary of every layout
    (`boardSum`). Bring this back puts a version on the board the same way,
    with a note and Undo, and it goes to GitHub as a new version.
  - ThumbThumb takes the GitHub key in its own Settings (`data-form="ghkey"`),
    since a Home Screen app can't reach the tracker's storage. It's the same
    `TOKEN_KEY`, so in one browser the tracker gets it too. Change the key
    takes it off the device. Both apps show the same key steps, which now
    pick both TheCrucibleborn and thumbthumb and say how to add thumbthumb to
    a key she already has.
  - `test45.mjs` covers this part, with a pretend GitHub that keeps every
    version. `test40.mjs` has the new device names and finds layouts by id,
    since GitHub's copy keeps its layouts in a fixed order.
- Phase 1, part two (two apps on the Home Screen):
  - ThumbThumb has its own manifest (`thumbthumb/manifest.webmanifest`,
    scope `./`), Home Screen icon and tags, so it installs as its own app
    beside the tracker. `build.mjs` draws both icons: the tracker's pink
    balloon in the middle of blue with two yellow stars, and ThumbThumb's
    page from its header, tipped left on yellow, with three blue stars. She
    picked them on December 10. The SVGs land in `icon.svg` and
    `thumbthumb/icon.svg`.
  - Every Home Screen app on an iPad keeps its own storage, apart from Safari
    and from each other, so the two apps share pages through GitHub there.
    ThumbThumb reads the tracker's own save when this browser has one, and
    otherwise its copy of `progress.json` from GitHub (`thumbthumb-tracker-copy`,
    the newer of the two wins). It never writes the tracker's own save. Coming
    back to the app checks GitHub again, at most twice a minute
    (`refreshRemote`).
  - Send from a Home Screen ThumbThumb (`isHomeApp`) puts the package in the
    thumbthumb repo, in `sends/pending.json`, one per issue (`sendPut`), and
    ends on a "Sent through GitHub" panel. In a browser, Send still hands the
    package over in this browser's storage and opens the tracker, as before.
    The tracker checks that file after its first pull and whenever it comes
    back to the screen (`ttRemote`, at most every 20 seconds), takes each
    package in once with the usual checkpoint and summary, then takes it out
    of the file. The ids it took in stay in `thumbthumb-sends-done` too, in
    case taking one out didn't work, and a send it can't take yet (a sync
    conflict) stays in the file. A Home Screen tracker leaves out the "Back to
    ThumbThumb" link, since it would open ThumbThumb in a separate window.
  - Links from a Home Screen ThumbThumb into the tracker still open, in a
    view-only window, and the Tracker button says so.
  - `test46.mjs` covers this part: the manifest and icons, pages from GitHub
    and the offline copy, a send through the repo, the tracker taking it in
    once, and a key-less Home Screen copy.
- Phase 2, part A (the Pencil and fingers in Sketch & Edit):
  - The Pencil always wins (`edPenWins`). When it touches down, whatever a
    finger or a resting palm started stops, whether that's a slide, a pinch,
    or a stroke a finger began before the Pencil had drawn. Those fingers go
    in `ed.palm` and do nothing until they lift, and so does any finger that
    lands while the Pencil is down. If they landed less than a second before
    the Pencil (`ED_PALM_MS`), the page goes back to where it was then.
  - A quick tap with two fingers undoes and with three redoes (`edTapEnd`,
    `edTapUndo`). Every finger has to come down and lift within 450 ms
    (`ED_TAP_MS`) without sliding more than 14 px (`ED_TAP_SLOP`). The page
    goes back to where it was before the tap, and a toast says Undone or
    Redone. An eraser touch that turns into a pinch gives back what it took.
  - On an iPad or a computer, Undo and Redo sit at the top of the left column
    (`edUndoHTML`), and stay in view when the column scrolls. A phone keeps
    them in the top bar. Their explanations mention the finger taps only on
    a touch screen (`edFingers`).
  - Touch screens have no Hand tool (`edHandOK`, from `(pointer: coarse)`).
    One finger moves the page once the Pencil has drawn, and two fingers
    move and zoom it. H does nothing there, and a Hand saved from before
    turns into the pen. A computer keeps Hand.
  - `test47.mjs` covers this part, with pointer events the way an iPad sends
    them and real touches through Chrome.
- Phase 2, part B (copying, pasting and sizing in Sketch & Edit):
  - On an iPad or a computer, Copy and Paste sit under Undo and Redo at the
    top of the left column (`edUndoHTML`), greyed out until something is
    picked or copied. A phone shows Copy with a picked mark or shape, and
    Paste with any tool once something is copied.
  - A mark picked with Move copies as itself (`edClip.marks`), so a balloon
    pastes as a balloon with its words, and a pasted piece pastes as the same
    piece. A Box select or Point lasso shape still copies as a piece of the
    page (`edPieceOf`), now drawn the way the page shows (`drawPageInto` with
    `'seen'`), so a hidden picture stays out. Ctrl or Cmd + C, X and V work
    from any tool, and so do the browser's own copy, cut and paste commands.
    `unusedPics` keeps the pieces that copied marks point to.
  - Duplicate (`edDuplicate`), with a mark or a shape picked, adds a copy 40
    down and 40 to the right and picks it, and leaves Copy alone. A shape
    duplicates as a pasted piece. If the Pencil is still dragging the mark,
    the copy stays behind and the drag goes on.
  - Pen strokes, whiteout strokes and white shapes get two pink corners
    (`edHandles`), and sizing keeps their shape from the opposite corner, with
    the line width growing too. Pasted pieces get a second pink corner, and
    both keep the far corner still, turned or not (`edResize`).
  - One Deselect. Clear and Let go of the shape are gone (their `hidden`
    attribute never hid them, since `.tbtn` sets `display`). The Deselect pill
    sits in the bottom left corner of the page area (`.eddesel`), clear of the
    zoom buttons, and shows only with a mark or a closed shape picked. An open
    lasso keeps its Cancel button.
  - `test48.mjs` covers this part. `test33.mjs` and `test42.mjs` now look for
    Copy, Paste and Deselect in their new places.
- Phase 2, part C (the tools, their choices and the eraser):
  - Every tool group sits in the left column on an iPad or a computer, Pick
    and move included. The right column holds the picked tool's choices at
    the top (`.edopts2`, scrolling if they run long) and Layers pinned to the
    bottom, so picking a mark or a shape never moves Layers. With Pick and
    move on the left there was no room left there for the choices.
  - One Whiteout tool with Brush (`wb`) and Box (`wr`) under it. It comes
    back the way it was last used (`ed.wbox`).
  - Every tool has a hint first in its choices (`HINTS`). A phone keeps only
    the eraser's and the words' hints (`PHONE_HINTS`), so its bar stays short.
  - Snap straight (`ed.snap`, on to start) under Panel line, and Turn in 15°
    steps (`ed.turn15`, off) for a picked pasted piece. Shift still does the
    opposite of each switch while it's held. `tg()` takes an extra sentence
    for the hover and hold text only.
  - The lasso's first and last dots are see-through.
  - The eraser takes what it starts on until it lifts (`edEraseHit`,
    `ERASE_LINES`): strokes, panel lines and panel borders by their lines; or
    white boxes, white shapes and balloons, whichever is on top where it goes;
    or bits of a pasted piece. A piece keeps what was rubbed out as strokes
    across it from 0 to 1 (`er`, widths a share of the piece's width), so they
    move, size and turn with it. SVG draws them as a mask, and canvases cut
    them out of a copy of the piece first. Leaving a piece ends its stroke.
    Locked and hidden layers stay safe.
  - `test49.mjs` covers this part. `test32`, `test36` and `test39` now expect
    the eraser to take panel lines, and every tool on the left.
- Phase 2, part D (keys):
  - Sketch & Edit's keys live in one list (`ED_KEYS`) that starts like Clip
    Studio Paint's, with P for the pen. A key press becomes one name like
    `Mod+Shift+Z` (`comboOf`, where Mod is Cmd or Ctrl), and a Shift key that
    nothing uses works like the key without Shift, as before. Escape, Enter
    and holding Space stay fixed.
  - Settings has Keys in Sketch & Edit: Change and Add wait for the next key
    press (`keyCapture`, before every other key handler), a key moves over
    from whatever had it, and Put back the starting keys clears it all. Each
    device keeps only the keys that differ from the start, in
    `thumbthumb-keys`.
  - The Key has a folded Keyboard keys part with the editor's keys as they
    are now and the board's own keys (`BOARD_KEYS`). Every explanation that
    names a key shows the key in use, as Cmd on an Apple device and Ctrl
    elsewhere (`keysSay`, `inKeys`).
  - `test50.mjs` covers this part.
- Phase 3, part A (words):
  - The Text box and Balloon tools pick a box or balloon you tap, the way
    Move does: drag it, size it from its corners, or tap again for the words.
    Anywhere else starts a new one.
  - The words box (`.edwords`) sits next to the balloon in the page area,
    under it or over it, and stays clear of the iPad's keyboard
    (`edWordsPlace`, with `visualViewport`). It's a contenteditable with B and
    I, which keep the selection (`edWordsRange`). Enter starts a new line, and
    Done or Escape finishes. `edWordsRead` turns it back into runs.
  - Text marks can carry `fs` (a size in page units, shown as 8 to 24 pt;
    none means fit), `c` (a color), `nw` (no white behind) and `rt` (runs of
    `[text, 1 for bold + 2 for italic]`, kept only while they spell out `v`).
    New ones take the choices made with nothing picked (`ed.tfs`, `ed.tc`,
    `ed.tnw`).
  - `layWords` lays words out with the font itself (a canvas `measureText`),
    so lines break between words. Fit shrinks the words until every word fits
    whole and splits one only at the smallest size. A fixed size grows the box
    instead (`edWordsFit`): a balloon from its middle, a box downward. SVG and
    canvases draw the same lines, bold and italic included.
  - On a phone the words' size and color fold up under one button.
  - `test51.mjs` covers this part. `test32.mjs` finishes its words with Escape
    now, since Enter makes a new line.
- Phase 3, part B (lettering):
  - She picked Comic Neue on December 10 as the main lettering, in its bold
    weight, the one she saw in the comparison. Architects Daughter and Gochi
    Hand are picks for a balloon or box, for sound effects and the like. All
    three are under the SIL Open Font License, with their licenses in `fonts/`,
    and `build.mjs` builds them into ThumbThumb (`__FONT_CN__`,
    `__FONT_CNI__`, `__FONT_AD__`, `__FONT_GH__`).
  - `LETTERS` holds each font's family, weight, the height and stroke width of
    its I, and the middle of its capitals (measured in Chrome at 400 px). A
    text mark's `ff` names a font other than Comic Neue (`arch` or `gochi`).
    New ones take the font picked with nothing picked (`ed.tff`).
  - Words show in capitals, with the comic crossbar rule (`letterWord`): the
    word I, and I'M, I'LL, I'D and I'VE (with either apostrophe), keeps
    crossbars, and every other I is a plain stroke. Comic Neue's own I has
    bars, so inside a word it shows its l, which is exactly as tall. The other
    two fonts draw bars on the word I (flag 4 in a run), with room on each side
    so the bars clear their neighbors, and an italic I leans its top bar.
  - Bold draws a stroke around the letters (`BOLD_W`), since Comic Neue's bold
    is already its heaviest weight.
  - `wordsPlaced` works out every piece's spot once, so the page's SVG and a
    canvas (copies, sends, cards) draw the same words. `drawMark` waits for the
    fonts (`lettersReady`) before it measures.
  - `test52.mjs` covers this part. `test32.mjs` and `test51.mjs` read words in
    capitals now.
- Phase 4 (layers and the look of Sketch & Edit):
  - A hidden layer stays hidden on every page, so a line at the top of the
    page names what's hidden (`.edhidden`, filled in by `edLayers`), with
    Show it or Show them (`ed-lay-showall`). On a phone it sits just above the
    zoom buttons.
  - Every Layers row but Picture has Clear (`ed-lay-clear`), which takes all
    marks of that kind off the page as one undo step. It's grayed when the
    kind is hidden, locked or has none, using `aria-disabled` so its hover text
    and the hold still work, and a tap then says why (`edClearWhy`). The right
    column is 240 px wide now, so "Pasted pieces" fits beside three buttons. On
    a sideways iPad the page is limited by its height, so it doesn't shrink.
  - Settings > Background has White: no pattern, and white behind the board
    and around the page in Sketch & Edit. A marked page keeps its colored
    frame. Plain's swatch shows the look's own color now, so the two differ.
  - Marks hanging off the page draw in full color clipped to the page, plus a
    gray copy at 35% outside it (clip paths `edon` and `edoff`, filter
    `edgray`, in `edInk`).
  - Guides: `B.guides` holds the safe area and bleed in inches (`normGuides`,
    0.25 and 0.125 when unset) and syncs with the board. They're set in Crop,
    under "Guides for Sketch & Edit", and the guides button by the zoom buttons
    turns them on for this device (`thumbthumb-guides`). The safe area is blue,
    the bleed pink, and a spread gets a purple line where its pages meet. The
    lines keep their width at any zoom. Bringing back a backup brings back its
    guides too.
  - `test53.mjs` covers this phase.
- Phase 5, part A (the board's quick wins):
  - On a screen 1160 px wide or more, like an iPad held sideways or a
    computer, the tools sit in the header's one row, between the name and
    Settings. Narrower, they wrap to a second row as before (`.hrow > .tools`).
  - The version button is a real dropdown laid over the old button
    (`select.versel`, `data-f="ver-pick"`), on the board and in Sketch & Edit.
    Picking a version shows it with `verAction`, and the last choice opens the
    versions panel for making, renaming, deleting or comparing.
  - Flip through has a solid background, and its pages leave off the mark and
    its ring, the green lines, the stage dots, the percent done, the version
    and the tags. Its star has a full explanation now.
  - Two taps on the same page within 420 ms open it in Sketch & Edit
    (`dblTap`), cover and extras pages too.
  - Page before and Page after in the Layout tab are New page before and New
    page after.
  - The count of new pages above the board counts each half of a spread, the
    way Send does.
  - `test54.mjs` covers this part.
- Phase 5, part B (the Key beside the board):
  - What the signs mean opens the Key in a side panel (`#key`, opened with
    `openOver('key')` and drawn by `renderKey`), the way Settings opens, and as
    a sheet from the bottom on a phone. It starts closed every time, so the old
    `thumbthumb-key` setting isn't read anymore.
  - The panel has three rows, the layout she picked on December 10: the marks,
    the signs between and on pages, and the keyboard keys, always open.
  - On a screen 900 px wide or more, the board moves over into the room beside
    the panel (`body[data-over="key"] #main`), so no page hides behind it.
    Pages can still be picked with it open.
  - The Marks tab gives each mark one short line (`MARK_SHORT`, with a maybe
    version), in two columns, so all eight fit in the bar. Each mark's hover
    text and the Key still say it in full.
  - `test55.mjs` covers this part. Tests 36, 42 and 50 close the Key from the
    panel now.
- Phase 5, part C (two kinds of marks):
  - Each mark has a kind (`MARKS[m].kind`): where the page sits (Perfect, Move
    it, Cut it, Split it up, Make it a spread, Squeeze it) or the page itself
    (Needs work, Check the script). A page keeps one of each: `st` and `may`
    for where it sits, `wk` and `wmay` for the page itself (`MK_KEY`). Only
    Perfect, for sure, locks a page, as before.
  - `normItems` moves a page-itself mark saved under `st`, from before there
    were two kinds, over to `wk` with its maybe.
  - `marksOf(it)` lists a page's marks, where it sits first. The ring around a
    page, the frame in Sketch & Edit and the contact sheet's outline take the
    first one's color. Each mark gets its own sign in the corner, and the
    names are joined wherever a mark is named (hover text, the tray, cards,
    the contact sheet, the top of Sketch & Edit).
  - The Marks tab has two groups, each with its own Sure and Maybe: where it
    sits on the left, and the page itself above Side and Links on the right.
    The Sure or Maybe for a kind with no mark yet is remembered per device
    (`thumbthumb-markmay`, `thumbthumb-markmay-page`).
  - Making a spread or splitting one keeps both marks and their maybes.
  - `test56.mjs` covers this part. Tests 39, 40 and 45 expect an old Needs work
    or Check the script under `wk` now, and tests 33, 34, 36 and 37 read the
    two groups.
- Phase 5, part D (the Tracker & Notes tab):
  - The bar's fourth tab, Tracker & Notes (just Notes under 700 px), shows the
    page's stages from the tracker (done, started or not), the touch-ups still
    to do, and the page's notes. The bar's top line names a single page's
    tracker page and how far along it is, so a spread is the only time the tab
    gives each page a heading of its own. A page the tracker doesn't have yet
    says Send puts it there.
  - Notes go both ways. ThumbThumb reads the tracker's notes with its pages. A
    note written in ThumbThumb waits in `thumbthumb-notes` in this browser's
    storage. A tracker in the same browser takes it in when it opens, when it
    comes back on screen, and 2.5 seconds after typing in ThumbThumb stops
    (`ttNotesLocal`). With a GitHub key, ThumbThumb also puts it under `notes`
    in the thumbthumb repo's `sends/pending.json`, next to the sends
    (`notesPush`), and a tracker anywhere takes it in from there in `ttRemote`,
    then takes it out of the file.
  - A waiting note keeps `was`, the tracker's note it started from, and
    `prior`, the versions already handed over. The tracker (`ttNoteMerge`)
    sets the page's note when nothing written there would be lost, leaves it
    when the page already has the words, and otherwise keeps both, with the
    new words after "From ThumbThumb:". A toast says what came in, and Undo
    takes it back.
  - The tracker marks the notes it took from this browser's storage (`took`).
    One that went through GitHub is `sent`, then `gone` once the tracker took
    it out of the file (`notesCheck`). ThumbThumb lets go of a note once the
    tracker's note shows it (`notesTidy`), and until then the box keeps what
    she wrote. When the tracker kept both, the box shows the two together.
  - While she types a note, a redraw of the board leaves the bar alone, so the
    box keeps its place and the iPad's keyboard stays up. The box uses 16 px
    text so Safari doesn't zoom in on it.
  - `sendPut` keeps the notes in the file, and so does the tracker when it
    writes the file back. The tracker's data shape didn't change.
  - `test57.mjs` covers this part: both apps in one browser, a phone, and each
    app on its own Home Screen through GitHub.
- Phase 6, part A (the sheet calculator): the Add menu ends with Count the
  sheets. A story page count gives the 11 by 17 sheets it takes and the extras
  pages that fit on the last one (`pcalcSay`), with the tracker's own math
  (`sheetMath` matches the tracker's `pmath`). Full sheets say what one more
  story page would make room for. A line under it names what the tracker has
  now. On a phone the menu spans the screen under Add (`fitAddMenu`), and the
  header sits above the zoom slider while it's open. `test58.mjs`.
- Phase 6, part B (covers, inserts and extras work like story pages):
  - A fixed page's art in `B.fixed[key]` keeps a picture and crop, its
    drawing, versions (`vers`, `vn`) and a page-itself mark (`wk`, `wmay`).
    `normFixed` and `fixedKeep` keep any of those; `fixedTidy` drops one that
    has nothing left. `selArt(make)` is the picked page's art, story or fixed,
    and `fixedMake` creates a fixed one when something goes on it.
  - `fixedBarHTML` gives a fixed page Art and Marks tabs. Art has the version
    dropdown, Sketch & Edit, Crop, New picture, Take the picture off or Add a
    picture, and Take the drawing off. Marks offers only the page-itself kind
    (`markGroupHTML`, shared with story pages), since a fixed page can't move.
  - Fixed tiles show the mark's ring and signs and the version pill. Sketch &
    Edit shows a fixed page's versions. The version panel (`pickItem`), the
    crop box (`cropTarget`) and the mark actions all take fixed pages.
  - Add pictures has a third choice, the cover, insert or extras
    (`impFixedRow`). Each set fills by itself from the chosen page
    (`fixedSets`): the cover goes front, inside front, inside back, back, and
    the insert's four pages go title, insert 2, letter, insert 4, so pages 1
    and 2 land before the story and 3 and 4 after it. A wide page becomes its
    two halves (`impFixedPage`, ids `-l` and `-r`), and a PDF of exactly two
    wide pages going on a whole cover or insert is read as one folded sheet:
    outside holds pages 4 and 1, inside holds 2 and 3 (`impPieces`,
    `placeFixed`). The dialog lists where each picture goes before you add
    them, and says when some won't fit.
  - `test59.mjs` covers this part, with its own PDFs. Test 37 expects versions
    in Sketch & Edit on the cover now, and test 34 counts four tabs.
- Phase 6, part C (a selection moves what you see): when a shape closes,
  `edAreaReady` makes the piece from the picture plus every visible, unlocked
  mark the shape only partly covers (`edOverlaps`), so a pasted piece can be
  cut up. Marks wholly inside still move as themselves. On the move,
  `edLiftPic` puts the white cover and the piece above everything they were
  cut from, then any locked or hidden marks the shape touched, then what
  moves, so locked marks stay whole. A piece made before a layer was hidden or
  locked gets made again when the drag starts (`edLaySig`). Copy, Cut and
  Duplicate already drew what you see (`drawPageInto` with 'seen').
  `test60.mjs`, and test 37 expects the white and the piece just under what
  moves.
- Phase 7 (print): PDFs are named `MM_DD_YY_<Comic>_Issue_N_<Kind>.pdf`, with
  the layout's name on the end when the board has more than one (`pdfName`).
  Covers, inserts and extras each have a switch (`printShows`; cards use the
  ones that start with c), and old choices carry over once (`cv: 3`). Four
  kinds now: the contact sheet, pacing cards, wall pages (`wallSheets`, one
  page to a sheet, 11 by 17 to start) and the dummy (`dummySheets`). The dummy
  takes the pages in book order (`bookSeq`), keeps page 1 on the side it has on
  the board, pads to a multiple of 4 with blank pages after the story and
  extras, and pairs them for a folded stack (`dummyPlan`: sheet s holds pages
  N-2s and 2s+1 on the front, 2s+2 and N-2s-1 on the back), on 17 by 11 sheets
  with the 6.625 by 10.25 inch pages centered, trim marks and a fold mark.
  With the covers left out, a title page comes first (`titleWanted`,
  `titlePageInto`): title, issue, who made it, the draft and the date, or a
  logo picture saved like any picture (`takeLogo`; `unusedPics` keeps it). In
  the dummy the title page gets a blank back, like a cover. Big cards
  (`cbig`) fill the card with the page and print a back after each front
  (`drawCardBack`); on 3 by 5 sheets the backs swap columns, so printing both
  sides and flipping on the long edge lines them up. `test61.mjs`.
- Phase 9, part A (the bar): five more page marks (`crowd`, `follow`, `cont`,
  `redraw`, `show`, each with a sign, a short line and both explanations). The
  two kinds are called Marks for Page Placement and Marks for Page Fixes, with
  17px headings. At 1180px wide and up the bar is 1080px wide and its body
  202px tall (one size on every tab), and the Marks tab has three columns:
  placement, fixes, then Side and Links (`grid-template-areas`). Narrower, the
  two kinds stack on the left with Side and Links on the right, and the bar
  scrolls. Each tab has a color on its icon, on the tab when open and on its
  buttons (`#bar[data-tab]`, set in `render`): Layout blue, Art yellow, Marks
  purple, Tracker & Notes mint. Sketch & Edit shows the version picker and
  Make it a spread right after the page name. Flip through asks "Was that a
  good page turn?" from the book's left edge. Tracker & Notes has a big bar,
  a bar per stage (both link to the tracker page), and the touch-ups under the
  notes; with one page it sits beside the notes. `test62.mjs`.
- Phase 9, part B (keys): a Keys button on Sketch & Edit's top bar (wide
  screens) opens a sheet with every key in three groups and what each does
  (`edKeysSheetHTML`, `ED_KEY_SAY`, `keySay`). The Key and Settings show the
  same lines on hover. Pressing a tool's key again switches to its other kind
  (`TOOL_PAIR`: W, T and M); a key with Shift goes straight to its tool.
  `test63.mjs` checks the keys against what they do.
- Phase 9, part C (sliders and colors): size is a slider for the pen, eraser,
  whiteout and panels (`ed.px`, `SIZE_RANGE`, `edSlideHTML`, `edSlide`), with
  a small window that shows the size at the current zoom while you slide
  (`edSizeWin`). [ and ] still step through the three sizes (`edStepSize`),
  and `ed.sizes` keeps the nearest one. Opacity is a slider for the pen
  (`ed.op`, from the old `opac`), the whiteout brush and box (`ed.wop`, saved
  as `o` on `wb`, `wr` and `wpoly`) and a picked pasted piece (`o` on `img`,
  one undo step per slide). Panel boxes and lines take the pen colors
  (`ed.pc`, saved as `c`). Words get Fit and a size slider in points on one
  line. The eraser had no opacity then, since it takes marks off whole (phase
  11 gave it one for pasted pieces). `test64.mjs`.
- Phase 9, part D (fonts and Settings): the lettering fonts are one dropdown
  (`.fontpick`, `ed.fontOpen`, `ed-fontmenu`) showing the font in use, with
  every name in capitals (CSS `text-transform`) and in its own lettering.
  Settings come in six groups with plain names (`SET_GROUPS`, `setFolds` over
  the cards' old titles). Each folds shut from its name and the device keeps
  which are shut (`thumbthumb-setfold`). They start open. `test65.mjs`.
- Phase 9, part E (red graph paper): each app has three red graph paper
  backgrounds of its own, listed first, and starts on one. ThumbThumb's are
  `redfine` (cream, small squares, a darker line every five), `redbig` and
  `redpink`, CSS on `html[data-pat]` with their own `--bg-c`. The tracker's are
  `redgrid` (white, the default), `redsmall` and `redmargin`, from `patArt`
  with a `paper` color that wins over the color set's. A device still on the
  old first background (diagonal lines, or hearts and stars) moves to red
  graph paper once (`lv: 2` in the saved look). The tracker's previews halve
  each layer's size (`half` handles comma lists). `test66.mjs`.
- Phase 9, part F (Home Screen and the upright iPad): one Home Screen app
  can't open the other, so when an app runs from the Home Screen
  (`isHomeApp`), its links to the other app show a note on switching from the
  Dock instead of opening it in a cramped browser view (`SWITCH_TR` and
  `goTracker` in ThumbThumb, `SWITCH_TT` in the tracker, both as click
  listeners that run first). In a browser tab the links work as before. The
  tracker's Settings have a Home Screen apps card under This device with
  steps for adding each app, and for adding one again after a new icon, with
  what to save first. The tracker's icon got a third star. `ICON_V` says which
  icon is current: a Home Screen app that still has the old one says so once
  and opens the card with a New icon badge until "I added it again" is tapped
  (`-iconseen`). A device with nothing saved yet counts as having the new
  icon. ThumbThumb's texts that point to Settings name the new group names.
  On an upright iPad, Sketch & Edit's side columns are slimmer (150px tools in
  one column, 214px on the right), so the page gets more room. `test67.mjs`.
- Phase 8 (Rearrange, rows 90 to 95): a mode in Sketch & Edit for moving
  panels around, from a Rearrange button on the top bar (on a phone it sits
  with Make it a spread in the Page group). It copies the page into a new
  version called Rearranged first (`rrStart`), so the page as it was stays in
  the version list. `ed.rr` holds the step and the picks, and the left column
  shows the steps instead of the tools (`rrPanelHTML`). Clear has only the
  Whiteout brush, the White box and the Eraser. Pick has Tap a panel
  (`rrtap`), Box and Lasso. A tap runs `rrFind`: the page drawn at half size,
  ink anything darker than the paper (`rrGrow` closes small gaps), the gutters
  flood in from the page's edge, and the panel is what they can't reach,
  joined to the tap. Its outline is traced (`rrTrace`) and simplified
  (`rrSimplify`). A Box or Lasso shape becomes a pick in `edAreaReady`. Each
  pick gets the lowest free number and that number's color. Next cuts every
  pick out at once (`rrCut`): a white `wpoly` cover where it was and an `img`
  piece of the page as it looks, in one undo step. In Move only the pieces
  can be picked (`rrStartAct`), and dragging or sizing snaps their edges to
  the trim, the safe area and each other, at one gutter apart (`rrSnap`,
  `rrGutter`), with a pink line where it snaps. Shift or Snap to edges turns
  that off. Swap fits each of two panels into the other's spot. Undo past the
  cut goes back to Pick (`rrSync`), and Back to Pick puts the panels back.
  Done, Stop and Escape leave the mode and put back the tool from before
  (`rrDrop`); the pieces stay. Enter is Next. Tool keys outside the step do
  nothing, and copy and paste wait until you leave. `test68.mjs`.
- Phase 10, part A (rows 118 to 120, red as the main color):
  - Both apps have a Red color set, listed first, and a new device starts on
    it: ThumbThumb with Red on pink, which moved to the front of its
    backgrounds, and the tracker with Red graph. The looks stay per device
    and out of `progress.json`, so `SCHEMA` didn't change.
  - Red is the one set with accents of its own. In ThumbThumb it takes over
    `--pink` and `--pinkpale` (`html[data-look="red"]`), so Sketch & Edit's
    top bar and the main buttons match the top bar. `--hot` stays hot pink
    there, because it rings the picked page and red already means Cut it on
    the board, and the four tab colors stay as they are. In the tracker,
    Red's `pink`, `hot` and `pale` take over `--pink`, `--hot` and
    `--pinkpale` in `applyLook`, so the buttons, the open tab, the switches
    and the checks go red. Every other set puts the pinks from `:root` back.
  - Under Red, warning buttons (`.btn.warn`, and `.tbtn.warn` in ThumbThumb)
    are deep red with white words. Their usual light red would have looked
    calmer than a red button.
  - Picking a red graph paper from a background without red turns the
    colors red and keeps the old ones in `before` (`pickPat` in ThumbThumb,
    `pickLook` in the tracker). A background without red brings them back.
    Picking colors drops `before`, so colors she picks stay put.
  - A look saved below `lv: 3` moves once and is written back: the old first
    background (diagonal lines before `lv: 2`, then Red graph with blue, in
    ThumbThumb; hearts and stars before `lv: 2` in the tracker) goes to the
    new first one, and the old first colors (blue in ThumbThumb, pink in the
    tracker) turn red on red paper. Anything else stays. A fresh device saves
    nothing until something gets picked, and every pick saves `mine: 1`, so
    any later move like this one can leave her picks alone. Each Home Screen
    app has its own storage, so each moves over the first time it opens.
  - `test69.mjs` covers this part. Tests 33, 35 and 66 expect the red start
    now, and tests 49 and 52 were behind the plainer wording from row 79 (the
    eraser's "It skips locked layers" and the fonts without descriptions).
- Phase 10, part B (row 121): she asked for best judgment instead of bringing
  row 79's answers back, so every row 79 line got read whole, where it shows.
  Three changed: the font buttons ("Use Comic Neue for the words in this
  balloon"), Flip through's star ("Did the turn to the next page work?") and
  the cards' Page turns and sides switch in Print. Tests 52 and 62 read them.
  From here on, a row that asks for her call carries the whole sentence, where
  it shows up and a picture when that helps.
- Phase 22, an audit of both apps with no new features. A fresh agent used them on
  real jobs without reading anything, on an iPad, a phone and a computer, and the
  code got read for ways to lose work. `test88.mjs` does each one the way it
  really happens, against a pretend GitHub that needs a file's current name to
  save over it. What was wrong, and is fixed:
  - A save whose answer got lost on a weak signal looked like another device's.
    Both apps now keep the fingerprint of what they're about to save (`tried` in
    the sync state), so they know their own save when they see it. The tracker
    does the same for two tabs.
  - ThumbThumb stopped saving for the rest of the visit when the browser closed
    its storage, or when the device was out of room, and said nothing. Everything
    goes through `dbDo` now, which opens storage again and tries twice, and a
    board that won't fit goes to localStorage. When neither works, a card at the
    top says so until a save goes in (`saveBad`).
  - Two tabs on one board saved over each other. They tell each other about a
    save now (`tabs`, a BroadcastChannel). The zoom, the layout showing and the
    picked page stay each tab's own.
  - A drawing only reached GitHub after Sketch & Edit closed. It goes up every 5
    minutes while it's open, and whenever the app goes to the back. Another
    device's board never comes in while Sketch & Edit is open.
  - A card asking about one issue stopped every other issue from syncing
    (`syncAsked()` goes by the issue that's showing), and a picture that didn't
    come down once was never asked for again.
  - Cut page kept the page in memory only. It waits in Off the board now, and
    Paste takes it out of there.
  - Two taps on a page low on the screen hit the box that slides up, which could
    cut that page or add a blank one. `tapSlid` counts the second tap for the
    page the first one landed on.
  - Send stopped at the last step when it couldn't copy the tracker's old art, or
    put the new art up without keeping the old. Now that page keeps the art it
    had, the rest goes in, and the result says which page it was.
  - A pen stroke stopped at 4,000 points. It carries on as a second stroke.
  - Picking GitHub's version of the tracker can be undone, and an unreadable copy
    on this device no longer counts as synced. Taking pages off an issue asks
    first when one has a script or page art.
  - On a phone, See each stage and Home's words ran past the edge or into each
    other, Off the board squeezed its words into a sliver, and Sketch & Edit
    opened a page too tall for the room above the tools (`edRoom`).
  - The link between two pages covered a page number, a broken link was pale pink
    on pink, and the last controls under 36 points have the room now.
  - The look is kept on the first visit too, so both apps open in it offline.
  - The December 12 audit's rows were checked again on her real board, and they
    hold. Redrawing only what changed isn't needed yet: 24 pages with 100 strokes
    each take about 30 ms.
  - When a board's shape changes, raise the `thumbthumb: 1` that `syncPush` writes
    and `syncRead` checks, so an older copy left open somewhere stops syncing
    instead of dropping what it doesn't know.
- Phase 20, part C: the code both apps share is in one file, `shared/both.html`,
  with its style and its script. It took the place of `shared/both.js`. Nothing
  she sees changed except how long the tracker's messages stay up.
  - Messages (`showToast`): 1.8 seconds plus 45 thousandths for each letter,
    from 2.4 to 7. That was ThumbThumb's rule, and she picked it for the tracker.
    A big one there (level 3, like a finished issue) still gets 3.2 at least.
  - The apps take what they need from `BOTH` by name at the top of their script.
    What an app does its own way gets handed over: `taps(toast)`,
    `github(() => sync.token)` in the tracker and `github(() => lsGet(TOKEN_KEY))`
    in ThumbThumb, `holdTips` with what keeps its own press and hold.
  - New names, where the two apps called one thing two ways: `ghPicPut` and
    `ghPicUrl` for page art on GitHub (`picPut` is a picture on the device in
    ThumbThumb), `ttFetch` for anything in the private thumbthumb repo,
    `ghHeaders`, `ghFetch` and `ghError`, `sheetMath`, `joinList`, `capFirst`.
    `tg` takes any extra attributes last in both.
  - `SEND_KEY`, `SENT_KEY`, `NOTES_KEY` and `SENDS` are where the apps leave
    things for each other, so those can't drift apart.
  - Style: a rule that was the same in both moved over whole. One that only
    differed in size left its size in the app, like `.btn`. The shared part
    comes first, so an app's own rule still wins. `pale()` in `looks/kit.mjs`
    reads the shared file too, or the dark looks would miss its white boxes.
  - Left apart on purpose: the colors and backgrounds in CLASSIC, which are
    different sets (picking them is shared, `colorPick`), five icons with one
    name and two drawings (star, heart, gear, up, down), `.syncdot`, `.seg`,
    `.status` and `.pcard`, which mean different things, and the two ways of
    fingerprinting text (`textHash` and `fp`), since saved data has them.
  - `build.mjs` draws the Home Screen icons with the shared `face` and `starPts`
    now. It had a third copy.
  - How it got checked: `tests/bench/same.mjs` reads every element on a screen,
    its words and all of its computed style, in the build that was live and in
    this one. `screens.mjs` has the screens, and `live.mjs` uses them too. All 98
    in CLASSIC, YOUTOPIA and RPG took 12 minutes, and seven in the other looks
    took two. What an app works out after a wait, like the number on Send, can
    differ from one reading to the next, so read that screen again first.
  - `test87.mjs` fails when an app makes its own copy of something shared, or
    when the same long line of code is in both. It also has the only checks on
    the script parser that run on GitHub, and it plays a visitor at the live
    address, where More didn't open after part B.
  - Every line of script in the tests and the comments is made up. Keep it that way.
- Phase 20, part B: shorter words in the tracker, by the same rules as part A
  below. `test86.mjs` walks every screen, made-up data and all, and holds the
  words to them.
  - The words still live between `TIPS` and `TIP_RULES`. A fold's words come
    from what it holds (`TIP_SEC`, `TIP_GRP`, `TIP_FOLD`) with Open or Fold up
    in front (`tipFold`), so write those as a noun: "the list of which pages
    print on each sheet". A value can be a function when it depends on a
    setting (`tipSay`).
  - A thing with a box says what a tap does to it (`tipTick`): Check off or
    Uncheck. A stage on a page with panels says how many panels it checks.
  - Live numbers went into the sentence or into parentheses: "Highlight the 19
    pages that still need Inks", "Open page 4's card (71% done, 15 touch-ups
    left)".
  - `tipSwitch` is gone. `tg` takes the short explanation as its last argument,
    the way ThumbThumb's does.
  - `moreP`, `moreOpen` and `moreTap` are the same three as in ThumbThumb, so
    they can go in the shared file in part C. Nine paragraphs have a More
    button, and the rest fit in two sentences once they were joined up. The
    tracker's See each stage button had the class `morebtn` first, and it
    stretched More across the whole card, so that one is `.stagesbtn` now.
  - A visitor can only use the controls listed in `VIEW_OK`, and More had to go
    on it. The live site showed that it didn't open there. Anything new that
    only shows or folds something goes on the list too.
  - The heart keeps when GitHub's copy is from, in parentheses (`when` in
    `offSay`). `test70.mjs` reads it.
  - Opening or closing a fold on a card gives its heading new words now. It
    used to say what a tap did before.
  - Messages that come up for a moment are two sentences at most too, and only
    a finished page, stage, checklist or issue still gets an exclamation point.
  - She saw ten sentences now and after, on her real tracker, in the pop-up at
    the start, and left the rest to Claude.
  - `DUMP=/tmp/a.json` on test86 saves every sentence it read. Run it on the
    old build and the new one, then put the two side by side. That's how each
    new sentence got read against its old one.
- The middle spread in Sheet by sheet has its ring back in every look. It was
  drawn with a shadow, which the looks take off, and its label was too faint to
  read in ADULT WOMAN.
- Row 193, in ThumbThumb: the page bar is a row taller on a new page and one
  that moved (`.onemore`), so What's it for? and Put it back show without
  scrolling. It leaves a phone alone, and any screen under 600 points high.
- Phase 20, part A: shorter words in ThumbThumb. `test85.mjs` walks every
  screen and checks the rules, so new text that breaks one fails there.
  - Every `title` is one short sentence, about 10 words, and about 20 for the
    complicated ones (Rearrange, Layers, the eraser, Send). She picked that
    length in a pop-up. A second sentence is only for something you can't undo.
    It doesn't repeat the control's name, say whether a switch is on, or end on
    how nothing gets lost. A key, and what fingers can do instead, go in
    parentheses before the period (`tipKey`, `orFingers`), the way she typed them
    in for Undo, Redo and the size buttons.
  - Two fingers tapped on the board or in Flip through undo, and three redo, like
    in Sketch & Edit. She asked for it while reading Undo's new words. The code
    sits right after the board's pinch. Fingers that slide, stay down, or come
    with the Pencil on the glass don't count. A second finger also stops Flip
    through's swipe, which used to turn the page when two fingers were far apart.
  - A switch (`tg`) takes its `title` as the last argument. It used to be put
    together from the label, the line under it and whether it was on.
  - A paragraph on a screen is two sentences at most. `moreP(key, two, rest)`
    puts what's left under a More button, and `moreOpen` keeps it open until
    ThumbThumb opens next. The button's tap area reaches past the word.
  - `layThe` and `layMany` put a kind of mark into a sentence ("The panels are
    locked, so unlock them before you clear them"). `stageSay` is what the stage
    dots say, `signSay` and `marksSay` what a page's marks say, `versSay` what a
    v2 tag says, and `tapSay` what tapping a page does.
  - The look, color way and icon buttons get their words from `looks/skin.js`,
    so the tracker's changed too.
  - Every change went into a private doc first, 533 of them with a numbered
    picture of each screen. That was too much to go through. She typed her picks
    for the first screen and left the rest to Claude. Next time show her a few
    that need a choice, and make the call on the others.
  - Her picks said the short ones were fine as long as nothing useful went
    missing, so about 100 sentences got something back after that: what a tap
    does, where something prints, what gets replaced.
  - Tests 36 and 37 printed FAIL but never exited 1, so nobody would have seen
    one fail. They do now. About 35 tests read the new words.
- Phase 19, the phone (row 158 of the plan doc), and what turned up while
  looking at every phone screen. `test84.mjs` covers all of it.
  - A panel's row on a page's card (`panelSection`). A panel has had seven
    icons since the BG stage, and on a phone they covered its name. At 560px
    and under, `.pnname` gets a line to itself with `.pnst` under it. She picked
    that over smaller icons beside a name that wraps. Anywhere wider it's one
    line, as before. When a long tag makes that line tight, like on an iPad held
    upright, the icons give up a few points first (`--n` is how many there are,
    and 30 is as small as they get). Then the tag gets shorter, so the count and
    the arrow always show.
  - The top bar. Flip through, Send and Print have their words again on a phone,
    beside the icons like Add's. Row 158 put them under the icons, and she
    picked beside once she saw there was room, so the bar is as tall as it was.
    Flip through says Flip there (`.thru`).
  - The page bar comes up folded on a phone, held either way (`PHONE`).
    `barStart` decides that when she picks a page with none picked before. A tab
    opens it, and it stays open from page to page until she folds or closes it.
    Anywhere else, `thumbthumb-barfold` still says how she left it.
  - `fitName` makes a name smaller until all of it shows: the page's name in
    Sketch & Edit on any device, and ThumbThumb's own name over the board on a
    phone. On a phone a cover's name fills two lines first (`.edtitle.two`).
    SWEET BEAUTIFUL ANGEL and RISA used to cut off Page 18, and every look cut
    off Inside front cover.
    The bottom of the g was cut off too, in B&W, RISA, ADULT WOMAN and BOI POP,
    on the iPad as well, so `.edtitle` has padding that its margin takes back.
    The version picker beside it hung out of its own button on a phone.
  - Not in the row: Sketch & Edit's tools stop at half the screen on a phone and
    scroll (`.edmain>.edbar`). With three panels picked in Rearrange, the page
    had 93 points of a 664 point screen. She said yes to it in the pop-up.
  - Those tools give 36 points to tap now, which row 168 left for this phase.
    The gaps around them shrank, so they're no taller than they were.
  - The look check had never opened a panel. The arrow on an open one was the
    same color as its box in B&W, Negative and RISA, and so were Negative's
    check marks. `shows` in `kit.mjs` picks a color that can be read for both.
    The count on Send covered part of the d in CLASSIC, BOI POP, RPG and
    MULTI-PASS, so it sits 4 points higher.
  - The bench has `ppanels`, `pfold`, `psketch` and `pinside` for the phone. It
    was all checked in WebKitGTK too, in a frame as wide as a phone.
- Phase 18, ThumbThumb's bigger changes (rows 167, 171 and 175 of the plan
  doc). `test83.mjs` covers all of it.
  - Row 167, the first screen (`firstHTML`). A device with nothing saved says
    it's getting the pages from GitHub, and the board comes in about a second
    later. The steps only show when GitHub can't be reached, or hasn't answered
    in 9 seconds (`pulling`). They try again by themselves once the device is
    back online. The line about the key (`keyLine`) is there and on the card
    for page art, for any device without a key, visitors included. She picked
    words that open Settings over a box for the key on the card. `keyGo` opens
    Settings at the box, and works before any pages have come in.
  - A device's first key turns Sync this device on once it works
    (`syncCheckAccess(true)`), since the boards don't come over without it.
  - Row 171. The row blamed balloons that cross a gutter. On her real pages the
    bigger problem was the gutters, about 7 units wide. `rrFind` looked at the
    page at half size and thickened the ink by 4 units on each side, which
    closed them up, so on page 4 every tap said it wasn't inside a border. It
    works at full size now and thickens the ink by 1, then 2, then 4, only when
    less finds nothing. A tap in a gutter would find the panels around it that
    way, so an area that wasn't mostly open at first doesn't count.
  - `rrCells` cuts apart panels joined by something that crosses a gutter. It
    looks for straight lines, slanted ones too, that mostly run through a
    narrow gap, and cuts along the clearest one, then does the same on each
    side. Checked on all 21 pages of Issue 1. Pages 3, 4, 8, 16, 18 and 20 come
    out right, and pages with no white gutters still need Box or Lasso.
  - A pick remembers where she tapped (`at`) and whether something crosses its
    edge (`cross`), which puts `RR_CROSS` under its name. She wanted that there
    and not at the bottom. Coming back from Clear, each tapped panel is found
    again (`rrAgain`). White over a balloon often takes some of the border too,
    and then the pick keeps its shape and only the note goes.
  - Row 175. A balloon's tail is `tl`: `k` is `point`, `wave` or `dots`, `x`
    and `y` are the tip, and `u` and `v` are where its middle bends to, if it
    bends. `tailShape` works out one outline for the balloon and its tail, and
    the page, a canvas, the eraser and picking all go by it. A new balloon
    starts the way the last one was left (`ed.tl`), and points down, or up when
    there's no room.
  - Dragging a balloon with Move or the Balloon tool leaves the tip where it is
    (`edDrag`), and so does sizing it. Box select, the lasso, a copy and Make it
    a spread bring the whole tail (`edShift`). What the eraser took off the tail
    turns and stretches with it, and what it took off the oval stays with the
    oval (`tailStay`).
  - A copy of ThumbThumb from before this drops `tl` when it loads a board, so a
    device that hasn't updated can sync a balloon back with no tail.
  - The look check had never opened Rearrange before. Its title couldn't be read
    in RPG and Negative, and neither could the numbers on blank pages. Both are
    fixed. `FRESH(IPAD)` on the bench opens an app on a device with nothing
    saved, and `OFF(IPAD)` does it with no internet.
- Phase 17, the tracker's bigger changes (rows 136, 161 and 165 of the plan
  doc), plus her two answers about the looks and the eraser. `test82.mjs`
  covers all of it.
  - Rows 136 and 161, touch-ups on the Checklist tab (`fxCard`). Each one is a
    line: `.fxname`, its page numbers in `.fxpages`, and `.fxleft`. Tapping the
    line (`fx-fold`) opens its buttons, one line at a time, kept in
    `ui.fxOpen` until the tracker closes, and the page scrolls by however much
    the line moved, so it stays under her finger. She picked one under the
    other over two columns. On a phone, a touch-up on three pages or more puts
    its numbers under its name (`fxlong`). The open one's class is `fxshow`,
    because every look clears the box off anything with the class `open`.
  - The two orders are in `fxOrder`, and the pick stays on the device in
    `crucibleborn-progress-v1-fxsort`. She wanted By page first. Version 23
    (`SCHEMA`) gives a new touch-up a `t`, the time it was added. Older ones
    have none, so Newest sorts those by where they sit, last page first. That
    matches the order they were made in, going by the saves on `tracker-data`.
  - The search (`findHits`) looks through touch-ups too. The same words on a few
    panels of one page come up once, and tapping one opens its first panel
    with the words marked. A done one says so.
  - Row 165: `bookRow` is a button that opens the card, and nothing unfolds in
    the list, so `bk-toggle`, `bk-item` and `bk-status` are gone. `cardHalf`
    draws the left half of a cover, insert or extras card on a wide screen:
    ThumbThumb's picture of it, the page art added in the tracker, or a blank
    sheet in its paper color (`.noart`, which keeps that color in every look).
    A story page with no picture still opens the small card.
  - The arrows and swiping go through every card in the book map's order
    (`bookSeq`): the front cover, the pages around the story, the story, and out
    to the back cover. The covers and the story had arrows of their own at first,
    and she wanted them to carry on. `cardHead` draws the top row of all three
    kinds of card, and the hover words name the page an arrow goes to.
  - ThumbThumb puts up pictures of those pages too now (`pagesWant`), named by
    their own ids, like `fc.<what's on it>.<when>.jpg`, on their paper color.
  - Kinds of cover are `COVERS` in `shared/both.js`: Wraparound, Variant and
    Sketch, each with its own steps. Edit page offers them on the front and back
    covers (`kindsFor`). The inside covers and the insert keep the extras
    kinds, which was her pick. A cover that's already a Map keeps that button.
  - The eraser carves balloons and text boxes. They're a kind of their own to it
    (`words` in `eraseKind`), and only the top one gets rubbed. `er` stays on
    the mark when its words change. A copy of ThumbThumb from before this drops
    `er` from words when it loads a board.
  - BOI POP and MULTI-PASS have their picture on a fixed `body::before`, like
    YOUTOPIA, since iPads ignore `background-attachment: fixed`. Sketch & Edit
    and Flip through don't scroll, so theirs stayed the way they were.
  - Two old bugs turned up in the look check: a found word had no highlight in
    B&W and couldn't be read in RPG, and (usual) on Edit page was faint in RPG
    and Negative.
- Her December 23 list, YOUTOPIA, the eraser and the page tiles (no row
  numbers, it came with the prompt for phase 17):
  - YOUTOPIA's boxes are #fcacee, which she picked over #f2bcf5. It's too pale
    for words, so `INKS` in `looks/g3.mjs` has darker shades of it for the
    outlines, the small text and the text. Sunset and Night are made from the
    green inks (`base: 'green'` in `ways.mjs`), so their boxes didn't change.
    She liked the pink field in one of my pictures, so it became a fourth color
    way, Cotton Candy. A look can have any number of them now. `SKIN.counts()`
    says how many, and Settings sizes its columns by the longest row.
  - The background is a layer of its own (`body::before`, fixed), because iPads
    ignore `background-attachment: fixed`. It runs 120 pixels past the screen
    at both ends, sky above and grass below, for the bounce at the end of a
    scroll. BOI POP and MULTI-PASS still use the setting iPads ignore. She said
    to leave the other looks alone, so she gets asked.
  - The bar's cloud border is gone. A mask fades the bar out from under the
    title to 18 pixels past its bottom edge. Starting the fade any higher let
    the words scrolling behind it show through next to the title.
  - She wanted one small font, like DotGothic16 but wider and thicker, and no
    third one. `draw/dot.py` makes DotYou from it, a regular and a bold. The
    big titles keep Coral Pixels in its own colors. The percent, the page
    numbers and the small group names have a second palette (`--calm`) in two
    shades of plum. Safari's engine for Linux doesn't draw custom palettes at
    all, but it reads the rule, and her iPad's screenshot shows the first one
    working.
  - The eraser carves. A mark keeps what was rubbed out of it in `er`, a list of
    strokes with a size and a strength. The page draws them as an SVG mask and a
    canvas cuts them out, so printing, a Send and a copy match the page. A line
    thinner than the eraser gets cut in two instead, when Opacity is 100%.
    Whatever a stroke starts on is all it takes: the drawing, the whiteout or a
    pasted piece. Right after it rubs out a line, the next stroke there stays
    with the drawing for five seconds, so the whiteout under it is safe. Words
    still come off whole. A copy of ThumbThumb from before this drops `er` when
    it saves, so a device that hasn't updated can bring the rubbed part back.
  - The page tiles have a Fill, Page art or Both switch right above them. Each
    device remembers its own pick (`-tshow`), and nothing about it syncs, so
    `SCHEMA` stays 22. Pages on the tiles in Settings clears the pick here.
    Visitors don't see it. YOUTOPIA fills a tile with rows of flowers
    (`flowerbed.png`), and the book map too. On a phone a plain tile's page
    number sat behind its panel count in most looks, so it moved down.
  - `test81.mjs` covers the eraser and YOUTOPIA, and test78 the switch.
- Phase 16, the two apps working together (rows 152 to 157 of the plan doc).
  `shared/both.js` is new: one `BOTH` object the build puts in both pages.
  - Row 152. Every link to the other app says Switch to ThumbThumb or Switch
    to the tracker when it runs from the Home Screen. A tap says how to switch
    and calls `BOTH.leave(to, go)`, which saves
    `sends/switch.json` in the private repo: which app, the address from the #
    on, the time and the kind of device. The other app calls `BOTH.arrive()`
    when it starts and each time it comes to the front. It looks three times
    over about four seconds, takes a note once, only for ten minutes and only
    on the same kind of device, and stops looking if she touches the screen.
    `leave` sends with `keepalive`, so it finishes after the app is gone. With
    no key it only says how to switch.
  - Both apps read `/ex/<id>` (a cover or insert page) and `/xp/<id>` (an extras
    page) after an issue's address, next to `/pg/<n>`. In a browser those links
    open the page too.
  - Row 153. `BOTH.names(P, iss)` gives every page around the story its whole
    and short name, and both apps ask it. Pages with the same name get numbers
    (she picked Pattern 1 and Pattern 2). On the board `fitLabs()` swaps in the
    short one when a word would break or the name takes over three lines, and
    the smallest tiles show names now too. `BOTH.said()` is a name in the middle
    of a sentence. The pacing cards keep the words from her own card sheets.
  - Row 154. `infoAt` is when GitHub's copy was saved, or 0 when ThumbThumb can
    see the tracker's own save. After a day the bar under a picked page says
    Tracker info from Dec 6. It's the date of the last change that synced.
  - Row 155. She picked Page art for a picture of a comic page and kept Pages
    and Panels. Page art doesn't take an s, so a count says pages of art or
    files of page art. The tracker's tab is Print run and keeps the id `print`.
    ThumbThumb's color section says where the paper colors are.
  - Row 156. The size is still `trimW` and `trimH`, two strings of inches, so
    `SCHEMA` stays 22. `BOTH.SIZES` is the list she picked, and Custom opens the
    two boxes. In ThumbThumb `usePage()` sets the page's shape and how many
    units an inch has. `sizeTag()` adds the size to a page's fingerprints, and
    adds nothing for a US comic, so what was sent before still matches. A crop
    saved at another size keeps its top left corner and width (`cropAs()`). A
    page too big for 11 by 17 makes a smaller dummy, and the panel says how much
    smaller.
  - Row 157. A Send in the browser puts the tracker in a hidden frame at
    `/send`. The tracker leaves what changed in `thumbthumb-sent`, and
    ThumbThumb shows it with Undo the send, Open in the tracker and Done. The
    frame stays until the panel closes, since the undo is the tracker's own
    (`__cbp.undoSend`). `sendUndo()` puts the board's own record back too. In
    the frame (`FRAMED`) the tracker loads no page pictures and takes in no
    notes or other sends, so the send is always the last thing to undo.
  - Going from ThumbThumb to the tracker and back could leave ThumbThumb empty
    in Safari's engine. Leaving started a save, Safari kept that page around
    with the save unfinished, and the next page waited on it for good. Leaving
    only saves when something changed now (`saveLeft()`), and opening a board
    saves what a send linked up right away.
  - The looks wiped the arrow off the tracker's dropdowns, since it was a
    background. `pickBox()` draws it as an icon. And tapping the second of the
    two size boxes lost the tap, because saving the first one drew Settings
    again. Those two only change the line under them now.
  - A class called `sw` on the tracker's ThumbThumb button picked up the color
    swatch's size and squashed it. test80 checks that the words fit.
  - The first publish got one thing wrong that only showed on the live site. A
    browser with no key and no progress of its own gets a view-only tracker
    there, and nothing here made one. A Send waited 45 seconds for an answer,
    because the tracker skipped `ttStart()` when it was view only. The reason
    it gave sat under the buttons, out of sight, so `errShow()` scrolls the
    Send and Print panels to it. test80 serves both apps from the live address
    now to check this.
  - `test80.mjs` covers all of it with two pretend devices and one pretend
    GitHub. In the bench, `HOME(IPAD)` runs an app like it does from the Home
    Screen (`hplain`, `hbar`, `hcover`, `hsent`, `hissue`, `hcard` and the phone's), and
    `sent` and `psent` stop right after a Send. `both.py` runs the
    Send, the switch and the way back in Safari's engine, with a pretend GitHub
    on another address. Nobody has tried them on a real iPad yet.
- Phase 15, bringing pages in (rows 150, 151 and 172 of the plan doc):
  - Row 151. `needsPages()` and `pdfBtn()` in the tracker put Add pages from a
    PDF at the right end of the Progress bar and Book map line. She picked that
    spot, had both kinds of image count (a page screenshot, or a picture from
    ThumbThumb in `pgs`), and left the one-tap send out, since pages reach the
    tracker by themselves after a sync and a send would make them public. An
    issue with no story pages doesn't get it, because pictures from ThumbThumb
    come over by page id and there are none yet. A device with no key can't
    see them, so it doesn't either. The button's margins cancel out, so nothing
    under it moves on the iPad or a computer.
  - The link ends in `/add`. `goToPg()` in ThumbThumb opens `startImport()`,
    which shows what works best (`impBestHTML()`, row 150) with a Pick files
    button, since a page can't open the file picker by itself. She picked that
    screen for Add, then Pictures, too. A new picture for one page (`pic-new`)
    still goes straight to the picker.
  - Big PDFs. `pdfPages()` reads the list at the end of the file, finds each
    page's JPEG and hands back slices of the file, and `impOpen()` lets the
    browser open and shrink one at a time (`impTurn()`). It only takes pages
    built the way Clip Studio builds them: one JPEG that fills the page, in RGB
    or gray. Anything else goes to pdf.js through `pdfDoc()`, which gives it
    the parts it asks for. `fileHash()` names a file over 32 MB from its size
    and 33 bits of it, so nothing reads the whole file.
  - A 358 MB test PDF of 21 pages at 6,071 by 8,598, before and after: in
    Safari's engine 142 seconds and 2.7 GB at most, now 22 seconds and 0.8 GB.
    In Chrome 1.1 GB, now under half of that. `pdfPages()` also ran on her real
    479 MB export, on her Mac: 21 of 21 pages in 0.15 seconds. Nobody has
    tried it on a real iPad yet.
  - What didn't work: closing pdf.js and opening it again every few pages to
    free memory. In Safari's engine the old copy hangs around and it used a
    gigabyte more. Shrinking with `createImageBitmap`'s own resize looks the
    same as opening the page whole and shrinking that, checked on her
    screentones in both engines, and takes half the memory.
  - Step 2 of Add pictures used to be skipped when the first picture took more
    than 80 ms to open. It waits for it now.
  - Row 172. The crop says the trim size (`TRIM_IN`, `sizeSay()`), in two
    sentences at most. Each guide dash has a white edge from four drop shadows,
    which follow the dashes where a box shadow wouldn't. The guides are placed
    from inside the box's own edge, so they sat 2.5 px too far in, and
    `cropDraw()` takes that off now.
  - The looks take every box shadow off, and the shade around the crop is one,
    so it had been gone in all nine since phase 21, in the tracker's crop too.
    `kit.mjs` leaves `.cropbox` and `.cropframe` alone now.
  - `test79.mjs` covers it. In the bench, `start`, `step1`, `step2` and their
    phone and computer versions show the new screens, `safari.py` brings a PDF
    in with Safari's engine, and `bigpdf.py` makes a big one from her pages.
    The fake GitHub remembers what gets saved now, for each screen.
- Phase 21, part B, one more fix after the fourth piece, icons nobody could see:
  - New pictures for the plan doc showed that Cut page had no scissors in BOI
    POP and RPG. The bench's audit only reads words, so it got `/icons`, which
    compares how much of each icon stands out in a look with how much does in
    CLASSIC. Everything it found had been live since part A.
  - A done item on the Checklist tab, in the touch-ups and in a cover's list
    had a white check on a pale box in GIRLY GIRL, SWEET BEAUTIFUL ANGEL and
    YOUTOPIA, and on a white one in MULTI-PASS. The looks colored a page's
    stages (`.srow.on .box`) and forgot the lists (`.check.on .box`). One rule
    does both now, and test76 checks both by contrast. That caught two color
    ways with a white check on a light box, Negative and Lemonade.
  - RPG drew the arrow on a page that wants a side white on white.
  - In a button that's off, `skin.js` picks light or dark lines from the color
    of the words, and gray words fooled it. The icon has the look's full ink
    now and fades once.
- Phase 21, part B, fourth piece (rows 186 to 188 and the icons from row 185):
  - `pagesUp()` in ThumbThumb runs after a sync that went well. It draws each
    page whose picture, crop or drawing changed (`pageFp`) with the same code
    Send uses and puts two JPEGs in the private repo, in
    `pages/<project>/issue-<n>/`: `<page id>.<fingerprint>.<when>.jpg`, 1,400
    tall, and the same name with `-s`, 372 tall. Four pages a sync at most.
    `thumbthumb-pages` in localStorage is what this device last knew. It goes
    through GitHub because on an iPad the two Home Screen apps can't see each
    other's storage.
  - The tracker's side is `pgs` in `src/app.html`. The list of files is in
    localStorage (`crucibleborn-progress-v1-pages`), so a tile knows right away
    whether it has a picture, and the pictures are in IndexedDB
    (`crucibleborn-pages`). `pgPaint()` puts them in every `[data-art]`, and
    each one is a single `img` that moves along when the page gets drawn again,
    so nothing blinks. Visitors have no key, so none of it runs for them.
  - Version 22 adds `settings.tiles` and `settings.comic`, both on unless
    turned off.
  - A page's card goes wide from 1,000 pixels across when the screen is wider
    than tall. The right column (`.pgside`) scrolls then, so anything that
    moves the card's scroll goes through `sheetScroll()`. A page with no
    picture keeps the narrow card.
  - Home shows page 2 of the issue being worked on, the first page a reader
    turns to, or the first page with a picture.
  - The looks already had rules for a tile with a picture (`.pg.arton`) from
    the pictures she picked from. RISA prints the pages in its dark ink.
  - Seven stages made the dots wrap on the phone's tiles, so they're a little
    smaller there.
  - Settings: `sync` and `booklet` are new drawings in every set (`loop()` in
    `px.py` is the two arrows), and Start over has the eraser.
  - Fixed on the way: in all nine looks a stage that was partway done had an
    empty box, the same as one nobody had started. `half()` in `kit.mjs` fills
    half of it now, and test75 checks its states with a page's card and the bar
    open too, which is how it would have caught that.
  - `test78.mjs` covers all of this. In the bench, `PAGES=folder` catches what
    ThumbThumb puts up and shows it to the tracker.
- Phase 21, part B, third piece (row 202 of the plan doc), three color ways for
  each look:
  - `looks/ways.mjs` holds them and `looks/README.md` says how they work. She
    picked from pictures: B&W is Black ink, Negative and Pink paper. RISA is
    Mint and burgundy, Lemon and violet, and Bubblegum and pine. ADULT WOMAN is
    a Yellow, Pink or Green highlighter. GIRLY GIRL is Strawberry, Grape and
    Lemonade. SWEET BEAUTIFUL ANGEL is Midnight, Deep sea and Baby blue.
    YOUTOPIA is Noon, Sunset and Night. BOI POP is Aqua, Strawberry and Lime.
    RPG is Spring, Fall and Winter. MULTI-PASS is Night, Sunrise and Day.
    She didn't want one that follows the clock.
  - Settings lists them under Color way, between Look and Icons, with no list
    for CLASSIC. The pick is `way` in `crucibleborn-skin`, one number for each
    look, so going back to a look brings its colors back.
  - The first way is the look's own file, untouched, so a device that never
    picks one downloads nothing new.
  - Negative is the hard one. The apps' own white boxes and white dots don't
    turn, so its CSS in `ways.mjs` paints them black. The checks that caught
    those are test75 (on against off, in every color way) and the bench's
    audit with `all=1`, which scrolls down through everything.
  - Fixed on the way, in every look: the Whiteout tool's picture was white on
    white, the small On and Off switches beside each stage in the tracker's
    Settings had their words covered by the knob, and B&W's arrow for
    Suggested touch-ups was dark purple on black.
  - `test77.mjs` covers the picking, and that nothing moves and no word changes
    from one color way to the next.
- Phase 21, part B, second piece (rows 199 and 201 of the plan doc):
  - The pop star is a new drawing. `popstar.py` lists his joints as spots on
    her pose picture (792 by 1356), 7 of its units to a pixel, and the clothes
    are cut from that body, so an outfit can change without touching the
    anatomy. His head is bigger than that body's was made for, so the arm with
    the microphone turns out from the shoulder to make room. The picture is
    112 by 206 and `--z` in `g4.mjs` sets its size: 1 in ThumbThumb on the
    iPad, so he never covers a page, and 2 in the tracker.
  - SWEET BEAUTIFUL ANGEL's wallpaper has no planets, its bunnies are drawn
    joint by joint too (`night.py`), and stars and moons hang from the top bar
    where the lace was (`starlace`).
  - YOUTOPIA's cloud fringe covered the top of the labels above the board on a
    computer. ThumbThumb uses the tracker's shorter one now (`cloudedge2`).
- Phase 21, part B, first piece (rows 141 and 193 to 198 and 200 of the plan
  doc):
  - ORIGINAL is called CLASSIC. A device with nothing saved starts in YOUTOPIA
    (`START` in `skin.js`), whose own icons are Tutu and Mary now, and any
    saved pick stays, CLASSIC included. Visitors to the public progress page
    have never picked, so they see YOUTOPIA too.
  - Version 21 of the data adds a BG stage (`bg`) after Spot blacks. She asked
    for it to be checked on every page that has anything done, panels too, so
    Issue 1 went from 48.7% to 54.2%. A project that already has a stage named
    BG, Backgrounds or the like is left alone. `normProject` in the tracker
    and `withBG` in ThumbThumb hold the same rule, so a board opened before
    the tracker has saved shows the same percentages. The stage's keys have to
    be written in the usual order, or an undo makes the device look different
    from GitHub's copy and the sync dot turns yellow (test70 caught that).
  - YOUTOPIA's bar is `flowers()` in `g3.mjs`, in the order she gave: white,
    pink, yellow, lavender. The page tiles keep the green grass (`fillp`).
    `digits()` in `skin.js` puts the percentage in `.hcs` with a `.hc` for each
    digit. The hit counter styles only come with a look that sets `count`, and
    YOUTOPIA puts the whole number on a cloud.
  - Five looks drew a check in every stage box, done or not. The app hides
    the check of an unchecked box by making it see-through, and `boil()` read
    that color as black. `draw()` leaves those empty now, and test76 looks at
    the real pixels of the boxes in all ten looks.
  - Send says what its number counts (`sendSays`), and a part with nothing to
    send is a gray line with no switch.
  - `test76.mjs` covers all of this. `tests/classic.mjs` starts the older tests
    in CLASSIC, and `run.sh` loads it. `DIST=folder node build.mjs` builds
    somewhere else, so `dist/` can stay put while the tests run.
- Phase 21, part A, looks and icon sets (rows 177 to 185 and 189 of the plan
  doc). Someone told her the apps looked vibe coded, so both apps can now wear
  nine other looks and fourteen icon sets, picked in Settings under Look and
  icons. ORIGINAL is how the apps looked before, and it's what a device shows
  until she picks something else. `looks/README.md` covers the files.
  - `skin.js` sits in both pages at `__SKIN__`. It loads the picked look as a
    blocking script in the head, so the page never flashes the old one, and it
    swaps looks live from Settings. The pick is `crucibleborn-skin` =
    `{look, icons, fit}` in localStorage. An empty `icons` goes with the look,
    and `none` leaves the characters off.
  - A look is a style sheet plus the bits it needs (page backgrounds, fonts, a
    face for the logo). It never moves a control or changes a word. Each has
    its own colors and background, so while one is on, the Colors card and
    group hold a line saying hers come back with ORIGINAL. Her picks stay
    saved. The card in the tracker is `skinCard()` (`s-skin`), and ThumbThumb's
    group is `look` in `SET_GROUPS`.
  - Icons are redrawn in place. `SKIN.names` tells the engine what each drawing
    is by its SVG, so a new icon in either app needs a name there or it keeps
    the drawing it has.
  - Both service workers keep `/looks/` files in a cache of their own,
    `cb-looks`, by their `?v=` address, and clear out the ones a new build
    doesn't use. A look comes up offline once it has been opened on that
    device. Picking one that hasn't been keeps the look that's on.
  - `states()` in `kit.mjs` keeps the things that carry meaning: what's
    picked, a marked star or heart, a locked layer, a warning, the sync dot and
    the heart's badge. The first build flattened a few of them, and test75 now
    flips every one of those classes in every look and compares.
  - B&W, RISA and ADULT WOMAN sit on the red graph paper in both apps
    (`GRAPH`), whatever background ORIGINAL has.
  - The pop star in BOI POP is `#skinpal`. A tap changes his outfit.
    `popstar.py` draws him.
  - Rows 186 to 188 were in the first pictures and aren't built yet: her pages
    on the tracker's tiles, a page card that fills the iPad, and Home opening
    on the comic.
  - The phone's size control in ThumbThumb covered the edge of the pages by 9
    points once its buttons grew in phase 14. It sits against the screen's edge
    now, with 36 point buttons, so it clears them.
  - `test75.mjs` covers the looks. Tests 28, 33, 34, 36 and 45 had been
    crashing since phase 14 changed the drag, the layout cards and the key box,
    and nobody saw it because a crash never prints FAIL. They match the apps
    again, and 29, 35 and 65 know about the new Settings group.
- Phase 14, the rest of ThumbThumb's quick wins (rows 139, 140, 142, 146 to
  148, 168 to 170, 173 and 174, and Going ahead items 3, 4, 6 and 8):
  - Versions keep the order they were made. The one showing sits at `it.vk`
    among them and the rest wait in `it.vers` in that order (`verK`,
    `verList`, `verAdd`). Switching puts the old one back in its place, so the
    list and the v2 tag (`verShort`, now the place in that order) stay put. A
    page saved before `vk` counts the one showing as first, unless another is
    called Version 1. Deleting the one showing shows the one made before it.
  - Rearrange keeps `start` (the page's art as a string, `artKey`), `wasId`
    and `nm` in `ed.rr`. Leaving it by Stop, Escape, Done or another page goes
    through `rrDrop()`, which takes the copy back and shows the old version
    when nothing changed (row 139). Version picks pass `keepCopy`.
  - One tap on a layout or version card shows it (rows 142 and Going ahead 8);
    `p.tap` and the picked state are gone. Compare only shows with two.
  - Count the sheets sits at the top of Layouts of this board (`pcalcHTML('top')`,
    row 147). `render()` keeps its number and cursor wherever it is.
  - Make it a spread stands between two `.edgap`s, centered between Rearrange
    and Keys (row 146). The Layout tab's buttons sit in `.lgrp` boxes with
    their own colors, and Delete page alone at the end (row 148).
  - Tracker & Notes lists touch-ups as Panel 2: Add petals, sorted by panel
    with the whole page's first (row 140), and `noteSay` is empty unless a
    note is waiting (Going ahead 4). Each mark's line says As a maybe (3).
  - Touch screens get 36 points or more on every control (row 168). The stars,
    hearts and link chains keep their drawing with a 40px `::after` ring. The
    editor's columns only grow at 700px and up, so the phone keeps its strip
    until row 158; the right column is 256 there so layer names fit.
  - The bar's body has a `max-height` instead of a height, so it fits its tab,
    and a drag no longer picks the page, so the bar stays shut (row 169).
  - Send has a Drawings switch under Screenshots, off to start, remembered in
    `thumbthumb-send-drw` (row 170). `shotFp` leaves out the drawing when it's
    off, so a page with no drawing doesn't ask to go up again either way. The
    line starts with Public.
  - Change the key opens a box (`keyChange`, the `ghkey2` form). `keyWorks`
    reads the repo and saves sync-check.txt with the new key, and only then
    does it replace the old one. Take the key off lives inside that box.
  - Flip through starts at the front cover while the covers show and at page
    1 while they're hidden; a picked page still wins (row 174).
  - `test74.mjs` covers all of it. Tests 37 to 39, 42, 53, 54, 57, 58, 62 and
    68 were brought up to date with these changes.
- Phase 14 started with row 176, opacity for Panels and Words (her December 12
  note). Box, line and text marks keep `o` like pen strokes do (`normEdits`).
  Panel box and Panel line share the `pop` slider and Text box and Balloon the
  `top` slider, both kept in `thumbthumb-editor`. A picked border, line or
  balloon uses `iop`, the slider pasted pieces already had (in Pick and move,
  and in the words' choices for a picked balloon). `edSVG` fades a balloon as
  one group, and `drawMark` draws a see-through balloon on a layer of its own
  first, so prints and Send screenshots match the board. `test73.mjs` covers it.
- Phase 13, part A (her December 12 answers on the "Your calls" tab of the plan
  doc: the tracker's quick wins, rows 134, 135, 137, 138, 160, 162 to 164 and
  166, the Going ahead items 1, 2, 7 and 9, and row 149 in both apps):
  - Row 149 and her December 12 note: the blue Open in ThumbThumb card is gone.
    `ttAppBtn` puts a ThumbThumb button with ThumbThumb's Home Screen icon on an
    issue's top bar (first in `.hnav`), at the left end of a story page's card
    (`sheetPage`, opens that page) and of a cover or extras card (`bookHead`,
    opens the issue). On screens 640 wide or less it's the round icon alone.
    ThumbThumb's Tracker button (`.hlink.applink`) carries the tracker's icon.
    `build.mjs` draws both small icons from the same art as the Home Screen
    icons (`trackerArt`, `ttArt`, `miniIcon`) and puts them in place of
    `__APPICON_TT__` and `__APPICON_TRACKER__`, so they work offline. The
    screenshot section lost its own Open in ThumbThumb buttons.
  - Row 134: the Issues screen says "of all N issues" under the big percent,
    "x of y steps, in the N issues with pages", and an issue counts as started
    once anything in it is checked off (`S.done > 0`). The shelf is called Not
    set up yet.
  - Row 135: `tileKey` names the signs the tiles show, and each tile's
    `aria-label` (its hover text) adds touch-ups, panels and notes.
  - Row 137: the Checklist tab's count is open checklist steps plus to-dos.
  - Row 138: suggestions leave out every touch-up the page has (on a panel's
    list, the panel's own and the whole page's), and both suggestion twirls
    start folded (`PSEC_DEF`) with a count (`miniTwirl`'s fourth argument).
  - Row 160: Erase all progress opens a `reset` sheet (`sheetReset`): type
    ERASE (`resetReady`), Save a backup first inside it, and Undo still works,
    since the erase no longer calls `undoReset`.
  - Row 162: the page count row stays at the bottom of the Story card
    (`.cntmini`). A count that adds blank extras sets `ui.fillAsk`, and
    `fillAsk` shows Keep them and Take them out on the Pages and Print tabs.
    Take them out removes them and turns off `iss.fill`.
  - Row 163: every clear starts with nothing picked (`pick: {}`).
  - Row 164: `stagePages` says a stage as whole pages plus a share of panels
    while a page is partway, for the stage bars and `statusText`. Issue cards
    use `fmtPctFine`, and an issue with only its checklist started says No
    story pages checked off yet.
  - Row 166: the new icon steps fold into a Help twirl (`newicon`), and the
    new icon message shows once and says the icon is optional.
  - Going ahead: the big button says Check off Panel 2: Inks, the home card
    says 0 of 20 issues done, the screenshot note names the public progress
    page, and a touch-up on one page says Mark done.
  - `test72.mjs` covers part A. Tests 27, 28, 29, 37 and 67 follow the changes,
    and test 71 waits for the strip's alt words before reading them.
- Phase 12, part A (her answers to rows 128 to 133). She said No to remaking
  the small copies already on her boards (129) and to a crop button in the note
  after pictures go in (133), since she wants the crop and the guides inside Add
  pictures itself. That became step 2 below. The rest:
  - Row 128, how pages look on the board. Shrinking a page in one jump
    (`drawImage`) turns screentones into moiré, so every look now shrinks with
    `shrinkSoft`: tent weights on each axis (`tentWeights`), after a one-step
    drop to 1.5 times the target for very big pages. Smooth stops there.
    Graphic then runs `flatGrays` on both copies (under 80 goes black, under 150
    to 136, under 220 to 204, the rest white, with a 1 pixel box blur first on
    the big copy). Most detail keeps the big copy 2,400 pixels long
    (`PIC_LONG_DETAIL`, through `lookLong`) where the others keep 1,600. PDF
    pages render at 1.5 times the size they're kept (`pdfLong`, at most 3,000
    pixels), since pdf.js shrinking a 600 dpi page straight to 1,600 already
    breaks up 60 line tones before `shrinkSoft` sees them. The look is `imp.look`, kept per device in
    `thumbthumb-piclook` and picked with three `data-a="imp-look"` radio
    buttons. Their previews (`impPreview`) come from the first page, at the spot
    with the most tone (`toneSpot`). A picture's id ends in `-s`, `-g` or `-d`
    (`lookTag`), so the same file can come in again another way. Her note asked
    the panel to say the reason is screentone moiré, and the line under the
    heading says it.
  - Row 130, where each picture lands: `impStripHTML` shows the first eight
    pictures (`impThumbs`) with the page each lands on (`impLanding`), for all
    three choices, then "and N more". Each small picture's alt words name what
    is coming in (`pieceName`), so a wide sheet split for the cover reads as
    page 1, right half. The two choices with a page picker each
    keep their own page (`imp.at` for On the pages, `imp.after` for As new
    pages).
  - Row 131, shorter words: one line under each choice, the long words in each
    choice's hover and hold text, and the buttons with the sync note in a
    sticky `.impfoot`.
  - Row 132: the note under the buttons follows `syncOn()`.
  - Row 133 her way: once the pictures are in, `runImport` opens the crop as
    step 2 (`openCrop(1, true, said)`, so `ui.crop.step`) on the first page that
    got a picture, with Every single page picked, the guides open and drawn on
    the box (`.gbleed` and `.gsafe`, placed in `cropDraw` from the guide inches)
    and a Skip this step button. The message about how many went in becomes
    the step's first line. `cropStart` starts the box on the trim when the
    picture's shape matches the trim plus its bleed.
  - `test71.mjs` covers part A. Fourteen older tests that add pictures now
    skip step 2 (test 31 does it in `waitDone`).
- Phase 11 (her answers to the audit's rows 122 to 127). She said No to taking
  issues 19 and 20 out (122) and to moving the tracker's saves out of the
  public repo (123), so both stay as they are. The rest:
  - Row 124, a dot for changes GitHub doesn't have. A device with sync off
    remembers when it first changed something (`sync.meta.loose`, set in
    `looseMark` from `saveNow`). It also reads GitHub's copy from
    raw.githubusercontent.com (`ghPeek`: once a second after opening, when it
    comes back on screen at most every five minutes, when it's back online, and
    when the Sync sheet opens), with no key and no API limit, and keeps when that
    copy was last changed and the whole thing as `snap()` text (`sync.gh`).
    `aheadCheck` sets `sync.ahead` (this device has changes GitHub doesn't) and
    `sync.same` (it matches GitHub exactly). Matching GitHub again, after an Undo
    say, forgets the loose change. Without GitHub, a remembered loose change
    still counts. Changes made before this version count when they're newer than
    GitHub's copy and different from it. The heart gets a yellow dot
    (`.sloose`, `heartDot`) with sync off and `sync.ahead`, or with a sync
    problem and changes waiting (`sync.meta.dirty`). While changes only wait a
    few seconds, the yellow heart says it already. `offSay` writes the words for
    the heart's hover and hold text (`syncTip`), the Sync sheet and a line at the
    top of the Sync card (`looseLine`, updated in place by `looseShow` so a key
    half pasted stays), and the card's badge carries the dot (`syncBadge`).
    Disconnecting with changes that never went up keeps them loose. Nothing here
    goes in `progress.json`, so `SCHEMA` stays 20.
  - Row 125, bigger controls on touch screens: an `@media (pointer:coarse)`
    block near the end of the styles brings the crumbs, the view switches
    (Progress bar, Book map, Pages, Panels), each paper's × (with more room
    around it), the stage switches in Settings, and everything else a sweep on
    the iPad found under 36 points (the heart, the tabs, issue numbers, the round
    up and down buttons, the × buttons, chips, the color and background picks and
    the page screenshot twirl) to 36 or more. Full-width rows and bars and links
    inside sentences stay as they are. A computer keeps the old sizes.
  - Row 126, Settings groups that fold: each group is `setgrp(id, names,
    inner)`, a `.setgrp` holding its heading (a `button.setup-head` with a twirl,
    `data-a="setgrp-fold"`), a line naming its cards that shows while it's shut
    (`.setgrp-sum`), and the cards (`.setgrp-in`). They start open, and the
    device keeps the shut ones in `-setfold`. A shut This device carries a dot
    for sync trouble or loose changes and its New icon badge (`setgrpBadge`), so
    nothing that needs her hides in there. View-only devices can fold them too.
    Section folds now refresh their hover words after a tap, like the groups.
  - Row 127, a soft eraser in Sketch & Edit: the eraser has an Opacity slider
    (`ed.eop`, saved with the editor's choices, `data-f="ed-eop"`) before its
    Size. A stroke it rubs across a pasted piece keeps it as `o` on the stroke in
    `er`, and only when it's under 1. The page's SVG draws that stroke in the
    mask at that opacity (`stroke-opacity`, with `color-interpolation="sRGB"`
    on the mask so browsers agree), and canvases cut it out at that
    `globalAlpha`, so one stroke at 50% leaves half the piece and two leave a
    quarter. Pen strokes, lines, boxes, white boxes and balloons still come off
    whole. Older copies of ThumbThumb drop `o` when they read a board, so a
    device still on an old copy would sync soft strokes back as full ones; the
    service worker gets every device the new copy the next time it opens online.
  - `test70.mjs` covers all four, and test 29 reads the Settings groups
    inside their new wrappers.
- Phase 10, part C (row 89, the audit): every tracker screen with her real
  progress, on an iPad sideways and upright, a phone and a computer, plus
  sends, notes, sync and the Home Screen apps. Nothing ran off the screen, cut
  words or threw an error. The findings are rows 122 to 127 in the plan doc,
  with pictures: issues 19 and 20 (Volume One has 18), the public
  `progress.json` holding her scripts and notes, a sign when a device has
  changes GitHub doesn't, bigger touch targets, folding Settings groups in the
  tracker and a soft eraser for pasted pieces. Her answers become phase 11.
- Touch-up words can change. Tapping the words on a page changes them on that
  page or panel only (the box still checks it off). Rename, in the Checklist
  tab's Touch-ups card, changes every page in the issue, or every issue with
  its switch on. Finished touch-ups can be renamed there too. Two touch-ups
  on one page or panel that end up with the same words and the same check
  become one (`fxDedupe`). The new words take the old ones' place in the
  device's recent list (`-fxrecent`), and suggestions only list words some
  page still uses, so old wording drops out once nothing uses it.


## Old handoff notes

What the README used to say about picking this up in a new chat, kept for the
history. The handoff doc is the current version.

handoff doc, ThumbThumb and the tracker: starting a new chat
(https://claude.ai/artifact/NwD5edCrA6LLXNCCyyEFVD). It has the goal, her
rules, what's done, what went wrong and what's next. The plan doc, with every
numbered row and her answers, is https://claude.ai/artifact/HvUP9srFF8JkBg8XpofP2A.
In short:

- This codebase is Claude's. What it's for and how it's built are Claude's
  call, and Claude is the one who keeps building on it, so keep it clean
  enough to come back to.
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
- ThumbThumb (renamed from Thumby): phase 1, the board, came out with version
  18. Phases 2 (pictures), 3 (drawing) and 4 (looks, outlines, stars, page
  versions, layouts, Settings at the top, tabs in the bar, the left tool column,
  selection with copy and paste) are out too, and so are the audit round (links,
  the picker, the status line and Key, Off the board) and round two (maybe
  marks, sides, Sketch & Edit, layers, covers). Phase 5 is out: Send to the
  tracker (version 20), round three, board sync and printing, and so is round
  four (Big moment removed, hold a button to see what it does, the Send and sync
  dots, her Sketch & Edit notes), round five (explanations on every tracker
  control, pacing cards that match her Issue 1 card sheets, and a `.gitignore`
  for the private files), and the first part of round six's phase 1 (device
  names, the layout showing stays on each device, a note and Undo for sync, sync
  history, and the GitHub key in ThumbThumb's Settings) and part two (ThumbThumb
  as its own Home Screen app with its own icon, sharing pages and sends with the
  tracker through GitHub), and the first part of phase 2 (the Pencil always
  wins, finger taps for undo and redo, Undo and Redo at the top of the left
  column, and no Hand on touch screens), the second (Copy and Paste in the left
  column, copies of picked marks, Duplicate, corners to size drawings, and one
  Deselect), the third (every tool on the left with Layers pinned on the right,
  one Whiteout, a hint for every tool, Snap straight, 15 degree turns, and an
  eraser that rubs out bits of pasted pieces) and the fourth (keys that start
  like Clip Studio Paint's and change in Settings), and the first part of phase
  3 (words: picking with the words tools, a words box next to the balloon with
  bold and italic, words that never split, sizes, colors and no white) and the
  second (lettering in Comic Neue, with Architects Daughter and Gochi Hand as
  picks, in capitals with the crossbar rule), and phase 4 (a line naming hidden
  layers, Clear for each layer, a white background, gray for what hangs off the
  page, and guides), and phase 5 (one header row with a dropdown for versions,
  a clean Flip through, a double tap to open Sketch & Edit, the Key beside the
  board in three rows, two kinds of marks, and the Tracker & Notes tab), and
  phase 6 (a sheet calculator under Add, covers, inserts and extras that work
  like story pages, and a selection that cuts up pasted pieces), and phase 7
  (PDF names, a switch each for covers, inserts and extras, wall pages, a title
  page, big cards with backs, and the folded dummy). On December 11 she asked
  to keep going phase by phase without breaks, making each phase live before
  starting the next. Phase 8's row says to sketch how it works with her before
  building it, so its plan is in the doc for her answer. Her
  December 10 notes on the Home Screen apps, the icons, a dropdown for the
  fonts and font names in capitals went into phase 9, and so did her December
  11 notes (rows 70 to 77: opacity and size sliders, colors for words and
  panels, the keys inside Sketch & Edit, pressing a tool's key again to switch
  its kind, clearer key explanations, Settings in groups that fold, and red
  graph paper by default in both apps, with three styles each to pick from),
  and her early morning December 11 notes (rows 78 to 88: more page marks,
  plainer words in both apps, bigger names for the two kinds of marks, the bar
  grouped by color, more numbers in Tracker & Notes, colors for two tab icons,
  versions beside the page name, the page turn question in Flip through,
  touch-ups under the notes, moiré, and a name for the tracker). Phase 10 is a
  full audit of the tracker and the link between the apps, and phase 11 is her
  answers to it (rows 122 to 127). Each audit round is a
  table in her Claude doc "ThumbThumb audit and cleanup plan"
  (https://claude.ai/artifact/HvUP9srFF8JkBg8XpofP2A), newest round on top,
  where she answers Yes, No or Later per row. "Send this order" is the remedy
  for her question about tracker info following a moved page: tiles already
  carry their tracker page by id, and sending the order rewrites the tracker's
  page order so the notes, stages and touch-ups move for real. All the phases
  are planned in her Claude doc "Next up: the pacing board and small tracker
  fixes" (https://claude.ai/artifact/Xx6GT2sZSvUx86Q4bXPRgv). Her answers: she
  works on an iPad with a pencil and a computer (and sometimes her phone), keys
  should follow Clip Studio Paint with P to draw, pictures sync through a
  separate GitHub repo, tiles show the tracker's stage progress, no beat titles
  (just page numbers), and yes to a one-way "Send this order to the tracker"
  with a preview.
- Version 19 did the reorganization she said yes to (issue Notes stay on the
  Checklist tab, the Page turns view is gone) and the Google Doc link.
- She'll name the tracker app herself later. App Store versions of both apps
  wait until she has them figured out for herself.
- Parked for later: importing crit notes and an ashcan feedback tally.
- The four old data snapshots already in `old/` (`her-data-1130`, `-1204`,
  `-live`, `-v6`) stay; she said to keep them. Don't add new ones.
