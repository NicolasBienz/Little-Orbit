"""More of the farm: potato, strawberry, tomato, pepper, lettuce, onion (beds) and the banana and cocoa trees. Same rules as make_crops.py (which runs this):
beds s<stage>_<variant>_<detail> and f..., trees s0/s1/s2 and the fruit parts b (flowers), g (green), r (ripe), one (a single one, for the harvest)."""
import math,random
import numpy as np
from plantkit import *
G1,G2,G3,GL=lin('#4f9a33'),lin('#3b7d2b'),lin('#76b83e'),lin('#a9d65a')
def rnd(a,b):return random.uniform(a,b)
def az_of(d):return math.atan2(d[0],d[2])
def along(P,t):
    j=max(0,min(.9999,t))*(len(P)-1);i=int(j);return P[i]+(P[i+1]-P[i])*(j-i),nrm(P[i+1]-P[i])
def comp(m,q,base,a,L,e,bend,pairs,ll,lw,g,gt,gs,prof='oval',under=None,r=.008,rib=None,veins=0):
    """a leaf made of leaflets: pairs along a stalk and a bigger one at its tip"""
    P=arc(base,a,L,e,bend,6 if q==0 else 4 if q==1 else 3);tube(m,P,[r,r*.55],gs,5 if q==0 else 3,(0,.5),cap=False);rib=gt if rib is None else rib
    if q==2:leaf(m,P[1:]+[P[-1]+(P[-1]-P[-2])*.6],lw*2.5,g,gt,rib,'oval',th=.16,flex=(.2,1),under=under);return
    if q==1:pairs=max(1,pairs-1);lw*=1.55;ll*=1.2
    for k in range(pairs):
        t=.34+.5*(k+.5)/pairs;p,d=along(P,t);s=nrm(np.cross(d,V(0,1,0)));z=.72+.28*(k+1)/pairs
        for sg in(-1,1):
            h=nrm(s*sg+d*.55);leaf(m,arc(p,az_of(h),ll*z*rnd(.9,1.1),max(-.2,math.asin(max(-1,min(1,d[1])))*.5+.25),rnd(.7,1.2),3),lw*z,g*rnd(.92,1.08),gt,rib,prof,fold=.30,th=.12,veins=veins,puff=.10,flex=(.3,1),under=under,base=.1)
    p,d=along(P,1);leaf(m,arc(p,az_of(d),ll*1.2,math.asin(max(-1,min(1,d[1])))+.15,.8,4 if q==0 else 3),lw*1.15,g,gt,rib,prof,fold=.28,th=.12,veins=veins,puff=.10,flex=(.4,1),under=under,base=.1)
def flower(m,q,c,ax,R,col,tip,eye,n=5,prof='petal'):
    ax=nrm(ax);u=nrm(np.cross(ax,V(.1,.2,1)));w=np.cross(ax,u)
    if q==2:blob(m,c,ax,R*.3,R*.85,tip,5,3,.4);return
    for k in range(n):r=u*math.cos(k*TAU/n)+w*math.sin(k*TAU/n);leaf(m,[c+r*R*.08,c+r*R*.6+ax*R*.22,c+r*R+ax*R*.12],R*.40,col,tip,mix(col,tip,.5),prof,up=ax,th=.14,flex=(.3,.7),fold=.2)
    blob(m,c+ax*R*.16,ax,R*.22,R*.24,eye,7 if q==0 else 5,3,.35)
def sprout(m,q,v,h,L,w,col=None,prof='oval'):
    """two seed leaves on a stalk and the first true leaf between them"""
    c=G3 if col is None else col;tube(m,[V(0,-.02,0),V(.004,h*.6,0),V(0,h,0)],[.011,.008],c,6 if q==0 else 3,cap=False)
    for s in(0,1):leaf(m,arc((0,h-.005,0),v+s*math.pi,L,.75,.75,5),w,c,GL,GL*1.1,prof,th=.2,flex=(.1,.7))
    if q<2:leaf(m,arc((0,h,0),v+1.5,L*.75,1.25,.5,4),w*.75,G1,GL,GL,'oval',th=.2,flex=(.1,.7),base=.2)

# ---------------------------------------------------------------- potato: a dark bush, white and violet flowers, tubers in the ground that come up with it
def potato(st,v,q,m,f):
    g,gt,gs,un=lin('#3f8a34'),lin('#7cbb48'),lin('#6f9e44'),lin('#7fae5c')
    if st==0:sprout(m,q,v,.07,.09,.036);return
    if st==3:g,gt=lin('#4f9436'),lin('#a2c452')
    n=[0,4,8,9][st];L=[0,.18,.28,.30][st]
    for i in range(n if q==0 else n-2 if q==1 else 4):
        a=v+i*2.4+rnd(-.25,.25);inner=i<3 and st>1;b=V(math.sin(a)*.03,-.01,math.cos(a)*.03)
        if inner:
            S=arc((0,-.01,0),a,[0,0,.20,.22][st],1.45,.25,3);tube(m,S,[.016,.012],gs,6 if q==0 else 3,0,cap=False);b=S[-1]
        comp(m,q,b,a+rnd(-.2,.2),L*rnd(.85,1.08)*(.8 if inner else 1),1.15 if inner else rnd(.8,1.1),rnd(.8,1.25),2,[0,.080,.118,.124][st],[0,.039,.058,.061][st],g*rnd(.9,1.08),gt,gs,under=un)
    if st==2 or st==3 and v>1:
        for i in range(3 if st==2 else 1):
            a=v+i*2.1;P=arc((0,.15,0),a,.25,1.42,.35,4);tube(m,P,[.008,.005],gs,5 if q==0 else 3,(0,.4),cap=False)
            for k in range(3 if q==0 else 1):c=P[-1]+out(a+k*2.1)*.032*(k>=0)+V(0,.012*k,0);flower(f if st==3 else m,q,c,V(0,1,0)+out(a+k*2.1)*.7,.042 if q<2 else .055,lin('#a989dc'),lin('#fbf4ff'),lin('#ffc21f'))
    if st==3:                                           # the tubers: some look out of the ridge, more are under it
        for i in range(6 if q==0 else 4 if q==1 else 2):
            a=v*1.3+i*2.4+.4;r=[.13,.15,.12,.07,.09,.06][i];y=[-.004,.004,-.012,-.07,-.09,-.12][i];z=[1.,.88,.8,.95,.8,.7][i]*(1.15 if q==2 else 1);s=rnd(0,6);c0,c1=lin('#c98f4a'),lin('#eabf78')
            sk=lambda t,b,qq,s=s:mix(c0,c1,.5+.5*math.sin(b+s))*(.8 if math.sin(t*19+b*3+s)>.93 else 1)
            blob(f,V(math.sin(a)*r,y,math.cos(a)*r),V(math.cos(a+rnd(-.5,.5)),.18,-math.sin(a)),.068*z,.047*z,c0,10 if q==0 else 7 if q==1 else 5,6 if q==0 else 4 if q==1 else 3,0,colf=sk if q<2 else None,shape=lambda t,s=s:1+.10*math.sin(t*6+s))
            if q==0:
                tube(f,spline([V(0,-.02,0),V(math.sin(a)*r*.5,y*.5-.03,math.cos(a)*r*.5),V(math.sin(a)*r,y,math.cos(a)*r)],4),.005,lin('#d9c79a'),4,0,cap=False)

# ---------------------------------------------------------------- strawberry: a low clump, leaves in threes with toothed edges, berries lying round it
def toothleaf(m,q,p,a,L,e,w,g,gt,un,bend=.8):
    """a round leaflet with teeth, its side veins sunk in"""
    P=arc(p,a,L,e,bend,4)
    if q==0:leaf(m,P,w,g,gt,GL,'heart',fold=.30,th=.12,veins=0,puff=.14,flex=(.3,1),under=un,base=.25)
    else:leaf(m,P,w,g,gt,GL,'heart',fold=.30,th=.14,flex=(.3,1),under=un,base=.25)
def berry(f,q,c,ax,z,ripe,s):
    c0,c1,c2=(lin('#e0182a'),lin('#f23a34'),lin('#ff8a5a')) if ripe else (lin('#b9cf6a'),lin('#dfe9a0'),lin('#f2f0c4'));ax=nrm(ax);L,W=.050*z,.041*z
    sh=lambda t:(.62+.55*t) if t<.7 else 1.005-.2*(t-.7)
    blob(f,c,ax,L,W,c0,10 if q==0 else 7 if q==1 else 5,6 if q==0 else 4 if q==1 else 3,.1,shape=sh if q<2 else None,colf=(lambda t,a,qq:mix(c1,c0,min(1,t*1.4)) if t<.86 else mix(c0,c2,.55)) if q<2 else None)
    u=nrm(np.cross(ax,V(.1,.2,1)));w=np.cross(ax,u)
    if q==0:
        for i in range(14):
            t=.14+.66*(i+.5)/14;a=i*2.39996+s;y=-math.cos(math.pi*t);r=math.sin(math.pi*t)*sh(t);d=u*math.cos(a)+w*math.sin(a);p=c+ax*y*L+d*r*W*.985
            n=nrm(d-ax*.35);x=nrm(np.cross(ax,d));k=.0062*z;P=[p+x*k*.62,p+ax*k*1.25,p-x*k*.62,p-ax*k*1.25];col=lin('#ffd75a') if ripe else lin('#a8a04a')
            for j in range(4):f.tri((P[j],col*.8,.1),(P[(j+1)%4],col*.8,.1),(p+n*.0035*z,col*1.1,.1))
    top=c+ax*L*.90
    for i in range(6 if q==0 else 4 if q==1 else 0):r=u*math.cos(i*TAU/(6 if q==0 else 4)+s)+w*math.sin(i*TAU/(6 if q==0 else 4)+s);leaf(f,[top,top+r*W*.55+ax*.007,top+r*W*1.05+ax*(.014 if i%2 else -.003)],W*.26,lin('#4a9a34'),lin('#8fcf4e'),GL,'petal',up=ax,th=.2,flex=(.1,.5))
    return top
def strawberry(st,v,q,m,f):
    g,gt,gs,un=lin('#3a8f38'),lin('#6fbb45'),lin('#93b85a'),lin('#9cc27a')
    if st==0:sprout(m,q,v,.05,.065,.032,prof='heart');return
    n=[0,4,7,7][st];H=[0,.09,.14,.15][st];w=[0,.047,.070,.075][st]
    for i in range(n if q==0 else n-1 if q==1 else 4):
        a=v+i*2.4+rnd(-.2,.2);inner=i<3;S=arc((math.sin(a)*.015,-.01,math.cos(a)*.015),a,H*(1.15 if inner else 1.45),1.35 if inner else rnd(.75,1.0),.35 if inner else .8,4 if q<2 else 2);tube(m,S,[.0075,.006],gs,4 if q==0 else 3,(0,.3),cap=False,col2=mix(gs,lin('#c0604a'),.25))
        p=S[-1];k=rnd(.92,1.08)
        if q==2:leaf(m,arc(p-out(a)*.03,a,w*3,.35,.8,3),w*1.5,g,gt,GL,'heart',th=.14,flex=(.3,1),under=un,base=.25);continue
        for j,d in enumerate((0,-1.55,1.55)):toothleaf(m,q,p,a+d,w*(2.05 if j==0 else 1.8)*k,.5 if j==0 else .32,w*(.86 if j==0 else .76)*k,g*(1 if j==0 else .93),gt,un)
    if st>=2:
        for i in range(3 if q<2 else 2):                 # flowers on their own stalks
            if st==3 and i>0:break
            a=v+i*2.2+1;P=arc((0,0,0),a,.25,1.25,.5,4);tube(m,P,[.006,.005],gs,4 if q==0 else 3,(0,.4),cap=False);flower(m,q,P[-1],V(0,1,0)+out(a)*.5,.044,lin('#fff3e0'),lin('#ffffff'),lin('#ffcf2b'))
        nb=(3 if st==2 else 6) if q<2 else (0 if st==2 else 3)
        for i in range(nb):
            a=v*1.6+i*(TAU/nb)+rnd(-.25,.25);z=(.62 if st==2 else rnd(1.0,1.28))*(1.35 if q==2 else 1);r=rnd(.175,.225);c=V(math.sin(a)*r,.045*z-.028*(r>.19),math.cos(a)*r);ax=nrm(V(0,.75,0)-out(a)*.55+out(a+1.57)*rnd(-.4,.4));t=berry(f,q,c,ax,z,st==3 and not(i==5 and v>1),i*1.7)
            if q<2:tube(f,spline([V(0,.02,0),out(a)*.10+V(0,.135,0),t+V(0,.03,0)-out(a)*.01,t],6 if q==0 else 3),[.006,.0045],gs,4 if q==0 else 3,(.1,.2),cap=False)

# ---------------------------------------------------------------- tomato: tied to a stake, trusses of fruit
def tom(f,q,c,z,ripe,s):
    c0,c1,c2=[(lin('#d61f1c'),lin('#ee3a28'),lin('#ff7a48')),(lin('#6fa536'),lin('#97c24a'),lin('#c4dd7c')),(lin('#e8761e'),lin('#f59a2c'),lin('#ffc65a'))][0 if ripe==1 else 1 if ripe==0 else 2]
    blob(f,c,V(math.sin(s)*.12,1,math.cos(s)*.12),.050*z,.057*z,c0,8 if q==0 else 6 if q==1 else 5,6 if q==0 else 4 if q==1 else 3,.12,rib=.05 if q==0 else 0,ribs=5 if q==0 else 0,dip=.22 if q<2 else 0,colf=(lambda t,a,qq:mix(c0,c1,t*1.2) if math.sin(a+s)<.80 or t>.8 or t<.55 else c2) if q<2 else None)
    t=c+V(0,.042*z,0)
    if q<2:
        for i in range(4 if q==0 else 3):a=i*TAU/(4 if q==0 else 3)+s;leaf(f,[t,t+out(a)*.026*z+V(0,.009,0),t+out(a)*.052*z+V(0,.004,0)],.0095*z,lin('#4a9a34'),lin('#7cbf48'),GL,'petal',th=.3,flex=(.12,.3))
    return t
def tomato(st,v,q,m,f):
    g,gt,gs,un=lin('#3d8c35'),lin('#76b545'),lin('#6fa545'),lin('#82b060')
    if st==0:sprout(m,q,v,.075,.085,.026,prof='petal');return
    H=[0,.42,.90,1.12][st];sk=[0,.62,1.15,1.30][st];wd,wl=lin('#9a6a3c'),lin('#c9965a');ns=7 if q==0 else 5 if q==1 else 4
    x=V(.045,0,-.03);tube(m,[x+V(0,-.06,0),x+V(.004,sk*.5,0),x+V(0,sk,0)],[.018,.0165,.0155],wd,ns,0,col2=wl)       # the stake
    P=spline([V(-.02,-.02,.02),V(.0,H*.25,.03),V(.028,H*.5,-.0),V(.02,H*.78,.012),V(.03,H,0)],10 if q==0 else 5 if q==1 else 3);tube(m,P,[.0155,.013,.009],gs*.92,ns,(0,.05),col2=gs*1.08,cap=False)
    if q<2:
        for t in([.55] if st==1 else [.3,.62,.9]):             # twine
            p,_=along(P,t);c=(p+x+V(0,p[1],0))/2;c[1]=p[1];r=.040
            tube(m,[c+V(math.sin(b)*r,.004*math.sin(b*2),math.cos(b)*r*.86) for b in np.linspace(0,TAU,9 if q==0 else 6)],.0065,lin('#ead9a8'),4 if q==0 else 3,0,cap=False)
    n=[0,4,7,7][st]
    for i in range(n if q==0 else n-2 if q==1 else 5):
        nn=n if q==0 else n-2 if q==1 else 5;k=(i+.5)/nn;p,_=along(P,.12+.85*k);a=v*2+i*2.4+rnd(-.2,.2);z=(1-.42*abs(k-.4)/.6)*rnd(.9,1.08)
        comp(m,q,p,a,[0,.20,.29,.31][st]*z,rnd(.35,.6)+.45*(k>.85),rnd(1.1,1.6),2,[0,.085,.115,.12][st]*z,[0,.040,.056,.058][st]*z,g*rnd(.92,1.07),gt,gs,under=un)
    if st==1:return
    tr=[(.30,.5),(.55,2.7),(.78,4.7)]
    for i,(t,da) in enumerate(tr if q<2 else tr):
        a=v+da;p,_=along(P,t);S=spline([p,p+out(a)*.09+V(0,.03,0),p+out(a)*.145-V(0,.03,0),p+out(a)*.155-V(0,.12,0)],6 if q==0 else 3);tube(f,S,[.008,.0055],gs,4 if q==0 else 3,(.05,.12),cap=False)
        if st==2:
            if i==0:
                for k in range(2 if q<2 else 1):tom(f,q,S[-1]+out(a+k*3.1)*.03-V(0,.035*k,0),.62,0,i+k)
            else:
                for k in range(3 if q==0 else 2 if q==1 else 1):flower(f,q,S[-1-k]+out(a+(k-1)*1.3)*.03,out(a+(k-1)*1.2)-V(0,.35,0),.036,lin('#f7b81a'),lin('#ffe23c'),lin('#ffa51a'))
        else:
            for k in range(4 if q==0 else 3 if q==1 else 2):
                rp=1 if not(i==2 and k==3) else 2;z=(1.08 if i<2 else .92)*(1.25 if q==2 else 1);c=S[-1]+out(a+(k%2-.5)*2.7)*.046*z+out(a)*.018+V(0,.045-.052*k*z,0);tom(f,q,c,z,rp,i*2+k*1.3)

# ---------------------------------------------------------------- pepper: a glossy bush with big hanging bells
def bell(f,q,c,z,ripe,s,ax=None):
    c0,c1,c2=(lin('#d01a1c'),lin('#f03a28'),lin('#ffb090')) if ripe else (lin('#2f8a33'),lin('#58ab3a'),lin('#b4dc78'));ax=nrm(V(math.sin(s)*.13,1,math.cos(s)*.13)) if ax is None else ax
    sh=lambda t:.80+.32*t if t<.75 else 1.04-.10*(t-.75)
    blob(f,c,ax,.074*z,.055*z,c0,12 if q==0 else 8 if q==1 else 5,7 if q==0 else 4 if q==1 else 3,.12,rib=.20 if q<2 else 0,ribs=4 if q<2 else 0,dip=.26 if q<2 else 0,shape=sh if q<2 else None,colf=(lambda t,a,qq:mix(c0,c1,t*1.1)*(.72+.28*min(1,(qq-.78)/.14)) if not(abs(math.sin((a-.55-s*0)*2))<.22 and .42<t<.82 and math.cos(a-.78)>.6) else c2) if q<2 else None)
    t=c+ax*.058*z;gs=lin('#6fae3c')
    if q<2:blob(f,t+ax*.003,ax,.010*z,.030*z,lin('#5a9a34'),8 if q==0 else 5,3,.12)
    S=[t,t+ax*.032*z,t+ax*.055*z+out(s)*.014*z];tube(f,S,[.012*z,.0085*z,.0105*z],gs*.85,6 if q==0 else 4,.12,col2=gs);return S[-1]
def pepper(st,v,q,m,f):
    g,gt,gs,un=lin('#2f8536'),lin('#62ae40'),lin('#6aa544'),lin('#7db05c')
    if st==0:sprout(m,q,v,.07,.09,.030);return
    H=[0,.13,.24,.29][st];S=spline([V(0,-.02,0),V(.008,H*.5,.005),V(0,H,0)],4 if q==0 else 2);tube(m,S,[.02,.016],gs*.85,7 if q==0 else 4,0,cap=False);tips=[]
    for i in range(3):
        a=v+i*TAU/3+rnd(-.2,.2);B=arc(S[-1],a,[0,.10,.19,.24][st],1.15,.25,3);tube(m,B,[.013,.009],gs,5 if q==0 else 3,(0,.05),cap=False);tips.append((B,a))
    def lf(p,a,e,L):
        W=arc(p,a,L*.22,e,.1,2);tube(m,W,[.006,.005],gs,4 if q==0 else 3,(0,.2),cap=False);leaf(m,arc(W[-1],a,L,e-.1,rnd(.9,1.4),4),L*.34,g*rnd(.92,1.08),gt,mix(gt,GL,.5),'oval',fold=.26,th=.10,veins=0,puff=.12,flex=(.2,1),under=un,base=.12)
    n=[0,2,5,5][st];L=[0,.13,.18,.20][st]
    for B,a in tips:
        for k in range(n if q==0 else max(2,n-1) if q==1 else 2):t=1-.8*k/n;p,_=along(B,t);lf(p,a+[0,1.5,-1.5,2.9,.7][k]+rnd(-.2,.2),[.95,.45,.4,.55,.8][k],L*rnd(.88,1.1)*(1.25 if q==2 else 1))
    for k in range(3 if q<2 else 1):lf(S[-1] if st<2 else along(S,.6)[0],v+1+k*2.1,.25,L*1.05)
    if st==1:return
    if st==2 and q<2:
        for B,a in tips[:2]:flower(m,q,B[-1]+V(0,.05,0),V(0,.7,0)+out(a),.034,lin('#f4f0d8'),lin('#ffffff'),lin('#cfd06a'),6)
    nb=(2 if q<2 else 0) if st==2 else 5 if q==0 else 4 if q==1 else 3
    for i in range(nb):
        a=v+.55+i*TAU/max(3,nb)+rnd(-.12,.12);z=.60 if st==2 else rnd(1.28,1.45);r=.13 if st==2 else [.185,.17,.19,.175,.18][i];y=.20 if st==2 else [.27,.20,.29,.19,.25][i];t=bell(f,q,V(math.sin(a)*r,y,math.cos(a)*r),z,st==3,a)
        if q<2:tube(f,spline([t,t+V(0,.035,0)-out(a)*.02,V(math.sin(a)*r*.45,y+.10,math.cos(a)*r*.45)],4),.0075,gs,4 if q==0 else 3,.1,cap=False)

# ---------------------------------------------------------------- lettuce: rosettes of frilly leaves round a pale heart
def frill(m,q,base,a,L,W,e,curl,c0,c1,rib,ruf,cup=.3,s=0,flex=(0,.5)):
    """a wide leaf standing up from base and curling (radians, + outwards) with a ruffled edge; closed, thin"""
    nu,nv=(4,8) if q==0 else (2,5) if q==1 else (2,3);C=arc(base,a,L,e,curl,nu);sd=out(a+math.pi/2);F=[];K=[]
    for i,p in enumerate(C):
        t=i/nu;d=nrm(C[min(nu,i+1)]-C[max(0,i-1)]);n=nrm(np.cross(d,sd));n=n if np.dot(n,out(a))<0 else -n;w=W*(.30+.72*math.sin(math.pi*min(1,.08+t*.60)))*(.86 if t>.99 else 1);x=[];y=[]
        for j in range(nv+1):
            z=2*j/nv-1;edge=max(abs(z)**3,(t**4))*t;r=ruf*W*edge*(math.sin(j*TAU/3.4+s+i*.5) if q<2 else 0);tt=.42*W*math.sqrt(max(0,1-z*z))*(1 if t>.95 else .15 if t>.6 else 0);rk=math.exp(-(z*7)**2)*(1-t*.75) if q<2 else 0
            P=p+sd*z*w*(1-.12*z*z)+n*(cup*w*z*z+r)-d*(abs(z)**2.5*L*.20*t)+d*tt*(1.1+.10*math.sin(j*2.3+s));col=mix(mix(c0,c1,min(1,t*1.15)),rib,rk*.9)*(1+.10*math.sin(j*2.1+i*2.7)*(q==0));x.append((P+n*.0,col,flex[0]+(flex[1]-flex[0])*t));y.append((P-n*(.012*W/.12*(1-max(abs(z)**4,t**6)*.85)+.0015),mix(c0,c1,t)*.82,flex[0]+(flex[1]-flex[0])*t))
        F.append(x);K.append(y)
    for i in range(nu):
        for j in range(nv):m.quad(F[i][j],F[i][j+1],F[i+1][j+1],F[i+1][j]);m.quad(K[i][j],K[i+1][j],K[i+1][j+1],K[i][j+1])
    for i in range(nu):m.quad(F[i][0],F[i+1][0],K[i+1][0],K[i][0]);m.quad(F[i][nv],K[i][nv],K[i+1][nv],F[i+1][nv])
    for j in range(nv):m.quad(F[nu][j],F[nu][j+1],K[nu][j+1],K[nu][j]);m.quad(F[0][j],K[0][j],K[0][j+1],F[0][j+1])
def lettuce(st,v,q,m,f):
    c0,c1,c2,rib=lin('#b9dd74'),lin('#5cab36'),lin('#3f9430'),lin('#eef7c4')
    if st==0:sprout(m,q,v,.03,.065,.034,prof='heart');return
    rings=[None,[(5,.12,.055,.55,.4),(3,.08,.04,1.1,.2)],[(6,.19,.090,.40,.35),(5,.15,.075,.85,.35),(3,.10,.055,1.3,-.2)],[(7,.25,.115,.32,.30),(6,.215,.105,.72,.45),(5,.17,.085,1.12,.05),(4,.13,.068,1.42,-.75)]][st]
    for r,(n,L,W,e,cu) in enumerate(rings):
        if q==2 and r==1 and st==3:continue
        n=n if q<2 else max(3,n-2);k=r/(len(rings)-1)
        for i in range(n):
            a=v+(i+.5*(r%2))*TAU/n+r*.35+rnd(-.12,.12);z=rnd(.93,1.08);T=mix(c2,c1,min(1,k*1.6)) if k<.6 else mix(c1,lin('#cbe884'),(k-.6)*2.2)
            frill(f if st==3 and r>0 else m,q,out(a)*.018+V(0,-.005+.012*r,0),a,L*z,W*z*(1.22 if q<2 else 1.2),e,-cu if cu<0 else cu,mix(c0,lin('#e6f3a8'),k),T*rnd(.94,1.06),rib,.13,.30+.35*k,i*1.7+r)
    if st==3:blob(f,V(0,.075,0),V(0,1,0),.075,.062,lin('#d6ec93'),9 if q==0 else 5,5 if q<2 else 3,.05,col2=lin('#eaf6b4'))

# ---------------------------------------------------------------- onion: hollow blue-green leaves; the red bulb sits half out of the ground, its tops fallen over
def onion(st,v,q,m,f):
    g,gt,wh=lin('#4d9a52'),lin('#7fc25e'),lin('#dfe9b4');ns=7 if q==0 else 4 if q==1 else 3
    if st==0:
        for i in range(3 if q<2 else 2):tube(m,arc((0,-.02,0),v+i*2.2,[.17,.13,.10][i],1.42,.4,4 if q<2 else 2),[.008,.009,.002],g,ns,(0,.8),col2=gt,cap=False,point=True)
        return
    k=[0,.38,.68,1.][st];R=.088*k;y=[0,.0,.012,.052][st];n=[0,4,6,6][st];L=[0,.31,.45,.46][st];neck=y+R*1.02
    for i in range(n if q<2 else 3):
        a=v+i*2.4+rnd(-.3,.3);fall=st==3 and i%3!=0;S=arc((math.sin(a)*.010,neck-.02,math.cos(a)*.010),a,L*rnd(.85,1.1),1.42,1.0 if not fall else rnd(2.1,2.7),7 if q==0 else 4 if q==1 else 3);c2=gt if st<3 else mix(gt,lin('#d9c04f'),.75 if fall else .3)
        tube(m,S,[.011+.004*k,.017+.003*k,.016,.012,.002] if q<2 else [.02,.024,.003],mix(g,wh,.0),ns,(0,.9),col2=c2,cap=False,point=True)
    if st==1:tube(m,[V(0,-.03,0),V(0,.03,0)],[.019,.015],wh,ns,0,col2=g,cap=False);return
    c0,c1,c2=lin('#7a1c48'),lin('#a83468'),lin('#eeb4c8')
    def cf(t,a,qq):return mix(mix(c0,c1,.5+.5*math.sin(a*9)),lin('#d9a27e'),max(0,(t-.80)*4)) if not(.52<t<.74 and .3<a%TAU<.95) else c2
    sh=lambda t:1 if t<.6 else 1-.45*((t-.6)/.4)**1.5
    blob(f,V(0,y,0),V(0,1,0),R*1.02,R*1.06,c0,18 if q==0 else 8 if q==1 else 6,10 if q==0 else 6 if q==1 else 4,0,shape=sh if q<2 else None,colf=cf if q<2 else None,col2=c1)
    tube(f,[V(0,y+R*.80,0),V(0,neck+.015,0),V(0,neck+.055,0)],[R*.38,.024*k+.004,.019*k],lin('#c98a86'),ns,0,col2=g,cap=False)
    if q==0 and st==3:
        for i in range(7):a=i*.9;tube(f,[V(math.sin(a)*.015,y-R*.95,math.cos(a)*.015),V(math.sin(a)*.045,y-R*1.35,math.cos(a)*.045),V(math.sin(a)*.05,y-R*1.75,math.cos(a)*.05)],[.004,.001],lin('#e9ddb8'),3,0,cap=False)

# ---------------------------------------------------------------- banana: a thick stem of old leaf bases, great torn leaves, one hanging bunch
BUNCH=V(.36,1.42,.36)            # the middle of the bunch (12v2: CROP_DEF.banana.fall)
def paddle(m,q,P,w,g,gt,rib,un,tears,flex=(.1,.9)):
    """a banana leaf along P: a pale midrib, both halves folded down a little, torn in places right to the rib"""
    N=len(P)-1;prof=lambda t:min(1,(.18+t*3.4))*max(0,1-t**3.4)**.75;S=np.linspace(0,1,N+1);A=np.array(P);at=lambda t:np.array([np.interp(t,S,A[:,i]) for i in range(3)])
    T=sorted(set(list(np.linspace(0,1,(11 if q==0 else 6 if q==1 else 4)))))
    for sg in(-1,1):
        X=[(t,1.) for t in T]
        if q<2:
            for t in tears[0 if sg<0 else 1]:X+=[(t-.010,1.),(t,.45),(t+.016,.97)]
            X.sort()
        R=[]
        for t,k in X:
            p=at(t);d=nrm(at(min(1,t+.04))-at(max(0,t-.04)));s=np.cross(d,V(0,1,0));s=nrm(s) if np.linalg.norm(s)>.12 else nrm(np.cross(d,V(.3,.1,1)));n=np.cross(s,d);W=w*prof(t)*k;c=mix(g,gt,t*.7)*(1 if sg<0 else .87)*(1+.05*math.sin(t*61));fl=flex[0]+(flex[1]-flex[0])*t
            e=p+s*sg*W+n*(.20*W-.62*W*W/w)+d*W*.22*(1-t);mm=p+s*sg*W*.52+n*(.20*W)+d*W*.10*(1-t);z=.010
            R.append(((p+n*z,c,fl),(mm+n*z*.6,c*1.06,fl+.08),(e,mix(c,GL,.30),min(1,fl+.2)),(p-n*z,un,fl),(mm-n*z*.8,un,fl+.08)))
        for a,b in zip(R,R[1:]):
            Q=[(a[0],a[1],b[1],b[0]),(a[1],a[2],b[2],b[1]),(a[3],b[3],b[4],a[4]),(a[4],b[4],b[2],a[2])]
            for z in Q:m.quad(*z) if sg>0 else m.quad(*z[::-1])
    tube(m,[at(t)+V(0,.004,0) for t in np.linspace(0,.97,7 if q==0 else 4 if q==1 else 3)],[.028*w/.27,.020*w/.27,.006],rib,5 if q==0 else 3,flex,cap=False)
def fingers(f,q,c,ax,R,z,cols,n,s,L=.17,up=1):
    """a hand of bananas round the stalk: they grow out and curl up"""
    c0,c1,tip=cols
    for i in range(n):
        a=s+i*TAU/n*1.0;d=out(a);S=[c+d*R*.6,c+d*(R+.045*z)-V(0,.012,0)*z,c+d*(R+.078*z)+V(0,.045*up,0)*z,c+d*(R+.080*z)+V(0,L*.80*up,0)*z] if q else [c+d*R*.6,c+d*(R+.035*z)-V(0,.016,0)*z,c+d*(R+.070*z)+V(0,.022*up,0)*z,c+d*(R+.088*z)+V(0,.075*up,0)*z,c+d*(R+.080*z)+V(0,L*.80*up,0)*z]
        tube(f,S if q else spline(S,6),[.013*z,.025*z,.030*z,.027*z,.010*z],c0*(1 if i%2 else .93),6 if q==0 else 4 if q==1 else 3,.12,col2=c1,cap=q<2)
        if q==0:p=S[-1];tube(f,[p,p+V(0,.014*up,0)*z],[.010*z,.007*z],tip,5,.12)
def banana(q):
    P={};g,gt,rib,un=lin('#4d9f38'),lin('#8cc84a'),lin('#d6e78c'),lin('#86b85a');s0,s1,s2=lin('#7d9a4a'),lin('#a08a4c'),lin('#6e5230')
    def stem(m,h,r,lean=.05):
        n=12 if q==0 else 7 if q==1 else 5;S=spline([V(0,-.10,0),V(lean*.3,h*.35,0),V(lean*.7,h*.7,.01),V(lean,h,.02)],10 if q==0 else 5 if q==1 else 2);rg=[]
        for i,p in enumerate(S):
            t=i/(len(S)-1);row=[]
            for j in range(n):
                a=TAU*j/n;step=.06*(((t*5+j/n)%1)-.5) if q==0 else 0;w=r*(1.25-.55*t+.28*max(0,1-t*6))*(1+step*2);k=(t*5+j/n)%1;c=mix(mix(s1,s0,min(1,t*1.5)),s2,.75*(k<.16)+.22*(math.sin(a*3)>.5));row.append((p+out(a)*w,c*(.85+.25*t),0))
            rg.append(row)
        for i in range(len(rg)-1):
            for j in range(n):h_=(j+1)%n;m.quad(rg[i][j],rg[i][h_],rg[i+1][h_],rg[i+1][j])
        return S
    def crown(m,top,n,L,w,seed,e0=1.25):
        for i in range(n):
            k=i/max(1,n-1);a=seed+i*2.399;e=e0-.62*k+(.45 if abs((a-.785+math.pi)%TAU-math.pi)<.75 and L>1 else 0);l=L*(.82+.18*math.sin(k*3));pt=arc(top-V(0,.10*k,0),a,l*.24,min(1.5,e+.2),.12,3);tube(m,pt,[.040*w/.27,.026*w/.27],lin('#9fbd55'),6 if q==0 else 4 if q==1 else 3,(0,.1),cap=False)
            tr=[[t+rnd(-.05,.05) for t in([.34,.70] if i%2 else [.56])],[t+rnd(-.05,.05) for t in([.50] if i%2 else [.38,.72])]]
            paddle(m,q,arc(pt[-1],a,l*.92,e,rnd(1.35,1.75) if k>.2 else 1.05,8),w*rnd(.92,1.08),g*rnd(.93,1.08),gt,rib,un,tr)
    m=M(q);random.seed(3);S=stem(m,.22,.045,.01);crown(m,S[-1],3,.46,.095,1.,1.35);P['s0_0_%d'%q]=m
    m=M(q);random.seed(6);S=stem(m,.72,.085,.03);crown(m,S[-1],6,1.0,.18,.4);P['s1_0_%d'%q]=m
    m=M(q);random.seed(12);S=stem(m,1.62,.115,.05);crown(m,S[-1],10,1.62,.27,2.2)
    # last year's dead leaves hanging down the stem
    for a in([.2,3.4,4.6] if q<2 else []):leaf(m,arc(S[-3]+out(a)*.09,a,.62,.2,2.6,6),.075,lin('#a87a44'),lin('#c99a5a'),lin('#8a5f32'),'petal',fold=-.5,th=.12,flex=(.1,.7),roll=.4)
    sk=lin('#7fa844');top=S[-1];K=spline([top,top+V(.10,.17,.10),top+V(.26,.13,.26),BUNCH+V(0,.24,0)],8 if q==0 else 4);tube(m,K,[.040,.034,.030],sk,7 if q==0 else 4,0,cap=False);P['s2_0_%d'%q]=m
    def heart(f,c,z):
        h0,h1=lin('#7a1f4a'),lin('#b23a62');blob(f,c,V(.05,-1,.05),.13*z,.070*z,h0,10 if q==0 else 6 if q==1 else 5,6 if q==0 else 4 if q==1 else 3,.2,col2=h1,shape=lambda t:1.12-.42*t)
        if q<2:
            for a in(.5,2.7,4.8):leaf(f,spline([c+V(0,.11*z,0),c+out(a)*.085*z+V(0,.03*z,0),c+out(a)*.10*z-V(0,.07*z,0)],4),.045*z,h1,lin('#d9668a'),h0,'petal',up=out(a),th=.12,fold=-.3,flex=(.2,.5))
    f=M(q);tube(f,[BUNCH+V(0,.26,0),BUNCH+V(0,.02,0)],[.030,.024],sk,6 if q==0 else 4,.1);heart(f,BUNCH-V(0,.09,0),1.15)
    for i in range(8 if q==0 else 0):a=i*TAU/8;tube(f,[BUNCH+V(0,.09,0)+out(a)*.02,BUNCH+V(0,.10,0)+out(a)*.07],[.010,.013],lin('#fff0b0'),4,.2)
    P['b_0_%d'%q]=f
    for nm,cols,z,y0 in(('g',(lin('#5f9e34'),lin('#9acb4c'),lin('#4a4a2a')),.86,.19),('r',(lin('#f0b51a'),lin('#ffe04a'),lin('#4a3018')),1.36,.22)):
        f=M(q);nh=5 if nm=='r' else 4;st=.105*z;tube(f,[BUNCH+V(0,.27,0),BUNCH-V(0,.30*z,0),BUNCH+V(.01,-.52*z,.01)],[.032,.026,.018],sk,6 if q==0 else 4,.12);random.seed(5)
        for i in range(nh if q<2 else 3):y=y0-i*st*(1 if q<2 else 1.8);fingers(f,q,BUNCH+V(0,y,0),None,.040*(1-.05*i)+.018*z,z*(1-.075*i)*(1 if q<2 else 1.35),cols,(11 if q==0 else 8 if q==1 else 5)-(i>2),i*.31,up=1)
        heart(f,BUNCH-V(0,.585*z,0),.80);P['%s_0_%d'%(nm,q)]=f
    if q<2:                                                  # one hand on its own
        A=M(q);c0,c1,tp=lin('#f0b51a'),lin('#ffe04a'),lin('#4a3018')
        for i in range(5):
            x=(i-2)*.047;b=(i-2)*.20;S=spline([V(x*.25,.09,-.02),V(x*.7,.055,.02),V(x*1.15,-.01,.045),V(x*1.5,-.075,.035),V(x*1.75,-.115,.005)],6 if q==0 else 3);tube(A,S,[.012,.025,.030,.026,.009],c0*(1 if i%2 else .93),6 if q==0 else 4,0,col2=c1);tube(A,[S[-1],S[-1]-V(0,.014,.004)],[.010,.007],tp,4,0)
        blob(A,V(0,.10,-.025),V(1,0,0),.034,.022,lin('#8f7a34'),6,4);P['one_0_%d'%q]=A
    return P

# ---------------------------------------------------------------- cocoa: a small shade tree with long drooping leaves; the pods grow straight out of its trunk
TRUNK=[V(0,-.12,0),V(-.03,.30,.02),V(.03,.70,.0),V(-.02,1.08,.03),V(.0,1.38,0)]
PODS=[(.30,.35,1.),(.42,2.5,1.05),(.52,5.2,.95),(.60,1.2,1.05),(.68,3.7,1.),(.79,.1,.95),(.85,2.2,.85),(.36,4.4,.9)]   # up the trunk 0..1, which way, size
def trunkr(t):return float(np.interp(t,np.linspace(0,1,5),[.205,.125,.105,.115,.095]))
def pod(f,q,c,z,cols,s,ax):
    c0,c1,c2=cols;sh=lambda t:1.05-.10*t if t>.35 else .62+1.24*t
    blob(f,c,ax,.135*z,.066*z,c0,20 if q==0 else 10 if q==1 else 5,9 if q==0 else 6 if q==1 else 4,.05,rib=.15 if q<2 else 0,ribs=10 if q==0 else 5 if q==1 else 0,shape=sh if q<2 else None,colf=(lambda t,a,qq:mix(mix(c1,c0,min(1,t*1.5)),c2,max(0,1-(qq-.84)/.10)) if qq<.94 else mix(c1,c0,min(1,t*1.5))) if q<2 else None)
def cocoa(q):
    P={};g,g2,gt,un=lin('#3f8f3a'),lin('#2c6e33'),lin('#7cb845'),lin('#6f9e58');yr=lin('#d9804a');bk,bd,bl=lin('#6e4a34'),lin('#452c20'),lin('#a07a58')
    def twig(m,A,r,n):tube(m,A,r,bk,n,0,col2=bl*.9,cap=False)
    def lf(m,p,a,L,e,c,t,bend,vn=5):leaf(m,arc(p,a,L,e,bend,4 if q==0 else 3 if q==1 else 2),L*.21,c,t,mix(t,GL,.5),'oval',th=.12,fold=.30,veins=0,flex=(.2,1),under=un)
    def canopy(m,cs,dens,L):
        for c,R in cs:
            blob(m,c,V(0,1,0),R*.46,R*.50,g2*.55,10 if q==0 else 7 if q==1 else 6,6 if q==0 else 4 if q==1 else 3,.25,col2=g2*.85);n=int(dens*R*R*(1 if q==0 else .45 if q==1 else .15));LL=L*(1 if q==0 else 1.4 if q==1 else 2.)
            for i in range(n):
                y=1-1.75*(i+.5)/n;a=i*2.39996+rnd(-.2,.2);s=math.sqrt(max(0,1-y*y));p=c+V(math.sin(a)*s,y*.82,math.cos(a)*s)*R*rnd(.52,.72)
                if any(np.linalg.norm(p-c2)<R2*.62 for c2,R2 in cs if c2 is not c):continue
                k=max(0,min(1,(y+.6)/1.5));new=y>.45 and i%4==1;lf(m,p,a+rnd(-.35,.35),LL*rnd(.88,1.2),.35+y*.65,(mix(g2,g,k) if not new else mix(yr,g,.35))*rnd(.92,1.08),mix(g,gt,k) if not new else yr*1.1,rnd(1.7,2.2))
    m=M(q);random.seed(5);S=spline([V(0,-.05,0),V(.01,.25,.01),V(0,.46,0)],6 if q<2 else 3);twig(m,S,[.020,.010],6 if q==0 else 4)
    for i in range(10 if q==0 else 7 if q==1 else 5):p=S[-1-(i%(4 if q<2 else 2))];lf(m,p,i*2.4,rnd(.22,.29),rnd(.1,.8),g if i%4 else mix(yr,g,.3),gt if i%4 else yr,1.5)
    P['s0_0_%d'%q]=m
    m=M(q);random.seed(9);S=spline([V(0,-.08,0),V(.02,.4,.02),V(-.02,.78,0),V(0,.98,.0)],8 if q<2 else 3);twig(m,S,[.055,.04,.026],8 if q==0 else 5);cs=[(V(0,1.26,0),.33),(V(.26,1.08,.08),.27),(V(-.22,1.10,-.12),.27)]
    for c,R in cs[1:]:twig(m,spline([S[-2],(S[-2]+c)/2,c],3),[.024,.013],5 if q==0 else 3)
    canopy(m,cs,190,.36);P['s1_0_%d'%q]=m
    m=M(q);random.seed(21);n=14 if q==0 else 8 if q==1 else 5;T=spline(TRUNK,12 if q==0 else 6 if q==1 else 3);rg=[];N=len(T)
    for i,p in enumerate(T):
        t=i/(N-1);r=trunkr(t);row=[]
        for j in range(n):
            a=TAU*j/n;fl=max(0,1-t*3.4);w=1+.20*fl*math.cos(a*4+.6)+(.05*math.sin(a*5+t*9) if q==0 else 0);c=mix(bd,bl,.5+.5*math.sin(a*(5 if q==0 else 3)+t*7+.8)*.8);c=mix(c,lin('#b9b89a'),.55*(math.sin(a*2+t*13)>.72));row.append((p+out(a)*r*w,c*(.8+.25*t),0))
        rg.append(row)
    for i in range(N-1):
        for j in range(n):h=(j+1)%n;m.quad(rg[i][j],rg[i][h],rg[i+1][h],rg[i+1][j])
    if q==0:
        for a in(.9,2.8,4.6):tube(m,spline([V(0,.11,0)+out(a)*.10,V(0,.04,0)+out(a)*.24,V(0,-.06,0)+out(a+.2)*.38],5),[.06,.04,.012],bk,6,0,col2=bd,cap=False)
    cs=[(V(0,2.16,0),.60),(V(.66,1.86,.20),.50),(V(-.60,1.90,.30),.52),(V(.10,1.88,-.66),.52),(V(.08,1.80,.70),.46),(V(-.40,2.26,-.34),.44),(V(.44,2.24,-.25),.42)]
    for c,Rr in cs[1:5]:b=T[-1];twig(m,spline([b-V(0,.08,0),b+(c-b)*.45+V(0,.06,0),c],5 if q==0 else 2),[.080,.052,.028],7 if q==0 else 4)
    canopy(m,cs,110,.555);P['s2_0_%d'%q]=m
    tr=spline(TRUNK,40)
    fb=M(q);random.seed(2)
    for i in range(16 if q==0 else 12 if q==1 else 7):t=.24+.68*(i+.5)/(16 if q==0 else 12 if q==1 else 7);p,_=along(tr,t);a=i*2.4;d=out(a);flower(fb,q,p+d*(trunkr(t)+.025),d+V(0,.3,0),.044 if q<2 else .055,lin('#f7a9b8'),lin('#fff3ea'),lin('#e23b5a'))
    P['b_0_%d'%q]=fb
    for nm,z0,cols in(('g',.62,[(lin('#5c9a3a'),lin('#9ac653'),lin('#3f7a30'))]*2),('r',1.12,[(lin('#d8521e'),lin('#f7a02a'),lin('#9c2f16')),(lin('#e8902a'),lin('#ffcf46'),lin('#b85a1c'))])):
        f=M(q)
        for i,(t,a,z) in enumerate(PODS if q<2 else PODS[:6]):
            p,_=along(tr,t);d=out(a);R0=trunkr(t);k=z*z0;ax=nrm(V(0,1,0)-d*.42);b=p+d*(R0-.01)+V(0,.03,0);c=b+d*(.050+.055*k)-V(0,.125*k,0)
            tube(f,spline([b,b+d*.045+V(0,.012,0),c+ax*.125*k],4 if q==0 else 2),[.017,.014],lin('#7a5a34'),5 if q==0 else 3,.03,cap=False);pod(f,q,c,k,cols[i%2],i,ax)
        P['%s_0_%d'%(nm,q)]=f
    if q<2:A=M(q);pod(A,q,V(0,0,0),.98,(lin('#e0701f'),lin('#ffb733'),lin('#a83d18')),0,V(.35,1,0));tube(A,[V(.045,.12,0),V(.062,.17,0)],[.015,.017],lin('#7a5a34'),5,0);P['one_0_%d'%q]=A
    return P
CROPS2={'potato':potato,'strawberry':strawberry,'tomato':tomato,'pepper':pepper,'lettuce':lettuce,'onion':onion};TREES2={'banana':banana,'cocoa':cocoa}
