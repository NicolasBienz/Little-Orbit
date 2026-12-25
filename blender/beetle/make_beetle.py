"""The user's orange Beetle, all of it drawn from code:   PACKDIR=folder /tmp/bl/bin/python blender/beetle/make_beetle.py --pack [--view out.jpg shot ...]
bkit.py: the kit (surfaces as grids with true normals, turned parts, tubes, .glb) · shape.py: the body's curves and surfaces, measured from the user's photo · body.py: the outside · inside.py: the inside · motor.py: boot and engine · extras.py: what can be put on it · this file: puts it together, works out how much light reaches every point (bake),
writes /tmp/beetle_raw.glb and packs it into models/deco/beetle.glb (pack.mjs: light versions; PACKDIR = a folder with node_modules, else tools/). LIST=n prints what costs most, BAKE=0 leaves the light out (quicker).
A mesh = part~material; ~lip and ~in after it say from how near it is wanted (pack.mjs). 'part+choice' is only on cars whose look has that choice (wheels, what's on the roof...)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import *; from shape import *; from body import *; from inside import *; from motor import *; from extras import *
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
def make_all():
    make_bonnet(); make_nose(); make_top(); make_tail(); make_door(); make_sides(); make_wing(WFr, 44, None); make_wing(WRe, 40, None)
    make_trim(); make_rail(); make_lamps(); make_bumper(1); make_bumper(0); make_boards(); make_rear(); make_plates(); make_wheel(); make_fit(); make_louvres(); make_under(); make_inside(); make_steer(); make_levers(); make_needle(); make_open(); make_extras(); tuck()

def tuck():
    """behind the side windows the skin curves in more than the lines the lining follows: what lies there keeps this far behind it"""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    P, N, T, _ = B.join((BODY, 'paint', 0)); t = BVHTree.FromPolygons(P.tolist(), T[((P[T].mean(1)-V(0, .75, -.6))*np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]])).sum(1) > 0].tolist(), all_triangles=True)
    for m, deep in (('cloth', .010), ('card', .009), ('carpet', .005)):
        for X, *_ in B.m[(BODY, m, 0)]:
            for j in np.where((X[:, 2] < -1.10) & (X[:, 1] > .80))[0]:
                q, n, _, _ = t.find_nearest(Vector(X[j]), .07)
                if q is not None and (s := (V(*X[j])-V(*q))@V(*n)) > -deep: X[j] -= V(*n)*(s+deep)

# ---------- the light: how much of it reaches each point, and what the car itself covers ----------
_a = np.arctan2(.55, -.835); SWR = np.array([[1, 0, 0], [0, np.cos(_a), np.sin(_a)], [0, -np.sin(_a), np.cos(_a)]]); SWO = V(.33, .87, .17); WHEEL = [(.640, 1.175, 1), (-.640, 1.175, -1), (.660, -1.175, 1), (-.660, -1.175, -1)]
def copies(part):
    """where the game puts a part: [(turn, place, mirrored)...]"""
    I = np.eye(3)
    part = part.split('+')[0]+('|m' if part.endswith('|m') and '+' in part else '')
    if part == 'wh': return [(np.diag([s, 1., s]), V(x, R0, z), False) for x, z, s in WHEEL]
    if part in ('steer', 'steerAx'): return [(SWR, SWO, False)]
    return [(I, V(0, 0, 0), False)]+([(I, V(0, 0, 0), True)] if part.endswith('|m') or part in ('doorL', 'lf0', 'si0', 'lr0', 'si2', 'rv0') else [])
LATE = ('boot', 'motor', 'belt')
def bake(rays=44, near=.42):
    """{(part, material): [[shade, covered]...]} for every point. shade: how open the place is (corners dark, the inside dimmer than the outside); covered 1: something of the car is over it, so neither snow nor rain gets there"""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    def tree(ok, clear=('glass', 'lens')):
        A, T, o = [], [], 0
        for k in B.m:
            if k[1].split('~')[0] in clear or k[1].endswith('~fine') or not ok(k[0]): continue      # small things would leave blotches on the big plain parts behind them
            P, _, t, _ = B.join(k)
            for R, q, m in copies(k[0]): X = P@R.T+q; X = X*[-1, 1, 1] if m else X; A.append(X); T.append(t+o); o += len(X)
        return BVHTree.FromPolygons(np.concatenate(A).tolist(), np.concatenate(T).tolist(), all_triangles=True)
    late = lambda p: p.startswith(LATE); base = lambda p: '+' not in p or p == 'wh+lat'; roof = tree(lambda p: base(p) and not late(p), ('lens',)); shut, up = tree(lambda p: base(p) and not late(p)), tree(lambda p: base(p) and p.split('|')[0] not in ('hood', 'lid'))
    # what can be chosen gets its light from the car and from itself, the car none of its shade
    tag = lambda p: p.split('|')[0].partition('+')[2]; own = {g: tree(lambda p: tag(p) == g and p[:2] != 'wh' or base(p) and not late(p) or tag(p) == 'rack' and g in ('bag', 'surf')) for g in {tag(k[0]) for k in B.m if k[0][:2] != 'wh'} if g}; wheel = {g: tree(lambda p: p in ('wh', 'wh+'+g)) for g in ('lat', 'cap')}
    i = np.arange(rays)+.5; r = np.sqrt(i/rays); a = i*2.399963; H = np.stack([r*np.cos(a), r*np.sin(a), np.sqrt(1-r*r)], 1); out = {}; sky = [unit(V(x, 1, z)) for x, z in ((0, 0), (.45, 0), (-.45, 0), (0, .45), (0, -.45))]
    for k in B.m:
        P, N, T, S = B.join(k); R, q, _ = copies(k[0])[0]; w = k[0][:2] == 'wh'; g = tag(k[0]); t = wheel[g or 'lat'] if w else own[g] if g else up if late(k[0]) else shut; X, M = P@R.T+q, N@R.T; o = np.empty((len(X), 2)); seen = {}; skin_ = (S > .999 if k[1] == 'wing' else ((X-X*[0, 0, .6]-V(0, .7, 0))*M).sum(1) > 0) if k[1].split('~')[0] in ('paint', 'wing') and not g else np.zeros(len(X), bool); flat = k[1].split('~')[0] in ('glass', 'lens')
        for j in range(len(X)):
            key = (*np.round(X[j], 4), *np.round(M[j], 2)); v = seen.get(key)
            if v is None:
                n = M[j]; e = unit(np.cross(n, V(0, 1, 0) if abs(n[1]) < .9 else V(1, 0, 0))); D = H@np.array([e, np.cross(n, e), n]); s = Vector(X[j]+n*(.014 if skin_[j] else .004)); far = hid = 0.      # a panel's own rolled edge throws no shade on it
                for d in D:
                    h = t.ray_cast(s, Vector(d), 4.)[3]
                    if h is None: far += 1
                    elif h < near: hid += (1-h/near)**1.2
                far /= rays; hid /= rays; c = sum((t if g else roof).ray_cast(Vector(X[j]+n*.004+V(0, .012, 0)), Vector(u), 3.)[3] is not None for u in sky); v = seen[key] = (np.clip(1-1.05*hid, .12, 1)*(.60+.40*min(1, far/.42)), 1. if c > 3 or w else 0.)
            o[j] = v
        if flat: o[:, 0] = 1
        q = skin_; o[q, 0] = 1-(1-o[q, 0])*.30; o[q, 1] = 0; q = ~q & (S > .999) & (k[1] == 'paint') & (not g); o[q, 0] = 1-(1-o[q, 0])*.55      # big smooth skins, few points: the game's own shading does it there
        if k[1].split('~')[0] in ('dial', 'radio', 'emblem', 'badge'): o[:, 0] = np.maximum(o[:, 0], .85)      # pictures stay readable
        if k[1] == 'cloth': o[:, 0] = np.maximum(o[:, 0], .58)      # its edges lie behind one another: no smudges there
        if k[:2] == ('hood|m', 'paint'): o[skin_ & onstep(P), 1] = .4      # the pressed step of the bonnet: 13zx-car.js leaves it out of the ink
        o[:, 0] *= S; out[k] = o
    return out
def export(raw='/tmp/beetle_raw.glb'):
    """a mesh for each part and material, named part~material; pack.mjs makes the light versions and the file"""
    import subprocess, shutil, time; t0 = time.time(); L = bake() if os.environ.get('BAKE') != '0' else {}; nodes = []
    if L: print('light: %d points, %.0f s' % (sum(len(v) for v in L.values()), time.time()-t0))
    for k in sorted(B.m): P, N, T, S = B.join(k); nodes.append(dict(name='~'.join(map(str, k[:2])), mesh=(P, N, T, L.get(k, np.stack([S, S*0], 1)))))
    glb(raw, nodes); out = os.path.join(ROOT, 'models', 'deco', 'beetle.glb'); d = os.environ.get('PACKDIR', os.path.join(ROOT, 'tools'))
    if '--pack' in sys.argv:
        for f, a in (('pack', [raw, out]), ('holes', [out])): t = os.path.join(d, '_beetle_%s.mjs' % f); shutil.copy(os.path.join(HERE, f+'.mjs'), t); subprocess.run(['node', t, *a], check=True); os.remove(t)
if __name__ == '__main__':
    make_all(); export()
    import view; view.main(B, sys.argv[1:])
