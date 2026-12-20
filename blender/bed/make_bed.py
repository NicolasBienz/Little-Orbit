"""The wooden bed, in the farm table's style: /tmp/bl/bin/python make_bed.py -- out.glb [preview.jpg]
A headboard (thick posts with round knobs, an arched top rail, spindles, a lower rail), a lower footboard (posts, arched
rail, two planks), side rails, and on it a puffy mattress, a blanket with a turned-down fold that hangs over the sides,
and a squashy pillow. The blanket and pillow are cloth simulations (see cloth() below): the blanket is a sheet dropped
onto the mattress, so it drapes over the sides and wrinkles where it bends, and the white top sheet is turned down over
its top edge (part of the 'Mattress' mesh, which the game paints white);
the pillow is a quilted box blown up by air pressure (gravity off), so it puffs out with pinched seams and corners, then
gets a dent where the head goes and settles flat underneath. About 1.08 x 1.8 m, mattress top .52 m. The head is at Blender +Y (the game's -z).
Meshes: 'BedWood' (wood texture, blender/woodkit.py), 'Mattress', 'Blanket', 'Pillow' (the game paints these;
the blanket takes the colour chosen for the bed)"""
import sys,os,math,random;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
import woodkit as K
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/bed.glb';PREV=argv[1] if len(argv)>1 else None
random.seed(9);W=K.start();P=[]
X,HY,FY=.5,.86,-.86
# headboard
for sx in(-1,1):
    P.append(K.wood(W,'HeadPost',(.085,.085,1.04),.012,'z',.5+.2*(sx>0),end=sx>0,taper=(.92,1.0),loc=(sx*X,HY,.52)))
    P.append(K.ball(W,'Knob',.062,(sx*X,HY,1.07)))
P.append(K.wood(W,'HeadTop',(.94,.065,.15),.014,'x',.8,arch=.06,loc=(0,HY,.9)))
P.append(K.wood(W,'HeadLow',(.94,.055,.1),.012,'x',.55,loc=(0,HY,.44)))
for k,x in enumerate((-.3,-.1,.1,.3)):P.append(K.wood(W,'Spindle',(.065,.04,.42),.01,'z',.45+.12*k,loc=(x,HY,.68),taper=(.9,.9)))
# footboard
for sx in(-1,1):
    P.append(K.wood(W,'FootPost',(.085,.085,.7),.012,'z',.6+.15*(sx>0),end=sx<0,taper=(.92,1.0),loc=(sx*X,FY,.35)))
    P.append(K.ball(W,'Knob',.058,(sx*X,FY,.73)))
P.append(K.wood(W,'FootTop',(.94,.06,.12),.013,'x',.7,arch=.04,loc=(0,FY,.6)))
for k,z in enumerate((.45,.31)):P.append(K.wood(W,'FootPlank',(.92,.04,.12),.011,'x',.5+.22*k,end=k,loc=(0,FY+random.uniform(-.004,.004),z)))
# side rails, with a peg where each meets a post
for sx in(-1,1):
    P.append(K.wood(W,'SideRail',(.05,1.66,.17),.012,'y',.62+.15*(sx>0),loc=(sx*X,0,.3)))
    for y in(HY-.09,FY+.09):
        pg=K.peg(W,(sx*(X+.026),y,.3),.016);pg.rotation_euler=(0,math.pi/2,0);P.append(pg)
wood=K.join(P,'BedWood')
WHITE=K.plain('Sheet',(.92,.9,.85));BL=K.plain('BlanketCloth',(.6,.12,.12))
mat_=K.soft(WHITE,'Mattress',(.9,1.64,.2),bevel=.06,subsurf=1,loc=(0,0,.42))
import bpy,bmesh
from mathutils import Vector
def evaluated(ob,name):
    """the object as the simulation left it, as a plain mesh"""
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));me.name=name
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.matrix_world=ob.matrix_world.copy();bpy.data.objects.remove(ob);return o
def run(frames):
    sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=frames
    for f in range(1,frames+1):sc.frame_set(f)
def collider(ob,outer=.006):
    c=ob.modifiers.new('col','COLLISION');ob.collision.thickness_outer=outer;ob.collision.cloth_friction=8
# --- the pillow: a quilted box blown up by air pressure
bpy.ops.mesh.primitive_cube_add(size=1);pw=bpy.context.object;pw.name='PillowSim';pw.scale=(.6,.38,.05);bpy.ops.object.transform_apply(scale=True)
m=pw.modifiers.new('s','SUBSURF');m.subdivision_type='SIMPLE';m.levels=4;bpy.ops.object.modifier_apply(modifier='s')
cl=pw.modifiers.new('cloth','CLOTH');S=cl.settings;S.quality=8;S.mass=.15;S.tension_stiffness=12;S.compression_stiffness=12;S.shear_stiffness=6;S.bending_stiffness=.4
S.use_pressure=True;S.uniform_pressure_force=9;S.pressure_factor=1;S.effector_weights.gravity=0;S.use_internal_springs=False
run(22);pw=evaluated(pw,'Pillow')
me=pw.data;zs=[v.co.z for v in me.vertices];z0,z1=min(zs),max(zs)
for v in me.vertices:
    x,y,z=v.co
    # settles flat underneath, a dent in the top middle where a head lay, one end a touch fuller (it's been plumped)
    if z<z0+.35*(z1-z0):z=z0+.35*(z1-z0)-(z0+.35*(z1-z0)-z)*.35
    t=(z-z0)/(z1-z0);d=math.exp(-((x-.04)/.17)**2-((y+.02)/.11)**2);z-=.045*d*max(0,t-.3)
    z+=.012*max(0,x)/.3*t;v.co=(x,y,z)
zs=[v.co.z for v in me.vertices];zb=min(zs)
for v in me.vertices:v.co.z-=zb
for p in me.polygons:p.use_smooth=True
pw.rotation_euler=(math.radians(-14),0,math.radians(2));pw.location=(0,.6,.515)
pw.data.materials.clear();pw.data.materials.append(WHITE)
# --- the blanket: a sheet dropped on the bed from a little above, with a few soft rucks so it lands in natural folds
collider(mat_);collider(wood,.004)
NX,NY,LX,LY,Y0=52,48,1.36,1.2,-.83;TOPY=Y0+LY;BAND=.22
bpy.ops.mesh.primitive_grid_add(x_subdivisions=NX,y_subdivisions=NY,size=1);bl=bpy.context.object;bl.name='BlanketSim';yo=[]
for v in bl.data.vertices:
    x,y=v.co.x*LX,(v.co.y+.5)*LY+Y0;yo.append(y)
    v.co=(x,y,.6+.025*math.sin(x*9+1.3)*math.sin(y*5.5)+.015*math.sin(x*17-y*11))
cl=bl.modifiers.new('cloth','CLOTH');S=cl.settings;S.quality=10;S.mass=.35;S.tension_stiffness=18;S.compression_stiffness=18;S.shear_stiffness=8;S.bending_stiffness=.35;S.air_damping=2
C=cl.collision_settings;C.distance_min=.008;C.use_self_collision=True;C.self_distance_min=.006;C.self_friction=6;C.collision_quality=3
run(60);bl=evaluated(bl,'Blanket')
# the white top sheet turned down over the blanket's top edge: a copy of the blanket's top band, lifted off it along
# its normals so it follows every bump and drape, its top edge curling down over the blanket's edge
bm=bmesh.new();bm.from_mesh(bl.data);bm.normal_update();bm.faces.ensure_lookup_table()
bmesh.ops.delete(bm,geom=[f for f in bm.faces if not all(yo[v.index]>TOPY-BAND for v in f.verts)],context='FACES')
for v in bm.verts:
    k=min(1,(TOPY-yo[v.index])/.03);v.co+=v.normal*(.006+.016*k)   # right at the top edge it tucks down to meet the blanket
me2=bpy.data.meshes.new('SheetFold');bm.to_mesh(me2);bm.free();sf=bpy.data.objects.new('SheetFold',me2);bpy.context.collection.objects.link(sf);sf.matrix_world=bl.matrix_world.copy()
for o,th,r in((bl,.02,.42),(sf,.01,.5)):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    d=o.modifiers.new('d','DECIMATE');d.ratio=r;bpy.ops.object.modifier_apply(modifier='d')
    t=o.modifiers.new('t','SOLIDIFY');t.thickness=th;t.offset=1 if o is sf else -1;t.use_even_offset=True;bpy.ops.object.modifier_apply(modifier='t')
    for p in o.data.polygons:p.use_smooth=True
bl.data.materials.clear();bl.data.materials.append(BL);sf.data.materials.append(WHITE)
for o in(mat_,wood):o.modifiers.remove(o.modifiers['col'])
bpy.context.view_layer.objects.active=pw;d=pw.modifiers.new('d','DECIMATE');d.ratio=.85;bpy.ops.object.modifier_apply(modifier='d')
blanket,pillow=bl,pw;mat_=K.join([mat_,sf],'Mattress',0)
for o in(mat_,pillow,blanket):o.data.uv_layers.new(name='UVMap') if not o.data.uv_layers else None
K.export([wood,mat_,blanket,pillow],OUT,os.path.join(K.HERE,'bed','bed.blend'))
if PREV:K.preview(W,PREV,(2.0,-2.4,1.9),(0,0,.45),lens=42)
if len(argv)>2:
    sc=bpy.context.scene;sc.camera.location=(1.5,-.9,1.25);d=Vector((0,.1,.5))-sc.camera.location;sc.camera.rotation_euler=d.to_track_quat('-Z','Y').to_euler();sc.render.filepath=argv[2];bpy.ops.render.render(write_still=True)
