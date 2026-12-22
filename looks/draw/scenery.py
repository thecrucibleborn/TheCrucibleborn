import numpy as np, cv2
from PIL import Image
S='../img/'; rng=np.random.default_rng(7)
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def bayer(h,w): return np.tile(B4,(h//4+1,w//4+1))[:h,:w]
def ramp(v,cols):            # v 0..1 to a short list of colors, dithered the way a 256 color GIF was
    h,w=v.shape; n=len(cols)-1; q=np.clip(np.floor(v*n+.5+bayer(h,w)*.98),0,n).astype(int); return np.array([hx(c) for c in cols])[q]
def save(n,a,alpha=None):
    a=np.clip(a,0,255).astype(np.uint8); im=Image.fromarray(a if alpha is None else np.dstack([a,alpha.astype(np.uint8)])); im.save(S+n+'.png'); print(n,im.size)
def noise(n,beta,seed):      # clouds that repeat without a seam
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n); fx,fy=np.meshgrid(f,f); k=np.hypot(fx,fy); k[0,0]=1; a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))/k**beta).real; a-=a.min(); return a/a.max()
def stamp(a,rows,x,y,pal,al=None):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in pal:
                Y,X=(y+j)%a.shape[0],(x+i)%a.shape[1]; a[Y,X]=hx(pal[c])
                if al is not None: al[Y,X]=255
# ---------- G2: pearl clouds, pale rose graph lines, a moon or a sparkle where the heavy lines cross
n=320; v=noise(n,1.7,3); u=noise(n,1.6,9); a=ramp(np.clip((v-.2)/.62,0,1),['#dfe3fb','#e9e6fd','#f3effe','#fbf7ff','#ffffff']); pk=np.clip((u-.52)*2.6,0,1)[...,None]; a=a*(1-pk*.55)+np.array([255,226,242])*pk*.55; a=np.round(a/6)*6
for k in range(0,n,8): a[k]=a[k]*.5+hx('#f0cfe6')*.5; a[:,k]=a[:,k]*.5+hx('#f0cfe6')*.5
for k in range(0,n,40): a[k]=a[k]*.25+hx('#dcb4dc')*.75; a[:,k]=a[:,k]*.25+hx('#dcb4dc')*.75
SPARK=["....l....","....l....","...lwl...","..lwwwl..","llwwwwwll","..lwwwl..","...lwl...","....l....","....l...."]
MOON=["...lll...","..lwwl...",".lwwl....",".lwwl....",".lwwl....",".lwwwl..l","..lwwwlll","...lwwwl.","....lll.."]
for j in range(0,n,40):
    for i in range(0,n,40):
        if (i//40+j//40)%2==0: stamp(a,SPARK if (i//40+2*(j//40))%3 else MOON,i-4,j-4,{'l':'#b7a6ea','w':'#ffffff'})
save('pearl',a)
def strip(name,rows,pal):
    h,w=len(rows),max(map(len,rows)); a=np.zeros((h,w,3)); al=np.zeros((h,w)); stamp(a,[r.ljust(w,'.') for r in rows],0,0,pal,al); save(name,a,al)
strip('lace',["wwwwwwwwwwww","wwlwwwwwwlww","wwwwwllwwwww","wwwwlwwlwwww","lwwwwllwwwwl",".lwwwwwwwwl.","..llwwwwll..","....llll....","....lppl....",".....ll....."],{'w':'#ffffff','l':'#b7a6ea','p':'#ffd9ec'})
WING=["....ll.......","..llwwll.....",".lwwwwwwll...","lwwwwwwwwwll.","lwwllwwwwwwwl",".llwwwwwwwwwl","..lwwllwwwwwl","...llwwwwwwl.",".....lwwwwl..","......llll..."]
strip('wingL',WING,{'l':'#8f86d0','w':'#ffffff'}); strip('wingR',[r[::-1] for r in WING],{'l':'#8f86d0','w':'#ffffff'}); strip('sparkv',SPARK,{'l':'#8f86d0','w':'#ffffff'}); strip('sparkw',SPARK,{'l':'#ffffff','w':'#ffffff'})
strip('pearlbead',[".llll.","lwwppl","lwpppl","lpppsl","lppssl",".llll."],{'l':'#a99fdc','w':'#ffffff','p':'#f6eefc','s':'#d9cdf4'})
g=cv2.imread(S+'rings.png',cv2.IMREAD_UNCHANGED)[...,3].astype(np.float32); g=cv2.resize(g,(1500,150)); gl=cv2.GaussianBlur(g,(0,0),5); al=np.clip(g*.62+gl*.5,0,235); save('ringsw',np.full((150,1500,3),255.),al)
# ---------- G3: a dithered sky, pixel clouds and a meadow
w,h=480,320; hz=196; yy,xx=np.mgrid[0:h,0:w].astype(float)
a=ramp(np.clip(yy/hz,0,1)**.9,['#4a9eea','#63b0f0','#7dc1f5','#99d1f9','#b7e1fc','#d6f0fe'])
def cloud(cx,cy,s,seed):
    r=np.random.default_rng(seed); m=np.zeros((h,w),bool); lit=np.zeros((h,w)); 
    for i in range(9):
        t=i/8*2-1; R=s*(1-.62*abs(t))*r.uniform(.8,1.12)*.55; X=cx+t*s*1.7; Y=cy-R*.55; d=np.hypot((xx-X),(yy-Y))<R; m|=d; lit=np.maximum(lit,np.where(d,1-((yy-Y+R)/(2*R)),0))
    m&=yy<=cy; sh=np.clip((yy-(cy-s*.62))/(s*.62),0,1); a[m]=ramp(1-sh,['#a9cdf0','#c9e2f8','#e6f3fd','#ffffff','#ffffff'])[m]
for c in ((70,64,30,1),(208,40,22,2),(330,86,36,3),(438,44,24,4),(150,122,24,5),(262,146,18,6),(404,150,22,7),(24,150,18,8)): cloud(*c)
def hill(base,amp,per,ph,cols):
    top=base+amp*np.sin(xx/per+ph)+amp*.5*np.sin(xx/per*2.3+ph*2); m=yy>=top; a[m]=ramp(np.clip((yy-top)/(h-base),0,1),cols)[m]; return top
hill(hz-4,7,70,.4,['#c4ec8c','#aee070','#98d45a']); t2=hill(hz+16,6,52,2.1,['#a2dc60','#8dd04e','#78c442']); t3=hill(hz+44,5,90,4,['#84cc48','#6fbf3c','#5cb034','#4c9f2d'])
for _ in range(1500):
    x=rng.integers(1,w-1); y=int(rng.uniform(hz+20,h-3)); d=(y-hz)/(h-hz); l=int(1+d*4)
    for j in range(l): 
        if 0<=y-j<h: a[y-j,x]=hx('#4c9f2d' if d>.45 else '#74bf40')
    if d>.4 and y-1>=0: a[y-l+1,min(x+1,w-1)]=hx('#a8e66a')
for _ in range(190):
    x=int(rng.uniform(3,w-3)); y=int(rng.uniform(hz+22,h-4)); d=(y-hz)/(h-hz); c=['#ffffff','#fff27a','#ffc6e4','#ffffff'][rng.integers(4)]; q=hx('#ffce3a' if c!='#fff27a' else '#ff9e2e')
    if d<.42: a[y,x]=hx(c)
    else:
        for i,j in ((1,0),(-1,0),(0,1),(0,-1))+(((1,1),(-1,-1),(1,-1),(-1,1)) if d>.72 else ()): a[y+j,x+i]=hx(c)
        a[y,x]=q
save('meadow',a)
R=["....www......www........","..wwwwwww..wwwwwww...ww.",".wwwwwwwwwwwwwwwwwwwwwww"]
W2,H2=96,16; c=np.zeros((H2,W2,3)); al=np.zeros((H2,W2)); Y,X=np.mgrid[0:H2,0:W2]
def puff(m0,col,dy=0):
    m=np.zeros((H2,W2),bool)
    for cx,r in ((6,9),(20,7),(33,11),(48,8),(62,10),(76,7),(88,9)):
        for o in (-W2,0,W2): m|=np.hypot(X-cx-o,(Y-1+dy)*1.05)<r*m0
    c[m]=hx(col); al[m]=255
puff(1.28,'#8fc0ec',-1); puff(1.16,'#d3e9fb'); puff(1.02,'#ffffff',1.6); save('cloudedge',c,al)
W2,H2=96,16; c=np.zeros((H2,W2,3)); al=np.zeros((H2,W2)); r=np.random.default_rng(5)
for x in range(W2):
    t=int(r.integers(3,10)); 
    for y in range(t,H2): c[y,x]=hx(['#8fdb58','#6cc03e','#4da033'][min(2,(y-t)//3)]); al[y,x]=255
    if al[t,x]: c[t,x]=hx('#c4f08c')
    if x%2 and al[t,x]: c[t:t+2,x]=hx('#3f8a2c')
c[13:,:]=hx('#4da033')
for x,k in ((9,'#ffffff'),(31,'#fff27a'),(52,'#ffffff'),(74,'#ffc6e4'),(88,'#ffffff')):
    for i,j in ((1,0),(-1,0),(0,1),(0,-1)): c[4+j,x+i]=hx(k); al[4+j,x+i]=255
    c[4,x]=hx('#ffb52e'); al[4,x]=255; c[6:9,x]=hx('#3f8a2c'); al[6:9,x]=255
save('grassedge',c,al)
strip('daisy',["...ww.ww...","..wwwwwww..",".wwwwwwwww.",".wwwyyywww.","wwwyyyyywww","wwwyyoyywww","wwwyyyyywww",".wwwyyywww.",".wwwwwwwww.","..wwwwwww..","...ww.ww..."],{'w':'#ffffff','y':'#ffd23a','o':'#f29a1f'})
# ---------- H: a town map in 16 pixel tiles
T=16; N=20; m=np.zeros((T*N,T*N,3)); r=np.random.default_rng(11)
m[:]=hx('#74bd55')
for _ in range(1500):
    y,x=r.integers(0,T*N,2); c=hx(['#66ae49','#83ca63','#66ae49'][r.integers(3)]); m[y,x]=c; m[y,(x+1)%(T*N)]=c
for _ in range(120):
    y,x=r.integers(0,T*N,2)
    for d,(i,j) in enumerate(((0,0),(-1,-1),(1,-1),(-2,-2),(2,-2),(0,-1),(0,-2))): m[(y+j)%(T*N),(x+i)%(T*N)]=hx('#4f9a3c')
def tile(x,y): return slice(y*T,(y+1)*T),slice(x*T,(x+1)*T)
path=[(x,9) for x in range(20)]+[(x,10) for x in range(20)]+[(14,y) for y in range(20)]+[(15,y) for y in range(20)]
P=np.zeros((T*N,T*N),bool)
for x,y in path: P[tile(x,y)]=True
E=P.copy()
for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)): E&=np.roll(P,(dy*2,dx*2),(0,1))
jag=(r.random((T*N,T*N))<.4); m[P&(E|jag)]=hx('#e3c78f'); m[P&~E&~jag]=hx('#5da446')
for _ in range(420):
    y,x=r.integers(0,T*N,2)
    if E[y,x]: m[y,x]=hx(['#cfae72','#f0daa9','#c9a566'][r.integers(3)]); 
def pond(cx,cy,rx,ry):
    Yq,Xq=np.mgrid[0:T*N,0:T*N]; d=((Xq-cx)/rx)**2+((Yq-cy)/ry)**2; m[d<1.2]=hx('#4f9a3c'); m[d<1.08]=hx('#e3c78f'); m[d<.92]=hx('#2f86b8'); m[d<.84]=hx('#4fb0d8')
    for k in range(9): 
        x=int(cx+r.uniform(-.6,.6)*rx); y=int(cy+r.uniform(-.55,.6)*ry); m[y,x:x+5]=hx('#a8e4f4'); m[y+1,x+1:x+3]=hx('#7fd0ea')
pond(5.5*T,15*T,2.6*T,1.8*T)
def tree(x,y):
    X,Y=x*T,y*T; m[Y+24:Y+31,X+13:X+19]=hx('#7a4a26'); m[Y+24:Y+31,X+13:X+15]=hx('#a06a3a')
    Yq,Xq=np.mgrid[0:T*N,0:T*N]
    for cx,cy,R,c in ((16,14,14.5,'#1d4f2c'),(16,14,13.2,'#2f7f3a'),(13,11,9.5,'#46a24a'),(11,8,5,'#7cc862')): m[np.hypot(Xq-X-cx,(Yq-Y-cy)*1.05)<R]=hx(c)
    for _ in range(26): 
        a0=r.uniform(0,6.28); q=r.uniform(0,11); m[int(Y+14+q*np.sin(a0)),int(X+16+q*np.cos(a0))]=hx(['#2f7f3a','#7cc862','#1d4f2c'][r.integers(3)])
for x,y in ((0,1),(2,3),(17,2),(11,1),(17,13),(10,16),(0,11),(12,12)): tree(x,y)
for (x,y,c) in ((5,5,'#ffffff'),(8,3,'#ffd95e'),(6,7,'#ff9cc8'),(12,6,'#ffffff'),(18,7,'#ffd95e'),(3,18,'#ff9cc8'),(9,13,'#ffffff'),(18,17,'#ff9cc8')):
    for ox,oy in ((3,4),(11,3),(6,11),(13,12)):
        X,Y=x*T+ox,y*T+oy
        for i,j in ((1,0),(-1,0),(0,1),(0,-1)): m[Y+j,X+i]=hx(c)
        m[Y,X]=hx('#f0a030'); m[Y+2:Y+4,X]=hx('#3f8a34')
for k in range(0,T*N,T): m[k]=m[k]*.84; m[:,k]=m[:,k]*.84
save('map',m)
strip('pencur',[".............","..kkkkkkkk...",".kpkyyyyywkk.","kppkyyyyywwbk",".kpkooooowkk.","..kkkkkkkk...","............."],{'k':'#0b0b2c','p':'#ff9cc8','y':'#ffe35c','o':'#f0a030','w':'#ffe9c4','b':'#3a3560'})
strip('hpheart',[".kk...kk.","kppk.kppk","kpwpkpppk","kppppppsk",".kpppppsk","..kpppsk.","...kpsk..","....kk..."],{'k':'#0b0b2c','p':'#ff7fb8','w':'#ffffff','s':'#c8488c'})
strip('goldstar',["....k....","...kyk...","...kyk...","kkkyyykkk","kwyyyyyok",".kyyyyok.",".kyyyyok.","kyyokyyok","kookk.kkk"],{'k':'#0b0b2c','y':'#ffd95e','w':'#fff6b0','o':'#e0912c'})
