# Prepares the user's Blender head "Guy" for the game: turns it round its neck so the middle of the mouth is in front of the neck,
# cuts off the bit of shirt under the chin, sizes it to the game body (chin where the classic head's chin is), shrinks
# the texture to 2048 px JPEG and exports one mesh named G_Head. Run: python prep_guy.py -- in.glb out.glb
import bpy,bmesh,math,sys
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];src,dst=a[0],a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
o.data.transform(o.matrix_world);o.parent=None;o.matrix_world=Matrix()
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
# turn the head round its neck until the middle of the mouth is straight in front of the neck, and seat the neck on the body's
img_=[i for i in bpy.data.images if i.size[0]>0][0];W_,H_=img_.size;px_=img_.pixels[:];uv_=o.data.uv_layers.active.data
def red(p):
    r=g=b=0
    for li in p.loop_indices:
        u,v=uv_[li].uv;x=min(W_-1,max(0,int(u*W_)));y=min(H_-1,max(0,int(v*H_)));i=(y*W_+x)*4;r+=px_[i];g+=px_[i+1];b+=px_[i+2]
    n=len(p.loop_indices);r,g,b=r/n,g/n,b/n;return r>.4 and g<.2 and b<.2
neck=[v.co for v in o.data.vertices if v.co.z<CUT+.012];nx=sum(v.x for v in neck)/len(neck);ny=sum(v.y for v in neck)/len(neck)
mouth=[p.center for p in o.data.polygons if red(p)];mx=sum(c.x for c in mouth)/len(mouth);my=sum(c.y for c in mouth)/len(mouth)
turn=math.atan2(mx-nx,-(my-ny));print('TURN',round(math.degrees(turn),1))
o.data.transform(Matrix.Translation((0,0,-.284))@Matrix.Scale(S,4)@Matrix.Translation((0,-.01/S,0))@Matrix.Rotation(-turn,4,'Z')@Matrix.Translation((-nx,-ny,-CUT)))
o.name='G_Head';o.data.name='G_Head'
for p in o.data.polygons:p.use_smooth=True
# eyelids, so his painted eyes can blink: for each eye, the patch of head surface round it (found from the eye's white and
# black in the texture), lifted a hair above the head. The game paints them skin colour and sweeps them down over the eye
img0=[i for i in bpy.data.images if i.size[0]>0][0];W,H=img0.size;px=img0.pixels[:];uvd=o.data.uv_layers.active.data
def texcol(p):
    r=g=b=0
    for li in p.loop_indices:
        u,v=uvd[li].uv;x=min(W-1,max(0,int(u*W)));y=min(H-1,max(0,int(v*H)));i=(y*W+x)*4;r+=px[i];g+=px[i+1];b+=px[i+2]
    n=len(p.loop_indices);return r/n,g/n,b/n
eyef=[]
for p in o.data.polygons:
    r,g,b=texcol(p)
    if p.center.z>-.04 and ((r>.85 and g>.85 and b>.85) or r+g+b<.3):eyef.append(p.center.copy())
# two eyes: split by a quick 2-means on position
c1,c2=min(eyef,key=lambda c:c.x),max(eyef,key=lambda c:c.x)
for it in range(12):
    A=[c for c in eyef if (c-c1).length<(c-c2).length];B=[c for c in eyef if (c-c1).length>=(c-c2).length]
    c1=sum(A,Vector())/len(A);c2=sum(B,Vector())/len(B)
from mathutils.bvhtree import BVHTree
hb=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get())
for name,cs,cen in(('G_LidR',A,c1),('G_LidL',B,c2)):
    # drop stray bits (lines of the brows or hair), then fit an oval to the eye on the face
    med=sorted((c-cen).length for c in cs)[len(cs)//2];cs=[c for c in cs if (c-cen).length<med*2.4];cen=sum(cs,Vector())/len(cs)
    n=Vector();cnt=0
    for c in cs:
        h=hb.find_nearest(c)
        if h[0]:n+=h[1];cnt+=1
    n.normalize();up=(Vector((0,0,1))-n*n.z).normalized();rt=up.cross(n)
    # measure the eye from its painted outline: walk out from its middle in every direction, across the head's surface,
    # until the colour turns to skin; the lid follows that outline (plus a hair)
    from mathutils.interpolate import poly_3d_calc
    me_=o.data
    def color_at(q):
        h=hb.ray_cast(q+n*.25,-n)
        if h[0] is None:return None,None
        poly=me_.polygons[h[2]];vs=[me_.vertices[i].co for i in poly.vertices];w=poly_3d_calc(vs,h[0])
        uu=sum(wi*uvd[li].uv.x for wi,li in zip(w,poly.loop_indices));vv=sum(wi*uvd[li].uv.y for wi,li in zip(w,poly.loop_indices))
        x=min(W-1,max(0,int(uu*W)));y=min(H-1,max(0,int(vv*H)));i=(y*W+x)*4;return (px[i],px[i+1],px[i+2]),h
    ctr=cen
    def skin(c):   # anything that isn't the eye's white or its dark pupil and outline
        r,g,b=c;white=r>.8 and g>.8 and b>.78;dark=r+g+b<.75;return not(white or dark)
    N=64;rad=[]
    for i in range(N):
        a_=2*math.pi*i/N;d=rt*math.cos(a_)+up*math.sin(a_);r=.01;found=.12;seen=False;run=0
        while r<.16:
            c,h=color_at(ctr+d*r)
            if c and not skin(c):seen=True;run=0
            elif c and seen and r>.02:
                run+=1
                if run>=5:found=r-.002*4;break   # five skin samples in a row: really out of the eye (not just a thin grey line)
            r+=.002
        rad.append(found+.006)
    # take out spikes (median of 11 neighbours), then smooth the outline a little
    rad=[sorted(rad[(i+k)%N] for k in range(-5,6))[5] for i in range(N)]
    rad=[(rad[i-1]+2*rad[i]+rad[(i+1)%N])/4 for i in range(N)]
    def tex_at(h):
        poly=me_.polygons[h[2]];vs=[me_.vertices[i].co for i in poly.vertices];w=poly_3d_calc(vs,h[0])
        uu=sum(wi*uvd[li].uv.x for wi,li in zip(w,poly.loop_indices));vv=sum(wi*uvd[li].uv.y for wi,li in zip(w,poly.loop_indices))
        x=min(W-1,max(0,int(uu*W)));y=min(H-1,max(0,int(vv*H)));i=(y*W+x)*4;return px[i],px[i+1],px[i+2]
    def hairy(c):r,g,b=c;return .3<r<.86 and b<.55 and r-b>.15 and g<.8
    def drop(u,v):   # from outside, skipping any hair in front of the face, so the lid lies on the eye itself
        q=ctr+rt*u+up*v;start=q+n*.25;h=None
        for k in range(6):
            h=hb.ray_cast(start,-n)
            if h[0] is None or not hairy(tex_at(h)):break
            start=h[0]-n*.0015
        if h is None or h[0] is None:h=hb.find_nearest(q)
        nn=h[1] if h[1].dot(n)>0 else -h[1]
        return h[0]+nn*.0035
    R=10;verts=[drop(0,0)];faces=[]
    for r in range(1,R+1):
        for i in range(N):a_=2*math.pi*i/N;k=r/R;verts.append(drop(math.cos(a_)*rad[i]*k,math.sin(a_)*rad[i]*k))
    for i in range(N):faces.append((0,1+i,1+(i+1)%N))
    for r in range(R-1):
        for i in range(N):a0=1+r*N;b0=1+(r+1)*N;faces.append((a0+i,b0+i,b0+(i+1)%N,a0+(i+1)%N))
    au,av=max(rad),min(rad)
    lm=bpy.data.meshes.new(name);lm.from_pydata(verts,[],faces);lm.update()
    for q in lm.polygons:q.use_smooth=True
    if sum(q.normal.dot(n) for q in lm.polygons)<0:
        for q in lm.polygons:q.flip()
    lo=bpy.data.objects.new(name,lm);bpy.context.scene.collection.objects.link(lo);lo.select_set(True)
    print('LID',name,[round(x,3) for x in ctr],round(au,3),round(av,3))
for img in bpy.data.images:
    if img.size[0]>2048:img.scale(2048,2048);img.pack()
xs=[v.co.x for v in o.data.vertices];zs=[v.co.z for v in o.data.vertices];print('SIZE',round(max(xs)-min(xs),3),round(min(zs),3),round(max(zs),3),len(o.data.polygons))
o.select_set(True)
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',use_selection=True,export_image_format='JPEG',export_jpeg_quality=88)
