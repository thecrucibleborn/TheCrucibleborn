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
# ---------- G2: wings, a sparkle and beads
SPARK=["....l....","....l....","...lwl...","..lwwwl..","llwwwwwll","..lwwwl..","...lwl...","....l....","....l...."]
def strip(name,rows,pal):
    h,w=len(rows),max(map(len,rows)); a=np.zeros((h,w,3)); al=np.zeros((h,w)); stamp(a,[r.ljust(w,'.') for r in rows],0,0,pal,al); save(name,a,al)
WING=["....ll.......","..llwwll.....",".lwwwwwwll...","lwwwwwwwwwll.","lwwllwwwwwwwl",".llwwwwwwwwwl","..lwwllwwwwwl","...llwwwwwwl.",".....lwwwwl..","......llll..."]
strip('wingL',WING,{'l':'#8f86d0','w':'#ffffff'}); strip('wingR',[r[::-1] for r in WING],{'l':'#8f86d0','w':'#ffffff'}); strip('sparkv',SPARK,{'l':'#8f86d0','w':'#ffffff'})
strip('pearlbead',[".llll.","lwwppl","lwpppl","lpppsl","lppssl",".llll."],{'l':'#a99fdc','w':'#ffffff','p':'#f6eefc','s':'#d9cdf4'})
# ---------- G3: the daisy beside the buttons. sky.py draws the rest.
strip('daisy',["...ww.ww...","..wwwwwww..",".wwwwwwwww.",".wwwyyywww.","wwwyyyyywww","wwwyyoyywww","wwwyyyyywww",".wwwyyywww.",".wwwwwwwww.","..wwwwwww..","...ww.ww..."],{'w':'#ffffff','y':'#ffd23a','o':'#f29a1f'})
# ---------- H: a town map in 16 pixel tiles. python3 scenery.py 2 draws it in the fall and 3 in the snow, and only the map.
import sys
SPRING=['#74bd55','#66ae49','#83ca63','#4f9a3c','#5da446','#3f8a34', '#e3c78f','#cfae72','#f0daa9','#c9a566', '#2f86b8','#4fb0d8','#a8e4f4','#7fd0ea', '#1d4f2c','#2f7f3a','#46a24a','#7cc862', '#ffffff','#ffd95e','#ff9cc8']
SEASON={2:['#dfa24c','#cf8f3e','#edb961','#a9662a','#c68438','#8a5524', '#f3e4bd','#dfc894','#fcf2d8','#d2b67e', '#2c7488','#4f9fae','#b4e2de','#85c8c8', '#6a1d1c','#b03524','#dc5c2c','#ffa43e', '#ffffff','#fff0a8','#c8405e'],
        3:['#e4edf7','#d2dff0','#f5f9fe','#aebfd8','#c4d3e7','#6f9a84', '#cdbfae','#b7a692','#ddd3c6','#aa9985', '#7db0d6','#a6d3ec','#ffffff','#d2edf9', '#173f3b','#2b6856','#5c9a86','#f4faff', '#b9cbe2','#9cc4e6','#d8485e']}
WAY=int(sys.argv[1]) if len(sys.argv)>1 else 1; MAP=dict(zip(SPRING,SEASON.get(WAY,SPRING))); plain=hx; hx=lambda h: plain(MAP.get(h,h))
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
save('map' if WAY==1 else f'map-{WAY}',m)
if WAY>1: sys.exit()
strip('pencur',[".............","..kkkkkkkk...",".kpkyyyyywkk.","kppkyyyyywwbk",".kpkooooowkk.","..kkkkkkkk...","............."],{'k':'#0b0b2c','p':'#ff9cc8','y':'#ffe35c','o':'#f0a030','w':'#ffe9c4','b':'#3a3560'})
strip('hpheart',[".kk...kk.","kppk.kppk","kpwpkpppk","kppppppsk",".kpppppsk","..kpppsk.","...kpsk..","....kk..."],{'k':'#0b0b2c','p':'#ff7fb8','w':'#ffffff','s':'#c8488c'})
strip('goldstar',["....k....","...kyk...","...kyk...","kkkyyykkk","kwyyyyyok",".kyyyyok.",".kyyyyok.","kyyokyyok","kookk.kkk"],{'k':'#0b0b2c','y':'#ffd95e','w':'#fff6b0','o':'#e0912c'})
