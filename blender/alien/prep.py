"""Prepare the user's monkey (alien_source.glb) for the game: shrink the 4096 texture to 1024, store it as JPEG, name
the mesh. The model is 1 unit tall, feet at 0, facing -Y (the game's +Z). Run: blender-python prep.py -- out.glb"""
import bpy,sys,os
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(here,'alien_source.glb'))
o=[o for o in bpy.data.objects if o.type=='MESH'][0];o.name='Alien';o.data.name='Alien'
import numpy as np
SKIN=np.array([92,207,90])/255.0
for im in bpy.data.images:
    if im.size[0]>1024:im.scale(1024,1024)
    # one even skin colour all round: the texture had light and shade baked in, different on every piece of the unwrap,
    # so the seams showed as patches. Bright saturated greens (skin) become one green; the dark eyes, their pale
    # highlights and the antenna bulb (low saturation) stay as they are. The edge between them is softened a little.
    w,h=im.size;px=np.array(im.pixels[:],dtype=np.float32).reshape(h,w,4);c=px[...,:3]
    srgb=np.where(c<=.0031308,c*12.92,1.055*np.power(np.clip(c,0,1),1/2.4)-.055) if im.colorspace_settings.name!='sRGB' else c
    mx=srgb.max(-1);mn=srgb.min(-1);sat=(mx-mn)/np.maximum(mx,1e-4);green=(srgb[...,1]>=srgb[...,0])&(srgb[...,1]>=srgb[...,2])
    k=np.clip((mx-.36)/.12,0,1)*np.clip((sat-.33)/.08,0,1)*green
    # the empty background round the unwrap's pieces too, so no dark seams bleed in from it
    k=np.maximum(k,(mx<.03).astype(np.float32))
    # soften the mask: a small box blur
    kb=k.copy()
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):kb+=np.roll(np.roll(k,dy,0),dx,1)
    k=(kb/9)[...,None]
    skin=SKIN if im.colorspace_settings.name=='sRGB' else np.power((SKIN+.055)/1.055,2.4)
    px[...,:3]=c*(1-k)+skin*k
    im.pixels[:]=px.ravel();im.update();im.pack()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85)
