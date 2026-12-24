"""What he wears on his feet in the sea: kelp flippers, racing flippers, lead boots. Meshes are named <finish>_<R|L> (m matt, s metal; right/left shoe).
/tmp/bl/bin/python make_feet.py -- outfolder [picture folder] [name]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dkit import *;import fit;from fit import *;from look import *
CX=(-.022,.008)   # how far the middle of each shoe is from its ankle, sideways
class shoe(at):
    """work in a shoe's own frame: x to its side (mirrored for his left, so + is always the outside), y up, z to the toe"""
    def __init__(s,i):
        s.i=i;f=shoeframe(i)@Matrix.Translation((CX[i],0,0));s.f=f
        # + = the outer side of each foot
        sg=1 if (f.to_3x3()@Vector((1,0,0))).x*(-1 if i==0 else 1)>0 else -1
        s.sg=sg;s.m=f@Matrix.Diagonal((sg,1,1,1));s.inv=s.m.inverted()
    def ray(s,p,d,off=0,reach=.5):
        """a point on the shoe, seen from p along d (own frame), and its normal"""
        P=s.m@Vector(p);Q=(s.m.to_3x3()@Vector(d)).normalized();h=SHOE[s.i].ray_cast(P,Q,reach)
        if h[0] is None:return None,None
        n=(s.inv.to_3x3()@h[1]).normalized();return s.inv@h[0]+n*off,n
    def hoop(s,z,a0,a1,n,off=0,cy=.055,tilt=0):
        """points over the shoe across it at z, from angle a0 to a1 (0 = straight up, + to the outside)"""
        P=[]
        for i in range(n):
            a=a0+(a1-a0)*i/(n-1);d=Vector((math.sin(a),math.cos(a),0));zz=z+tilt*math.sin(a);p,q=s.ray(Vector((0,cy,zz))+d*.3,-d,off)
            P.append(p if p is not None else Vector((0,cy,zz))+d*.1)
        return P
    def girdle(s,y,a0,a1,n,off=0,cz=.03,rise=None):
        """points round the shoe at height y, from angle a0 to a1 (0 = the toe, pi = the heel, + by the outside)"""
        P=[]
        for i in range(n):
            a=a0+(a1-a0)*i/(n-1);d=Vector((math.sin(a),0,math.cos(a)));yy=y+(rise(a) if rise else 0);p,q=s.ray(Vector((0,yy,cz))+d*.4,-d,off);P.append(p if p is not None else Vector((0,yy,cz))+d*.1)
        return P
    def shell(s,col,grp,off=.008,keep=lambda p:True,sharp=60,k=.42):
        """a second skin over part of the shoe: its own triangles pushed out"""
        ids=set();T=[]
        for t in D['T']:
            if all(PT[i]==s.i+1 for i in t) and all(keep(s.inv@V[i]) for i in t):T.append(t);ids.update(t)
        ids=sorted(ids);mp={j:k for k,j in enumerate(ids)};N3=s.inv.to_3x3()
        nn={j:(N3@Vector(D['V'][j][5:8])).normalized() for j in ids};fl=-1 if s.inv.determinant()<0 else 1   # the mirrored shoe: mesh() turns every face round, these are already right
        return mesh([s.inv@V[j]+nn[j]*off for j in ids],[[mp[i] for i in t][::fl] for t in T],col,grp,sharp,(thin(k),),recalc=False)
def scallop(r,c1,c2,grp,n=9,seg=36):
    """a scallop shell lying on y=0, hinge at -z, ribs fanning out to +z"""
    rows=[];R=7
    for j in range(R+1):
        t=j/R;row=[]
        for i in range(seg):
            a=TAU*i/seg;f=.5+.5*math.cos(a);rr=r*(1+.035*math.cos(a*n)*ss(.2,.9,f+.1));x=math.sin(a)*rr*(1-.10*(1-f));z=math.cos(a)*rr*.94
            d=1-t;q=Vector((x*d,0,(z+r*.80)*d-r*.80));u=math.sqrt(max(0,1-d*d));ang=math.atan2(q.x,q.z+r*.86);rib=math.cos(ang*n*1.55)
            q.y=r*.36*u*(.86+.14*(1-d))+r*.035*rib*ss(0,.35,d)*ss(1.02,.7,d*.9);row.append(q)
        rows.append(row)
    def col(p,nm):
        q=STACK[-1].inverted()@p;ang=math.atan2(q.x,q.z+r*.86);l=math.hypot(q.x,q.z+r*.8)/(r*1.75);return mix(mix(c1,c2,ss(-.2,.6,math.cos(ang*n*1.55))),mix(c1,0xffffff,.4),ss(.5,.62,abs(((l*3.2)%1)-.5)+.16)*.45)
    rows=rows[:-1]+[[Vector((0,rows[-1][0].y,-r*.80))+(p-Vector((0,rows[-1][0].y,-r*.80)))*.02 for p in rows[-1]]]
    skin(rows,col,grp,sharp=70)
    for s in(-1,1):
        with at((s*r*.24,r*.06,-r*.86),(0,s*.35,0)):rbox(r*.42,r*.15,r*.26,c1,grp,r*.05,2)
def rope(P,r,col,grp,step=6,closed=False,tw=26,n=6):
    """a twisted rope: a tube with a spiral of dark in it"""
    Q=spline(P,step,closed);L=sum((b-a).length for a,b in zip(Q,Q[1:]));c2=mix(col,0x6a4a24,.55);tube(P,r,col,grp,n,step,closed)
    o=GROUPS[grp][-1];me=o.data;inv=STACK[-1].inverted();T,N=frames(Q,closed);k=max(1,int(L/(r*3.2)))
    def f(p,nm):
        q=inv@p;j=min(range(len(Q)),key=lambda i:(Q[i]-q).length_squared);d=q-Q[j];b=T[j].cross(N[j]);a=math.atan2(d.dot(b),d.dot(N[j]));u=j/len(Q)*k;return mix(col,c2,ss(.55,.95,math.cos(a-u*TAU)*.5+.5))
    paint(o,f)
# ---------------------------------------------------------------- kelp flippers
def flippers():
    G1,G2,G3=0x3f7d2c,0x8cbf3a,0xc9e06a;RP=0xe8cf94
    for i in(0,1):
        g='m_'+'RL'[i]
        with shoe(i) as _:pass
        s=shoe(i)
        with s:
            z0,z1=.075,.545
            def half(t):return .078+.060*ss(.0,.62,t)-.020*ss(.62,.86,t)
            def yy(z):t=(z-z0)/(z1-z0);return .016+.055*max(0,t-.25)**1.6
            # three leaves laid side by side, the middle one longest
            def leaf(x0,x1,za,zb,w,lift,ph,c1,c2):
                nx,nz=6,17;top=[];bot=[]
                for j in range(nz+1):
                    t=j/nz;z=za+(zb-za)*t;hw=w*(.62+.38*ss(0,.45,t))*math.sqrt(max(.0009,1-ss(.62,1.0,t)**2*.985));cx=x0+(x1-x0)*t;ra=[];rb=[]
                    for k in range(nx+1):
                        u=k/nx*2-1;x=cx+u*hw*(1+.05*math.sin(t*27+ph)*abs(u));y=yy(z)+lift+.010*(1-u*u)+.0075*math.sin(t*24+ph+(1 if u>0 else 0)*1.7)*abs(u)**2*ss(.1,.4,t);ra.append(Vector((x,y+.0045*(1-u**4)+.001,z)));rb.append(Vector((x,y-.0045*(1-u**4)-.001,z)))
                    top.append(ra);bot.append(rb)
                rows=[a+b[::-1] for a,b in zip(top,bot)]
                inv=STACK[-1].inverted()
                def col(p,n):
                    q=inv@p;t=(q.z-za)/(zb-za);cx=x0+(x1-x0)*t;hw=max(.004,w*(.62+.38*ss(0,.45,t)));u=(q.x-cx)/hw;v=abs(((t*9-abs(u)*1.5)%1)-.5);c=mix(c1,c2,ss(.35,1,abs(u))*.75+.25*ss(.2,1,t));return mix(c,G3,ss(.40,.48,v)*.55*ss(1.0,.7,abs(u)))
                skin(rows,col,g,sharp=70)
                # its rib
                tube([(x0+(x1-x0)*t,yy(za+(zb-za)*t)+lift+.0115,za+(zb-za)*t) for t in(.02,.25,.5,.75,.96)],lambda t:.0075*(1-.72*t),G3,g,5,2)
            leaf(.034,.106,z0+.01,z1-.075,.056,-.004,1.2,G1,G2);leaf(-.034,-.092,z0+.01,z1-.095,.054,-.004,3.1,G1,G2);leaf(0,.006,z0,z1,.062,.007,.3,mix(G1,G2,.25),mix(G2,G3,.35))
            # bound to the shoe: three crossing bands of weed and a rope round the heel
            for z,ti,w,c in((.150,.020,.040,0x4f8f30),(.112,-.022,.040,0x6aa636),(.070,.015,.036,0x4f8f30)):
                P=s.hoop(z,-1.95,1.95,14,.0035,.045,ti);inv=STACK[-1].inverted()
                band([Vector((p.x,max(.004,p.y),p.z)) for p in P],w,.0085,(lambda c:lambda p,n:mix(c,G3,.35*ss(.0,.8,math.sin((inv@p).x*170)*.5+.5)))(c),g,lambda p:(p-Vector((0,.045,p.z))),closed=False,step=2)
            H=s.girdle(.066,1.05,TAU-1.05,12,.010,rise=lambda a:.028*ss(1.0,3.0,min(a,TAU-a)));rope(H,.0098,RP,g,4)
            H=s.girdle(.045,1.05,TAU-1.05,12,.010,rise=lambda a:.020*ss(1.0,3.0,min(a,TAU-a)));rope(H,.0082,RP,g,4)
            for sd in(-1,1):
                p=H[0] if sd>0 else H[-1]
                with at(p+Vector((sd*.004,.012,.004))):ball(.0185,RP,g,(1,1.05,1.05),9,6);
                with at(p+Vector((sd*.006,-.010,-.012)),(.5,0,sd*.3)):tube([(0,0,0),(sd*.006,-.012,-.008),(sd*.004,-.020,-.022)],.006,RP,g,6,3)
            # a shell to hold it all together
            p,n=s.ray((0,.3,.108),(0,-1,0),.010)
            with at(m=aim(p,n,(0,0,1))),at((0,0,0),(0,PI,0)):scallop(.036,0xffb9a0,0xf0745e,g)
# ---------------------------------------------------------------- racing flippers
def racers():
    K,K2,A,B,W=0x22242e,0x3a3e4c,0xff5a1f,0xffc21f,0xfff4dc
    for i in(0,1):
        g='m_'+'RL'[i];gs='s_'+'RL'[i];s=shoe(i)
        with s:
            s.shell(K,g,.0085,lambda p:p.z>.052 or(p.y<.036 and p.z>-.02),sharp=70)
            z0,z1=.10,.66;half=lambda t:.088+.050*ss(.05,.8,t)-.016*ss(.93,1.02,t)
            yy=lambda z:.018+.10*max(0,(z-.24)/.42)**1.7
            nx,nz=14,20;rows=[]
            def zend(u):return z1-.112*math.exp(-(u/.26)**2)-.020*abs(u)**4
            for j in range(nz+1):
                t=j/nz;ra=[];rb=[]
                for k in range(nx+1):
                    u=k/nx*2-1;z=z0+(zend(u)-z0)*t;tt=(z-z0)/(z1-z0);x=u*half(tt);y=yy(z)+.0055*math.cos(u*PI*3)*ss(.1,.3,tt);th=.0052*(1-.45*tt);ra.append(Vector((x,y+th,z)));rb.append(Vector((x,y-th,z)))
                rows.append(ra+rb[::-1])
            inv=STACK[-1].inverted()
            def col(p,n):
                q=inv@p;t=(q.z-z0)/(z1-z0);u=q.x/half(max(0,min(1,t)));c=mix(A,B,ss(.45,1.0,t+.10*math.cos(u*PI*3)));st=ss(.045,.03,abs(((t-.62)%.11)-.055)) if .62<t<.92 and abs(u)<.80 else 0;return c
            skin(rows,col,g,sharp=60)
            # chevrons painted on it
            for k,zc in enumerate((.36,.42,.48)):
                for sd in(-1,1):
                    P=[]
                    for x in(.004,.018,.032,.046,.060,.074,.088):
                        z=zc-x*.62+.03;P.append((sd*x,yy(z)+.0055*math.cos(x/half((z-z0)/(z1-z0))*PI*3)+.0046,z))
                    band(P,.017,.0030,W,g,(0,1,0),closed=False,step=1)
            # the rails down both sides and two ribs between, thick at the foot
            for sd,x0,x1,r0,le in((-1,.088,.137,.0165,1),(1,.088,.137,.0165,1),(-1,.030,.046,.0105,.80),(1,.030,.046,.0105,.80)):
                P=[];n=9
                for k in range(n):
                    t=.0+le*.965*k/(n-1);z=z0+(z1-z0)*t-.012*(le==1);x=x0+(x1-x0)*ss(.05,.8,t);P.append((sd*x,yy(z)+.004,z))
                tube(P,(lambda r0:lambda t:r0*(1-.66*t))(r0),K,g,7,2)
            # the foot: a rubber lip round the opening, ribs over the instep, a toe bumper
            tube(s.hoop(.056,-1.75,1.75,15,.010,.045),.0095,K2,g,7,1)
            for z in(.092,.118,.144):band(s.hoop(z,-1.15,1.15,13,.0075,.045),.010,.006,K2,g,lambda p:(p-Vector((0,.045,p.z))),closed=False,step=1)
            p,n=s.ray((0,.3,.185),(0,-1,0),.0085)
            with at(m=face(p,n,(0,0,-1))):
                plate(rrect(.076,.036,.013),.009,B,g,.003)
                with at((0,0,.0045)):
                    for q in(-.020,-.002,.016):plate([(q-.008,-.011),(q,-.011),(q+.010,.011),(q+.002,.011)],.004,K,g,.001,1)
            # the strap behind the heel with steel buckles
            P=s.girdle(.064,1.18,TAU-1.18,17,.0075,rise=lambda a:.026*ss(1.1,3.0,min(a,TAU-a)));band(P,.026,.0085,K2,g,lambda p:Vector((p.x,0,p.z-.03)),closed=False,step=1)
            m=len(P)//2
            with at(P[m]+Vector((0,.004,-.014)),(PI/2-.25,0,0)):torus(.0155,.0048,B,g,16,7,sc=(1,1.35))
            for q,r in((P[0],P[1]),(P[-1],P[-2])):
                d=(r-q).normalized();nn=Vector((q.x,0,q.z-.03)).normalized();fr=aim(q+d*.012+nn*.010,nn,(0,1,0))
                with at(m=fr):
                    rbox(.040,.008,.036,0xc9d3dc,gs,.004,2)
                    with at((0,.006,0)):rbox(.024,.006,.018,0x7c8894,gs,.002,1)
                    with at((0,.009,.004)):cyl(.0045,.006,0xe9eff4,gs,10,.0015)
# ---------------------------------------------------------------- lead boots
def boots():
    L,L2,BR,BR2,PB,PB2,K=0x8a5530,0x6b3f22,0xf0b440,0xb87c1e,0x8b95a3,0x6d7684,0x2a2020
    for i in(0,1):
        g='m_'+'RL'[i];gs='s_'+'RL'[i];s=shoe(i)
        with s:
            # leather over the whole shoe
            inv=STACK[-1].inverted();s.shell(lambda p,n:mix(L,L2,ss(.10,.02,(inv@p).y)*.7+.25*ss(.3,.9,math.sin((inv@p).x*90+(inv@p).z*60)*math.sin((inv@p).z*110))),g,.013,lambda p:p.y>.012,sharp=80)
            # the sole: a slab of lead cut like the shoe, with a step
            def outl(o,n=30):
                P=[]
                for k in range(n):
                    a=TAU*k/n;d=Vector((math.sin(a),0,math.cos(a)));p,_q=s.ray(Vector((0,.022,.065))+d*.4,-d,o);P.append(Vector((p.x,0,p.z)))
                return P
            for o,y0,y1,c in((.030,.000,.030,PB2),(.022,.030,.052,PB)):
                P=outl(o);m=lambda e,y:[Vector((q.x-(q.x)*e/.1,y,q.z-(q.z-.065)*e/.14)) for q in P]
                skin([m(.006,y0),m(0,y0+.006),m(0,y1-.007),m(.007,y1)],(lambda c:lambda p,n:mix(c,0xb9c3cf,.35*ss(.4,.9,math.sin((inv@p).z*83+(inv@p).x*41)*math.sin((inv@p).x*77))))(c),gs,sharp=45)
            for k in range(14):
                a=TAU*(k+.5)/14;d=Vector((math.sin(a),0,math.cos(a)));p,_q=s.ray(Vector((0,.022,.065))+d*.4,-d,.0305);stud(Vector((p.x,.016,p.z)),d,.0078,BR,gs)
            # brass over the toe
            s.shell(BR,gs,.019,lambda p:p.z>.150 and p.y>.030,sharp=80)
            P=s.hoop(.152,-1.62,1.62,17,.019,.045);tube(P,.0072,BR2,gs,7,1)
            for k in range(7):
                p,n=s.ray((0,.045,.170),(math.sin(-1.2+.4*k)*-1,-math.cos(-1.2+.4*k),0),.019) if 0 else s.ray(Vector((0,.045,.172))+Vector((math.sin(-1.2+.4*k),math.cos(-1.2+.4*k),0))*.3,-Vector((math.sin(-1.2+.4*k),math.cos(-1.2+.4*k),0)),.0195)
                stud(p,n,.0068,0xffd982,gs,7)
            # a shine on the cap
            P=[];
            for k in range(7):
                a=-.95+.16*k;d=Vector((math.sin(a),math.cos(a),0));p,n=s.ray(Vector((0,.045,.194))+d*.3,-d,.0205);P.append(p)
            shine(P,.012,0xfff6d8,gs,.0016,lambda p:p-Vector((0,.045,.17)))
            # straps with buckles
            for z,ti in((.108,.0),(.062,.004)):
                P=s.hoop(z,-1.75,1.75,17,.0135,.045,ti);band(P,.026,.009,L2,g,lambda p:(p-Vector((0,.045,p.z))),closed=False,step=1)
                a=.62;d=Vector((math.sin(a),math.cos(a),0));p,n=s.ray(Vector((0,.045,z))+d*.3,-d,.0235)
                with at(m=aim(p,n,(0,0,1))):
                    with at((0,.001,0)):torus(.0150,.0042,BR,gs,4,6,sc=(1.05,1.05)) if 0 else None
                    for x in(-.017,.017):
                        with at((x,.003,0)):rbox(.006,.007,.040,BR,gs,.002,1)
                    for zz in(-.017,.017):
                        with at((0,.003,zz)):rbox(.040,.007,.006,BR,gs,.002,1)
                    with at((0,.006,0)):rbox(.030,.004,.0045,0xffd982,gs,.001,1)
            # the ankle: a rolled leather cuff, laced in front, a loop behind
            lx,lz=-CX[i]*s.sg,0
            with at((lx,0,lz)):
                lathe([(.058,.128),(.064,.138),(.063,.158),(.066,.176),(.0,.176)][:4],lambda p,n:mix(L,L2,ss(.17,.13,p.y)),g,18,close=False)
                with at((0,.178,0)):torus(.0600,.0125,L2,g,20,7)
                for k,y in enumerate((.142,.154,.166)):
                    tube([(-.016,y,.0615),(0,y+.004,.0690),(.016,y+.006,.0615)],.0032,0xf3e6c8,g,5,2);tube([(.016,y,.0615),(0,y+.004,.0675),(-.016,y+.006,.0615)],.0032,0xf3e6c8,g,5,2)
                tube([(-.009,.160,-.064),(-.010,.195,-.078),(.010,.195,-.078),(.009,.160,-.064)],.0055,L2,g,6,5)
THINGS={'flippers':flippers,'racers':racers,'boots':boots}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];which=a[2:] or list(THINGS)
    for k in which:
        reset();THINGS[k]();O=finish(aok=.45,aod=.05);print(k,tris(O),'triangles');export(f'{a[0]}/{k}.glb',O)
        if len(a)>1 and a[1]!='-':
            L=little();look(O+[L],f'{a[1]}/{k}.jpg',views=[(-.5,.35),(.5,.35),(PI*.8,.35),(0,.9)],size=560,center=(0,.10,.12),rad=.42,ink=.0035)
