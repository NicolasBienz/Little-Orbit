"""Kit for the food (make_plates.py, make_ingredients.py), on top of ../machines/mkit.py: the same flat colours per vertex, but painted by
functions of the place (toasting, marbling, swirls), shapes roughened with noise, and the things that several dishes share
(rice, leaves, prawns, egg halves, noodles). A plate is about 1 in radius, z up; the game scales it."""
import sys,os,math,random
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','machines'))
import bpy,bmesh
from mathutils import Vector as V,Matrix as M,Euler,noise,Quaternion
import mkit
from mkit import lin,reset,finish,export,GROUPS,_obj,_fin,TAU
cos,sin,pi=math.cos,math.sin,math.pi
R=random.Random(4)
def rgb(h):return lin(h)[:3] if isinstance(h,int) else tuple(h)
def mix(a,b,t):
    a,b=rgb(a),rgb(b);t=max(0,min(1,t));return tuple(x+(y-x)*t for x,y in zip(a,b))
def st(a,b,x):
    t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def nz(p,f=1,s=0):
    """smooth noise 0..1 at a place"""
    return .5+.5*noise.noise(V(p)*f+V((s*7.3,s*3.1,s*1.7)))
def paint(o,fn,local=False):
    """colour of every point = fn(place)"""
    me=o.data;mw=o.matrix_world;C=[]
    for v in me.vertices:C.append((*rgb(fn(v.co if local else mw@v.co)),1))
    d=me.color_attributes['Col'].data
    for l in me.loops:d[l.index].color=C[l.vertex_index]
    return o
def put(o,loc=(0,0,0),rot=(0,0,0),sc=1):
    o.matrix_world=M.Translation(V(loc))@Euler(rot).to_matrix().to_4x4()@M.Scale(sc,4)@o.matrix_world;return o
class At:
    """with At(loc,rot,scale): everything made inside is moved there afterwards"""
    def __init__(s,loc=(0,0,0),rot=(0,0,0),sc=1):s.a=(loc,rot,sc)
    def __enter__(s):s.n={g:len(L) for g,L in GROUPS.items()};return s
    def __exit__(s,*e):
        for g,L in GROUPS.items():
            for o in L[s.n.get(g,0):]:put(o,*s.a)
def mesh(vs,fs,col,grp='Food',smooth=True,split=50,fn=None,solid=0):
    bm=bmesh.new();P=[bm.verts.new(v) for v in vs]
    for f in fs:
        if len(set(f))>=3:
            try:bm.faces.new([P[i] for i in f])
            except ValueError:pass
    o=_obj(bm)
    if solid:
        m=o.modifiers.new('so','SOLIDIFY');m.thickness=solid;m.offset=0
    o=_fin(o,col,grp,0,smooth,split=split);bm=bmesh.new();bm.from_mesh(o.data)
    if solid==0:pass
    bm.to_mesh(o.data);bm.free()
    if fn:paint(o,fn,True)
    return o
def grid(nu,nv,f,col,grp='Food',closeu=False,closev=False,fn=None,split=50,solid=0):
    """a surface f(u,v), u and v 0..1; the outside is where du x dv points"""
    vs=[];U=nu if closeu else nu+1;W=nv if closev else nv+1
    for i in range(U):
        for j in range(W):vs.append(f(i/nu,j/nv))
    fs=[(i*W+j,((i+1)%U)*W+j,((i+1)%U)*W+(j+1)%W,i*W+(j+1)%W) for i in range(nu) for j in range(nv)]
    return mesh(vs,fs,col,grp,True,split,fn,solid)
def lathe(prof,col,grp='Dish',n=56,fn=None,split=48,wob=None):
    """turn a profile [(r,z)...], from the middle of the underside round to the middle of the top"""
    def f(u,v):
        a=u*TAU;r,z=prof[round(v*(len(prof)-1))]
        if wob:r,z=wob(a,r,z)
        return (cos(a)*r,sin(a)*r,z)
    o=grid(n,len(prof)-1,f,col,grp,closeu=True,split=split);weld(o)
    if fn:paint(o,fn,True)
    return o
def weld(o,d=1e-5):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=d);bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=1e-6)
    bm.to_mesh(o.data);bm.free();return o
def blob(loc,sc,col,grp='Food',amp=.08,f=2.5,seed=None,seg=14,ring=9,rot=(0,0,0),fn=None,sq=1.0):
    """a lump: a ball pushed about by noise (amp is a share of its size); sq below 1 squares it off"""
    seed=R.random()*50 if seed is None else seed;sc=(sc,)*3 if not isinstance(sc,tuple) else sc
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=ring,radius=1)
    for v in bm.verts:
        d=v.co.copy()
        if sq!=1:d=V([math.copysign(abs(c)**sq,c) for c in d])
        k=1+amp*2*(nz(v.co,f,seed)-.5)*1.6;v.co=V((d.x*sc[0]*k,d.y*sc[1]*k,d.z*sc[2]*k))
    o=_fin(_obj(bm,loc,rot),col,grp,0,True,split=80)
    if fn:paint(o,fn,True)
    return o
def curve(P,n):
    """n+1 points on a smooth line through P"""
    P=[V(p) for p in P];o=[];m=len(P)-1
    for i in range(n+1):
        t=i/n*m;k=min(int(t),m-1);t-=k;a,b,c,d=P[max(k-1,0)],P[k],P[k+1],P[min(k+2,m)]
        o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
def strand(P,r,col,grp='Food',n=None,k=6,flat=1,fn=None,caps=True,up=None,tw=0):
    """a round (or flat) string through points; r a number or a function of 0..1. fn(u,a)"""
    n=n or (len(P)-1)*4;C=curve(P,n);vs=[];N=None;cols=[]
    for i,c in enumerate(C):
        t=(C[min(i+1,n)]-C[max(i-1,0)]).normalized()
        if up is not None:N=(V(up)-t*V(up).dot(t)).normalized()
        elif N is None:N=t.orthogonal().normalized()
        else:N=(N-t*N.dot(t)).normalized()
        B=t.cross(N);q=r(i/n) if callable(r) else r
        for j in range(k):
            a=TAU*j/k+tw*i/n;vs.append(c+N*(cos(a)*q*flat)+B*(sin(a)*q));cols.append((i/n,a))
    fs=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n) for j in range(k)]
    if caps:fs+=[tuple(range(k-1,-1,-1)),tuple(range(n*k,n*k+k))]
    o=mesh(vs,fs,col,grp,True,70)
    if fn:
        L={}
        for v,c in zip(vs,cols):L[tuple(round(x,4) for x in v)]=c
        paint(o,lambda p:fn(*L.get(tuple(round(x,4) for x in p),(0,0))),True)
    return o
def disc(r,h,col,grp='Food',n=36,m=8,edge=None,fn=None,top=None,bulge=.25,split=60):
    """a thick slice lying flat, middle at 0: edge(a) = outline 1, top(r,a) = height added, painted on both faces. fn(x,y,z)"""
    pr=[(j/m,-h/2) for j in range(m+1)];pr=[(q*(1-bulge*h/r/2 if q==1 else 1),z) for q,z in pr]+[(1,0)]+[(j/m*(1-bulge*h/r/2 if j==m else 1),h/2) for j in range(m,-1,-1)]
    def f(u,v):
        a=u*TAU;i=round(v*(len(pr)-1));q,z=pr[i];e=(edge(a) if edge else 1);e=1+(e-1)*q
        if top and i>m:z+=top(q,a)
        return (cos(a)*r*q*e,sin(a)*r*q*e,z)
    o=grid(n,len(pr)-1,f,col,grp,closeu=True,split=split);weld(o)
    if fn:paint(o,fn,True)
    return o
def decal(P,w,col,grp='Dish',lift=0,nrm=(0,0,1)):
    """a flat ribbon along points; nrm(p) or a vector: which way it faces"""
    P=[V(p) for p in P];vs=[];n=len(P)
    for i,p in enumerate(P):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized();N=V(nrm(p)) if callable(nrm) else V(nrm);s=N.cross(t).normalized();ww=(w(i/(n-1)) if callable(w) else w)/2;vs+=[p-s*ww+N*lift,p+s*ww+N*lift]
    return mesh(vs,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)],col,grp,True,60)
# ---- things several dishes share
def leaf(L,W,col,grp='Food',curl=.25,fold=.18,vein=None,seed=0,teeth=0,n=10,m=6):
    """a leaf along +x from 0, lying flat, curling down at the tip, a paler vein down the middle"""
    vein=vein or mix(col,0xe8f7b0,.5);dark=mix(col,0x0b2a10,.35)
    def f(u,v):
        s=v*2-1;w=W*(sin(pi*min(1,u**.8))**.75)*(1+(teeth*sin(u*40) if abs(s)>.9 else 0));y=s*w
        return (L*u,y,fold*abs(s)*w*1.5-curl*L*u*u+.02*L*sin(u*9+seed)*s*s+ .03*L*abs(sin(u*pi*5))*abs(s))
    def c(p):
        s=abs(p.y)/(W+1e-6);k=mix(vein,col,st(.03,.13,s));return mix(k,dark,.6*st(.45,1,s)*(.5+.5*sin(p.x/L*36-s*9)))
    return grid(n,m,f,col,grp,fn=None,solid=.012*L/.3 if L<.5 else .02) and paint(GROUPS[grp][-1],c,True)
def cilantro(s=.12,col=0x3fa544,grp='Food'):
    """a sprig: three little fans on a stalk"""
    strand([(0,0,0),(s*.6,0,s*.1),(s,0,s*.05)],s*.045,0x7cc25a,grp,4,4)
    for a,x in((0,1.0),(1.15,.62),(-1.15,.62)):
        with At((s*x,0,s*.07),(0,-.15,a)):
            vs=[(0,0,0)];n=13
            for i in range(n):
                t=(i/(n-1)-.5)*3.6;r=s*.62*(1 if i%2 else .72)*(1-.12*abs(t));vs.append((cos(t)*r+s*.12,sin(t)*r,s*.09*sin(i*1.9)))
            o=mesh(vs,[(0,i,i+1) for i in range(1,n)],col,grp,False,60,solid=s*.05);paint(o,lambda p:mix(0x2c7d35,col,st(0,s*.6,p.length)),True)
def grain(loc,rot,L=.05,col=0xfffbf0,grp='Food'):
    return blob(loc,(L,L*.44,L*.42),col,grp,0,1,0,5,4,rot)
def nori(w,h,grp='Food',bend=.08,seed=0):
    def f(u,v):return ((u-.5)*w,bend*(4*(u-.5)**2)+.012*(nz((u*9,v*9,seed),1)-.5),(v)*h+.012*sin(u*30+seed)*(v>.95))
    return paint(grid(9,9,f,0x1d3b2c,grp,solid=.022),lambda p:mix(0x10261d,0x2f5a3c,.75*nz(p,14,seed)*(.6+.4*sin(p.z*60))),True)
def spiral(r0,r1,turns,n=40,z=0,a0=0):return [((r0+(r1-r0)*i/n)*cos(a0+turns*TAU*i/n),(r0+(r1-r0)*i/n)*sin(a0+turns*TAU*i/n),z) for i in range(n+1)]
def naruto(r=.24,h=.07,grp='Food'):
    """narutomaki: a wavy-edged white slice with the pink swirl on both faces"""
    e=lambda a:1+.055*cos(a*14)
    disc(r,h,0xfff8f0,grp,84,3,e,lambda p:mix(0xfff9f2,0xf3dccb,st(.86,1.04,p.length/r)),bulge=.5)
    for s in(1,-1):
        with At((0,0,0),(0 if s>0 else pi,0,0)):
            P=spiral(.015*r/.24,r*.70,2.35,60,h/2+.004);n=60
            strand(P,lambda u:r*.075*(.55+.45*min(1,u*5))*(1-.75*st(.9,1,u)),0xf0588f,grp,60,6,flat=.35,up=(0,0,1))
def egghalf(s=.27,grp='Food',soy=True):
    """half a soft-boiled egg, cut side up: white, set rim, runny yolk"""
    def wid(x):return (1-(x)**2)**.5*(1-.13*x) if abs(x)<1 else 0
    n,m=30,8
    def f(u,v):
        a=u*TAU;q=v;x,y=cos(a),sin(a);k=sin(q*pi/2);z=-cos(q*pi/2)*.86
        return (x*k*s*1.22*(1+.0*x),y*k*s*.95*(1-.14*x),z*s)
    o=grid(n,m,f,0xfff6e6,grp,closeu=True,split=70);weld(o);c1=0xe2b17c if soy else 0xfff3e0;paint(o,lambda p:mix(0xc98d55 if soy else 0xf3e2cc,c1,st(-s,-.1*s,p.z)),True)
    def g(u,v):
        a=u*TAU;q=1-v;x,y=cos(a)*q,sin(a)*q;yk=st(.62,.55,q);z=.035*s*st(1,.93,q)+.02*s;return (x*s*1.22,y*s*.95*(1-.14*x),z if q<.999 else 0)
    o=grid(n,9,g,0xfffdf6,grp,closeu=True,split=70);weld(o);paint(o,lambda p:mix(0xfffdf8,0xf2d2a8 if soy else 0xf6ead8,st(.90,1.0,((p.x/(1.22*s))**2+(p.y/(.95*s))**2)**.5)),True)
    def y(u,v):
        a=u*TAU;q=1-v;x,yy=cos(a)*q*s*.60,sin(a)*q*s*.54;return (x-.06*s,yy,.05*s+.16*s*(1-q*q)**.6)
    o=grid(24,6,y,0xffa21f,grp,closeu=True,split=80);weld(o);paint(o,lambda p:mix(0xff7a0a,0xffbf3a,st(.12,.56,(((p.x+.06*s)/s)**2+(p.y/s)**2)**.5)),True)
    blob((-.18*s,.17*s,.195*s),(.10*s,.055*s,.02*s),0xfff2c8,grp,0,1,0,8,5,(0,0,.6))
def prawn(s=.3,grp='Food',cook=True,seg=6,turn=4.0,tail=True):
    """a cooked prawn, curled in the xy plane: segments with orange bands, and the tail fan"""
    a0=.2;c1=0xffb48a if cook else 0xb9c4c0;c2=0xf2643a if cook else 0x8fa3a4;pale=0xfff0e4 if cook else 0xd9e2dd
    P=[(cos(a0+turn*u)*s*(.62-.10*u),sin(a0+turn*u)*s*(.62-.10*u),0) for u in[i/12 for i in range(13)]]
    def r(u):return s*(.265*(1-.62*u**1.3)*(.55+.45*min(1,u*9)))*(1+.09*abs(sin(u*pi*seg)))
    def c(u,a):
        b=st(.35,.95,abs(sin(u*pi*seg+.5)));back=st(-.7,.5,cos(a-pi));return mix(pale,mix(c1,c2,b),.25+.75*back)
    o=strand(P,r,c1,grp,34,10,fn=c,up=(0,0,1))
    # the bands belong to the outer side of the curl
    paint(o,lambda p:(lambda q,u:mix(pale,mix(c1,c2,st(.25,.9,abs(sin(u*pi*seg+.4)))),st(.42*s,.66*s,q)))(math.hypot(p.x,p.y),((math.atan2(p.y,p.x)-a0)%TAU)/turn),True)
    if tail:
        e=V(P[-1]);t=(V(P[-1])-V(P[-2])).normalized();a=math.atan2(t.y,t.x)
        for d in(-.55,-.18,.18,.55):
            with At(e-t*s*.02,(0,0,a+d)):
                o=blob((s*.17,0,0),(s*.19,s*.062,s*.03),c2,grp,0,1,0,10,6);paint(o,lambda p:mix(c2,0xd9431f if cook else 0x667d80,st(0,s*.3,p.x)))
def lime(r=.2,grp='Food',wedge=False,lemon=False):
    """a lime wheel (or half wheel) standing in the xy plane"""
    skin=0x4fa83a;h=r*.24
    def c(p):
        q=p.length/r;a=math.atan2(p.y,p.x);k=abs(sin(a*4));fl=mix(0xf3fbd8,0xb8e05a,st(.10,.32,k)*st(.10,.2,q)*st(.84,.76,q));return mix(fl,skin,st(.90,.96,q))
    if not wedge:return disc(r,h,skin,grp,64,12,None,c)
    m=9;n=28
    def f(u,v):
        a=u*pi;i=v*(2*m+2);i=round(i);pr=[(j/m,-h/2) for j in range(m+1)]+[(1.02,0)]+[(j/m,h/2) for j in range(m,-1,-1)];q,z=pr[min(i,len(pr)-1)];return (cos(a)*r*q,sin(a)*r*q,z)
    return paint(grid(n,2*m+2,f,skin,grp),c,True)
def onionring(r,w,grp='Food',arc=pi*1.1,col=0xb0418a,tilt=0):
    """a strip of red onion: purple outside, white inside"""
    n=14
    def f(u,v):
        a=(u-.5)*arc;s=[(0,-1),(0,1),(1,1),(1,-1)][round(v*4)%4];q=r-s[0]*w*.35;return (cos(a)*q,sin(a)*q*1.15,s[1]*w/2+.03*sin(u*7))
    return paint(grid(n,4,f,col,grp,split=40),lambda p:mix(0xfbeaf4,col,st(r-.3*w,r-.04*w,math.hypot(p.x,p.y/1.15))),True)
def dice(s,loc,col,grp='Food',c2=None,rot=None):
    o=blob(loc,s,col,grp,.10,1.7,None,8,6,rot or (R.random()*6,R.random()*6,R.random()*6),sq=.45)
    if c2 is not None:paint(o,lambda p:mix(col,c2,st(-.2,.9,p.x/(s if not isinstance(s,tuple) else s[0]))),True)
    return o
def plate(r,col=0xfff6e8,band=0x2f6fb5,grp='Dish',deep=.10,n=72,motif=None):
    """a dinner plate with a foot, a painted band round the rim"""
    p=[(0,.03),(.55*r,.03),(.57*r,0),(.62*r,0),(.64*r,.035),(.80*r,.075),(1.0*r,deep+.045),(1.012*r,deep+.06),(1.0*r,deep+.072),(.97*r,deep+.066),(.93*r,deep+.055),(.89*r,deep+.044),(.74*r,.075),(.68*r,.062),(.4*r,.06),(0,.06)]
    def c(q):
        d=math.hypot(q.x,q.y)/r
        if q.z>.04 and d>.955:return band
        return mix(col,mix(col,0x9a8a78,.22),st(.80,.70,d)*st(.60,.70,d))
    o=lathe(p,col,grp,n,c)
    if motif:
        for i in range(motif[0]):
            a=TAU*i/motif[0]
            with At((cos(a)*.915*r,sin(a)*.915*r,deep+.054),(0,-.24,a)):motif[1](r)
    return o
def chopsticks(p1,p2,gap,col=0xb3262a,grp='Dish',band=0xf2c14a,r=.032):
    p1,p2=V(p1),V(p2);d=(p2-p1).normalized();s=d.cross(V((0,0,1))).normalized()
    for k in(-1,1):
        a,b=p1+s*gap*k*.35,p2+s*gap*k
        strand([a.lerp(b,i/6) for i in range(7)],lambda u:r*(.55+.45*u),col,grp,48,8,fn=lambda u,t:band if .80<u<.84 or .87<u<.90 or .72<u<.75 else (0x3a1414 if u<.12 else col))
def scatter(n,fn,rmin,tries=4000,seed=1):
    """points fn() that stay rmin apart"""
    P=[]
    for _ in range(tries):
        p=V(fn())
        if all((p-q).length>rmin for q in P):P.append(p)
        if len(P)>=n:break
    return P
# ---- pictures
def tris():return sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH' and not o.name.startswith('INK'))
def shoot(path,res=640,el=38,az=-28,ink=.011,lens=70,samples=40,names=None,fit=1.04,tgt=None,dist=None):
    """toon-ish picture on nothing, with the ink line (a black shell seen from inside); names = only those meshes"""
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=samples;sc.cycles.use_denoising=False;sc.cycles.max_bounces=4;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=res
    sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
    if not sc.world:
        w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.80,.86,1,1);b.inputs[1].default_value=.62
        m=bpy.data.materials.new('vc');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();at=nt.nodes.new('ShaderNodeAttribute');at.attribute_name='Col';hs=nt.nodes.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=1.12
        d=nt.nodes.new('ShaderNodeBsdfDiffuse');g=nt.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.28;fr=nt.nodes.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.32;mx=nt.nodes.new('ShaderNodeMixShader');ou=nt.nodes.new('ShaderNodeOutputMaterial')
        nt.links.new(at.outputs['Color'],hs.inputs['Color']);nt.links.new(hs.outputs[0],d.inputs[0]);nt.links.new(fr.outputs[0],mx.inputs[0]);nt.links.new(d.outputs[0],mx.inputs[1]);nt.links.new(g.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],ou.inputs[0])
        k=bpy.data.materials.new('ink');k.use_nodes=True;nt=k.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(.008,.006,.02,1);t=nt.nodes.new('ShaderNodeBsdfTransparent');ge=nt.nodes.new('ShaderNodeNewGeometry');lp=nt.nodes.new('ShaderNodeLightPath');mx=nt.nodes.new('ShaderNodeMixShader');ma=nt.nodes.new('ShaderNodeMath');ma.operation='MAXIMUM';iv=nt.nodes.new('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;ou=nt.nodes.new('ShaderNodeOutputMaterial')
        nt.links.new(lp.outputs['Is Camera Ray'],iv.inputs[1]);nt.links.new(ge.outputs['Backfacing'],ma.inputs[0]);nt.links.new(iv.outputs[0],ma.inputs[1]);nt.links.new(ma.outputs[0],mx.inputs[0]);nt.links.new(e.outputs[0],mx.inputs[1]);nt.links.new(t.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],ou.inputs[0])
        for rot,en,an in(((.75,.1,-.7),3.3,.25),((1.0,0,2.4),.9,.6)):
            bpy.ops.object.light_add(type='SUN',rotation=rot);bpy.context.object.data.energy=en;bpy.context.object.data.angle=an
        bpy.ops.object.camera_add();sc.camera=bpy.context.object
    vc,ik=bpy.data.materials['vc'],bpy.data.materials['ink'];sc.cycles.transparent_max_bounces=32
    for o in[o for o in sc.objects if o.name.startswith('INK')]:bpy.data.objects.remove(o)
    pts=[]
    for o in list(sc.objects):
        if o.type!='MESH':continue
        on=names is None or o.name in names;o.hide_render=not on
        if not on:continue
        o.data.materials.clear();o.data.materials.append(vc);pts+=[o.matrix_world@v.co for v in o.data.vertices]
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.normal_update()
        N=[v.normal.copy() for v in bm.verts]
        for v,q in zip(bm.verts,N):v.co+=q*ink
        bmesh.ops.reverse_faces(bm,faces=bm.faces);me=bpy.data.meshes.new('INKm');bm.to_mesh(me);bm.free();s=bpy.data.objects.new('INK'+o.name,me);s.matrix_world=o.matrix_world;me.materials.append(ik);sc.collection.objects.link(s)
    el,az=math.radians(el),math.radians(az);d=V((sin(az)*cos(el),-cos(az)*cos(el),sin(el)));cam=sc.camera;cam.data.lens=lens;q=(-d).to_track_quat('-Z','Y');cam.rotation_euler=q.to_euler()
    c=sum(pts,V())/len(pts);tn=18/lens;Q=q.to_matrix().transposed()
    # frame it: centre and distance so all of it just fits
    L=[Q@(p-c) for p in pts];cx=(min(p.x for p in L)+max(p.x for p in L))/2;cy=(min(p.y for p in L)+max(p.y for p in L))/2
    D=max(max(abs(p.x-cx),abs(p.y-cy))*fit/tn+p.z for p in L)
    if tgt is not None:c=V(tgt);cx=cy=0;D=dist
    cam.location=c+q@V((cx,cy,D));cam.data.clip_start=.01;sc.render.filepath=path;bpy.ops.render.render(write_still=True)
