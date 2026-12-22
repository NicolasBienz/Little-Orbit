"""The playstyle icons' render rig: cel-shaded, inked cartoon props (mkit parts and the user's gloves) on a clear
background. Cycles draws flat colours in three tones worked out in the material (no lamps); Freestyle draws the ink."""
import sys,os,math,random
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','machines'))
import bpy,bmesh,mkit
from mkit import *
from mathutils import Vector,Matrix,Euler
G={'gloss':0.0}
_lin0=mkit.lin
mkit.lin=lambda h:(*_lin0(h)[:3],G['gloss'])
def gloss(v):G['gloss']=v
WHITE,INK=0xfffaf0,0x17132b
HANDS=os.path.join(HERE,'..','..','models','hands')
CUFF={'finger_gun':(.12,.076,-.05),'fist':(.046,.084,-.09),'grab':(.066,.064,-.08),'open':(.044,.05,-.106),'point':(.12,.08,-.02),'thumbs_up':(.104,.076,-.09),'peace':(0,.06,-.11),'spread':(.06,.06,-.1)}
def hose(pts,r,col,grp='done',n=10):
    """a smooth round rubber hose through points"""
    P=[Vector(p) for p in pts];C=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for k in range(12):t=k/12;C.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    C.append(P[-1]);bm=bmesh.new();rows=[];nx=None
    for i,p in enumerate(C):
        t=(C[min(i+1,len(C)-1)]-C[max(i-1,0)]).normalized();nx=(Vector((0,0,1)) if nx is None and abs(t.z)<.9 else Vector((1,0,0)) if nx is None else nx);nx=(nx-t*nx.dot(t)).normalized();b=t.cross(nx)
        rows.append([bm.verts.new(p+(nx*math.cos(TAU*k/24)+b*math.sin(TAU*k/24))*r) for k in range(24)])
    for A,B in zip(rows,rows[1:]):
        for k in range(24):bm.faces.new((A[k],A[(k+1)%24],B[(k+1)%24],B[k]))
    bm.faces.new(rows[0]);bm.faces.new(rows[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return mkit._fin(mkit._obj(bm),col,grp,0,True,split=80)
def put_glove(pose,loc,rot,s,mirror=False,end=(1.35,None,-1.15),arm=0x34304e,sag=.30):
    """the glove, placed (with whatever else is in group H), and a rubber-hose arm from its cuff off to `end`"""
    glove(pose,'H',arm=None);E=Euler([math.radians(a) for a in rot]).to_matrix();c=Vector(CUFF[pose])
    if mirror:c.x*=-1
    place('H',loc,rot,s,mirror);d=(E@c).normalized();w=Vector(loc)+E@c*s;e=Vector((end[0],w.y+.05 if end[1] is None else end[1],end[2]))
    d2=Vector((d.x,0,d.z)).normalized();hose([w-d*.10,w+d*.10,w.lerp(e,.38)+d2*sag,e],.033*s,arm)
def glove(pose,grp,col=WHITE,arm=0x2a2740,armlen=.6,bend=(0,0,0)):
    """a glove (about .3 across, palm toward the viewer)"""
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.join(HANDS,pose+'.glb'));new=[o for o in bpy.data.objects if o not in old]
    for o in new:
        if o.type!='MESH':continue
        me=o.data.copy();me.transform(o.matrix_world);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006);bm.normal_update();bm.to_mesh(me);bm.free();me.materials.clear()
        n=bpy.data.objects.new('glove',me);bpy.context.collection.objects.link(n);mkit._fin(n,col,grp,0,True,split=180)
    for o in new:bpy.data.objects.remove(o,do_unlink=True)
    if arm is not None:
        c=Vector(CUFF[pose]);d=c.normalized();tube([c*.92,c+d*armlen*.4+Vector(bend)*.5,c+d*armlen+Vector(bend)],.031,arm,grp)
def place(grp,loc=(0,0,0),rot=(0,0,0),s=1.0,mirror=False,to=None):
    """move everything in a group (rot in degrees, about the group's origin), then file it under 'done'"""
    M=Matrix.Translation(Vector(loc))@Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()@Matrix.Diagonal((s,s,s,1))
    if mirror:M=M@Matrix.Diagonal((-1,1,1,1))
    for o in GROUPS.pop(grp,[]):
        o.data.transform(M@o.matrix_world);o.matrix_world=Matrix.Identity(4)
        if mirror:o.data.flip_normals()
        GROUPS.setdefault(to or 'done',[]).append(o)
def flat(pts,col,grp='Body',y=0,d=.03,bev=0):
    """a flat cut-out (x,z outline) d thick, facing the viewer"""
    bm=bmesh.new();vs=[bm.verts.new((x,y,z)) for x,z in pts];f=bm.faces.new(vs);bm.normal_update()
    if f.normal.y>0:f.normal_flip()
    r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,d,0),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return mkit._fin(mkit._obj(bm),col,grp,bev,False)
def star(n,ro,ri,cx=0,cz=0,rot=0,jag=None):
    R=random.Random(jag) if jag is not None else None;p=[]
    for i in range(n*2):
        a=math.pi/2+rot+i*math.pi/n;r=(ri if i%2 else ro)*(1 if R is None else .82+R.random()*.36);p.append((cx+math.cos(a)*r,cz+math.sin(a)*r))
    return p
def lathe(prof,col,grp='Body',n=40,split=40):
    """turn a profile [(r,z)...] round the z axis"""
    bm=bmesh.new();rows=[]
    for r,z in prof:rows.append([bm.verts.new((math.cos(TAU*k/n)*max(r,1e-4),math.sin(TAU*k/n)*max(r,1e-4),z)) for k in range(n)])
    for A,B in zip(rows,rows[1:]):
        for k in range(n):bm.faces.new((A[k],A[(k+1)%n],B[(k+1)%n],B[k]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return mkit._fin(mkit._obj(bm),col,grp,0,True,split=split)
def drop(r,col,grp='Body',loc=(0,0,0)):
    """a water drop, its tip along +z"""
    p=[(0,2.1*r)]+[(r*math.sin(a)*(1 if a>math.pi*.5 else 1),r*math.cos(a)) for a in [math.pi*(.33+.67*k/10) for k in range(11)]]
    o=lathe(p,col,grp,n=28,split=180);o.data.transform(Matrix.Translation(Vector(loc)));return o
def gem(r,col,grp='Body',loc=(0,0,0),rot=(0,0,0),n=8,tall=1.0):
    """a cut stone: table, crown, girdle, point"""
    bm=bmesh.new();ring=lambda R,z,o:[bm.verts.new((math.cos(TAU*(k+o)/n)*R,math.sin(TAU*(k+o)/n)*R,z)) for k in range(n)]
    t=ring(r*.55,r*.45*tall,.5);g=ring(r,.08*r,0);b=bm.verts.new((0,0,-r*tall));bm.faces.new(t)
    for k in range(n):
        k2=(k+1)%n;bm.faces.new((g[k],g[k2],t[k]));bm.faces.new((t[k],g[k2],t[k2]));bm.faces.new((g[k2],g[k],b))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return mkit._fin(mkit._obj(bm,loc,[math.radians(a) for a in rot]),col,grp,0,False)
def gear(ri,ro,n,th,col,grp='Body',hub=0x6b3f22,holes=0):
    p=[]
    for j in range(n):
        a=TAU*j/n
        for r,f in((ri,-.27),(ro,-.17),(ro,.17),(ri,.27)):b=a+f*TAU/n;p.append((math.cos(b)*r,math.sin(b)*r))
    flat(p,col,grp,-th/2,th,bev=.012);torus(ri*.72,ri*.05,(0,-th/2-.004,0),col,grp,rot=(math.pi/2,0,0),n=40)
    for k in range(holes):
        a=TAU*(k+.5)/holes;cyl(ri*.15,.02,(math.cos(a)*ri*.5,-th/2-.004,math.sin(a)*ri*.5),INK,grp,rot=(math.pi/2,0,0),bev=0)
    cyl(ri*.26,th*1.5,(0,0,0),hub,grp,rot=(math.pi/2,0,0));nut((0,-th*.85,0),ri*.13,0xd8dde4,grp,rot=(math.pi/2,0,0))
def puff(blobs,col,grp='Body'):
    for x,y,z,r in blobs:sph(r,(x,y,z),col,grp,seg=24,ring=16)
def curl(pts,r,col,grp='Body'):return tube(pts,r,col,grp)
# ---- material, camera, ink ----
def material():
    m=bpy.data.materials.new('cel');m.use_nodes=True;m.use_backface_culling=False;N=m.node_tree.nodes;L=m.node_tree.links;N.clear()
    def nd(t,**k):
        n=N.new(t)
        for a,b in k.items():setattr(n,a,b)
        return n
    def val(op,a,b=None):
        n=nd('ShaderNodeMath',operation=op)
        for i,v in enumerate((a,b)):
            if v is None:continue
            if isinstance(v,(int,float)):n.inputs[i].default_value=v
            else:L.new(v,n.inputs[i])
        return n.outputs[0]
    def dot(v):
        n=nd('ShaderNodeVectorMath',operation='DOT_PRODUCT');L.new(geo.outputs['Normal'],n.inputs[0]);n.inputs[1].default_value=Vector(v).normalized();return n.outputs['Value']
    def mix(f,a,b):
        n=nd('ShaderNodeMix',data_type='RGBA');L.new(f,n.inputs[0])
        for i,v in((6,a),(7,b)):
            if isinstance(v,tuple):n.inputs[i].default_value=v
            else:L.new(v,n.inputs[i])
        return n.outputs[2]
    def mul(a,c):
        n=nd('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');n.inputs[0].default_value=1;L.new(a,n.inputs[6]);n.inputs[7].default_value=c;return n.outputs[2]
    geo=nd('ShaderNodeNewGeometry');at=nd('ShaderNodeAttribute',attribute_name='Col');col=at.outputs['Color'];gl=at.outputs['Alpha']
    ao=nd('ShaderNodeAmbientOcclusion');ao.samples=12;ao.inputs['Distance'].default_value=.16
    LV=(-.55,-.62,.72);d=dot(LV)
    lit=val('MULTIPLY',val('GREATER_THAN',d,.12),val('GREATER_THAN',ao.outputs['AO'],.42))
    base=mix(lit,mul(col,(.50,.42,.66,1)),col)
    bw=nd('ShaderNodeRGBToBW');L.new(col,bw.inputs[0]);br=val('GREATER_THAN',bw.outputs[0],.06)   # black stays black
    hi=val('MULTIPLY',val('GREATER_THAN',d,.86),br);base2=mix(val('MULTIPLY',val('MULTIPLY',hi,lit),.38),base,(1,1,1,1))
    # rim light from the right, a cooler edge in the shadow
    rim=val('MULTIPLY',val('GREATER_THAN',dot((.93,-.18,.1)),.86),val('SUBTRACT',1.0,lit));base3=mix(val('MULTIPLY',rim,.45),base2,col)
    sp=val('MULTIPLY',val('GREATER_THAN',dot((-.38,-.80,.52)),.975),gl);out=mix(sp,base3,(1,1,1,1))
    e=nd('ShaderNodeEmission');L.new(out,e.inputs[0]);o=nd('ShaderNodeOutputMaterial');L.new(e.outputs[0],o.inputs[0]);return m
def render(path,px=720,half=1.28,look=(0,0,0),eye=(0,-9,1.9),samples=24,ink=(7.5,3.6)):
    m=material()
    for L in GROUPS.values():
        for o in L:o.data.materials.clear();o.data.materials.append(m)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=samples;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.render.film_transparent=True
    sc.view_settings.view_transform='Standard';sc.render.resolution_x=sc.render.resolution_y=px;sc.render.resolution_percentage=100;sc.render.image_settings.color_mode='RGBA'
    cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.location=eye;v=Vector(look)-Vector(eye);cam.rotation_euler=v.to_track_quat('-Z','Y').to_euler()
    cam.data.sensor_width=36;cam.data.lens=18*v.length/half
    sc.render.use_freestyle=True;fs=bpy.context.view_layer.freestyle_settings;fs.crease_angle=math.radians(118)
    while fs.linesets:fs.linesets.remove(fs.linesets[0])
    for nm,w,kinds in(('outer',ink[0],('external_contour',)),('inner',ink[1],('silhouette','border','crease'))):
        ls=fs.linesets.new(nm);ls.select_silhouette=ls.select_border=ls.select_crease=False
        for k in kinds:setattr(ls,'select_'+k,True)
        st=ls.linestyle;st.color=_lin0(INK)[:3];st.thickness=w*px/720;st.caps='ROUND'
        if nm=='inner':
            t=st.thickness_modifiers.new('t','ALONG_STROKE');t.mapping='CURVE';t.value_min=.45*w*px/720;t.value_max=w*px/720;c=t.curve.curves[0]
            c.points[0].location=(0,.2);c.points[1].location=(1,.2);c.points.new(.5,1);t.curve.update()
    sc.render.line_thickness_mode='ABSOLUTE';sc.render.filepath=path;bpy.ops.render.render(write_still=True)
