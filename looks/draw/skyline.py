# The city behind the early 2000s look: a space age skyline in the middle of the night, 400 by 268 pixels, shown four
# times that size. The windows use the look's own mint, lime and orange, and the buildings its navy.
import random, os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
W,H=400,268; random.seed(33); im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im); px=im.load()
hx=lambda h: tuple(int(h[i:i+2],16) for i in (1,3,5)); mix=lambda a,b,t: tuple(round(p*(1-t)+q*t) for p,q in zip(a,b))
MINT,LIME,ORANGE,PINK,CREAM,AQUA=[hx(c) for c in ('#8cf0d0','#cbf257','#ff9c40','#ff8fb8','#fff4cf','#8dffdc')]
sky=[hx(c) for c in ('#0a0e26','#0c112c','#0f1533','#121a3c','#162046','#1a2750','#1e2f5b','#223866','#264270','#2a4c7a')]
for i,c in enumerate(sky): d.rectangle((0,int(i*232/len(sky)),W,H),fill=c)
for _ in range(210):
    x,y=random.randrange(W),int(random.random()**1.35*190); d.point((x,y),fill=random.choice(('#ffffff','#cdd8ff','#bff7e8','#8fa3dc','#8fa3dc','#ffe3c4')))
for x,y in ((30,24),(88,62),(142,20),(206,46),(262,18),(318,70),(366,30),(60,100),(236,92),(14,70),(178,78),(392,88)): d.line((x-2,y,x+2,y),fill='#ffffff'); d.line((x,y-2,x,y+2),fill='#ffffff'); d.point((x,y),fill='#ffffff')
WARM=[ORANGE,ORANGE,CREAM,LIME]; COOL=[MINT,MINT,AQUA,CREAM]; ALL=[MINT,MINT,MINT,LIME,LIME,ORANGE,ORANGE,CREAM,AQUA,PINK]
def lights(x0,y0,x1,y1,kind,on,cols,dim=0):
    pick=lambda b: mix(random.choice(cols),b,dim)
    if kind=='grid':
        for y in range(y0,y1,3):
            for x in range(x0,x1,3):
                if random.random()<on: d.rectangle((x,y,x+1,y+1),fill=pick(px[min(W-1,max(0,x)),min(H-1,y)]))
    if kind=='row':
        for y in range(y0,y1,3):
            x=x0
            while x<x1:
                n=random.choice((1,2,3,5,7))
                if random.random()<on: d.line((x,y,min(x+n,x1-1),y),fill=pick(px[min(W-1,max(0,x)),min(H-1,y)]))
                x+=n+2
    if kind=='col':
        for x in range(x0,x1,3):
            y=y0
            while y<y1:
                n=random.choice((2,3,6,9))
                if random.random()<on: d.line((x,y,x,min(y+n,y1-1)),fill=pick(px[min(W-1,max(0,x)),min(H-1,y)]))
                y+=n+2
def tower(x,top,w,c,kind,on,cols,cap=None,trim=None,dim=0):
    c=hx(c); hi=mix(c,(190,215,255),.34); lo=mix(c,(5,8,24),.4); t=trim or hi; m=x+w//2
    if cap=='round': d.pieslice((x,top-w//2,x+w-1,top+w//2),180,360,fill=c); d.arc((x,top-w//2,x+w-1,top+w//2),180,360,fill=t); d.line((m,top-w//2-9,m,top-w//2),fill=t)
    if cap=='step':
        for k,h in ((.18,7),(.32,13),(.43,19)): a=int(w*k); d.rectangle((x+a,top-h,x+w-1-a,top),fill=c); d.line((x+a,top-h,x+w-1-a,top-h),fill=t)
        d.line((m,top-36,m,top-19),fill=t); d.point((m,top-37),fill=ORANGE)
    if cap=='needle':      # a tall point with rings around it
        d.polygon([(x,top),(m,top-w*2),(x+w-1,top)],fill=c); d.line((x,top,m,top-w*2),fill=t); d.line((m,top-w*2-12,m,top-w*2),fill=t); d.point((m,top-w*2-13),fill=ORANGE)
        for k in (.3,.55,.78): h=int(w*2*k); r=int(w*(1-k)*.5)+3; d.line((m-r,top-h,m+r,top-h),fill=t); d.line((m-r+1,top-h+1,m+r-1,top-h+1),fill=lo)
    if cap=='arch':        # two horns with a light held between them
        for s in (0,1): X=x if not s else x+w-1; d.polygon([(X,top),(X,top-16),(X+(5 if not s else -5),top)],fill=c); d.line((X,top-16,X,top),fill=t)
        d.rectangle((m-1,top-7,m,top-6),fill=AQUA); d.line((m-4,top-3,m+3,top-3),fill=t)
    if cap=='slant': d.polygon([(x,top),(x+w-1,top-w//2),(x+w-1,top)],fill=c); d.line((x,top,x+w-1,top-w//2),fill=t)
    d.rectangle((x,top,x+w-1,H),fill=c); d.line((x,top,x,H),fill=hi); d.line((x+w-1,top,x+w-1,H),fill=lo); d.line((x+w-2,top,x+w-2,H),fill=lo)
    if cap in (None,'arch'): d.line((x,top,x+w-1,top),fill=t)
    lights(x+3,top+4,x+w-3,H-3,kind,on,cols,dim)
# far off, barely there
for x,t,w,cap in ((-6,164,24,None),(20,142,16,'needle'),(40,168,22,'slant'),(64,150,16,'step'),(86,170,24,None),(116,146,16,'round'),(138,164,22,'arch'),(166,140,15,'needle'),(186,162,24,None),(214,150,16,'step'),(236,168,22,'slant'),(262,144,16,'round'),(284,164,22,None),(308,138,15,'needle'),(328,162,24,'arch'),(356,148,16,'step'),(376,166,28,None)): tower(x,t,w,'#22315f','grid',.2,ALL,cap,None,.45)
# the middle of the city
for x,t,w,c,k,cols,cap,tr in ((4,178,22,'#2a3468','row',COOL,'round',None),(32,156,20,'#303c78','grid',ALL,'step',MINT),(58,184,26,'#2a3468','col',COOL,None,None),(90,160,20,'#343f80','row',WARM,'slant',LIME),(116,176,24,'#2a3468','grid',COOL,'arch',None),(146,134,26,'#36428a','grid',ALL,'step',MINT),(178,170,20,'#2a3468','col',WARM,None,None),(204,150,22,'#303c78','row',COOL,'round',AQUA),(232,178,24,'#2a3468','grid',ALL,None,None),(262,140,24,'#36428a','grid',COOL,'needle',ORANGE),(292,172,22,'#2a3468','row',WARM,'arch',None),(320,152,22,'#303c78','col',ALL,'round',LIME),(348,180,24,'#2a3468','grid',COOL,'slant',None),(376,146,24,'#343f80','row',ALL,'step',MINT)): tower(x,t,w,c,k,.52,cols,cap,tr)
# up close, the darkest and the brightest
for x,t,w,k,cols,cap,tr in ((-6,208,28,'row',COOL,None,MINT),(26,198,22,'grid',WARM,'round',ORANGE),(52,216,30,'row',ALL,None,LIME),(86,202,22,'col',COOL,'slant',MINT),(112,214,28,'grid',ALL,None,ORANGE),(150,196,22,'row',COOL,'arch',MINT),(176,212,30,'grid',WARM,None,LIME),(212,200,22,'col',ALL,'round',MINT),(238,216,28,'row',COOL,None,ORANGE),(272,198,22,'grid',ALL,'slant',LIME),(298,212,30,'row',WARM,None,MINT),(334,200,22,'grid',COOL,'step',MINT),(360,214,24,'col',ALL,None,ORANGE),(386,204,22,'row',WARM,None,LIME)): tower(x,t,w,'#161d40',k,.62,cols,cap,tr)
# the skyway and its train, and garden domes under it
d.rectangle((0,236,W,239),fill='#0b1029'); d.line((0,235,W,235),fill=MINT); d.line((0,240,W,240),fill='#2f6f7a')
for x in range(18,W,44): d.rectangle((x,241,x+2,H),fill='#0b1029'); d.line((x,241,x,H),fill='#2a3468')
for x0 in (104,138,172): d.rectangle((x0,228,x0+31,234),fill='#e8ecfb'); d.line((x0,234,x0+31,234),fill=ORANGE); [d.rectangle((q,230,q+3,232),fill='#1c2552') for q in range(x0+3,x0+28,6)]
d.polygon([(204,228),(213,234),(204,234)],fill='#e8ecfb'); d.line((204,234,213,234),fill=ORANGE); d.point((212,233),fill=LIME)
for x,r,c,rib in ((78,16,'#235a66',MINT),(226,20,'#2c3a78',AQUA),(318,15,'#4a5a24',LIME)):
    y=H-12; d.pieslice((x-r,y-r,x+r,y+r),180,360,fill=c)
    for a in (.34,.68,.98): d.arc((x-int(r*a),y-r,x+int(r*a),y+r),180,360,fill=rib)
    d.rectangle((x-r-2,y,x+r+2,H),fill='#0b1029'); d.line((x-r-2,y,x+r+2,y),fill=rib); lights(x-r,y+3,x+r,H-2,'row',.7,ALL)
im.save('../img/space.png')
