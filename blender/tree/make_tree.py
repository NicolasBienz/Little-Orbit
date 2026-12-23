"""The cartoon trees (item 'pine'), made from scratch. Run with Blender's Python from the repo root:
    /tmp/bl/bin/python blender/tree/make_tree.py -- /tmp/ctree [0 1 2 3 4] [--quick]
Writes /tmp/ctree/ctree.glb (then node tools/pack_textured.mjs /tmp/ctree/ctree.glb models/ctree.glb) and images/ctree_<n>.webp straight into the repo (--quick: into /tmp/ctree).
shapes.py = the drawings, sdf.py = soft shapes and meshing, extras.py = what lives on the tree, paint.py = the bark.
Meshes: w<tree>_<detail> trunk, limbs, roots and what lives on them · s<tree> the stump. Twigs, leaves, blossom and heaps are grown by the game (12p2-trees.js) from the numbers
in the scene's extras: clumps (the puffs: middle, half sizes), ends (for each puff the end of the limb that carries it: place, direction, thickness, and 1 if a longer bough has to
reach over to it first), axis (the trunk's middle and thickness every 10 cm up)."""
import bpy,sys,os,json,math,struct,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import numpy as np
from sdf import *
from shapes import TREES
import paint,extras as X
from extras import SIZE,TOP
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['/tmp/ctree'];OUT=A[0];os.makedirs(OUT,exist_ok=True);QUICK='--quick' in A;WHICH=[int(a) for a in A[1:] if a.isdigit()] or list(range(len(TREES)));IMGS=OUT if QUICK else os.path.join(HERE,'..','..','images')
H=.017 if QUICK else .0125;TRIS=(7400,1500,460);CUT=.36   # CUT: how high the axe leaves the stump
def skeleton(T):
    rs=np.random.RandomState(T['seed']);tr=Limb(T['trunk'],k=.001,name='trunk',ridges=T['ridges']);tr.knots=[(a,tr.alongy(y),s,k) for a,y,s,k in T['knots']];L=[tr]
    if 'trunk2' in T:t2=Limb(T['trunk2'],k=.05,name='trunk2',ridges=T['ridges']);t2.knots=[(a,t2.alongy(y),s,k) for a,y,s,k in T.get('knots2',[])];L.append(t2)
    for az,ln,r,w in T['roots']:
        o=lambda q,a=0:(math.sin(az+a)*q,math.cos(az+a)*q);p=[]
        for q,y,rr,a in((.09,.34,r*.9,0),(.25,.15,r*.98,w*.4),(ln*.50,.045,r*.74,w*1.5),(ln*.75,.03,r*.60,w*.1),(ln,-.06,r*.32,-w*1.8)):x,z=o(q,a);p.append((x,y,z,rr))
        L.append(Limb(p,k=.13,name='root',ridges=(3,.06,.4,rs.rand()*6)))
    for n,p in T['limbs'].items():L.append(Limb(p,k=.10 if n!='curl' else .05,name=n,ridges=(4,(.08,.055,.03),1.2,rs.rand()*6)))
    for p in T['stubs']:L.append(Limb(p,k=.06,name='stub',ridges=(4,.05,.8,1)))
    return L
def field(T,L):
    lo=np.min([(l.P-l.r[:,None]).min(0) for l in L],0)-.05;hi=np.max([(l.P+l.r[:,None]).max(0) for l in L],0)+.05;lo[1]=max(lo[1],-.12);F=Field(lo,hi,H)
    for l in L:F.add(l)
    tr=L[0]
    for l in L:
        for a,x,sz,kd in l.knots:
            p,d=l.surf(a,x);t=l.frame(x)[2];ax=[np.cross(t,d),t,d]
            if kd=='k':F.ball(p-d*sz*.22,(sz*1.25,sz*1.45,sz*.80),.045,ax=ax);F.ball(p+d*sz*.70,(sz*.60,sz*.70,sz*.62),.025,True,ax)
            else:F.ball(p-d*sz*.42,(sz*1.25,sz*1.35,sz*.72),.05,ax=ax)
        if l.name=='stub':   # broken off flat
            e,t=l.P[-1],l.T[-1];q=l.r[-1]+.06;F.op(e-q*1.6,e+q*1.6,lambda G,d:np.where((G-e)@t>-.10,smax(d,((G-e)@t-.012).astype(np.float32),.014),d))
    if T.get('face'):
        a,y=T['face'];x=tr.alongy(y)
        def at(dx,dy,out,r,k,sub=False):
            R=tr.at(x+dy)[2];p,d=tr.surf(a+dx/R,x+dy,out);t=tr.frame(x+dy)[2];F.ball(p,r,k,sub,[np.cross(t,d),t,d])
        for s in(-1,1):at(.108*s,.004,-.030,(.074,.050,.058),.022);at(.150*s,-.105,-.030,(.050,.044,.044),.05)
        at(0,-.040,-.006,(.040,.062,.056),.030);at(0,-.076,.010,(.046,.036,.050),.022);at(.004,-.165,.012,(.034,.026,.044),.018,True)
    if T.get('hollow'):
        a,y,w,h=T['hollow'];x=tr.alongy(y);p,d=tr.surf(a,x);t=tr.frame(x)[2];ax=[np.cross(t,d),t,d];F.ball(p-d*.10,(w*1.42,h*1.34,.17),.05,ax=ax);F.ball(p-d*.03,(w,h,.24),.035,True,ax)
    return F
def reduce(P,Q,n):
    """fewer triangles, keeping the shape (Blender's Decimate)"""
    me=bpy.data.meshes.new('r');F=np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]]) if Q.shape[1]==4 else Q;me.vertices.add(len(P));me.vertices.foreach_set('co',np.asarray(P,np.float32).ravel());me.loops.add(len(F)*3);me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,len(F)*3,3,dtype=np.int32));me.polygons.foreach_set('loop_total',np.full(len(F),3,np.int32));me.update(calc_edges=True)
    o=bpy.data.objects.new('r',me);bpy.context.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(F));dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();e.calc_loop_triangles();p=np.empty(len(e.vertices)*3,np.float32);e.vertices.foreach_get('co',p);f=np.empty(len(e.loop_triangles)*3,np.int32);e.loop_triangles.foreach_get('vertices',f);p=p.reshape(-1,3).copy();f=f.reshape(-1,3).copy()
    bpy.data.objects.remove(o);bpy.data.meshes.remove(me);return p,f
def owner(P,F,L):
    """which limb each triangle belongs to"""
    C=P[F].mean(1);D=np.full((len(L),len(C)),9.,np.float32)
    for i,l in enumerate(L):
        n=((C>l.P.min(0)-l.r.max()-.12)&(C<l.P.max(0)+l.r.max()+.12)).all(1)
        if n.any():D[i,n]=l.ev(C[n])[0]
    return D.argmin(0)
DENS=dict(trunk=(1.55,.80),trunk2=(1.55,.80),root=(1.0,.62),stub=(1.2,.8),curl=(1.1,.7),limb=(.95,.55))   # how finely each kind is painted: overall, and along (the strokes run along)
def unroll(P,F,L,own):
    """every limb's skin rolled out flat: corners as (metres round, metres along), cut along its back"""
    UV=np.zeros((len(F),3,2),np.float32)
    for i,l in enumerate(L):
        t=np.nonzero(own==i)[0]
        if not len(t):continue
        v=np.unique(F[t]);d,al,th,r=l.ev(P[v]);m=np.full(len(P),-1);m[v]=np.arange(len(v));k=m[F[t]];a=th[k];s=al[k];a=a[:,:1]+wrap(a-a[:,:1]);c=a.mean(1,keepdims=True);a=a-np.round(c/TAU)*TAU;ds,al_=DENS.get(l.name,DENS['limb']);rr=(np.interp(s,l.S,l.r)*.3+l.r.mean()*.7)*ds;UV[t]=np.stack([a*rr,s*ds*al_],-1)
    return UV
def pack(R,W,Ht,m=4):
    """places for the rolled-out skins (width, height in metres) in a W x Ht picture: (pixels a metre, [(x,y,turned)]). Each goes where it wastes least (largest free boxes)"""
    def go(S):
        fr=[(0,0,W,Ht)];o=[None]*len(R)
        for i in sorted(range(len(R)),key=lambda i:-max(R[i])*min(R[i])**.5):
            best=None
            for tn in(0,1):
                w,h=R[i][0]*S+2*m,R[i][1]*S+2*m
                if tn:w,h=h,w
                w,h=math.ceil(w),math.ceil(h)
                for x,y,a,b in fr:
                    if w<=a and h<=b:
                        k=(min(a-w,b-h),max(a-w,b-h))
                        if best is None or k<best[0]:best=(k,x,y,w,h,tn)
            if best is None:return None
            _,x,y,w,h,tn=best;o[i]=(x,y,tn);nf=[]
            for a,b,c,d in fr:
                if x>=a+c or x+w<=a or y>=b+d or y+h<=b:nf.append((a,b,c,d));continue
                if x>a:nf.append((a,b,x-a,d))
                if x+w<a+c:nf.append((x+w,b,a+c-x-w,d))
                if y>b:nf.append((a,b,c,y-b))
                if y+h<b+d:nf.append((a,y+h,c,b+d-y-h))
            fr=[f for k,f in enumerate(nf) if not any(j!=k and g[0]<=f[0] and g[1]<=f[1] and g[0]+g[2]>=f[0]+f[2] and g[1]+g[3]>=f[1]+f[3] and (g!=f or j<k) for j,g in enumerate(nf))]
        return o
    a,b=20.,900.
    for _ in range(18):
        c=(a+b)/2
        if go(c):a=c
        else:b=c
    return a,go(a)
def place(UV,own,R0,S,O,m=4):
    """metres to picture"""
    T=np.zeros_like(UV)
    for i,o in enumerate(O):
        t=own==i
        if o is None or not t.any():continue
        x=(UV[t]-R0[i])*S+m;x=x[...,::-1] if o[2] else x;T[t]=x+np.array(o[:2])
    return T
def corners(P,N,F,T):
    """vertices split where the skins are cut"""
    k=np.column_stack([F.ravel(),np.round(T.reshape(-1,2)*8).astype(np.int64)]);u,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);v=F.ravel()[ix];return P[v],N[v],np.clip(T.reshape(-1,2)[ix]/SIZE,0,1),inv.reshape(-1,3).astype(np.uint32)
def bake(P,F,T,Fd,L,Tr):
    """paint the picture: every texel's place on the tree, then what the painter puts there"""
    pos=np.zeros((TOP,SIZE,3),np.float32);have=np.zeros((TOP,SIZE),bool)
    for f,t in zip(F,T):
        lo=np.maximum(np.floor(t.min(0)-1.5).astype(int),0);hi=np.minimum(np.ceil(t.max(0)+1.5).astype(int),(SIZE,TOP))
        if (hi<=lo).any():continue
        j,i=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]];x=i+.5;y=j+.5;a,b,c=t;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-6:continue
        v=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d;w=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;u=1-v-w;e=1.2/max(4,math.sqrt(abs(d)));ok=(u>-e)&(v>-e)&(w>-e);o=ok&(~have[j,i]|((u>0)&(v>0)&(w>0)))
        pos[j[o],i[o]]=(u[...,None]*P[f[0]]+v[...,None]*P[f[1]]+w[...,None]*P[f[2]])[o];have[j[o],i[o]]=True
    X=pos[have].astype(float);X=np.where((X[:,1]>-.10)[:,None],Fd.onto(X,2),X);N=Fd.nor(X);C=np.empty((len(X),3))
    for k in range(0,len(X),150000):C[k:k+150000]=paint.bark(X[k:k+150000],N[k:k+150000],Fd,L,Tr)
    im=np.zeros((SIZE,SIZE,3));im[:TOP][have]=C;h=np.zeros((SIZE,SIZE),bool);h[:TOP]=have
    for _ in range(10):   # run the paint over the edges
        s=np.zeros_like(im);n=np.zeros(h.shape)
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,1),(1,-1),(-1,-1)):q=np.roll(h,(dy,dx),(0,1));s+=np.roll(im,(dy,dx),(0,1))*q[...,None];n+=q
        g=~h&(n>0);g[TOP:]=False;im[g]=(s[g]/n[g][:,None]);h|=g
    im[:TOP][~h[:TOP]]=paint.SHADE;im[TOP:]=paint.strip();return im,have.mean()
def saveimg(im,path):
    np.save(os.path.join(OUT,os.path.basename(path)[:-5]+'.npy'),(np.clip(im,0,1)*255+.5).astype(np.uint8));h,w=im.shape[:2];b=bpy.data.images.new('t',w,h,alpha=False);px=np.ones((h,w,4),np.float32);px[...,:3]=im[::-1];b.pixels.foreach_set(px.ravel());b.file_format='WEBP';b.save(filepath=path,quality=80);bpy.data.images.remove(b)
def glb(path,meshes,extras):
    """a plain .glb: name -> (points, normals, places in the picture, triangles)"""
    B=b'';V_=[];Ac=[];Me=[];No=[]
    def acc(a,t,ct,mm=False):
        nonlocal B
        B+=b'\0'*(-len(B)%4);V_.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes));B+=a.tobytes();d=dict(bufferView=len(V_)-1,componentType=ct,count=len(a) if t!='SCALAR' else a.size,type=t)
        if mm:d.update(min=[float(x) for x in a.min(0)],max=[float(x) for x in a.max(0)])
        Ac.append(d);return len(Ac)-1
    for n,(P,N,T,F) in meshes.items():at=dict(POSITION=acc(P.astype(np.float32),'VEC3',5126,True),NORMAL=acc(N.astype(np.float32),'VEC3',5126),TEXCOORD_0=acc(T.astype(np.float32),'VEC2',5126));Me.append(dict(name=n,primitives=[dict(attributes=at,indices=acc(F.astype(np.uint32).ravel(),'SCALAR',5125))]));No.append(dict(name=n,mesh=len(Me)-1))
    J=dict(asset=dict(version='2.0',generator='blender/tree/make_tree.py'),scene=0,scenes=[dict(nodes=list(range(len(No))),extras=extras)],nodes=No,meshes=Me,accessors=Ac,bufferViews=V_,buffers=[dict(byteLength=len(B))]);j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);B+=b'\0'*(-len(B)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+B)
def join(*M):
    P=[];N=[];T=[];F=[];n=0
    for p,q,t,f in M:
        if len(p):P.append(p);N.append(q);T.append(t);F.append(f+n);n+=len(p)
    return np.vstack(P),np.vstack(N),np.vstack(T),np.vstack(F)
def living(T,L,Fd,q):
    """mushrooms, nest, acorns"""
    m=X.Mesh();tr=L[0];rs=np.random.RandomState(T['seed']+5)
    def skin(a,y):
        x=tr.alongy(y);c,_,r=tr.at(x);u,w,t=tr.frame(x);d=u*math.cos(a)+w*math.sin(a);p=c+d*(r+.25)
        for _ in range(24):
            e=Fd.ev(p[None])[0]
            if e<.002:break
            p=p-d*e*.8
        n=Fd.nor(p[None],.05)[0];n=nrm(n-V(0,n[1]*.8,0));return p,n
    for a,y,R in T['mush']:p,n=skin(a,y);up=nrm(V(0,1,0)-n*n[1]+n*.10);X.shelf(m,p,nrm(n),up,R,q)
    if T.get('nest'):X.nest(m,V(*T['nest']),.155,rs,q)
    if T.get('hollow') and q<2:
        a,y,w,h=T['hollow'];x=tr.alongy(y);p,d=tr.surf(a,x);t=tr.frame(x)[2];s=np.cross(t,d)
        for dx,dy,o,ax,z in((-.045,-.118,-.045,s*.5+t*.9+d*.3,.040),(.045,-.122,-.030,-s*.8+t*.5+d*.5,.042),(.0,-.062,-.075,d*.9+t*.3,.038)):X.acorn(m,p+s*dx+t*dy+d*o,ax,z,q)
    return m.arrays()
def shade(T,L,P,N):
    """the hollow is sheltered: its inside faces down as far as light and snow are concerned"""
    if not T.get('hollow'):return N
    a,y,w,h=T['hollow'];tr=L[0];x=tr.alongy(y);p,d=tr.surf(a,x);t=tr.frame(x)[2];sd=np.cross(t,d);q=P-p;k=np.hypot((q@sd)/w,(q@t)/h);z=q@d;i=(k<1.02)&(z<-.025)&(z>-.36);N=N.copy();N[i,1]=np.minimum(N[i,1],0)-.6;return nrm(N)
def stump(T,L,Fd,R0,S,O):
    """what the axe leaves: the same foot cut off flat, rings on top"""
    d0=Fd.d;y=Fd.lo[1]+np.arange(Fd.n[1])*Fd.h;m=int(np.searchsorted(y,CUT+.12));G=Field(Fd.lo,Fd.lo+V(*((np.array(Fd.n)-1)*Fd.h)),Fd.h);G.n=np.array([Fd.n[0],m,Fd.n[2]]);x=Fd.lo[0]+np.arange(Fd.n[0])*Fd.h;cut=(y[:m][None,:,None]-CUT-x[:,None,None]*.05).astype(np.float32);G.d=smax(d0[:,:m],cut,.012).astype(np.float32)
    P,Q=G.mesh();p,f=reduce(P,Q,900);n=G.nor(p,.03);fn=nrm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]));c=p[f].mean(1);top=(fn[:,1]>.75)&(c[:,1]>CUT-.045+c[:,0]*.05)
    w=corners(p,n,f[~top],place(unroll(p,f[~top],L,owner(p,f[~top],L)),owner(p,f[~top],L),R0,S,O))
    v,iv=np.unique(f[top],return_inverse=True);q=p[v];C=(q.min(0)+q.max(0))/2;r=np.abs(q[:,[0,2]]-C[[0,2]]).max(0);u=(q[:,[0,2]]-C[[0,2]])/r*.5*.965+.5;t=np.array([X.cell('end',a,b,0) for a,b in u]);return join(w,(q,np.tile(V(0,1,0),(len(q),1)),t,iv.reshape(-1,3).astype(np.uint32)))
def axis(T,L):
    """the trunk's middle and how thick it is, every 10 cm up: x, z, r"""
    o=[]
    for y in np.arange(0,2.01,.1):
        q=[]
        for l in L[:2]:
            if l.name[:5]=='trunk':c,_,r=l.at(l.alongy(y));q.append((c[0],c[2],r))
        c=np.mean([a[:2] for a in q],0);o+=[round(float(c[0]),3),round(float(c[1]),3),round(float(max(np.hypot(a[0]-c[0],a[1]-c[1])+a[2] for a in q)),3)]
    return o
def ends(T,L):
    """which limb's end carries each puff"""
    C0=[];o=[]
    for l in L:
        if l.name in('root','stub','curl'):continue
        for x in np.linspace(l.L*(.62 if l.name[:5]!='trunk' else .86),l.L,8):p,t,r=l.at(x);C0.append((p,t,r,x>l.L*.97))
    for c in T['clumps']:
        C,R=V(*c[:3]),V(*c[3:]);p,t,r,e=min(C0,key=lambda q:np.linalg.norm((q[0]-C)/R)+(0 if q[3] else .12));o.append([round(float(x),3) for x in(*p,*t,r)]+[int(np.linalg.norm((p-C)/R)>.75 or not e)])
    return o
def main():
    M={};E=dict(trees=[])
    for i in WHICH:
        T=TREES[i];t0=time.time();L=skeleton(T);Fd=field(T,L);P,Q=Fd.mesh();p0,f0=reduce(P,Q,TRIS[0]);p0=np.where((p0[:,1]>-.10)[:,None],Fd.onto(p0.astype(float),2),p0);ow=owner(p0,f0,L);UV=unroll(p0,f0,L,ow)
        R0=[];R=[]
        for k in range(len(L)):
            t=ow==k
            if t.any():a,b=UV[t].reshape(-1,2).min(0)-.004,UV[t].reshape(-1,2).max(0)+.004;R0.append(a);R.append(tuple(b-a))
            else:R0.append(np.zeros(2));R.append((0,0))
        ix=[k for k in range(len(L)) if R[k][0]>0];S,o=pack([R[k] for k in ix],SIZE,TOP);O=[None]*len(L)
        for k,q in zip(ix,o):O[k]=q
        T0=place(UV,ow,R0,S,O);im,cov=bake(p0,f0,T0,Fd,L,T);saveimg(im,os.path.join(IMGS,'ctree_%d.webp'%i));wood=[corners(p0,shade(T,L,p0,Fd.nor(p0,.04)),f0,T0)]
        for q in(1,2):p1,f1=reduce(P,Q,TRIS[q]);o1=owner(p1,f1,L);wood.append(corners(p1,shade(T,L,p1,Fd.nor(p1,.05)),f1,place(unroll(p1,f1,L,o1),o1,R0,S,O)))
        M['s%d'%i]=stump(T,L,Fd,R0,S,O)
        for q in(0,1,2):M['w%d_%d'%(i,q)]=join(wood[q],living(T,L,Fd,q))
        E['trees'].append(dict(id=i,name=T['name'],clumps=[[round(float(x),3) for x in c] for c in T['clumps']],ends=ends(T,L),axis=axis(T,L)))
        print(T['name'],'%.0fs'%(time.time()-t0),'raw',len(Q)*2,'| wood',[len(w[3]) for w in wood],'stump',len(M['s%d'%i][3]),'| trunk %.1f mm a texel, limbs %.1f, %.0f%% used'%(1000/S/1.55,1000/S/.95,cov*100),flush=True)
    glb(os.path.join(OUT,'ctree.glb'),M,E)
if __name__=='__main__':main()
