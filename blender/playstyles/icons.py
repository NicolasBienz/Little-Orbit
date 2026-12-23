"""The nine playstyle pictures (see README.md). /tmp/bl/bin/python icons.py -- killer out.png"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from inkkit import *
argv=sys.argv[sys.argv.index('--')+1:];WHICH,OUT=argv[0],argv[1];PX=int(argv[2]) if len(argv)>2 else 720
reset();R=random.Random(4);WOOD,WD2,STEEL,DARK,GOLD,RED=0xb8743a,0x8a4f26,0xc3ccd8,0x4a4d5e,0xffc531,0xe2402f
X90=(math.pi/2,0,0)
def splat(r,n,seed,cx=0,cz=0,k=.5):
    """a round-lobed splash outline"""
    Q=random.Random(seed);A=[(TAU*(i+Q.uniform(-.2,.2))/n,Q.uniform(.75,1.15)) for i in range(n)];p=[]
    for q in range(n*14):
        a=TAU*q/(n*14);v=0
        for b,l in A:
            d=(a-b+math.pi)%TAU-math.pi;q_=abs(d)*n/1.9;v=max(v,l*(max(0,1-q_**1.5)))
        p.append((cx+math.cos(a)*r*(k+(1-k)*v),cz+math.sin(a)*r*(k+(1-k)*v)))
    return p
def killer():
    # an archery target on an easel, hit in the middle by a water shot, and the glove that did it
    for x in(-.42,.42):beam((x*.55,.12,.75),(x*1.25,.2,-1.0),.09,WOOD,'T')
    beam((0,.1,.8),(0,.75,-1.0),.09,WD2,'T')
    for r,c,y in((.74,0xf4e8cf,0),(.60,0x2c6fd1,-.035),(.44,0xe23a2c,-.07),(.28,0xffcf3a,-.105)):cyl(r,.1,(0,y,.12),c,'T',rot=X90,n=56,bev=.015)
    for a in range(12):cyl(.018,.03,(math.cos(a*TAU/12)*.67,-.055,.12+math.sin(a*TAU/12)*.67),DARK,'T',rot=X90,n=10,bev=0)
    place('T',(-.34,.35,.16),(0,-6,18),1.08)
    gloss(1);flat(splat(.56,8,3),0x2f9df0,'S',0,.05);flat(splat(.40,8,8),0x8fdcff,'S',-.03,.04);flat(splat(.20,7,2),0xf2fcff,'S',-.05,.03);place('S',(-.44,.02,.30),(0,0,0))
    for x,z,r,a in((-1.0,.72,.06,48),(-1.02,.02,.05,110),(-.22,.98,.055,-20),(.18,.62,.045,-60),(-.5,-.42,.045,185)):
        drop(r,0x45b8ff,'D');place('D',(x,-.2,z),(0,-a,0))
    drop(.125,0x45b8ff,'D');place('D',(-.12,-.5,.14),(0,128,0));drop(.055,0x45b8ff,'D');place('D',(-.02,-.5,-.10),(0,140,0))
    gloss(0);put_glove('finger_gun',(.50,-.62,-.44),(6,-16,192),3.05,True,sag=.10)
def fist_tool(loc,ang,s=3.3,tilt=0):
    """the fist closed round whatever is in group 'TOOL' (its handle along z through the origin, in world size)"""
    place('TOOL',(0,-.028,.03),(0,90,0),1/s,to='H');put_glove('fist',loc,(tilt,ang,0),s)
def tower(x,y,z,w,d,h,col,trim,rot,win=0xffe27a,nx=3,nz=5,dark=0x3b4668):
    box(w,d,h,(0,0,h/2),col,'B',bev=.02);box(w*1.12,d*1.1,.06,(0,0,h),trim,'B',bev=.015);box(w*.92,d*.9,.05,(0,0,h+.05),trim,'B')
    for i in range(nx):
        for k in range(nz):
            c=win if R.random()<.72 else dark;gloss(1);box(w/nx*.52,.03,h/nz*.5,((i+.5)*w/nx-w/2,-d/2-.005,(k+.62)*(h*.95)/nz),c,'B',bev=.006);gloss(0)
            box(w/nx*.62,.05,.02,((i+.5)*w/nx-w/2,-d/2-.01,(k+.62)*(h*.95)/nz-h/nz*.27),trim,'B',bev=.004)
    place('B',(x,y,z),(0,rot,0))
def builder():
    # three wonky towers, a crane behind them, and a hammer about to come down
    tower(-.72,.35,-.95,.46,.4,1.15,0x3fb4b8,0xf4e8cf,-7,nx=2,nz=5);tower(-.16,.55,-1.0,.52,.45,1.75,0xef6fa8,0xffd9ea,3,nx=3,nz=7);tower(.34,.2,-1.0,.46,.4,.95,0xffb347,0xfff0cf,6,nx=2,nz=4)
    # roof things: a water tank and an aerial
    cyl(.10,.17,(0,0,.16),WOOD,'W');cyl(.12,.09,(0,0,.29),RED,'W',r2=.01)
    for a in range(4):rod((math.cos(a*TAU/4+.7)*.08,math.sin(a*TAU/4+.7)*.08,.09),(math.cos(a*TAU/4+.7)*.1,math.sin(a*TAU/4+.7)*.1,-.02),.012,DARK,'W')
    place('W',(-.85,.35,.28),(0,-7,0));rod((0,0,0),(0,0,.24),.012,DARK,'W');sph(.03,(0,0,.25),RED,'W');place('W',(-.05,.5,.82),(0,3,0))
    Y=0xffc531
    for dx in(-.05,.05):
        for dy in(-.05,.05):rod((.62+dx,.9+dy,-1),(.62+dx,.9+dy,.98),.016,Y,'done')
    for k in range(11):z=-.9+k*.17;rod((.57,.85,z),(.67,.85,z+.17),.011,Y,'done');rod((.67,.85,z),(.57,.85,z),.011,Y,'done')
    rod((-.62,.9,1.0),(1.05,.9,1.0),.018,Y,'done');rod((-.62,.9,1.0),(.62,.9,1.18),.014,Y,'done');rod((.62,.9,1.0),(.62,.9,1.18),.02,Y,'done');rod((1.05,.9,1.0),(.62,.9,1.18),.014,Y,'done');box(.18,.14,.16,(1.0,.9,.93),DARK,'done')
    for k in range(9):x=-.62+k*.14;rod((x,.9,1.0),(x+.14,.9,1.0+.145*(k+1)/9.0),.009,Y,'done')
    rod((-.5,.9,1.0),(-.5,.9,.62),.008,INK,'done');box(.3,.12,.09,(-.5,.88,.56),0xc9543a,'done',bev=.01);box(.14,.12,.09,(-.5,.88,.65),0xd8674a,'done',bev=.01)
    # the claw hammer
    gloss(1);tube([(0,0,-.42),(0,0,0),(.01,0,.62)],.052,WOOD,'TOOL');cyl(.062,.36,(0,0,-.30),0x2c6fd1,'TOOL',bev=.02)
    box(.22,.17,.19,(0,0,.62),STEEL,'TOOL',bev=.03);cyl(.10,.13,(-.17,0,.62),STEEL,'TOOL',rot=(0,math.pi/2,0));cyl(.125,.09,(-.26,0,.62),0xe6ecf4,'TOOL',rot=(0,math.pi/2,0),bev=.02)
    flat([(.08,.72),(.2,.72),(.33,.66),(.42,.52),(.36,.57),(.24,.60),(.08,.56)],STEEL,'TOOL',-.075,.06);flat([(.08,.72),(.2,.72),(.33,.66),(.42,.52),(.36,.57),(.24,.60),(.08,.56)],STEEL,'TOOL',.015,.06);gloss(0)
    fist_tool((.46,-.75,-.50),-100,3.3)
def wrench(col,grp='TOOL',L=.55,r=.17,w=.055,th=.08):
    P=[(w,-L*.7),(w,L-r*.9)]+[(math.cos(math.radians(a))*r,L+math.sin(math.radians(a))*r) for a in range(-65,64,10)]+[(.07,L-.02),(-.07,L-.02)]+[(math.cos(math.radians(a))*r,L+math.sin(math.radians(a))*r) for a in range(117,246,10)]+[(-w,L-r*.9),(-w,-L*.7)]
    flat(P,col,grp,-th/2,th,bev=.012);torus(.075,.035,(0,0,-L*.7-.06),col,grp,rot=X90,n=24,m=8)
def automator():
    # meshing gears, a chimney whistling steam, a gauge, and the spanner that keeps it all going
    gloss(1);B=0xf0b23a
    gear(.44,.55,12,.16,B,'a',holes=6);place('a',(-.36,.2,.10),(0,6,0));gear(.25,.34,9,.15,0xe2503a,'a',holes=0);place('a',(.40,.24,.52),(0,12,0));gear(.21,.29,8,.15,0x5aa9e6,'a');place('a',(-.72,.1,-.60),(0,8,0));gear(.16,.23,8,.12,STEEL,'a');place('a',(-.90,.3,.66),(0,0,0))
    cyl(.13,.5,(0,0,0),0x7b8496,'p',n=28);cyl(.16,.08,(0,0,.26),DARK,'p',n=28);cyl(.16,.06,(0,0,-.1),0xe2503a,'p',n=28);place('p',(-.16,.55,.68),(0,-5,0))
    gloss(0);puff([(-.20,.5,1.02,.10),(-.34,.5,1.08,.08),(-.04,.5,1.08,.12),(.14,.5,1.02,.08),(.10,.55,1.16,.06)],0xffffff,'done');gloss(1)
    cyl(.21,.1,(0,0,0),DARK,'g',rot=X90,n=36);cyl(.17,.11,(0,-.01,0),0xfff6de,'g',rot=X90,n=36)
    for k in range(7):a=math.radians(210-k*40);beam((math.cos(a)*.15,-.07,math.sin(a)*.15),(math.cos(a)*.115,-.07,math.sin(a)*.115),.016,INK if k<5 else RED,'g')
    beam((0,-.08,0),(.09,-.08,.08),.022,RED,'g');sph(.028,(0,-.08,0),INK,'g');place('g',(-.10,-.05,-.66),(0,0,0))
    hose([(-.10,.12,-.75),(-.12,.15,-1.0),(-.12,.15,-1.4)],.05,0xc87533)
    wrench(STEEL,L=.72,r=.20);fist_tool((.52,-.7,-.55),-96,3.1)
def wizard():
    # a crooked hat with a star-studded band, a sparking wand
    n=48;bm=bmesh.new();rows=[];P,PD=0x7a4bd8,0x5a31ad
    for i in range(27):
        t=i/26;r=.44*(1-t)**.82*(1+.05*math.sin(t*17))+.004;x=.10*math.sin(t*2.2)-.42*max(0,t-.45)**1.5*2.0;z=1.32*t-.62*max(0,t-.62)**1.6*1.6;tl=-.9*max(0,t-.45)
        rows.append([bm.verts.new((x+math.cos(TAU*k/n)*r*math.cos(tl),math.sin(TAU*k/n)*r,z+math.cos(TAU*k/n)*r*math.sin(-tl))) for k in range(n)])
    for A,C in zip(rows,rows[1:]):
        for k in range(n):bm.faces.new((A[k],A[(k+1)%n],C[(k+1)%n],C[k]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);mkit._fin(mkit._obj(bm),P,'h',0,True,split=180)
    bm=bmesh.new();rows=[]
    for r,z in((.40,.05),(.55,.03),(.72,.02),(.80,.03),(.82,0),(.80,-.03),(.6,-.05),(.40,-.03)):rows.append([bm.verts.new((math.cos(TAU*k/n)*r,math.sin(TAU*k/n)*r,z+(r-.4)*.32*math.cos(2*TAU*k/n+.3)*.8)) for k in range(n)])
    for A,C in zip(rows,rows[1:]):
        for k in range(n):bm.faces.new((A[k],A[(k+1)%n],C[(k+1)%n],C[k]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);mkit._fin(mkit._obj(bm),PD,'h',0,True,split=180)
    gloss(1);lathe([(.44,.05),(.47,.06),(.455,.20),(.42,.20)],GOLD,'h');flat([(-.12,.02),(.12,.02),(.12,.24),(-.12,.24)],0xfff1b8,'h',-.50,.06,bev=.015);flat([(-.06,.075),(.06,.075),(.06,.185),(-.06,.185)],P,'h',-.515,.05)
    for x,z,r,rot,y in((.16,.46,.09,.2,-.31),(-.17,.40,.055,-.3,-.35),(-.04,.68,.06,.1,-.25),(.24,.32,.045,.5,-.34)):flat(star(5,r,r*.45,x,z,rot),GOLD,'h',y,.09)
    a0=[(math.cos(math.radians(a))*.11,math.sin(math.radians(a))*.11) for a in range(50,311,13)]+[(math.cos(math.radians(a))*.085+.04,math.sin(math.radians(a))*.085) for a in range(290,69,-13)];flat([(x+.02,z+.94) for x,z in a0],0xfff1b8,'h',-.17,.08)
    place('h',(-.34,.25,-.62),(6,-12,0),1.10)
    # the wand
    cyl(.038,1.15,(0,0,.28),0x4a3a66,'TOOL');cyl(.046,.16,(0,0,.82),0xffffff,'TOOL');cyl(.045,.10,(0,0,-.34),0xffffff,'TOOL');fist_tool((.60,-.7,-.72),-100,2.9)
    gloss(0);flat(star(8,.33,.13,rot=.1),0xffffff,'z',.02,.04);flat(star(8,.25,.10,rot=.1),GOLD,'z',-.01,.04);flat(star(8,.13,.06,rot=.4),0xffffff,'z',-.03,.04);place('z',(.45,-.8,.20),(0,0,0),1.12)
    for x,z,r,c in((.86,.60,.15,GOLD),(.10,.66,.11,0xffffff),(.52,.92,.10,0x7ff6ff),(.98,.12,.09,0xff8fd0),(-.92,.40,.13,GOLD),(-.70,.82,.09,0xffffff)):flat(star(4,r,r*.33,x,z),c,'done',-.5,.03)
def nugget(r,loc,sd):
    Q=random.Random(sd)
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=4,radius=r)
    from mathutils import noise
    for v in bm.verts:v.co*=1+.42*noise.noise(v.co*(1.5/r)+Vector((sd*3.1,0,0)))
    bmesh.ops.scale(bm,vec=(1.15,1,.88),verts=bm.verts);mkit._fin(mkit._obj(bm,loc,(Q.random(),Q.random(),Q.random())),GOLD,'done',0,True,split=180)
def miner():
    # a heap of gold and cut stones, a pickaxe over the shoulder
    for x,y,z,r,sd in((-.62,.4,-.72,.40,1),(.10,.5,-.80,.42,2),(-.98,.3,-.88,.28,5),(.62,.5,-.84,.36,7),(-.25,.7,-.45,.36,9)):rock(r,(x,y,z),0x8d93a8 if sd%2 else 0x767c94,'done',seed=sd)
    gloss(1)
    for x,y,z,r,sd in((-.30,-.05,-.68,.17,11),(-.60,-.15,-.80,.14,12),(.02,-.15,-.84,.16,13),(-.05,.2,-.42,.13,14),(-.86,-.1,-.62,.11,15),(.34,-.05,-.74,.12,16)):nugget(r,(x,y,z),sd)
    gem(.27,0x37b6ff,'done',(-.56,-.05,-.22),(62,-14,8),tall=1.15);gem(.20,0xff4a6a,'done',(-.10,-.2,-.50),(70,18,20),n=8,tall=1.1);gem(.17,0x3ddc84,'done',(-.90,-.1,-.36),(60,-25,0),n=6,tall=1.2);gem(.13,0xb06bff,'done',(-.36,-.3,-.86),(66,30,10),n=8);gem(.12,0xffffff,'done',(.20,-.3,-.92),(66,-20,0))
    # the pick
    tube([(0,0,-.55),(0,0,0),(0,0,.86)],.05,WOOD,'TOOL')
    for z in(-.44,-.38,-.32):torus(.052,.014,(0,0,z),0x5a2f18,'TOOL',n=20)
    o=[(-.72,.52),(-.60,.68),(-.40,.82),(-.16,.90),(0,.915),(.16,.90),(.40,.82),(.60,.68),(.72,.52)];i_=[(.52,.60),(.34,.70),(.14,.76),(0,.77),(-.14,.76),(-.34,.70),(-.52,.60)]
    flat(o+i_,STEEL,'TOOL',-.055,.11,bev=.02);box(.17,.17,.21,(0,0,.83),DARK,'TOOL',bev=.02);nut((0,-.09,.83),.035,0xe6ecf4,'TOOL',rot=X90)
    fist_tool((.50,-.75,-.46),-108,3.2);gloss(0)
    for x,z,r in((-.40,.10,.15),(-1.0,-.05,.11),(.02,-.24,.09)):flat(star(4,r,r*.3,x,z),0xffffff,'done',-.6,.02)
def rocket(grp,k=1):
    gloss(1);lathe([(.0,.62),(.05,.56),(.11,.44),(.155,.28),(.17,.08),(.165,-.10),(.13,-.26),(.10,-.30),(0,-.30)],0xf6f1e4,grp,n=36,split=70);lathe([(0,.635),(.055,.565),(.118,.44),(.125,.42)],RED,grp,n=36,split=70)
    lathe([(.158,-.13),(.172,-.13),(.168,-.17),(.152,-.18)],RED,grp,n=36);lathe([(.08,-.30),(.115,-.38),(.09,-.38),(.06,-.30)],DARK,grp,n=28)
    F=[(.13,-.02),(.30,-.22),(.32,-.46),(.24,-.38),(.12,-.26)]
    flat(F,RED,grp,-.025,.05,bev=.012);flat([(-x,z) for x,z in F][::-1],RED,grp,-.025,.05,bev=.012);box(.035,.16,.30,(0,-.19,-.22),RED,grp,bev=.012)
    torus(.078,.02,(0,-.155,.17),0xc3ccd8,grp,rot=(math.pi/2-.08,0,0),n=28);cyl(.075,.03,(0,-.148,.17),0x59c8ff,grp,rot=(math.pi/2-.08,0,0),n=28);gloss(0)
def explorer():
    # land, water, space: a mountain with a flag, a brass diving helmet in the waves, a rocket off to the stars
    bm=bmesh.new();n=7;ap=bm.verts.new((0,0,1.25));rr=[bm.verts.new((math.cos(TAU*k/n+.3)*.8*R.uniform(.9,1.1),math.sin(TAU*k/n+.3)*.6,0)) for k in range(n)]
    for k in range(n):bm.faces.new((rr[k],rr[(k+1)%n],ap))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);mkit._fin(mkit._obj(bm),0x5f8f5a,'m',0,False)
    bm=bmesh.new();ap=bm.verts.new((0,0,1.27));rr=[bm.verts.new((math.cos(TAU*k/14+.3)*(.8*(.36 if k%2 else .22))*1.05,math.sin(TAU*k/14+.3)*(.6*(.36 if k%2 else .22))*1.08,1.27-1.27*(.36 if k%2 else .22))) for k in range(14)]
    for k in range(14):bm.faces.new((rr[k],rr[(k+1)%14],ap))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);mkit._fin(mkit._obj(bm),0xffffff,'m',0,False);rod((0,0,1.2),(0,0,1.55),.016,DARK,'m');flat([(.01,1.55),(.26,1.50),(.17,1.44),(.27,1.37),(.01,1.36)],RED,'m',-.01,.02);place('m',(-.55,.75,-.98),(0,0,0),1.26)
    # the helmet
    gloss(1);BR,BD=0xe9a23b,0xb8702a;sph(.50,(0,0,0),BR,'d',seg=40,ring=26,sc=(1,1,1.04));lathe([(.36,-.36),(.50,-.46),(.62,-.52),(.66,-.60),(.60,-.64),(.3,-.62)],BD,'d',n=48,split=60);torus(.43,.05,(0,0,-.34),BR,'d',n=48)
    for k in range(14):a=TAU*k/14;sph(.035,(math.cos(a)*.61,math.sin(a)*.61,-.515),0xfff1b8,'d',seg=12,ring=8)
    def port(ax,ay,r):
        q=Matrix.Rotation(math.radians(ax),4,'Z')@Matrix.Rotation(math.radians(ay),4,'X');cyl(r*1.12,.10,(0,-.47,0),BD,'q',rot=X90,n=40);torus(r*1.05,.045,(0,-.525,0),BR,'q',rot=X90,n=40);cyl(r,.05,(0,-.515,0),0x2a6f9e,'q',rot=X90,n=40,bev=.01)
        flat([(-r*.62,r*.12),(-r*.30,r*.66),(-r*.08,r*.72),(-r*.52,-r*.10)],0xbfeaff,'q',-.545,.012)
        for x in(-r*.42,r*.42):rod((x,-.565,-r*.95),(x,-.565,r*.95),.018,BR,'q')
        rod((-r*.98,-.57,0),(r*.98,-.57,0),.018,BR,'q')
        for k in range(8):a=TAU*(k+.5)/8;sph(.026,(math.cos(a)*r*1.05,-.565,math.sin(a)*r*1.05),0xfff1b8,'q',seg=10,ring=8)
        for o in GROUPS.pop('q'):o.data.transform(q@o.matrix_world);o.matrix_world=Matrix.Identity(4);GROUPS.setdefault('d',[]).append(o)
    port(6,0,.25);port(78,0,.17);port(-66,0,.17);cyl(.09,.10,(0,0,.54),BD,'d');cyl(.13,.05,(0,0,.60),BR,'d');gloss(0)
    place('d',(.16,-.05,-.38),(8,0,8),1.0)
    # the sea in front
    def wave(y,z,col,ph,amp=.07):
        T=[(-1.4+2.8*k/60,z+amp*abs(math.sin(k/60*math.pi*5+ph))**.7) for k in range(61)];flat([(-1.4,-1.5)]+T+[(1.4,-1.5)],col,'done',y,.05)
    wave(-.72,-.88,0x2f9df0,.4);wave(-.86,-1.02,0x67c6ff,1.7,.06)
    for x,z,r in((.84,-.62,.05),(.92,-.44,.035),(.80,-.32,.025)):sph(r,(x,-.6,z),0xd8f4ff,'done')
    rocket('r');flat([(-.085,-.38),(-.14,-.55),(-.06,-.52),(0,-.74),(.06,-.52),(.14,-.55),(.085,-.38)],0xff8a2a,'r',-.02,.04);flat([(-.05,-.38),(-.05,-.50),(0,-.60),(.05,-.50),(.05,-.38)],0xffe27a,'r',-.05,.04);place('r',(.52,.35,.66),(0,38,0),.86)
    puff([(.06,.5,.22,.11),(-.08,.55,.12,.13),(.10,.6,.05,.10)],0xffffff,'done')
    for x,z,r in((.02,1.02,.12),(-.94,.86,.10),(1.0,.24,.10),(-.98,.30,.08)):flat(star(4,r,r*.33,x,z),0xfff1b8,'done',.6,.02)
def manager():
    # a corner cafe with a striped awning, and dinner served
    box(1.25,.5,1.25,(0,0,.62),0xffd9a0,'s',bev=.02);box(1.36,.56,.09,(0,0,1.27),0xc9543a,'s',bev=.02);box(1.25,.52,.16,(0,0,.08),0x8a4f26,'s',bev=.01)
    box(.30,.06,.66,(-.36,-.25,.42),0x2f8f83,'s',bev=.015);gloss(1);box(.20,.05,.30,(-.36,-.28,.55),0xbfeaff,'s',bev=.01);sph(.025,(-.26,-.30,.36),GOLD,'s');box(.56,.05,.44,(.22,-.25,.50),0xbfeaff,'s',bev=.01);gloss(0)
    for x in(-.06,.22,.50):box(.035,.08,.48,(x,-.26,.50),0xfff6de,'s',bev=.006)
    for z in(.26,.74):box(.62,.08,.04,(.22,-.26,z),0xfff6de,'s',bev=.006)
    box(.64,.16,.12,(.22,-.32,.20),0x8a4f26,'s',bev=.012)
    for k in range(6):sph(.055,(-.04+k*.105,-.34,.30),(0xff5f8a,0xffcf3a,0xffffff)[k%3],'s',seg=14,ring=10);sph(.05,(.0+k*.1,-.33,.27),0x4fae5a,'s',seg=12,ring=8)
    ns=10
    for k in range(ns):
        x0,x1=-.70+1.4*k/ns,-.70+1.4*(k+1)/ns;p=[(-.24,1.10),(-.42,1.05),(-.56,.96),(-.63,.86)];V=[];Fc=[]
        for y,z in p:V+=[(x0,y,z),(x1,y,z)]
        for q in range(3):Fc.append((2*q,2*q+1,2*q+3,2*q+2))
        custom(V,Fc,RED if k%2 else 0xffffff,'s',solid=.03);cyl(.07,.035,((x0+x1)/2,-.63,.85),RED if k%2 else 0xffffff,'s',rot=X90,n=20)
    cyl(.24,.09,(0,-.2,1.46),0x2f8f83,'s',rot=X90,n=40);cyl(.20,.10,(0,-.21,1.46),0xfff6de,'s',rot=X90,n=40);flat(star(5,.13,.06,0,1.46),GOLD,'s',-.29,.05);place('s',(-.28,.5,-1.0),(0,-4,-6),1.12)
    # the tray, the dome, the glove under it
    gloss(1);lathe([(0,0),(.50,0),(.60,.05),(.62,.05),(.52,-.035),(0,-.035)],0xd6dee8,'t',n=56,split=50);lathe([(.44,.02),(.45,.06),(.44,.16),(.38,.30),(.26,.41),(.10,.46),(0,.465)],0xe8eef6,'t',n=56,split=70);torus(.445,.022,(0,0,.035),GOLD,'t',n=56);sph(.055,(0,0,.52),GOLD,'t');cyl(.03,.06,(0,0,.475),GOLD,'t');gloss(0);place('t',(.36,-.75,-.22),(7,7,0),.92)
    put_glove('spread',(.40,-.62,-.66),(0,10,0),3.0,sag=.05,end=(.95,None,-1.5))
    for x in(.12,.62):tube([(x,-.6,.42),(x+.07,-.6,.54),(x-.05,-.6,.68),(x+.04,-.6,.82)],.022,0xffffff,'done')
def patch(pts,col,grp,A,B,C,off=.012):
    """an outline (x,z) laid onto the front of an ellipsoid A x B x C"""
    bm=bmesh.new();f=bm.faces.new([bm.verts.new((x,0,z)) for x,z in pts]);bmesh.ops.triangulate(bm,faces=[f])
    for ax in(0,2):
        for k in range(-16,17):
            no=[0,0,0];no[ax]=1;co=[0,0,0];co[ax]=k*.04;bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,dist=1e-5)
    for v in bm.verts:v.co.y=-B*math.sqrt(max(0,1-(v.co.x/A)**2-(v.co.z/C)**2))-off
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if sum(q.normal.y for q in bm.faces)>0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    return mkit._fin(mkit._obj(bm),col,grp,0,True,split=180)
def oval(cx,cz,rx,rz,a0=0,a1=360,rot=0,n=40,centre=False):
    p=[(cx,cz)] if centre else []
    for k in range(n+(1 if centre else 0)):
        a=math.radians(a0+(a1-a0)*k/n);x,z=math.cos(a)*rx,math.sin(a)*rz;c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));p.append((cx+x*c-z*s,cz+x*s+z*c))
    return p
def mask(grp,happy,col,cheek):
    A,B,C=.50,.30,.60;gloss(1);sph(1,(0,0,0),col,grp,sc=(A,B,C),seg=56,ring=40);torus(1,.045,(0,.01,0),col,grp,rot=X90,n=60)
    t=GROUPS[grp][-1];t.data.transform(t.matrix_world);t.matrix_world=Matrix.Identity(4);t.data.transform(Matrix.Diagonal((A*1.0,.8,C*1.0,1)));gloss(0)
    for s in(-1,1):
        if happy:
            patch(oval(s*.19,.13,.105,.155),INK,grp,A,B,C);patch(oval(s*.19,.13,.105,.155,100-(28 if s<0 else 28),150,centre=True) if False else [(s*.19,.13)]+[(s*.19+math.cos(math.radians(a))*.108,.13+math.sin(math.radians(a))*.16) for a in range(20,66,5)],0xffffff,grp,A,B,C,.02)
            patch(oval(s*.31,-.10,.075,.05),cheek,grp,A,B,C)
            patch([(s*.19+math.cos(math.radians(a))*.13,.27+math.sin(math.radians(a))*.10) for a in range(20,161,10)]+[(s*.19+math.cos(math.radians(a))*.115,.255+math.sin(math.radians(a))*.075) for a in range(160,19,-10)],INK,grp,A,B,C)
        else:
            patch([(s*.19+math.cos(math.radians(a))*.125,.13+math.sin(math.radians(a))*.15) for a in range(180,361,10)]+[(s*.19,.165)],INK,grp,A,B,C);patch([(s*.19,.11)]+[(s*.19+math.cos(math.radians(a))*.10,.11+math.sin(math.radians(a))*.11) for a in range(300,341,8)],0xffffff,grp,A,B,C,.02)
            patch([(s*.07,.36),(s*.31,.225),(s*.33,.275),(s*.09,.42)][::s],INK,grp,A,B,C)
            patch([(s*.20,.0),(s*.255,-.12),(s*.235,-.18),(s*.20,-.195),(s*.165,-.18),(s*.145,-.12)][::s],0x2f8fe8,grp,A,B,C,.02)
    if happy:
        patch([(math.cos(math.radians(a))*.30,-.12+math.sin(math.radians(a))*.30) for a in range(180,361,8)]+[(.15,-.175),(0,-.19),(-.15,-.175)],INK,grp,A,B,C);patch([(math.cos(math.radians(a))*.17,-.35+math.sin(math.radians(a))*.075) for a in range(0,360,15)],RED,grp,A,B,C,.02)
        patch([(-.27,-.15),(-.13,-.185),(0,-.20),(.13,-.185),(.27,-.15),(.24,-.21),(.12,-.245),(0,-.255),(-.12,-.245),(-.24,-.21)],0xffffff,grp,A,B,C,.022)
    else:patch([(math.cos(math.radians(a))*.21,-.42+math.sin(math.radians(a))*.17) for a in range(0,181,10)]+[(-.13,-.40),(0,-.355),(.13,-.40)],INK,grp,A,B,C)
    sph(.055,(0,-B-.02,.0-.02),col,grp,sc=(.8,1,1.1),seg=18,ring=12)
def ribbon(pts,w,col,grp='done'):
    V=[];F=[];n=len(pts)
    for i,(x,y,z) in enumerate(pts):
        a,b=pts[max(0,i-1)],pts[min(n-1,i+1)];dx,dz=b[0]-a[0],b[2]-a[2];l=math.hypot(dx,dz) or 1;V+=[(x-dz/l*w/2,y,z+dx/l*w/2),(x+dz/l*w/2,y+.02,z-dx/l*w/2)]
    for i in range(n-1):F.append((2*i,2*i+1,2*i+3,2*i+2))
    custom(V,F,col,grp,solid=.02)
def roleplayer():
    # comedy and tragedy, pie-cut eyes and all, on their ribbons
    wv=lambda x0,z0,x1,z1,a,k,y:[(x0+(x1-x0)*t/24-(z1-z0)*a*math.sin(t/24*TAU*k),y,z0+(z1-z0)*t/24+(x1-x0)*a*math.sin(t/24*TAU*k)) for t in range(25)]
    ribbon(wv(.72,.55,1.10,-.35,.12,1.2,.35),.12,0x3f8fe0);ribbon(wv(.35,.75,.05,1.22,.16,1,.45),.12,0x3f8fe0);ribbon(wv(-.62,.45,-1.12,-.55,.12,1.2,.0),.12,RED);ribbon(wv(-.45,-.45,-.88,-1.12,.12,1,.0),.12,RED)
    mask('b',False,0x8fc4f2,0);place('b',(.42,.30,.34),(0,16,-14),1.02);mask('a',True,0xfff3d6,0xff9a8a)
    beam((0,.02,-.55),(0,.02,-1.5),.06,GOLD,'a');place('a',(-.34,-.30,-.04),(0,-14,12),1.12)
    gloss(0);put_glove('fist',(-.02,-.42,-.88),(0,-62,0),2.8,sag=.12)
    for x,z,r,c in((-.88,.80,.14,GOLD),(-.34,.94,.09,0xffffff),(.96,-.52,.13,GOLD),(.66,-.50,.08,0xffffff)):flat(star(5,r,r*.45,x,z,.2),c,'done',.1,.03)
def completionist():
    # the cup for finding everything, full of finds, laurels round it
    for s in(-1,1):
        for k in range(8):
            a=math.radians(-70+k*17);x,z=s*math.cos(a)*.93,math.sin(a)*.93-.02;d=math.degrees(a)+68;u=s*(90-d)
            L=[(0,0),(.055,.07),(.065,.15),(.0,.27),(-.065,.15),(-.055,.07)];flat(L,0x4fae5a if k%2 else 0x3c9450,'l',0,.03);place('l',(x,.45,z),(0,u*1.0,0),1.05)
        tube([(s*math.cos(math.radians(a))*.93,.48,math.sin(math.radians(a))*.93-.02) for a in range(-75,66,14)],.018,0x2f7a42,'done')
    gloss(1);lathe([(0,-.05),(.12,-.05),(.30,.03),(.42,.20),(.485,.42),(.50,.66),(.545,.69),(.545,.73),(.47,.73),(.45,.5),(0,.45)],GOLD,'c',n=56,split=50);lathe([(.10,-.04),(.065,-.12),(.06,-.24),(.13,-.30),(.13,-.33),(.065,-.35),(.09,-.42),(.26,-.50),(.26,-.54),(0,-.54)],GOLD,'c',n=48,split=50)
    for s in(-1,1):
        tube([(s*.47,0,.60),(s*.68,0,.64),(s*.74,0,.44),(s*.60,0,.24),(s*.38,0,.14)],.045,0xf2a81e,'c');sph(.06,(s*.72,0,.60),GOLD,'c')
    box(.72,.5,.26,(0,0,-.67),0x6b3a22,'c',bev=.03);box(.84,.6,.09,(0,0,-.83),0x54301c,'c',bev=.025);box(.40,.04,.14,(0,-.26,-.67),0xfff1b8,'c',bev=.01)
    flat(star(5,.21,.09,0,.30),0xfff6d8,'c',-.50,.08,bev=.012)
    # the finds: a stone, a coin, a rolled chart, a fish's tail, a rocket's nose
    gem(.20,0x37b6ff,'c',(-.24,-.10,.92),(66,-16,0),tall=1.1);cyl(.17,.05,(.10,-.22,.84),0xffd860,'c',rot=(math.pi/2,0,.2),n=32);flat(star(5,.09,.04,.10,.84),0xf2a81e,'c',-.27,.04)
    tube([(.30,.05,.6),(.42,.05,1.18)],.075,0xf6e7c2,'c');torus(.078,.02,(.36,.05,.89),RED,'c',rot=(0,.2,0),n=24)
    gem(.12,0xff4a6a,'c',(.28,-.26,.78),(66,20,0));flat([(0,.6),(.07,.95),(.20,1.13),(.04,1.06),(-.08,1.2),(-.07,.95),(-.08,.6)],0x3ddc84,'c',.1,.05,bev=.012);gloss(0)
    place('c',(-.10,.05,-.14),(0,-3,0),1.0)
    put_glove('thumbs_up',(.62,-.62,-.56),(0,4,-8),2.9,sag=.1)
    Q=random.Random(8)
    for k in range(16):
        a=Q.uniform(.15,3.0);r=Q.uniform(.75,1.08);x,z=math.cos(a)*r,math.sin(a)*r;w,h,t=.035,.06,Q.uniform(0,3);c,s=math.cos(t),math.sin(t)
        flat([(x+c*u-s*v,z+s*u+c*v) for u,v in((-w,-h),(w,-h),(w,h),(-w,h))],(RED,0x37b6ff,0xffffff,0xff8fd0,0x3ddc84)[k%5],'done',.75,.015)
# ---- the Exploration skills' little pictures (drawn on the skill tree's round nodes) ----
def community():
    # the Corner Store's badge: a little neon planet everybody meets on, and friends' hands coming in from all sides
    gloss(0);A=.58;sph(A,(0,0,0),0x6a4fd0,'w',seg=56,ring=40)
    for x,z,rx,rz in((-.36,.30,.12,.07),(.34,.36,.10,.06),(.40,-.26,.09,.12),(-.40,-.24,.08,.10)):patch(oval(x,z,rx,rz),0xff5fb8,'w',A,A,A)
    for q in(-1,1):
        patch(oval(q*.15,.12,.085,.135),INK,'w',A,A,A);patch(oval(q*.15+.03,.17,.028,.04),0xffffff,'w',A,A,A,.024);patch(oval(q*.31,-.06,.065,.042),0xff9ad0,'w',A,A,A)
    patch([(math.cos(math.radians(a))*.21,-.09+math.sin(math.radians(a))*.20) for a in range(180,361,9)]+[(.10,-.12),(0,-.13),(-.10,-.12)],INK,'w',A,A,A);patch(oval(0,-.225,.10,.05),0xff5a6a,'w',A,A,A,.024)
    for x,h,c,w in((-.30,.40,0x2fd6e0,.17),(-.10,.62,0xff8a3c,.18),(.11,.48,0xffd24a,.17),(.31,.34,0x7ee06a,.16)):
        z0=math.sqrt(.58**2-x*x)-.06;box(w,.18,h,(x,.12,z0+h/2),c,'w',bev=.015)
        for j in range(int(h/.13)):box(w*.55,.05,.05,(x,.02,z0+.12+j*.12),0xfff6c0,'w',bev=.006)
    place('w',(0,.35,-.20),(0,-4,0),1.12)
    def bubble(x,z,s,col,what,tail):
        o=[]
        for q in range(0,360,6):
            a=math.radians(q)
            if abs(q-(290 if tail>0 else 250))<13:
                if q==(288 if tail>0 else 252):o.append((tail*.24,-.40))
                continue
            o.append((math.cos(a)*.30,math.sin(a)*.22))
        flat([(p*s,q*s) for p,q in o],col,'b',-.02,.06,bev=.008)
        if what=='heart':
            h=[(16*math.sin(t)**3/17,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17) for t in [k/36*TAU for k in range(36)]];flat([(p*.13*s,q*.13*s) for p,q in h],0xff4a6a,'b',-.09,.03)
        else:
            for k in(-1,0,1):sph(.035*s,(k*.12*s,-.08,0),INK,'b',seg=14,ring=10)
        place('b',(x,-.1,z),(0,0,0),1)
    bubble(-.70,.72,1.15,0xffffff,'heart',1);bubble(.76,.62,1.0,0xffffff,'dots',-1)
    gloss(0);put_glove('peace',(-.62,-.45,-.52),(0,-16,0),2.5,sag=.06,end=(-1.25,None,-1.5),arm=0x2f9fd8)
    put_glove('thumbs_up',(.66,-.45,-.50),(0,14,0),2.5,sag=.06,end=(1.3,None,-1.5),arm=0xe2503a)
    put_glove('open',(.02,-.75,-.72),(0,0,0),2.5,sag=.02,end=(.05,None,-1.6),arm=0x4fae5a)
def lines(L,col=0xffffff,w=.05):
    for (x0,z0,x1,z1) in L:
        d=Vector((x1-x0,z1-z0));p=Vector((-d.y,d.x)).normalized()*w;flat([(x0+p.x,z0+p.y),(x1,z1),(x0-p.x,z0-p.y)],col,'done',.6,.02)
def swim():
    for k,(x,r,c) in enumerate(((-.34,-14,0xff8a2a),(.36,12,0xffa53d))):
        o=[(-.17,.70),(.17,.70),(.20,.30),(.44,-.70),(.30,-.90),(.15,-.76),(0,-.95),(-.15,-.76),(-.30,-.90),(-.44,-.70),(-.20,.30)]
        flat(o,c,'f',-.05,.10,bev=.03)
        for q in(-.2,0,.2):beam((q*.45,-.07,.22),(q*1.5,-.07,-.72),.05,0xd9661a,'f')
        lathe([(.17,.0),(.24,.12),(.22,.34),(.16,.40),(.10,.34),(.08,.1)],0x2b2f45,'f',n=32,split=60);t=GROUPS['f'][-1];t.data.transform(Matrix.Translation((0,-.08,.42)));place('f',(x,k*.1,.05),(0,r,0),1.05)
    for x,z,r in((.02,.85,.10),(.16,1.05,.07),(-.98,.35,.08),(1.0,.45,.07)):sph(r,(x,-.2,z),0xbfeaff,'done')
def run():
    gloss(1);S=[(-.85,-.55),(.75,-.55),(.95,-.42),(.93,-.22),(.62,-.05),(.28,.10),(.10,.45),(-.02,.62),(-.62,.62),(-.72,.40),(-.88,-.1)]
    flat(S,RED,'k',-.24,.48,bev=.08);flat([(-.95,-.72),(.85,-.72),(1.04,-.60),(1.02,-.44),(-.95,-.44)],0xffffff,'k',-.28,.56,bev=.05);flat([(.55,-.44),(.98,-.44),(.95,-.24),(.66,-.10)],0xffffff,'k',-.265,.53,bev=.04)
    for k in range(4):beam((.02+k*.13,-.27,.40-k*.12),(.26+k*.12,-.27,.34-k*.13),.055,0xffffff,'k')
    flat([(-.60,.05),(-.10,-.28),(.18,-.28),(-.50,.28)],GOLD,'k',-.29,.04);torus(.30,.06,(-.32,0,.62),0xffffff,'k',n=36);gloss(0)
    for k,(l,z) in enumerate(((.62,.40),(.52,.22),(.40,.06))):flat([(-.58,z-.10),(-.62-l*.5,z+.10),(-.62-l,z+.34),(-.62-l*.55,z+.32),(-.55,z+.10)],0xffffff,'k',.0+k*.03,.05,bev=.012)
    place('k',(.12,0,-.05),(0,-10,-12),.92)
def jump():
    for k in range(5):torus(.40-.01*k,.07,(0,0,-.62+k*.19),STEEL,'done',n=44,m=14)
    gloss(1);cyl(.62,.16,(0,0,-.84),0x3b4668,'done',n=48,bev=.04);cyl(.56,.16,(0,0,.34),RED,'done',n=48,bev=.05);gloss(0)
    flat([(0,1.12),(.36,.76),(.15,.76),(.15,.52),(-.15,.52),(-.15,.76),(-.36,.76)],GOLD,'done',-.1,.12,bev=.02);lines([(-.75,.30,-.75,.85),(.75,.30,.75,.85),(-.95,.05,-.95,.45),(.95,.05,.95,.45)])
def warp():
    rocket('r');flat([(-.09,-.38),(-.17,-.58),(-.07,-.55),(0,-.95),(.07,-.55),(.17,-.58),(.09,-.38)],0xff8a2a,'r',-.02,.04);flat([(-.05,-.38),(-.06,-.52),(0,-.74),(.06,-.52),(.05,-.38)],0xffe27a,'r',-.05,.04);place('r',(.18,0,.14),(0,48,0),1.55)
    lines([(-.05,.95,-.95,.15),(.30,-.62,-.55,-1.0),(-.45,.05,-1.05,-.50),(.75,-.30,.20,-.80)],0x7ff6ff,.055)
def scout():
    sph(.62,(0,0,0),0x37b6a8,'done',seg=48,ring=32);gloss(0)
    for x,z,sx,sz in((-.22,.22,.30,.18),(.25,-.10,.24,.26),(-.15,-.34,.22,.12)):sph(1,(x,-math.sqrt(max(0,.62**2-x*x-z*z))+.07,z),0x8fe07a,'done',sc=(sx,.09,sz),seg=24,ring=16)
    torus(.92,.055,(0,0,0),GOLD,'q',n=72);place('q',(0,0,0),(-18,20,0));rod((.10,-.15,.55),(.18,-.15,1.15),.03,DARK,'done');flat([(.18,1.14),(.66,1.02),(.50,.90),(.64,.74),(.15,.80)],RED,'done',-.18,.03)
    for x,z,r in((-.86,.78,.17),(.92,-.72,.14)):flat(star(4,r,r*.33,x,z),0xffffff,'done',.3,.03)
globals()[WHICH]();render(OUT,PX,half={"manager":1.42,"roleplayer":1.42,"killer":1.44,"automator":1.32,"builder":1.32,"community":1.40}.get(WHICH,1.28))
