# Builds the lighter game version of Guy's body and exports one object per paint colour: body parts centred on the body
# (the game lifts them .2), the glove and the shoe in the game's classic frames. Run: python export_body.py -- out.glb
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from body import *
import common;common.GAME[0]=True
def join(objs,name):
    objs=[o for o in objs if o.type=='MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=name;o.data.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);return o
def group(objs,rules,prefix):
    g={}
    for o in objs:
        mname=o.data.materials[0].name if o.data.materials else 'x'
        g.setdefault(rules.get(mname,mname),[]).append(o)
    return {k:join(v,prefix+k) for k,v in g.items()}
T,on=build_torso();J=build_jacket(on);S=build_shorts()
group(T+J+S,{'GShirt':'Shirt','GCollar':'Collar','GSkin':'Neck','GCord':'Cord','GJacket':'Jacket','GButton':'Buttons','GShorts':'Shorts','GBelt':'Belt','GBuckle':'Buckle'},'G_')
group(build_glove(),{'GGlove':'Glove','GShirt':'GloveCuff'},'G_')
group(build_shoe(),{'GShoe':'Shoe','GCollar':'Laces','GSole':'Sole'},'G_')
for o in bpy.data.objects:
    if o.type=='MESH':o.data.materials.clear();print('PART',o.name,len(o.data.polygons))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index('--')+1],export_format='GLB',use_selection=True,export_texcoords=False,export_materials='NONE',export_yup=True,export_apply=True)
