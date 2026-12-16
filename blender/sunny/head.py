# Little Orbit · "Sunny": head and face. One continuous sculpted head surface (cheeks, muzzle, chin and nose are shaped
# out of it), a real mouth: the skin rolls over into lips and carries on inward into a dark mouth pocket, with individual
# teeth along the top and a tongue at the bottom. 3D eyes sitting in the face, with lids, and pie-cut pupils as geometry.
# Blender axes: Z up, -Y is the front. Head centred near the origin, about 60 cm tall.
import bpy,bmesh,math
from mathutils import Vector,Matrix,Euler
from mathutils.bvhtree import BVHTree
from common import *

def head_point(d):
    d=d.normalized();x,y,z=d;front=max(0.,-y)
    # a big round head, slightly egg-shaped: fuller in the lower face, a little narrower over the crown
    rx,ry,rz=.285,.272,.305
    k=1-.06*sst(.25,1,z)
    p=Vector((x*rx*k,y*ry*(1-.03*sst(.3,1,z)),z*rz))
    g=lambda c,w:math.exp(-((d-Vector(c).normalized()).length_squared)/w)
    # round cheeks that the grin pushes up and out
    for s_ in(1,-1):p+=d*.1*g((s_*.62,-.6,-.36),.12);p+=d*.03*g((s_*.85,-.2,-.35),.1)
    # the muzzle comes forward round the mouth, and a soft rounded chin below it
    p.y-=.045*g((0,-.85,-.5),.18)
    p.y-=.035*g((0,-.62,-.78),.05);p.z-=.012*g((0,-.5,-.86),.08)
    # a fuller forehead over the eyes, temples a touch hollow so the cheeks read
    p.y-=.012*g((0,-.75,.55),.2)
    for s_ in(1,-1):p-=d*.014*g((s_*.82,-.35,.32),.05)
    # the nose: a small round button just above the mouth, part of the same surface (a dome, not a point)
    r=(d-Vector((0,-.985,-.14)).normalized()).length;R=.16
    if r<R:p+=d*.048*(1-(r/R)**2)**.75
    return p

# the grin, seen from the front: corners pulled up into the cheeks, a gentle top lip and a deep round bottom
MX,MTOP,MCURL,MDEEP=.205,-.115,.05,.165
def mouth_top(x):u=x/MX;return MTOP+MCURL*u*u
def mouth_bot(x):u=min(1,abs(x)/MX);return mouth_top(x)-MDEEP*(1-u*u)**.72
def mouth_outline(n=96):
    pts=[]
    for i in range(n//2):x=-MX+2*MX*i/(n//2);pts.append((x,mouth_top(x)))
    for i in range(n//2):x=MX-2*MX*i/(n//2);pts.append((x,mouth_bot(x)))
    return pts
def inside(pt,poly):
    x,z=pt;c=False;n=len(poly)
    for i in range(n):
        x1,z1=poly[i];x2,z2=poly[(i+1)%n]
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1)+x1:c=not c
    return c
def nearest_on(poly,pt):
    best=None;bd=1e9;P=Vector((pt[0],pt[1]))
    for i in range(len(poly)):
        a=Vector(poly[i]);b=Vector(poly[(i+1)%len(poly)]);ab=b-a;t=max(0,min(1,(P-a).dot(ab)/max(ab.length_squared,1e-12)));q=a+ab*t
        if (q-P).length<bd:bd=(q-P).length;best=q
    return best

def build_head():
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=2)
    bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=30 if GAME[0] else 46,use_grid_fill=True)
    for v in bm.verts:v.co=head_point(v.co)
    # a copy of the whole surface, to drop points onto
    ref=bm.copy();ref_bvh=BVHTree.FromBMesh(ref)
    def surf(x,z):
        h=ref_bvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)));return (h[0],h[1]) if h[0] else (Vector((x,-.25,z)),Vector((0,-1,0)))
    # open the mouth: remove the faces inside the grin, then pull the edge exactly onto the outline
    poly=mouth_outline()
    bm.faces.ensure_lookup_table()
    dead=[f for f in bm.faces if f.calc_center_median().y<-.1 and inside((f.calc_center_median().x,f.calc_center_median().z),poly)]
    bmesh.ops.delete(bm,geom=dead,context='FACES')
    edge=[e for e in bm.edges if e.is_boundary]
    # walk the boundary into an ordered loop
    vs=set(v for e in edge for v in e.verts);start=min(vs,key=lambda v:v.co.x);loop=[start];prev=None
    while True:
        cur=loop[-1];nxt=[o for e in cur.link_edges if e.is_boundary for o in [e.other_vert(cur)] if o is not prev and o not in loop[-2:-1]]
        nxt=[o for o in nxt if o is not loop[-1]]
        if not nxt:break
        o=nxt[0]
        if o is loop[0]:break
        prev=cur;loop.append(o)
    for v in loop:
        q=nearest_on(poly,(v.co.x,v.co.z));p,n=surf(q.x,q.y);v.co=p
    # even out the spacing along the edge a little
    for it in range(4):
        new=[]
        for i,v in enumerate(loop):a=loop[i-1].co;b=loop[(i+1)%len(loop)].co;new.append(v.co*.5+(a+b)*.25)
        for v,c in zip(loop,new):q=nearest_on(poly,(c.x,c.z));p,n=surf(q.x,q.y);v.co=p
    # roll the skin over into lips, then on inward into the mouth pocket
    cen=Vector((0,0,(MTOP+mouth_bot(0))/2+.01))
    def ring(src,shrink,fwd,depth):
        out=[]
        for v in src:
            c=v.co.copy();q=Vector((cen.x+(c.x-cen.x)*(1-shrink),c.y,cen.z+(c.z-cen.z)*(1-shrink)))
            q.y+= -fwd+depth;out.append(bm.verts.new(q))
        return out
    rings=[loop];L=loop
    base=[v.co.copy() for v in loop]
    spec=[(.03,.012,0),(.075,.004,.012),(.12,0,.035),(.2,0,.07),(.34,0,.105),(.52,0,.13),(.72,0,.14)]
    for sh,fw,dp in spec:
        nr=[]
        for c in base:
            q=Vector((cen.x+(c.x-cen.x)*(1-sh),c.y-fw+dp,cen.z+(c.z-cen.z)*(1-sh)));nr.append(bm.verts.new(q))
        rings.append(nr)
    faces_by_ring=[]
    for r in range(len(rings)-1):
        A=rings[r];B=rings[r+1];fs=[]
        for i in range(len(A)):
            try:fs.append(bm.faces.new((A[i],A[(i+1)%len(A)],B[(i+1)%len(B)],B[i])))
            except ValueError:pass
        faces_by_ring.append(fs)
    last=rings[-1];c=bm.verts.new(sum((v.co for v in last),Vector())/len(last)+Vector((0,.01,0)))
    back=[bm.faces.new((last[i],last[(i+1)%len(last)],c)) for i in range(len(last))]
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    # materials: 0 skin, 1 mouth inside (from the third ring in)
    for r,fs in enumerate(faces_by_ring):
        for f in fs:f.material_index=0 if r<2 else 1
    for f in back:f.material_index=1
    ringco=[[v.co.copy() for v in r] for r in rings]
    o=obj_from_bm(bm,'Head');shade_smooth(o)
    o.data.materials.append(mat('Skin'));o.data.materials.append(mat('MouthIn'))
    sub(o,1 if GAME[0] else 2)
    return o,ringco,surf

def teeth_and_tongue(surf,rings):
    # the top teeth: rounded, nearly square teeth side by side, touching, tucked up behind the top lip and following
    # the curve of the grin in 3D (taken from the lip's own inner edge)
    lip=[c.copy() for c in rings[3]]
    def lip_at(x):
        up=[c for c in lip if c.z>mouth_top(c.x)-.06]
        c=min(up,key=lambda c:abs(c.x-x));return c
    teeth=[];N=8;X0=.158;xs=[-X0+2*X0*i/N for i in range(N+1)]
    for i in range(N):
        x0,x1=xs[i],xs[i+1];xc=(x0+x1)/2;u=abs(xc)/MX
        a=lip_at(x0);b=lip_at(x1);w=(b-a).length*.97;h=.064-.026*u**1.5
        c=(a+b)/2;ang=math.atan2(b.y-a.y,b.x-a.x)
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=1)
        for v in bm.verts:
            q=v.co;e=.28
            q=Vector((math.copysign(abs(q.x)**e,q.x),math.copysign(abs(q.y)**e,q.y),math.copysign(abs(q.z)**e,q.z)))
            # a gently rounded biting edge, slightly fuller at the front
            v.co=Vector((q.x*w/2,q.y*.016,q.z*h/2))
        M=Matrix.Translation(Vector((c.x,c.y+.012,mouth_top(xc)+.012-h/2)))@Matrix.Rotation(ang,4,'Z')@Matrix.Rotation(.12,4,'X')
        for v in bm.verts:v.co=M@v.co
        t=obj_from_bm(bm,'Tooth%d'%i);shade_smooth(t);t.data.materials.append(mat('Teeth'));teeth.append(t)
    # the tongue: a soft blob lying in the bottom of the mouth, with a groove down the middle
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=20,radius=1)
    zb=mouth_bot(0)
    for v in bm.verts:
        x,y,z=v.co;groove=.25*math.exp(-(x*x)/.04)*max(0,z)
        v.co=Vector((x*.14*(1+.15*y),y*.1,z*.05*(1-groove)))+Vector((0,-.05,zb+.06))
    tg=obj_from_bm(bm,'Tongue');shade_smooth(tg);sub(tg,1);tg.data.materials.append(mat('Tongue'))
    return teeth,tg

def eyes(head_surf):
    out=[]
    for s in(1,-1):
        cx,cz=s*.093,.085;p,n=head_surf(cx,cz)
        rx,ry,rz=.08,.058,.116
        C=Vector((cx,p.y+.024,cz));R=Euler((0.1,0,s*.14)).to_matrix().to_4x4();RL=Euler((0.12,0,s*.28)).to_matrix().to_4x4()
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=28,radius=1)
        for v in bm.verts:v.co=C+(R@Vector((v.co.x*rx,v.co.y*ry,v.co.z*rz)))
        eye=obj_from_bm(bm,'EyeWhite');shade_smooth(eye);sub(eye,0 if GAME[0] else 1);eye.data.materials.append(mat('EyeWhite'))
        ebvh=BVHTree.FromObject(eye,bpy.context.evaluated_depsgraph_get())
        def on_eye(x,z,lift):
            h=ebvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)))
            return (h[0]+h[1]*lift) if h[0] else None
        # the pie-cut pupil: a tall black oval with a slice taken out of its upper outer side, lying on the eye
        pc=Vector((cx-s*.008,cz-.005));pw,ph=.043,.074;cut0,cut1=math.radians(25),math.radians(72)
        def pupil_pt(a,r=1):
            return (pc.x+s*math.cos(a)*pw*r,pc.y+math.sin(a)*ph*r)
        outline=[]
        for i in range(64):
            a=cut1+(2*math.pi-(cut1-cut0))*i/63;outline.append(pupil_pt(a))
        outline.append((pc.x,pc.y))
        pu=decal_on(on_eye,outline,(pc.x-s*.012,pc.y-.012),.0025,'Pupil',.004);pu.data.materials.append(mat('Pupil'))
        hl=[]
        for i in range(24):a=2*math.pi*i/24;hl.append((pc.x-s*.014+math.cos(a)*.009,pc.y+.03+math.sin(a)*.013))
        sh=decal_on(on_eye,hl,(pc.x-s*.014,pc.y+.03),.0075,'Shine',.002);sh.data.materials.append(mat('Shine'))
        # eyelids: a soft rim of skin over the top of the eye and a smaller one under it, hugging its curve
        lids=[]
        for top,cover,th in((1,.84,.01),(-1,-.6,.011)):
            bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=28,radius=1)
            kill=[v for v in bm.verts if (v.co.z<cover if top>0 else v.co.z>cover) or v.co.y>.35]
            bmesh.ops.delete(bm,geom=kill,context='VERTS')
            for v in bm.verts:v.co=C+(R@Vector((v.co.x*rx*1.06,v.co.y*ry*1.12,v.co.z*rz*1.05)))
            lid=obj_from_bm(bm,'Lid');shade_smooth(lid);solidify(lid,th);sub(lid,1 if GAME[0] else 2);lid.data.materials.append(mat('Skin'));lids.append(lid)
        out+= [eye,pu,sh]+lids
    return out
