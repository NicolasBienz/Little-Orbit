# Prepares the user's Blender head "Guy" for the game: turns it to face straight ahead (it was modelled turned ~38°),
# cuts off the bit of shirt under the chin, sizes it to the game body (chin where the classic head's chin is), shrinks
# the texture to 2048 px JPEG and exports one mesh named G_Head. Run: python prep_guy.py -- in.glb out.glb
import bpy,bmesh,math,sys
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];src,dst=a[0],a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
o.data.transform(Matrix.Rotation(math.radians(-38),4,'Z')@o.matrix_world);o.parent=None;o.matrix_world=Matrix()
CUT=.095
# keep only the faces above the neck, copying each corner's texture position straight across (going through bmesh
# scrambled this mesh's texture coordinates)
me=o.data;uvl=me.uv_layers.active.data;V=[v.co.copy() for v in me.vertices]
keep=[p for p in me.polygons if min(V[i].z for i in p.vertices)>=CUT]
used=sorted({i for p in keep for i in p.vertices});remap={old:new for new,old in enumerate(used)}
faces=[[remap[i] for i in p.vertices] for p in keep];uvs=[tuple(uvl[li].uv) for p in keep for li in p.loop_indices]
nm=bpy.data.meshes.new('G_Head');nm.from_pydata([V[i] for i in used],[],faces);nm.update()
uvn=nm.uv_layers.new(name='UVMap')
for i,l in enumerate(uvn.data):l.uv=uvs[i]
for m in me.materials:nm.materials.append(m)
o.data=nm
S=.68
xs=[v.co.x for v in o.data.vertices];ys=[v.co.y for v in o.data.vertices]
cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2
o.data.transform(Matrix.Translation((0,0,-.284))@Matrix.Scale(S,4)@Matrix.Translation((-cx,-cy,-CUT)))
o.name='G_Head';o.data.name='G_Head'
for p in o.data.polygons:p.use_smooth=True
for img in bpy.data.images:
    if img.size[0]>2048:img.scale(2048,2048);img.pack()
zs=[v.co.z for v in o.data.vertices];print('SIZE',round(max(xs)-min(xs),3)*S,round(min(zs),3),round(max(zs),3),len(o.data.polygons))
bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',use_selection=True,export_image_format='JPEG',export_jpeg_quality=88)
