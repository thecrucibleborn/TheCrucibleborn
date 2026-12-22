from px import *
import sys
NAMES=['thumbs','pencil','nib','bubble','tone','script','ruler','eraser','brush','kneaded','star','heart','clock','bottle','gear','house','panels','mascot_book','scene','sync','booklet']
W_='#ffffff'
TH={
 'g':dict(ink='#330066',pet='kitty',paper=('#ffffff','#fff5fb','#e6ccee'),a='#99ddff',b='#ff99cc',c='#ffee99',yellow=('#ffffcc','#ffdd66','#ee9933'),pink=('#ffddee','#ff99cc','#dd5599'),wood=('#fff0d0','#ffcc99','#dd9966'),metal=('#ffffff','#ccccee','#8888bb'),gold=('#ffffcc','#ffcc66','#cc8833'),lead='#442266',inkc=('#9977dd','#6633aa','#441188'),sleeve=('#ccf5ff','#88ddff','#4499dd'),gray=('#f4f0ff','#ccc4e6','#9988bb'),mint=('#ddffee','#99eecc','#55bb99'),star=('#ffffcc','#ffdd55','#ee9933'),heart=('#ffccdd','#ff6699','#cc3377'),roof=('#ffbbcc','#ff7799','#cc4477'),wall=('#ffffff','#fff0cc','#ddbb99'),glass=('#ffffff','#ddf5ff','#99bbee'),sky='#aae6ff',dot='#cc88dd',spark='#ffffff'),
 'g2':dict(ink='#6b679c',pet='bunny',paper=('#ffffff','#fbfaff','#d9d6f2'),a='#d3e6fb',b='#f3d6ea',c='#fbf3d8',yellow=('#ffffff','#f7ecc8','#d9c79c'),pink=('#fff4fa','#f7cfe4','#d8a0c6'),wood=('#fffaf0','#f0e0cf','#cdb6ab'),metal=('#ffffff','#dfe3f5','#a7accf'),gold=('#fffdf0','#f0e2b4','#c5ad7c'),lead='#6b679c',inkc=('#cfc8f4','#a79fdc','#7f76bb'),sleeve=('#f4fbff','#cfe4f8','#9fb9de'),gray=('#ffffff','#e6e4f4','#b5b1d3'),mint=('#f6fffb','#d3efe4','#9fcbbd'),star=('#ffffff','#fbf0c4','#d9c48c'),heart=('#fff2f8','#f6c3dc','#cf8fb8'),roof=('#f3f0ff','#cdc6f0','#978fcb'),wall=('#ffffff','#f7f3ff','#cfc8e8'),glass=('#ffffff','#eaf4ff','#b3c6e6'),sky='#e2efff',dot='#b9b0e2',spark='#ffffff'),
 'g3':dict(ink='#2d5530',pet='pup',paper=('#ffffff','#fdfff2','#cfe3b8'),a='#8fd4ff',b='#ffcf5c',c='#b6e87a',yellow=('#fffbc4','#ffe14d','#eaa42a'),pink=('#ffe9d6','#ffb98a','#dd8250'),wood=('#fff2d2','#f2cf96','#c4945a'),metal=('#ffffff','#d3e8f2','#86a9bd'),gold=('#fff9c0','#ffd03f','#d18f1f'),lead='#3c5a3e',inkc=('#7fc4ff','#3f8fe0','#2664b0'),sleeve=('#d5f2ff','#79c8f7','#3d8fd0'),gray=('#fbfff6','#d6e4cf','#93ac90'),mint=('#e3ffc7','#a4e06a','#63ad3f'),star=('#fffbc4','#ffe14d','#eaa42a'),heart=('#e3ffc7','#8fdb58','#4d9f35'),roof=('#ffe3b8','#ffab4d','#d5762a'),wall=('#ffffff','#fffbe4','#d9d2a5'),glass=('#ffffff','#d9f3ff','#8cc3e6'),sky='#aee3ff',dot='#8cc65a',spark='#fffbc4')}
TH['g3b']=dict(TH['g3'],pet='black'); TH['g3c']=dict(TH['g3'],pet='chick')
TH['tab']=dict(TH['g'],ink='#4a4250',pet='tabby',paper=('#ffffff','#fffaf0','#e6dccd'),a='#b7dcec',b='#f7c3ad',c='#fbe7b2',yellow=('#fff6d2','#f8dc90','#d3a656'),pink=('#ffe6dc','#f8bca6','#d18a74'),wood=('#fff3e0','#f0d2ac','#c89a72'),metal=('#ffffff','#dfe0e6','#a0a2b2'),gold=('#fff6d2','#f3d284','#c99a4c'),lead='#4a4250',inkc=('#a9c4d8','#7397b4','#4c6d8c'),sleeve=('#eaf6fa','#b7dcec','#7fabc2'),gray=('#fbf8f6','#dcd7d6','#a8a2a6'),mint=('#f0fbe6','#cfe8b8','#94b87e'),star=('#fff8d8','#fbe08a','#d6a850'),heart=('#ffdcd6','#f79c96','#c6635f'),roof=('#fbd8cb','#eaa690','#b9715c'),wall=('#ffffff','#fff6e6','#dfcfb8'),glass=('#ffffff','#e6f4fa','#a4c4d4'),sky='#cfeaf5',dot='#c3a994',spark='#ffffff')
TH['bear']=dict(TH['tab'],ink='#4d2c1c',pet='bear',a='#a9d6e0',b='#f2a9a6',c='#fbe08e',yellow=('#fff4c0','#f8d060','#cf9430'),pink=('#ffe4e0','#f2a9a6','#c06a6c'),wood=('#fff0d6','#eec894','#b98750'),metal=('#ffffff','#e6dfd8','#a89a90'),gold=('#fff2bc','#f3c84e','#c08a28'),lead='#4d2c1c',inkc=('#a8cbb4','#6d9f80','#456f56'),sleeve=('#e8f8fa','#a9d6e0','#6ba4b2'),gray=('#fbf6ee','#e2d6c6','#ab9a86'),mint=('#f2fbdc','#c8dd94','#8aa85a'),star=('#fff4c0','#f8d060','#cf9430'),heart=('#ffdcd8','#ee8d8c','#b4545a'),roof=('#cfe6c8','#8fbc90','#5c8662'),wall=('#ffffff','#fff4dc','#dcc49c'),glass=('#ffffff','#e6f5f6','#a0c2c6'),dot='#c79a72')
TH['peng']=dict(TH['g'],ink='#232a42',pet='peng',paper=('#ffffff','#fbfdff','#cfdcec'),a='#a8e2f2',b='#ffc48a',c='#d8f4a8',yellow=('#fffcc8','#ffe45c','#e6a636'),pink=('#fff0dc','#ffc48a','#d98a4a'),wood=('#fff2dc','#f2d0a2','#bd8f5c'),metal=('#ffffff','#dbe6f2','#92a6c0'),gold=('#fffac0','#ffd84e','#d49a2a'),lead='#232a42',inkc=('#9fe0d8','#4fb4ac','#2c7f7c'),sleeve=('#e8fbff','#a8e2f2','#5eaecb'),gray=('#ffffff','#e0ebf5','#a2b6cc'),mint=('#f2ffd8','#cdee98','#86b454'),star=('#fffcc8','#ffe45c','#e6a636'),heart=('#ffe6ee','#ffa6c2','#d2648c'),roof=('#d8fbf4','#86dccc','#44a496'),wall=('#ffffff','#f6fbff','#c2d4e4'),glass=('#ffffff','#e2f6fc','#9cc6dc'),sky='#c4ecf8',dot='#8fb4cc',spark='#ffffff')
TH['pop']=dict(TH['g'],ink='#4a2a3c',pet='pop',paper=('#ffffff','#fbfeff','#cfe2ee'),a='#9fecf8',b='#ffb0de',c='#fff2a0',yellow=('#fffbd0','#ffe458','#eba637'),pink=('#ffe2f3','#ffa3d8','#e0609f'),wood=('#fff2dc','#ffd8a4','#d99b5c'),metal=('#ffffff','#e2eef7','#94acc4'),gold=('#fffbd0','#ffdc58','#d99a2c'),lead='#4a2a3c',inkc=('#9ff4ff','#2ab4cc','#147a92'),sleeve=('#eafdff','#9fecf8','#4bb2cc'),gray=('#ffffff','#ece4fb','#b6a6dc'),mint=('#f0fff9','#a6f5d8','#4cc49c'),star=('#fffbd0','#ffe458','#eba637'),heart=('#ffd4ee','#ff74c4','#cf3f94'),roof=('#ffd4ee','#ff74c4','#cf3f94'),wall=('#ffffff','#f6fdff','#c4dcea'),glass=('#ffffff','#e4fbff','#9ccfe2'),sky='#c9b6ff',dot='#b79cf8',spark='#ffffff')
TH['duo']=dict(TH['g'],ink='#0f3a47',pet='black',paper=('#ffffff','#f8feff','#c6e4ec'),a='#8fe6f4',b='#ffb0de',c='#d6f8fd',yellow=('#ffffff','#a8ecf6','#4fb3c8'),pink=('#ffe4f5','#ffb0de','#e06cb0'),wood=('#ffffff','#e2f0f5','#9dbccb'),metal=('#ffffff','#dcebf2','#8fb0c0'),gold=('#ffffff','#cfe3ec','#86a8b9'),lead='#0f3a47',inkc=('#8ff0fb','#1fa3ba','#0c6a7e'),sleeve=('#e6fcff','#8fe6f4','#3fa9c0'),gray=('#ffffff','#e4f1f6','#a6c4d2'),mint=('#f0fffb','#b4f2e2','#62bfa8'),star=('#ffffff','#fff2a0','#dfbc52'),heart=('#ffd4ee','#ff7cc8','#cf3f94'),roof=('#8ff0fb','#1fa3ba','#0c6a7e'),wall=('#ffffff','#f4fdff','#bcdce6'),glass=('#ffffff','#e6fbff','#9ccfde'),sky='#ffd0ec',dot='#7cc8d8',spark='#ffffff')
TH['ham']=dict(TH['g'],ink='#5a2f1c',pet='ham',paper=('#ffffff','#fffaf0','#ecd9c0'),a='#9fdcf0',b='#ff9fb4',c='#ffe38c',yellow=('#fff9c4','#ffdc50','#eba02c'),pink=('#ffe0e4','#ff9fb4','#d8607c'),wood=('#fff0d4','#f4cc94','#c08a50'),metal=('#ffffff','#e4dfe6','#a498a8'),gold=('#fff4bc','#ffcf4c','#d8922a'),lead='#5a2f1c',inkc=('#ff9a8c','#e8584c','#a83428'),sleeve=('#e2f8ff','#9fdcf0','#5ca6c6'),gray=('#fdf6ee','#e4d6c8','#ae9a8a'),mint=('#ecffd8','#b8e88c','#78b04c'),star=('#fff9c4','#ffdc50','#eba02c'),heart=('#ffd4d4','#ff7c84','#cc3f4c'),roof=('#ffb4a4','#ee6a58','#b03c30'),wall=('#ffffff','#fff4dc','#e2c8a0'),glass=('#ffffff','#e4f6fc','#9cc8dc'),sky='#b8e8f8',dot='#dca070',spark='#ffffff')
TH['frog']=dict(TH['g3'],ink='#1f4c30',pet='frog',a='#9fe0f4',b='#ffb0d0',c='#fff09a',pink=('#ffe6f0','#ffb0d0','#dc6c9c'),heart=('#ffd8e8','#ff8fbe','#cf558c'),sleeve=('#dcf8ff','#9fe0f4','#54acca'),inkc=('#ffb0d4','#e86aa4','#a83c74'),roof=('#ffd2e4','#ff96c0','#cc5a8c'),gold=('#fff9c0','#ffd94f','#d79a26'),dot='#7cc07c')
# eyes: big and shiny, or happy, or asleep, or squeezed shut
def eyes(s,cx,cy,mood,t,gap=4):
    k='#%02x%02x%02x'%s.ink; i=t['iris']; L,R=cx-gap,cx+gap
    if mood in ('open','mad','panic','wink','shy'):
        for x,o in ((L,-1),(R,1)):
            if mood=='wink' and o>0: s.dots([(x-1,cy),(x,cy-1),(x+1,cy)],k); continue
            X=x if o>0 else x-1
            if mood=='panic': s.fill(ell(x+(0 if o>0 else 0),cy-.5,2.2,2.6),k).fill(ell(x,cy-.5,1.3,1.7),W_).dots([(x,cy)],k); continue
            s.dots([(X+a,cy+b) for a in (0,1) for b in (-2,-1,0,1)],k).dots([(X,cy-2)],W_).dots([(X,cy+1),(X+1,cy+1)] if mood!='mad' else [],i)
            if mood=='mad': s.dots([(X-1,cy-4 if o<0 else cy-2),(X,cy-3),(X+1,cy-3),(X+2,cy-2 if o<0 else cy-4)],k)
    elif mood=='cry':
        for x in (L,R): s.dots([(x-1,cy-1),(x,cy-1),(x+1,cy-1)],k).dots([(x,cy+a) for a in range(0,5)],'#77ccff').dots([(x-1,cy+a) for a in range(0,5)],'#cceeff')
    elif mood=='love':
        for x in (L,R): s.stamp(['h.h','hhh','.h.'],x-1,cy-1,{'h':'#ee3377'})
    elif mood=='dot':
        for x in (L,R): s.dots([(x,cy-1),(x,cy),(x,cy+1),(x+1,cy-1),(x+1,cy),(x+1,cy+1)] if x==R else [(x,cy-1),(x,cy),(x,cy+1),(x-1,cy-1),(x-1,cy),(x-1,cy+1)],k); s.dots([(L-1,cy-1),(R,cy-1)],W_)
    elif mood=='happy':
        for x in (L,R): s.dots([(x-1,cy),(x,cy-1),(x+1,cy)],k)
    elif mood=='sleep':
        for x,o in ((L,-1),(R,1)): s.dots([(x-1,cy),(x,cy+1),(x+1,cy),(x+2*o,cy-1 if 0 else cy+1)],k)
    elif mood=='squeeze':
        s.dots([(L-1,cy-1),(L,cy),(L-1,cy+1),(R+1,cy-1),(R,cy),(R+1,cy+1)],k)
def gold(s,cx,cy,mood):
    k='#%02x%02x%02x'%s.ink
    for o in (-1,1):
        x=cx+3 if o>0 else cx-6
        if mood=='wink' and o>0: s.dots([(x,cy),(x+1,cy-1),(x+2,cy-1),(x+3,cy)],k); continue
        s.dots([(x+i,cy-2) for i in range(4)],k).dots([(x,cy-1),(x+3,cy-1),(x,cy),(x+3,cy)],'#f9a11b').dots([(x+1,cy-1),(x+2,cy-1),(x+1,cy),(x+2,cy)],k).dots([(x+1,cy-1)],W_).dots([(x+1,cy+1),(x+2,cy+1)],'#ffc93f')
        if mood=='mad': s.dots([(x-1 if o<0 else x+4,cy-4),(x if o<0 else x+3,cy-3)],k)
def cheeks(s,cx,cy,c,gap=6): s.dots([(cx-gap,cy),(cx-gap+1,cy),(cx+gap,cy),(cx+gap-1,cy)],c)
PET={'pop':dict(iris='#19c0dc',fur=('#fff4ea','#ffdfc8','#f0b08c'),blush='#ff93b4'),'white':dict(iris='#7a9cc0',fur=('#ffffff','#fdf9f4','#d9cbc6'),blush='#eaa0ac'),'bear':dict(iris='#6a3d22',fur=('#ecc094','#cc905c','#965f36'),blush='#f39a90'),'peng':dict(iris='#4a6aa0',fur=('#76839f','#434e68','#2b3348'),blush='#ffa8b4'),'tabby':dict(iris='#8dbb4e',fur=('#f6f4f3','#d6d2d1','#aaa5a8'),blush='#f7a99a'),'ham':dict(iris='#7a4a2a',fur=('#ffe6b4','#f5bd72','#c98840'),blush='#ff8f94'),'frog':dict(iris='#2f7a44',fur=('#d6f79c','#9adf62','#58ab42'),blush='#ff9ab8'),'pup':dict(iris='#8a5a2a',fur=('#ffffff','#fff3dd','#e2c39c'),blush='#ff9d8a'),'black':dict(iris='#ffd23a',fur=('#7a7494','#3f3a56','#28243c'),blush='#e07a9c'),'kitty':dict(iris='#33bbaa',fur=('#ffffff','#fff6e6','#e6cdb8'),blush='#ff99bb'),'bunny':dict(iris='#9fc4f4',fur=('#ffffff','#fdfcff','#d5d0ee'),blush='#f7bcd8'),'chick':dict(iris='#ffffff',fur=('#fffcc8','#ffe75c','#f0b52e'),blush='#ff9a5c')}
def head(s,kind,cx,cy,mood='open'):
    t=PET[kind]; k='#%02x%02x%02x'%s.ink
    if kind=='kitty':
        e1=poly([(cx-8,cy-1),(cx-8,cy-9.5),(cx-2,cy-5)]); e2=poly([(cx+8.5,cy-1),(cx+8.5,cy-9.5),(cx+2.5,cy-5)])
        s.part(e1,('#ffcc88','#ff9944','#dd7722')); s.part(e2,('#aa7766','#885544','#663344')); s.dots([(cx-6,cy-6),(cx-6,cy-5),(cx-5,cy-5)],'#ffbbcc').dots([(cx+6,cy-6),(cx+6,cy-5),(cx+5,cy-5)],'#ffbbcc')
        m=ell(cx,cy,8.4,6.3); s.part(m,t['fur'],dither=False)
        s.fill(m&poly([(cx-9,cy-7),(cx-1.6,cy-7),(cx-3,cy-3.4),(cx-6,cy-1.5),(cx-9,cy-1)]),'#ffaa55'); s.fill(m&poly([(cx+2.6,cy-7),(cx+9,cy-7),(cx+9,cy-1.6),(cx+6,cy-2),(cx+4,cy-3.6)]),'#996655')
        eyes(s,cx,cy,mood,t); s.dots([(cx,cy+1)],'#ff6699'); cheeks(s,cx,cy+3,t['blush'],7)
        s.dots([(cx-2,cy+2),(cx-1,cy+3),(cx,cy+2),(cx+1,cy+3),(cx+2,cy+2)],k)
    if kind=='pup':
        for o in (-1,1):   # floppy ears, one brown and one cream
            r=('#d79a5a','#b0713a','#7c4a22') if o<0 else ('#f2c78c','#dc9e58','#a86c30'); s.part(poly([(cx+o*4+(1 if o>0 else 0),cy-7),(cx+o*9+(1 if o>0 else 0),cy-6),(cx+o*11.5+(1 if o>0 else 0),cy+1),(cx+o*9.5+(1 if o>0 else 0),cy+4.5),(cx+o*7.4+(1 if o>0 else 0),cy+2)]),r,dither=False)
        m=ell(cx,cy,8.2,6.5); s.part(m,t['fur'],dither=False); s.fill(m&(((xx-cx+4.4)/3.7)**2+((yy-cy+1.6)/3.9)**2<1),'#e0a868'); s.fill(m&poly([(cx-9,cy-8),(cx-3,cy-8),(cx-5.4,cy-3.4),(cx-9,cy-1)]),'#b0713a')
        s.fill(ell(cx,cy+2.6,3.4,2.4)&m,'#ffffff'); eyes(s,cx,cy-1,mood,t); s.dots([(cx-1,cy+1),(cx,cy+1),(cx+1,cy+1),(cx,cy+2)],k); cheeks(s,cx,cy+3,t['blush'],7); s.dots([(cx-2,cy+3),(cx-1,cy+4),(cx,cy+3),(cx+1,cy+4),(cx+2,cy+3)],k)
        if mood in ('open','happy','love'): s.dots([(cx,cy+4),(cx,cy+5),(cx+1,cy+5)],'#ff6f8a')
    if kind=='black':
        e1=poly([(cx-8,cy-1),(cx-8,cy-9.5),(cx-2,cy-5)]); e2=poly([(cx+8.5,cy-1),(cx+8.5,cy-9.5),(cx+2.5,cy-5)]); s.part(e1,t['fur'],dither=False); s.part(e2,t['fur'],dither=False); s.dots([(cx-6,cy-6),(cx-6,cy-5),(cx-5,cy-5),(cx+6,cy-6),(cx+6,cy-5),(cx+5,cy-5)],'#ff9cb8')
        m=ell(cx,cy,8.4,6.3); s.part(m,t['fur'],dither=False)
        if mood in ('open','mad','wink'):
            for o in (-1,1):
                if mood=='wink' and o>0: s.dots([(cx+3,cy),(cx+4,cy-1),(cx+5,cy)],'#ffffff'); continue
                x=cx+4 if o>0 else cx-5; s.dots([(x+a,cy+b) for a in (0,1) for b in (-2,-1,0,1)]+[(x-1,cy-1),(x-1,cy),(x+2,cy-1),(x+2,cy)],'#ffb22e').dots([(x+a,cy+b) for a in (0,1) for b in (-1,0)],k).dots([(x,cy-1)],'#ffffff')
                if mood=='mad': s.dots([(x-1,cy-3 if o>0 else cy-4),(x,cy-3),(x+1,cy-3),(x+2,cy-4 if o>0 else cy-3)],'#ffffff')
        elif mood=='panic': eyes(s,cx,cy,mood,t)
        else:
            for x in (cx-4,cx+4):
                if mood=='love': s.stamp(['h.h','hhh','.h.'],x-1,cy-1,{'h':'#ff5f94'})
                elif mood=='cry': s.dots([(x-1,cy-1),(x,cy-1),(x+1,cy-1)],'#ffffff').dots([(x,cy+a) for a in range(0,5)],'#77ccff').dots([(x-1,cy+a) for a in range(0,5)],'#cceeff')
                elif mood=='squeeze': o=1 if x>cx else -1; s.dots([(x+o,cy-1),(x,cy),(x+o,cy+1)],'#ffffff')
                else: s.dots([(x-1,cy),(x,cy-1 if mood=='happy' else cy+1),(x+1,cy)],'#ffffff')
        s.dots([(cx,cy+1)],'#ff8fb0'); cheeks(s,cx,cy+3,t['blush'],7); s.dots([(cx-2,cy+2),(cx-1,cy+3),(cx,cy+2),(cx+1,cy+3),(cx+2,cy+2)],'#c9c2e0')
    if kind=='white':
        for o,e in ((-1,poly([(cx-8,cy-1),(cx-8,cy-9.5),(cx-2,cy-5)])),(1,poly([(cx+8.5,cy-1),(cx+8.5,cy-9.5),(cx+2.5,cy-5)]))): s.part(e,t['fur'],dither=False); s.dots([(cx+o*6,cy-6),(cx+o*6,cy-5),(cx+o*5,cy-5)],'#e8a4b0')
        m=ell(cx,cy,8.4,6.3); s.part(m,t['fur'],dither=False); eyes(s,cx,cy,mood,t); s.dots([(cx,cy+1)],'#d9788a'); cheeks(s,cx,cy+3,t['blush'],7); s.dots([(cx-2,cy+2),(cx-1,cy+3),(cx,cy+2),(cx+1,cy+3),(cx+2,cy+2)],k)
    if kind=='tabby':     # light gray and cream, with stripes
        for o,e in ((-1,poly([(cx-8,cy-1),(cx-8,cy-9.5),(cx-2,cy-5)])),(1,poly([(cx+8.5,cy-1),(cx+8.5,cy-9.5),(cx+2.5,cy-5)]))): s.part(e,t['fur'],dither=False); s.dots([(cx+o*6,cy-6),(cx+o*6,cy-5),(cx+o*5,cy-5)],'#f9c0b4')
        m=ell(cx,cy,8.4,6.3); s.part(m,t['fur'],dither=False); s.fill(m&(ell(cx-4,cy+3.6,4.6,3.4)|ell(cx+4,cy+3.6,4.6,3.4)|ell(cx,cy+1.4,2.2,4)),'#fff2d8'); g='#8d878d'
        s.dots([(cx,cy-6),(cx,cy-5),(cx,cy-4),(cx-3,cy-6),(cx-3,cy-5),(cx+3,cy-6),(cx+3,cy-5),(cx-2,cy-4),(cx+2,cy-4)],g).dots([(cx-8,cy-1),(cx-7,cy-1),(cx-8,cy+1),(cx+8,cy-1),(cx+7,cy-1),(cx+8,cy+1)],g)
        gold(s,cx,cy,mood) if mood in ('open','mad','wink') else eyes(s,cx,cy,mood,t); s.dots([(cx,cy+1)],'#f08a80'); cheeks(s,cx,cy+3,t['blush'],7); s.dots([(cx-2,cy+2),(cx-1,cy+3),(cx,cy+2),(cx+1,cy+3),(cx+2,cy+2)],k)
    if kind=='pop':
        H1=('#fff6bc','#ffd75e','#d8962f'); T=lambda pts: poly([(cx+x,cy+y) for x,y in pts])
        s.part(T([(-6,3),(-10,5),(-8.4,0),(-12.4,-1),(-9,-4),(-12,-8),(-7.4,-7.6),(-8,-12),(-4,-9.4),(-2,-13.4),(.6,-9.8),(4,-13),(4.8,-9),(9,-11),(8.4,-7),(12.4,-7),(9.6,-3.4),(12.6,0),(8.8,.6),(10.6,5),(6.4,3)]),H1,dither=False)
        s.part(ell(cx-8.4,cy+.8,1.8,2.2),t['fur'],dither=False); s.part(ell(cx+8.6,cy+.8,1.8,2.2),t['fur'],dither=False); m=ell(cx,cy+.6,8,6.4); s.part(m,t['fur'],dither=False)
        eyes(s,cx,cy+1,mood,t); cheeks(s,cx,cy+4,t['blush'],6)
        s.dots([(cx-2,cy+4),(cx+2,cy+4),(cx-1,cy+5),(cx,cy+5),(cx+1,cy+5)],k)
        if mood in ('open','happy','love','wink'): s.dots([(cx-1,cy+4),(cx,cy+4),(cx+1,cy+4)],'#ff7f9e')
        f=T([(-8.6,1),(-8.8,-4),(-6,-7.6),(0,-9),(6,-7.6),(9,-4),(8.8,1),(6.6,-2.6),(5,-1.2),(3.4,-4),(1.2,-1.6),(-.6,-4.4),(-3,-1.4),(-4.6,-3.6),(-6.8,-.4)]); s.fill(f,H1[1]); s.fill(f&~sh(f,1,1),H1[0]); e=f&~sh(f,0,-1); s.fill(e,'#8a5520'); s.line(cx-3,cy-8,cx-5,cy-4,H1[0]); s.line(cx+2,cy-9,cx+4,cy-5,H1[0]); s.line(cx,cy-9,cx,cy-6,'#fffbe0')
        s.part(ell(cx+9.4,cy+1.4,1.6,1.8),('#eafdff','#7fdcee','#3a9ab8'),dither=False); s.line(cx+11,cy-1,cx+12,cy-4,'#6f8ba0'); s.fill(rect(cx+12,cy-6,2,2),'#ff5fb4')
    if kind=='bear':
        for o in (-1,1): X=cx+o*6.4; s.part(ell(X,cy-5.4,3.1,3),t['fur'],dither=False); s.fill(ell(X,cy-5.2,1.6,1.5),'#f0c8a0')
        m=ell(cx,cy,8.8,6.6); s.part(m,t['fur'],dither=False); s.dots([(cx,cy-6),(cx,cy-4)],'#a56c40'); s.fill(m&ell(cx,cy+3.2,4.2,3.2),'#ffe9cc')
        eyes(s,cx,cy-1,mood,t); s.dots([(cx-1,cy+1),(cx,cy+1),(cx+1,cy+1),(cx,cy+2)],k); cheeks(s,cx,cy+3,t['blush'],7); s.dots([(cx-2,cy+3),(cx-1,cy+4),(cx,cy+3),(cx+1,cy+4),(cx+2,cy+3)],k)
    if kind=='peng':
        m=ell(cx,cy-.6,8.6,7.2); s.part(m,t['fur'],dither=False); s.fill(ell(cx-3.6,cy+1.2,4.2,4.6)|ell(cx+3.6,cy+1.2,4.2,4.6)|ell(cx,cy+3,5.4,3.2),'#ffffff')
        eyes(s,cx,cy,mood,t); cheeks(s,cx,cy+3,t['blush'],6); s.dots([(cx-1,cy+1),(cx,cy+1),(cx+1,cy+1)],'#ffb84a').dots([(cx,cy+2)],'#e88a28'); s.dots([(cx-2,cy+1),(cx+2,cy+1),(cx-1,cy+2),(cx+1,cy+2),(cx-1,cy),(cx,cy),(cx+1,cy),(cx,cy+3)],k)
    if kind=='ham':
        for o in (-1,1): X=cx+o*6+(.5 if o>0 else 0); s.part(ell(X,cy-5.4,3,2.8),t['fur'],dither=False); s.dots([(round(X),cy-6),(round(X),cy-5),(round(X)-o,cy-5)],'#ffb0a8')
        m=ell(cx,cy,9,6.6); s.part(m,t['fur'],dither=False); s.fill(m&(ell(cx-4.6,cy+3,5,4)|ell(cx+4.6,cy+3,5,4)|ell(cx,cy,1.8,6.6)),'#ffffff'); s.fill(m&(yy>cy+5)&(abs(xx-cx)>2),t['fur'][0])
        eyes(s,cx,cy-1,mood,t); s.dots([(cx,cy+1)],'#e0707a'); cheeks(s,cx,cy+2,t['blush'],8); s.dots([(cx-1,cy+2),(cx,cy+3),(cx+1,cy+2)],k)
        if mood in ('open','happy','love','wink'): s.dots([(cx-1,cy+3),(cx+1,cy+3)],k).dots([(cx,cy+4)],'#ffffff')
    if kind=='frog':
        for o in (-1,1): s.part(ell(cx+o*5+(0 if o<0 else 0),cy-4.6,3.6,3.5),t['fur'],dither=False)
        m=ell(cx,cy+.4,9.4,6); s.part(m,t['fur'],dither=False); s.fill((ell(cx-5,cy-4,2.7,3.2)|ell(cx+5,cy-4,2.7,3.2))&(yy<cy-1),t['fur'][1]); s.fill(m&ell(cx,cy+5,7,3),'#eafbc4')
        if mood=='open' or mood=='mad' or mood=='wink' or mood=='panic':
            for o in (-1,1): s.fill(ell(cx+o*5,cy-4.4,2.5,2.5),W_)
        eyes(s,cx,cy-4,mood,t,5 if mood not in ('open','mad') else 5); cheeks(s,cx,cy+1,t['blush'],8); s.dots([(x,cy+2) for x in range(cx-3,cx+4)]+[(cx-4,cy+1),(cx+4,cy+1)],k)
        if mood in ('happy','love','open'): s.dots([(cx-1,cy+3),(cx,cy+3),(cx+1,cy+3)],'#ff7f96')
    if kind=='bunny':
        for o in (-1,1): 
            e=poly([(cx+o*2.2,cy-4),(cx+o*2.6,cy-10),(cx+o*4.6,cy-12),(cx+o*6.8,cy-10),(cx+o*6.8,cy-4)]) if o<0 else poly([(cx+1.8,cy-4),(cx+2.2,cy-10),(cx+4.2,cy-12),(cx+6.4,cy-10),(cx+6.4,cy-4)])
            s.part(e,t['fur'],dither=False); s.line(cx+o*4+(0 if o>0 else 0),cy-9,cx+o*4,cy-6,'#f6c6de')
        m=ell(cx,cy,8.4,6.1); s.part(m,t['fur'],dither=False); eyes(s,cx,cy,mood,t); s.dots([(cx,cy+1)],'#e58fb8'); cheeks(s,cx,cy+3,t['blush'],7); s.dots([(cx-1,cy+3),(cx,cy+2),(cx+1,cy+3)],k)
    if kind=='chick':
        s.dots([(cx,cy-9),(cx,cy-8),(cx,cy-7)],'#3f7a34'); s.dots([(cx-1,cy-10),(cx-2,cy-11),(cx-3,cy-11),(cx-4,cy-10),(cx-3,cy-9),(cx-2,cy-9)],k); s.dots([(cx-3,cy-10),(cx-2,cy-10)],'#8fdb58'); s.dots([(cx+1,cy-10),(cx+2,cy-11),(cx+3,cy-11),(cx+4,cy-10),(cx+3,cy-9),(cx+2,cy-9)],k); s.dots([(cx+3,cy-10),(cx+2,cy-10)],'#c6f58c')
        m=ell(cx,cy,8,6.4); s.part(m,t['fur']); eyes(s,cx,cy-1,mood,dict(t,iris='#7a5a2a'),4); cheeks(s,cx,cy+2,t['blush'],6)
        s.dots([(cx-1,cy+1),(cx,cy+1),(cx+1,cy+1)],'#ff9933').dots([(cx,cy+2)],'#dd6622').dots([(cx-2,cy+1),(cx+2,cy+1),(cx-1,cy+2),(cx+1,cy+2),(cx-1,cy),(cx,cy),(cx+1,cy),(cx,cy+3)],k)
def mark(s,mood,cx,cy):
    if mood=='mad': s.stamp(['.r.r.','rr.rr','.....','rr.rr','.r.r.'],cx+8,cy-6,{'r':'#ee3355'})
    if mood=='panic': s.stamp(['.k.','kbk','kbk','.k.'],cx-11,cy-5,{'k':'#%02x%02x%02x'%s.ink,'b':'#88ddff'})
    if mood=='sleep': s.stamp(['zzzz','..z.','.z..','zzzz'],cx+9,cy-10,{'z':'#%02x%02x%02x'%s.ink})
def paw(s,kind,x,y):
    t=PET[kind]; r=t['fur'] if kind!='chick' else ('#fffcc8','#ffdc4a','#eaa42a'); s.part(rect(x,y,3,3),r,dither=False)
def body(s,kind,cx,cy):
    if kind=='pop':      # crop top, bare middle, shiny pants, white shoes
        s.part(rect(cx-4,cy+1,8,3),('#eafdff','#9fecf8','#4bb2cc'),dither=False); s.part(rect(cx-5,cy+3,4,3),('#ffffff','#f4faff','#c4d8e8'),dither=False); s.part(rect(cx+2,cy+3,4,3),('#ffffff','#f4faff','#c4d8e8'),dither=False); s.part(rect(cx-4,cy-1,8,2),PET['pop']['fur'],dither=False); s.part(poly([(cx-5.6,cy-6),(cx+5.6,cy-6),(cx+4.6,cy-1),(cx-4.6,cy-1)]),('#ffffff','#f8fcff','#cfe0ee'),dither=False); s.fill(rect(cx-4,cy-2,9,1),'#ff74c4'); s.dots([(cx,cy-4),(cx-1,cy-4),(cx+1,cy-4),(cx,cy-5),(cx,cy-3)],'#ff74c4'); return
    t=PET[kind]; s.part(ell(cx,cy,5.6,4.6),t['fur']); f=('#ffcc88','#ff9944','#dd7722') if kind in ('chick','peng') else t['fur']; s.fill(ell(cx,cy+.6,3.4,3.4),{'peng':'#ffffff','bear':'#f3d3ae','tabby':'#fff2d8','ham':'#ffffff','frog':'#eafbc4'}.get(kind,t['fur'][1])); s.part(rect(cx-5,cy+3,4,2),f,dither=False); s.part(rect(cx+2,cy+3,4,2),f,dither=False)
def extra(s,kind,cx,cy,front):
    if kind=='bunny' and not front:   # little feather wings
        for o in (-1,1):
            s.part(poly([(cx+o*6,cy+3),(cx+o*12,cy-3),(cx+o*13.5,cy-1),(cx+o*12.4,cy+3),(cx+o*10,cy+6),(cx+o*6,cy+7)]),('#ffffff','#f6f8ff','#c9cdf0'),dither=False)
def view(s,P):      # a painted place: sky, sun, a mountain with snow on top and a green hill
    s.part(rect(1,0,30,24),P['paper'],dither=False); m=rect(3,2,26,20); s.fill(m,P['a']); s.part(ell(8,6.6,2.8,2.8),P['star'],dither=False)
    a=poly([(9,24),(20.5,3.6),(32,24)])&m; s.part(a,P['inkc'],dither=False); s.fill(a&(yy<9+((xx+O)%4<2)),W_); s.part((ell(26,24.4,10,7.6)|ell(4,25.6,10,8))&m,P['mint'],dither=False)
def couple(n,mood,th='duo'):
    P=TH[th]; MATE=PAIR[th]; k=P['ink']; s=Spr(k)
    def two(y,m1,m2,gap=8): head(s,MATE,16+gap,y+1,m2); head(s,'black',16-gap,y,m1)
    if n=='heart':
        two(8,'love','happy'); s.part(ell(10.6,20.6,6,5.2)|ell(21.4,20.6,6,5.2)|poly([(4.8,22),(27.2,22),(16,33)])|rect(11,20,10,5),P['heart']); s.fill(rect(7,19,3,1),W_); s.fill(rect(6,20,1,2),W_); paw(s,'black',3,20); paw(s,MATE,26,20)
    if n=='bubble':
        s.part(ell(16,5.4,13,5.8)|poly([(13,9),(19,9),(16,13.4)]),P['glass']); s.stamp(['.kk.kk.','kppkppk','kpppppk','.kpppk.','..kpk..','...k...'],13,2,{'k':k,'p':P['heart'][1]}); two(22,'happy','happy'); paw(s,'black',5,28); paw(s,'black',11,28); paw(s,MATE,19,29); paw(s,MATE,25,29)
    if n=='house':
        s.part(rect(25,-1,4,8),P['pink'],dither=False); s.part(rect(1,14,30,18),P['wall'],dither=False); s.part(poly([(-3,15.5),(16,-3),(35,15.5)]),P['roof']); body(s,MATE,23,28); body(s,'black',8,28); two(19,'sleep','sleep')
    if n=='panels':
        s.part(rect(2,0,28,33),P['paper'],dither=False)
        for (x,y,w,h,c) in ((4,2,11,9,P['a']),(17,2,11,9,P['b']),(4,13,24,18,P['c'])): s.fill(rect(x,y,w,h),k); s.fill(rect(x+1,y+1,w-2,h-2),c)
        two(21,'open','happy',7); paw(s,'black',4,28); paw(s,'black',11,28); paw(s,MATE,19,29); paw(s,MATE,26,29)
    if n=='scene':
        view(s,P); two(21,'happy','open',8); paw(s,'black',4,28); paw(s,'black',10,28); paw(s,MATE,20,29); paw(s,MATE,26,29)
    if n=='kneaded':
        two(11,'squeeze','happy'); s.part(ell(9,24,8.6,6.6)|ell(23,24,9.4,6.8)|ell(16,21.5,9,5.4),P['gray']); s.line(12,24,14,26); s.line(20,23,22,22); s.fill(rect(6,20,3,1),W_); s.fill(rect(5,21,1,2),W_); paw(s,'black',5,16); paw(s,'black',11,16); paw(s,MATE,19,17); paw(s,MATE,25,17)
    if n=='mascot_book':
        t=make('mascot_book',th+'_w'); m=t.a.copy(); two(8,'open','love',8); u=Spr(k); u.a=m; keep=(yy>=15)&(m[...,3]>0); s.a[keep]=m[keep]
    return s
TH['tutu']=dict(TH['duo']); PAIR={'duo':'white','tutu':'tabby'}
TH['duo_w']=dict(TH['duo'],pet='white'); TH['tutu_w']=dict(TH['duo'],pet='tabby')
def make(n,th,mood='open',bob=0):
    if th in PAIR:      # one cat or the other, and both of them wherever there is room for two
        TH[th]['pet']=PAIR[th] if n in ('pencil','bubble','tone','ruler','brush','star','bottle') else 'black'
        if n in ('heart','house','bubble','mascot_book','panels','kneaded','scene'): return couple(n,mood,th)
    P=TH[th]; pet=P['pet']; s=Spr(P['ink']); k=P['ink']; b=-bob
    def hd(cx,cy,m=mood,wings=True):
        if wings: extra(s,pet,cx,cy+b,False)
        head(s,pet,cx,cy+b,m); extra(s,pet,cx,cy+b,True); mark(s,m,cx,cy+b)
    lo=1 if pet=='bunny' else 0
    if n=='thumbs':
        hd(15,11+lo); s.part(rect(6,16,20,15),P['paper']); 
        for (x,y,w,h,c) in ((8,18,7,5,P['a']),(17,18,7,5,P['b']),(8,25,16,4,P['c'])): s.fill(rect(x-0,y,w,h),k); s.fill(rect(x+1,y+1,w-2,h-2),c)
        paw(s,pet,8,14); paw(s,pet,21,14)
    if n=='pencil':
        s.part(rect(10,27,4,3),PET[pet]['fur'] if pet not in ('chick','peng') else P['gold'],dither=False); s.part(rect(17,27,4,3),PET[pet]['fur'] if pet not in ('chick','peng') else P['gold'],dither=False)
        hd(15,11+lo); s.part(rect(1,19,5,8),P['pink'],dither=False); s.part(rect(5,19,3,8),P['metal'],dither=False); s.part(poly([(24,18.5),(24,26.6),(31.4,22.6)]),P['wood'],dither=False); s.fill(poly([(28.6,20.9),(28.6,24.4),(31.6,22.6)]),P['lead']); s.part(rect(8,19,16,8),P['yellow'],dither=False); s.fill(rect(9,21,15,1),P['yellow'][0]); s.fill(rect(9,24,15,1),P['yellow'][2]); paw(s,pet,9,17); paw(s,pet,19,17)
    if n=='nib':
        body(s,pet,10,26); hd(10,18+lo); s.part(poly([(20,2.5),(29,2.5),(30.4,13),(25,30.6),(24,30.6),(18.6,13)]),P['metal']); s.fill(rect(20,3,10,3),P['gold'][1]); s.line(20,6,29,6); s.fill(ell(24.5,14.5,1.6,1.6),k); s.line(24,17,24,29); s.stamp(['.k.','kbk','kbk','.k.'],28,26,{'k':k,'b':P['inkc'][1]}); paw(s,pet,16,22)
    if n=='bubble':
        s.part(ell(17,6.4,13,6.2)|poly([(11,10),(17,10),(9,15.4)]),P['glass']); s.stamp(['.kk.kk.','kppkppk','kpppppk','.kpppk.','..kpk..','...k...'],14,3,{'k':k,'p':P['heart'][1]}); hd(12,22+lo); paw(s,pet,7,28); paw(s,pet,15,28)
    if n=='tone':
        hd(15,11+lo); s.part(rect(6,16,20,15),P['paper'],dither=False)
        for j,y in enumerate(range(18,30,3)):
            for x in range(8,25,3): 
                r=(x-8)//5+ (1 if j>1 else 0); s.dots([(x,y)]+([(x+1,y)] if r>0 else [])+([(x,y+1),(x+1,y+1)] if r>1 else []),k)
        s.part(poly([(20,31),(26,25),(26,31)]),('#ffffff',P['paper'][2],P['paper'][2]),dither=False); s.a[(xx+yy>=52)&(xx>=21)&(yy>=26)&(xx<=27)&(yy<=31)]=0; s.line(20,31,26,25); paw(s,pet,8,14); paw(s,pet,21,14)
    if n=='script':
        hd(16,11+lo); s.part(rect(7,16,19,15),P['paper'],dither=False); 
        for y in (19,22,25,28): s.fill(rect(11,y,12 if y<28 else 7,1),P['dot'])
        for y in (18,21,24,27): s.dots([(5,y),(6,y),(7,y),(8,y)],k); s.dots([(9,y)],k)
        paw(s,pet,10,14); paw(s,pet,21,14)
    if n=='ruler':
        s.part(rect(10,27,4,3),PET[pet]['fur'] if pet not in ('chick','peng') else P['gold'],dither=False); s.part(rect(17,27,4,3),PET[pet]['fur'] if pet not in ('chick','peng') else P['gold'],dither=False)
        hd(15,11+lo); s.part(rect(1,19,30,8),P['mint'],dither=False)
        for i,x in enumerate(range(3,30,3)): s.fill(rect(x,19,1,4 if i%2==0 else 2),k)
        paw(s,pet,9,17); paw(s,pet,20,17)
    if n=='eraser':
        hd(14,10+lo); s.part(poly([(3,20),(7,16),(30,16),(26,20)]),(None,P['sleeve'][0],None)); s.part(rect(3,20,23,10),P['sleeve'],dither=False); s.fill(rect(8,20,3,10),W_); s.fill(rect(17,20,9,10),P['pink'][1]); s.fill(rect(17,29,9,1),P['pink'][2]); s.line(17,20,17,29); s.fill(poly([(17,20),(21,16),(30,16),(26,20)])&(yy<20),P['pink'][0]); s.part(poly([(26,20),(30,16),(30,26),(26,30)]),(None,P['pink'][2],None)); paw(s,pet,8,14); paw(s,pet,18,14)
    if n=='brush':
        body(s,pet,10,26); hd(10,18+lo); s.part(poly([(22,13),(28,13),(26,31),(24,31)]),P['wood'],dither=False); s.part(rect(22,10,6,4),P['gold'],dither=False); s.part(poly([(21.6,9.6),(22,5),(26,-.6),(28,5),(28.4,9.6)]),P['inkc']); paw(s,pet,18,22)
    if n=='kneaded':
        hd(15,12+lo); s.part(ell(9,24,7.6,6.4)|ell(21,24,9.2,6.6)|ell(15,21.5,8,5),P['gray']); s.line(12,24,14,26); s.line(19,23,21,22); s.fill(rect(6,20,3,1),W_); s.fill(rect(5,21,1,2),W_); paw(s,pet,9,17); paw(s,pet,20,17)
    if n=='star':      # hanging on to a shooting star, sparkles behind
        body(s,pet,19,20); extra(s,pet,18,10+lo+b,False) if pet=='bunny' else None; s.part(star(10.4,21.6,10.6,5,5,-98),P['star']); s.fill(rect(6,19,2,2),W_); hd(18,10+lo,mood,False); paw(s,pet,10,15); paw(s,pet,17,18)
        def tw(x,y,r,c):
            for i in range(-r-1,r+2):
                for j in range(-r-1,r+2):
                    if (abs(i)<=1 and abs(j)<=r+1 or abs(j)<=1 and abs(i)<=r+1) and abs(i)+abs(j)<=r+1: s.dots([(x+i,y+j)],k)
            for i in range(-r,r+1): s.dots([(x+i,y),(x,y+i)],c)
            s.dots([(x,y)],W_)
        tw(26,22,2,P['star'][1]); tw(21,28,1,P['heart'][1]); tw(29,28,1,P['a']); s.dots([(25,27),(30,18),(24,30),(31,24)],P['star'][1]); s.dots([(3,8),(2,9),(3,9),(4,9),(3,10),(7,3)],P['star'][1])
    if n=='heart':     # a hug
        extra(s,pet,15,11+lo+b,False) if pet=='bunny' else None; body(s,pet,15,25); hd(15,10+lo,mood,False)
        s.part(ell(10.6,19.6,5.8,5)|ell(20.4,19.6,5.8,5)|poly([(5,21),(26,21),(15.5,31.6)])|rect(11,19,9,5),P['heart']); s.a[(yy<17)&(xx>14)&(xx<17)&(yy>15)&(s.a[...,0]==int(P['heart'][1][1:3],16))]=(*hexc(k),255); s.fill(rect(7,18,3,1),W_); s.fill(rect(6,19,1,2),W_); paw(s,pet,4,20); paw(s,pet,24,20)
    if n=='clock':
        body(s,pet,9,26); s.part(ell(14.5,8,3.4,3.4),P['gold']); s.part(ell(26,8,3.4,3.4),P['gold']); s.part(rect(14,27,3,3),P['gold'],dither=False); s.part(rect(24,27,3,3),P['gold'],dither=False); s.part(ell(20.3,18,9.6,9.6),P['pink']); s.part(ell(20.3,18,6.6,6.6),('#ffffff','#ffffff',P['glass'][2]),dither=False); s.line(20,18,20,14); s.line(20,18,23,20); hd(9,18+lo)
    if n=='bottle':
        body(s,pet,9,26); hd(9,18+lo); s.part(rect(18,8,9,5),P['gold'],dither=False); s.part(rect(20,13,5,3),P['glass'],dither=False); s.part(poly([(15,16.5),(30,16.5),(30.6,30.6),(14,30.6)]),P['glass'],dither=False); s.fill(rect(15,21,15,9),P['inkc'][1]); s.fill(rect(15,21,15,1),P['inkc'][0]); s.fill(rect(28,22,2,8),P['inkc'][2]); s.fill(rect(16,18,2,8),W_); paw(s,pet,14,23)
    if n=='gear':      # leaning in with both paws to turn it counterclockwise, and it will not budge
        X0,Y0=11.,22.6; f=PET[pet]['fur']; an=np.degrees(np.arctan2(yy-Y0,xx-X0)); rr=np.hypot(xx-X0,yy-Y0); g=rr<6
        for a in range(0,360,45):
            c,d=np.cos(np.radians(a+8)),np.sin(np.radians(a+8)); g|=(abs((xx-X0)*-d+(yy-Y0)*c)<2)&((xx-X0)*c+(yy-Y0)*d>0)&((xx-X0)*c+(yy-Y0)*d<8.8)
        extra(s,pet,23,9+lo,False)
        if pet=='pop':
            for x in (21,28): s.part(rect(x,28,4,3),('#ffffff','#f4faff','#c4d8e8'),dither=False)
            s.part(poly([(20.6,22),(28.6,20.4),(32.4,28),(21,28)]),('#eafdff','#9fecf8','#4bb2cc'),dither=False); s.part(poly([(19,19),(27.6,18),(29.4,22),(20.6,23)]),f,dither=False); s.part(poly([(16.6,13),(26,12),(28.6,19),(19,20.4)]),('#ffffff','#f8fcff','#cfe0ee'),dither=False)
        else:
            q={'peng':('#ffcc88','#ff9944','#dd7722')}.get(pet,f)
            for x in (21,28): s.part(rect(x,28,4,3),q,dither=False)
            s.part(poly([(16.6,13),(26,12),(32.4,24),(31.4,28.4),(21.6,28.4),(20.4,22)]),f)
        s.part(g&~(rr<2.6),P['sleeve']); s.a[rr<2.1]=0; s.fill((rr<3.1)&~(rr<2.1),k)
        s.part(poly([(12,12),(20,13.4),(20,17),(12,15.6)]),f,dither=False); s.part(rect(10,11,3,4),f,dither=False); head(s,pet,21,8+lo,'squeeze'); extra(s,pet,21,8+lo,True)
        s.part(poly([(17,16.6),(23,16),(23,20),(17,20)]),f,dither=False); s.part(rect(16,16,3,4),f,dither=False)
        tip=lambda t,r: (X0+r*np.cos(np.radians(t)),Y0+r*np.sin(np.radians(t))); s.part(((rr>11.3)&(rr<13.1)&(an>-152)&(an<-108))|poly([tip(-149,8.9),tip(-149,16),tip(-176,12.2)]),(None,P['heart'][1],None),dither=False)
        s.stamp(['..k.','.kbk','kbbk','kbbk','.kk.'],30,2,{'k':k,'b':'#8fdcff'})
    if n=='house':     # sitting out front
        s.part(rect(23,1,4,8),P['pink'],dither=False); s.part(rect(3,14,26,17),P['wall'],dither=False); s.part(poly([(-1,15.5),(15.8,-1),(32.6,15.5)]),P['roof']); s.fill(rect(5,17,5,6),k); s.fill(rect(6,18,3,4),P['sky']); s.fill(rect(23,17,5,6),k); s.fill(rect(24,18,3,4),P['sky']); body(s,pet,15,27); hd(15,20+lo,mood,False)
    if n=='panels':    # climbing out of the last panel
        s.part(rect(3,1,26,30),P['paper'],dither=False)
        for (x,y,w,h,c) in ((5,3,10,9,P['a']),(17,3,10,9,P['b']),(5,14,22,15,P['c'])): s.fill(rect(x,y,w,h),k); s.fill(rect(x+1,y+1,w-2,h-2),c)
        head(s,pet,15,20+lo+b,mood); extra(s,pet,15,20+lo+b,True); paw(s,pet,8,26); paw(s,pet,20,26)
    if n=='sync':      # two arrows going around and around
        loop(s,15.5,16,13,2.6,P['sleeve'],P['heart']); head(s,pet,15,18+(2 if pet in ('bunny','pop') else 0)+b,mood)
    if n=='booklet':   # holding the cover open, with the insert showing and a story page behind it
        hd(17,10+lo); s.part(rect(12,16,16,15),P['paper'],dither=False)
        for (x,y,w,h,c) in ((19,18,7,4,P['a']),(19,24,7,5,P['c'])): s.fill(rect(x,y,w,h),k); s.fill(rect(x+1,y+1,w-2,h-2),c)
        s.part(rect(11,17,6,13),P['yellow'],dither=False); s.part(poly([(13,16),(2,12.6),(2,28),(13,31.6)]),P['pink'],dither=False); s.part(star(7.4,21.6,3.6,1.6),(None,W_,None),dither=False); paw(s,pet,11,14); paw(s,pet,23,14)
    if n=='scene':     # standing in front of a painted place
        view(s,P); body(s,pet,10,27); hd(10,19+lo)
    if n=='mascot_book':   # reading a floppy
        body(s,pet,15,28); hd(15,10+lo); A,B,Y=P['sleeve'][1],P['pink'][1],P['yellow'][1]; top=lambda u: 20-4.2*np.sin(u*2.55)
        def page(o,dy,col,line=True):
            m=np.zeros((H,W),bool)
            for x in range(0,16):
                u=(15-x)/15; X=x if o==0 else 31-x; y0=top(u)+dy; y1=y0+11.4+1.4*u**2.2; m|=(xx==X)&(yy>=round(y0))&(yy<=round(y1))
            s.part(m,(None,col,None),dither=False,line=line)
        for o in (0,1): page(o,1.2,P['paper'][2])
        for o in (0,1): page(o,0,W_)
        def blk(o,x0,x1,j0,j1,c):
            for x in range(x0,x1+1):
                y=round(top((15-x)/15))+1; X=x if o==0 else 31-x
                for j in range(j0,j1+1): s.dots([(X,y+j)],c)
        blk(0,1,13,0,3,A); blk(0,1,6,5,9,Y); blk(0,8,13,5,9,B); blk(0,3,6,1,2,W_); blk(0,4,5,1,1,k); blk(0,3,3,6,8,k); blk(0,4,4,7,8,k); blk(0,10,11,7,7,W_)
        blk(1,1,6,0,4,B); blk(1,8,13,0,4,Y); blk(1,1,13,6,9,A); blk(1,9,11,7,8,W_); blk(1,10,10,7,7,k); blk(1,3,4,1,3,W_); blk(1,4,5,7,8,k)
        s.fill(rect(15,20,2,12),P['paper'][2]); s.fill(rect(15,20,1,12),k); s.dots([(15,23),(16,23),(15,28),(16,28)],P['metal'][2]); paw(s,pet,-2,22); paw(s,pet,31,22)
    return s
MOOD={'thumbs':'open','pencil':'mad','nib':'wink','bubble':'happy','tone':'sleep','script':'panic','ruler':'squeeze','eraser':'cry','brush':'happy','kneaded':'squeeze','star':'happy','heart':'love','clock':'panic','bottle':'open','gear':'squeeze','house':'sleep','panels':'open','mascot_book':'open','scene':'happy','sync':'happy','booklet':'open'}
SETS=('g','tab','g3b','g3','g2','ham','bear','peng','frog','tutu','duo','pop')
if __name__=='__main__':
    for th,bg in zip(SETS,('#fff0fa','#eef4f6','#e6f4d8','#d8f0ff','#e6dcff','#fff0d8','#e4f8dc','#d8f0ff')): sheet([make(n,th,MOOD[n]) for n in NAMES],18,4,bg).save(f'pets_{th}.png')
