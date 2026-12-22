"""The Cool Ass Monkey's new look: the user's clothed monkey (monkey_clothes_source.glb, a Tripo model: baggy trousers,
a red bandana, hands in his pockets, bare feet). One mesh, 1 unit tall, feet at 0, facing -Y (the game's +Z), no
skeleton: the game walks him in the vertex shader (src/js/12n-monkey.js).
This shrinks the 4096 texture to 1024 JPEG, cuts the 55k triangles down to about 18k and names the mesh 'Monkey'.
Run: /tmp/bl/bin/python prep.py -- out.glb, then node ../monkey/pack.mjs out.glb ../../models/monkey.glb"""
import bpy,sys,os
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/monkey2.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(here,'monkey_clothes_source.glb'))
o=[o for o in bpy.data.objects if o.type=='MESH'][0];o.name='Monkey';o.data.name='Monkey'
bpy.context.view_layer.objects.active=o;o.select_set(True)
n=sum(len(p.vertices)-2 for p in o.data.polygons)
d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,18000/n);bpy.ops.object.modifier_apply(modifier='d')
for p in o.data.polygons:p.use_smooth=True
print('tris',n,'->',sum(len(p.vertices)-2 for p in o.data.polygons))
for im in bpy.data.images:
    if im.size[0]>1024:im.scale(1024,1024);im.pack()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85)
