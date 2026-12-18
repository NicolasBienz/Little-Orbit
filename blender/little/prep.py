"""Prepare the user's character Little (little_source.glb) for the game: shrink the 4096 texture to 1024, store it as JPEG, name
the mesh. The model is 1 unit tall, feet at 0, facing -Y (the game's +Z). Run: blender-python prep.py -- out.glb"""
import bpy,sys,os
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(here,'little_source.glb'))
o=[o for o in bpy.data.objects if o.type=='MESH'][0];o.name='Little';o.data.name='Little'
for im in bpy.data.images:
    if im.size[0]>1024:im.scale(1024,1024);im.pack()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85)
