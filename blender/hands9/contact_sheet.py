"""Render the nine split hands (models/hands/*.glb) on a 3 x 3 sheet, front view, to check them: preview.png"""
import bpy,os,math
here=os.path.dirname(os.path.abspath(__file__));d=os.path.join(here,'..','..','models','hands')
NAMES=['open','point','peace','fist','spread','finger_gun','grab','thumbs_up','crossed_fingers']
bpy.ops.wm.read_factory_settings(use_empty=True)
for i,n in enumerate(NAMES):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.join(d,n+'.glb'))
    for o in set(bpy.data.objects)-before:
        if o.parent is None:o.location=((i%3-1)*.4,0,(1-i//3)*.4)
sc=bpy.context.scene;cd=bpy.data.cameras.new('C');cd.type='ORTHO';cd.ortho_scale=1.25;cam=bpy.data.objects.new('C',cd);sc.collection.objects.link(cam);sc.camera=cam
cam.location=(0,-3,0);cam.rotation_euler=(math.radians(90),0,0)
ld=bpy.data.lights.new('S','SUN');ld.energy=3;l=bpy.data.objects.new('S',ld);sc.collection.objects.link(l);l.rotation_euler=(math.radians(60),0,math.radians(20))
sc.world=bpy.data.worlds.new('W');sc.world.color=(.55,.62,.72)
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.render.resolution_x=sc.render.resolution_y=900
sc.render.filepath=os.path.join(here,'preview.png');bpy.ops.render.render(write_still=True)
