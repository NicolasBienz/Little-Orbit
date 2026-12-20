"""Factory pieces: the Fabricator, conveyor belt pieces (straight, turn left/right, 2- and 3-way splitters), the
Loader, the Sell box and the Storage box. Same cartoon kit as make_machines.py (mkit.py).
/tmp/bl/bin/python make_factory.py -- fab|belt_s|belt_l|belt_r|split2|split3|loader|sell|store out.glb [preview.png]
Belts are one small square (2/3 m); the game draws the moving rubber belt itself, its top at BELT_Y (.3) and .44 wide,
flowing from the back edge (Blender +Y) to the front (Blender -Y); 'left' leaves towards Blender +X (glTF +X)."""
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mkit import *
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:];WHICH,OUT=argv[0],argv[1];PREV=argv[2] if len(argv)>2 else None
Y,YD,RD,IR,ST,BR,BK,CR,WD,GL=0xf2c12e,0xd9961e,0xd9472b,0x3a3a42,0xa3acb4,0xcfa23a,0x202024,0xf1e8d2,0x8a5a33,0xff9a2a
BLU,BLL,GREEN,COP,TEAL=0x3d6a94,0x5b93c4,0x4f8a4a,0xc87533,0x2f8f8a
S=2/3;H=S/2;BY=.3
reset()
def chevrons(x,y0,y1,z,side,n=2):
    for i in range(n):
        y=y0+(i+.5)*(y1-y0)/n
        for s in(-1,1):box(.012,.06,.018,(x+side*.006,y+s*.016,z+s*.0),BK,rot=(s*.7,0,0),bev=0)
def legs(pts,top=.22):
    for x,y in pts:box(.045,.045,top,(x,y,top/2),IR,bev=.006);box(.09,.09,.02,(x,y,.01),IR,bev=.004)
def straight_rails(y0,y1,sides=(-1,1)):
    for s in sides:
        box(.035,y1-y0,.1,(s*.25,(y0+y1)/2,BY-.01),Y,bev=.008);box(.05,y1-y0,.015,(s*.25,(y0+y1)/2,BY+.045),YD,bev=.004)
        chevrons(s*.27,y0,y1,BY-.01,s,n=max(1,int(round((y1-y0)/.3))))
    box(.46,y1-y0,.04,(0,(y0+y1)/2,BY-.05),0x2a2a2e,bev=.004)   # the tray under the belt
def roller(y,z=BY-.02):
    cyl(.035,.48,(0,y,z),ST,rot=(0,math.pi/2,0),n=12)
    for s in(-1,1):cyl(.04,.02,(s*.25,y,z),IR,rot=(0,math.pi/2,0),n=6,smooth=False)
def arc_wall(c,r,a0,a1,h,z,col,th=.035,n=14):
    V=[];F=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n;x,y=c[0]+math.cos(a)*r,c[1]+math.sin(a)*r;V+=[(x,y,z-h/2),(x,y,z+h/2)]
        if i:F.append((2*i-2,2*i,2*i+1,2*i-1))
    custom(V,F,col,solid=th)
def turn(side):
    # the path bends round the corner at (side*H, +H): inner and outer rails, a tray, rollers at both ends
    c=(side*H,H);a0,a1=(math.pi,1.5*math.pi) if side>0 else (0,-.5*math.pi)
    for r,col in((H-.25,Y),(H+.25,Y)):arc_wall(c,r,a0,a1,.1,BY-.01,col);arc_wall(c,r,a0,a1,.015,BY+.045,YD,th=.05)
    V=[];F=[];n=14
    for i in range(n+1):
        a=a0+(a1-a0)*i/n
        for r in(H-.23,H+.23):V.append((c[0]+math.cos(a)*r,c[1]+math.sin(a)*r,BY-.05))
        if i:F.append((2*i-2,2*i-1,2*i+1,2*i))
    custom(V,F,0x2a2a2e,smooth=False,solid=.04)
    roller(H-.03);cyl(.035,.48,(side*(H-.03),0,BY-.02),ST,rot=(math.pi/2,0,0),n=12)
    for k in(.3,.7):
        a=a0+(a1-a0)*k;x,y=c[0]+math.cos(a)*(H+.27),c[1]+math.sin(a)*(H+.27)
        box(.05,.012,.06,(x,y,BY),BK,rot=(0,0,a),bev=0)
def splitter(outs):
    # a short belt in from the back, a roofed housing in the middle, belts out of the open sides
    straight_rails(.2,H);roller(H-.03)
    for s in(-1,1):
        if s in outs:
            for t in(-1,1):box(H-.2,.035,.1,(s*(.2+(H-.2)/2),t*.25,BY-.01),Y,bev=.008)
            box(H-.2,.46,.04,(s*(.2+(H-.2)/2),0,BY-.05),0x2a2a2e,bev=.004);cyl(.035,.48,(s*(H-.03),0,BY-.02),ST,rot=(math.pi/2,0,0),n=12)
        else:box(.035,.4,.16,(s*.2,0,BY+.02),Y,bev=.01)
    if 0 in outs:straight_rails(-H,-.2);roller(-H+.03)
    else:box(.4,.035,.16,(0,-.2,BY+.02),Y,bev=.01)
    box(.42,.42,.04,(0,0,BY-.05),0x2a2a2e,bev=.004)
    for x in(-.2,.2):
        for y in(-.2,.2):box(.05,.05,.28,(x,y,BY+.04),IR,bev=.008)
    box(.48,.48,.05,(0,0,BY+.2),RD,bev=.015);box(.4,.4,.03,(0,0,BY+.235),CR,bev=.01)
    # arrows on the roof to every way out
    def arrow(dx,dy):
        a=math.atan2(dy,dx);ca,sa=math.cos(a),math.sin(a)
        box(.11,.035,.015,(ca*.08,sa*.08,BY+.255),BK,rot=(0,0,a),bev=0)
        for s in(-1,1):box(.06,.03,.015,(ca*.14-sa*s*.018-ca*.02,sa*.14+ca*s*.018-sa*.02,BY+.255),BK,rot=(0,0,a+s*2.4),bev=0)
    for o in outs:arrow(*( (o,0) if o else (0,-1) ))
    sph(.03,(0,0,BY+.27),0x7dff7a,'Glow',half=True)
if WHICH=='belt_s':
    straight_rails(-H,H);roller(H-.03);roller(-H+.03);legs([(-.25,-.25),(.25,-.25),(-.25,.25),(.25,.25)]);tgt=(0,0,.2);dist=1.8
elif WHICH in('belt_l','belt_r'):
    side=1 if WHICH=='belt_l' else -1;turn(side);legs([(-side*.25,.25),(-side*.25,-.25),(side*.25,-.25)]);tgt=(0,0,.2);dist=1.8
elif WHICH in('split2','split3'):
    splitter([1,-1] if WHICH=='split2' else [1,0,-1]);legs([(-.27,-.27),(.27,-.27),(-.27,.27),(.27,.27)]);tgt=(0,0,.25);dist=1.8
elif WHICH=='fab':
    # plinth with hazard stripes and corner bolts
    box(1.88,1.88,.1,(0,0,.05),IR,bev=.02)
    for i in range(18):box(1.88/18,.02,.07,(-.94+(i+.5)*1.88/18,-.945,.05),Y if i%2 else BK,bev=0)
    for x in(-.85,.85):
        for y in(-.85,.85):nut((x,y,.11),.03,ST)
    # the body: blue panels round an open bay at the front where the press stamps
    bz=.1;Hb=1.05
    box(.42,1.3,Hb,(-.54,.05,bz+Hb/2),BLU,bev=.04);box(.42,1.3,Hb,(.54,.05,bz+Hb/2),BLU,bev=.04)
    box(.68,.5,Hb,(0,.45,bz+Hb/2),BLU,bev=.04);box(.7,1.3,.3,(0,.05,bz+Hb-.15),BLU,bev=.04)
    box(.7,.85,.06,(0,-.18,bz+.03),0x2a2a30,bev=.01)
    box(1.56,1.38,.08,(0,.05,bz+Hb+.04),IR,bev=.02);box(1.6,1.42,.03,(0,.05,bz+Hb+.095),Y,bev=.01)
    for s in(-1,1):
        for z in(.35,.65,.95):box(.006,1.2,.02,(s*.752,.05,bz+z),0x2f5578,bev=0)
        for y in(-.45,-.15,.15,.45):
            for z in(.2,.5,.8,1.05):sph(.014,(s*.755,y+.05,bz+z),ST,seg=6,ring=4)
    # inside the bay: an anvil, the press (moves up and down) on two guide rods, a rubber curtain at the front
    box(.4,.4,.18,(0,-.18,bz+.15),IR,bev=.02);box(.3,.3,.03,(0,-.18,bz+.255),ST,bev=.008)
    for x in(-.24,.24):rod((x,-.18,bz+.24),(x,-.18,bz+Hb-.3),.02,ST)
    box(.42,.3,.16,(0,-.18,bz+.55),RD,'Press',bev=.02);box(.26,.22,.05,(0,-.18,bz+.445),ST,'Press',bev=.008)
    rod((0,-.18,bz+.63),(0,-.18,bz+Hb-.29),.04,ST,'Press')
    for x in(-.24,.24):cyl(.04,.06,(x,-.18,bz+.55),BR,'Press')
    for i in range(6):box(.1,.012,.2,(-.27+i*.108,-.63,bz+.24),0x2b2b2e,rot=(0,0,0),bev=.004)
    box(.7,.04,.05,(0,-.63,bz+.36),IR,bev=.008)
    # the output lip at the front middle, level with a belt's top
    box(.5,.22,.05,(0,-.85,.28),ST,bev=.01);box(.04,.22,.1,(-.25,-.85,.31),Y,bev=.008);box(.04,.22,.1,(.25,-.85,.31),Y,bev=.008)
    box(.46,.3,.2,(0,-.76,.14),IR,bev=.015)
    # the hopper at the back: a funnel on top and an intake mouth with flaps at the bottom
    cyl(.34,.42,(0,.38,bz+Hb+.33),Y,r2=.13,n=24,rot=(math.pi,0,0),caps=True);torus(.34,.02,(0,.38,bz+Hb+.54),YD,n=32,m=6)
    cyl(.3,.02,(0,.38,bz+Hb+.535),0x2a2a2e,n=24)
    box(.5,.1,.32,(0,.75,.3),IR,bev=.015);box(.42,.02,.22,(0,.8,.3),BK,bev=0)
    for i in range(5):box(.075,.01,.2,(-.17+i*.085,.805,.3),0x3b3b40,bev=0)
    # gears on the right side (they turn), pipes and a pressure gauge on the left, a control screen and a lamp
    gc=(.78,.15,.75);g2=(.78,-.2,.42)
    def gear(c,R,n,col,grp):
        cyl(R,.05,c,col,grp,rot=(0,math.pi/2,0),n=32,bev=.006)
        for i in range(n):a=i*TAU/n;box(.05,.06,.06,(c[0],c[1]+math.cos(a)*(R+.02),c[2]+math.sin(a)*(R+.02)),col,grp,rot=(a,0,0),bev=0)
        for i in range(5):a=i*TAU/5;cyl(R*.16,.06,(c[0]+.003,c[1]+math.cos(a)*R*.55,c[2]+math.sin(a)*R*.55),0x2a2a30,grp,rot=(0,math.pi/2,0),n=10)
        cyl(R*.22,.08,c,ST,grp,rot=(0,math.pi/2,0),n=12);nut((c[0]+.045,c[1],c[2]),R*.1,BR,grp,rot=(0,math.pi/2,0))
    gear(gc,.22,16,BR,'Gear');gear(g2,.13,10,COP,'Gear2')
    tube([(-.76,.6,.3),(-.85,.4,.5),(-.8,.1,.9),(-.6,-.1,1.25),(-.3,-.1,1.3)],.035,COP);tube([(-.76,.4,.25),(-.86,.0,.45),(-.86,-.3,.4)],.025,COP)
    cyl(.07,.03,(-.79,-.35,.75),BR,rot=(0,math.pi/2,0));cyl(.06,.01,(-.805,-.35,.75),CR,rot=(0,math.pi/2,0));box(.005,.006,.045,(-.812,-.35,.765),RD,rot=(0,0,0),bev=0)
    box(.34,.04,.24,(.5,-.63,.95),IR,rot=(.3,0,0),bev=.02);box(.28,.01,.17,(.5,-.66,.95),0x66e0a0,'Glow',rot=(.3,0,0),bev=0)
    for i,c in enumerate((RD,Y,GREEN)):cyl(.022,.02,(-.48+i*.07,-.66,.95),c,rot=(math.pi/2,0,0))
    box(.24,.03,.18,(-.4,-.63,.95),IR,bev=.015)
    for x in(-.38,.5):
        pass
    cyl(.05,.05,(.55,.45,1.27),IR);sph(.06,(.55,.45,1.3),0x7dff7a,'Glow',half=True,sc=(1,1,1.2))
    for k in range(3):rod((.55+math.cos(k*2.1)*.06,.45+math.sin(k*2.1)*.06,1.3),(.55+math.cos(k*2.1)*.06,.45+math.sin(k*2.1)*.06,1.38),.006,IR)
    for x in(-.45,-.2):cyl(.06,.4,(x,.45,1.43),IR,n=16);cyl(.085,.04,(x,.45,1.65),BK,n=16)
    # a warning sign over the bay
    box(.24,.02,.2,(0,-.63,1.2),Y,rot=(0,0,0),bev=.01);box(.04,.012,.1,(0,-.645,1.21),BK,bev=0);box(.04,.012,.03,(0,-.645,1.14),BK,bev=0)
    finish({'Press':((0,0,0),(0,0,1)),'Gear':(gc,(1,0,0)),'Gear2':(g2,(1,0,0))});tgt=(0,0,.7);dist=4.2
elif WHICH=='loader':
    box(.56,.56,.08,(0,0,.04),IR,bev=.015)
    box(.46,.42,.42,(0,.04,.31),GREEN,bev=.03);box(.48,.44,.04,(0,.04,.53),IR,bev=.01)
    cyl(.24,.24,(0,.06,.67),Y,r2=.1,rot=(math.pi,0,0),n=20);torus(.24,.015,(0,.06,.79),YD,n=28,m=6);cyl(.22,.01,(0,.06,.785),0x2a2a2e,n=20)
    box(.3,.2,.04,(0,-.25,.29),ST,bev=.01);box(.3,.03,.1,(0,-.16,.33),0x202024,bev=.004)
    for s in(-1,1):box(.03,.2,.08,(s*.15,-.25,.33),Y,bev=.006)
    cyl(.07,.03,(.24,.0,.35),CR,rot=(0,math.pi/2,0));box(.01,.012,.06,(.255,.0,.37),RD,bev=0)
    for z in(.18,.42):
        for y in(-.12,.2):sph(.012,(-.235,y,z),ST,seg=6,ring=4)
    cyl(.03,.04,(.16,.2,.57),IR);sph(.04,(.16,.2,.6),0x7dff7a,'Glow',half=True)
    box(.14,.01,.08,(0,-.175,.42),Y,bev=0);box(.05,.012,.03,(0,-.181,.43),BK,bev=0)
    tgt=(0,0,.35);dist=2.0
elif WHICH=='sell':
    box(.56,.56,.08,(0,0,.04),IR,bev=.015)
    box(.46,.46,.5,(0,0,.33),RD,bev=.04);box(.5,.5,.05,(0,0,.6),Y,bev=.02)
    for s in(-1,1):
        box(.3,.02,.14,(0,s*.235,.3),BK,bev=.004)
        for i in range(4):box(.07,.01,.13,(-.11+i*.073,s*.247,.3),0x3b3b40,bev=0)
        box(.34,.03,.03,(0,s*.24,.385),Y,bev=.006)
    for s in(-1,1):box(.02,.3,.16,(s*.235,0,.33),CR,bev=.008)
    cyl(.025,.1,(0,0,.67),IR);cyl(.13,.03,(0,0,.8),0xf2c94c,'Coin',rot=(math.pi/2,0,0),n=28);cyl(.1,.034,(0,0,.8),0xd9a92e,'Coin',rot=(math.pi/2,0,0),n=28)
    box(.03,.04,.12,(0,0,.8),0xa87a1e,'Coin',bev=0)
    box(.16,.01,.04,(0,-.003,.64),BK,bev=0)
    finish({'Coin':((0,0,.8),(0,0,1))});tgt=(0,0,.4);dist=2.0
elif WHICH=='store':
    box(.56,.56,.08,(0,0,.04),IR,bev=.015)
    box(.48,.48,.46,(0,0,.31),BLL,bev=.03)
    for s in(-1,1):
        for x in(-.18,.18):box(.05,.02,.44,(x,s*.24,.31),WD,bev=.006)
        box(.3,.02,.14,(0,s*.245,.27),BK,bev=.004)
        for i in range(4):box(.07,.01,.13,(-.11+i*.073,s*.257,.27),0x3b3b40,bev=0)
    for s in(-1,1):box(.02,.3,.12,(s*.245,0,.4),CR,bev=.008);box(.012,.16,.1,(s*.258,0,.4),WD,bev=0)
    box(.52,.52,.05,(0,.04,.58),BLU,rot=(.18,0,0),bev=.02);box(.1,.04,.04,(0,-.2,.56),BR,bev=.01)
    for i in range(3):box(.12,.1,.06,(-.12+i*.12,.06,.58),[0xd9472b,0xf2c12e,0x4f8a4a][i],rot=(.18,0,0),bev=.01)
    cyl(.025,.04,(.19,.19,.63),IR);sph(.035,(.19,.19,.66),0x8ad8ff,'Glow',half=True)
    tgt=(0,0,.35);dist=2.0
if GROUPS:finish({})
export(OUT)
if PREV:preview(PREV,target=tgt,dist=dist,h=dist*.45,ang=-.5)
