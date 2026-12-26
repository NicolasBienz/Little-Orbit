"""The user's own statue "why did the chicken cross the road" (their model: 1 million triangles, 45 MB) made fit for the game:
the wall behind the road cut away, the road's missing foot, a real beak, the wing that went through the wall finished, the back leg filled, few triangles, one picture.
  python -I build.py -- cut.blend OUT.blend     (cut.blend: the welded model, everything behind y = .152 cut off; object 'hi')
Metres of the model: 1 long (x, the chicken looks to -x), y to the back, z up."""
import bpy,bmesh,numpy as np,sys,math
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
a=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.open_mainfile(filepath=a[0]);S=bpy.context.scene;hi=bpy.data.objects['hi'];me=hi.data
lin=lambda h:tuple(((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in ((h>>16)&255,(h>>8)&255,h&255))
lin2=lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
CREAM,RED,YEL,YEL2,INK,CUFF,LIMB,BROWN=map(lin,(0xefe3cb,0xd3263b,0xf6a81e,0xe08c12,0x2b1a12,0xf1ecd0,0x46403f,0x7a5a4a))
def arr(m,k='co',n=3):
    v=np.empty(len(m.vertices)*n);m.vertices.foreach_get(k,v);return v.reshape(-1,n)
# ---- colour of every point of the model, read from its picture
img=[n.image for n in me.materials[0].node_tree.nodes if n.type=='TEX_IMAGE' and any(l.to_socket.name=='Base Color' for l in n.outputs[0].links)]
img=img[0] if img else max((i for i in bpy.data.images if i.size[0]),key=lambda i:i.size[0])
W,H=img.size;px=np.empty(W*H*4,np.float32);img.pixels.foreach_get(px);px=px.reshape(H,W,4)
uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2);li=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',li)
vuv=np.zeros((len(me.vertices),2));vuv[li]=uv;C=px[np.clip((vuv[:,1]%1*H).astype(int),0,H-1),np.clip((vuv[:,0]%1*W).astype(int),0,W-1)][:,:3]
co=arr(me);x,y,z=co.T;t=(x>.2)&(y<-.12)&(z>.25);CREAM=tuple(lin2(c) for c in np.median(C[t],0));ov=np.zeros((len(co),4),np.float32)
def paint(m,c,k=1.0):
    k=np.clip(np.broadcast_to(k,len(co)),0,1)*m;b=ov[:,3];n=k+b*(1-k);w=np.where(n>0,k/np.maximum(n,1e-6),0)[:,None];ov[:,:3]=np.array(c)*w+ov[:,:3]*(1-w);ov[:,3]=n
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
# ---- the face: beak and lips pushed back into a round head, the real beak comes on top
rows_y=np.array([-.10,-.08,-.06,-.04,-.02,0,.02,.04,.06]);lo=np.array([.088,.078,.072,.0705,.072,.078,.088,.107,.143]);up=np.array([.13,.108,.082,.066,.060,.058,.064,.083,.14])
xt=np.interp(y,rows_y,lo)*(1-sm(.392,.500,z))+np.interp(y,rows_y,up)*sm(.392,.500,z)-.004*np.sin(np.clip((z-.39)/.11,0,1)*math.pi)
hd=(y>-.10)&(y<.06)&(z>.385)&(z<.503)&(x<.2)&(x>-.02)
arm=(C.max(1)<.42)&(z<.43)&(x<.05)&(y<-.07)                       # the road's own arm runs past here
k=sm(.503,.494,z)*sm(.385,.40,z)*sm(-.10,-.085,y)*sm(.06,.052,y);m=hd&~arm&(x<xt)
x2=x.copy();x2[m]=(x+(xt-x)*k)[m];co[:,0]=x2
# the grey line of the old wall on the comb
st=(z>.530)&(x>.1475)
# colours: cream where red ran down neck and chest, then the face patch
R,G,B=C.T;body=(x>.0)&(z<.503)&(z>.16)&(x<.30)
reddish=body&(R-G>.10)&(G<.80)&(R>.45)&~((z<.36)&(x<.05));neck=body&(z<.44)&(z>.20)&(y>-.10)&(x>.055)
paint(((z>.15)|((z>.106)&(x>.13)&(x<.36))|((z>.085)&(x>.13)&(x<.26)))&(x>-.23)&(R>.55)&(B>.5*R)&((G>.64)|((z<.44)&(x>.09))),CREAM);paint(reddish&((z>.29)|(y>.02)),CREAM);paint((neck&(R<.62)&(y<.14)&(x<.21)&(y>-.09)),CREAM)
paint((y>.12)&(z>.17)&(z<.27)&(x<-.08)&(R>.42),BROWN);ld=np.array([.093,-.098,-.013]);l0=np.array([.285,.043,.100]);q_=co-l0;t_=np.clip(q_@ld/(ld@ld),-.2,.93);paint((np.linalg.norm(q_-t_[:,None]*ld,axis=1)<.024)&(R<.62)&(z<.112)&(x<.372),YEL)   # the old outlines of the back leg
paint(hd&(x2<.14)&~((z>.484)&(R-G>.35)),CREAM,sm(.500,.490,z)*sm(.14,.12,x2))
eyL,eyR=(-.034,.481),(.0425,.479)
f1=np.exp(-(((y+.038)/.034)**2+((z-.466)/.030)**2)**2*1.0);f2=np.exp(-(((y-.044)/.026)**2+((z-.466)/.030)**2)**2)
paint(hd&(z<.497)&(x2<.14),RED,np.clip((np.maximum(f1,f2)-.35)*6,0,1))
bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table()
for i,v in enumerate(bm.verts):v.co=co[i]
bm.to_mesh(me)
at=me.color_attributes.new('ov','FLOAT_COLOR','POINT');at.data.foreach_set('color',ov.ravel())
bm.clear();bm.from_mesh(me);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.verts[i] for i in np.nonzero(st)[0]],context='VERTS')
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0);bm.to_mesh(me)
# ---- new parts
P=[]
def obj(n,vs,fs,col):
    m=bpy.data.meshes.new(n);m.from_pydata([tuple(v) for v in vs],[],fs);o=bpy.data.objects.new(n,m);S.collection.objects.link(o);bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(m);bm.free()
    m.uv_layers.new(name=me.uv_layers.active.name);m.materials.append(me.materials[0]);t=m.color_attributes.new('ov','FLOAT_COLOR','POINT')
    c=[(*(col(Vector(v)) if callable(col) else col),1) for v in vs];t.data.foreach_set('color',np.array(c,np.float32).ravel())
    for p in m.polygons:p.use_smooth=True
    P.append(o);return o
def loft(n,rings,col):
    k=len(rings[0]);vs=[v for r in rings for v in r];fs=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(len(rings)-1) for j in range(k)];fs+=[tuple(range(k))[::-1],tuple(range((len(rings)-1)*k,len(rings)*k))];return obj(n,vs,fs,col)
def tube(n,pts,rad,col,seg=28,sub=8,caps=True):
    """a round limb through the points, rounded ends"""
    p=[Vector(q) for q in pts];L=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
        for j in range(sub):
            t=j/sub;L.append((.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3),rad[i]+(rad[i+1]-rad[i])*t))
    L.append((p[-1],rad[-1]))
    if caps:
        T0,T1=(L[1][0]-L[0][0]).normalized(),(L[-1][0]-L[-2][0]).normalized();r0,r1=L[0][1],L[-1][1];A=[math.radians(q) for q in(12,32,52,72)]
        L=[(L[0][0]-T0*r0*math.cos(q),r0*math.sin(q)) for q in A]+L+[(L[-1][0]+T1*r1*math.cos(q),r1*math.sin(q)) for q in A[::-1]]
    R=[];u=None
    for i,(q,r) in enumerate(L):
        t=(L[min(i+1,len(L)-1)][0]-L[max(i-1,0)][0]).normalized();u=(u-t*u.dot(t)).normalized() if u else t.orthogonal().normalized();w=t.cross(u);R.append([q+(u*math.cos(h)+w*math.sin(h))*r for h in np.linspace(0,2*math.pi,seg,False)])
    return loft(n,R,col)
def ball(n,c,r,col,rot=None):
    m=bmesh.new();bmesh.ops.create_icosphere(m,subdivisions=4,radius=1);M=Matrix.Translation(c)@(rot or Matrix()).to_4x4()@Matrix.Diagonal((*r,1));vs=[M@v.co for v in m.verts];m.verts.index_update();fs=[[v.index for v in f.verts] for f in m.faces];m.free();return obj(n,vs,fs,col)
# the beak: an upper half with a ridge and a hooked tip over a shorter lower half. F forward, U up, X across
F=Vector((-.977,.21,0)).normalized();U=Vector((0,0,1));X=F.cross(U).normalized();B0=Vector((.082,.0045,.458));
def mand(n,L,z0,drop,hh,wd,down,col,ov=1.7,m=110,q=140):
    R=[]
    for i in range(m):
        s=i/(m-1);s=1-(1-s)**1.25;w=wd*(1-s**ov)**.62+.0012;t=hh*(1-s**2.1)**.75+.0012;c=B0+F*(L*s)+U*(z0-drop*s**2.4);r=[]
        for h in np.linspace(0,2*math.pi,q,False):
            cx,cz=math.cos(h),math.sin(h);top=(cz>0)!=down;e=abs(cx)**(1.15 if top else .8)*(1 if cx>0 else -1);zz=(abs(cz)**(.80 if top else 1.4))*(1 if cz>0 else -1)*(t if top else t*.20);r.append(c+X*(e*w)+U*zz)
        R.append(r)
    return loft(n,R,col)
def upc(v):
    d=(v-B0);s=d.dot(F);lat=abs(d.dot(X));h=d.z
    nos=((s-.040)/.0055)**2+((h-.0075)/.0028)**2
    if nos<1 and lat>.004:return INK
    k=max(0,min(1,(s-.066)/.012));return tuple(p+(q-p)*k for p,q in zip(YEL,YEL2))
mand('beak_up',.080,-.001,.024,.0215,.0255,False,upc)
mand('beak_lo',.062,-.0065,.010,.0125,.0205,True,YEL2)
mand('beak_in',.064,-.0040,.014,.0035,.0215,False,INK)
# half-closed eyes, looking down at the road
TR=BVHTree.FromObject(hi,bpy.context.evaluated_depsgraph_get())
for i,(yy,zz) in enumerate((eyL,eyR)):
    h,n,_,_=TR.ray_cast(Vector((-.1,yy,zz)),Vector((1,0,0)));n=(n*1+F*.9).normalized() if n.dot(F)>0 else F;c=h-n*.0045;rr=.0135;lk=(n+F*.5+U*-.35).normalized();r0=n.cross(U).normalized()
    def eye(v,c=c,n=n,lk=lk,r0=r0,k=1 if i else -1):
        d=(v-c).normalized();l=d.z-.16+k*.22*d.dot(X)*1.0
        if l>.09:return tuple(q*.86 for q in CREAM)
        if l>-.03:return INK
        q=d.dot(lk);return INK if q>.955 else lin(0x9a4a1c) if q>.86 else INK if q>.83 else lin(0xfdf8ea)
    m=bmesh.new();bmesh.ops.create_icosphere(m,subdivisions=6,radius=1);vs=[c+v.co*rr*(1.05 if v.co.z>.2 else 1) for v in m.verts];m.verts.index_update();obj('eye%d'%i,vs,[[v.index for v in f.verts] for f in m.faces],eye);m.free()
# two wattles under it
for i,k in enumerate((-1,1)):
    c=B0+F*.012+X*(k*.0105);tube('wattle%d'%i,[c+U*-.012,c+U*-.030+F*.004,c+U*-.052+F*.003+X*(k*.002)],[.0075,.0100,.0125],RED)
# the wing that went through the wall: arm, palm, four feathers
tube('arm',[(.208,.120,.330),(.209,.150,.329),(.210,.182,.325)],[.0300,.0315,.0300],CREAM)
ball('palm',(.211,.196,.322),(.040,.034,.027),CREAM)
for i,(p,q,r) in enumerate((((.185,.205,.320),(.160,.238,.303),.0135),((.202,.215,.319),(.192,.264,.294),.0145),((.221,.216,.319),(.226,.266,.293),.0145),((.238,.205,.321),(.259,.242,.302),.0135))):
    a_,b_=Vector(p),Vector(q);tube('fe%d'%i,[a_,(a_+b_)/2+U*.006,b_],[r*1.12,r,r*.80],CREAM)
# the road's corner that touched the wall
# the chicken's back leg, only its two outlines were there
tube('leg',[(.258,.072,.118),(.285,.043,.103),(.335,-.009,.091),(.378,-.055,.087)],[.0150,.0150,.0150,.0140],YEL)
# the road's second leg: the other shoe once more, on a shin of its own
bm.clear();bm.from_mesh(me)
def cut(co,no,geom=None):
    g=geom if geom is not None else bm.verts[:]+bm.edges[:]+bm.faces[:];bmesh.ops.bisect_plane(bm,geom=g,plane_co=co,plane_no=no,clear_outer=True);fill()
def fill():
    e=[e for e in bm.edges if e.is_boundary]
    if e:bmesh.ops.holes_fill(bm,edges=e,sides=0)
for c_,n_ in(((-.0365,0,0),(-1,0,0)),((.0955,0,0),(1,0,0)),((0,.055,0),(0,-1,0)),((0,.131,0),(0,1,0)),((0,0,.143),(0,0,1))):cut(c_,n_)
bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,.102),plane_no=(0,0,1));up_=[f for f in bm.faces if f.calc_center_median().z>.102]
cut((.004,0,0),(-1,0,0),list({v for f in up_ for v in f.verts})+list({e for f in up_ for e in f.edges})+up_)
bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);print('shoe: open edges',sum(e.is_boundary for e in bm.edges))
A0=Vector((.026,.090,.112));A1=Vector((.110,.166,.112));M=Matrix.Translation(A1)@Matrix.Rotation(math.radians(-16),4,'Z')@Matrix.Translation(-A0);bm.transform(M)
m=me.copy();bm.to_mesh(m);o=bpy.data.objects.new('shoe2',m);S.collection.objects.link(o);P.append(o)
tube('shin2',[(.036,.060,.215),(.0415,.0665,.185)],[.0125,.0130],LIMB);H=M@Vector((.006,.097,.126));tube('shin3',[(.0415,.0665,.183),(.052,.124,.156),H,M@Vector((.024,.092,.118))],[.0130]*4,LIMB)
bm.free()
bpy.ops.wm.save_as_mainfile(filepath=a[1])
print('parts',[o.name for o in P])
