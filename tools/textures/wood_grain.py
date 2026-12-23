#!/usr/bin/env python3
"""Wood grain pictures for the doors (12w4): grey, dark = pores and late wood. The game colours them per kind of wood (FIN in 12w4).
Each is 512 x 1024 px for 0.6 x 1.8 m, the grain running up, and repeats without a seam both ways.
  python3 tools/textures/wood_grain.py   ->  images/wd_oak.webp (cathedral grain, open pores) wd_fine.webp (straight, fine) wd_pine.webp (wide rings, knots) wd_soft.webp (birch, cherry)"""
import numpy as np, cv2, os
W,H=512,1024
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
def blur(a,sx,sy):
    b=np.tile(a,(3,3)) if False else np.pad(a,((min(H,int(sy*4)+2),)*2,(min(W,int(sx*4)+2),)*2),mode='wrap')
    k=cv2.GaussianBlur(b.astype(np.float32),(0,0),sigmaX=max(sx,.01),sigmaY=max(sy,.01))
    py,px=min(H,int(sy*4)+2),min(W,int(sx*4)+2);return k[py:py+H,px:px+W]
def noise(rng,sx,sy):
    n=blur(rng.standard_normal((H,W)),sx,sy);n-=n.mean();return n/(n.std()+1e-9)
Y,X=np.mgrid[0:H,0:W].astype(np.float32);x=X/W;y=Y/H
def pores(rng,n,l0,l1,tone,mask=None,w=1):
    P=np.zeros((H,W),np.float32)
    for _ in range(n):
        px,py=rng.integers(0,W),rng.integers(0,H)
        if mask is not None and rng.random()>mask[py,px]:continue
        L=int(rng.uniform(l0,l1));dx=int(round(rng.normal(0,.6)));t=float(rng.uniform(.35,1))*tone
        for oy in(-H,0,H):
            for ox in(-W,0,W):
                if -L<=py+oy<H+L and -2<=px+ox<W+2:cv2.line(P,(int(px+ox),int(py+oy)),(int(px+ox+dx),int(py+oy+L)),t,w,cv2.LINE_AA)
    return P
def rings(r,sharp=2.4,soft=.10):
    v=r-np.floor(r);p=v**sharp;return p*(1-np.clip((v-(1-soft))/soft,0,1))
def save(name,a,q=78):
    a=np.clip(a,0,1);im=(a*255).astype(np.uint8);p=os.path.join(root,'images',name+'.webp');cv2.imwrite(p,im,[cv2.IMWRITE_WEBP_QUALITY,q]);print(name,os.path.getsize(p)//1024,'KB')
two=2*np.pi
# oak: cathedral arches in the middle, straight at the sides, big open pores in the early wood
rng=np.random.default_rng(4)
wx=.018*noise(rng,60,160)+.004*noise(rng,14,60);D=.20+.13*np.cos(two*(y+.1))+.05*np.cos(two*2*y+1)
X0=(x-.5)+wx;r=np.sqrt(X0**2*1.0+(D*.62)**2+.002)
R=r*30+.35*noise(rng,40,220);rg=rings(R,2.0,.16)
fib=.5*noise(rng,.7,34)+.35*noise(rng,1.6,90)+.3*noise(rng,5,200)
a=.74-.30*rg+.035*fib+.03*noise(rng,90,160)
v=R-np.floor(R);early=np.clip(1-np.abs(v-.03)/.30,0,1)*.9+.08
a-=pores(rng,15000,8,42,.34,early);a-=pores(rng,2200,14,60,.22,early,2)*.6
flk=np.clip(noise(rng,7,3)-1.9,0,1)*np.clip(np.abs(x-.5)*3-.55,0,1);a+=.10*blur(flk,1.2,.8)
save('wd_oak',a)
# fine: straight grain, small pores (walnut, mahogany, teak, wenge)
rng=np.random.default_rng(11)
R=x*26+1.1*noise(rng,70,260)+.25*noise(rng,20,120);R=R+(np.round(26)-26)*x;rg=rings(R,1.4,.35)
fib=.6*noise(rng,.7,60)+.5*noise(rng,1.8,140)+.45*noise(rng,6,260)
a=.66-.20*rg+.06*fib+.05*noise(rng,60,200)
a-=pores(rng,9000,5,26,.26);save('wd_fine',a)
# pine: wide soft rings, darker late wood lines, some knots
rng=np.random.default_rng(23)
kn=[(.27,.22,.030),(.70,.60,.036),(.44,.86,.020),(.86,.10,.017)]
ux=np.zeros((H,W),np.float32);kd=np.zeros((H,W),np.float32);kr=np.zeros((H,W),np.float32)
for kx,ky,ks in kn:
    dx=(x-kx+.5)%1-.5;dy=((y-ky+.5)%1-.5)*(H/W);d=np.sqrt(dx**2+(dy*.72)**2)
    ux+=np.sign(dx)*ks*1.25*np.exp(-np.abs(dx)/(ks*2.6))*np.exp(-(dy/(ks*3.4))**2)
    m=np.clip(1-(d-ks*.82)/(ks*.18),0,1);kd=np.maximum(kd,m);kr=np.where(m>0,rings(d/ks*4.2+.2*noise(rng,6,6),1.4,.3),kr)
D=.16+.10*np.cos(two*(y+.6))+.04*np.cos(two*2*y);X0=x-.5-ux+.014*noise(rng,60,200)
R=np.sqrt(X0**2+(D*.5)**2)*20+.12*noise(rng,30,200);rg=rings(R,3.4,.12)
a=.80-.30*rg+.030*noise(rng,.8,50)+.030*noise(rng,3,160)+.03*noise(rng,80,200)
ring=np.clip(blur(kd,1.4,1.4)-blur(kd,4.5,4.5)*.9,0,1);a=a*(1-kd)+kd*(.36-.18*kr);a-=.25*np.clip(blur(kd,3.2,3.2)-kd,0,1)
a-=pores(rng,700,10,40,.12);save('wd_pine',a)
# soft: birch, maple, cherry: hardly any pores, silky waves
rng=np.random.default_rng(37)
D=.30+.16*np.cos(two*(y+.35));X0=x-.5+.03*noise(rng,80,200);R=np.sqrt(X0**2*.8+(D*.7)**2)*17+.5*noise(rng,60,220);rg=rings(R,1.2,.5)
a=.70-.12*rg+.030*noise(rng,.8,40)+.028*noise(rng,4,120)+.045*noise(rng,70,120)+.022*noise(rng,60,9)
a-=pores(rng,2600,4,16,.13);save('wd_soft',a)
