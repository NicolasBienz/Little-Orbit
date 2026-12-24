"""Paints the statue look (carved marble) and shrinks the pictures for the light copy. Everything is worked out per spot of the model (its place in space, from bake.py), so the veins run on across
the seams of the texture layout. What is only painted in the user's texture (eyes, lips, the stars and stripes, the banknotes) is cut in as fine darker lines, so the statue still reads.
Run: python3 make_stone.py source.glb bakedir outdir   (needs numpy, pillow)"""
import sys,struct,json,io,numpy as np
from PIL import Image,ImageFilter
src,bk,out=sys.argv[1:4];N=2048;rng=np.random.default_rng(7)
with open(src,'rb')as f:
    h=f.read(20);n=struct.unpack('<I',h[12:16])[0];J=json.loads(f.read(n));f0=28+n
    def pic(i):v=J['bufferViews'][J['images'][i]['bufferView']];f.seek(f0+v.get('byteOffset',0));return Image.open(io.BytesIO(f.read(v['byteLength']))).convert('RGB')
    base,rm=pic(0),pic(1)
base2=base.resize((N,N),Image.LANCZOS);base2.save(out+'/base.webp',quality=82,method=6);rm.resize((1024,1024),Image.LANCZOS).save(out+'/rm.webp',quality=75,method=6)
Image.open(bk+'/nrm.png').convert('RGB').save(out+'/nrm.webp',quality=84,method=6)
P=np.load(bk+'/pos.npy');P=np.stack([P[...,0],P[...,2],-P[...,1]],-1)   # Blender's z up -> the game's y up
AO=np.asarray(Image.open(bk+'/ao.png').convert('L'),np.float32)/255;NY=np.asarray(Image.open(bk+'/nrm.png').convert('RGB'),np.float32)[...,1]/127.5-1
L64=rng.random((64,64,64),dtype=np.float32)
def noise(q):
    i=np.floor(q).astype(np.int32);f=(q-i).astype(np.float32);f=f*f*(3-2*f);i&=63;j=(i+1)&63;x,y,z=(f[...,k]for k in range(3));g=lambda a,b,c:L64[a[...,0],b[...,1],c[...,2]]
    m=lambda a,b,t:a+(b-a)*t
    return m(m(m(g(i,i,i),g(j,i,i),x),m(g(i,j,i),g(j,j,i),x),y),m(m(g(i,i,j),g(j,i,j),x),m(g(i,j,j),g(j,j,j),x),y),z)
def fbm(q,o):
    v=0;a=.5
    for k in range(o):v=v+a*noise(q);q=q*2.03+np.array([1.7,9.2,3.1],np.float32);a*=.5
    return v
smooth=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
blur=lambda a,r:np.asarray(Image.fromarray(np.uint8(np.clip(a,0,1)*255)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
cloud=fbm(P*4,4);t=fbm(P*5,4)*6;x,y,z=P[...,0],P[...,1],P[...,2]
v1=(1-np.abs(np.sin((x*.9+y*1.5+z*.6)*6+t)))**11;v2=(1-np.abs(np.sin((y*2.1-x*1.6+z)*9+fbm(P*9+7,3)*7)))**16;grain=noise(P*420)
c=np.array([238,233,222],np.float32)/255*(.90+.14*cloud)[...,None]
c*=1-(v1*.26+v2*.14)[...,None]*np.array([1,.97,.90],np.float32)
# the painted detail, as fine carved lines: only what is darker than its surroundings, and a touch of the big light and dark
lum=np.asarray(base2.convert('L'),np.float32)/255;d=lum-blur(lum,14);cut=np.clip(-d*2.0,0,.34)-np.clip(d*.5,0,.07);tone=(blur(lum,3)-.5)*.10
c*=(1-cut+tone)[...,None]
# dirt gathers in the folds and washes down, high open edges are rubbed pale
fold=smooth(.80,.15,AO)*(.75+.5*fbm(P*14,3));dirt=np.array([112,102,84],np.float32)/255
c=c*(1-.62*fold[...,None])+dirt*c*.62*fold[...,None]
under=smooth(.1,-.8,NY)*.10;c*=(1-under)[...,None]
foot=smooth(.16,0,y)*smooth(.35,.65,fbm(P*11+3,3));c=c*(1-.28*foot[...,None])+np.array([120,122,88],np.float32)/255*.28*foot[...,None]   # a little moss at the bottom
c*=(.975+.05*grain)[...,None]
Image.fromarray(np.uint8(np.clip(c,0,1)*255)).save(out+'/stone.webp',quality=78,method=6)
