"""Soft shapes for the cartoon trees, in plain numpy (metres, y up, like the game): limbs are tapering tubes along smooth curves, with ridges
that wind round them like a rope; they melt into one another (smooth minimum), the whole is turned into a mesh by surface nets."""
import math
import numpy as np
TAU=math.pi*2
def V(*a):return np.array(a,float)
def nrm(v):
    l=np.linalg.norm(v,axis=-1,keepdims=True);return v/np.maximum(l,1e-9)
def sstep(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def wrap(a):return (a+math.pi)%TAU-math.pi
# ---- smooth noise ----
_rs=np.random.RandomState(7);_PT=_rs.rand(64,64,64).astype(np.float32)
def noise(P):
    """value noise, 0..1, for points (...,3)"""
    P=np.asarray(P,np.float32);i=np.floor(P).astype(np.int32);f=P-i;f=f*f*(3-2*f);i&=63;j=(i+1)&63;x0,y0,z0=i[...,0],i[...,1],i[...,2];x1,y1,z1=j[...,0],j[...,1],j[...,2];fx,fy,fz=f[...,0],f[...,1],f[...,2]
    a=_PT[x0,y0,z0]*(1-fx)+_PT[x1,y0,z0]*fx;b=_PT[x0,y1,z0]*(1-fx)+_PT[x1,y1,z0]*fx;c=_PT[x0,y0,z1]*(1-fx)+_PT[x1,y0,z1]*fx;d=_PT[x0,y1,z1]*(1-fx)+_PT[x1,y1,z1]*fx
    return (a*(1-fy)+b*fy)*(1-fz)+(c*(1-fy)+d*fy)*fz
def fbm(P,o=3):
    s=0;a=.5;P=np.asarray(P,np.float32)
    for k in range(o):s=s+a*noise(P*(2.03**k)+k*7.3);a*=.5
    return s/(1-.5**o)
def noise1(x,seed=0):
    """value noise along a line"""
    x=np.asarray(x,float);z=np.zeros(x.shape+(3,));z[...,0]=x;z[...,1]=seed*3.37+.5;z[...,2]=seed*1.91+.5;return noise(z)
def curve(P,n):
    """n+1 points evenly spaced along a smooth curve through P (rows may carry more than 3 numbers, e.g. a radius)"""
    P=np.asarray(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);m=len(P)-1;R=[]
    for i in range(n*6+1):
        t=i/(n*6)*m;k=min(int(t),m-1);t-=k;a,b,c,d=Q[k:k+4]
        R.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    R=np.array(R);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(R[:,:3],axis=0),axis=1))]);s=np.linspace(0,L[-1],n+1)
    return np.column_stack([np.interp(s,L,R[:,j]) for j in range(R.shape[1])]),s
class Limb:
    """a tapering tube. pts: rows (x,y,z,radius). k: how softly it melts into what it grows from. ridges: (how many, how deep, turns per metre, phase)
    knots: (angle, metres along, size, kind): the ridges flow round them like water round a stone"""
    def __init__(s,pts,k=.1,n=None,name='',ridges=None,ref=(0,0,1),knots=()):
        pts=np.asarray(pts,float);L=np.linalg.norm(np.diff(pts[:,:3],axis=0),axis=1).sum();n=n or max(8,int(L/.05));C,s.S=curve(pts,n);s.P=C[:,:3];s.r=np.maximum(C[:,3],.004);s.k=k;s.name=name;s.ridges=ridges;s.knots=list(knots)
        T=np.gradient(s.P,axis=0);s.T=nrm(T);U=np.zeros_like(s.P);u=np.array(ref,float);u=nrm(u-s.T[0]*np.dot(u,s.T[0]))
        for i in range(len(U)):u=u-s.T[i]*np.dot(u,s.T[i]);u=u/np.linalg.norm(u);U[i]=u
        s.U=U;s.W=np.cross(s.T,U);s.L=s.S[-1]
    def at(s,x):
        """the point, the direction and the radius at x metres along"""
        f=lambda A:np.array([np.interp(x,s.S,A[:,i]) for i in range(3)]);return f(s.P),nrm(f(s.T)),float(np.interp(x,s.S,s.r))
    def alongy(s,y):
        """how far along it is at height y"""
        return float(np.interp(y,s.P[:,1],s.S))
    def frame(s,x):
        f=lambda A:nrm(np.array([np.interp(x,s.S,A[:,i]) for i in range(3)]));return f(s.U),f(s.W),f(s.T)
    def surf(s,th,x,out=0.):
        """a point on its skin: angle th, x metres along; and which way is out"""
        c,t,r=s.at(x);u,w,_=s.frame(x);d=u*math.cos(th)+w*math.sin(th);return c+d*(r+out),d
    def ev(s,X):
        """for points X: signed distance, how far along (m), angle round it, radius there"""
        A,B=s.P[:-1],s.P[1:];AB=B-A;L2=(AB**2).sum(1);N=len(X);out=[np.empty(N,np.float32) for _ in range(4)]
        for c0 in range(0,N,60000):
            x=np.asarray(X[c0:c0+60000],np.float32);q=x[:,None,:]-A[None].astype(np.float32);u=np.clip((q*AB[None].astype(np.float32)).sum(2)/L2[None],0,1);d=np.sqrt(((q-u[...,None]*AB[None])**2).sum(2));r=s.r[:-1][None]*(1-u)+s.r[1:][None]*u;e=d-r;j=e.argmin(1);I=np.arange(len(x));uu=u[I,j];dd=d[I,j];rr=r[I,j]
            # where along the curve, smoothly: between the planes square to it at both ends of the piece (else the paint would come in steps)
            for _ in range(2):
                f0=((x-A[j])*s.T[j]).sum(1);f1=((x-B[j])*s.T[j+1]).sum(1);j=np.clip(j-(f0<0)+((f1>0)&(f0>=0)),0,len(A)-1)
            f0=((x-A[j])*s.T[j]).sum(1);f1=((x-B[j])*s.T[j+1]).sum(1);uu=np.clip(f0/np.where(np.abs(f0-f1)<1e-9,1e-9,f0-f1),0,1);rr=s.r[j]*(1-uu)+s.r[j+1]*uu
            v=x-(A[j]+AB[j]*uu[:,None]);U=s.U[j]*(1-uu)[:,None]+s.U[j+1]*uu[:,None];W=s.W[j]*(1-uu)[:,None]+s.W[j+1]*uu[:,None]
            th=np.arctan2((v*W).sum(1),(v*U).sum(1));al=s.S[j]*(1-uu)+s.S[j+1]*uu
            if s.ridges is not None:rr=rr*(1+s.rid(th,al)*np.clip(dd/np.maximum(rr,1e-4),0,1))
            for a,b in zip(out,(dd-rr,al,th,rr)):a[c0:c0+60000]=b
        return out
    def flow(s,th,al):
        """the angle, pushed aside round the knots"""
        r=np.interp(al,s.S,s.r);t=th
        for a,x,sz,*_ in s.knots:
            X=wrap(th-a)*r;Y=(al-x)/1.2;q=X*X+Y*Y;t=t-X*np.minimum(1,(sz*1.12)**2/np.maximum(q,1e-6))/np.maximum(r,.01)*np.exp(-q/(sz*4)**2)
        return t
    def phase(s,th,al):
        """ridge number (whole numbers = the valleys between ridges)"""
        n,dp,tw,ph=s.ridges[:4];tw=np.interp(al/s.L,np.linspace(0,1,len(tw)),tw)*al if not np.isscalar(tw) else tw*al
        return (s.flow(th,al)+ph+tw)*n/TAU+.5
    def rid(s,th,al):
        """round ridges with narrow valleys between them, winding up the limb"""
        dp=s.ridges[1];dp=np.interp(al/s.L,np.linspace(0,1,len(dp)),dp) if not np.isscalar(dp) else dp
        c=np.abs(np.sin(s.phase(th,al)*math.pi));return dp*(np.sqrt(np.maximum(c,1e-6))*1.5-1.05)
class Field:
    """the distance field on a grid of cells of h metres"""
    def __init__(s,lo,hi,h):s.lo=np.array(lo,float);s.h=h;s.n=np.ceil((np.array(hi)-s.lo)/h).astype(int)+1;s.d=np.full(s.n,1.,np.float32)
    def box(s,lo,hi):
        a=np.clip(np.floor((np.array(lo)-s.lo)/s.h).astype(int),0,s.n);b=np.clip(np.ceil((np.array(hi)-s.lo)/s.h).astype(int)+1,0,s.n);return a,b
    def slabs(s,a,b,most=400000):
        """the cells of a box, a few layers at a time: (slice, points)"""
        w=max(1,int(most/max(1,(b[1]-a[1])*(b[2]-a[2]))))
        for x in range(a[0],b[0],w):
            y=min(b[0],x+w);g=[s.lo[i]+np.arange(*(q if i else(x,y)))*s.h for i,q in enumerate(zip(a,b))];yield np.s_[x:y,a[1]:b[1],a[2]:b[2]],np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3).astype(np.float32)
    def add(s,limb,mg=.16):
        """melt a limb in, looking only at the cells near it"""
        a,b=s.box((limb.P-limb.r[:,None]).min(0)-mg,(limb.P+limb.r[:,None]).max(0)+mg)
        if (b<=a).any():return
        for S,G in s.slabs(a,b):
            keep=np.zeros(len(G),bool)
            for i in range(0,len(limb.P),2):keep|=((G-limb.P[i])**2).sum(1)<(limb.r[i]*1.25+mg+.06)**2
            if not keep.any():continue
            d=np.full(len(G),1.,np.float32);d[keep]=limb.ev(G[keep])[0];q=s.d[S];s.d[S]=smin(q,d.reshape(q.shape),limb.k)
    def op(s,lo,hi,f):
        """change the field inside a box: f(points, distances) -> distances"""
        a,b=s.box(lo,hi)
        if (b<=a).any():return
        for S,G in s.slabs(a,b):q=s.d[S];s.d[S]=f(G,q.reshape(-1)).reshape(q.shape)
    def ball(s,c,r,k=.05,sub=False,ax=None):
        """melt in (or scoop out) an egg: r a number or 3 half axes; ax: rows = its axes"""
        c=np.array(c,float);r=np.array([r]*3,float) if np.isscalar(r) else np.array(r,float);m=r.max()+k+.05
        def f(G,d):
            q=G-c
            if ax is not None:q=q@np.array(ax).T
            l=np.linalg.norm(q/r,axis=1);e=l*(l-1)/np.maximum(np.linalg.norm(q/r**2,axis=1),1e-6);return smax(d,-e,k) if sub else smin(d,e,k)
        s.op(c-m,c+m,f)
    def ev(s,P):
        """the distance at any points (between the cells smoothly)"""
        q=(np.asarray(P,float)-s.lo)/s.h;q=np.clip(q,0,np.array(s.n)-1.001);i=q.astype(int);f=q-i;D=s.d;x,y,z=i[:,0],i[:,1],i[:,2];a,b,c=f[:,0],f[:,1],f[:,2]
        g=lambda dx,dy,dz:D[x+dx,y+dy,z+dz]
        return((g(0,0,0)*(1-a)+g(1,0,0)*a)*(1-b)+(g(0,1,0)*(1-a)+g(1,1,0)*a)*b)*(1-c)+((g(0,0,1)*(1-a)+g(1,0,1)*a)*(1-b)+(g(0,1,1)*(1-a)+g(1,1,1)*a)*b)*c
    def nor(s,P,e=None):
        e=e or s.h*1.2;P=np.asarray(P,float);I=np.eye(3)*e;return nrm(np.stack([s.ev(P+I[i])-s.ev(P-I[i]) for i in range(3)],1))
    def onto(s,P,n=3):
        """points moved onto the skin"""
        for _ in range(n):P=P-s.nor(P)*s.ev(P)[:,None]
        return P
    def ao(s,P,N,steps=(.03,.07,.15,.30)):
        """how open to the air each point is (0..1), felt with the distance field"""
        o=0;w=0
        for q in steps:e=s.ev(P+N*q);o=o+np.clip((q-e)/q,0,1);w+=1
        return np.clip(1-o/w*1.15,0,1)
    def mesh(s):
        """surface nets: one point in every cell the skin passes through, joined into quads"""
        D=s.d;In=D<0;nx,ny,nz=D.shape;cnt=np.zeros((nx-1,ny-1,nz-1),np.uint8);K=[];X=[]
        for ax in range(3):
            A=[slice(None)]*3;B=[slice(None)]*3;A[ax]=slice(0,-1);B[ax]=slice(1,None);a,b=D[tuple(A)],D[tuple(B)];x=In[tuple(A)]!=In[tuple(B)];I=np.argwhere(x);t=(a[x]/(a[x]-b[x]))
            p=I.astype(np.float32);p[:,ax]+=t;o=[i for i in range(3) if i!=ax]
            for da in(0,1):
                for db in(0,1):
                    J=I.copy();J[:,o[0]]-=da;J[:,o[1]]-=db;ok=((J>=0)&(J<np.array(cnt.shape))).all(1);K.append(J[ok]);X.append(p[ok])
        K=np.vstack(K);X=np.vstack(X);key=np.ravel_multi_index(K.T,cnt.shape);u,inv=np.unique(key,return_inverse=True);inv=inv.reshape(-1);n=np.bincount(inv);P=np.stack([np.bincount(inv,X[:,i])/n for i in range(3)],1);idx=np.full(cnt.size,-1,np.int32);idx[u]=np.arange(len(u));idx=idx.reshape(cnt.shape);P=P*s.h+s.lo;F=[]
        for ax in range(3):
            A=[slice(None)]*3;B=[slice(None)]*3;A[ax]=slice(0,-1);B[ax]=slice(1,None);a,b=In[tuple(A)],In[tuple(B)];o=[(ax+1)%3,(ax+2)%3]
            for m,fl in((a&~b,0),(~a&b,1)):
                I=np.argwhere(m);I=I[(I[:,o[0]]>0)&(I[:,o[1]]>0)&(I[:,o[0]]<cnt.shape[o[0]])&(I[:,o[1]]<cnt.shape[o[1]])]
                def g(u,v):J=I.copy();J[:,o[0]]-=u;J[:,o[1]]-=v;return idx[tuple(J.T)]
                q=np.stack([g(1,1),g(0,1),g(0,0),g(1,0)],1);q=q if fl==0 else q[:,::-1];F.append(q)
        F=np.vstack(F);F=F[(F>=0).all(1)];return P,F
