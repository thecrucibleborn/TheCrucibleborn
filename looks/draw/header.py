# YOUTOPIA's top bar, drawn at half size: 800 by 64, shown twice as big, and it repeats sideways without a seam.
# python3 header.py from this folder writes ../img/sunbar.png, and the same bar at sunset (-2) and at night (-3).
import os,sys; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
W,H=800,64; yy,xx=np.mgrid[0:H,0:W].astype(float); hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def bayer(n):
    m=np.array([[0]])
    while m.shape[0]<n: m=np.block([[4*m,4*m+2],[4*m+3,4*m+1]])
    return (m+.5)/(n*n)
B=np.tile(bayer(4),(H//4,W//4))
def ramp(v,cols): q=np.clip(v,0,.9999)*(len(cols)-1); i=np.floor(q).astype(int); i=i+((q-i)>B); return np.array([hx(c) for c in cols])[np.clip(i,0,len(cols)-1)]
def noise(beta,seed,sx=1.,sy=1.):
    r=np.random.default_rng(seed); fx=np.fft.fftfreq(W)*W/64*sx; fy=np.fft.fftfreq(H)*sy; u,v=np.meshgrid(fx/ (W/64),fy); k=np.hypot(u,v); k[0,0]=1; a=np.fft.ifft2(np.fft.fft2(r.normal(size=(H,W)))/k**beta).real; return (a-a.mean())/a.std()
SKY=['#5f9fe6','#78b2ee','#93c6f5','#b0d9fb']; TONES=['#93c0ee','#c3ddf7','#fdfff6']      # sky from the top down, then a cloud's shade, middle and light
def clouds(img,puffs,tones=TONES,bias=0.,seed=4,light=(.50,-.72,.48)):
    L=np.array(light)/np.linalg.norm(light); wx,wy=2.2*noise(1.4,seed),1.6*noise(1.4,seed+1); X,Y=xx+wx,yy+wy; T=np.zeros((H,W),int); sl=.16*noise(1.3,seed+2)
    for cx,cy,r,q in sorted(puffs,key=lambda p:p[1]):
        for o in (-W,0,W):
            if cx+o+r<-4 or cx+o-r>W+4: continue
            dx,dy=(X-cx-o)/r,(Y-cy)/(r*q); d=dx*dx+dy*dy; m=d<1; l=dx*L[0]+dy*L[1]+np.sqrt(np.clip(1-d,0,None))*L[2]*.8+bias+sl; T[m]=np.where(l>.44,3,np.where(l>.04,2,1))[m]
    for _ in range(2):
        P=np.pad(T,1,mode='wrap'); c=np.stack([sum((P[1+j:H+1+j,1+i:W+1+i]==k).astype(int) for i in (-1,0,1) for j in (-1,0,1)) for k in range(4)]); b=c.argmax(0); T=np.where(c.max(0)>=5,b,T)
    for k in (1,2,3): img[T==k]=hx(tones[k-1])
    return T>0
def heap(x,base,w,h,seed,n=26):          # one tall pile of puffs
    r=np.random.default_rng(seed); P=[]
    for i in range(n):
        t=(i+r.random())/n; o=r.uniform(-1,1); half=w*.5*((1-t)**.8+.12); R=w*.17*(1-.35*t)*r.uniform(.75,1.3); P.append((x+o*half,base-h*t,R,r.uniform(.75,.95)))
    P+= [(x+r.uniform(-.1,.1)*w,base-h*.9,w*.19,.9),(x-w*.16,base-h*.62,w*.17,.9),(x+w*.17,base-h*.66,w*.18,.9)]; return P
def bank(y,r0,seed,n=60,amp=3):
    r=np.random.default_rng(seed); return [(W*i/n+r.uniform(-4,4),y+r.uniform(-amp,amp),r0*r.uniform(.6,1.35),.72) for i in range(n)]
def puffy(x,y,w,seed): r=np.random.default_rng(seed); return [(x+(i/7*2-1)*w*.5,y-w*.2*(1-(i/7*2-1)**2)*r.uniform(.5,1.1),w*.2*(1-.5*abs(i/7*2-1))*r.uniform(.8,1.2)+1.5,.8) for i in range(8)]
def save(n,a,out='../img/'): Image.fromarray(a.clip(0,255).astype(np.uint8)).save(out+n+'.png'); print(n)
# ---------- the sun hanging down from the top of the bar, with its rays pointing at the page. Zach picked the sunny one and had the sun flipped.
def sunny(sky=('#ffe58f','#fff2b8','#e6f5ee','#b4e0fb','#8fcdf9'),sun=('#fffbe0','#fff08a','#ffd84a','#ffb83a'),ray=('#fffbd8','#fff3b4'),tones=('#a9d2f5','#e3f1fc','#fffef6'),cx=520,cy=-5,r=41):
    img=ramp(yy/H*.94+.04*np.sin(xx/W*np.pi*2*3),list(sky)); dx=((xx-cx+W/2)%W)-W/2; dy=yy-cy; d=np.hypot(dx,dy); a=np.degrees(np.arctan2(dy,dx))
    m=((a+360+3.75)%15<7.5)&(d<300)&(d>r-6)&((1-d/300)*1.2>B); img[m]=hx(ray[1]); img[m&((1.2-d/210)>B)]=hx(ray[0])
    for q,c in ((r+3,sun[3]),(r,sun[2]),(r-7,sun[1])): img[d<q]=hx(c)
    img[np.hypot(dx+11,yy-13)<9]=hx(sun[0])
    clouds(img,bank(67,12,31)+[p for x,h,s in ((60,24,41),(250,20,42),(395,22,43),(690,24,44)) for p in heap(x,71,120,h,s,18)],list(tones),.12,9); clouds(img,puffy(150,22,46,51)+puffy(330,18,34,52)+puffy(700,20,44,53),list(tones),.18,12); return img
# The same bar at sunset, and at night with the moon in the sun's place.
def dusk(): return sunny(('#ff9a6c','#ffb488','#ffb2a4','#dd9cc4','#a98ad8'),('#fff6cc','#ffdc86','#ffab52','#f07c3e'),('#ffdca6','#ffc592'),('#dc9cbe','#ffc6b2','#ffe9c8'))
def night():
    img=sunny(('#1a2258','#222d6c','#2b377e','#384693','#4b5bac'),('#ffffff','#fffbe4','#fff1b8','#d8c684'),('#4353a4','#33418c'),('#6c79c6','#8f9cde','#b2bdf2')); r=np.random.default_rng(5); flat=[tuple(hx(c)) for c in ('#1a2258','#222d6c','#2b377e','#384693')]
    for _ in range(120):
        x,y=int(r.integers(W)),int(r.uniform(1,40))
        if tuple(img[y,x]) in flat: img[y,x]=hx(['#ffffff','#c3cdfa','#fff2c4'][r.integers(3)])
    for x,y,R in ((90,12,2),(212,18,3),(300,9,2),(372,26,2),(668,12,3),(752,24,2),(24,24,2)):
        for k in range(-R,R+1): img[y,x+k]=hx('#ffffff'); img[y+k,x]=hx('#ffffff')
    for x,y,q in ((506,6,5),(530,16,7),(520,-2,4),(541,4,4)):      # the moon's craters
        m=np.hypot(xx-x,yy-y)<q; m&=np.hypot(xx-520,yy+5)<37; img[m]=hx('#eddc9c')
    return img
if __name__=='__main__':
    for n,f in (('sunbar',sunny),('sunbar-2',dusk),('sunbar-3',night)): save(n,f())
