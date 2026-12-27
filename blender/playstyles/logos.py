"""Killer, explorer and manager were done again the same day (the user: crossed weapons, just a rocket, only the chef hat); the Roleplayer's masks are in masks.py.
The profession logos, second set (27 Dec 2026): each like the Wizard's (icons.py), which the user likes: one big headgear with rich detail, and a glove holding the profession's own tool.
/tmp/bl/bin/python logos.py -- killer out.png [px]   then badge.py puts it into its badge. Killer, automator, miner, explorer, manager, roleplayer, completionist"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import inspect,inkkit
from inkkit import *
from mathutils import geometry as MG
argv=sys.argv[sys.argv.index('--')+1:];WHICH,OUT=argv[0],argv[1];PX=int(argv[2]) if len(argv)>2 else 720
# the same three tones, with a soft fall of light in the lit part and a deeper foot: rounder than flat paint
_s=inspect.getsource(inkkit.material).replace("base=mix(lit,mul(col,(.50,.42,.66,1)),col)",
 "soft=nd('ShaderNodeMapRange');L.new(d,soft.inputs[0]);soft.inputs[1].default_value=.12;soft.inputs[2].default_value=.80;soft.inputs[3].default_value=0;soft.inputs[4].default_value=1;col1=mix(soft.outputs[0],mul(col,(.80,.70,.80,1)),mul(col,(1.05,1.04,1.0,1)));dk=nd('ShaderNodeMapRange');L.new(d,dk.inputs[0]);dk.inputs[1].default_value=-.9;dk.inputs[2].default_value=.12;dk.inputs[3].default_value=0;dk.inputs[4].default_value=1;base=mix(lit,mix(dk.outputs[0],mul(col,(.30,.24,.48,1)),mul(col,(.52,.42,.64,1))),col1)")
exec(_s,inkkit.__dict__)
reset();R=random.Random(4);WOOD,WD2,STEEL,DARK,GOLD,RED=0xb8743a,0x8a4f26,0xc3ccd8,0x4a4d5e,0xffc531,0xe2402f;CREAM=0xfff1b8
X90=(math.pi/2,0,0);sin,cos,rad=math.sin,math.cos,math.radians
# ---- surfaces: S(a,z) → point; a in degrees round the head, 0 = the front (towards the viewer), + = his left (right in the picture)
def skin(S,z0,z1,col,grp,a0=-180,a1=180,na=72,nz=30,thick=0):
    V=[];F=[];closed=a1-a0>=360
    m=na if closed else na+1
    for j in range(nz+1):
        for i in range(m):V.append(S(a0+(a1-a0)*i/na,z0+(z1-z0)*j/nz))
    for j in range(nz):
        for i in range(na):k=(i+1)%m;F.append((j*m+i,j*m+k,(j+1)*m+k,(j+1)*m+i))
    return shell(V,F,col,grp,thick)
def shell(V,F,col,grp,thick=0,smooth=True):
    bm=bmesh.new();vs=[bm.verts.new(v) for v in V]
    for f in F:
        try:bm.faces.new([vs[i] for i in f])
        except ValueError:pass
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if thick:
        g=bmesh.ops.solidify(bm,geom=bm.faces[:]+bm.edges[:]+bm.verts[:],thickness=thick);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return mkit._fin(mkit._obj(bm),col,grp,0,smooth,split=60)
def nrm(S,a,z):
    p=S(a,z);u=S(a+.5,z)-S(a-.5,z);v=S(a,z+.005)-S(a,z-.005);n=u.cross(v)
    return n.normalized() if n.length>1e-9 else Vector((0,0,1))
def wrap(poly,S,col,grp,off=.012,step=.045,k=.0085,th=.02):
    """a shape (outline in degrees, height) laid on the surface, `off` out from it"""
    P=[Vector((a*k,z)) for a,z in poly];n=len(P);x0,x1=min(p.x for p in P),max(p.x for p in P);y0,y1=min(p.y for p in P),max(p.y for p in P);Q=[]
    for i in range(n):
        a,b=P[i],P[(i+1)%n];m=max(1,int((b-a).length/step))
        for j in range(m):Q.append(a.lerp(b,j/m))
    ne=len(Q);E=[(i,(i+1)%ne) for i in range(ne)];y=y0+step/2
    while y<y1:
        x=x0+step/2
        while x<x1:
            if inside(x,y,Q):Q.append(Vector((x,y)))
            x+=step
        y+=step
    r=MG.delaunay_2d_cdt(Q,E,[list(range(ne))],1,1e-5);vs,fs=r[0],r[2]
    A=[];B=[]
    for p in vs:s=S(p.x/k,p.y);m=nrm(S,p.x/k,p.y);A.append(s+m*off);B.append(s+m*(off-th))
    F=[tuple(f) for f in fs];N=len(vs);W=[(i,(i+1)%ne,(i+1)%ne+N,i+N) for i in range(ne)] if len(vs)>=ne else []
    return shell(A+B,F+[tuple(i+N for i in f[::-1]) for f in F]+W,col,grp)
def inside(x,y,Q):
    c=False;n=len(Q)
    for i in range(n):
        a,b=Q[i],Q[i-1]
        if (a.y>y)!=(b.y>y) and x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x:c=not c
    return c
def line(poly,S,r,col,grp,off=.01,closed=True):
    P=[S(a,z)+nrm(S,a,z)*off for a,z in (list(poly)+[poly[0]] if closed else poly)];return hose(P,r,col,grp)
def rivets(L,S,r,col,grp,off=.0):
    for a,z in L:sph(r,S(a,z)+nrm(S,a,z)*off,col,grp,seg=12,ring=8)
def profile(P):
    """r(z) through points, smooth"""
    P=sorted(P,key=lambda p:p[1])
    def f(z):
        if z<=P[0][1]:return P[0][0]
        for i in range(len(P)-1):
            if z<=P[i+1][1]:
                a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)];t=(z-b[1])/(c[1]-b[1]);return max(0,.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t*t+(3*b[0]-a[0]-3*c[0]+d[0])*t**3))
        return P[-1][0]
    return f
def dome(R0,H,p=2.0):return lambda z:R0*max(0,1-(max(0,z)/H)**p)**(1/p)
def ell(a,r,z,ex=1,ey=1):t=rad(a);return Vector((sin(t)*r*ex,-cos(t)*r*ey,z))
def fist_tool(loc,ang,s=3.3,tilt=0,end=(1.35,None,-1.15),sag=.3):
    place('TOOL',(0,-.028,.03),(0,90,0),1/s,to='H');put_glove('fist',loc,(tilt,ang,0),s,end=end,sag=sag)
def sparkle(L):
    gloss(0)
    for x,z,r,c in L:flat(star(4,r,r*.33,x,z),c,'done',-.9,.03)
def lines(L,col=0xffffff,w=.05):
    for (x0,z0,x1,z1) in L:
        d=Vector((x1-x0,z1-z0));p=Vector((-d.y,d.x)).normalized()*w;flat([(x0+p.x,z0+p.y),(x1,z1),(x0-p.x,z0-p.y)],col,'done',.6,.02)
def burst(x,z,y,s,cols,n=9,rot=.1):
    gloss(0)
    for i,(k,c) in enumerate(zip((.36,.27,.17,.09),cols)):flat(star(n,k,k*.46,rot=rot+i*.17),c,'z',.03-.03*i,.04)
    place('z',(x,y,z),(0,0,0),s)
W=0xffffff
# ================= the seven =================
def killer():
    """a longsword and a battle axe, crossed (the user: "two weapons crossed forming an X")"""
    ST,SD,LE=0xdbe3ee,0x8e9ab2,0x7a3f22;gloss(0)
    # the sword: a blade with a ridge down its middle, along z
    def blade(P,th,col,g):
        """P (half width, z): four sides that meet in a ridge"""
        V=[];F=[]
        for w,z in P:V+=[Vector((-w,0,z)),Vector((0,-th*min(1,w/.10),z)),Vector((w,0,z)),Vector((0,th*min(1,w/.10),z))]
        for i in range(len(P)-1):
            for j in range(4):F.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
        F.append((0,1,2,3));return shell(V,F,col,g,smooth=False)
    blade([(.135,-.40),(.130,.30),(.122,.90),(.112,1.12),(.002,1.40)],.075,ST,'s')
    flat([(.004,-.38),(.036,-.38),(.030,.82),(.004,.98)],SD,'s',-.079,.012);flat([(-.036,-.38),(-.004,-.38),(-.004,.98),(-.030,.82)],0xf4f8fd,'s',-.079,.012)
    gloss(1);hose([(-.40,0,-.33),(-.30,0,-.41),(-.12,0,-.45),(.12,0,-.45),(.30,0,-.41),(.40,0,-.33)],.060,GOLD,'s')
    for x in(-.41,.41):sph(.085,(x,0,-.315),GOLD,'s',seg=24,ring=16)
    box(.24,.17,.17,(0,0,-.43),0xf0a51c,'s',bev=.04);gem(.085,0xff3f62,'s',(0,-.10,-.43),(90,0,0),n=8,tall=.6)
    tube([(0,0,-.50),(0,0,-.98)],.062,LE,'s');
    for k in range(6):torus(.063,.017,(0,0,-.565-.070*k),0x4a2415,'s',n=22)
    sph(.115,(0,0,-1.05),GOLD,'s',seg=28,ring=18);cyl(.060,.26,(0,0,-1.05),0xff3f62,'s',rot=X90,n=24,bev=.02)
    # the axe: two broad blades on an ash handle with iron bands
    gloss(0);tube([(0,0,-1.10),(.012,0,-.4),(-.008,0,.3),(0,0,1.16)],.066,WOOD,'a')
    for z in(-.98,-.91,-.84,-.77,-.70,-.63):torus(.068,.020,(0,0,z),0x5a2f18,'a',n=22)
    gloss(1);sph(.10,(0,0,-1.12),SD,'a',seg=24,ring=16);cyl(.105,.52,(0,0,.86),0x5b6680,'a',n=32,bev=.02)
    for z in(.63,.86,1.09):torus(.108,.026,(0,0,z),GOLD,'a',n=32)
    lathe([(.075,1.10),(.085,1.16),(.045,1.24),(.0,1.40)],ST,'a',n=24)
    for s in(-1,1):
        n=22;arc=[(s*(.62+.055*math.cos(math.pi*(i/n-.5))**1.0*0+.10*math.sin(math.pi*i/n)-.10),.86+.50*math.cos(math.pi*i/n)) for i in range(n+1)]
        up=[(s*(.09+.43*t),.86+.115+.385*t**2.1) for t in(0,.25,.5,.75)];dn=[(x,1.72-z) for x,z in up[::-1]]
        body=up+arc+dn;flat(body if s>0 else body[::-1],0x9aa6bd,'a',-.045,.09,bev=.02)
        edge=arc+[(x-s*(.115+.03*math.sin(math.pi*i/n)),.86+(z-.86)*.80) for i,(x,z) in list(enumerate(arc))[::-1]]
        flat(edge if s>0 else edge[::-1],0xf1f5fb,'a',-.056,.112,bev=.008)
        nut((s*.235,-.05,.86),.050,GOLD,'a',rot=X90,h=.05)
    gloss(0)
    place('a',(.03,.30,-.06),(0,-45,0),.88);place('s',(-.03,-.10,-.06),(0,45,0),.95)
def revolver():
    """grip along z through the origin, the barrel towards +x"""
    gloss(1);ST,SD=0xd2dae6,0x7d879c
    flat([(-.10,.26),(.08,.26),(.10,.10),(.05,-.16),(.02,-.36),(-.15,-.38),(-.17,-.14)],0x8a4524,'TOOL',-.075,.15,bev=.03);cyl(.035,.17,(-.03,0,-.02),GOLD,'TOOL',rot=X90)
    box(.50,.15,.26,(.12,0,.36),ST,'TOOL',bev=.03);cyl(.155,.27,(.13,0,.38),SD,'TOOL',rot=(0,math.pi/2,0),n=28,bev=.02)
    for k in range(6):a=TAU*k/6;rod((.0,cos(a)*.150,.38+sin(a)*.150),(.27,cos(a)*.150,.38+sin(a)*.150),.026,DARK,'TOOL')
    cyl(.075,.62,(.62,0,.42),ST,'TOOL',rot=(0,math.pi/2,0),n=28);cyl(.10,.10,(.92,0,.42),GOLD,'TOOL',rot=(0,math.pi/2,0),n=28,bev=.02);cyl(.050,.04,(.965,0,.42),INK,'TOOL',rot=(0,math.pi/2,0),n=24);cyl(.045,.46,(.52,0,.30),SD,'TOOL',rot=(0,math.pi/2,0),n=20)
    flat([(.80,.48),(.90,.48),(.88,.58),(.84,.58)],GOLD,'TOOL',-.02,.04);flat([(-.13,.44),(-.03,.44),(-.09,.55),(-.20,.62),(-.22,.55)],SD,'TOOL',-.035,.07,bev=.012)
    hose([(.14,0,.22),(.23,0,.16),(.21,0,.05),(.08,0,.05)],.022,ST,'TOOL');gloss(0)
def automator():
    # an engineer's cap of leather with brass goggles, a cog behind; a spanner that has just hit the spot
    LE,LD=0xa8582c,0x74381c
    gloss(1);gear(.62,.80,12,.16,0x5a6b86,'g',hub=DARK,holes=6);place('g',(-.62,.95,.42),(0,12,0),.86);gear(.36,.48,9,.15,0x36b8c4,'g2',hub=DARK,holes=0);place('g2',(.30,.95,.72),(0,8,0),.80);gloss(0)
    pr=lambda z:.56*(1-(max(0,z)/.74)**2.5)**(1/2.5) if z<.74 else 0
    S=lambda a,z:ell(a,pr(z)*(1+.018*abs(cos(rad(a*3)))),z,1.02,1.10)
    gloss(1);skin(S,0,.739,LE,'h',nz=40);gloss(0)
    for a in(0,60,120,180,-60,-120):line([(a+30,.20+.52*t/12) for t in range(13)],S,.012,LD,'h',.004,False)
    for a in(0,60,-60,):
        for t in range(9):
            for q in(-3.2,3.2):sph(.0095,S(a+30+q*(1+.2*t),.23+.052*t)+nrm(S,a+30,.23+.052*t)*.004,0xf4c88a,'h',seg=8,ring=6)
    gloss(1);lathe([(0,.735),(.05,.75),(.075,.735),(.07,.71),(0,.70)],GOLD,'h');
    skin(lambda a,z:ell(a,.575+.012*sin(math.pi*(z/.17)),z,1.02,1.10),.0,.17,LD,'h',nz=8);line([(a,.02) for a in range(-180,181,6)],lambda a,z:ell(a,.582,z,1.02,1.10),.022,GOLD,'h',0,False);line([(a,.165) for a in range(-180,181,6)],lambda a,z:ell(a,.582,z,1.02,1.10),.018,GOLD,'h',0,False)
    # the peak
    V=[];F=[];na,nr=28,6
    for j in range(nr+1):
        for i in range(na+1):
            a=-78+156*i/na;u=j/nr;w=.30*cos(rad(a*.98))**.55;p=ell(a,.575+w*u,.015-.13*u*u*cos(rad(a*.8)),1.02,1.10);V.append(p)
    for j in range(nr):
        for i in range(na):k=j*(na+1)+i;F.append((k,k+1,k+na+2,k+na+1))
    shell(V,F,LD,'h',.035);line([(-78+156*i/40,0) for i in range(41)],lambda a,z:ell(a,.575+.30*max(0,cos(rad(a*.98)))**.55,.015-.13*cos(rad(a*.8)),1.02,1.10),.022,0xc8813f,'h',0,False)
    # the goggles, pushed up on the front
    T=lambda a,z:ell(a,.60,z,1.02,1.12);skin(lambda a,z:T(a,z)+Vector((0,0,.10*cos(rad(a)))),.16,.27,0x3a2a3c,'h',nz=3)
    for s in(-1,1):
        q=Matrix.Rotation(rad(s*24),4,'Z')@Matrix.Rotation(rad(-14),4,'X')
        cyl(.215,.20,(0,-.62,.36),0xb9702a,'q',rot=X90,n=44,bev=.02);torus(.212,.040,(0,-.735,.36),0xf0a63c,'q',rot=X90,n=48);cyl(.182,.05,(0,-.735,.36),0x1ea9b8,'q',rot=X90,n=44,bev=.015)
        flat([(-.13,.40),(-.05,.50),(.02,.515),(-.11,.335)],0xc8fff8,'q',-.772,.012);flat([(.035,.235),(.085,.27),(.10,.315),(.05,.25)],0x7ff0ea,'q',-.772,.012)
        for k in range(8):a=TAU*(k+.5)/8;sph(.022,(cos(a)*.212,-.775,.36+sin(a)*.212),CREAM,'q',seg=10,ring=8)
        for o in GROUPS.pop('q'):o.data.transform(q@o.matrix_world);o.matrix_world=Matrix.Identity(4);GROUPS.setdefault('h',[]).append(o)
    hose([(-.07,-.70,.33),(0,-.74,.37),(.07,-.70,.33)],.035,0xf0a63c,'h')
    place('h',(-.30,.2,-.62),(10,-8,14),1.12)
    # the spanner
    gloss(1);o=[(-.07,-.62),(.07,-.62),(.075,.34),(.13,.42),(.235,.52),(.25,.68),(.19,.86),(.085,.90),(.085,.68),(0,.62),(-.085,.68),(-.085,.90),(-.19,.86),(-.25,.68),(-.235,.52),(-.13,.42),(-.075,.34)]
    flat(o,0xd2dae6,'TOOL',-.05,.10,bev=.022);flat([(-.028,-.30),(.028,-.30),(.028,.32),(-.028,.32)],0x8f9ab0,'TOOL',-.056,.02);nut((0,0,.80),.080,GOLD,'TOOL',rot=X90,h=.12);gloss(0)
    fist_tool((.62,-.95,-.72),-98,2.7)
    burst(.66,.33,-.75,.62,(0x25d3e6,W,GOLD,W),8);sparkle([(.86,.62,.13,GOLD),(-.98,-.10,.11,W),(1.0,.05,.08,CREAM)])
def miner():
    # a miner's helmet with its lamp burning, on a heap of gold and stones; the pickaxe
    Y,YD=0xffb81f,0xe08a12;gloss(1)
    pr=dome(.56,.60,2.2);S=lambda a,z:ell(a,pr(z),z,1.0,1.16)
    skin(S,0,.5995,Y,'h',nz=36)
    for a0 in(0,-34,34):# the ribs along the top
        line([(a0*(1 if t<=10 else 1),0) for t in range(2)],S,.001,YD,'h',0,False) if False else hose([Vector((sin(rad(a0))*.5*.98*(1 if a0 else 0)*cos(rad(t-90)) if False else a0/34*.20*(1-.25*abs(cos(rad(t)))),-cos(rad(t))*(.65-.06*abs(a0/34)),sin(rad(t))*(.605-.045*abs(a0/34)))) for t in range(12,171,8)],.040 if a0==0 else .028,YD if a0 else 0xffd45a,'h')
    # the brim, broad in front
    V=[];F=[];n,m=72,7
    for j in range(m+1):
        for i in range(n):
            a=-180+360*i/n;u=j/m;w=.13+.16*max(0,cos(rad(a)))**1.5;V.append(ell(a,.555+w*u,.02-.045*u-.05*u*u*max(0,cos(rad(a))),1,1.16))
    for j in range(m):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    shell(V,F,Y,'h',.03);line([(a,0) for a in range(-180,181,5)],lambda a,z:ell(a,.555+.13+.16*max(0,cos(rad(a)))**1.5,-.025-.05*max(0,cos(rad(a))),1,1.16),.024,YD,'h',0,False)
    skin(lambda a,z:ell(a,.572,z,1,1.16),.02,.12,0x5a2f18,'h',nz=3);rivets([(a,.07) for a in range(-160,181,20) if abs(a)>30],lambda a,z:ell(a,.575,z,1,1.16),.020,CREAM,'h',.006)
    # scratches and a dent make it his
    gloss(0);wrap([(48,.30),(62,.27),(63,.285),(49,.32)],S,YD,'h',.006,th=.01);wrap([(52,.36),(60,.34),(61,.352),(53,.375)],S,YD,'h',.006,th=.01);gloss(1)
    # the lamp
    q=Matrix.Rotation(rad(-8),4,'X');box(.22,.10,.30,(0,-.66,.24),0x5a2f18,'q',bev=.02);cyl(.10,.20,(0,-.72,.30),0x6a7288,'q',rot=X90,n=32);cyl(.17,.12,(0,-.84,.30),0x9aa5ba,'q',rot=X90,n=44,r2=.235,bev=.012);torus(.232,.032,(0,-.905,.30),0xe6ecf4,'q',rot=X90,n=48);cyl(.205,.03,(0,-.90,.30),0xfff3b0,'q',rot=X90,n=44);cyl(.125,.03,(0,-.915,.30),W,'q',rot=X90,n=36)
    for k in range(6):a=TAU*k/6;sph(.02,(cos(a)*.235,-.93,.30+sin(a)*.235),DARK,'q',seg=10,ring=8)
    for o in GROUPS.pop('q'):o.data.transform(q@o.matrix_world);o.matrix_world=Matrix.Identity(4);GROUPS.setdefault('h',[]).append(o)
    place('h',(-.22,.22,-.28),(12,-9,-24),1.12);gloss(0)
    # its light
    lines([(-1.0,.36,-1.13,.66),(-.76,.42,-.76,.78),(-1.13,.14,-1.26,.26)],0xfff3b0,.055)
    # the heap
    for x,y,z,r,sd in((-.80,.35,-.92,.34,1),(-.30,.40,-1.00,.36,2),(.20,.4,-1.0,.34,5)):rock(r,(x,y,z),0x767c94 if sd%2 else 0x5f6580,'done',seed=sd)
    gloss(1)
    for x,y,z,r,sd in((-.58,-.35,-.80,.15,11),(-.86,-.25,-.70,.12,12),(-.22,-.45,-.90,.16,13),(.10,-.35,-.80,.14,14)):nugget(r,(x,y,z),sd)
    gem(.19,0xff3f62,'done',(-.40,-.5,-.72),(66,18,20),n=8,tall=1.1);gem(.17,0x2ea8ff,'done',(-.74,-.5,-.92),(64,-18,5),n=8,tall=1.1);gem(.14,0x35d67c,'done',(-.02,-.6,-.98),(64,10,0),n=6,tall=1.15)
    for o in GROUPS['done']:o.location.z+=.12
    # the pickaxe
    tube([(0,0,-.60),(.01,0,0),(0,0,.90)],.052,WOOD,'TOOL')
    for z in(-.46,-.39,-.32):torus(.054,.018,(0,0,z),0x5a2f18,'TOOL',n=20)
    V=[];F=[];n=40
    for i in range(n+1):
        u=-1+2*i/n;x=u*.72;z=.88-.40*abs(u)**2.1;e=1-abs(u)**2.6;h=.018+.092*e**.6;w=.012+.070*e**.6
        t=Vector((1,0,-.40*2.1*abs(u)**1.1*(1 if u>0 else -1)/.72)).normalized();up=Vector((-t.z,0,t.x))
        for dx,dz in((0,1),(1,.35),(1,-.35),(0,-1),(-1,-.35),(-1,.35)):V.append(Vector((x,0,z))+up*(dz*h)+Vector((0,dx*w,0)))
    for i in range(n):
        for j in range(6):F.append((i*6+j,i*6+(j+1)%6,(i+1)*6+(j+1)%6,(i+1)*6+j))
    shell(V,F,0xcfd8e6,'TOOL',smooth=False);box(.19,.20,.23,(0,0,.875),0x4f586e,'TOOL',bev=.03);nut((0,-.105,.875),.045,GOLD,'TOOL',rot=X90,h=.03);gloss(0)
    fist_tool((.56,-.85,-.66),-102,2.95)
    sparkle([(.98,.46,.12,W),(.02,.84,.12,GOLD),(-.98,-.34,.08,W)])
def explorer():
    """just a rocket (the user)"""
    CR,CD,RD,GL=0xfff4dc,0xe2cba8,0xe8402f,0x2a9fd6;gloss(1)
    pr=profile([(.24,-.62),(.33,-.45),(.405,-.15),(.42,.12),(.385,.42),(.30,.68),(.185,.88),(.085,1.0),(0,1.07)]);S=lambda a,z:ell(a,pr(z),z)
    skin(S,-.62,.60,CR,'r',nz=44);skin(S,.60,1.066,RD,'r',nz=24)
    for z,r,c in((.60,.030,GOLD),(-.60,.034,GOLD),(-.40,.018,CD)):line([(a,z) for a in range(-180,181,6)],S,r,c,'r',.004,False)
    skin(lambda a,z:S(a,z)+nrm(S,a,z)*.010,-.34,-.20,RD,'r',nz=5)
    lathe([(0,1.04),(.030,1.05),(.024,1.16),(.0,1.16)],GOLD,'r',n=20);sph(.055,(0,0,1.20),GOLD,'r',seg=24,ring=16)
    rivets([(a,.52) for a in range(-160,181,20)],S,.017,CD,'r',.004);rivets([(a,-.50) for a in range(-160,181,20)],S,.017,CD,'r',.004)
    for a in(-62,62):line([(a,-.16+.66*t/10) for t in range(11)],S,.009,CD,'r',.004,False)
    # the porthole
    q=Matrix.Rotation(rad(3),4,'X');y=-pr(.20);cyl(.235,.10,(0,y,.20),0xd98a14,'q',rot=X90,n=52,bev=.02);torus(.205,.046,(0,y-.055,.20),GOLD,'q',rot=X90,n=52);cyl(.180,.05,(0,y-.045,.20),GL,'q',rot=X90,n=48,bev=.01)
    k=y-.078;flat([(cos(rad(t))*.165,.20+sin(rad(t))*.165) for t in range(205,336,10)]+[(cos(rad(t))*.165,.17+sin(rad(t))*.07) for t in range(335,204,-10)],0x1a6ea6,'q',k,.012)
    flat([(-.125,.235),(-.07,.325),(-.025,.345),(-.10,.19)],0xd9f7ff,'q',k-.006,.012);flat([(.005,.345),(.03,.345),(-.07,.165),(-.09,.18)],0xd9f7ff,'q',k-.006,.012)
    for i in range(8):a=TAU*(i+.5)/8;sph(.020,(cos(a)*.215,y-.085,.20+sin(a)*.215),CREAM,'q',seg=10,ring=8)
    place('q',to='r')
    # fins: swept back, thick at the hull
    for a in(-90,90):
        O=[(.24,-.02),(.42,-.12),(.60,-.36),(.70,-.68),(.69,-.98),(.60,-.84),(.46,-.68),(.24,-.58)];C=[]
        for i in range(len(O)):
            p0,p1,p2,p3=[Vector(O[(i+d)%len(O)]) for d in(-1,0,1,2)]
            for t in(0,.25,.5,.75):C.append(tuple(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)) if i not in(4,7,0) else tuple(p1.lerp(p2,t)))
        flat(C,RD,'f',-.050,.10,bev=.03)
        for o in GROUPS.pop('f'):o.data.transform(Matrix.Rotation(rad(-a if a else -90),4,'Z')@Matrix.Rotation(rad(0),4,'X')@o.matrix_world) if a==0 else o.data.transform(Matrix.Rotation(rad(0 if a>0 else 180),4,'Z')@o.matrix_world);o.matrix_world=Matrix.Identity(4);GROUPS['r'].append(o)
    # the nozzle and its fire
    lathe([(.17,-.60),(.15,-.68),(.20,-.80),(.235,-.86),(.20,-.86),(.12,-.70),(0,-.70)],0x5b6680,'r',n=40,split=50);torus(.222,.022,(0,0,-.85),0x9aa6bd,'r',n=40);gloss(0)
    for r,l,c,yy in((.215,.80,0xff7a1c,0),(.150,.56,0xffc531,-.20),(.085,.34,0xffffff,-.30)):
        o=[(-r*.80,-.86),(-r*1.02,-.86-l*.24),(-r*.62,-.86-l*.55),(-r*.70,-.86-l*.80),(-r*.22,-.86-l*.68),(0,-.86-l),(r*.26,-.86-l*.70),(r*.74,-.86-l*.84),(r*.62,-.86-l*.52),(r*1.02,-.86-l*.24),(r*.80,-.86)]
        C=[]
        for i in range(len(o)-1):
            p0,p1,p2,p3=[Vector(o[max(0,min(len(o)-1,i+d))]) for d in(-1,0,1,2)]
            for t in(0,.25,.5,.75):C.append(tuple(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)))
        C.append(o[-1]);flat(C,c,'r',yy,.04)
    place('r',(.10,0,.12),(8,36,0),1.0)
def manager():
    """only a chef's hat (the user: "only the plate or only the chef hat but not both")"""
    WH,SH=0xfffaf0,0xe9dcd2;gloss(0)
    L=[(0,0,.92,.42)]+[(cos(TAU*k/8+.39)*.44,sin(TAU*k/8+.39)*.42,.74+.05*(k%2),.285) for k in range(8)]+[(cos(TAU*k/5-1.2)*.25,sin(TAU*k/5-1.2)*.22,1.12,.27) for k in range(5)]
    for x,y,z,r in L:sph(r,(x-.12*max(0,z-.6),y,z),WH,'h',seg=48,ring=32,sc=(1,1,.96))
    pr=profile([(.46,0),(.46,.16),(.48,.34),(.54,.52),(.60,.70)]);S=lambda a,z:ell(a,pr(z)*(1+.024*cos(rad(a*18))*min(1,max(0,(z-.27)*5))),z,1,1)
    skin(S,.20,.66,WH,'h',na=288,nz=18);gloss(1);B=lambda a,z:ell(a,.482+.010*sin(math.pi*z/.27),z);skin(B,0,.27,0xd8342c,'h',nz=8)
    for z in(.0,.27):line([(a,z) for a in range(-180,181,6)],B,.028,GOLD,'h',.0,False)
    lathe([(.46,.0),(.42,-.02),(.0,-.02)],SH,'h');gloss(0)
    place('h',(.05,.1,-.72),(9,8,0),1.22)
def roleplayer():
    # a felt hat with a band and a ticket in it; a laughing mask on a stick
    FE,FD=0x4b3f8f,0x352b6b;gloss(0)
    def S(a,z):
        u=max(0,min(1,z/.62));r=.50-.09*u-(.03*math.sin(u*math.pi));ex,ey=.98,1.18
        p=ell(a,r,z,ex,ey);return p
    def top(x,y):
        # the crown's top: a crease along the middle, two pinches in front
        q=(x/.40)**2+(y/.48)**2;h=.62+.07*(1-q)-.20*math.exp(-(x/.115)**2)*max(0,1-q)**.5
        return h
    V=[];F=[];n=84;ns=26
    def crown(i,j):
        a=-180+360*i/n
        if j<=16:
            z=.62*j/16;p=S(a,z);pin=.10*math.exp(-((abs(a)-34)/15)**2)*(z/.62)**1.4;p.x*=1-pin*1.2;p.y*=1-pin*.6;return p
        u=1-(j-16)/(ns-16);b=S(a,.62);pin=.10*math.exp(-((abs(a)-34)/15)**2);b.x*=1-pin*1.2;b.y*=1-pin*.6;x,y=b.x*u,b.y*u;k=1-u;e=min(1,k*4);return Vector((x,y,.62+(top(x,y)-.62)*e+.035*math.sin(min(1,k*3)*math.pi)*(1)))
    for j in range(ns+1):
        for i in range(n):V.append(crown(i,j))
    for j in range(ns):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    gloss(0);shell(V,F,FE,'h')
    # the brim: down over the eyes in front, up at the back
    V=[];F=[];m=9
    br=lambda a,u:ell(a,.49+.36*u,.0-.10*u*max(0,cos(rad(a)))+.16*u*u*abs(sin(rad(a)))**2+.10*u*u*max(0,-cos(rad(a))),.98,1.14)
    for j in range(m+1):
        for i in range(n):V.append(br(-180+360*i/n,j/m))
    for j in range(m):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    shell(V,F,FE,'h',.03);hose([br(a,1) for a in range(-180,181,5)],.022,FD,'h')
    skin(lambda a,z:S(a,z)*1.0+nrm(S,a,z)*.016,.02,.20,RED,'h',nz=5);line([(a,.205) for a in range(-180,181,6)],S,.010,0x9c1f28,'h',.02,False)
    flat([(-.10,.02),(.02,.055),(.02,.165),(-.10,.20)],0xff6a55,'b',0,.05,bev=.015);flat([(.02,.055),(.14,.02),(.14,.20),(.02,.165)],0xff6a55,'b',0,.05,bev=.015);box(.05,.06,.14,(.02,.02,.11),RED,'b',bev=.012)
    q=Matrix.Rotation(rad(48),4,'Z')
    for o in GROUPS.pop('b'):o.data.transform(q@Matrix.Translation((0,-.60,0))@o.matrix_world);o.matrix_world=Matrix.Identity(4);GROUPS['h'].append(o)
    # the ticket
    q=Matrix.Rotation(rad(-34),4,'Z');flat([(-.10,.08),(.10,.12),(.05,.42),(-.15,.38)],0xfff6de,'b',0,.02);flat([(-.095,.31),(.035,.336),(.028,.36),(-.10,.335)],0xc99a4a,'b',-.006,.01);flat(star(5,.055,.025,-.022,.235),GOLD,'b',-.012,.012)
    for o in GROUPS.pop('b'):o.data.transform(q@Matrix.Translation((0,-.575,0))@o.matrix_world);o.matrix_world=Matrix.Identity(4);GROUPS['h'].append(o)
    place('h',(-.30,.3,-.26),(10,-10,16),1.12)
    # the mask
    M=lambda a,z:Vector((sin(rad(a))*.42*mw(z),-cos(rad(a))*.30*mw(z)**.5,z))
    def mw(z):return max(.02,(1-(max(0,z)/.62)**2.6)**.5 if z>0 else (1-(min(.72,-z)/.72)**1.9)**.62)
    gloss(1);skin(M,-.715,.612,0xfff3d6,'m',-90,90,na=48,nz=40,thick=.03);line([(-90,z/20) for z in range(-14,13)]+[(90,z/20) for z in range(12,-15,-1)],M,.035,GOLD,'m',0)
    gloss(0);LT=(('L',-1),('R',1))
    for _,s in LT:
        e=[(s*(27+15*cos(rad(t))),.14+(.085*sin(rad(t)) if sin(rad(t))>0 else .02*sin(rad(t)))+.05*sin(rad(t))*0+.055*cos(rad(t*1))**2*-1) for t in range(0,360,12)]
        wrap(e,M,INK,'m',.012);line(e,M,.012,0xd9a441,'m',.014)
        line([(s*(12+34*t/10),.30+.085*sin(math.pi*t/10)) for t in range(11)],M,.026,INK,'m',.012,False);wrap([(s*(47+9*cos(rad(t))),-.10+.062*sin(rad(t))) for t in range(0,360,15)],M,0xff8a80,'m',.008,th=.012)
    U=[(-46+92*t/16,-.16-.05*sin(math.pi*t/16)*1.0) for t in range(17)];D=[(46-92*t/16,-.16-.33*sin(math.pi*t/16)**.8) for t in range(1,16)]
    wrap(U+D,M,INK,'m',.012);line(U+D,M,.014,0xd9a441,'m',.014);wrap([(-24+48*t/12,-.40+.05*sin(math.pi*t/12)) for t in range(13)]+[(24-48*t/12,-.40-.062*sin(math.pi*t/12)) for t in range(1,12)],M,RED,'m',.020,th=.012)
    wrap([(-40+80*t/16,-.178-.05*sin(math.pi*t/16)) for t in range(17)]+[(40-80*t/16,-.178-.115*sin(math.pi*t/16)**.7) for t in range(1,16)],M,W,'m',.022,th=.012)
    sph(.075,(0,-.33,-.03),0xfff3d6,'m',sc=(.8,1.0,1.25),seg=24,ring=16)
    place('m',(0,-.05,.80),(0,0,-8),.92,to='TOOL');gloss(1);cyl(.032,1.2,(0,0,-.30),GOLD,'TOOL',n=20);sph(.05,(0,0,-.90),GOLD,'TOOL');gloss(0)
    P=lambda s:[(s*.40,.10,.85),(s*.62,.14,.80),(s*.56,.16,.52),(s*.76,.18,.34)]
    fist_tool((.50,-.95,-.86),-96,2.7,end=(1.35,None,-1.3),sag=.1)
    sparkle([(-.94,.60,.14,GOLD),(-1.02,-.40,.09,W),(1.0,.72,.09,W),(.0,.92,.10,CREAM)])
def completionist():
    # a crown full of stones over red velvet; the cup held up
    G,GD=0xffc02e,0xd98a14;gloss(0)
    pr=lambda z:.50+.10*z;S=lambda a,z:ell(a,pr(z),z)
    for k in range(8):# the velvet, in folds
        a=rad(45*k+22);sph(.27,(cos(a)*.28,sin(a)*.28,.44),0xc02040 if k%2 else 0xd62a48,'h',seg=32,ring=22,sc=(1,1,1.15))
    sph(.33,(0,0,.60),0xd62a48,'h',seg=32,ring=22);gloss(1)
    n=8;TOP=[]
    for i in range(n*12+1):
        a=-180+360*i/(n*12);u=abs(((a+180)*n/360)%1-.5)*2;TOP.append((a,.26+.34*(1-u)**1.0*(1 if True else 0)+.0))
    V=[];F=[];N=n*12
    for j in range(7):
        for i in range(N):a,t=TOP[i];V.append(S(a,t*j/6))
    for j in range(6):
        for i in range(N):F.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    shell(V,F,G,'h',.045)
    for k in range(n):
        a=-180+360*(k+.5)/n;p=S(a,.60);sph(.072,p+Vector((0,0,.05)),0xfff1b8,'h',seg=24,ring=16);cc=(0x2ea8ff,0x35d67c)[k%2];wrap([(a+4.6*x,.345+.065*z) for x,z in((0,1.2),(1,0),(0,-1.2),(-1,0))],S,cc,'h',.035,th=.03)
    for z,r in((.02,.040),(.215,.026)):line([(a,z) for a in range(-180,181,5)],S,r,GD if z>.1 else G,'h',.012,False)
    for k in range(16):
        a=-180+360*(k+.5)/16
        if k%2:sph(.062,S(a,.118)+nrm(S,a,.118)*.012,0xff3f62,'h',seg=24,ring=16,sc=(1,1,1.05))
        else:sph(.034,S(a,.118)+nrm(S,a,.118)*.010,W,'h',seg=16,ring=12)
    # ermine
    gloss(0)
    for k in range(26):a=360*k/26;sph(.088,ell(a,.535,-.055),W,'h',seg=20,ring=14)
    for k in range(13):a=360*(k+.5)/13;sph(.022,ell(a,.625,-.05),INK,'h',seg=10,ring=8,sc=(1,1,1.8))
    # the little globe on top
    place('h',(-.30,.3,-.44),(12,-10,12),1.18)
    gloss(1);lathe([(0,.36),(.10,.37),(.27,.46),(.35,.62),(.375,.86),(.41,.90),(.41,.94),(.35,.94),(.335,.72),(0,.66)],G,'TOOL',n=56,split=50);lathe([(.085,.38),(.055,.31),(.050,.05),(.050,-.28),(.09,-.31),(.09,-.35),(.23,-.40),(.25,-.47),(0,-.47)],G,'TOOL',n=44,split=50)
    for s in(-1,1):hose([(s*.36,0,.84),(s*.52,0,.88),(s*.56,0,.72),(s*.46,0,.56),(s*.28,0,.49)],.036,0xf0a51c,'TOOL')
    q=star(5,.15,.066,0,.68);flat(q,0xfff6d8,'TOOL',-.385,.06,bev=.012);gloss(0)
    fist_tool((.56,-.95,-.72),-98,2.75,end=(1.35,None,-1.25),sag=.12)
    Q=random.Random(8)
    for k in range(13):
        a=Q.uniform(.1,2.9);r=Q.uniform(.80,1.10);x,z=cos(a)*r,sin(a)*r;w,h,t=.034,.058,Q.uniform(0,3);c,s=cos(t),sin(t)
        flat([(x+c*u-s*v,z+s*u+c*v) for u,v in((-w,-h),(w,-h),(w,h),(-w,h))],(RED,0x37b6ff,W,0xff8fd0,0x3ddc84)[k%5],'done',.95,.015)
    sparkle([(.98,.60,.14,W),(-.94,.74,.11,W),(-.62,.92,.08,CREAM)])
exec(open(os.path.join(HERE,'icons.py')).read().split('def nugget')[1].split('\ndef ')[0].join(('def nugget','')))
globals()[WHICH]();render(OUT,PX,half=1.28)
