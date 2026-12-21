"""The user's jukebox (jukebox_src.glb, generated) made ready for the game:
 - its texture swapped for the cleaned one (clean_tex.py: noise smoothed, edges kept, gaps filled), 2048 JPEG
 - the back closed: a wooden back plate in the jukebox's outline (a rectangle under a half-round top) just inside the back,
   so the notch where the model was missing a piece of its back panel shows wood instead of the inside
 - its song screen (the window in the middle panel) covered by a separate quad named 'Screen' with its own material and
   0..1 texture coordinates, for the game to draw a song-select screen on
/tmp/bl/bin/python prep.py -- jukebox_src.glb tex_clean.png out.glb"""
import bpy,bmesh,sys,mathutils
from mathutils import Vector
from mathutils.geometry import barycentric_transform,intersect_point_tri_2d
a=sys.argv[sys.argv.index('--')+1:];src,tex,out=a
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
o=[x for x in bpy.context.scene.objects if x.type=='MESH'][0];o.name='Jukebox'
bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
me=o.data;me.calc_loop_triangles();uvl=me.uv_layers.active.data
# 1) cleaned texture, saved as JPEG
img=bpy.data.images.load(tex);img.file_format='JPEG'
mat=me.materials[0];mat.name='Jukebox'
for n in mat.node_tree.nodes:
    if n.type=='TEX_IMAGE':n.image=img
# 2) atlas point -> 3D point on the model, through the triangle whose UVs hold it
def at(px,py,N=4096):
    p=Vector((px/N,1-py/N))
    for t in me.loop_triangles:
        uv=[uvl[l].uv for l in t.loops]
        if intersect_point_tri_2d(p,Vector(uv[0]),Vector(uv[1]),Vector(uv[2])):
            v=[me.vertices[i].co for i in t.vertices]
            return barycentric_transform(p.to_3d(),*[Vector(u).to_3d() for u in uv],*v),Vector(t.normal)
    return None,None
# the screen's place, measured on a straight-on render of the front (blender/jukebox/README): x -.091..085, z .614..696;
# its depth from rays shot at it from the front
dg=bpy.context.evaluated_depsgraph_get()
def at(x,z):
    hit,loc,n,*_=bpy.context.scene.ray_cast(dg,Vector((x,-3,z)),Vector((0,1,0)));return loc,n
corners=[at(-.091,.614),at(.085,.614),at(.085,.696),at(-.091,.696)]
print('screen corners',[(c[0] and tuple(round(x,3) for x in c[0])) for c in corners])
P=[c[0] for c in corners];nrm=(P[1]-P[0]).cross(P[3]-P[0]).normalized()
if nrm.y>0:nrm=-nrm   # the panel leans back at the top: the quad follows it
# the quad: corners sorted to the viewer's left/right (x) and bottom/top (z), pushed out a hair along the front normal
xs=sorted(P,key=lambda v:v.x);L=sorted(xs[:2],key=lambda v:v.z);Rr=sorted(xs[2:],key=lambda v:v.z)
quad=[L[0],Rr[0],Rr[1],L[1]];quad=[v+nrm*.0025 for v in quad]
sm=bpy.data.meshes.new('Screen');bm=bmesh.new();vs=[bm.verts.new(v) for v in quad];f=bm.faces.new(vs);uv=bm.loops.layers.uv.new('UVMap')
for lp,(u,v) in zip(f.loops,[(0,0),(1,0),(1,1),(0,1)]):lp[uv].uv=(u,v)
bm.normal_update()
if f.normal.dot(nrm)<0:f.normal_flip();
bm.to_mesh(sm);bm.free();so=bpy.data.objects.new('Screen',sm);bpy.context.scene.collection.objects.link(so)
smat=bpy.data.materials.new('Screen');smat.use_nodes=True;sm.materials.append(smat)
# a tiny placeholder picture on it, or the packer drops the screen's texture coordinates as unused (the game draws the real one)
ph=bpy.data.images.new('ScreenPH',8,8);ph.pixels=[.1,.06,.2,1]*64;ph.file_format='PNG'
tn=smat.node_tree.nodes.new('ShaderNodeTexImage');tn.image=ph;smat.node_tree.links.new(tn.outputs[0],smat.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
# 3) the back plate: the outline seen from behind, just inside the back face
mn=Vector([min(v.co[k] for v in me.vertices) for k in range(3)]);mx=Vector([max(v.co[k] for v in me.vertices) for k in range(3)])
print('bounds',tuple(round(x,3) for x in mn),tuple(round(x,3) for x in mx))
back_axis=1;by=mx.y-.006   # Blender: the front faces -Y, so the back is at max Y
hw=(mx.x-mn.x)/2*.955;cx=(mx.x+mn.x)/2;zt=mx.z-.012;zc=zt-hw;zb=mn.z+.03
pts=[(cx-hw,zb),(cx+hw,zb)]
import math
for i in range(0,33):a2=i/32*math.pi;pts.append((cx+hw*math.cos(a2),zc+hw*math.sin(a2)))
bp=bpy.data.meshes.new('Back');bm=bmesh.new();vv=[bm.verts.new((x,by,z)) for x,z in pts];f=bm.faces.new(vv);uv=bm.loops.layers.uv.new('UVMap')
# texture coordinates on a big plain wood panel of the atlas (pixels 1680..2760 x 1760..2220 of 4096), so the plate shows the same wood
for lp in f.loops:x,z=lp.vert.co.x,lp.vert.co.z;u=(x-(cx-hw))/(2*hw);w=(z-zb)/(zt-zb);lp[uv].uv=((1680+u*1080)/4096,1-(1760+w*460)/4096)
bm.normal_update()
if f.normal.y<0:f.normal_flip()
bm.to_mesh(bp);bm.free();bo=bpy.data.objects.new('Back',bp);bpy.context.scene.collection.objects.link(bo);bp.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85,export_apply=True)
