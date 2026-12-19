"""The farm chair, matching the farm table: /tmp/bl/bin/python make_chair.py -- out.glb [preview.jpg]
Two seat planks with pegs, tapered splayed front legs, back posts that lean back and run up into the backrest, an arched
and slightly cupped top rail and a middle slat, stretchers low down. Seat top at .52 m (the sofa's seat height, so the
sitting pose fits). Front faces Blender -Y (the game's +z). One mesh, 'Chair', with the wood texture (blender/woodkit.py)"""
import sys,os,math,random;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
import woodkit as K
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/chair.glb';PREV=argv[1] if len(argv)>1 else None
random.seed(5);W=K.start();P=[]
ST,PD=.52,.215
for k,y in enumerate((-.1125,.1125)):P.append(K.wood(W,f'Seat{k}',(.50,PD,.055),.012,'x',.55+.2*k,end=k,loc=(random.uniform(-.006,.006),y,ST-.0275+random.uniform(-.002,.002)),rot=(0,random.uniform(-.01,.01),0)))
FL=ST-.04
for sx in(-1,1):P.append(K.wood(W,'LegF',(.06,.06,FL),.01,'z',.5+.15*(sx>0),end=1,taper=(1.0,.78),loc=(sx*.19,-.16,FL/2),rot=(.045,sx*.05,0)))
BL,LEAN=1.06,-.09;by=.17;bc=(by+BL/2*math.sin(-LEAN),BL/2)
def on_post(z):t=(z-bc[1])/math.cos(LEAN);return bc[0]+t*math.sin(-LEAN)
for sx in(-1,1):P.append(K.wood(W,'Post',(.06,.065,BL),.01,'z',.7+.1*(sx>0),end=0,taper=(.82,1.0),loc=(sx*.19,bc[0],bc[1]),rot=(LEAN,sx*.03,0)))
P.append(K.wood(W,'TopRail',(.42,.045,.13),.012,'x',.82,arch=.035,cup=.03,loc=(0,on_post(.95),.95),rot=(LEAN,0,0)))
P.append(K.wood(W,'MidSlat',(.38,.035,.07),.01,'x',.6,arch=.02,cup=.025,loc=(0,on_post(.74),.74),rot=(LEAN,0,0)))
P.append(K.wood(W,'StretchF',(.36,.035,.035),.008,'x',.45,loc=(0,-.165,.15)))
for sx in(-1,1):P.append(K.wood(W,'StretchS',(.035,.34,.035),.008,'y',.75,loc=(sx*.2,.0,.2)))
for sx in(-1,1):
    for sy in(-1,1):P.append(K.peg(W,(sx*.19,sy*.16,ST+.004),.016))
ob=K.join(P,'Chair')
K.export([ob],OUT,os.path.join(K.HERE,'chair','chair.blend'))
if PREV:K.preview(W,PREV,(1.5,-1.75,1.4),(0,0,.55),lens=45)
