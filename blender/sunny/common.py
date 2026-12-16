# Shared helpers for building Sunny: mesh plumbing, smoothing, and the film-style materials used for the Blender renders.
import bpy,bmesh,math
from mathutils import Vector
GAME=[False]   # True when building the lighter version for the game
def sst(a,b,x):
    k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)
def col():return bpy.context.scene.collection
def obj_from_bm(bm,name):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);col().objects.link(o);return o
def shade_smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def apply_mods(o):
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
def sub(o,lv=1):
    if lv<=0:shade_smooth(o);return
    m=o.modifiers.new('sub','SUBSURF');m.levels=lv;m.render_levels=lv;apply_mods(o);shade_smooth(o)
def solidify(o,t,off=-1):
    m=o.modifiers.new('sol','SOLIDIFY');m.thickness=t;m.offset=off;apply_mods(o)
def decal_on(project,outline,centre,lift,name,thick=.003,rings=5):
    """a thin shape lying on a surface: rings from a centre out to an outline, each point dropped onto the surface"""
    bm=bmesh.new();N=len(outline);grid=[]
    for r in range(rings+1):
        row=[]
        for (x,z) in outline:
            t=r/rings;p=project(centre[0]+(x-centre[0])*t,centre[1]+(z-centre[1])*t,lift)
            if p is None:p=project(centre[0],centre[1],lift)
            row.append(bm.verts.new(p))
            if r==0:break
        grid.append(row)
    c=grid[0][0]
    for i in range(N):bm.faces.new((c,grid[1][i],grid[1][(i+1)%N]))
    for r in range(1,rings):
        for i in range(N):bm.faces.new((grid[r][i],grid[r+1][i],grid[r+1][(i+1)%N],grid[r][(i+1)%N]))
    o=obj_from_bm(bm,name)
    if sum(p.normal.y for p in o.data.polygons)>0:
        for p in o.data.polygons:p.flip()
    solidify(o,thick,1);shade_smooth(o);return o
# ---- materials: soft, film-like; a little subsurface in the skin, glossy eyes, satin teeth, matte cloth ----
PAL={'Skin':((.97,.88,.72),.5,.12),'MouthIn':((.45,.08,.09),.55,0),'Tongue':((.86,.36,.36),.38,.05),'Teeth':((.97,.96,.92),.32,0),
     'EyeWhite':((.97,.97,.95),.16,0),'Pupil':((.012,.01,.01),.12,0),'Shine':((1,1,1),.2,0),'Hair':((.55,.45,.37),.45,0),
     'Shirt':((.93,.6,.62),.8,0),'Collar':((.98,.96,.92),.72,0),'Shorts':((.27,.31,.5),.8,0),'Glove':((.97,.97,.95),.55,0),'Shoe':((.45,.26,.16),.38,0),'Sole':((.2,.13,.09),.6,0),
     'Hose':((.08,.07,.065),.5,0),'Bow':((.75,.12,.12),.5,0),'Button':((.97,.83,.42),.35,0)}
def mat(name):
    if name in bpy.data.materials:return bpy.data.materials[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];c,r,ss=PAL[name]
    c=tuple(x**2.2 for x in c)   # palette is in sRGB
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    if ss:
        b.inputs['Subsurface Weight'].default_value=ss;b.inputs['Subsurface Radius'].default_value=(.9,.45,.3);b.inputs['Subsurface Scale'].default_value=.03
    if name in('EyeWhite','Pupil'):b.inputs['Coat Weight'].default_value=.6;b.inputs['Coat Roughness'].default_value=.05
    if name=='Shine':b.inputs['Emission Color'].default_value=(1,1,1,1);b.inputs['Emission Strength'].default_value=1.5
    m.diffuse_color=(*c,1);return m
