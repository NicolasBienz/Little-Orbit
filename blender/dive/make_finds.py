"""What you pick up on the bottom of the sea (metres; each stands on y 0, all in one file, a mesh each): weed (a bundle of kelp), shell (a scallop and a whelk), coral, sponge, pearl (in its oyster: mesh pearl is the
pearl by itself), and the loose shells that lie about to be picked up: shA scallop, shB whelk, shC nautilus. /tmp/bl/bin/python make_finds.py -- outfolder [picture folder]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dkit import *;from look import *
from make_feet import scallop,rope
def whelk(g,s=1,a=0xffe6c8,b=0xd2703f,lip=0xffb59a,n=44,m=13):
    """a tall wound shell with knobs on its shoulders, its mouth to +z, lying on nothing yet: point up"""
    P=[];turns=4.2;inv=STACK[-1].inverted()
    for i in range(n+1):
        t=i/n;an=TAU*turns*t;r=.090*(1-t)**1.05*s;y=(.020+.185*t**.92)*s;P.append((Vector((math.sin(an)*r*.72,y,math.cos(an)*r*.72)),(.074*(1-t)**1.0+.004)*s,an))
    rows=[]
    for i,(p,w,an) in enumerate(P):
        o=Vector((math.sin(an),0,math.cos(an)));k=1+.16*max(0,math.sin(an*2.5))**3*(1-i/n);rows.append([p+o*math.cos(TAU*j/m)*w*(1+(k-1)*ss(-.1,.7,math.cos(TAU*j/m))*ss(-.6,.3,math.sin(TAU*j/m)))+Vector((0,1,0))*math.sin(TAU*j/m)*w*1.02 for j in range(m)])
    skin(rows,lambda p,nm:mix(a,b,.85*ss(.55,.85,.5+.5*math.sin(p.y*0+math.atan2(*(lambda q:(q.x,q.z))(inv@p))*6+(inv@p).y*70/s))),g,sharp=75)
    # the open lip and the spout
    p,w,an=P[0];o=Vector((0,0,1));tube([p+Vector((math.cos(TAU*i/14)*w*1.08,math.sin(TAU*i/14)*w*1.30-.010*s,.030*s*math.cos(TAU*i/14)+.012*s)) for i in range(14)],.011*s,lip,g,7,1,closed=True)
    skin([[p+Vector((math.cos(TAU*i/14)*w*k,math.sin(TAU*i/14)*w*1.2*k-.010*s,z*s)) for i in range(14)] for k,z in((1.0,.012),(.72,-.012),(.25,-.022))],lambda p,nm:mix(lip,0x8f3f33,.55),g,caps=(False,True),sharp=180)
def nautilus(g,s=1,a=0xfff0dc,b=0xc7633a,n=44,m=10):
    """a flat coil, standing on its edge, its mouth to +z"""
    rows=[]
    for i in range(n+1):
        t=i/n;an=TAU*1.55*t;k=math.exp(-1.35*t*1.55);R=.105*k*s;w=.070*k*s;c=Vector((0,.112*s+math.sin(-an)*R,math.cos(an)*R));o=Vector((0,math.sin(-an),math.cos(an)))
        rows.append([c+o*math.cos(TAU*j/m)*w+Vector((1,0,0))*math.sin(TAU*j/m)*w*.92 for j in range(m)])
    inv=STACK[-1].inverted()
    def col(p,nm):
        q=inv@p;return mix(a,b,.9*ss(.50,.72,.5+.5*math.sin(math.atan2(q.y-.112*s,q.z)*13+abs(q.x)*30/s))*ss(.030*s,.075*s,math.hypot(q.y-.112*s,q.z)))
    skin(rows,col,g,sharp=80,caps=(False,True))
    p=Vector((0,.112*s,.105*s));w=.070*s
    tube([p+Vector((math.sin(TAU*i/14)*w*.96,0,math.cos(TAU*i/14)*w*1.04)) for i in range(14)],.0085*s,0xffd9b0,g,6,1,closed=True);skin([[p+Vector((math.sin(TAU*i/14)*w*.92*k,-z*s,math.cos(TAU*i/14)*w*k)) for i in range(14)] for k,z in((1,.0),(.7,.020),(.2,.030))][::1],lambda p,nm:mix(0xe9a07a,0x7a3426,.6),g,caps=(False,True),sharp=180)
def weed(g='weed'):
    rnd=random.Random(5);C=(0x3f8f34,0x6fb53a,0x4fa03a,0x8cc545)
    for k in range(8):
        a=(k-3.5)*.30+rnd.uniform(-.06,.06);h=.36+.13*math.cos((k-3.5)*.42)+rnd.uniform(-.02,.03);z=(k%3-1)*.030;b=rnd.uniform(-.05,.05)
        P=[Vector((math.sin(a)*(.016+h*t*(.55+.45*t))+.016*math.sin(t*7+k*2),.085+h*t*math.cos(a*.72),z+b*t*t+.022*math.sin(t*6+k))) for t in[i/9 for i in range(10)]]
        P=[Vector((P[0].x*.6,.020,z*.5))]+P;c=C[k%4]
        band(P,.066,.0075,(lambda c:lambda p,n:mix(mix(c,0x1f5a2a,.45*ss(.20,.05,p.y)),0xd4ea6a,.42*ss(.30,.52,p.y)))(c),g,lambda p,k=k:(.35*math.sin(k*2.4),.15,1),closed=False,step=1,wf=lambda u:(.52+.48*math.sin(PI*min(1,u*1.15+.05)))*(1+.16*math.sin(u*30))*(1-ss(.86,1,u)*.75))
        if k%2:                                  # air bladders on little stalks
            for t in(.45,.72):
                q=P[1+int(t*9)];s=1 if k%4==1 else -1
                with at(q+Vector((s*.046,.010,.010))):ball(.0165,mix(c,0xe9f08a,.45),g,(1,1.25,1),10,7)
    rope([Vector((math.sin(TAU*i/14)*.052,.070,math.cos(TAU*i/14)*.043)) for i in range(14)],.0125,0xf0dca8,g,3,closed=True,n=5);rope([Vector((math.sin(TAU*i/14)*.050,.094,math.cos(TAU*i/14)*.041)) for i in range(14)],.0125,0xf0dca8,g,3,closed=True,n=5)
    with at((.018,.082,.050)):ball(.021,0xe2c88a,g,(1.1,.9,.8),10,7)
    tube([(.018,.080,.056),(.048,.062,.076),(.062,.026,.080)],.0085,0xf0dca8,g,6,4);tube([(.014,.078,.056),(-.012,.052,.078),(-.018,.014,.080)],.0085,0xf0dca8,g,6,4)
def shell(g='shell'):
    with at((-.055,.130,-.050),(PI/2-.22,.18,PI+.10)):scallop(.150,0xffd8c4,0xf0745e,g,11,40)
    with at((.115,.052,.075),(.35,.5,-1.18)):whelk(g,.92)
def coral(g='coral'):
    rnd=random.Random(12);A,B,T=0xf2557c,0xc92f62,0xffc9d2
    def br(p,d,r,l,k):
        P=[p]
        for i in range(3):
            d=(d+Vector((rnd.uniform(-.28,.28),rnd.uniform(-.05,.25),rnd.uniform(-.28,.28)))).normalized();P.append(P[-1]+d*l/3)
        e=P[-1];tube(P,lambda t:r*(1-.26*t),lambda q,n,b=k:mix(mix(B,A,ss(.02,.20,q.y)),T,ss(.25,.0,(q-e).length/l*1.05)*(1 if b==0 else 0)),g,7,1,caps=True)
        with at(e):ball(r*.80,T if k==0 else A,g,(1,1,1),7,5)
        if k:
            a0=rnd.uniform(0,TAU)
            for j in range(3 if k>1 else 2):
                a=a0+TAU*j/(3 if k>1 else 2)+rnd.uniform(-.3,.3);u=d.orthogonal().normalized();v=d.cross(u);br(P[-1]-d*r*.4,(d*.72+(u*math.cos(a)+v*math.sin(a))*.78+Vector((0,.25,0))).normalized(),r*.76,l*.80,k-1)
    for x,z,dx,dz in((-.030,0,-.50,.1),(.034,.012,.48,.14),(.0,-.022,.02,-.38)):br(Vector((x,.030,z)),Vector((dx,1,dz)).normalized(),.0290,.135,2)
    with at((0,.022,0)):ball(.085,0xcdb694,g,(1.12,.52,.95),14,9,fn=lambda v:1+.10*math.sin(v.x*7+1)*math.sin(v.z*8)+.05*math.sin(v.y*13))
    # polyps: pale dots on the thick parts
def sponge(g='sponge'):
    n=30;D=[Vector((math.cos(i*2.39996)*math.sqrt(1-(1-2*(i+.5)/n)**2),1-2*(i+.5)/n,math.sin(i*2.39996)*math.sqrt(1-(1-2*(i+.5)/n)**2))) for i in range(n)];rnd=random.Random(3);W=[rnd.uniform(.17,.31) for _ in D]
    def dip(v):
        v=v.normalized();k=0
        for d,w in zip(D,W):k=max(k,1-ss(w*.50,w,math.acos(max(-1,min(1,v.dot(d))))))
        return k
    with at((0,.135,0)):
        ball(.150,lambda p,nm:mix(mix(0xffd23c,0xe89a1e,ss(.12,.02,p.y)*.6),0x9c4f12,dip(p-Vector((0,.135,0)))*.92),g,(1.16,.88,.96),40,26,fn=lambda v:(1+.07*math.sin(v.x*3+1)*math.sin(v.z*4)+.05*math.sin(v.y*6+v.x*3))*(1-.23*dip(v)))
    with at((.120,.060,.075)):ball(.062,lambda p,nm:mix(0xffd23c,0xe89a1e,.35),g,(1,.85,.95),12,8,fn=lambda v:1+.06*math.sin(v.x*7)*math.sin(v.y*8+v.z*6))
def pearl(g='pearl'):
    ball(.062,lambda p,n:mix(mix(0xfffaf2,0xe7d3ea,ss(.3,-.8,n.y)),0xcfe6f2,ss(.35,1,abs(n.x))*.55),g,seg=22,ring=15)
def oyster(g='oyster'):
    # two bowls, hinged behind; the pearl sits at (0,.075,.02)
    def bowl(s,tilt):
        with at((0,.045,-.105),(tilt,0,0)):
            n=30;rows=[];inn=[]
            for k in range(7):
                t=k/6;row=[]
                for i in range(n):
                    a=TAU*i/n;w=1+.055*math.sin(a*9)*t+.03*math.sin(a*4+1)*t;row.append(Vector((math.sin(a)*.150*t*w,-s*.066*(1-t**2.2)+s*.008*math.sin(a*9)*t,.105+math.cos(a)*.122*t*w)))
                rows.append(row)
            rows=rows[1:];skin(rows if s>0 else [r[::-1] for r in rows],lambda p,nm:mix(0x9aa3b8,0x5d6682,.5+.5*math.sin((p-Vector((0,.045,0))).length*90)),g,caps=(True,False),sharp=180)
            r2=[[Vector((p.x*.93,p.y*.80+s*.004,.105+(p.z-.105)*.93)) for p in r] for r in rows];skin([r[::-1] for r in r2] if s>0 else r2,lambda p,nm:mix(0xfff2ea,0xe9c2d8,.5+.5*math.sin(p.x*22+p.z*14)),g,caps=(True,False),sharp=180)
            tube([(a+b)/2 for a,b in zip(rows[-1],r2[-1])],.0085,0xd9cfd8,g,6,1,closed=True)
    bowl(1,.10);bowl(-1,-1.02)
def loose():
    with at((0,.004,.01),(.10,0,0)):scallop(.105,0xffe2cc,0xf08a6c,'shA',9,30)
    with at((0,.060,-.05),(1.28,0,0)):whelk('shB',.86,n=30,m=10)
    with at((0,.045,0),(0,0,1.18)),at((0,-.09,0)):nautilus('shC',.90,n=34,m=9)
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];reset();weed();shell();coral();sponge();pearl();oyster();loose();O=finish(aok=.45,aod=.05,noao=('pearl',),rays=20,cross=False)
    for o in O:print(o.name,sum(len(p.vertices)-2 for p in o.data.polygons))
    export(f'{a[0]}/finds.glb',O);print('finds',tris(O),'triangles')
    if len(a)>1 and a[1]!='-':
        for i,o in enumerate(O):look([o],f'{a[1]}/f_{o.name}.jpg',views=[(.35,.35),(-.9,.15)],size=330,ink=.0045)
