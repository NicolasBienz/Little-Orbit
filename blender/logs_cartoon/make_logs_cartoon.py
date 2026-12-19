"""Cartoon logs for the log cabin builds (walls, floors, stairs, bridges...), in the farm table's style:
/tmp/bl/bin/python make_logs_cartoon.py -- out.glb   (run python3 log_tex.py . first for the textures)
Same pieces as blender/make_logs.py (three round logs Log_0..2 and two split halves Half_0..1, length 1 along x,
diameter 1, materials Bark / End / Split) so the game fits them exactly as before, but smoother and chunkier: no
bark ridges, a gentle bulge and bow, rounded bevelled ends, and hand-painted textures with bold lines. The ink line
is drawn in the game"""
import bpy, bmesh, math, random, os, sys
from mathutils import Vector, noise
HERE=os.path.dirname(os.path.abspath(__file__))
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];OUT=argv[0] if argv else '/tmp/logs.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def load(n):im=bpy.data.images.load(os.path.join(HERE,n+'.png'));im.pack();return im
img_bark=load('Bark');img_end=load('EndGrain');img_split=load('SplitWood')
def mat(name,img,rough):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img
    m.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough
    return m
M_BARK=mat('Bark',img_bark,0.95); M_END=mat('End',img_end,0.8); M_SPLIT=mat('Split',img_split,0.75)
RS=16; LS=4
def log_mesh(name, seed, half=False):
    random.seed(seed); off=Vector((seed*13.1,seed*7.7,0))
    bm=bmesh.new(); uvl=bm.loops.layers.uv.new()
    bow=Vector((0,random.uniform(-.025,.025),random.uniform(-.025,.025)))
    taper=random.uniform(.03,.06)
    knots=[(random.uniform(-.35,.35),random.uniform(0,6.283)) for _ in range(random.randint(2,4))]
    n=RS+1 if half else RS
    angs=[math.pi+i/RS*math.pi for i in range(RS+1)] if half else [i/RS*2*math.pi for i in range(RS)]
    rings=[]
    for j in range(LS+1):
        xx=-.5+j/LS; c=bow*(1-(2*xx)**2); ring=[]
        for t in angs:
            p=Vector((xx*0.37,math.cos(t),math.sin(t)))
            rad=.5*(1-taper*(xx+.5))*(1+0.02*noise.noise(p*1.5+off))*(1+0.035*(1-(2*xx)**2))
            for kx,ka in knots:
                dx=(xx-kx)/0.05; da=math.atan2(math.sin(t-ka),math.cos(t-ka))/0.22
                rad+=.03*math.exp(-(dx*dx+da*da))
            # half log: angle pi..2pi -> y = sin(t)*r <= 0 below the flat face at y=0
            ring.append(bm.verts.new((xx, c.y+math.sin(t)*rad if half else c.y+math.cos(t)*rad, (math.cos(t)*rad) if half else c.z+math.sin(t)*rad)))
        rings.append(ring)
    seg=n-1 if half else n
    for j in range(LS):
        for k_ in range(seg):
            k2=(k_+1)%n
            f=bm.faces.new((rings[j][k_],rings[j+1][k_],rings[j+1][k2],rings[j][k2])); f.material_index=0
            us=[j/LS,(j+1)/LS,(j+1)/LS,j/LS]; vs=[k_/seg,k_/seg,(k_+1)/seg,(k_+1)/seg]
            for lp,uu,vv in zip(f.loops,us,vs): lp[uvl].uv=(uu*2,vv)
    if half:
        for j in range(LS):
            a0,a1=rings[j][0],rings[j][-1]; b0,b1=rings[j+1][0],rings[j+1][-1]
            f=bm.faces.new((a0,b0,b1,a1)); f.material_index=2
            for lp in f.loops: lp[uvl].uv=(lp.vert.co.x+.5, lp.vert.co.z+.5)
    for j,sgn in ((0,-1),(LS,1)):
        ring=rings[j]; ctr=sum((v.co for v in ring),Vector())/len(ring)
        if half: ctr=Vector((ctr.x,(min(v.co.y for v in ring))*.45,0))
        tilt=random.uniform(-.07,.07)
        for v in ring: v.co.x+=tilt*(v.co.y-ctr.y)
        inner=[bm.verts.new(ctr+(v.co-ctr)*0.88+Vector((sgn*0.03,0,0))) for v in ring]
        m=len(ring); idx=range(m-1) if half else range(m)
        for k_ in idx:
            k2=(k_+1)%m
            vs=(ring[k_],ring[k2],inner[k2],inner[k_])
            f=bm.faces.new(vs); f.material_index=0
            for lp in f.loops: lp[uvl].uv=(0.0 if sgn<0 else 2.0,(k_%m)/m)
        cap=bm.faces.new(inner); cap.material_index=1
        c2=Vector((ctr.x,0,0)) if half else ctr
        R0=max((v.co-c2).length for v in inner)
        for lp in cap.loops:
            d=lp.vert.co-c2; lp[uvl].uv=(0.5+d.z/(2*R0)*0.98,0.5+d.y/(2*R0)*0.98)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m_ in (M_BARK,M_END,M_SPLIT): me.materials.append(m_)
    for p in me.polygons: p.use_smooth = p.material_index==0
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob); return ob
objs=[log_mesh('Log_%d'%i,i+1) for i in range(3)]+[log_mesh('Half_%d'%i,10+i,half=True) for i in range(2)]
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'logs_cartoon.blend'))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=90,export_yup=True,export_apply=True)
print('OK',[(o.name,len(o.data.vertices),len(o.data.polygons)) for o in objs])
