"""The farm table, cartoon style: /tmp/bl/bin/python make_table.py -- out.glb [preview.jpg]
Three chunky planks on top (rounded edges, each a hair out of line with the others, gaps between them, a wooden peg
at each end), an apron under the top, four tapered legs splayed slightly outwards and an H-shaped stretcher low down.
Same size as the old one: 1.38 x .81 m, its top at .79 m (TOP_H.table in the game). One mesh, 'Table', one material
with wood.png (wood_tex.py): long grain runs along every part, end grain on its cut ends, the pegs on the dark patch.
The texture is painted near-white so the game can tint it with the wood colour the player picks. The ink line is
added in the game (a back-face shell)."""
import bpy,bmesh,math,os,random,sys
from mathutils import Vector,Matrix
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT=argv[0] if argv else '/tmp/table.glb';PREV=argv[1] if len(argv)>1 else None
HERE=os.path.dirname(os.path.abspath(__file__));random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
img=bpy.data.images.load(os.path.join(HERE,'wood.png'));img.pack()
mat=bpy.data.materials.new('Wood');mat.use_nodes=True;nt=mat.node_tree;bsdf=nt.nodes['Principled BSDF']
tx=nt.nodes.new('ShaderNodeTexImage');tx.image=img;nt.links.new(tx.outputs['Color'],bsdf.inputs['Base Color']);bsdf.inputs['Roughness'].default_value=.8
# UV layout of wood.png
LONG_V=(.375,1.0);M_PER_U=1.45;V_PER_M=.625/.8
END=[(150/1024,1-(640+170)/1024),(534/1024,1-(640+210)/1024)];END_S=.375/.34
PEG=(.875,.175)
def part(name,size,bevel,long_axis,v0,end=0,taper=None):
    """a rounded box, size (x,y,z) metres, centred on 0; taper: (top scale, bottom scale) of the cross-section (legs)"""
    me=bpy.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts:
        v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
        if taper:k=taper[0] if v.co.z>0 else taper[1];v.co.x*=k;v.co.y*=k
    bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=3,profile=.5,affect='EDGES')
    uv=bm.loops.layers.uv.new('UVMap');A='xyz'.index(long_axis)
    for f in bm.faces:
        n=f.normal;a=max(range(3),key=lambda i:abs(n[i]))
        for l in f.loops:
            p=l.vert.co
            if a==A:  # cut end: rings
                o=[i for i in range(3) if i!=A];l[uv].uv=(END[end][0]+p[o[0]]*END_S,END[end][1]+p[o[1]]*END_S)
            else:     # a side: grain along the part
                t=[i for i in range(3) if i!=A and i!=a][0];l[uv].uv=(.5+p[A]/M_PER_U,v0+p[t]*V_PER_M)
    bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);me.materials.append(mat);return ob
def place(ob,loc,rot=(0,0,0)):ob.location=loc;ob.rotation_euler=rot;return ob
parts=[]
# --- top: three planks along x, each nudged a little ---
PW,GAP,TH=.262,.012,.07
for k in range(3):
    y=(k-1)*(PW+GAP);dz=random.uniform(-.003,.003);dx=random.uniform(-.012,.012)
    parts.append(place(part(f'Plank{k}',(1.38,PW,TH),.014,'x',.52+k*.15,end=k%2),(dx,y,.79-TH/2+dz),(random.uniform(-.012,.012),0,random.uniform(-.006,.006))))
# --- apron under the top ---
AZ=.72-.045
for s in(-1,1):
    parts.append(place(part('ApronL',(1.04,.04,.09),.01,'x',.62+.1*(s>0)),(0,s*.29,AZ)))
    parts.append(place(part('ApronS',(.04,.54,.09),.01,'y',.7+.1*(s>0),end=1),(s*.55,0,AZ)))
# --- legs: tapered, splayed outwards a little ---
for sx in(-1,1):
    for sy in(-1,1):
        parts.append(place(part('Leg',(.095,.095,.73),.012,'z',.45+random.uniform(0,.4),end=(sx>0),taper=(1.0,.76)),(sx*.55,sy*.29,.365),(sy*-.05,sx*.05,0)))
# --- H stretcher: one along each end, one down the middle ---
for sx in(-1,1):parts.append(place(part('StretchS',(.05,.56,.055),.01,'y',.5+.2*(sx>0)),(sx*.565,0,.17)))
parts.append(place(part('StretchM',(1.06,.05,.055),.01,'x',.85),(0,0,.17)))
# --- pegs: a dark dowel head at each plank's ends, over the apron ---
for k in range(3):
    for sx in(-1,1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.017,depth=.012,location=(sx*.55,(k-1)*(PW+GAP),.79+.002));pg=bpy.context.object;pg.name='Peg'
        pg.data.materials.append(mat);pg.data.uv_layers.new(name='UVMap')
        for l in pg.data.loops:pg.data.uv_layers['UVMap'].data[l.index].uv=PEG
        parts.append(pg)
# --- one mesh, smooth shading with crisp corners ---
bpy.ops.object.select_all(action='DESELECT')
for p in parts:p.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();ob=bpy.context.object;ob.name='Table';ob.data.name='Table'
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for p in ob.data.polygons:p.use_smooth=True
ob.data.set_sharp_from_angle(angle=math.radians(40))
print('tris',sum(len(p.vertices)-2 for p in ob.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'table.blend'))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_image_format='JPEG',export_jpeg_quality=90,export_materials='EXPORT',export_apply=True)
if PREV:
    # a look in Cycles, tinted the default oak colour (the ink line is the game's: Cycles doesn't draw a back-face shell the same way)
    mix=nt.nodes.new('ShaderNodeMix');mix.data_type='RGBA';mix.blend_type='MULTIPLY';mix.inputs['Factor'].default_value=1
    mix.inputs[7].default_value=tuple((c/255)**2.2 for c in(0x8a,0x5a,0x32))+(1,);nt.links.new(tx.outputs['Color'],mix.inputs[6]);nt.links.new(mix.outputs[2],bsdf.inputs['Base Color'])
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.device='CPU';sc.render.resolution_x=900;sc.render.resolution_y=640
    w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs['Color'].default_value=(.55,.7,.85,1);w.node_tree.nodes['Background'].inputs['Strength'].default_value=1.4
    bpy.ops.mesh.primitive_plane_add(size=8,location=(0,0,0));fl=bpy.context.object;fm=bpy.data.materials.new('F');fm.use_nodes=True;fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.35,.5,.25,1);fl.data.materials.append(fm)
    bpy.ops.object.light_add(type='SUN',rotation=(math.radians(40),math.radians(10),math.radians(35)));bpy.context.object.data.energy=4.5
    bpy.ops.object.camera_add(location=(1.55,-1.7,1.45));cam=bpy.context.object;sc.camera=cam
    d=Vector((0,0,.45))-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.data.lens=40
    sc.render.image_settings.file_format='JPEG';sc.render.filepath=PREV;bpy.ops.render.render(write_still=True)
