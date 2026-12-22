"""The marmot's yodels, sung with a real human voice. Syllables come from the public-domain (CC0) Thorsten voice recordings (Piper voice model
de-thorsten-low, github.com/rhasspy/piper release v0.0.2), taken apart with the WORLD vocoder and put back together on a yodel melody: full chest voice on
the low o/a notes, a sudden break into head voice on the high i/u notes, scoops, vibrato, then a wooden valley's echo.
pip install pyworld soundfile onnxruntime scipy; python3 make_yodel.py <folder with de-thorsten-low.onnx(.json)> <out folder>"""
import sys,json,numpy as np,pyworld as pw,onnxruntime as ort,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
from scipy.ndimage import gaussian_filter1d
D,OUT=sys.argv[1],sys.argv[2];FS=16000;FP=2.5
J=json.load(open(D+'/de-thorsten-low.onnx.json'));IDS=J['phoneme_id_map'];S=ort.InferenceSession(D+'/de-thorsten-low.onnx',providers=['CPUExecutionProvider'])
rng=np.random.default_rng(3)
def say(ph,ls=1.6):
    ids=list(IDS['^'])+[0]
    for c in ph:ids+=list(IDS[c])+[0]
    ids+=list(IDS['$'])
    a=S.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([.35,ls,.3],np.float32)})[0].squeeze()
    return a.astype(np.float64)
SY={}
def syl(ph):
    """one syllable as WORLD frames: (consonant frames, steady vowel frames)"""
    if ph in SY:return SY[ph]
    x=say(ph+'.');f0,t=pw.harvest(x,FS,f0_floor=60,f0_ceil=320,frame_period=FP);f0=pw.stonemask(x,f0,t,FS);sp=pw.cheaptrick(x,f0,t,FS,fft_size=1024);ap=pw.d4c(x,f0,t,FS,fft_size=1024)
    e=10*np.log10(sp.mean(1)+1e-12);v=(f0>0)&(e>e.max()-14);i=np.where(v)[0];a,b=i[0],i[-1]
    st=max(0,a-int(70/FP)) if ph[0] in 'hdlrj' else a;n=b-a;lo,hi=a+int(n*.38),a+int(n*.68)
    on=np.arange(st,lo);SY[ph]=(sp[on],ap[on],sp[lo:hi],ap[lo:hi],e.max());return SY[ph]
F=np.linspace(0,FS/2,513)
def warp(s,k):
    """formants k times higher: a smaller throat"""
    q=np.clip(F/k,0,FS/2);return np.array([np.exp(np.interp(q,F,np.log(r+1e-16))) for r in s])
def sing(notes,shift=1.13):
    """notes: (phonemes, midi, seconds, 'c' chest | 'h' head [, vibrato])"""
    SP=[];AP=[];F0=[];AM=[];prev=None
    for q,nt in enumerate(notes):
        ph,m,d,reg=nt[:4];vib=nt[4] if len(nt)>4 else (.35 if d>.4 else .08);cs,ca,vs,va,pk=syl(ph);n=int(d*1000/FP);nc=min(len(cs),int(n*.42),int(75/FP) if ph[0] in 'dlrj' else int(60/FP))
        cs,ca=cs[-nc:],ca[-nc:];nv=n-nc
        # hold the vowel by wandering back and forth over its steady part, never the same frame order twice
        pos=np.zeros(nv);p=0.;w=1.
        for i in range(nv):
            pos[i]=p;p+=w*.6
            if p>=len(vs)-1:p=len(vs)-1;w=-1
            if p<=0:p=0;w=1
        ix=pos.astype(int);s=np.vstack([cs,gaussian_filter1d(vs[ix],3,axis=0)]);a=np.vstack([ca,va[ix]]);s=s/10**(pk/10)
        s=warp(s,shift*(1.06 if reg=='h' else 1.))
        if reg=='h':
            # head voice: the folds barely touch. Strong lowest tone, much weaker overtones, air in the sound
            f0=440*2**((m-69)/12);tilt=10**(-(np.clip(F-f0*1.2,0,None)/1000*2.6)/10);s=s*tilt+1e-9;a=np.clip(a+.03+.10*(F/8000),0,1);s=s*10**((7*np.exp(-((F-1750)/500)**2)+6*np.exp(-((F-3200)/700)**2))/10)
            bump=10**(3*np.exp(-((F-f0)/(f0*.35))**2)/10);s=s*bump*2.2
        else:
            # chest voice: full, bright, a singer's ring round 2.8 kHz
            s=s*10**((6*np.exp(-((F-2900)/650)**2)+2*np.exp(-((F-650)/300)**2))/10)*1.5
        t=np.arange(n)*FP/1000;st=np.full(n,float(m))
        st+=vib*np.clip((t-.16)/.25,0,1)*np.sin(2*np.pi*(5.6+.25*np.sin(t*3))*t+q)
        st+=gaussian_filter1d(rng.standard_normal(n),6)*.16
        # start: a quick scoop up in chest voice; the break into head voice overshoots a hair and settles
        if prev is None or reg=='c' and prev[1]!='h':st-=(1.3 if prev is None else .5)*np.exp(-t/.035)
        elif reg=='h' and prev[1]=='c':st+=.55*np.exp(-t/.03)
        elif reg=='c' and prev[1]=='h':st+=1.1*np.exp(-t/.018)
        am=np.ones(n);k=int(10/FP)
        if prev is not None and reg!=prev[1]:am[:k*2]*=np.linspace(.32,1,k*2)
        if d>.4:am*=1-.22*np.clip((t-.12)/(d),0,1)
        SP.append(s);AP.append(a);F0.append(st);AM.append(am);prev=(m,reg)
    # last note: let it ring out and fall a little
    n=len(F0[-1]);k=min(n//3,int(160/FP));F0[-1][-k:]-=np.linspace(0,1,k)**2*1.2;AM[-1][-k:]*=np.linspace(1,0,k)**1.3
    f=np.concatenate(F0);sp=np.vstack(SP);ap=np.vstack(AP);am=np.concatenate(AM)
    # the mouth moves, it doesn't jump: blend neighbouring syllables' shapes
    sp=np.exp(gaussian_filter1d(np.log(sp+1e-16),3.0,axis=0));ap=gaussian_filter1d(ap,2,axis=0)
    # pitch glides within about 12 ms at a break, a little slower elsewhere
    f=gaussian_filter1d(f,2.2);am=gaussian_filter1d(am,1.5)
    y=pw.synthesize(440*2**((f-69)/12),np.ascontiguousarray(sp),np.ascontiguousarray(np.clip(ap,0,1)),FS,FP);y*=np.interp(np.arange(len(y)),np.arange(len(am))*FP*FS/1000,am);return y
def valley(y,wet=.2):
    """an Alpine valley: close wooden slap, then the far rock face answering twice, each time duller, over a soft tail"""
    y=np.concatenate([y,np.zeros(int(FS*2.1))]);n=int(1.6*FS);t=np.arange(n)/FS;ir=rng.standard_normal(n)*np.exp(-t/.33)*(1-np.exp(-t/.03));ir=sosfilt(butter(2,[350,3200],'band',fs=FS,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
    r=fftconvolve(y,ir)[:len(y)]*wet;o=y+r
    for dl,g,lp in((.41,.22,2600),(.83,.11,1700)):
        k=int(dl*FS);e=sosfilt(butter(2,lp,'low',fs=FS,output='sos'),y+r*.9)*g;o[k:]+=e[:-k]
    return o
def master(y):
    y=sosfilt(butter(2,130,'high',fs=FS,output='sos'),y);env=np.sqrt(gaussian_filter1d(y**2,FS*.02)+1e-9);y=y/np.maximum(env,np.percentile(env,92)*.35)**.45;y=np.tanh(y/np.abs(y).max()*1.35);y=resample_poly(y,441,160);y=y/np.abs(y).max()*.89
    k=int(.25*44100);y[-k:]*=np.linspace(1,0,k);return y
o,a,i,u='oː','aː','iː','uː'
G=[ # G major; c = chest, h = head
 [('h'+o,62,.32,'c'),('l'+a,67,.17,'c'),('d'+i,74,.17,'h'),('h'+i,79,.42,'h'),(a,67,.30,'c'),('h'+o,62,.17,'c'),('l'+a,67,.17,'c'),('d'+i,74,.17,'h'),('h'+u,71,.66,'h'),
  ('j'+o,62,.17,'c'),(u,71,.16,'h'),('r'+i,74,.16,'h'),('d'+o,62,.17,'c'),(u,71,.16,'h'),('r'+i,74,.16,'h'),('d'+o,67,.30,'c'),('h'+u,79,.85,'h',.45)],
 [('j'+o,62,.22,'c'),('l'+o,67,.20,'c'),('d'+i,74,.18,'h'),('j'+o,67,.18,'c'),('h'+u,76,.95,'h',.5)],
 [('j'+o,55,.24,'c'),('d'+o,59,.16,'c'),('l'+u,71,.16,'h'),('d'+i,74,.16,'h'),('r'+i,71,.16,'h'),('d'+o,62,.16,'c'),('l'+u,71,.16,'h'),('d'+i,79,.34,'h'),('j'+o,67,.22,'c'),('l'+o,62,.16,'c'),('d'+i,74,.16,'h'),('j'+u,71,.90,'h',.45)]]
for k,n in enumerate(G):
    y=master(valley(sing(n)));sf.write(f'{OUT}/yodel-{k+1}.wav',y.astype(np.float32),44100);print(k+1,round(len(y)/44100,2),'s')
