"""Plates, third lot: fish and chips, pumpkin soup, carrot cake, spaghetti with meatballs, kebabs, churros, salad.
/tmp/bl/bin/python make_plates3.py -- outdir [name,name] [--shoot dir res] [--icons dir]   (as make_plates.py: outdir/f_<name>.glb with the
meshes Dish (what stays when it's eaten) and Food, then tools/pack_plain.mjs -> models/food/<name>.glb). Only food that is in the recipe is shown."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foodkit import *
from foodkit import _fin,_obj
WOOD=lambda p:mix(mix(0xc58a50,0xa5683a,st(.35,.65,nz((p.x*1.2,p.y*8,p.z),1.3,4))),0x74431f,.75*st(.62,.78,nz((p.x*.8+.3*sin(p.y*3),p.y*13,p.z),1.6,8)))
def board(rx,ry,sq=.72,h=.10):
    def f(u,v):
        a=u*TAU;pr=[(0,0),(.98,0),(1,.03),(1,h-.025),(.98,h),(.75,h+.002),(.5,h+.002),(.25,h+.002),(0,h+.002)];k,z=pr[round(v*8)];e=lambda q:math.copysign(abs(q)**sq,q);return (e(cos(a))*rx*k*(1+.015*sin(a*3)),e(sin(a))*ry*k*(1+.02*sin(a*2+1)),z)
    o=grid(76,8,f,0xb87a45,'Dish',closeu=True);weld(o);return paint(o,WOOD,True)
def paper(w,d,rot,z,c1=0xfff7ea,c2=0xe8584a,c3=0xf6a79a,n1=26,n2=18,curl=.05,seed=0,cx=0,cy=0):
    """greaseproof paper with a check, its edges curling"""
    def pap(u,v):x=(u-.5)*w;y=(v-.5)*d;e=st(.30,.5,max(abs(u-.5),abs(v-.5)));return (cx+x*cos(rot)-y*sin(rot),cy+x*sin(rot)+y*cos(rot),z+.03*nz((u*4,v*4,seed),1.6,3)*e+curl*e*e*(.6+.8*nz((u*3,v*3,seed),1.5)))
    vs=[pap(i/n1,j/n2) for i in range(n1+1) for j in range(n2+1)]
    for t,c in((0,c1),(1,c2),(2,c3)):
        fs=[(i*(n2+1)+j,(i+1)*(n2+1)+j,(i+1)*(n2+1)+j+1,i*(n2+1)+j+1) for i in range(n1) for j in range(n2) if (1 if i%4<2 and j%4<2 else 2 if (i%4<2)!=(j%4<2) else 0)==t]
        if fs:mesh(vs,fs,c,'Dish',True)
def ramekin(r=.24,h=.20,c1=0xfff4e2,c2=0x2f6fb5):
    lathe([(0,0),(r*.80,0),(r*.93,.02),(r,h*.9),(r*1.03,h),(r*.98,h+.012),(r*.91,h),(r*.86,h*.5),(0,h*.45)],c1,'Dish',36,lambda p:c2 if p.z>h*.97 or h*.45<p.z<h*.58 and math.hypot(p.x,p.y)>r*.93 else c1)
def spoon(L=.9,c=0xd3dae2):
    """along x, the bowl at +x"""
    strand([(-L*.6,0,.03),(-L*.2,0,.045),(L*.12,0,.02)],lambda u:.042-.020*st(.05,.7,u),c,'Dish',10,8,flat=.5,up=(0,0,1))
    def f(u,v):a=u*TAU;q=[0,.5,.85,1,.92,.6,0][round(v*6)];z=[-.045,-.035,-.012,.012,.012,-.018,-.028][round(v*6)];return (L*.12+.12+cos(a)*.15*q,sin(a)*.10*q,z+.01)
    o=grid(24,6,f,c,'Dish',closeu=True,split=70);weld(o)

def fishchips():
    plate(1.16,0xfff6e8,0x2f6fb5,'Dish',.10,64)
    paper(1.62,1.40,.12,.085,c2=0x3b78bd,c3=0x9cc0e2,curl=.10)
    # chips: a heap of thick square sticks at the back
    def chip(loc,rot,L,s):
        w=.052+.012*R.random();b=.03*(R.random()-.5)
        def f(u,v):
            a=(v+.125)*TAU;e=lambda q:math.copysign(abs(q)**.38,q);k=1-.25*st(.88,1,abs(2*u-1));return ((u-.5)*L,e(cos(a))*w*k+b*4*(u-.5)**2,e(sin(a))*w*k)
        with At(loc,rot):
            o=grid(6,12,lambda u,v:f(u,1-v),0xffcf55,'Food',closev=True,split=55);paint(o,lambda p:mix(mix(0xffdb6e,0xf5b437,nz(p,5,s)),0xc97a22,.85*st(.36,.49,abs(p.x)/L)+.5*st(.62,.75,nz(p,9,s+2))),True)
            for e in(-1,1):mesh([(e*L/2,)+f(0,j/12)[1:] for j in range(12)],[tuple(range(12)) if e>0 else tuple(range(11,-1,-1))],0xd98f2f,'Food',False)
    for i in range(52):
        t=i/52;a=R.random()*TAU;q=(1-t**.9)*.56*R.random()**.5;x=-.38+cos(a)*q*1.05;y=.34+sin(a)*q*.85
        chip((x,y,.16+.40*t+.05*R.random()),(R.random()*.5,(R.random()-.5)*(.5+.6*t),R.random()*pi),.44+.20*R.random(),i)
    for x,y,rz in((-.98,-.02,1.2),(-.80,-.40,.35),(.52,.82,-.3)):chip((x,y,.17),(0,.05,rz),.46,int(x*50)+99)
    # two fillets in crisp batter
    def fillet(loc,rot,L,W,s):
        def f(u,v):
            a=u*TAU;t=v*pi;x=-cos(t);k=sin(t)**.62*(1-.38*st(-.1,1,x))
            n=1+.16*(nz((x*3,cos(a)*2,sin(a)*2),1.4,s)-.5)*2+.14*(nz((x*7,cos(a)*4,sin(a)*4),1.5,s+5)-.5)*2;return (x*L*(1+.03*sin(a*5)),cos(a)*k*W*n+.10*sin(x*1.7),sin(a)*k*W*.58*n+.05*cos(x*3))
        with At(loc,rot):
            o=grid(44,40,f,0xe8a33a,'Food',closeu=True,split=85);weld(o)
            paint(o,lambda p:mix(mix(mix(0xf8c358,0xdf9028,st(.32,.62,nz(p,5,s))),0xa8581a,.85*st(.56,.72,nz(p,10,s+3))),0xffe49a,.7*st(.66,.78,nz(p,14,s+8))),True)
            for i in range(16):# crumbs of batter
                a=R.random()*pi;x=(R.random()-.5)*1.5;k=(1-x*x)**.31*(1-.38*st(-.1,1,x))*W;blob((x*L,cos(a)*k*1.04+.10*sin(x*1.7),sin(a)*k*.60+.05*cos(x*3)),.020+.020*R.random(),[0xffd061,0xc97a22][i%2],'Food',.25,2,None,8,5)
    fillet((.12,-.46,.29),(.14,-.04,.16),.78,.30,3);fillet((.47,.10,.42),(-.06,.18,-.50),.66,.27,11)
    # tartar sauce
    with At((-.72,-.62,.12)):
        ramekin(.255,.21)
        o=disc(.232,.02,0xfff6d4,'Food',28,7,None,None,lambda r,a:.05*(1-r*r)+.018*sin(r*9+a));put(o,(0,0,.185));paint(o,lambda p:mix(0xfffbe4,0xf8e6b0,nz(p,8)))
        strand([(.0+cos(t*6)*.12*(1-t),sin(t*6)*.12*(1-t),.225+.035*t) for t in[i/7 for i in range(8)]],lambda u:.030*(1-.8*u),0xfffbe6,'Food',20,7)

def psoup():
    # a wooden board and the pumpkin it's served in
    board(1.22,1.02,.85,.09)
    ribs=9;rr=lambda a:abs(sin(a*ribs/2))
    def w(a,r,z):k=1-.10*(1-rr(a))**2*st(.15,.6,r);return (r*k,z)
    CX,CY=-.10,.10
    pr=[(0,.02),(.30,.0),(.60,.06),(.82,.22),(.90,.42),(.88,.62),(.80,.76),(.755,.80),(.70,.79),(.67,.74),(.66,.66),(.60,.55),(0,.50)]
    P=[tuple(q)[:2] for q in curve([(r,z,0) for r,z in pr[:8]],24)]+pr[8:];P[0]=(0,.02)
    with At((CX,CY,.09)):
        def edge(a,r,z):
            r,z=w(a,r,z);return (r,z+(.035*(1 if int((a/TAU*22)%1*2) else -.6) if z>.70 else 0))
        o=lathe(P,0xf07f1e,'Dish',110,None,70,edge)
        def c(p):
            d=math.hypot(p.x,p.y);k=rr(math.atan2(p.y,p.x));out=mix(mix(0xffa030,0xee7418,st(.6,.05,p.z)),0xb54810,.75*(1-k)**2)
            if d<.745 and p.z>.45:return mix(0xffc766,0xf79d35,st(.75,.55,p.z))
            return mix(out,0xffcf78,st(.765,.775,p.z)*(d<.80))
        paint(o,c,True)
        # the soup, with a swirl of cream
        def h(x,y):return .665+.010*sin(x*7)*sin(y*6)
        o=disc(.672,.03,0xf58a1f,'Food',64,14,None);put(o,(0,0,.655));paint(o,lambda p:mix(mix(0xff9f33,0xf07c18,nz(p,3.5,4)),0xffb95c,st(.60,.67,math.hypot(p.x-CX*0,p.y))),True)
        strand([(cos(a)*r,sin(a)*r,.676) for a,r in[(t*TAU*2.3-1.2,.07+.44*t) for t in[i/34 for i in range(35)]]],lambda u:.014+.028*sin(u*pi)**.6*(1+.35*sin(u*31)),0xfff8ea,'Food',110,6,flat=.30,up=(0,0,1))
        for i in range(7):
            a=i*TAU/7+.3;r=.36+.10*(i%2);o=blob((cos(a)*r,sin(a)*r,.675),(.030,.016,.008),0xfff8ea,'Food',0,1,0,8,4,(0,0,a))
        # a knob of butter melting, fried onion on top
        o=mkit.box(.15,.13,.075,(.08,.04,.715),0xffdf6a,'Food',(.08,-.12,.5),.018);o=lathe([(.17,.0),(.13,.010),(0,.012)],0xffd045,'Food',22,None,60,lambda a,r,z:(r*(1+.12*sin(a*3)),z));put(o,(.08,.04,.676))
        for i,(x,y) in enumerate(((-.16,.17),(-.20,-.06),(-.05,.24),(.25,-.10),(-.08,-.18),(.24,.22),(-.28,.10))):
            with At((x,y,.70+.012*(i%3)),(R.random()*.7-.35,R.random()*.7-.35,i*1.3)):onionring(.085+.025*(i%2),.034,'Food',pi*(1.2+.5*(i%2)),[0xb0418a,0xc4702e][i%2])
        for i in range(12):a=R.random()*TAU;r=.12+.40*R.random();blob((cos(a)*r,sin(a)*r,.683),(.014,.011,.008),0xb8622a,'Food',.2,2,None,5,3)
    # the lid, leaning against it
    with At((.80,-.30,.36),(.0,.98,-.42)):
        L=[(0,-.05),(.35,-.05),(.41,-.02),(.43,.03),(.40,.09),(.28,.15),(.12,.165),(0,.13)]
        o=lathe([tuple(q)[:2] for q in curve([(r,z,0) for r,z in L],18)],0xf07f1e,'Dish',72,None,60,lambda a,r,z:(r*(1-.08*(1-rr(a))**2*st(.1,.4,r)),z+(.022*(1 if int((a/TAU*16)%1*2) else -.6) if r>.36 and z<.05 else 0)));paint(o,lambda p:mix(0xffcf78,0xffb04a,nz(p,6)) if p.z<-.02 and math.hypot(p.x,p.y)<.395 else mix(0xff9a2c,0xb54810,.75*(1-rr(math.atan2(p.y,p.x)))**2),True)
        strand([(0,0,.12),(.0,0,.24),(.05,0,.33),(.12,.0,.37)],lambda u:.070-.028*st(0,.4,u)+.014*st(.85,1,u),0x7c9a3c,'Dish',10,9,fn=lambda u,t:mix(0x8fae48,0x54702a,.5+.5*cos(t*4)))
        with At((.05,.02,.14),(0,-.1,2.2)):leaf(.30,.13,0x58a63c,'Dish',.5,.25,teeth=.10,n=9,m=6)
    with At((-.72,-.72,.115),(0,0,.12),.95):spoon(.95)
    # a cream jug would be too much: a half onion instead
    with At((.52,-.80,.17),(.35,0,.3)):
        o=blob((0,0,0),(.17,.17,.12),0xa03a86,'Food',0,1,0,20,10);paint(o,lambda p:mix(0xb04a95,0x7d2368,.5+.5*sin(math.atan2(p.y,p.x)*12)),True)
        o=disc(.160,.04,0xfbeaf4,'Food',32,12,None);put(o,(0,0,.105));paint(o,lambda p:mix(0xfff6fb,0xb84a9a,.85*st(.55,.95,abs(sin(math.hypot(p.x,p.y)/.160*pi*4.2))**6)),True)

def carrotcake():
    # a cake stand, the cake with a slice pulled out
    o=lathe([(0,0),(.46,0),(.50,.03),(.47,.06),(.20,.10),(.14,.17),(.16,.24),(.34,.29),(1.06,.30),(1.13,.335),(1.15,.36),(1.12,.375),(1.04,.345),(0,.345)],0xfff6e8,'Dish',72);paint(o,lambda p:0xf08a3a if p.z>.34 and math.hypot(p.x,p.y)>1.05 or p.z<.055 and math.hypot(p.x,p.y)>.45 else mix(0xffffff,0xf3e6d2,st(.3,.1,p.z)))
    for i in range(24):
        a=TAU*i/24;blob((cos(a)*1.145,sin(a)*1.145,.335),(.045,.045,.035),0xfff6e8,'Dish',0,1,0,8,5)
    Z=.345;RR=.86;H=.60
    def crumb(p):
        m=mix(mix(0xc87a35,0xa55a22,st(.35,.65,nz(p,9,2))),0x6d3a18,.7*st(.62,.72,nz(p,17,5)));return mix(m,0xff8a2a,.95*st(.63,.69,nz((p.x*1.0,p.y*1.0,p.z*2.0),13,11)))
    fro=lambda p:mix(0xfffaf0,0xf6e4c4,nz(p,6,3))
    LAY=[(0,.0),(.17,0),(.17,1),(.215,1),(.215,0),(.385,0),(.385,1),(.43,1),(.43,0),(H-.075,0),(H-.075,1),(H,1)]
    def body(a0,a1,off,seed):
        n=max(6,int((a1-a0)/TAU*96));A=[a0+(a1-a0)*i/n for i in range(n+1)];rot=lambda x,y,z:(x+off.x,y+off.y,z)
        # frosting outside and on top, with swirls dragged round the side
        pr=[(RR*.98,0),(RR,.015)]+[(RR+.018*(1 if k%2 else -1)*.6,.03+(H-.07)*k/12) for k in range(13)]+[(RR-.01,H+.0),(RR-.05,H+.025),(RR*.8,H+.02),(RR*.6,H+.022),(RR*.4,H+.02),(RR*.2,H+.02),(0,H+.02)]
        def f(u,v):
            a=a0+(a1-a0)*u;r,z=pr[round(v*(len(pr)-1))];r+=.012*(nz((cos(a)*3,sin(a)*3,z*5),1.5,seed)-.5)*(r>.8);z+=.016*(nz((cos(a)*r*4,sin(a)*r*4,1),1.4,7)-.5)*(z>H);return (cos(a)*r+off.x,sin(a)*r+off.y,z+Z)
        o=grid(n,len(pr)-1,f,0xfffaf0,'Food',split=80);weld(o);paint(o,fro,True)
        # the two cut faces: sponge and filling, in little squares
        for a,s in((a0,-1),(a1,1)):
            hs=sorted(set([H*k/22 for k in range(23)]+[.168,.172,.213,.217,.383,.387,.428,.432]));nr=26
            def g(i,j):r=(RR-.004)*i/nr;return (cos(a)*r+off.x,sin(a)*r+off.y,hs[j]+Z+(.0 if j<len(hs)-1 else .018))
            vs=[g(i,j) for i in range(nr+1) for j in range(len(hs))];W=len(hs);fs=[(i*W+j,(i+1)*W+j,(i+1)*W+j+1,i*W+j+1) for i in range(nr) for j in range(W-1)]
            if s>0:fs=[q[::-1] for q in fs]
            o=mesh(vs,fs,0xb0662a,'Food',False)
            def c(p,a=a):
                z=p.z-Z;r=math.hypot(p.x-off.x,p.y-off.y);return 0xfff6e2 if .169<z<.216 or .384<z<.431 or z>H-.045 or r>RR-.055 else crumb(p)
            paint(o,c,True)
            nn=V((-sin(a),cos(a),0))*(-1 if s<0 else 1)*1.0
            for z in(.193,.408):# filling pressed out a little
                P=[V((cos(a)*r+off.x,sin(a)*r+off.y,z+Z))+nn*(.004+.012*nz((r*7,z*9,seed),1.4)) for r in[.03+(RR-.07)*k/12 for k in range(13)]];strand(P,lambda u:.022,0xfffaf0,'Food',24,6)
    c0,c1=-2.62,-1.10;mid=(c0+c1)/2;body(c1,c0+TAU,V(),1)
    # a cake server in the gap
    with At((cos(mid)*.52,sin(mid)*.52,Z+.02),(0,0,mid)):
        mesh([(-.30,0,0),(.12,-.15,0),(.22,-.13,.0),(.22,.13,.0),(.12,.15,0)],[(0,1,2,3,4)],0xd3dae2,'Dish',False,solid=.02);strand([(.20,0,.0),(.30,0,.05),(.42,0,.10),(.82,0,.13)],lambda u:.026+.018*st(.5,.8,u),0xf08a3a,'Dish',10,8,fn=lambda u,t:0xd3dae2 if u<.45 else 0xf08a3a)
    # rosettes with a little carrot on each
    for i in range(7):
        a=c1+.30+(TAU-(c1-c0)-.60)*i/6;p=V((cos(a)*.66,sin(a)*.66,Z+H+.02))
        strand([(p.x+cos(t*13)*.105*(1-t),p.y+sin(t*13)*.105*(1-t),p.z+.02+.085*t) for t in[k/16 for k in range(17)]],lambda u:.042*(1-.55*u),0xfffdf6,'Food',36,7)
        with At((p.x,p.y,p.z+.125),(0,.35,a+.35)):
            strand([(.13,0,0),(.05,0,.005),(-.05,0,.005)],lambda u:.012+.034*u**.7,0xff7a1c,'Food',10,8,fn=lambda u,t:mix(0xff8a28,0xc9540e,.8*st(.8,1,sin(u*30))))
            for q in(-.5,0,.5):strand([(-.05,0,.01),(-.10,q*.05,.025),(-.145,q*.13,.035)],.013,0x4fae3a,'Food',5,5)
    # grated carrot in the middle, crumbs round the slice
    for i in range(26):a=c1+.35+(TAU-(c1-c0)-.7)*R.random();r=.08+.26*R.random()**.6;b=R.random()*pi;strand([(cos(a)*r-cos(b)*.05,sin(a)*r-sin(b)*.05,Z+H+.035),(cos(a)*r,sin(a)*r,Z+H+.05+.03*R.random()),(cos(a)*r+cos(b)*.05,sin(a)*r+sin(b)*.05,Z+H+.035)],.011,[0xff8a2a,0xf26d16,0xffa84a][i%3],'Food',4,4)
    for i in range(16):a=c0+.2+(c1-c0-.4)*R.random();q=.35+.6*R.random();blob((cos(a)*q,sin(a)*q,Z+.015),.018+.018*R.random(),0xb0662a,'Food',.3,2,None,6,4)

def spaghetti():
    # a deep plate
    pr=[(0,.03),(.50,.03),(.52,0),(.58,0),(.60,.04),(.76,.11),(.84,.22),(1.07,.30),(1.12,.325),(1.115,.345),(1.06,.335),(.83,.262),(.74,.15),(.55,.09),(0,.085)]
    lathe(pr,0xfff6e8,'Dish',72,lambda p:0xc83a2e if math.hypot(p.x,p.y)>1.05 else 0xfff6e8)
    hill=lambda r:.17+.40*(1-min(1,r/.86)**2)
    # strands: loops lying round the heap, some of them wandering
    Y=lambda i:(lambda u,a:mix(0xffe69a,0xecb850,.55*(.5-.5*sin(a))+.25*(i%3==0)))
    o=blob((0,0,.13),(.70,.70,.36),0xd9a23f,'Food',.03,3,1,24,10);paint(o,lambda p:mix(0xf2c866,0xc98f34,nz(p,9)))
    for i in range(74):
        t=(i+.5)/74;r=.90*(t**.42);cx,cy=(R.random()-.5)*.22,(R.random()-.5)*.22;a0=R.random()*TAU;ln=2.0+2.2*R.random();wv=R.random()*6;s=1 if i%2 else -1;P=[]
        for k in range(12):
            q=k/11;a=a0+s*ln*q;d=r*(.80+.20*sin(q*7+wv));x,y=cx*(1-t)+cos(a)*d,cy*(1-t)+sin(a)*d;P.append((x,y,hill(math.hypot(x,y))+.022*sin(q*11+wv)+.018*(i%3)))
        strand(P,.0245,0xffe08a,'Food',13,4,fn=Y(i))
    for i in range(5):# ends hanging on the rim
        a=-2.6+i*1.2;P=[(cos(a+.12*k)*(.74+.05*k),sin(a+.12*k)*(.74+.05*k),[.30,.31,.30,.315,.33][k]) for k in range(5)];strand(P,.0225,0xffe08a,'Food',14,5,fn=Y(i))
    # the sauce, poured over the top and running down
    ed=lambda a:.72*(1+.20*sin(a*3+.5)+.13*sin(a*5+2)+.07*sin(a*11))
    def sa(u,v):
        a=u*TAU;q=1-v;r=ed(a)*q;x,y=cos(a)*r,sin(a)*r;return (x,y,hill(r)+.072+.030*(nz((x*7,y*7,0),1.4,3)-.5)*2-.07*st(.88,1,q))
    o=grid(54,10,sa,0xc8321b,'Food',closeu=True,split=85);weld(o);paint(o,lambda p:mix(mix(0xd83c1e,0x9e2010,st(.35,.65,nz(p,6,3))),0xf58040,.75*st(.62,.74,nz(p,11,6))),True)
    for i,p in enumerate(scatter(20,lambda:(lambda a,r:(cos(a)*r,sin(a)*r,0))(R.random()*TAU,.46*R.random()**.5),.10)):dice((.045,.038,.030),(p.x,p.y,hill(p.length)+.085),[0xe8402a,0xf0563a][i%2],'Food')
    # meatballs
    for i,(x,y,z,s) in enumerate(((-.27,-.18,.65,.180),(.22,-.24,.645,.175),(.02,.16,.72,.19),(-.40,.17,.58,.165),(.43,.13,.57,.17),(-.02,-.03,.85,.17),(.10,-.60,.44,.16))):
        o=blob((x,y,z),s,0x8a4420,'Food',.07,2.6,i*3+1,16,10);paint(o,lambda p,i=i,z=z,s=s:mix(mix(mix(0xa3562a,0x6d3015,st(.3,.65,nz(p,7,i))),0x4a1d0c,.7*st(.62,.74,nz(p,13,i))),0xd23a1c,.92*st(.42,.62,(p.z-z)/s*.55+.35*nz(p,6,i+4)+.1)))
        o=lathe([(.0,0)],0,'Food') if 0 else None
    # grated cheese
    for i in range(48):
        a=R.random()*TAU;r=.52*R.random()**.6;x,y=cos(a)*r,sin(a)*r;b=R.random()*pi
        # drop it on whatever is highest there
        z=hill(r)+.095
        for mx,my,mz,ms in((-.27,-.18,.65,.180),(.22,-.24,.645,.175),(.02,.16,.72,.19),(-.40,.17,.58,.165),(.43,.13,.57,.17),(-.02,-.03,.85,.17)):
            d2=(x-mx)**2+(y-my)**2
            if d2<ms*ms*.8:z=max(z,mz+(ms*ms-d2)**.5+.012)
        strand([(x-cos(b)*.045,y-sin(b)*.045,z),(x,y,z+.012),(x+cos(b)*.045,y+sin(b)*.045,z-.004)],.0125,[0xfff3bf,0xffe28a][i%2],'Food',3,4)
    # a fork with a twist of it
    with At((.60,-.52,.44),(-.10,.34,-.62)):
        S=0xd3dae2;strand([(0,0,.03),(.40,0,.05),(.85,0,.05)],lambda u:.022+.020*st(.4,1,u),S,'Dish',12,8,flat=.55,up=(0,0,1));blob((-.08,0,.025),(.12,.075,.02),S,'Dish',0,1,0,12,7)
        for k in range(4):y=-.052+.0347*k;strand([(-.14,y,.02),(-.26,y,.005),(-.37,y,.02)],.012,S,'Dish',5,5)
        for i in range(7):P=[(-.20-.028*i+.012*q,cos(q*1.05+i)*(.105-.007*abs(i-3)),.01+sin(q*1.05+i)*(.10-.007*abs(i-3))) for q in range(8)];strand(P,.0215,0xffe08a,'Food',13,4,fn=Y(i))

def kebab():
    board(1.30,.98,.62,.10)
    # a slate-dark grill plate let into the board
    o=mkit.box(2.10,1.42,.05,(0,0,.115),0x3a4048,'Dish',(0,0,0),.03);paint(o,lambda p:mix(0x4a515b,0x2f343c,nz(p,5,2)))
    for i in range(9):mkit.box(2.0,.035,.022,(0,-.60+.15*i,.150),0x2a2e36,'Dish',(0,0,0),.006)
    def char(m,p,s):return mix(m,0x2c140a,.88*st(.55,.85,sin(p.x*34+p.z*6+s)))
    def beef(x,s):
        o=blob((x,0,0),(.125,.165,.145),0x7a3a1e,'Food',.10,2.2,s*3.1+1,18,12,(s*.9,.1*sin(s*3),0),sq=.55);paint(o,lambda p:char(mix(mix(0xa85630,0x6d2f16,st(.3,.65,nz(p,7,s))),0xd98a4a,.6*st(.64,.75,nz(p,13,s+3))),p,s),True)
    def pep(x,s):
        def f(u,v):a=(u-.5);b=(v-.5);return (.035*cos(b*3)-.02+.02*(a*2)**2,a*.33,b*.29)
        with At((x,0,0),(s*1.3,0,0)):o=grid(7,7,f,0xe02a22,'Food',solid=.036);paint(o,lambda p:mix(mix(0xee3b2a,0xb8181a,nz(p,5,s)),0x3a1208,.8*st(.42,.5,max(abs(p.y)/.33,abs(p.z)/.29)-.06*nz(p,12,s))),True)
    def oni(x,s):
        for k in range(3):
            def f(u,v,k=k):a=(u-.5)*2;b=(v-.5)*2;return (.026*k-.026+.05*(a*a+b*b)*.5,a*(.155-.012*k),b*(.140-.012*k))
            with At((x-.01,0,0),(s*.8,0,0)):o=grid(6,6,f,0xc05a9c,'Food',solid=.020);paint(o,lambda p,k=k:mix(mix(0xf6dcea,0xb0418a,st(.05,.15,math.hypot(p.y,p.z))),0x4a2010,.55*st(.7,.8,nz(p,11,s+k))),True)
    def tom(x,s):
        o=blob((x,0,0),(.120,.150,.150),0xe5342a,'Food',.02,2,s,20,14);paint(o,lambda p:mix(char(mix(0xf03c2a,0xc22018,nz(p,5,s)),p,s+2) if p.z>.03 else 0xd42c22,0xffa070,.0),True)
    SEQ=['btpobpobt','pbobtbpob','obptbopbt']
    for k,(y,z,rz,rx) in enumerate(((.42,.32,.05,.0),(-.02,.33,-.04,.4),(-.47,.33,.03,.9))):
        with At((-.05,y,z),(0,0,rz)):
            strand([(-1.18,0,0),(0,0,.0),(1.22,0,0)],lambda u:.022*(1-.9*st(.93,1,u)),0xe0b878,'Dish',14,7,fn=lambda u,t:mix(0xe6c084,0x4a2a16,st(.82,.99,u)));
            x=-.86
            for i,q in enumerate(SEQ[k]):
                w=dict(b=.235,p=.085,o=.115,t=.225)[q];dict(b=beef,p=pep,o=oni,t=tom)[q](x+w/2,i+k*9);x+=w+.004
            for i in range(6):blob((-.8+.29*i,(R.random()-.5)*.12,.155),(.030,.018,.008),0xffd98a,'Food',0,1,0,7,4,(0,0,R.random()*3))
    # charred onion wedges and a tomato half beside them, oil in a dish
    with At((1.02,-.70,.16)):
        ramekin(.215,.15,0xc9713a,0xf2c36a);o=disc(.195,.02,0xf2b928,'Food',26,6,None);put(o,(0,0,.135));paint(o,lambda p:mix(0xffd34a,0xe09a18,nz(p,6)),True)
        for i in range(7):a=i*2.4;r=.16*((i+.5)/7)**.5;blob((cos(a)*r,sin(a)*r,.148),(.020,.016,.007),0xfff0a0,'Food',.1,2,None,8,4)
    for x,y,rz in((-1.04,-.72,.4),(-.80,-.80,2.4)):
        with At((x,y,.21),(.4,.2,rz)):onionring(.13,.075,'Food',pi*1.1)
        with At((x+.01,y,.21),(.4,.2,rz)):onionring(.085,.07,'Food',pi*1.0)

def churros():
    plate(1.22,0xfff3dc,0xd9583a,'Dish',.10,64)
    paper(1.55,1.15,-.15,.085,c2=0xf0a23a,c3=0xf9d49a,curl=.10,seed=4,cx=-.10,cy=-.05)
    def churro(P,r,s,dip=0,n=40):
        """a ridged stick through points, sparkling with sugar"""
        C=curve(P,n);k=16;vs=[];cols=[];N=None
        for i,c in enumerate(C):
            t=(C[min(i+1,n)]-C[max(i-1,0)]).normalized();N=t.orthogonal().normalized() if N is None else (N-t*N.dot(t)).normalized();B=t.cross(N);u=i/n;e=(1-(1-min(1,min(u,1-u)*n/2.2))**2)**.5*.55+.45
            for j in range(k):a=TAU*j/k+u*1.3;q=r*e*(1 if j%2 else .74)*(1+.05*(nz(c,5,s)-.5));vs.append(c+N*(cos(a)*q)+B*(sin(a)*q));cols.append((u,j))
        o=mesh(vs,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n) for j in range(k)]+[tuple(range(k-1,-1,-1)),tuple(range(n*k,n*k+k))],0xc97c2c,'Food',True,75)
        L={tuple(round(x,4) for x in v):c for v,c in zip(vs,cols)}
        def c(p):
            u,j=L.get(tuple(round(x,4) for x in p),(0,0));m=mix(0xe09a3c,0x9c5418,0 if j%2 else .85);m=mix(m,0xc06c24,st(.45,.7,nz(p,6,s)));m=mix(m,0xfff0cc,.75*st(.58,.70,nz(p,19,s+3))*(j%2));return mix(m,mix(0x5a2a14,0x3a180a,nz(p,6)),st(dip-.012,dip-.03,u+.02*(nz(p,8)-.5))) if dip else m
        paint(o,c,True);return C
    al=[]
    # a stack, three by three
    for l in range(4):
        m=[5,4,3,2][l]
        for i in range(m):
            y=(i-(m-1)/2)*.232-.12;z=.185+.185*l;x=-.12+.04*sin(i*3+l);h=.70-.02*l;al.append(churro([(x-h,y+.03*sin(i+l),z),(x-.2,y,z+.015),(x+.25,y+.01,z),(x+h,y-.03*sin(i*2),z+.0)],.108,i+l*7,0,20))
    # honey over them
    for q in range(3):
        x=-.52+.42*q;P=[(x,-.66,.16),(x+.03,-.62,.32),(x+.06,-.42,.52),(x+.08,-.20,.72),(x+.10,-.05,.875),(x+.12,.08,.865),(x+.14,.22,.67)];strand(P,lambda u:.026+.014*sin(u*17)*.5+.014*st(.10,.0,u),0xffb52a,'Food',26,7)
        blob((x,-.67,.125),(.10,.07,.02),0xffb52a,'Food',.08,2,q,12,6)
    # the cup of chocolate, one churro in it
    with At((.80,.42,.12)):
        c1=0xd9583a
        lathe([(0,0),(.22,0),(.25,.02),(.34,.18),(.365,.40),(.36,.50),(.345,.515),(.325,.50),(.32,.42),(0,.40)],c1,'Dish',44,lambda p:0xfff3dc if p.z>.475 or .15<p.z<.19 and math.hypot(p.x,p.y)>.31 else (0xfff3dc if p.z>.38 and math.hypot(p.x,p.y)<.335 else c1))
        with At((0,0,0),(0,0,-.5)):strand([(.34,0,.42),(.50,0,.42),(.54,0,.27),(.46,0,.14),(.32,0,.13)],.040,c1,'Dish',16,9)
        def ch(r,a):return .012*sin(r*11-a)*r+.02*(1-r)
        o=disc(.332,.03,0x5a2a14,'Food',40,10,None,None,ch);put(o,(0,0,.455));paint(o,lambda p:mix(mix(0x6d3518,0x43200f,st(.35,.65,nz(p,5,2))),0x96552c,.8*st(.6,.95,sin(math.hypot(p.x,p.y)*26-math.atan2(p.y,p.x)))),True)
        churro([(.02,-.05,.40),(-.10,.03,.66),(-.20,.09,.92),(-.27,.13,1.12)],.098,40,.36,30)
        strand([(-.345,-.10,.51),(-.38,-.11,.42),(-.385,-.11,.30)],lambda u:.022+.016*st(.6,.95,u),0x55280f,'Food',8,7)
    # squares of chocolate in front
    for x,y,r in((.70,-.62,.3),(.93,-.42,-.4),(.86,-.52,.9)):
        with At((x,y,.17+(.075 if r==.9 else 0)),(0,0,r)):mkit.box(.21,.19,.065,(0,0,0),0x5a2c16,'Food',(0,0,0),.014);mkit.box(.145,.13,.03,(0,0,.038),0x7a4022,'Food',(0,0,0),.012)

def salad():
    # a wooden bowl
    wd=lambda p:mix(mix(0xd29455,0xa9683a,st(.35,.65,nz((p.x*1.0,p.y*1.0,p.z*7),1.6,4))),0x74431f,.6*st(.62,.76,nz((p.x,p.y,p.z*12),1.7,8)))
    pr=[(0,0),(.42,0),(.46,.02),(.52,.05),(.80,.20),(1.0,.44),(1.09,.66),(1.10,.70),(1.07,.725),(1.03,.70),(.95,.50),(.75,.28),(0,.18)]
    o=lathe(pr,0xb87a45,'Dish',72,wd)
    top=lambda r:.62+.22*(1-min(1,r/.95)**2)
    blob((0,0,.42),(.90,.90,.30),0x5da334,'Food',.10,4,1,24,9,fn=lambda p:mix(0x6db33c,0x3b7d26,nz(p,7)))
    # lettuce: crinkled leaves standing round the edge and lying on top
    def let(loc,rot,L,W,s,c1=0x8fce48,c2=0x4aa232):
        def f(u,v):
            q=v*2-1;w=W*sin(pi*(.08+.84*u))**.5;e=st(.45,1,max(abs(q),u));return (u*L,q*w,.22*L*u*u*-1+.10*q*q*L+.045*sin(q*17+u*9+s)*e+.02*sin(u*23+s)*e)
        with At(loc,rot):
            o=grid(6,11,f,c1,'Food',solid=.018,split=80);paint(o,lambda p:mix(mix(0xe9f5bc,mix(c1,c2,st(.2,1,p.x/L)),st(.02,.09,abs(p.y))),0xd6f08a,.5*st(.62,.74,nz(p,9,s))),True)
    for i in range(10):a=TAU*i/10+.1;let((cos(a)*.62,sin(a)*.62,.50),(0,-.70-.16*(i%2),a),.54,.30,i,*((0x8fce48,0x4aa232) if i%2 else (0x74bf3e,0x379030)))
    for i in range(8):a=TAU*i/8+.5;let((cos(a)*.10,sin(a)*.10,.72),(0,-.08+.1*(i%2),a),.50,.24,i+20,*((0xa6dc58,0x63b53a) if i%2 else (0x86c944,0x48a034)))
    occ=[]
    def spot(rad,rm=.70):
        for _ in range(900):
            a=R.random()*TAU;r=rm*R.random()**.55;p=V((cos(a)*r,sin(a)*r,0))
            if all((p-q).length>.86*(rad+s) for q,s in occ):occ.append((p,rad));return V((p.x,p.y,top(r)+.03))
        return None
    # tomato wedges
    for i in range(7):
        p=spot(.17)
        if p is None:continue
        with At(p,(pi+R.random()*.7-.55,R.random()*.4-.2,R.random()*1.2-.6),1.05):
            def f(u,v):
                a=(u-.5)*2.0;t=v*pi;q=sin(t);return (-cos(t)*.21,sin(a)*q*.155,cos(a)*q*.155-.05)
            o=grid(8,11,lambda u,v:f(1-u,v),0xe5342a,'Food',split=80);paint(o,lambda l:mix(0xee3a2c,0xc41f1f,nz(l,4)),True)
            for sg in(0,1):
                E=[f(sg,j/12) for j in range(13)];C_=[(x,0,-.045) for x,_,_ in E];vs=[]
                for a_,b_ in zip(E,C_):vs+=[a_,tuple(V(a_).lerp(V(b_),.18)),tuple(V(a_).lerp(V(b_),.5)),b_]
                fs=[(4*j+k,4*j+4+k,4*j+5+k,4*j+1+k) for j in range(12) for k in range(3)];o=mesh(vs,fs if sg==0 else [q[::-1] for q in fs],0xff7a5a,'Food',False);paint(o,lambda l:0xd92a22 if math.hypot(l.y,l.z+.05)>.145*(1-(l.x/.21)**2)**.5 else mix(0xff8a68,0xf2583c,nz(l,8)),True)
                for j in(3,5,7,9):q=V(E[j]).lerp(V(C_[j]),.45);blob(q+V((0,(.006 if sg else -.006),.004)),(.024,.012,.016),0xffd98a,'Food',0,1,0,7,4)
    # carrot slices, cheese, pepper strips, onion rings
    for i in range(10):
        p=spot(.105)
        if p is None:continue
        with At(p+V((0,0,.02)),(R.random()*.9-.45,R.random()*.9-.45,R.random()*6)):
            disc(.112,.040,0xff8a2a,'Food',18,5,lambda a:1+.03*sin(a*7),lambda l:mix(mix(0xffa545,0xff8420,st(.35,.45,math.hypot(l.x,l.y)/.112+.05*sin(math.atan2(l.y,l.x)*9))),0xe0600f,st(.88,.98,math.hypot(l.x,l.y)/.112)))
    for i in range(9):
        p=spot(.10)
        if p is None:continue
        o=mkit.box(.135,.125,.12,p+V((0,0,.03)),0xfff6dc,'Food',(R.random()*1.2,R.random()*1.2,R.random()*3),.018);paint(o,lambda l:mix(0xfffbe8,0xf6e2a8,nz(l,9)))
    for i in range(9):
        p=spot(.08,.78)
        if p is None:continue
        with At(p+V((0,0,.03)),(R.random()*.6-.3,R.random()*.6-.3,R.random()*6)):
            c=[0xe8281f,0xf03c28][i%2];o=grid(10,6,lambda u,v:(cos((u-.5)*2.6)*.16-.1,sin((u-.5)*2.6)*.17,(v-.5)*.075),c,'Food',solid=.026);paint(o,lambda l,c=c:mix(c,0xff9a78,st(.055,.048,math.hypot(l.x+.1,l.y)-.10)),True)
    for i in range(9):
        a=R.random()*TAU;r=.62*R.random()**.6
        with At((cos(a)*r,sin(a)*r,top(r)+.105),(R.random()*.7-.35,R.random()*.7-.35,R.random()*6)):onionring(.125+.03*(i%2),.040,'Food',pi*1.96 if i%3 else pi*1.2)
    # the oil shining on it, and the servers
    for i in range(12):a=R.random()*TAU;r=.7*R.random()**.5;blob((cos(a)*r,sin(a)*r,top(r)+.10),(.032,.022,.014),0xffd95a,'Food',0,1,0,7,4)
    for s,rz in((1,.62),(-1,1.05)):
        with At((.42 if s>0 else .10,.62,.78),(0,-.62,rz)):
            strand([(0,0,0),(.35,0,.02),(.80,0,.0)],lambda u:.034+.018*st(.6,1,u),0x9a5a2c,'Dish',10,8,flat=.5,up=(0,0,1),fn=lambda u,t:mix(0xa9683a,0x7a4522,.5+.5*sin(u*20)))

ALL=dict(fishchips=fishchips,psoup=psoup,carrotcake=carrotcake,spaghetti=spaghetti,kebab=kebab,churros=churros,salad=salad)
VIEW=dict(fishchips=(40,-16),psoup=(38,-14),carrotcake=(30,-16),spaghetti=(38,-18),kebab=(46,-18),churros=(34,-20),salad=(44,-16))
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:];out=A[0];names=A[1].split(',') if len(A)>1 and not A[1].startswith('--') else list(ALL)
    opt=lambda k:A[A.index(k)+1] if k in A else None
    for n in names:
        reset();R.seed(4+len(n));ALL[n]();finish();print('TRIS',n,tris())
        export(os.path.join(out,'f_'+n+'.glb'));el,az=VIEW[n]
        if opt('--shoot'):shoot(os.path.join(opt('--shoot'),n+'.png'),int(A[A.index('--shoot')+2]),el,az,.009,samples=24)
        if opt('--icons'):shoot(os.path.join(opt('--icons'),'ic_f_'+n+'.png'),256,el,az,.022,samples=64)
