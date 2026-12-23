"""The seed Lab (DNA of crops, 12v3): a stout wooden cabinet with a face, a brass-capped column holding a turning DNA helix, a dish for a
seed at each side, bulbs, pipes and dials. /tmp/bl/bin/python make_lab.py -- out.glb [preview.png], then node tools/pack_plain.mjs out.glb
models/m_lab.glb. Moving: Helix, Gear, SeedA, SeedB (pivot + axis, see mkit.py); Glow is drawn unlit."""
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mkit import *
argv=sys.argv[sys.argv.index('--')+1:];OUT=argv[0];PREV=argv[1] if len(argv)>1 else None
WD,WL,WDK,RD,CR,GD,GDK,TL,TLK,IR,WH,GN=0xa9683a,0xcf9254,0x6e4022,0xd9472b,0xf6ead0,0xf2b52e,0xb87d18,0x3fa7a0,0x23706c,0x3a3a42,0xf7f4ec,0x5fbf48
X9=(math.pi/2,0,0);reset()
# cabinet
box(1.76,.94,.10,(0,0,.05),WDK,bev=.03);box(1.64,.84,.72,(0,0,.44),TL,bev=.05);box(1.80,.98,.10,(0,0,.85),WL,bev=.035);box(1.70,.88,.05,(0,0,.775),WDK,bev=.01)
for x in(-.80,.80):
    for y in(-.40,.40):cyl(.055,.66,(x*.98,y,.44),GD,n=14,bev=.01);sph(.065,(x*.98,y,.79),GD,seg=14,ring=8)
# face: a cream panel with pie eyes and a grin
box(.98,.05,.52,(0,-.425,.46),CR,bev=.06)
for s in(-1,1):
    sph(.105,(s*.17,-.452,.56),0x17131f,sc=(.86,.22,1.28),seg=24,ring=14);sph(.092,(s*.17,-.466,.56),WH,sc=(.84,.22,1.28),seg=24,ring=14)
    sph(.052,(s*.155,-.486,.545),0x17131f,sc=(.9,.2,1.35),seg=18,ring=10);sph(.016,(s*.155+.02,-.500,.585),WH,sc=(1,.3,1),seg=10,ring=6)
    tube([(s*.10,-.462,.735),(s*.18,-.466,.765),(s*.27,-.462,.735)],.013,0x17131f,res=5);sph(.05,(s*.34,-.452,.40),0xf0907a,sc=(1.2,.2,.8),seg=16,ring=8)
tube([(-.27,-.458,.385),(-.14,-.474,.300),(0,-.480,.275),(.14,-.474,.300),(.27,-.458,.385)],.017,0x17131f,res=8)
for s in(-1,1):tube([(s*.245,-.458,.405),(s*.275,-.460,.390),(s*.295,-.458,.360)],.012,0x17131f,res=4)
# knobs and a drawer pull at the sides of the face
for s,c in((-1,RD),(1,GD)):
    for z in(.62,.44,.28):cyl(.045,.05,(s*.62,-.435,z),c if z==.62 else(WH if z==.44 else IR),rot=X9,n=18,bev=.012)
# the column: brass rings, a glass rod cage, the helix inside
cyl(.36,.08,(0,.05,.94),GDK,n=36,bev=.02);cyl(.31,.09,(0,.05,1.01),GD,n=36,bev=.02);cyl(.31,.08,(0,.05,2.02),GD,n=36,bev=.02);cyl(.36,.06,(0,.05,2.08),GDK,n=36,bev=.02)
sph(.30,(0,.05,2.10),TL,sc=(1,1,.62),half=True,seg=30,ring=14);torus(.30,.022,(0,.05,2.115),GD);cyl(.05,.12,(0,.05,2.32),GD,n=16);sph(.085,(0,.05,2.43),0xff8a5a,'Glow',seg=18,ring=12)
for k in range(4):
    a=math.pi/4+k*math.pi/2;rod((math.cos(a)*.285,.05+math.sin(a)*.285,1.04),(math.cos(a)*.285,.05+math.sin(a)*.285,2.0),.018,GD,n=10)
n=22;P=[[],[]]
for i in range(n+1):
    a=i/n*TAU*1.45;z=1.09+i/n*.85
    for s in(0,1):P[s].append((math.cos(a+s*math.pi)*.165,.05+math.sin(a+s*math.pi)*.165,z))
tube(P[0],.034,0x4fd0e0,'Helix',res=4);tube(P[1],.034,0xff7aa8,'Helix',res=4)
cols=((0xffd84a,0x5fbf48),(0xff8a3a,0x7a6cf0),(0x5fbf48,0xffd84a),(0x7a6cf0,0xff8a3a))
for i in range(8):
    k=round((i+.5)/8*n);p,q=P[0][k],P[1][k];m=tuple((p[j]+q[j])/2 for j in range(3));rod(p,m,.022,cols[i%4][0],'Helix');rod(m,q,.022,cols[i%4][1],'Helix')
for s in(0,1):
    for i in(0,n):sph(.05,P[s][i],WH,'Helix',seg=12,ring=8)
# a dish at each side with a seed floating over it, fed by a pipe
for s,g,c in((-1,'SeedA',0xe8b04a),(1,'SeedB',0x8a5a34)):
    x=s*.62;cyl(.075,.16,(x,-.06,.97),GDK,n=18,bev=.01);cyl(.10,.07,(x,-.06,1.07),GD,n=28,r2=.215,bev=0);torus(.215,.022,(x,-.06,1.108),GD,n=28);cyl(.195,.02,(x,-.06,1.10),0x8ef0c8,'Glow',n=28,bev=0)
    sph(.095,(x,-.06,1.31),c,g,sc=(.82,.62,1.22),seg=20,ring=14);tube([(x,-.13,1.23),(x-.012,-.128,1.32),(x,-.11,1.41)],.009,WDK,g,res=4);sph(.024,(x-.03,-.118,1.345),WH,g,sc=(.7,.4,1.2),seg=10,ring=6)
    tube([(x,.10,.92),(x,.28,1.15),(s*.60,.30,1.55),(s*.46,.18,1.82),(s*.29,.06,1.82)],.036,RD if s<0 else TLK,res=8)
    for q in((x,.12,.95),(s*.33,.07,1.82)):sph(.055,q,GD,seg=14,ring=8)
    cyl(.05,.05,(s*.80,.25,.925),IR,n=14);sph(.058,(s*.80,.25,.995),0xffe07a if s<0 else 0x7ae0ff,'Glow',sc=(1,1,1.2),seg=14,ring=10)
# a big cog on the right flank, a dial on the left one
g=[]
cyl(.17,.045,(.855,0,.46),GD,'Gear',rot=(0,math.pi/2,0),n=28,bev=.008)
for k in range(10):
    a=k*TAU/10;box(.045,.062,.07,(.855,math.cos(a)*.185,.46+math.sin(a)*.185),GD,'Gear',rot=(a-math.pi/2,0,0),bev=.008)
cyl(.055,.075,(.862,0,.46),RD,'Gear',rot=(0,math.pi/2,0),n=16,bev=.01)
for k in range(5):
    a=k*TAU/5;cyl(.028,.05,(.858,math.cos(a)*.11,.46+math.sin(a)*.11),GDK,'Gear',rot=(0,math.pi/2,0),n=10,bev=0)
cyl(.19,.05,(-.83,0,.46),GD,rot=(0,math.pi/2,0),n=30,bev=.012);cyl(.16,.05,(-.842,0,.46),CR,rot=(0,math.pi/2,0),n=30,bev=0);rod((-.872,0,.44),(-.872,.07,.56),.010,RD);sph(.022,(-.872,0,.45),IR,seg=10,ring=6)
for k in range(7):
    a=math.radians(-30+k*40);box(.012,.012,.035,(-.869,math.cos(a)*.13,.46+math.sin(a)*.13),IR,rot=(a-math.pi/2,0,0),bev=0)
finish({'Helix':((0,.05,1.5),(0,0,1)),'Gear':((.855,0,.46),(1,0,0)),'SeedA':((-.62,-.06,1.31),(0,0,1)),'SeedB':((.62,-.06,1.31),(0,0,1))});export(OUT)
if PREV:preview(PREV,target=(0,0,1.15),dist=3.9,h=1.0)
