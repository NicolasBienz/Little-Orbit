"""The inside of the rocket: a round cartoon cockpit you can walk about in, built from simple parts with ../machines/mkit.py.
/tmp/bl/bin/python make_cockpit.py -- low|up out.glb [preview.png [x,y,z,tx,ty,tz,lens]]     low = the pilot's deck, up = the passenger deck (level 3)
Then: node tools/pack_plain.mjs out.glb models/ck_low.glb (ck_up.glb).
Metres, z up, the front (window, console) at -y, the origin in the middle of the floor. In the game (07b-cockpit.js): x, y up, front +z.
Groups: Shell (walls, floor, bulkhead: no ink), Body (everything solid), Chair, Broken (only on the crashed ship), Fixed (only once it's
repaired), One (ceiling with one deck), Two (ceiling with the hatch, and the ladder), Glow* (unlit; GlowA/B/C blink in turns), and
moving parts with a pivot and axis: Fan, Dice, N1..N3 (gauge needles), Lever, Valve, Bob. Corner shadows are baked into the colours."""
import sys,os,math,random;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','machines'))
from mkit import *
from mkit import _obj
import mkit
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fastkit import _fin,tube      # the same parts, built much faster
argv=sys.argv[sys.argv.index('--')+1:];WHICH,OUT=argv[0],argv[1];PREV=argv[2] if len(argv)>2 else None;PCAM=[[float(v) for v in q.split(',')] for q in argv[3].split(';')] if len(argv)>3 else [(0,1.3,1.6,0,-1.5,1.2,18)]
CRM,TEAL,DTE,RED,DRD,BRS,DBR,WD,DWD,ST,DST,INK,GRN,BLU,PNK,ORG,WHT,NAVY=0xf3e6c4,0x3a9a94,0x1f5a60,0xd8432f,0x96281f,0xe0ab45,0x9c6d24,0xa5683a,0x6e4124,0xb4bfca,0x5d6772,0x26252d,0x5bbf72,0x3f7fc8,0xf08fb0,0xf08a2c,0xf9f5ea,0x27406e
RR=1.95;FY=-1.5;FA=math.asin(math.sqrt(RR*RR-FY*FY)/RR);H1=2.7;WZ=2.08;WR=.60
P2=math.pi/2;X9=(P2,0,0);reset();piv={}
def W(th,r=RR,z=0):return Vector((math.sin(th)*r,-math.cos(th)*r,z))
def face(th):return (0,0,th)     # rotation that turns a thing facing -y... at the front into one facing the middle from angle th (its front toward the middle)
def deg(d):return math.radians(d)
def mesh(V,F,col,grp,smooth=True,split=35):
    bm=bmesh.new();vs=[bm.verts.new(v) for v in V]
    for f in F:bm.faces.new([vs[i] for i in f])
    return _fin(_obj(bm),col,grp,0,smooth,split=split)
def panel(a0,a1,z0,z1,col,grp='Shell',t=.028,e=.022,na=3,nz=3,R=RR,rivets=True,rcol=BRS):
    """a raised, bevelled plate on the curved wall, facing the middle"""
    ea=e/R;A=[a0,a0+ea]+[a0+ea+(a1-a0-2*ea)*k/na for k in range(1,na)]+[a1-ea,a1];Z=[z0,z0+e]+[z0+e+(z1-z0-2*e)*k/nz for k in range(1,nz)]+[z1-e,z1];V=[];F=[]
    for i,a in enumerate(A):
        for j,z in enumerate(Z):
            inn=0<i<len(A)-1 and 0<j<len(Z)-1;V.append(W(a,R-(t if inn else .0),z))
    n=len(Z)
    for i in range(len(A)-1):
        for j in range(n-1):F.append((i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j))
    mesh(V,F,col,grp)
    if rivets:
        for a in(a0+ea*3,a1-ea*3):
            for z in(z0+e*2.8,z1-e*2.8):rivet(W(a,R-t,z),a,rcol,grp)
def rivet(p,th,col=BRS,grp='Shell',r=.017):
    sph(r,p,col,'Bits' if grp=='Shell' else grp,sc=(1,.6,1),seg=7,ring=4,rot=(0,0,th))
def drum(z0,z1,col,grp='Shell',R=RR+.012,a0=FA*.9,a1=TAU-FA*.9,n=40,nz=2):
    V=[];F=[]
    for i in range(n+1):
        for j in range(nz+1):V.append(W(a0+(a1-a0)*i/n,R,z0+(z1-z0)*j/nz))
    for i in range(n):
        for j in range(nz):q=nz+1;F.append((i*q+j,i*q+j+1,(i+1)*q+j+1,(i+1)*q+j))
    mesh(V,F,col,grp)
def hoop(z,r,col,grp='Shell',a0=FA,a1=TAU-FA,R=RR-.03,n=48,m=6,sq=1):
    """a rail round the wall"""
    V=[];F=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n
        for j in range(m):b=TAU*j/m+.39;V.append(W(a,R+math.cos(b)*r,z+math.sin(b)*r*sq))
    for i in range(n):
        for j in range(m):F.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
    mesh(V,F,col,grp,split=80)
def disc(z,R,col,grp='Shell',up=True,r0=0,nr=5,n=48,c=(0,0),hole=None):
    """a flat round floor or ceiling in rings (corner shadows need points to land on); hole=(x,y,r): faces inside it left out"""
    V=[];F=[]
    for i in range(nr+1):
        r=r0+(R-r0)*i/nr
        for k in range(n):V.append((c[0]+math.sin(TAU*k/n)*r,c[1]-math.cos(TAU*k/n)*r,z))
    for i in range(nr):
        for k in range(n):
            q=(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k)
            if i==0 and r0==0:q=(k,(i+1)*n+(k+1)%n,(i+1)*n+k) if False else (n*1+k,n*1+(k+1)%n,0)[::1]
            F.append(q if not up else q[::-1])
    bm=bmesh.new();vs=[bm.verts.new(v) for v in V]
    for f in F:
        try:bm.faces.new([vs[i] for i in f])
        except ValueError:pass
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    if hole:
        hx,hy,hr=hole;bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if min((v.co.xy-Vector((hx,hy))).length for v in e.verts)<hr+.35],cuts=3,use_grid_fill=True)
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if (f.calc_center_median().xy-Vector((hx,hy))).length<hr],context='FACES')
    return _fin(_obj(bm),col,grp,0,True)
def bulk(z0,z1,wz,wr,col,grp='Shell',hw=None,y=FY,nx=14):
    """the flat front wall with a round window hole: a grid whose points near the hole are drawn onto its rim"""
    hw=hw or math.sqrt(RR*RR-y*y)+.02;ring=40;V=[];F=[];rows=5
    def edge(a):
        c,s=math.cos(a),math.sin(a);t=1e9
        if abs(c)>1e-6:t=min(t,hw/abs(c))
        if s>1e-6:t=min(t,(z1-wz)/s)
        if s<-1e-6:t=min(t,(wz-z0)/-s)
        return t
    for i in range(rows+1):
        for k in range(ring*2):
            a=TAU*k/(ring*2);t=edge(a);r=wr+(t-wr)*(i/rows)**1.3;V.append((math.cos(a)*r,y,wz+math.sin(a)*r))
    n=ring*2
    for i in range(rows):
        for k in range(n):F.append((i*n+k,(i+1)*n+k,(i+1)*n+(k+1)%n,i*n+(k+1)%n))
    mesh(V,[f[::-1] for f in F],col,grp)
def custom(verts,faces,col,grp='Body',smooth=True,solid=0):
    """like mkit's, with every closed piece's faces turned outwards"""
    bm=bmesh.new();V=[bm.verts.new(v) for v in verts]
    for f in faces:bm.faces.new([V[i] for i in f])
    if all(len(e.link_faces)==2 for e in bm.edges):bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    o=_obj(bm)
    if solid:m=o.modifiers.new('so','SOLIDIFY');m.thickness=solid
    return _fin(o,col,grp,0,smooth,split=50)
def star(r,loc,col,grp,d=.012,rot=(0,0,0),k=.45):
    V=[];n=10
    for s in(-1,1):
        for i in range(n):a=P2+TAU*i/n;q=r if i%2==0 else r*k;V.append((math.cos(a)*q,math.sin(a)*q,s*d/2))
    F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    bm=bmesh.new();vs=[bm.verts.new(v) for v in V]
    for f in F:bm.faces.new([vs[i] for i in f])
    return _fin(_obj(bm,loc,rot),col,grp,0,False)
def rbox(sx,sy,sz,loc,col,grp='Body',rot=(0,0,0),r=.05,seg=4):
    """a box with well rounded edges"""
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(r,min(sx,sy,sz)*.49),segments=seg,affect='EDGES',profile=.5)
    return _fin(_obj(bm,loc,rot),col,grp,0,True,split=50)
def gauge(p,rz,r,grp='Body',needle='N1',tilt=0,rim=BRS):
    """a dial facing the middle of the room: p its middle, rz the turn about z (0 faces +y, i.e. at the front wall)"""
    M=Matrix.Translation(Vector(p))@Euler((tilt,0,rz)).to_matrix().to_4x4();q=Euler((P2+tilt,0,rz)) if False else (M.to_3x3()@Euler((-P2,0,0)).to_matrix()).to_euler()
    f=lambda x,y,z:M@Vector((x,y,z))
    cyl(r,.05,f(0,.02,0),rim,grp,rot=q,n=28,bev=.01);cyl(r*.84,.012,f(0,.045,0),WHT,grp,rot=q,n=28,bev=0)
    for k in range(9):
        a=deg(-130+260*k/8);d=f(math.sin(a)*r*.68,.053,math.cos(a)*r*.68);o=box(r*.05,.004,r*(.2 if k%4==0 else .12),(0,0,0),RED if k>6 else INK,grp,bev=0);o.matrix_world=Matrix.Translation(d)@M.to_3x3().to_4x4()@Euler((0,a,0)).to_matrix().to_4x4()
    o=box(r*.07,.006,r*.62,(0,0,0),RED,needle,bev=0);o.matrix_world=Matrix.Translation(f(0,.058,r*.22))@M.to_3x3().to_4x4()
    cyl(r*.1,.012,f(0,.06,0),INK,grp,rot=q,n=12,bev=0);ax=M.to_3x3()@Vector((0,1,0));piv[needle]=(tuple(f(0,.058,0)),tuple(ax))
def at(th,r,z=0,rz=None):
    """a frame on the wall at angle th: x along the wall, y toward the middle, z up"""
    return Matrix.Translation(W(th,r,z))@Matrix.Rotation(th,4,'Z')
def put(M,fn,*a,**k):
    """build a part in the frame M: fn makes it at its own place, M moves it"""
    o=fn(*a,**k);o.matrix_world=M@o.matrix_world;return o
def tubeM(M,pts,*a,**k):return tube([M@Vector(p) for p in pts],*a,**k)
def rodM(M,p,q,*a,**k):return rod(M@Vector(p),M@Vector(q),*a,**k)
def handwheel(p,rot,r,col,grp,pn=True):
    torus(r,r*.16,p,col,grp,rot=rot,n=24,m=8);E=Euler(rot).to_matrix()
    for k in range(4):a=k*P2+.4;d=E@Vector((math.cos(a)*r,math.sin(a)*r,0));rod(Vector(p),Vector(p)+d,r*.09,DBR,grp,n=6)
    sph(r*.22,p,BRS,grp,seg=10,ring=8);piv[grp]=(tuple(p),tuple(E@Vector((0,0,1))))
def shell(z0,z1,wz,wr,lowc,highc,railc,floorc,wains=.95,nseg=12,hole=None,floor_ring=True):
    """walls, floor and front wall between z0 and z1"""
    a0,a1=FA+.02,TAU-FA-.02;drum(z0,z1,INK,'Shell');n=nseg;d=(a1-a0)/n;g=.012
    for k in range(n):
        A,B=a0+d*k+g,a0+d*(k+1)-g
        panel(A,B,z0+.10,z0+wains-.03,lowc);panel(A,B,z0+wains+.06,z1-.12,highc,nz=5)
        if k%3==0:                                              # a rib between the plates
            th=a0+d*k;b=box(.07,.05,z1-z0,(0,0,0),railc,'Shell',bev=.012);b.matrix_world=at(th,RR-.03,(z0+z1)/2)
            for z in(z0+.3,z0+wains+.3,z1-.4):rivet(W(th,RR-.062,z),th,BRS,'Shell',.02)
    hoop(z0+wains+.012,.05,WD,sq=.8);hoop(z0+wains+.012,.022,BRS,R=RR-.075);hoop(z0+.05,.06,DTE,sq=1);hoop(z1-.05,.07,railc,sq=.9)
    # the front wall
    bulk(z0,z1,wz,wr,highc);hw=math.sqrt(RR*RR-FY*FY)
    box(hw*2,.03,.90,(0,FY-.0,z0+.47),lowc,'Shell',bev=0) if False else None
    for sx in(-1,1):                                            # its edges, where it meets the round wall
        b=box(.08,.08,z1-z0,(sx*(hw-.01),FY+.02,(z0+z1)/2),railc,'Shell',bev=.015)
    # the window: a fat ring, bolts, an inner rubber seal
    torus(wr+.045,.06,(0,FY+.02,wz),BRS,'Body',rot=X9,n=56,m=12);torus(wr-.005,.022,(0,FY+.035,wz),INK,'Body',rot=X9,n=56,m=8);torus(wr+.12,.018,(0,FY+.015,wz),DBR,'Body',rot=X9,n=56,m=6)
    for k in range(12):
        a=TAU*k/12+.13;p=(math.cos(a)*(wr+.045),FY+.075,wz+math.sin(a)*(wr+.045));cyl(.022,.02,p,DBR,'Body',rot=X9,n=6,bev=.004,smooth=False)
    # the outside of the hole: a short dark tunnel through the hull
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=False,segments=48,radius1=wr,radius2=wr,depth=.16);bmesh.ops.reverse_faces(bm,faces=bm.faces[:]);_fin(_obj(bm,(0,FY-.07,wz),X9),DST,'Shell',0,True)
def ladder(x,y,z0,z1,grp):
    """leaning on the wall behind it; rungs across"""
    th=math.atan2(x,-y);M=Matrix.Translation((x,y,0))@Matrix.Rotation(th,4,'Z')
    for s in(-1,1):
        rodM(M,(s*.19,0,z0),(s*.19,0,z1),.024,BRS,grp,n=12);put(M,sph,.036,(s*.19,0,z1),RED,grp,seg=12,ring=8)
        for z in(z0+.5,(z0+z1)/2):rodM(M,(s*.19,0,z),(s*.19,-.14,z),.014,DBR,grp,n=8)
    z=z0+.24
    while z<z1-.1:rodM(M,(-.19,0,z),(.19,0,z),.018,WD,grp,n=10);z+=.27
def dome(z,h,col,grp,ribs,ribc):
    V=[];F=[];n=40;m=8
    for j in range(m+1):
        b=P2*j/m
        for i in range(n):V.append(W(TAU*i/n,RR*math.cos(b) if j<m else .001,z+math.sin(b)*h))
    for j in range(m):
        for i in range(n):F.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    mesh(V,F,col,grp)
    for k in range(ribs):
        th=TAU*k/ribs+.2;tube([W(th,(RR-.03)*math.cos(P2*j/7)+.0,z-.02+math.sin(P2*j/7)*h) for j in range(8)],.028,ribc,grp,res=2)
def hanglamp(x,y,z,grp='Body',glow='GlowL',shade=RED,drop=.35):
    rod((x,y,z),(x,y,z-drop),.012,INK,grp);cyl(.17,.13,(x,y,z-drop-.05),shade,grp,n=28,r2=.05,bev=.006,caps=False);cyl(.055,.05,(x,y,z-drop+.03),BRS,grp,n=16);torus(.17,.012,(x,y,z-drop-.115),BRS,grp,n=28,m=6);sph(.075,(x,y,z-drop-.10),0xfff0b8,glow,seg=16,ring=10)
def books(M,x0,z,L,seed,grp='Body',d=.15):
    R=random.Random(seed);x=x0
    while x<x0+L-.03:
        w=R.uniform(.025,.05);h=R.uniform(.15,.23);c=R.choice([RED,BLU,GRN,ORG,NAVY,DRD,TEAL,CRM]);put(M,box,w,d,h,(x+w/2,d/2+.02,z+h/2),c,grp,bev=.005)
        put(M,box,w+.002,d*.96,.012,(x+w/2,d/2+.0225,z+h*.75),BRS,grp,bev=0);x+=w+.004
def plant(M,p,grp,s=1,seed=1):
    R=random.Random(seed);x,y,z=p;put(M,cyl,.055*s,.10*s,(x,y,z+.05*s),ORG,grp,n=18,r2=.075*s,bev=.006);put(M,torus,.076*s,.012*s,(x,y,z+.10*s),0xd2701c,grp,n=18,m=6);put(M,cyl,.066*s,.01,(x,y,z+.10*s),DWD,grp,n=16,bev=0)
    for k in range(9):
        a=TAU*k/9+R.uniform(-.2,.2);l=R.uniform(.13,.22)*s;b=R.uniform(.5,1.1);dx,dy=math.cos(a),math.sin(a)
        tubeM(M,[(x,y,z+.10*s),(x+dx*l*.45,y+dy*l*.45,z+.10*s+l*b),(x+dx*l,y+dy*l,z+.10*s+l*b*.75)],.008*s,0x3f8f4a,grp,res=3)
        put(M,sph,.034*s,(x+dx*l,y+dy*l,z+.10*s+l*b*.75),GRN if k%2 else 0x47a85a,grp,sc=(1.5,.8,.35),seg=8,ring=6,rot=(0,.5,a))
def chair(p,grp,c1,c2,arms=True,stick=True):
    """a padded captain's chair facing the front (-y)"""
    x,y,z=p;T=Matrix.Translation((x,y,z));q=lambda f,*a,**k:put(T,f,*a,**k)
    q(cyl,.34,.05,(0,0,.03),DST,grp,n=32,bev=.015);q(cyl,.30,.03,(0,0,.065),BRS,grp,n=32,bev=.01)
    for k in range(6):a=TAU*k/6;q(cyl,.022,.02,(math.cos(a)*.24,math.sin(a)*.24,.088),DBR,grp,n=6,bev=0,smooth=False)
    q(cyl,.075,.30,(0,0,.21),BRS,grp,n=20,bev=.01)
    for zz in(.13,.19,.25,.31):q(torus,.085,.014,(0,0,zz),DBR,grp,n=20,m=6)
    q(cyl,.20,.05,(0,0,.375),DST,grp,n=24,r2=.27,bev=.008)
    q(rbox,.66,.62,.17,(0,-.02,.485),c1,grp,r=.07);q(rbox,.60,.50,.06,(0,-.035,.575),c1,grp,r=.03)
    q(torus,.0001,.0001,(0,0,.4),c1,grp,n=6,m=3)
    # the back: a padded shield, buttoned, with piping round it
    B=T@Matrix.Translation((0,.25,.56))@Matrix.Rotation(deg(-9),4,'X');b=lambda f,*a,**k:put(B,f,*a,**k)
    b(rbox,.64,.14,.78,(0,.03,.40),c1,grp,r=.07);b(rbox,.54,.08,.66,(0,-.05,.41),c1,grp,r=.04);b(rbox,.40,.13,.20,(0,.0,.90),c1,grp,r=.06)
    for s in(-1,1):b(rod,(s*.12,.03,.74),(s*.12,.03,.84),.018,BRS,grp)
    for i in range(3):
        for j in range(3):b(sph,.02,(-.16+i*.16,-.092,.24+j*.17),BRS,grp,seg=10,ring=6,sc=(1,.5,1))
    b(rbox,.68,.05,.82,(0,.115,.40),c2,grp,r=.025)
    if arms:
        for s in(-1,1):
            q(rbox,.10,.46,.07,(s*.37,-.03,.76),c2,grp,r=.03);q(rod,(s*.37,.12,.50),(s*.37,.12,.74),.022,BRS,grp);q(rod,(s*.37,-.18,.50),(s*.37,-.18,.74),.022,BRS,grp)
    if stick:
        q(cyl,.035,.03,(-.37,-.19,.80),INK,grp,n=16);q(rod,(-.37,-.19,.81),(-.37,-.205,.92),.012,ST,grp);q(sph,.035,(-.37,-.207,.94),RED,grp,seg=14,ring=10)
        for k,c in enumerate((GRN,ORG)):q(cyl,.018,.02,(.37,-.12-k*.07,.80),c,grp,n=12)
    # the belts, hanging over the sides, with a brass buckle
    for s in(-1,1):
        tubeM(T,[(s*.29,.17,.62),(s*.33,.02,.60),(s*.355,-.10,.48),(s*.36,-.12,.34)],.016,CRM,grp,res=4)
    q(rbox,.07,.02,.06,(.36,-.125,.31),BRS,grp,r=.01)
def poster(M,w,h,back,grp='Body'):
    put(M,box,w+.08,.03,h+.08,(0,.02,0),WD,grp,bev=.012);put(M,box,w,.01,h,(0,.038,0),back,grp,bev=0)
def rug(z,r,c1,c2,grp):
    cyl(r,.02,(0,0,z+.01),c1,grp,n=48,bev=.006);cyl(r*.88,.006,(0,0,z+.022),c2,grp,n=48,bev=0);cyl(r*.80,.006,(0,0,z+.025),c1,grp,n=48,bev=0);star(r*.60,(0,0,z+.030),c2,grp,.006)
    for k in range(28):a=TAU*k/28;box(.03,.05,.012,(math.sin(a)*(r+.02),-math.cos(a)*(r+.02),z+.006),c2,grp,rot=(0,0,a),bev=0)
if WHICH=='low':
    HX,HY,HR=-1.02,1.02,.40                                     # the hatch and the ladder
    shell(0,H1,WZ,WR,TEAL,CRM,DTE,ST)
    # floor: tread plates in two rings, screwed down
    disc(0,RR+.02,0x8b96a1,nr=8,n=48)
    for r0,r1,n in((.95,1.86,12),(.16,.93,6)):
        for k in range(n):
            a0,a1=TAU*k/n+.015/r1,TAU*(k+1)/n-.015/r1;V=[];F=[];na,nr=5,4
            for i in range(na+1):
                for j in range(nr+1):V.append(W(a0+(a1-a0)*i/na,r0+(r1-r0)*j/nr,.012))
            for i in range(na):
                for j in range(nr):q=nr+1;F.append((i*q+j,i*q+j+1,(i+1)*q+j+1,(i+1)*q+j))
            c=0xa4afba if (k+(n==6))%2 else 0x97a3ae;mesh(V,[f for f in F],c,'Shell')
            for aa in(a0+.06/r1,a1-.06/r1):
                for rr in(r0+.06,r1-.06):cyl(.014,.008,W(aa,rr,.015),DST,'Bits',n=6,bev=0,smooth=False)
            if n==12:                                           # tread bars
                for u in range(3):
                    for v in range(3):
                        a=a0+(a1-a0)*(u+.5+(v%2)*.25)/3.4;rr=r0+(r1-r0)*(v+.6)/3.2;o=box(.12,.018,.006,(0,0,0),0xc3ccd4,'Bits',bev=0);o.matrix_world=Matrix.Translation(W(a,rr,.016))@Matrix.Rotation(a+(.8 if (u+v)%2 else -.8),4,'Z')
    rug(.012,.80,RED,CRM,'Body')
    # ---- the console under the window: a curved desk with the big screen in the middle
    hw=1.17
    box(hw*2,.46,.60,(0,FY+.23,.34),RED,'Body',bev=.03);box(hw*2+.02,.40,.05,(0,FY+.20,.045),INK,'Body',bev=.01)
    for s in(-1,1):
        V=[];x0,x1=s*.70,s*(hw+.02)
        lo,hi=min(x0,x1),max(x0,x1);y0,y1=FY+.0,FY+.50           # the slanted instrument tops, either side of the screen
        custom([(lo,y1,.66),(hi,y1,.66),(hi,y0,.98),(lo,y0,.98),(lo,y1,.60),(hi,y1,.60),(hi,y0,.60),(lo,y0,.60)],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],CRM,'Body',smooth=False)
        rod((lo,y1+.0,.655),(hi,y1+.0,.655),.028,BRS,n=12);rod((lo,y0+.02,.985),(hi,y0+.02,.985),.02,BRS,n=10)
    for k in range(6):cyl(.03,.02,(-hw+.14+k*(2*hw-.28)/5,FY+.47,.34),BRS,'Body',rot=X9,n=16)
    for s in(-1,1):box(.70,.02,.30,(s*.62,FY+.468,.34),DRD,'Body',bev=.01)
    for s in(-1,1):
        for k in range(5):box(.52,.012,.022,(s*.62,FY+.482,.24+k*.05),INK,'Body',bev=0)
    tilt=deg(13);SC=Matrix.Translation((0,FY+.37,1.015))@Matrix.Rotation(tilt,4,'X');s=lambda f,*a,**k:put(SC,f,*a,**k)
    # the screen's case: fat and round like an old television. The glass itself (1.16 x .87) is the game's, at y=.222 in this frame
    s(rbox,1.44,.44,1.10,(0,-.02,.0),CRM,'Body',r=.12,seg=6);s(rbox,1.28,.10,.98,(0,.160,.0),RED,'Body',r=.05);s(rbox,1.20,.06,.905,(0,.186,.0),INK,'Body',r=.03)
    for k in range(3):s(cyl,.035,.03,(-.58+k*.095,.21,-.505),(BRS,TEAL,ORG)[k],'Body',rot=X9,n=18,bev=.006)
    for k in range(7):s(box,.022,.012,.05,(.30+k*.045,.206,-.505),INK,'Body',bev=0)
    for k in range(9):s(box,.03,.30,.012,(-.40+k*.1,-.06,.552),INK,'Body',bev=0)
    s(cyl,.05,.04,(.30,-.02,.57),BRS,'Body',n=18)                    # rabbit ears
    for q,b in((-1,.34),(1,.40)):
        p0=SC@Vector((.30,-.02,.58));p1=SC@Vector((.30+q*.20,-.10,.58+b));rod(p0,p1,.008,ST,'Body',n=6);sph(.022,p1,RED,'Body',seg=10,ring=8)
    s(star,.055,(-.55,.222,.46),BRS,'Body',.012,rot=X9);s(rbox,.20,.012,.05,(.50,.212,.468),INK,'Body',r=.005);s(sph,.014,(.56,.222,.468),0x6aff8a,'GlowA',seg=8,ring=6);s(sph,.014,(.50,.222,.468),0xffc23a,'GlowB',seg=8,ring=6);s(sph,.014,(.44,.222,.468),0xff5a48,'GlowC',seg=8,ring=6)
    # left of the screen (+x): the radar scope, two throttles, buttons. Things on the slant use its frame
    SL=math.atan2(.32,.50)
    def slant(x,v,h=0):y=FY+.50-v*.50;return Matrix.Translation((x,y,.66+v*.32))@Matrix.Rotation(-SL if False else SL,4,'X').inverted()@Matrix.Translation((0,0,h))
    def sl(x,v,f,*a,**k):return put(Matrix.Translation((x,FY+.50-v*.50,.66+v*.32))@Matrix.Rotation(-SL,4,'X'),f,*a,**k)
    sl(.86,.66,cyl,.125,.05,(0,0,.02),BRS,'Body',n=32,bev=.01);sl(.86,.66,cyl,.104,.01,(0,0,.046),0x0f3a26,'Body',n=32,bev=0)
    for r in(.035,.07,.10):sl(.86,.66,torus,r,.0025,(0,0,.053),0x4bff8a,'GlowR',n=28,m=4)
    o=sl(.86,.66,box,.10,.006,.003,(.05,0,.054),0x9affb8,'Sweep',bev=0);M_=Matrix.Translation((.86,FY+.50-.33,.66+.66*.32))@Matrix.Rotation(-SL,4,'X');piv['Sweep']=(tuple(M_@Vector((0,0,.054))),tuple(M_.to_3x3()@Vector((0,0,1))))
    for k,(dx,dy) in enumerate(((.03,.05),(-.05,-.02),(.04,-.06))):sl(.86,.66,sph,.008,(dx,dy,.054),0xd8ffe0,'GlowA' if k else 'GlowB',seg=6,ring=5)
    for k,c in enumerate((RED,ORG,GRN,BLU,WHT,PNK)):sl(.80+(k%3)*.075,.24-(k//3)*.15,cyl,.024,.024,(0,0,.01),c,'Body',n=16,bev=.005)
    for k in range(3):sl(1.10,.18+k*.16,cyl,.014,.03,(0,0,.01),INK,'Body',n=10);sl(1.10,.18+k*.16,sph,.016,(0,0,.035),(0xffd23a,0x6affc0,0xff6a5a)[k],('GlowC','GlowA','GlowB')[k],seg=8,ring=6)
    sl(1.07,.76,box,.17,.10,.02,(0,0,.01),DST,'Body',bev=.006)
    lp=Matrix.Translation((1.07,FY+.50-.38,.66+.76*.32))@Matrix.Rotation(-SL,4,'X')
    for k,dx in enumerate((-.04,.04)):put(lp,rod,(dx,0,.02),(dx,-.03,.15),.009,ST,'Lever' if k else 'Body',n=8);put(lp,sph,.024,(dx,-.03,.16),RED if k else BLU,'Lever' if k else 'Body',seg=12,ring=8)
    piv['Lever']=(tuple(lp@Vector((.04,0,.02))),tuple(lp.to_3x3()@Vector((1,0,0))))
    # right of the screen (-x): three dials, switches, the big red button under its cage, a mug and a bobble-headed bird
    for k,x in enumerate((-.80,-.955,-1.11)):
        M=Matrix.Translation((x,FY+.50-.70*.50,.66+.70*.32))@Matrix.Rotation(-SL,4,'X');r=.066
        put(M,cyl,r,.045,(0,0,.018),BRS,'Body',n=28,bev=.008);put(M,cyl,r*.84,.008,(0,0,.042),WHT,'Body',n=28,bev=0)
        for j in range(7):a=deg(-120+40*j);o=box(.005,.014,.002,(0,0,0),RED if j>4 else INK,'Body',bev=0);o.matrix_world=M@Matrix.Translation((math.sin(a)*r*.68,math.cos(a)*r*.68,.047))@Matrix.Rotation(-a,4,'Z')
        o=box(.007,.042,.004,(0,0,0),RED,'N%d'%(k+1),bev=0);o.matrix_world=M@Matrix.Translation((0,.014,.050));put(M,cyl,.008,.012,(0,0,.050),INK,'Body',n=8,bev=0)
        piv['N%d'%(k+1)]=(tuple(M@Vector((0,0,.05))),tuple(M.to_3x3()@Vector((0,0,1))))
    for k in range(4):
        sl(-.78-k*.06,.36,cyl,.013,.012,(0,0,.006),ST,'Body',n=10,bev=0);sl(-.78-k*.06,.36,rod,(0,0,.006),(0,.014 if k%2 else -.014,.045),.006,WHT if k%2 else ORG,'Body',n=6)
    sl(-1.09,.26,cyl,.062,.03,(0,0,.012),0xf2c230,'Body',n=24,bev=.005);sl(-1.09,.26,cyl,.040,.045,(0,0,.030),0xff4a38,'GlowC',n=20,bev=.008)
    for a in(0,P2):sl(-1.09,.26,torus,.064,.005,(0,0,.018),ST,'Body',rot=(P2,0,a),n=16,m=5,arc=math.pi)
    for k,c in enumerate((GRN,WHT,ORG)):sl(-.80-k*.07,.12,box,.045,.045,.02,(0,0,.01),c,'Body',bev=.006)
    # the bird on the ledge nods with every bump
    sph(.035,(-1.08,FY+.075,1.03),0x5aa0e0,'Body',sc=(1,1,1.1),seg=14,ring=10);cyl(.03,.02,(-1.08,FY+.075,.997),DWD,'Body',n=14);sph(.03,(-1.08,FY+.085,1.09),0x5aa0e0,'Bob',seg=14,ring=10);cyl(.010,.03,(-1.08,FY+.12,1.088),ORG,'Bob',rot=(-P2,0,0),n=8,r2=.001,bev=0)
    for q in(-1,1):sph(.010,(-1.08+q*.013,FY+.108,1.10),WHT,'Bob',seg=8,ring=6);sph(.005,(-1.08+q*.013,FY+.117,1.10),INK,'Bob',seg=6,ring=5)
    piv['Bob']=((-1.08,FY+.075,1.06),(1,0,0))
    cyl(.034,.075,(1.13,FY+.075,1.025),BLU,'Body',n=18,r2=.038);cyl(.033,.004,(1.13,FY+.075,1.058),0x4a2a14,'Body',n=16,bev=0);torus(.024,.007,(1.17,FY+.075,1.03),BLU,'Body',rot=X9,n=14,m=6)
    # over the window: the way out, lit; a little fan; fuzzy dice from the frame
    rbox(.42,.05,.13,(0,FY+.05,WZ+WR+.0),INK,'Body',r=.02) if False else None
    for q in(-1,1):
        cyl(.055,.05,(q*.93,FY+.03,2.28),BRS,'Body',rot=X9,n=20);sph(.045,(q*.93,FY+.075,2.28),0xfff0b8,'GlowL',seg=14,ring=10);
        for k in range(3):torus(.055,.004,(q*.93,FY+.075,2.28),DBR,'Body',rot=(P2,0,k*math.pi/3),n=16,m=4)
    # fuzzy dice
    p=(.44,FY+.13,WZ+WR-.10);rod((.44,FY+.06,WZ+WR-.13),p,.006,INK,'Body',n=6)
    for k,(dx,dz) in enumerate(((-.045,-.24),(.05,-.31))):
        rod(p,(p[0]+dx,p[1],p[2]+dz+.05),.004,WHT,'Dice',n=5);rbox(.095,.095,.095,(p[0]+dx,p[1],p[2]+dz),WHT if k else PNK,'Dice',rot=(0,0,.5+k),r=.022,seg=2)
        for a in(0,P2,math.pi,-P2):
            R_=Matrix.Rotation(.5+k+a,4,'Z');
            for (u,v) in (((0,0),) if (a>0)==(k>0) else ((-.022,-.022),(.022,.022))):put(Matrix.Translation((p[0]+dx,p[1],p[2]+dz))@R_,sph,.010,(u,.047,v),INK,'Dice',seg=6,ring=5,sc=(1,.4,1))
    piv['Dice']=(p,(0,1,0))
    # ---- the pipes and dials on the right wall (-x)
    th=deg(-92);M=at(th,RR-.03)
    for k,(u,r,c) in enumerate(((-.42,.045,BRS),(-.30,.03,RED),(-.19,.055,TEAL))):
        rodM(M,(u,.09,.02),(u,.09,H1-.05),r,c,'Body',n=14)
        for z in(.25,1.30,2.30):put(M,torus,r+.012,.014,(u,.09,z),DBR if c!=BRS else ST,'Body',n=16,m=6)
        rodM(M,(u,.02,1.05),(u,.09,1.05),.02,DST,'Body')
    tubeM(M,[(-.19,.09,1.62),(-.02,.10,1.62),(.10,.10,1.55),(.12,.10,1.38)],.03,TEAL,'Body',res=6)
    handwheel(tuple(M@Vector((-.42,.17,1.45))),tuple((Matrix.Rotation(th,3,'Z')@Euler((P2,0,0)).to_matrix()).to_euler()),.09,RED,'Valve');rodM(M,(-.42,.09,1.45),(-.42,.16,1.45),.016,ST,'Body')
    put(M,rbox,.62,.07,.40,(.34,.045,1.55),WD,'Body',r=.02)
    for k,(u,z,r) in enumerate(((.18,1.62,.095),(.42,1.62,.095),(.30,1.44,.065))):
        F_=M@Matrix.Translation((u,.075,z));put(F_,cyl,r,.05,(0,.02,0),BRS,'Body',rot=X9,n=28,bev=.01);put(F_,cyl,r*.84,.012,(0,.042,0),WHT,'Body',rot=X9,n=28,bev=0)
        for j in range(7):a=deg(-120+40*j);o=box(.007,.004,r*.2,(0,0,0),RED if j>4 else INK,'Body',bev=0);o.matrix_world=F_@Matrix.Translation((math.sin(a)*r*.66,.050,math.cos(a)*r*.66))@Matrix.Rotation(a,4,'Y')
        o=box(.010,.005,r*.62,(0,0,0),RED,'N%d'%(k+4),bev=0);o.matrix_world=F_@Matrix.Translation((0,.053,r*.22));put(F_,cyl,r*.12,.014,(0,.054,0),INK,'Body',rot=X9,n=10,bev=0)
        piv['N%d'%(k+4)]=(tuple(F_@Vector((0,.053,0))),tuple(F_.to_3x3()@Vector((0,1,0))))
    # a tool rack under them: spanner, hammer, screwdriver on hooks, a red toolbox on the floor
    put(M,rbox,.66,.03,.06,(.34,.03,1.18),DWD,'Body',r=.012)
    rodM(M,(.12,.07,1.16),(.12,.07,.92),.012,WD,'Body');put(M,box,.12,.05,.045,(.12,.07,1.17),DST,'Body',bev=.008)
    rodM(M,(.32,.07,1.12),(.32,.07,.94),.013,ST,'Body');put(M,torus,.03,.012,(.32,.07,1.15),ST,'Body',rot=X9,n=14,m=6,arc=deg(290));put(M,torus,.022,.010,(.32,.07,.92),ST,'Body',rot=X9,n=14,m=6)
    rodM(M,(.50,.07,1.15),(.50,.07,1.05),.02,ORG,'Body');rodM(M,(.50,.07,1.05),(.50,.07,.93),.006,ST,'Body',n=6)
    put(M,rbox,.46,.24,.20,(.34,.20,.115),RED,'Body',r=.02);put(M,rbox,.48,.26,.05,(.34,.20,.225),DRD,'Body',r=.015);tubeM(M,[(.22,.20,.25),(.24,.20,.31),(.44,.20,.31),(.46,.20,.25)],.012,ST,'Body',res=4);put(M,box,.06,.01,.05,(.34,.325,.205),BRS,'Body',bev=.005)
    # ---- the left wall (+x): a shelf with books, a plant and the seed jar; a map of the stars further back
    M=at(deg(97),RR-.03)
    for z in(1.22,1.62):
        put(M,box,.92,.22,.035,(0,.11,z),WD,'Body',bev=.008);put(M,rod,(-.45,.215,z+.05),(.45,.215,z+.05),.008,BRS,'Body')
        for u in(-.40,.40):tubeM(M,[(u,.02,z-.16),(u,.07,z-.06),(u,.18,z-.02)],.012,BRS,'Body',res=4)
    books(M,-.42,1.24,.42,3);books(M,.05,1.64,.38,8);plant(M,(-.27,.11,1.638),'Body',.95,2)
    put(M,cyl,.065,.15,(.12,.11,1.315),0xd8eef2,'Body',n=20,bev=.012);put(M,cyl,.058,.11,(.12,.11,1.30),0xe8b83a,'Body',n=18,bev=.01) if False else put(M,cyl,.067,.09,(.12,.11,1.29),0xe8b83a,'Body',n=20,bev=.01);put(M,cyl,.055,.03,(.12,.11,1.405),WD,'Body',n=16)
    put(M,rbox,.17,.03,.21,(.32,.12,1.35),BRS,'Body',rot=(-.15,0,0),r=.012);put(M,rbox,.13,.012,.17,(.32,.138,1.352),BLU,'Body',rot=(-.15,0,0),r=.004);put(M,sph,.035,(.32,.150,1.34),INK,'Body',sc=(1,.3,1),seg=12,ring=8);put(M,sph,.05,(.32,.147,1.28),GRN,'Body',sc=(1.1,.2,.5),seg=12,ring=8)
    # sacks of birdseed by the engine, one open
    for u,yy,r in((.02,.24,.17),(-.30,.22,.15)):
        put(M,sph,r,(u,yy,r*.95),0xd9b878,'Body',sc=(1,.85,1.05),seg=18,ring=12);put(M,cyl,r*.42,.07,(u,yy,r*1.98),0xd9b878,'Body',n=16,r2=r*.62,bev=.006);put(M,torus,r*.42,.012,(u,yy,r*1.80),RED,'Body',n=18,m=6)
    put(M,sph,.075,(.02,.24,.345),0xf0c44a,'Body',sc=(1,1,.4),seg=12,ring=8);put(M,star,.05,(.02,.392,.17),RED,'Body',.008,rot=X9)
    # the star map, framed, at the back; a clock; a cushioned bench below
    M=at(deg(150),RR-.03,1.72);poster(M,.86,.58,NAVY)
    put(M,sph,.05,(0,.045,0),0xffd23a,'Body',sc=(1,.2,1),seg=16,ring=10)
    for k,(r,a,c,s_) in enumerate(((.10,.6,GRN,.018),(.155,2.4,BLU,.024),(.21,4.0,WHT,.018),(.265,5.4,ORG,.028),(.33,1.3,PNK,.022))):
        if r<.29:put(M,torus,r,.0025,(0,.046,0),0x8fb0e0,'Body',rot=X9,n=40,m=4)
        else:
            for q in(0,1):put(M,torus,r,.0025,(0,.046,0),0x8fb0e0,'Body',rot=(P2,(-.78 if q==0 else math.pi-.78),0),n=40,m=4,arc=1.56)
        x,z=math.cos(a)*r,math.sin(a)*r*(1 if r<.29 else .4)
        put(M,sph,s_,(x,.05,z),c,'Body',sc=(1,.35,1),seg=12,ring=8)
    R=random.Random(4)
    for k in range(26):put(M,sph,.005,(R.uniform(-.41,.41),.044,R.uniform(-.27,.27)),WHT,'Body',seg=5,ring=4,sc=(1,.4,1))
    put(M,box,.11,.004,.10,(.36,.052,-.22),0xfff27a,'Body',rot=(0,.12,0),bev=0);put(M,sph,.012,(.36,.062,-.175),RED,'Body',seg=8,ring=6)
    M=at(deg(150),RR-.03);put(M,rbox,1.10,.46,.30,(0,.24,.17),WD,'Body',r=.03);put(M,rbox,1.08,.46,.12,(0,.25,.37),BLU,'Body',r=.05)
    for u in(-.36,0,.36):put(M,sph,.018,(u,.26,.43),BRS,'Body',sc=(1,1,.4),seg=8,ring=6)
    put(M,rbox,.36,.24,.12,(-.33,.20,.50),CRM,'Body',rot=(.5,0,.1),r=.05);put(M,rbox,.42,.34,.05,(.30,.25,.455),ORG,'Body',rot=(0,0,.1),r=.02);put(M,rbox,.40,.32,.045,(.30,.25,.50),0xe06f1c,'Body',rot=(0,0,.12),r=.02)
    for u in(-.27,.27):put(M,rbox,.46,.02,.20,(u,.472,.17),0xbf7f48,'Body',r=.008);put(M,sph,.018,(u,.488,.17),BRS,'Body',seg=10,ring=6)
    # the clock and the fire extinguisher
    M=at(deg(62),RR-.03,1.92);put(M,cyl,.13,.05,(0,.03,0),RED,'Body',rot=X9,n=28,bev=.012);put(M,cyl,.108,.01,(0,.058,0),WHT,'Body',rot=X9,n=28,bev=0)
    for k in range(12):a=TAU*k/12;put(M,box,.008 if k%3 else .014,.004,.018,(math.sin(a)*.088,.064,math.cos(a)*.088),INK,'Body',rot=(0,a,0),bev=0)
    put(M,box,.012,.004,.055,(-.018,.067,.018),INK,'Body',rot=(0,-.8,0),bev=0);put(M,box,.008,.004,.08,(.022,.069,.03),INK,'Body',rot=(0,.62,0),bev=0);put(M,sph,.012,(0,.07,0),RED,'Body',seg=8,ring=6)
    M=at(deg(-58),RR-.03);put(M,cyl,.075,.36,(0,.11,.98),RED,'Body',n=22,bev=.03);put(M,cyl,.03,.05,(0,.11,1.18),INK,'Body',n=14);put(M,box,.10,.03,.02,(.03,.11,1.215),INK,'Body',bev=.004);tubeM(M,[(-.02,.11,1.19),(-.10,.12,1.16),(-.12,.13,1.0),(-.10,.15,.86)],.012,INK,'Body',res=5);put(M,cyl,.022,.06,(-.098,.152,.83),INK,'Body',n=12,r2=.012);put(M,box,.09,.004,.10,(0,.186,.98),WHT,'Body',bev=0);put(M,torus,.078,.008,(0,.11,.88),ST,'Body',n=20,m=5);put(M,torus,.078,.008,(0,.11,1.08),ST,'Body',n=20,m=5)
    # a fan on a bracket, high on the left of the window
    M=at(deg(48),RR-.05,2.32);put(M,cyl,.05,.07,(0,.06,0),DST,'Body',rot=X9,n=16);C=M@Vector((0,.13,0));ax=M.to_3x3()@Vector((0,1,0))
    for k in range(4):
        o=box(.075,.012,.15,(0,0,0),TEAL,'Fan',bev=.004);o.matrix_world=M@Matrix.Translation((0,.13,0))@Matrix.Rotation(k*P2,4,'Y')@Matrix.Translation((0,0,.095))@Matrix.Rotation(.5,4,'Z')
    put(M,sph,.032,(0,.14,0),RED,'Fan',seg=12,ring=8);piv['Fan']=(tuple(C),tuple(ax))
    for r in(.08,.14,.20):put(M,torus,r,.005,(0,.185,0),BRS,'Body',rot=X9,n=28,m=5)
    for k in range(8):a=TAU*k/8;put(M,rod,(math.cos(a)*.03,.185,math.sin(a)*.03),(math.cos(a)*.20,.185,math.sin(a)*.20),.004,BRS,'Body',n=5);put(M,rod,(math.cos(a)*.20,.185,math.sin(a)*.20),(math.cos(a)*.20,.08,math.sin(a)*.20),.004,BRS,'Body',n=5)
    # ---- the chair
    chair((0,.10,.02),'Chair',RED,DRD)
    # ---- ceilings: a dome with one deck; with two, beams under the upper floor, the hatch and the ladder
    dome(H1-.06,.52,0x3f8f9a,'One',10,BRS);torus(.36,.03,(0,0,H1+.40),BRS,'One',n=36,m=8);hanglamp(0,.02,H1+.40,'One',drop=.62)
    disc(H1,RR+.02,0xd9cfae,'Two',up=False,nr=8,n=48,hole=(HX,HY,HR))
    for a in(-.62,0,.62):
        o=box(RR*2*math.cos(math.asin(min(.95,abs(a)/RR)))-.06,.10,.10,(0,a*1.0-.35,H1-.05),DTE,'Two',bev=.015)
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=False,segments=36,radius1=HR,radius2=HR,depth=.24);bmesh.ops.reverse_faces(bm,faces=bm.faces[:]);_fin(_obj(bm,(HX,HY,H1+.12)),DST,'Two',0,True)
    torus(HR+.01,.035,(HX,HY,H1),BRS,'Two',n=36,m=8);ladder(HX*1.13,HY*1.13,.012,H1+.92,'Two');hanglamp(.35,-.1,H1-.03,'Two',drop=.30)
    # ---- the crashed ship: planks nailed over holes, a torn plate with its wires out, loose cables, tape, soot, a bucket under a leak
    def plank(M,u,z,L,a,c=WD):
        put(M,box,L,.03,.12,(u,.055,z),c,'Broken',rot=(0,a,0),bev=.006)
        for q in(-1,1):put(M,sph,.012,(u+q*(L/2-.04)*math.cos(a),.073,z-q*(L/2-.04)*math.sin(a)),DST,'Broken',seg=6,ring=5)
    M=at(deg(-128),RR-.03);put(M,sph,.19,(0,.0,1.78),INK,'Broken',sc=(1,.12,.85),seg=14,ring=8);plank(M,0,1.86,.56,.16);plank(M,.02,1.70,.52,-.12,0xb87a45);plank(M,-.03,1.78,.50,.9,0x8f5a30)
    M=at(deg(116),RR-.03);custom([tuple(M@Vector(v)) for v in((-.15,.02,2.25),(.13,.02,2.28),(.17,.02,2.02),(.02,.02,1.98),(-.16,.02,2.04))],[(0,1,2,3,4)],INK,'Broken',smooth=False)
    custom([tuple(M@Vector(v)) for v in((-.15,.025,2.25),(.13,.025,2.28),(.12,.22,2.17),(.0,.30,2.12),(-.12,.20,2.16))],[(0,1,2,3,4)],CRM,'Broken',smooth=False,solid=.012)
    for k,(u,c) in enumerate(((-.06,RED),(.0,0xf2c230),(.05,BLU),(.09,GRN))):tubeM(M,[(u,.0,2.12),(u*1.3,.10,2.0),(u*1.8,.16,1.86-k*.03),(u*2.0,.10,1.74-k*.05)],.009,c,'Broken',res=5);put(M,rod,(u*2.0,.10,1.74-k*.05),(u*2.02,.09,1.71-k*.05),.004,BRS,'Broken',n=5)
    for k,(th,r,L,c) in enumerate(((-.9,1.2,.62,INK),(-1.05,1.05,.48,RED),(-.75,1.3,.80,0xf2c230))):
        p=W(th,r,H1-.02);tube([p,p+Vector((.04,.03,-L*.4)),p+Vector((-.03,.02,-L*.75)),p+Vector((.0,-.02,-L))],.014,c,'Broken',res=6);rod(p+Vector((0,-.02,-L)),p+Vector((0,-.02,-L-.03)),.006,BRS,'Broken',n=6)
    for th,z,r in((-1.9,.55,.26),(2.25,2.35,.22),(1.35,.5,.16)):
        M=at(th,RR-.034)                                        # soot: a ragged splat, darker in the middle
        for q,(k_,c,y_) in enumerate(((1,0xa8957c,.004),(.66,0x7a6656,.007),(.34,0x4a3c36,.010))):
            Q=random.Random(int(r*1000)+q);n=26;pts=[(math.cos(TAU*i/n)*r*k_*Q.uniform(.62,1.12),y_,z+math.sin(TAU*i/n)*r*k_*.85*Q.uniform(.62,1.12)) for i in range(n)]
            custom([tuple(M@Vector((0,y_,z)))]+[tuple(M@Vector(v)) for v in pts],[(0,1+(i+1)%n,1+i) for i in range(n)],c,'Broken',smooth=False)
    M=at(deg(-92),RR-.03)
    for a in(.6,-.6):put(M,rbox,.24,.012,.055,(-.19,.152,.78),0xc9ccc2,'Broken',rot=(0,a,0),r=.003)
    cyl(.13,.20,(-.62,1.18,.115),ST,'Broken',n=24,r2=.165,bev=.006,caps=False);cyl(.128,.01,(-.62,1.18,.02),DST,'Broken',n=20,bev=0);cyl(.152,.004,(-.62,1.18,.17),0x5fb8ff,'Broken',n=24,bev=0);torus(.166,.010,(-.62,1.18,.215),ST,'Broken',n=26,m=6);torus(.15,.006,(-.62,1.18,.20),INK,'Broken',rot=(.3,0,.5),n=20,m=5,arc=math.pi)
    # ---- the repaired ship: a pennant and a flower where the mess was
    M=at(deg(-128),RR-.03);custom([tuple(M@Vector(v)) for v in((-.26,.03,2.0),(-.26,.03,1.62),(.30,.03,1.81))],[(0,1,2)],RED,'Fixed',smooth=False,solid=.012);put(M,star,.06,(-.14,.045,1.81),CRM,'Fixed',.008,rot=X9)
elif WHICH=='up':
    HX,HY,HR=-1.02,1.02,.40
    shell(0,H1,WZ-.18,WR,BLU,CRM,NAVY,WD)
    # a wooden floor with the hatch in it, railed on three sides, and its lid standing open
    disc(0,RR+.02,0x9a5f35,nr=8,n=48,hole=(HX,HY,HR+.01))
    for k in range(-9,10):
        x=k*.20;L=math.sqrt(max(0,RR*RR-x*x));
        segs=[(-L,L)]
        d=abs(x-HX)
        if d<HR+.03:
            q=math.sqrt(max(0,(HR+.03)**2-d*d));segs=[(-L,HY-q),(HY+q,L)]
        for a,b in segs:
            if b-a<.12:continue
            n=max(1,round((b-a)/.8));
            for j in range(n):
                y0=a+(b-a)*j/n+.006;y1=a+(b-a)*(j+1)/n-.006;c=(0xb8794a,0xa86a3c,0xc48656,0xb07042)[(k*3+j*5)%4];V=[(x+u*.097,y0+(y1-y0)*v/3,.012) for v in range(4) for u in(-1,1)];mesh(V,[(2*v,2*v+1,2*v+3,2*v+2) for v in range(3)],c,'Shell')
    torus(HR+.03,.04,(HX,HY,.015),BRS,'Body',n=40,m=8);ladder(HX*1.13,HY*1.13,-.3,.80,'Body')
    cen=math.atan2(HX,-HY)
    for k in range(7):
        a=cen+math.pi+deg(-105+35*k)+deg(35)*0;p=(HX+math.sin(a)*(HR+.10),HY-math.cos(a)*(HR+.10))
        if k in(3,):continue
        if math.hypot(*p)>RR-.06:continue
        rod((p[0],p[1],.0),(p[0],p[1],.62),.018,BRS,'Body');sph(.028,(p[0],p[1],.64),RED,'Body',seg=10,ring=8)
    for z in(.34,.60):
        for s_ in(-1,1):tube([(HX+math.sin(cen+math.pi+s_*deg(q))*(HR+.10),HY-math.cos(cen+math.pi+s_*deg(q))*(HR+.10),z) for q in range(35,106,14)],.012,CRM if z<.5 else BRS,'Body',res=3)
    rug(.012,.78,NAVY,0xf2c230,'Body')
    # the passenger's chair, by the window
    chair((0,-.18,.02),'Chair',BLU,NAVY,stick=False)
    # a low cupboard under the window with cushions and a telescope
    rbox(1.9,.36,.60,(0,FY+.18,.31),WD,'Body',r=.03);rbox(1.96,.42,.05,(0,FY+.20,.635),DWD,'Body',r=.015)
    for k in range(4):x=-.69+k*.46;rbox(.42,.02,.46,(x,FY+.365,.31),0xc08a55,'Body',r=.008);sph(.018,(x+.15,FY+.385,.36),BRS,'Body',seg=10,ring=6)
    for x,c,a in((-.62,RED,.2),(.70,0xf2c230,-.15)):rbox(.36,.14,.34,(x,FY+.17,.83),c,'Body',rot=(-.3,0,a),r=.06)
    T=(1.02,-.72);
    for k in range(3):a=TAU*k/3+.4;rod((T[0]+math.cos(a)*.24,T[1]+math.sin(a)*.24,.02),(T[0],T[1],.98),.017,WD,'Body')
    sph(.045,(T[0],T[1],1.0),BRS,'Body',seg=12,ring=8);d=Vector((-.62,-.55,.42)).normalized();p=Vector((T[0],T[1],1.10));rod(p-d*.34,p+d*.12,.045,BRS,'Body',n=18);rod(p+d*.12,p+d*.48,.062,RED,'Body',n=18);rod(p+d*.47,p+d*.50,.070,BRS,'Body',n=18);rod(p-d*.42,p-d*.34,.028,INK,'Body',n=12)
    # a bunk along the left-back wall, with a quilt
    M=at(deg(118),RR-.03);put(M,rbox,1.55,.66,.26,(0,.33,.16),WD,'Body',r=.03);put(M,rbox,1.50,.62,.16,(0,.33,.36),CRM,'Body',r=.06);put(M,rbox,1.02,.66,.12,(.24,.34,.42),RED,'Body',r=.05)
    for i in range(4):
        for j in range(3):put(M,rbox,.20,.17,.02,(-.10+i*.23,.14+j*.20,.485),(0xf2c230,TEAL,CRM,ORG)[(i+j*3)%4],'Body',r=.008)
    put(M,rbox,.36,.46,.13,(-.55,.33,.49),WHT,'Body',rot=(0,.1,0),r=.06);put(M,box,.05,.68,.62,(-.80,.34,.36),DWD,'Body',bev=.02);put(M,box,.05,.68,.50,(.80,.34,.28),DWD,'Body',bev=.02)
    # a teddy sitting on it
    q=lambda f,*a,**k:put(M@Matrix.Translation((.52,.24,.49)),f,*a,**k);TB=0xb5793f
    q(sph,.085,(0,0,.075),TB,'Body',sc=(1,.9,1.1));q(sph,.07,(0,.01,.205),TB,'Body')
    for s_ in(-1,1):q(sph,.028,(s_*.052,0,.262),TB,'Body',seg=10,ring=8);q(sph,.03,(s_*.09,.03,.10),TB,'Body',sc=(.8,1,1.5),seg=10,ring=8);q(sph,.034,(s_*.055,.085,.025),TB,'Body',sc=(1,1.5,1),seg=10,ring=8);q(sph,.009,(s_*.026,.068,.222),INK,'Body',seg=6,ring=5)
    q(sph,.03,(0,.060,.19),CRM,'Body',sc=(1,.7,.8),seg=10,ring=8);q(sph,.010,(0,.082,.198),INK,'Body',seg=6,ring=5)
    # bookshelf on the right wall, a hanging plant, pictures of planets
    M=at(deg(-92),RR-.03)
    for u in(-.47,.47):put(M,box,.04,.24,1.7,(u,.13,.87),WD,'Body',bev=.01)
    for z in(.05,.45,.85,1.25,1.70):put(M,box,.96,.24,.035,(0,.13,z),WD,'Body',bev=.008)
    put(M,box,.96,.02,1.68,(0,.02,.87),DWD,'Body',bev=0);books(M,-.44,.47,.56,11);books(M,-.44,.87,.86,15);books(M,-.05,1.27,.48,19);plant(M,(-.27,.13,1.268),'Body',.9,5);put(M,sph,.10,(.28,.13,.60),BLU,'Body',seg=18,ring=12)
    for k in range(5):a=k*1.3;put(M,sph,.045,(.28+math.cos(a)*.07,.13+.06,.60+math.sin(a)*.07),GRN,'Body',sc=(1,.5,.7),seg=8,ring=6)
    put(M,torus,.115,.008,(.28,.13,.60),BRS,'Body',rot=(P2,.4,0),n=28,m=5);put(M,cyl,.05,.03,(.28,.13,.485),BRS,'Body',n=16);put(M,rbox,.40,.20,.26,(-.2,.13,.20),0xc08a55,'Body',r=.02);put(M,rbox,.30,.18,.22,(.26,.13,.18),TEAL,'Body',r=.02)
    for th,z,c,c2 in((60,1.75,INK,ORG),(-52,1.75,NAVY,PNK)):
        M=at(deg(th),RR-.03,z);poster(M,.34,.42,c);put(M,sph,.10,(0,.046,.02),c2,'Body',sc=(1,.12,1),seg=20,ring=12);put(M,torus,.14,.008,(0,.05,.02),CRM,'Body',rot=(P2-.0,0,0),n=28,m=5) if th>0 else [put(M,sph,.022,(x_,.055,z_),RED,'Body',sc=(1,.3,1),seg=8,ring=6) for x_,z_ in((-.03,.05),(.04,.0),(-.01,-.05))]
    # a string of lamps round the ceiling
    n=22
    for k in range(n+1):
        a=FA+.1+(TAU-2*FA-.2)*k/n
        if k<n:
            b=FA+.1+(TAU-2*FA-.2)*(k+1)/n;m_=(a+b)/2;tube([W(a,RR-.10,H1-.22),W(m_,RR-.12,H1-.31),W(b,RR-.10,H1-.22)],.006,INK,'Body',res=4);p=W(m_,RR-.12,H1-.34);cyl(.012,.03,p+Vector((0,0,.03)),INK,'Body',n=8,bev=0);sph(.03,p,(0xffe08a,0xff9a7a,0x9affc0,0x9ad8ff)[k%4],('GlowA','GlowB','GlowC')[k%3],seg=10,ring=8,sc=(1,1,1.2))
    dome(H1-.06,.50,0x35568e,'Shell',10,BRS);hanglamp(0,-.05,H1+.38,'Body',drop=.62,shade=0xf2c230)
    R=random.Random(9)
    for k in range(40):a=R.uniform(0,TAU);b=R.uniform(.15,1.2);star(R.uniform(.02,.045),W(a,RR*math.cos(b)-.02,H1-.075+math.sin(b)*.50),0xffe9a0,'GlowL',.004,rot=(P2-b*.0,0,a)) if False else sph(R.uniform(.010,.022),W(a,(RR)*math.cos(b)-.015,H1-.075+math.sin(b)*.50),0xffe9a0,'GlowS',seg=6,ring=5)
# ---------------------------------------------------------------- finish: long faces cut finer, then the corner shadows baked into the colours
import time;T0=time.time();print('parts',sum(len(g) for g in GROUPS.values()),flush=True)
finish(piv);print('joined %.1fs'%(time.time()-T0),flush=True)
def finer(o,L):
    bm=bmesh.new();bm.from_mesh(o.data)
    for _ in range(3):
        E=[e for e in bm.edges if e.calc_length()>L]
        if not E:break
        bmesh.ops.subdivide_edges(bm,edges=E,cuts=1,use_grid_fill=True)
    bm.to_mesh(o.data);bm.free()
OB=[o for o in bpy.context.scene.objects if o.type=='MESH']
for o in OB:
    if o.name in('Body','Two','One'):finer(o,.42)
print('groups',{o.name:len(o.data.polygons) for o in OB},flush=True)
def bake():
    """how open each corner of each face is (rays in ao.c), multiplied into its colour with a purple-ish shadow"""
    import numpy as np,subprocess
    here=os.path.dirname(os.path.abspath(__file__))
    if not os.path.exists('/tmp/ao'):subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-fopenmp',os.path.join(here,'ao.c'),'-o','/tmp/ao','-lm'])
    skip=('Glow','Sweep','N1','N2','N3','N4','N5','N6','Bob','Dice','Fan','Broken','Bits')
    def soup(names):
        A=[]
        for o in OB:
            if not names(o.name):continue
            me=o.data;me.calc_loop_triangles();co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);ix=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',ix);A.append(co.reshape(-1,3)[ix].reshape(-1,9))
        return np.concatenate(A)
    base=lambda n:not n.startswith(skip);T1=soup(lambda n:base(n) and n!='Two');T2=soup(lambda n:base(n) and n!='One') if WHICH=='low' else T1
    for o in OB:
        if o.name.startswith('Glow') or o.name=='Sweep':continue
        me=o.data;n=len(me.loops);T=T2 if o.name=='Two' else T1;co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi);nn=np.empty(n*3,np.float32);me.corner_normals.foreach_get('vector',nn)
        pn=np.concatenate([co.reshape(-1,3)[vi],nn.reshape(-1,3)],1).astype(np.float32);mx=.60 if o.name in('Shell','One','Two') else .34
        with open('/tmp/ao_in','wb') as f:np.array([len(T),n,96],np.int32).tofile(f);np.array([mx],np.float32).tofile(f);T.astype(np.float32).tofile(f);pn.tofile(f)
        subprocess.check_call(['/tmp/ao','/tmp/ao_in','/tmp/ao_out']);ao=np.fromfile('/tmp/ao_out',np.float32);k=np.clip(ao*1.12,0,1)[:,None]
        c=np.empty(n*4,np.float32);ca=me.color_attributes['Col'].data;ca.foreach_get('color',c);c=c.reshape(-1,4);sh=np.array([.40,.36,.46],np.float32);c[:,:3]*=sh+(1-sh)*k;ca.foreach_set('color',c.ravel())
import time;t0=time.time()
if '--noao' not in sys.argv:bake()
print('baked %.0fs'%(time.time()-t0),flush=True)
export(OUT)
if PREV:
    for o in OB:
        if o.name in os.environ.get('HIDE','').split(','):o.hide_render=True
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.render.resolution_x,sc.render.resolution_y=960,640;w=bpy.data.worlds.new('W');sc.world=w;w.color=(.9,.9,.9)
    m=bpy.data.materials.new('vc');m.use_nodes=True;nt=m.node_tree;em=nt.nodes.new('ShaderNodeEmission');a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name='Col';nt.links.new(a.outputs['Color'],em.inputs['Color']);nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs['Surface'])
    for o in OB:o.data.materials.clear();o.data.materials.append(m)
    sc.view_settings.view_transform='Standard'
    for i,(x,y,z,tx,ty,tz,lens) in enumerate(PCAM):
        bpy.ops.object.camera_add(location=(x,y,z));cam=bpy.context.object;sc.camera=cam;cam.rotation_euler=(Vector((tx,ty,tz))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens;cam.data.clip_start=.02
        sc.render.filepath=PREV.replace('.png','%d.png'%i);bpy.ops.render.render(write_still=True)
