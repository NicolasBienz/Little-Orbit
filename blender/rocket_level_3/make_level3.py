"""Rocket level 3: the level 2 rocket (models/rocket_level_2.glb) made taller with a second deck, room for two.
/tmp/bl/bin/python make_level3.py -- out.glb [preview.png]
The hull is cut level just above the porthole (z ZC, where it's still a straight tube) and everything above is lifted by
DH, so the tube between grows; the new stretch gets rings every few cm (so the game can cut a second porthole into it,
see rkWindow in src/js/02-models.js) and a red band like the one under the nose, between the two decks. The antenna and
other metal bits above the cut go up with the nose. Same mesh names and vertex colours as level 2 (Hull, Metal, Glass)."""
import bpy,bmesh,sys,math
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/rocket_level_3.glb';PREV=argv[1] if len(argv)>1 else None
ZC,DH=.75,.85
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/home/claude/little-orbit/models/rocket_level_2.glb')
for o in bpy.context.scene.objects:
    if o.type!='MESH':continue
    o.data.transform(o.matrix_world);o.matrix_world=o.matrix_world.Identity(4)
    bm=bmesh.new();bm.from_mesh(o.data)
    if o.name in('Hull','Metal'):
        bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,ZC),plane_no=(0,0,1),dist=1e-5)
        for v in bm.verts:
            if v.co.z>ZC+1e-4:v.co.z+=DH
        if o.name=='Hull':
            z=ZC+.04
            while z<ZC+DH-.01:
                bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,z),plane_no=(0,0,1),dist=1e-5);z+=.04
    bm.to_mesh(o.data);bm.free();o.data.update()
# a red band round the new stretch, between the decks: the colour of the stripe under the nose
h=bpy.data.objects['Hull'];me=h.data;ca=me.color_attributes[0];dom=ca.domain
# the new stretch takes the hull's cream (its faces were stretched from the stripe's edge, so they had turned red), then the band
cream=[0,0,0,0];n=0
for poly in me.polygons:
    for li in poly.loop_indices:
        v=me.vertices[me.loops[li].vertex_index]
        if .6<v.co.z<.7 and abs(v.co.x)>.32:c=ca.data[li].color;cream=[cream[k]+c[k] for k in range(4)];n+=1
cream=tuple(x/max(n,1) for x in cream);red=(.62,.1,.08,1)
B0,B1=ZC+.2,ZC+.3
for poly in me.polygons:
    for li in poly.loop_indices:
        v=me.vertices[me.loops[li].vertex_index]
        if ZC-1e-4<=v.co.z<=ZC+DH+1e-3 and math.hypot(v.co.x,v.co.y)>.38:ca.data[li].color=red if B0-1e-4<=v.co.z<=B1+1e-4 else cream
dom=ca.domain
print('domain',dom,'red',[round(x,3) for x in red])
for o in bpy.context.scene.objects:
    if o.type=='MESH':print(o.name,len(o.data.polygons),round(max((v.co.z for v in o.data.vertices)),3))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_materials='EXPORT')
if PREV:
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=24;sc.render.resolution_x,sc.render.resolution_y=600,760
    w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs['Color'].default_value=(.6,.75,.9,1)
    bpy.ops.object.light_add(type='SUN',rotation=(math.radians(40),0,math.radians(30)));bpy.context.object.data.energy=4
    bpy.ops.object.camera_add(location=(2.9,-4.1,2.5));cam=bpy.context.object;sc.camera=cam;d=Vector((0,0,1.15))-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.data.lens=42
    sc.render.filepath=PREV;bpy.ops.render.render(write_still=True)
