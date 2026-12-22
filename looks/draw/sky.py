# Our own sky: two blues with a dot screen between them, and tall clouds shaded in three flat tones, over a meadow. Drawn at 400 by 268, shown at 4 times that.
# python3 sky.py draws it at noon, sky.py 2 at sunset and sky.py 3 at night, from the same shapes.
import sys
import numpy as np
from PIL import Image
S='../img/'; W,H=400,268; HZ=184; WAY=int(sys.argv[1]) if len(sys.argv)>1 else 1; END='' if WAY==1 else f'-{WAY}'
NOON=['#fdfff6','#bdd8f4','#9fc9f1','#8abdee', '#d6f2bd','#c5eaa6','#b2de93', '#c3eb9f','#afdf87','#9bd175', '#afe088','#9ad372','#87c561','#79b956', '#c0ea9c','#c9eead','#a8db82', '#ffffff','#fff6b8','#ffd9ea','#e8dcff','#ffe07a']
LIGHT={2:['#ffe9c8','#ffc0a8','#e29ab8','#c084c0', '#e6cd8c','#d3bd7a','#bcac6e', '#c2b768','#a8a65e','#8f9558', '#9ba65c','#839657','#6d8552','#5d764c', '#bcbb6c','#d6c67e','#949f5c', '#fff3dc','#ffe08a','#ffb9d0','#dcbcf2','#ff9d5c'],
       3:['#b2bdf2','#8a97da','#6c79c6','#5866b2', '#4f8590','#457888','#3b6a7c', '#40757a','#376770','#2e5966', '#346462','#2c575a','#254a50','#1e3d46', '#549186','#5f9c92','#437c74', '#f4f6ff','#fff2a0','#ffc6e6','#cfbeff','#ffe07a']}
MAP=dict(zip(NOON,LIGHT.get(WAY,NOON))); hx=lambda h:np.array([int(MAP.get(h,h)[i:i+2],16) for i in (1,3,5)],float)
yy,xx=np.mgrid[0:H,0:W].astype(float)
def bayer(n):
    m=np.array([[0]]); 
    while m.shape[0]<n: m=np.block([[4*m,4*m+2],[4*m+3,4*m+1]])
    return (m+.5)/(n*n)
B8=np.tile(bayer(8),(H//8+1,W//8+1))[:H,:W]
def noise(beta,seed,sx=1.,sy=1.,rot=0.):
    r=np.random.default_rng(seed); n=512; f=np.fft.fftfreq(n); fx,fy=np.meshgrid(f,f); c,s=np.cos(rot),np.sin(rot); u=(fx*c+fy*s)*sx; v=(-fx*s+fy*c)*sy; k=np.hypot(u,v); k[0,0]=1; a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))/k**beta).real; a=a[:H,:W]; a=(a-a.mean())/a.std(); return a
img=np.where((np.clip((yy-14)/112,0,1)>B8)[...,None],hx('#86bdee'),hx('#699fe1'))
if WAY>1:                  # a sky with more steps in it, and stars at night. The sun and the moon hang from the top bar (header.py), so there's only ever one.
    C=[None,None,['#6f5cc0','#9a6fcb','#cf82be','#f598a0','#ffb98c','#ffdc9c'],['#151b4c','#1a2258','#222d6c','#2e3b82','#40509c','#5667b6']][WAY]; q=np.clip((yy-20)/165,0,.9999)*(len(C)-1); i=np.floor(q).astype(int); i=i+((q-i)>B8); img=np.array([hx(c) for c in C])[np.clip(i,0,len(C)-1)]; r=np.random.default_rng(3)
    if WAY==2:
        d=np.hypot(xx-200,yy-150)
        for R,c in ((46,'#ffcf96'),(30,'#ffe2a4')): img[(d<R)&((1-d/R)*1.7>B8)]=hx(c)
    else:
        for _ in range(230): img[int(r.uniform(4,176)),int(r.integers(W))]=hx(['#ffffff','#c3cdfa','#8c9ae0','#fff2c4'][r.integers(4)])
        for x,y,R in ((62,78,3),(94,70,2),(128,96,2),(236,84,2),(300,74,3),(344,120,2),(376,84,3),(18,96,3),(186,72,2),(270,110,2)):
            for i in range(-R,R+1): img[y,x+i]=hx('#ffffff'); img[y+i,x]=hx('#ffffff')
WHITE,PALE,MID,DEEP=hx('#fdfff6'),hx('#bdd8f4'),hx('#9fc9f1'),hx('#8abdee')
L=np.array([.50,-.72,.48]); L/=np.linalg.norm(L)
# bend the space first, so no puff is ever a clean circle
wx=3.6*noise(1.5,4)+1.15*noise(.75,14); wy=2.8*noise(1.5,5)+.95*noise(.75,15)
X,Y=xx+wx,yy+wy; slope=noise(1.35,9,1.,2.4,-.5)
TONE=np.zeros((H,W),int)   # 0 sky, 1 mid, 2 pale, 3 white
def draw(puffs,cx0=None,w0=1,bias=0.,floor=None):
    lay=np.zeros((H,W),int)
    for cx,cy,r,q in sorted(puffs,key=lambda p:p[1]):
        dx,dy=(X-cx)/r,(Y-cy)/(r*q); d2=dx*dx+dy*dy; m=d2<1
        if floor is not None: m&=yy<floor
        nz=np.sqrt(np.clip(1-d2,0,None)); lit=dx*L[0]+dy*L[1]+nz*L[2]*.75+bias+.20*slope
        if cx0 is not None: lit=lit+.30*np.clip((xx-cx0)/w0,-1.2,.7)
        t=np.where(lit>.47,3,np.where(lit>.10,2,1)); lay[m]=t[m]
    m=lay>0; TONE[m]=lay[m]
def smooth(T,n=2):         # iron out loose pixels so the shades sit in flat shapes
    for _ in range(n):
        P=np.pad(T,1,mode='edge'); c=np.stack([sum((P[1+j:H+1+j,1+i:W+1+i]==k).astype(int) for i in (-1,0,1) for j in (-1,0,1)) for k in range(4)]); best=c.argmax(0); T=np.where(c.max(0)>=5,best,T)
    return T
def tower(x,base,h,w,seed,lean=0.,n=85):
    r=np.random.default_rng(seed); P=[]
    prof=lambda t: w*.5*((1-t)**.95*1.25+.17+.09*np.sin(t*9+seed))
    for i in range(n):
        t=(i+r.random())/n; o=r.uniform(-1,1); R=(w*.20)*(1-.30*t)*r.uniform(.72,1.25); P.append((x+lean*h*t+o*max(prof(t)-R*.55,1),base-h*t,R,r.uniform(.72,.9)))
    for i in range(int(n*.7)):
        t=r.random()*.97; o=1 if r.random()>.5 else -1; R=w*r.uniform(.055,.11); P.append((x+lean*h*t+o*(prof(t)-R*.1),base-h*t,R,.85))
    for k in range(9): a=np.pi*(k/8); P.append((x+lean*h+np.cos(a)*w*.20,base-h*.97-np.sin(a)*w*.17,w*r.uniform(.07,.13),.9))
    P.append((x+lean*h,base-h*.97,w*.21,.95)); P.append((x+lean*h*.93+w*.07,base-h*.88,w*.22,.9))
    return P
def bank(y,amp,r0,seed,n,dip=None):
    r=np.random.default_rng(seed); P=[]
    for i in range(n):
        x=-16+(W+32)*i/(n-1)+r.uniform(-6,6); d=0 if dip is None else dip[2]*np.exp(-((x-dip[0])/dip[1])**2); R=r0*r.uniform(.55,1.35); P.append((x,y+d+r.uniform(-amp,amp)+R*.3,R*1.25,.55))
        for _ in range(3): q=R*r.uniform(.28,.6); P.append((x+r.uniform(-R,R)*1.4,y+d+r.uniform(-amp,amp)*.9+R*.25,q*1.3,.6))
    return P
draw(bank(160,5,15,21,22,dip=(196,54,15)),bias=-.20)
draw(tower(70,200,98,80,5,-.10)+tower(130,200,62,64,14,.06),88,70,bias=.02)
draw(tower(322,200,88,80,11,.03)+tower(268,200,52,58,17,-.08)+tower(382,200,46,48,23,.05),318,70,bias=.02)
draw(bank(174,4,12,31,28,dip=(200,50,8)),bias=-.02)
draw(bank(186,4,11,41,30),bias=.06)
TONE=smooth(TONE)
def wisp(x,y,w,seed):
    r=np.random.default_rng(seed); P=[]
    for i in range(11):
        t=i/10*2-1; R=w*.20*(1-.75*abs(t)**1.3)*r.uniform(.75,1.3)+1.4; P.append((x+t*w*.5,y-R*.35+r.uniform(-1,1)*w*.03,R*1.2,.68))
    draw(P,bias=.26,floor=y+1.5+.6*np.sign(noise(.6,seed)))
for a in ((214,76,56,3),(140,92,16,6),(152,94,6,7),(366,66,27,9),(188,138,25,12),(172,139,6,13),(26,54,24,15),(262,38,20,19)): wisp(*a)
T2=smooth(TONE,1); big=TONE>0; TONE=np.where(big&(T2>0),T2,TONE)
for k,c in ((1,MID),(2,PALE),(3,WHITE)): img[TONE==k]=c
# the field: rolling mounds shaded in flat patches the same way the clouds are, with drifts of tiny flowers and no hard lines
rng=np.random.default_rng(6)
def hill(puffs,cols,seed,bias,patch=(.95,-.95),deep=None):
    global TONE
    TONE=np.zeros((H,W),int); draw(puffs,bias=bias); T=smooth(TONE,3); m=np.maximum.accumulate(T>0,axis=0); top=m.argmax(0)[None,:]; T=np.where(m&(T==0),2,T); q=noise(1.75,seed,2.8,1.); far=yy>top+5
    T=np.where(far&m,np.where(q>patch[0],3,np.where(q<patch[1],1,2)),T); T=smooth(T,3); T[~m]=0
    if deep: d=np.clip((yy-deep)/(H-deep),0,1)*.85; T=np.where((T>0)&(d>B8),np.maximum(T-1,0)+0,T); T=np.where(m&(T==0),0,T)
    for k in range(4):
        if k==0: img[m&(T==0)]=hx(cols[3] if len(cols)>3 else cols[2]); continue
        img[T==k]=hx(cols[3-k])
    return m
def mounds(y,amp,r0,seed,n,q=.42):
    r=np.random.default_rng(seed); return [(-20+(W+40)*i/(n-1)+r.uniform(-8,8),y+amp*np.sin(i*1.35+seed)+r0*q*.9,r0*r.uniform(.8,1.35),q) for i in range(n)]
hill(mounds(180,3,40,3,9),['#d6f2bd','#c5eaa6','#b2de93'],31,.10)
hill(mounds(198,4,46,8,8),['#c3eb9f','#afdf87','#9bd175'],33,.08)
hill(mounds(222,4,56,5,7),['#afe088','#9ad372','#87c561','#79b956'],35,.06,deep=228)
drift=noise(1.5,44,1.7,1.)
def tuft(x,y,c1,c2):
    for i,j,c in ((-2,0,c2),(-1,-1,c1),(0,-2,c1),(1,-1,c1),(2,0,c2),(0,-1,c1),(-1,0,c1),(1,0,c1),(0,0,c1)):
        if 0<=x+i<W and 0<=y+j<H: img[y+j,x+i]=hx(c)
for _ in range(60):
    x=int(rng.integers(4,W-4)); y=int(rng.uniform(206,H-6)); near=y>232; tuft(x,y,'#c0ea9c' if near else '#c9eead','#a8db82')
for _ in range(900):
    x=int(rng.integers(3,W-3)); y=int(rng.uniform(186,H-4)); d=(y-186)/(H-186)
    if drift[y,x]<.55: continue
    c=['#ffffff','#fff6b8','#ffd9ea','#ffffff','#e8dcff'][rng.integers(5)]
    if d<.45: img[y,x]=hx(c)
    elif d<.75: img[y,x]=hx(c); img[y,min(x+1,W-1)]=hx(c)
    else:
        for i,j in ((1,0),(-1,0),(0,1),(0,-1)): img[y+j,x+i]=hx(c)
        img[y,x]=hx('#ffe07a')
if WAY==3:                 # fireflies
    for _ in range(46):
        x,y=int(rng.integers(3,W-3)),int(rng.uniform(176,H-8)); img[y,x]=hx('#eaff9a')
        for i,j in ((1,0),(-1,0),(0,1),(0,-1)): img[y+j,x+i]=img[y+j,x+i]*.6+hx('#b8e07a')*.4
    img=img.round()
Image.fromarray(img.clip(0,255).astype(np.uint8)).save(S+f'meadow{END}.png')
# the strip under the top bar and the grass on top of panels, on the same chunky grid
w,h=70,8; Y2,X2=np.mgrid[0:h,0:w].astype(float); a=np.zeros((h,w,4),np.uint8); r=np.random.default_rng(12); P=[(x*w/8+r.uniform(-2,2),r.uniform(-1.4,.8),r.uniform(3.8,6.2)) for x in range(8)]
def put(grow,dy,col):
    m=np.zeros((h,w),bool)
    for cx,cy,R in P:
        for o in (-w,0,w): m|=((X2-cx-o)**2+((Y2-cy-dy)*1.1)**2)<(R*grow)**2
    a[m]=(*[int(v) for v in hx(col)],255)
put(1.2,.9,'#9fc9f1'); put(1.08,0,'#bdd8f4'); put(.94,-1.1,'#fdfff6'); Image.fromarray(a).save(S+f'cloudedge{END}.png')
w,h=72,8; a=np.zeros((h,w,4),np.uint8); Y2,X2=np.mgrid[0:h,0:w].astype(float); r=np.random.default_rng(5); P=[(x*w/9+r.uniform(-2,2),h+r.uniform(-.6,1.),r.uniform(4.6,7.)) for x in range(9)]; pc=lambda c:(*[int(v) for v in hx(c)],255)
def put2(grow,dy,dx,col):
    for cx,cy,R in P:
        for o in (-w,0,w): a[((X2-cx-o-dx)**2+((Y2-cy-dy)*1.05)**2)<(R*grow)**2]=pc(col)
put2(1.,0,0,'#afe088'); put2(.86,1.4,-.6,'#9ad372'); put2(.62,2.6,.8,'#87c561')
for x,k in ((7,'#ffffff'),(26,'#fff6b8'),(43,'#ffd9ea'),(61,'#ffffff')):
    for i,j in ((1,0),(-1,0),(0,1),(0,-1)): a[4+j,x+i]=pc(k)
    a[4,x]=pc('#ffe07a')
Image.fromarray(a).save(S+f'grassedge{END}.png')
w,h=70,6; Y2,X2=np.mgrid[0:h,0:w].astype(float); a=np.zeros((h,w,4),np.uint8); r=np.random.default_rng(12); P=[(x*w/8+r.uniform(-2,2),r.uniform(-1.4,.2),r.uniform(3.2,4.6)) for x in range(8)]
put(1.2,.6,'#9fc9f1'); put(1.05,0,'#bdd8f4'); put(.9,-.9,'#fdfff6'); Image.fromarray(a).save(S+f'cloudedge2{END}.png')

