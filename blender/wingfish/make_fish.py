"""The winged alien fish, cartoon version: /tmp/bl/bin/python make_fish.py -- out.glb [preview.png]
Same idea as before (a fish with dragon-like bat wings that swims and glides), drawn as a cartoon: a chubby round body
that tapers into a frilly tail fin, a cream belly, a big toothy grin, big googly eyes, soft rounded spines on its back,
little fins underneath, and two chunky bat wings: dark finger struts with cream claw tips and a scalloped membrane.
Blender frame: head towards -Y, tail +Y, Z up, wings out along X. Same size and parts as the old model, so the game's
swimming and flapping work unchanged:
  Body  (body, spines, mouth; vertex colours: saturated red = the fish's colour, cream and dark parts stay as they are)
  Eyes  (white with black pupils and a shine)
  Fins  (tail, back and belly fins; recoloured with the wing colour)
  WingR / WingL (membrane and struts; the game flaps everything with |x| > 0)"""
import bpy,bmesh,math,sys,os
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/wingfish.glb';PREV=argv[1] if len(argv)>1 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
RED=(.5,.025,.03,1);CREAM=(.96,.88,.74,1);DARK=(.1,.06,.07,1);WHITE=(1,1,1,1);BLACK=(.02,.02,.025,1);MOUTH=(.16,.04,.05,1);TEETH=(.98,.97,.92,1)
def obj_from_bm(bm,name):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def paint(o,fn):
    me=o.data;ca=me.color_attributes.get('Color') or me.color_attributes.new('Color','FLOAT_COLOR','POINT')
    for i,v in enumerate(me.vertices):ca.data[i].color=fn(v.co,v.normal)
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def subsurf(o,n=2):
    bpy.context.view_layer.objects.active=o;o.select_set(True);m=o.modifiers.new('s','SUBSURF');m.levels=n;bpy.ops.object.modifier_apply(modifier='s');o.select_set(False)
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for x in objs:x.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name=o.data.name=name;return o

# ---- body: a round, chubby head end tapering into the tail; cream belly, grin with teeth
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=18,radius=1)
for v in bm.verts:
    x,y,z=v.co
    y=y*.3                                   # length .6
    t=max(0,y)/.3                            # 0 at the middle, 1 at the tail end
    k=1-.72*t**1.3                           # tapering to the tail
    hx=.135*(1+.08*max(0,-y)/.3);hz=.135
    v.co=Vector((x*hx*k,y-.02,z*hz*k+.03*(1-k)))
o=obj_from_bm(bm,'Body');subsurf(o,1);smooth(o)
def body_col(c,n):
    x,y,z=c
    # the grin: a smiling arc across the front, under the eyes; teeth along its top edge
    if z<-.03+.2*max(0,y):return CREAM                 # belly
    return RED
paint(o,body_col);body=o
# soft rounded spines along the back
sp=[]
for i,(y,h) in enumerate([(-.12,.07),(-.04,.085),(.04,.08),(.12,.065),(.19,.045)]):
    bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=.032,radius2=.004,depth=h,location=(0,y,.115-.25*max(0,y)+h/2-.01));c=bpy.context.object
    c.rotation_euler=(math.radians(-25),0,0);bpy.ops.object.transform_apply(rotation=True,location=True,scale=True);subsurf(c,1);smooth(c);paint(c,lambda co,n:CREAM);sp.append(c)
# the grin: a dark smiling arc across the front of the face, two little teeth hanging from it
import bmesh as _b
mo=[];N=24
for i in range(N+1):
    u=-1+2*i/N;x=u*.085
    # follow the body's front surface: find its y at this x and height
    z=-.035+1.5*x*x
    mo.append(Vector((x,0,z)))
def surf_y(x,z):
    # cast along +Y onto the body to sit the grin on its skin
    from mathutils.bvhtree import BVHTree
    return None
from mathutils.bvhtree import BVHTree
dg=bpy.context.evaluated_depsgraph_get();bvh=BVHTree.FromObject(body,dg)
pts=[]
for p in mo:
    hit=bvh.ray_cast(Vector((p.x,-1,p.z)),Vector((0,1,0)))
    if hit[0]:pts.append(hit[0]+Vector((0,-.004,0)))
cu=bpy.data.curves.new('grin','CURVE');cu.dimensions='3D';sp_=cu.splines.new('POLY');sp_.points.add(len(pts)-1)
for i,q in enumerate(pts):sp_.points[i].co=(q.x,q.y,q.z,1)
cu.bevel_depth=.011;cu.bevel_resolution=3;cu.use_fill_caps=True;g=bpy.data.objects.new('Grin',cu);bpy.context.collection.objects.link(g)
bpy.ops.object.select_all(action='DESELECT');g.select_set(True);bpy.context.view_layer.objects.active=g;bpy.ops.object.convert(target='MESH');g=bpy.context.object;smooth(g);paint(g,lambda co,n:MOUTH)
teeth=[]
for sx in(-1,1):
    i=len(pts)//2+sx*3;q=pts[i]
    bpy.ops.mesh.primitive_cube_add(size=1,location=(q.x,q.y-.004,q.z-.016));t_=bpy.context.object;t_.scale=(.022,.012,.022);bpy.ops.object.transform_apply(scale=True)
    m_=t_.modifiers.new('b','BEVEL');m_.width=.005;m_.segments=2;bpy.ops.object.modifier_apply(modifier='b');smooth(t_);paint(t_,lambda co,n:TEETH);teeth.append(t_)
body=join([body]+sp+[g]+teeth,'Body')

# ---- eyes: big googly eyes with black pupils looking forward and a white shine
ev=[]
for sx in(-1,1):
    ctr=Vector((sx*.068,-.2,.065));look=Vector((sx*.3,-1,.12)).normalized();R_=.058
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=20,radius=R_);e=obj_from_bm(bm,'Eye');e.location=ctr;smooth(e)
    # the pupil: a flattened black ball sitting on the eye, looking forward; a white shine on it
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=1);pu=obj_from_bm(bm,'Pupil');pu.scale=(.028,.028,.012)
    pu.rotation_mode='QUATERNION';pu.rotation_quaternion=look.to_track_quat('Z','Y');pu.location=ctr+look*(R_-.004);smooth(pu)
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=8,radius=.008);sh_=obj_from_bm(bm,'Shine');sh_.location=ctr+(look+Vector((sx*-.18,0,.32))).normalized()*(R_+.006);smooth(sh_)
    for x_ in(e,pu,sh_):
        bpy.ops.object.select_all(action='DESELECT');x_.select_set(True);bpy.context.view_layer.objects.active=x_;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    paint(e,lambda co,n:WHITE);paint(pu,lambda co,n:BLACK);paint(sh_,lambda co,n:WHITE);ev+=[e,pu,sh_]
eyes=join(ev,'Eyes')

# ---- fins: a frilly three-lobed tail fan, a fin under the belly and two little side fins
def fan(pts,thick=.012):
    bm=bmesh.new();vs=[bm.verts.new((x,y,z)) for x,y,z in pts];f=bm.faces.new(vs);bmesh.ops.triangulate(bm,faces=[f])
    bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=2,use_grid_fill=True)
    r=bmesh.ops.extrude_face_region(bm,geom=bm.faces[:]);
    for v in [g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]:v.co.x+=thick
    for v in bm.verts:v.co.x-=thick/2
    return bm
tail=[]
for ang in(-1,0,1):pass
pts=[(0,.2,.02)]
for i in range(19):   # three rounded lobes
    a=-1.05+2.1*i/18;lobe=.18+.06*math.cos(a*3*math.pi/2.1)**2
    pts.append((0,.22+math.cos(a)*lobe+.04,.02+math.sin(a)*lobe*1.1))
pts.append((0,.2,-.02))
t=obj_from_bm(fan(pts),'Tail');subsurf(t,1);smooth(t)
t2=obj_from_bm(fan([(0,-.04,-.1),(0,.06,-.17),(0,.14,-.06)],.01),'Belly');subsurf(t2,1);smooth(t2)
sides=[]
for sx in(-1,1):
    bm=fan([(0,-.1,0),(0,.0,-.09),(0,.06,-.02)],.01);s=obj_from_bm(bm,'Side');s.location=(sx*.12,0,-.04);s.rotation_euler=(0,math.radians(sx*55),0)
    bpy.ops.object.select_all(action='DESELECT');s.select_set(True);bpy.context.view_layer.objects.active=s;bpy.ops.object.transform_apply(location=True,rotation=True);subsurf(s,1);smooth(s);sides.append(s)
fins=join([t,t2]+sides,'Fins')
def fin_col(c,n):
    # a lighter frilly edge, darker ribs fanning out
    r=(c-Vector((0,.2,0))).length
    return (.68,.07,.05,1) if r>.24 else RED
paint(fins,fin_col)

# ---- wings: a chunky bat wing, struts with claw tips, a scalloped membrane between them
ROOT=Vector((.09,-.02,.1));WRIST=Vector((.42,-.12,.16));TIPS=[Vector((.97,-.06,.2)),Vector((.86,.3,.16)),Vector((.58,.49,.13))];BACK=Vector((.1,.2,.09))
def tube(a,b,r0,r1,col):
    d=b-a;L=d.length;bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=r0,radius2=r1,depth=L,location=(a+b)/2);c=bpy.context.object
    c.rotation_euler=d.to_track_quat('Z','Y').to_euler();bpy.ops.object.transform_apply(location=True,rotation=True);smooth(c);paint(c,lambda co,n:col);return c
def claw(p,d):
    bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.022,radius2=0,depth=.07,location=p+d.normalized()*.03);c=bpy.context.object
    c.rotation_euler=d.to_track_quat('Z','Y').to_euler();bpy.ops.object.transform_apply(location=True,rotation=True);subsurf(c,1);smooth(c);paint(c,lambda co,n:CREAM);return c
def wing(sx):
    M=lambda v:Vector((v.x*sx,v.y,v.z))
    parts=[tube(M(ROOT),M(WRIST),.022,.017,DARK)]
    for T in TIPS:parts.append(tube(M(WRIST),M(T),.015,.007,DARK));parts.append(claw(M(T),M(T)-M(WRIST)))
    parts.append(claw(M(WRIST),M(WRIST)-M(ROOT)))
    # the membrane outline: along the arm, out to each finger tip, scalloped (curving in) between them, back to the body
    out=[ROOT,WRIST,TIPS[0]]
    def scallop(a,b,depth):
        res=[];mid=(a+b)/2;inward=(WRIST-mid).normalized()
        for i in range(1,8):
            f=i/8;p=a.lerp(b,f)+inward*depth*math.sin(math.pi*f);res.append(p)
        return res
    out+=scallop(TIPS[0],TIPS[1],.12)+[TIPS[1]]+scallop(TIPS[1],TIPS[2],.1)+[TIPS[2]]+scallop(TIPS[2],BACK,.07)+[BACK]
    bm=bmesh.new();vs=[bm.verts.new(M(p)) for p in out];bm.faces.new(vs if sx>0 else vs[::-1])
    bmesh.ops.triangulate(bm,faces=bm.faces[:]);bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=2,use_grid_fill=True);bmesh.ops.triangulate(bm,faces=bm.faces[:])
    mem=obj_from_bm(bm,'Mem');smooth(mem)
    def mcol(c,n):
        # a slightly lighter band near the scalloped edge
        d=min((Vector((c.x,c.y,c.z))-M(T)).length for T in TIPS)
        return RED if (Vector((abs(c.x),c.y,c.z))-WRIST).length<.38 else (.62,.05,.05,1)
    paint(mem,mcol);parts.append(mem)
    return join(parts,'WingR' if sx>0 else 'WingL')
wr=wing(1);wl=wing(-1)
allo=[body,eyes,fins,wr,wl]
for x in allo:
    x.data.materials.clear();m=bpy.data.materials.new(x.name+'M');m.use_nodes=True;nt=m.node_tree;a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='Color'
    nt.links.new(a.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);x.data.materials.append(m)
print('tris',sum(len(p.vertices)-2 for x in allo for p in x.data.polygons))
bpy.ops.object.select_all(action='DESELECT')
for x in allo:x.select_set(True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'wingfish.blend'))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_materials='EXPORT',export_texcoords=False)
if PREV:
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=32;sc.render.resolution_x,sc.render.resolution_y=900,560
    w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs['Color'].default_value=(.6,.75,.9,1)
    bpy.ops.object.light_add(type='SUN',rotation=(math.radians(40),0,math.radians(30)));bpy.context.object.data.energy=4
    bpy.ops.object.camera_add(location=(1.25,-1.55,.95));cam=bpy.context.object;sc.camera=cam;d=Vector((0,.05,.05))-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.data.lens=40
    sc.render.filepath=PREV;bpy.ops.render.render(write_still=True)
    cam.location=(.05,-1.25,.2);d=Vector((0,0,.05))-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.data.lens=50;sc.render.filepath=PREV.replace('.png','_front.png');bpy.ops.render.render(write_still=True)
