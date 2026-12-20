"""Cartoon machines for the skill tree: the Drill rig (mining), the Wind turbine and the Coal generator (factory).
/tmp/bl/bin/python make_machines.py -- drill|wind|gen out.glb [preview.png]
Then: node tools/pack_plain.mjs out.glb models/m_<name>.glb. Moving parts are separate meshes with a pivot and an axis
(node extras): Drill: Bit (spins, bobs), Wheel (flywheel). Wind: Rotor, Cups (anemometer). Gen: Fly (flywheel), Piston,
Needle (gauge). Glow is drawn unlit."""
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mkit import *
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:];WHICH,OUT=argv[0],argv[1];PREV=argv[2] if len(argv)>2 else None
Y,YD,RD,IR,ST,BR,BK,CR,WD,ROCK,ORE,GL=0xf2c12e,0xd9961e,0xd9472b,0x3a3a42,0xa3acb4,0xcfa23a,0x202024,0xf1e8d2,0x8a5a33,0x857a6e,0x5b5550,0xff9a2a
GREEN,COP,CONC,BLU=0x4f8a4a,0xc87533,0xb9b3a6,0x3d6a94
reset()
def hazard(x0,x1,y,z,h,d=.022,w=.1,vertical=False,alongY=False):
    n=int(round((x1-x0)/w))
    for i in range(n):
        c=x0+(i+.5)*(x1-x0)/n
        if alongY:box(d,(x1-x0)/n,h,(y,c,z),Y if i%2 else BK,bev=.004)
        else:box((x1-x0)/n,d,h,(c,y,z),Y if i%2 else BK,bev=.004)
if WHICH=='drill':
    # skids: two I-beams with bolt heads and lifting eyes
    for y in(-.38,.38):
        box(1.34,.13,.03,(0,y,.015),IR);box(1.34,.03,.1,(0,y,.08),IR);box(1.34,.13,.03,(0,y,.145),IR)
        for x in(-.6,-.3,0,.3,.6):nut((x,y-.045,.165),.016,ST)
        for x in(-.67,.67):torus(.04,.012,(x,y,.1),YD,rot=(math.pi/2,0,0),n=16,m=6)
    # deck: tread plate with a hazard-striped rim and a hole in the middle
    box(1.22,.92,.05,(0,0,.185),ST)
    for i in range(10):
        for j in range(7):
            box(.05,.012,.006,(-.5+i*.11+(j%2)*.05,-.36+j*.12,.212),0x8b949c,rot=(0,0,.6 if (i+j)%2 else -.6),bev=0)
    hazard(-.61,.61,-.47,.2,.06);hazard(-.61,.61,.47,.2,.06);hazard(-.46,.46,-.62,.2,.06,alongY=True);hazard(-.46,.46,.62,.2,.06,alongY=True)
    # the derrick: four tapered yellow legs with X braces on every side, a ladder up the front
    B=[(-.33,-.3),(.33,-.3),(.33,.3),(-.33,.3)];T=[(-.1,-.09),(.1,-.09),(.1,.09),(-.1,.09)];z0,z1=.21,2.3
    P=lambda k,z:(B[k][0]+(T[k][0]-B[k][0])*(z-z0)/(z1-z0),B[k][1]+(T[k][1]-B[k][1])*(z-z0)/(z1-z0),z)
    for k in range(4):beam(P(k,z0),P(k,z1),.065,Y);box(.13,.13,.03,(B[k][0],B[k][1],.225),IR)
    lv=[.21,.75,1.3,1.82,2.3]
    for a,b in zip(lv,lv[1:]):
        for k in range(4):
            k2=(k+1)%4
            if k==0 and b<1.5:continue   # the front stays open (the V-door) so you can see the drill string turning
            beam(P(k,b),P(k2,b),.04,Y);beam(P(k,a),P(k2,b),.028,YD);beam(P(k2,a),P(k,b),.028,YD)
    # crown block with two sheaves, a beacon in a cage on top
    box(.34,.3,.14,(0,0,2.38),RD,bev=.02)
    for x in(-.07,.07):cyl(.09,.04,(x,-.17,2.38),BR,rot=(math.pi/2,0,0));cyl(.025,.06,(x,-.17,2.38),IR,rot=(math.pi/2,0,0))
    cyl(.07,.05,(0,0,2.475),IR);sph(.06,(0,0,2.5),GL,'Glow',half=True,sc=(1,1,1.3))
    for a in range(4):rod((math.cos(a*TAU/4)*.07,math.sin(a*TAU/4)*.07,2.5),(math.cos(a*TAU/4)*.07,math.sin(a*TAU/4)*.07,2.6),.007,IR)
    torus(.07,.008,(0,0,2.6),IR,n=20,m=6);torus(.07,.008,(0,0,2.55),IR,n=20,m=6)
    # cables from the sheaves down to the travelling block and swivel, with a hook
    for x in(-.08,.08):rod((x,-.17,2.3),(x*.4,-.02,1.86),.007,BK)
    box(.16,.12,.2,(0,0,1.78),RD,bev=.02);cyl(.03,.05,(0,0,1.66),IR);torus(.035,.01,(0,-.0,1.62),IR,rot=(math.pi/2,0,0),n=16,m=6,arc=4.4)
    # rotary table on the deck: a bolted iron drum with a gear ring
    cyl(.2,.08,(0,0,.25),IR,n=32);cyl(.17,.02,(0,0,.3),ST,n=32)
    ring_of(24,.2,.25,lambda p,a:box(.025,.02,.07,(p.x,p.y,p.z),IR,rot=(0,0,a),bev=0))
    ring_of(8,.14,.31,lambda p,a:nut((p.x,p.y,p.z),.012,BR))
    # the drill string (spins): a square red-and-steel kelly, a collar, the auger flight below
    box(.075,.075,1.0,(0,0,1.18),RD,'Bit',bev=.01)
    for z in(.72,1.0,1.4,1.66):cyl(.055,.04,(0,0,z),ST,'Bit')
    cyl(.035,.6,(0,0,.6),ST,'Bit')
    V=[];F=[];N=90;turns=3.2
    for i in range(N+1):
        t=i/N;a=t*turns*TAU;z=.33+t*.36;ro=.13-.03*t
        V+=[(math.cos(a)*.03,math.sin(a)*.03,z),(math.cos(a)*ro,math.sin(a)*ro,z)]
        if i:F.append((2*i-2,2*i-1,2*i+1,2*i))
    custom(V,F,0xc9d1d8,'Bit',solid=.018)
    # the motor on the right: red block, cooling fins, exhaust stack, flywheel (spins) and a drive shaft to the table
    box(.36,.46,.34,(.42,.06,.39),RD,bev=.03);box(.38,.48,.04,(.42,.06,.575),IR,bev=.01)
    for i in range(7):box(.3,.02,.26,(.42,.3+0*i,.39),IR) if i==0 else box(.02,.06,.26,(.28+i*.04,.31,.39),IR,bev=.004)
    box(.12,.01,.07,(.42,-.175,.46),BR,bev=.003)
    for x in(.33,.51):nut((x,-.17,.5),.012,IR,rot=(math.pi/2,0,0))
    cyl(.035,.45,(.52,.2,.82),IR);cyl(.05,.035,(.52,.2,1.06),BK);box(.11,.01,.08,(.52,.2,1.1),BK,rot=(.6,0,0),bev=0)
    fw=(.42,-.22,.36)
    torus(.15,.024,fw,IR,'Wheel',rot=(math.pi/2,0,0),n=40,m=8);cyl(.045,.06,fw,ST,'Wheel',rot=(math.pi/2,0,0))
    for i in range(6):a=i*TAU/6;beam((fw[0]+math.cos(a)*.04,fw[1],fw[2]+math.sin(a)*.04),(fw[0]+math.cos(a)*.14,fw[1],fw[2]+math.sin(a)*.14),.024,RD,'Wheel')
    for i in range(20):a=i*TAU/20;box(.03,.035,.03,(fw[0]+math.cos(a)*.175,fw[1],fw[2]+math.sin(a)*.175),IR,'Wheel',rot=(0,-a,0),bev=0)
    cyl(.02,.06,(fw[0],fw[1]-.03,fw[2]),BR,'Wheel',rot=(math.pi/2,0,0))
    rod((.24,.0,.28),(.17,0,.28),.022,IR);cyl(.035,.04,(.24,0,.28),BR,rot=(0,math.pi/2,0))
    # control panel on the left: a post, a tilted board with two gauges, buttons, levers and a green lamp
    box(.08,.08,.5,(-.48,-.2,.46),IR);
    import mathutils
    pr=(-.6,0,0)
    box(.3,.06,.2,(-.48,-.2,.75),0x5d7a8c,rot=pr,bev=.015)
    for x in(-.08,.0):
        cyl(.045,.012,(-.48+x+.04,-.245,.78),CR,rot=(math.pi/2-.6,0,0));torus(.047,.006,(-.48+x+.04,-.25,.78),BR,rot=(math.pi/2-.6,0,0),n=20,m=6)
        box(.006,.004,.035,(-.48+x+.04,-.255,.79),RD,rot=(-.6,0,.5+x*8),bev=0)
    for i,c in enumerate((RD,GREEN,Y)):cyl(.014,.014,(-.39,-.24+i*0,.7+i*.04-.0),c,rot=(math.pi/2-.6,0,0))
    for x in(-.56,-.5):rod((x,-.22,.66),(x,-.32,.74),.008,ST);sph(.02,(x,-.32,.74),RD)
    sph(.025,(-.48,-.17,.88),0x6aff6a,'Glow');cyl(.03,.02,(-.48,-.17,.86),IR)
    # a hose from the panel to the motor, along the deck
    tube([(-.44,-.18,.24),(-.2,-.38,.23),(.1,-.38,.23),(.3,-.15,.3)],.016,BK)
    # an oil can and a toolbox on the deck, ore spilling out round the front
    cyl(.05,.1,(-.3,.3,.27),RD);cyl(.012,.12,(-.27,.28,.36),RD,rot=(0,.7,0));cyl(.03,.02,(-.3,.3,.33),ST)
    box(.22,.1,.09,(-.38,.33,.265),BLU,bev=.01);rod((-.45,.33,.32),(-.31,.33,.32),.008,ST)
    import random;R=random.Random(4)
    for i in range(16):
        a=R.uniform(-1.2,1.2)-math.pi/2;r=R.uniform(.6,.95);rock(R.uniform(.04,.09),(math.cos(a)*r,math.sin(a)*r*.9,.03),[ROCK,ORE,0x9b8f82][i%3],sc=(1,1,.7),seed=i)
    for i in range(5):a=R.uniform(-1,1)-math.pi/2;r=R.uniform(.6,.85);rock(.035,(math.cos(a)*r,math.sin(a)*r*.9,.06),0xf2c94c,seed=40+i)
    finish({'Bit':((0,0,0),(0,0,1)),'Wheel':(fw,(0,1,0))});tgt=(0,0,1.2);dist=5.2
elif WHICH=='wind':
    # concrete footing with a bolt ring, the tower flange
    cyl(.58,.16,(0,0,.08),CONC,n=8,bev=.02,smooth=False);cyl(.5,.04,(0,0,.17),0xa9a397,n=8,bev=.01,smooth=False)
    ring_of(16,.36,.2,lambda p,a:(nut((p.x,p.y,p.z),.022,IR),cyl(.008,.05,(p.x,p.y,p.z+.02),ST,n=8)))
    cyl(.33,.05,(0,0,.215),ST,n=32)
    # the tapered tower, sections bolted together, red bands near the top
    cyl(.27,3.7,(0,0,2.09),CR,n=40,r2=.14,bev=0)
    rr=lambda z:.27+(.14-.27)*(z-.24)/3.7
    for z in(1.3,2.5):cyl(rr(z)+.012,.05,(0,0,z),0xd8d0bc,n=40)
    for z in(3.25,3.5):cyl(rr(z)+.006,.12,(0,0,z),RD,n=40)
    # a door at the bottom with steps, a lamp over it, a small window higher up
    box(.18,.06,.36,(0,-.255,.47),BLU,bev=.012);box(.22,.04,.04,(0,-.27,.67),IR);sph(.012,(.06,-.29,.47),BR)
    box(.24,.12,.04,(0,-.34,.27),CONC);box(.24,.12,.04,(0,-.36,.23),CONC)
    sph(.025,(0,-.27,.72),0xffe08a,'Glow');cyl(.035,.02,(0,-.265,.745),IR,rot=(math.pi/2,0,0))
    cyl(.045,.02,(0,-rr(2.0)+.003,2.0),0x9bc6e0,rot=(math.pi/2,0,0));torus(.048,.008,(0,-rr(2.0)-.004,2.0),IR,rot=(math.pi/2,0,0),n=20,m=6)
    # a platform with a railing under the nacelle
    cyl(.34,.035,(0,0,3.9),ST,n=32)
    ring_of(14,.33,3.98,lambda p,a:rod((p.x,p.y,3.92),(p.x,p.y,4.06),.007,IR))
    torus(.33,.009,(0,0,4.06),IR,n=48,m=6);torus(.33,.006,(0,0,3.99),IR,n=48,m=6)
    # the nacelle: a rounded body on a yaw ring, vents, the anemometer and a red light at the back
    cyl(.15,.08,(0,0,3.96),IR)
    cyl(.2,.62,(0,.05,4.17),CR,rot=(math.pi/2,0,0),n=32,bev=.03)
    sph(.2,(0,.36,4.17),CR,sc=(1,.9,1),rot=(-math.pi/2,0,0),half=True)
    for i in range(4):
        for s in(-1,1):box(.012,.08,.03,(s*.2,.05+i*.05,4.2),BK,bev=0)
    box(.02,.5,.02,(0,.05,4.375),RD,bev=0)
    rod((0,.28,4.36),(0,.28,4.52),.008,IR);sph(.02,(0,.4,4.34),0xff3030,'Glow')
    cz=4.54
    for i in range(3):
        a=i*TAU/3;rod((0,.28,cz),(math.cos(a)*.08,.28+math.sin(a)*.08,cz),.005,IR,'Cups');sph(.025,(math.cos(a)*.09,.28+math.sin(a)*.09,cz),RD,'Cups',half=True,rot=(math.pi/2,0,a))
    cyl(.012,.02,(0,.28,cz),IR,'Cups')
    # the rotor: hub, red nose cone with bolts, three chunky, twisted, tapering blades with red tips
    hc=(0,-.36,4.17)
    cyl(.17,.14,(0,-.31,4.17),CR,'Rotor',rot=(math.pi/2,0,0),n=32,bev=.02)
    cyl(.17,.26,(0,-.51,4.17),RD,'Rotor',rot=(math.pi/2,0,0),r2=.02,n=32,bev=0)
    ring_of(8,.12,0,lambda p,a:nut((p.x,-.39,4.17+p.y),.012,IR,'Rotor',rot=(math.pi/2,0,0)))
    for b in range(3):
        a0=b*TAU/3+.3;S=24;V=[];F=[];L=1.75;sec=10
        for i in range(S+1):
            t=i/S;r=.14+t*L;ch=(.27*(1-t)+.07*t)*(1.15 if t<.15 else 1) if t>.06 else .1;th=.055*(1-t)+.016*t;tw=.45*(1-t)
            for k in range(sec):
                u=k/sec*TAU;x=math.cos(u)*ch*.5;y=math.sin(u)*th*(1.2 if math.cos(u)<0 else .8)
                x,y=x*math.cos(tw)-y*math.sin(tw),x*math.sin(tw)+y*math.cos(tw)
                V.append((x,y,r))
            if i:
                for k in range(sec):F.append(((i-1)*sec+k,(i-1)*sec+(k+1)%sec,i*sec+(k+1)%sec,i*sec+k))
        F.append(tuple(range(sec-1,-1,-1)));F.append(tuple(S*sec+k for k in range(sec)))
        import bmesh as _b
        def place(Vs):
            out=[]
            for x,y,r in Vs:
                c,s=math.cos(a0),math.sin(a0);out.append((hc[0]+c*x-s*r,hc[1]+y,hc[2]+s*x+c*r))
            return out
        cut=int(S*.84)*sec
        custom(place(V[:cut+sec]),[f for f in F if max(f)<cut+sec and len(f)==4]+[F[-2]],CR,'Rotor')
        Vt=V[cut:];custom(place(Vt),[tuple(i-cut for i in f) for f in F if min(f)>=cut and len(f)==4]+[tuple(i-cut for i in F[-1])],RD,'Rotor')
    # a junction box by the footing with a conduit into the ground
    box(.16,.08,.2,(.36,-.3,.3),ST,bev=.012);box(.06,.005,.06,(.36,-.343,.33),Y,bev=0);rod((.36,-.3,.2),(.36,-.3,.0),.018,IR)
    finish({'Rotor':(hc,(0,-1,0)),'Cups':((0,.28,cz),(0,0,1))});tgt=(0,0,2.4);dist=8.5
elif WHICH=='gen':
    # iron skid
    for y in(-.3,.3):box(1.5,.11,.03,(0,y,.015),IR);box(1.5,.03,.08,(0,y,.07),IR);box(1.5,.11,.03,(0,y,.125),IR)
    for x in(-.6,0,.6):box(.06,.6,.05,(x,0,.125),IR)
    # the boiler: red barrel on saddles, brass bands, rows of rivets, a domed back
    bc=(.1,0,.62)
    for x in(-.2,.45):box(.1,.6,.28,(x,0,.28),IR,bev=.015)
    cyl(.36,1.0,bc,RD,rot=(0,math.pi/2,0),n=40,bev=.01)
    for x in(-.32,.05,.42):
        torus(.365,.02,(x,0,.62),BR,rot=(0,math.pi/2,0),n=48,m=6)
        ring_of(18,.38,0,lambda p,a,x=x:sph(.012,(x+.035,p.x,.62+p.y),IR,seg=6,ring=4))
    for i in range(14):sph(.012,(-.4+i*.075,0,.985),IR,seg=6,ring=4)
    sph(.36,(.6,0,.62),RD,sc=(1,1,.35),rot=(0,math.pi/2,0),half=True)
    nut((.73,0,.62),.03,BR,rot=(0,math.pi/2,0))
    # steam dome, whistle and safety valve on top
    cyl(.11,.12,(.15,0,1.02),BR);sph(.11,(.15,0,1.08),BR,half=True,sc=(1,1,.7))
    cyl(.015,.12,(.35,0,1.04),BR);cyl(.03,.07,(.35,0,1.13),BR,r2=.02);sph(.01,(.35,0,1.17),BR)
    cyl(.025,.08,(-.05,.1,1.0),ST);rod((-.05,.1,1.04),(.08,.1,1.06),.008,ST);sph(.022,(.09,.1,1.06),IR)
    # the firebox at the front with a glowing grate behind a slotted door, an ash drawer
    box(.34,.66,.66,(-.62,0,.5),IR,bev=.03);box(.36,.68,.04,(-.62,0,.84),0x2a2a30,bev=.01)
    box(.02,.3,.26,(-.8,0,.52),0x2a2a30,bev=.01)
    for i in range(4):box(.012,.22,.025,(-.812,0,.43+i*.055),GL,'Glow',bev=0)
    for z in(.42,.62):cyl(.02,.06,(-.81,.16,z),IR,rot=(math.pi/2,0,0))
    rod((-.83,-.1,.52),(-.83,-.04,.52),.012,BR);box(.02,.4,.08,(-.8,0,.24),0x2a2a30,bev=.008);rod((-.82,-.05,.24),(-.82,.05,.24),.01,BR)
    for y in(-.3,.3):
        for z in(.22,.78):nut((-.795,y,z),.015,ST,rot=(0,math.pi/2,0))
    # the chimney with a flared crown and soot
    cyl(.1,1.35,(-.62,.05,1.5),IR,r2=.085,n=24);cyl(.12,.05,(-.62,.05,.87),IR)
    cyl(.088,.14,(-.62,.05,2.24),IR,r2=.16,n=24,bev=0);cyl(.165,.03,(-.62,.05,2.32),BK,n=24);cyl(.1,.06,(-.62,.05,1.4),RD,n=24)
    # pressure gauge on a stand pipe (needle turns)
    gc=(-.3,-.25,1.12)
    rod((-.3,-.2,.92),(-.3,-.2,1.08),.012,BR);cyl(.07,.03,(gc[0],gc[1]+.02,gc[2]),BR,rot=(math.pi/2,0,0));cyl(.06,.01,(gc[0],gc[1],gc[2]),CR,rot=(math.pi/2,0,0))
    for i in range(9):a=-.8-i*.2;box(.004,.003,.014,(gc[0]+math.cos(a+math.pi/2)*.048,gc[1]-.006,gc[2]+math.sin(a+math.pi/2)*.048),BK,rot=(0,-(a),0),bev=0)
    box(.006,.004,.05,(gc[0],gc[1]-.01,gc[2]+.018),RD,'Needle',bev=0);cyl(.008,.012,(gc[0],gc[1]-.012,gc[2]),BK,'Needle',rot=(math.pi/2,0,0))
    # the steam engine on the front: a cylinder, the crosshead (slides) and a big flywheel (spins), the dynamo behind
    box(.34,.14,.16,(.0,-.43,.36),IR,bev=.02)
    cyl(.085,.3,(-.02,-.43,.36),GREEN,rot=(0,math.pi/2,0),bev=.01);for_x=[-.17,.13]
    for x in for_x:torus(.088,.01,(x,-.43,.36),BR,rot=(0,math.pi/2,0),n=24,m=6)
    box(.06,.05,.05,(.2,-.43,.36),BR,'Piston',bev=.008);rod((.13,-.43,.36),(.2,-.43,.36),.012,ST,'Piston')
    for z in(.32,.4):box(.24,.02,.015,(.25,-.43,z),IR,bev=0)
    fw=(.56,-.44,.36);FR=.3
    torus(FR,.035,fw,0x2e2e34,'Fly',rot=(math.pi/2,0,0),n=56,m=8);torus(FR-.04,.012,fw,RD,'Fly',rot=(math.pi/2,0,0),n=56,m=6)
    for i in range(6):
        a=i*TAU/6;beam((fw[0]+math.cos(a)*.05,fw[1],fw[2]+math.sin(a)*.05),(fw[0]+math.cos(a)*(FR-.03),fw[1],fw[2]+math.sin(a)*(FR-.03)),.03,0x2e2e34,'Fly',d=.02)
    cyl(.06,.08,fw,ST,'Fly',rot=(math.pi/2,0,0));nut((fw[0],fw[1]-.045,fw[2]),.025,BR,'Fly',rot=(math.pi/2,0,0))
    cyl(.018,.05,(fw[0]-.1,fw[1]+.03,fw[2]),BR,'Fly',rot=(math.pi/2,0,0))
    rod((fw[0],-.4,fw[2]),(fw[0],.1,fw[2]),.025,ST);box(.12,.08,.2,(fw[0],-.32,.25),IR,bev=.015)
    dz=(.56,.2,.36)
    cyl(.2,.34,dz,GREEN,rot=(math.pi/2,0,0),n=32,bev=.02)
    for y in(.08,.2,.32):torus(.203,.012,(dz[0],y,dz[2]),COP,rot=(math.pi/2,0,0),n=32,m=6)
    box(.14,.12,.08,(dz[0],dz[1],dz[2]+.23),IR,bev=.012)
    for x in(-.035,.035):cyl(.018,.05,(dz[0]+x,dz[1],dz[2]+.29),0xf4f1ea,n=12);cyl(.006,.03,(dz[0]+x,dz[1],dz[2]+.33),COP,n=8)
    # a cable from the dynamo to a little pole with a bulb, the coal pile with a shovel
    tube([(dz[0]+.035,dz[1],dz[2]+.34),(dz[0]+.2,dz[1]+.1,.9),(.95,.42,1.2)],.01,BK)
    rod((.95,.45,0),(.95,.45,1.3),.03,WD);box(.22,.04,.04,(.95,.45,1.22),WD);sph(.045,(.95,.4,1.3),0xfff0a0,'Glow',sc=(1,1,1.2));cyl(.02,.03,(.95,.4,1.25),BR)
    import random;R=random.Random(7)
    for i in range(26):
        a=R.uniform(0,TAU);r=R.uniform(0,.24)
        rock(R.uniform(.03,.06),(-1.0+math.cos(a)*r,-.32+math.sin(a)*r*.8,.02+max(0,.13-r*.5)),[0x1e1e22,0x2c2c33,0x383840][i%3],seed=i)
    rod((-1.02,-.3,.12),(-1.1,-.18,.6),.012,WD);box(.1,.012,.12,(-1.0,-.32,.09),ST,rot=(.3,0,.2),bev=0)
    # a pipe from the steam dome down to the engine
    tube([(.15,-.08,1.05),(.0,-.35,1.0),(-.08,-.43,.62),(-.12,-.43,.46)],.018,BR)
    finish({'Fly':(fw,(0,1,0)),'Piston':((0,0,0),(1,0,0)),'Needle':(gc,(0,1,0))});tgt=(0,0,.9);dist=4.5
export(OUT)
if PREV:preview(PREV,target=tgt,dist=dist*.62,h=dist*.22)
