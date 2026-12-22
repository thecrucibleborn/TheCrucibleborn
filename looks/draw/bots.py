# Little robots, one for each tool. White shells, dark glass faces, eyes that light up.
import px
from px import *
from pets import NAMES
px.SOFT=True
K='#26305c'; W_='#ffffff'
R=dict(shell=('#ffffff','#f1f4ff','#bcc6e6'),mint=('#dcfff2','#86efcb','#3cb796'),orange=('#ffe4b8','#ffa44a','#dc6a22'),pink=('#ffe2ee','#ff9ac4','#d85c94'),lime=('#f6ffbc','#cbf257','#80b526'),sky=('#e0f9ff','#92e0f6','#469fcc'),violet=('#eae0ff','#b8a0f6','#7a5fc8'),yellow=('#fffbc6','#ffe050','#e69c2a'),gray=('#e8ecfa','#aab4d2','#6c7aa4'),dark=('#56659c','#26315f','#171f45'),wood=('#fff2dc','#ffd3a4','#dc9660'),putty=('#ffffff','#dcd4f4','#a79acb'))
def box(x,y,w,h,c=1):
    m=rect(x,y,w,h)
    for i in range(c):
        for j in range(c-i):
            for X,Y in ((x+i,y+j),(x+w-1-i,y+j),(x+i,y+h-1-j),(x+w-1-i,y+h-1-j)): m[Y+O,X+O]=False
    return m
def eyes(s,x,y,g,mood,c='#8dffdc'):
    w=W_
    for o in (-1,1):
        X=x+o*g-(1 if o<0 else 0)       # left column of a two wide eye
        if mood in ('open','wink') and not (mood=='wink' and o>0): s.dots([(X,y-1),(X+1,y-1)],w).dots([(X+a,y+b) for a in (0,1) for b in (0,1)],c)
        elif mood=='wink': s.dots([(X-1,y),(X,y),(X+1,y),(X+2,y)],c)
        elif mood=='happy': s.dots([(X-1,y),(X,y-1),(X+1,y-1),(X+2,y)],c).dots([(X-1,y+1),(X+2,y+1)],c)
        elif mood=='mad': s.dots([(X-1 if o<0 else X+2,y-1),(X,y),(X+1,y),(X,y+1),(X+1,y+1)],'#ffb04a')
        elif mood=='sleep': s.dots([(X-1,y+1),(X,y+1),(X+1,y+1),(X+2,y+1)],c)
        elif mood=='squeeze': s.dots([(X+(0 if o<0 else 1),y-1),(X+(1 if o<0 else 0),y),(X+(0 if o<0 else 1),y+1)],c)
        elif mood=='panic': s.dots([(X-1,y-1),(X,y-1),(X+1,y-1),(X-1,y),(X+1,y),(X-1,y+1),(X,y+1),(X+1,y+1)],c)
        elif mood=='cry': s.dots([(X-1,y-1),(X,y-1),(X+1,y-1),(X+2,y-1)],c).dots([(X,y),(X,y+1),(X,y+2)],'#6fc8ff').dots([(X+1,y),(X+1,y+1),(X+1,y+2)],'#c4ecff')
        elif mood=='love': s.stamp(['h.h','hhh','.h.'],X-(1 if o<0 else 0),y-1,{'h':'#ff86ba'})
def visor(s,x,y,w,h,mood,g=None,c='#8dffdc',cut=1): s.part(box(x,y,w,h,cut),R['dark'],dither=False); s.dots([(x+1,y+1),(x+2,y+1)],'#7f90cc'); eyes(s,x+w//2,y+h//2,g or max(3,w//4),mood,c)
def ant(s,x,y,h=3,c='pink'): s.line(x,y,x,y-h,K); s.part(rect(x-1,y-h-2,2,2),R[c],dither=False)
def boots(s,x1,x2,y=28,r='gray'):
    for x in (x1,x2): s.part(rect(x,y,5,3),R[r],dither=False)
def flame(s,x,y): s.stamp(['yyyyy','.oyo.','.oyo.','..o..'],x-2,y,{'y':'#ffe050','o':'#ff8a3c'})
def make(n):
    s=Spr(K); M=MOOD[n]
    if n=='thumbs':     # a page that walks
        ant(s,10,5,2,'lime'); ant(s,22,5,2,'lime'); s.part(box(2,13,3,7),R['orange'],dither=False); s.part(box(27,13,3,7),R['orange'],dither=False); boots(s,8,19); s.part(box(5,5,22,23,2),R['shell'],dither=False); s.part(rect(8,8,7,5),R['mint'],dither=False); s.part(rect(17,8,7,5),R['pink'],dither=False); visor(s,8,16,16,9,M,4)
    if n=='pencil':     # a rocket
        s.part(poly([(8.6,16),(2,25),(2,29),(8.6,26)]),R['orange'],dither=False); s.part(poly([(22.6,16),(29.4,25),(29.4,29),(22.6,26)]),R['orange'],dither=False); flame(s,16,28); s.part(rect(9,10,14,15),R['yellow'],dither=False); s.part(rect(9,24,14,4),R['pink'],dither=False); s.part(poly([(8.6,10),(23,10),(15.8,-1)]),R['wood'],dither=False); s.fill(poly([(13.2,3.4),(18.4,3.4),(15.8,-1)]),'#26315f'); visor(s,10,12,12,8,M,3)
    if n=='nib':        # a fighter, tip down
        for o in (-1,1): s.part(poly([(16+o*8,8),(16+o*15.4,4),(16+o*15.4,14),(16+o*9,18)]),R['mint'],dither=False)
        s.part(poly([(8,3),(24,3),(25.4,14),(17,31),(15,31),(6.6,14)]),R['shell'],dither=False); s.line(16,20,16,30,K); s.part(rect(14,17,4,3),R['orange'],dither=False); visor(s,9,6,14,8,M,3)
    if n=='bubble':     # a talking screen
        ant(s,9,6,3,'orange'); ant(s,23,6,3,'orange'); s.part(ell(15.5,15.5,14,10)|poly([(6,22),(13,24),(4,30.8)]),R['sky'],dither=False); s.part(ell(15.5,15,11.2,7.2),R['dark'],dither=False); eyes(s,16,14,5,M); s.dots([(13,18),(14,19),(15,19),(16,19),(17,19),(18,18)],'#8dffdc')
    if n=='tone':       # a dot display
        boots(s,7,20); s.part(box(4,3,24,25,2),R['violet'],dither=False); visor(s,7,5,18,8,M,4); s.part(rect(7,16,18,9),R['dark'],dither=False)
        for j,y in enumerate((17,20,23)):
            for i,x in enumerate(range(8,25,3)): s.dots([(x,y)]+([(x+1,y)] if i+j>2 else [])+([(x,y+1),(x+1,y+1)] if i+j>4 else []),'#cbf257')
    if n=='script':     # a clipboard with arms
        for x,o in ((1,1),(27,-1)): s.part(rect(x,15,4,3),R['gray'],dither=False); s.part(rect(x+(0 if o>0 else 1),18,3,5),R['orange'],dither=False)
        boots(s,8,19); s.part(box(5,4,22,24),R['shell'],dither=False); s.part(box(11,1,10,5),R['orange'],dither=False); visor(s,8,8,16,8,M,4); s.fill(rect(9,19,14,2),'#86efcb'); s.fill(rect(9,23,9,2),'#ff9ac4')
    if n=='ruler':      # a tall one with a grabber
        boots(s,8,17); s.part(rect(22,14,5,3),R['gray'],dither=False); s.part(rect(27,10,3,4),R['orange'],dither=False); s.part(rect(27,17,3,4),R['orange'],dither=False); s.part(rect(26,14,3,3),R['gray'],dither=False); ant(s,15,4,1,'pink'); s.part(box(8,3,14,25),R['lime'],dither=False)
        for i,y in enumerate(range(15,28,2)): s.fill(rect(8,y,6 if i%2==0 else 3,1),K)
        visor(s,9,5,12,8,M,3)
    if n=='eraser':     # a rover
        ant(s,25,9,4,'lime'); s.part(box(3,9,26,13),R['sky'],dither=False); s.part(box(19,9,10,13),R['pink'],dither=False); visor(s,5,11,13,8,M,3); s.part(box(1,22,30,9,3),R['dark'],dither=False)
        for x in (3,12,21): s.part(ell(x+3.6,26.4,3,3),R['gray'],dither=False); s.dots([(x+3,26),(x+4,26)],K)
    if n=='brush':      # big hair, hovering
        flame(s,16,28); s.part(poly([(9,12),(5,5),(10,6),(12,0),(16,4),(21,-1),(22,6),(27,4),(23,12)]),R['violet'],dither=False); s.part(rect(8,11,16,4),R['yellow'],dither=False); s.part(poly([(8.6,15),(23.4,15),(21,28),(11,28)]),R['orange'],dither=False); visor(s,10,16,12,8,M,3)
    if n=='kneaded':    # a putty alien
        for x,o in ((10,-1),(21,1)): s.line(x,10,x+o*3,4,K); s.part(ell(x+o*3,3,2,2),R['lime'],dither=False)
        s.part(ell(9,23,8,7)|ell(22,23,8.6,7)|ell(15.5,16,10,9.4),R['putty'],dither=False)
        for x in (11,20): s.fill(ell(x,16.5,2.8,3.8),K); s.dots([(x-1,14),(x,14),(x-1,15)],W_); s.dots([(x,19),(x+1,19)],'#8d9bdc')
        s.dots([(15,21),(16,21)],K); s.dots([(7,20),(8,20),(23,20),(24,20)],'#ff9ac4')
    if n=='star':       # a satellite, ring and all
        r=ell(15.5,18,15.8,5.4)&~ell(15.5,17.4,13,3); s.part(r&(yy<18),R['mint'],dither=False); s.part(star(15.5,15.4,13.6,7),R['yellow'],dither=False); visor(s,9,11,14,8,M,3); s.part(r&(yy>=20),R['mint'],dither=False)
    if n=='heart':      # a power core
        s.part(box(0,11,4,8),R['gray'],dither=False); s.part(box(28,11,4,8),R['gray'],dither=False); s.part(ell(9.6,10,7.4,7)|ell(21.6,10,7.4,7)|poly([(2.6,13),(28.6,13),(15.6,29)])|rect(10,8,11,8),R['pink'],dither=False); s.fill(rect(6,5,3,1),W_); s.fill(rect(5,6,1,2),W_); visor(s,8,10,16,8,M,4); s.stamp(['.yy','yy.','yyy','.yy','.y.'],14,20,{'y':'#fff6a8'})
    if n=='clock':      # a ringer
        s.part(rect(13,1,6,4),R['pink'],dither=False); s.part(ell(5.6,7,3.8,3.6),R['orange'],dither=False); s.part(ell(25.6,7,3.8,3.6),R['orange'],dither=False); boots(s,6,21); s.part(ell(15.5,17,12.4,12),R['shell'],dither=False); s.part(ell(15.5,17,9.4,9),R['dark'],dither=False); eyes(s,16,15,4,M); s.dots([(16,19),(16,20),(16,21),(17,21),(18,21),(19,21)],'#ffb04a')
    if n=='bottle':     # an ink tank
        boots(s,7,20); s.part(rect(11,2,10,5),R['gray'],dither=False); s.part(rect(1,13,4,3),R['orange'],dither=False); s.part(rect(27,13,4,3),R['orange'],dither=False); s.part(box(5,7,22,21,2),R['shell'],dither=False); s.fill(box(7,19,18,7),'#7a5fc8'); s.fill(rect(7,19,18,1),'#b8a0f6'); s.dots([(10,22),(11,22),(16,24),(21,21),(22,21)],'#eae0ff'); visor(s,8,9,16,8,M,4)
    if n=='gear':       # a gear with a temper
        g=ell(15.5,15.5,11.4,11.4)
        for a in range(0,360,45): c,d=np.cos(np.radians(a)),np.sin(np.radians(a)); g|=(abs((xx-15.5)*-d+(yy-15.5)*c)<2.9)&((xx-15.5)*c+(yy-15.5)*d>0)&((xx-15.5)*c+(yy-15.5)*d<15.4)
        s.part(g,R['orange'],dither=False); s.part(ell(15.5,15.5,8.2,7.4),R['dark'],dither=False); eyes(s,16,15,3,M); s.dots([(14,19),(15,19),(16,19),(17,19)],'#ffb04a')
    if n=='house':      # a moon base
        ant(s,16,6,3,'pink'); s.part(ell(15.5,22,13.4,17)&(yy<=22),R['mint'],dither=False); s.fill(ell(10,12,2.4,3.4)&(xx+yy<24),W_); visor(s,8,13,16,8,M,4); s.part(box(1,23,30,7),R['shell'],dither=False)
        for x in (4,10,20,26): s.fill(rect(x,26,2,2),'#ffa44a')
        s.part(rect(13,24,6,6),R['dark'],dither=False)
    if n=='panels':     # a monitor
        s.part(rect(12,26,8,3),R['gray'],dither=False); s.part(rect(7,29,18,2),R['gray'],dither=False); s.part(box(1,2,30,24,2),R['shell'],dither=False); s.part(rect(4,5,11,6),R['mint'],dither=False); s.part(rect(17,5,11,6),R['pink'],dither=False); visor(s,4,14,24,9,M,5)
    if n=='scene':      # a projector screen with a place on it
        ant(s,16,3,2,'orange'); boots(s,7,20); s.part(box(0,3,32,25,2),R['shell'],dither=False); m=rect(3,6,26,15); s.part(m,R['sky'],dither=False); s.part(ell(23.6,10,2.6,2.6)&m,R['yellow'],dither=False); a=poly([(6,21),(13.4,7),(21,21)])&m; s.part(a,R['violet'],dither=False); s.fill(a&(yy<11),W_); s.part((ell(24,23,10,7)|ell(6,23,7,5))&m,R['mint'],dither=False); s.fill(rect(6,24,2,2),'#ffa44a'); s.fill(rect(24,24,2,2),'#86efcb'); eyes(s,16,24,3,'happy','#26315f')
    if n=='sync':       # two arrows in orbit
        loop(s,15.5,16,13.2,2.8,R['mint'],R['orange']); s.part(ell(15.5,16,9,8.6),R['shell'],dither=False); visor(s,9,12,14,8,M,3)
    if n=='booklet':    # a page with its cover swung open
        ant(s,21,5,2,'lime'); boots(s,14,22); s.part(box(11,5,18,23,1),R['shell'],dither=False); s.part(rect(10,7,5,19),R['yellow'],dither=False); s.part(poly([(12,5),(1,1.4),(1,23),(12,28.6)]),R['pink'],dither=False); s.part(star(6.4,13.6,3.8,1.7),(None,'#ffe050',None),dither=False); visor(s,16,10,12,8,M,3); s.fill(rect(18,21,8,2),'#86efcb')
    if n=='mascot_book': # a data book
        boots(s,9,20); s.part(box(5,3,23,25),R['pink'],dither=False); s.fill(rect(6,3,3,25),'#d85c94'); s.part(rect(27,8,3,3),R['yellow'],dither=False); s.part(rect(27,16,3,3),R['yellow'],dither=False); visor(s,11,6,14,9,M,3); s.part(star(18,21.6,4,1.8),(None,'#ffe050',None),dither=False)
    return s
MOOD={'thumbs':'open','pencil':'mad','nib':'wink','bubble':'happy','tone':'sleep','script':'panic','ruler':'squeeze','eraser':'cry','brush':'happy','kneaded':'open','star':'happy','heart':'love','clock':'panic','bottle':'open','gear':'mad','house':'sleep','panels':'open','mascot_book':'wink','scene':'happy','sync':'happy','booklet':'open'}
if __name__=='__main__': sheet([make(n) for n in NAMES],9,6,'#3b3f8f').save('bots.png'); sheet([make(n) for n in NAMES],9,6,'#f4fffb').save('bots2.png')
