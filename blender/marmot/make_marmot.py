"""The free marmot and what's in the Swiss first-aid kit. /tmp/bl/bin/python make_marmot.py -- marmot|kit out.glb [preview.png]
marmot: groups Body, Head, Mouth, ArmR, ArmL, LegR, LegL, Tail (pivots: neck, mouth, shoulders, hips, tail root). He faces -Y (the game's +Z), .8 m tall with his hat.
kit: groups Case (the open box, inside facing -Y), Cheese, Choc, Crumbs, Wrapper, each standing where it sits on the shelves"""
import sys,os,math;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','machines'))
import bpy,bmesh
from mkit import *
from mkit import _obj,_fin
a=sys.argv[sys.argv.index('--')+1:];WHAT,OUT=a[0],a[1];PREV=a[2] if len(a)>2 else None
reset()
FUR,FUR2,BEL,DK,INK,WH=0xa8713f,0x8a5a30,0xf0d9ae,0x5b3a20,0x17110d,0xfff8ea
GRN,GRN2,RED,GLD,SHIRT=0x3f7a35,0x2c5a26,0xd3222c,0xf0c23c,0xfdf6e6
def blob(balls,grp,colf,vox=.011,sm=10,ratio=.28):
    """round shapes melted into one smooth skin; colf(point, normal) picks each face corner's colour"""
    bm=bmesh.new()
    for(c,r,s,rot) in balls:
        G=bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);M=Matrix.Translation(Vector(c))@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((r*s[0],r*s[1],r*s[2],1));bmesh.ops.transform(bm,matrix=M,verts=G['verts'])
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('b',me);bpy.context.collection.objects.link(o)
    m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m.use_smooth_shade=True
    m=o.modifiers.new('s','SMOOTH');m.factor=.6;m.iterations=sm
    m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
    for p in me.polygons:p.use_smooth=True
    ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for p in me.polygons:
        for li in p.loop_indices:
            v=me.vertices[me.loops[li].vertex_index];ca.data[li].color=lin(colf(v.co,v.normal))
    GROUPS.setdefault(grp,[]).append(o);return o
B=lambda x,y,z,r,s=(1,1,1),rot=(0,0,0):((x,y,z),r,s,rot)
def marmot():
    # a pear of a body: fat round belly, narrow shoulders, short thick neck. The shorts are painted on and puffed out at the hems
    belly=lambda p,n:(BEL if (p.x/.115)**2+((p.z-.27)/.15)**2<1 and n.y<-.12 else FUR)
    blob([B(0,.01,.215,.165,(1,.95,1.02)),B(0,.0,.33,.125,(1,.9,1.1)),B(0,.0,.42,.09,(1,.95,1))],'Body',belly,ratio=.3)
    # lederhosen: a shell a little bigger than the belly, cut at the waist, with rolled hems, a front flap, braces, a chest bar with an edelweiss
    blob([B(0,.01,.19,.176,(1,.96,.86))],'Body',lambda p,n:GRN,ratio=.35)
    for x in(-1,1):
        tube([(x*.075,-.155,.265),(x*.082,-.135,.34),(x*.075,-.085,.41),(x*.06,.0,.452),(x*.05,.10,.40),(x*.07,.155,.29)],.0125,GRN2,'Body',res=6)
        sph(.016,(x*.076,-.166,.262),GLD,'Body',seg=12,ring=8)
    tube([(-.078,-.146,.33),(0,-.152,.325),(.078,-.146,.33)],.0125,GRN2,'Body',res=6)
    for i in range(6):
        q=TAU*i/6;sph(.0125,(math.cos(q)*.017,-.169,.328+math.sin(q)*.017),WH,'Body',sc=(1,.45,1),seg=8,ring=6)
    sph(.010,(0,-.175,.328),GLD,'Body',seg=8,ring=6)
    torus(.166,.013,(0,.01,.262),GRN2,'Body',n=30,m=8);box(.085,.02,.07,(0,-.163,.215),GRN2,'Body',bev=.008)
    for x in(-1,1):sph(.008,(x*.03,-.175,.235),GLD,'Body',seg=8,ring=6)
    # the head: broad cheeks, a short muzzle, flat crown
    def hc(p,n):
        if p.y<-.105 and p.z<.545 and abs(p.x)<.075:return BEL
        if ((abs(p.x)-.052)/.042)**2+((p.z-.575)/.042)**2<1 and n.y<-.3:return BEL
        return FUR2 if p.z>.60 and n.z>.45 else FUR
    blob([B(0,.0,.56,.108,(1.06,.98,.95)),B(-.066,-.035,.515,.062),B(.066,-.035,.515,.062),B(-.028,-.095,.522,.046,(1,.95,.85)),B(.028,-.095,.522,.046,(1,.95,.85)),B(0,-.07,.50,.052,(1.1,1,.7)),
          B(-.095,.02,.628,.03,(1,.55,1)),B(.095,.02,.628,.03,(1,.55,1))],'Head',hc,vox=.009,sm=6,ratio=.36)
    for x in(-1,1):sph(.017,(x*.097,.0,.63),0xd99a78,'Head',sc=(1,.5,1),seg=12,ring=8)
    # pie-cut eyes, like the rest of the game's old cartoons
    for x in(-1,1):
        sph(.030,(x*.040,-.088,.585),WH,'Head',sc=(.82,.42,1.18),rot=(-.12,0,x*.22),seg=20,ring=14)
        sph(.0185,(x*.036,-.0985,.582),INK,'Head',sc=(.8,.34,1.25),rot=(-.12,0,x*.22),seg=16,ring=10);sph(.0055,(x*.030,-.106,.594),WH,'Head',seg=8,ring=6)
    sph(.021,(0,-.139,.545),INK,'Head',sc=(1.25,.75,.85),seg=16,ring=10);sph(.005,(-.007,-.153,.551),WH,'Head',sc=(1.4,.6,.8),seg=8,ring=6)
    for x in(-1,1):
        for k in(-1,0,1):rod((x*.045,-.118,.522+k*.008),(x*.115,-.112,.522+k*.026),.0016,INK,'Head',n=5)
    # buck teeth
    for x in(-1,1):box(.0165,.010,.027,(x*.0088,-.133,.501),WH,'Head',bev=.004)
    # the open mouth: a dark hole with a tongue, scaled open by the game
    sph(.034,(0,-.112,.488),0x4a0f12,'Mouth',sc=(1,.62,1),seg=18,ring=12);sph(.021,(0,-.122,.470),0xe0616a,'Mouth',sc=(1,.6,.55),seg=14,ring=8)
    # the felt hat with a cord, a feather and a little brush
    HX,HY,HZ=.012,.012,.647;R1=(.06,.05,0)
    cyl(.102,.012,(HX,HY,HZ),GRN,'Head',rot=R1,n=32,bev=.005);torus(.102,.0075,(HX,HY,HZ+.002),GRN2,'Head',rot=R1,n=32,m=6)
    cyl(.066,.075,(HX+.002,HY,HZ+.038),GRN,'Head',rot=R1,n=28,r2=.046,bev=.012);cyl(.0675,.014,(HX,HY,HZ+.013),RED,'Head',rot=R1,n=28,r2=.0645,bev=.002)
    tube([(HX+.056,HY-.012,HZ+.012),(HX+.078,HY+.005,HZ+.055),(HX+.074,HY+.035,HZ+.105),(HX+.045,HY+.06,HZ+.145)],.004,WH,'Head',res=5)
    vs=[];P0=[Vector((HX+.058,HY-.010,HZ+.016)),Vector((HX+.080,HY+.006,HZ+.057)),Vector((HX+.076,HY+.036,HZ+.107)),Vector((HX+.045,HY+.060,HZ+.147))];W=[.006,.024,.027,.003]
    for p,w in zip(P0,W):vs+=[p+Vector((.2,1,-.35)).normalized()*w,p-Vector((.2,1,-.35)).normalized()*w]
    custom(vs,[(0,1,3,2),(2,3,5,4),(4,5,7,6)],0xffffff,'Head',solid=.004)
    # arms: hang at his sides from the shoulders; short fingers
    for x,g in((1,'ArmR'),(-1,'ArmL')):          # his right hand is on the game's +x when he faces you? (named by x)
        s=-x;blob([B(s*(.112+.048*k/8-.004*(k/8)**3),-.022*(k/8)**1.6,.39-.128*k/8,.036-.009*math.sin(k/8*math.pi)*.8-.004*k/8) for k in range(9)]+[B(s*.152,-.034,.243,.013),B(s*.166,-.032,.240,.013),B(s*.176,-.022,.243,.012)],g,lambda p,n:DK if p.z<.262 else FUR,vox=.008,sm=4,ratio=.4)
        l=s;blob([B(l*.082,.0,.095,.062,(1,1,.8)),B(l*.084,.0,.06,.046)],'Leg'+g[-1],lambda p,n:GRN if p.z>.07 else FUR,vox=.009,sm=4,ratio=.35)
        torus(.05,.0095,(l*.084,.0,.066),GRN2,'Leg'+g[-1],n=20,m=6)
        blob([B(l*.086,-.03,.024,.036,(1.05,1.7,.68)),B(l*.066,-.082,.020,.014),B(l*.086,-.090,.020,.014),B(l*.106,-.082,.020,.014)],'Leg'+g[-1],lambda p,n:DK,vox=.008,sm=3,ratio=.4)
    blob([B(0,.165,.12,.04,(1,1,.85)),B(0,.215,.13,.045,(1,1.2,.8)),B(0,.265,.15,.036,(1,1.2,.8))],'Tail',lambda p,n:DK if p.y>.235 else FUR2,vox=.01,sm=4,ratio=.4)
    return{'Head':((0,.0,.47),(1,0,0)),'Mouth':((0,-.108,.503),(0,0,1)),'ArmR':((-.105,0,.40),(1,0,0)),'ArmL':((.105,0,.40),(1,0,0)),'LegR':((-.082,.0,.115),(1,0,0)),'LegL':((.082,.0,.115),(1,0,0)),'Tail':((0,.15,.12),(0,0,1))},(0,0,.38),1.9
def cheese(c):
    # a wedge cut from a wheel: rind on the round side, real holes in the paste
    x0,y0,z0=c;R0,H,A=.30,.155,math.radians(46);n=14;bm=bmesh.new();ring=lambda z:[Vector((0,0,z))]+[Vector((R0*math.cos(-A/2+A*i/n),R0*math.sin(-A/2+A*i/n),z)) for i in range(n+1)]
    a,b=[bm.verts.new(v) for v in ring(0)],[bm.verts.new(v) for v in ring(H)];m=len(a);bm.faces.new(a[::-1]);bm.faces.new(b)
    for i in range(m):bm.faces.new((a[i],a[(i+1)%m],b[(i+1)%m],b[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.6],offset=.006,segments=2,profile=.6,affect='EDGES')
    me=bpy.data.meshes.new('ch');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('ch',me);bpy.context.collection.objects.link(o)
    import random;Q=random.Random(4);holes=[]
    s1,s2=math.sin(A/2),math.cos(A/2)
    for d,h,r,sd in((.10,.10,.022,-1),(.16,.045,.030,-1),(.215,.112,.026,-1),(.255,.05,.017,-1),(.13,.125,.012,-1),(.205,.06,.011,-1),(.07,.04,.014,-1),(.12,.06,.028,1),(.19,.11,.024,1),(.24,.055,.022,1)):holes.append((Vector((d*s2,sd*d*s1+sd*r*.25,h)),r))
    for x,y,r in((.12,.0,.02),(.19,.045,.028),(.215,-.055,.02),(.265,.0,.014),(.16,-.03,.011)):holes.append((Vector((x,y,H+r*.25)),r))
    bm=bmesh.new()
    for p,r in holes:
        G=bmesh.ops.create_icosphere(bm,subdivisions=3,radius=r);bmesh.ops.translate(bm,vec=p,verts=G['verts'])
    me2=bpy.data.meshes.new('cu');bm.to_mesh(me2);bm.free();cu=bpy.data.objects.new('cu',me2);bpy.context.collection.objects.link(cu)
    md=o.modifiers.new('b','BOOLEAN');md.object=cu;md.operation='DIFFERENCE';md.solver='EXACT';md.use_self=True
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me;bpy.data.objects.remove(cu)
    ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for p in me.polygons:
        q=p.center;hole=any(abs((q-h).length-r)<r*.08 for h,r in holes);rind=abs(math.hypot(q.x,q.y)-R0)<.004 or (p.normal.x>.5 and math.hypot(q.x,q.y)>R0-.008)
        p.use_smooth=hole or rind
        for li in p.loop_indices:
            z=me.vertices[me.loops[li].vertex_index].co;ca.data[li].color=lin(0xc27f1a if hole else 0xb87320 if rind else 0xffd55e)
    me.transform(Matrix.Translation(Vector((-.17,0,0))));o.matrix_world=Matrix.Translation(Vector((x0,y0,z0)))@Euler((0,0,math.radians(-152))).to_matrix().to_4x4();o.matrix_world=o.matrix_world@Matrix.Scale(1.42,4);GROUPS.setdefault('Cheese',[]).append(o)
def choc(c):
    # a bar leaning back against the box, half unwrapped: 3 x 5 domed squares, torn silver foil, a red sleeve with a white cross
    x0,y0,z0=c;t=.30;M=Matrix.Translation(Vector((x0,y0,z0)))@Euler((-t,0,math.radians(8))).to_matrix().to_4x4()@Matrix.Scale(1.16,4);n0=len(GROUPS.get('Choc',[]))
    W,L,D=.17,.30,.026;BR,BR2=0x5b2d14,0x74401f
    box(W,D*.6,L,(0,.004,L/2),BR,'Choc',bev=.005)
    for i in range(3):
        for j in range(5):
            x=-W/2+W/3*(i+.5);z=L/5*(j+.5);o=custom([(x-W/6+.004,-.004,z-L/10+.004),(x+W/6-.004,-.004,z-L/10+.004),(x+W/6-.004,-.004,z+L/10-.004),(x-W/6+.004,-.004,z+L/10-.004),(x-W/6+.013,-.017,z-L/10+.013),(x+W/6-.013,-.017,z-L/10+.013),(x+W/6-.013,-.017,z+L/10-.013),(x-W/6+.013,-.017,z+L/10-.013)],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],BR2,'Choc',smooth=False)
    # sleeve and foil
    box(W+.014,D+.012,L*.50,(0,.0,L*.25),RED,'Choc',bev=.006)
    import random;Q=random.Random(2);N=11;vs=[];fs=[]
    for k in range(N+1):
        x=-(W+.012)/2+(W+.012)*k/N;top=L*.50+.03+(.026 if k%2 else .004)+Q.random()*.012;y=-(D+.010)/2
        vs+=[(x,y-.001,L*.47),(x,y-.004-Q.random()*.006,top)]
    for k in range(N):fs.append((2*k,2*k+2,2*k+3,2*k+1))
    custom(vs,fs,0xd9dee6,'Choc',smooth=False,solid=.003)
    vs2=[(v[0],-v[1]+.002,v[2]) for v in vs];custom(vs2,[f[::-1] for f in fs],0xc2c8d2,'Choc',smooth=False,solid=.003)
    y=-(D+.012)/2-.002;box(.062,.004,.0195,(0,y,L*.26),WH,'Choc',bev=.001);box(.0195,.004,.062,(0,y,L*.26),WH,'Choc',bev=.001)
    for z in(.018,L*.5-.018):box(W+.0155,.003,.005,(0,y+.001,z),GLD,'Choc',bev=0)
    for o in GROUPS['Choc'][n0:]:o.matrix_world=M@o.matrix_world
def kit():
    # the open box, seen from the front: red shell, cream inside, one shelf, the door folded open on the left with its cross. Inside 1.0 wide, 1.0 high, .34 deep
    CR,CR2,RD,RD2=0xfbf3e2,0xe9dcc0,0xd9222b,0xa8141d;W,H,D,t=1.0,1.06,.36,.035
    box(W+2*t,t,H+2*t,(0,D/2+t/2,H/2),RD,'Case',bev=.012);box(W,.006,H,(0,D/2-.003,H/2),CR,'Case',bev=0)
    for x in(-1,1):box(t,D+.02,H+2*t,(x*(W/2+t/2),0,H/2),RD,'Case',bev=.012);box(.006,D-.03,H,(x*(W/2-.003),0,H/2),CR2,'Case',bev=0)
    for z in(-t/2,H+t/2):box(W+2*t,D+.02,t,(0,0,z),RD,'Case',bev=.012)
    box(W,D-.03,.006,(0,0,.003),CR2,'Case',bev=0);box(W,D-.05,.03,(0,.01,.66),0xc99a5e,'Case',bev=.008);box(W,.02,.045,(0,-D/2+.035,.665),0xb5834a,'Case',bev=.008)
    # door
    M=Matrix.Translation(Vector((-W/2-t,-D/2-.01,0)))@Euler((0,0,math.radians(-118))).to_matrix().to_4x4();n0=len(GROUPS['Case'])
    box(W+2*t,.05,H+2*t,((W+2*t)/2,0,H/2),RD,'Case',bev=.014);box(W-.05,.012,H-.05,((W+2*t)/2,.028,H/2),CR,'Case',bev=.004);cx=(W+2*t)/2
    box(.62,.014,.62,(cx,.036,H/2),RD,'Case',bev=.006)
    for sx,sz in((.56,.17),(.17,.56)):box(sx*.8,.012,sz*.8,(cx,.046,H/2),WH,'Case',bev=.003);box(sx,.012,sz,(cx,-.028,H/2),WH,'Case',bev=.003)
    for o in GROUPS['Case'][n0:]:o.matrix_world=M@o.matrix_world
    for z in(.18,.88):cyl(.022,.12,(-W/2-t-.005,-D/2-.012,z),0xc9ced6,'Case',n=16)
    # first-aid bits at the back so it reads as a kit: plasters, a bandage roll, a little bottle
    cyl(.045,.075,(.41,.08,.713),WH,'Case',n=24,bev=.01);cyl(.018,.077,(.41,.08,.714),CR2,'Case',n=14,bev=0);cyl(.036,.11,(.32,.10,.73),0x8c4a22,'Case',n=20,bev=.01);cyl(.02,.03,(.32,.10,.80),WH,'Case',n=16);box(.05,.004,.045,(.32,.063,.725),WH,'Case',bev=0)
    cheese((-.23,-.02,.676));choc((.12,.05,.676))
    import random;Q=random.Random(8)
    for k in range(9):rock(.006+Q.random()*.009,(-.24+(Q.random()-.5)*.26,-.03+(Q.random()-.5)*.16,.682),0xffd55e if k%3 else 0xc98327,'Crumbs',seed=k)
    # the empty wrapper, crumpled
    for o in[0]:
        vs=[];fs=[];nx,ny=9,7
        for j in range(ny):
            for i in range(nx):vs.append((.13+(i/(nx-1)-.5)*.22,-.02+(j/(ny-1)-.5)*.16,.682+Q.random()*.034))
        for j in range(ny-1):
            for i in range(nx-1):q=j*nx+i;fs.append((q,q+1,q+nx+1,q+nx))
        custom([v for v in vs],[f for f in fs if f[0]%nx<4],0xd9dee6,'Wrapper',smooth=False,solid=.003);custom([v for v in vs],[f for f in fs if f[0]%nx>=4],RED,'Wrapper',smooth=False,solid=.003)
    return{},(0,0,.5),4.2
piv,tgt,dist=(marmot if WHAT=='marmot' else kit)()
finish(piv)
for o in bpy.context.scene.objects:print(o.name,len(o.data.polygons))
export(OUT)
if PREV:preview(PREV,target=tgt,dist=dist,h=dist*.18,lens=50,ang=-.35 if WHAT=='marmot' else .25)
