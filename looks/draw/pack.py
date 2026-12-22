# Draws every pet, the party and the robots, and packs each set into ../icons twice: in its own colors, and in RISA's two inks.
import os,io,base64,json; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np, px, pets, party
from PIL import Image
S='../icons/'
def png(a): b=io.BytesIO(); Image.fromarray(a,'RGBA').resize((a.shape[1]*8,a.shape[0]*8),Image.NEAREST).quantize(64,method=2).save(b,'PNG'); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def two(a):
    o=a.copy(); r=a[...,:3].astype(float); l=.3*r[...,0]+.59*r[...,1]+.11*r[...,2]; s=r.max(-1)-r.min(-1); on=a[...,3]>0; o[on]=(255,255,255,255); o[on&((l<196)|((l<236)&(s>70)))]=(127,224,192,255); o[on&(l<112)]=(138,20,80,255); return o
def save(n,L): json.dump({k:png(s.fit()) for k,s in zip(pets.NAMES,L)},open(S+n+'.json','w')); json.dump({k:png(two(s.fit())) for k,s in zip(pets.NAMES,L)},open(S+n+'_b.json','w'))
if __name__=='__main__':
    for t in pets.SETS: save(t,[pets.make(n,t,pets.MOOD[n]) for n in pets.NAMES])
    save('party',[party.make(n) for n in pets.NAMES])
    import bots; save('bots',[bots.make(n) for n in pets.NAMES])
