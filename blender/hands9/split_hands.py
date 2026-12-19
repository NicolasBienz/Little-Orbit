"""Split the user's sheet of nine cartoon hands (cartoon_hands_source.glb: one mesh, a 3 x 3 grid facing -Y, 1 x 1 m,
z from 0 to 1) into nine models, one per hand, for later animations.
Each loose piece of the mesh goes to the grid cell its centre is in; every hand is moved so the middle of its bounding
box sits at the origin (same facing and size as in the sheet), and saved as models/hands/<name>.glb with the texture
at 2048 px JPEG (plain glTF, no compression, so they open in Blender as well as the game).
Run from this folder: blender-python split_hands.py"""
import bpy,os,bmesh
from mathutils import Vector
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(here,'..','..','models','hands')
NAMES=[['open','point','peace'],          # top row, left to right (as seen from the front)
       ['fist','spread','finger_gun'],
       ['grab','thumbs_up','crossed_fingers']]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(here,'cartoon_hands_source.glb'))
src=[o for o in bpy.data.objects if o.type=='MESH'][0]
for im in bpy.data.images:
    if im.size[0]>2048:im.scale(2048,2048)
bpy.context.view_layer.objects.active=src;src.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
parts=[o for o in bpy.data.objects if o.type=='MESH']
cells={}
for o in parts:
    c=sum((o.matrix_world@v.co for v in o.data.vertices),Vector())/max(1,len(o.data.vertices))
    col=min(2,max(0,int((c.x+.5)*3)));row=min(2,max(0,int((1-c.z)*3)))   # row 0 at the top
    cells.setdefault((row,col),[]).append(o)
print('pieces',len(parts),'cells',{k:len(v) for k,v in sorted(cells.items())})
for (row,col),objs in sorted(cells.items()):
    name=NAMES[row][col]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1:bpy.ops.object.join()
    h=bpy.context.view_layer.objects.active;h.name=name;h.data.name=name
    bb=[h.matrix_world@Vector(c) for c in h.bound_box];ctr=sum(bb,Vector())/8
    h.data.transform(__import__('mathutils').Matrix.Translation(-ctr));h.location=(0,0,0)
    bpy.ops.object.select_all(action='DESELECT');h.select_set(True);bpy.context.view_layer.objects.active=h
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,name+'.glb'),export_format='GLB',use_selection=True,export_image_format='JPEG',export_jpeg_quality=90)
    dims=tuple(round(d,3) for d in h.dimensions);print(name,'verts',len(h.data.vertices),'size',dims)
    h.hide_set(True)
