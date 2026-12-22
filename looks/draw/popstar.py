# The pop star, about 190 pixels tall like a doll maker's doll. python3 popstar.py
# Every number for his body is a spot on Zach's pose picture (792 by 1356), 7 of its units to a pixel, so his joints sit where that body's do.
# His head is bigger than that body's, so the arm with the microphone turns out from the shoulder to make room instead of getting shorter.
import random,sys
from doll import *
W,H=112,206; U=7.; OX,OY=54,-122
SKIN=['#e3b07c','#efc79b','#f6d9bd','#fbe6d5','#fff4ea']; SKL,SKI='#a87f58','#cf9f73'; SK=(SKIN,SKL,SKI)
AQ=(['#4fb4cf','#7fd3e6','#a4e6f2','#c6f5fb','#f2ffff'],'#2b7d98','#4aa3bd')
WH=(['#a9bfd6','#cbdbea','#e6eff8','#ffffff','#ffffff'],'#7c94b0','#a3b9cf')
PK=(['#c9418f','#e566ad','#f58fca','#ffb5de','#ffe0f2'],'#8f2a69','#b94589')
DN=(['#4a73b3','#6d97d3','#8fb6e8','#aecdf4','#e0eefe'],'#34558d','#55799f')
VT=(['#5a3da4','#7656c6','#9676de','#b196ee','#dccffc'],'#41297f','#6647ab')
GO=(['#d08322','#efa92e','#ffc93f','#ffe06a','#fff6b8'],'#9a5f16','#b97a22')
PP=(['#ee86c4','#fba6d8','#ffc4e6','#ffdcf1','#fff3fa'],'#a83a80','#d066a5')
TE=(['#1d9c7c','#4fcfa8','#8ff0d2','#c8ffee','#eafff8'],'#1d7a62','#1d9c7c')
SI=(['#7f95a8','#a9bccb','#ccdae4','#eaf2f7','#ffffff'],'#5f7587','#8197a8')
# ---------- his body, joint by joint
torso=[(376,240),(374,262),(366,282),(344,293),(318,299),(303,307),(294,340),(292,376),(300,420),(303,468),(298,506),(281,545),(262,582),(250,620),(246,664),(300,690),(348,690),(410,690),(462,690),(456,640),(452,600),(446,545),(443,492),(450,452),(466,408),(478,384),(488,350),(486,318),(470,300),(448,293),(434,278),(430,262),(430,240)]
uarm=turn([(452,300),(500,300),(560,304),(604,309),(642,319),(664,333),(656,350),(625,361),(580,367),(520,367),(490,376),(474,388),(458,360)],(466,322),18)
fore=turn([(664,336),(652,306),(636,275),(610,238),(582,205),(562,180),(548,160),(520,176),(530,198),(545,217),(560,250),(575,282),(588,309),(606,340),(640,354)],(650,338),11.5,1.,(646,398))
ruarm=[(330,302),(304,304),(270,328),(238,355),(222,372),(230,398),(258,404),(282,390),(300,374),(318,340)]
rfore=[(204,372),(214,358),(236,354),(258,364),(268,384),(262,404),(240,418),(214,419),(202,406)]
P={'L':SKL,'l':SKI,'0':SKIN[0],'1':SKIN[1],'2':SKIN[2],'3':SKIN[3],'4':SKIN[4],'k':'#0d0a12','b':'#4a2a14','c':'#8a5a30','d':'#c79a66','A':'#0b3a52','B':'#14789a','C':'#2fb0c8','D':'#7be6e8','F':'#d6fffb','w':'#ffffff','e':'#dfe9f1','n':'#b07a48','m':'#d8ab7c',
   'R':'#8e2440','P':'#e58a9c','r':'#6b1430','t':'#f08aa0','h':'#fff9f2','s':'#dba878','q':'#fcc3c4','Q':'#f9a9b2',
   'y':'#ffe06a','Y':'#ffc93f','g':'#efa92e','G':'#9a5f16','p':'#ffb5de','o':'#f58fca','O':'#e566ad','X':'#8f2a69','x':'#ffe0f2','u':'#a4e6f2','U':'#7fd3e6','V':'#2b7d98','i':'#8ff0d2','j':'#4fcfa8','J':'#1d7a62','v':'#b196ee','T':'#7656c6','Z':'#41297f','S':'#a9bccb','W':'#5f7587','z':'#eaf2f7','K':'#231d33','f':'#4d4664','E':'#6d6488','H':'#8b838c','I':'#d6d1d2','M':'#fff2da','N':'#5d555c','a':'#ffae2a'}
PALM=("......LLLLLL......","...LLL444433LL....",".LL44433333333LL..","Li43322222333332L.","LLLLLLL1443333332L","......L14444333332L"[:18],".....L144433333321L"[:18],"....L1443333332321L"[:18],"..LL33333333332221L"[:18],".L443222333333221L","Lp33LLL122333221L.","LLLL433LL12232221L"[:17]+".",".Ly433L4LL1232L1L.","..LLLL433L43L21L..",".....Lp33L43LLL...","......LLLLi3L.....",".........LLL......")
STAR=("....G....","...GyG...","...GyG...","GGGGyYGGG","GyyyyYYgG",".GyyYYgG.","..GyYYG..",".GyYGYgG.",".GYG.GgG.",".GG...GG.")
STARP=tuple(r.translate(str.maketrans("GyYg","XxpO")) for r in STAR)
WINGR=(".......JJJJJ...","....JJJFFuuuJ..","..JJFFuuuuUJ...",".JFFuuuUUJJJ...","JFuuUUJJFuuUJ..","JuUUJFuuUUJ....",".JJJuUUJJJ.....","...JJJJ........")
WINGL=(".JJJ....","JFuuJ...",".JuuuJ..","..JUuuJ.",".JuUUuuJ","..JJUUUJ","....JJJ.")
HEART=(".XXX.XXX.","XxpOXopOX","XxppoooOX","XppooooOX",".XpoooOX.","..XooOX..","...XOX...","....X....")
CATB=("K.........K","KK.......KK","KEK.....KfK","KEEKKKKKffK","KEffffffffK","KfakfffakfK","KfaafffaafK","KffffoffffK",".KffffffffK"[:11],"..KKKKKKK..")
CATG=("N.........N","NN.......NN","NIN.....NHN","NIINNNNNIHN","NIHIHHHIHIN","NIakIIIakIN","NMaaMMMaaMN","NMMMMoMMMMN",".NMMMMMMMN.","..NNNNNNN..")
PLANET=("....ZZZZ....","...ZvvTTZ...","..ZvwvvTTZZZ","..ZvvvvTTpoZ","ZZZvvvppoZZ.","ZxppppooZ...",".ZZZvvTTZ...","....ZZZZ....")
BUBBLE=(".JJJJJJJJ.","JFiiiiiijJ","JFioXiXojJ"[:10],"JiioppoijJ","JiiiooijjJ","JijjjjjjjJ",".JJjJJJJJ.","..JJ......")
def star(x,y,R,r=None,rot=-90): r=r or R*.5; return [(x+(R if k%2==0 else r)*math.cos(math.radians(rot+k*36)),y+(R if k%2==0 else r)*math.sin(math.radians(rot+k*36))) for k in range(10)]
def heart(x,y,s): return [(x,y+s*.95,1),(x-s*.8,y+s*.2),(x-s*1.02,y-s*.35),(x-s*.55,y-s*.8),(x,y-s*.35,1),(x+s*.55,y-s*.8),(x+s*1.02,y-s*.35),(x+s*.8,y+s*.2)]
def at(d,rows,x,y,line=None): X,Y=d.xy((x,y)); d.put(rows,int(round(X-len(rows[0])/2)),int(round(Y-len(rows)/2)),P,line); return d
grow=lambda m,n:cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1)))>0
# ---------- legs: the one stepping back, then the one he stands on. The trousers fit his thighs and knees and flare below them.
back=[(350,604),(349,672),(374,737),(391,782),(405,838),(418,880),(431,930),(447,1000),(462,1060),(474,1122,1),(498,1130),(536,1126),(574,1110),(606,1086,1),(582,1030),(558,975),(532,922),(501,880),(485,845),(476,780),(467,700),(459,640),(456,616)]
front=[(248,600),(242,650),(239,700),(239,780),(243,850),(245,890),(240,945),(231,1010),(220,1090),(206,1188,1),(238,1202),(286,1207),(334,1202),(364,1188,1),(350,1100),(337,1020),(326,950),(321,892),(321,850),(334,775),(348,705),(354,668),(400,640),(400,604)]
def shoes(d,st):
    c=PK if st else GO; lace='#e566ad' if not st else '#7fd3e6'
    d.part(d.fill([(508,1096),(506,1136),(500,1160),(504,1176),(536,1184),(570,1174),(574,1140),(570,1092)]),*WH,soft=1.2,marks=[(d.fill([(500,1170),(504,1152),(536,1158),(572,1150),(574,1180),(500,1184)]),.3,.4)])
    for y in (1140,1154): d.ink([(520,y),(552,y-2)],lace,curve=False)
    d.part(d.fill([(494,1162,1),(536,1175),(578,1160,1),(581,1186),(538,1203),(495,1190)]),*c,soft=1.)
    d.part(d.fill([(256,1180),(244,1208),(232,1234),(232,1256),(254,1266),(296,1266),(320,1252),(324,1222),(318,1180)]),*WH,soft=1.2,marks=[(d.fill([(230,1256),(234,1236),(276,1244),(322,1232),(324,1262),(230,1270)]),.3,.4)])
    for y in (1216,1230): d.ink([(262,y),(298,y)],lace,curve=False)
    d.part(d.fill([(224,1245,1),(276,1263),(328,1243,1),(331,1272),(278,1291),(225,1276)]),*c,soft=1.)
def legs(d,st):
    c=AQ if st else DN; B,F=d.fill(back),d.fill(front); shoes(d,st)
    under=d.fill([(200,604,1),(236,604,1),(300,618),(350,628),(410,634),(480,634,1),(640,640,1),(640,1300,1),(200,1300,1)]); B&=under; F&=under
    d.part(B,*c,marks=[(d.fill([(352,650),(378,730),(396,782),(410,838),(424,884),(404,880),(380,800),(340,680)]),-.22,.9),(d.fill([(498,884),(528,924),(500,934),(462,916),(430,900),(424,888),(460,898)]),-.2,.5),(d.stroke([(470,940),(492,1010),(516,1100)],16),.2,.9),(d.stroke([(520,960),(552,1030),(574,1096)],14),-.16,.9),(d.stroke([(446,960),(470,1040),(488,1120)],10),-.16,.7),(d.fill([(466,1100),(540,1104),(612,1066),(612,1100),(540,1140),(466,1136)]),-.12,.8)])
    d.part(F,*c,marks=[(d.fill([(330,690),(350,672),(360,640),(330,760),(316,850),(306,850)]),-.2,.9),(d.fill([(244,884),(282,898),(320,884),(322,904),(284,914),(244,902)]),-.2,.5),(d.stroke([(284,930),(286,1040),(290,1190)],18),.2,1.),(d.stroke([(258,950),(250,1060),(238,1190)],12),-.17,.8),(d.stroke([(308,960),(318,1060),(332,1190)],14),-.18,.8),(d.fill([(206,1168),(286,1188),(364,1168),(364,1210),(206,1210)]),-.12,.8)],free=d.fill([(330,590),(410,590),(410,662),(362,676),(352,668),(352,650)],False))
    if st:
        side=[(255,640),(252,780),(256,880),(248,980),(231,1090),(219,1184)]; d.ink([(p[0]+7,p[1]) for p in side],'#ffffff'); d.ink(side,'#f58fca'); at(d,STARP,290,778); at(d,HEART_S,480,968)
    else:
        d.ink([(259,640),(255,780),(258,880),(250,980),(234,1090),(222,1180)],DN[0][1]); d.ink([(296,622),(290,644),(262,654)],DN[0][0]); d.ink([(402,634),(414,656),(446,654)],DN[0][0]); at(d,HEART,292,790)
        d.part(d.fill([(438,766,1),(500,752,1),(514,832,1),(452,848,1)]),*DN,soft=1.); d.part(d.fill([(434,752,1),(499,737,1),(503,764,1),(439,780,1)]),*DN,soft=1.); at(d,("oo","oo"),478,812)
        d.ink([(210,1176),(286,1194),(360,1176)],DN[0][1]); d.ink([(474,1108),(536,1112),(600,1074)],DN[0][1])
HEART_S=(".GG.GG.","GyyGYgG","GyyYYgG",".GyYgG.","..GgG..","...G...")
# ---------- what he has on above the belt
def body(d,st):
    T=d.fill(torso); skin=T|d.fill(uarm)|d.fill(ruarm)
    d.part(skin,*SK,soft=2.2,marks=[(d.fill([(366,240),(440,240),(440,266),(405,290),(372,274)]),-.5,.8),(d.fill([(318,318),(290,384),(276,400),(300,372)]),-.2,.8),(d.fill([(300,480),(450,472),(450,506),(380,518),(300,510)]),-.22,.9),(d.stroke([(428,500),(430,560),(440,600)],16),-.16,.9),(d.stroke([(500,340),(560,360),(620,384)],8),.2,.8)])
    d.ink([(349,500),(348,516)],SKIN[1]); d.ink([(350,538),(350,546)],SKI); d.ink([(270,590),(286,606)],SKIN[1]); d.ink([(436,598),(424,616)],SKIN[1]); at(d,("z","O","O"),351,560)
    return T
def top_star(d,T):
    b=grow(T,4); d.part(b&d.fill([(334,290),(322,316),(310,350),(296,380),(284,400),(280,480),(301,476),(340,492),(386,492),(426,482),(449,466),(476,470),(500,376),(500,300),(462,286),(442,250),(420,262),(394,266),(366,254),(362,284)]),*WH,soft=2.,marks=[(d.fill([(292,384),(312,400),(318,470),(296,480)]),-.12,.8),(d.stroke([(470,392),(440,430),(400,446)],12),-.2,1.),(d.fill([(300,446),(370,474),(450,446),(450,474),(380,494),(300,480)]),-.14,.8)]); shirt=d.last&~d.edge
    d.part(b&d.fill([(288,452,1),(340,471),(386,471),(426,460),(458,440,1),(458,470,1),(428,488),(386,498),(340,498),(286,480,1)]),*PK,soft=1.)
    W2=dict(P,J='#4aa3bd'); x,y=map(int,d.xy((347,392))); d.put(WINGL,x-9,y-4,W2,on=shirt); d.put(WINGR,x+3,y-7,W2,on=shirt); at(d,STARP,347,394)
    d.part(b&d.fill([(360,262,1),(402,276),(446,260,1),(446,284,1),(402,300),(358,286,1)]),*PK,soft=1.); at(d,("..G..","GGyGG",".GYG.",".G.G."),392,296)
def top_street(d,T):
    b=grow(T,4); d.part(b&d.fill([(326,296),(300,380),(288,480),(340,494),(386,494),(426,486),(449,468),(476,470),(500,376),(470,296),(440,290),(424,316),(398,334),(370,320),(352,292)]),*PP,soft=2.,marks=[(d.fill([(300,440),(370,470),(450,440),(450,474),(380,494),(300,480)]),-.16,.9)])
    d.part(b&d.fill([(288,456,1),(340,473),(386,473),(426,463),(458,444,1),(458,470,1),(428,488),(386,498),(340,498),(286,480,1)]),*WH,soft=1.); at(d,HEART,362,402)
    d.part(b&d.fill([(346,288),(318,296),(302,310),(296,346),(294,388),(290,410),(288,490),(322,492,1),(326,440),(324,390),(334,340),(344,310)]),*VT,soft=1.6); d.part(b&d.fill([(438,286),(470,296),(498,318),(498,376),(478,410),(462,470),(456,482),(400,498,1),(408,440),(420,390),(428,340),(434,310)]),*VT,soft=2.)
    d.ink([(462,404),(440,420),(414,424)],VT[0][1]); d.ink([(456,440),(434,452),(410,454)],VT[0][1]); at(d,("yg","gG"),414,440); at(d,("yg","gG"),420,404)
    d.ink([(364,292),(372,316),(392,334)],'#efa92e'); d.ink([(428,290),(416,316),(394,334)],'#efa92e'); at(d,STAR_S,393,342)
    for x,y,r in ((308,312,15),(324,302,17),(343,291,16),(357,277,14),(434,277,14),(450,289,16),(470,299,17),(488,312,15)): d.part(d.disc((x,y),r),*WH,soft=1.2)
    for x,y,r in ((316,306,14),(334,296,14),(350,284,12),(442,284,12),(460,294,14),(480,305,14)): d.part(d.disc((x,y),r),*WH,soft=1.2,edge=False)
CLIP=("...X...","...X...","XXXxXXX",".XxppX.","..XpX..",".XpXpX.",".XX.XX.")      # the stars that hold his hair back
CLIPG=tuple(r.translate(str.maketrans('Xxp','JFi')) for r in CLIP)
STAR_S=("..G..","GGyGG",".GYG.",".G.G.")
def belt(d,st):
    B=(grow(d.fill(torso),5)|d.fill(front)|d.fill(back)); cut=lambda t,h,k=10: [(236,590+t,1),(300,602+t+k*.6),(350,611+t+k),(410,617+t+k*.7),(470,620+t,1),(470,620+t+h,1),(410,617+t+h+k*.7),(350,611+t+h+k),(300,602+t+h+k*.6),(236,590+t+h,1)]
    if st:
        d.part(B&d.fill(cut(2,30)),*WH,soft=1.); 
        for x in (262,283,304,326,376,397,418,440): at(d,("o",),x,610+(x-250)*.13+6*math.sin(max(0,min(1,(x-240)/225))*math.pi))
        d.part(grow(B,6)&d.fill([(226,628),(240,648),(290,668),(350,680),(410,676),(462,656),(476,634),(490,650),(470,672),(414,696),(350,701),(286,689),(230,668),(216,640)]),*PK,soft=1.); at(d,STAR,351,632)
        for x,y in ((262,664),(306,680),(396,685),(446,670)): at(d,("yg","gG"),x,y)
    else:
        d.part(B&d.fill(cut(2,32)),*PK,soft=1.)
        for x in (264,288,312,392,416,440): at(d,("w",),x,611+(x-250)*.13+6*math.sin(max(0,min(1,(x-240)/225))*math.pi))
        d.part(d.fill([(328,604,1),(376,611,1),(373,652,1),(325,645,1)]),*SI,soft=1.1); at(d,("o.o","ooo",".o."),350,628)
        d.ink([(262,642),(246,692),(252,742),(276,756),(298,730),(300,684),(296,650)],'#7f95a8'); d.ink([(262,642),(246,692),(252,742),(276,756),(298,730),(300,684),(296,650)],'#eaf2f7',inside=(np.add.outer(np.arange(H),np.arange(W))%2==0))
# ---------- his arms and hands
def right_arm(d,st):
    d.part(d.fill(rfore),*(PK if st else SK))
    if st: d.part(d.fill([(230,346),(206,350),(190,374),(188,404),(200,428),(222,432),(214,406),(216,374)]),*WH,soft=1.)
    else:
        d.part(d.fill([(222,350),(206,358),(196,380),(196,402),(206,422),(218,424),(210,402),(212,376)]),*GO,soft=1.); d.ink([(244,358),(234,376),(234,398),(244,416)],'#e566ad')
    X,Y=d.xy((210,386)); d.put(PALM,int(X)-20,int(Y)-6,P,SKL)
Q=lambda x,y:(x*U+OX+U/2,y*U+OY+U/2)            # a pixel, as a spot on the pose
def left_arm(d,st):
    if st:
        d.part(d.fill([(470,298),(500,296),(530,314),(538,346),(526,376),(500,386),(474,388),(462,350)]),*AQ,soft=1.8,marks=[(d.fill([(462,372),(500,376),(540,352),(540,392),(462,396)]),-.25,.7)]); 
        for x,y,c in ((490,368,'y'),(508,360,'p'),(522,344,'F')): at(d,(c,),x,y)
    a=-19; m0=Q(65.5,45); M=lambda x,y:turn([(m0[0]+x*U,m0[1]+y*U)],m0,a)[0]
    F=lambda x0,y0,x1,y1,r0=2.1,r1=1.7:d.part(d.cap(Q(x0,y0),Q(x1,y1),r0*U,r1*U),*SK,soft=.9)      # a finger
    F(78,41,80,32); F(75.5,41,75.5,34); F(72.6,42,71.4,35.6); F(70,43,67.6,37.6)
    d.part(d.fill(fore),*(PK if st else SK))
    d.part(d.fill([Q(69,45),Q(70,41),Q(74,39),Q(79,38.6),Q(81,41),Q(80,46),Q(77,51),Q(73,53),Q(70,50)]),*SK,soft=1.4)
    d.part(d.fill([M(4,-2.6),M(22.4,-2.1),M(23.4,-1.2),M(23.4,1.2),M(22.4,2.1),M(4,2.6)],False),*WH,soft=1.1); d.part(d.fill([M(4.6,-3),M(7,-3),M(7,3),M(4.6,3)],False),*TE,soft=1.)
    d.part(d.disc(m0,4.7*U),*SI,soft=2.2); on=d.last; yy,xx=np.nonzero(on&~d.edge)
    for y,x in zip(yy,xx):
        if (x+y)%2==0: d.a[y,x]=(d.a[y,x]*.86).astype(int)
    F(74,48.6,69.4,42.4,2.4,1.8)                                       # his thumb, over the front
    if st: d.part(d.fill([Q(69.4,50),Q(73,51.4),Q(77.6,48.4),Q(79.2,51),Q(74.6,54.4),Q(70.6,53.4)]),*WH,soft=1.)
    else: d.part(d.fill([Q(69.6,50.6),Q(73,51.8),Q(77.8,48.8),Q(79,51),Q(74.4,54),Q(70.4,53)]),*TE,soft=1.); d.ink([Q(72,56.4),Q(75,56.6),Q(79.4,54)],'#e566ad')
    e=M(23,0)
    for x,y,rows in ((90,46,STAR),(99,42,HEART),(95.5,57,CATB),(102,70,CATG),(94,81,PLANET),(104.5,83,BUBBLE)): string(d,e,Q(x,y-len(rows)/2)); at(d,rows,*Q(x,y))
def string(d,a,b):
    a,b=d.xy(a),d.xy(b); n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1])))+1; d.info.append((hx('#8197a8'),)*2)
    for k in range(n+1):
        x=int(a[0]+(b[0]-a[0])*k/n+2*math.sin(k/n*math.pi)); y=int(a[1]+(b[1]-a[1])*k/n)
        if 0<=x<d.W and 0<=y<d.H and not d.pid[y,x]: d.a[y,x]=hx('#ffffff' if k%2 else '#8197a8'); d.pid[y,x]=len(d.info)-1; d.edge[y,x]=False
# ---------- his head
EYE=("..ddddd..",
     ".ckkkkkkc",
     "ckkkkkkkb",
     "bkwwAkkAk",
     "cewwAkkAB",
     ".eABkkABe",
     ".eBCCCCBe",
     "..BCDDFB.",
     "...cddc..")
WINK=("..ddddd..",
      ".ckkkkkc.",
      "ckbdddbkc",
      "kb.....bk",
      "c.......k")
BROWL=("...nnnn.","mnnnnnnm","n.......")
BROWR=(".nnnn...","mnnnnnnm",".......n")
MOUTH=("R........R",
       "PRRRRRRRRP",
       ".RwwwwwwR.",
       ".PRrrrrRP.",
       "..PRttRP..",
       "...PPPP...")
NOSE=(".h","hh","ss")
HAIR=['#c9731f','#e08a2b','#f0a436','#f6bd45','#f9d35c','#fbe37c','#fdf0a4','#fffbd6']
class Head:
    """Spots on his head are counted in pixels from the tip of his chin: u to the right, v up. It leans a little, like the pose."""
    def __init__(s,d,chin,lean=-5.6): s.d,s.c,s.t=d,chin,math.radians(lean)
    def at(s,u,v): x,y=u,-v; c,n=math.cos(s.t),math.sin(s.t); return s.c[0]+(x*c-y*n)*s.d.u,s.c[1]+(x*n+y*c)*s.d.u
    def pts(s,q): return [(*s.at(p[0],p[1]),*p[2:]) for p in q]
    def px(s,u,v): x,y=s.d.xy(s.at(u,v)); return int(round(x)),int(round(y))
    def put(s,rows,u,v): x,y=s.px(u,v); s.d.put(rows,x-len(rows[0])//2,y-len(rows)//2,P)
def locks(d,h,L,rnd,cover=.5,shine=1.7):
    """Each lock is a bundle of strands one pixel wide: (root, bend, tip, width, how light). It has a light side, a dark side and a point."""
    big=np.zeros((d.H*K,d.W*K),np.uint8)
    for root,bend,tip,w,tone in L:
        n=max(3,int(round(w*1.35))); P=[h.at(*root),h.at(*bend),h.at(*tip)]; side=1 if P[2][0]<P[0][0] else -1
        for j in rnd.sample(range(n),n):
            q=(j+.5)/n*2-1; e=q*side; col=tone+rnd.choice((-.7,-.2,0,.2,.6))+(-1.9 if e<-.62 else .5 if e>.3 else 0); glow=shine*(rnd.random()>.25); at=.40+rnd.uniform(-.05,.05); pr=None
            for i in range(29):
                t=i/28; x=(1-t)**2*P[0][0]+2*t*(1-t)*P[1][0]+t*t*P[2][0]; y=(1-t)**2*P[0][1]+2*t*(1-t)*P[1][1]+t*t*P[2][1]; dx=2*(1-t)*(P[1][0]-P[0][0])+2*t*(P[2][0]-P[1][0]); dy=2*(1-t)*(P[1][1]-P[0][1])+2*t*(P[2][1]-P[1][1]); m=math.hypot(dx,dy) or 1
                wd=w*.5*d.u*(.5+.5*math.sin(min(1,t/.4)*math.pi/2))*(1-max(0,(t-.4)/.6)**1.25); x-=dy/m*wd*q; y+=dx/m*wd*q; xy=d.xy((x,y)); p=(int(xy[0]*K*16),int(xy[1]*K*16))
                if pr:
                    g=col+glow*math.exp(-((t-at)/.12)**2)-(1.5*max(0,1-t/.2)); cv2.line(big,pr,p,int(np.clip(round(g),0,7))+1,max(3,int(K*1.05*(1-.45*max(0,t-.75)/.25))),cv2.LINE_8,4)
                pr=p
    c=np.stack([d.small(big==i) for i in range(1,9)]); on=c.sum(0)>=cover; k=c.argmax(0); d.info.append((hx('#c9731f'),)*2); n=len(d.info)-1; A=np.array([hx(q) for q in HAIR]); d.a[on]=A[k][on]; d.pid[on]=n; d.edge[on]=False; return on
def wisp(d,h,pts,tone):
    q=[d.xy(p) for p in smooth(h.pts(pts),16,closed=False)]; d.info.append((hx(HAIR[tone]),)*2)
    for a in q:
        x,y=int(a[0]),int(a[1])
        if 0<=x<d.W and 0<=y<d.H and not d.pid[y,x]: d.a[y,x]=hx(HAIR[tone]); d.pid[y,x]=len(d.info)-1; d.edge[y,x]=False
def back_hair(d,h,rnd):
    r=(2,34); locks(d,h,[(r,(-16,30),(-20.5,9),7,1.2),(r,(-14,30),(-17,5),7,1),(r,(-20,30),(-22,15),7,1.6),(r,(14,30),(15.5,8),7,1),(r,(18,28),(17.5,13),7,1.5)],rnd)
def head(d,st,rnd,chin=(408,250)):
    h=Head(d,chin); back_hair(d,h,rnd)
    ear=[(-14,16.5),(-16.5,17),(-18,15),(-17.6,11.5),(-16,9),(-14,8.5)]; d.part(d.fill(h.pts(ear)),SKIN,SKL,SKI,soft=.8,marks=[(d.fill(h.pts([(-14,15),(-16.4,14.6),(-16.2,11),(-14,10)])),-.45,.3)])
    face=[(0,-.3),(3,.1),(6.6,2.6),(10,6.4),(12,10.4),(12.9,14),(12.6,18),(13,22),(12.4,28),(8,33),(-1,35),(-10,33),(-14.6,27),(-15.6,20),(-15,14),(-13,8.8),(-9,4.2),(-4,.8)]
    d.part(d.fill(h.pts(face)),SKIN,SKL,SKI,soft=2.4,cuts=(.05,.2,.42,.97),marks=[(d.fill(h.pts([(-16,24),(-12,25),(0,27),(12,25),(14,27),(14,36),(-16,36)])),-.45,.5),(d.fill(h.pts([(13,12),(11,8),(7,3),(3,.5),(6,4),(9.4,9),(11,14)])),-.25,.5)])
    for u,v in ((-10.5,9.2),(8.4,9.4)):
        x,y=h.px(u,v); d.put(("..qqq..",".qqQQq.","..qqq.."),x-3,y-1,P)
    h.put(EYE,-5.4,14.6); h.put(WINK,7.4,14.8); h.put(BROWL,-6,22.4); h.put(BROWR,7.6,22.4); h.put(MOUTH,1.6,5.8); h.put(NOSE,2.4,10.6)
    return h
def front_hair(d,h,rnd):
    r=(5,33); R=lambda u,v:(r[0]+u,r[1]+v)
    locks(d,h,[ # the sides and the back, darker
        (r,(-12,31),(-22,13),6.5,2.2),(r,(-14,33),(-25,20),6.5,2.4),(r,(16,30),(19,14.5),6,1.8),(r,(18,31),(23,21.5),6.5,2)],rnd)
    locks(d,h,[ # the spikes on top
        (R(6,1),(13,37),(21,37.5),6.5,2.4),(R(4,2),(11,41),(16.5,44),6.5,2.8),(R(2,2),(6,43),(9,48.5),6.5,3.2),(R(0,2),(1,43),(.5,50),7,3.6),(R(-2,2),(-5,42),(-8.5,48),7,3.6),(R(-3,2),(-10,41),(-16.5,43.5),7,3.4),(R(-4,1),(-13,38),(-22,36),7.5,3.2),(R(-4,0),(-14,36),(-25,28),7.5,3),(R(5,-1),(16,34),(22.5,29.5),7,2.4)],rnd)
    locks(d,h,[ # the bangs, swept over from a part on the right
        (r,(-13,32),(-18.6,15),6.5,3),(r,(-11,33),(-16.4,20.4),7,3.4),(r,(-8,33),(-13,22),7,3.8),(r,(-5,32.6),(-9,23.4),7,3.6),(r,(-2,31.6),(-5.4,22.4),6.5,4),(r,(1,31),(-1.4,25),5.5,3.6),
        (r,(13,32),(15.4,14.8),5.5,2.4),(r,(11,32),(13.4,20.6),6.5,3),(r,(9,31.6),(10.4,23.6),6,3.4),(r,(7,31),(6.6,25.4),5,3.2)],rnd,shine=2.2)
    for q,t in (([(-20,22),(-24,23.6),(-27,22.4)],3),([(-18,14),(-21.6,11),(-22,8)],2),([(-15,42),(-19,45),(-20,48)],4),([(12,44),(16,48),(20,48)],4),([(20,24),(24.4,24),(26,26.4)],3),([(17,15),(18.6,11.4),(18,8.6)],2)): wisp(d,h,q,t)
def extras(d,h,st):
    for r,u,v in ((CLIP,-11.4,30.4),(CLIPG,-5.2,34.6)): x,y=h.px(u,v); d.put(r,x-3,y-3,P)
    x,y=h.px(-16.4,8); d.put((".W.","VFV","VuV",".V.",".o.") if st else ("WzW","zwS","WSW"),x-1,y-1,P)
def draw(st):
    d=Doll(W,H,OX,OY,U); rnd=random.Random(3); T=body(d,st); legs(d,st); belt(d,st); (top_star if st else top_street)(d,T); right_arm(d,st); h=head(d,st,rnd); front_hair(d,h,rnd); extras(d,h,st); left_arm(d,st); return d.out()
if __name__=='__main__':
    for n,st in (('star',1),('street',0)): save(draw(st),f'../img/pal_{n}.png')
