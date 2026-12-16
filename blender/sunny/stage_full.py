# stage 4-6: the whole character standing as the game poses him (hips .5 up; body centre .7; head centre 1.24),
# rubber-hose arms and legs, studio renders. Blender Z up, -Y front.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
from head import *;from hair import *;from body import *;from render import *
def move(objs,off):
    for o in objs:
        for v in o.data.vertices:v.co+=Vector(off)
H=[];h,rings,surf=build_head();H.append(h);t,tg=teeth_and_tongue(surf,rings);H+=t+[tg];H+=eyes(surf);H+=build_hair()
move(H,(0,0,1.24))
B=build_body();move(B,(0,0,.7))
for s in(1,-1):
    g=build_glove();
    for o in g:o.scale.x=s
    for o in g:o.location=(s*.31,-.03,.6);o.rotation_euler=(0,0,0)
    sh=build_shoe()
    for o in sh:o.location=(s*.12,-.02,.17)
    hose('Arm',[(s*.19,0,.95),(s*.3,-.04,.8),(s*.31,-.03,.6)])
    hose('Leg',[(s*.09,0,.5),(s*.11,-.04,.34),(s*.12,-.02,.17)],.03)
studio(720,48,floor=0,lift=.9,scale=1.7)
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/sf'
shoot(out+'_front.png',(0,-4.3,1.0),(0,0,.82),60)
shoot(out+'_34.png',(2.6,-3.4,1.25),(0,0,.82),60)
shoot(out+'_side.png',(4.3,-.2,1.0),(0,0,.82),60)
shoot(out+'_face.png',(.9,-2.2,1.35),(0,0,1.22),85)
