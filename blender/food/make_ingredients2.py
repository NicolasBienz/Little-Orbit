"""The second lot of ingredients (what the farm grows and gives): one glb, a mesh each named after the item (12v4), about .5 high round the origin.
/tmp/bl/bin/python make_ingredients2.py -- out.glb [--shoot dir res [names]]   then node tools/pack_plain.mjs out.glb models/food/bits2.glb"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foodkit import *
from foodkit import _fin,_obj
G='Food'
def T(x,y,z=0,rot=(0,0,0),sc=1):return At((x,y,z),rot,sc)
def prof(P,n):return [tuple(q)[:2] for q in curve([(r,z,0) for r,z in P],n)]
def onto(r,z):
    """a place on the front of a bottle of radius r: x, z -> point just off the glass"""
    return lambda x,h,l=.004:(sin(x/r)*(r+l),-cos(x/r)*(r+l),z+h)
def label(r,z,w,h,col,edge=None,n=14):
    f=onto(r,z);o=grid(n,1,lambda u,v:f((u-.5)*w,(v-.5)*h),edge or col,G);
    g=onto(r,z);grid(n,1,lambda u,v:g((u-.5)*w*.93,(v-.5)*h*.88,.008),col,G);return g
def fpotato():
    def one(sz,s):
        o=blob((0,0,0),sz,0xc98f4c,G,.10,1.7,s,36,24);E=[V((cos(i*2.4+s),sin(i*2.4+s)*.9,sin(i*3.7+s)*.6)).normalized() for i in range(9)]
        def c(p):
            m=mix(mix(0xd9a25c,0xb67a3a,st(.35,.65,nz(p,5,s))),0x8f5a28,.55*st(.62,.74,nz(p,13,s)));d=V((p.x/sz[0],p.y/sz[1],p.z/sz[2])).normalized()
            for e in E:m=mix(m,0x6a3c18,st(.978,.990,d.dot(e)))
            return m
        paint(o,c,True)
    with T(-.13,.12,.10,(.1,-.35,.1)):one((.36,.25,.26),3)
    with T(.19,-.12,-.16,(0,.12,-.25)):one((.31,.23,.215),8)
def fstraw():
    def one(L=1):
        pr=[(sin(pi*min(1,t*1.02))**.8*(.30-.13*t)*1.12 if 0<t<1 else 0,.24-.60*t) for t in[i/16 for i in range(17)]][::-1]
        o=lathe(pr,0xe3262b,G,26,None,90);paint(o,lambda p:mix(mix(0xf0332f,0xbf1626,st(.05,-.36,p.z)),0xff9a7a,.55*st(.17,.25,p.z)))
        me=[(t,sin(pi*t*1.02)**.8*(.30-.13*t)*1.12) for t in(.20,.35,.50,.65,.80)]
        for k,(t,r) in enumerate(me):
            n=max(5,int(r*34))
            for i in range(n):
                a=TAU*(i+.5*(k%2))/n
                blob((cos(a)*r,sin(a)*r,.24-.60*t),(.012,.017,.024),0xffd86a,G,0,1,0,5,3,(0,-.25*(t-.2),a))
        for i in range(7):
            with T(0,0,.225,(0,-.12-.1*(i%2),i*TAU/7)):leaf(.25,.060,[0x4faa3a,0x3a9234][i%2],G,1.1,.2,n=6,m=4)
        strand([(0,0,.20),(.01,0,.31),(.06,0,.37)],.020,0x62ad45,G,5,6)
    with T(-.15,.06,.06,(.12,.22,0),1.12):one()
    with T(.24,-.12,-.17,(.35,-.55,.4),.86):one()
def fpepper():
    def w(a,r,z):
        k=1-.17*abs(sin(a*2+.5))**6*st(.02,.16,r);return (r*k,z-.05*st(.25,.05,r)*st(.0,.2,z)+.03*cos(a*4+1)*st(-.2,-.4,z)*st(.02,.2,r))
    pr=prof([(0,-.36),(.10,-.42),(.23,-.37),(.285,-.15),(.335,.08),(.32,.25),(.20,.33),(.09,.27),(0,.25)],26);pr[0]=(0,pr[0][1]);pr[-1]=(0,pr[-1][1])
    with T(0,0,-.03,(.05,.12,.2)):
        o=lathe(pr,0xd9221f,G,52,None,90,w);paint(o,lambda p:mix(mix(0xe42a20,0xa8121a,st(-.05,-.42,p.z)),0xff6a3a,.45*st(.55,.75,nz(p,3,2))))
        blob((0,0,.255),(.10,.10,.028),0x4f9a34,G,.05,3,1,12,6);strand([(0,0,.24),(.0,0,.36),(.05,.01,.45),(.13,.02,.50)],lambda u:.036+.018*st(.75,1,u),0x5fae3f,G,10,8)
def flettuce():
    R.seed(5)
    blob((0,.02,-.03),(.29,.27,.28),0xa9d85a,G,.06,3,1,18,12,fn=lambda p:mix(0xc9ea7c,0x86c344,nz(p,7)))
    def lf(a,tilt,L,W,c1,c2,s,r0):
        def f(u,v):
            q=v*2-1;w=W*sin(pi*(.10+.80*u))**.55;ang=q*w/ .34;rr=r0+.10*u*u+.035*sin(q*19+s+u*5)*st(.35,1,max(u,abs(q)));z=-.40+L*u-.10*q*q*u
            bend=tilt*u*u;return (cos(ang)*(rr+bend),sin(ang)*(rr+bend)*1.05,z+.02*sin(q*23+s)*st(.6,1,u))
        with T(0,0,0,(0,0,a)):
            o=grid(9,16,f,c1,G,solid=.018,split=80)
        def c(p):return mix(mix(0xeaf6c0,c1,st(-.38,-.05,p.z)),c2,.75*st(.02,.42,p.z)+.25*nz(p,12,s)*0)
        paint(o,c,True)
    for i in range(5):lf(i*TAU/5+.3,.02,.72,.44,0x9ed451,0x6fb83a,i,.25)
    for i in range(6):lf(i*TAU/6-1.57,.20,.70-.05*(i%2),.46,0x7cc742,0x3f9a30,i+9,.30)
    blob((0,0,-.40),(.12,.12,.06),0xf1f3d2,G,.05,2,1,12,7)
def fbanana():
    for i,(f,y) in enumerate(((-.34,.12),(-.02,.0),(.30,-.11))):
        P=[];c0=V((-.27,0,.36))
        for k in range(10):
            t=k/9;q=V((-.05*sin(t*pi)-.0,0,-.0));a=.35+f+1.15*t;P.append(None)
        x,z,a=-.27,.36,-1.72+f*.75
        P=[(x,y*.25,z)]
        for k in range(1,11):x+=cos(a)*.098;z+=sin(a)*.098;a+=.135;P.append((x,y*(.25+.95*min(1,k/4)),z))
        def cc(u,t,i=i):
            m=mix(0xffdc3a,0xf2b521,.5+.5*cos(t*2.5+1));m=mix(m,0x8a5a1c,.85*st(.71,.77,nz((u*17,t*1.3,i),1.5)));return mix(mix(0xb9cf4a,m,st(.03,.14,u)),0x4a3218,st(.955,.98,u))
        strand(P,lambda u:.092*(.30+.70*st(0,.22,u))*(1-.78*st(.84,1,u)),0xffd22e,G,34,10,fn=cc)
    strand([(-.30,0,.52),(-.285,0,.44),(-.265,0,.34)],lambda u:.055+.022*u,0x8d8a34,G,5,8,fn=lambda u,t:mix(0x5a4420,0xa9b642,st(0,.4,u)))
def fcocoa():
    def pod(u,v):
        a=u*TAU;t=v*pi;r=sin(t)**.72*(1-.22*st(.5,1,v))*(1+.07*cos(a*8));z=-cos(t);return (cos(a)*r*.205,sin(a)*r*.205,z*.43)
    with T(-.17,.13,.02,(0,.38,0)):
        o=grid(64,16,lambda u,v:pod(u,v),0xc4601f,G,closeu=True,split=80);weld(o);paint(o,lambda p:mix(mix(0xe08a2a,0xa8401c,st(-.3,.35,p.z)),0x7a2a16,.6*st(.95,.82,math.hypot(p.x,p.y)/(.205*max(.05,max(0,1-(p.z/.43)**2)**.36)))),True)
        strand([(0,0,.41),(.0,0,.50),(.03,0,.55)],.026,0x6b4a26,G,4,7)
    # an open half, with the white beans in a row
    with T(.17,-.15,-.10,(.0,.55,.25)):
        def h(u,v):
            a=u*TAU;x,z=cos(a),sin(a);q=v
            if q<=.4:k=sin(q/.4*pi/2);return (x*.19*k*(1-.12*z),.17*cos(q/.4*pi/2),z*.36*k)
            k=[1,.99,.86,.80,.55,0][round((q-.4)/.6*5)];y=[0,-.012,-.012,.035,.075,.085][round((q-.4)/.6*5)];return (x*.19*k*(1-.12*z),y,z*.36*k)
        n=10;o=grid(36,n,lambda u,v:h(1-u,v),0xb04a1e,G,closeu=True,split=50);weld(o);o.data.flip_normals()
        paint(o,lambda p:mix(0xc4571f,0x93391a,nz(p,6)) if p.y>-.004 and math.hypot(p.x/.19,p.z/.36)>.9 or p.y>.09 else mix(0xffeccb,0xe9b98a,st(.86,.99,math.hypot(p.x/.19,p.z/.36))),True)
        for k in range(5):
            for s in(-1,1):
                z=-.24+.12*k;w=.062*(1-(z/.36)**2*.5);o=blob((s*w,.005,z+.03*(s>0)),(.060,.055,.064),0xfff6ea,G,.05,2,None,10,7);paint(o,lambda p:mix(0xfffaf2,0xe6c4b4,st(.0,.05,p.y)),True)
    for x,z,a in((-.24,-.40,.3),(-.05,-.43,1.1),(-.36,-.33,2.0)):
        o=blob((x,-.20,z),(.085,.055,.055),0x6a3318,G,.05,2,None,12,8,(0,a*.4,a));paint(o,lambda p:mix(0x8a4a26,0x4f240f,nz(p,8)))
def fchoc():
    C,D=0x6a351b,0x4c2411
    with T(.0,.04,.03,(-.22,.16,.12)):
        nx,nz_=3,4;w,h=.60,.80
        mkit.box(w,.075,h,(0,.02,0),C,G,(0,0,0),.015)
        for i in range(nx):
            for j in range(nz_):
                if i==nx-1 and j==nz_-1:continue
                x=(-1+i)*w/nx;z=(-1.5+j)*h/nz_
                # each square: a bevelled pillow with a smaller step on top
                def sq(s,y0,y1,k):
                    vs=[(sx*s*w/nx/2,y0,sz*s*h/nz_/2) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))]+[(sx*s*k*w/nx/2,y1,sz*s*k*h/nz_/2) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))]
                    mesh([(a+x,b,c+z) for a,b,c in vs],[(4,5,6,7)]+[(a,(a+1)%4,4+(a+1)%4,4+a) for a in range(4)],0x7d4222,G,False)
                sq(.92,-.017,-.062,.74)
        # gold foil and paper sleeve round the bottom
        o=mkit.box(w+.045,.13,.27,(0,.0,-.31),0xc62f36,G,(0,0,0),.012);mkit.box(w+.05,.135,.03,(0,.0,-.215),0xffcf57,G,(0,0,0),.006);
        vs=[];n=22
        for i in range(n+1):
            x=(i/n-.5)*(w+.04);vs+=[(x,-.070,-.21),(x,-.082-.012*(i%2),-.13+.035*(i%2)*(.5+R.random()))]
        mesh(vs,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],0xffd970,G,False,solid=.012)
        with T(0,-.069,-.325,(pi/2,0,0)):
            for k in range(6):
                a=k*TAU/6;blob((cos(a)*.042,sin(a)*.042,0),(.030,.018,.006),0xfff0cf,G,0,1,0,8,4,(0,0,a))
            blob((0,0,.002),(.024,.024,.010),0xffcf57,G,0,1,0,10,5)
    # the corner square, broken off
    with T(.31,-.18,-.38,(.35,.25,.5)):
        mkit.box(.19,.17,.06,(0,0,0),C,G,(0,0,0),.014);mkit.box(.13,.115,.03,(0,0,.035),0x7d4222,G,(0,0,0),.014)
def fmilk():
    pr=prof([(0,-.5),(.19,-.5),(.235,-.47),(.24,-.30),(.24,-.02),(.225,.08),(.13,.22),(.105,.30),(.105,.36)],30);pr[0]=(0,-.5)
    o=lathe(pr+[(.125,.375),(.125,.41),(.10,.42),(0,.42)],0xffffff,G,40,None,60);paint(o,lambda p:mix(mix(0xffffff,0xdfeaf6,st(-.3,-.5,p.z)),0xb9dcf2,st(.17,.24,p.z)*.9))
    o=lathe([(.112,.40),(.128,.41),(.128,.455),(.11,.475),(0,.478)],0x3f7fd0,G,32);mkit.torus(.128,.012,(0,0,.408),0x2f62ab,G,(0,0,0),28,6)
    # a glint of glass down the side
    f=onto(.24,0)
    for x,h0,h1,w in((-.20,-.40,.02,.022),(-.155,-.10,.03,.014)):decal([f(x,h0+(h1-h0)*i/5,.004) for i in range(6)],w,0xf2fbff,G,0,lambda p:(p.x,p.y,0))
    # label: a cow's face
    g=label(.24,-.22,.34,.30,0x7cc4f0,0x2f62ab)
    def el(x,h,a,b,c,l):
        n=18;P=[g(x,h,l)]+[g(x+cos(TAU*i/n)*a,h+sin(TAU*i/n)*b,l) for i in range(n)];mesh(P,[(0,1+i,1+(i+1)%n) for i in range(n)],c,G)
    for s in(-1,1):el(s*.098,.048,.036,.021,0x2a2430,.010);el(s*.052,.098,.013,.026,0xf2dca8,.010)
    el(0,.015,.072,.088,0xffffff,.012);el(-.036,.050,.030,.040,0x2a2430,.014);el(0,-.052,.066,.042,0xffb3b8,.015)
    for s in(-1,1):el(s*.026,-.050,.009,.012,0x9a4a58,.018);el(s*.030,.030,.011,.016,0x14112b if s>0 else 0xffffff,.018)
def fbutter():
    # a block in opened paper, a pat cut off the front
    Y=lambda p:mix(mix(0xffe27a,0xffd152,nz(p,4)),0xfff2b0,.6*st(.10,.16,p.z))
    with T(-.03,.03,-.06,(0,0,.32)):
        o=mkit.box(.60,.34,.30,(.06,0,.03),0xffdc6a,G,(0,0,0),.030);paint(o,Y)
        for k,x in enumerate((-.29,-.355)):
            with T(x,-.0,.02-.018*k,(0,-.10-.34*k,0)):o=mkit.box(.040,.335,.285,(0,0,0),0xffe07a,G,(0,0,0),.012);paint(o,Y,True)
        # paper: a sleeve folded back
        def pp(u,v):
            x=.06+u*.34;a=v*TAU;y=math.copysign(abs(cos(a))**.25,cos(a))*.190;z=math.copysign(abs(sin(a))**.25,sin(a))*.170+.03;e=st(.25,0,u);return (x-.03*sin(a*6)*e,y*(1+.10*e),z*(1+.10*e)+.012*sin(a*7)*e)
        o=grid(8,40,pp,0xfff6e4,G,closev=True,solid=.014);paint(o,lambda p:0x5aa6d8 if .20<p.x<.235 or .255<p.x<.27 else 0xfff8ea,True)
        o=mkit.box(.03,.37,.33,(.405,0,.03),0xfff2dc,G,(0,0,0),.01);mesh([(.424,-.17,.18),(.424,.17,.18),(.424,0,.03)],[(0,2,1)],0xeedcc0,G,False);mesh([(.424,-.17,-.12),(.424,.17,-.12),(.424,0,.03)],[(0,1,2)],0xeedcc0,G,False)
    # a wooden board
    o=lathe([(0,-.31),(.50,-.31),(.52,-.29),(.52,-.26),(.50,-.24),(0,-.24)],0xb87a45,G,48);paint(o,lambda p:mix(mix(0xd0935a,0xa5683a,st(.35,.65,nz((p.x*1.2,p.y*8,p.z),1.3,4))),0x74431f,.6*st(.62,.78,nz((p.x*.8,p.y*13,p.z),1.6,8))))
    strand([(-.22,-.34,-.215),(-.12,-.30,-.18),(-.02,-.34,-.215),(.06,-.30,-.18),(.14,-.35,-.205)],lambda u:.045*(1-.5*abs(2*u-1)),0xffe588,G,18,8,flat=.45)
def fhoney():
    pr=prof([(0,-.46),(.20,-.46),(.30,-.40),(.345,-.22),(.345,-.02),(.30,.14),(.255,.19)],24);pr[0]=(0,-.46)
    o=lathe(pr+[(.262,.20),(.262,.215),(0,.215)],0xf6a81c,G,44,None,60);paint(o,lambda p:mix(mix(0xffbe2e,0xe0850f,st(.0,-.45,p.z)),0xffe07a,.8*st(.62,.78,nz(p,5,2))))
    # cloth cap, tied with string
    def cl(u,v):
        a=u*TAU;P=[(0,.30),(.14,.30),(.25,.275),(.285,.235),(.275,.19),(.31,.13),(.37,.085)];r,z=P[round(v*6)];e=st(.8,1,v);return (cos(a)*r*(1+.09*sin(a*11)*e),sin(a)*r*(1+.09*sin(a*11)*e),z+.018*sin(a*11+1)*e)
    o=grid(66,6,cl,0xfff2dc,G,closeu=True,split=80);weld(o);o.data.flip_normals()
    paint(o,lambda p:[0xffffff,0xf08a7e,0xd63d3a][(sin(p.x*36)>0)+(sin(p.y*36)>0)],True);mkit.torus(.283,.018,(0,0,.185),0xb5834a,G,(0,0,0),36,6)
    g=label(.352,-.13,.42,.30,0xfff4d8,0xd98a1f)
    def el(x,h,a,b,c,l,rot=0):
        n=16;P=[g(x,h,l)]
        for i in range(n):u,v=cos(TAU*i/n)*a,sin(TAU*i/n)*b;P.append(g(x+u*cos(rot)-v*sin(rot),h+u*sin(rot)+v*cos(rot),l))
        mesh(P,[(0,1+i,1+(i+1)%n) for i in range(n)],c,G)
    for s in(-1,1):el(.0+s*.040,.075,.030,.052,0xbfe4f4,.010,-s*.6)
    el(0,-.005,.098,.066,0xffc62e,.012)
    for x,b in((-.035,.060),(.008,.065),(.050,.055)):el(x,-.005,.0115,b,0x2a1c14,.015)
    el(-.075,.012,.012,.014,0x2a1c14,.017);strand([g(-.085,.045,.012),g(-.105,.085,.014),g(-.13,.088,.014)],.006,0x2a1c14,G,5,4)
    # a run of honey
    f=onto(.350,0)
    for x,L in((-.27,.20),(.30,.13)):strand([f(x,.10,.0),f(x,.02-L*.3,.006),f(x,.0-L,.004)],lambda u:.024+.014*st(.6,.95,u)*st(1.05,.97,u),0xffcf45,G,9,7)
    # the dipper leaning on it
    with T(.38,-.24,-.12,(.18,.42,0)):
        strand([(0,0,-.10),(0,0,.52)],.022,0xc98a4c,G,3,8)
        for k in range(5):o=lathe([(0,-.022),(.05,-.022),(.092-.012*abs(k-2),-.006),(.092-.012*abs(k-2),.006),(.05,.022),(0,.022)],0xd99a58,G,20);put(o,(0,0,-.30+.052*k))
        blob((0,0,-.20),(.058,.058,.15),0xffb42a,G,.03,2,1,12,9);strand([(0,0,-.3),(-.01,0,-.36)],.03,0xffb42a,G,3,7)
def fcarrot():
    def one(L,s):
        def c(u,t):return mix(mix(0xff8a2a,0xe8651a,.5+.5*sin(t*2+s)),0xb84a10,.8*st(.92,1.0,sin(u*46+s*3+1.2*sin(t*1+s*u*9))))
        strand([(0,0,.18),(.012,0,.02),(-.008,0,-.22),(.02,0,-.22-L*.5),(.03,0,-.28-L*.62)],lambda u:(.125*(1-u)**.62+.008)*(.80+.20*st(0,.05,u))*(1+.02*sin(u*46+s*3)),0xff8428,G,34,14,fn=c)
        blob((0,0,.175),(.072,.072,.03),0x8aa83c,G,.05,2,1,12,6)
        for i in range(6):
            a=i*TAU/6+s;H=.32+.07*(i%3);k=.10+.05*(i%2);P=[(0,0,.18),(cos(a)*k*.4,sin(a)*k*.4,.18+H*.5),(cos(a)*k*1.5,sin(a)*k*1.5,.18+H)];strand(P,.014,0x6fb848,G,6,5)
            for q in(.45,.65,.85,1.0):
                p=V(P[0]).lerp(V(P[2]),q)+V((0,0,.02))
                for sg in(-1,0,1):
                    if q<1 and sg==0:continue
                    blob(p+V((sg*.035,0,.02)),(.040,.015,.024),[0x4fa53a,0x63b944][(i+int(q*10))%2],G,.15,2,None,6,4,(0,-sg*.7-(sg==0)*1.4,a))
    with T(-.12,.08,.02,(0,.26,0)):one(.36,1)
    with T(.14,-.08,-.02,(0,-.22,0),.96):one(.34,2.3)
def fpumpkin():
    def w(a,r,z):k=abs(sin(a*5));return (r*(1-.13*(1-k)**2.2*st(.0,.2,r)),z-.10*st(.22,.0,r)*(z>0)+.05*st(.2,0,r)*(z<0))
    pr=[(sin(t)*.47,-cos(t)*.355) for t in[pi*i/20 for i in range(21)]];pr[0]=(0,pr[0][1]);pr[-1]=(0,pr[-1][1])
    with T(0,0,-.09,(.10,-.06,.15)):
        o=lathe(pr,0xf07f1e,G,90,None,90,w);paint(o,lambda p:(lambda k:mix(mix(0xffa02e,0xf0761a,st(.25,-.3,p.z)),0xb94a12,.75*(1-k)**2))(abs(sin(math.atan2(p.y,p.x)*5))))
        strand([(0,0,.24),(.0,0,.38),(.04,-.01,.47),(.12,-.02,.54)],lambda u:.075-.030*st(0,.35,u)+.014*st(.85,1,u),0x7c9a3c,G,12,10,fn=lambda u,t:mix(0x8fae48,0x54702a,.5+.5*cos(t*5)))
        with T(.05,-.06,.36,(.10,.0,-.55)):leaf(.40,.17,0x58a63c,G,.95,.25,teeth=.10,n=12,m=8)
        P=[(.03,.02,.33)]+[(-.14-.030*i+.05*cos(i*1.5),-.12-.02*i+.05*sin(i*1.5),.355-.014*i) for i in range(9)];strand(P,.011,0x7cb848,G,34,5)
def fapple():
    def one(c1,c2,s):
        def w(a,r,z):return (r*(1+.03*cos(a*5)*st(0,-.35,z)),z+.02*cos(a*5)*st(-.25,-.35,z))
        pr=[(sin(t)*(.37-.05*st(.4,-1,-cos(t))*0-.055*(cos(t)*.5+.5)),-cos(t)*.335-.12*st(.42,.0,sin(t))*(-cos(t)>0)*1+.05*st(.35,0,sin(t))*(cos(t)>0)) for t in[pi*i/24 for i in range(25)]];pr[0]=(0,pr[0][1]);pr[-1]=(0,pr[-1][1])
        o=lathe(pr,c1,G,44,None,90,w);paint(o,lambda p:mix(mix(mix(c1,c2,.55*st(.3,.7,nz((math.atan2(p.y,p.x)*3,p.z*1.2,s),1.6))),0x9a1420,.5*st(-.1,-.35,p.z)),0xf6d860,.85*st(.17,.05,math.hypot(p.x,p.y))*(p.z>0)))
        strand([(0,0,.19),(.01,0,.32),(.05,.0,.42)],lambda u:.018+.012*u,0x6b4326,G,6,7)
        with T(.015,0,.30,(.2,-.45,.1)):leaf(.27,.085,0x55ab3c,G,.6,.3,n=10,m=6)
    with T(-.15,.12,.02,(.05,-.10,.3)):one(0xe0282b,0xf6603a,1)
    with T(.23,-.17,-.13,(.12,.16,0),.74):one(0xd82230,0xf77a3a,4)
def foil():
    pr=prof([(0,-.5),(.17,-.5),(.205,-.47),(.21,-.30),(.21,-.04),(.19,.06),(.095,.19),(.065,.27),(.062,.34)],30);pr[0]=(0,-.5)
    o=lathe(pr,0xf6b91f,G,40,None,60);paint(o,lambda p:mix(mix(mix(0xffd23a,0xe89a12,st(-.1,-.5,p.z)),0xffe98a,.8*st(.62,.75,nz(p,4,3))),0xd9efe0,st(.13,.18,p.z)))
    lathe([(.064,.32),(.078,.33),(.078,.36),(.060,.37),(.06,.372),(0,.372)],0xcfe8dc,G,24);o=lathe([(.050,.36),(.062,.47),(.055,.49),(0,.495)],0xc08a55,G,20);paint(o,lambda p:mix(0xcf9a62,0x96622f,st(.4,.7,nz(p,22))))
    f=onto(.21,0);decal([f(-.215,-.42+.36*i/6,.004) for i in range(7)],.022,0xfff6cf,G,0,lambda p:(p.x,p.y,0))
    g=label(.21,-.24,.33,.34,0xfffaf0,0x4f9a3a)
    def el(x,h,a,b,c,l,rot=0):
        n=14;P=[g(x,h,l)]
        for i in range(n):u,v=cos(TAU*i/n)*a,sin(TAU*i/n)*b;P.append(g(x+u*cos(rot)-v*sin(rot),h+u*sin(rot)+v*cos(rot),l))
        mesh(P,[(0,1+i,1+(i+1)%n) for i in range(n)],c,G)
    for k in range(12):a=k*TAU/12;el(cos(a)*.082,.02+sin(a)*.082,.044,.019,0xffb81c if k%2 else 0xffd034,.010+.002*(k%2),a)
    el(0,.02,.058,.058,0x6b3a1a,.016)
    for i in range(12):a=i*2.4;r=.046*((i+.5)/12)**.5;el(cos(a)*r,.02+sin(a)*r,.0065,.0065,0xb5743a,.019)
    for s in(-1,1):el(s*.060,-.120,.052,.018,0x5aa83f,.012,s*.35)
def fturkey():
    # ready for the oven: plump, pale, trussed with string, on a tray
    sk=lambda p:mix(mix(0xffd9bd,0xf2b593,st(.35,.7,nz(p,3.5,2))),0xe89a7c,.55*st(.62,.76,nz(p,16,6)))
    with T(0,.02,.0,(0,0,-.35)):
        def bd(u,v):
            a=u*TAU;t=v*pi;x=-cos(t);r=sin(t)**.75;br=1+.16*st(.2,1,sin(a))*st(-.7,.3,x)-.05*st(.93,1,sin(a))*st(-.5,.2,x);return (x*.40,cos(a)*r*.27*(1+.10*x),sin(a)*r*.245*br*(1+.12*x))
        o=grid(44,26,bd,0xf9cbab,G,closeu=True,split=90);weld(o);paint(o,sk)
        for s in(-1,1):
            # legs folded back, their ends tied together
            o=blob((-.20,s*.215,.0),(.21,.115,.135),0xf9cbab,G,.03,2,3+s,20,14,(0,-.42,s*.22));paint(o,sk)
            strand([(-.30,s*.18,.06),(-.42,s*.10,.115),(-.50,s*.055,.135)],lambda u:.062-.026*st(0,.7,u)+.012*st(.8,1,u),0xf6c3a2,G,8,9);blob((-.52,s*.055,.142),(.038,.034,.034),0xfff2e0,G,.08,3,None,10,7)
            o=blob((.15,s*.265,.03),(.155,.055,.080),0xf9cbab,G,.03,2,5+s,16,11,(0,.28,-s*.12));paint(o,sk);strand([(.03,s*.29,.07),(.12,s*.31,-.06),(.24,s*.28,-.10)],.036,0xf4bb98,G,8,7)
        tw=0xe2503c
        P=[(-.455+.0*i,cos(TAU*i/16)*.105,.125+sin(TAU*i/16)*.055) for i in range(17)];strand(P,.014,tw,G,32,5)
        for s in(-1,1):strand([(-.46,0,.18),(-.50,s*.07,.25),(-.47,s*.12,.20),(-.46,.01*s,.175)],.013,tw,G,14,5);strand([(-.46,0,.18),(-.52,s*.05,.09),(-.54,s*.07,.02)],.012,tw,G,6,5)
        for x in(.0,.20):
            P=[]
            for i in range(25):
                a=TAU*i/24;t=math.acos(-x/.40);r=sin(t)**.75;br=1+.16*st(.2,1,sin(a))*st(-.7,.3,x);P.append((x,cos(a)*(r*.27*(1+.1*x)+.006),sin(a)*(r*.245*br*(1+.12*x)+.006)))
            strand(P,.013,tw,G,48,5)
        blob((.41,0,.05),(.06,.09,.07),0xf2b593,G,.06,3,2,14,9)
    pr=[(0,-.27),(.50,-.27),(.55,-.22),(.60,-.155),(.625,-.15),(.625,-.165),(.60,-.18),(.565,-.215),(.50,-.24),(0,-.24)][::1]
    o=lathe([(0,-.28),(.50,-.28),(.55,-.235),(.595,-.17),(.62,-.165),(.62,-.145),(.59,-.145),(.54,-.205),(.49,-.24),(0,-.24)],0x5f7fa6,G,56,None,48,lambda a,r,z:(r,z));put(o,(0,.02,0));
    for q in[o]:
        for v in q.data.vertices:v.co.y*=.74
    paint(o,lambda p:0xf2f6fb if p.z>-.15 else 0x6f93bd)
ALL={k:v for k,v in list(globals().items()) if callable(v) and k in 'fpotato fstraw fpepper flettuce fbanana fcocoa fchoc fmilk fbutter fhoney fcarrot fpumpkin fapple foil fturkey'.split()}
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:];reset();want=A[4].split(',') if len(A)>4 else list(ALL)
    for n in want:
        R.seed(len(n)*7+ord(n[1]));ALL[n]();GROUPS[n]=GROUPS.pop('Food')
    finish()
    for o in bpy.context.scene.objects:
        if o.type=='MESH':print('TRIS',o.name,sum(len(p.vertices)-2 for p in o.data.polygons))
    export(A[0])
    if len(A)>1:
        for n in want:shoot(os.path.join(A[2],'ic_'+n+'.png'),int(A[3]),20,-18,.020,samples=40,names=[n])
