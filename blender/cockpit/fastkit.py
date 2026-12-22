"""mkit.py's parts without Blender's modifiers (evaluating them slows down with every object in the scene; the cockpit has thousands):
the same functions, with bevels, split edges and tubes done straight in bmesh. import after mkit: from fastkit import *"""
import sys,os,math;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','machines'))
import bpy,bmesh,mkit
from mathutils import Vector,Matrix,Euler
from mkit import lin,GROUPS,TAU
def _fin(o,col,grp,bev,smooth,split=40,segs=2):
    me=o.data;bm=bmesh.new();bm.from_mesh(me);bm.normal_update()
    for m in list(o.modifiers):                      # solidify, asked for by custom(solid=)
        if m.type=='SOLIDIFY':
            t=m.thickness/2;G=bmesh.ops.duplicate(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:]);old=[v for v in bm.verts if v not in set(x for x in G['geom'] if isinstance(x,bmesh.types.BMVert))]
            new=[G['vert_map'][v] for v in old] if False else [x for x in G['geom'] if isinstance(x,bmesh.types.BMVert)];nf=[x for x in G['geom'] if isinstance(x,bmesh.types.BMFace)];N={v:v.normal.copy() for v in bm.verts};B=[e for e in bm.edges if e.is_boundary]
            of=[e for e in B if e.verts[0] in set(old)];mp={a:b for a,b in zip(old,new)}
            for v in old:v.co+=N[v]*t
            for v in new:v.co-=N[v]*t
            bmesh.ops.reverse_faces(bm,faces=nf)
            for e in of:
                a,b=e.verts
                try:bm.faces.new((a,b,mp[b],mp[a]))
                except ValueError:pass
            bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        o.modifiers.remove(m)
    if bev>0:
        E=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(40)]
        if E:bmesh.ops.bevel(bm,geom=E,offset=bev,offset_type='OFFSET',segments=segs,profile=.5,affect='EDGES',clamp_overlap=True)
    if smooth:
        bm.normal_update();E=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(split)]
        if E:bmesh.ops.split_edges(bm,edges=E)
    for f in bm.faces:f.smooth=smooth
    L=bm.loops.layers.float_color.new('Col');c=lin(col)
    for f in bm.faces:
        for l in f.loops:l[L]=c
    bm.to_mesh(me);bm.free();GROUPS.setdefault(grp,[]).append(o);return o
mkit._fin=_fin
def tube(pts,r,col,grp='Body',res=8,smooth_pts=True,m=8):
    """a hose or pipe through the points (Catmull-Rom), the ring carried along without twisting"""
    P=[Vector(p) for p in pts]
    if smooth_pts and len(P)>2:
        Q=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];C=[]
        for i in range(1,len(Q)-2):
            a,b,c,d=Q[i-1],Q[i],Q[i+1],Q[i+2]
            for k in range(res):t=k/res;C.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t))
        C.append(P[-1])
    else:C=P
    bm=bmesh.new();rows=[];T=(C[1]-C[0]).normalized();N=T.orthogonal().normalized()
    for i,p in enumerate(C):
        t=(C[min(i+1,len(C)-1)]-C[max(i-1,0)]).normalized();N=(T.rotation_difference(t)@N).normalized();T=t;B=t.cross(N)
        rows.append([bm.verts.new(p+(N*math.cos(TAU*j/m)+B*math.sin(TAU*j/m))*r) for j in range(m)])
    for A,B in zip(rows,rows[1:]):
        for j in range(m):bm.faces.new((A[j],A[(j+1)%m],B[(j+1)%m],B[j]))
    bm.faces.new(rows[0][::-1]);bm.faces.new(rows[-1]);return _fin(mkit._obj(bm),col,grp,0,True,split=60)
mkit.tube=tube
