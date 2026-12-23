"""A small kit for plants, in plain numpy (metres, y up, like the game). Everything is a closed shape (leaves are thin lenses), so the
game's ink outline (a slightly bigger shell drawn inside out) works on all of it. Every corner has a colour and a "flex" 0..1:
how loosely it hangs (0 = stem or fruit, 1 = the tip of a leaf); the game's wind uses it. Q = level of detail (0 close by, 1 a few metres away, 2 far off)."""
import math,random
import numpy as np
TAU=math.pi*2
def V(*a):return np.array(a,float)
def nrm(v):
    l=np.linalg.norm(v);return v/l if l>1e-9 else V(0,1,0)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return np.array([x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c])
def mix(a,b,t):return a+(b-a)*t
class M:
    """a mesh being made: triangles with colours per corner"""
    def __init__(s,q=0):s.p=[];s.c=[];s.a=[];s.q=q;s.X=[(np.eye(3),V(0,0,0),1.)]
    def push(s,t=(0,0,0),az=0,tilt=0,taz=0,k=1):
        """move, turn (az, about y), lean (tilt radians towards direction taz) and scale what comes next"""
        R=roty(az)
        if tilt:R=axis(V(math.sin(taz+math.pi/2),0,math.cos(taz+math.pi/2)),tilt)@R
        A,b,z=s.X[-1];s.X.append((A@R,b+A@(V(*t)*z),z*k));return s
    def pop(s):s.X.pop()
    def tri(s,*v):
        A,b,z=s.X[-1]
        P=[A@(x[0]*z)+b for x in v]
        if np.linalg.norm(np.cross(P[1]-P[0],P[2]-P[0]))<1e-10:return
        for x,p in zip(v,P):s.p.append(p);s.c.append(np.clip(x[1],0,1));s.a.append(x[2])
    def quad(s,a,b,c,d):s.tri(a,b,c);s.tri(a,c,d)
def roty(a):c,n=math.cos(a),math.sin(a);return np.array([[c,0,n],[0,1,0],[-n,0,c]])
def axis(u,a):
    u=nrm(u);c,s=math.cos(a),math.sin(a);K=np.array([[0,-u[2],u[1]],[u[2],0,-u[0]],[-u[1],u[0],0]]);return np.eye(3)+s*K+(1-c)*(K@K)
def out(az):return V(math.sin(az),0,math.cos(az))
def spline(P,n):
    """n+1 points on a smooth curve through P"""
    P=[np.array(p,float) for p in P];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];m=len(P)-3;R=[]
    for i in range(n+1):
        t=i/n*m;k=min(int(t),m-1);t-=k;a,b,c,d=P[k:k+4]
        R.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return R
def arc(base,az,L,e0,bend,n,side=0):
    """a curve that leaves base towards az at elevation e0 and droops by bend radians along its length L (side: turns sideways too)"""
    P=[np.array(base,float)];
    for i in range(n):
        t=(i+.5)/n;e=e0-bend*t**1.25;h=az+side*t;P.append(P[-1]+(out(h)*math.cos(e)+V(0,math.sin(e),0))*L/n)
    return P
def tube(m,P,r,col,n=6,flex=0,cap=True,col2=None,point=False):
    """a round stem along P; r: radius or list; flex: number or (from,to); point: ends in a point"""
    N=len(P);r=[r]*N if np.isscalar(r) else [np.interp(i/(N-1),np.linspace(0,1,len(r)),r) for i in range(N)]
    f=(flex,flex) if np.isscalar(flex) else flex;col2=col if col2 is None else col2;u=None;R=[]
    for i in range(N):
        t=nrm(P[min(i+1,N-1)]-P[max(i-1,0)])
        if u is None:u=nrm(np.cross(t,V(.3,.2,1) if abs(t[2])<.9 else V(1,0,0)))
        else:u=nrm(u-t*np.dot(u,t))
        w=np.cross(t,u);k=i/(N-1);c=mix(col,col2,k);a=f[0]+(f[1]-f[0])*k
        if point and i==N-1:R.append([(P[i],c,a)]*n)
        else:R.append([(P[i]+(u*math.cos(TAU*j/n)+w*math.sin(TAU*j/n))*r[i],c,a) for j in range(n)])
    for i in range(N-1):
        for j in range(n):k=(j+1)%n;m.quad(R[i][j],R[i][k],R[i+1][k],R[i+1][j])
    if cap:
        for i,s in((0,0),(N-1,1)):
            c=(P[i],R[i][0][1],R[i][0][2])
            for j in range(n):
                k=(j+1)%n
                m.tri(c,R[i][j],R[i][k]) if s else m.tri(c,R[i][k],R[i][j])
def blob(m,c,ax,rl,rw,col,n=6,k=4,flex=0,col2=None,rib=0,ribs=0,dip=0,shape=None,colf=None,u0=None):
    """an egg round c along ax: half length rl, half width rw; ribs: pumpkin segments (rib deep), dip: dents at both ends"""
    ax=nrm(ax);u=nrm(np.cross(ax,V(0,0,1) if abs(ax[2])<.9 else V(1,0,0))) if u0 is None else nrm(u0-ax*np.dot(u0,ax));w=np.cross(ax,u);col2=col if col2 is None else col2;R=[]
    for i in range(k+1):
        th=math.pi*i/k;y=-math.cos(th);s=math.sin(th);t=(y+1)/2
        if shape:s=s*shape(t)
        row=[]
        for j in range(n):
            a=TAU*j/n;q=1-rib*(.5-.5*math.cos(a*ribs))**1.6 if ribs else 1.
            if ribs:q=1-rib*(1-abs(math.sin(a*ribs/2)))**2.2
            yy=y*(1-dip*max(0,1-s/.62)**1.3) if dip else y
            p=c+ax*yy*rl+(u*math.cos(a)+w*math.sin(a))*s*rw*q
            row.append((p,colf(t,a,q) if colf else mix(col,col2,t),flex))
        R.append(row)
    for i in range(k):
        for j in range(n):h=(j+1)%n;m.quad(R[i][j],R[i][h],R[i+1][h],R[i+1][j])
PROF={'blade':lambda t:min(1,(.45+t*3.2))*max(0,1-t**2.2)**.8,'oval':lambda t:math.sin(math.pi*min(1,t**.8*.98+.02))**.75,
 'heart':lambda t:(math.sin(math.pi*(t*.93+.07)**.62)**.8) if t<1 else 0,'petal':lambda t:(.35+.65*math.sin(math.pi*min(1,t*.95+.05)**1.15))*(1-t**7)}
def leaf(m,P,w,col,tip=None,rib=None,prof='blade',up=None,fold=.25,th=.05,veins=0,flex=(0,1),under=None,roll=0,puff=.0,wave=0,two=.86,base=0,edge=None):
    """a leaf along the points P, w wide (half width): a light midrib, one half a shade darker, `veins` pairs of side veins with the leaf
    puffed up between them; fold: how far the edges stand up; under: colour of its underside"""
    q=m.q;f=PROF[prof];tip=col if tip is None else tip;rib=col*1.5+.02 if rib is None else rib;under=col*.8+.02 if under is None else under;N=len(P)-1
    if veins and q==0:
        T=[0]
        for i in range(veins):a=(i+.35)/(veins+.35)*.92;T+=[a,a+.035]
        T.append(1.);vn=[False]+[i%2==0 for i in range(len(T)-2)]
    elif veins:T=list(np.linspace(0,1,5 if q==1 else 3));vn=[False]*len(T)
    else:T=list(np.linspace(0,1,(N+1) if q==0 else max(2,N//3)+1 if q==1 else 3));vn=[False]*len(T)
    Ps=np.array(P);S=np.linspace(0,1,len(P));at=lambda t:np.array([np.interp(t,S,Ps[:,i]) for i in range(3)])
    rows=[];tot=np.linalg.norm(Ps[-1]-Ps[0])+1e-6
    for i,t in enumerate(T):
        p=at(t);d=nrm(at(min(1,t+.05))-at(max(0,t-.05)));u=V(0,1,0) if up is None else up;s=nrm(np.cross(d,u) if np.linalg.norm(np.cross(d,u))>.05 else np.cross(d,V(.2,.1,1)))
        if roll:s=axis(d,roll*t if prof=='blade' else roll)@s
        n=np.cross(s,d);W=w*f(t);
        if t>=1:W=0
        elif t<=0:W=max(w*base,min(W,w*.5) if prof in('heart','oval') else W)
        W*=1+wave*math.sin(t*23);rows.append((p,d,s,n,W,t))
    a=lambda t,k=0:flex[0]+(flex[1]-flex[0])*min(1,t+k)
    sk=.55 if veins else 0
    def pt(r,s,lift=0):
        p,d,sd,n,W,t=r;return p+sd*s*W+n*(fold*abs(s)**1.4*W+lift*W)+d*(sk*abs(s)*W*(1-t))
    rw=.1 if q==0 else 0
    for i in range(len(rows)-1):
        r,g=rows[i],rows[i+1];c0,c1=mix(col,tip,r[5]),mix(col,tip,g[5]);v=vn[i] and q==0
        for sd,k in((-1,1.),(1,two)):
            A,B=(rib,rib) if v else (c0*k,c1*k);E=(lambda c:c) if edge is None else(lambda c:edge*k)
            cols=[rw,.55,1] if (q==0 and veins) else [rw,1]
            for x,y in zip(cols,cols[1:]):
                lf=puff if(not v and x<1 and x>rw) else 0;l2=puff if(not v and y<1) else 0
                a0=(pt(r,sd*x,0),A,a(r[5]));a1=(pt(g,sd*x,0),B,a(g[5]));b0=(pt(r,sd*y,0 if y==1 else puff*(.4)),E(A) if y==1 else A,a(r[5],.12));b1=(pt(g,sd*y,0 if y==1 else puff*(.4)),E(B) if y==1 else B,a(g[5],.12))
                m.quad(a0,b0,b1,a1) if sd>0 else m.quad(a0,a1,b1,b0)
        if rw:m.quad((pt(r,-rw),rib,a(r[5])),(pt(r,rw),rib,a(r[5])),(pt(g,rw),rib,a(g[5])),(pt(g,-rw),rib,a(g[5])))
        t0=th*min(1,r[4]/w+.25) if 0<r[5]<1 else 0;t1=th*min(1,g[4]/w+.25) if g[5]<1 else 0
        c0b,c1b=(r[0]-r[3]*t0*w,under,a(r[5])),(g[0]-g[3]*t1*w,under,a(g[5]))
        for sd in(-1,1):
            e0,e1=(pt(r,sd),under,a(r[5],.12)),(pt(g,sd),under,a(g[5],.12))
            m.quad(c0b,c1b,e1,e0) if sd>0 else m.quad(c0b,e0,e1,c1b)
def fanleaf(m,c,fwd,up,R,col,rib,under,lobes=5,deep=.3,cup=.16,flex=(.35,1),span=2.62,ser=.05,two=.88):
    """a big round leaf with lobes (pumpkin), held at c by its stalk: a vein runs out to the tip of every lobe, the leaf puffed between them"""
    q=m.q;up=nrm(up);fwd=nrm(fwd-up*np.dot(fwd,up));sd=np.cross(up,fwd);n=lobes*(6 if q==0 else 4 if q==1 else 2);H=[]
    def edge(k):
        a=-span+2*span*k/n;l=(k/n*lobes)%1;l=abs(l-.5)*2      # 0 at the lobe's tip, 1 between two
        r=R*(1-deep*l**1.5)*(1-.16*abs(a)/span)*(1+(ser if k%2 else -ser)*(q==0));return a,r,l
    def P(a,r,h):return c+(fwd*math.cos(a)+sd*math.sin(a))*r+up*h
    E=[edge(k) for k in range(n+1)]
    for k in range(n):
        a,r,l=E[k];b,s,l2=E[k+1];cc=col*(two if (l2>l) else 1);mid=.55
        h=lambda r,l,x:cup*R*(x*r/R)**2+(0 if x==1 else R*.05*l)
        p0,p1=(P(a,r*mid,h(r,l,mid)),cc,mix(flex[0],flex[1],mid)),(P(b,s*mid,h(s,l2,mid)),cc,mix(flex[0],flex[1],mid))
        e0,e1=(P(a,r,h(r,l,1)),cc*1.12,flex[1]),(P(b,s,h(s,l2,1)),cc*1.12,flex[1]);o=(c,cc,flex[0])
        if q<2:m.tri(o,p0,p1);m.quad(p0,e0,e1,p1)
        else:m.tri(o,e0,e1)
        d=(c-up*R*.07,under,flex[0]);m.tri(d,(e1[0],under,flex[1]),(e0[0],under,flex[1]))
    if q==0:
        for i in range(lobes):
            a=-span+2*span*(i+.5)/lobes;r=R*(1-.16*abs(a)/span)*.93;w=.026*R/.2*.2
            for x0,x1,w0,w1 in((0,.55,.035,.026),(.55,1,.026,.0)):
                g=lambda x,s,ww:(P(a,x*r,cup*R*(x*r/R)**2+R*.022)+(-fwd*math.sin(a)+sd*math.cos(a))*s*ww*R,rib,mix(flex[0],flex[1],x))
                m.quad(g(x0,-1,w0),g(x1,-1,w1),g(x1,1,w1),g(x0,1,w0))
def dart(m,p,d,up,L,w,col,tip,flex=(0,1),th=.3):
    """the cheapest leaf (8 triangles): a small closed dart from p along d"""
    d=nrm(d);s=nrm(np.cross(d,up));n=np.cross(s,d);a,b=flex;e=p+d*L-n*L*.06;c=p+d*L*.42;l,r=(c-s*w,col*.86,mix(a,b,.6)),(c+s*w,col,mix(a,b,.6));t=(c+n*w*th,mix(col,tip,.5),mix(a,b,.4));k=(c-n*w*th*.6,col*.8,mix(a,b,.4));o=(p,col,a);e=(e,tip,b)
    m.tri(o,r,t);m.tri(r,e,t);m.tri(e,l,t);m.tri(l,o,t);m.tri(o,k,r);m.tri(r,k,e);m.tri(e,k,l);m.tri(l,k,o)
def spiral(c,ax,r,turns,L,n):
    """a corkscrew (tendril)"""
    ax=nrm(ax);u=nrm(np.cross(ax,V(0,0,1) if abs(ax[2])<.9 else V(1,0,0)));w=np.cross(ax,u);return[c+ax*L*(i/n)+(u*(math.cos(TAU*turns*i/n)-1)+w*math.sin(TAU*turns*i/n))*r*(1-.45*i/n) for i in range(n+1)]
def save(path,parts):
    """parts: name -> M. One glb, a mesh each, colours with the flex as alpha"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True);tot={}
    for name,m in parts.items():
        P=np.array(m.p);n=len(P)
        if not n:continue
        key=np.round(P,5);u,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1)
        F=inv.reshape(-1,3);ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];C=np.column_stack([np.array(m.c),np.array(m.a)]).reshape(-1,3,4)[ok].reshape(-1,4)
        me=bpy.data.meshes.new(name);me.vertices.add(len(u));me.vertices.foreach_set('co',np.column_stack([u[:,0],-u[:,2],u[:,1]]).ravel())
        me.loops.add(len(F)*3);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,len(F)*3,3));me.polygons.foreach_set('loop_total',np.full(len(F),3))
        me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.update()
        at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');at.data.foreach_set('color',C.ravel());me.color_attributes.active_color=at
        o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);tot[name]=len(F)
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,export_materials='NONE',export_yup=True)
    return tot
