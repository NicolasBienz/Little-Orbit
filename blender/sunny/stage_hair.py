# stage 3: head, face and hair
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from head import *;from hair import *;from render import *
h,rings,surf=build_head();teeth_and_tongue(surf,rings);eyes(surf);build_hair()
studio(560,40)
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/sh'
shoot(out+'_front.png',(0,-2.5,.15),(0,0,.06),75)
shoot(out+'_34.png',(1.45,-2.0,.35),(0,0,.06),75)
shoot(out+'_side.png',(2.5,-.1,.15),(0,0,.06),75)
shoot(out+'_back.png',(-1.4,2.0,.4),(0,0,.06),75)
