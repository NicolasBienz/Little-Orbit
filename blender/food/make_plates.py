"""The seven plates: /tmp/bl/bin/python make_plates.py -- outdir [name,name] [--shoot dir res] [--icons dir]
Each is outdir/f_<name>.glb with two meshes: Dish (what stays when it's eaten) and Food. Then pack_plain.mjs -> models/."""
import sys,os,bisect
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foodkit import *
from foodkit import _fin,_obj

def ramen():
    red,cream,gold=0xc3272b,0xfff1d6,0xf0b63c
    pr=[(0,.05),(.36,.05),(.38,0),(.44,0),(.46,.03),(.45,.10),(.46,.115),(.60,.17),(.76,.29),(.89,.45),(.97,.64),(1.0,.82),(1.004,.83),(1.005,.86),(.985,.885),(.955,.86),(.935,.76),(.88,.58),(.72,.36),(.4,.2),(0,.17)]
    def c(p):
        d=math.hypot(p.x,p.y)
        if p.z>.84:return gold
        if p.z<.09:return 0x7c1518
        return red
    def ins(p):return p
    o=lathe(pr,red,'Dish',72,None)
    n=len(pr)
    # inside cream, outside red, gold lip
    def cc(p):
        d=math.hypot(p.x,p.y);w=st(.3,.95,d)
        if p.z>.835:return gold
        inner=[(.955,.86),(.935,.76),(.88,.58),(.72,.36),(.4,.2),(0,.17)]
        if any(abs(d-a)<.004 and abs(p.z-b)<.004 for a,b in inner):return cream
        return 0x8e1a1d if p.z<.105 else red
    paint(o,cc,True)
    # the square spirals round the outside, laid on the bowl
    def on(a,z,l=.007):
        P=[(.46,.10),(.60,.17),(.76,.29),(.89,.45),(.97,.64),(1.0,.82)]
        for (r0,z0),(r1,z1) in zip(P,P[1:]):
            if z<=z1:t=(z-z0)/(z1-z0);r=r0+(r1-r0)*t;nx,nz_=(z1-z0),-(r1-r0);L=math.hypot(nx,nz_);nx/=L;nz_/=L;break
        N=V((cos(a)*nx,sin(a)*nx,nz_));return V((cos(a)*r,sin(a)*r,z))+N*l,N
    def band(path,w,col):
        PN=[on(a,z) for a,z in path];vs=[]
        for i,(p,N) in enumerate(PN):
            t=(PN[min(i+1,len(PN)-1)][0]-PN[max(i-1,0)][0]).normalized();s=N.cross(t).normalized()*w/2;vs+=[p-s,p+s]
        mesh(vs,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(len(PN)-1)],col,'Dish',True,60)
    for z in(.775,.525):band([(TAU*i/72,z) for i in range(73)],.022,cream)
    N=16
    for k in range(N):
        a0=TAU*k/N;w=TAU/N*.80;S=[(0,0),(1,0),(1,1),(.2,1),(.2,.33),(.74,.33),(.74,.70),(.46,.70)]
        for (x0,y0),(x1,y1) in zip(S,S[1:]):
            L=.022;dx=(.011/.97)/w;dy=.011/.175
            if y0==y1:sx=1 if x1>x0 else -1;band([(a0+w*(x0-sx*dx+(x1-x0+2*sx*dx)*t/3),.565+.17*y0) for t in range(4)],L,cream)
            else:band([(a0+w*x0,.565+.17*(y0+(y1-y0)*t/2)) for t in range(3)],L,cream)
    for k in range(24):# little petals round the lower half
        a=TAU*k/24
        band([(a,.17+.20*t/4) for t in range(5)],lambda:0,cream) if 0 else band([(a,.215+.035*t) for t in range(6)],.028,gold)
    # broth: amber, darker towards the rim, with gold drops of fat
    o=disc(.925,.02,0xd98a35,'Food',72,12,None,None);put(o,(0,0,.70));paint(o,lambda p:mix(mix(0xe59a3e,0xf0b152,nz(p,3)),0xa8551d,st(.70,.93,math.hypot(p.x,p.y))))
    for p in scatter(46,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.9*R.random()**.5),.075):
        s=.012+.034*R.random();o=lathe([(0,.004),(s*.8,.004),(s,.001)][::-1],0xffd06a,'Food',12);put(o,(p.x,p.y,.713));paint(o,lambda q:mix(0xffdf8c,0xf0a83c,st(.4*s,s,(V((q.x,q.y,0))-V((p.x,p.y,0))).length)))
    # noodles: a combed fold sweeping across the front, loose loops round it
    for i in range(20):
        t=i/19;y=-.80+.72*t;hw=(max(0,.86**2-y*y))**.5*.90;ph=R.random()*.5
        P=[]
        for j in range(9):
            u=j/8*2-1;P.append((u*hw*.98-.05,y+.055*sin(u*5.2+1.2*t+ph*.5)+.02*sin(u*11+i),.69+.115*(1-u*u)*(.55+.45*sin(pi*t))+.02*sin(i*2.4+u*3)))
        strand(P,.0235,0xffe08a,'Food',30,6,fn=lambda u,a,i=i:mix(0xffe7a0,0xeebb55,.45*(sin(a)*.5+.5)+.25*(i%3==0)))
    for i in range(9):
        a=R.random()*TAU;q=.62+.18*R.random();P=[(cos(a+t*1.25)*q*(1+.06*sin(t*7+i)),sin(a+t*1.25)*q*(1+.05*cos(t*6)),.705+.03*sin(t*4+i)) for t in[k/6 for k in range(7)]];strand(P,.0225,0xffe293,'Food',22,6)
    # nori standing at the back
    for x,rz,t in((-.13,.10,-.20),(.18,-.22,-.26),(.44,-.55,-.24)):
        with At((x,.70-.25*abs(x-.1),.62),(t,0,rz)):nori(.40,.56,'Food',.05,x*9)
    # roast pork: two slices rolled with fat
    def chashu(s=.33):
        e=lambda a:1+.05*sin(a*2+1)+.03*sin(a*5)
        def c(p):
            r=p.length/s;a=math.atan2(p.y,p.x);sp=(r*2.3+a/TAU+.10*nz(p,9,3))%1;fat=st(.60,.72,sp)*st(1.0,.9,sp)*st(.10,.2,r)
            m=mix(0xd98a6a,0xb9603f,nz(p,16,1));m=mix(m,0xffe9d2,fat*(.75+.25*nz(p,20,8)));return mix(m,0x6d2c14,st(.87,.97,r+.03*nz(p,12)))
        disc(s,.075,0xd98a6a,'Food',52,18,e,c)
    with At((-.47,.33,.80),(.52,.30,.3)):chashu()
    with At((-.60,.0,.785),(.20,.42,1.4)):chashu(.31)
    # the egg, the fish cakes
    with At((.42,-.18,.80),(.20,.30,-.55)):egghalf(.275)
    with At((.02,.235,.905),(.72,-.10,.1)):naruto(.245,.075)
    with At((.50,.30,.86),(.42,.40,.5)):naruto(.215,.07)
    # bamboo shoots
    for i in range(4):
        with At((-.14+.085*i,-.02-.02*i,.835+.012*(i%2)),(.1,.08*(i-1.5),1.25+.12*i)):
            o=mkit.box(.40,.075,.045,(0,0,0),0xd9a75a,'Food',(0,0,0),.012);paint(o,lambda p:mix(0xe8bf74,0xb87f38,.8*nz((p.x*2,p.y*40,p.z*10),2,i)),True)
    # spring onion rings
    for i,p in enumerate(scatter(30,lambda:((R.random()-.5)*1.25,-.62+R.random()*.95,0),.085,seed=3)):
        q=math.hypot(p.x,p.y)
        if q>.8 or (p-V((.42,-.18,0))).length<.33 or (p-V((-.5,.2,0))).length<.34:continue
        g=[0x4fae3f,0x7ccb4c,0xb8e67a][i%3];r=.030+.018*R.random();z=.80+.045*(1-q*q)
        o=mkit.torus(r,.0125,(p.x,p.y,z),g,'Food',(R.random()*.9-.4,R.random()*.9-.4,0),12,6)
        if i%4==0:mkit.torus(r*.5,.009,(p.x,p.y,z+.004),0xd9f2a0,'Food',(.1,.2,0),9,5)
    chopsticks((.30,-1.18,.90),(1.30,.16,.945),.075,0x2a1713,'Dish',0xe23b32,.034)

def bolon():
    def leafy(r):
        for s in(-1,1):
            with At((0,s*.055,.002),(0,0,s*.7+pi/2*s)):o=mesh([(0,0,0),(.05,.022,.004),(.105,0,.002),(.05,-.022,.004)],[(0,3,2,1)],0x2d8a4b,'Dish',False)
        o=lathe([(.022,.002),(.016,.012),(0,.015)],0xe2492f,'Dish',8)
    plate(1.22,0xfff4e2,0x1f6fae,'Dish',.10,72,(14,leafy))
    # the ball: mashed green plantain, fried; a piece broken off the front so the melted cheese shows
    c0=V((-.24,.17,.50));rr=.56
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1)
    cutN=V((.42,-.80,.36)).normalized()
    for v in bm.verts:
        d=v.co.normalized();k=1+.085*(nz(d,2.2,2)-.5)*2+.055*(nz(d,6,5)-.5)*2+.05*(nz(d,13,7)-.5)*2;p=d*rr*k;p.z*=.94
        h=p.dot(cutN)-rr*.50
        if h>0:# broken face: rough, hollowed a little
            q=p-cutN*h;e=(q-cutN*q.dot(cutN)).length/(rr*.87);p=q+cutN*(.09*(nz(q,7,9)-.5)*2*(1-e**6)+.05*(nz(q,17,4)-.5)-.05*(1-e*e))
        v.co=p
    o=_fin(_obj(bm,c0),0xd9a93c,'Food',0,True,split=80)
    def bc(p):
        h=p.dot(cutN)-rr*.50;e=(p-cutN*p.dot(cutN)).length/(rr*.87)
        inn=mix(mix(0xfbe99e,0xeccb62,st(.3,.7,nz(p,10,3))),0xfff6c8,.6*st(.55,.8,nz(p,18,6)))
        out=mix(mix(0xc8871f,0x96540f,st(.35,.7,nz(p,5,1))),0x6f3a10,.9*st(.52,.74,nz(p,9,12)));out=mix(out,0xe0ad3a,.7*st(.58,.76,nz(p,13,21)));out=mix(out,0xa9a83c,.45*st(.55,.75,nz(p,4,40)))
        return mix(out,inn,st(-.07,-.045,h)*st(1.02,.93,e))
    paint(o,bc,True)
    def surf(d,l=0):d=V(d).normalized();k=1+.085*(nz(d,2.2,2)-.5)*2+.055*(nz(d,6,5)-.5)*2;p=d*rr*(k+l);p.z*=.94;return p+c0
    # crackling pushed into the crust, cheese peeping out
    for i,d in enumerate(scatter(26,lambda:V((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1)+.25)).normalized(),.36)):
        d=V(d)
        if d.dot(cutN)>.45 or d.z<-.45:continue
        s=.045+.025*R.random()
        if i%4:o=blob(surf(d,-.01),(s*1.25,s,s*.8),0x9c4f1c,'Food',.30,2.6,None,9,7,(R.random()*6,R.random()*6,0),sq=.7);paint(o,lambda p:mix(0x7a3512,0xd8853a,st(.3,.75,nz(p,14,i))))
        else:blob(surf(d,-.035),(s*1.1,s*.95,s*.8),0xffeeb0,'Food',.14,2,None,8,6,(R.random()*6,R.random()*6,0),sq=.5)
    # inside: strings and lumps of melted cheese, crackling
    X=cutN.cross(V((0,0,1))).normalized();Y=X.cross(cutN);bc0=c0+cutN*rr*.47
    for i,p in enumerate(scatter(20,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.40*R.random()**.5),.13)):
        q=bc0+X*p.x+Y*p.y+cutN*(-.05*(1-(p.length/.45)**2)-.005);s=.045+.025*R.random()
        if i%5<2:blob(q,(s*1.35,s,s*.8),0xfff2c0,'Food',.16,2,None,10,7,(R.random()*6,R.random()*6,0),sq=.62)
        else:o=blob(q,(s,s*.85,s*.8),0xa9551f,'Food',.3,2.4,None,9,7,(R.random()*6,R.random()*6,0),sq=.7);paint(o,lambda p:mix(0x7a3512,0xdd8d42,st(.3,.75,nz(p,14,i))))
    for a,b,l in((-.23,.10,.30),(-.05,-.05,.36),(.13,.04,.31),(.24,-.10,.22),(.04,.18,.38)):
        p=bc0+X*a+Y*b;z=.105;e=V((p.x+cutN.x*.10,p.y+cutN.y*.10,max(z,p.z-l)));strand([p,p+cutN*.055-V((0,0,.06)),(p+e)/2+cutN*.05,e],lambda u:.036-.015*sin(u*pi)+.012*st(.8,1,u),0xfff6cf,'Food',14,8)
        blob(e,(.058,.05,.032),0xfff6cf,'Food',.1,2,None,10,6)
    # the lump that came off, with a cheese string still holding on
    pc=V((.16,-.62,.19));o=blob(pc,(.21,.165,.12),0xe0b04a,'Food',.18,2.4,3,20,14);paint(o,lambda p:mix(mix(0xe2b045,0xa9671f,st(.4,.75,nz(p,9,2))),0xf8e294,st(.02,.09,p.y-pc.y)))
    for i in range(4):blob(pc+V((-.10+.07*i,.10+.02*(i%2),.045-.03*(i%2))),.036,[0xfffae0,0xa9551f][i%3==1],'Food',.2,2,None,8,6)
    # fried egg, frilly and brown at the edge
    ec=V((.60,-.10,.10));fr=lambda a:1+.13*sin(a*3+.6)+.07*sin(a*5+2)+.035*sin(a*11)
    def fe(u,v):
        a=u*TAU;q=1-v;r=.44*q*(1+(fr(a)-1)*q);z=.052*(1-q**6)+.016*(nz((cos(a)*q*4,sin(a)*q*4,1),1,3)-.5)+.028*st(.86,.97,q)*(.5+.5*sin(a*17+sin(a*3)*2));return (ec.x+cos(a)*r,ec.y+sin(a)*r,ec.z+z-.045*st(.97,1,q))
    o=grid(84,14,fe,0xffffff,'Food',closeu=True,split=80);weld(o)
    def ecv(p):
        d=V((p.x-ec.x,p.y-ec.y));a=math.atan2(d.y,d.x);q=d.length/(.44*fr(a));return mix(mix(0xfffdf6,0xfff2d2,st(.6,.86,q)),mix(0xd98f35,0x8a4715,nz(p,16)),st(.86,.98,q+.10*(nz(p,8,4)-.5)))
    paint(o,ecv,True)
    o=lathe([(.185,-.02),(.19,.02),(.17,.075),(.12,.115),(.06,.13),(0,.134)],0xffa51e,'Food',28);put(o,(ec.x-.02,ec.y+.02,ec.z+.045));paint(o,lambda p:mix(0xffb92e,0xff8a12,st(.16,.07,p.z-ec.z-.045)))
    blob((ec.x-.09,ec.y+.0,ec.z+.153),(.034,.018,.008),0xfff6d0,'Food',0,1,0,10,6,(0,-.3,.7))
    for p in scatter(12,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.12+.22*R.random()),.06):mkit.box(.014,.014,.008,(ec.x+p.x,ec.y+p.y,ec.z+.062),0x2a211d,'Food',(0,0,R.random()*3),0)
    # aji: a clay bowl of chopped onion, tomato and coriander in chilli
    with At((.47,.58,.09),(0,0,0)):
        lathe([(0,0),(.17,0),(.26,.07),(.305,.19),(.31,.215),(.295,.225),(.275,.19),(.2,.08),(0,.05)],0xb4532a,'Dish',36,lambda p:0x8a3a1b if p.z>.21 else (0xf2c36a if .13<p.z<.155 and math.hypot(p.x,p.y)>.275 else 0xb4532a))
        o=disc(.278,.02,0xe2542a,'Food',30,5,None);put(o,(0,0,.185));paint(o,lambda p:mix(0xe9602a,0xf59a35,nz(p,9)))
        for i,p in enumerate(scatter(38,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.235*R.random()**.5),.042)):
            dice((.027,.024,.02),(p.x,p.y,.20+.02*R.random()),[0xe0352b,0xf6dbe8,0xb2458c,0xf0503a,0x4aa63f][i%5],'Food')
        for i in range(3):
            with At((.10*cos(i*2.1),.10*sin(i*2.1),.225),(0,0,i*2.3)):cilantro(.075)
    # a little cup of coffee
    with At((-.74,-.58,.115)):
        lathe([(0,0),(.12,0),(.25,.03),(.265,.045),(.25,.05),(.13,.03),(0,.03)],0xfff4e2,'Dish',36,lambda p:0x1f6fae if math.hypot(p.x,p.y)>.24 else 0xfff4e2)
        lathe([(0,.035),(.09,.035),(.135,.075),(.165,.16),(.172,.25),(.168,.26),(.157,.25),(.15,.2),(0,.19)],0xfff4e2,'Dish',32,lambda p:0x1f6fae if p.z>.235 or .10<p.z<.115 else 0xfff4e2)
        o=disc(.153,.012,0x4a2412,'Food',28,6,None);put(o,(0,0,.225));paint(o,lambda p:mix(0x3f1d0d,0xc98a4c,st(.115,.15,math.hypot(p.x+.74 if 0 else p.x,p.y))),True)
        strand([(-.162,0,.225),(-.235,0,.215),(-.25,0,.15),(-.205,0,.10),(-.142,0,.095)],.022,0xfff4e2,'Dish',14,8)
    # lime and coriander
    with At((-.90,.42,.17),(1.25,0,.6)):lime(.17,'Food',True)
    for x,y,a in((-.80,.13,.2),(.10,.80,2.2),(.93,.36,1.2)):
        with At((x,y,.15),(0,0,a)):cilantro(.15)

def pizza():
    # wooden peel
    o=lathe([(0,0),(1.18,0),(1.21,.03),(1.21,.07),(1.18,.095),(0,.095)],0xc98a4c,'Dish',72);wood=lambda p:mix(mix(0xd99a58,0xb97638,st(.35,.7,nz((p.x*.9,p.y*9,p.z),1.4,2))),0x8d5426,.7*st(.66,.8,nz((p.x*.7,p.y*15,p.z),1.7,8)))
    n=16
    def top(u,v):r=1.18*(1-v);a=u*TAU;return (cos(a)*r,sin(a)*r,.097)
    o=grid(72,24,top,0xc98a4c,'Dish',closeu=True);weld(o);paint(o,wood,True)
    paint(mkit.box(.62,.27,.085,(1.44,0,.048),0xc98a4c,'Dish',(0,0,0),.03),wood);mkit.torus(.055,.016,(1.63,0,.092),0x7a4520,'Dish',(0,0,0),18,6);mkit.cyl(.052,.01,(1.63,0,.092),0x3a2010,'Dish',n=18,bev=0)
    RR=1.02;z0=.10;cut=(-2.02,-1.18)
    def edge(a):return 1+.022*sin(a*3+1)+.014*sin(a*7)
    def hcr(a,x):return .115+.035*(nz((cos(a)*3,sin(a)*3,2),1.3,4)-.5)*2
    def piece(a0,a1,off):
        na=int(round((a1-a0)/TAU*110));m=30
        P=[0,.05,.10,.16,.22,.28,.34,.40,.46,.52,.58,.64,.70,.75,.79,.82,.845,.87,.90,.93,.96,.985,1.0,1.0,.985,.93]
        def f(u,v):
            a=a0+(a1-a0)*u;i=round(v*(len(P)-1));q=P[i];r=RR*q*edge(a);bump=nz((cos(a)*r*5,sin(a)*r*5,0),1.5,6)
            if i>=len(P)-3:z={0:.035,1:.008,2:0}[i-(len(P)-3)]
            else:
                z=.062+.022*bump+.016*nz((cos(a)*r*13,sin(a)*r*13,0),1,3)
                h=hcr(a,0)
                if q>.82:w=(q-.82)/.18;z=max(z*(1-w),.05+h*(max(0,1-(2*w-1)**2))**.5*(1-.35*w))
            return (cos(a)*r+off.x,sin(a)*r+off.y,z0+z)
        o=grid(na,len(P)-1,lambda u,v:f(1-u,v),0xffd76a,'Food',split=80);weld(o)
        def c(p):
            x,y=p.x-off.x,p.y-off.y;r=math.hypot(x,y);a=math.atan2(y,x);q=r/(RR*edge(a));n1=nz((x,y,0),4.5,3);n2=nz((x,y,0),11,9);n3=nz((x,y,0),2.6,17)
            ch=mix(0xffe08a,0xffc24d,st(.3,.7,n1));ch=mix(ch,0xfff3cf,.9*st(.56,.70,n3));ch=mix(ch,0xe0502a,st(.60,.70,nz((x,y,0),6,31))*.85);ch=mix(ch,0xb5661d,.75*st(.68,.8,n2))
            ch=mix(ch,0xd8431f,st(.785,.815,q+.03*(n2-.5)))
            cr=mix(mix(0xffdf9e,0xeeb05a,st(.3,.62,n1)),0x7a3f14,.95*st(.58,.74,nz((x*1.2,y*1.2,p.z*3),7,23)));cr=mix(cr,0x4a2209,st(.74,.84,nz((x,y,p.z),9,5)))
            return cr if p.z<z0+.04 else mix(ch,cr,st(.825,.85,q+.02*(n2-.5)))
        paint(o,c,True)
        # the cut sides
        for a,s in((a0,-1),(a1,1)):
            if a1-a0>6.2:break
            vs=[];k=len(P)-3
            for i in range(k+1):
                x=f(0 if s<0 else 1,i/(len(P)-1));vs+=[x,(x[0],x[1],z0)]
            fs=[(2*i,2*i+1,2*i+3,2*i+2) if s<0 else (2*i,2*i+2,2*i+3,2*i+1) for i in range(k)];o=mesh(vs,fs,0xf6d9a0,'Food',False);paint(o,lambda p:0xfff0c8 if p.z>z0+.05 else 0xe2a85a,True)
    mid=(cut[0]+cut[1])/2;off=V((cos(mid)*.23,sin(mid)*.23,0))
    piece(cut[1],cut[0]+TAU,V());piece(cut[0],cut[1],off)
    # melted cheese pulling across the cuts
    for a,s in((cut[0],-1),(cut[1],1)):
        for i,q in enumerate((.34,.50,.60,.73)):
            p0=V((cos(a)*q*RR,sin(a)*q*RR,z0+.075));p1=p0+off;dr=-.045-.02*(i%2);strand([p0+V((0,0,.012)),p0.lerp(p1,.3)+V((0,0,dr*.7)),p0.lerp(p1,.7)+V((0,0,dr)),p1+V((0,0,.012))],lambda u:.024-.011*sin(u*pi),0xffe08c,'Food',12,6)
    def free(p,r):# not across a cut
        a=math.atan2(p.y,p.x);d=math.hypot(p.x,p.y)
        for c in cut:
            e=(a-c+pi)%TAU-pi
            if abs(e)<pi/2 and abs(sin(e))*d<r*1.06:return False
        return True
    def place(p):
        a=math.atan2(p.y,p.x);return V(p)+(off if cut[0]<a<cut[1] else V())
    def zat(p):
        return z0+.062+.022*nz((p.x*5,p.y*5,0),1.5,6)+.016*nz((p.x*13,p.y*13,0),1,3)
    pep=[V((.50*cos(a),.50*sin(a),0)) for a in(mid,.10,1.15,2.15,3.25)]+[V((.10,.12,0)),V((-.62,.30,0)),V((.70*cos(.62),.70*sin(.62),0)),V((-.10,.71,0)),V((.70*cos(-.50),.70*sin(-.50),0)),V((.72*cos(-2.45),.72*sin(-2.45),0))];used=[]
    for i,p in enumerate(pep):
        s=.165;p=V(p)
        if not free(p,s) or any((p-q).length<.30 for q in used):continue
        used.append(p);q=place(p);z=zat(p)
        def c(l,i=i):
            r=math.hypot(l.x,l.y)/s;m=mix(0xd0352a,0xb02418,nz((l.x,l.y,i),16));m=mix(m,0xf39a78,.9*st(.66,.76,nz((l.x,l.y,i),32,4)));return mix(m,0x6e130e,st(.80,.95,r))
        with At((q.x,q.y,z+.012),(R.random()*.16-.08,R.random()*.16-.08,R.random()*6)):disc(s,.030,0xcc3226,'Food',30,9,lambda a:1+.02*sin(a*3),c,lambda r,a:.045*st(.62,1,r)-.008)
    def spot(n,rad,lo,hi,seed):
        o=[]
        for _ in range(3000):
            a=R.random()*TAU;d=lo+(hi-lo)*R.random();p=V((cos(a)*d,sin(a)*d,0))
            if free(p,rad) and all((p-q).length>r+rad for q,r in occ):o.append(p);occ.append((p,rad))
            if len(o)==n:break
        return o
    occ=[(p,.165) for p in used]
    for p in spot(6,.125,.1,.68,1):
        q=place(p);a=R.random()*6;g=0x3f9a3a
        for k in range(2):
            with At((q.x,q.y,zat(p)+.02+.02*k),(0,-.12,a+k*2.4)):leaf(.21,.075,g,'Food',.22,.2,seed=k)
    for p in spot(9,.065,.12,.76,2):
        q=place(p);mkit.torus(.042,.0205,(q.x,q.y,zat(p)+.02),0x2c2533,'Food',(R.random()*.3,R.random()*.3,0),16,8)
    for p in spot(8,.075,.1,.72,3):
        q=place(p);r=.075+.02*R.random();o=blob((q.x,q.y,zat(p)),(r,r*.9,.028),0xfff7dc,'Food',.12,1.4,None,16,8);paint(o,lambda l:mix(0xfffbe8,0xffe2a0,st(.5*r,r,math.hypot(l.x,l.y))),True)
    for p in spot(7,.05,.1,.76,4):
        q=place(p);s=.05
        o=blob((q.x,q.y,zat(p)+.015),(s,s*.45,.018),0xe9c9a0,'Food',.1,2,None,8,6,(0,0,R.random()*6))

def sushi():
    # a slab of black slate on two feet
    def slate(p):return mix(mix(0x3a4048,0x23272e,nz(p,5,2)),0x59626d,.5*st(.62,.8,nz(p,13,5)))
    o=mkit.box(2.5,1.62,.10,(0,0,.15),0x343a42,'Dish',(0,0,0),.03);paint(o,slate);n=22
    o=grid(26,18,lambda u,v:((u-.5)*2.42,(v-.5)*1.54,.202+.006*nz((u*20,v*14,1),1)),0x343a42,'Dish');paint(o,slate)
    for x in(-.8,.8):mkit.box(.16,1.3,.10,(x,0,.05),0x8a4a2a,'Dish',(0,0,0),.02)
    Z=.21
    def rice(l=.30,w=.145,h=.12,n=36):
        o=blob((0,0,h*.98),(l,w,h),0xfff7e8,'Food',.04,3,1,20,12,sq=.62)
        for i in range(n):
            a=TAU*(i*.618%1);z=.10+.75*R.random();k=(1-abs(2*z-1)**2.6)**.38;x=math.copysign(abs(cos(a))**.62,cos(a))*l*k;y=math.copysign(abs(sin(a))**.62,sin(a))*w*k
            grain((x*1.0,y*1.0,z*h*2),(R.random()*.8-.4,R.random()*1.4-.7,a+pi/2+R.random()*1.4-.7),.050,[0xfffdf6,0xfff3dc,0xfffaf0][i%3])
    def topping(kind):
        L,W,z0=.385,.185,.225
        def f(u,v):
            x=(u-.5)*2;a=v*TAU;y=cos(a);t=sin(a);rim=(1-abs(x)**5)**.5 if abs(x)<1 else 0
            wd=W*(1-.16*x*x)*(.35+.65*rim);yy=math.copysign(abs(y)**.7,y)*wd;dr=-.11*abs(x)**2.6-.075*(yy/W)**2+.035
            return (x*L,yy,z0+dr+(t*.5+.5)*.075*(.4+.6*rim)+.006*sin(x*9+kind[0]))
        o=grid(36,20,lambda u,v:f(u,1-v),kind[1],'Food',closev=True,split=80);
        # close the ends
        def c(p):
            x=p.x/L;y=p.y/W
            if kind[2]=='salmon':
                s=(x*3.4+abs(y)*.9+.12*nz(p,6))%1 if 1 else 0;m=mix(0xff8a4a,0xf56a2c,nz(p,5));return mix(m,0xffe3cc,.92*st(.32,0,abs(s-.5)*2-.0))
            if kind[2]=='tuna':return mix(mix(0xd8323f,0xb31c30,nz(p,6,3)),0xf08088,.55*st(.22,0,abs(((x*2.6+y*.5)%1)-.5)*2))
            return mix(0xffdc5a,0xf2b431,st(.35,.7,nz((p.x*2,p.y*3,p.z*22),2)))
        paint(o,c,True);return o
    def ebi():
        L=.36
        def f(u,v):
            x=(u-.5)*2;a=v*TAU;t=(x+1)/2;w=.175*(1-.50*t**1.7)*(.45+.55*min(1,(1+x)*5));y=math.copysign(abs(cos(a))**.75,cos(a))*w;b=.012*abs(sin(t*pi*6));return (x*L,y,.215-.10*abs(x)**2.6-.07*(y/.17)**2+.035+(sin(a)*.5+.5)*(.07+b))
        o=grid(44,18,lambda u,v:f(u,1-v),0xffb48a,'Food',closev=True,split=80)
        def c(p):
            t=(p.x/L+1)/2;y=abs(p.y)/.17;b=st(.35,.8,abs(sin(t*pi*6+.4)));return mix(0xfff2e6,mix(0xffb287,0xf0622f,b),st(.05,.30,y)*.95)
        paint(o,c,True)
        for a in(-.45,0,.45):
            with At((L*.93,0,.155),(0,.35,a)):o=blob((.10,0,0),(.12,.045,.018),0xf0622f,'Food',0,1,0,10,6);paint(o,lambda p:mix(0xf0622f,0xc93a1a,st(0,.12,p.x)),True)
    for x,y,k in((-.94,.36,'salmon'),(-.52,.36,'tuna'),(-.10,.36,'salmon'),(.32,.36,'tamago'),(.75,.36,'ebi')):
        with At((x,y,Z),(0,0,pi/2-.22),1.06):
            rice()
            if k=='ebi':ebi()
            else:topping((x*5,0xffffff,k))
            if k=='tamago':
                P=[(0,cos(a)*.165*(1.02),.12+sin(a)*.185) for a in[pi*(-.32+1.64*i/14) for i in range(15)]]
                def nf(u,v):p=V(P[round(u*14)]);return (p.x+(v-.5)*.10,p.y*1.10,p.z+.022)
                paint(grid(14,2,nf,0x1d3b2c,'Food',solid=.012),lambda p:mix(0x14281f,0x2f5a3c,nz(p,18)))
    # rolls, cut face up
    def maki(fill,out=False):
        r,h=.205,.25
        paint(lathe([(0,0),(r,0),(r+.004,.02),(r+.004,h-.02),(r,h),(r-.018,h+.002),(r-.02,h-.02)],0x1d3b2c,'Food',36),lambda p:mix(0x10231a,0x2f5a3c,nz((p.x,p.y,p.z*3),9)),True)
        o=disc(r-.016,.03,0xfff7e8,'Food',30,4);put(o,(0,0,h-.012))
        for i,p in enumerate(scatter(46,lambda:(lambda a,q:(cos(a)*q,sin(a)*q,0))(R.random()*TAU,.105+.075*R.random()),.027)):grain((p.x,p.y,h+.012),(R.random()*.5,R.random()*.5,R.random()*6),.036,[0xfffdf6,0xfff3dc][i%2])
        for col,c2,x,y,sx,sy in fill:
            o=blob((x,y,h+.004),(sx,sy,.028),col,'Food',.05,1.5,None,12,7,sq=.6);paint(o,lambda p:mix(col,c2,st(.35,.65,nz((p.x*4,p.y,p.z),14))),True)
    A=[(0xff7a3c,0xffb088,-.035,.022,.055,.05),(0x9ccc4a,0xd6ea86,.045,.022,.048,.05),(0xfff0c0,0xffe08a,.0,-.052,.075,.028)];B=[(0xd42f3e,0xef7078,0,0,.082,.08)]
    for x,y,f in((-.98,-.36,A),(-.52,-.50,A),(-.30,-.10,B) if 0 else(-.60,-.03,B),(-.14,-.17,A),(-.06,-.60,B)):
        with At((x,y,Z),(0,0,R.random()*2)):maki(f)
    with At((.33,-.26,Z+.205),(pi/2-.06,0,-.35)):put_=0;maki(A)
    # wasabi, pickled ginger, soy
    o=blob((.98,.02,Z+.05),(.13,.12,.10),0x9ccf4d,'Food',.16,3.2,5,18,12);paint(o,lambda p:mix(0x86bf3c,0xc0e676,nz(p,14)))
    for i in range(9):
        a=i*2.4;q=.028+.012*i
        with At((.68+cos(a)*q*.7,-.05+sin(a)*q*.7,Z+.07-.004*i),(0,0,a)):
            def pet(u,v):s=(u-.5)*2.1;r=.10+.004*i;return (cos(s)*r,sin(s)*r,(v-.42)*.15+.022*sin(u*13+i)+.02*v)
            paint(grid(14,4,pet,0xffb6b0,'Food',solid=.010),lambda p:mix(0xff9fa0,0xffe0cf,st(Z,Z+.13,p.z)))
    with At((.86,-.50,Z)):
        lathe([(0,0),(.16,0),(.22,.05),(.24,.115),(.232,.125),(.215,.11),(.15,.045),(0,.04)],0x3563a8,'Dish',36,lambda p:0xf5f0e2 if p.z>.11 else 0x3563a8)
        o=disc(.205,.012,0x2a120a,'Food',30,6);put(o,(0,0,.095));paint(o,lambda p:mix(0x2a120a,0x7a3b1a,st(.13,.2,math.hypot(p.x,p.y))),True)
    chopsticks((-1.12,-.86,.235),(1.22,-.80,.235),.05,0xa8282c,'Dish',0xf2c14a,.03)
    for x in(-.62,):o=mkit.box(.10,.22,.05,(x,-.84,.225 if 0 else .20),0xf5f0e2,'Dish',(0,0,0),.02)

def lasagna():
    plate(1.22,0xfdf6ea,0x7a9b57,'Dish',.10,72,None)
    LX,LY=.66,.50;Z=.075
    TB={}
    def sq(a,n=.30):# a rounded square, evenly stepped along its outline
        def e(a):c,s=cos(a),sin(a);return math.copysign(abs(c)**n,c),math.copysign(abs(s)**n,s)
        if n not in TB:
            P=[e(TAU*i/4000) for i in range(4001)];L=[0]
            for p,q in zip(P,P[1:]):L.append(L[-1]+math.hypot((q[0]-p[0])*LX,(q[1]-p[1])*LY))
            TB[n]=(P,L)
        P,L=TB[n];t=(a/TAU)%1*L[-1];return P[min(bisect.bisect_left(L,t),4000)]
    # sauce run out round the slice
    def pl(u,v):
        a=u*TAU;q=1-v;x,y=sq(a,.5);w=(1.24+.13*sin(a*3+1)+.07*sin(a*7));r=q*w;return (x*LX*r,y*LY*r*1.05,Z-.012+.034*(1-q**5)*(.6+.8*nz((x*q*3,y*q*3,0),1.2)))
    o=grid(72,12,pl,0xc8371b,'Food',closeu=True,split=80);weld(o);paint(o,lambda p:mix(mix(0xd2401e,0xa82812,nz(p,5)),0xf07a35,.7*st(.6,.75,nz(p,9,4))),True)
    def layer(z,h,g,col,fn,amp=.05,f=5,seed=0,n=60):
        """one layer: a rounded rectangle whose side bulges and wobbles; g = how far it reaches"""
        pr=[(.0,0),(.7,0),(.97,.0),(1,.22),(1.01,.5),(1,.78),(.97,1),(.7,1),(0,1)]
        def q(u,v):
            a=u*TAU;k,t=pr[round(v*8)];x,y=sq(a,.24);w=1+amp*(nz((x*4+seed,y*4,z*9),f/4,seed)-.5)*2*(k>.8)
            return (x*LX*g*k*w,y*LY*g*k*w,z+h*t+(.012*sin(x*5+y*4+seed)+.010*(nz((x*k*5,y*k*5,seed),1.4)-.5)))
        o=grid(n,8,q,col,'Food',closeu=True,split=75);weld(o);paint(o,fn,True);return o
    def sheetp(z,seed):
        """a pasta sheet with a ruffled edge hanging out a little"""
        n=124
        def q(u,v):
            a=u*TAU;x,y=sq(a,.20);k=[0,.8,1.0,1.045,1.045,1.0,.8,0][round(v*7)];t=[0,0,0,.012,.030,.042,.042,.042][round(v*7)];e=st(.9,1.04,k);w=.026*sin(a*26+seed)*e
            return (x*LX*k,y*LY*k,z+t+w-.022*e+.012*sin(x*5+y*4+seed))
        o=grid(n,7,q,0xffdf94,'Food',closeu=True,split=75);weld(o);paint(o,lambda p:mix(0xffe6a4,0xf0ba58,st(.4,.75,nz(p,8,seed))),True)
    meat=lambda s:(lambda p:mix(mix(0xb23318,0x8c2210,nz(p,9,s)),0xe0602c,.8*st(.58,.75,nz(p,15,s+3))))
    beo=lambda p:mix(0xfff6de,0xffe2a6,nz(p,8,2))
    z=Z
    for i in range(4):
        sheetp(z,i*1.7);z+=.042
        layer(z-.004,.082,.985,0xb23318,meat(i),.07,6,i*3.1);
        for k in range(22):# lumps of meat, peas of carrot, showing along the sides
            a=TAU*(k+R.random()*.8)/22;x,y=sq(a,.24);s=.030+.018*R.random();p=(x*LX*.985,y*LY*.985,z+.018+.05*R.random());c=[0x7a2c14,0x8f3a1c,0xa5441f,0xd9702c,0x7a2c14][k%5]
            o=blob(p,(s*1.15,s,s*.8),c,'Food',.22,2,None,6,5,(R.random()*6,R.random()*6,0));
        z+=.078;layer(z-.006,.034,1.005,0xfff0cc,beo,.05,6,i*2.3+9);
        for k in range(9):# white sauce running down
            a=R.random()*TAU;x,y=sq(a,.24);L=.05+.09*R.random();p=V((x*LX*1.005,y*LY*1.005,z+.018));u=V((x*(abs(x)>.95),y*(abs(y)>.95),0));u=u.normalized() if u.length else V((x,y,0)).normalized()
            strand([p-u*.03,p+u*.012-V((0,0,.02)),p+u*.018-V((0,0,L*.6)),p+u*.012-V((0,0,L))],lambda q:.017+.013*st(.4,.95,q)*st(1.02,.96,q),0xfff0cc,'Food',7,6)
        z+=.026
    sheetp(z,9);z+=.036
    # the top: cheese, baked brown in blisters
    nx,ny=40,32
    def tp(u,v):
        x,y=(u-.5)*2,(v-.5)*2;e=max(abs(x),abs(y));bl=nz((x*3.2,y*2.6,0),1.3,5);d=.045*bl+.03*st(.58,.72,nz((x*5,y*4,0),1.5,11));X=x*LX*1.03;Y=y*LY*1.03
        c=max(0,abs(x)+abs(y)-1.72)*.5;return (X*(1-c),Y*(1-c),z+.045+d-.16*max(0,(e-.93)/.07)**2)
    o=grid(nx,ny,tp,0xffc84d,'Food',split=80)
    def tc(p):
        x,y=p.x/LX,p.y/LY;m=mix(0xffd569,0xf6ad38,st(.35,.65,nz((x*2,y*2,0),1.6,8)));m=mix(m,0xb35a17,.92*st(.57,.70,nz((x*5,y*4,0),1.5,11)));m=mix(m,0x6b2c0a,.85*st(.72,.82,nz((x*5,y*4,0),1.5,11)));m=mix(m,0xfff1c0,.75*st(.60,.74,nz((x*4,y*4,1),1.4,31)));return mix(m,0xd6451f,.8*st(.66,.78,nz((x*3,y*3,2),1.6,19)))
    paint(o,tc,True)
    for x,y,L in((-.50,-.51,.24),(-.22,-.52,.15),(.08,-.52,.30),(.40,-.515,.19),(.675,-.25,.26),(.675,.10,.17),(-.675,-.2,.22),(-.675,.18,.15)):
        u=V((0,-1,0)) if abs(y)>.5 else V((math.copysign(1,x),0,0));p=V((x,y,z+.02));strand([p-u*.05+V((0,0,.05)),p+u*.018,p+u*.03-V((0,0,L*.6)),p+u*.02-V((0,0,L))],lambda q:.036-.012*sin(q*2.6)+.012*st(.75,.95,q)*st(1.02,.97,q),0xffc654,'Food',14,9)
    zt=z+.10
    for a,s,x,y in((.5,.34,-.02,.02),(2.7,.31,-.02,.02),(4.4,.24,0,0)):
        with At((x,y,zt+.012),(0,-.22,a)):leaf(s,.105*s/.31,0x3f9a3a,'Food',.55,.25,seed=a)
    for i,p in enumerate(scatter(26,lambda:((R.random()-.5)*1.15,(R.random()-.5)*.85,0),.09)):
        if p.length<.2:continue
        blob((p.x,p.y,z+.085+.03*R.random()),(.016,.012,.010),0xfff8e0,'Food',.2,2,None,6,5) if i%3 else blob((p.x,p.y,z+.085),(.017,.010,.007),0x3a8a36,'Food',.2,2,None,6,5)
    with At((.93,-.42,.145),(0,0,.9)):leaf(.24,.085,0x3f9a3a,'Food',.3,.3,seed=2)
    with At((.88,-.36,.15),(0,0,2.6)):leaf(.19,.07,0x57b04a,'Food',.3,.3,seed=4)
    # fork
    with At((-.98,-.05,.165),(0,0,pi/2+.06)):
        S=0xd3dae2;strand([(-.85,0,.0),(-.45,0,.02),(-.05,0,.035),(.22,0,.0)],lambda u:.040-.018*st(.15,.55,u),S,'Dish',16,8,flat=.5,up=(0,0,1))
        o=blob((.31,0,-.005),(.13,.075,.018),S,'Dish',0,1,0,14,8)
        for k in range(4):y=-.052+.0347*k;strand([(.36,y,-.004),(.48,y,.004),(.60,y,.035)],lambda u:.0125*(1-.4*u),S,'Dish',6,6)

def burrito():
    # an olive-wood board
    W=lambda p:mix(mix(0xc58a50,0xa5683a,st(.35,.65,nz((p.x*1.2,p.y*8,p.z),1.3,4))),0x74431f,.75*st(.62,.78,nz((p.x*.8+.3*sin(p.y*3),p.y*13,p.z),1.6,8)))
    def bo(u,v):
        a=u*TAU;pr=[(0,0),(.98,0),(1,.03),(1,.075),(.98,.10),(.8,.102),(.6,.102),(.4,.102),(.2,.102),(0,.102)];k,z=pr[round(v*9)];return (math.copysign(abs(cos(a))**.72,cos(a))*1.28*k*(1+.02*sin(a*3)),math.copysign(abs(sin(a))**.72,sin(a))*.92*k*(1+.025*sin(a*2+1)),z)
    o=grid(84,9,bo,0xb87a45,'Dish',closeu=True);weld(o);paint(o,W,True)
    Z=.10
    # checked paper under it
    def pap(u,v):x=(u-.5)*1.9;y=(v-.5)*1.24;return (x*cos(.18)-y*sin(.18),x*sin(.18)+y*cos(.18),Z+.012+.03*(nz((u*4,v*4,0),1.6,3))*st(.25,.5,max(abs(u-.5),abs(v-.5))))
    n1,n2=26,18;vs=[pap(i/n1,j/n2) for i in range(n1+1) for j in range(n2+1)]
    for t,c in((0,0xfff7ea),(1,0xe8584a),(2,0xf6a79a)):
        fs=[(i*(n2+1)+j,(i+1)*(n2+1)+j,(i+1)*(n2+1)+j+1,i*(n2+1)+j+1) for i in range(n1) for j in range(n2) if (1 if i%4<2 and j%4<2 else 2 if (i%4<2)!=(j%4<2) else 0)==t];mesh(vs,fs,c,'Dish',True)
    rr=.335;tort=lambda p,s:mix(mix(0xf8e0ae,0xeec27c,st(.35,.7,nz(p,4,s))),0x9a5a22,.92*st(.60,.72,nz(p,6.5,s+7)))
    def half(s):
        """one half: closed end at x=-.62, cut face at x=0 looking along +x"""
        L=.80;sl=.0
        pr=[(0,-L),(.35,-L*.995),(.66,-L*.965),(.88,-L*.90),(1.0,-L*.78),(1.03,-L*.68),(1.03,-L*.6),(1.03,-L*.52),(1.02,-L*.44),(1.02,-L*.36),(1.03,-L*.28),(1.03,-L*.2),(1.02,-L*.12),(1.01,-L*.06),(1.0,-.02),(.975,0),(.90,.004),(.885,-.03),(.80,-.045),(0,-.045)]
        def f(u,v):
            a=u*TAU;k,x=pr[round(v*(len(pr)-1))];fl=.93 if sin(a)<-.3 else 1;w=1+.05*(nz((x*4,cos(a)*2,sin(a)*2),1.3,s)-.5)*2*(k>.5)+.03*sin(x*17+a)*(k>.9)*(x<-.1);return (x,cos(a)*rr*k*w,sin(a)*rr*k*w*fl)
        o=grid(48,len(pr)-1,f,0xf4d699,'Food',closeu=True,split=70);weld(o)
        paint(o,lambda p:0xfff0cc if p.x>-.012 else tort(p,s) if math.hypot(p.y,p.z)>.86*rr or p.x<-.1 else 0x7a3a1c,True)
        strand([(0.003,cos(a)*rr*(.84-.018*a),sin(a)*rr*(.84-.018*a)) for a in[i*.42 for i in range(17)]],.014,0xfff0cc,'Food',44,6)
        # what's in it, showing on the cut
        kinds=[('rice',30),('bean',9),('beef',9),('corn',10),('tom',6),('avo',4),('let',5)]
        L=scatter(74,lambda:(lambda a,r:(0,cos(a)*r,sin(a)*r))(R.random()*TAU,.265*R.random()**.5),.050,9000)
        # big things first, in their own places
        big=[(.10,.10,'avo'),(-.13,-.06,'avo'),(.02,-.16,'beef'),(-.12,.11,'beef'),(.17,-.06,'beef'),(.0,.02,'tom'),(-.03,.21,'tom'),(-.21,.01,'beef'),(.11,-.17,'tom'),(.20,.06,'tom'),(.02,.12,'beef')]
        for y,zz,k in big:
            r=(R.random()*6,R.random()*6,R.random()*6)
            if k=='avo':o=blob((-.01,y,zz),(.05,.078,.060),0xa8d05a,'Food',.1,1.5,None,12,8);paint(o,lambda p:mix(0xdcec94,0x7fb53c,st(.035,.075,math.hypot(p.y-0,p.z))),True)
            elif k=='beef':i=R.random()*9;o=blob((-.005,y,zz),(.055,.068,.055),0x7a3a1c,'Food',.32,2.2,None,11,8,r);paint(o,lambda p:mix(0x5c2610,0xa85c2e,st(.3,.7,nz(p,15,i))))
            else:dice((.05,.047,.042),(0,y,zz),0xe23a2a,'Food',0xf57a55)
        bb=[V((0,y,z)) for y,z,_ in big];n=0
        for p in L:
            d=min((p-b).length for b in bb)
            if d<.066:continue
            n+=1;r=(R.random()*6,R.random()*6,R.random()*6);q=(-.012+.014*R.random(),p.y,p.z)
            if n%4==0:blob(q,(.040,.027,.027),0x2c1a24,'Food',.03,1,None,10,7,r);
            elif n%4==1:blob(q,(.030,.024,.03),0xffcf36,'Food',.08,2,None,8,6,r)
            else:
                for _ in range(2):grain((q[0]+.01,p.y+R.gauss(0,.014),p.z+R.gauss(0,.014)),(R.random()*6,R.random()*6,R.random()*6),.036,[0xfffaf0,0xffeccb][n%2])
        for i in range(6):# lettuce frills along the lower edge
            a=-2.7+i*.42;strand([(.004,cos(a+t*.10)*rr*.80,sin(a+t*.10)*rr*.80) if 0 else (.006+.022*sin(t*2.4+i),cos(a+t*.11)*rr*(.79+.03*(t%2)),sin(a+t*.11)*rr*(.79+.03*(t%2))) for t in range(5)],.013,[0x6cc04a,0x9adf6a][i%2],'Food',12,5)
        for i in range(7):# grated cheese
            a=R.random()*TAU;r=.2*R.random();p=V((.012,cos(a)*r,sin(a)*r));d=V((.012,R.gauss(0,.05),R.gauss(0,.05)));strand([p,p+d*.5+V((.012,0,0)),p+d],.011,0xffb93c,'Food',5,5)
    def foil():
        def f(u,v):
            a=u*TAU;x=-.865+.50*v;k=[.0,.55,.9,1.04,1.075,1.085,1.09,1.09,1.10,1.12][round(v*9)];w=1+.035*sin(a*9+v*14)+.05*(nz((cos(a)*3,sin(a)*3,v*6),1.6,2)-.5)*2;w2=.035*sin(a*7)+.03*sin(a*13+1);return (x+w2*(v>.9)-.05*(1-v)*(k<.5),cos(a)*rr*k*w,sin(a)*rr*k*w*.99)
        o=grid(48,9,f,0xd5dce4,'Food',closeu=True,split=26);weld(o);paint(o,lambda p:mix(0xf4f8fc,0xa3b0bf,st(.3,.7,nz(p,9,3))),True)
    # one half stands on its end leaning against the other, which lies cut face to you
    with At((-.42,.10,Z+rr*.97),(0,0,-.98)):half(3);foil()
    with At((.36,.24,Z+.80),(0,-pi/2+.32,-.62)):half(11);foil()
    # guacamole in a stone bowl, tortilla chips, lime, coriander
    with At((.78,-.36,Z+.01)):
        paint(lathe([(0,0),(.16,0),(.25,.07),(.285,.17),(.285,.20),(.262,.205),(.245,.17),(.16,.07),(0,.05)],0x5a6068,'Dish',30),lambda p:mix(0x6c737c,0x434850,nz(p,16)),True)
        o=blob((0,0,.17),(.245,.245,.075),0x8fc24a,'Food',.12,4,2,28,12);paint(o,lambda p:mix(0x7db03c,0xc3e07a,nz(p,14)),True)
        for i,p in enumerate(scatter(16,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.18*R.random()**.5),.05)):dice(.020,(p.x,p.y,.243-.5*p.length**2),[0xe23a2a,0xf6dbe8,0xb2458c,0x3a8a36][i%4],'Food')
    for x,y,rx,ry,rz in((.99,-.18,.9,.1,-.5),(.52,-.17,1.1,-.1,.5) if 0 else(1.03,-.02,.35,.5,.8),(.80,-.10,.8,0,.1)):
        with At((x,y,Z+.22),(rx,ry,rz)):
            s=.19;vs=[];n=8
            def tc(u,v):
                A,B,C=V((-s,-s*.7,0)),V((s,-s*.7,0)),V((0,s,0));p=A.lerp(B,u).lerp(C,v);p.z=.05*sin(u*3)+.03*sin(v*5);return p
            o=grid(8,8,tc,0xf6c04a,'Food',solid=.02);paint(o,lambda p:mix(mix(0xffd368,0xeaa334,nz(p,9)),0x9a5716,st(.66,.78,nz(p,17,3))))
    with At((-1.0,-.36,Z+.10),(1.2,.1,.7)):lime(.16,'Food',True)
    with At((-.98,.42,Z+.10),(1.25,0,-.6)):lime(.16,'Food',True)
    for x,y,a in((-.80,-.62,.4),(.32,-.62,2.0),(-.28,.66,.2)):
        with At((x,y,Z+.05),(0,0,a)):cilantro(.17)

def ceviche():
    plate(1.22,0xf4fbff,0x17a0a0,'Dish',.10,72,(20,lambda r:lathe([(.032,.002),(.026,.012),(0,.015)],0xffb03a,'Dish',10)))
    # deep glazed bowl
    B=[(0,.05),(.26,.05),(.30,.08),(.52,.17),(.62,.25),(.68,.33),(.71,.43),(.732,.505),(.735,.515),(.735,.545),(.715,.555),(.695,.53),(.64,.36),(.5,.23),(0,.16)]
    o=lathe(B,0x1aa6a8,'Dish',64);inner=[(.695,.53),(.64,.36),(.5,.23),(0,.16)]
    def c(p):
        d=math.hypot(p.x,p.y)
        if any(abs(d-a)<.004 and abs(p.z-b)<.004 for a,b in inner):return 0xf4fbff
        if p.z>.512:return 0xffb03a
        return mix(0x1aa6a8,0x0d7480,st(.35,.05,p.z))
    paint(o,c,True)
    for k in range(18):# white waves painted round the bowl
        a0=TAU*k/18;P=[]
        for t in range(9):
            a=a0+t/8*TAU/18*.9;z=.40+.035*sin(t/8*TAU);r=.68+(.735-.68)*(z-.33)/.19+.007;P.append((cos(a)*r,sin(a)*r,z))
        decal(P,.024,0xfff6e2,'Dish',0,lambda p:V((p.x,p.y,-.2*p.length)).normalized())
    # the juice: lime, orange and tomato
    o=disc(.69,.02,0xf28a3a,'Food',60,12);put(o,(0,0,.475));paint(o,lambda p:mix(mix(0xf79a40,0xffbc62,st(.4,.7,nz(p,5))),0xd9551f,st(.52,.69,math.hypot(p.x,p.y))))
    for p in scatter(20,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.45+.2*R.random()),.07):
        s=.014+.018*R.random();o=lathe([(s,.001),(s*.8,.005),(0,.005)],0xffd98a,'Food',10);put(o,(p.x,p.y,.486))
    # prawns, heaped
    for x,y,z,rx,ry,rz,s in((-.27,-.36,.53,.25,-.15,.4,.36),(.25,-.38,.53,.28,.18,1.9,.36),(-.46,.02,.53,.1,-.35,-.7,.34),(.45,.0,.54,.12,.34,3.0,.34),(0,.02,.62,.30,.05,1.2,.38),(-.18,.36,.58,-.12,-.1,2.6,.35),(.27,.33,.58,-.1,.2,.0,.35),(.02,-.20,.70,.5,.1,.3,.34)):
        with At((x,y,z),(rx,ry,rz)):prawn(s)
    # red onion, tomato, coriander
    for i in range(24):
        a=i*2.4;q=.10+.50*((i*.37)%1);z=.55+.20*(1-(q/.62)**2)+.03*R.random()
        with At((cos(a)*q,sin(a)*q,z),(R.random()*1.1-.2,R.random()*1.0-.5,R.random()*6)):onionring(.14+.05*R.random(),.045,'Food',2.0+R.random()*.9)
    for i,p in enumerate(scatter(30,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.60*R.random()**.5),.095)):
        z=.53+.21*(1-(p.length/.62)**2)+.03*R.random();dice((.046,.042,.038),(p.x,p.y,z),0xe5372a,'Food',0xff8a5c)
    for i in range(11):
        a=i*2.05;q=.08+.44*((i*.41)%1);z=.62+.17*(1-(q/.6)**2)
        with At((cos(a)*q,sin(a)*q,z),(R.random()*.5-.2,-.35,a)):cilantro(.135)
    with At((.60,.30,.66),(1.35,.15,-.75)):lime(.215)
    with At((-.05,-.02,.80),(1.05,0,.25)):lime(.17,'Food',True)
    # chifles: thin fried plantain, long strips standing at the back and rounds on the plate
    def cf(p,s=0):return mix(mix(0xffd460,0xf2ad33,st(.35,.7,nz(p,6,s))),0xa9621c,.85*st(.62,.75,nz(p,11,s+3)))
    for i,(x,y,t,rz,L) in enumerate(((-.52,.36,-.30,.7,.74),(-.38,.50,-.24,.35,.86),(-.18,.58,-.22,.05,.80),(-.60,.18,-.32,1.05,.62))):
        with At((x,y,.45),(t,0,rz)):
            def g(u,v):w=.095*(1-abs(2*v-1)**6)**.5+.012;return ((u-.5)*2*w+.05*sin(v*3+i),.05*sin(v*7+i)+.03*(2*u-1)**2,v*L)
            o=grid(5,18,g,0xffd460,'Food',solid=.018);paint(o,lambda p,i=i:mix(cf(p,i),0xfff0a8,.6*(abs(p.x-.05*sin(p.z/L*3+i))<.018)),True)
    for i in range(10):
        a=-2.75+i*.235+.02*sin(i*3)
        with At((cos(a)*(.97-.05*(i%2)),sin(a)*(.97-.05*(i%2)),.165+.035*(i%2)),(R.random()*.5-.25,R.random()*.5-.25,R.random()*6)):
            o=disc(.125,.022,0xffd460,'Food',22,5,lambda q:1+.03*sin(q*5),None,lambda r,q:.045*r*r*sin(q*2+i));paint(o,lambda p:mix(cf(p,i),mix(0xfff1a6,0xc98a2a,abs(sin(math.atan2(p.y,p.x)*3))*.5),st(.045,.02,math.hypot(p.x,p.y))),True)
    # toasted corn (tostado)
    for i,p in enumerate(scatter(34,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(-.22+R.random()*1.75,.80+.24*R.random()),.062)):
        s=.043;o=blob((p.x,p.y,.155+.03*R.random()),(s*1.2,s,s*.8),0xe8ae44,'Food',.16,1.6,None,9,7,(R.random()*2,R.random()*2,R.random()*6));paint(o,lambda q:mix(mix(0xf6cd6c,0xd98f2c,nz(q,9,i)),0x8a4a14,.8*st(.6,.75,nz(q,16,i))))

ALL=dict(ramen=ramen,bolon=bolon,pizza=pizza,sushi=sushi,lasagna=lasagna,burrito=burrito,ceviche=ceviche)
VIEW=dict(ramen=(44,-20),bolon=(36,-14),pizza=(56,-24),sushi=(46,-24),lasagna=(27,-32),burrito=(34,8),ceviche=(42,-14))
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:];out=A[0];names=A[1].split(',') if len(A)>1 and not A[1].startswith('--') else list(ALL)
    opt=lambda k:A[A.index(k)+1] if k in A else None
    for n in names:
        reset();R.seed(4+len(n));ALL[n]();finish();print('TRIS',n,tris())
        export(os.path.join(out,'f_'+n+'.glb'));el,az=VIEW[n]
        if opt('--shoot'):shoot(os.path.join(opt('--shoot'),n+'.png'),int(A[A.index('--shoot')+2]),el,az,.009)
        if opt('--icons'):shoot(os.path.join(opt('--icons'),'ic_f_'+n+'.png'),256,el,az,.022,samples=64)
