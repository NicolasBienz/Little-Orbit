import bpy, bmesh, math, random, os
import numpy as np
from mathutils import Vector, noise
OUT="/tmp/logs"
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=np.random.default_rng(7)
def tile_noise(n, octaves, seed):
    out=np.zeros((n,n),np.float32); g=np.random.default_rng(seed)
    x=np.arange(n)/n; X,Y=np.meshgrid(x,x)
    for o in range(octaves):
        f=2**o
        for _ in range(4):
            kx,ky=g.integers(-f-1,f+2,2); ph=g.random()*6.283
            out+= np.sin(6.283*(kx*X+ky*Y)+ph)/(o+1)
    return (out-out.min())/(out.max()-out.min())
def save_img(name, arr):
    h,w,_=arr.shape
    img=bpy.data.images.new(name,w,h,alpha=False)
    rgba=np.ones((h,w,4),np.float32); rgba[...,:3]=np.clip(arr,0,1)
    img.pixels.foreach_set(rgba[::-1].ravel()); img.filepath_raw=os.path.join(OUT,name+'.png'); img.file_format='PNG'; img.save(); return img
N=512
u=np.arange(N)/N; U,V=np.meshgrid(u,u)
n1=tile_noise(N,6,1); n2=tile_noise(N,4,2); n3=tile_noise(N,6,11)
warp=V+0.035*(n1-0.5)
ridge=0.5+0.5*np.sin(warp*6.283*14+1.5*(n3-.5))                       # 9 ridges around the log, running along it
breaks=np.clip((tile_noise(N,5,12)-0.35)*3,0,1)           # furrows break up along the length
fur=np.clip(1-ridge*1.35,0,1)**0.9*(0.6+0.4*breaks)     # deep, narrow furrows
cross=np.clip(np.abs(np.sin((U*9+2*n3)*6.283))**80,0,1)*(ridge>0.6)*0.35  # little horizontal cracks across the plates
base=np.array([0.45,0.36,0.27]); lite=np.array([0.62,0.55,0.46]); dark=np.array([0.12,0.09,0.07])
bark=base*(1-n2[...,None]*0.4)+lite*(n2[...,None]*0.4)
bark=bark*(1-fur[...,None])+dark*fur[...,None]
bark=bark*(1-0.45*cross[...,None])
moss=((tile_noise(N,5,5)>0.78)*fur*0.7)[...,None]
bark=bark*(1-moss)+np.array([0.26,0.32,0.13])*moss
bark=bark*(0.88+0.24*tile_noise(N,8,6))[...,None]
BARK_RIDGE=(ridge,breaks,warp)
img_bark=save_img('Bark',bark)
x=(np.arange(N)+.5)/N*2-1; X,Y=np.meshgrid(x,x); r=np.sqrt(X**2+Y**2); a=np.arctan2(Y,X)
rr=r*(1+0.04*np.sin(a*3+1)+0.03*np.sin(a*5))+0.015*(tile_noise(N,5,7)-.5)
rings=(0.5+0.5*np.sin(rr*2*math.pi*16))**3
endc=np.array([0.82,0.64,0.42])*(1-0.25*rings[...,None])
endc=endc*(1-0.35*np.clip((r-0.75)/0.2,0,1))[...,None]
cracks=np.zeros_like(r)
for ang in rng.random(5)*6.283:
    d=np.abs(np.angle(np.exp(1j*(a-ang))))*r
    cracks=np.maximum(cracks,(d<0.012)*(r<0.6+0.3*rng.random())*(r>0.05))
endc=endc*(1-0.75*cracks)[...,None]
saw=0.5+0.5*np.sin((X*0.8+Y)*90+6*tile_noise(N,3,8))
endc=endc*(0.93+0.07*saw)[...,None]
pith=(r<0.04)[...,None]; endc=endc*(1-pith)+np.array([0.35,0.24,0.14])*pith
rim=(r>0.93)[...,None]; endc=endc*(1-rim)+np.array([0.16,0.11,0.07])*rim
img_end=save_img('EndGrain',endc)
sn=tile_noise(N,6,9)
grain=0.5+0.5*np.sin((V*30+4*sn)*6.283)
split=np.array([0.80,0.67,0.49])*(0.82+0.18*grain[...,None])
for _ in range(3):
    cx,cy=rng.random(2); d=np.sqrt(((U-cx+.5)%1-.5)**2*4+((V-cy+.5)%1-.5)**2*16)
    kn=np.clip(1-d/0.06,0,1)[...,None]; split=split*(1-0.6*kn)+np.array([0.3,0.18,0.1])*0.6*kn
split=split*(0.9+0.1*tile_noise(N,8,10))[...,None]
img_split=save_img('SplitWood',split)
def mat(name,img,rough):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img
    m.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough
    return m
M_BARK=mat('Bark',img_bark,0.95); M_END=mat('End',img_end,0.8); M_SPLIT=mat('Split',img_split,0.75)
RS=14; LS=3
def log_mesh(name, seed, half=False):
    random.seed(seed); off=Vector((seed*13.1,seed*7.7,0))
    bm=bmesh.new(); uvl=bm.loops.layers.uv.new()
    bow=Vector((0,random.uniform(-.025,.025),random.uniform(-.025,.025)))
    taper=random.uniform(.03,.06)
    knots=[(random.uniform(-.35,.35),random.uniform(0,6.283)) for _ in range(random.randint(2,4))]
    n=RS+1 if half else RS
    angs=[math.pi+i/RS*math.pi for i in range(RS+1)] if half else [i/RS*2*math.pi for i in range(RS)]
    rings=[]
    for j in range(LS+1):
        xx=-.5+j/LS; c=bow*(1-(2*xx)**2); ring=[]
        for t in angs:
            p=Vector((xx*0.37,math.cos(t),math.sin(t)))
            rad=.5*(1-taper*(xx+.5))*(1+0.035*noise.noise(p*3+off)+0.015*noise.noise(p*9+off))
            vv=(t/(2*math.pi))%1.0; uu=((xx+.5)*2)%1.0
            iu=int(uu*(N-1)); iv=int(vv*(N-1)); rg,bk,_=BARK_RIDGE
            rad*=1-0.05*max(0.0,1-rg[iv,iu]*1.35)**0.9*(0.55+0.45*bk[iv,iu])
            for kx,ka in knots:
                dx=(xx-kx)/0.05; da=math.atan2(math.sin(t-ka),math.cos(t-ka))/0.22
                rad+=.045*math.exp(-(dx*dx+da*da))
            # half log: angle pi..2pi -> y = sin(t)*r <= 0 below the flat face at y=0
            ring.append(bm.verts.new((xx, c.y+math.sin(t)*rad if half else c.y+math.cos(t)*rad, (math.cos(t)*rad) if half else c.z+math.sin(t)*rad)))
        rings.append(ring)
    seg=n-1 if half else n
    for j in range(LS):
        for k_ in range(seg):
            k2=(k_+1)%n
            f=bm.faces.new((rings[j][k_],rings[j+1][k_],rings[j+1][k2],rings[j][k2])); f.material_index=0
            us=[j/LS,(j+1)/LS,(j+1)/LS,j/LS]; vs=[k_/seg,k_/seg,(k_+1)/seg,(k_+1)/seg]
            for lp,uu,vv in zip(f.loops,us,vs): lp[uvl].uv=(uu*2,vv)
    if half:
        for j in range(LS):
            a0,a1=rings[j][0],rings[j][-1]; b0,b1=rings[j+1][0],rings[j+1][-1]
            f=bm.faces.new((a0,b0,b1,a1)); f.material_index=2
            for lp in f.loops: lp[uvl].uv=(lp.vert.co.x+.5, lp.vert.co.z+.5)
    for j,sgn in ((0,-1),(LS,1)):
        ring=rings[j]; ctr=sum((v.co for v in ring),Vector())/len(ring)
        if half: ctr=Vector((ctr.x,(min(v.co.y for v in ring))*.45,0))
        tilt=random.uniform(-.07,.07)
        for v in ring: v.co.x+=tilt*(v.co.y-ctr.y)
        inner=[bm.verts.new(ctr+(v.co-ctr)*0.93+Vector((sgn*0.02,0,0))) for v in ring]
        m=len(ring); idx=range(m-1) if half else range(m)
        for k_ in idx:
            k2=(k_+1)%m
            vs=(ring[k_],ring[k2],inner[k2],inner[k_])
            f=bm.faces.new(vs); f.material_index=0
            for lp in f.loops: lp[uvl].uv=(0.0 if sgn<0 else 2.0,(k_%m)/m)
        cap=bm.faces.new(inner); cap.material_index=1
        c2=Vector((ctr.x,0,0)) if half else ctr
        R0=max((v.co-c2).length for v in inner)
        for lp in cap.loops:
            d=lp.vert.co-c2; lp[uvl].uv=(0.5+d.z/(2*R0)*0.98,0.5+d.y/(2*R0)*0.98)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m_ in (M_BARK,M_END,M_SPLIT): me.materials.append(m_)
    for p in me.polygons: p.use_smooth = p.material_index==0
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob); return ob
objs=[log_mesh('Log_%d'%i,i+1) for i in range(3)]+[log_mesh('Half_%d'%i,10+i,half=True) for i in range(2)]
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'logs.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'logs.glb'),export_format='GLB',export_image_format='JPEG',export_jpeg_quality=82,export_yup=True,export_apply=True)
print('OK',[(o.name,len(o.data.vertices),len(o.data.polygons)) for o in objs])
