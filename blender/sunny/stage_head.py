# stage 1-2: the head and face on their own, rendered from the front, three-quarter and side
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from head import *;from render import *
h,rings,surf=build_head();teeth_and_tongue(surf,rings);eyes(surf)
studio(560,40)
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/sunny'
shoot(out+'_front.png',(0,-2.3,.05),(0,0,0),75)
shoot(out+'_34.png',(1.35,-1.85,.25),(0,0,0),75)
shoot(out+'_side.png',(2.3,-.15,.05),(0,0,0),75)
shoot(out+'_mouth.png',(.35,-1.0,-.15),(0,-.2,-.12),85)
