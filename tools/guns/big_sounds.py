"""Sounds of the machine guns and bazookas (src/js/13zx-guns-d*.js) -> sounds/gd-*.mp3
PYTHONPATH=<numpy scipy soundfile> python3 tools/guns/big_sounds.py <folder> sounds      # <folder>/esc = the clips below, <folder>/kit = github.com/wyzowl/sfx-kit
Everything is a real recording, all CC0; which clip became what: tools/guns/sounds.md. Printed: name, seconds, loudness in dB(A) and bytes."""
import sys,os,subprocess,tempfile,glob
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample_poly,sosfilt
SR=32000;src,out=sys.argv[1:3];rng=np.random.default_rng(11);Z={}
def load(p):
    if p not in Z:
        x,r=sf.read(p);x=x if x.ndim==1 else x.mean(1);g=np.gcd(int(r),SR);Z[p]=resample_poly(x,SR//g,int(r)//g)
    return Z[p]
def esc(n,a,b,rate=1.):return rs(load(f'{src}/esc/{n}.wav')[int(a*SR):int(b*SR)],rate)
def kit(n,rate=1.):return rs(load(glob.glob(f'{src}/kit/sounds/*/{n}.wav')[0]),rate)
def rs(x,rate):return x if rate==1 else np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
def flt(x,lo=None,hi=None,o=3):
    if lo:x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x)
    return x
def nz(x):return x/(np.abs(x).max()+1e-9)
def env(x,a=.001,tail=.1,hold=0.):
    n=len(x);t=np.arange(n)/SR;return x*np.minimum(1,t/a)*np.where(t<hold,1,np.exp(-(t-hold)/tail))*np.minimum(1,(n-np.arange(n))/(SR*.012))
def mix(d,*L):
    y=np.zeros(int(d*SR))
    for at,g,x in L:
        i=int(at*SR);k=min(len(x),len(y)-i)
        if k>0:y[i:i+k]+=g*x[:k]
    return y
def soft(x,k=1.6):return np.tanh(nz(x)*k)/np.tanh(k)
def loop(x,f=.25):
    """end runs into the beginning"""
    n=int(f*SR);w=np.sqrt(np.linspace(0,1,n));y=x[:-n].copy();y[:n]=y[:n]*w+x[-n:]*w[::-1];return y
def hit(x,pre=.004):
    """cut so that the bang is at once there"""
    e=np.abs(x);i=int(np.argmax(e>.3*e.max()));return x[max(0,i-int(pre*SR)):]
def dba(x):
    X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;f=np.fft.rfftfreq(len(x),1/SR);f2=f*f;A=(12194**2*f2*f2)/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2)+1e-9)*1.2589
    return 10*np.log10((X*A*A).sum()/X.sum()*np.mean(x**2)+1e-12)
def put(n,x,pk=.9):
    x=nz(x)*pk;t=tempfile.mktemp('.wav');sf.write(t,x,SR);p=os.path.join(out,n+'.mp3');subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-b:a','64k',p],check=True);os.remove(t);print(f'{n:12s}{len(x)/SR:6.2f}{dba(x):7.1f}{os.path.getsize(p):8d}')
clack=lambda r=1:nz(kit('mechanical-switch-heavy',r))
# six guns, six voices: a firework's crack for the shot, its own metal behind it
A=lambda:hit(esc('5-160614-F-48',1.38,1.95));B=lambda:hit(esc('5-160614-A-48',2.35,2.60));C=lambda:hit(esc('2-117616-A-48',1.14,1.70));D=lambda:hit(esc('2-117616-A-48',1.90,2.30));E=lambda:hit(esc('1-160563-B-48',2.40,3.05));G=lambda:hit(esc('5-160614-G-48',.51,.88))
body=lambda r,t:env(soft(hit(esc('2-117615-D-48',1.95,3.2,r)),2.0),tail=t)# the low end every shot stands on
put('gd-pan',  mix(.36,(0,.75,body(1.7,.075)),(0,1,env(soft(rs(A(),.86)),tail=.075)),(.035,.30,clack(1.1)),(.05,.16,nz(kit('click-clip-firm',.8)))))
put('gd-belt', mix(.32,(0,.80,body(2.1,.060)),(0,1,env(soft(B(),1.9),tail=.060)),(.030,.26,nz(kit('mechanical-latch-heavy',1.5))[1800:])))
put('gd-top',  mix(.38,(0,1,env(soft(rs(C(),.92)),tail=.085)),(0,.35,nz(kit('impact-medium-firm',.8))),(.05,.28,clack(.9))))
put('gd-saw',  mix(.20,(0,1,env(soft(rs(D(),1.12),2.2),tail=.036)),(.018,.22,clack(1.7))))
put('gd-water',mix(.46,(0,1,env(soft(rs(E(),1.05)),tail=.095)),(0,.5,env(flt(nz(kit('impact-deep-firm',1.2)),hi=900),tail=.10)),(.05,.22,clack(.75))))
put('gd-six',  mix(.18,(0,.60,body(2.6,.034)),(0,1,env(soft(rs(G(),1.0),2.4),tail=.034)),(.012,.18,clack(1.9))))
# a rocket leaves: a thump, a rush of air out of both ends, a fizz that gets away
bm=lambda r=1:hit(esc('2-117615-C-48',3.32,4.9,r));fz=lambda a,b,r=1:flt(esc('2-117615-A-48',a,b,r),lo=500)
put('gd-rocket1',mix(1.5,(0,1,env(soft(bm()),tail=.30,hold=.03)),(.0,.75,env(nz(kit('whoosh-slow-hard',1.5))[4000:],a=.02,tail=.45)),(.05,.35,env(nz(fz(.8,2.3)),a=.03,tail=.4))))
put('gd-rocket2',mix(1.1,(0,1,env(soft(rs(hit(esc('2-117615-D-48',1.95,3.2)),1.25)),tail=.18,hold=.02)),(0,.7,env(nz(kit('whoosh-medium-hard',1.0))[3000:],a=.01,tail=.30)),(.03,.3,env(nz(fz(.9,2.0,1.3)),a=.02,tail=.3))))
put('gd-pop',  mix(.42,(0,1,env(nz(kit('pop-large-out',.62)),tail=.11)),(0,.8,env(soft(bm(1.5)),tail=.07)),(.02,.2,nz(kit('pop-medium-out',.8)))))
f=nz(flt(esc('2-141682-B-36',.4,3.0,1.25),lo=350));put('gd-fly',loop(f*.8+.35*nz(fz(.3,2.4))[:len(f)] if len(fz(.3,2.4))>=len(f) else f,.3)[:int(1.6*SR)],.7)
# explosions: boom, body, crumbs that come down
cr=mix(1.3,*[(.25+rng.random()*.8,.05+.10*rng.random(),nz(kit(rng.choice(['impact-light-hard','impact-light-firm','impact-light-soft']),.7+.6*rng.random()))) for _ in range(26)])
put('gd-boom1',mix(1.7,(0,1,env(soft(rs(E(),.62),2.4),tail=.30,hold=.05)),(0,.8,env(nz(kit('impact-deep-hard',.75)),tail=.45)),(.02,.5,env(soft(rs(bm(),.8)),tail=.5)),(.1,1,cr)))
put('gd-boom2',mix(1.5,(0,1,env(soft(hit(esc('2-117615-B-48',1.25,2.3,.8)),2.2),tail=.28,hold=.04)),(0,.7,env(nz(kit('impact-deep-firm',.8)),tail=.4)),(.08,1,cr[::-1][::1][:SR])))
# things that go round
m=load(f'{src}/esc/2-141682-A-36.wav');on=int(np.argmax(np.abs(m)>.05)/SR*100)/100;print('switch at',on)
q=nz(flt(esc('2-141682-B-36',.5,3.4,.62),lo=70,hi=5200));k=np.arange(len(q))/SR;put('gd-motor',loop(q*(.72+.28*np.abs(np.sin(np.pi*25*k))),.4)[:int(2.4*SR)],.7)
c=lambda r:nz(kit('click-clip-firm',r));put('gd-links',mix(.62,*[(.045*i+.012*rng.random(),.45+.4*rng.random(),c(.8+.5*rng.random())) for i in range(11)],(.52,.5,nz(kit('impact-light-firm',1.1)))),.8)
put('gd-case', mix(.34,(0,.8,c(1.55)),(.085,.5,c(1.8)),(.15,.32,c(1.68)),(.20,.2,c(1.9)),(.24,.12,c(1.75))),.7)
# the kettle: a real hiss, and the same hiss through a spout for the whistle
h=esc('4-264453-A-34',.86,1.35);h=np.tile(nz(h)[int(.03*SR):int(.33*SR)],6);h=loop(np.convolve(h,[1],'same'),.1);st=nz(flt(h,lo=900,hi=9000));put('gd-steam',env(st[:int(.55*SR)],a=.05,tail=.18),.6)
n=nz(esc('2-141682-B-36',.5,3.2));w=sum(g*sosfilt(butter(2,[f0*.993,f0*1.007],'bp',fs=SR,output='sos'),n) for f0,g in((1480,1),(2230,.5),(2975,.35)));put('gd-whistle',loop(nz(w)+.10*st[:len(w)] if len(st)>=len(w) else nz(w),.4)[:int(1.8*SR)],.6)
# teeth
put('gd-chomp',mix(.34,(0,1,nz(kit('impact-heavy-firm',1.25))),(.004,.7,nz(kit('mechanical-shutter-heavy',.8))),(.05,.3,nz(kit('impact-medium-hard',.8)))))
