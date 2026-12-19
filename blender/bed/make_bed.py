"""The wooden bed, in the farm table's style: /tmp/bl/bin/python make_bed.py -- out.glb [preview.jpg]
A headboard (thick posts with round knobs, an arched top rail, spindles, a lower rail), a lower footboard (posts, arched
rail, two planks), side rails, and on it a puffy mattress, a blanket with a turned-down fold that hangs over the sides,
and a squashy pillow. About 1.08 x 1.8 m, mattress top .52 m. The head is at Blender +Y (the game's -z).
Meshes: 'BedWood' (wood texture, blender/woodkit.py), 'Mattress', 'Blanket', 'Pillow' (the game paints these;
the blanket takes the colour chosen for the bed)"""
import sys,os,math,random;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
import woodkit as K
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/bed.glb';PREV=argv[1] if len(argv)>1 else None
random.seed(9);W=K.start();P=[]
X,HY,FY=.5,.86,-.86
# headboard
for sx in(-1,1):
    P.append(K.wood(W,'HeadPost',(.085,.085,1.04),.012,'z',.5+.2*(sx>0),end=sx>0,taper=(.92,1.0),loc=(sx*X,HY,.52)))
    P.append(K.ball(W,'Knob',.062,(sx*X,HY,1.07)))
P.append(K.wood(W,'HeadTop',(.94,.065,.15),.014,'x',.8,arch=.06,loc=(0,HY,.9)))
P.append(K.wood(W,'HeadLow',(.94,.055,.1),.012,'x',.55,loc=(0,HY,.44)))
for k,x in enumerate((-.3,-.1,.1,.3)):P.append(K.wood(W,'Spindle',(.065,.04,.42),.01,'z',.45+.12*k,loc=(x,HY,.68),taper=(.9,.9)))
# footboard
for sx in(-1,1):
    P.append(K.wood(W,'FootPost',(.085,.085,.7),.012,'z',.6+.15*(sx>0),end=sx<0,taper=(.92,1.0),loc=(sx*X,FY,.35)))
    P.append(K.ball(W,'Knob',.058,(sx*X,FY,.73)))
P.append(K.wood(W,'FootTop',(.94,.06,.12),.013,'x',.7,arch=.04,loc=(0,FY,.6)))
for k,z in enumerate((.45,.31)):P.append(K.wood(W,'FootPlank',(.92,.04,.12),.011,'x',.5+.22*k,end=k,loc=(0,FY+random.uniform(-.004,.004),z)))
# side rails, with a peg where each meets a post
for sx in(-1,1):
    P.append(K.wood(W,'SideRail',(.05,1.66,.17),.012,'y',.62+.15*(sx>0),loc=(sx*X,0,.3)))
    for y in(HY-.09,FY+.09):
        pg=K.peg(W,(sx*(X+.026),y,.3),.016);pg.rotation_euler=(0,math.pi/2,0);P.append(pg)
wood=K.join(P,'BedWood')
WHITE=K.plain('Sheet',(.92,.9,.85));BL=K.plain('BlanketCloth',(.6,.12,.12))
mat_=K.soft(WHITE,'Mattress',(.9,1.64,.2),bevel=.06,subsurf=1,loc=(0,0,.42))
bparts=[K.soft(BL,'BlanketTop',(.98,1.1,.06),bevel=.025,subsurf=1,loc=(0,-.28,.545),puff=.25),
        K.soft(BL,'Fold',(.98,.13,.075),bevel=.03,subsurf=2,loc=(0,.3,.565))]
for sx in(-1,1):bparts.append(K.soft(BL,'Drape',(.03,1.1,.17),bevel=.012,subsurf=0,loc=(sx*.475,-.28,.47)))
blanket=K.join(bparts,'Blanket',0)
pillow=K.soft(WHITE,'Pillow',(.56,.3,.14),subsurf=2,loc=(0,.6,.6),puff=.15)
for o in(mat_,pillow,blanket):o.data.uv_layers.new(name='UVMap') if not o.data.uv_layers else None
K.export([wood,mat_,blanket,pillow],OUT,os.path.join(K.HERE,'bed','bed.blend'))
if PREV:K.preview(W,PREV,(2.0,-2.4,1.9),(0,0,.45),lens=42)
