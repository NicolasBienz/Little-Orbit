"""The user's red monster (Tripo, 127 loose parts) made into the Maze boss.
/tmp/bl/bin/python prep.py -- red_monster_source.glb out.glb [preview.png]
- Drops the arms (the tube parts behind every wrist), the little balls and shards that went with them, the lumpy red body
  and base under the head (the game draws real clouds there instead) and the eight eyeballs (the game draws its own,
  so they can turn to the player and have lids; their centres, sizes and facing are saved on the head as extras).
- The source's own hands (four, five or six digits each) go too: the hands are the user's cartoon gloves from
  models/hands (four fingers each; open, spread, grab, fist, point), each turned flat (its thinnest direction up) and
  centred on its own origin, so the game can float, tip, grow and throw them freely (28 of them, from these five).
- Head and upper teeth keep their own textures (shrunk: head 1024, teeth 256, JPEG). Everything else is plain
  (the game paints it).
Coordinates in the extras are glTF's (y up, the face looking +z), in model units (the source is 1 unit wide)."""
import bpy,sys,math,json,os
from mathutils import Vector,Matrix
args=sys.argv[sys.argv.index('--')+1:]
src,out=args[0],args[1];prev=args[2] if len(args)>2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
R=lambda a,b:list(range(a,b+1))
HANDS=[0,4]+R(6,25)+R(27,32);CUPS=R(40,60);EYES=[61,62,63]+R(65,69)
DROP=[64,70,72,73,74,78,83]+R(85,96)+R(107,110)+[122]+[71]+R(75,77)+R(79,82)+[84]+R(97,106)+R(111,121)+R(123,126)+[1,3,26,33]
part=lambda i:bpy.data.objects['tripo_part_%d'%i]
G=lambda v:Vector((v.x,v.z,-v.y))          # Blender (z up) -> glTF (y up)
for o in bpy.data.objects:
    if o.type=='MESH':o.select_set(False)
def verts(o):return [o.matrix_world@v.co for v in o.data.vertices]
def centre(o):p=verts(o);return sum(p,Vector())/len(p)
head=part(2)
# ---- eyes: centre, radius and which way they face (the head's surface normal round each one) ----
from mathutils.bvhtree import BVHTree
bvh=BVHTree.FromPolygons([head.matrix_world@v.co for v in head.data.vertices],[list(p.vertices) for p in head.data.polygons])
eyes=[]
for i in EYES:
    o=part(i);c=centre(o);r=sum((p-c).length for p in verts(o))/len(o.data.vertices)
    rmax=max((p-c).length for p in verts(o))
    n=Vector()
    for (loc,nrm,idx,dist) in bvh.find_nearest_range(c,rmax*2.5):n+=nrm*(1/(dist+1e-4))
    if n.length<1e-6:n=Vector((0,-1,0))
    n.normalize();eyes.append({'c':list(G(c)),'r':r,'rmax':rmax,'n':list(G(n))})
print('eyes',[(round(e['r'],4),round(e['rmax'],4),[round(x,2) for x in e['n']]) for e in eyes])
# ---- delete what goes ----
for i in DROP+EYES:
    o=part(i);bpy.data.objects.remove(o,do_unlink=True)
# ---- the hands: the source's hands have four, five or six digits, so they all go, and the user's own cartoon gloves
#      (models/hands, four fingers each: open, spread, grab, fist, point) take their place (the game paints them red) ----
for i in HANDS+CUPS:
    o=part(i);bpy.data.objects.remove(o,do_unlink=True)
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));meta=[]
for pose in ['open','spread','grab','fist','point']:
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.join(HERE,'..','..','models','hands',pose+'.glb'))
    new=[o for o in bpy.data.objects if o not in before];ms=[o for o in new if o.type=='MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms:o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1:bpy.ops.object.join()
    h=bpy.context.view_layer.objects.active
    for o in new:
        if o!=h and o.name in bpy.data.objects:bpy.data.objects.remove(o,do_unlink=True)
    h.parent=None;bpy.ops.object.select_all(action='DESELECT');h.select_set(True);bpy.context.view_layer.objects.active=h;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    P=[v.co.copy() for v in h.data.vertices];c=sum(P,Vector())/len(P)
    A=np.array([list(p-c) for p in P]);w,V=np.linalg.eigh(A.T@A/len(P))   # ascending: V[:,0] thinnest, V[:,2] longest
    up=Vector(V[:,0]);lng=Vector(V[:,2])
    if up.z<0:up=-up
    side=up.cross(lng).normalized();lng=side.cross(up).normalized()
    M=Matrix((lng,up.cross(lng).normalized(),up)).to_4x4()   # rows: new x, y, z (a rotation, so the faces keep their winding)
    for v in h.data.vertices:v.co=M@(v.co-c)
    ext=[max(abs(v.co[a]) for v in h.data.vertices) for a in range(3)]
    h.name=h.data.name='hand_'+pose;h['ext']=[ext[0],ext[2],ext[1]];h['pose']=pose
    while h.data.uv_layers:h.data.uv_layers.remove(h.data.uv_layers[0])
    h.data.materials.clear();meta.append((pose,len(h.data.vertices),[round(x,3) for x in ext]))
for m in meta:print('hand',m)
# ---- head, teeth, arcs, drool ----
def keep_tex(o,size,name):
    for m in o.data.materials:
        for n in m.node_tree.nodes:
            if n.type=='TEX_IMAGE' and n.image:
                n.image.scale(size,size)
head.name=head.data.name='head';keep_tex(head,1024,'rm_head')
t=part(5);t.name=t.data.name='teeth';keep_tex(t,256,'rm_teeth')
head['eyes']=json.dumps(eyes)
bpy.ops.object.select_all(action='DESELECT')
for i in (34,35):part(i).select_set(True)
bpy.context.view_layer.objects.active=part(34);bpy.ops.object.join();a=bpy.context.view_layer.objects.active;a.name=a.data.name='arcs';a.data.materials.clear()
while a.data.uv_layers:a.data.uv_layers.remove(a.data.uv_layers[0])
bpy.ops.object.select_all(action='DESELECT')
for i in R(36,39):part(i).select_set(True)
bpy.context.view_layer.objects.active=part(36);bpy.ops.object.join();d=bpy.context.view_layer.objects.active;d.name=d.data.name='drool';d.data.materials.clear()
while d.data.uv_layers:d.data.uv_layers.remove(d.data.uv_layers[0])
for o in bpy.data.objects:
    if o.type=='MESH':o.parent=None
for o in list(bpy.data.objects):
    if o.type=='EMPTY':bpy.data.objects.remove(o,do_unlink=True)
print('objects',sorted(o.name for o in bpy.data.objects))
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_extras=True,export_image_format='JPEG',export_jpeg_quality=85,export_apply=True,export_yup=True)
print('wrote',out,os.path.getsize(out))
