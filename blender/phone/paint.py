"""Paints the telephone (see make_phone.py). Everything by where a point lies in space, patches and lines thrown on from a view like a slide projector."""
import sys,os,json,struct,io
import numpy as np,xatlas
from PIL import Image,ImageDraw,ImageFont,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rast import view
STAGE,FONT,OUT,LOOK=sys.argv[1:5];Z=np.load(STAGE,allow_pickle=True);PT=list(Z['parts']);DC,UX,UY,DN,KA,KR,RO,RF=[Z[k] for k in('DC','UX','UY','DN','KA','KR','RO','RF')]
SIZE=1024;SS=2;hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)]);nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12);rng=np.random.default_rng(4)
HEAD,EYE,FACE,NOSE,NECK,SHIRT,VEST,GLOVE,DENIM=range(9)
# ---------- unwrapping ----------
sw=sorted({x['plain'] for x in PT if x['plain']});T_=[x for x in PT if not x['plain']]
def pack(tpu):
    A=xatlas.Atlas()
    for x in T_:A.add_mesh((x['v']*x['den']).astype(np.float32),x['t'].astype(np.uint32),x['n'].astype(np.float32))
    for _ in sw:A.add_mesh(np.array([[0,0,0],[1,0,0],[1,1,0],[0,1,0]],np.float32)*(12/tpu),np.array([[0,1,2],[0,2,3]],np.uint32),np.array([[0,0,1]]*4,np.float32))
    c=xatlas.ChartOptions();c.max_cost=3.2;c.max_iterations=3;c.normal_seam_weight=2;o=xatlas.PackOptions();o.padding=3;o.resolution=SIZE;o.texels_per_unit=tpu;o.bilinear=True;o.create_image=False;A.generate(c,o);return A
lo,hi=250,900
for _ in range(6):
    m=(lo+hi)/2;A=pack(m)
    if A.atlas_count==1 and A.height<=SIZE and A.width<=SIZE:lo=m
    else:hi=m
A=pack(lo);print('texels a unit',round(lo),'charts',A.chart_count,'used',A.get_utilization(0) if hasattr(A,'get_utilization') else '')
for i,x in enumerate(T_):
    m,t,uv=A[i];x['map']=m;x['T']=t.astype(np.int64);x['uv']=uv.astype(float)*[A.width/SIZE,A.height/SIZE]
sq=[A[len(T_)+i][2].mean(0)*[A.width/SIZE,A.height/SIZE] for i in range(len(sw))]
for x in PT:
    if x['plain']:x['map']=np.arange(len(x['v']));x['T']=x['t'];x['uv']=np.tile(sq[sw.index(x['plain'])],(len(x['v']),1))
    x['V']=x['v'][x['map']];x['N']=nz(x['n'][x['map']]);x['A']=x['ao'][x['map']]
# ---------- where every point of the picture lies ----------
S=SIZE*SS;own=np.full((S,S),-1,np.int16);P=np.zeros((S,S,3),np.float32);Q=np.zeros((S,S,3),np.float32);LB=np.zeros((S,S),np.int8);AOt=np.ones((S,S),np.float32)
for i,x in enumerate(PT):
    if x['plain']:continue
    U=x['uv']*S;L=x['lw'][x['map']] if x['lw'] is not None else None
    for t in x['T']:
        q=U[t];x0,y0=np.floor(q.min(0)-1).astype(int);x1,y1=np.ceil(q.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S-1),min(y1,S-1);gx=np.arange(x0,x1+1)+.5;gy=(np.arange(y0,y1+1)+.5)[:,None];d=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
        if abs(d)<1e-9:continue
        a=((q[1,1]-q[2,1])*(gx-q[2,0])+(q[2,0]-q[1,0])*(gy-q[2,1]))/d;b=((q[2,1]-q[0,1])*(gx-q[2,0])+(q[0,0]-q[2,0])*(gy-q[2,1]))/d;c=1-a-b;e=-.02;m=(a>=e)&(b>=e)&(c>=e)
        if not m.any():continue
        W=np.stack([a[m],b[m],c[m]],1);sl=(slice(y0,y1+1),slice(x0,x1+1));o=own[sl];o[m]=i;P[sl][m]=W@x['V'][t];Q[sl][m]=W@x['N'][t];AOt[sl][m]=W@x['A'][t]
        if L is not None:LB[sl][m]=(W@L[t]).argmax(1)
on=own>=0;print('covered %.0f%%'%(100*on.mean()));yy,xx=np.nonzero(on);p=P[on].astype(float);n=nz(Q[on].astype(float));ow=own[on];lb=LB[on];nm=np.array([x['nm'] for x in PT],object)[ow]
fig=np.isin(nm,['head','hands','body']);px=np.stack([xx,yy],1)/SS
# ---------- brushes ----------
def noise(q,s,sd=0):
    q=q*s+sd*17.3;i=np.floor(q).astype(np.int64);f=q-i;f=f*f*(3-2*f);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=(i[:,0]+a)*73856093^(i[:,1]+b)*19349663^(i[:,2]+c)*83492791;h=(h*2654435761)&0xffffffff;h^=h>>13;h=(h*1274126177)&0xffffffff;o=o+((h&0xffff)/65535)*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return o
fbm=lambda q,s,o=3,sd=0:sum(noise(q,s*2**k,sd+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
col=np.zeros((len(p),3));hgt=np.full(len(p),.5);rgh=np.full(len(p),.5);met=np.zeros(len(p))
def lay(m,c,a=1.,r=None,h=None,mt=None):      # colour c over what is there, a = how much (0..1), r roughness, h height
    a=np.broadcast_to(np.asarray(a,float),(len(p),))*m;k=a[:,None];col[:]=col*(1-k)+np.asarray(c)*k
    if r is not None:rgh[:]=rgh*(1-a)+r*a
    if h is not None:hgt[:]=hgt*(1-a)+h*a
    if mt is not None:met[:]=met*(1-a)+mt*a
sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def pic(im,X,Y):      # a picture 'im' (H,W,4 float) at X,Y 0..1 → colour, alpha
    H,W=im.shape[:2];ok=(X>=0)&(X<=1)&(Y>=0)&(Y<=1);u=np.clip(X*W-.5,0,W-1.001);v=np.clip(Y*H-.5,0,H-1.001);i,j=u.astype(int),v.astype(int);f,g=(u-i)[:,None],(v-j)[:,None];q=(im[j,i]*(1-f)+im[j,i+1]*f)*(1-g)+(im[j+1,i]*(1-f)+im[j+1,i+1]*f)*g;return q[:,:3]/np.maximum(q[:,3:],1e-3),q[:,3]*ok
rgba=lambda im:(lambda a:np.dstack([a[...,:3]*a[...,3:],a[...,3]]))(np.asarray(im,float)/255)
def patch(c,up,half,im,where,depth=.05,turn=0):      # a picture stuck on around the point c, looking along the surface's own direction there
    d=np.where(where,((p-c)**2).sum(1),9);k=np.argsort(d)[:400];c=p[k[0]];nn=nz(n[k].mean(0));a=nz(np.cross(up,nn));b=np.cross(nn,a);t=np.radians(turn);a,b=a*np.cos(t)+b*np.sin(t),b*np.cos(t)-a*np.sin(t);r=p-c;X=(r@a)/half/2+.5;Y=.5-(r@b)/half/2;return(*pic(im,X,Y),where&(np.abs(r@nn)<depth)&(n@nn>.15))
F2=lambda s:ImageFont.truetype(FONT,s)
# ---------- cloth, vinyl, leather ----------
grain=fbm(p,46);fine=fbm(p,160,2,5);u,v=px[:,0],px[:,1];tw=np.sin((u+v)*2*np.pi/3.2);kn=np.sin(u*2*np.pi/3.0)*np.sin(v*2*np.pi/3.0);wrap=np.sin((u-v)*2*np.pi/3.2)
D=fig&(lb==DENIM);lay(D,hx('#6f9fae'),1,.93);lay(D,hx('#86b4c0'),.55*sm(grain,.42,.75));lay(D,hx('#527f90'),.40*sm(1-grain,.45,.8));lay(D,hx('#a7ccd4'),.34*(tw>.1));lay(D,hx('#47707f'),.22*(tw<-.55));hgt[D]=.5+.16*tw[D]+.06*(fine[D]-.5)
s=fig&(lb==SHIRT);lay(s,hx('#c93a22'),1,.95);lay(s,hx('#dd5a35'),.5*sm(grain,.45,.75));lay(s,hx('#9c2714'),.45*sm(1-grain,.45,.8));lay(s,hx('#ea7650'),.26*(kn>.25));lay(s,hx('#8c2010'),.24*(kn<-.35));hgt[s]=.5+.15*kn[s]
s=fig&(lb==VEST);lay(s,hx('#1f1f22'),1,.92);lay(s,hx('#34343a'),.55*sm(grain,.45,.8));lay(s,hx('#45454d'),.25*(wrap>.4));hgt[s]=.5+.10*wrap[s]
s=fig&np.isin(lb,[HEAD,NECK]);lay(s,hx('#161618'),1,.20,.5);s=fig&(lb==NOSE);lay(s,hx('#0c0c0e'),1,.10,.5)
s=fig&(lb==EYE);lay(s,hx('#d3d6dd'),1,.22,.5);lay(s,hx('#eef0f4'),.8*sm(fbm(p,9,2,3),.35,.7))
s=fig&(lb==FACE);lay(s,hx('#efdfbd'),1,.38,.5);lay(s,hx('#e2c791'),.55*sm(fbm(p,8,3,8),.45,.8));lay(s,hx('#d9b67c'),.35*sm(-n[:,1],-.1,.8))
s=fig&(lb==GLOVE);lay(s,hx('#f1e2cc'),1,.42,.5);lay(s,hx('#dfc3a0'),.45*sm(fbm(p,10,3,2),.45,.8))
s=nm=='shoe';zl=np.where(p[:,0]<0,.034,.012);lay(s,hx('#7d431f'),1,.34,.5);lay(s,hx('#a05c2b'),.6*sm(fbm(p,11,3,4),.42,.75));lay(s,hx('#532a12'),.5*sm(1-fbm(p,23,3,6),.45,.75));sole=s&(n[:,1]<-.35);lay(sole,hx('#3a1d0d'),.9,.7)
# ---------- pillow: yellow in front, striped behind, piping between ----------
s=nm=='pillow';q=p[s];pc=q.mean(0);pn=nz(np.array([-.013,.376,.926]));pn=pn if pn[2]>0 else -pn;r=p-pc;hh=r@pn;ax=nz(np.array([1,0,0])-pn*pn[0]);ay=np.cross(pn,ax);ay=ay if ay[1]>0 else -ay;PX,PY=r@ax,r@ay;edge=(n@pn)
lay(s,hx('#d9973a'),1,.90,.5);lay(s,hx('#e9b25a'),.6*sm(grain,.42,.75));lay(s,hx('#b9731f'),.45*sm(1-fbm(p,14,3,9),.45,.8));lay(s,hx('#f3c878'),.20*(kn>.2));hgt[s]=.5+.10*kn[s]
bk=s&(edge<-.03);st=np.sin((PY+PX*.10+.006*np.sin(PX*20))*2*np.pi/.052);lay(bk,hx('#f0e9e4'),1,.92);lay(bk,hx('#2f7396'),sm(st,-.12,.12));lay(bk,hx('#255a78'),.30*sm(st,-.1,.1)*(kn>.1));lay(bk,hx('#cfc4bd'),.35*(1-sm(st,-.12,.12))*(kn>.1));pi=s&(np.abs(edge+.03)<.085);lay(pi,hx('#f4efe8'),1,.75,.72);lay(pi&(np.sin((PX+PY)*2*np.pi/.007)>.55),hx('#c9bfb4'),.8)
# ---------- patches and lines ----------
def im_(w,h,f):
    a=Image.new('RGBA',(w*3,h*3),(0,0,0,0));f(ImageDraw.Draw(a),3);return rgba(a.resize((w,h),Image.LANCZOS))
def wob(cx,cy,r,k,amp,sq,t0=0):      # an uneven, squarish round
    t=np.linspace(0,2*np.pi,72,endpoint=False);q=(np.abs(np.cos(t))**sq+np.abs(np.sin(t))**sq)**(-1/sq);w=1+amp*np.sin(t*3+k)+amp*.7*np.sin(t*5+2*k);return[(cx+r*q[i]*w[i]*np.cos(t[i]+t0),cy+r*q[i]*w[i]*np.sin(t[i]+t0)) for i in range(72)]
def knee(d,k):
    c=wob(150*k,150*k,118*k,1.,.02,4.,.25);d.polygon(c,fill=(214,92,74,255));d.line(c+c[:2],fill=(22,16,18,255),width=7*k)
    for i in range(18):
        t=i/18*2*np.pi+.1;e=c[int((t-.25)/(2*np.pi)*72)%72];dx,dy=e[0]-150*k,e[1]-150*k;l=np.hypot(dx,dy);f=.63+.05*np.sin(i*2.7);d.line([(150*k+dx*.985,150*k+dy*.985),(150*k+dx*f,150*k+dy*f)],fill=(22,16,18,255),width=int(6*k))
def pilp(d,k):
    c=wob(150*k,150*k,92*k,.4,.03,3.4,.45);d.polygon(c,fill=(176,86,48,255));ca=lambda x,y:(150*k+k*(x*np.cos(.45)-y*np.sin(.45)),150*k+k*(x*np.sin(.45)+y*np.cos(.45)))
    for i in range(-3,4):
        j=6*np.sin(i*2.1);d.line([ca(i*27+j,-112-j),ca(i*27-j,110+j)],fill=(98,36,22,255),width=int(7*k));d.line([ca(-114+j,i*27),ca(112-j,i*27+j)],fill=(98,36,22,255),width=int(7*k))
def elb(d,k):
    c=wob(150*k,150*k,84*k,2.,.04,3.,0);c=[(x,(y-150*k)*1.42+150*k) for x,y in c];d.polygon(c,fill=(150,152,62,255))
    for i in range(24):
        a=c[i*3];b=c[(i*3+1)%72];dx,dy=(a[0]-150*k)*.16,(a[1]-150*k)*.16;d.line([(a[0]+dx,a[1]+dy),(a[0]-dx*1.6,a[1]-dy*1.6)],fill=(40,34,22,255),width=int(6*k))
    d.line(c+c[:2],fill=(40,34,22,255),width=int(4*k))
def on_(m,c,a,r,h):
    k=(a*m)[:,None];col[:]=col*(1-k)+c*k;rgh[:]=rgh*(1-a*m)+r*a*m;hgt[:]=hgt*(1-a*m)+h*a*m
c,a,m=patch(np.array([-.262,.300,.215]),np.array([0,1,0]),.062,im_(300,300,knee),D,.05,-12);on_(m,c*(.90+.2*grain[:,None]),a,.9,.72)
c,a,m=patch(np.array([-.165,.655,-.10]),np.array([0,1,0]),.060,im_(300,300,pilp),nm=='pillow',.04,0);on_(m,c*(.90+.2*grain[:,None]),a,.9,.62)
c,a,m=patch(np.array([.200,.455,.055]),np.array([0,1,0]),.046,im_(300,300,elb),fig&(lb==SHIRT),.04,0);on_(m,c*(.90+.2*grain[:,None]),a,.9,.66)
# from a view: lines on the hands, the seam down the snout
B=[x for x in PT if x['node']=='Body' and x['nm'] in('head','hands','body')];o=0;BV=[];BT=[]
for x in B:BV.append(x['V']);BT.append(x['T']+o);o+=len(x['V'])
BV=np.concatenate(BV);BT=np.concatenate(BT)
def slide(az,el,cen,rad,draw,where,sz=640):
    cen=np.array(cen);I_,W_,zb=view(BV,BT,None,az,el,sz,c=cen,r=rad,bw=True);a_,e_=np.radians(az),np.radians(el);f=np.array([np.sin(a_)*np.cos(e_),np.sin(e_),np.cos(a_)*np.cos(e_)]);rt=np.array([np.cos(a_),0,-np.sin(a_)]);up=np.cross(f,rt);r=p-cen;X=(r@rt)/rad*.5+.5;Y=.5-(r@up)/rad*.5;d=zb[np.clip((Y*sz).astype(int),0,sz-1),np.clip((X*sz).astype(int),0,sz-1)];c,a=pic(im_(sz,sz,draw),X,Y);return c,a,where&(np.abs(r@f-d)<.012)&(n@f>.12)
def lines(d,k):
    for q in([(222,452),(246,449),(268,441)],[(214,474),(232,476),(250,474)],[(240,428),(262,424),(282,414)],[(428,446),(404,440),(382,438)],[(444,466),(420,467),(396,468)],[(438,492),(418,498),(398,500)]):d.line([(x*k,y*k) for x,y in q],fill=(24,18,20,255),width=int(4*k),joint='curve')
c,a,m=slide(0,20,[.0228,.6196,0],.24,lines,fig&(lb==GLOVE));on_(m,c,a,.5,.3)
def seam(d,k):d.line([(x*k,y*k) for x,y in[(292,150),(296,180),(300,206),(304,222)]],fill=(70,52,40,150),width=int(2*k))
c,a,m=slide(0,20,[.0228,.6196,0],.24,seam,fig&(lb==FACE));on_(m,c,a,.5,.3)
# trouser seams and hems: a row of light stitches a little above the turn-up
# ---------- the dial ----------
r=p-DC;DX,DY,DH=r@UX,r@UY,r@DN;R_=np.hypot(DX,DY);pl=nm=='plate';ke=nm=='key';br=noise(np.stack([np.arctan2(DY,DX)*60,R_*4,R_*0],1),1.)
lay(pl,hx('#d8cbbb'),1,.34,.5,.35);lay(pl,hx('#ece2d3'),.5*br);lay(pl&(R_>.1478),hx('#b9a98f'),.8,.3);g=pl&(R_>.0628)&(R_<.0762);lay(g,hx('#b59a72'),1,.24,.5,.6);lay(g&(np.abs(R_-.0700)<.0022),hx('#f3e6cf'),.7);lay(pl&(np.abs(R_-.0640)<.0011),hx('#4a3a2a'),.8);lay(pl&(np.abs(R_-.0765)<.0009),hx('#6a5a48'),.7)
cg=pl&(R_<=.0628);lay(cg,hx('#b3ca3c'),1,.24,.5,0);lay(cg,hx('#c6da5a'),.5*sm(fbm(p,30,2,7),.4,.7));lay(cg&(R_>.058),hx('#8fa62c'),.7)
H=1536;im=Image.new('RGBA',(H,H),(0,0,0,0));d=ImageDraw.Draw(im);to=lambda x,y:(H/2+x*H/.32,H/2-y*H/.32)
d.text(to(0,-.040),'REDIAL',font=F2(68),fill=(120,142,34,255),anchor='mm')
t=np.linspace(0,1,24);a1=np.radians(-26-13*t**.8);a2=np.radians(-28-20*t**.75);r1=.078+.0705*t;edge_=[to(r_*np.cos(q),r_*np.sin(q)) for r_,q in zip(r1,a1)]+[to(r_*np.cos(q),r_*np.sin(q)) for r_,q in list(zip(r1,a2))[::-1]];d.polygon(edge_,fill=(244,236,222,255));d.line(edge_+edge_[:2],fill=(28,24,22,255),width=7,joint='curve')
for ch,abc,q in zip('1234567890#*',['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','',''],KA):
    x,y=KR*np.cos(q),KR*np.sin(q);w=(240,240,236,255)
    if abc:d.text(to(x,y+.0098),abc,font=F2(50),fill=w,anchor='mm');d.text(to(x,y-.0052),ch,font=F2(112),fill=w,anchor='mm')
    elif ch=='*':
        for k in range(3):
            e=np.radians(90+60*k);d.line([to(x+.0095*np.cos(e),y+.0095*np.sin(e)),to(x-.0095*np.cos(e),y-.0095*np.sin(e))],fill=w,width=17)
    else:d.text(to(x,y),ch,font=F2(132),fill=w,anchor='mm')
lay(ke,hx('#15161c'),1,.16,.5,0);kr=np.min([np.hypot(DX-KR*np.cos(q),DY-KR*np.sin(q)) for q in KA],0);lay(ke&(np.abs(kr-.0197)<.0009),hx('#5a5c66'),.6)
c,a=pic(rgba(im),DX/.32+.5,.5-DY/.32);on_((pl|ke)&(n@DN>.45),c,a,.4,.62)
# ---------- the openings of the receiver ----------
s=nm=='cups'
if s.any():
    lay(s,hx('#18181a'),1,.30,.6);cy=np.where(p[:,1]>0,p[s&(p[:,1]>0)][:,1].mean(),p[s&(p[:,1]<0)][:,1].mean());cxx=np.where(p[:,1]>0,p[s&(p[:,1]>0)][:,0].mean(),p[s&(p[:,1]<0)][:,0].mean());X,Y=p[:,0]-cxx,p[:,1]-cy;rr=np.hypot(X,Y);hole=np.zeros(len(p))
    for k,(rad,cnt) in enumerate(((0,1),(.016,6),(.032,12),(.048,18))):
        for i in range(cnt):
            t=i/cnt*2*np.pi+k*.3;hole=np.maximum(hole,1-sm(np.hypot(X-rad*np.cos(t),Y-rad*np.sin(t)),.0035,.0052))
    lay(s,hx('#030303'),hole,.9,.1)
# ---------- pictures ----------
def fill(A_,m,k=14):      # colours run out over the edges, so nothing bleeds in from outside
    A_=A_.copy();m=m.copy()
    for _ in range(k):
        s_=np.zeros_like(A_);c_=np.zeros(m.shape)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
            q=np.roll(m,(dy,dx),(0,1));s_+=np.roll(A_,(dy,dx),(0,1))*q[...,None];c_+=q
        w=(~m)&(c_>0);A_[w]=s_[w]/c_[w][:,None];m|=w
    A_[~m]=A_[m].mean(0);return A_
M=np.zeros((S,S,3));M[on]=np.clip(col,0,1);X_=np.zeros((S,S,3));X_[on]=np.clip(np.stack([hgt,rgh,met],1),0,1)
for (c,ro,me),q in zip(sw,sq):
    x,y=(np.array(q)*S).astype(int);b=11*SS//2;M[y-b:y+b,x-b:x+b]=hx(c);X_[y-b:y+b,x-b:x+b]=[.5,ro,me];on[y-b:y+b,x-b:x+b]=True
M=fill(M,on);X_=fill(X_,on);half=lambda a:a.reshape(SIZE,SS,SIZE,SS,3).mean((1,3))
M,X_=half(M),half(X_);im1=Image.fromarray((M*255+.5).astype(np.uint8));im2=Image.fromarray((X_*255+.5).astype(np.uint8));b1,b2=io.BytesIO(),io.BytesIO();im1.save(b1,'WEBP',quality=88,method=6);im2.save(b2,'WEBP',quality=74,method=6);im1.save(LOOK.replace('.jpg','_map.png'));print('pictures',len(b1.getvalue())//1024,len(b2.getvalue())//1024,'KB')
# ---------- the .glb ----------
bin_=b'';BVw=[];AC=[];ME=[];ND=[]
def buf(a,tg=None):
    global bin_
    while len(bin_)%4:bin_+=b'\0'
    b=a.tobytes();BVw.append({'buffer':0,'byteOffset':len(bin_),'byteLength':len(b),**({'target':tg} if tg else {})});bin_+=b;return len(BVw)-1
for nd in('Body','Keys','Cradle','Recv'):
    X=[x for x in PT if x['node']==nd];o=0;I_=[]
    for x in X:I_.append(x['T']+o);o+=len(x['V'])
    v=np.concatenate([x['V'] for x in X]).astype('<f4');nn=np.concatenate([x['N'] for x in X]).astype('<f4');uv=np.concatenate([x['uv'] for x in X]).astype('<f4');ao=np.concatenate([x['A'] for x in X]);k=np.clip(.30+.86*np.clip(ao,0,1)**.8,0,1);k=np.where(np.concatenate([np.full(len(x['V']),x['nm'] in('plate','key','recv','cups')) for x in X]),1,k);c=np.c_[k,k,k].astype('<f4');ix=np.concatenate(I_).astype('<u4').ravel()
    a0=len(AC);AC+=[{'bufferView':buf(v,34962),'componentType':5126,'count':len(v),'type':'VEC3','min':v.min(0).tolist(),'max':v.max(0).tolist()},{'bufferView':buf(nn,34962),'componentType':5126,'count':len(v),'type':'VEC3'},{'bufferView':buf(uv,34962),'componentType':5126,'count':len(v),'type':'VEC2'},{'bufferView':buf(c,34962),'componentType':5126,'count':len(v),'type':'VEC3'},{'bufferView':buf(ix,34963),'componentType':5125,'count':len(ix),'type':'SCALAR'}]
    ME.append({'name':nd,'primitives':[{'attributes':{'POSITION':a0,'NORMAL':a0+1,'TEXCOORD_0':a0+2,'COLOR_0':a0+3},'indices':a0+4,'material':0}]});ND.append({'name':nd,'mesh':len(ME)-1});print(nd,len(v),'points',len(ix)//3,'triangles')
IM=[{'bufferView':buf(np.frombuffer(b.getvalue(),np.uint8)),'mimeType':'image/webp','name':k} for b,k in((b1,'map'),(b2,'x'))]
q=np.c_[RF];w=np.sqrt(max(0,1+q[0,0]+q[1,1]+q[2,2]))/2
J={'asset':{'version':'2.0'},'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'buffers':[{'byteLength':len(bin_)}],'bufferViews':BVw,'accessors':AC,'meshes':ME,'nodes':ND,'scenes':[{'nodes':list(range(len(ND)))}],'scene':0,'images':IM,'samplers':[{}],'textures':[{'sampler':0,'extensions':{'EXT_texture_webp':{'source':i}}} for i in(0,1)],'materials':[{'name':'phone','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':1}}}]}
js=json.dumps(J,separators=(',',':')).encode();js+=b' '*(-len(js)%4);bin_+=b'\0'*(-len(bin_)%4);open(OUT,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(bin_))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bin_),b'BIN\0')+bin_);print('glb',os.path.getsize(OUT)//1024,'KB')
np.savez(STAGE.replace('.npz','_look.npz'),parts=np.array([dict(V=x['V'] if x['node']!='Recv' else x['V']@RF.T+RO,N=x['N'] if x['node']!='Recv' else x['N']@RF.T,T=x['T'],uv=x['uv'],A=np.ones(len(x['V'])) if x['nm'] in('plate','key','recv','cups') else np.clip(.30+.86*np.clip(x['A'],0,1)**.8,0,1),node=x['node']) for x in PT],dtype=object),tex=M)
