# Cartoon bush for Little Orbit: three variants (Bush0..Bush2) in one glb, painted by the game.
# Each is a clump of lumpy foliage lobes covered in leaf-shaped cards, on a few woody stems.
# Vertex colours (COLOR_0) carry the shading: dark and cool low down / inside, warm and light on top.
# UVs: leaf cards run 0..1 across/along the leaf (the game's veined leaf texture); lobes and stems sit at (.5,.5) = plain.
# Run: /tmp/bl/bin/python make_bush.py -- out.glb      (1 unit = about the player's knee-to-shoulder; bush ~1.1 tall)
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix, noise

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/bush.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)

def col(h): return Vector(((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255))
def lin(c): return Vector([x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c])
DARK, MID, LIGHT, TIP = col(0x24561f), col(0x3f8a32), col(0x74b444), col(0xa9d45c)
BARK = col(0x5a3b22)

def shade(p, top, extra=0.0):
    # height + how far it faces up/out: low/inside is dark, upper rim is light
    t = max(0.0, min(1.0, p.z / top * .75 + extra))
    c = DARK.lerp(MID, min(1, t * 1.6)) if t < .62 else MID.lerp(LIGHT, (t - .62) / .38)
    return c

def build(seed, name):
    random.seed(seed)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new('UVMap')
    cl = bm.loops.layers.color.new('Color')
    W, TOP = 1.25 + random.random() * .2, 1.0 + random.random() * .2
    lobes = []
    # a big middle lobe, a ring of side lobes, one or two on top
    lobes.append((Vector((0, 0, TOP * .5)), .5))
    n = 5 + random.randint(0, 1)
    for k in range(n):
        a = k / n * 6.283 + random.uniform(-.3, .3)
        r = W * .32
        lobes.append((Vector((math.cos(a) * r, math.sin(a) * r, TOP * (.32 + random.random() * .14))), .34 + random.random() * .07))
    for k in range(1 + random.randint(0, 1)):
        a = random.random() * 6.283
        lobes.append((Vector((math.cos(a) * .15, math.sin(a) * .15, TOP * .74)), .3 + random.random() * .05))
    surf = []   # points (with normals) on the outside for leaf cards
    for c, r in lobes:
        g = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
        vs = g['verts']
        off = Vector((random.random() * 50, random.random() * 50, random.random() * 50))
        for v in vs:
            d = v.co.normalized()
            # scalloped, cartoon-lumpy outline
            k = 1 + .16 * noise.noise(d * 2.6 + off) + .07 * noise.noise(d * 6 + off)
            p = c + d * r * k
            p.z = max(p.z, .12 + .3 * (p.z - .12) if p.z < .12 else p.z)   # flatten the underside
            v.co = p
        for f in {f for v in vs for f in v.link_faces}:
            for l in f.loops:
                p = l.vert.co
                inner = min((p - c2).length / r2 for c2, r2 in lobes if (c2 - c).length > 1e-6) if len(lobes) > 1 else 2
                l[uvl].uv = (.5, .5)
                cc = shade(p, TOP) * (.78 if inner < .95 else 1)
                l[cl] = (*lin(cc), 1)
        for v in vs:
            d = (v.co - c).normalized()
            # keep points that aren't buried inside another lobe and don't face the ground
            if d.z > -.35 and all((v.co - c2).length > r2 * .92 for c2, r2 in lobes if (c2 - c).length > 1e-6):
                surf.append((v.co.copy(), d))
    # leaf cards: pointed leaves, bent outward, lying a little out from the surface
    random.shuffle(surf)
    for p, d in surf[:150]:
        L = .22 + random.random() * .07
        Wd = L * .62
        up = Vector((0, 0, 1))
        tang = (d.cross(up) if abs(d.z) < .95 else d.cross(Vector((1, 0, 0)))).normalized()
        spin = Matrix.Rotation(random.uniform(-1, 1), 3, d)
        side = spin @ tang
        along = (spin @ d.cross(tang)).normalized()
        if along.z < 0: along = -along                      # leaves point upward and out
        along = (along + d * .3).normalized()
        base = p - along * L * .15
        prof = [(0, 0), (.28, .55), (.66, .5), (1, 0)]     # (t along, half width fraction)
        ring = []
        for t, w in prof:
            q = base + along * L * t + d * (L * .12 * t * t)  # curl outward
            ring.append([bm.verts.new(q - side * Wd * w), bm.verts.new(q + side * Wd * w)] if w > 0 else [bm.verts.new(q)])
        rows = [(0, 1), (1, 2), (2, 3)]
        tint = random.uniform(-.08, .1)
        for a, b in rows:
            A, B = ring[a], ring[b]
            if len(A) == 1: faces = [(A[0], B[0], B[1])]
            elif len(B) == 1: faces = [(A[0], B[0], A[1])]
            else: faces = [(A[0], B[0], B[1]), (A[0], B[1], A[1])]
            for fv in faces:
                try: f = bm.faces.new(fv)
                except ValueError: continue
                for l in f.loops:
                    # uv: across 0..1, along 0..1
                    for ti, rr in enumerate(ring):
                        if l.vert in rr:
                            t = prof[ti][0]
                            u = .5 if len(rr) == 1 else (0 if l.vert is rr[0] else 1)
                    l[uvl].uv = (u, t)
                    cc = shade(l.vert.co, TOP, .12 + tint).lerp(TIP, t * .35 * max(0, l.vert.co.z / TOP))
                    l[cl] = (*lin(cc), 1)
    # woody stems peeking out underneath
    for k in range(3):
        a = k / 3 * 6.283 + random.random()
        g = bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=.06, radius2=.035, depth=.4)
        m = Matrix.Translation((math.cos(a) * .12, math.sin(a) * .12, .18)) @ Matrix.Rotation(.35, 4, Vector((-math.sin(a), math.cos(a), 0)))
        bmesh.ops.transform(bm, matrix=m, verts=g['verts'])
        for f in {f for v in g['verts'] for f in v.link_faces}:
            for l in f.loops:
                l[uvl].uv = (.5, .5); l[cl] = (*lin(BARK * (.7 + .5 * l.vert.co.z / .4)), 1)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.color_attributes.active_color = me.color_attributes['Color']
    me.color_attributes.render_color_index = me.color_attributes.active_color_index
    me.transform(Matrix.Scale(.75, 4))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob

for i in range(3):
    ob = build(11 + i * 7, 'Bush%d' % i)
    ob.location.x = i * 2.0
    print(ob.name, len(ob.data.polygons), 'faces')

if '--render' in sys.argv:
    pass
else:
    for o in bpy.data.objects: o.location.x = 0
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_materials='NONE', export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False, export_yup=True, export_apply=True)
