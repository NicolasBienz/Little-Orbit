"""Little kit for building cartoon machines out of simple parts in Blender (used by make_machines.py).
Each part gets one flat colour (a colour attribute 'Col', exported as COLOR_0), soft bevels and hard edges split, and
goes into a named group; groups are joined into one mesh each at the end. A group named Glow is drawn unlit by the game,
and a group with a pivot (o['pivot'], o['axis'] in glTF coordinates, y up) is turned round that point by the game."""
import bpy,bmesh,math
from mathutils import Vector,Matrix,Euler
TAU=math.pi*2
def lin(h):
    def c(v):v/=255;return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return (c((h>>16)&255),c((h>>8)&255),c(h&255),1.0)
GROUPS={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);GROUPS.clear()
def _obj(bm,loc=(0,0,0),rot=(0,0,0)):
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o)
    o.matrix_world=Matrix.Translation(Vector(loc))@Euler(rot).to_matrix().to_4x4();return o
def _fin(o,col,grp,bev,smooth,split=40,segs=2):
    if bev>0:
        m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=segs;m.limit_method='ANGLE';m.angle_limit=math.radians(40)
    for p in o.data.polygons:p.use_smooth=smooth
    if smooth:
        m=o.modifiers.new('s','EDGE_SPLIT');m.split_angle=math.radians(split)
    if o.modifiers:
        dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
    ca=o.data.color_attributes.new('Col','FLOAT_COLOR','CORNER');c=lin(col)
    for d in ca.data:d.color=c
    GROUPS.setdefault(grp,[]).append(o);return o
def box(sx,sy,sz,loc,col,grp='Body',rot=(0,0,0),bev=.012):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    return _fin(_obj(bm,loc,rot),col,grp,min(bev,min(sx,sy,sz)*.3),False)
def cyl(r,h,loc,col,grp='Body',rot=(0,0,0),n=24,r2=None,bev=.008,smooth=True,caps=True):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=caps,cap_tris=False,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    return _fin(_obj(bm,loc,rot),col,grp,min(bev,h*.3,r*.3),smooth)
def sph(r,loc,col,grp='Body',sc=(1,1,1),seg=16,ring=10,rot=(0,0,0),half=False):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=ring,radius=r)
    if half:bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-1e-4],context='VERTS')
    bmesh.ops.scale(bm,vec=sc,verts=bm.verts);return _fin(_obj(bm,loc,rot),col,grp,0,True,split=80)
def rock(r,loc,col,grp='Body',sc=(1,1,1),seed=0):
    import random;R=random.Random(seed);bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=1,radius=r)
    for v in bm.verts:v.co*=(.8+R.random()*.35)
    bmesh.ops.scale(bm,vec=sc,verts=bm.verts);return _fin(_obj(bm,loc,(R.random()*3,R.random()*3,R.random()*3)),col,grp,0,False)
def torus(R,r,loc,col,grp='Body',rot=(0,0,0),n=32,m=8,arc=TAU):
    bm=bmesh.new();full=arc>=TAU-1e-6;N=n if full else n+1;rows=[]
    for i in range(N):
        a=arc*i/n;c=Vector((math.cos(a)*R,math.sin(a)*R,0));d=Vector((math.cos(a),math.sin(a),0))
        rows.append([bm.verts.new(c+d*math.cos(TAU*j/m)*r+Vector((0,0,math.sin(TAU*j/m)*r))) for j in range(m)])
    for i in range(N if full else N-1):
        A,B=rows[i],rows[(i+1)%N]
        for j in range(m):bm.faces.new((A[j],B[j],B[(j+1)%m],A[(j+1)%m]))
    return _fin(_obj(bm,loc,rot),col,grp,0,True,split=80)
def beam(p1,p2,w,col,grp='Body',d=None,bev=.008):
    """a square bar from p1 to p2"""
    p1,p2=Vector(p1),Vector(p2);v=p2-p1;L=v.length;q=Vector((0,0,1)).rotation_difference(v.normalized())
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d or w,L),verts=bm.verts)
    o=_obj(bm);o.matrix_world=Matrix.Translation((p1+p2)/2)@q.to_matrix().to_4x4();return _fin(o,col,grp,min(bev,w*.3),False)
def rod(p1,p2,r,col,grp='Body',n=10):
    p1,p2=Vector(p1),Vector(p2);v=p2-p1;q=Vector((0,0,1)).rotation_difference(v.normalized())
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=r,radius2=r,depth=v.length)
    o=_obj(bm);o.matrix_world=Matrix.Translation((p1+p2)/2)@q.to_matrix().to_4x4();return _fin(o,col,grp,0,True)
def tube(pts,r,col,grp='Body',res=8,smooth_pts=True):
    """a hose or pipe along points (a bezier through them)"""
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=2;cu.use_fill_caps=True;cu.resolution_u=res
    sp=cu.splines.new('BEZIER' if smooth_pts else 'POLY')
    if smooth_pts:
        sp.bezier_points.add(len(pts)-1)
        for b,p in zip(sp.bezier_points,pts):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    else:
        sp.points.add(len(pts)-1)
        for b,p in zip(sp.points,pts):b.co=(*p,1)
    o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o);dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o);o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o)
    return _fin(o,col,grp,0,True,split=60)
def custom(verts,faces,col,grp='Body',smooth=True,solid=0):
    bm=bmesh.new();V=[bm.verts.new(v) for v in verts]
    for f in faces:bm.faces.new([V[i] for i in f])
    o=_obj(bm)
    if solid:
        m=o.modifiers.new('so','SOLIDIFY');m.thickness=solid;m.offset=0
    return _fin(o,col,grp,0,smooth,split=50)
def nut(loc,r,col,grp='Body',rot=(0,0,0),h=None):return cyl(r,h or r*.7,loc,col,grp,rot,n=6,bev=0,smooth=False)
def ring_of(n,R,z,fn,a0=0,c=(0,0)):
    for i in range(n):
        a=a0+TAU*i/n;fn(Vector((c[0]+math.cos(a)*R,c[1]+math.sin(a)*R,z)),a)
def finish(pivots={}):
    """join each group into one mesh named after it; pivots: group -> ((x,y,z) Blender, (ax,ay,az) Blender)"""
    for g,objs in GROUPS.items():
        bm=bmesh.new()
        for o in objs:
            me=o.data.copy();me.transform(o.matrix_world);bm.from_mesh(me);bpy.data.meshes.remove(me)
        me=bpy.data.meshes.new(g);bm.to_mesh(me);bm.free()
        for o in objs:bpy.data.objects.remove(o)
        ob=bpy.data.objects.new(g,me);bpy.context.collection.objects.link(ob)
        if me.color_attributes:me.color_attributes.active_color=me.color_attributes['Col']
        if g in pivots:
            p,a=pivots[g];ob['pivot']=[p[0],p[2],-p[1]];ob['axis']=[a[0],a[2],-a[1]]
    GROUPS.clear()
def export(path):
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_extras=True,export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,export_materials='NONE',export_yup=True)
def preview(path,target=(0,0,1),dist=5,h=1.6,lens=40,ang=-.6):
    sc=bpy.context.scene;sc.render.engine='CYCLES'
    sc.render.resolution_x,sc.render.resolution_y=640,640
    if sc.render.engine=='CYCLES':sc.cycles.samples=16
    w=bpy.data.worlds.new('W');sc.world=w;w.color=(.55,.65,.75)
    mat=bpy.data.materials.new('vc');nt=mat.node_tree if mat.node_tree else None
    try:
        mat.use_nodes=True;nt=mat.node_tree;bs=nt.nodes.get('Principled BSDF');at=nt.nodes.new('ShaderNodeAttribute');at.attribute_name='Col';nt.links.new(at.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.6
    except Exception as e:print('mat',e)
    for o in bpy.context.scene.objects:
        if o.type=='MESH':o.data.materials.clear();o.data.materials.append(mat)
    bpy.ops.object.light_add(type='SUN',rotation=(math.radians(50),0,math.radians(-30)));bpy.context.object.data.energy=3.5
    t=Vector(target);cpos=t+Vector((math.sin(ang)*dist,-math.cos(ang)*dist,h))
    bpy.ops.object.camera_add(location=cpos);cam=bpy.context.object;sc.camera=cam;cam.rotation_euler=(t-cpos).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens
    sc.render.filepath=path;bpy.ops.render.render(write_still=True)
