"""One of the user's nine sheet gloves made ready for the first-person view: /tmp/bl/bin/python prep_glove.py -- NAME out.glb
From models/hands/NAME.glb (split from the user's sheet): joined into one mesh named NAME, cut down to about 6000 triangles,
no texture or UVs (the game draws gloves flat white with an ink outline). Prints the bounds so the game can place it."""
import bpy,sys,os
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];NAME,OUT=a[0],a[1]
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE,'..','..','models','hands',NAME+'.glb'))
ms=[o for o in bpy.context.scene.objects if o.type=='MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in ms:o.select_set(True)
bpy.context.view_layer.objects.active=ms[0]
if len(ms)>1:bpy.ops.object.join()
ob=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
ob.name=ob.data.name=NAME
n=sum(len(p.vertices)-2 for p in ob.data.polygons)
d=ob.modifiers.new('d','DECIMATE');d.ratio=min(1,6000/n);bpy.ops.object.modifier_apply(modifier='d')
for p in ob.data.polygons:p.use_smooth=True
while ob.data.uv_layers:ob.data.uv_layers.remove(ob.data.uv_layers[0])
ob.data.materials.clear()
vs=[ob.matrix_world@v.co for v in ob.data.vertices]
mn=Vector([min(v[i] for v in vs) for i in range(3)]);mx=Vector([max(v[i] for v in vs) for i in range(3)])
print(NAME,'tris',sum(len(p.vertices)-2 for p in ob.data.polygons),'min',tuple(round(x,4) for x in mn),'max',tuple(round(x,4) for x in mx))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=False,export_materials='NONE',export_texcoords=False)
