"""A carrier for a painting's picture: one quad wearing the image as PNG (the game takes only the image).
Run: blender-python carrier.py -- picture.png out.glb"""
import bpy,sys
a=sys.argv[sys.argv.index('--')+1:];src,out=a
bpy.ops.wm.read_factory_settings(use_empty=True)
img=bpy.data.images.load(src);img.pack()
bpy.ops.mesh.primitive_plane_add(size=.1);q=bpy.context.object;q.name='Picture'
m=bpy.data.materials.new('picture');m.use_nodes=True;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=img
m.node_tree.links.new(t.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']);q.data.materials.append(m)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='AUTO')
