"""Factory pieces: the Fabricator, conveyor belt pieces (straight, turn left/right, 2- and 3-way splitters), the
Loader, the Sell box and the Storage box. Same cartoon kit as make_machines.py (mkit.py).
/tmp/bl/bin/python make_factory.py -- fab|comb|belt_s|belt_l|belt_r|split2|split3|loader|sell|store out.glb [preview.png]
Belts are one small square (2/3 m); the game draws the moving rubber belt itself, its top at BELT_Y (.3) and .44 wide,
flowing from the back edge (Blender +Y) to the front (Blender -Y); 'left' leaves towards Blender +X (glTF +X).
The Storage box is 3x3 small squares with an intake in the middle of every side."""
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mkit import *
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:];WHICH,OUT=argv[0],argv[1];PREV=argv[2] if len(argv)>2 else None
Y,YD,RD,IR,ST,BR,BK,CR,WD,GL=0xf2c12e,0xd9961e,0xd9472b,0x3a3a42,0xa3acb4,0xcfa23a,0x202024,0xf1e8d2,0x8a5a33,0xff9a2a
BLU,BLL,GREEN,COP,TEAL=0x3d6a94,0x5b93c4,0x4f8a4a,0xc87533,0x2f8f8a
S=2/3;H=S/2;BY=.3
# dark metal to match the Fabricator: grey steel rails with light steel lips, gunmetal and black bodies, muted orange
DKm,GMm,GRm,LGm,ORm=0x2c2e33,0x4b4f57,0x7f858e,0xaab0b8,0xb86e2c
Y,YD,RD,CR,GREEN,BLL,BLU,IR,ST,BR=GRm,LGm,ORm,GMm,DKm,GMm,DKm,DKm,LGm,0xb8953a
reset()
def chevrons(x,y0,y1,z,side,n=2):
    for i in range(n):
        y=y0+(i+.5)*(y1-y0)/n
        for s in(-1,1):box(.012,.06,.018,(x+side*.006,y+s*.016,z+s*.0),BK,rot=(s*.7,0,0),bev=0)
def legs(pts,top=.22):
    # its own part (Legs): a belt lifted onto the upper level floats, and the game hides them
    for x,y in pts:box(.045,.045,top,(x,y,top/2),IR,'Legs',bev=.006);box(.09,.09,.02,(x,y,.01),IR,'Legs',bev=.004)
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
    # one arrow per way out, each its own part (Arr0, Arr1, ...: left, ahead, right) so the game can light it green
    def arrow(dx,dy,grp):
        a=math.atan2(dy,dx);ca,sa=math.cos(a),math.sin(a)
        box(.11,.035,.015,(ca*.08,sa*.08,BY+.255),BK,grp,rot=(0,0,a),bev=0)
        for s in(-1,1):box(.06,.03,.015,(ca*.14-sa*s*.018-ca*.02,sa*.14+ca*s*.018-sa*.02,BY+.255),BK,grp,rot=(0,0,a+s*2.4),bev=0)
    for i,o in enumerate(outs):arrow(*( (o,0) if o else (0,-1) ),'Arr%d'%i)
    sph(.03,(0,0,BY+.27),0x7dff7a,'Glow',half=True)
E=.7   # how much higher the upper level is (the game's FAC_E)
def ramp(up):
    # two squares long, rising (or falling) E from the back edge to the front edge: rails, tray, rollers, legs and braces
    y0,y1=H*2,-H*2;z0,z1=(BY,BY+E) if up else (BY+E,BY)
    for s_ in(-1,1):
        beam((s_*.25,y0,z0-.01),(s_*.25,y1,z1-.01),.035,Y,d=.1);beam((s_*.25,y0,z0+.045),(s_*.25,y1,z1+.045),.05,YD,d=.015)
        for k in(.2,.4,.6,.8):
            yy=y0+(y1-y0)*k;zz=z0+(z1-z0)*k
            for t in(-1,1):box(.012,.06,.018,(s_*.27+s_*.006,yy+t*.016,zz-.01),BK,rot=(t*.7,0,0),bev=0)
    beam((0,y0,z0-.05),(0,y1,z1-.05),.46,0x2a2a2e,d=.04)
    for y,z in((y0-.03*(1 if up else 1),z0),(y1+.03,z1)):cyl(.035,.48,(0,y,z-.02),ST,rot=(0,math.pi/2,0),n=12)
    lo,hi=(y0-.05,y1+.05) if up else (y1+.05,y0-.05)
    for yy,top in((lo,BY-.08),(0,BY+E/2-.08),(hi,BY+E-.08)):
        for x in(-.25,.25):box(.045,.045,top,(x,yy,top/2),IR,bev=.006);box(.09,.09,.02,(x,yy,.01),IR,bev=.004)
        box(.5,.04,.04,(0,yy,top-.02),IR,bev=.006)
    for x in(-.25,.25):beam((x,lo,.05),(x,hi,BY+E-.12),.025,IR)
    # a little lamp at the top end
    zt=BY+E+.05;yt=hi
    cyl(.02,.06,(.27,yt,zt),IR);sph(.025,(.27,yt,zt+.04),0x7dff7a,'Glow',half=True)
if WHICH in('ramp_u','ramp_d'):
    ramp(WHICH=='ramp_u');tgt=(0,0,.5);dist=2.6
elif WHICH=='belt_s':
    straight_rails(-H,H);roller(H-.03);roller(-H+.03);legs([(-.25,-.25),(.25,-.25),(-.25,.25),(.25,.25)]);tgt=(0,0,.2);dist=1.8
elif WHICH in('belt_l','belt_r'):
    side=1 if WHICH=='belt_l' else -1;turn(side);legs([(-side*.25,.25),(-side*.25,-.25),(side*.25,-.25)]);tgt=(0,0,.2);dist=1.8
elif WHICH in('split2','split3'):
    splitter([1,-1] if WHICH=='split2' else [1,0,-1]);legs([(-.27,-.27),(.27,-.27),(-.27,.27),(.27,.27)]);tgt=(0,0,.25);dist=1.8
elif WHICH=='fab':
    # dark metal with grey steel and a few muted orange panels, like a Satisfactory constructor
    DK,GM,GR,LG,OR,RM,HZ=0x2c2e33,0x4b4f57,0x7f858e,0xaab0b8,0xb86e2c,0x8e3a2e,0xb8953a
    # the skid: two long I-beams front to back, cross members, a tread-plate deck, foot pads
    for x in(-.8,.8):
        box(.12,1.86,.03,(x,0,.015),DK);box(.03,1.86,.09,(x,0,.075),DK);box(.12,1.86,.03,(x,0,.135),DK)
        for y in(-.86,.86):box(.2,.12,.02,(x,y,.01),GM,bev=.005)
        for y in(-.6,-.2,.2,.6):nut((x,y-.0,.155),.016,LG)
    for y in(-.7,0,.7):box(1.5,.1,.06,(0,y,.12),DK)
    box(1.7,1.7,.04,(0,0,.17),GM,bev=.012)
    for i in range(9):
        for j in range(9):box(.07,.014,.006,(-.7+i*.175,-.7+j*.175,.193),0x5b6068,rot=(0,0,.7 if (i+j)%2 else -.7),bev=0)
    for s in(-1,1):
        for i in range(8):box(.06,.02,.04,(s*(.62+i*0)+0,-.86+0,.2),HZ,bev=0) if False else None
    for i in range(10):box(.08,.02,.035,(-.4+i*.09,-.85,.205),HZ if i%2 else DK,bev=0)
    # the body: a rounded dark block with chamfered corners, panel seams, vents and rivets
    def rbox(cx,cy,cz,sx,sy,sz,col,r=.1,grp='Body'):
        """a box with round vertical edges"""
        box(sx-2*r,sy,sz,(cx,cy,cz),col,grp,bev=.02);box(sx,sy-2*r,sz,(cx,cy,cz),col,grp,bev=.02)
        for x in(-1,1):
            for y in(-1,1):cyl(r,sz,(cx+x*(sx/2-r),cy+y*(sy/2-r),cz),col,grp,n=16,bev=.02)
    rbox(0,.08,.58,1.2,1.1,.74,DK,r=.16)
    rbox(0,.08,.97,1.3,1.2,.06,GM,r=.18)
    for s in(-1,1):
        for z in(.38,.62,.84):box(.006,.8,.012,(s*.602,.08,z),0x1d1e22,bev=0)
        for i in range(6):box(.008,.06,.012,(s*.603,.35,.32+i*.035),0x16171a,bev=0)
        for y in(-.2,.15,.45):
            for z in(.28,.9):sph(.012,(s*.603,y,z),LG,seg=6,ring=4)
    # the front: a round-topped portal, dark inside, a rubber curtain set back in it, the output belt coming out
    pz,pw=.2,.29
    box(.62,.06,.02,(0,-.47,.2),DK)
    box(.58,.04,.5,(0,-.455,.45),0x121214,bev=0)
    for s in(-1,1):box(.1,.1,.34,(s*(pw+.05),-.5,.37),GR,bev=.02)
    torus(pw+.05,.05,(0,-.5,.54),GR,rot=(math.pi/2,0,0),n=32,m=8,arc=math.pi)
    torus(pw+.11,.018,(0,-.53,.54),OR,rot=(math.pi/2,0,0),n=32,m=6,arc=math.pi)
    for s in(-1,1):box(.03,.03,.34,(s*(pw+.11),-.53,.37),OR,bev=.006)
    cyl(pw,.03,(0,-.44,.54),0x121214,rot=(math.pi/2,0,0),n=24)
    for i in range(7):box(.075,.012,.27,(-.24+i*.08,-.43,.34),0x26262a,bev=.003)
    box(.6,.04,.04,(0,-.43,.49),GM,bev=.008)
    # the output belt stub: rails, rollers and a dark tray; the game draws nothing here, so it's modelled
    # it reaches right to the edge of the machine's 3x3 squares (y = -1), where the next belt starts
    box(.46,.555,.035,(0,-.7175,.265),0x1d1d20,bev=.004)
    for s in(-1,1):box(.035,.555,.09,(s*.25,-.7175,.29),GM,bev=.008);box(.05,.555,.012,(s*.25,-.7175,.338),GR,bev=.003)
    for y in(-.5,-.968):cyl(.03,.48,(0,y,.27),LG,rot=(0,math.pi/2,0),n=12)
    for s in(-1,1):box(.05,.05,.24,(s*.25,-.93,.13),DK,bev=.006)
    # four steel pillars up to a rounded top frame with orange panels and hazard plates
    P=[(-.5,-.36),(.5,-.36),(.5,.5),(-.5,.5)]
    for x,y in P:
        cyl(.065,1.0,(x,y,1.5),GR,n=16);cyl(.085,.06,(x,y,1.02),GM,n=16);cyl(.085,.06,(x,y,1.98),GM,n=16)
        for z in(1.25,1.7):torus(.068,.01,(x,y,z),DK,n=16,m=6)
    tz=2.05
    for (a,b) in zip(P,P[1:]+P[:1]):beam((a[0],a[1],tz),(b[0],b[1],tz),.1,DK,d=.14)
    for x,y in P:cyl(.1,.14,(x,y,tz),GM,n=16)
    for s in(-1,1):
        box(.12,.72,.16,(s*.5,.07,tz+.12),OR,bev=.03)
        for i in range(6):box(.13,.05,.02,(s*.5,-.2+i*.1,tz+.21),HZ if i%2 else DK,rot=(.6,0,0),bev=0)
    box(.86,.12,.14,(0,.5,tz+.1),GM,bev=.03);box(.86,.12,.14,(0,-.36,tz+.1),GM,bev=.03)
    box(.3,.02,.1,(0,-.425,tz+.1),HZ,bev=.004);box(.06,.012,.06,(0,-.437,tz+.1),DK,bev=0)
    # the press: a heavy round head on a thick rod that slams down onto the die on the body (it moves)
    cyl(.36,.08,(0,.07,1.06),GM,n=40);torus(.36,.02,(0,.07,1.1),LG,n=40,m=6);cyl(.24,.03,(0,.07,1.115),DK,n=32)
    cyl(.27,.1,(0,.07,tz-.05),GM,n=32)
    cyl(.26,.16,(0,.07,1.42),GR,'Press',n=40,bev=.02);torus(.262,.02,(0,.07,1.48),OR,'Press',n=40,m=6)
    cyl(.2,.05,(0,.07,1.32),LG,'Press',n=32);cyl(.09,.5,(0,.07,1.74),LG,'Press',n=20)
    ring_of(8,.2,1.51,lambda p,a:nut((p.x,p.y+.07,p.z),.018,DK,'Press'))
    # hydraulic rams on both sides (red), hoses, a cooling fan behind a grille (spins) on the right
    for s in(-1,1):
        rod((s*.62,-.15,.4),(s*.62,.25,1.35),.05,RM);rod((s*.62,.25,1.35),(s*.62,.37,1.65),.028,LG)
        cyl(.05,.06,(s*.62,-.15,.4),DK,rot=(0,math.pi/2,0),n=12);cyl(.05,.06,(s*.62,.37,1.65),DK,rot=(0,math.pi/2,0),n=12)
        tube([(s*.62,-.1,.5),(s*.72,-.3,.8),(s*.66,-.3,1.25),(s*.55,-.36,1.4)],.018,0x1a1a1d)
    fc=(.63,.2,.62)
    cyl(.2,.06,(fc[0]-.02,fc[1],fc[2]),GM,rot=(0,math.pi/2,0),n=32);torus(.2,.02,(fc[0]+.01,fc[1],fc[2]),GR,rot=(0,math.pi/2,0),n=32,m=6)
    for i in range(5):box(.01,.38-abs(i-2)*.08,.012,(fc[0]+.025,fc[1],fc[2]-.14+i*.07),LG,bev=0)
    for i in range(5):a=i*TAU/5;box(.012,.07,.16,(fc[0]+.005,fc[1]+math.cos(a)*.08,fc[2]+math.sin(a)*.08),GR,'Gear',rot=(a,.0,0),bev=0)
    cyl(.04,.04,(fc[0],fc[1],fc[2]),DK,'Gear',rot=(0,math.pi/2,0),n=12)
    # the intake at the back: a mouth with flaps for belts, a funnel on top for good measure
    box(.6,.14,.36,(0,.66,.34),GM,bev=.03);box(.48,.02,.24,(0,.735,.33),0x121214,bev=0)
    for i in range(6):box(.07,.01,.22,(-.2+i*.08,.742,.33),0x26262a,bev=0)
    cyl(.28,.34,(-.0,.3,tz+.42),GR,r2=.1,n=24,rot=(math.pi,0,0));torus(.28,.02,(0,.3,tz+.59),DK,n=32,m=6);cyl(.26,.01,(0,.3,tz+.585),0x121214,n=24)
    rod((0,.3,tz+.25),(0,.3,tz-.02),.05,GR)
    # a flywheel at the back left (it turns), exhaust stacks, a control panel, lamps
    g2=(-.63,.35,.75)
    torus(.14,.025,g2,DK,'Gear2',rot=(0,math.pi/2,0),n=28,m=8);cyl(.04,.06,g2,LG,'Gear2',rot=(0,math.pi/2,0),n=12)
    for i in range(5):a=i*TAU/5;beam((g2[0],g2[1]+math.cos(a)*.03,g2[2]+math.sin(a)*.03),(g2[0],g2[1]+math.cos(a)*.13,g2[2]+math.sin(a)*.13),.02,GR,'Gear2')
    for x in(-.32,.32):cyl(.045,.5,(x,.6,1.25),DK,n=16);cyl(.06,.04,(x,.6,1.52),GM,n=16);box(.1,.01,.06,(x,.6,1.56),DK,rot=(.5,0,0),bev=0)
    box(.26,.05,.2,(-.55,-.47,.78),GM,rot=(.25,0,0),bev=.02);box(.2,.01,.13,(-.55,-.5,.79),0x5fd49a,'Glow',rot=(.25,0,0),bev=0)
    for i,c in enumerate((0xb23a2a,0xc9a23a,0x3f8a4a)):cyl(.018,.02,(-.62+i*.06,-.5,.66),c,rot=(math.pi/2,0,0),n=10)
    box(.22,.04,.14,(.52,-.46,.78),GM,bev=.02);cyl(.05,.01,(.52,-.485,.79),0xe9e3d2,rot=(math.pi/2,0,0));torus(.052,.006,(.52,-.49,.79),LG,rot=(math.pi/2,0,0),n=20,m=6)
    box(.005,.006,.04,(.52,-.495,.8),RM,rot=(0,.5,0),bev=0)
    for x,y in((-.5,-.36),(.5,.5)):cyl(.035,.04,(x,y,tz+.21),DK);sph(.045,(x,y,tz+.24),0xffa640,'Glow',half=True,sc=(1,1,1.2))
    # cable tray up the back pillars
    for x in(-.5,.5):box(.06,.04,.9,(x,.57,1.45),DK,bev=.005)
    finish({'Press':((0,0,0),(0,0,1)),'Gear':(fc,(1,0,0)),'Gear2':(g2,(1,0,0))});tgt=(0,0,.9);dist=4.6
elif WHICH=='comb':
    # the Combiner: a belt in on the left, one on the right; two rams press what they bring together in a glowing chamber; out at the front
    DK,GM,GR,LG,OR,TL,HZ=0x2c2e33,0x4b4f57,0x7f858e,0xaab0b8,0xd9772b,0x2f9a96,0xb8953a
    for x in(-.62,.62):
        box(.12,1.86,.03,(x,0,.015),DK);box(.03,1.86,.09,(x,0,.075),DK);box(.12,1.86,.03,(x,0,.135),DK)
        for y in(-.86,.86):box(.2,.12,.02,(x,y,.01),GM,bev=.005)
    for y in(-.6,.62):box(1.3,.1,.06,(0,y,.12),DK)
    box(1.42,1.5,.04,(0,.12,.17),GM,bev=.012)
    for i in range(8):box(.08,.02,.035,(-.6+i*.17,-.635,.205),HZ if i%2 else DK,bev=0)
    # the body: a drum on a square foot
    cyl(.60,.46,(0,.08,.42),DK,n=48,bev=.03);cyl(.64,.06,(0,.08,.24),GM,n=48,bev=.02);cyl(.64,.07,(0,.08,.68),GM,n=48,bev=.02)
    for i in range(18):
        a=TAU*i/18;sph(.013,(math.cos(a)*.642,.08+math.sin(a)*.642,.68),LG,seg=6,ring=4)
    # two intakes at belt height, left teal, right orange: a stub of belt running in under a round hood with a rubber curtain
    for s,c in((1,TL),(-1,OR)):
        box(.50,.46,.035,(s*.735,0,.265),0x1d1d20,bev=.004)
        for t in(-1,1):box(.50,.035,.09,(s*.735,t*.25,.29),GM,bev=.008);box(.50,.05,.012,(s*.735,t*.25,.338),GR,bev=.003);box(.05,.05,.24,(s*.93,t*.25,.13),DK,bev=.006)
        for x in(.968,.80):cyl(.03,.48,(s*x,0,.27),LG,rot=(math.pi/2,0,0),n=12)
        box(.34,.60,.10,(s*.62,0,.74),c,bev=.03)
        for t in(-1,1):box(.34,.06,.46,(s*.62,t*.30,.48),c,bev=.02)
        for t in range(6):box(.012,.075,.26,(s*.76,-.205+t*.082,.52),0x26262a,bev=.003)
        for k in range(3):box(.05,.02,.10,(s*(.52+k*.09),-.334,.62),DK,rot=(0,.5*s,0),bev=0)
        # a tank of it on top, seen through its window, with a pipe into the chamber
        cyl(.20,.46,(s*.60,.30,1.04),GR,n=32,bev=.03);cyl(.215,.05,(s*.60,.30,.84),DK,n=32);cyl(.215,.05,(s*.60,.30,1.24),DK,n=32);sph(.20,(s*.60,.30,1.265),c,sc=(1,1,.55),seg=28,ring=10,half=True)
        box(.10,.04,.28,(s*.60,.115,1.04),DK,bev=.015);box(.066,.03,.24,(s*.60,.105,1.04),0x46e0d4 if s>0 else 0xffa347,'Glow',bev=.01)
        for k in range(3):box(.05,.02,.010,(s*.60,.088,.97+k*.07),DK,bev=0)
        tube([(s*.60,.30,1.36),(s*.60,.30,1.62),(s*.42,.20,1.72),(s*.20,.10,1.70)],.045,c);cyl(.07,.04,(s*.60,.30,1.40),DK,n=16)
        # the ram: housing outside, a shiny rod and its head going in and out
        cyl(.135,.26,(s*.60,-.12,1.02),GM,rot=(0,math.pi/2,0),n=28,bev=.02);cyl(.15,.04,(s*.50,-.12,1.02),c,rot=(0,math.pi/2,0),n=28);cyl(.10,.06,(s*.745,-.12,1.02),DK,rot=(0,math.pi/2,0),n=20)
        box(.16,.20,.20,(s*.60,-.12,.82),DK,bev=.02)
        G='RamL' if s>0 else 'RamR'
        cyl(.05,.36,(s*.40,-.12,1.02),LG,G,rot=(0,math.pi/2,0),n=20);cyl(.12,.07,(s*.235,-.12,1.02),c,G,rot=(0,math.pi/2,0),n=28,bev=.015);cyl(.095,.03,(s*.19,-.12,1.02),LG,G,rot=(0,math.pi/2,0),n=24)
    # the chamber: an anvil where the two meet, the glowing heart, four posts and a domed lid
    cyl(.17,.14,(0,-.12,.78),GR,n=32,bev=.02);cyl(.12,.03,(0,-.12,.865),LG,n=28)
    sph(.075,(0,-.12,1.02),0xfff0a0,'Core',seg=20,ring=14)
    for x in(-.30,.30):
        for y in(-.36,.30):cyl(.035,.72,(x,y,1.06),LG,n=14);torus(.036,.010,(x,y,1.28),DK,n=14,m=6)
    box(.74,.80,.07,(0,-.03,1.44),GM,bev=.03);cyl(.30,.10,(0,-.03,1.52),DK,n=40,bev=.02);sph(.28,(0,-.03,1.56),GR,sc=(1,1,.75),seg=36,ring=12,half=True);torus(.285,.022,(0,-.03,1.57),HZ,n=40,m=8)
    # a big gear on the lid's front, a beacon on top
    gc=(0,-.45,1.44)
    cyl(.135,.05,gc,HZ,'Gear',rot=(math.pi/2,0,0),n=28);cyl(.05,.07,gc,DK,'Gear',rot=(math.pi/2,0,0),n=16)
    for i in range(10):a=TAU*i/10;box(.045,.05,.05,(gc[0]+math.cos(a)*.15,gc[1],gc[2]+math.sin(a)*.15),HZ,'Gear',rot=(0,-a,0),bev=.006)
    cyl(.06,.05,(0,-.03,1.785),DK,n=20);sph(.05,(0,-.03,1.81),0xffe08a,'Glow',half=True,sc=(1,1,1.3))
    # the way out: a round-topped portal and a stub of belt to the edge (y = -1)
    pw=.27;box(.60,.16,.52,(0,-.52,.45),GM,bev=.03);box(.54,.03,.32,(0,-.605,.42),0x121214,bev=0)
    torus(pw,.035,(0,-.615,.53),GR,rot=(math.pi/2,0,0),n=28,m=8,arc=math.pi);cyl(pw-.02,.02,(0,-.602,.53),0x121214,rot=(math.pi/2,0,0),n=24)
    for t in(-1,1):box(.07,.06,.30,(t*pw,-.615,.38),GR,bev=.015)
    for i in range(6):box(.075,.012,.20,(-.205+i*.082,-.60,.44),0x26262a,bev=.003)
    box(.46,.42,.035,(0,-.79,.265),0x1d1d20,bev=.004)
    for t in(-1,1):box(.035,.42,.09,(t*.25,-.79,.29),GM,bev=.008);box(.05,.42,.012,(t*.25,-.79,.338),GR,bev=.003);box(.05,.05,.24,(t*.25,-.93,.13),DK,bev=.006)
    for y in(-.62,-.968):cyl(.03,.48,(0,y,.27),LG,rot=(0,math.pi/2,0),n=12)
    # behind: a radiator and a cable loop
    box(.60,.10,.34,(0,.70,.42),GM,bev=.02)
    for i in range(7):box(.03,.05,.28,(-.24+i*.08,.76,.42),DK,bev=.006)
    tube([(-.2,.66,.60),(-.26,.78,.95),(-.10,.55,1.35),(0,.30,1.48)],.025,0x1a1a1d)
    finish({'RamL':((0,0,0),(1,0,0)),'RamR':((0,0,0),(-1,0,0)),'Gear':(gc,(0,1,0)),'Core':((0,-.12,1.02),(0,0,1))});tgt=(0,0,.75);dist=4.2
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
    box(.46,.46,.5,(0,0,.33),DKm,bev=.04);box(.5,.5,.05,(0,0,.6),GMm,bev=.02);box(.47,.47,.03,(0,0,.12),ORm,bev=.01)
    for s in(-1,1):
        box(.3,.02,.14,(0,s*.235,.3),BK,bev=.004)
        for i in range(4):box(.07,.01,.13,(-.11+i*.073,s*.247,.3),0x3b3b40,bev=0)
        box(.34,.03,.03,(0,s*.24,.385),ORm,bev=.006)
    for s in(-1,1):box(.02,.3,.16,(s*.235,0,.33),CR,bev=.008)
    cyl(.025,.1,(0,0,.67),IR);cyl(.13,.03,(0,0,.8),0xc9a23a,'Coin',rot=(math.pi/2,0,0),n=28);cyl(.1,.034,(0,0,.8),0xa8842a,'Coin',rot=(math.pi/2,0,0),n=28)
    box(.03,.04,.12,(0,0,.8),0xa87a1e,'Coin',bev=0)
    box(.16,.01,.04,(0,-.003,.64),BK,bev=0)
    finish({'Coin':((0,0,.8),(0,0,1))});tgt=(0,0,.4);dist=2.0
elif WHICH=='store':
    # a 3x3 storage container: skid, corrugated dark walls between corner posts, an intake with flaps in the middle of
    # every side (belt height), a window with crates behind it, a level display, a ladder to a roof with a hatch and vents
    HZ=0xb8953a;W=1.56;Z0,Z1=.16,1.3
    for x in(-.84,.84):box(.1,1.84,.12,(x,0,.06),DKm)
    for y in(-.84,.84):box(1.84,.1,.12,(0,y,.06),DKm)
    box(1.76,1.76,.04,(0,0,.14),GMm,bev=.01)
    for x in(-.84,.84):
        for y in(-.84,.84):box(.2,.2,.02,(x,y,.01),GMm,bev=.005);nut((x,y,.13),.02,LGm)
    for i in range(14):box(.12,.02,.05,(-.78+i*.12,-.89,.08),HZ if i%2 else DKm,bev=0)
    box(W,W,Z1-Z0,(0,0,(Z0+Z1)/2),GMm,bev=.02)
    # corrugation: ribs up every wall, broken where the intake and the window are
    for side in range(4):
        a=side*math.pi/2;ca,sa=math.cos(a),math.sin(a)
        for i in range(15):
            t=-.7+i*.1
            if abs(t)<.3:
                segs=[(.5,Z1-.05)] if side!=2 else [(.5,.68)]
            else:segs=[(Z0+.02,Z1-.05)]
            if side==2 and abs(t)>=.3 and abs(t)<.62:segs=[(Z0+.02,.68)]
            for z0,z1 in segs:
                x,y=t*ca-(W/2+.012)*sa,t*sa+(W/2+.012)*ca
                box(.04,.024,z1-z0,(x,-y if False else y,(z0+z1)/2),GRm if i%2 else 0x5d626b,rot=(0,0,a),bev=.004)
    # corner posts and frame rails
    for x in(-1,1):
        for y in(-1,1):box(.14,.14,Z1-Z0+.08,(x*(W/2),y*(W/2),(Z0+Z1)/2+.02),DKm,bev=.02);box(.18,.18,.05,(x*(W/2),y*(W/2),Z1+.08),GMm,bev=.01)
    for s in(-1,1):
        box(W,.1,.08,(0,s*(W/2),Z1+.02),DKm,bev=.01);box(.1,W,.08,(s*(W/2),0,Z1+.02),DKm,bev=.01)
        box(W,.08,.06,(0,s*(W/2),Z0+.03),DKm,bev=.01);box(.08,W,.06,(s*(W/2),0,Z0+.03),DKm,bev=.01)
    # the intakes, one in the middle of every side
    for side in range(4):
        a=side*math.pi/2;ca,sa=math.cos(a),math.sin(a);d=W/2+.05
        def at(u,v,z):return(u*ca-v*sa,u*sa+v*ca,z)
        box(.62,.12,.42,at(0,-d,.33),GRm,rot=(0,0,a),bev=.03);box(.5,.02,.28,at(0,-d-.055,.31),0x121214,rot=(0,0,a),bev=0)
        for i in range(6):box(.075,.012,.26,at(-.21+i*.084,-d-.062,.31),0x26262a,rot=(0,0,a),bev=.003)
        box(.62,.13,.04,at(0,-d,.55),ORm,rot=(0,0,a),bev=.01)
        box(.5,.14,.03,at(0,-d-.02,.24-.11),LGm,rot=(0,0,a),bev=.006)
        # an arrow pointing in, over the mouth
        box(.04,.012,.1,at(0,-d-.055,.68),HZ,rot=(0,0,a),bev=0)
        for s in(-1,1):box(.04,.012,.07,at(s*.025,-d-.055,.64),HZ,rot=(s*.0,0,a),bev=0) if False else box(.012,.012,.07,at(s*.024,-d-.055,.65),HZ,rot=(0,s*.8,a),bev=0)
    # front: a window with crates stacked behind it, a level display and a stencilled crate sign
    box(.9,.03,.36,(0,-W/2-.01,.9),DKm,bev=.01);box(.82,.02,.3,(0,-W/2-.022,.9),0x3d5866,bev=0)
    for i,(x,z,c) in enumerate([(-.28,.8,0x8a5a33),(-.1,.8,0x8a5a33),(.1,.8,0x9a6a3a),(.3,.8,0x8a5a33),(-.2,.98,0x7f858e),(.02,.98,0x8a5a33),(.22,.98,0xb86e2c)]):
        box(.16,.012,.15,(x,-W/2-.034,z),c,bev=.004);box(.16,.013,.02,(x,-W/2-.036,z),0x5a3a20,bev=0)
    for x in(-.14,.14):box(.02,.02,.3,(x,-W/2-.04,.9),DKm,bev=0)
    box(.92,.02,.02,(0,-W/2-.04,.9),DKm,bev=0)
    box(.26,.04,.34,(.6,-W/2-.02,.9),DKm,bev=.015)
    for i in range(5):box(.16,.01,.04,(.6,-W/2-.045,.78+i*.055),0x5fd49a if i<3 else 0x2a3a30,'Glow' if i<3 else 'Body',bev=0)
    box(.24,.02,.14,(-.6,-W/2-.02,1.12),ORm,bev=.01)
    for i,(x,z) in enumerate([(-.65,1.09),(-.56,1.09),(-.605,1.15)]):box(.07,.012,.05,(x,-W/2-.034,z),DKm,bev=0)
    # a ladder up the right side, a cable conduit up the back
    for y in(-.12,.12):box(.03,.03,1.24,(W/2+.13,y,.78),LGm,bev=.005);box(.12,.025,.025,(W/2+.07,y,1.3),LGm,bev=0)
    for z in range(9):box(.022,.24,.022,(W/2+.13,0,.32+z*.12),GRm,bev=0)
    for y in(-.12,.12):
        for z in(.35,1.15):box(.12,.02,.02,(W/2+.07,y,z),DKm,bev=0)
    rod((-.45,W/2+.04,.2),(-.45,W/2+.04,1.25),.03,DKm);rod((-.45,W/2+.04,1.25),(-.45,.4,1.36),.03,DKm)
    box(.18,.08,.22,(-.45,W/2+.06,.6),GMm,bev=.015);sph(.02,(-.45,W/2+.1,.64),0xb23a2a)
    # the roof: a raised hatch with a handwheel, two vent boxes, a lamp, a railing at the ladder
    box(W-.1,W-.1,.04,(0,0,Z1+.03),GRm,bev=.01)
    cyl(.28,.1,(0,0,Z1+.1),GMm,n=32);cyl(.26,.05,(0,0,Z1+.17),LGm,n=32,bev=.01);torus(.12,.015,(0,0,Z1+.22),ORm,n=24,m=6)
    for k in range(4):beam((0,0,Z1+.22),(math.cos(k*TAU/4)*.12,math.sin(k*TAU/4)*.12,Z1+.22),.015,ORm)
    for x in(-.5,.5):
        box(.36,.3,.16,(x,.45,Z1+.13),DKm,bev=.02)
        for i in range(5):box(.3,.02,.02,(x,.3-.0+i*0,Z1+.08+i*.03),GRm,bev=0) if False else box(.012,.26,.1,(x-.13+i*.065,.45,Z1+.22),GRm,bev=0)
    cyl(.035,.06,(-.6,-.6,Z1+.1),DKm);sph(.05,(-.6,-.6,Z1+.14),0x8ad8ff,'Glow',half=True,sc=(1,1,1.2))
    for y in(-.3,.3):rod((W/2-.06,y,Z1+.05),(W/2-.06,y,Z1+.4),.012,LGm)
    rod((W/2-.06,-.3,Z1+.4),(W/2-.06,.3,Z1+.4),.012,LGm)
    tgt=(0,0,.7);dist=4.4
if GROUPS:finish({})
export(OUT)
if PREV:preview(PREV,target=tgt,dist=dist,h=dist*.45,ang=-.5)
