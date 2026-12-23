"""The party on the iceberg's other side (13c2): what stands round the dance floor. /tmp/bl/bin/python make_deck.py -- out.glb [preview.png], then
node tools/pack_plain.mjs out.glb models/bergdeck.glb. Metres, z up, the deck at z = 0, the dance floor (drawn by the game) 11 x 11 m in the middle.
Groups: Rim (the deck round the floor), Booth, Spk0..3 (speaker stacks) with their woofers Woof0..3 (pushed out by the beat along their axis), Truss,
Leg (what you bump into of it), Lamp0..7 (moving heads: pivot at the yoke, beams added by the game), Ball (turns), Glow (drawn unlit)."""
import sys,os,math;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','machines'))
from mkit import *
argv=sys.argv[sys.argv.index('--')+1:];OUT=argv[0];PREV=argv[1] if len(argv)>1 else None
BK,DK,GR,ST,PK,CY,YL,WH,PU,CR=0x1d1a28,0x2c2839,0x4a4660,0xaab2c4,0xff3fa4,0x24e0f0,0xffc933,0xfaf7ff,0x6a43c8,0xf6ead0
X9=math.pi/2;reset();piv={}
# the deck round the floor: a dark plate with a steel edge and a neon tube on it
def plate():
    n=40;V=[];F=[]
    for i in range(n):
        a=i/n*TAU+TAU/80;x,y=math.cos(a),math.sin(a);m=max(abs(x),abs(y));q=5.62/m
        V+=[(x*9.12,y*9.12,.05),(x*q,y*q,.05),(x*q,y*q,-.05),(x*9.12,y*9.12,-.08)]
    for i in range(n):
        j=(i+1)%n;a,b=i*4,j*4;F+=[(a,b,b+1,a+1),(a+3,b+3,b,a),(a+1,b+1,b+2,a+2)]
    custom(V,F,DK,'Rim',smooth=False)
plate()
for s in(-1,1):
    beam((-5.72,s*5.72,.07),(5.72,s*5.72,.07),.20,ST,'Rim',.14);beam((s*5.72,-5.72,.07),(s*5.72,5.72,.07),.20,ST,'Rim',.14)
    rod((-5.60,s*5.72,.165),(5.60,s*5.72,.165),.035,PK,'Glow');rod((s*5.72,-5.60,.165),(s*5.72,5.60,.165),.035,CY,'Glow')
torus(9.05,.07,(0,0,.08),ST,'Rim',n=64);torus(8.86,.035,(0,0,.085),PU,'Glow',n=64)
for i in range(32):
    a=(i+.5)/32*TAU;nut((math.cos(a)*8.5,math.sin(a)*8.5,.07),.06,ST,'Rim')
# the DJ booth at the back (+y), facing the floor
Y=7.05
box(3.5,.95,1.02,(0,Y,.55),BK,'Booth',bev=.10);box(3.7,1.12,.10,(0,Y,1.10),PU,'Booth',bev=.04);box(3.66,1.08,.08,(0,Y,.10),PU,'Booth',bev=.03)
for s in(-1,1):
    cyl(.30,.06,(s*.86,Y-.10,1.19),ST,'Booth',n=36);cyl(.27,.03,(s*.86,Y-.10,1.235),BK,'Booth',n=36,bev=0);cyl(.09,.035,(s*.86,Y-.10,1.24),PK if s<0 else CY,'Booth',n=20,bev=0)
    rod((s*.86+.30,Y+.18,1.28),(s*.86+.13,Y-.02,1.27),.014,ST,'Booth');sph(.04,(s*.86+.30,Y+.18,1.28),ST,'Booth',seg=10,ring=8)
    box(.34,.10,.16,(s*1.58,Y-.38,1.02),YL,'Booth',bev=.03)
box(.62,.56,.09,(0,Y-.06,1.19),GR,'Booth',bev=.02)
for i in range(4):
    for j in range(3):cyl(.028,.05,(-.2+i*.133,Y+.09-j*.11,1.255),(PK,CY,YL)[j],'Booth',n=12,bev=0)
    box(.03,.15,.015,(-.2+i*.133,Y-.25,1.24),BK,'Booth',bev=0);box(.06,.03,.04,(-.2+i*.133,Y-.29+.028*i,1.26),WH,'Booth',bev=0)
# headphones on the booth, a microphone, a string of records at its foot
torus(.13,.022,(1.42,Y+.12,1.30),BK,'Booth',rot=(X9*.8,0,.3),arc=math.pi)
for s in(-1,1):cyl(.07,.05,(1.42+s*.13,Y+.12,1.24),PK,'Booth',rot=(0,X9,0),n=16)
tube([(-1.5,Y+.2,1.15),(-1.52,Y+.18,1.45),(-1.40,Y+.02,1.62)],.013,ST,'Booth');sph(.05,(-1.38,Y,1.65),BK,'Booth',seg=12,ring=8)
# speaker stacks: a big bin, two woofers, a horn on top, a face lamp; at the four corners of the rim, turned to the middle
SP=[(-3.35,7.0),(3.35,7.0),(-3.6,-7.1),(3.6,-7.1)]
def loc(o,a,p):
    c,s=math.cos(a),math.sin(a);return(o[0]+p[0]*c-p[1]*s,o[1]+p[0]*s+p[1]*c,p[2])
for i,(x,y) in enumerate(SP):
    a=math.atan2(-y,-x*.6)+X9;g='Spk%d'%i;o=(x,y);L=lambda *p:loc(o,a,p);r=(0,0,a);rf=(X9,0,a);f=-.56  # its front is -y in its own frame
    box(1.42,1.05,1.86,L(0,0,.98),BK,g,rot=r,bev=.09);box(1.42,1.05,.86,L(0,0,2.36),DK,g,rot=r,bev=.09)
    box(1.52,1.14,.10,L(0,0,.10),PU,g,rot=r,bev=.03);box(1.48,1.10,.07,L(0,0,1.93),PU,g,rot=r,bev=.02);box(1.48,1.10,.08,L(0,0,2.81),PU,g,rot=r,bev=.03)
    for sx in(-1,1):
        for z in(.14,1.84):sph(.075,L(sx*.67,-.49,z),ST,g,seg=10,ring=8)
        tube([L(sx*.73,-.16,2.30),L(sx*.84,-.13,2.40),L(sx*.84,.13,2.40),L(sx*.73,.16,2.30)],.03,ST,g,res=4)
    w='Woof%d'%i
    for z in(.56,1.40):
        torus(.39,.05,L(0,f+.02,z),ST,g,rot=rf,n=36);cyl(.36,.05,L(0,f+.05,z),0x100e18,g,rot=rf,n=32,bev=0)
        cyl(.345,.10,L(0,f-.00,z),GR,w,rot=rf,n=32,r2=.17,bev=0);torus(.33,.028,L(0,f-.03,z),DK,w,rot=rf,n=32);sph(.15,L(0,f+.01,z),PK if i%2 else CY,w,sc=(1,.62,1),rot=r,seg=20,ring=12)
    piv[w]=((x,y,1),(math.sin(a),-math.cos(a),0))
    # the horn: a square flare with a grille
    box(1.06,.10,.52,L(0,f+.02,2.36),ST,g,rot=r,bev=.04);box(.92,.10,.40,L(0,f-.02,2.36),0x100e18,g,rot=r,bev=.03)
    for k in range(4):box(.022,.03,.38,L(-.30+k*.20,f-.075,2.36),ST,g,rot=r,bev=0)
    for k in range(5):cyl(.030,.03,L(-.24+k*.12,f+.02,2.70),(PK,YL,CY,YL,PK)[k],'Glow',rot=rf,n=10,bev=0)
# the truss: four legs at the corners of the floor, square lattice, beams between them and a cross in the middle for the ball
LG=6.12;HT=5.0;w=.17
def lattice(p,q,grp,n):
    p,q=Vector(p),Vector(q);d=(q-p);u=d.normalized();s=u.cross(Vector((0,0,1)));s=s.normalized() if s.length>.1 else Vector((1,0,0));t=u.cross(s)
    C=[p+s*a*w+t*b*w for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
    for c in C:rod(c,c+d,.034,ST,grp,n=6)
    for k in range(n):
        for i in range(4):
            j=(i+1)%4;a=C[i if k%2 else j]+d*(k/n);b=C[j if k%2 else i]+d*((k+1)/n);rod(a,b,.018,ST,grp,n=4)
for sx in(-1,1):
    for sy in(-1,1):
        lattice((sx*LG,sy*LG,.10),(sx*LG,sy*LG,HT),'Truss',10);box(.62,.62,.12,(sx*LG,sy*LG,.10),PU,'Leg',bev=.03);box(.46,.46,.46,(sx*LG,sy*LG,HT+.02),PU,'Truss',bev=.05)
        box(.40,.40,1.9,(sx*LG,sy*LG,1.1),BK,'Leg',bev=.05);box(.42,.42,.06,(sx*LG,sy*LG,1.7),PK if sx==sy else CY,'Glow',bev=0);box(.42,.42,.06,(sx*LG,sy*LG,.7),CY if sx==sy else PK,'Glow',bev=0)
        sph(.14,(sx*LG,sy*LG,HT+.34),YL,'Glow',seg=14,ring=10)
for s in(-1,1):lattice((-LG,s*LG,HT),(LG,s*LG,HT),'Truss',22);lattice((s*LG,-LG,HT),(s*LG,LG,HT),'Truss',22)
lattice((-LG,0,HT),(LG,0,HT),'Truss',22)
# the ball hangs from the middle beam
rod((0,0,HT-.15),(0,0,HT-.62),.025,ST,'Truss');cyl(.12,.10,(0,0,HT-.62),PK,'Ball',n=16)
import random;RR=random.Random(4);r=.78;cz=HT-1.42
for j in range(15):
    t0=math.pi*(j+.5)/15;rr=math.sin(t0)*r;n=max(4,int(TAU*rr/.17))
    for i in range(n):
        a=i/n*TAU+j*.3;c=0xffffff if RR.random()<.42 else(0xc9d4ea if RR.random()<.6 else 0x93a3c8);box(.155,.155,.05,(math.cos(a)*rr,math.sin(a)*rr,cz+math.cos(t0)*r),c,'Ball',rot=(t0,0,a+X9),bev=0)
sph(r-.02,(0,0,cz),0x6f7da0,'Ball',seg=24,ring=16);piv['Ball']=((0,0,cz),(0,0,1))
# eight moving heads under the beams
P=[(-3.1,LG),(3.1,LG),(-3.1,-LG),(3.1,-LG),(-LG,-2.6),(-LG,2.6),(LG,-2.6),(LG,2.6)]
for i,(x,y) in enumerate(P):
    g='Lamp%d'%i;z=HT-.62;ax=abs(x)==LG
    cyl(.17,.14,(x,y,HT-.27),BK,'Truss',n=18)
    for s in(-1,1):box(.05,.13,.42,(x+s*.21,y,HT-.50),DK,'Truss',bev=.015)
    box(.44,.14,.05,(x,y,HT-.33),DK,'Truss',bev=.015)
    cyl(.155,.40,(x,y,z-.02),BK,g,n=20,r2=.12,bev=.02);torus(.150,.03,(x,y,z-.22),ST,g,n=20);cyl(.07,.44,(x,y,z),ST,g,rot=(0,X9,0),n=12);piv[g]=((x,y,z),(1,0,0))
finish(piv);export(OUT)
if PREV:preview(PREV,target=(0,0,1.6),dist=21,h=8,lens=42,ang=.35)
