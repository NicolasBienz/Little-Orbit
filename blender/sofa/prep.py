"""Split the user's sofa (sofa_source.glb, 2 m long, 3 seats) into the parts the game rebuilds it from at any length:
  S_EndL / S_EndR   an armrest with its feet and its throw pillow: always the same size, they ride on the ends
  S_FrameL/M/R      the base and back frame cut at x = +-.55: the end pieces ride with the arms, the middle piece is
                    repeated (and squeezed a little) to fill whatever length is between them, so the fabric never stretches
  S_Seat / S_Back   the middle seat cushion and back cushion, centred on x = 0: one of each per seat
Feet on y = 0 (the model is lifted .33), facing +Z in the game. Textures shrunk to 1024 and stored as JPEG.
Run: blender-python prep.py -- out.glb"""
import bpy,bmesh,sys,os,mathutils
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[-1];CUT=.55
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(here,'sofa_source.glb'))
src=[o for o in bpy.data.objects if o.type=='MESH'][0];mat=src.data.materials[0]
bm=bmesh.new();bm.from_mesh(src.data);bm.transform(mathutils.Matrix.Translation((0,0,.33))@src.matrix_world);bm.verts.ensure_lookup_table();bm.faces.ensure_lookup_table()
# loose parts
seen=set();parts=[]
for v in bm.verts:
    if v.index in seen:continue
    st=[v];comp=set();seen.add(v.index)
    while st:
        x=st.pop();comp.add(x.index)
        for e in x.link_edges:
            y=e.other_vert(x)
            if y.index not in seen:seen.add(y.index);st.append(y)
    parts.append(comp)
def box(p):
    cs=[bm.verts[i].co for i in p];return [min(c[k] for c in cs) for k in range(3)],[max(c[k] for c in cs) for k in range(3)]
groups={'S_EndL':set(),'S_EndR':set(),'frame':set(),'S_Seat':set(),'S_Back':set()}
for p in parts:
    mn,mx=box(p);w=mx[0]-mn[0];cx=(mn[0]+mx[0])/2
    if w>1.5:groups['frame']|=p                                      # base and back frame (full width)
    elif abs(cx)<.1 and mn[2]<.25 and w>.5:groups['S_Seat']|=p       # middle seat cushion (low)
    elif abs(cx)<.1 and w>.5:groups['S_Back']|=p                     # middle back cushion
    elif abs(cx)>.4 and w>.5:pass                                    # outer cushions: rebuilt from the middle ones
    else:groups['S_EndL' if cx<0 else 'S_EndR']|=p                   # arms, feet, pillows
def make(name,vids,shift=0.,clip=None):
    b2=bm.copy();b2.verts.ensure_lookup_table()
    bmesh.ops.delete(b2,geom=[v for v in b2.verts if v.index not in vids],context='VERTS')
    if clip:
        lo,hi=clip
        for co,no in ((lo,(1,0,0)),(hi,(-1,0,0))):
            if co is None:continue
            r=bmesh.ops.bisect_plane(b2,geom=b2.verts[:]+b2.edges[:]+b2.faces[:],plane_co=(co,0,0),plane_no=no,clear_inner=True)
    for v in b2.verts:v.co.x-=shift
    me=bpy.data.meshes.new(name);b2.to_mesh(me);ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob);me.materials.append(mat)
    print('PART',name,len(me.vertices),round(min(v.co.x for v in me.vertices),3),round(max(v.co.x for v in me.vertices),3))
for n in('S_EndL','S_EndR'):make(n,groups[n])
seat=[bm.verts[i].co.x for i in groups['S_Seat']];back=[bm.verts[i].co.x for i in groups['S_Back']]
make('S_Seat',groups['S_Seat'],(min(seat)+max(seat))/2);make('S_Back',groups['S_Back'],(min(back)+max(back))/2)
make('S_FrameL',groups['frame'],0,(None,-CUT));make('S_FrameM',groups['frame'],0,(-CUT,CUT));make('S_FrameR',groups['frame'],0,(CUT,None))
bpy.data.objects.remove(src)
for o in list(bpy.data.objects):
    if o.type!='MESH':bpy.data.objects.remove(o)
for im in bpy.data.images:
    if im.size[0]>1024:im.scale(1024,1024);im.pack()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85)
