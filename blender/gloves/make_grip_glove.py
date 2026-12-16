# A 1930s cartoon glove gripping a tool handle, for the first-person hands. Fat, smooth fingers (three and a thumb) curled
# round the handle, a rounded back of the hand with the classic three stitch lines, a flared rolled cuff. In the game it gets
# flat cartoon shading and a thick ink outline, like everything else in the world.
# Frame (Blender, Z up): the handle runs along Z through the origin (radius HR, the tools' haft at the grip); the forearm
# comes in along -X; the back of the hand faces -Y. Glove parts: GripGlove (white), GripCuff (white), GripLines (ink).
# Run: python make_grip_glove.py -- out.glb
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sunny'))
import bpy,bmesh,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
from common import *
HR=.02                     # handle radius at the grip
FR=.029                    # finger radius: big, fat cartoon fingers
def mball(name,elems,res=.0035,voxel=.0022,ratio=.35):
    mb=bpy.data.metaballs.new(name);mb.resolution=res;mb.render_resolution=res;mb.threshold=.6
    o=bpy.data.objects.new(name,mb);col().objects.link(o)
    for c,r,st,*rest in elems:
        e=mb.elements.new();e.co=Vector(c);e.radius=r;e.stiffness=st
        if rest:e.type='ELLIPSOID';e.size_x,e.size_y,e.size_z=rest[0]
    bpy.context.view_layer.update();bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.convert(target='MESH');m=bpy.context.view_layer.objects.active;m.name=name
    r=m.modifiers.new('rm','REMESH');r.mode='VOXEL';r.voxel_size=voxel;r.use_smooth_shade=True
    s=m.modifiers.new('sm','CORRECTIVE_SMOOTH');s.factor=.7;s.iterations=10;s.use_only_smooth=True
    d=m.modifiers.new('d','DECIMATE');d.ratio=ratio
    apply_mods(m);shade_smooth(m);m.data.materials.clear();return m
def tube(name,pts,r,cyc=False):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=2;cu.resolution_u=6;cu.use_fill_caps=not cyc
    sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1);sp.use_cyclic_u=cyc
    for bp,p in zip(sp.bezier_points,pts):bp.co=p;bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu);col().objects.link(o);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.convert(target='MESH');o=bpy.context.view_layer.objects.active;shade_smooth(o);return o
# Each finger, the thumb and the hand are separate shapes (not blended into one), so the game's ink outline draws a line
# wherever one overlaps another: the drawn separations between the fingers of a cartoon glove
parts=[]
RR=HR+FR*.82
# the hand and the thumb are ONE soft shape (blended): a big rounded mitt behind the handle, with the thumb as a rounded
# lobe of it lying along the handle on the near side. One curved ink line (below) marks where the thumb is
hand=[((-.08,-.022,0),.095,2.0,(1.0,.66,.95)),((-.045,-.03,0),.075,2.0,(.7,.66,1.0))]
for j in range(6):
    t=j/5;th=math.radians(-150+12*t);r=RR+FR*.1
    hand.append(((r*math.cos(th)-.02*(1-t),r*math.sin(th)-.006,.05+.06*t),FR*(1.15-.15*t),1.6))
parts.append(mball('GripPalm',hand))
# three fat fingers coming over the front of the handle (the side you see) from the hand, ending at its middle:
# they don't wrap all the way round. Each its own shape, so ink lines separate them
for k,z in enumerate((.052,-.004,-.06)):
    el=[];a0,a1=math.radians(-172),math.radians(-88 if k==1 else -95)
    for j in range(10):
        t=j/9;th=a0+(a1-a0)*t;r=RR*(1+.04*math.sin(math.pi*t))
        el.append(((r*math.cos(th),r*math.sin(th),z),FR*(1.05-.05*t),3.0))
    parts.append(mball('GripFinger%d'%k,el,ratio=.5))
glove=parts[0]
# the cuff: a flared, rolled cone round the wrist, opening back along the forearm (-X)
bm=bmesh.new();prof=[(.05,-.125),(.056,-.135),(.062,-.148),(.063,-.158),(.058,-.166),(.05,-.162),(.046,-.148),(.045,-.13)];N=40;rings=[]
for r,x in prof:rings.append([bm.verts.new((x,math.cos(2*math.pi*i/N)*r*.92-.006,math.sin(2*math.pi*i/N)*r)) for i in range(N)])
for a,b in zip(rings,rings[1:]):
    for i in range(N):bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]))
for i in range(N):bm.faces.new((rings[-1][i],rings[-1][(i+1)%N],rings[0][(i+1)%N],rings[0][i]))
cuff=obj_from_bm(bm,'GripCuff');shade_smooth(cuff);sub(cuff,1)
from mathutils.bvhtree import BVHTree
pb=BVHTree.FromObject(parts[0],bpy.context.evaluated_depsgraph_get());pts=[]
for j in range(9):
    t=j/8;th=math.radians(-128-36*t);z=.098-.06*t-.012*math.sin(math.pi*t)
    o_=Vector((.4*math.cos(th),.4*math.sin(th),z));h=pb.ray_cast(o_,(Vector((0,0,z))-o_).normalized())
    if h[0] is not None:pts.append(h[0]+h[1]*.002)
if len(pts)>2:
    tl=tube('ThumbLine',pts,.0032);tl.name='GripLines';tl.data.name='GripLines'
for o in bpy.data.objects:print('PART',o.name,len(o.data.polygons))
if '--' in sys.argv:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index('--')+1],export_format='GLB',use_selection=True,export_texcoords=False,export_materials='NONE',export_yup=True)
