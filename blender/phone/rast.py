# a tiny software renderer to look at a mesh (uv + tex: with its picture, C then the shade of each point): view(V,F,C,az,el,size,center,radius) -> picture. C = colour a face or a point (0..1)
import numpy as np
from PIL import Image
def load(f):
    import struct,json
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n+8;B=b[o:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        return np.frombuffer(B,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    p=j['meshes'][0]['primitives'][0];return acc(p['attributes']['POSITION']).astype(np.float64),acc(p['attributes']['NORMAL']).astype(np.float64),acc(p['indices']).reshape(-1,3).astype(np.int64)
def view(V,F,C=None,az=0,el=10,S=700,c=None,r=None,light=(.45,.75,.6),N=None,ids=False,uv=None,tex=None,bw=False):
    a,e=np.radians(az),np.radians(el);f=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);rt=np.array([np.cos(a),0,-np.sin(a)]);up=np.cross(f,rt)
    if c is None:c=(V.min(0)+V.max(0))/2
    if r is None:r=np.linalg.norm(V.max(0)-V.min(0))/2*.86
    P=(V-c)@np.stack([rt,up,f],1);X=(P[:,0]/r*.5+.5)*S;Y=(.5-P[:,1]/r*.5)*S;Z=P[:,2]
    T=V[F];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;L=np.array(light);L=rt*L[0]+up*L[1]+f*L[2];L/=np.linalg.norm(L)
    zb=np.full((S,S),-1e9);im=np.full((S,S),-1,int);W=np.zeros((S,S,2))
    x=X[F];y=Y[F];z=Z[F];x0=np.clip(np.floor(x.min(1)).astype(int),0,S-1);x1=np.clip(np.ceil(x.max(1)).astype(int),0,S-1);y0=np.clip(np.floor(y.min(1)).astype(int),0,S-1);y1=np.clip(np.ceil(y.max(1)).astype(int),0,S-1)
    D=(y[:,1]-y[:,2])*(x[:,0]-x[:,2])+(x[:,2]-x[:,1])*(y[:,0]-y[:,2]);ok=(np.abs(D)>1e-9)&(n@f>-.02)&(x.max(1)>=0)&(x.min(1)<S)&(y.max(1)>=0)&(y.min(1)<S)
    for i in np.nonzero(ok)[0]:
        gx=np.arange(x0[i],x1[i]+1)+.5;gy=(np.arange(y0[i],y1[i]+1)+.5)[:,None];u=((y[i,1]-y[i,2])*(gx-x[i,2])+(x[i,2]-x[i,1])*(gy-y[i,2]))/D[i];v=((y[i,2]-y[i,0])*(gx-x[i,2])+(x[i,0]-x[i,2])*(gy-y[i,2]))/D[i];w=1-u-v
        m=(u>=-1e-6)&(v>=-1e-6)&(w>=-1e-6);d=u*z[i,0]+v*z[i,1]+w*z[i,2];b=zb[y0[i]:y1[i]+1,x0[i]:x1[i]+1];m&=d>b
        if m.any():b[m]=d[m];im[y0[i]:y1[i]+1,x0[i]:x1[i]+1][m]=i;W[y0[i]:y1[i]+1,x0[i]:x1[i]+1][m]=np.stack([u,v],-1)[m]
    if bw:return im,W,zb
    if ids:return im
    s=im>=0;o=np.full((S,S,3),.93);k=im[s];u,v=W[s][:,0:1],W[s][:,1:2]
    if N is not None:q=N[F[k,0]]*u+N[F[k,1]]*v+N[F[k,2]]*(1-u-v);q/=np.linalg.norm(q,axis=1,keepdims=True)+1e-9
    else:q=n[k]
    if tex is not None:
        q2=uv[F[k,0]]*u+uv[F[k,1]]*v+uv[F[k,2]]*(1-u-v);H_,W_=tex.shape[:2];cc=tex[np.clip((q2[:,1]*H_).astype(int),0,H_-1),np.clip((q2[:,0]*W_).astype(int),0,W_-1)]
        if C is not None:cc=cc*(C[F[k,0]]*u+C[F[k,1]]*v+C[F[k,2]]*(1-u-v))
    elif C is None:cc=np.full((len(k),3),.75)
    elif len(C)==len(F) and len(F)!=len(V):cc=C[k]
    else:cc=C[F[k,0]]*u+C[F[k,1]]*v+C[F[k,2]]*(1-u-v)
    h=np.clip(q@L,0,1)[:,None];o[s]=np.clip(cc*(.38+.72*h)+.10*h**24,0,1);return Image.fromarray((o*255).astype(np.uint8))
