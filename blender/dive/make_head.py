"""What he wears on his head in the sea: mask, snorkel, glass helmet, brass helmet, head lamp. Meshes <finish>_H ride on his head, _C on his trunk; x = glass, g = glows.
/tmp/bl/bin/python make_head.py -- outfolder [picture folder] [name ...]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dkit import *;import fit;from fit import *;from look import *
from make_back import STL,STD,BRS,BRD,star
D=math.radians;FA=D(-5.5)          # his face looks a touch to his right
CU,CUD=0xd9824a,0xa85a2c
def hp(a,e,r=HR):return headp(a,e,r)
def hn(p):return(Vector(p)-HC).normalized()
def loop(aw,eh,ec,n=44,sq=2.6,dent=0,ac=FA):
    """a closed line on his head like a mask's edge: half aw wide, eh high (angles), its middle at ec"""
    P=[]
    for i in range(n):
        t=TAU*i/n;c,s=math.cos(t),math.sin(t);k=(abs(c)**sq+abs(s)**sq)**(-1/sq);a=k*c*aw;e=k*s*eh
        if dent and s<0:e+=dent*math.exp(-(a/(aw*.20))**2)
        P.append((ac+a/math.cos(min(1.2,abs(ec+e))),ec+e-.10*(a/aw)**2*eh*(1 if s<0 else -.4)))
    return P
def rings(L,rs,col,g,closed=True,sharp=60,center=None):
    """a surface through copies of that line: rs = [(size, radius), ...]"""
    ac=sum(a for a,e in L)/len(L);ec=sum(e for a,e in L)/len(L);rows=[[hp(ac+(a-ac)*k,ec+(e-ec)*k,r) for a,e in L] for k,r in rs];skin(rows,col,g,caps=(False,False),sharp=sharp)
def strap(e0,e1,w,col,g,off=.0025,a0=0,a1=TAU,n=36,t=.0065,r=HR,step=1):
    """a band round his head: height e0 in front, e1 behind"""
    P=[]
    for i in range(n if a1-a0>TAU-.01 else n+1):
        a=a0+(a1-a0)*i/n;f=.5+.5*math.cos(a-FA);P.append(hp(a,e1+(e0-e1)*f,r+off))
    band(P,w,t,col,g,hn,closed=a1-a0>TAU-.01,step=step)
    return P
# ---------------------------------------------------------------- the mask
def mask():
    F,F2,K,K2=0xffb21f,0xe07c10,0x20303f,0x35506a;EC=D(15.5);L=loop(D(43),D(21.5),EC,dent=D(4.5))
    rings(L,[(1.17,HR-.002),(1.18,HR+.006),(1.12,HR+.016),(1.03,HR+.026),(.97,HR+.026)],K,'m_H')           # the rubber skirt
    rings(L,[(1.075,HR+.020),(1.095,HR+.027),(1.085,HR+.037),(1.03,HR+.043),(.955,HR+.042),(.925,HR+.034),(.93,HR+.024)],F,'m_H')     # the frame
    rings(L,[(1.045,HR+.0425),(1.03,HR+.0465),(.990,HR+.0465),(.975,HR+.0425)],F2,'m_H')
    # the glass: a shallow dome over his eyes
    ac=sum(a for a,e in L)/len(L);ec=sum(e for a,e in L)/len(L);rows=[[hp(ac+(a-ac)*k,ec+(e-ec)*k,HR+.034+.008*(1-k*k)) for a,e in L] for k in(.95,.7,.42,.16)];skin(rows,0xbfeaf6,'x_H',caps=(False,True),sharp=180)
    # light on the glass
    def st(a0,e0,a1,e1,w):shine([hp(FA+D(a0+(a1-a0)*i/5),EC+D(e0+(e1-e0)*i/5),HR+.0425) for i in range(6)],w,0xffffff,'m_H',.0012,hn)
    st(-34,-2,-24,13,.013);st(-27,-6,-15,14,.0065)
    # studs in the frame, side pods where the strap goes through
    for a in(-30,-15,0,15,30):
        i=min(range(len(L)),key=lambda j:abs(L[j][0]-FA-D(a))+(0 if L[j][1]>EC else 9));p=hp(L[i][0],EC+(L[i][1]-EC)*1.0,HR+.046);stud(p,hn(p),.0048,0xfff0b8,'m_H',7)
    for s in(-1,1):
        a=FA+s*D(51);p=hp(a,EC-D(1.5),HR+.018)
        with at(m=face(p,hn(p),(0,1,0))):
            rbox(.034,.052,.020,F,'m_H',.007,2)
            with at((s*.004,0,.0105)):rbox(.012,.034,.005,F2,'m_H',.002,1)
        p=hp(FA+s*D(60),EC-D(2),HR+.010)
        with at(m=face(p,hn(p),(0,1,0))):
            for x in(-.011,.011):
                with at((x,0,.004)):rbox(.005,.044,.007,STL,'s_H',.002,1)
            for y in(-.020,.020):
                with at((0,y,.004)):rbox(.026,.005,.007,STL,'s_H',.002,1)
    strap(D(12),D(9),.031,K2,'m_H',.0025,FA+D(55),FA+D(305),30)
    for off in(-.0085,.0085):strap(D(12)+off/HR,D(9)+off/HR,.0045,mix(K2,0xffffff,.30),'m_H',.0078,FA+D(63),FA+D(297),26,.0016)
    with at(m=face(hp(FA+PI,D(9),HR+.009),hn(hp(FA+PI,D(9))),(0,1,0))):plate(rrect(.062,.040,.012),.007,F,'m_H',.002);
    for q in(-.014,.0,.014):
        with at(m=face(hp(FA+PI,D(9),HR+.0135),hn(hp(FA+PI,D(9))),(0,1,0))),at((q,0,0)):rbox(.005,.022,.003,K,'m_H',.001,1)
# ---------------------------------------------------------------- the snorkel
def snorkel():
    Y,R,K,W=0xffd23a,0xf0412f,0x20303f,0xfff6e0
    P=[hp(FA+D(1),D(-20),HR+.024),hp(FA+D(13),D(-25),HR+.036),hp(FA+D(32),D(-25),HR+.040),hp(FA+D(54),D(-14),HR+.040),hp(FA+D(72),D(4),HR+.036),hp(FA+D(80),D(24),HR+.034),hp(FA+D(83),D(44),HR+.052)]
    p=P[-1];P+=[p+Vector((.012,.062,-.006)),p+Vector((.018,.122,-.016)),p+Vector((.016,.176,-.030))]
    # corrugated below, smooth above
    lo=[P[0]+(P[1]-P[0])*.25]+P[1:5];hi=P[4:]
    tube(lo,.0150,K,'m_H',10,6,rib=(15,.20));tube(hi,.0152,Y,'m_H',12,5)
    Q=spline(hi,5);T,N=frames(Q)
    def ringat(i,w,r,c,g='m_H'):
        with at(m=aim(Q[i],T[i])):lathe([(.0145,-w/2),(r*.94,-w/2),(r,-w/2+.002),(r,w/2-.002),(r*.94,w/2),(.0145,w/2)],c,g,14,close=False,sharp=45)
    n=len(Q);ringat(1,.018,.0200,R);ringat(4,.010,.0185,W);ringat(n-12,.030,.0174,W);ringat(n-10,.012,.0176,R);ringat(n-8,.012,.0176,W)
    # the splash guard on top: a red cap with slots
    with at(m=aim(Q[-1],T[-1])):
        lathe([(.0145,-.010),(.0235,-.008),(.0255,-.003),(.0255,.022),(.0225,.031),(.0130,.036),(0,.037)],R,'m_H',18,sharp=50)
        for k in range(6):
            with at((0,0,0),(0,TAU*k/6,0)),at((0,.0085,.0245)):rbox(.0068,.0165,.0050,0x7d1414,'m_H',.0015,1)
        with at((0,.0255,0)):torus(.0225,.0022,W,'m_H',18,5)
    # the bit, with a purge bulb below it
    p=P[0]
    with at(m=face(p,hn(p),(0,1,0))):
        with at((0,0,-.006)):rbox(.040,.020,.026,K,'m_H',.007,2)
        with at((.004,0,.010)):ball(.0205,K,'m_H',(1.1,.95,.9),14,9)
        with at((.004,-.018,.010)):cyl(.0115,.014,R,'m_H',14,.003)
    # the clip that holds it to the side of his head
    p=hp(FA+D(77),D(13),HR+.010)
    with at(m=face(p,hn(p),(0,1,0))):rbox(.026,.040,.014,K,'m_H',.005,2)
    q=hp(FA+D(77),D(13),HR+.036)
    with at(m=aim(q,T[2])):lathe([(.0150,-.014),(.0215,-.014),(.0225,-.011),(.0225,.011),(.0215,.014),(.0150,.014)],K,'m_H',14,close=False,sharp=45)
    # light along the tube
    sh=[];
    for i in range(6,n-13):sh.append(Q[i]+(Vector((.55,.1,.83))-T[i]*Vector((.55,.1,.83)).dot(T[i])).normalized()*.0154)
    shine(sh[::2],.0052,0xffffff,'m_H',.0012,lambda p:(p-min(Q,key=lambda q:(q-p).length)))
# ---------------------------------------------------------------- the lamp
def lamp():
    O,K,K2,G=0xff6a2b,0x23303c,0x3d5166,0xfff3b0;EL=D(57);A=FA
    strap(D(47),D(3),.027,O,'m_H',.0025,0,TAU,40)
    for off in(-.0072,.0072):strap(D(47)+off/HR,D(3)+off/HR,.0038,0xffd9b0,'m_H',.0080,0,TAU,40,.0014)
    # a second strap over the top, front to back
    P=[hp(A,D(56)+(D(180)-D(56)-D(3))*i/14,HR+.0025) for i in range(15)];band(P,.022,.006,O,'m_H',hn,closed=False,step=1)
    c=hp(A,D(52),HR+.004);u=hn(c);f=(hp(A,D(8))-HC).normalized()     # where it sits; which way it shines
    with at(m=face(c,u,(0,1,0))):rbox(.078,.066,.018,K,'m_H',.008,3)
    c2=c+u*.036+f*.004
    with at(m=aim(c2,f,(0,1,0))):
        # the bracket and the lamp: a fat bowl with fins, a brass rim, glass and a bulb
        lathe([(0,-.040),(.016,-.040),(.022,-.036),(.030,-.022),(.040,-.004),(.0445,.010),(.0445,.026),(.038,.026),(.030,.010),(.012,.000),(0,.0)],lambda p,n:K2,'m_H',26,sharp=45,close=False)
        for k in range(5):
            with at((0,-.030+k*.0075,0)):torus(.0245+k*.0038,.0030,K,'m_H',22,5)
        with at((0,.024,0)):torus(.0430,.0062,BRS,'s_H',28,8)
        for k in range(6):
            a=TAU*k/6;stud(Vector((math.sin(a)*.0490,.024,math.cos(a)*.0490)),(math.sin(a),.25,math.cos(a)),.0046,0xffe2a0,'s_H',7)
        with at((0,.0125,0)):lathe([(0,.0),(.034,.0),(.037,.010)],0xffffff,'g_H',22,close=False,sharp=80)
        with at((0,.010,0)):ball(.0125,G,'g_H',(1,1.15,1),12,8)
        with at((0,.0235,0)):lathe([(.0395,.0),(.030,.0055),(.016,.0085),(0,.0095)],0xe8f8ff,'x_H',22,close=False,sharp=180)
        # a cage of two bars
        for r in(0,PI/2):
            with at((0,.0265,0),(0,r,0)):tube([(-.0430,0,0),(-.026,.0085,0),(0,.0125,0),(.026,.0085,0),(.0430,0,0)],.0028,BRS,'s_H',6,3)
        with at((0,-.044,0)):cyl(.011,.012,O,'m_H',12,.003)
    for s in(-1,1):
        q=c+u*.022+Vector((s*.0400,0,0));beam_=face(q,u,(0,1,0))
        with at(m=beam_):rbox(.008,.030,.040,K,'m_H',.003,1);
        stud(q+Vector((s*.004,0,0))+u*.010,(s,0,0),.0085,STL,'s_H',8)
    # the battery behind his head and the wire to it
    b=hp(A+PI,D(3),HR+.012)
    with at(m=face(b,hn(b),(0,1,0))):
        rbox(.084,.052,.030,K,'m_H',.010,3)
        for q in(-.020,0,.020):
            with at((q,.0,.0145)):rbox(.012,.032,.005,K2,'m_H',.002,1)
        with at((.031,.014,.015)):ball(.0052,0x7dff6a,'g_H',(1,1,.7),8,6)
    W=[c+u*.020-f*.020]+[hp(A+D(12),D(66)+D(104)*i/6,HR+.0085) for i in range(7)];tube(W,.0040,K,'m_H',6,4)
# ---------------------------------------------------------------- the glass helmet
def yoke(cf,g,ytop=.588,rtop=.172,front=.462,side=.546,back=.476,n=40,bulge=.012):
    """what a helmet stands on: a shell over his shoulders, low in front and behind, high over the arms. Gives its lower edge"""
    C=Vector((-.040,0,-.078));rows=[]
    for t in(0,.12,.35,.62,1):
        ro=[]
        for i in range(n):
            a=TAU*i/n;sd=math.sin(a)**2;f=math.cos(a);yb=side*sd+(front if f>0 else back)*(1-sd);rb=.148+.044*sd;r=rb*(1-t)+rtop*t+bulge*math.sin(PI*t);y=yb*(1-t)+ytop*t+.026*math.sin(PI*t)*(1-.4*t)*(ytop-yb)/.12;ro.append(C+Vector((math.sin(a)*r,y,math.cos(a)*r)))
        rows.append(ro)
    skin(rows,cf,g,caps=(False,False),sharp=80);return C,rows
def bubble():
    W,W2,T,TD,O=0xf2f6f8,0xc2ccd4,0x25a6b0,0x1b6f80,0xff6a2b
    C,Y=yoke(lambda p,n:mix(T,TD,ss(.57,.47,p.y)*.8),'m_C',.584,.166)
    tube([p+Vector((0,-.001,0)) for p in Y[0]],.0066,W,'m_C',7,1,closed=True)
    for i in range(0,40):
        if i%2==0:p=Y[0][i]*.66+Y[1][i]*.34;q=(p-C);q.y=0;q.normalize();r_=Y[0][(i+1)%40]*.66+Y[1][(i+1)%40]*.34;band([p+q*.0010,r_+q*.0010],.0040,.0018,0xd8f4f4,'m_C',lambda p:Vector((p.x-C.x,.1,p.z-C.z)),closed=False,step=1)
    with at(C+Vector((0,.590,0))):
        lathe([(.150,-.012),(.180,-.014),(.187,-.009),(.187,.001),(.181,.006),(.150,.008)],W,'m_C',40,close=False,sharp=40)
        for k in range(8):a=TAU*(k+.5)/8;bolt(Vector((math.sin(a)*.1735,.006,math.cos(a)*.1735)),(0,1,0),.0072,STL,'s_C')
    for sd in(-1,1):          # two buttons in front
        a=sd*.30-.05;p=C+Vector((math.sin(a)*.163,.518,math.cos(a)*.163));
        with at(m=aim(p,(math.sin(a),.12,math.cos(a)))):cyl(.0125,.012,O if sd<0 else 0xffd23a,'m_C',14,.003)
    RG=.258;yb=-.206
    # the ring the glass stands in
    with at(HC+Vector((0,yb,0))):
        lathe([(.150,-.020),(.168,-.020),(.175,-.014),(.175,.004),(.170,.010),(.160,.013),(.152,.010)],T,'m_H',44,close=False,sharp=40)
        lathe([(.1755,-.010),(.1785,-.010),(.1785,.000),(.1755,.000)],W,'m_H',44,close=False)
        for s in(-1,1):          # latches
            with at((0,0,0),(0,s*D(62),0)),at((0,-.002,.178)):
                rbox(.036,.030,.014,O,'m_H',.004,2)
                with at((0,.004,.009)):rbox(.016,.014,.006,W,'m_H',.002,1)
        with at((0,0,0),(0,PI+D(0),0)),at((0,.004,.180)):    # the air goes in behind
            rbox(.052,.036,.026,W2,'s_H',.006,2)
            with at((0,.002,.018),(PI/2,0,0)):cyl(.0165,.016,BRS,'s_H',16,.003)
    # the glass
    n=30;P=[]
    a0=math.asin((yb+.008)/RG)
    for i in range(n):e=a0+(PI/2-a0)*i/(n-1);P.append((RG*math.cos(e) if i<n-1 else 0,RG*math.sin(e)))
    with at(HC):lathe(P[::2]+[P[-1]] if (n-1)%2 else P[::2],0xbfeaf6,'x_H',40,close=False,sharp=180)
    def st(a0,e0,a1,e1,w):shine([hp(D(a0+(a1-a0)*i/8),D(e0+(e1-e0)*i/8),RG+.0008) for i in range(9)],w,0xffffff,'m_H',.0014,hn)
    st(-66,2,-44,52,.017);st(-54,-6,-42,14,.0085);st(118,-6,136,30,.012);st(-100,60,-20,76,.010)
# ---------------------------------------------------------------- the brass helmet
def brass():
    RG=.256;WA=Vector((math.sin(FA)*math.cos(D(-1)),math.sin(D(-1)),math.cos(FA)*math.cos(D(-1))));OP=D(39.5)
    # the breastplate: copper, following his shoulders, with bolts round the neck
    n=40;C,rows=yoke(lambda p,nm:mix(CU,CUD,ss(.56,.45,p.y)*.55),'s_C',.588,.172,.455,.545,.470,n)
    tube([p+Vector((0,-.001,0)) for p in rows[0]],.0068,BRD,'s_C',6,1,closed=True)
    for i in range(0,n,4):p=rows[0][i]*.76+rows[1][i]*.24;q=(p-C);stud(p+Vector((q.x,0,q.z)).normalized()*.002,(q.x,.05,q.z),.0070,0xffdf94,'s_C',7)
    with at(C+Vector((0,.590,0))):
        lathe([(.150,-.012),(.180,-.014),(.187,-.009),(.187,.001),(.181,.006),(.150,.008)],BRS,'s_C',36,close=False,sharp=40)
        for k in range(8):a=TAU*(k+.5)/8;bolt(Vector((math.sin(a)*.1735,.006,math.cos(a)*.1735)),(0,1,0),.0082,BRD,'s_C')
    # a plate with a star on his chest
    p=C+Vector((-.02,.512,.166));
    with at(m=face(p,(0,.35,1),(0,1,0))):plate(rrect(.070,.034,.010),.007,BRS,'s_C',.002);
    with at(m=face(p+Vector((0,.0015,.0045)),(0,.35,1),(0,1,0))):
        for q in(-.021,0,.021):
            with at((q,0,0),(0,0,.0)):rbox(.0055,.018,.003,CUD,'s_C',.001,1)
    # the dome: a ball turned round the way the big window looks, cut off at the neck
    m=aim(HC,WA);N=36;P=[]
    for i in range(16):a=OP+(PI-OP)*i/15;P.append((RG*math.sin(a) if i<15 else 0,RG*math.cos(a)))
    bm=bmesh.new();rowsv=[]
    for r,y in P:
        rowsv.append([bm.verts.new(m@Vector((math.sin(TAU*j/N)*r,y,math.cos(TAU*j/N)*r))) for j in range(N)] if r>1e-6 else [bm.verts.new(m@Vector((0,y,0)))])
    for a,b in zip(rowsv,rowsv[1:]):
        for j in range(N):k=(j+1)%N;bm.faces.new((a[j],a[k],b[k],b[j]) if len(b)>1 else (a[j],a[k],b[0]))
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=HC+Vector((0,-.203,0)),plane_no=(0,-1,0),clear_outer=True)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);
    obj(bm,lambda p,nm:mix(CU,CUD,ss(-.04,-.20,p.y-HC.y)*.6),'s_H',80)
    # inside it's dark, so the edge of the window reads as thick
    with at(m=m):
        lathe([(RG*math.sin(OP)-.002,RG*math.cos(OP)-.004),(RG*math.sin(OP)-.012,RG*math.cos(OP)-.012),(RG*math.sin(OP)-.008,RG*math.cos(OP)+.010)],CUD,'m_H',44,close=False)
        # the window's frame: a stepped brass ring, bolts, a hinge and a wing nut
        rr=RG*math.sin(OP);yy=RG*math.cos(OP)
        lathe([(rr+.014,yy-.016),(rr+.021,yy-.004),(rr+.019,yy+.012),(rr+.010,yy+.019),(rr-.004,yy+.019),(rr-.010,yy+.012),(rr-.010,yy+.002)],BRS,'s_H',36,close=False,sharp=42)
        with at((0,yy+.0185,0)):torus(rr+.003,.0052,0xffd27a,'s_H',36,5)
        for k in range(10):a=TAU*(k+.5)/10;stud(Vector((math.sin(a)*(rr+.0175),yy+.010,math.cos(a)*(rr+.0175))),(math.sin(a),.8,math.cos(a)),.0068,0xffe3a4,'s_H',8)
        lathe([(rr-.008,yy+.006),(rr*.75,yy+.020),(rr*.45,yy+.029),(0,yy+.033)],0xbfeaf6,'x_H',36,close=False,sharp=180)
        def gl(x0,z0,x1,z1,w):
            Q=[]
            for i in range(7):t=i/6;x=x0+(x1-x0)*t;z=z0+(z1-z0)*t;q=math.hypot(x,z)/rr;Q.append(Vector((x,yy+.0345-.028*q*q,z)))
            shine(Q,w,0xffffff,'m_H',.0014,(0,1,0))
        s=1
    # in the window's own frame: x to a side, z down/up; work the strokes out on the face plane instead
    X=Vector((0,1,0)).cross(WA).normalized();U=WA.cross(X).normalized();ctr=HC+WA*(RG*math.cos(OP));rr=RG*math.sin(OP)
    def onw(x,y,o=.0012):q=math.hypot(x,y)/rr;return ctr+X*x+U*y+WA*(.033-.027*q*q+o)
    shine([onw(-.108+.040*t/6,.020+.074*t/6) for t in range(7)],.0165,0xffffff,'m_H',.0014,WA);shine([onw(-.086+.034*t/6,.008+.066*t/6) for t in range(7)],.0080,0xffffff,'m_H',.0014,WA)
    # hinge on his left, wing nut on his right
    for sd in(-1,1):
        q=ctr+X*(sd*(rr+.022))+WA*.006
        if sd>0:
            for dy in(-.020,0,.020):
                with at(m=aim(q+U*dy,U)):cyl(.0110,.0175,BRD if dy else BRS,'s_H',12,.002)
        else:
            with at(m=aim(q,WA)):
                cyl(.0125,.022,BRD,'s_H',12,.002)
                with at((0,.016,0)):
                    ball(.0100,BRS,'s_H',(1,.9,1),12,8)
                    for z in(-1,1):
                        with at((0,.007,z*.014),(z*.5,0,0)):rbox(.006,.016,.018,BRS,'s_H',.0025,2)
    # side windows with bars, one on top
    for a,e,r in((FA+D(90),D(6),.052),(FA-D(90),D(6),.052),(FA,D(68),.036)):
        c=hp(a,e,RG-.004);u=hn(c)
        with at(m=aim(c,u,(0,1,0))):
            lathe([(r+.020,-.012),(r+.018,.004),(r+.013,.011),(r-.002,.012),(r-.006,.004)],BRS,'s_H',24,close=False,sharp=42);cyl(r,.006,0x3f8794,'m_H',20,.0005,seg=1)
            for k in range(6):an=TAU*(k+.5)/6;stud(Vector((math.sin(an)*(r+.0115),.0095,math.cos(an)*(r+.0115))),(math.sin(an)*.3,1,math.cos(an)*.3),.0052,0xffe3a4,'s_H',7)
            for q in((-1,1) if r>.04 else (0,)):
                with at((q*r*.36,0,0)):tube([(0,.004,-r*.98),(0,.018,-r*.55),(0,.022,0),(0,.018,r*.55),(0,.004,r*.98)],.0056,BRS,'s_H',6,1)
            for q in((-1,1) if r>.04 else (0,)):
                with at((0,0,q*r*.36)):tube([(-r*.98,.004,0),(-r*.55,.018,0),(0,.022,0),(r*.55,.018,0),(r*.98,.004,0)],.0056,BRS,'s_H',6,1)
    # seams: a band over the top from ear to ear, studded, and one round the back
    B=[hp(FA+D(90),D(6)+(PI-2*D(6))*0,RG)];B=[]
    for i in range(25):
        t=i/24;an=D(24)+(PI-2*D(24))*t;B.append(HC+Vector((math.cos(an)*math.cos(FA),math.sin(an),-math.cos(an)*math.sin(FA)))*RG-Vector((0,0,.0)))
    ax=Vector((math.cos(FA),0,-math.sin(FA)))
    B=[HC+Matrix.Rotation(D(-14),3,ax)@(p-HC) for p in B];band(B,.020,.0045,BRS,'s_H',hn,closed=False,step=1)
    for i in range(1,24,3):stud(B[i]+hn(B[i])*.0040,hn(B[i]),.0052,0xffe3a4,'s_H',7)
    B=[hp(FA+D(52)+D(256)*i/30,D(-24),RG) for i in range(31)];band(B,.018,.0040,BRS,'s_H',hn,closed=False,step=1)
    for i in range(1,30,3):stud(B[i]+hn(B[i])*.0036,hn(B[i]),.0048,0xffe3a4,'s_H',7)
    # where the hose goes on behind, the spit cock, a dent and a scratch
    c=hp(FA+PI,D(2),RG);u=hn(c)
    with at(m=aim(c,u,(0,1,0))):
        cyl(.034,.014,BRS,'s_H',20,.003)
        with at((0,.014,0)):cyl(.0235,.022,BRD,'s_H',8,.002,seg=1)
        with at((0,.030,0)):cyl(.0190,.014,BRS,'s_H',16,.003)
    c=hp(FA-D(47),D(-34),RG);u=hn(c)
    with at(m=aim(c,u)):
        cyl(.012,.012,BRS,'s_H',12,.002)
        with at((0,.010,0)):ball(.0105,BRD,'s_H',(1,.9,1),10,7)
        with at((0,.018,0)):rbox(.026,.005,.007,BRS,'s_H',.002,1)
    for a,e,b,l in((-128,30,.7,16),(-122,27,.9,10),(142,44,-.5,14)):
        P=[hp(FA+D(a+l*math.cos(b)*t/5),D(e+l*math.sin(b)*t/5),RG+.0002) for t in range(6)];shine(P,.0045,0xffd9a0,'m_H',.0008,hn)
    # shine on the copper
    P=[hp(FA-D(62-10*t/7),D(26+28*t/7),RG+.0006) for t in range(8)];shine(P,.012,0xfff1d6,'m_H',.0014,hn)
THINGS={'mask':mask,'snorkel':snorkel,'lamp':lamp,'bubble':bubble,'brass':brass}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];which=a[2:] or list(THINGS)
    for k in which:
        reset();THINGS[k]();O=finish(aok=.40,aod=.04,noao=('x_H','g_H'),cross=k!='bubble');print(k,tris(O),'triangles');export(f'{a[0]}/{k}.glb',O)
        if len(a)>1 and a[1]!='-':
            for o in O:
                if o.name=='x_H':o.hide_render=True
            L=little();look([o for o in O if o.name!='x_H']+[L],f'{a[1]}/{k}.jpg',views=[(.35,.10),(-.6,.25),(PI,.05),(PI*.5,.15)],size=560,center=(-.03,.79,-.05),rad=.34,ink=.0035,glow=('g_H',))
