# Little Orbit · "Dapper", the second player model: a 1930s rubber-hose cartoon fellow, smooth (subdivided) all round.
# Original design. Head, hair, ears, nose, the big open grin (mouth, teeth, tongue), and a body with collar, bow tie and braces.
# Arms and legs are the game's bendy hoses; gloves, shoes and shorts are shared with the classic model.
# Blender axes: Z up, -Y is the front (glTF/three.js: +Y up, +Z front). Head centred at the origin (the game lifts it .27),
# body centred at the origin too (the game lifts it .2). Run: blender -b -P make_dapper.py -- out.glb
import bpy,bmesh,math,sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/dapper.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
col=bpy.context.scene.collection
def obj_from_bm(bm,name):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);col.objects.link(o);return o
def smooth(o,lv=2):
    for p in o.data.polygons:p.use_smooth=True
    if lv:m=o.modifiers.new('sub','SUBSURF');m.levels=lv;m.render_levels=lv
def apply_all(o):
    bpy.context.view_layer.objects.active=o
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
def solid(o,t,off=-1):
    m=o.modifiers.new('sol','SOLIDIFY');m.thickness=t;m.offset=off;m.use_even_offset=False
sst=lambda a,b,x:(lambda k:k*k*(3-2*k))(min(1,max(0,(x-a)/(b-a))))
def tube(name,pts,bev,res=5,ures=16,sub=1):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=bev;cu.bevel_resolution=res;cu.resolution_u=ures;cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for bp,(x,y,z,r) in zip(sp.bezier_points,pts):bp.co=(x,y,z);bp.handle_left_type=bp.handle_right_type='AUTO';bp.radius=r
    o=bpy.data.objects.new(name,cu);col.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.view_layer.objects.active
    smooth(o,sub);apply_all(o);return o
# ---------------- head: an egg with full cheeks, a soft jaw and a slightly narrower crown ----------------
def head_shape(v):
    # a tall egg: narrower at the crown, widest at the cheeks, a tapered rounded chin; the cheeks puff out at the
    # corners of the grin and come forward round the mouth
    x,y,z=v.x,v.y,v.z
    front=max(0,-y)
    W=.262+.05*math.exp(-((z+.3)**2)/.16)-.03*sst(.2,1,z)
    W*=1-.32*sst(-.45,-1,z)
    D=.262+.02*math.exp(-((z+.3)**2)/.2)
    H=.335
    px,py,pz=x*W,y*D,z*H
    # cheek puffs beside the grin
    for s_ in(1,-1):
        b=math.exp(-(((x-s_*.62)**2)/.07+((z+.32)**2)/.06))*front
        px+=s_*.035*b;py-=.04*b
    py-=.03*math.exp(-((z+.35)**2)/.12)*front**2               # the whole muzzle a little forward
    if z>.2:pz+=.02*(z-.2)                                     # a slightly higher dome
    return Vector((px,py,pz))
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=28,radius=1)
for v in bm.verts:v.co=head_shape(v.co.copy())
head=obj_from_bm(bm,'G_Head');smooth(head,2);apply_all(head)
dg=bpy.context.evaluated_depsgraph_get()
bvh=BVHTree.FromObject(head,dg)
def onface(x,z,lift=.004):
    hit=bvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)))
    if hit[0] is None:return Vector((x,-.25,z)),Vector((0,-1,0))
    return hit[0]+hit[1]*lift,hit[1]
# a flat outline wrapped onto the face: rings from a centre out to the outline, each point dropped onto the head
def decal(name,outline,centre,lift,rings=6,thick=.006):
    bm=bmesh.new();N=len(outline);grid=[]
    for r in range(rings+1):
        row=[]
        for i,(x,z) in enumerate(outline):
            t=r/rings;px=centre[0]+(x-centre[0])*t;pz=centre[1]+(z-centre[1])*t
            p,n=onface(px,pz,lift);row.append(bm.verts.new(p))
            if r==0:break
        grid.append(row)
    c=grid[0][0]
    for i in range(N):bm.faces.new((c,grid[1][i],grid[1][(i+1)%N]))
    for r in range(1,rings):
        for i in range(N):bm.faces.new((grid[r][i],grid[r+1][i],grid[r+1][(i+1)%N],grid[r][(i+1)%N]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=obj_from_bm(bm,name)
    # the faces should point out of the head (toward -Y)
    me=o.data;me.update()
    if sum(p.normal.y for p in me.polygons)>0:
        for p in me.polygons:p.flip()
    smooth(o,0);solid(o,thick,1);apply_all(o);smooth(o,1);apply_all(o);return o
# ---------------- the grin: wide, cheek to cheek, a gentle upward curve on top and a deep round bottom ----------------
MW,MT,MB=.215,-.07,-.245   # half width, top (at the middle), bottom
def grin_pt(a):  # a: 0..1 round the outline, starting at the left corner, along the top, then the bottom back
    if a<.5:
        u=a/.5;x=-MW+2*MW*u;z=MT+.05*(abs(2*u-1)**2.2)          # top lip: corners turn up
    else:
        u=(a-.5)/.5;th=math.pi*u;x=MW*math.cos(th);z=MT+.05-(.05+(MT-MB))*math.sin(th)**.9   # round bottom
    return (x,z)
out_line=[grin_pt(i/72) for i in range(72)]
mouth=decal('G_Mouth',out_line,(0,-.105),.004,rings=8)
# teeth: one white band along the top lip, the teeth touching, a black line between each (drawn separately)
TN=6
def tooth_bottom(a):           # a: 0..0.5 along the top lip; each tooth's lower edge bulges down a little
    u=a/.5;k=u*TN-math.floor(u*TN);x,z=grin_pt(a)
    depth=.05-.016*abs(2*u-1)**1.5+.007*math.sin(math.pi*k)
    return (x,z-.004-depth)
top=[(lambda p:(p[0],p[1]-.003))(grin_pt(.004+.492*j/60)) for j in range(61)]
bot=[tooth_bottom(.004+.492*j/60) for j in range(60,-1,-1)]
ol=top+bot;cx=sum(p[0] for p in ol)/len(ol);cz=sum(p[1] for p in ol)/len(ol)
teeth=[decal('G_Teeth',ol,(cx,cz),.016,rings=4,thick=.006)]
# the lines between the teeth, and a soft line along their bottom edge
seps=[]
def inkline(name,pts2,lift,r):
    pts=[]
    for x,z in pts2:p,n=onface(x,z,lift);pts.append((p.x,p.y,p.z,1))
    return tube(name,pts,r,2,4,0)
for k in range(1,TN):
    a=.004+.492*k/TN;x0,z0=grin_pt(a);x1,z1=tooth_bottom(a)
    seps.append(inkline('sep',[(x0,z0-.002),((x0+x1)/2,(z0+z1)/2),(x1,z1+.001)],.024,.0045))
# a tongue lying in the bottom of the mouth
tong=[(.1*math.cos(2*math.pi*i/40),-.148+.045*math.sin(2*math.pi*i/40)*(1.25 if math.sin(2*math.pi*i/40)>0 else .7)) for i in range(40)]
tongue=decal('G_Tongue',tong,(0,-.145),.015,rings=5)
# ---------------- nose: a little round button above the grin ----------------
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=14,radius=1)
p,n=onface(0,-.012,0)
for v in bm.verts:v.co=Vector((v.co.x*.045,v.co.y*.038,v.co.z*.04))+p+Vector((0,-.006,0))
nose=obj_from_bm(bm,'G_Nose');smooth(nose,1);apply_all(nose)
# ---------------- ears: round and cupped, low on the head at cheek level ----------------
ears=[]
for s_ in(1,-1):
    side=head_shape(Vector((s_,0.05,-.28)).normalized())
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=1)
    for v in bm.verts:
        x,y,z=v.co;cup=.55*max(0,x*s_)**2
        v.co=Vector((side.x+s_*.012+(x*.034-s_*.012*cup),y*.07+side.y+.03,z*.08+side.z))
    ears.append(obj_from_bm(bm,'ear'));smooth(ears[-1],1);apply_all(ears[-1])
# ---------------- hair: big, smooth and rounded, sitting behind and above the face like a helmet ----------------
# a thick cap over the crown, sides and back, cut with a clean slanted plane: high on the forehead, low at the nape
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=40,radius=1)
for v in bm.verts:v.co=head_shape(v.co.copy())*1.05+Vector((0,.006,.006))
r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,.1),plane_no=Vector((.0,.6,.8)).normalized(),clear_inner=True)
cap=obj_from_bm(bm,'cap');smooth(cap,0);solid(cap,.035,1);apply_all(cap);smooth(cap,1);apply_all(cap)
def blob(name,c,r,rot=(0,0,0),sub=2,seg=(28,18)):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg[0],v_segments=seg[1],radius=1)
    E=__import__('mathutils').Euler(rot)
    for v in bm.verts:q=Vector((v.co.x*r[0],v.co.y*r[1],v.co.z*r[2]));q.rotate(E);v.co=q+Vector(c)
    o=obj_from_bm(bm,name);smooth(o,sub);apply_all(o);return o
parts=[cap]
# rounded masses: the back of the head and both sides (the left one fuller), framing the face
parts.append(blob('back',(0,.15,.15),(.27,.17,.25),sub=1))
parts.append(blob('sideL',(-.225,.05,.06),(.115,.18,.23),(0,.2,0),sub=1))
parts.append(blob('sideR',(.225,.06,.08),(.1,.16,.2),(0,-.2,0),sub=1))
# the pompadour: one big rounded mass over the forehead, swept up and a little to the right...
parts.append(blob('pomp',(.03,-.07,.33),(.27,.2,.15),(-.4,0,-.12),sub=1,seg=(36,24)))
# ...and the curl on top of it, a round roll of hair at the top left
curl=blob('curl',(-.1,-.1,.46),(.13,.115,.12),(-.45,0,.1),sub=1,seg=(32,22));parts.append(curl)
# the curl seen end on: an inked spiral on its face
pb=BVHTree.FromObject(curl,bpy.context.evaluated_depsgraph_get());pts=[]
for i in range(44):
    t=i/43;th=math.pi*.2+t*math.pi*3.1;r=.1*(1-.9*t)
    x=-.1+r*math.cos(th)*1.05;z=.465+r*math.sin(th)*.95
    hit=pb.ray_cast(Vector((x,-1,z+.3)),Vector((0,1,-.3)).normalized())
    if hit[0] is not None:q=hit[0]+hit[1]*.004;pts.append((q.x,q.y,q.z,1-.45*t))
line=tube('curlline',pts,.008,2,6,0) if len(pts)>4 else None
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name=name;o.data.name=name;return o
join(parts,'G_Hair')
join(seps,'G_TeethLine')
if line:line.name='G_HairLine';line.data.name='G_HairLine'
join(ears,'G_Ears')
# ---------------- body: the classic egg (same size, so tops fit), a pointed collar, a bow tie and braces ----------------
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=28,radius=1)
for v in bm.verts:
    x,y,z=v.co;belly=max(0,-y)*sst(-.6,.2,-z)*.06
    v.co=Vector((x*.207,y*.167-belly*.167,z*.249))
body=obj_from_bm(bm,'G_Body');smooth(body,1);apply_all(body)
bvb=BVHTree.FromObject(body,bpy.context.evaluated_depsgraph_get())
def onbody(p,lift):
    d=p.normalized();hit=bvb.ray_cast(d*1.0,-d)
    return (hit[0]+hit[1]*lift) if hit[0] is not None else p
# collar: two rounded points folding down onto the chest
colp=[]
for s in(1,-1):
    bm=bmesh.new();ol=[(0,.235),(s*.11,.225),(s*.075,.13),(s*.015,.185)];vs=[]
    for i in range(len(ol)):
        a=Vector(ol[i]);b=Vector(ol[(i+1)%len(ol)])
        for j in range(8):
            q=a.lerp(b,j/8);vs.append(q)
    c=sum(vs,Vector((0,0)))/len(vs);rings=4;grid=[]
    for r in range(rings+1):
        row=[]
        for q in vs:
            w=c.lerp(q,r/rings);p=onbody(Vector((w.x,-.2,w.y)),.006+.004*(1-r/rings));row.append(bm.verts.new(p))
            if r==0:break
        grid.append(row)
    N=len(vs)
    for i in range(N):bm.faces.new((grid[0][0],grid[1][i],grid[1][(i+1)%N]))
    for r in range(1,rings):
        for i in range(N):bm.faces.new((grid[r][i],grid[r+1][i],grid[r+1][(i+1)%N],grid[r][(i+1)%N]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);o=obj_from_bm(bm,'col')
    if sum(p.normal.y for p in o.data.polygons)>0:
        for p in o.data.polygons:p.flip()
    smooth(o,0);solid(o,.012,1);apply_all(o);smooth(o,1);apply_all(o);colp.append(o)
join(colp,'G_Collar')
# bow tie: two puffy wings and a knot
bow=[]
for s in(1,-1):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=14,radius=1)
    for v in bm.verts:
        x,y,z=v.co;t=(x*s+1)/2                                # 0 at the knot, 1 at the far end
        v.co=Vector((s*(.012+.062*t),-.205+y*.022,.19+z*(.018+.03*t)))
    bow.append(obj_from_bm(bm,'bw'));smooth(bow[-1],1);apply_all(bow[-1])
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=12,radius=1)
for v in bm.verts:v.co=Vector((v.co.x*.022,-.215+v.co.y*.018,.19+v.co.z*.022))
bow.append(obj_from_bm(bm,'knot'));smooth(bow[-1],2);apply_all(bow[-1])
join(bow,'G_Bow')
# braces: two straps over the shoulders, front to back, with a button at each front end
st=[]
for s in(1,-1):
    pts=[]
    for i in range(11):
        t=i/10;a=math.pi*(-.18+1.25*t)                         # from the chest, over the shoulder, down the back
        p=Vector((s*.105,-math.cos(a)*.3,math.sin(a)*.3+.0));pts.append(onbody(p,.008))
    cu=bpy.data.curves.new('st','CURVE');cu.dimensions='3D';cu.bevel_depth=.012;cu.bevel_resolution=3
    sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for q,p in zip(sp.points,pts):q.co=(p.x,p.y,p.z,1)
    o=bpy.data.objects.new('st',cu);col.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.view_layer.objects.active
    for p in o.data.polygons:p.use_smooth=True
    o.scale=(1,1,1);st.append(o)
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=14,v_segments=10,radius=1);c=pts[0]
    for v in bm.verts:v.co=Vector((v.co.x*.018,v.co.y*.009,v.co.z*.018))+c+Vector((0,-.006,0))
    b=obj_from_bm(bm,'btn');smooth(b,1);apply_all(b);st.append(b)
join(st,'G_Straps')
for o in bpy.data.objects:
    for p in o.data.polygons:p.use_smooth=True
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_texcoords=False,export_materials='NONE',export_yup=True,export_apply=True)
for o in bpy.data.objects:print('PART',o.name,len(o.data.vertices))
for x,z in((.09,.1),(.09,.05),(.095,.08),(.1,.12),(0,.0),(0,.2)):print('FACE',x,z,round(onface(x,z,0)[0].y,4))
