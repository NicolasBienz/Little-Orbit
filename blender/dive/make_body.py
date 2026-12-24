"""What he wears round his middle: the inflating vest (mesh v_C is the part that blows up: the game pushes it out along its normals), the net bag, the weight belt, and the trimmings of
the two suits (the suits themselves are a second skin the game makes from his own mesh, 13m8b): collar, cuffs, zip; belt and buttons.
Meshes <finish>_<ride>: C trunk, A/B right/left arm, P/Q right/left leg. /tmp/bl/bin/python make_body.py -- outfolder [picture folder] [name ...]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dkit import *;import fit;from fit import *;from look import *
from make_back import STL,STD,BRS,BRD,over,overn,smooth,buckle,star
from make_feet import scallop,rope
def hips(y,off,n=36,a0=0,a1=TAU):
    c=a1-a0>TAU-.01;return[trunkr(a0+(a1-a0)*i/(n if c else n-1),y,off) for i in range(n)]
# ---------------------------------------------------------------- the vest
def vest():
    Y,YD,OR,K,W=0xffc21f,0xe09a10,0xf0561d,0x2b2e3a,0xfff6e2
    # one long pillow: up the right of his chest, round behind his neck, down the left
    half=[(1.95,.050,.030),(1.72,.056,.038),(1.45,.060,.043),(1.15,.064,.044),(.80,.070,.040),(.42,.074,.034),(.05,.074,.030),(-.35,.066,.028)]
    A=[(over(-x,a,a,2,.006)[0],w) for a,x,w in half];B=[(over(x,a,a,2,.006)[0],w) for a,x,w in half]
    back=[(Vector((TX-.034,.592,-.158)),.027),(Vector((TX,.590,-.168)),.027),(Vector((TX+.034,.592,-.158)),.027)]
    L=A+back+B[::-1];Q=spline([p for p,w in L],3);n=len(Q);W_=[]
    for i in range(n):
        t=i/(n-1)*(len(L)-1);k=min(len(L)-2,int(t));W_.append(L[k][1]+(L[k+1][1]-L[k][1])*(t-k))
    T,_=frames(Q);rows=[];cn=Vector((TX,.47,-.05))
    for i,p in enumerate(Q):
        o=(p-cn);o=(o-T[i]*o.dot(T[i])).normalized()
        if i<7*3+1 or i>=n-7*3-1:
            h=BODY.find_nearest(p);m=(p-h[0]);
            if m.length>1e-4 and m.dot(o)>0:o=(o+m.normalized()).normalized();o=(o-T[i]*o.dot(T[i])).normalized()
        b=T[i].cross(o);e=min(1,min(i,n-1-i)/2.2);w=W_[i]*(.45+.55*math.sin(PI/2*e));h=.0125*(.55+.45*e);m=14
        rows.append([p+b*math.cos(TAU*j/m)*w+o*(h*.9+math.sin(TAU*j/m)*h*(1.0 if math.sin(TAU*j/m)>0 else .55)) for j in range(m)])
    # seams across it: pinched a little
    for i in range(3,n-3,6):
        c=sum(rows[i],Vector())/len(rows[i]);rows[i]=[c+(q-c)*.86 for q in rows[i]]
    skin(rows,lambda p,nm:mix(Y,YD,ss(.44,.36,p.y)*.5),'v_C',sharp=180)
    # black piping round its edge
    for s in(0,7):tube([r[s] for r in rows[1:-1]],.0034,K,'v_C',5,1)
    # straps: round him under it, a tie across the chest, a strap between (behind)
    P=hips(.372,.0035);band(P,.024,.0065,0x2c6fa8,'m_C',out,step=1)
    p=trunkr(0,.372,.0105);buckle(p,out(p),(0,1,0),.040,.030,OR,'m_C')
    # the gas bottle on his left lobe, its red ball on a cord   (_V: these move out with the bag when it blows up)
    i=n-9;p=Q[i];o=(p-cn);o=(o-T[i]*o.dot(T[i])).normalized();c=p+o*.030
    with at(m=aim(c,T[i])):
        lathe([(0,-.036),(.010,-.036),(.0125,-.032),(.0125,.018),(.009,.027),(.0055,.031),(0,.031)],STL,'s_V',14);lathe([(.0126,-.012),(.0132,-.012),(.0132,.004),(.0126,.004)],OR,'m_V',14,close=False)
        with at((0,.036,0)):cyl(.0085,.012,K,'m_V',10,.002)
        for y in(-.022,.012):
            with at((0,y,0)):lathe([(.0125,-.0035),(.0148,-.0035),(.0148,.0035),(.0125,.0035)],K,'m_V',14,close=False)
    e=c-T[i]*(-.040);g=e+o*.006
    tube([e,e+o*.012+Vector((0,-.010,0)),e+o*.014+Vector((.004,-.034,.002)),e+o*.012+Vector((.006,-.056,.004))],.0024,W,'m_V',5,4)
    with at(e+o*.012+Vector((.006,-.064,.004))):ball(.0125,0xe2281f,'m_V',seg=14,ring=9)
    # a whistle on the other lobe and a printed stripe
    i=8;p=Q[i];o=(p-cn);o=(o-T[i]*o.dot(T[i])).normalized();c=p+o*.027
    with at(m=aim(c,T[i])):
        with at((0,0,0)):ball(.0095,OR,'m_V',(1,1,.8),12,8)
        with at((0,-.014,.002)):rbox(.009,.018,.008,OR,'m_V',.002,1)
# ---------------------------------------------------------------- the net bag
def netbag():
    RP,RPD,BL=0xf0dca8,0xb98f4e,0x2c7fb0;a=D_(38);P=hips(.330,.0035);band(P,.022,.0070,BL,'m_C',out,step=1)
    for e in(-.0066,.0066):band([p+Vector((0,e,0))+out(p)*.0068 for p in P],.0024,.0010,0xcfe8f6,'m_C',out,step=1)
    p=trunkr(-.25,.330,.0110);buckle(p,out(p),(0,1,0),.036,.028,BRS)
    c0=trunkr(a,.330,.012);o=out(c0);C=c0+o*.052+Vector((0,-.030,0))
    with at(C,(0,a,0)):
        # the hoop at its mouth, and the loops that hang it on the belt
        torus(.050,.0050,BRS,'s_C',26,7,sc=(1.05,.86))
        for x in(-.026,.026):tube([(x,.0,-.040),(x,.018,-.046),(x,.032,-.052),(x,.040,-.056)],.0046,RP,'m_C',6,3)
        for x in(-.026,.026):
            with at((x,.0,-.0405)):torus(.0072,.0028,RPD,'m_C',10,5)
        # the net: two sets of cords winding down a bag
        def bag(u,v):    # u round, v 0 mouth .. 1 bottom
            r=(.050+.012*math.sin(PI*min(1,v*1.15)))*(1-ss(.55,1.02,v)**1.6*.97);y=-.118*v**.92;return Vector((math.sin(u)*r*1.05,y-.010*v*math.cos(u-1),math.cos(u)*r*.90))
        N=11
        for d in(-1,1):
            for k in range(N):tube([bag(TAU*k/N+d*v*1.9,v) for v in(0,.13,.27,.41,.55,.69,.83,.97)],.0024,RP if d>0 else mix(RP,RPD,.35),'m_C',4,1)
        with at((0,-.120,0)):ball(.0100,RPD,'m_C',(1,.8,1),9,6)
        for k,(x,l) in enumerate(((-.004,.022),(.005,.017))):tube([(x,-.122,0),(x*2,-.122-l*.6,.003),(x*2.6,-.122-l,.0)],.0026,RP,'m_C',5,3)
        # what's in it
        with at((.018,-.062,.018),(1.1,.4,.5),1):scallop(.030,0xffc6ae,0xf0745e,'m_C',9,22)
        with at((-.022,-.060,.016),(1.3,-.6,-.3)):scallop(.024,0xfff0d0,0xe8b45a,'m_C',9,20)
        star(Vector((.004,-.030,.036)),(0,.2,1),.024,0xff6a3a,a=.5)
        with at((-.010,-.090,.010)):ball(.0155,0xfdf6f0,'m_C',seg=14,ring=9)
        with at((.014,-.096,-.006)):ball(.0120,0xffe9ee,'m_C',seg=12,ring=8)
        with at((-.004,-.056,-.018)):ball(.028,0xf2b23a,'m_C',(1,.9,.8),12,8,fn=lambda v:1+.10*math.sin(v.x*9)*math.sin(v.y*8+1)*math.sin(v.z*9))
def D_(x):return math.radians(x)
# ---------------------------------------------------------------- the weight belt
def weights():
    B,L,L2,W=0xe8542a,0x8a94a4,0x6a7382,0xfff0d8;P=hips(.330,.0035,40);band(P,.030,.0075,B,'m_C',out,step=1)
    for e in(-.0098,.0098):band([p+Vector((0,e,0))+out(p)*.0072 for p in P],.0024,.0010,W,'m_C',out,step=1)
    p=trunkr(0,.330,.0118);n=out(p)
    with at(m=face(p,n,(0,1,0))):
        plate(rrect(.062,.046,.010),.007,BRS,'s_C',.002);
        with at((0,0,.0055)):plate(rrect(.044,.028,.006),.004,BRD,'s_C',.001,1)
        with at((.004,0,.0095)):rbox(.040,.012,.006,0xffdf94,'s_C',.002,1)
        with at((.026,0,.009)):cyl(.006,.004,BRD,'s_C',8,.001)
    for a in(42,78,124,-42,-78,-124):
        a=D_(a);p=trunkr(a,.330,.0145);n=out(p)
        with at(m=face(p,n,(0,1,0))):
            rbox(.050,.052,.030,lambda q,nm:mix(L,L2,ss(.34,.305,q.y)*.7+.3*ss(.4,.8,math.sin(q.x*210)*math.sin(q.y*190+q.z*140))),'s_C',.007,2,taper=(.90,.86))
            for y in(-.018,.018):
                with at((0,y,.0155)):rbox(.036,.0035,.003,L2,'s_C',.001,1)
            # a raised number: two bars
            for x in(-.006,.006):
                with at((x,0,.0158)):rbox(.0050,.019,.0036,0xc8d0da,'s_C',.001,1)
# ---------------------------------------------------------------- trimmings of the diving suit
def suit():
    K,K2,W=0x242832,0x3d4452,0xf6f2e6
    # a rolled collar
    C=Vector((-.036,0,-.074));P=[C+Vector((math.sin(TAU*i/24)*.082,.594-.012*math.cos(TAU*i/24),math.cos(TAU*i/24)*.074)) for i in range(24)];tube(P,.0140,K,'m_C',8,1,closed=True);tube([p+Vector((0,-.018,0))+Vector((p.x-C.x,0,p.z-C.z)).normalized()*.006 for p in P],.0085,K2,'m_C',7,1,closed=True)
    # the zip down the front with its pull
    Z=[];
    for i in range(12):y=.560-.225*i/11;p=trunkr(-.03,y,.0125);Z.append(p)
    band(Z,.0165,.0030,K,'m_C',out,closed=False,step=1);
    for i in range(1,11):
        for h in(0,.5):
            q=Z[i].lerp(Z[i+1],h) if i<11 else Z[i]
            with at(m=face(q+out(q)*.0032,out(q),(0,1,0))):rbox(.0095,.0030,.0030,STL,'s_C',.0008,1)
    q=Z[0]+Vector((0,-.004,0))
    with at(m=face(q+out(q)*.006,out(q),(0,1,0))):
        rbox(.011,.013,.007,STL,'s_C',.002,1)
        with at((0,-.018,.002)):torus_=torus(.0085,.0020,STL,'s_C',14,5) if 0 else None
        with at((0,-.018,.001),(PI/2,0,0)):torus(.0085,.0022,STL,'s_C',14,5)
    # a badge: a white disc with a red flash
    p=trunkr(D_(33),.500,.0125);n=out(p)
    with at(m=face(p,(n+Vector((0,.25,0))).normalized(),(0,1,0))):
        plate(oval(.021,.021,18),.004,W,'m_C',.001,1)
        with at((0,0,.003)):plate([(-.004,.015),(.008,.015),(.002,.003),(.009,.003),(-.006,-.016),(-.001,-.002),(-.009,-.002)],.002,0xe23a28,'m_C',.0005,1)
    # cuffs at his wrists, at his ankles
    ax=(W0-S0).normalized()
    for g,mx in(('m_A',0),('m_B',1)):
        for t,r,w,c in((.90,.0520,.020,K),(.77,.0500,.0065,K2)):
            c0=S0.lerp(W0,t);d=Vector(ax)
            if mx:c0.x=2*X0-c0.x;d.x=-d.x
            with at(m=aim(c0,d)):lathe([(r-.012,-w/2),(r-.004,-w/2),(r,-w/2+.004),(r,w/2-.004),(r-.004,w/2),(r-.012,w/2)],c,g,18,close=False,sharp=60)
    for g,(s,x,z,a) in(('m_P',LEG[0]),('m_Q',LEG[1])):
        with at((x,.158,z)):lathe([(.040,-.010),(.0535,-.010),(.0585,-.005),(.0585,.006),(.0535,.012),(.040,.012)],K,g,20,close=False,sharp=60)
        with at((x,.183,z)):lathe([(.040,-.003),(.0535,-.003),(.0545,0),(.0535,.003),(.040,.003)],K2,g,20,close=False,sharp=60)
        # knee pads
        d=Vector((math.sin(.0),0,1));p,n=snap((x,.235,z+.3),(0,0,-1),BODY,.0110)
        if p is not None:
            with at(m=face(p,(n+Vector((0,0,.6))).normalized(),(0,1,0))):
                plate(rrect(.046,.040,.012),.007,K,g,.003,fn=lambda v:Vector((v.x,v.y,v.z-v.x*v.x*6)),div=.012)
                for y in(-.009,0,.009):
                    with at((0,y,.0045)):rbox(.030,.0040,.0035,K2,g,.001,1)
# ---------------------------------------------------------------- trimmings of the bathing suit: belt, buttons
def swim():
    W,K=0xfff4dc,0x2a2630;P=hips(.352,.0095,36);band(P,.024,.0050,W,'m_C',out,step=1)
    for e in(-.0085,.0085):band([p+Vector((0,e,0))+out(p)*.0050 for p in P],.0018,.0008,0xd8c49a,'m_C',out,step=1)
    p=trunkr(0,.352,.0155);buckle(p,out(p),(0,1,0),.034,.030,BRS)
    for a in(-.55,-.42,.62):
        q=trunkr(a,.352,.0150);stud(q,out(q),.0030,BRD,'s_C',7)
    q=trunkr(.30,.352,.0152)
    with at(m=face(q,out(q),(0,1,0))):rbox(.008,.028,.005,W,'m_C',.002,1)
    # two buttons where the straps meet the front
    for s in(-1,1):
        q=over(s*.062,1.02,1.02,2,.0105)[0];n=Vector((s*.25,.45,.85)).normalized()
        with at(m=aim(q,n)):
            cyl(.0088,.0045,W,'m_C',14,.0012)
            for x in(-.0026,.0026):
                with at((x,.0024,0)):cyl(.0013,.0008,K,'m_C',6,0,seg=1)
THINGS={'vest':vest,'netbag':netbag,'weights':weights,'suit':suit,'swim':swim}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];which=a[2:] or list(THINGS)
    for k in which:
        reset();THINGS[k]();O=finish(aok=.42,aod=.04,noao=('v_C',) if 0 else ());print(k,tris(O),'triangles');export(f'{a[0]}/{k}.glb',O)
        if len(a)>1 and a[1]!='-':
            L=little();look(O+[L],f'{a[1]}/{k}.jpg',views=[(0,.05),(-.7,.12),(PI,.05),(PI*.45,0)],size=560,center=(-.03,.36,-.05),rad=.30,ink=.0032)
