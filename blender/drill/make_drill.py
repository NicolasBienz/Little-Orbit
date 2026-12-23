"""The drill: a cartoon jackhammer you ride (after the one in Club Penguin, with a lot more on it).
/tmp/bl/bin/python make_drill.py -- /tmp/drill.glb [preview folder]   then   node tools/pack_plain.mjs /tmp/drill.glb models/drill.glb
About 1 tall, the chisel's tip at the origin. The rider stands on the pegs behind it (+Y here, -Z in the game) and holds the side handles.
Moving parts (pivots in glTF extras): Chisel (pumps up and down), Spring (squashes), Needle (the gauge), Flap (on the exhaust), Lever (on the right grip), Glow (headlamp, unlit)."""
import sys,os,math
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','machines'))
from mkit import *
import mkit
from mathutils import Vector
YEL,YL2,YD,STL,STD,DK,RUB,RED,CR,TEAL,ORG=0xffcf1c,0xffe15a,0xe39a10,0xc3cad2,0x8b949f,0x2b2d34,0x3d3e47,0xe23c2c,0xfff6df,0x2fc4b2,0xf07a1c
H=math.pi/2
out=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['/tmp/drill.glb']
reset()
# ---- the body: rings of a rounded shield, wide at the shoulders, narrow at the bottom (z, half width, half depth)
RG=[(.405,.080,.070),(.416,.112,.092),(.44,.137,.106),(.48,.157,.115),(.54,.180,.124),(.61,.205,.132),(.69,.230,.139),(.76,.247,.144),(.82,.256,.147),(.865,.258,.147),(.885,.254,.144)]
N=48
def at(z):
    for a,b in zip(RG,RG[1:]):
        if a[0]<=z<=b[0]:
            k=(z-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k
    return RG[-1][1:] if z>RG[-1][0] else RG[0][1:]
def pt(t,z,o=0,wd=None):
    """a point on the body: t 0..1 round it (0 = right side, .25 = back, .75 = front), pushed out by o"""
    w,d=wd or at(z);a=TAU*t;c,s=math.cos(a),math.sin(a);e=2/3.1
    return Vector(((w+o)*math.copysign(abs(c)**e,c),(d+o)*math.copysign(abs(s)**e,s),z))
def loft(rows,col,grp='Body',cap0=False,cap1=False):
    V=[p for r in rows for p in r];n=len(rows[0]);F=[]
    for i in range(len(rows)-1):
        for j in range(n):F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    if cap0:F.append(tuple(reversed(range(n))))
    if cap1:F.append(tuple((len(rows)-1)*n+j for j in range(n)))
    return custom(V,F,col,grp)
ring=lambda z,o=0,wd=None:[pt(j/N,z,o,wd) for j in range(N)]
loft([ring(z) for z,_,_ in RG],YEL,cap0=True)
# the lid: a darker, domed top with a lip over the seam
loft([ring(.872,.001),ring(.874,.014),ring(.892,.014),ring(.897,.004)],ORG)
loft([ring(.896,.003),ring(.918,-.008),ring(.936,-.034),ring(.945,-.075)],YEL,cap1=True)
# a panel seam round the body and the pale highlight strip under it
def band(z0,z1,o,col):loft([ring(z0,0),ring(z0,o),ring(z1,o),ring(z1,0)],col)
band(.655,.663,.0045,YD);band(.848,.856,.0045,YD)
# hazard stripes round the lower half
for i in range(20):
    c=DK if i%2 else YL2;V=[];F=[];K=4
    for r in range(K+1):
        z=.505+.062*r/K
        for q in range(3):V.append(pt((i+q/2+.9*r/K)/20,z,.0055))
    for r in range(K):
        for q in range(2):a=r*3+q;F.append((a,a+1,a+4,a+3))
    custom(V,F,c)
band(.497,.505,.010,STL);band(.567,.575,.010,STL)
# bolts under the lid, all round
for i in range(14):
    t=(i+.5)/14;p=pt(t,.826,.002);q=pt(t+.004,.826)-pt(t-.004,.826);a=math.atan2(q.y,q.x)
    sph(.0105,p,STD,sc=(1,1,1),seg=10,ring=6)
# ---- the front (-Y): a grille, a headlamp and a plate
yf=lambda z,o=0:-(at(z)[1]+o)
box(.215,.012,.120,(0,yf(.735,.0),.735),YD,bev=.004)
for i in range(4):box(.185,.022,.013,(0,yf(.735,.006),.695+i*.027),DK,rot=(.45,0,0),bev=.003)
for x in(-.097,.097):
    for z in(.685,.785):nut((x,yf(.735,.008),z),.008,STL,rot=(H,0,0))
for sx in(-1,1):   # vents on both sides, behind the handles
    for i in range(3):
        z=.615+i*0-.0;p=pt(.0 if sx>0 else .5,.60+i*.021,.002);box(.010,.085,.009,p,DK,bev=.002)
cyl(.050,.05,(0,yf(.90,-.008),.905),STL,rot=(H,0,0),n=24);cyl(.055,.014,(0,yf(.90,.020),.905),STD,rot=(H,0,0),n=24)
sph(.043,(0,yf(.90,.021),.905),0xfff2b8,'Glow',sc=(1,.38,1),seg=20,ring=10)
box(.10,.010,.034,(0,yf(.615,.002),.617),STL,bev=.004)   # maker's plate
for i,x in enumerate((-.030,-.010,.010,.030)):box(.011,.004,.018-(i%2)*.006,(x,yf(.615,.008),.617),DK,bev=0)
# ---- the back (+Y, towards the rider): the gauge on the lid, a fuel cap, the starter
gc=Vector((0,.055,.955));tilt=-.62
def G(x,y,z):   # a place on the dial: x right, y up it, z out of it
    c,s=math.cos(tilt),math.sin(tilt);return (gc.x-x,gc.y-y*c-z*s,gc.z-y*s*1.0+z*c) if False else (gc.x-x,gc.y-y*c-z*s,gc.z-y*s+z*c)
cyl(.058,.045,G(0,0,-.012),STD,rot=(-(-tilt),0,0),n=28,r2=.066);torus(.060,.009,G(0,0,.012),STL,rot=(tilt,0,0),n=28)
cyl(.056,.006,G(0,0,.010),CR,rot=(tilt,0,0),n=28,bev=0)
for i in range(9):
    a=-2.1+4.2*i/8;x,y=math.sin(a)*.043,math.cos(a)*.043;sph(.0052,G(x,y,.014),RED if i>6 else ORG if i>4 else DK,sc=(1,1,.5),seg=8,ring=5)
nd=[G(0,.036,.018),G(-.006,-.010,.018),G(.006,-.010,.018)];ndb=[G(0,.036,.022),G(-.006,-.010,.022),G(.006,-.010,.022)]
custom(nd+ndb,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],RED,'Needle',smooth=False);cyl(.008,.010,G(0,0,.020),DK,rot=(tilt,0,0),n=12,bev=0)
cyl(.030,.030,(.135,.030,.945),STL,n=18);cyl(.034,.020,(.135,.030,.966),RED,n=8,bev=.004,smooth=False)
torus(.045,.012,(-.0,at(.70)[1]+.004,.715),STD,rot=(H,0,0),n=24);cyl(.040,.022,(0,at(.70)[1]+.004,.715),DK,rot=(H,0,0),n=24)
box(.060,.020,.016,(0,at(.70)[1]+.024,.715),RED,bev=.005)
# ---- the exhaust: out of the front right corner, up, with a flap that chatters
e=(-.178,-.085)
cyl(.032,.020,(e[0],e[1],.930),STD,n=20)
tube([(e[0],e[1],.92),(e[0]-.004,e[1]-.004,.965),(e[0]-.026,e[1]-.010,1.004),(e[0]-.066,e[1]-.018,1.026)],.0205,STL,res=10)
for z in(.945,.960,.975):torus(.0225,.0045,(e[0]-.003-(z-.945)*.25,e[1]-.003,z),STD,n=18,m=6)
fx,fz=e[0]-.074,1.029
torus(.0215,.006,(fx+.005,e[1]-.019,fz-.002),STD,rot=(0,-1.2,0),n=18,m=6)
cyl(.026,.007,(fx-.004,e[1]-.020,fz+.002),RED,'Flap',rot=(0,-1.2,0),n=18,bev=.002)
# ---- the handles, both sides: a steel tube drooping a little, a rubber grip with ridges, a round end
for s in(-1,1):
    A=Vector((s*.20,.0,.795));B=Vector((s*.452,.012,.760));D=(B-A).normalized();ro=(0,s*H+math.atan2(B.z-A.z,abs(B.x-A.x))*-s,0)
    P=lambda k:A+(B-A)*k
    rod(A,P(.55),.0215,STL,n=18);cyl(.040,.026,P(.24),STD,rot=(0,H+.14*s,0),n=20);cyl(.033,.016,P(.33),STL,rot=(0,H+.14*s,0),n=20)
    rod(P(.40),B,.0275,RUB,n=18)
    for i in range(6):torus(.0275,.0052,P(.45+i*.095),DK,rot=(0,H+.14*s,0),n=18,m=6)
    cyl(.036,.012,P(.40),RED,rot=(0,H+.14*s,0),n=20);sph(.031,B,RED,seg=14,ring=8)
    for q in range(5):   # bolts on the collar
        a=TAU*q/5;sph(.0062,P(.265)+Vector((s*.006,math.cos(a)*.030,math.sin(a)*.030)),DK,seg=8,ring=5)
beam((-.262,.036,.785),(-.405,.050,.728),.016,STL,'Lever',d=.012)
tube([(.23,.05,.80),(.30,.075,.70),(.20,.11,.60),(.13,.115,.60)],.0085,DK,res=8)   # the throttle hose
# ---- foot pegs with a tread
for s in(-1,1):
    rod((s*.10,.02,.452),(s*.235,.04,.452),.018,STD,n=12);box(.115,.190,.022,(s*.200,.055,.468),DK,bev=.006)
    for i in range(5):box(.095,.012,.010,(s*.200,-.015+i*.035,.482),STL,bev=.002)
    box(.012,.190,.040,(s*.262,.055,.480),RED,bev=.004)
# ---- under the body: the collar, the spring, the chisel with an arrow tip
cyl(.072,.040,(0,0,.392),STL,n=28);cyl(.060,.030,(0,0,.360),STD,n=28)
for i in range(8):a=TAU*i/8;sph(.0085,(math.cos(a)*.070,math.sin(a)*.070,.392),DK,seg=8,ring=5)
pts=[];T=4.5
for i in range(int(T*12)+1):a=TAU*i/12;pts.append((math.cos(a)*.047,math.sin(a)*.047,.345-.115*i/(T*12)))
tube(pts,.0095,RED,'Spring',res=2,smooth_pts=False)
cyl(.024,.38,(0,0,.245),STL,'Chisel',n=8,bev=.003,smooth=False);cyl(.056,.020,(0,0,.222),STD,'Chisel',n=24);cyl(.036,.016,(0,0,.204),STL,'Chisel',n=24)
# the arrow: four fins, wide shoulders, sharp point
for a in(0,H):
    c,s=math.cos(a),math.sin(a);O=[(0,0),(.078,.105),(.050,.118),(.026,.108),(.026,.13),(-.026,.13),(-.026,.108),(-.050,.118),(-.078,.105)];th=.016
    V=[(x*c-th*k*s*(0.25 if z==0 else 1),x*s+th*k*c*(0.25 if z==0 else 1),z) for k in(-1,1) for x,z in O];n=len(O)
    F=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(j,n+j,n+(j+1)%n,(j+1)%n) for j in range(n)]
    custom(V,F,STL,'Chisel',smooth=False)
finish({'Chisel':((0,0,0),(0,0,1)),'Spring':((0,0,.345),(0,0,1)),'Needle':(G(0,0,.018),(0,math.sin(-tilt),math.cos(tilt))),'Flap':((fx+.006,e[1]-.020,fz+.027),(0,1,0)),'Lever':((-.262,.036,.785),(0,1,0))})
import bpy
for o in bpy.data.objects:
    if o.type=='MESH':
        import bmesh;b=bmesh.new();b.from_mesh(o.data);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(o.data);b.free();print(o.name,len(o.data.polygons),[round(v,3) for v in o.dimensions])
export(out[0])
if len(out)>1:
    for i,(a,h) in enumerate(((-.6,.5),(2.6,.9))):
        preview(f'{out[1]}/p{i}.png',target=(0,0,.55),dist=2.3,h=h,lens=62,ang=a)
