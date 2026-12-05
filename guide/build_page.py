# Puts the converted guide into the page template. Each group of steps is a big box that opens and closes,
# and each step inside it is a smaller box that opens and closes too.
import re, html, datetime, zoneinfo
body = open('body.html').read()
# Page ranges read with a plain hyphen (4-5, not an en dash).
body = re.sub(r'(\d)–(\d)', r'\1-\2', body)
# A note in brackets right after a bold menu setting reads better plain.
body = re.sub(r'</strong><strong> \(([^)]*)\)</strong>', r'</strong> (\1)', body)
body = body.replace('</figure>', '</figure><p class="fighint">Slide the drawing sideways to see the rest of it.</p>', 1)

# Split into sections at each heading.
parts = re.split(r'(?=<h2 id=")', body)
sections = {}
order = []
for part in parts:
    m = re.match(r'<h2 id="([^"]+)">(.*?)</h2>', part, re.S)
    if not m:
        assert not part.strip(), 'text before the first heading'
        continue
    sections[m.group(1)] = (m.group(2), part[m.end():].strip())
    order.append(m.group(1))

groups = [
    ('start', 'Start here', 'Words you\'ll see and the one-time setup', ['words-you-ll-see', 'one-time-setup-install-the-preset']),
    ('studio', 'In Clip Studio and InDesign', 'Before Step 1 through Step 5', ['before-step-1-set-up-the-clip-studio-project', 'step-1-export-the-pages-from-clip-studio', 'step-2-open-the-template', 'step-3-place-the-pdf', 'step-4-fit-the-art-issue-1-only', 'step-5-save-and-check-the-indesign-file']),
    ('file', 'Making the print file', 'Steps 6 through 9', ['step-6-print-booklet-to-a-postscript-file', 'step-7-turn-the-ps-into-a-pdf-with-distiller', 'step-8-check-the-pdf', 'step-9-put-the-pdf-on-the-usb-stick']),
    ('finish', 'Printing and finishing', 'Steps 10 and 11, cover spreads and color pages', ['step-10-print-at-the-copier', 'step-11-fold-staple-and-trim', 'full-spread-covers', 'color-pages-and-pencil-test-prints']),
    ('trouble', 'Troubleshooting', 'Fixes for the usual problems', ['troubleshooting']),
]
used = [k for g in groups for k in g[3]]
missing = [k for k in order if k not in used]
assert not missing, missing
assert len(used) == len(set(used)) and all(k in sections for k in used), 'unknown or doubled section'

CHEV = '<span class="tw" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M12 18l12 12 12-12" fill="none" stroke="#2a1f3d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
out = []
for key, title, sub, ids in groups:
    if len(ids) == 1:
        sid = ids[0]
        _, inner = sections[sid]
        out.append(f'<details class="box" id="{sid}" data-key="{sid}"><summary><span class="bt"><b>{html.escape(title)}</b><small>{html.escape(sub)}</small></span>{CHEV}</summary>'
                   f'<div class="boxbody solo">{inner}</div></details>')
        continue
    subs = ''.join(f'<details class="sub" id="{sid}" data-key="{sid}"><summary><span>{sections[sid][0]}</span>{CHEV}</summary><div class="subbody">{sections[sid][1]}</div></details>' for sid in ids)
    out.append(f'<details class="box" id="g-{key}" data-key="g-{key}"><summary><span class="bt"><b>{html.escape(title)}</b><small>{html.escape(sub)}</small></span>{CHEV}</summary>'
               f'<div class="boxbody">{subs}</div></details>')

title = open('title.txt').read().strip()
when = datetime.datetime.now(zoneinfo.ZoneInfo('America/Chicago')).date()
page = (open('template.html').read()
        .replace('__BODY__', '\n'.join(out))
        .replace('__TITLE__', html.escape(title))
        .replace('__DATE__', f'{when:%B} {when.day}, {when.year}'))
open('index.html', 'w').write(page)
print('built', len(page), 'boxes', len(groups), 'sections', len(used))
