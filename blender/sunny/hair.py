# Sunny's hair: sculpted volume. Built as blended soft shapes (metaballs) so the clumps flow into each other with no seams,
# then turned into a clean, evenly spaced mesh (voxel remesh), smoothed, and given a few soft grooves along the flow.
import bpy,bmesh,math
from mathutils import Vector
from common import *
from head import head_point

def _family(name,elems,res=.011,thresh=.6):
    mb=bpy.data.metaballs.new(name);mb.resolution=res;mb.render_resolution=res;mb.threshold=thresh
    o=bpy.data.objects.new(name,mb);col().objects.link(o)
    for (c,r,stiff,*rest) in elems:
        e=mb.elements.new();e.co=Vector(c);e.radius=r;e.stiffness=stiff
        if rest:
            e.type='ELLIPSOID';e.size_x,e.size_y,e.size_z=rest[0]
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.convert(target='MESH');m=bpy.context.view_layer.objects.active;m.name=name;return m

def hairline(d):
    # where the hair stops: high over the forehead (sweeping up toward the right), down to the top of the cheeks at the sides,
    # low at the nape
    front=max(0,-d.y);back=max(0,d.y)
    return .95*front**.9-.08*d.x*front-.12*(1-front)-.35*back**2

def comb(o,main):
    """soft grooves along the way the hair is combed: down and back over the crown, along the length of the pompadour
    roll at the front, and round the coil of the curl"""
    me=o.data;me.calc_normals_split() if hasattr(me,'calc_normals_split') else None
    bm=bmesh.new();bm.from_mesh(me);bm.normal_update()
    for v in bm.verts:
        p=v.co
        if main:
            lon=math.atan2(p.x,p.y+.05);g1=.5-.5*math.cos(lon*18)
            ang=math.atan2(p.z-.27,p.y+.12);g2=.5-.5*math.cos(ang*9)
            w=sst(-.08,-.18,p.y)*sst(.15,.24,p.z)
            g=g1*(1-w)+g2*w
        else:
            r=math.hypot(p.x+.06,p.z-.45);g=.5-.5*math.cos(r*110)
        v.co=p-v.normal*.0055*g
    bm.to_mesh(me);bm.free()

def build_hair():
    # 1 · the mass over the crown, sides and back: soft balls sitting on the skull, overlapping into one volume
    elems=[]
    n=260;ga=math.pi*(3-math.sqrt(5))
    for i in range(n):
        z=1-2*(i+.5)/n;r=math.sqrt(1-z*z);a=ga*i;d=Vector((r*math.cos(a),r*math.sin(a),z))
        if d.z<hairline(d):continue
        p=head_point(d);elems.append((p+d*.004,.1,2.0))
    # fuller at the back and over the ears, the way the hair puffs out round the head
    for c,r in(((0,.2,.12),.16),((-.2,.1,.05),.12),((.2,.11,.07),.11),((0,.12,.28),.15)):elems.append((c,r,1.5))
    # the ends flick out in rounded locks along the lower edge, at the sides and the back
    for k in range(11):
        a=math.radians(-80+160*k/10);d=Vector((math.sin(a)*.95,math.cos(a)*.95,0)).normalized()
        d.z=hairline(d)-.06;d.normalize();p=head_point(d);elems.append((p*1.06,.055+.012*math.cos(k*1.7),2.2))
    # 2 · the pompadour: a big roll rising off the forehead, sweeping up from the right temple over to the left
    sweep=[(.21,-.06,.26,.08),(.16,-.12,.32,.1),(.09,-.15,.36,.11),(.0,-.16,.38,.115),(-.09,-.14,.38,.11),(-.16,-.1,.36,.1),(-.21,-.04,.32,.08)]
    for x,y,z,r in sweep:elems.append(((x,y,z),r,1.8))
    main=_family('HairMain',elems)
    # 3 · the curl: a fat lock that coils round on itself at the top left (its own volume, so it keeps a crisp crease)
    # standing almost upright and facing forward, so from the front it reads as a round rolled curl
    ce=[];c0=Vector((-.06,-.1,.45));X=Vector((1,0,0));U=Vector((0,.28,.96)).normalized();Nn=X.cross(U)
    for i in range(52):
        t=i/51;th=math.pi*1.05-t*math.pi*3.1;rr=.105*(1-.78*t)
        p=c0+X*(rr*math.cos(th))+U*(rr*math.sin(th))-Nn*(.03*t)
        ce.append((tuple(p),.07*(1-.35*t),2.6))
    curl=_family('HairCurl',ce,.009)
    out=[]
    for o,vs in((main,.0085),(curl,.0065)):
        m=o.modifiers.new('rm','REMESH');m.mode='VOXEL';m.voxel_size=vs;m.use_smooth_shade=True
        s=o.modifiers.new('sm','CORRECTIVE_SMOOTH');s.factor=.8;s.iterations=12;s.use_only_smooth=True
        apply_mods(o);comb(o,o is main)
        if GAME[0]:
            dm=o.modifiers.new('dec','DECIMATE');dm.ratio=.3;apply_mods(o)
        shade_smooth(o);o.data.materials.clear();o.data.materials.append(mat('Hair'));out.append(o)
    return out
