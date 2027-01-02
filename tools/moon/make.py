"""The moon (src/js/00-core-renderer-sky.js, 02m): its picture and its relief, worked out on the ball itself, so nothing is stretched at the poles and there's no seam.
   python3 tools/moon/make.py [SHEET.jpg]  →  images/moon.webp (colour), images/moon_n.webp (r,g = the slope of the fine relief, b = its height) and the list of big craters for the model (printed between the marks in the source: MOON_C).
   Craters: a sunken floor, terraces down the wall, a raised rim, a blanket of thrown-out stuff, a peak in the big ones; the young ones have bright rays. Seas: dark, flat, with wrinkle ridges. Seeded: the same every time."""
import numpy as np,sys,os,json
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(H,'../..');W,Hh=2048,1024;rg=np.random.default_rng(1932)
lon=(np.arange(W)+.5)/W*2*np.pi;lat=np.pi*(np.arange(Hh)+.5)/Hh
# three.js SphereGeometry: x=-cos(u)sin(v), y=cos(v), z=sin(u)sin(v)
sv,cv=np.sin(lat)[:,None],np.cos(lat)[:,None];P=np.stack([-np.cos(lon)[None]*sv,np.broadcast_to(cv,(Hh,W)),np.sin(lon)[None]*sv],-1).astype(np.float32)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def waves(n,f0,f1,seed,pw=1.0):
    """noise on the ball: many plane waves; f = ripples round it"""
    r=np.random.default_rng(seed);o=np.zeros((Hh,W),np.float32)
    for _ in range(n):
        d=r.normal(size=3);d/=np.linalg.norm(d);f=f0*(f1/f0)**r.random();o+=np.sin((P@d.astype(np.float32))*f+r.random()*7)*(f0/f)**pw
    return o/np.sqrt(n/2)
def grain(cell,seed):
    """value noise in a 3D grid of `cell`"""
    r=np.random.default_rng(seed).random((64,64,64)).astype(np.float32);q=(P+4)/cell;i=np.floor(q).astype(int);f=q-i;f=f*f*(3-2*f);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+r[(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return o*2-1
fb=grain(.16,1)*.5+grain(.08,2)*.28+grain(.04,3)*.16+grain(.02,4)*.10
wb=waves(26,2.5,9,5)
# ---- seas: a few round basins that run into each other, mostly on one side
SEAS=[((.35,.42,.84),.46),((-.18,.50,.85),.34),((.72,.12,.68),.30),((-.55,.10,.83),.40),((-.30,-.28,.91),.26),((.60,-.35,.72),.20),((-.85,.45,.25),.24),((.2,-.55,-.8),.22)]
sea=np.zeros((Hh,W),np.float32)
for d,r in SEAS:
    d=np.array(d)/np.linalg.norm(d);a=np.arccos(np.clip(P@d.astype(np.float32),-1,1))+.05*wb+.045*fb;sea=np.maximum(sea,1-ss(r*.90,r*1.06,a))
# ---- craters: [dir, radius, depth, young, peak]
C=[];big=[]
def far(d,r,k=1.0):return all(np.arccos(np.clip(d@c[0],-1,1))>(r+c[1])*k for c in C if c[1]>.06)
SPOT=[((-.10,-.78,.62),.125,1),((-.66,.30,.69),.085,1),((-.05,.22,.97),.062,1),((.55,.70,.45),.10,0),((.30,-.30,.90),.13,0),((.80,-.20,-.57),.17,0),((-.35,-.55,-.76),.15,1),((-.9,-.25,.35),.14,0),((.1,.35,-.93),.20,0),((.62,.55,-.56),.12,1)]
for d,r,y in SPOT:d=np.array(d,float);C.append((d/np.linalg.norm(d),r,y))
n=0
while n<46:
    d=rg.normal(size=3);d/=np.linalg.norm(d);r=.045+.085*rg.random()**2.2
    if far(d,r,.92):C.append((d,r,int(rg.random()<.14)));n+=1
NB=len(C)
for _ in range(2600):
    d=rg.normal(size=3);d/=np.linalg.norm(d);r=.0062*(1-rg.random())**-.62
    if r<.045:
        s=sea[min(Hh-1,int(np.arccos(d[1])/np.pi*Hh)),int((np.arctan2(d[2],-d[0])%(2*np.pi))/(2*np.pi)*W)%W]
        if s<.5 or rg.random()<.28:C.append((d,r,int(rg.random()<.05)))
def prof(q,r,peak):
    """height (in radii of the crater) at q radii from the middle"""
    dep=.20 if r>.06 else .26;fl=.52 if r>.06 else .22
    w=np.clip((q-fl)/(1-fl),0,1);t=w
    if r>.05:t=(np.floor(w*3)+ss(.35,1,w*3-np.floor(w*3)))/3*.55+w*.45   # terraces
    inn=-dep+(dep+.055)*t**1.5;out=.055*np.exp(-(q-1)*4.2)
    h=np.where(q<1,inn,out)
    if peak:h=h+dep*.62*np.exp(-(q/.15)**2)+dep*.25*np.exp(-((q-.14)/.09)**2)
    return h
fine=np.zeros((Hh,W),np.float32);coarse=np.zeros((Hh,W),np.float32);ray=np.zeros((Hh,W),np.float32);rimB=np.zeros((Hh,W),np.float32);flo=np.zeros((Hh,W),np.float32)
for k,(d,r,y) in enumerate(sorted(C,key=lambda c:-c[1])):
    R=r*(2.4 if not y else 2.4);th=np.arccos(np.clip(d[1],-1,1));y0=max(0,int((th-R)/np.pi*Hh)-1);y1=min(Hh,int((th+R)/np.pi*Hh)+2);Q=P[y0:y1]
    a=np.arccos(np.clip(Q@d.astype(np.float32),-1,1));m=a<R
    if not m.any():continue
    wob=1+(.05*fb[y0:y1][m]+.022*wb[y0:y1][m])*(1.2 if r>.03 else .6);q=a[m]/(r*wob);h=prof(q,r,r>.07)*r
    T=coarse if r>=.045 else fine;cut=ss(1.02,.0,q)  # a younger one wipes out what lay there
    t=T[y0:y1];t[m]=t[m]*(1-cut*.85)+h
    if r>=.045:f=fine[y0:y1];f[m]*=(1-.8*ss(1.1,.3,q))
    s=rimB[y0:y1];s[m]=np.maximum(s[m]*(1-.6*cut),np.exp(-((q-1)/.16)**2)*(.55+.45*y)*(1 if r>.012 else .6));s=flo[y0:y1];s[m]=np.maximum(s[m],ss(.95,.45,q)*(1 if r>.03 else .7))
# ---- rays of the young ones: streaks that thin out, long ones from the three great ones
for d,r,y in C:
    if not y or r<.016:continue
    L=r*(11 if r>.08 else 7);d3=d.astype(np.float32);th=np.arccos(np.clip(d[1],-1,1));b=slice(max(0,int((th-L)/np.pi*Hh)-1),min(Hh,int((th+L)/np.pi*Hh)+2));a=np.arccos(np.clip(P[b]@d3,-1,1));m=(a<L)&(a>r*.9);u=np.cross(d,[.3,1,.2] if abs(d[1])<.9 else [1,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u);ph=np.arctan2(P[b][m]@v.astype(np.float32),P[b][m]@u.astype(np.float32)).astype(np.float32);rr=np.random.default_rng(int(r*1e5));s=np.zeros(ph.shape,np.float32)
    for _ in range(19):
        p0=rr.random()*2*np.pi-np.pi;wd=.018+.045*rr.random();ln=.35+.65*rr.random();dp=np.abs((ph-p0+.05*fb[b][m]+np.pi)%(2*np.pi)-np.pi);s=np.maximum(s,np.exp(-(dp/wd)**2)*(1-ss(ln*.35,ln,a[m]/L)))
    s=np.maximum(s*(.62+.55*fb[b][m]),.85*(1-ss(r*1.0,r*2.3,a[m])));y_=ray[b];y_[m]=np.maximum(y_[m],np.clip(s,0,1)*(1 if r>.05 else .7))
# wrinkle ridges in the seas, hills outside
rid=np.exp(-(waves(14,5,13,9)/.10)**2)*sea
fine+=(.0016*rid+.0052*fb*(1-sea*.85)+.0010*fb)
fine=np.where(sea>0,fine*(1-.25*sea),fine)
# ---- colour: warm greys like the game's paper, shading painted in a little so it reads at a distance
col=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)
hi,lo,se,se2=col('cfc7b8'),col('a89f92'),col('6e6a6b'),col('57555c')
k=np.clip(.55+.55*fb+.10*wb,0,1)[...,None];c=lo+(hi-lo)*k;sk=np.clip(.5+.6*fb+.22*wb,0,1)[...,None];c=c+(se2+(se-se2)*sk-c)*(sea*.90)[...,None]
c=c*(1-.20*flo[...,None]);c=c+(col('efe7d8')-c)*np.clip(rimB*.50,0,1)[...,None];c=c+(col('f3ecdf')-c)*np.clip(ray*.62,0,1)[...,None]
alt=coarse+fine;dx=(np.roll(alt,-2,1)-np.roll(alt,2,1))/np.maximum(.06,sv);dy=np.roll(alt,-2,0)-np.roll(alt,2,0);c*=(1-np.clip((np.abs(dx)+np.abs(dy))*9,0,.34))[...,None];c*=(1+.05*grain(.011,7))[...,None]
Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(os.path.join(ROOT,'images/moon.webp'),quality=80,method=6)
# ---- slopes of the fine relief, in the directions of the picture's u (east) and v (north)
e=2*np.pi/W;gu=(np.roll(fine,-1,1)-np.roll(fine,1,1))/(2*e*np.maximum(sv,.03));gv=-(np.vstack([fine[1:],fine[-1:]])-np.vstack([fine[:1],fine[:-1]]))/(2*np.pi/Hh)
S=2.3;n=np.stack([-gu*S,-gv*S,np.ones_like(gu)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);Image.fromarray(np.clip(n*127.5+127.5,0,255).astype(np.uint8)).save(os.path.join(ROOT,'images/moon_n.webp'),quality=82,method=6)
L=[[round(float(x),3) for x in d]+[round(r,3)] for d,r,y in C[:NB]]
t=json.dumps(L,separators=(',',':')).replace('0.','.');open(os.path.join(H,'craters.txt'),'w').write(t);print(NB,'craters in the model',len(t),'letters')
for f in('moon','moon_n'):print(f,os.path.getsize(os.path.join(ROOT,'images',f+'.webp'))//1024,'KB')
if len(sys.argv)>1:Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(sys.argv[1])
