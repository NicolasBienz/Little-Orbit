"""The user's roadrunner (roadrunner_src.glb, generated) made ready to be the engine bird:
 step 'mesh':  drops the flat dust-cloud patches lying on the ground (loose parts under 2 cm tall at the bottom) and writes
               the eye triangles' texture coordinates (faces on the head in white/black/grey) to eyes.json
 step 'pack':  swaps in the fixed texture (fix_tex.py) and exports
/tmp/bl/bin/python prep.py -- mesh roadrunner_src.glb /tmp/rr/mesh.blend /tmp/rr/eyes.json /tmp/rr/tex.png
/tmp/bl/bin/python prep.py -- pack /tmp/rr/mesh.blend /tmp/rr/tex_fixed.png /tmp/rr/out.glb"""
import bpy,sys,json,numpy as np
a=sys.argv[sys.argv.index('--')+1:]
if a[0]=='mesh':
    src,blend,ej,texout=a[1:]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    o=[x for x in bpy.context.scene.objects if x.type=='MESH'][0];o.name='Roadrunner'
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
    parts=[p for p in bpy.context.scene.objects if p.type=='MESH'];drop=0
    me0=parts[0].data;img0=[n.image for n in me0.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'][0];W0,H0=img0.size;px0=np.array(img0.pixels[:],dtype=np.float32).reshape(H0,W0,4)
    for p in parts:
        z=[v.co.z for v in p.data.vertices]
        if max(z)<.02:bpy.data.objects.remove(p,do_unlink=True);drop+=1;continue
        # the speed streaks and dust puffs near the ground: pale cream/white loose bits low down (the feet are orange)
        if max(z)<.14 and len(p.data.vertices)<400:
            uv=p.data.uv_layers.active.data;cs=np.array([px0[min(H0-1,int(uv[l].uv[1]*H0)),min(W0-1,int(uv[l].uv[0]*W0)),:3] for l in range(len(uv))])
            m=cs.mean(0)
            if m.min()>.55:bpy.data.objects.remove(p,do_unlink=True);drop+=1
    keep=[p for p in bpy.context.scene.objects if p.type=='MESH'];bpy.ops.object.select_all(action='DESELECT')
    for p in keep:p.select_set(True)
    bpy.context.view_layer.objects.active=keep[0];bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name='Roadrunner'
    print('dropped dust parts',drop,'kept verts',len(o.data.vertices))
    me=o.data;img=[n.image for n in me.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'][0];W,H=img.size
    img.filepath_raw=texout;img.file_format='PNG';img.save()
    px=np.array(img.pixels[:],dtype=np.float32).reshape(H,W,4);uv=me.uv_layers.active.data;tris=[]
    for p in me.polygons:
        c=p.center
        if c.x<.28 or c.z<.29:continue
        uvs=[tuple(uv[l].uv) for l in p.loop_indices];u=sum(t[0] for t in uvs)/len(uvs);v=sum(t[1] for t in uvs)/len(uvs)
        col=px[min(H-1,int(v*H)),min(W-1,int(u*W)),:3]
        if col.max()-col.min()<.16:tris.append([[t[0],1-t[1]] for t in uvs])
    json.dump({'W':W,'H':H,'tris':tris},open(ej,'w'));print('eye faces',len(tris))
    bpy.ops.wm.save_as_mainfile(filepath=blend)
else:
    blend,tex,out=a[1:]
    bpy.ops.wm.open_mainfile(filepath=blend)
    o=bpy.data.objects['Roadrunner'];img=bpy.data.images.load(tex);img.file_format='JPEG'
    for n in o.data.materials[0].node_tree.nodes:
        if n.type=='TEX_IMAGE':n.image=img
    o.data.materials[0].name='Roadrunner'
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=88,export_apply=True)
