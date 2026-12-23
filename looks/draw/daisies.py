# The flowers on YOUTOPIA's progress bar, and the bed of them that fills a page's tile: white, pink, yellow and lavender, the
# colors in its meadow. python3 daisies.py from this folder.
from PIL import Image
D=["..ww.ww..",".wwwwwww.","wwwyyywww","wwyyyyyww",".wyyoyyw.","wwyyyyyww","wwwyyywww",".wwwwwww.","..ww.ww.."]
S=["..oo.oo..",".o.....o.","o.......o","o.......o",".o.....o.","o.......o","o.......o",".o.....o.","..oo.oo.."]
hx=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))+(255,)
KINDS=[('#ffffff','#ffd23a','#f29a1f'),('#ffc6e4','#fff3a6','#f2b52e'),('#fff27a','#ffb52e','#e07a1a'),('#dccbff','#fff3a6','#f2b52e')]   # petals, middle, dot: Zach put them in this order
def strip(name,edge=None,cell=11):
    im=Image.new('RGBA',(cell*len(KINDS),11),(0,0,0,0)); p=im.load()
    for k,(w,y,o) in enumerate(KINDS):
        for j,r in enumerate(D):
            for i,c in enumerate(r):
                if c!='.': p[k*cell+i+1,j+1]=hx({'w':w,'y':y,'o':o}[c])
        if edge:       # a thin darker line under the petals, so white and lavender both read on blue
            for j in range(11):
                for i in range(11):
                    x=k*cell+i
                    if p[x,j][3]==0 and j>0 and p[x,j-1][3]==255 and p[x,j-1]!=hx(edge): p[x,j]=hx(edge)
    im.save('../img/'+name+'.png'); print(name,im.size)
# Two rows, the second one half a flower over, so it tiles both ways without lining up in columns.
def bed(name,edge,cell=11):
    w=cell*len(KINDS); im=Image.new('RGBA',(w,cell*2),(0,0,0,0)); p=im.load()
    for row,(dx,order) in enumerate(((0,(0,1,2,3)),(6,(2,3,0,1)))):
        for k,f in enumerate(order):
            for j,r in enumerate(D):
                for i,c in enumerate(r):
                    if c!='.': p[(k*cell+i+1+dx)%w,row*cell+j+1]=hx(dict(zip('wyo',KINDS[f]))[c])
    q=im.copy().load()
    for j in range(1,cell*2):       # the same darker line under the petals
        for i in range(w):
            if q[i,j][3]==0 and q[i,j-1][3]==255: p[i,j]=hx(edge)
    im.save('../img/'+name+'.png'); print(name,im.size)
# noon, sunset, night, and the pink field, which has noon's sky
for n,sky,field in (('','#4f8fd6','#4da033'),('-2','#c9607e','#6d8552'),('-3','#33418c','#254a50'),('-4',None,'#c668ad')):
    if sky: strip('daisies'+n,sky)
    bed('flowerbed'+n,field)
