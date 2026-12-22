# Flat shapes for the y2k page: a wallpaper tile, a corner cluster and a strip for the top bar. No fades anywhere.
import math
def star(x,y,R,r=None,rot=-90): r=r or R*.5; return 'M'+'L'.join(f'{x+(R if k%2==0 else r)*math.cos(math.radians(rot+k*36)):.1f},{y+(R if k%2==0 else r)*math.sin(math.radians(rot+k*36)):.1f}' for k in range(10))+'Z'
def S(x,y,R,c,rot=-90,st=None,sw=0): return f'<path d="{star(x,y,R,None,rot)}" fill="{c}"'+(f' stroke="{st}" stroke-width="{sw}" stroke-linejoin="miter"' if st else '')+'/>'
def fly(x,y,k,rot,a,b,ln='none',lw=0):
    w=f'<path d="M0,-6 C10,-46 52,-58 62,-34 C70,-12 40,2 6,4 Z M4,4 C30,4 50,18 42,36 C32,52 10,34 2,12 Z" fill="{a}" stroke="{ln}" stroke-width="{lw}"/><path d="M12,-12 C20,-36 44,-44 50,-30 C54,-16 34,-6 12,-4 Z M10,10 C24,12 36,20 32,30 C26,36 14,26 8,14 Z" fill="{b}"/>'
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({k})">{w}<g transform="scale(-1 1)">{w}</g><path d="M0,-14 L4,-8 L2,34 L-2,34 L-4,-8 Z" fill="{ln if ln!="none" else b}"/></g>'
plus=lambda x,y,s,c: f'<path d="M{x-s},{y-1.5}h{s*2}v3h{-s*2}z M{x-1.5},{y-s}v{s*2}h3v{-s*2}z" fill="{c}"/>'
A,B,C,W,P='#c6f3fb','#aee9f4','#dcfafe','#ffffff','#ffc4e6'
t=[f'<rect width="400" height="400" fill="{A}"/>',S(84,96,78,B,-82),S(84,96,58,A,-82),S(84,96,40,C,-82),fly(300,86,.95,18,C,B),f'<circle cx="296" cy="286" r="62" fill="none" stroke="{B}" stroke-width="12"/><circle cx="296" cy="286" r="44" fill="none" stroke="{B}" stroke-width="3"/>',S(296,286,30,C,-100),fly(96,300,.62,-24,B,C),S(196,190,18,W,-70),S(224,214,9,P,-90),S(180,30,10,W),S(376,196,14,B,-60),S(28,214,11,P,-100),S(164,356,12,W,-80)]
t+=[plus(*q) for q in ((210,96,7,W),(150,250,6,W),(382,120,6,W),(44,376,6,W),(236,372,7,B),(20,20,6,W),(360,372,5,W))]+[''.join(f'<rect x="{230+i*8}" y="160" width="4" height="4" fill="{W}"/>' for i in range(10)),''.join(f'<rect x="{20+i*8}" y="336" width="4" height="4" fill="{W}"/>' for i in range(8))]
open('out/tile.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">{"".join(t)}</svg>')
L,T,Q='#0f3a47','#1fa3ba','#5ed0e4'
c=[S(70,150,108,W,-100,L,3),S(70,150,88,Q,-100),S(70,150,68,W,-100),S(70,150,48,T,-100),S(70,150,28,P,-100),S(196,206,64,W,-76,L,3),S(196,206,50,P,-76),S(196,206,34,W,-76),S(196,206,20,Q,-76),fly(168,84,.92,16,'#8fe6f4',W,L,3.4),S(262,150,22,W,-90,L,3),S(262,150,13,T,-90),S(236,112,12,P,-80,L,3),S(116,30,15,Q,-70,L,3),S(290,216,16,Q,-60,L,3)]
open('out/corner.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 0 330 270" width="660" height="540">{"".join(c)}</svg>')
h=[f'<rect width="600" height="120" fill="{Q}"/>']+[S(x,y,R,cc,r) for x,y,R,cc,r in ((60,70,70,'#73dbec',-80),(60,70,48,Q,-80),(60,70,26,'#73dbec',-80),(250,20,44,'#4fc3d9',-100),(250,20,28,Q,-100),(420,86,60,'#73dbec',-70),(420,86,40,Q,-70),(420,86,20,'#73dbec',-70),(556,26,36,'#4fc3d9',-90),(556,26,20,Q,-90),(330,96,10,'#a8f0fa',-90),(160,40,8,'#a8f0fa',-70),(500,64,9,'#a8f0fa',-100))]
open('out/head.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 120" width="1200" height="240">{"".join(h)}</svg>')
