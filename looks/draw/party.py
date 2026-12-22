# The 90s JRPG set: her tools as an adventuring party, sprites with a job hat each. Darker lines, richer ramps, two-pixel eyes.
from px import *
from pets import NAMES
K='#14122e'; W_='#ffffff'
R=dict(paper=('#ffffff','#f3efe2','#c9bfae'),yellow=('#fff29a','#f7c53a','#c67a1c'),wood=('#ffe9c4','#e8b982','#a86f3e'),metal=('#ffffff','#b9c6de','#6d7ba6'),gold=('#fff6b0','#f0be3c','#a96a14'),violet=('#c9a2ff','#8a55d8','#4f2a94'),green=('#b4f07a','#55b848','#23703c'),teal=('#a8f5e4','#35b8a4','#14706c'),pink=('#ffd0e4','#f084b4','#a84480'),orange=('#ffd59a','#f0913a','#a8501a'),gray=('#f2f2fa','#b4b8cc','#6e7494'),brown=('#e0b07a','#a4683a','#5f3518'),ink=('#7f86d8','#3f46a8','#20205e'),white=('#ffffff','#f4f6ff','#b9c0e0'),leaf=('#d9ff9c','#7ed04a','#3a8a34'))
GBA=False
R2=dict(paper=('#ffffff','#fffbe8','#e6d6c0'),yellow=('#fffbb0','#ffd83c','#f09a28'),wood=('#fff0d0','#ffd2a0','#e09a60'),metal=('#ffffff','#d8e6fa','#94aede'),gold=('#fffcc0','#ffd048','#e8902c'),violet=('#e6ccff','#b088f8','#7c54d0'),green=('#d4ff98','#84e05c','#40a850'),teal=('#c8fff0','#5ce0c8','#2ca49c'),pink=('#ffe4f0','#ffa4cc','#e86ca4'),orange=('#ffe4b0','#ffa84c','#e87030'),gray=('#ffffff','#d6d8ec','#9ca2c8'),brown=('#ffd4a0','#d8945c','#a05c38'),ink=('#b4bcff','#7078f0','#4844b8'),white=('#ffffff','#ffffff','#cfdaf4'),leaf=('#ecffb4','#a8ec60','#5cb848'))
def feet(s,x1,x2,y=28,r='brown'):
    for x in (x1,x2): s.part(rect(x,y,4,3),R[r],dither=False)
def face(s,x,y,g=3,m='flat',blush=True):
    for o in (-1,1):
        X=x+o*g+(0 if o>0 else -1)
        if GBA: s.dots([(X+a,y+b) for a in (0,1) for b in (-2,-1,0,1)],K).dots([(X,y-2),(X,y-1)],W_).dots([(X+1,y+1),(X,y+1)],'#6a7cf0')
        else: s.dots([(X,y-1),(X+1,y-1),(X,y),(X+1,y),(X,y+1),(X+1,y+1)],K).dots([(X,y-1)],W_)
    if blush: s.dots([(x-g-2,y+2),(x-g-1,y+2),(x+g+1,y+2),(x+g+2,y+2)],'#f58a8a')
    if m=='smile': s.dots([(x-1,y+2),(x,y+3),(x+1,y+2)],K)
    if m=='open': s.dots([(x-1,y+2),(x,y+2),(x+1,y+2),(x,y+3)],K)
    if m=='flat': s.dots([(x-1,y+3),(x,y+3)],K)
def brows(s,x,y,g=3):
    s.dots([(x-g-2,y-4),(x-g-1,y-3),(x-g,y-2),(x+g+2,y-4),(x+g+1,y-3),(x+g,y-2)],K)
def sweat(s,x,y): s.stamp(['.k.','kbk','kbk','.k.'],x,y,{'k':K,'b':'#8fe0ff'})
def happy(s,x,y,g=3):
    for o in (-1,1):
        X=x+o*g; s.dots([(X-1,y),(X,y-1),(X+1,y)],K)
    s.dots([(x-1,y+2),(x,y+3),(x+1,y+2)],K).dots([(x-g-2,y+2),(x-g-1,y+2),(x+g+1,y+2),(x+g+2,y+2)],'#f58a8a')
def crown(s,cx,y,r='gold'): s.part(poly([(cx-6,y+5),(cx-7,y-1),(cx-3,y+2),(cx+.5,y-2),(cx+4,y+2),(cx+8,y-1),(cx+7,y+5)]),R[r],dither=False); s.dots([(cx,y+3)],'#ff8fc4').dots([(cx-4,y+3),(cx+4,y+3)],'#8fe8ff')
def make(n):
    s=Spr(K)
    if n=='thumbs':   # the hero: a comic page in a green cape
        s.part(poly([(4,13),(27,13),(31,30),(0,30)]),R['green']); feet(s,9,18); s.part(rect(7,8,18,21),R['paper'])
        for x,y,w,h,c in ((9,10,6,5,'#7fc8f0'),(17,10,6,5,'#f0a0c0')): s.fill(rect(x,y,w,h),K); s.fill(rect(x+1,y+1,w-2,h-2),c)
        face(s,16,20,4,'smile'); crown(s,15,3)
    if n=='pencil':   # the mage: the sharpened end is the hat
        feet(s,10,17); s.part(rect(9,14,13,15),R['yellow']); s.fill(rect(9,26,13,3),R['pink'][1]); s.fill(rect(9,25,13,1),R['metal'][1]); s.fill(rect(9,24,13,1),K); s.part(poly([(9,12.6),(22,12.6),(15.6,-.5)]),R['wood']); s.fill(poly([(13.4,3.8),(17.8,3.8),(15.6,-.6)]),'#3a3560'); s.part(poly([(3,14.6),(6,11.5),(25,11.5),(28.6,14.6)]),R['violet'],dither=False); s.part(star(15.5,11.6,3.4,1.5),(None,'#ffe35c',None)); face(s,15,18,3)
        s.part(rect(26,12,2,18),R['brown'],dither=False); s.part(ell(26.5,10,2.4,2.4),R['teal'],dither=False)
    if n=='nib':      # the knight
        feet(s,9,18,28,'gray'); s.part(poly([(7,11),(24,11),(25,19),(16.6,31),(15,31),(6,19)]),R['metal']); s.line(15,23,15,29); s.dots([(15,22),(16,22)],K); s.part(ell(15.5,9,8.6,7)&(yy<=11),R['metal']); s.fill(rect(9,10,14,2),K); s.part(poly([(14,2),(17,2),(24,-2),(27,3),(20,5)]),R['pink'],dither=False); face(s,15,16,3)
        s.part(poly([(24,15),(31.5,15),(31.5,22),(27.8,27),(24,22)]),R['gold'],dither=False)
    if n=='bubble':   # the bard
        feet(s,10,17); s.part(ell(15.5,18,13,9)|poly([(5,24),(12,25),(3.4,30.6)]),R['white']); face(s,15,17,4,'open'); s.part(poly([(5,11),(9,5),(20,4),(27,9),(25,12)]),R['green'],dither=False); s.part(poly([(19,6),(25,-1),(30,1),(24,8)]),R['orange'],dither=False)
    if n=='tone':     # the thief
        feet(s,9,18); s.part(rect(6,7,20,22),R['paper'],dither=False)
        for j,y in enumerate(range(18,28,3)):
            for x in range(8,25,3): s.dots([(x,y)]+([(x+1,y)] if x>13 else [])+([(x,y+1),(x+1,y+1)] if x>18 else []),K)
        s.part(rect(5,9,22,5),R['violet'],dither=False); face(s,16,11,4,'',False); s.dots([(11,10),(12,10),(19,10),(20,10)],W_); s.part(poly([(26,9),(31,7),(31,11),(27,13)]),R['violet'],dither=False)
    if n=='script':   # the scholar
        feet(s,9,18); s.part(rect(7,9,18,20),R['paper'],dither=False)
        for y in (22,25): s.fill(rect(10,y,12 if y<25 else 8,1),'#a79fc0')
        face(s,16,16,4,'flat'); 
        for x in (9,17): s.fill((rect(x,13,6,6)&~rect(x+1,14,4,4)),'#c07a1c')
        s.fill(rect(15,15,2,1),'#c07a1c'); s.part(poly([(15.5,-.5),(30,5),(15.5,10),(1.5,5)]),R['ink'],dither=False); sweat(s,4,12); s.line(25,6,25,11,'#f0be3c'); s.dots([(24,12),(25,12),(26,12)],'#f0be3c')
    if n=='ruler':    # the warrior
        feet(s,10,17); s.part(rect(9,8,13,21),R['leaf'],dither=False)
        for i,y in enumerate(range(10,28,2)): s.fill(rect(9,y,4 if i%2==0 else 2,1),K)
        face(s,17,18,2,'flat',False); s.dots([(13,14),(14,15),(20,14),(19,15)],K); s.part(ell(15.5,8,8.4,5.4)&(yy<=9),R['gray']); s.part(poly([(7,7),(1,3),(2,-1),(8,3)]),R['wood'],dither=False); s.part(poly([(24,7),(30,3),(29,-1),(23,3)]),R['wood'],dither=False)
        s.part(rect(26,11,3,13),R['metal'],dither=False); s.part(rect(24,23,7,2),R['gold'],dither=False); s.part(rect(26,25,3,4),R['brown'],dither=False)
    if n=='eraser':   # the healer
        feet(s,9,18); s.part(rect(5,11,21,18),R['pink']); s.part(rect(5,21,21,8),R['white'],dither=False); s.fill(rect(5,24,21,2),'#55c8b4'); face(s,15,16,4,'smile'); s.part(ell(15.5,10,11.4,8.6)&~ell(15.5,14.6,7.6,6.4)&(yy<=14),R['teal']); s.dots([(15,4),(15,5),(15,6),(14,5),(16,5)],'#fff6b0')
        s.part(rect(28,10,2,20),R['gold'],dither=False); s.part(ell(28.5,8,2.8,2.8),R['pink'],dither=False)
    if n=='brush':    # the dancer
        feet(s,10,17); s.part(poly([(10,17),(21,17),(20,29),(11,29)]),R['brown']); s.part(rect(9,11,13,8),R['gold'],dither=False); face(s,15,14,3,'smile'); s.part(poly([(8.4,10.6),(6,6),(10,3),(14,-1),(19,2),(25,1),(24,8),(22,10.6)]),R['violet']); s.part(poly([(24,18),(31,14),(31,20),(25,23)]),R['teal'],dither=False)
    if n=='kneaded':  # the friendly monster
        s.part(ell(10,22,8.6,8)|ell(21,22,9.4,8)|ell(15.5,15,8,7.4),R['gray']); s.part(poly([(9,10),(6,3),(12,8)]),R['wood'],dither=False); s.part(poly([(22,10),(25.6,3),(19.6,8)]),R['wood'],dither=False); face(s,15,17,4,''); s.fill(rect(12,21,8,1),K); s.dots([(13,22),(18,22)],W_)
    if n=='star':     # the fairy
        for o in (-1,1): s.part(poly([(15.5+o*7,16),(15.5+o*15.8,6),(15.5+o*15.8,14),(15.5+o*11,20)]),('#ffffff','#c8f4ff','#7fb8e0'),dither=False)
        s.part(star(15.5,17,14,7.4),R['yellow']); happy(s,15,17,3)
    if n=='heart':    # the princess
        s.part(ell(9.4,14,8,7)|ell(21.6,14,8,7)|poly([(2,17),(29,17),(15.5,31)])|rect(9,10,13,9),R['pink']); s.fill(rect(5,11,3,1),W_); s.fill(rect(4,12,1,3),W_); face(s,15,17,4,'smile'); crown(s,15,3)
    if n=='clock':    # the time mage
        feet(s,8,19,28,'gold'); s.part(ell(15.5,19,11,10.4),R['gold']); s.part(ell(15.5,19,8,7.6),R['white'],dither=False); s.dots([(15,12),(15,26),(9,19),(22,19)],K); face(s,15,18,3,'flat'); s.part(poly([(5,12),(17,-3),(26,11)]),R['ink']); s.part(poly([(1.5,13),(5,10),(27,10),(30,13)]),R['ink'],dither=False); s.dots([(15,5),(14,5),(16,5),(15,4),(15,6)],'#ffe35c')
    if n=='bottle':   # the alchemist
        s.part(rect(12,2,8,5),R['brown'],dither=False); s.part(rect(13,7,6,4),R['white'],dither=False); s.part(poly([(7,11.5),(24,11.5),(28,20),(26,30.6),(5,30.6),(3,20)]),('#ffffff','#d8f0ff','#8fb0d8')); s.fill(poly([(4,20),(27,20),(25.4,29.6),(6,29.6)]),R['ink'][1]); s.fill(rect(4,20,23,1),R['ink'][0]); s.dots([(9,23),(21,24),(12,27),(18,22)],R['ink'][0]); s.part(rect(6,14,19,5),R['brown'],dither=False); s.part(ell(11,16,3.4,3.2),R['teal'],dither=False); s.part(ell(20,16,3.4,3.2),R['teal'],dither=False); s.dots([(15,25),(16,25),(14,24),(17,24)],W_)
    if n=='gear':     # the smith
        g=ell(15.5,19,9.6,9.6)
        for a in range(0,360,45):
            c,d=np.cos(np.radians(a)),np.sin(np.radians(a)); g|=(abs((xx-15.5)*-d+(yy-19)*c)<2.3)&((xx-15.5)*c+(yy-19)*d>0)&((xx-15.5)*c+(yy-19)*d<12.6)
        s.part(g,R['orange']); s.part(ell(15.5,19,6.6,6.2),R['wood'],dither=False); face(s,15,18,3,'flat'); s.part(ell(15.5,9,8,4.6)&(yy<=10),R['teal'],dither=False); s.part(poly([(23,8),(29,5),(28,11)]),R['teal'],dither=False)
    if n=='house':    # the inn
        s.part(rect(22,3,4,8),R['brown'],dither=False); s.part(rect(5,15,22,15),R['paper']); s.part(poly([(0.5,15.5),(15.5,2),(31.4,15.5)]),R['teal']); face(s,15,20,4,'',True); s.part(poly([(12,30),(12,25),(15.5,23),(19,25),(19,30)]),R['brown'],dither=False); s.dots([(17,28)],'#ffe35c'); s.part(rect(26,17,5,5),R['gold'],dither=False)
    if n=='panels':   # the king
        feet(s,8,20); s.part(rect(5,6,22,23),R['paper'],dither=False)
        for x,y,w,h,c in ((7,8,8,6,'#7fc8f0'),(17,8,8,6,'#f0a0c0'),(7,16,18,11,'#ffe9a0')): s.fill(rect(x,y,w,h),K); s.fill(rect(x+1,y+1,w-2,h-2),c)
        face(s,16,20,4,''); s.fill(rect(12,23,8,2),'#ffffff'); s.dots([(13,25),(15,25),(17,25)],W_); crown(s,15,2)
    if n=='scene':    # the wandering mountain, with a tree on it
        feet(s,8,20); s.part(rect(0,3,31,21),R['paper'],dither=False); s.fill(rect(2,5,27,17),'#7fc8f0'); s.part(ell(24.5,9.4,2.8,2.8),R['yellow'],dither=False); s.part(poly([(2,29.6),(14.5,2.4),(28,29.6)]),R['violet']); s.fill(poly([(10.6,11),(14.5,2.4),(18.8,11),(16.6,9.6),(14.8,11.4),(12.8,9.4)]),W_); s.part(ell(4.5,27,6.4,4.6)|ell(26,27,6.4,4.8),R['leaf'],dither=False); face(s,15,19,3,'smile')
    if n=='sync':     # the summoner's orb
        loop(s,15.5,16,13.2,2.8,R['gold'],R['teal']); s.part(ell(15.5,16.4,8.4,8.2),R['violet']); s.fill(rect(11,11,3,1),W_); s.fill(rect(10,12,1,2),W_); face(s,15,17,3,'smile')
    if n=='booklet':  # the squire, with the cover swung open
        feet(s,13,21); s.part(rect(11,9,17,20),R['paper'],dither=False); s.part(rect(10,10,6,18),R['yellow'],dither=False); s.part(poly([(12,9),(1,5.4),(1,25),(12,29.6)]),R['pink'],dither=False); s.part(star(6.4,17,3.8,1.7),R['yellow'],dither=False); face(s,22,18,3,'smile'); s.part(poly([(14,10),(16,4),(24,2.6),(30,7),(29,10)]),R['green'],dither=False); s.part(poly([(24,4),(29,-3),(33,-1),(28,6)]),R['orange'],dither=False)
    if n=='mascot_book':  # the witch
        feet(s,9,18); s.part(rect(5,12,21,18),R['violet']); s.fill(rect(23,13,3,16),R['paper'][1]); s.fill(rect(23,15,3,1),R['paper'][2]); s.fill(rect(23,19,3,1),R['paper'][2]); s.fill(rect(23,23,3,1),R['paper'][2]); s.line(8,12,8,29); face(s,15,20,3,'smile'); s.part(rect(20,20,5,4),R['gold'],dither=False); s.part(poly([(8,10),(18,-4),(20,3),(24,10)]),R['ink']); s.part(poly([(2,12.6),(7,9),(25,9),(30,12.6)]),R['ink'],dither=False); s.fill(rect(9,8,14,1),'#ffe35c')
    return s
if __name__=='__main__': sheet([make(n) for n in NAMES],9,6,'#7cc05c').save('party.png')
