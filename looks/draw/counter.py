# The cloud the big percentage sits on in YOUTOPIA, shown at twice this size. python3 counter.py from this folder.
import os,sys; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
OUT=sys.argv[1]+'/' if len(sys.argv)>1 else '../img/'
hx=lambda h:(*[int(h[i:i+2],16) for i in (1,3,5)],255)
def new(w,h): return np.zeros((h,w,4),np.uint8)
def save(n,a): Image.fromarray(a).save(OUT+n+'.png'); print(n,a.shape[1],a.shape[0])
def cloud():      # one fixed picture, 86 by 36
    w,h=86,36; Y,X=np.mgrid[0:h,0:w].astype(float); P=[(12,23,10),(23,15,11),(38,12,11.4),(54,12.4,11),(67,17,10.6),(76,24,9),(27,25,11),(45,25,12),(61,26,10)]; m=np.zeros((h,w),bool)
    for x,y,q in P: m|=(X-x)**2+((Y-y)*1.06)**2<q*q
    m&=Y<33; a=new(w,h); o=np.zeros_like(m)
    for j,i in ((0,1),(0,-1),(1,0),(-1,0)): o|=np.roll(np.roll(m,j,0),i,1)
    a[o&~m]=hx('#6fa6e4'); a[m]=hx('#eaf5ff'); a[m&~np.roll(np.roll(m,2,0),2,1)]=hx('#ffffff'); s=m&~np.roll(np.roll(m,-4,0),-3,1); a[s]=hx('#cbe3fb'); s2=m&~np.roll(np.roll(m,-2,0),-1,1); a[s2]=hx('#a9cdf2'); return a
if __name__=='__main__':
    save('numcloud',cloud()); day=['#6fa6e4','#eaf5ff','#ffffff','#cbe3fb','#a9cdf2']; hx_=hx
    for k,to in ((2,['#c9749c','#fff1e4','#fffaf2','#ffd8c6','#f4b6b4']),(3,['#5866b2','#e4e9ff','#ffffff','#c6cffa','#a2aeea'])): m=dict(zip(day,to)); hx=lambda h,m=m: hx_(m[h]); save(f'numcloud-{k}',cloud())
