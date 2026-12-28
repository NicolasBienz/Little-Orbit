"""Atlantis: the sea's own sound, the whales' songs and clicks, the hunters' voices (roar, growl and snarl are now made by tools/monsters/voices.py: do not write them from here). Everything is made here from noise, resonances and a few bubbles out of the CC0 SFX Kit.
python3 voices.py <sfx-kit/sounds folder> <out folder>   (writes 64 kbps mono mp3s)"""
import sys,glob,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample
KIT,OUT=sys.argv[1],sys.argv[2];FS=44100;rng=np.random.default_rng(11)
def lp(x,f,n=4):return sosfilt(butter(n,min(f,FS*.49),'low',fs=FS,output='sos'),x)
def hp(x,f,n=2):return sosfilt(butter(n,f,'high',fs=FS,output='sos'),x)
def bp(x,f,q=4):
    w=f/q;return sosfilt(butter(2,[max(20,f-w/2),min(FS*.49,f+w/2)],'band',fs=FS,output='sos'),x)
def noise(n):return rng.standard_normal(n)
def verb(x,rt=3.,wet=.5,dark=1500,pre=.02):
    n=int(rt*FS);t=np.arange(n)/FS;h=lp(noise(n)*np.exp(-6.9*t/rt),dark,2);h=np.concatenate([np.zeros(int(pre*FS)),h]);h/=np.sqrt((h**2).sum());y=np.concatenate([x,np.zeros(len(h)-1)]);return y+wet*fftconvolve(x,h)[:len(y)]
def spline(pts,n):
    """smooth curve through (t 0..1, value)"""
    from scipy.interpolate import PchipInterpolator as P
    a=np.array(pts,float);return P(a[:,0],a[:,1])(np.linspace(0,1,n))
def save(name,x,peak=.85,fade=.02):
    x=x/np.abs(x).max()*peak;k=int(fade*FS);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);w=f'/tmp/{name}.wav';sf.write(w,x,FS);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-b:a','64k',f'{OUT}/{name}.mp3'],check=True);print(name,round(len(x)/FS,2),'s',os.path.getsize(f'{OUT}/{name}.mp3')//1024,'KB')
def kit(n):
    p=glob.glob(f'{KIT}/**/{n}.wav',recursive=True)[0];x,f=sf.read(p);x=x.mean(1) if x.ndim>1 else x;return resample(x,int(len(x)*FS/f))
def slow(x,k):return resample(x,int(len(x)*k))
bub=[kit(n) for n in('pop-small-bubble','pop-medium-bubble','pop-large-bubble')]
# ---- whales: a bowed, breathy voice gliding slowly, its resonances moving with it
def moan(sec,f0,fm=((0,300,760,1350),(1,360,900,1500)),br=.05):
    n=int(sec*FS);f=spline(f0,n)*(1+.006*np.sin(2*np.pi*4.3*np.arange(n)/FS)*spline([(0,0),(.4,1),(1,.6)],n));f*=1+.004*lp(noise(n),6)/.02*.05;ph=2*np.pi*np.cumsum(f)/FS;src=np.zeros(n)
    F=[spline([(a[0],a[i]) for a in fm],n) for i in(1,2,3)]
    for h in range(1,26):
        fh=f*h;g=sum(A/(1+((fh-c)/(c*w))**2) for c,w,A in((F[0],.28,1.),(F[1],.20,.55),(F[2],.18,.25)))+.05;src+=np.sin(ph*h+rng.uniform(0,6))*g/h**.45*(fh<4500)
    src+=br*bp(noise(n),900,1.5)*3;env=np.clip(spline([(0,0),(.12,.8),(.35,1),(.7,.75),(1,0)],n),0,1);return src*env
def song():
    parts=[(3.0,[(0,150),(.3,235),(.65,215),(1,120)]),(2.2,[(0,310),(.25,420),(.6,300),(1,250)]),(3.4,[(0,95),(.2,110),(.55,175),(.8,240),(1,205)]),(1.5,[(0,520),(.5,610),(1,380)])];x=np.zeros(int(11.5*FS));t=.1
    for d,f in parts:
        m=moan(d,f);i=int(t*FS);x[i:i+len(m)]+=m;t+=d*.82
    return lp(verb(x,3.6,.9,1100),2600)
save('atl-whale-song',song(),.8,.05)
n=int(1.6*FS);x=np.zeros(n)
for i,t in enumerate(np.linspace(.02,1.15,7)):
    k=int(.05*FS);tt=np.arange(k)/FS;c=np.exp(-tt*140)*(np.sin(2*np.pi*2400*tt)+.7*np.sin(2*np.pi*3900*tt)+.8*np.sin(2*np.pi*900*tt)*np.exp(-tt*40))+.3*noise(k)*np.exp(-tt*400);j=int(t*FS);x[j:j+k]+=c*(1-.06*i)
save('atl-whale-click',lp(verb(x,1.4,.35,2600),6000)[:int(2.2*FS)],.7)
# ---- the hunters: rough breath through a big throat
def beast(sec,f0,form,rough=32,dirt=3.,air=.5,env=((0,0),(.08,1),(.55,.85),(1,0))):
    n=int(sec*FS);t=np.arange(n)/FS;f=spline(f0,n)*(1+.05*lp(noise(n),14)/lp(noise(n),14).std());ph=np.cumsum(f)/FS;saw=2*(ph%1)-1;sub=np.sign(np.sin(2*np.pi*ph*.5))*.5;r=.55+.45*np.sin(2*np.pi*np.cumsum(rough*(1+.25*lp(noise(n),5)/lp(noise(n),5).std()))/FS);src=(saw+sub)*.8+air*hp(noise(n),180)*r;out=np.zeros(n)
    for c,q,g in form:out+=g*bp(src,c,q)
    out=np.tanh(out/out.std()*dirt*.5)*np.clip(spline(env,n),0,1);out+=.5*np.sin(2*np.pi*np.cumsum(spline(f0,n)*.5)/FS)*np.clip(spline(env,n),0,1);return out
def bubbles(n,k,lo=.5,hi=1.6,seed=1):
    q=np.random.default_rng(seed);x=np.zeros(n)
    for _ in range(k):
        b=slow(bub[q.integers(3)],q.uniform(lo,hi));i=int(q.beta(1.3,2)*max(1,n-len(b)));m=min(len(b),n-i);x[i:i+m]+=b[:m]*q.uniform(.15,1)
    return x
r=beast(2.7,[(0,46),(.15,72),(.5,58),(1,34)],((210,3,1.),(520,4,.8),(980,5,.5),(2100,4,.22)),34,3.2,.7);r+=.45*bubbles(len(r),46,.9,2.6,2)*r.std();save('atl-roar',lp(verb(r,2.6,.6,900),3400)[:int(4.2*FS)],.9,.03)
r=beast(1.5,[(0,88),(.2,124),(.6,96),(1,66)],((320,4,1.),(780,5,.8),(1500,5,.5),(2700,4,.3)),47,2.6,.8);r+=.35*bubbles(len(r),30,.6,1.6,3)*r.std();save('atl-snarl',lp(verb(r,1.5,.4,1400),4200)[:int(2.3*FS)],.85)
r=beast(2.4,[(0,38),(.4,46),(1,33)],((150,3,1.),(390,4,.7),(820,5,.25)),21,1.8,.35,((0,0),(.25,.9),(.7,.8),(1,0)));save('atl-growl',lp(verb(r,1.8,.5,700),1800)[:int(3.4*FS)],.8,.05)
# a bite: something breaks, water rushes in
k=int(.9*FS);tt=np.arange(k)/FS;c=np.zeros(k)
for t,a in((.0,1.),(.028,.7),(.07,.5),(.12,.35)):
    j=int(t*FS);m=k-j;c[j:]+=a*(bp(noise(m),1300,1.2)*np.exp(-tt[:m]*70)+.9*np.sin(2*np.pi*(120-60*np.clip(tt[:m]*6,0,1))*tt[:m])*np.exp(-tt[:m]*22))
c+=.35*lp(noise(k),700)*np.exp(-tt*6)+.6*bubbles(k,22,.5,1.4,5)*c.std();save('atl-bite',verb(c,.9,.25,1800)[:int(1.5*FS)],.9,.003)
# the swordfish: its blade warming up, then the rush
k=int(1.0*FS);tt=np.arange(k)/FS;f=spline([(0,180),(1,960)],k);c=sum(np.sin(2*np.pi*np.cumsum(f*m)/FS+i)*g for i,(m,g) in enumerate(((1,.8),(1.5,.5),(2.01,.45),(3.02,.3),(4.98,.18))))*spline([(0,0),(.8,.8),(1,1)],k)*(.6+.4*np.sin(2*np.pi*np.cumsum(spline([(0,8),(1,38)],k))/FS));c+=.6*bp(noise(k),1800,2)*spline([(0,0),(1,1)],k);save('atl-charge',lp(verb(c,.8,.3,3000),6000)[:int(1.25*FS)],.55)
k=int(1.1*FS);c=np.zeros(k);nz=noise(k);tt=np.arange(k)/FS;fc=spline([(0,300),(.25,1500),(1,240)],k)
for i in range(0,k,441):
    m=min(k-i,882);w=np.hanning(m) if m>8 else np.zeros(m);c[i:i+m]+=bp(nz[i:i+m],fc[i],1.4)*w if m>200 else 0
c*=spline([(0,0),(.18,1),(.5,.5),(1,0)],k);c+=.35*bubbles(k,26,.4,1.1,7)*c.std();save('atl-dash',lp(verb(c,.7,.25,1500),3800)[:int(1.5*FS)],.8)
# breathing out through the helmet's valve
for i in range(1,4):
    n=int(1.5*FS);x=np.zeros(n);q=np.random.default_rng(20+i);t=.03
    while t<1.05:
        b=slow(bub[q.integers(3)],q.uniform(.55,1.5)*(1-.25*t));j=int(t*FS);m=min(len(b),n-j);x[j:j+m]+=b[:m]*q.uniform(.35,1)*(1-t*.75);t+=q.exponential(.045)+.012
    x+=.10*lp(noise(n),500)*np.exp(-np.arange(n)/FS*2.2)*x.std()*6;save(f'atl-breath-{i}',lp(x,3600),.6)
# ---- the sea itself: a loop. Slow swells of deep noise, far-off creaks, a few bubbles
n=int(20*FS);t=np.arange(n)/FS
def loopn(f,seed):
    q=np.random.default_rng(seed);X=np.fft.rfft(q.standard_normal(n));fr=np.fft.rfftfreq(n,1/FS);return np.fft.irfft(X*f(fr),n)
a=loopn(lambda f:1/np.maximum(f,28)**1.15*(f>24)/(1+(f/420)**2),1);a/=a.std();b=loopn(lambda f:np.exp(-((f-310)/120)**2),2);b/=b.std();c=loopn(lambda f:np.exp(-((f-820)/260)**2),3);c/=c.std()
x=a*(.8+.2*np.sin(2*np.pi*t/20*2))+.16*b*(.5+.5*np.sin(2*np.pi*t/20*3+1))+.045*c*(.5+.5*np.sin(2*np.pi*t/20*5+2));y=np.zeros(n);q=np.random.default_rng(9)
for s,d,f in((2.5,2.6,[(0,74),(.5,92),(1,70)]),(10.4,3.2,[(0,132),(.4,118),(1,149)]),(15.8,2.2,[(0,60),(1,82)])):
    m=moan(d,f,br=.12)*.5;j=int(s*FS);y[j:j+len(m)]+=m[:n-j]
for _ in range(17):
    g=slow(bub[q.integers(3)],q.uniform(.7,1.9));j=int(q.uniform(0,n-len(g)));y[j:j+len(g)]+=g*q.uniform(.05,.28)
v=verb(y,3.2,1.1,800);w=v[:n].copy();w[:len(v)-n]+=v[n:];x=x/x.std()+1.1*lp(w,1500)/(np.abs(w).max())*1.6;x=x/np.abs(x).max()*.6;sf.write('/tmp/atl-sea.wav',x,FS);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/atl-sea.wav','-ac','1','-b:a','56k',f'{OUT}/atl-sea.mp3'],check=True);print('atl-sea',os.path.getsize(f'{OUT}/atl-sea.mp3')//1024,'KB')
