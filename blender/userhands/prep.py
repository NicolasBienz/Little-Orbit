"""Prepare the user's first-person hands (hands.fbx, made by the user in Blender) for the game.
The model is two white cartoon gloves gripping a stick. The stick is kept (the game paints it the handle's colour and the real
handle runs through it), the forearm stub below the cuff ring is split off so it can be drawn black, and the stick's axis and radius are
printed so the game can line the tool's handle up with it.
Run: blender-python prep.py -- out.glb"""
import bpy,bmesh,mathutils,math,sys,os
import numpy as np
out=sys.argv[-1];here=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=os.path.join(here,'hands.fbx'))
o=[o for o in bpy.data.objects if o.type=='MESH'][0]
bm=bmesh.new();bm.from_mesh(o.data);bm.transform(o.matrix_world);bm.faces.ensure_lookup_table();bm.normal_update()
P=np.array([v.co[:] for v in bm.verts])
# --- the stick: its axis from the normals of its side faces above the hands, then a circle fit for the centre and radius
C=np.array([f.calc_center_median()[:] for f in bm.faces]);N=np.array([f.normal[:] for f in bm.faces])
m=C[:,2]>.68;d=None
for it in range(4):
    n=N[m] if d is None else N[m][np.abs(N[m]@d)<.5]
    w,v=np.linalg.eigh(n.T@n);d=v[:,0];d=d if d[2]>0 else -d
t=C[m][np.abs(N[m]@d)<.3];e1=np.cross(d,[0,0,1]);e1/=np.linalg.norm(e1);e2=np.cross(d,e1)
x=t@e1;y=t@e2;cx,cy,k=np.linalg.lstsq(np.c_[2*x,2*y,np.ones_like(x)],x*x+y*y,rcond=None)[0];R=math.sqrt(k+cx*cx+cy*cy)
p0=cx*e1+cy*e2
# --- the forearm stub: grow from a face on it while neighbouring faces bend less than 30 degrees (stops at the cuff ring and the palm)
seed=min(bm.faces,key=lambda f:(f.calc_center_median()-mathutils.Vector((.2,.15,.06))).length)
cs=math.cos(math.radians(30));arm={seed.index};st=[seed]
while st:
    f=st.pop()
    for e in f.edges:
        for g in e.link_faces:
            if g.index not in arm and f.normal.dot(g.normal)>cs and g.calc_center_median().z<.3:arm.add(g.index);st.append(g)
# also the flat cut under the stub
for f in bm.faces:
    c=f.calc_center_median()
    if f.normal.z<-.9 and c.z<.06 and c.x>.0 and c.y>.0:arm.add(f.index)
dV=mathutils.Vector(d);pV=mathutils.Vector(p0)
stick={f.index for f in bm.faces if ((lambda v:(v-dV*v.dot(dV)).length)(f.calc_center_median()-pV))<R*1.12}
# lowest point of the hands along the stick (where the handle's butt end should sit) and the top of the upper hand
keep=[f for f in bm.faces if f.index not in stick]
s=[(f.calc_center_median()-pV).dot(dV) for f in keep];
near=[(f.calc_center_median()-pV).dot(dV) for f in keep if ((lambda v:(v-dV*v.dot(dV)).length)(f.calc_center_median()-pV))<R*1.6]
print('AXIS p0',[round(x,4) for x in p0],'d',[round(x,4) for x in d],'R',round(R,4),'s_hands',round(min(near),3),round(max(near),3))
def part(name,idx):
    b2=bm.copy();b2.faces.ensure_lookup_table()
    bmesh.ops.delete(b2,geom=[f for f in b2.faces if f.index not in idx],context='FACES')
    me=bpy.data.meshes.new(name);b2.to_mesh(me);ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob)
    for p in me.polygons:p.use_smooth=True
    print('PART',name,len(me.polygons))
allf={f.index for f in bm.faces}
part('UHGlove',allf-arm);part('UHArm',arm)
bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_materials='NONE',export_normals=True,export_texcoords=False)
