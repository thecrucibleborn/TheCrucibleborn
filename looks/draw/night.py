# Winged bunnies flying through space, as one wallpaper tile: 300 by 300, shown at twice its size.
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np, px, pets
from px import *
from PIL import Image
from veil import noise,bayer,hx
S='../img/'; K='#5b4f96'; FUR=('#ffffff','#f7f4ff','#cdc6ef'); W_='#ffffff'
def fly(mood='happy'):
    s=Spr(K)
    def P(m,r=FUR): s.part(m,r,dither=False)
    rot=lambda cx,cy,rx,ry,a: (((xx-cx)*np.cos(a)+(yy-cy)*np.sin(a))/rx)**2+((-(xx-cx)*np.sin(a)+(yy-cy)*np.cos(a))/ry)**2<=1
    P(poly([(13,14),(4,1),(9,0),(13,3),(16,1),(19,6),(19,13)]),('#ffffff','#eee9ff','#bdb3ea'))           # far wing
    P(ell(2.5,18,2.6,2.5)); P(rot(3.5,23.5,5.2,2,-.22)); P(rot(8,25,5,2,-.1)); P(rot(13,19,10.5,5.4,-.12)); P(rot(24.5,23.4,4.4,1.8,.18)); P(rot(21.5,25,4,1.7,.12))
    P(rot(18.6,5.6,7.4,2.2,.42)); s.dots([(15,4),(16,5),(17,5),(18,6)],'#f3b9dc')
    P(ell(26.6,13.6,7,6)); P(rot(20.2,3.4,7.2,2.3,.72)); s.dots([(17,1),(18,2),(19,3),(20,4),(21,5)],'#f3b9dc')
    if mood=='happy': s.dots([(27,13),(28,12),(29,13)],'#4a3f86'); s.dots([(31,13),(32,12)],'#4a3f86')
    else: s.dots([(28,11),(28,12),(28,13),(29,11),(29,12),(29,13)],'#4a3f86').dots([(28,11)],W_); s.dots([(32,12),(32,13)],'#4a3f86')
    s.dots([(33,15)],'#ee8fbc').dots([(26,16),(27,16),(31,16)],'#f7b2d4').dots([(31,17),(32,17)],'#7a6db4')
    P(poly([(11,17),(1,5),(7,4),(11,7),(15,5),(18,10),(17,17)]),('#ffffff','#ffffff','#cbc3f2')); s.line(5,7,11,14,'#cbc3f2'); s.line(10,8,14,14,'#cbc3f2')
    return s
def nap():      # asleep on the moon
    s=Spr(K); m=ell(14,15,15,15)&~ell(21,11.5,11.8,11.8); t=dict(pets.PET['bunny'])
    pets.extra(s,'bunny',20,13,False); pets.body(s,'bunny',20,21); pets.head(s,'bunny',20,13,'sleep'); s.part(m,('#fffde6','#ffeeb0','#dcb878'),dither=False); pets.paw(s,'bunny',14,22); pets.paw(s,'bunny',23,22); s.stamp(['zzz','.z.','zzz'],30,2,{'z':'#ffffff'}); return s
N=300; Y,X=np.mgrid[0:N,0:N].astype(float); B=np.tile(bayer(4),(N//4,N//4))
a=np.zeros((N,N,3),np.uint8); a[:]=hx('#37278a'); a[:, ::50]=hx('#46359f'); a[::50,:]=hx('#46359f'); r=np.random.default_rng(21)      # one flat purple, with the graph paper in it
for _ in range(70): a[int(r.integers(N)),int(r.integers(N))]=hx(['#ffffff','#b9aef2','#ffccff'][r.integers(3)])
def tw(x,y,R,c='#ffffff'):
    for k in range(-R,R+1): a[y%N,(x+k)%N]=hx(c if abs(k)<R else '#cc99ff'); a[(y+k)%N,x%N]=hx(c if abs(k)<R else '#cc99ff')
for x,y,R,c in ((24,150,4,'#ffffff'),(150,22,3,'#ffffcc'),(268,96,4,'#ffffff'),(120,150,3,'#ffccff'),(210,176,2,'#ffffff'),(60,262,3,'#ffffcc'),(286,250,2,'#ffffff'),(170,276,4,'#ffffff'),(96,60,2,'#ffccff'),(236,20,2,'#ffffff')): tw(x,y,R,c)
def planet(cx,cy,R,cols,ring=None):
    if ring:
        u,v=(X-cx)*.94-(Y-cy)*.34,(X-cx)*.34+(Y-cy)*.94; g=((u/(R*1.9))**2+(v/(R*.5))**2<1)&((u/(R*1.35))**2+(v/(R*.28))**2>1); a[g&(v<0)]=hx(ring)
    dx,dy=(X-cx)/R,(Y-cy)/R; d=dx*dx+dy*dy; l=-dx*.6-dy*.62+np.sqrt(np.clip(1-d,0,None))*.5; m=d<1; T=np.where(l>.5,0,np.where(l>.05,1,2))
    for k in range(3): a[m&(T==k)]=hx(cols[k])
    if ring: a[g&(v>=0)]=hx(ring)
planet(268,150,13,('#ffe6f6','#ffb3de','#cc77b8'),'#ffffcc'); planet(28,214,7,('#e6fffb','#a8ecdf','#66b3b8'))
def put(s,x,y,flip=False,trail=True):
    o=s.a; ys,xs=np.nonzero(o[...,3]); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]; o=o[:,::-1] if flip else o; h,w=o.shape[:2]
    for j in range(h):
        for k in range(w):
            if o[j,k,3]: a[(y+j)%N,(x+k)%N]=o[j,k,:3]
    if trail:
        sx=x-8 if not flip else x+w+8
        for k,(dx,dy,R) in enumerate(((0,16,2),(10,24,1),(20,14,1),(28,26,1))): tw(int(sx-dx if not flip else sx+dx),int(y+dy),R,['#ffffff','#ffccff','#ffffcc','#ccffff'][k])
put(fly(),56,30); put(fly('open'),206,56,True); put(fly('open'),120,176); put(fly(),232,206,True); put(nap(),58,112,False,False); put(fly(),22,250,True); put(nap(),180,120,True,False)
Image.fromarray(a).save(S+'bunnyspace.png')

h,w=64,600; q=np.zeros((h,w,3),np.uint8); q[:]=hx('#291c6e'); r=np.random.default_rng(4)
for _ in range(80): q[int(r.integers(h)),int(r.integers(w))]=hx(['#ffffff','#b9aef2','#ffccff'][r.integers(3)])
for _ in range(20):
    x,y=int(r.integers(6,w-6)),int(r.integers(5,h-8)); R=int(r.integers(2,5)); c=hx(['#ffffff','#ffffcc','#ffccff'][r.integers(3)])
    for i in range(-R,R+1): q[y,(x+i)%w]=c; q[np.clip(y+i,0,h-1),x]=c
Image.fromarray(q).save(S+'nightflat.png')
