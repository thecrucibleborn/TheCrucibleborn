# A tiny pixel art kit: hard edges, one-pixel outlines, a light side, a dark side and a little dither, the way 32 by 32 GIFs were made.
import numpy as np
from PIL import Image
O=8; H=W=48          # drawn with room to spare on every side, then trimmed, so nothing is ever cut off
yy,xx=np.mgrid[0:H,0:W]-O
hexc=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
def sh(m,dx,dy):
    o=np.zeros_like(m); ys=slice(max(dy,0),H+min(dy,0)); yt=slice(max(-dy,0),H+min(-dy,0)); xs=slice(max(dx,0),W+min(dx,0)); xt=slice(max(-dx,0),W+min(-dx,0)); o[ys,xs]=m[yt,xt]; return o
grow=lambda m:m|sh(m,1,0)|sh(m,-1,0)|sh(m,0,1)|sh(m,0,-1)
def rect(x,y,w,h): return (xx>=x)&(xx<x+w)&(yy>=y)&(yy<y+h)
def ell(cx,cy,rx,ry): return ((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
def poly(pts):
    m=np.zeros((H,W),bool); n=len(pts); px,py=xx+.0,yy+.0
    for i in range(n):
        x1,y1=pts[i]; x2,y2=pts[(i+1)%n]
        if y1==y2: continue
        c=((y1>py)!=(y2>py))&(px<(x2-x1)*(py-y1)/(y2-y1)+x1); m^=c
    return m
def star(cx,cy,R,r,n=5,rot=-90):
    return poly([(cx+(R if k%2==0 else r)*np.cos(np.radians(rot+k*180/n)),cy+(R if k%2==0 else r)*np.sin(np.radians(rot+k*180/n))) for k in range(2*n)])
SOFT=False
def loop(s,cx,cy,r,w,c1,c2):      # two arrows chasing each other around a circle
    an=np.degrees(np.arctan2(yy-cy,xx-cx)); rr=np.hypot(xx-cx,yy-cy); tip=lambda t,q: (cx+q*np.cos(np.radians(t)),cy+q*np.sin(np.radians(t)))
    for a0,a1,c in ((-158,-42,c1),(22,138,c2)): s.part(((rr>r-w/2)&(rr<r+w/2)&(an>a0)&(an<a1))|poly([tip(a1-3,r-w*1.35),tip(a1-3,r+w*1.35),tip(a1+25,r)]),c,dither=False)
def deep(c):
    r,g,b=hexc(c); return '#%02x%02x%02x'%(int(r*.42+18),int(g*.36+8),int(b*.46+34))
class Spr:
    def __init__(s,ink): s.a=np.zeros((H,W,4),np.uint8); s.ink=hexc(ink)
    def fill(s,m,c): s.a[m]=(*hexc(c),255); return s
    def part(s,m,ramp,ink=None,dither=True,line=True):
        """ramp is light, base, dark"""
        l,b,d=ramp
        if line: s.a[grow(m)&~m]=(*(hexc(ink) if ink else hexc(deep(d or b)) if SOFT else s.ink),255)
        s.fill(m,b)
        if d: s.fill(m&~sh(m,-1,-1),d)
        if d and dither: s.fill(m&~sh(m,-2,-2)&((xx+yy)%2==0),d)
        if l: s.fill(m&~sh(m,1,1),l)
        return s
    def dots(s,pts,c):
        for x,y in pts:
            x,y=x+O,y+O
            if 0<=x<W and 0<=y<H: s.a[y,x]=(*hexc(c),255)
        return s
    def line(s,x1,y1,x2,y2,c=None):
        n=max(abs(x2-x1),abs(y2-y1),1); col=c or '#%02x%02x%02x'%s.ink
        return s.dots([(round(x1+(x2-x1)*i/n),round(y1+(y2-y1)*i/n)) for i in range(n+1)],col)
    def stamp(s,rows,x,y,pal):
        x,y=x+O,y+O
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch in pal and 0<=y+j<H and 0<=x+i<W: s.a[y+j,x+i]=(*hexc(pal[ch]),255)
        return s
    def over(s,o,dx=0,dy=0):
        b=o.a
        for (y,x) in zip(*np.nonzero(b[...,3])):
            if 0<=y+dy<H and 0<=x+dx<W: s.a[y+dy,x+dx]=b[y,x]
        return s
    def fit(s,m=32):      # trim to a square that holds the whole drawing, at least 32 across
        ys,xs=np.nonzero(s.a[...,3]); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; n=max(m,y1-y0,x1-x0); o=np.zeros((n,n,4),np.uint8)
        if y0>=O and y1<=O+32 and x0>=O and x1<=O+32 and n==32: return s.a[O:O+32,O:O+32].copy()
        a,b=(n-(y1-y0)+1)//2,(n-(x1-x0))//2; o[a:a+y1-y0,b:b+x1-x0]=s.a[y0:y1,x0:x1]; return o
    def box(s): ys,xs=np.nonzero(s.a[...,3]); return xs.min()-O,ys.min()-O,xs.max()-O,ys.max()-O
    def img(s,k=1): a=s.fit(); return Image.fromarray(a,'RGBA').resize((32*k,32*k),Image.NEAREST)
def sheet(sprs,cols,k,bg,gap=6):
    rows=(len(sprs)+cols-1)//cols; w=32; I=Image.new('RGB',(cols*(w*k+gap)+gap,rows*(w*k+gap)+gap),bg)
    for i,s in enumerate(sprs): t=s.img(k); I.paste(t,(gap+(i%cols)*(w*k+gap),gap+(i//cols)*(w*k+gap)),t)
    return I
