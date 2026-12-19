"""Shared bits for the cartoon wooden furniture (chair, bed; the table has its own copy in table/make_table.py).
Every wooden part is a rounded box textured with table/wood.png: long grain runs along the part's long axis, end
grain (rings) on its cut ends, pegs on the dark patch. Fabric parts are soft blobs with plain materials the game paints.
The game uses the table's copy of the texture, so these export without images. Import from a script run as /tmp/bl/bin/python script.py -- out.glb [preview.jpg]"""
import bpy,bmesh,math,os,random,sys
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__))
LONG_V=(.375,1.0);M_PER_U=1.45;V_PER_M=.625/.8
END=[(150/1024,1-(640+170)/1024),(534/1024,1-(640+210)/1024)];END_S=.375/.34
PEG=(.875,.175)
def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    img=bpy.data.images.load(os.path.join(HERE,'table','wood.png'));img.pack()
    m=bpy.data.materials.new('Wood');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    tx=nt.nodes.new('ShaderNodeTexImage');tx.image=img;nt.links.new(tx.outputs['Color'],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8
    return m
def plain(name,rgb):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=.9;return m
def grain_uv(bm,long_axis,v0,end=0):
    uv=bm.loops.layers.uv.verify();A='xyz'.index(long_axis)
    for f in bm.faces:
        n=f.normal;a=max(range(3),key=lambda i:abs(n[i]))
        for l in f.loops:
            p=l.vert.co
            if a==A:o=[i for i in range(3) if i!=A];l[uv].uv=(END[end][0]+p[o[0]]*END_S,END[end][1]+p[o[1]]*END_S)
            else:t=[i for i in range(3) if i!=A and i!=a][0];l[uv].uv=(.5+p[A]/M_PER_U,v0+p[t]*V_PER_M)
def wood(mat,name,size,bevel,long_axis,v0,end=0,taper=None,arch=0,cup=0,loc=(0,0,0),rot=(0,0,0)):
    """a rounded wooden box, size (x,y,z) m. taper (top, bottom) scales its cross-section (legs).
    arch bends it up in the middle (z) and cup curves it back (y) along x, for chair and bed rails"""
    me=bpy.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts:
        v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
        if taper:k=taper[0] if v.co.z>0 else taper[1];v.co.x*=k;v.co.y*=k
    if arch or cup:bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if abs(e.verts[0].co.x-e.verts[1].co.x)>1e-6],cuts=10,use_grid_fill=True)
    bm.normal_update()
    bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.5],offset=bevel,segments=3,profile=.5,affect='EDGES')
    if arch or cup:
        W=size[0]/2
        for v in bm.verts:q=min(1,(v.co.x/W)**2);v.co.z+=arch*(1-q);v.co.y+=cup*q
    bm.normal_update();grain_uv(bm,long_axis,v0,end)
    bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);me.materials.append(mat)
    ob.location=loc;ob.rotation_euler=rot;return ob
def ball(mat,name,r,loc):
    """a round knob (bed post finials): end grain on top"""
    me=bpy.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=r)
    for v in bm.verts:v.co.z*=.85
    grain_uv(bm,'z',.6,1);bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);me.materials.append(mat)
    for p in me.polygons:p.use_smooth=True
    ob.location=loc;return ob
def peg(mat,loc,r=.016):
    bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=.012,location=loc);pg=bpy.context.object;pg.name='Peg';pg.data.materials.append(mat)
    pg.data.uv_layers.new(name='UVMap')
    for l in pg.data.loops:pg.data.uv_layers['UVMap'].data[l.index].uv=PEG
    return pg
def soft(mat,name,size,bevel=0,subsurf=2,loc=(0,0,0),puff=0):
    """a soft fabric blob: a box rounded off (bevel, then subdivision); puff bulges its middle up"""
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0));ob=bpy.context.object;ob.name=name;ob.scale=size;bpy.ops.object.transform_apply(scale=True)
    if bevel:b=ob.modifiers.new('b','BEVEL');b.width=bevel;b.segments=3;bpy.ops.object.modifier_apply(modifier='b')
    if subsurf:s=ob.modifiers.new('s','SUBSURF');s.levels=subsurf;s.render_levels=subsurf;bpy.ops.object.modifier_apply(modifier='s')
    if puff:
        for v in ob.data.vertices:
            q=(v.co.x/(size[0]/2))**2+(v.co.y/(size[1]/2))**2;v.co.z*=1+puff*max(0,1-q)
    ob.data.materials.append(mat)
    for p in ob.data.polygons:p.use_smooth=True
    ob.location=loc;return ob
def join(parts,name,smooth_angle=40):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:p.select_set(True)
    bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();ob=bpy.context.object;ob.name=name;ob.data.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for p in ob.data.polygons:p.use_smooth=True
    if smooth_angle:ob.data.set_sharp_from_angle(angle=math.radians(smooth_angle))
    return ob
def export(objs,out,blend):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    print('tris',sum(len(p.vertices)-2 for o in objs for p in o.data.polygons))
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_image_format='NONE',export_materials='EXPORT',export_apply=True)
def preview(wood_mat,path,eye,at,tint=(0x8a,0x5a,0x32),lens=40,size=(900,640)):
    """a look in Cycles, the wood tinted (the ink line is the game's, a back-face shell)"""
    nt=wood_mat.node_tree;tx=[n for n in nt.nodes if n.type=='TEX_IMAGE'][0];b=nt.nodes['Principled BSDF']
    mix=nt.nodes.new('ShaderNodeMix');mix.data_type='RGBA';mix.blend_type='MULTIPLY';mix.inputs['Factor'].default_value=1
    mix.inputs[7].default_value=tuple((c/255)**2.2 for c in tint)+(1,);nt.links.new(tx.outputs['Color'],mix.inputs[6]);nt.links.new(mix.outputs[2],b.inputs['Base Color'])
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.device='CPU';sc.render.resolution_x,sc.render.resolution_y=size
    w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs['Color'].default_value=(.55,.7,.85,1);w.node_tree.nodes['Background'].inputs['Strength'].default_value=1.4
    bpy.ops.mesh.primitive_plane_add(size=10,location=(0,0,0));fl=bpy.context.object;fl.data.materials.append(plain('F',(.35,.5,.25)))
    bpy.ops.object.light_add(type='SUN',rotation=(math.radians(40),math.radians(10),math.radians(35)));bpy.context.object.data.energy=4.5
    bpy.ops.object.camera_add(location=eye);cam=bpy.context.object;sc.camera=cam
    d=Vector(at)-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.data.lens=lens
    sc.render.image_settings.file_format='JPEG';sc.render.filepath=path;bpy.ops.render.render(write_still=True)
