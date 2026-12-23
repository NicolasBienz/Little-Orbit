"""What he carries on his back: the small tank, the twin tanks, the rebreather (each with its harness), and the mouthpieces (mesh m_reg / s_reg: its own frame, the bite at the origin, +z away
from his face). The hoses between them are drawn by the game (13m8b), from the outlets given here. Meshes <finish>_C ride on his trunk.
/tmp/bl/bin/python make_back.py -- outfolder [picture folder] [name ...]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dkit import *;import fit;from fit import *;from look import *
STL,STD,BRS,BRD=0xc3cdd6,0x7e8a97,0xf0b440,0xb87c1e
def over(x,a0,a1,n,off=0,cy=.455,cz=-.05):
    """points over his shoulder at x (from his middle), from angle a0 (behind, negative) over the top (0) to a1 (in front)"""
    P=[]
    for i in range(n):
        a=a0+(a1-a0)*i/(n-1);d=Vector((0,math.cos(a),math.sin(a)));c=Vector((TX+x,cy,cz));h=BODY.ray_cast(c+d*.4,-d,.6)
        P.append((h[0]+d*off) if h[0] is not None else c+d*.1)
    return P
def overn(x,a0,a1,n,off=0,w=.022,cy=.455,cz=-.05):
    """the same for a strap w wide: it lies flat on the slope of his shoulder. Gives the points and which way the strap looks at each"""
    xf=x if callable(x) else(lambda a:x);an=[a0+(a1-a0)*i/(n-1) for i in range(n)];A,B=[[over(xf(a)+e*w/2,a,a,2,0,cy,cz)[0] for a in an] for e in(-1,1)];P=[];N=[]
    for i in range(n):
        a=a0+(a1-a0)*i/(n-1);o=Vector((0,math.cos(a),math.sin(a)));t=(A[min(n-1,i+1)]+B[min(n-1,i+1)]-A[max(0,i-1)]-B[max(0,i-1)]).normalized();m=(B[i]-A[i]).cross(t);m=m if m.dot(o)>0 else -m;m=(m.normalized()+o*.35).normalized()
        mid=(A[i]+B[i])/2;h=BODY.ray_cast(mid+m*.1,-m,.2);k=(h[0]-mid).dot(m) if h[0] is not None else 0;P.append(mid+m*(max(0,k)+off));N.append(m)
    for _ in range(3):
        P=[P[0]]+[(P[i-1]+P[i]*2+P[i+1])/4 for i in range(1,n-1)]+[P[-1]];N=[N[0]]+[(N[i-1]+N[i]+N[i+1]).normalized() for i in range(1,n-1)]+[N[-1]]
    return P,N
def smooth(P,k=2):
    for _ in range(k):P=[P[0]]+[(P[i-1]+P[i]*2+P[i+1])/4 for i in range(1,len(P)-1)]+[P[-1]]
    return P
def buckle(p,n,up,w,h,col=BRS,g='s_C',t=.007):
    with at(m=face(p,n,up)):
        for x in(-w/2,w/2):
            with at((x,0,t*.4)):rbox(t,h+t,t,col,g,t*.3,1)
        for y in(-h/2,h/2):
            with at((0,y,t*.4)):rbox(w,t,t,col,g,t*.3,1)
        with at((w*.06,0,t*.9)):rbox(w*.95,t*.55,t*.55,mix(col,0xffffff,.35),g,t*.2,1)
def harness(col,w=.026,ych=.418,xs=.074,xf=.050,buck=BRS,back=-1.7,front=2.0):
    """two shoulder straps, a chest strap round him, buckles"""
    c2=mix(col,0,.45);inv=None
    for s in(-1,1):
        P,N=overn(lambda a:s*(xs-(xs-xf)*ss(-.1,1.0,a)),back,front,26,.0045,w);band(P,w,.0075,col,'m_C',N,closed=False,step=1)
        # stitching: a line of lighter thread along each edge
        for e in(-1,1):
            Q=[P[i]+N[i].cross((P[min(25,i+1)]-P[i-1]).normalized())*e*w*.34+N[i]*.0072 for i in range(9,26)];band(Q,.0022,.0010,mix(col,0xffffff,.45),'m_C',N[9:],closed=False,step=1)
        q=P[-7];n=N[-7];t=(P[-6]-P[-8]).normalized();buckle(q+n*.009,n,t,w*1.12,.026,buck)
        with at(m=face(q+n*.010-t*.030,n,t)):rbox(w*.98,.012,.007,c2,'m_C',.002,1)
    P=[trunkr(TAU*i/30,ych,.0035) for i in range(30)];band(P,w*1.06,.0075,col,'m_C',out,step=1)
    p=trunkr(.0,ych,.0125);buckle(p,out(p),(0,1,0),w*1.7,w*1.15,buck);
    p=trunkr(.42,ych,.0118);
    with at(m=face(p,out(p))):rbox(.012,w*1.12,.006,c2,'m_C',.002,1)
class tank:
    """a bottle standing at (x,z), its foot at y0, radius r, h tall to the shoulder's top. s.pt(a,y,off) = a point on its side (a 0 = straight back)"""
    def __init__(s,x,z,y0,r,h,col,g='m_C',cap=None,seg=26):
        s.x,s.z,s.y0,s.r,s.h=x,z,y0,r,h;cap=cap or col;sh=r*.80
        P=[(0,y0),(r*.80,y0),(r*.95,y0+r*.06),(r,y0+r*.2),(r,y0+h-sh*1.05)]+[(r,y0+h-sh)]+[(r*(.30+.70*math.cos(a)),y0+h-sh+sh*math.sin(a)) for a in(.25,.55,.85,1.15,1.40,1.57)]+[(r*.28,y0+h+r*.10),(0,y0+h+r*.10)]
        with at((x,0,z)):lathe(P,(lambda p,n:cap if p.y>y0+h-sh*1.03 else col),g,seg,sharp=50)
        s.top=y0+h+r*.10
    def pt(s,a,y,off=0):return Vector((s.x-math.sin(a)*(s.r+off),y,s.z-math.cos(a)*(s.r+off)))
    def nr(s,a):return Vector((-math.sin(a),0,-math.cos(a)))
    def hoop(s,y,w,t,col,g='m_C',n=24):
        with at((s.x,y,s.z)):lathe([(s.r-.001,-w/2),(s.r+t*.75,-w/2),(s.r+t,-w/2+t*.3),(s.r+t,w/2-t*.3),(s.r+t*.75,w/2),(s.r-.001,w/2)],col,g,n,sharp=50,close=False)
    def draw(s,P,a0,y0,k,w,col,g='m_C',closed=False,off=.0005,t=.0022):
        """a stroke drawn on its side: points (sideways, up) times k round (a0,y0)"""
        band([s.pt(a0+u*k/s.r,y0+v*k,off) for u,v in P],w,t,col,g,lambda p:Vector((p.x-s.x,0,p.z-s.z)),closed=closed,step=3)
    def shine(s,a=.62,y0=None,y1=None,w=.010,g='m_C',col=0xffffff):
        y0=y0 or s.y0+s.h*.42;y1=y1 or s.y0+s.h*.74;P=[s.pt(a,y0+(y1-y0)*i/5,.0006) for i in range(6)];shine(P,w,col,g,.0016,lambda p:Vector((p.x-s.x,0,p.z-s.z)))
        shine([s.pt(a,y1+.012+.012*i,.0006) for i in range(3)],w*.9,col,g,.0016,lambda p:Vector((p.x-s.x,0,p.z-s.z)))
LET={'O':([(math.cos(TAU*i/12)*.40,math.sin(TAU*i/12)*.52) for i in range(12)],True),'2':([(-.30,.30),(-.12,.50),(.16,.50),(.31,.28),(.20,.02),(-.10,-.28),(-.32,-.50),(.02,-.50),(.36,-.50)],False)}
def wheel(p,d,r,col,g='m_C',spk=5):
    """a little handwheel on a stem"""
    with at(m=aim(p,d)):
        cyl(r*.30,r*.9,BRS,'s_C',10,.001)
        with at((0,r*.62,0)):
            torus(r,r*.26,col,g,20,7);cyl(r*.36,r*.42,col,g,10,.002)
            for i in range(spk):
                with at((0,0,0),(0,TAU*i/spk,0)),at((r*.55,0,0)):rbox(r*.9,r*.24,r*.26,col,g,.0015,1)
def gauge(p,n,r,up=(0,1,0),g='s_C',gm='m_C',v=.8,face_c=0xfdf8e8):
    """a round dial: brass rim, cream face, ticks, a red needle"""
    with at(m=aim(p,n,up)):
        cyl(r,r*.55,BRS,g,22,.002)
        with at((0,r*.28,0)):
            torus(r*.92,r*.13,BRD,g,22,6);cyl(r*.84,r*.10,face_c,gm,20,.0005,seg=1)
            for i in range(7):
                a=-2.1+4.2*i/6
                with at((math.sin(a)*r*.62,r*.07,-math.cos(a)*r*.62),(0,-a,0)):rbox(r*.09,r*.03,r*.24,0x2a2630 if i<5 else 0xd8342b,gm,.0004,1)
            a=-2.1+4.2*v
            with at((0,r*.09,0),(0,-a,0)),at((0,0,-r*.24)):rbox(r*.12,r*.04,r*.72,0xd8342b,gm,.0005,1)
            with at((0,r*.10,0)):cyl(r*.13,r*.08,0x2a2630,gm,8,.0005,seg=1)
def star(p,n,r,col,g='m_C',a=0,dot=None):
    """a little starfish stuck on something"""
    with at(m=aim(p,n)),at((0,0,0),(0,a,0)):
        c=[];R=[]
        for i in range(10):
            b=TAU*i/10;k=r if i%2==0 else r*.46;R.append(Vector((math.sin(b)*k,0,math.cos(b)*k)))
        N=20;rows=[];ring=lambda s,y:[Vector(((R[j//2]*(1-(j%2)*.5)+R[(j//2+1)%10]*(j%2)*.5).x*s,y,(R[j//2]*(1-(j%2)*.5)+R[(j//2+1)%10]*(j%2)*.5).z*s)) for j in range(N)]
        skin([ring(1,0),ring(.97,r*.13),ring(.62,r*.24),ring(.05,r*.32)],col,g,sharp=80)
        for i in range(5):
            b=TAU*i/5
            for q in(.32,.55,.76):
                with at((math.sin(b)*r*q,r*(.29-.16*q),math.cos(b)*r*q)):ball(r*.055,dot or mix(col,0xffffff,.6),g,(1,.7,1),6,4)
def regulator(kind):
    """what he bites on. Its own frame: the bite at the origin, +z away from the face"""
    if kind=='reg':
        with at((0,.0,.030),(PI/2,0,0)):
            lathe([(0,-.018),(.022,-.018),(.034,-.010),(.040,.0),(.040,.010),(.035,.018),(0,.020)],0x2b2e3a,'m_reg',22)
            with at((0,.019,0)):torus(.030,.0042,BRS,'s_reg',22,6);cyl(.0205,.008,0xffc83a,'m_reg',18,.002);
            with at((0,.024,0)):
                for q in(-.007,0,.007):
                    with at((q,0,0)):rbox(.0032,.003,.022,0x2b2e3a,'m_reg',.0008,1)
        with at((0,.0,.006)):rbox(.040,.018,.022,0x3a3e4c,'m_reg',.006,2)
        # the exhaust: a whisker each side, below
        for s in(-1,1):
            with at((s*.026,-.030,.026),(0,0,s*.45)):rbox(.030,.016,.020,0x3a3e4c,'m_reg',.005,2)
        with at((-.040,.004,.030),(0,0,PI/2)):cyl(.0105,.018,BRS,'s_reg',14,.002)
    else:
        # the rebreather's: a wide block with a hose fitting on either side and a lever
        with at((0,0,.026)):rbox(.062,.040,.040,0x2b2e3a,'m_reg',.012,3)
        with at((0,0,.008)):rbox(.040,.018,.022,0x3a3e4c,'m_reg',.006,2)
        with at((0,0,.047),(PI/2,0,0)):cyl(.0165,.008,BRS,'s_reg',18,.002);
        with at((0,0,.052),(PI/2,0,0)):cyl(.0095,.007,0x2fd6c0,'m_reg',12,.002)
        for s in(-1,1):
            with at((s*.040,.002,.024),(0,0,PI/2)):cyl(.0165,.022,BRS,'s_reg',16,.002);
            with at((s*.050,.002,.024),(0,0,PI/2)):torus(.0165,.0032,BRD,'s_reg',16,6)
        with at((0,.026,.030)):rbox(.010,.016,.008,0xd8342b,'m_reg',.002,1)
# ---------------------------------------------------------------- the small tank
def tank1():
    Y,R,W,K=0xffc52e,0xd8342b,0xfff6e2,0x2b2a33;harness(0x35566e)
    T=tank(TX,-.198,.262,.062,.290,Y,cap=0xffd866)
    T.hoop(.283,.044,.006,K,'m_C');T.hoop(.300,.006,.0085,mix(K,0xffffff,.12))          # rubber boot
    for k in range(8):
        with at(m=aim(T.pt(TAU*k/8,.268,.0065),T.nr(TAU*k/8))):rbox(.010,.004,.014,mix(K,0xffffff,.12),'m_C',.001,1)
    T.hoop(.470,.030,.0022,R);T.hoop(.4895,.005,.0026,W);T.hoop(.4505,.005,.0026,W)       # painted bands
    for ch,u in(('O',-.62),('2',.42)):
        P,c=LET[ch];k=.054 if ch=='O' else .030;T.draw([(p[0],p[1]) for p in P],-(u*.042)/T.r*-1,.383 if ch=='O' else .366,k,.0115 if ch=='O' else .0082,K,closed=c)
    T.shine(.95,.335,.430)
    # two steel straps that hold it to a back plate
    for y in(.345,.438):
        T.hoop(y,.013,.0042,STL,'s_C')
        p=T.pt(-1.05,y,.006);
        with at(m=face(p,T.nr(-1.05))):rbox(.024,.019,.011,STD,'s_C',.003,1);
        stud(p+T.nr(-1.05)*.006,T.nr(-1.05),.0048,STL,'s_C')
    with at((TX,.415,-.139)):rbox(.112,.215,.020,0x35566e,'m_C',.008,2)
    # the valve
    with at((TX,T.top+.004,-.198)):cyl(.0165,.022,BRS,'s_C',14,.002)
    with at((TX,T.top+.020,-.198)):rbox(.040,.022,.026,BRS,'s_C',.005,2)
    wheel(Vector((TX+.020,T.top+.020,-.198)),(1,0,0),.0165,R)
    with at((TX-.026,T.top+.020,-.198),(0,0,PI/2)):cyl(.0105,.020,BRD,'s_C',12,.002)      # where the hose goes on
    gauge(Vector((TX,T.top+.021,-.210)),(0,.25,-1),.0165,v=.86)
    # life on it: a starfish, barnacles, a plaster
    star(T.pt(.86,.318,.002),T.nr(.86),.020,0xff7a4d,a=.4)
    for a,y,r in((-1.25,.312,.0085),(-1.02,.322,.0062),(-1.18,.330,.0055)):
        with at(m=aim(T.pt(a,y),T.nr(a))):lathe([(r,0),(r*.62,r*.85),(r*.36,r*.85),(r*.30,r*.45),(0,r*.42)],0xf2e6d4,'m_C',8,sharp=40,close=False)
    P=[(-.5,-.16),(-.25,-.08),(0,0),(.25,.08),(.5,.16)]
    T.draw(P,-1.42,.395,.050,.0150,0xffc9a0,off=.0004,t=.0020);T.draw([(p[0]*-1,p[1]) for p in P],-1.42,.395,.050,.0150,0xffd6b4,off=.0018,t=.0020)
    regulator('reg')
# ---------------------------------------------------------------- twin tanks
def tank2():
    B,BL,W,R,K=0x1f7fb8,0x7fd0f2,0xf7f3e6,0xe2452f,0x24262f;harness(0xf07c28,.030,buck=STL)
    TT=[tank(TX+s*.0675,-.202,.245,.0655,.318,B,cap=W,seg=24) for s in(-1,1)]
    for i,T in enumerate(TT):
        sg=(-1,1)[i];T.hoop(.268,.048,.006,K);T.hoop(.293,.006,.0085,mix(K,0xffffff,.14))
        T.hoop(.4965,.007,.0024,R);T.hoop(.322,.005,.0024,BL)
        a=-sg*.12
        # a white disc with a red cross stripe... and the big O 2, one on each
        P,c=LET['O' if i==1 else '2'];T.draw([(p[0]*(1),p[1]) for p in P],-a*.0,.398,.074 if i==1 else .070,.0135,W,closed=c)
        T.shine(1.08 if i==1 else .86,.372,.440,.011,col=0x5fb4e2)
    # bands round both, with a bolt between
    for y in(.348,.462):
        P=[]
        for i,T in enumerate((TT[0],TT[1])):
            sg=(-1,1)[i]
        n=14
        for k in range(n+1):a=PI*k/n;P.append(Vector((TX+.0675+math.sin(a)*.0655,y,-.202-math.cos(a)*.0655)))
        for k in range(n+1):a=PI+PI*k/n;P.append(Vector((TX-.0675+math.sin(a)*.0655,y,-.202-math.cos(a)*.0655)))
        band(P,.016,.0046,STL,'s_C',lambda p:Vector((p.x-TX-max(-.0675,min(.0675,p.x-TX)),0,p.z+.202)),step=1)
        with at((TX,y,-.270)):rbox(.026,.026,.012,STD,'s_C',.003,1)
        bolt(Vector((TX,y,-.277)),(0,0,-1),.0062,STL,'s_C')
    with at((TX,.405,-.143)):rbox(.150,.235,.018,0x2b2e3a,'m_C',.008,2)
    # the manifold: posts, a cross pipe with two wheels and one in the middle, the outlets
    y=TT[0].top+.020
    for T in TT:
        with at((T.x,T.top+.006,T.z)):cyl(.0165,.024,BRS,'s_C',14,.002)
        with at((T.x,y,T.z)):ball(.0205,BRS,'s_C',(1,.95,1),14,8)
    rod=[(TT[0].x,y,-.202),(TX,y,-.202),(TT[1].x,y,-.202)];tube(rod,.0098,BRS,'s_C',10,1,smooth=False)
    for s in(-1,1):
        with at((TX+s*.030,y,-.202),(0,0,PI/2)):cyl(.0140,.010,BRD,'s_C',6,.001,seg=1)
    with at((TX,y,-.202)):rbox(.032,.030,.030,BRS,'s_C',.006,2)
    wheel(Vector((TT[0].x-.016,y,-.202)),(-1,0,0),.0185,R);wheel(Vector((TT[1].x+.016,y,-.202)),(1,0,0),.0185,R);wheel(Vector((TX,y+.002,-.216)),(0,.15,-1),.0150,0xffc52e)
    with at((TT[0].x+.004,y+.020,-.202)):cyl(.0095,.020,BRD,'s_C',12,.002)
    # a gauge on its own hose, clipped to the shoulder strap in front
    P=[Vector((TT[1].x-.006,y+.010,-.196)),Vector((TT[1].x+.028,.612,-.150)),Vector((TX+.118,.575,-.060)),Vector((TX+.098,.520,.030)),Vector((TX+.078,.470,.066))]
    tube(P,.0060,K,'m_C',8,5);gauge(Vector((TX+.074,.455,.076)),(.15,.25,1),.0235,v=.72)
    with at(m=aim(Vector((TX+.074,.455,.066)),(.15,.25,1))):cyl(.0275,.018,K,'m_C',20,.004)
    regulator('reg')
# ---------------------------------------------------------------- the rebreather
def rebreather():
    C,C2,G,GD,K,OR,TE=0xf3ead2,0xd9c9a4,0x2f7d6d,0x1f5a50,0x24262f,0xff7a2a,0x37e6cf;harness(GD,.030)
    # the shell: a rounded pack with a raised spine
    with at((TX,.408,-.206)):
        rbox(.236,.300,.104,G,'m_C',.040,4,taper=(.86,.88))
        with at((0,-.010,-.030)):rbox(.150,.232,.078,C,'m_C',.026,3,taper=(.84,.9))
        # vents
        for k in range(4):
            with at((0,-.070+k*.018,-.0705)):rbox(.090-k*.004,.0085,.008,GD,'m_C',.003,1)
        # the round scrubber lid with bolts and a glowing dial
        with at((0,.050,-.069),(-PI/2,0,0)):
            cyl(.047,.014,BRS,'s_C',26,.003)
            for k in range(8):
                with at((math.sin(TAU*k/8)*.0385,.007,math.cos(TAU*k/8)*.0385)):ball(.0044,0xffdf94,'s_C',(1,.7,1),7,5)
            with at((0,.008,0)):torus(.027,.0045,BRD,'s_C',22,6);cyl(.0245,.006,0x0e3a3a,'m_C',20,.001)
            with at((0,.0118,0)):torus(.0175,.0022,TE,'g_C',18,5);
            for k in range(3):
                with at((0,.0122,0),(0,TAU*k/3+.4,0)),at((0,0,-.008)):rbox(.0038,.0016,.015,TE,'g_C',.0006,1)
        # corner straps, screws
        for sx in(-1,1):
            for sy in(-1,1):screw(Vector((sx*(.052 if sy>0 else .060),.088 if sy>0 else -.104,-.066)),(0,0,-1),.0065,STL,0x4c5560,'s_C',.6*sx+sy)
        for sx in(-1,1):
            with at((sx*.098,.010,-.020)):rbox(.016,.120,.044,GD,'m_C',.006,2)
            for k in range(3):
                with at((sx*.107,-.020+k*.030,-.020)):rbox(.006,.012,.032,mix(G,0xffffff,.15),'m_C',.002,1)
        # a stripe painted across the shoulders
        with at((0,.123,-.010)):rbox(.206,.014,.097,OR,'m_C',.012,2)
    # two little bottles low on either side
    for s in(-1,1):
        with at((TX+s*.124,.352,-.188)):
            c=OR if s<0 else TE;lathe([(0,-.075),(.022,-.075),(.0255,-.068),(.0255,.045),(.021,.060),(.010,.068),(0,.068)],mix(c,0xffffff,.05),'m_C',16)
            with at((0,.076,0)):cyl(.0085,.018,BRS,'s_C',10,.001)
            for y in(-.045,.025):
                with at((0,y,0)):lathe([(.0250,-.005),(.0278,-.005),(.0278,.005),(.0250,.005)],K,'m_C',16,close=False)
            tube([(0,.084,0),(-s*.004,.104,-.004),(-s*.022,.118,-.010),(-s*.040,.116,-.012)],.0050,K,'m_C',6,4)
    # the breathing bag, ribbed, over his left shoulder; on the other strap the dial that says how much is left
    for s in(1,):
        P=[over(s*(.074-.022*ss(.2,1.2,a)),a,a,2,.012)[0] for a in[.46+1.30*i/8 for i in range(9)]];P=smooth(P,1);n=len(P)
        rows=[]
        for i,p in enumerate(P):
            t=i/(n-1);o=Vector((0,p.y-.455,p.z+.05)).normalized();tt=(P[min(n-1,i+1)]-P[max(0,i-1)]).normalized();b=tt.cross(o);k=math.sin(PI*(.08+.84*t))**.45;w=.0300*k;h=.0175*k
            rows.append([p+b*math.cos(TAU*j/14)*w+o*(h*.62+math.sin(TAU*j/14)*h) for j in range(14)])
        skin(rows,lambda p,n:mix(G,0xffffff,.10+.10*ss(.40,.56,p.y)),'m_C',sharp=80,mods=(sub(1),))
        for k in range(1,n-1):
            q=P[k];o=Vector((0,q.y-.455,q.z+.05)).normalized();b=(P[k+1]-P[k-1]).normalized().cross(o);kk=math.sin(PI*(.08+.84*k/(n-1)))**.45;w=OR if k in(2,n-3) else GD
            band([q+b*math.cos(a)*.0309*kk+o*(.0175*kk*.62+math.sin(a)*.0186*kk) for a in(-.35,.3,.9,PI/2,PI-.9,PI-.3,PI+.35)],.0085 if w==GD else .012,.0034,w,'m_C',lambda p,q=q:p-q,closed=False,step=2)
    q=over(-.060,.98,.98,2,.014)[0];o=Vector((0,q.y-.455,q.z+.05)).normalized()
    with at(m=aim(q,o)):
        rbox(.050,.020,.060,K,'m_C',.008,3)
        with at((0,.0125,-.004)):cyl(.0205,.010,BRS,'s_C',22,.002);torus(.0190,.0030,BRD,'s_C',22,6)
        with at((0,.0180,-.004)):cyl(.0165,.003,0x0e3a3a,'m_C',20,.0005,seg=1)
        for i in range(5):
            a=-1.9+3.8*i/4
            with at((math.sin(a)*.0120,.0200,-.004-math.cos(a)*.0120)):ball(.0019,TE,'g_C',(1,.6,1),6,4)
        with at((0,.0204,-.004),(0,-.75,0)),at((0,0,-.005)):rbox(.0026,.0012,.0135,OR,'m_C',.0004,1)
        for i in(-1,1):
            with at((i*.013,.0115,.0215)):cyl(.0052,.005,(TE if i<0 else OR),'m_C',12,.001)
    with at((TX,.560,-.214)):rbox(.166,.026,.052,GD,'m_C',.010,2)
    for s in(-1,1):
        with at((TX+s*.064,.576,-.206),(.45,0,-s*.55)):cyl(.0195,.030,BRS,'s_C',16,.003);
        with at((TX+s*.064,.576,-.206),(.45,0,-s*.55)),at((0,-.010,0)):cyl(.0235,.008,BRD,'s_C',16,.002)
    regulator('reb')
THINGS={'tank1':tank1,'tank2':tank2,'rebreather':rebreather}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];which=a[2:] or list(THINGS)
    for k in which:
        reset();THINGS[k]();O=finish(aok=.45,aod=.05);print(k,tris(O),'triangles');export(f'{a[0]}/{k}.glb',O)
        if len(a)>1 and a[1]!='-':
            L=little();RG=[o for o in O if o.name.endswith('_reg')]
            for o in RG:o.matrix_world=AXES@Matrix.Translation((-.068,.722,.118))@AXES.inverted()
            look(O+[L],f'{a[1]}/{k}.jpg',views=[(.45,.12),(PI,.05),(PI*.72,.35),(PI*.5,0)],size=560,center=(-.03,.47,-.06),rad=.36,ink=.0035,glow=('g_C',))
