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
ctrl=[(.11,.37),(.22,.41),(.32,.5),(.37,.63),(.35,.75),(.27,.835),(.16,.87),(.06,.85),(-.01,.80)]
def catmull(pts,n):
    P=[Vector((x,TY,z)) for x,z in pts];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];out=[]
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
    up=d.cross(SIDE).normalized()*-1   # dorsal: the inner side of the curl
    up=Vector((-d.z,0,d.x)).normalized()
    return up,SIDE.copy()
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
NA=64   # around
tb=bmesh.new();uvl=tb.loops.layers.uv.new('UVMap');dl=tb.verts.layers.deform.verify()
rings=[]   # list of (verts,v coordinate)
def profile(th,r,keel=1.):
    """cross-section radius at angle th (0 = dorsal): flattened, paired dorsal keels, median groove, lateral keels"""
    c=math.cos(th);s=math.sin(th)
    e=r/math.sqrt((c/1.0)**2+(s/1.16)**2)*1.0
    k=0
    for kc,kw,kh in((.62,.12,.13),(-.62,.12,.13),(1.55,.14,.09),(-1.55,.14,.09),(2.45,.18,.05),(-2.45,.18,.05)):
        d=(th-kc+math.pi)%(2*math.pi)-math.pi;k+=kh*math.exp(-(d/kw)**2)
    d=(th+math.pi)%(2*math.pi)-math.pi;k-=.035*math.exp(-(d/.16)**2)   # median dorsal groove
    return e*(1+k*keel)
def add_ring(center,up,side,rfun,v,bone_w):
    vs=[]
    for a in range(NA):
        th=a/NA*2*math.pi;r=rfun(th)
        p=center+up*(math.cos(th)*r)+side*(math.sin(th)*r)
        vv=tb.verts.new(p)
        for bn,w in bone_w:vv[dl][bn]=w
        vs.append(vv)
    rings.append((vs,v));return vs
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
VTEL=.86   # v where the telson starts in the texture
tubers=[]
for i in range(NSEG):
    s0,s1=bounds[i],bounds[i+1];Ls=s1-s0;R0=segR[i];R1=segR[i+1] if i+1<NSEG else segR[i]*.95
    s_start=s0-(.022 if i>0 else .06)   # tucks into the previous segment's rim (the first one into the body)
    n=36;prev=None;pv=None
    for k in range(n+1):
        t=k/n;s=s_start+(s1-s_start)*t;p,d=at(s);up,side=frame(d)
        tt=(s-s0)/Ls
        # radius along the segment: pinched joint (membrane), a swell, a flared rim at the back end
        base=R0+(R1-R0)*max(0,tt)
        if tt<0:rr=base*(.72+.1*(tt+.15)/.15) if tt>-.15 else base*.72
        else:rr=base*(.76+.24*math.sin(min(1,tt/.22)*math.pi/2)+.06*math.sin(tt*math.pi))
        if tt>.84:rr*=1+.13*math.sin((tt-.84)/.16*math.pi)
        keel=0 if tt<.02 else min(1,(tt-.02)/.12)*(1 if tt<.92 else max(.3,1-(tt-.92)/.08))
        # weights: rigid to this segment, the tucked-in lip shares with the one before
        w=[(tg[f'Tail_{i}'],1.)] if tt>=0 or i==0 else [(tg[f'Tail_{i}'],.5+.5*(1+tt/.15)),(tg[f'Tail_{i-1}'],.5-.5*(1+tt/.15))]
        if i==0 and tt<0:w=[(tg['Tail_0'],max(0,1+tt/.25)),(rootG.index,min(1,-tt/.25))]
        vcoord=VTEL*(s-0)/TOT
        r=add_ring(p,up,side,lambda th,rr=rr,keel=keel:profile(th,rr,keel),vcoord,w)
        if prev:bridge(prev,r,pv,vcoord)
        else:cap(r,p-d*.002,vcoord,w,flip=True)
        prev,pv=r,vcoord
        # tubercles on the dorsal keels
        if .2<tt<.85 and k%6==3:
            for kc in(.62,-.62,1.55,-1.55):
                tubers.append((p,up,side,kc,profile(kc,rr,keel),i))
    if i==NSEG-1:last=(prev,pv)
# the telson: vesicle (bulb, swollen on the ventral side) then the aculeus, along the short curve
prev,pv=last;TL=[0]
for k in range(1,len(tel)):TL.append(TL[-1]+(tel[k]-tel[k-1]).length)
Tt=TL[-1]
for k in range(1,len(tel)):
    t=TL[k]/Tt;p=tel[k];d=(tel[min(k+1,len(tel)-1)]-tel[k-1]).normalized();up,side=frame(d)
    vcoord=VTEL+(1-VTEL)*t
    if t<.46:   # the vesicle
        u=t/.46;r=.042+.026*math.sin(u*math.pi)**.7;off=-.014*math.sin(u*math.pi)   # bulges ventrally (away from dorsal)
        bw=[(tg['Telson'],1.)]
        rf=lambda th,r=r:r*(1+.18*max(0,-math.cos(th))**2)*(1+.02*math.cos(6*th))
        c=p+up*off
    else:       # the aculeus: tapers to a needle
        u=(t-.46)/.54;r=max(.0011,.024*(1-u)**1.25);bw=[(tg['Aculeus'],1.)] if u>.08 else [(tg['Aculeus'],.5),(tg['Telson'],.5)]
        rf=lambda th,r=r:r;c=p
    rr_=add_ring(c,up,side,rf,vcoord,bw);bridge(prev,rr_,pv,vcoord);prev,pv=rr_,vcoord
cap(prev,tel[-1]+(tel[-1]-tel[-2]).normalized()*.004,1.,[(tg['Aculeus'],1.)])
# the subaculear tooth: a small hooked spike under the bulb
def spike(base,dirv,length,r0,bones,v0):
    side=dirv.cross(Vector((0,1,0))).normalized();side2=dirv.cross(side).normalized();rs=[]
    for k in range(9):
        t=k/8;c=base+dirv*(length*t);r=max(.0008,r0*(1-t)**1.2);ring=[]
        for a in range(12):
            th=a/12*2*math.pi;vv=tb.verts.new(c+side*math.cos(th)*r+side2*math.sin(th)*r)
            for bn,w in bones:vv[dl][bn]=w
            ring.append(vv)
        rs.append(ring)
    for k in range(8):
        for a in range(12):
            b=(a+1)%12;f=tb.faces.new((rs[k][a],rs[k][b],rs[k+1][b],rs[k+1][a]))
            for lp in f.loops:lp[uvl].uv=(.02,v0)
ti=int(len(tel)*.3);pt=tel[ti];dt=(tel[ti+1]-tel[ti-1]).normalized();upt,_=frame(dt)
spike(pt-upt*.055,(-upt*.8+dt*.6).normalized(),.04,.012,[(tg['Telson'],1.)],.99)
# tubercles: little blunt cones on the keels
for p,up,side,kc,r,i in tubers:
    n_=(up*math.cos(kc)+side*math.sin(kc)).normalized()
    spike(p+n_*(r*.9),n_,.012+random.random()*.006,.006,[(tg[f'Tail_{i}'],1.)],.995)
tmesh=bpy.data.meshes.new('Stinger');tb.to_mesh(tmesh);tb.free()
to=bpy.data.objects.new('Stinger',tmesh);bpy.context.scene.collection.objects.link(to)
for n in [g.name for g in ob.vertex_groups]:
    if n not in to.vertex_groups:to.vertex_groups.new(name=n)
# the vertex groups made in bmesh index the monster's groups: re-create them on the new object in the same order
# (to.vertex_groups was filled in the monster's order above, so the indices line up)
for p in tmesh.polygons:p.use_smooth=True

# ---------------- the stinger's texture ----------------
TW=512;TH=1024
img=np.zeros((TH,TW,3),np.float32)
back=np.array([.47,.28,.56]);belly=np.array([.3,.18,.36]);dark=np.array([.11,.06,.13]);hi=np.array([.62,.42,.70])
vv=(np.arange(TH)+.5)/TH;uu=(np.arange(TW)+.5)/TW
U,Vv=np.meshgrid(uu,vv)
th=U*2*math.pi
dors=.5+.5*np.cos(th)          # 1 on the dorsal side
col=belly[None,None,:]*(1-dors[...,None])+back[None,None,:]*dors[...,None]
# keels lighter
def ang(c):d=(th-c+np.pi)%(2*np.pi)-np.pi;return d
keelm=sum(np.exp(-(ang(c)/w)**2) for c,w in((.62,.09),(-.62,.09),(1.55,.11),(-1.55,.11),(2.45,.14),(-2.45,.14)))
col=col*(1-.45*keelm[...,None])+hi*(.45*keelm[...,None])
groove=np.exp(-(ang(0)/.12)**2);col*=1-.35*groove[...,None]
# joints darker: membrane bands where each segment starts
segv=[VTEL*b/TOT for b in bounds]
for b in segv[1:-1]+[segv[0]+.002]:
    m=np.exp(-((Vv-b)/.012)**2);col=col*(1-.7*m[...,None])+dark*(.7*m[...,None])
    m2=np.exp(-((Vv-(b-.02))/.006)**2);col=col*(1-.35*m2[...,None])+hi*(.35*m2[...,None])   # the rim's light edge
# speckles and fine grain
rng=np.random.default_rng(3)
g=rng.random((TH,TW));col*=(.9+.2*g[...,None])
sp=rng.random((TH,TW))>.985;col[sp]*=.55
# the telson: a paler, smoother bulb; the aculeus amber at its base going to glossy black
tel_m=np.clip((Vv-VTEL)/.004,0,1)
tcol=back*1.15*(.85+.15*dors[...,None])
uu_=np.clip((Vv-(VTEL+(1-VTEL)*.46))/((1-VTEL)*.54),0,1)
acol=np.array([.75,.45,.12])*(1-uu_[...,None])**1.5+np.array([.04,.03,.04])*(1-(1-uu_[...,None])**1.5)
tc=np.where((Vv>VTEL+(1-VTEL)*.46)[...,None],acol,tcol*(.92+.08*g[...,None]))
col=col*(1-tel_m[...,None])+tc*tel_m[...,None]
# the little spikes (u ~ 0.02 / v ~ .99, .995): dark tips
col[(Vv>.985)]=np.array([.09,.05,.1])
col=np.clip(col,0,1)
im=bpy.data.images.new('StingerColor',TW,TH,alpha=False)
im.pixels.foreach_set(np.concatenate([col.astype(np.float32),np.ones((TH,TW,1),np.float32)],-1).ravel())
im.file_format='PNG';im.filepath_raw='/tmp/stinger_col.png';im.save()
mat=bpy.data.materials.new('StingerMat');mat.use_nodes=True;nt=mat.node_tree;bsdf=nt.nodes['Principled BSDF']
tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;nt.links.new(tx.outputs['Color'],bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value=.38
tmesh.materials.append(mat)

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
    im.pack();bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_skins=True,export_animations=False)
print('wrote',OUT)
