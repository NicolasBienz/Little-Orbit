"""The small submarine of Atlantis, for two (metres; the hull's middle at the origin, bow to +z, its left +x; it stands on its skids at y FOOT). Drawing kit: blender/dive/dkit.py.
Meshes: m_/s_/g_/x_ = matt, shiny, glows, glass (13m8's materials). Still: B hull and what's fixed to it, I the cabin. Moving, each with a pivot and an axis in its extras: Prop, Rud, Elev, ThL/ThR (side screws), Hatch (hinge behind),
Peri (slides up and turns; its handles hang in the cabin), LmL/LmR (lamps on their stalks), Arm0 (turns at the shoulder) > Arm1 > Arm2 > Wri (turns) > ClA, ClB (the claw), Yoke, Lev (throttle), Ned0..Ned2 (needles of the dials).
Three files (blender/sub/build.sh packs them): sub (what stands outside, near: t = small things without an ink line: rivets, bolts, wires), subin (the cabin in full, for when he sits in it: replaces I, Yoke, Lev, Ned*, Peri),
sublo (s_Mid + s_Prop for the middle distance, s_Far). LEVEL picks what is drawn, DET how finely round things are cut.
/tmp/bl/bin/python blender/sub/make_sub.py -- outfolder near|in|mid|far|look [picture folder]"""
import sys,os;H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);sys.path.insert(0,H0+'/../dive')
from dkit import *;from look import *
from make_back import STL,STD,BRS,BRD,star,wheel
from make_feet import scallop,rope
R,RD,C,CD,T,TD,K,K2,CU,CUD,W,WD,O=0xe8462e,0xb52c1e,0xfff0d2,0xe2cba0,0x1fa79c,0x13736d,0x262932,0x434958,0xd98046,0x9c5328,0xb9783c,0x7d4a22,0xffc52e
# ---- how finely things are cut: every round shape of the kit goes through these
DET=1.0;LEVEL='look';_l,_t,_o,_b,_c,_s,_bo,_ba,_rb,_sh,_wh,_ro,_st=lathe,tube,torus,ball,cyl,stud,bolt,band,rbox,shine,wheel,rope,star
def q_(n,lo):return n if DET>=1 else max(lo,round(n*DET))
def tiny(g):return 's_t' if g in('s_B','m_B') else g
OPEN=[]
def lathe(pts,col,grp='Body',n=24,*a,**k):
    o=_l(pts,col,grp,q_(n,6 if DET<.4 else 8),*a,**k)
    if k.get('close')is False:OPEN.append(o)
    return o
def outward():
    """open turned pieces may come out inside out, as their outline was written from either end: the side with more room in front of it is the outside"""
    V=[];F=[]
    for L in GROUPS.values():
        for o in L:
            k=len(V);V+=[v.co.copy() for v in o.data.vertices];F+=[[k+i for i in p.vertices] for p in o.data.polygons]
    bv=BVHTree.FromPolygons(V,F);n=0;live={o for L in GROUPS.values() for o in L}
    for o in OPEN:
        if o not in live:continue
        me=o.data;P=list(me.polygons);s=0
        for p in P[::max(1,len(P)//40)]:
            for sg in(1,-1):
                d=p.normal*sg;h=bv.ray_cast(p.center+d*.0015,d,1.6);s+=sg*(h[3] if h[0] is not None else 1.6)*p.area
        if s<0:me.flip_normals();n+=1
    OPEN.clear();return n
def tube(P,r,col,grp='Body',n=8,step=6,closed=False,caps=True,smooth=True,rib=None):
    if DET<.7:rib=None
    if DET<.3 and (r if not callable(r) else r(0))<.03:return
    return _t(P,r,col,grp,q_(n,3 if DET<.4 else 5),q_(step,1),closed,caps and DET>.4,smooth and step>1,rib)
def torus(R_,r,col,grp='Body',n=32,m=8,*a,**k):return _o(R_,r,col,grp,q_(n,8),q_(m,4),*a,**k)
def ball(r,col,grp='Body',sc=(1,1,1),seg=20,ring=12,*a,**k):return _b(r,col,grp,sc,q_(seg,6),q_(ring,4),*a,**k)
def cyl(r,h,col,grp='Body',n=24,b=.006,r2=None,seg=2):return _c(r,h,col,grp,q_(n,6) if n>6 else n,b if DET>.4 else 0,r2,seg if DET>.8 else 1)
def stud(p,d,r,col,grp='Body',n=8,h=.62):
    if DET<.4:return
    if DET<.8:
        with at(m=aim(p,d)):_l([(r*1.1,-r*.1),(0,r*.75)],col,tiny(grp),6,sharp=120,close=False)
        return
    return _s(p,d,r,col,tiny(grp),n,h)
def bolt(p,d,r,col,grp='Body',hexa=True):
    if DET<.4:return
    if DET<.8:
        with at(m=aim(p,d)):_l([(r*1.15,0),(r*1.0,r*.9),(0,r*.9)],col,tiny(grp),6,sharp=30,close=False)
        return
    return _bo(p,d,r,col,tiny(grp),hexa)
def band(P,w,t,col,grp='Body',out=None,closed=True,step=4,smooth=True,rnd=.35,wf=None):
    if step>1:step=max(1,round(step*DET))
    elif DET<.4 and len(P)>12 and not isinstance(out,list):P=P[::2]+([P[-1]] if len(P)%2==0 else [])
    return _ba(P,w,t,col,grp,out,closed,step,smooth,rnd,wf)
def rbox(w,h,d,col,grp='Body',r=.01,seg=2,taper=None,mods=(),fn=None,div=None):return _rb(w,h,d,col,grp,r if DET>=.4 else 0,seg if DET>.8 else 1,taper,mods,fn,div if DET>=.4 else None)
def shine(P,w,*a,**k):
    if DET>.8:_sh(P,w,*a,**k)
    elif DET>=.4:_sh(P[::2],w,*a,**k)
def wheel(p,d,r,col,g='m_C',spk=5):
    if DET>.8:return _wh(p,d,r,col,g,spk)
    if DET>.2:
        with at(m=aim(p+Vector(d)*r*.6,d)):_c(r*1.15,r*.5,col,g,10 if DET>=.4 else 7,0,None,1)
def rope(*a,**k):
    if DET>=.8:_ro(*a,**k)
def star(*a):
    if DET>.2:_st(*a)
class plain:
    """with plain(): what's drawn here gets no ink line (near version only)"""
    def __enter__(s):s.n=len(GROUPS.get('s_B',[]))
    def __exit__(s,*a):
        if LEVEL=='near' and len(GROUPS.get('s_B',[]))>s.n:GROUPS.setdefault('s_t',[]).extend(GROUPS['s_B'][s.n:]);del GROUPS['s_B'][s.n:]
def sec(n):return n if DET>.8 else max(6,round(n*(.75 if DET>=.4 else .5)))     # how many points round a shaped piece
FOOT=-1.52;SEAM=-.30;TZ,TR=-.55,.44      # the seam between red and cream; the tower's place and radius
PR=spline([(0,-2.30,.15),(0,-2.10,.27),(0,-1.70,.55),(0,-1.15,.89),(0,-.50,1.13),(0,.10,1.21),(0,.60,1.15),(0,1.00,.99),(0,1.16,.90)],8)
def rad(z):
    for a,b in zip(PR,PR[1:]):
        if a.y<=z<=b.y:return a.z+(b.z-a.z)*(z-a.y)/(b.y-a.y)
    return PR[0].z if z<PR[0].y else PR[-1].z
def on(a,z,off=0):
    """a point on the hull: a = angle from the top towards +x"""
    n=nrm(a,z);return Vector((math.sin(a)*rad(z),math.cos(a)*rad(z),z))+n*off
def nrm(a,z):
    s=(rad(min(1.15,z+.03))-rad(max(-2.29,z-.03)))/.06;return Vector((math.sin(a),math.cos(a),-s)).normalized()
def side(y,z):return math.acos(max(-1,min(1,y/rad(z))))       # the angle at which the hull is at height y
def cut(r,m,h=.9):
    """a cylinder to cut holes with (its middle and direction: a frame whose y looks out)"""
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=40,radius1=r,radius2=r,depth=h);bm.transform(m@Matrix.Rotation(-PI/2,4,'X'));me=bpy.data.meshes.new('cut');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('cut',me);bpy.context.collection.objects.link(o)
    def f(ob):
        b=ob.modifiers.new('c','BOOLEAN');b.operation='DIFFERENCE';b.object=o;b.solver='EXACT'
    return f,o
def turn(P,cols,grp,n=36,sharp=60):
    """a turned piece in several colours with clean borders: cols[i] = the colour between point i and i+1"""
    i=0
    while i<len(cols):
        j=i
        while j<len(cols) and cols[j]==cols[i]:j+=1
        lathe(P[i:j+1],cols[i],grp,n,sharp=sharp,close=False);i=j
PORT=[(1.18,.36,.27),(1.24,-.98,.20)]      # portholes, on both sides: angle, z, radius of the glass
def hull():
    cuts=[cut(r+.02,aim(on(s*a,z),nrm(s*a,z))) for a,z,r in PORT for s in(-1,1)]+[cut(TR-.05,mat((0,1.1,TZ)))]
    cuts=[cut(r+.02,aim(on(s*a,z),nrm(s*a,z))) if 0 else c for c in cuts]
    def part(up,col,grp='s_B'):
        bm=bmesh.new();n=56 if DET>.8 else 40 if DET>=.4 else 24 if DET>.2 else 14;rows=[[bm.verts.new((math.sin(TAU*i/n)*p.z,math.cos(TAU*i/n)*p.z,p.y)) for i in range(n)] for p in PR[::2 if DET>.8 else 4 if DET>=.4 else 8]]
        for a,b in zip(rows,rows[1:]):
            for i in range(n):bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
        bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,SEAM,0),plane_no=(0,1 if up else -1,0),clear_inner=True)
        bm.normal_update()
        if sum(f.normal.dot(Vector((f.calc_center_median().x,f.calc_center_median().y,0))) for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
        lin_=lambda p,n:(mix(0xf3e6c8,0xcdbb94,ss(.4,-.7,p.y)) if n.x*p.x+n.y*p.y<0 else col(p) if callable(col) else col)
        o=obj(bm,lin_,grp,50,[solid(.055,-1)]+([c[0] for c in cuts] if up and DET>.2 else []))
        if LEVEL!='near':return o
        # near by: the outside with an ink line, the lining and the holes' edges without
        for inner in(0,1):
            b=bmesh.new();b.from_mesh(o.data)
            def out(f):
                c=f.calc_center_median();h=math.hypot(c.x,c.y);return f.normal.x*c.x+f.normal.y*c.y>.0 and h>rad(max(-2.29,min(1.15,c.z)))-.030
            bmesh.ops.delete(b,geom=[f for f in b.faces if out(f)==bool(inner)],context='FACES')
            if inner:obj(b,lin_,'s_t',50)
            else:q=obj(b,lin_,grp,50)
        GROUPS[grp].remove(o);bpy.data.objects.remove(o);return q
    part(True,lambda p:mix(R,RD,ss(-1.2,-2.2,p.z)*.6));part(False,lambda p:mix(C,CD,ss(-.55,-1.2,p.y)*.7))
    for _,o in cuts:bpy.data.objects.remove(o)
    # the seam: a teal belt with rivets
    for s in(-1,1):
        zz=[-2.02+3.10*i/24 for i in range(25)];zz=[z for z in zz if rad(z)>.34]
        P=[on(s*side(SEAM,z),z,.004) for z in zz];band(P,.125,.030,T,'s_B',lambda p,s=s:nrm(s*side(SEAM,p.z),p.z),closed=False,step=3)
        for i,z in enumerate(zz[1:-1]):
            for d in(-.040,.040):
                a=s*side(SEAM+d,z);stud(on(a,z,.030),nrm(a,z),.013,BRS,'s_B',7)
    if DET<.2:return
    # ribs with rivets round the hull
    with plain():
        for z in(-1.45,-.12,.80):
            a0=side(SEAM,z)
            for up in(1,0):
                m1,m2=(40,24) if DET>=.4 else (18,10);A=[-a0+.05+(2*a0-.10)*i/m1 for i in range(m1+1)]
                if up:B=[on(a,z,0) for a in A]
                else:A=[a0+.05+(TAU-2*a0-.10)*i/m2 for i in range(m2+1)];B=[on(a,z,0) for a in A]
                band(B,.070,.018,RD if up else CD,'s_B',lambda p:nrm(math.atan2(p.x,p.y),p.z),closed=False,step=1)
                for a in A[1:-1:2]:stud(on(a,z,.017),nrm(a,z),.012,mix(R,0xffffff,.25) if up else 0xffffff,'s_B',6)
    # tail cone cap
    with at((0,0,-2.30),(PI/2,0,0)):lathe([(.0,-.10),(.13,-.10),(.175,-.05),(.175,.06),(.15,.10),(0,.10)],BRS,'s_B',24)
    if DET<.4:return
    # patches: somebody has mended it
    with plain():
        for a,z,w,h,col,t in((.62,-1.18,.42,.36,CU,.12),(-.70,.52,.34,.26,T,-.2),(2.20,-.55,.50,.34,CU,.1),(-2.30,.35,.36,.44,0x8fb8b4,.15)):
            n=8;m=6
            def g(u,v,off):
                x=u*w/2;y=v*h/2;c,s=math.cos(t),math.sin(t);return on(a+(x*c-y*s)/rad(z),z+(x*s+y*c),off)
            out=rrect(2,2,.35,4);V=[];F=[]
            L=[[g(u*k,v*k,o) for u,v in out] for k,o in((1.0,-.004),(1.0,.012),(.95,.020),(.6,.021),(.25,.021))];skin(L,col,'s_B',caps=(False,True),sharp=60)
            for i in range(5):
                for u,v in((-.84+.42*i,.84),(-.84+.42*i,-.84)):stud(g(u,v,.019),nrm(a,z),.013,mix(col,0xffffff,.45),'s_B',7)
            for i in range(1,3):
                for u in(-.86,.86):stud(g(u,-.84+.56*i,.019),nrm(a,z),.013,mix(col,0xffffff,.45),'s_B',7)
        # cartoon light on its shoulder
        for s in(1,):
            for z0,z1,w in((-.05,.62,.070),(-.36,-.20,.062)):
                P=[on(s*(.74+.05*math.sin((z-z0)*2)),z,.003) for z in[z0+(z1-z0)*i/6 for i in range(7)]];shine(P,w,0xffd9c8,'s_B',.004,lambda p:nrm(math.atan2(p.x,p.y),p.z))
def port(a,z,r):
    m=aim(on(a,z,-.02),nrm(a,z))
    with at(m=m):
        lathe([(r-.012,-.07),(r-.012,.050),(r+.012,.066),(r+.060,.060),(r+.085,.036),(r+.088,-.03),(r+.02,-.07)],BRS,'s_B',36,close=False)
        for i in range(8):
            with at((0,0,0),(0,TAU*(i+.5)/8,0)):bolt((r+.045,.058,0),(0,1,0),.017,BRD,'s_B')
        ball(r,0xd4f2f4,'x_Port',(1,.30,1),24,8,half=0)
    with at(m=m):
        with at((0,-.06,0)):torus(r+.02,.030,WD,'s_I',30,8)
def bow():
    # the big round window: he looks through it the whole way, so its rings are cut fine whatever DET says
    def fine(*a,**k):
        if LEVEL!='near':return lathe(*a,**k)
        OPEN.append(_l(*a[:3],84,**k))
    with at((0,0,1.16),(PI/2,0,0)):
        fine([(.80,-.10),(.80,.075),(.825,.115),(.90,.115),(.965,.080),(.985,.020),(.975,-.060),(.92,-.10)],BRS,'s_B',56,close=False)
        fine([(.955,-.115),(1.005,-.085),(1.005,-.035),(.965,-.01)],T,'s_B',56,close=False)
        for i in range(16):
            with at((0,0,0),(0,TAU*(i+.5)/16,0)):bolt((.892,.108,0),(0,1,0),.029,BRD,'s_B')
        with at((0,.06,0)):(_b if LEVEL=='near' else ball)(.815,0xd4f2f4,'x_Dome',(1,.62,1),44,12,half=0)
    P=[]
    for i in range(7):
        a=-.95+.60*i/6;e=.70;P.append(Vector((math.sin(a)*math.sin(e)*.822,math.cos(a)*math.sin(e)*.822,1.22+math.cos(e)*.822*.62)))
    shine(P,.050,0xffffff,'x_Shine',.003,lambda p:Vector((p.x,p.y,(p.z-1.0)*1.4)))
    # lamps like a frog's eyes
    for s,nm in((1,'LmL'),(-1,'LmR')):
        a=s*.72;z=.82;b=on(a,z);n=nrm(a,z);top=b+Vector((s*.10,.30,.10));tube([b+n*.005,b+n*.12,top-Vector((0,.05,0))],.050,K2,'s_B',10,5)
        with at(m=aim(b,n)):lathe([(.13,0),(.13,.03),(.09,.055),(.05,.075)],BRS,'s_B',18,close=False)
        for i in range(5):stud(b+n*.028+Matrix.Rotation(TAU*i/5,3,n)@(n.cross(Vector((0,0,1))).normalized()*.105),n,.011,BRD,'s_B',6)
        PIV['s_'+nm]=PIV['g_'+nm]=PIV['x_'+nm]=(top,(0,1,0))
        with at(m=mat(top,(PI/2-.0,0,0))):
            turn([(0,-.23),(.07,-.225),(.15,-.17),(.195,-.07),(.205,.05),(.235,.075),(.240,.115),(.215,.135),(.195,.115)],[R]*4+[BRS]*4,'s_'+nm,28)
            lathe([(.196,.112),(.17,.03),(.09,-.03),(0,-.05)],0xf6f2dc,'s_'+nm,24,close=False)
            ball(.075,0xfff6c4,'g_'+nm,(1,1.1,1),16,10);ball(.196,0xfff3c0,'x_'+nm,(1,.38,1),24,8,half=.0)
            # an eyelid: half a shell over the top of the glass, a little sleepy towards the outside
            q=.232;rows=[]
            nu,nv=(8,20) if DET>.8 else (4,12) if DET>=.4 else (3,6)
            for i in range(nu+1):
                t=i/nu;row=[]
                for k in range(nv+1):
                    a=-PI/2+PI*k/nv;row.append(Vector((math.sin(a)*q*math.cos(t*.95),.085+math.sin(t*.95)*q*.62,-math.cos(a)*q*math.cos(t*.95)*1.0+(-.115)*0)))
                rows.append(row)
            with at((0,0,-.035),(0,s*.16,0)):skin(rows,R,'s_'+nm,closed=False,sharp=80,mods=(solid(.016,-1),))
        for dx in(-.125,.125):tube([top+Vector((dx*1.72,-.02,0)),top+Vector((dx*1.72,-.15,0)),top+Vector((dx*.5,-.19,0))],.022,K2,'s_B',7,3)
def tower():
    y0=rad(TZ)-.12;y1=1.60
    with at((0,0,TZ)):
        lathe([(TR+.09,y0-.02),(TR+.075,y0+.10),(TR+.02,y0+.15),(TR,y0+.20),(TR,y1-.10),(TR+.05,y1-.07),(TR+.055,y1-.01),(TR+.02,y1+.01),(TR-.045,y1+.01),(TR-.055,y1-.05),(TR-.055,.92)],lambda p,n:BRS if p.y>y1-.095 and math.hypot(p.x,p.z-TZ)>TR-.045 else (0xe9d9b6 if math.hypot(p.x,p.z-TZ)<TR-.02 else mix(R,RD,.55 if p.y<y0+.16 else 0)),'s_B',44,sharp=45,close=False)
        lathe([(TR+.002,y0+.27),(TR+.012,y0+.275),(TR+.012,y0+.345),(TR+.002,y0+.35)],C,'s_B',44,close=False)
        for i in range(14):
            a=TAU*i/14
            with at((0,0,0),(0,a,0)):stud((0,y0+.115,TR+.068),(0,.45,1),.015,mix(R,0xffffff,.25),'s_B',7)
        # hand rail
        P=[Vector((math.sin(a)*(TR+.17),y1-.11,math.cos(a)*(TR+.17))) for a in[.75+ (TAU-1.5)*i/20 for i in range(21)]];tube(P,.019,BRS,'s_B',8,2)
        for a in(.75,1.9,PI-.35,PI+.35,TAU-1.9,TAU-.75):tube([Vector((math.sin(a)*(TR+.17),y1-.11,math.cos(a)*(TR+.17))),Vector((math.sin(a)*(TR+.12),y1-.22,math.cos(a)*(TR+.12))),Vector((math.sin(a)*(TR-.01),y1-.25,math.cos(a)*(TR-.01)))],.014,BRS,'s_B',7,4)
        # a little front window with a hood
        with at((0,y0+.235+.155,TR+.0),(PI/2,0,0)):
            lathe([(.070,-.01),(.072,.030),(.095,.034),(.115,.014),(.115,-.05)],BRS,'s_B',20,close=False);ball(.074,0x9fe0e6,'s_B',(1,.45,1),16,6,half=0)
        # the lifebelt on its side
        with at((-(TR+.055),y0+.30,-.0),(0,0,PI/2)):
            for k in range(8 if DET>.2 else 0):
                a0=TAU*k/8;tube([Vector((math.sin(a0+TAU/8*i/4)*.150,0,math.cos(a0+TAU/8*i/4)*.150)) for i in range(5)],.047,O if k%2 else 0xffffff,'m_B',10,2,caps=False)
            rope([Vector((math.sin(TAU*i/16)*(.195+.020*(i%4==2)),0,math.cos(TAU*i/16)*(.195+.020*(i%4==2)))) for i in range(16)],.0085,0xf0dca8,'m_B',2,closed=True,n=5)
        with plain():
            # a ship's bell on the other
            with at((TR+.115,y0+.42,.02)):
                tube([(-.12,.075,0),(-.03,.10,0),(0,.075,0)],.013,K2,'s_B',7,4);lathe([(0,.075),(.030,.070),(.048,.045),(.054,.0),(.066,-.05),(.088,-.075),(.080,-.082),(.055,-.055)],BRS,'s_B',20,close=False);ball(.020,BRD,'s_B',seg=9,ring=6);tube([(0,-.03,0),(0,-.095,0)],.008,BRD,'s_B',6,1);ball(.018,BRD,'s_B',seg=8,ring=6)
    with plain():
        # rungs from the skid up to the tower on both sides
        for s in(-1,1):
            for y in(-.62,-.12,.18,.48,.76,.98):
                a=s*side(y,TZ+.20);p=on(a,TZ+.20);n=nrm(a,TZ+.20);d=Vector((0,0,.12));tube([p-d-n*.01,p-d+n*.07,p-d*.72+n*.095,p+d*.72+n*.095,p+d+n*.07,p+d-n*.01],.017,BRS,'s_B',7,3)
                for e in(-1,1) if DET>.8 else():
                    with at(m=aim(p+d*e,n)):cyl(.032,.014,BRD,'s_B',10,.004)
    # the hatch: a fat lid with a hand wheel on top
    hy=y1+.012;hz=TZ-TR-.02;PIV['s_Hatch']=(Vector((0,hy+.03,hz)),(1,0,0))
    with at((0,hy,TZ)):
        lathe([(0,-.030),(TR-.10,-.030),(TR-.06,.0),(TR+.035,.0),(TR+.045,.025),(TR+.02,.055),(TR-.08,.085),(TR*.55,.125),(TR*.25,.142),(0,.145)],lambda p,n:K2 if p.y<hy-.002 else BRS if p.y<hy+.052 else R,'s_Hatch',40,sharp=50)
        for i in range(8):
            with at((0,0,0),(0,TAU*(i+.5)/8,0)):stud((0,.066,TR-.035),(0,1,.4),.018,BRD,'s_Hatch',8)
        cyl(.06,.09,BRS,'s_Hatch',16,.012)
        with at((0,.205,0)):
            cyl(.055,.05,BRD,'s_Hatch',14,.01);torus(.185,.024,BRS,'s_Hatch',30,8)
            for i in range(4):
                with at((0,0,0),(0,TAU*i/4+.4,0)):tube([(0,.0,0),(0,-.004,.18)],.016,BRS,'s_Hatch',7,1)
        with at((0,.150,0)):cyl(.026,.10,K2,'s_Hatch',10,.003)
        for x in(-.13,.13):
            with at((x,.022,-TR-.02)):rbox(.075,.055,.15,BRD,'s_Hatch',.015,2)
        with at((0,-.055,0)):cyl(.045,.05,BRD,'s_Hatch',12,.008);torus(.12,.017,BRS,'s_Hatch',22,7)
        for i in range(3):
            with at((0,-.055,0),(0,TAU*i/3,0)):tube([(0,0,0),(0,0,.12)],.011,BRS,'s_Hatch',6,1)
    with at((0,hy+.03,hz),(0,0,PI/2)):cyl(.030,.44,K2,'s_B',12,.005)
    for x in(-.21,.0,.21):
        with at((x,hy-.03,hz+.02)):rbox(.06,.12,.10,BRD,'s_B',.015,2)
    # periscope: beside the hatch, in front of the tower
    px,pz=.0,TZ+TR+.27;PIV['s_Peri']=PIV['x_Peri']=(Vector((px,0,pz)),(0,1,0));py=rad(pz)
    with at((px,0,pz)):
        lathe([(.17,py-.06),(.165,py+.03),(.12,py+.07),(.11,py+.15),(.085,py+.17),(.060,py+.17)],lambda p,n:BRS if p.y>py+.06 else RD,'s_B',24,close=False)
        cyl(.001,.001,K,'s_B',3,0)
        lathe([(.055,.30),(.055,py+.52),(.066,py+.53),(.066,py+.57),(.055,py+.58),(.052,py+.70)],lambda p,n:STL if p.y<py+.515 or p.y>py+.575 else BRS,'s_Peri',18,close=False)
        tube([(0,py+.68,0),(0,py+.80,.0),(0,py+.865,.055),(0,py+.875,.13)],.066,R,'s_Peri',16,6)
        with at((0,py+.875,.17),(PI/2,0,0)):lathe([(.060,-.05),(.085,-.04),(.110,.05),(.118,.085),(.100,.10),(.088,.08)],BRS,'s_Peri',22,close=False);ball(.092,0x7fd8e4,'s_Peri',(1,.35,1),18,7,half=0)
        # eyepiece and handles below
        with at((0,.30,0)):
            cyl(.085,.17,K2,'s_Peri',18,.015)
            with at((0,0,-.10),(PI/2,0,0)):lathe([(0,.0),(.052,0),(.060,-.03),(.060,-.08),(.046,-.085),(.040,-.05),(0,-.05)],K,'s_Peri',16)
            for s in(-1,1):tube([(s*.07,-.03,0),(s*.17,-.05,0)],.013,STL,'s_Peri',7,1);tube([(s*.17,-.05,0),(s*.29,-.075,0)],.024,R,'s_Peri',9,1)
def stern():
    z=-2.40;Rr=.66
    # the duct
    with at((0,0,z),(PI/2,0,0)):
        turn([(Rr-.012,-.17),(Rr+.030,-.185),(Rr+.070,-.150),(Rr+.085,-.09),(Rr+.095,.0),(Rr+.084,.10),(Rr+.070,.155),(Rr+.030,.20),(Rr-.015,.17),(Rr-.030,.0),(Rr-.012,-.17)],[O,O,O,R,R,C,C,C,RD,RD],'s_B',52)
        for i in range(12):
            with at((0,0,0),(0,TAU*i/12,0)):stud((0,.075,Rr+.086),(0,.1,1),.014,mix(R,0xffffff,.3),'s_B',6)
    # four fins holding it
    for i in range(4):
        a=TAU*i/4+PI/4;d=Vector((math.sin(a),math.cos(a),0));rows=[]
        for q,z0,z1,t in((.30,-1.55,-2.12,.055),(.46,-1.86,-2.30,.045),(.60,-2.08,-2.42,.036),(Rr+.03,-2.20,-2.52,.030)):
            s=Vector((d.y,-d.x,0));zm=(z0+z1)/2;h=(z0-z1)/2;rows.append([d*q+Vector((0,0,zm+math.cos(b)*h))+s*(math.sin(b)*t*(1+.35*math.cos(b))) for b in[TAU*k/sec(14) for k in range(sec(14))]])
        skin(rows,T,'s_B',caps=(False,False),sharp=60)
    # the propeller: four fat petals
    pz=-2.42;PIV['s_Prop']=(Vector((0,0,pz)),(0,0,1))
    with at((0,0,pz),(-PI/2,0,0)):lathe([(.0,.21),(.045,.195),(.085,.14),(.115,.05),(.120,-.06),(.115,-.09),(0,-.09)],lambda p,n:O if p.z<pz-.12 else BRS,'s_Prop',26)
    for i in range(4):
        a=TAU*i/4;M=Matrix.Rotation(a,3,'Z');rows=[]
        for q,w,tw,t in((.09,.075,1.05,.030),(.18,.120,.95,.028),(.30,.185,.80,.024),(.42,.205,.66,.020),(.52,.165,.56,.016),(.585,.080,.50,.012)):
            c,s=math.cos(tw),math.sin(tw);sw=.05*math.sin(q*3.2);sc=[]
            for k in range(sec(14)):
                b=TAU*k/sec(14);u=math.cos(b)*w+sw;v=math.sin(b)*t+.10*(u*u);sc.append(M@Vector((u*c-v*s,q,-(u*s+v*c)*.72))+Vector((0,0,pz)))
            rows.append(sc)
        skin(rows,lambda p,n:BRS if math.hypot(p.x,p.y)<.50 else mix(BRS,0xfff2c0,.7),'s_Prop',caps=(True,True),sharp=70)
    # rudder and planes behind the screw
    for nm,ax,hz in(('s_Rud',(0,1,0),0),('s_Elev',(1,0,0),1)):
        PIV[nm]=(Vector((0,0,-2.76)),ax);rt=mat((0,0,0),(0,0,PI/2 if hz else 0))
        with at(m=rt):
            def cut_(y,z0,z1):
                zm=-2.76+(z0+z1)/2;h=(z0-z1)/2;return [Vector((math.sin(b)*.030*(1+.4*math.cos(b))*(1 if abs(y)<.6 else .6),y,zm+math.cos(b)*h)) for b in[TAU*k/sec(16) for k in range(sec(16))]]
            A=[(-.70,-.02,-.26),(-.56,.05,-.36),(-.47,.05,-.375)];B=[(-.47,.05,-.375),(-.25,.05,-.40),(.25,.05,-.40),(.47,.05,-.375)]
            skin([cut_(*q) for q in A],O,nm,caps=(True,False),sharp=60);skin([cut_(*q) for q in B],T,nm,caps=(False,False),sharp=60);skin([cut_(-y,a,b) for y,a,b in A[::-1]],O,nm,caps=(False,True),sharp=60)
    for a in(0,PI/2,PI,-PI/2):
        d=Vector((math.sin(a),math.cos(a),0));tube([d*(Rr+.05)+Vector((0,0,-2.52)),d*(Rr+.09)+Vector((0,0,-2.66)),d*(Rr+.055)+Vector((0,0,-2.76))],.024,K2,'s_B',8,4)
        with at(m=aim(d*(Rr+.075)+Vector((0,0,-2.76)),d)):cyl(.045,.055,BRS,'s_B',14,.01)
def flanks():
    for s in(-1,1):
        # ballast tanks, strapped on
        x,y=s*1.10,-.84;q=.235
        with at((x,y,-.30),(PI/2,0,0)):
            L=.86;E1=[(0,-L-.17)]+[(q*math.sin(b),-L-math.cos(b)*.17) for b in(.35,.7,1.05,1.35)]+[(q,-L),(q,-L+.05)];E2=[(b,-c) for b,c in E1[::-1]];turn(E1+E2,[O]*(len(E1)-1)+[T]+[O]*(len(E2)-1),'s_B',30)
            with plain():
                for h in(-.80,-.42,.42,.80):
                    with at((0,h,0)):lathe([(q-.002,-.035),(q+.016,-.035),(q+.020,0),(q+.016,.035),(q-.002,.035)],BRS,'s_B',30,close=False)
            with at((0,L+.17,0)):cyl(.045,.07,BRS,'s_B',12,.01)
        with plain():
            wheel(Vector((x,y,.79)),(0,0,1),.060,R,'s_B')
            tube([(x,y+.16,.66),(x-s*.02,y+.34,.68),(x-s*.10,y+.42,.60),on(s*side(-.42,.52),.52,-.02)],.024,CU,'s_B',8,6)
            for z in(-.95,.35):
                a=s*side(-.80,z);p=on(a,z,-.02);tube([p,Vector((x-s*.16,y+.02,z))],.050,K2,'s_B',9,1,smooth=False);torus
            shine([Vector((x+s*.12,y+.200,z)) for z in(-.62,-.45,-.28,-.10,.06)],.034,0xcffaf2,'s_B',.003,(s*.5,.86,0))
        # skids
        kx=s*.80;tube([(kx,FOOT+.26,1.28),(kx,FOOT+.09,1.10),(kx,FOOT+.05,.80),(kx,FOOT+.05,-.4),(kx,FOOT+.05,-1.35),(kx,FOOT+.11,-1.60)],.055,K2,'s_B',12,5)
        ball(.075,O,'s_B',seg=12,ring=8) if 0 else None
        with at((kx,FOOT+.28,1.295)):ball(.078,O,'s_B',seg=14,ring=9)
        for z in(-1.05,.0,.72):
            b=on(s*side(-.93 if abs(z)<.9 else -.80,z),z,-.03);tube([b,Vector((kx-s*.02,FOOT+.30,z)),Vector((kx,FOOT+.07,z))],.040,K2,'s_B',9,4)
            with at((kx,FOOT+.05,z),(PI/2,0,0)):cyl(.072,.14,BRS,'s_B',16,.012)
            with at(m=aim(b+(b-Vector((0,0,z))).normalized()*.03,nrm(s*side(-.93 if abs(z)<.9 else -.80,z),z))):cyl(.090,.030,BRD,'s_B',16,.008)
        # side screws in their rings
        tz=-1.42;tp=on(s*1.45,tz)+Vector((s*.34,.02,0));nm='s_Th'+('L' if s>0 else 'R');PIV[nm]=(tp,(0,0,1))
        tube([on(s*1.45,tz,-.04),on(s*1.45,tz)+Vector((s*.10,.02,0))],.055,K2,'s_B',10,2)
        with at(m=mat(tp,(PI/2,0,0))):
            lathe([(.200,-.09),(.222,-.10),(.245,-.06),(.250,.03),(.235,.09),(.212,.10),(.196,.06),(.200,-.09)],lambda p,n:C if p.z>tz+.055 else R,'s_B',30,close=False,sharp=60)
            for k in range(3):
                with at((0,-.02,0),(0,TAU*k/3+s*PI/2,0)):tube([(0,0,.03),(0,0,.205)],.013,K2,'s_B',6,1)
        with at(m=mat(tp+Vector((0,0,.03)),(PI/2,0,0))):
            lathe([(0,-.05),(.040,-.05),(.045,0),(.030,.055),(0,.070)],BRS,nm,14)
            for k in range(3):
                with at((0,0,0),(0,TAU*k/3,0)),at((0,0,.105),(0,0,.62)):rbox(.090,.014,.150,BRS,nm,.006,2,fn=lambda v:(v.x*(1.0+v.z*3.2),v.y,v.z))
    with plain():
        # a star in a ring on its forehead, between the lamps
        p=on(0,.66)
        with at(m=aim(p,nrm(0,.66),(0,0,-1))):turn([(0,.012),(.130,.012),(.130,.022),(.142,.034),(.160,.034),(.170,.012),(.170,-.03)],[C]+[BRS]*5,'s_B',36);star(Vector((0,.022,0)),(0,1,0),.100,0xf25a3a,'s_B',0)
        # keel, anchor, hoses
        for z0,z1 in((-1.5,.9),):
            P=[Vector((0,-rad(z)-.01,z)) for z in[z0+(z1-z0)*i/14 for i in range(15)]];band(P,.17,.085,TD,'s_B',(0,-1,0),closed=False,step=2)
            for p in P[1:-1:2]:stud(p-Vector((0,.083,0)),(0,-1,0),.022,BRS,'s_B',8)
    with plain():
            # the exhaust with its rain cap, a hose along the back
            b=on(.42,-1.42);tube([b-Vector((0,.05,0)),b+Vector((.03,.16,-.04)),b+Vector((.03,.30,-.16))],.052,CU,'s_B',12,5)
            with at(m=aim(b+Vector((.03,.31,-.17)),(0,.75,-.7))):lathe([(.040,-.02),(.072,-.02),(.076,.03),(.056,.045),(.044,.02)],BRS,'s_B',16,close=False)
            b=on(-.42,-1.42);tube([on(-.42,-1.42,-.03),on(-.42,-1.42,.09),on(-.36,-1.25,.13),on(-.26,-1.10,.10),on(-.22,-1.03,-.02)],.035,K,'s_B',9,8,rib=(16,.22))
            tube([on(.0,-1.55,-.02),on(0,-1.55,.10),on(0,-1.56,.66)],lambda t:.016*(1.3-.8*t),K2,'s_B',7,3);ball
            with at((0,on(0,-1.56,.70).y,on(0,-1.56,.70).z)):ball(.040,O,'s_B',seg=12,ring=8)
def basket():
    # a wire basket under the window for what the arm picks up
    x0,z0,z1,y0,y1=.44,1.22,1.80,-1.24,-.96;W0=.012
    for y in(y0,(y0+y1)/2,y1):
        k=.90+.10*(y-y0)/(y1-y0);P=[(-x0*k,y,z0),(-x0*k,y,z1-.10),(-x0*k+.10,y,z1*1.0-.0+(k-1)*.2),(x0*k-.10,y,z1+(k-1)*.2),(x0*k,y,z1-.10),(x0*k,y,z0)];tube(P,.020 if y==y1 else W0,BRS if y==y1 else STL,'s_B' if y==y1 else 's_t',7,4,closed=True)
    for i in range(7):
        x=-x0*.9+x0*1.8*i/6;tube([(x,y1,z1-(.02 if 0<i<6 else .10)),(x*.94,y0,z1-.03-(0 if 0<i<6 else .09)),(x*.94,y0-.004,z0+.02),(x,y1,z0)],W0,STL,'s_t',6,1,smooth=False)
    for i in range(1,5):
        z=z0+(z1-z0)*i/5;tube([(-x0,y1,z),(-x0*.9,y0,z),(x0*.9,y0,z),(x0,y1,z)],W0,STL,'s_t',6,1,smooth=False)
    for s in(-1,1):tube([(s*.34,y1,z0),(s*.34,y1+.08,z0-.10),on(s*(PI-.36),.98,-.02)],.030,K2,'s_B',8,4)
def arm():
    """folded in front of its right cheek, elbow out"""
    S=Vector((-.80,-.82,1.02));b=on(-(PI-.86),.86);tube([on(-(PI-.86),.80,-.04),b+Vector((-.02,-.02,.10)),S+Vector((0,-.04,-.03))],.080,K2,'s_B',12,4)
    E=Vector((-1.05,-.52,1.60));Wr=Vector((-.62,-.72,2.12));dw=(Wr-E).normalized()
    PIV['s_Arm0']=(S,(0,1,0));with_=0
    with at(m=mat(S)):cyl(.125,.13,BRS,'s_Arm0',22,.02);
    with at(m=mat(S+Vector((0,.10,0)),(0,0,PI/2))):cyl(.095,.21,K2,'s_Arm0',18,.02);cyl(.050,.25,BRS,'s_Arm0',12,.01)
    S1=S+Vector((0,.10,0));side_=lambda d:Vector((d.z,0,-d.x)).normalized()
    PIV['s_Arm1']=(S1,tuple(side_(E-S1)));PIV['s_Arm2']=(E,tuple(side_(Wr-E)));PIV['s_Wri']=(Wr,tuple(dw))
    def bone(a,b,r0,r1,col,g,ax):
        d=(b-a);L=d.length
        with at(m=aim(a,d)):lathe([(r0*.8,.07),(r0,.10),(r0*.92,L*.5),(r1,L-.09),(r1*.85,L-.06)],col,g,18);lathe([(r0*1.08,.13),(r0*1.12,.15),(r0*1.12,.19),(r0*1.05,.21)],BRS,g,18,close=False)
        for p,q in((b,1),):
            with at(m=aim(p,ax)):cyl(r1*1.25,.17,K2,g,18,.02);cyl(r1*.62,.21,BRS,g,12,.012)
    bone(S1,E,.080,.064,R,'s_Arm1',side_(E-S1));bone(E,Wr-dw*.02,.066,.052,C,'s_Arm2',side_(Wr-E))
    # a piston along each
    tube([S1+Vector((0,.10,.05)),S1.lerp(E,.45)+Vector((0,.095,0))],.026,STD,'s_Arm1',8,1);tube([S1.lerp(E,.40)+Vector((0,.095,0)),E+Vector((0,.085,-.05))],.015,STL,'s_Arm1',7,1)
    tube([S1+Vector((-.09,.02,-.04)),S1.lerp(E,.5)+Vector((-.13,-.02,0)),E+Vector((-.10,-.05,-.03))],.017,K,'s_Arm1',7,6)
    with at(m=aim(Wr,dw)):
        cyl(.070,.10,BRS,'s_Wri',18,.015)
        with at((0,.08,0)):lathe([(.055,-.03),(.085,.0),(.085,.05),(.045,.075),(0,.075)],K2,'s_Wri',18)
        for s,n in((1,'s_ClA'),(-1,'s_ClB')):
            m=STACK[-1];PIV[n]=(m@Vector((s*.055,.115,0)),tuple((m.to_3x3()@Vector((0,0,1))).normalized()))
            pr=[(.035,.10),(.105,.17),(.135,.26),(.105,.355),(.030,.41)];rows=[]
            for k,(x,y) in enumerate(pr):
                w=(.036,.043,.043,.036,.018)[k];rows.append([Vector((s*x+math.cos(TAU*j/10)*w*s,y+math.cos(TAU*j/10)*w*(-.4 if k<2 else .5),math.sin(TAU*j/10)*(.050 if k<4 else .034))) for j in range(10)])
            skin(rows,lambda p,n:O,n,sharp=70)
            for y in(.215,.265,.315):
                with at((s*.088,y,0),(0,0,s*.3)):rbox(.030,.026,.070,K,n,.008,1)
            with at((s*.055,.115,0),(PI/2,0,0)):cyl(.034,.125,BRS,n,12,.008)
def dial(p,n,r,i,up=(0,1,0)):
    with at(m=aim(p,n,up)):
        lathe([(r,-.02),(r*1.18,-.02),(r*1.18,.014),(r*1.04,.022),(r*.98,.012)],BRS,'s_I',24,close=False);lathe([(0,-.024),(r*1.05,-.024),(r*1.17,-.018)][::-1],K2,'s_I',24,close=False);lathe([(0,.004),(r,.004)],0xfdf6e0,'m_I',24,close=False)
        for k in range(9 if DET>.8 else 0):
            a=-2.2+4.4*k/8
            with at((0,.0055,0),(0,a,0)),at((0,0,r*.80)):rbox(r*.07,.003,r*.24,0xd83a26 if k>6 else K,'m_I',0)
        m=STACK[-1]
        if i is not None:
            g=f's_Ned{i}';PIV[g]=(m@Vector((0,.010,0)),tuple((m.to_3x3()@Vector((0,1,0))).normalized()))
            with at((0,.010,r*.28)):rbox(r*.09,.004,r*.86,0xd83a26,g,0)
            with at((0,.012,0)):cyl(r*.14,.010,K,g,10,.002)
def cabin():
    fy=-.74
    # floor: planks, cut to the hull
    n=11 if DET>.4 else 1;zz=[-1.38+2.46*i/16 for i in (range(17) if DET>.4 else range(0,17,4))]
    for i in range(n):
        x0=-1.0+2.0*i/n+.005;x1=-1.0+2.0*(i+1)/n-.005;w=lambda z:math.sqrt(max(0,(rad(z)-.06)**2-fy**2));L=[(max(-w(z),x0),min(w(z),x1),z) for z in zz];L=[q for q in L if q[1]-q[0]>.01]
        if len(L)<2:continue
        c=mix(W,WD,(i*7%5)/9);skin([[Vector((a,fy,z)),Vector((b,fy,z)),Vector((b,fy-.03,z)),Vector((a,fy-.03,z))] for a,b,z in L],c,'m_I',sharp=30)
    # the wall behind, with a round door and shelves of dials
    z=-1.34;q=rad(z)-.05
    with at((0,0,z),(PI/2,0,0)):lathe([(0,0),(q,0)],0xd9e6d6,'m_I',44,close=False);lathe([(.42,.0),(.42,.035),(.36,.05),(.36,.0)],BRS,'s_I',36,close=False);lathe([(0,.045),(.20,.040),(.355,.012)],T,'s_I',36,close=False)
    if DET>.4:
        wheel(Vector((0,0,z+.05)),(0,0,1),.13,R,'s_I',5)
        for a in(.7,1.5,2.4,-.7,-1.5,-2.4):bolt((math.sin(a)*.39,math.cos(a)*.39,z+.045),(0,0,1),.022,BRD,'s_I')
        for x,y,r in((-.60,.32,.10),(.60,.32,.10),(.62,.02,.075),(-.62,.02,.075)):dial(Vector((x,y,z+.03)),(0,0,1),r,None)
        for s in(-1,1):tube([(s*.50,-.70,z+.07),(s*.50,-.34,z+.07),(s*.62,-.20,z+.07),(s*.62,-.08,z+.07)],.028,CU,'s_I',9,5);tube([(s*.72,-.60,z+.07),(s*.74,-.10,z+.07),(s*.76,.20,z+.07)],.020,BRS,'s_I',8,4)
        # hoops inside the hull
        for zr in(-.12,.80):
            P=[Vector((math.sin(a)*(rad(zr)-.075),math.cos(a)*(rad(zr)-.075),zr)) for a in[-2.15+4.3*i/40 for i in range(41)]];band(P,.075,.030,T,'s_I',lambda p:Vector((-p.x,-p.y,0)),closed=False,step=1)
            for p in P[2:-2:3]:stud(p-Vector((p.x,p.y,0)).normalized()*.030,(-p.x,-p.y,0),.013,BRS,'s_I',6)
    # two seats: buttoned leather shells on brass posts
    for x in(.37,-.37):
        with at((x,0,.02)):
            cy=fy
            with at((0,cy+.02,0)):lathe([(0,-.02),(.19,-.02),(.19,.01),(.08,.04),(.055,.06)],BRS,'s_I',22,close=False)
            tube([(0,cy+.05,0),(0,-.50,0)],.050,STL,'s_I',12,1)
            with at((0,-.455,.02)):rbox(.50,.10,.46,WD,'m_I',.045,3)
            with at((0,-.405,.03)):rbox(.45,.10,.41,0xc8452f,'m_I',.045,3,fn=lambda v:(v.x,v.y+(.018*math.cos(v.x*6) if v.y>0 else 0),v.z),div=(4,1,3))
            rows=[]
            for y,w,dz,t in((-.42,.42,-.20,.10),(-.30,.52,-.235,.13),(-.10,.55,-.265,.13),(.06,.49,-.285,.12),(.15,.36,-.295,.09),(.185,.20,-.30,.05)):
                P=[]
                for k in range(24):
                    b=TAU*k/24;X=math.copysign(abs(math.cos(b))**.75,math.cos(b))*w/2;P.append(Vector((X,y,dz+math.copysign(abs(math.sin(b))**.8,math.sin(b))*t/2+.45*X*X)))
                rows.append(P)
            skin(rows,lambda p,n:0xc8452f if n.z>.15 else WD,'m_I',sharp=70)
            for bx in(-.12,0,.12) if DET>.4 else():
                for by in(-.22,-.06):ball(.016,BRS,'s_I',seg=8,ring=5) if 0 else stud((bx,by,-.185+.45*bx*bx-(.03 if by>-.1 else .010)),(0,0,1),.016,BRS,'s_I',8)
            for s in(-1,1):tube([(s*.27,-.44,-.12),(s*.29,-.27,-.14),(s*.29,-.235,.0),(s*.285,-.26,.15)],.026,BRS,'s_I',8,5)
    # the desk under the window
    zc=.86;rows=[]
    for y,z0,k in((fy,.93,.66),(-.52,.90,.70),(-.40,.80,.74),(-.325,.72,.76),(-.300,.755,.76),(-.255,1.00,.73),(-.30,1.07,.70)):
        rows.append([Vector((x*k/.76,y+.0*x,z0-.10*(x*x)/.58)) for x in[-.76+1.52*i/18 for i in range(19)]])
    skin(rows,lambda p,n:mix(T,TD,ss(-.35,-.7,p.y)) if p.y<-.33 else 0xf3e2b8,'s_I',closed=False,sharp=40)
    tube([Vector((x,-.312,.728-.10*x*x/.58)) for x in[-.76+1.52*i/12 for i in range(13)]],.022,BRS,'s_I',8,2)
    up=Vector((0,.985,-.17)).normalized()
    top=lambda x,z:Vector((x,-.300+(z-.755)*.184,z))
    for i,(x,z,r) in enumerate(((.0,.90,.078),(.185,.925,.058),(-.185,.925,.058))):
        with at(m=mat(top(x,z)+Vector((0,.035,0)))):pass
        c=top(x,z);d=Vector((0,.62,-.78)).normalized()
        with at(m=aim(c-Vector((0,.01,0)),Vector((0,1,-.1)))):lathe([(r*1.25,0),(r*1.1,.05),(r*.9,.09)],K2,'s_I',18,close=False)
        dial(c+Vector((0,.095,-.012)),d,r,i,(0,.78,.62))
    if DET>.4:
        # buttons and little lamps in a row, switches
        for i in range(7):
            x=-.24+.08*i;p=top(x,.79);col=(0xff5a3c,O,0x67d06a,0x4fc3e8,O,0xff5a3c,0x67d06a)[i]
            with at(m=aim(p,up)):lathe([(.024,0),(.024,.010),(.018,.014)],BRS,'s_I',12,close=False);ball(.018,col,'g_I',(1,.75,1),10,6,half=0)
        for x in(-.62,-.55,-.48):
            p=top(x,.78);
            with at(m=aim(p,up)):cyl(.018,.016,BRS,'s_I',10,.003);tube([(0,0,0),(0,.045,-.018)],.007,STL,'s_I',6,1)
    # the wheel on its column, before the left seat
    c=Vector((.37,-.235,.60));d=Vector((0,.42,-.91)).normalized();tube([Vector((.37,-.36,.86)),c-d*.03],.030,K2,'s_I',10,1);PIV['s_Yoke']=(c,tuple(d))
    with at(m=aim(c,d,(0,1,0))):
        cyl(.045,.05,BRS,'s_Yoke',16,.01);ball(.028,R,'s_Yoke',(1,.6,1),12,7)
        A=[2*.0+.62+ (TAU-1.24)*i/24 for i in range(25)];tube([Vector((math.sin(a)*.165,0,math.cos(a)*.165)) for a in A],.021,WD,'s_Yoke',10,1)
        for a in(.62,TAU-.62,PI):tube([Vector((0,0,0)),Vector((math.sin(a)*.165,0,math.cos(a)*.165))],.014,BRS,'s_Yoke',7,1)
        for a in(.62,TAU-.62):
            with at((math.sin(a)*.165,0,math.cos(a)*.165)):ball(.030,BRS,'s_Yoke',seg=12,ring=8)
    # the throttle: a ship's telegraph between the seats
    p=Vector((.0,-.30,.58));tube([(0,fy,.60),(0,-.42,.60)],.034,BRS,'s_I',12,1)
    with at((0,-.33,.60),(0,0,PI/2)):cyl(.105,.085,K2,'s_I',26,.015)
    for s in(-1,1):
        with at((s*.044,-.33,.60),(0,0,-s*PI/2)):
            lathe([(0,.003),(.088,.003)],0xfdf6e0,'m_I',26,close=False)
            for k in range(5 if DET>.8 else 0):
                a=-1.2+.6*k
                with at((0,.004,0),(0,a+(PI/2 if s>0 else -PI/2),0)),at((0,0,.060)):rbox(.012,.003,.034,(0xd83a26,O,K,0x67b05a,0x2f9a50)[k],'m_I',0)
    PIV['s_Lev']=(Vector((0,-.33,.60)),(1,0,0))
    for s in(-1,1):tube([(s*.062,-.33,.60),(s*.062,-.18,.60)],.011,BRS,'s_Lev',7,1)
    with at((0,-.17,.60),(0,0,PI/2)):cyl(.022,.17,R,'s_Lev',12,.008)
    with at((0,-.33,.60),(0,0,PI/2)):cyl(.024,.15,BRS,'s_Lev',12,.005)
    if DET>.4:
        # ladder up to the hatch, on the wall side
        for s in(-1,1):tube([(s*.15,fy,-1.02),(s*.15,.60,-1.02),(s*.15,1.02,-.94),(s*.15,1.45,-.925)],.020,BRS,'s_I',8,4)
        for i in range(8):y=fy+.22+.24*i;tube([(-.15,y,-1.02+.08*ss(.6,1.0,y)),(.15,y,-1.02+.08*ss(.6,1.0,y))],.016,BRS,'s_I',7,1)
        # cosy: a lamp overhead, a mug, a rolled chart, a fern in a pot behind
        with at((0,1.055,.18)):lathe([(.09,.05),(.09,.02),(.075,.0)],BRS,'s_I',18,close=False);ball(.072,0xffe9a8,'g_I',(1,-.85,1),16,7,half=0)
        with at(m=mat(top(.60,.79))):lathe([(0,.0),(.034,0),(.036,.075),(.030,.075),(.028,.02),(0,.02)],C,'s_I',16);torus
        for k,a in enumerate((.3,-.25)):
            with at((-.80,-.60+.07*k,-.70),(PI/2,0,a*.3)):cyl(.036,.60,0xf0dfb4,'m_I',12,.006)
PIV={}
LV=dict(ArmChain=1)
def build(level='look',det=1.):
    global DET,LEVEL
    DET,LEVEL=det,level;reset();PIV.clear();OPEN.clear()
    if level=='in':tower_=0;hull_=0;cabin();peri_only();keep=lambda g:g[2:] in('I','Peri','Yoke','Lev') or g[2:5]=='Ned'
    else:
        hull()
        if det>.2:
            for a,z,r in PORT:
                for s in(-1,1):port(s*a,z,r)
        bow();tower();stern();flanks()
        if det>.2:basket();arm()
        if level=='near':DET=.30;cabin();DET=det
        elif det>.2:cabin()
        keep=lambda g:True
    join('_B')
    for g in list(GROUPS):
        if not keep(g):
            for o in GROUPS.pop(g):bpy.data.objects.remove(o)
    outward()
    if level in('mid','far'):
        nm='s_Mid' if level=='mid' else 's_Far';A=[]
        for g in list(GROUPS):
            if g=='s_Prop' and level=='mid':continue
            L=GROUPS.pop(g)
            if g[0]=='x' or (level=='far' and (g[0]=='m' or g[2:] in('ThL','ThR','Peri'))):
                for o in L:bpy.data.objects.remove(o)
            else:A+=L
        # the window, dark and shiny, closes the big hole when the cabin isn't there
        GROUPS[nm]=A
        if level=='far':
            with at((0,0,1.16),(PI/2,0,0)):ball(.815,0x7fd0d8,nm,(1,.62,1),14,8,half=0)
    GL=[g for g in GROUPS if g[0]=='x' or g[0]=='g']
    return finish(PIV,aok=.50,aod=.30,noao=GL,rays=22 if det>.4 else 12)
def peri_only():
    g=set(GROUPS);tower();[bpy.data.objects.remove(o) for k in list(GROUPS) if k not in g and k!='s_Peri' for o in GROUPS.pop(k)]
DETS=dict(near=.415,mid=.30,far=.13,look=1.);DETS['in']=.90
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];lv=a[1];O_=build(lv,DETS[lv]);print(lv,tris(O_),'triangles',len(O_),'meshes',' '.join(f'{o.name}:{tris([o])}' for o in O_))
    export(f'{a[0]}/{lv}.glb',O_)
    if len(a)>2:
        S=[o for o in O_ if o.name[0]!='x'];g=[o.name for o in S if o.name[0]=='g']
        look(S,f'{a[2]}/{lv}.jpg',views=[(.70,.20),(-.75,.16),(2.5,.22),(0,.04)],size=560,cols=2,ink=.011 if lv!='in' else .005,glow=g,center=(0,.10,-.15),rad=2.35)
