"""The user's telephone (telephone.glb: one grey mesh) split into its parts, repaired and painted after the user's photo.
   python3 -m venv v; v/bin/pip install numpy scipy pillow xatlas fonttools brotli
   v/bin/python make_phone.py FONT.ttf LETTERS.npz stage.npz                  the parts (LETTERS.npz: letters.py, run with Blender; the font: Fredoka as .ttf)
   v/bin/python paint.py stage.npz FONT.ttf out.glb look.jpg                  the pictures, the .glb and a sheet to look at
   then node ../../tools/pack_textured.mjs out.glb ../../models/deco/phone.glb
   Kept exactly as sent: the figure, shoes, pillow, cradle, receiver, lever. New (the sent ones were dented or torn): base, dial with its keys, letters. The cord is made in the game (13zx-phone.js).
   Nodes: Body · Keys (12 keys one after the other, K_ORDER, equal number of points each) · Cradle · Recv (its own frame: origin in the middle of the handle, +y towards the ear end, +z where the two cups open)
   Colour picture 'map' and 'x' (red = height, green = roughness, blue = metal). Everything is painted by where a point lies in space, so a new unwrapping needs no new painting. */"""
import sys,os,json,struct,io,colorsys
import numpy as np,scipy.sparse as sp,xatlas
from scipy.sparse.csgraph import dijkstra
from PIL import Image,ImageDraw,ImageFont,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rast import load,view
HERE=os.path.dirname(os.path.abspath(__file__));FONT,LET,OUT=sys.argv[1:4]
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)])
nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
V,N,F=load(HERE+'/telephone.glb')
a=np.radians(-2.11);Rz=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]);V0,V,N=V,V@Rz.T,N@Rz.T          # it stood a little crooked
# ---------- parts ----------
p=np.arange(len(V))
def root(i):
    while p[i]!=i:p[i]=p[p[i]];i=p[i]
    return i
for i,j,k in F:
    r=root(i);p[root(j)]=r;p[root(k)]=r
r=np.array([root(i) for i in range(len(V))]);fr=r[F[:,0]];u,c=np.unique(fr,return_counts=True);cid=np.zeros(len(F),int)
for i,k in enumerate(np.argsort(-c)):cid[fr==u[k]]=i
FIG,PIL_,BASE,SHL,SHR,LEV,RECV,BTN,CRA=0,3,4,8,9,10,2,14,6
def part(k,W=V):
    f=F[np.isin(cid,k)];q,i=np.unique(f,return_inverse=True);return W[q].copy(),N[q].copy(),i.reshape(-1,3)
# ---------- the figure: which bit of it is what. Seeds clicked in six views, spread over the surface, creases hold them back ----------
VW={'a':(0,20,[.0,.62,.0],.24),'b':(60,10,[.0,.62,.0],.24),'c':(-60,10,[.0,.62,.0],.24),'d':(0,25,[0,.40,.1],.30),'e':(180,5,[0,.62,0],.26),'f':(0,75,[0,.6,0],.26)}
HEAD,EYE,FACE,NOSE,NECK,SHIRT,VEST,GLOVE,DENIM=range(9)
S=[('a',270,30,0),('a',275,66,0),('a',212,62,0),('a',348,100,0),('a',242,100,1),('a',308,112,1),('a',262,125,1),('a',325,120,1),('a',240,175,2),('a',300,205,2),('a',205,250,2),('a',375,250,2),('a',345,200,2),('a',290,300,2),('a',290,245,3),
 ('b',420,60,0),('b',395,60,0),('b',320,50,0),('b',250,40,0),('b',235,95,1),('b',255,110,1),('b',300,160,2),('b',260,250,2),('b',170,200,2),('b',85,175,3),('b',105,185,3),('b',385,215,4),('b',365,190,4),
 ('b',400,300,6),('b',425,200,6),('b',500,160,6),('b',590,230,6),('b',415,420,6),('b',330,330,6),('b',500,280,5),('b',540,400,5),('b',450,320,5),('b',480,480,5),('b',370,330,5),('b',385,400,5),
 ('c',260,60,0),('c',160,60,0),('c',275,130,0),('c',335,95,1),('c',360,70,1),('c',335,125,1),('c',345,110,1),('c',310,180,2),('c',330,280,2),('c',470,200,2),('c',510,190,3),('c',230,190,4),('c',100,200,6),('c',215,330,6),('c',30,240,6),('c',290,330,6),('c',245,320,5),('c',120,420,5),('c',60,350,5),('c',180,500,5),
 ('a',160,170,6),('a',395,140,6),('a',228,350,6),('a',365,350,6),('a',290,345,5),('a',322,372,5),('a',110,420,5),('a',480,390,5),('a',440,260,5),('a',110,260,5),
 ('a',250,450,7),('a',330,415,7),('a',292,392,7),('a',400,480,7),('a',300,530,7),('a',172,490,7),('a',466,480,7),('b',380,520,7),('b',300,490,7),('b',345,440,7),('c',245,530,7),('c',330,460,7),('c',400,500,7),('c',255,410,7),
 ('a',330,580,8),('a',130,610,8),('a',500,590,8),('d',120,340,8),('d',560,360,8),('d',350,330,8),('d',80,600,8),('d',580,600,8),('d',300,250,8),
 ('e',360,60,0),('e',385,95,0),('e',360,165,5),('e',360,300,6),('e',260,300,6),('e',470,250,6),('e',340,480,6),('e',150,400,5),('e',540,400,5),('e',340,545,8),('e',340,600,8),
 ('f',280,200,0),('f',255,110,0),('f',290,380,2),('f',290,480,3)]
G=F[cid==FIG];n=len(G);c=V[G].mean(1);m=np.cross(V[G[:,1]]-V[G[:,0]],V[G[:,2]]-V[G[:,0]]);fa=np.linalg.norm(m,axis=1);m=nz(m);E={}
for k,(i,j,l) in enumerate(G):
    for q in((i,j),(j,l),(l,i)):E.setdefault((min(q),max(q)),[]).append(k)
I,J,L=[np.array(x) for x in zip(*[(k[0],k[1],np.linalg.norm(V[a]-V[b])) for (a,b),k in E.items() if len(k)==2])]
an=np.arccos(np.clip((m[I]*m[J]).sum(1),-1,1));cc=((c[J]-c[I])*(m[I]-m[J])).sum(1)>0;W=np.linalg.norm(c[J]-c[I],axis=1)+np.where(cc,.16,.02)*an
g=sp.csr_matrix((np.r_[W,W],(np.r_[I,J],np.r_[J,I])),(n,n));ids={k:view(V0,G,None,q[0],q[1],640,c=np.array(q[2]),r=q[3],ids=True) for k,q in VW.items()}
sd,lb=zip(*[(ids[v][y,x],l) for v,x,y,l in S if ids[v][y,x]>=0]);sd=np.array(sd);_,_,src=dijkstra(g,indices=sd,min_only=True,return_predecessors=True);mp=dict(zip(sd,lb));lab=np.array([mp.get(s,DENIM) for s in src]);w=L*np.exp(-np.where(cc,2.2,.3)*an);fix=np.zeros(n,bool);fix[sd]=True
for _ in range(20):
    H=np.zeros((n,9));np.add.at(H,(I,lab[J]),w);np.add.at(H,(J,lab[I]),w);H[np.arange(n),lab]+=.12*H.sum(1);q=H.argmax(1);q[fix]=lab[fix];lab=q
fv,fn,ft=part([FIG]);LW=np.zeros((len(fv),9))
for k in range(3):np.add.at(LW,(ft[:,k],lab),fa)
ed=np.unique(np.sort(np.concatenate([ft[:,[0,1]],ft[:,[1,2]],ft[:,[2,0]]]),1),axis=0);A=sp.coo_matrix((np.ones(len(ed)*2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(len(fv),)*2).tocsr();A=sp.diags(1/np.maximum(A.sum(1).A1,1))@A;LW/=LW.sum(1,keepdims=True)+1e-12
for _ in range(2):LW=.5*LW+.5*(A@LW)
# ---------- new parts ----------
def grid(R,close=True):      # rows of points → triangles; R[i,j]: i along the profile, j around
    a,b=R.shape[:2];i,j=np.meshgrid(np.arange(a-1),np.arange(b if close else b-1),indexing='ij');k=(j+1)%b;q=lambda x,y:x*b+y;return R.reshape(-1,3),np.concatenate([np.stack([q(i,j),q(i+1,j),q(i+1,k)],-1).reshape(-1,3),np.stack([q(i,j),q(i+1,k),q(i,k)],-1).reshape(-1,3)])
def norms(v,t,flat=0):
    f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);o=np.zeros_like(v)
    for k in range(3):np.add.at(o,t[:,k],f)
    return nz(o)
def crease(v,t,deg=40):      # hard edges: a point is doubled where its faces turn by more than deg
    f=nz(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]));at=[[] for _ in v];V2=[];N2=[];T2=t.copy();cs=np.cos(np.radians(deg));ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1)
    for k,q in enumerate(t):
        for s in range(3):at[q[s]].append((k,s))
    for i,L_ in enumerate(at):
        gr=[]
        for k,s in L_:
            for h in gr:
                if f[k]@f[h[0][0]]>cs:h.append((k,s));break
            else:gr.append([(k,s)])
        for h in gr:
            o=sum(f[k]*ar[k] for k,_ in h);V2.append(v[i]);N2.append(o/(np.linalg.norm(o)+1e-12))
            for k,s in h:T2[k,s]=len(V2)-1
    return np.array(V2),np.array(N2),T2
C0=np.array([.02,0,.01]);th=np.linspace(0,2*np.pi,88,endpoint=False);dr=np.stack([np.sin(th),0*th,np.cos(th)],1)
top=lambda q:.2435-.2385*q[:,2]                                         # the slanting top the figure sits on
def ring(r,y):
    q=C0+dr*np.asarray(r)[...,None];q[:,1]=y(q) if callable(y) else y;return q
redge=.3215-.018*(1-np.cos(th))                                            # the upper edge, a little nearer behind
def wall(k):
    e=ring(redge,top);b=ring(np.full(88,.384),.017);q=b+(e-b)*k;r=np.hypot(*(q-C0)[:,[0,2]].T)+.010*np.sin(np.pi*k)*-1;s=ring(r,0);s[:,1]=q[:,1];return s
rows=[ring(np.full(88,.36),0.0),ring(np.full(88,.389),0.0),ring(np.full(88,.394),.004),ring(np.full(88,.3945),.010),ring(np.full(88,.391),.0155),ring(np.full(88,.3855),.0165)]+[wall(k) for k in(.02,.14,.3,.48,.66,.82,.93)]
rows+=[ring(redge-.0005,lambda q:top(q)+.001),ring(redge-.004,lambda q:top(q)+.0045),ring(redge-.011,lambda q:top(q)+.0055),ring(redge-.017,lambda q:top(q)+.003),ring(redge-.0195,lambda q:top(q)-.001),ring(redge-.03,lambda q:top(q)-.0015)]+[ring(redge*k,lambda q:top(q)-.0015) for k in(.8,.55,.3,.06)]
bv,bt=grid(np.array(rows));bt=bt[:,::-1] if norms(bv,bt)[88*9][2]<0 else bt;base=crease(bv,bt,50)
DN=nz(np.array([-.031,.824,.565]));UX=nz(np.array([1,0,0])-DN*DN[0]);UY=np.cross(DN,UX);UY=UY if UY[1]>0 else -UY;DC=V[np.unique(F[cid==5])].mean(0)+UX*-.0135+UY*.0105
D3=lambda x,y,h:DC+np.multiply.outer(x,UX)+np.multiply.outer(y,UY)+np.multiply.outer(h,DN)
def lathe(prof,cx=0,cy=0,s=48):
    t=np.linspace(0,2*np.pi,s,endpoint=False);R=np.array([D3(cx+r*np.cos(t),cy+r*np.sin(t),np.full(s,h)) for r,h in prof]);v,q=grid(R);f=norms(v,q);k=s*(len(prof)-1);return(v,q[:,::-1]) if f[k+0]@DN<0 else(v,q)
plate=crease(*lathe([(.146,-.030),(.1515,-.006),(.1520,.000),(.1505,.0032),(.1475,.0045),(.110,.0052),(.0765,.0060),(.0755,.0100),(.0725,.0128),(.0685,.0128),(.0650,.0100),(.0642,.0070),(.0625,.0068),(.0600,.0092),(.0500,.0110),(.0250,.0128),(.0010,.0132)],s=72),35)
KA=np.radians([49+27.6*i for i in range(10)]+[-16,18]);KR=.1135;K_ORDER='1234567890#*';keys=[crease(*lathe([(.0218,.002),(.0222,.0085),(.0210,.0118),(.0180,.0135),(.0100,.0146),(.0008,.0150)],KR*np.cos(q),KR*np.sin(q),22),35) for q in KA]
q=np.load(LET);lv=q['V']*.084;lt=q['T'];ang=lv[:,0]/.352                                      # the letters on the sloping front, round the base
h=.092+lv[:,1]*.92;e=np.array([0,.151,-.0665]);e/=np.linalg.norm(e);kf=(h-.017)/(top(np.array([[0,0,.32]]))[0]-.017);rr=.384+(.3215-.384)*kf-.010*np.sin(np.pi*np.clip(kf,0,1))+.004+lv[:,2]*1.0
let=np.c_[C0[0]+np.sin(ang)*rr,h+lv[:,2]*.38,C0[2]+np.cos(ang)*rr];let=crease(let,lt,48)
# ---------- all of it together ----------
parts=[]                      # name, v, n, t, node, texels (0 = one plain colour), colour of the plain ones, rough, metal
def add(nm,v,n_,t,node='Body',den=0,plain=None,lw=None):parts.append(dict(nm=nm,v=np.asarray(v,float),n=np.asarray(n_,float),t=np.asarray(t),node=node,den=den,plain=plain,lw=lw))
top2=LW.argmax(1);hd=np.isin(lab,[HEAD,EYE,FACE,NOSE,NECK]);gl=lab==GLOVE
for nm,sel,den in(('head',hd,1.5),('hands',gl,1.35),('body',~hd&~gl,1.0)):
    q,i=np.unique(ft[sel],return_inverse=True);add(nm,fv[q],fn[q],i.reshape(-1,3),den=den,lw=LW[q])
for k,nm,dy in((SHL,'shoe',-.021),(SHR,'shoe',-.043)):
    v,n_,t=part([k]);v[:,1]+=dy;add(nm,v,n_,t,den=.95)
v,n_,t=part([PIL_]);add('pillow',v,n_,t,den=.8);add('plate',*plate,den=2.7);add('base',*base,plain=('#141416',.20,0));add('letters',*let,plain=('#b9ab84',.34,.55))
v,n_,t=part([LEV]);add('lever',v,n_,t,plain=('#b4c63a',.30,0));v,n_,t=part([CRA]);add('cradle',v,n_,t,'Cradle',plain=('#141416',.20,0))
for i,k in enumerate(keys):add('key',*k,'Keys',den=2.7)
v,n_,t=part([RECV,BTN]);rq=v.mean(0);ax=nz(np.linalg.svd(v-v.mean(0),full_matrices=False)[2][0]);ax=ax if ax[0]<0 else -ax                 # towards the ear end: away from the cord
cup=v[np.abs((v-rq)@ax)>.2];dn=np.array([0,-1,.28]);dn=nz(dn-ax*(dn@ax));sx=np.cross(ax,dn);RF=np.stack([sx,ax,dn],1)      # columns: its x y z
mid=np.abs((v-rq)@ax)<.09;RO=v[mid].mean(0);vl=(v-RO)@RF;nl=n_@RF;hole=(nl[:,2]>.8)&(np.abs(vl[:,1])>.2);fh=hole[t].all(1)
q,i=np.unique(t[~fh],return_inverse=True);add('recv',vl[q],nl[q],i.reshape(-1,3),'Recv',plain=('#141416',.18,0));q,i=np.unique(t[fh],return_inverse=True);add('cups',vl[q],nl[q],i.reshape(-1,3),'Recv',den=1.2)
print('receiver: origin',RO.round(4).tolist(),'frame',RF.round(4).tolist(),'ear end',vl[vl[:,1]>.2].mean(0).round(3),'mouth end',vl[vl[:,1]<-.2].mean(0).round(3),'length',np.ptp(vl[:,1]).round(3))
print('triangles',{q:sum(len(x['t']) for x in parts if x['node']==q) for q in('Body','Keys','Cradle','Recv')})
# ---------- how open each point lies (soft shade in the folds) ----------
at=[x for x in parts if x['node']!='Recv'];AV=np.concatenate([x['v'] for x in at]);AN=np.concatenate([x['n'] for x in at]);o=0;AT=[]
for x in at:AT.append(x['t']+o);x['o']=o;o+=len(x['v'])
AT=np.concatenate(AT)
def shade(k):
    y=1-2*(k+.5)/64;ph=k*2.399963;d=np.array([np.sqrt(1-y*y)*np.cos(ph),y,np.sqrt(1-y*y)*np.sin(ph)])
    if d[1]<-.45:return 0,0
    az=np.degrees(np.arctan2(d[0],d[2]));el=np.degrees(np.arcsin(d[1]));sz=360;cen=np.array([0,.45,0]);rad=.72;a_,e_=np.radians(az),np.radians(el);f=np.array([np.sin(a_)*np.cos(e_),np.sin(e_),np.cos(a_)*np.cos(e_)]);rt=np.array([np.cos(a_),0,-np.sin(a_)]);up=np.cross(f,rt)
    I_=view(AV,AT,None,az,el,sz,c=cen,r=rad,ids=True);Q=(AV+AN*.006-cen);X=((Q@rt)/rad*.5+.5)*sz;Y=(.5-(Q@up)/rad*.5)*sz;Z=Q@f;xi=np.clip(X.astype(int),0,sz-1);yi=np.clip(Y.astype(int),0,sz-1);t_=I_[yi,xi];tr=AT[np.maximum(t_,0)];P0=AV[tr[:,0]]-cen;nn=np.cross(AV[tr[:,1]]-AV[tr[:,0]],AV[tr[:,2]]-AV[tr[:,0]]);nd=(nn*f).sum(1);dp=P0@f-((Q-P0)@rt*(nn@rt)+(Q-P0)@up*(nn@up))/np.where(np.abs(nd)<1e-9,1e-9,nd)
    vis=(t_<0)|(Z>dp-.004);w_=np.maximum(AN@d,0);return vis*w_,w_
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(2) as pl:R=pl.map(shade,range(64),chunksize=4)
    AO=sum(r[0] for r in R)/np.maximum(sum(r[1] for r in R),1e-6)
    for x in at:x['ao']=AO[x['o']:x['o']+len(x['v'])] if x['nm'] not in('plate','key') else np.ones(len(x['v']))
    for x in parts:x.setdefault('ao',np.ones(len(x['v'])))
    np.savez(OUT,parts=np.array(parts,dtype=object),RO=RO,RF=RF,DC=DC,UX=UX,UY=UY,DN=DN,KA=KA,KR=KR);print('ao',AO.min().round(2),AO.mean().round(2))
