"""The weather's sounds (13e4). Rain and thunder are real recordings (rec/, all CC0, see rec/README.md); wind and snow are made from the game's own sounds (sounds/, CC0) and shaped noise; no scipy needed.
python3 tools/weather/sounds.py [out folder]      wx-rain: soft rain, out of doors · wx-pour: a downpour, laid over it when it rains hard · wx-thunder1, 2 close, 3, 4 far off · wind: noise through moving bands, with gusts
snow: a shoe pressing into it, from grains of paper and cloth"""
import os,subprocess,sys,tempfile,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(HERE,'..','..','sounds');OUT=sys.argv[1] if len(sys.argv)>1 else SRC;FS=44100;rng=np.random.default_rng(7)
def rd(n):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{SRC}/{n}.mp3','-f','f32le','-ac','1','-ar',str(FS),'-'],capture_output=True,check=True).stdout;x=np.frombuffer(b,'<f4').astype(float);x=x/np.abs(x).max();i=np.flatnonzero(np.abs(x)>.03);return x[max(0,i[0]-60):i[-1]+400]
def filt(x,lo=0,hi=1e9,s=.35):
    """band by FFT with soft edges (s: how soft, in octaves)"""
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/FS)+1e-3;g=np.ones(len(f))
    if lo>0:g*=1/(1+(lo/f)**(2/s))
    if hi<1e8:g*=1/(1+(f/hi)**(2/s))
    return np.fft.irfft(X*g,len(x))
def pitch(x,k):return np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
def fade(x,a=.003,b=.05):
    x=x.copy();i,j=int(a*FS)+1,min(len(x)//2,int(b*FS));x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**1.5;return x
def slow(n,hz):
    """a slow wandering line 0..1, the same at its end as at its beginning"""
    k=max(3,int(n/FS*hz));p=rng.uniform(0,1,k);p=np.concatenate([p,p[:1]]);t=np.linspace(0,k,n,endpoint=False);i=t.astype(int);f=t-i;f=f*f*(3-2*f);return p[i]*(1-f)+p[i+1]*f
def save(n,x,peak=.8,rate='64k',sr=32000):
    x=x/np.abs(x).max()*peak
    with tempfile.NamedTemporaryFile(suffix='.raw') as t:
        t.write(x.astype('<f4').tobytes());t.flush();p=f'{OUT}/{n}.mp3';subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(FS),'-ac','1','-i',t.name,'-ar',str(sr),'-ac','1','-b:a',rate,p],check=True)
    print(n,round(len(x)/FS,2),'s',os.path.getsize(p))
# everything below is made on a ring (what runs over the end comes in at the beginning), so the loops have no seam
def ring(y,x,at):
    i=(int(at)+np.arange(len(x)))%len(y);np.add.at(y,i,x)
# ---- rain and thunder: real recordings, all CC0 (rec/, listed there); nothing drips or splashes on its own (the user's rule: realistic rain, and quiet)
def rec(n):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{HERE}/rec/{n}.ogg','-f','f32le','-ac','1','-ar',str(FS),'-'],capture_output=True,check=True).stdout;return np.frombuffer(b,'<f4').astype(float)
def nrm(x):return x/np.sqrt(np.mean(x*x))
def even(y,win=.6):
    """the slow ups and downs taken out"""
    w=int(win*FS);k=np.hanning(w);k/=k.sum();e=np.sqrt(np.convolve(np.concatenate([y[-w:]**2,y**2,y[:w]**2]),k,'same')[w:-w]);return y*(e.mean()/e)**.8
def calm(x,k=2.4):
    """single loud drops pulled down to the level of the rain round them, in four bands, so nothing pumps"""
    out=np.zeros(len(x))
    for lo,hi in((0,600),(600,2000),(2000,6000),(6000,1e9)):
        b=filt(x,lo,hi);w=int(.004*FS);e=np.sqrt(np.convolve(b*b,np.ones(w)/w,'same')+1e-12);W=int(.5*FS);at=np.arange(0,len(e),2000);m=np.interp(np.arange(len(e)),at,[np.median(e[max(0,i-W):i+W:40]) for i in at])
        h=np.hanning(80);out+=b*np.convolve(np.minimum(1,k*m/e)**.8,h/h.sum(),'same')
    return out
def weave(x,sec,seg=(1.3,2.4),fd=.45):
    """one long even piece of rain out of stretches of a recording, laid over each other with equal-power fades on a ring: no seam, and nothing you hear come back"""
    n=int(sec*FS);y=np.zeros(n);F=int(fd*FS);t=np.linspace(0,np.pi/2,F);L=[];at=0;last=None
    while sum(L)<sec-1.2:L.append(rng.uniform(*seg))
    for l in L:
        m=int(l*sec/sum(L)*FS)+F
        for _ in range(60):
            i=rng.integers(0,len(x)-m)
            if last is None or abs(i-last)>.9*FS:break
        last=i;s=x[i:i+m].copy();s[:F]*=np.sin(t);s[-F:]*=np.cos(t);ring(y,s,at);at+=m-F
    return y
def put(n,x,rms,rate='64k',sr=32000):
    """by loudness, not by peak: the few highest peaks are rounded off"""
    x=nrm(x)*rms;a=np.abs(x);x=np.where(a>.55,np.sign(x)*(.55+.33*np.tanh((a-.55)/.33)),x);save(n,x,np.abs(x).max(),rate,sr)
rain=lambda n:nrm(calm(rec(n)[int(.03*FS):-int(.03*FS)]))
put('wx-rain',filt(nrm(even(weave(rain('rain-soft'),14)))+.42*nrm(even(weave(rain('rain-woods'),14))),90,12500,.5),.14)
put('wx-pour',filt(nrm(even(weave(rain('rain-heavy'),12)))+.5*nrm(even(weave(rain('rain-steady'),12))),70,9000,.6),.14)
def verb(x,sec,dark):
    m=int(sec*FS);h=filt(rng.standard_normal(m),40,dark,.6)*np.exp(-4.6*np.arange(m)/m);N=len(x)+m;return np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h/np.sqrt((h**2).sum()),N),N)
def roll(x,a,b,sec,dark,hold,wet,lo=32,hi=5000):
    """a stretch (a..b s) of a recorded thunder; from `hold` on it dies away, and what the recording cuts off goes on rolling in the hills"""
    s=x[int(a*FS):int(b*FS)].copy();k=int(.02*FS);s[:k]*=np.linspace(0,1,k);n=len(s);t=np.arange(n)/FS;T=b-a;s*=np.cos(np.clip((t-hold)/(T-hold),0,1)*np.pi/2)**1.2;z=verb(s,sec-T*.5,dark);m=int(sec*FS);y=np.zeros(m);y[:min(m,n)]=s[:m]
    z=np.pad(z[:m],(0,max(0,m-len(z))));y+=wet*z*np.sqrt(np.mean(s*s)/np.mean(z[:n]**2));f=int(1.2*FS);y[-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2;return filt(y,lo,hi,.5)
# 1, 2 close by (a crack; a long one with many strokes), 3, 4 far off
put('wx-thunder1',roll(rec('thunder-crack'),1.12,5.0,6.4,700,1.4,.55),.062)
put('wx-thunder2',roll(rec('thunder-long'),3.72,12.6,9.4,500,4.6,.25),.13)
put('wx-thunder3',roll(rec('thunder-far1'),.35,4.6,7.0,420,2.2,.8),.066)
put('wx-thunder4',roll(rec('thunder-far2'),.7,5.0,7.0,260,2.6,.8),.13)
# wind: three bands that swell on their own, a faint whistle in the gusts
n=int(11*FS);G=slow(n,.55)**1.4;w=np.zeros(n)
for lo,hi,a,hz in((70,240,1.0,.5),(220,620,.85,.8),(550,1500,.42,1.3),(1300,3600,.12,2.0)):
    b=filt(rng.standard_normal(n),lo,hi,.6);w+=b/b.std()*a*(.25+.75*G*(.45+.55*slow(n,hz)*1.3))
for f0 in(430,655):
    X=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/FS);b=np.fft.irfft(X*np.exp(-((f-f0)/22)**2),n);w+=b/b.std()*.17*np.clip(G-.45,0,1)*1.7*slow(n,.7)
save('wx-wind',w,.72,'56k',24000)
# a step in the snow: it squeaks and crumbles as the weight comes on
P,F=rd('foley-paper-slide'),rd('foley-fabric-slide')
for k in range(4):
    n=int(.30*FS);x=np.zeros(n);t=np.arange(n)/FS;en=np.clip(t/.03,0,1)*np.exp(-np.clip(t-.06,0,1)*13)+.45*np.exp(-((t-.17)/.035)**2)
    for i in range(170):
        s=P if rng.random()<.6 else F;j=rng.integers(0,len(s)-900);g=s[j:j+int(rng.uniform(.004,.012)*FS)];g=pitch(g*np.hanning(len(g)),rng.uniform(.55,1.25));a=rng.beta(1.5,3.2)*(n-len(g)-1);x[int(a):int(a)+len(g)]+=g*rng.uniform(.2,1)*en[int(a)]
    c=filt(rng.standard_normal(n),500,2600,.6);x=x/x.std()*.8+c/c.std()*.35*en*(.4+1.2*slow(n,90));lo=filt(rng.standard_normal(n),90,260);x+=lo/lo.std()*.5*np.exp(-((t-.05)/.03)**2);save(f'wx-snow{k+1}',fade(filt(x,120,6500),.003,.06),.7,'64k',32000)
