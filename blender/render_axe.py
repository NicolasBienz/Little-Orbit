"""Render the exported axe.glb from several angles (Cycles, CPU) for inspection.
Run: /tmp/bl/bin/python blender/render_axe.py /tmp/axe/axe.glb /tmp/axe/renders [res] [samples]"""
import bpy, sys, os, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
GLB, OUT = args[0], args[1]; RES = int(args[2]) if len(args) > 2 else 520; SAM = int(args[3]) if len(args) > 3 else 24
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SAM; sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = RES; sc.cycles.device = 'CPU'
sc.view_settings.view_transform = 'AgX'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.6, 0.66, 1); bg.inputs[1].default_value = 0.55
def light(name, loc, energy, size=0.4, col=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.size = size; l.color = col
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    d = Vector((0, 0, 0.3)) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
light('key', (0.9, -0.9, 1.2), 60, col=(1, .95, .88)); light('fill', (-1.0, -0.4, 0.4), 18, 1.0, (.8, .88, 1)); light('rim', (-0.4, 1.0, 1.0), 40)
# glTF is Y-up; the importer turns it back to Blender Z-up. Pivot is at the grip, head ~0.36 above.
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
views = {'front': ((0, -0.95, 0.3), (0.03, 0, 0.22), 40), 'back': ((0.1, 0.95, 0.34), (0.03, 0, 0.22), 40),
         'three_q': ((0.55, -0.65, 0.55), (0.03, 0, 0.26), 40), 'binding': ((0.12, -0.32, 0.4), (0.01, 0, 0.355), 40),
         'binding_side': ((-0.3, -0.12, 0.42), (0.0, 0, 0.355), 40), 'edge': ((0.45, 0.05, 0.42), (0.05, 0, 0.36), 40),
         'top': ((0.05, -0.08, 0.85), (0.03, 0, 0.36), 40), 'grip': ((0.25, -0.35, 0.05), (0, 0, 0.02), 40)}
only = os.environ.get('VIEWS')
for name, (loc, tgt, lens) in views.items():
    if only and name not in only.split(','): continue
    cam.location = loc; cam.data.lens = lens; cam.data.clip_start = 0.005
    cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('rendered', name)
