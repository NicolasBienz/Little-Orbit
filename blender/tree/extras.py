"""The things that live on a tree: shelf mushrooms, a nest with eggs, acorns. Every corner has a place in the picture's bottom strip (cells drawn by paint.strip; the game's
own twigs use the cell 'twig', 12p2-trees.js)."""
import math
import numpy as np
from sdf import *
CELL={'end':(0,0,128,128),'cap':(128,0,128,128),'gill':(256,0,128,128),'straw':(384,0,128,128),'twig':(512,0,128,128),'nut':(640,0,64,128),'nutcap':(704,0,64,128),'egg':(768,0,64,128),'stem':(832,0,64,128),'dark':(896,0,64,128),'pale':(960,0,64,128)}
SIZE=1024;TOP=896   # the strip is the last 128 rows of the picture
def cell(name,u,v,m=3):
    x,y,w,h=CELL[name];return((x+m+(w-2*m)*u)/SIZE,(TOP+y+m+(h-2*m)*v)/SIZE)
class Mesh:
    def __init__(s):s.p=[];s.n=[];s.t=[];s.f=[]
    def v(s,p,n,t):s.p.append(p);s.n.append(n);s.t.append(t);return len(s.p)-1
    def tri(s,a,b,c):s.f.append((a,b,c))
    def quad(s,a,b,c,d):s.f+=[(a,b,c),(a,c,d)]
    def arrays(s):return np.array(s.p,np.float32).reshape(-1,3),np.array(s.n,np.float32).reshape(-1,3),np.array(s.t,np.float32).reshape(-1,2),np.array(s.f,np.uint32).reshape(-1,3)
def tube(m,P,r,n=5,c='twig',v0=0.,v1=1.,point=True,cap=False):
    """a little stem along P; r: radii at its points; point: runs out to a tip"""
    N=len(P);P=np.asarray(P,float);T=nrm(np.gradient(P,axis=0));u=np.cross(T[0],V(.3,.2,1) if abs(T[0][2])<.9 else V(1,0,0));u/=np.linalg.norm(u);R=[]
    for i in range(N):
        u=u-T[i]*np.dot(u,T[i]);u/=np.linalg.norm(u);w=np.cross(T[i],u);k=i/(N-1)
        if point and i==N-1:R.append([m.v(P[i],T[i],cell(c,.5,v0+(v1-v0)*k))]*(n+1));continue
        R.append([m.v(P[i]+(u*math.cos(TAU*j/n)+w*math.sin(TAU*j/n))*r[i],u*math.cos(TAU*j/n)+w*math.sin(TAU*j/n),cell(c,j/n,v0+(v1-v0)*k)) for j in range(n+1)])
    for i in range(N-1):
        for j in range(n):
            a,b,c_,d=R[i][j],R[i][j+1],R[i+1][j+1],R[i+1][j]
            if point and i==N-2:m.tri(a,b,d)
            else:m.quad(a,b,c_,d)
# ---- what lives on it ----
def shelf(m,p,d,up,R,q=0):
    """a shelf mushroom of radius R growing out of the bark at p, d = out, up = up"""
    sd=np.cross(up,d);n=[12,8,5][q];rg=[(0,.30),(.45,.27),(.80,.15),(1.,.0)] if q==0 else [(0,.28),(.7,.18),(1,0)]
    def pt(a,x,y):return p-d*R*.18+(d*math.cos(a)*1.0+sd*math.sin(a)*1.12)*R*x+up*y*R
    A=[-math.pi*.62+math.pi*1.24*i/n for i in range(n+1)]
    top=[[m.v(pt(a,x*(1+.05*math.sin(i*2.1)),y+.05*math.sin(i*1.7)*x),nrm(up*(1.1-x*.8)+(d*math.cos(a)+sd*math.sin(a))*(x*.9+.05)),cell('cap',.5+.5*x*math.sin(a),.5+.5*x*math.cos(a))) for i,a in enumerate(A)] for x,y in rg]
    for r0,r1 in zip(top,top[1:]):
        for i in range(n):m.quad(r0[i],r1[i],r1[i+1],r0[i+1])
    lip=[[m.v(pt(a,x*(1+.05*math.sin(i*2.1)),y+.05*math.sin(i*1.7)*x),nrm(-up*.8+(d*math.cos(a)+sd*math.sin(a))*g),cell('gill',.5+.5*x*math.sin(a),.5+.5*x*math.cos(a))) for i,a in enumerate(A)] for x,y,g in((1.,0.,.8),(.93,-.10,.1),(.1,-.22,-.1))]
    for r0,r1 in zip(lip,lip[1:]):
        for i in range(n):m.quad(r0[i],r1[i],r1[i+1],r0[i+1])
def egg(m,c,ax,rl,rw,cn,n=8,k=5,sh=None):
    ax=nrm(np.asarray(ax,float));u=nrm(np.cross(ax,V(0,0,1) if abs(ax[2])<.9 else V(1,0,0)));w=np.cross(ax,u);R=[]
    for i in range(k+1):
        t=math.pi*i/k;y=-math.cos(t);s=math.sin(t)*(1-.18*y if sh is None else sh((y+1)/2));R.append([m.v(c+ax*y*rl+(u*math.cos(TAU*j/n)+w*math.sin(TAU*j/n))*s*rw,nrm(ax*y/rl+(u*math.cos(TAU*j/n)+w*math.sin(TAU*j/n))*s/rw),cell(cn,j/n,i/k)) for j in range(n+1)])
    for i in range(k):
        for j in range(n):
            if i==0:m.tri(R[0][j],R[1][j+1],R[1][j])
            elif i==k-1:m.tri(R[i][j],R[i][j+1],R[k][j])
            else:m.quad(R[i][j],R[i][j+1],R[i+1][j+1],R[i+1][j])
def acorn(m,c,ax,s,q=0):
    n,k=(9,6) if q==0 else (6,4);ax=nrm(np.asarray(ax,float));egg(m,c,ax,s*1.15,s*.82,'nut',n,k,lambda t:1-.25*t+(.0 if t<.9 else 0));egg(m,c-ax*s*.72,ax,s*.52,s*.98,'nutcap',n,max(3,k-1),lambda t:1.)
    if q==0:tube(m,[c-ax*s*1.15,c-ax*s*1.5+V(.1,.1,0)*s,c-ax*s*1.75+V(.3,.3,0)*s],[s*.16,s*.13,s*.15],5,'twig',0,.4,point=False)
def nest(m,c,R,rs,q=0):
    """a bowl of straw with three eggs in it"""
    n=[14,9,6][q];prof=[(.45,-.42),(.86,-.22),(1.02,.05),(.98,.24),(.80,.27),(.64,.08),(.30,-.06),(0,-.08)] if q==0 else [(.45,-.42),(.95,-.05),(.95,.25),(.66,.12),(0,-.06)];Rg=[]
    for i,(x,y) in enumerate(prof):
        a,b=prof[max(0,i-1)],prof[min(len(prof)-1,i+1)];tx,ty=b[0]-a[0],b[1]-a[1];L=math.hypot(tx,ty);nx,ny=ty/L,-tx/L
        Rg.append([m.v(c+V(math.cos(TAU*j/n)*x*(1+.06*math.sin(j*2.7+i)),y+.04*math.sin(j*3.9+i*2),math.sin(TAU*j/n)*x*(1+.06*math.sin(j*2.7+i)))*R,V(math.cos(TAU*j/n)*nx,ny,math.sin(TAU*j/n)*nx),cell('straw',(j/n*2)%1.0001 if j<n else 1.,i/(len(prof)-1))) for j in range(n+1)])
    for r0,r1 in zip(Rg,Rg[1:]):
        for j in range(n):m.quad(r0[j],r1[j],r1[j+1],r0[j+1])
    if q<2:
        for i in range(3):a=i*2.1+.4;egg(m,c+V(math.cos(a)*.26,.13,math.sin(a)*.26)*R,(math.cos(a)*.3,1,math.sin(a)*.3),R*.27,R*.20,'egg',7 if q==0 else 5,5 if q==0 else 3)
    if q==0:   # loose straws
        for i in range(16):
            a=rs.rand()*TAU;p=c+V(math.cos(a)*.98,-.1+.3*rs.rand(),math.sin(a)*.98)*R;d=nrm(V(-math.sin(a)*(1 if i%2 else -1),.25+.5*rs.rand(),math.cos(a)*(1 if i%2 else -1))+V(math.cos(a),0,math.sin(a))*.35);tube(m,[p-d*R*.4,p+d*R*.1+V(0,.02,0),p+d*R*(.55+.4*rs.rand())],[.007,.006,.003],3,'straw',.2,.8)
