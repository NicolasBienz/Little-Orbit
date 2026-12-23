"""The farm animals and the beehive (src/js/12v6-farm-animals.js), 1930s rubber-hose style: flat colours per vertex, hose legs, big black eyes.
/tmp/bl/bin/python make_animals.py -- outdir [cow,bull,turkey,hive] [--shoot dir res]     then node tools/pack_plain.mjs out/an_x.glb models/an_x.glb
Metres, z up, facing -y (the game: y up, facing +z). A mesh per part, named after the bone that moves it; its pivot is in the node's extras ('pivot').
Legs, necks and tails are bent smoothly by the game (weights by height or length, worked out there), so they are plain hoses here.
Prop_* stands on the ground beside the animal; the turkey's chick is the Chick_* parts, the bee is Bee_* (drawn many times)."""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','food'))
from foodkit import *
from foodkit import _fin,_obj
_blob,_strand,_lathe=blob,strand,lathe;Q=.72      # fewer sides than the kit's food: these are seen from further away
def blob(c,r,col,g,a=0,b=1,d=0,nu=20,nv=12,*k):return _blob(c,r,col,g,a,b,d,max(6,round(nu*Q)),max(4,round(nv*Q)),*k)
def strand(P,r,col,g,n=12,m=8,**k):return _strand(P,r,col,g,max(2,round(n*Q)),max(5,round(m*Q)),**k)
def lathe(P,col,g,n=24,*k):return _lathe(P,col,g,max(6,round(n*Q)),*k)
tip=lambda u,a=.90:max(.02,1-max(0,(u-a)/(1-a))**2)**.5      # a round end
X9=(pi/2,0,0);BLK=0x15121c;PIV={}
def eye(x,y,z,s=1,grp='Head',lid=0xffffff,L='L',tall=1.5,ring=0):
    """a tall black oval with a glint, looking forward; its lid is a cap that the game pulls down"""
    r=.052*s
    if ring:blob((x,y+.012*s,z),(r*1.42,r*.62,r*tall*1.26),0xffffff,grp,0,1,0,18,12)
    o=blob((x,y,z),(r,r*.62,r*tall),BLK,grp,0,1,0,16,12)
    blob((x-.016*s,y-r*.50,z+r*.72),(.017*s,.012*s,.026*s),0xffffff,grp,0,1,0,10,7);blob((x+.017*s,y-r*.56,z-r*.55),(.008*s,.008*s,.011*s),0xffffff,grp,0,1,0,7,5)
    g='Lid'+L;blob((x,y-.003*s,z),(r*1.14,r*.80,r*tall*1.08),lid,g,0,1,0,16,10);PIV[g]=((x,y,z+r*tall*1.0),(1,0,0))
def closed(rows,col,grp,split=80):
    n=len(rows[0]);o=grid(len(rows)-1,n,lambda u,v:rows[round(u*(len(rows)-1))][round(v*n)%n],col,grp,closev=True,split=split);weld(o);return o
class Trunk:
    """a body round a line along y: t 0 chest .. 1 rump, a = angle from the top"""
    def __init__(s,y0,y1,rx,rz,zc):s.y0,s.y1,s.rx,s.rz,s.zc=y0,y1,rx,rz,zc
    def at(s,t,a,l=0):
        q=max(0,1-(2*t-1)**2)**.42
        f=lambda P:(lambda C,x:C[min(int(x),len(C)-1)]*(1-x%1)+C[min(int(x)+1,len(C)-1)]*(x%1))(P,t*(len(P)-1))
        sm=lambda P:(f(P)+sum(P[i]*max(0,1-abs(t*(len(P)-1)-i)) for i in range(len(P))))/2
        rx,rz,zc=sm(s.rx),sm(s.rz),sm(s.zc);y=s.y0+(s.y1-s.y0)*(.5-.5*cos(pi*t))*.5+(s.y1-s.y0)*t*.5
        return V((sin(a)*(rx*q+l),y+l*(2*t-1)*.7,zc+cos(a)*(rz*q+l)))
    def make(s,col,grp='Body',n=40,m=26,fn=None):
        o=closed([[s.at(i/m,-TAU*j/n) for j in range(n)] for i in range(m+1)],col,grp)
        if fn:paint(o,fn,True)
        return o
    def patch(s,t0,a0,rt,ra,col,seed,grp='Body'):
        """a crisp patch painted on it: an outline of its own a hair above the skin"""
        n=30;m=5;e=lambda k:1+.16*sin(k*2+seed)+.12*sin(k*3+seed*2.3)+.06*sin(k*5+seed)
        def f(u,v):
            k=u*TAU;q=v;return s.at(min(.985,max(.015,t0+cos(k)*rt*q*e(k))),a0+sin(k)*ra*q*e(k),.007 if q<.99 else -.004)
        o=grid(n,m,f,col,grp,closeu=True,split=80);weld(o);return o
def hoof(x,y,c,grp,s=1):
    o=blob((x,y-.015*s,.062*s),(.098*s,.112*s,.072*s),c,grp,0,1,0,18,10)
    paint(o,lambda p:c)
    for v in o.data.vertices:v.co.z=max(v.co.z,-.062*s/1.0)
    mkit.box(.010,.05,.055,(x,y-.118*s,.050*s),mix2(c),grp,(.25,0,0),0)
def mix2(c):return (max(0,((c>>16)&255)-45)<<16)|(max(0,((c>>8)&255)-45)<<8)|max(0,(c&255)-45)
def legs(top,xs,ys,r,col,hc,s=1):
    for n,x,y in(('LegFL',xs,ys[0]),('LegFR',-xs,ys[0]),('LegBL',xs,ys[1]),('LegBR',-xs,ys[1])):
        strand([(x*.92,y,top),(x,y,top*.66),(x,y,top*.33),(x,y,.09)],lambda u:r*(1.35-.45*st(0,.45,u)+.10*st(.8,1,u)),col,n,14,12,caps=False);hoof(x,y,hc,n,s);PIV[n]=((x,y,0),(1,0,0))
def ear(sx,c,inn,at,drop=-.25,L=.23,W=.075):
    g='EarL' if sx>0 else 'EarR'
    with At(at,(0,drop*sx if 0 else 0,0)):
        def f(u,v,lift=0,k=1):s_=v*2-1;w=W*k*sin(pi*min(1,.10+u*.90))**.8;return (sx*(L*k*u+.01),-.02-.035*(1-s_*s_)*(-1 if lift else 1)*.5-lift+.03*u,drop*u*L+s_*w)
        for lift,k,cc in((0,1,c),(.012,.72,inn)):
            o=grid(12,6,(lambda u,v:f(u,v,lift,k)) if sx<0 else (lambda u,v:f(u,1-v,lift,k)),cc,g,solid=.020 if not lift else .008)
    PIV[g]=(at,(0,0,1))
def tail(P,r,col,tuft):
    strand(P,r,col,'Tail',18,8);e=V(P[-1]);d=(e-V(P[-2])).normalized()
    for k in range(7):
        a=TAU*k/7;q=V((cos(a),0,sin(a)))*.035
        strand([e-d*.03,e+d*.07+q,e+d*.17+q*.9,e+d*.25],lambda u:.036*(1-u)**.6*(.55+.45*min(1,u*5))+.002,tuft if k%2 else mix2(tuft),'Tail',8,6)
    PIV['Tail']=(P[0],(0,0,1))
def smile(C,E,w,z,sag,grp='Head',r=.0105,c=BLK):
    """a line that lies on the muzzle (an ellipsoid, middle C, radii E), with a dimple at either end"""
    P=[]
    for i in range(15):
        x=i/7-1;zz=z-sag*(1-x*x);q=1-(x*w/E[0])**2-((zz-C[2])/E[2])**2;P.append((C[0]+x*w,C[1]-E[1]*max(0,q)**.5-.002,zz))
    strand(P,lambda u:r*(.55+.45*sin(pi*u)),c,grp,20,7)
    for q in(P[0],P[-1]):blob(q,(.017,.012,.017),c,grp,0,1,0,9,7)

def cow():
    W,K,PK,PK2=0xfff8ec,0x2a2530,0xffa9a6,0xf28a8d
    T=Trunk(-.56,.62,[.24,.33,.36,.365,.34,.25],[.27,.34,.36,.38,.35,.27],[.94,.88,.86,.85,.87,.90]);T.make(W)
    for t,a,rt,ra,s in((.30,.85,.17,.62,1),(.74,.35,.19,.75,2.2),(.62,-1.35,.20,.62,4),(.20,-.95,.12,.5,5),(.86,1.65,.09,.5,3.1)):T.patch(t,a,rt,ra,K,s)
    legs(.72,.215,(-.34,.40),.078,W,0x4a3b3c)
    o=blob((0,.26,.53),(.20,.19,.12),PK,'Body',0,1,0,20,12)
    for x in(-.08,.08):
        for y in(.19,.33):strand([(x,y,.46),(x*1.15,y,.375)],lambda u:.030*(1-.25*u),PK2,'Body',3,8)
    # neck (bent by the game between Body and Head), collar and bell
    strand([(0,-.36,.95),(0,-.50,1.05),(0,-.62,1.17)],lambda u:.20-.055*u,W,'Neck',12,18,caps=False);PIV['Neck']=((0,-.44,.98),(1,0,0))
    # head
    o=blob((0,-.70,1.24),(.195,.20,.215),W,'Head',0,1,0,28,18)
    o=blob((.098,-.742,1.302),(.112,.128,.150),K,'Head',0,1,0,20,14)          # the dark eye patch
    strand([(0,-.72,1.20),(0,-.86,1.12)],lambda u:.165+.015*u,W,'Head',5,20)
    blob((0,-.905,1.085),(.205,.150,.128),PK,'Head',0,1,0,28,18)
    for s in(-1,1):o=blob((s*.082,-1.035,1.128),(.026,.016,.036),0xc4585f,'Head',0,1,0,12,8,(.35,0,s*-.35))
    smile((0,-.905,1.085),(.205,.150,.128),.135,1.070,.045)
    # jaw
    blob((0,-.885,.985),(.150,.118,.060),PK2,'Jaw',0,1,0,22,12);PIV['Jaw']=((0,-.78,1.03),(1,0,0))
    strand([(.075,-.99,1.005),(.125,-1.06,1.00),(.165,-1.13,1.025)],.007,0x6aa843,'Jaw',8,5);blob((.172,-1.145,1.035),(.032,.032,.032),0xffd447,'Jaw',0,1,0,10,7)
    for k in range(6):blob((.172+.040*cos(k*TAU/6),-1.150,1.035+.040*sin(k*TAU/6)),(.026,.012,.026),0xffffff,'Jaw',0,1,0,8,5)
    eye(-.078,-.872,1.315,1.12,lid=W,L='R');eye(.084,-.872,1.315,1.12,lid=0x3b3444,L='L',ring=1)
    for s in(-1,1):
        strand([(s*.105,-.68,1.40),(s*.15,-.685,1.475),(s*.135,-.70,1.55)],lambda u:.036*(1-.72*u),0xf3ddb0,'Head',9,9)
        ear(s,K if s>0 else W,PK,(s*.165,-.66,1.335),-.30)
    for i in range(5):a=(i-2)*.5;strand([(.03*(i-2),-.70,1.43),(.045*(i-2),-.76,1.51),(.055*(i-2),-.84,1.475)],lambda u:.034*(1-u)**.7+.003,W if i%2 else 0xeadfce,'Head',7,6)
    tor=mkit.torus(.172,.024,(0,-.505,1.055),0xd8352c,'Collar',(.86,0,0),28,8)
    with At((0,-.675,.905)):
        lathe([(0,-.055),(.030,-.055),(.074,-.062),(.078,-.050),(.060,-.010),(.052,.040),(.030,.062),(0,.066)],0xffc233,'Bell',24);blob((0,0,-.070),(.022,.022,.022),0x9a6516,'Bell',0,1,0,10,7);mkit.torus(.022,.008,(0,0,.075),0xffc233,'Bell',X9,14,6)
    PIV['Collar']=((0,-.505,1.055),(1,0,0));PIV['Bell']=((0,-.675,.975),(1,0,0))
    tail([(0,.60,1.02),(0,.72,1.02),(0,.77,.84),(0,.765,.62)],lambda u:.026-.008*u,W,K)
    # a churn of milk: the milk only shows when it's full
    with At((.62,-.42,0)):
        g='Prop_churn';lathe([(0,0),(.135,0),(.150,.015),(.150,.30),(.140,.345),(.092,.40),(.088,.445),(.112,.475),(.112,.488),(.080,.482),(.076,.44),(0,.43)],0xc4d0dc,g,30,lambda p:0x8fa0b2 if .075<p.z<.10 or .265<p.z<.29 else(0xe7eef5 if p.z>.46 else 0xc4d0dc))
        for s in(-1,1):strand([(s*.085,0,.42),(s*.165,0,.43),(s*.180,0,.35),(s*.142,0,.31)],.013,0x8fa0b2,g,10,6)
        g='Prop_milk';o=lathe([(0,.452),(.080,.452),(.086,.462),(.076,.500),(.045,.522),(0,.528)],0xffffff,g,22,None)
        for a,l in((-1.9,.16),(-1.1,.09),(.4,.12)):
            strand([(cos(a)*.07,sin(a)*.07,.495),(cos(a)*.118,sin(a)*.118,.485),(cos(a)*.120,sin(a)*.120,.45),(cos(a)*.150,sin(a)*.150,.40-l*.6)],lambda u:(.022+.010*st(.6,.9,u))*tip(u,.84),0xffffff,g,12,7)
        for a in(-1.5,1.9):blob((cos(a)*.24,sin(a)*.24,.004),(.055,.045,.012),0xffffff,g,.1,2,1,12,6)
        PIV[g]=((.62,-.42,.44),(0,0,1))

def bull():
    F,D,LT,MZ,MZ2=0xd9742b,0xa94f1a,0xf09a48,0xf6c39c,0xe59d7a
    T=Trunk(-.64,.62,[.30,.40,.42,.40,.36,.26],[.33,.42,.42,.40,.36,.28],[.95,.90,.87,.85,.85,.88]);T.make(F,fn=lambda p:mix(D,F,st(.45,.75,p.z)))
    legs(.70,.235,(-.40,.40),.092,F,0x3f3134,1.08)
    def lock(P,r,c,g):strand(P,lambda u:r*(.75+.25*min(1,u*4))*(1-u**1.7)+.003,c,g,7,6)
    # the shaggy coat: rows of locks hanging round the body, darker below
    for row,(a0,L,r) in enumerate(((2.05,.20,.054),(1.55,.23,.058),(1.05,.22,.056))):
        for s in(-1,1):
            n=8
            for i in range(n):
                t=.10+.80*(i+.5*(row%2))/(n-.5);a=s*(a0+.10*sin(i*2.3));p=T.at(t,a,-.012);q=T.at(t+.02,a+s*.28,.035);e=q+V((s*.005,.03,-L*(.75+.35*abs(sin(i*1.7+row)))));lock([p,q,(q+e)/2+V((s*.018,0,0)),e],r,[LT,F,D][(i+row)%3] if row else [D,F][i%2],'Body')
    strand([(0,-.40,.98),(0,-.56,1.06),(0,-.70,1.16)],lambda u:.265-.075*u,F,'Neck',12,18,caps=False);PIV['Neck']=((0,-.48,.98),(1,0,0))
    for i in range(9):
        a=(i-4)*.36;lock([(sin(a)*.21,-.60+.10*abs(a)*.6,.98),(sin(a)*.25,-.68+.10*abs(a),.88),(sin(a)*.20,-.66+.10*abs(a),.66+.03*(i%2))],.058,[F,D,LT][i%3],'Neck')
    # head
    blob((0,-.80,1.20),(.215,.215,.225),F,'Head',0,1,0,28,18);strand([(0,-.80,1.16),(0,-.97,1.07)],lambda u:.180+.01*u,F,'Head',5,20)
    blob((0,-1.010,1.030),(.205,.145,.130),MZ,'Head',0,1,0,28,18)
    for s in(-1,1):blob((s*.080,-1.135,1.070),(.028,.016,.036),0x6b3226,'Head',0,1,0,12,8,(.35,0,s*-.35))
    smile((0,-1.010,1.030),(.205,.145,.130),.140,1.000,.050)
    mkit.torus(.050,.013,(0,-1.165,1.020),0xffc233,'Head',(pi/2-.15,0,0),22,8)
    blob((0,-.985,.932),(.150,.115,.060),MZ2,'Jaw',0,1,0,22,12);PIV['Jaw']=((0,-.88,.975),(1,0,0))
    for i in range(5):lock([((i-2)*.045,-1.00,.90),((i-2)*.05,-1.02,.84),((i-2)*.035,-1.00,.76)],.034,[D,F][i%2],'Jaw')
    eye(-.092,-.972,1.262,1.10,lid=F,L='R');eye(.092,-.972,1.262,1.10,lid=F,L='L')
    # horns: wide, then up (a bone of their own: a calf has none yet)
    for s in(-1,1):strand([(s*.15,-.77,1.33),(s*.32,-.78,1.37),(s*.49,-.82,1.42),(s*.56,-.85,1.60)],lambda u:.052*(1-.80*u**1.3),0xf6e3b8,'Horn',18,11,fn=lambda u,a:mix(mix(0xd8b27a,0xfaecc8,st(0,.3,u)),0x4b3a38,st(.80,.90,u)))
    PIV['Horn']=((0,-.78,1.33),(1,0,0))
    for s in(-1,1):ear(s,F,MZ,(s*.185,-.75,1.265),-.42,.25,.075)
    for s in(-1,1):
        for k in range(3):lock([(s*(.24+.05*k),-.77,1.24-.02*k),(s*(.27+.055*k),-.785,1.16-.02*k),(s*(.28+.05*k),-.78,1.06)],.030,[F,D,LT][k],'EarL' if s>0 else 'EarR')
    # the famous fringe, parted so that he can (just) see
    for i in range(13):
        q=(i-6)/6;x=q*.165;lx=x*1.35+.045*(1 if q>0 else -1)*(abs(q)<.75);L=.10+.17*abs(q)**.8
        lock([(x*.45,-.80,1.415),(x*.95,-.93,1.41),(lx,-1.005+.05*abs(q),1.345),(lx*1.10,-1.02+.07*abs(q),1.36-L)],.044,[LT,F,0xffb15c,F][i%4],'Head')
    for i in range(7):q=(i-3)/3;lock([(q*.10,-.84,1.39),(q*.15,-.78,1.45),(q*.19,-.68,1.44),(q*.20,-.62,1.33)],.050,[F,LT][i%2],'Head')
    tail([(0,.60,1.02),(0,.72,1.01),(0,.77,.82),(0,.765,.58)],lambda u:.030-.009*u,F,D)

def turkey():
    B,B2,B3,RD,BL,OR=0x8a4b2a,0x6b3520,0xb06a38,0xe2382f,0x7fb6dc,0xf59a2c
    T=Trunk(-.30,.34,[.17,.245,.265,.25,.20,.12],[.20,.27,.285,.265,.21,.13],[.50,.475,.46,.47,.50,.54]);T.make(B,fn=lambda p:mix(B3,B,st(-.26,-.06,p.y)),n=34,m=22)
    # scalloped chest feathers
    for row in range(4):
        n=6+(row%2)
        for i in range(n):
            t=.07+.115*row;a=pi-(i-(n-1)/2)*.40;p=T.at(t,a,.004);q=T.at(min(.9,t+.10),a,.030);d=(q-p);o=blob((0,0,0),(.052,.016,.060),[0xc98245,0xdd9a55][(i+row)%2],'Body',0,1,0,10,6);nn=(p-V((0,.05,.47))).normalized();o.matrix_world=M.Translation(p+nn*.004)@(-nn).to_track_quat('Y','Z').to_matrix().to_4x4()
    for s,g in((1,'LegL'),(-1,'LegR')):
        x=s*.105;strand([(x,.02,.30),(x,.02,.19),(x,.02,.10),(x,0,.035)],lambda u:.034-.010*st(0,.4,u),OR,g,10,8);blob((x,.03,.27),(.075,.080,.085),B2,'Body',0,1,0,14,10)
        for a in(-.55,0,.55):strand([(x,0,.030),(x+sin(a)*.075,-cos(a)*.085,.030),(x+sin(a)*.125,-cos(a)*.140,.018)],lambda u:.022-.007*u,OR,g,6,7)
        strand([(x,0,.03),(x,.075,.018)],lambda u:.018-.006*u,OR,g,3,6);PIV[g]=((x,.0,0),(1,0,0))
    # neck and head
    strand([(0,-.20,.58),(0,-.275,.68),(0,-.265,.80),(0,-.285,.92)],lambda u:.088-.040*st(0,.75,u),RD,'Neck',16,14,caps=False,fn=lambda u,a:mix(mix(B,RD,st(.10,.30,u)),BL,st(.55,.78,u)));PIV['Neck']=((0,-.22,.60),(1,0,0))
    for i in range(9):a=i*2.4;u=.30+.045*i;blob((sin(a)*.066,-.265-cos(a)*.062,.66+.018*i),(.020,.020,.022),RD,'Neck',0,1,0,8,6)
    blob((0,-.300,.965),(.095,.105,.100),BL,'Head',0,1,0,24,16);PIV['Head']=((0,-.285,.90),(1,0,0))
    strand([(0,-.375,.955),(0,-.45,.945),(0,-.500,.905)],lambda u:.040*(1-.86*u**1.2),0xffc233,'Head',8,10);strand([(0,-.375,.925),(0,-.435,.908)],lambda u:.024*(1-.7*u),0xe59a1c,'Jaw',4,8);PIV['Jaw']=((0,-.36,.93),(1,0,0))
    strand([(0,-.375,1.000),(.008,-.445,1.005),(.040,-.480,.955),(.050,-.485,.875)],lambda u:(.024+.008*st(.6,1,u))*tip(u,.86),RD,'Snood',24,8);PIV['Snood']=((0,-.375,1.0),(0,1,0))
    for x,z,r in((0,.825,.046),(-.030,.862,.032),(.030,.862,.032)):blob((x,-.350,z),(r*.8,r*.7,r*1.35),RD,'Wattle',0,1,0,12,9)
    PIV['Wattle']=((0,-.34,.89),(1,0,0))
    eye(-.056,-.372,1.000,.66,lid=0x6aa3cc,L='R');eye(.056,-.372,1.000,.66,lid=0x6aa3cc,L='L')
    # wings: three layers of feathers
    for s,g in((1,'WingL'),(-1,'WingR')):
        for k,(y,z,L,c) in enumerate(((.02,.40,.30,B2),(-.01,.455,.27,0xd9c4a0),(-.03,.51,.23,B3))):
            for i in range(3):
                with At((s*(.250+.014*k),y+.055*i-.10,z-.030*i),(-.10-.10*i,0,-s*.10)):blob((0,L*.42,0),(.022,L*.50,.052),c if i%2==0 else mix2(c),g,0,1,0,12,8)
        blob((s*.258,-.115,.545),(.050,.105,.095),B3,g,0,1,0,16,10);PIV[g]=((s*.23,-.14,.56),(0,0,1))
    # the fan: eleven tail feathers, each a bone (Fan0..Fan10), banded
    n=11
    for i in range(n):
        a=(i-(n-1)/2)/((n-1)/2)*1.42;g='Fan%d'%i;L=.56;hw=.092
        def f(u,v):
            w=hw*(.22+.78*st(0,.62,u))*(1-st(.80,1.0,u)**2*.985);return ((v*2-1)*w,.030*(1-(v*2-1)**2)+.05*u*u,L*u*(1 if u<.8 else 1))
        def c(p,i=i):
            u=p.z/L
            return 0xfff0d2 if u>.90 else(0x3a2118 if u>.76 else(0xd98a3e if u>.62 else(0x3a2118 if u>.55 else(0xb8672f if i%2 else 0xa3562a))))
        o=grid(24,6,f,B,g,solid=.012,split=60);paint(o,c,True)
        for q in GROUPS[g]:put(q,(0,.255+.004*(i%2)*3,.545),(-.22,a,0) if 0 else (0,0,0));q0=GROUPS[g]
        for q in GROUPS[g]:
            q.matrix_world=M.Translation(V((0,.255,.545)))@M.Rotation(-.20,4,'X')@M.Rotation(a,4,'Y')@M.Translation(V((0,.014*(i%2),0)))@M.Translation(V((0,-.255-.012*(i%2),-.545)))@q.matrix_world
        PIV[g]=((0,.255,.545),(0,1,0))
    # small feathers over the root of the fan
    for i in range(7):a=(i-3)*.42;o=blob((sin(a)*.10,.235,.545+cos(a)*.10),(.050,.020,.085),[B3,0xc98245][i%2],'Body',0,1,0,10,7,(-.2,a,0))
    # the chick
    Y,Y2=0xffd95e,0xf0b53a;g='Chick_Body';o=blob((0,.02,.155),(.105,.120,.100),Y,g,0,1,0,20,14);paint(o,lambda p:mix(Y,0xb9793a,.8*st(.02,.06,p.z)*st(.45,.6,nz((p.x*3,p.y*1.2,0),5,2))),True);blob((0,.135,.185),(.035,.040,.035),Y2,g,0,1,0,10,7)
    g='Chick_Head';blob((0,-.070,.285),(.092,.090,.088),Y,g,0,1,0,20,14);strand([(0,-.145,.275),(0,-.195,.262)],lambda u:.022*(1-.8*u),OR,g,4,8)
    for s in(-1,1):blob((s*.040,-.146,.300),(.018,.012,.027),BLK,g,0,1,0,10,8);blob((s*.040-.005,-.157,.312),(.006,.004,.009),0xffffff,g,0,1,0,6,5)
    for i in range(3):strand([(0,-.05,.365),((i-1)*.022,-.045,.40),((i-1)*.040,-.065,.415)],lambda u:.009*(1-.6*u),Y2,g,5,5)
    PIV[g]=((0,-.03,.225),(1,0,0))
    for s,g in((1,'Chick_WingL'),(-1,'Chick_WingR')):blob((s*.105,.03,.160),(.020,.060,.040),Y2,g,0,1,0,12,8,(.3,0,0));PIV[g]=((s*.095,-.02,.18),(0,1,0))
    for s,g in((1,'Chick_LegL'),(-1,'Chick_LegR')):
        x=s*.042;strand([(x,.02,.085),(x,.02,.014)],.010,OR,g,3,6)
        for a in(-.5,0,.5):strand([(x,.02,.010),(x+sin(a)*.040,.02-cos(a)*.045,.009)],lambda u:.010-.003*u,OR,g,3,5)
        PIV[g]=((x,.02,0),(1,0,0))

def hive():
    S1,S2,WD,WD2=0xf2d08a,0xd6a14f,0xa9683a,0x7c4826;g='Hive'
    # a stand of planks
    for i in range(4):mkit.box(.185,.70,.05,(-.285+.19*i,0,.365),[WD,0xc07d48][i%2],g,(0,0,.01*(i%3-1)),.012)
    for x in(-.27,.27):
        mkit.box(.07,.62,.06,(x,0,.315),WD2,g,(0,0,0),.01)
        for y in(-.24,.24):mkit.beam((x*.96,y*.96,.33),(x*1.18,y*1.18,0),.07,WD2,g)
    # the skep: coils of straw, round like a gumdrop, with ties across them
    n=11;prev=None
    for k in range(n):
        u=k/(n-1);z=.425+.60*u;r=.335*(1-(u*.965)**2.7)**.5*(1-.05*(1-u)**3)+.02
        rr=.0365;o=mkit.torus(max(.012,r-rr*.55),rr*(1.10),(0,0,z),S1,g,(0,0,0),40,9);paint(o,lambda p,k=k:mix(S2,S1,st(.10,.75,.5+.5*sin(math.atan2(p.y,p.x)*46+k*1.4)*1)))
    o=blob((0,0,.72),(.30,.30,.30),S2,g,0,1,0,28,16);mkit.torus(.045,.020,(0,0,1.075),S2,g,X9,18,8)
    # its door, with a little landing board, and a painted sign: a heart
    o=blob((0,-.352,.505),(.088,.045,.088),0x2a160c,g,0,1,0,22,14);mkit.torus(.092,.022,(0,-.378,.505),WD,g,(pi/2,0,0),28,8);mkit.box(.24,.15,.028,(0,-.42,.405),0xc07d48,g,(0,0,0),.01)
    # honey: runs out between the coils when it's ready, and into a jar
    g='Honey';HN=0xf08a08
    for a,z,L,w in((-2.25,.80,.24,.034),(-1.90,.90,.20,.026),(-.95,.84,.27,.036),(-.62,.93,.17,.026),(-1.5,.96,.15,.032)):
        P=[]
        for j in range(6):
            zz=z-L*j/5;u=(zz-.425)/.60;r=.335*(1-(max(0,u)*.965)**2.7)**.5+.034;P.append((cos(a)*r,sin(a)*r,zz))
        strand(P,lambda u,w=w:1.35*w*(.75-.20*sin(u*pi)+.55*st(.66,.90,u))*tip(u,.86)*(.6+.4*min(1,u*8)),HN,g,16,9)
        blob((P[-1][0]-cos(a)*.004,P[-1][1]-sin(a)*.004,P[-1][2]+.028),(w*.28,w*.28,w*.5),0xfff0b0,g,0,1,0,6,5) if 0 else None
    PIV[g]=((0,0,.98),(0,0,1))
    with At((.47,-.30,0)):
        g='Jar';lathe([(0,0),(.095,0),(.112,.018),(.112,.150),(.096,.185),(.088,.19),(.088,.205),(0,.205)],0xffb01f,g,28,lambda p:mix(0xf08a0a,0xffc23c,st(0,.17,p.z)))
        lathe([(0,.200),(.100,.200),(.104,.208),(.104,.245),(.098,.252),(0,.252)],0xd8352c,g,28,lambda p:0xd8352c if int((math.atan2(p.y,p.x)+pi)*12/TAU*1.0001)%2 else 0xfff4e2);o=lathe([(.1145,.050),(.1145,.130)],0xfff4e2,g,28);
        with At((0,-.1165,.088),X9):lathe([(.024,0),(0,.004)],0xffb01f,g,6)
        PIV[g]=((.47,-.30,0),(0,0,1))
    # flowers round about for them to visit (the game reads where they are: the Flower points)
    g='Flowers'
    for i,(x,y,h,c,cc) in enumerate(((-.62,-.42,.30,0xffffff,0xffc92e),(-.74,-.10,.22,0xff8fb4,0xffe07a),(-.52,.50,.27,0x9d86f0,0xffd447),(.66,.34,.32,0xffffff,0xffc92e),(.72,-.02,.24,0xff7a5c,0xffe07a),(-.44,-.64,.20,0xffd447,0xc9741c),(.18,-.70,.24,0xff8fb4,0xffe07a),(.36,.66,.24,0xffd447,0xc9741c))):
        strand([(x,y,0),(x+.02,y,h*.5),(x,y,h)],.011,0x4f9a3a,g,6,6)
        for s in(-1,1):
            with At((x+.01,y,h*.30),(0,-.55,s*1.2+i)):leaf(.13,.035,0x5fb046,g,.4,.2,n=6,m=2)
        with At((x,y,h),(.42,0,i*1.3)):
            for k in range(7):a=k*TAU/7;blob((cos(a)*.052,sin(a)*.052,0),(.040,.026,.012),c,g,0,1,0,8,5,(0,-.2,a))
            blob((0,0,.012),(.030,.030,.020),cc,g,0,1,0,10,7)
    # the bee, .1 long, facing -y
    g='Bee_Body';o=blob((0,.018,0),(.036,.050,.036),0xffc92e,g,0,1,0,20,16);paint(o,lambda p:BLK if -.004<p.y<.013 or .028<p.y else 0xffc92e,True)
    blob((0,-.040,.004),(.030,.026,.029),0xffd85c,g,0,1,0,16,11);strand([(0,.062,0),(0,.080,0)],lambda u:.008*(1-.9*u),BLK,g,2,5)
    for s in(-1,1):
        blob((s*.0125,-.061,.010),(.0070,.0050,.0115),BLK,g,0,1,0,8,6);blob((s*.0125-.002,-.0655,.0145),(.0024,.0016,.0034),0xffffff,g,0,1,0,5,4)
        strand([(s*.010,-.048,.028),(s*.016,-.062,.044),(s*.024,-.072,.044)],.0026,BLK,g,5,4);blob((s*.024,-.072,.044),(.006,.006,.006),BLK,g,0,1,0,6,5)
        blob((s*.022,-.052,-.006),(.006,.004,.005),0xff9a8a,g,0,1,0,6,5)
    g='Bee_Wing'
    blob((.038,.002,.030),(.036,.021,.0035),0xf4fbff,g,0,1,0,12,5,(0,-.45,.35));PIV[g]=((.008,.002,.026),(0,1,0))

ALL=dict(cow=cow,bull=bull,turkey=turkey,hive=hive)
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:];out=A[0];names=A[1].split(',') if len(A)>1 and not A[1].startswith('--') else list(ALL)
    for n in names:
        reset();PIV.clear();R.seed(9);ALL[n]();finish(PIV);print('TRIS',n,tris())
        export(os.path.join(out,'an_'+n+'.glb'))
        if '--shoot' in A:
            d,res=A[A.index('--shoot')+1],int(A[A.index('--shoot')+2]);hid=[o.name for o in bpy.context.scene.objects if o.type=='MESH' and not o.name.startswith(('Lid','Chick','Bee'))]
            shoot(os.path.join(d,n+'1.png'),res,12,-38,.010,samples=16,names=hid);shoot(os.path.join(d,n+'2.png'),res,8,-4,.010,samples=16,names=hid)
            if n=='turkey':shoot(os.path.join(d,'chick.png'),res,14,-35,.004,samples=16,names=[o.name for o in bpy.context.scene.objects if o.name.startswith('Chick')])
            if n=='hive':shoot(os.path.join(d,'bee.png'),res,14,-35,.0018,samples=16,names=[o.name for o in bpy.context.scene.objects if o.name.startswith('Bee')])
