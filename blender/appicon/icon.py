"""The app's icon: a tiny planet with the rocket flying round it. /tmp/bl/bin/python icon.py OUT.png [px] [samples] -> the scene on a clear ground; tile.py sets it on its night-sky tile."""
import bpy,bmesh,sys,math,random
from mathutils import Vector as V,Matrix,noise
OUT=sys.argv[1];PX=int(sys.argv[2]) if len(sys.argv)>2 else 512;SM=int(sys.argv[3]) if len(sys.argv)>3 else 32
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(x/12.92 if x<.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
M={}
def mat(h,rough=.35,metal=0,glow=0,coat=.5):
    k=(h,rough,metal,glow)
    if k in M:return M[k]
    m=bpy.data.materials.new(h);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'].inputs;b['Base Color'].default_value=lin(h);b['Roughness'].default_value=rough;b['Metallic'].default_value=metal;b['Coat Weight'].default_value=coat;b['Coat Roughness'].default_value=.12
    if glow:b['Emission Color'].default_value=lin(h);b['Emission Strength'].default_value=glow
    M[k]=m;return m
ink=bpy.data.materials.new('ink');ink.use_nodes=True;t=ink.node_tree;t.nodes.clear();g=t.nodes.new('ShaderNodeNewGeometry');lp=t.nodes.new('ShaderNodeLightPath');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin('#120c26');tr=t.nodes.new('ShaderNodeBsdfTransparent');mx=t.nodes.new('ShaderNodeMixShader');mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';o=t.nodes.new('ShaderNodeOutputMaterial')
t.links.new(g.outputs['Backfacing'],mu.inputs[0]);t.links.new(lp.outputs['Is Camera Ray'],mu.inputs[1]);t.links.new(mu.outputs[0],mx.inputs[0]);t.links.new(tr.outputs[0],mx.inputs[1]);t.links.new(e.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0])
def obj(bm,m,mw=Matrix(),line=.03,smooth=True,mats=None,radial=False):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('m');bm.to_mesh(me)
    for x in(mats or[m]):me.materials.append(x)
    if smooth:me.shade_smooth()
    ob=bpy.data.objects.new('o',me);ob.matrix_world=mw;C.objects.link(ob)
    if line:
        b2=bm.copy();bmesh.ops.remove_doubles(b2,verts=b2.verts,dist=1e-4);b2.normal_update();sc=mw.to_scale()[0]
        for v in b2.verts:v.co+=(v.co.normalized() if radial else v.normal)*line/sc*max(1,min(1 if radial else v.calc_shell_factor(),1.8))
        for f in b2.faces:f.material_index=0
        m2=bpy.data.meshes.new('i');b2.to_mesh(m2);m2.materials.append(ink);h=bpy.data.objects.new('i',m2);h.matrix_world=mw;h.visible_shadow=False;C.objects.link(h);b2.free()
    bm.free();return ob
def lathe(P,n=64):
    bm=bmesh.new();R=[]
    for r,z in P:R.append([bm.verts.new((r*math.cos(a*math.tau/n),r*math.sin(a*math.tau/n),z)) for a in range(n)] if r>1e-5 else [bm.verts.new((0,0,z))])
    for A,B in zip(R,R[1:]):
        for i in range(n):
            q=[A[i%len(A)],A[(i+1)%len(A)],B[(i+1)%len(B)],B[i%len(B)]];q=list(dict.fromkeys(q))
            if len(q)>2:bm.faces.new(q)
    return bm
def torus(R,r,n=64,k=16):
    bm=bmesh.new();G=[[bm.verts.new(((R+r*math.cos(b*math.tau/k))*math.cos(a*math.tau/n),(R+r*math.cos(b*math.tau/k))*math.sin(a*math.tau/n),r*math.sin(b*math.tau/k))) for b in range(k)] for a in range(n)]
    for a in range(n):
        for b in range(k):bm.faces.new((G[a][b],G[(a+1)%n][b],G[(a+1)%n][(b+1)%k],G[a][(b+1)%k]))
    return bm
def ball(r,sub=4):bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r);return bm
def box(x,y,z,bev=.02):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(x,y,z),verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=3,affect='EDGES');return bm
T=Matrix.Translation
# ---- the planet
PC=V((-.22,0,-.34));PR=1.16
bm=ball(PR,8);off=V((3.1,.4,7.7))
def land(d):return noise.noise(d*1.25+off)+.45*noise.noise(d*2.9+off)+.07
for v in bm.verts:
    d=v.co.normalized();h=land(d);s=max(0,min(1,(h+.0)/.07));s=s*s*(3-2*s);v.co=d*(PR+.075*s)
for f in bm.faces:
    h=land(f.calc_center_median().normalized());f.material_index=0 if h<.012 else 1 if h<.07 else 2 if h<.34 else 3
obj(bm,None,T(PC),.045,mats=[mat('#1fa9e8',.12),mat('#ffe08a',.6,coat=0),mat('#5fd046',.55,coat=.15),mat('#37a83a',.6,coat=.1)],radial=True)
def on(ax,ay,h=0):  # a spot on the planet: angle round the rim (0 = up, right positive), ay toward the camera; matrix with z up from the ground
    d=V((math.sin(ax)*math.cos(ay),-math.sin(ay),math.cos(ax)*math.cos(ay)));return T(PC+d*(PR+.06+h))@d.to_track_quat('Z','Y').to_matrix().to_4x4()
def tree(ax,ay,s,pine=True):
    B=on(ax,ay)@Matrix.Scale(s,4);obj(lathe([(0,-.1),(.05,-.1),(.04,.2),(0,.2)],16),mat('#8a4f2a',.7,coat=0),B,.028)
    if pine:
        for z,r in((.12,.21),(.27,.165),(.41,.11)):obj(lathe([(0,z),(r*.93,z),(r,z+.025),(r*.55,z+.13),(.02,z+.26),(0,z+.265)],24),mat('#1f9a4c',.5,coat=.2),B,.028)
    else:
        for p,r in(((0,0,.32),.19),((.13,0,.25),.13),((-.13,0,.26),.13)):obj(ball(r,3),mat('#ff7eb6',.5,coat=.2),B@T(p),.028)
tree(-1.04,.2,.92);tree(-.70,.05,1.0,False);tree(-.56,.6,.8);tree(-.30,-.25,.9);tree(.62,-.1,.95);tree(.88,.1,.8,False)
H=on(.05,.18)@Matrix.Rotation(.5,4,'Z')@Matrix.Scale(1.3,4)
obj(box(.3,.26,.28),mat('#fff3d6',.5),H@T((0,0,.1)),.028)
rb=bmesh.new();vs=[rb.verts.new(p) for p in((-.21,-.19,.22),(.21,-.19,.22),(.21,.19,.22),(-.21,.19,.22),(-.21,0,.44),(.21,0,.44))]
for f in((0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)):rb.faces.new([vs[i] for i in f])
bmesh.ops.bevel(rb,geom=rb.edges[:],offset=.018,segments=3,affect='EDGES');obj(rb,mat('#f2413a',.35),H,.028)
obj(box(.07,.07,.2,.01),mat('#c9674a',.6),H@T((.1,.06,.4)),.024);obj(box(.085,.03,.15,.01),mat('#7a4426',.5),H@T((-.06,-.135,.045)),0);obj(box(.09,.03,.09,.01),mat('#ffd34d',.3,glow=2.2),H@T((.075,-.135,.12)),0)
# ---- the rocket: its own z is ahead; at the end of the orbit
A=1.72;B=.34;TI=math.radians(40)  # the orbit: half axes, tilt on the picture
def orb(a):  # a 0..: a point of the orbit, in front of the planet for sin<0
    x=A*math.cos(a);d=A*math.sin(a);z=B*math.sin(a);return PC+V((x*math.cos(TI)-z*math.sin(TI),d,x*math.sin(TI)+z*math.cos(TI)))
ax=V((.72,-.16,.70)).normalized();RS=.92;A0=-97;RP=orb(math.radians(A0))+ax*1.86*RS;RP.y=-2.4
x_=V((0,-1,0)).cross(ax).normalized();y_=ax.cross(x_).normalized();RM=T(RP)@Matrix((x_,y_,ax)).transposed().to_4x4()@Matrix.Scale(RS,4)
if (RM.to_3x3()@V((0,0,1))).dot(ax)<0:raise SystemExit('turned')
fr=V((0,-1,0)) if (RM.to_3x3()@V((0,-1,0))).y<0 else V((0,1,0));sg=fr.y
def rad(z):  # the body's radius at height z
    P=[(-.78,.30),(-.55,.42),(-.2,.52),(.15,.53),(.45,.46),(.72,.33),(.95,.17),(1.08,.05)]
    for(a,r),(b,q) in zip(P,P[1:]):
        if a<=z<=b:
            u=(z-a)/(b-a);u2=u*u*(3-2*u);return r+(q-r)*(u*.55+u2*.45)
    return P[0][1] if z<-.78 else .05
def part(a,b,m,grow=0,line=.04):
    n=22;P=[(0,a)]+[(rad(a+(b-a)*i/n)+grow,a+(b-a)*i/n) for i in range(n+1)]+[(0,b)];return obj(lathe(P,80),m,RM,line)
part(-.78,.52,mat('#fbf6ea',.22));part(.50,1.07,mat('#ef2f2c',.2));part(-.50,-.28,mat('#ef2f2c',.2),.012,0)
gold=mat('#ffbf2e',.2,.65)
for z,r in((.51,.045),(-.77,.05)):obj(torus(rad(z),r),gold,RM@T((0,0,z)),.026)
obj(lathe([(0,1.05),(.022,1.05),(.018,1.25),(0,1.25)],16),gold,RM,.026);obj(ball(.065,3),gold,RM@T((0,0,1.29)),.03)
W=RM@T((0,sg*.50,.13))@Matrix.Rotation(math.pi/2*(1 if sg<0 else -1),4,'X')
obj(torus(.235,.062),gold,W,.028);obj(lathe([(.235,0),(.2,.05),(.12,.085),(0,.1)],48),mat('#1c7fe0',.04,coat=1),W,0)
for i in range(10):
    a=i*math.tau/10;obj(ball(.02,2),mat('#fff2c0',.3,.4),W@T((.235*math.cos(a),.235*math.sin(a),.06)),0)
obj(lathe([(0,-.98),(.31,-1.0),(.33,-.97),(.24,-.8),(0,-.8)],48),mat('#6b7390',.3,.7),RM,.035)
for k in range(3):
    a=k*math.tau/3+(math.pi/2 if sg>0 else -math.pi/2)+math.pi/3*0
    P=[(.36,.02),(.60,-.16),(.80,-.52),(.90,-1.02),(.86,-1.10),(.66,-.88),(.36,-.66)];fb=bmesh.new()
    n=9;Q=[]
    for i in range(len(P)):  # rounded outline (Catmull-Rom)
        p0,p1,p2,p3=[V(P[(i+j)%len(P)]) for j in(-1,0,1,2)]
        for s in range(n):
            u=s/n;Q.append(.5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u))
    lo=[fb.verts.new((q.x,-.05,q.y)) for q in Q];hi=[fb.verts.new((q.x,.05,q.y)) for q in Q];fb.faces.new(lo);fb.faces.new(hi[::-1])
    for i in range(len(Q)):fb.faces.new((lo[i],hi[i],hi[(i+1)%len(Q)],lo[(i+1)%len(Q)]))
    bmesh.ops.bevel(fb,geom=[e for e in fb.edges if len({round(v.co.y,3) for v in e.verts})==1],offset=.022,segments=3,affect='EDGES')
    obj(fb,mat('#ef2f2c',.22),RM@Matrix.Rotation(a+math.pi/2+.0,4,'Z'),.04)
for f,h,gl,sh,ln in((1,'#ff7a18',1.7,0,.04),(.68,'#ffc527',2.2,-.04,0),(.38,'#fff8dc',2.6,-.08,0)):
    L=1.0*f+.05;P=[(0,-.95)]+[(.29*f*(math.sin(math.pi*min(1,.36+.64*u))**.8)*(1),-.97-L*u) for u in [i/20 for i in range(20)]]+[(0,-.97-L)]
    obj(lathe(P,40),mat(h,.5,glow=gl,coat=0),RM@T((0,sg*(-sh)*5.5,0)),ln)
# ---- its orbit: a glowing ribbon that gets thin behind the planet and thick up to the flame
tail=RM@V((0,0,-1.7));N=120;K=14;pts=[]
a0=math.radians(A0+3);a1=math.radians(A0-290)
for i in range(N+1):
    u=i/N;a=a1+(a0-a1)*u;pts.append((orb(a),.008+.075*u**1.5))
def tube(P):
    bm=bmesh.new();R=[]
    for i,(p,r) in enumerate(P):
        d=(P[min(i+1,len(P)-1)][0]-P[max(i-1,0)][0]).normalized();s=d.cross(V((0,1,0))).normalized();q=d.cross(s);R.append([bm.verts.new(p+(s*math.cos(k*math.tau/K)+q*math.sin(k*math.tau/K))*r) for k in range(K)])
    for X,Y in zip(R,R[1:]):
        for k in range(K):bm.faces.new((X[k],X[(k+1)%K],Y[(k+1)%K],Y[k]))
    bm.faces.new(R[0]);bm.faces.new(R[-1]);return bm
obj(tube(pts),mat('#19f0ff',.3,glow=1.25),Matrix(),.032)
for c in(((1.02,-1.5,-1.02),1.0),):
    cl=[((0,0,0),.19),((.2,.02,-.03),.14),((-.2,.02,-.04),.13),((.08,-.06,.1),.13)]
    for p,q in cl:obj(ball(q,4),mat('#ffffff',.6,glow=.12,coat=0),T(c[0])@Matrix.Scale(c[1],4)@T(p),.03)
# ---- light and camera
def lamp(p,e,s,c,to=(0,0,0)):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler();C.objects.link(o)
lamp((-3.5,-6,5.5),620,3,(1,.95,.86));lamp((5,-3,-2),210,3,(.62,.45,1));lamp((1.5,4,4),420,3,(.45,.8,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.36,.42,.75,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=4.2;cam=bpy.data.objects.new('c',cd);cam.location=(0,-12,0);cam.rotation_euler=(math.pi/2,0,0);C.objects.link(cam);S.camera=cam
S.render.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.transparent_max_bounces=32;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=PX;S.view_settings.view_transform='Standard';S.render.image_settings.color_mode='RGBA';S.render.filepath=OUT;bpy.ops.render.render(write_still=True)
