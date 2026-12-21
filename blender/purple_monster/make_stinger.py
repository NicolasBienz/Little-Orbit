"""The purple monster: the fat tail becomes a scorpion's tail, and the hind left leg gets a rig.
/tmp/bl/bin/python make_stinger.py -- out.glb [out.blend]

The source (monster_src.glb, the user's Tripo model) is a soup of ~100 separate surface pieces on one skeleton. Two
tubes leave the hips backwards: on the left (-y) a leg reaching back to the ground with toes, weighted to Root and
the tail bones (so it had no rig of its own); on the right (+y) the fat tail. Per 3 cm slice along x, two-means on
(y, z) tells them apart (A = leg, B = tail).

  leg   new chain 2_Left_Limb_0..3 (hip, shin, foot, toes) from Root along the leg's centre line; the leg's vertices
        weighted to those bones by distance to each bone (1/d^4, normalised), blended into their old weights over
        the hip (x .13 to .20)
  tail  the fat tail's faces are deleted and the old tail bones (bone_13..15) removed (any weight left on them goes to
        Root). In its place: a scorpion metasoma of five segments curling up over the back, then the telson (a swollen
        venom bulb with a small tooth under it) and the curved, needle-sharp aculeus. Every segment is built ring by
        ring: pinched joints with a soft membrane, a swollen middle, a flared rim at the back end that the next segment
        tucks into, a slightly flattened cross-section with paired dorsal keels, lateral keels, a median groove and rows
        of small tubercles. Its own texture (painted here: the body's purple, darker joints, lighter keels, speckles,
        an amber-to-black stinger) and its own bones Tail_0..Tail_4, Telson, Aculeus, one per piece
The 2 m Icosphere that came with the file (not part of the monster) is removed."""
import bpy,bmesh,sys,os,math,random
import numpy as np
from mathutils import Vector,Matrix
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT=argv[0] if argv else '/tmp/monster_stinger.glb';BLEND=argv[1] if len(argv)>1 else None
HERE=os.path.dirname(os.path.abspath(__file__))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE,'monster_src.glb'))
for o in list(bpy.context.scene.objects):
    if o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
arm=[o for o in bpy.context.scene.objects if o.type=='ARMATURE'][0]
ob=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
ob.name='PurpleMonster';ob.data.name='PurpleMonster'
me=ob.data
V=np.array([v.co[:] for v in me.vertices])

# ---------------- the two rear tubes: A (leg, -y) and B (tail, +y) ----------------
lab=np.full(len(V),-1)
for x0 in np.arange(.155,.53,.03):
    m=np.where((V[:,0]>=x0)&(V[:,0]<x0+.03))[0]
    if len(m)<6:continue
    P=V[m][:,1:3];c=np.array([P[np.argmin(P[:,0])],P[np.argmax(P[:,0]+P[:,1])]])
    for _ in range(25):
        l=np.argmin(((P[:,None,:]-c[None])**2).sum(-1),1)
        c=np.array([P[l==k].mean(0) if (l==k).any() else c[k] for k in range(2)])
    if abs(c[0,0]-c[1,0])<.03:l[:]=0      # past the tail's end both clusters are the foot
    a=0 if c[0,0]<c[1,0] else 1
    lab[m]=np.where(l==a,0,1)
# the foot's toes beyond the tail: leg
lab[(V[:,0]>.44)&(V[:,1]<.03)]=0
legV=np.where(lab==0)[0];tailV=np.where(lab==1)[0];legSet=set(map(int,legV))
print('leg verts',len(legV),'tail verts',len(tailV))

# ---------------- the leg's bones ----------------
LEG=[(.125,-.05,.345),(.27,-.068,.232),(.39,-.022,.226),(.452,-.022,.108),(.515,-.023,.045)]
bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='EDIT')
eb=arm.data.edit_bones;root=eb['tripo::Root']
prev=root;legB=[]
for i in range(4):
    b=eb.new(f'2_Left_Limb_{i}');b.head=Vector(LEG[i]);b.tail=Vector(LEG[i+1]);b.parent=prev;b.use_connect=i>0;b.roll=0;prev=b;legB.append(b.name)
# ---------------- the scorpion tail's centre line (x, z at y = TY) ----------------
TY=.045
# x, y, z: the curl leans a little to one side and back, so it isn't a flat drawing
ctrl=[(.11,TY,.37),(.22,TY+.004,.41),(.32,TY+.013,.5),(.37,TY+.02,.63),(.35,TY+.012,.75),(.27,TY-.004,.835),(.16,TY-.013,.87),(.06,TY-.007,.85),(-.01,TY+.004,.80)]
def catmull(pts,n):
    P=[Vector(q) for q in pts];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];out=[]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(n):
            t=k/n;out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t))
    out.append(P[-2]);return out
line=catmull(ctrl,40)
L=[0]
for i in range(1,len(line)):L.append(L[-1]+(line[i]-line[i-1]).length)
TOT=L[-1]
def at(s):
    s=max(0,min(TOT,s));i=max(1,np.searchsorted(L,s));t=(s-L[i-1])/max(1e-9,L[i]-L[i-1]);p=line[i-1].lerp(line[i],t);d=(line[i]-line[i-1]).normalized();return p,d
SIDE=Vector((0,1,0))
def frame(d):
    up0=Vector((-d.z,0,d.x)).normalized()   # dorsal: the inner side of the curl
    side=up0.cross(d).normalized();up=d.cross(side).normalized()
    return up,side
# segment lengths along the line (metasoma I..V, then the telson after the line's end)
NSEG=5;segL=[.15,.135,.13,.13,.14];sc=TOT/sum(segL);segL=[x*sc for x in segL]
segR=[.07,.064,.058,.054,.05]
bounds=[0];[bounds.append(bounds[-1]+x) for x in segL]
pend,dend=at(TOT)
TEL0=pend;TELD=dend
# the telson and aculeus are a second, short curve bending down and forward from the end
tel=[pend+dend*.0]
for k in range(1,40):
    t=k/39;ang=-1.25*t**2.2   # curls ventrally then down
    tel.append(tel[-1]+(Matrix.Rotation(ang,3,'Y')@dend)*.0068)
# bones for the tail
tailB=[]
prev=root
for i in range(NSEG):
    p0,_=at(bounds[i]);p1,_=at(bounds[i+1]);b=eb.new(f'Tail_{i}');b.head=p0;b.tail=p1;b.parent=prev;b.use_connect=i>0;prev=b;tailB.append(b.name)
bt=eb.new('Telson');bt.head=tel[0];bt.tail=tel[18];bt.parent=prev;bt.use_connect=True;tailB.append('Telson')
ba=eb.new('Aculeus');ba.head=tel[18];ba.tail=tel[-1];ba.parent=bt;ba.use_connect=True;tailB.append('Aculeus')
for n in ('bone_15','bone_14','bone_13'):
    if n in eb:eb.remove(eb[n])
bpy.ops.object.mode_set(mode='OBJECT')

# ---------------- weights: remove the old tail's groups, rig the leg ----------------
VG=ob.vertex_groups;rootG=VG['tripo::Root']
for n in ('bone_13','bone_14','bone_15'):
    g=VG.get(n)
    if not g:continue
    for v in me.vertices:
        for gg in v.groups:
            if gg.group==g.index and gg.weight>0:rootG.add([v.index],gg.weight,'ADD')
    VG.remove(g)
def segd(p,a,b):
    ab=b-a;t=max(0,min(1,(p-a).dot(ab)/ab.length_squared));return (a+ab*t-p).length
lg=[VG.new(name=n) for n in legB]
LV=[Vector(x) for x in LEG]
for i in map(int,legV):
    v=me.vertices[i];p=v.co
    ws=np.array([1/(segd(p,LV[k],LV[k+1])**4+1e-7) for k in range(4)]);ws/=ws.sum()
    x=p.x;blend=min(1,max(0,(x-.13)/.07));blend=blend*blend*(3-2*blend)
    for gg in list(v.groups):VG[gg.group].add([i],gg.weight*(1-blend),'REPLACE')
    for k in range(4):
        if ws[k]*blend>.003:lg[k].add([i],float(ws[k]*blend),'REPLACE')
# leg vertices up the hip that the slices missed: the hip rides the thigh a little
for v in me.vertices:
    p=v.co
    if .09<p.x<.155 and p.y<-.02 and .25<p.z<.40 and v.index not in legSet:
        d=segd(p,LV[0],LV[1])
        if d<.06:
            w=.5*max(0,1-d/.06)*min(1,(p.x-.09)/.065)
            for gg in list(v.groups):VG[gg.group].add([v.index],gg.weight*(1-w),'REPLACE')
            lg[0].add([v.index],w,'REPLACE')

# ---------------- delete the fat tail ----------------
bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table()
kill=set(map(int,tailV))
bmesh.ops.delete(bm,geom=[f for f in bm.faces if sum(1 for v in f.verts if v.index in kill)>=2],context='FACES')
bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
bm.to_mesh(me);bm.free()

# ---------------- the scorpion tail mesh ----------------
# Nothing on it is quite regular: each segment has its own size, a slight twist and lopsided keels, the surface carries a
# little lumpy noise, a couple of old dents, tubercles of all sizes with some missing, and a few odd growths (a curved
# horn off one side, a broken spine, warty lumps at the root, a second small barb on the bulb)
NA=64   # around
tb=bmesh.new();uvl=tb.loops.layers.uv.new('UVMap');dl=tb.verts.layers.deform.verify()
NZ=[(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(),random.uniform(.6,1.5),random.uniform(0,6.283)) for _ in range(24)]
def noise(p,f):return sum(math.sin(d.dot(p)*f*k+ph) for d,k,ph in NZ)/3.46
segS=[random.uniform(.95,1.06) for _ in range(5)];segTw=[random.uniform(-.13,.13) for _ in range(5)]
segK=[(random.uniform(.85,1.15),random.uniform(.85,1.15)) for _ in range(5)]
DENTS=[(1,.55,-1.1,.18,.022),(3,.35,2.2,.25,.018),(2,.7,.3,.2,.012)]   # segment, along, angle, width (rad), depth (m)
def profile(th,r,keel=1.,i=0):
    """cross-section radius at angle th (0 = dorsal): flattened, paired dorsal keels, median groove, lateral keels"""
    th2=th-segTw[i];c=math.cos(th2);s_=math.sin(th2)
    e=r/math.sqrt(c*c+(s_/1.16)**2)
    k=0;kl,kr=segK[i]
    for kc,kw,kh in((.62,.12,.13*kl),(-.62,.12,.13*kr),(1.55,.14,.09*kr),(-1.55,.14,.09*kl),(2.45,.18,.05),(-2.45,.18,.05)):
        d=(th2-kc+math.pi)%(2*math.pi)-math.pi;k+=kh*math.exp(-(d/kw)**2)
    d=(th2+math.pi)%(2*math.pi)-math.pi;k-=.035*math.exp(-(d/.16)**2)   # median dorsal groove
    return e*(1+k*keel)
def add_ring(center,up,side,rfun,v,bone_w,amp=1.,dent=None):
    vs=[]
    for a in range(NA):
        th=a/NA*2*math.pi;r=rfun(th);dirv=up*math.cos(th)+side*math.sin(th)
        q=center+dirv*r
        if amp>0:r*=1+amp*(.045*noise(q,15)+.022*noise(q,38)+.008*noise(q,95))
        if dent:
            for th0,w,dep in dent:
                dd=(th-th0+math.pi)%(2*math.pi)-math.pi;r-=dep*math.exp(-(dd/w)**2)
        vv=tb.verts.new(center+dirv*r)
        for bn,w in bone_w:vv[dl][bn]=w
        vs.append(vv)
    return vs
def bridge(r0,r1,v0,v1):
    for a in range(NA):
        b=(a+1)%NA;f=tb.faces.new((r0[a],r0[b],r1[b],r1[a]))
        u0=a/NA;u1=(a+1)/NA
        for lp,(u,vv) in zip(f.loops,((u0,v0),(u1,v0),(u1,v1),(u0,v1))):lp[uvl].uv=(u,vv)
def cap(r,center,v,bone_w,flip=False):
    c=tb.verts.new(center)
    for bn,w in bone_w:c[dl][bn]=w
    for a in range(NA):
        b=(a+1)%NA;f=tb.faces.new((r[b],r[a],c) if not flip else (r[a],r[b],c))
        for lp in f.loops:lp[uvl].uv=(.5,v)
# vertex group indices for the tail bones
tg={n:VG.new(name=n).index for n in tailB}
VTEL=.86;VHORN=(.955,.99)   # v where the telson starts; the strip the spikes and horns are painted from
tubers=[];segFrames={}
for i in range(NSEG):
    s0,s1=bounds[i],bounds[i+1];Ls=s1-s0;R0=segR[i]*segS[i];R1=(segR[i+1]*segS[i+1]) if i+1<NSEG else segR[i]*.95
    s_start=s0-(.022 if i>0 else .06)   # tucks into the previous segment's rim (the first one into the body)
    n=40;prev=None;pv=None
    for k in range(n+1):
        t=k/n;s=s_start+(s1-s_start)*t;p,d=at(s);up,side=frame(d)
        tt=(s-s0)/Ls;segFrames[(i,round(tt,3))]=(p,up,side,d)
        # radius along the segment: pinched joint (membrane), a swell, a flared rim at the back end
        base=R0+(R1-R0)*max(0,tt)
        if tt<0:rr=base*(.72+.1*(tt+.15)/.15) if tt>-.15 else base*.72
        else:rr=base*(.76+.24*math.sin(min(1,tt/.22)*math.pi/2)+.06*math.sin(tt*math.pi))
        if tt>.84:rr*=1+.13*math.sin((tt-.84)/.16*math.pi)
        keel=0 if tt<.02 else min(1,(tt-.02)/.12)*(1 if tt<.92 else max(.3,1-(tt-.92)/.08))
        w=[(tg[f'Tail_{i}'],1.)] if tt>=0 or i==0 else [(tg[f'Tail_{i}'],.5+.5*(1+tt/.15)),(tg[f'Tail_{i-1}'],.5-.5*(1+tt/.15))]
        if i==0 and tt<0:w=[(tg['Tail_0'],max(0,1+tt/.25)),(rootG.index,min(1,-tt/.25))]
        dent=[(th0,wd,dep*math.exp(-((tt-a0)/.12)**2)) for si,a0,th0,wd,dep in DENTS if si==i and abs(tt-a0)<.35]
        vcoord=VTEL*s/TOT
        r=add_ring(p,up,side,lambda th,rr=rr,keel=keel,i=i:profile(th,rr,keel,i),vcoord,w,1.,dent)
        if prev:bridge(prev,r,pv,vcoord)
        else:cap(r,p-d*.002,vcoord,w,flip=True)
        prev,pv=r,vcoord
        # tubercles on the keels: irregular, some missing
        if .18<tt<.86 and k%5==2:
            for kc in(.62,-.62,1.55,-1.55):
                if random.random()<.25:continue
                kc2=kc+segTw[i]+random.uniform(-.06,.06)
                tubers.append((p,up,side,kc2,profile(kc2,rr,keel,i),i,random.uniform(.55,1.6)))
    if i==NSEG-1:last=(prev,pv)
# the telson: vesicle (bulb, swollen on the ventral side, a little lopsided) then the aculeus, along the short curve
prev,pv=last;TL=[0]
for k in range(1,len(tel)):TL.append(TL[-1]+(tel[k]-tel[k-1]).length)
Tt=TL[-1]
for k in range(1,len(tel)):
    t=TL[k]/Tt;p=tel[k];d=(tel[min(k+1,len(tel)-1)]-tel[k-1]).normalized();up,side=frame(d)
    vcoord=VTEL+(1-VTEL-.06)*t
    if t<.46:   # the vesicle
        u=t/.46;r=.042+.026*math.sin(u*math.pi)**.7;off=-.014*math.sin(u*math.pi)
        bw=[(tg['Telson'],1.)]
        rf=lambda th,r=r:r*(1+.18*max(0,-math.cos(th))**2)*(1+.05*math.sin(th+.7)*math.sin(u*math.pi))
        c=p+up*off+side*(.006*math.sin(u*math.pi));amp=.8
    else:       # the aculeus: tapers to a needle
        u=(t-.46)/.54;r=max(.0011,.024*(1-u)**1.25);bw=[(tg['Aculeus'],1.)] if u>.08 else [(tg['Aculeus'],.5),(tg['Telson'],.5)]
        rf=lambda th,r=r:r;c=p;amp=.4*(1-u)
    rr_=add_ring(c,up,side,rf,vcoord,bw,amp);bridge(prev,rr_,pv,vcoord);prev,pv=rr_,vcoord
cap(prev,tel[-1]+(tel[-1]-tel[-2]).normalized()*.004,VHORN[0]-.012,[(tg['Aculeus'],1.)])
VACU=(VTEL+(1-VTEL-.06)*.46,VTEL+(1-VTEL-.06))
# spikes, horns and barbs: rings along a (possibly bending) axis, painted from the horn strip (skin at the root, dark at the tip)
def spike(base,dirv,length,r0,bones,bend=None,bendAng=0.,n=10,na=14,trunc=1.,lump=0.):
    side=dirv.cross(Vector((0,1,0)) if abs(dirv.y)<.9 else Vector((1,0,0))).normalized();side2=dirv.cross(side).normalized();rs=[];c=base.copy();d=dirv.copy()
    for k in range(n+1):
        t=k/n*trunc;r=max(.0007,r0*(1-t)**1.15)*(1+lump*.25*math.sin(t*9+r0*100));ring=[]
        for a in range(na):
            th=a/na*2*math.pi;vv=tb.verts.new(c+side*math.cos(th)*r+side2*math.sin(th)*r)
            for bn,w in bones:vv[dl][bn]=w
            ring.append(vv)
        rs.append(ring)
        if bend is not None:
            R_=Matrix.Rotation(bendAng/n,3,bend);d=R_@d;side=R_@side;side2=R_@side2
        c=c+d*(length/n*trunc)
    for k in range(n):
        for a in range(na):
            b=(a+1)%na;f=tb.faces.new((rs[k][a],rs[k][b],rs[k+1][b],rs[k+1][a]))
            v0=VHORN[0]+(VHORN[1]-VHORN[0])*(k/n*trunc);v1=VHORN[0]+(VHORN[1]-VHORN[0])*((k+1)/n*trunc)
            for lp,(u,vv) in zip(f.loops,((a/na,v0),((a+1)/na,v0),((a+1)/na,v1),(a/na,v1))):lp[uvl].uv=(u*.25,vv)
    if trunc<1:   # a broken end: a rough flat cap
        cc=tb.verts.new(c)
        for bn,w in bones:cc[dl][bn]=w
        for a in range(na):
            b=(a+1)%na;f=tb.faces.new((rs[-1][a],rs[-1][b],cc))
            for lp in f.loops:lp[uvl].uv=(.1,VHORN[0]+(VHORN[1]-VHORN[0])*trunc)
def onSeg(i,tt,th):
    keys=[k for k in segFrames if k[0]==i];key=min(keys,key=lambda k:abs(k[1]-tt));p,up,side,d=segFrames[key]
    n_=(up*math.cos(th)+side*math.sin(th)).normalized();return p,n_,d
# the subaculear tooth under the bulb, and a second smaller barb off one side
ti=int(len(tel)*.3);pt=tel[ti];dt=(tel[ti+1]-tel[ti-1]).normalized();upt,sdt=frame(dt)
spike(pt-upt*.055,(-upt*.8+dt*.6).normalized(),.042,.012,[(tg['Telson'],1.)],bend=sdt,bendAng=.5)
ti2=int(len(tel)*.22);pt2=tel[ti2];dt2=(tel[ti2+1]-tel[ti2-1]).normalized();up2,sd2=frame(dt2)
spike(pt2+sd2*.05-up2*.02,(sd2*.8-up2*.3+dt2*.4).normalized(),.026,.007,[(tg['Telson'],1.)],bend=upt,bendAng=-.6)
# tubercles
for p,up,side,kc,r,i,sz in tubers:
    n_=(up*math.cos(kc)+side*math.sin(kc)).normalized()
    spike(p+n_*(r*.9),(n_+Vector((random.uniform(-.2,.2),random.uniform(-.2,.2),random.uniform(-.2,.2)))).normalized(),(.011+random.random()*.006)*sz,.0055*sz,[(tg[f'Tail_{i}'],1.)],n=6,na=10)
# a curved horn off the left side of the second segment, sweeping back
p,n_,d=onSeg(1,.5,-1.6);spike(p+n_*.052,(n_*.9-d*.2).normalized(),.15,.023,[(tg['Tail_1'],1.)],bend=n_.cross(d).normalized(),bendAng=-.75,n=18,na=16,lump=.6)
# a broken spine on the fourth segment
p,n_,d=onSeg(3,.55,.7);spike(p+n_*.045,(n_-d*.15).normalized(),.09,.017,[(tg['Tail_3'],1.)],n=8,na=14,trunc=.6,lump=.8)
# a short thorn pair on the third segment, one bigger than the other
for th,sz in((1.0,1.),(1.25,.6)):
    p,n_,d=onSeg(2,.62,th);spike(p+n_*.048,(n_-d*.35).normalized(),.06*sz,.013*sz,[(tg['Tail_2'],1.)],bend=n_.cross(d).normalized(),bendAng=-.4,n=8,na=12)
# warty lumps where the tail grows out of the back
for th,tt,sz in((1.9,.42,1.),(2.3,.55,.75),(1.55,.62,.6),(-2.0,.5,.65),(-2.4,.36,.45)):
    p,n_,d=onSeg(0,tt,th);c0=p+n_*(.062*segS[0]-.006*sz);rr=.022*sz;rings_=[]
    side=n_.cross(d).normalized();fwd=side.cross(n_).normalized()
    for k in range(9):
        a1=k/8*math.pi;ring=[]
        for a in range(16):
            a2=a/16*2*math.pi;q=c0+(n_*math.cos(a1)*.75+(side*math.cos(a2)+fwd*math.sin(a2))*math.sin(a1))*rr
            q=q+n_*(.003*noise(q,140))
            vv=tb.verts.new(q);vv[dl][tg['Tail_0']]=1.;ring.append(vv)
        rings_.append(ring)
    for k in range(8):
        for a in range(16):
            b=(a+1)%16;f=tb.faces.new((rings_[k][b],rings_[k][a],rings_[k+1][a],rings_[k+1][b]))
            for lp,(u,vv) in zip(f.loops,(((a+1)/16,k/8),(a/16,k/8),(a/16,(k+1)/8),((a+1)/16,(k+1)/8))):lp[uvl].uv=(u*.3+.35,.1+vv*.08)
tmesh=bpy.data.meshes.new('Stinger');tb.to_mesh(tmesh);tb.free()
bm2=bmesh.new();bm2.from_mesh(tmesh);bmesh.ops.remove_doubles(bm2,verts=bm2.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm2,faces=bm2.faces);bm2.to_mesh(tmesh);bm2.free()
to=bpy.data.objects.new('Stinger',tmesh);bpy.context.scene.collection.objects.link(to)
for n in [g.name for g in ob.vertex_groups]:
    if n not in to.vertex_groups:to.vertex_groups.new(name=n)
for p in tmesh.polygons:p.use_smooth=True

# ---------------- the stinger's texture: the monster's own skin ----------------
# The skin comes from the body's texture: ~90 patches cut where it is all skin (no gutter, no teeth), their baked light
# evened out (the high detail kept), quilted with soft edges over a canvas that wraps round the tail. On top: the tail's
# own shadows baked from its shape (ambient occlusion), darker membranes at the joints, the horn strip (skin to dark
# tip) and the aculeus (amber to glossy black). A normal map from the skin's fine relief gives the light something to catch.
body_im=[m for m in me.materials][0].node_tree.nodes['Image Texture'].image
SW,SH=body_im.size;SRC=np.array(body_im.pixels[:],np.float32).reshape(SH,SW,4)[:,:,:3]
lum=SRC@np.array([.3,.55,.15],np.float32)
bad=((lum<.06)|((SRC[:,:,0]>SRC[:,:,2]*1.02)&(lum>.3))).astype(np.float32)
I=np.pad(bad.cumsum(0).cumsum(1),((1,0),(1,0)))
def boxsum(I,y,x,h,w):return I[y+h,x+w]-I[y,x+w]-I[y+h,x]+I[y,x]
def blur(a,r):
    k=2*r+1;out=a.copy()
    for ax in(0,1):
        c=np.cumsum(np.pad(out,[(r+1,r) if i==ax else (0,0) for i in range(out.ndim)],mode='edge'),axis=ax)
        sl1=[slice(None)]*out.ndim;sl2=[slice(None)]*out.ndim;sl1[ax]=slice(k,None);sl2[ax]=slice(0,-k)
        out=(c[tuple(sl1)]-c[tuple(sl2)])/k
    return out
skin=SRC[bad<.5];TGT=np.array([.40,.24,.48],np.float32)   # the colour the body shows round the tail's root
PS=224;PT=160;patches=[];tries=0
rng=np.random.default_rng(11)
while len(patches)<90 and tries<20000:
    tries+=1;y=int(rng.integers(0,SH-PS));x=int(rng.integers(0,SW-PS))
    if boxsum(I,y,x,PS,PS)>0:continue
    pa=SRC[y:y+PS,x:x+PS];idx=(np.arange(PT)*PS/PT).astype(int);pa=pa[idx][:,idx]
    low=blur(pa,24);pa=pa/(low+1e-3)*(TGT*(low/low.mean((0,1)))**.25)
    if rng.random()<.5:pa=pa[:,::-1]
    if rng.random()<.5:pa=pa[::-1]
    patches.append(np.clip(pa,0,1.5))
print('skin patches',len(patches),'tries',tries)
TW,TH=1024,2048
acc=np.zeros((TH,TW,3),np.float32);wac=np.zeros((TH,TW,1),np.float32)
win=(np.sin(np.linspace(0,np.pi,PT))**2);win=(win[:,None]*win[None,:])[...,None].astype(np.float32)
step=PT//2
for yy in range(-PT//2,TH,step):
    for xx in range(0,TW,step):
        y0=yy+int(rng.integers(-20,21));x0=xx+int(rng.integers(-20,21));pa=patches[int(rng.integers(len(patches)))]
        ys=np.arange(y0,y0+PT);ok=(ys>=0)&(ys<TH);xs=np.arange(x0,x0+PT)%TW
        acc[np.ix_(ys[ok],xs)]+=pa[ok]*win[ok];wac[np.ix_(ys[ok],xs)]+=win[ok]
quilt=acc/np.maximum(wac,1e-4)
# ambient occlusion of the tail's own shape (and the body next to it), baked with Cycles
sc_=bpy.context.scene;sc_.render.engine='CYCLES';sc_.cycles.device='CPU';sc_.cycles.samples=48
aoim=bpy.data.images.new('StingerAO',512,1024,alpha=False)
mat=bpy.data.materials.new('StingerMat');mat.use_nodes=True;nt=mat.node_tree;bsdf=nt.nodes['Principled BSDF']
aon=nt.nodes.new('ShaderNodeTexImage');aon.image=aoim;nt.nodes.active=aon;tmesh.materials.append(mat)
bpy.ops.object.select_all(action='DESELECT');to.select_set(True);bpy.context.view_layer.objects.active=to
sc_.render.bake.margin=6
bpy.ops.object.bake(type='AO')
AO=np.array(aoim.pixels[:],np.float32).reshape(1024,512,4)[:,:,0]
AO=np.repeat(np.repeat(AO,2,0),2,1)
AO=blur(AO,2)
print('AO range',AO.min(),AO.mean())
vv=((np.arange(TH)+.5)/TH)[:,None];uu=((np.arange(TW)+.5)/TW)[None,:]
th=uu*2*np.pi;col=quilt.copy()
dors=.5+.5*np.cos(th)
col*=(.9+.18*dors)[...,None]                 # a touch lighter on the inner (dorsal) side, like the body's back
segv=[VTEL*b/TOT for b in bounds]
dark=np.array([.07,.035,.085],np.float32)
for b in segv[1:-1]+[segv[0]+.002]:
    m=np.exp(-((vv-b+.003*np.sin(th*2+b*31))/.006)**2)[...,None]*(.7+.3*np.cos(th*3+b*40)[...,None]);col=col*(1-.35*m)+quilt*.45*.35*m   # a wrinkled, darker membrane of the same skin
col*=(.42+.58*np.clip(AO/max(.01,float(np.percentile(AO[AO>.05],90))),0,1)**1.3)[...,None]
# the telson: the same skin, a little paler and smoother
tm=np.clip((vv-VTEL)/.006,0,1)*(vv<VACU[0])
col=col*(1+.12*tm[...,None])
# the aculeus: amber at its base to glossy black at the tip; the horn strip: skin into dark horn
ua=np.clip((vv-VACU[0])/(VACU[1]-VACU[0]),0,1);am=((vv>=VACU[0])&(vv<VHORN[0]))[...,None].astype(np.float32)
acol=np.array([.62,.34,.08],np.float32)*(1-ua[...,None])**1.6+np.array([.03,.02,.03],np.float32)*(1-(1-ua[...,None])**1.6)
acol=acol*(.9+.2*(quilt/np.maximum(quilt.mean(),1e-3))*.5)
col=col*(1-am)+acol*am
hm=((vv>=VHORN[0])&(vv<1))[...,None].astype(np.float32);uh=np.clip((vv-VHORN[0])/(VHORN[1]-VHORN[0]),0,1)[...,None]
hcol=quilt*(1-uh**1.3)+np.array([.06,.03,.05],np.float32)*(uh**1.3)
col=col*(1-hm)+hcol*hm
col=np.clip(col,0,1)
im=bpy.data.images.new('StingerColor',TW,TH,alpha=False)
im.pixels.foreach_set(np.concatenate([col.astype(np.float32),np.ones((TH,TW,1),np.float32)],-1).ravel())
im.file_format='PNG';im.filepath_raw='/tmp/stinger_col.png';im.save()
# normal map from the skin's fine relief (high-pass of its brightness), wrapping round in u
L_=quilt@np.array([.3,.55,.15],np.float32);hgt=L_-blur(L_,10);hgt=blur(hgt,1)
gx=(np.roll(hgt,-1,1)-np.roll(hgt,1,1));gy=np.vstack([hgt[1:2]-hgt[0:1],(hgt[2:]-hgt[:-2]),hgt[-1:]-hgt[-2:-1]])
S_=5.;nx=-gx*S_;ny=-gy*S_;nz=np.ones_like(nx);ln=np.sqrt(nx*nx+ny*ny+nz*nz)
nm=np.stack([nx/ln,ny/ln,nz/ln],-1)*.5+.5
nim=bpy.data.images.new('StingerNormal',TW,TH,alpha=False);nim.colorspace_settings.name='Non-Color'
nim.pixels.foreach_set(np.concatenate([nm.astype(np.float32),np.ones((TH,TW,1),np.float32)],-1).ravel())
nim.file_format='PNG';nim.filepath_raw='/tmp/stinger_nrm.png';nim.save()
nt.nodes.remove(aon)
tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;nt.links.new(tx.outputs['Color'],bsdf.inputs['Base Color'])
tn=nt.nodes.new('ShaderNodeTexImage');tn.image=nim;nmn=nt.nodes.new('ShaderNodeNormalMap');nmn.inputs['Strength'].default_value=1.
nt.links.new(tn.outputs['Color'],nmn.inputs['Color']);nt.links.new(nmn.outputs['Normal'],bsdf.inputs['Normal'])
bsdf.inputs['Roughness'].default_value=.42

# ---------------- join and parent ----------------
mod=to.modifiers.new('Armature','ARMATURE');mod.object=arm;to.parent=arm
bpy.ops.object.select_all(action='DESELECT');to.select_set(True);ob.select_set(True);bpy.context.view_layer.objects.active=ob
bpy.ops.object.join()
ob=bpy.context.view_layer.objects.active
# weights sum to 1 everywhere
bpy.ops.object.mode_set(mode='WEIGHT_PAINT');bpy.ops.object.vertex_group_normalize_all(lock_active=False);bpy.ops.object.mode_set(mode='OBJECT')
# drop empty groups
for g in list(ob.vertex_groups):
    if not any(gg.group==g.index for v in ob.data.vertices for gg in v.groups):ob.vertex_groups.remove(g)
print('groups',[g.name for g in ob.vertex_groups])
print('verts',len(ob.data.vertices),'polys',len(ob.data.polygons))
if BLEND:
    im.pack();nim.pack();bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_skins=True,export_animations=False)
print('wrote',OUT)
