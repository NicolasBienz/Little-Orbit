"""The big remote control on Atlantis' island (metres; stands on y 0, its face to +z). Moving parts are meshes of their own with a pivot: Go (the big button), B0..B8 (rubber buttons), Pad, Knob, Ant (the aerial: bends
from its foot), Lamp (blinks), Coil (the spring under it), Screen (its picture is drawn by the game: a flat piece, x and y from its box), Wheel (hand wheel at the side). m_K/s_K/g_K the case (matt, metal, glows): it nods about the bolts
(PIV_K); m_T/s_T the stand.
/tmp/bl/bin/python make_remote.py -- outfolder [picture folder]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dkit import *;from look import *
from make_back import STL,STD,BRS,BRD,star,gauge,wheel,buckle
from make_feet import scallop,rope
TILT=-.24;BASE=Vector((0,.78,-.02));W2,H,DP=.50,1.62,.30          # the case: half its width, its height, how deep; leaning back
def remote():
    R,RD,C,CD,K,K2,T,TD,Y,O,G,B=0xe8402c,0xb42a1e,0xfff0d2,0xe0c898,0x2a2d38,0x454b5c,0x25a59a,0x15706a,0xffc52e,0xff8226,0x6fc043,0x2f86d0;g='m_T';s='s_T'
    F=mat(BASE,(TILT,0,0));front=DP/2
    # the case: a fat rounded slab, waisted like an old handset, in two shells with a seam
    def prof(y):          # half width at height y (0 bottom .. 1 top)
        return W2*(.90+.10*math.cos((y-.12)*PI*1.9)**2*1.0-.045*math.sin(PI*y)+(.05*ss(.62,.95,y)))
    def ring(y,k,z,n=44,sq=3.4):
        yy=y*H;P=[];return yy
    def shell(z0,z1,z2,col,k0,k1,k2):
        """a rounded slab outline between three depths"""
        n=64;out=lambda k:[Vector((math.copysign(1,math.cos(a))*abs(math.cos(a))**(2/3.6)*k*.5,.5+math.copysign(1,math.sin(a))*abs(math.sin(a))**(2/5.2)*.5*(1-(1-k)*(W2/H)*2*.5),0)) for a in[TAU*i/n for i in range(n)]]
        rows=[]
        for z,k in((z0,k0),(z0+(z1-z0)*.12,k0+(k1-k0)*.62),(z0+(z1-z0)*.45,k0+(k1-k0)*.93),(z1,k1),(z2,k2)):
            rows.append([Vector((p.x*2*prof(p.y)/1.0*(1 if 1 else 1),p.y*H,z)) for p in out(k)])
        return rows
    g='m_K';s='s_K'
    with at(m=F):
        A=shell(-DP/2,-.03,.0,R,.80,1.0,1.0);skin(A,lambda p,n:mix(R,RD,.75),g,caps=(True,False),sharp=60)
        A=shell(DP/2,.05,.0,R,.86,1.0,1.0);skin(A,lambda p,n:mix(R,RD,ss(.55,-.15,p.y-.78)*.45),g,caps=(True,False),sharp=60)
        out=shell(0,0,0,R,1,1,1)[0];tube([p*1 for p in out[::2]],.022,C,g,8,1,closed=True)          # the cream bead along the seam
        def fz(x=0,y=0):return front
        # the face plate: cream, sunk a little, with screws
        n=48;pl=[]
        for i in range(n):
            a=TAU*i/n;px=math.copysign(1,math.cos(a))*abs(math.cos(a))**(2/4.5)*.5;py=.5+math.copysign(1,math.sin(a))*abs(math.sin(a))**(2/6.5)*.5;yy=.075+py*.85;pl.append((px*2*(prof(yy)-.075),yy*H))
        with at((0,0,front+.004)):plate(pl,.022,lambda p,n:mix(C,CD,ss(1.2,.85,p.y)*.55),g,.008,2)
        for x,y in((-.385,.175),(.385,.175),(-.385,1.450),(.385,1.450)):screw(Vector((x*.96,y,front+.014)),(0,0,1),.022,STL,0x4c5560,s,x*3+y*2)
        z=front+.015
        # the screen: a brass porthole frame, square with round corners, a hood over it
        with at((0,1.215,z)):
            plate(rrect(.640,.420,.10,7),.040,BRS,s,.012,2)
            with at((0,0,.020)):plate(rrect(.560,.340,.075,7),.020,K,g,.005,1)
            for i in range(10):
                a=TAU*(i+.5)/10;x=math.copysign(1,math.cos(a))*abs(math.cos(a))**.55*.296;y=math.copysign(1,math.sin(a))*abs(math.sin(a))**.55*.187;stud(Vector((x,y,.0195)),(0,0,1),.0135,0xffe3a4,s,8)
            with at((0,0,.0315)):
                me=[Vector((x,y,.010*(1-(x/.27)**2)*(1-(y/.165)**2))) for y in[-.155+.31*j/6 for j in range(7)] for x in[-.262+.524*i/10 for i in range(11)]]
                mesh(me,[(j*11+i,j*11+i+1,(j+1)*11+i+1,(j+1)*11+i) for j in range(6) for i in range(10)],0x0e4a3c,'Screen',180,recalc=False)
            with at((0,.225,.050),(.35,0,0)):rbox(.600,.022,.115,R,g,.010,3,fn=lambda v:Vector((v.x,v.y-.10*v.x*v.x,v.z)),div=(8,1,1))
            shine([Vector((-.215+.030*t/2,.030+.080*t/2,.0415)) for t in range(3)],.020,0xffffff,g,.001,(0,0,1));shine([Vector((-.178+.022*t/2,.045+.060*t/2,.0420)) for t in range(3)],.010,0xffffff,g,.001,(0,0,1))
        # a lamp by the screen, a speaker below
        def btn(name,x,y,r,col,h=.055,shape=None,mark=None):
            """a rubber button that can sink: a collar on the plate and the button itself as a mesh of its own"""
            with at((x,y,z)):
                if shape:
                    plate(rrect(shape[0]+.034,shape[1]+.034,shape[2]+.012,5),.020,K,g,.006,1)
                    with at((0,0,h*.5)):plate(rrect(*shape,5),h,lambda p,n:col,name,.014,3)
                else:
                    with at((0,0,.006),(PI/2,0,0)):lathe([(r+.020,-.008),(r+.020,.004),(r+.013,.012),(r+.003,.012),(r+.003,-.004)],K,g,26,close=False,sharp=45)
                    with at((0,0,.004),(PI/2,0,0)):lathe([(r,-.004),(r,h*.62),(r*.95,h*.82),(r*.82,h*.95),(r*.55,h*1.02),(0,h*1.05)],lambda p,n:col,name,24,close=False,sharp=80)
                top=h*1.05+.004 if not shape else h
                if mark:mark(top,name)
            PIVS[name]=(F@Vector((x,y,z)),F.to_3x3()@Vector((0,0,1)))
        wh=0xfffaf0
        def bar(u,v,w,h,a,top,nm,c=wh):
            with at((u,v,top-.002),(0,0,a)):rbox(w,h,.008,c,nm,.003,1)
        # power (small, red, top left), then the ring pad in the middle
        def power(t,nm):
            band([Vector((math.sin(a)*.021,math.cos(a)*.021,t-.004)) for a in[.6+(TAU-1.2)*i/14 for i in range(15)]],.008,.005,wh,nm,(0,0,1),closed=False,step=1);bar(0,.018,.008,.026,0,t+.001,nm)
        btn('B0',-.315,.925,.044,0xe2281f,.05,None,power)
        # the big GO button bottom middle, with a ring of light
        def go(t,nm):
            # a fin and bubbles? a plain bold star
            S=[]
            for i in range(10):a=PI/2+TAU*i/10;r_=.046 if i%2==0 else .020;S.append((math.cos(a)*r_,math.sin(a)*r_))
            with at((0,0,t-.002)):plate(S,.010,wh,nm,.003,1)
        btn('Go',.0,.300,.098,O,.080,None,go)
        with at((0,.300,z+.006),(PI/2,0,0)):torus(.132,.012,Y,'g_K',34,7)
        # the pad: a round of four arrows
        with at((0,.665,z)):
            with at((0,0,.004),(PI/2,0,0)):lathe([(.168,-.008),(.168,.004),(.158,.014),(.146,.014),(.146,-.004)],K,g,36,close=False,sharp=45)
            with at((0,0,.004),(PI/2,0,0)):lathe([(.143,-.004),(.143,.026),(.136,.036),(.100,.040),(.056,.032),(.050,.024),(.050,-.004)],K2,'Pad',36,close=False,sharp=50)
            for k in range(4):
                with at((0,0,.041),(0,0,PI/2*k)):plate([(-.026,.082),(.026,.082),(0,.118)],.010,Y,'Pad',.003,1)
            PIVS['Pad']=(F@Vector((0,.665,z)),F.to_3x3()@Vector((0,0,1)))
        btn('B1',0,.665,.040,Y,.052)
        # six coloured rubber buttons, each with a sign
        def plus(t,nm):bar(0,0,.040,.011,0,t+.001,nm);bar(0,0,.011,.040,0,t+.001,nm)
        def minus(t,nm):bar(0,0,.040,.011,0,t+.001,nm)
        def tri(t,nm):
            with at((0,0,t-.001)):plate([(-.014,-.020),(.022,0),(-.014,.020)],.008,wh,nm,.002,1)
        def drop(t,nm):
            P=[(0,.028),(.010,.010),(.017,-.004),(.014,-.016),(.0,-.022),(-.014,-.016),(-.017,-.004),(-.010,.010)]
            with at((0,0,t-.001)):plate(P,.008,wh,nm,.002,1)
        def fish(t,nm):
            P=[(-.024,.0),(-.010,.013),(.006,.011),(.014,.002),(.026,.013),(.026,-.013),(.014,-.002),(.006,-.011),(-.010,-.013)]
            with at((0,0,t-.001)):plate(P,.008,wh,nm,.002,1)
        def wave(t,nm):tube([Vector((-.026+.052*i/8,.009*math.sin(i*PI/2.0),t)) for i in range(9)],.0055,wh,nm,5,2)
        for i,(x,y,c,m) in enumerate(((-.315,.720,T,fish),(-.315,.560,G,wave),(.315,.920,B,drop),(.315,.720,Y,tri),(.315,.560,T,plus),(.315,.420,G,minus))):btn('B%d'%(i+2),x,y,.047,c,.050,None,m)
        # a slider on the left, a knob with a pointer below it
        with at((-.315,.415,z)):
            plate(rrect(.120,.044,.020),.016,K,g,.005,1)
            with at((.018,0,.018)):rbox(.032,.056,.030,O,g,.008,2);
        with at((-.300,.245,z)):
            with at((0,0,.004),(PI/2,0,0)):cyl(.062,.014,K,g,24,.004)
            with at((0,0,.030),(PI/2,0,0)):lathe([(.050,-.022),(.048,.012),(.040,.020),(0,.022)],C,'Knob',18,sharp=45,close=False,sq=lambda a:1+.05*math.cos(a*9))
            with at((0,.024,.053)):rbox(.009,.032,.006,0xe2281f,'Knob',.002,1)
            for k in range(7):
                a=-2.1+4.2*k/6
                with at((math.sin(a)*.078,math.cos(a)*.078,.002),(0,0,-a)):rbox(.006,.016,.006,K,g,.002,1)
            PIVS['Knob']=(F@Vector((-.300,.245,z)),F.to_3x3()@Vector((0,0,1)))
        gauge(Vector((.300,.235,z+.012)),(0,0,1),.066,v=.62)
        # a cracked sticker, a row of holes to speak through
        for r_ in range(3):
            for c_ in range(7-abs(r_-1)):
                with at((-.066+.022*c_+.011*abs(r_-1),.118+.022*r_,z-.003),(PI/2,0,0)):cyl(.0066,.006,K,g,8,0,seg=1)
        # sides: grips of ribbed rubber, a hand wheel, a plug, a name plate
        for sx in(-1,1):
            for k in range(7):
                y=.46+.052*k;w=prof(y/H)
                with at((sx*(w*1.0+.002),y,.0)):rbox(.050,.032,.236,K,g,.012,2)
        PIVS['Wheel']=(F@Vector((prof(.70)+.050,1.130,.0)),F.to_3x3()@Vector((1,0,0)))
        with at((prof(.70)+.050,1.130,.0),(0,0,-PI/2)):
            with at((0,-.030,0)):cyl(.026,.070,BRS,s,12,.004)
            torus(.088,.018,T,'Wheel',28,9);cyl(.030,.030,BRS,'Wheel',14,.005)
            for k in range(5):
                with at((0,0,0),(0,TAU*k/5,0)):
                    with at((.050,0,0)):rbox(.080,.016,.018,T,'Wheel',.005,1)
                    with at((.088,.018,0)):ball(.014,Y,'Wheel',seg=8,ring=6) if k==0 else None
        # behind: a lid with four bolts, slots, a hook
        with at((0,.92,-DP/2-.004),(0,PI,0)):
            plate(rrect(.52,.64,.06),.022,RD,g,.008,2)
            for x in(-1,1):
                for y in(-1,1):screw(Vector((x*.215,y*.275,.011)),(0,0,1),.020,STL,0x4c5560,s,x+y*2)
            for k in range(5):
                with at((0,-.10+k*.050,.012)):rbox(.300,.020,.012,K,g,.005,1)
            with at((0,.215,.012)):plate([(-.030,.075),(.045,.075),(.012,.012),(.050,.012),(-.036,-.080),(-.006,-.010),(-.048,-.010)],.010,Y,g,.003,1)
        # the aerial: a brass foot, a spring, three lengths of tube, a ball
        PIVS['Ant']=(F@Vector((.27,H-.010,-.020)),F.to_3x3()@Vector((0,0,1)))
        with at((.27,H-.030,-.020),(0,0,-.16)):
            cyl(.050,.060,BRS,s,18,.010)
            with at((0,.036,0)):cyl(.038,.024,K,g,16,.006)
            tube([(math.sin(i*1.15)*.030,.045+i*.0042,math.cos(i*1.15)*.030) for i in range(30)],.0072,STL,'Ant',6,1)
            for y0,l,r in((.040,.400,.0165),(.430,.300,.0120),(.720,.250,.0080)):
                with at((0,y0+l/2,0)):cyl(r,l,STL,'Ant',12,.003)
                with at((0,y0+l,0)):cyl(r*1.30,.022,BRS,'Ant',12,.004)
            with at((0,1.010,0)):ball(.052,0xe2281f,'Ant',seg=18,ring=12);
            shine([Vector((math.sin(-.7+.05*t)*.0525*math.cos(.2+.16*t),1.010+.0525*math.sin(.2+.16*t),math.cos(-.7+.05*t)*.0525*math.cos(.2+.16*t))) for t in range(6)],.013,0xffffff,'Ant',.001,lambda p:p-Vector((0,1.010,0)))
            # weed caught on it
            for q in range(2):
                P=[Vector((.004+.03*q,.52-.02*q,.012)),Vector((.045+.02*q,.48,.020)),Vector((.075+.01*q,.40-.03*q,.010)),Vector((.070+.03*q,.30-.05*q,.016)),Vector((.090+.02*q,.22-.05*q,.006))]
                band(P,.030-.006*q,.004,(0x4d8f34,0x79ad3c)[q],'Ant',lambda p:(.3,.2,1),closed=False,step=4,wf=lambda u:math.sin(PI*(.12+.82*u))**.6)
        # the light on top: a red dome in a cage
        with at((-.20,H-.016,-.010)):
            cyl(.066,.034,BRS,s,20,.008)
            with at((0,.016,0)):lathe([(.048,0),(.048,.030),(.040,.056),(.022,.072),(0,.077)],0xff4a30,'Lamp',18,close=False,sharp=180)
            for k in range(3):
                with at((0,0,0),(0,PI*k/3,0)):tube([(-.056,.016,0),(-.054,.055,0),(-.030,.092,0),(0,.102,0),(.030,.092,0),(.054,.055,0),(.056,.016,0)],.0058,BRS,s,5,2)
        # time has been at it: scratches, a patch, barnacles, a starfish, shells, weed over one corner
        zz=front+.0165
        for x,y,a,l in((-.10,1.000,.5,.15),(-.06,.985,.62,.10),(.18,.120,-.4,.13),(-.40,1.02,1.3,.10)):shine([Vector((x+math.cos(a)*l*t/2,y+math.sin(a)*l*t/2,zz)) for t in range(3)],.0085,mix(CD,0x9a7c4a,.55),g,.0012,(0,0,1))
        for x,y,a,l in((-.455,1.36,1.2,.12),(.440,.30,1.8,.16),(.452,.37,1.7,.09)):shine([Vector((x+math.cos(a)*l*t/2,y+math.sin(a)*l*t/2,front-.030)) for t in range(3)],.010,0xffb8a4,g,.0012,(.6 if x>0 else -.6,0,1))
        for x,y,r,b in((-.398,.120,.026,0),(-.352,.095,.018,0),(-.420,.075,.015,0),(-.372,.142,.013,0),(.395,1.330,.022,0),(.408,1.375,.014,0)):
            with at(m=aim(Vector((x,y,front+.012)),(x*.25,0,1))):lathe([(r,-.004),(r*.92,r*.30),(r*.62,r*.95),(r*.40,r*.98),(r*.32,r*.55),(0,r*.50)],0xf4e9d6,g,9,sharp=35,close=False)
        star(Vector((.395,1.075,front+.013)),(0,0,1),.070,0xff7a3c,g,.35)
        with at(m=aim(Vector((-.33,1.455,front+.010)),(-.1,.2,1),(0,1,0))):
            with at((0,0,0),(0,.4,0)):scallop(.075,0xffc6ae,0xf0745e,g,9,30)
        with at((.440,.055,front-.010),(.5,.3,.2)):
            # a little sea snail: a wound cone
            P=[Vector((math.sin(i*.62)*(.040-.0014*i),.016+i*.0034,math.cos(i*.62)*(.040-.0014*i))) for i in range(26)];tube(P,lambda t:.026*(1-.88*t),lambda p,n:mix(0xf6d9a8,0xc9824a,.5+.5*math.sin(p.y*150+p.x*120)),g,8,2)
        for k,(x0,ph,c,l) in enumerate(((-.36,0,0x3f7f35,.52),(-.30,1.3,0x6ba53a,.40),(-.23,2.4,0x4d8f34,.30),(-.40,3.3,0x86b53f,.34))):
            P=[Vector((x0+.04,H+.004,-.12)),Vector((x0,H+.018,.02)),Vector((x0-.02,H-.045,front+.030))]
            for q in range(1,6):P.append(Vector((x0-.02+.022*math.sin(q*1.4+ph),H-.045-l*q/5,front+.026+.010*math.sin(q*2+ph))))
            band(P,.062-.006*k,.0060,(lambda c:lambda p,n:mix(c,0xb6d458,.35*ss(.2,.9,math.sin(p.y*60+p.x*30)*.5+.5)))(c),g,lambda p:(0,.35 if p.y>2.3 else .05,1),closed=False,step=3,wf=lambda u:(.75+.25*math.sin(u*22))*(1-ss(.72,1.0,u)*.85))
    g='m_T';s='s_T'
    # ---- what it stands on: a drum of driftwood and brass sunk in the sand, a bent bracket, a bundle of cable
    WD,WDD=0xb98a58,0x7f5732
    with at((0,.05,-.02)):
        for k in range(14):
            a=TAU*k/14;c=mix(WD,WDD,.15+.5*((k*7)%5)/5);r=.500;hh=.34+.035*math.sin(k*2.1)
            with at((math.sin(a)*r,hh/2-.05,math.cos(a)*r),(0,a,0)):rbox(.222,hh,.050,(lambda c:lambda p,n:mix(c,WDD,.45*ss(.3,.95,math.sin(p.x*50+p.z*45+math.sin(p.y*20))*.5+.5)))(c),g,.012,2)
        for y in(.060,.225):
            with at((0,y,0)):lathe([(.515,-.022),(.536,-.020),(.540,-.012),(.540,.012),(.536,.020),(.515,.022)],BRS if y>.1 else BRD,s,42,close=False,sharp=42)
            for k in range(7):a=TAU*(k+.5)/7;stud(Vector((math.sin(a)*.539,y,math.cos(a)*.539)),(math.sin(a),0,math.cos(a)),.0135,0xffe3a4,s,8)
        with at((0,.285,0)):cyl(.470,.030,mix(WD,WDD,.3),g,36,.006)
        for k in range(-3,4):
            x=k*.125
            with at((x,.302,0)):rbox(.008,.004,2*math.sqrt(max(.01,.455**2-x*x)),WDD,g,.001,1)
    # bracket: two cast arms holding the case at its sides, a big bolt through each
    for sx in(-1,1):
        P=[Vector((sx*.30,.34,-.08)),Vector((sx*.42,.46,-.09)),Vector((sx*.565,.70,-.07)),Vector((sx*.585,.93,-.085)),Vector((sx*.575,1.12,-.120))];tube(P,lambda t:.066-.018*t,K2,g,12,5)
        with at((sx*.30,.352,-.08)):cyl(.115,.040,BRS,s,22,.010)
        for k in range(5):a=TAU*k/5;bolt(Vector((sx*.30+math.sin(a)*.086,.370,-.08+math.cos(a)*.086)),(0,1,0),.0125,BRD,s)
        c=Vector((sx*.560,1.125,-.115))
        with at(c,(0,0,PI/2)):cyl(.088,.070,BRS,s,22,.012)
        bolt(c+Vector((sx*.036,0,0)),(sx,0,0),.030,BRD,s)
    # between them a cast box with a brass anchor on it, and the fat spring the case bounces on
    with at((0,.475,-.075)):
        rbox(.420,.300,.190,lambda p,n:mix(K2,K,ss(.50,.32,p.y)*.6),g,.040,4)
        with at((0,.000,.0955)):
            plate(rrect(.300,.200,.040),.018,BRS,s,.005,1)
            for x in(-1,1):
                for y in(-1,1):stud(Vector((x*.126,y*.077,.009)),(0,0,1),.0095,0xffe3a4,s,7)
            z1=.017;torus_=0
            with at((0,.063,z1),(PI/2,0,0)):torus(.0140,.0050,0x7a5212,g,14,6)
            tube([(0,.048,z1),(0,-.066,z1)],.0075,0x7a5212,g,7,1,smooth=False);tube([(-.034,.030,z1),(.034,.030,z1)],.0065,0x7a5212,g,7,1,smooth=False)
            tube([(-.066,-.016,z1),(-.055,-.046,z1),(-.026,-.064,z1),(0,-.070,z1),(.026,-.064,z1),(.055,-.046,z1),(.066,-.016,z1)],.0075,0x7a5212,g,7,3)
            for x in(-1,1):
                with at((x*.066,-.014,z1),(0,0,x*.35)):plate([(-.017,-.006),(.017,-.006),(0,.026)],.012,0x7a5212,g,.002,1)
        with at((.150,.150,.0)):cyl(.022,.018,BRD,s,10,.003)
        with at((0,.158,.030)):cyl(.120,.024,BRS,s,24,.006)
    PIVS['Coil']=(Vector((0,.640,-.045)),Vector((0,1,0)));n=52
    tube([Vector((math.sin(TAU*4*i/n)*.092,.640+.150*i/n,-.045+math.cos(TAU*4*i/n)*.092)) for i in range(n+1)],.0165,STL,'Coil',8,1)
    # the plug of cable from its foot into the sand behind
    tube([(.12,.62,-.20),(.16,.50,-.36),(.24,.36,-.52),(.36,.16,-.60),(.46,.02,-.66),(.52,-.14,-.72)],.030,K,g,9,6);tube([(-.02,.60,-.20),(-.06,.46,-.38),(-.05,.30,-.54),(-.16,.12,-.60),(-.22,-.12,-.68)],.022,0xc23a2a,g,8,6)
    # round its foot: a lifebelt leaning on it, shells, a little sand heaped up
    with at((-.60,.300,.300),(.0,0,0)),at((0,0,0),(PI/2-.34,0,.75)):
        for k in range(8):
            a0=TAU*k/8;pts=[Vector((math.sin(a0+TAU/8*i/4)*.205,0,math.cos(a0+TAU/8*i/4)*.205)) for i in range(5)];tube(pts,.066,R if k%2 else C,g,12,2,caps=False)
        rope([Vector((math.sin(TAU*i/16)*(.262+.030*(i%4==2)),.0,math.cos(TAU*i/16)*(.262+.030*(i%4==2)))) for i in range(16)],.0105,0xf0dca8,g,3,closed=True,n=5)
    n=40;rows=[]
    for r,y in((.93,-.10),(.86,-.015),(.74,.035),(.62,.075),(.545,.085),(.50,.07)):
        rows.append([Vector((math.sin(TAU*i/n)*r*(1+.06*math.sin(i*1.3)+.04*math.sin(i*.63+2)),y*(1+.30*math.sin(i*.9+1)) if y>0 else y,math.cos(TAU*i/n)*r*(1+.06*math.sin(i*1.3)+.04*math.sin(i*.63+2))-.02)) for i in range(n)])
    skin(rows,lambda p,n:mix(0xe9cf9b,0xcfae74,ss(.05,-.02,p.y)*.6),'Sand',caps=(False,False),sharp=180)
    with at((.52,.065,.50),(.15,.5,.1)):scallop(.105,0xfff0d8,0xeab06a,g,9,30)
    with at((.70,.030,.28),(1.35,.3,.5)):
        P=[Vector((math.sin(i*.62)*(.060-.0021*i),i*.0056,math.cos(i*.62)*(.060-.0021*i))) for i in range(26)];tube(P,lambda t:.040*(1-.88*t),lambda p,n:mix(0xffe2c4,0xe08a6a,.5+.5*math.sin(p.y*90+p.x*70)),g,8,2)
    star(Vector((-.18,.085,.60)),(.1,1,.35),.115,0xf25a3a,g,.2)
    with at((.24,.055,.70),(0,.8,0)):ball(.075,0x9b9688,g,(1.3,.62,1),10,7,fn=lambda v:1+.10*math.sin(v.x*5+v.z*3))
PIVS={}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];reset();remote();join('_K');P={k:(v[0],v[1]) for k,v in PIVS.items()};O=finish(P,aok=.45,aod=.22,noao=('Screen','Lamp','g_T','Sand'),rays=22);print('remote',tris(O),'triangles');export(f'{a[0]}/remote.glb',O)
    if len(a)>1 and a[1]!='-':look(O,f'{a[1]}/remote.jpg',views=[(.45,.12),(-.55,.18),(PI-.4,.15)],size=760,ink=.011,glow=('g_T','Screen','Lamp'),center=(0,1.45,0),rad=1.62)
