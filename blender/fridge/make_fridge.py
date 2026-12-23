"""The fridge and the little windmill that can run it (12v5), built with ../machines/mkit.py.
/tmp/bl/bin/python make_fridge.py -- outdir [preview dir], then node tools/pack_plain.mjs outdir/X.glb models/X.glb (m_fridge, m_mill).
Fridge: a round-cornered 1930s icebox with the compressor drum on top. Moving: Door (hinge at its left as you face it). In and DoorIn = what a shut door hides (the game leaves them out then); Glow = the lamp inside; Arr0 = the bolt lamp that says
it has power (the game colours it). Its shelves: tops at SHELF, three places each; 12v5 stands the food there (FR_AT).
Windmill: Rotor turns, Glow = the bolt on the battery."""
import sys,os,math;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','machines'))
import mkit
from mkit import *
from mkit import _fin,_obj
argv=sys.argv[sys.argv.index('--')+1:];OUT=argv[0];PRE=argv[1] if len(argv)>1 else None
MT,MTD,CR,CRD,CH,CHD,INK,RD,GD,WD,WL,WDK,WH=0x8fd6c4,0x4f9f92,0xfbf3dc,0xe2d3ae,0xdfe7ec,0x9aa9b4,0x17131f,0xe04a3a,0xf5bd3a,0xa9683a,0xcf9254,0x6e4022,0xfdfcf6
X9=(math.pi/2,0,0)
def rrect(w,z0,z1,rt,rb,n=9):
    """a rounded rectangle in x,z, anticlockwise from the front, corners rt at the top and rb at the bottom"""
    P=[];h=w/2
    for cx,cz,r,a0 in((h-rb,z0+rb,rb,-90),(h-rt,z1-rt,rt,0),(-h+rt,z1-rt,rt,90),(-h+rb,z0+rb,rb,180)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n);P.append((cx+math.cos(a)*r,cz+math.sin(a)*r))
    return P
def loft(rows,col,grp,cap0=True,cap1=True,flip=False,split=42):
    """a skin over outlines [(points x,z, y)], front to back"""
    bm=bmesh.new();V=[[bm.verts.new((x,y,z)) for x,z in P] for P,y in rows];n=len(V[0])
    for A,B in zip(V,V[1:]):
        for i in range(n):
            q=(A[i],A[(i+1)%n],B[(i+1)%n],B[i]);bm.faces.new(q[::-1] if flip else q)
    if cap0:bm.faces.new(V[0] if flip else V[0][::-1]) if False else bm.faces.new(V[0])
    if cap1:bm.faces.new(V[-1][::-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if flip:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    return _fin(_obj(bm),col,grp,0,True,split=split)
W,Z0,Z1=1.02,.13,1.78
def fridge():
    reset()
    o=lambda k:rrect(W-2*k,Z0+k,Z1-k,.20-k*.6,.10-k*.6)
    # the case: outside skin, front lip, cream lining
    loft([(o(.0),-.30),(o(.0),.28),(o(.03),.35),(o(.09),.38)],MT,'Body',cap0=False)
    IN=lambda k:rrect(W-.18-2*k,Z0+.10+k,Z1-.09-k,.13,.05)
    bm=bmesh.new();A=[bm.verts.new((x,-.30,z)) for x,z in o(0)];B=[bm.verts.new((x,-.30,z)) for x,z in IN(0)];n=len(A)
    for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bm.faces[:][0].normal.y>0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    _fin(_obj(bm),CRD,'Body',0,False)
    # lining: seen from inside, so its faces look in
    bm=bmesh.new();R=[[bm.verts.new((x,y,z)) for x,z in IN(k)] for k,y in((0,-.30),(.0,.27),(.03,.30))]
    for P,Q in zip(R,R[1:]):
        for i in range(n):bm.faces.new((P[i],Q[i],Q[(i+1)%n],P[(i+1)%n]))
    bm.faces.new(R[-1]);bm.normal_update()
    c=Vector((0,0,.95));bad=[f for f in bm.faces if f.normal.dot(c-f.calc_center_median())<0];bmesh.ops.reverse_faces(bm,faces=bad)
    _fin(_obj(bm),CR,'In',0,True)
    # grooves round the case, a skirt and feet
    for z in(.40,.44):
        for s in(-1,1):box(.012,.52,.014,(s*(W/2+.002),-.01,z),MTD,bev=.004)
    box(W-.12,.60,.07,(0,.02,.115),MTD,bev=.02)
    for x in(-.38,.38):
        for y in(-.20,.26):cyl(.045,.09,(x,y,.045),CH,n=16,bev=.01);cyl(.06,.02,(x,y,.01),INK,n=16)
    # wire shelves
    for z in(.545,.875,1.205):
        for y in(-.24,.24):rod((-.415,y,z),(.415,y,z),.011,CH,'In')
        for i in range(12):x=-.40+i*.8/11;rod((x,-.24,z),(x,.24,z),.006,CH,'In',n=6)
        for s in(-1,1):box(.02,.50,.03,(s*.415,0,z-.012),CHD,'In',bev=.005)
        box(.80,.012,.028,(0,-.250,z+.002),MT,'In',bev=.004)
    # a drawer at the bottom front edge, the lamp and its cage
    box(.80,.02,.10,(0,-.262,.285),0xbfe6ee,'In',bev=.01);cyl(.016,.12,(0,-.285,.285),CH,'In',rot=(0,math.pi/2,0),n=10)
    sph(.055,(0,.02,1.655),0xfff2b0,'Glow',sc=(1.3,1,.7),seg=18,ring=10);cyl(.075,.02,(0,.02,1.685),CH,'In',n=20)
    # frost creeping along the top at the back
    for i,(x,r) in enumerate(((-.34,.06),(-.24,.075),(-.12,.06),(.10,.065),(.23,.08),(.34,.06))):sph(r,(x,.26,1.63-.012*(i%2)),WH,'In',sc=(1.2,.6,.75),seg=14,ring=8)
    # the drum on top: louvres, a cap, a gauge and the bolt lamp
    cyl(.372,.05,(0,.075,1.795),MTD,n=44,bev=.015);cyl(.345,.24,(0,.075,1.93),CR,n=44,bev=.03);cyl(.36,.035,(0,.075,1.845),GD,n=44,bev=.01);cyl(.36,.035,(0,.075,2.035),GD,n=44,bev=.01)
    sph(.335,(0,.075,2.045),MT,sc=(1,1,.42),half=True,seg=44,ring=16);torus(.10,.014,(0,.075,2.18),MTD);sph(.05,(0,.075,2.195),GD,seg=16,ring=10)
    for i in range(20):
        a=math.radians(28+i*304/19-90+28)
        p=(math.cos(a)*.347,.075+math.sin(a)*.347,1.94)
        box(.012,.040,.115,p,INK,rot=(0,0,a),bev=.003)
    cyl(.085,.05,(0,-.265,1.94),CH,rot=X9,n=30,bev=.012);cyl(.068,.03,(0,-.283,1.94),INK,rot=X9,n=30)
    b=[(.012,.052),(-.034,-.006),(-.006,-.006),(-.014,-.052),(.034,.012),(.006,.012)]
    custom([(x,-.305,1.94+z) for x,z in b]+[(x,-.290,1.94+z) for x,z in b],[(0,1,2,5),(2,3,4,5)]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)],0xffffff,'Arr0',smooth=False)
    # plug and lead
    tube([(.36,.36,.42),(.44,.44,.30),(.36,.46,.10),(.20,.47,.05)],.018,INK,res=8)
    # ---- the door: a pillow with rounded edges, open side cream with bins
    y0=-.305
    D=lambda k:rrect(W-.004-2*k,Z0+.002+k,Z1-.002-k,max(.03,.20-k*.8),max(.02,.10-k*.6))
    loft([(D(.20),y0-.150),(D(.12),y0-.146),(D(.06),y0-.132),(D(.022),y0-.106),(D(.004),y0-.074),(D(0),y0-.045),(D(0),y0-.012)],MT,'Door',cap1=False)
    loft([(D(0),y0-.012),(D(.035),y0-.004),(D(.075),y0-.004),(D(.085),y0-.028),(D(.11),y0-.030)],CR,'Door',cap0=False)
    G=[D(.030),D(.050)]
    loft([(G[0],y0-.006),(G[0],y0+.003),(G[1],y0+.003),(G[1],y0-.006)],INK,'Door',cap0=False,cap1=False)
    for z,h in((.42,.10),(.84,.10),(1.24,.10)):   # bins on the inside of the door
        box(.70,.115,.02,(0,y0+.030,z-.05),CRD,'DoorIn',bev=.006);box(.70,.016,h,(0,y0+.086,z),0xbfe6ee,'DoorIn',bev=.006)
        for s in(-1,1):box(.016,.115,h,(s*.345,y0+.030,z),CRD,'DoorIn',bev=.005)
    def bottle(x,z,c,cap,r=.036,h=.20):
        cyl(r,h,(x,y0+.032,z+h/2-.035),c,'DoorIn',n=18,bev=.01);cyl(r,.05,(x,y0+.032,z+h-.012),c,'DoorIn',n=18,r2=r*.42);cyl(r*.46,.045,(x,y0+.032,z+h+.03),cap,'DoorIn',n=14);cyl(r*1.03,h*.34,(x,y0+.032,z+h*.40-.03),WH,'DoorIn',n=18,bev=0)
    bottle(-.26,.42,RD,WH);bottle(-.16,.42,GD,0x3b8a3a,.034,.17);bottle(.02,.42,WH,0x5a9be0,.046,.23);bottle(.15,.42,0x4c9a4a,RD,.036,.21);bottle(.26,.42,0xf08a3a,GD,.034,.17)
    for i in range(6):sph(.040,(-.275+i*.11,y0+.032,1.24+.045),0xf6dcc0 if i%2 else CR,'DoorIn',sc=(.9,.9,1.2),seg=14,ring=10)
    bottle(-.20,.84,0x8a5ad0,GD,.034,.15);bottle(-.09,.84,0xc88a4a,WDK,.040,.14);bottle(.20,.84,0x7fd0e8,WH,.036,.19)
    # outside of the door: chrome trim, the face, a big latch handle, hinges, a name plate
    f=y0-.150
    for z in(.44,.50,.56):box(.60,.018,.020,(0,f-.002,z),CH,'Door',bev=.007)
    for s in(-1,1):
        sph(.108,(s*.145,f+.012,1.32),INK,'Door',sc=(.82,.34,1.32),seg=28,ring=16);sph(.095,(s*.145,f-.006,1.32),WH,'Door',sc=(.80,.34,1.31),seg=28,ring=16)
        sph(.056,(s*.125,f-.026,1.295),INK,'Door',sc=(.85,.30,1.38),seg=20,ring=12);sph(.017,(s*.125+.020,f-.044,1.335),WH,'Door',sc=(1,.3,1.1),seg=10,ring=6)
        tube([(s*.075,f-.010,1.505),(s*.150,f-.012,1.535),(s*.225,f-.004,1.500)],.013,INK,'Door',res=6);sph(.052,(s*.285,f+.008,1.145),0xf2987f,'Door',sc=(1.2,.25,.8),seg=18,ring=8)
    tube([(-.215,f-.006,1.115),(-.11,f-.012,1.035),(0,f-.014,1.010),(.11,f-.012,1.035),(.215,f-.006,1.115)],.018,INK,'Door',res=10)
    for s in(-1,1):tube([(s*.190,f-.004,1.130),(s*.222,f-.006,1.118),(s*.240,f-.002,1.090)],.013,INK,'Door',res=5)
    tube([(-.055,f-.012,1.008),(-.040,f-.020,.955),(0,f-.022,.940),(.040,f-.020,.955),(.055,f-.012,1.008)],.012,INK,'Door',res=6);sph(.040,(0,f-.008,.978),RD,'Door',sc=(1,.3,.95),seg=16,ring=10)
    box(.095,.05,.20,(.385,f+.030,.82),CH,'Door',bev=.02);box(.060,.05,.34,(.365,f-.030,.86),CHD,'Door',bev=.018);box(.046,.05,.32,(.365,f-.042,.86),CH,'Door',bev=.016);sph(.034,(.385,f-.008,.75),GD,'Door',seg=14,ring=10)
    box(.24,.02,.085,(0,f-.004,.70),GD,'Door',bev=.02);box(.205,.02,.055,(0,f-.010,.70),RD,'Door',bev=.012)
    for i in range(3):box(.044,.02,.010,(-.058+i*.058,f-.018,.70),WH,'Door',bev=.003)
    for z in(.40,1.46):cyl(.030,.13,(-W/2-.004,y0-.020,z),CH,'Door',n=16,bev=.008);box(.10,.018,.09,(-W/2+.055,y0-.128,z),CH,'Door',bev=.008)
    H=((-W/2-.004,y0-.020,0),(0,0,1));finish({'Door':H,'DoorIn':H})
def mill():
    reset()
    # crossed feet and a tapering post of sticks
    for a in range(4):
        t=a*math.pi/2+math.pi/4;c,s=math.cos(t),math.sin(t);beam((c*.42,s*.42,.03),(c*.09,s*.09,2.05),.075,WD if a%2 else WL);box(.18,.18,.05,(c*.43,s*.43,.025),WDK,rot=(0,0,t),bev=.015)
    for z,r in((.45,.36),(.95,.275),(1.45,.19)):
        for a in range(4):
            t=a*math.pi/2+math.pi/4;u=t+math.pi/2;p=(math.cos(t)*r,math.sin(t)*r,z);q=(math.cos(u)*r,math.sin(u)*r,z);beam(p,q,.045,WDK);rod((p[0],p[1],z-.03),(p[0],p[1],z+.03),.055,0xe8cf96,n=12)
    for a in(0,2):
        t=a*math.pi/2+math.pi/4;u=t+math.pi/2;beam((math.cos(t)*.36,math.sin(t)*.36,.45),(math.cos(u)*.275,math.sin(u)*.275,.95),.03,WL)
    # head: a barrel dynamo with brass hoops and a tail fin
    cyl(.10,.10,(0,0,2.10),CHD,n=20,bev=.02);cyl(.155,.46,(0,0,2.28),MT,rot=X9,n=30,bev=.03)
    for y in(-.16,.16):cyl(.165,.035,(0,y,2.28),GD,rot=X9,n=30,bev=.008)
    for i in range(3):box(.03,.16,.012,(-.05+i*.05,0,2.436),INK,bev=.003)
    rod((0,.22,2.28),(0,.74,2.34),.024,WDK)
    custom([(0,.56,2.20),(0,.98,2.10),(0,.90,2.34),(0,1.00,2.62),(0,.58,2.46)],[(0,1,2,3,4)],RD,smooth=False,solid=.030);custom([(0,.64,2.28),(0,.84,2.24),(0,.80,2.34),(0,.85,2.48),(0,.66,2.40)],[(0,1,2,3,4)],CR,smooth=False,solid=.038)
    # rotor: four canvas sails on sticks, one of them patched
    cyl(.035,.16,(0,-.29,2.28),CHD,'Rotor',rot=X9,n=16);sph(.095,(0,-.36,2.28),RD,'Rotor',sc=(1,1.0,1),seg=24,ring=14);cyl(.11,.05,(0,-.335,2.28),GD,'Rotor',rot=X9,n=26,bev=.01)
    def P(a,r,s,y=0):return(math.cos(a)*r-math.sin(a)*s,-.335+y,2.28+math.sin(a)*r+math.cos(a)*s)
    for k in range(4):
        a=k*math.pi/2+.35;rod(P(a,.06,0),P(a,.88,0),.022,WL,'Rotor')
        R=[(.22,.02,.17),(.40,.02,.245),(.62,.02,.265),(.84,.02,.235)];V=[P(a,r,s0,.0) for r,s0,s1 in R]+[P(a,r,s1,-.075) for r,s0,s1 in R]
        custom(V,[(i,i+1,i+5,i+4) for i in range(3)],(CR,0xf7dfa8)[k%2],'Rotor',smooth=True,solid=.020)
        for r,s0,s1 in R[::3]:rod(P(a,r,-.01),P(a,r,s1+.015,-.078),.013,WDK,'Rotor',n=8)
        rod(P(a,.21,.175,-.075),P(a,.62,.272,-.075),.010,WDK,'Rotor',n=8);rod(P(a,.62,.272,-.075),P(a,.85,.24,-.075),.010,WDK,'Rotor',n=8)
        if k in(0,2):
            q=[P(a,.48,.08,-.045),P(a,.64,.075,-.045),P(a,.65,.19,-.077),P(a,.47,.185,-.075)];custom(q,[(0,1,2,3)],(RD,MTD)[k//2],'Rotor',smooth=False,solid=.022)
    # battery box at the foot, its lead, a gauge and the bolt
    box(.46,.30,.32,(0,-.50,.18),MTD,bev=.035);box(.50,.34,.05,(0,-.50,.36),WL,bev=.015);box(.40,.02,.22,(0,-.652,.18),CR,bev=.02)
    for s,c in((-1,RD),(1,INK)):cyl(.03,.06,(s*.15,-.50,.41),c,n=14,bev=.008);sph(.03,(s*.15,-.50,.445),CH,seg=12,ring=8)
    tube([(.15,-.50,.45),(.22,-.42,.62),(.13,-.20,.80),(.06,-.06,1.30),(.03,-.02,2.05)],.016,INK,res=12);tube([(-.15,-.50,.45),(-.24,-.40,.60),(-.14,-.20,.86),(-.06,-.05,1.35),(-.03,-.02,2.05)],.016,RD,res=12)
    b=[(.022,.085),(-.056,-.010),(-.010,-.010),(-.024,-.085),(.056,.020),(.010,.020)]
    custom([(x,-.676,.18+z) for x,z in b]+[(x,-.655,.18+z) for x,z in b],[(0,1,2,5),(2,3,4,5)]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)],0xffd02a,'Glow',smooth=False)
    finish({'Rotor':((0,-.335,2.28),(0,1,0))})
for n,f,t,d,h in(('m_fridge',fridge,(0,0,1.1),5.2,.8),('m_mill',mill,(0,0,1.45),7.2,.7)):
    f();export(os.path.join(OUT,n+'.glb'));print(n,sum(len(p.vertices)-2 for o in bpy.context.scene.objects if o.type=='MESH' for p in o.data.polygons),'triangles')
    if PRE:
        if n=='m_fridge':
            preview(os.path.join(PRE,n+'.png'),t,d,h,50,.5)
            o=bpy.data.objects['Door'];o2=bpy.data.objects['DoorIn'];p=Vector((-W/2-.004,-.325,0));o.matrix_world=Matrix.Translation(p)@Matrix.Rotation(math.radians(-115),4,'Z')@Matrix.Translation(-p);o2.matrix_world=o.matrix_world
            bpy.context.scene.render.filepath=os.path.join(PRE,n+'_open.png');bpy.ops.render.render(write_still=True)
        else:preview(os.path.join(PRE,n+'.png'),t,d,h,50,.5)
