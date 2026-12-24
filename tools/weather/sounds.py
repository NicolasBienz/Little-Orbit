"""The weather's sounds (13e4), made from the game's own recordings (sounds/, CC0) and shaped noise; no scipy needed.
python3 tools/weather/sounds.py [out folder]      rain: some 1500 single drips and splashes over a soft hiss · wind: noise through moving bands, with gusts · thunder: a slam and deep impacts, slowed down, rolling away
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
n=int(7.5*FS);y=np.zeros(n);D=[rd('props-drip'),rd('props-splash')];parts=[]
for d in D:
    e=np.abs(d);k=int(.004*FS);e=np.convolve(e,np.ones(k)/k,'same');pk=np.argsort(-e)
    for p in pk:
        if all(abs(p-q)>.05*FS for _,q in parts) and e[p]>.12*e.max():parts.append((d,p))
        if len(parts)>9:break
grains=[fade(d[max(0,p-int(.004*FS)):p+int(.055*FS)],.001,.035) for d,p in parts]
for i in range(1500):
    g=grains[rng.integers(len(grains))];k=rng.uniform(1.1,3.2);z=pitch(g,k);z=filt(np.pad(z,(0,400)),500 if k<1.6 else 900,9500);ring(y,z*rng.uniform(.10,1)**2.2*.9,rng.uniform(0,n))
for i in range(26):ring(y,pitch(grains[rng.integers(len(grains))],rng.uniform(.75,1.05))*rng.uniform(.25,.5),rng.uniform(0,n))
h=rng.standard_normal(n);hs=filt(h,1500,7500,.8);bd=filt(rng.standard_normal(n),220,900,.8);y=y/y.std()+hs/hs.std()*.62*(.8+.4*slow(n,1.2))+bd/bd.std()*.30*(.7+.6*slow(n,.8));save('wx-rain',np.tanh(y/y.std()*.32),.7)
# wind: three bands that swell on their own, a faint whistle in the gusts
n=int(11*FS);G=slow(n,.55)**1.4;w=np.zeros(n)
for lo,hi,a,hz in((70,240,1.0,.5),(220,620,.85,.8),(550,1500,.42,1.3),(1300,3600,.12,2.0)):
    b=filt(rng.standard_normal(n),lo,hi,.6);w+=b/b.std()*a*(.25+.75*G*(.45+.55*slow(n,hz)*1.3))
for f0 in(430,655):
    X=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/FS);b=np.fft.irfft(X*np.exp(-((f-f0)/22)**2),n);w+=b/b.std()*.17*np.clip(G-.45,0,1)*1.7*slow(n,.7)
save('wx-wind',w,.72,'56k',24000)
# thunder
def verb(x,sec,dark):
    m=int(sec*FS);h=filt(rng.standard_normal(m),40,dark,.6)*np.exp(-4.6*np.arange(m)/m);N=len(x)+m;return np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h/np.sqrt((h**2).sum()),N),N)
S,B,I,H=rd('cinematic-slam-massive'),rd('bass-rumble-short'),rd('impact-deep-hard'),rd('impact-heavy-soft')
for k,(sec,cr,rate) in enumerate(((4.6,1.,.62),(5.2,.25,.5),(3.9,.6,.7)),1):
    n=int(sec*FS);x=np.zeros(n)
    def put(s,at,g):
        i=int(at*FS);m=min(len(s),n-i);x[i:i+m]+=s[:m]*g
    if cr>.5:
        for j in range(16):put(filt(pitch(I,rng.uniform(.9,1.9)),300,4200),.02+.05*j*rng.uniform(.5,1.4),cr*.40*rng.uniform(.3,1)*np.exp(-j*.12))   # the crack
    put(pitch(S,rate),.05,1.)
    for j in range(13):at=.2+(sec-1.7)*(j/13)**1.15+rng.uniform(0,.2);put(filt(pitch(B if j%2 else H,rng.uniform(.32,.6)),30,rng.uniform(240,700)),at,rng.uniform(.35,.95)*np.exp(-at*.55)*1.3)
    rm=filt(rng.standard_normal(n),35,190,.6);t=np.arange(n)/FS;x+=rm/rm.std()*.13*np.exp(-t*.75)*np.clip(t/.15,0,1)*(.4+1.2*slow(n,5));z=verb(x,2.0,1300)[:n];x=x/np.abs(x).max()+.75*z/np.abs(z).max();md=filt(x,130,1500,.6);x=.30*x/x.std()+1.0*md/md.std();x=x/np.abs(x).max()*1.6;save(f'wx-thunder{k}',fade(np.tanh(x*1.5),.004,1.2),.88,'48k',22050)
# a step in the snow: it squeaks and crumbles as the weight comes on
P,F=rd('foley-paper-slide'),rd('foley-fabric-slide')
for k in range(4):
    n=int(.30*FS);x=np.zeros(n);t=np.arange(n)/FS;en=np.clip(t/.03,0,1)*np.exp(-np.clip(t-.06,0,1)*13)+.45*np.exp(-((t-.17)/.035)**2)
    for i in range(170):
        s=P if rng.random()<.6 else F;j=rng.integers(0,len(s)-900);g=s[j:j+int(rng.uniform(.004,.012)*FS)];g=pitch(g*np.hanning(len(g)),rng.uniform(.55,1.25));a=rng.beta(1.5,3.2)*(n-len(g)-1);x[int(a):int(a)+len(g)]+=g*rng.uniform(.2,1)*en[int(a)]
    c=filt(rng.standard_normal(n),500,2600,.6);x=x/x.std()*.8+c/c.std()*.35*en*(.4+1.2*slow(n,90));lo=filt(rng.standard_normal(n),90,260);x+=lo/lo.std()*.5*np.exp(-((t-.05)/.03)**2);save(f'wx-snow{k+1}',fade(filt(x,120,6500),.003,.06),.7,'64k',32000)
