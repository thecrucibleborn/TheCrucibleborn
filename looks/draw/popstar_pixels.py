# Turns the two drawings into real pixels, 6 units (12 on the render) to each one: soft fills, one pixel outlines, then the face by hand.
import numpy as np
from PIL import Image
S='../img/'; P='out/'; K=12
def boil(f,box):
    A=np.array(Image.open(P+f+'_fill.png').convert('RGBA').crop(box)).astype(np.float32); B=np.array(Image.open(P+f+'_line.png').convert('RGBA').crop(box)).astype(np.float32); h,w=A.shape[0]//K,A.shape[1]//K
    cells=lambda M: M[:h*K,:w*K].reshape(h,K,w,K,-1).transpose(0,2,1,3,4).reshape(h,w,K*K,-1); a,b=cells(A),cells(B); o=np.zeros((h,w,4),np.uint8)
    al=a[...,3]>128; bl=b[...,3]>128; ln=bl&((255-b[...,:3]).sum(-1)>90); cov=ln.mean(-1); body=(al|bl).mean(-1)
    fill=(a[...,:3]*al[...,None]).sum(2)/np.maximum(al.sum(-1),1)[...,None]; line=(b[...,:3]*ln[...,None]).sum(2)/np.maximum(ln.sum(-1),1)[...,None]
    use=(cov>=.4)|((al.mean(-1)<.5)&(cov>=.28)); rgb=np.where(use[...,None],line,fill); on=(body>=.5)|use
    o[...,:3]=rgb.clip(0,255); o[...,3]=np.where(on,255,0); return o
C={'k':'#0d0a12','1':'#4a2a14','2':'#86562c','3':'#c0925e','4':'#e0b98c','a':'#0a3346','b':'#126a86','c':'#27a5bd','d':'#72e4e6','f':'#d2fffb','w':'#ffffff','e':'#cfdde8','n':'#b98150','m':'#d9ae82',
   'R':'#8e2440','P':'#e07f93','p':'#f4a9b6','r':'#6b1430','t':'#f08aa0','T':'#d9607c','h':'#fff7ee','s':'#dba878'}
EYE=("...44444444...",
     "..3222222223..",
     ".311kkkkkk113.",
     "31kkkkkkkkkk13",
     "1kkakkkkkakk12",
     "1waakwwkkaaaw2",
     ".wabkwwkkkbaw.",
     ".wabbwwkkbbaw.",
     ".wabbbbbbcbaw.",
     ".eabbccccbbae.",
     "..abccdccdba..",
     "..3bcdddfcb3..",
     "...3bcddcb3...",
     "....433334....")
WINK=("....444444....",
      "...21111112...",
      ".211kkkkkk112.",
      "21kk332233kk12",
      "1k33......33k1",
      "12..........21",
      "2............2")
BROWL=("....mnnnnm..","..mnnnnnnnm.","mnnm......mm")
BROWR=("..mnnnnm....",".mnnnnnnnm..","mm......mnnm")
MOUTH=("R............R",
       "PRRRRRRRRRRRRP",
       ".RwwwwwwwwwwR.",
       ".PRwwwwwwwwRP.",
       "..RrrrrrrrrR..",
       "..PRrrtttrRP..",
       "...PRttttRP...",
       "....PPppPP....")
NOSE=(".h","hh",".h","ss")
SPARK=(".w.","w.w",".w.")
def put(o,rows,x,y):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!='.' and 0<=y+j<o.shape[0] and 0<=x+i<o.shape[1]: h=C[c]; o[y+j,x+i]=(int(h[1:3],16),int(h[3:5],16),int(h[5:7],16),255)
import math
def local(x,y,box):   # a spot on the head, in that drawing's own numbers, to a pixel
    X,Y=(x-322)*1.05,(y-416)*1.05; t=math.radians(-5); u,v=X*math.cos(t)-Y*math.sin(t)+342,X*math.sin(t)+Y*math.cos(t)+396
    return round(((u+60)*2-box[0])/K),round((v*2-box[1])/K)
if __name__=='__main__':
    bb=[Image.open(P+f+'_fill.png').getbbox() for f in ('star','street')]; box=(min(b[0] for b in bb)//K*K-K,max(0,min(b[1] for b in bb)//K*K-K),(max(b[2] for b in bb)//K+2)*K,(max(b[3] for b in bb)//K+2)*K); out={}
    for f in ('star','street'):
        o=boil(f,box); q=lambda rows,x,y: put(o,rows,local(x,y,box)[0]-len(rows[0])//2,local(x,y,box)[1]-len(rows)//2)
        q(EYE,276,290); q(WINK,384,292); q(BROWL,276,240); q(BROWR,386,242); q(MOUTH,338,372); q(NOSE,336,330)
        for x,y in ((250,160),(310,120),(410,150),(286,206)): q(SPARK,x,y)
        al=o[...,3].copy(); im=Image.fromarray(o[...,:3]); im=im.quantize(150,method=Image.MEDIANCUT,kmeans=3,dither=Image.NONE).convert('RGB'); r=np.dstack([np.array(im),al]); out[f]=Image.fromarray(r,'RGBA').copy(); out[f].save(P+f'pal_{f}.png')
    # the copy the app uses: 200 colors and a clear one, with every clear pixel pointing at a color that's really in the list
    for f in out:
        a=out[f]; al=a.getchannel('A').load(); q=a.convert('RGB').quantize(200,method=Image.MEDIANCUT,dither=Image.NONE); q.putpalette((q.getpalette()+[0]*768)[:600]+[255,0,255]*56); p=q.load()
        for y in range(a.height):
            for x in range(a.width):
                if al[x,y]<128: p[x,y]=201
        q.save(S+f'pal_{f}.png',transparency=201)
    print(box,out['star'].size); W=Image.new('RGB',(1500,1010),'#d9f7ff'); x=6
    for f in ('star','street'): i=out[f]; j=i.resize((int(i.width*3.4),int(i.height*3.4)),Image.NEAREST); W.paste(j,(x,6),j); x+=j.width+4
    for n,f in enumerate(('star','street')): i=out[f]; W.paste(i,(x+n*150,10),i)
    i=out['star'].crop((26,0,96,76)).resize((560,608),Image.NEAREST); W.paste(i,(x,330),i); W.save('out/look.png')
