# Builds the lighter game version of Sunny and exports the parts the game puts together, one object per paint colour:
# head (skin), mouth inside, teeth, tongue, hair, each eye's white / pupil / shine / lids, shirt, collar, buttons, shorts,
# one glove and one shoe with its sole. Head parts are centred on the head (the game lifts them .27), body parts on the body
# (lifted .2); glove and shoe in the same frame as the classic ones. Run: python export_game.py -- out.glb
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,bmesh
bpy.ops.wm.read_factory_settings(use_empty=True)
from common import *;GAME[0]=True
from head import *;from hair import *;from body import *
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=name;o.data.name=name;return o
h,rings,surf=build_head()
# split the head into skin and mouth inside
bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=h;h.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
parts=[o for o in bpy.data.objects if o.name.startswith('Head')]
for o in parts:
    (o.__setattr__('name','S_MouthIn') if o.data.materials[0].name=='MouthIn' and len(o.data.materials)==1 else None)
for o in parts:
    used={p.material_index for p in o.data.polygons};nm=o.data.materials[list(used)[0]].name
    o.name='S_MouthIn' if nm=='MouthIn' else 'S_Head'
t,tg=teeth_and_tongue(surf,rings);join(t,'S_Teeth');tg.name='S_Tongue'
E_=eyes(surf)
for i,side in enumerate(('R','L')):
    eye,pu,sh,lt,lb=E_[i*5:i*5+5];eye.name='S_EyeWhite'+side;pu.name='S_Pupil'+side;sh.name='S_Shine'+side;join([lt,lb],'S_Lids'+side)
hs=build_hair();join(hs,'S_Hair')
B=build_body();groups={}
for o in B:
    k='S_Shirt' if o.name.startswith('Shirt') else 'S_Collar' if o.name.startswith('Collar') else 'S_Buttons' if o.name.startswith(('Btn','BigBtn')) else 'S_Shorts'
    groups.setdefault(k,[]).append(o)
for k,v in groups.items():join(v,k)
join(build_glove(),'S_Glove');sh=build_shoe();sh[0].name='S_Shoe';sh[1].name='S_Sole'
for o in bpy.data.objects:
    if o.type=='MESH':o.data.materials.clear()
    print('PART',o.name,len(o.data.polygons))
out=sys.argv[sys.argv.index('--')+1]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_texcoords=False,export_materials='NONE',export_yup=True,export_apply=True)
