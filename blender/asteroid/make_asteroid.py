"""The asteroid of the opening film (src/js/13jb-opening.js). Worked out with numpy, no source file.
Its shape is one height for every direction: big chipped facets, dents, about 90 craters with raised rims, cracks, boulders and grit.
From the same height at 2048x1024: images/ast_c.webp (painted colour, with the light worn edges and dark hollows) and images/ast_n.webp
(normals in the model's own space); and models/asteroid.glb: 'Asteroid' (about 38k triangles) and 'Chunk' (a small one for the pieces that fly off).
Run: /tmp/bl/bin/python make_asteroid.py -- /tmp/asteroid.glb, then from tools/: node pack_plain.mjs /tmp/asteroid.glb ../models/asteroid.glb"""
import bpy,sys,os
import numpy as np
here=os.path.dirname(os.path.abspath(__file__));root=os.path.join(here,'..','..');out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/asteroid.glb'
rs=np.random.RandomState(11);unit=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
PERM=rs.permutation(256);G=unit(rs.randn(256,3)).astype(np.float32)
def noise(p):
    i=np.floor(p).astype(np.int32);f=(p-i).astype(np.float32);u=f*f*f*(f*(f*6-15)+10);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=PERM[(PERM[(PERM[(i[...,0]+a)&255]+i[...,1]+b)&255]+i[...,2]+c)&255]
                g=G[h];d=g[...,0]*(f[...,0]-a)+g[...,1]*(f[...,1]-b)+g[...,2]*(f[...,2]-c)
                r=r+d*(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2])
    return r
def fbm(p,o,g=.5):
    r=0;a=1
    for k in range(o):r=r+a*noise(p+k*17.3);p=p*2.03;a*=g
    return r
def ridge(p,o):
    r=0;a=1
    for k in range(o):r=r+a*(1-2*np.abs(noise(p+k*9.1)));p=p*2.1;a*=.5
    return r
def cell(p,seed):
    """Worley: distance to the nearest point and to the border between two cells"""
    i=np.floor(p).astype(np.int32);d1=np.full(p.shape[:-1],9.,np.float32);d2=d1.copy();idn=np.zeros(p.shape[:-1],np.int32)
    for a in(-1,0,1):
        for b in(-1,0,1):
            for c in(-1,0,1):
                h=PERM[(PERM[(PERM[(i[...,0]+a+seed)&255]+i[...,1]+b)&255]+i[...,2]+c)&255]
                q=G[h]*.42+.5+np.stack([i[...,0]+a,i[...,1]+b,i[...,2]+c],-1);d=np.linalg.norm(p-q,axis=-1).astype(np.float32)
                n=d<d1;d2=np.where(n,d1,np.minimum(d2,d));idn=np.where(n,h,idn);d1=np.where(n,d,d1)
    return d1,d2-d1,idn
PL=unit(rs.randn(22,3));PD=.86+.20*rs.rand(22)
CR=[(unit(np.array(v,float)),a) for v,a in[((.5,.35,.8),.44),((-.8,.1,.45),.34),((.1,-.8,.5),.36),((-.3,.5,-.8),.42),((.9,-.3,-.2),.30)]]
for k in range(88):CR.append((unit(rs.randn(3)),.035+.20*rs.rand()**3.2))
def height(d):
    """(height, fresh: 0..1 inside craters, crack 0..1, stone 0..1)"""
    w=d+.13*np.stack([noise(d*2.1+5),noise(d*2.1+31),noise(d*2.1+57)],-1);wu=unit(w)
    # chipped flat sides: the nearest of 22 planes, softly joined
    k=22.;s=0
    for n,q in zip(PL,PD):c=np.maximum(wu@n,.12);s=s+np.exp(-k*np.minimum(q/c,2.2))
    h=-np.log(s)/k;h=h*(1+.10*d[...,0]**2-.08*d[...,1]**2)
    h=h+.16*fbm(d*1.5+3,3)+.030*ridge(d*3.4+8,4)
    fresh=np.zeros(h.shape,np.float32)
    for c,a in CR:
        x=np.arccos(np.clip(d@c,-1,1))/a*(1+.16*noise(d*(1.1/a)+a*90));m=x<2.4
        if not m.any():continue
        xm=x[m];dep=a*.40;bowl=np.where(xm<1,-dep*(1-xm**2.4)+0,0);rim=dep*.42*np.exp(-((xm-1.04)/np.where(xm<1.04,.13,.30))**2)
        peak=dep*.45*np.exp(-(xm/.20)**2)*(a>.28);floor=np.maximum(bowl,-dep*.80)
        h[m]+=floor+rim+peak;fresh[m]=np.maximum(fresh[m],(1-ss(.75,1.05,xm))*min(1,a*8))
    # boulders lying about, more in the hollows
    d1,e,idn=cell(d*9+2*noise(d*3)[...,None]*.3,3);bo=ss(.40,.12,d1)*(idn%5<2);h=h+.026*bo*(1+.4*noise(d*30))
    d1b,eb,ib=cell(d*23,40);b2=ss(.42,.1,d1b)*(ib%4<2);h=h+.0085*b2
    # cracks: the borders of big warped cells, only here and there
    q=d*2.3+.55*np.stack([fbm(d*3+1,3),fbm(d*3+41,3),fbm(d*3+81,3)],-1);_,ed,_2=cell(q,90)
    cr=ss(.055,.0,ed)*ss(-.05,.18,noise(d*1.9+70));h=h-.035*cr
    h=h+.022*fbm(d*8+6,5,.55)+.0042*fbm(d*46+2,3,.6)
    return h.astype(np.float32),fresh,cr.astype(np.float32),np.maximum(bo,b2*.7).astype(np.float32)
SC=1/1.0
# ---- pictures ----
W,H=2048,1024;v=(np.arange(H)+.5)/H*np.pi;u=(np.arange(W)+.5)/W*2*np.pi
def dirs(u,v):return np.stack([-np.cos(u)*np.sin(v),np.cos(v),np.sin(u)*np.sin(v)],-1).astype(np.float32)  # three's SphereGeometry
U,V=np.meshgrid(u,v);D=dirs(U,V);h,fresh,crack,stone=height(D);P=D*h[...,None]
du=np.roll(P,-1,1)-np.roll(P,1,1);dv=np.gradient(P,axis=0);N=np.cross(dv,du);N=unit(N);N*=np.sign((N*D).sum(-1,keepdims=True)+1e-9)
def blur(a,s):
    """a soft average over s radians, wider sideways near the poles"""
    F=np.fft.rfft(np.pad(a,((H//2,H//2),(0,0)),'symmetric'),axis=0);n=2*H;fy=np.fft.rfftfreq(n);sy=s/np.pi*H;b=np.fft.irfft(F*np.exp(-2*(np.pi*fy*sy)**2)[:,None],n,axis=0)[H//2:H//2+H]
    fx=np.fft.rfftfreq(W)[None];sx=np.minimum(s/(2*np.pi)*W/np.maximum(np.sin(v),.03),W/3)[:,None];return np.fft.irfft(np.fft.rfft(b,axis=1)*np.exp(-2*(np.pi*fx*sx)**2),W,axis=1)
cav=lambda s,k:np.clip((h-blur(h,s))*k,-1,1)
c1,c2,c3=cav(.012,85),cav(.05,26),cav(.17,9);ao=np.clip(1+.55*np.minimum(c1,0)+.55*np.minimum(c2,0)+.45*np.minimum(c3,0),.16,1);edge=np.clip(.65*np.maximum(c1,0)+.6*np.maximum(c2,0),0,1)
col=lambda x:np.array([int(x[i:i+2],16)/255 for i in(0,2,4)],np.float32)
mix=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
t=fbm(D*2.2+12,4)*.9+.5;C=mix(np.broadcast_to(col('6a5f63'),D.shape),col('927a68'),ss(.25,.8,t))
lay=np.sin((D@unit(np.array([.35,1,.2])))*21+4*fbm(D*2+90,3));C=mix(C,col('55505f'),.45*ss(.2,.95,lay))            # bands in the rock
C=mix(C,col('b08a62'),.55*ss(.12,.42,fbm(D*3.1+44,4)))                                                                 # rusty patches
C=mix(C,col('c9b59a'),.50*fresh*ss(-.3,.3,noise(D*7)))                                                                # fresh, paler stone in the craters
C=mix(C,col('8f8a93'),.55*stone);C=C*(1+.30*fbm(D*14,4)[...,None])
C=C*(.30+.70*ao[...,None]);C=mix(C,col('e2cfb0'),.62*edge);C=mix(C,col('1c1518'),.80*crack);C=np.clip(C,0,1)
def sv(a,n,q):  # Blender's python has no PIL: the system's does the webp
    import subprocess;np.save('/tmp/ast.npy',(np.clip(a,0,1)*255+.5).astype(np.uint8));subprocess.check_call(['python3','-c','import sys,numpy as n;from PIL import Image as I;I.fromarray(n.load("/tmp/ast.npy")).save(sys.argv[1],"WEBP",quality=int(sys.argv[2]),method=6)',os.path.join(root,'images',n),str(q)])
sv(C,'ast_c.webp',86);sv(N*.5+.5,'ast_n.webp',90)
# ---- the meshes: a cube blown up into a ball ----
def ball(name,n):
    vs=[];fs=[];uv=[];t=np.tan(np.linspace(-np.pi/4,np.pi/4,n+1));A,B=np.meshgrid(t,t,indexing='ij');o=np.ones_like(A)
    for f in[(o,A,B),(-o,B,A),(B,o,A),(A,-o,B),(A,B,o),(B,A,-o)]:
        d=unit(np.stack(f,-1).reshape(-1,3));b=len(vs);vs.extend(d);
        for i in range(n):
            for j in range(n):q=b+i*(n+1)+j;fs.append((q,q+n+1,q+n+2));fs.append((q,q+n+2,q+1))
    d=np.array(vs,np.float32);p=d*height(d[None])[0][0][:,None];th=(np.arctan2(d[:,2],-d[:,0])/(2*np.pi))%1;ph=1-np.arccos(np.clip(d[:,1],-1,1))/np.pi
    me=bpy.data.meshes.new(name);me.from_pydata([(x,-z,y) for x,y,z in p.tolist()],[],fs);l=me.uv_layers.new(name='UV');r=np.hypot(d[:,0],d[:,2])
    for k,f in enumerate(fs):
        a=[th[i] for i in f];ok=[a[q] for q in range(3) if r[f[q]]>1e-4];m=max(ok)
        for q in range(3):
            x=a[q] if r[f[q]]>1e-4 else sum(ok)/len(ok)
            if m-x>.5:x+=1
            l.data[k*3+q].uv=(x,ph[f[q]])
    for p_ in me.polygons:p_.use_smooth=True
    ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob);print(name,len(fs),'tris, radius',p.__abs__().max())
bpy.ops.wm.read_factory_settings(use_empty=True);ball('Asteroid',56);ball('Chunk',12)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB')
