"""The finger-gun glove for the water shot: /tmp/bl/bin/python prep.py -- out.glb
From models/hands/finger_gun.glb (split from the user's nine-hands sheet): the meshes joined into one called 'FingerGun',
cut down to about 6000 triangles, no texture or UVs (the game draws it in flat glove white with an ink outline).
Prints the bounds, the tip of the barrel fingers and the thumb's top, which the game uses to aim it"""
import bpy,sys,os
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/fingergun.glb'
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE,'..','..','models','hands','finger_gun.glb'))
ms=[o for o in bpy.context.scene.objects if o.type=='MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in ms:o.select_set(True)
bpy.context.view_layer.objects.active=ms[0]
if len(ms)>1:bpy.ops.object.join()
ob=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
ob.name=ob.data.name='FingerGun'
n=sum(len(p.vertices)-2 for p in ob.data.polygons);print('tris before',n)
d=ob.modifiers.new('d','DECIMATE');d.ratio=min(1,6000/n);bpy.ops.object.modifier_apply(modifier='d')
for p in ob.data.polygons:p.use_smooth=True
while ob.data.uv_layers:ob.data.uv_layers.remove(ob.data.uv_layers[0])
ob.data.materials.clear()
vs=[ob.matrix_world@v.co for v in ob.data.vertices];c=sum(vs,Vector())/len(vs)
mn=Vector([min(v[i] for v in vs) for i in range(3)]);mx=Vector([max(v[i] for v in vs) for i in range(3)])
print('tris',sum(len(p.vertices)-2 for p in ob.data.polygons),'centroid',tuple(round(x,4) for x in c),'min',tuple(round(x,4) for x in mn),'max',tuple(round(x,4) for x in mx))
for ax,nm in((0,'x'),(1,'y'),(2,'z')):
    lo=min(vs,key=lambda v:v[ax]);hi=max(vs,key=lambda v:v[ax]);print(nm,'lo',tuple(round(x,4) for x in lo),'hi',tuple(round(x,4) for x in hi))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=False,export_materials='NONE',export_texcoords=False)
