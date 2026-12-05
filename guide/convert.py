# Turns the print guide doc (its XML) into a standalone HTML page for thecrucibleborn.com/print-guide/.
# Suggested insertions nobody accepted yet are left out, the same way the doc reads today.
import re, html, xml.etree.ElementTree as ET, json, sys

xml = open('/tmp/guide.xml').read()
root = ET.fromstring(xml)
PREFIX = 'mzp291f04f5'
def fid(el):
    i = el.get('id', '')
    return PREFIX + i if i.startswith('.') else i
def slugify(t):
    return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', t.lower())).strip('-')[:60]

# every in-page link target, and a readable id for each heading
targets = set(h[1:] for h in re.findall(r"href='(#[^']+)'", xml))
ids = {}
for p in root.iter('paragraph'):
    if p.get('heading'):
        ids[fid(p)] = slugify(''.join(p.itertext()))
n = 0
for p in root.iter('paragraph'):
    f = fid(p)
    if f in targets and f not in ids:
        n += 1; ids[f] = f'p{n}'

def link(href):
    if href.startswith('#'):
        return '#' + ids.get(href[1:], href[1:])
    return href

def inline(el):
    out = html.escape(el.text or '', quote=False)
    for ch in el:
        t = ch.tag
        if t == 'ins' or ch.get('suggest') == 'ins' or t == 'comment':
            inner = ''
        elif t == 'bold':
            inner = '<strong>' + inline(ch) + '</strong>'
        elif t in ('italic', 'i', 'em'):
            inner = '<em>' + inline(ch) + '</em>'
        elif t == 'code':
            inner = '<code>' + inline(ch) + '</code>'
        elif t == 'link':
            href = link(ch.get('href', ''))
            ext = '' if href.startswith('#') else ' target="_blank" rel="noopener"'
            inner = f'<a href="{html.escape(href)}"{ext}>' + inline(ch) + '</a>'
        else:  # del and anything else: keep the words
            inner = inline(ch)
        out += inner + html.escape(ch.tail or '', quote=False)
    return out

def para_inner(p):
    s = ''
    for ch in p:
        if ch.get('suggest') == 'ins' or ch.tag in ('ins', 'comment'):
            continue
        if ch.tag == 'text':
            s += inline(ch)
        elif ch.tag == 'date':
            s += ch.get('value', '')
        elif ch.tag == 'mention':
            s += html.escape(ch.get('name', ''))
        else:
            s += inline(ch)
    return s.strip()

SVG_COLORS = {'ink': '#0e2a1b', 'quiet': '#456352', 'edge': '#9bbfaa', 'accent': '#ff00ab', 'tint': '#ffe0f2'}
def embed_svg(el):
    code = json.load(open('/home/claude/guide/embed.json'))['value']['code']
    svg = code[code.index('<svg'):code.rindex('</svg>') + 6]
    for k, v in SVG_COLORS.items():
        svg = svg.replace('{' + k + '}', f"'{v}'")
    for a, b in [('fontSize', 'font-size'), ('fontWeight', 'font-weight'), ('textAnchor', 'text-anchor'), ('strokeWidth', 'stroke-width'),
                 ('strokeDasharray', 'stroke-dasharray'), ('markerEnd', 'marker-end')]:
        svg = svg.replace(a + '=', b + '=')
    svg = re.sub(r"\s+data-claude-[\w-]+='[^']*'", '', svg)
    svg = svg.replace("<svg ", "<svg xmlns='http://www.w3.org/2000/svg' ", 1)
    cap = html.escape(el.get('caption', ''))
    return f'<figure class="fig">{svg}<figcaption>{cap.capitalize()}</figcaption></figure>'

def block(el):
    if el.get('suggest') == 'ins':
        return ''
    t = el.tag
    if t == 'paragraph':
        inner = para_inner(el)
        if not inner:
            return ''
        f = fid(el)
        h = el.get('heading')
        if h:
            lvl = {'1': 1, '2': 2, '3': 3}.get(h, 3)
            return f'<h{lvl} id="{ids[f]}">{inner}</h{lvl}>'
        idattr = f' id="{ids[f]}"' if f in ids else ''
        return f'<p{idattr}>{inner}</p>'
    if t == 'list':
        tag = 'ol' if el.get('kind') in ('ordered', 'number', 'numbered') else 'ul'
        items = ''.join(block(li) for li in el)
        return f'<{tag}>{items}</{tag}>' if items else ''
    if t == 'listItem':
        parts = [block(c) for c in el]
        inner = ''.join(parts)
        # a single paragraph in a list item doesn't need its own <p>
        m = re.fullmatch(r'<p>(.*)</p>', inner, re.S)
        if m and inner.count('<p>') == 1:
            inner = m.group(1)
        return f'<li>{inner}</li>' if inner else ''
    if t == 'table':
        rows = [r for r in el if r.tag == 'row' and r.get('suggest') != 'ins']
        out = []
        for r in rows:
            cells = []
            for c in r:
                if c.tag != 'cell' or c.get('suggest') == 'ins':
                    continue
                inner = ''.join(block(x) for x in c)
                m = re.fullmatch(r'<p>(.*)</p>', inner, re.S)
                if m and inner.count('<p>') == 1:
                    inner = m.group(1)
                tag = 'th' if c.get('header') == 'true' else 'td'
                cells.append(f'<{tag}>{inner}</{tag}>')
            out.append('<tr>' + ''.join(cells) + '</tr>')
        head = [o for o in out if '<th>' in o]
        body = [o for o in out if '<th>' not in o]
        return f'<div class="tablewrap"><table>{"<thead>" + "".join(head) + "</thead>" if head else ""}<tbody>{"".join(body)}</tbody></table></div>'
    if t == 'embed':
        return embed_svg(el)
    return ''

blocks = [b for b in list(root) if b.tag not in ('pending-suggestions', 'suggestions')]
title = ''.join(blocks[0].itertext()).strip()
html_parts = []
i = 1
# skip the date and name line under the title; the page says when it was copied over instead
if blocks[1].tag == 'paragraph' and blocks[1].find('date') is not None:
    i = 2
# the doc's own Contents list becomes the page's table of contents
toc = ''
if ''.join(blocks[i].itertext()).strip() == 'Contents' and blocks[i + 1].tag == 'list':
    toc = '<nav class="toc" aria-label="Contents"><h2 class="tochead">Contents</h2>' + block(blocks[i + 1]) + '</nav>'
    i += 2
for b in blocks[i:]:
    html_parts.append(block(b))
body = '\n'.join(p for p in html_parts if p)
open('/home/claude/guide/body.html', 'w').write(body)
open('/home/claude/guide/toc.html', 'w').write(toc)
open('/home/claude/guide/title.txt', 'w').write(title)
print('title:', title)
print('body chars:', len(body), 'toc chars:', len(toc))
print('ids:', len(ids))
