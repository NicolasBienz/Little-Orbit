"""Eight more plates, farm food: /tmp/bl/bin/python make_plates2.py -- outdir [name,name] [--shoot dir res] [--icons dir]
Same as make_plates.py: outdir/f_<name>.glb with two meshes, Dish (what stays when it's eaten) and Food. Then pack_plain.mjs -> models/food/<name>.glb."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foodkit import *
from foodkit import _fin,_obj
def shrink(k):
    for o in bpy.data.objects:
        if o.type=='MESH' and k!=1:o.data.transform(M.Scale(k,4))
def rnd(a,b):return a+(b-a)*R.random()
def ball(r):a=R.random()*TAU;q=r*R.random()**.5;return (cos(a)*q,sin(a)*q,0)
def outward(o):
    """turn every face of a closed shape to the outside"""
    bm=bmesh.new();bm.from_mesh(o.data);L=bm.loops.layers.float_color.get('Col');W={}
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
def wood(p,f=9):return mix(mix(0xd99a58,0xb97638,st(.35,.7,nz((p.x*.9,p.y*f,p.z),1.4,2))),0x8d5426,.7*st(.66,.8,nz((p.x*.7,p.y*f*1.7,p.z),1.7,8)))
def board(r,handle=None,h=.095):
    """a round wooden board, grain along x; handle = the angle it points to"""
    paint(lathe([(0,0),(r-.03,0),(r,.03),(r,h-.025),(r-.03,h),(0,h)],0xc98a4c,'Dish',64),wood)
    def top(u,v):q=(r-.03)*(1-v);a=u*TAU;return (cos(a)*q,sin(a)*q,h+.002)
    o=grid(64,18,top,0xc98a4c,'Dish',closeu=True);weld(o);paint(o,wood,True)
def drape(surf,ext,th,col,grp='Food',n=72,m=16,fn=None,edge=.55):
    """something poured over: surf(a,t) -> (place, which way is out), t = how far it ran from the top; ext(a) = how far it runs at angle a.
    Its edge is fat, as a thick sauce's is"""
    def f(u,v):
        a=u*TAU;v=1-v;e=ext(a);p,N=surf(a,e*min(1,v*1.02));k=th*(1+edge*math.exp(-((v-.88)/.09)**2))*(1-st(.92,1,v)*1.35);return p+N*k
    o=grid(n,m,f,col,grp,closeu=True,split=80);weld(o)
    if fn:paint(o,fn,True)
    return o
def drips(L,base,wob=.03):
    """an ext for drape: base length all round and tongues (angle, more length, width)"""
    def e(a):
        x=base+wob*sin(a*5+1)+wob*.6*sin(a*9)
        for b,l,w in L:d=(a-b+pi)%TAU-pi;x=max(x,base+l*math.exp(-(d/w)**4)) if abs(d)<w*1.6 else x
        return x
    return e
def strawb(s=.16,grp='Food',cap=True,seeds=22):
    """a whole strawberry, tip along -z, its leaves on top"""
    def r(z):return .66*max(0,min(1,(z+1)/1.22))**.72 if z<.22 else .66*max(0,1-((z-.22)/.46)**2.6)**.5
    pr=[(max(0,r(-1+1.7*i/16)),-1+1.7*i/16) for i in range(17)];pr[0]=(0,-1.0);pr[-1]=(0,.66)
    o=lathe([(a*s,b*s) for a,b in pr],0xe22a2f,grp,22);paint(o,lambda p:mix(mix(0xea2f30,0xc4141f,st(.2,-.8,p.z/s)),0xff8a5a,.75*st(.34,.66,p.z/s)),True)
    for i in range(seeds):
        z=-.80+1.18*(i+.5)/seeds;a=i*2.39996;q=r(z)*s*1.0;blob((cos(a)*q,sin(a)*q,z*s),(s*.030,s*.045,s*.065),0xffdc6a,grp,0,1,0,5,3,(0,0,a))
    if cap:
        for i in range(6):
            with At((0,0,s*.60),(0,.10+.25*(i%2),i*TAU/6)):leaf(s*.62,s*.17,[0x4fae3f,0x3c9638][i%2],grp,1.2,.3,n=5,m=2)
        strand([(0,0,s*.6),(s*.05,0,s*.85),(s*.16,0,s*1.0)],s*.055,0x5fb545,grp,4,5)
def strawhalf(s=.16,grp='Food',cap=True):
    """half a strawberry, cut face up (+y of its own is up): red rim, pale heart"""
    w=lambda x:s*(.68*max(0,min(1,(x+1)/1.22))**.72 if x<.22 else .68*max(0,1-((x-.22)/.47)**2.6)**.5)
    def f(u,v):
        x=-1+1.68*u
        if v<=.5:b=v*2*pi;return (x*s,-cos(b)*w(x)*1.0,-sin(b)*w(x)*.75)
        q=1-(v-.5)*4;return (x*s,q*w(x),.002)
    o=grid(16,16,f,0xe22a2f,grp,split=60);weld(o);outward(o)
    def c(p):
        e=abs(p.y)/(w(p.x/s)+1e-5)
        if p.z<-.004*s:return mix(0xe82f30,0xc4141f,st(0,-.5*s,p.z))
        k=((p.x/s+.05)/.55)**2+(e/.72)**2;return mix(mix(0xfff0e4,0xff8f86,st(.05,.75,k)),0xe8302f,st(.75,1.35,k))
    paint(o,c,True)
    if cap:
        for i in range(4):
            with At((s*.62,0,-.02*s),(0,-.35,(i-1.5)*.75)):leaf(s*.42,s*.13,0x4fae3f,grp,.5,.3,n=4,m=2)
def potatoes(s,loc,rot=None,seed=0,roast=True):
    """a small potato, roasted: gold with brown patches"""
    o=blob(loc,(s*1.25,s,s*.9),0xe8b04a,'Food',.10,1.6,seed+3,14,10,rot or (rnd(0,6),rnd(0,6),rnd(0,6)))
    paint(o,lambda p:mix(mix(0xf6cc66,0xdc9a36,st(.35,.65,nz(p,2.2/s*.3,seed))),0x93500f,.85*st(.56,.72,nz(p,3.6/s*.3,seed+5))) if roast else mix(0xf3d58a,0xc99a4c,.8*st(.55,.7,nz(p,4/s*.3,seed))),True);return o
def bread(s,loc,rot,crust=1,seed=0):
    """a cube of bread: crumb with holes, one crusty side"""
    o=blob(loc,(s,s,s),0xf8dfa6,'Food',.07,2.4,seed,12,9,rot,sq=.38)
    paint(o,lambda p:mix(mix(mix(0xfff0c8,0xf2cf8a,nz(p,16,seed)),0xd9a65a,.8*st(.66,.76,nz(p,22,seed+2))),mix(0xc67a2a,0x8f4c14,nz(p,9,seed)),st(.62*s,.78*s,p.z)*crust),True);return o
def butter(s,loc,rot=(0,0,0),h=.42):
    with At(loc,rot):
        o=mkit.box(s*2,s*1.7,s*2*h,(0,0,s*h),0xffe27a,'Food',(0,0,0),s*.16);paint(o,lambda p:mix(0xffd55a,0xfff2a8,st(0,s*2*h,p.z)))

def fondue():
    board(1.22)
    Z=.097;px,py=(-.18,.16);P0=V((px,py,Z))
    with At((px,py,Z)):
        # the stand: a ring at the top and one at the foot, three curled legs
        dk=0x2b2b33
        mkit.torus(.47,.026,(0,0,.33),dk,'Dish',(0,0,0),40,7);mkit.torus(.40,.020,(0,0,.06),dk,'Dish',(0,0,0),36,6)
        for i in range(3):
            with At((0,0,0),(0,0,i*TAU/3+.52)):strand([(.40,0,.40),(.47,0,.33),(.55,0,.19),(.46,0,.07),(.54,0,.012),(.62,0,.035),(.60,0,.075)],.026,dk,'Dish',22,7)
        # the burner: a brass cup with its flame
        paint(lathe([(0,.02),(.20,.02),(.215,.035),(.215,.13),(.20,.15),(.10,.155),(.095,.18),(0,.18)],0xe0a93a,'Dish',30),lambda p:mix(0xf0bf52,0xb9791f,st(.10,.03,p.z)));mkit.torus(.215,.012,(0,0,.085),0xffdf8a,'Dish',(0,0,0),30,5)
        for i in range(6):
            a=i*TAU/6;o=blob((cos(a)*.055,sin(a)*.055,.245),(.032,.032,.085),0x4fa8ff,'Dish',0,1,0,8,7,(sin(a)*-.12,cos(a)*.12,0));paint(o,lambda p:mix(0x3f8cff,0xffc23a,st(-.4,.5,p.z)),True)
        blob((0,0,.27),(.042,.042,.10),0xffb42a,'Dish',0,1,0,9,7)
        # the pot: red enamel, cream inside, a stubby wooden handle
        with At((0,0,.33)):
            pr=[(0,0),(.36,0),(.50,.03),(.60,.10),(.645,.21),(.64,.33),(.60,.43),(.605,.455),(.625,.47),(.625,.495),(.60,.51),(.57,.50),(.555,.46),(.57,.38),(.55,.25),(.4,.12),(0,.10)]
            def c(p):
                d=math.hypot(p.x,p.y)
                if p.z>.44 and d>.565:return 0xfff1d8
                if d<.572 and p.z>.09 and not(p.z<.05):return 0xfff1d8
                return mix(mix(0xd8362b,0xa81f20,st(.12,.0,p.z)),0xf0604a,.6*st(.20,.30,p.z)*st(.42,.34,p.z))
            paint(lathe(pr,0xd8362b,'Dish',56),c,True)
            # a painted row of hearts
            for i in range(14):
                a=TAU*i/14;r=.655
                with At((cos(a)*r,sin(a)*r,.27),(pi/2,0,a+pi/2)):
                    vs=[(0,-.040,0)]+[(.045*(16*sin(t)**3)/16*1.0,.042*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16,0) for t in[TAU*k/12+.0 for k in range(12)]]
                    mesh([(0,0,0)]+vs[1:],[(0,1+(k+1)%12,1+k) for k in range(12)],0xfff1d8,'Dish',False,solid=.008)
            with At((0,0,.36),(0,0,-2.25)):
                mkit.torus(.075,.022,(.64,0,0),0xe0a93a,'Dish',(0,pi/2,0),18,6)
                strand([(.62,0,0),(.76,0,.02),(.92,0,.05),(1.02,0,.06)],lambda u:.062+.018*sin(u*pi)-.02*st(.9,1,u),0x9a5a2c,'Dish',14,10,fn=lambda u,t:0xe0a93a if u<.12 else mix(0xa8642f,0x74401c,.5+.5*sin(t*3+u*9)))
            # the cheese: glossy, bubbling, swirled
            def top(r,a):return .012*sin(r*16-a*2)*r+.035*(1-r)
            o=disc(.565,.03,0xffcf4a,'Food',64,14,None,None,top);put(o,(0,0,.425));paint(o,lambda p:mix(mix(0xffd454,0xffe88c,st(.35,.7,.5+.5*sin(math.hypot(p.x,p.y)*26-math.atan2(p.y,p.x)*2))),0xf0a32a,.55*st(.50,.57,math.hypot(p.x,p.y))))
            for i,p in enumerate(scatter(15,lambda:ball(.47),.11)):
                s=rnd(.022,.052);o=blob((p.x,p.y,.445+.02*(1-p.length*2)),(s,s,s*.62),0xffe07a,'Food',0,1,0,12,7);paint(o,lambda q,s=s:mix(0xffcf4a,0xfff6c0,st(0,s*.6,q.z)),True)
            # cheese run over the rim
            for a,l,w in((-1.05,.25,.055),(-.80,.13,.045),(-1.98,.18,.05),(.25,.16,.045)):
                pth=[(.54,.45),(.585,.505),(.625,.505),(.648,.46),(.632,.41)];pth+=[(.655,.33),(.665,.25)] if l>.2 else [(.650,.36)]
                strand([(cos(a)*r,sin(a)*r,z) for r,z in pth],lambda u,w=w:w*(1.0-.45*sin(u*pi)*st(.3,.7,u)+.22*st(.75,1,u)),0xffd656,'Food',16,8,flat=.6,up=None,fn=lambda u,t:mix(0xffe07a,0xffc93c,u))
    def fork(p1,p2,tip,col):
        """a fondue fork from p1 (its tines) to p2 (the end of its handle)"""
        a,b=V(p1),V(p2);d=(b-a).normalized();strand([a,a.lerp(b,.5),a.lerp(b,.72)],.014,0xc9d0d8,'Dish',6,6);strand([a.lerp(b,.68),a.lerp(b,.85),b],lambda u:.034+.012*sin(u*pi),0x8a4f26,'Dish',12,8,fn=lambda u,t:col if u>.86 else(0xe0a93a if u<.10 else mix(0xa8642f,0x7a431d,.5+.5*sin(t*2))))
        s=d.cross(V((0,0,1))).normalized()
        for k in(-1,1):strand([a+d*.02,a-d*.03+s*k*.03,a-d*.16+s*k*.032],.010,0xdfe5ea,'Dish',6,5)
    # one fork in the pot, a cube of bread half under; one held over it, cheese pulling off it
    pot=V((px,py,Z+.33+.44))
    b1=pot+V((.16,-.14,.05));bread(.115,b1,(.4,.5,.3),1,4);fork(b1+V((.05,-.03,.06)),b1+V((.62,-.34,.62)),0,0x3f8f5a)
    b2=pot+V((-.17,.05,.42));bread(.125,b2,(.5,-.3,.7),1,9);fork(b2+V((-.05,.03,.06)),b2+V((-.62,.30,.42)),0,0xd8362b)
    drape(lambda a,t:(b2+V((cos(a)*.155*sin(min(t,2.9)),sin(a)*.155*sin(min(t,2.9)),-.155*cos(t)*.95+.0)),V((cos(a)*sin(t),sin(a)*sin(t),-cos(t)))),drips([(1.,.35,.5),(3.9,.5,.4)],1.65,.12),.022,0xffd656,n=36,m=10).data.flip_normals()
    for dx,dy,r in((.0,.0,.060),(.062,.03,.034),(-.058,.035,.038)):
        strand([b2+V((dx,dy,-.12)),b2+V((dx*.9,dy,-.22)),b2+V((dx*1.1,dy*1.2,-.33)),b2+V((dx*1.6,dy*1.6,-.43))],lambda u,r=r:r*(.42+.9*abs(u-.5)**1.4*2),0xffde72,'Food',14,8)
    # round it: bread, little potatoes, apple
    for i,(x,y,z,rz) in enumerate(((.62,.62,.115,.3),(.83,.44,.115,1.1),(.62,.36,.115,.7),(.72,.50,.31,.2),(.93,.20,.115,.4),(.42,.83,.115,1.3))):bread(.118,(x,y,Z+z),(rnd(-.1,.1),rnd(-.1,.1)+(pi/2 if i%3==1 else 0),rz),1,i*3)
    for i,(x,y,z,s) in enumerate(((-.62,-.72,.10,.125),(-.36,-.86,.10,.12),(-.86,-.50,.10,.115),(-.52,-.70,.27,.11),(-.12,-.98,.09,.105))):potatoes(s,(x,y,Z+z),(rnd(-.4,.4),rnd(-.3,.3),rnd(0,3)),i,False)
    for i in range(6):
        a=-1.10+i*.17;r=.90+.02*(i%2)
        with At((cos(a)*r,sin(a)*r,Z+.03),(0,0,a+1.35)):appleslice(.27,-.55-.05*i)
def appleslice(s=.25,lean=.3,skin=0xd92f2b,grp='Food'):
    """a slice of apple standing on its skin, cut faces to the sides"""
    F=.34;n=16;m=20
    def f(u,v):
        a=pi*(.03+.94*u);k=v*m
        if k<=7:q,h=.10+.90*k/7,F
        elif k<=13:q,h=1,F*(1-(k-7)/3)
        else:q,h=1-.90*(k-13)/7,-F
        r=(q*(1-.14*math.exp(-((sin(a))/.35)**2)) if q>.5 else q);return (-cos(a)*(.35+.65*min(1,q+.25))*r**.0*(1-.10*(1-q)),sin(a)*sin(h)*q,-sin(a)*cos(h)*q)
    with At((0,0,s*.96),(lean,0,0),s):
        o=grid(n,m,f,0xfff3cf,grp,split=50);weld(o,1e-4);outward(o)
        def c(p):
            a=math.atan2(p.z,p.x);d=(p.z*p.z+p.y*p.y)**.5/max(.12,(max(0,1-p.x*p.x))**.5);on=st(F-.03,F-.06,abs(math.atan2(p.y,-p.z)));return mix(mix(0xfffbe6,0xf6e3a4,st(.45,.15,d)),mix(skin,0xf5b53c,.55*st(.45,.7,nz(p,3))),max(st(.90,.97,d),on*st(.7,.9,d)))
        paint(o,c,True)

def popkernel(s,seed,butt=0):
    """one popped kernel: puffs round a brown heart"""
    k=3+int(seed*7)%2;c=[0xfffaf0,0xfff1d0,0xffe7a6][int(seed*13)%3] if not butt else [0xffe489,0xffd65a,0xfff0b8][int(seed*13)%3]
    for i in range(k):
        a=i*TAU/k+seed*6;o=blob((cos(a)*s*.52,sin(a)*s*.52,s*(.20*sin(i*2.3+seed*9))),(s*.60,s*.58,s*.52),c,'Food',.13,1.9,seed*40+i,7,5);paint(o,lambda p:mix(mix(c,0xffd98a,.55),c,st(.10*s,.50*s,math.hypot(p.x+cos(a)*s*.52,p.y+sin(a)*s*.52)+.3*p.z)),True)
    if int(seed*31)%2:blob((0,0,s*.34),(s*.20,s*.17,s*.14),0xc67a22,'Food',.1,2,1,6,4)
def popcorn():
    # a round tray under a striped tub
    H=1.12;r0,r1=.50,.72;N=20;z0=.055
    paint(lathe([(0,0),(.90,0),(.98,.03),(1.02,.085),(1.0,.10),(.96,.065),(.88,.052),(0,.052)],0x2f6fb5,'Dish',56),lambda p:0xffd45a if p.z>.082 else mix(0x3a80cc,0x2f6fb5,st(.3,.9,math.hypot(p.x,p.y))))
    m=N*4
    def rim(a):return H+.045*abs(sin(a*N/2))**.8
    def side(inn):
        def f(u,v):a=u*TAU;h=rim(a)*v;r=r0+(r1-r0)*(v*rim(a)/H)-inn;r*=1+.006*cos(a*N);return (cos(a)*r,sin(a)*r,z0+h)
        return f
    f=side(0);rows=10;vs=[f(i/m,j/rows) for i in range(m) for j in range(rows+1)]
    for t,c in((0,0xfff7ea),(1,0xdf3230)):
        fs=[(i*(rows+1)+j,((i+1)%m)*(rows+1)+j,((i+1)%m)*(rows+1)+j+1,i*(rows+1)+j+1) for i in range(m) for j in range(rows) if (i//4)%2==t];o=mesh(vs,fs,c,'Dish');paint(o,lambda p,c=c:mix(mix(c,0x7a1a2a if t else 0xc9a98a,.35),c,st(z0,z0+.28,p.z)),True)
    g=side(.022);grid(m,5,lambda u,v:(lambda q:(q[0],q[1],q[2]))(g(1-u,.62+.38*v)),0xf6dfc4,'Dish',closeu=True)
    o=grid(m,1,lambda u,v:f(u,1) if v<.5 else g(u,1),0xfff7ea,'Dish',closeu=True)
    lathe([(0,z0),(r0,z0),(r0+.012,z0+.02),(r0+.008,z0+.045)],0xc42527,'Dish',m)
    # the badge: a cream oval, gold rim, an ear of corn on it
    aa=-1.74
    def on(x,z,l=.012):
        h=.55+z;r=r0+(r1-r0)*h/H+l;a=aa+x/r;return V((cos(a)*r,sin(a)*r,z0+h))
    nn=lambda p:V((p.x,p.y,-.14)).normalized()
    def oval(rx,rz,l,c):
        k=30;M_=5;vs=[on(0,0,l)]+[on(cos(TAU*i/k)*rx*j/M_,sin(TAU*i/k)*rz*j/M_,l) for j in range(1,M_+1) for i in range(k)]+[on(cos(TAU*i/k)*rx*1.02,sin(TAU*i/k)*rz*1.02,-.004) for i in range(k)]
        fs=[(0,1+i,1+(i+1)%k) for i in range(k)]+[(1+(j-1)*k+i,1+j*k+i,1+j*k+(i+1)%k,1+(j-1)*k+(i+1)%k) for j in range(1,M_+1) for i in range(k)];mesh(vs,fs,c,'Dish')
    oval(.285,.335,.012,0xf2b632);oval(.245,.295,.020,0xfff7e2)
    for k in range(8):
        z=-.15+k*.047;w=.085*(1-max(0,(z-.05)/.21)**2)**.5
        for i in range(3):p=on((i-1)*w*.66,z,.026);blob(p,(.026,.026,.024),[0xffcf36,0xffbe22][(i+k)%2],'Dish',0,1,0,6,4)
    for s in(-1,1):
        P=[on(s*x,z,.030) for x,z in((.02,-.23),(.105,-.13),(.12,.0),(.075,.11))];strand(P,lambda u:.045*sin(pi*min(1,.15+u*.85))**.8+.004,0x57a83c,'Dish',10,6,flat=.4,up=nn(P[1]))
    # the heap, big and round, butter running down it
    def dome(p):q=p.length/.74;return z0+H-.04+.50*(max(0,1-q*q))**.62
    pts=[(p.x,p.y,dome(p)) for p in scatter(98,lambda:ball(.76),.118,seed=2)]
    base=blob((0,0,z0+H-.05),(.66,.66,.40),0xf4d58c,'Food',.05,3,1,22,12)
    mb=[(rnd(-3,3),rnd(-3,3))]
    for i,(x,y,z) in enumerate(pts):
        q=math.hypot(x,y)/.74;a=math.atan2(y,x);bt=st(.55,.62,nz((x*1.6,y*1.6,3),1.5,5))>.5 or q<.22
        with At((x,y,z),(rnd(-.6,.6)-sin(a)*q*.7,rnd(-.6,.6)+cos(a)*q*.7,rnd(0,6))):popkernel(rnd(.100,.128),(i*.618)%1,bt)
    for a,l in((-1.35,.62),(-.35,.50),(.9,.55),(2.4,.55),(-2.35,.56)):
        P=[];n=7
        for i in range(n):q=.05+l*i/(n-1);b=a+.25*sin(i*1.3);p=V((cos(b)*q,sin(b)*q,0));P.append((p.x,p.y,dome(p)+.075-.03*(i==n-1)))
        strand(P,lambda u:.050-.018*sin(u*pi)+.012*st(.8,1,u),0xffc935,'Food',22,8,flat=.6,fn=lambda u,t:mix(0xffdf6a,0xffb91f,.5-.5*cos(t)))
    butter(.13,(.0,-.02,z0+H+.545),(.12,-.10,.5),.45)
    drape(lambda a,t:(V((cos(a)*t,sin(a)*t,z0+H+.565-.55*t*t*2.2)),V((0,0,1))),drips([(-1.35,.10,.3),(.6,.08,.3)],.19,.02),.022,0xffd23f,n=36,m=8)
    # some fell on the tray
    for i,(a,r) in enumerate(((-1.95,.79),(-1.62,.86),(-.62,.80),(-.30,.86),(-.45,.70) ,(.35,.82),(-2.6,.80))):
        with At((cos(a)*r,sin(a)*r,.115),(rnd(-.5,.5),rnd(-.5,.5),rnd(0,6))):popkernel(.092,(i*.37+.1)%1,i%3==0)

def omelette():
    def sprig(r):
        for s in(-1,1):
            with At((0,s*.05,.002),(0,0,s*.7+pi/2*s)):mesh([(0,0,0),(.05,.022,.004),(.105,0,.002),(.05,-.022,.004)],[(0,3,2,1)],0xe2902f,'Dish',False)
        lathe([(.024,.002),(.018,.012),(0,.015)],0x2d8a8a,'Dish',8)
    plate(1.22,0xfff6e8,0x2a9494,'Dish',.10,72,(14,sprig));z0=.075
    # the omelette: a half moon folded over, plump, its open lip towards you
    RX,RY=.98,.80
    def shape(top):
        def f(u,v):
            # u along the moon, v from the fold (back) to the lip (front)
            a=pi*u;x=-cos(a);w=max(.01,sin(a))**.86;y=.40-(1-v)*0-v*RY*w*1.18+.0;n1=nz((x*2.2,v*3,1 if top else 6),1.4,3)-.5;n2=nz((x*7,v*8,2 if top else 5),1,4)-.5
            fold=max(0,1-(1-min(1,v/.24))**2)**.5
            if top:z=.19+.40*w*max(0,sin(pi*(.5*v/.42 if v<.42 else .5+.5*(v-.42)/.76)))**.62+.05*n1*w+.014*n2-.06*st(.7,1,v)+.022*sin(x*7+1)*st(.7,1,v)*w
            else:z=.20-.12*fold*w+.012*n2+.055*st(.75,1,v)*w+.02*sin(x*9)*st(.8,1,v)
            return (x*RX*(1 if top else 1.03),y-(0 if top else .10*st(.5,1,v)*w)+.03*sin(x*5)*v,z)
        return f
    n,m=54,22
    def egg(p,s):
        c=mix(mix(0xf6b62e,0xfccb52,st(.35,.65,nz(p,3.2,s))),0xf2a92c,.75*st(.48,.66,nz(p,4.6,s+4)));c=mix(c,0xb8671a,.90*st(.54,.68,nz((p.x*1.2,p.y*2.2,p.z),4.2,s+9)));return mix(c,0xfff0b0,.5*st(.66,.76,nz(p,10,s+2)))
    a=shape(True);o=grid(n,m,lambda u,v:a(1-u,v),0xffd451,'Food',split=80,solid=0);paint(o,lambda p:egg(p,1),True)
    b=shape(False);o=grid(n,m,b ,0xffd451,'Food',split=80);paint(o,lambda p:egg(p,7),True)
    # its thickness along the lip
    for f,r in((a,.028),(b,.028)):strand([V(f(.03+.94*i/16,1))-V((0,-.012,.006)) for i in range(17)],lambda u:r*(.6+.4*sin(u*pi)),0xffe08a,'Food',40,7,fn=lambda u,t:mix(0xffeaa0,0xf0b23a,.5+.5*sin(u*31+t)))
    # what's in it, bursting out of the lip: melted cheese, peppers, red onion
    lip=lambda u,v=.90:(V(a(u,v))+V(b(u,v)))/2
    for v,r in((.70,.12),(.93,.085)):strand([lip(.06+.88*i/12,v)+V((0,0,-.012)) for i in range(13)],lambda u:r*sin(pi*(.06+.88*u))**.45,0xffc53a,'Food',34,9,fn=lambda u,q:mix(0xffd860,0xf6ab22,.5+.5*sin(q+u*20)))
    ch=lambda p:mix(mix(0xffc02c,0xffe07a,st(.35,.7,nz(p,5))),0xf5a51e,.6*st(.6,.75,nz(p,6,4)))
    def pool(u,v):
        a=u*TAU;q=1-v;e=1+.13*sin(a*3+1)+.09*sin(a*5+.5)+.05*sin(a*8);return (cos(a)*.44*q*e+.05,sin(a)*.20*q*e-.64,z0+.012+.045*max(0,1-q**5)**.5)
    o=grid(64,9,pool,0xffc53a,'Food',closeu=True);weld(o);paint(o,ch)
    for u,w in((.36,.10),(.50,.15),(.64,.11)):
        p=lip(u,.95);strand([p+V((0,.06,.02)),p+V((0,-.045,0)),V((p.x,p.y-.09,(p.z+z0)/2)),V((p.x,p.y-.17,z0+.03))],lambda t,w=w:w*(1+.45*st(.5,1,t)),0xffc53a,'Food',14,10,flat=.42,up=(0,-1,.6),fn=lambda t,q:mix(0xffdc6a,0xffb928,.5-.5*sin(q)))
    for i in range(44):
        u=.10+.80*((i*.618)%1);p=lip(u,.985)+V((0,rnd(-.055,-.015),rnd(-.055,.045)));k=i%4;r=(rnd(0,6),rnd(0,6),rnd(0,6))
        if k<3 and k!=1:dice((.056,.046,.026),p,0xe2302b if k else 0xf04a34,'Food',0xff8a66,r)
        elif k==1:
            with At(p,(rnd(.9,1.6),rnd(-.4,.4),rnd(0,6))):onionring(.066,.042,'Food',pi*1.1)
        else:blob(p,(.045,.04,.035),0xffeeb4,'Food',.1,2,None,8,6)
    # butter-gold shine, cheese and peppers scattered on top
    top=lambda x,v:V(a(math.acos(max(-1,min(1,-x)))/pi,v))
    for i in range(15):
        x=-.66+1.32*((i*.618)%1);v=.26+.50*((i*.755+.2)%1);p=top(x,v)+V((0,0,.02))
        if i%3:dice((.050,.042,.022),p,0xe2302b,'Food',0xff8a66,(rnd(-.4,.2),rnd(-.3,.3),rnd(0,6)))
        else:
            with At(p+V((0,0,.012)),(rnd(-.5,.2),0,rnd(0,6))):onionring(.070,.040,'Food',pi*.9)
    # on the side: slices of red pepper, and onion rings
    def pring(s):
        e=lambda q:s*(1+.13*cos(q*4)+.03*sin(q*7));n=44
        def f(u,v):q=u*TAU;b=v*TAU;r=e(q)+cos(b)*s*.115;return (cos(q)*r,sin(q)*r,sin(b)*s*.17)
        o=grid(n,8,f,0xe2302b,'Food',closeu=True,closev=True);paint(o,lambda p:mix(0xff8f72,0xdd2626,st(-.05,.05,(math.hypot(p.x,p.y)-e(math.atan2(p.y,p.x)))/s)),True)
        for k in range(3):q=k*TAU/3+.4;strand([(0,0,0),(cos(q)*s*.45,sin(q)*s*.45,0),(cos(q)*s*.93,sin(q)*s*.93,0)],s*.05,0xffc9b0,'Food',5,5)
    for x,y,z,rx,ry,s in((.66,.60,.14,.10,.0,.21),(.40,.74,.17,.35,-.2,.20),(.90,.36,.17,.1,-.35,.18)):
        with At((x,y,z),(rx,ry,x*5)):pring(s)
    for x,y,s,t in((-.62,.66,.17,.10),(-.82,.46,.14,.25),(-.40,.78,.13,.2)):
        with At((x,y,.15),(t,0,x*3)):
            for q,c in((s,0xb0418a),(s*.72,0xc45a9c)):
                o=mkit.torus(q,s*.10,(0,0,0),c,'Food',(0,0,0),30,7);paint(o,lambda p,q=q:mix(0xfdeef6,0xa83683,st(-.03,.06,(math.hypot(p.x,p.y)-q)/s)),True)

def roast():
    # an oval silver platter with a gold line, two handles
    def pl(u,v):
        a=u*TAU;pr=[(0,.02),(.60,.02),(.70,0),(.80,.03),(.97,.115),(1.0,.135),(.985,.15),(.94,.13),(.80,.07),(.6,.055),(0,.055)];k,z=pr[round(v*(len(pr)-1))];return (cos(a)*1.34*k*(1+.012*cos(a*16)*(k>.9)),sin(a)*1.02*k*(1+.012*cos(a*16)*(k>.9)),z)
    o=grid(96,10,pl,0xdfe6ee,'Dish',closeu=True);weld(o);paint(o,lambda p:(lambda k:0xf0bb45 if k>.975 and p.z>.10 else mix(0xf4f8fc,0xaebccb,st(.72,.85,k)*st(1.0,.9,k)*.8+.25*st(.2,.7,k)))(math.hypot(p.x/1.34,p.y/1.02)),True)
    for s in(-1,1):strand([(s*1.25,-.20,.12),(s*1.42,-.15,.15),(s*1.47,0,.155),(s*1.42,.15,.15),(s*1.25,.20,.12)],.034,0xf0bb45,'Dish',18,8)
    Z=.06
    def skin(p,s=0,dk=0):
        c=mix(0xe58f35,0xc9671d,st(.35,.65,nz(p,2.3,s)));c=mix(c,0xf5b355,.75*st(.56,.72,nz(p,3.4,s+3)));c=mix(c,0x86390f,.80*st(.58,.74,nz(p,4.6,s+8)));return mix(c,0x7a330e,dk)
    # the bird on its back, breast up, legs towards the front left (-x)
    def body(u,v):
        a=u*TAU;t=v*pi;x=-cos(t);r=sin(t)**.80
        w=.50*(1+.16*x-.10*x*x);h=.44*(1+.20*x);y=cos(a);z=sin(a)
        zz=z*h*r*(1.12 if z>0 else .80)
        zz+=.055*math.exp(-(y/.16)**2)*(z>0)*r*r-.022*math.exp(-(y/.05)**2)*(z>0)*r      # the keel of the breast
        k=1+.05*(nz((x*2,y*2,z*2),1.2,3)-.5)+.022*(nz((x*8,y*8,z*8),1,6)-.5)
        return (x*.70*k,y*w*r*k*(1.05 if z<.3 else 1),zz*k)
    o=grid(46,28,lambda u,v:body(u,v),0xd07a28,'Food',closeu=True,split=80);weld(o);put(o,(.10,.02,Z+.43),(0,-.10,0))
    paint(o,lambda p:mix(skin(p),0x8a3c10,.6*st(.30,.12,p.z)))
    def drum(s):
        """a leg: fat thigh to thin end, the bone sticking out, a paper frill"""
        P=[(0,0,0),(-.16,0,.02),(-.34,0,.06),(-.52,0,.12),(-.64,0,.17)]
        o=strand(P,lambda u:(.235-.02*u)*(1-.72*st(.30,.92,u))*(.55+.45*st(0,.18,u))+.012*st(.93,1,u),0xc9671d,'Food',20,13);paint(o,lambda p:skin(p,s+11,.35*st(-.45,-.62,p.x)),True)
        strand([(-.60,0,.158),(-.76,0,.215)],.042,0xfff0d8,'Food',4,9);
        for q in(-1,1):blob((-.785,q*.036,.225),(.048,.046,.05),0xfff4e2,'Food',.05,2,1,10,7)
        # the frill
        d=V((-.16,0,.057)).normalized()
        with At((-.665,0,.182),(0,-1.92,0)):
            for i in range(11):
                a=i*TAU/11;strand([(cos(a)*.040,sin(a)*.040,-.05),(cos(a)*.085,sin(a)*.085,.03),(cos(a+.1)*.075,sin(a+.1)*.075,.075),(cos(a+.2)*.045,sin(a+.2)*.045,.05)],.016,0xffffff if i%2 else 0xf6e2ea,'Food',7,5)
            mkit.torus(.056,.020,(0,0,-.05),0xe2413a,'Food',(0,0,0),16,6)
    with At((-.18,-.35,Z+.34),(.15,-.12,.16)):drum(1)
    with At((-.18,.36,Z+.34),(-.15,-.12,-.16)):drum(4)
    # wings folded against the sides
    for s in(-1,1):
        with At((.38,s*.44,Z+.40),(s*.30,.28,s*-.12)):
            o=strand([(.13,s*.0,.10),(.02,s*.085,.0),(-.15,s*.09,-.08),(-.24,s*.05,-.06)],lambda u:.115*(1-.35*u)*(.7+.3*st(0,.2,u)),0xc9671d,'Food',18,12);paint(o,lambda p:skin(p,22+s,.15),True)
            o=strand([(-.22,s*.055,-.07),(-.08,s*.115,-.03),(.10,s*.125,.02),(.22,s*.09,.05)],lambda u:.080*(1-.62*u),0xc9671d,'Food',16,10);paint(o,lambda p:skin(p,27+s,.45*st(.05,.25,p.x)),True)
    # butter melting on the breast and running down
    bz=Z+.43
    def bs(a,t):
        # over the breast: from its top outwards
        x=.16+cos(a)*t*1.15;y=.02+sin(a)*t;X=(x-.10)/.70;k=max(0,1-X*X);w=.50*(1+.16*X-.10*X*X)*k**.40;q=(y-.02)/w;q=max(-.985,min(.985,q));z=.44*(1+.20*X)*k**.40*1.12*(1-q*q)**.5+.055*math.exp(-(q/.16)**2)*k**.8;return V((x,y,bz+z-.10*0+(x-.10)*.10)),V((X*.5,q*.9,1-abs(q)*.5)).normalized()
    drape(bs,drips([(-1.35,.24,.34),(-2.35,.12,.3),(-.45,.13,.3),(1.3,.2,.34),(2.5,.1,.3)],.185,.02),.016,0xffc22e,n=64,m=12,fn=lambda p:mix(0xffd75a,0xffb423,nz(p,6)))
    p,_=bs(0,0);butter(.105,p+V((-.02,0,.0)),(.0,-.06,.45),.45)
    # round it: roast potatoes, carrots, red onion
    def carrot(L,r):
        o=strand([(0,0,0),(L*.5,0,.01),(L,0,0)],lambda u:r*(1-.62*u)*(.5+.5*st(0,.08,u)),0xf58220,'Food',14,9);paint(o,lambda p:mix(mix(0xff9a35,0xe8691a,.5+.5*sin(p.x*70)),0x8f3d0c,.7*st(.60,.75,nz(p,9,L*9))),True)
        strand([(-.0,0,0),(-.05,.01,.02)],.022,0x6fae3f,'Food',3,6)
    ring=[]
    for i in range(24):
        a=-pi*.98+i*TAU/24;ring.append((a,i))
    for a,i in ring:
        k=i%4;x,y=cos(a)*1.05,sin(a)*.76
        if abs(sin(a))<.30 and cos(a)<0:x*=.99
        if k==0:potatoes(.118+.014*(i%3),(x*.96,y*.97,Z+.125),None,i)
        elif k in(1,3):
            with At((x*.92-.13*sin(a),y*.98-.05,Z+.10),(0,-.10,a+pi/2+rnd(-.5,.5))):carrot(.40,.080)
        else:
            with At((x*.97,y*.97,Z+.09),(.35,rnd(-.3,.3),a+1.2)):
                for q in range(3):
                    s=.140-.038*q
                    def f(u,v,s=s):b=(u-.5)*2.6;t=(v-.5)*2;w=s*.95*(1-t*t)**.5*0+1;return (cos(b)*s*(1-.45*t*t),sin(b)*s*(1-.45*t*t),t*s*1.0)
                    o=grid(8,6,f,0xa83a86,'Food',solid=.020);paint(o,lambda p,s=s:mix(mix(0xfbe6f1,0xb2458f,st(.45*s,1.0*s,math.hypot(p.x,p.y))),0x6b2a4a,.6*st(.7*s,1.0*s,abs(p.z))),True)
    for a,s in((-2.05,.10),(-.85,.10),(-1.45,.095)):potatoes(s,(cos(a)*.86,sin(a)*.66,Z+.22),None,int(-a*9))

def scoop(r,cols,seed):
    """a ball of ice cream with the ragged skirt the scoop leaves"""
    def f(u,v):
        a=u*TAU
        if v>.30:t=(v-.30)/.70*(pi*.60);t=pi*.60-t;q=sin(t);z=cos(t);k=1+.055*(nz((cos(a)*q*3,sin(a)*q*3,z*3),1.2,seed)-.5)*2+.035*(nz((cos(a)*q*9,sin(a)*q*9,z*11),1,seed+2)-.5)*2;return (cos(a)*q*r*k,sin(a)*q*r*k,z*r*k)
        w=v/.30;e=1.10+.075*sin(a*7+seed)+.05*sin(a*12+seed*2);b=-pi/2+w*pi*.95;return (cos(a)*r*(e*.93+.13*cos(b)),sin(a)*r*(e*.93+.13*cos(b)),-.34*r+.105*r*sin(b)+.02*r*sin(a*9))
    o=grid(40,20,f,cols[0],'Food',closeu=True,split=80);weld(o);paint(o,lambda p:mix(mix(cols[0],cols[1],st(.38,.66,nz((p.x,p.y,p.z*2.2),4.2/r*.33,seed))),cols[2],.8*st(.64,.72,nz(p,8/r*.33,seed+5))),True)
def cream(s,col=0xfffaf0,turns=3):
    """a piped swirl of whipped cream"""
    P=[];n=turns*9
    for i in range(n+1):u=i/n;a=u*turns*TAU;q=s*.62*(1-u)**.85;P.append((cos(a)*q,sin(a)*q,s*(.18+1.02*u)))
    o=strand(P,lambda u:s*.40*(1-u*.80)*(1-.7*st(.93,1,u)),col,'Food',n*2,9);paint(o,lambda p:mix(0xf3dfcc,0xfffdf8,st(.1*s,.5*s,math.hypot(p.x,p.y)+.35*p.z)),True)
def bsplit():
    # a glass boat on a foot
    gl=0x9fe0ea
    def boat(u,v):
        a=u*TAU;pr=[(0,.0),(.34,.0),(.38,.02),(.34,.05),(.20,.075),(.20,.11),(.55,.14),(.82,.24),(.96,.38),(1.0,.44),(1.0,.47),(.97,.47),(.92,.38),(.78,.27),(.5,.19),(0,.17)];k,z=pr[round(v*(len(pr)-1))];c,s=cos(a),sin(a)
        up=.10*abs(c)**5*st(.5,1,k);fl=1+.022*cos(a*22)*st(.4,.8,k);return (math.copysign(abs(c)**.92,c)*1.36*k*fl,s*.62*k*fl,z+up)
    o=grid(110,15,boat,gl,'Dish',closeu=True);weld(o)
    paint(o,lambda p:mix(mix(0x8fd6e4,0xd8f7fb,.5+.5*cos(math.atan2(p.y/.62,p.x/1.36)*22)),0xf6ffff,.9*st(.42,.46,p.z)) if p.z>.12 else mix(0xbdeef4,0x74c3d6,st(.0,.09,p.z)),True)
    # the banana, split: a half along each side, cut face up and out
    for s in(-1,1):
        def f(u,v,s=s):
            b=v*TAU;x=(u-.5)*2;w=.180*(max(0,1-abs(x)**5.5))**.5+.004;yy=cos(b)*w;zz=min(.03,sin(b)*w*.92);t=s*-.55
            return (x*1.20,s*(.485-.24*x*x)+yy*cos(t)-zz*sin(t),.50-.05*(s<0)+.13*x*x+yy*sin(t)+zz*cos(t))
        o=grid(34,16,f,0xfff0b8,'Food',closev=True,split=45);weld(o);outward(o)
        def c(p,s=s):
            x=p.x/1.20;dy=p.y-s*(.485-.24*x*x);dz=p.z-(.50-.05*(s<0)+.13*x*x);t=s*-.55;yy=dy*cos(t)+dz*sin(t);h=-dy*sin(t)+dz*cos(t);d=abs(yy)
            if h>.018 and d<.160:return mix(mix(0xfff4c2,0xffe290,st(.02,.13,d)),0xd9a24a,.75*st(.022,.008,abs(d-.028-.008*sin(p.x*30)))*(abs(x)<.86))
            return mix(0xffd84a,0xeaa92a,st(0,-.13,h))
        paint(o,c,True)
        for q in(-1,1):blob((q*1.195,s*.245,.625),(.045,.055,.045),0x6b4522,'Food',.05,2,1,8,6)
    # three balls: strawberry, vanilla, chocolate
    B=[(-.62,.0,.60,.335,(0xff9fb4,0xff86a0,0xe0405e),3),(.0,-.02,.66,.36,(0xfff3cf,0xffe7ae,0xfffbea),7),(.62,.0,.60,.335,(0x8d5230,0x74401f,0xa9683e),12)]
    for x,y,z,r,c,sd in B:
        with At((x,y,z)):scoop(r,c,sd)
    # sauces: chocolate over the vanilla and strawberry, strawberry over the chocolate
    def over(x,y,z,r):return lambda a,t:(V((x+cos(a)*sin(t)*r*1.03,y+sin(a)*sin(t)*r*1.03,z+cos(t)*r*1.03)),V((cos(a)*sin(t),sin(a)*sin(t),cos(t))))
    ch=lambda p:mix(0x5a2c14,0x3a1a0b,nz(p,5))
    drape(over(*B[1][:4]),drips([(-1.5,.72,.17),(-2.2,.42,.16),(-.75,.50,.17),(.4,.4,.2),(1.7,.6,.2),(2.7,.45,.18)],.78,.05),.026,0x4a2210,n=58,m=12,fn=ch)
    drape(over(*B[0][:4]),drips([(-1.9,.60,.18),(-1.1,.42,.16),(-2.7,.45,.18),(-.3,.3,.18),(1.2,.6,.2)],.72,.05),.025,0x4a2210,n=58,m=12,fn=ch)
    drape(over(*B[2][:4]),drips([(-1.25,.62,.18),(-2.05,.42,.16),(-.45,.45,.18),(1.4,.6,.2)],.72,.05),.025,0xe2243a,n=58,m=12,fn=lambda p:mix(0xf03a4a,0xc4142c,nz(p,6)))
    # cream between and on top, strawberries
    for x,y,s in((-.31,-.20,.165),(.31,-.20,.165),(-.31,.25,.16),(.31,.25,.16),(-1.0,-.02,.18),(1.0,-.02,.18)):
        with At((x,y,.50+(.04 if abs(x)>.9 else 0)),(0,0,x*5)):cream(s)
    with At((0,-.02,.99)):cream(.20)
    with At((.0,-.03,1.27),(pi-.35,.15,.4)):strawb(.175)
    for x,z in((-.62,.925),(.62,.925)):
        with At((x,.0,z)):cream(.135)
    for x,y,z,rz in((-.95,-.16,.76,1.9),(.95,-.16,.76,1.2)):
        with At((x,y,z),(1.1,0,0)):
            with At((0,0,0),(0,0,-rz)):strawhalf(.18)
    # chocolate curls and strawberry bits
    for i in range(16):
        x,y,z,r,_,_=B[i%3];a=rnd(-2.9,-.2);t=rnd(.25,.85);p=V((x+cos(a)*sin(t)*r*1.12,y+sin(a)*sin(t)*r*1.12,z+cos(t)*r*1.12));d=V((R.gauss(0,.03),R.gauss(0,.03),R.gauss(0,.02)));strand([p-d,p+V((0,0,.012)),p+d],.012,[0xfff0d0,0xffd0d8,0xe8a35a][i%3],'Food',4,5)
    strand([(.60,.48,.55),(.80,.60,.90),(.96,.70,1.18)],.024,0xdfe5ea,'Dish',10,7);blob((1.0,.725,1.25),(.10,.035,.12),0xeef3f7,'Dish',0,1,0,14,9,(0,.6,.6))

def pancakes():
    def dots(r):lathe([(.034,.0),(.028,.010),(0,.012)],0xe2553f,'Dish',10)
    plate(1.22,0xfff8ec,0xe2553f,'Dish',.10,72,(18,dots));z=.07
    top=None
    for i in range(5):
        r=.70-.012*i;h=.135;ox,oy=.035*sin(i*2.4),.03*cos(i*1.9);sd=i*5;e=lambda a,i=i:1+.018*sin(a*3+i*2)+.014*sin(a*5+i)
        pr=[(0,0),(.80,0),(.93,.012),(1.0,.045),(1.012,.07),(1.0,.095),(.94,.123),(.86,.133),(.6,.135),(.3,.136),(0,.137)]
        def f(u,v):a=u*TAU;k,zz=pr[round(v*10)];return (cos(a)*r*k*e(a)+ox,sin(a)*r*k*e(a)+oy,z+zz+.010*sin(a*2+i)*k)
        o=grid(56,10,f,0xe8a548,'Food',closeu=True,split=80);weld(o)
        def c(p,z=z,r=r,ox=ox,oy=oy,sd=sd):
            d=math.hypot(p.x-ox,p.y-oy)/r;br=mix(mix(0xdb8e36,0xb9651c,st(.35,.65,nz((p.x,p.y,sd),2.6,sd))),0xf0b558,.65*st(.58,.72,nz((p.x,p.y,sd),7,sd)));q=st(.022,.045,p.z-z)*st(.118,.092,p.z-z);return mix(br,mix(0xffe6a4,0xffd27a,nz(p,9,sd)),q*st(.9,.97,d))
        paint(o,c,True);z+=h-.006
    T=z
    # honey pooled on top and running down the pile
    ox,oy=.035*sin(4*2.4),.03*cos(4*1.9);R0=.655
    def su(a,t):
        rr=R0*1.035
        if t<R0-.05:return V((cos(a)*t+ox,sin(a)*t+oy,T+.002)),V((0,0,1))
        q=t-(R0-.05);k=min(1,q/.12)*pi/2;x=R0-.05+.082*sin(k);zz=T-.062*(1-cos(k))-max(0,q-.12);bul=.020*abs(sin((T-zz)/.129*pi))
        return V((cos(a)*(x+bul+.022*st(0,.5,T-zz))+ox*st(.5,0,T-zz),sin(a)*(x+bul+.022*st(0,.5,T-zz))+oy*st(.5,0,T-zz),zz)),V((cos(a)*sin(k),sin(a)*sin(k),cos(k)))
    hon=lambda p:mix(mix(0xffb52a,0xf0900f,nz(p,3.2)),0xffd873,.55*st(.6,.75,nz(p,6,4)))
    drape(su,drips([(-1.62,.55,.15),(-2.25,.30,.14),(-.98,.32,.14),(-.40,.46,.15),(-2.85,.40,.15),(.6,.4,.16),(1.9,.4,.16)],.63,.030),.024,0xffae24,n=110,m=26,fn=hon)
    for a,r,s in((-1.60,.80,.115),(-.70,.80,.09)):o=blob((cos(a)*r,sin(a)*r,.082),(s*1.5,s,.026),0xffae24,'Food',.1,2,3,18,8,(0,0,a+pi/2));paint(o,hon)
    # two pats of butter melting, berries
    butter(.155,(-.04,-.10,T+.02),(.05,-.03,.35),.40)
    o=drape(lambda a,t:(V((-.04+cos(a)*t,-.10+sin(a)*t*.9,T+.026)),V((0,0,1))),drips([(-1.3,.07,.3),(-2.4,.06,.3)],.205,.018),.016,0xffe27a,n=40,m=8)
    with At((.24,.17,T+.13),(pi-.55,.1,.5)):strawb(.185)
    with At((-.27,.19,T+.125),(pi-.5,-.35,-.5)):strawb(.17)
    with At((.02,.27,T+.155),(pi-.1,0,.1)):strawb(.185)
    for i,(a,r,rz,rx) in enumerate(((-.12,.99,.3,.25),(.20,.95,1.7,-.2),(-2.95,.98,2.7,.2),(2.95,.93,1.2,-.25),(-.42,.99,-.6,.2))):
        with At((cos(a)*r,sin(a)*r,.215),(rx,0,rz)):strawhalf(.185)
    with At((-.76,.62,.20),(pi-.5,.3,.2)):strawb(.19)

def applepie():
    board(1.22)
    cx,cy=-.12,.12;Z=.097
    A0,A1=-1.62,-.72   # the piece that's gone (radians)
    with At((cx,cy,Z)):
        RR=.86;H=.30;n=112
        # the dish: fluted stoneware
        def tin(u,v):
            a=u*TAU;pr=[(0,0),(.70,0),(.74,.012),(.90,.24),(.985,.262),(1.0,.28),(.985,.295),(.92,.285),(.885,.262),(.72,.035),(0,.035)];k,z=pr[round(v*(len(pr)-1))];fl=1+.022*cos(a*28)*st(.70,.8,k);return (cos(a)*k*(RR+.10)*fl,sin(a)*k*(RR+.10)*fl,z)
        o=grid(n,10,tin,0x3f9aa8,'Dish',closeu=True);weld(o);paint(o,lambda p:0xfff4e0 if p.z>.287 else (0xf6ead4 if math.hypot(p.x,p.y)/(RR+.10)<.725+.66*p.z-.02 and p.z>.02 else mix(0x49aabb,0x2b7886,.5+.5*cos(math.atan2(p.y,p.x)*28))),True)
        span=TAU-(A1-A0);ang=lambda u:A1+span*u
        crustc=lambda p,s=0:mix(mix(mix(0xf7c876,0xe8a44c,st(.35,.65,nz(p,4,s))),0xb9671f,.8*st(.56,.70,nz(p,6,s+3))),0xffe2a0,.5*st(.62,.74,nz(p,13,s+7)))
        # the filling: slices of apple in honey, heaped to the middle
        ht=lambda q:.27+.155*(1-q*q)
        m=16
        o=grid(76,m,lambda u,v:(lambda a,q:(cos(a)*q*RR*.93,sin(a)*q*RR*.93,ht(q)-.035+.03*(nz((cos(a)*q*7,sin(a)*q*7,1),1,2)-.5)))(ang(u),1-v),0xe89a2c,'Food',split=80);paint(o,lambda p:mix(0xf2ae3a,0xb9691a,nz(p,6)),True)
        # cut faces: base crust, layers of apple, and the shell at the back
        for a,s in((A0+TAU,1),(A1,-1)):
            d=V((cos(a),sin(a),0));nn=V((-sin(a),cos(a),0))*(1 if s>0 else -1)
            k=14;vs=[];
            for i in range(k+1):q=i/k;x=d*(q*RR*.93);vs+=[(x.x,x.y,.035),(x.x,x.y,.075),(x.x,x.y,ht(q)-.03)]
            f1=[(3*i,3*i+3,3*i+4,3*i+1) for i in range(k)];f2=[(3*i+1,3*i+4,3*i+5,3*i+2) for i in range(k)]
            if s<0:pass
            else:f1=[f[::-1] for f in f1];f2=[f[::-1] for f in f2]
            mesh(vs,f1,0xf4cf8c,'Food',False);mesh(vs,f2,0xcf7d1c,'Food',False)
            for i in range(17):
                q=.10+.80*((i*.618)%1);lv=i%3;z=.115+lv*.082
                if z>ht(q)-.065:continue
                p=d*(q*RR*.93)+nn*.012
                with At((p.x,p.y,z),(rnd(-.12,.12),rnd(-.16,.16),a)):o=blob((0,0,0),(.105,.040,.036),0xffe08a,'Food',.10,2,None,10,6,(0,0,0),sq=.8);paint(o,lambda p:mix(0xfff0b4,0xf2b445,st(.01,-.03,p.z)),True)
        # syrup and slices sliding into the gap
        mid=(A0+A1)/2;o=blob((cos(mid)*.42,sin(mid)*.42,.045),(.34,.24,.022),0xeea02c,'Food',.18,2,4,24,8,(0,0,mid));paint(o,lambda p:mix(0xffc04a,0xd98414,nz(p,6)))
        for i,(r,da,z) in enumerate(((.30,.12,.085),(.52,-.16,.08),(.46,.20,.09),(.66,.06,.08))):
            a=mid+da;o=blob((cos(a)*r,sin(a)*r,z),(.115,.052,.042),0xffe08a,'Food',.1,2,None,12,7,(rnd(-.3,.3),rnd(-.2,.2),rnd(0,3)),sq=.8);paint(o,lambda p:mix(0xfff0b4,0xf0ac3c,st(.02,-.03,p.z)),True)
        # apple showing through the lattice
        gone=lambda x,y,e=0:(lambda a:A0-e<a<A1+e)((math.atan2(y,x)))
        for i,p in enumerate(scatter(44,lambda:ball(RR*.80),.13,seed=5)):
            if gone(p.x,p.y,.10/(p.length+.05)):continue
            q=p.length/(RR*.93);o=blob((p.x,p.y,ht(q)-.012),(.092,.048,.030),0xffdc84,'Food',.1,2,None,9,6,(rnd(-.2,.2),rnd(-.2,.2),rnd(0,3)),sq=.8);paint(o,lambda p:mix(0xf0a83c,0xffeeb0,st(-.01,.02,p.z)),True)
        # the lattice: strips over and under
        W=.105;step=.215;L=[(k-3.5)*step+.0 for k in range(8)]
        def strip(c,ax,over):
            lim=(max(0,(RR*.90)**2-c*c))**.5;N_=40;run=[]
            for i in range(N_+1):
                t=-lim+2*lim*i/N_;x,y=(t,c) if ax==0 else(c,t);x,y=(x*cos(.5)-y*sin(.5),x*sin(.5)+y*cos(.5))
                w=cos((t/step+.5+3.5)*pi+pi*over+0);q=math.hypot(x,y)/(RR*.93);p=V((x,y,ht(min(1,q))+.018+.020*w));run.append(None if gone(x,y,.0) else p)
            seg=[];out=[]
            for p in run+[None]:
                if p is None:
                    if len(seg)>2:out.append(seg)
                    seg=[]
                else:seg.append(p)
            for S in out:
                S=S[::2] if len(S)>6 else S;vs=[];nn=len(S)
                for i,p in enumerate(S):
                    t=(S[min(i+1,nn-1)]-S[max(i-1,0)]).normalized();s=t.cross(V((0,0,1))).normalized();U=s.cross(t)
                    for a,b in((-1,-.02),(-1,.012),(-.72,.030),(0,.036),(.72,.030),(1,.012),(1,-.02)):vs.append(p+s*a*W/2+U*b)
                fs=[(i*7+j,i*7+j+1,(i+1)*7+j+1,(i+1)*7+j) for i in range(nn-1) for j in range(6)]+[tuple(range(6,-1,-1)),tuple((nn-1)*7+j for j in range(7))]
                o=mesh(vs,fs,0xf0b45e,'Food',True,60);outward(o);paint(o,lambda p,c=c:crustc(p,int(c*9)+ax*5),True)
        for i,c in enumerate(L):
            if abs(c)<RR*.86:strip(c,0,i%2);strip(c,1,(i+1)%2)
        # the crimped edge
        N=34
        def rim(u,v):
            a=ang(u);b=v*TAU;tw=a*N+b*1;w=.085+.018*cos(a*N+sin(b)*1.6);r=RR*.955+cos(b)*w*1.12;return (cos(a)*r,sin(a)*r,.300+sin(b)*w*.72)
        o=grid(N*5,10,rim,0xf0b45e,'Food',closev=True,split=80);
        paint(o,lambda p:mix(crustc(p,3),0x9a5216,.55*st(-.3,-1,cos(math.atan2(p.y,p.x)*N))),True)
        for a in(A0+TAU,A1):blob((cos(a)*RR*.955,sin(a)*RR*.955,.30),(.095,.020,.062),0xf9dca0,'Food',0,1,0,12,7,(0,0,a))
        with At((.02,.04,ht(0)+.045)):# pastry leaves in the middle
            for i in range(4):
                with At((0,0,.012),(0,-.10,i*pi/2+.5)):o=leaf(.23,.075,0xf0b45e,'Food',.35,.2,n=8,m=4);paint(o,lambda p:mix(0xfad48a,0xc67a2a,st(.02,.008,abs(p.y))+.4*nz(p,16)),True)
            blob((0,0,.035),(.05,.05,.036),0xf0b45e,'Food',0,1,0,12,7)
    # apples beside it: one whole, slices
    with At((.80,-.58,Z+.20)):apple(.215)
    for i,(x,y,rz,l) in enumerate(((.42,-.93,.35,-.62),(.20,-1.0,.15,-.7),(-.03,-1.03,-.05,-.78))):
        with At((x,y,Z),(0,0,rz)):appleslice(.215,l)
def apple(s=.2,grp='Food'):
    pr=[]
    for i in range(23):t=pi*i/22;r=sin(t)*(1+.10*cos(t)*-1*-1)*1.0;z=-cos(t)*.90-.0;r=max(0,r);z-=.16*math.exp(-(r/.30)**2)*(1 if z>0 else -1);pr.append((r*s,z*s))
    pr[0]=(0,pr[0][1]);pr[-1]=(0,pr[-1][1]);o=lathe(pr,0xd92f2b,grp,36,None,80,lambda a,r,z:(r*(1+.03*cos(a*5)*(z<0)),z));paint(o,lambda p:mix(mix(0xe0352c,0xb51c22,st(.35,.65,nz((p.x*3,p.y*3,p.z*.7),1.7/s*.3,3))),0xf7c04a,.85*st(.55,.95,p.z/s)*st(.35,.65,nz((p.x*4,p.y*4,p.z),1.6/s*.3,8))),True)
    strand([(0,0,s*.62),(s*.05,0,s*1.0),(s*.18,0,s*1.28)],lambda u:s*(.055+.03*u),0x6b4522,grp,6,7)
    with At((s*.06,0,s*.95),(.1,-.35,-.6)):leaf(s*.85,s*.26,0x4fae3f,grp,.7,.25,n=8,m=4)

def burger():
    # a round board, checked paper
    board(1.22);Z=.097
    def pap(u,v):
        x=(u-.5)*1.92;y=(v-.5)*1.72;c=.30;e=st(.30,.5,max(abs(u-.5),abs(v-.5)));return (x*cos(c)-y*sin(c),x*sin(c)+y*cos(c),Z+.012+.05*nz((u*4,v*4,0),1.6,3)*e)
    n1,n2=28,24;vs=[pap(i/n1,j/n2) for i in range(n1+1) for j in range(n2+1)]
    for t,c in((0,0xfff7ea),(1,0xe8584a),(2,0xf6a79a)):
        fs=[(i*(n2+1)+j,(i+1)*(n2+1)+j,(i+1)*(n2+1)+j+1,i*(n2+1)+j+1) for i in range(n1) for j in range(n2) if (1 if i%4<2 and j%4<2 else 2 if (i%4<2)!=(j%4<2) else 0)==t];mesh(vs,fs,c,'Dish',True)
    with At((-.10,.08,Z+.02)):
        RR=.70
        bun=lambda p,s=0:mix(mix(0xe59a3a,0xc87422,st(.35,.65,nz(p,2.6,s))),0xf6bd66,.6*st(.55,.75,nz(p,4.4,s+4)))
        # the bottom bun
        o=lathe([(0,0),(RR*.86,0),(RR*.98,.035),(RR,.09),(RR*.985,.14),(RR*.95,.165),(0,.17)],0xe59a3a,'Food',56,None,80);paint(o,lambda p:mix(bun(p),mix(0xffeab4,0xf6cf86,nz(p,14)),st(.125,.155,p.z)),True)
        # lettuce, frilled, hanging out all round
        def let(z,r,amp,seed,c1,c2,k=17):
            def f(u,v):
                a=u*TAU;q=1-v;w=st(.60,1,q);return (cos(a)*r*q*(1+.05*sin(a*3+seed)+.035*sin(a*k+seed)*w),sin(a)*r*q*(1+.05*sin(a*3+seed)+.035*sin(a*k+seed)*w),z+amp*w*(sin(a*k+seed*2)*.75+.45*sin(a*(k*2-5)+seed))-.085*w*w)
            o=grid(102,6,f,c1,'Food',closeu=True,split=80);weld(o);m=o.modifiers.new('s','SOLIDIFY');m.thickness=.016;dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
            paint(o,lambda p:mix(mix(0xd6f09a,c1,st(.55*r,.82*r,math.hypot(p.x,p.y))),c2,st(.90*r,1.06*r,math.hypot(p.x,p.y))),True)
        let(.215,RR*1.16,.042,1,0x74c444,0x4aa334)
        # red onion rings
        for i,(a,q,s) in enumerate(((-1.9,.36,.27),(-.7,.38,.26),(.6,.36,.27),(1.9,.36,.27),(-1.3,.42,.25),(3.0,.38,.26))):
            with At((cos(a)*q,sin(a)*q,.262+.008*(i%2)),(rnd(-.05,.05),rnd(-.05,.05),i)):
                for k in(1,.74):
                    o=mkit.torus(s*k,.026,(0,0,0),0xb0418a,'Food',(0,0,0),22,6);paint(o,lambda p,k=k:mix(0xfdeef6,0xa83683,st(-.012,.016,math.hypot(p.x,p.y)-s*k)),True)
        # the patty: rough, dark, juicy
        z=.285;pr=[(0,0),(.80,.0),(.95,.02),(1.02,.06),(1.045,.105),(1.02,.15),(.95,.185),(.8,.20),(0,.205)]
        def f(u,v):
            a=u*TAU;x=v*8;i=min(int(x),7);t=x-i;k=pr[i][0]+(pr[i+1][0]-pr[i][0])*t;h=pr[i][1]+(pr[i+1][1]-pr[i][1])*t;w=1+.05*(nz((cos(a)*4,sin(a)*4,h*14),1.2,3)-.5)*2+.045*(nz((cos(a)*11,sin(a)*11,h*30),1,8)-.5)*2;return (cos(a)*RR*k*w,sin(a)*RR*k*w,z+h+.012*(nz((cos(a)*k*8,sin(a)*k*8,1),1,2)-.5))
        o=grid(64,16,f,0x7a3f1e,'Food',closeu=True,split=80);weld(o);paint(o,lambda p:mix(mix(mix(0x8a4a24,0x552810,st(.35,.65,nz(p,8,2))),0x3a1a0a,.8*st(.60,.72,nz(p,13,5))),0xb4683a,.7*st(.64,.76,nz(p,17,9))),True)
        # two slices of cheese melting over it, corners down
        for rz,zz,c1 in((.22,.498,0xffb52a),(1.02,.522,0xffc53c)):
            S=.665
            def ch(u,v,rz=rz,zz=zz):
                x=(u-.5)*2*S;y=(v-.5)*2*S;d=math.hypot(x,y);over=max(0,d-RR*.97)
                if over>0:k=(RR*.97+.075*(1-math.exp(-over/.05)))/d;z_=zz-over*1.18+.012
                else:k=1;z_=zz+.012*(1-(d/RR)**2)
                return (x*k*cos(rz)-y*k*sin(rz),x*k*sin(rz)+y*k*cos(rz),z_)
            o=grid(18,18,ch,c1,'Food',solid=.036,split=75);paint(o,lambda p,c1=c1:mix(mix(c1,0xffd86a,.7*nz(p,3)),0xf0951a,.6*st(.47,.30,p.z)),True)
        # tomato slices
        def tom(r):
            def c(p):
                q=math.hypot(p.x,p.y)/r;a=math.atan2(p.y,p.x);k=abs(sin(a*2.5));w=st(.30,.42,q)*st(.80,.72,q)*st(.22,.42,k);return mix(mix(mix(0xf6604a,0xff9a78,st(.25,.05,q)),mix(0xd8281f,0xffcf6a,.8*st(.58,.66,nz((p.x,p.y,0),26,2))),w),0xd42a20,st(.88,.95,q))
            disc(r,.062,0xe0382a,'Food',32,6,None,c,bulge=.7)
        for i,(a,q) in enumerate(((-1.95,.36),(-.75,.37),(.5,.36),(1.9,.36))):
            with At((cos(a)*q,sin(a)*q,.580+.010*(i%2)),(-.02*sin(a),.03*cos(a),a)):tom(.365)
        let(.655,RR*1.10,.036,4,0x86d24e,0x56b03a,15)
        # the top bun: shiny dome, floured a little
        zt=.665
        pr=[(0,.0),(.90,.0),(.985,.03),(1.03,.09),(1.035,.15),(1.0,.235),(.93,.315),(.82,.385),(.66,.445),(.48,.485),(.28,.507),(.12,.515),(0,.516)]
        def tb(u,v):a=u*TAU;x=v*24;i=min(int(x/2),11);t=x/2-i;k=pr[i][0]+(pr[i+1][0]-pr[i][0])*t;h=pr[i][1]+(pr[i+1][1]-pr[i][1])*t;w=1+.012*sin(a*3+1)+.02*(nz((cos(a)*k*2,sin(a)*k*2,h*3),1.2,3)-.5);return (cos(a)*RR*k*w,sin(a)*RR*k*w,zt+h*w)
        o=grid(64,24,tb,0xd98a2e,'Food',closeu=True,split=80);weld(o)
        def tc(p):
            h=(p.z-zt)/.516;c=mix(mix(0xf5c06a,0xd98228,st(.10,.45,h)),0xb9611a,.85*st(.55,1.0,h+.30*(nz(p,2.4,5)-.5)));c=mix(c,0xf0a850,.45*st(.56,.72,nz(p,5,2)));d=V((p.x+.24,p.y+.30));return mix(c,0xffe2a4,.75*st(.20,.05,((d.x*.8)**2+(d.y*1.5)**2)**.5)*st(.5,.8,h))
        paint(o,lambda p:mix(tc(p),0xffeab4,st(.02,.0,p.z-zt)),True)
        # a pick with a little flag
        strand([(.02,.02,zt+.48),(.05,.03,zt+.86)],.017,0xd9a566,'Dish',4,7);blob((.052,.031,zt+.885),.034,0xe2413a,'Dish',0,1,0,10,7)
        o=grid(8,4,lambda u,v:(.050+.29*u,.03+.030*sin(u*6),zt+.66+.17*v+.03*sin(u*5)-(.0)),0xe2413a,'Dish',solid=.012);paint(o,lambda p:0xfff4e2 if .13<p.x<.21 else 0xe2413a,True)
    # beside it: tomato, onion, a leaf of lettuce
    for x,y,rx,rz in((.86,-.42,.16,.4),(.72,-.66,.42,-.3)):
        with At((x,y,Z+.10),(rx,-.15,rz)):
            r=.21
            def c(p):
                q=math.hypot(p.x,p.y)/r;a=math.atan2(p.y,p.x);k=abs(sin(a*2.5));w=st(.30,.42,q)*st(.80,.72,q)*st(.22,.42,k);return mix(mix(mix(0xf6604a,0xff9a78,st(.25,.05,q)),mix(0xd8281f,0xffcf6a,.8*st(.58,.66,nz((p.x,p.y,0),30,2))),w),0xd42a20,st(.88,.95,q))
            disc(r,.055,0xe0382a,'Food',38,12,None,c,bulge=.6)
    for x,y,s,t in((.92,.12,.17,.12),(.42,-.93,.16,.1)):
        with At((x,y,Z+.075),(t,-.1,x*3)):
            for q in(1,.72,.46):
                o=mkit.torus(s*q,s*.115,(0,0,0),0xb0418a,'Food',(0,0,0),28,7);paint(o,lambda p,q=q:mix(0xfdeef6,0xa83683,st(-.06,.08,(math.hypot(p.x,p.y)-s*q)/s)),True)

ALL=dict(fondue=fondue,popcorn=popcorn,omelette=omelette,roast=roast,bsplit=bsplit,pancakes=pancakes,applepie=applepie,burger=burger)
SIZE=dict(roast=.88,bsplit=.90)   # made too wide to hold: shrunk at the end
VIEW=dict(fondue=(34,-10),popcorn=(20,-14),omelette=(40,-10),roast=(30,-24),bsplit=(31,-12),pancakes=(30,-10),applepie=(42,-6),burger=(17,-12))
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:];out=A[0];names=A[1].split(',') if len(A)>1 and not A[1].startswith('--') else list(ALL)
    opt=lambda k:A[A.index(k)+1] if k in A else None
    for n in names:
        reset();R.seed(4+len(n));ALL[n]();finish();shrink(SIZE.get(n,1));print('TRIS',n,tris())
        export(os.path.join(out,'f_'+n+'.glb'));el,az=VIEW[n]
        if opt('--shoot'):shoot(os.path.join(opt('--shoot'),n+'.png'),int(A[A.index('--shoot')+2]),el,az,.009,samples=16)
        if opt('--icons'):shoot(os.path.join(opt('--icons'),'ic_f_'+n+'.png'),256,el,az,.022,samples=64)
