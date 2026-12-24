"""The kit the diving things are modelled with (bpy). Everything is built in the GAME's axes: x to the side, y up, z to the front, so numbers
measured on Little (1 tall, feet at 0, facing +z) can be used as they are; finish() turns the lot into Blender's axes and export() back again.
Every part gets its colour in a colour attribute 'Col' (a hex number, or a function of (point, normal) -> hex or (r,g,b)), goes into a group (= one mesh in
the glb), and finish() darkens creases a little (ao: worked out with rays against the group's own shapes, baked into the colours)."""
import bpy,bmesh,math,random
from mathutils import Vector,Matrix,Euler,Quaternion
from mathutils.bvhtree import BVHTree
TAU=math.pi*2;PI=math.pi
def lin1(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def lin(h):
    if isinstance(h,(tuple,list,Vector)):return tuple(h)[:3]
    return tuple(lin1(((h>>s)&255)/255) for s in(16,8,0))
def mix(a,b,t):
    a,b=lin(a),lin(b);t=max(0.,min(1.,t));return tuple(x*(1-t)+y*t for x,y in zip(a,b))
def ss(a,b,x):
    x=max(0.,min(1.,(x-a)/(b-a) if b!=a else 0.));return x*x*(3-2*x)
GROUPS={}
STACK=[Matrix.Identity(4)]
def join(e):
    """small pieces from the other scripts (gauges, wheels) come in groups s_C/m_C: put them with this thing's own"""
    for f in 'smg':
        if f+'_C' in GROUPS:GROUPS.setdefault(f+e,[]).extend(GROUPS.pop(f+'_C'))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);GROUPS.clear();STACK[:]=[Matrix.Identity(4)]
def mat(p=(0,0,0),r=(0,0,0),s=1):
    S=Matrix.Diagonal((s,s,s,1)) if not hasattr(s,'__len__') else Matrix.Diagonal((*s,1))
    return Matrix.Translation(Vector(p))@Euler(r,'XYZ').to_matrix().to_4x4()@S
class at:
    """with at(place, turn, size): what's made inside is moved there"""
    def __init__(s,p=(0,0,0),r=(0,0,0),k=1,m=None):s.m=m if m is not None else mat(p,r,k)
    def __enter__(s):STACK.append(STACK[-1]@s.m)
    def __exit__(s,*a):STACK.pop()
def aim(p,d,up=(0,1,0)):
    """a frame at p whose y looks along d"""
    y=Vector(d).normalized();u=Vector(up)
    if abs(y.dot(u.normalized()))>.98:u=Vector((0,0,1)) if abs(y.z)<.9 else Vector((1,0,0))
    x=u.cross(y).normalized() if abs(u.cross(y).length)>1e-6 else Vector((1,0,0));z=x.cross(y)
    m=Matrix((x,y,z)).transposed().to_4x4();m.translation=Vector(p);return m
def face(p,d,up=(0,1,0)):
    """a frame at p whose z looks along d (for flat pieces: plates, badges, dials), y towards up"""
    z=Vector(d).normalized();u=Vector(up)
    if abs(z.dot(u.normalized()))>.98:u=Vector((0,0,1)) if abs(z.z)<.9 else Vector((1,0,0))
    x=u.cross(z).normalized();y=z.cross(x);m=Matrix((x,y,z)).transposed().to_4x4();m.translation=Vector(p);return m
def obj(bm,col,grp,sharp=35,mods=(),keep=False):
    me=bpy.data.meshes.new('m');bm.normal_update();bm.to_mesh(me);bm.free();o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o)
    for f in mods:f(o)
    if o.modifiers:
        dg=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=m2
    me=o.data;me.transform(STACK[-1])
    if STACK[-1].determinant()<0:me.flip_normals()
    for p in me.polygons:p.use_smooth=True
    if sharp is not None and sharp<180:me.set_sharp_from_angle(angle=math.radians(sharp))
    paint(o,col);GROUPS.setdefault(grp,[]).append(o);return o
def paint(o,col):
    me=o.data;ca=me.color_attributes.get('Col') or me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    if callable(col):
        N=me.corner_normals
        for i,l in enumerate(me.loops):
            c=lin(col(me.vertices[l.vertex_index].co,N[i].vector));ca.data[i].color=(*c,1)
    else:
        c=(*lin(col),1)
        for d in ca.data:d.color=c
def bevel(w,seg=2,ang=40):
    def f(o):
        m=o.modifiers.new('b','BEVEL');m.width=w;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(ang);m.harden_normals=False
    return f
def sub(n=1):
    def f(o):
        m=o.modifiers.new('s','SUBSURF');m.levels=n;m.render_levels=n
    return f
def thin(k):
    """fewer triangles on a smooth piece"""
    def f(o):
        m=o.modifiers.new('d','DECIMATE');m.ratio=k
    return f
def solid(t,off=-1):
    def f(o):
        m=o.modifiers.new('so','SOLIDIFY');m.thickness=t;m.offset=off
    return f
def rbox(w,h,d,col,grp='Body',r=.01,seg=2,taper=None,mods=(),fn=None,div=None):
    """a box with round edges, middle at the origin. taper (kx,kz): the top's size against the bottom's; fn(v) may move each point; div (nx,ny,nz) cuts first"""
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    if div:
        for ax,n in enumerate(div):
            for i in range(1,n):
                c=[0,0,0];c[ax]=-.5+i/n;nn=[0,0,0];nn[ax]=1
                bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=c,plane_no=nn)
    for v in bm.verts:
        v.co=Vector((v.co.x*w,v.co.y*h,v.co.z*d))
        if taper:
            t=v.co.y/h+.5;v.co.x*=1+(taper[0]-1)*t;v.co.z*=1+(taper[1]-1)*t
    if fn:
        for v in bm.verts:v.co=Vector(fn(v.co))
    return obj(bm,col,grp,50 if seg>1 else 30,(bevel(min(r,w*.49,h*.49,d*.49),seg),)+tuple(mods) if r>0 else tuple(mods))
def lathe(pts,col,grp='Body',n=24,sharp=38,close=True,arc=TAU,sq=None):
    """turn a profile [(radius, height)...] round y. sq(angle) -> radius factor"""
    bm=bmesh.new();rows=[];full=arc>TAU-1e-6;m=n if full else n+1
    for r,y in pts:
        if r<1e-6:rows.append([bm.verts.new((0,y,0))]);continue
        rows.append([bm.verts.new((math.sin(arc*i/n)*r*(sq(arc*i/n) if sq else 1),y,math.cos(arc*i/n)*r*(sq(arc*i/n) if sq else 1))) for i in range(m)])
    for a,b in zip(rows,rows[1:]):
        for i in range(n):
            j=(i+1)%m
            if len(a)==1 and len(b)==1:continue
            f=(a[0],b[j],b[i]) if len(a)==1 else (a[i],a[j],b[0]) if len(b)==1 else (a[i],a[j],b[j],b[i])
            bm.faces.new(f)
    if close and full:
        if len(rows[0])>1:bm.faces.new(rows[0][::-1])
        if len(rows[-1])>1:bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]) if close else None
    return obj(bm,col,grp,sharp)
def cyl(r,h,col,grp='Body',n=24,b=.006,r2=None,seg=2):
    """an upright drum, middle at the origin, with rounded rims"""
    r2=r if r2 is None else r2;b=min(b,h*.45,r*.45,r2*.45) if min(r,r2)>0 else 0;P=[(0,-h/2)]
    for i in range(seg+1):a=PI/2*i/seg;P.append((r-b+math.sin(a)*b,-h/2+b-math.cos(a)*b))
    for i in range(seg+1):a=PI/2*i/seg;P.append((r2-b+math.cos(a)*b,h/2-b+math.sin(a)*b))
    P.append((0,h/2));return lathe(P,col,grp,n,sharp=50 if seg>1 else 40)
def ball(r,col,grp='Body',sc=(1,1,1),seg=20,ring=12,half=None,fn=None):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=ring,radius=1)
    for v in bm.verts:v.co=Vector((v.co.x,v.co.z,-v.co.y))
    if half is not None:
        bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,half,0),plane_no=(0,-1,0),clear_outer=True)
    for v in bm.verts:
        k=fn(v.co) if fn else 1
        v.co=Vector((v.co.x*r*sc[0]*k,v.co.y*r*sc[1]*k,v.co.z*r*sc[2]*k))
    return obj(bm,col,grp,80)
def torus(R,r,col,grp='Body',n=32,m=8,arc=TAU,sc=(1,1),flat=1):
    """a ring lying down (round y)"""
    bm=bmesh.new();full=arc>=TAU-1e-6;N=n if full else n+1;rows=[]
    for i in range(N):
        a=arc*i/n;d=Vector((math.sin(a)*sc[0],0,math.cos(a)*sc[1]))
        rows.append([bm.verts.new(d*(R+math.cos(TAU*j/m)*r)+Vector((0,math.sin(TAU*j/m)*r*flat,0))) for j in range(m)])
    for i in range(N if full else N-1):
        A,B=rows[i],rows[(i+1)%N]
        for j in range(m):bm.faces.new((A[j],B[j],B[(j+1)%m],A[(j+1)%m]))
    if not full:bm.faces.new(rows[0][::-1]);bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);return obj(bm,col,grp,70)
def spline(P,n=8,closed=False):
    """a smooth line (Catmull-Rom) through points, n steps between each two"""
    P=[Vector(p) for p in P];m=len(P);out=[]
    for i in range(m if closed else m-1):
        g=lambda k:P[k%m] if closed else P[max(0,min(m-1,k))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for k in range(n):
            t=k/n;out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed:out.append(P[-1])
    return out
def frames(P,closed=False,up=None):
    n=len(P);T=[]
    for i in range(n):
        a=P[(i-1)%n] if closed or i else P[0];b=P[(i+1)%n] if closed or i<n-1 else P[-1];T.append((b-a).normalized())
    N=[]
    if up is not None:
        for i,t in enumerate(T):
            u=Vector(up(P[i]) if callable(up) else up[min(i,len(up)-1)] if isinstance(up,list) else up);u=(u-t*u.dot(t)).normalized();N.append(u)
        return T,N
    u=Vector((0,1,0)) if abs(T[0].y)<.9 else Vector((1,0,0));u=(u-T[0]*u.dot(T[0])).normalized();N.append(u)
    for i in range(1,n):
        q=T[i-1].rotation_difference(T[i]);u=q@N[-1];u=(u-T[i]*u.dot(T[i])).normalized();N.append(u)
    return T,N
def tube(P,r,col,grp='Body',n=8,step=6,closed=False,caps=True,smooth=True,rib=None):
    """a hose through points; r a number or a function of 0..1; rib (how many, how deep): a corrugated hose"""
    Q=spline(P,step,closed) if smooth else [Vector(p) for p in P]
    if rib:
        L=[0]
        for a,b in zip(Q,Q[1:]):L.append(L[-1]+(b-a).length)
        m=rib[0]*4;Q2=[]
        for i in range(m+1):
            s=L[-1]*i/m;k=max(0,min(len(Q)-2,next((j for j in range(len(L)-1) if L[j+1]>=s),len(Q)-2)));t=(s-L[k])/max(1e-9,L[k+1]-L[k]);Q2.append(Q[k].lerp(Q[k+1],t))
        Q=Q2
    T,N=frames(Q,closed);bm=bmesh.new();rows=[];m=len(Q)
    for i,p in enumerate(Q):
        t=i/(m-1 if not closed else m);R=r(t) if callable(r) else r
        if rib:R*=1+rib[1]*(1 if i%4 in(1,2) else -1)*.5
        b=T[i].cross(N[i]);rows.append([bm.verts.new(p+(N[i]*math.cos(TAU*j/n)+b*math.sin(TAU*j/n))*R) for j in range(n)])
    for i in range(m if closed else m-1):
        A,B=rows[i],rows[(i+1)%m]
        for j in range(n):bm.faces.new((A[j],A[(j+1)%n],B[(j+1)%n],B[j]))
    if caps and not closed:
        for end,row,sg in((0,rows[0],-1),(m-1,rows[-1],1)):
            R=(r(end/(m-1)) if callable(r) else r);c=Q[end]+T[end]*sg*R*.7;prev=row
            mid=[bm.verts.new(Q[end]+T[end]*sg*R*.45+(v.co-Q[end])*.72) for v in row]
            tip=bm.verts.new(c)
            for j in range(n):
                k=(j+1)%n
                bm.faces.new((prev[j],prev[k],mid[k],mid[j]) if sg>0 else (prev[k],prev[j],mid[j],mid[k]))
                bm.faces.new((mid[j],mid[k],tip) if sg>0 else (mid[k],mid[j],tip))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);return obj(bm,col,grp,60 if not rib else 180)
def band(P,w,t,col,grp='Body',out=None,closed=True,step=4,smooth=True,rnd=.35,wf=None):
    """a strap along points, w wide and t thick; out: which way its outside looks (a direction, a function of the point, or a list with step=1)"""
    Q=spline(P,step,closed) if smooth else [Vector(p) for p in P];T,N=frames(Q,closed,out);bm=bmesh.new();rows=[];m=len(Q)
    for i,p in enumerate(Q):
        b=T[i].cross(N[i]);k=wf(i/(m-1)) if wf else 1;h=w/2*k;e=min(t*.5,h)*rnd*2;sec=[(-h,0),(-h,t-e),(-h+e,t),(h-e,t),(h,t-e),(h,0)]
        rows.append([bm.verts.new(p+b*x+N[i]*y) for x,y in sec])
    for i in range(m if closed else m-1):
        A,B=rows[i],rows[(i+1)%m]
        for j in range(6):bm.faces.new((A[j],A[(j+1)%6],B[(j+1)%6],B[j]))
    if not closed:bm.faces.new(rows[0][::-1]);bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);return obj(bm,col,grp,55)
def plate(out,t,col,grp='Body',b=.004,seg=2,fn=None,holes=(),div=0):
    """a flat piece cut to an outline [(x,y)...], t thick along z (its middle at z 0), edges rounded; fn(v) bends it afterwards; div: cut into strips so it can bend"""
    bm=bmesh.new();vs=[bm.verts.new((x,y,-t/2)) for x,y in out];f=bm.faces.new(vs)
    r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,t),verts=[e for e in r['geom'] if isinstance(e,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    ms=[bevel(b,seg)] if b>0 else []
    def mk(o):
        for f in ms:f(o)
    if fn or div:
        me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o);mk(o)
        dg=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o);bm=bmesh.new();bm.from_mesh(m2);bpy.data.meshes.remove(m2)
        if div:
            xs=[v.co.x for v in bm.verts];ys=[v.co.y for v in bm.verts]
            for ax,lo,hi in((0,min(xs),max(xs)),(1,min(ys),max(ys))):
                k=max(1,int((hi-lo)/div))
                for i in range(1,k):
                    c=[0,0,0];c[ax]=lo+(hi-lo)*i/k;nn=[0,0,0];nn[ax]=1;bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=c,plane_no=nn)
        if fn:
            for v in bm.verts:v.co=Vector(fn(v.co))
        return obj(bm,col,grp,50)
    return obj(bm,col,grp,50,(mk,))
def skin(rows,col,grp='Body',closed=True,caps=(True,True),sharp=60,mods=(),loop=False):
    """a surface over rings of points (all with as many points)"""
    bm=bmesh.new();V=[[bm.verts.new(p) for p in r] for r in rows];n=len(rows[0])
    for i in range(len(V) if loop else len(V)-1):
        A,B=V[i],V[(i+1)%len(V)]
        for j in range(n if closed else n-1):bm.faces.new((A[j],A[(j+1)%n],B[(j+1)%n],B[j]))
    if closed and not loop:
        if caps[0]:bm.faces.new(V[0][::-1])
        if caps[1]:bm.faces.new(V[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]) if closed else None
    if closed and (loop or all(caps)) and bm.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
    return obj(bm,col,grp,sharp,mods)
def mesh(verts,faces,col,grp='Body',sharp=50,mods=(),recalc=True):
    bm=bmesh.new();V=[bm.verts.new(v) for v in verts]
    for f in faces:bm.faces.new([V[i] for i in f])
    if recalc:bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    return obj(bm,col,grp,sharp,mods)
def rrect(w,h,r,n=4):
    """a rectangle with round corners as an outline"""
    P=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,PI/2),(-w/2+r,-h/2+r,PI),(w/2-r,-h/2+r,PI*1.5)):
        for i in range(n+1):a=a0+PI/2*i/n;P.append((cx+math.cos(a)*r,cy+math.sin(a)*r))
    return P
def oval(a,b,n=24):return[(math.cos(TAU*i/n)*a,math.sin(TAU*i/n)*b) for i in range(n)]
def bolt(p,d,r,col,grp='Body',hexa=True):
    """a bolt head at p looking along d"""
    with at(m=aim(p,d)):
        lathe([(0,0),(r*1.35,0),(r*1.35,r*.22),(r*1.05,r*.32),(r*.0,r*.32)],col,grp,14)
        with at((0,r*.6,0)):cyl(r*.85,r*.7,col,grp,6 if hexa else 12,r*.16,seg=1)
def stud(p,d,r,col,grp='Body',n=8,h=.62):
    """a round rivet head"""
    with at(m=aim(p,d)):lathe([(r,-r*.1),(r*.94,r*.30*h/.62),(r*.60,r*.52*h/.62),(0,r*h)],col,grp,n,sharp=80,close=False)
def screw(p,d,r,col,dark,grp='Body',a=0):
    with at(m=aim(p,d)):
        lathe([(0,-r*.1),(r,-r*.1),(r,r*.18),(r*.8,r*.42),(0,r*.5)],col,grp,14)
        with at((0,r*.46,0),(0,a,0)):rbox(r*1.35,r*.16,r*.26,dark,grp,r*.04,1)
def shine(P,w,col=0xffffff,grp='Body',t=.0016,out=None):
    """the white stroke of light cartoons paint on round things: a thin tapering strip lying on the surface"""
    band(P,w,t,col,grp,out,closed=False,step=5,wf=lambda u:max(.08,math.sin(PI*min(1,max(0,u)))**.55))
# ---- finishing
def ao(me,dist=.12,k=.55,rays=26,others=(),seed=3):
    """darken the colours where the shape is tucked in"""
    bm=bmesh.new();bm.from_mesh(me)
    for m2 in others:bm.from_mesh(m2)
    bv=BVHTree.FromBMesh(bm);bm.free();rnd=random.Random(seed);D=[]
    for i in range(rays):
        z=1-(i+.5)/rays;a=i*2.399963;r=math.sqrt(1-z*z);D.append(Vector((math.cos(a)*r,math.sin(a)*r,z)))
    ca=me.color_attributes['Col'];A=[]
    for v in me.vertices:
        n=v.normal;p=v.co+n*(dist*.012);q=Vector((0,0,1)).rotation_difference(n);s=0
        for d in D:
            h=bv.ray_cast(p,q@d,dist)
            if h[0] is not None:s+=1-h[3]/dist*.8
        A.append(1-k*min(1,s/rays*1.35))
    for i,l in enumerate(me.loops):
        c=ca.data[i].color;v=A[l.vertex_index];ca.data[i].color=(c[0]*v,c[1]*v,c[2]*v,1)
AXES=Matrix.Rotation(PI/2,4,'X')
def finish(piv={},aok=.5,aod=.12,noao=(),rays=26,extra={},cross=True):
    """join each group into one mesh. piv: group -> ((x,y,z),(ax,ay,az)) what it turns round (game axes), written into the node's extras"""
    M={}
    for g,objs in GROUPS.items():
        bm=bmesh.new()
        for o in objs:bm.from_mesh(o.data)
        me=bpy.data.meshes.new(g);bm.to_mesh(me);bm.free()
        # sharp edges survive the join as an attribute
        for o in objs:bpy.data.objects.remove(o)
        for p in me.polygons:p.use_smooth=True
        M[g]=me
    for g,me in M.items():
        if g in noao or aok<=0:continue
        ao(me,aod,aok,rays,[m for k,m in M.items() if k!=g and k not in noao] if cross else ())
    out=[]
    for g,me in M.items():
        me.transform(AXES);ob=bpy.data.objects.new(g,me);bpy.context.collection.objects.link(ob);me.color_attributes.active_color=me.color_attributes['Col']
        if g in piv:ob['pivot']=[float(x) for x in piv[g][0]];ob['axis']=[float(x) for x in piv[g][1]]
        for k,v in extra.get(g,{}).items():ob[k]=v
        out.append(ob)
    GROUPS.clear();return out
def export(path,objs=None):
    if objs is not None:
        for o in bpy.context.scene.objects:o.select_set(o in objs)
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_extras=True,export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,export_materials='NONE',export_yup=True,use_selection=objs is not None,export_animations=False)
def tris(objs):return sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in objs)
