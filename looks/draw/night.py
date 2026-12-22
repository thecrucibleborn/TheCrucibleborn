# Winged bunnies flying through space, as one wallpaper tile (300 by 300, shown at twice its size), the night strip across the top bar,
# and the stars and moons that hang from it. python3 night.py
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
from doll import *
S='../img/'
FUR=(['#aaa0de','#c6beed','#dfdbf7','#f4f1ff','#ffffff'],'#5b4f96','#978dcc'); FAR=(['#968bcf','#aca2de','#c3bbea','#d6d0f3','#e4e0f9'],'#5b4f96','#847ac0'); EAR='#f6b8d8'
def fly(open_=True,u=1.):
    d=Doll(int(56/u)+1,int(46/u)+1,-8,-10,u); at=lambda r,x,y,p:d.put(r,int((x+8)/u),int((y+10)/u),p); F=lambda p:d.fill(p)
    # far side: wing, ear, back leg, front leg
    d.part(F([(25,14),(22,6),(20,-1),(15,-8),(11,-9.4),(10.4,-6),(8,-4),(10,-1.4),(9.6,1),(12.4,3),(13,6),(16.4,8),(18,12)]),*FAR,soft=1.4)
    d.part(F([(36,9),(35.4,3),(33.6,-3),(31,-6.4),(29.2,-5.6),(29.8,-1),(31.6,5),(33,9.6)]),*FAR,soft=1.)
    d.part(F([(11,20),(6,24),(1,25.6),(-4,27.4),(-5.6,29.4),(-3,30.4),(3,29),(9,27),(15,25)]),*FAR,soft=1.)
    d.part(F([(29,18),(35,20),(41,19),(45,17.6),(47.6,18.2),(48,20.6),(45,22.6),(39,24),(32,25),(28,23)]),*FAR,soft=1.)
    # tail, body with its big haunch, chest and neck, all one shape
    d.part(d.disc((6.4,14.6),3.6),*FUR,soft=1.2)
    d.part(F([(34,11),(29,11.6),(24,11.8),(18,11),(12.6,11.4),(8.4,14.4),(6.8,19),(8.6,23.6),(13,26),(18,25),(23,25),(28,25.4),(32.6,23.4),(36,19),(37.4,14)]),*FUR,soft=3.2,marks=[(d.stroke([(20,16),(21.4,20),(19,24.4)],1.2),-.22,.4),(d.fill([(14,26),(22,24),(30,25),(30,28),(14,28)]),-.2,1.)])
    # near back leg: thigh, hock, and the long foot trailing behind
    d.part(F([(16,20),(12,24),(7,27),(1,29),(-3.6,30.8),(-5.6,33),(-3.4,35),(3,33.8),(10,31.4),(15,28.6),(19,24.6)]),*FUR,soft=1.2,free=F([(11,16),(22,16),(22,25),(16,27),(11,24.6)]))
    # near front leg, reaching ahead
    d.part(F([(28,20),(33,23.4),(38,24.6),(43,23.4),(46.4,23.6),(47.4,25.8),(45.4,28),(40,28.8),(34,28.8),(29.6,27),(26,24)]),*FUR,soft=1.2,free=F([(24,16),(34,16),(33,23),(28,25.6),(24,24)]))
    # near ear, then the head: long nose, round cheek
    d.part(F([(34.6,9.4),(32,4),(28.4,-1),(24.4,-3.4),(22.6,-2.4),(24,1.6),(27.6,6.4),(31.4,11)]),*FUR,soft=1.)
    d.ink([(25.4,-1.4),(28.6,2.4),(31.6,7)],EAR); d.ink([(26.4,-.6),(29.4,3.4)],EAR)
    d.part(F([(31.4,11),(33.6,7.4),(37,6.2),(40.4,7.4),(43.4,10.6),(45.4,13.4),(45,15.8),(42,17.4),(38,18.2),(34,17),(31.6,14.4)]),*FUR,soft=2.2,free=F([(28,10),(33.4,12),(35.4,17.4),(34,22),(28,20)]))
    if open_: at(("kk","wk","kk"),38.4,10.2,{'k':'#3f3580','w':'#ffffff'})
    else: at(("k..k",".kk."),37.4,11.2,{'k':'#3f3580'})
    at(("p","p"),44.4,13.2,{'p':'#ee8fbc'}); at(("bb",),38.4,14.4,{'b':'#f9bcd9'})
    # near wing: it grows from the shoulder blade
    d.part(F([(27,15),(25.6,9),(21,2),(14,-3.4),(7,-6),(2.6,-5.6),(3.6,-3),(.4,-1.6,1),(5,1),(2,3.4,1),(8,5),(6,8,1),(12,8.6),(11,12,1),(16,12),(20,16),(24.6,18)]),['#b9b0e8','#d8d3f5','#f1eeff','#ffffff','#ffffff'],'#5b4f96','#978dcc',soft=2.)
    for p in ([(6,-3),(12,.6),(18,5.6)],[(6,1.6),(12,4),(17.6,8.4)],[(10,6.6),(14.6,8.4),(19,11.6)]): d.ink(p,'#b9b0e8')
    return d.out()
def nap(u=1.,flip=False):
    """Curled up on the moon with her chin on her paws."""
    d=Doll(int(60/u)+1,int(56/u)+1,-2,-6,u); at=lambda r,x,y,p:d.put(r,int((x+2)/u),int((y+6)/u),p); F=lambda p:d.fill(p); m=d.disc((24,22),23)&~d.disc((31.4,12.6),20.6)
    d.part(m,['#d9a95e','#efc877','#fbdf94','#fff0b8','#fffbdc'],'#a87a3c','#c9974c',soft=4.,marks=[(d.disc((10,28),2.6),-.2,.3),(d.disc((20,39.4),2),-.2,.3),(d.disc((33,40.6),1.5),-.2,.3)])
    d.part(d.disc((45.4,27.6),3.8),*FUR,soft=1.3)                                                  # tail
    d.part(F([(20,30),(20.6,24),(24,19.6),(30,17.6),(37,18.2),(43,21.4),(46,26.6),(45.4,31.6),(41,34.6),(33,35.4),(25,34.6)]),*FUR,soft=3.4,marks=[(d.stroke([(36,33),(33.4,29),(35,24.6),(39.6,22.8)],1.2),-.24,.4),(F([(20,33),(33,34.4),(46,32),(46,37),(20,37)]),-.2,1.)])
    d.part(F([(43,31),(38,31.6),(32,32),(29,33.4),(29.4,35.6),(33,36.2),(40,36),(44.6,34.4)]),*FUR,soft=1.,free=F([(38,28),(48,28),(48,34),(40,34.4)]))      # her long back foot
    d.part(F([(24,30),(18,31.6),(12.6,32.6),(11.2,34.4),(13,36.2),(19,36.2),(25,35)]),*FUR,soft=1.,free=F([(21,28),(28,28),(28,34),(22,34)]))                    # front paws
    d.part(F([(22.6,19.4),(27,17),(33,16.4),(37,18),(36.4,20),(32,20.6),(27,22),(23.4,23.6)]),*FAR,soft=1.)                                                          # ears, laid along her back
    d.part(F([(24.4,24.6),(23.4,20.4),(20,18),(15.4,18.4),(11.6,21.4),(9.6,25.4),(9.8,29),(12.4,31),(17,31.6),(22,30.4)]),*FUR,soft=2.4,free=F([(21.6,22),(28,22),(28,32),(21,32)]))
    d.part(F([(21,21.4),(25,19.4),(31,19.6),(36,21.8),(35.4,24),(31,24.2),(26,24.6),(22,25.6)]),*FUR,soft=1.); d.ink([(24.4,21.8),(29,21.4),(33.4,22.6)],EAR)
    at(("k...k",".kkk."),13,24,{'k':'#3f3580'}); at(("p","p"),9.2,26,{'p':'#ee8fbc'}); at(("bbb",),15,28.2,{'b':'#f9bcd9'})
    if flip: d.a,d.pid,d.edge=d.a[:,::-1].copy(),d.pid[:,::-1].copy(),d.edge[:,::-1].copy()
    at(("zzz",".z.","zzz"),21 if not flip else 32,10,{'z':'#ffffff'}); at(("zzzz","..z.",".z..","zzzz"),27 if not flip else 25,3,{'z':'#ffffff'})
    return d.out()
N=300; a=np.zeros((N,N,3),np.uint8); a[:]=hx('#37278a'); a[:, ::50]=hx('#46359f'); a[::50,:]=hx('#46359f'); r=np.random.default_rng(21)      # one flat purple, with the graph paper in it
for _ in range(70): a[int(r.integers(N)),int(r.integers(N))]=hx(['#ffffff','#b9aef2','#ffccff'][r.integers(3)])
def tw(x,y,R,c='#ffffff'):
    for k in range(-R,R+1): a[y%N,(x+k)%N]=hx(c if abs(k)<R else '#cc99ff'); a[(y+k)%N,x%N]=hx(c if abs(k)<R else '#cc99ff')
for x,y,R,c in ((20,146,4,'#ffffff'),(152,14,3,'#ffffcc'),(262,112,4,'#ffffff'),(128,140,3,'#ffccff'),(208,196,2,'#ffffff'),(70,246,3,'#ffffcc'),(286,262,2,'#ffffff'),(160,284,4,'#ffffff'),(92,84,2,'#ffccff'),(236,24,2,'#ffffff'),(34,206,3,'#ffccff'),(284,170,3,'#ffffcc')): tw(x,y,R,c)
def put(o,x,y,flip=False,trail=True):
    ys,xs=np.nonzero(o[...,3]); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]; o=o[:,::-1] if flip else o; h,w=o.shape[:2]
    for j in range(h):
        for k in range(w):
            if o[j,k,3]: a[(y+j)%N,(x+k)%N]=o[j,k,:3]
    if trail:
        for k,(dx,dy,R) in enumerate(((8,22,2),(17,30,1),(26,20,1),(34,31,1))): tw(x-dx if not flip else x+w+dx,y+dy,R,['#ffffff','#ffccff','#ffffcc','#ccffff'][k])
B,C,Z=fly(True,1.2),fly(False,1.2),nap(1.2)
put(C,46,22); put(B,206,46,True); put(B,112,170); put(C,226,202,True); put(Z,44,100,trail=False); put(C,14,248,True); put(nap(1.2,True),166,116,trail=False)
Image.fromarray(a).save(S+'bunnyspace.png')

# The strip under the bar: stars and moons on a cord.
Q={'G':'#a8741f','y':'#fff2a0','Y':'#ffd95e','g':'#f0b23a','c':'#ffe9a0'}; q=np.zeros((10,36,4),np.uint8); q[0]=(*hx(Q['c']),255)
def hang(rows,x):
    for j,l in enumerate(rows):
        for k,ch in enumerate(l):
            if ch in Q: q[1+j,(x+k)%36]=(*hx(Q[ch]),255)
hang(("....G....","...GyG...","GGGGyGGGG","GyyyyyYgG",".GyyyYgG.","..GyyYG..",".GyyGYgG.",".GyG.GgG.",".GG...GG."),0)
hang(("..G..","..G..","GGyGG",".GYG.",".G.G."),11); hang(("..GGGG.",".GyyG..","GyyG...","GyyG...","GyyG...","GyyYG.G","GyyyYGG",".GyyYYG","..GGGG."),18); hang(("..G..","..G..","GGyGG",".GYG.",".G.G."),28)
Image.fromarray(q).save(S+'starlace.png')

# The night strip across the top bar.
h,w=64,600; q=np.zeros((h,w,3),np.uint8); q[:]=hx('#291c6e'); r=np.random.default_rng(4)
for _ in range(80): q[int(r.integers(h)),int(r.integers(w))]=hx(['#ffffff','#b9aef2','#ffccff'][r.integers(3)])
for _ in range(20):
    x,y=int(r.integers(6,w-6)),int(r.integers(5,h-8)); R=int(r.integers(2,5)); c=hx(['#ffffff','#ffffcc','#ffccff'][r.integers(3)])
    for i in range(-R,R+1): q[y,(x+i)%w]=c; q[np.clip(y+i,0,h-1),x]=c
Image.fromarray(q).save(S+'nightflat.png')
