"""The iceberg in the neon city's lake (13c2): the ice itself. /tmp/bl/bin/python make_iceberg.py -- out.glb [preview.png], then
node tools/pack_plain.mjs out.glb models/iceberg.glb. Metres, z up, the water line of the icy side at z = 0, the party deck's plane at z = -3
(the game turns the whole thing over to get to it; the deck's things are make_deck.py). Meshes: Ice (flat facets with light edges) and Snow (soft
drifts lying on whatever is level). Flat colours in COLOR_0. The game works out where you can stand and what's solid from these shapes."""
import sys,os,math,random;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','machines'))
from mkit import *
import numpy as np
from mathutils.bvhtree import BVHTree
argv=sys.argv[sys.argv.index('--')+1:];OUT=argv[0];PREV=argv[1] if len(argv)>1 else None
R=random.Random(11);reset()
ICE=[0xa9def4,0x8bcdec,0x74bde3,0xc3ebfa,0x93d4ef];DEEP=[0x3f9ccb,0x3488bb,0x4fadd6,0x2b78ab];EDGE=0xf3fdff
OBJ=[]
def chunk(bm,bev=.10,seed=1):
    """bevel the edges, then colour: facets by their direction and a little chance, the narrow bevels nearly white"""
    q=random.Random(seed);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(4),verts=bm.verts,edges=bm.edges)
    big={}
    r=bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(9)],offset=bev,segments=1,affect='EDGES',profile=.5,clamp_overlap=True)
    ed=set(r['faces']);bm.faces.ensure_lookup_table()
    lay=bm.loops.layers.float_color.new('Col')
    for f in bm.faces:
        c=f.calc_center_median();n=f.normal;k=q.random()
        if f in ed and c.z>-.5:col=lin(EDGE)
        else:
            deep=min(1,max(0,(-c.z-.1)/1.6));a=lin(ICE[int(k*5)%5]);b=lin(DEEP[int(k*4)%4]);up=max(0,n.z)*.35 if c.z>0 else 0
            if f in ed:b=lin(0x7fd0ee)
            col=[a[i]*(1-deep)+b[i]*deep for i in range(3)];w=lin(0xe6f8ff);col=[col[i]*(1-up)+w[i]*up for i in range(3)]+[1]
        for l in f.loops:l[lay]=col
    me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('c',me);bpy.context.collection.objects.link(o);OBJ.append(o);return o
def loft(rings,n,seed,jr=.35,jz=.12,cap=(True,True),ell=(1,1),bev=.14):
    q=random.Random(seed);bm=bmesh.new();rows=[];ph=q.random()
    wob=[1+(q.random()-.5)*.13 for _ in range(n)]
    for k,(z,r) in enumerate(rings):
        row=[]
        for i in range(n):
            a=(i+ph+(k%2)*.5+(q.random()-.5)*.35)/n*TAU;rr=r*wob[i]+(q.random()-.5)*jr
            row.append(bm.verts.new((math.cos(a)*rr*ell[0],math.sin(a)*rr*ell[1],z+(q.random()-.5)*jz)))
        rows.append(row)
    for k in range(len(rows)-1):
        A,B=rows[k],rows[k+1]
        for i in range(n):
            j=(i+1)%n
            if k%2==0:bm.faces.new((A[i],A[j],B[i]));bm.faces.new((A[j],B[j],B[i]))
            else:bm.faces.new((A[i],A[j],B[j]));bm.faces.new((A[i],B[j],B[i]))
    for row,c in((rows[0],cap[0]),(rows[-1],cap[1])):
        if c:
            m=Vector((0,0,0))
            for v in row:m+=v.co
            m/=n;cv=bm.verts.new(m)
            for i in range(n):bm.faces.new((row[i],row[(i+1)%n],cv))
    return chunk(bm,bev,seed)
def hull(pts,seed,bev=.10):
    bm=bmesh.new()
    for p in pts:bm.verts.new(p)
    g=bmesh.ops.convex_hull(bm,input=bm.verts);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');return chunk(bm,bev,seed)
def block(cx,cy,r,z0,z1,seed,n=8,top=.8,tilt=(0,0),bev=.10):
    """a chunk of ice with a level (or tilted) top"""
    q=random.Random(seed);P=[];ph=q.random()*TAU
    for i in range(n):
        a=ph+(i+(q.random()-.5)*.5)/n*TAU;rr=r*(.88+q.random()*.24);x,y=math.cos(a)*rr,math.sin(a)*rr;P.append((cx+x,cy+y,z0))
        a+=(q.random()-.5)*.2;t=top*(.93+q.random()*.14);x,y=math.cos(a)*rr*t,math.sin(a)*rr*t;P.append((cx+x,cy+y,z1+x*tilt[0]+y*tilt[1]))
        P.append((cx+x*1.12,cy+y*1.12,z0+(z1-z0)*(.45+q.random()*.2)))
    return hull(P,seed,bev)
def peak(cx,cy,r,z0,z1,seed,lean=(0,0),n=7,bev=.12):
    q=random.Random(seed);P=[];ph=q.random()*TAU;H=z1-z0
    for t,rr in((0,1),(.38,.74),(.70,.40),(.93,.15)):
        for i in range(n if t<.9 else 4):
            a=ph+(i+(q.random()-.5)*.55+t)/(n if t<.9 else 4)*TAU;g=r*rr*(.86+q.random()*.28)
            P.append((cx+math.cos(a)*g+lean[0]*t*H,cy+math.sin(a)*g+lean[1]*t*H,z0+H*(t+(q.random()-.5)*.05)))
    P.append((cx+lean[0]*H,cy+lean[1]*H,z1));return hull(P,seed,bev)
# the body: the wide raft you walk on, broadest under water, with the shelf that lies at the water's edge once it's upside down
loft([(.42,8.7),(.02,9.6),(-1.0,10.5),(-1.9,10.9),(-2.36,10.5)],15,5,jz=.10,bev=.09)
loft([(-2.2,9.7),(-2.98,9.25)],20,9,jr=.12,jz=0,bev=.07)
# four ways up from that shelf to the deck, one at each side
for k in range(4):
    a=k*TAU/4+TAU/8;c,s=math.cos(a),math.sin(a);P=[]
    for w in(-1.1,1.1):
        for r,z in((8.9,-2.97),(9.4,-2.97),(10.7,-2.40),(10.7,-2.2),(8.9,-2.2)):P.append((c*r-s*w,s*r+c*w,z))
    hull(P,40+k,.05)
# the levels: a middle one, an upper one, the big peak and its smaller neighbours round the back (+y)
block(.6,2.4,5.4,-.2,1.25,21,9,.86);block(-2.6,3.7,3.7,.3,2.35,22,8,.84);block(2.9,4.3,2.7,.3,2.05,27,7,.82,tilt=(-.05,.03))
peak(.9,5.1,3.5,.3,8.2,31,(-.08,.03),8,.09);peak(2.9,5.5,2.3,.3,5.7,36,(.10,.03),7,.08);peak(-1.6,6.1,2.2,.3,5.4,37,(-.13,.04),7,.08);peak(-4.4,5.2,2.0,1.0,4.6,32,(-.12,.05),6,.08);peak(5.4,4.0,1.7,.2,3.7,33,(.14,.0),6,.08);peak(-6.4,2.2,1.35,-.1,2.6,34,(-.16,0),6);peak(6.9,-.8,1.05,-.1,1.7,35,(.14,-.05),5)
# ramps of packed snow from level to level (hidden under the drifts), so you can walk up
RAMP=[((2.4,-5.9),(1.4,-2.0),1.5,.30,1.30),((-4.9,-1.6),(-3.6,2.0),1.2,.95,2.40),((-7.2,-3.3),(-4.6,-1.2),1.3,.30,1.05)]
for i,(p,q_,w,z0,z1) in enumerate(RAMP):
    p,q_=Vector((*p,0)),Vector((*q_,0));d=(q_-p).normalized();s=Vector((-d.y,d.x,0))*w;P=[]
    for S in(-1,1):P+=[p+s*S+Vector((0,0,z0-.15)),q_+s*S*.9+Vector((0,0,z1)),q_+d*1.0+s*S*.8+Vector((0,0,z1)),q_+d*1.0+s*S*.8+Vector((0,0,0)),p+s*S+Vector((0,0,0))]
    hull(P,60+i,.05)
# small floes frozen to the rim
for i in range(9):
    a=i*2.4+.5;r=8.9+R.random()*.5;block(math.cos(a)*r,math.sin(a)*r,.75+R.random()*.5,-.5,.36+R.random()*.22,80+i,6,.8,bev=.06)
# ---- the snow: drifts on everything level ----
def bvh():
    V=[];F=[]
    for o in OBJ:
        b=len(V);V+=[o.matrix_world@v.co for v in o.data.vertices];F+=[[b+i for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(V,F)
T=bvh();N=150;S=11.5;st=2*S/N;H=np.full((N+1,N+1),-9.);Z=np.zeros((N+1,N+1))
for i in range(N+1):
    for j in range(N+1):
        h=T.ray_cast(Vector((-S+i*st,-S+j*st,12)),Vector((0,0,-1)))
        if h[0] is not None:H[i,j]=h[0].z;Z[i,j]=h[1].z
def blur(A,n):
    for _ in range(n):
        P=np.pad(A,1,'edge');A=(P[1:-1,1:-1]*2+P[:-2,1:-1]+P[2:,1:-1]+P[1:-1,:-2]+P[1:-1,2:])/6
    return A
X,Y=np.meshgrid(np.linspace(-S,S,N+1),np.linspace(-S,S,N+1),indexing='ij');rr=np.hypot(X,Y)
ns=np.sin(X*.9+1.3*np.sin(Y*.7))*np.sin(Y*1.1+.6)+.5*np.sin(X*2.3-Y*1.7)
ok=((Z>.80)&(H>.28)&(rr<8.6+.5*ns*.6)).astype(float)
ok[(np.abs(H-blur(H,3))>.45)]=0
M=blur(ok,5);M=np.clip((M-.42)/.5,0,1)
Hs=blur(np.where(ok>0,H,blur(np.maximum(H,-1),4)),4);thick=.30*np.sqrt(M)*(1+.22*ns)
top=np.maximum(Hs,H-.02)*(M>0)+thick
bm=bmesh.new();lay=bm.loops.layers.float_color.new('Col');vid={}
def V(i,j):
    k=(i,j)
    if k not in vid:vid[k]=bm.verts.new((X[i,j],Y[i,j],top[i,j] if M[i,j]>0 else H[i,j]-.10))
    return vid[k]
keep=M>0
for i in range(N):
    for j in range(N):
        c=keep[i,j]+keep[i+1,j]+keep[i+1,j+1]+keep[i,j+1]
        zs=[H[a,b] for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1))]
        if c>=1 and max(zs)-min(zs)<1.4 and min(zs)>-1:
            bm.faces.new((V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)))
# little caps on the peaks: the top of each peak pushed out and rounded
def cap(cx,cy,zt,r,h):
    pts=[]
    n=16
    vs=[]
    for k in range(6):
        t=k/5;rad=r*math.sin(min(1,t*1.02)*math.pi/2);row=[]
        for i in range(n):
            a=i/n*TAU;w=1+.13*math.sin(3*a+cx)+.08*math.sin(5*a);z=zt+.18-h*(t**1.7)*(1+(.42*math.sin(4*a+cy)+.28*math.sin(7*a+cx) if k==5 else .10*math.sin(4*a+cy)*t))
            x,y=cx+math.cos(a)*rad*w,cy+math.sin(a)*rad*w
            row.append(bm.verts.new((x,y,z)))
        vs.append(row)
    for k in range(5):
        for i in range(n):bm.faces.new((vs[k][i],vs[k+1][i],vs[k+1][(i+1)%n],vs[k][(i+1)%n]))
PK=[(.9-.08*7.9,5.1+.03*7.9,8.2,1.12,2.7),(2.9+.10*5.4,5.5+.03*5.4,5.7,.80,1.5),(-1.6-.13*5.1,6.1+.04*5.1,5.4,.76,1.4),(-4.4-.12*3.6,5.2+.05*3.6,4.6,.72,1.2),(5.4+.14*3.5,4.0,3.7,.62,1.0),(-6.4-.16*2.7,2.2,2.6,.42,.7),(6.9+.14*1.8,-.8-.05*1.8,1.7,.33,.5)]
for p in PK:cap(*p)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.001);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
for f in bm.faces:
    f.smooth=True
    for l in f.loops:
        k=min(1,max(0,(l.vert.normal.z-.25)/.6));a,b=lin(0xbfe3f5),lin(0xffffff);l[lay]=[a[q]*(1-k)+b[q]*k for q in range(3)]+[1]
me=bpy.data.meshes.new('Snow');bm.to_mesh(me);bm.free();sn=bpy.data.objects.new('Snow',me);bpy.context.collection.objects.link(sn)
m=sn.modifiers.new('d','DECIMATE');m.ratio=.42;dg=bpy.context.evaluated_depsgraph_get();sn2=bpy.data.meshes.new_from_object(sn.evaluated_get(dg));sn.modifiers.clear();sn.data=sn2
# ---- icicles under the ledges: along the edge of the levels, hanging where there's a drop ----
q=random.Random(3);E=0
for t in range(5000):
    if E>=46:break
    i=q.randrange(4,N-4);j=q.randrange(4,N-4)
    if H[i,j]<1.1:continue
    dx,dy=q.choice(((1,0),(-1,0),(0,1),(0,-1)))
    if H[i,j]-H[i+2*dx,j+2*dy]<.7:continue
    p=Vector((X[i,j]+dx*.17,Y[i,j]+dy*.17,H[i,j]-.02));L=.28+q.random()*.55;r=.05+q.random()*.045
    bmm=bmesh.new();bmesh.ops.create_cone(bmm,cap_ends=True,segments=6,radius1=.004,radius2=r,depth=L);bmesh.ops.translate(bmm,verts=bmm.verts,vec=p-Vector((0,0,L/2)))
    ly=bmm.loops.layers.float_color.new('Col')
    for f in bmm.faces:
        for l in f.loops:l[ly]=lin(0xe9fbff) if l.vert.co.z<p.z-L*.6 else lin(0xb9e8f8)
    me=bpy.data.meshes.new('i');bmm.to_mesh(me);bmm.free();o=bpy.data.objects.new('i',me);bpy.context.collection.objects.link(o);OBJ.append(o);E+=1
bm=bmesh.new()
for o in OBJ:bm.from_mesh(o.data)
bmesh.ops.triangulate(bm,faces=bm.faces)
me=bpy.data.meshes.new('Ice');bm.to_mesh(me);bm.free()
for o in OBJ:bpy.data.objects.remove(o)
ice=bpy.data.objects.new('Ice',me);bpy.context.collection.objects.link(ice)
for o in(ice,sn):o.data.color_attributes.active_color=o.data.color_attributes['Col']
print('ice',len(ice.data.polygons),'snow',len(sn.data.polygons),'icicles',E)
export(OUT)
if PREV:preview(PREV,target=(0,0,1.2),dist=26,h=9,lens=42,ang=.35)
