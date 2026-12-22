# A small bright planet, shaded in flat steps with a dot screen, for the sci-fi one. 400 by 268, shown at 4 times that. Plus its window frames and keys.
import numpy as np
from PIL import Image
S='../img/'; W,H=400,268; hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float); yy,xx=np.mgrid[0:H,0:W].astype(float)
def bayer(n):
    m=np.array([[0]])
    while m.shape[0]<n: m=np.block([[4*m,4*m+2],[4*m+3,4*m+1]])
    return (m+.5)/(n*n)
B=np.tile(bayer(8),(H//8+1,W//8+1))[:H,:W]
def noise(beta,seed,sx=1.,sy=1.,rot=0.):
    r=np.random.default_rng(seed); n=512; f=np.fft.fftfreq(n); fx,fy=np.meshgrid(f,f); c,s=np.cos(rot),np.sin(rot); k=np.hypot((fx*c+fy*s)*sx,(-fx*s+fy*c)*sy); k[0,0]=1; a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))/k**beta).real[:H,:W]; return (a-a.mean())/a.std()
def ramp(L,cols):
    q=np.clip(L,0,.999)*(len(cols)-1); i=np.floor(q).astype(int); i=i+((q-i)>B); return np.array([hx(c) for c in cols])[np.clip(i,0,len(cols)-1)]
img=ramp(.02+.98*(yy/200)**1.25+.05*noise(1.8,3,1.,2.),['#2a2a6e','#3a379a','#5a4fc0','#8a78e0','#c4a4f0'])
r=np.random.default_rng(8)
for _ in range(190):
    x,y=int(r.integers(W)),int(r.integers(150)); img[y,x]=hx(['#ffffff','#bfe9ff','#ffe9b0','#d8c8ff'][r.integers(4)])
for x,y,R in ((52,40,3),(140,22,2),(206,58,3),(262,18,2),(372,96,3),(18,104,2),(300,120,2),(110,96,2),(180,112,2)):
    for i in range(-R,R+1): img[y,x+i]=hx('#ffffff'); img[y+i,x]=hx('#ffffff')
L0=np.array([-.55,-.62,.56])
def planet(cx,cy,R,cols,band=0.,seed=1,ring=None,rot=-.35):
    if ring:
        c,s=np.cos(rot),np.sin(rot); u,v=(xx-cx)*c+(yy-cy)*s,-(xx-cx)*s+(yy-cy)*c; q=(u/(R*1.85))**2+(v/(R*.46))**2; q2=(u/(R*1.3))**2+(v/(R*.27))**2; rg=(q<1)&(q2>1); md=((u/(R*1.6))**2+(v/(R*.37))**2)
        def rr(m): img[m&(md>=1)]=hx(ring[0]); img[m&(md<1)]=hx(ring[1])
        rr(rg&(v<0))
    dx,dy=(xx-cx)/R,(yy-cy)/R; d=dx*dx+dy*dy; m=d<1; z=np.sqrt(np.clip(1-d,0,None)); l=dx*L0[0]+dy*L0[1]+z*L0[2]+band*noise(1.6,seed,1.,3.4,.35); T=np.where(l>.62,0,np.where(l>.22,1,np.where(l>-.12,2,3)))
    for k in range(4): img[m&(T==k)]=hx(cols[k])
    if ring: rr(rg&(v>=0)&~(m&(v<0)))
planet(332,60,31,['#ffe6bc','#ffc07e','#f79a62','#d2705c'],.16,4,('#fff2c4','#ffb7cf'))
planet(44,82,16,['#dafff0','#96f0d0','#5cc8b4','#3f94a4'],.20,7)
planet(236,32,8,['#ffe0f0','#ffaad0','#e07cb4','#a85c9c'],.1,9)
for i in range(26): img[30+i//3,150-i]=hx('#ffffff' if i<5 else '#bfe9ff' if i<14 else '#8a78e0')          # a shooting star
# the ground: soft hills in lilac, craters, little domes with their lights on
def hill(base,amp,per,ph,cols,seed):
    top=base+amp*np.sin(xx/per+ph)+amp*.5*np.sin(xx/per*2.3+ph*1.7); m=yy>=top; q=noise(1.7,seed,2.6,1.); T=np.where(yy<top+3,0,np.where(q>.9,0,np.where(q<-.8,2,1)))
    for k in range(3): img[m&(T==k)]=hx(cols[k])
    return top[0]
hill(178,6,46,.4,['#e3d2ff','#cdb6f6','#b89ee8'],21)
def dome(x,y,R,c):
    m=((xx-x)**2+((yy-y)*1.05)**2<R*R)&(yy<=y); o=((xx-x)**2+((yy-y)*1.05)**2<(R+1)**2)&(yy<=y+1); img[o]=hx('#3a3a7c'); img[m]=hx(c[1]); img[m&((xx-x)*-.6+(yy-y)*-.7>R*.42)]=hx(c[0]); img[m&((xx-x)*.7+(yy-y)*.3>R*.45)]=hx(c[2]); img[(yy>=y-1)&(yy<=y+1)&(abs(xx-x)<=R+2)]=hx('#f4f0ff')
    for k in range(-1,2): img[int(y)-5:int(y)-3,int(x)+k*5-1:int(x)+k*5+1]=hx('#fff3a0')
for x,y,R,c in ((66,190,13,('#dcfff4','#8cecd0','#4fbda8')),(92,192,8,('#ffe6f0','#ffa8cc','#d878a8')),(350,188,11,('#ffeec8','#ffc47c','#e08e54')),(330,190,7,('#dcfff4','#8cecd0','#4fbda8'))): dome(x,y,R,c)
for x,y in ((66,177),(350,177)):
    img[y-7:y,x]=hx('#3a3a7c'); img[y-9:y-7,x-1:x+1]=hx('#ff8fc0')
hill(200,5,60,2.2,['#d6c0fa','#bba0ee','#a68ade'],23); hill(226,6,80,4.4,['#c4a8f2','#a98ce2','#957ad2'],25)
def crater(x,y,a):
    b=a*.42; d=((xx-x)/a)**2+((yy-y)/b)**2; img[d<1.35]=hx('#dcc8fc'); img[d<1]=hx('#8468c4'); img[((xx-x)/a)**2+((yy-y-b*.35)/b)**2<.78]=hx('#9a80d6')
for c in ((40,222,15),(130,214,8),(214,224,18),(300,214,9),(366,232,17),(92,248,20),(268,252,24),(168,250,9),(18,252,8),(330,258,8)): crater(*c)
# the moon base this once drew is gone: skyline.py makes MULTI-PASS's background now, and this file only makes its frames (fr_*)
# frames: cut corners, a dark line, a colored rail that is lit from the top left, another dark line, then the glass
def frame(name,n,cut,rings,fill,corner=None,k=4):
    y,x=np.mgrid[0:n,0:n]; X,Y=np.minimum(x,n-1-x),np.minimum(y,n-1-y); d=np.minimum(np.minimum(X,Y),X+Y-cut); a=np.zeros((n,n,4),np.uint8); tl=(x+y)<n-1
    a[d>=0]=(*[int(v) for v in hx(fill)],255)
    for i,c in enumerate(rings):
        c=(c,c) if isinstance(c,str) else c; m=d==i; a[m&tl]=(*[int(v) for v in hx(c[0])],255); a[m&~tl]=(*[int(v) for v in hx(c[1])],255)
    if corner: m=(X+Y<cut+5)&(d>=1)&(d<=corner[1]); a[m]=(*[int(v) for v in hx(corner[0])],255)
    Image.fromarray(a).resize((n*k,n*k),Image.NEAREST).save(S+name+'.png')
D='#26305c'
frame('fr_win',24,3,[D,('#c8fff0','#5cd8b8'),('#8cf0d0','#36b496'),D,'#ffffff'],'#f6fffc',('#ffa44a',2))
frame('fr_key',12,1,[D,('#ffffff','#c3cdec')],'#f3f6ff'); frame('fr_on',12,1,[D,('#f6ffbc','#8cc02e')],'#cbf257'); frame('fr_hot',12,1,[D,('#ffe0ae','#d8661e')],'#ff9c40'); frame('fr_lcd',12,2,[D,('#141a40','#4c5a9c')],'#1c2552'); frame('fr_warn',12,1,[D,('#ffd3e2','#d0507c')],'#ff8fb0'); frame('fr_off',12,1,[D,('#e9edfb','#a9b4d8')],'#d5dbf0')
