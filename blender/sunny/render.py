# Studio renders of Sunny for checking the work: soft key, fill and rim lights, a plain backdrop, ambient occlusion.
import bpy,math
from mathutils import Vector
def studio(res=720,samples=48,floor=-1.6,lift=0,scale=1):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples
    try:s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception:pass
    s.render.resolution_x=res;s.render.resolution_y=res;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.34,.38,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
    def area(name,loc,size,power,color=(1,1,1)):
        L=bpy.data.lights.new(name,'AREA');L.size=size*scale;L.energy=power*scale*scale;L.color=color;o=bpy.data.objects.new(name,L);s.collection.objects.link(o);o.location=Vector(loc)*scale+Vector((0,0,lift))
        d=Vector((0,0,lift))-o.location;o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();return o
    area('Key',(-1.3,-1.6,1.3),1.6,120,(1,.95,.88))
    area('Fill',(1.6,-1.2,.3),2.2,38,(.85,.9,1))
    area('Rim',(.6,1.6,1.2),1.0,170,(1,.95,.88))
    # a soft floor/backdrop to catch contact shadows
    bpy.ops.mesh.primitive_plane_add(size=12,location=(0,0,floor));fl=bpy.context.object;m=bpy.data.materials.new('floor');m.use_nodes=True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.33,.35,.4,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9;fl.data.materials.append(m)
def shoot(path,loc,target=(0,0,0),lens=70):
    s=bpy.context.scene;cam=s.camera
    if cam is None:cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));s.collection.objects.link(cam);s.camera=cam
    cam.location=Vector(loc);cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens
    s.render.filepath=path;bpy.ops.render.render(write_still=True)
