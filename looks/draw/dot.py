# DotGothic16 made easier to read for YOUTOPIA: thicker lines, wider letters, and letters that sit closer together.
# The original gives every letter the same room, so an i or an l floats in a gap. python3 dot.py from this folder writes
# ../fonts/dotyou-400.woff2 and -700.woff2 from ../fonts/dotgothic16-400.woff2. It needs fonttools, brotli and skia-pathops.
import os, sys; os.chdir(os.path.dirname(os.path.abspath(__file__)))
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.reverseContourPen import ReverseContourPen
import pathops
SRC = '../fonts/dotgothic16-400.woff2'
# Letters with three legs need more room than the rest, or their insides close up.
ROOMY = {'W': 1.30, 'w': 1.26, 'M': 1.22, 'm': 1.30, '&': 1.10, '%': 1.14, '@': 1.2}
def make(out, name, weight, dx, dy, wide=1.0, side=None, space=None):
    # dx and dy: how much thicker each line gets, across and down, in thousandths of the size. wide: how much wider the
    # letters get. side: the room on each side of a letter, or None to keep every letter's room as it was.
    f = TTFont(SRC); gs = f.getGlyphSet(); glyf = f['glyf']; hm = f['hmtx']; done = {}; cm = f.getBestCmap(); roomy = {cm[ord(c)]: k for c, k in ROOMY.items() if ord(c) in cm} if side is not None else {}
    for g in f.getGlyphOrder():
        p = pathops.Path(); gs[g].draw(p.getPen(glyphSet=gs))
        if not p.bounds or p.bounds == (0, 0, 0, 0):
            w = hm[g][0]; done[g] = (None, round(space if space and w == 500 else w * (wide if side is None else 1))); continue
        p.simplify(fix_winding=True); u = pathops.Path(); pen = u.getPen(); k = wide * roomy.get(g, 1)
        for sx, sy in ((-dx / 2, -dy / 2), (dx / 2, -dy / 2), (-dx / 2, dy / 2), (dx / 2, dy / 2)): p.draw(TransformPen(pen, (k, 0, 0, 1, sx, sy)))
        u.simplify(fix_winding=True); x0, y0, x1, y1 = u.bounds; w = hm[g][0]
        if side is None or w != 500: adv, off = round(w * wide), 0
        else: s = side * 1.4 if x1 - x0 < 170 else side; adv, off = round(x1 - x0 + s * 2), s - x0   # an i or an l is all stem, so it gets a bit more
        t = TTGlyphPen(None); u.draw(TransformPen(ReverseContourPen(t), (1, 0, 0, 1, off, 0))); done[g] = (t.glyph(), adv)
    for g, (gl, adv) in done.items():
        if gl is not None: gl.recalcBounds(glyf); glyf[g] = gl; hm[g] = (adv, gl.xMin)
        else: hm[g] = (adv, 0)
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = name if r.nameID != 6 else name.replace(' ', '')
    f['OS/2'].usWeightClass = weight
    for t in ('fpgm', 'prep', 'cvt ', 'gasp', 'hdmx', 'VDMX', 'LTSH', 'DSIG', 'GPOS', 'vmtx', 'vhea', 'VORG'):
        if t in f: del f[t]
    f['hhea'].advanceWidthMax = max(a for a, _ in hm.metrics.values()); f.flavor = 'woff2'; f.save(out); print(out, os.path.getsize(out))
if __name__ == '__main__':
    make('../fonts/dotyou-400.woff2', 'DotGothic16 YOUTOPIA', 400, 34, 16, 1.09, 37, 410)
    make('../fonts/dotyou-700.woff2', 'DotGothic16 YOUTOPIA Bold', 700, 54, 28, 1.06, 32, 410)
