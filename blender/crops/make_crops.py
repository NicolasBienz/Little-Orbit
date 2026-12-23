"""The farm's crops: /tmp/bl/bin/python blender/crops/make_crops.py OUTDIR [name,...]   then   sh blender/crops/build.sh packs them into models/.
Each crop is one glb with single plants, named  s<stage>_<variant>_<detail>  (stage 0 sprout, 1 young, 2 half grown, 3 ripe; detail 0 close by .. 2 far off)
and, for the part you harvest, the same name with an f in front (fs3_0_0). The game (src/js/12v2-crops.js) sets them out over a bed of soil (soil.glb)
and does the growing, the wind and the harvest. Sizes are metres, the soil's ridge top is y = 0 for a plant."""
import sys,os,math,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from plantkit import *
G1,G2,G3,GL=lin('#4f9a33'),lin('#3b7d2b'),lin('#76b83e'),lin('#a9d65a')
def dome(m,p,d,h,r,col,flex=.05):
    """a kernel or a seed: a small square dome (4 triangles)"""
    d=nrm(d);u=nrm(np.cross(d,V(.13,1,.2)));w=np.cross(d,u);q=[p+(u*math.cos(TAU*(j+.5)/4)+w*math.sin(TAU*(j+.5)/4))*r for j in range(4)]
    for j in range(4):m.tri((q[j],col*.72,flex),(q[(j+1)%4],col*.72,flex),(p+d*h,col*1.08,flex))
def rnd(a,b):return random.uniform(a,b)

# ---------------------------------------------------------------- wheat
def wheat(st,v,q,m,f):
    g,gt=lin('#5fa53a'),lin('#a5cf52');gold,gd,gh=lin('#eab63a'),lin('#c98a24'),lin('#ffd257');dry=lin('#d8a236')
    if st==0:
        for i in range(4 if q<2 else 3):
            a=i*2.2+v+rnd(-.3,.3);leaf(m,arc((math.sin(a)*.012,-.01,math.cos(a)*.012),a,rnd(.15,.2),1.35,.75,5),.015,g,gt,GL,th=.35)
        return
    if st==1:
        for i in range(8 if q==0 else 6 if q==1 else 4):
            a=i*2.4+v+rnd(-.3,.3);leaf(m,arc((math.sin(a)*.02,-.01,math.cos(a)*.02),a,rnd(.3,.46),1.42,rnd(.7,1.6),7),.017,g,gt,GL,th=.3,flex=(0,1))
        return
    for i in range(2):
        a=v*1.3+i*math.pi+rnd(-.4,.4);h=rnd(.5,.56) if st==2 else rnd(.6,.7);b=(math.sin(a)*.03,-.01,math.cos(a)*.03);c0,c1=(g,gt) if st==2 else (gd*.95,gold)
        P=arc(b,a,h,1.5,.22 if st==2 else .34,6 if q==0 else 4 if q==1 else 2);tube(m,P,[.0125,.010],c0,5 if q==0 else 4 if q==1 else 3,(0,.15),col2=c1,cap=q==0)
        if q==0:                                                               # the knots on the straw
            for k in(2,4):blob(m,P[k],P[k]-P[k-1],.014,.0165,c0*.8,5,3)
        for k in range(3 if q==0 else 1):
            s=P[min(len(P)-1,1+k)];t=a+k*2.5+rnd(-.5,.5);L=rnd(.24,.34)
            leaf(m,arc(s,t,L,1.15,rnd(1.6,2.5) if st==3 else rnd(1.,1.6),6),.0165,g if st==2 else dry,gt if st==2 else gh,GL if st==2 else gh,th=.3,flex=(.1,1),roll=rnd(-.7,.7) if st==3 else 0)
        # the ear: grains in a plait, long awns
        top=P[-1];d=nrm(P[-1]-P[-2]);n0=9 if st==2 else 11;L=.17 if st==2 else .235;E=arc(top,a,L,math.asin(max(-1,min(1,d[1]))),.35 if st==2 else 1.05,10)
        ga,gb=(lin('#8fbf45'),lin('#c4dd72')) if st==2 else (gold,gh);R=.0165 if st==2 else .0215
        if q==2:tube(f,[E[0],E[4],E[8],E[10]],[.012,R*1.75,R*1.5,.002],ga*.96,4,(.15,.3),col2=gb*.92);continue
        if q==1:
            tube(f,[E[0],E[2],E[4],E[7],E[10]],[.012,R*1.8,R*1.9,R*1.6,.004],ga,5,(.15,.3),col2=gb)
        else:
            for k in range(n0):
                t=(k+.4)/n0*.93;j=min(9,int(t*10));p=E[j]+(E[j+1]-E[j])*(t*10-j);ax=nrm(E[j+1]-E[j]);sd=nrm(np.cross(ax,out(a+math.pi/2)));sf=np.cross(ax,sd);sz=(1-.45*max(0,t-.5)*2)*(.8+.2*min(1,t*6))
                for s in(-1,1):
                    o=sd if k%2 else sf;qd=nrm(ax*1.0+o*s*.55);blob(f,p+o*s*R*.62*sz+ax*.008,qd,.0235*sz*(R/.0215),.0118*sz*(R/.0215)*1.15,ga*(.86 if s<0 else 1),5,2,.2,col2=gb)
        for k in range(12 if q==0 else 4):
            t=.2+.75*(k/(12 if q==0 else 4));j=min(9,int(t*10));p=E[j];ax=nrm(E[min(10,j+1)]-E[j]);o=axis(ax,k*2.4)@nrm(np.cross(ax,V(.1,.2,1)));e=nrm(ax*1.5+o*.5);l=rnd(.10,.15)*(1 if st==3 else .8)
            tube(f,[p+o*R*.5,p+o*R*.5+e*l*.5,p+o*R*.5+nrm(e+V(0,-.15,0))*l],[.0036,.0026,.0005],gb,3,(.2,1),cap=False,point=True)

# ---------------------------------------------------------------- sunflower
def sunflower(st,v,q,m,f):
    g,gt,gs=lin('#4a9132'),lin('#7dbb45'),lin('#69a63a');y0,y1=lin('#f59a10'),lin('#ffdf1f')
    ns=8 if q==0 else 5 if q==1 else 3
    def lf(p,a,L,w,e=.55,bend=1.5):
        S=arc(p,a,L*.38,e,.25,3);tube(m,S,[.011*w/.12,.007*w/.12],gs,5 if q==0 else 3,(0,.2),cap=False)
        leaf(m,arc(S[-1],a,L*.8,e-.3,bend,7),w,g,gt,GL*.95,'heart',fold=.22,th=.12,veins=4,puff=.10,flex=(.2,.9),under=lin('#86b862'),roll=rnd(-.25,.25),base=.42)
    if st==0:
        tube(m,[V(0,-.02,0),V(.004,.06,0),V(0,.1,0)],[.011,.009],gs,ns,cap=False)
        for s in(0,1):leaf(m,arc((0,.095,0),v+s*math.pi,.11,.7,.7,5),.034,gt,GL,GL*1.1,'oval',th=.22,flex=(.1,.7))
        return
    h=[0,.42,.92,1.17][st];n=[0,5,8,9][st]
    bend=V(math.sin(v+1)*.05,0,math.cos(v+1)*.05)*h
    P=spline([V(0,-.02,0),V(0,h*.33,0)+bend,V(0,h*.7,0)-bend*.6,V(0,h,.02*h)],10 if q==0 else 5 if q==1 else 3);R=[0,.016,.024,.031][st]
    tube(m,P,[R*1.15,R,R*.82],gs*.9,ns,(0,.05),col2=gs*1.05,cap=False)
    for i in range(n if q<2 else max(2,n//2)):
        k=(i+.6)/(n if q<2 else max(2,n//2));t=.10+.78*k;j=t*(len(P)-1);p=P[int(j)]+(P[int(j)+1]-P[int(j)])*(j%1);a=v*2+i*2.4+rnd(-.25,.25)
        w=[0,.085,.15,.195][st]*(1-.42*abs(k-.38)/.62)*rnd(.92,1.08);lf(p,a,w*2.3,w,rnd(.45,.75),rnd(1.1,1.7))
    top=P[-1]
    if st==1:
        for s in range(3):leaf(m,arc(top,s*2.1+v,.11,1.25,.4,5),.026,gt,GL,GL,'oval',th=.2,flex=(.2,.8))
        return
    # the head looks out and a little up; when it's ripe it nods
    tilt=.75 if st==2 else 1.02;ax=V(0,math.cos(tilt),math.sin(tilt));u=V(1,0,0);w=np.cross(ax,u)*-1;w=nrm(np.cross(ax,u))
    neck=spline([top,top+V(0,.05,.012),top+V(0,.075,.05)],4);tube(m,neck,[R*.82,R*.75],gs,ns,.1,cap=False);c=neck[-1]+ax*.02
    rad=lambda a:u*math.cos(a)+w*math.sin(a)
    if st==2:
        blob(m,c+ax*.02,ax,.062,.075,g*1.05,9 if q==0 else 6,5 if q<2 else 3,.1,col2=gt)
        for i in range(0 if q==2 else 10 if q==0 else 6):
            a=i*TAU/(10 if q==0 else 6);r=rad(a);leaf(m,spline([c+r*.05-ax*.02,c+r*.085+ax*.03,c+r*.05+ax*.10],5),.026,gt,GL,GL,'petal',up=r,th=.2,flex=(.1,.4))
        for i in range(5 if q<2 else 0):
            a=i*TAU/5+.3;r=rad(a);leaf(f,spline([c+r*.04+ax*.05,c+r*.045+ax*.09,c+r*.015+ax*.135],4),.02,y0,y1,y1,'petal',up=r,th=.2,flex=(.1,.4))
        return
    D=.125
    # the back: a green cup with pointed sepals
    blob(m,c-ax*.012,ax,.03,D*1.02,g,14 if q==0 else 8 if q==1 else 6,4 if q<2 else 2,.1)
    for i in range(0 if q==2 else 12 if q==0 else 7):
        a=(i+.5)*TAU/(12 if q==0 else 7);r=rad(a);leaf(m,spline([c+r*D*.7-ax*.02,c+r*D*1.12-ax*.025,c+r*D*1.5-ax*rnd(.0,.05)],3),.024,g,gt,gt,'petal',up=-ax,th=.15,flex=(.1,.4))
    # two rings of petals
    for ring,(n,l,lift,col) in enumerate(((15,.145,.02,mix(y0,y1,.35)),(13,.122,.045,y1))):
        if q==1:n=n-3
        if q==2:n=9 if ring==0 else 0
        for i in range(n):
            a=(i+.5*ring)*TAU/n+rnd(-.08,.08);r=rad(a);L=l*rnd(.9,1.12);s=rnd(-.02,.03)
            leaf(f,spline([c+r*D*.82+ax*.012,c+r*(D*.9+L*.5)+ax*(lift+.018),c+r*(D*.86+L)+ax*(lift*.6+s)],4 if q==0 else 2),.034 if ring==0 else .029,mix(y0,col,.45),col,mix(y0,col,.2),'petal',up=ax,th=.12,flex=(.15,.75),fold=.35,roll=rnd(-.18,.18))
    # the middle: seeds in a sunflower spiral on a dome
    br,b2,b3=lin('#5b3114'),lin('#8a4d1c'),lin('#2e180c');dm=lambda x:c+ax*(.022+.030*math.sqrt(max(0,1-(x/D)**2)))
    blob(f,c+ax*.02,ax,.032,D*.97,br,16 if q==0 else 9 if q==1 else 7,5 if q<2 else 3,.1,colf=lambda t,a,qq:b2 if t<.62 else br if t<.9 else lin('#a8641c'))
    if q==0:
        for i in range(78):
            x=D*.93*math.sqrt((i+.5)/78);a=i*2.39996;p=dm(x)+rad(a)*x;dome(f,p,nrm(ax+rad(a)*x/D*.8),.0095,.0085,(b2 if x<D*.36 else b2*1.25 if x<D*.66 else y1),.1)

# ---------------------------------------------------------------- carrot
def carrot(st,v,q,m,f):
    g,gt,gs=lin('#3f8f35'),lin('#79bd45'),lin('#8fbf55')
    def frond(a,L,e,bend,pairs,w):
        P=arc((math.sin(a)*.012,0,math.cos(a)*.012),a,L,e,bend,8 if q==0 else 5 if q==1 else 3);tube(m,P,[.0085,.003],gs,5 if q==0 else 3,(0,.8),cap=False)
        if q==2:leaf(m,P[1:],w*.8,g,gt,gt,'oval',th=.2,flex=(.2,1));return
        if q==1:pairs=max(2,pairs-2);w*=1.35
        for k in range(pairs):
            t=.3+.68*(k+.5)/pairs;j=t*(len(P)-1);i=min(int(j),len(P)-2);p=P[i]+(P[i+1]-P[i])*(j-i);d=nrm(P[i+1]-P[i]);s=nrm(np.cross(d,V(0,1,0)));up=np.cross(s,d);l=w*(1-.75*t)*1.55
            for sg in(-1,1):
                e2=nrm(s*sg+d*.75+up*.12);tip=p+e2*l
                if q==0:                                       # a leaflet with three fingers, so the tops look feathery
                    dart(m,p,e2,up,l,l*.17,g,gt,(.3+.4*t,1))
                    for z in(-1,1):dart(m,p+e2*l*(.30 if z>0 else .42),e2+np.cross(up,e2)*z*.85,up,l*.52,l*.115,g*1.1,gt,(.5+.3*t,1))
                else:dart(m,p,e2,up,l,l*.32,g,gt,(.3+.4*t,1))
        leaf(m,[P[-2],P[-1],P[-1]+(P[-1]-P[-2])*.8],w*.16,g,gt,gt,'petal',th=.3,flex=(.9,1))
    if st==0:
        for s in(0,1):leaf(m,arc((0,-.01,0),v+s*math.pi,.13,1.3,.9,5),.013,gt,GL,GL,'petal',th=.4,flex=(0,.8))
        if q<2:frond(v+1.4,.1,1.45,.2,2,.05)
        return
    n,L=[0,4,6,8][st],[0,.24,.38,.47][st]
    for i in range(n if q==0 else max(3,n-3) if q==1 else max(3,n//2)):
        a=v+i*2.4+rnd(-.3,.3);inner=i<2;frond(a,L*rnd(.88,1.08)*(1.05 if inner else 1),1.45 if inner else rnd(.95,1.25),.35 if inner else rnd(.7,1.25),4 if st<3 else 5,[0,.055,.08,.092][st])
    if st>=2:
        o,od,oh=lin('#f07a1c'),lin('#cf5a10'),lin('#ff9c3a');k=.62 if st==2 else 1.;R=.070*k;y=.0 if st==2 else .085;n=10 if q==0 else 7 if q==1 else 5
        if q==2 and st==2:return
        prof=[(0,.32),(.006,.64),(.020,.87),(.048,1.),(.09,.98),(.17,.82),(.26,.55),(.34,.26),(.385,.07),(.42,.02)] if q<2 else [(0,.4),(.04,1),(.14,.85),(.38,.05)]
        rg=[]
        for i,(d,r) in enumerate(prof):
            row=[]
            for j in range(n):
                a=TAU*j/n;w=1+(.035*math.sin(a*3+i*1.7) if q==0 else 0);c=mix(o,od,.45*(i%2)) if q==0 and 4<=i<9 else oh if i<4 else o
                if i==0:c=lin('#7f9a35')
                row.append((V(math.sin(a)*R*r*w,y-d*k,math.cos(a)*R*r*w),c,0.))
            rg.append(row)
        for i in range(len(rg)-1):
            for j in range(n):h=(j+1)%n;f.quad(rg[i][j],rg[i+1][j],rg[i+1][h],rg[i][h])
        for j in range(n):f.tri((V(0,y+.004,0),lin('#7f9a35'),0.),rg[0][j],rg[0][(j+1)%n])

# ---------------------------------------------------------------- corn
def corn(st,v,q,m,f):
    g,gt,gs=lin('#3f8b31'),lin('#74b53c'),lin('#5f9e38');ns=8 if q==0 else 5 if q==1 else 3
    if st==0:
        for i in range(3):leaf(m,arc((0,-.01,0),v+i*2.3,[.2,.16,.13][i],1.35,1.0,6),.02,g,gt,GL,th=.25)
        return
    h=[0,.4,1.25,1.62][st];n=[0,6,8,9][st];R=[0,.02,.03,.034][st];P=spline([V(0,-.02,0),V(.012,h*.5,.01),V(0,h,0)],9 if q==0 else 5 if q==1 else 3);tube(m,P,[R*1.15,R,R*.6],gs*.88,ns,(0,.05),col2=gs*1.08,cap=False)
    if q==0 and st>1:
        for k in range(1,8):blob(m,P[k],V(0,1,0),.012,R*1.13,gs*.7,8,2)
    nn=n if q<2 else max(3,n//2)
    for i in range(nn):
        k=(i+.3)/nn;t=(.08+.84*k) if st>1 else k*.8;j=t*(len(P)-1);p=P[int(j)]+(P[int(j)+1]-P[int(j)])*(j%1);a=v+i*math.pi+rnd(-.45,.45)+i*.22;L=[0,.46,.64,.74][st]*(1-.38*abs(k-.45)/.55)*rnd(.92,1.08)
        leaf(m,arc(p+out(a)*R*.4,a,L,1.18,rnd(1.75,2.35),10),[0,.032,.046,.055][st],g,gt,GL,th=.18,fold=.42,flex=(0,1),wave=.07,under=lin('#6fa64a'),roll=rnd(-.35,.35))
    if st==1:return
    top=P[-1]
    # the tassel
    ta,tb=(lin('#a9c257'),lin('#d5da7c')) if st==2 else (lin('#d9a441'),lin('#f6d77c'))
    for i in range([0,0,7,10][st] if q==0 else 6 if q==1 else 3):
        a=i*2.4+v;s=i==0;T=arc(top-V(0,.03,0),a,(.2 if st==2 else .27)*(1.15 if s else rnd(.8,1)),1.5 if s else 1.25,.1 if s else rnd(.8,1.3),6 if q==0 else 3);tube(f,T,[.0065,.0075,.002],ta,4 if q==0 else 3,(.2,.9),col2=tb,cap=False)
        if q==0:
            for k in range(1,6):
                for z in(-1,1):e=nrm(T[k+1]-T[k]);o=nrm(np.cross(e,V(.3,.1,1)))*z;dome(f,T[k]+o*.004,nrm(e*.6+o),.012,.0065,tb if z>0 else ta,.6)
    # the cobs, leaning out from the stalk in their husks
    for i in range(1 if st==2 else 2):
        a=v*1.7+i*2.9+.5;y=[.62,0][i] if st==2 else [.72,.98][i];z=(.62 if st==2 else 1.)*(1-.1*i);b=V(0,y,0)+out(a)*R*.7;ax=nrm(out(a)*.5+V(0,1,0));L=.25*z;W=.052*z;sd=nrm(np.cross(ax,out(a)));fr=np.cross(sd,ax)*1.0
        if np.dot(fr,out(a))<0:fr=-fr
        hk,hk2=lin('#6fa83c'),lin('#a9cc62')
        if st==2:
            blob(f,b+ax*L*.55,ax,L*.55,W,hk*.85,8 if q==0 else 5,6 if q<2 else 3,.05,col2=hk2)
        else:
            y0,y1,y2=lin('#ffce2b'),lin('#f0a91a'),lin('#ffe88a')
            blob(f,b+ax*L*.58,ax,L*.56,W*.84,y1,10 if q==0 else 6 if q==1 else 5,6 if q<2 else 4,.05,col2=y0)
            if q==0:                                             # rows of kernels on the side you see
                for r in range(-3,4):
                    for k in range(10):
                        t=.24+.72*k/10;wr=W*.86*math.sin(math.pi*min(1,max(0,(t*.98+.02)))) **.5;an=r*.44;dr=fr*math.cos(an)+sd*math.sin(an);o=b+ax*(L*(.03+1.08*t))+dr*wr*.93;dome(f,o,dr,.0085,.0112*(.75+.25*math.sin(math.pi*t)),y2 if (k+r)%5==0 else y0)
        # husk leaves: folded back when ripe
        for k in range(5 if q==0 else 3 if q==1 else 2):
            an=(k-(2 if q==0 else 1 if q==1 else .5))*(1.05 if q==0 else 1.5)+math.pi;dr=fr*math.cos(an)+sd*math.sin(an);opn=.0 if st==2 else (.55 if abs(an-math.pi)>1.2 else .1)
            leaf(f,spline([b+dr*W*.35-ax*.01,b+ax*L*.42+dr*W*(1.12+opn*.4),b+ax*L*(.98-.12*opn)+dr*W*(.75+opn*2.2),b+ax*L*(1.16-.45*opn)+dr*W*(.3+opn*3.6)],7),W*(1.02 if q==0 else 1.4),hk,hk2,hk*.8,'petal',up=dr,th=.1,fold=-.45,flex=(0,.55),under=hk2)
        for k in range(9 if q==0 else 4 if q==1 else 0):          # silk
            s=a+(k-4)*.16*(1 if q==0 else 2.2);c0,c1=(lin('#dfe6a0'),lin('#ecdca4')) if st==2 else (lin('#e0a04e'),lin('#a85a2c'));B=b+ax*L*1.06;d=nrm(ax*.9+out(s)*.5);l=rnd(.6,.85)*z;S=[B-ax*.03,B+d*.035*l,B+d*.055*l+out(s)*.018*l,B+d*.05*l+out(s)*.034*l-V(0,.045,0)*l,B+d*.045*l+out(s)*.036*l-V(0,.10,0)*l];tube(f,spline(S,5 if q==0 else 3),[.007,.0075,.006,.001],c0,4 if q==0 else 3,(.3,1),col2=c1,cap=False)

# ---------------------------------------------------------------- pumpkin
def pumpkin(st,v,q,m,f):
    g,gt,gs,un=lin('#3d8a36'),lin('#6db143'),lin('#5d9a3c'),lin('#86b566');rb=lin('#b7dc74')
    if st==0:
        tube(m,[V(0,-.02,0),V(0,.05,0),V(.005,.075,0)],[.012,.01],gt,6 if q==0 else 3,cap=False)
        for s in(0,1):leaf(m,arc((0,.07,0),v+s*math.pi,.1,.5,.7,5),.042,gt,GL,GL,'oval',th=.2,flex=(.1,.6))
        if q<2:leaf(m,arc((0,.075,0),v+1.5,.06,1.2,.5,4),.024,gt,GL,GL,'heart',th=.2,flex=(.1,.6),base=.4)
        return
    def big(p,a,h,R):
        S=spline([p,p+V(0,h*.6,0)+out(a)*.02,p+V(0,h,0)+out(a)*.05],4 if q<2 else 2);tube(m,S,[.012*R/.15,.0085*R/.15],gs,5 if q==0 else 3,(0,.3),cap=False)
        fanleaf(m,S[-1],out(a)+V(0,-.35,0),V(0,1,0)+out(a)*.45,R,g,rb,un)
    sp=[0,.55,.9,1.][st]
    # the vine: from its root, round the pumpkin
    c=[V(math.cos(t*3.9+v)*(.12+.17*t),.012+.02*math.sin(t*9),math.sin(t*3.9+v)*(.12+.17*t)) for t in np.linspace(0,sp,7)];c[0][1]=-.02
    vine=spline(c,18 if q==0 else 9 if q==1 else 5);tube(m,vine,[.017,.014,.006],gs*.9,6 if q==0 else 4 if q==1 else 3,0,col2=gt,cap=q==0)
    n=[0,3,5,7][st];
    for i in range(n if q<2 else n-1):
        t=(i+.7)/n;p=vine[int(t*(len(vine)-1))];a=math.atan2(p[0],p[2])+rnd(-.6,.6);big(p,a,[0,.12,.21,.27][st]*rnd(.75,1.25),[0,.115,.175,.205][st]*rnd(.88,1.1))
    if q<2 and st>1:
        for i in range(3 if q==0 else 1):
            t=(i+.4)/3;p=vine[int(t*(len(vine)-1))];a=math.atan2(p[0],p[2])+rnd(-1,1);e=p+out(a)*.05+V(0,.05,0)
            tube(m,[p,p+out(a)*.02+V(0,.03,0)]+spiral(e,out(a+1)+V(0,.5,0),.017,2.5,.075,16 if q==0 else 8),[.0045,.0032,.0012],gt,4 if q==0 else 3,(.1,1),cap=False,col2=GL)
    if st==2:
        for i in range(2):                                          # its flowers
            t=.45+.5*i;p=vine[int(t*(len(vine)-1))];a=v+i*2.5;c=p+V(0,.10,0)+out(a)*.03;tube(m,[p,p+V(0,.05,0),c],.008,gs,5 if q<2 else 3,(0,.2),cap=False);ax=nrm(V(0,1,0)+out(a)*.6);u=nrm(np.cross(ax,V(0,.2,1)));w=np.cross(ax,u)
            for k in range(5 if q<2 else 3):r=u*math.cos(k*TAU/5)+w*math.sin(k*TAU/5);leaf(m,spline([c+r*.008,c+ax*.05+r*.035,c+ax*.065+r*.085],4),.032,lin('#f59b16'),lin('#ffd23a'),lin('#e8860c'),'petal',up=ax,th=.12,flex=(.2,.7))
    if st>=2:
        o,od,oh=(lin('#f0801c'),lin('#b84d0c'),lin('#ffa640')) if st==3 else (lin('#5f9c3d'),lin('#36702a'),lin('#a3c75a'));R=.265 if st==3 else .12;y=.185 if st==3 else .085;ta=v*.7;ax=nrm(V(math.sin(ta)*.16,1,math.cos(ta)*.16));C=V(0,y,0)
        cf=lambda t,a,qq:mix(od,mix(o,oh,max(0,min(1,(t-.35)*1.6))),max(0,min(1,(qq-.80)/.16)))
        blob(f,C,ax,y*1.02,R,o,40 if q==0 else 20 if q==1 else 10,12 if q==0 else 7 if q==1 else 4,0,rib=.17 if q<2 else 0,ribs=10 if q<2 else 0,dip=.42,colf=cf if q<2 else None)
        t0=C+ax*y*.6;st_=spline([t0,t0+ax*y*.5,t0+ax*y*.85+out(ta+.8)*R*.12,t0+ax*y*1.0+out(ta+.8)*R*.34],7 if q==0 else 3);tube(f,st_,[R*.2,R*.105,R*.09,R*.125],lin('#7b8f3c') if st==3 else gs,7 if q==0 else 5 if q==1 else 4,0,col2=lin('#a59a4e') if st==3 else gt)

# ---------------------------------------------------------------- apple tree (stages 0, 1: a young one, the first time it grows; 2: the tree; 'b' blossom, 'g' green, 'r' ripe apples)
def apple_leaf(m,p,a,L,e,g,gt,q,bend=.9):leaf(m,arc(p,a,L,e,bend,3 if q==0 else 2),L*.29,g,gt,mix(gt,GL,.5),'oval',th=.12,fold=.3,flex=(.25,1))
def apple(q):
    bk,bd,bl=lin('#7a5233'),lin('#4e321f'),lin('#a27a50');g,g2,gt=lin('#4d9c38'),lin('#397f33'),lin('#93cc48');P={}
    def twig(m,A,r,n):tube(m,A,r,bk,n,0,col2=bl*.9,cap=False)
    # 0: a sapling
    m=M(q);random.seed(5);S=spline([V(0,-.05,0),V(.02,.2,.01),V(-.01,.42,0),V(.01,.6,.01)],8 if q<2 else 3);twig(m,S,[.02,.008],6 if q==0 else 4)
    for i in range(16 if q==0 else 10 if q==1 else 6):p=S[-1-(i%(6 if q<2 else 2))];apple_leaf(m,p,i*2.4,rnd(.14,.2),rnd(.3,1),g,gt,q)
    P['s0_0_%d'%q]=m
    def canopy(m,cs,dens,L):
        """clumps of leaves: a dark soft ball inside, leaves all over it like shingles"""
        for(c,R) in cs:
            blob(m,c,V(0,1,0),R*.70,R*.74,g2*.78,10 if q==0 else 7 if q==1 else 6,6 if q==0 else 4 if q==1 else 3,.25,col2=g2*.95)
            n=int(dens*R*R*(1 if q==0 else .42 if q==1 else .13));LL=L*(1 if q==0 else 1.5 if q==1 else 2.3)
            for i in range(n):
                y=1-2*(i+.5)/n;a=i*2.39996+rnd(-.2,.2);s=math.sqrt(1-y*y);d=V(math.sin(a)*s,y,math.cos(a)*s);p=c+d*R*rnd(.70,.88)
                if any(np.linalg.norm(p-c2)<R2*.72 for c2,R2 in cs if c2 is not c):continue
                k=max(0,min(1,(y+.6)/1.5));apple_leaf(m,p,a+rnd(-.5,.5),LL*rnd(.85,1.25),.55+y*.75,mix(g2,g,k)*rnd(.9,1.08),mix(g,gt,k)*rnd(.92,1.1),q,rnd(1.7,2.3))
    # 1: a young tree
    m=M(q);random.seed(9);S=spline([V(0,-.08,0),V(.03,.4,.02),V(-.02,.8,0),V(0,1.1,.02)],8 if q<2 else 3);twig(m,S,[.055,.04,.022],8 if q==0 else 5)
    cs=[(V(.0,1.32,0),.34),(V(.24,1.08,.1),.24),(V(-.22,1.12,-.1),.25)]
    for c,R in cs[1:]:twig(m,spline([S[4 if q<2 else 1],(S[4 if q<2 else 1]+c)/2-V(0,.06,0),c],3),[.022,.012],5 if q==0 else 3)
    canopy(m,cs,520,.15);P['s1_0_%d'%q]=m
    # 2: the grown tree
    m=M(q);random.seed(21);n=14 if q==0 else 8 if q==1 else 5
    T=spline([V(0,-.12,0),V(.03,.25,.02),V(.07,.62,.03),V(.0,1.0,-.02),V(-.03,1.3,0)],12 if q==0 else 6 if q==1 else 3);R=[.27,.165,.135,.145,.12];rg=[];N=len(T)
    for i,p in enumerate(T):                                       # the trunk: flared, with ridges of bark
        t=i/(N-1);r=np.interp(t,np.linspace(0,1,5),R);row=[]
        for j in range(n):
            a=TAU*j/n;fl=max(0,1-t*3.2);w=1+.22*fl*math.cos(a*4+.6)+(.05*math.sin(a*7+t*5) if q==0 else 0);c=mix(bd,bl,.5+.5*math.sin(a*(7 if q==0 else 3)+t*5+.8)*.8);row.append((p+V(math.sin(a),0,math.cos(a))*r*w,c*(.8+.25*t),0))
        rg.append(row)
    for i in range(N-1):
        for j in range(n):h=(j+1)%n;m.quad(rg[i][j],rg[i][h],rg[i+1][h],rg[i+1][j])
    if q==0:
        k=V(.0,.66,.165);blob(m,k,V(0,.1,1),.03,.065,bd,8,3);blob(m,k+V(0,0,.02),V(0,.1,1),.02,.038,bd*.45,8,3)      # a knot
        for a in(.7,2.4,4.2,5.5):tube(m,spline([V(0,.13,0)+out(a)*.12,V(0,.05,0)+out(a)*.3,V(0,-.06,0)+out(a+.2)*.46],5),[.075,.05,.015],bk,6,0,col2=bd,cap=False)  # roots
    cs=[(V(0,2.32,0),.66),(V(.68,1.86,.22),.5),(V(-.62,1.92,.30),.52),(V(.12,1.88,-.68),.52),(V(.10,1.78,.70),.44),(V(-.42,2.45,-.35),.42),(V(.45,2.42,-.25),.4)]
    for c,Rr in cs[1:5]:b=T[-1 if q==2 else -3];twig(m,spline([b,b+(c-b)*.45+V(0,.03,0),c],5 if q==0 else 2),[.095,.06,.03],7 if q==0 else 4)
    canopy(m,cs,430 if q==0 else 430,.185);P['s2_0_%d'%q]=m
    # where the fruit hangs: on the outside, low and to the sides mostly
    random.seed(4);H=[]
    for c,Rr in cs:
        for i in range(60):
            y=rnd(-.75,.45);a=rnd(0,TAU);s=math.sqrt(1-y*y);d=V(math.sin(a)*s,y,math.cos(a)*s);p=c+d*Rr*1.02
            if any(np.linalg.norm(p-c2)<R2*1.0 for c2,R2 in cs if c2 is not c) or any(np.linalg.norm(p-h[0])<.25 for h in H):continue
            H.append((p,d))
    random.shuffle(H);H=H[:34]
    fb=M(q)
    for p,d in H:
        for z in range(3 if q==0 else 1):
            o=p+d*.05+V(rnd(-.09,.09),rnd(-.06,.09),rnd(-.09,.09))*(z>0);u=nrm(np.cross(d,V(.1,1,.2)));w=np.cross(d,u);k=.075 if q==0 else .10
            if q<2:
                for i in range(5):r=u*math.cos(i*TAU/5+z)+w*math.sin(i*TAU/5+z);leaf(fb,[o,o+r*k*.55+d*.025,o+r*k+d*.018],k*.36,lin('#f7a9c4'),lin('#fff1f4'),lin('#ffd9e4'),'petal',up=d,th=.12,flex=(.4,.8))
                blob(fb,o+d*.018,d,.014,.018,lin('#ffd23a'),5,2,.5)
            else:blob(fb,o,d,.03,.075,lin('#fde3ea'),5,3,.4)
    P['b_0_%d'%q]=fb
    for nm,sz,c0,c1,c2 in(('g',.055,lin('#7fb03a'),lin('#a9cf55'),lin('#d3e584')),('r',.098,lin('#c81e1e'),lin('#e8352a'),lin('#ffb347'))):
        A=M(q)
        for i,(p,d) in enumerate(H):
            c=p+d*sz*.75-V(0,sz*.7,0);cf=lambda t,a,qq:mix(c0,c1,t) if math.sin(a*2+i)<.72 else mix(c1,c2,.55)
            blob(A,c,V(d[0]*.15,1,d[2]*.15),sz*.94,sz,c0,14 if q==0 else 8 if q==1 else 5,9 if q==0 else 5 if q==1 else 3,.35,dip=.34 if q<2 else 0,shape=(lambda t:.86+.2*t) if q<2 else None,colf=cf)
            if q<2:
                tp=c+V(0,sz*.55,0);tube(A,[tp,tp+V(0,sz*.7,0),tp+V(.01,sz*1.25,.01)],[sz*.075,sz*.1],bd,5 if q==0 else 3,.3,cap=False)
                leaf(A,arc(tp+V(0,sz*.8,0),i*2.1,sz*1.5,.6,.9,4),sz*.42,g,gt,GL,'oval',th=.15,flex=(.4,1))
        P['%s_0_%d'%(nm,q)]=A
    if q<2:                                                       # a windfall for the harvest and one apple on its own
        A=M(q);c=V(0,0,0);blob(A,c,V(0,1,0),.092,.098,lin('#c81e1e'),12,8,0,dip=.34,shape=lambda t:.86+.2*t,colf=lambda t,a,qq:mix(lin('#c81e1e'),lin('#e8352a'),t) if math.sin(a*2)<.72 else lin('#f58a3a'));tube(A,[V(0,.05,0),V(0,.12,0),V(.01,.17,0)],[.007,.01],bd,5,0,cap=False);leaf(A,arc((0,.13,0),1,.15,.6,.9,4),.042,g,gt,GL,'oval',th=.15);P['one_0_%d'%q]=A
    return P

# ---------------------------------------------------------------- the bed of soil: three ridges with clods and pebbles
def soil():
    P={};d0,d1,d2=lin('#463427'),lin('#6d5340'),lin('#8c6e55')
    for v in range(2):
        for q in range(3):
            random.seed(31+v);np.random.seed(3+v);m=M(q);nx,nz=((22,30) if q==0 else (9,18) if q==1 else (4,12));H=.94;ph=[rnd(0,6) for _ in range(6)]
            def hgt(x,z):
                e=min(1,max(0,(1-abs(x)/H)*3.6),max(0,(1-abs(z)/H)*3.8));e=math.sin(e*math.pi/2)**.8
                r=.5+.5*math.cos(z/.6*TAU);r=r**.75;lump=.012*math.sin(x*9+ph[0]+z*3)+.010*math.sin(x*17+ph[1])*math.sin(z*21+ph[2])+.008*math.sin(x*31+z*13+ph[3])
                return -.05+e*(.10+.115*r+(lump if q<2 else 0)),r
            def pt(i,j):
                x,z=-H+2*H*i/nx,-H+2*H*j/nz;y,r=hgt(x,z);s=1-.05*(abs(x)/H)**4*(abs(z)/H)**4*3;n=.5+.5*math.sin(x*13+z*7+ph[4])*math.sin(z*17-x*5+ph[5]);return(V(x*s,y,z*s),mix(d0,mix(d1,d2,.45*n),r**.8),0.)
            G=[[pt(i,j) for j in range(nz+1)] for i in range(nx+1)]
            for i in range(nx):
                for j in range(nz):m.quad(G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j])
            for i in range(26 if q==0 else 9 if q==1 else 0):          # clods and pebbles
                x,z=rnd(-.86,.86),rnd(-.86,.86);y,r=hgt(x,z);s=rnd(.016,.045)*(1 if q==0 else 1.2);c=lin('#9c948a')*rnd(.8,1.1) if i%6==0 else mix(d1,d2,rnd(0,1))
                blob(m,V(x,y+s*.15,z),nrm(V(rnd(-1,1),2,rnd(-1,1))),s*.7,s,c*.82,6 if q==0 else 5,3,0,col2=c)
            P['bed%d_%d'%(v,q)]=m
    return P

from make_crops2 import CROPS2,TREES2
CROPS={'wheat':wheat,'sunflower':sunflower,'carrot':carrot,'corn':corn,'pumpkin':pumpkin,**CROPS2};TREES={'apple':apple,**TREES2}
if __name__=='__main__':
    D=sys.argv[1];only=sys.argv[2].split(',') if len(sys.argv)>2 else list(CROPS)+list(TREES)+['soil'];os.makedirs(D,exist_ok=True)
    for nm in only:
        P={}
        if nm=='soil':P=soil()
        elif nm in TREES:
            for q in range(3):P.update(TREES[nm](q))
        else:
            for st in range(4):
                for v in range(2):
                    for q in range(3):
                        random.seed(st*100+v*7+3);m,f=M(q),M(q);CROPS[nm](st,v*1.9+.4,q,m,f);k='s%d_%d_%d'%(st,v,q);P[k]=m;P['f'+k]=f
        t=save(os.path.join(D,nm+'.glb'),P);print(nm,{k:n for k,n in t.items() if '_1_' not in k or nm=='soil' or nm in TREES},flush=True)
