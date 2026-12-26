"""python -I low.py -- b.blend OUT.glb [triangles] [picture size]    one closed skin over all the parts, few triangles, its colours baked into one picture"""
import bpy,bmesh,sys,numpy as np
a=sys.argv[sys.argv.index('--')+1:];N=int(a[2]) if len(a)>2 else 42000;SZ=int(a[3]) if len(a)>3 else 2048
bpy.ops.wm.open_mainfile(filepath=a[0]);S=bpy.context.scene;hi=[o for o in S.objects if o.type=='MESH']
def only(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
D=[]
for o in hi:
    q=o.copy();q.data=o.data.copy();S.collection.objects.link(q);D.append(q)
bpy.ops.object.select_all(action='DESELECT')
for q in D:q.select_set(True)
bpy.context.view_layer.objects.active=D[0];bpy.ops.object.join();L=bpy.context.view_layer.objects.active;L.name='chicken';only(L)
m=L.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.0021;bpy.ops.object.modifier_apply(modifier='r')
bm=bmesh.new();bm.from_mesh(L.data);bm.verts.ensure_lookup_table();seen=np.zeros(len(bm.verts),bool);kill=[]
for v in bm.verts:
    if seen[v.index]:continue
    st=[v];seen[v.index]=True;c=[]
    while st:
        w=st.pop();c.append(w)
        for e in w.link_edges:
            q=e.other_vert(w)
            if not seen[q.index]:seen[q.index]=True;st.append(q)
    vol=0
    for f in {f for w in c for f in w.link_faces}:
        p=[l.vert.co for l in f.loops]
        for i in range(1,len(p)-1):vol+=p[0].dot(p[i].cross(p[i+1]))/6
    if len(c)<400 or vol<0:kill+=c        # crumbs and the skins of hollows inside
    else:print('piece',len(c),round(vol,6))
bmesh.ops.delete(bm,geom=kill,context='VERTS')
for _ in range(2):bmesh.ops.smooth_vert(bm,verts=bm.verts,factor=.4,use_axis_x=True,use_axis_y=True,use_axis_z=True)
bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(L.data);n=len(bm.faces);bm.free()
m=L.modifiers.new('d','DECIMATE');m.ratio=N/n;bpy.ops.object.modifier_apply(modifier='d');print('triangles',n,'>',len(L.data.polygons))
for p in L.data.polygons:p.use_smooth=True
for u in list(L.data.uv_layers):L.data.uv_layers.remove(u)
L.data.uv_layers.new(name='UVMap');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0025,area_weight=.3);bpy.ops.uv.pack_islands(margin=.0025);bpy.ops.object.mode_set(mode='OBJECT')
L.data.materials.clear();M=bpy.data.materials.new('chicken');M.use_nodes=True;L.data.materials.append(M);T=M.node_tree;im=bpy.data.images.new('chicken',SZ,SZ);t=T.nodes.new('ShaderNodeTexImage');t.image=im;T.nodes.active=t;B=T.nodes['Principled BSDF'];B.inputs['Roughness'].default_value=.78
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=4;S.render.bake.use_selected_to_active=True;S.render.bake.cage_extrusion=.006;S.render.bake.max_ray_distance=.02;S.render.bake.margin=6
S.render.bake.use_pass_direct=S.render.bake.use_pass_indirect=False;S.render.bake.use_pass_color=True
bpy.ops.object.select_all(action='DESELECT')
for o in hi:o.select_set(True)
L.select_set(True);bpy.context.view_layer.objects.active=L;bpy.ops.object.bake(type='DIFFUSE');im.pack()
T.links.new(t.outputs['Color'],B.inputs['Base Color'])
z=min(v.co.z for v in L.data.vertices);L.data.transform(__import__('mathutils').Matrix.Translation((0,0,-z)))
only(L);bpy.ops.export_scene.gltf(filepath=a[1],export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=86,export_yup=True,export_apply=True,export_attributes=False);import os;print('MB',os.path.getsize(a[1])/1e6)
