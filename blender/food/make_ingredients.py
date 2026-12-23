"""The ingredients: one glb, a mesh each named after the item (12v4), about .5 high round the origin.
/tmp/bl/bin/python make_ingredients.py -- out.glb [--shoot dir res [names]]"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foodkit import *
from foodkit import _fin,_obj
G='Food'
def T(x,y,z=0,rot=(0,0,0),sc=1):return At((x,y,z),rot,sc)
def fwheat():
    for i in range(7):
        a=(i-3)*.17;x=sin(a);P=[(-.10*x,0,-.5),(.02*x,0,-.1),(x*.42,.02*(i%3-1),.30-.10*abs(a))];strand(P,.013,0xd9a83a,G,8,5)
        e=V(P[-1]);d=V((sin(a*1.5),0,cos(a*1.5)))
        for k in range(6):
            for s in(-1,1):
                q=e+d*(k*.062-.05)+V((d.z,0,-d.x))*s*.034;blob(q,(.026,.022,.05),0xf2c655 if k%2 else 0xe6b13f,G,0,1,0,7,5,(0,a*1.5+s*.42,0))
        strand([e+d*.33,e+d*.50],.005,0xf6d77c,G,2,3)
    mkit.torus(.075,.022,(0,0,-.17),0xc23b2e,G,(0,0,0),18,6)
def fflour():
    c=lambda p:mix(mix(0xf6e7c8,0xe0c795,st(.4,.8,nz(p,3))),0xc9a86e,st(.12,.0,p.z+.5)*.6)
    pr=[(0,-.5),(.26,-.5),(.325,-.45),(.35,-.25),(.33,.0),(.30,.13),(.24,.20),(.27,.25),(.33,.33),(.30,.34),(.235,.27),(0,.24)]
    paint(lathe(pr,0xf6e7c8,G,40,None,60,lambda a,r,z:(r*(1+.05*sin(a*9)*st(.05,.25,z)+.03*sin(a*2)),z+.02*sin(a*5)*st(.2,.3,z))),c)
    mkit.torus(.245,.022,(0,0,.19),0xb5713a,G,(0,0,0),28,6);blob((0,0,.29),(.235,.235,.10),0xfffdf6,G,.10,3,1,18,9)
    # a wheat ear stamped on the front
    def on(x,z):return (x,-(.352**2-x*x)**.5*1.0-.006,z)
    decal([on(0,-.40),on(0,-.05)],.022,0xc98a3a,G,0,(0,-1,0))
    for k in range(4):
        for s in(-1,1):o=blob(on(s*.055,-.28+k*.072),(.030,.012,.050),0xd9973d,G,0,1,0,8,5,(0,s*.6,0))
def fegg():
    def e(x,y,z,c,rot,s=1):o=blob((x,y,z),(.215*s,.215*s,.285*s),c,G,0,1,0,24,16,rot);return o
    o=e(-.17,.02,-.12,0xf0bd8c,(0,-.22,0));paint(o,lambda p:mix(0xf6cda2,0xd99a66,.8*st(.60,.75,nz(p,14))));e(.20,.10,-.13,0xfff4e2,(.1,.25,0));o=e(.05,-.20,-.19,0xe8ab78,(1.15,.0,.5),.92);paint(o,lambda p:mix(0xf0b98a,0xc9824e,.8*st(.62,.75,nz(p,15,3))))
def fcorn():
    with T(0,0,0,(0,.32,0)):
        def r(z):return .165*(1-max(0,(z-.05)/.45)**2.2*.72)*(.93+.07*st(-.45,-.2,z))
        blob((0,0,0),(.14,.14,.46),0xe9a820,G,0,1,0,14,10)
        for k in range(13):
            z=-.40+k*.066;n=13
            for i in range(n):
                a=TAU*(i+.5*(k%2))/n
                if z<-.10:continue
                q=r(z);blob((cos(a)*q,sin(a)*q,z),(.036,.040,.037),[0xffd23c,0xffc526,0xffde66][(i*3+k)%3],G,0,1,0,6,4,(0,0,a))
        for a,L,b in((.4,.78,.30),(2.6,.74,.32),(4.0,.62,.36),(5.4,.66,.34)):
            def h(u,v,a=a,L=L,b=b):w=.19*(sin(pi*min(1,.12+u*.88))**.7);s=(v-.5)*2;R0=.16+.10*u*u*b*3;t=a+s*w/.19;return (cos(t)*R0*(1+.15*u*u),sin(t)*R0*(1+.15*u*u),-.50+L*u-.16*max(0,u-.6))
            o=grid(9,6,h,0x6cb83f,G,solid=.016);paint(o,lambda p,a=a:mix(0x4f9a30,0xa9dc6a,.5+.5*sin(math.atan2(p.y,p.x)*26)),True)
        strand([(0,0,-.47),(0,0,-.60)],.05,0x7fb84a,G,3,8)
def ftomato():
    def w(a,r,z):return (r*(1+.045*cos(a*5)*st(0,.3,r)),z)
    pr=[(sin(t)*.40*(1+.05*cos(t)),-cos(t)*.33-.02) for t in[pi*i/18*.93 for i in range(19)]]+[(.05,.24),(0,.22)];o=lathe(pr,0xe5342a,G,50,None,80,w);paint(o,lambda p:mix(mix(0xe8362a,0xc41f1f,st(-.05,-.35,p.z)),0xff7a4a,.7*st(.24,.31,p.z)*nz(p,5)))
    for i in range(6):
        with T(0,0,.285,(0,-.10,i*TAU/6+.2)):leaf(.29,.055,0x3f9a3a,G,.75,.2,n=7,m=4)
    strand([(0,0,.24),(.01,0,.34),(.05,.0,.40)],.022,0x4f9a3a,G,6,7)
def fonion():
    def w(a,r,z):return (r*(1+.02*cos(a*8)),z)
    pr=[(0,-.40),(.05,-.40),(.17,-.36),(.32,-.22),(.375,-.03),(.33,.14),(.20,.26),(.09,.34),(.055,.44),(.075,.52),(0,.50)];o=lathe(pr,0xa03a86,G,56,None,80,w);paint(o,lambda p:mix(mix(0xb04a95,0x7d2368,.5+.5*sin(math.atan2(p.y,p.x)*14)),0xe6c0a0,st(.30,.46,p.z)))
    for i in range(9):a=i*.7;strand([(cos(a)*.03,sin(a)*.03,-.39),(cos(a)*.08,sin(a)*.08,-.46),(cos(a)*.12,sin(a)*.12,-.47)],.007,0xe6cfa8,G,4,4)
    # half an onion in front, rings showing
    with T(.26,-.30,-.24,(1.25,0,.35)):
        o=blob((0,0,-.0),(.24,.24,.20),0xa03a86,G,0,1,0,28,12)
        o=disc(.225,.05,0xfbeaf4,G,40,14,None);put(o,(0,0,.0));
        def c(p):r=math.hypot(p.x,p.y)/.225;return mix(0xfff6fb,0xb84a9a,.85*st(.55,.95,abs(sin(r*pi*4.2))**6))
        bm=bmesh.new();put(o,(0,0,.185));paint(o,lambda p:c(p))
def fspring():
    for i,(x,a) in enumerate(((-.13,-.16),(.0,.02),(.13,.17))):
        P=[(x*.5,0,-.5),(x*.6,0,-.2),(x+a*.3,0,.12),(x*1.6+a*.6,0,.5)];strand(P[:3],lambda u:.050-.008*u if u>.08 else .055,0xf6fbe6,G,16,9,fn=lambda u,t:mix(0xfcfff2,0x7cc24e,st(.35,.95,u)))
        blob((x*.5,0,-.49),(.062,.062,.055),0xfffdf4,G,0,1,0,10,7)
        for k in range(5):b=k*1.3;strand([(x*.5,0,-.53),(x*.5+cos(b)*.04,sin(b)*.04,-.60)],.006,0xe9dcc0,G,2,4)
        for s,h in((-1,.50),(0,.56),(1,.46)):strand([(x+a*.3,0,.10),(x*1.3+a*.4+s*.035,.02*s,.28),(x*1.7+a*.7+s*.11,.05*s,h)],lambda u:.040*(1-u**3*.75),[0x3f9a3a,0x54b045,0x348a38][s+1],G,10,7,flat=.55)
    mkit.torus(.115,.018,(0.01,0,-.12),0x3b6fd0,G,(0,0,0),20,6)
def fbasil():
    strand([(0,0,-.5),(.03,0,-.2),(0,0,.12)],.026,0x86c95a,G,8,7)
    for z,L,n,a0,tl in((-.16,.44,2,-.5,-.25),(-.02,.46,2,-2.2,-.45),(.08,.40,2,-.9,-.85),(.12,.30,3,-1.6,-1.15)):
        for k in range(n):
            with T(0,0,z,(0,tl,a0+k*TAU/n)):leaf(L,L*.50,[0x4bb03f,0x3a9a38][k%2],G,.45,.30,seed=k,n=12,m=8)
def fcilan():
    for i in range(6):
        a=(i-2.5)*.22
        strand([(-.05*a,0,-.5),(a*.35,.03*(i%2),-.05),(a*1.05,.05*(i%3-1),.18+.16*cos(a*2))],.012,0x86c95a,G,8,5)
        with T(a*1.05,.05*(i%3-1)-.02,.18+.16*cos(a*2),(pi/2-.25,-pi/2+a*.6+.0,0)):cilantro(.23)
        with T(a*.7,-.05,.0+.10*(i%2),(pi/2-.3,-pi/2+a*1.6,0)):cilantro(.17)
    mkit.torus(.05,.02,(0,0,-.30),0xd9b26a,G,(0,0,0),14,6)
def flime():
    o=blob((-.10,.12,-.02),(.30,.255,.255),0x52ad3a,G,.012,14,1,26,18,(0,.15,.3));paint(o,lambda p:mix(0x5cb83f,0x2f8430,.6*st(.4,.7,nz(p,18))+.3*st(.0,-.3,p.z)));blob((-.38,.04,.03),(.05,.05,.05),0x3b8a32,G,0,1,0,10,7)
    with T(.20,-.22,-.10,(1.35,0,.25)):lime(.265)
def favocado():
    def pear(s,cut):
        def f(u,v):
            a=u*TAU;t=v*pi*(.5 if 0 else 1);r=sin(t);z=-cos(t);w=.30*(1-.30*st(-.1,1,z));return (cos(a)*r*w,(sin(a)*r*w*(1 if not cut else(1 if sin(a)>0 else .0))),z*.44)
        return f
    o=grid(30,18,pear(1,False),0x3f6a2c,G,closeu=True,split=80);weld(o);put(o,(-.20,.14,0),(0,-.2,0));paint(o,lambda p:mix(0x3b6a2a,0x20401c,st(.4,.65,nz(p,16))))
    def h(u,v):# cut half: skin behind, flesh in front
        a=u*TAU;q=v;z=cos(a);x=sin(a);w=.31*(1-.30*st(-.1,1,z))
        if q<=.5:k=sin(q*pi);return (x*w*k,.26*cos(q*pi)*1,z*.45*k)
        k=1-(q-.5)*2;return (x*w*k*.985,-.012,z*.45*k*.985)
    o=grid(40,20,h,0x3f6a2c,G,closeu=True,split=60);weld(o);
    def c(p):
        w=.31*(1-.30*st(-.1,1,p.z/.45));r=((p.x/w)**2+(p.z/.45)**2)**.5
        return mix(0x33581f,0x4a7a2e,nz(p,14)) if p.y>-.004 else mix(mix(0xf7f0a0,0xa9d255,st(.55,.88,r)),0x3b6a2a,st(.93,.985,r))
    paint(o,c,True);b=blob((0,-.02,-.12),(.135,.11,.14),0x8a4f26,G,.02,3,1,20,14);put(o,(.20,-.10,-.02),(-.12,.18,.15));put(b,(.20,-.10,-.02),(-.12,.18,.15));paint(b,lambda p:mix(0x9a5a2c,0x6d3a18,nz(p,9)))
def fplantain():
    # a hand of green plantains: long, curved, with ridges
    for i,(a,y,L) in enumerate(((.0,.13,1.0),(.03,-.02,1.08),(.05,-.17,.98))):
        with T(0,0,0,(0,0,0)):
            f=(i-1)*.36;c0=V((-.30,0,.40));P=[]
            for k in range(10):
                t=k/9;q=V((.16*sin(t*pi)*-1.0+.30*t*t,0,-.98*L*t));P.append(c0+M.Rotation(-.42-f,3,'Y')@q+V((0,-.13*(i-1)*(1-.3*t),0)))
            def cc(u,t,i=i):
                m=mix(0x7cbf4a,0x4a9836,.5+.5*cos(t*5));m=mix(m,0xc9d255,.35*st(.3,.7,nz((u*3,t*.4,i),1.5)));m=mix(m,0x3d2c1a,.8*st(.70,.76,nz((u*14,t*1.2,i),1.5)));return mix(mix(0x8fae4a,m,st(.02,.10,u)),0x33241a,st(.95,.985,u))
            strand(P,lambda u:.120*(.34+.66*st(0,.20,u))*(1-.80*st(.80,1,u)),0x5aa840,G,40,5*2,fn=cc)
    strand([(-.28,0,.36),(-.36,0,.50)],lambda u:.085-.02*u,0x6b5a2e,G,4,8)
def fcheese():
    # a wheel wedge with holes
    A0,A1=-.42,.42;H=.36;Rr=.88
    vs=[];n=16;pr=[(a) for a in[A0+(A1-A0)*i/n for i in range(n+1)]]
    for z in(-H/2,H/2):
        vs.append((0,0,z));vs+=[(cos(a)*Rr,sin(a)*Rr,z) for a in pr]
    m=n+2;fs=[(0,i+1,i) for i in range(1,n+1)]+[(m,m+i,m+i+1) for i in range(1,n+1)]+[(i,i+1,m+i+1,m+i) for i in range(1,n+1)]+[(0,1,m+1,m),(m,m+n+1,n+1,0)]
    bm=bmesh.new();W=[bm.verts.new(v) for v in vs]
    for f in fs:bm.faces.new([W[i] for i in f])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);o=_fin(_obj(bm),0xffcf4a,G,.018,True,split=35);paint(o,lambda p:mix(0xffd65a,0xe5862c,st(Rr-.03,Rr-.005,math.hypot(p.x,p.y))),True)
    for t,z,r,s in((.25,.06,.05,1),(.42,-.07,.07,1),(.62,.05,.06,1),(.76,-.08,.04,1),(.35,-.02,.06,-1),(.62,.03,.07,-1)):
        a=A0 if s>0 else A1;c=V((cos(a)*t*Rr,sin(a)*t*Rr,z));nn=V((sin(a),-cos(a),0))*s;o=lathe([(r,0),(r*.8,.006),(0,.006)],0xd98f22,G,16);o.matrix_world=M.Translation(c+nn*.001)@V((0,0,1)).rotation_difference(nn).to_matrix().to_4x4();paint(o,lambda p,c=c,r=r:mix(0xc97a18,0xf0aa34,st(.2*r,r,(p-c).length)))
    for x,y,r in((.45,.05,.055),(.66,-.10,.045),(.64,.14,.035)):o=lathe([(r,0),(r*.8,.006),(0,.006)],0xd98f22,G,14);put(o,(x,y,H/2+.001))
    for o in GROUPS[G]:put(o,(-.52,.10,0),(0,0,.0));
    for o in GROUPS[G]:put(o,(0,0,0),(0,0,-.35),.86)
def fpork():
    # a slab of pork belly: skin, fat and meat in bands, and two curls of crackling
    def f(u,v):
        a=v*TAU;y=math.copysign(abs(cos(a))**.35,cos(a))*.15;z=math.copysign(abs(sin(a))**.35,sin(a))*.24;x=(u-.5)*.95;e=1-.12*abs(2*u-1)**8;return (x,y*e+.03*sin(x*4),z*e+.03*sin(x*3+1)+.012*(nz((x*6,y*6,z*6),1)-.5))
    o=grid(26,72,lambda u,v:f(u,1-v),0xf0a0a0,G,closev=True,split=60)
    def c(p):
        z=p.z-.03*sin(p.x*3+1)+.018*sin(p.x*9);t=(z+.24)/.48;m=mix(0xe8767a,0xc9484f,nz((p.x*3,p.y*5,p.z*7),2.2));f1=0xffe9de
        k=max(st(.76,.80,t)*st(.97,.93,t),st(.50,.54,t)*st(.66,.62,t),st(.20,.24,t)*st(.33,.29,t));return mix(mix(m,f1,k),0xc9803e,st(.93,.97,t))
    paint(o,c,True);
    for sx in(-1,1):
        vs=[(sx*.475*.90,0,0)];n=44
        for j in range(n):vs.append(f(0 if sx<0 else 1,j/n))
        vs[0]=(vs[1][0],0+.03*sin(vs[1][0]*4),0.0);rows=[vs[0]];m=6
        P=[[tuple(V(vs[0]).lerp(V(vs[1+j]),k/m)) for j in range(n)] for k in range(1,m+1)];W=[vs[0]]+[q for r in P for q in r];F=[]
        for j in range(n):
            j2=(j+1)%n;F.append((0,1+j2,1+j) if sx<0 else (0,1+j,1+j2))
            for k in range(m-1):a,b,c_,d=1+k*n+j,1+k*n+j2,1+(k+1)*n+j2,1+(k+1)*n+j;F.append((a,b,c_,d) if sx<0 else (a,d,c_,b))
        o=mesh(W,F,0xf0a0a0,G);paint(o,c,True)
    for o in GROUPS[G]:put(o,(0,.08,.10),(-.25,0,.25))
    for i,(x,y,a) in enumerate(((-.22,-.26,.3),(.20,-.28,-.5))):
        with T(x,y,-.27,(0,0,a)):
            o=grid(18,7,lambda u,v:((u-.5)*.40,(v-.5)*.15+.03*sin(u*8),.07*sin(u*9+i)+.05*cos((v-.5)*4)),0xd98a3a,G,solid=.035);paint(o,lambda p,i=i:mix(mix(0xe6a24a,0xa85a1e,st(.35,.7,nz(p,9,i))),0xffd58c,.8*st(.62,.75,nz(p,17,i))))
def fbeef():
    e=lambda a:1+.12*cos(a-.6)+.10*cos(a*2+.5)+.06*sin(a*3)
    def c(p):
        a=math.atan2(p.y,p.x);r=p.length/(.42*e(a));m=mix(0xc8303a,0x9a1c2a,nz(p,6));m=mix(m,0xffd9cf,.85*st(.0,.10,.10-abs(nz((p.x*1.5,p.y*2.4,0),3.4,5)-.5)*2.2));return mix(m,0xffeedd,st(.84,.91,r+.03*nz(p,9)))
    with T(0,0,.02,(1.12,.0,.22)):
        disc(.42,.17,0xc8303a,G,60,22,e,c,bulge=.35)
        o=lathe([(.075,.0),(.07,.022),(0,.02)],0xfff4e4,G,18);put(o,(.02,.20,.084));o=lathe([(.04,.0),(0,.004)],0xe59a8a,G,12);put(o,(.02,.20,.106))
def fpepp():
    with T(-.08,.10,.02,(0,1.15,.35)):
        paint(lathe([(0,-.42),(.06,-.41),(.13,-.34),(.155,-.2),(.155,.30),(.15,.33),(0,.33)],0xb5281f,G,32),lambda p:mix(0xc23a28,0x8a1a16,nz(p,9)));strand([(0,0,-.40),(0,0,-.50)],.03,0xe9d2a8,G,3,7)
        o=disc(.148,.012,0xd0352a,G,30,9);put(o,(0,0,.335));paint(o,lambda p:mix(mix(0xd0352a,0xb02418,nz(p,9)),0xf9c0a8,.95*st(.62,.70,nz(p,17,4))))
    for i,(x,y,z,t) in enumerate(((.27,-.26,-.20,.25),(.05,-.36,-.22,.15),(.40,-.05,-.12,.55))):
        with T(x,y,z,(t,.1*i,i)):disc(.155,.035,0xd0352a,G,30,9,None,lambda p,i=i:mix(mix(mix(0xd0352a,0xb02418,nz(p,12)),0xf9c0a8,.95*st(.62,.70,nz((p.x,p.y,i),17,4))),0x7a1510,st(.138,.15,math.hypot(p.x,p.y))))
def ffish():
    # the winged fish, as it comes off the spear
    def f(u,v):
        x=(u-.5)*2;a=v*TAU;h=.24*(max(0,1-abs(x*.98)**2.2))**.75*(1-.25*x)+.025;return (x*.46-.04,cos(a)*h*.48,sin(a)*h)
    o=grid(40,22,lambda u,v:f(u,1-v),0x4fb7d6,G,closev=True,split=80)
    def c(p):
        x=(p.x+.04)/.46;s=(.5+.5*sin(p.x*62+(math.floor((p.z+1)*22)%2)*pi))*(.5+.5*abs(sin((p.z+1)*22*pi)));m=mix(0x3aa6cc,0x1f6f9e,st(.05,.24,p.z));m=mix(m,0xe9fbff,st(.0,-.16,p.z));m=mix(m,0x9fe6f2,.45*s);return mix(m,0x2b86ae,st(-.52,-.60,x))
    paint(o,c,True)
    for s in(1,-1):
        o=blob((-.32,s*-.085,.045),(.045,.022,.045),0xffffff,G,0,1,0,14,9);blob((-.33,s*-.105,.045),(.022,.012,.024),0x14112b,G,0,1,0,10,7)
        with T(-.02,s*-.10,-.01,(s*.5,0,0)):o=mesh([(0,0,0),(.24,0,.15),(.21,0,.05),(.26,0,-.01),(.18,0,-.05),(.18,0,-.12),(.05,0,-.05)],[(0,i,i+1) for i in range(1,6)],0xffa04a,G,False,solid=.02)
    for P in([(.36,0,0),(.62,0,.24),(.55,0,.03),(.62,0,-.22)],):o=mesh(P,[(0,1,2),(0,2,3)],0xffa04a,G,False,solid=.03)
    mesh([(-.16,0,.21),(.0,0,.36),(.10,0,.29),(.18,0,.31),(.22,0,.15)],[(0,1,2),(0,2,3),(0,3,4)],0xffa04a,G,False,solid=.03)
    for o in GROUPS[G]:put(o,(0,0,0),(0,-.22,0))
def fprawn():
    for x,z,rz,s in((-.13,.13,.4,.62),(.17,-.12,2.6,.58)):
        with T(x,0,z,(pi/2,rz,0)):
            prawn(s)
            a0=.2;e=V((cos(a0)*s*.62,sin(a0)*s*.62,0))
            for k in range(3):strand([e+V((-.03*k*s,-.02,0)),e+V((-.10*s-.03*k,-.20*s,.05*(k-1))),e+V((-.28*s-.04*k,-.30*s,.09*(k-1)))],.008,0xe0562c,G,8,4)
            for sg in(1,-1):blob(e+V((-.03,.02,sg*.07*s*1.5)),.028,0x14112b,G,0,1,0,8,6)
def fnori():
    for i in range(3):
        with T(.03*i-.03,.05-.05*i,-.33+.02*i,(-.22,0,.10*(1-i))):nori(.64,.72,G,.05,i*3)
    mkit.box(.70,.10,.09,(0,-.02,-.22),0xd8453a,G,(-.22,0,0),.01);mkit.cyl(.075,.012,(0,-.085,-.225),0xfff4e2,G,(pi/2-.22,0,0),24,bev=0)
def fnaruto():
    with T(-.16,.12,.08,(1.25,0,.25)):
        naruto(.30,.09);
    with T(.17,-.14,-.13,(1.05,0,-.25)):naruto(.27,.085)
def fsoy():
    pr=[(0,-.5),(.17,-.5),(.185,-.48),(.185,-.12),(.17,-.03),(.09,.08),(.075,.14),(.075,.24),(0,.24)]
    paint(lathe(pr,0x3a1a0f,G,32),lambda p:mix(0x4a2212,0x24100a,st(.1,-.4,p.z)));mkit.cyl(.088,.10,(0,0,.27),0xd8352c,G,n=24,bev=.012);strand([(0,-.05,.31),(0,-.12,.36),(0,-.17,.34)],.028,0xd8352c,G,6,8);blob((0,0,.325),(.085,.085,.03),0xd8352c,G,0,1,0,16,8)
    o=lathe([(.189,-.40),(.189,-.16)],0xfff0d2,G,32);
    with T(0,-.190,-.28,(pi/2,0,0)):o=lathe([(.075,.0),(0,.004)],0xd8352c,G,20);strand(spiral(.008,.05,1.7,24,.008),.008,0xfff0d2,G,24,5,flat=.4,up=(0,0,1))
def frice():
    pr=[(0,-.42),(.16,-.42),(.18,-.38),(.33,-.24),(.40,-.02),(.405,.02),(.385,.02),(.36,-.05),(0,-.06)];paint(lathe(pr,0x3563a8,G,44),lambda p:0xfff4e2 if p.z>.0 or -.15<p.z<-.11 and math.hypot(p.x,p.y)>.33 else 0x3563a8);blob((0,0,-.0),(.34,.34,.20),0xfff7e8,G,.03,3,1,24,12)
    for i in range(84):
        z=1-.93*(i+.5)/84;a=i*2.39996;r=(1-z*z)**.5;blob((cos(a)*r*.335,sin(a)*r*.335,z*.198),(.072,.034,.032),[0xfffdf6,0xffefd2,0xfffaf0][i%3],G,0,1,0,8,5,(R.random()*1.0-.5,R.random()*1.0-.5,R.random()*6))
def fbeans():
    for i,p in enumerate(scatter(26,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.31*R.random()**.5),.115)):
        q=p.length/.36;o=blob((p.x,p.y,-.01+.21*(1-q*q)+.03*R.random()),(.082,.055,.05),0x2a1a2c,G,.04,1,None,12,8,(R.random()-.5,R.random()-.5,R.random()*6));c=o.matrix_world.copy()
        for k in(0,):paint(o,lambda l:mix(0x33203a,0x1a1020,st(.02,-.03,l.z)),True)
        with At(c.translation,c.to_euler()):blob((0,.045,.022),(.024,.014,.014),0xf6ecdc,G,0,1,0,8,5)
    paint(lathe([(0,-.40),(.22,-.40),(.30,-.34),(.37,-.18),(.40,-.02),(.42,.02),(.39,.03),(.36,-.05),(.3,-.12),(0,-.13)],0xc98a4c,G,36),lambda p:mix(0xd99a58,0xa5683a,nz((p.x,p.y,p.z*6),3)))
def fcoffee():
    for i,(x,z,y,a,s) in enumerate(((-.20,-.16,.0,.5,1.15),(.19,-.18,.04,-.5,1.1),(.0,.14,.08,.1,1.2),(.02,-.26,-.20,1.4,.95))):
        with T(x,y,z,(1.25,a,a),s):
            o=blob((0,0,0),(.21,.145,.095),0x6b3a1c,G,.02,2,i,26,14);paint(o,lambda p:mix(mix(0x7a4422,0x4a2411,nz(p,7)),0x2a1208,st(.026,.012,abs(p.y+.028*sin(p.x*13)))*(p.z>0)),True)
    
ALL={k:v for k,v in list(globals().items()) if callable(v) and k in 'fwheat fflour fegg fcorn ftomato fonion fspring fbasil fcilan flime favocado fplantain fcheese fpork fbeef fpepp ffish fprawn fnori fnaruto fsoy frice fbeans fcoffee'.split()}
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:];reset();want=A[4].split(',') if len(A)>4 else list(ALL);tot=0
    for n in want:
        R.seed(len(n)*7+ord(n[1]));G='Food';ALL[n]();GROUPS[n]=GROUPS.pop('Food')
    finish()
    for o in bpy.context.scene.objects:
        if o.type=='MESH':print('TRIS',o.name,sum(len(p.vertices)-2 for p in o.data.polygons))
    export(A[0])
    if len(A)>1:
        for n in want:shoot(os.path.join(A[2],'ic_'+n+'.png'),int(A[3]),20,-18,.013 if n=='frice' else .020,samples=40,names=[n])
