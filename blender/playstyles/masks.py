"""The Roleplayer's logo: the laughing and the weeping theatre mask, sculpted after a photo of a handmade pair (27 Dec 2026).
/tmp/bl/bin/python masks.py -- out.png [px]      then badge.py. Not cel shaded like the others: real metal, lit by lamps; the ink line is added at the end.
A mask is a fine sheet (NU x NV) over the outline w(z); every form on it is a brush stroke added to its height: ridge (along a curve), bump, socket. Points are read off the photo (px, py): P() turns them into the mask's own metres."""
import sys,os,math,bpy,numpy as np
from mathutils import Matrix,Euler
argv=sys.argv[sys.argv.index('--')+1:];OUT=argv[0];PX=int(argv[1]) if len(argv)>1 else 720
bpy.ops.wm.read_factory_settings(use_empty=True)
NU,NV=440,560
def cr(P,n=16,closed=False):
    P=np.array(P,float);m=len(P);O=[]
    for i in range(m if closed else m-1):
        g=lambda k:P[k%m] if closed else P[min(m-1,max(0,k))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for k in range(n):t=k/n;O.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed:O.append(P[-1])
    return np.array(O)
def dist(X,Z,C,closed=False):
    """distance to a curve, and how far along it (0..1) the nearest point is"""
    D=np.full(X.shape,9.);A=np.zeros(X.shape);n=len(C);m=n if closed else n-1
    for i in range(m):
        a,b=C[i],C[(i+1)%n];e=b-a;L=e@e+1e-12;t=np.clip(((X-a[0])*e[0]+(Z-a[1])*e[1])/L,0,1);d=np.hypot(X-a[0]-t*e[0],Z-a[1]-t*e[1]);k=d<D;D[k]=d[k];A[k]=((i+t)/m)[k]
    return D,A
def inside(X,Z,C):
    c=np.zeros(X.shape,bool);n=len(C)
    for i in range(n):
        a,b=C[i],C[i-1];k=(a[1]>Z)!=(b[1]>Z);x=(b[0]-a[0])*(Z-a[1])/(b[1]-a[1]+1e-12)+a[0];c^=k&(X<x)
    return c
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
WZ=np.array([[-1.30,.0],[-1.17,.30],[-1.08,.375],[-.9,.51],[-.6,.69],[-.3,.82],[0,.90],[.25,.93],[.42,.915],[.58,.86],[.70,.785],[.76,.725],[.88,.0]])
class Mask:
    def __init__(s,cx):
        s.cx=cx;v=np.linspace(0,1,NV);z=-1.30+2.18*(.5-.5*np.cos(math.pi*v));q=cr(WZ,24);s.w=np.interp(z,q[:,0],q[:,1]);s.w=np.where(z<-1.17,.30*np.sqrt(np.maximum(0,1-((-1.17-z)/.13)**2)),s.w);s.w=np.where(z>.76,.725*np.maximum(0,1-((z-.76)/.12)**2.6)**.5,s.w);k=np.exp(-.5*(np.arange(-24,25)/8)**2);k/=k.sum();m=np.convolve(np.pad(s.w,24,'edge'),k,'valid');f=ss(.0,.10,np.linspace(0,1,NV))*ss(1.0,.93,np.linspace(0,1,NV));s.w=s.w*(1-f)+m*f
        u=np.linspace(-1,1,NU);s.X=u[None,:]*np.maximum(s.w,.004)[:,None];s.Z=np.repeat(z[:,None],NU,1);U=np.abs(np.repeat(u[None,:],NV,0));s.A=np.abs(s.X)
        s.H=.60*np.sqrt(np.maximum(0,1-U**2.3))-.16*(s.Z+.05)**2*(1+.25*(s.Z<0))
        s.edge=ss(1.0,.90,U)
        s.holes=[]
    def P(s,L):return cr([((abs(x-s.cx))/300,(300-y)/300) for x,y in L])
    def ridge(s,L,r,h,t0=.12,t1=.12,side=0):
        """h high, r wide; thinner at its ends (t0, t1 of its length)"""
        D,A=dist(s.A,s.Z,s.P(L));k=np.ones_like(A)
        if t0:k*=ss(-.02,t0,A)
        if t1:k*=ss(1.02,1-t1,A)
        s.H+=h*np.exp(-(D/r)**2)*k
    def bump(s,x,y,rx,rz,h,p=2):
        a,z=abs(x-s.cx)/300,(300-y)/300;s.H+=h*np.exp(-((((s.A-a)/rx)**2+((s.Z-z)/rz)**2)**(p/2)))
    def nose(s,top,tip,h0,h1,w0,w1,wing):
        t=np.clip((top-s.Z)/(top-tip),0,1);W=w0+(w1-w0)*t**1.6;H=h0+(h1-h0)*t**1.25;q=s.A/W
        prof=np.exp(-np.abs(q)**2.4);k=ss(top+.16,top-.02,s.Z)*ss(tip-.115,tip+.015,s.Z);s.H+=H*prof*k
        a=((s.A-w1*.98)/.085)**2+((s.Z-(tip+.035))/.095)**2;s.H+=wing*np.exp(-a**1.2)
        a=((s.A-w1*.55)/.042)**2+((s.Z-(tip-.085))/.030)**2;s.H-=.13*np.exp(-a)
    def hole(s,L,lip,r,out=0):
        """an opening with a rolled lip round it"""
        P=np.array([((abs(x-s.cx))/300,(300-y)/300) for x,y in L]);s.holes.append((P,lip,r,out))
    def build(s,name):
        """the openings aren't cut: the sheet falls away behind the lip and turns black there, which keeps every edge smooth"""
        H=s.H.copy();ink=np.zeros(H.shape)
        for P,lip,r,out in s.holes:
            mid=abs(P[0][0])<.01 # across the middle: mirrored into one closed curve
            CS=[cr(np.vstack([P,[(-x,z) for x,z in P[::-1] if abs(x)>.01]]),14,True)] if mid else [cr(P,14,True),cr(P*[-1,1],14,True)]
            for C in CS:
                D,_=dist(s.X,s.Z,C,True);I=inside(s.X,s.Z,C);S=np.where(I,-D,D)
                H+=lip*np.exp(-((S-r*.9)/r)**2);H-=.30*ss(.0,-.045,S);ink=np.maximum(ink,ss(-.004,-.020,S))
        def blur(A,n,ax):
            k=np.exp(-.5*(np.arange(-3*n,3*n+1)/n)**2);k/=k.sum();return np.apply_along_axis(lambda v:np.convolve(np.pad(v,3*n,'edge'),k,'valid'),ax,A)
        H=blur(blur(H,2,0),2,1);c=np.exp(-(s.X/.05)**2);H=H*(1-c)+blur(blur(H,7,1),3,0)*c
        H*=.35+.65*s.edge;H-=.12*(1-s.edge)
        rs=np.random.RandomState(5) # made by hand: soft unevenness
        for f,a in((5,.0045),(11,.003),(23,.0012)):
            p=rs.uniform(0,6.28,4);H+=a*(np.sin(f*s.X+p[0]+1.7*np.sin(f*.6*s.Z+p[1]))*np.sin(f*s.Z+p[2]+1.3*np.sin(f*.7*s.X+p[3])))
        V=np.stack([s.X,-H,s.Z],-1).reshape(-1,3);n=np.arange(NU*NV).reshape(NV,NU);F=np.stack([n[:-1,:-1],n[:-1,1:],n[1:,1:],n[1:,:-1]],-1).reshape(-1,4)
        me=bpy.data.meshes.new(name);me.from_pydata(V.tolist(),[],F.tolist());me.update();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));at=me.attributes.new('ink','FLOAT','POINT');at.data.foreach_set('value',ink.reshape(-1).tolist())
        o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
        # the ink line: the outline, a little bigger, flat behind it
        R=[(s.X[j,-1],s.Z[j,-1]) for j in range(0,NV,4)]+[(s.X[j,0],s.Z[j,0]) for j in range(NV-1,-1,-4)];R=np.array(R);e=np.roll(R,-1,0)-np.roll(R,1,0);nn=np.stack([e[:,1],-e[:,0]],1)/(np.hypot(*e.T)[:,None]+1e-9);Q=R+nn*.040
        b=bpy.data.meshes.new(name+'b');b.from_pydata([(x,.16,z) for x,z in Q],[],[tuple(range(len(Q)))]);c=bpy.data.objects.new(name+'b',b);bpy.context.collection.objects.link(c);c['dark']=1
        return[o,c]
def happy():
    s=Mask(405)
    s.bump(285,275,.33,.24,-.15,3);s.nose(.36,-.32,.15,.47,.085,.150,.15)
    s.bump(405,95,.55,.26,.05)                                                          # forehead
    s.ridge([(400,172),(372,124),(300,128),(232,162),(182,232)],.050,.105,.02,.3)        # the raised brow, and the furrow under it
    s.ridge([(398,192),(372,150),(300,158),(238,192),(200,240)],.030,-.050,.05,.3)
    s.ridge([(402,215),(365,184),(300,188),(232,222),(188,285)],.060,.125,.02,.25)       # the edge of the eye socket
    s.ridge([(190,322),(240,338),(300,328),(348,300)],.030,.060,.2,.3)                   # lower lid
    s.ridge([(182,340),(240,356),(320,345)],.024,-.045,.2,.3)
    s.bump(238,384,.21,.145,.185,2.6)                                                    # cheeks pushed up by the laugh
    s.ridge([(200,436),(255,420),(325,412),(362,425)],.040,-.095,.2,.2)
    s.ridge([(196,446),(208,515),(248,585),(318,632)],.046,.085,.2,.3)                   # the fold round the mouth
    s.ridge([(232,462),(242,520),(282,580),(345,612)],.034,-.060,.2,.3)
    s.ridge([(405,450),(340,448),(275,452)],.075,.070,0,.3)                              # upper lip
    s.ridge([(405,612),(350,606),(300,580)],.045,-.075,0,.3);s.bump(405,652,.24,.13,.150)
    s.hole([(205,311),(232,272),(285,246),(338,248),(350,280),(320,306),(262,319)],.035,.026)
    s.hole([(405,490),(340,484),(270,470),(284,520),(318,562),(360,580),(405,584)],.075,.040)
    return s.build('happy')
def sad():
    s=Mask(1212)
    s.bump(1098,282,.32,.22,-.15,3);s.nose(.34,-.36,.14,.44,.080,.150,.13)
    s.bump(1212,95,.5,.2,.03)
    s.ridge([(1210,152),(1168,106),(1100,140),(1035,190),(985,262)],.046,.105,.02,.3)    # brows drawn up in the middle
    s.ridge([(1209,180),(1168,132),(1100,168),(1042,214),(1000,270)],.028,-.055,.05,.3)
    s.ridge([(1211,216),(1165,160),(1095,196),(1035,242),(1004,300)],.056,.130,.02,.25)
    s.ridge([(1200,118),(1160,86),(1105,104),(1060,132)],.026,.035,.2,.4)                # a worried forehead
    s.ridge([(1012,330),(1060,338),(1115,330),(1155,305)],.028,.060,.2,.3);s.ridge([(1012,350),(1065,360),(1125,348)],.024,-.045,.2,.3)
    s.bump(1070,398,.19,.17,.110,2.4)
    s.ridge([(1160,415),(1105,452),(1066,520),(1052,600)],.050,.095,.15,.35)             # the cheeks hang beside the mouth
    s.ridge([(1168,440),(1118,474),(1086,535),(1078,600)],.032,-.075,.15,.3)
    s.ridge([(1212,462),(1158,472),(1112,512)],.060,.055,0,.3)
    s.ridge([(1212,604),(1150,612),(1092,640)],.040,-.090,0,.3);s.bump(1212,662,.27,.115,.170)
    s.hole([(1036,310),(1044,272),(1084,253),(1136,260),(1153,284),(1122,310),(1076,322)],.035,.026)
    s.hole([(1212,488),(1158,496),(1120,532),(1104,598),(1158,578),(1212,570)],.080,.040)
    return s.build('sad')
def metal(name,hi,lo,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True;N,L=m.node_tree.nodes,m.node_tree.links;b=N['Principled BSDF'];b.inputs['Metallic'].default_value=.78;b.inputs['Roughness'].default_value=rough
    ao=N.new('ShaderNodeAmbientOcclusion');ao.samples=16;ao.inputs['Distance'].default_value=.20;r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.30;r.color_ramp.elements[0].color=(*lo,1);r.color_ramp.elements[1].position=.88;r.color_ramp.elements[1].color=(*hi,1);L.new(ao.outputs['AO'],r.inputs[0]);k=N.new('ShaderNodeAttribute');k.attribute_name='ink';q=N.new('ShaderNodeMix');q.data_type='RGBA';L.new(k.outputs['Fac'],q.inputs[0]);L.new(r.outputs[0],q.inputs[6]);q.inputs[7].default_value=(.004,.002,.010,1);L.new(q.outputs[2],b.inputs['Base Color'])
    z=N.new('ShaderNodeMath');z.operation='MULTIPLY_ADD';L.new(k.outputs['Fac'],z.inputs[0]);z.inputs[1].default_value=1-rough;z.inputs[2].default_value=rough;L.new(z.outputs[0],b.inputs['Roughness']);z=N.new('ShaderNodeMath');z.operation='SUBTRACT';z.inputs[0].default_value=.5;L.new(k.outputs['Fac'],z.inputs[1]);L.new(z.outputs[0],b.inputs['Specular IOR Level'])
    t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=16;t.inputs['Detail'].default_value=6;u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.10;u.inputs['Distance'].default_value=.02;L.new(t.outputs['Fac'],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal']);return m
GOLD=metal('gold',(1.0,.60,.12),(.20,.055,.012),.33);SILV=metal('silver',(.62,.74,.95),(.045,.055,.13),.33)
K=bpy.data.materials.new('dark');K.use_nodes=True;K.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.008,.005,.018,1);K.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1;K.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=0
def put(L,mat,loc,rot,k):
    M=Matrix.Translation(loc)@Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()@Matrix.Diagonal((k,k,k,1))
    for o in L:o.data.materials.append(K if 'dark' in o else mat);o.matrix_world=M
put(sad(),SILV,(.45,.45,.0),(5,8,9),.69)
put(happy(),GOLD,(-.42,-.25,.17),(5,-8,-9),.69)
def lamp(loc,size,e,col=(1,1,1)):
    d=bpy.data.lights.new('l','AREA');d.size=size;d.energy=e;d.color=col;o=bpy.data.objects.new('l',d);bpy.context.collection.objects.link(o);o.location=loc;v=Matrix.Translation(loc).translation;o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
lamp((-3.2,-4.2,4.4),2.2,560,(1,.95,.86));lamp((3.8,-3.2,1.2),1.6,170,(.75,.85,1));lamp((0,-5,-3.2),3,70,(1,.7,.85));lamp((1.5,3,4),2,250,(1,.9,1))
w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;N,L=w.node_tree.nodes,w.node_tree.links;g=N.new('ShaderNodeTexGradient');c=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,math.radians(90),0);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.05,.035,.08,1);r.color_ramp.elements[1].color=(.75,.78,.95,1);L.new(c.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],g.inputs[0]);L.new(g.outputs[0],r.inputs[0]);L.new(r.outputs[0],N['Background'].inputs[0]);N['Background'].inputs[1].default_value=.8
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=64 if PX>600 else 24;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.render.film_transparent=True;sc.view_settings.view_transform='Standard';sc.render.resolution_x=sc.render.resolution_y=PX;sc.render.image_settings.color_mode='RGBA'
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.location=(0,-9,.6);cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.sensor_width=36;cam.data.lens=18*cam.location.length/1.28
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
