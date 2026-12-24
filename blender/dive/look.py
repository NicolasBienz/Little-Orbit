"""Test pictures in the look of the game (flat toon light in three steps + an ink outline), with or without Little to try things on.
look(objs, 'out.png', views=[(turn, up), ...], ...) draws every view side by side. Uses Cycles with emission only, so it's quick."""
import bpy,math,json,os
from mathutils import Vector,Matrix
from dkit import AXES,TAU,PI
_M={}
def ok(k):
    try:return k in _M and _M[k].name in bpy.data.materials
    except ReferenceError:return False
def toonmat(name='toon',glow=False,lift=.0):
    k=(name,glow,lift)
    if ok(k):return _M[k]
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;n=t.nodes;n.clear();L=t.links.new
    a=n.new('ShaderNodeAttribute');a.attribute_name='Col';e=n.new('ShaderNodeEmission');o=n.new('ShaderNodeOutputMaterial')
    if glow:L(a.outputs['Color'],e.inputs['Color'])
    else:
        g=n.new('ShaderNodeNewGeometry');d=n.new('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';d.inputs[1].default_value=Vector((-.45,-.62,.72)).normalized();L(g.outputs['Normal'],d.inputs[0])
        r=n.new('ShaderNodeValToRGB');r.color_ramp.interpolation='LINEAR';E=r.color_ramp.elements;E[0].position=.0;E[0].color=(.42,.44,.52,1);E[1].position=1;E[1].color=(1.12,1.1,1.06,1)
        for p,c in((.28,(.42,.44,.52,1)),(.31,(.72,.72,.76,1)),(.62,(.74,.74,.77,1)),(.65,(1.05,1.03,1.0,1))):x=E.new(p);x.color=c
        ma=n.new('ShaderNodeMath');ma.operation='MULTIPLY_ADD';ma.inputs[1].default_value=.5;ma.inputs[2].default_value=.5;L(d.outputs['Value'],ma.inputs[0]);L(ma.outputs[0],r.inputs['Fac'])
        x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L(a.outputs['Color'],x.inputs[6]);L(r.outputs['Color'],x.inputs[7]);L(x.outputs[2],e.inputs['Color'])
    L(e.outputs[0],o.inputs['Surface']);_M[k]=m;return m
def inkmat():
    if ok('ink'):return _M['ink']
    m=bpy.data.materials.new('ink');m.use_nodes=True;t=m.node_tree;n=t.nodes;n.clear();L=t.links.new
    g=n.new('ShaderNodeNewGeometry');e=n.new('ShaderNodeEmission');e.inputs['Color'].default_value=(.008,.006,.01,1);tr=n.new('ShaderNodeBsdfTransparent');x=n.new('ShaderNodeMixShader');o=n.new('ShaderNodeOutputMaterial')
    L(g.outputs['Backfacing'],x.inputs[0]);L(tr.outputs[0],x.inputs[1]);L(e.outputs[0],x.inputs[2]);L(x.outputs[0],o.inputs['Surface']);_M['ink']=m;return m
def smoothn(me):
    acc={}
    for p in me.polygons:
        for v in p.vertices:
            k=tuple(round(c*2e4) for c in me.vertices[v].co);acc[k]=acc.get(k,Vector((0,0,0)))+p.normal*p.area
    return[acc.get(tuple(round(c*2e4) for c in v.co),Vector((0,0,1))).normalized() for v in me.vertices]
def little(col=0x1b1a20,part=None):
    from dkit import lin
    d=json.load(open('/tmp/op/g/work/little_rest.json'));me=bpy.data.meshes.new('little');me.from_pydata([v[:3] for v in d['V']],[],d['T']);me.transform(AXES)
    for p in me.polygons:p.use_smooth=True
    ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');C={0:col,1:0xa3000f,2:0xa3000f,3:0xf4f2ee,4:0xf4f2ee}
    for i,l in enumerate(me.loops):
        v=d['V'][l.vertex_index];ca.data[i].color=(*lin(C[int(v[3])]),1)
    o=bpy.data.objects.new('little',me);bpy.context.collection.objects.link(o);return o
def look(objs,path,views=((-.5,.25),),size=520,ink=.004,center=None,rad=None,glow=(),cols=None,bg=(.60,.68,.74)):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False;sc.cycles.max_bounces=2;sc.cycles.transparent_max_bounces=12;sc.view_settings.view_transform='Standard';sc.render.threads_mode='FIXED';sc.render.threads=2
    if not sc.world:sc.world=bpy.data.worlds.new('W')
    sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(*bg,1)
    pts=[]
    for o in objs:pts+=[o.matrix_world@v.co for v in o.data.vertices]
    lo=Vector([min(p[i] for p in pts) for i in range(3)]);hi=Vector([max(p[i] for p in pts) for i in range(3)])
    c=Vector(center) if center is not None else (lo+hi)/2
    if center is not None:c=AXES.to_3x3()@c
    r=rad or max((p-c).length for p in pts);made=[];hid=[o for o in bpy.data.objects if o not in objs and not o.hide_render]
    for o in hid:o.hide_render=True
    for o in objs:
        o.data.materials.clear();o.data.materials.append(toonmat(glow=o.name in glow or o.get('glow',0)==1))
        if ink and not(o.name in glow or o.get('glow',0)==1):
            me=o.data.copy();N=smoothn(me)
            for v,n in zip(me.vertices,N):v.co+=n*ink
            me.materials.clear();me.materials.append(inkmat());k=bpy.data.objects.new('ink_'+o.name,me);k.matrix_world=o.matrix_world;bpy.context.collection.objects.link(k);made.append(k)
    cols=cols or len(views);rowsn=-(-len(views)//cols);allo=list(objs)+made;W=r*2.12;off=[]
    for i,(ang,up) in enumerate(views):
        R=Matrix.Rotation(up,4,'X')@Matrix.Rotation(ang,4,'Z')@Matrix.Translation(-c);T=Matrix.Translation(((i%cols)*W,0,-(i//cols)*W))@R
        if i==0:first=T;continue
        for o in allo:
            k=bpy.data.objects.new('v',o.data);k.matrix_world=T@o.matrix_world;bpy.context.collection.objects.link(k);off.append(k)
    keep=[(o,o.matrix_world.copy()) for o in objs]
    for o in allo:o.matrix_world=first@o.matrix_world
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(cols,rowsn)*W;co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);co.location=((cols-1)*W/2,-50,-(rowsn-1)*W/2);co.rotation_euler=(PI/2,0,0);sc.camera=co
    sc.render.resolution_x=size*cols;sc.render.resolution_y=size*rowsn;sc.render.filepath=path;sc.render.image_settings.file_format='JPEG' if path.endswith('jpg') else 'PNG';bpy.ops.render.render(write_still=True)
    for o in off+made+[co]:bpy.data.objects.remove(o)
    for o,m in keep:o.matrix_world=m
    for o in hid:o.hide_render=False
