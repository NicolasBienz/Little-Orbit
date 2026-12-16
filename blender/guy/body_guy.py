# A body to go with Guy's head: a dusty-rose shirt, an open cream jacket with lapels, a string tie with a little bead,
# brown shorts with a waistband. Same size as the game's body (so its tops and hats still fit); gloves and shoes are
# Sunny's. Colours taken from the shirt on Guy's own model. Run: python body_guy.py -- out.glb [preview.png]
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sunny'))
import bpy,bmesh,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
import common
common.PAL.update({'Shirt':((.8,.55,.57),.8,0),'Jacket':((.93,.89,.81),.75,0),'Collar':((.97,.95,.9),.72,0),'Shorts':((.42,.33,.27),.8,0),
                   'Tie':((.33,.2,.16),.55,0),'Bead':((.9,.74,.36),.35,0)})
from common import *
from body import body_pt,_ellip,BW,BD,BH

def shell(name,keep,scale,thick,lv=1,seg=(56,36),snap=None):
    """a layer of clothing hugging the body: the part of a slightly bigger body shape where keep(d) is true. snap(d)
    moves a point on the cut edge exactly onto the intended edge line, so the edge is a clean curve, not a staircase"""
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg[0],v_segments=seg[1],radius=1)
    dirs={v:v.co.copy() for v in bm.verts}
    kill=[v for v in bm.verts if not keep(dirs[v])]
    bmesh.ops.delete(bm,geom=kill,context='VERTS')
    if snap:
        for v in bm.verts:
            if v.is_boundary:dirs[v]=snap(dirs[v])
        for it in range(3):   # even out the spacing along the edge
            for v in bm.verts:
                if not v.is_boundary:continue
                nb=[e.other_vert(v) for e in v.link_edges if e.is_boundary]
                if len(nb)==2:dirs[v]=snap((dirs[v]*.5+(dirs[nb[0]]+dirs[nb[1]])*.25).normalized())
    for v in bm.verts:v.co=body_pt(dirs[v])*scale
    o=obj_from_bm(bm,name);solidify(o,thick,-1);shade_smooth(o);sub(o,lv);return o

def build():
    parts={}
    # the shirt: the body itself, soft
    sh=_ellip('G_Shirt',(0,0,0),(1,1,1),(48,32),lambda d,q:body_pt(d));shade_smooth(sh);sub(sh,1);parts['G_Shirt']=sh
    # the jacket: over the back, sides and shoulders, open down the front in a V that widens toward the neck
    def jk(d):
        z=d.z*BH;front=-d.y
        if z<-.035:return False
        gap=.05+.11*sst(-.1,.25,z)                       # the V opening
        return not(front>0 and abs(d.x*BW)<gap*front**.5)
    def jsnap(d):
        # either the hem (bottom) or one side of the V: whichever is nearer
        z=d.z*BH;gap=.05+.11*sst(-.1,.25,z);front=max(1e-3,-d.y)
        xe=math.copysign(gap*front**.5/BW,d.x if abs(d.x)>1e-6 else 1)
        dv=abs(d.x-xe) if d.y<0 else 9;dh=abs(z+.035)/BH
        if dv<dh:q=Vector((xe,d.y,d.z))
        else:q=Vector((d.x,d.y,-.035/BH))
        return q.normalized()
    parts['G_Jacket']=shell('G_Jacket',jk,1.06,.014,1,(96,64),jsnap)
    # a shirt collar peeking out at the neck
    def cl(d):return d.z*BH>.2
    parts['G_Collar']=shell('G_Collar',cl,1.085,.012,1,(64,48),lambda d:Vector((d.x,d.y,.2/BH)).normalized() if True else d)
    # the string tie: two thin cords from the collar down the chest, a little bead where they meet
    ties=[]
    for s in(1,-1):
        pts=[]
        for i in range(8):
            t=i/7;z=.23-.13*t;x=s*(.03*(1-t)+.004);d=Vector((x/BW,-1,z/BH)).normalized();p=body_pt(d)*1.03;p.z=z;pts.append(p)
        cu=bpy.data.curves.new('cord','CURVE');cu.dimensions='3D';cu.bevel_depth=.0045;cu.bevel_resolution=3
        sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
        for q,p in zip(sp.points,pts):q.co=(p.x,p.y,p.z,1)
        ob=bpy.data.objects.new('cord',cu);col().objects.link(ob);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.convert(target='MESH');ob=bpy.context.view_layer.objects.active;shade_smooth(ob);ties.append(ob)
    end=body_pt(Vector((0,-1,.1/BH)).normalized())*1.04
    for k,(dz,r) in enumerate(((.0,.014),(-.03,.009),(-.052,.006))):
        b=_ellip('tip',(end.x,end.y-.004,.1+dz),(r,r*.9,r*1.15 if k else r),(16,10));shade_smooth(b);ties.append(b)
    parts['G_Tie']=ties
    # shorts with a rolled waistband
    def sk(d):return d.z*BH<-.04
    parts['G_Shorts']=shell('G_Shorts',sk,1.055,.012,1,(56,36),lambda d:Vector((d.x,d.y,-.04/BH)).normalized())
    band=bpy.data.curves.new('band','CURVE');band.dimensions='3D';band.bevel_depth=.014;band.bevel_resolution=4
    N=64;sp=band.splines.new('POLY');sp.points.add(N-1);sp.use_cyclic_u=True
    for i,q in enumerate(sp.points):
        a=2*math.pi*i/N;p=body_pt(Vector((math.sin(a),-math.cos(a),-.17)).normalized())*1.066;q.co=(p.x,p.y,-.045,1)
    bo=bpy.data.objects.new('Band',band);col().objects.link(bo);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=bo;bo.select_set(True);bpy.ops.object.convert(target='MESH');bo=bpy.context.view_layer.objects.active;shade_smooth(bo)
    parts['G_Shorts']=[parts['G_Shorts'],bo]
    return parts

def join(objs,name):
    if not isinstance(objs,list):objs=[objs]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=name;o.data.name=name;return o

if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]
    P=build();objs={k:join(v,k) for k,v in P.items()}
    matname={'G_Shirt':'Shirt','G_Jacket':'Jacket','G_Collar':'Collar','G_Tie':'Tie','G_Shorts':'Shorts'}
    if len(a)>1:
        # a preview with Guy's head, rubber-hose limbs, gloves and shoes, in the same pose as the game
        for k,o in objs.items():o.data.materials.append(mat(matname[k]));o.location.z=.7
        bpy.ops.import_scene.gltf(filepath='/tmp/guy_game.glb');h=bpy.data.objects['G_Head'];h.location.z=.97+.27
        from body import build_glove,build_shoe,hose
        for s in(1,-1):
            g=build_glove()
            for o in g:o.scale.x=s;o.location=(s*.31,-.03,.6)
            for o in build_shoe():o.location=(s*.12,-.02,.17)
            hose('Arm',[(s*.19,0,.95),(s*.3,-.04,.8),(s*.31,-.03,.6)]);hose('Leg',[(s*.09,0,.5),(s*.11,-.04,.34),(s*.12,-.02,.17)],.03)
        from render import studio,shoot
        studio(640,40,floor=0,lift=.9,scale=1.7)
        shoot(a[1]+'_front.png',(0,-4.3,1.0),(0,0,.82),60);shoot(a[1]+'_34.png',(2.6,-3.4,1.25),(0,0,.82),60);shoot(a[1]+'_body.png',(.9,-2.2,.8),(0,0,.75),70)
    else:
        for o in objs.values():o.data.materials.clear()
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs.values():o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=a[0],export_format='GLB',use_selection=True,export_texcoords=False,export_materials='NONE',export_yup=True,export_apply=True)
        for k,o in objs.items():print('PART',k,len(o.data.polygons))
