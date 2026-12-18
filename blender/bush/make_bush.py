# Cartoon bush for Little Orbit: three variants in one glb, painted by the game.
#   Bush0..Bush2     puffy foliage lobes + chunky rounded leaf cards + woody stems (vertex colours, UVs for the leaf texture)
#   Bush0Ink..2Ink   a slightly fatter copy of the lobes; the game draws its back faces dark = a 1930s ink outline
# Colours are flat toon bands (dark / mid / light / rim) worked out from a fixed sun direction, so the bush reads as
# drawn even before the game lights it. Leaf cards: UV 0..1 across/along the leaf; lobes and stems sit at (.5,.5) = plain.
# Background:   /tmp/bl/bin/python make_bush.py -- out.glb          (bush ~1.5 tall; the player is ~1.8)
# Live Blender: exec this text with LIVE=True defined: builds the bushes in the open scene side by side, no export.
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix, noise

LIVE = globals().get('LIVE', False)
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/bush.glb'
if LIVE:
    for o in [o for o in bpy.data.objects if o.name.startswith('Bush')]: bpy.data.objects.remove(o)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)

def col(h): return Vector(((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255))
def lin(c): return c   # bmesh colour layers are byte sRGB: store the sRGB values as they are (converting here darkened them twice)
BANDS = [col(0x23662a), col(0x3a9c34), col(0x6cc640), col(0xb2e65a)]   # shadow, mid, lit, rim/top
BARK, BARK_D = col(0x6b4325), col(0x3e2614)
SUN = Vector((.35, -.45, .82)).normalized()
SIZE = 1.0          # final scale (the old bush used .75)

def toon(n, p, top, bias=0.0):
    # light from the sun, darkened low down and in the crevices, then snapped to bands
    d = n.dot(SUN) * .55 + .45 + (p.z / top - .5) * .45 + bias
    i = 0 if d < .18 else 1 if d < .46 else 2 if d < .8 else 3
    return BANDS[i]

def build(seed, name):
    random.seed(seed)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new('UVMap')
    cl = bm.loops.layers.color.new('Color')
    ink = bmesh.new()
    W, TOP = 1.3 + random.random() * .2, 1.15 + random.random() * .2
    lobes = [(Vector((0, 0, TOP * .52)), .52)]
    n = 6 + random.randint(0, 1)
    for k in range(n):
        a = k / n * 6.283 + random.uniform(-.25, .25)
        lobes.append((Vector((math.cos(a) * W * .34, math.sin(a) * W * .34, TOP * (.3 + random.random() * .14))), .34 + random.random() * .08))
    for k in range(2 + random.randint(0, 1)):
        a = k * 2.4 + random.random()
        lobes.append((Vector((math.cos(a) * .2, math.sin(a) * .2, TOP * (.72 + random.random() * .08))), .3 + random.random() * .05))
    others = lambda c: [(c2, r2) for c2, r2 in lobes if (c2 - c).length > 1e-6]

    def lobe_shape(target, c, r, off, grow):
        g = bmesh.ops.create_icosphere(target, subdivisions=3, radius=r)
        for v in g['verts']:
            d = v.co.normalized()
            k = 1 + .1 * noise.noise(d * 2.2 + off) + .035 * noise.noise(d * 5 + off)   # soft puffy, not spiky
            p = c + d * (r * k + grow)
            if p.z < .1: p.z = .1 + (p.z - .1) * .25                                    # flat-ish bottom
            v.co = p
        return g['verts']

    surf = []
    for c, r in lobes:
        off = Vector((random.random() * 50, random.random() * 50, random.random() * 50))
        vs = lobe_shape(bm, c, r, off, 0)
        lobe_shape(ink, c, r, off, .035)
        bm.normal_update()
        for f in {f for v in vs for f in v.link_faces}:
            for l in f.loops:
                p = l.vert.co
                buried = any((p - c2).length < r2 * .97 for c2, r2 in others(c))
                l[uvl].uv = (.5, .5)
                l[cl] = (*lin(toon((p - c).normalized(), p, TOP, -.15 if buried else 0)), 1)
        for v in vs:
            d = (v.co - c).normalized()
            if d.z > -.3 and all((v.co - c2).length > r2 * .95 for c2, r2 in others(c)):
                surf.append((v.co.copy(), d))

    # drop lobe faces buried inside other lobes (never seen, just overdraw)
    def cull(b, grow):
        dead = [f for f in b.faces if all(any((v.co - c2).length < r2 * .82 + grow for c2, r2 in lobes if (c2 - v.co).length > 1e-6 and (f.calc_center_median() - c2).length < r2 * .82 + grow) for v in f.verts)]
        bmesh.ops.delete(b, geom=dead, context='FACES')
    cull(bm, 0); cull(ink, .035)

    # chunky rounded leaves sitting on the puffs, pointing up and out; denser on the upper rim
    random.shuffle(surf)
    surf.sort(key=lambda s: -(s[1].z * .5 + random.random()))
    prof = [(0, 0), (.15, .42), (.4, .62), (.68, .55), (.9, .3), (1, 0)]   # round-bellied leaf
    for p, d in surf[:120]:
        L = .2 + random.random() * .08
        Wd = L * .78
        tang = (d.cross(Vector((0, 0, 1))) if abs(d.z) < .95 else d.cross(Vector((1, 0, 0)))).normalized()
        spin = Matrix.Rotation(random.uniform(-.9, .9), 3, d)
        side = spin @ tang
        along = (spin @ d.cross(tang)).normalized()
        if along.z < 0: along = -along
        along = (along + d * .45).normalized()
        base = p - along * L * .2 - d * .01
        ring = []
        for t, w in prof:
            q = base + along * L * t + d * (L * .18 * t * t)     # curls outward
            cup = d * (L * .06 * w)                               # slight cup so it isn't flat paper
            ring.append([bm.verts.new(q - side * Wd * w + cup), bm.verts.new(q), bm.verts.new(q + side * Wd * w + cup)] if w > 0 else [bm.verts.new(q)])
        bias = random.uniform(-.05, .12)
        n_leaf = (d + along * .3).normalized()
        for a in range(len(ring) - 1):
            A, B = ring[a], ring[a + 1]
            if len(A) == 1: faces = [(A[0], B[0], B[1]), (A[0], B[1], B[2])]
            elif len(B) == 1: faces = [(A[0], B[0], A[1]), (A[1], B[0], A[2])]
            else: faces = [(A[0], B[0], B[1]), (A[0], B[1], A[1]), (A[1], B[1], B[2]), (A[1], B[2], A[2])]
            for fv in faces:
                try: f = bm.faces.new(fv)
                except ValueError: continue
                for l in f.loops:
                    for ti, rr in enumerate(ring):
                        if l.vert in rr:
                            t = prof[ti][0]
                            u = .5 if len(rr) == 1 else rr.index(l.vert) / 2
                    l[uvl].uv = (u, t)
                    l[cl] = (*lin(toon(n_leaf, l.vert.co, TOP, .1 + bias + t * .12)), 1)

    # woody stems peeking out underneath, with a little fork
    for k in range(4):
        a = k / 4 * 6.283 + random.random()
        g = bmesh.ops.create_cone(bm, cap_ends=False, segments=8, radius1=.07, radius2=.035, depth=.5)
        m = Matrix.Translation((math.cos(a) * .14, math.sin(a) * .14, .22)) @ Matrix.Rotation(.4, 4, Vector((-math.sin(a), math.cos(a), 0)))
        bmesh.ops.transform(bm, matrix=m, verts=g['verts'])
        for f in {f for v in g['verts'] for f in v.link_faces}:
            for l in f.loops:
                l[uvl].uv = (.5, .5); l[cl] = (*lin(BARK_D.lerp(BARK, min(1, l.vert.co.z / .35))), 1)

    def finish(b, nm):
        me = bpy.data.meshes.new(nm)
        b.to_mesh(me); b.free()
        for p in me.polygons: p.use_smooth = True
        if me.color_attributes:
            me.color_attributes.active_color = me.color_attributes['Color']
            me.color_attributes.render_color_index = me.color_attributes.active_color_index
        me.transform(Matrix.Scale(SIZE, 4))
        ob = bpy.data.objects.new(nm, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob
    return finish(bm, name), finish(ink, name + 'Ink')

made = []
for i in range(3):
    a, b = build(11 + i * 7, 'Bush%d' % i)
    made += [a, b]
    print(a.name, len(a.data.polygons), 'faces;', b.name, len(b.data.polygons))

if LIVE:
    # show them side by side with a toon-ish look: vertex colours through an emission-free principled shader, ink in black
    leaf = bpy.data.materials.get('BushLeaf') or bpy.data.materials.new('BushLeaf')
    leaf.use_nodes = True
    nt = leaf.node_tree; bsdf = nt.nodes.get('Principled BSDF')
    vc = nt.nodes.get('VC') or nt.nodes.new('ShaderNodeVertexColor'); vc.name = 'VC'; vc.layer_name = 'Color'
    nt.links.new(vc.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = .8
    inkm = bpy.data.materials.get('BushInk') or bpy.data.materials.new('BushInk')
    inkm.use_nodes = True; inkm.use_backface_culling = True
    nt2 = inkm.node_tree; nt2.nodes.clear()          # flipped hull: draw only the faces turned toward us (its far side) dark
    o2 = nt2.nodes.new('ShaderNodeOutputMaterial'); ink_bsdf = nt2.nodes.new('ShaderNodeEmission'); ink_bsdf.inputs[0].default_value = (.01, .015, .01, 1)
    tr = nt2.nodes.new('ShaderNodeBsdfTransparent'); geo = nt2.nodes.new('ShaderNodeNewGeometry'); mx = nt2.nodes.new('ShaderNodeMixShader')
    nt2.links.new(geo.outputs['Backfacing'], mx.inputs[0]); nt2.links.new(tr.outputs[0], mx.inputs[1]); nt2.links.new(ink_bsdf.outputs[0], mx.inputs[2])
    nt2.links.new(mx.outputs[0], o2.inputs['Surface'])
    for i in range(3):
        for o in (bpy.data.objects['Bush%d' % i], bpy.data.objects['Bush%dInk' % i]):
            o.location.x = (i - 1) * 2.2
            o.data.materials.append(leaf if not o.name.endswith('Ink') else inkm)
        bm2 = bmesh.new(); me = bpy.data.objects['Bush%dInk' % i].data; bm2.from_mesh(me)
        bmesh.ops.reverse_faces(bm2, faces=bm2.faces); bm2.to_mesh(me); bm2.free()   # flipped hull: only its back shows
    result = {'made': [o.name for o in made]}
else:
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_materials='NONE', export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False, export_yup=True, export_apply=True)
