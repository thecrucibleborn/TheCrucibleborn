# Puts the converted guide into the page template, with a grouped table of contents built from the headings.
import re, html
body = open('body.html').read()
body = re.sub(r'(\d)\u2013(\d)', r'\1-\2', body)
heads = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)
by = {k: v for k, v in heads}
def li(k): return f'<li><a href="#{k}">{by[k]}</a></li>'
groups = [
    (None, ['words-you-ll-see', 'one-time-setup-install-the-preset']),
    ('In Clip Studio and InDesign', ['before-step-1-set-up-the-clip-studio-project', 'step-1-export-the-pages-from-clip-studio', 'step-2-open-the-template', 'step-3-place-the-pdf', 'step-4-fit-the-art-issue-1-only', 'step-5-save-and-check-the-indesign-file']),
    ('Making the print file', ['step-6-print-booklet-to-a-postscript-file', 'step-7-turn-the-ps-into-a-pdf-with-distiller', 'step-8-check-the-pdf', 'step-9-put-the-pdf-on-the-usb-stick']),
    ('Printing and finishing', ['step-10-print-at-the-copier', 'step-11-fold-staple-and-trim', 'full-spread-covers', 'color-pages-and-pencil-test-prints']),
    (None, ['troubleshooting']),
]
used = [k for _, ks in groups for k in ks]
missing = [k for k, _ in heads if k not in used]
assert not missing, missing
toc = ''
for name, ks in groups:
    items = ''.join(li(k) for k in ks)
    toc += f'<li class="grp"><b>{name}</b><ul>{items}</ul></li>' if name else items
toc = f'<nav class="toc" aria-label="Contents"><h2 class="tochead">Contents</h2><ul>{toc}</ul></nav>'
body = body.replace('</figure>', '</figure><p class="fighint">Slide the drawing sideways to see the rest of it.</p>', 1)
title = open('title.txt').read().strip()
page = open('template.html').read().replace('__TOC__', toc).replace('__BODY__', body).replace('__TITLE__', html.escape(title))
open('index.html', 'w').write(page)
print('built', len(page))
