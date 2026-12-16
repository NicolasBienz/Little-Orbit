# Sunny's body: a soft shirt (the same size as the classic character's body, so the game's tops still fit) with a rolled
# white collar and buttons, cartoon shorts with a waistband and two big buttons, four-finger gloves with flared cuffs and
# big rounded shoes. Gloves and shoes are built in the same frame as the classic ones, so the game can swap them in.
import bpy,bmesh,math
from mathutils import Vector,Matrix
from common import *
from hair import _family

def _ellip(name,c,r,seg=(40,28),f=None):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg[0],v_segments=seg[1],radius=1)
    for v in bm.verts:
        q=Vector((v.co.x*r[0],v.co.y*r[1],v.co.z*r[2]))
        if f:q=f(v.co.copy(),q)
        v.co=q+Vector(c)
    return obj_from_bm(bm,name)

BW,BD,BH=.207,.167,.249   # the body egg's half sizes (game units), centred at the origin
def body_pt(d):
    x,y,z=d;belly=max(0,-y)*sst(.3,-.6,z)*.07                      # a little round tummy
    chest=max(0,-y)*math.exp(-((z-.35)**2)/.1)*.03
    return Vector((x*BW,y*(BD+belly*BD+chest*BD),z*BH))

def build_body():
    out=[]
    # the shirt: soft, with a few gentle folds round the middle where it tucks into the shorts
    def f(d,q):
        fold=.004*math.sin(math.atan2(d.x,d.y)*9)*math.exp(-((d.z+.2)**2)/.04)
        return body_pt(d)+d*fold
    sh=_ellip('Shirt',(0,0,0),(1,1,1),(48,32),f);shade_smooth(sh);sub(sh,1);sh.data.materials.append(mat('Shirt'));out.append(sh)
    # the collar: two rounded flaps that roll over and fold down onto the chest
    for s in(1,-1):
        bm=bmesh.new();N=28;rows=6
        for r in range(rows):
            for i in range(N):
                t=i/(N-1);a=math.radians(-6+120*t)*s           # round the neck from the front middle outward
                k=r/(rows-1);roll=math.sin(k*math.pi*.9)
                rad=.12+.07*k;z=.245-.075*k*(1-.35*t)+.015*roll
                p=Vector((math.sin(a)*rad,-math.cos(a)*rad*.9,z))
                d=body_pt(p.normalized());p=p.normalized()*(d.length+.012+.012*roll)
                p.z=z;bm.verts.new(p)
        bm.verts.ensure_lookup_table()
        for r in range(rows-1):
            for i in range(N-1):bm.faces.new((bm.verts[r*N+i],bm.verts[r*N+i+1],bm.verts[(r+1)*N+i+1],bm.verts[(r+1)*N+i]))
        o=obj_from_bm(bm,'Collar');solidify(o,.01,0);shade_smooth(o);sub(o,1 if GAME[0] else 2);o.data.materials.append(mat('Collar'));out.append(o)
    # three little shirt buttons
    for k in range(3):
        z=.14-.075*k;p=body_pt(Vector((0,-1,z/BH)).normalized());b=_ellip('Btn',(p.x,p.y-.004,z),(.014,.007,.014),(16,10));shade_smooth(b);sub(b,1);b.data.materials.append(mat('Button'));out.append(b)
    # the shorts: a little bigger than the body below the middle, a rolled waistband, two big buttons in front
    def fs(d,q):
        p=body_pt(d)*1.055;flare=sst(-.3,-1,d.z)*.02
        return p+Vector((d.x,d.y,0))*flare
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=32,radius=1)
    kill=[v for v in bm.verts if v.co.z*BH>-.04]
    for v in bm.verts:v.co=fs(v.co.copy(),None)
    bmesh.ops.delete(bm,geom=kill,context='VERTS')
    o=obj_from_bm(bm,'Shorts');solidify(o,.012,-1);shade_smooth(o);sub(o,1);o.data.materials.append(mat('Shorts'));out.append(o)
    bm=bmesh.new();N=64
    for i in range(N):pass
    band=bpy.data.curves.new('band','CURVE');band.dimensions='3D';band.bevel_depth=.014;band.bevel_resolution=4
    sp=band.splines.new('POLY');sp.points.add(N-1);sp.use_cyclic_u=True
    for i,q in enumerate(sp.points):
        a=2*math.pi*i/N;p=fs(Vector((math.sin(a),-math.cos(a),-.17)).normalized(),None);q.co=(p.x*1.01,p.y*1.01,-.045,1)
    bo=bpy.data.objects.new('Band',band);col().objects.link(bo);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=bo;bo.select_set(True);bpy.ops.object.convert(target='MESH');bo=bpy.context.view_layer.objects.active
    shade_smooth(bo);bo.data.materials.append(mat('Shorts'));out.append(bo)
    for s in(1,-1):
        p=fs(Vector((s*.45,-.9,-.42)).normalized(),None);b=_ellip('BigBtn',(p.x,p.y-.006,-.1),(.03,.012,.03),(20,12));shade_smooth(b);sub(b,1);b.data.materials.append(mat('Button'));out.append(b)
    return out

def build_glove():
    # palm and fingers flow into one soft shape; three plump fingers and a thumb, and a flared cuff at the wrist.
    # Frame (same as the classic glove): wrist at the origin, the hand hangs down -Z, back of the hand toward -Y
    el=[((0,0,-.075),.07,2.0,(1,.55,.9)),((0,0,-.1),.065,2.0,(1,.5,.8))]
    for k,x in enumerate((-.04,0,.04)):
        for j in range(4):el.append(((x*(1+.15*j),.004,-.13-.02*j),.03-.002*j,2.4))
    for j in range(4):el.append(((.065+.012*j,-.01,-.07-.022*j),.028-.002*j,2.4))
    hand=_family('GloveHand',el,.006)
    m=hand.modifiers.new('rm','REMESH');m.mode='VOXEL';m.voxel_size=.004;m.use_smooth_shade=True;apply_mods(hand)
    if GAME[0]:dm=hand.modifiers.new('d','DECIMATE');dm.ratio=.35;apply_mods(hand)
    hand.data.materials.clear();hand.data.materials.append(mat('Glove'))
    # the cuff: a flared ring, lathed
    bm=bmesh.new();prof=[(.045,0),(.052,.012),(.062,.03),(.07,.042),(.064,.05),(.05,.046),(.042,.03),(.04,.0)];N=40;rings=[]
    for r,z in prof:
        rings.append([bm.verts.new((math.cos(2*math.pi*i/N)*r*1.05,math.sin(2*math.pi*i/N)*r*.8,-.03+z)) for i in range(N)])
    for a,b in zip(rings,rings[1:]):
        for i in range(N):bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]))
    for i in range(N):bm.faces.new((rings[-1][i],rings[-1][(i+1)%N],rings[0][(i+1)%N],rings[0][i]))
    cuff=obj_from_bm(bm,'Cuff');shade_smooth(cuff);sub(cuff,1 if GAME[0] else 2);cuff.data.materials.append(mat('Glove'))
    for o in(hand,cuff):shade_smooth(o)
    return [hand,cuff]

def build_shoe():
    # big round toe, a heel, laces bump; a separate darker sole. Frame like the classic shoe: ankle at the origin, the toe
    # pointing -Y, sole at the bottom
    el=[((0,-.13,-.09),.15,2.0,(1.05,.95,.55)),((0,-.03,-.09),.13,2.0,(1.0,1.0,.58)),((0,.05,-.08),.11,2.0,(.95,.75,.62)),((0,-.02,-.035),.075,2.0)]
    sh=_family('Shoe',el,.007)
    m=sh.modifiers.new('rm','REMESH');m.mode='VOXEL';m.voxel_size=.005;m.use_smooth_shade=True;apply_mods(sh)
    if GAME[0]:dm=sh.modifiers.new('d','DECIMATE');dm.ratio=.35;apply_mods(sh)
    sh.data.materials.clear();sh.data.materials.append(mat('Shoe'))
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=16,radius=1)
    for v in bm.verts:
        x,y,z=v.co;w=1-.15*sst(.3,1,y);v.co=Vector((x*.098*w,y*.175-.05,math.copysign(abs(z)**.35,z)*.014-.143))
    so=obj_from_bm(bm,'Sole');shade_smooth(so);sub(so,1);so.data.materials.append(mat('Sole'))
    return [sh,so]

def hose(name,pts,r=.026):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=4;cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for bp,p in zip(sp.bezier_points,pts):bp.co=p;bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu);col().objects.link(o);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.view_layer.objects.active
    shade_smooth(o);o.data.materials.append(mat('Hose'));return o
