"""The purple monster's animations: /tmp/bl/bin/python animate.py -- out.glb [out.blend]
From monster_stinger.blend (make_stinger.py). Adds a hinged lower jaw (bone 'Jaw' under the head, the lower teeth and lip
weighted to it), then makes seven actions, all at 30 fps:

  Idle      3 s loop   breathing, the head looking round, slow tail sway with a twitch of the stinger, a toe tap, panting jaw
  Walk      1 s loop   tripod gait (front-left, middle-right, hind-left against the other three), in place: the feet slide
                       back .14 per step, so move the model forward (-x in Blender, -X in glTF) at .25 model units a second
  Sting     1.4 s      tail cocks back, whips forward over the head, stabs, shudders, recovers
  Bite      1.2 s      rears back with the jaw wide open, lunges, snaps shut with a head shake, recovers
  Jump      1.6 s      crouch, leap forward 0.9 units (root motion on tripo::Root), front claws reaching, hind legs trailing,
                       tail streaming back, landing that absorbs the fall
  JumpBite  1.6 s      the same leap with a bite at the top of the arc (for jumping into an attack)
  Crawl     1.6 s loop for walls and ceilings: pressed flat, legs splayed wide, slow wave gait (one leg at a time), low tail.
                       The game turns the model so its belly faces the surface (upside down on a ceiling); speed .1 units a second

Legs are driven by IK to foot targets (so feet stay planted while the body moves), body/spine/head/jaw/tail by rotations,
then everything is baked to plain bone keys and the IK removed: the export is an ordinary skinned glTF with one animation
per action. The monster faces -x (Blender) and is about 1 unit long."""
import bpy,sys,os,math
from mathutils import Vector,Quaternion,Matrix
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT=argv[0] if argv else '/tmp/monster_anim.glb';BLEND=argv[1] if len(argv)>1 else None
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE,'monster_stinger.blend'))
sc=bpy.context.scene;sc.render.fps=30
ob=bpy.data.objects['PurpleMonster'];arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];arm.name='MonsterRig'
# ---------------- the jaw ----------------
HINGE=Vector((-.365,0,.335));JTIP=Vector((-.5,0,.285))
bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='EDIT')
b=arm.data.edit_bones.new('Jaw');b.head=HINGE;b.tail=JTIP;b.parent=arm.data.edit_bones['tripo::Spine_4']
bpy.ops.object.mode_set(mode='OBJECT')
jg=ob.vertex_groups.new(name='Jaw');sp=ob.vertex_groups['tripo::Spine_4'].index
def ss(a,b,x):t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
for v in ob.data.vertices:
    p=v.co
    if p.x>-.3 or not any(g.group==sp and g.weight>.2 for g in v.groups):continue
    zc=.333+(p.x+.52)*.03
    w=ss(-.33,-.40,p.x)*ss(zc+.006,zc-.006,p.z)
    if w<.01:continue
    for g in list(v.groups):ob.vertex_groups[g.group].add([v.index],g.weight*(1-w),'REPLACE')
    jg.add([v.index],w,'REPLACE')
# ---------------- rig helpers ----------------
P=arm.pose.bones;B=arm.data.bones
for pb in P:pb.rotation_mode='QUATERNION'
LIMBS={'FR':('bone_8',3),'FL':('tripo::0_Left_Limb_2',3),'MR':('tripo::0_Right_Limb_2',3),'ML':('tripo::1_Left_Limb_4',5),
       'HR':('tripo::1_Right_Limb_3',4),'HL':('2_Left_Limb_3',4)}
SIDE={'FR':1,'MR':1,'HR':1,'FL':-1,'ML':-1,'HL':-1}
REST={k:B[b].tail_local.copy() for k,(b,_) in LIMBS.items()}
TGT={}
for k,(bn,ch) in LIMBS.items():
    e=bpy.data.objects.new('IK_'+k,None);sc.collection.objects.link(e);e.location=REST[k];TGT[k]=e
    c=P[bn].constraints.new('IK');c.target=e;c.chain_count=ch;c.use_tail=True;c.iterations=200
SPINE=['tripo::Spine_0','tripo::Spine_1','tripo::Spine_2','tripo::Spine_3']
HEAD='tripo::Spine_4'
TAIL=['Tail_0','Tail_1','Tail_2','Tail_3','Tail_4','Telson','Aculeus']
ROOT='tripo::Root'
def qarm(bn,pitch=0.,yaw=0.,roll=0.):
    """a rotation given in armature space (pitch about +y, yaw about +z, roll about +x) as the bone's local quaternion"""
    M=B[bn].matrix_local.to_3x3().inverted()
    q=Quaternion(M@Vector((0,0,1)),yaw)@Quaternion(M@Vector((0,1,0)),pitch)@Quaternion(M@Vector((1,0,0)),roll)
    return q
def larm(bn,v):return B[bn].matrix_local.to_3x3().inverted()@v
FPS=30
def ease(t):t=min(1,max(0,t));return t*t*(3-2*t)
def env(t,a,b,c,d):
    """0 before a, rises to 1 by b, holds, falls back to 0 between c and d"""
    return ease((t-a)/(b-a)) if t<b else (1 if t<c else 1-ease((t-c)/(d-c)))
def keys(t0,*pts):
    """piecewise smooth interpolation through (time, value) points"""
    if t0<=pts[0][0]:return pts[0][1]
    for (ta,va),(tb,vb) in zip(pts,pts[1:]):
        if t0<=tb:return va+(vb-va)*ease((t0-ta)/(tb-ta))
    return pts[-1][1]
# ---------------- one frame's pose ----------------
class Pose:
    def __init__(s):
        s.root=Vector();s.rootq=(0.,0.,0.);s.spine=[(0.,0.,0.)]*4;s.head=(0.,0.,0.);s.jaw=0.
        s.tail=[(0.,0.)]*7;s.feet={k:REST[k].copy() for k in LIMBS}
def apply(p,f):
    P[ROOT].location=larm(ROOT,p.root);P[ROOT].rotation_quaternion=qarm(ROOT,*p.rootq)
    for bn,(pi,ya,ro) in zip(SPINE,p.spine):P[bn].rotation_quaternion=qarm(bn,pi,ya,ro)
    P[HEAD].rotation_quaternion=qarm(HEAD,*p.head)
    P['Jaw'].rotation_quaternion=qarm('Jaw',-p.jaw)
    for bn,(pi,ya) in zip(TAIL,p.tail):P[bn].rotation_quaternion=qarm(bn,pi,ya)
    for bn in [ROOT]+SPINE+[HEAD,'Jaw']+TAIL:
        P[bn].keyframe_insert('rotation_quaternion',frame=f)
    P[ROOT].keyframe_insert('location',frame=f)
    for k,e in TGT.items():e.location=p.feet[k];e.keyframe_insert('location',frame=f)
# ---------------- gaits ----------------
def gait(p,k,ph,duty,S,h,spread=0.,lift_out=0.):
    """foot k at gait phase ph (0..1): stance slides the foot from front (-S/2) to back (+S/2), swing returns it in the air"""
    ph%=1
    if ph<duty:u=ph/duty;dx=-S/2+S*u;dz=0.
    else:u=(ph-duty)/(1-duty);e=ease(u);dx=S/2-S*e;dz=h*math.sin(math.pi*u)**.8
    p.feet[k]=REST[k]+Vector((dx,SIDE[k]*(spread+lift_out*dz),dz))
def idle(t,T):
    p=Pose();w=2*math.pi/T
    br=math.sin(w*t*3)   # breathing, 3 breaths a loop
    p.root=Vector((0,0,.004*br));p.rootq=(.01*br,.015*math.sin(w*t),.01*math.sin(w*t+1))
    p.spine=[(.012*br,.02*math.sin(w*t-i*.5),0.) for i in range(4)]
    look=.22*math.sin(w*t)+.08*math.sin(w*t*2+1)
    p.head=(-.04+.05*math.sin(w*t*2+.5),look,.06*math.sin(w*t+2))
    p.jaw=.06+.05*max(0,math.sin(w*t*3+.4))
    tw=env(t%T,.62*T,.66*T,.7*T,.76*T)   # a twitch of the stinger
    p.tail=[(.03*math.sin(w*t-i*.6)+(-.18*tw if i>=5 else 0),.05*math.sin(w*t-i*.45)) for i in range(7)]
    # a toe tap: the middle-right foot lifts and sets down again
    tap=env(t%T,.3*T,.36*T,.38*T,.45*T);p.feet['MR']=REST['MR']+Vector((-.015*tap,0,.035*tap))
    return p
def walk(t,T):
    p=Pose();ph=t/T;w=2*math.pi
    for k,o in(('FL',0),('MR',0),('HL',0),('FR',.5),('ML',.5),('HR',.5)):gait(p,k,ph+o,.55,.14,.055)
    p.root=Vector((0,0,.012*math.cos(2*w*ph)+.006));p.rootq=(.02*math.cos(2*w*ph),.035*math.sin(w*ph),.035*math.sin(w*ph+.5))
    p.spine=[(.01*math.sin(2*w*ph-i*.5),.05*math.sin(w*ph-i*.7),0.) for i in range(4)]
    p.head=(-.03*math.cos(2*w*ph),-.09*math.sin(w*ph-2.4),.04*math.sin(w*ph))
    p.jaw=.04
    p.tail=[(.03*math.cos(2*w*ph-i*.7),.07*math.sin(w*ph-1.2-i*.5)) for i in range(7)]
    return p
def crawl(t,T):
    p=Pose();ph=t/T;w=2*math.pi
    order=['HL','ML','FL','HR','MR','FR']
    for i,k in enumerate(order):gait(p,k,ph+i/6,.78,.12,.04,spread=.1,lift_out=.4)
    for k in LIMBS:
        if k.startswith('F'):p.feet[k]+=Vector((-.03,SIDE[k]*.02,0))
    p.root=Vector((0,0,-.1+.004*math.sin(3*w*ph)));p.rootq=(-.03,.025*math.sin(w*ph),.02*math.sin(w*ph+1))
    p.spine=[(.02,.06*math.sin(w*ph-i*.8),0.) for i in range(4)]
    p.head=(.06,-.12*math.sin(w*ph-3.2),.05*math.sin(w*ph+.5))
    p.jaw=.03
    p.tail=[(.12 if i<2 else .06,.05*math.sin(w*ph-1-i*.5)) for i in range(7)]   # lower and flatter
    return p
def sting(t,T):
    p=Pose()
    cock=keys(t,(0,0),(.4,1),(.47,1),(.55,0),(1.4,0))       # tail cocked back
    strike=keys(t,(0,0),(.42,0),(.55,1),(.78,1),(1.25,0),(1.4,0))
    shud=math.sin(t*70)*env(t,.55,.58,.7,.8)*.06
    p.root=Vector((.03*cock-.05*strike,0,-.02*cock-.015*strike));p.rootq=(.05*cock-.06*strike,0,0)
    p.spine=[(.03*cock-.04*strike,0.,0.) for i in range(4)]
    p.head=(-.06*cock+.1*strike,.0,0.);p.jaw=.05+.15*strike
    back=[.3,.18,.16,.14,.12,.35,.1];fwd=[-.85,-.2,.3,.42,.42,-.1,-.3]   # strike: the base whips forward, the curl opens out, the needle aims down
    p.tail=[(back[i]*cock+fwd[i]*strike+shud*(i>=4),.04*math.sin(t*9)*cock) for i in range(7)]
    return p
def bite(t,T,head_only=False):
    p=Pose()
    rear=keys(t,(0,0),(.33,1),(.4,0),(1.2,0));lunge=keys(t,(0,0),(.33,0),(.45,1),(.72,1),(1.1,0),(1.2,0))
    jaw=keys(t,(0,0),(.3,.75),(.45,.8),(.5,-.03),(.56,0),(1.2,0))
    shake=math.sin(t*34)*env(t,.5,.53,.64,.75)
    if not head_only:
        p.root=Vector((.05*rear-.1*lunge,0,.02*rear-.005*lunge));p.rootq=(.1*rear-.03*lunge,0,.04*shake)
        p.spine=[(.05*rear-.015*lunge,.0,0.) for i in range(4)]
        for k in('FL','FR'):p.feet[k]=REST[k]+Vector((-.07*lunge,0,.05*math.sin(math.pi*min(1,lunge*1.2))*(1-lunge)))
    p.head=(.16*rear+.03*lunge,.12*shake,.1*shake);p.jaw=jaw
    p.tail=[(.06*rear-.04*lunge,.03*shake) for i in range(7)]
    return p,(rear,lunge,jaw,shake)
D=.9;JH=.35
def jump(t,T,with_bite=False):
    p=Pose()
    crouch=keys(t,(0,0),(.36,1),(.5,0),(1.6,0))
    land=keys(t,(0,0),(1.08,0),(1.18,1),(1.6,0))
    t0,t1=.5,1.12;air=0<=(t-t0)<=(t1-t0)
    u=min(1,max(0,(t-t0)/(t1-t0)))
    x=-D*(u if t>t0 else 0) if t<=t1 else -D
    z=JH*4*u*(1-u) if air else 0
    lift=keys(t,(0,0),(.4,0),(.5,.06),(.55,0))   # the push off
    p.root=Vector((x+.03*crouch,0,z-.07*crouch-.06*land+lift));p.rootq=(.14*crouch-.25*(u-.5)*2*(1 if air else 0)*.6-.05*land,0,0)
    p.spine=[(.04*crouch+(.06*math.sin(math.pi*u) if air else 0),0.,0.) for i in range(4)]
    p.head=(-.1*crouch+(.1*u if air else 0),0.,0.);p.jaw=.04+.2*(1 if air else 0)*math.sin(math.pi*u)
    trail=math.sin(math.pi*u) if air else 0
    p.tail=[(.18*trail+.06*crouch-.05*land,0.) for i in range(7)]
    # feet: planted before take-off and after landing (at the new place); in the air they reach and tuck
    for k in LIMBS:
        if t<t0+.02:p.feet[k]=REST[k].copy()
        elif t>t1:p.feet[k]=REST[k]+Vector((-D,0,0))
        else:
            front=k.startswith('F');hind=k.startswith('H')
            reach=Vector((-.16,SIDE[k]*.04,.05)) if front else Vector((.12,0,.03)) if hind else Vector((.03,SIDE[k]*.03,.06))
            settle=Vector((0,0,-.03))*u
            base=REST[k]+Vector((x,0,z+lift))
            p.feet[k]=base+reach*math.sin(math.pi*min(1,u*1.15))+settle
    if with_bite:
        # a bite at the top of the arc: jaw wide by u .35, lunge and snap at u .6
        bu=u if air else (1 if t>t1 else 0)
        op=keys(bu,(0,0),(.35,.85),(.55,.9),(.62,-.03),(.7,0),(1,0)) if air else 0
        ln=keys(bu,(0,0),(.4,0),(.6,1),(.8,.6),(1,0)) if air else 0
        p.jaw=op;hp,hy,hr=p.head;p.head=(hp-.25*ln+.15*op*(1-ln),hy,hr)
        p.spine=[(s[0]-.06*ln,s[1],s[2]) for s in p.spine]
        for k in('FL','FR'):
            if air:p.feet[k]=p.feet[k]+Vector((-.06*ln,0,.04*ln))
    return p
ACTIONS=[('Idle',3.,idle,True),('Walk',1.,walk,True),('Crawl',1.6,crawl,True),('Sting',1.4,sting,False),
         ('Bite',1.2,lambda t,T:bite(t,T)[0],False),('Jump',1.6,jump,False),('JumpBite',1.6,lambda t,T:jump(t,T,True),False)]
only=os.environ.get('ONLY')
made=[]
for name,T,fn,loop in ACTIONS:
    if only and name not in only.split(','):continue
    N=int(round(T*FPS))
    arm.animation_data_create();arm.animation_data.action=None
    for e in TGT.values():e.animation_data_clear()
    act=bpy.data.actions.new(name+'_src');arm.animation_data.action=act
    for f in range(N+1):
        apply(fn(f/FPS if not loop else (f%N)/FPS,T),f+1)
    sc.frame_start=1;sc.frame_end=N+1
    bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.select_all(action='SELECT')
    bpy.ops.nla.bake(frame_start=1,frame_end=N+1,only_selected=False,visual_keying=True,clear_constraints=False,use_current_action=False,bake_types={'POSE'})
    bpy.ops.object.mode_set(mode='OBJECT')
    baked=arm.animation_data.action;baked.name=name;baked.use_fake_user=True
    tr=arm.animation_data.nla_tracks.new();tr.name=name;st=tr.strips.new(name,1,baked)
    bpy.data.actions.remove(act);made.append(name)
    print('made',name,N+1,'frames')
# drop the IK and its targets: the actions hold plain bone keys now
for k,(bn,_) in LIMBS.items():
    for c in list(P[bn].constraints):P[bn].constraints.remove(c)
for e in TGT.values():bpy.data.objects.remove(e)
arm.animation_data.action=None
for pb in P:pb.location=(0,0,0);pb.rotation_quaternion=(1,0,0,0)
if BLEND:bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_skins=True,export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True)
print('wrote',OUT,made)
