"""Pictures of the Beetle while it's being drawn (Cycles, processor only): make_beetle.py --view out.jpg shot [size samples]. shot: a name from SHOTS, or 'ex,ey,ez,tx,ty,tz,fov'"""
import numpy as np, math, json, os
COL = dict(inpaint=(.80, .14, .008), card=(.03, .024, .02), plateF=(.8, .8, .78), plateR=(.8, .8, .78), bowl=(.8, .82, .83), bulb=(1, .9, .6), badge=(.1, .12, .2), carpet=(.03, .03, .032), piping=(.02, .018, .016), mirror=(.6, .7, .75), dial=(.02, .02, .02), paint=(.86, .16, .008), wing=(.86, .16, .008), black=(.012, .012, .013), dark=(.02, .02, .022), chrome=(.86, .87, .88), glass=(.75, .85, .85), rubber=(.018, .018, .019), tyre=(.022, .022, .022), rim=(.02, .02, .021), leather=(.03, .024, .02), cloth=(.42, .38, .30), lens=(.95, .95, .92), amber=(.85, .32, .02), red=(.6, .02, .015), white=(.85, .85, .85), metal=(.35, .35, .36), cream=(.8, .72, .5), plate=(.8, .8, .78))
SHOTS = dict(front=(2.6, 1.2, 4.2, 0, .62, .2, 34), side=(6.2, .95, -.05, 0, .66, -.05, 36), back=(2.6, 1.35, -4.4, 0, .62, -.3, 34), nose=(0, .9, 5.6, 0, .66, 0, 24), tail=(0, 1.0, -6.0, 0, .66, 0, 24), top=(0, 7.5, -.05, 0, 0, -.05, 34), wingf=(1.7, .95, 2.7, .55, .6, 1.2, 38), low=(2.2, .28, 3.4, 0, .55, .4, 40), hoodc=(.9, 1.5, 2.6, .1, .75, 1.2, 40), backc=(1.0, 1.35, -3.2, .15, .75, -1.3, 40), eye=(.33, 1.17, -.16, .25, .95, 1.2, 82), inside=(-.1, 1.12, -.95, .1, .85, .6, 80))
def place(part):
    I = np.eye(3)
    if part == 'wh': return [(I, np.array([.640, .315, 1.175])), (I, np.array([.660, .315, -1.175]))]
    if part in ('steer', 'steerAx'): a = np.arctan2(.55, -.835); c, s = np.cos(a), np.sin(a); return [(np.array([[1, 0, 0], [0, c, s], [0, -s, c]]), np.array([.33, .87, .17]))]
    return [(I, np.zeros(3))]
def main(B, argv):
    if '--view' not in argv: return
    import bpy; from mathutils import Matrix, Vector
    i = argv.index('--view'); out, shot = argv[i+1], argv[i+2]; W = int(argv[i+3]) if len(argv) > i+3 else 640; sam = int(argv[i+4]) if len(argv) > i+4 else 24; env = os.environ.get('ENV', 'sky')
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; mats = {}
    def mat(n):
        if n in mats: return mats[n]
        m = mats[n] = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*COL.get(n, (.5, .1, .6)), 1); r = dict(paint=.18, wing=.18, chrome=.06, bowl=.1, mirror=.02, glass=.02, lens=.05, rim=.4, tyre=.8, black=.5, rubber=.6, dark=.8, cloth=.9, leather=.45, amber=.1, red=.1).get(n, .5); b.inputs['Roughness'].default_value = r
        if n in ('chrome', 'metal', 'bowl', 'mirror'): b.inputs['Metallic'].default_value = 1
        if n in ('paint', 'wing'): b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .03
        if n in ('glass', 'lens', 'amber', 'red'): b.inputs['Alpha'].default_value = dict(glass=.22, lens=.35).get(n, .8)
        if env == 'zebra' and n in ('paint', 'wing'): b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = 0; b.inputs['Base Color'].default_value = (.9, .9, .9, 1); b.inputs['Coat Weight'].default_value = 0
        return m
    for (part, mt, lod), L in B.m.items():
        if lod != int(os.environ.get('LOD', 0)): continue
        P, N, T, S = B.join((part, mt, lod)); M = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))   # y up -> z up: (x, y, z) -> (x, -z, y)
        Q = place(part)
        for mir, (R, o) in [(k, x) for x in Q for k in ((1, -1) if part.endswith('|m') or part in ('doorL', 'lf0', 'si0', 'lr0', 'si2', 'rv0', 'wh') else (1,))]:
            P_, N_ = P@R.T+o, N@R.T; p = np.stack([P_[:, 0]*mir, -P_[:, 2], P_[:, 1]], 1); n = np.stack([N_[:, 0]*mir, -N_[:, 2], N_[:, 1]], 1); t = T if mir > 0 else T[:, ::-1]; me = bpy.data.meshes.new(part); me.from_pydata(p.tolist(), [], t.tolist()); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(mat(mt)); me.update()
            try: me.normals_split_custom_set_from_vertices(n.tolist())
            except Exception as e: print('normals', e)
            o = bpy.data.objects.new(part, me); sc.collection.objects.link(o)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    if env == 'zebra':
        wv = nt.nodes.new('ShaderNodeMath'); wv.operation = 'MULTIPLY'; wv.inputs[1].default_value = 14; nt.links.new(sp.outputs['Z'], wv.inputs[0]); s2 = nt.nodes.new('ShaderNodeMath'); s2.operation = 'SINE'; nt.links.new(wv.outputs[0], s2.inputs[0]); g = nt.nodes.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = 0; nt.links.new(s2.outputs[0], g.inputs[0]); nt.links.new(g.outputs[0], bg.inputs['Color'])
    else:
        r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(sp.outputs['Z'], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.55, .62, .66, 1); e[1].position = 1; e[1].color = (.16, .34, .75, 1); a = e.new(.12); a.color = (.80, .88, .95, 1); a = e.new(.45); a.color = (.32, .55, .92, 1); nt.links.new(r.outputs[0], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = .9
    if env != 'zebra':
        l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.2; l.angle = .03; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = (math.radians(42), math.radians(18), math.radians(35))
    if env != 'icon': me = bpy.data.meshes.new('g'); me.from_pydata([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [], [(0, 1, 2, 3)]); gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.28, .24, .20, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .85; me.materials.append(gm); sc.collection.objects.link(bpy.data.objects.new('g', me))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_start = .02; H = int(W*.75)
    if shot == 'photo':
        c = json.load(open('/tmp/op/bt/w/cam.json')); from math import cos, sin; ax, ay, az = c[4], c[3], c[5]; Rx = np.array([[1, 0, 0], [0, cos(ax), -sin(ax)], [0, sin(ax), cos(ax)]]); Ry = np.array([[cos(ay), 0, sin(ay)], [0, 1, 0], [-sin(ay), 0, cos(ay)]]); Rz = np.array([[cos(az), -sin(az), 0], [sin(az), cos(az), 0], [0, 0, 1]]); R = (Rz@Rx@Ry).T; Y = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]); m = Matrix((Y@R).tolist()).to_4x4(); m.translation = Vector((Y@np.array(c[:3])).tolist()); co.matrix_world = m; H = int(W*1600/1200); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24; cam.lens = c[6]/1600*24
    else:
        v = SHOTS[shot] if shot in SHOTS else [float(x) for x in shot.split(',')]; e = Vector((v[0], -v[2], v[1])); t = Vector((v[3], -v[5], v[4])); co.location = e; co.rotation_euler = (t-e).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(v[6])
    if env == 'icon': sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
    sc.render.engine = 'CYCLES'; sc.cycles.samples = sam; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.image_settings.file_format = 'PNG' if env == 'icon' else 'JPEG'; sc.render.image_settings.quality = 92; sc.render.filepath = out; sc.view_settings.view_transform = 'Standard'; bpy.ops.render.render(write_still=True)
