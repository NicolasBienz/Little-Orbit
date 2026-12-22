"""Things for the Management branch (playstyle Manager): a fountain, a picnic table, a market stall, a diner counter, a hotel
desk and a little penguin enclosure. /tmp/bl/bin/python make_manage.py -- fount|picnic|stall|diner|hotel|zoo out.glb [preview.png]
Then: node tools/pack_plain.mjs out.glb models/m_<name>.glb. Moving parts carry a pivot and an axis, Glow is drawn unlit
(see mkit.py)."""
import sys,os,math,random;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mkit import *
argv=sys.argv[sys.argv.index('--')+1:];WHICH,OUT=argv[0],argv[1];PREV=argv[2] if len(argv)>2 else None
WD,WL,WDK,RD,CR,GN,GD,BL,ST,IR,WH=0xa9683a,0xcf9254,0x6e4022,0xd9472b,0xf6ead0,0x4f9a55,0xf2b52e,0x3d7fc4,0xb4bcc6,0x3a3a42,0xf7f4ec
X9=(math.pi/2,0,0);reset();tgt=(0,0,.7);dist=4.2;piv={}
def awning(x0,x1,y0,y1,z0,z1,n,cols,grp='Body',drop=.13):
    for k in range(n):
        a,b=x0+(x1-x0)*k/n,x0+(x1-x0)*(k+1)/n;p=[(y0,z0),(y0+(y1-y0)*.45,z0-(z0-z1)*.28),(y1,z1),(y1-.015,z1-drop)]
        V=[];F=[]
        for y,z in p:V+=[(a,y,z),(b,y,z)]
        for q in range(3):F.append((2*q,2*q+1,2*q+3,2*q+2))
        custom(V,F,cols[k%len(cols)],grp,solid=.025);cyl((b-a)/2,.028,((a+b)/2,y1-.015,z1-drop),cols[k%len(cols)],grp,rot=X9,n=16,bev=0)
def person(): pass
if WHICH=='fount':
    ring_of(20,.98,.16,lambda p,a:box(.32,.16,.32,(p.x,p.y,p.z),0xc9c2b4 if int(a*20/TAU+.5)%2 else 0xb8b0a1,rot=(0,0,a+math.pi/2),bev=.03))
    cyl(.95,.06,(0,0,.03),0x9b9488,n=40);cyl(.92,.16,(0,0,.12),0x4fb8ff,'Water',n=40,bev=0)
    for z,r,h in((.28,.17,.34),(.62,.10,.44)):cyl(r,h,(0,0,z),0xc9c2b4,n=20,r2=r*.8,bev=.015)
    def bowl(z,r):
        cyl(r*.25,.14,(0,0,z-.06),0xd8d1c2,n=36,r2=r,bev=0);torus(r,.045,(0,0,z+.03),0xc9c2b4,n=36);cyl(r*.95,.03,(0,0,z+.035),0x6fd0ff,'Water',n=36,bev=0)
    bowl(.50,.52);bowl(.94,.30);sph(.09,(0,0,1.07),0xc9c2b4);sph(.05,(0,0,1.17),GD)
    ring_of(4,.40,1.35,lambda p,a:None)
    for k in range(8):
        a=k*TAU/8;tube([(math.cos(a)*.30,math.sin(a)*.30,.97),(math.cos(a)*.42,math.sin(a)*.42,.90),(math.cos(a)*.47,math.sin(a)*.47,.54)],.022,0x9fe3ff,'Water',res=4)
        a+=TAU/16;tube([(math.cos(a)*.52,math.sin(a)*.52,.53),(math.cos(a)*.68,math.sin(a)*.68,.44),(math.cos(a)*.74,math.sin(a)*.74,.18)],.026,0x9fe3ff,'Water',res=4)
    tgt=(0,0,.5);dist=4.4
elif WHICH=='picnic':
    for k in range(5):box(1.5,.15,.05,(0,-.34+k*.17,.74),WL if k%2 else WD,bev=.012)
    for s in(-1,1):
        for k in range(2):box(1.5,.14,.05,(0,s*(.72+k*.16),.44),WL if k else WD,bev=.012)
        for t in(-1,1):beam((s*.55,t*.10,.72),(s*.55,t*.72,.02),.075,WDK)
        beam((s*.55,-.92,.40),(s*.55,.92,.40),.07,WDK)
    beam((-.55,0,.55),(.55,0,.55),.05,WDK)
    # the cloth, a basket, a pie and two cups
    for i in range(6):
        for j in range(4):box(.125,.125,.012,(-.31+i*.125,-.19+j*.125,.772),RD if (i+j)%2 else WH,bev=0)
    cyl(.16,.17,(-.48,.02,.85),0xc98f4a,n=20,r2=.19,bev=.01)
    for z in(.80,.85,.90):torus(.175+.1*(z-.8),.012,(-.48,.02,z),0x9a6630,n=24,m=6)
    torus(.16,.016,(-.48,.02,.93),0x9a6630,rot=X9,n=24,m=6,arc=math.pi);sph(.05,(-.52,.05,.96),RD);sph(.05,(-.43,-.02,.96),0x7ac34a)
    cyl(.14,.05,(.12,.05,.80),0xe0a24e,n=24,r2=.16,bev=.01);cyl(.135,.03,(.12,.05,.83),0xb8322a,n=24,bev=0)
    for a in(0,1.05,2.1):beam((.12+math.cos(a)*.14,.05+math.sin(a)*.14,.85),(.12-math.cos(a)*.14,.05-math.sin(a)*.14,.85),.022,0xe0a24e)
    for x,y in((.48,-.1),(.52,.18)):cyl(.045,.11,(x,y,.82),BL,n=16,r2=.055,bev=.006);cyl(.048,.01,(x,y,.87),WH,n=16,bev=0)
    tgt=(0,0,.5);dist=4.2
elif WHICH=='stall':
    for x in(-.72,.72):
        beam((x,-.42,0),(x,-.42,1.82),.075,WD);beam((x,.42,0),(x,.42,2.12),.075,WD)
    box(1.62,.80,.07,(0,0,.86),WL,bev=.015);box(1.5,.05,.78,(0,-.36,.45),WD,bev=.01)
    for k in range(7):box(.018,.055,.76,(-.63+k*.21,-.368,.45),WDK,bev=0)
    awning(-.86,.86,.50,-.78,2.16,1.72,9,(RD,WH));box(1.72,.05,.05,(0,.48,2.14),WD)
    # crates of fruit, tipped to the front
    R=random.Random(3)
    for i,(x,c) in enumerate(((-.50,RD),(-.05,0xf28a2a),(.0,0),(.40,0x7ac34a))):
        if not c:continue
        box(.40,.34,.12,(x,-.18,.96),WD,rot=(.25,0,0),bev=.012)
        for a in range(4):
            for b in range(3):sph(.052,(x-.14+a*.093,-.29+b*.10,1.02+b*.028+R.uniform(-.004,.004)),c,seg=10,ring=8);rod((x-.14+a*.093,-.29+b*.10,1.06+b*.028),(x-.13+a*.093,-.29+b*.10,1.085+b*.028),.005,WDK,n=5)
    # till, scales, a hanging sign with a coin
    box(.26,.24,.14,(.38,.20,.97),0x3f8f83,bev=.02);box(.24,.10,.16,(.38,.26,1.10),0x3f8f83,rot=(-.35,0,0),bev=.02);box(.18,.02,.08,(.38,.20,1.13),0xd8f2c0,rot=(-.35,0,0),bev=0)
    for a in range(4):
        for b in range(3):box(.03,.03,.02,(.31+a*.047,.10+b*.045,1.045),WH,bev=0)
    for x in(-.18,.18):rod((x,-.62,1.60),(x,-.62,1.46),.008,IR)
    cyl(.17,.04,(0,-.62,1.32),GD,'Coin',rot=X9,n=32,bev=.01);torus(.135,.012,(0,-.645,1.32),0xc98a16,'Coin',rot=X9,n=32,m=6);box(.03,.012,.15,(0,-.648,1.32),0xc98a16,'Coin',bev=0);box(.10,.012,.028,(0,-.648,1.35),0xc98a16,'Coin',bev=0);box(.10,.012,.028,(0,-.648,1.29),0xc98a16,'Coin',bev=0)
    rod((-.18,-.62,1.47),(.18,-.62,1.47),.012,IR);piv={'Coin':((0,-.62,1.47),(0,0,1))};tgt=(0,0,1.0);dist=5.4
elif WHICH=='diner':
    box(1.9,.50,.92,(0,.18,.46),0x3f8fa8,bev=.03);box(2.0,.66,.07,(0,.14,.955),WH,bev=.02);box(1.96,.04,.05,(0,-.20,.95),ST,bev=.008)
    for k in range(4):box(1.86,.02,.035,(0,-.075,.18+k*.05),ST,bev=.006)
    for i in range(12):
        for j in range(2):box(.155,.02,.10,(-.853+i*.155,-.078,.52+j*.10),RD if (i+j)%2 else WH,bev=0)
    for x in(-.62,0,.62):
        cyl(.19,.03,(x,-.52,.015),ST,n=24);cyl(.035,.62,(x,-.52,.32),ST,n=14);torus(.12,.014,(x,-.52,.20),ST,n=24,m=6);cyl(.20,.11,(x,-.52,.66),RD,n=28,bev=.035);torus(.20,.014,(x,-.52,.625),ST,n=28,m=6)
    # cake under glass, coffee machine, ketchup, a burger on a plate, the order bell
    cyl(.15,.02,(-.70,.12,1.0),ST,n=24);cyl(.12,.11,(-.70,.12,1.065),0x7a4526,n=24,bev=.012);cyl(.123,.03,(-.70,.12,1.13),0xff9ac0,n=24,bev=.01);sph(.025,(-.70,.12,1.16),RD)
    box(.34,.26,.42,(.62,.22,1.20),ST,bev=.03);box(.26,.02,.14,(.62,.085,1.28),IR,bev=.006);cyl(.05,.10,(.56,.06,1.06),WH,n=16);cyl(.05,.10,(.69,.06,1.06),WH,n=16);sph(.022,(.52,.075,1.35),0xff5040,'Glow');sph(.022,(.60,.075,1.35),0x70ff70,'Glow')
    cyl(.14,.02,(-.15,.0,1.0),WH,n=24);cyl(.085,.04,(-.15,0,1.03),0xd99a4e,n=20,bev=.01);cyl(.092,.02,(-.15,0,1.055),0x5a9a3a,n=14,bev=0);cyl(.085,.03,(-.15,0,1.075),0x6a3a20,n=20,bev=.008);sph(.09,(-.15,0,1.09),0xe0a24e,half=True,sc=(1,1,.75))
    cyl(.035,.13,(.16,.02,1.055),RD,n=14);cyl(.02,.05,(.16,.02,1.14),WH,n=10,r2=.006);cyl(.035,.13,(.25,.05,1.055),GD,n=14);cyl(.02,.05,(.25,.05,1.14),WH,n=10,r2=.006)
    # the board overhead, on two posts, with a neon arrow
    for x in(-.92,.92):rod((x,.38,.9),(x,.38,2.05),.028,ST)
    box(1.96,.07,.46,(0,.38,1.86),0x24303a,bev=.02);box(1.98,.05,.03,(0,.36,2.10),RD);box(1.98,.05,.03,(0,.36,1.62),RD)
    for x,w,z in((-.60,.44,1.96),(-.64,.34,1.88),(-.58,.48,1.80),(-.66,.30,1.72)):box(w,.01,.026,(x,.34,z),0xf0ead8,bev=0)
    torus(.13,.018,(.12,.335,1.86),0xffc24a,'Glow',rot=X9,n=28,m=8);cyl(.075,.02,(.12,.335,1.86),0xff6a5a,'Glow',rot=X9,n=24,bev=0)
    for a,b in(((.42,1.86),(.80,1.86)),((.80,1.86),(.70,1.95)),((.80,1.86),(.70,1.77))):rod((a[0],.335,a[1]),(b[0],.335,b[1]),.016,0x6fe8ff,'Glow',n=8)
    tgt=(0,0,1.0);dist=5.6
elif WHICH=='hotel':
    box(1.7,.50,.98,(0,0,.49),0x7a3f28,bev=.025);box(1.8,.62,.07,(0,-.02,1.0),0xe9dcc4,bev=.02);box(1.74,.03,.05,(0,-.25,.06),GD,bev=.006)
    for x in(-.56,0,.56):box(.46,.02,.62,(x,-.255,.50),0x94502f,bev=.01);box(.36,.02,.50,(x,-.262,.50),0x7a3f28,bev=.01);cyl(.05,.02,(x,-.275,.50),GD,rot=X9,n=20)
    # the bell, the guest book, a lamp
    cyl(.085,.02,(.28,-.10,1.045),0x54301c,n=24);sph(.075,(.28,-.10,1.05),GD,'Bell',half=True,sc=(1,1,.85));sph(.014,(.28,-.10,1.12),GD,'Bell')
    box(.34,.24,.03,(-.12,-.08,1.05),0x2f5f9a,rot=(0,0,.12),bev=.008);box(.31,.21,.02,(-.12,-.08,1.07),WH,rot=(0,0,.12),bev=0);rod((.0,-.02,1.09),(.10,.05,1.16),.008,IR)
    cyl(.07,.02,(-.62,.02,1.045),GD,n=20);rod((-.62,.02,1.05),(-.62,.02,1.30),.014,GD);cyl(.15,.17,(-.62,.02,1.37),0xffe2a0,'Glow',n=24,r2=.09,bev=0)
    # behind: the key rack, with a pediment
    for x in(-.80,.80):box(.10,.10,2.0,(x,.62,1.0),0x7a3f28,bev=.015)
    box(1.7,.07,1.10,(0,.64,1.42),0xa35a34,bev=.015);box(1.84,.14,.10,(0,.62,2.02),0x7a3f28,bev=.02)
    R=random.Random(5)
    for i in range(7):
        for j in range(3):
            x,z=-.60+i*.20,1.10+j*.30;box(.16,.04,.24,(x,.60,z),0x5a2f1c,bev=.006);cyl(.012,.03,(x,.575,z+.07),GD,rot=X9,n=8,bev=0)
            if R.random()<.72:torus(.022,.006,(x,.56,z+.045),GD,rot=X9,n=12,m=5);box(.012,.01,.07,(x,.56,z-.01),GD,bev=0);box(.035,.012,.05,(x,.555,z-.07),(RD,BL,GN)[(i+j)%3],bev=.004)
    for k in range(5):sph(.045,(-.24+k*.12,.55,2.16 if k!=2 else 2.20),GD,sc=(.9,.5,1.2),seg=5,ring=4)
    # luggage on the floor at the side
    box(.46,.20,.34,(1.18,-.12,.17),0xc98a3e,bev=.03);box(.36,.18,.24,(1.16,-.12,.46),0x3f8f83,bev=.03);torus(.06,.014,(1.16,-.12,.585),IR,rot=X9,n=16,m=6,arc=math.pi)
    for x in(1.04,1.32):box(.04,.21,.345,(x,-.12,.17),WDK,bev=.004)
    for x,z,c in((1.12,.22,RD),(1.24,.12,WH)):cyl(.035,.01,(x,-.225,z),c,rot=X9,n=14,bev=0)
    piv={'Bell':((.28,-.10,1.05),(1,0,0))};tgt=(.1,.1,1.0);dist=5.6
elif WHICH=='zoo':
    cyl(1.42,.08,(0,0,.04),0xd9cdb4,n=48,bev=.02);cyl(.86,.05,(.28,-.18,.075),0x4fb8ff,'Water',n=36,bev=0);torus(.88,.05,(.28,-.18,.085),0xb9c4cc,n=36)
    # snowy rocks at the back
    for x,y,r,s,c in((-.62,.62,.46,1,0x9fb0c0),(-.10,.86,.52,2,0x8d9fb0),(.52,.84,.38,3,0x9fb0c0),(-.98,.22,.32,4,0x8d9fb0)):
        rock(r,(x,y,r*.42),c,seed=s);sph(r*.72,(x,y,r*1.02),WH,sc=(1,1,.42),seg=16,ring=10)
    # the railing, open at the back
    n=26
    for k in range(n):
        a=math.radians(-200+220*k/(n-1));p=(math.cos(a)*1.36,math.sin(a)*1.36);rod((p[0],p[1],.06),(p[0],p[1],.66),.022,GN,n=8);sph(.035,(p[0],p[1],.68),GD,seg=8,ring=6)
    for z in(.22,.58):tube([(math.cos(math.radians(-200+220*k/24))*1.36,math.sin(math.radians(-200+220*k/24))*1.36,z) for k in range(25)],.022,GN,res=3)
    # penguins
    def pen(x,y,g,rz,s=1,arms=.5):
        c,sn=math.cos(rz),math.sin(rz)
        def P(u,v,w):return (x+(u*c-v*sn)*s,y+(u*sn+v*c)*s,.10+w*s)
        sph(.17*s,P(0,0,.22),0x23283a,g,sc=(1,.92,1.25),rot=(0,0,rz),seg=20,ring=14);sph(.145*s,P(0,-.045,.20),WH,g,sc=(1,.85,1.2),rot=(0,0,rz),seg=20,ring=14)
        sph(.125*s,P(0,-.01,.46),0x23283a,g,rot=(0,0,rz),seg=20,ring=14)
        for q in(-1,1):
            sph(.045*s,P(q*.045,-.088,.475),WH,g,sc=(1,.7,1.15),rot=(0,0,rz),seg=12,ring=8);sph(.022*s,P(q*.045,-.122,.475),0x15121f,g,sc=(1,.7,1.4),rot=(0,0,rz),seg=10,ring=8)
            sph(.10*s,P(q*.17,.0,.24),0x23283a,g,sc=(.26,.62,1.15),rot=(0,q*-arms,rz),seg=12,ring=8);sph(.07*s,P(q*.075,-.07,.02),0xf59a2a,g,sc=(1,1.35,.4),rot=(0,0,rz),seg=12,ring=8)
        cyl(.036*s,.09*s,P(0,-.16,.435),0xf59a2a,g,rot=(math.pi/2,0,rz),n=12,r2=.004,bev=0)
    pen(-.55,-.35,'PenA',-.3,1.15,.9);pen(-.30,.30,'PenB',.5,.95,.3);pen(.62,.42,'PenC',.9,.8,.6)
    # a ticket sign
    rod((1.16,-1.02,0),(1.16,-1.02,1.02),.035,WD);box(.62,.06,.36,(1.16,-1.05,1.08),WL,bev=.02);box(.54,.02,.28,(1.16,-1.085,1.08),0x2f8f83,bev=.01)
    sph(.07,(1.06,-1.10,1.09),0x23283a,sc=(1,.3,1.2));sph(.055,(1.06,-1.112,1.08),WH,sc=(1,.3,1.15));cyl(.075,.012,(1.28,-1.098,1.08),GD,rot=X9,n=20,bev=0)
    piv={'PenA':((-.55,-.35,.10),(0,1,0)),'PenB':((-.30,.30,.10),(0,1,0)),'PenC':((.62,.42,.10),(0,1,0))};tgt=(0,0,.5);dist=6
finish(piv);export(OUT)
if PREV:preview(PREV,target=tgt,dist=dist*.72,h=dist*.32)
