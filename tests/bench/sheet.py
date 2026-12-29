# Puts pictures side by side with a number, a title and a label on each, for a pop-up question or the plan doc.
#   from sheet import *
#   sheet('1.png', '1.  Send\'s Page art switch', [[cell(crop('now.png', (820, 0, 2388, 1668)), 942, 'Now'), cell(crop('then.png', (820, 0, 2388, 1668)), 942, 'With my pick')]])
# Boxes are left, top, right, bottom in the picture's own pixels. Two cells of 942 fill a row, and three of 616 do too.
# Take the pictures with live.mjs or harness.mjs on her real pages. For what a change would look like, change the page
# itself with evaluate() first, so the app draws it.
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/opentype/inter/Inter-%s.otf'; INK = (40, 30, 50); SOFT = (90, 75, 100); EDGE = (120, 100, 130)
font = lambda kind, size: ImageFont.truetype(F % kind, size)
def crop(path, box=None): i = Image.open(path).convert('RGB'); return i.crop(box) if box else i
def cell(img, w, label, note=''):
    img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS); lines = note.split('\n') if note else []; h = 64 + 38 * len(lines)
    c = Image.new('RGB', (w, h + img.height + 4), 'white'); d = ImageDraw.Draw(c); d.text((0, 8), label, INK, font=font('SemiBold', 34))
    for k, l in enumerate(lines): d.text((0, 54 + k * 38), l, SOFT, font=font('Medium', 28))
    c.paste(img, (0, h)); d.rectangle((0, h, w - 1, h + img.height - 1), outline=EDGE, width=2); return c
def sheet(out, title, rows, W=2000, gap=36, pad=40):
    s = Image.new('RGB', (W, 2 * pad + 70 + sum(max(c.height for c in r) + gap for r in rows) - gap), 'white'); ImageDraw.Draw(s).text((pad, pad - 8), title, INK, font=font('Bold', 44)); y = pad + 70
    for r in rows:
        x = pad
        for c in r: s.paste(c, (x, y)); x += c.width + gap
        y += max(c.height for c in r) + gap
    s.save(out); return s.size
