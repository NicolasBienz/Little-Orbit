# Guy's body, designed around the user's head (which is left exactly as it is). The head's language is chunky, soft,
# rounded forms with a satin finish, so the body is built the same way: blended soft volumes (metaballs) turned into clean
# even meshes (voxel remesh) and smoothed, with rolled edges on the clothes instead of sharp cuts.
# Outfit carried on from the bit of clothing on the bust: dusty-rose shirt with a rounded collar and a mustard cord tie,
# a short cream jacket worn open, puffy chocolate shorts with a belt, white four-finger gloves and big glossy shoes.
# Units are the game's; Blender Z up, -Y front. Torso parts are centred on the body (the game lifts them .2 above the hips);
# gloves and shoes are in the same frames as the game's classic ones.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sunny'))
import bpy,bmesh,math
from mathutils import Vector,Matrix,Euler
from mathutils.bvhtree import BVHTree
import common
from common import *
common.PAL.update({
 'GShirt':((.8,.46,.44),.75,0),'GCollar':((.96,.93,.84),.7,0),'GJacket':((.95,.91,.8),.62,0),'GCord':((.86,.68,.3),.45,0),
 'GShorts':((.36,.23,.17),.7,0),'GBelt':((.2,.13,.09),.4,0),'GBuckle':((.9,.76,.4),.3,0),'GButton':((.96,.9,.76),.35,0),
 'GGlove':((.98,.97,.94),.5,0),'GShoe':((.42,.18,.12),.28,0),'GSole':((.17,.11,.08),.6,0),'GSock':((.3,.2,.15),.7,0),'GSkin':((1.0,.92,.62),.5,.1)})

def mball(name,elems,res=.008,thresh=.6,voxel=.006,smooth_it=10):
    mb=bpy.data.metaballs.new(name);mb.resolution=res;mb.render_resolution=res;mb.threshold=thresh
    o=bpy.data.objects.new(name,mb);col().objects.link(o)
    for e_ in elems:
        c,r,st=e_[0],e_[1],e_[2];e=mb.elements.new();e.co=Vector(c);e.radius=r;e.stiffness=st
        if len(e_)>3:
            e.type='ELLIPSOID';e.size_x,e.size_y,e.size_z=e_[3]
        if len(e_)>4:e.rotation=Euler(e_[4]).to_quaternion()
    bpy.context.view_layer.update();bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.convert(target='MESH');m=bpy.context.view_layer.objects.active;m.name=name
    r=m.modifiers.new('rm','REMESH');r.mode='VOXEL';r.voxel_size=voxel;r.use_smooth_shade=True
    s=m.modifiers.new('sm','CORRECTIVE_SMOOTH');s.factor=.7;s.iterations=smooth_it;s.use_only_smooth=True
    apply_mods(m)
    if GAME[0]:d=m.modifiers.new('d','DECIMATE');d.ratio=.28;apply_mods(m)
    shade_smooth(m);m.data.materials.clear();return m

def tube(name,pts,r,mat_name,cyclic=False,res=4,ures=10,radii=None):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=res;cu.resolution_u=ures;cu.use_fill_caps=not cyclic
    sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1);sp.use_cyclic_u=cyclic
    for i,(bp,p) in enumerate(zip(sp.bezier_points,pts)):
        bp.co=p;bp.handle_left_type=bp.handle_right_type='AUTO'
        if radii:bp.radius=radii[i]
    o=bpy.data.objects.new(name,cu);col().objects.link(o);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.convert(target='MESH');o=bpy.context.view_layer.objects.active;shade_smooth(o);o.data.materials.append(mat(mat_name));return o

def ellip(name,c,r,mat_name,seg=(32,20),rot=(0,0,0),subd=1):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg[0],v_segments=seg[1],radius=1);E=Euler(rot)
    for v in bm.verts:q=Vector((v.co.x*r[0],v.co.y*r[1],v.co.z*r[2]));q.rotate(E);v.co=q+Vector(c)
    o=obj_from_bm(bm,name);shade_smooth(o);sub(o,subd);o.data.materials.append(mat(mat_name));return o

# ---------------- the torso: a soft pear (narrow shoulders, a little round tummy), the same size as the game's body ----------------
BW,BD,BH=.152,.13,.249   # slimmer than the game's classic body (.207 x .167), to match his thin legs
def torso_pt(d):
    x,y,z=d
    w=1-.16*sst(.2,1,z)+.05*math.exp(-((z+.25)**2)/.15)          # narrower at the shoulders, fuller low down
    belly=max(0,-y)*math.exp(-((z+.15)**2)/.2)*.08
    return Vector((x*BW*w,y*BD*(1+belly)*w**.5,z*BH))

def build_torso():
    out=[]
    # shirt (only the front shows inside the open jacket, the rest is underneath): soft folds where it tucks in
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=32,radius=1)
    for v in bm.verts:
        d=v.co.copy();p=torso_pt(d);a=math.atan2(d.x,-d.y)
        p+=d*.004*math.sin(a*11)*math.exp(-((d.z+.55)**2)/.03)
        v.co=p
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-.08],context='VERTS')
    sh=obj_from_bm(bm,'Shirt');shade_smooth(sh);sub(sh,1);sh.data.materials.append(mat('GShirt'));out.append(sh)
    bvh=BVHTree.FromObject(sh,bpy.context.evaluated_depsgraph_get())
    def on(p,lift):
        d=p.normalized();h=bvh.ray_cast(d*1.0,-d);return (h[0]+h[1]*lift) if h[0] else p
    # placket and buttons down the front of the shirt
    out.append(tube('Placket',[on(Vector((0,-1,z/BH)),.002) for z in (.16,.05,-.06,-.14)],.006,'GShirt',res=2,ures=6))
    for z in (.1,.0,-.1):
        p=on(Vector((0,-1,z/BH)).normalized()*.2,.006);out.append(ellip('Btn',p,(.013,.006,.013),'GButton',(16,10)))
    # a little neck, mostly hidden by the collar
    neck=ellip('Neck',(0,-.01,.25),(.075,.07,.06),'GSkin',(24,14));out.append(neck)
    # the rounded collar: two soft flaps folding down over the jacket lapels, with a rolled edge
    for s in(1,-1):
        bm=bmesh.new();N=26;rows=7;grid=[]
        for r in range(rows):
            row=[]
            for i in range(N):
                t=i/(N-1);a=math.radians(4+112*t)*s;k=r/(rows-1)
                rad=.075+.085*k;z=.255-.075*k-.03*k*t+.014*math.sin(k*math.pi)
                p=Vector((math.sin(a)*rad,-math.cos(a)*rad*.95,z));q=on(p,.012+.014*math.sin(k*math.pi*.9))
                q.z=z;row.append(bm.verts.new(q))
            grid.append(row)
        for r in range(rows-1):
            for i in range(N-1):bm.faces.new((grid[r][i],grid[r][i+1],grid[r+1][i+1],grid[r+1][i]))
        o=obj_from_bm(bm,'Collar');solidify(o,.012,0);shade_smooth(o);sub(o,1 if GAME[0] else 2);o.data.materials.append(mat('GCollar'));out.append(o)
    # the cord tie: a soft knot at the throat and two cords hanging down, each ending in a little tassel bead
    out.append(ellip('Knot',on(Vector((0,-1,.86)).normalized()*.2,.03),(.02,.016,.018),'GCord',(16,10)))
    k0=on(Vector((0,-1,.86)).normalized()*.2,.03)
    for s in(1,-1):
        pts=[k0+Vector((s*.005,-.004,-.01)),k0+Vector((s*.02,-.012,-.05)),k0+Vector((s*.03,-.012,-.095))]
        out.append(tube('Cord',pts,.0045,'GCord',res=2,ures=8))
        out.append(ellip('Bead',pts[-1]+Vector((0,0,-.014)),(.011,.011,.017),'GCord',(14,10)))
    return out,on

def build_jacket(on):
    """an open cream jacket: a soft shell over the torso from the shoulders to just below the waist, open down the
    front with curved lapels, puffed shoulders, a little flare at the hem, and a rolled edge all the way round"""
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=40,radius=1)
    kill=[]
    def opening(d):
        # half-width of the front opening at this height: narrow at the throat, wide across the tummy (the lapels' curve)
        z=d.z;return .16+.34*sst(.75,-.2,z)
    for v in bm.verts:
        d=v.co.copy()
        if d.z<-.16 or d.z>.86+.1*max(0,d.y):kill.append(v);continue
        if d.y<0 and abs(d.x)<opening(d)*max(0,-d.y)**.25:kill.append(v);continue
        p=torso_pt(d)*1.06
        p+=d*.014*math.exp(-((d.z-.55)**2)/.04)*min(1,abs(d.x)*2.5)        # softly rounded shoulders
        p+=Vector((d.x,d.y,0))*.014*sst(.1,-.16,d.z)                      # the hem flares out a little
        v.co=p
    bmesh.ops.delete(bm,geom=kill,context='VERTS')
    jk=obj_from_bm(bm,'Jacket')
    # the open edge becomes one long loop: roll it into a soft piped edge
    me=jk.data;bm=bmesh.new();bm.from_mesh(me);edges=[e for e in bm.edges if e.is_boundary]
    loops=[];seen=set()
    for e in edges:
        if e in seen:continue
        loop=[e.verts[0]];cur=e.verts[1];prev_e=e;seen.add(e)
        while cur is not loop[0]:
            loop.append(cur);nxt=[x for x in cur.link_edges if x.is_boundary and x is not prev_e and x not in seen]
            if not nxt:break
            prev_e=nxt[0];seen.add(prev_e);cur=prev_e.other_vert(cur)
        loops.append(loop)
    # smooth each edge loop into a clean flowing line (the cut follows the mesh grid, so it starts out stepped)
    for L in loops:
        n=len(L)
        for it in range(14):
            new=[(L[i-1].co+L[(i+1)%n].co)*.25+L[i].co*.5 for i in range(n)]
            for v,c in zip(L,new):v.co=c
    loops=[[v.co.copy() for v in L] for L in loops]
    bm.to_mesh(me);bm.free()
    solidify(jk,.014,1);shade_smooth(jk);sub(jk,1 if GAME[0] else 2);jk.data.materials.append(mat('GJacket'))
    out=[jk]
    for L in loops:
        if len(L)<8:continue
        step=max(1,len(L)//90);pts=L[::step]
        out.append(tube('JEdge',pts,.015,'GJacket',cyclic=True,res=3,ures=4))
    # two pockets low on the front, and a cream button on each side where the jacket would close
    for s in(1,-1):
        p=on(Vector((s*.62,-.75,.12)).normalized()*.2,.034)
        out.append(tube('Pocket',[p+Vector((-.035,0,0)),p+Vector((0,-.004,-.004)),p+Vector((.035,0,0))],.006,'GJacket',res=2,ures=6))
    # a little half-belt across the back with a button at each end
    pts=[on(Vector((x,1,.05)).normalized()*.2,.034) for x in(-.45,-.15,.15,.45)]
    out.append(tube('BackBelt',pts,.012,'GJacket',res=3,ures=8))
    for x in(-.45,.45):out.append(ellip('BBtn',on(Vector((x,1,.05)).normalized()*.2,.048),(.013,.006,.013),'GButton',(16,10)))
    return out

def build_shorts():
    """puffy short trousers: hips and two round legs blended into one soft shape, the leg openings rolled, a belt"""
    el=[((0,0,-.12),.21,2.0,(1.02,.92,.62)),((0,.02,-.2),.17,2.0,(1.0,.92,.62))]
    for s in(1,-1):el+=[((s*.085,0,-.29),.125,2.2,(.9,.95,1.05)),((s*.095,-.005,-.34),.1,2.2)]
    sh=mball('Shorts',el,.009,voxel=.006)
    bm=bmesh.new();bm.from_mesh(sh.data)
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,-.395),plane_no=(0,0,1),clear_inner=True)
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,-.045),plane_no=(0,0,-1),clear_inner=True)
    hem=[]
    for e in bm.edges:
        if e.is_boundary and all(v.co.z<-.3 for v in e.verts):hem.append(e)
    rings={1:[],-1:[]}
    for e in hem:
        for v in e.verts:rings[1 if v.co.x>0 else -1].append(v.co.copy())
    bm.to_mesh(sh.data);bm.free()
    solidify(sh,.01,-1);shade_smooth(sh);sh.data.materials.append(mat('GShorts'));out=[sh]
    for s,pts in rings.items():
        if not pts:continue
        c=sum(pts,Vector())/len(pts);pts.sort(key=lambda p:math.atan2(p.y-c.y,p.x-c.x));pts=pts[::max(1,len(pts)//40)]
        out.append(tube('Cuff',[c+(p-c)*1.03 for p in pts],.016,'GShorts',cyclic=True,res=3,ures=4))
    # belt round the top with a rounded buckle
    bm=None;pts=[]
    for i in range(48):
        a=2*math.pi*i/48;d=Vector((math.sin(a),-math.cos(a),-.19)).normalized();p=torso_pt(d)
        pts.append(Vector((p.x*1.13,p.y*1.17,-.07)))
    out.append(tube('Belt',pts,.02,'GBelt',cyclic=True,res=3,ures=4))
    for o in out[-1:]:
        for v in o.data.vertices:v.co.z=-.07+(v.co.z+.07)*1.4
    out.append(ellip('Buckle',(0,pts[0].y-.018,-.07),(.04,.012,.03),'GBuckle',(20,12)))
    return out

def build_glove():
    """a plump white cartoon glove: palm and four fingers blended into one shape, a flared cuff and a rose shirt cuff
    peeking out of the sleeve. Frame like the game's classic glove: wrist at the origin, hand hanging down -Z"""
    el=[((0,0,-.085),.085,2.0,(1,.62,.95)),((0,-.004,-.06),.065,2.0)]
    for k,x in enumerate((-.042,-.014,.014,.042)):
        L=.06 if k in(1,2) else .05
        for j in range(6):
            t=j/5;curl=.03*t*t
            el.append(((x*(1+.12*t),.006+curl,-.135-L*t+.01*t*t),.033-.004*t,2.8))
    for j in range(6):t=j/5;el.append(((.066+.02*t,-.018-.012*t,-.075-.03*t),.034-.004*t,2.8))
    hand=mball('GloveHand',el,.006,voxel=.004,smooth_it=8);hand.data.materials.append(mat('GGlove'))
    # flared cuff, lathed with a rolled lip
    bm=bmesh.new();prof=[(.048,-.02),(.055,-.005),(.068,.015),(.079,.03),(.082,.04),(.074,.048),(.06,.04),(.05,.02),(.046,-.02)];N=48;R=[]
    for r,z in prof:R.append([bm.verts.new((math.cos(2*math.pi*i/N)*r,math.sin(2*math.pi*i/N)*r*.82,-.03+z)) for i in range(N)])
    for a,b in zip(R,R[1:]):
        for i in range(N):bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]))
    cuff=obj_from_bm(bm,'GloveCuff');shade_smooth(cuff);sub(cuff,1 if GAME[0] else 2);cuff.data.materials.append(mat('GGlove'))
    # three stitch lines on the back of the glove
    st=[tube('Stitch',[(x,-.05,-.06),(x*1.1,-.055,-.09),(x*1.15,-.05,-.115)],.0035,'GGlove',res=2,ures=6) for x in(-.02,0,.02)]
    shirt=tube('ShirtCuff',[(math.cos(2*math.pi*i/24)*.05,math.sin(2*math.pi*i/24)*.042,.028) for i in range(24)],.014,'GShirt',cyclic=True,res=3,ures=3)
    return [hand,cuff,shirt]+st

def build_shoe():
    """a big round cartoon shoe: a bulbous toe, a smaller heel, a soft tongue and lace bumps; a chunky sole and heel.
    Frame like the game's classic shoe: ankle at the origin, toe pointing -Y"""
    el=[((0,-.145,-.095),.15,2.0,(1.0,1.0,.62)),((0,-.05,-.095),.13,2.0,(.92,1.0,.62)),((0,.05,-.09),.11,2.0,(.85,.8,.72)),((0,-.03,-.04),.075,2.0,(.8,1.2,.7))]
    up=mball('ShoeUpper',el,.007,voxel=.005);up.data.materials.append(mat('GShoe'))
    out=[up]
    for k in range(3):
        y=-.075-.025*k;out.append(tube('Lace',[(-.035,y,-.022-.006*k),(0,y-.006,-.014-.006*k),(.035,y,-.022-.006*k)],.006,'GCollar',res=2,ures=6))
    # sole: a rounded slab following the upper's footprint, with a heel block
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=16,radius=1)
    for v in bm.verts:
        x,y,z=v.co;w=1-.18*sst(.1,1,y)
        v.co=Vector((x*.084*w,y*.175-.06,math.copysign(abs(z)**.3,z)*.02-.15))
    so=obj_from_bm(bm,'Sole');shade_smooth(so);sub(so,1);so.data.materials.append(mat('GSole'))
    heel=ellip('Heel',(0,.06,-.165),(.06,.05,.02),'GSole',(24,12))
    for v in heel.data.vertices:v.co.z=max(v.co.z,-.175)
    return out+[so,heel]

def hose(name,pts,r0,r1,mat_name):
    return tube(name,pts,1.0,mat_name,res=5,ures=16,radii=[r0+(r1-r0)*i/(len(pts)-1) for i in range(len(pts))])
