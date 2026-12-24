"""What the light copy's pictures are made from: the full model's fine shape (normals as seen from the object, x y z like in the game), how sheltered each spot is (AO) and where it is,
all baked onto the light copy's texture layout. Run: /tmp/bl/bin/python bake.py -- source.glb lite.glb outdir"""
import bpy,sys,time
src,lite,out=sys.argv[sys.argv.index('--')+1:][:3];t0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def load(f):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);return[o for o in bpy.data.objects if o not in a and o.type=='MESH'][0]
hi,lo=load(src),load(lite);print('loaded',time.time()-t0)
for p in lo.data.polygons:p.use_smooth=True
S.render.engine='CYCLES';S.cycles.device='CPU';S.world=bpy.data.worlds.new('w');S.world.light_settings.distance=.25
m=bpy.data.materials.new('b');m.use_nodes=True;lo.data.materials.clear();lo.data.materials.append(m);N=m.node_tree;N.nodes.clear()
tex=N.nodes.new('ShaderNodeTexImage');N.nodes.active=tex;o=N.nodes.new('ShaderNodeOutputMaterial');em=N.nodes.new('ShaderNodeEmission');g=N.nodes.new('ShaderNodeNewGeometry')
N.links.new(g.outputs['Position'],em.inputs['Color']);N.links.new(em.outputs[0],o.inputs[0])
bpy.context.view_layer.objects.active=lo
def bake(name,kind,samples,both,fl=False,**k):
    im=bpy.data.images.new(name,2048,2048,float_buffer=fl);im.colorspace_settings.name='Non-Color';tex.image=im;S.cycles.samples=samples
    hi.select_set(both);lo.select_set(True);hi.hide_render=not both
    bpy.ops.object.bake(type=kind,use_selected_to_active=both,cage_extrusion=.004,max_ray_distance=.012,margin=12,**k)
    im.filepath_raw=out+'/'+name+('.exr' if fl else '.png');im.file_format='OPEN_EXR' if fl else 'PNG'
    if fl:
        import numpy as np;a=np.empty(2048*2048*4,np.float32);im.pixels.foreach_get(a);np.save(out+'/'+name+'.npy',a.reshape(2048,2048,4)[::-1,:,:3])
    else:im.save()
    print(name,time.time()-t0,flush=True)
bake('pos','EMIT',1,False,True)
bake('nrm','NORMAL',4,True,normal_space='OBJECT',normal_r='POS_X',normal_g='POS_Z',normal_b='NEG_Y')
bake('ao','AO',40,True)
