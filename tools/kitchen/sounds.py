"""Sounds of cooking (src/js/12v8-cooking.js, 12v9) -> sounds/ck-*.mp3
PYTHONPATH=<numpy scipy soundfile> python3 tools/kitchen/sounds.py <folder> sounds      # <folder>/esc, <folder>/kit and VSCO samples in <folder>
All CC0:
 ESC-50 (github.com/karolpiczak/ESC-50, audio/<name>.wav), only clips whose freesound original is CC0 by its LICENSE file:
  1-103999-A-30 Wood_Knocks_2, RutgerMuller -> ck-chop · 1-17808-A-12 Foc, Everard -> ck-crack · 1-51433-A-17 water poured -> ck-pour · 5-182010-A-36 vacuum cleaner -> ck-whirr (the electric mixer)
  1-32373-A-35 Washing Machine, Walter_Odington -> ck-hum (the microwave)
 SFX Kit by Wyzowl (github.com/wyzowl/sfx-kit): foley-glass-slide (the blade, the whisk), foley-glass-touch (plates, pans), pop-small-*, pop-medium-out (popcorn), tone-ding-high (the microwave), time-timer, mechanical-ratchet-light (knobs)
 VSCO 2 Community Edition (github.com/sgossner/VSCO-2-CE): trumpet, tenor trombone, a soft cymbal -> ck-tada"""
import sys,os,subprocess,tempfile,glob
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample_poly
SR=32000;src,out=sys.argv[1:3];rng=np.random.default_rng(4)
def rd(p):
    x,s=sf.read(os.path.join(src,p));x=x if x.ndim==1 else x.mean(1);return resample_poly(x,SR,s)
def cut(x,a,b):return x[int(a*SR):int(b*SR)].copy()
def band(x,lo,hi):return sosfiltfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def rate(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def fade(x,a=.002,b=.05):
    n,m=max(1,int(a*SR)),min(len(x),int(b*SR));x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)**1.5;return x
def nz(x):return x/np.abs(x).max()
def mix(L,ps):
    o=np.zeros(int(L*SR))
    for t,g,x in ps:
        i=int(t*SR);n=min(len(x),len(o)-i)
        if n>0:o[i:i+n]+=g*x[:n]
    return o
def onset(x,n=0,th=.25):
    e=np.abs(x);k=np.flatnonzero(e>e.max()*th);r=[k[0]]
    for i in k:
        if i-r[-1]>.09*SR:r.append(i)
    return max(0,r[min(n,len(r)-1)]-int(.003*SR))
def loop(x,L,f=.35):
    n,m=int(L*SR),int(f*SR);o=x[:n].copy();w=np.linspace(0,1,m);o[:m]=o[:m]*w**.5+x[n:n+m]*(1-w)**.5;return o
def save(n,x,pk=.8):
    x=nz(x)*pk;t=tempfile.mktemp('.wav');sf.write(t,x,SR);subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-b:a','56k',os.path.join(out,n+'.mp3')],check=True);os.remove(t);print(n,round(len(x)/SR,2),'s',os.path.getsize(os.path.join(out,n+'.mp3')))
kit=lambda n:rd('kit/%s.wav'%n);esc=lambda n:rd('esc/%s.wav'%n)
gs=kit('foley-glass-slide');gt=kit('foley-glass-touch')
# the knife: a short bright slide of the blade into the knock of the board
k=esc('1-103999-A-30');i=onset(k);knock=nz(fade(k[i:i+int(.16*SR)],.001,.1));blade=nz(band(cut(rate(gs,1.7),.12,.20),2500,12000));save('ck-chop',mix(.24,[(0,.30,fade(blade,.02,.02)),(.035,1,knock),(.035,.35,nz(rate(kit('foley-wood-touch'),.8)))]))
# an egg shell: three crackles of a fire close together
c=band(esc('1-17808-A-12'),900,12000);e=np.abs(c);p=[]
for _ in range(4):
    i=int(e.argmax());p.append(nz(fade(c[max(0,i-60):i+int(.06*SR)],.0005,.045)));e[max(0,i-3000):i+3000]=0
save('ck-crack',mix(.22,[(0,1,p[0]),(.028,.7,p[1]),(.055,.85,p[2]),(.10,.4,p[3])]))
w=esc('1-51433-A-17');save('ck-pour',fade(band(cut(w,.0,1.75),120,9000),.06,.4),.7)
v=band(esc('5-182010-A-36'),180,9000);save('ck-whirr',loop(rate(v,1.35),2.0),.5)
h=band(esc('1-32373-A-35'),55,900);save('ck-hum',loop(h,2.4),.6)
# the whisk: eight quick strokes of wire in a bowl
s=nz(band(gs,1500,9000));tk=nz(band(gt,1200,9000));P=[]
for j in range(8):
    t=j*.125;P+=[(t,.8+.2*rng.random(),fade(cut(rate(s,2.6+.3*(j%2)),.02,.12),.02,.05)),(t+.05,.10+.12*rng.random(),fade(cut(rate(tk,1.5+.2*rng.random()),0,.07),.001,.05))]
save('ck-whisk',fade(mix(1.0,P),.001,.02),.6)
save('ck-clink',fade(cut(rate(gt,1.12),0,.38),.001,.2),.6)
# popcorn: five small pops at different heights, cut apart by the game (every .2 s)
pp=[kit('pop-small-bubble'),kit('pop-small-out'),kit('pop-medium-out'),kit('pop-small-in'),kit('pop-small-out')];save('ck-pops',mix(1.0,[(j*.2,1,nz(fade(rate(x,[1,1.25,1.1,.9,.8][j]),.0005,.02))) for j,x in enumerate(pp)]))
save('ck-ding',fade(rate(kit('tone-ding-high'),1.0),.001,.3),.7)
save('ck-timer',fade(kit('time-timer'),.001,.2),.6)
save('ck-knob',fade(cut(kit('mechanical-ratchet-light'),0,.4),.001,.05),.6)
# ta-da: the brass section of a cartoon
r=lambda n:rd(n+'.wav');tb=[r('tenortbn_stac_%s_v3_rr1'%q) for q in('A#1','F2','D3')];st=[r('Sum_SHTrumpet_stac_%s_v3_rr1'%q) for q in('A#3','D4','F4')];su=[r('Sum_SHTrumpet_sus_%s_v3_rr1'%q) for q in('A#3','D4','F4')];P=[]
al=lambda x:nz(x[onset(x,0,.12):])
for x in tb:P+=[(0,.45,fade(cut(al(x),0,.17),.002,.06)),(.20,.75,al(x))]
for x in st:P+=[(0,.45,fade(cut(al(x),0,.17),.002,.06)),(.20,.5,al(x))]
for x in su:P+=[(.20,.55,fade(cut(al(x),0,.85),.01,.55))]
P.append((.20,.22,fade(cut(nz(r('cymbal-crash1_mp_rr1')),0,1.1),.001,.9)))
save('ck-tada',fade(mix(1.3,P),.001,.3),.8)
