# Guy, whole: the user's head (untouched, placed where the game puts it) on the new body, standing in the game's pose.
# Studio renders from the front, three-quarter, side and back.  Run: python stage_full.py -- /tmp/gb  (head: /tmp/guy_game.glb)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
from body import *
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sunny'));from render import *
HEAD=os.environ.get('GUY_HEAD','/tmp/guy_game.glb')
bpy.ops.import_scene.gltf(filepath=HEAD)
for o in bpy.data.objects:
    if o.type=='MESH':o.location.z+=1.24
def move(objs,off):
    for o in objs:o.location+=Vector(off)
T,on=build_torso();move(T,(0,0,.7));move(build_jacket(on),(0,0,.7));move(build_shorts(),(0,0,.7))
for s in(1,-1):
    g=build_glove()
    for o in g:o.scale.x=s;o.location=(s*.31,-.04,.6)
    for o in build_shoe():o.location=(s*.12,-.02,.17)
    hose('Arm',[(s*.15,0,.84),(s*.26,-.03,.8),(s*.31,-.045,.63)],.038,.028,'GJacket')
    hose('Leg',[(s*.09,0,.36),(s*.105,-.03,.26),(s*.11,-.02,.17)],.032,.028,'GSock')
studio(640,40,floor=0,lift=.9,scale=1.7)
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/gb'
shoot(out+'_front.png',(0,-4.4,1.0),(0,0,.84),58)
shoot(out+'_34.png',(2.7,-3.4,1.25),(0,0,.84),58)
shoot(out+'_side.png',(4.4,-.2,1.0),(0,0,.84),58)
shoot(out+'_back.png',(-2.4,3.6,1.2),(0,0,.84),58)

if os.environ.get('CLOSE'):
    shoot(out+'_torso.png',(.9,-1.5,1.0),(0,0,.78),60)
    shoot(out+'_feet.png',(.6,-1.1,.35),(0,-.05,.1),55)
    shoot(out+'_hand.png',(.9,-.7,.7),(.36,-.04,.55),60)
    shoot(out+'_backc.png',(-.8,1.4,1.0),(0,0,.75),60)
