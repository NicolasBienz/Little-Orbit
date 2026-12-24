# the letters on the front of the telephone: /tmp/bl/bin/python letters.py font.ttf out.npz   (GOOFY, thick and rounded, each letter a little turned and lifted, as on the real one)
import bpy,sys,numpy as np
font,out=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
f=bpy.data.fonts.load(font);V=[];T=[];n=0;x=0
for ch,rot,up,s in(('G',10,.05,1.12),('O',-6,-.02,1.0),('O',5,.02,1.0),('F',-4,-.02,1.02),('Y',8,.04,1.1)):
    c=bpy.data.curves.new('t','FONT');c.body=ch;c.font=f;c.size=1;c.extrude=.13;c.bevel_depth=.055;c.bevel_resolution=1;c.resolution_u=2;c.offset=.035
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);dg=bpy.context.evaluated_depsgraph_get();m=o.evaluated_get(dg).to_mesh();m.calc_loop_triangles()
    v=np.array([p.co[:] for p in m.vertices]);t=np.array([q.vertices[:] for q in m.loop_triangles]);lo,hi=v.min(0),v.max(0);w=hi[0]-lo[0];v[:,0]-=(lo[0]+hi[0])/2;v[:,1]-=(lo[1]+hi[1])/2
    a=np.radians(rot);v=np.c_[(v[:,0]*np.cos(a)-v[:,1]*np.sin(a))*s,(v[:,0]*np.sin(a)+v[:,1]*np.cos(a))*s+up,v[:,2]];x+=w/2*s;v[:,0]+=x;x+=w/2*s+.03;V.append(v);T.append(t+n);n+=len(v)
V=np.concatenate(V);V[:,0]-=(V[:,0].min()+V[:,0].max())/2;np.savez(out,V=V,T=np.concatenate(T));print(V.min(0),V.max(0),len(V),n)
