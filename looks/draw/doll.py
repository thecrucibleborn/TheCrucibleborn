# A little doll maker: soft shapes drawn 8 times too big, then turned into real pixels with a few flat tones and one pixel outlines.
import math
import numpy as np, cv2
from PIL import Image
K=8
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)])
def smooth(pts,n=10,closed=True):               # a soft curve through the points. A point with a third number stays a sharp corner.
    P=[(p[0],p[1]) for p in pts]; c=[len(p)>2 for p in pts]; N=len(P); out=[]
    for i in range(N if closed else N-1):
        p0,p1,p2,p3=(P[(i+k)%N] if closed else P[min(max(i+k,0),N-1)] for k in (-1,0,1,2))
        if c[i]: p0=p1
        if c[(i+1)%N if closed else min(i+1,N-1)]: p3=p2
        for t in np.arange(0,1,1/n):
            t2,t3=t*t,t*t*t; out.append(tuple(.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3) for k in (0,1)))
    return out+([] if closed else [P[-1]])
def turn(pts,at,deg,k=1.,to=None):              # turn points around a joint, and move the joint
    c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg)); t=to or at
    return [(t[0]+((p[0]-at[0])*c-(p[1]-at[1])*s)*k,t[1]+((p[0]-at[0])*s+(p[1]-at[1])*c)*k,*p[2:]) for p in pts]
sh=lambda m,dx,dy:np.pad(m,((1,1),(1,1)))[1-dy:m.shape[0]+1-dy,1-dx:m.shape[1]+1-dx]
class Doll:
    LIGHT=(-.50,-.42,.76)
    def __init__(s,W,H,ox,oy,u):
        s.W,s.H,s.ox,s.oy,s.u=W,H,ox,oy,u; s.a=np.zeros((H,W,3),int); s.pid=np.zeros((H,W),int); s.edge=np.zeros((H,W),bool); s.info=[None]
    xy=lambda s,p:((p[0]-s.ox)/s.u,(p[1]-s.oy)/s.u)
    def fill(s,pts,curve=True):
        m=np.zeros((s.H*K,s.W*K),np.uint8); q=smooth(pts) if curve else pts; cv2.fillPoly(m,[np.round(np.array([s.xy(p) for p in q])*K*16).astype(np.int32)],1,cv2.LINE_8,4); return m>0
    def disc(s,c,r,ry=None,rot=0):
        m=np.zeros((s.H*K,s.W*K),np.uint8); x,y=s.xy(c); cv2.ellipse(m,((x*K,y*K),(2*r/s.u*K,2*(ry or r)/s.u*K),rot),1,-1); return m>0
    def cap(s,a,b,r1,r2):
        d=math.hypot(b[0]-a[0],b[1]-a[1]) or 1; nx,ny=-(b[1]-a[1])/d,(b[0]-a[0])/d
        return s.fill([(a[0]+nx*r1,a[1]+ny*r1),(b[0]+nx*r2,b[1]+ny*r2),(b[0]-nx*r2,b[1]-ny*r2),(a[0]-nx*r1,a[1]-ny*r1)],False)|s.disc(a,r1)|s.disc(b,r2)
    def stroke(s,pts,w,closed=False):
        m=np.zeros((s.H*K,s.W*K),np.uint8); q=np.round(np.array([s.xy(p) for p in smooth(pts,closed=closed)])*K*16).astype(np.int32); cv2.polylines(m,[q],closed,1,max(1,int(round(w/s.u*K))),cv2.LINE_8,4); return m>0
    small=lambda s,m:m.reshape(s.H,K,s.W,K).mean((1,3))
    def lamp(s,m,soft):                         # how much light falls on a rounded shape
        f=cv2.GaussianBlur(m.astype(np.float32),(0,0),soft*K); gx,gy=cv2.Sobel(f,cv2.CV_32F,1,0,ksize=3)/8,cv2.Sobel(f,cv2.CV_32F,0,1,ksize=3)/8; k=soft*K*2.5; nx,ny=-gx*k,-gy*k; q=np.sqrt(nx*nx+ny*ny); z=np.maximum(q,1); nx,ny=nx/z,ny/z; nz=np.sqrt(np.maximum(0,1-nx*nx-ny*ny)); return nx*s.LIGHT[0]+ny*s.LIGHT[1]+nz*s.LIGHT[2]
    def part(s,m,ramp,line,inner=None,soft=1.6,marks=(),cuts=(.14,.36,.56,.84),flat=None,edge=True,free=None):
        """ramp runs dark to light, one more than cuts. marks: (mask, how much, blur). free: where no outline goes."""
        v=s.lamp(m,soft) if flat is None else np.full(m.shape,flat,np.float32)
        for q,a,b in marks: v=v+a*(cv2.GaussianBlur(q.astype(np.float32),(0,0),b*K) if b else q.astype(np.float32))
        c=s.small(m); p=c>=.5; t=s.small(np.where(m,v,0))/np.maximum(c,1e-6); i=sum((t>=q).astype(int) for q in cuts) if len(cuts) else np.zeros_like(p,int); C=np.array([hx(c) for c in ramp]); s.a[p]=C[np.clip(i,0,len(ramp)-1)][p]; s.info.append((hx(line),hx(inner or line))); n=len(s.info)-1; s.pid[p]=n
        e=p&~(sh(p,1,0)&sh(p,-1,0)&sh(p,0,1)&sh(p,0,-1))
        if free is not None: e&=~(s.small(free)>=.5)
        s.edge[p]=False
        if edge: s.edge[e]=True
        s.last=p; return s
    def ink(s,pts,color,inside=None,curve=True):   # a line one pixel wide
        q=[s.xy(p) for p in (smooth(pts,24,closed=False) if curve else pts)]; L=[]
        for a,b in zip(q,q[1:]):
            n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))*3)+1
            for k in range(n+1):
                c=(int(math.floor(a[0]+(b[0]-a[0])*k/n)),int(math.floor(a[1]+(b[1]-a[1])*k/n)))
                if not L or L[-1]!=c: L.append(c)
        k=1
        while k<len(L)-1:                        # no stair corners
            if abs(L[k-1][0]-L[k+1][0])==1 and abs(L[k-1][1]-L[k+1][1])==1 and (L[k][0] in (L[k-1][0],L[k+1][0])): L.pop(k)
            else: k+=1
        for x,y in L: s.dot(x,y,color,inside)
        return s
    def dot(s,x,y,color,inside=None):
        if 0<=x<s.W and 0<=y<s.H and s.pid[y,x] and (inside is None or inside[y,x]): s.a[y,x]=hx(color); s.edge[y,x]=False
        return s
    def put(s,rows,x,y,pal,line=None,on=None):           # pixels placed by hand
        s.info.append((hx(line or '#000000'),)*2); n=len(s.info)-1
        for j,r in enumerate(rows):
            for i,c in enumerate(r):
                if c in pal and 0<=y+j<s.H and 0<=x+i<s.W and (on is None or on[y+j,x+i]): s.a[y+j,x+i]=hx(pal[c]); s.pid[y+j,x+i]=n; s.edge[y+j,x+i]=False
        return s
    def out(s):
        o=np.zeros((s.H,s.W,4),np.uint8); on=s.pid>0; o[...,:3]=s.a; o[...,3]=on*255; P=np.pad(s.pid,1)
        for y,x in zip(*np.nonzero(s.edge&on)):
            i=s.pid[y,x]; near=[P[y+1+dy,x+1+dx] for dy,dx in ((0,1),(0,-1),(1,0),(-1,0))]; o[y,x,:3]=s.info[i][0 if 0 in near else 1]
        return o
def save(o,f):                                   # a small file: his colors as a list, and one spot in it that's clear
    q,i=np.unique(o.reshape(-1,4),axis=0,return_inverse=True); assert len(q)<=256; im=Image.fromarray(i.reshape(o.shape[:2]).astype(np.uint8),'P'); im.putpalette([int(v) for c in q for v in c[:3]]); im.save(f,transparency=bytes(int(c[3]) for c in q),optimize=True)
