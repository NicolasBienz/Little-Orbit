"""The bark, painted like a background artist would: ink in the valleys between the ridges, thin strokes that swell and run out, curls and rings round the
knots, warm light on the ridges, plum shade in the hollows, moss where it's damp. Everything is worked out from the place on the tree, so there are no seams."""
import math
import numpy as np
from sdf import *
from extras import CELL,SIZE,TOP
def hx(h):return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
INK=hx('#24130d');DEEP=hx('#4a2a1e');SHADE=hx('#6e4229');BASE=hx('#94603a');WARM=hx('#ad7747');LIGHT=hx('#cc9a62');PLUM=hx('#4b2c33');WOOD=hx('#e2b77a');WOOD2=hx('#b98248');MOSS=hx('#83a63f');MOSSD=hx('#4f7430');MOSSL=hx('#a9c45c')
def mix(a,b,t):t=np.asarray(t)[...,None];return a*(1-t)+b*t
def cells(P):
    """round cells about 1 across: how far each point is from the middle of its own, and from the border to the next one"""
    i=np.floor(P).astype(int);a=np.full(len(P),9.);b=np.full(len(P),9.);h=lambda q,k:np.modf(np.abs(np.sin((q*np.array([12.9898,78.233,37.719])).sum(1)+k*4.17)*43758.5453))[0]
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                q=i+np.array([dx,dy,dz]);c=q+.5+(np.stack([h(q,1),h(q,2),h(q,3)],1)-.5)*.8;d=np.linalg.norm(P-c,axis=1);n=d<a;b=np.where(n,a,np.minimum(b,d));a=np.where(n,d,a)
    return a,b-a
def line(d,w,aa):return np.clip((w-d)/aa+.5,0,1)
def seg(X,Y,pts,ws,aa):
    """how much ink a stroke through pts (x,y) with widths ws leaves at the points X,Y"""
    o=np.zeros(X.shape);n=len(pts)
    for i in range(n-1):
        ax,ay=pts[i];bx,by=pts[i+1];dx,dy=bx-ax,by-ay;t=np.clip(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy+1e-12),0,1);d=np.hypot(X-ax-dx*t,Y-ay-dy*t);o=np.maximum(o,line(d,ws[i]*(1-t)+ws[i+1]*t,aa))
    return o
def limbpat(l,th,al,r,P,aa,big):
    """ink, dark, light (0..1 each) of the bark at angle th, al metres along the limb; big: 1 trunk .. .4 thin limb"""
    n=l.ridges[0];ph=l.phase(th,al);sp=TAU*np.interp(al,l.S,l.r)/n;i=np.round(ph);fr=ph-i;d=np.abs(fr)*sp
    # the valleys: ink that swells and thins, now and then lifted off the paper
    w=(.0042+.0098*noise1(al*2.6+i*17.3,1))*(.45+.55*big);gap=np.clip((noise1(al*1.9+i*7.7,2)-.20)*5,0,1);ink=line(d,w*gap,aa)*(gap>0);dark=np.exp(-(d/(sp*.20))**2)*.85
    # strokes between them, bent a little, two or three to a ridge
    k=3 if n>=5 else 4;p2=ph*k+.55*(noise(P*3.1)-.5)*2;j=np.round(p2);f2=np.abs(p2-j)*sp/k;on=np.mod(j,k)!=0;g=np.clip((noise1(al*3.7+j*9.13,3)-.50)*4.2,0,1);w2=(.0068*g)*(.5+.5*big);ink=np.maximum(ink,line(f2,w2,aa)*on*(g>.02)*.92)
    # light strokes on the ridges
    p3=ph*2+.5+.22+.4*(noise(P*2.3+9)-.5);q=np.round(p3);f3=np.abs(p3-q)*sp/2;on3=np.mod(q,2)!=1;g3=np.clip((noise1(al*2.9+q*5.31,5)-.40)*3,0,1);light=line(f3,.0105*g3*(.5+.5*big),aa*2)*(g3>.02)*(.6+.4*on3);ridge=np.clip(1-np.abs(np.abs(fr)-.5)*4,0,1)
    return ink,dark,light,ridge
def knots(l,th,al,aa,ink,dark,light,cut):
    """rings and curls: the strokes wind into a spiral"""
    R=np.interp(al,l.S,l.r)
    for a,x,sz,kd in l.knots:
        X=wrap(th-a)*R;Y=(al-x)/1.2;q=np.hypot(X,Y);near=q<sz*1.6
        if not near.any():continue
        fi=np.arctan2(Y,X)/TAU;s=1 if (a*7+x*13)%2<1 else -1;wob=.05*np.sin(fi*TAU*3+x*9);qq=q/sz*(1+wob);out=sstep(1.22,1.02,qq);keep=1-out
        if kd=='k':
            v=qq*2.35+s*fi+.25;d=np.abs(v-np.round(v))/2.35*sz;sp=line(d,.0045+.004*np.clip(1-qq,0,1),aa)*(qq<1.02);rim=line(np.abs(qq-1.07)*sz,.0085+.004*np.sin(fi*TAU+1),aa);hole=sstep(.36,.22,qq)
            ink[:]=ink*keep+np.maximum(np.maximum(sp*.9,rim),hole)*out;dark[:]=dark*keep+out*(.25+.5*sstep(.5,.0,qq)+.35*np.clip(-Y/sz,0,1));light[:]=light*keep+out*.35*np.clip(Y/sz,0,1)*(qq>.45);cut[:]=np.maximum(cut,out*sstep(1.0,.8,qq)*.8)
        else:
            v=qq*2.05+s*fi+.1;d=np.abs(v-np.round(v))/2.05*sz;t=np.clip(qq/1.1,0,1);sp=line(d,.0030+.0085*t*(1-.35*t),aa)*(qq<1.30);v2=v+.30;d2=np.abs(v2-np.round(v2))/2.05*sz;lt=line(d2,.006,aa*2)*(qq<1.15)
            ink[:]=ink*keep+sp*out;dark[:]=dark*keep+out*.12;light[:]=light*keep+lt*out*.75
def face(l,th,al,T,aa,ink,dark,light):
    """asleep: two shut lids with lashes, a nose like a knot, a little open mouth"""
    a0,y0=T['face'];x0=l.alongy(y0);R=np.interp(al,l.S,l.r);X=wrap(th-a0)*R;Y=al-x0;in_=sstep(1.25,.85,np.hypot(X/.225,(Y+.035)/.24));ink*=1-in_;dark*=1-in_*.75;light*=1-in_*.8;A=np.zeros_like(ink)
    for s in(-1,1):
        cx=.108*s;t=np.linspace(-1,1,9);A=np.maximum(A,seg(X,Y,[(cx+.066*q,-.004-.036*(1-q*q)) for q in t],.0035+.0065*(1-t*t)**.5+.001,aa))            # the lid's edge: ◡
        for q,ln in((-.62,.020),(-.1,.026),(.42,.024),(.86,.018)):x=cx+.066*q*(1 if s>0 else 1);y=-.004-.036*(1-q*q);A=np.maximum(A,seg(X,Y,[(x,y),(x+.010*q+.007*s,y-ln)],[.0052,.0012],aa))   # lashes
        A=np.maximum(A,seg(X,Y,[(cx-.070+.140*k/6,.052+.024*math.sin(math.pi*k/6)+.012*s*(k/6-.5)*-1) for k in range(7)],[.001,.005,.0072,.0078,.0072,.005,.001],aa))            # brow
        A=np.maximum(A,seg(X,Y,[(cx+s*.058,-.075),(cx+s*.078,-.105),(cx+s*.070,-.140)],[.001,.0050,.001],aa)*.85);dark[:]=np.maximum(dark,.55*np.exp(-((X-cx)/.06)**2-((Y+.052)/.016)**2)*in_);light[:]=np.maximum(light,.6*np.exp(-((X-cx)/.045)**2-((Y-.022)/.016)**2)*in_)
    A=np.maximum(A,seg(X,Y,[(.034*math.cos(v),-.082+.030*math.sin(v)) for v in np.linspace(math.pi*1.08,math.pi*2.02,8)],[.001,.005,.0066,.007,.007,.0066,.005,.001],aa))   # under the nose
    m=np.hypot((X-.004)/.034,(Y+.165)/.026);A=np.maximum(A,sstep(1.12,.98,m));A=np.maximum(A,seg(X,Y,[(-.062,-.146),(-.046,-.158)],[.001,.005],aa));A=np.maximum(A,seg(X,Y,[(.070,-.146),(.054,-.158)],[.001,.005],aa));A=np.maximum(A,seg(X,Y,[(-.022,-.208),(.004,-.214),(.030,-.208)],[.001,.0052,.001],aa)*.9)
    ink[:]=np.maximum(ink*1.,A);return in_
def bark(P,N,F,L,T,aa=.0042):
    """the colour of each point P (on the skin, N outward)"""
    n=len(P);D=np.full((len(L),n),9.,np.float32);TH=np.zeros_like(D);AL=np.zeros_like(D);RR=np.zeros_like(D)
    for i,l in enumerate(L):
        near=((P>l.P.min(0)-l.r.max()-.12)&(P<l.P.max(0)+l.r.max()+.12)).all(1)
        if near.any():D[i,near],AL[i,near],TH[i,near],RR[i,near]=l.ev(P[near])
    od=np.argsort(D,0)[:2];d0=np.take_along_axis(D,od[:1],0)[0];ink=np.zeros(n);dark=np.zeros(n);light=np.zeros(n);ridge=np.zeros(n);cut=np.zeros(n);W=np.zeros(n);endg=np.zeros(n);inf=np.zeros(n)
    for i,l in enumerate(L):
        for k in(0,1):
            m=od[k]==i
            if not m.any():continue
            w=np.exp(-np.maximum(0,D[i,m]-d0[m])/.016);m2=w>.03
            if not m2.any():continue
            I=np.nonzero(m)[0][m2];w=w[m2];th,al,r,p=TH[i,I],AL[i,I],RR[i,I],P[I];big=float(np.clip(l.r.max()/.26,.35,1)) if l.name in('trunk','trunk2') else .62 if l.name=='root' else .55
            a,b,c,e=limbpat(l,th,al,r,p,aa,big);q=np.zeros(len(I));knots(l,th,al,aa,a,b,c,q)
            if l.name=='trunk' and T.get('face'):inf[I]=np.maximum(inf[I],face(l,th,al,T,aa,a,b,c)*(np.abs(wrap(th))<1.6))
            for A,v in((ink,a),(dark,b),(light,c),(ridge,e),(cut,q)):A[I]+=v*w
            W[I]+=w
            if l.name=='stub':
                t=l.T[-1];rad=np.linalg.norm(p-l.P[-1]-((p-l.P[-1])@t)[:,None]*t,axis=1)/l.r[-1];on=((N[I]@t)>.72)&((p-l.P[-1])@t>-.03);endg[I]=np.where(on,1+rad,endg[I])
    for A in(ink,dark,light,ridge,cut):A/=np.maximum(W,1e-6)
    ink=np.clip(ink,0,1);y=P[:,1];big=fbm(P*V(2.1,1.3,2.1)+3,3);fine=fbm(P*V(17,6,17),2)
    ao=F.ao(P,N);gnd=sstep(.55,-.02,y)
    c=mix(BASE,WARM,np.clip(ridge*.75+(big-.5)*1.4,0,1));c=mix(c,SHADE,np.clip(dark*.95+(1-ridge)*.12,0,1));c=mix(c,SHADE,gnd*.45);c=c*(.93+.14*fine)[:,None]
    c=mix(c,LIGHT,np.clip(light,0,1)*.62*(1-gnd*.5));c=mix(c,LIGHT,np.clip(N[:,1],0,1)**2*.22)
    c=mix(c,WOOD2,cut*.55)
    c=mix(c,PLUM,np.clip(-N[:,1],0,1)**1.5*.42);c=mix(c,PLUM,np.clip(1-ao,0,1)**1.15*.80)
    # moss: at the foot, on the damp side, on top of the roots
    a,h=T['moss'];side=(N[:,0]*math.sin(a)+N[:,2]*math.cos(a))*.5+.5;mm=(fbm(P*5.2+31,3)-.5)*1.5+side*.72+np.clip(N[:,1],0,1)*.42-sstep(h*.25,h*1.25,y)*1.25-.62-inf*2-cut*1.2;moss=sstep(0,.05,mm);tuft=noise(P*V(34,24,34)+5);tuft2=noise(P*V(60,60,60)+15)
    ca,cb=cells(P*V(21,21,21)+(noise(P*30)[:,None]-.5)*.5)if (moss>.02).any() else (tuft,tuft);mc=mix(MOSS,MOSSL,sstep(.42,.10,ca)*(.35+.65*np.clip(N[:,1]*.6+.5,0,1)));mc=mix(mc,MOSSD,sstep(.20,.03,cb)*.85);mc=mix(mc,MOSSD,sstep(.60,.36,tuft)*.35);mc=mix(mc,PLUM*.7+MOSSD*.3,np.clip(1-ao,0,1)*.6);c=mix(c,INK,ink*.90);c=mix(c,mc,moss*.96);c=mix(c,INK,line(np.abs(mm-.004)*.16,.0042,aa)*.75*(noise(P*9+3)>.36))
    # sawn or broken ends: rings
    e=endg>0;q=np.where(e,endg-1,0);ri=np.abs(np.mod(q*4.3+(fbm(P*9,2)-.5)*.5,1)-.5)*2;ec=mix(WOOD,WOOD2,sstep(.52,.95,ri)*.75);ec=mix(ec,WOOD2*.72,sstep(.74,.9,q)*.8);ec=mix(ec,INK,sstep(.93,.99,q)*.9);c=np.where(e[:,None],ec,c)
    if T.get('hollow'):   # the hollow: dark inside
        a,hy,hw,hh=T['hollow'];l=L[0];x=l.alongy(hy);p,d=l.surf(a,x);up=l.frame(x)[2];sd=np.cross(up,d);q=P-p;X,Y,Z=q@sd,q@up,q@d;k=np.hypot(X/hw,Y/hh);ins=sstep(-.015,-.07,Z)*(k<1.15)*(Z>-.33);c=mix(c,INK*.75,ins*.94);c=mix(c,INK,line(np.abs(k-1.06)*hw,.009,aa)*(Z>-.10)*.9);c=mix(c,LIGHT,line(np.abs(k-1.26)*hw,.010*np.clip(.6+Y/hh*.8,0,1),aa*2)*.55*(Z>-.05))
    if T.get('face'):   # the mouth's inside
        pass
    return np.clip(c,0,1)
def strip():
    """the cells at the bottom of the picture"""
    im=np.zeros((128,SIZE,3));Y0,X0=np.mgrid[0:128,0:SIZE]
    def cel(n):
        x,y,w,h=CELL[n];j,i=np.mgrid[0:h,0:w];return(np.s_[y:y+h,x:x+w],(i+.5)/w,(j+.5)/h)
    S,u,v=cel('end');x,y=u*2-1,v*2-1;r=np.hypot(x,y)*1.07;P=np.stack([x*3,y*3,x*0+1],-1);wob=(fbm(P,3)-.5);ri=np.abs(np.mod(r*6.2+wob*1.3,1)-.5)*2;c=mix(WOOD,WOOD2,sstep(.45,.95,ri)*.8);c=mix(c,LIGHT*1.08,sstep(.30,.0,r)*.4);a=np.arctan2(y,x)
    for q,k in((.7,.95),(2.6,.8),(4.4,.9),(5.5,.6)):d=np.abs(wrap(a-q+wob*.25))*r;c=mix(c,DEEP,line(d,.030*np.clip(1.1-r/k,0,1),.02)*(r<k)*.85)     # cracks
    c=mix(c,SHADE,sstep(.84,.88,r));c=mix(c,INK,sstep(.965,.985,r));im[S]=c
    S,u,v=cel('cap');x,y=u*2-1,v*2-1;r=np.hypot(x,y);R1,R2,R3=hx('#d8452c'),hx('#f07a35'),hx('#8c2320');c=mix(R2,R1,sstep(.05,.75,r));c=mix(c,R3,sstep(.72,1.0,r)*.8)
    for px,py,pr in((.05,.42,.17),(-.45,.40,.13),(.52,.30,.15),(-.18,.74,.12),(.32,.72,.11),(-.72,.12,.11),(.78,.02,.09),(-.60,.68,.07),(.10,.05,.12),(.66,.62,.07)):d=np.hypot(x-px,(y-py)*1.15);c=mix(c,hx('#7c1f1a'),sstep(pr+.045,pr+.02,d)*.75);c=mix(c,hx('#fff3da'),sstep(pr+.012,pr-.012,d))
    im[S]=c
    S,u,v=cel('gill');x,y=u*2-1,v*2-1;r=np.hypot(x,y);a=np.arctan2(x,y);c=mix(hx('#f4dfb6'),hx('#c99a68'),sstep(.95,.1,r));c=mix(c,hx('#8d6040'),line(np.abs(wrap(a*22))/22*r,.012,.02)*.8*(r<.93));c=mix(c,hx('#fff1d2'),sstep(.93,.97,r));im[S]=c
    S,u,v=cel('straw');c=np.zeros(u.shape+(3,))+hx('#8a5e2c');rs=np.random.RandomState(3)
    for k in range(120):
        x0,y0=rs.rand(2)*1.3-.15;an=(rs.rand()-.5)*1.1;ln=.25+.5*rs.rand();dx,dy=math.cos(an),math.sin(an)*1.6;t=np.clip((u-x0)*dx+(v-y0)*dy,0,ln);d=np.hypot(u-x0-t*dx,v-y0-t*dy);cc=mix(hx('#c9974a'),hx('#f0cd80'),rs.rand());c=mix(c,INK,line(d,.021,.012)*.75);c=mix(c,cc,line(d,.013,.012))
    im[S]=c
    S,u,v=cel('twig');P=np.stack([np.cos(u*TAU)*1.4,v*5,np.sin(u*TAU)*1.4],-1);c=mix(hx('#7d4f31'),hx('#b07c4c'),v);c=c*(.88+.24*fbm(P*2,2))[...,None];st=np.abs(np.mod(u*4+.5*noise(P),1)-.5)/4;c=mix(c,DEEP,line(st,.020*np.clip((noise1(v*9+np.floor(u*4)*5,2)-.42)*4,0,1),.02)*.7);c=mix(c,hx('#5d3826'),line(np.abs(np.mod(v*7+.3*np.sin(u*TAU),1)-.5)/7,.006,.008)*.5);im[S]=c
    S,u,v=cel('nut');c=mix(hx('#8a4d1f'),hx('#d0893a'),sstep(.1,.8,v));c=mix(c,hx('#f3c377'),np.exp(-((u-.3)/.09)**2-((v-.55)/.28)**2)*.8);c=mix(c,hx('#6b3714'),sstep(.90,1.,v));im[S]=c
    S,u,v=cel('nutcap');a=np.abs(np.mod(u*7+v*5,1)-.5);b=np.abs(np.mod(u*7-v*5,1)-.5);c=mix(hx('#8f6236'),hx('#5a3a20'),v);c=mix(c,hx('#33200f'),np.maximum(sstep(.13,.05,a),sstep(.13,.05,b))*.8);im[S]=c
    S,u,v=cel('egg');c=mix(hx('#79c6cf'),hx('#b5ecec'),v);P=np.stack([np.cos(u*TAU)*2,v*5,np.sin(u*TAU)*2],-1);c=mix(c,hx('#5b6f56'),sstep(.72,.76,noise(P*3.4)));im[S]=c
    S,u,v=cel('stem');im[S]=mix(hx('#e9d3a6'),hx('#c8a878'),v)
    S,u,v=cel('dark');im[S]=mix(INK*.7,DEEP,v)
    S,u,v=cel('pale');im[S]=mix(WOOD,WOOD2,v)
    return np.clip(im,0,1)
