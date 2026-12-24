"""The things he holds or puts down in the sea, in metres, each in its own frame: the sea scooter (nose +z, grips at x +-.27), the harpoon gun (grip at the origin, shoots +z), the
camera (looks +z), the treasure finder (its screen looks -z, at him), the air bottle, the shark spray, the air tent (stands on y 0, door to +z). Meshes <finish>_T, moving parts by name.
/tmp/bl/bin/python make_tools.py -- outfolder [picture folder] [name ...]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dkit import *;from look import *
from make_back import STL,STD,BRS,BRD,star,gauge,wheel
from make_feet import scallop,rope
def zl(P,col,g,n=28,**k):
    """a lathe along z (nose to +z): P = [(radius, z)...]"""
    with at((0,0,0),(PI/2,0,0)):lathe(P,col,g,n,**k)
# ---------------------------------------------------------------- the sea scooter
def scooter():
    R,RD,C,K,K2,Y=0xe23b2e,0xa81f1c,0xfff1d6,0x2b2e3a,0x474d5e,0xffc83a;g='m_T';s='s_T'
    prof=[(0,.512),(.030,.506),(.062,.486),(.094,.452),(.124,.404),(.148,.344),(.164,.276),(.172,.200),(.172,.198),(.172,.060),(.170,-.060),(.158,-.150),(.136,-.215),(.112,-.250),(.105,-.262),(0,-.262)]
    # finer rings where the paint changes
    P=[]
    for (a,b),(c,d) in zip(prof,prof[1:]):
        k=max(1,int(abs(b-d)/.035));P+=[(a+(c-a)*i/k,b+(d-b)*i/k) for i in range(k)]
    P.append(prof[-1])
    # red above, cream below, cut exactly along the line of the paint
    fy=lambda z:-.030+.050*ss(.20,.50,z)-.030*ss(.0,-.25,z)+.007*math.sin(z*24)
    top=[];bot=[]
    for r,z in P[1:-1]:
        th=math.acos(max(-.999,min(.999,fy(z)/max(r,.012))));top.append([Vector((math.sin(-th+2*th*i/18)*r,math.cos(-th+2*th*i/18)*r,z)) for i in range(19)]);bot.append([Vector((math.sin(th+(TAU-2*th)*i/14)*r,math.cos(th+(TAU-2*th)*i/14)*r,z)) for i in range(15)])
    tip=Vector((0,0,.512));skin([[tip+(p-tip)*.02 for p in top[0]]]+top,lambda p,n:mix(R,RD,ss(-.02,-.25,p.z)*.35),g,closed=False,sharp=60);skin([[tip+(p-tip)*.02 for p in bot[0]]]+bot,lambda p,n:mix(C,0xd9c08e,ss(-.02,-.30,p.z)*.5),g,closed=False,sharp=60)
    line=lambda sd:[on(sd*math.acos(max(-1,min(1,fy(z)/r_(z)))),z,.0006) for z in[.485-.725*i/40 for i in range(41)]]
    with at((0,0,.130)):zl([(.171,-.014),(.180,-.012),(.182,-.008),(.182,.008),(.180,.012),(.171,.014)],BRS,s,36,close=False,sharp=40)
    for k in range(10):a=TAU*(k+.5)/10;stud(Vector((math.sin(a)*.1815,math.cos(a)*.1815,.130)),(math.sin(a),math.cos(a),0),.0072,0xffe3a4,s,7)
    with at((0,0,-.185)):zl([(.146,-.010),(.156,-.008),(.156,.008),(.146,.010)],BRS,s,34,close=False,sharp=40)
    r_=lambda z:next(a+(c-a)*(b-z)/max(1e-6,b-d) for (a,b),(c,d) in zip(prof,prof[1:]) if d<=z<=b)
    def on(a,z,o=0):r=r_(z)+o;return Vector((math.sin(a)*r,math.cos(a)*r,z))     # a 0 = the top
    def nr(a,z):
        d=(r_(z-.01)-r_(z+.01))/.02;return Vector((math.sin(a),math.cos(a),d)).normalized()
    for sd in(-1,1):band(line(sd),.0075,.0022,K,g,lambda p:Vector((p.x,p.y,.02)),closed=False,step=1)
    # a shark's face painted on the nose: eyes, a grin with teeth, gills
    for sd in(-1,1):
        p=on(sd*.98,.350,.001);n=nr(sd*.98,.350)
        with at(m=aim(p,n,(0,0,1))):
            lathe([(.0385,-.006),(.0385,.004),(.030,.0085),(0,.011)],0xfffdf6,g,18,sharp=80,close=False);torus(.0385,.0052,K,g,20,6)
            with at((.0,.0085,.006)):lathe([(.0205,0),(.017,.0035),(0,.0045)],0x17151c,g,14,close=False,sharp=80)
            with at((.007,.0122,.0135)):lathe([(.0062,0),(0,.0014)],0xffffff,g,8,close=False)
        # an angry brow
        band([on(sd*(.98-.36),.384,.004),on(sd*(.98-.33),.350,.007),on(sd*(.98-.37),.308,.004)],.016,.010,RD,g,lambda p:Vector((p.x,p.y,.02)),closed=False,step=4)
        for k in range(3):
            z=.205-k*.030;band([on(sd*(1.22+.10*j),z+.010*math.sin(j*1.1),.001) for j in range(5)],.0085,.0024,RD,g,lambda p:Vector((p.x,p.y,0)),closed=False,step=2)
    MW=1.42
    M=[(a,.430-.150*(abs(a-PI)/MW)**1.6) for a in[PI-MW+2*MW*i/18 for i in range(19)]]     # the mouth's middle line, round underneath
    wd=lambda a:1-(abs(a-PI)/MW)**2.6
    up=[on(a,z+.034*wd(a)+.002,.0016) for a,z in M];dn=[on(a,z-.030*wd(a)-.002,.0016) for a,z in M]
    skin([up,dn],0x5b1018,g,closed=False,sharp=180);
    for P_ in(up,dn):tube(P_,.0050,K,g,6,1)
    # teeth: big white wedges, above and below, meeting like a zip
    nt=11
    for sg in(1,-1):
        for i in range(nt):
            a=PI-MW*.86+2*MW*.86*(i+(.5 if sg>0 else 0 if i else .0))/nt+(0 if sg>0 else .0);z=.430-.150*(abs(a-PI)/MW)**1.6;w=.034*wd(a) if sg>0 else .030*wd(a)
            if w<.010:continue
            da=MW*.86/nt*.96;zf=lambda b:.430-.150*(abs(b-PI)/MW)**1.6
            A=on(a-da,zf(a-da)+sg*(.034 if sg>0 else .030)*wd(a-da),.0024);B=on(a+da,zf(a+da)+sg*(.034 if sg>0 else .030)*wd(a+da),.0024);tp=on(a,z-sg*w*.42,.0050);md=on(a,z+sg*w*.80,.0070)
            mesh([A,B,tp,md],[(0,3,2),(3,1,2),(0,1,3)],0xfffdf4,g,sharp=30)
    # a dorsal fin, two side fins
    def finp(w,h,sw,t,c,bv=.006):
        O=[(-w*.55,-.02),(w*.55,-.02),(w*.40,h*.25),(w*.06-sw,h*.90),(-sw-w*.02,h),(-sw-w*.16,h*.96),(-w*.42,h*.45)];plate(O,t,c,g,bv,2)
    with at((0,.155,-.005),(0,-PI/2,0)):finp(.21,.125,.055,.026,R)
    for sd in(-1,1):
        with at((sd*.155,-.045,.085),(PI/2-.25 if 0 else 0,0,0)),at((0,0,0),(0,-PI/2,sd*0)):
            with at(m=Matrix.Rotation(-sd*(PI/2+.35),4,'X')):finp(.19,.125,.060,.020,R)
    # the headlight over the nose... set in the chin of the dorsal fin
    c=on(0,.300,.010);
    with at(m=aim(c,(0,.18,1))):
        lathe([(0,-.050),(.020,-.046),(.034,-.028),(.042,-.004),(.044,.016),(.036,.016)],K2,g,20,close=False,sharp=50);
        with at((0,.014,0)):torus(.0405,.0058,BRS,s,22,7)
        lathe([(.036,.010),(.022,.017),(0,.020)],0xfff6c0,'g_T',18,close=False,sharp=180)
    # the hatch on its back: bolts and a stencilled bolt of lightning; two clips
    for sd in(-1,1):
        with at(m=face(on(sd*PI/2,.015,.002),(sd,0,0),(0,1,0))):
            plate(rrect(.105,.080,.018),.008,Y,g,.003)
            for x in(-.040,.040):
                for y in(-.028,.028):screw(Vector((x,y,.004)),(0,0,1),.0062,STL,0x4c5560,s,x*30+y*60)
            with at((0,0,.0050)):plate([(-.008,.027),(.014,.027),(.004,.005),(.016,.005),(-.011,-.028),(-.002,-.004),(-.016,-.004)],.004,K,g,.001,1)
    # the duct behind and its struts
    with at((0,0,-.365)):
        zl([(.150,-.060),(.158,-.062),(.166,-.052),(.170,.0),(.166,.050),(.156,.062),(.148,.054),(.146,.0)],K,g,36,sharp=50,close=False);zl([(.150,-.060),(.146,.0)],K,g,36,close=False)
        zl([(.1695,-.012),(.1735,-.010),(.1735,.010),(.1695,.012)],Y,g,36,close=False,sharp=40)
    for k in range(4):
        a=PI/4+PI/2*k;d=Vector((math.sin(a),math.cos(a),0));beam=[d*.098+Vector((0,0,-.240)),d*.150+Vector((0,0,-.320))];tube(beam,.0105,K2,g,7,1,smooth=False)
    # the propeller
    with at((0,0,-.365)):
        zl([(0,-.060),(.018,-.050),(.034,-.020),(.036,.030),(.030,.060),(0,.066)],BRS,'Prop',16,sharp=50)
        for k in range(3):
            with at((0,0,0),(0,0,TAU*k/3)):
                rows=[]
                for j in range(7):
                    t=j/6;y=.026+.108*t;w=.026+.044*math.sin(PI*(.18+.70*t));tw=1.05-.70*t;ro=[]
                    for q in range(8):
                        an=TAU*q/8;u=math.cos(an)*w;v=math.sin(an)*.0062*(1-.5*t);ro.append(Vector((u*math.cos(tw)-v*math.sin(tw)+.012*t,y,u*math.sin(tw)+v*math.cos(tw))))
                    rows.append(ro)
                skin(rows,0xe8a637,'Prop',sharp=60)
    # handles: a steel bar through it, rubber grips standing up at both ends, a trigger, streamers
    tube([(-.27,.020,-.150),(-.19,.030,-.148),(0,.036,-.146),(.19,.030,-.148),(.27,.020,-.150)],.0150,STL,s,10,4)
    for sd in(-1,1):
        with at((sd*.27,.020,-.150),(.18,0,-sd*.10)):
            lathe([(0,-.085),(.020,-.085),(.026,-.078),(.026,-.070),(.0215,-.064),(.0225,-.040),(.0205,-.020),(.0225,.0),(.0205,.020),(.0225,.040),(.0215,.060),(.026,.066),(.026,.074),(.020,.082),(0,.082)],K,g,16,sharp=45)
            with at((0,.0785,0)):cyl(.0165,.012,R,g,14,.003)
            with at((0,.030,.026),(.25,0,0)):rbox(.014,.046,.014,Y,g,.005,2)
    # a little dash looking back at him: a dial and a switch
    with at((0,.150,-.150),(-.62,0,0)):
        rbox(.120,.060,.046,K2,g,.014,3)
    gauge(Vector((-.024,.166,-.176)),(0,.62,-1),.0235,v=.7);
    with at(m=aim(Vector((.030,.168,-.172)),(0,.62,-1))):
        cyl(.0125,.010,BRS,s,14,.002)
        with at((0,.010,0),(.4,0,0)):cyl(.0045,.020,STL,s,8,.001);
        with at((0,.018,.004)):ball(.0070,R,g,seg=10,ring=7)
    # wear: scratches, a plaster, a barnacle or two
    for a,z,l in((-.55,.20,.05),(-.48,.185,.035),(.62,-.05,.05)):shine([on(a+.10*t/5,z-l*t/5,.0004) for t in range(6)],.0045,0xffc9b8,g,.0008,lambda p:Vector((p.x,p.y,0)))
    shine([on(-.62,.32-.17*t/8,.0008) for t in range(9)],.013,0xffffff,g,.0016,lambda p:Vector((p.x,p.y,.1)))
# ---------------------------------------------------------------- the harpoon gun
def harpoon():
    W,WD,K,R,RP=0xa8672f,0x7a451c,0x2b2e3a,0xe2412f,0xf0dca8;g='m_T';s='s_T'
    wd=lambda p,n:mix(W,WD,.30+.55*ss(.2,.9,math.sin(p.z*46+3*math.sin(p.y*60+p.x*50))*.5+.5)*.8)
    # the stock: a long shaped piece of wood
    rows=[]
    for z,y,w,h in((-.20,.050,.020,.030),(-.19,.050,.034,.048),(-.12,.052,.036,.050),(-.04,.056,.032,.046),(.05,.058,.030,.044),(.20,.060,.028,.038),(.40,.062,.026,.034),(.56,.064,.024,.030),(.58,.064,.016,.020)):
        rows.append([Vector((math.cos(TAU*i/14)*w*(1+.12*abs(math.cos(TAU*i/14)*math.sin(TAU*i/14))),y+math.sin(TAU*i/14)*h,z)) for i in range(14)])
    skin(rows,wd,g,sharp=60)
    # brass: butt plate, bands, muzzle ring
    with at((0,.050,-.200)):rbox(.062,.092,.016,BRS,s,.006,2)
    for z,r in((.10,.0405),(.33,.0365),(.545,.0345)):
        with at((0,.0615,z)):zl([(r*.80,-.012),(r*.98,-.011),(r,-.008),(r,.008),(r*.98,.011),(r*.80,.012)],BRS,s,18,close=False,sharp=45);
        stud(Vector((r,.0615,z)),(1,0,0),.0058,0xffe3a4,s,7);stud(Vector((-r,.0615,z)),(-1,0,0),.0058,0xffe3a4,s,7)
    # the grip and the trigger
    with at((0,-.018,-.012),(.28,0,0)):
        rows=[]
        for y,w,d in((-.075,.016,.022),(-.070,.022,.030),(-.045,.021,.027),(-.015,.0195,.025),(.015,.021,.028),(.045,.022,.032)):rows.append([Vector((math.cos(TAU*i/12)*w,y,math.sin(TAU*i/12)*d)) for i in range(12)])
        skin(rows,K,g,sharp=60)
        for y in(-.045,-.025,-.005):
            with at((0,y,0)):torus(.0235,.0040,mix(K,0xffffff,.16),g,14,5,sc=(.92,1.16))
    tube([(0,.020,.020),(0,-.030,.034),(0,-.040,.062),(0,-.018,.084),(0,.022,.088)],.0062,BRS,s,7,4)
    tube([(0,.016,.046),(0,-.006,.052),(0,-.022,.062)],.0068,STL,s,7,3)
    # the rail on top, the sight
    with at((0,.0990,.16)):rbox(.018,.010,.56,K,g,.004,2)
    with at((0,.106,.43)):
        torus_=0
        with at((0,.022,0),(PI/2,0,0)):torus(.0170,.0036,BRS,s,18,6)
        rbox(.008,.012,.010,BRS,s,.002,1)
    with at((0,.112,-.09)):rbox(.026,.016,.010,K,g,.003,1)
    # the reel under it with the line
    with at((0,-.004,.235),(0,0,PI/2)):
        for x in(-.030,.030):
            with at((0,x,0)):cyl(.052,.008,BRS,s,24,.002);
            for k in range(5):
                a=TAU*k/5
                with at((math.sin(a)*.032,x*1.16,math.cos(a)*.032)):cyl(.0085,.002,BRD,s,8,0,seg=1)
        for k in range(5):
            with at((0,-.020+k*.010,0)):torus(.036+.003*(k%2),.0066,RP if k%2 else mix(RP,0xb98f4e,.35),g,22,6)
        with at((0,.044,0)):cyl(.010,.016,STL,s,10,.002)
        with at((0,.054,.018),(0,.4,0)):rbox(.012,.007,.052,STL,s,.003,1)
        with at((0,.066,.040)):cyl(.0100,.022,R,g,12,.003)
    beam=[Vector((0,.030,.235)),Vector((0,-.004,.235))]
    for x in(-.030,.030):
        with at((x*1.25,.022,.235)):rbox(.008,.062,.022,STD,s,.003,1)
    tube([(0,.030,.262),(0,.020,.36),(0,.030,.48),(0,.050,.570)],.0042,RP,g,6,4)
    # two rubber bands, stretched back to the bolt
    for x in(-1,1):tube([(x*.030,.070,.555),(x*.032,.086,.42),(x*.024,.108,.20),(x*.008,.118,.06)],.0092,R,g,8,5);
    with at((0,.064,.562)):
        for x in(-1,1):
            with at((x*.032,.006,0)):ball(.0125,R,g,seg=10,ring=7)
    # the harpoon: a mesh of its own (Bolt): it flies along +z, tail at z .05
    with at((0,.1175,0)):
        with at((0,0,.36),(PI/2,0,0)):cyl(.0085,.62,STL,'Bolt',10,.002)
        with at((0,0,.046),(PI/2,0,0)):cyl(.0125,.022,BRS,'Bolt',12,.003)
        with at((0,0,.655),(PI/2,0,0)):cyl(.0165,.050,BRS,'Bolt',12,.004)
        # three prongs with barbs
        for x in(-1,0,1):
            zt=.86 if x==0 else .815;tube([(0,0,.670),(x*.042,0,.692),(x*.050,0,.72),(x*.050,0,zt-.04)],.0085,STL,'Bolt',8,4,caps=False)
            with at((x*.050,0,zt-.045),(PI/2,0,0)):
                lathe([(.0,.060),(.013,.018),(.0175,.0),(.0085,.004),(0,.004)][::-1],0xe6edf2,'Bolt',8,sharp=30)
            for sd in(-1,1):
                with at((x*.050+sd*.013,0,zt-.050),(0,sd*.5,0)):rbox(.007,.007,.026,0xdfe7ee,'Bolt',.002,1)
        with at((0,-.017,.63)):torus(.0085,.0026,BRS,'Bolt',12,5) if 0 else None
# ---------------------------------------------------------------- the camera
def camera():
    Y,YD,K,K2,C=0xffc42a,0xd98f12,0x2b2e3a,0x474d5e,0xfff4dc;g='m_T';s='s_T'
    rbox(.250,.170,.120,lambda p,n:mix(Y,YD,ss(-.02,-.085,p.y)*.5),g,.026,4)
    for sx in(-1,1):          # rubber bumpers
        for sy in(-1,1):
            with at((sx*.108,sy*.068,0)):rbox(.052,.050,.134,K,g,.016,3)
    with at((0,.004,.055),(PI/2,0,0)):          # the lens
        lathe([(.070,0),(.074,.004),(.074,.018),(.066,.024),(.066,.046),(.071,.050),(.071,.068),(.064,.074),(.050,.070),(.044,.052),(0,.050)],K,g,30,sharp=42,close=False)
        with at((0,.020,0)):torus(.0745,.0050,BRS,s,30,6)
        with at((0,.059,0)):
            for k in range(20):
                a=TAU*k/20
                with at((math.sin(a)*.0715,0,math.cos(a)*.0715),(0,a,0)):rbox(.009,.014,.006,K2,g,.002,1)
        lathe([(.050,.052),(.040,.064),(.024,.073),(0,.077)],0x2c6fb0,g,24,close=False,sharp=180);lathe([(.026,.0735),(.013,.0785),(0,.0795)],0x123a66,g,18,close=False,sharp=180)
    P=[Vector((-.030+.004*t,.030+.006*t,.128+.0010*t)) for t in range(4)];
    with at((-.022,.030,.1262)):ball(.0100,0xffffff,g,(1,1.2,.35),10,7)
    with at((-.008,.046,.1210)):ball(.0050,0xffffff,g,(1,1,.4),8,6)
    # viewfinder on top, shutter, dials
    with at((-.062,.098,.0)):
        rbox(.070,.040,.080,K,g,.010,3)
        with at((0,.002,.040)):rbox(.046,.022,.006,0x6fc7e8,g,.003,1)
        with at((0,.002,-.040)):rbox(.046,.022,.006,0x6fc7e8,g,.003,1)
    with at((.018,.090,.012)):cyl(.017,.014,BRS,s,16,.002)
    with at((.018,.101,.012)):cyl(.0125,.014,0xe2372b,g,14,.004)
    with at((.060,.090,-.014)):
        cyl(.022,.014,K2,g,18,.002)
        for k in range(12):a=TAU*k/12;stud(Vector((math.sin(a)*.0215,0,math.cos(a)*.0215)),(math.sin(a),0,math.cos(a)),.0030,K,g,5)
        with at((0,.0085,-.010)):rbox(.003,.002,.014,0xffffff,g,.0005,1)
    # grips both sides
    for sx in(-1,1):
        tube([(sx*.118,.055,0),(sx*.165,.060,-.004),(sx*.178,.030,-.006),(sx*.178,-.030,-.006),(sx*.165,-.060,-.004),(sx*.118,-.055,0)],.0105,STL,s,9,4)
        with at((sx*.178,0,-.006)):lathe([(.012,-.040),(.0185,-.038),(.0185,-.030),(.0165,-.024),(.0175,-.008),(.0160,.006),(.0175,.020),(.0185,.030),(.0185,.038),(.012,.040)],K,g,14,close=False,sharp=50)
    # the flash: a big dish on an arm, a bulb in it
    tube([(.105,.060,-.010),(.125,.120,-.010),(.118,.160,.004)],.0085,STL,s,8,4)
    with at((.112,.185,.018),(PI/2-.06,0,0)):
        lathe([(0,-.022),(.018,-.020),(.034,-.006),(.056,.012),(.070,.030),(.074,.030),(.074,.026),(.060,.006),(.036,-.014),(.018,-.028),(0,-.030)][::-1],lambda p,n:0xf4f7fa,s,28,close=False,sharp=50)
        with at((0,.029,0)):torus(.0725,.0042,BRS,s,28,6)
        with at((0,.006,0)):ball(.0195,0xfffbe6,'Flash',(1,1.15,1),14,10)
        with at((0,-.018,0)):cyl(.0125,.020,BRS,s,12,.002)
    # the back: a cream plate, a frame counter, a winding key
    with at((.022,-.008,-.061)):
        plate(rrect(.128,.098,.014),.007,C,g,.002)
        with at((-.026,.010,-.004)):plate(rrect(.052,.040,.006),.004,0x173a33,g,.001,1);
        with at((-.026,.010,-.0065)):plate(rrect(.046,.034,.005),.002,0x58e0a8,'g_T',.0005,1)
        for k in range(3):
            with at((-.044+k*.018,-.030,-.005)):rbox(.011,.011,.006,(0xe2372b,0x35c9b7,0xffc42a)[k],g,.002,1)
    wheel(Vector((.062,-.004,-.066)),(0,0,-1),.0165,0xe2372b,g,3)
    star(Vector((-.086,-.052,.0605)),(0,0,1),.020,0xff7a4d,g,.3)
    with at((.082,-.062,.060)):
        with at(m=aim((0,0,0),(0,0,1))):lathe([(.0095,0),(.006,.008),(.0035,.008),(.003,.004),(0,.004)],0xf2e6d4,g,8,sharp=40,close=False)
# ---------------------------------------------------------------- the treasure finder
def finder():
    T,TD,K,K2,O,C=0x27a69a,0x15705f,0x2b2e3a,0x474d5e,0xff7a2a,0xfff1d6;g='m_T';s='s_T'
    # grip at the origin, the head above it, dish in front, screen behind
    with at((0,-.018,0),(.10,0,0)):
        lathe([(0,-.085),(.020,-.085),(.027,-.078),(.027,-.068),(.0215,-.060),(.0235,-.040),(.0210,-.020),(.0235,.0),(.0210,.020),(.0235,.040),(.024,.060)],K,g,16,sharp=50)
        with at((0,.016,.024)):rbox(.013,.036,.014,O,g,.005,2)
    with at((0,.110,0)):
        rbox(.168,.130,.092,lambda p,n:mix(T,TD,ss(.13,.04,p.y)*.6),g,.028,4)
        for sx in(-1,1):
            with at((sx*.082,0,0)):rbox(.014,.082,.058,C,g,.005,2);
            for k in range(3):
                with at((sx*.0895,-.022+k*.022,0)):rbox(.004,.008,.040,TD,g,.0015,1)
        # the screen's frame (the picture itself is drawn by the game: mesh Screen, a round disc looking back at him)
        with at((-.006,.004,-.046),(-PI/2,0,0)):
            lathe([(.0660,-.006),(.0660,.006),(.0600,.014),(.0540,.014),(.0515,.008),(.0515,.002)],BRS,s,30,close=False,sharp=42);
            for k in range(8):a=TAU*(k+.5)/8;stud(Vector((math.sin(a)*.0590,.0135,math.cos(a)*.0590)),(0,1,0),.0040,0xffe3a4,s,6)
            with at((0,.0058,0)):lathe([(0,0),(.0520,0)],0x0b3b2c,'Screen',32,close=False)
        # knobs beside it
        for y,c in((.040,O),(.010,0xffd23a),(-.022,0xe2372b)):
            with at(m=aim((.070,y,-.047),(0,0,-1))):cyl(.0095,.012,c,g,12,.003)
        # the dish in front, turning (Dish), with a feeler
        with at((0,.010,.046),(PI/2,0,0)):
            cyl(.018,.030,BRS,s,14,.003)
            with at((0,.030,0)):
                lathe([(0,.000),(.024,.004),(.052,.018),(.076,.040),(.082,.040),(.080,.034),(.054,.010),(.026,-.006),(0,-.010)][::-1],C,'Dish',28,close=False,sharp=50)
                with at((0,.039,0)):torus(.0790,.0046,O,'Dish',28,6)
                for r in(.030,.056):
                    with at((0,.006+r*r*7,0)):torus(r,.0024,TD,'Dish',24,5)
                with at((0,.026,0)):cyl(.0040,.050,STL,'Dish',8,.001)
                with at((0,.054,0)):ball(.0095,0xe2372b,'Dish',seg=12,ring=8)
        # aerial with a coil and a light on top
        with at((.056,.064,.010),(0,0,-.22)):
            cyl(.0090,.016,BRS,s,12,.002);
            with at((0,.050,0)):cyl(.0034,.090,STL,s,7,.001)
            tube([(math.sin(i*1.05)*.0082,.022+i*.0021,math.cos(i*1.05)*.0082) for i in range(26)],.0019,O,g,5,1)
            with at((0,.100,0)):ball(.0110,0xff5a3a,'Lamp',seg=12,ring=8)
        star(Vector((-.050,-.040,.0470)),(0,0,1),.018,0xff7a4d,g,.3)
# ---------------------------------------------------------------- the air bottle
def bottle():
    Y,K,R,W=0xffc52e,0x2b2e3a,0xe2412f,0xfff6e2;g='m_T';s='s_T'
    lathe([(0,-.105),(.030,-.105),(.036,-.099),(.038,-.088),(.038,-.0865),(.038,.040),(.0365,.052),(.031,.064),(.022,.073),(.014,.077),(0,.077)],lambda p,n:K if p.y<-.0868 else Y,g,24,sharp=50)
    for y,w,c in((-.050,.030,R),(-.0315,.005,W),(-.0685,.005,W)):
        with at((0,y,0)):lathe([(.0378,-w/2),(.0392,-w/2+.0008),(.0392,w/2-.0008),(.0378,w/2)],c,g,24,close=False,sharp=45)
    for u,c in((.0,W),):          # a plus: 'more'
        for r in(0,PI/2):
            P=[Vector((math.sin(q*math.cos(r))*.0392,.012+q*.038*math.sin(r),math.cos(q*math.cos(r))*.0392)) for q in(-.42,-.21,0,.21,.42)];band(P,.0115,.0018,R,g,lambda p:Vector((p.x,0,p.z)),closed=False,step=2)
    shine([Vector((math.sin(-.95)*.0385,-.02+.055*t/5,math.cos(-.95)*.0385)) for t in range(6)],.0075,0xffffff,g,.0012,lambda p:Vector((p.x,0,p.z)))
    with at((0,.086,0)):cyl(.0150,.022,BRS,s,14,.002)
    with at((0,.104,0)):rbox(.036,.026,.030,K,g,.008,3)
    with at((0,.108,.024)):rbox(.026,.014,.026,mix(K,0xffffff,.15),g,.005,2)
    with at((0,.108,.040)):rbox(.034,.018,.010,mix(K,0xffffff,.25),g,.004,2)
    with at((0,.120,0)):cyl(.0110,.010,R,g,14,.003)
    wheel(Vector((-.018,.104,0)),(-1,0,0),.0135,R,g,4)
    gauge(Vector((.020,.103,0)),(1,0,0),.0120,v=.95)
    tube([(0,.070,-.030),(0,.100,-.044),(0,.118,-.036),(0,.104,-.014)],.0032,0xf0dca8,g,6,4)
# ---------------------------------------------------------------- the shark spray
def spray():
    W,B,R,O,K=0xf4f7fb,0x2a7fb8,0xe2372b,0xff8a1f,0x2b2e3a;g='m_T';s='s_T'
    lathe([(0,-.110),(.036,-.110),(.0395,-.106),(.0395,-.100),(.038,-.097),(.038,-.0962),(.038,-.0455),(.038,-.0445),(.038,.052),(.038,.0528),(.0385,.056),(.0360,.064),(.024,.074),(.0165,.078),(0,.078)],lambda p,n:STL if p.y<-.0966 or p.y>.0524 else B if p.y<-.0450 else W,g,28,sharp=50)
    with at((0,-.0450,0)):lathe([(.0378,-.003),(.0390,-.0022),(.0390,.0022),(.0378,.003)],O,g,28,close=False)
    # the sign: a shark in a red ring, crossed out
    q=lambda u,v,o=.0390:Vector((math.sin(u/.038)*o,.006+v,math.cos(u/.038)*o))
    band([q(math.cos(TAU*i/22)*.0290,math.sin(TAU*i/22)*.0290) for i in range(22)],.0070,.0020,R,g,lambda p:Vector((p.x,0,p.z)),step=1)
    S=[(-.021,.000),(-.012,.007),(-.002,.0085),(.001,.0165),(.006,.008),(.014,.004),(.022,.0105),(.0205,.000),(.022,-.0085),(.014,-.003),(.004,-.006),(.001,-.0125),(-.003,-.006),(-.013,-.005)]
    S=[(x*1.22,y*1.30) for x,y in S];F=[q(x,y,.0408) for x,y in S];c=q(-.002,.001,.0412);mesh(F+[c],[(i,(i+1)%len(F),len(F)) for i in range(len(F))],0x54687c,g,sharp=180)
    with at(q(-.0160,.0024,.0412)):ball(.0017,0xffffff,g,seg=6,ring=4)
    band([q(-.0195+.039*t/8,-.0195+.039*t/8,.0392) for t in range(9)],.0058,.0012,R,g,lambda p:Vector((p.x,0,p.z)),closed=False,step=1)
    for k in range(3):band([q(-.020+.040*t/4,-.072-.0085*k+0*t,.0378) for t in range(5)],.0030,.0010,0xcfe8f6,g,lambda p:Vector((p.x,0,p.z)),closed=False,step=1)
    # the cap and nozzle
    with at((0,.087,0)):lathe([(.0165,-.010),(.0165,.004),(.0135,.012),(0,.013)],O,g,18,sharp=45)
    with at((0,.102,0)):rbox(.020,.014,.022,mix(O,0,.10),g,.005,2)
    with at((0,.101,.0125),(PI/2,0,0)):cyl(.0048,.006,K,g,10,.001)
    shine([Vector((math.sin(-1.05)*.0382,-.020+.060*t/5,math.cos(-1.05)*.0382)) for t in range(6)],.0070,0xffffff,g,.0012,lambda p:Vector((p.x,0,p.z)))
# ---------------------------------------------------------------- the air tent
def tent():
    R,W,O,Y,K,B,RP=0xe8412f,0xfff4e0,0xff8a2a,0xffc83a,0x2b2e3a,0x2a86b8,0xf0dca8;g='m_T';s='s_T';RR=1.25;H=1.62
    dome=lambda a,e,k=1:Vector((math.sin(a)*math.cos(e)*RR*k,.16+math.sin(e)*(H-.16)*k,math.cos(a)*math.cos(e)*RR*k))
    # the ring it stands on: a fat striped tube, open at the door
    da=.52;n=40;P=[Vector((math.sin(da+(TAU-2*da)*i/n)*RR,.15,math.cos(da+(TAU-2*da)*i/n)*RR)) for i in range(n+1)]
    for k in range(10):
        q=P[k*4:(k+1)*4+1];tube(q,.150,R if k%2==0 else W,g,14,2,caps=(k in(0,9)))
        if k:
            t=(P[k*4+1]-P[k*4-1]).normalized()
            with at(m=aim(P[k*4],t)):torus(.1500,.0095,K if 0 else mix(R,0,.25),g,18,5)
    # ribs up to the crown
    for k in range(7):
        a=da+(TAU-2*da)*k/6;tube([dome(a,e) for e in(.05,.35,.7,1.05,1.36)],lambda t:.062-.014*t,O if k in(0,6) else(W if k%2 else R),g,10,3)
    # the door: an arch of its own
    A=[dome(-da,.05),dome(-da*.96,.35),dome(-da*.82,.62),dome(-da*.42,.80),dome(0,.85),dome(da*.42,.80),dome(da*.82,.62),dome(da*.96,.35),dome(da,.05)];tube([p*1.012 for p in A],.066,Y,g,10,4)
    for i in(2,4,6):
        with at(A[i]*1.03):ball(.080,O,g,seg=12,ring=8) if 0 else None
    # the crown and a flag
    with at((0,H-.02,0)):
        lathe([(.30,-.045),(.26,.015),(.16,.055),(.05,.070),(0,.070)],R,g,24,sharp=60,close=False);torus(.29,.030,Y,g,28,8)
        with at((0,-.03,0)):torus(.29,.030,Y,g,28,8) if 0 else None
        with at((0,.18,0)):cyl(.012,.24,BRS,s,8,.002)
        with at((0,.31,0)):ball(.028,BRS,s,seg=12,ring=8)
    F=[(0,0),(.24,-.055),(0,-.115)]
    with at((.012,H+.265,0)):plate(F,.014,Y,g,.003,1,fn=lambda v:Vector((v.x,v.y,v.z+.030*math.sin(v.x*16))),div=.045)
    # skin between the ribs (glass) with stitched panels low down
    m=33;rows=[[dome(da+(TAU-2*da)*i/(m-1),e,.985) for i in range(m)] for e in(.0,.28,.56,.84,1.10,1.32)];skin(rows,0xbfe8f4,'x_T',closed=False,sharp=180)
    ro=[];               # over the door
    for e in(.93,1.10,1.32):ro.append([dome(-da+2*da*i/6,e,.985) for i in range(7)])
    skin(ro,0xbfe8f4,'x_T',closed=False,sharp=180)
    for k in range(6):          # a hem of coloured cloth at the bottom of every panel
        a0=da+(TAU-2*da)*k/6;a1=da+(TAU-2*da)*(k+1)/6;q=[[dome(a0+(a1-a0)*i/18,e if e<.3 else .27+.075*abs(math.sin(PI*i/6))**.7,.992) for i in range(19)] for e in(.04,.20,.34)];tube(q[2],.014,W,g,5,1)
        skin(q,B if k%2 else 0x3fa9d6,g,closed=False,sharp=180);skin([[p*.997 for p in r][::-1] for r in q],mix(B if k%2 else 0x3fa9d6,0,.15),g,closed=False,sharp=180)
    # the floor: boards and a cushion
    cyl_=0
    with at((0,.030,0)):cyl(1.16,.050,0xc78a4c,g,36,.010)
    for k in range(-4,5):
        x=k*.25;l=math.sqrt(max(0,1.15**2-x*x))*2
        with at((x,.0565,0)):rbox(.010,.004,l,0x8a5a2a,g,.001,1)
    with at((-.42,.13,-.45),(0,.6,0)):rbox(.56,.16,.46,R,g,.070,4,fn=lambda v:Vector((v.x,v.y,v.z)));
    with at((-.42,.215,-.45),(0,.6,0)):
        for x,z in((-.12,-.08),(.12,.08),(0,0),(.12,-.08),(-.12,.08)):
            with at((x,0,z)):ball(.018,Y,g,(1,.5,1),8,6)
    # its own air: a big bottle strapped behind, a valve that bubbles (at x .62, y .62, z -.62)
    with at((.60,.05,-.60)):
        lathe([(0,0),(.115,0),(.13,.015),(.13,.44),(.12,.50),(.085,.545),(.04,.565),(0,.565)],lambda p,n:Y if p.y>.52 else B,g,22,sharp=50)
        for y in(.12,.38):
            with at((0,y,0)):lathe([(.129,-.018),(.138,-.016),(.138,.016),(.129,.018)],STL,s,22,close=False,sharp=45)
        with at((0,.590,0)):cyl(.032,.05,BRS,s,12,.004)
    wheel(Vector((.60,.655,-.60)),(0,1,0),.050,R,g,5)
    tube([(.57,.66,-.57),(.40,.80,-.44),(.10,.72,-.34),(-.08,.50,-.30)],.020,K,g,8,5)
    gauge(Vector((.545,.42,-.475)),(-.4,.1,.9),.050,v=.85)
    # sandbags and ropes to hold it down
    for k in range(6):
        a=da+.30+(TAU-2*da-.60)*k/5;p=Vector((math.sin(a)*1.62,.085,math.cos(a)*1.62))
        with at(p,(0,a+PI/2,.08*(k%2))):
            ball(.150,mix(0xd9b27a,0xb88a50,.3*(k%2)),g,(1.25,.62,.85),14,9);
            with at((.17,.030,0),(0,0,PI/2-.3)):torus(.030,.012,RP,g,10,6);
        rope([p+Vector((0,.080,0)),(p+dome(a,.42,1.03))/2+Vector((0,-.05,0)),dome(a,.42,1.03)],.013,RP,g,5,n=6)
        with at(dome(a,.42,1.03)):ball(.030,BRS,s,seg=10,ring=7)
    # a lantern hanging in the middle
    tube([(0,H-.05,0),(0,H-.24,0)],.006,K,g,6,1,smooth=False)
    with at((0,H-.31,0)):ball(.055,0xffe9a0,'g_T',seg=14,ring=10);
    with at((0,H-.25,0)):cyl(.040,.030,BRS,s,14,.004)
    with at((0,H-.365,0)):cyl(.030,.018,BRS,s,14,.004)
THINGS={'scooter':scooter,'harpoon':harpoon,'camera':camera,'finder':finder,'bottle':bottle,'spray':spray,'tent':tent}
PIV={'scooter':{'Prop':((0,0,-.365),(0,0,1))},'finder':{'Dish':((0,.120,.076),(0,0,1))}}
VW={'scooter':[(.6,.22),(.0,-.25),(PI*.85,.4),(PI*.5-.2,-.05)],'harpoon':[(PI*.5-.3,.2),(PI*1.5,.1),(PI*.5+.6,.5),(.3,.15)],'camera':[(.45,.2),(-.5,.1),(PI-.3,.15),(0,.0)],'finder':[(.5,.15),(PI,.05),(PI-.6,.25),(-1.2,.1)],'bottle':[(.3,.1),(-.8,.1),(PI*.6,.2),(PI,0)],'spray':[(0,.05),(.7,.2),(-.9,.0),(PI,.1)],'tent':[(.45,.22),(-.6,.12),(PI-.5,.35),(0,.02)]}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];which=a[2:] or list(THINGS)
    for k in which:
        big=k=='tent';reset();THINGS[k]();join('_T');O=finish(PIV.get(k,{}),aok=.42,aod=.30 if big else .05 if k=='scooter' else .03,noao=('x_T','g_T','Screen'),rays=20);print(k,tris(O),'triangles');export(f'{a[0]}/{k}.glb',O)
        if len(a)>1 and a[1]!='-':look([o for o in O if o.name!='x_T'],f'{a[1]}/{k}.jpg',views=VW[k],size=520,ink={'tent':.009,'scooter':.0045}.get(k,.0028 if k in('camera','harpoon') else .0018),glow=('g_T','Screen'))
