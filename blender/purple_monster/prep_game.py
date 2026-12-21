"""The game copy of the animated monster: /tmp/bl/bin/python prep_game.py -- out.glb
From monster_animated.blend: the mesh cut to about 12k triangles (weights kept), the body texture down to 1024 JPEG,
the tail's colour and normal maps to 512x1024, all seven animations kept."""
import bpy,sys,os
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/monster_game.glb'
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE,'monster_animated.blend'))
ob=bpy.data.objects['PurpleMonster'];arm=bpy.data.objects['MonsterRig']
n=len(ob.data.polygons)
d=ob.modifiers.new('dec','DECIMATE');d.ratio=min(1,13000/n)
bpy.context.view_layer.objects.active=ob
while ob.modifiers[0].name!='dec':bpy.ops.object.modifier_move_up(modifier='dec')
bpy.ops.object.modifier_apply(modifier='dec')
print('polys',n,'->',len(ob.data.polygons))
for im in bpy.data.images:
    if im.size[0]==0:continue
    W,H=im.size;s=1024/max(W,H) if 'Stinger' not in im.name else 1024/max(W,H)
    if s<1:im.scale(max(1,int(W*s)),max(1,int(H*s)))
    if 'Normal' not in im.name:im.file_format='JPEG'
    print('image',im.name,im.size[:])
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_skins=True,export_animations=True,export_animation_mode='ACTIONS',
    export_force_sampling=True,export_image_format='AUTO',export_jpeg_quality=82)
print('wrote',OUT)
